// Initialize Lucide Icons
lucide.createIcons();

// Default Embedded API Key (can be overridden in UI via localStorage)
const DEFAULT_API_KEY = "AQ.Ab8RN6JRPDZwenIy6SWbbovuHcEHwifovAbOxGK9QfTEQwmUeg";

// DOM Elements
const apiModal = document.getElementById('apiModal');
const apiSettingsBtn = document.getElementById('apiSettingsBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const saveApiKeyBtn = document.getElementById('saveApiKeyBtn');
const clearApiKeyBtn = document.getElementById('clearApiKeyBtn');
const apiKeyInput = document.getElementById('apiKeyInput');
const apiStatusText = document.getElementById('apiStatusText');

const dropZone = document.getElementById('dropZone');
const mediaFileInput = document.getElementById('mediaFile');
const uploadPrompt = document.getElementById('uploadPrompt');
const mediaPreviewContainer = document.getElementById('mediaPreviewContainer');
const imagePreview = document.getElementById('imagePreview');
const videoPreview = document.getElementById('videoPreview');
const fileNameEl = document.getElementById('fileName');
const removeMediaBtn = document.getElementById('removeMediaBtn');

const auditForm = document.getElementById('auditForm');
const analyzeBtn = document.getElementById('analyzeBtn');
const emptyState = document.getElementById('emptyState');
const loadingState = document.getElementById('loadingState');
const resultsContainer = document.getElementById('resultsContainer');

let selectedFile = null;

function getActiveApiKey() {
  return localStorage.getItem('vajra_gemini_api_key') || DEFAULT_API_KEY;
}

function updateApiStatus() {
  const customKey = localStorage.getItem('vajra_gemini_api_key');
  if (customKey) {
    apiStatusText.textContent = 'Custom API Active';
    apiStatusText.classList.add('text-emerald-400');
  } else {
    apiStatusText.textContent = 'Inbuilt API Ready';
    apiStatusText.classList.add('text-emerald-400');
  }
}
updateApiStatus();

apiSettingsBtn.addEventListener('click', () => {
  apiKeyInput.value = localStorage.getItem('vajra_gemini_api_key') || '';
  apiModal.classList.remove('hidden');
});

closeModalBtn.addEventListener('click', () => apiModal.classList.add('hidden'));

saveApiKeyBtn.addEventListener('click', () => {
  const key = apiKeyInput.value.trim();
  if (!key) {
    alert('Please enter a valid Gemini API key.');
    return;
  }
  localStorage.setItem('vajra_gemini_api_key', key);
  updateApiStatus();
  apiModal.classList.add('hidden');
});

clearApiKeyBtn.addEventListener('click', () => {
  localStorage.removeItem('vajra_gemini_api_key');
  apiKeyInput.value = '';
  updateApiStatus();
  apiModal.classList.add('hidden');
});

// --- File Upload Handling ---
dropZone.addEventListener('click', (e) => {
  if (e.target.id !== 'removeMediaBtn') {
    mediaFileInput.click();
  }
});

dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZone.classList.add('border-blue-500');
});

dropZone.addEventListener('dragleave', () => {
  dropZone.classList.remove('border-blue-500');
});

dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.classList.remove('border-blue-500');
  if (e.dataTransfer.files.length > 0) {
    handleFileSelect(e.dataTransfer.files[0]);
  }
});

mediaFileInput.addEventListener('change', (e) => {
  if (e.target.files.length > 0) {
    handleFileSelect(e.target.files[0]);
  }
});

function handleFileSelect(file) {
  const maxMB = 18;
  if (file.size > maxMB * 1024 * 1024) {
    alert(`File is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Please upload a clip or screenshot under ${maxMB} MB.`);
    return;
  }

  selectedFile = file;
  fileNameEl.textContent = `${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`;
  uploadPrompt.classList.add('hidden');
  mediaPreviewContainer.classList.remove('hidden');

  const objectUrl = URL.createObjectURL(file);
  if (file.type.startsWith('video/')) {
    imagePreview.classList.add('hidden');
    videoPreview.classList.remove('hidden');
    videoPreview.src = objectUrl;
  } else {
    videoPreview.classList.add('hidden');
    imagePreview.classList.remove('hidden');
    imagePreview.src = objectUrl;
  }
}

removeMediaBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  selectedFile = null;
  mediaFileInput.value = '';
  videoPreview.src = '';
  imagePreview.src = '';
  mediaPreviewContainer.classList.add('hidden');
  uploadPrompt.classList.remove('hidden');
});

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// --- Main Audit Execution ---
auditForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const apiKey = getActiveApiKey();
  if (!apiKey) {
    apiModal.classList.remove('hidden');
    return;
  }

  if (!selectedFile) {
    alert('Please upload the video, reel, or screenshot evidence first.');
    return;
  }

  const igUrl = document.getElementById('igUrl').value.trim();
  const igHandle = document.getElementById('igHandle').value.trim();
  const extraContext = document.getElementById('extraContext').value.trim();

  emptyState.classList.add('hidden');
  resultsContainer.classList.add('hidden');
  loadingState.classList.remove('hidden');
  analyzeBtn.disabled = true;

  try {
    const base64Data = await fileToBase64(selectedFile);
    const legalRef = typeof getLegalReferenceText === 'function' ? getLegalReferenceText() : '';

    const systemPrompt = `You are VAJRA-AUDIT v2.0, an expert Trust & Safety Policy Analyst and Indian Cyber Law specialist.
Analyze the provided Instagram media (video/image) and metadata with extreme precision and objectivity.

Use ONLY the following verified Indian Legal Knowledge Base when mapping legal statutes:
${legalRef}

Your tasks:
1. Determine if the content genuinely violates Instagram Community Guidelines.
2. Estimate the realistic Action Probability Percentage (0-100%) that Instagram/Meta will accept a report and remove the content or penalize the account, and the corresponding Rejection Risk Percentage (100 - action_probability). Be honest and realistic—do not inflate scores if the violation is weak.
3. List exact violated Instagram Community Guidelines categories.
4. Map applicable Indian legal provisions from the inbuilt BNS 2023 / IT Act 2000 reference above.
5. Pinpoint exact violating timestamps (e.g., "00:03 - 00:08") for videos, or specific visual elements for images.
6. Draft a crystal-clear, formal, high-impact takedown report ready to be submitted directly to Meta/Instagram's moderation or grievance team.

Output STRICTLY valid JSON matching this exact schema:
{
  "action_probability": number,
  "rejection_risk": number,
  "verdict_label": "HIGH ACTION LIKELIHOOD" | "MODERATE CHANCE" | "LOW / LIKELY REJECTED",
  "probability_reasoning": "string",
  "violated_guidelines": [
    { "category": "string", "severity": "Critical" | "High" | "Medium" | "Low", "detail": "string" }
  ],
  "legal_sections": [
    { "statute": "string", "description": "string" }
  ],
  "violating_portions": [
    { "timestamp_or_area": "string", "description": "string" }
  ],
  "formal_report_subject": "string",
  "formal_report_body": "string"
}`;

    const userPrompt = `Analyze this Instagram evidence:
- Target URL: ${igUrl}
- Target Handle: ${igHandle || 'Not specified'}
- Reporter Notes: ${extraContext || 'None'}

Inspect every frame/detail carefully and return the structured JSON audit.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [
            {
              role: 'user',
              parts: [
                { text: userPrompt },
                {
                  inlineData: {
                    mimeType: selectedFile.type,
                    data: base64Data
                  }
                }
              ]
            }
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.2
          }
        })
      }
    );

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error?.message || `API Error (${response.status})`);
    }

    const data = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) throw new Error('Empty response from Gemini API.');

    const audit = JSON.parse(rawText);
    renderResults(audit, igUrl);

  } catch (err) {
    alert(`Audit Failed: ${err.message}\n\nTip: If this is an API key error, click "API Ready" at the top right and paste a Google AI Studio key (starts with AIzaSy...).`);
    loadingState.classList.add('hidden');
    emptyState.classList.remove('hidden');
  } finally {
    analyzeBtn.disabled = false;
  }
});

// --- Render Results ---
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
  verdictBadge.className = 'text-xs font-bold px-3 py-1 rounded-full border ';
  if (actionProb >= 70) {
    verdictBadge.className += 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
  } else if (actionProb >= 40) {
    verdictBadge.className += 'bg-amber-500/20 text-amber-300 border-amber-500/40';
  } else {
    verdictBadge.className += 'bg-rose-500/20 text-rose-300 border-rose-500/40';
  }

  const guidelinesList = document.getElementById('guidelinesList');
  guidelinesList.innerHTML = '';
  (audit.violated_guidelines || []).forEach((g) => {
    const li = document.createElement('li');
    li.className = 'bg-obsidian border border-borderline rounded-lg p-2.5';
    li.innerHTML = `<div class="flex justify-between items-center mb-1"><strong class="text-white">${g.category}</strong><span class="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300">${g.severity}</span></div><p class="text-slate-400 text-[11px]">${g.detail}</p>`;
    guidelinesList.appendChild(li);
  });

  const legalList = document.getElementById('legalList');
  legalList.innerHTML = '';
  (audit.legal_sections || []).forEach((l) => {
    const li = document.createElement('li');
    li.className = 'bg-obsidian border border-borderline rounded-lg p-2.5';
    li.innerHTML = `<strong class="text-amber-300 block mb-0.5">${l.statute}</strong><p class="text-slate-400 text-[11px]">${l.description}</p>`;
    legalList.appendChild(li);
  });

  const timestampsList = document.getElementById('timestampsList');
  timestampsList.innerHTML = '';
  (audit.violating_portions || []).forEach((t) => {
    const div = document.createElement('div');
    div.className = 'flex items-start gap-3 bg-obsidian border border-borderline rounded-lg p-3';
    div.innerHTML = `<span class="shrink-0 font-mono text-[11px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 px-2 py-0.5 rounded">${t.timestamp_or_area}</span><p class="text-slate-300 text-xs">${t.description}</p>`;
    timestampsList.appendChild(div);
  });

  const reportText = `SUBJECT: ${audit.formal_report_subject || 'Urgent Policy Violation Takedown Request'}\nTARGET URL: ${igUrl}\n\n${audit.formal_report_body || ''}`;
  document.getElementById('generatedReport').value = reportText;

  const subjectEnc = encodeURIComponent(audit.formal_report_subject || `Policy Violation Report: ${igUrl}`);
  const bodyEnc = encodeURIComponent(reportText);
  document.getElementById('mailtoGrievance').href = `mailto:grievance_officer_instagram@meta.com?subject=${subjectEnc}&body=${bodyEnc}`;
}

document.getElementById('copyReportBtn').addEventListener('click', () => {
  const reportArea = document.getElementById('generatedReport');
  reportArea.select();
  navigator.clipboard.writeText(reportArea.value);
  const btn = document.getElementById('copyReportBtn');
  btn.innerHTML = '<i data-lucide="check" class="w-3.5 h-3.5"></i><span>Copied!</span>';
  lucide.createIcons();
  setTimeout(() => {
    btn.innerHTML = '<i data-lucide="copy" class="w-3.5 h-3.5"></i><span>Copy Report</span>';
    lucide.createIcons();
  }, 2000);
});
