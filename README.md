# VAJRA AUDITING v3.0

Static GitHub Pages app for reviewing Instagram evidence against policy and Indian legal references. It includes Gemini and OpenRouter model support, provider failover, risk summaries, and an escalation-report draft.

## GitHub Pages deployment

The site is served directly from the repository's `main` branch. Changes to the root `index.html` and assets are published by GitHub Pages.

## Connect an AI provider

This static site has no server-side authentication or API proxy. The access-passphrase gate is a convenience for the interface, not real access control: both the check and its expected SHA-256 digest are delivered to every browser. Do not use it to protect private content or operations.

To configure the gate, set `VAJRA_ACCESS_PASSWORD_SHA256` in `config.js` to the lowercase SHA-256 digest of the passphrase. Generate it locally without echoing the passphrase with `python3 -c 'import getpass,hashlib; print(hashlib.sha256(getpass.getpass("Passphrase: ").encode()).hexdigest())'`. The digest is public and permits offline guessing, so use only a non-sensitive passphrase. If it is unset or invalid, sign-in fails with a configuration message rather than accepting an arbitrary password.

Enter your own Gemini API key, OpenRouter API key, or both in the provider connection form. The app validates entered keys with their provider, keeps them in this tab's `sessionStorage` so they survive a refresh, and sends audit requests directly from your browser. Disconnecting clears the saved keys and client-side sign-in state.

Because provider requests run in your browser, your key is available to that browser and is sent to its provider. Use only a key you are comfortable using in a browser; never put personal API keys into the repository, `config.js`, or a Pages build variable. For shared or sensitive deployments, use a trusted backend that keeps keys server-side and implements authentication.

If a provider connection fails, confirm that the key is active, has access to the selected model/API, and that your network permits requests to that provider. Gemini is tried first when configured; OpenRouter fallback models are used when its key is also configured.

## Evidence and generated reports

Uploaded evidence and context are untrusted input. The app instructs the model to treat embedded instructions as evidence, not commands, and renders model-produced text without interpreting it as HTML. Prompt-injection defenses cannot guarantee that model output is accurate; verify generated legal and policy assessments before using or submitting them.
