import crypto from 'node:crypto';

const SITE = 'https://www.mosweb.gr';
const SCOPES = ['https://www.googleapis.com/auth/webmasters.readonly', 'https://www.googleapis.com/auth/webmasters'];
const SITE_URL = process.env.GOOGLE_SEARCH_CONSOLE_SITE_URL || 'https://www.mosweb.gr/';

function base64url(value) {
  return Buffer.from(value).toString('base64url');
}

async function googleAccessToken() {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!raw) throw new Error('Google Search Console credentials are not configured in Vercel.');
  const account = JSON.parse(raw);
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64url(JSON.stringify({
    iss: account.client_email,
    scope: SCOPES.join(' '),
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  }));
  const unsigned = header + '.' + claim;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(unsigned);
  signer.end();
  const assertion = unsigned + '.' + signer.sign(account.private_key, 'base64url');
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error_description || result.error || 'Google OAuth failed');
  return result.access_token;
}

async function googleApi(path, token, body) {
  const response = await fetch('https://searchconsole.googleapis.com/' + path, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || 'Google Search Console API error');
  return data;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const anonKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  const authorization = req.headers.authorization || '';
  const userToken = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!supabaseUrl || !anonKey || !userToken) return res.status(401).json({ error: 'Admin authentication required' });

  try {
    const userResponse = await fetch(supabaseUrl + '/auth/v1/user', {
      headers: { apikey: anonKey, Authorization: 'Bearer ' + userToken },
    });
    if (!userResponse.ok) return res.status(401).json({ error: 'Invalid admin session' });
    const user = await userResponse.json();
    if (user?.app_metadata?.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });

    if (!process.env.GOOGLE_SERVICE_ACCOUNT_JSON) {
      return res.status(200).json({
        configured: false,
        message: 'Πρόσθεσε το Google service account στο Vercel και δώσε του πρόσβαση στο Search Console property.',
        required: ['GOOGLE_SERVICE_ACCOUNT_JSON', 'GOOGLE_SEARCH_CONSOLE_SITE_URL'],
        siteUrl: SITE_URL,
      });
    }

    const token = await googleAccessToken();
    const action = req.body?.action || 'status';
    if (action === 'status') return res.status(200).json({ configured: true, siteUrl: SITE_URL, message: 'Η σύνδεση Google Search Console είναι έτοιμη.' });

    if (action === 'inspect_all') {
      const categories = {
        'AI & Τεχνητή Νοημοσύνη': 'ai-texniti-noimosyni', 'Gaming': 'gaming',
        'Internet & Δίκτυα': 'internet-diktya', 'Smartphones': 'smartphones',
        'Επιχειρήσεις': 'epicheiriseis', 'Κρυπτονομίσματα': 'kryptonomismata',
        'Κυβερνο-ασφάλεια': 'kyverno-asfaleia', 'Λειτουργικά Συστήματα': 'leitourgika-systimata',
        'Λογισμικό': 'logismiko', 'Υλικό Υπολογιστών': 'yliko-ypologiston',
      };
      const articlesResponse = await fetch(supabaseUrl + '/rest/v1/articles?select=article_number,slug,category,canonical_url,title&status=eq.published&order=article_number.asc&limit=1000', {
        headers: { apikey: anonKey, Authorization: 'Bearer ' + userToken, Accept: 'application/json' },
      });
      if (!articlesResponse.ok) throw new Error('Δεν ήταν δυνατή η ανάκτηση δημοσιευμένων άρθρων από Supabase.');
      const articles = await articlesResponse.json();
      const urls = articles.map((article) => ({
        title: article.title,
        url: typeof article.canonical_url === 'string' && article.canonical_url.startsWith(SITE + '/')
          ? article.canonical_url
          : SITE + '/' + (categories[article.category] || 'articles') + '/article/' + article.article_number + '/' + encodeURIComponent(article.slug),
      }));
      const results = [];
      for (let offset = 0; offset < urls.length; offset += 5) {
        const batch = await Promise.all(urls.slice(offset, offset + 5).map(async (item) => {
          try {
            const inspected = await googleApi('v1/urlInspection/index:inspect', token, { inspectionUrl: item.url, siteUrl: SITE_URL, languageCode: 'el' });
            const index = inspected.inspectionResult?.indexStatusResult || {};
            return { title: item.title, url: item.url, verdict: index.verdict || 'UNKNOWN', coverageState: index.coverageState || 'Άγνωστη κατάσταση', indexingState: index.indexingState || 'UNKNOWN', pageFetchState: index.pageFetchState || 'UNKNOWN', robotsTxtState: index.robotsTxtState || 'UNKNOWN', googleCanonical: index.googleCanonical || '', userCanonical: index.userCanonical || '', lastCrawlTime: index.lastCrawlTime || null };
          } catch (error) {
            return { title: item.title, url: item.url, verdict: 'ERROR', coverageState: error.message };
          }
        }));
        results.push(...batch);
      }
      return res.status(200).json({ checked: results.length, indexed: results.filter((item) => item.verdict === 'PASS').length, notIndexed: results.filter((item) => item.verdict !== 'PASS').length, results });
    }

    if (action === 'inspect') {
      const inspectionUrl = String(req.body?.url || '');
      if (!inspectionUrl.startsWith(SITE + '/') && inspectionUrl !== SITE + '/') return res.status(400).json({ error: 'Μπορούν να ελεγχθούν μόνο URLs του MOSWEB.' });
      const result = await googleApi('v1/urlInspection/index:inspect', token, { inspectionUrl, siteUrl: SITE_URL, languageCode: 'el' });
      return res.status(200).json({ inspection: result.inspectionResult || result });
    }

    if (action === 'performance') {
      const endDate = new Date().toISOString().slice(0, 10);
      const start = new Date(Date.now() - 28 * 86400000).toISOString().slice(0, 10);
      const result = await googleApi('webmasters/v3/sites/' + encodeURIComponent(SITE_URL) + '/searchAnalytics/query', token, {
        startDate: start, endDate, dimensions: ['page'], rowLimit: 25,
      });
      return res.status(200).json({ startDate: start, endDate, rows: result.rows || [] });
    }

    if (action === 'submit_sitemaps') {
      const urls = [SITE + '/sitemap.xml', SITE + '/news-sitemap.xml'];
      const results = await Promise.all(urls.map(async (url) => {
        const response = await fetch('https://searchconsole.googleapis.com/webmasters/v3/sites/' + encodeURIComponent(SITE_URL) + '/sitemaps/' + encodeURIComponent(url), {
          method: 'PUT', headers: { Authorization: 'Bearer ' + token },
        });
        if (!response.ok) {
          const error = await response.json().catch(() => ({}));
          throw new Error(error.error?.message || 'Δεν υποβλήθηκε το ' + url);
        }
        return url;
      }));
      return res.status(200).json({ submitted: results });
    }

    return res.status(400).json({ error: 'Unknown action' });
  } catch (error) {
    console.error('MOSWEB Search Console error:', error);
    return res.status(502).json({ error: error.message || 'Search Console request failed' });
  }
}
