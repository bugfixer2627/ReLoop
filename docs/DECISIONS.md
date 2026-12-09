# Shared foundation decisions — 31 October 2026

These dated notes record the team's shared foundation decisions and how it interpreted the organizer-supplied requirements. See [project acceptance](ACCEPTANCE.md) for the public project checks and [verification](VERIFICATION.md) for later evidence.

1. **Work now:** build shared runnable `main` before the human team splits. The user will subsequently take Person 1's role. The entire MVP is not this milestone.
2. **Existing repository:** use `https://github.com/bugfixer2627/ReLoop.git`. Local origin originally used its old `ReNingbo.git` name; both resolved to the same main/reference hashes during inspection. Do not create another repository.
3. **Reference branch:** `TEST_REFERENCE_OR_IGNORE` is optional reference only. This foundation starts from clean main and does not merge/depend on Cursor's implementation.
4. **Decision precedence:** The team followed the project owner's directions, used organizer materials for competition requirements, and used its agreed MVP scope to resolve differences among earlier planning drafts.
5. **Voice:** Chinese/English microphone input is a self-imposed P0 for initial and revision instructions. Editable transcript confirmation is required. Voice output is out of scope. The team treated voice entry as required for its demo scope.
6. **Revisions, clarified by user:** both support reply and listing correction require revision. Demo gate: support v1→v2→v3 **and at least one listing correction v1→v2→v3**. All three listing formats use the revisable API. These are separate per-artifact histories sharing one case, beyond organizer minimums.
7. **Language:** merchant summaries follow selected Chinese/English locale; customer reply remains English for the US fixture. German is best effort; untested German generation yields a labeled English internal Amazon DE brief. Arabic is lower priority. Actual generation/speech capability statuses remain unavailable in the foundation.
8. **Three screens:** Inbox, Investigation, Fix & Approve. Voice controls belong inside Inbox and Fix & Approve.
9. **Review vocabulary:** `draft | pending_review | approved | changes_requested | rejected | blocked`. Normalize older `requires_changes` to `changes_requested`. Human decisions: `approved | changes_requested | rejected`.
10. **Versions:** artifact IDs are stable. Successful revisions insert new versions; failed generation does not advance history. Reviews identify the exact version. New versions revalidate and start unapproved. `expectedVersion` protects concurrent edits. Repository implementation must save versions/findings/revision/audit atomically.
11. **Findings:** evidence, market law and platform rules stay separate. The last two are the selected competition categories. Original-listing findings remain distinct from revised-draft checks. Approval does not erase uncertainty or certify compliance.
12. **Demo evidence:** one fictional lamp/SKU. The three fictional snapshots explicitly use the same maximum-brightness/full-charge/23°C fictional protocol as the 4h maximum. Customer 2h feedback has unknown conditions and remains unverified. Fictional MOQ/lead time are explicitly documented in the seed, not guessed by AI.
13. **Rules:** URLs are candidate inventory, not verified rules. Seed rules start `needs_rule_verification`, without invented excerpts/dates. Person 3 must verify text and applicability.
14. **Access:** full accounts/RBAC are outside MVP, but shared deployment needs a server-enforced demo-access gate before service-role business endpoints are enabled. A role switch is presentation context, not authorization. Foundation business APIs return 501.
15. **Git:** commit the verified foundation to main. Feature branches come later from that commit after ownership is assigned. No final hackathon tag yet.

The team left aggregate judging weights unspecified. Efficiency claims require measured timings and explicit cost assumptions.
