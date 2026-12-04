# M06 — Phase B editorial review

**Status: PROVISIONAL — academic drafts for owner and independent faculty review only.** H05 exact baseline `990e1d6c77bb13fad9a23e84ea3e15548ebe7bbe`; SSOT source blob `860a9eb9b9c0601dc3b04d9a2d3f3b1b6240f8c4`. Model versions, domains, assessment rules and scope remain candidates. No T1 approval or runtime authorization.

## B01 and B04: academic content and readback

Six canonical sections in order; 4 objectives, 4 investigations, 10 original problem IDs. Three worked examples and three independent practice questions progress from coordinate projection through time derivatives to relative sliding and orbital motion. Four unseen assessment questions cover every objective. All givens, SI conversions, signs, formulas and answers reviewed against the H05 candidate and reference ledger. The manuscript is editorially segmented; a renderer must not present the entire file as a single lesson. No actual hint/answer concealment or assessment implementation tested.

| Objective | Activity | Worked/practice | Unseen assessment | Captures |
|---|---|---|---|---:|
| LO1 chain, joint and ground | A001 | — (conceptual topology) | P007 | 6 |
| LO2 trammel path and signed phase | A002 | P001/P002 | P008 | 5 |
| LO3 yoke motion and derivatives | A003 | P003/P004 | P009 | 4 |
| LO4 coupling, relative slots and orbit | A004 | P005/P006 | P010 | 6 |

Correction ledger: separated body-angle and path-phase explanations; distinguished trammel semi-axes from major/minor labels; retained both segment limits and invalid short-bar condition. Explained yoke reversal versus standstill, signed acceleration, equal half-cycle times and no inverse-displacement uniqueness claim. Oldham: projection derivation from two directed perpendicular lines, separate opposite faces, separate shaft/body marks and centre path, radius e/2 and doubled phase; clarified zero-offset orbital inapplicability and standstill ratio/period inapplicability. Negative-rate pose order not described as increasing-time history. Replaced misleading practice heading "instantaneous centre" with disc-centre coincidence, clarified SI wording and shared scoring-rule reference. Added unclassified chain sketch to A001. The three Oldham problem diagrams now describe the given reference pose without announcing the equal-angle answer. All question diagrams depict reference poses rather than computed target answers; advanced proof and answer figures separated. Retained finite, unit-aware component tolerances and sign rule; 0° and 360° distinct captures. Prediction ungraded; diagnostics not valid observations; assisted answers cannot regain independent mastery. No new generated variant, graded graphical construction or general kinematics solver introduced.

## B03: reference data and executed checks

Source evidence: unchanged `draft/reference-verification.json` blob `038232664c123b47a3858f824072e439ab015ebd` and `draft/review-ledger.md` blob `09afc5bd5140cada449e7341e3232b91ffb923d3`. Current pure-data extraction links every retained case/capture/zero record to its source JSON pointer. Preserve 22 groups (T1–T8/Y1–Y7/O1–O7), 35 configurations, 21 prescribed captures, six extra zero-state cases, 46 domain predicate records, 219 frame-transform records, 18 refinement records, all ten answer records and supplementary answers. Historical configurations and earlier counts remain historical, not new tests.

Fresh analytic coordinate/harmonic readback against the independent retained oriented-vector/differentiated reference rows: **1,758 comparisons, zero failures**. Maximum position/velocity/acceleration absolute differences respectively 2.7755575615628914e−17 m, 7.979727989493313e−17 m/s and 1.7763568394002505e−15 m/s². Supplementary 25 shaft-offset checks from independent A,B anchors: zero failures, max error 0 m. Explicit output offset added without altering any prior numerical key. Preserve scientific tolerances, learner tolerances, exact category/validity status, quantity-null reasons and endpoint semantics. Retained domain and refinement records are not newly executed runtime tests. Numerical method is reference arithmetic only; no production solver, executable repository tests, schema or runtime qualification.

## B02: original figures and actual visual checks

22/22 locally created static SVGs parsed as XML, screened for forbidden executable/raster/external content, rendered with CairoSVG at 980 px and visually inspected in contact sheets. Revised overlapping labels in trammel comparison, axis/plot spacing, persistent pair IDs and bearings, opposite-face clarification, directed marks and coincident projection labels; rerendered revised files and inspected all four revised contact sheets plus final three individual problem diagrams after their neutral-caption correction. All 22 Git blob SHA-1 values in commit `a22646414c1837bf5771c03f51a9f7852cd3fa62` matched exact final locally inspected bytes. Static figure labels and titles/descriptions checked; centre/constraint geometry and plot traces from topic equations, relative dimensions equal-aspect where designated, outlines/tongues/axial spacing schematic; distinct colours plus text/line conventions. No claim of actual browser accessibility, responsive layout or measured learner outcomes. No graded graphical construction objective is specified.

