# TOMM Virtual Lab — Master SSOT

Revision 0.3 | 3 December 2026 | Shared visual design adopted by owner; remaining platform and release approval pending

## 1. Product and authority

**P1.** A free, public, English-first Theory of Machines learning website for undergraduate engineering students and faculty. It shall teach concepts, physical behaviour, graphical construction, numerical analysis and engineering judgment, not merely display animations. No login, paid feature, ads, personal-data requirement, server computation, database or external AI service. Simulations are educational idealizations, not measured experiments, certified engineering designs or secure examinations.

**P2.** There are exactly two normative specification types: this `SSOT.md` (common platform rules) and `topics/<ID>-<slug>/SSOT.md` (one per topic). Topic SSOT owns its equations, model scope, content, tasks, controls, views, numerical limits and acceptance cases. The master owns common contracts and behaviours. Topic requirements may narrow a common rule but may not contradict it. Shared physical equations have exactly one owner topic; consumers reference that topic's versioned model and use its tested API, not a second implementation. Any truly cross-topic primitive belongs in `src/shared/` and is governed here. A conflict blocks the affected change until the owning SSOT is revised and approved.

**P3.** Only approved sections are implementation authority. Each specification records revision, status (`draft` or `approved`) and scope. Git commits and PRs record changes, approvals and tests; no separate ADR, requirement matrix, audit dossier or per-file build SSOT is mandatory. Stable topic IDs never change or get reused. Approved changes that alter model behaviour require version changes and regression tests. `TOPICS.md` is a planning backlog, not an approved syllabus or normative model contract. The template, audit/migration note and archived v0.1 are non-normative and not shipped. No blanket freeze of unwritten topics.

**P4.** Scope: planar rigid-body mechanisms, kinematics, gears, cams, friction/drives, engine dynamics, balancing and vibrations. Advanced extensions require individual approval. The official syllabus and institutional branding permission are not available; the 52 candidates are not a claim of complete curriculum coverage. Preserve source provenance; do not publish supplied textbook-derived text/images without rights. Publish qualified topics independently rather than waiting for an entire course.

## 2. Repository and technology

**A1.** One repository, one application, feature-first organization. All approved topic material lives together; no separate global content, experiment, scientific fixture or topic test trees.

```text
SSOT.md                         # this file
TOPICS.md                       # planning only; not a runtime registry
README.md                       # setup and contribution commands
package.json / package-lock.json
src/
  app/                          # shell, routes, catalogue, session wiring
  shared/                       # contracts, units, geometry primitives, UI,
                                # plots, construction, storage, export, workers
  topic-registry.ts             # generated from publishable topic manifests
topics/
  M03-four-bar/
    SSOT.md                     # sole topic specification
    topic.ts                    # typed metadata and lazy entry (runtime owner)
    lesson.ts                   # reviewed renderable content, tasks and problems
    model.ts                    # pure scientific model, or model/ if substantial
    Lab.tsx                     # topic-specific composition
    assets/                     # cleared topic diagrams, images
    reference/                  # source locators, independent derivations, rights
    tests/                      # fixtures, oracle, model, content and browser tests
  D01-slider-crank-forces/       # same structure, only needed files
tests/                         # platform-only tests (at repository root)
scripts/                       # registry/build/release checks
public/                        # platform assets and host headers only
.github/workflows/             # CI and deployment
```

`topics/` is inside the Vite project root and outside `src`; TS includes both. No directory per trivial component. Split a file only when complexity warrants it. `reference/` contains cleared references or source IDs/locators/hashes; permission-restricted originals remain in private storage (or ignored local reference folders), never public Git history or `dist`. The original 59 MB Word file need not be duplicated across topics. Build imports explicit runtime entries only, not reference folders, SSOT files, tests or archives. A build allowlist/check rejects private assets.

**A2. Stack (selected; no alternatives by default).**

