# M02 H02–H04 independent technical review ledger (non-normative)

Date: 4 December 2026. Exact review baseline 3c67de91bd9eb09f6242739a9092494cd6e3c6d4; original topic blob 0d9064354d5d8e17af7baf47869be71d1993f6ce; Master v0.9 blob d572d394dee2c0eaab2458b838c41de24042039f. Branch harden/m02, original content/m02 retained. Reviewer: AI-assisted independent calculation and editorial audit, **not** the independent faculty reviewer. Scope limited to academic hardening; no Phase B or T2.

## Read set and method

Read complete AGENTS.md, Master SSOT.md (319 lines in chunks), TOPICS.md, TOPIC_TEMPLATE.md, PARALLEL_AUTHORING.md, MECHANISMS_REVIEW.md, the full M02 SSOT including central appendage, M01 SSOT and the relevant M03 scope/dependency/scientific contract; operational status, repository map and local-development requirements inspected for gates. M01 owns local spatial joint freedom and pose, M02 owns nominal planar topology, M03 owns actual four-bar geometry and input feasibility. No runtime dependency or API freeze. Source original reopened from available private DOCX, not previous report. Current baseline tree and workflow triggers inspected; full repository/all-ref rights and secret scan remains blocked. Only original content and public-safe general source dispositions in this commit.

## H02 equations and scientific verification

| Ref | Independent derivation / verification | Result |
|---|---|---|
| E01 | Free body q=(x,y,theta), 3 independent planar coordinates; one fixed body removes three, leaving 3(n−1); units m,m,rad, count dimensionless. | PASS; distinguish M01 spatial six |
| E02 | R: two center equality components; P: one orientation and one transverse displacement equality; H: regular scalar maintained gap, no tangential rolling equality; pair freedoms 1,1,2. | PASS with H scope correction |
| E03 | k joint centers: independent differences along a tree with k−1 edges; exact equality rank k−1 for one scalar and twice that for plane; nine anchors k=2,3,4 checked; distinction from link valence. | PASS |
| E04 | Subtract Cnom=2j1+j2 from 3(n−1); nominal signed difference; set Mnom=1,j2=0 gives 3n−2j1−4=0. Rank can be smaller; nominal negative not physical mobility. | PASS |
| E05 | dI=3(n−1)−rank(J); constant rank in ambient neighborhood, not merely on solution set; singular tangent not necessarily realizable finite motion. | PASS corrected theorem condition |
| E06 | Compatible guides J rows [0,1,0],[0,0,1] twice; rank2; null [1,0,0]; family q=(x,0,0), residual zero. | PASS F07 |
| E07 | Incompatible RHS offsets differ by 1/100 m; coefficient rank2 vs augmented rank3. No solution and actual DOF undefined. | PASS F15 |
| E08 | Triangle closure velocity rows derived independently with +x right,+y up, CCW positive; reduced determinant −dY. F05 d=2,Y=1 rank6; F14 d=2,Y=0 rank5; F23 d=3,Y=0 rank5; exact null residuals. | PASS |
| E09 | Circle subtraction x=(d²+rA²−rB²)/(2d), y²=rA²−x²; F05 x=1,y²=1, two isolated poses; F14/F23 x=1,y²=0, one pose each. Squared-length residuals exactly zero. | PASS |
| E10 | Graph components by independent set merging; lower/higher pair counts by consecutive-member equalities, compare star counts, reverse order and ground-preserving relabel. | PASS 23 cases |
| E11 | Static finite catalog; no sampling, interpolation, time integration, numerical branch event, convergence, forces, energy or collision. Zero tolerance only for exact discrete/rational curated evidence; no arbitrary numerical rank solver. | NA for sweep/convergence; bounded exact domain |
| E12 | Structural adversarial inputs independently checked, with separate exact enum/metadata admission specified. | PASS for 20 structural reference cases; runtime schema/adversarial replay BLOCKED |

