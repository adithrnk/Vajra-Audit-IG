// VAJRA AUDITING v3.0 — Core Security, Sequential AI Failover & Live Telemetry Engine
lucide.createIcons();

const authGate = document.getElementById('authGate');
const mainApp = document.getElementById('mainApp');
const authForm = document.getElementById('authForm');
const gatePassword = document.getElementById('gatePassword');
const authError = document.getElementById('authError');
const authSubmitBtn = document.getElementById('authSubmitBtn');
const authTerminal = document.getElementById('authTerminal');
const logoutBtn = document.getElementById('logoutBtn');

function showAuthenticatedApp() {
  authGate.classList.add('hidden');
  mainApp.classList.remove('hidden');
  lucide.createIcons();
}

function showAuthenticationGate() {
  mainApp.classList.add('hidden');
  authGate.classList.remove('hidden');
  authForm.classList.remove('hidden');
  authTerminal.classList.add('hidden');
  authTerminal.replaceChildren();
}

async function checkSession() {
  try {
    const response = await fetch('/api/auth/session', { credentials: 'same-origin' });
    if (!response.ok) throw new Error('Authentication service unavailable.');
    if (response.ok && (await response.json()).authenticated) showAuthenticatedApp();
  } catch {
    authError.textContent = 'Authentication service unavailable. Please try again later.';
    authError.classList.remove('hidden');
  }
}

checkSession();

authForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  authSubmitBtn.disabled = true;
  authError.classList.add('hidden');
  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: gatePassword.value })
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.error || 'Authentication failed.');
    }

    authError.classList.add('hidden');
    authForm.classList.add('hidden');
    authTerminal.classList.remove('hidden');

    const lines = [
      '[AUTH] Server-verified session established...',
      '[SYS] Loading policy matrix & BNS/IT Act DB... 35%',
      '[NET] Establishing secure audit service connection... 78%',
      '[OK] Access granted. Launching VAJRA AUDITING... 100%'
    ];
    for (const line of lines) {
      const p = document.createElement('div');
      p.textContent = line;
      authTerminal.appendChild(p);
      await new Promise(r => setTimeout(r, 380));
    }
    showAuthenticatedApp();
  } catch (error) {
    authError.textContent = error.message;
    authError.classList.remove('hidden');
  } finally {
    authSubmitBtn.disabled = false;
  }
});

logoutBtn.addEventListener('click', async () => {
  try {
    const response = await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'same-origin'
    });
    if (!response.ok) throw new Error('Logout failed.');
    gatePassword.value = '';
    showAuthenticationGate();
  } catch {
    alert('Could not end the session. Please try again.');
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
let previewUrl = null;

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
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/quicktime', 'video/webm'];
  if (!allowedTypes.includes(file.type)) {
    alert('Unsupported file type. Upload an image or video in a supported format.');
    return;
  }
  selectedFile = file;
  fileNameEl.textContent = `${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`;
  uploadPrompt.classList.add('hidden');
  mediaPreviewContainer.classList.remove('hidden');
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = URL.createObjectURL(file);
  if (file.type.startsWith('video/')) {
    imagePreview.classList.add('hidden');
    videoPreview.classList.remove('hidden');
    videoPreview.src = previewUrl;
  } else {
    videoPreview.classList.add('hidden');
    imagePreview.classList.remove('hidden');
    imagePreview.src = previewUrl;
  }
}

removeMediaBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  selectedFile = null;
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = null;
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
  liveTerminal.replaceChildren();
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
    scanStatusText.textContent = '[SERVER] Running secure multimodal inspection...';
    logTerm('Sending evidence to the authenticated audit service...', 42);
    const response = await fetch('/api/audit', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        url: igUrl,
        handle: igHandle,
        context: extraContext,
        mimeType: selectedFile.type,
        base64Data
      })
    });
    const result = await response.json().catch(() => ({}));
    if (response.status === 401) {
      showAuthenticationGate();
      throw new Error('Your session expired. Please sign in again.');
    }
    if (!response.ok) throw new Error(result.error || 'The audit service could not process this request.');
    logTerm('Audit complete. Rendering intelligence output...', 100);
    renderResults(result.audit, igUrl);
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

  const actionValue = Number(audit.action_probability);
  const actionProb = Math.min(100, Math.max(0, Number.isFinite(actionValue) ? actionValue : 0));
  const rejectionValue = Number(audit.rejection_risk);
  const rejectRisk = Math.min(
    100,
    Math.max(0, Number.isFinite(rejectionValue) ? rejectionValue : 100 - actionProb)
  );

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
    ? audit.analysis_log.slice(0, 10)
    : [`ACTION_PROBABILITY=${actionProb}%`, `REJECTION_RISK=${rejectRisk}%`, `STATUS=VERIFIED`];
  resultTerminal.replaceChildren();
  [...logs, '[DONE] 100% — READY FOR ESCALATION'].forEach(line => {
    const div = document.createElement('div');
    div.textContent = `> ${String(line)}`;
    resultTerminal.appendChild(div);
  });

  const guidelinesList = document.getElementById('guidelinesList');
  guidelinesList.replaceChildren();
  (Array.isArray(audit.violated_guidelines) ? audit.violated_guidelines : [])
    .filter(g => g && typeof g === 'object').slice(0, 20).forEach(g => {
      const li = document.createElement('li');
      li.className = 'bg-obsidian/80 border border-white/10 rounded-lg p-2.5';
      const header = document.createElement('div');
      header.className = 'flex justify-between items-center mb-1';
      const category = document.createElement('strong');
      category.className = 'text-white';
      category.textContent = String(g.category || '');
      const severity = document.createElement('span');
      severity.className = 'text-[10px] font-mono-cyber px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300';
      severity.textContent = String(g.severity || '');
      const detail = document.createElement('p');
      detail.className = 'text-slate-400 text-[11px]';
      detail.textContent = String(g.detail || '');
      header.append(category, severity);
      li.append(header, detail);
      guidelinesList.appendChild(li);
    });

  const legalList = document.getElementById('legalList');
  legalList.replaceChildren();
  (Array.isArray(audit.legal_sections) ? audit.legal_sections : [])
    .filter(l => l && typeof l === 'object').slice(0, 20).forEach(l => {
      const li = document.createElement('li');
      li.className = 'bg-obsidian/80 border border-white/10 rounded-lg p-2.5';
      const statute = document.createElement('strong');
      statute.className = 'text-amber-300 block mb-0.5';
      statute.textContent = String(l.statute || '');
      const description = document.createElement('p');
      description.className = 'text-slate-400 text-[11px]';
      description.textContent = String(l.description || '');
      li.append(statute, description);
      legalList.appendChild(li);
    });

  const timestampsList = document.getElementById('timestampsList');
  timestampsList.replaceChildren();
  (Array.isArray(audit.violating_portions) ? audit.violating_portions : [])
    .filter(t => t && typeof t === 'object').slice(0, 30).forEach(t => {
      const div = document.createElement('div');
      div.className = 'flex items-start gap-3 bg-obsidian/80 border border-white/10 rounded-lg p-3';
      const location = document.createElement('span');
      location.className = 'shrink-0 font-mono-cyber text-[11px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 px-2 py-0.5 rounded';
      location.textContent = String(t.timestamp_or_area || '');
      const description = document.createElement('p');
      description.className = 'text-slate-300 text-xs';
      description.textContent = String(t.description || '');
      div.append(location, description);
      timestampsList.appendChild(div);
    });

  const reportSubject = String(audit.formal_report_subject || 'Urgent Policy Violation Takedown Request');
  const reportText = `SUBJECT: ${reportSubject}\nTARGET URL: ${igUrl}\n\n${String(audit.formal_report_body || '')}`;
  document.getElementById('generatedReport').value = reportText;

  const subjectEnc = encodeURIComponent(reportSubject || `Policy Violation Report: ${igUrl}`);
  const bodyEnc = encodeURIComponent(reportText);
  document.getElementById('mailtoIndiaGrievance').href = `mailto:grievance_officer_instagram@meta.com?subject=${subjectEnc}&body=${bodyEnc}`;
  document.getElementById('mailtoGlobalSupport').href = `mailto:support@instagram.com?subject=${subjectEnc}&body=${bodyEnc}`;
}

document.getElementById('copyReportBtn').addEventListener('click', () => {
  const area = document.getElementById('generatedReport');
  area.select();
  navigator.clipboard.writeText(area.value).catch(() => {
    alert('Could not copy the report. Please copy it manually.');
  });
  const btn = document.getElementById('copyReportBtn');
  setCopyButtonLabel(btn, 'check', 'Copied!');
  lucide.createIcons();
  setTimeout(() => {
    setCopyButtonLabel(btn, 'copy', 'Copy Report');
    lucide.createIcons();
  }, 2000);
});

function setCopyButtonLabel(button, iconName, label) {
  const icon = document.createElement('i');
  icon.dataset.lucide = iconName;
  icon.className = 'w-3.5 h-3.5';
  const text = document.createElement('span');
  text.textContent = label;
  button.replaceChildren(icon, text);
}
