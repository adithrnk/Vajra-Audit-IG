# VAJRA AUDITING v3.0

Static GitHub Pages app for reviewing Instagram evidence against policy and Indian legal references. It includes Gemini and OpenRouter model support, provider failover, risk summaries, and an escalation-report draft.

## Setup (`config.js`)

Open `config.js` and fill in the following values:

- `VAJRA_ACCESS_PASSWORD_SHA256`: Lowercase SHA-256 hash of your access passphrase. Generate it locally with:
  ```bash
  python3 -c 'import getpass,hashlib; print(hashlib.sha256(getpass.getpass("Passphrase: ").encode()).hexdigest())'
  ```
- `GEMINI_API_KEY`: Your Gemini API key (optional if using OpenRouter).
- `OPENROUTER_API_KEY`: Your OpenRouter API key (optional if using Gemini).

Upon entering the matching passphrase in the UI, the built-in API keys configured in `config.js` are automatically validated and connected for the session.

## Security Note

This is a static client-side GitHub Pages site with no backend proxy. Values inside `config.js` are delivered to the browser, so treat the passphrase gate as a UX convenience rather than server-grade access control.
