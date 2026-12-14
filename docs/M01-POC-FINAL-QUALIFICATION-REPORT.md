# M01 PoC — cumulative qualification and evaluation release preparation

**Automated native qualification PASS. Evaluation package PREPARED, NOT DEPLOYED. Formal F05/Q4 and production remain BLOCKED.** Supersedes the 13 December interim blocked report retained in Git history at `85ea2ffabe3cc6086e7534d356de731d8fc4d403`. The tested runtime is `7a4eb2a58c240d957318e0b25a7cb76abe79054e`, tree `cd89e5540298a994a5ca617a08ef021eab607fff`; subsequent record commits do not constitute newly qualified runtime.

## Qualification evidence

[Run 49262802324](https://github.com/cadsanthanam/Theory-of-machines/actions/runs/49262802324) passed both production and preview jobs on the exact source: 51 unit tests and 60 browser executions per mode (102/102 and 120/120 total), with 21 setup gate tests per job. Pinned Node 24.23.0/npm 11.21.3; exact locked Three.js 0.187.0, R3F 9.8.1 and matching types 0.187.0. Technical notice admission passed; npm audit zero known findings, not a guarantee of absence of vulnerabilities. R3F exact upstream and bundled reconciler notices are hash-pinned; no claim of independent legal clearance.

Actual renderer uses model-owned p/R through Three Matrix4, shared procedural geometry, lazy R3F Canvas, OrbitControls, SVG fallback, context loss/retry and demand rendering. Manifest draft 2d-primary. All six learning sections, four guided activities, four worked and four practice items, eight assessment questions, persistence and notebook export exercised. Genuine WebGL parity tested on supported cloud Chromium/WebKit; Firefox WebGL unsupported and fallback verified. Production draft isolation retained, not released.

[Production evidence](https://github.com/cadsanthanam/Theory-of-machines/actions/runs/49262802324/artifacts/16739881780) and [preview evidence](https://github.com/cadsanthanam/Theory-of-machines/actions/runs/49262802324/artifacts/16739393093). Preview archive verified digest `2e576673bb5adab3c1c91f88331f668fc53cefe186d3444f2a3bbbc15fb637d2`; 93 screenshots. [Exact demo ZIP](https://github.com/cadsanthanam/Theory-of-machines/actions/runs/49262802324/artifacts/16738559251) digest `7d462bb2841fbe7d23acd1c0ee4a87936b8280db3e9079ee4a2630877df92894`, 19 internal checksums and all 17 runtime files matched.

| Cloud browser | 2D visible poses/s | 3D visible poses/s |
|---|---:|---:|
| Chromium (SwiftShader 3D) | 31.11 | 59.93 |
| Firefox | 59.99 | Unsupported; SVG fallback |
| WebKit | 13.59 | 15.38 |

Single retained host samples, not reference hardware median qualification. WebKit cloud observations below target; physical reference devices, repeated measurements and extended stress remain required. Preview home JS/CSS 122922 bytes gzip, core 199055, extra 3D 256140; within budget. Helical measured 5 draw calls/304 triangles, Chromium activation 542 ms. No claim of independent academic, manual accessibility or learner acceptance.

## M01-EVAL-01

Owner authorized browser evaluation only. Prepared two host packages from unchanged preview bytes, preserving existing authorized frozen M03 historical pilot and no later-topic admission. Host configuration includes CSP (self scripts, no unsafe-eval, object none, base self, frame-ancestors none), nosniff, no-referrer, disabled camera/microphone/geolocation, no-store and noindex. Original distribution and build identity unchanged. Local exact-byte/header checks 32 PASS; fresh browser navigation blocked by environment administrator, so no fresh browser smoke claimed. Actual HTTPS/access/hosted smoke NOT RUN. Vercel connected, but deployment operation not exposed; no new host URL. Existing Pages not overwritten. Independent rights/academic and release gates remain.

See [evaluation release record](../deployment/m01-eval-01.json) and [demonstration guide](M01-POC-DEMONSTRATION-GUIDE.md). No production release, no M02 development, no protected branch change.
