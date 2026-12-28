const SITE = 'https://www.mosweb.gr';

function isCrawlerRequest(req) {
  const userAgent = String(req.headers['user-agent'] || '');
  return /Googlebot|Google-InspectionTool|AdsBot-Google|Mediapartners-Google|GoogleOther|bingbot|DuckDuckBot|Slurp|Baiduspider|YandexBot|facebookexternalhit|Facebot|Twitterbot|LinkedInBot|crawler|spider/i.test(userAgent);
}
const CATEGORY_SLUGS = {
  'AI & Τεχνητή Νοημοσύνη': 'ai-texniti-noimosyni', 'Gaming': 'gaming',
  'Internet & Δίκτυα': 'internet-diktya', 'Smartphones': 'smartphones',
  'Επιχειρήσεις': 'epicheiriseis', 'Κρυπτονομίσματα': 'kryptonomismata',
  'Κυβερνο-ασφάλεια': 'kyverno-asfaleia', 'Λειτουργικά Συστήματα': 'leitourgika-systimata',
  'Λογισμικό': 'logismiko', 'Υλικό Υπολογιστών': 'yliko-ypologiston',
  'Πολιτική': 'politiki',
};
function articleUrl(article) {
  const category = CATEGORY_SLUGS[article.category] || 'articles';
  return SITE + '/' + category + '/article/' + article.article_number + '/' + encodeURIComponent(article.slug);
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}

function setMeta(html, attribute, name, content) {
  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const matcher = new RegExp('<meta\\s+(?=[^>]*\\b' + attribute + '="' + escapedName + '")[^>]*>', 'i');
  if (content == null || content === '') return html.replace(matcher, '');
  const tag = '<meta ' + attribute + '="' + escapeHtml(name) + '" content="' + escapeHtml(content) + '" />';
  return matcher.test(html) ? html.replace(matcher, tag) : html.replace('</head>', '  ' + tag + '\n  </head>');
}

