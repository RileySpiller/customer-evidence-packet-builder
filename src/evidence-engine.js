const audienceProfiles = {
  client: {
    label: "Client",
    lens: "clarity, decision confidence, and next commitment",
    decisionNoun: "client decision",
    evidenceLimit: 5,
    actionVerb: "confirm"
  },
  internal: {
    label: "Internal Team",
    lens: "ownership, risk, scope, and rollout path",
    decisionNoun: "internal alignment",
    evidenceLimit: 6,
    actionVerb: "assign"
  },
  investor: {
    label: "Investor",
    lens: "market pull, urgency, proof, and expansion potential",
    decisionNoun: "investment thesis",
    evidenceLimit: 4,
    actionVerb: "validate"
  },
  technical: {
    label: "Technical Review",
    lens: "systems fit, constraints, data, security, and implementation detail",
    decisionNoun: "technical plan",
    evidenceLimit: 7,
    actionVerb: "verify"
  }
};

const signalLibrary = [
  {
    tag: "Goal",
    className: "goal",
    weight: 12,
    words: ["goal", "want", "need", "outcome", "success", "reduce", "increase", "improve", "faster"]
  },
  {
    tag: "Pain",
    className: "risk",
    weight: 10,
    words: ["pain", "manual", "messy", "slow", "blocked", "bottleneck", "spreadsheet", "handoff", "duplicate"]
  },
  {
    tag: "Objection",
    className: "risk",
    weight: -8,
    words: ["concern", "worried", "objection", "risk", "unclear", "skeptical", "budget", "security", "privacy"]
  },
  {
    tag: "Proof",
    className: "proof",
    weight: 14,
    words: ["screenshot", "recording", "quote", "source", "doc", "link", "example", "evidence", "confirmed"]
  },
  {
    tag: "Urgency",
    className: "urgent",
    weight: 9,
    words: ["today", "this week", "deadline", "urgent", "pilot", "launch", "board", "renewal", "qbr"]
  },
  {
    tag: "Technical",
    className: "technical",
    weight: 8,
    words: ["api", "crm", "sso", "hipaa", "soc2", "data", "workflow", "integration", "schema", "permission"]
  },
  {
    tag: "Economic",
    className: "business",
    weight: 10,
    words: ["revenue", "cost", "time", "hours", "margin", "conversion", "retention", "sales", "capacity"]
  },
  {
    tag: "Stakeholder",
    className: "stakeholder",
    weight: 7,
    words: ["ceo", "cto", "vp", "director", "manager", "operator", "customer", "sales", "support", "clinical"]
  }
];

const fallbackQuestions = [
  "Who owns the final decision and rollout approval?",
  "What evidence would make this a yes in the next review?",
  "Which data, security, or integration constraint could block implementation?"
];

export function buildPacket(input, options = {}) {
  const normalized = normalizeInput(input, options);
  const audience = audienceProfiles[normalized.audience] || audienceProfiles.client;
  const evidence = normalizeEvidence(normalized);
  const analyzedEvidence = evidence.map(analyzeEvidenceItem);
  const goals = uniqueList([...normalized.goals, ...extractLinesByIntent(normalized.rawText, "goal")]);
  const objections = uniqueList([...normalized.objections, ...extractLinesByIntent(normalized.rawText, "objection")]);
  const implementationFacts = uniqueList([
    ...normalized.implementationFacts,
    ...extractLinesByIntent(normalized.rawText, "implementation")
  ]);
  const sourceSnippets = uniqueList([...normalized.sourceSnippets, ...extractLinesByIntent(normalized.rawText, "source")]);
  const metrics = scorePacket(normalized, analyzedEvidence, goals, objections, implementationFacts);
  const topEvidence = chooseTopEvidence(analyzedEvidence, audience.evidenceLimit);
  const risks = buildRiskList(objections, analyzedEvidence, normalized.constraints);
  const openQuestions = buildOpenQuestions(normalized, goals, objections, implementationFacts);
  const implementationPlan = buildImplementationPlan(normalized, implementationFacts, audience);
  const recommendedDecision = chooseDecision(metrics, risks, implementationFacts, normalized);
  const summary = summarizePacket(normalized, audience, metrics, goals, risks);

  const packet = {
    title: `${normalized.account} Evidence Packet`,
    audience: audience.label,
    account: normalized.account,
    project: normalized.project,
    decision: normalized.decision,
    reviewWindow: normalized.reviewWindow,
    recommendedDecision,
    confidence: metrics.confidenceLabel,
    readiness: metrics.readiness,
    metrics,
    summary,
    goals: goals.slice(0, 5),
    topEvidence,
    risks,
    openQuestions,
    implementationPlan,
    sourceMap: buildSourceMap(topEvidence, sourceSnippets),
    generatedAt: new Date().toISOString()
  };

  return {
    ...packet,
    markdown: toMarkdown(packet)
  };
}

