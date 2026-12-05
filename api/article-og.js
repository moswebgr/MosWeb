function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}

function setMeta(html, attribute, name, content) {
  const escapedName = name.replace(/[.*+?^\${}()|[\]\\]/g, '\\$&');
  const matcher = new RegExp('<meta\\s+(?=[^>]*\\b' + attribute + '="' + escapedName + '")[^>]*>', 'i');
  if (content == null || content === '') {
    return html.replace(matcher, '');
  }
  const tag = '<meta ' + attribute + '="' + escapeHtml(name) + '" content="' + escapeHtml(content) + '" />';
  return matcher.test(html) ? html.replace(matcher, tag) : html.replace('</head>', '  ' + tag + '\n  </head>');
}

export default async function handler(req, res) {
  const slug = typeof req.query.slug === 'string' ? req.query.slug.trim() : '';
  if (!slug || slug.length > 200 || !/^[a-zA-Z0-9._~-]+$/.test(slug)) {
    return res.status(400).send('Invalid article slug');
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const publishableKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !publishableKey) {
    return res.status(503).send('Article preview is temporarily unavailable');
  }

  try {
    const endpoint = new URL('/rest/v1/articles', supabaseUrl);
    endpoint.search = new URLSearchParams({
      select: 'title,excerpt,slug,cover_image_url,published_at,updated_at,category,tags,seo_title,meta_description,focus_keyword,secondary_keywords,canonical_url,og_title,og_description,og_image,robots',
      slug: 'eq.' + slug,
      status: 'eq.published',
      limit: '1',
    }).toString();

    const articleResponse = await fetch(endpoint, {
      headers: { apikey: publishableKey, Accept: 'application/json' },
    });
    if (!articleResponse.ok) throw new Error('Article lookup failed');
    const articles = await articleResponse.json();
    const article = articles && articles[0];
    if (!article) return res.status(404).send('Article not found');

    const fallbackUrl = 'https://www.mosweb.gr/?page=article&slug=' + encodeURIComponent(article.slug);\n    const pageUrl = article.canonical_url || fallbackUrl;
    const imageUrl = typeof article.cover_image_url === 'string'
      && /^https:\/\//i.test(article.cover_image_url)
      ? article.cover_image_url
      : '';
    const title = article.title;
    const description = article.excerpt || 'Διαβάστε το άρθρο στο MOSWEB.gr.';
    const siteResponse = await fetch('https://www.mosweb.gr/', {
      headers: { 'User-Agent': 'MOSWEB-OpenGraph/1.0' },
    });
    if (!siteResponse.ok) throw new Error('Site template unavailable');
    let html = await siteResponse.text();

    html = html.replace(/<title>[^<]*<\/title>/i, '<title>' + escapeHtml(title) + '</title>');
    html = setMeta(html, 'name', 'description', description);
    html = setMeta(html, 'name', 'robots', article.robots || 'index,follow');
    const keywordMeta = [...new Set([article.focus_keyword, ...(Array.isArray(article.secondary_keywords) ? article.secondary_keywords : [])].filter(Boolean))].join(', ');
    if (keywordMeta) html = setMeta(html, 'name', 'keywords', keywordMeta);
    html = setMeta(html, 'property', 'og:type', 'article');
    html = setMeta(html, 'property', 'og:title', socialTitle);
    html = setMeta(html, 'property', 'og:description', socialDescription);
    html = setMeta(html, 'property', 'og:url', pageUrl);
    html = setMeta(html, 'property', 'og:image', socialImage);
    html = setMeta(html, 'property', 'og:image:secure_url', socialImage);
    html = setMeta(html, 'property', 'og:image:alt', article.title);
    html = setMeta(html, 'property', 'og:site_name', 'MOSWEB.gr');
    html = setMeta(html, 'name', 'twitter:card', 'summary_large_image');
    html = setMeta(html, 'name', 'twitter:title', socialTitle);
    html = setMeta(html, 'name', 'twitter:description', socialDescription);
    html = setMeta(html, 'name', 'twitter:image', socialImage);
    const structuredData = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: title,
      description,
      image: socialImage ? [socialImage] : undefined,
      datePublished: article.published_at || undefined,
      dateModified: article.updated_at || article.published_at || undefined,
      mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
      author: { '@type': 'Person', name: 'Vasilis Moskofidis' },
      publisher: {
        '@type': 'Organization',
        name: 'MOSWEB',
        logo: { '@type': 'ImageObject', url: 'https://www.mosweb.gr/mosweb-logo.png' },
      },
      articleSection: article.category || undefined,
      keywords: [...new Set([article.focus_keyword, ...(Array.isArray(article.secondary_keywords) ? article.secondary_keywords : []), ...(Array.isArray(article.tags) ? article.tags : [])].filter(Boolean))].join(', ') || undefined,
    };
    const structuredDataTag = '<script id="mosweb-page-schema" type="application/ld+json">' + JSON.stringify(structuredData).replace(/</g, '\\u003c') + '</script>';
    html = html.replace('</head>', '  ' + structuredDataTag + '\n  </head>');
    html = html.replace(/<link\s+rel=["']canonical["'][^>]*>/i, '<link rel="canonical" href="' + escapeHtml(pageUrl) + '" />');

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=86400');
    return res.status(200).send(html);
  } catch (error) {
    console.error('MOSWEB article social preview error:', error);
    return res.status(502).send('Unable to build article preview');
  }
}
