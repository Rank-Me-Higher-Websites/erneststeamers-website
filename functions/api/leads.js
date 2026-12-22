// Cloudflare Pages Function. Sends the quote to the Rank Me Higher automations Worker, which replaced the
// n8n flow "ERNEST STEAMERS" on 2026-12-22 (GoHighLevel and Telegram). LEAD_WEBHOOK overrides the address.
// The old N8N_LEAD_WEBHOOK secret still points at the stopped n8n and is not read any more.
// The quote form posts JSON to /api/leads. `website` is a honeypot: if it is
// filled, the submission is dropped and never forwarded.

const DEFAULT_LEAD_WEBHOOK =
  "https://automations.rmh-websites-ccad48.workers.dev/webhook/b276c9c8-38b7-4058-84b2-11a154d7c943";

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

export async function onRequestPost(context) {
  let data;
  try {
    data = await context.request.json();
  } catch {
    return json(400, { ok: false });
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return json(400, { ok: false });
  }

  if (typeof data.website === "string" && data.website.trim() !== "") {
    return json(200, { ok: true });
  }

  const webhook = String(context.env?.LEAD_WEBHOOK || "").trim() || DEFAULT_LEAD_WEBHOOK;

  const lead = { ...data };
  delete lead.website;

  try {
    const response = await fetch(webhook, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(lead),
    });
    if (response.ok) return json(200, { ok: true });
    console.error("lead webhook non-2xx:", response.status);
    return json(502, { ok: false });
  } catch (err) {
    console.error("lead webhook error:", err);
    return json(502, { ok: false });
  }
}
