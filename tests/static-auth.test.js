const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash, webcrypto } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const appSource = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
const legalSource = fs.readFileSync(path.join(__dirname, '..', 'legal-db.js'), 'utf8');
const passphrase = 'static-test-passphrase';
const passphraseHash = createHash('sha256').update(passphrase).digest('hex');

class FakeElement {
  constructor(id) {
    this.id = id;
    this.value = '';
    this.textContent = '';
    this.className = '';
    this.children = [];
    this.style = {};
    this.dataset = {};
    this.listeners = {};
    this.classList = {
      names: new Set(),
      add: (...names) => names.forEach(name => this.classList.names.add(name)),
      remove: (...names) => names.forEach(name => this.classList.names.delete(name)),
      contains: name => this.classList.names.has(name)
    };
  }

  addEventListener(type, listener) {
    this.listeners[type] = listener;
  }

  appendChild(child) {
    this.children.push(child);
  }

  replaceChildren(...children) {
    this.children = children;
  }

  select() {}
}

function createHarness({
  configHash = passphraseHash,
  storage = new Map(),
  storageBlocked = false,
  fetchResponse = { ok: true, status: 200 },
  fetchHandler
} = {}) {
  const elements = new Map();
  const getElementById = id => {
    if (!elements.has(id)) elements.set(id, new FakeElement(id));
    return elements.get(id);
  };
  for (const id of [
    'mainApp', 'authGate', 'authForm', 'authTerminal', 'liveTerminal',
    'loadingState', 'resultsContainer', 'emptyState'
  ]) {
    getElementById(id).classList.add('hidden');
  }
  getElementById('mainApp').classList.add('hidden');
  getElementById('authGate').classList.remove('hidden');
  getElementById('authForm').classList.remove('hidden');

  const sessionStorage = {
    getItem: key => {
      if (storageBlocked) throw new Error('Storage disabled');
      return storage.has(key) ? storage.get(key) : null;
    },
    setItem: (key, value) => {
      if (storageBlocked) throw new Error('Storage disabled');
      storage.set(key, String(value));
    },
    removeItem: key => {
      if (storageBlocked) throw new Error('Storage disabled');
      storage.delete(key);
    }
  };
  const calls = [];
  class FakeFileReader {
    readAsDataURL() {
      this.result = 'data:image/png;base64,c2FtcGxl';
      this.onload();
    }
  }
  const context = {
    window: { VAJRA_CONFIG: { VAJRA_ACCESS_PASSWORD_SHA256: configHash } },
    document: {
      body: new FakeElement('body'),
      getElementById,
      createElement: tag => new FakeElement(tag)
    },
    sessionStorage,
    crypto: webcrypto,
    TextEncoder,
    URL: { createObjectURL: () => 'blob:test', revokeObjectURL() {} },
    FileReader: FakeFileReader,
    lucide: { createIcons() {} },
    fetch: async (url, options) => {
      calls.push({ url, options });
      if (fetchHandler) return fetchHandler(url, options);
      return fetchResponse;
    },
    navigator: { clipboard: { writeText: async () => {} } },
    alert: message => { throw new Error(message); },
    setTimeout: callback => { callback(); return 0; },
    console
  };
  vm.runInNewContext(legalSource, context, { filename: 'legal-db.js' });
  vm.runInNewContext(appSource, context, { filename: 'app.js' });
  return { context, elements, calls, storage };
}

async function submitLogin(elements, { password = passphrase, geminiKey = 'test-gemini-key' } = {}) {
  elements.get('gatePassword').value = password;
  elements.get('geminiApiKey').value = geminiKey;
  await elements.get('authForm').listeners.submit({ preventDefault() {} });
}

test('rejects an incorrect passphrase without calling provider endpoints', async () => {
  const { elements, calls } = createHarness();
  await submitLogin(elements, { password: 'wrong-password' });
  assert.equal(elements.get('authError').textContent, 'Incorrect access passphrase.');
  assert.equal(elements.get('mainApp').classList.contains('hidden'), true);
  assert.equal(elements.get('authSubmitBtn').disabled, false);
  assert.equal(calls.length, 0);
});

test('reports an unset password digest instead of accepting any password', async () => {
  const { elements, calls } = createHarness({ configHash: '' });
  await submitLogin(elements);
  assert.match(elements.get('authError').textContent, /not configured/);
  assert.equal(calls.length, 0);
});

