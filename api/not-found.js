export default function handler(req, res) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=60');
  return res.status(404).send(`<!doctype html>
<html lang="el">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <meta name="theme-color" content="#f8f8f5">
  <title>404 — Η σελίδα δεν βρέθηκε | MOSWEB</title>
  <meta name="description" content="Η σελίδα που αναζητάτε δεν βρέθηκε στο MOSWEB.">
  <style>
    *{box-sizing:border-box}
    html{min-height:100%;background:#f8f8f5}
    body{margin:0;min-width:320px;min-height:100vh;min-height:100svh;background:#f8f8f5;color:#191a17;font-family:Manrope,Arial,sans-serif;-webkit-font-smoothing:antialiased}
    .mw404{position:relative;isolation:isolate;display:flex;min-height:100vh;min-height:100svh;flex-direction:column;overflow:hidden;padding:0 6vw}
    .mw404:before{position:absolute;z-index:-1;top:17%;left:50%;width:min(72vw,690px);aspect-ratio:1;content:"";transform:translateX(-50%);border:1px solid #e8e8df;border-radius:50%;box-shadow:0 0 0 46px #f8f8f5,0 0 0 47px #e8e8df,0 0 0 112px #f8f8f5,0 0 0 113px #eeee e6}
    .mw404-header{display:flex;width:min(1120px,100%);height:86px;align-items:center;justify-content:space-between;margin:0 auto;border-bottom:1px solid #e5e5dc}
    .mw404-brand{display:inline-flex;align-items:center;text-decoration:none}
    .mw404-brand img{display:block;width:126px;height:auto;max-height:48px;object-fit:contain;object-position:left center}
    .mw404-label,.mw404-foot{font:10px/1.5 "DM Mono",Consolas,monospace;letter-spacing:.13em;color:#77796f}
    .mw404-label span{color:#f47721}
    .mw404-main{display:flex;width:min(900px,100%);flex:1;flex-direction:column;align-items:center;justify-content:center;margin:0 auto;padding:68px 0 76px;text-align:center}
    .mw404-art{position:relative;display:grid;width:min(270px,65vw);aspect-ratio:1;place-items:center;margin-bottom:30px}
    .mw404-art:before,.mw404-art:after{position:absolute;inset:0;content:"";border:1px solid #dedfd5;border-radius:50%}
    .mw404-art:after{inset:20px;border-color:#e8e8df}
    .mw404-number{position:relative;z-index:1;color:#f47721;font-size:clamp(76px,15vw,126px);font-weight:800;line-height:1;letter-spacing:-.095em}
    .mw404-spark{position:absolute;z-index:2;top:19%;right:13%;width:13px;height:13px;border-radius:50%;background:#b9c5a8;box-shadow:0 0 0 7px #b9c5a833}
    .mw404-kicker{margin:0 0 13px;color:#77796f;font:10px/1.5 "DM Mono",Consolas,monospace;letter-spacing:.18em}
    .mw404 h1{max-width:680px;margin:0;font-size:clamp(30px,5vw,48px);font-weight:700;line-height:1.08;letter-spacing:-.065em}
    .mw404-copy{max-width:470px;margin:17px 0 29px;color:#66685f;font-size:14px;line-height:1.85}
    .mw404-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:11px}
    .mw404-button{display:inline-flex;min-height:48px;align-items:center;justify-content:center;gap:12px;padding:0 21px;border:1px solid #1c1e19;border-radius:3px;background:#1c1e19;color:#fff;text-decoration:none;font-size:11px;font-weight:800;letter-spacing:.035em;transition:background .18s,border-color .18s,transform .18s}
    .mw404-button:hover{transform:translateY(-2px);border-color:#f47721;background:#f47721}
    .mw404-button.secondary{border-color:#dedfd5;background:transparent;color:#292b25}
    .mw404-button.secondary:hover{border-color:#f47721;background:#fff;color:#c95b12}
    .mw404-arrow{font-size:17px;line-height:1}
    .mw404-footer{display:flex;width:min(1120px,100%);min-height:60px;align-items:center;justify-content:space-between;gap:15px;margin:0 auto;border-top:1px solid #e5e5dc}
    .mw404-foot:last-child{color:#a0a195}
    @media(max-width:600px){
      .mw404{padding:0 20px}
      .mw404-header{height:72px}
      .mw404-brand img{width:108px}
      .mw404-label,.mw404-foot{font-size:8px;letter-spacing:.09em}
      .mw404-main{padding:54px 0 62px}
      .mw404-art{width:min(220px,58vw);margin-bottom:25px}
      .mw404-copy{font-size:13px;margin:14px 0 24px}
      .mw404-actions{width:100%;flex-direction:column;align-items:stretch}
      .mw404-button{width:100%}
      .mw404-footer{min-height:54px}
    }
    @media(prefers-reduced-motion:reduce){.mw404-button{transition:none}}
  </style>
</head>
<body>
  <div class="mw404">
    <header class="mw404-header">
      <a class="mw404-brand" href="/" aria-label="MOSWEB — Αρχική σελίδα"><img src="/mosweb-logo.png" alt="MOSWEB"></a>
      <div class="mw404-label"><span>ERROR 404</span> / PAGE NOT FOUND</div>
    </header>
    <main class="mw404-main">
      <div class="mw404-art" aria-hidden="true"><span class="mw404-number">404</span><i class="mw404-spark"></i></div>
      <p class="mw404-kicker">ΑΥΤΗ Η ΣΕΛΙΔΑ ΕΙΝΑΙ ΕΚΤΟΣ ΣΥΝΔΕΣΗΣ</p>
      <h1>Χάθηκε η σελίδα.<br>Όχι όμως η περιέργειά σου.</h1>
      <p class="mw404-copy">Ο σύνδεσμος που άνοιξες ίσως έχει αλλάξει ή η σελίδα δεν υπάρχει πλέον. Ας σε επιστρέψουμε σε κάτι ενδιαφέρον.</p>
      <nav class="mw404-actions" aria-label="Πλοήγηση">
        <a class="mw404-button" href="/">ΕΠΙΣΤΡΟΦΗ ΣΤΗΝ ΑΡΧΙΚΗ <span class="mw404-arrow" aria-hidden="true">↗</span></a>
        <a class="mw404-button secondary" href="/?page=news">ΕΞΕΡΕΥΝΗΣΕ ΤΑ ΑΡΘΡΑ <span class="mw404-arrow" aria-hidden="true">→</span></a>
      </nav>
    </main>
    <footer class="mw404-footer">
      <span class="mw404-foot">© MOSWEB</span>
      <span class="mw404-foot">ΕΚΕΙ ΠΟΥ Η ΤΕΧΝΟΛΟΓΙΑ ΓΙΝΕΤΑΙ ΕΙΔΗΣΗ</span>
    </footer>
  </div>
</body>
</html>`);
}
