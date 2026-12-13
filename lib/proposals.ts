export const PROPOSAL_STATUSES = ["under-review","accepted","in-progress","complete","not-accepted"] as const;
export type ProposalStatus = typeof PROPOSAL_STATUSES[number];
export interface ProposalEntry { id: string; title: string; description: string; status: ProposalStatus; author?: string; discussionUrl?: string; submittedAt?: string; }
export function proposalSlug(title: string): string {
  return title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/g, "") || "proposal";
}
export function validateProposal(value: unknown, expectedId?: string): string[] {
  const errors: string[] = [];
  if (!value || typeof value !== "object" || Array.isArray(value)) return ["proposal must be a JSON object"];
  const p = value as Record<string, unknown>;
  const allowed = new Set(["id","title","description","status","author","discussionUrl","submittedAt"]);
  for (const k of Object.keys(p)) if (!allowed.has(k)) errors.push(`unknown field: ${k}`);
  if (typeof p.id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.id)) errors.push("id must be a lowercase slug");
  if (expectedId && p.id !== expectedId) errors.push(`id must match filename (${expectedId})`);
  if (typeof p.title !== "string" || p.title.trim().length < 5 || p.title.length > 120) errors.push("title must be 5-120 characters");
  if (typeof p.description !== "string" || p.description.trim().length < 20 || p.description.length > 5000) errors.push("description must be 20-5000 characters");
  if (typeof p.status !== "string" || !(PROPOSAL_STATUSES as readonly string[]).includes(p.status)) errors.push(`status must be one of: ${PROPOSAL_STATUSES.join(", ")}`);
  if (p.author !== undefined && (typeof p.author !== "string" || p.author.length > 80)) errors.push("author must be a string up to 80 characters");
  if (p.discussionUrl !== undefined && (typeof p.discussionUrl !== "string" || !/^https:\/\/github\.com\/Godwin178\/Glassbox\/(issues|pull)\/\d+$/.test(p.discussionUrl))) errors.push("discussionUrl must be a Glassbox GitHub issue or pull request URL");
  if (p.submittedAt !== undefined && (typeof p.submittedAt !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(p.submittedAt))) errors.push("submittedAt must be YYYY-MM-DD");
  return errors;
}
export function buildProposalSubmissionUrl(title: string, description: string): string {
  const slug = proposalSlug(title);
  const entry = { id: slug, title: title.trim(), description: description.trim(), status: "under-review" };
  const url = new URL("https://github.com/Godwin178/Glassbox/new/main/data/proposals");
  url.searchParams.set("filename", `${slug}.json`);
  url.searchParams.set("value", JSON.stringify(entry, null, 2) + "\n");
  return url.toString();
}
