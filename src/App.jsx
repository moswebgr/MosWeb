import { useEffect, useState } from 'react'
import mosweb from './assets/mosweb.jpg'
import Admin from './Admin.jsx'
import { supabase } from './lib/supabase.js'
import './App.css'

function Arrow() {
  return <span aria-hidden="true" className="arrow">↗</span>
}


const articles = [
  {
    slug: 'what-is-windows-pe-winpe',
    title: 'Τι είναι το Windows PE (WinPE) και πότε το χρειάζεστε;',
    category: 'Windows',
    type: 'ΒΑΣΙΚΕΣ ΓΝΩΣΕΙΣ',
    read: '6 ΛΕΠΤΑ ΑΝΑΓΝΩΣΗ',
    excerpt: 'Ένα ελαφρύ περιβάλλον για εγκατάσταση, ανάπτυξη και επιδιόρθωση των Windows — και οι διαφορές του από ένα πλήρες λειτουργικό σύστημα.',
    body: [
      'Το Windows Preinstallation Environment (Windows PE ή WinPE) είναι ένα μικρό λειτουργικό περιβάλλον που βοηθά τεχνικούς να προετοιμάζουν υπολογιστές, να εγκαθιστούν Windows και να επιδιορθώνουν συστήματα που δεν εκκινούν κανονικά.',
      'Μέσα από το WinPE μπορείτε να δημιουργήσετε και να μορφοποιήσετε διαμερίσματα δίσκου, να εφαρμόσετε images των Windows, να εκτελέσετε scripts εγκατάστασης, να φορτώσετε drivers αποθήκευσης ή δικτύου και να χρησιμοποιήσετε εργαλεία ανάκτησης. Μπορεί να εκκινηθεί από USB, αρχείο ISO ή μέσω δικτύου.',
      'Το WinPE δεν προορίζεται για καθημερινή χρήση ως λειτουργικό σύστημα. Είναι ένα προσωρινό τεχνικό περιβάλλον για εγκατάσταση και ανάκτηση, με περιορισμένες λειτουργίες.',
      'Ο επίσημος τρόπος δημιουργίας του είναι μέσω του Windows Assessment and Deployment Kit (ADK) της Microsoft και του ξεχωριστού πρόσθετου WinPE.'
    ],
    source: 'https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/winpe-intro?view=windows-11',
    sourceLabel: 'Microsoft Learn: Windows PE overview'
  },
  {
    slug: 'create-bootable-winpe-usb',
    title: 'Πώς να δημιουργήσετε ένα εκκινήσιμο USB με WinPE',
    category: 'Windows',
    type: 'ΟΔΗΓΟΣ',
    read: '5 ΛΕΠΤΑ ΑΝΑΓΝΩΣΗ',
    excerpt: 'Δημιουργήστε εκκινήσιμο μέσο Windows PE με τα επίσημα εργαλεία της Microsoft.',
    body: [
      'Για να δημιουργήσετε επίσημο μέσο WinPE, εγκαταστήστε το Windows ADK με το στοιχείο Deployment Tools και στη συνέχεια το αντίστοιχο πρόσθετο Windows PE. Επιλέξτε εκδόσεις συμβατές με τα Windows και το υλικό που θέλετε να υποστηρίξετε.',
      'Ανοίξτε το Deployment and Imaging Tools Environment ως διαχειριστής και δημιουργήστε τα αρχεία εργασίας WinPE για την αρχιτεκτονική που χρειάζεστε.',
      'Εκτελέστε την εντολή copype amd64 C:\\WinPE_amd64 για να δημιουργήσετε έναν φάκελο εργασίας 64-bit. Συνδέστε ένα USB και επιβεβαιώστε προσεκτικά το γράμμα μονάδας πριν δημιουργήσετε το εκκινήσιμο μέσο.',
      'Χρησιμοποιήστε την εντολή MakeWinPEMedia /UFD C:\\WinPE_amd64 P: για να προετοιμάσετε το USB, αντικαθιστώντας το P: με το σωστό γράμμα μονάδας. Η διαδικασία διαμορφώνει το επιλεγμένο USB, επομένως ελέγξτε το πριν συνεχίσετε.',
      'Εναλλακτικά, μπορείτε να δημιουργήσετε ISO με την εντολή MakeWinPEMedia /ISO C:\\WinPE_amd64 C:\\WinPE_amd64.iso. Δοκιμάστε το μέσο σε εικονική μηχανή πριν το χρησιμοποιήσετε σε πραγματικό υπολογιστή.'
    ],
    source: 'https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/winpe-create-usb-bootable-drive?view=windows-11',
    sourceLabel: 'Microsoft Learn: Create bootable WinPE media'
  },
  {
    slug: 'customize-winpe-drivers-powershell',
    title: 'Παραμετροποίηση WinPE: Drivers, PowerShell και πρόσθετα στοιχεία',
    category: 'Windows',
    type: 'ΑΝΑΛΥΣΗ',
    read: '5 ΛΕΠΤΑ ΑΝΑΓΝΩΣΗ',
    excerpt: 'Προσθέστε τα απαραίτητα προγράμματα οδήγησης και στοιχεία, χωρίς να επιβαρύνετε άσκοπα το image.',
    body: [
      'Ένα τυπικό image WinPE είναι σκόπιμα λιτό. Μπορείτε να το προσαρμόσετε προσαρτώντας το boot.wim και προσθέτοντας κατάλληλους drivers, ενημερώσεις, γλωσσικούς πόρους ή προαιρετικά στοιχεία.',
      'Οι drivers είναι απαραίτητοι όταν το WinPE δεν αναγνωρίζει τον ελεγκτή αποθήκευσης ή την κάρτα δικτύου. Προσθέστε το σωστό πακέτο για το υλικό και την αρχιτεκτονική που υποστηρίζετε και δοκιμάστε το σε αντιπροσωπευτικές συσκευές.',
      'Το PowerShell δεν περιλαμβάνεται σε κάθε βασικό image WinPE. Για να το χρησιμοποιήσετε, προσθέστε τα απαραίτητα προαιρετικά στοιχεία από το αντίστοιχο πρόσθετο WinPE, ακολουθώντας τη σειρά εξαρτήσεων της Microsoft.',
      'Τα περισσότερα πακέτα δεν σημαίνουν απαραίτητα καλύτερο αποτέλεσμα. Τα πρόσθετα στοιχεία αυξάνουν το μέγεθος του image και μπορεί να επηρεάσουν τον χρόνο εκκίνησης. Ξεκινήστε με τις απολύτως απαραίτητες λειτουργίες.'
    ],
    source: 'https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/winpe-mount-and-customize?view=windows-11',
    sourceLabel: 'Microsoft Learn: Mount and customize WinPE'
  },
  {
    slug: 'winpe-deployment-troubleshooting',
    title: 'Επίλυση προβλημάτων WinPE: δίσκοι, δίκτυο και εκκίνηση',
    category: 'Windows',
    type: 'ΕΠΙΛΥΣΗ ΠΡΟΒΛΗΜΑΤΩΝ',
    read: '4 ΛΕΠΤΑ ΑΝΑΓΝΩΣΗ',
    excerpt: 'Πρακτικός οδηγός για τη διάγνωση συνηθισμένων προβλημάτων κατά την εκκίνηση του WinPE.',
    body: [
      'Αν το WinPE εκκινεί αλλά δεν εμφανίζει τον εσωτερικό δίσκο, ελέγξτε αν υπάρχει ο απαραίτητος driver του ελεγκτή αποθήκευσης. Πρέπει να είναι συμβατός με το υλικό και την αρχιτεκτονική του image.',
      'Αν δεν υπάρχει πρόσβαση στο δίκτυο, επιβεβαιώστε ότι υποστηρίζεται η κάρτα δικτύου και ότι έχει φορτωθεί ο driver της. Στη συνέχεια ελέγξτε αν το περιβάλλον έλαβε τις σωστές ρυθμίσεις δικτύου.',
      'Αν ο υπολογιστής δεν εκκινεί από το μέσο, ελέγξτε τη λειτουργία εκκίνησης του firmware, την αρχιτεκτονική και τον τρόπο δημιουργίας του USB ή ISO. Μια δοκιμή σε εικονική μηχανή βοηθά να ξεχωρίσετε τα προβλήματα του μέσου από εκείνα του υλικού.',
      'Αποθηκεύετε τα αρχεία καταγραφής σε μόνιμο αποθηκευτικό χώρο. Τα αρχεία που βρίσκονται μόνο στην προσωρινή συνεδρία WinPE μπορεί να χαθούν μετά από επανεκκίνηση.'
    ],
    source: 'https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/winpe-intro?view=windows-11',
    sourceLabel: 'Microsoft Learn: Windows PE overview'
  },
  {
    slug: 'linux-live-usb-guide',
    title: 'Linux Live USB: Δοκιμάστε μια διανομή χωρίς εγκατάσταση',
    category: 'Linux',
    type: 'ΟΔΗΓΟΣ',
    read: '5 ΛΕΠΤΑ ΑΝΑΓΝΩΣΗ',
    excerpt: 'Δοκιμάστε μια διανομή Linux, ελέγξτε τη συμβατότητα του υπολογιστή σας ή χρησιμοποιήστε εργαλεία ανάκτησης χωρίς εγκατάσταση.',
    body: [
      'Ένα Linux Live USB επιτρέπει την εκκίνηση του υπολογιστή σε προσωρινό περιβάλλον Linux, χωρίς να αντικατασταθεί το λειτουργικό σύστημα που είναι ήδη εγκατεστημένο στον δίσκο.',
      'Επιλέξτε μια διανομή και κατεβάστε το ISO από την επίσημη ιστοσελίδα της. Αν παρέχεται checksum, επαληθεύστε το αρχείο πριν το αντιγράψετε σε USB.',
      'Χρησιμοποιήστε ένα αξιόπιστο εργαλείο εγγραφής image για να περάσετε το ISO στο USB. Η διαδικασία συνήθως διαγράφει τα δεδομένα της μονάδας, γι’ αυτό ελέγξτε ξανά ότι επιλέξατε το σωστό USB.',
      'Εκκινήστε από το USB μέσω του μενού εκκίνησης του υπολογιστή. Μπορείτε να δοκιμάσετε το περιβάλλον εργασίας, το Wi-Fi και το υπόλοιπο υλικό, πριν αποφασίσετε αν θέλετε να εγκαταστήσετε τη διανομή.'
    ],
    source: 'https://ubuntu.com/tutorials/try-ubuntu-before-you-install',
    sourceLabel: 'Ubuntu: Try Ubuntu before you install'
  },
  {
    slug: 'choosing-linux-distribution',
    title: 'Πώς να επιλέξετε διανομή Linux',
    category: 'Linux',
    type: 'ΕΠΕΞΗΓΗΣΗ',
    read: '4 ΛΕΠΤΑ ΑΝΑΓΝΩΣΗ',
    excerpt: 'Μάθετε τι να προσέξετε σε περιβάλλον εργασίας, εκδόσεις, απαιτήσεις συστήματος και υποστήριξη.',
    body: [
      'Δεν υπάρχει μία ιδανική διανομή Linux για όλους. Η επιλογή εξαρτάται από το υλικό, την εμπειρία σας, το περιβάλλον εργασίας που προτιμάτε, τις εφαρμογές που χρειάζεστε και τη συντήρηση που θέλετε να αναλαμβάνετε.',
      'Για την πρώτη εγκατάσταση, προτιμήστε μια διανομή με σαφή τεκμηρίωση, εύχρηστο πρόγραμμα εγκατάστασης και προβλέψιμες ενημερώσεις. Αν υπάρχει Live περιβάλλον, δοκιμάστε το πρώτα.',
      'Σκεφτείτε αν προτιμάτε εκδόσεις μακροχρόνιας υποστήριξης ή ένα μοντέλο με συχνότερες αναβαθμίσεις. Ελέγξτε επίσης αν υπάρχουν οι εφαρμογές και οι drivers που χρειάζεστε.',
      'Η καλύτερη δοκιμή είναι πρακτική: ξεκινήστε το Live περιβάλλον, συνδέστε τις συσκευές σας, δοκιμάστε το desktop και διαβάστε τις οδηγίες εγκατάστασης και υποστήριξης.'
    ],
    source: 'https://www.kernel.org/',
    sourceLabel: 'The Linux Kernel Archives'
  },
  {
    slug: 'javascript-frameworks-explained',
    title: 'JavaScript frameworks: τι είναι και πότε τα χρειάζεστε',
    category: 'Λογισμικό',
    type: 'ΕΠΕΞΗΓΗΣΗ',
    read: '6 ΛΕΠΤΑ ΑΝΑΓΝΩΣΗ',
    excerpt: 'Μια απλή εισαγωγή στα components, το routing, τη διαχείριση κατάστασης και το οικοσύστημα της JavaScript.',
    body: [
      'Τα frameworks και οι βιβλιοθήκες JavaScript βοηθούν τους προγραμματιστές να οργανώνουν διαδραστικές εφαρμογές web. Προσφέρουν κοινές πρακτικές και επαναχρησιμοποιήσιμα εργαλεία για τη δημιουργία interfaces που διαφορετικά θα ήταν δύσκολο να συντηρηθούν.',
      'Η ανάπτυξη με components χωρίζει το interface σε μικρότερα τμήματα που μπορούν να επαναχρησιμοποιηθούν και να δοκιμαστούν. Το routing αντιστοιχίζει διευθύνσεις URL σε σελίδες, ενώ η διαχείριση κατάστασης παρακολουθεί τα δεδομένα που αλλάζουν.',
      'Το κατάλληλο εργαλείο εξαρτάται από το project. Λάβετε υπόψη το μέγεθος της εφαρμογής, τις απαιτήσεις απόδοσης, την εμπειρία της ομάδας, το οικοσύστημα, την προσβασιμότητα και τη μακροχρόνια συντήρηση.',
      'Ένα framework δεν αντικαθιστά τις βασικές γνώσεις. Η κατανόηση JavaScript, HTML, CSS, της λειτουργίας των browsers και του HTTP παραμένει απαραίτητη.'
    ],
    source: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
    sourceLabel: 'MDN: JavaScript'
  },
  {
    slug: 'wordpress-security-basics',
    title: 'Ασφάλεια WordPress: βασικά μέτρα για κάθε ιδιοκτήτη site',
    category: 'Λογισμικό',
    type: 'ΛΙΣΤΑ ΕΛΕΓΧΟΥ',
    read: '5 ΛΕΠΤΑ ΑΝΑΓΝΩΣΗ',
    excerpt: 'Απλές πρακτικές συντήρησης που μειώνουν τους κινδύνους και διατηρούν ασφαλή μια ιστοσελίδα WordPress.',
    body: [
      'Η ασφάλεια του WordPress απαιτεί συνεχή συντήρηση. Διατηρείτε ενημερωμένα τον πυρήνα, τα themes και τα plugins και αφαιρείτε όσα πρόσθετα δεν χρησιμοποιείτε.',
      'Χρησιμοποιείτε μοναδικούς κωδικούς και ενεργοποιήστε τον έλεγχο ταυτότητας πολλαπλών παραγόντων όπου είναι διαθέσιμος. Δώστε σε κάθε λογαριασμό μόνο τα απαραίτητα δικαιώματα και αποφύγετε τη χρήση λογαριασμού διαχειριστή για καθημερινές εργασίες.',
      'Δημιουργείτε τακτικά αντίγραφα ασφαλείας και βεβαιωθείτε ότι γνωρίζετε πώς να τα επαναφέρετε. Ένα backup που δεν έχει δοκιμαστεί μπορεί να αποδειχθεί άχρηστο όταν το χρειαστείτε.',
      'Επιλέγετε αξιόπιστο hosting, χρησιμοποιείτε HTTPS και ελέγχετε προσεκτικά τα plugins. Η ασφάλεια είναι αποτελεσματικότερη όταν συνδυάζονται ενημερώσεις, έλεγχος πρόσβασης, αντίγραφα ασφαλείας και παρακολούθηση.'
    ],
    source: 'https://wordpress.org/documentation/article/hardening-wordpress/',
    sourceLabel: 'WordPress Documentation: Hardening WordPress'
  },
  {
    slug: 'android-ios-app-testing',
    title: 'Έλεγχος εφαρμογών σε Android και iOS',
    category: 'Android & iPhone',
    type: 'ΑΝΑΠΤΥΞΗ',
    read: '4 ΛΕΠΤΑ ΑΝΑΓΝΩΣΗ',
    excerpt: 'Τι πρέπει να ελέγχετε σε συσκευές, μεγέθη οθόνης, δικαιώματα εφαρμογών και πριν από κάθε κυκλοφορία.',
    body: [
      'Ο έλεγχος μιας εφαρμογής κινητού δεν περιορίζεται στο αν ανοίγει. Οι συσκευές διαφέρουν στο μέγεθος οθόνης, την έκδοση λειτουργικού, τις επιδόσεις, τα δικαιώματα και τις ιδιαιτερότητες κάθε κατασκευαστή.',
      'Ξεκινήστε από τις βασικές λειτουργίες που εκτελεί ο χρήστης και δοκιμάστε τις σε αντιπροσωπευτικές συσκευές ή simulators. Συμπεριλάβετε μικρές και μεγάλες οθόνες, αργό δίκτυο και διακοπές λειτουργίας.',
      'Ελέγξτε τα αιτήματα δικαιωμάτων, τις ειδοποιήσεις, τα deep links, την προσβασιμότητα και τη συμπεριφορά της εφαρμογής όταν περνά από το προσκήνιο στο παρασκήνιο.',
      'Πριν από τη δημοσίευση, ελέγξτε την υπογραφή και τις ρυθμίσεις build, εξετάστε τις αναφορές σφαλμάτων και δοκιμάστε την τελική έκδοση παραγωγής — όχι μόνο την έκδοση ανάπτυξης.'
    ],
    source: 'https://developer.android.com/docs',
    sourceLabel: 'Android Developers'
  }
]

