const SITE = 'https://www.mosweb.gr';

function xmlEscape(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
  })[char]);
}

export default async function handler(req, res) {
  const pages = [
    { loc: SITE + '/', priority: '1.0', changefreq: 'weekly' },
    { loc: SITE + '/?page=news', priority: '0.9', changefreq: 'daily' },
    { loc: SITE + '/?page=topics', priority: '0.6', changefreq: 'monthly' },
    { loc: SITE + '/?page=magazine', priority: '0.7', changefreq: 'weekly' },
    { loc: SITE + '/?page=work', priority: '0.7', changefreq: 'monthly' },
    { loc: SITE + '/?page=about', priority: '0.4', changefreq: 'yearly' },
    { loc: SITE + '/?page=editorial', priority: '0.4', changefreq: 'yearly' },
    { loc: SITE + '/?page=contact', priority: '0.4', changefreq: 'yearly' },
    { loc: SITE + '/?page=privacy', priority: '0.2', changefreq: 'yearly' },
    { loc: SITE + '/?page=gdpr', priority: '0.2', changefreq: 'yearly' },
    { loc: SITE + '/?page=terms', priority: '0.2', changefreq: 'yearly' },
  ];
  const entries = pages.map((page) =>
    '<url><loc>' + xmlEscape(page.loc) + '</loc><changefreq>' + page.changefreq +
    '</changefreq><priority>' + page.priority + '</priority></url>'
  ).join('');
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
  return res.status(200).send('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + entries + '</urlset>');
}