| Asset | Git blob SHA-1 |
|---|---|
| chain.svg | `e51132adefd0de7cae1af1c5a397492d70fd91e4` |
| oldham-faces.svg | `e352580184cd4c4cd01510124268e8842eea0667` |
| oldham-orbit.svg | `26101d6927256600e765f0938a8ec13915e8d3d0` |
| oldham-seam.svg | `5eb99226f2afb4e76ead6295a36a86b4207b941f` |
| oldham-zero.svg | `dfa6ae2e9baeb26fa19bdf952434d6715d57646d` |
| oldham.svg | `e0981306e664e5e4576a8fb06719be89106916ec` |
| p001-trammel.svg | `d4d3756328a13802b03944eedc2989cfe4491ed6` |
| p002-trammel.svg | `12ec5e7829392fef1b30afe7585d5a232048aa4c` |
| p003-yoke.svg | `d7de8580f5efd0562b57777c96bb22d7d028777d` |
| p004-yoke.svg | `681add9c750774a0438ea9b19487964efd0d7b4e` |
| p005-oldham.svg | `d2a89638ba69b3ec052937961e5960ec0dceb988` |
| p006-oldham.svg | `bd98c70a76e690700671455589445a39d81baff4` |
| p007-chain.svg | `fa050b16958551cc954213035181d5dd268877a8` |
| p008-trammel.svg | `8a797f7eb912f51eed164bab30d5014e0843597b` |
| p009-yoke.svg | `6b94186b3be3d8bcd9686d24e96f69107ad0f156` |
| p010-oldham.svg | `d3778b03f8e9a5dbb87dd152a078824b46db929f` |
| topology.svg | `8882e7541d152db2a5b0bfdc69a025c62999856a` |
| trammel-limits.svg | `343c6b14fedf171db685b60b35a01610fd94e2cb` |
| trammel.svg | `97989de038e5bb555289685c2d5b2cf51751bcd3` |
| yoke-curves.svg | `940c4c03b4afc119076040f570a7120bf5b2cf7d` |
| yoke-radius.svg | `b1f4523239f9e1a62ae068609015278e589fb1bb` |
| yoke.svg | `63d854c6b027b4879e98da02b797c135cd7c2a05` |

## Source and governance

The private notes DOCX was reopened and its XML/media inventory checked: 3,163 paragraphs, 16 tables, 342 media entries. Reviewed relevant accessible text and the introductory source screenshot ending at the double-slider heading; the previous H05 ledger's introductory-image decoding and historical source observations are preserved, not represented as a fresh exhaustive image review. M06 text-derived source coverage remains partial; independent examples replace missing content. The external Oldham statement giving orbit radius equal to shaft separation is not adopted: the intersection derivation gives e/2. Reopened E01; no complete textbook-conversion claim, external figures or source reproductions committed; E02/E03 unavailable for a fresh complete comparison. Rights of original notes and all publication decisions still pending. No copied private source material enters Git.

Governing H05 decision register, topic specification and topic evidence reviewed at exact baseline. Applicable master learning/contract clauses, AGENTS, catalogue, template and protocol inspected; relevant M01/M02/K07 and operational specification material consulted. Exhaustive fresh line-by-line review of all upstream/downstream specification documents is not established; prerequisite/owner compatibility remains for named review. Formal blockers: D1 syllabus; D2 source/rights and source-gap/correction acceptance; D3 2d-only policy, weak-learner pilot and actual accessibility; D4 proposed model IDs/versions/numerical policy and owner edges; D5 named owner and independent faculty/science signoff; D6 formal Phase B scope acceptance and coordinator integration; M01 F05 and Q3/Q4 sequencing. No runtime, app integration, executable tests, dispatch, deployment or merge authorized. Provisional academic delivery only.

## Readback scope

Manuscript sections and problem/activity identities read back from committed source, then surgical corrections recorded above. All 22 unique relative image links resolve to exact committed artwork. 35 cases and 22 groups, 21 capture records and 10 problem mappings confirmed from parsed committed fixture JSON. Final commit identity and branch-only scope are verified externally by Git history, not a self-referential hash here.
