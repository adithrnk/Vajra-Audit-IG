# VAJRA AUDITING v4.1

Fixed Cloudflare Worker Proxy Edition with Gemini 2.5 Flash primary routing and automatic failover.

## Root Cause Fixed in v4.1
1. **`gemini-1.5-flash` was removed/deprecated** on Google's API endpoint, causing the scan to fail immediately with HTTP 404. Updated to **`gemini-2.5-flash`** (with `gemini-2.0-flash` fallback) and OpenRouter failover chain.
2. **Gemini API Endpoint Mismatch**: `worker.js` was missing `systemInstruction` support on older `v1` paths. Switched to `v1beta` with `gemini-2.5-flash` so `systemInstruction`, `inlineData`, and `responseMimeType: 'application/json'` all work properly.
3. **Config Trailing Slash**: Normalized `API_PROXY_URL` in `config.js`.

## How to Deploy
1. Upload `index.html`, `app.js`, `config.js`, `legal-db.js`, `style.css` to your GitHub repository.
2. Paste `worker.js` into your Cloudflare Worker editor and click **Deploy**.
3. Verify `GEMINI_API_KEY` and `OPENROUTER_API_KEY` are set under Cloudflare Worker **Settings → Variables and Secrets**.
