import SearchConsolePanel from './SearchConsolePanel.jsx';
import { getRelatedArticles } from './article-related.js';

const normalizeText = (value = '') => String(value)
  .toLocaleLowerCase('el')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/ς/g, 'σ')
  .replace(/[^\p{L}\p{N}]+/gu, ' ')
  .trim();

const toSlugPhrase = (value = '') => {
  const greek = normalizeText(value)
    .replace(/τραμπ/g, 'trump').replace(/αι/g, 'ai').replace(/ει/g, 'ei').replace(/οι/g, 'oi')
    .replace(/ου/g, 'ou').replace(/αυ/g, 'av').replace(/ευ/g, 'ev')
    .replace(/μπ/g, 'mp').replace(/ντ/g, 'nt').replace(/γκ/g, 'gk')
    .replace(/γγ/g, 'ng').replace(/τσ/g, 'ts').replace(/τζ/g, 'tz');
  const transliteration = {
    α:'a', β:'v', γ:'g', δ:'d', ε:'e', ζ:'z', η:'i', θ:'th', ι:'i',
    κ:'k', λ:'l', μ:'m', ν:'n', ξ:'x', ο:'o', π:'p', ρ:'r', σ:'s',
    τ:'t', υ:'y', φ:'f', χ:'ch', ψ:'ps', ω:'o',
  };
  return [...greek].map((character) => transliteration[character] ?? character)
    .join('').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
};

const hasPhrase = (text, phrase) => {
  const normalizedText = normalizeText(text);
  const normalizedPhrase = normalizeText(phrase);
  return Boolean(normalizedPhrase && normalizedText.includes(normalizedPhrase));
};

