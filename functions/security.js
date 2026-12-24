const { createHash, createHmac, timingSafeEqual } = require('node:crypto');

const MAX_FILE_BYTES = 18 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'video/quicktime',
  'video/webm'
]);

function validateAuditPayload(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('Invalid audit request.');
  }

  let url;
  try {
    url = new URL(payload.url);
  } catch {
    throw new Error('Enter a valid Instagram URL.');
  }
  if (
    url.protocol !== 'https:' ||
    !['instagram.com', 'www.instagram.com'].includes(url.hostname.toLowerCase()) ||
    url.username ||
    url.password
  ) {
    throw new Error('Only HTTPS Instagram URLs are accepted.');
  }

  const handle = payload.handle || '';
  const context = payload.context || '';
  if (typeof handle !== 'string' || (handle && !/^[A-Za-z0-9._]{1,30}$/.test(handle))) {
    throw new Error('Enter a valid Instagram handle.');
  }
  if (typeof context !== 'string' || context.length > 2000) {
    throw new Error('Context must be 2,000 characters or fewer.');
  }
  if (typeof payload.mimeType !== 'string' || !ALLOWED_MIME_TYPES.has(payload.mimeType)) {
    throw new Error('Unsupported evidence file type.');
  }
  if (
    typeof payload.base64Data !== 'string' ||
    payload.base64Data.length === 0 ||
    payload.base64Data.length % 4 !== 0 ||
    !/^[A-Za-z0-9+/]*={0,2}$/.test(payload.base64Data)
  ) {
    throw new Error('Evidence file is invalid.');
  }
  if (payload.base64Data.length > Math.ceil(MAX_FILE_BYTES / 3) * 4) {
    throw new Error('Evidence files must be at most 18 MB.');
  }

  const evidence = Buffer.from(payload.base64Data, 'base64');
  if (
    evidence.length === 0 ||
    evidence.length > MAX_FILE_BYTES ||
    evidence.toString('base64') !== payload.base64Data
  ) {
    throw new Error('Evidence files must be at most 18 MB.');
  }

  return {
    url: url.toString(),
    handle,
    context,
    mimeType: payload.mimeType,
    base64Data: payload.base64Data
  };
}

function passwordsMatch(input, expected) {
  if (typeof input !== 'string' || typeof expected !== 'string') return false;
  const inputDigest = createHash('sha256').update(input).digest();
  const expectedDigest = createHash('sha256').update(expected).digest();
  return timingSafeEqual(inputDigest, expectedDigest);
}

function createSessionToken(secret, expiresAt) {
  const expiry = String(expiresAt);
  const signature = createHmac('sha256', secret).update(expiry).digest('hex');
  return `${expiry}.${signature}`;
}

function isValidSessionToken(token, secret, now = Date.now()) {
  if (typeof token !== 'string') return false;
  const match = /^(\d{13})\.([a-f0-9]{64})$/.exec(token);
  if (!match || Number(match[1]) <= now) return false;

  const expected = createHmac('sha256', secret).update(match[1]).digest();
  const provided = Buffer.from(match[2], 'hex');
  return timingSafeEqual(expected, provided);
}

module.exports = {
  createSessionToken,
  isValidSessionToken,
  passwordsMatch,
  validateAuditPayload
};
