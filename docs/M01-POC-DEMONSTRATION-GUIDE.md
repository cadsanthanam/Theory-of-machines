# M01 PoC — owner evaluation demonstration guide

Qualified source `7a4eb2a58c240d957318e0b25a7cb76abe79054e`; preview build `09a3102028de7987c8a0ea732bdab673e3000b5b5c6d8cbde3b2f69b45bbe74c`. Automated browser qualification passed. This is an owner-authorized draft evaluation, not a formal production release.

## Local browser (already available)

Download [the verified prebuilt demonstration artifact](https://github.com/cadsanthanam/Theory-of-machines/actions/runs/49262802324/artifacts/16738559251), extract it, open a terminal in the extracted directory, run `node serve-build.mjs` with Node 24.23.0, and open http://127.0.0.1:4173/Theory-of-machines/#/lab/M01/intro . No lab source build or npm install required. WebGL2 required for interactive 3D.

## Hosted evaluation (pending actual deployment)

The separately prepared Vercel prebuilt package uses Build Output API v3 and preserves all 17 qualified static file hashes. Extract including hidden .vercel folder. Link a NEW separate Vercel project with `npx vercel link`, enable Vercel Authentication for the evaluation project in the dashboard (all deployments if available, otherwise preview protection), ensure no analytics or production alias/promotion, then use `npx vercel deploy --prebuilt` without --prod. Verify access, HTTPS, exact build-info.json, all runtime byte hashes, CSP/nosniff/referrer/permissions and actual browser resource loads before recording a hosted PASS. Do not use the old Pages preview as evidence of compliant hosting. The deployment action was not exposed to this chat; no hosted URL exists in this record.

## 8–12 minute walkthrough

1. Introduction and concepts (2 min): review four objectives and the six ideal lower pairs.
2. Experiment (3 min): select each joint, change independent inputs, switch 2D/3D, orbit/pan/zoom, use views, play/pause/reset, compare exact readouts.
3. Guided activity (2 min): capture R/P/C comparisons or set helical +135 degrees and observe +4.50 mm; predict, save an actual observation, review the conclusion.
4. Solve and assessment (2–3 min): work through a practice item, submit a conceptual and a pose-dependent question, review feedback.
5. Notebook (1–2 min): find genuine saved records, reload, download JSON backup. Preserve privacy; use demonstration data only.

Record owner feedback and physical performance separately. Do not prepopulate fabricated learner records. Native tests verify software behavior; independent faculty, rights, design freeze, manual/device and formal production gates remain open.