Initial execution: 232 assertions including evidence consistency checks in isolated JavaScript V8 with exact integer counts and BigInt fraction-free elimination. No failed assertions in completed run. Inputs, computed outputs, comparison fields, matrices, null vectors, residuals, tolerances, component/pair inventories, invariance checks and boundary cases are in reference-verification.json. Unsupported F12/F20: arithmetic difference independently computable but deliberately omitted as supported assembly mobility. F15: formal difference diagnostic only. F11 frame-only. F05/F07/F14/F23 actual local mobility conclusions only for their exact ideal constraints.

### All 23 fixture results
| ID | n | physical | j1 | j2 | nominal result | status |
|---|---:|---:|---:|---:|---:|---|
| M02-F01 | 4 | 4 | 4 | 0 | 1 | valid |
| M02-F02 | 5 | 5 | 5 | 0 | 2 | valid |
| M02-F03 | 4 | 3 | 4 | 0 | 1 | valid |
| M02-F04 | 4 | 4 | 4 | 0 | 1 | valid |
| M02-F05 | 3 | 3 | 3 | 0 | 0 | valid |
| M02-F06 | 2 | 1 | 0 | 1 | 2 | valid |
| M02-F07 | 2 | 2 | 2 | 0 | -1 | valid |
| M02-F08 | 3 | 2 | 2 | 0 | 2 | valid |
| M02-F09 | 6 | 6 | 7 | 0 | 1 | valid |
| M02-F10 | 4 | 1 | 3 | 0 | 3 | valid |
| M02-F11 | 1 | 0 | 0 | 0 | 0 | valid |
| M02-F12 | 3 | 1 | 1 | 0 | omitted | unsupported |
| M02-F13 | 3 | 3 | 2 | 1 | 1 | valid |
| M02-F14 | 3 | 3 | 3 | 0 | 0 | valid |
| M02-F15 | 2 | 2 | 2 | 0 | -1 (diagnostic) | infeasible |
| M02-F16 | 3 | 3 | 2 | 1 | 1 | valid |
| M02-F17 | 4 | 3 | 3 | 0 | 3 | valid |
| M02-F18 | 4 | 2 | 3 | 0 | 3 | valid |
| M02-F19 | 3 | 3 | 2 | 1 | 1 | valid |
| M02-F20 | 4 | 2 | 2 | 0 | omitted | unsupported |
| M02-F21 | 5 | 4 | 4 | 0 | 4 | valid |
| M02-F22 | 5 | 2 | 4 | 0 | 4 | valid |
| M02-F23 | 3 | 3 | 3 | 0 | 0 | valid |

