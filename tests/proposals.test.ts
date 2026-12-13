import { describe, expect, it } from "vitest";
import { buildProposalSubmissionUrl, proposalSlug, validateProposal } from "../lib/proposals";
const valid = { id: "better-rpc", title: "Better RPC handling", description: "Add provider fallback so rate limits degrade gracefully for everyone.", status: "under-review" };
describe("proposals", () => {
  it("accepts a valid proposal", () => { expect(validateProposal(valid, "better-rpc")).toEqual([]); });
  it("rejects mismatched id, bad status, short text, unknown fields", () => {
    expect(validateProposal(valid, "other").length).toBeGreaterThan(0);
    expect(validateProposal({ ...valid, status: "approved" }).length).toBeGreaterThan(0);
    expect(validateProposal({ ...valid, description: "short" }).length).toBeGreaterThan(0);
    expect(validateProposal({ ...valid, secret: "x" }).length).toBeGreaterThan(0);
  });
  it("slugifies titles", () => { expect(proposalSlug("Add CSV Export!")).toBe("add-csv-export"); });
  it("builds a prefilled GitHub PR submission URL", () => {
    const url = new URL(buildProposalSubmissionUrl("Add CSV Export", valid.description));
    expect(url.pathname).toBe("/Godwin178/Glassbox/new/main/data/proposals");
    expect(url.searchParams.get("filename")).toBe("add-csv-export.json");
    expect(JSON.parse(url.searchParams.get("value") ?? "{}").status).toBe("under-review");
  });
});