| Layer | Choice |
|---|---|
| Runtime / package management | Supported Node LTS + npm, exact versions pinned before first code commit |
| Language / build / UI | Strict TypeScript, Vite, React |
| Routing / styles | React Router hash routing; CSS Modules + CSS custom properties |
| State | React reducer/context per active session; local component state for display-only controls |
| Validation | Zod; one runtime schema per persisted or external contract |
| Scientific models | Pure TypeScript double precision, closed form where appropriate; independent Python standard library/NumPy/SciPy reference tests as needed |
| Visuals | SVG mechanisms, diagrams, construction and shared SVG plots; Canvas 2D only when documented profiling requires it |
| Math | Locally bundled KaTeX with accessible MathML/text alternatives |
| Background computation | Native Web Workers for measured expensive operations, not default for simple cases |
| Persistence | Native IndexedDB; localStorage only for small display preferences |
| Exports | Native Blob JSON/CSV and print CSS; XLSX deferred until explicitly needed and a writer is approved |
| Tests | Vitest, Testing Library, fast-check, Playwright, axe-core |
| Quality and delivery | ESLint, Prettier, GitHub Actions; GitHub Pages static preview, production host subject to D1 |

No Next.js, SSR, backend, PostgreSQL, generic game physics or framework-specific state package. PWA/offline downloads are deferred beyond the first two completed topics; initial site is online and browser-local, not advertised as offline. No compulsory 3D, external fonts, chart package or generative assistant. Add dependencies only through a reviewed master revision if the architecture changes. Exact Node/npm/TS and dependency versions are a pre-code gate, owned by `.node-version`, `package.json` (exact direct versions), `package-lock.json`, and CI configuration (action commit SHAs and Playwright browser version); use `npm ci`. Do not hand-copy version numbers into SSOTs. Check support, licenses and vulnerabilities at lock time.

**A3. Boundaries.** `src/app` loads topic entries lazily and owns navigation/session orchestration. `src/shared` never imports topics or app. Pure models import only pure utilities and approved upstream model APIs; no DOM, React, storage or rendering. Topic presentation reads model results through shared session APIs. Topic-to-topic imports allowed only via declared owner public model APIs; graph must be acyclic. No shared extraction until actual reuse or clear common contract. Shared plotting/construction components accept data, not physical equations. Registry is generated from validated manifests with unique IDs/slugs, resolved prerequisites/model dependencies and no cycles. Only `release-enabled` entries build into production runtime; preview can explicitly include `ready` entries for review. `draft` is not a public production route. The explicitly owner-authorized, isolated M03 development preview in `preview/` is not part of the production registry and must remain visibly unqualified; it does not authorize publication of other draft topics. Actual publication is a deployment fact recorded in release evidence, not a manifest status. Registry is derived, not manually duplicated from backlog.

## 3. Learning and content design

**L1.** Every topic has the same navigation: Introduction → Concepts → Experiment → Solve → Assessment → Summary. Six sections are freely navigable; no forced progression. A conceptual topic uses interactive identification/classification in Experiment and reasoning tasks in Solve; it need not invent numerical calculations. Objectives are observable; specify two to four principal objectives or split an oversized topic. Each objective maps to learning content, activity and independent assessment. Do not publish filler or empty sections.

| Section | Required learning experience |
|---|---|
| Introduction | One real engineering application and driving question, prerequisites, outcomes, estimated effort |
| Concepts | Short explanations in dependency order, annotated diagram, symbols/units, physical meaning, common misconception and prediction prompt |
| Experiment | Ready paused preset, one guided investigation, unrestricted approved exploration; learner predicts, changes one variable or defined comparison, records observations, explains and transfers |
| Solve | Worked example with known/unknown, diagram, units, principle, substitutions, result and interpretation; reveal steps; open exact case in lab. Provide learner construction where the objective is graphical. |
| Assessment | Unseen or varied task for each objective; formative feedback and actionable hints; retry without penalty; no initial answer disclosure |
| Summary | Concise concepts, formula/condition table, physical limitations, misconception correction and next topic |

**L2.** Prioritize clarity over volume. Guided mode initially exposes only task-critical parameters, normally 2–4. Explore exposes the full approved model. Solve uses progressive hints rather than automatically showing answers. Advanced material is optional and visibly separated. Use natural faculty-authored wording, consistent notation, meaningful labels, no AI/audit language on learner screens. Explain each equation and the reason for each experimental action. At least one worked and one unseen practice case for each distinct numerical method taught; additional questions only if they add meaningful variation or misconception coverage. Topic review explicitly checks weak-learner accessibility, transfer and difficulty. No invented learning-gain claims.

