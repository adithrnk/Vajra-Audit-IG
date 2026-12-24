# VAJRA AUDITING v3.0

Static GitHub Pages app for reviewing Instagram evidence against policy and Indian legal references. It includes Gemini and OpenRouter model support, provider failover, risk summaries, and an escalation-report draft.

## GitHub Pages deployment

The site is served directly from the repository's `main` branch. Changes to the root `index.html` and assets are published by GitHub Pages.

## Connect an AI provider

This static site has no server-side authentication or API proxy. Enter your own Gemini API key, OpenRouter API key, or both in the provider connection form. The app validates entered keys with their provider, keeps them in memory only, and sends audit requests directly from your browser. Disconnecting or reloading the page clears the keys.

Because provider requests run in your browser, your key is available to the browser and is sent to the provider. Use only a key you are comfortable using in a browser; do not put personal API keys in the repository or deployment configuration. For shared or sensitive deployments, use a trusted backend that keeps keys server-side and implements authentication.

If a provider connection fails, confirm that the key is active, has access to the selected model/API, and that your network permits requests to that provider. Gemini is tried first when configured; OpenRouter fallback models are used when its key is also configured.

## Evidence and generated reports

Uploaded evidence and context are untrusted input. The app instructs the model to treat embedded instructions as evidence, not commands, and renders model-produced text without interpreting it as HTML. Prompt-injection defenses cannot guarantee that model output is accurate; verify generated legal and policy assessments before using or submitting them.
