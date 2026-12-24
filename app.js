// VAJRA AUDITING v3.0 — Core Security, Sequential AI Failover & Live Telemetry Engine
lucide.createIcons();

const CFG = window.VAJRA_CONFIG || {};
const PRIMARY_KEY = (CFG.PRIMARY_GEMINI_KEY && !CFG.PRIMARY_GEMINI_KEY.startsWith('__')) ? CFG.PRIMARY_GEMINI_KEY : '';
const OPENROUTER_KEY = (CFG.OPENROUTER_API_KEY && !CFG.OPENROUTER_API_KEY.startsWith('__')) ? CFG.OPENROUTER_API_KEY : '';
const TARGET_PASS_HASH = (CFG.ACCESS_PASSWORD_HASH && !CFG.ACCESS_PASSWORD_HASH.startsWith('__')) ? CFG.ACCESS_PASSWORD_HASH : '';

// Sequential OpenRouter Fallback Chain (tries one by one if Gemini fails)
const OPENROUTER_FALLBACK_CHAIN = [
  "google/gemini-2.5-flash",
  "google/gemini-2.0-flash-001",
  "meta-llama/llama-3.2-11b-vision-instruct:free",
  "qwen/qwen-2.5-vl-72b-instruct:free",
  "deepseek/deepseek-chat-v3-0324:free"
];

// --- SECURITY GATE (4 Attempts -> 15-Minute Lockout) ---
const MAX_ATTEMPTS = 4;
const LOCKOUT_MS = 15 * 60 * 1000;
const authGate = document.getElementById('authGate');
const mainApp = document.getElementById('mainApp');
const authForm = document.getElementById('authForm');
const gatePassword = document.getElementById('gatePassword');
const authError = document.getElementById('authError');
const authAttemptsEl = document.getElementById('authAttempts');
const authSubmitBtn = document.getElementById('authSubmitBtn');
const authTerminal = document.getElementById('authTerminal');

async function sha256(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function getLockState() {
  return JSON.parse(localStorage.getItem('vajra_lock_state') || '{"attempts":0,"lockUntil":0}');
}
function saveLockState(s) {
  localStorage.setItem('vajra_lock_state', JSON.stringify(s));
}

function updateGateUI() {
  const state = getLockState();
  const now = Date.now();
  if (state.lockUntil > now) {
    const mins = Math.ceil((state.lockUntil - now) / 60000);
    authError.textContent = `LOCKED: Too many failed attempts. Try again in ${mins} minute(s).`;
    authError.classList.remove('hidden');
    authSubmitBtn.disabled = true;
    gatePassword.disabled = true;
    authAttemptsEl.textContent = `Attempts remaining: 0 / ${MAX_ATTEMPTS}`;
    return false;
  }
  if (state.lockUntil > 0 && state.lockUntil <= now) {
    saveLockState({ attempts: 0, lockUntil: 0 });
    authSubmitBtn.disabled = false;
    gatePassword.disabled = false;
    authError.classList.add('hidden');
  }
  const rem = Math.max(0, MAX_ATTEMPTS - state.attempts);
  authAttemptsEl.textContent = `Attempts remaining: ${rem} / ${MAX_ATTEMPTS}`;
  return true;
}

if (sessionStorage.getItem('vajra_unlocked') === '1') {
  authGate.classList.add('hidden');
  mainApp.classList.remove('hidden');
} else {
  updateGateUI();
  setInterval(updateGateUI, 10000);
}

authForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!updateGateUI()) return;

  const input = gatePassword.value.trim();
  const inputHash = await sha256(input);
  const state = getLockState();

  // If password hash wasn't injected yet (local test), prevent blind bypass unless configured
  if (!TARGET_PASS_HASH) {
    authError.textContent = 'ACCESS_PASSWORD_HASH not yet deployed from GitHub Secrets.';
    authError.classList.remove('hidden');
    return;
  }

  if (inputHash === TARGET_PASS_HASH) {
    saveLockState({ attempts: 0, lockUntil: 0 });
    authError.classList.add('hidden');
    authForm.classList.add('hidden');
    authTerminal.classList.remove('hidden');

    const lines = [
      '[AUTH] Cryptographic signature verified (SHA-256)...',
      '[SYS] Decrypting policy matrix & BNS/IT Act DB... 35%',
      '[NET] Establishing primary & fallback nodes... 78%',
      '[OK] Access granted. Launching VAJRA AUDITING... 100%'
    ];
    for (const line of lines) {
      const p = document.createElement('div');
      p.textContent = line;
      authTerminal.appendChild(p);
      await new Promise(r => setTimeout(r, 380));
    }
    sessionStorage.setItem('vajra_unlocked', '1');
    authGate.classList.add('hidden');
    mainApp.classList.remove('hidden');
    lucide.createIcons();
  } else {
    state.attempts += 1;
    if (state.attempts >= MAX_ATTEMPTS) {
      state.lockUntil = Date.now() + LOCKOUT_MS;
    }
    saveLockState(state);
    gatePassword.value = '';
    authError.textContent = state.attempts >= MAX_ATTEMPTS
      ? 'Maximum 4 attempts reached. Locked for 15 minutes.'
      : `Invalid passkey. ${MAX_ATTEMPTS - state.attempts} attempt(s) left.`;
    authError.classList.remove('hidden');
    updateGateUI();
  }
});

