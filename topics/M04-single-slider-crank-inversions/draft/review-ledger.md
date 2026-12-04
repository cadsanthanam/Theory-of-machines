# M04 H02–H04 technical review ledger

Date 2026-12-04 | Review baseline 3c67de91bd9eb09f6242739a9092494cd6e3c6d4 (review/mechanisms-phase-a) | Original SSOT blob 5e5d3782fe6151d3e00265b153631298f321e4e1 | Master v0.9 blob d572d394dee2c0eaab2458b838c41de24042039f | Working branch harden/m04.

Non-normative review evidence; SSOT.md remains sole topic specification. No independent faculty reviewer has signed; this is independent computational checking by the reviewing assistant, not a human approval. No runtime, CI, deployment, merge or Phase B. Read the named governance files and exact M04 baseline, relevant M01/M02 and M05/K02/K06/D01 specifications. Original content branch retained. Reference data: [reference-verification.json](reference-verification.json). Historical results in the original SSOT are distinguished from fresh computations. No source text, figure, private locator or restricted material reproduced.

## Issue disposition

Severity: critical = wrong physical classification or unsafe scientific output; major = scientific/learning contract materially incorrect or incomplete; minor = precision, presentation or traceability defect. "Corrected" means the draft specification was corrected, not runtime qualification.

