import { caseBundleSchema, type ArtifactContent, type ArtifactVersion, type Case, type CaseBundle } from "@/lib/contracts";
import { platformDefinitions } from "@/lib/config/platforms";
import { checkListingEvidence } from "@/lib/rules/checker";
import { demoBundle } from "./demo";

const support: Extract<ArtifactContent, { format: "support_reply" }> = {
  format: "support_reply",
  subject: "Your lamp runtime question",
  body: "Thank you for letting us know. Please share the brightness setting and starting charge through your usual support channel so we can investigate the reported runtime. We’ll compare the conditions with our documented test before making any recommendation.",
};

const shopify: Extract<ArtifactContent, { format: "shopify_description" }> = {
  format: "shopify_description",
  title: "Rechargeable desk lamp",
  description: "Maximum 4 hours at maximum brightness, fully charged, 23°C, under the fictional DEMO-RUNTIME-v1 test.",
  faq: ["Runtime varies with brightness, starting charge, and temperature."],
};

const amazon: ArtifactContent = {
  format: "amazon_listing",
  title: "Wiederaufladbare Schreibtischlampe",
  bullets: ["Maximal 4 Stunden bei maximaler Helligkeit und vollem Akku bei 23 °C."],
  description: "Die Laufzeit hängt von Helligkeit, Ladezustand und Temperatur ab. Messbedingungen: fiktiver Test DEMO-RUNTIME-v1.",
  internalBrief: false,
};

const alibaba: ArtifactContent = {
  format: "alibaba_b2b",
  title: "Rechargeable desk lamp — wholesale specification",
  specifications: { runtime: "Maximum 4 hours at maximum brightness, full charge, 23°C (fictional DEMO-RUNTIME-v1)." },
  benefits: ["Rechargeable lighting for wholesale review."],
  moq: "100 units",
  leadTime: "15 business days",
  claimsNotes: ["MOQ and lead time are fictional values documented in SPEC-001."],
};

const sampleCases = [
  { channel: "shopify_us", status: "open", feedback: demoBundle.case.feedbackText, decision: null },
  { channel: "alibaba_intl", status: "pending_review", feedback: "Can you confirm the 12-hour runtime listed on the wholesale page before we order?", decision: null },
  { channel: "amazon_de", status: "pending_review", feedback: "The listing says 12 hours. Does that apply at full brightness?", decision: "changes_requested" },
  { channel: "shopify_us", status: "clear", feedback: "The runtime on the product page did not match the printed specification.", decision: "approved" },
] as const satisfies readonly { channel: Case["channel"]; status: Case["status"]; feedback: string; decision: "approved" | "changes_requested" | null }[];

