# v0.1 forensic audit and migration record

2 December 2026 | Non-normative | Retain with review package; not an extra SSOT.

## Scope and evidence

Read the complete mounted 531-line, 12,894-word v0.1 Markdown specification and inspect every section for ownership, consistency, implementation clarity, pedagogy, architecture, testability and release governance. Counted all 52 registry rows independently (12/29/11). Recomputed SHA-256 of all three original source attachments; all matched v0.1 §2. This is a forensic specification audit, not a new end-to-end mathematical audit of the 74-page notes or execution of the HTML prototypes. No production code, browser or CI qualification was attempted. Exact original master retained byte-for-byte in archive; its scientific planning detail remains available for topic authoring. No original source files copied into the new package.

## Findings and repairs

Severity describes impact if implemented without repair; it is not a software vulnerability assessment.

| ID | Severity | v0.1 locator | Finding | Repair in v0.2 |
|---|---|---|---|---|
| A01 | High | §§0,7,15 | Master contains model equations while proposed 03A–F own detailed models; 06 owns content and 05 GUI. Cross-file ownership is vulnerable to divergence. | P2: one master + one topic SSOT. Topic owns model, content, GUI specifics and tests together; cross-topic API has single owner. |
| A02 | High | §8.2 | Horizontal directory separation splits one topic across domain/content/experiments/fixtures/tests/oracle. | A1: vertical topic directory, shared platform only; private source protection. |
| A03 | High | §9 DATA-002 | Illustrative generic `sample(result, coordinate)` lacks validated input, exact output validity and static-model distinction; later prose defers contract. | S2: run with input, discriminated static/swept contract, per-quantity validity, canonical identity, query rule. |
| A04 | High | §§6,9,10 | Input hash, run ID, worker request counter and export cursor need precise ownership; old prose allows implementation choices. | S2–S3/E2: canonical hash, separate request ordering, current vs saved result, cursor/grid metadata. |
| A05 | High | §§3,5.1,9,16 | Release priority, runtime availability and actual deployment could be confused; catalogue and registry risk double entry. | P4/A3/S5/Q1: preserved backlog distinct from generated registry, eligibility distinct from publication evidence. |
| A06 | Medium | §§8,10,11 | Zod or equivalent, plotting library optional, PWA plugin candidate, XLSX writer unspecified; early scope too broad. | A2: selected stack, exact versions in lockfiles before coding; explicitly defer PWA/XLSX and optional dark theme. |
| A07 | Medium | §5 UX-001/005 | Approximate 240–280/280–340px dimensions and ~900 breakpoint leave competing layout interpretations. Route-based sections and true ARIA tabs not distinguished. | U1–U2: exact breakpoint/width policy and semantic route links vs tabs. |
| A08 | High | §§5,9 | Slider and typed input commit, invalid/stale display, playback and worker response are spread across rules. | U4/S3: explicit commit, pause, invalid display, stale rejection, cursor, reset policy. |
| A09 | Medium | §4 ED-005 | Fixed two practice cases per objective can reward volume rather than meaningful variation. | L1–L2: objective coverage, one unseen case per distinct numerical method, additional cases based on learning value. |
| A10 | Medium | §§4,16 | All core lessons use six sections, but conceptual topics need an equivalent rather than forced calculation. | L1: interactive classification/reasoning alternative; no empty/fabricated tasks. |
| A11 | High | §§7,12 SCI-005/Q2 | Master numerical examples not full domains, and proposed tolerances cannot qualify every model. | S1/S4 and topic template §2: per-model derivation/domain/fixtures/tolerance; preserve old examples only as nonbinding seeds. |
| A12 | Medium | §§12,14.2,16 | Q0–Q9 gates, W2 Q0–Q8 and global release checklist repeat review. | Q1: one checklist with actual publication separate; generated CI evidence; no new specification. |
| A13 | Medium | QA-003 | First lesson 750 KiB vs common 1.5 MiB budgets have overlapping meaning; device/measurement unspecified. | Q2: single route budget, explicit method, response p95 and reference conditions; device still pre-pilot gate. |
| A14 | Medium | §§14,15 | Per-file manifest and multiple cross-cutting traceability records create bookkeeping before content. | P3/Q3: Git approval + stable IDs + local fixtures/tests; no mandatory ADR or file manifest. |
| A15 | Medium | §§3,14 | Registry counts verified correct; first public release tied to 12-topic batch although individual topics may be qualified sooner. | TOPICS.md preserves exact rows, priorities only; Q3 vertical slice and incrementally released topics with prerequisites. |
| A16 | High | §§2,13,17 | Sources and rights remain provisional; extracted images/solutions not all reviewed. | L4 and topic template require per-problem source, rights, independent answer and disposition before publication. |
| A17 | Medium | §§9–11 | Local storage, imports and sharing have initial target caps but not exact file/link limits. | E1: 10 MiB notebook, 5 MiB import, 2048 encoded parameter chars, validation and fallback. |
| A18 | Medium | §§10–11,14 | Offline, XLSX and other infrastructure may delay first topic; cloud deployment alternatives lack a single immediate path. | A2/E2/D1/Q3: online static Cloudflare Pages Direct Upload; JSON/CSV/print first; deferred features require master revision. |
| A19 | Medium | §§0,17 | Proposed decisions mixed with shall/should and freeze language. | P3/§9: explicit approval boundary, lock gate and no blanket freeze. |
| A20 | High | §§7,8.2 | Reused slider-crank geometry, four-bar kinematics and torque/energy concepts could be reimplemented in different topic kernels. | P2/A3: one model owner/API; no cycles or duplicate physics. Topic-level owner/dependency approval remains mandatory. |