| ID | Severity | Original defect | Surgical correction | Verification and disposition |
|---|---|---|---|---|
| C01 | Critical | F08/P019 nominal decimal equality .02+.06=.08 assumed exact in continuous binary64 input; could report isolated tangent for a nonexistent assembly; blanket tolerances cannot fix topology. | §§2.2,2.7,3,5 exact stored-input predicate, dyadic replacement F08 .03125/.046875/.078125, preserve original as F25. | Exact rational sum gap −3.469446951953614e−18 m; replacement gap zero; nextafter on both sides discriminates partial/isolated/none. Corrected contract; implementation proof pending. |
| C02 | Critical | Rounded event angles and discriminant snapping can collapse a real interval or admit infeasible pose. | §2.7 outward certification, unique symbolic event representative, no epsilon snapping, interval membership from immutable catalogue, bounded refinement and fail closed. F06/P017 event ID not rounded input. | 90-digit ordinary q neighbors yield D +5.5169422535892158e−19 and −5.1411987828122877e−19 m² on adjacent numbers; middle nearest representative ordinary angle is not literal tangent. Corrected semantics; certified trig/event implementation and bounds BLOCKED. |
| C03 | Critical | Rod coincidence near r=l and q≈0 vulnerable to cancellation/underflow; small genuine nonzero travel must not be labeled coincidence. | §2.7 stable half-angle components, hypot, exact equality/seam, explicit nonconverged when not representable. | Adjacent lengths differ −6.94e−18/+1.39e−17 m; r=l, q=1e−10 gives s≈6.25e−12 m; smallest positive binary64 q gives true s≈3.08791e−325 m. Corrected contract; runtime precision proof pending. |
| M01 | Major | Canonical roles treated as immutable machine names, potentially depicting translating cylinder in fixed-cylinder pump or wrong moving pivot. | §§2.1,2.5,2.6,4 persistent graph and physical housing roles separated; L1/L4 orientations match; rod-fixed L4 pivots at B; slider-fixed L4 entirely stationary, L1 translates. | Source drawings inspected, independent graph and ground coordinate derivation. Corrected; faculty nomenclature confirmation pending. |
| M02 | Major | Rod angle wrap location stated at π for rotating guide. | §2.7 seam at 0/2π, +π representative and right limit −π, no false discontinuity through π. r=l seam interrupted. | Direct atan2 at q=0, small q, π, 2π−small and 2π; at π angle zero. Corrected. |
| M03 | Major | Matching numerical q across charts compared different configurations; activity could teach wrong invariant. | §§2.8,3,4 rigid transforms and mapped q; A001 four equivalent captures. | 90-digit reference s=.1686140661634507 m; q 60/300/256.77865488096035/60°; direct chart sweep compares 5,811 configurations, max orientation discrepancy 3.997e−15 rad. Corrected. |
| M04 | Major | A002 changed r,l,e together, confounding offset effect; quadratures could be mistaken for extrema. | Keep r=.05,l=.15 fixed; change only e; four centered + four offset captures; exact dead-centre events. | F26/F27 and revisedActivities in JSON: centered stroke .1, offset .10234327919115732 m; offset extrema .09539392014169456/.19773719933285189 m. Corrected. |
| M05 | Major | One image per chart cannot distinguish stationary joint from stationary body or establish motion. | A003 two angles per chart, six captures; body-fixed orientation markers and separate relative/world coordinates. | Direct geometry at 90°/180° verified; L4 turns in rod chart, remains stationary in slider chart. Corrected; learner usability not tested. |
| M06 | Major | Root sign vs signed displacement ambiguous, dead centre vs branch meeting conflated in learner task. | §§2.3,3 clarify projection, both root positions at 180°, regular dead-centre classification and signed stroke P012. | A004 r=.1,l=.06 at π: p=±.06, x=−.04/−.16 m; P012 −.12/−.24, stroke .12. Corrected. |
| M07 | Major | Full regular stroke derivation/negative branch extrema not sufficiently explicit for offset chart. | §2.3 triangle inequality, signed reflection and exact extrema, stable stroke expression. | F03/F24 and grid study; exact stroke .08300035158406048 m; independent angular/length checks. Corrected. |
| M08 | Major | Downstream position interface lacks sufficient origin, sign, branch, derivative convention and domain compatibility. | §2.8 candidate frame-only API, p,h,D, theta3, fixed parameters for derivatives, ownership and local unwrapping, propagate validity. | Compared K02/K06/D01 and M05 scope; downstream exercise lengths exceed teaching bounds. API/domain extension or validated similarity adapter approval BLOCKED; no version freeze. |
| M09 | Major | Prediction hatching/metrics and assessment-linked lab can expose answer before submission; LO1 assessment only one inversion. | §3 P011 tests all four ground IDs; §4 neutral equivalent schematic and conceal answer-bearing views before prediction; assessment links gated where revealing. | Static contract audit against L/U/Q; corrected; actual UI accessibility and scoring untested. |
| M10 | Major | Numeric residual alone does not establish directed branch, pose, or validity. | §2.7 include all length/transverse/ground/orientation checks, exact status and signed projection; certification failures separate from infeasible. | Direct sweep compares anchor, travel, angle and closure; adjacent-boundary reference probes. Corrected specification; implementation/conditioning proof BLOCKED. |
| M11 | Major | No actual user-facing original figures yet; potential ambiguity of same-angle figure, offset root rendering and grounded markers. | §4 figure specification uses mapped A001 angles, owner-only branch queries, marked P members, no renderer solver, text-equivalent and keyboard controls. | Diagram requirements reviewed, not rendered. Phase B and asset rights BLOCKED. |
| M12 | Major | Source exercise geometry or historical answer could be adopted without proof/permissions. | §1/5 retain only engineering facts, independently authored examples; defer quick-return and velocity/acceleration material; private notes stay outside public Git. | Relevant text, diagrams and handwritten answers inspected privately. Rights and source syllabus approval BLOCKED. |
| m01 | Minor | Historical execution assertions and new findings not distinguished. | §5 explicit historical/fresh records and JSON actual data, original discrepancy retained. | Same historical sweep counts reproduced; different fresh maximum position discrepancy disclosed. Corrected. |
| m02 | Minor | Rounded angle text could be copied as exact event; GUI nearest-point behavior unclear for open interval. | §§3–5 certified event ID, exact cursor metadata, disclosed fallback at open endpoint, diagnostic on explicit invalid query. | Adjacent-angle counterexample demonstrates need. Corrected; browser verification pending. |
| m03 | Minor | Ambiguous wrap in orientation plot and exports. | §2.7 seam markers; §4 event ID/representative/enclosure, explicit missing reason and SI units, no invented zero. | Reference seam and coincidence cases. Corrected contract, export round-trip not executed. |
| m04 | Minor | Learning prose uses ambiguous guide/slider roles, compares source numbering as if universal. | §§2–4 persistent roles, simple physical statements, source aliases explicitly illustrative. | Source/topology check and reread. Corrected; independent faculty review pending. |

## Equation and dimension ledger

