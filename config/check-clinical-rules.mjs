// Checks that config/clinical-rules.json agrees with docs/clinical-rules.md.
// Run from the repository root after changing either file:
//   node config/check-clinical-rules.mjs
import { readFileSync } from "node:fs";

const doc = readFileSync("docs/clinical-rules.md", "utf8");
const config = JSON.parse(readFileSync("config/clinical-rules.json", "utf8"));
const problems = [];

// Rule numbers are the first cell of a table row, e.g. "| 4.1 | ...".
const ruleIds = new Set([...doc.matchAll(/^\| (\d+\.\d+) \|/gm)].map((m) => m[1]));

const [major, minor] = config.version.split(".");
if (!doc.includes(`v${major}.${minor}`)) {
  problems.push(`version ${config.version} is not the version named in docs/clinical-rules.md`);
}

const fileStatuses = ["draft", "approved"];
if (!fileStatuses.includes(config.status)) {
  problems.push(`file status "${config.status}" must be one of ${fileStatuses.join(", ")}`);
}
if (config.status === "approved" && (!config.approved_by || !config.approved_on)) {
  problems.push("an approved file needs approved_by and approved_on");
}

const entryStatuses = ["proposed", "decided", "approved"];
for (const [key, entry] of Object.entries(config.rules)) {
  if (!Array.isArray(entry.rules) || entry.rules.length === 0) {
    problems.push(`${key}: no rule numbers`);
  } else {
    for (const id of entry.rules) {
      if (!ruleIds.has(id)) problems.push(`${key}: rule ${id} is not in docs/clinical-rules.md`);
    }
  }
  if (!entryStatuses.includes(entry.status)) {
    problems.push(`${key}: status "${entry.status}" must be one of ${entryStatuses.join(", ")}`);
  }
  if (config.status === "approved" && entry.status !== "approved") {
    problems.push(`${key}: the file is approved but this entry is "${entry.status}"`);
  }
  if (!("value" in entry)) problems.push(`${key}: no value`);
}

// Safety: guideline updates are proposed, never applied automatically (rules 18.1-18.2).
const watch = config.rules["governance.guideline_watch"];
if (watch && watch.value?.auto_apply !== false) {
  problems.push("governance.guideline_watch: auto_apply must be false; guideline changes need the clinical owner's approval");
}

// Guideline watch: warn (don't fail) when a source is overdue for a check (rule 18.3).
const warnings = [];
const maxAgeDays = (watch?.value?.check_every_days ?? 30) + 7;
for (const source of config.guideline_sources ?? []) {
  if (!source.last_checked) {
    warnings.push(`${source.source}: never checked`);
    continue;
  }
  const ageDays = (Date.now() - Date.parse(source.last_checked)) / 86_400_000;
  if (Number.isNaN(ageDays)) problems.push(`${source.source}: last_checked "${source.last_checked}" is not a date`);
  else if (ageDays > maxAgeDays) warnings.push(`${source.source}: last checked ${Math.floor(ageDays)} days ago`);
}
if (warnings.length > 0) {
  console.warn(`guideline watch: ${warnings.length} source(s) need a check (docs/guideline-watch/README.md):\n- ${warnings.join("\n- ")}`);
}

if (problems.length > 0) {
  console.error(`clinical rules check failed:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log(
  `clinical rules check passed: ${Object.keys(config.rules).length} config entries, ` +
    `${ruleIds.size} rules in the document, version ${config.version} (${config.status})`,
);
