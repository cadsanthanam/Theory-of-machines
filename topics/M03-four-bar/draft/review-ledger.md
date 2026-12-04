# M03 H02–H04 review ledger — 4 December 2026

Non-normative evidence; the sole specification is ../SSOT.md. Baseline: review/mechanisms-phase-a at `3c67de91bd9eb09f6242739a9092494cd6e3c6d4`; original M03 blob db2630b0fe8a18d7efba0edbded184c3171fe633. Branch harden/m03. Reviewer role: AI-assisted scientific and academic audit, NOT independent faculty signoff. No implementation, Phase B, GitHub Actions, deployment or merge authorized.

## Coverage and provenance

Retrieved exact baseline AGENTS, Master v0.9 (blob d572d394dee2c0eaab2458b838c41de24042039f), TOPICS, TOPIC_TEMPLATE, PARALLEL_AUTHORING, MECHANISMS_REVIEW and complete M03 SSOT. Compared baseline text with the preceding author SSOT and inspected the central addendum; retrieved retained reference and edge data/scripts/results, high-precision and preview records and SVGs (unchanged baseline identities), and the older authored-case SSOT at 187245f6a289cf1abf187541ceb64cc0c24fd935 to recover historical cases. Read relevant upstream M01/M02 and downstream M07/M08 position contracts, and complete starter specifications K01/K05/D10. Master, template, protocol and unchanged author content had already been read in this conversation and exact baseline blob identity was rechecked; the new central addendum was read in full. Downstream contracts remain drafts, not approved dependency edges. Direct clone unavailable in local environment (network DNS); GitHub connector provided exact files and commit/tree access. No claim of clean local build or full history/secret audit. Only three topic-local files are proposed.

Source S1: original file hash verified privately, local Word rendering produced 77 pages in this environment. Reviewed the original relevant pages 3–5, 8–9 at visual scale and extracted whole rendered text for relevant keyword occurrences. Source diagram/answer key in p9 now accessible; previous access limitation superseded. Four-bar velocity/acceleration occurrences elsewhere belong to K topics; no M03 numerical source answer imported. No relevant handwritten position solution found in inspected pages; image-only source coverage elsewhere not exhaustively established. S2: earlier POC indexed complete text accessible in this conversation, raw-byte identity not independently available this turn; current review relies on original notes for academic scope, independent mathematics for answers. No new source private filename, raw material, screenshots, handwritten steps or private locator committed. Rights and licensing remain BLOCKED.

| Source subject | Disposition |
|---|---|
| Ordinary 4-R linkage and nominal mobility | retained and derived, 9 free planar coordinates minus eight independent scalar constraints = 1; rank caveat |
| Strict Grashof and inversion | retained with polygon closure precheck, equality distinguished; answer key visually checked |
| Beam engine | re-authored concept, crank/rocker and external piston connection |
| Locomotive | re-authored as parallelogram equality example, not unique-shortest strict-Grashof |
| Watt indicator | approximate limited-path example, no copied tracing diagram or pressure/dynamics claim |
| Transmission angle | included-angle source definition retained; signed/acute distinctions and geometric moment-arm meaning independently authored |
| Source question bank | conceptual coverage only; no copied questions or answers, mobility exceptions M02; numerical velocity/acceleration questions K01/K05 |
| Original POC | historical provenance retained; no raw hash or runtime qualification claimed |
| Rights, syllabus, image-only completeness, independent faculty review | BLOCKED |

## Scientific equation and numerical ledger

Fresh isolated JavaScript calculation used a 256-bit fixed-point reference with Taylor sin/cos, integer square root and cosine-law bearing, separate from the proposed factored height. Lattice values rational mm/1000; continuous exact canonical binary64 values decoded to dyadic integers. Record full inputs/outputs in reference-verification.json; reported floats are not 256-bit serialized arithmetic. Exact event coordinate is semantic stored identity and analytic reconstruction. Comparison criterion |actual−expected|≤atol+rtol|expected|, points 1e−10 m+1e−8 relative, angles 1e−9 rad+1e−8 relative (wrapped for orientations), closure ≤1e−9 times maximum length; current rounded academic answer comparisons use stated table-specific small tolerances in JSON, not student grading or runtime tolerances. Student practice tolerances unchanged ±0.1 mm/±0.2° where applicable.