## Coverage crosswalk

| Original section | New location / disposition |
|---|---|
| 0 Governance | P2–P3 |
| 1 Product | P1/P4, L1–L4, Q1 |
| 2 Sources and gaps | L4, TOPICS.md, archived §2; original hashes below |
| 3 Registry | TOPICS.md, all original rows unchanged |
| 4 Pedagogy | L1–L4, S3/S5, E1 |
| 5 GUI | U1–U6, topic template §4 |
| 6 Scientific common rules | S1–S4 |
| 7 Model-family equations and fixtures | Archived §7 retained intact; migrate into respective topic SSOT when authored, independently reviewed; not discarded or blindly approved |
| 8 Architecture | A1–A3 |
| 9 Data contracts | S2–S5, E1 |
| 10 Evidence/offline/exports | E1–E2; PWA and XLSX deferred, legacy details retained for later review |
| 11 Hosting/security | D1–D2 |
| 12 QA/performance | Q1–Q2 |
| 13 Content governance | L4, P3, Q1, topic template §§1,5 |
| 14 Roadmap | Q3, TOPICS.md; replace batch release and file manifest |
| 15 Subordinate SSOTs | Removed as active structure; P2 and topic template replace ownership |
| 16 Acceptance | Q1 |
| 17 Decisions/references | §9, D1–D2, archive |

## Source integrity

- `tom notes mlm vs 10.10.docx`: `ad3fe97fd102166b67148be17352c7974a603cc629395a76dcc2dd4251a094f5`
- `Four-bar chain and inversions · Theory of Machines Lab POC.html`: `2c10c10f1e8f8837380fc8327730e315dffbfb065bc947b39a5a77fd2807baa9`
- `engine_dynamics_lab_v3.html`: `c606238a8a0e55e20d25348a1daa21fad03985450357c44b9dac7f67a109c5e2`

All match old §2; hash equality verifies bytes, not accuracy. The preliminary source issues (four-bar closure and branch, frame-dependent playback, invalid practice generation, engine exact/approx distinction, torque-mode export mismatch, speed reconstruction, preset verification, annular area) remain in archived §2.1 and must become local topic regression requirements when the relevant topic is authored.

## Decisions and remaining limits

Proposed without explicit approval: static-first, feature folders, default library selections, fixed layout, no first-release offline/XLSX/dark theme, numerical/practice targets, caps, direct-upload workflow, M03→K01/D01 prioritization. Original v0.1 contained stronger optional plans for offline, XLSX, pilot studies, quantitative learning-gain metrics and coverage percentages; these are retained historically but no longer hard first-release gates. Scientific and accessibility checks remain mandatory. Official syllabus, source rights, complete topic derivations/solutions, package versions, performance hardware, actual tests and deployment are unresolved. No assertion of absolute zero ambiguity or final production certification is made: master removes structural ambiguity, while each topic must resolve its own scientific scope before approval. This record can remain outside the active repo once the owner approves the revision; it is not another maintained specification.
