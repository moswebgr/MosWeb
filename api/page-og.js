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

function buildLegalCrawlerContent(page) {
  const legalPages = {
    editorial: {
      heading: 'Συντακτική πολιτική του MOSWEB',
      body: '<p><strong>Τελευταία ενημέρωση: 24 Δεκεμβρίου 2026.</strong></p><p>Η συντακτική πολιτική περιγράφει τις αρχές επιλογής θεμάτων, έρευνας, συγγραφής, ελέγχου και διόρθωσης περιεχομένου του MOSWEB.</p><h2>Επιλογή θεμάτων και προστιθέμενη αξία</h2><p>Τα άρθρα πρέπει να προσφέρουν πλαίσιο, εξήγηση, πρακτικές συνέπειες ή πρωτότυπη σύνθεση πληροφοριών. Αποφεύγουμε την επανάληψη του ίδιου θέματος με διαφορετικό τίτλο και δεν δημοσιεύουμε κείμενα μόνο για να αυξήσουμε τον αριθμό των σελίδων.</p><h2>Πηγές και διασταύρωση</h2><p>Προτεραιότητα έχουν οι πρωτογενείς πηγές, όπως επίσημες ανακοινώσεις, τεχνικά δελτία, έγγραφα και δεδομένα αρμόδιων οργανισμών. Συμπληρώνονται από αξιόπιστα ειδησεογραφικά μέσα και ανεξάρτητες αναλύσεις. Διακρίνουμε τα επιβεβαιωμένα γεγονότα από ισχυρισμούς και εκτιμήσεις.</p><h2>Τεχνητή νοημοσύνη και επιμέλεια</h2><p>Εργαλεία τεχνητής νοημοσύνης μπορεί να χρησιμοποιούνται επικουρικά για έρευνα, οργάνωση ή γλωσσική επιμέλεια. Δεν αποτελούν πηγή αλήθειας και δεν υποκαθιστούν τον ανθρώπινο έλεγχο. Δεν πρέπει να επινοούνται γεγονότα, αριθμοί, δηλώσεις ή πηγές.</p><h2>Διορθώσεις και ενημερώσεις</h2><p>Ενημερώνουμε άρθρα όταν αλλάζουν ουσιώδη δεδομένα ή εντοπίζεται σφάλμα. Για τεκμηριωμένες παρατηρήσεις και αιτήματα διόρθωσης, επικοινωνήστε στο <a href="mailto:moswebgr@gmail.com">moswebgr@gmail.com</a>.</p><h2>Ανεξαρτησία και διαφημίσεις</h2><p>Οι διαφημίσεις δεν καθορίζουν τη συντακτική κάλυψη. Χορηγούμενα άρθρα και εμπορικές συνεργασίες πρέπει να επισημαίνονται ευδιάκριτα.</p>',
    },
    about: {
      heading: 'Σχετικά με το MOSWEB',
      body: '<p>Το MOSWEB είναι ανεξάρτητη ελληνική ενημερωτική ιστοσελίδα που καλύπτει τεχνολογία, κυβερνοασφάλεια, gaming, κρυπτονομίσματα, ψηφιακή οικονομία και επιλεγμένες διεθνείς εξελίξεις.</p><p>Δημοσιεύει ειδήσεις, αναλύσεις και πρακτικούς οδηγούς, με αναφορές στις πηγές ώστε οι αναγνώστες να μπορούν να ελέγχουν την αρχική πληροφόρηση και να κατανοούν το πλαίσιο κάθε θέματος.</p><p>Για ερωτήσεις, προτάσεις ή αιτήματα διόρθωσης και επικαιροποίησης, επισκεφθείτε τη <a href="/?page=contact">σελίδα επικοινωνίας</a>.</p>',
    },
    contact: {
      heading: 'Επικοινωνία με το MOSWEB',
      body: '<p>Για ερωτήσεις, προτάσεις, παρατηρήσεις, διορθώσεις ή θέματα συνεργασίας, μπορείτε να επικοινωνήσετε με το MOSWEB μέσω email.</p><p><strong>Email επικοινωνίας:</strong> <a href="mailto:moswebgr@gmail.com">moswebgr@gmail.com</a></p>',
    },
    works: {
      heading: 'Jobs — Πλατφόρμες εύρεσης εργασίας',
      body: '<p>Συγκεντρώσαμε πλατφόρμες αναζήτησης εργασίας στην Ελλάδα και το εξωτερικό, επαγγελματικά δίκτυα, υπηρεσίες στελέχωσης, remote και freelance marketplaces, καθώς και δημόσιες πύλες απασχόλησης. Οι σύνδεσμοι οδηγούν στις επίσημες ιστοσελίδες των υπηρεσιών.</p><ul><li><a href="https://www.kariera.gr/">Kariera.gr</a></li><li><a href="https://www.skywalker.gr/">Skywalker</a></li><li><a href="https://www.jobfind.gr/">Jobfind</a></li><li><a href="https://www.proson.gr/ergasia">Proson</a></li><li><a href="https://www.linkedin.com/jobs/">LinkedIn Jobs</a></li><li><a href="https://gr.indeed.com/">Indeed Greece</a></li><li><a href="https://gr.jooble.org/">Jooble</a></li><li><a href="https://www.collegelink.gr/el/theseis-ergasias/">CollegeLink</a></li><li><a href="https://www.asep.gr/">ΑΣΕΠ</a></li><li><a href="https://www.dypa.gov.gr/">ΔΥΠΑ</a></li><li><a href="https://eures.europa.eu/index_el">EURES</a></li><li><a href="https://www.adecco.gr/">Adecco</a></li><li><a href="https://www.randstad.gr/">Randstad</a></li><li><a href="https://www.glassdoor.com/Job/">Glassdoor</a></li><li><a href="https://www.upwork.com/">Upwork</a></li><li><a href="https://remoteok.com/">Remote OK</a></li></ul>',
    },
    privacy: {
      heading: 'Πολιτική απορρήτου και cookies',
      body: '<p><strong>Τελευταία ενημέρωση: 5 Δεκεμβρίου 2026.</strong></p><p>Η πολιτική αυτή αφορά τη χρήση της ιστοσελίδας <a href="https://www.mosweb.gr/">www.mosweb.gr</a> και εξηγεί τις κατηγορίες δεδομένων που ενδέχεται να υποβάλλονται σε επεξεργασία, τους σκοπούς, τους παρόχους και τις επιλογές των επισκεπτών.</p><h2>Υπεύθυνος επεξεργασίας και επικοινωνία</h2><p>Για θέματα προστασίας δεδομένων μπορείτε να επικοινωνείτε στο <a href="mailto:moswebgr@gmail.com">moswebgr@gmail.com</a>. Η πλήρης νομική επωνυμία και η ταχυδρομική διεύθυνση του φορέα εκμετάλλευσης πρέπει να συμπληρωθούν από τον διαχειριστή της ιστοσελίδας.</p><h2>Κατηγορίες δεδομένων</h2><p>Ανάλογα με τη χρήση της ιστοσελίδας, ενδέχεται να υποβάλλονται σε επεξεργασία τεχνικά δεδομένα αιτημάτων και συσκευής, δεδομένα επισκεψιμότητας, στοιχεία που περιλαμβάνονται σε μηνύματα επικοινωνίας, καθώς και δεδομένα cookies ή παρόμοιων τεχνολογιών διαφήμισης.</p><h2>Σκοποί και νομικές βάσεις</h2><p>Τα δεδομένα μπορεί να χρησιμοποιούνται για τη λειτουργία, συντήρηση και ασφάλεια της ιστοσελίδας, την απάντηση σε αιτήματα επικοινωνίας, τη μέτρηση επισκεψιμότητας και την προβολή ή μέτρηση διαφημίσεων. Όπου απαιτείται από τη νομοθεσία, οι μη απαραίτητες τεχνολογίες και η διαφημιστική επεξεργασία βασίζονται σε συγκατάθεση.</p><h2>Cookies και διαφημίσεις</h2><p>Το MOSWEB έχει ενσωματώσει κώδικα Google AdSense. Η Google και οι συνεργάτες της ενδέχεται να χρησιμοποιούν cookies ή παρόμοια αναγνωριστικά για την προβολή, τη μέτρηση και, όπου επιτρέπεται, την εξατομίκευση διαφημίσεων. Οι επιλογές συγκατάθεσης και οι ρυθμίσεις του προγράμματος περιήγησης επηρεάζουν τις σχετικές τεχνολογίες.</p><p>Περισσότερες πληροφορίες παρέχονται στην <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Πολιτική Απορρήτου της Google</a> και στις ρυθμίσεις απορρήτου που εμφανίζονται στον ιστότοπο.</p><h2>Εξωτερικοί πάροχοι</h2><p>Η ιστοσελίδα χρησιμοποιεί υπηρεσίες φιλοξενίας και διανομής περιεχομένου της Vercel, βάση δεδομένων και λειτουργίες περιεχομένου μέσω Supabase, καθώς και υπηρεσίες της Google για γραμματοσειρές και διαφημίσεις. Επιμέρους λειτουργίες μπορεί να επικοινωνούν με υπηρεσίες δεδομένων και κοινωνικά δίκτυα.</p><h2>Χρόνος διατήρησης</h2><p>Τα τεχνικά αρχεία καταγραφής διατηρούνται για όσο απαιτείται για λόγους ασφάλειας και λειτουργίας. Τα στατιστικά επισκεψιμότητας και τα μηνύματα επικοινωνίας διατηρούνται για όσο απαιτείται για τους αντίστοιχους σκοπούς και τις νόμιμες υποχρεώσεις.</p><h2>Δικαιώματα και επικοινωνία</h2><p>Υπό τις προϋποθέσεις του GDPR, μπορείτε να ζητήσετε πρόσβαση, διόρθωση, διαγραφή, περιορισμό, φορητότητα ή να ασκήσετε δικαίωμα εναντίωσης. Όταν η επεξεργασία βασίζεται σε συγκατάθεση, μπορείτε να την ανακαλέσετε. Για σχετικά αιτήματα γράψτε στο <a href="mailto:moswebgr@gmail.com">moswebgr@gmail.com</a>. Μπορείτε επίσης να απευθυνθείτε στην <a href="https://www.dpa.gr/" target="_blank" rel="noopener noreferrer">Αρχή Προστασίας Δεδομένων Προσωπικού Χαρακτήρα</a>.</p>',
    },
    gdpr: {
      heading: 'Τα δικαιώματά σας βάσει GDPR',
      body: '<p><strong>Τελευταία ενημέρωση: 6 Δεκεμβρίου 2026.</strong></p><p>Ο Γενικός Κανονισμός Προστασίας Δεδομένων (ΕΕ) 2016/679 προβλέπει δικαιώματα σχετικά με την επεξεργασία προσωπικών δεδομένων. Για τις κατηγορίες δεδομένων, τους σκοπούς και τους παρόχους, διαβάστε την <a href="/?page=privacy">Πολιτική Απορρήτου και Cookies</a>.</p><h2>Υπεύθυνος επεξεργασίας και επικοινωνία</h2><p>Για αιτήματα σχετικά με προσωπικά δεδομένα μπορείτε να επικοινωνείτε στο <a href="mailto:moswebgr@gmail.com">moswebgr@gmail.com</a>. Η πλήρης νομική επωνυμία και η ταχυδρομική διεύθυνση του φορέα εκμετάλλευσης πρέπει να συμπληρωθούν από τον διαχειριστή.</p><h2>Τα δικαιώματά σας</h2><ul><li>Πρόσβαση στα προσωπικά δεδομένα.</li><li>Διόρθωση ανακριβών ή ελλιπών δεδομένων.</li><li>Διαγραφή, όταν συντρέχουν οι νόμιμες προϋποθέσεις.</li><li>Περιορισμός της επεξεργασίας.</li><li>Φορητότητα, όπου εφαρμόζεται.</li><li>Εναντίωση σε επεξεργασία που βασίζεται σε έννομο συμφέρον.</li><li>Ανάκληση συγκατάθεσης, όταν η επεξεργασία βασίζεται σε αυτή.</li></ul><h2>Υποβολή αιτήματος</h2><p>Στείλτε email στο <a href="mailto:moswebgr@gmail.com">moswebgr@gmail.com</a> με θέμα «Αίτημα GDPR». Θα απαντήσουμε χωρίς αδικαιολόγητη καθυστέρηση και κατά κανόνα εντός ενός μήνα, σύμφωνα με τον GDPR.</p><h2>Δικαίωμα καταγγελίας</h2><p>Μπορείτε να υποβάλετε καταγγελία στην αρμόδια εποπτική αρχή. Στην Ελλάδα αρμόδια είναι η <a href="https://www.dpa.gr/" target="_blank" rel="noopener noreferrer">Αρχή Προστασίας Δεδομένων Προσωπικού Χαρακτήρα</a>.</p>',
    },
    terms: {
      heading: 'Όροι χρήσης',
      body: '<p><strong>Τελευταία ενημέρωση: 5 Δεκεμβρίου 2026.</strong></p><p>Το MOSWEB είναι ανεξάρτητη ενημερωτική ιστοσελίδα τεχνολογικού περιεχομένου. Η πρόσβαση και χρήση της ιστοσελίδας προϋποθέτουν νόμιμη συμπεριφορά και σεβασμό των δικαιωμάτων τρίτων.</p><h2>Περιεχόμενο και πνευματική ιδιοκτησία</h2><p>Τα πρωτότυπα κείμενα, γραφικά, λογότυπα και λοιπά στοιχεία του MOSWEB προστατεύονται από την ισχύουσα νομοθεσία. Δεν επιτρέπεται η αναδημοσίευση ή εμπορική εκμετάλλευσή τους χωρίς άδεια, πέρα από τις χρήσεις που επιτρέπει ο νόμος. Τα δικαιώματα υλικού τρίτων ανήκουν στους αντίστοιχους δικαιούχους.</p><h2>Ενημερωτικός χαρακτήρας</h2><p>Τα άρθρα, οι ειδήσεις και οι οδηγοί παρέχονται για γενική ενημέρωση. Δεν αποτελούν εξατομικευμένη τεχνική, νομική, οικονομική, φορολογική ή επενδυτική συμβουλή. Οι πληροφορίες μπορεί να αλλάζουν και το MOSWEB μπορεί να διορθώνει ή να ενημερώνει το περιεχόμενο.</p><h2>Εξωτερικοί σύνδεσμοι και διαφημίσεις</h2><p>Η ιστοσελίδα μπορεί να περιλαμβάνει συνδέσμους προς υπηρεσίες τρίτων και διαφημίσεις. Οι τρίτοι πάροχοι διέπονται από τους δικούς τους όρους και πολιτικές. Τυχόν χορηγούμενο περιεχόμενο επισημαίνεται όπου απαιτείται.</p><h2>Ασφαλής και νόμιμη χρήση</h2><p>Απαγορεύεται η εισαγωγή κακόβουλου κώδικα, η αυτοματοποιημένη κατάχρηση της ιστοσελίδας και η μη εξουσιοδοτημένη πρόσβαση σε συστήματα ή δεδομένα.</p><h2>Εφαρμοστέο δίκαιο και επικοινωνία</h2><p>Εφαρμόζεται το ελληνικό και το σχετικό ενωσιακό δίκαιο, με την επιφύλαξη αναγκαστικών διατάξεων. Για ερωτήσεις μπορείτε να επικοινωνήσετε στο <a href="mailto:moswebgr@gmail.com">moswebgr@gmail.com</a>.</p>',
    },
  }
  const content = legalPages[page]
  if (!content) return null
  return {
    markup: '<main class="mosweb-crawler-legal section-wrap"><h1>' + content.heading + '</h1>' + content.body + '</main>',
    schema: null,
  }
}