| Equation/contract | Independent derivation and result | Disposition |
|---|---|---|
| Cyclic roles | ground f; input f±1; coupler f+2; output f∓1. Common cyclic pairs give O,A,B,D joint identities. | verified; explicit jointIndices added |
| Nominal planar count | 3 moving rigid bodies ×3 coordinates −4 revolute constraints ×2 =1 at independent constraints | correct, not rank or finite mobility at singularity |
| Polygon closure | longest ≤sum rest is triangle-chain closure; equality collinear-only; strict gives nondegenerate closed quadrilateral | exact C; no Grashof class for invalid closure |
| Grashof | sort only for s,p,q,l; strict s+l<p+q; tied shortest impossible if G>0; inversion determined by cyclic shortest relationship | independently checked 2,800 ground/input combinations; 0 flag mismatches |
| Distance/range | A=a(cosθ,sinθ), D=(g,0), d²=g²+a²−2ga cosθ; lo²≤d²≤hi²; monotonic half cycle; F two-sided atan2 from sin²+cos²=1 | correct units, replacement for asin endpoint conditioning; 0 membership mismatches on six geometries ×3 grids |
| Branch solution | subtract AB² and DB², x=(b²−c²+d²)/(2d), h²=b²−x²; factoring gives L H/(4d²); B=A+x u+branch h J(u); cross(D−A,B−A)=branch dh | both signs, tangent x±b; all fixture statuses and finite coordinates compared |
| Factored height | squared integer differences and half-angle sine identities; reflected deltas; coherent dx,dy,d | 168 regular candidate comparisons against 256-bit reference; max B/P error 2.887e−12 m, μ 7.299e−11 rad, φ 4.394e−11 rad, closure 1.665e−16 m; 0 failures |
| Loop closure | a eθ+b eφ−c eψ−g e_x=0, each term m | correct; no derivative solver |
| Angles | BA,BD oriented cross=branch dh; dot=(b²+c²−d²)/2; included atan2(dh,dot), signed atan2(branch dh,dot), inner 0, outer canonical +π | correct; preserve signed wrap and included/acute labels |
| Coupler point | P=A+u AB+vJ(AB), distance AP=b√(u²+v²); reflect both branch and v for reflected offset | verified P=A, B, midpoint, offset, same μ; no general global-x reflection |
| Guard/event semantics | canonical event request is exact geometric event, not literal irrational angle; regularIntervals excludes tangent singletons; outside/guard/underdetermined separated | hardened; 56 guarded and 112 exterior in fresh 336-query near study; actual runtime interval/query membership BLOCKED |
| Continuous exact predicates | dyadic common exponent, exact C/G and lo/min hi/max; no decimal epsilon or silent lattice rounding | 62 exact-dyadic/raw geometry queries, 40 parity cases; legitimate nominal decimal equality divergence recorded; separate continuous approval |
| Continuous conditioning | L,H>2bc·2^-40 gives cos bound and sin lower bound; d guard and exact dyadic circular event guard; analytic monotone cutoffs; certified inward representable endpoints, no sub-ULP gap merging | reference cutoff study executed: 17 geometries, 118 checks; 204 binary64 candidate pose comparisons, zero failures; production interval certification and cross-browser kernel unexecuted, BLOCKED |
| Frame transforms | e=(D−O)/g, J(e), orthonormal proper frame, inverse O+x e+y J(e) | four independent off-grid roundtrips, max 2.776e−17 m; not a full M08 synthesis-target acceptance |
| Sampling | grids 1/.5/.25°, explicit exact-event rows and regular components; midpoint deviation is heuristic not continuous error bound | geometry memberships checked, no certified curve bound/runtime adaptive drawing; BLOCKED |
| Tolerances | residual normalized by max link; units SI, componentwise absolute/relative, wrapped orientations; discrete flags exact | retained; no tolerance loosening to hide failures |

## Problems, tasks and fixture trace

