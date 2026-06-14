import { looseExample, sampleEvidence } from "../data/sample-evidence.js";
import { buildPacket, parseEvidenceText } from "./evidence-engine.js";

const STORAGE_KEY = "customer-evidence-packet-builder.state";

let currentPacket = null;

const elements = {
  form: document.querySelector("#packetForm"),
  accountInput: document.querySelector("#accountInput"),
  projectInput: document.querySelector("#projectInput"),
  decisionInput: document.querySelector("#decisionInput"),
  audienceInput: document.querySelector("#audienceInput"),
  windowInput: document.querySelector("#windowInput"),
  rawInput: document.querySelector("#rawInput"),
  loadDemoButton: document.querySelector("#loadDemoButton"),
  sampleTextButton: document.querySelector("#sampleTextButton"),
  resetButton: document.querySelector("#resetButton"),
  copyMarkdownButton: document.querySelector("#copyMarkdownButton"),
  copyJsonButton: document.querySelector("#copyJsonButton"),
  metricReadiness: document.querySelector("#metricReadiness"),
  metricEvidence: document.querySelector("#metricEvidence"),
  metricRisks: document.querySelector("#metricRisks"),
  metricConfidence: document.querySelector("#metricConfidence"),
  packetTitle: document.querySelector("#packetTitle"),
  decisionPill: document.querySelector("#decisionPill"),
  recommendationText: document.querySelector("#recommendationText"),
  summaryText: document.querySelector("#summaryText"),
  topEvidenceList: document.querySelector("#topEvidenceList"),
  riskList: document.querySelector("#riskList"),
  implementationList: document.querySelector("#implementationList"),
  questionList: document.querySelector("#questionList"),
  sourceTable: document.querySelector("#sourceTable"),
  exportOutput: document.querySelector("#exportOutput")
};

elements.form.addEventListener("submit", (event) => {
  event.preventDefault();
  buildFromForm();
});

elements.loadDemoButton.addEventListener("click", () => {
  hydrateForm(sampleEvidence);
  elements.rawInput.value = JSON.stringify(sampleEvidence, null, 2);
  buildFromForm();
});

elements.sampleTextButton.addEventListener("click", () => {
  elements.accountInput.value = "Northstar Health";
  elements.projectInput.value = "AI-assisted patient intake triage";
  elements.decisionInput.value = "Should Northstar run a two-week pilot before the QBR?";
  elements.audienceInput.value = "client";
  elements.windowInput.value = "this week";
  elements.rawInput.value = looseExample;
  buildFromForm();
});

elements.resetButton.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  currentPacket = null;
  elements.form.reset();
  renderEmpty();
});

elements.copyMarkdownButton.addEventListener("click", async () => {
  if (!currentPacket) return;
  elements.exportOutput.value = currentPacket.markdown;
  await copyToClipboard(currentPacket.markdown);
});

elements.copyJsonButton.addEventListener("click", async () => {
  if (!currentPacket) return;
  const text = JSON.stringify(currentPacket, null, 2);
  elements.exportOutput.value = text;
  await copyToClipboard(text);
});

loadState();

function buildFromForm() {
  const defaults = {
    account: elements.accountInput.value,
    project: elements.projectInput.value,
    decision: elements.decisionInput.value,
    audience: elements.audienceInput.value,
    reviewWindow: elements.windowInput.value
  };
  const parsed = parseEvidenceText(elements.rawInput.value, defaults);
  const packet = buildPacket(parsed, defaults);

  currentPacket = packet;
  saveState();
  renderPacket(packet);
}

function hydrateForm(data) {
  elements.accountInput.value = data.account || "";
  elements.projectInput.value = data.project || "";
  elements.decisionInput.value = data.decision || "";
  elements.audienceInput.value = data.audience || "client";
  elements.windowInput.value = data.reviewWindow || "this week";
}

