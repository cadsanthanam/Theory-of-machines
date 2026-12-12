# M01 F05 — focused repair and closure record

**Source backports committed; F05 and Q4 BLOCKED.** No production promotion, later topic integration, Actions dispatch or deployment.

Development baseline `fa89fa570d968f12d713bcf4c66b27b8cdd4b9e3`, tree `91cec9abf5116390651ac2fdee945bc82b1bc1c9`; qualified isolated source `bcd360ec7fa1f2147e183ede9fbbfc59df358750`, tree `7d2379053882c554548fdffe086a5a6910ce8be0`; final report `ade607d6482a6f7f2e773755486ff39beebc90ef`. Repaired source checkpoint `4d32a8476bf1f2bd6cb758de87fa2730272bbb7a`, tree `d48cac753f609db2aa58afeaa761b48b8860c557`, on `repair/m01-f05`. This record is a subsequent documentation commit. The development and integration branches remain separate.

## Repairs and source integrity

Seven repair blobs are identical to the qualified integration source: M01 Figures, evidence and evidence tests; shared notebook adapter and atomic import regression; global search; bootstrap header/CSP tests. Ordinary catalogue uses interpreted Zod validation without adopting named candidate contracts. Ordinary server adds mandatory headers without adopting candidate build logic. Exact report verification, source-checked inventory, native browser version verification (exact qualified helper) and discovery verification augment the existing local runner; original floor and route/suite checks remain. Sixteen source/qualification paths changed; see machine-readable companion for before/after Git blobs. No scientific model, Lab/session playback, SSOT, topic manifest, academic content, lock, workflow, later topic or deferred experiential-learning proposal changed.

## M01-PLAY-01 — proposed D3/D4 decision, not approval

Master P2 prohibits silent reconciliation. Master Q2 requires at least 30 fps; the unchanged M01 F02 40 ms minimum interval caps ticks at 25/s. The retained measurement is 20 distinct visible poses/s and 59.88 callbacks/s. The current session advances b/80 per tick; changing throttle alone accelerates motion. No genuine reconciliation decision was found in the inspected owner/faculty records.

Propose revising only the M01 display-clock policy: elapsed-time-based cursor advancement at nominal b/80 per 40 ms (b/3.2 units per second); at most one admitted pose query per animation callback; retain the existing finite bounds and display-only wrapping (no physical periodicity). No accumulated motion while hidden/paused; preserve reset, step, undo, drive switching, invalid/pending masking, immutable run identity, assessment and notebook capture. No new scientific equation or tolerance. Retain >=30 distinct visible geometry changes per second over 10 s median on desktop Chromium and the approved physical mid-range Android device. Approve exact wording, nominal speed interpretation and boundary/resume policy before modifying SSOT/Lab/session or adding changed behavior tests. Actual approval record must identify owner, faculty/UX reviewer, scientific owner and distinct independent faculty reviewer, date, baseline, disposition, scope and evidence locator. No signatures inferred. Permanent 2D-only is a separate proposed U7 choice; live v2.1 freeze and rights remain separate.

## Gate record

