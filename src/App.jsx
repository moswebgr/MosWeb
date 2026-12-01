import { useEffect, useState } from 'react'
import mosweb from './assets/mosweb.jpg'
import './App.css'

function Arrow() {
  return <span aria-hidden="true" className="arrow">↗</span>
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const currentPage = new URLSearchParams(window.location.search).get('page') || 'home'
  const [networkInfo, setNetworkInfo] = useState(null)
  const [networkError, setNetworkError] = useState(false)

  useEffect(() => {
    if (currentPage !== 'home') return
    const controller = new AbortController()
    fetch('https://ipapi.co/json/', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('Network lookup failed')
        return response.json()
      })
      .then((data) => setNetworkInfo(data))
      .catch((error) => {
        if (error.name !== 'AbortError') setNetworkError(true)
      })
    return () => controller.abort()
  }, [currentPage])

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
        <a className="brand" href="/?page=home" aria-label="MosWeb home" onClick={closeMenu}>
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
            <a href="/?page=home" onClick={closeMenu}><span>01</span> Home <Arrow /></a>
            <a href="/?page=work" onClick={closeMenu}><span>02</span> Portfolio <Arrow /></a>
            <a href="/?page=about" onClick={closeMenu}><span>03</span> About <Arrow /></a>
            <a href="/?page=approach" onClick={closeMenu}><span>04</span> Approach <Arrow /></a>
          </nav>
          <div className="fullscreen-menu-bottom">
            <a href="mailto:basilismoskofidis@gmail.com" onClick={closeMenu}>Let’s talk <Arrow /></a>
          </div>
        </div>
      </div>

      <main id="top">
        {currentPage === 'home' && <section className="hero section-wrap">
          <video className="hero-background-video" autoPlay muted loop playsInline preload="metadata" aria-hidden="true">
            <source src="/home-background.mp4" type="video/mp4" />
          </video>
          <div className="hero-copy">
            <div className="availability"><span className="availability-dot" /> MosWeb</div>
            <h1>I build digital<br /><span>things that matter.</span></h1>
            <p className="hero-lede">I’m a developer building Android and iOS applications, as well as WordPress websites, with a specialization in JavaScript frameworks.</p>
            <div className="hero-actions">
              <a className="button button-dark" href="/?page=work">Explore my portfolio <Arrow /></a>
              <a className="text-link" href="mailto:basilismoskofidis@gmail.com">Start a conversation <span aria-hidden="true">↗</span></a>
            </div>
          </div>
          <div className="hero-art" aria-label="Abstract geometric artwork representing digital ideas" role="img">
            <div className="art-grid" />
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />
            <div className="art-core"><img src={mosweb} alt="MosWeb logo" /></div>
            <div className="art-chip chip-one">DESIGN</div>
            <div className="art-chip chip-two">BUILD</div>
            <div className="art-chip chip-three">REFINE</div>
            <div className="art-spark">✳</div>
          </div>
          <div className="hero-bottom">
          </div>
        </section>}

        {currentPage === 'about' && <section className="intro section-wrap" id="about">
          <div className="section-label"><span>01</span> / ABOUT ME</div>
          <div className="intro-content">
            <h2>Android and iOS apps and WordPress websites, built <span>with a focus on JavaScript frameworks.</span></h2>
            <p>I’m Vasilis Moskofidis, a developer who builds Android and iOS applications, as well as WordPress websites. My main area of specialization is JavaScript frameworks, which I use to build modern, interactive web applications. I enjoy creating practical software and digital experiences with clear, user-friendly interfaces.</p>
          </div>
        </section>}

        {currentPage === 'work' && <section className="work-section section-wrap" id="work">
          <div className="section-topline">
            <div>
              <div className="section-label"><span>02</span> / PORTFOLIO</div>
              <h2>My work, <span>in focus.</span></h2>
            </div>
            <p>A selection of my development work across Android, iOS, WordPress, and JavaScript.</p>
          </div>

          <div className="project-grid-heading"><span>DEVELOPMENT FOCUS</span><span>PORTFOLIO</span></div>
          <div className="project-grid">
            <article className="product-card">
              <div className="product-card-top"><div className="product-brand-icons" aria-label="Android and Apple logos">
                <img src="https://cdn.simpleicons.org/android/3DDC84" alt="Android" />
                <img src="https://cdn.simpleicons.org/apple/FFFFFF" alt="Apple" />
              </div><span className="product-number">01</span></div>
              <div className="product-category">MOBILE DEVELOPMENT</div>
              <h3>Android &amp; iOS</h3>
              <p>Mobile application development for Android and iOS platforms.</p>
              <span className="product-status">DEVELOPMENT</span>
            </article>
            <article className="product-card">
              <div className="product-card-top"><div className="product-brand-icons" aria-label="WordPress logo">
                <img src="https://cdn.simpleicons.org/wordpress/21759B" alt="WordPress" />
              </div><span className="product-number">02</span></div>
              <div className="product-category">WEBSITE DEVELOPMENT</div>
              <h3>WordPress</h3>
              <p>Website development and customization using WordPress.</p>
              <span className="product-status">DEVELOPMENT</span>
            </article>
            <article className="product-card">
              <div className="product-card-top"><div className="product-brand-icons" aria-label="JavaScript and PHP logos">
                <img src="https://cdn.simpleicons.org/javascript/F7DF1E" alt="JavaScript" />
                <img src="https://cdn.simpleicons.org/php/777BB4" alt="PHP" />
              </div><span className="product-number">03</span></div>
              <div className="product-category">WEB DEVELOPMENT</div>
              <h3>JavaScript &amp; PHP</h3>
              <p>Modern web development with JavaScript frameworks and PHP.</p>
              <span className="product-status">SPECIALIZATION</span>
            </article>
          </div>
        </section>}

        {currentPage === 'approach' && <section className="approach-section" id="process">
          <div className="section-wrap approach-inner">
            <div className="section-label"><span>03</span> / HOW WE THINK</div>
            <div className="approach-copy"><h2>Less noise.<br /><span>More meaning.</span></h2><p>We believe the best digital experiences don’t need to shout. They need to solve the right problem, respect people’s time, and make the complex feel clear.</p><a className="button button-dark" href="mailto:basilismoskofidis@gmail.com">Explore my open-source work <Arrow /></a></div>
            <div className="principles"><div><span>01</span><h3>Purpose first</h3><p>Start with the problem, not the trend.</p></div><div><span>02</span><h3>Clarity in every detail</h3><p>Make every screen feel considered.</p></div><div><span>03</span><h3>Built to be useful</h3><p>Real functionality, not just a pretty surface.</p></div></div>
          </div>
        </section>}

        {currentPage === 'home' && <section className="network-section section-wrap" aria-labelledby="network-title">
          <div className="network-heading">
            <div className="section-label"><span>05</span> / NETWORK CHECK</div>
            <h2 id="network-title">Your network<span>.</span></h2>
            <p>Public network details visible to this website.</p>
          </div>
          <div className="network-grid" aria-live="polite">
            <div className="network-item"><span>PUBLIC IP ADDRESS</span><strong>{networkInfo?.ip || (networkError ? 'Unavailable' : 'Checking…')}</strong></div>
            <div className="network-item"><span>INTERNET PROVIDER</span><strong>{networkInfo?.org || networkInfo?.asn || (networkError ? 'Unavailable' : 'Checking…')}</strong></div>
            <div className="network-item"><span>APPROXIMATE LOCATION</span><strong>{networkInfo ? [networkInfo.city, networkInfo.region, networkInfo.country_name].filter(Boolean).join(', ') : (networkError ? 'Unavailable' : 'Checking…')}</strong></div>
            <div className="network-item"><span>ROUTER NAME / LOCAL IP</span><strong>Not exposed by browser</strong></div>
          </div>
          <p className="network-note">Your router’s name and private gateway address are not normally accessible to websites. Location is approximate and based on your public IP.</p>
        </section>}

        {currentPage === 'home' && <section className="contact-section section-wrap">
          <div className="contact-orb" aria-hidden="true">✳</div>
          <div><div className="section-label"><span>04</span> / NEXT UP</div><h2>Interested in what I build?<br /><span>Explore my projects.</span></h2></div>
          <a className="button button-dark" href="mailto:basilismoskofidis@gmail.com">Contact me <Arrow /></a>
        </section>}
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="/?page=home"><img src={mosweb} alt="" /><span>MOS<span className="brand-accent">WEB</span></span></a>
        <p>Android applications, WordPress websites, and JavaScript development.</p>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} MosWeb. All rights reserved.</span><span className="footer-credit">Made by <strong>Vasilis Moskofidis</strong></span><a href="/?page=home">BACK TO TOP ↑</a><a href="mailto:basilismoskofidis@gmail.com">CONTACT</a></div>
      </footer>
    </div>
  )
}

export default App