**L3.** Graphical methods are actual learner construction: equal-aspect mathematical coordinates, visible scale, point/line/ray/vector, perpendicular/parallel, circle intersection, undo/redo and numeric/keyboard equivalents as needed. The learner constructs, measures and compares to analytic truth; no automatic answer before requested reveal. Grade geometry and directions, not pixels. Physical print scale only if calibrated; otherwise show drawing-coordinate scale. Topic SSOT declares which tools/steps are required.

**L4.** Content intake: source location (document/page/figure/problem plus disambiguator), rights, givens/unknowns, original answer, independently verified answer, discrepancy and disposition. Inspect embedded images and handwritten steps, not just extracted prose. Source problems are not authoritative mathematical fixtures until verified. Re-author cleared explanations and diagrams. Preserve historical source answers privately when wrong; only reviewed correction appears publicly. Stable problem IDs `<topicId>-Pnnn`, activity IDs `<topicId>-Annn`. Seeded variants bounded, validated, reproducible; failed generation gives a reviewed fallback case. No arbitrary executable expressions from authored content.

## 4. Common interface and interaction design

**U1. Routes.** Hash routes: `/#/` home, `/#/topics` catalogue, `/#/lab/<ID>/<section>` (`intro`, `concepts`, `experiment`, `solve`, `assessment`, `summary`), `/#/notebook`, `/#/help`, `/#/about`, `/#/privacy`, `/#/licenses`. Home offers Browse and Continue if local progress exists. Catalogue groups six course families, searches title/synonyms, indicates released topics. Invalid/unknown route has recovery link; Back/Forward and reload preserve route. Preview-only topics never appear publicly. Share case route includes versioned parameters only (no notes/scores/PII).

**U2. Layout and reusable workspaces.** The owner-adopted visual reference is the supplied HTML "Theory of Machines · Virtual Lab · M03.html", SHA-256 `4b46a2cfb0d802f50fb78d356b1ad7d64ce8586e2b689214ef84185201793826`; it governs visual intent only. Never inherit its numerical model, animation, problem state or assessment logic. Shared shell: compact 48 px nominal header, 224 px desktop course sidebar collapsing to a 56 px rail at ≥1200 CSS px; below 1200 use an accessible modal course drawer. Main is fluid, min-width zero, no arbitrary content-wide maximum, with 12–18 px outer padding and 12–18 px gaps. Long prose ≤72ch; use a text/figure grid (approximately 1:1) when useful, single column below 900 px. Six freely navigable section routes are labelled links with aria-current, not ARIA tabs; at ≤600 px a labelled native section selector and previous/next controls replace the wide link strip. Show section position, not completion by visit. Preserve deep links, Back/Forward and focus. Keep help and display options functional; never show fake controls. Faculty presentation mode retains pause, state, units and exit. Workspaces are topic-selected shared layout primitives, not mandatory identical layouts: simulation-first (metrics above a flexible scene and 290–320 px parameter column on right; plots below); construction-first (paired mathematical diagram/construction surfaces with shared controls); plot-first (dominant plot with adjacent controls and supporting visualization); calculation-first (paired inputs and derivation/results). Stack when available width is insufficient; below 900 px default order is task, key metrics, primary visualization and playback, essential controls, secondary results/plots, advanced details. On narrow mobile prefer visualization before playback; on laptop playback may be immediately above the scene to keep it visible. DOM/keyboard order must match interaction order; noninteractive visual placement may adapt. Each topic can narrow slots and omit inapplicable elements. Essential controls, current numerical metrics and playback should be visible at 1280×720 without scrolling; expand scene/plots independently without changing run identity. Avoid page-level horizontal scroll; wide tables scroll locally with label. Test 320, 360, 390, 768, 1024, 1280, 1440 and 1536 CSS px, relevant portrait/landscape and 200% zoom. An isolated preview may implement a subset of the full learning/navigation functionality, with explicit limitations; the approved production scope remains binding.

