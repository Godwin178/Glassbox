// Validates data/proposals/*.json and regenerates the versioned registry
// data/proposals.json. Run with --check to validate without writing (CI on PRs).
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "data", "proposals");
const registryPath = join(root, "data", "proposals.json");
const STATUSES = ["under-review","accepted","in-progress","complete","not-accepted"];
const allowed = new Set(["id","title","description","status","author","discussionUrl","submittedAt"]);
function validate(p, expectedId) {
  const e = [];
  if (!p || typeof p !== "object" || Array.isArray(p)) return ["must be a JSON object"];
  for (const k of Object.keys(p)) if (!allowed.has(k)) e.push(`unknown field: ${k}`);
  if (typeof p.id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.id)) e.push("id must be a lowercase slug");
  if (expectedId && p.id !== expectedId) e.push(`id must match filename (${expectedId})`);
  if (typeof p.title !== "string" || p.title.trim().length < 5 || p.title.length > 120) e.push("title must be 5-120 characters");
  if (typeof p.description !== "string" || p.description.trim().length < 20 || p.description.length > 5000) e.push("description must be 20-5000 characters");
  if (!STATUSES.includes(p.status)) e.push(`status must be one of: ${STATUSES.join(", ")}`);
  if (p.author !== undefined && (typeof p.author !== "string" || p.author.length > 80)) e.push("author up to 80 characters");
  if (p.discussionUrl !== undefined && !/^https:\/\/github\.com\/Godwin178\/Glassbox\/(issues|pull)\/\d+$/.test(p.discussionUrl ?? "")) e.push("discussionUrl must be a Glassbox issue/PR URL");
  if (p.submittedAt !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(p.submittedAt ?? "")) e.push("submittedAt must be YYYY-MM-DD");
  return e;
}
const files = existsSync(dir) ? readdirSync(dir).filter(f => f.endsWith(".json")).sort() : [];
const proposals = []; const seen = new Set(); let failed = false;
for (const file of files) {
  let data;
  try { data = JSON.parse(readFileSync(join(dir, file), "utf8")); }
  catch (err) { console.error(`${file}: invalid JSON (${err.message})`); failed = true; continue; }
  const errors = validate(data, file.replace(/\.json$/, ""));
  if (seen.has(data.id)) errors.push(`duplicate id: ${data.id}`);
  seen.add(data.id);
  if (errors.length) { console.error(`${file}: ${errors.join("; ")}`); failed = true; continue; }
  proposals.push(data);
}
if (failed) process.exit(1);
proposals.sort((a, b) => (a.submittedAt ?? "").localeCompare(b.submittedAt ?? "") || a.id.localeCompare(b.id));
const registry = JSON.stringify({ proposals }, null, 2) + "\n";
if (process.argv.includes("--check")) {
  const current = existsSync(registryPath) ? readFileSync(registryPath, "utf8") : "";
  // On PRs the registry is regenerated after merge, so only schema is gated here.
  console.log(`Validated ${proposals.length} proposal file(s). Registry ${current === registry ? "up to date" : "will be regenerated on merge"}.`);
} else {
  writeFileSync(registryPath, registry);
  console.log(`Promoted ${proposals.length} proposal(s) into data/proposals.json`);
}
