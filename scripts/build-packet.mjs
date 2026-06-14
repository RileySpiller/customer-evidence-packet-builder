import { readFile } from "node:fs/promises";
import { buildPacket, parseEvidenceText } from "../src/evidence-engine.js";

const args = process.argv.slice(2);
const inputFile = args.find((arg) => !arg.startsWith("--")) || "data/sample-evidence.json";
const audience = readFlag(args, "--audience") || "client";
const format = readFlag(args, "--format") || "markdown";
const raw = await readFile(inputFile, "utf8");
const parsed = parseEvidenceText(raw, { audience });
const packet = buildPacket(parsed, { audience });

if (format === "json") {
  console.log(JSON.stringify(packet, null, 2));
} else {
  console.log(packet.markdown);
}

function readFlag(values, name) {
  const index = values.indexOf(name);
  return index >= 0 ? values[index + 1] : null;
}