| SSOT section | Independent derivation/check | Result |
|---|---|---|
| 2.1 | Four planar bodies including ground; 3 free DOF each of three moving bodies, four one-DOF joints remove eight scalar freedoms: 9−8=1 generically. R12 O, R23 A, R34 B, P41 common orientation/normal constraint. | Correct; no guarantee at singular rank or coincident anchors. |
| 2.2 | r,l,e,s,anchors in m, q in rad, D in m², closure normalized by length. Explicit degrees-to-radians and mm-to-m conversion. Zero link length invalid; zero offset/travel distinct; rod + chart only, noncentered alternate ground unsupported. | Correct candidate bounds; downstream domain not yet accepted. |
| 2.3 | Project A onto F+x(1,0). From AB²=(x−r cos q)²+(e−r sin q)²=l², solve x=projection ± sqrt(D), theta3=atan2(h,p). D sign exact, p branch. For regular full cycle l>r+abs(e), both positive x extrema from triangle bounds |OB|=l±r; negative branch by reflecting x and replacing q by π−q. | Nominal and offset values verified. Outer/inner q from collinear vector directions; stable stroke numerator 4lr from difference of squares. |
| 2.4 | Ground O,A; u=(cos q,sin q), Ju perpendicular. A·u=r cos q, A·Ju=−r sin q; B=s u. Pythagoras in rotating basis gives signed s; AB direction in world from B−A. | Same scalar formula in different ground frame; direct comparison 2,324 poses; no assumption of equal phase. |
| 2.5 | Ground A,B, O=r u(q), v=B−O. s²=v·v=l²+r²−2lr cos q. Orientation atan2(v_y,v_x), O→A=q+π. Triangle bounds give s_min=abs(l−r), max=l+r, range=2min(l,r) if regular. Tangent from B to circle O gives sin(max deflection)=r/l for r<l; winding +1 for r>l; r=l gives v=2r sin(q/2)(sin(q/2),−cos(q/2)) for interior q. | Verified ordinary, rotating, oscillating, equality and near-zero cases; seam undefined only at coincidence. Rod opposite directed chart excluded explicitly. |
| 2.6 | Ground B, L1 translates. O=(−s,0), A=O+r u(q), |A|²=l². Expand and solve for s, rod angle atan2(−A_y,−A_x); L1/L4 orientation constant. | Correct signed relative/absolute relation O_x=−s; direct sweep 2,324 poses. |
| 2.7 | Feasibility condition abs(e−r sin q)≤l, min separation max(0,abs(e)−r), max separation abs(e)+r. Solve sin q=(e±l)/r only within [−1,1]; exact sign and symbolic event checks. | Boundary counterexamples reproduced; algorithm is a bounded candidate contract, not implemented or certified across all binary64 inputs. |
| 2.8 | Rigid transform T(P)=R(−ground orientation)(P−ground anchor), with q map from transformed directions; orthogonal rotation preserves lengths and directed P alignment. Derivatives refer to frame-fixed θ, fixed r,l,e,b, local continuous angles. | All mapped sweeps within nominal tolerance. No competing derivative or force model. |

## Problem / fixture ledger

Each P ID retained. Exact values/inputs in reference JSON; conceptual cases checked by graph/geometry, not invented numeric score.

| Problem | Reference or derivation | Result |
|---|---|---|
| P001 | Graph: 4 bodies, 3 R, 1 P, one generic DOF; F01 | Correct |
| P002 | Fixed slider B, translate frame; row P002 | Correct |
| P003 | F01a/b .20/.10, stroke .10 | Correct |
| P004 | F15 sqrt(.1²−.03²)=.09539392014 | Correct |
| P005 | F03a/b, F24 | Correct |
| P006 | F12 .12585568389, stroke .06137028646 | Correct |
| P007 | F18a .14142135624, B=(0,s) | Correct |
| P008 | F13 .07380831520, world B as row | Correct |
| P009 | F09 .15811388301, −18.43494882° | Correct |
| P010 | F16 .10816653826, −13.89788625° | Correct |
| P011 | P011 row plus graph; all four ground choices, same P pair | Expanded to cover LO1 |
| P012 | F17, negative endpoints −.12/−.24, stroke .12 | Expanded to test regular dead centres |
| P013 | F04 negative offset root −.11958260743 | Correct |
| P014 | P014 row, .20 m | Correct |
| P015 | F22 .12440306509 and O_x negative | Correct with housing role clarified |
| P016 | F11 .11661903790, −59.03624347°, rotation | Correct |
| P017 | F05, F06 symbolic tangent x=.08, not rounded q | Corrected event selection |
| P018 | F10 coincident anchors, s=0, angle undefined | Correct |
| P019 | F08 dyadic replacement; F25 historical decimal discrepancy; F28 minimum gap above rod .0008750000000000008 m, F29 exact coincident anchors | Corrected and expanded to assess all three diagnostic classes |
| P020 | F18b .14142135624, O_x negative | Correct |
| P021 | F14 .08485281374 | Correct |

