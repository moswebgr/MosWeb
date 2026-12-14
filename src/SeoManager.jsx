import SearchConsolePanel from './SearchConsolePanel.jsx';
export function auditArticleSeo(article = {}) {
  const blocks = Array.isArray(article.body) ? article.body : [];
  const text = blocks.map((block) => block?.content || '').join(' ');
  const words = text.trim().split(/\s+/).filter(Boolean);
  const title = String(article.seo_title || article.title || '').trim();
  const description = String(article.meta_description || article.excerpt || '').trim();
  const keyword = String(article.focus_keyword || '').trim().toLocaleLowerCase('el');
  const headings = blocks.filter((block) => ['heading', 'subheading'].includes(block?.type));
  const paragraphs = blocks.filter((block) => block?.type === 'paragraph').map((block) => String(block.content || '').trim()).filter(Boolean);
  const images = blocks.filter((block) => block?.type === 'image');
  const linksText = blocks.map((block) => String(block?.url || block?.content || '')).join(' ');
  const checks = [
    { label: 'SEO τίτλος 30–60 χαρακτήρες', ok: title.length >= 30 && title.length <= 60, detail: title.length + ' χαρακτήρες' },
    { label: 'Meta description 120–160 χαρακτήρες', ok: description.length >= 120 && description.length <= 160, detail: description.length + ' χαρακτήρες' },
    { label: 'Ορίστηκε focus keyphrase', ok: Boolean(keyword), detail: keyword || 'Δεν έχει οριστεί' },
    { label: 'Keyphrase στον SEO τίτλο', ok: Boolean(keyword && title.toLocaleLowerCase('el').includes(keyword)), detail: keyword ? (title.toLocaleLowerCase('el').includes(keyword) ? 'Βρέθηκε' : 'Δεν βρέθηκε') : 'Απαιτείται keyphrase' },
    { label: 'Keyphrase στην εισαγωγή', ok: Boolean(keyword && text.slice(0, 300).toLocaleLowerCase('el').includes(keyword)), detail: keyword ? (text.slice(0, 300).toLocaleLowerCase('el').includes(keyword) ? 'Βρέθηκε' : 'Δεν βρέθηκε') : 'Απαιτείται keyphrase' },
    { label: 'Keyphrase στο URL', ok: Boolean(keyword && String(article.slug || '').toLocaleLowerCase('el').includes(keyword.replace(/\\s+/g, '-'))), detail: keyword ? (String(article.slug || '').toLocaleLowerCase('el').includes(keyword.replace(/\\s+/g, '-')) ? 'Βρέθηκε' : 'Δεν βρέθηκε') : 'Απαιτείται keyphrase' },
    { label: 'Keyphrase στη meta description', ok: Boolean(keyword && description.toLocaleLowerCase('el').includes(keyword)), detail: keyword ? (description.toLocaleLowerCase('el').includes(keyword) ? 'Βρέθηκε' : 'Δεν βρέθηκε') : 'Απαιτείται keyphrase' },
    { label: 'Keyphrase σε επικεφαλίδα', ok: Boolean(keyword && headings.some((block) => String(block.content || '').toLocaleLowerCase('el').includes(keyword))), detail: keyword ? (headings.some((block) => String(block.content || '').toLocaleLowerCase('el').includes(keyword)) ? 'Βρέθηκε' : 'Δεν βρέθηκε') : 'Απαιτείται keyphrase' },
    { label: 'Φυσική πυκνότητα keyphrase', ok: Boolean(keyword && text.toLocaleLowerCase('el').split(keyword).length - 1 >= 1 && (text.toLocaleLowerCase('el').split(keyword).length - 1) / Math.max(1, words.length) <= 0.04), detail: keyword ? ((text.toLocaleLowerCase('el').split(keyword).length - 1) + ' εμφανίσεις') : 'Απαιτείται keyphrase' },
    { label: 'Υπάρχουν επικεφαλίδες', ok: headings.length > 0, detail: headings.length + ' επικεφαλίδες' },
    { label: 'Άρθρο τουλάχιστον 300 λέξεων', ok: words.length >= 300, detail: words.length + ' λέξεις' },
    { label: 'Υπάρχουν σύνδεσμοι', ok: /https?:\/\//i.test(linksText), detail: /https?:\/\//i.test(linksText) ? 'Βρέθηκαν σύνδεσμοι' : 'Δεν εντοπίστηκαν' },
    { label: 'Όλες οι εικόνες έχουν ALT', ok: images.length > 0 && images.every((image) => String(image.alt || '').trim()), detail: images.length ? images.filter((image) => String(image.alt || '').trim()).length + '/' + images.length : 'Δεν υπάρχουν εικόνες στο σώμα' },
  ];
  const longParagraphs = paragraphs.filter((paragraph) => paragraph.split(/\s+/).length > 150).length;
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [];
  const longSentences = sentences.filter((sentence) => sentence.trim().split(/\s+/).length > 25).length;
  const readabilityChecks = [
    { label: 'Σύντομες παράγραφοι', ok: paragraphs.length > 0 && longParagraphs === 0, detail: longParagraphs ? longParagraphs + ' μεγάλες παράγραφοι' : paragraphs.length + ' παράγραφοι' },
    { label: 'Ποικιλία επικεφαλίδων', ok: headings.length >= 2, detail: headings.length + ' επικεφαλίδες' },
    { label: 'Σαφείς προτάσεις', ok: longSentences <= Math.max(1, Math.ceil(sentences.length * .25)), detail: longSentences + ' μεγάλες προτάσεις' },
  ];
  return {
    checks, readabilityChecks, words: words.length,
    score: Math.round(checks.filter((item) => item.ok).length / checks.length * 100),
    readability: Math.round(readabilityChecks.filter((item) => item.ok).length / readabilityChecks.length * 100),
  };
}

function Score({ value }) {
  const tone = value >= 75 ? 'good' : value >= 45 ? 'warn' : 'bad';
  return <span className={'mw-seo-pill ' + tone}>{value}/100</span>;
}

export function SeoArticleAnalysis({ article, articles = [] }) {
  const audit = auditArticleSeo(article);
  const terms = [article.focus_keyword, ...(article.secondary_keywords || []), ...(article.tags || [])].filter(Boolean).map((term) => String(term).toLocaleLowerCase('el'));
  const linkSuggestions = articles.filter((candidate) => candidate.id !== article.id && candidate.status === 'published').map((candidate) => ({ article: candidate, matches: terms.filter((term) => (candidate.title + ' ' + candidate.excerpt + ' ' + (candidate.tags || []).join(' ')).toLocaleLowerCase('el').includes(term)).length })).filter((item) => item.matches > 0).sort((a, b) => b.matches - a.matches).slice(0, 5);
  return <section className="mw-seo-panel wide">
    <div className="mw-seo-panel-head">
      <div><p className="admin-eyebrow">YOAST-STYLE CONTENT ANALYSIS</p><h3>Ανάλυση SEO & αναγνωσιμότητας</h3><p>Οι έλεγχοι ενημερώνονται αυτόματα όσο γράφεις. Το σκορ είναι καθοδηγητικό και δεν εγγυάται κατάταξη στη Google.</p></div>
      <div className="mw-seo-score-wrap"><strong className={audit.score >= 75 ? 'good' : audit.score >= 45 ? 'warn' : 'bad'}>{audit.score}</strong><span>SEO score / 100</span></div>
    </div>
    <div className="mw-seo-scorebar"><span style={{ width: audit.score + '%' }} /></div>
    <div className="mw-seo-analysis-grid">
      <div><h4>SEO Analysis</h4>{audit.checks.map((check) => <div className="mw-seo-check" key={check.label}><span className={check.ok ? 'ok' : 'issue'}>{check.ok ? '✓' : '!'}</span><div><strong>{check.label}</strong><small>{check.detail}</small></div></div>)}</div>
      <div><h4>Readability Analysis <span>{audit.readability}/100</span></h4>{audit.readabilityChecks.map((check) => <div className="mw-seo-check" key={check.label}><span className={check.ok ? 'ok' : 'issue'}>{check.ok ? '✓' : '!'}</span><div><strong>{check.label}</strong><small>{check.detail}</small></div></div>)}</div>
    </div>
    {linkSuggestions.length > 0 && <div className="mw-seo-link-suggestions"><h4>Προτεινόμενοι εσωτερικοί σύνδεσμοι</h4>{linkSuggestions.map(({ article: candidate, matches }) => <div key={candidate.id}><span>{candidate.title}</span><small>{matches} σχετικές λέξεις-κλειδιά</small></div>)}</div>}
    <div className="mw-seo-preview"><span>ΠΡΟΕΠΙΣΚΟΠΗΣΗ GOOGLE</span><strong>{article.seo_title || article.title || 'Τίτλος άρθρου'}</strong><small>www.mosweb.gr › {article.slug || 'url-arthrou'}</small><p>{article.meta_description || article.excerpt || 'Η περιγραφή του άρθρου θα εμφανιστεί εδώ.'}</p></div>
  </section>;
}

export function SeoDashboard({ articles, onEdit, accessToken }) {
  const items = articles.filter((article) => article.status === 'published').map((article) => ({ article, audit: auditArticleSeo(article) })).sort((a, b) => a.audit.score - b.audit.score);
  const average = items.length ? Math.round(items.reduce((sum, item) => sum + item.audit.score, 0) / items.length) : 0;
  return <section className="admin-editor mw-seo-dashboard">
    <div className="admin-section-title"><div><p className="admin-eyebrow">SEARCH OPTIMIZATION / CONTENT HEALTH</p><h2>SEO έλεγχος δημοσιευμένων άρθρων.</h2><p className="admin-cache-description">Αυτόματη ανάλυση περιεχομένου. Δεν αποτελεί μέτρηση της πραγματικής ευρετηρίασης Google.</p></div></div>
    <div className="mw-seo-kpis"><div><span>Δημοσιευμένα άρθρα</span><strong>{items.length}</strong></div><div><span>Καλή βαθμολογία (75+)</span><strong>{items.filter((item) => item.audit.score >= 75).length}</strong></div><div><span>Χρειάζονται βελτίωση</span><strong>{items.filter((item) => item.audit.score < 45).length}</strong></div><div><span>Μέσο SEO score</span><strong>{average}/100</strong></div></div>
    <SearchConsolePanel accessToken={accessToken} />
    <div className="admin-table-wrap"><table className="admin-table mw-seo-table"><thead><tr><th>Άρθρο</th><th>SEO score</th><th>Readability</th><th>Εκκρεμότητες</th><th /></tr></thead><tbody>{items.map(({ article, audit }) => <tr key={article.id}><td><strong>{article.title}</strong><small>{article.canonical_url || article.slug}</small></td><td><Score value={audit.score} /></td><td>{audit.readability}/100</td><td>{audit.checks.filter((check) => !check.ok).length}</td><td className="admin-row-actions"><button onClick={() => onEdit(article)}>Βελτιστοποίηση</button></td></tr>)}</tbody></table></div>
    <p className="mw-seo-note">Η βαθμολογία βασίζεται σε κανόνες περιεχομένου τύπου Yoast. Η πραγματική κατάσταση ευρετηρίασης και οι λόγοι αποκλεισμού απαιτούν σύνδεση με το Google Search Console.</p>
  </section>;
}
