import { useEffect, useMemo, useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { supabase } from './lib/supabase'
import ArticleBlockEditor from './ArticleBlockEditor'
import './Admin.css'

const emptyArticle = {
  title: '', slug: '', excerpt: '', category: 'Λειτουργικά Συστήματα',
  article_type: 'GUIDE', reading_time: '5 MIN READ', body: [],
  source: '', source_label: '', tags: '', cover_image_url: '',
  seo_title: '', meta_description: '', focus_keyword: '', secondary_keywords: '',
  canonical_url: '', og_title: '', og_description: '', og_image: '', robots: 'index,follow', status: 'draft',
}

const slugify = (value) => value.toLowerCase().trim()
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')


async function prependMagazineCover(sourcePdfUrl, coverImageUrl) {
  const [pdfResponse, coverResponse] = await Promise.all([fetch(sourcePdfUrl), fetch(coverImageUrl)])
  if (!pdfResponse.ok || !coverResponse.ok) throw new Error('Δεν ήταν δυνατή η λήψη του PDF ή του εξώφυλλου.')
  const sourcePdf = await PDFDocument.load(await pdfResponse.arrayBuffer())
  const outputPdf = await PDFDocument.create()
  const coverBytes = await coverResponse.arrayBuffer()
  const contentType = coverResponse.headers.get('content-type') || ''
  const isPng = contentType.includes('png') || /\\.png($|\\?)/i.test(coverImageUrl)
  const isJpeg = contentType.includes('jpeg') || contentType.includes('jpg') || /\\.jpe?g($|\\?)/i.test(coverImageUrl)
  let coverImage
  if (isPng) {
    coverImage = await outputPdf.embedPng(coverBytes)
  } else if (isJpeg) {
    coverImage = await outputPdf.embedJpg(coverBytes)
  } else {
    const bitmap = await createImageBitmap(new Blob([coverBytes], { type: contentType }))
    const canvas = document.createElement('canvas')
    canvas.width = bitmap.width
    canvas.height = bitmap.height
    canvas.getContext('2d').drawImage(bitmap, 0, 0)
    bitmap.close()
    const jpegBlob = await new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Δεν ήταν δυνατή η μετατροπή της εικόνας.')), 'image/jpeg', 0.94))
    coverImage = await outputPdf.embedJpg(await jpegBlob.arrayBuffer())
  }
  const pageWidth = 595.28
  const pageHeight = 841.89
  const scale = Math.max(pageWidth / coverImage.width, pageHeight / coverImage.height)
  const drawWidth = coverImage.width * scale
  const drawHeight = coverImage.height * scale
  const coverPage = outputPdf.addPage([pageWidth, pageHeight])
  coverPage.drawImage(coverImage, {
    x: (pageWidth - drawWidth) / 2,
    y: (pageHeight - drawHeight) / 2,
    width: drawWidth,
    height: drawHeight,
  })
  const originalPages = await outputPdf.copyPages(sourcePdf, sourcePdf.getPageIndices())
  originalPages.forEach((page) => outputPdf.addPage(page))
  return outputPdf.save()
}


const countryName = (code) => {
  if (!code || !/^[A-Z]{2}$/.test(code)) return 'Άγνωστη'
  try {
    return new Intl.DisplayNames(['el'], { type: 'region' }).of(code) || code
  } catch {
    return code
  }
}

const defaultSeoSettings = {
  home: { title: 'MOSWEB – Εκεί που η Τεχνολογία Γίνεται Είδηση', description: 'Όλες οι ειδήσεις και οι εξελίξεις από τον κόσμο της τεχνολογίας, συγκεντρωμένες στην οθόνη σου από το MOSWEB.', canonical_url: '', og_image: '', robots: 'index,follow' },
  news: { title: 'Νέα - Ειδήσεις Από Τον Κόσμο Της Τεχνολογίας', description: 'Διαβάστε τεχνολογικά νέα, άρθρα, πρακτικούς οδηγούς και αναλύσεις για υπολογιστές, λογισμικό, κινητά, δίκτυα και τεχνητή νοημοσύνη.', canonical_url: '', og_image: '', robots: 'index,follow' },
  magazine: { title: 'Το περιοδικό του MOSWEB', description: 'Διαβάστε δωρεάν τα ψηφιακά τεύχη του περιοδικού MOSWEB και ανακαλύψτε το αρχείο των προηγούμενων εκδόσεων.', canonical_url: '', og_image: '', robots: 'index,follow' },
  topics: { title: 'Τεχνολογικά Νέα - Κατηγορίες', description: 'Εξερευνήστε τις κατηγορίες του MOSWEB: λειτουργικά συστήματα, hardware, software, smartphones, Internet, κυβερνοασφάλεια, AI, gaming και επιχειρήσεις.', canonical_url: '', og_image: '', robots: 'index,follow' },
  about: { title: 'Λίγα Πράγματα Για το MosWeb', description: 'Μάθετε περισσότερα για το MOSWEB, την ανεξάρτητη ελληνική ιστοσελίδα τεχνολογικής ενημέρωσης.', canonical_url: '', og_image: '', robots: 'index,follow' },
  contact: { title: 'Επικοινωνία | MOSWEB', description: 'Επικοινωνήστε με το MOSWEB μέσω email για ερωτήσεις, προτάσεις, διορθώσεις ή συνεργασίες.', canonical_url: '', og_image: '', robots: 'index,follow' },
  privacy: { title: 'Πολιτική Απορρήτου και Cookies | MOSWEB', description: 'Ενημερωθείτε για τα προσωπικά δεδομένα, τα cookies, τις διαφημίσεις και τα δικαιώματά σας κατά την επίσκεψη στο MOSWEB.', canonical_url: '', og_image: '', robots: 'index,follow' },
  gdpr: { title: 'GDPR — Δικαιώματα Προστασίας Δεδομένων | MOSWEB', description: 'Τα δικαιώματά σας βάσει του Γενικού Κανονισμού Προστασίας Δεδομένων (GDPR) και ο τρόπος άσκησής τους στο MOSWEB.', canonical_url: '', og_image: '', robots: 'index,follow' },
  terms: { title: 'Όροι Χρήσης | MOSWEB', description: 'Διαβάστε τους όρους χρήσης του MOSWEB σχετικά με το περιεχόμενο, την πνευματική ιδιοκτησία και την ευθύνη χρήσης της ιστοσελίδας.', canonical_url: '', og_image: '', robots: 'index,follow' },
}

export default function Admin() {
  const [session, setSession] = useState(null)
  const [checking, setChecking] = useState(true)
  const [authorized, setAuthorized] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [articles, setArticles] = useState([])
  const [categories, setCategories] = useState([])
  const [magazines, setMagazines] = useState([])
  const [editingMagazine, setEditingMagazine] = useState(null)
  const [magazineForm, setMagazineForm] = useState({ title: '', slug: '', description: '', issue_number: '', published_at: new Date().toISOString().slice(0, 10), pdf_url: '', source_pdf_url: '', cover_image_url: '', status: 'draft' })
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyArticle)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [filter, setFilter] = useState('all')
  const [activeView, setActiveView] = useState(() => { const view = new URLSearchParams(window.location.search).get('view'); return ['published', 'security', 'magazines', 'cache', 'analytics', 'seo'].includes(view) ? view : 'articles' })
  const [securityLogs, setSecurityLogs] = useState([])
  const [securitySearch, setSecuritySearch] = useState('')
  const [securityLoading, setSecurityLoading] = useState(false)
  const [securityRefresh, setSecurityRefresh] = useState(0)
  const [cacheSettings, setCacheSettings] = useState({ cache_enabled: true, articles_cache_ttl: 300, magazines_cache_ttl: 900, cache_version: 1 })
  const [cacheLoading, setCacheLoading] = useState(false)
  const [seoSettings, setSeoSettings] = useState(defaultSeoSettings)
  const [seoLoading, setSeoLoading] = useState(false)
  const [analyticsData, setAnalyticsData] = useState(null)
  const [analyticsDays, setAnalyticsDays] = useState(30)
  const [analyticsLoading, setAnalyticsLoading] = useState(false)
  const [analyticsRefresh, setAnalyticsRefresh] = useState(0)

  useEffect(() => {
    if (!supabase) { setChecking(false); return }
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession))
    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    let alive = true
    async function verifyAndLoad() {
      if (!session || !supabase) { setAuthorized(false); setChecking(false); return }
      const { data: { user }, error } = await supabase.auth.getUser()
      const isAdmin = !error && user?.app_metadata?.role === 'admin'
      if (!alive) return
      setAuthorized(isAdmin)
      if (isAdmin) {
        const [articleResult, categoryResult, magazineResult] = await Promise.all([
          supabase.from('articles').select('*').order('updated_at', { ascending: false }),
          supabase.from('categories').select('*').order('name'),
          supabase.from('magazines').select('*').order('published_at', { ascending: false }),
        ])
        if (!alive) return
        if (articleResult.error) setNotice(articleResult.error.message)
        else setArticles(articleResult.data || [])
        if (categoryResult.error) setNotice(categoryResult.error.message)
        else setCategories(categoryResult.data || [])
        if (magazineResult.error) setNotice('Δεν ήταν δυνατή η φόρτωση περιοδικών: ' + magazineResult.error.message)
        else setMagazines(magazineResult.data || [])
      }
      setChecking(false)
    }
    setChecking(true)
    verifyAndLoad()
    return () => { alive = false }
  }, [session])

  useEffect(() => {
    if (!authorized || activeView !== 'security' || !supabase) return
    let alive = true
    setSecurityLoading(true)
    supabase.functions.invoke('log-visitor', { body: { action: 'list', limit: 500 } })
      .then(({ data, error }) => {
        if (!alive) return
        if (error) setNotice('Δεν ήταν δυνατή η φόρτωση των Security Logs: ' + error.message)
        else setSecurityLogs(Array.isArray(data?.logs) ? data.logs : [])
        setSecurityLoading(false)
      })
    return () => { alive = false }
  }, [authorized, activeView, securityRefresh])

  useEffect(() => {
    if (!authorized || activeView !== 'cache' || !supabase) return
    let alive = true
    setCacheLoading(true)
    supabase.from('site_settings').select('cache_enabled, articles_cache_ttl, magazines_cache_ttl, cache_version').eq('id', 'global').single()
      .then(({ data, error }) => {
        if (!alive) return
        if (error) setNotice('Δεν ήταν δυνατή η φόρτωση ρυθμίσεων cache: ' + error.message)
        else setCacheSettings(data)
        setCacheLoading(false)
      })
    return () => { alive = false }
  }, [authorized, activeView])

  useEffect(() => {
    if (!authorized || activeView !== 'seo' || !supabase) return
    let alive = true
    setSeoLoading(true)
    supabase.from('site_settings').select('seo_settings').eq('id', 'global').single()
      .then(({ data, error }) => {
        if (!alive) return
        if (error) setNotice('Δεν ήταν δυνατή η φόρτωση των SEO settings: ' + error.message)
        else setSeoSettings(Object.fromEntries(Object.entries(defaultSeoSettings).map(([key, defaults]) => [key, { ...defaults, ...(data?.seo_settings?.[key] || {}) }])))
        setSeoLoading(false)
      })
    return () => { alive = false }
  }, [authorized, activeView])

  const saveSeoSettings = async (event) => {
    event?.preventDefault()
    if (!supabase) return
    setBusy(true)
    setNotice('')
    try {
      const { error } = await supabase.from('site_settings')
        .update({ seo_settings: seoSettings, updated_at: new Date().toISOString() })
        .eq('id', 'global')
      if (error) throw error
      setNotice('Οι ρυθμίσεις SEO αποθηκεύτηκαν. Τα νέα metadata θα εμφανιστούν μετά την ανανέωση της cache.')
    } catch (error) {
      setNotice('Δεν αποθηκεύτηκαν οι ρυθμίσεις SEO: ' + (error?.message || 'Άγνωστο σφάλμα'))
    } finally { setBusy(false) }
  }

  useEffect(() => {
    if (!authorized || activeView !== 'analytics' || !supabase) return
    let alive = true
    setAnalyticsLoading(true)
    supabase.rpc('get_site_analytics', { p_days: analyticsDays }).then(({ data, error }) => {
      if (!alive) return
      if (error) setNotice('Δεν ήταν δυνατή η φόρτωση των Analytics: ' + error.message)
      else setAnalyticsData(data)
      setAnalyticsLoading(false)
    })
    return () => { alive = false }
  }, [authorized, activeView, analyticsDays, analyticsRefresh])

  const bumpSiteCache = async () => {
    const { data, error } = await supabase.from('site_settings').select('cache_version').eq('id', 'global').single()
    if (error) throw error
    const { error: updateError } = await supabase.from('site_settings').update({ cache_version: Number(data.cache_version || 0) + 1, updated_at: new Date().toISOString() }).eq('id', 'global')
    if (updateError) throw updateError
  }

  const saveCacheSettings = async (event) => {
    event?.preventDefault()
    setBusy(true)
    setNotice('')
    try {
      const payload = { cache_enabled: cacheSettings.cache_enabled, articles_cache_ttl: Number(cacheSettings.articles_cache_ttl), magazines_cache_ttl: Number(cacheSettings.magazines_cache_ttl), cache_version: Number(cacheSettings.cache_version || 0) + 1, updated_at: new Date().toISOString() }
      const { data, error } = await supabase.from('site_settings').update(payload).eq('id', 'global').select().single()
      if (error) throw error
      setCacheSettings(data)
      setNotice('Οι ρυθμίσεις cache αποθηκεύτηκαν και η cache ανανεώθηκε.')
    } catch (error) {
      setNotice('Δεν αποθηκεύτηκαν οι ρυθμίσεις cache: ' + (error?.message || 'Άγνωστο σφάλμα'))
    } finally { setBusy(false) }
  }

  const clearSiteCache = async () => {
    setBusy(true)
    setNotice('')
    try {
      await bumpSiteCache()
      const { data, error } = await supabase.from('site_settings').select('cache_enabled, articles_cache_ttl, magazines_cache_ttl, cache_version').eq('id', 'global').single()
      if (error) throw error
      setCacheSettings(data)
      setNotice('Η cache ακυρώθηκε. Οι επισκέπτες θα φορτώσουν την πιο πρόσφατη έκδοση περιεχομένου.')
    } catch (error) {
      setNotice('Δεν ήταν δυνατή η εκκαθάριση cache: ' + (error?.message || 'Άγνωστο σφάλμα'))
    } finally { setBusy(false) }
  }

  const counts = useMemo(() => ({
    all: articles.length,
    published: articles.filter((a) => a.status === 'published').length,
    draft: articles.filter((a) => a.status === 'draft').length,
  }), [articles])

  const visibleArticles = activeView === 'published' ? articles.filter((a) => a.status === 'published') : filter === 'all' ? articles : articles.filter((a) => a.status === filter)
  const normalizedSecuritySearch = securitySearch.trim().toLowerCase()
  const visibleSecurityLogs = securityLogs.filter((log) => !normalizedSecuritySearch || [log.ip_address, log.page_path, log.user_agent, log.referrer].some((value) => String(value || '').toLowerCase().includes(normalizedSecuritySearch)))
  const articleWordCount = useMemo(() => form.body.map((block) => block.content || '').join(' ').trim().split(/\s+/).filter(Boolean).length, [form.body])
  const estimatedReadingMinutes = Math.max(1, Math.ceil(articleWordCount / 200))

  const signIn = async (event) => {
    event.preventDefault()
    if (!supabase) return
    setBusy(true); setNotice('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setNotice(error.message)
    setBusy(false)
  }

  const signOut = async () => { await supabase.auth.signOut(); setArticles([]); setAuthorized(false) }

  const startNew = () => { setActiveView('articles'); window.history.replaceState({}, '', '/admin'); setEditing(null); setForm(emptyArticle); setNotice('') }
  const startEdit = (article) => {
    setActiveView('articles')
    window.history.replaceState({}, '', '/admin')
    setEditing(article.id)
    setForm({ ...article, body: Array.isArray(article.body) ? article.body.map((block) => typeof block === 'string' ? { id: crypto.randomUUID(), type: 'paragraph', content: block } : { id: crypto.randomUUID(), ...block }) : article.body ? [{ id: crypto.randomUUID(), type: 'paragraph', content: String(article.body) }] : [], tags: (article.tags || []).join(', '), secondary_keywords: (article.secondary_keywords || []).join(', ') })
    setNotice('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const uploadCover = async (file) => {
    if (!file || !supabase) return
    if (!file.type.startsWith('image/')) { setNotice('Επιλέξτε ένα αρχείο εικόνας.'); return }
    if (file.size > 5 * 1024 * 1024) { setNotice('Οι εικόνες πρέπει να είναι μικρότερες από 5 MB.'); return }
    setBusy(true)
    try {
      const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]/g, '-')
      const path = `${crypto.randomUUID()}-${safeName}`
      const { error } = await supabase.storage.from('article-images').upload(path, file, { cacheControl: '31536000', upsert: false })
      if (error) throw error
      const { data } = supabase.storage.from('article-images').getPublicUrl(path)
      setForm((current) => ({ ...current, cover_image_url: data.publicUrl }))
      setNotice('Η εικόνα ανέβηκε επιτυχώς.')
    } catch (error) {
      setNotice('Αποτυχία ανεβάσματος εξωφύλλου: ' + (error?.message || 'Άγνωστο σφάλμα'))
    } finally {
      setBusy(false)
    }
  }

  const uploadInlineImage = async (file) => {
    if (!file || !supabase) return null
    if (!file.type.startsWith('image/')) { setNotice('Επιλέξτε ένα αρχείο εικόνας.'); return null }
    if (file.size > 5 * 1024 * 1024) { setNotice('Οι εικόνες πρέπει να είναι μικρότερες από 5 MB.'); return null }
    setBusy(true)
    const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]/g, '-')
    const path = `${crypto.randomUUID()}-${safeName}`
    const { error } = await supabase.storage.from('article-images').upload(path, file, { cacheControl: '31536000', upsert: false })
    if (error) { setNotice(error.message); setBusy(false); return null }
    const { data } = supabase.storage.from('article-images').getPublicUrl(path)
    setBusy(false)
    setNotice('Η εικόνα προστέθηκε στο άρθρο.')
    return data.publicUrl
  }

  const saveArticle = async (event, status = form.status) => {
    event?.preventDefault()
    if (!supabase) { setNotice('Δεν υπάρχει σύνδεση με τη βάση δεδομένων.'); return }
    if (!form.title.trim() || !form.excerpt.trim() || !form.body.some((block) => String(block.content || block.url || '').trim())) {
      setNotice('Ο τίτλος, η περιγραφή και το περιεχόμενο είναι υποχρεωτικά.')
      return
    }
    if (status === 'published' && !form.cover_image_url?.trim()) {
      setNotice('Ανέβασε πρώτα κεντρική εικόνα για να δημοσιευτεί το άρθρο.')
      return
    }
    const payload = {
      title: form.title.trim(),
      slug: (form.slug.trim() || slugify(form.title)).toLowerCase(),
      excerpt: form.excerpt.trim(),
      category: form.category.trim() || 'General',
      article_type: form.article_type,
      reading_time: form.reading_time,
      body: form.body,
      source: form.source.trim() || null,
      source_label: form.source_label.trim() || null,
      tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      cover_image_url: form.cover_image_url || null,
      seo_title: form.seo_title.trim() || form.title.trim(),
      meta_description: form.meta_description.trim() || form.excerpt.trim(),
      focus_keyword: form.focus_keyword.trim() || (form.tags.split(',').map((tag) => tag.trim()).filter(Boolean)[0] || null),
      secondary_keywords: form.secondary_keywords.split(',').map((tag) => tag.trim()).filter(Boolean),
      canonical_url: form.canonical_url.trim() || ('https://www.mosweb.gr/?page=article&slug=' + (form.slug.trim() || slugify(form.title)).toLowerCase()),
      og_title: form.og_title.trim() || form.seo_title.trim() || form.title.trim(),
      og_description: form.og_description.trim() || form.meta_description.trim() || form.excerpt.trim(),
      og_image: (form.og_image || '').trim() || form.cover_image_url || null,
      robots: form.robots || 'index,follow',
      status,
      published_at: status === 'published' ? (editing ? (articles.find((a) => a.id === editing)?.published_at || new Date().toISOString()) : new Date().toISOString()) : null,
    }
    const previousArticle = editing ? articles.find((a) => a.id === editing) : null
    const shouldNotify = status === 'published' && (!previousArticle || previousArticle.status !== 'published')
    setBusy(true)
    setNotice('')
    try {
      const result = editing
        ? await supabase.from('articles').update(payload).eq('id', editing).select().single()
        : await supabase.from('articles').insert(payload).select().single()
      if (result.error) throw result.error
      await bumpSiteCache()
      setArticles((current) => editing ? current.map((a) => a.id === editing ? result.data : a) : [result.data, ...current])
      setEditing(result.data.id)
      setForm({ ...result.data, body: Array.isArray(result.data.body) ? result.data.body : [], tags: (result.data.tags || []).join(', '), secondary_keywords: (result.data.secondary_keywords || []).join(', ') })
      if (shouldNotify) {
        try {
          const { error: notificationError } = await supabase.functions.invoke('push-notify', {
            body: { article: { title: result.data.title, excerpt: result.data.excerpt, slug: result.data.slug } },
          })
          setNotice(notificationError
            ? 'Το άρθρο δημοσιεύτηκε, αλλά η αποστολή ειδοποιήσεων απέτυχε: ' + notificationError.message
            : 'Το άρθρο δημοσιεύτηκε και οι ειδοποιήσεις στάλθηκαν.')
        } catch (notificationError) {
          setNotice('Το άρθρο δημοσιεύτηκε, αλλά η αποστολή ειδοποιήσεων απέτυχε: ' + (notificationError?.message || 'Άγνωστο σφάλμα'))
        }
      } else {
        setNotice(status === 'published' ? 'Το άρθρο δημοσιεύτηκε επιτυχώς.' : 'Το πρόχειρο αποθηκεύτηκε επιτυχώς.')
      }
    } catch (error) {
      setNotice('Δεν έγινε η δημοσίευση: ' + (error?.message || 'Άγνωστο σφάλμα'))
    } finally {
      setBusy(false)
    }
  }

  const deleteArticle = async (article) => {
    if (!window.confirm(`Delete “${article.title}”? This cannot be undone.`)) return
    const { error } = await supabase.from('articles').delete().eq('id', article.id)
    if (error) setNotice(error.message)
    else { await bumpSiteCache(); setArticles((current) => current.filter((a) => a.id !== article.id)); if (editing === article.id) startNew(); setNotice('Το άρθρο διαγράφηκε.') }
  }

  const startNewMagazine = () => {
    setActiveView('magazines')
    window.history.replaceState({}, '', '/admin?view=magazines')
    setEditingMagazine(null)
    setMagazineForm({ title: '', slug: '', description: '', issue_number: '', published_at: new Date().toISOString().slice(0, 10), pdf_url: '', source_pdf_url: '', cover_image_url: '', status: 'draft' })
    setNotice('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const startEditMagazine = (magazine) => {
    setActiveView('magazines')
    window.history.replaceState({}, '', '/admin?view=magazines')
    setEditingMagazine(magazine.id)
    setMagazineForm({ ...magazine, published_at: magazine.published_at ? new Date(magazine.published_at).toISOString().slice(0, 10) : '' })
    setNotice('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const uploadMagazineAsset = async (file, kind) => {
    if (!file || !supabase) return
    const isPdf = kind === 'pdf'
    const validType = isPdf ? file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf') : file.type.startsWith('image/')
    const maxSize = isPdf ? 50 * 1024 * 1024 : 5 * 1024 * 1024
    if (!validType) { setNotice(isPdf ? 'Επιλέξτε αρχείο PDF.' : 'Επιλέξτε αρχείο εικόνας.'); return }
    if (file.size > maxSize) { setNotice(isPdf ? 'Το PDF πρέπει να είναι μικρότερο από 50 MB.' : 'Το εξώφυλλο πρέπει να είναι μικρότερο από 5 MB.'); return }
    setBusy(true)
    try {
      const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]/g, '-')
      const path = 'magazines/' + crypto.randomUUID() + '-' + safeName
      const { error } = await supabase.storage.from('magazine-assets').upload(path, file, { cacheControl: '31536000', upsert: false, contentType: isPdf ? 'application/pdf' : file.type })
      if (error) throw error
      const { data } = supabase.storage.from('magazine-assets').getPublicUrl(path)
      setMagazineForm((current) => ({ ...current, ...(isPdf ? { pdf_url: data.publicUrl, source_pdf_url: data.publicUrl } : { cover_image_url: data.publicUrl }) }))
      setNotice(isPdf ? 'Το PDF του περιοδικού ανέβηκε.' : 'Το εξώφυλλο του περιοδικού ανέβηκε.')
    } catch (error) {
      setNotice('Αποτυχία ανεβάσματος: ' + (error?.message || 'Άγνωστο σφάλμα'))
    } finally {
      setBusy(false)
    }
  }

  const saveMagazine = async (event, status = magazineForm.status) => {
    event?.preventDefault()
    if (!magazineForm.title.trim() || !magazineForm.pdf_url) {
      setNotice('Ο τίτλος και το αρχείο PDF είναι υποχρεωτικά.')
      return
    }
    setBusy(true)
    setNotice('')
    try {
      const sourcePdfUrl = magazineForm.source_pdf_url || magazineForm.pdf_url
      let finalPdfUrl = magazineForm.pdf_url
      if (magazineForm.cover_image_url) {
        setNotice('Δημιουργία PDF με το εξώφυλλο ως πρώτη σελίδα…')
        const pdfBytes = await prependMagazineCover(sourcePdfUrl, magazineForm.cover_image_url)
        const outputPath = 'magazines/' + slugify(magazineForm.slug || magazineForm.title) + '-with-cover-' + Date.now() + '.pdf'
        const { error: uploadError } = await supabase.storage.from('magazine-assets').upload(outputPath, pdfBytes, {
          cacheControl: '31536000', upsert: false, contentType: 'application/pdf',
        })
        if (uploadError) throw uploadError
        finalPdfUrl = supabase.storage.from('magazine-assets').getPublicUrl(outputPath).data.publicUrl
      }
      const payload = {
        title: magazineForm.title.trim(),
        slug: (magazineForm.slug.trim() || slugify(magazineForm.title)).toLowerCase(),
        description: magazineForm.description.trim(),
        issue_number: magazineForm.issue_number.trim() || null,
        published_at: status === 'published' ? (magazineForm.published_at ? new Date(magazineForm.published_at + 'T12:00:00').toISOString() : new Date().toISOString()) : null,
        pdf_url: finalPdfUrl,
        source_pdf_url: sourcePdfUrl,
        cover_image_url: magazineForm.cover_image_url || null,
        status,
      }
      const result = editingMagazine
        ? await supabase.from('magazines').update(payload).eq('id', editingMagazine).select().single()
        : await supabase.from('magazines').insert(payload).select().single()
      if (result.error) throw result.error
      await bumpSiteCache()
      setMagazines((current) => editingMagazine ? current.map((item) => item.id === editingMagazine ? result.data : item) : [result.data, ...current])
      setEditingMagazine(result.data.id)
      setMagazineForm({ ...result.data, published_at: result.data.published_at ? new Date(result.data.published_at).toISOString().slice(0, 10) : '' })
      setNotice(magazineForm.cover_image_url ? 'Το εξώφυλλο προστέθηκε ως πρώτη σελίδα του PDF και το τεύχος αποθηκεύτηκε.' : (status === 'published' ? 'Το περιοδικό δημοσιεύτηκε επιτυχώς.' : 'Το περιοδικό αποθηκεύτηκε ως πρόχειρο.'))
    } catch (error) {
      setNotice('Δεν αποθηκεύτηκε το περιοδικό: ' + (error?.message || 'Άγνωστο σφάλμα'))
    } finally {
      setBusy(false)
    }
  }

  const deleteMagazine = async (magazine) => {
    if (!window.confirm('Να διαγραφεί το περιοδικό «' + magazine.title + '»; Η ενέργεια δεν αναιρείται.')) return
    const { error } = await supabase.from('magazines').delete().eq('id', magazine.id)
    if (error) setNotice(error.message)
    else {
      await bumpSiteCache()
      setMagazines((current) => current.filter((item) => item.id !== magazine.id))
      if (editingMagazine === magazine.id) startNewMagazine()
      setNotice('Το περιοδικό διαγράφηκε.')
    }
  }

  const saveCategory = async () => {
    const name = window.prompt('Όνομα νέας κατηγορίας')
    if (!name?.trim()) return
    const { data, error } = await supabase.from('categories').insert({ name: name.trim(), slug: slugify(name) }).select().single()
    if (error) setNotice(error.message)
    else setCategories((current) => [...current, data].sort((a, b) => a.name.localeCompare(b.name)))
  }

  if (!supabase) return <div className="admin-setup"><div className="admin-login-card"><a className="admin-brand" href="/" aria-label="MOSWEB.gr"><img src="/mosweb-logo.png" alt="MOSWEB.gr" /></a><p className="admin-eyebrow">CONTENT MANAGEMENT SYSTEM</p><h1>Admin setup required.</h1><p>The CMS is ready in the codebase, but this site has not been connected to a Supabase project yet. Add the two Vercel environment variables after the database is provisioned.</p><a className="admin-back" href="/">← Back to MosWeb</a></div></div>

  if (checking) return <div className="admin-setup"><p>Checking secure session…</p></div>

  if (!session) return <div className="admin-setup"><form className="admin-login-card" onSubmit={signIn}><a className="admin-brand" href="/" aria-label="MOSWEB.gr"><img src="/mosweb-logo.png" alt="MOSWEB.gr" /></a><p className="admin-eyebrow">CONTENT MANAGEMENT SYSTEM</p><h1>Welcome back.</h1><p>Sign in with your MosWeb administrator account.</p><label>Email address<input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></label><label>Password<input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>{notice && <p className="admin-notice error">{notice}</p>}<button className="admin-primary" disabled={busy}>{busy ? 'Σύνδεση…' : 'Σύνδεση'} <span>↗</span></button><a className="admin-back" href="/">← Back to MosWeb</a></form></div>

  if (!authorized) return <div className="admin-setup"><div className="admin-login-card"><a className="admin-brand" href="/" aria-label="MOSWEB.gr"><img src="/mosweb-logo.png" alt="MOSWEB.gr" /></a><h1>Access restricted.</h1><p>This account is authenticated but does not have the MosWeb administrator role. Ask the project owner to assign <code>app_metadata.role = admin</code>.</p><button className="admin-primary" onClick={signOut}>Sign out</button></div></div>

  return <div className="admin-shell">
    <aside className="admin-sidebar"><a className="admin-brand" href="/" aria-label="MOSWEB.gr"><img src="/mosweb-logo.png" alt="MOSWEB.gr" /></a><p className="admin-eyebrow">PUBLICATION</p><a className={`admin-nav ${activeView === 'articles' ? 'active' : ''}`} href="/admin">▤ &nbsp; Άρθρα</a><a className={`admin-nav ${activeView === 'published' ? 'active' : ''}`} href="/admin?view=published">◉ &nbsp; Δημοσιεύσεις</a><a className={`admin-nav ${activeView === 'magazines' ? 'active' : ''}`} href="/admin?view=magazines">▣ &nbsp; Περιοδικά</a><a className={`admin-nav ${activeView === 'security' ? 'active' : ''}`} href="/admin?view=security">⌁ &nbsp; Security</a><a className={`admin-nav ${activeView === 'cache' ? 'active' : ''}`} href="/admin?view=cache">◷ &nbsp; Ρυθμίσεις Cache</a><a className={activeView === 'seo' ? 'admin-nav active' : 'admin-nav'} href="/admin?view=seo">⌕ &nbsp; SEO Settings</a><a className={`admin-nav ${activeView === 'analytics' ? 'active' : ''}`} href="/admin?view=analytics">▥ &nbsp; Analytics</a><button className="admin-nav" onClick={saveCategory}>＋ &nbsp; Add category</button><a className="admin-nav" href="/" target="_blank" rel="noreferrer">↗ &nbsp; View website</a><div className="admin-sidebar-bottom"><span>Signed in as</span><strong>{session.user.email}</strong><button onClick={signOut}>Sign out ↗</button></div></aside>
    <main className="admin-main">
      <header className="admin-topbar"><div><p className="admin-eyebrow">MOSWEB / ADMINISTRATION</p><h1>{activeView === 'security' ? 'Security' : activeView === 'analytics' ? 'Analytics' : activeView === 'cache' ? 'Ρυθμίσεις Cache' : activeView === 'seo' ? 'SEO Settings' : activeView === 'magazines' ? 'Περιοδικά' : activeView === 'published' ? 'Δημοσιεύσεις' : 'Κέντρο περιεχομένου'}</h1></div>{activeView === 'magazines' ? <button className="admin-primary compact" onClick={startNewMagazine}>＋ Νέο περιοδικό</button> : !['security', 'cache', 'analytics', 'seo'].includes(activeView) && <button className="admin-primary compact" onClick={startNew}>＋ Νέο άρθρο</button>}</header>
      {notice && <p className="admin-notice">{notice}</p>}
      {['articles', 'published'].includes(activeView) && <section className="admin-stats"><div><span>Σύνολο άρθρων</span><strong>{counts.all}</strong></div><div><span>Δημοσιευμένα</span><strong>{counts.published}</strong></div><div><span>Πρόχειρα</span><strong>{counts.draft}</strong></div><div><span>Κατηγορίες</span><strong>{categories.length}</strong></div></section>}
      {activeView === 'articles' && <section className="admin-editor">
        <div className="admin-section-title"><div><p className="admin-eyebrow">{editing ? 'ΕΠΕΞΕΡΓΑΣΙΑ ΑΡΘΡΟΥ' : 'ΝΕΟ ΑΡΘΡΟ'}</p><h2>{editing ? 'Επεξεργασία άρθρου.' : 'Δημιουργία άρθρου.'}</h2></div>{editing && <button className="admin-text-button" onClick={startNew}>＋ Start new</button>}</div>
        <form onSubmit={(e) => saveArticle(e, 'draft')} className="admin-form">
          <label>Τίτλος άρθρου<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value, slug: form.slug || slugify(e.target.value) })} placeholder="A clear, descriptive headline" required /></label>
          <label>Σύντομο URL<input value={form.slug} onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })} placeholder="article-url-slug" required /></label>
          <label className="wide">Σύντομη περιγραφή<textarea rows="2" value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} placeholder="A short introduction shown on article cards…" required /></label>
          <label>Κατηγορία<input list="admin-category-options" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /><datalist id="admin-category-options">{[...new Set([...categories.map((c) => c.name), 'Κρυπτονομίσματα'])].map((name) => <option key={name} value={name} />)}</datalist></label>
          <label>Τύπος άρθρου<select value={form.article_type} onChange={(e) => setForm({ ...form, article_type: e.target.value })}>{[['GUIDE','Οδηγός'],['HOW-TO','Βήμα προς βήμα'],['EXPLAINER','Επεξήγηση'],['DEEP DIVE','Αναλυτικό άρθρο'],['CHECKLIST','Λίστα ελέγχου'],['NEWS','Ειδήσεις'],['REVIEW','Παρουσίαση'],['TROUBLESHOOTING','Επίλυση προβλημάτων']].map(([v,label]) => <option key={v} value={v}>{label}</option>)}</select></label>
          <label>Χρόνος ανάγνωσης<input value={form.reading_time} onChange={(e) => setForm({ ...form, reading_time: e.target.value })} /></label>
          <label>Ετικέτες<input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="windows, deployment, tips" /></label>
          <div className="wide admin-seo-fields">
            <div className="mw-editor-heading"><label>SEO ΡΥΘΜΙΣΕΙΣ</label><span>Μεταδεδομένα Google και κοινοποιήσεων</span></div>
            <label>SEO τίτλος<input value={form.seo_title || ''} onChange={(e) => setForm({ ...form, seo_title: e.target.value })} placeholder="Αφήστε κενό για χρήση του τίτλου άρθρου" /></label>
            <label className="wide">Meta description<textarea rows="2" maxLength={320} value={form.meta_description || ''} onChange={(e) => setForm({ ...form, meta_description: e.target.value })} placeholder="Περιγραφή αποτελέσματος αναζήτησης (ιδανικά περίπου 150–160 χαρακτήρες)" /></label>
            <label>Focus keyword<input value={form.focus_keyword || ''} onChange={(e) => setForm({ ...form, focus_keyword: e.target.value })} placeholder="Κεντρική λέξη-κλειδί" /></label>
            <label>Secondary keywords<input value={form.secondary_keywords || ''} onChange={(e) => setForm({ ...form, secondary_keywords: e.target.value })} placeholder="λέξη 1, λέξη 2, λέξη 3" /></label>
            <label className="wide">Canonical URL<input type="url" value={form.canonical_url || ''} onChange={(e) => setForm({ ...form, canonical_url: e.target.value })} placeholder="Αυτόματο URL άρθρου αν μείνει κενό" /></label>
            <label>OG title<input value={form.og_title || ''} onChange={(e) => setForm({ ...form, og_title: e.target.value })} placeholder="Τίτλος για Facebook / X" /></label>
            <label className="wide">OG description<textarea rows="2" value={form.og_description || ''} onChange={(e) => setForm({ ...form, og_description: e.target.value })} placeholder="Περιγραφή για κοινοποιήσεις" /></label>
            <label className="wide">OG image URL<input type="url" value={form.og_image || ''} onChange={(e) => setForm({ ...form, og_image: e.target.value })} placeholder="Αυτόματα χρησιμοποιείται η κεντρική εικόνα αν μείνει κενό" /><small>Αν δεν ορίσετε ξεχωριστή εικόνα, το MOSWEB χρησιμοποιεί αυτόματα το εξώφυλλο.</small></label>
            <label>Robots<select value={form.robots || 'index,follow'} onChange={(e) => setForm({ ...form, robots: e.target.value })}><option value="index,follow">index,follow</option><option value="noindex,follow">noindex,follow</option></select></label>
          </div>
          <div className="wide"><div className="mw-editor-heading"><label>Περιεχόμενο άρθρου</label><span>{articleWordCount} λέξεις · {estimatedReadingMinutes} λεπτά ανάγνωσης</span></div><ArticleBlockEditor blocks={form.body} onChange={(body) => setForm((current) => ({ ...current, body, reading_time: `${Math.max(1, Math.ceil(body.map((block) => block.content || '').join(' ').trim().split(/\s+/).filter(Boolean).length / 200))} MIN READ` }))} onUploadImage={uploadInlineImage} /></div>
          <label>URL πηγής<input type="url" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} placeholder="https://" /></label>
          <label>Τίτλος πηγής<input value={form.source_label} onChange={(e) => setForm({ ...form, source_label: e.target.value })} placeholder="Source name" /></label>
          <label className="wide">Κεντρική εικόνα (υποχρεωτική για δημοσίευση)<div className="admin-upload"><input type="file" accept="image/*" onChange={(e) => uploadCover(e.target.files?.[0])} /><span>Maximum 5 MB. JPG, PNG, WebP.</span></div>{form.cover_image_url && <a href={form.cover_image_url} target="_blank" rel="noreferrer">Preview uploaded image ↗</a>}</label>
          <div className="admin-form-actions"><button type="button" className="admin-secondary" disabled={busy} onClick={(e) => saveArticle(e, 'draft')}>Αποθήκευση ως πρόχειρο</button><button type="button" className="admin-primary" disabled={busy} onClick={(e) => saveArticle(e, 'published')}>{busy ? 'Saving…' : 'Δημοσίευση άρθρου'} <span>↗</span></button></div>
        </form>
      </section>}
      {activeView === 'magazines' && <section className="admin-editor admin-magazine-editor">
        <div className="admin-section-title"><div><p className="admin-eyebrow">{editingMagazine ? 'ΕΠΕΞΕΡΓΑΣΙΑ ΠΕΡΙΟΔΙΚΟΥ' : 'ΝΕΑ ΕΚΔΟΣΗ'}</p><h2>{editingMagazine ? 'Επεξεργασία περιοδικού.' : 'Δημιουργία περιοδικού.'}</h2></div>{editingMagazine && <button className="admin-text-button" onClick={startNewMagazine}>＋ Νέα έκδοση</button>}</div>
        <form className="admin-form" onSubmit={(event) => saveMagazine(event, 'draft')}>
          <label>Τίτλος περιοδικού<input value={magazineForm.title} onChange={(event) => setMagazineForm({ ...magazineForm, title: event.target.value, slug: magazineForm.slug || slugify(event.target.value) })} placeholder="MOSWEB Digital Magazine" required /></label>
          <label>Αριθμός / τεύχος<input value={magazineForm.issue_number || ''} onChange={(event) => setMagazineForm({ ...magazineForm, issue_number: event.target.value })} placeholder="Τεύχος 01 · Δεκέμβριος 2026" /></label>
          <label>URL έκδοσης<input value={magazineForm.slug} onChange={(event) => setMagazineForm({ ...magazineForm, slug: slugify(event.target.value) })} placeholder="mosweb-issue-01" required /></label>
          <label>Ημερομηνία έκδοσης<input type="date" value={magazineForm.published_at || ''} onChange={(event) => setMagazineForm({ ...magazineForm, published_at: event.target.value })} /></label>
          <label className="wide">Περιγραφή<textarea rows="3" value={magazineForm.description} onChange={(event) => setMagazineForm({ ...magazineForm, description: event.target.value })} placeholder="Σύντομη περιγραφή του τεύχους…" /></label>
          <label className="wide">Αρχείο περιοδικού (PDF)<div className="admin-upload"><input type="file" accept="application/pdf,.pdf" onChange={(event) => uploadMagazineAsset(event.target.files?.[0], 'pdf')} /><span>PDF έως 50 MB.</span></div>{magazineForm.pdf_url && <a href={magazineForm.pdf_url} target="_blank" rel="noreferrer">Προβολή / άνοιγμα PDF ↗</a>}</label>
          <label className="wide">Εξώφυλλο περιοδικού<div className="admin-upload"><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => uploadMagazineAsset(event.target.files?.[0], 'cover')} /><span>JPG, PNG ή WebP · έως 5 MB. Θα ενσωματωθεί αυτόματα ως πρώτη σελίδα του PDF κατά την αποθήκευση.</span></div>{magazineForm.cover_image_url && <a href={magazineForm.cover_image_url} target="_blank" rel="noreferrer">Προβολή εξωφύλλου ↗</a>}</label>
          {magazineForm.cover_image_url && <div className="wide admin-magazine-cover-preview"><img src={magazineForm.cover_image_url} alt="Προεπισκόπηση εξωφύλλου περιοδικού" /></div>}
          <div className="admin-form-actions"><button type="button" className="admin-secondary" disabled={busy} onClick={(event) => saveMagazine(event, 'draft')}>Αποθήκευση ως πρόχειρο</button><button type="button" className="admin-primary" disabled={busy} onClick={(event) => saveMagazine(event, 'published')}>{busy ? 'Αποθήκευση…' : 'Δημοσίευση περιοδικού'} <span>↗</span></button></div>
        </form>
      </section>}
      {activeView === 'magazines' && <section className="admin-article-list admin-magazine-list"><div className="admin-section-title"><div><p className="admin-eyebrow">MOSWEB DIGITAL EDITIONS</p><h2>Όλα τα περιοδικά.</h2></div><span className="admin-magazine-count">{magazines.length} εκδόσεις</span></div>
        {magazines.length === 0 ? <p className="admin-empty">Δεν υπάρχουν ακόμη περιοδικά. Δημιούργησε την πρώτη ψηφιακή έκδοση.</p> : <div className="admin-table-wrap"><table className="admin-table admin-magazine-table"><thead><tr><th>Εξώφυλλο</th><th>Περιοδικό</th><th>Ημερομηνία</th><th>Κατάσταση</th><th /></tr></thead><tbody>{magazines.map((magazine) => <tr key={magazine.id}><td>{magazine.cover_image_url ? <img className="admin-magazine-thumb" src={magazine.cover_image_url} alt="" /> : '—'}</td><td><strong>{magazine.title}</strong><small>{magazine.issue_number || magazine.slug}</small></td><td>{magazine.published_at ? new Date(magazine.published_at).toLocaleDateString('el-GR') : '—'}</td><td><span className={'admin-status ' + magazine.status}>{magazine.status === 'published' ? 'Δημοσιευμένο' : 'Πρόχειρο'}</span></td><td className="admin-row-actions"><button onClick={() => startEditMagazine(magazine)}>Επεξεργασία</button><button onClick={() => deleteMagazine(magazine)}>Διαγραφή</button></td></tr>)}</tbody></table></div>}
      </section>}
      {activeView === 'analytics' && <section className="admin-analytics">
        <div className="admin-section-title">
          <div><p className="admin-eyebrow">AUDIENCE / PERFORMANCE</p><h2>Η επισκεψιμότητα του MOSWEB.</h2><p className="admin-cache-description">Συγκεντρωτικά στατιστικά χωρίς αποθήκευση διευθύνσεων IP ή πλήρων URLs παραπομπής.</p></div>
          <div className="admin-analytics-actions">
            <select aria-label="Περίοδος Analytics" value={analyticsDays} onChange={(event) => setAnalyticsDays(Number(event.target.value))}><option value={7}>Τελευταίες 7 ημέρες</option><option value={30}>Τελευταίες 30 ημέρες</option><option value={90}>Τελευταίες 90 ημέρες</option></select>
            <button className="admin-secondary" onClick={() => setAnalyticsRefresh((value) => value + 1)} disabled={analyticsLoading}>{analyticsLoading ? 'Φόρτωση…' : '↻ Ανανέωση'}</button>
          </div>
        </div>
        {analyticsLoading && !analyticsData ? <p className="admin-empty">Φόρτωση Analytics…</p> : analyticsData ? <>
          <div className="admin-analytics-kpis">
            <div><span>Προβολές σελίδων</span><strong>{Number(analyticsData.pageviews || 0).toLocaleString('el-GR')}</strong><small>Page views</small></div>
            <div><span>Επισκέψεις / sessions</span><strong>{Number(analyticsData.sessions || 0).toLocaleString('el-GR')}</strong><small>Μοναδικές συνεδρίες περιήγησης</small></div>
            <div><span>Μέσες προβολές ανά συνεδρία</span><strong>{analyticsData.sessions ? (Number(analyticsData.pageviews || 0) / Number(analyticsData.sessions)).toLocaleString('el-GR', { maximumFractionDigits: 2 }) : '0'}</strong><small>Page views / sessions</small></div>
          </div>
          <div className="admin-analytics-grid">
            <section className="admin-analytics-panel admin-analytics-wide"><div className="admin-analytics-panel-heading"><h3>Επισκέψεις ανά ημέρα</h3><span>Τελευταίες {analyticsDays} ημέρες</span></div>
              <div className="admin-analytics-bars">{(analyticsData.daily || []).map((day) => { const max = Math.max(1, ...(analyticsData.daily || []).map((item) => Number(item.pageviews || 0))); const value = Number(day.pageviews || 0); return <div className="admin-analytics-bar-column" key={day.day} title={new Date(day.day + 'T12:00:00').toLocaleDateString('el-GR') + ': ' + value + ' προβολές'}><div className="admin-analytics-bar-track"><span style={{ height: Math.max(value ? 3 : 0, value / max * 100) + '%' }} /></div><small>{new Date(day.day + 'T12:00:00').toLocaleDateString('el-GR', { day: '2-digit', month: '2-digit' })}</small></div> })}</div>
            </section>
            <section className="admin-analytics-panel"><div className="admin-analytics-panel-heading"><h3>Δημοφιλέστερες σελίδες</h3><span>Top 10</span></div>
              {(analyticsData.top_pages || []).length ? <div className="admin-analytics-list">{analyticsData.top_pages.map((item) => <div className="admin-analytics-list-row" key={item.name}><span title={item.name}>{item.name}</span><strong>{Number(item.value).toLocaleString('el-GR')}</strong></div>)}</div> : <p className="admin-empty">Δεν υπάρχουν ακόμη δεδομένα.</p>}
            </section>
            <section className="admin-analytics-panel"><div className="admin-analytics-panel-heading"><h3>Πηγές επισκεψιμότητας</h3><span>Referrers</span></div>
              {(analyticsData.referrers || []).length ? <div className="admin-analytics-list">{analyticsData.referrers.map((item) => <div className="admin-analytics-list-row" key={item.name}><span>{item.name}</span><strong>{Number(item.value).toLocaleString('el-GR')}</strong></div>)}</div> : <p className="admin-empty">Δεν υπάρχουν ακόμη δεδομένα.</p>}
            </section>
            <section className="admin-analytics-panel"><div className="admin-analytics-panel-heading"><h3>Συσκευές</h3><span>Device type</span></div>
              {(analyticsData.devices || []).length ? <div className="admin-analytics-list">{analyticsData.devices.map((item) => <div className="admin-analytics-list-row" key={item.name}><span>{({mobile:'Κινητά',desktop:'Υπολογιστές',tablet:'Tablet',unknown:'Άγνωστη'})[item.name] || item.name}</span><strong>{Number(item.value).toLocaleString('el-GR')}</strong></div>)}</div> : <p className="admin-empty">Δεν υπάρχουν ακόμη δεδομένα.</p>}
            </section>
          </div>
          <p className="admin-analytics-footnote">Τα Analytics αρχίζουν να συλλέγουν δεδομένα από την ενεργοποίηση αυτής της έκδοσης. Δεν υπάρχουν αναδρομικά στατιστικά για παλαιότερες επισκέψεις.</p>
        </> : <p className="admin-empty">Δεν ήταν δυνατή η φόρτωση των δεδομένων.</p>}
      </section>}
      {activeView === 'cache' && <section className="admin-editor admin-cache-settings">
        <div className="admin-section-title"><div><p className="admin-eyebrow">PERFORMANCE / DELIVERY</p><h2>Ταχύτητα και προσωρινή αποθήκευση.</h2><p className="admin-cache-description">Ρυθμίσεις cache για τα δημοσιευμένα άρθρα και τα ψηφιακά περιοδικά.</p></div><span className="admin-cache-version">Έκδοση cache: {cacheSettings.cache_version}</span></div>
        {cacheLoading ? <p className="admin-empty">Φόρτωση ρυθμίσεων…</p> : <form className="admin-form" onSubmit={saveCacheSettings}>
          <label className="wide admin-cache-toggle"><span><strong>Ενεργοποίηση cache περιεχομένου</strong><small>Αποθήκευση άρθρων και περιοδικών στον browser για ταχύτερη επόμενη φόρτωση.</small></span><input type="checkbox" checked={Boolean(cacheSettings.cache_enabled)} onChange={(event) => setCacheSettings((current) => ({ ...current, cache_enabled: event.target.checked }))} /></label>
          <label>Cache άρθρων<select value={cacheSettings.articles_cache_ttl} onChange={(event) => setCacheSettings((current) => ({ ...current, articles_cache_ttl: Number(event.target.value) }))}><option value={60}>1 λεπτό</option><option value={300}>5 λεπτά</option><option value={900}>15 λεπτά</option><option value={1800}>30 λεπτά</option><option value={3600}>1 ώρα</option><option value={21600}>6 ώρες</option><option value={86400}>24 ώρες</option><option value={0}>Χωρίς cache</option></select></label>
          <label>Cache περιοδικών<select value={cacheSettings.magazines_cache_ttl} onChange={(event) => setCacheSettings((current) => ({ ...current, magazines_cache_ttl: Number(event.target.value) }))}><option value={60}>1 λεπτό</option><option value={300}>5 λεπτά</option><option value={900}>15 λεπτά</option><option value={1800}>30 λεπτά</option><option value={3600}>1 ώρα</option><option value={21600}>6 ώρες</option><option value={86400}>24 ώρες</option><option value={0}>Χωρίς cache</option></select></label>
          <div className="wide admin-cache-note">Η cache ακυρώνεται αυτόματα όταν αποθηκεύεις, δημοσιεύεις ή διαγράφεις άρθρο ή περιοδικό. Η αλλαγή έκδοσης αναγκάζει τους επισκέπτες να λάβουν τα νέα δεδομένα.</div>
          <div className="admin-form-actions"><button type="button" className="admin-secondary" disabled={busy} onClick={clearSiteCache}>↻ Εκκαθάριση Cache τώρα</button><button type="submit" className="admin-primary" disabled={busy}>{busy ? 'Αποθήκευση…' : 'Αποθήκευση ρυθμίσεων'} <span>↗</span></button></div>
        </form>}
      </section>}
      {activeView === 'seo' && <section className="admin-editor admin-seo-settings">
        <div className="admin-section-title"><div><p className="admin-eyebrow">SEARCH ENGINE OPTIMIZATION</p><h2>SEO σελίδων.</h2><p className="admin-cache-description">Διαχειρίσου τίτλους, περιγραφές, canonical URL, εικόνες κοινοποίησης και οδηγίες ευρετηρίασης για κάθε βασική σελίδα.</p></div></div>
        {seoLoading ? <p className="admin-empty">Φόρτωση SEO ρυθμίσεων…</p> : <form className="admin-form" onSubmit={saveSeoSettings}>
          {[
            ['home','Αρχική σελίδα'],['news','Άρθρα / Νέα'],['magazine','Magazine'],['topics','Κατηγορίες'],['about','Σχετικά'],['contact','Επικοινωνία'],['privacy','Πολιτική Απορρήτου'],['gdpr','GDPR'],['terms','Όροι Χρήσης']
          ].map(([key, label]) => <fieldset className="wide admin-seo-page" key={key}>
            <legend>{label}</legend>
            <label className="wide">SEO Title<input maxLength={70} value={seoSettings[key]?.title || ''} onChange={(event) => setSeoSettings((current) => ({ ...current, [key]: { ...(current[key] || {}), title: event.target.value } }))} placeholder="Τίτλος για Google και κοινοποιήσεις" /></label>
            <label className="wide">Meta Description<textarea rows="2" maxLength={180} value={seoSettings[key]?.description || ''} onChange={(event) => setSeoSettings((current) => ({ ...current, [key]: { ...(current[key] || {}), description: event.target.value } }))} placeholder="Σύντομη περιγραφή της σελίδας" /></label>
            <label className="wide">Canonical URL<input type="url" value={seoSettings[key]?.canonical_url || ''} onChange={(event) => setSeoSettings((current) => ({ ...current, [key]: { ...(current[key] || {}), canonical_url: event.target.value } }))} placeholder="Αυτόματο αν μείνει κενό" /></label>
            <label className="wide">Open Graph Image URL<input type="url" value={seoSettings[key]?.og_image || ''} onChange={(event) => setSeoSettings((current) => ({ ...current, [key]: { ...(current[key] || {}), og_image: event.target.value } }))} placeholder="Αυτόματο λογότυπο αν μείνει κενό" /></label>
            <label>Robots<select value={seoSettings[key]?.robots || 'index,follow'} onChange={(event) => setSeoSettings((current) => ({ ...current, [key]: { ...(current[key] || {}), robots: event.target.value } }))}><option value="index,follow">index, follow</option><option value="noindex,follow">noindex, follow</option><option value="noindex,nofollow">noindex, nofollow</option></select></label>
          </fieldset>)}
          <div className="wide admin-cache-note">Οι αλλαγές επηρεάζουν τα server-side metadata των βασικών σελίδων. Η Google και οι πλατφόρμες κοινωνικής δικτύωσης ανανεώνουν τα αποθηκευμένα αποτελέσματα με δικό τους χρόνο.</div>
          <div className="admin-form-actions"><button type="submit" className="admin-primary" disabled={busy}>{busy ? 'Αποθήκευση…' : 'Αποθήκευση SEO Settings'} <span>↗</span></button></div>
        </form>}
      </section>}
      {activeView === 'security' && <section className="admin-security">
        <div className="admin-section-title">
          <div><p className="admin-eyebrow">VISITOR ACTIVITY</p><h2>Καταγραφές επισκεπτών.</h2><p className="admin-security-description">Οι τελευταίες 500 επισκέψεις. Τα logs διατηρούνται για 30 ημέρες.</p></div>
          <button className="admin-secondary" onClick={() => setSecurityRefresh((value) => value + 1)} disabled={securityLoading}>{securityLoading ? 'Φόρτωση…' : '↻ Ανανέωση'}</button>
        </div>
        <div className="admin-security-toolbar">
          <label htmlFor="security-search">Αναζήτηση IP ή σελίδας</label>
          <input id="security-search" type="search" value={securitySearch} onChange={(event) => setSecuritySearch(event.target.value)} placeholder="π.χ. 192.168.1.1 ή /?page=blog" />
          <span>{visibleSecurityLogs.length} από {securityLogs.length} εγγραφές</span>
        </div>
        {securityLoading ? <p className="admin-empty">Φόρτωση καταγραφών ασφαλείας…</p> : visibleSecurityLogs.length === 0 ? <p className="admin-empty">{securityLogs.length === 0 ? 'Δεν υπάρχουν ακόμη καταγραφές επισκεπτών.' : 'Δεν βρέθηκαν εγγραφές για αυτή την αναζήτηση.'}</p> : <div className="admin-table-wrap"><table className="admin-table admin-security-table"><thead><tr><th>IP ΔΙΕΥΘΥΝΣΗ</th><th>ΧΩΡΑ</th><th>ΣΕΛΙΔΑ</th><th>ΗΜΕΡΟΜΗΝΙΑ / ΩΡΑ</th><th>ΠΡΟΓΡΑΜΜΑ ΠΕΡΙΗΓΗΣΗΣ</th><th>ΠΡΟΗΓΟΥΜΕΝΗ ΣΕΛΙΔΑ</th></tr></thead><tbody>{visibleSecurityLogs.map((log) => <tr key={log.id}><td><strong className="admin-security-ip">{log.ip_address || 'Άγνωστη IP'}</strong></td><td>{countryName(log.country_code)}</td><td><code>{log.page_path || '/'}</code></td><td>{log.visited_at ? new Date(log.visited_at).toLocaleString('el-GR', { timeZone: 'Europe/Athens', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—'}</td><td><span className="admin-security-agent" title={log.user_agent || ''}>{log.user_agent || '—'}</span></td><td><span className="admin-security-referrer" title={log.referrer || ''}>{log.referrer || 'Άμεση επίσκεψη'}</span></td></tr>)}</tbody></table></div>}
      </section>}
      {['articles', 'published'].includes(activeView) && <section className="admin-article-list"><div className="admin-section-title"><div><p className="admin-eyebrow">{activeView === 'published' ? 'LIVE ΣΤΟ MOSWEB' : 'ΤΟ ΠΕΡΙΕΧΟΜΕΝΟ ΣΑΣ'}</p><h2>{activeView === 'published' ? 'Δημοσιευμένα άρθρα.' : 'Όλα τα άρθρα.'}</h2></div>{activeView === 'articles' && <div className="admin-filters">{['all','published','draft'].map((v) => <button key={v} className={filter === v ? 'selected' : ''} onClick={() => setFilter(v)}>{v === 'all' ? 'Όλα' : v === 'published' ? 'Δημοσιευμένα' : 'Πρόχειρα'}</button>)}</div>}</div>
        {visibleArticles.length === 0 ? <p className="admin-empty">No articles here yet. Create your first story above.</p> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Άρθρο</th><th>Κατηγορία</th><th>Κατάσταση</th><th>Ενημερώθηκε</th><th /></tr></thead><tbody>{visibleArticles.map((article) => <tr key={article.id}><td><strong>{article.title}</strong><small>/{article.slug}</small></td><td>{article.category}</td><td><span className={`admin-status ${article.status}`}>{article.status}</span></td><td>{new Date(article.updated_at).toLocaleDateString()}</td><td className="admin-row-actions"><button onClick={() => startEdit(article)}>Επεξεργασία</button><button onClick={() => deleteArticle(article)}>Διαγραφή</button></td></tr>)}</tbody></table></div>}
      </section>}
    </main>
  </div>
}
