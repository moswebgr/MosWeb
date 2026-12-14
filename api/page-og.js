const SITE = 'https://www.mosweb.gr';

function isCrawlerRequest(req) {
  const userAgent = String(req.headers['user-agent'] || '');
  return /Googlebot|Google-InspectionTool|AdsBot-Google|Mediapartners-Google|GoogleOther|bingbot|DuckDuckBot|Slurp|Baiduspider|YandexBot|facebookexternalhit|Twitterbot|LinkedInBot|crawler|spider/i.test(userAgent);
}
const DEFAULT_IMAGE = SITE + '/mosweb-favicon-share.png';

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}

function setMeta(html, attribute, name, content) {
  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const matcher = new RegExp('<meta\\s+(?=[^>]*\\b' + attribute + '="' + escapedName + '")[^>]*>', 'i');
  const tag = '<meta ' + attribute + '="' + escapeHtml(name) + '" content="' + escapeHtml(content) + '" />';
  return matcher.test(html) ? html.replace(matcher, tag) : html.replace('</head>', '  ' + tag + '\n  </head>');
}

const CATEGORY_SLUGS = {
  'AI & Τεχνητή Νοημοσύνη': 'ai-texniti-noimosyni', 'Gaming': 'gaming',
  'Internet & Δίκτυα': 'internet-diktya', 'Smartphones': 'smartphones',
  'Επιχειρήσεις': 'epicheiriseis', 'Κρυπτονομίσματα': 'kryptonomismata',
  'Κυβερνο-ασφάλεια': 'kyverno-asfaleia', 'Λειτουργικά Συστήματα': 'leitourgika-systimata',
  'Λογισμικό': 'logismiko', 'Υλικό Υπολογιστών': 'yliko-ypologiston',
};

function articleUrl(article) {
  const category = CATEGORY_SLUGS[article.category] || 'articles';
  return typeof article.canonical_url === 'string' && article.canonical_url.startsWith(SITE + '/')
    ? article.canonical_url
    : SITE + '/' + category + '/article/' + article.article_number + '/' + encodeURIComponent(article.slug);
}

async function buildCrawlerContent(page, category) {
  if (!['home', 'news'].includes(page)) return { markup: '', schema: null };
  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const publishableKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !publishableKey) return { markup: '', schema: null };

  try {
    const endpoint = new URL('/rest/v1/articles', supabaseUrl);
    const params = new URLSearchParams({
      select: 'article_number,title,slug,category,excerpt,cover_image_url,published_at,canonical_url',
      status: 'eq.published',
      order: 'published_at.desc',
      limit: '200',
    });
    if (category) params.set('category', 'eq.' + category);
    endpoint.search = params.toString();
    const response = await fetch(endpoint, {
      headers: { apikey: publishableKey, Accept: 'application/json' },
    });
    if (!response.ok) throw new Error('Published article listing failed: ' + response.status);
    const articles = await response.json();
    if (!Array.isArray(articles)) throw new Error('Unexpected published article response');

    const visibleArticles = page === 'home' ? articles.slice(0, 12) : articles;
    const heading = category || (page === 'home' ? 'Τελευταία άρθρα' : 'Όλα τα άρθρα');
    const cards = visibleArticles.map((article) => {
      const url = articleUrl(article);
      return '<article><h2><a href="' + escapeHtml(url) + '">' + escapeHtml(article.title) + '</a></h2>' +
        (article.published_at ? '<time datetime="' + escapeHtml(article.published_at) + '">' + escapeHtml(article.published_at) + '</time>' : '') +
        (article.cover_image_url ? '<p><a href="' + escapeHtml(url) + '"><img src="' + escapeHtml(article.cover_image_url) + '" alt="' + escapeHtml(article.title) + '" loading="lazy" /></a></p>' : '') +
        (article.excerpt ? '<p>' + escapeHtml(article.excerpt) + '</p>' : '') + '</article>';
    }).join('');
    const markup = '<section class="mosweb-crawler-listing" aria-label="Άρθρα MOSWEB"><h1>' + escapeHtml(heading) + '</h1>' +
      (cards || '<p>Δεν υπάρχουν ακόμη δημοσιευμένα άρθρα σε αυτή την ενότητα.</p>') + '</section>';
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: heading,
      numberOfItems: visibleArticles.length,
      itemListElement: visibleArticles.map((article, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: articleUrl(article),
        name: article.title,
      })),
    };
    return { markup, schema };
  } catch (error) {
    console.warn('MOSWEB crawler article listing unavailable:', error);
    return { markup: '', schema: null };
  }
}