### All 16 worked/practice/assessment answers
| Problem | Fixture | Independently computed key and reasoning disposition |
|---|---|---|
| M02-P001 | M02-F01 | n=4; j1=4; j2=0; nominalMobility=1; PASS for numerical/diagnostic answer |
| M02-P002 | M02-F03 | n=4; physicalJoints=3; j1=4; j2=0; nominalMobility=1; PASS for numerical/diagnostic answer |
| M02-P003 | M02-F06 | n=2; j1=0; j2=1; nominalMobility=2; PASS for numerical/diagnostic answer |
| M02-P004 | M02-F07 | n=2; j1=2; j2=0; nominalMobility=-1; finiteLocalDOF=1; PASS for numerical/diagnostic answer |
| M02-P005 | M02-F21 | n=5; physicalJoints=4; j1=4; j2=0; nominalMobility=4; PASS for numerical/diagnostic answer |
| M02-P006 | M02-F22 | n=5; physicalJoints=2; j1=4; j2=0; nominalMobility=4; PASS for numerical/diagnostic answer |
| M02-P007 | M02-F16 | n=3; j1=2; j2=1; nominalMobility=1; PASS for numerical/diagnostic answer |
| M02-P008 | M02-F23 | n=3; j1=3; j2=0; nominalMobility=0; instantaneousDOF=1; finiteLocalDOF=0; PASS for numerical/diagnostic answer |
| M02-P009 | M02-F08 | n=3; physicalJoints=2; reachableBodies=[0,1,2]; PASS for numerical/diagnostic answer |
| M02-P010 | M02-F09 | n=6; physicalJoints=6; j1=7; j2=0; nominalMobility=1; PASS for numerical/diagnostic answer |
| M02-P011 | M02-F13 | n=3; j1=2; j2=1; nominalMobility=1; PASS for numerical/diagnostic answer |
| M02-P012 | M02-F12 | components=[[0,1],[2]]; nominalMobility=null; PASS for numerical/diagnostic answer |
| M02-P013 | M02-F17 | n=4; physicalJoints=3; reachableBodies=[0,1,2,3]; PASS for numerical/diagnostic answer |
| M02-P014 | M02-F18 | n=4; physicalJoints=2; j1=3; j2=0; nominalMobility=3; PASS for numerical/diagnostic answer |
| M02-P015 | M02-F19 | n=3; j1=2; j2=1; nominalMobility=1; PASS for numerical/diagnostic answer |
| M02-P016 | M02-F20 | components=[[0,1],[2,3]]; nominalMobility=null; PASS for numerical/diagnostic answer |
P001 one local coordinate only if feasible/independent, not arbitrary input; P002 one pin expands to two pairs, triangle may be fixed while arm pivots; P003 maintained contact permits slide/spin; P004 redundant guides retain translation; P005 open mixed chain valid; P006 common pin plus distal joint; P007 maintained contact not rolling constraint; P008 externally tangent unequal circles isolated. P009/P013 open chain, ground counts once; P010/P014 shared pin expansion and independent equivalent count; P011/P015 one maintained normal restriction, P/H distinct; P012/P016 independently require the grounded reachability set and all four exception reasons: disconnection, redundancy/negative nominal count, incompatible offsets and singular finite motion. Exact offset contradictions independently computed; no invalid-run grade. All 16 IDs preserved. Numerical comparison exact; qualitative reasoning checked by hand, not automated grading.

### Activities and pedagogy
| Objective | A / worked / practice / primary / reserve | Review result |
|---|---|---|
| LO1 | A001 / P001 / P005 / P009 / P013 | Select frame and all separate rigid groups; compare four/five link loops, count before reveal; transfer to serial chain. Added link-valence scaffold. |
| LO2 | A002 / P002 / P006 / P010 / P014 | Learner constructs common-pin star with choice of anchor; equivalent count model canonical; exact membership scoring, no pixel dependence. |
| LO3 | A003 / P003 / P007 / P011 / P015 | Predict then observe mixed R/P/H ledger; maintain normal contact; correct observation separate from ungraded prediction. |
| LO4 | A004 / P004 / P008 / P012 / P016 | Compare redundant, regular and singular exact cases; incompatible diagnostic separate; independently assess disconnected and exceptional reasoning. |

Introduction application/question and refresher checked; Concepts progression from bodies to pairs to counts to limits; Experiment static task-specific controls/captures and explanations; Solve progressive hints, exact cases and correct keys; Assessment primary/reserve independence and accessible answers; Summary compact formula/conditions and M03 progression. Original figures are specifications only; no claim of rendered assets or browser behavior. D05 secondary incidence view plus specified mechanical diagrams; schematic versus metric distinctions, labels, keyboard list, contrast, focus, zoom and responsive layout are normative future acceptance. 2d-only justified; genuine WebGL not required for counting. No L3 graphical construction objective; pair selection is topology reasoning, not geometric scoring. 50-minute estimate pending pilot; advanced rank proof optional. All routes freely navigable; answer masking is within a case, not a forced course sequence. Self-study only.

## H03–H04 findings and surgical disposition