function makeCase(sample: typeof sampleCases[number], index: number) {
  const id = (sequence: number) => `1000000${index + 1}-0000-4000-8000-${String(sequence).padStart(12, "0")}`;
  const date = (hour: number) => `2026-12-${String(9 - index * 2).padStart(2, "0")}T${String(hour).padStart(2, "0")}:00:00Z`;
  const caseRecord: Case = {
    ...demoBundle.case, id: id(1), channel: sample.channel, status: sample.status, createdAt: date(9),
    feedbackText: sample.feedback, merchantLocale: index === 0 ? "zh-CN" : "en-US",
    merchantInstruction: index === 0 ? demoBundle.case.merchantInstruction
      : "Compare the saved storefront claims with the documented test. Keep unknown customer conditions and rule checks visible.",
  };

  const rules = demoBundle.rules.map(rule => ({
    ...rule,
    applicability: rule.platform === "alibaba_intl"
      ? "Candidate source for the fictional wholesale listing. Verify scope before making a platform claim."
      : "Candidate source for human review. No current official text was verified for this sample.",
  }));
  const displayRules = sample.decision === "approved"
    ? [
      ...rules,
      ...(["market_law", "platform_rule"] as const).map(category => ({
        id: `SAMPLE-SHOP-${category.toUpperCase().replace("_", "-")}`, category, market: "US",
        platform: "shopify_us" as const, segment: "b2c" as const, sourceUrl: `https://example.invalid/reloop/${category}`,
        excerpt: "Fictional review checklist: keep the runtime and test conditions traceable to the supplied specification.",
        checkedAt: date(11), applicability: "Demonstration record only. It does not quote an actual law or platform rule.",
        status: "verified" as const,
      })),
    ]
    : rules;

  const summary: ArtifactContent = {
    format: "investigation_summary",
    summary: caseRecord.merchantLocale === "zh-CN"
      ? "三个平台的原始快照均标注 12 小时；在相同的虚构测试条件下，商品规格记录最长 4 小时。客户报告约 2 小时，使用条件尚未核实。建议确认亮度和充电状态，修订夸大的商品承诺，并由人工核对适用规则。"
      : "The three original listings claim 12 hours under matching test conditions. The fictional specification documents a 4-hour maximum. Ask the customer about operating conditions, correct the saved copy, and have a reviewer check applicable rules.",
    unknowns: [caseRecord.merchantLocale === "zh-CN" ? "客户使用条件与当前规则原文尚不明确。" : "The customer's operating conditions and current official rule text remain unverified."],
  };

  const source = {
    ...demoBundle, case: caseRecord, rules: displayRules,
  };
  const shopRules = displayRules.filter(rule => rule.id.startsWith("SAMPLE-SHOP-")).map(rule => rule.id);
  const draftEntries = [
    { platform: null, kind: "investigation_summary", versions: [summary], sourceIds: ["SPEC-001", "LIST-SHOP-001", "LIST-AMZ-001", "LIST-ALI-001"] },
    { platform: "shopify_us", kind: "support_reply", versions: [{ ...support, body: "Thank you for letting us know. Please confirm the brightness setting and starting charge so we can compare your experience with the documented test." }, support], sourceIds: ["SPEC-001", "POLICY-MERCHANT-001"] },
    { platform: "shopify_us", kind: "listing_correction", versions: [shopify, { ...shopify, title: "Rechargeable desk lamp — tested runtime" }], sourceIds: ["SPEC-001", "LIST-SHOP-001", ...shopRules] },
    { platform: "amazon_de", kind: "listing_correction", versions: [{ format: "amazon_listing", title: "Internal correction brief — rechargeable desk lamp", bullets: ["Replace the unsupported 12-hour claim with the documented 4-hour maximum."], description: "English reviewer brief for the fictional listing. Keep the full-charge, maximum-brightness and 23°C conditions.", internalBrief: true }, amazon], sourceIds: ["SPEC-001", "LIST-AMZ-001"] },
    { platform: "alibaba_intl", kind: "listing_correction", versions: [alibaba], sourceIds: ["SPEC-001", "LIST-ALI-001"] },
  ] satisfies { platform: Case["channel"] | null; kind: CaseBundle["artifacts"][number]["kind"]; versions: ArtifactContent[]; sourceIds: string[] }[];

  const artifacts = draftEntries.map(({ platform, kind, versions }, item): CaseBundle["artifacts"][number] => ({
    id: id(10 + item), caseId: caseRecord.id, kind, platform,
    market: platform ? platformDefinitions[platform].market : "internal",
    segment: platform ? platformDefinitions[platform].segment : "internal",
    latestVersion: versions.length,
  }));
  const versions = draftEntries.flatMap((entry, item) => entry.versions.map((content, v): ArtifactVersion => {
    const latest = v + 1 === entry.versions.length;
    const shopifyReview = latest && item === 2 && sample.decision === "approved";
    const amazonReview = latest && item === 3 && sample.decision === "changes_requested";
    return {
      id: id(30 + item * 2 + v), artifactId: artifacts[item].id, version: v + 1,
      locale: item === 0 ? caseRecord.merchantLocale : content.format === "amazon_listing" && !content.internalBrief ? "de-DE" : "en-US",
      languageStatus: "beta", content, sourceIds: entry.sourceIds,
      reviewStatus: shopifyReview ? "approved" : amazonReview ? "changes_requested" : latest && item !== 0 ? "pending_review" : "draft",
      validationStatus: shopifyReview || item === 1 ? "checked" : item === 0 ? "needs_evidence" : "needs_rule_verification",
      createdAt: date(v + 10),
    };
  }));

  return caseBundleSchema.parse({
    ...source,
    artifacts, versions,
    findings: [
      ...checkListingEvidence(source).map((f, i) => ({
        id: id(80 + i), caseId: caseRecord.id, artifactVersionId: null, listingId: f.listing_id ?? null,
        category: f.category, severity: f.severity, code: f.code, sourceIds: f.source_ids,
        ruleId: f.rule_id ?? null, ruleStatus: f.rule_status ?? null, evidenceStatus: f.evidence_status ?? null,
        originalSpan: f.original_span ?? null, proposedSpan: f.proposed_span ?? null,
        explanationZh: f.explanation_zh, explanationEn: f.explanation_en,
      })),
      {
        id: id(110), caseId: caseRecord.id, artifactVersionId: null, listingId: null,
        category: "evidence", severity: "info", code: "CUSTOMER_CONDITIONS_UNVERIFIED", sourceIds: ["SPEC-001"],
        ruleId: null, ruleStatus: null, evidenceStatus: "unverified_observation",
        originalSpan: caseRecord.feedbackText, proposedSpan: null,
        explanationZh: "客户反馈是未核实的观察。记录实际亮度、起始电量和环境条件后，再与商品规格对照。",
        explanationEn: "Customer feedback is an unverified observation. Confirm brightness, starting charge, and operating conditions before comparing it with the specification.",
      },
    ],
    revisions: artifacts.filter(a => a.latestVersion > 1).map((a, i) => ({
      id: id(50 + i), caseId: caseRecord.id, artifactId: a.id, fromVersion: 1, toVersion: 2,
      createdAt: date(11), promptLocale: "en-US",
      promptText: a.platform === "amazon_de" ? "Prepare German beta copy with all documented conditions." : "Keep the documented conditions and make the wording more precise.",
    })),
    tasks: [{
      id: id(64), caseId: caseRecord.id, assignedRole: "qa", kind: "qa_investigation",
      title: "Check reported conditions", description: "Record brightness and starting charge before evaluating the reported runtime.",
      state: sample.status === "clear" ? "done" : "open", sourceIds: ["SPEC-001"], createdAt: date(10),
    }],
    audit: [
      { id: id(70), caseId: caseRecord.id, actorRole: "support", action: "case_created", entityId: caseRecord.id, payload: {}, createdAt: date(9) },
      ...versions.filter(v => v.reviewStatus === "approved" || v.reviewStatus === "changes_requested").map((v, i) => ({
        id: id(71 + i), caseId: caseRecord.id, actorRole: "compliance", action: "artifact_reviewed", entityId: v.artifactId,
        payload: {
          version: v.version, decision: v.reviewStatus,
          comment: v.reviewStatus === "approved"
            ? "Sample reviewer accepted the corrected Shopify wording against the fictional specification and checklist."
            : "Sample reviewer requested source verification before approving the German listing.",
        },
        createdAt: date(12),
      })),
      ...(sample.status === "clear" ? [{ id: id(75), caseId: caseRecord.id, actorRole: "support", action: "case_status_changed",
        entityId: caseRecord.id, payload: { to: "clear", note: "Sample Shopify correction reviewed and QA follow-up completed." }, createdAt: date(13) }] : []),
    ],
  });
}

/** Fictional records authored for the read-only portfolio; never call a provider to populate them. */
export const portfolioCases = sampleCases.map(makeCase);
