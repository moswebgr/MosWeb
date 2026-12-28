import { ipAddress, next } from "@vercel/functions";

const BLOCKED_HTML = `<!doctype html>
<html lang="el">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>Πρόσβαση μη επιτρεπτή | MosWeb</title>
  <style>
    *{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#0b1220;color:#e8edf5;font-family:Arial,Helvetica,sans-serif}
    main{width:min(100%,560px);padding:40px 32px;border:1px solid #26354d;border-radius:18px;background:#111c2e;text-align:center;box-shadow:0 24px 80px #0006}
    .brand{font-size:14px;font-weight:700;letter-spacing:.18em;color:#8fb7ff}h1{font-size:clamp(25px,5vw,34px);margin:22px 0 14px}p{color:#bac7d9;line-height:1.7;margin:0}
    .line{height:3px;width:54px;margin:26px auto;background:#4f8cff;border-radius:3px}
    footer{margin-top:30px;color:#8090a7;font-size:13px}
  </style>
</head>
<body><main><div class="brand">MOSWEB</div><h1>Η πρόσβαση δεν επιτρέπεται</h1><p>Η πρόσβαση στο MosWeb από συνδέσεις VPN, Proxy ή Tor δεν επιτρέπεται σύμφωνα με την πολιτική ασφαλείας της ιστοσελίδας.</p><div class="line"></div><p>Απενεργοποιήστε την υπηρεσία ανωνυμοποίησης και δοκιμάστε ξανά με την κανονική σύνδεσή σας.</p><footer>© MosWeb</footer></main></body>
</html>`;

const UNAVAILABLE_HTML = `<!doctype html>
<html lang="el"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Προσωρινά μη διαθέσιμο | MosWeb</title>
<style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#0b1220;color:#e8edf5;font-family:Arial,Helvetica,sans-serif}main{width:min(100%,560px);padding:40px 32px;border:1px solid #26354d;border-radius:18px;background:#111c2e;text-align:center}.brand{font-size:14px;font-weight:700;letter-spacing:.18em;color:#8fb7ff}h1{font-size:30px;margin:22px 0 14px}p{color:#bac7d9;line-height:1.7}footer{margin-top:28px;color:#8090a7;font-size:13px}</style></head>
<body><main><div class="brand">MOSWEB</div><h1>Προσωρινή αδυναμία ελέγχου</h1><p>Η υπηρεσία ασφαλούς ελέγχου σύνδεσης δεν είναι προσωρινά διαθέσιμη. Για την προστασία της ιστοσελίδας, η πρόσβαση θα είναι διαθέσιμη μόλις αποκατασταθεί ο έλεγχος.</p><footer>© MosWeb</footer></main></body></html>`;

function htmlResponse(html, status) {
  return new Response(html, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store, no-cache, must-revalidate",
      "x-robots-tag": "noindex, nofollow",
    },
  });
}

export const config = {
  // Protect all page and API routes, including /admin and SEO endpoints.
  // Static assets are excluded to avoid spending an IP lookup on every CSS/image/font request.
  matcher: [
    "/((?!assets/|favicon\\.ico$|robots\\.txt$|.*\\.(?:css|js|mjs|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|map|mp4|webm|pdf)$).*)",
  ],
};

export default async function middleware(request) {
  const apiKey = process.env.IPAPI_KEY;
  if (!apiKey) {
    console.error("[MosWeb Anti-VPN] Missing IPAPI_KEY environment variable.");
    return htmlResponse(UNAVAILABLE_HTML, 503);
  }

  const ip = ipAddress(request);
  if (!ip) {
    console.error("[MosWeb Anti-VPN] Client IP could not be resolved.");
    return htmlResponse(UNAVAILABLE_HTML, 503);
  }

  try {
    const endpoint = new URL("https://api.ipapi.is/");
    endpoint.searchParams.set("q", ip);
    const response = await fetch(endpoint, {
      method: "GET",
      headers: { authorization: `Bearer ${apiKey}`, accept: "application/json" },
      signal: AbortSignal.timeout(3000),
      cache: "no-store",
    });

    if (!response.ok) {
      console.error("[MosWeb Anti-VPN] Provider returned HTTP", response.status);
      return htmlResponse(UNAVAILABLE_HTML, 503);
    }

    const result = await response.json();
    if (
      typeof result.is_vpn !== "boolean" ||
      typeof result.is_proxy !== "boolean" ||
      typeof result.is_tor !== "boolean"
    ) {
      console.error("[MosWeb Anti-VPN] Provider response missing security verdicts.");
      return htmlResponse(UNAVAILABLE_HTML, 503);
    }

    if (result.is_vpn || result.is_proxy || result.is_tor) {
      return htmlResponse(BLOCKED_HTML, 403);
    }

    return next();
  } catch (error) {
    console.error("[MosWeb Anti-VPN] Verification failed:", error);
    return htmlResponse(UNAVAILABLE_HTML, 503);
  }
}
