import { useMemo, useState } from 'react'
import './WorkPage.css'

const platforms = [
  { name: 'Kariera.gr', domain: 'kariera.gr', url: 'https://www.kariera.gr/', group: 'Ελλάδα', description: 'Μεγάλη ελληνική πλατφόρμα αγγελιών εργασίας για πολλούς κλάδους.' },
  { name: 'Skywalker', domain: 'skywalker.gr', url: 'https://www.skywalker.gr/', group: 'Ελλάδα', description: 'Αγγελίες εργασίας, συμβουλές καριέρας και εκδηλώσεις απασχόλησης.' },
  { name: 'Jobfind', domain: 'jobfind.gr', url: 'https://www.jobfind.gr/', group: 'Ελλάδα', description: 'Θέσεις εργασίας σε όλη την Ελλάδα και το εξωτερικό.' },
  { name: 'Proson', domain: 'proson.gr', url: 'https://www.proson.gr/ergasia', group: 'Ελλάδα', description: 'Αγγελίες, προκηρύξεις και ενημέρωση για την αγορά εργασίας.' },
  { name: 'JobsToday', domain: 'jobstoday.gr', url: 'https://www.jobstoday.gr/', group: 'Ελλάδα', description: 'Αναζήτηση θέσεων εργασίας σε διάφορες ειδικότητες.' },
  { name: 'CollegeLink', domain: 'collegelink.gr', url: 'https://www.collegelink.gr/el/theseis-ergasias/', group: 'Ελλάδα', description: 'Ευκαιρίες για φοιτητές, αποφοίτους και νέους επαγγελματίες.' },
  { name: 'Workathlon', domain: 'workathlon.com', url: 'https://www.workathlon.com/', group: 'Ελλάδα', description: 'Εξειδικευμένες ευκαιρίες στον τουρισμό και τη φιλοξενία.' },
  { name: 'Χρυσή Ευκαιρία', domain: 'xe.gr', url: 'https://www.xe.gr/εργασία/', group: 'Ελλάδα', description: 'Αγγελίες εργασίας και ευκαιρίες απασχόλησης στην Ελλάδα.' },
  { name: 'Ergazomenos', domain: 'ergazomenos.gr', url: 'https://ergazomenos.gr/', group: 'Ελλάδα', description: 'Ελληνική πύλη με αγγελίες και θέσεις εργασίας.' },
  { name: 'Indeed Greece', domain: 'gr.indeed.com', url: 'https://gr.indeed.com/', group: 'Διεθνείς', description: 'Μηχανή αναζήτησης που συγκεντρώνει αγγελίες από πολλές πηγές.' },
  { name: 'LinkedIn Jobs', domain: 'linkedin.com', url: 'https://www.linkedin.com/jobs/', group: 'Διεθνείς', description: 'Θέσεις εργασίας, επαγγελματικό προφίλ και δικτύωση με recruiters.' },
  { name: 'Jooble', domain: 'jooble.org', url: 'https://gr.jooble.org/', group: 'Διεθνείς', description: 'Συγκεντρώνει αγγελίες εργασίας από διαφορετικές ιστοσελίδες.' },
  { name: 'Glassdoor', domain: 'glassdoor.com', url: 'https://www.glassdoor.com/Job/', group: 'Διεθνείς', description: 'Θέσεις εργασίας, αξιολογήσεις εργοδοτών και πληροφορίες μισθών.' },
  { name: 'Monster', domain: 'monster.com', url: 'https://www.monster.com/', group: 'Διεθνείς', description: 'Διεθνής πλατφόρμα αναζήτησης εργασίας και επαγγελματικών ευκαιριών.' },
  { name: 'StepStone', domain: 'stepstone.com', url: 'https://www.stepstone.com/', group: 'Διεθνείς', description: 'Ισχυρή παρουσία στην ευρωπαϊκή αγορά εργασίας.' },
  { name: 'Adzuna', domain: 'adzuna.com', url: 'https://www.adzuna.com/', group: 'Διεθνείς', description: 'Μηχανή αναζήτησης θέσεων εργασίας με εργαλεία σύγκρισης μισθών.' },
  { name: 'Reed', domain: 'reed.co.uk', url: 'https://www.reed.co.uk/', group: 'Διεθνείς', description: 'Μεγάλη πλατφόρμα αγγελιών, ιδιαίτερα για την αγορά του Ηνωμένου Βασιλείου.' },
  { name: 'ZipRecruiter', domain: 'ziprecruiter.com', url: 'https://www.ziprecruiter.com/', group: 'Διεθνείς', description: 'Πλατφόρμα εύρεσης και αντιστοίχισης υποψηφίων με θέσεις εργασίας.' },
  { name: 'Adecco', domain: 'adecco.gr', url: 'https://www.adecco.gr/', group: 'Recruitment', description: 'Υπηρεσίες στελέχωσης, εύρεσης εργασίας και ανθρώπινου δυναμικού.' },
  { name: 'Randstad', domain: 'randstad.gr', url: 'https://www.randstad.gr/', group: 'Recruitment', description: 'Εταιρεία στελέχωσης και εύρεσης εργασίας με παρουσία στην Ελλάδα.' },
  { name: 'ManpowerGroup', domain: 'manpower.gr', url: 'https://www.manpower.gr/', group: 'Recruitment', description: 'Ευκαιρίες απασχόλησης και υπηρεσίες ανθρώπινου δυναμικού.' },
  { name: 'ΔΥΠΑ', domain: 'dypa.gov.gr', url: 'https://www.dypa.gov.gr/', group: 'Δημόσιες υπηρεσίες', description: 'Δημόσια υπηρεσία απασχόλησης, προγράμματα και υποστήριξη ανέργων.' },
  { name: 'ΑΣΕΠ', domain: 'asep.gr', url: 'https://www.asep.gr/', group: 'Δημόσιες υπηρεσίες', description: 'Επίσημες προκηρύξεις και διαδικασίες προσλήψεων στο Δημόσιο.' },
  { name: 'EURES', domain: 'eures.europa.eu', url: 'https://eures.europa.eu/index_el', group: 'Δημόσιες υπηρεσίες', description: 'Επίσημη ευρωπαϊκή πύλη κινητικότητας και εργασίας στην ΕΕ.' },
  { name: 'Remote OK', domain: 'remoteok.com', url: 'https://remoteok.com/', group: 'Remote & Freelance', description: 'Απομακρυσμένες θέσεις εργασίας από εταιρείες διεθνώς.' },
  { name: 'We Work Remotely', domain: 'weworkremotely.com', url: 'https://weworkremotely.com/', group: 'Remote & Freelance', description: 'Αγγελίες για εργασία εξ αποστάσεως σε πολλούς κλάδους.' },
  { name: 'Wellfound', domain: 'wellfound.com', url: 'https://wellfound.com/', group: 'Remote & Freelance', description: 'Ευκαιρίες σε startups, τεχνολογία και αναπτυσσόμενες εταιρείες.' },
  { name: 'FlexJobs', domain: 'flexjobs.com', url: 'https://www.flexjobs.com/', group: 'Remote & Freelance', description: 'Επιλεγμένες θέσεις remote, hybrid και ευέλικτης απασχόλησης.' },
  { name: 'Upwork', domain: 'upwork.com', url: 'https://www.upwork.com/', group: 'Remote & Freelance', description: 'Marketplace για ανεξάρτητους επαγγελματίες και freelance έργα.' },
  { name: 'Fiverr', domain: 'fiverr.com', url: 'https://www.fiverr.com/', group: 'Remote & Freelance', description: 'Marketplace υπηρεσιών και freelance συνεργασιών.' },
]

