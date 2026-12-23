const DEFAULT_API_BASE = "https://brandcontent-gray.vercel.app";

const els = {
  syncBtn: document.getElementById("sync-btn"),
  settingsToggle: document.getElementById("settings-toggle"),
  settingsPanel: document.getElementById("settings-panel"),
  apiBaseInput: document.getElementById("api-base-input"),
  syncTokenInput: document.getElementById("sync-token-input"),
  saveConnectBtn: document.getElementById("save-connect-btn"),
  openProfileLink: document.getElementById("open-profile-link"),
  connectStatus: document.getElementById("connect-status"),
  brandSelect: document.getElementById("brand-select"),
  copyLangSelect: document.getElementById("copy-lang-select"),
  brandMeta: document.getElementById("brand-meta"),
  contextBadge: document.getElementById("context-badge"),
  draftInput: document.getElementById("draft-input"),
  guardrailBox: document.getElementById("guardrail-box"),
  checkBtn: document.getElementById("check-btn"),
  autofixBtn: document.getElementById("autofix-btn"),
  resultCard: document.getElementById("result-card"),
  scoreLine: document.getElementById("score-line"),
  verdictBadge: document.getElementById("verdict-badge"),
  summaryText: document.getElementById("summary-text"),
  issuesBlock: document.getElementById("issues-block"),
  issuesList: document.getElementById("issues-list"),
  rewriteText: document.getElementById("rewrite-text"),
  copyRewriteBtn: document.getElementById("copy-rewrite-btn"),
  errorBanner: document.getElementById("error-banner"),
};

let state = {
  apiBase: DEFAULT_API_BASE,
  syncToken: "",
  brands: [],
  glossaryTerms: [],
  forbiddenWords: [],
  activeBrandId: null,
  context: "",
};

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getActiveBrand() {
  return (
    state.brands.find((b) => b.id === state.activeBrandId) ||
    state.brands[0] ||
    null
  );
}

function getActiveRules() {
  const brand = getActiveBrand();
  if (!brand) return { glossary: [], forbidden: [] };
  const lang = els.copyLangSelect.value;
  const isBilingual = brand.primaryLanguage === "both";

  const glossary = state.glossaryTerms.filter(
    (g) => g.brandId === brand.id && (!isBilingual || (g.language || "id") === lang)
  );
  const forbidden = state.forbiddenWords.filter(
    (f) => f.brandId === brand.id && (!isBilingual || (f.language || "id") === lang)
  );
  return { glossary, forbidden };
}

function scanDraftLocal(text) {
  const { glossary, forbidden } = getActiveRules();
  const hits = [];

  for (const g of glossary) {
    const term = (g.avoidedTerm || "").trim();
    if (!term) continue;
    const regex = new RegExp(`\\b${escapeRegExp(term)}\\b`, "gi");
    if (regex.test(text)) {
      hits.push({
        type: "glossary",
        term,
        replacement: g.preferredTerm,
      });
    }
  }

  for (const f of forbidden) {
    const term = (f.term || "").trim();
    if (!term) continue;
    const regex = new RegExp(`\\b${escapeRegExp(term)}\\b`, "gi");
    if (regex.test(text)) {
      hits.push({
        type: "forbidden",
        term,
        reason: f.reason || "Blocked phrase",
      });
    }
  }

  return hits;
}

function renderLocalGuardrail() {
  const text = els.draftInput.value.trim();
  const brand = getActiveBrand();
  if (!text || !brand) {
    els.guardrailBox.classList.add("hidden");
    els.autofixBtn.classList.add("hidden");
    return;
  }

  const hits = scanDraftLocal(text);
  els.guardrailBox.classList.remove("hidden");

  if (hits.length === 0) {
    els.guardrailBox.className = "guardrail-box guardrail-pass";
    els.guardrailBox.textContent = "0 glossary or forbidden-word violations found.";
    els.autofixBtn.classList.add("hidden");
  } else {
    els.guardrailBox.className = "guardrail-box guardrail-fail";
    const summary = hits
      .map((h) =>
        h.type === "glossary"
          ? `"${h.term}" -> "${h.replacement}"`
          : `"${h.term}" (blocked)`
      )
      .join(" · ");
    els.guardrailBox.textContent = `${hits.length} rule violation(s): ${summary}`;
    els.autofixBtn.classList.remove("hidden");
  }
}

