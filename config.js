window.VAJRA_CONFIG = {
  // Cloudflare Worker Serverless Proxy URL (no API keys exposed in frontend!)
  API_PROXY_URL: 'https://api-proxy.adithrnk.workers.dev/',

  // Option 1: Raw access passphrase (leave empty if using SHA-256 hash below)
  // NOTE: Set your desired passphrase here (or set VAJRA_ACCESS_PASSWORD_SHA256 instead)
  VAJRA_ACCESS_PASSWORD: 'sk-vajra-8F92xK9L2mP4vR0qW1yT5zC',

  // Option 2: SHA-256 digest of your access passphrase (64-char lowercase hex)
  VAJRA_ACCESS_PASSWORD_SHA256: ''
};
