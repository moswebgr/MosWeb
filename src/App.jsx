import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import LoadingScreen from './LoadingScreen.jsx'
import { supabase } from './lib/supabase.js'
import { articleUrl } from './article-url.js'
import { getRelatedArticles } from './article-related.js'
import './App.css'
import WorkPage from './WorkPage.jsx'

const Admin = lazy(() => import('./Admin.jsx'))

let siteCacheConfigPromise = null


function readCachedArticles() {
  try {
    const cached = JSON.parse(window.localStorage.getItem('mosweb:data:articles') || 'null')
    // Keep a recent versioned snapshot available for instant first paint.
    // The live article query below revalidates it in the background, so a short
    // network/cache TTL must not force readers to wait for Supabase on every visit.
    const cacheAge = Date.now() - Number(cached?.savedAt || 0)
    if (Number.isFinite(Number(cached?.version)) && Number.isFinite(cacheAge) && cacheAge >= 0 && cacheAge < 24 * 60 * 60 * 1000 && Array.isArray(cached.data)) {
      return cached.data.map((article) => ({
        ...article,
        category: ['Android & iPhone', 'Android & Iphone', 'Android & iPhone '].includes(article.category) ? 'Smartphones' : article.category,
        type: article.article_type,
        read: article.reading_time,
        sourceLabel: article.source_label,
      }))
    }
  } catch { /* Ignore unavailable or malformed browser cache. */ }
  return []
}

async function fetchSiteDataWithCache(cacheName, ttlField, query) {
  if (!siteCacheConfigPromise) {
    siteCacheConfigPromise = supabase.from('site_settings')
      .select('cache_enabled, articles_cache_ttl, magazines_cache_ttl, cache_version')
      .eq('id', 'global').maybeSingle()
      .then(({ data, error }) => error ? null : data)
      .catch(() => null)
  }
  const cacheConfig = await siteCacheConfigPromise
  const ttlSeconds = Number(cacheConfig?.[ttlField] || 0)
  const cacheEnabled = Boolean(cacheConfig?.cache_enabled) && ttlSeconds > 0
  const cacheKey = cacheConfig ? `mosweb:data:${cacheName}` : null
  if (cacheEnabled && cacheKey) {
    try {
      const cached = JSON.parse(window.localStorage.getItem(cacheKey) || 'null')
      if (cached?.version === Number(cacheConfig.cache_version) && cached?.savedAt && Date.now() - cached.savedAt < ttlSeconds * 1000 && Array.isArray(cached.data)) {
        return { data: cached.data, error: null, fromCache: true }
      }
    } catch { /* Ignore malformed or unavailable browser cache. */ }
  }
  const result = await query()
  if (!result.error && Array.isArray(result.data) && cacheEnabled && cacheKey) {
    try { window.localStorage.setItem(cacheKey, JSON.stringify({ version: Number(cacheConfig.cache_version), savedAt: Date.now(), data: result.data })) } catch { /* Storage quota/private mode: continue without cache. */ }
  }
  return result
}



// Google AdSense Privacy & Messaging is the single consent manager for this site.

function Arrow() {
  return <span aria-hidden="true" className="arrow">↗</span>
}

function openCookieSettings(event) {
  event.preventDefault()
  if (typeof window.__tcfapi === 'function') {
    window.__tcfapi('displayConsentUi', 2, () => {})
    return
  }
  window.location.assign('/?page=privacy#cookies')
}

function ShareIcon({ name }) {
  const common = { viewBox: '0 0 24 24', 'aria-hidden': true, focusable: 'false' }
  const marks = {
    Facebook: <path fill="currentColor" d="M13.5 21v-8h2.7l.4-3.1h-3.1V8c0-.9.3-1.5 1.6-1.5h1.7V3.7c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2H7.3V13h2.8v8z" />,
    X: <path fill="currentColor" d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.6 5.5 22H2.4l7.3-8.4L1.9 2h6.5l4.5 6.8zm-1.1 18h1.7L7.4 3.9H5.6z" />,
    WhatsApp: <><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2"/><path d="m7.8 18 1-3M9 8.5c.8 3.3 2.2 4.7 5.5 5.5l1.2-1.5 2 .9c-.2 2-1.5 2.8-3.2 2.4-4.4-1.1-7.1-3.8-8.2-8.2-.4-1.7.4-3 2.4-3.2l.9 2z" fill="currentColor"/></>,
    Telegram: <path fill="currentColor" d="m22 3-3.3 18c-.2 1.3-1 1.6-2 .9l-5.5-4.1-2.7 2.6c-.3.3-.5.5-1 .5l.4-5.6L18.1 6c.4-.4-.1-.6-.6-.2L5.1 13.7l-5.4-1.7c-1.2-.4-1.2-1.2.3-1.8L20.9 2c1-.4 1.9.2 1.1 1" />,
    LinkedIn: <><rect x="2" y="2" width="20" height="20" rx="2" fill="currentColor"/><text x="12" y="17" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#fff">in</text></>,
    Reddit: <><circle cx="12" cy="13" r="8" fill="currentColor"/><circle cx="9" cy="12" r="1" fill="#fff"/><circle cx="15" cy="12" r="1" fill="#fff"/><path d="M9 16q3 2 6 0" fill="none" stroke="#fff" strokeWidth="1.3" strokeLinecap="round"/><path d="m12 5 1-3 3 1" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><circle cx="17" cy="3" r="1.5" fill="currentColor"/></>,
    Pinterest: <><circle cx="12" cy="12" r="10" fill="currentColor"/><text x="12" y="18" textAnchor="middle" fontSize="17" fontWeight="bold" fill="#fff">P</text></>,
    Threads: <path d="M18.2 8.4c-.7-3-2.8-4.7-6.1-4.7-4.4 0-7.1 3.1-7.1 8.3 0 5.1 2.6 8.3 7 8.3 3.6 0 6-2 6-5.1 0-2.7-1.8-4.3-4.7-4.3-2.2 0-3.6 1.1-3.6 2.8 0 1.5 1.2 2.5 2.8 2.5 2.5 0 4-2 4-5.2 0-1.1-.1-2-.3-2.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>,
    Bluesky: <path fill="currentColor" d="M5.1 3.2C7.8 5.2 10.7 9.3 12 11.5c1.3-2.2 4.2-6.3 6.9-8.3 2-1.5 5.1-2.7 5.1 1 0 .7-.4 5.8-.7 6.7-.9 3.1-4.1 3.9-7 3.4 5.1.9 6.4 3.8 3.6 6.7-5.3 5.4-7.1-1.3-7.7-3.4-.1-.4-.2-.6-.2-.4-.1-.2-.2 0-.2.4-.6 2.1-2.4 8.8-7.7 3.4-2.8-2.9-1.5-5.8 3.6-6.7-2.9.5-6.1-.3-7-3.4C.4 10 .1 4.9 0 4.2c0-3.7 3.1-2.5 5.1-1" />,
    'E-mail': <><rect x="3" y="5" width="18" height="14" rx="1" fill="none" stroke="currentColor" strokeWidth="1.8"/><path d="m3 6 9 7 9-7" fill="none" stroke="currentColor" strokeWidth="1.8"/></>,
    SHARE: <><circle cx="18" cy="5" r="3" fill="none" stroke="currentColor" strokeWidth="1.8"/><circle cx="6" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.8"/><circle cx="18" cy="19" r="3" fill="none" stroke="currentColor" strokeWidth="1.8"/><path d="m8.7 10.7 6.6-4.4M8.7 13.3l6.6 4.4" fill="none" stroke="currentColor" strokeWidth="1.8"/></>,
    COPY: <><rect x="8" y="8" width="12" height="13" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3" fill="none" stroke="currentColor" strokeWidth="1.8"/></>
  }
  return <svg {...common}>{marks[name] || marks.COPY}</svg>
}