export function parseEvidenceText(text, defaults = {}) {
  const trimmed = String(text || "").trim();
  if (!trimmed) {
    return { ...defaults, evidenceItems: [] };
  }

  try {
    const parsed = JSON.parse(trimmed);
    return Array.isArray(parsed) ? { ...defaults, evidenceItems: parsed } : { ...defaults, ...parsed };
  } catch {
    return parseLooseText(trimmed, defaults);
  }
}

export function toMarkdown(packet) {
  const lines = [
    `# ${packet.title}`,
    "",
    `Audience: ${packet.audience}`,
    `Project: ${packet.project}`,
    `Decision: ${packet.decision}`,
    `Review window: ${packet.reviewWindow}`,
    "",
    "## Recommended Decision",
    packet.recommendedDecision,
    "",
    "## Confidence",
    `${packet.confidence} (${packet.readiness}/100 readiness)`,
    "",
    "## Executive Summary",
    packet.summary,
    "",
    "## Customer Goals",
    ...formatList(packet.goals),
    "",
    "## Top Evidence",
    ...packet.topEvidence.map((item) => `- ${item.title}: ${item.summary} [${item.tags.join(", ") || "Evidence"}]`),
    "",
    "## Risks And Objections",
    ...packet.risks.map((risk) => `- ${risk.issue} Response: ${risk.response}`),
    "",
    "## Implementation Plan",
    ...packet.implementationPlan.map((step) => `- ${step}`),
    "",
    "## Open Questions",
    ...formatList(packet.openQuestions),
    "",
    "## Source Map",
    ...packet.sourceMap.map((source) => `- ${source.label}: ${source.reference}`)
  ];

  return lines.join("\n");
}

function normalizeInput(input, options) {
  const source = input || {};
  return {
    account: clean(source.account || source.customer || options.account || "Example Customer"),
    project: clean(source.project || source.useCase || options.project || "Customer workflow pilot"),
    decision: clean(source.decision || options.decision || "Should the team move forward with a scoped pilot?"),
    audience: clean(options.audience || source.audience || "client").toLowerCase(),
    reviewWindow: clean(source.reviewWindow || source.window || options.reviewWindow || "this week"),
    goals: ensureArray(source.goals),
    objections: ensureArray(source.objections),
    sourceSnippets: ensureArray(source.sourceSnippets || source.sources),
    implementationFacts: ensureArray(source.implementationFacts || source.facts),
    constraints: ensureArray(source.constraints),
    evidenceItems: ensureEvidenceArray(source.evidenceItems || source.evidence),
    rawText: clean(source.rawText || source.notes || source.text || "")
  };
}

function normalizeEvidence(input) {
  const explicit = input.evidenceItems.map((item, index) => ({
    id: item.id || `evidence-${index + 1}`,
    type: item.type || "note",
    title: item.title || item.source || `Evidence ${index + 1}`,
    source: item.source || "intake",
    url: item.url || "",
    text: item.text || item.note || item.summary || String(item),
    confidence: item.confidence || inferConfidence(item)
  }));

  const looseItems = parseLooseEvidenceItems(input.rawText, explicit.length);
  return [...explicit, ...looseItems].filter((item) => item.text.trim());
}

function analyzeEvidenceItem(item) {
  const text = `${item.title} ${item.source} ${item.text}`.toLowerCase();
  const matched = signalLibrary.filter((signal) => signal.words.some((word) => text.includes(word)));
  const score = clamp(35 + matched.reduce((sum, signal) => sum + signal.weight, 0) + confidenceBonus(item.confidence), 0, 100);
  const tags = matched.map((signal) => signal.tag);
  return {
    ...item,
    tags,
    classNames: matched.map((signal) => signal.className),
    score,
    summary: summarizeEvidence(item.text),
    strength: score >= 74 ? "strong" : score >= 56 ? "useful" : "thin"
  };
}

