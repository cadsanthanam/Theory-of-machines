# Theory of Machines Virtual Lab

A free, browser-based learning platform under development for undergraduate engineering students and faculty. An isolated M03 development preview exists; the production application is not qualified or released.

## Start here

- [Master SSOT v0.5](SSOT.md) — stable visual baseline v1.0; remaining platform and qualification approvals pending.
- [Topic backlog](TOPICS.md) — proposed curriculum and priorities, not an approved syllabus or runtime registry.
- [Topic template](topics/TOPIC_TEMPLATE.md) — structure for each topic.
- [M03: Four-bar chain and inversions](topics/M03-four-bar/SSOT.md) — layout-refined v0.6 draft; learning content, scientific and interface contracts, original figures and additional high-precision verification.
- [Migration review](AUDIT_AND_MIGRATION.md) and [archived v0.1](archive/SSOT-v0.1-reference-only.md) — non-normative historical references.

## Stable visual baseline v1.0

The owner has approved the refined shared visual design for reuse across topics, anchored at commit `d679af0c150e949b258222bce786e18ac6d77aa8`. Master U2–U3 and the relevant common visual interaction requirements govern future implementations. Use simulation-first, construction-first, plot-first or calculation-first as appropriate; do not redesign the shell per topic. Only justified defect, accessibility or cross-topic pedagogical improvements may change the baseline, with regression tests. This decision is not scientific or production approval. The M03 v0.6 topic remains unchanged and references the v0.4 visual specification incorporated into master v0.5.

## Working method

Read the current master and relevant topic SSOT at the exact Git commit before changing content. Accumulate reviewed explanations, scientific derivations, experiments, problems, assessment and topic-specific interface requirements in the same topic directory. Use Git commits to track revisions; do not create another normative specification for the same scope. Preserve original source locators and independently check numerical answers. Keep permission-restricted notes, figures and prototypes outside public Git. No production implementation or publication before applicable approval and qualification gates in the master.

Current next task — complete the M03 vertical slice rather than further general design work. Before production implementation, retain the following prerequisites: owner approval of remaining master v0.5 and M03 v0.6, including source use/licensing and prerequisite refresher; independent faculty science/content review; pin exact compatible dependencies and CI/browser versions with a real npm lockfile. Node 24 LTS is a proposed toolchain line (24.23.0 release dated 2026-11-30: https://nodejs.org/en/blog/release/v24.23.0); local Node 22.16.0/npm 10.9.2 available for reference work only. Registry DNS unavailable in the local runtime; no dependency lock or production application claimed. After approval and locking, implement the common platform and complete M03: all reviewed learning content and figures, guided activities A001–A004, model-based assessments A005–A008, fixed problems P001–P006, scientific result comparison, observation/notebook and JSON/CSV/print evidence, then cumulative scientific and browser qualification. Subsequent topic cycles follow master Q3 (K01 and D01 before broader expansion). Reference evidence includes 24 initial cases, 2,120 domain comparisons, 12,720 interior pose comparisons, 60 edge queries, 5,426 common-grid comparisons, 12 prior content checks, 4,104 high-precision comparisons, 11 closure case checks and static SVG previews at 1280/320 px. Not production qualification. Official syllabus, rights and actual browser/CI/physical-device qualification remain pending.


## Isolated development preview (not the production application)

Open https://cadsanthanam.github.io/Theory-of-machines/ . GitHub Pages is the owner-selected preview host; the Actions workflow publishes only the isolated `preview/` allowlist after reference checks. A committed candidate is not evidence of a successful HTTPS deployment. Cloudflare is retained as a production contingency.

The dependency-free preview contains the shared responsive visual template: compact header, collapsible course rail/modal drawer, six learning sections, paired text/figure layout, light and dark themes, simulation-first workspace, and reusable CSS slot layouts for construction-first, plot-first and calculation-first workspaces. Only M03 is implemented here. The other layouts have structural reflow checks, not completed topic implementations. All three preview source files were tested locally and their Git blob hashes verified. Scientific functions and presets are unchanged from the previous preview. The six numerical cases P001–P006 use fixed givens and explicit answer checks; the four concept checks are formative preview tasks, not the full M03 model-based assessment.

Executed browser evidence: Chromium 144, 42 section/viewport checks (seven widths 320–1536 CSS px), 37 interaction/layout checks including 20 alternate slot reflow checks, no page-level horizontal overflow, no page errors. The in-memory browser harness was required because local and external URL navigation was blocked. Reproduce with `python tests/preview-browser.py --site preview --out /tmp/tomm-preview-browser` (Python Playwright and system Chromium required). See [raw measured results](tests/preview-browser-results.json). Screenshots and tests are preview evidence only. Actual HTTPS smoke, other browsers, full WCAG/physical-device checks, complete lesson/assessment/observation and evidence contracts, production React/TypeScript stack and source/rights/faculty approval remain pending.

The adopted visual reference is recorded in master U2; its original solver, playback and assessment shortcuts were not imported. No new normative document. Maintain the approved-production release gates. No credentials or restricted original materials are required for the preview.

### Shared template refinement v0.4

Surgical changes: desktop three-column workspace with adjacent stage/primary plot, stable measured CSS-pixel stage and plot transforms, adjustable fit margin, consistent playback order, wider numeric entry, theme plot tokens, icons, compact mobile preview label, bounded committed-case undo, role legend highlight, contextual help, one prediction/observation/explanation task and separate visited/last-section versus concept-check objective records. No scientific model/preset or fixed problem changes. Master v0.4 and M03 v0.6 align layout only; full production pedagogy, evidence and release gates retained. Executed 48 section/viewport and 44 interaction/layout checks, including 20 alternate slot reflow checks, zero page-level overflow and page errors; all three tested blobs match. Navigation was blocked; browser document rendered in memory, persistence tested using injected storage adapter only. See [refinement evidence](tests/template-refinement-results.json). Do not claim deployment or production qualification until independently verified.