export function auditArticleSeo(article = {}, articles = []) {
  const blocks = Array.isArray(article.body) ? article.body : [];
  const text = blocks.map((block) => block?.content || '').join(' ');
  const words = text.trim().split(/\s+/).filter(Boolean);
  const title = String(article.seo_title || article.title || '').trim();
  const description = String(article.meta_description || article.excerpt || '').trim();
  const keyword = String(article.focus_keyword || '').trim();
  const headings = blocks.filter((block) => ['heading', 'subheading'].includes(block?.type));
  const paragraphs = blocks.filter((block) => block?.type === 'paragraph')
    .map((block) => String(block.content || '').trim()).filter(Boolean);
  const images = blocks.filter((block) => block?.type === 'image');
  const urls = [
    article.source,
    ...blocks.flatMap((block) => [block?.url, block?.content]),
  ].filter(Boolean).join(' ');
  const relatedArticles = getRelatedArticles(article, articles);
  const internalLink = /https?:\/\/(?:www\.)?mosweb\.gr\//i.test(urls)
    || /(?:^|\s)\/(?:[^\s]+\/)?article\/\d+\//i.test(urls)
    || relatedArticles.length > 0;
  const externalLink = /https?:\/\//i.test(urls.replace(/https?:\/\/(?:www\.)?mosweb\.gr\//gi, ''));
  const keywordCount = keyword ? normalizeText(text).split(normalizeText(keyword)).length - 1 : 0;
  const density = words.length ? keywordCount / words.length : 0;
  const slugPhrase = toSlugPhrase(keyword);
  const slugHasKeyword = Boolean(slugPhrase && String(article.slug || '').toLowerCase().includes(slugPhrase));
  const titleHasKeyword = hasPhrase(title, keyword);
  const descriptionHasKeyword = hasPhrase(description, keyword);
  const introHasKeyword = hasPhrase(text.slice(0, 300), keyword);
  const headingHasKeyword = headings.some((block) => hasPhrase(block.content || '', keyword));
  const contentPoints = words.length >= 600 ? 10 : words.length >= 300 ? 6 : words.length >= 150 ? 3 : 0;
  const imageAltOk = images.length
    ? images.every((image) => String(image.alt || '').trim().length >= 5)
    : Boolean(article.cover_image_url);
  const checks = [
    { label: 'SEO τίτλος 30–60 χαρακτήρες', ok: title.length >= 30 && title.length <= 60, points: 8, detail: title.length + ' χαρακτήρες' },
    { label: 'Κεντρική φράση στον SEO τίτλο', ok: titleHasKeyword, points: 10, detail: keyword ? (titleHasKeyword ? 'Βρέθηκε' : 'Δεν βρέθηκε') : 'Ορίστε focus keyword' },
    { label: 'Meta description 120–160 χαρακτήρες', ok: description.length >= 120 && description.length <= 160, points: 8, detail: description.length + ' χαρακτήρες' },
    { label: 'Κεντρική φράση στη meta description', ok: descriptionHasKeyword, points: 8, detail: keyword ? (descriptionHasKeyword ? 'Βρέθηκε' : 'Δεν βρέθηκε') : 'Ορίστε focus keyword' },
    { label: 'Ορισμένη κεντρική φράση αναζήτησης', ok: Boolean(keyword), points: 6, detail: keyword || 'Δεν έχει οριστεί' },
    { label: 'Κεντρική φράση στην εισαγωγή', ok: introHasKeyword, points: 8, detail: keyword ? (introHasKeyword ? 'Βρέθηκε στην αρχή' : 'Δεν βρέθηκε στις πρώτες 300 λέξεις/χαρακτήρες') : 'Ορίστε focus keyword' },
    { label: 'Περιγραφικό URL με τη φράση-κλειδί', ok: slugHasKeyword, points: 6, detail: slugHasKeyword ? 'Ταιριάζει με το URL' : (keyword ? 'Δεν εντοπίστηκε στο URL' : 'Ορίστε focus keyword') },
    { label: 'Κεντρική φράση σε επικεφαλίδα', ok: headingHasKeyword, points: 8, detail: keyword ? (headingHasKeyword ? 'Βρέθηκε' : 'Δεν βρέθηκε') : 'Ορίστε focus keyword' },
    { label: 'Φυσική χρήση της φράσης-κλειδιού', ok: Boolean(keyword && density >= 0.001 && density <= 0.035), points: 4, detail: keyword ? keywordCount + ' εμφανίσεις · ' + (density * 100).toFixed(1) + '%' : 'Ορίστε focus keyword' },
    { label: 'Δομή με τουλάχιστον 2 επικεφαλίδες', ok: headings.length >= 2, points: 6, detail: headings.length + ' επικεφαλίδες' },
    { label: 'Επαρκές και ουσιαστικό περιεχόμενο (600+ λέξεις)', ok: contentPoints === 10, points: 10, earnedPoints: contentPoints, detail: words.length + ' λέξεις' },
    { label: 'Σχετικοί εσωτερικοί σύνδεσμοι', ok: internalLink, points: 8, detail: internalLink ? (relatedArticles.length ? relatedArticles.length + ' σχετικά άρθρα εμφανίζονται στη σελίδα' : 'Βρέθηκε σύνδεσμος προς MOSWEB') : 'Προσθέστε σύνδεσμο σε σχετικό άρθρο MOSWEB' },
    { label: 'Εξωτερική πηγή / τεκμηρίωση', ok: externalLink, points: 5, detail: externalLink ? 'Βρέθηκε εξωτερική πηγή' : 'Προσθέστε αξιόπιστη πηγή όπου χρειάζεται' },
    { label: 'Εικόνες με περιγραφικό ALT', ok: imageAltOk, points: 5, detail: images.length ? images.filter((image) => String(image.alt || '').trim().length >= 5).length + '/' + images.length + ' εικόνες' : (article.cover_image_url ? 'Κεντρική εικόνα με ALT από τον τίτλο' : 'Δεν υπάρχει εικόνα') },
  ].map((check) => ({ ...check, earnedPoints: check.earnedPoints ?? (check.ok ? check.points : 0) }));

  const longParagraphs = paragraphs.filter((paragraph) => paragraph.split(/\s+/).length > 150).length;
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [];
  const longSentences = sentences.filter((sentence) => sentence.trim().split(/\s+/).length > 25).length;
  const readabilityChecks = [
    { label: 'Σύντομες παράγραφοι', ok: paragraphs.length > 0 && longParagraphs === 0, detail: longParagraphs ? longParagraphs + ' μεγάλες παράγραφοι' : paragraphs.length + ' παράγραφοι' },
    { label: 'Ποικιλία επικεφαλίδων', ok: headings.length >= 2, detail: headings.length + ' επικεφαλίδες' },
    { label: 'Σαφείς προτάσεις', ok: sentences.length > 0 && longSentences <= Math.max(1, Math.ceil(sentences.length * .25)), detail: longSentences + ' μεγάλες προτάσεις' },
  ];

  return {
    checks,
    readabilityChecks,
    words: words.length,
    score: Math.round(checks.reduce((sum, item) => sum + item.earnedPoints, 0)),
    readability: Math.round(readabilityChecks.filter((item) => item.ok).length / readabilityChecks.length * 100),
  };
}

function Score({ value }) {
  const tone = value >= 80 ? 'good' : value >= 60 ? 'warn' : 'bad';
  return <span className={'mw-seo-pill ' + tone}>{value}/100</span>;
}