| Stable ID | Verification/disposition |
|---|---|
| P001 / A001 / V025 | [55,25,60,40] C=60 G=10 mm, frame sequence crank-rocker/double-crank/crank-rocker/double-rocker, active full/full/full/limited; exact R04 upper event 126.2215466198° |
| P002 | [40,20,60,45], frame4/input1 C=45 G=5, double-rocker; regular at 90°, exact classification; practice rounding independent |
| P003 | 30–40–50 triangle, B=(50,±40) mm, μ=36.8698976458°, signed ±; midpoint=(35,±20), offset branch−=(45,−12.5); verified both |
| P004 | B=(40,45.8257569496), P=(30,22.9128784748) mm, μ=47.1563569564°; independent cosine/triangle |
| P005 / A003 | g/a/b/c=70/30/50/40; β=123.20382253°, reflected 236.79617747°, μ=180 at event, no full circle; reverse only into regular interval |
| P006 | g/a/b/c=80/40/50/40; β=90.8952829866°, reflected 269.1047170134°, no full circle |
| A002 | C=−10,0,+40 mm, last G=0; diagnostic-only invalid cases |
| A004 | μ=26.3843297494° vs 104.4775121859°, larger c·sin μ at 180°; P=A and midpoint invariance; no torque claim |
| A005 → P007 | O,D fixed; AB coupler; DB output, 1 nominal mobility; alternate asks OA input. Both exact geometries regular. Temporary label permutation/supports avoid memorized O/D shortcut. |
| A006 → P008 | primary C=55,G=5; alternate C=60,G=20 mm; frame2 either adjacent input, regular full rotation; separate prediction from construction |
| A007 → P009 | primary d(120°)=106.8877916322>95 mm; alternate d(150°)=126.2354265143>100 mm; both branches at 60° distinct with equal included μ; actual expected B/P and angles in JSON |
| A008 → P010 | primary and alternate P=A vs midpoint, same μ=44.4684446032° and 111.3236862635° respectively; at equal force/output length 90° has larger moment arm than 30° or 150° |
| R01–R09 | all nine preset initial poses independently reconstructed; both branches, R06/R07 aligned and R08 coincidence as separate diagnostic |
| V001–V024 historical | 24 statuses/classes and available A/B/P/μ/domain reproduced with semantic event mapping; historical blob preserved, max historical component error 4.329e−13 m and angle 1.148e−11 rad |
| V025–V034 Phase A evidence | current cases and explicit table assertions recomputed; 201 answer comparisons, zero mismatches |
| historical edge-results | 60 named edge records reproduced against fixed-point geometry and guard; raw old status and event identity not current bit-exact API |
| historical content-case-checks | all 12 old cases reconstructed from the earlier SSOT, old A007/A008 explicitly distinct from current variants |
| historical high-precision-results / preview-checks / random aggregates | retained; regenerated historical and Phase A seeded input families in independent local Python/mpmath, 12,720 + 4,104 + 6,192 + 9,080 = 32,096 comparisons, zero tolerance failures. Original preview runner and original code/environment not replayed verbatim. No current qualification claimed. |
| new continuous/near evidence | 62 continuous raw geometry queries, 40 parity cases, 336 near-boundary queries, 4 frame roundtrips, 17 cutoff geometries/118 endpoint checks, 204 continuous regular candidate/reference comparisons and four representative M08 guide cases. Production interval certification and full M08 model qualification remain BLOCKED. |
| figures F01–F03 | existing SVG identities retained; geometry/values consistent with R01, R09 and R05; historical rendered evidence not current application/browser evidence |

## Issue disposition — H04 targeted changes

Severity means scientific/academic consequence, not a claim of runtime defect. CORRECTED means specification repaired, not executed implementation. All blocked gates remain.

