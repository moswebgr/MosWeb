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
  <title>404 — Η σελίδα δεν βρέθηκε | MOSWEB</title>
  <meta name="description" content="Η σελίδα που αναζητάτε δεν βρέθηκε στο MOSWEB.">
</head>
<body>
  <main>
    <h1>404 — Η σελίδα δεν βρέθηκε</h1>
    <p>Η διεύθυνση που ζητήσατε δεν αντιστοιχεί σε διαθέσιμη σελίδα του MOSWEB.</p>
    <a href="/">Επιστροφή στην αρχική σελίδα</a>
  </main>
</body>
</html>`);
}