**U3. Design system.** Shared semantic tokens, system sans (Segoe UI/system-ui), no remote font dependency; learning text 16 px / 1.5, controls 14–16 px, topic heading 24–28 px, compact headings 19/17 px, tabular numbers, 4/8/12/16/24/32 spacing, 8–12 px radii and restrained borders/shadows. Light: background #F3F5F8, surface #FFFFFF, text #0E1A2B, muted #556377, accent #1746C8, accent surface #E2EAFF, header #10253D, positive #0B7D57, caution #92400E, error #B3321F, border/grid #D5DCE6, control border #7D8BA0. Dark: background #0C141F, surface #142031, text #E6EDF6, muted #A5B3C5, accent #A8C0FF, accent surface #1B2D52, header #08111C, positive #3FCF9B, caution #F0A35A, error #FF8A75, border/grid #3B4B62, control border #70829B. Respect system preference and store manual theme only as a display preference. Ground gray, input blue, coupler teal/green, output violet, marked point/path orange; adapt hues for contrast in dark mode but retain labels and line-pattern semantics. Use 44 px touch targets for primary controls and coarse pointer; compact noninteractive labels may be smaller. Verify actual contrast pairs, visible focus, responsive text and native controls against U6. Colour alone never encodes state. Solve uses fixed problem givens, ordered worked/practice pairs, diagrams, progressive steps, units and contextual hints; Assessment uses readable question layouts, no answer disclosure, explicit unanswered/incorrect/correct feedback and retries. These presentation rules do not change L1–L4 or S1–S2.

**U4. Interaction.** First entry paused with valid preset and useful diagram; play/pause, step, scrub, exact independent coordinate, playback rate and reset where a varying coordinate exists. Physical speed is distinct from playback speed; `requestAnimationFrame` affects display only. Parameters labelled with symbol, unit, valid domain and paired slider/exact entry if appropriate; same domain and steps, or explicitly indicated finer numeric resolution. Slider updates commit on release/keyboard change, typed values commit on Enter/blur; invalid or incomplete edits pause and label previous results as previous, disable current-run grading/export. A changed valid commit creates one new run (an identical snapshot may reuse its deterministic result) and selects nearest feasible cursor if needed (topic declares tie/branch rule). Preset reset restores all effective parameters. Section navigation, hidden tab or unmount pauses animation and cancels obsolete work. Plot/table/diagram use the same cursor. No interpolation across singularities, branch changes or discontinuities. Topic sets display layers, sample step, physical range and explicit event behaviour.

**U5. Results.** Show 2–4 relevant metrics (or fewer if appropriate), diagram, labeled plot(s), observation and detailed values/derivation. Graph axes identify quantity and units, accessible exact values and invalid gaps; never mix incompatible units on one unlabelled axis. Vector scale distinct from geometry. Invalid quantities show “Not defined” with reason, not invented zero or NaN. A/B compares compatible immutable runs with explicit changed inputs and aligned axes. Errors state cause, affected results and remedy. State transitions: ready/paused, playing, editing, calculating, invalid/error, event-limited; saved/stale and offline indicators only when true. Keep current calculation separate from historical run. No misleading success placeholder.

**U6. Accessibility.** WCAG 2.2 AA target; semantic landmarks/labels, visible focus, skip navigation, keyboard and touch equivalents, reduced-motion respected, drawer Escape/focus trap/return, nonvisual diagram descriptions and tabular values, non-color statuses, 200% zoom and reflow at 320 CSS px. Announce committed changes/errors only, not each animation frame. No compulsory dragging, hover or animation. Check 4.5:1 normal text, 3:1 large text and applicable graphical/UI contrast; manual keyboard and screen-reader tests complement axe.

## 5. Scientific and application contracts

**S1.** SI numeric values internally (m, kg, s, N, Pa, J, rad, rad/s, N·m); conversion at boundary; document dimensional quantities and all reference origins. +x right, +y up, CCW positive; screen y inversion only in renderer. Topic may name an alternative physical convention (e.g. crank angle from IDC clockwise) and specify invertible mapping. Double precision; no intermediate display rounding. Distinguish exact, approximate and illustrative models in model ID/version and learner label. Every topic specifies derivation, assumptions, validity domain, branches, discontinuities, event handling, iteration caps, tolerances and independent benchmarks before code. Never silently clamp physical inputs, substitute zeros or return fabricated curves. Roundoff correction only with justified bound. Undefined coefficients, infeasible poses, singular derivatives and unsupported configurations are different states.

**S2. Common contract.** The following defines required TypeScript shape; extensions may add typed fields without redefining semantics. `P`/`O` are model-owned JSON-compatible records with explicit SI units, `Q` a model-owned query result record. Runtime validation rejects missing, nonfinite and out-of-domain data. Quantity validity belongs to each output, not merely the run.

