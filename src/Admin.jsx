import { useEffect, useMemo, useState } from 'react'
import { supabase } from './lib/supabase'
import ArticleBlockEditor from './ArticleBlockEditor'
import './Admin.css'

const emptyArticle = {
  title: '', slug: '', excerpt: '', category: 'Λειτουργικά Συστήματα',
  article_type: 'GUIDE', reading_time: '5 MIN READ', body: [],
  source: '', source_label: '', tags: '', cover_image_url: '', status: 'draft',
}

const slugify = (value) => value.toLowerCase().trim()
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export default function Admin() {
  const [session, setSession] = useState(null)
  const [checking, setChecking] = useState(true)
  const [authorized, setAuthorized] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [articles, setArticles] = useState([])
  const [categories, setCategories] = useState([])
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyArticle)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [filter, setFilter] = useState('all')
  const [activeView, setActiveView] = useState(() => new URLSearchParams(window.location.search).get('view') === 'published' ? 'published' : 'articles')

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
        const [articleResult, categoryResult] = await Promise.all([
          supabase.from('articles').select('*').order('updated_at', { ascending: false }),
          supabase.from('categories').select('*').order('name'),
        ])
        if (!alive) return
        if (articleResult.error) setNotice(articleResult.error.message)
        else setArticles(articleResult.data || [])
        if (categoryResult.error) setNotice(categoryResult.error.message)
        else setCategories(categoryResult.data || [])
      }
      setChecking(false)
    }
    setChecking(true)
    verifyAndLoad()
    return () => { alive = false }
  }, [session])

  const counts = useMemo(() => ({
    all: articles.length,
    published: articles.filter((a) => a.status === 'published').length,
    draft: articles.filter((a) => a.status === 'draft').length,
  }), [articles])

  const visibleArticles = activeView === 'published' ? articles.filter((a) => a.status === 'published') : filter === 'all' ? articles : articles.filter((a) => a.status === filter)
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
    setForm({ ...article, body: Array.isArray(article.body) ? article.body.map((block) => typeof block === 'string' ? { id: crypto.randomUUID(), type: 'paragraph', content: block } : { id: crypto.randomUUID(), ...block }) : article.body ? [{ id: crypto.randomUUID(), type: 'paragraph', content: String(article.body) }] : [], tags: (article.tags || []).join(', ') })
    setNotice('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const uploadCover = async (file) => {
    if (!file || !supabase) return
    if (!file.type.startsWith('image/')) { setNotice('Επιλέξτε ένα αρχείο εικόνας.'); return }
    if (file.size > 5 * 1024 * 1024) { setNotice('Οι εικόνες πρέπει να είναι μικρότερες από 5 MB.'); return }
    setBusy(true)
    const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]/g, '-')
    const path = `${crypto.randomUUID()}-${safeName}`
    const { error } = await supabase.storage.from('article-images').upload(path, file, { cacheControl: '3600', upsert: false })
    if (error) setNotice(error.message)
    else {
      const { data } = supabase.storage.from('article-images').getPublicUrl(path)
      setForm((current) => ({ ...current, cover_image_url: data.publicUrl }))
      setNotice('Η εικόνα ανέβηκε επιτυχώς.')
    }
    setBusy(false)
  }

  const uploadInlineImage = async (file) => {
    if (!file || !supabase) return null
    if (!file.type.startsWith('image/')) { setNotice('Επιλέξτε ένα αρχείο εικόνας.'); return null }
    if (file.size > 5 * 1024 * 1024) { setNotice('Οι εικόνες πρέπει να είναι μικρότερες από 5 MB.'); return null }
    setBusy(true)
    const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]/g, '-')
    const path = `${crypto.randomUUID()}-${safeName}`
    const { error } = await supabase.storage.from('article-images').upload(path, file, { cacheControl: '3600', upsert: false })
    if (error) { setNotice(error.message); setBusy(false); return null }
    const { data } = supabase.storage.from('article-images').getPublicUrl(path)
    setBusy(false)
    setNotice('Η εικόνα προστέθηκε στο άρθρο.')
    return data.publicUrl
  }

  const saveArticle = async (event, status = form.status) => {
    event?.preventDefault()
    if (!supabase) return
    if (!form.title.trim() || !form.excerpt.trim() || !form.body.some((block) => (block.content || block.url || '').trim())) { setNotice('Ο τίτλος, η περιγραφή και το περιεχόμενο είναι υποχρεωτικά.'); return }
    const payload = {
      title: form.title.trim(),
      slug: (form.slug.trim() || slugify(form.title)).toLowerCase(),
      excerpt: form.excerpt.trim(),
      category: form.category.trim() || 'General',
      article_type: form.article_type,
      reading_time: form.reading_time.trim() || '5 MIN READ',
      body: form.body, 
      source: form.source.trim() || null,
      source_label: form.source_label.trim() || null,
      tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      cover_image_url: form.cover_image_url || null,
      status,
      published_at: status === 'published' ? (editing ? (articles.find((a) => a.id === editing)?.published_at || new Date().toISOString()) : new Date().toISOString()) : null,
    }
    const previousArticle = editing ? articles.find((a) => a.id === editing) : null
    const shouldNotify = status === 'published' && (!previousArticle || previousArticle.status !== 'published')
    setBusy(true); setNotice('')
    const result = editing
      ? await supabase.from('articles').update(payload).eq('id', editing).select().single()
      : await supabase.from('articles').insert(payload).select().single()
    if (result.error) setNotice(result.error.message)
    else {
      setArticles((current) => editing ? current.map((a) => a.id === editing ? result.data : a) : [result.data, ...current])
      setEditing(result.data.id)
      setForm({ ...result.data, body: Array.isArray(result.data.body) ? result.data.body : [], tags: (result.data.tags || []).join(', ') })
      if (shouldNotify) {
        const { error: notificationError } = await supabase.functions.invoke('push-notify', {
          body: { article: { title: result.data.title, excerpt: result.data.excerpt, slug: result.data.slug } },
        })
        setNotice(notificationError
          ? 'Το άρθρο δημοσιεύτηκε, αλλά η αποστολή ειδοποιήσεων απέτυχε: ' + notificationError.message
          : 'Το άρθρο δημοσιεύτηκε και οι ειδοποιήσεις στάλθηκαν.')
      } else {
        setNotice(status === 'published' ? 'Το άρθρο αποθηκεύτηκε επιτυχώς.' : 'Το πρόχειρο αποθηκεύτηκε επιτυχώς.')
      }
    }
    setBusy(false)
  }

  const deleteArticle = async (article) => {
    if (!window.confirm(`Delete “${article.title}”? This cannot be undone.`)) return
    const { error } = await supabase.from('articles').delete().eq('id', article.id)
    if (error) setNotice(error.message)
    else { setArticles((current) => current.filter((a) => a.id !== article.id)); if (editing === article.id) startNew(); setNotice('Το άρθρο διαγράφηκε.') }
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
    <aside className="admin-sidebar"><a className="admin-brand" href="/" aria-label="MOSWEB.gr"><img src="/mosweb-logo.png" alt="MOSWEB.gr" /></a><p className="admin-eyebrow">PUBLICATION</p><a className={`admin-nav ${activeView === 'articles' ? 'active' : ''}`} href="/admin">▤ &nbsp; Άρθρα</a><a className={`admin-nav ${activeView === 'published' ? 'active' : ''}`} href="/admin?view=published">◉ &nbsp; Δημοσιεύσεις</a><button className="admin-nav" onClick={saveCategory}>＋ &nbsp; Add category</button><a className="admin-nav" href="/" target="_blank" rel="noreferrer">↗ &nbsp; View website</a><div className="admin-sidebar-bottom"><span>Signed in as</span><strong>{session.user.email}</strong><button onClick={signOut}>Sign out ↗</button></div></aside>
    <main className="admin-main">
      <header className="admin-topbar"><div><p className="admin-eyebrow">MOSWEB / ADMINISTRATION</p><h1>{activeView === 'published' ? 'Δημοσιεύσεις' : 'Κέντρο περιεχομένου'}</h1></div><button className="admin-primary compact" onClick={startNew}>＋ Νέο άρθρο</button></header>
      {notice && <p className="admin-notice">{notice}</p>}
      <section className="admin-stats"><div><span>Σύνολο άρθρων</span><strong>{counts.all}</strong></div><div><span>Δημοσιευμένα</span><strong>{counts.published}</strong></div><div><span>Πρόχειρα</span><strong>{counts.draft}</strong></div><div><span>Κατηγορίες</span><strong>{categories.length}</strong></div></section>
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
          <div className="wide"><div className="mw-editor-heading"><label>Περιεχόμενο άρθρου</label><span>{articleWordCount} λέξεις · {estimatedReadingMinutes} λεπτά ανάγνωσης</span></div><ArticleBlockEditor blocks={form.body} onChange={(body) => setForm((current) => ({ ...current, body, reading_time: `${Math.max(1, Math.ceil(body.map((block) => block.content || '').join(' ').trim().split(/\s+/).filter(Boolean).length / 200))} MIN READ` }))} onUploadImage={uploadInlineImage} /></div>
          <label>URL πηγής<input type="url" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} placeholder="https://" /></label>
          <label>Τίτλος πηγής<input value={form.source_label} onChange={(e) => setForm({ ...form, source_label: e.target.value })} placeholder="Source name" /></label>
          <label className="wide">Κεντρική εικόνα<div className="admin-upload"><input type="file" accept="image/*" onChange={(e) => uploadCover(e.target.files?.[0])} /><span>Maximum 5 MB. JPG, PNG, WebP.</span></div>{form.cover_image_url && <a href={form.cover_image_url} target="_blank" rel="noreferrer">Preview uploaded image ↗</a>}</label>
          <div className="admin-form-actions"><button type="button" className="admin-secondary" disabled={busy} onClick={(e) => saveArticle(e, 'draft')}>Αποθήκευση ως πρόχειρο</button><button type="button" className="admin-primary" disabled={busy} onClick={(e) => saveArticle(e, 'published')}>{busy ? 'Saving…' : 'Δημοσίευση άρθρου'} <span>↗</span></button></div>
        </form>
      </section>}
      <section className="admin-article-list"><div className="admin-section-title"><div><p className="admin-eyebrow">{activeView === 'published' ? 'LIVE ΣΤΟ MOSWEB' : 'ΤΟ ΠΕΡΙΕΧΟΜΕΝΟ ΣΑΣ'}</p><h2>{activeView === 'published' ? 'Δημοσιευμένα άρθρα.' : 'Όλα τα άρθρα.'}</h2></div>{activeView === 'articles' && <div className="admin-filters">{['all','published','draft'].map((v) => <button key={v} className={filter === v ? 'selected' : ''} onClick={() => setFilter(v)}>{v === 'all' ? 'Όλα' : v === 'published' ? 'Δημοσιευμένα' : 'Πρόχειρα'}</button>)}</div>}</div>
        {visibleArticles.length === 0 ? <p className="admin-empty">No articles here yet. Create your first story above.</p> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Άρθρο</th><th>Κατηγορία</th><th>Κατάσταση</th><th>Ενημερώθηκε</th><th /></tr></thead><tbody>{visibleArticles.map((article) => <tr key={article.id}><td><strong>{article.title}</strong><small>/{article.slug}</small></td><td>{article.category}</td><td><span className={`admin-status ${article.status}`}>{article.status}</span></td><td>{new Date(article.updated_at).toLocaleDateString()}</td><td className="admin-row-actions"><button onClick={() => startEdit(article)}>Επεξεργασία</button><button onClick={() => deleteArticle(article)}>Διαγραφή</button></td></tr>)}</tbody></table></div>}
      </section>
    </main>
  </div>
}