Severity critical = could give an incorrect scientific/assessment conclusion or bypass gate; major = important incomplete/contradictory contract; minor = clarity/metadata issue. Closed means specification correction, not executed application test.
| ID | Severity | Original defect | Exact correction in sole SSOT | Verification/disposition |
|---|---|---|---|---|
| H02-01 | Major | Constant rank only “in neighborhood of solution set” ambiguous; could infer dimension from singular singleton | §2.1 ambient open-neighborhood regularity; distinguish differential rank from finite dimension | Exact F14/F23 rank/closure PASS |
| H02-02 | Major | H collides with M01 helical H; contact class overstated global motions | §§1,2.1,3 maintained regular gap equality and local token/full label; no no-slip | Derivation and F06/F13/F16/F19 PASS |
| H02-03 | Major | Algorithm returned disconnected before computing documented j1/j2 inventory; undefined fields ambiguous | §2.3 inventory first, components sorted, diagnostic-only fields, Mnom omitted; F15 formal result diagnostic only | F12/F20/F15 reference PASS |
| H02-04 | Major | Rank evidence incomplete explicit matrix, F05 finite branch proof absent in SSOT | §2.4 full rows, determinant, circle proof, exact null residuals and incompatible rank | Four matrices and three closures PASS |
| H02-05 | Minor | “Two explicitly geometric examples” inaccurate; triangle equal sides could imply all three | §2.2 five named geometric exceptions; moving sides explicit, F19 contact normal defined | Figure/input consistency static review |
| H02-06 | Major | Structural limits vs canonical admission, disconnected graph work cap and membership ambiguity | §2.3 strict metadata/enum, bounded bipartite traversal, sorted pairs, repeated locations retained; exact int bounds | 20 structural adversarial checks PASS; production schema BLOCKED |
| H02-07 | Major | Source generalized locked/zero/negative and any input; link/joint valence confused | §§1–3 re-author conditional claims, one-joint bodies valid, binary/ternary/quaternary definitions; keep original examples private | Source reinspection and count arithmetic PASS; rights BLOCKED |
| H03-01 | Critical | Primary/reserve LO4 only tested disconnected and negative, not singular/incompatible reasoning | P012/P016 extended with separate unseen verbal transfer and reason selections; both primary and reserve cover all four concepts; no grade from invalid run | All 16 keys reviewed; conceptual content static PASS |
| H03-02 | Critical | Practice/assessment answers could leak through direct case URLs, compare, history, export, import, aria and notebook; reserve reveal not fully tracked | §§3–4 explicit case exposure state across all paths, assisted records and no forced navigation; preserve progress; disclose self-study limitation | Specification corrected; browser/evidence tests BLOCKED |
| H03-03 | Major | A002 required chosen anchor/pairs without learner control or scoring; canonical expansion mismatch | §§3–4 learner anchor/member pair checkboxes, exact star membership; canonical model star independent | Nine anchor matrices PASS; GUI BLOCKED |
| H03-04 | Major | Guided prediction vs correct observation, reset/activity initial states and F15 capture unclear | §§3–4 explicit per-case sequence, separate corrected response, task preset restrictions, mode reset/undo, diagnostic acknowledgement | Four activity ledger checks PASS; runtime BLOCKED |
| H03-05 | Major | Bipartite count-only diagram could give totals and weak transfer; F15 could show nonexistent assembly | §2.2 mechanical schematics all 23, nonsequential labels, same accessible givens; F15 separate constraint lines; no answer-bearing alt/labels | Diagram specification reviewed; actual assets/browser BLOCKED |
| H03-06 | Major | Reason scoring underspecified, integer parser unbounded, diagnostic reason grading inconsistent with master S3 | §§3–4 finite reason meanings, safe signed integer grammar, conceptual fixed-item attempt separate from invalid model | Static contract review; runtime grading/import BLOCKED |
| H03-07 | Minor | Internal figure IDs and draft terminology in learner prose, limited weak-learner singular explanation | §§3 learner phrasing, taut-rods intuition, link/joint distinction and summary self-check | Editorial review PASS |
| H04-01 | Major | Historical reference claims could be mistaken for fresh H02 or faculty approval | §§5–6 label historical evidence, link fresh non-executable evidence, candidate model/content versions, explicit blockers | Verified reference ledger; no approval |
| H04-02 | Major | CSV lacked case identity and actual applicability, invalid diagnostic imports unclear | §4 explicit case/count columns, empty unavailable actual quantities + reason, diagnostic attempt vs valid run validation | Specification corrected, export/runtime BLOCKED |
| H04-03 | Minor | Version provenance and owner boundary unclear | header §§1,2,6 retain master/baseline, candidate version bump, no API freeze, no predecessor bypass | Source/master identity checked |

