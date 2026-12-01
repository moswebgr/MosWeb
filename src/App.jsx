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
    title: 'What Is Windows PE (WinPE), and When Should You Use It?',
    category: 'Windows & WinPE',
    type: 'FUNDAMENTALS',
    read: '6 MIN READ',
    excerpt: 'A lightweight environment for installing, deploying, and repairing Windows — and why it is different from a full desktop operating system.',
    body: [
      'Windows Preinstallation Environment (Windows PE, or WinPE) is a small operating system designed to help technicians prepare computers, deploy Windows, and troubleshoot systems that cannot start normally.',
      'From WinPE, you can partition and format drives, apply Windows images, run deployment scripts, load storage or network drivers, and access recovery tools. It can start from USB media, an ISO image, or a network-based deployment environment.',
      'WinPE is not intended to be a general-purpose desktop operating system. It is a temporary technical environment for deployment and recovery, with a deliberately limited feature set.',
      'For most users, the supported way to get started is to build WinPE using Microsoft’s Windows Assessment and Deployment Kit (ADK) and its separate WinPE add-on.'
    ],
    source: 'https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/winpe-intro?view=windows-11',
    sourceLabel: 'Microsoft Learn: Windows PE overview'
  },
  {
    slug: 'create-bootable-winpe-usb',
    title: 'How to Create a Bootable WinPE USB Drive',
    category: 'Windows & WinPE',
    type: 'HOW-TO',
    read: '5 MIN READ',
    excerpt: 'Prepare bootable Windows PE media with Microsoft’s official deployment tools.',
    body: [
      'To create official WinPE media, install the Windows ADK with the Deployment Tools feature, then install the matching Windows PE add-on. Use versions appropriate for the Windows releases and hardware you plan to support.',
      'Open the Deployment and Imaging Tools Environment as an administrator and create a working set of WinPE files for your target architecture.',
      'Run the command copype amd64 C:\\WinPE_amd64 to create a 64-bit working directory. Connect a USB drive and carefully identify its drive letter before creating bootable media.',
      'Use MakeWinPEMedia /UFD C:\\WinPE_amd64 P: to prepare the USB drive, replacing P: with the correct drive letter. This process formats the selected drive, so verify it before proceeding.',
      'You can create an ISO instead with MakeWinPEMedia /ISO C:\\WinPE_amd64 C:\\WinPE_amd64.iso. Test the resulting media in a virtual machine before relying on it on physical hardware.'
    ],
    source: 'https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/winpe-create-usb-bootable-drive?view=windows-11',
    sourceLabel: 'Microsoft Learn: Create bootable WinPE media'
  },
  {
    slug: 'customize-winpe-drivers-powershell',
    title: 'Customizing WinPE: Drivers, PowerShell, and Optional Components',
    category: 'Windows & WinPE',
    type: 'DEEP DIVE',
    read: '5 MIN READ',
    excerpt: 'Add the drivers and optional components your workflow needs while keeping your image lean.',
    body: [
      'A standard WinPE image is intentionally minimal. You can customize it by mounting its boot.wim image and adding suitable drivers, updates, language resources, or optional components.',
      'Drivers matter when WinPE cannot see a storage controller or connect to a network adapter. Add the correct driver package for the hardware and architecture you support, then test on representative devices.',
      'PowerShell is not included in every basic WinPE image. To use it, add the required optional components from the matching WinPE add-on and follow Microsoft’s documented dependency order.',
      'More packages are not automatically better. Extra components increase image size and can affect boot time. Start with the smallest set of features your deployment or recovery process actually requires.'
    ],
    source: 'https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/winpe-mount-and-customize?view=windows-11',
    sourceLabel: 'Microsoft Learn: Mount and customize WinPE'
  },
  {
    slug: 'winpe-deployment-troubleshooting',
    title: 'WinPE Troubleshooting: Storage, Network, and Boot Issues',
    category: 'Windows & WinPE',
    type: 'TROUBLESHOOTING',
    read: '4 MIN READ',
    excerpt: 'A practical checklist for diagnosing common problems when a WinPE environment starts.',
    body: [
      'If WinPE starts but cannot see the internal drive, check whether the required storage controller driver is present. The driver must match the target hardware and the architecture of the boot image.',
      'If network access is unavailable, confirm that the network adapter is supported and that its driver has loaded. You can then check whether the environment has received the expected network configuration.',
      'When a device will not boot from your media, verify the firmware boot mode, the media architecture, and the way the USB or ISO was created. Testing in a virtual machine can help separate media problems from hardware-specific issues.',
      'Keep troubleshooting logs somewhere persistent. Files stored only in the temporary WinPE session may not survive a reboot.'
    ],
    source: 'https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/winpe-intro?view=windows-11',
    sourceLabel: 'Microsoft Learn: Windows PE overview'
  },
  {
    slug: 'linux-live-usb-guide',
    title: 'Linux Live USBs: A Safe Way to Explore a Distribution',
    category: 'Linux',
    type: 'GUIDE',
    read: '5 MIN READ',
    excerpt: 'Try a Linux distribution, check hardware compatibility, or access recovery tools without installing it first.',
    body: [
      'A Linux live USB lets you boot a computer into a temporary Linux environment without replacing the operating system already installed on its internal drive.',
      'Choose a distribution and download its ISO from the project’s official website. When available, verify the download checksum before writing it to a USB drive.',
      'Use a trusted USB imaging utility to write the ISO to your flash drive. The process normally erases the selected USB device, so double-check the target drive before starting.',
      'Boot from the USB using your computer’s boot menu. You can explore the desktop, test Wi-Fi and other hardware, and decide whether the distribution suits your needs before installing anything.'
    ],
    source: 'https://ubuntu.com/tutorials/try-ubuntu-before-you-install',
    sourceLabel: 'Ubuntu: Try Ubuntu before you install'
  },
  {
    slug: 'choosing-linux-distribution',
    title: 'How to Choose a Linux Distribution',
    category: 'Linux',
    type: 'EXPLAINER',
    read: '4 MIN READ',
    excerpt: 'Understand desktop environments, release models, hardware needs, and support before choosing a distro.',
    body: [
      'There is no single best Linux distribution for everyone. A good choice depends on your hardware, experience, preferred desktop, software needs, and how much maintenance you want to handle.',
      'For a first installation, look for a distribution with clear documentation, a friendly installer, and a predictable update process. Try its live environment first if one is available.',
      'Consider whether you prefer long-term support releases or a faster-moving release model. Also check that the applications and hardware drivers you rely on are available.',
      'The best test is practical: use the live session, connect your devices, try the desktop, and read the project’s installation and support documentation.'
    ],
    source: 'https://www.kernel.org/',
    sourceLabel: 'The Linux Kernel Archives'
  },
  {
    slug: 'javascript-frameworks-explained',
    title: 'JavaScript Frameworks: What They Do and When to Use Them',
    category: 'Web Development',
    type: 'EXPLAINER',
    read: '6 MIN READ',
    excerpt: 'A clear introduction to component-based interfaces, routing, state, and the wider JavaScript ecosystem.',
    body: [
      'JavaScript frameworks and libraries help developers structure interactive web applications. They provide conventions and reusable tools for building interfaces that would otherwise become difficult to maintain as they grow.',
      'Component-based development divides an interface into smaller pieces that can be reused and tested. Routing maps URLs to views, while state management helps an application keep track of changing data.',
      'The right tool depends on the project. Consider the size of the application, performance requirements, team familiarity, ecosystem, accessibility needs, and long-term maintenance.',
      'A framework does not replace good fundamentals. Understanding JavaScript, HTML, CSS, browser behavior, and HTTP remains essential.'
    ],
    source: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
    sourceLabel: 'MDN: JavaScript'
  },
  {
    slug: 'wordpress-security-basics',
    title: 'WordPress Security Basics Every Site Owner Should Know',
    category: 'WordPress',
    type: 'CHECKLIST',
    read: '5 MIN READ',
    excerpt: 'Simple maintenance habits that help reduce risk and keep a WordPress website healthy.',
    body: [
      'Keeping WordPress secure is an ongoing maintenance task. Start by keeping the WordPress core, themes, and plugins updated, and remove extensions that are no longer needed.',
      'Use unique passwords and enable multi-factor authentication where available. Give each account only the permissions it needs, and avoid using an administrator account for everyday publishing.',
      'Maintain regular backups and make sure you know how to restore them. A backup that has never been tested may not help when you need it.',
      'Use reputable hosting, HTTPS, and a careful plugin selection process. Security is strongest when updates, access control, backups, and monitoring work together.'
    ],
    source: 'https://wordpress.org/documentation/article/hardening-wordpress/',
    sourceLabel: 'WordPress Documentation: Hardening WordPress'
  },
  {
    slug: 'android-ios-app-testing',
    title: 'Testing Mobile Apps Across Android and iOS',
    category: 'Mobile',
    type: 'DEVELOPMENT',
    read: '4 MIN READ',
    excerpt: 'A practical look at device coverage, screen sizes, permissions, and release checks.',
    body: [
      'Testing a mobile application means more than confirming that it opens. Devices differ in screen size, operating system version, performance, permissions, and manufacturer-specific behavior.',
      'Start with the main user journeys and test them on representative devices or simulators. Include small and large screens, slow network conditions, and interrupted sessions.',
      'Check permission prompts, notifications, deep links, accessibility, and how the app behaves when it moves between foreground and background.',
      'Before release, verify signing and build configuration, review crash reports, and test the exact production build rather than relying only on a development version.'
    ],
    source: 'https://developer.android.com/docs',
    sourceLabel: 'Android Developers'
  }
]

