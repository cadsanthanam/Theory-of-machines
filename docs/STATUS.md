# Project status and resumption checkpoint

Operational record, not a normative SSOT. Update on substantive gates; verify current Git refs and evidence before relying on this snapshot.

## Verified baseline (3 December 2026)

| Item | Identity / state |
|---|---|
| Master SSOT | v0.9; approval commit 9d1650b89e953338ab0683c961940ea8b42be85e; scoped UI-06A–G; final freeze open |
| Tested application source | 740e8eedfac968d2dd35eed78ba62cbda9f93566 |
| Qualification | [47141528857](https://github.com/cadsanthanam/Theory-of-machines/actions/runs/47141528857), preview + production matrices passed; 38 unit and 72 browser tests across both |
| Public preview | [v2.1](https://cadsanthanam.github.io/Theory-of-machines/); [deployment 47143778784](https://github.com/cadsanthanam/Theory-of-machines/actions/runs/47143778784); 13 public file hashes verified via HTTPS |
| Deployment evidence | [ui-v21-preview-result.json](../deployment/ui-v21-preview-result.json); evidence commit 436152c1202c7bcb0ed6dad43196dd86f3c16d84 |
| Rollback | v2.0 exact archive, recorded in deployment evidence; Actions archive retention is finite; owner should keep verified archives locally |
| Catalogue | 52 entries; 312 section routes; not an approved syllabus |
| Native M01 | [draft review SSOT](../topics/M01-links-joints/SSOT.md); six sections and SVG model review slice; not release-enabled |
| M03 | [v0.6 draft](../topics/M03-four-bar/SSOT.md); legacy preview preserved; native migration not completed |
| Other topics | 50 planned catalogue entries; no authored topic SSOTs on this baseline |

## Open requirements (not waived by the preview)

- UI-06H owner visual review and freeze; shared session/run contracts S2/S3 and E1/E2 production storage/evidence; first topic U7 genuine 3D reconciliation or explicit approved policy; full M01 academic/science/source and rights disposition.
- Q2 real-device performance and manual accessibility/zoom, remaining workspace patterns as needed; approved syllabus and reviewer/reference-device decisions; production host/header/security qualification.
- Production currently excludes all draft lesson entries. The build verifier and tests explicitly protect the current M01-only draft review and all-planned production baseline. Before releasing a topic, update these baseline-specific assertions and registry allowlists under an approved scope, maintaining isolation and cumulative coverage.
- The lock is established for the current baseline; future dependency changes require reviewed resolution, locked install and regression. Historical audit and source documents do not confer current approval.
- Private source originals are not in Git; request cleared source material from the owner when needed. Do not reconstruct missing content or claim review of unavailable sources.

## Open proposals (no gate lifted)

- 15 December 2026: Chapter 1 experiential redesign, [master plan](../chapters/CH01-mechanisms-machines/MASTER_PLAN.md) draft 1.3 and [draft chapter SSOT](../chapters/CH01-mechanisms-machines/SSOT.md) revision 0.4. Proposes two experiential tabs (Experiment, Plant visit) and a chapter summary page for M01–M08. The owner approved the chapter decisions in principle on 15 December 2026 (chapter SSOT section 9A). Master revision 0.10 (clause list in master section 10) was merged into `development` on 15 December 2026 as PR 2 (`7e6879a`). It approves structure only: no asset, pilot, topic start or release, and every gate below stays in force. The pull request sequence is in plan section 11A. Row 3, platform contracts (section labels, manifest `plantVisit` and `loadPlant`, hidden Plant visit link and `sub=plant`), is the first code change; no topic declares a station yet. Asset rule: no proprietary CAD licence; free tools, code or openly licensed assets only (chapter SSOT PV12). Row 3 was merged as PR 3 (`244d405`) and row 5, the 3D dependency intake (`three` 0.187.0, `@react-three/fiber` 9.8.1, exact pins, notices ported from the evaluation branch), as PR 4 (`0290f54`). Row 6, the Plant visit shell (`src/shared/plant/`: lazy stage, shared lighting, Full, Light and Poster rungs, context-loss and no-WebGL fallback), is added in the next pull request. It is not imported by the app yet, so the home bundle is unchanged (gzip JS+CSS 122,332 bytes). A one-off build of the test harness measured the lazy 3D chunk at 251.6 kB gzip (935.8 kB raw) before any station model; this is the starting figure against the 2 MiB extra-transfer target. Row 4 (M01 "Try a joint", M01 SSOT revision 0.5, owner approval 15 December 2026) rebuilds the M01 Experiment as one screen with an automated X1 clutter test; Assessment, Concepts, notebook and model code are unchanged, and guided observation capture is removed from the Experiment (consequences are listed in the M01 SSOT). No frame-rate or real-device measurement has been made, and `verify-dist` still sums all assets, so it must be revised before the first station imports the shell.
- 16 December 2026: [Plant visit enhancement plan](PLANT_ENHANCEMENT_PLAN.md), approved by the owner with four decisions delegated and recorded in section 7; implemented phase by phase, preview build only (progress log in section 8). Phase 1 (pick parts, Undo, Reset station) is merged into `development` (pull request 23). Phase 2 (lever, rod and pivot-distance choices; 12 choices; M05 topic SSOT section 2C updated) is merged (pull request 28). Phase 3 (part shapes and materials, Neutral tone mapping; code-built geometry, no asset) is merged (pull request 30). Phase 4 (generated studio environment map, soft shadow on the full rung, licence and size gates) is in its own pull request: `npm run check` clean, unit and Chromium e2e passed in preview mode; not run on real devices. After phase 4 the owner can test the plan's whole sequence in the preview build; faculty review, OI-11 and OI-12 remain open. No gate or approval changed; faculty review, reference machine (OI-11) and reference devices (OI-12) remain open.
- 17 December 2026: [Photoreal benchmark for the shaper station](PLANT_ENHANCEMENT_PLAN.md) (plan section 9, owner request: the Plant visit must look like a rendered workshop). Route chosen: hybrid, with a Blender-rendered room backdrop, a matching lighting map and a baked shaper casting, all original work generated by scripts in `topics/M05-quick-return-mechanisms/assets/src/`, and the moving drive still live in three.js; no new runtime dependency (three's `GLTFLoader` is already in the pinned package). `verify-dist` now counts `.hdr`, `.jpg` and `.glb` assets against the 2 MiB lazy cap (key `gzipAssets`). Only the shaper station is changed; the other seven stations are not started and wait for the owner to approve this look. `npm run check`, unit tests in both modes and Chromium e2e in preview passed in the container (software WebGL). OPEN: owner approval of the look; faculty recognition review (R8); real-device frame rate; Firefox, WebKit, screen readers; confirmation of the rights statement for Blender-rendered output; no named reference machine (OI-11).
- 17 December 2026: [Movable panel and surface realism](PLANT_ENHANCEMENT_PLAN.md) (plan section 10, owner request): the shaper's choice panel can be moved (mouse, touch, keys) and hidden, with Undo reachable while hidden, and Labels can be hidden; PV3 amended (window controls). A code-made grain bump map and a vignette add realism at no download weight. `npm run check`, unit tests in both modes and Chromium e2e in preview passed in the container (software WebGL). OPEN: real-device frame rate and touch drag on a phone-size tablet; owner approval of the look.

## Next permissible work

Owner reports successful Windows local setup and browser launch on 3 December 2026. This verifies the interactive local setup only, not full dual-mode qualification or an explicit visual freeze. Reconcile M01 topic SSOT with master v0.9 and approved science/rights, complete applicable shared requirements and execute Q4. No M02 implementation before the preceding gate. Local-first operational setup does not imply completed platform or academic qualification.

Local-first setup and browser operation are owner-confirmed; full Linux/WSL dual-mode qualification remains unexecuted. No new public build is required for operational-only changes.

## M01 foundation slice — development candidate

Introduces the S2 model-neutral canonical JSON / SHA-256 identity and immutable run types, M01 swept-run capture adapter using the existing pose solver, versioned provenance for new pose-dependent notebook records, and topic-local scientific regression tests (including the relocated 600-pose oracle), an actual IndexedDB browser-record assertion and a strengthened minimum unit test gate (24 per build mode). Existing records are preserved. The on-screen live session still uses the previous preview state; this is not full S3 session admission, E1 import/migration or E2 qualification. No change to master, physical equations, lesson content, visual freeze or M01 approval status. Local candidate tests and full qualification are pending; no Actions run authorized. F01 was committed at 74cdf6ccd3caae663e5216bbe3078527f6c4f322; no new executed qualification evidence supplied.

## F02 — live run/cursor session (cumulative development candidate)

F02 integrates the M01 admitted run with the actual experiment, metrics, inspector, pose-dependent assessment and notebook capture. New shared latest-request admission rejects obsolete/mismatched results, preserves input identity and accepts an abort signal; no worker is introduced for this analytic model. The topic-local session owns committed settings, cursor, 30-case history, invalid draft flags and playback. The camera remains mounted while no current geometry is shown. The original physical model and lesson content are unchanged. Static review also corrected the F01 exported swept-model type (otherwise callers could not access query without narrowing). Seven additional unit tests and one cross-browser session regression (three projects per mode) were authored; mandatory thresholds 31 unit and 39 browser per mode, with explicit session-suite count. Existing local setup confirmation is not a pass of F01/F02. No GitHub compute or publication authorized. Next: execute cumulative local F01/F02 checks, repair any defects, then F03 notebook/import/export and evidence integrity, preserving M01 science/rights/visual/3D and formal release gates. Do not start M02.

## F03 — notebook and evidence (development candidate)

Adds bounded versioned notebook codec, atomic merge/delete/clear, partitioned backups, registry-gated import validation, M01-owned re-solve and regrading, three actual paused comparison captures, detail/print/CSV outputs and legacy read-only/ungraded handling. Existing DB identity, prior records, master, equations and lockfile retained. F01/F02 execution evidence still not supplied. F03 adds nine unit tests and one three-browser notebook backup/restore regression; mandatory minimums 40 unit and 42 browser per mode. Local execution pending. No Actions or publication. Next: local cumulative qualification and repair; F04 first-topic source/science/rights/3D policy reconciliation and remaining common requirements (persistent display preferences, reference devices, production host and syllabus decisions). No M02 implementation before M01 gate.

## F04 — M01 reconciliation (development candidate)

Reconciled the initial M01 source range and four embedded illustrations privately; no rights-cleared textbook originals are available. Draft M01 revision 0.4 specifies analytic spatial convention, independent fixtures, learning map and Q4 gates; content 0.2.0/data schema 3, supported prior content retained ungraded. Adds stable task/problem IDs, explicit non-home comparison captures and admitted-pose grading, with original explanatory text and unchanged model API/lockfile. Recommend permanent 2d-only for M01 but owner approval is BLOCKED; current SVG is not WebGL. No new dependency or deployment. Five unit and one three-browser regression authored, minimum 45 unit / 45 browser per mode. Added explicit rotation orthogonality/determinant/rigid-distance properties. F01–F04 local execution and independent faculty/rights/device/visual approvals remain open. Next: owner policy decision and F05 local cumulative qualification/repair; no M02 before M01 gate.

## Parallel academic authoring bootstrap — 4 December 2026

50 new nonempty topic-specific draft SSOT starters and 51 standalone prompts (M03 reconciliation included) prepared. M01 and M03 existing SSOTs preserved. No new manifest, runtime, registry, dependency, qualification or publication. Master Q3/Q4 sequential production integration remains binding. T0/T1 completion, independent calculations and approval needed for every new draft; candidate dependency edges not approved. See [protocol](PARALLEL_AUTHORING.md) and [prompt index](TOPIC_PROMPTS.md). Coordinator reviews topic-local drafts before merge. M01 F05 pending. Earlier catalogue counts describe historical baseline.

## Deferred final experiential-learning phase — 9 December 2026

Owner requested planning only, after the complete base platform and course content population, all previous phases and formal qualification/release. [Industrial experiential learning / gamification SSOT proposal](DEFERRED_EXPERIENTIAL_LEARNING_SSOT_PROPOSAL.md) recorded at `8c39b4bb7a6b8e078cec9600b07c3040e41a134d`; coverage cross-check matches all 52 provisional catalogue IDs exactly once. This is a non-normative deferred draft under master P2/P3; no implementation authority, no new topic/physics/registry/dependency changes, no CI dispatch or publication. G0 is BLOCKED pending full base closure and explicit activation approval. At activation reconcile into the master and owning topic SSOTs before code. All current next actions and parallel academic authoring/sequential Q3/Q4 gates remain unchanged.

## Pull request checks — 16 December 2026 (development candidate)

New `.github/workflows/pull-request.yml`: on pull requests to `development` or `main` only, read-only permissions, SHA-pinned actions, exact Node install, `npm ci` with a lock-unchanged check, `npm run check`, unit tests, `npm run build` (allowlist, identity and budget), Chromium e2e including the accessibility sweep, in production and preview mode. It never deploys or touches the Pages record. Firefox and WebKit are NOT run there yet (OPEN); they stay in the manual `platform-ci.yml`.

Drift found while writing it: the lock hash pinned in `platform-ci.yml` and `scripts/qualify-local.sh` still named the 3 December lock, so both would have failed since the 3D dependency intake (PR 4). Both now pin the current merged `package-lock.json` (sha256 91ad1fa1...bed68d). `scripts/verify-test-reports.mjs` also hard-codes the old suite titles and counts and a zero-skip rule, so `platform-ci.yml` is expected to fail at that step until it is reconciled (OPEN, not fixed here). Coverage reporting needs a new pinned dev dependency and is deferred to its own explicit lockfile change.
## Accessibility sweep — 16 December 2026 (development candidate)

M01 preview, six sections x light/dark x 1366/390/320 px = 36 states, Chromium, container only. Before: axe `scrollable-region-focusable` failed on Concepts and Summary at 320 px (pair table not keyboard reachable); many targets under 44 px (sidebar topic links 38 px, brand, rail link 36 px, breadcrumb, footer About, details summaries, inline action links). After: 0 axe violations, 0 targets under 44 px, 0 horizontal overflow, enforced by `tests/scaffold/e2e/accessibility-sweep.spec.ts` (preview build only). Pair table wrapper is now a focusable labelled region. NOT tested: Firefox, WebKit, real devices, screen readers, 200 % zoom; these stay OPEN. Inline links inside running text are exempt from the 44 px rule.

## Live review preview on Cloudflare — 16 December 2026 (owner decision, development candidate)

Owner decision (16 December 2026): the project is greenfield and unshared, so each merged step is published for real-time testing instead of held back. This is a REVIEW PREVIEW, not final production: draft content, faculty review pending, no topic production-eligible, search engines told not to index (`robots.txt`, `X-Robots-Tag`). The preview-mode footer says so.

Mechanism: committed `wrangler.jsonc` (static assets from `dist`, no Worker code, no secrets, no new dependency; `npx wrangler` is fetched by Cloudflare as before). Its build command is `TOMM_BUILD_MODE=preview npm run build`, so the strict `scripts/verify-dist.mjs` allowlist still runs. Preview mode additionally emits `dist/_headers` (noindex, nosniff, no-referrer, permissions policy, frame deny), allowlisted in verify-dist for preview mode only; production mode emits none. A committed config stops wrangler autoconfig, which previously added `dist/.assetsignore` and failed the gate. No content security policy is set yet (OPEN: needs measuring against the 3D stage first).

Gate before merge stays the pull request checks. Cloudflare dashboard (owner): set the production branch to `development` under Settings > Build > Branch control; other branches then run the Preview command instead of deploying. Verified locally only with `wrangler deploy --dry-run` (build, gate and asset read pass); the first real deploy is observed by the owner.

## Home budget measures the entry closure — 16 December 2026

`scripts/verify-dist.mjs` now sums the gzip size of the entry closure only (assets referenced by `index.html` plus their static imports, `scripts/entry-closure.mjs`) against the 250 KiB home budget, and reports lazy chunks separately (`gzipLazy`, capped at 2 MiB gzip, the SSOT U7 extra-transfer target). Measured: preview home 123,626 B and lazy 25,308 B (the old all-assets sum was 148,800 B); production home 122,413 B, lazy 0. Needed before the first station imports the Plant shell, whose lazy 3D chunk is about 251.6 kB gzip. Covered by `tests/bootstrap/entry-closure.test.mjs`.
## Branch inventory — 16 December 2026

`docs/BRANCH_INVENTORY.md` groups every remote branch by what it supplies and sets the porting rules (no wholesale merges, provenance in each PR, statuses never upgraded). Deleting branches is proposed, not done; the owner decides.

## M05 pilot, step 1: crank and slotted lever model — 16 December 2026 (development candidate, preview only)

`topics/M05-quick-return-mechanisms/model.ts`: pure O(1) model (validation, analytic extrema, reversal angles, timing, pose, inverse design) ported from the draft SSOT equations on `authoring/m05` (commit 1470d2a). 13 unit tests compare it with the independent Python cross-check rows F-C0 to F-C5 and F-C8 (tolerances from the draft: 1e-10 m, 1e-9 deg-equivalent, ratio 1e-10) and check closure residuals over 720 samples, phase labels, out-of-range rejection and the pilot preset (ratios 2, 1.71, 2.39). Pilot decisions are recorded in chapter SSOT 0.6. NOT done: topic registration, any screen, the 3D station; source rights, Whitworth stroke dimension and faculty approval stay OPEN. The topic is not in the preview allowlist, so nothing learner-visible changed.

## M05 pilot, step 2: "Try the shaper" screen — 16 December 2026 (development candidate, preview only)

M05 is registered in the preview build only (`REVIEW_AUTHORIZED = ['M01','M05']`; production unchanged, still no draft topic). `topics/M05-quick-return-mechanisms/TryShaper.tsx` is the one-screen Experiment described in the M05 topic SSOT section 2B and chapter SSOT 0.7. Verified in the container, Chromium: `npm run check`, 77 unit tests, 33 e2e in preview and 27 in production (6 skipped), including the new M05 clutter-budget, live-handle, equal-time-marks (16 and 8 at 100 mm; 15 and 9, Q 1.71, at 80 mm) and honest-placeholder tests, and the accessibility sweep extended to M05 (axe, 44 px targets, overflow; 72 states). OPEN: Firefox, WebKit, real devices and screen readers; faculty approval of every M05 figure and number; reference machine OI-11 and devices OI-12; the Plant station, what-if cards and other M05 sections are later steps.

## M05 pilot, step 3: Plant station — 16 December 2026 (development candidate, preview only)

M05 declares `plantVisit` (route `experiment?sub=plant`). `Plant.tsx` (clock, choices, outcome) and `PlantScene.tsx` (code-built 3D shaper from `cslPose`) load lazily through the shared shell; the shell's More disclosure now accepts station content. Entry closure unchanged (123,885 B gzip against 250 KiB); lazy 3D 288,479 B gzip against the 2 MiB cap. Verified in the container, Chromium with software WebGL: `npm run check`, unit tests, 39 e2e in preview (new: station entry and controls, full-turn outcome 2.0 and 2.4, X-ray display only, poster rung with no 3D request, 2D Experiment requests no 3D code, accessibility sweep including the station) and the production run. OPEN: R1 to R8 acceptance review; real-device frame rate and WebGL; part tapping, schematic inset, orbit, still-image captures; clockwise (3D) versus counter-clockwise (2D) drive sense; reference machine OI-11 and devices OI-12; faculty approval.

## M05 shared session between the 2D Experiment and the Plant visit — 16 December 2026 (development candidate, preview only)

The crank radius and driver angle now live in one page-level session (`shaperSession`), so switching between "Experiment" and "Plant visit" keeps the same case and angle (chapter SSOT N6, X3). Playback pauses on navigation; marks and the Plant outcome restart. New e2e test for the round trip. Found by Codex review of PR 16.

## Theme refresh (design v3.0) — 16 December 2026 (development candidate)

Review finding resolved: master SSOT U3 bans decorative gradients and glass, so the stylesheet uses none (flat accent, opaque header). U3 base tokens and shape tokens are revised in master revision 0.11 to the v3.0 values.

Owner asked for a more modern look. Done with tokens and one extra stylesheet, no new dependency: refreshed palette (indigo accent, cooler neutrals, deeper dark mode), larger radii, layered shadows, translucent header, pill section tabs, gradient primary buttons, gentle hover lift; motion respects prefers-reduced-motion. Kinematic role colours, sizes and layout are unchanged. Contrast of the main token pairs measured at 6.1:1 or better for text and accent, 3.7:1 or better for control borders; axe (including colour contrast) and the 44 px target checks pass across 36 states plus M05 in Chromium. CSS size change within budget. OPEN: not yet seen on real devices or other browsers; brand colour and logo are the owner's to choose.

## Plant visit entry points — 16 December 2026 (development candidate, preview only)

Owner could not find the tour. Added: home-page panel, catalogue link, sidebar and drawer link, and the station map `#/plant` (eight proposed stations, one open); station page links back to the map. All appear only where a topic declares a Plant visit (preview: M05); production unchanged and `#/plant` is "Page not found" there. Verified in the container, Chromium: unit tests both modes (79), e2e preview and production, accessibility sweep now covers home, catalogue and the map. OPEN: the multi-station walk-through needs approved stations 2 to 8 (sources, heroes, rights); interim departure from N7 recorded in chapter SSOT 0.9.

## M02 Experiment and counting model — 16 December 2026 (development candidate, preview only)

M02 is registered in the preview build (`REVIEW_AUTHORIZED` now M01, M02, M05; preview registry 3). `model.ts` counts nominal planar mobility for the 23 reviewed cases, checked against the independent ledger ported from `harden/m02` (2bf73d18); `TryMobility.tsx` is the one-screen "How many hands?" / "Count it" Experiment on four shapes. Other sections say "Draft: not written yet". Topic SSOT 0.2-experiment, chapter SSOT 0.10. Not claimed: faculty review, rights, real-device and screen-reader checks.

## M01 learning-flow pass — 16 December 2026 (development candidate, preview only)

Concepts now lead with one-sentence gists and open full text on demand; the authored activities A001 and A003 appear as one-tap quick checks under their figures; Recap has a four-prompt recall check; the slider label overlap is fixed. No model, evidence or assessment change. M01 SSOT 0.6. Not claimed: faculty review, screen-reader and real-device checks, true spaced review.

### Owner decision on M02 to M06 preview builds — 16 December 2026

The owner answered a decision card in the project thread (16 December 2026, 10:04Z): "Allow preview-only M02 to M06" rather than waiting for M01 qualification. This is the owner's scope approval for draft-labelled preview builds of M02 to M06, one topic at a time, in `development` and the preview deploy. It lifts the STATUS "do not begin M02" gate and AGENTS rule 4 for preview builds only. It does not qualify M01, does not approve content, sources or rights, and does not permit production release.

Theme fix found by the M02 PR's CI: link and button colours no longer transition (only brightness and shadow do), because a theme switch right after opening the M02 draft page let axe read a half-blended pair (4.24:1). Test added in `modern-design.spec.ts`.

## M03 Experiment and four-bar model — 16 December 2026 (development candidate, preview only)

M03 is registered in the preview build (`REVIEW_AUTHORIZED` now M01, M02, M03, M05; preview registry 4). `model.ts` is the exact four-bar model from the topic SSOT, passing all 24 independent fixtures plus a random closure property test; `TryFourBar.tsx` is the one-screen Experiment. The earlier static demonstration stays reachable from More. Other sections say "Draft: not written yet". Topic SSOT 2A, chapter SSOT 0.11. Not claimed: faculty review, rights, real-device and screen-reader checks.

## M04 Experiment and slider-crank model — 16 December 2026 (development candidate, preview only)

M04 is registered in the preview build (`REVIEW_AUTHORIZED` now M01, M02, M03, M04, M05; preview registry 5), under the owner's 10:04Z decision to allow preview-only M02 to M06. `model.ts` is the frame-fixed slider-crank (position, dead centres, stroke), tested against an independent 60-digit reference (`tests/make-reference-frame.py` writes `tests/reference-frame.json`; the draft SSOT ledger values F01 to F06, F12, F15, F17, F24, F26, F27, F30 are asserted equal inside the script). `TrySliderCrank.tsx` is the one-screen Experiment "Turn the crank". "Fix a different link" is not built: the link-to-machine mapping is open (chapter SSOT OI-02). Other sections say "Draft: not written yet". Topic SSOT 2A, chapter SSOT 0.12. Not claimed: faculty review, rights, real-device and screen-reader checks.

## M06 Experiment and double-slider model — 16 December 2026 (development candidate, preview only)

M06 is registered in the preview build (`REVIEW_AUTHORIZED` now M01 to M06; preview registry 6), under the owner's 10:04Z decision to allow preview-only M02 to M06. `model.ts` holds the position model of the three double-slider machines (elliptical trammel, Scotch yoke, Oldham coupling), tested against an independent 50-digit reference (`tests/make-reference.py` writes `tests/reference.json`; the draft SSOT ledger positions T1 to T8, Y1 to Y5, O1 to O5 are asserted equal inside the script). `TryDoubleSlider.tsx` is the one-screen Experiment "Trace the path". No inversion view and no mapping between the machines: that waits for sources (chapter SSOT OI-03). Other sections say "Draft: not written yet". Topic SSOT 2A, chapter SSOT 0.13. Not claimed: faculty review, rights, real-device and screen-reader checks.

