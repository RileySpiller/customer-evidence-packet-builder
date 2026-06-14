import { access, readFile } from "node:fs/promises";
import { buildPacket, parseEvidenceText } from "../src/evidence-engine.js";

const requiredFiles = [
  "index.html",
  "src/app.js",
  "src/styles.css",
  "src/evidence-engine.js",
  "data/sample-evidence.js",
  "data/sample-evidence.json",
  "scripts/build-packet.mjs",
  "scripts/serve.mjs",
  "README.md",
  "docs/product-brief.md",
  "docs/app-screenshot.jpg"
];

for (const file of requiredFiles) {
  await access(file);
}

const html = await readFile("index.html", "utf8");
const sample = await readFile("data/sample-evidence.json", "utf8");
const packet = buildPacket(parseEvidenceText(sample), { audience: "technical" });

if (!html.includes("Customer Evidence Packet Builder")) {
  throw new Error("Missing app title.");
}

if (!packet.markdown.includes("## Recommended Decision")) {
  throw new Error("Packet markdown is missing the decision section.");
}

if (!packet.markdown.includes("## Implementation Plan")) {
  throw new Error("Packet markdown is missing the implementation plan.");
}

if (packet.metrics.evidenceCount < 5) {
  throw new Error("Sample packet should include at least five evidence items.");
}

if (packet.markdown.includes("[object Object]")) {
  throw new Error("Packet markdown contains object coercion.");
}

console.log(`Checked ${requiredFiles.length} files. Sample packet readiness: ${packet.readiness}/100.`);
