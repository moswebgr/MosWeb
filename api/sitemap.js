const SITE = 'https://www.mosweb.gr';
const CATEGORY_SLUGS = {
  'AI & Τεχνητή Νοημοσύνη': 'ai-texniti-noimosyni', 'Gaming': 'gaming',
  'Internet & Δίκτυα': 'internet-diktya', 'Smartphones': 'smartphones',
  'Επιχειρήσεις': 'epicheiriseis', 'Κρυπτονομίσματα': 'kryptonomismata',
  'Κυβερνο-ασφάλεια': 'kyverno-asfaleia', 'Λειτουργικά Συστήματα': 'leitourgika-systimata',
  'Λογισμικό': 'logismiko', 'Υλικό Υπολογιστών': 'yliko-ypologiston',
};
function articleUrl(article) {
  const category = CATEGORY_SLUGS[article.category] || 'articles';
  return SITE + '/' + category + '/article/' + article.article_number + '/' + encodeURIComponent(article.slug);
}


function xmlEscape(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
  })[char]);
}

function isoDate(value) {
  const date = value ? new Date(value) : null;
  return date && Number.isFinite(date.getTime()) ? date.toISOString() : null;
}

async function getPublishedArticles() {
  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const publishableKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !publishableKey) throw new Error('Supabase public environment is not configured');

  const rows = [];
  const pageSize = 1000;
  for (let offset = 0; ; offset += pageSize) {
    const endpoint = new URL('/rest/v1/articles', supabaseUrl);
    endpoint.search = new URLSearchParams({
      select: 'article_number,slug,category,published_at,updated_at,canonical_url',
      status: 'eq.published',
      order: 'published_at.desc',
      limit: String(pageSize),
    }).toString();
    const response = await fetch(endpoint, {
      headers: { apikey: publishableKey, Authorization: 'Bearer ' + publishableKey, Accept: 'application/json', Range: offset + '-' + (offset + pageSize - 1) },
    });
    if (!response.ok) throw new Error('Published article query failed: ' + response.status);
    const page = await response.json();
    if (!Array.isArray(page)) throw new Error('Unexpected article response');
    rows.push(...page);
    if (page.length < pageSize) break;
  }
  return rows;
}

export default async function handler(req, res) {
  try {
    const articles = await getPublishedArticles();
    const staticPages = [
      { loc: SITE + '/', priority: '1.0', changefreq: 'weekly' },
      { loc: SITE + '/?page=news', priority: '0.9', changefreq: 'daily' },
      { loc: SITE + '/?page=topics', priority: '0.6', changefreq: 'monthly' },
      { loc: SITE + '/?page=magazine', priority: '0.7', changefreq: 'weekly' },
      { loc: SITE + '/?page=about', priority: '0.4', changefreq: 'yearly' },
      { loc: SITE + '/?page=contact', priority: '0.4', changefreq: 'yearly' },
      { loc: SITE + '/?page=privacy', priority: '0.2', changefreq: 'yearly' },
      { loc: SITE + '/?page=gdpr', priority: '0.2', changefreq: 'yearly' },
      { loc: SITE + '/?page=terms', priority: '0.2', changefreq: 'yearly' },
    ];
    const articleUrls = articles
      .filter((article) => typeof article.slug === 'string' && article.slug.length > 0 && Number.isInteger(Number(article.article_number)) && Number(article.article_number) > 0)
      .map((article) => ({
        loc: typeof article.canonical_url === 'string' && article.canonical_url.startsWith(SITE + '/') ? article.canonical_url : articleUrl(article),
        lastmod: isoDate(article.updated_at || article.published_at),
      }));
    const urls = [
      ...staticPages.map((page) => '<url><loc>' + xmlEscape(page.loc) + '</loc><changefreq>' + page.changefreq + '</changefreq><priority>' + page.priority + '</priority></url>'),
      ...articleUrls.map((article) => '<url><loc>' + xmlEscape(article.loc) + '</loc>' + (article.lastmod ? '<lastmod>' + article.lastmod + '</lastmod>' : '') + '</url>'),
    ];
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
    return res.status(200).send('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls.join('') + '</urlset>');
  } catch (error) {
    console.error('MOSWEB sitemap error:', error);
    return res.status(503).send('Sitemap temporarily unavailable');
  }
}
