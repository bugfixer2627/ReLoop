import { describe, expect, it } from "vitest";
import { demoBundle } from "@/lib/fixtures/demo";
import { portfolioCases } from "@/lib/fixtures/portfolio-demo";

describe("portfolio demo fixtures", () => {
  it("uses four separate synthetic cases and keeps review decisions within supported statuses", () => {
    expect(new Set(portfolioCases.map(({ case: item }) => item.id)).size).toBe(4);
    expect(portfolioCases.map(({ case: item }) => item.status)).toEqual(["open", "pending_review", "pending_review", "clear"]);
    for (const { case: item, audit, versions } of portfolioCases) {
      expect(item.synthetic).toBe(true);
      expect(item.id).not.toBe(demoBundle.case.id);
      const decisions = versions.filter(version => ["approved", "changes_requested"].includes(version.reviewStatus));
      expect(audit.filter(event => event.action === "artifact_reviewed").map(event => event.payload.decision))
        .toEqual(decisions.map(version => version.reviewStatus));
      if (item.status === "clear") expect(decisions.some(version => version.reviewStatus === "approved")).toBe(true);
    }
    expect(portfolioCases[2].versions.some(version => version.reviewStatus === "changes_requested")).toBe(true);
  });

  it("ties every artifact version and follow-up to the original fictional evidence", () => {
    for (const bundle of portfolioCases) {
      const sources = new Set([...bundle.evidence, ...bundle.listings, ...bundle.rules].map(item => item.id));
      expect(bundle.evidence.find(item => item.id === "SPEC-001")?.numericClaim?.value).toBe(4);
      expect(bundle.listings.map(item => item.numericClaim?.value)).toEqual([12, 12, 12]);
      expect(bundle.findings.some(item => item.evidenceStatus === "unverified_observation" && item.originalSpan === bundle.case.feedbackText)).toBe(true);
      expect(bundle.artifacts.filter(artifact => artifact.kind === "listing_correction").map(artifact => artifact.platform))
        .toEqual(["shopify_us", "amazon_de", "alibaba_intl"]);
      expect(bundle.artifacts.some(artifact => artifact.kind === "support_reply")).toBe(true);
      for (const artifact of bundle.artifacts) {
        expect(artifact.caseId).toBe(bundle.case.id);
        const versions = bundle.versions.filter(item => item.artifactId === artifact.id);
        expect(versions.map(item => item.version)).toEqual(Array.from({ length: artifact.latestVersion }, (_, i) => i + 1));
        expect(versions.every(item => item.sourceIds.length && item.sourceIds.every(id => sources.has(id)))).toBe(true);
      }
      expect(bundle.tasks.every(item => item.sourceIds.every(id => sources.has(id)))).toBe(true);
    }
  });
});
