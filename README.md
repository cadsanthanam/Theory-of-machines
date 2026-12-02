# Theory of Machines Virtual Lab

A proposed free, browser-based learning platform for undergraduate engineering students and faculty. The project is currently in specification and content development; there is no deployed application yet.

## Start here

- [Master SSOT v0.2](SSOT.md) — common platform, pedagogy, architecture and qualification requirements (draft, approval pending).
- [Topic backlog](TOPICS.md) — proposed curriculum and priorities, not an approved syllabus or runtime registry.
- [Topic template](topics/TOPIC_TEMPLATE.md) — structure for each topic.
- [M03: Four-bar chain and inversions](topics/M03-four-bar/SSOT.md) — closure-reviewed v0.4 draft; learning content, scientific and interface contracts, original figures and additional high-precision verification.
- [Migration review](AUDIT_AND_MIGRATION.md) and [archived v0.1](archive/SSOT-v0.1-reference-only.md) — non-normative historical references.

## Working method

Read the current master and relevant topic SSOT at the exact Git commit before changing content. Accumulate reviewed explanations, scientific derivations, experiments, problems, assessment and topic-specific interface requirements in the same topic directory. Use Git commits to track revisions; do not create another normative specification for the same scope. Preserve original source locators and independently check numerical answers. Keep permission-restricted notes, figures and prototypes outside public Git. No production implementation or publication before applicable approval and qualification gates in the master.

Current next task: owner approval of master v0.2 and M03 v0.4, including source use/licensing and prerequisite refresher; independent faculty science/content review; pin exact compatible dependencies and CI/browser versions with a real npm lockfile. Node 24 LTS is a proposed toolchain line (24.23.0 release dated 2026-11-30: https://nodejs.org/en/blog/release/v24.23.0); local Node 22.16.0/npm 10.9.2 available for reference work only. Registry DNS unavailable in the local runtime; no dependency lock or production application claimed. After approval and locking, implement common platform plus M03 vertical slice. Reference evidence includes 24 initial cases, 2,120 domain comparisons, 12,720 interior pose comparisons, 60 edge queries, 5,426 common-grid comparisons, 12 prior content checks, 4,104 high-precision comparisons, 11 closure case checks and static SVG previews at 1280/320 px. Not production qualification. Official syllabus, rights and actual browser/CI/physical-device qualification remain pending.


## Isolated development preview (not the production application)

The `preview/` directory contains a dependency-free static HTML/CSS/JS development preview of M03 with six learning routes, nine examples, live rigid-link positions, both branches, reachability and event-limited playback, transmission-angle and coupler-path displays, a worked problem and a small concept check. This is a temporary preview to obtain early feedback, not the approved React/TypeScript implementation, nor the complete M03 pedagogy/evidence contract. The scientific kernel was exercised against 24 fixture statuses (16 coordinate comparisons), all nine presets and two event-playback checks in a JS tool runtime; browser/CI, export, storage, accessibility and physical-device qualification remain pending. See topics/M03-four-bar/tests/preview-checks.json. No restricted source materials or secrets are in the preview.

Cloudflare Pages Git integration: authorize the Cloudflare Workers & Pages GitHub application for this repository only; create a Pages project, import `cadsanthanam/Theory-of-machines`, branch `main`, framework None, repository root (default), build command blank, build output directory `preview`. Do not deploy the repository root. This static preview requires no R2, database, Functions or API token. Set project name as available; use the actual Pages URL shown after successful deploy. No Cloudflare connection or public URL verified yet. Restrict access with Cloudflare Access if private review is required; noindex is not authentication. Automatic deployment of this isolated preview is not qualification or publication of the production topic. Preserve the approved-production release gates and replace the temporary preview with the tested build artifact only after approval.