const groups = ['Όλες', 'Ελλάδα', 'Διεθνείς', 'Recruitment', 'Δημόσιες υπηρεσίες', 'Remote & Freelance']

function PlatformLogo({ platform }) {
  const [failed, setFailed] = useState(false)
  return failed
    ? <span className="jobs-logo-fallback" aria-hidden="true">{platform.name.slice(0, 1)}</span>
    : <img className="jobs-logo" src={'https://www.google.com/s2/favicons?domain=' + platform.domain + '&sz=128'} alt="" loading="lazy" onError={() => setFailed(true)} />
}

export default function WorkPage() {
  const [query, setQuery] = useState('')
  const [activeGroup, setActiveGroup] = useState('Όλες')
  const visiblePlatforms = useMemo(() => platforms.filter((platform) => {
    const matchesGroup = activeGroup === 'Όλες' || platform.group === activeGroup
    const text = (platform.name + ' ' + platform.description + ' ' + platform.group).toLocaleLowerCase('el')
    return matchesGroup && text.includes(query.trim().toLocaleLowerCase('el'))
  }), [activeGroup, query])

  return <section className="jobs-page section-wrap">
    <div className="section-label"><span>MOSWEB</span> / CAREER DIRECTORY</div>
    <div className="jobs-hero">
      <div>
        <p className="jobs-kicker">MOSWEB JOBS DIRECTORY</p>
        <h1>Η επόμενη δουλειά σου<br /><span>ξεκινά εδώ.</span></h1>
        <p className="jobs-intro">Συγκεντρώσαμε σε ένα σημείο γνωστές πλατφόρμες για να αναζητήσεις εργασία, να δημιουργήσεις επαγγελματικό προφίλ και να στείλεις το βιογραφικό σου στην Ελλάδα ή στο εξωτερικό.</p>
      </div>
      <div className="jobs-hero-count"><strong>{platforms.length}</strong><span>ΠΛΑΤΦΟΡΜΕΣ<br />ΕΡΓΑΣΙΑΣ</span></div>
    </div>
    <div className="jobs-toolbar">
      <label className="jobs-search"><span aria-hidden="true">⌕</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Αναζήτηση πλατφόρμας..." aria-label="Αναζήτηση πλατφόρμας" /></label>
      <div className="jobs-filters" aria-label="Κατηγορίες πλατφορμών">{groups.map((group) => <button type="button" key={group} className={activeGroup === group ? 'active' : ''} onClick={() => setActiveGroup(group)}>{group}</button>)}</div>
    </div>
    <div className="jobs-results-heading"><h2>Πλατφόρμες αναζήτησης εργασίας</h2><span>{visiblePlatforms.length} αποτελέσματα</span></div>
    {visiblePlatforms.length ? <div className="jobs-grid">{visiblePlatforms.map((platform) => <article className="jobs-card" key={platform.name}>
      <div className="jobs-card-top"><div className="jobs-logo-wrap"><PlatformLogo platform={platform} /></div><span className="jobs-category">{platform.group}</span></div>
      <h3>{platform.name}</h3><p>{platform.description}</p>
      <a href={platform.url} target="_blank" rel="noopener noreferrer">ΕΠΙΣΚΕΨΗ ΣΤΗΝ ΠΛΑΤΦΟΡΜΑ <span aria-hidden="true">↗</span></a>
    </article>)}</div> : <p className="jobs-empty">Δεν βρέθηκαν πλατφόρμες με αυτά τα κριτήρια.</p>}
    <aside className="jobs-note"><strong>Μια χρήσιμη συμβουλή</strong><p>Πριν στείλεις το βιογραφικό σου, έλεγξε ότι η αγγελία παραμένει ενεργή και ότι βρίσκεσαι στην επίσημη ιστοσελίδα της εταιρείας ή της πλατφόρμας. Ορισμένες υπηρεσίες λειτουργούν ως μηχανές αναζήτησης και σε παραπέμπουν στον εργοδότη για την τελική αίτηση.</p></aside>
    <p className="jobs-disclaimer">Το MOSWEB συγκεντρώνει εξωτερικούς συνδέσμους για διευκόλυνση των επισκεπτών. Οι πλατφόρμες ανήκουν στους αντίστοιχους παρόχους και οι όροι εγγραφής ή υποβολής βιογραφικού καθορίζονται από τους ίδιους.</p>
  </section>
}
