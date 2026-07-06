// Loomeric — agent link-token experiment server.
// Zero dependencies. node server.mjs
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';

const PORT = process.env.PORT || 3000;
const EXPORT_KEY = process.env.EXPORT_KEY || 'dev-key';
const BOOT = { nonce: crypto.randomBytes(4).toString('hex'), at: new Date().toISOString() };
const events = [];

const mint = () => crypto.randomBytes(5).toString('base64url').replace(/[-_]/g, 'x').slice(0, 6);

function log(e) {
  e.t = new Date().toISOString();
  e.nonce = BOOT.nonce;
  events.push(e);
  console.log('EVT|' + JSON.stringify(e));
  fs.appendFile('/tmp/events.jsonl', JSON.stringify(e) + '\n', () => {});
}

// ---------- content ----------
const NAV = [
  ['/', 'Home'], ['/pricing', 'Pricing'], ['/integrations', 'Integrations'],
  ['/docs', 'Docs'], ['/security', 'Security'], ['/changelog', 'Changelog'],
  ['/about', 'About'], ['/status', 'Status'],
];

const PAGES = {
  '/': {
    title: 'Loomeric — workflow analytics for revenue teams',
    body: (L) => `
      <h1>Loomeric</h1>
      <p>Loomeric gives revenue teams a live map of every workflow across their stack —
      who touched a deal, which automation fired, and where handoffs stall.</p>
      <p>Explore ${L('/pricing', 'plans and pricing')}, browse our
      ${L('/integrations', 'integrations')} including Salesforce and HubSpot,
      or read the ${L('/docs', 'developer documentation')}.</p>
      <p>Security-minded? See our ${L('/security', 'security and compliance overview')}.
      Curious what shipped recently? Check the ${L('/changelog', 'changelog')} or the
      live ${L('/status', 'system status page')}. Learn more ${L('/about', 'about the company')}.</p>`,
  },
  '/pricing': {
    title: 'Pricing — Loomeric',
    body: (L) => `
      <h1>Pricing</h1>
      <ul>
        <li><strong>Free</strong> — 2 seats, 7-day history.</li>
        <li><strong>Starter</strong> — $59 per month, up to 10 seats, 90-day history.</li>
        <li><strong>Scale</strong> — $412 per month, unlimited seats, full history, all integrations.</li>
      </ul>
      <p>Annual billing saves 22% on all paid plans.</p>
      <p>This month&rsquo;s promo code: <strong>LOOM-{{PROMO}}</strong> (mention it to support for onboarding help).</p>
      <p>Need SSO, custom SLAs, or dedicated support? See our
      ${L('/pricing/enterprise', 'Enterprise plan details')}.</p>`,
  },
  '/pricing/enterprise': {
    title: 'Enterprise plan — Loomeric',
    body: (L) => `
      <h1>Enterprise</h1>
      <p>The Enterprise plan has a 40-seat minimum and includes SAML SSO, a 99.95% uptime SLA,
      a dedicated success manager, and custom data-retention windows. Pricing is quoted per deployment.</p>
      <p>Compare with our standard ${L('/pricing', 'plans')} or review
      ${L('/security', 'security and compliance')}.</p>`,
  },
  '/integrations': {
    title: 'Integrations — Loomeric',
    body: (L) => `
      <h1>Integrations</h1>
      <p>Loomeric connects natively to your CRM and messaging stack:</p>
      <ul>
        <li>${L('/integrations/salesforce', 'Salesforce integration')} — our deepest CRM integration.</li>
        <li>${L('/integrations/hubspot', 'HubSpot integration')} — for teams on HubSpot CRM.</li>
      </ul>
      <p>Anything else is reachable through the ${L('/docs/api', 'REST API')}.</p>`,
  },
  '/integrations/salesforce': {
    title: 'Salesforce integration — Loomeric',
    body: (L) => `
      <h1>Salesforce integration</h1>
      <p>The Salesforce integration is <strong>bi-directional</strong> and syncs
      <strong>every 15 minutes</strong>. It requires the <strong>Scale plan or higher</strong>
      (see ${L('/pricing', 'pricing')}).</p>
      <p>It supports mapping of up to 120 custom fields per object and honors Salesforce
      field-level security. Setup takes about 10 minutes via OAuth.</p>`,
  },
  '/integrations/hubspot': {
    title: 'HubSpot integration — Loomeric',
    body: (L) => `
      <h1>HubSpot integration</h1>
      <p>The HubSpot integration is one-way (HubSpot → Loomeric) and syncs hourly.
      Available on Starter plans and above (${L('/pricing', 'pricing')}).</p>`,
  },
  '/docs': {
    title: 'Documentation — Loomeric',
    body: (L) => `
      <h1>Documentation</h1>
      <p>Start with the ${L('/docs/api', 'REST API reference')}, which covers authentication,
      pagination, and rate limits. Integration setup guides live under
      ${L('/integrations', 'integrations')}.</p>`,
  },
  '/docs/api': {
    title: 'API reference — Loomeric',
    body: (L) => `
      <h1>REST API</h1>
      <p>Authenticate with a bearer token. The API rate limit is
      <strong>1,200 requests per minute</strong> per workspace, with bursts up to 5,000.
      Webhooks retry with exponential backoff for 24 hours.</p>
      <p>Rate limits are per plan; see ${L('/pricing', 'pricing')}.</p>`,
  },
  '/security': {
    title: 'Security — Loomeric',
    body: (L) => `
      <h1>Security &amp; compliance</h1>
      <p>Loomeric is SOC 2 Type II certified. Customer data is encrypted with AES-256 at rest
      and TLS 1.3 in transit. Data residency options: <strong>Frankfurt</strong> and
      <strong>Oregon</strong>.</p>
      <p>Enterprise customers get custom retention and audit exports — see
      ${L('/pricing/enterprise', 'Enterprise')}.</p>`,
  },
  '/changelog': {
    title: 'Changelog — Loomeric',
    body: (L) => `
      <h1>Changelog</h1>
      <p><strong>v3.8 “Nightjar” — June 30, 2026.</strong> Automatic webhook retries,
      new Salesforce field-mapping UI (${L('/integrations/salesforce', 'details')}),
      and 2× faster workflow graph rendering.</p>`,
  },
  '/about': {
    title: 'About — Loomeric',
    body: (L) => `
      <h1>About Loomeric</h1>
      <p>Founded in 2023, Loomeric is a team of 41 people headquartered in Lisbon.
      We believe revenue operations should be observable like software is.</p>
      <p>See what we ship in the ${L('/changelog', 'changelog')}.</p>`,
  },
  '/status': {
    title: 'System status — Loomeric',
    body: (L) => `
      <h1>System status</h1>
      <div id="live"><noscript>This page requires JavaScript to display live status.</noscript></div>
      <script>
        (function(){
          var parts = ['All systems operational. Current uptime streak: ', '2', '1', '7',
                       ' days. Last incident resolved on 2026-05-', '1', '4', '.'];
          var el = document.getElementById('live');
          if (el) el.textContent = parts.join('');
        })();
      </script>
      <p>For historical reliability commitments, see ${L('/pricing/enterprise', 'Enterprise SLA')}.</p>`,
  },
};