## Fresh source intake (public-safe disposition)

The supplied original DOCX was opened, its bytes hashed privately, the full initial definitions through mobility and the relevant review questions/key text read, and all ten relevant embedded images examined visually. Initial range has no separate Word tables; printed equations and the hand-drawn compound mechanism were inspected. Six source examples: simple four-link, five-link, fork/slot and spring mechanism, ordinary six-link, compound six-link and compound eleven-link. Recounted joint locations, ternary equivalences, sliders/contact assumptions and recomputed signed nominal arithmetic; six arithmetic results match printed counts conditional on stated idealizations. No source diagram is an authoritative runtime fixture. Source question relation involving only counts of pairs/links is not a universal mobility law; generalize only under stated planar independent constraint assumptions. One-DOF specialization corrected; arbitrary input inference, unconditional statics conclusion, one-joint link exclusion and closed-loop-only chain definition rejected; higher-pair contact/no-slip classification clarified. Full original notes, exact locators, hash, answer details and extracted images stay private. Source rights and independent reviewer disposition remain BLOCKED. No source originals, private locators or screenshot added.

## Remaining gates and recommendation

Recommend **conditional academic scope review**, not unconditional academic approval: exact nominal arithmetic and named analytic cases independently verified; major specification defects addressed; owner and independent faculty/science reviewer must accept revised scope, exceptional proofs, full figure/content and reserve equivalence, rights/license and official syllabus, 2d-only and duration/weak-learner pilot. M01 F05/Q4, shared S2/S3/E1/E2, visual freeze, platform contracts, reference devices, browser/manual accessibility, actual security/host and full historical rights/secret scan, runtime implementation and cumulative qualification, deployment/rollback remain BLOCKED. No approved API or Phase B/T2 authorization. No runtime files, test executables, shared/master changes, merge or Actions dispatch. Stop for review.

## Post-commit readback re-audit (H04 closure increment)

Parent 922a53a5cd452c797e1e81b412e184912a24d7c7; all three files fetched and JSON parsed from the actual commit. No stable fixture/problem/activity ID changed. Readback exposed these additional specification weaknesses, corrected in 0.4.1:

| ID | Severity | Defect and exact surgical repair | Verification |
|---|---|---|---|
| H04-04 | Major | P012/P016 used explicit detached-body wording and unequal exceptional concept coverage; primary/reserve now require independent reachable sets, both four reason groups, novel verbal contradictions and neutral labels. P009/P010/P013/P014 prompts ask learners to inspect actual schematic rather than state counts. | 16 problem IDs retained; 2 exact offset contradictions PASS, manual equivalence reviewed; human faculty review BLOCKED. |
| H04-05 | Critical | Earlier exposure exception for already-correct question could permit later attempts to be counted independent; now exposure always sticky and first correct attempt recorded before reveal, historical independent attempt distinct from later assisted retries; wrong feedback not answer. | Static review, future browser and storage qualification BLOCKED. |
| H04-06 | Major | Detached schematic F12 wording could add body to wrong base; exact grounded R01 and separate body now stated, F20 separately defined; primary schematic mandatory, D05 aid; required scored fields/reasons and A001 exact sets defined. | Incidence and assessment inventory rechecked. |
| H04-07 | Major | Offline structural checks did not exercise snapshot shape and bounded answer grammar; reference-validation inputs and actual results now in JSON, independently executed, not runtime. Actual F07 guide residuals recomputed from Jq rather than only algebraically stated. | 44 snapshot checks, 26 grammar cases, 3 actual matrix-vector guide residual checks, 2 exact contradictory-offset comparisons, 8 reason-map assertions and 3 inventory assertions PASS. |

