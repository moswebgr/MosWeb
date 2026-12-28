import { ipAddress, next } from "@vercel/functions";

const BLOCKED_HTML = `<!doctype html>
<html lang="el">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <meta name="theme-color" content="#080d18">
  <title>Η πρόσβαση αποκλείστηκε | MOSWEB</title>
  <style>
    :root{color-scheme:dark;font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
    *{box-sizing:border-box}
    html,body{margin:0;min-height:100%;background:#080d18;color:#f4f7fc}
    body{min-height:100vh;min-height:100svh;display:grid;place-items:center;padding:24px;position:relative;overflow-x:hidden}
    body:before{content:"";position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 0%,rgba(47,104,190,.22),transparent 58%),linear-gradient(135deg,rgba(255,255,255,.025) 25%,transparent 25%,transparent 50%,rgba(255,255,255,.025) 50%,rgba(255,255,255,.025) 75%,transparent 75%);background-size:auto,34px 34px;opacity:.65}
    main{position:relative;width:min(100%,620px);padding:clamp(28px,6vw,52px);border:1px solid rgba(148,173,207,.2);border-radius:24px;background:linear-gradient(160deg,rgba(21,34,55,.98),rgba(12,21,36,.98));box-shadow:0 28px 90px rgba(0,0,0,.48),inset 0 1px rgba(255,255,255,.05);text-align:center}
    .brand{display:inline-flex;align-items:center;gap:11px;font-size:15px;font-weight:800;letter-spacing:.2em;color:#eaf1ff}
    .brand-mark{width:34px;height:34px;display:grid;place-items:center;border:1px solid rgba(116,166,255,.4);border-radius:10px;background:rgba(65,126,220,.13);color:#83b3ff}
    .status{width:88px;height:88px;margin:34px auto 22px;display:grid;place-items:center;border-radius:26px;border:1px solid rgba(255,104,104,.28);background:linear-gradient(145deg,rgba(239,68,68,.18),rgba(127,29,29,.12));color:#ff8585;box-shadow:0 12px 36px rgba(239,68,68,.1)}
    .eyebrow{margin:0;color:#ff9999;font-size:11px;font-weight:800;letter-spacing:.19em;text-transform:uppercase}
    h1{margin:12px 0 14px;font-size:clamp(27px,5.5vw,39px);line-height:1.13;letter-spacing:-.035em}
    .lead{max-width:470px;margin:0 auto;color:#c5d0e0;font-size:16px;line-height:1.75}
    .divider{height:1px;margin:28px 0;background:linear-gradient(90deg,transparent,rgba(148,173,207,.24),transparent)}
    .instruction{display:flex;align-items:flex-start;gap:13px;padding:16px;text-align:left;border:1px solid rgba(148,173,207,.15);border-radius:14px;background:rgba(5,12,23,.32)}
    .instruction svg{flex:0 0 20px;margin-top:2px;color:#8db8ff}
    .instruction p{margin:0;color:#d9e3f1;font-size:14px;line-height:1.65}
    .english{margin:20px 0 0;padding-top:18px;border-top:1px solid rgba(148,173,207,.12);color:#91a1b8;font-size:13px;line-height:1.65}
    .english strong{display:block;margin-bottom:5px;color:#c4d0e1;font-size:14px}
    footer{margin-top:30px;color:#71829b;font-size:12px;letter-spacing:.04em}
    @media(max-width:420px){body{padding:14px}main{border-radius:19px}.status{width:76px;height:76px;margin-top:28px}}
  </style>
</head>
<body>
  <main role="alert" aria-labelledby="blocked-title">
    <div class="brand"><span class="brand-mark" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M4 7.5 12 4l8 3.5v5.2c0 4.2-3.1 6.8-8 9.3-4.9-2.5-8-5.1-8-9.3V7.5Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="m9 12 2 2 4-4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></span>MOSWEB</div>
    <div class="status" aria-hidden="true"><svg width="42" height="42" viewBox="0 0 24 24" fill="none"><path d="M7 10V7a5 5 0 0 1 10 0v3M5.5 10h13v10h-13V10Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="m9.5 14 5 5m0-5-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></div>
    <p class="eyebrow">ACCESS RESTRICTED · 403</p>
    <h1 id="blocked-title">Η πρόσβαση αποκλείστηκε</h1>
    <p class="lead">Η διεύθυνση σύνδεσής σας έχει αναγνωριστεί ως VPN, Proxy, Tor, δίκτυο φιλοξενίας (Datacenter) ή πηγή κακόβουλης δραστηριότητας. Για λόγους ασφάλειας, η πρόσβαση στο MOSWEB αποκλείστηκε.</p>
    <div class="divider"></div>
    <div class="instruction">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.7"/><path d="M12 7v5l3 2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
      <p><strong>Τι μπορείτε να κάνετε;</strong><br>Απενεργοποιήστε VPN, Proxy, Tor ή υπηρεσίες ανωνυμοποίησης και δοκιμάστε ξανά από την κανονική σύνδεση του παρόχου internet σας. Αν πιστεύετε ότι έγινε λάθος, επικοινωνήστε με το MOSWEB.</p>
    </div>
    <div class="english"><strong>Access blocked</strong>Your connection was identified as VPN, proxy, Tor, datacenter hosting or an abusive source. Disable anonymization services and retry from your regular ISP connection.</div>
    <footer>© MOSWEB · SECURITY GATEWAY</footer>
  </main>
</body>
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

export default async function middleware(request) {
  // Permit only the authenticated server-side metadata template fetch; all visitor requests remain subject to Anti-VPN.
  const internalKey = process.env.ANTI_VPN_INTERNAL_KEY;
  if (internalKey && request.headers.get("x-mosweb-internal-key") === internalKey) return next();

  try {
    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
    if (!supabaseUrl || !supabaseKey) {
      console.error("[MosWeb Anti-VPN] Missing Supabase public configuration.");
      return htmlResponse(UNAVAILABLE_HTML, 503);
    }

    // Read the current controls from the existing public-read/admin-write settings row.
    const settingsUrl = new URL("/rest/v1/site_settings", supabaseUrl);
    settingsUrl.searchParams.set("select", "anti_vpn_settings");
    settingsUrl.searchParams.set("id", "eq.global");
    const settingsResponse = await fetch(settingsUrl, {
      method: "GET",
      headers: { apikey: supabaseKey, authorization: `Bearer ${supabaseKey}`, accept: "application/json" },
      signal: AbortSignal.timeout(2500),
      cache: "no-store",
    });
    if (!settingsResponse.ok) {
      console.error("[MosWeb Anti-VPN] Could not load administrator controls:", settingsResponse.status);
      return htmlResponse(UNAVAILABLE_HTML, 503);
    }
    const settingsRows = await settingsResponse.json();
    if (!Array.isArray(settingsRows) || !settingsRows[0]?.anti_vpn_settings) {
      console.error("[MosWeb Anti-VPN] Administrator controls are missing.");
      return htmlResponse(UNAVAILABLE_HTML, 503);
    }
    const settings = settingsRows[0].anti_vpn_settings;
    if (settings.enabled === false) return next();

    const apiKey = process.env.IPAPI_KEY;
    if (!apiKey) {
      console.error("[MosWeb Anti-VPN] Missing IPAPI_KEY environment variable.");
      return htmlResponse(UNAVAILABLE_HTML, 503);
    }

    // Use Vercel's trusted platform resolver. Do not trust client-supplied
    // forwarded headers: a visitor can prepend a forged address to X-Forwarded-For.
    const ip = ipAddress(request);
    if (!ip) {
      console.error("[MosWeb Anti-VPN] Client IP could not be resolved by Vercel.");
      return htmlResponse(UNAVAILABLE_HTML, 503);
    }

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
    const requiredFlags = ["is_vpn", "is_proxy", "is_tor", "is_datacenter", "is_abuser"];
    if (!result || typeof result !== "object" || requiredFlags.some((flag) => !Object.prototype.hasOwnProperty.call(result, flag))) {
      console.error("[MosWeb Anti-VPN] Provider response missing security verdicts.");
      return htmlResponse(UNAVAILABLE_HTML, 503);
    }

    // Combine ipapi.is intelligence with Vercel's own trusted WAF classification
    // when the project/plan exposes it. Vercel strips client-supplied values for
    // this header, so visitors cannot forge a VPN/proxy verdict.
    const wafSources = new Set(
      (request.headers.get("x-vercel-waf-source") || "")
        .split(",")
        .map((value) => value.trim().toLowerCase())
        .filter(Boolean)
    );

    // ipapi.is may signal a VPN through is_vpn or a named provider object.
    const vpnDetected = Boolean(result.is_vpn) || Boolean(result.vpn) || Boolean(result.vpn?.is_vpn) || wafSources.has("vpn");
    const proxyDetected = Boolean(result.is_proxy) || wafSources.has("res-proxy");
    const torDetected = Boolean(result.is_tor);
    const datacenterDetected = Boolean(result.is_datacenter) ||
      result.asn?.type === "hosting" || result.company?.type === "hosting";
    const abuserDetected = Boolean(result.is_abuser) || wafSources.has("abuse");

    const shouldBlock =
      (settings.block_vpn !== false && vpnDetected) ||
      (settings.block_proxy !== false && proxyDetected) ||
      (settings.block_tor !== false && torDetected) ||
      (settings.block_datacenter !== false && datacenterDetected) ||
      (settings.block_abuser !== false && abuserDetected);

    // Log a masked address and provider verdict to diagnose false negatives without
    // retaining visitors' full IP addresses in application logs.
    const maskedIp = ip.includes(":") ? ip.split(":").slice(0, 3).join(":") + "::" : ip.replace(/\.\d+$/, ".x");
    console.info("[MosWeb Anti-VPN] Verdict", {
      maskedIp, providerIpMatches: result.ip === ip,
      vpn: vpnDetected, vpnProvider: result.vpn?.service || null,
      proxy: proxyDetected, tor: torDetected,
      datacenter: datacenterDetected, abuser: abuserDetected,
      vercelWafSources: [...wafSources], blocked: shouldBlock,
    });
    if (shouldBlock) return htmlResponse(BLOCKED_HTML, 403);
    return next();
  } catch (error) {
    console.error("[MosWeb Anti-VPN] Verification failed:", error);
    return htmlResponse(UNAVAILABLE_HTML, 503);
  }
}
