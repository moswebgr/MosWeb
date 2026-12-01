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
            <a href="/?page=blog" onClick={closeMenu}><span>05</span> Blog <Arrow /></a>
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


        {currentPage === 'blog' && <section className="blog-section section-wrap" id="blog">
          <div className="blog-intro">
            <div className="section-label"><span>05</span> / MOSWEB BLOG</div>
            <h1>Notes on <span>Windows PE.</span></h1>
            <p>Practical guides and technical notes about Windows Preinstallation Environment — from bootable media to customization, deployment, and recovery.</p>
            <div className="blog-meta-line"><span>WINDOWS PE / WINPE</span><span>TECHNICAL ARTICLES</span></div>
          </div>

          <div className="blog-articles">
            <article className="blog-article blog-article-featured">
              <div className="blog-article-top"><span>01 / FUNDAMENTALS</span><span>6 MIN READ</span></div>
              <h2>What Is Windows PE (WinPE), and When Should You Use It?</h2>
              <p className="blog-summary">A lightweight environment for installing, deploying, and repairing Windows — not a replacement for your everyday operating system.</p>
              <div className="blog-body">
                <p>Windows Preinstallation Environment (Windows PE, or WinPE) is a small operating system designed to help technicians and IT professionals prepare computers, deploy Windows, and troubleshoot systems that cannot start normally.</p>
                <p>From WinPE, you can partition and format drives, apply Windows images, run deployment scripts, load storage or network drivers, and access recovery tools. It can start from a USB drive, an ISO image, or a virtual hard disk, and it can run from memory without needing an installed copy of Windows on the target drive.</p>
                <h3>What WinPE is not</h3>
                <p>WinPE is not intended to be a general-purpose desktop operating system. It is a temporary technical environment for deployment and recovery. Changes made during a session are normally lost when the computer restarts unless you deliberately save data to another location or customize the image.</p>
                <p>For most users, the best way to get started is to build WinPE using Microsoft's Windows Assessment and Deployment Kit (ADK) and its separate WinPE add-on.</p>
              </div>
              <a className="blog-source" href="https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/winpe-intro?view=windows-11" target="_blank" rel="noreferrer">Microsoft Learn: Windows PE overview <Arrow /></a>
            </article>

            <article className="blog-article">
              <div className="blog-article-top"><span>02 / GETTING STARTED</span><span>5 MIN READ</span></div>
              <h2>How to Create a Bootable WinPE USB Drive</h2>
              <p className="blog-summary">The basic workflow for preparing WinPE media with Microsoft's official deployment tools.</p>
              <div className="blog-body">
                <p>To create official WinPE media, install the Windows ADK with the Deployment Tools feature, then install the matching Windows PE add-on. Use an ADK and WinPE add-on version appropriate for the Windows versions and hardware you plan to support.</p>
                <p>Open the Deployment and Imaging Tools Environment as an administrator. Create a working set of WinPE files with the architecture you need:</p>
                <pre><code>copype amd64 C:\\WinPE_amd64</code></pre>
                <p>Connect a USB drive and identify its drive letter carefully. The following command formats the selected USB drive and creates bootable media, so double-check the drive letter before running it:</p>
                <pre><code>MakeWinPEMedia /UFD C:\\WinPE_amd64 P:</code></pre>
                <p>Replace <code>P:</code> with the actual USB drive letter on your computer. You can also create an ISO instead of a USB drive:</p>
                <pre><code>MakeWinPEMedia /ISO C:\\WinPE_amd64 C:\\WinPE_amd64.iso</code></pre>
                <p>Boot a test computer or virtual machine from the media to confirm that it starts correctly. If the device uses UEFI, boot the media in the appropriate UEFI mode.</p>
              </div>
              <a className="blog-source" href="https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/winpe-create-usb-bootable-drive?view=windows-11" target="_blank" rel="noreferrer">Microsoft Learn: Create bootable WinPE media <Arrow /></a>
            </article>

            <article className="blog-article">
              <div className="blog-article-top"><span>03 / CUSTOMIZATION</span><span>5 MIN READ</span></div>
              <h2>Customizing WinPE: Drivers, PowerShell, and Optional Components</h2>
              <p className="blog-summary">Add only the components your workflow needs, and keep the image as lean as possible.</p>
              <div className="blog-body">
                <p>A standard WinPE image is intentionally minimal. You can customize it by mounting its <code>boot.wim</code> image and adding suitable drivers, updates, language resources, or optional components.</p>
                <p>Drivers are particularly important when WinPE cannot see a computer's storage controller or cannot connect to its network. Add the correct driver package for the hardware and architecture you are supporting, then test the image on the target devices.</p>
                <p>PowerShell is not included in every basic WinPE image. To use it, add the required optional components from the matching WinPE add-on. These components have dependencies, so follow Microsoft's component reference and add prerequisites in the correct order.</p>
                <h3>Keep the image focused</h3>
                <p>More packages are not automatically better. Extra components increase image size and can affect boot time. Start with the smallest set of drivers and features that your deployment or recovery process actually requires, then validate the result before using it broadly.</p>
              </div>
              <a className="blog-source" href="https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/winpe-mount-and-customize?view=windows-11" target="_blank" rel="noreferrer">Microsoft Learn: Mount and customize WinPE <Arrow /></a>
            </article>

            <article className="blog-article">
              <div className="blog-article-top"><span>04 / DEPLOYMENT</span><span>4 MIN READ</span></div>
              <h2>WinPE and Windows Deployment: A Practical Starting Point</h2>
              <p className="blog-summary">Understand the role WinPE plays before you build an automated installation workflow.</p>
              <div className="blog-body">
                <p>WinPE provides the environment in which deployment tools and scripts can prepare a computer and apply a Windows image. A typical workflow may initialize networking, prepare disk partitions, make a deployment share or file server accessible, and apply a captured image.</p>
                <p>Startup automation commonly begins with <code>Startnet.cmd</code>. The <code>wpeinit</code> command initializes the WinPE environment and helps configure Plug and Play devices and networking. Additional commands or scripts can then run as part of your process.</p>
                <p>Before automating deployment, test each stage manually: confirm that the correct disk is selected, verify network access, check that the image matches the target architecture, and make sure the required drivers and optional components are present. A small test workflow is easier to troubleshoot than a large script that performs every step at once.</p>
              </div>
              <a className="blog-source" href="https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/winpe-intro?view=windows-11" target="_blank" rel="noreferrer">Microsoft Learn: WinPE capabilities and tools <Arrow /></a>
            </article>

            <article className="blog-article">
              <div className="blog-article-top"><span>05 / TROUBLESHOOTING</span><span>4 MIN READ</span></div>
              <h2>Common WinPE Limitations You Should Know</h2>
              <p className="blog-summary">Avoid common surprises when using a temporary preinstallation environment.</p>
              <div className="blog-body">
                <p>WinPE is designed for deployment and recovery, so it does not behave like a full Windows installation. It has a limited feature set, and some capabilities — such as PowerShell, BitLocker management, or particular network functions — require optional components.</p>
                <p>By default, changes made inside a WinPE session are not persistent across a reboot. Save logs, scripts, and recovered files to an external drive or network location if you need to keep them.</p>
                <p>Also remember that the default WinPE media uses FAT32, which has a 4 GB maximum individual file size. This matters when you are planning media that must contain large Windows image files. Microsoft's documentation describes supported approaches for using a USB drive with a separate WIM file or another suitable layout.</p>
                <p>Finally, use the correct boot mode and architecture for the target device. If a machine cannot see its disk or network adapter, check whether the appropriate driver is included in the image.</p>
              </div>
              <a className="blog-source" href="https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/winpe-intro?view=windows-11" target="_blank" rel="noreferrer">Microsoft Learn: WinPE limitations <Arrow /></a>
            </article>
          </div>
          <div className="blog-footer-note"><span>KEEP LEARNING</span><p>For the latest supported procedures, always check the official Microsoft documentation linked in each article.</p></div>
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
