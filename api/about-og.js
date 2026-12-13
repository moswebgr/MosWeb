function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}

function setMeta(html, attribute, name, content) {
  const matcher = new RegExp('<meta\\s+(?=[^>]*\\b' + attribute + '="' + name + '")[^>]*>', 'i');
  const tag = '<meta ' + attribute + '="' + escapeHtml(name) + '" content="' + escapeHtml(content) + '" />';
  return matcher.test(html) ? html.replace(matcher, tag) : html.replace('</head>', '  ' + tag + '\n  </head>');
}

export default async function handler(req, res) {
  const title = 'Σχετικά με το MOSWEB | Τεχνολογία με απλά βήματα';
  const description = 'Γνωρίστε το MOSWEB, την ανεξάρτητη ενημερωτική ιστοσελίδα για την τεχνολογία, τα smartphones, τους υπολογιστές, το λογισμικό και τις ψηφιακές εξελίξεις.';
  const pageUrl = 'https://www.mosweb.gr/?page=about';
  const imageUrl = 'https://www.mosweb.gr/mosweb-favicon-share.png';

  try {
    const siteResponse = await fetch('https://www.mosweb.gr/', { headers: { 'User-Agent': 'MOSWEB-About-Metadata/1.0' } });
    if (!siteResponse.ok) throw new Error('Site template unavailable: ' + siteResponse.status);
    let html = await siteResponse.text();

    html = html.replace(/<title>[^<]*<\/title>/i, '<title>' + escapeHtml(title) + '</title>');
    html = setMeta(html, 'name', 'description', description);
    html = setMeta(html, 'name', 'robots', 'index,follow,max-image-preview:large');
    html = setMeta(html, 'property', 'og:type', 'website');
    html = setMeta(html, 'property', 'og:site_name', 'MOSWEB');
    html = setMeta(html, 'property', 'og:title', title);
    html = setMeta(html, 'property', 'og:description', description);
    html = setMeta(html, 'property', 'og:url', pageUrl);
    html = setMeta(html, 'property', 'og:image', imageUrl);
    html = setMeta(html, 'property', 'og:image:secure_url', imageUrl);
    html = setMeta(html, 'property', 'og:image:type', 'image/png');
    html = setMeta(html, 'property', 'og:image:alt', 'MOSWEB — Λογότυπο');
    html = setMeta(html, 'name', 'twitter:card', 'summary_large_image');
    html = setMeta(html, 'name', 'twitter:title', title);
    html = setMeta(html, 'name', 'twitter:description', description);
    html = setMeta(html, 'name', 'twitter:image', imageUrl);

    const canonicalTag = '<link rel="canonical" href="' + pageUrl + '" />';
    if (/<link\s+rel=["']canonical["'][^>]*>/i.test(html)) {
      html = html.replace(/<link\s+rel=["']canonical["'][^>]*>/i, canonicalTag);
    } else {
      html = html.replace('</head>', '  ' + canonicalTag + '\n  </head>');
    }

    const schema = '<script id="mosweb-about-schema" type="application/ld+json">' + JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: title,
      description,
      url: pageUrl,
      isPartOf: { '@type': 'WebSite', name: 'MOSWEB', url: 'https://www.mosweb.gr/' },
    }).replace(/</g, '\\u003c') + '</script>';
    html = html.replace('</head>', '  ' + schema + '\n  </head>');

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    // SEO metadata must always reflect the latest published/admin values, never stale edge HTML.
    res.setHeader('Cache-Control', 'no-store, max-age=0, must-revalidate');
    res.setHeader('Vercel-CDN-Cache-Control', 'no-store');
    return res.status(200).send(html);
  } catch (error) {
    console.error('MOSWEB About metadata error:', error);
    return res.status(502).send('Unable to build About page metadata');
  }
}