test('connects providers and restores the client session after a refresh', async () => {
  const { elements, calls, storage } = createHarness();
  elements.get('openRouterApiKey').value = 'test-openrouter-key';
  await submitLogin(elements);

  assert.equal(elements.get('mainApp').classList.contains('hidden'), false);
  assert.equal(elements.get('gatePassword').value, '');
  assert.equal(elements.get('geminiApiKey').value, '');
  assert.equal(storage.get('vajra_authenticated'), passphraseHash);
  assert.equal(storage.get('vajra_gemini_key'), 'test-gemini-key');
  assert.equal(storage.get('vajra_openrouter_key'), 'test-openrouter-key');
  assert.deepEqual(calls.map(call => call.url), [
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash',
    'https://openrouter.ai/api/v1/auth/key'
  ]);

  const refreshed = createHarness({ storage });
  assert.equal(refreshed.elements.get('mainApp').classList.contains('hidden'), false);
  assert.equal(refreshed.elements.get('providerStatus').textContent, 'GEMINI + OPENROUTER');
  assert.equal(refreshed.calls.length, 0);
});

test('shows rejected provider keys and does not persist an authenticated state', async () => {
  const { elements, calls, storage } = createHarness({
    fetchResponse: { ok: false, status: 403 }
  });
  await submitLogin(elements);
  assert.equal(elements.get('authError').textContent, 'Gemini rejected the key (HTTP 403).');
  assert.equal(elements.get('mainApp').classList.contains('hidden'), true);
  assert.equal(storage.has('vajra_authenticated'), false);
  assert.equal(elements.get('authSubmitBtn').disabled, false);
  assert.equal(calls.length, 1);
});

test('reports blocked session storage and keeps login controls usable', async () => {
  const { elements } = createHarness({ storageBlocked: true });
  await submitLogin(elements);
  assert.match(elements.get('authError').textContent, /blocked session storage/);
  assert.equal(elements.get('mainApp').classList.contains('hidden'), true);
  assert.equal(elements.get('authForm').classList.contains('hidden'), false);
  assert.equal(elements.get('authSubmitBtn').disabled, false);
});

test('logout clears provider credentials and returns to the sign-in form', async () => {
  const { elements, storage } = createHarness();
  await submitLogin(elements);
  await elements.get('logoutBtn').listeners.click();

  assert.equal(elements.get('mainApp').classList.contains('hidden'), true);
  assert.equal(elements.get('authGate').classList.contains('hidden'), false);
  assert.equal(elements.get('gatePassword').value, '');
  assert.equal(storage.size, 0);
});

test('falls back from a Gemini quota error to OpenRouter and displays the responding provider', async () => {
  const audit = {
    action_probability: 70,
    rejection_risk: 30,
    verdict_label: 'MODERATE CHANCE',
    probability_reasoning: 'Test result',
    analysis_log: ['Evidence reviewed'],
    violated_guidelines: [],
    legal_sections: [],
    violating_portions: [],
    formal_report_subject: 'Test',
    formal_report_body: 'Test report'
  };
  const { elements, calls } = createHarness({
    fetchHandler: async (url, options) => {
      if (url.endsWith('/models/gemini-2.5-flash') && options?.method !== 'POST') {
        return { ok: true, status: 200 };
      }
      if (url.endsWith('/auth/key')) return { ok: true, status: 200 };
      if (url.endsWith(':generateContent')) return { ok: false, status: 429 };
      if (url.endsWith('/chat/completions')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ choices: [{ message: { content: JSON.stringify(audit) } }] })
        };
      }
      throw new Error(`Unexpected request URL: ${url}`);
    }
  });
  elements.get('openRouterApiKey').value = 'test-openrouter-key';
  await submitLogin(elements);
  elements.get('mediaFile').listeners.change({
    target: { files: [{ name: 'evidence.png', size: 12, type: 'image/png' }] }
  });
  await elements.get('auditForm').listeners.submit({ preventDefault() {} });

  assert.equal(elements.get('providerStatus').textContent, 'OPENROUTER ANSWERED');
  assert.equal(elements.get('resultsContainer').classList.contains('hidden'), false);
  assert.ok(calls.some(call => call.url.endsWith(':generateContent')));
  assert.ok(calls.some(call => call.url.endsWith('/chat/completions')));
  assert.ok(calls.every(call => !/\/api\/(auth|audit)(?:\/|$)/.test(call.url)));
});

test('uses no backend routes or root-relative local asset paths', () => {
  assert.doesNotMatch(appSource, /fetch\(\s*['"`]\/api\//);
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.doesNotMatch(html, /(?:src|href)=["']\/(?!\/)/);
});
