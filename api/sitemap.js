const SITE = 'https://www.mosweb.gr';

export default async function handler(req, res) {
  const sitemaps = [
    SITE + '/pages-sitemap.xml',
    SITE + '/articles-sitemap.xml',
    SITE + '/news-sitemap.xml',
  ];
  const entries = sitemaps.map((loc) => '<sitemap><loc>' + loc + '</loc></sitemap>').join('');
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
  return res.status(200).send('<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + entries + '</sitemapindex>');
}
