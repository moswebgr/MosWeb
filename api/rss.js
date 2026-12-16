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

const FEED_URL = SITE + '/rss.xml';

function xmlEscape(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
  })[char]);
}

function htmlEscape(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}

function bodyToHtml(body) {
  if (!Array.isArray(body)) return '';
  return body.map((block) => {
    const content = String(block?.content ?? '');
    if (!content) return '';
    if (block.type === 'heading') return '<h2>' + htmlEscape(content) + '</h2>';
    if (block.type === 'list') {
      const items = content.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
      return items.length ? '<ul>' + items.map((item) => '<li>' + htmlEscape(item) + '</li>').join('') + '</ul>' : '';
    }
    if (block.type === 'separator') return '<hr />';
    return '<p>' + htmlEscape(content) + '</p>';
  }).join('');
}

function validDate(value) {
  const date = value ? new Date(value) : null;
  return date && Number.isFinite(date.getTime()) ? date : null;
}

async function getPublishedArticles() {
  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const publishableKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !publishableKey) throw new Error('Supabase public environment is not configured');

  const endpoint = new URL('/rest/v1/articles', supabaseUrl);
  endpoint.search = new URLSearchParams({
    select: 'article_number,title,slug,excerpt,body,category,canonical_url,tags,cover_image_url,published_at,updated_at',
    status: 'eq.published',
    order: 'published_at.desc',
    limit: '50',
  }).toString();

  const response = await fetch(endpoint, {
    headers: {
      apikey: publishableKey,
      Authorization: 'Bearer ' + publishableKey,
      Accept: 'application/json',
    },
  });
  if (!response.ok) throw new Error('Published article query failed: ' + response.status);
  const articles = await response.json();
  if (!Array.isArray(articles)) throw new Error('Unexpected article response');
  return articles;
}

export default async function handler(req, res) {
  try {
    const articles = await getPublishedArticles();
    const items = articles
      .filter((article) => article.slug && article.title)
      .map((article) => {
        const link = articleUrl(article);
        const published = validDate(article.published_at || article.updated_at);
        const description = article.excerpt || '';
        const content = bodyToHtml(article.body);
        const categories = [...new Set([article.category, ...(Array.isArray(article.tags) ? article.tags : [])].filter(Boolean))];
        const image = typeof article.cover_image_url === 'string' && /^https:\/\//i.test(article.cover_image_url)
          ? '<enclosure url="' + xmlEscape(article.cover_image_url) + '" type="image/jpeg" />'
          : '';
        return [
          '<item>',
          '<title>' + xmlEscape(article.title) + '</title>',
          '<link>' + xmlEscape(link) + '</link>',
          '<guid isPermaLink="true">' + xmlEscape(link) + '</guid>',
          published ? '<pubDate>' + published.toUTCString() + '</pubDate>' : '',
          description ? '<description>' + xmlEscape(description) + '</description>' : '',
          content ? '<content:encoded><![CDATA[' + content.replace(/]]>/g, ']]]]><![CDATA[>') + ']]></content:encoded>' : '',
          categories.map((category) => '<category>' + xmlEscape(category) + '</category>').join(''),
          image,
          '</item>',
        ].join('');
      });

    const latest = articles.map((article) => validDate(article.published_at || article.updated_at)).filter(Boolean).sort((a, b) => b - a)[0];
    const lastBuildDate = (latest || new Date()).toUTCString();
    const xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
      + '<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom"><channel>'
      + '<title>MOSWEB — Τεχνολογία, οδηγοί και αναλύσεις</title>'
      + '<link>' + SITE + '/</link>'
      + '<description>Τεχνολογικά νέα, οδηγοί, αναλύσεις και απόψεις από το MOSWEB.</description>'
      + '<language>el-GR</language>'
      + '<lastBuildDate>' + lastBuildDate + '</lastBuildDate>'
      + '<generator>MOSWEB automatic RSS</generator>'
      + '<atom:link href="' + FEED_URL + '" rel="self" type="application/rss+xml" />'
      + items.join('')
      + '</channel></rss>';

    res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Robots-Tag', 'noindex, follow');
    return res.status(200).send(xml);
  } catch (error) {
    console.error('MOSWEB RSS error:', error);
    return res.status(503).send('RSS feed temporarily unavailable');
  }
}