const topics = ['Windows', 'Υλικό Υπολογιστών', 'Λογισμικό', 'Android & iPhone', 'Internet & Δίκτυα', 'Ασφάλεια & Απόρρητο', 'AI & Τεχνητή Νοημοσύνη', 'Οδηγοί Αγοράς', 'Gaming', 'Linux']

function App() {
  return window.location.pathname === '/admin' ? <Admin /> : <Site />
}

function Site() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [publishedArticles, setPublishedArticles] = useState([])
  const siteArticles = [...publishedArticles, ...articles.filter((article) => !publishedArticles.some((published) => published.slug === article.slug))]
  const [scrollProgress, setScrollProgress] = useState(0)
  const params = new URLSearchParams(window.location.search)
  const currentPage = params.get('page') || 'home'
  const currentSlug = params.get('slug')
  const selectedArticle = siteArticles.find((article) => article.slug === currentSlug)
  const selectedCategory = params.get('category')

  useEffect(() => {
    if (!supabase) return
    let active = true
    supabase.from('articles').select('*').eq('status', 'published').order('published_at', { ascending: false })
      .then(({ data, error }) => {
        if (!active || error || !data) return
        setPublishedArticles(data.map((article) => ({
          ...article,
          type: article.article_type,
          read: article.reading_time,
          sourceLabel: article.source_label,
        })))
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight
      setScrollProgress(scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0)
    }
    updateProgress()
    window.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress)
    return () => {
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="site-shell">
      <div className="reading-progress" style={{ width: `${scrollProgress}%` }} aria-hidden="true" />
      <header className="site-header">
        <a className="brand" href="/?page=home" aria-label="Αρχική σελίδα MosWeb" onClick={closeMenu}>
          <img src={mosweb} alt="" />
          <span>MOS<span className="brand-accent">WEB</span></span>
        </a>
        <button
          className={`menu-toggle ${menuOpen ? 'is-open' : ''}`}
          type="button"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="fullscreen-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span /><span />
        </button>
      </header>
      <div
        id="fullscreen-menu"
        className={`fullscreen-menu ${menuOpen ? 'is-open' : ''}`}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <div className="fullscreen-menu-inner">
          <div className="menu-eyebrow">MOSWEB / NAVIGATION</div>
          <nav className="fullscreen-menu-links" aria-label="Main navigation">
            <a href="/" onClick={closeMenu}><span>01</span> Αρχική <Arrow /></a>
            <a href="/?page=blog" onClick={closeMenu}><span>02</span> Άρθρα <Arrow /></a>
            <a href="/?page=topics" onClick={closeMenu}><span>03</span> Κατηγορίες <Arrow /></a>
            <a href="/?page=about" onClick={closeMenu}><span>04</span> Σχετικά <Arrow /></a>
          </nav>
          <div className="fullscreen-menu-bottom">
            <a href="mailto:basilismoskofidis@gmail.com" onClick={closeMenu}>Let’s talk <Arrow /></a>
          </div>
        </div>
      </div>

      <main id="top">

        {currentPage === 'home' && <section className="tech-home section-wrap">
          <div className="tech-home-kicker"><span className="availability-dot" /> ΑΝΕΞΑΡΤΗΤΟ ΤΕΧΝΟΛΟΓΙΚΟ BLOG <span>EST. MOSWEB</span></div>
          <div className="tech-home-heading">
            <h1>Τεχνολογία, <span>χωρίς περιττά λόγια.</span></h1>
            <p>Πρακτικοί οδηγοί, συμβουλές και λύσεις για υπολογιστές, Windows, hardware, software, κινητά, Internet και τεχνητή νοημοσύνη.</p>
            <a className="button button-dark" href="/?page=blog">Δείτε όλα τα άρθρα <Arrow /></a>
          </div>
          <div className="tech-section-heading"><div><div className="section-label"><span>01</span> / ΤΕΛΕΥΤΑΙΑ ΑΡΘΡΑ</div><h2>Επιλεγμένα <span>άρθρα.</span></h2></div><a href="/?page=blog">ΟΛΑ ΤΑ ΑΡΘΡΑ <Arrow /></a></div>
          <div className="tech-article-grid">
            {siteArticles.slice(0, 4).map((article, index) => <a className={index === 0 ? 'tech-article-card featured' : 'tech-article-card'} href={`/?page=article&slug=${article.slug}`} key={article.slug}>
              <div className="tech-card-art"><span>{String(index + 1).padStart(2, '0')}</span><span className="tech-card-symbol">{['⌘', '⌁', '</>', '▣'][index]}</span></div>
              <div className="tech-card-meta"><span>{article.category}</span><span>{article.read}</span></div>
              <h3>{article.title}</h3><p>{article.excerpt}</p><span className="tech-card-link">ΔΙΑΒΑΣΤΕ ΤΟ ΑΡΘΡΟ <Arrow /></span>
            </a>)}
          </div>
          <div className="tech-topics-strip"><div className="section-label"><span>02</span> / ΑΝΑ ΚΑΤΗΓΟΡΙΑ</div><div className="tech-topic-links">{topics.map((topic) => <a key={topic} href={`/?page=blog&category=${encodeURIComponent(topic)}`}>{topic} <Arrow /></a>)}</div></div>
        </section>}

        {currentPage === 'blog' && <section className="tech-listing section-wrap">
          <div className="section-label"><span>02</span> / THE ARCHIVE</div>
          <div className="tech-page-heading"><h1>{selectedCategory || 'Όλα τα άρθρα'}<span>.</span></h1><p>Guides, tutorials, and technical explainers from MosWeb.</p></div>
          <div className="tech-filter-row"><a className={!selectedCategory ? 'active' : ''} href="/?page=blog">Όλες οι κατηγορίες</a>{topics.map((topic) => <a className={selectedCategory === topic ? 'active' : ''} key={topic} href={`/?page=blog&category=${encodeURIComponent(topic)}`}>{topic}</a>)}</div>
          <div className="tech-article-grid archive-grid">
            {siteArticles.filter((article) => !selectedCategory || article.category === selectedCategory).map((article, index) => <a className="tech-article-card" href={`/?page=article&slug=${article.slug}`} key={article.slug}>
              <div className="tech-card-art"><span>{String(index + 1).padStart(2, '0')}</span><span className="tech-card-symbol">{['⌘', '⌁', '</>', '▣'][index % 4]}</span></div>
              <div className="tech-card-meta"><span>{article.category}</span><span>{article.read}</span></div>
              <h3>{article.title}</h3><p>{article.excerpt}</p><span className="tech-card-link">ΔΙΑΒΑΣΤΕ ΤΟ ΑΡΘΡΟ <Arrow /></span>
            </a>)}
          </div>
          {siteArticles.filter((article) => !selectedCategory || article.category === selectedCategory).length === 0 && <p className="tech-empty">Δεν υπάρχουν ακόμη άρθρα σε αυτή την κατηγορία.</p>}
        </section>}

        {currentPage === 'article' && selectedArticle && <article className="tech-article-page section-wrap">
          <a className="tech-back-link" href="/?page=blog">← ΠΙΣΩ ΣΤΑ ΑΡΘΡΑ</a>
          <div className="section-label"><span>ARTICLE</span> / {selectedArticle.type}</div>
          <div className="tech-article-header"><div className="tech-card-meta"><span>{selectedArticle.category}</span><span>{selectedArticle.read}</span></div><h1>{selectedArticle.title}</h1><p>{selectedArticle.excerpt}</p></div>
          <div className="tech-article-content">{selectedArticle.body.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
          <div className="tech-article-reference"><span>FURTHER READING</span><a href={selectedArticle.source} target="_blank" rel="noreferrer">{selectedArticle.sourceLabel} <Arrow /></a></div>
          <a className="tech-back-link bottom" href="/?page=blog">← ΠΕΡΙΣΣΟΤΕΡΑ ΑΡΘΡΑ</a>
        </article>}
        {currentPage === 'article' && !selectedArticle && <section className="tech-listing section-wrap"><h1>Το άρθρο δεν βρέθηκε.</h1><a href="/?page=blog">Δείτε όλα τα άρθρα <Arrow /></a></section>}

        {currentPage === 'topics' && <section className="tech-listing section-wrap">
          <div className="section-label"><span>03</span> / ΚΑΤΗΓΟΡΙΕΣ</div><div className="tech-page-heading"><h1>Εξερευνήστε <span>κατηγορίες.</span></h1><p>Ανακαλύψτε τις θεματικές ενότητες του τεχνολογικού blog MosWeb.</p></div>
          <div className="tech-topic-directory">{topics.map((topic, index) => <a key={topic} href={`/?page=blog&category=${encodeURIComponent(topic)}`}><span>{String(index + 1).padStart(2, '0')}</span><strong>{topic}</strong><small>{siteArticles.filter((article) => article.category === topic).length} ΑΡΘΡΑ</small><Arrow /></a>)}</div>
        </section>}

        {currentPage === 'about' && <section className="tech-about section-wrap">
          <div className="section-label"><span>04</span> / ΣΧΕΤΙΚΑ ΜΕ ΤΟ MOSWEB</div><h1>Ένας χώρος για <span>ανήσυχα μυαλά.</span></h1>
          <p>Το MosWeb είναι ένα ανεξάρτητο ελληνικό τεχνολογικό blog του Βασίλη Μοσκοφίδη, με πρακτικές γνώσεις, αναλυτικούς οδηγούς και κατανοητές λύσεις για υπολογιστές και λογισμικό.</p>
          <p>Η θεματολογία καλύπτει Windows, hardware, software, Android και iPhone, Internet, δίκτυα, ασφάλεια, τεχνητή νοημοσύνη, gaming και οδηγούς αγοράς. Στόχος μας είναι να εξηγούμε την τεχνολογία απλά και πρακτικά.</p>
          <a className="text-link" href="mailto:basilismoskofidis@gmail.com">Get in touch <Arrow /></a>
        </section>}

      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="/?page=home"><img src={mosweb} alt="" /><span>MOS<span className="brand-accent">WEB</span></span></a>
        <p>Ελληνικό τεχνολογικό blog με οδηγούς, συμβουλές και λύσεις για υπολογιστές, κινητά, λογισμικό και Internet.</p>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} MosWeb. All rights reserved.</span><span className="footer-credit">Made by <strong>Vasilis Moskofidis</strong></span><a href="/?page=blog">ΑΡΘΡΑ</a><a href="/?page=topics">ΚΑΤΗΓΟΡΙΕΣ</a><a href="mailto:basilismoskofidis@gmail.com">ΕΠΙΚΟΙΝΩΝΙΑ</a></div>
      </footer>
    </div>
  )
}

export default App