function ArticleShare({ article }) {
  const [copied, setCopied] = useState(false)
  const url = 'https://www.mosweb.gr' + articleUrl(article)
  const shareText = article.title + ' — MOSWEB.gr'
  const encodedUrl = encodeURIComponent(url)
  const encodedText = encodeURIComponent(shareText)
  const links = [
    { name: 'Facebook', href: 'https://www.facebook.com/sharer/sharer.php?u=' + encodedUrl },
    { name: 'X', href: 'https://twitter.com/intent/tweet?url=' + encodedUrl + '&text=' + encodedText },
    { name: 'WhatsApp', href: 'https://wa.me/?text=' + encodeURIComponent(shareText + ' ' + url) },
    { name: 'Telegram', href: 'https://t.me/share/url?url=' + encodedUrl + '&text=' + encodedText },
    { name: 'LinkedIn', href: 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodedUrl },
    { name: 'Reddit', href: 'https://www.reddit.com/submit?url=' + encodedUrl + '&title=' + encodedText },
    { name: 'Pinterest', href: 'https://pinterest.com/pin/create/button/?url=' + encodedUrl + '&description=' + encodedText },
    { name: 'Threads', href: 'https://www.threads.net/intent/post?text=' + encodeURIComponent(shareText + ' ' + url) },
    { name: 'Bluesky', href: 'https://bsky.app/intent/compose?text=' + encodeURIComponent(shareText + ' ' + url) },
    { name: 'E-mail', href: 'mailto:?subject=' + encodedText + '&body=' + encodeURIComponent(shareText + '\n' + url) },
  ]
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      window.prompt('Αντιγράψτε τον σύνδεσμο του άρθρου:', url)
    }
  }
  const nativeShare = () => {
    if (navigator.share) navigator.share({ title: article.title, text: shareText, url }).catch(() => {})
    else copyLink()
  }
  return <div className="article-share" aria-label="Κοινοποίηση άρθρου">
    <div className="article-share-heading"><strong>ΜΟΙΡΑΣΤΕΙΤΕ ΤΟ ΑΡΘΡΟ</strong><span>SHARE THIS STORY</span></div>
    <div className="article-share-actions">
      <button className="article-share-native" type="button" onClick={nativeShare}><ShareIcon name="SHARE" /><span>ΚΟΙΝΟΠΟΙΗΣΗ</span></button>
      {links.map((link) => <a key={link.name} href={link.href} target="_blank" rel="noopener noreferrer"><ShareIcon name={link.name} /><span>{link.name}</span></a>)}
      <button type="button" onClick={copyLink}><ShareIcon name="COPY" /><span>{copied ? 'ΑΝΤΙΓΡΑΦΗΚΕ' : 'ΑΝΤΙΓΡΑΦΗ LINK'}</span></button>
    </div>
  </div>
}
const cryptoSymbols = ['BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'XRPUSDT', 'SOLUSDT', 'ADAUSDT']

function CryptoTicker() {
  const [prices, setPrices] = useState([])
  const [updatedAt, setUpdatedAt] = useState(null)
  const [unavailable, setUnavailable] = useState(false)

  useEffect(() => {
    let active = true
    const loadPrices = async () => {
      try {
        const response = await fetch('https://data-api.binance.vision/api/v3/ticker/24hr?symbols=' + encodeURIComponent(JSON.stringify(cryptoSymbols)))
        if (!response.ok) throw new Error('Market data unavailable')
        const data = await response.json()
        if (!active || !Array.isArray(data)) return
        setPrices(data.map((coin) => ({
          symbol: coin.symbol.replace('USDT', ''),
          price: Number(coin.lastPrice),
          change: Number(coin.priceChangePercent),
        })).filter((coin) => Number.isFinite(coin.price)))
        setUpdatedAt(new Date())
        setUnavailable(false)
      } catch {
        if (active) setUnavailable(true)
      }
    }
    loadPrices()
    const timer = window.setInterval(loadPrices, 30000)
    return () => { active = false; window.clearInterval(timer) }
  }, [])

  const formatPrice = (value) => value >= 1000
    ? value.toLocaleString('en-US', { maximumFractionDigits: 2 })
    : value >= 1
      ? value.toLocaleString('en-US', { maximumFractionDigits: 4 })
      : value.toLocaleString('en-US', { maximumFractionDigits: 6 })

  const items = prices.length ? [...prices, ...prices] : []

  return (
    <section className="crypto-ticker" aria-label="Ζωντανές τιμές κρυπτονομισμάτων">
      <div className="crypto-ticker-heading">
        <span className="crypto-live-dot" />
        <strong>CRYPTO LIVE</strong>
        <span className="crypto-ticker-currency">USDT</span>
      </div>
      <div className="crypto-ticker-window">
        {items.length > 0 ? <div className="crypto-ticker-track">
          {items.map((coin, index) => <div className="crypto-ticker-item" key={coin.symbol + '-' + index}>
            <img
              className="crypto-coin-icon"
              src={'https://assets.coincap.io/assets/icons/' + coin.symbol.toLowerCase() + '@2x.png'}
              alt=""
              loading="lazy"
              onError={(event) => { event.currentTarget.style.display = 'none' }}
            />
            <strong>{coin.symbol}</strong>
            <span>{formatPrice(coin.price)}</span>
            <span className={coin.change >= 0 ? 'crypto-change positive' : 'crypto-change negative'}>{coin.change >= 0 ? '+' : ''}{coin.change.toFixed(2)}%</span>
          </div>)}
        </div> : <span className="crypto-ticker-message">{unavailable ? 'Οι τιμές δεν είναι προσωρινά διαθέσιμες' : 'Φόρτωση ζωντανών τιμών…'}</span>}
      </div>
      <div className="crypto-ticker-meta">{updatedAt ? 'Ενημέρωση ' + updatedAt.toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit' }) : 'BINANCE MARKET DATA'}</div>
    </section>
  )
}

function NewsTicker({ articles = [] }) {
  const latest = articles
    .filter((article) => article?.title && article?.slug)
    .sort((a, b) => new Date(b.published_at || b.created_at || 0) - new Date(a.published_at || a.created_at || 0))
    .slice(0, 10)
  const items = latest.length > 1 ? [...latest, ...latest] : latest

  return (
    <section className="news-ticker" aria-label="Ροή τελευταίων ειδήσεων">
      <div className="news-ticker-heading">
        <span className="news-live-dot" />
        <strong>ΡΟΗ ΕΙΔΗΣΕΩΝ</strong>
        <span className="news-ticker-label">ΤΕΛΕΥΤΑΙΑ ΑΡΘΡΑ</span>
      </div>
      <div className="news-ticker-window">
        {items.length > 0 ? <div className="news-ticker-track">
          {items.map((article, index) => (
            <a className="news-ticker-item" href={articleUrl(article)} key={article.slug + '-' + index}>
              <span className="news-ticker-category">{article.category || 'MOSWEB'}</span>
              <strong>{article.title}</strong>
              <span className="news-ticker-arrow" aria-hidden="true">↗</span>
            </a>
          ))}
        </div> : <span className="news-ticker-message">Φόρτωση τελευταίων άρθρων…</span>}
      </div>
      <a className="news-ticker-all" href="/?page=news">ΟΛΑ ΤΑ ΑΡΘΡΑ <span aria-hidden="true">↗</span></a>
    </section>
  )
}


function NewsFeedSidebar({ articles = [] }) {
  const latest = articles
    .filter((article) => article?.title && article?.slug)
    .slice(0, 8)

  return (
    <aside className="home-news-feed" aria-label="Ροή ειδήσεων MOSWEB">
      <div className="home-news-feed-heading">
        <div className="home-news-feed-title">
          <span className="news-live-dot" />
          <h3>Ροή ειδήσεων</h3>
        </div>
        <span className="home-news-feed-live">LIVE</span>
      </div>
      <div className="home-news-feed-list">
        {latest.map((article) => {
          const publishedAt = article.published_at || article.created_at
          const timestamp = publishedAt ? new Date(publishedAt) : null
          const timeLabel = timestamp && !Number.isNaN(timestamp.getTime())
            ? timestamp.toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Athens' })
            : ''
          return (
            <a className="home-news-feed-item" href={articleUrl(article)} key={article.slug}>
              <time className="home-news-feed-time" dateTime={publishedAt || undefined}>{timeLabel || 'MOSWEB'}</time>
              <strong>{article.title}</strong>
              {article.category && <span className="home-news-feed-category">{article.category}</span>}
            </a>
          )
        })}
        {latest.length === 0 && <p className="home-news-feed-empty">Οι τελευταίες ειδήσεις θα εμφανιστούν εδώ.</p>}
      </div>
      <a className="home-news-feed-more" href="/?page=news">ΟΛΕΣ ΟΙ ΕΙΔΗΣΕΙΣ <Arrow /></a>
    </aside>
  )
}





const weatherDescriptions = {
  0: ['Αίθριος καιρός', '☀️'], 1: ['Κυρίως αίθριος', '🌤️'], 2: ['Μερική συννεφιά', '⛅'], 3: ['Συννεφιά', '☁️'],
  45: ['Ομίχλη', '🌫️'], 48: ['Παγωμένη ομίχλη', '🌫️'],
  51: ['Ασθενές ψιλόβροχο', '🌦️'], 53: ['Ψιλόβροχο', '🌦️'], 55: ['Έντονο ψιλόβροχο', '🌧️'],
  56: ['Παγωμένο ψιλόβροχο', '🌧️'], 57: ['Έντονο παγωμένο ψιλόβροχο', '🌧️'],
  61: ['Ασθενής βροχή', '🌧️'], 63: ['Βροχή', '🌧️'], 65: ['Ισχυρή βροχή', '🌧️'],
  66: ['Παγωμένη βροχή', '🌧️'], 67: ['Ισχυρή παγωμένη βροχή', '🌧️'],
  71: ['Ασθενής χιονόπτωση', '🌨️'], 73: ['Χιονόπτωση', '🌨️'], 75: ['Ισχυρή χιονόπτωση', '❄️'], 77: ['Κόκκοι χιονιού', '🌨️'],
  80: ['Ασθενείς μπόρες', '🌦️'], 81: ['Μπόρες', '🌧️'], 82: ['Ισχυρές μπόρες', '⛈️'],
  85: ['Ασθενείς χιονομπόρες', '🌨️'], 86: ['Ισχυρές χιονομπόρες', '❄️'],
  95: ['Καταιγίδα', '⛈️'], 96: ['Καταιγίδα με χαλάζι', '⛈️'], 99: ['Ισχυρή καταιγίδα με χαλάζι', '⛈️'],
}
const weatherCities = [
  { id: 'athens', name: 'Αθήνα', latitude: 37.9838, longitude: 23.7275 },
  { id: 'thessaloniki', name: 'Θεσσαλονίκη', latitude: 40.6401, longitude: 22.9444 },
]

function WeatherLive() {
  const [weather, setWeather] = useState({})
  const [loading, setLoading] = useState(true)
  const [updatedAt, setUpdatedAt] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true
    const loadWeather = async () => {
      setLoading(true)
      const results = await Promise.all(weatherCities.map(async (city) => {
        try {
          const query = new URLSearchParams({
            latitude: String(city.latitude),
            longitude: String(city.longitude),
            current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m',
            daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max',
            timezone: 'Europe/Athens',
            forecast_days: '1',
          })
          const response = await fetch('https://api.open-meteo.com/v1/forecast?' + query.toString())
          if (!response.ok) throw new Error('Weather service unavailable')
          const data = await response.json()
          return { id: city.id, data }
        } catch {
          return { id: city.id, error: true }
        }
      }))
      if (!active) return
      setWeather(Object.fromEntries(results.map((result) => [result.id, result])))
      setUpdatedAt(new Date())
      setLoading(false)
    }

    loadWeather()
    const timer = window.setInterval(loadWeather, 10 * 60 * 1000)
    return () => { active = false; window.clearInterval(timer) }
  }, [refreshKey])

  const windDirection = (degrees) => {
    if (!Number.isFinite(Number(degrees))) return '—'
    return ['Β', 'ΒΑ', 'Α', 'ΝΑ', 'Ν', 'ΝΔ', 'Δ', 'ΒΔ'][Math.round(Number(degrees) / 45) % 8]
  }

  return (
    <section className="weather-live section-wrap" aria-label="Ζωντανός καιρός σε Αθήνα και Θεσσαλονίκη">
      <div className="weather-live-heading">
        <div>
          <div className="section-label"><span>LIVE</span> / ΚΑΙΡΟΣ ΣΤΗΝ ΕΛΛΑΔΑ</div>
          <h2>Ο καιρός <span>τώρα.</span></h2>
          <p>Τρέχουσες συνθήκες σε Αθήνα και Θεσσαλονίκη, με αυτόματη ανανέωση.</p>
        </div>
        <button className="weather-refresh" type="button" onClick={() => setRefreshKey((key) => key + 1)} disabled={loading}>
          <span aria-hidden="true">↻</span> {loading ? 'ΕΝΗΜΕΡΩΣΗ…' : 'ΑΝΑΝΕΩΣΗ'}
        </button>
      </div>
      <div className="weather-city-grid">
        {weatherCities.map((city) => {
          const result = weather[city.id]
          const current = result?.data?.current
          const daily = result?.data?.daily
          const description = current ? (weatherDescriptions[current.weather_code] || ['Μεταβλητός καιρός', '🌤️']) : null
          return (
            <article className="weather-city-card" key={city.id}>
              <div className="weather-city-top">
                <div><span className="weather-city-kicker">ΕΛΛΑΔΑ</span><h3>{city.name}</h3></div>
                {current && <span className="weather-condition-icon" role="img" aria-label={description[0]}>{current.is_day ? description[1] : (current.weather_code === 0 ? '🌙' : description[1])}</span>}
              </div>
              {current ? <>
                <div className="weather-current">
                  <strong>{Math.round(current.temperature_2m)}°</strong>
                  <div><span>{description[0]}</span><small>Αίσθηση {Math.round(current.apparent_temperature)}°</small></div>
                </div>
                <div className="weather-high-low">
                  <span>Μέγιστη <strong>{Math.round(daily?.temperature_2m_max?.[0] ?? current.temperature_2m)}°</strong></span>
                  <span>Ελάχιστη <strong>{Math.round(daily?.temperature_2m_min?.[0] ?? current.temperature_2m)}°</strong></span>
                </div>
                <div className="weather-city-details">
                  <div><span>ΥΓΡΑΣΙΑ</span><strong>{Math.round(current.relative_humidity_2m)}%</strong></div>
                  <div><span>ΑΝΕΜΟΣ</span><strong>{Math.round(current.wind_speed_10m)} km/h {windDirection(current.wind_direction_10m)}</strong></div>
                  <div><span>ΠΙΘΑΝΟΤΗΤΑ ΒΡΟΧΗΣ</span><strong>{Math.round(daily?.precipitation_probability_max?.[0] ?? 0)}%</strong></div>
                </div>
              </> : <p className="weather-city-message">{loading ? 'Φόρτωση καιρικών δεδομένων…' : result?.error ? 'Τα δεδομένα δεν είναι προσωρινά διαθέσιμα.' : 'Αναμονή δεδομένων…'}</p>}
            </article>
          )
        })}
      </div>
      <div className="weather-live-footer">
        <span>{updatedAt ? 'Τελευταία ενημέρωση ' + updatedAt.toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit' }) : 'LIVE WEATHER DATA'}</span>
        <span>Αυτόματη ανανέωση ανά 10 λεπτά · Πηγή: Open-Meteo</span>
      </div>
    </section>
  )
}

const footballLeagues = [
  { id: 'gre.1', name: 'Super League Ελλάδας' },
]

function FootballLive() {
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [unavailable, setUnavailable] = useState(false)
  const [updatedAt, setUpdatedAt] = useState(null)

  useEffect(() => {
    let active = true
    const loadMatches = async () => {
      try {
        const results = await Promise.all(footballLeagues.map(async (league) => {
          const response = await fetch('https://site.api.espn.com/apis/site/v2/sports/soccer/' + league.id + '/scoreboard')
          if (!response.ok) throw new Error('Scoreboard unavailable')
          const data = await response.json()
          return (data.events || []).map((event) => ({ ...event, leagueName: league.name }))
        }))
        if (!active) return
        setMatches(results.flat().sort((a, b) => {
          const aLive = a.status?.type?.state === 'in'
          const bLive = b.status?.type?.state === 'in'
          return Number(bLive) - Number(aLive) || new Date(a.date) - new Date(b.date)
        }))
        setUnavailable(false)
        setUpdatedAt(new Date())
      } catch {
        if (active) setUnavailable(true)
      } finally {
        if (active) setLoading(false)
      }
    }
    loadMatches()
    const timer = window.setInterval(loadMatches, 60000)
    return () => { active = false; window.clearInterval(timer) }
  }, [])

  const formatKickoff = (date) => new Date(date).toLocaleString('el-GR', {
    day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
  })

  return (
    <section className="football-live" aria-label="Ζωντανοί αγώνες ποδοσφαίρου">
      <div className="football-live-top">
        <div>
          <div className="section-label"><span>LIVE</span> / ΠΟΔΟΣΦΑΙΡΟ</div>
          <h2>Αγώνες <span>σε εξέλιξη.</span></h2>
          <p>Μόνο αγώνες ελληνικών ομάδων από τη Super League Ελλάδας.</p>
        </div>
        <div className="football-live-status"><span className="football-live-dot" /> LIVE SCORES</div>
      </div>
      {loading ? <p className="football-live-empty">Φόρτωση αγώνων…</p> : unavailable ? (
        <p className="football-live-empty">Τα αποτελέσματα δεν είναι προσωρινά διαθέσιμα. Δοκιμάστε ξανά σε λίγο.</p>
      ) : matches.length ? (
        <div className="football-match-list">
          {matches.map((match) => {
            const competition = match.competitions?.[0]
            const competitors = competition?.competitors || []
            const home = competitors.find((team) => team.homeAway === 'home') || competitors[0]
            const away = competitors.find((team) => team.homeAway === 'away') || competitors[1]
            const state = match.status?.type?.state
            const isLive = state === 'in'
            const isComplete = state === 'post'
            return (
              <article className="football-match" key={match.id}>
                <div className="football-match-league">{match.leagueName}</div>
                <div className="football-match-teams">
                  <div className="football-team">
                    {home?.team?.logo && <img src={home.team.logo} alt="" loading="lazy" />}
                    <strong>{home?.team?.shortDisplayName || home?.team?.displayName || 'Γηπεδούχος'}</strong>
                  </div>
                  <div className="football-match-score">
                    <strong>{home?.score ?? '–'} : {away?.score ?? '–'}</strong>
                    <span className={isLive ? 'is-live' : ''}>{isLive ? (match.status?.displayClock || match.status?.type?.shortDetail || 'LIVE') : isComplete ? 'ΤΕΛΟΣ' : formatKickoff(match.date)}</span>
                  </div>
                  <div className="football-team away">
                    <strong>{away?.team?.shortDisplayName || away?.team?.displayName || 'Φιλοξενούμενος'}</strong>
                    {away?.team?.logo && <img src={away.team.logo} alt="" loading="lazy" />}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      ) : <p className="football-live-empty">Δεν υπάρχουν προγραμματισμένοι ή ζωντανοί αγώνες αυτή τη στιγμή.</p>}
      <div className="football-live-footer">
        <span>{updatedAt ? 'Τελευταία ενημέρωση ' + updatedAt.toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit' }) : 'ESPN SCOREBOARD'}</span>
        <span>Αυτόματη ανανέωση ανά 60″</span>
      </div>
    </section>
  )
}


function FrontPages() {
  const [refreshKey, setRefreshKey] = useState(0)
  const [updatedAt, setUpdatedAt] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRefreshKey((key) => key + 1)
      setUpdatedAt(new Date())
    }, 10 * 60 * 1000)
    return () => window.clearInterval(timer)
  }, [])

  const refreshFrontPages = () => {
    setRefreshKey((key) => key + 1)
    setUpdatedAt(new Date())
  }

  return (
    <section className="frontpages-section section-wrap" aria-label="Πρωτοσέλιδα ελληνικών εφημερίδων">
      <div className="frontpages-heading">
        <div className="frontpages-heading-copy">
          <div className="section-label"><span>ΣΗΜΕΡΑ</span> / ΕΛΛΗΝΙΚΟΣ ΤΥΠΟΣ</div>
          <h2>Ο Τύπος <span>στο επίκεντρο.</span></h2>
          <p>Μια γρήγορη ματιά στα πρωτοσέλιδα που διαμορφώνουν την επικαιρότητα.</p>
        </div>
        <div className="frontpages-tools">
          <span className="frontpages-live"><i /> ΖΩΝΤΑΝΗ ΡΟΗ</span>
          <button type="button" className="frontpages-refresh" onClick={refreshFrontPages} aria-label="Ανανέωση πρωτοσέλιδων">
            <span aria-hidden="true">↻</span> ΑΝΑΝΕΩΣΗ
          </button>
        </div>
      </div>
      <div className="frontpages-panel">
        <div className="frontpages-panel-top">
          <div><span className="frontpages-panel-kicker">ΤΑ ΠΡΩΤΟΣΕΛΙΔΑ</span><strong>Η σημερινή εικόνα των εφημερίδων</strong></div>
          <span className="frontpages-date">{updatedAt.toLocaleDateString('el-GR', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
        </div>
        <div className="frontpages-frame">
          <iframe
            key={refreshKey}
            src="https://www.frontpages.gr/f/0/7"
            title="Πρωτοσέλιδα ελληνικών εφημερίδων από το Frontpages.gr"
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
        <div className="frontpages-panel-bottom">
          <span>Τελευταία ανανέωση: {updatedAt.toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit' })} · Αυτόματη ενημέρωση ανά 10 λεπτά</span>
          <a href="https://www.frontpages.gr/" target="_blank" rel="noopener noreferrer">ΠΕΡΙΣΣΟΤΕΡΑ ΠΡΩΤΟΣΕΛΙΔΑ <Arrow /></a>
        </div>
      </div>
    </section>
  )
}

const articles = []


function ArticlePublishedDate({ article }) {
  const date = article?.published_at || article?.created_at
  if (!date) return null
  return <time className="article-card-date" dateTime={date}>{new Date(date).toLocaleDateString('el-GR', {
    day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Europe/Athens',
  })}</time>
}

function ArticleBody({ blocks = [] }) {
  return blocks.map((block, index) => {
    if (typeof block === 'string') return <p key={index}>{block}</p>
    if (!block) return null
    if (block.type === 'heading') return <h2 key={block.id || index}>{block.content}</h2>
    if (block.type === 'subheading') return <h3 key={block.id || index}>{block.content}</h3>
    if (block.type === 'quote') return <blockquote key={block.id || index}>{block.content}</blockquote>
    if (block.type === 'list') return <ul key={block.id || index}>{(block.content || '').split('\n').filter(Boolean).map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}</ul>
    if (block.type === 'image') return block.url ? <figure key={block.id || index}><img src={block.url} alt={block.alt || ''} loading="lazy" />{block.caption && <figcaption>{block.caption}</figcaption>}</figure> : null
    if (block.type === 'separator') return <hr key={block.id || index} />
    return block.content ? <p key={block.id || index}>{block.content}</p> : null
  })
}

const topics = ['Λειτουργικά Συστήματα', 'Υλικό Υπολογιστών', 'Λογισμικό', 'Smartphones', 'Internet & Δίκτυα', 'Κυβερνο-ασφάλεια', 'AI & Τεχνητή Νοημοσύνη', 'Κρυπτονομίσματα', 'Gaming', 'Επιχειρήσεις', 'Πολιτική']

function App() {
  return window.location.pathname === '/admin'
    ? <Suspense fallback={<div className="admin-loading" role="status">Φόρτωση διαχείρισης…</div>}><Admin /></Suspense>
    : <Site />
}

function Site() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [, setRouteVersion] = useState(0)
  const [articleTransitionLoading, setArticleTransitionLoading] = useState(() => {
    const initialParams = new URLSearchParams(window.location.search)
    return initialParams.get('page') === 'article' ||
      Boolean(initialParams.get('slug')) ||
      /^\/[^/]+\/article\/\d+\/[^/]+\/?$/.test(window.location.pathname)
  })
  const [homeTransitionLoading, setHomeTransitionLoading] = useState(false)
  const [workPageLoading, setWorkPageLoading] = useState(true)

  // Keep article-to-article navigation inside the SPA. This updates the URL and
  // SEO metadata without a document reload (and therefore without a tab spinner).
  useEffect(() => {
    const isArticlePath = (pathname) => /^\/[^/]+\/article\/\d+\/[^/]+\/?$/.test(pathname)

    const handlePopState = () => {
      setRouteVersion((version) => version + 1)
      setArticleTransitionLoading(isArticlePath(window.location.pathname))
      setHomeTransitionLoading(false)
    }

    const handleInternalArticleClick = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return

      let destination
      try {
        destination = new URL(anchor.href, window.location.href)
      } catch {
        return
      }
      if (destination.origin !== window.location.origin) return
      if (destination.href === window.location.href) return

      const isHomeLink = anchor.classList.contains('brand') &&
        destination.pathname === '/' &&
        (!destination.searchParams.has('page') || destination.searchParams.get('page') === 'home')

      if (isHomeLink) {
        event.preventDefault()
        window.history.pushState({}, '', '/?page=home')
        setArticleTransitionLoading(false)
        setHomeTransitionLoading(true)
        setMenuOpen(false)
        setRouteVersion((version) => version + 1)
        window.scrollTo(0, 0)
        return
      }

      if (!isArticlePath(destination.pathname)) return
      event.preventDefault()
      window.history.pushState({}, '', destination.href)
      setHomeTransitionLoading(false)
      setArticleTransitionLoading(true)
      setRouteVersion((version) => version + 1)
      window.scrollTo(0, 0)
    }

    document.addEventListener('click', handleInternalArticleClick)
    window.addEventListener('popstate', handlePopState)
    return () => {
      document.removeEventListener('click', handleInternalArticleClick)
      window.removeEventListener('popstate', handlePopState)
    }
  }, [])

  useEffect(() => {
    if (!homeTransitionLoading) return
    const timer = window.setTimeout(() => setHomeTransitionLoading(false), 450)
    return () => window.clearTimeout(timer)
  }, [homeTransitionLoading, window.location.pathname, window.location.search])

  const [pushState, setPushState] = useState('checking')
  const [pushBusy, setPushBusy] = useState(false)
  const [pushMessage, setPushMessage] = useState('')

  useEffect(() => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      setPushState('unsupported')
      return
    }
    let active = true
    navigator.serviceWorker.register('/sw.js').then(async (registration) => {
      const existing = await registration.pushManager.getSubscription()
      if (active) setPushState(existing ? 'active' : Notification.permission === 'denied' ? 'denied' : 'off')
    }).catch(() => { if (active) setPushState('unsupported') })
    return () => { active = false }
  }, [])

  const enablePushNotifications = async () => {
    if (!supabase || pushBusy) return
    setPushBusy(true)
    setPushMessage('')
    try {
      const permission = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission()
      if (permission !== 'granted') {
        setPushState(permission === 'denied' ? 'denied' : 'off')
        setPushMessage('Χρειάζεται να επιτρέψεις τις ειδοποιήσεις από τις ρυθμίσεις του browser.')
        return
      }
      const registration = await navigator.serviceWorker.ready
      const existing = await registration.pushManager.getSubscription()
      const subscription = existing || await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: Uint8Array.from(atob('BKh1ggABTO7CNPurupXbt7t9s_wVz3LYghgjWEuTJvsiyhmXCt-E-96DyXmaxhN3Gd0tUDrbRwGnmrqxuI8Pfwk'.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil('BKh1ggABTO7CNPurupXbt7t9s_wVz3LYghgjWEuTJvsiyhmXCt-E-96DyXmaxhN3Gd0tUDrbRwGnmrqxuI8Pfwk'.length / 4) * 4, '=')), (c) => c.charCodeAt(0)),
      })
      const { error } = await supabase.functions.invoke('push-subscribe', { body: { subscription: subscription.toJSON() } })
      if (error) throw error
      setPushState('active')
      setPushMessage('Οι ειδοποιήσεις νέων άρθρων ενεργοποιήθηκαν.')
    } catch (error) {
      setPushMessage(error?.message || 'Δεν ήταν δυνατή η ενεργοποίηση. Δοκίμασε ξανά.')
    } finally {
      setPushBusy(false)
    }
  }
  const [searchOpen, setSearchOpen] = useState(false)
  const searchInputRef = useRef(null)
  // Server-rendered HTML already contains the authoritative SEO for the first page load.
  const [publishedArticles, setPublishedArticles] = useState(readCachedArticles)
  const [homeWidgetsReady, setHomeWidgetsReady] = useState(false)
  const [articlesLoading, setArticlesLoading] = useState(() => Boolean(supabase && readCachedArticles().length === 0))
  const [articlesLoadError, setArticlesLoadError] = useState(false)
  const [articlesResolved, setArticlesResolved] = useState(false)
  const [articleResolution, setArticleResolution] = useState({ key: null, status: 'idle' })
  const [articleNavigationArticles, setArticleNavigationArticles] = useState([])
  const siteArticles = [...publishedArticles, ...articles.filter((article) => !publishedArticles.some((published) => published.slug === article.slug))]
  const categorySections = [...new Set([...topics, ...siteArticles.map((article) => article.category).filter(Boolean)])]
    .map((category) => ({ category, articles: siteArticles.filter((article) => article.category === category) }))
    .filter((section) => section.articles.length > 0)
  const [scrollProgress, setScrollProgress] = useState(0)
  const params = new URLSearchParams(window.location.search)
  const articlePathMatch = window.location.pathname.match(/^\/([^/]+)\/article\/(\d+)\/([^/]+)\/?$/)
  const requestedPage = params.get('page')
  const currentPage = (requestedPage === 'work' ? 'works' : requestedPage) || (window.location.pathname.replace(/\/$/, '') === '/work' ? 'works' : articlePathMatch ? 'article' : 'home')

  // Give the Work directory a slightly longer, consistent first-load screen.
  // This is scoped to the Work page and does not change other site loaders.
  useEffect(() => {
    if (currentPage !== 'works') {
      setWorkPageLoading(false)
      return
    }
    setWorkPageLoading(true)
    const timer = window.setTimeout(() => setWorkPageLoading(false), 2200)
    return () => window.clearTimeout(timer)
  }, [currentPage, window.location.pathname, window.location.search])


  // Load the Google AdSense script site-wide so its Privacy & Messaging CMP
  // can manage consent and reopen preferences on every public page.
  // Ad units remain controlled separately; this does not add ad placements.
  useEffect(() => {
    if (document.querySelector('script[data-mosweb-adsense="true"]')) return

    const script = document.createElement('script')
    script.async = true
    script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2523292135756091'
    script.crossOrigin = 'anonymous'
    script.dataset.moswebAdsense = 'true'
    document.head.appendChild(script)
  }, [currentPage])

  if (params.get('page') === 'blog') {
    params.set('page', 'news')
    const query = params.toString()
    window.history.replaceState({}, '', `${window.location.pathname}?${query}${window.location.hash}`)
  }
  const currentSlug = params.get('slug') || (articlePathMatch ? decodeURIComponent(articlePathMatch[3]) : null)
  const selectedArticle = siteArticles.find((article) => article.slug === currentSlug && (!articlePathMatch || Number(article.article_number) === Number(articlePathMatch[2])))
  const relatedArticles = selectedArticle ? getRelatedArticles(selectedArticle, siteArticles) : []
  const selectedCategory = params.get('category')

  // Define the route key before effects reference it in their dependency arrays.
  const articleRouteKey = currentPage === 'article' && currentSlug
    ? `${window.location.pathname}|${currentSlug}`
    : null

  useEffect(() => {
    if (currentPage !== 'article') {
      setArticleTransitionLoading(false)
      return
    }
    const articleIsReady = Boolean(selectedArticle) ||
      (articleResolution.key === articleRouteKey && articleResolution.status === 'found')
    if (!articleIsReady) return

    const timer = window.setTimeout(() => setArticleTransitionLoading(false), 5000)
    return () => window.clearTimeout(timer)
  }, [currentPage, currentSlug, selectedArticle?.id, articleResolution.key, articleResolution.status, articleRouteKey])


  useEffect(() => {
    if (currentPage !== 'article' || !currentSlug || !supabase) {
      setArticleNavigationArticles([])
      return
    }

    let active = true
    supabase.from('articles')
      .select('title, slug, published_at, created_at')
      .eq('status', 'published')
      .then(({ data, error }) => {
        if (!active) return
        if (error) {
          console.warn('MOSWEB article navigation could not be loaded:', error)
          setArticleNavigationArticles([])
          return
        }
        setArticleNavigationArticles(data || [])
      })
      .catch((error) => {
        if (!active) return
        console.warn('MOSWEB article navigation could not be loaded:', error)
        setArticleNavigationArticles([])
      })

    return () => { active = false }
  }, [currentPage, currentSlug])

  const orderedNavigationArticles = [...articleNavigationArticles]
    .sort((a, b) => new Date(b.published_at || b.created_at || 0) - new Date(a.published_at || a.created_at || 0))
  if (selectedArticle && !orderedNavigationArticles.some((article) => article.slug === selectedArticle.slug)) {
    orderedNavigationArticles.push(selectedArticle)
    orderedNavigationArticles.sort((a, b) => new Date(b.published_at || b.created_at || 0) - new Date(a.published_at || a.created_at || 0))
  }
  const currentNavigationIndex = orderedNavigationArticles.findIndex((article) => article.slug === currentSlug)
  const previousArticle = currentNavigationIndex >= 0 ? orderedNavigationArticles[currentNavigationIndex + 1] || null : null
  const nextArticle = currentNavigationIndex > 0 ? orderedNavigationArticles[currentNavigationIndex - 1] || null : null

  // A global article-list request is not proof that this particular URL is missing.
  // Resolve the current article route independently before ever showing a 404.
  useEffect(() => {
    if (currentPage !== 'article' || !currentSlug) return
    if (!supabase) {
      setArticleResolution({ key: articleRouteKey, status: selectedArticle ? 'found' : 'unavailable' })
      return
    }

    let active = true
    // Keep a fresh cached article visible immediately while checking the published record in the background.
    setArticleResolution({ key: articleRouteKey, status: selectedArticle ? 'found' : 'loading' })
    let query = supabase.from('articles')
      .select('*')
      .eq('status', 'published')
      .limit(1)

    if (articlePathMatch) {
      query = query
        .eq('article_number', Number(articlePathMatch[2]))
        .eq('slug', currentSlug)
    } else {
      query = query.eq('slug', currentSlug)
    }

    query.maybeSingle()
      .then(({ data, error }) => {
        if (!active) return
        if (error) {
          console.error('MOSWEB article route lookup failed:', error)
          setArticleResolution({ key: articleRouteKey, status: 'unavailable' })
          return
        }
        if (!data) {
          setArticleResolution({ key: articleRouteKey, status: selectedArticle ? 'found' : 'not-found' })
          return
        }

        const normalizedArticle = {
          ...data,
          category: ['Android & iPhone', 'Android & Iphone', 'Android & iPhone '].includes(data.category) ? 'Smartphones' : data.category,
          type: data.article_type,
          read: data.reading_time,
          sourceLabel: data.source_label,
        }
        setPublishedArticles((previous) => {
          const index = previous.findIndex((article) => article.id === data.id || article.slug === data.slug)
          if (index < 0) return [normalizedArticle, ...previous]
          return previous.map((article, itemIndex) => itemIndex === index ? normalizedArticle : article)
        })
        setArticleResolution({ key: articleRouteKey, status: 'found' })
      })
      .catch((error) => {
        if (!active) return
        console.error('MOSWEB article route lookup failed:', error)
        setArticleResolution({ key: articleRouteKey, status: selectedArticle ? 'found' : 'unavailable' })
      })

    return () => { active = false }
  }, [currentPage, currentSlug, articlePathMatch?.[2], selectedArticle?.id])

  useEffect(() => {
    if (!supabase || window.location.pathname === '/admin' || navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return

    // Do not access sessionStorage or send first-party analytics until the
    // Google-certified CMP exposes a TCF decision allowing device storage.
    // If no CMP/TCF API is available, analytics stays disabled by default.
    const tcfapi = window.__tcfapi
    if (typeof tcfapi !== 'function') return

    let active = true
    let hasRecorded = false
    let listenerId

    const recordPageView = () => {
      if (!active || hasRecorded) return
      hasRecorded = true

      let sessionId
      try {
        sessionId = window.sessionStorage.getItem('mosweb_analytics_session')
        if (!sessionId) {
          sessionId = crypto.randomUUID()
          window.sessionStorage.setItem('mosweb_analytics_session', sessionId)
        }
      } catch { sessionId = crypto.randomUUID() }

      const allowedParams = new URLSearchParams()
      allowedParams.set('page', currentPage)
      if (selectedCategory) allowedParams.set('category', selectedCategory.slice(0, 120))
      if (currentSlug) allowedParams.set('slug', currentSlug.slice(0, 180))
      const pagePath = `${window.location.pathname}?${allowedParams.toString()}`.slice(0, 500)
      let referrerDomain = null
      try { if (document.referrer) referrerDomain = new URL(document.referrer).hostname.slice(0, 255) } catch { /* Ignore malformed referrers. */ }
      const width = window.innerWidth
      const deviceType = width <= 767 ? 'mobile' : width <= 1024 ? 'tablet' : 'desktop'
      supabase.from('site_analytics_pageviews').insert({ session_id: sessionId, page_path: pagePath, referrer_domain: referrerDomain, device_type: deviceType }).then(({ error }) => {
        if (error) console.warn('MOSWEB analytics event was not recorded:', error.message)
      })
    }

    tcfapi('addEventListener', 2, (tcData, success) => {
      if (!active || !success || !tcData) return
      listenerId = tcData.listenerId || listenerId
      const consentGranted = tcData.gdprApplies === false ||
        (tcData.gdprApplies === true && tcData.purpose?.consents?.[1] === true)
      if (consentGranted && ['tcloaded', 'useractioncomplete'].includes(tcData.eventStatus)) {
        recordPageView()
      }
    })

    return () => {
      active = false
      if (listenerId) tcfapi('removeEventListener', 2, () => {}, listenerId)
    }
  }, [currentPage, currentSlug, selectedCategory])
  const currentSearch = params.get('search') || ''
  const isKnownPage = ['home', 'news', 'article', 'topics', 'privacy', 'gdpr', 'terms', 'about', 'contact', 'works'].includes(currentPage)
  const isKnownPath = window.location.pathname === '/' || window.location.pathname.replace(/\/$/, '') === '/work' || Boolean(articlePathMatch)
  const articleConfirmedMissing = articleRouteKey && articleResolution.key === articleRouteKey && articleResolution.status === 'not-found'
  const isNotFound = !articlesLoadError && (!isKnownPath || !isKnownPage || (currentPage === 'article' && articleConfirmedMissing))
  const normalizedSearch = currentSearch.trim().toLocaleLowerCase('el')
  const filteredArticles = siteArticles.filter((article) => {
    const matchesCategory = !selectedCategory || article.category === selectedCategory
    const searchable = [article.title, article.excerpt, article.category, ...(article.tags || [])].join(' ').toLocaleLowerCase('el')
    return matchesCategory && (!normalizedSearch || searchable.includes(normalizedSearch))
  })

  // Record each page visit server-side; IP addresses are never sent back to the browser.
  useEffect(() => {
    if (!supabase) return
    let active = true
    const path = window.location.pathname + window.location.search
    const timer = window.setTimeout(() => {
      if (!active) return
      supabase.functions.invoke('log-visitor', { body: { path } }).catch(() => {})
    }, 0)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [currentPage, currentSlug, selectedCategory, currentSearch])

  useEffect(() => {
    if (currentPage !== 'home') {
      setHomeWidgetsReady(false)
      return
    }
    // Let the headline and article feed paint before starting non-critical live widgets.
    const timer = window.setTimeout(() => setHomeWidgetsReady(true), 1200)
    return () => window.clearTimeout(timer)
  }, [currentPage])

  useEffect(() => {
    if (currentPage === 'article') {
      setArticlesLoading(false)
      setArticlesResolved(true)
      return
    }
    if (!supabase) {
      setArticlesLoading(false)
      setArticlesResolved(true)
      return
    }
    let active = true
    fetchSiteDataWithCache('articles', 'articles_cache_ttl', () => supabase.from('articles').select('*').eq('status', 'published').order('published_at', { ascending: false }))
      .then(({ data, error }) => {
        if (!active) return
        if (error || !data) {
          console.error('MOSWEB article sync failed:', error)
          setArticlesLoadError(true)
          setArticlesLoading(false)
          setArticlesResolved(true)
          return
        }
        setPublishedArticles(data.map((article) => ({
          ...article,
          category: ['Android & iPhone', 'Android & Iphone', 'Android & iPhone '].includes(article.category) ? 'Smartphones' : article.category,
          type: article.article_type,
          read: article.reading_time,
          sourceLabel: article.source_label,
        })))
        setArticlesLoadError(false)
        setArticlesLoading(false)
        setArticlesResolved(true)
      })
      .catch((error) => {
        if (!active) return
        console.error('MOSWEB article sync failed:', error)
        setArticlesLoadError(true)
        setArticlesLoading(false)
        setArticlesResolved(true)
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    // Always synchronize browser-visible metadata with the active route on first render
    // and on client-side navigation. Article routes still wait for their live record below.
    // Article URLs are server-rendered by /api/article-og. Preserve their correct metadata while client data loads.
    if (currentPage === 'article' && !selectedArticle && !articleConfirmedMissing) return
    const siteName = 'mosweb'
    const baseUrl = 'https://www.mosweb.gr/'
    const pageTitles = {
      home: 'mosweb – Εκεί που η Τεχνολογία Γίνεται Είδηση',
      news: 'Τεχνολογικά Νέα & Ψηφιακές Εξελίξεις | mosweb',
      topics: 'Κατηγορίες Τεχνολογίας, Gaming & Crypto | mosweb',
      privacy: 'Πολιτική Απορρήτου & Cookies | mosweb',
      gdpr: 'GDPR: Δικαιώματα Προστασίας Δεδομένων | mosweb',
      terms: 'Όροι Χρήσης Ιστοσελίδας | mosweb',
      about: 'Σχετικά με το mosweb | Ελληνικό Ψηφιακό Μέσο',
      contact: 'Επικοινωνία με το mosweb | Στοιχεία & Προτάσεις',
      works: 'Πλατφόρμες Εύρεσης Εργασίας & Καριέρας | mosweb',
    }
    const pageDescriptions = {
      home: 'Το mosweb είναι ανεξάρτητη ελληνική ενημερωτική ιστοσελίδα για τεχνολογία, κυβερνοασφάλεια, gaming, κρυπτονομίσματα, ψηφιακή οικονομία και σημαντικές διεθνείς εξελίξεις.',
      news: 'Οι τελευταίες ειδήσεις τεχνολογίας, αναλύσεις και οδηγοί για AI, gaming, κυβερνοασφάλεια, smartphones και κρυπτονομίσματα από το mosweb.',
      topics: 'Περιηγηθείτε στις θεματικές ενότητες του mosweb: τεχνητή νοημοσύνη, gaming, smartphones, λογισμικό, κυβερνοασφάλεια και κρυπτονομίσματα.',
      privacy: 'Μάθετε πώς το mosweb διαχειρίζεται προσωπικά δεδομένα και cookies, ποιες πληροφορίες συλλέγονται και πώς μπορείτε να ασκήσετε τα δικαιώματά σας.',
      gdpr: 'Ενημερωθείτε για τα δικαιώματά σας βάσει του GDPR και για τον τρόπο υποβολής αιτημάτων σχετικά με τα προσωπικά δεδομένα σας στο mosweb.',
      terms: 'Διαβάστε τους όρους χρήσης του mosweb για το περιεχόμενο, την πνευματική ιδιοκτησία, τις πηγές και την επιτρεπόμενη χρήση της ιστοσελίδας.',
      about: 'Γνωρίστε το mosweb, το ανεξάρτητο ελληνικό ψηφιακό μέσο για τεχνολογία, AI, gaming, κυβερνοασφάλεια, κρυπτονομίσματα και ψηφιακές εξελίξεις.',
      contact: 'Επικοινωνήστε με το mosweb για ερωτήσεις, προτάσεις, διορθώσεις, σχόλια αναγνωστών ή θέματα συνεργασίας.',
      works: 'Βρείτε ελληνικές και διεθνείς πλατφόρμες εύρεσης εργασίας, επαγγελματικά δίκτυα, remote ευκαιρίες και υπηρεσίες αποστολής βιογραφικού.',
    }
    const title = isNotFound
      ? '404 — Η σελίδα δεν βρέθηκε | mosweb'
      : selectedArticle
        ? `${selectedArticle.seo_title || selectedArticle.title} | mosweb`
        : currentPage === 'news' && selectedCategory
          ? `${selectedCategory} — Άρθρα και αναλύσεις | mosweb`
          : currentPage === 'news'
            ? pageTitles.news
            : currentPage === 'about' || currentPage === 'topics'
              ? pageTitles[currentPage]
              : currentPage === 'home'
                ? pageTitles.home
                : `${pageTitles[currentPage] || pageTitles.home} | mosweb`
    const description = isNotFound
      ? 'Η σελίδα που αναζητάτε δεν βρέθηκε. Επιστρέψτε στο mosweb για τεχνολογικά νέα, οδηγούς και αναλύσεις.'
      : selectedArticle?.meta_description || selectedArticle?.excerpt || pageDescriptions[currentPage] || pageDescriptions.home
    const canonicalUrl = selectedArticle
      ? `${baseUrl}${articleUrl(selectedArticle)}`
      : currentPage === 'works'
        ? `${baseUrl}?page=work`
        : currentPage === 'news' && selectedCategory
          ? `${baseUrl}?page=news&category=${encodeURIComponent(selectedCategory)}`
          : ['news', 'topics', 'about', 'contact', 'privacy', 'gdpr', 'terms'].includes(currentPage)
            ? `${baseUrl}?page=${currentPage}`
            : baseUrl
    const setMeta = (selector, attribute, value) => {
      let element = document.head.querySelector(selector)
      if (!element) {
        element = document.createElement('meta')
        const match = selector.match(/\[(name|property)="([^"]+)"\]/)
        if (match) element.setAttribute(match[1], match[2])
        document.head.appendChild(element)
      }
      element.setAttribute(attribute, value)
    }
    document.title = title
    setMeta('meta[name="description"]', 'content', description)
    setMeta('meta[property="og:title"]', 'content', selectedArticle?.og_title || title)
    setMeta('meta[property="og:description"]', 'content', selectedArticle?.og_description || description)
    setMeta('meta[property="og:url"]', 'content', articlePathMatch && selectedArticle ? `${baseUrl}${articleUrl(selectedArticle)}` : canonicalUrl)
    if (selectedArticle?.og_image || selectedArticle?.cover_image_url) {
      setMeta('meta[property="og:image"]', 'content', selectedArticle.og_image || selectedArticle.cover_image_url)
      setMeta('meta[name="twitter:image"]', 'content', selectedArticle.og_image || selectedArticle.cover_image_url)
    } else if (!selectedArticle && currentPage === 'home') {
      setMeta('meta[property="og:image"]', 'content', `${baseUrl}/mosweb-favicon-share.png`)
      setMeta('meta[name="twitter:image"]', 'content', `${baseUrl}/mosweb-favicon-share.png`)
    }
    setMeta('meta[name="twitter:title"]', 'content', selectedArticle?.og_title || title)
    setMeta('meta[name="twitter:description"]', 'content', selectedArticle?.og_description || description)
    if (selectedArticle?.focus_keyword || selectedArticle?.secondary_keywords?.length) {
      setMeta('meta[name="keywords"]', 'content', [selectedArticle.focus_keyword, ...(selectedArticle.secondary_keywords || [])].filter(Boolean).join(', '))
    }
    setMeta('meta[name="robots"]', 'content', isNotFound || currentSearch ? 'noindex,follow' : (selectedArticle?.robots || 'index,follow,max-image-preview:large'))
    let canonical = document.head.querySelector('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    if (isNotFound) canonical.remove()
    else canonical.href = currentSearch ? `${baseUrl}?page=blog` : canonicalUrl
    const structuredData = isNotFound ? null : selectedArticle ? {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: selectedArticle.seo_title || selectedArticle.title,
      description: selectedArticle.meta_description || selectedArticle.excerpt,
      articleSection: selectedArticle.category,
      author: { '@type': 'Organization', name: 'mosweb' },
      publisher: { '@type': 'Organization', name: siteName, url: baseUrl },
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
      ...((selectedArticle.og_image || selectedArticle.cover_image_url) ? { image: selectedArticle.og_image || selectedArticle.cover_image_url } : {}),
      ...(selectedArticle.published_at ? { datePublished: selectedArticle.published_at } : {}),
      ...(selectedArticle.updated_at ? { dateModified: selectedArticle.updated_at } : {}),
    } : {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: siteName,
      url: baseUrl,
      inLanguage: 'el-GR',
      description: pageDescriptions.home,
      publisher: { '@type': 'Organization', name: siteName, url: baseUrl },
    }
    let schema = document.getElementById('mosweb-page-schema')
    if (!schema) {
      schema = document.createElement('script')
      schema.id = 'mosweb-page-schema'
      schema.type = 'application/ld+json'
      document.head.appendChild(schema)
    }
    if (structuredData) schema.textContent = JSON.stringify(structuredData)
    else schema.remove()
  }, [currentPage, currentSlug, selectedArticle, selectedCategory, currentSearch, isNotFound])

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
      if (event.key === 'Escape') { setMenuOpen(false); setSearchOpen(false) }
    }
    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [menuOpen, searchOpen])

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus()
  }, [searchOpen])

  const closeMenu = () => setMenuOpen(false)

  // On the Work page, render only the loading screen until its minimum display time ends.
  // This prevents the header, tickers, and page content from flashing before the loader.
  if (currentPage === 'works' && workPageLoading) return <LoadingScreen />

  return (
    <div className="site-shell">
      <div className="reading-progress" style={{ width: `${scrollProgress}%` }} aria-hidden="true" />
      <header className="site-header">
        <a className="brand" href="/?page=home" aria-label="Αρχική σελίδα MosWeb" onClick={closeMenu}>
          <img className="brand-logo" src="/mosweb-logo.png" alt="MOSWEB" />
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
        <button
          className={`push-toggle ${pushState === 'active' ? 'is-active' : ''}`}
          type="button"
          onClick={enablePushNotifications}
          disabled={pushBusy || pushState === 'unsupported' || pushState === 'denied' || pushState === 'active'}
          aria-label={pushState === 'active' ? 'Οι ειδοποιήσεις είναι ενεργές' : 'Ενεργοποίηση ειδοποιήσεων νέων άρθρων'}
          title={pushState === 'active' ? 'Οι ειδοποιήσεις είναι ενεργές' : 'Ενεργοποίηση ειδοποιήσεων'}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg>
          <span>{pushBusy ? 'Ενεργοποίηση…' : pushState === 'active' ? 'Ειδοποιήσεις ενεργές' : pushState === 'unsupported' ? 'Μη διαθέσιμο' : pushState === 'denied' ? 'Μπλοκαρισμένες' : 'Ειδοποιήσεις'}</span>
        </button>
        <button
          className="search-toggle"
          type="button"
          aria-label={searchOpen ? 'Κλείσιμο αναζήτησης' : 'Άνοιγμα αναζήτησης'}
          aria-expanded={searchOpen}
          aria-controls="site-search-form"
          onClick={() => setSearchOpen((open) => !open)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg>
        </button>
        {searchOpen && <form id="site-search-form" className="site-search is-open" action="/" method="get" role="search">
          <input type="hidden" name="page" value="news" />
          <label className="sr-only" htmlFor="site-search-input">Αναζήτηση άρθρων</label>
          <input ref={searchInputRef} id="site-search-input" type="search" name="search" placeholder="Αναζήτηση τεχνολογίας…" defaultValue={currentSearch} />
          <button type="submit" aria-label="Εκτέλεση αναζήτησης"><span className="search-icon" aria-hidden="true">⌕</span></button>
          <button className="search-close" type="button" aria-label="Κλείσιμο αναζήτησης" onClick={() => setSearchOpen(false)}>×</button>
        </form>}
      </header>
      {pushMessage && <p className="push-feedback" role="status">{pushMessage}</p>}
      <NewsTicker articles={siteArticles} />
      {homeTransitionLoading || (currentPage === 'works' && workPageLoading) || (currentPage === 'article' ? (articleTransitionLoading || (!selectedArticle && articleResolution.key === articleRouteKey && articleResolution.status === 'loading')) : !articlesResolved) ? <LoadingScreen /> : null}
      {articleTransitionLoading && <div className="article-route-progress" role="status" aria-label="Φόρτωση άρθρου"><span /></div>}
      <CryptoTicker />
      <div
        id="fullscreen-menu"
        className={`fullscreen-menu ${menuOpen ? 'is-open' : ''}`}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <button className="menu-close-button" type="button" aria-label="Κλείσιμο μενού" onClick={closeMenu}>×</button>
        <div className="fullscreen-menu-inner">
          <div className="menu-eyebrow">MOSWEB / NAVIGATION</div>
          <nav className="fullscreen-menu-links" aria-label="Main navigation">
            <a href="/" onClick={closeMenu}><span>01</span> Αρχική <Arrow /></a>
            <a href="/?page=news" onClick={closeMenu}><span>02</span> Άρθρα <Arrow /></a>
            <a href="/?page=work" onClick={closeMenu}><span>04</span> Jobs <Arrow /></a>
            <a href="/?page=topics" onClick={closeMenu}><span>03</span> Κατηγορίες <Arrow /></a>
            <a href="/?page=about" onClick={closeMenu}><span>04</span> Σχετικά <Arrow /></a>
            <a href="/?page=contact" onClick={closeMenu}><span>06</span> Επικοινωνία <Arrow /></a>
          </nav>
          <div className="fullscreen-menu-bottom">
            <a href="mailto:moswebgr@gmail.com" onClick={closeMenu}>Let’s talk <Arrow /></a>
          </div>
        </div>
      </div>

      <main id="top">
        {articlesLoadError ? <section className="mosweb-404 section-wrap" role="alert"><div className="section-label"><span>MOSWEB</span> / ΠΡΟΣΩΡΙΝΟ ΠΡΟΒΛΗΜΑ</div><h1>Δεν ήταν δυνατή η φόρτωση των άρθρων.</h1><p>Η σύνδεση με τη βάση περιεχομένου απέτυχε προσωρινά. Δεν πρόκειται να εμφανίσουμε λανθασμένα τη σελίδα ως 404.</p><div className="mosweb-404-actions"><a className="button button-dark" href={window.location.href}>Δοκιμάστε ξανά <Arrow /></a><a className="mosweb-404-secondary" href="/">Επιστροφή στην αρχική <Arrow /></a></div></section> : isNotFound ? <section className="mosweb-404 section-wrap" aria-labelledby="not-found-title">
          <div className="mosweb-404-code" aria-hidden="true">404</div>
          <div className="section-label"><span>MOSWEB</span> / ΣΦΑΛΜΑ 404</div>
          <h1 id="not-found-title">Ωχ! Χαθήκαμε <span>στο διαδίκτυο.</span></h1>
          <p>Η σελίδα που αναζητάτε δεν υπάρχει ή μπορεί να έχει μετακινηθεί. Μην ανησυχείτε — υπάρχει ακόμη πολύς κόσμος τεχνολογίας για να εξερευνήσετε.</p>
          <div className="mosweb-404-actions">
            <a className="button button-dark" href="/">Επιστροφή στην αρχική <Arrow /></a>
            <a className="mosweb-404-secondary" href="/?page=news">Εξερεύνηση άρθρων <Arrow /></a>
          </div>
          <div className="mosweb-404-bottom"><span>PAGE NOT FOUND</span><span>KEEP EXPLORING / MOSWEB</span></div>
        </section> : <>
        {currentPage === 'home' && <section className="tech-home section-wrap">
          <div className="tech-section-heading"><div><div className="section-label"><span>01</span> / ΤΕΛΕΥΤΑΙΑ ΑΡΘΡΑ</div><h2>Προτεινόμενα <span>άρθρα.</span></h2></div><a href="/?page=news">ΟΛΑ ΤΑ ΑΡΘΡΑ <Arrow /></a></div>
          {siteArticles.length > 0 ? <>
            <div className="tech-home-lead">
              <div className="tech-home-lead-main">
              <a className="tech-home-feature" href={articleUrl(siteArticles[0])}>
                <div className="tech-home-feature-image">{siteArticles[0].cover_image_url ? <img src={siteArticles[0].cover_image_url} alt={siteArticles[0].title} /> : <span className="tech-home-feature-placeholder">MOSWEB</span>}</div>
                <div className="tech-home-feature-copy">
                  <div className="tech-card-meta"><span>{siteArticles[0].category}</span><ArticlePublishedDate article={siteArticles[0]} /></div>
                  <h2>{siteArticles[0].title}</h2><p>{siteArticles[0].excerpt}</p><span className="tech-card-link">ΔΙΑΒΑΣΤΕ ΤΟ ΑΡΘΡΟ <Arrow /></span>
                </div>
              </a>
              </div>
              <NewsFeedSidebar articles={siteArticles} />
            </div>
            {siteArticles.length > 1 && <div className="tech-home-rail" aria-label="Περισσότερα πρόσφατα άρθρα">
              {siteArticles.slice(1, 6).map((article, index) => <a className="tech-home-rail-card" href={articleUrl(article)} key={article.slug}>
                <div className="tech-home-rail-image">{article.cover_image_url ? <img src={article.cover_image_url} alt="" loading="lazy" /> : <span>{String(index + 2).padStart(2, '0')}</span>}</div>
                <div className="tech-card-meta"><span>{article.category}</span><ArticlePublishedDate article={article} /></div><h3>{article.title}</h3>
              </a>)}
            </div>}
          </> : (!articlesLoading ? <p className="tech-empty">Το πρώτο άρθρο του MOSWEB θα δημοσιευτεί σύντομα.</p> : null)}
          {categorySections.map((section, sectionIndex) => <section className="tech-home-category-section" key={section.category}>
            <div className="tech-section-heading">
              <div><div className="section-label"><span>{String(sectionIndex + 2).padStart(2, '0')}</span> / ΚΑΤΗΓΟΡΙΑ</div><h2>{section.category}<span>.</span></h2></div>
              <a href={`/?page=news&category=${encodeURIComponent(section.category)}`}>ΟΛΑ ΤΑ ΑΡΘΡΑ <Arrow /></a>
            </div>
            <div className="tech-article-grid category-home-grid">
              {section.articles.slice(0, 3).map((article, index) => <a className="tech-article-card" href={articleUrl(article)} key={article.slug}>
                <div className="tech-card-art">{article.cover_image_url ? <img className="tech-card-image" src={article.cover_image_url} alt={article.title} loading="lazy" /> : <><span>{String(index + 1).padStart(2, '0')}</span><span className="tech-card-symbol">{['⌘', '⌁', '</>'][index % 3]}</span></>}</div>
                <div className="tech-card-meta"><span>{article.category}</span><ArticlePublishedDate article={article} /></div>
                <h3>{article.title}</h3><p>{article.excerpt}</p><span className="tech-card-link">ΔΙΑΒΑΣΤΕ ΤΟ ΑΡΘΡΟ <Arrow /></span>
              </a>)}
            </div>
          </section>)}
        </section>}
        {currentPage === 'home' && homeWidgetsReady && <WeatherLive />}
        {currentPage === 'home' && homeWidgetsReady && <FrontPages />}
        {currentPage === 'home' && homeWidgetsReady && <FootballLive />}

        {currentPage === 'works' && <WorkPage />}

        {currentPage === 'news' && <section className="tech-listing section-wrap">
          <div className="section-label"><span>02</span> / ΑΡΘΡΟΓΡΑΦΙΑ</div>
          <div className="tech-page-heading"><h1>{currentSearch ? `Αναζήτηση: ${currentSearch}` : selectedCategory || 'Όλα τα άρθρα'}<span>.</span></h1><p>Οδηγοί, συμβουλές και αναλύσεις τεχνολογίας από το MosWeb.</p></div>
          <div className="tech-filter-row"><a className={!selectedCategory ? 'active' : ''} href="/?page=news">Όλες οι κατηγορίες</a>{topics.map((topic) => <a className={selectedCategory === topic ? 'active' : ''} key={topic} href={`/?page=news&category=${encodeURIComponent(topic)}`}>{topic}</a>)}</div>
          <div className="tech-article-grid archive-grid">
            {filteredArticles.map((article, index) => <a className="tech-article-card" href={articleUrl(article)} key={article.slug}>
              <div className="tech-card-art">{article.cover_image_url ? <img className="tech-card-image" src={article.cover_image_url} alt={article.title} /> : <><span>{String(index + 1).padStart(2, '0')}</span><span className="tech-card-symbol">{['⌘', '⌁', '</>', '▣'][index % 4]}</span></>}</div>
              <div className="tech-card-meta"><span>{article.category}</span><ArticlePublishedDate article={article} /></div>
              <h3>{article.title}</h3><p>{article.excerpt}</p><span className="tech-card-link">ΔΙΑΒΑΣΤΕ ΤΟ ΑΡΘΡΟ <Arrow /></span>
            </a>)}
          </div>
          {filteredArticles.length === 0 && !articlesLoading && <p className="tech-empty">{currentSearch ? 'Δεν βρέθηκαν άρθρα που να ταιριάζουν στην αναζήτησή σας.' : 'Δεν υπάρχουν ακόμη άρθρα σε αυτή την κατηγορία.'}</p>}
        </section>}

        {currentPage === 'article' && selectedArticle && <article className="tech-article-page section-wrap">
          <a className="tech-back-link" href="/?page=news">← ΠΙΣΩ ΣΤΑ ΑΡΘΡΑ</a>
          <div className="section-label"><span>ARTICLE</span> / {selectedArticle.type}</div>
          <div className="tech-article-header"><div className="tech-card-meta"><span>{selectedArticle.category}</span>{(selectedArticle.published_at || selectedArticle.created_at) && <time className="article-published-date" dateTime={selectedArticle.published_at || selectedArticle.created_at}>ΔΗΜΟΣΙΕΥΤΗΚΕ {new Date(selectedArticle.published_at || selectedArticle.created_at).toLocaleString('el-GR', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Athens' })}</time>}</div><h1>{selectedArticle.title}</h1>{selectedArticle.cover_image_url && <img className="tech-article-cover" src={selectedArticle.cover_image_url} alt={selectedArticle.title} /> }<p>{selectedArticle.excerpt}</p></div>
          <ArticleShare article={selectedArticle} />
          <div className="tech-article-content"><ArticleBody blocks={selectedArticle.body || []} /></div>
          {relatedArticles.length > 0 && <section className="mw-related-articles" aria-labelledby="mw-related-heading">
            <div className="section-label"><span>MOSWEB</span> / READ NEXT</div>
            <h2 id="mw-related-heading">Σχετικά άρθρα</h2>
            <div className="mw-related-grid">{relatedArticles.map((related) => <a className="mw-related-card" href={articleUrl(related)} key={related.id}>
              <span>{related.category}</span><strong>{related.title}</strong><em>ΔΙΑΒΑΣΕ ΠΕΡΙΣΣΟΤΕΡΑ ↗</em>
            </a>)}</div>
          </section>}
          <div className="tech-article-reference"><span>FURTHER READING</span><a href={selectedArticle.source} target="_blank" rel="noreferrer">{selectedArticle.sourceLabel} <Arrow /></a></div>
          {(previousArticle || nextArticle) && <nav className="article-navigation" aria-label="Πλοήγηση μεταξύ άρθρων">
            {previousArticle ? <a className="article-navigation-card previous" href={articleUrl(previousArticle)}>
              <span>← ΠΡΟΗΓΟΥΜΕΝΟ ΑΡΘΡΟ</span>
              <strong>{previousArticle.title}</strong>
            </a> : <span className="article-navigation-spacer" aria-hidden="true" />}
            {nextArticle ? <a className="article-navigation-card next" href={articleUrl(nextArticle)}>
              <span>ΕΠΟΜΕΝΟ ΑΡΘΡΟ →</span>
              <strong>{nextArticle.title}</strong>
            </a> : null}
          </nav>}
          <a className="tech-back-link bottom" href="/?page=news">← ΠΕΡΙΣΣΟΤΕΡΑ ΑΡΘΡΑ</a>
        </article>}
        
         {currentPage === 'article' && !selectedArticle && articleResolution.key === articleRouteKey && articleResolution.status === 'unavailable' && !articlesLoadError && <section className="tech-listing section-wrap" role="status"><h1>Δεν ήταν δυνατή η επαλήθευση του άρθρου.</h1><p>Η σύνδεση με τη βάση περιεχομένου δεν είναι προσωρινά διαθέσιμη. Δοκιμάστε ξανά σε λίγο.</p><a href={window.location.href}>Δοκιμάστε ξανά <Arrow /></a></section>}

        {currentPage === 'topics' && <section className="tech-listing section-wrap">
          <div className="section-label"><span>03</span> / ΚΑΤΗΓΟΡΙΕΣ</div><div className="tech-page-heading"><h1>Εξερευνήστε <span>κατηγορίες.</span></h1><p>Ανακαλύψτε τις θεματικές ενότητες του τεχνολογικού blog MosWeb.</p></div>
          <div className="tech-topic-directory">{topics.map((topic, index) => <a key={topic} href={`/?page=news&category=${encodeURIComponent(topic)}`}><span>{String(index + 1).padStart(2, '0')}</span><strong>{topic}</strong><small>{siteArticles.filter((article) => article.category === topic).length} ΑΡΘΡΑ</small><Arrow /></a>)}</div>
        </section>}


        {currentPage === 'gdpr' && <section className="tech-about section-wrap legal-page gdpr-page-redesign">
          <header className="gdpr-hero">
            <div className="section-label"><span>07</span> / MOSWEB DATA RIGHTS</div>
            <div className="gdpr-hero-copy">
              <span className="gdpr-eyebrow">✦ ΚΕΝΤΡΟ ΔΙΚΑΙΩΜΑΤΩΝ</span>
              <h1>Τα δεδομένα σας.<br/><span>Τα δικαιώματά σας.</span></h1>
              <p>Ενημερωθείτε για τα δικαιώματά σας βάσει του Γενικού Κανονισμού Προστασίας Δεδομένων και μάθετε πώς μπορείτε να τα ασκήσετε.</p>
              <div className="gdpr-updated"><span/> ΤΕΛΕΥΤΑΙΑ ΕΝΗΜΕΡΩΣΗ · 6 ΔΕΚΕΜΒΡΙΟΥ 2026</div>
            </div>
            <div className="gdpr-hero-symbol" aria-hidden="true"><span>GDPR</span><i>⌑</i></div>
          </header>
          <div className="gdpr-principles">
            <div><b>01</b><strong>Ενημέρωση</strong><small>Γνωρίζετε τι ισχύει</small></div>
            <div><b>02</b><strong>Έλεγχος</strong><small>Ασκείτε τα δικαιώματά σας</small></div>
            <div><b>03</b><strong>Υποστήριξη</strong><small>Επικοινωνείτε μαζί μας</small></div>
          </div>
          <nav className="gdpr-index" aria-label="Περιεχόμενα ενημέρωσης GDPR">
            <div className="gdpr-index-heading"><strong>ΠΕΡΙΕΧΟΜΕΝΑ</strong><small>Μεταβείτε απευθείας στην ενότητα</small></div>
            <div className="gdpr-index-links">
              <a href="#gdpr-controller"><b>01</b><span>Υπεύθυνος επεξεργασίας</span><i>↗</i></a>
              <a href="#gdpr-rights"><b>02</b><span>Τα δικαιώματά σας</span><i>↗</i></a>
              <a href="#gdpr-request"><b>03</b><span>Υποβολή αιτήματος</span><i>↗</i></a>
              <a href="#gdpr-cookies"><b>04</b><span>Cookies & συγκατάθεση</span><i>↗</i></a>
              <a href="#gdpr-complaint"><b>05</b><span>Καταγγελία</span><i>↗</i></a>
              <a href="#gdpr-more"><b>06</b><span>Περισσότερες πληροφορίες</span><i>↗</i></a>
            </div>
          </nav>
          <div className="gdpr-intro"><span>Ο ΚΑΝΟΝΙΣΜΟΣ GDPR</span>
          <p>Ο Γενικός Κανονισμός Προστασίας Δεδομένων (ΕΕ) 2016/679 — GDPR ή ΓΚΠΔ — προβλέπει δικαιώματα για τα φυσικά πρόσωπα σχετικά με την επεξεργασία των προσωπικών τους δεδομένων. Η παρούσα σελίδα συνοψίζει πώς μπορείτε να ασκήσετε τα δικαιώματά σας σε σχέση με τη χρήση του MOSWEB. Για αναλυτικές πληροφορίες σχετικά με τα δεδομένα που συλλέγονται, τα cookies, τους σκοπούς επεξεργασίας και τους παρόχους, διαβάστε επίσης την <a href="/?page=privacy">Πολιτική Απορρήτου και Cookies</a>.</p></div>

          

          <h2 id="gdpr-controller">1. Ποιος είναι υπεύθυνος επεξεργασίας;</h2>
          <p>Για αιτήματα σχετικά με προσωπικά δεδομένα μπορείτε να επικοινωνείτε με το MOSWEB στο <a href="mailto:moswebgr@gmail.com">moswebgr@gmail.com</a>. Η πλήρης νομική επωνυμία και η ταχυδρομική διεύθυνση του φορέα εκμετάλλευσης δεν έχουν δημοσιευτεί ακόμη. Τα στοιχεία αυτά πρέπει να συμπληρωθούν από τον διαχειριστή, ώστε να παρέχεται πλήρης ταυτοποίηση του υπευθύνου επεξεργασίας σύμφωνα με τις απαιτήσεις ενημέρωσης του GDPR.</p>

          <h2 id="gdpr-rights">2. Τα δικαιώματά σας</h2>
          <ul>
            <li><strong>Πρόσβαση:</strong> να μάθετε αν γίνεται επεξεργασία δεδομένων σας και να λάβετε αντίγραφο των δεδομένων.</li>
            <li><strong>Διόρθωση:</strong> να ζητήσετε τη διόρθωση ανακριβών ή τη συμπλήρωση ελλιπών δεδομένων.</li>
            <li><strong>Διαγραφή:</strong> να ζητήσετε τη διαγραφή δεδομένων, όταν συντρέχουν οι νόμιμες προϋποθέσεις.</li>
            <li><strong>Περιορισμός:</strong> να ζητήσετε προσωρινό περιορισμό συγκεκριμένης επεξεργασίας.</li>
            <li><strong>Φορητότητα:</strong> να λάβετε δεδομένα που μας έχετε παράσχει σε δομημένο, κοινώς χρησιμοποιούμενο και αναγνώσιμο από μηχανήματα μορφότυπο, όπου εφαρμόζεται.</li>
            <li><strong>Εναντίωση:</strong> να αντιταχθείτε σε επεξεργασία που βασίζεται σε έννομο συμφέρον, για λόγους που σχετίζονται με την ιδιαίτερη κατάστασή σας.</li>
            <li><strong>Ανάκληση συγκατάθεσης:</strong> όταν η επεξεργασία βασίζεται στη συγκατάθεσή σας, μπορείτε να την ανακαλέσετε οποτεδήποτε. Η ανάκληση δεν επηρεάζει τη νομιμότητα της επεξεργασίας πριν από αυτή.</li>
          </ul>
          <p>Τα δικαιώματα αυτά υπόκεινται στις προϋποθέσεις και στις εξαιρέσεις του GDPR· δεν είναι απόλυτα σε κάθε περίπτωση.</p>

          <h2 id="gdpr-request">3. Πώς υποβάλλετε αίτημα</h2>
          <p>Στείλτε email στο <a href="mailto:moswebgr@gmail.com">moswebgr@gmail.com</a> με θέμα «Αίτημα GDPR». Περιγράψτε με σαφήνεια το δικαίωμα που θέλετε να ασκήσετε και το αίτημά σας. Ενδέχεται να χρειαστεί να ζητήσουμε πρόσθετες πληροφορίες για να επιβεβαιώσουμε την ταυτότητά σας, μόνο στον βαθμό που αυτό είναι αναγκαίο και αναλογικό. Παρακαλούμε μην αποστέλλετε κωδικούς πρόσβασης ή περισσότερα προσωπικά δεδομένα από όσα απαιτούνται για την εξέταση του αιτήματος.</p>
          <p>Θα απαντήσουμε χωρίς αδικαιολόγητη καθυστέρηση και, κατά κανόνα, εντός ενός μήνα από την παραλαβή του αιτήματος. Σε σύνθετες ή πολλαπλές περιπτώσεις, η προθεσμία μπορεί να παραταθεί έως δύο επιπλέον μήνες, σύμφωνα με τον GDPR· θα ενημερωθείτε για την παράταση και τους λόγους της.</p>

          <h2 id="gdpr-cookies">4. Cookies και συγκατάθεση</h2>
          <p>Για πληροφορίες σχετικά με τα cookies, τις τεχνολογίες διαφήμισης και τη διαχείριση των επιλογών συγκατάθεσης, ανατρέξτε στην <a href="/?page=privacy">Πολιτική Απορρήτου και Cookies</a>. Όπου απαιτείται συγκατάθεση για μη απαραίτητες τεχνολογίες, μπορείτε να την ανακαλέσετε ή να αλλάξετε τις επιλογές σας μέσω του διαθέσιμου εργαλείου διαχείρισης απορρήτου.</p>

          <h2 id="gdpr-complaint">5. Δικαίωμα καταγγελίας</h2>
          <p>Εάν θεωρείτε ότι η επεξεργασία προσωπικών δεδομένων σας παραβιάζει τον GDPR, έχετε δικαίωμα να υποβάλετε καταγγελία στην αρμόδια εποπτική αρχή, ιδίως στο κράτος μέλος της συνήθους διαμονής, του τόπου εργασίας ή του τόπου της φερόμενης παράβασης. Στην Ελλάδα αρμόδια είναι η <a href="https://www.dpa.gr/" target="_blank" rel="noopener noreferrer">Αρχή Προστασίας Δεδομένων Προσωπικού Χαρακτήρα (ΑΠΔΠΧ)</a>.</p>

          <h2 id="gdpr-more">6. Περισσότερες πληροφορίες</h2>
          <p>Για τις κατηγορίες δεδομένων, τους σκοπούς και τις νομικές βάσεις επεξεργασίας, τους παρόχους υπηρεσιών και τους χρόνους διατήρησης, συμβουλευτείτε την <a href="/?page=privacy">Πολιτική Απορρήτου και Cookies</a>. Η παρούσα ενημέρωση δεν υποκαθιστά την εξατομικευμένη νομική αξιολόγηση των πραγματικών πρακτικών και ρυθμίσεων του ιστοτόπου.</p>
        </section>}

        {currentPage === 'privacy' && <section id="cookies" className="tech-about section-wrap legal-page privacy-page-redesign">
          <header className="privacy-hero">
            <div className="section-label"><span>05</span> / MOSWEB PRIVACY CENTER</div>
            <div className="privacy-hero-copy">
              <span className="privacy-eyebrow"><span aria-hidden="true">✦</span> ΚΕΝΤΡΟ ΑΠΟΡΡΗΤΟΥ</span>
              <h1>Η ιδιωτικότητά σας <span>έχει σημασία.</span></h1>
              <p>Με διαφάνεια και σαφήνεια, εξηγούμε πώς το MOSWEB διαχειρίζεται τις πληροφορίες σας και ποιες επιλογές έχετε.</p>
              <div className="privacy-updated"><span className="privacy-status-dot" /> ΤΕΛΕΥΤΑΙΑ ΕΝΗΜΕΡΩΣΗ · 5 ΔΕΚΕΜΒΡΙΟΥ 2026</div>
            </div>
            <div className="privacy-hero-mark" aria-hidden="true"><span>MW</span><i>✳</i></div>
          </header>
          <div className="privacy-highlights" aria-label="Βασικές αρχές απορρήτου">
            <div><span className="privacy-highlight-icon">◈</span><strong>Διαφάνεια</strong><small>Ξεκάθαρη ενημέρωση</small></div>
            <div><span className="privacy-highlight-icon">⌑</span><strong>Προστασία</strong><small>Σεβασμός στα δεδομένα</small></div>
            <div><span className="privacy-highlight-icon">◎</span><strong>Έλεγχος</strong><small>Επιλογές και δικαιώματα</small></div>
          </div>
          <nav className="privacy-index" aria-label="Περιεχόμενα πολιτικής απορρήτου">
            <div className="privacy-index-heading"><span>ΠΕΡΙΕΧΟΜΕΝΑ</span><small>Επιλέξτε ενότητα</small></div>
            <div className="privacy-index-links">
              <a href="#privacy-controller"><b>01</b><span>Επικοινωνία</span><i>↗</i></a>
              <a href="#privacy-data"><b>02</b><span>Δεδομένα</span><i>↗</i></a>
              <a href="#privacy-purpose"><b>03</b><span>Σκοποί</span><i>↗</i></a>
              <a href="#privacy-cookies"><b>04</b><span>Cookies & διαφημίσεις</span><i>↗</i></a>
              <a href="#privacy-providers"><b>05</b><span>Πάροχοι</span><i>↗</i></a>
              <a href="#privacy-retention"><b>06</b><span>Διατήρηση</span><i>↗</i></a>
              <a href="#privacy-rights"><b>07</b><span>Δικαιώματα</span><i>↗</i></a>
              <a href="#privacy-security"><b>08</b><span>Ασφάλεια</span><i>↗</i></a>
              <a href="#privacy-changes"><b>09</b><span>Ενημερώσεις</span><i>↗</i></a>
            </div>
          </nav>
          <div className="privacy-intro">
            <span className="privacy-intro-label">Η ΔΕΣΜΕΥΣΗ ΜΑΣ</span>
            <p>Η παρούσα πολιτική εξηγεί πώς το MOSWEB συλλέγει και χρησιμοποιεί πληροφορίες όταν επισκέπτεστε την ιστοσελίδα <a href="https://www.mosweb.gr/">www.mosweb.gr</a>, καθώς και ποιες επιλογές έχετε σχετικά με τα προσωπικά δεδομένα και τις τεχνολογίες αποθήκευσης.</p>
          </div>

          <h2 id="privacy-controller">1. Υπεύθυνος επεξεργασίας και επικοινωνία</h2>
          <p>Για θέματα προστασίας δεδομένων μπορείτε να επικοινωνείτε με το MOSWEB στη διεύθυνση <a href="mailto:moswebgr@gmail.com">moswebgr@gmail.com</a>. Η πλήρης νομική επωνυμία και η ταχυδρομική διεύθυνση του φορέα εκμετάλλευσης δεν έχουν δημοσιευτεί ακόμη στην παρούσα σελίδα. Για την πλήρη ταυτοποίηση του υπευθύνου επεξεργασίας, τα στοιχεία αυτά πρέπει να συμπληρωθούν από τον διαχειριστή του ιστοτόπου.</p>

          <h2 id="privacy-data">2. Ποια δεδομένα μπορεί να συλλέγονται</h2>
          <ul>
            <li><strong>Τεχνικά δεδομένα και αρχεία καταγραφής:</strong> διεύθυνση IP, σελίδα ή διαδρομή που ζητήθηκε, τύπος και έκδοση προγράμματος περιήγησης ή συσκευής (User-Agent), σελίδα παραπομπής εφόσον αποστέλλεται, καθώς και ημερομηνία και ώρα του αιτήματος.</li>
            <li><strong>Στατιστικά επισκεψιμότητας:</strong> προβολές σελίδων, αναγνωριστικό συνεδρίας που αποθηκεύεται προσωρινά στο sessionStorage, το domain παραπομπής και γενική κατηγορία συσκευής (κινητό, tablet ή υπολογιστής). Το εργαλείο Analytics δεν αποθηκεύει στη δική του βάση διευθύνσεις IP ή πλήρη URLs παραπομπής και δεν καταγράφει ελεύθερα πεδία αναζήτησης. Σέβεται τις ενδείξεις Do Not Track και Global Privacy Control του browser.</li>
            <li><strong>Μηνύματα επικοινωνίας:</strong> το email και όσα στοιχεία επιλέξετε να συμπεριλάβετε όταν επικοινωνείτε μαζί μας.</li>
            <li><strong>Δεδομένα cookies και διαφημίσεων:</strong> αναγνωριστικά και προτιμήσεις που ενδέχεται να χρησιμοποιούνται από τεχνολογίες διαφήμισης, σύμφωνα με τις ρυθμίσεις συγκατάθεσής σας και τις επιλογές του προγράμματος περιήγησης.</li>
          </ul>
          <p>Το MOSWEB δεν ζητά μέσω της δημόσιας ιστοσελίδας ειδικές κατηγορίες προσωπικών δεδομένων ούτε στοιχεία πληρωμών. Παρακαλούμε να μην αποστέλλετε ευαίσθητα προσωπικά δεδομένα με απλό email.</p>

          <h2 id="privacy-purpose">3. Σκοποί και νομικές βάσεις</h2>
          <ul>
            <li>Για την παροχή, τη λειτουργία, τη συντήρηση και την ασφάλεια της ιστοσελίδας, καθώς και την αντιμετώπιση τεχνικών προβλημάτων: έννομο συμφέρον και, όπου απαιτείται, συμμόρφωση με νομικές υποχρεώσεις.</li>
            <li>Για την απάντηση σε μηνύματα που μας στέλνετε: έννομο συμφέρον ή ενέργειες κατόπιν αιτήματός σας πριν από ενδεχόμενη συνεργασία.</li>
            <li>Για μη απαραίτητα cookies, εξατομικευμένη διαφήμιση ή άλλες τεχνολογίες που απαιτούν συγκατάθεση: συγκατάθεση, όπου αυτή απαιτείται από την ισχύουσα νομοθεσία.</li>
          </ul>

          <h2 id="privacy-cookies">4. Cookies και διαφημίσεις</h2>
          <p>Η ιστοσελίδα μπορεί να χρησιμοποιεί απολύτως απαραίτητες τεχνολογίες για τη βασική λειτουργία και την ασφάλειά της, καθώς και τεχνολογίες μέτρησης επισκεψιμότητας και διαφημίσεων. Το εσωτερικό εργαλείο Analytics χρησιμοποιεί προσωρινό αναγνωριστικό συνεδρίας στο sessionStorage για συγκεντρωτική μέτρηση προβολών και δεν χρησιμοποιεί μόνιμο cookie παρακολούθησης. Οι τεχνολογίες διαφήμισης και τυχόν μη απαραίτητα cookies χρησιμοποιούνται σύμφωνα με τις απαιτήσεις συγκατάθεσης που ισχύουν στην περιοχή σας.</p>
          <p>Μπορείτε να επανεξετάσετε ή να ανακαλέσετε τις επιλογές συγκατάθεσής σας οποτεδήποτε από τον σύνδεσμο «Ρυθμίσεις cookies» στο κάτω μέρος κάθε σελίδας. Ο σύνδεσμος ανοίγει το εργαλείο συγκατάθεσης της Google, εφόσον είναι ενεργό για τον ιστότοπο.</p>
          <p>Το MOSWEB έχει ενσωματώσει τον κώδικα Google AdSense. Η Google και οι συνεργάτες της ενδέχεται να χρησιμοποιούν cookies ή παρόμοια αναγνωριστικά για την προβολή, τη μέτρηση και, όπου επιτρέπεται, την εξατομίκευση διαφημίσεων. Η διαθεσιμότητα και ο τρόπος προβολής των διαφημίσεων εξαρτώνται και από την έγκριση του λογαριασμού, τις ρυθμίσεις της υπηρεσίας και τις επιλογές συγκατάθεσης.</p>
          <p>Μπορείτε να διαχειριστείτε τις επιλογές που εμφανίζονται από το εργαλείο συγκατάθεσης/απορρήτου της Google, εφόσον αυτό προβάλλεται, καθώς και από τις ρυθμίσεις του προγράμματος περιήγησής σας. Η απενεργοποίηση ορισμένων cookies μπορεί να επηρεάσει λειτουργίες της ιστοσελίδας. Για περισσότερες πληροφορίες σχετικά με τη χρήση δεδομένων από την Google, ανατρέξτε στην <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Πολιτική Απορρήτου της Google</a>.</p>

          <h2 id="privacy-providers">5. Εξωτερικοί πάροχοι και ενσωματωμένες υπηρεσίες</h2>
          <p>Για τη φιλοξενία, τη λειτουργία και την παροχή επιμέρους δυνατοτήτων, η ιστοσελίδα συνεργάζεται ή επικοινωνεί με εξωτερικές υπηρεσίες. Ανάλογα με τη λειτουργία που χρησιμοποιείτε, οι πάροχοι μπορεί να λάβουν τεχνικά δεδομένα, όπως διεύθυνση IP, στοιχεία συσκευής ή αιτήματα δικτύου.</p>
          <ul>
            <li><strong>Vercel:</strong> φιλοξενία και διανομή της ιστοσελίδας.</li>
            <li><strong>Supabase:</strong> βάση δεδομένων, αποθήκευση περιεχομένου και λειτουργίες καταγραφής επισκέψεων.</li>
            <li><strong>Google:</strong> γραμματοσειρές και τεχνολογίες διαφημίσεων Google AdSense.</li>
            <li><strong>Υπηρεσίες δεδομένων:</strong> Binance για δεδομένα αγοράς κρυπτονομισμάτων, CoinCap για εικονίδια νομισμάτων, Open-Meteo για καιρικά δεδομένα και ESPN για αθλητικά αποτελέσματα.</li>
            <li><strong>Κοινωνικά δίκτυα:</strong> σύνδεσμοι κοινοποίησης προς υπηρεσίες όπως Facebook, X, WhatsApp, Telegram, LinkedIn και άλλες. Όταν επιλέγετε να ανοίξετε έναν τέτοιο σύνδεσμο, ισχύουν οι πολιτικές του αντίστοιχου παρόχου.</li>
          </ul>
          <p>Οι παραπάνω υπηρεσίες λειτουργούν με δικούς τους όρους και πολιτικές απορρήτου. Η επεξεργασία από τρίτους παρόχους διέπεται και από τις δικές τους υποχρεώσεις. Ενδέχεται ορισμένοι πάροχοι να επεξεργάζονται δεδομένα εκτός Ευρωπαϊκού Οικονομικού Χώρου, σύμφωνα με τους μηχανισμούς διαβίβασης που εφαρμόζουν.</p>

          <h2 id="privacy-retention">6. Χρόνος διατήρησης</h2>
          <p>Τα τεχνικά αρχεία καταγραφής διατηρούνται για όσο απαιτείται για λόγους ασφάλειας και λειτουργίας· η τρέχουσα προβλεπόμενη περίοδος είναι έως 30 ημέρες. Τα συγκεντρωτικά στατιστικά μπορεί να διατηρούνται για μεγαλύτερο διάστημα, εφόσον δεν επιτρέπουν την άμεση ταυτοποίησή σας ή υπάρχει άλλη νόμιμη βάση. Τα μηνύματα επικοινωνίας διατηρούνται για όσο χρειάζεται για τη διαχείριση του αιτήματος και τυχόν νόμιμες αξιώσεις.</p>

          <h2 id="privacy-rights">7. Τα δικαιώματά σας</h2>
          <p>Με την επιφύλαξη των προϋποθέσεων του Γενικού Κανονισμού Προστασίας Δεδομένων (ΓΚΠΔ/GDPR), μπορείτε να ζητήσετε πρόσβαση, διόρθωση, διαγραφή, περιορισμό της επεξεργασίας, φορητότητα ή να αντιταχθείτε σε επεξεργασία που βασίζεται σε έννομο συμφέρον. Όταν η επεξεργασία βασίζεται σε συγκατάθεση, μπορείτε να την ανακαλέσετε οποτεδήποτε, χωρίς να επηρεάζεται η νομιμότητα της προηγούμενης επεξεργασίας.</p>
          <p>Για την άσκηση των δικαιωμάτων σας, γράψτε στο <a href="mailto:moswebgr@gmail.com">moswebgr@gmail.com</a>. Έχετε επίσης δικαίωμα υποβολής καταγγελίας στην Αρχή Προστασίας Δεδομένων Προσωπικού Χαρακτήρα (ΑΠΔΠΧ).</p>

          <h2 id="privacy-security">8. Ασφάλεια και σύνδεσμοι τρίτων</h2>
          <p>Λαμβάνονται κατάλληλα τεχνικά και οργανωτικά μέτρα για την προστασία των πληροφοριών. Καμία μετάδοση ή αποθήκευση δεδομένων στο διαδίκτυο δεν μπορεί, ωστόσο, να εγγυηθεί απόλυτη ασφάλεια. Η ιστοσελίδα μπορεί να περιλαμβάνει συνδέσμους προς τρίτους ιστοτόπους, για το περιεχόμενο και τις πρακτικές των οποίων το MOSWEB δεν είναι υπεύθυνο.</p>

          <h2 id="privacy-changes">9. Αλλαγές στην πολιτική</h2>
          <p>Η πολιτική μπορεί να τροποποιείται όταν αλλάζουν οι λειτουργίες, οι πάροχοι ή οι νομικές απαιτήσεις. Η ημερομηνία τελευταίας ενημέρωσης θα αναγράφεται στην αρχή της σελίδας.</p>
          <p>Για κάθε ερώτηση σχετικά με την παρούσα πολιτική: <a href="mailto:moswebgr@gmail.com">moswebgr@gmail.com</a>.</p>
        </section>}

        {currentPage === 'terms' && <section className="tech-about section-wrap legal-page terms-page-redesign">
          <div className="terms-hero">
            <div className="section-label"><span>06</span> / ΝΟΜΙΚΕΣ ΠΛΗΡΟΦΟΡΙΕΣ</div>
            <div className="terms-hero-copy">
              <span className="terms-eyebrow">MOSWEB / TERMS OF USE</span>
              <h1>Οι κανόνες της <span>ψηφιακής μας σχέσης.</span></h1>
              <p>Με σαφήνεια και διαφάνεια, συγκεντρώνουμε εδώ τους όρους που διέπουν την πρόσβαση και τη χρήση του MOSWEB.</p>
              <div className="terms-updated"><span></span> ΤΕΛΕΥΤΑΙΑ ΕΝΗΜΕΡΩΣΗ: 5 ΔΕΚΕΜΒΡΙΟΥ 2026</div>
            </div>
            <div className="terms-hero-symbol" aria-hidden="true"><span>TERMS</span><i>↗</i></div>
          </div>
          <div className="terms-principles">
            <div><b>01</b><strong>Δίκαιη χρήση</strong><small>Σεβασμός στην ιστοσελίδα και στους χρήστες.</small></div>
            <div><b>02</b><strong>Πνευματικά δικαιώματα</strong><small>Προστασία πρωτότυπου και τρίτου περιεχομένου.</small></div>
            <div><b>03</b><strong>Διαφάνεια</strong><small>Σαφείς πληροφορίες και υπεύθυνη ενημέρωση.</small></div>
          </div>
          <nav className="terms-index" aria-label="Περιεχόμενα όρων χρήσης">
            <div className="terms-index-heading"><strong>ΠΕΡΙΕΧΟΜΕΝΑ</strong><small>11 ενότητες</small></div>
            <div className="terms-index-links">
              <a href="#terms-scope"><b>01</b><span>Αντικείμενο</span><i>↗</i></a>
              <a href="#terms-use"><b>02</b><span>Επιτρεπτή χρήση</span><i>↗</i></a>
              <a href="#terms-ip"><b>03</b><span>Πνευματική ιδιοκτησία</span><i>↗</i></a>
              <a href="#terms-accuracy"><b>04</b><span>Ακρίβεια πληροφοριών</span><i>↗</i></a>
              <a href="#terms-guides"><b>05</b><span>Τεχνικοί οδηγοί</span><i>↗</i></a>
              <a href="#terms-advice"><b>06</b><span>Επαγγελματικές συμβουλές</span><i>↗</i></a>
              <a href="#terms-links"><b>07</b><span>Εξωτερικοί σύνδεσμοι</span><i>↗</i></a>
              <a href="#terms-ads"><b>08</b><span>Διαφημίσεις</span><i>↗</i></a>
              <a href="#terms-liability"><b>09</b><span>Ευθύνη</span><i>↗</i></a>
              <a href="#terms-changes"><b>10</b><span>Τροποποιήσεις</span><i>↗</i></a>
              <a href="#terms-law"><b>11</b><span>Δίκαιο & επικοινωνία</span><i>↗</i></a>
            </div>
          </nav>
          <div className="terms-intro">
            <span>ΠΡΙΝ ΞΕΚΙΝΗΣΕΤΕ</span>
            <p>Καλώς ήρθατε στο MOSWEB (<a href="https://www.mosweb.gr/">www.mosweb.gr</a>). Η πρόσβαση και η χρήση της ιστοσελίδας προϋποθέτουν ότι διαβάζετε και αποδέχεστε τους παρακάτω όρους. Αν δεν συμφωνείτε, παρακαλούμε να μην χρησιμοποιείτε την ιστοσελίδα.</p>
          </div>

          <h2 id="terms-scope">1. Αντικείμενο της ιστοσελίδας</h2>
          <p>Το MOSWEB είναι ανεξάρτητη ενημερωτική ιστοσελίδα τεχνολογικού περιεχομένου. Δημοσιεύει άρθρα, ειδήσεις, αναλύσεις, οδηγούς και πληροφορίες σχετικά με υπολογιστές, λογισμικό, κινητά, διαδίκτυο, ψηφιακές υπηρεσίες και συναφή θέματα. Το περιεχόμενο παρέχεται αποκλειστικά για γενική ενημέρωση.</p>

          <h2 id="terms-use">2. Επιτρεπτή χρήση</h2>
          <p>Ο επισκέπτης οφείλει να χρησιμοποιεί την ιστοσελίδα νόμιμα και με τρόπο που δεν παραβιάζει δικαιώματα τρίτων, δεν διαταράσσει τη λειτουργία της και δεν επιχειρεί μη εξουσιοδοτημένη πρόσβαση σε συστήματα, λογαριασμούς ή δεδομένα. Απαγορεύονται ενδεικτικά η εισαγωγή κακόβουλου κώδικα, η αυτοματοποιημένη κατάχρηση των υπηρεσιών και η απόπειρα παράκαμψης μέτρων ασφαλείας.</p>

          <h2 id="terms-ip">3. Πνευματική ιδιοκτησία</h2>
          <p>Τα κείμενα, η επιμέλεια, τα γραφικά, τα λογότυπα και τα λοιπά πρωτότυπα στοιχεία του MOSWEB προστατεύονται από την ισχύουσα νομοθεσία περί πνευματικής και βιομηχανικής ιδιοκτησίας, εκτός αν αναφέρεται διαφορετικά. Δεν επιτρέπεται η αναδημοσίευση, αναπαραγωγή ή εμπορική εκμετάλλευσή τους χωρίς προηγούμενη γραπτή άδεια, πέρα από τις χρήσεις που επιτρέπει ο νόμος.</p>
          <p>Επιτρέπεται η παράθεση σύντομων αποσπασμάτων για νόμιμους σκοπούς, με σαφή αναφορά στην πηγή και σύνδεσμο προς το αρχικό άρθρο, εφόσον δεν θίγονται δικαιώματα τρίτων. Εμπορικά σήματα, εικόνες ή υλικό τρίτων ανήκουν στους αντίστοιχους δικαιούχους τους.</p>

          <h2 id="terms-accuracy">4. Ακρίβεια και επικαιρότητα πληροφοριών</h2>
          <p>Καταβάλλεται προσπάθεια ώστε οι πληροφορίες να είναι χρήσιμες και ακριβείς κατά τον χρόνο δημοσίευσης. Η τεχνολογία, οι τιμές, οι εκδόσεις λογισμικού και οι διαδικτυακές υπηρεσίες μεταβάλλονται γρήγορα. Δεν παρέχεται εγγύηση ότι κάθε πληροφορία είναι πάντοτε πλήρης, επίκαιρη ή απαλλαγμένη από σφάλματα. Το MOSWEB μπορεί να διορθώνει, να ενημερώνει ή να αποσύρει περιεχόμενο χωρίς προηγούμενη ειδοποίηση.</p>

          <h2 id="terms-guides">5. Οδηγοί, τεχνικές οδηγίες και ευθύνη χρήστη</h2>
          <p>Οι οδηγοί και οι τεχνικές οδηγίες παρέχονται για ενημερωτικούς σκοπούς. Πριν εφαρμόσετε αλλαγές σε συσκευές, λειτουργικά συστήματα, δίκτυα ή αρχεία, φροντίστε να έχετε κατάλληλα αντίγραφα ασφαλείας και να αξιολογείτε αν οι οδηγίες ταιριάζουν στη δική σας συσκευή και έκδοση λογισμικού. Κάθε ενέργεια γίνεται με δική σας ευθύνη.</p>

          <h2 id="terms-advice">6. Δεν παρέχονται επαγγελματικές ή επενδυτικές συμβουλές</h2>
          <p>Το περιεχόμενο δεν αποτελεί εξατομικευμένη τεχνική, νομική, οικονομική, φορολογική ή επενδυτική συμβουλή. Αναφορές σε κρυπτονομίσματα, αγορές, τιμές ή χρηματοοικονομικά προϊόντα είναι αποκλειστικά ενημερωτικές και δεν αποτελούν προτροπή για αγορά ή πώληση. Πριν από σημαντικές αποφάσεις, απευθυνθείτε σε κατάλληλο επαγγελματία.</p>

          <h2 id="terms-links">7. Εξωτερικοί σύνδεσμοι και υπηρεσίες</h2>
          <p>Η ιστοσελίδα μπορεί να παραπέμπει σε εξωτερικούς ιστοτόπους, εργαλεία, πλατφόρμες ή υπηρεσίες. Οι σύνδεσμοι παρέχονται για διευκόλυνση. Το MOSWEB δεν ελέγχει και δεν εγγυάται τη διαθεσιμότητα, την ασφάλεια, την ακρίβεια ή το περιεχόμενο τρίτων ιστοτόπων και δεν ευθύνεται για τις δικές τους πράξεις ή πολιτικές.</p>

          <h2 id="terms-ads">8. Διαφημίσεις και εμπορικές αναφορές</h2>
          <p>Η ιστοσελίδα μπορεί να φιλοξενεί διαφημίσεις ή άλλο εμπορικό περιεχόμενο από τρίτους. Οι διαφημιζόμενοι και οι πάροχοι διαφημιστικών υπηρεσιών είναι υπεύθυνοι για το δικό τους περιεχόμενο και τις υπηρεσίες τους. Τυχόν χορηγούμενο περιεχόμενο ή εμπορική συνεργασία θα επισημαίνεται όπου απαιτείται από την ισχύουσα νομοθεσία.</p>

          <h2 id="terms-liability">9. Περιορισμός ευθύνης</h2>
          <p>Στο μέτρο που επιτρέπεται από τον νόμο, το MOSWEB δεν ευθύνεται για έμμεση ή αποθετική ζημία, απώλεια δεδομένων ή διακοπή εργασιών που προκύπτει από τη χρήση ή την αδυναμία χρήσης της ιστοσελίδας ή από την εξάρτηση από πληροφορίες της. Τίποτε στους παρόντες όρους δεν αποκλείει ή περιορίζει ευθύνη που δεν μπορεί νόμιμα να αποκλειστεί, ούτε θίγει τα δικαιώματα των καταναλωτών και τις αναγκαστικού δικαίου διατάξεις.</p>

          <h2 id="terms-changes">10. Διαθεσιμότητα και τροποποιήσεις</h2>
          <p>Το MOSWEB μπορεί να τροποποιεί, να αναστέλλει ή να διακόπτει προσωρινά λειτουργίες για λόγους συντήρησης, ασφάλειας ή αναβάθμισης. Οι παρόντες όροι μπορεί να ενημερώνονται. Η ημερομηνία τελευταίας ενημέρωσης εμφανίζεται στην αρχή της σελίδας και η συνέχιση της χρήσης μετά από αλλαγές συνιστά αποδοχή των νέων όρων, στο μέτρο που αυτό επιτρέπεται από τον νόμο.</p>

          <h2 id="terms-law">11. Εφαρμοστέο δίκαιο και επικοινωνία</h2>
          <p>Οι όροι διέπονται από το ελληνικό και το εφαρμοστέο ενωσιακό δίκαιο, με την επιφύλαξη των αναγκαστικών διατάξεων που προστατεύουν τον επισκέπτη ή καταναλωτή. Για ερωτήσεις ή αναφορές σχετικά με το περιεχόμενο, μπορείτε να επικοινωνήσετε στο <a href="mailto:moswebgr@gmail.com">moswebgr@gmail.com</a>.</p>
        </section>}

        {currentPage === 'contact' && <section className="tech-about section-wrap contact-page-redesign">
          <div className="contact-hero">
            <div className="section-label"><span>06</span> / ΕΠΙΚΟΙΝΩΝΙΑ</div>
            <div className="contact-hero-content">
              <span className="contact-eyebrow">MOSWEB / GET IN TOUCH</span>
              <h1>Η συζήτηση<br />ξεκινά <span>εδώ.</span></h1>
              <p>Έχεις κάποια ερώτηση, πρόταση ή παρατήρηση; Ο διαχειριστής του MOSWEB είναι διαθέσιμος μέσω email.</p>
              <a className="contact-main-cta" href="mailto:moswebgr@gmail.com">Στείλτε μας email <span aria-hidden="true">↗</span></a>
            </div>
            <div className="contact-graphic" aria-hidden="true"><div className="contact-graphic-ring"></div><span>@</span><i>✳</i></div>
            <div className="contact-hero-foot"><span>ΕΠΙΚΟΙΝΩΝΙΑ ΜΕ ΤΟ MOSWEB</span><span>ΑΚΟΥΜΕ ΤΙ ΕΧΕΤΕ ΝΑ ΠΕΙΤΕ</span></div>
          </div>
          <div className="contact-content-grid">
            <div className="contact-copy">
              <span className="contact-kicker">ΠΩΣ ΜΠΟΡΟΥΜΕ ΝΑ ΒΟΗΘΗΣΟΥΜΕ;</span>
              <h2>Κάθε μήνυμα<br />έχει τη θέση του.</h2>
              <p>Για ερωτήσεις σχετικά με το περιεχόμενο, προτάσεις θεμάτων, αναφορές για διορθώσεις ή θέματα συνεργασίας, επικοινωνήστε μαζί μας.</p>
            </div>
            <a className="contact-email-card" href="mailto:moswebgr@gmail.com">
              <span className="contact-email-icon" aria-hidden="true">✉</span>
              <span className="contact-email-label">EMAIL ΕΠΙΚΟΙΝΩΝΙΑΣ</span>
              <strong>moswebgr@gmail.com</strong>
              <span className="contact-email-action">Αποστολή μηνύματος <i aria-hidden="true">↗</i></span>
            </a>
          </div>
          <div className="contact-topics">
            <div><b>01</b><strong>Ερωτήσεις & προτάσεις</strong><span>Μοιραστείτε απορίες, ιδέες και θέματα που θα θέλατε να καλύψουμε.</span></div>
            <div><b>02</b><strong>Διορθώσεις άρθρων</strong><span>Ενημερώστε μας αν εντοπίσετε κάποιο λάθος ή χρειάζεται διευκρίνιση.</span></div>
            <div><b>03</b><strong>Συνεργασίες</strong><span>Για προτάσεις συνεργασίας και επαγγελματική επικοινωνία.</span></div>
          </div>
        </section>}

        {currentPage === 'about' && <section className="tech-about section-wrap">
          <div className="section-label"><span>04</span> / ΣΧΕΤΙΚΑ ΜΕ ΤΟ MOSWEB</div><h1>Ένας χώρος για <span>ανήσυχα μυαλά.</span></h1>
          <p>Το MOSWEB είναι ανεξάρτητο ελληνικό ψηφιακό μέσο ενημέρωσης για την τεχνολογία, την κυβερνοασφάλεια, το gaming, τα κρυπτονομίσματα και τις σημαντικές εξελίξεις του ψηφιακού κόσμου. Στόχος του είναι να εξηγεί τι συνέβη, γιατί έχει σημασία και τι γνωρίζουμε — αλλά και τι παραμένει ανεπιβεβαίωτο.</p>
          <h2>Δημιουργία και συντακτική ευθύνη</h2>
          <p>Το MOSWEB λειτουργεί ως ανεξάρτητο ψηφιακό μέσο ενημέρωσης. Η συντακτική ευθύνη περιλαμβάνει την επιλογή θεμάτων, τη διασταύρωση πληροφοριών, την επιμέλεια των κειμένων και την ενημέρωση των άρθρων όταν προκύπτουν νεότερα δεδομένα.</p>
          <h2>Τι δημοσιεύουμε</h2>
          <p>Δημοσιεύουμε ειδήσεις, επεξηγηματικά άρθρα, αναλύσεις και πρακτικούς οδηγούς. Προτεραιότητα έχουν η χρησιμότητα για τον αναγνώστη, η σαφής παρουσίαση των γεγονότων και η σύνδεση με πρωτογενείς ή αξιόπιστες πηγές. Δεν θεωρούμε την απλή αναδιατύπωση μιας ανακοίνωσης επαρκή προστιθέμενη αξία.</p>
          <h2>Διαφάνεια και διορθώσεις</h2>
          <p>Διαχωρίζουμε τα επιβεβαιωμένα γεγονότα από τις εκτιμήσεις και τις πληροφορίες που αποδίδονται σε τρίτες πηγές. Όταν εντοπίζεται ουσιαστικό λάθος, διορθώνουμε το άρθρο και, όπου χρειάζεται, διευκρινίζουμε τι άλλαξε. Για παρατηρήσεις, τεκμηριωμένες διορθώσεις ή ερωτήσεις, χρησιμοποιήστε τη <a href="/?page=contact">σελίδα επικοινωνίας</a>.</p>
          <a className="text-link" style={{ color: "#000000" }} href="/?page=contact">Επικοινωνήστε μαζί μας <Arrow /></a>
        </section>}

        </>}
      </main>

      <footer className="site-footer">
        <section className="footer-home-promo" aria-label="MOSWEB τεχνολογία και άρθρα">
          <h2>Όλα όσα συμβαίνουν στον ψηφιακό κόσμο.</h2>
          <p>Ειδήσεις, εξελίξεις, αναλύσεις και οδηγοί για την τεχνολογία, την επιστήμη, το διαδίκτυο και τον ψηφιακό κόσμο.</p>
          <a className="button button-dark" href="/?page=news">Δείτε όλα τα άρθρα <Arrow /></a>
        </section>
        <a className="brand footer-brand" href="/?page=home"><img className="brand-logo" src="/mosweb-logo.png" alt="MOSWEB" /></a>
        <p>Ελληνική ενημέρωση για τεχνολογία, gaming, κυβερνοασφάλεια, κρυπτονομίσματα και τον ψηφιακό κόσμο.</p>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} MosWeb. Με επιφύλαξη παντός δικαιώματος.</span><span className="footer-credit">Made by <strong>mosweb</strong></span><a href="/?page=news">ΑΡΘΡΑ</a><a href="/work">JOBS</a><a href="/?page=topics">ΚΑΤΗΓΟΡΙΕΣ</a><a href="/?page=contact">ΕΠΙΚΟΙΝΩΝΙΑ</a><a href="/?page=privacy">ΠΟΛΙΤΙΚΗ ΑΠΟΡΡΗΤΟΥ</a><a href="/?page=privacy#cookies" onClick={openCookieSettings}>ΡΥΘΜΙΣΕΙΣ COOKIES</a><a href="/?page=gdpr">GDPR</a><a href="/?page=terms">ΟΡΟΙ ΧΡΗΣΗΣ</a><a href="/rss.xml" download="mosweb-rss.xml" type="application/rss+xml" title="Κατεβάστε το RSS feed του MOSWEB">RSS / ΛΗΨΗ RSS</a></div>
        <div className="footer-social-row"><a className="footer-social-link" href="https://www.facebook.com/MosWebGR" target="_blank" rel="noopener noreferrer" aria-label="MOSWEB στο Facebook" title="Facebook.com/MosWebGR"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5v2.1H7v3.2h2.8V21h3.7Z"/></svg><span>FACEBOOK</span></a><a className="footer-social-link footer-instagram-link" href="https://www.instagram.com/mosweb.gr/" target="_blank" rel="noopener noreferrer" aria-label="MOSWEB στο Instagram" title="instagram.com/mosweb.gr"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/></svg><span>INSTAGRAM</span></a><a className="footer-social-link footer-x-link" href="https://x.com/moswebgr" target="_blank" rel="noopener noreferrer" aria-label="MOSWEB στο X" title="x.com/moswebgr"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.6 5.5 22H2.4l7.3-8.4L1.9 2h6.5l4.5 6.8zm-1.1 18h1.7L7.4 3.9H5.6z"/></svg></a><a className="footer-social-link footer-youtube-link" href="https://www.youtube.com/@mosweb-net" target="_blank" rel="noopener noreferrer" aria-label="MOSWEB στο YouTube" title="youtube.com/@mosweb-net"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z"/></svg><span>YOUTUBE</span></a></div>
      </footer>
    </div>
  )
}

export default App
