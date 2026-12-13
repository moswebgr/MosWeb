import './LoadingScreen.css'

export default function LoadingScreen() {
  return (
    <div className="mw-loading-screen" role="status" aria-label="Το MOSWEB φορτώνει">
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