const topics = ['Windows & WinPE', 'Linux', 'Web Development', 'WordPress', 'Mobile']

function App() {
  return window.location.pathname === '/admin' ? <Admin /> : <Site />
}

function Site() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [publishedArticles, setPublishedArticles] = useState([])
  const siteArticles = [...publishedArticles, ...siteArticles.filter((article) => !publishedArticles.some((published) => published.slug === article.slug))]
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
            <a href="/" onClick={closeMenu}><span>01</span> Home <Arrow /></a>
            <a href="/?page=blog" onClick={closeMenu}><span>02</span> Articles <Arrow /></a>
            <a href="/?page=topics" onClick={closeMenu}><span>03</span> Topics <Arrow /></a>
            <a href="/?page=about" onClick={closeMenu}><span>04</span> About <Arrow /></a>
          </nav>
          <div className="fullscreen-menu-bottom">
            <a href="mailto:basilismoskofidis@gmail.com" onClick={closeMenu}>Let’s talk <Arrow /></a>
          </div>
        </div>
      </div>

      <main id="top">

        {currentPage === 'home' && <section className="tech-home section-wrap">
          <div className="tech-home-kicker"><span className="availability-dot" /> INDEPENDENT TECHNOLOGY PUBLICATION <span>EST. MOSWEB</span></div>
          <div className="tech-home-heading">
            <h1>Technology, <span>without the noise.</span></h1>
            <p>Practical guides, explainers, and notes on Windows, WinPE, Linux, software, and the web.</p>
            <a className="button button-dark" href="/?page=blog">Explore all articles <Arrow /></a>
          </div>
          <div className="tech-section-heading"><div><div className="section-label"><span>01</span> / THE LATEST</div><h2>Featured <span>articles.</span></h2></div><a href="/?page=blog">VIEW ALL ARTICLES <Arrow /></a></div>
          <div className="tech-article-grid">
            {siteArticles.slice(0, 4).map((article, index) => <a className={index === 0 ? 'tech-article-card featured' : 'tech-article-card'} href={`/?page=article&slug=${article.slug}`} key={article.slug}>
              <div className="tech-card-art"><span>{String(index + 1).padStart(2, '0')}</span><span className="tech-card-symbol">{['⌘', '⌁', '</>', '▣'][index]}</span></div>
              <div className="tech-card-meta"><span>{article.category}</span><span>{article.read}</span></div>
              <h3>{article.title}</h3><p>{article.excerpt}</p><span className="tech-card-link">READ ARTICLE <Arrow /></span>
            </a>)}
          </div>
          <div className="tech-topics-strip"><div className="section-label"><span>02</span> / EXPLORE BY TOPIC</div><div className="tech-topic-links">{topics.map((topic) => <a key={topic} href={`/?page=blog&category=${encodeURIComponent(topic)}`}>{topic} <Arrow /></a>)}</div></div>
        </section>}

        {currentPage === 'blog' && <section className="tech-listing section-wrap">
          <div className="section-label"><span>02</span> / THE ARCHIVE</div>
          <div className="tech-page-heading"><h1>{selectedCategory || 'All articles'}<span>.</span></h1><p>Guides, tutorials, and technical explainers from MosWeb.</p></div>
          <div className="tech-filter-row"><a className={!selectedCategory ? 'active' : ''} href="/?page=blog">All topics</a>{topics.map((topic) => <a className={selectedCategory === topic ? 'active' : ''} key={topic} href={`/?page=blog&category=${encodeURIComponent(topic)}`}>{topic}</a>)}</div>
          <div className="tech-article-grid archive-grid">
            {siteArticles.filter((article) => !selectedCategory || article.category === selectedCategory).map((article, index) => <a className="tech-article-card" href={`/?page=article&slug=${article.slug}`} key={article.slug}>
              <div className="tech-card-art"><span>{String(index + 1).padStart(2, '0')}</span><span className="tech-card-symbol">{['⌘', '⌁', '</>', '▣'][index % 4]}</span></div>
              <div className="tech-card-meta"><span>{article.category}</span><span>{article.read}</span></div>
              <h3>{article.title}</h3><p>{article.excerpt}</p><span className="tech-card-link">READ ARTICLE <Arrow /></span>
            </a>)}
          </div>
          {siteArticles.filter((article) => !selectedCategory || article.category === selectedCategory).length === 0 && <p className="tech-empty">No articles in this topic yet.</p>}
        </section>}

        {currentPage === 'article' && selectedArticle && <article className="tech-article-page section-wrap">
          <a className="tech-back-link" href="/?page=blog">← BACK TO ARTICLES</a>
          <div className="section-label"><span>ARTICLE</span> / {selectedArticle.type}</div>
          <div className="tech-article-header"><div className="tech-card-meta"><span>{selectedArticle.category}</span><span>{selectedArticle.read}</span></div><h1>{selectedArticle.title}</h1><p>{selectedArticle.excerpt}</p></div>
          <div className="tech-article-content">{selectedArticle.body.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
          <div className="tech-article-reference"><span>FURTHER READING</span><a href={selectedArticle.source} target="_blank" rel="noreferrer">{selectedArticle.sourceLabel} <Arrow /></a></div>
          <a className="tech-back-link bottom" href="/?page=blog">← MORE ARTICLES</a>
        </article>}
        {currentPage === 'article' && !selectedArticle && <section className="tech-listing section-wrap"><h1>Article not found.</h1><a href="/?page=blog">Browse all articles <Arrow /></a></section>}

        {currentPage === 'topics' && <section className="tech-listing section-wrap">
          <div className="section-label"><span>03</span> / TOPIC INDEX</div><div className="tech-page-heading"><h1>Explore <span>topics.</span></h1><p>Browse the subjects covered on the MosWeb technology blog.</p></div>
          <div className="tech-topic-directory">{topics.map((topic, index) => <a key={topic} href={`/?page=blog&category=${encodeURIComponent(topic)}`}><span>{String(index + 1).padStart(2, '0')}</span><strong>{topic}</strong><small>{siteArticles.filter((article) => article.category === topic).length} ARTICLES</small><Arrow /></a>)}</div>
        </section>}

        {currentPage === 'about' && <section className="tech-about section-wrap">
          <div className="section-label"><span>04</span> / ABOUT MOSWEB</div><h1>A place for <span>curious minds.</span></h1>
          <p>MosWeb is an independent technology blog by Vasilis Moskofidis, sharing practical knowledge, tutorials, and clear explanations about computers and software.</p>
          <p>The blog focuses on Windows and WinPE, Linux, web development, WordPress, and mobile technology. The goal is simple: make technical topics easier to understand and useful in real situations.</p>
          <a className="text-link" href="mailto:basilismoskofidis@gmail.com">Get in touch <Arrow /></a>
        </section>}

      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="/?page=home"><img src={mosweb} alt="" /><span>MOS<span className="brand-accent">WEB</span></span></a>
        <p>An independent technology blog covering Windows, WinPE, Linux, software, and web development.</p>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} MosWeb. All rights reserved.</span><span className="footer-credit">Made by <strong>Vasilis Moskofidis</strong></span><a href="/?page=blog">ARTICLES</a><a href="/?page=topics">TOPICS</a><a href="mailto:basilismoskofidis@gmail.com">CONTACT</a></div>
      </footer>
    </div>
  )
}

export default App
