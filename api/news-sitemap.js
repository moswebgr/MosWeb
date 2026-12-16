const SITE = 'https://www.mosweb.gr';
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
  return typeof article.canonical_url === 'string' && article.canonical_url.startsWith(SITE + '/')
    ? article.canonical_url
    : SITE + '/' + category + '/article/' + article.article_number + '/' + encodeURIComponent(article.slug);
}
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
      select: 'article_number,title,slug,category,canonical_url,published_at,tags,article_type',
      status: 'eq.published',
      article_type: 'eq.NEWS',
      published_at: 'gte.' + new Date(Date.now() - NEWS_WINDOW_MS).toISOString(),
      order: 'published_at.desc',
      limit: '1000',
    }).toString();
    const response = await fetch(endpoint, {
      headers: { apikey: publishableKey, Authorization: 'Bearer ' + publishableKey, Accept: 'application/json' },
    });
    if (!response.ok) throw new Error('Recent news query failed: ' + response.status);
    const articles = await response.json();
    const entries = (Array.isArray(articles) ? articles : [])
      .filter((article) => article.slug && article.title && article.published_at && article.article_type === 'NEWS' && Number.isInteger(Number(article.article_number)) && Number(article.article_number) > 0)
      .map((article) => {
        const keywords = [...new Set([article.category, ...(Array.isArray(article.tags) ? article.tags : [])].filter(Boolean))].join(', ');
        return '<url><loc>' + xmlEscape(articleUrl(article)) + '</loc><news:news><news:publication><news:name>MOSWEB</news:name><news:language>el</news:language></news:publication><news:publication_date>' + xmlEscape(new Date(article.published_at).toISOString()) + '</news:publication_date><news:title>' + xmlEscape(article.title) + '</news:title>' + (keywords ? '<news:keywords>' + xmlEscape(keywords) + '</news:keywords>' : '') + '</news:news></url>';
      }).join('');
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
    return res.status(200).send('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">' + entries + '</urlset>');
  } catch (error) {
    console.error('MOSWEB news sitemap error:', error);
    return res.status(503).send('News sitemap temporarily unavailable');
  }
}