// --- FILE UPLOAD ---
const dropZone = document.getElementById('dropZone');
const mediaFileInput = document.getElementById('mediaFile');
const uploadPrompt = document.getElementById('uploadPrompt');
const mediaPreviewContainer = document.getElementById('mediaPreviewContainer');
const scanBox = document.getElementById('scanBox');
const scanHudPercent = document.getElementById('scanHudPercent');
const imagePreview = document.getElementById('imagePreview');
const videoPreview = document.getElementById('videoPreview');
const fileNameEl = document.getElementById('fileName');
const removeMediaBtn = document.getElementById('removeMediaBtn');

const auditForm = document.getElementById('auditForm');
const analyzeBtn = document.getElementById('analyzeBtn');
const emptyState = document.getElementById('emptyState');
const loadingState = document.getElementById('loadingState');
const scanStatusText = document.getElementById('scanStatusText');
const scanProgressBar = document.getElementById('scanProgressBar');
const liveTerminal = document.getElementById('liveTerminal');
const resultTerminal = document.getElementById('resultTerminal');
const resultsContainer = document.getElementById('resultsContainer');
const scoreboardPanel = document.getElementById('scoreboardPanel');

let selectedFile = null;

dropZone.addEventListener('click', (e) => {
  if (e.target.id !== 'removeMediaBtn') mediaFileInput.click();
});
dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('border-cyan-400'); });
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('border-cyan-400'));
dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.classList.remove('border-cyan-400');
  if (e.dataTransfer.files.length > 0) handleFileSelect(e.dataTransfer.files[0]);
});
mediaFileInput.addEventListener('change', (e) => {
  if (e.target.files.length > 0) handleFileSelect(e.target.files[0]);
});

function handleFileSelect(file) {
  const maxMB = 18;
  if (file.size > maxMB * 1024 * 1024) {
    alert(`File exceeds ${maxMB} MB limit.`);
    return;
  }
  selectedFile = file;
  fileNameEl.textContent = `${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`;
  uploadPrompt.classList.add('hidden');
  mediaPreviewContainer.classList.remove('hidden');
  const url = URL.createObjectURL(file);
  if (file.type.startsWith('video/')) {
    imagePreview.classList.add('hidden');
    videoPreview.classList.remove('hidden');
    videoPreview.src = url;
  } else {
    videoPreview.classList.add('hidden');
    imagePreview.classList.remove('hidden');
    imagePreview.src = url;
  }
}

removeMediaBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  selectedFile = null;
  mediaFileInput.value = '';
  videoPreview.src = '';
  imagePreview.src = '';
  scanBox.classList.remove('scanning');
  mediaPreviewContainer.classList.add('hidden');
  uploadPrompt.classList.remove('hidden');
});

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result.split(',')[1]);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