export function SeoArticleAnalysis({ article, articles = [] }) {
  const audit = auditArticleSeo(article, articles);
  const terms = [article.focus_keyword, ...(article.secondary_keywords || []), ...(article.tags || [])]
    .filter(Boolean).map((term) => normalizeText(term));
  const linkSuggestions = articles.filter((candidate) => candidate.id !== article.id && candidate.status === 'published')
    .map((candidate) => ({
      article: candidate,
      matches: terms.filter((term) => term && normalizeText(candidate.title + ' ' + candidate.excerpt + ' ' + (candidate.tags || []).join(' ')).includes(term)).length,
    }))
    .filter((item) => item.matches > 0)
    .sort((a, b) => b.matches - a.matches).slice(0, 5);

  return <section className="mw-seo-panel wide">
    <div className="mw-seo-panel-head">
      <div><p className="admin-eyebrow">YOAST-STYLE CONTENT ANALYSIS</p><h3>Ανάλυση SEO & αναγνωσιμότητας</h3><p>Στόχος: 80/100. Η βαθμολογία ελέγχει συγκεκριμένα στοιχεία της σελίδας· δεν αποτελεί πρόβλεψη κατάταξης στη Google.</p></div>
      <div className="mw-seo-score-wrap"><strong className={audit.score >= 80 ? 'good' : audit.score >= 60 ? 'warn' : 'bad'}>{audit.score}</strong><span>SEO score / 100</span></div>
    </div>
    <div className="mw-seo-scorebar"><span style={{ width: audit.score + '%' }} /></div>
    <div className="mw-seo-analysis-grid">
      <div><h4>SEO Analysis <span>{audit.score}/100</span></h4>{audit.checks.map((check) => <div className="mw-seo-check" key={check.label}><span className={check.ok ? 'ok' : 'issue'}>{check.ok ? '✓' : '!'}</span><div><strong>{check.label} · {check.earnedPoints}/{check.points}</strong><small>{check.detail}</small></div></div>)}</div>
      <div><h4>Readability Analysis <span>{audit.readability}/100</span></h4>{audit.readabilityChecks.map((check) => <div className="mw-seo-check" key={check.label}><span className={check.ok ? 'ok' : 'issue'}>{check.ok ? '✓' : '!'}</span><div><strong>{check.label}</strong><small>{check.detail}</small></div></div>)}</div>
    </div>
    {linkSuggestions.length > 0 && <div className="mw-seo-link-suggestions"><h4>Προτεινόμενοι εσωτερικοί σύνδεσμοι</h4>{linkSuggestions.map(({ article: candidate, matches }) => <div key={candidate.id}><span>{candidate.title}</span><small>{matches} σχετικές λέξεις-κλειδιά</small></div>)}</div>}
    <div className="mw-seo-preview"><span>ΠΡΟΕΠΙΣΚΟΠΗΣΗ GOOGLE</span><strong>{article.seo_title || article.title || 'Τίτλος άρθρου'}</strong><small>www.mosweb.gr › {article.slug || 'url-arthrou'}</small><p>{article.meta_description || article.excerpt || 'Η περιγραφή του άρθρου θα εμφανιστεί εδώ.'}</p></div>
  </section>;
}

export function SeoDashboard({ articles, onEdit, accessToken }) {
  const items = articles.filter((article) => article.status === 'published')
    .map((article) => ({ article, audit: auditArticleSeo(article, articles) }))
    .sort((a, b) => a.audit.score - b.audit.score);
  const average = items.length ? Math.round(items.reduce((sum, item) => sum + item.audit.score, 0) / items.length) : 0;
  return <section className="admin-editor mw-seo-dashboard">
    <div className="admin-section-title"><div><p className="admin-eyebrow">SEARCH OPTIMIZATION / CONTENT HEALTH</p><h2>SEO έλεγχος δημοσιευμένων άρθρων.</h2><p className="admin-cache-description">Στόχος του MOSWEB: μέσο SEO score τουλάχιστον 80/100. Η πραγματική ευρετηρίαση μετριέται ξεχωριστά στο Search Console.</p></div></div>
    <div className="mw-seo-kpis"><div><span>Δημοσιευμένα άρθρα</span><strong>{items.length}</strong></div><div><span>Άρθρα με 80+</span><strong>{items.filter((item) => item.audit.score >= 80).length}</strong></div><div><span>Κάτω από 60</span><strong>{items.filter((item) => item.audit.score < 60).length}</strong></div><div><span>Μέσο SEO score</span><strong>{average}/100</strong></div></div>
    <SearchConsolePanel accessToken={accessToken} />
    <div className="admin-table-wrap"><table className="admin-table mw-seo-table"><thead><tr><th>Άρθρο</th><th>SEO score</th><th>Readability</th><th>Εκκρεμότητες</th><th /></tr></thead><tbody>{items.map(({ article, audit }) => <tr key={article.id}><td><strong>{article.title}</strong><small>{article.canonical_url || article.slug}</small></td><td><Score value={audit.score} /></td><td>{audit.readability}/100</td><td>{audit.checks.filter((check) => !check.ok).length}</td><td className="admin-row-actions"><button onClick={() => onEdit(article)}>Βελτιστοποίηση</button></td></tr>)}</tbody></table></div>
    <p className="mw-seo-note">Η βαθμολογία βασίζεται σε έλεγχο μεταδεδομένων, δομής, περιεχομένου, συνδέσμων και εικόνων. Δεν αποτελεί μέτρηση της κατάταξης ή της ευρετηρίασης Google.</p>
  </section>;
}