const pages = {
  home: {
    title: 'MOSWEB – Εκεί που η Τεχνολογία Γίνεται Είδηση',
    description: 'Όλες οι ειδήσεις και οι εξελίξεις από τον κόσμο της τεχνολογίας, συγκεντρωμένες στην οθόνη σου από το MOSWEB.',
  },
  news: {
    title: 'Νέα - Ειδήσεις Από Τον Κόσμο Της Τεχνολογίας',
    description: 'Διαβάστε τεχνολογικά νέα, άρθρα, πρακτικούς οδηγούς και αναλύσεις για υπολογιστές, λογισμικό, κινητά, δίκτυα και τεχνητή νοημοσύνη.',
  },
  magazine: {
    title: 'Το περιοδικό του MOSWEB',
    description: 'Διαβάστε δωρεάν τα ψηφιακά τεύχη του περιοδικού MOSWEB και ανακαλύψτε το αρχείο των προηγούμενων εκδόσεων.',
  },
  topics: {
    title: 'Τεχνολογικά Νέα - Κατηγορίες',
    description: 'Εξερευνήστε τις κατηγορίες του MOSWEB: λειτουργικά συστήματα, hardware, software, smartphones, Internet, κυβερνοασφάλεια, AI, gaming και επιχειρήσεις.',
  },
  about: {
    title: 'Λίγα Πράγματα Για το MosWeb',
    description: 'Μάθετε περισσότερα για το MOSWEB, την ανεξάρτητη ελληνική ιστοσελίδα τεχνολογικής ενημέρωσης.',
  },
  contact: {
    title: 'Επικοινωνία | MOSWEB',
    description: 'Επικοινωνήστε με το MOSWEB μέσω email για ερωτήσεις, προτάσεις, διορθώσεις ή συνεργασίες.',
  },
  privacy: {
    title: 'Πολιτική Απορρήτου και Cookies | MOSWEB',
    description: 'Ενημερωθείτε για τα προσωπικά δεδομένα, τα cookies, τις διαφημίσεις και τα δικαιώματά σας κατά την επίσκεψη στο MOSWEB.',
  },
  gdpr: {
    title: 'GDPR — Δικαιώματα Προστασίας Δεδομένων | MOSWEB',
    description: 'Τα δικαιώματά σας βάσει του Γενικού Κανονισμού Προστασίας Δεδομένων (GDPR) και ο τρόπος άσκησής τους στο MOSWEB.',
  },
  terms: {
    title: 'Όροι Χρήσης | MOSWEB',
    description: 'Διαβάστε τους όρους χρήσης του MOSWEB σχετικά με το περιεχόμενο, την πνευματική ιδιοκτησία και την ευθύνη χρήσης της ιστοσελίδας.',
  },
};

