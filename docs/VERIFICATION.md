# Verification

`npm run check` runs lint, TypeScript, the default Vitest suite, and the production build. The default tests cover route behavior, contracts, and embedded PostgreSQL without requiring hosted credentials. Live suites are opt-in.

`npm run security:check` runs full and production npm audits at the low severity threshold, followed by the repository secret scanner. GitHub Actions runs it after `npm ci` and before `npm run check`. The scanner covers configured-value and selected key patterns in current tracked and non-ignored files. Git history is outside its scope. CI runs for pushes to `main`, pull requests targeting `main`, manual dispatch, and a weekly Monday run at 04:17 UTC.

After `npm run build`, run `npx playwright install chromium` and `npm run test:browser` for the CI browser suite. It uses Next.js, Chromium, embedded PostgreSQL, a loopback AI fixture, and a signed test session. It covers Chinese and English merchant workflows, browser navigation during feedback entry, partial generation and retry, multi-version review, tasks, and reload. The mobile browser test covers beta German Amazon DE listing generation and reviewer sign-off for a private product using fixture data. `node scripts/test-browser-workflows.mjs` runs the configured AI provider with the same isolated SQL boundary.

CI also runs the separate portfolio demo browser suite on the same Chromium installation and production build. Run it locally after the build with `RELOOP_DEMO_BROWSER=1 npm exec -- vitest run tests/portfolio-demo.browser.test.ts --reporter=verbose`. In PowerShell, set `$env:RELOOP_DEMO_BROWSER = '1'` before running the same `npm exec` command.

The demo suite checks anonymous desktop navigation without service credentials and mobile navigation with dummy credentials pointing to loopback traps. It checks that demo browsing creates no session and makes no workspace API, database, AI, or transcription requests. It also exercises direct links, the original sign-in gate, and unauthenticated rejection by the case API.

With the app running, `npm run smoke` checks basic page responses, access protection, health, and speech request handling. `GET /api/health` probes database reachability and reports whether model and speech adapters are configured.

## Recorded results

The [post-merge GitHub Actions run](https://github.com/bugfixer2627/ReLoop/actions/runs/48235011543) on 9 December 2026 passed both dependency audits with zero vulnerabilities, the secret scan, lint, TypeScript, the production build, 231 default tests, and all three fixture browser workflows. The 22 opt-in tests were skipped. The hosted runner used isolated SQL, fixture AI and signed test sessions. Live Supabase sign-in, hosted database behavior, and live German output quality remain outside that run.

### Historical live-service and delivery evidence

| Report | Coverage |
| --- | --- |
| [Hosted workflow and translation](WORKFLOW_VERIFICATION_2026-11-01.md) | Real-provider HTTP requests, hosted Supabase persistence, and Chinese/English translation |
| [Local browser and speech delivery](H18_H24_DELIVERY.md) | Isolated browser workflows, real-audio replay, and user-confirmed local microphone recognition |
| [Voice setup](VOICE_SETUP.md#real-audio-test-boundary) | How to repeat speech checks and which microphone scenarios were covered |
| [Competition acceptance](ACCEPTANCE.md) | Criteria for the full merchant rehearsal and submission |

Run `node scripts/verify-services.mjs` for a read-only service check against a configured demo project. The recorded reports describe prior runs in specific environments. Browser-native speech and the complete hosted browser rehearsal need separate acceptance.

## Historical material

The pre-cleanup Git snapshot retains the [standalone UI handoff](https://github.com/bugfixer2627/ReLoop/tree/b67f1071b4f529e58f4313f75c3d307643a011ea/UI) and [earlier integration reports and team handoffs](https://github.com/bugfixer2627/ReLoop/tree/b67f1071b4f529e58f4313f75c3d307643a011ea/docs).