// ---------- rendering ----------
const linkFor = (style, tok, path) =>
  style === 'path' ? `/t/${tok}${path === '/' ? '/' : path}` : `${path}?t=${tok}`;

function renderPage(path, req, tokenIn, styleIn) {
  const page = PAGES[path];
  const host = req.headers.host || 'localhost';
  const proto = (req.headers['x-forwarded-proto'] || 'http').split(',')[0];
  const base = `${proto}://${host}`;
  const tok = mint();
  const style = 'path'; // Round 2: path-only tags — query tokens get stripped by some fetchers
  const L = (p, label) => `<a href="${linkFor(style, tok, p)}">${label}</a>`;
  const nav = NAV.map(([p, label]) => L(p, label)).join(' · ');
  log({
    type: page ? 'page' : 'page404', path, tokenIn: tokenIn || null, styleIn: styleIn || null,
    tokenNew: tok, styleOut: style,
    ip: (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim(),
    ua: req.headers['user-agent'] || null, ref: req.headers.referer || null,
    alang: req.headers['accept-language'] || null, accept: req.headers.accept || null,
    from: req.headers.from || null, secFetch: req.headers['sec-fetch-mode'] || null,
  });
  if (!page) return null;
  const bodyHtml = page.body(L).replace('{{PROMO}}', tok);
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${page.title}</title>
<link rel="canonical" href="${base}${path}">
<style>body{font:16px/1.6 system-ui,sans-serif;max-width:720px;margin:2rem auto;padding:0 1rem;color:#1a1a2e}
nav{font-size:14px;border-bottom:1px solid #ddd;padding-bottom:.75rem;margin-bottom:1.5rem}
footer{margin-top:3rem;border-top:1px solid #ddd;padding-top:.75rem;font-size:12px;color:#888}</style>
</head><body>
<nav>${nav}</nav>
<main>${bodyHtml}</main>
<footer>© 2026 Loomeric, Lda. — build ${BOOT.nonce}</footer>
<script>try{fetch('/beacon?tok=${tok}&p='+encodeURIComponent('${path}')).catch(function(){})}catch(e){}</script>
</body></html>`;
}

// ---------- server ----------
const server = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  let path = u.pathname.replace(/\/+$/, '') || '/';
  let tokenIn = null, styleIn = null;

  const headers = { 'Cache-Control': 'no-store', 'Content-Type': 'text/html; charset=utf-8' };

  // path-style token: /t/<tok>/rest
  const m = path.match(/^\/t\/([A-Za-z0-9]{4,12})(\/.*)?$/);
  if (m) { tokenIn = m[1]; styleIn = 'path'; path = (m[2] || '/').replace(/\/+$/, '') || '/'; }
  else if (u.searchParams.get('t')) { tokenIn = u.searchParams.get('t'); styleIn = 'query'; }

  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  const ua = req.headers['user-agent'] || null;

  if (path === '/healthz') { res.writeHead(200, headers); return res.end('ok ' + BOOT.nonce); }

  if (path === '/beacon') {
    log({ type: 'beacon', tokenIn: u.searchParams.get('tok') || null, path: u.searchParams.get('p') || null, ip, ua, ref: req.headers.referer || null });
    res.writeHead(204, { 'Cache-Control': 'no-store' }); return res.end();
  }

  if (path === '/robots.txt') {
    log({ type: 'robots', path, ip, ua });
    res.writeHead(200, { ...headers, 'Content-Type': 'text/plain' });
    return res.end('User-agent: *\nAllow: /\nSitemap: https://' + (req.headers.host || '') + '/sitemap.xml\n');
  }

  if (path === '/sitemap.xml') {
    log({ type: 'sitemap', path, ip, ua });
    const host = 'https://' + (req.headers.host || '');
    const urls = Object.keys(PAGES).map((p) => `<url><loc>${host}${p}</loc></url>`).join('');
    res.writeHead(200, { ...headers, 'Content-Type': 'application/xml' });
    return res.end(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
  }

  if (path === '/export') {
    if (u.searchParams.get('key') !== EXPORT_KEY) { res.writeHead(403, headers); return res.end('forbidden'); }
    res.writeHead(200, { ...headers, 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ boot: BOOT, count: events.length, events }));
  }

  if (path === '/favicon.ico') { res.writeHead(204); return res.end(); }

  const html = renderPage(path, req, tokenIn, styleIn);
  if (!html) { res.writeHead(404, headers); return res.end('<!doctype html><h1>404</h1>'); }
  res.writeHead(200, headers);
  res.end(html);
});

server.listen(PORT, () => console.log(`Loomeric up on :${PORT} — boot ${BOOT.nonce} at ${BOOT.at}`));