| Gate | Status | Evidence | Responsible reviewer |
|---|---|---|---|
| Identity | PASS | D/I/R ref and tree readback; repaired source tree exact allowlist | Coordinator |
| Selective backport | PASS | 16 source/qualification paths; seven exact I repair blobs plus exact native-browser verifier | Technical reviewer |
| Expected title inventory | PASS | Static source title readback: 46 unit titles in 10 files; 15 browser titles in 7 files × three engines; fresh native discovery NOT RUN | Technical reviewer |
| Report verifier adversaries | PASS | 13/13 native Node 22.16.0; exact committed blobs e50c45a and 24ec1a9; supplementary TAP | Technical reviewer |
| Ordinary local server headers | PASS | Six fixture HTTP responses from exact a879931 blob, root and subpath, 200/404; not application or HTTPS | Security reviewer |
| Playback specification conflict | FAIL | R 20 distinct visible poses/s vs 30, 59.88 callback/s; unchanged 40 ms code and b/80 increment | Scientific owner / UX reviewer |
| M01-PLAY-01 | BLOCKED | No actual named reconciliation approval found; proposed below | Owner, faculty/UX, scientific owner and independent faculty |
| Playback implementation and deterministic timing regression | NOT RUN | No authorization; Lab/session/SSOT unchanged | Developer |
| Fresh desktop visible pose and stress | NOT RUN | Pinned actual preview unavailable; no new browser execution | Technical reviewer |
| Pinned native production / preview qualification | NOT RUN | No Git DNS, pinned tools or dependency installation in web container | Technical reviewer |
| Exact M01 scientific, notebook, CSP and browser regression | NOT RUN | Integration I passed historically; exact repaired D descendant not executed | Technical/scientific reviewer |
| Original sealed archive readback in this session | NOT RUN | External archive not accessible; R records prior 1148-member verification | Evidence custodian |
| D1 official syllabus / LO map | BLOCKED | No approved source record | Owner / curriculum reviewer |
| D2 rights and original source | BLOCKED | M01 private notes and textbook image rights unresolved | Owner / rights reviewer |
| D3 live v2.1 freeze and U7 | BLOCKED | 2d-only draft policy not final approval | Owner / faculty / UX |
| D4 scientific owner contract | BLOCKED | Independent scientific acceptance and playback decision pending | Scientific owner / independent faculty |
| D5 academic review | BLOCKED | 4 worked, 4 practice, 8 assessment, 4 activities; no signed exact-source disposition | Owner / independent faculty |
| Physical Android including playback | NOT RUN | No adb or device in session | Device reviewer |
| Physical iOS | NOT RUN | No actual device evidence | Device reviewer |
| Manual accessibility | NOT RUN | No actual screen-reader/keyboard/zoom review on repaired build | Accessibility reviewer |
| Weaker-learner pilot | NOT RUN | No learner participation/evidence | Faculty reviewer |
| D6 / F05 technical closure | BLOCKED | Native qualification and owner/faculty decisions pending | Coordinator |
| M01 Q4 T1–T4 acceptance | BLOCKED | Approval, eligible artifact, evaluation and production smoke outstanding | Owner / coordinator |
| M04 routine sweep | FAIL | R equal-length 519.93 ms cold p95 and 531.19 ms warm p95 vs 250 ms; unchanged | M04 scientific owner / independent faculty |
| Public preview security | FAIL | R four missing headers; local HTTP fixture repair does not change public host | Host / security reviewer |
| Formal scope isolation | PASS | I/R empty scope blob 1bd62d5e4c39c896546dac95bc5a6540d9ed0651 retained on integration; absent by design on development | Coordinator |
| Formal candidate admission / production readiness | BLOCKED | All applicable gates remain | Owner / coordinator |
| Deployment and public smoke | NOT RUN | No publication authorized or attempted | Release owner |

## Exact next execution

Use the existing pinned Linux/Docker environment. Verify the clean repair checkout and source identity; if approved playback repair is subsequently committed, qualify that exact clean descendant and regenerate inventory for genuinely added titles without deleting existing ones.

```bash
git fetch origin
git worktree add --detach ../tomm-m01-f05-run 4d32a8476bf1f2bd6cb758de87fa2730272bbb7a
cd ../tomm-m01-f05-run
test -z "$(git status --porcelain)"
test "$(git rev-parse HEAD^{tree})" = d48cac753f609db2aa58afeaa761b48b8860c557
export PLAYWRIGHT_WORKERS=1
bash scripts/qualify-local.sh
```

The amended runner retains exact native discovery and ordinary reports, verifies browsers and 13 gate regressions, and runs sequential browser tests. Fresh native discovery and execution must verify 46 ordinary unit titles and 45 three-engine browser executions per mode at this checkpoint. Preserve original mandatory inventories. Copy the entire local-evidence run directory out of Docker to persistent host storage. Repeat cumulative qualification after any source repair. Use actual old sealed archive measurement methodology after independently verifying original archive bytes. Record moving SVG geometry signatures and timestamps, callback/pose rates, travel, wrapping, screenshot/video, browser/device and build identity on multiple 10 s runs. Repeat desktop stress; physical Android/iOS, screen-reader and learner pilot require actual participants/devices. No emulation substitution. Retain genuine D1–D6 approvals and separately authorize eligible production artifact and host before Q4.

## Evidence limitation

Original sealed integration archive SHA-256 `fead1dc99aa6bcd94b5f62b8ca094dd62b8dfdba8ba57d8434cdbbd9f2dc7c8b` remains unchanged; not accessible in this session. Supplementary evidence archive `M01-F05-web-supplementary-evidence.tar.gz` contains exact test/server sources, native TAP and HTTP fixture observations, manifest and checksums; SHA-256 `fead07903e9937e74974019cf04fec8eeb7ccf6949c8b32656f56d477ce09996`. This is not a native application qualification archive. Available runtime differs from pinned tools; no native checkout, full application tests, physical-device or original archive verification performed. The owner must retain the supplementary file separately from sealed original evidence.