function scorePacket(input, evidence, goals, objections, implementationFacts) {
  const evidenceScore = clamp(evidence.reduce((sum, item) => sum + item.score, 0) / Math.max(evidence.length, 1), 0, 100);
  const goalScore = clamp(goals.length * 12, 0, 24);
  const implementationScore = clamp(implementationFacts.length * 10, 0, 22);
  const sourceScore = clamp(evidence.filter((item) => item.source || item.url).length * 7, 0, 22);
  const objectionPenalty = clamp(objections.length * 5, 0, 18);
  const readiness = clamp(Math.round(evidenceScore * 0.56 + goalScore + implementationScore + sourceScore - objectionPenalty), 0, 100);

  return {
    readiness,
    evidenceCount: evidence.length,
    riskCount: objections.length,
    sourceCount: evidence.filter((item) => item.url || item.source).length,
    confidenceLabel: readiness >= 78 ? "High" : readiness >= 58 ? "Medium" : "Low",
    evidenceScore: Math.round(evidenceScore)
  };
}

function chooseTopEvidence(evidence, limit) {
  return [...evidence].sort((a, b) => b.score - a.score).slice(0, limit);
}

function buildRiskList(objections, evidence, constraints) {
  const riskEvidence = objections.length
    ? []
    : evidence.filter((item) => item.tags.includes("Objection")).map((item) => item.summary);
  const issues = uniqueList([...objections, ...constraints, ...riskEvidence]).slice(0, 6);

  if (!issues.length) {
    return [
      {
        issue: "No major blocker captured yet.",
        response: "Confirm decision owner, success metric, and implementation constraint before treating the packet as final."
      }
    ];
  }

  return issues.map((issue) => ({
    issue,
    response: responseForRisk(issue)
  }));
}

function buildOpenQuestions(input, goals, objections, implementationFacts) {
  const questions = [];
  if (!goals.length) questions.push("What outcome is the customer explicitly trying to create?");
  if (!implementationFacts.length) questions.push("What system, data, or workflow constraint must be true for a pilot?");
  if (!objections.length) questions.push("What objection would stop the decision if it surfaced late?");
  return uniqueList([...questions, ...fallbackQuestions]).slice(0, 4);
}

function buildImplementationPlan(input, implementationFacts, audience) {
  const firstFact = implementationFacts[0] || "the highest-friction workflow and the data needed to support it";
  const verb = audience.actionVerb;
  return [
    `${capitalize(verb)} the decision owner, success metric, and review date for ${input.account}.`,
    `Scope a narrow pilot around ${firstFact}.`,
    "Create a source-backed acceptance checklist before building new automation.",
    "Review output with customer and internal owner before expanding the workflow."
  ];
}

function chooseDecision(metrics, risks, implementationFacts, input) {
  if (metrics.readiness >= 78 && implementationFacts.length) {
    return `Proceed with a scoped pilot for ${input.project}. Evidence is strong enough to move from discussion to implementation planning.`;
  }
  if (metrics.readiness >= 58) {
    return `Proceed to a focused validation review for ${input.project}. The signal is real, but the team should close the open questions before committing build time.`;
  }
  return `Do not commit to build yet. Use this packet to gather missing evidence, clarify the decision owner, and define what would make ${input.project} worth piloting.`;
}

function summarizePacket(input, audience, metrics, goals, risks) {
  const goal = goals[0] || "a clearer customer outcome";
  const risk = risks[0]?.issue || "late scope ambiguity";
  return `${input.account} is evaluating ${input.project} for ${audience.lens}. The packet shows ${metrics.confidenceLabel.toLowerCase()} confidence with ${metrics.evidenceCount} evidence items. The strongest customer pull is ${goal}. The main thing to manage is ${risk}.`;
}

function buildSourceMap(evidence, snippets) {
  const fromEvidence = evidence.map((item) => ({
    label: item.title,
    reference: item.url || item.source || "captured note"
  }));
  const fromSnippets = snippets.slice(0, 4).map((snippet, index) => ({
    label: `Source snippet ${index + 1}`,
    reference: snippet
  }));
  return [...fromEvidence, ...fromSnippets].slice(0, 8);
}

