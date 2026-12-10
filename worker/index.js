// Cloudflare Worker front for erneststeamers.com (Workers + Cloudflare for SaaS).
// Lead handling: the quote form POSTs JSON to /api/leads. That endpoint is a
// Pages Function (functions/api/leads.js) reading the N8N_LEAD_WEBHOOK secret,
// which is not readable/transferable via the API, so /api/leads is proxied
// unchanged to the Pages project where the Function + secret live. Behaviour
// (honeypot, 400 on bad JSON, 502 on missing webhook / n8n non-2xx, {ok:true}
// on success) is therefore identical to the pre-move site.
// Static content: served from the ASSETS binding when a build has been
// deployed with one (wrangler.jsonc assets ./dist); until then proxied
// unchanged from the Pages origin so content can never go stale vs Pages.
import * as site from './site.js';

function withHeaders(res, host, canonical) {
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(site.SECURITY_HEADERS)) {
    if (!out.headers.has(k)) out.headers.set(k, v);
  }
  if (host !== canonical) out.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return out;
}

async function proxy(request, url) {
  const target = new URL(url.pathname + url.search, site.PAGES_ORIGIN);
  const headers = new Headers(request.headers);
  headers.delete('host');
  const ip = request.headers.get('CF-Connecting-IP');
  if (ip) { headers.set('X-Forwarded-For', ip); headers.set('X-Real-IP', ip); }
  headers.set('X-Forwarded-Host', url.hostname);
  headers.set('X-Forwarded-Proto', 'https');
  return fetch(target.toString(), {
    method: request.method,
    headers,
    body: ['GET', 'HEAD'].includes(request.method) ? undefined : request.body,
    redirect: 'manual',
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = url.hostname.toLowerCase();
    const canonical = (env.CANONICAL_HOST || 'erneststeamers.com').toLowerCase();
    const aliases = (env.ALIAS_HOSTS || 'www.erneststeamers.com')
      .split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);

    if (aliases.includes(host)) {
      url.hostname = canonical; url.protocol = 'https:'; url.port = '';
      return new Response(null, { status: 301, headers: { Location: url.toString() } });
    }
    if (url.protocol === 'http:' && host === canonical) {
      url.protocol = 'https:';
      return new Response(null, { status: 301, headers: { Location: url.toString() } });
    }
    // Lead endpoint: always the Pages Function (holds N8N_LEAD_WEBHOOK).
    if (url.pathname === '/api/leads') {
      return withHeaders(await proxy(request, url), host, canonical);
    }
    const r = site.redirect(url);
    if (r) return withHeaders(r, host, canonical);

    if (env.ASSETS) {
      const res = await env.ASSETS.fetch(request);
      return withHeaders(res, host, canonical);
    }
    return withHeaders(await proxy(request, url), host, canonical);
  },
};
