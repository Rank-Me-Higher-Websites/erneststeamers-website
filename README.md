# Ernest Steamers

Carpet, rug, and upholstery steam-cleaning lead site for Chicago and the suburbs. The production build is static HTML served by the Cloudflare Worker `erneststeamers-website`. Quote requests go to `/api/leads`, which the Worker forwards through the `WEBSITE_LEADS` service binding.

**NAP:** Ernest Steamers · (630) 403-0180 · 10549 Crown Rd #4, Franklin Park, IL 60131 (`/locations/franklin-park`). Bartlett is a town served, not an office. Sister company: [Ernest Windows](https://ernestwindows.com).

## Build

```bash
npm run build    # Vite client build, then prerender every route into dist/
npm test         # vitest
npm run dev      # Vite dev server
```

Pushes to `main` run GitHub Actions, which builds with `npm run build` and deploys the Worker with Wrangler to the Rank Me Higher Cloudflare account (ccad48d7cb8a4150f8b1e49578faeefe). The account is pinned in wrangler.jsonc and .github/workflows/deploy-worker.yml. Custom hostnames stay attached in Cloudflare. The lead address and the Postgres decision are in [DEPLOY-CLOUDFLARE.md](DEPLOY-CLOUDFLARE.md). This repo does not change DNS.

`npm run build` writes one HTML file per route (`/`, `/services`, `/service-areas`, `/about`, `/blog`, each `/blog/:slug`, `/locations/franklin-park`, and `/funnel`) plus `dist/404.html` from `public/404.html`. Each file includes that page's title, meta description, canonical, NAP, and JSON-LD without requiring JavaScript.

## Quote form

The form posts JSON to `/api/leads`. The Worker forwards that JSON to the Rank Me Higher automations Worker through `WEBSITE_LEADS`. `functions/api/leads.js` remains for the Pages Function path.

| Variable | Where it is read | Required |
| --- | --- | --- |
| `LEAD_WEBHOOK` | Pages Function `context.env` | No, it only overrides the address in the function |

For local work set `LEAD_WEBHOOK` in `.dev.vars` to a test address, or a test quote reaches the real team. Do not put the address in client code or a `VITE_` variable. If the Worker does not return a 2xx, the function responds with `502`. A filled `website` honeypot is dropped and still returns `{ok:true}`.

Leads are not written to Postgres. The automations Worker keeps them.
