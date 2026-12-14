# ReLoop AI

**From customer complaints to reviewed product corrections.**

ReLoop is an AI-assisted workspace for cross-border merchants who need to investigate customer complaints and correct product claims across channels. The team built it for a software competition. It connects the customer report, listing snapshots, product evidence, generated drafts, and human review in one saved case.

**[Live Demo](https://re-loop-gold.vercel.app/login)**. On the login page, select **Explore Demo**.

[![Foundation checks](https://github.com/bugfixer2627/ReLoop/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/bugfixer2627/ReLoop/actions/workflows/ci.yml)

## Visual Showcase

These screenshots show the public read-only demo. All cases are fictional, and the AI-assisted drafts are pre-generated examples.

![Desktop case management showing four fictional customer complaints with storefronts and review statuses](docs/screenshots/workspace-desktop.png)

*Workspace overview. Browse sample cases and see which ones are open, awaiting review, or cleared.*

<table width="100%">
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/case-investigation.png" width="100%" alt="Investigation showing a customer statement, product evidence, and checks comparing 12-hour listing claims with a documented 4-hour maximum">
      <br><strong>Case investigation</strong><br>Compare a customer report and storefront claims against the recorded specification.
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/generated-drafts.png" width="100%" alt="Saved customer-support draft beside the original complaint, merchant support policy, and revision history">
      <br><strong>AI-assisted drafts</strong><br>Inspect a pre-generated support reply alongside the original message and policy.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/human-review.png" width="100%" alt="Shopify listing correction beside the original claim, two draft versions, a completed QA task, and the sample approval record">
      <br><strong>Human review</strong><br>Inspect a Shopify correction, its saved versions, and the fictional approval record.
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/demo-entry.png" width="100%" alt="ReLoop login page with an Explore Demo button below the sign-in form">
      <br><strong>Demo entrance</strong><br>Choose Explore Demo on the login page to enter without an account.
    </td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/workspace-mobile.png" width="300" alt="Mobile case detail showing a fictional rechargeable desk lamp complaint and its pending review status">
  <br><strong>Mobile workspace</strong><br>Read a sample complaint and navigate to its investigation or drafts on a phone.
</p>

## Portfolio Demo

From the login page, select **Explore Demo**. No account is required. Browse fictional cases, investigations, pre-generated AI examples, and review records. All displayed data is synthetic. Live generation and database operations are disabled in the demo. The original authenticated workspace remains available in configured environments.

## Key features

- **Capture and investigate.** Save feedback against a private SKU or load a synthetic example in the signed-in workspace. Compare listing claims with specifications, merchant policy, and checked rule excerpts. Keep missing evidence and unverified customer observations visible.
- **Draft and revise.** Generate customer-support replies and listing corrections for Shopify US, Amazon DE, and Alibaba.com. Use Chinese or English merchant instructions to revise individual drafts while retaining earlier versions.
- **Review and manage cases.** Assign a reviewer, record a decision against the exact draft version and its sources, and track follow-up tasks. Search, resolve, and export cases within the signed-in workspace.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Web and UI | Next.js App Router, React, TypeScript, Tailwind CSS |
| API and workflows | Next.js route handlers, Zod, server-side OpenAI-compatible chat adapter |
| Authentication and data | Supabase Auth, PostgreSQL via Supabase |
| Verification | Vitest, Playwright, GitHub Actions |

## Architecture and workflow

```mermaid
flowchart LR
    Merchant["Merchant"] --> UI["ReLoop workspace"]
    Reviewer["Assigned reviewer"] --> UI
    UI -->|"Submit credentials"| Login["Next.js login route"]
    Login <-->|"Verify credentials at sign-in"| Auth["Supabase Auth"]
    Login -->|"Issue signed session cookie"| UI
    UI <-->|"Workspace requests and responses"| API["Next.js workspace API routes"]
    API -->|"Validate the cookie locally"| Session["ReLoop signed-session guard"]
    API --> Workflow["Generation, validation and version review"]
    Workflow <-->|"Draft and revise"| AI["Compatible AI provider"]
    API <-->|"Load and save cases"| DB[("PostgreSQL via Supabase")]
    Workflow <-->|"Read evidence and record versions or reviews"| DB
    DB --- Records["Case evidence, artifact versions and human decisions"]
```

The server validates provider output and checks it against saved evidence. A revision creates a new version. Its approval is recorded separately from earlier versions, and unresolved findings can block approval. See the [architecture notes](docs/ARCHITECTURE.md) and [API contract](docs/API_CONTRACT.md).

## Run locally

Use Git, npm, and the Node.js version in [`.node-version`](.node-version).

```sh
git clone https://github.com/bugfixer2627/ReLoop.git
cd ReLoop
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000) for the public landing page. To use the full workspace, stop the server, copy [`.env.example`](.env.example) to `.env.local`, and configure a dedicated demo project. Keep secrets server-side and out of Git.

| Capability | Configuration |
| --- | --- |
| Sign-in and saved cases | Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. |
| Database setup | Set the CLI-only `DATABASE_URL` and, if needed, `DATABASE_SSL_CA_FILE`. See the [database notes](src/lib/db/README.md) before using an existing database. |
| AI generation and translation preview | Configure `LLM_BASE_URL`, `LLM_API_KEY`, and `LLM_MODEL` for a compatible chat provider. |
| Optional speech input | Use a separate transcription service, local Whisper, or supported browser recognition. See [voice setup](docs/VOICE_SETUP.md). |

For a new demo database, apply the schema, seed synthetic data, and provision a demo account. For an existing demo database, check its migration history in the [database notes](src/lib/db/README.md), then run `npm run db:apply` before restarting.

```sh
npm run db:apply
npm run db:seed
npm run auth:create-demo-user
npm run dev
```

`npm run auth:create-demo-user` prints the generated credentials. Save them privately and sign in at [`/login`](http://localhost:3000/login). Each new account starts with its own case list.

1. In **Feedback**, select **Load synthetic example**, then **Save and analyze** to create the case. Redact customer identifiers before sending real information to the configured AI provider.
2. Open the saved case to investigate and prepare drafts. For independent review, have the reviewer share their account ID from **Settings**. In **Manage case**, enter that ID in **Reviewer account ID** and save. The assigned case then appears in the reviewer's case list.

## Repository structure

| Path | Contents |
| --- | --- |
| [`src/app/`](src/app/) | App Router pages and API route handlers |
| [`src/components/`](src/components/) | Workspace UI and shared components |
| [`src/lib/`](src/lib/) | Domain schemas, workflows, provider adapters, and data access |
| [`supabase/`](supabase/) | PostgreSQL migrations and synthetic seed data |
| [`scripts/`](scripts/) | Local setup, database, and verification tools |
| [`tests/`](tests/) | Automated and browser workflow tests |
| [`docs/`](docs/) | Architecture, API contracts, setup, and verification notes |

## Testing and verification

```sh
npm run security:check
npm run check
npx playwright install chromium
npm run test:browser
RELOOP_DEMO_BROWSER=1 npm exec -- vitest run tests/portfolio-demo.browser.test.ts --reporter=verbose
```

The [accepted GitHub Actions run](https://github.com/bugfixer2627/ReLoop/actions/runs/48235011543) passed **231 default automated tests** and **all three browser workflows**, with **22 opt-in tests skipped**. Both npm audits reported zero vulnerabilities at verification, and the repository secret scan passed.

The authenticated browser suite runs the production build with isolated PostgreSQL, a loopback AI fixture, and synthetic signed sessions. CI also runs the portfolio demo on the same Chromium installation, with a credential-free desktop case and a mobile case using dummy credentials and loopback service traps. See the [verification notes](docs/VERIFICATION.md) for PowerShell commands and the scope of historical live-service and speech checks.

## Team and contributions

- **Aditya Agrawal** led product, frontend, and demo work. He integrated the UI, refined the landing page, and contributed merchant routes and the review workspace. His later maintenance work includes dependency remediation, automated security checks, CI hardening, and repository documentation and hygiene. [Security and CI PR #10](https://github.com/bugfixer2627/ReLoop/pull/10) · [Landing integration](https://github.com/bugfixer2627/ReLoop/commit/4f4e9405c0e0f6cbb7145e594893a54bbe87dadc) · [Merchant routes and review](https://github.com/bugfixer2627/ReLoop/commit/a68eca02ba3357d563f2f1a2ad83548def72f5a5)
- **scyvk2** contributed AI workflow integration and bilingual local speech support. [AI and speech integration](https://github.com/bugfixer2627/ReLoop/commit/18728e55d427cc9d5b06e558e4f650af867aa118)
- **Kenneth Tan** contributed database and backend integration, including sign-in and workflow integration. [Sign-in and database integration](https://github.com/bugfixer2627/ReLoop/commit/fa11c5c3054c02fba9acd6baeea8cee19e9e58a3) · [Backend integration](https://github.com/bugfixer2627/ReLoop/commit/19772e0fe9d115d6268da1dd4f52233e41b41fb6)

## Current limitations

- German Amazon DE listing generation is beta for private products. The synthetic case starts with an English internal reviewer brief, and an Amazon DE draft can be explicitly revised into German. German speech and Arabic generation are unavailable.
- Full workspace use requires a configured Supabase project. AI generation requires a configured chat provider, and broad public use of paid AI requires usage controls.
- Drafts require human approval. Review decisions are internal and carry no legal certification. Marketplace publishing and customer-message delivery remain manual.
- Fixture-based CI verifies the application workflow under controlled conditions. Live-provider quality and hosted database reliability require independent verification.

## Licence and attribution

ReLoop's original software is available under the [MIT licence](LICENSE). ReLoop's name, logos, and brand artwork are outside that grant. Third-party materials retain their own terms. See the [UI attribution](docs/UI_ATTRIBUTION.md) and [third-party notices](docs/THIRD_PARTY_COMPONENTS.md).