```ts
type Failure = 'invalid-input' | 'infeasible' | 'singular' |
  'underdetermined' | 'unsupported' | 'nonconverged';
type Status = 'valid' | 'event-limited' | Failure;
type Diagnostic = { code: string; message: string; fields: string[] };
type Numeric = { valueSI: number; unitSI: string; status: 'valid' } |
  { valueSI: null; unitSI: string; status: Failure; reason: string };
type Snapshot<P> = Readonly<{
  topicId: string; modelId: string; modelVersion: string;
  schemaVersion: number; conventionId: string;
  parametersSI: P; solverConfig: Readonly<Record<string, unknown>>;
}>;
type Outcome<T> = { status: 'valid' | 'event-limited'; data: T;
  diagnostics: Diagnostic[] } | { status: Failure; data?: Partial<T>;
  diagnostics: Diagnostic[] };
type Run<P,O> = Readonly<{ runId: string; input: Snapshot<P>;
  result: Outcome<O> }>;
interface ModelBase<P,O> {
  validate(rawSI: unknown): { ok: true; value: P } |
    { ok: false; diagnostics: Diagnostic[] };
  solve(input: Snapshot<P>): Outcome<O>;
}
type Model<P,O,Q> = ModelBase<P,O> & (
  { kind: 'static' } |
  { kind: 'swept'; query(run: Run<P,O>, coordinateSI: number): Outcome<Q> }
);
```

Static models have no query coordinate or query method. All objects recursively immutable by application contract; numeric arrays may use typed arrays internally, normalized to JSON at boundary. Outcome failure partial data may be shown only with explicit per-quantity validity and failure label. Event-limited run declares valid intervals and event coordinate; outside interval query fails. `solve` and `query` deterministic; query may evaluate the same pure point model, not a separate visual formula. Input identity is lowercase hexadecimal SHA-256 of canonical JSON snapshot bytes: recursively sorted object keys by UTF-16 code-unit order, arrays retain order, JSON.stringify primitive serialization, finite numbers only, −0 normalized to 0, UTF-8 encoding without BOM; runId equals input identity. Reject undefined, functions, dates and non-JSON fields. Hash is reproducibility aid, not authentication. Model or configuration changes create new identity. Time of save is metadata, not scientific input. Model-specific schemas own all configuration keys and bounds.

**S3. State.** Draft → validated snapshot → immutable run → query at cursor → selectors → diagram/plot/table/assessment/export. On commit increment request counter; only current counter+identity may update current run. Worker cancellation/disposal required; discard late responses. Cursor is not a parameter; save/export records cursor plus query/grid policy where relevant. Separate requested physical parameters from display preferences. Scientific calculations never owned by renderer, explanatory text, grading or exporter. Domain-based invalid input gets no current valid result; old run may be inspected as history. Independent reference calculation is test-only. Topic-specific assessment evaluates current valid model outputs or construction geometry; no grade from stale, invalid or unanswered data. Client-side scores are self-study only.

**S4. Numerical quality.** Model SSOT sets per-quantity absolute/relative tolerance with units and scale, expected fixture provenance, residuals and convergence. Use `|actual−expected| ≤ atol + rtol·|expected|`; near zero absolute tolerance dominates. For well-conditioned analytic cases initial design targets rtol 1e−8 and normalized closure residual 1e−9; deviations require explanation in topic approval. Numerical sweeps require documented grid refinement and boundary/segment tests, not merely a fixed plotting step. Graphical learner tolerance independently calibrated to method and scale. Never loosen tolerance to hide wrong source answer. Analytic, boundary, symmetry/property, energy/force conservation and invalid/event cases as applicable. All iterative work bounded; no refresh-rate-dependent physics. Use independent hand calculations or separate reference implementation, not production-generated expected values.

**S5. Metadata.** `topic.ts` owns runtime ID, slug, title, family, prerequisites, objectives, difficulty, estimated minutes, synonyms, model dependencies, content version, status (`draft`, `ready`, `release-enabled`), lazy entry and approved section set. Content entries use structured text/math/diagram blocks, problem IDs, task/LO references, given/assumed flags, model/preset refs, fixture refs, answer rules, hints and misconceptions. Topic SSOT owns meaning; executable content implements it; tests check coverage and approved case equivalence. No unsafe HTML/eval. Topic registry and source map derived where possible, no duplicate hand-maintained runtime lists.

