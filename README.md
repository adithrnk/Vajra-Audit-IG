# VAJRA AUDITING v3.0

Cyber-themed Instagram policy & Indian cyber law (BNS 2023 / IT Act 2000) auditing tool with:
- **Server-enforced sign-in** (signed, expiring HttpOnly session cookie)
- **Automatic Sequential Failover** (Primary Gemini -> OpenRouter models tried one by one)
- **Dynamic Alert Themes** (Neon Red blinking Alert for 90–100% action likelihood, Amber for 45–89%, Blue for <45%)
- **Global & India Escalation Links** (Meta India Grievance, Global Support, Violation/Impersonation/IP portals, cybercrime.gov.in)

## Server setup

The browser never receives provider API keys. Authentication and provider requests run in a Firebase Cloud Function on Node.js 24, while Firebase Hosting rewrites `/api/**` to that function. Deploying Cloud Functions requires the Firebase project to use the Blaze (pay-as-you-go) plan.

1. Install the Firebase CLI and authenticate with access to the `vajra-ig` Firebase project.
2. Set the Function secrets using Firebase Secret Manager:

   ```sh
   firebase functions:secrets:set GEMINI_API_KEY
   firebase functions:secrets:set OPENROUTER_API_KEY
   firebase functions:secrets:set VAJRA_ACCESS_PASSWORD
   firebase functions:secrets:set VAJRA_SESSION_SECRET
   ```

   Use a strong access password of at least 14 characters and a cryptographically random session secret of at least 32 bytes (for example, generate one with `openssl rand -base64 48`). Keep provider keys and these values out of the repository and browser configuration.
3. Deploy Hosting and the Function:

   ```sh
   firebase deploy --only functions,hosting
   ```

The sign-in cookie is HttpOnly, Secure, SameSite=Strict, and expires after eight hours. Failed sign-in throttling is best-effort per running Function instance; use a shared rate-limiting service for deployments requiring globally consistent lockouts.

Evidence and context are untrusted input. The server validates URL, handle, context size, media type, and encoded file size before making provider requests. Model responses are rendered as text rather than HTML. Prompt-injection defenses reduce risk but do not make model output authoritative; review generated legal assessments before use.
