const SITE = 'https://www.mosweb.gr';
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
  if (!pages[page] || (category && page !== 'news')) return res.status(400).send('Invalid page');

  const pageInfo = category
    ? {
        title: category + ' — Άρθρα τεχνολογίας | MOSWEB',
        description: 'Διαβάστε άρθρα, ειδήσεις, οδηγούς και αναλύσεις για ' + category + ' στο MOSWEB.',
      }
    : pages[page];
  let seoSettings = {}
  try {
    const supabaseUrl = process.env.VITE_SUPABASE_URL
    const publishableKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY
    if (supabaseUrl && publishableKey) {
      const settingsUrl = new URL('/rest/v1/site_settings', supabaseUrl)
      settingsUrl.search = new URLSearchParams({ select: 'seo_settings', id: 'eq.global' }).toString()
      const settingsResponse = await fetch(settingsUrl, {
        headers: { apikey: publishableKey, Authorization: 'Bearer ' + publishableKey, Accept: 'application/json' },
      })
      if (settingsResponse.ok) {
        const rows = await settingsResponse.json()
        seoSettings = rows?.[0]?.seo_settings || {}
      }
    }
  } catch (error) {
    console.error('MOSWEB SEO settings unavailable:', error)
  }

  const pageSettings = category ? {} : (seoSettings[page] || {})
  const effectivePageInfo = {
    ...pageInfo,
    title: typeof pageSettings.title === 'string' && pageSettings.title.trim() ? pageSettings.title.trim() : pageInfo.title,
    description: typeof pageSettings.description === 'string' && pageSettings.description.trim() ? pageSettings.description.trim() : pageInfo.description,
  }
  const canonicalPage = rawPage === 'blog' ? 'blog' : page;
  const defaultCanonical = page === 'home'
    ? SITE + '/'
    : SITE + '/?page=' + encodeURIComponent(canonicalPage) + (category ? '&category=' + encodeURIComponent(category) : '');
  const customCanonical = typeof pageSettings.canonical_url === 'string' ? pageSettings.canonical_url.trim() : '';
  const canonicalUrl = /^https:\\/\\//i.test(customCanonical) ? customCanonical : defaultCanonical;
  const ogImage = typeof pageSettings.og_image === 'string' && /^https:\\/\\//i.test(pageSettings.og_image.trim())
    ? pageSettings.og_image.trim()
    : DEFAULT_IMAGE;
  const robots = ['index,follow', 'noindex,follow', 'noindex,nofollow'].includes(pageSettings.robots)
    ? pageSettings.robots
    : 'index,follow';

  try {
    const siteResponse = await fetch(SITE + (page === 'home' ? '/index.html' : '/'), { headers: { 'User-Agent': 'MOSWEB-Page-Metadata/1.0' } });
    if (!siteResponse.ok) throw new Error('Site template unavailable: ' + siteResponse.status);
    let html = await siteResponse.text();

    html = html.replace(/<title>[^<]*<\/title>/i, '<title>' + escapeHtml(effectivePageInfo.title) + '</title>');
    html = setMeta(html, 'name', 'description', effectivePageInfo.description);
    html = setMeta(html, 'name', 'robots', robots + ',max-image-preview:large');
    html = setMeta(html, 'property', 'og:type', 'website');
    html = setMeta(html, 'property', 'og:site_name', 'MOSWEB');
    html = setMeta(html, 'property', 'og:title', effectivePageInfo.title);
    html = setMeta(html, 'property', 'og:description', effectivePageInfo.description);
    html = setMeta(html, 'property', 'og:url', canonicalUrl);
    html = setMeta(html, 'property', 'og:image', ogImage);
    html = setMeta(html, 'property', 'og:image:secure_url', ogImage);
    html = setMeta(html, 'property', 'og:image:type', 'image/png');
    html = setMeta(html, 'property', 'og:image:alt', 'MOSWEB — Λογότυπο');
    html = setMeta(html, 'name', 'twitter:card', 'summary_large_image');
    html = setMeta(html, 'name', 'twitter:title', effectivePageInfo.title);
    html = setMeta(html, 'name', 'twitter:description', effectivePageInfo.description);
    html = setMeta(html, 'name', 'twitter:image', ogImage);

    const canonicalTag = '<link rel="canonical" href="' + escapeHtml(canonicalUrl) + '" />';
    if (/<link\s+rel=["']canonical["'][^>]*>/i.test(html)) {
      html = html.replace(/<link\s+rel=["']canonical["'][^>]*>/i, canonicalTag);
    } else {
      html = html.replace('</head>', '  ' + canonicalTag + '\n  </head>');
    }

    const schema = '<script id="mosweb-page-schema" type="application/ld+json">' + JSON.stringify({
      '@context': 'https://schema.org',
      '@type': page === 'contact' ? 'ContactPage' : page === 'topics' ? 'CollectionPage' : 'WebPage',
      name: effectivePageInfo.title,
      description: effectivePageInfo.description,
      url: canonicalUrl,
      isPartOf: { '@type': 'WebSite', name: 'MOSWEB', url: SITE + '/' },
    }).replace(/</g, '\\u003c') + '</script>';
    html = html.replace('</head>', '  ' + schema + '\n  </head>');

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=86400');
    return res.status(200).send(html);
  } catch (error) {
    console.error('MOSWEB page metadata error:', error);
    return res.status(502).send('Unable to build page metadata');
  }
}
