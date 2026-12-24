const test = require('node:test');
const assert = require('node:assert/strict');
const {
  createSessionToken,
  isValidSessionToken,
  passwordsMatch,
  validateAuditPayload
} = require('../security');

const validPayload = {
  url: 'https://www.instagram.com/p/example/',
  handle: 'example.user',
  context: 'Reported content',
  mimeType: 'image/png',
  base64Data: Buffer.from('image bytes').toString('base64')
};

test('accepts a valid Instagram audit request', () => {
  assert.equal(validateAuditPayload(validPayload).url, validPayload.url);
});

test('rejects non-Instagram or non-HTTPS URLs', () => {
  for (const url of ['http://instagram.com/p/example/', 'https://evil.example/']) {
    assert.throws(() => validateAuditPayload({ ...validPayload, url }), /Instagram URL/);
  }
});

test('rejects invalid handles, unsupported evidence, and oversized context', () => {
  assert.throws(() => validateAuditPayload({ ...validPayload, handle: '<script>' }), /handle/);
  assert.throws(() => validateAuditPayload({ ...validPayload, mimeType: 'text/html' }), /file type/);
  assert.throws(() => validateAuditPayload({ ...validPayload, context: 'x'.repeat(2001) }), /2,000/);
});

test('rejects malformed or oversized base64 evidence', () => {
  assert.throws(() => validateAuditPayload({ ...validPayload, base64Data: 'not base64' }), /invalid/);
  assert.throws(
    () => validateAuditPayload({ ...validPayload, base64Data: Buffer.alloc(18 * 1024 * 1024 + 1).toString('base64') }),
    /at most 18 MB/
  );
});

test('compares passwords without exposing an ordinary string comparison', () => {
  assert.equal(passwordsMatch('correct horse battery staple', 'correct horse battery staple'), true);
  assert.equal(passwordsMatch('incorrect', 'correct horse battery staple'), false);
  assert.equal(passwordsMatch(null, 'correct horse battery staple'), false);
});

test('accepts only signed, unexpired sessions', () => {
  const secret = 'a'.repeat(40);
  const expiresAt = 2_000_000_000_000;
  const token = createSessionToken(secret, expiresAt);
  assert.equal(isValidSessionToken(token, secret, 1_900_000_000_000), true);
  assert.equal(isValidSessionToken(token, 'b'.repeat(40), 1_900_000_000_000), false);
  assert.equal(isValidSessionToken(token, secret, expiresAt), false);
  assert.equal(isValidSessionToken(`${expiresAt}.invalid`, secret, 1_900_000_000_000), false);
});
