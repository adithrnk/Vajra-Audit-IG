# VAJRA AUDITING v4.0

Static GitHub Pages app for reviewing Instagram evidence against policy and Indian legal references — now powered by a **Cloudflare Worker serverless proxy** with **zero API keys exposed in the frontend**.

## What Changed in v4.0
- **Removed all client-side API keys** (`GEMINI_API_KEY`, `OPENROUTER_API_KEY`) from `config.js` and `app.js` so GitHub Secret Scanning never flags the repo.
- **Connected Cloudflare Worker Proxy** (`https://api-proxy.adithrnk.workers.dev/`) with automatic Gemini → OpenRouter failover.
- **Fixed Opening Password Gate**:
  - If `VAJRA_ACCESS_PASSWORD` and `VAJRA_ACCESS_PASSWORD_SHA256` are both empty in `config.js`, the app opens directly without blocking users.
  - If you want a passphrase gate, fill in either `VAJRA_ACCESS_PASSWORD` or `VAJRA_ACCESS_PASSWORD_SHA256` in `config.js`.
- Included `worker.js` as a clean reference copy to paste into your Cloudflare Worker editor.

## Cloudflare Worker Setup
1. Open Cloudflare Dashboard → **Workers & Pages** → your worker (`api-proxy`).
2. Paste the contents of `worker.js` and click **Deploy**.
3. Under **Settings → Variables and Secrets**, add:
   - `GEMINI_API_KEY` (Secret)
   - `OPENROUTER_API_KEY` (Secret)
