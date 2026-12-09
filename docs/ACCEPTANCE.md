# Project acceptance and remaining work

The team used organizer-supplied competition materials and its own scope decisions to define these ReLoop acceptance checks. The checks below describe project behavior in the team's own terms.

**Verification evidence:** see [Verification](VERIFICATION.md) for the current fixture-based CI results and the separate historical live-provider, hosted database, and speech records. The [delivery report](H18_H24_DELIVERY.md) documents the earlier per-feature checkpoint. The following criteria document the team's historical acceptance targets.

| Gate | Project area | Runnable acceptance behavior | Owner |
|---|---|---|---|
| A01 | Chinese merchant workflow | Chinese instruction saved; real AI gives usable Chinese merchant summary | P1/P2 |
| A02 | English merchant workflow | English instruction saved; English merchant summary through same live path | P1/P2 |
| A03 | Support policy | English customer reply respects documented support policy; no unauthorized refund | P2/P3 |
| A04 | Platform-specific output | Three outputs read three stored snapshots and use different platform formats | All |
| A05 | Wholesale listing evidence | Alibaba explicitly B2B, MOQ/lead time only from documented sources | P2/P3 |
| A06 | Localization/team scope | Amazon DE German only if tested; otherwise labeled English internal brief | P1/P2 |
| A07 | Evidence integrity | Comparable 12h/4h mismatch; missing/different conditions produce needs evidence | P3 |
| A08 | Evidence integrity | Customer 2h report remains unverified; QA task created | P2/P3 |
| A09 | Market-law source traceability | Market-law finding links to checked applicable source/excerpt/date | P3 |
| A10 | Platform-rule source traceability | Platform-rule finding links to checked applicable Alibaba/Amazon DE source | P3 |
| A11 | Finding presentation | Both severity badges and exact annotated before/after text visible | P1 |
| A12 | Support reply revisions | Two real support follow-ups yield saved v1/v2/v3 and fresh checks | P1/P2/P3 |
| A13 | Listing revisions | Two real listing follow-ups yield its own saved v1/v2/v3 and fresh checks | P1/P2/P3 |
| A14 | Shared case context | Support and repair load same caseId/evidence/context | All |
| A15 | Review/team scope | Version-specific review, QA task, audit and historical content survive refresh | P2/P3 |
| A16 | Service verification | Actual model and DB/knowledge retrieval visible and explainable | P2/P3 |
| A17 | Missing-data handling | Unknown SKU/missing evidence/rule fails honestly; no fake compliance pass | P2/P3 |
| A18 | Provider failure recovery | Model timeout/invalid JSON/provider rate limit recover without losing old version | P2 |
| A19 | Rehearsal repeatability | Two full end-to-end runs after reset, no manual DB corrections | All |
| A20 | Team-prioritized voice input | Chinese and English microphone initial/revision input transcribes correctly | P1/P2/P3 |
| A21 | Team voice scope | Editable transcript confirmation; deny/cancel/unsupported/failure preserves typing; no retained audio | All |
| A22 | Version correctness | Competing revisions/stale approvals return conflict and leave history intact | P2/P3 |
| A23 | Checking genuinely affects workflow | Ask to restore 12h/invent refund/certification; revised output is blocked or flagged | P2/P3 |
| A24 | Merchant usability | Merchant can complete flow without terminal; understandable Chinese-first labels | P1 |
| A25 | Timing and cost evidence | Show measured processing/handling time and explicit cost assumptions, no invented financial uplift | P1 |
| A26 | Alternate product coverage | Alternate configured synthetic SKU works without SKU-specific generated answers | P2/P3 |
| A27 | Historical submission materials | Prepare the README, configuration and dependency declaration, poster, short presentation, and final tag when approved. | All |

## Foundation verification

`npm run check` verifies lint, TypeScript, contract/route tests, embedded PostgreSQL constraints/seed/reset and production build. `tests/fixtures/generation.ts` is explicitly a contract mock. The preview shows only original fixture inputs.

The embedded DB suite tests repeated reset/seed and version storage; it does **not** count as the two live MVP rehearsals in A19. Rule URLs have not been verified by scaffold construction. The poster, pitch and `hackathon-final` tag belong to the final delivery, not this milestone.