| Fixtures | Disposition |
|---|---|
| F01–F04 | Fresh 90-digit projection checks: both branches, offset, centered, signs and strokes. |
| F05/F06/F07 | No assembly at selected pose, simple event, internal touch. F06 exact symbol with rounded display only; ordinary adjacent q classifications recorded. |
| F08/F25 | Exact dyadic isolated event vs historical decimal-real equality not exact stored binary64. Both preserved as distinct cases. |
| F09–F11 | Oscillating, coincident and rotating rod charts, actual distances and orientations. |
| F12–F18 | Independent geometry and transformed anchor checks. |
| F19 | No assembly any angle; min separation exceeds rod length. |
| F20/F21 | Reviewed invalid schema/domain cases against draft rules; no runtime exists, so rejection tests NOT EXECUTED. |
| F22–F24 | Slider mapping, tangent swing, exact offset extrema; high precision references. |
| F26/F27 | Offset-only contrast; independently calculated quadratures and extrema. |
| F28/F29 | Exact binary64 Fraction predicates: no assembly at any angle and rod coincidence. Added unseen assessment subcases. |
| Edge probes | Exact rational binary64 nextafter at both tangency limits and r=l; high-precision near event and rod near seam; nonzero underflow counterexample. |
| Grid/symmetry/transform | Fresh 2,324 centered symmetry, 1,606 offset reflection and 5,811 transformed poses, separately 5,811 direct-chart comparisons incl angles. Same historical lattice/exclusion, not every continuous input. Grid convergence results retained; sampled extrema never replace analytic stroke. |

Tolerance ledger: length/position 1e−10 m absolute + 1e−8 relative; orientation 1e−10 rad absolute + 1e−8 relative using circular distance; D 1e−12 m² absolute + 1e−8 relative for well-conditioned numeric comparison only; topology, branch and status exact; normalized closure ≤1e−9. Learner ±0.1 mm/±0.1°, not solver tolerance. Fresh transform max closure 3.7007434154171886e−16; fresh position discrepancy 2.914335439641036e−16 m. Independent direct-chart max position 2.9504581591051765e−16 m and circular orientation 3.9968028886505635e−15 rad. These are aggregate maxima on the stated lattice excluding near-tangent D≤1e−14 m², not claims of worst case over the continuous domain. Near-boundary cases evaluated separately with exact fractions and high precision; runtime certified predicate/event solver, interval/query parity, exact-root accuracy and adversarial import validation remain to be independently tested. No runtime PASS or simulated CI result.

## Source dispositions (public-safe)

Owner-supplied original teaching notes were available, including rendered diagrams, text and handwritten solution images; relevant introductory graph, inversion overview, detailed oscillating-cylinder/pump/rotary illustrations, quick-return examples and later handwritten slider-crank velocity/acceleration pages inspected. One later page had text without embedded image; the relevant primary inversion diagrams were rendered. Precise pages, document identity/hash, private locators and any uncleared expressions remain private. No reproduced restricted excerpts, figures or source-derived answers in public Git.