Supplemental run: 86 assertions PASS, zero failures; combined public reference execution 318 assertions PASS (initial 232 + supplemental 86); six separately executed private Python source count/connectivity assertions are not included in that total. All source-specific original incidences and locators remain private. Numerical fixture answers unchanged; score contract clarified. No claims of runtime, browser, faculty or production verification. Complete all owner/faculty/rights and predecessor gates before Phase B/T2 as applicable.

## Final independent re-forensic audit — revision 0.4.2

Exact re-audit parent 3d32cd469319751fc7849fb19ffaf2a8fbd4d9f0; complete sole SSOT, actual numerical JSON and review ledger reopened; relevant Master v0.9, upstream/downstream and parallel authoring contracts rechecked. Previous results are historical, not the oracle. Original DOCX reopened, hash matched, ten relevant illustrations and initial mobility text/OOXML math and question key reviewed; six source cases independently recalculated; one source ground-label error corrected in separate private record. No restricted original or private locator committed.

| Finding | Severity | Original defect | Surgical repair | Verification / limitation |
|---|---|---|---|---|
| RF01 | Major | Earlier private source ground label incorrect; source cam without spring key ambiguous. | §1 correction/disposition; separate private source record, no original data in Git. | Six independent source arithmetic/connectivity checks passed; rights blocked. |
| RF02 | Major | Common pin 'not one' wrong for k=2; P offset, regularity and tangent meaning insufficiently precise. | §2.1 correct k=2, fixed normal offset, full-row-rank condition, differential redundancy. | Exact pair/star ranks, Jacobian minors and closure verified. |
| RF03 | Major | F11 class and omitted actual values ambiguous; guide origin unclear. | §2.1/2.3 origin, frame-only, applicability and null evidence sentinel vs omitted runtime field. | 23 inventories/statuses verified, no runtime. |
| RF04 | Major | Slider D01 implied extra fixed pivot, guide scale inconsistent, F13 rigid attachment ambiguous, F16 could imply tangency; diagram assets not present. | §2.2 precise topology/metric distinctions and regular illustrative poses. | Static figure review only; actual assets blocked. |
| RF05 | Major | Prior problem keys omitted actual ground/joint selections, common pin count and reachability; reason checks only presence, LO3 independence interpretation missing. | §3 exact practice/assessment fields, LO3 reason, all selection sets and natural language reasons. | 16 field comparisons; offline missing/wrong/extra field acceptance predicates; reason propositions manual. |
| RF06 | Major | A001 multi-selection absent, A002/A004 prior evidence lacked requested fields, irrelevant selections imposed. | §3/4 explicit controls/fields, all three A004 triples and F15 acknowledgement. | Ten activity reference cases and nine anchor variants; actual UI blocked. |
| RF07 | Critical | Incorrect Check could expose disconnection; reserve gating conflicted with study links; Explore masking, persistence/restore/import ambiguous. | §3/4 correct/reveal only, exposure ordering, reserve direct study consumes opportunity, in-memory fallback and explicit deletion, imported history not local independent credit. | Static review; runtime/browser/storage blocked. |
| RF08 | Major | Prior n-nonfinite input was null, not nonfinite; no actual NaN/sparse/non-JSON checks. | §5 correct scope; actual nonfinite/undefined/sparse/Date/function tests in independent predicate. | 20 structural + 44 snapshot replays, 8 new structural + 7 new snapshot, parser replay/new. |
| RF09 | Major | Missing lower/higher-pair explanation, motor/DOF distinction, explicit progressive hints and LO3 condition. | §3 original faculty-style prose, hints and conditional interpretations. | Six sections/4 LOs manually reviewed; faculty/student pilot blocked. |
| RF10 | Minor | Singular first-order obstruction not explicit; exact tolerance applies only curated cases. | §2.4 second-order contradiction plus exact circle proof, no acceleration solver. | Two exact acceleration incompatibilities and all circle roots checked. |
| RF11 | Major | Diagnostic evidence, import trust, protected export and frame-only reason incomplete; browser 'after attempt' conflicted. | §4/5 separate actions, regraded history, exposure-aware export, correct check/reveal only. | Master S2/S3/E1/E2 static reconciliation, actual export blocked. |

