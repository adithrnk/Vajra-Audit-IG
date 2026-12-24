# VAJRA AUDITING v3.0

High-security cyber-themed Instagram policy & Indian cyber law (BNS 2023 / IT Act 2000) auditing tool with:
- **Password Portal Gate** (SHA-256 verification, 4 attempts max, 15-minute lockout, hacker unlock animation)
- **Automatic Sequential Failover** (Primary Gemini -> OpenRouter models tried one by one)
- **Dynamic Alert Themes** (Neon Red blinking Alert for 90–100% action likelihood, Amber for 45–89%, Blue for <45%)
- **Global & India Escalation Links** (Meta India Grievance, Global Support, Violation/Impersonation/IP portals, cybercrime.gov.in)

## Required GitHub Repository Secrets
Go to **Settings > Secrets and variables > Actions** and add:
1. `GEMINI_API_KEY`
2. `OPENROUTER_API_KEY`
3. `VAJRA_ACCESS_PASSWORD` (the plain password you want to use to unlock the site)
