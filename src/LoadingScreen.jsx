import { useEffect, useState } from 'react'
import './LoadingScreen.css'

export default function LoadingScreen() {
  const [leaving, setLeaving] = useState(false)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    const leaveTimer = window.setTimeout(() => setLeaving(true), 850)
    const hideTimer = window.setTimeout(() => setHidden(true), 1320)
    return () => {
      window.clearTimeout(leaveTimer)
      window.clearTimeout(hideTimer)
    }
  }, [])

  if (hidden) return null

  return (
    <div className={`mw-loading-screen${leaving ? ' is-leaving' : ''}`} role="status" aria-label="Το MOSWEB φορτώνει">
      <div className="mw-loader-content">
        <img className="mw-loader-logo" src="/mosweb-logo.png" alt="MOSWEB" />
        <div className="mw-loader-rule"><span /></div>
        <p>Ο ΨΗΦΙΑΚΟΣ ΚΟΣΜΟΣ, ΜΕ ΜΙΑ ΜΑΤΙΑ.</p>
        <div className="mw-loader-spinner" aria-hidden="true"><span /></div>
        <span className="mw-loader-caption">LOADING EXPERIENCE</span>
      </div>
    </div>
  )
}