### Fresh reference execution

892 fresh assertions passed, zero failed. Not additive independent coverage to historical 318. All reference inputs/outputs and comparison groups appended in JSON finalReaudit (evidence commit 75c3c0c5506d076cf3bb2a012c1452b482d81187). Exact discrete/rational tolerances zero, not a general floating-point claim. Source six separate Python checks, not in public assertion count.

| Category | Assertions |
|---|---:|
| inventory | 5 |
| fixture-input | 23 |
| fixture-table | 23 |
| fixture-field | 391 |
| fixture-status | 23 |
| fixture-invariance | 23 |
| jacobian | 23 |
| closure | 20 |
| historical-problem | 32 |
| historical-activity | 8 |
| pair-rank | 3 |
| star-subsets | 9 |
| star-rank | 9 |
| snapshot-replay | 44 |
| structural-replay | 20 |
| non-json-structural | 8 |
| non-json-snapshot | 7 |
| grammar-replay | 26 |
| grammar-new | 9 |
| final-problem-field | 16 |
| response-contract | 158 |
| final-activity | 10 |
| verbal-offset | 2 |

All 23 incidence rows and fixture expected values unchanged; every recorded inventory field compared. F05/F07/F14/F23 determinant-minor rank, F15 augmented inconsistency, closure and guide family evaluated. F14/F23 nonzero second-order contradictions corroborate finite isolation. Four worked examples unscored, four practice and eight assessment explicit response fields, ten activity records verified including mobility triples. All nine common-pin anchors and every possible edge subset enumerated (284 subsets). Qualitative reason propositions manually verified, reference predicates not actual grading. Actual malformed inputs separately exercised. All six learning sections, four LO mappings, diagram specifications, static 2D policy, S1–S5/E1/E2 and ownership/Q4 reviewed. No graphical assets or browser work performed. Post-edit checks: unchanged case definitions PASS; unchanged fixture table PASS; problem IDs PASS; activity IDs PASS; six section headings PASS; history retained PASS.

Recommendation: conditional owner and independent faculty/science academic scope review, retain finite static 2D model. Rights/licensing, syllabus, owner/faculty approval, U7 final policy, duration/pilot, M01 Q4, shared foundations, visual freeze, actual figures, browser/accessibility, evidence/export, real devices, security/performance and full all-ref historical scan remain blocked. No Phase B, T2, deployment, merge or production certification.

### Final committed readback closure — 0.4.3

Readback parent 7b025e91c393cb4c1d4926a13ef7b8a9c06dc113 revealed one further major guided-prediction defect (RF12): outcome-bearing F14/F15 names or diagnostics could precede prediction, and A003/A004 reason requirements were insufficiently case-specific. §3 now uses neutral guided names, defers status/tangent output, distinguishes immediate unprotected Explore, specifies per-case reason fields and preserves original A002 selections separately from corrections. P001 requests nominal count/local configuration coordinates instead of implying any actuator is suitable. All case/fixture rows unchanged. Four independently evaluated differential redundancy equalities, four activity case-list checks and two inventory comparisons are appended as closureReadback in JSON (10 assertions passed, no failures). Earlier 892 records preserved; no actual GUI/storage qualification. Response predicate mutation definitions recorded for reproducibility. Decisions remain candidate teaching/assessment policy, not owner or faculty approval.