function renderBrands() {
  els.brandSelect.innerHTML = "";
  if (state.brands.length === 0) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "No brand synced yet";
    els.brandSelect.appendChild(opt);
    els.brandMeta.textContent =
      "Click Connect above and paste your Sync Token from BrandRail Profile.";
    els.settingsPanel.classList.remove("hidden");
    return;
  }

  for (const b of state.brands) {
    const opt = document.createElement("option");
    opt.value = b.id;
    opt.textContent = b.name || "Untitled Brand";
    if (b.id === state.activeBrandId) opt.selected = true;
    els.brandSelect.appendChild(opt);
  }

  const brand = getActiveBrand();
  if (brand) {
    if (brand.primaryLanguage === "en") els.copyLangSelect.value = "en";
    if (brand.primaryLanguage === "id") els.copyLangSelect.value = "id";
    const { glossary, forbidden } = getActiveRules();
    els.brandMeta.textContent = `${glossary.length} glossary terms · ${forbidden.length} forbidden phrases · ${brand.voicePillars?.length || 0} voice pillars`;
  }
  renderLocalGuardrail();
}

function showError(msg) {
  if (!msg) {
    els.errorBanner.classList.add("hidden");
    els.errorBanner.textContent = "";
    return;
  }
  els.errorBanner.classList.remove("hidden");
  els.errorBanner.textContent = msg;
}

async function syncBrands() {
  showError("");
  const base = (els.apiBaseInput.value.trim() || DEFAULT_API_BASE).replace(/\/$/, "");
  const token = els.syncTokenInput.value.trim();

  if (!token) {
    els.connectStatus.textContent = "Paste your Sync Token from BrandRail Profile first.";
    els.settingsPanel.classList.remove("hidden");
    return;
  }

  els.syncBtn.disabled = true;
  els.saveConnectBtn.disabled = true;
  els.connectStatus.textContent = "Syncing your BrandRail workspace...";

  try {
    const res = await fetch(`${base}/api/extension/sync`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Sync failed.");
    }

    state.apiBase = base;
    state.syncToken = token;
    state.brands = data.brands || [];
    state.glossaryTerms = data.glossaryTerms || [];
    state.forbiddenWords = data.forbiddenWords || [];
    state.activeBrandId = data.activeBrandId || state.brands[0]?.id || null;

    await chrome.storage.local.set({
      brandrailConfig: {
        apiBase: state.apiBase,
        syncToken: state.syncToken,
        brands: state.brands,
        glossaryTerms: state.glossaryTerms,
        forbiddenWords: state.forbiddenWords,
        activeBrandId: state.activeBrandId,
      },
    });

    els.connectStatus.textContent = `Connected as ${data.user?.email || "BrandRail User"} (${state.brands.length} brand synced).`;
    els.settingsPanel.classList.add("hidden");
    renderBrands();
  } catch (err) {
    els.connectStatus.textContent = err.message || "Could not sync.";
    showError(err.message || "Could not sync with BrandRail.");
  } finally {
    els.syncBtn.disabled = false;
    els.saveConnectBtn.disabled = false;
  }
}

async function runFullCheck() {
  showError("");
  const brand = getActiveBrand();
  const copy = els.draftInput.value.trim();

  if (!brand) {
    showError("Connect your BrandRail account first to load your Brand DNA.");
    els.settingsPanel.classList.remove("hidden");
    return;
  }
  if (!copy) {
    showError("Highlight text on a webpage or paste draft copy first.");
    return;
  }

  const { glossary, forbidden } = getActiveRules();
  els.checkBtn.disabled = true;
  els.checkBtn.textContent = "Checking grammar & Brand DNA...";

  try {
    const res = await fetch(`${state.apiBase}/api/extension/check`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        brand,
        copy,
        context: state.context || "Browser tab",
        glossaryTerms: glossary,
        forbiddenWords: forbidden,
        uiLanguage: els.copyLangSelect.value,
        targetLanguage: els.copyLangSelect.value,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.audit) {
      throw new Error(data.error || "Check failed.");
    }

    const audit = data.audit;
    els.resultCard.classList.remove("hidden");
    els.scoreLine.textContent = `${audit.alignmentScore} / 100`;
    els.verdictBadge.textContent = audit.verdict;
    els.verdictBadge.className =
      audit.alignmentScore >= 80
        ? "pill-ok"
        : audit.alignmentScore >= 55
          ? "pill-warn"
          : "pill-bad";
    els.summaryText.textContent = audit.summary;

    els.issuesList.innerHTML = "";
    if (Array.isArray(audit.issues) && audit.issues.length > 0) {
      els.issuesBlock.classList.remove("hidden");
      for (const item of audit.issues) {
        const li = document.createElement("li");
        li.textContent = `${item.issue} -> ${item.suggestion}`;
        els.issuesList.appendChild(li);
      }
    } else {
      els.issuesBlock.classList.add("hidden");
    }

    els.rewriteText.textContent = audit.rewrittenCopy || copy;
  } catch (err) {
    showError(err.message || "Could not check copy.");
  } finally {
    els.checkBtn.disabled = false;
    els.checkBtn.textContent = "Check grammar & Brand DNA";
  }
}

