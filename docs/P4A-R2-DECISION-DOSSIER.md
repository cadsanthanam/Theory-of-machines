# P4A-R2 owner / faculty decision dossier

Baseline: P4A-R1 af6e7acb92492aa6110e42be168d52fe910831b8; authoritative decision definitions: MECHANISMS_B06_DECISIONS.md (blob c0d1ebf2997b66b407eb032bb45c0a6ebdd1f6fc). No decision is approved here. Use the new P4B proposal only after native R2 qualification and actual approvals; named signed records may be private, with only permissible locators and hashes public.

## Required records (per topic, not blanket approval)

| ID | Decision question | Required reviewer and evidence |
|---|---|---|
| D1 | Which official course code, regulation, unit and outcome does this topic satisfy? Which items are required, optional, enrichment or deferred? Are prerequisite/refresher edges appropriate? | Owner and curriculum/faculty reviewer; approved syllabus and exact unit/outcome locators. |
| D2 | Is every manuscript, figure, source-derived worked example and answer complete, corrected where needed, original or licensed for intended use? Are restricted source images/prose excluded? | Owner and source/rights reviewer; private L4 source inventory, verified givens/keys, rights holder, permission/license and intended audience. Public synchronization is not rights clearance. |
| D3 | Approve U7 per topic: 2D-only, 2D-primary or 3D-primary? Are workload, accessibility, task instructions and M08 construction scoring appropriate? What formative/independent assessment policy applies? | Owner, faculty and UX reviewer; walkthrough, actual learner workload, weaker-learner pilot, manual accessibility and applicable device evidence. |
| D4 | Approve exact scientific owner IDs/versions, input bounds, assumptions, units, branches, event/interval semantics, model dependencies, tolerances and performance budget? | Scientific owner and independent faculty; independent calculations, exact model/content/fixture hashes, reference checks, boundary and invalid cases. |
| D5 | Are all authored objectives, worked answers, practice questions and activities scientifically correct, pedagogically appropriate and independently checked? | Owner and named independent faculty; 90 problem and 31 activity ID review matrix, calculations, corrections and signatures, plus M01 own checklist. |
| D6 | Accept exact topic scope/editorial specification and allow the specific integration or qualification stage? Is predecessor Q4 closed? | Coordinator; signed D1–D5 decisions, separate T1/T2 and Q4 records. Local qualification is not release approval. |

For every record: topic, decision ID, exact source/model/content and asset hashes, date, named roles, accept/revise/defer, rationale, evidence locator, limitations, intended audience. If a decision is deferred, record blocked scope, not PASS.

## Topic questions tied to actual manifest inventory and B06

| Topic | Explicit owner/faculty questions |
|---|---|
| M01 | Confirm relative-joint-pose 0.1.0, content 0.2.0 and six joint teaching domains; independently review four objectives and eight assessment items. Accept 2D SVG orthographic/orbitable projection or require genuine lazy 3D and its qualification? Review Figures.tsx accessibility exception; F05 evidence and Q4 predecessor closure; source rights, physical devices, learning pilot, security and host. |
| M02 | 16 problems / 4 activities. Approve planar counting owner 0.2.0-draft, static 2D, nominal versus instantaneous/finite mobility, common-pin equivalence, exceptional cases and spatial token treatment. Verify protected answer-bearing content and rights. |
| M03 | 10 / 4. Approve exact lattice 1.3.0-draft, discrete dimensions, reachability, branches, canonical angles, closure/event policy, certified interval requirements and sampled-path claims. Continuous contract is separate; no off-grid rounding or duplicate solver. |
| M04 | 21 / 4. Approve RRRP 0.1.0, four inversions, exact-dyadic replacement F08 versus F25, event/interval outward certification. Review 33 unavailable fields in three infeasible cases, F21 admission guard, near-singular 537 ms reported cold latency, 224/2304-bit interval escalation; decide certified domain and measured budget. |
| M05 | 9 / 3. Approve CSL and WH 0.1.0, original F-W1 replacement, signed cut/return timing, wrapped bearings and exact versus rounded inverse targets; independent worked answers. |
| M06 | 10 / 4. Approve trammel/yoke/Oldham 0.1.0, partial original intake, e/2 relationship, signed phase, standstill/null semantics, unmodified SVGs and source clearance. |
| M07 | 12 / 4. Decide enrichment versus required syllabus; exact Watt dependency M03 lattice 1.3.0-draft. Review Peaucellier +2 excluded-side rows (102 total), toggle singular force ratio, steering undefined centre and sampled error claims. |
| M08 | 12 / 8. Approve static dyad2/dyad3 0.4-draft, construction scoring, classification and rank/degeneracy semantics. Six conditional problems/activities remain study-only/blocked as applicable. Continuous guidance requires separately qualified continuous four-bar contract; do not infer it from M03 lattice. |

## Release sequence

All eight manifests are draft. M01 has no prerequisites; M02 requires M01; M03 has M01/M02 refresher edges; M04 requires M01/M02; M05 requires M01/M02/M04; M06 requires M01/M02; M07 has M02/M03 refreshers and exact M03 owner dependency; M08 static has no prerequisite or owner dependency. No cycle in these declared edges. M01 uses legacy modelApiVersion; named owner records are required where consumers refer to a named owner. The master Q3 queue includes K/D/G/C/F/V topics between later M topics: publishing M01–M08 consecutively needs explicit documented queue reprioritization with prerequisite-ready disposition; isolated composition is not permission.

## Explicit remaining decisions

- D1–D6 all OPEN; no signatures inferred.
- P4B external approval hash is supplied by owner independently, not generated by the harness. Approval JSON binds final scope commit/tree and scope SHA-256, authoritative B06 blob, eight exact topic source commits, six named decisions per topic, M01 F05/Q4. Schema is specified by scripts/p4b-admission-core.mjs. It is a completeness and identity check, not a digital signature or independent verification of reviewer truth.
- P4A-R2 source repairs are unqualified until native regression and evidence review. Preserve original artifacts and do not change proposal rights pending fields until separately authorized.