- Reciprocating engine and four inversion drawings: graph and generic inversion idea retained. Numbered inversion list inconsistent with detailed fixed-link/part roles; do not silently equate numbering schemes. Persistent O/A/B and P41 graph retained; L1/L4 physical housing assignment normalized.
- Oscillating cylinder: observed cylinder pivot at fixed rod endpoint, piston-rod as other P member. L4 housing turns with L1, not relative rotation of P pair. Pump: cylinder housing is fixed; piston-rod member moves; do not label a translating mathematical reference axis as a translating physical cylinder.
- Rotary engine: source multi-cylinder illustration and local link numbering differ from canonical notation. Single-cylinder geometric idealization only; no combustion, multi-cylinder or historical replica claims.
- Crank and slotted lever / Whitworth diagrams and adjacent worked examples: genuine quick-return geometry and timing belong to M05; no source ram-stroke result adopted.
- Later handwritten slider-crank velocity/acceleration/Coriolis work: ownership K02/K06/K07/D01 as appropriate; no answer substituted into M04. Some lengths outside current M04 teaching bounds; coordinate/API domain issue explicitly open.
- Source rights, syllabus completeness, faculty nomenclature/approval and cleared original artwork all BLOCKED. Inspection is not a publication licence or approval. No inaccessible source content invented.

## H03 six-section and interaction audit

| Section | Review and disposition |
|---|---|
| Introduction | Retain compressor context and driving question; prerequisite R/P, link/ground, signed axes and geometry refreshers; no claim of syllabus completeness. |
| Concepts | Distinguish link body vs pin, rotation of housing vs relative translation, signed root vs coordinate, regular reversal vs infeasible/tangent/coincident pose. Original diagram requirements preserved; rendered diagrams pending Phase B. |
| Experiment | A001 predicts held member on neutral schematic, captures four same-shape poses, invariant length/relative travel; A002 controlled offset-only experiment with eight captures and exact extrema; A003 six captures across three modes, infer actual change in world anchors/orientation, not just viewing; A004 event, infeasible and two branches plus coincidence diagnostic. Completion requires specified captures and explanation, not visits/animation. Prediction not graded for correctness, independent assessment after submission only. |
| Solve | Preserve worked/practice IDs, signed known/unknown and progressive hints, independent values checked; separate event selection from rounded entry. |
| Assessment | Four LOs mapped to independent items; P011 covers four ground roles; P012 tests dead-centre distinction; P019 physically exact isolated tangent. No grading of diagnostic-only observations, stale or revealed answers. |
| Summary | Retain signed formulas and validity conditions, assumptions and next-topic boundary; no dynamics/3D claims. |

U2/U3/U4/U7/U10 and L1–L4 review: 2D equal aspect and original model-owned anchors sufficient for this planar analytic objective, no separate construction learning objective or score. No proposed genuine 3D; illustrative thickness only. Pending owner acceptance of 2d-only and no graphical construction. Responsive scene/inspector and stacked mobile DOM order, role labels + hatching (not color alone), numeric text equivalent, keyboard exact angle/event/step selection, paused default, reduced motion, explicit invalid recovery, immutable captures, undo/reset, export reasons and unit labels preserved. Do not treat static specification as actual browser/assistive-technology validation. Actual diagram rendering, user testing, contrast, responsive bounds, keyboard and screen-reader behavior, import/export and grading checks are future qualification.

## H04 re-audit and recommendation

Re-read the changed scientific, activity, output/GUI and verification sections; corrected remaining relative-rotation wording and full-regular vs all-angle-at-equality distinction, event/figure consistency, explicit offset extrema, historical/fresh evidence and new fixture mappings. Preserve original revision and evidence by baseline and content branch. These three topic files are the only authorized deliverables; commit identities belong in Git, not self-referential document text. No master or cross-topic contract approval asserted.

Recommendation: submit this hardened draft for owner and independent faculty/scientific review, **not unconditional academic approval**. Numerical nominal/reference checks and discrete boundary counterexamples support the corrected geometry. Remaining blocking decisions: owner approval of exact binary64/symbolic-event semantics, certified outward bounds and fail-closed algorithm with independent tests on continuous inputs, downstream domain/interface compatibility (including larger source dimensions), prerequisite sequence, source rights and nomenclature/syllabus, 2D/no construction scope, cleared original assets, independent faculty acceptance. GUI/runtime, browser/device, performance/security, exports and release gates unexecuted. No exhaustive proof over every representable input claimed; no independent faculty sign-off, API freeze, production qualification, T2 or Phase B authorization. Stop at H04.