function applyAutoFix() {
  const { glossary, forbidden } = getActiveRules();
  let next = els.draftInput.value;

  for (const g of glossary) {
    const term = (g.avoidedTerm || "").trim();
    if (!term) continue;
    next = next.replace(new RegExp(`\\b${escapeRegExp(term)}\\b`, "gi"), g.preferredTerm);
  }
  for (const f of forbidden) {
    const term = (f.term || "").trim();
    if (!term) continue;
    next = next.replace(new RegExp(`\\b${escapeRegExp(term)}\\b`, "gi"), "[REMOVED]");
  }

  els.draftInput.value = next;
  renderLocalGuardrail();
}

function applyPendingDraft(pending) {
  if (!pending || !pending.text) return;
  els.draftInput.value = pending.text;
  state.context = pending.context || "";
  if (state.context) {
    els.contextBadge.textContent = state.context;
    els.contextBadge.classList.remove("hidden");
  }
  renderLocalGuardrail();
}

async function init() {
  const stored = await chrome.storage.local.get([
    "brandrailConfig",
    "brandrailPendingDraft",
  ]);
  const cfg = stored.brandrailConfig;
  if (cfg) {
    state.apiBase = cfg.apiBase || DEFAULT_API_BASE;
    state.syncToken = cfg.syncToken || "";
    state.brands = cfg.brands || [];
    state.glossaryTerms = cfg.glossaryTerms || [];
    state.forbiddenWords = cfg.forbiddenWords || [];
    state.activeBrandId = cfg.activeBrandId || state.brands[0]?.id || null;
  }

  els.apiBaseInput.value = state.apiBase;
  els.syncTokenInput.value = state.syncToken;
  els.openProfileLink.href = `${state.apiBase}/profile`;

  renderBrands();
  if (stored.brandrailPendingDraft) {
    applyPendingDraft(stored.brandrailPendingDraft);
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.brandrailPendingDraft?.newValue) {
      applyPendingDraft(changes.brandrailPendingDraft.newValue);
    }
  });
}

els.settingsToggle.addEventListener("click", () => {
  els.settingsPanel.classList.toggle("hidden");
});
els.apiBaseInput.addEventListener("input", () => {
  const base = (els.apiBaseInput.value.trim() || DEFAULT_API_BASE).replace(/\/$/, "");
  els.openProfileLink.href = `${base}/profile`;
});
els.saveConnectBtn.addEventListener("click", () => void syncBrands());
els.syncBtn.addEventListener("click", () => void syncBrands());
els.brandSelect.addEventListener("change", () => {
  state.activeBrandId = els.brandSelect.value;
  renderBrands();
});
els.copyLangSelect.addEventListener("change", () => renderBrands());
els.draftInput.addEventListener("input", () => renderLocalGuardrail());
els.checkBtn.addEventListener("click", () => void runFullCheck());
els.autofixBtn.addEventListener("click", () => applyAutoFix());
els.copyRewriteBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(els.rewriteText.textContent || "");
    els.copyRewriteBtn.textContent = "Copied";
    setTimeout(() => {
      els.copyRewriteBtn.textContent = "Copy rewrite";
    }, 1500);
  } catch {
    // Clipboard unavailable
  }
});

void init();
