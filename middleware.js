import { ipAddress, next } from "@vercel/functions";

const BLOCKED_HTML = `<!doctype html>
<html lang="el">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <meta name="theme-color" content="#f5f6f7">
  <title>Η πρόσβαση αποκλείστηκε | MOSWEB</title>
  <style>
    :root{color-scheme:light;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#313a45;background:#f5f6f7}
    *{box-sizing:border-box}
    html,body{margin:0;min-height:100%;background:#f5f6f7}
    body{min-height:100vh;min-height:100svh}
    .topbar{height:5px;background:#f48120}
    header{height:76px;display:flex;align-items:center;border-bottom:1px solid #e2e5e9;background:#fff}
    .header-inner{width:min(100% - 48px,1080px);margin:0 auto;display:flex;align-items:center;justify-content:space-between}
    .brand{display:flex;align-items:center;gap:10px;color:#202a35;font-size:18px;font-weight:750;letter-spacing:.13em}
    .brand-mark{width:30px;height:30px;display:grid;place-items:center;border-radius:7px;background:#fff3e8;color:#e87516}
    .header-label{font-size:12px;color:#697582;letter-spacing:.04em}
    main{width:min(100% - 48px,900px);margin:0 auto;padding:clamp(58px,9vw,104px) 0 56px}
    .status{display:inline-flex;align-items:center;gap:9px;margin-bottom:24px;color:#d66b13;font-size:12px;font-weight:750;letter-spacing:.12em;text-transform:uppercase}
    .status-dot{width:9px;height:9px;border-radius:50%;background:#f48120;box-shadow:0 0 0 4px #ffead8}
    h1{max-width:760px;margin:0 0 20px;color:#202a35;font-size:clamp(34px,5.2vw,48px);line-height:1.12;letter-spacing:-.04em;font-weight:650}
    .lead{max-width:760px;margin:0;color:#4f5b67;font-size:17px;line-height:1.75}
    .hero{display:flex;align-items:flex-start;gap:22px}
    .hero-icon{flex:0 0 76px;width:76px;height:76px;display:grid;place-items:center;border:1px solid #f5d2b5;border-radius:18px;background:linear-gradient(145deg,#fff8f1,#ffead8);color:#e87516;box-shadow:0 8px 24px rgba(201,105,27,.08)}
    .hero-copy{min-width:0}
    .rule{height:1px;margin:42px 0 30px;background:#dfe3e7}
    .details{display:grid;grid-template-columns:1fr 1fr;gap:18px}
    .detail-card{display:flex;gap:15px;align-items:flex-start;padding:22px;border:1px solid #e0e4e8;border-radius:12px;background:#fff;box-shadow:0 4px 14px rgba(30,42,54,.035)}
    .detail-icon{flex:0 0 42px;width:42px;height:42px;display:grid;place-items:center;border-radius:11px;background:#f1f4f7;color:#586675}
    .detail-card h2{margin:1px 0 8px;color:#293440;font-size:15px;font-weight:700}
    .detail-card p{margin:0;color:#596572;font-size:13px;line-height:1.7}
    .code{display:flex;align-items:center;gap:9px;width:max-content;max-width:100%;margin-top:28px;padding:11px 14px;border:1px solid #dfe3e7;border-radius:7px;background:#fff;color:#5d6874;font:11px ui-monospace,SFMono-Regular,Consolas,monospace;letter-spacing:.035em}
    footer{display:flex;align-items:center;gap:12px;margin-top:48px;padding-top:20px;border-top:1px solid #dfe3e7;color:#78838e;font-size:12px;line-height:1.7}
    .footer-icon{flex:0 0 30px;width:30px;height:30px;display:grid;place-items:center;border-radius:8px;background:#e9edf1;color:#697582}
    footer strong{color:#596572;font-weight:650}
    @media(max-width:600px){header{height:66px}.header-inner,main{width:calc(100% - 36px)}.header-label{display:none}main{padding-top:46px}.hero{gap:15px}.hero-icon{flex-basis:54px;width:54px;height:54px;border-radius:14px}.hero-icon svg{width:30px;height:30px}.details{grid-template-columns:1fr;gap:12px}.detail-card{padding:18px}.rule{margin:32px 0 25px}.lead{font-size:16px}.code{font-size:10px}footer{align-items:flex-start}}
  </style>
</head>
<body>
  <div class="topbar" aria-hidden="true"></div>
  <header>
    <div class="header-inner">
      <div class="brand"><span class="brand-mark" aria-hidden="true"><svg width="19" height="19" viewBox="0 0 24 24" fill="none"><path d="M12 3 20 6.5v5.2c0 4.2-3.1 7.2-8 9.3-4.9-2.1-8-5.1-8-9.3V6.5L12 3Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="m9 12 2 2 4-4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></span>MOSWEB</div>
      <div class="header-label">SECURITY · ACCESS CONTROL</div>
    </div>
  </header>
  <main role="alert" aria-labelledby="blocked-title">
    <div class="hero">
      <div class="hero-icon" aria-hidden="true"><svg width="42" height="42" viewBox="0 0 24 24" fill="none"><path d="M12 2.8 20 6v5.3c0 4.5-3.1 7.8-8 9.9-4.9-2.1-8-5.4-8-9.9V6l8-3.2Z" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round"/><path d="M12 7.5v5.2m0 3.2h.01" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg></div>
      <div class="hero-copy">
        <div class="status"><span class="status-dot"></span>Access denied · HTTP 403</div>
        <h1 id="blocked-title">Η πρόσβαση αποκλείστηκε</h1>
        <p class="lead">Δεν μπορείτε να αποκτήσετε πρόσβαση στο <strong>mosweb.gr</strong>, επειδή η σύνδεσή σας αναγνωρίστηκε ως VPN, Proxy, Tor, δίκτυο φιλοξενίας (Datacenter) ή πηγή κακόβουλης δραστηριότητας. Το σύστημα ασφαλείας του MOSWEB απέκλεισε το αίτημά σας.</p>
      </div>
    </div>
    <div class="rule"></div>
    <section class="details" aria-label="Πληροφορίες αποκλεισμού">
      <article class="detail-card">
        <div class="detail-icon" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.7"/><path d="m16.2 16.2 4 4M8 11h6m-3-3v6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></div>
        <div><h2>Γιατί αποκλείστηκα;</h2><p>Η διεύθυνση IP ή το δίκτυο από το οποίο συνδέεστε αντιστοιχεί σε υπηρεσία ανωνυμοποίησης ή σε κατηγορία δικτύου που δεν επιτρέπεται από την πολιτική ασφαλείας της ιστοσελίδας.</p></div>
      </article>
      <article class="detail-card">
        <div class="detail-icon" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.7"/></svg></div>
        <div><h2>Τι μπορώ να κάνω;</h2><p>Απενεργοποιήστε το VPN, Proxy ή Tor και δοκιμάστε ξανά μέσω της κανονικής σύνδεσης internet. Αν θεωρείτε ότι ο αποκλεισμός είναι λανθασμένος, επικοινωνήστε με τον διαχειριστή του MOSWEB στο <a href="mailto:moswebgr@gmail.com">moswebgr@gmail.com</a>.</p></div>
      </article>
    </section>
    <div class="code"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3 3 7.5v9L12 21l9-4.5v-9L12 3Z" stroke="currentColor" stroke-width="1.6"/><path d="m8.5 12 2.2 2.2 4.8-4.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>MOSWEB SECURITY GATEWAY · ERROR 403</div>
    <footer><span class="footer-icon" aria-hidden="true"><svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M12 3 20 6.5v5.2c0 4.2-3.1 7.2-8 9.3-4.9-2.1-8-5.1-8-9.3V6.5L12 3Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="m9 12 2 2 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span><strong>Ελέγχετε από το MosWeb Security.</strong><br>Η προστασία της ιστοσελίδας βρίσκεται σε λειτουργία. © MOSWEB</span></footer>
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


// A crawler User-Agent is never trusted on its own. Exempt a request only
// after reverse DNS identifies an official crawler domain and forward DNS
// resolves that hostname back to the exact Vercel-observed client IP.
const VERIFIED_CRAWLER_DOMAINS = [
  { pattern: /Googlebot|Google-InspectionTool|AdsBot-Google|Mediapartners-Google|GoogleOther/i, domains: ["googlebot.com", "google.com"] },
  { pattern: /bingbot/i, domains: ["search.msn.com"] },
  { pattern: /facebookexternalhit|Facebot/i, domains: ["facebook.com", "fbsv.net"] },
  { pattern: /Twitterbot/i, domains: ["twttr.com", "twitter.com"] },
  { pattern: /LinkedInBot/i, domains: ["linkedin.com"] },
  { pattern: /DuckDuckBot/i, domains: ["duckduckgo.com"] },
  { pattern: /Slurp/i, domains: ["yahoo.com"] },
  { pattern: /Baiduspider/i, domains: ["baidu.com"] },
  { pattern: /YandexBot/i, domains: ["yandex.ru", "yandex.net"] },
];

function reverseDnsName(ip) {
  if (!ip.includes(":")) {
    const octets = ip.split(".");
    if (octets.length !== 4 || octets.some((part) => !/^\\d{1,3}$/.test(part) || Number(part) > 255)) return null;
    return octets.reverse().join(".") + ".in-addr.arpa";
  }

  const halves = ip.toLowerCase().split("::");
  if (halves.length > 2) return null;
  const expand = (part) => part ? part.split(":") : [];
  const left = expand(halves[0]);
  const right = expand(halves[1] || "");
  const missing = 8 - left.length - right.length;
  if ((halves.length === 1 && missing !== 0) || (halves.length === 2 && missing < 1)) return null;
  const groups = [...left, ...Array(missing).fill("0"), ...right];
  if (groups.length !== 8 || groups.some((group) => !/^[0-9a-f]{1,4}$/.test(group))) return null;
  return groups.map((group) => group.padStart(4, "0")).join("").split("").reverse().join(".") + ".ip6.arpa";
}

function normalizeIp(ip) {
  if (!ip.includes(":")) return ip.split(".").map((part) => String(Number(part))).join(".");
  const halves = ip.toLowerCase().split("::");
  const left = halves[0] ? halves[0].split(":") : [];
  const right = halves[1] ? halves[1].split(":") : [];
  const groups = halves.length === 2 ? [...left, ...Array(8 - left.length - right.length).fill("0"), ...right] : left;
  return groups.map((part) => parseInt(part || "0", 16).toString(16)).join(":");
}

async function dnsAnswers(name, type) {
  const url = new URL("https://dns.google/resolve");
  url.searchParams.set("name", name);
  url.searchParams.set("type", type);
  const response = await fetch(url, {
    headers: { accept: "application/dns-json" },
    signal: AbortSignal.timeout(1800),
    cache: "no-store",
  });
  if (!response.ok) return [];
  const data = await response.json();
  return data.Status === 0 && Array.isArray(data.Answer) ? data.Answer.map((answer) => answer.data) : [];
}

async function isVerifiedCrawler(request, ip) {
  const userAgent = request.headers.get("user-agent") || "";
  const crawler = VERIFIED_CRAWLER_DOMAINS.find((entry) => entry.pattern.test(userAgent));
  if (!crawler) return false;

  try {
    const ptrName = reverseDnsName(ip);
    if (!ptrName) return false;
    const ptrRecords = await dnsAnswers(ptrName, "PTR");
    for (const record of ptrRecords) {
      const hostname = String(record).replace(/\\.$/, "").toLowerCase();
      const official = crawler.domains.some((domain) => hostname === domain || hostname.endsWith("." + domain));
      if (!official) continue;
      const forwardRecords = await Promise.all([
        dnsAnswers(hostname, ip.includes(":") ? "AAAA" : "A"),
      ]);
      if (forwardRecords.flat().some((address) => normalizeIp(String(address)) === normalizeIp(ip))) {
        console.info("[MosWeb Anti-VPN] Verified official crawler allowed:", hostname);
        return true;
      }
    }
  } catch (error) {
    // Fail closed: DNS verification errors do not grant an exemption.
    console.warn("[MosWeb Anti-VPN] Crawler identity verification failed.");
  }
  return false;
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

    // Use Vercel's trusted platform resolver. Do not trust client-supplied
    // forwarded headers: a visitor can prepend a forged address to X-Forwarded-For.
    const ip = ipAddress(request);
    if (!ip) {
      console.error("[MosWeb Anti-VPN] Client IP could not be resolved by Vercel.");
      return htmlResponse(UNAVAILABLE_HTML, 503);
    }

    // Allow only crawlers whose claimed identity is proven by reverse + forward DNS.
    // Spoofed User-Agents and failed DNS checks continue through normal Anti-VPN checks.
    if (await isVerifiedCrawler(request, ip)) return next();

    const apiKey = process.env.IPAPI_KEY;
    if (!apiKey) {
      console.error("[MosWeb Anti-VPN] Missing IPAPI_KEY environment variable.");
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