async function buildCrawlerContent(page, category) {
  const legalContent = buildLegalCrawlerContent(page)
  if (legalContent) return legalContent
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
    description: 'Ειδήσεις, αναλύσεις και πρακτικοί οδηγοί για τεχνολογία, κυβερνοασφάλεια, gaming, κρυπτονομίσματα, ψηφιακή οικονομία και διεθνείς εξελίξεις από το MOSWEB.',
  },
  news: {
    title: 'Νέα και αναλύσεις από τον ψηφιακό κόσμο | MOSWEB',
    description: 'Διαβάστε ειδήσεις, αναλύσεις και πρακτικούς οδηγούς για τεχνολογία, κυβερνοασφάλεια, gaming, κρυπτονομίσματα και ψηφιακές εξελίξεις.',
  },
  magazine: {
    title: 'Το περιοδικό του MOSWEB',
    description: 'Διαβάστε δωρεάν τα ψηφιακά τεύχη του περιοδικού MOSWEB και ανακαλύψτε το αρχείο των προηγούμενων εκδόσεων.',
  },
  topics: {
    title: 'Τεχνολογικά Νέα - Κατηγορίες',
    description: 'Εξερευνήστε τις κατηγορίες του MOSWEB: τεχνολογία, hardware, software, κυβερνοασφάλεια, AI, gaming, κρυπτονομίσματα, επιχειρήσεις και διεθνείς εξελίξεις.',
  },
  editorial: {
    title: 'Συντακτική Πολιτική | MOSWEB',
    description: 'Πώς το MOSWEB επιλέγει θέματα, ελέγχει πηγές, επιμελείται δημοσιεύσεις και διορθώνει λάθη. Διαφάνεια για τεχνητή νοημοσύνη και διαφημίσεις.',
  },
  about: {
    title: 'Σχετικά με το MOSWEB | Η συντακτική μας ταυτότητα',
    description: 'Γνωρίστε το MOSWEB, την ανεξάρτητη ελληνική ενημερωτική ιστοσελίδα για τεχνολογία, gaming, κυβερνοασφάλεια, κρυπτονομίσματα και τον ψηφιακό κόσμο.',
  },
  contact: {
    title: 'Επικοινωνία | MOSWEB',
    description: 'Επικοινωνήστε με το MOSWEB μέσω email για ερωτήσεις, προτάσεις, διορθώσεις ή συνεργασίες.',
  },
  works: {
    title: 'Jobs — Πλατφόρμες εύρεσης εργασίας και αποστολής βιογραφικού | MOSWEB',
    description: 'Οργανωμένος κατάλογος με ελληνικές και διεθνείς πλατφόρμες εύρεσης εργασίας, επαγγελματικά δίκτυα, remote θέσεις και δημόσιες υπηρεσίες.',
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
  const page = rawPage === 'blog' ? 'news' : rawPage === 'work' ? 'works' : rawPage;
  const category = typeof req.query.category === 'string' ? req.query.category.trim().slice(0, 120) : '';
  if (rawPage === 'blog') {
    const destination = SITE + '/?page=news' + (category ? '&category=' + encodeURIComponent(category) : '');
    res.setHeader('Location', destination);
    return res.status(301).end();
  }
  if (!pages[page] || (category && page !== 'news')) return res.status(404).send('Page not found');

  const pageInfo = category
    ? {
        title: 'Άρθρα και αναλύσεις για ' + category + ' | MOSWEB',
        description: 'Διαβάστε άρθρα, ειδήσεις, οδηγούς και αναλύσεις για ' + category + ' στο MOSWEB.',
      }
    : pages[page];
  const hasSearchQuery = typeof req.query.search === 'string' && req.query.search.trim().length > 0;
  const canonicalUrl = page === 'home' ? SITE + '/' : page === 'works' ? SITE + '/?page=work' : SITE + '/?page=' + encodeURIComponent(page) +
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
      '@type': page === 'contact' ? 'ContactPage' : ['topics', 'works'].includes(page) ? 'CollectionPage' : 'WebPage',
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
        '<li><a href="' + SITE + '/?page=editorial">Συντακτική πολιτική</a></li>' +
        '<li><a href="' + SITE + '/?page=contact">Επικοινωνία</a></li>' +
        '<li><a href="' + SITE + '/?page=work">Jobs — Πλατφόρμες εύρεσης εργασίας</a></li>' +
        '<li><a href="' + SITE + '/?page=privacy">Πολιτική Απορρήτου και Cookies</a></li>' +
        '<li><a href="' + SITE + '/?page=gdpr">Προστασία Προσωπικών Δεδομένων (GDPR)</a></li>' +
        '<li><a href="' + SITE + '/?page=terms">Όροι Χρήσης</a></li>' +
        '</ul></nav>';
      html = html.replace('</body>', legalNavigation + '\n</body>');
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