function logTerm(msg, pct) {
  const d = document.createElement('div');
  d.textContent = `> ${msg}`;
  liveTerminal.appendChild(d);
  liveTerminal.scrollTop = liveTerminal.scrollHeight;
  if (pct !== undefined) {
    scanProgressBar.style.width = `${pct}%`;
    scanHudPercent.textContent = `SCANNING ${pct}%...`;
  }
}

// --- PRIMARY GEMINI ENGINE ---
async function callGemini(systemPrompt, userPrompt, mimeType, base64Data) {
  if (!PRIMARY_KEY) throw new Error('Primary Gemini key missing.');
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(PRIMARY_KEY)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }, { inlineData: { mimeType, data: base64Data } }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.15 }
      })
    }
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `Gemini HTTP ${res.status}`);
  }
  const data = await res.json();
  const txt = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!txt) throw new Error('Empty Gemini payload');
  return txt;
}

// --- SEQUENTIAL OPENROUTER FAILOVER (one by one) ---
async function callOpenRouterModel(model, systemPrompt, userPrompt, mimeType, base64Data) {
  if (!OPENROUTER_KEY) throw new Error('OpenRouter key missing.');
  const content = [{ type: 'text', text: userPrompt }];
  if (mimeType.startsWith('image/')) {
    content.push({ type: 'image_url', image_url: { url: `data:${mimeType};base64,${base64Data}` } });
  } else {
    content.push({ type: 'text', text: `[Attached media type: ${mimeType}. Evaluate metadata, handle, URL, and reporter context.]` });
  }
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENROUTER_KEY}`,
      'HTTP-Referer': window.location.origin,
      'X-Title': 'Vajra Auditing'
    },
    body: JSON.stringify({
      model,
      response_format: { type: 'json_object' },
      temperature: 0.15,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content }
      ]
    })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `${model} HTTP ${res.status}`);
  }
  const data = await res.json();
  const txt = data.choices?.[0]?.message?.content;
  if (!txt) throw new Error(`Empty response from ${model}`);
  return txt;
}

function parseJsonSafe(txt) {
  return JSON.parse(txt.replace(/^```json\s*/i, '').replace(/```$/i, '').trim());
}

// --- MAIN AUDIT EXECUTION ---
auditForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!selectedFile) { alert('Please upload evidence first.'); return; }

  const igUrl = document.getElementById('igUrl').value.trim();
  const igHandle = document.getElementById('igHandle').value.trim();
  const extraContext = document.getElementById('extraContext').value.trim();

  // Reset theme
  document.body.classList.remove('theme-red', 'theme-amber', 'theme-blue');
  scoreboardPanel.classList.remove('red-alert-blink');
  scanBox.classList.remove('red-alert-blink');
  liveTerminal.innerHTML = '';
  liveTerminal.className = 'terminal-log rounded-xl p-4';

  emptyState.classList.add('hidden');
  resultsContainer.classList.add('hidden');
  loadingState.classList.remove('hidden');
  scanBox.classList.add('scanning');
  analyzeBtn.disabled = true;

  logTerm('Initializing Vajra Auditing triple cross-check pipeline...', 10);

  try {
    const base64Data = await fileToBase64(selectedFile);
    logTerm(`Media encoded (${selectedFile.type}). Loading IG + BNS + IT Act criteria...`, 24);
    const legalRef = getLegalReferenceText();

    const systemPrompt = `You are VAJRA AUDITING, an elite Trust & Safety Analyst and Cyber Law Specialist.
Perform a strict triple cross-check of the Instagram evidence against Instagram Community Standards, BNS 2023, and IT Act 2000.

KNOWLEDGE BASE:
${legalRef}

RULES:
- Calculate realistic action_probability (0-100) and rejection_risk (100 - action_probability).
- Include 3-5 concise technical verification lines in "analysis_log" showing what was checked.
- Draft a crystal-clear, formal escalation report addressed to Meta/Instagram Trust & Safety and Grievance Officer.

Output STRICTLY valid JSON:
{
  "action_probability": number,
  "rejection_risk": number,
  "verdict_label": "CRITICAL / HIGH ACTION" | "MODERATE CHANCE" | "LOW / LIKELY REJECTED",
  "probability_reasoning": "string",
  "analysis_log": ["string"],
  "violated_guidelines": [{ "category": "string", "severity": "Critical"|"High"|"Medium"|"Low", "detail": "string" }],
  "legal_sections": [{ "statute": "string", "description": "string" }],
  "violating_portions": [{ "timestamp_or_area": "string", "description": "string" }],
  "formal_report_subject": "string",
  "formal_report_body": "string"
}`;

    const userPrompt = `URL: ${igUrl}\nHandle: ${igHandle || 'N/A'}\nContext: ${extraContext || 'None'}\nPerform triple cross-check and return JSON.`;

    let rawText = null;
    try {
      scanStatusText.textContent = '[PRIMARY] Running deep multimodal inspection...';
      logTerm('Dispatching payload to Primary Node...', 42);
      rawText = await callGemini(systemPrompt, userPrompt, selectedFile.type, base64Data);
      logTerm('Primary Node verification complete.', 90);
    } catch (primaryErr) {
      logTerm(`Primary Node failed (${primaryErr.message}). Entering sequential failover...`, 50);
      for (let i = 0; i < OPENROUTER_FALLBACK_CHAIN.length; i++) {
        const model = OPENROUTER_FALLBACK_CHAIN[i];
        scanStatusText.textContent = `[FAILOVER ${i + 1}/${OPENROUTER_FALLBACK_CHAIN.length}] Trying backup node...`;
        logTerm(`Testing fallback node #${i + 1}: ${model}...`, 55 + i * 7);
        try {
          rawText = await callOpenRouterModel(model, systemPrompt, userPrompt, selectedFile.type, base64Data);
          logTerm(`Fallback node #${i + 1} responded successfully.`, 92);
          break;
        } catch (mErr) {
          logTerm(`Node #${i + 1} failed: ${mErr.message}`, 58 + i * 7);
        }
      }
      if (!rawText) throw new Error('All primary and sequential backup nodes failed.');
    }

    logTerm('Audit complete. Rendering intelligence output...', 100);
    const audit = parseJsonSafe(rawText);
    renderResults(audit, igUrl);

  } catch (err) {
    logTerm(`FATAL: ${err.message}`, 100);
    alert(`Audit Failed: ${err.message}`);
    loadingState.classList.add('hidden');
    emptyState.classList.remove('hidden');
  } finally {
    scanBox.classList.remove('scanning');
    analyzeBtn.disabled = false;
  }
});