| ID / severity | Original defect or ambiguity | Exact surgical repair / check | Disposition |
|---|---|---|---|
| H-M03-01 Critical | Lattice-only admission incompatible with continuous M08; rounding would change synthesis | §2.10 separate versioned model, exact binary64 dyadic predicate, one kernel and unchanged lattice contract | corrected proposal; owner approval and continuous qualification BLOCKED |
| H-M03-02 Critical | Nominal decimal equality wrongly assumed equivalent to exact continuous equality | exact example G=−3.469446951953614e−18 m for [.05,.02,.04,.03], parity restricted to equal predicates and well-conditioned positions; exact common-grid ties | independently computed; semantics corrected |
| H-M03-03 Critical | Continuous near tangencies with no event and rounded/overlapping cutoffs lacked executable policy | exact squared guard L,H>2bc·2^-40, d/angle guards, bounded directed interval certification/fail-closed, no rounding or fabricated branch | corrected candidate; certification implementation and independent approval BLOCKED |
| H-M03-04 Major | Event angle could be conflated with literal rounded real coordinate; one-sided geometry and derivative eligibility ambiguous | §§2.4/2.6 analytic event reconstruction, canonical 0/2π, stable two-sided atan2, regularIntervals separate, exact status rules | 24+60 historical records and near study; runtime pending |
| H-M03-05 Major | Consumer contracts incomplete; possible duplicate derivative/forward solver or tangent use | §2.7 explicit K01/K05/D10/M07/M08 dependencies, joint IDs, regular query requirement and M08 interval transformation | corrected; edges not approved |
| H-M03-06 Major | A005 neutral O/D diagram and labels may either leak answer or not establish fixed links | §3.5 temporary labels, visible fixed supports, accessible equivalent, alternate permutation/rotation, canonical role scoring | academic correction, browser pending |
| H-M03-07 Major | Prediction/assessment could be spoiled by live classification, plot, values or help rail | §§3.3/3.5 explicit givens-only prediction, observe gate, masked outputs, independent assessment capture and reveal rules | corrected; runtime anti-leak tests pending |
| H-M03-08 Major | Central mapping A005–A008 to P007–P010 not integrated with record/variant/LO rules | §3.5 explicit immutable mapping, separate variant key and evidence identity, objective trace | corrected without renumbering |
| H-M03-09 Major | Sample endpoint validity alone cannot guarantee no guard crossing; midpoint heuristic overstated | §2.8 regular component containment, exact guard boundaries, midpoint error labelled heuristic, cap notice | corrected; grid membership verified, runtime tessellation BLOCKED |
| H-M03-10 Major | Reverse departure may repeatedly discard sub-guard elapsed increments; stale nearest interval endpoint risk | §2.8 accumulate departure distance; no gap skipping; validate representable endpoint | corrected; browser pending |
| H-M03-11 Major | Historical source p9 access gap and broad generic mobility/source statement | §1 fresh local rendered original inspection; page 9 gap closed, exceptional count caveat; rights and POC raw hash still blocked | corrected evidence statement |
| H-M03-12 Minor | Intro primary CTA/layout conflict, assessment card vs navigator, stale next topic | §§3/4 explicit experiment CTA, one active assessment, M04 next/K01 related, master U2 container layout | corrected; actual screenshots pending |
| H-M03-13 Minor | Sample-fit could clip unsampled extreme; colour-only historic range diagram and scaled labels | §4 conservative disk envelope, semantic tokens, pattern/text/accessible caption and enlarge; preserve assets | corrected; actual device/visual tests pending |
| H-M03-14 Minor | Historical version/evidence vs new API could be mislabelled as current | §2.1 version identities and §5.6 fresh evidence limitations, historical central addendum labelled superseded, separate Q4 decisions | corrected |
| H-M03-15 Major | Exact continuous endpoint classification and numerical error certification missing | §2.10 explicit bounded candidate, exact dyadic guard and conservative represented component boundaries; actual reference cutoff/boundary and M08 path checks executed | reference results verified; outward-certified production classifier and qualification remain BLOCKED |
| H-M03-16 Major | Original rights, independent faculty reviewer and syllabus unresolved | §1/§6 source disposition, no restricted additions, separate approvals | BLOCKED |
| H-M03-17 Major | K01 starter geometry is off the integer-mm lattice (coupler sqrt(.02) m), so direct dependency would silently fail or invite rounding | §2.7 exact fixture mismatch and independent hand velocity check; downstream must choose an approved lattice replacement or qualified continuous M03 owner. No K01 edit. | cross-topic approval BLOCKED |
| H-M03-18 Major | Rounded reflected roots and adjacent float components could be confused with real continuous path connectivity | §§2.6/2.10 exact dyadic guard, reflected real-event certification and component preservation even across a sub-ULP gap | reference checks executed, production certification BLOCKED |

