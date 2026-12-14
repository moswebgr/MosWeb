import { useState } from 'react';

export default function SearchConsolePanel({ accessToken }) {
  const [state, setState] = useState({ loading: false, data: null, error: '', url: '', inspection: null });
  async function run(action, extra = {}) {
    setState((s) => ({ ...s, loading: true, error: '' }));
    try {
      const response = await fetch('/api/search-console', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + accessToken },
        body: JSON.stringify({ action, ...extra }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Η σύνδεση απέτυχε.');
      setState((s) => ({ ...s, loading: false, data, inspection: action === 'inspect' ? data.inspection : s.inspection }));
    } catch (error) {
      setState((s) => ({ ...s, loading: false, error: error.message }));
    }
  }
  return <section className="mw-seo-gsc">
    <div className="mw-seo-panel-head"><div><p className="admin-eyebrow">GOOGLE SEARCH CONSOLE</p><h3>Ευρετηρίαση και απόδοση Google</h3><p>Έλεγχος URL, δεδομένα αναζήτησης και υποβολή XML sitemap μέσω του επίσημου API.</p></div><button type="button" disabled={state.loading} onClick={() => run('status')}>{state.loading ? 'Σύνδεση…' : 'Έλεγχος σύνδεσης'}</button></div>
    {state.error && <p className="mw-seo-error">{state.error}</p>}
    {state.data?.configured === false && <div className="mw-seo-setup"><strong>Απαιτείται σύνδεση Google</strong><p>{state.data.message}</p><ol><li>Δημιούργησε Google Cloud service account και ενεργοποίησε το Search Console API.</li><li>Πρόσθεσε το email του service account ως χρήστη στο property του Search Console.</li><li>Στο Vercel πρόσθεσε GOOGLE_SERVICE_ACCOUNT_JSON (ολόκληρο το JSON key) και GOOGLE_SEARCH_CONSOLE_SITE_URL (π.χ. https://www.mosweb.gr/ ή sc-domain:mosweb.gr).</li><li>Κάνε redeploy το project.</li></ol></div>}
    {state.data?.configured && <div className="mw-seo-gsc-actions"><span className="mw-seo-connected">● Συνδεδεμένο: {state.data.siteUrl}</span><button type="button" disabled={state.loading} onClick={() => run('performance')}>Απόδοση 28 ημερών</button><button type="button" disabled={state.loading} onClick={() => run('submit_sitemaps')}>Υποβολή XML sitemaps</button><button type="button" disabled={state.loading} onClick={() => run('inspect_all')}>Έλεγχος όλων των άρθρων</button></div>}
    <div className="mw-seo-inspect"><label>Έλεγχος συγκεκριμένου URL<input value={state.url} onChange={(e) => setState((s) => ({ ...s, url: e.target.value }))} placeholder="https://www.mosweb.gr/smartphones/article/..." /></label><button type="button" disabled={state.loading || !state.url.trim()} onClick={() => run('inspect', { url: state.url.trim() })}>Επιθεώρηση URL</button></div>
    {state.inspection && <pre className="mw-seo-json">{JSON.stringify(state.inspection, null, 2)}</pre>}
    {state.data?.results && <div className="mw-seo-performance"><strong>Επιθεώρηση: {state.data.checked} URLs · {state.data.indexed} ευρετηριασμένα · {state.data.notIndexed} μη ευρετηριασμένα</strong><table className="admin-table"><thead><tr><th>Άρθρο</th><th>Google</th><th>Κατάσταση</th><th>Google canonical</th><th>Τελευταία ανίχνευση</th></tr></thead><tbody>{state.data.results.map((row) => <tr key={row.url}><td><a href={row.url} target="_blank" rel="noreferrer">{row.title}</a></td><td>{row.verdict}</td><td>{row.coverageState}</td><td>{row.googleCanonical || '—'}</td><td>{row.lastCrawlTime ? new Date(row.lastCrawlTime).toLocaleString('el-GR') : '—'}</td></tr>)}</tbody></table></div>}
    {state.data?.rows && <div className="mw-seo-performance"><strong>Αποτελέσματα αναζήτησης ({state.data.startDate} – {state.data.endDate})</strong><table className="admin-table"><thead><tr><th>Σελίδα</th><th>Clicks</th><th>Impressions</th><th>CTR</th><th>Θέση</th></tr></thead><tbody>{state.data.rows.map((row) => <tr key={row.keys?.[0]}><td>{row.keys?.[0]}</td><td>{row.clicks}</td><td>{row.impressions}</td><td>{(Number(row.ctr || 0) * 100).toFixed(1)}%</td><td>{Number(row.position || 0).toFixed(1)}</td></tr>)}</tbody></table></div>}
    {state.data?.submitted && <p className="mw-seo-connected">Υποβλήθηκαν: {state.data.submitted.join(', ')}</p>}
  </section>;
}