function parseLooseText(text, defaults) {
  const lines = text.split(/\n+/).map((line) => line.trim()).filter(Boolean);
  const output = {
    ...defaults,
    rawText: text,
    goals: [],
    objections: [],
    sourceSnippets: [],
    implementationFacts: [],
    constraints: [],
    evidenceItems: []
  };

  for (const line of lines) {
    const lower = line.toLowerCase();
    if (lower.startsWith("account:")) output.account = afterColon(line);
    else if (lower.startsWith("project:")) output.project = afterColon(line);
    else if (lower.startsWith("decision:")) output.decision = afterColon(line);
    else if (lower.startsWith("goal:")) output.goals.push(afterColon(line));
    else if (lower.startsWith("objection:")) output.objections.push(afterColon(line));
    else if (lower.startsWith("constraint:")) output.constraints.push(afterColon(line));
    else if (lower.startsWith("fact:")) output.implementationFacts.push(afterColon(line));
    else if (lower.startsWith("source:")) output.sourceSnippets.push(afterColon(line));
    else output.evidenceItems.push({ title: inferTitle(line), text: line, source: "pasted notes", type: "note" });
  }

  return output;
}

function parseLooseEvidenceItems(text, offset) {
  if (!text) return [];
  return text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter((line) => line && !line.includes(":"))
    .slice(0, 14)
    .map((line, index) => ({
      id: `loose-${offset + index + 1}`,
      type: "note",
      title: inferTitle(line),
      source: "pasted notes",
      url: "",
      text: line,
      confidence: "medium"
    }));
}

function extractLinesByIntent(text, intent) {
  if (!text) return [];
  const prefixes = {
    goal: ["goal:", "customer wants:", "success:"],
    objection: ["objection:", "concern:", "risk:"],
    implementation: ["fact:", "implementation:", "constraint:", "system:"],
    source: ["source:", "link:", "doc:"]
  };
  const active = prefixes[intent] || [];
  return text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter((line) => active.some((prefix) => line.toLowerCase().startsWith(prefix)))
    .map(afterColon);
}

function responseForRisk(issue) {
  const lower = issue.toLowerCase();
  if (lower.includes("security") || lower.includes("privacy") || lower.includes("hipaa")) {
    return "Add a technical review gate for data access, retention, and permissions before pilot launch.";
  }
  if (lower.includes("budget") || lower.includes("cost")) {
    return "Tie the pilot to a concrete cost, time, or revenue metric before expanding scope.";
  }
  if (lower.includes("unclear") || lower.includes("owner")) {
    return "Name one decision owner and one operating owner before build work starts.";
  }
  return "Convert the concern into an acceptance criterion and test it during the scoped pilot.";
}

function summarizeEvidence(text) {
  const cleaned = clean(text);
  if (cleaned.length <= 170) return cleaned;
  return `${cleaned.slice(0, 167).trim()}...`;
}

function inferConfidence(item) {
  const text = `${item.source || ""} ${item.url || ""} ${item.text || ""}`.toLowerCase();
  if (text.includes("screenshot") || text.includes("recording") || text.includes("doc") || text.includes("confirmed")) {
    return "high";
  }
  if (text.includes("maybe") || text.includes("rough") || text.includes("heard")) {
    return "low";
  }
  return "medium";
}

function confidenceBonus(confidence) {
  if (confidence === "high") return 10;
  if (confidence === "low") return -7;
  return 0;
}

function formatList(items) {
  return items.length ? items.map((item) => `- ${item}`) : ["- Not captured yet."];
}

function ensureArray(value) {
  if (!value) return [];
  return Array.isArray(value) ? value.map(clean).filter(Boolean) : [clean(value)].filter(Boolean);
}

function ensureEvidenceArray(value) {
  if (!value) return [];
  return Array.isArray(value) ? value.filter(Boolean) : [value].filter(Boolean);
}

function uniqueList(items) {
  return [...new Set(items.map(clean).filter(Boolean))];
}

function clean(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function afterColon(line) {
  return clean(String(line).split(":").slice(1).join(":"));
}

function inferTitle(line) {
  const cleaned = clean(line);
  return cleaned.length > 54 ? `${cleaned.slice(0, 51).trim()}...` : cleaned;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function capitalize(value) {
  return `${value.charAt(0).toUpperCase()}${value.slice(1)}`;
}