export default async function handler(req, res) {
  const rawPage = typeof req.query.page === 'string' ? req.query.page : '';
  const page = rawPage === 'blog' ? 'news' : rawPage;
  const category = typeof req.query.category === 'string' ? req.query.category.trim().slice(0, 120) : '';
  if (rawPage === 'blog') {
    const destination = SITE + '/?page=news' + (category ? '&category=' + encodeURIComponent(category) : '');
    res.setHeader('Location', destination);
    return res.status(301).end();
  }
  if (!pages[page] || (category && page !== 'news')) return res.status(404).send('Page not found');

  const pageInfo = category
    ? {
        title: category + ' — Άρθρα τεχνολογίας | MOSWEB',
        description: 'Διαβάστε άρθρα, ειδήσεις, οδηγούς και αναλύσεις για ' + category + ' στο MOSWEB.',
      }
    : pages[page];
  const hasSearchQuery = typeof req.query.search === 'string' && req.query.search.trim().length > 0;
  const canonicalUrl = page === 'home' ? SITE + '/' : SITE + '/?page=' + encodeURIComponent(page) +
    (category && !hasSearchQuery ? '&category=' + encodeURIComponent(category) : '');

  try {
    const siteResponse = await fetch(SITE + '/index.html', { headers: { 'User-Agent': 'MOSWEB-Page-Metadata/1.0' } });
    if (!siteResponse.ok) throw new Error('Site template unavailable: ' + siteResponse.status);
    let html = await siteResponse.text();
    const crawlerContent = await buildCrawlerContent(page, category);

    html = html.replace(/<title>[^<]*<\/title>/i, '<title>' + escapeHtml(pageInfo.title) + '</title>');
    html = setMeta(html, 'name', 'description', pageInfo.description);
    html = setMeta(html, 'name', 'robots', hasSearchQuery ? 'noindex,follow' : 'index,follow,max-image-preview:large');
    html = setMeta(html, 'property', 'og:type', 'website');
    html = setMeta(html, 'property', 'og:site_name', 'MOSWEB');
    html = setMeta(html, 'property', 'og:title', pageInfo.title);
    html = setMeta(html, 'property', 'og:description', pageInfo.description);
    html = setMeta(html, 'property', 'og:url', canonicalUrl);
    html = setMeta(html, 'property', 'og:image', DEFAULT_IMAGE);
    html = setMeta(html, 'property', 'og:image:secure_url', DEFAULT_IMAGE);
    html = setMeta(html, 'property', 'og:image:type', 'image/png');
    html = setMeta(html, 'property', 'og:image:alt', 'MOSWEB — Λογότυπο');
    html = setMeta(html, 'name', 'twitter:card', 'summary_large_image');
    html = setMeta(html, 'name', 'twitter:title', pageInfo.title);
    html = setMeta(html, 'name', 'twitter:description', pageInfo.description);
    html = setMeta(html, 'name', 'twitter:image', DEFAULT_IMAGE);

    const canonicalTag = '<link rel="canonical" href="' + escapeHtml(canonicalUrl) + '" />';
    if (/<link\s+rel=["']canonical["'][^>]*>/i.test(html)) {
      html = html.replace(/<link\s+rel=["']canonical["'][^>]*>/i, canonicalTag);
    } else {
      html = html.replace('</head>', '  ' + canonicalTag + '\n  </head>');
    }

    const schema = '<script id="mosweb-page-schema" type="application/ld+json">' + JSON.stringify({
      '@context': 'https://schema.org',
      '@type': page === 'contact' ? 'ContactPage' : page === 'topics' ? 'CollectionPage' : 'WebPage',
      name: pageInfo.title,
      description: pageInfo.description,
      url: canonicalUrl,
      isPartOf: { '@type': 'WebSite', name: 'MOSWEB', url: SITE + '/' },
    }).replace(/</g, '\\u003c') + '</script>';
    html = html.replace('</head>', '  ' + schema + '\n  </head>');
    if (crawlerContent.schema) {
      const listSchema = '<script id="mosweb-crawler-list-schema" type="application/ld+json">' + JSON.stringify(crawlerContent.schema).replace(/</g, '\\u003c') + '</script>';
      html = html.replace('</head>', '  ' + listSchema + '\n  </head>');
    }
    if (crawlerContent.markup) html = html.replace('<div id="root"></div>', '<div id="root">' + crawlerContent.markup + '</div>');    // Hide crawler-only pre-rendered listings from human visitors until React
    // mounts; this prevents the unstyled listing flashing before LoadingScreen.
    if (crawlerContent.markup && !isCrawlerRequest(req)) {
      html = html.replace('</head>', '  <style id="mosweb-preload-content-guard">#root > .mosweb-crawler-listing{display:none!important}</style>\n  </head>');
    }

    // Expose the site's essential trust and legal pages as ordinary HTML links
    // in the initial response so crawlers can discover them without waiting for React.
    if (isCrawlerRequest(req)) {
      const legalNavigation = '<nav aria-label="Νομικές πληροφορίες MOSWEB"><ul>' +
        '<li><a href="' + SITE + '/?page=about">Σχετικά με το MOSWEB</a></li>' +
        '<li><a href="' + SITE + '/?page=contact">Επικοινωνία</a></li>' +
        '<li><a href="' + SITE + '/?page=privacy">Πολιτική Απορρήτου και Cookies</a></li>' +
        '<li><a href="' + SITE + '/?page=gdpr">Προστασία Προσωπικών Δεδομένων (GDPR)</a></li>' +
        '<li><a href="' + SITE + '/?page=terms">Όροι Χρήσης</a></li>' +
        '</ul></nav>';
      html = html.replace('</body>', legalNavigation + '\\n</body>');
    }

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    // SEO metadata must always reflect the latest published/admin values, never stale edge HTML.
    res.setHeader('Cache-Control', 'no-store, max-age=0, must-revalidate');
    res.setHeader('Vercel-CDN-Cache-Control', 'no-store');
    return res.status(200).send(html);
  } catch (error) {
    console.error('MOSWEB page metadata error:', error);
    return res.status(502).send('Unable to build page metadata');
  }
}
