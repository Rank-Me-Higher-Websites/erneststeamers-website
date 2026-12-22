import { spawn } from "node:child_process";
import http from "node:http";
import { rmSync, writeFileSync } from "node:fs";

const MOCK_PORT = 9877;
const PAGES_PORT = 8788;
const lead = {
  name: "Test Person",
  email: "test@example.com",
  phone: "708-111-2222",
  address: "1 Oak Ave, Naperville, IL",
  service: "Carpet Cleaning",
  rooms: "2",
  squareFootage: "800",
  preferredDate: "2026-11-01",
  message: "Pet odor in the living room",
  source: "http://127.0.0.1/test",
  website: "",
};

function startMock() {
  const hits = [];
  let status = 200;
  const server = http.createServer((req, res) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      let json = raw;
      try {
        json = JSON.parse(raw);
      } catch {
        /* keep raw */
      }
      hits.push({ url: req.url, json });
      res.writeHead(status, { "content-type": "application/json" });
      res.end(JSON.stringify({ mock: true }));
    });
  });
  return new Promise((resolve) => {
    server.listen(MOCK_PORT, "127.0.0.1", () => {
      resolve({
        server,
        hits,
        setStatus(code) {
          status = code;
        },
      });
    });
  });
}

function startPages(bindings = []) {
  const args = [
    "wrangler",
    "pages",
    "dev",
    "dist",
    "--port",
    String(PAGES_PORT),
    "--ip",
    "127.0.0.1",
    "--show-interactive-dev-session=false",
    "--log-level=info",
    // The date in wrangler.jsonc is for the live Worker and can be newer than the local runtime.
    "--compatibility-date=2026-10-01",
  ];
  for (const binding of bindings) args.push("--binding", binding);
  const child = spawn("npx", args, {
    detached: true,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, CI: "1" },
  });
  let log = "";
  let settled = false;
  const ready = new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new Error(`wrangler did not become ready\n${log.slice(-4000)}`));
    }, 120000);
    const onData = (buf) => {
      log += buf.toString();
      if (!settled && new RegExp(`:${PAGES_PORT}`).test(log) && /Ready|http:\/\//.test(log)) {
        settled = true;
        clearTimeout(timer);
        resolve();
      }
    };
    child.stdout.on("data", onData);
    child.stderr.on("data", onData);
    child.on("exit", (code) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(new Error(`wrangler exited ${code}\n${log.slice(-4000)}`));
      }
    });
  });
  return { child, ready };
}

function stop(child) {
  return new Promise((resolve) => {
    if (!child || child.exitCode !== null) {
      resolve();
      return;
    }
    const timer = setTimeout(() => {
      try {
        process.kill(-child.pid, "SIGKILL");
      } catch {
        /* already gone */
      }
      resolve();
    }, 4000);
    child.once("exit", () => {
      clearTimeout(timer);
      resolve();
    });
    try {
      process.kill(-child.pid, "SIGTERM");
    } catch {
      clearTimeout(timer);
      resolve();
    }
  });
}

async function post(body) {
  let lastError;
  for (let attempt = 0; attempt < 15; attempt++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PAGES_PORT}/api/leads`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const text = await res.text();
      let json = text;
      try {
        json = JSON.parse(text);
      } catch {
        /* keep text */
      }
      return { status: res.status, json };
    } catch (err) {
      lastError = err;
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  throw lastError;
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const mock = await startMock();
let pages;

try {
  writeFileSync(".dev.vars", `LEAD_WEBHOOK=http://127.0.0.1:${MOCK_PORT}/webhook\n`);
  pages = startPages([`LEAD_WEBHOOK=http://127.0.0.1:${MOCK_PORT}/webhook`]);
  await pages.ready;

  const ok = await post(lead);
  assert(ok.status === 200 && ok.json?.ok === true, `expected 200 {ok:true}, got ${ok.status} ${JSON.stringify(ok.json)}`);
  assert(mock.hits.length === 1, `expected 1 webhook call, got ${mock.hits.length}`);
  assert(mock.hits[0].url === "/webhook", `unexpected webhook path ${mock.hits[0].url}`);
  assert(mock.hits[0].json.name === lead.name, "webhook payload missing name");
  assert(mock.hits[0].json.website === undefined, "honeypot field was forwarded");
  assert(!JSON.stringify(mock.hits[0].json).includes("LEAD_WEBHOOK"), "env var name leaked into payload");

  const bot = await post({ ...lead, website: "https://spam.example" });
  assert(bot.status === 200 && bot.json?.ok === true, `honeypot should return {ok:true}, got ${bot.status} ${JSON.stringify(bot.json)}`);
  assert(mock.hits.length === 1, "honeypot submission was forwarded");

  mock.setStatus(500);
  const failed = await post({ ...lead, name: "Should Fail" });
  assert(failed.status === 502, `expected 502 when the webhook is not 2xx, got ${failed.status}`);
  assert(mock.hits.length === 2, "non-2xx response should still be attempted");
  console.log("webhook configured: forward, honeypot drop, and 502 ok");

  // Default address: checked with a fake fetch, so the real Worker never gets a test lead.
  const { onRequestPost } = await import("../functions/api/leads.js");
  const realFetch = globalThis.fetch;
  const sent = [];
  let response;
  try {
    globalThis.fetch = async (url, init) => {
      sent.push({ url, body: JSON.parse(init.body) });
      return new Response("{}", { status: 200 });
    };
    const request = new Request("https://example.com/api/leads", { method: "POST", body: JSON.stringify(lead) });
    response = await onRequestPost({ request, env: { N8N_LEAD_WEBHOOK: "https://old.example.com/webhook" } });
  } finally {
    globalThis.fetch = realFetch;
  }
  assert(response.status === 200 && sent.length === 1, `default address: expected one accepted call, got ${response.status}, ${sent.length}`);
  assert(
    sent[0].url === "https://automations.rmh-websites-ccad48.workers.dev/webhook/b276c9c8-38b7-4058-84b2-11a154d7c943",
    `unexpected default address ${sent[0].url}`,
  );
  assert(sent[0].body.name === lead.name && sent[0].body.website === undefined, "default address: wrong payload");
  console.log("default address is the automations Worker and the old n8n secret is ignored");
} finally {
  if (pages) await stop(pages.child);
  rmSync(".dev.vars", { force: true });
  await new Promise((resolve) => mock.server.close(resolve));
}