## 6. Local evidence, sharing and privacy

**E1.** Local IndexedDB stores versioned preferences, objective progress, saved runs and learner observations; no central user data. Use transactional writes, schema migrations, explicit delete/clear and backup. Cap notebook at 10 MiB of serialized UTF-8 records, report quota/write failure; experiments remain usable without storage. Progress means completed task, not page visit. Saved runs immutable; separate student observations from computed outputs. Imported file capped at 5 MiB, validate version, identifiers, types, nested size, model domains, and re-solve current supported inputs. Reject unsupported versions or explicitly migrate; never trust scores/imported results. No remote URL execution. Case links capped at 2048 encoded parameter characters, no PII; oversized cases use JSON.

**E2.** Every numerical topic supports JSON run backup and CSV of its relevant sample/quantity table; conceptual topics support a printable record and structured observation export when applicable. JSON includes topic/model/version, schema, input SI values, convention, assumptions, solver configuration, run ID, outputs/validity, sampling metadata, app release/commit and UTC save timestamp. CSV includes units in headers, explicit coordinate, validity/reason for missing values, metadata companion JSON. Use full numeric precision, correct quoting/encoding and text spreadsheet-injection protection. Export hidden effective parameters; never read DOM as source of scientific results. Print record includes objective, inputs, diagram, observations, results, assumptions and conclusion. Browser Save as PDF only. No fake measurement or grade certificate. XLSX and offline pack are not first-release requirements; add through master revision, including reparse tests and atomic cache/update rules before claiming support.

## 7. Deployment and security

**D1.** GitHub source and CI; GitHub Pages is the owner-selected development-preview host. Production uses only qualified static `dist`, no backend or Functions, on GitHub Pages after base-path and security-header compatibility review; Cloudflare Pages Free remains the contingency when production security or scale requires it. The existing isolated preview deploys only the allowlisted `preview/index.html`, `preview/style.css`, `preview/app.js` and generated crawler-control files via the dedicated Actions workflow, with an unqualified development label. Local `npm ci`, `npm run dev`, `npm run check`, `npm run test`, `npm run test:e2e`, `npm run build`, `npm run preview`. `check` runs lint, typecheck, registry/content and architecture checks; `test` runs unit/property/integration plus fixture checks; Python oracle regeneration/check command documented for topics needing it. CI runs all required checks and builds exact candidate; archives immutable dist with SHA-256 and commit; deploy preview from those bytes, smoke-test actual HTTPS, approve same bytes for production, smoke-test again. Do not rebuild untested production separately. Rollback previous qualified artifact. No production deploy of drafts or unresolved blocking failures. The explicit isolated-preview exception in A3 does not constitute release qualification. Public HTTPS smoke and actual deployment evidence are required for any claim that an update is live. No paid upgrade without approval.

Cloudflare's published static request policy and free-plan asset limits checked 2 Dec 2026: static assets without Functions are free/unlimited under current policy; 20,000 files per site, 25 MiB each. Recheck current quotas, terms and account eligibility at launch. Zero recurring cash cost is a design target, not a permanent guarantee. Private GitHub CI quotas, optional custom domain and human effort excluded. References: https://developers.cloudflare.com/pages/platform/limits/ ; https://developers.cloudflare.com/pages/functions/pricing/ ; https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits

**D2.** No runtime external scripts/fonts, analytics, tracking, credentials or personal information collection. Host request logs may exist; explain local data, deletion, backup and hosting in privacy page. Code/answers inspectable. Validate all content/imports; restrict script sources to self, no unsafe-eval, object-src none, base-uri self, frame-ancestors none, connect-src self; KaTeX style allowance only as required and documented. Set HTTPS, nosniff, referrer and permissions policies disabling unused camera/microphone/location. Verify actual deployed headers. Review licenses, dependencies and secret scan; unresolved high/critical actionable vulnerabilities block release unless approved mitigation. MIT code and CC BY 4.0 original content are candidates pending actual owner approval, not assumed licenses. No public third-party material without permission. Reference WCAG: https://www.w3.org/TR/WCAG22/ .

## 8. Definition of done and implementation order