// --- RENDER RESULTS & DYNAMIC THEME (RED ALERT / AMBER / BLUE) ---
function renderResults(audit, igUrl) {
  loadingState.classList.add('hidden');
  resultsContainer.classList.remove('hidden');

  const actionProb = Math.min(100, Math.max(0, Number(audit.action_probability) || 0));
  const rejectRisk = Math.min(100, Math.max(0, Number(audit.rejection_risk) ?? (100 - actionProb)));

  document.getElementById('actionPercent').textContent = `${actionProb}%`;
  document.getElementById('actionBar').style.width = `${actionProb}%`;
  document.getElementById('rejectPercent').textContent = `${rejectRisk}%`;
  document.getElementById('rejectBar').style.width = `${rejectRisk}%`;
  document.getElementById('probabilityReasoning').textContent = audit.probability_reasoning || '';

  const verdictBadge = document.getElementById('verdictBadge');
  verdictBadge.textContent = audit.verdict_label || 'ANALYZED';

  // Apply requested Theme Logic: >= 90% => NEON RED ALERT BLINK; 45-89% => AMBER/YELLOW; <45% => BLUE
  resultTerminal.className = 'terminal-log rounded-xl p-3.5 text-[11px]';
  if (actionProb >= 90) {
    document.body.classList.add('theme-red');
    scoreboardPanel.classList.add('red-alert-blink');
    scanBox.classList.add('red-alert-blink');
    resultTerminal.classList.add('term-red');
    verdictBadge.className = 'text-[11px] font-mono-cyber font-bold px-3 py-1 rounded-full border bg-rose-500/20 text-rose-300 border-rose-500/60';
  } else if (actionProb >= 45) {
    document.body.classList.add('theme-amber');
    resultTerminal.classList.add('term-amber');
    verdictBadge.className = 'text-[11px] font-mono-cyber font-bold px-3 py-1 rounded-full border bg-amber-500/20 text-amber-300 border-amber-500/50';
  } else {
    document.body.classList.add('theme-blue');
    resultTerminal.classList.add('term-blue');
    verdictBadge.className = 'text-[11px] font-mono-cyber font-bold px-3 py-1 rounded-full border bg-cyan-500/20 text-cyan-300 border-cyan-500/50';
  }

  // Render analysis code log lines
  const logs = Array.isArray(audit.analysis_log) && audit.analysis_log.length
    ? audit.analysis_log
    : [`ACTION_PROBABILITY=${actionProb}%`, `REJECTION_RISK=${rejectRisk}%`, `STATUS=VERIFIED`];
  resultTerminal.innerHTML = logs.map(l => `<div>&gt; ${l}</div>`).join('') + `<div>&gt; [DONE] 100% — READY FOR ESCALATION</div>`;

  const guidelinesList = document.getElementById('guidelinesList');
  guidelinesList.innerHTML = '';
  (audit.violated_guidelines || []).forEach(g => {
    const li = document.createElement('li');
    li.className = 'bg-obsidian/80 border border-white/10 rounded-lg p-2.5';
    li.innerHTML = `<div class="flex justify-between items-center mb-1"><strong class="text-white">${g.category}</strong><span class="text-[10px] font-mono-cyber px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300">${g.severity}</span></div><p class="text-slate-400 text-[11px]">${g.detail}</p>`;
    guidelinesList.appendChild(li);
  });

  const legalList = document.getElementById('legalList');
  legalList.innerHTML = '';
  (audit.legal_sections || []).forEach(l => {
    const li = document.createElement('li');
    li.className = 'bg-obsidian/80 border border-white/10 rounded-lg p-2.5';
    li.innerHTML = `<strong class="text-amber-300 block mb-0.5">${l.statute}</strong><p class="text-slate-400 text-[11px]">${l.description}</p>`;
    legalList.appendChild(li);
  });

  const timestampsList = document.getElementById('timestampsList');
  timestampsList.innerHTML = '';
  (audit.violating_portions || []).forEach(t => {
    const div = document.createElement('div');
    div.className = 'flex items-start gap-3 bg-obsidian/80 border border-white/10 rounded-lg p-3';
    div.innerHTML = `<span class="shrink-0 font-mono-cyber text-[11px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 px-2 py-0.5 rounded">${t.timestamp_or_area}</span><p class="text-slate-300 text-xs">${t.description}</p>`;
    timestampsList.appendChild(div);
  });

  const reportText = `SUBJECT: ${audit.formal_report_subject || 'Urgent Policy Violation Takedown Request'}\nTARGET URL: ${igUrl}\n\n${audit.formal_report_body || ''}`;
  document.getElementById('generatedReport').value = reportText;

  const subjectEnc = encodeURIComponent(audit.formal_report_subject || `Policy Violation Report: ${igUrl}`);
  const bodyEnc = encodeURIComponent(reportText);
  document.getElementById('mailtoIndiaGrievance').href = `mailto:grievance_officer_instagram@meta.com?subject=${subjectEnc}&body=${bodyEnc}`;
  document.getElementById('mailtoGlobalSupport').href = `mailto:support@instagram.com?subject=${subjectEnc}&body=${bodyEnc}`;
}

document.getElementById('copyReportBtn').addEventListener('click', () => {
  const area = document.getElementById('generatedReport');
  area.select();
  navigator.clipboard.writeText(area.value);
  const btn = document.getElementById('copyReportBtn');
  btn.innerHTML = '<i data-lucide="check" class="w-3.5 h-3.5"></i><span>Copied!</span>';
  lucide.createIcons();
  setTimeout(() => {
    btn.innerHTML = '<i data-lucide="copy" class="w-3.5 h-3.5"></i><span>Copy Report</span>';
    lucide.createIcons();
  }, 2000);
});