## H03 pedagogical and GUI re-audit

Introduction: practical wiper application, ordinary mobility refresher, four observable objectives, honest time 48–54 minutes, experiment CTA. Concepts: progression anatomy → closure → Grashof → frame inversion → two assemblies → angle/locus; weak learner needs simple triangle comparison before optional formulas. Correct common errors: sorting connected order, counting frame twice, assuming fixed frame alone determines driven rotation, conflating equality with regular rotation, interpreting μ as efficiency, P as joint. Experiment: A001–A004 each has exact givens, prediction, manipulation, observed status/value, reason and transfer; invalid states are diagnostic learning only. No decorative physics, no motor rpm claims. Solve: three worked/practice pairs, progressive reveal, independent answers, exact lab cases after attempt; actual learner graphical construction NA because objective is conceptual position reasoning and analytic triangle geometry, K01/K05 own graphical velocity/acceleration. Assessment: P007–P010 map to legacy A IDs, alternate variants, answer masking, actual pause/case identity, no independent credit after reveal. Summary: formulas/limitations/next topic with honest catalogue status. Visual: U7 2d-only proposal, not WebGL or 3D; equal aspect, axes SI, noncolour, keyboard/touch, precise values, stable fit, reduced motion, responsive U2 and U10 rules; no separate solver. Student prose original and concise; editorial/test instructions stay outside learner text. No live browser or faculty/student pilot executed; only specification-level audit. Remaining F01–F03 mobile label/readability, keyboard/screen-reader/actual responsive rendering and P007–P010 leakage require T3 execution.

## Executed supplemental numerical re-audit

Fresh Python/mpmath seeded families: 32,096 pose comparisons, zero tolerance failures. Maximum across the studies B component 1.3678095482668263e−11 m, P component 3.363284712065874e−11 m, included μ 2.499829429387509e−10 rad, wrapped φ 1.3081301039873746e−10 rad, wrapped ψ 1.7292076656077955e−10 rad, residual 2.2453150450019166e−15 m. Exact input generator, tolerances, per-family maxima and worst P cases recorded in JSON. Original preview environment and original executable code not rerun verbatim.

Independent 320-bit continuous reference: 17 geometries and 118 represented interval boundary/adjacent-value checks, zero mismatches; 204 regular candidate vs bearing-reference poses (both branches, u=2,v=1), zero tolerance failures. Max B 1.909236657660074e−13 m, P 4.2205128281125326e−13 m, wrapped φ/ψ 7.054801187678095e−12 rad, μ 1.410960237535619e−11 rad, closure 2.7755575615628914e−17 m. Guarded C-below has no regular component; strict G-below-long geometric rotation has numerical gaps. No outward-certified runtime classifier implemented.

M08 V027–V030: independently solved finite target centre equations, unrounded owner lengths, transformed target geometry and reference regular interval decisions. V027 exact canonical π event rejects; V028 CCW gap rejects; V029 CW and V030 CCW regular seam paths accept in reference. Actual target coordinates/offsets, lengths, branch signs, statuses, intervals, spans and residuals in JSON; max regular target reconstruction residual 6.698818381194e−16 m. This is a representative cross-topic reference check, not production guide acceptance. K01 starter's off-grid coupler mismatch must be resolved by coordinator, separate from lattice lesson approval.

## Re-audit and recommendation

Hardened SSOT retains all stable A001–A008, P001–P006, R01–R09, V001–V034 and historical figure/fixture identities; adds explicit P007–P010 mapping, versioned continuous proposal and references to this non-normative data. No separate normative specification. Exact baseline-to-commit changed-file inventory must be verified after commit. Recommendation: academically suitable for owner + named independent faculty/science review as a hardened lattice candidate, NOT unconditional T1 approval. Separate acceptance of continuous-length design; M08 guide mode stays BLOCKED pending exact predicate/cutoff and position parity implementation qualification, including real target reconstruction. M01/M02 prerequisite and sequential Q4, syllabus, source rights, original POC raw hash, unresolved image-only completeness, U7 policy and actual runtime/visual/evidence/security/performance/release gates remain BLOCKED. No Phase B/T2, no source rights or owner/faculty signoff inferred.