**Q1.** One review checklist per topic, embedded in its SSOT. A ready topic has approved science/content/rights and passing tests. A topic is published only after actual public HTTPS smoke passes. Set `release-enabled` only after readiness review; candidate containing it is then built and qualified, and deployed. If public smoke fails, rollback and record not released. No claim of publication based on manifest status alone. Shared changes require cumulative regression. Record PASS/FAIL/BLOCKED/NA (NA requires reason); never equate missing evidence with pass.

| Gate | Required evidence |
|---|---|
| Specification | Topic SSOT approved, exact model/lesson/activity scope; source/rights map; dependency versions locked |
| Science | Independent reference fixtures, boundary/invalid/branch/event cases, dimensional/residual/convergence checks as applicable |
| Learning | Faculty walkthrough of every objective and worked answer, feedback and task; formative student pilot of first two topics and after material workflow changes, including weaker learners; record observed issues, not claimed gains |
| Integration | Model/display/export/assessment identity; input edits, reset, cursor, stale/worker failure, local storage and import where applicable |
| Browser/accessibility | Actual production-build Chromium, Firefox, WebKit; responsive sizes in U2; keyboard, reduced motion, screen reader and axe; zero unexpected JS errors; actual screenshots of ready, invalid/boundary, results and mobile. Physical Android/iOS smoke before initial broad release. |
| Performance/security | Budgets below, rights, dependency/secret scans, actual host headers and privacy checks |
| Release | Clean commit, lock/spec/fixture hashes, commands and exit codes, screenshots/logs, artifact checksum, approval, preview/public URLs and smoke results, rollback |

Evidence is generated into CI artifacts plus a compact release manifest (not another SSOT). No unresolved critical/high scientific, instructional, functional, accessibility or security issue. Record lower-severity issues and reviewer disposition. Screenshots supplement behaviour tests, never replace them.

**Q2. Performance acceptance (proposed binding targets on approval).** Production build, cold-cache home route JS+CSS ≤250 KiB gzip; each core lesson direct-route cold load ≤1.5 MiB total (sum gzip-compressed byte size of all required same-origin response bodies, including HTML, JS, CSS, fonts and images; record actual transfer separately). On a recorded mid-range Android device and desktop Chromium, ordinary playback ≥30 fps median over 10 s; desktop target 60 fps informational. Control response to committed simple edits ≤100 ms p95 across 30 edits; routine sweep ≤250 ms p95, heavy cases show progress by 100 ms and cancel within 250 ms, with topic-specific maximum runtime approved. Desktop synthetic reference: Chromium, 4× CPU slowdown, 10 Mbps down/2 Mbps up, 100 ms RTT, median of 5 cold loads LCP ≤2.5 s and CLS ≤0.1; report INP only when measured, do not infer field performance. Record actual device/browser and method before pilot; no unqualified performance claim without measurement. Stress 15 minutes navigation/playback, verify bounded cache, no live workers or listeners from unmounted topics. No accuracy sacrifice to hit budget.

**Q3. Order.** (1) Approve master and M03 topic specification, source/rights and pinned toolchain. (2) Build only shared shell/contracts and complete M03 vertical slice; deploy actual preview and qualify. (3) Complete K01 four-bar velocity construction to validate reusable geometry, and D01 slider-crank forces to validate advanced plots/exports. (4) Deliver prerequisites M01/M02 and remaining core topics in dependency-coherent order; use backlog release groups as priorities, not batch gates. A released topic must have its required prerequisites released or an approved equivalent in-topic refresher. Add D02/D03 using D01's reviewed scientific contracts. (5) Extend gears, cams, drives, balancing, vibration; syllabus review decides core/enrichment. Add optional offline/XLSX only when justified. No future topic skeletons, no massive file-build manifest, no bulk freeze of unknown content. Each topic cycle: source intake → approve topic SSOT → implementation → independent tests → browser/faculty review → release. The first prototype should be genuinely usable in a browser, not a mockup.

## 9. Approval boundaries

This revision replaces v0.1 only on owner approval. Selected stack, module grouping, deferred offline/XLSX, proposed licenses and performance budgets are recommendations pending approval. Remaining blockers: official syllabus, source publication rights, detailed topic equations and independent answers, dependency lock, actual reference-device selection, host/account eligibility and real testing. No code, hosting or scientific certification is implied by this document. Archived v0.1 preserves prior detailed planning; its topic equations and source findings are inputs for topic authoring, never executable authority. All future topics must use the same ownership model.
