function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}

function setMeta(html, attribute, name, content) {
  const escapedName = name.replace(/[.*+?^\${}()|[\]\\]/g, '\\$&');
  const matcher = new RegExp('<meta\\s+(?=[^>]*\\b' + attribute + '="' + escapedName + '")[^>]*>', 'i');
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

  const userAgent = req.headers['user-agent'] || '';
  const isSocialCrawler = /facebookexternalhit|facebot|meta-externalagent|meta-externalfetcher|facebookcatalog|twitterbot|linkedinbot|whatsapp|telegrambot|discordbot|slackbot|redditbot|pinterest|skypeuripreview|embedly|quora link preview|googlebot|bingbot|yandex|duckduckbot|crawler|spider|bot\\b/i.test(userAgent);

  try {
    const endpoint = new URL('/rest/v1/articles', supabaseUrl);
    endpoint.search = new URLSearchParams({
      select: 'title,excerpt,slug,cover_image_url',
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

    const pageUrl = 'https://www.mosweb.gr/?page=article&slug=' + encodeURIComponent(article.slug);
    const imageUrl = typeof article.cover_image_url === 'string'
      && /^https:\/\//i.test(article.cover_image_url)
      ? article.cover_image_url
      : 'https://www.mosweb.gr/mosweb-logo.png';
    if (!isSocialCrawler) {
      res.setHeader('Cache-Control', 'no-store');
      return res.redirect(302, pageUrl);
    }

    const title = article.title + ' | MOSWEB';
    const description = article.excerpt || 'Διαβάστε το άρθρο στο MOSWEB.gr.';
    const siteResponse = await fetch('https://www.mosweb.gr/', {
      headers: { 'User-Agent': 'MOSWEB-OpenGraph/1.0' },
    });
    if (!siteResponse.ok) throw new Error('Site template unavailable');
    let html = await siteResponse.text();

    html = html.replace(/<title>[^<]*<\/title>/i, '<title>' + escapeHtml(title) + '</title>');
    html = setMeta(html, 'name', 'description', description);
    html = setMeta(html, 'property', 'og:type', 'article');
    html = setMeta(html, 'property', 'og:title', title);
    html = setMeta(html, 'property', 'og:description', description);
    html = setMeta(html, 'property', 'og:url', pageUrl);
    html = setMeta(html, 'property', 'og:image', imageUrl);
    html = setMeta(html, 'property', 'og:image:secure_url', imageUrl);
    html = setMeta(html, 'property', 'og:image:alt', article.title);
    html = setMeta(html, 'property', 'og:site_name', 'MOSWEB.gr');
    html = setMeta(html, 'name', 'twitter:card', 'summary_large_image');
    html = setMeta(html, 'name', 'twitter:title', title);
    html = setMeta(html, 'name', 'twitter:description', description);
    html = setMeta(html, 'name', 'twitter:image', imageUrl);
    html = html.replace(/<link\s+rel=["']canonical["'][^>]*>/i, '<link rel="canonical" href="' + escapeHtml(pageUrl) + '" />');

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=86400');
    return res.status(200).send(html);
  } catch (error) {
    console.error('MOSWEB article social preview error:', error);
    return res.status(502).send('Unable to build article preview');
  }
}