function saveState() {
  const payload = {
    account: elements.accountInput.value,
    project: elements.projectInput.value,
    decision: elements.decisionInput.value,
    audience: elements.audienceInput.value,
    reviewWindow: elements.windowInput.value,
    raw: elements.rawInput.value,
    packet: currentPacket
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      hydrateForm(sampleEvidence);
      elements.rawInput.value = JSON.stringify(sampleEvidence, null, 2);
      buildFromForm();
      return;
    }
    const saved = JSON.parse(raw);
    hydrateForm(saved);
    elements.rawInput.value = saved.raw || "";
    currentPacket = saved.packet;
    if (currentPacket) renderPacket(currentPacket);
    else renderEmpty();
  } catch {
    renderEmpty();
  }
}

function renderPacket(packet) {
  elements.metricReadiness.textContent = packet.readiness;
  elements.metricEvidence.textContent = packet.metrics.evidenceCount;
  elements.metricRisks.textContent = packet.metrics.riskCount;
  elements.metricConfidence.textContent = packet.confidence;
  elements.packetTitle.textContent = packet.title;
  elements.decisionPill.textContent = packet.recommendedDecision.startsWith("Proceed") ? "Move" : "Gather";
  elements.decisionPill.dataset.status = packet.readiness >= 78 ? "high" : packet.readiness >= 58 ? "medium" : "low";
  elements.recommendationText.textContent = packet.recommendedDecision;
  elements.summaryText.textContent = packet.summary;
  elements.topEvidenceList.innerHTML = renderEvidence(packet.topEvidence);
  elements.riskList.innerHTML = renderRisks(packet.risks);
  elements.implementationList.innerHTML = renderPlainList(packet.implementationPlan);
  elements.questionList.innerHTML = renderPlainList(packet.openQuestions);
  elements.sourceTable.innerHTML = renderSourceMap(packet.sourceMap);
  elements.exportOutput.value = packet.markdown;
}

function renderEmpty() {
  elements.metricReadiness.textContent = "0";
  elements.metricEvidence.textContent = "0";
  elements.metricRisks.textContent = "0";
  elements.metricConfidence.textContent = "-";
  elements.packetTitle.textContent = "No packet yet";
  elements.decisionPill.textContent = "Waiting";
  elements.decisionPill.dataset.status = "low";
  elements.recommendationText.textContent = "Load demo data or paste evidence to generate the first packet.";
  elements.summaryText.textContent = "The builder will score readiness, separate evidence from risk, and produce audience-specific language.";
  elements.topEvidenceList.innerHTML = emptyItem("No evidence analyzed yet.");
  elements.riskList.innerHTML = emptyItem("No objections analyzed yet.");
  elements.implementationList.innerHTML = emptyItem("No implementation plan yet.");
  elements.questionList.innerHTML = emptyItem("No open questions yet.");
  elements.sourceTable.innerHTML = emptyItem("No sources mapped yet.");
  elements.exportOutput.value = "";
}

function renderEvidence(items) {
  if (!items.length) return emptyItem("No evidence found.");
  return items
    .map(
      (item) => `
        <article class="mini-card">
          <div class="mini-card-head">
            <strong>${escapeHtml(item.title)}</strong>
            <span>${item.score}</span>
          </div>
          <p>${escapeHtml(item.summary)}</p>
          <div class="tag-row">${item.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}</div>
        </article>
      `
    )
    .join("");
}

function renderRisks(items) {
  if (!items.length) return emptyItem("No risk found.");
  return items
    .map(
      (item) => `
        <article class="mini-card">
          <strong>${escapeHtml(item.issue)}</strong>
          <p>${escapeHtml(item.response)}</p>
        </article>
      `
    )
    .join("");
}

function renderPlainList(items) {
  if (!items.length) return emptyItem("Nothing captured.");
  return items.map((item) => `<div class="list-row">${escapeHtml(item)}</div>`).join("");
}

function renderSourceMap(items) {
  if (!items.length) return emptyItem("No source references yet.");
  return items
    .map(
      (item) => `
        <div class="source-row">
          <strong>${escapeHtml(item.label)}</strong>
          <span>${escapeHtml(item.reference)}</span>
        </div>
      `
    )
    .join("");
}

function emptyItem(text) {
  return `<div class="empty-state">${escapeHtml(text)}</div>`;
}

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    elements.exportOutput.select();
    document.execCommand("copy");
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
