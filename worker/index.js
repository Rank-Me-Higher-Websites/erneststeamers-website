// Static Assets and scoped lead service; no Pages origin fallback.
import * as site from './site.js';

function withHeaders(res, host, canonical) {
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(site.SECURITY_HEADERS)) {
    if (!out.headers.has(k)) out.headers.set(k, v);
  }
  if (host !== canonical) out.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return out;
}

async function handleLead(request, env) {
  const json = (status, ok) => new Response(JSON.stringify({ ok }), {
    status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
  if (request.method !== 'POST') return json(405, false);
  let payload;
  try { payload = await request.json(); } catch { return json(400, false); }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return json(400, false);
  if (typeof payload.website === 'string' && payload.website.trim() !== '') return json(200, true);
  const present = (field) => typeof payload[field] === 'string' && payload[field].trim() !== '';
  if (!['name', 'phone', 'email', 'address', 'service'].every(present)) return json(400, false);
  if (!env.WEBSITE_LEADS) return json(502, false);
  const headers = new Headers({ 'Content-Type': 'application/json' });
  for (const name of ['Origin', 'Referer', 'CF-Connecting-IP', 'User-Agent']) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  const { website, ...lead } = payload;
  try {
    const upstream = await env.WEBSITE_LEADS.fetch('https://automations/v1/leads/erneststeamers/lead', {
      method: 'POST', headers, body: JSON.stringify(lead),
    });
    return json(upstream.ok ? 200 : 502, upstream.ok);
  } catch { return json(502, false); }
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
    if (url.pathname === '/api/leads') {
      return withHeaders(await handleLead(request, env), host, canonical);
    }
    const r = site.redirect(url);
    if (r) return withHeaders(r, host, canonical);

    if (env.ASSETS) {
      const res = await env.ASSETS.fetch(request);
      return withHeaders(res, host, canonical);
    }
    return withHeaders(new Response('Static assets unavailable', {status: 503}), host, canonical);
  },
};
