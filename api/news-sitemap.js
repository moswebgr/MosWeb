const SITE = 'https://www.mosweb.gr';
const NEWS_WINDOW_MS = 48 * 60 * 60 * 1000;

function xmlEscape(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
  })[char]);
}

export default async function handler(req, res) {
  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const publishableKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !publishableKey) return res.status(503).send('News sitemap temporarily unavailable');

  try {
    const endpoint = new URL('/rest/v1/articles', supabaseUrl);
    endpoint.search = new URLSearchParams({
      select: 'title,slug,published_at,category,tags,canonical_url',
      status: 'eq.published',
      published_at: 'gte.' + new Date(Date.now() - NEWS_WINDOW_MS).toISOString(),
      order: 'published_at.desc',
      limit: '1000',
    }).toString();
    const response = await fetch(endpoint, {
      headers: { apikey: publishableKey, Authorization: 'Bearer ' + publishableKey, Accept: 'application/json' },
    });
    if (!response.ok) throw new Error('Recent article query failed: ' + response.status);
    const articles = await response.json();
    const entries = (Array.isArray(articles) ? articles : [])
      .filter((article) => article.slug && article.title && article.published_at)
      .map((article) => {
        const loc = article.canonical_url || SITE + '/?page=article&slug=' + encodeURIComponent(article.slug);
        const keywords = [...new Set([article.category, ...(Array.isArray(article.tags) ? article.tags : [])].filter(Boolean))].join(', ');
        return '<url><loc>' + xmlEscape(loc) + '</loc><news:news><news:publication><news:name>MOSWEB</news:name><news:language>el</news:language></news:publication><news:publication_date>' + xmlEscape(new Date(article.published_at).toISOString()) + '</news:publication_date><news:title>' + xmlEscape(article.title) + '</news:title>' + (keywords ? '<news:keywords>' + xmlEscape(keywords) + '</news:keywords>' : '') + '</news:news></url>';
      });
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
    return res.status(200).send('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">' + entries.join('') + '</urlset>');
  } catch (error) {
    console.error('MOSWEB news sitemap error:', error);
    return res.status(503).send('News sitemap temporarily unavailable');
  }
}