function renderArticleBody(blocks) {
  if (!Array.isArray(blocks)) return '';
  return blocks.map((block) => {
    if (typeof block === 'string') return '<p>' + escapeHtml(block) + '</p>';
    if (!block || typeof block !== 'object') return '';
    const content = escapeHtml(block.content || '');
    switch (block.type) {
      case 'heading': return content ? '<h2>' + content + '</h2>' : '';
      case 'subheading': return content ? '<h3>' + content + '</h3>' : '';
      case 'quote': return content ? '<blockquote>' + content + '</blockquote>' : '';
      case 'list': {
        const items = String(block.content || '').split('\n').filter(Boolean);
        return items.length ? '<ul>' + items.map((item) => '<li>' + escapeHtml(item) + '</li>').join('') + '</ul>' : '';
      }
      case 'image': {
        const url = typeof block.url === 'string' && (/^https:\/\//i.test(block.url) || block.url.startsWith('/')) ? block.url : '';
        return url ? '<figure><img src="' + escapeHtml(url) + '" alt="' + escapeHtml(block.alt || '') + '" loading="lazy" />' + (block.caption ? '<figcaption>' + escapeHtml(block.caption) + '</figcaption>' : '') + '</figure>' : '';
      }
      case 'separator': return '<hr />';
      default: return content ? '<p>' + content + '</p>' : '';
    }
  }).join('\n');
}

export default async function handler(req, res) {
  const slug = typeof req.query.slug === 'string' ? req.query.slug.trim() : '';
  const articleNumber = /^\d+$/.test(String(req.query.article_number || '')) ? String(req.query.article_number) : '';
  const requestedCategory = typeof req.query.category === 'string' ? req.query.category : '';
  if ((!slug && !articleNumber) || slug.length > 200 || (slug && !/^[a-zA-Z0-9._~-]+$/.test(slug))) return res.status(400).send('Invalid article URL');

  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const publishableKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !publishableKey) return res.status(503).send('Article preview is temporarily unavailable');

  try {
    const endpoint = new URL('/rest/v1/articles', supabaseUrl);
    endpoint.search = new URLSearchParams({
      select: 'article_number,title,excerpt,slug,body,cover_image_url,published_at,updated_at,category,tags,seo_title,meta_description,focus_keyword,secondary_keywords,og_title,og_description,og_image,robots,source,source_label,canonical_url',
      ...(articleNumber ? { article_number: 'eq.' + articleNumber } : { slug: 'eq.' + slug }),
      status: 'eq.published',
      limit: '1',
    }).toString();
    const response = await fetch(endpoint, { headers: { apikey: publishableKey, Accept: 'application/json' } });
    if (!response.ok) throw new Error('Article lookup failed: ' + response.status);
    const articles = await response.json();
    const article = Array.isArray(articles) ? articles[0] : null;
    if (!article) return res.status(404).send('Article not found');

    // Social crawlers must keep the clean share URL as og:url. The legacy query URL
    // currently serves the SPA shell to crawlers, so pointing og:url there breaks previews.
    const pageUrl = articleUrl(article);
    const storedCanonical = typeof article.canonical_url === 'string' && article.canonical_url.startsWith(SITE + '/') ? article.canonical_url : pageUrl;
    const canonicalUrl = storedCanonical;
    if (!articleNumber || (requestedCategory && requestedCategory !== (CATEGORY_SLUGS[article.category] || 'articles')) || (slug && slug !== article.slug)) {
      res.setHeader('Location', canonicalUrl);
      return res.status(301).end();
    }
    const title = article.seo_title || article.title;
    const description = article.meta_description || article.excerpt || 'Διαβάστε το άρθρο στο MOSWEB.gr.';
    const socialTitle = article.og_title || title;
    const socialDescription = article.og_description || description;
    const imageUrl = article.og_image || article.cover_image_url || '';
    const safeImage = /^https:\/\//i.test(imageUrl) ? imageUrl : '';

    const siteResponse = await fetch('https://www.mosweb.gr/index.html', {
      headers: {
        'User-Agent': 'MOSWEB-OpenGraph/1.0',
        ...(process.env.ANTI_VPN_INTERNAL_KEY
          ? { 'x-mosweb-internal-key': process.env.ANTI_VPN_INTERNAL_KEY }
          : {}),
      },
    });
    if (!siteResponse.ok) throw new Error('Site template unavailable: ' + siteResponse.status);
    let html = await siteResponse.text();

    html = html.replace(/<title>[^<]*<\/title>/i, '<title>' + escapeHtml(title + ' | MOSWEB') + '</title>');
    html = setMeta(html, 'name', 'description', description);
    html = setMeta(html, 'name', 'robots', article.robots || 'index,follow');
    const keywordMeta = [...new Set([article.focus_keyword, ...(Array.isArray(article.secondary_keywords) ? article.secondary_keywords : [])].filter(Boolean))].join(', ');
    if (keywordMeta) html = setMeta(html, 'name', 'keywords', keywordMeta);
    html = setMeta(html, 'property', 'og:type', 'article');
    html = setMeta(html, 'property', 'og:title', socialTitle);
    html = setMeta(html, 'property', 'og:description', socialDescription);
    html = setMeta(html, 'property', 'og:url', canonicalUrl);
    html = setMeta(html, 'property', 'og:image', safeImage);
    html = setMeta(html, 'property', 'og:image:secure_url', safeImage);
    html = setMeta(html, 'property', 'og:image:alt', article.title);
    html = setMeta(html, 'property', 'og:site_name', 'mosweb');
    html = setMeta(html, 'name', 'twitter:card', 'summary_large_image');
    html = setMeta(html, 'name', 'twitter:title', socialTitle);
    html = setMeta(html, 'name', 'twitter:description', socialDescription);
    html = setMeta(html, 'name', 'twitter:image', safeImage);
    const canonicalTag = '<link rel="canonical" href="' + escapeHtml(canonicalUrl) + '" />';
    if (/<link\s+rel=["']canonical["'][^>]*>/i.test(html)) {
      html = html.replace(/<link\s+rel=["']canonical["'][^>]*>/i, canonicalTag);
    } else {
      html = html.replace('</head>', '  ' + canonicalTag + '\n  </head>');
    }

    const structuredData = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: title,
      description,
      image: safeImage ? [safeImage] : undefined,
      datePublished: article.published_at || undefined,
      dateModified: article.updated_at || article.published_at || undefined,
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
      author: { '@type': 'Organization', name: 'mosweb' },
      publisher: { '@type': 'Organization', name: 'MOSWEB' },
      articleSection: article.category || undefined,
      keywords: [...new Set([article.focus_keyword, ...(Array.isArray(article.secondary_keywords) ? article.secondary_keywords : []), ...(Array.isArray(article.tags) ? article.tags : [])].filter(Boolean))].join(', ') || undefined,
    };
    const schema = '<script id="mosweb-page-schema" type="application/ld+json">' + JSON.stringify(structuredData).replace(/</g, '\\u003c') + '</script>';

    // Include the complete article in the initial HTML response, not only after the SPA runs.
    const articleMarkup = '<article class="mosweb-crawler-article"><header><p>' + escapeHtml(article.category || 'MOSWEB') + '</p><h1>' + escapeHtml(article.title) + '</h1>' +
      (article.published_at ? '<time datetime="' + escapeHtml(article.published_at) + '">' + escapeHtml(article.published_at) + '</time>' : '') +
      (safeImage ? '<img src="' + escapeHtml(safeImage) + '" alt="' + escapeHtml(article.title) + '" />' : '') +
      (article.excerpt ? '<p>' + escapeHtml(article.excerpt) + '</p>' : '') + '</header><div class="mosweb-crawler-article-body">' + renderArticleBody(article.body) + '</div></article>';
    html = html.replace('<div id="root"></div>', '<div id="root">' + articleMarkup + '</div>');    // Prevent the pre-rendered article from flashing before React mounts and
    // displays the branded loading screen. Crawlers still receive visible HTML.
    if (!isCrawlerRequest(req)) {
      html = html.replace('</head>', '  <style id="mosweb-preload-content-guard">#root > .mosweb-crawler-article{display:none!important}</style>\n  </head>');
    }
    html = html.replace('</head>', '  ' + schema + '\n  </head>');

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    // SEO metadata must always reflect the latest published/admin values, never stale edge HTML.
    res.setHeader('Cache-Control', 'no-store, max-age=0, must-revalidate');
    res.setHeader('Vercel-CDN-Cache-Control', 'no-store');
    return res.status(200).send(html);
  } catch (error) {
    console.error('MOSWEB article social preview error:', error);
    return res.status(502).send('Unable to build article preview');
  }
}
