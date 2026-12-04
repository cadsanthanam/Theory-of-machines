# M04 — Provisional Phase B content review

Date: 2026-12-04
Content version: 0.1.0-editorial-draft
Baseline: 990e1d6c77bb13fad9a23e84ea3e15548ebe7bbe (review/mechanisms-h05)
Working branch: authoring/m04
Disposition: B01–B04 editorial deliverables prepared for review, **not** formal Phase B acceptance or production authority.

## Authority, source and boundaries

The master v0.9, topic template, catalogue, parallel-authoring rules, H05 register, M04 SSOT, H02–H04 ledger and reference data were consulted at the committed baseline. Relevant M01/M02/M05/K02/K06/D01 contracts were consulted for prerequisite and downstream boundaries. H05's conditional recommendation does not constitute named owner or independent faculty acceptance. All outstanding H05 decisions remain open. Original notes were consulted for the available single-slider inversion drawings, terminology and adjacent worked material; no source drawing or text has been reproduced. Numbering/alias inconsistency is handled by the existing canonical L1–L4 topology. Larger source geometry remains outside the approved candidate domain; no scale conversion or silent clamping was introduced. This is an author/editor check, not an independent faculty sign-off.

The original ledger and numerical evidence were fetched again after the editorial commits. Blob hashes remain 90da6280307859d3453f31913afb58dd98f060d6 and 5b61cc9aa423fabb1865c801c01b1825df04fbab, respectively. SSOT additions are limited to editorial version and links; the scientific contract remains the sole authority.

## Manuscript and assessment coverage

| Section | Stable block | Review disposition |
|---|---|---|
| Introduction | M04-I01 | Compressor application, motivating ground-change question, prerequisite refresher and four observable outcomes |
| Concepts | M04-C01–C03 | Persistent link/pair identities, nominal mobility with caveat, four matched frames, centered and offset closure, signed roots, rod direction, regular stroke/extrema, guide swing and validity conditions |
| Experiment | M04-E01 | Four investigations with givens, prediction, exact preset/event directions, recorded comparison and explanatory feedback |
| Solve | M04-S01 | Seven worked and seven practice questions; distinct calculation types; units, derivations, hints, signs and reasonableness checks |
| Assessment | M04-AS01 | Seven independent questions with separate answers and targeted corrective feedback; numeric tolerance ±0.1 mm/±0.1°; exact classifications; all specified subparts required |
| Summary | M04-SU01 | Four chart equations, regular-cycle conditions, misconceptions, limitations and transfer |

Every question P001–P021 appears exactly once as a question marker and exactly once in the solution bank. All four activity question markers A001–A004 are present, each with a separate observation block. No new IDs were substituted for old ones. Assessment P011 uses the distinct H04 panel set (40 mm/120 mm, ground order L2/L4/L3/L1); the historical P011 data remains distinguished from the current case. P006 includes both roots, P013 both offset extrema and their angles, P016 both subparts, and P019 all four diagnoses.

| Objective | Activity and required evidence | Assessment |
|---|---|---|
| LO1 | A001: four matched relative configurations; stationary anchors, pairs, relative travel and reasoning | P011 |
| LO2 | A002: eight captures, centered and 30 mm offset; compare exact dead centres and quadratures | P012–P013 |
| LO3 | A003: six within-chart captures; distinguish stationary joint and body marker, relative coordinate and world position | P014–P016 |
| LO4 | A004: exact first tangent, infeasible diagnostic, two signed branch poses, rod coincidence diagnostic | P019 |

Prediction correctness is not scored as objective mastery. The manuscript is divided into the six learner sections followed by a marked hint, solution and feedback bank. This is editorial separation, not a runtime answer-hiding implementation. The neutral assessment drawing provides only given stationary markers, link IDs and axes; it does not label the held body, joint-pair answers, or displacement results. The guided prediction uses a neutral chain. Actual runtime gating, scoring, Help/alt-text suppression and attempt handling are still to be implemented and qualified. Self-study is not a secure examination. No assessed construction exercise is added; static projection drawings explain geometric construction without changing the SSOT's analytic scope.

## Original SVG inventory

All sixteen static SVGs were generated from newly authored ideal geometry rather than tracing source drawings. Equal-scale joint positions are distinct from illustrative link/guide widths. Figures use semantic roles, labels, line styles, ground hatching, explicit q conventions, and accessible title/description. All have a viewBox. Static label readability was inspected at rendered size; mobile accessibility remains untested.

| File | Purpose |
|---|---|
| f01-chain.svg | Neutral persistent chain for concept and prediction |
| f01-frame.svg | L1 held; matched pose, frame axes |
| f01-crank.svg | L2 held; same pose, rotated guide |
| f01-rod.svg | L3 held; same pose, moving guide |
| f01-slider.svg | L4 held; same pose, translating pivot |
| f02-centered.svg | Centered signed projection and crank locus |
| f02-offset-roots.svg | Offset, both rod-circle intersections and signed projection |
| f03-crank-projection.svg | Rotary worked configuration at 90°, reused for P007 |
| f03-rod-projection.svg | Oscillating-cylinder worked configuration at 90°, reused for P009 |
| f03-slider-projection.svg | Pump worked configuration at 90°, reused for P020 |
| f04-centered-stroke.svg | Two collinear centered extremes, common scale; P003 |
| f04-offset-stroke.svg | Two collinear offset extremes, common scale |
| f04-feasibility.svg | Two roots, tangent and no intersection |
| f04-coincidence.svg | Coincident O and B; no invented guide orientation |
| p005-offset.svg | Dimensioned P005 worked configuration |
| p011-neutral.svg | Four distinct neutral assessment panels |

Actual visual checks: local XML parse and CairoSVG PNG rendering of all 16 final SVG files, visual inspection of sheets and the four-panel assessment drawing. After layout repairs, committed SVG blobs were fetched and compared with the exact locally rendered Git blob hashes: 16/16 matched. All 16 contain title, desc and viewBox; scan found no scripts, embedded images, foreignObject, remote href/src, inline event handlers or javascript URLs. This is a static asset inspection, not a browser/mobile accessibility or security certification. No external assets or font files committed.

## Reference data and numerical review

The fixture document contains 35 nonempty fixture groups, 120 grouped records, plus 13 supplemental case groups for the authored problems/activities and historical distinction. It explicitly preserves SI units, chart, branch, cursor semantics, reference status, source pointers and tolerance policy. Event angles are reference descriptors, not certified event enclosures; a rounded event representative is not asserted to be an ordinary tangent query. F20/F21 are negative-test policy descriptions only, with nonfinite sentinels kept as strings. F35 preserves high-precision decimal strings below the representable range. F08 uses the dyadic replacement and F25 retains the old decimal-real discrepancy. No existing answer was replaced by a rounded display value.

New executed check: independent Euclidean distances between extracted Cartesian anchors for valid records, 160 comparisons; maximum link-length residual 2.7755575615628914e-17 m; zero failures against length atol 1e-10 m + rtol 1e-8. This confirms the copied pose closure for the checked records, not the complete continuous-domain predicate. The historical high-precision references, grid/interval sweeps and their limitations are retained as provenance, not claimed as newly executed here. Numerical examples and answer values were reconciled against the reference rows, including the matched inversion travel, negative roots, offset extrema, rod orientation, isolated tangent, invalid geometry and coincidence. No runtime solver exists in this editorial work.

## Correction ledger

| Finding | Action |
|---|---|
| Angle origins and vertical configuration labels risked overlap | Adjusted layouts; slider input arc drawn at moving O, not fixed B; checked rendered figures |
| Offset construction labels crowded near shallow projection | Chose a verified 270° offset example for the two-root illustration, separate from P005 at 90°; rearranged labels |
| Neutral assessment risked revealing pairs | Removed pair-answer footer and ground hatching from neutral sketches; retained stationary markers as givens |
| Duplicate worked-figure references | Reused the matching original F03 assets instead of creating redundant copies |
| Markdown inline math escaped incorrectly | Repaired 132 inline spans and remaining malformed commands/control characters; final readback confirmed balanced inline delimiters and no stray control characters |
| Figure captions overstated auxiliary constructions | Reworded to describe the actual drawn anchors and guide, rather than claiming an undrawn circle/perpendicular |
| Premature assertion of approved ranges | Reworded as proposed laboratory range; metadata and authority remain provisional |

Readback inventory: six canonical section headings, 21 question IDs, 21 solution IDs, four activity IDs; all 16 unique manuscript figure paths resolve to committed original SVGs. The reference JSON parses and all 35 group keys are present. No historical evidence file was edited. Remaining limitation: source licence and official syllabus, independent faculty/owner acceptance, visualization policy, numerical event certification, larger downstream domain/interface decision, prerequisite gates, rendering and integration validation all remain open. The 90-minute duration is an estimate, not measured learner performance. No production solver, tests, app integration, dependency change, deployment or merge is authorized or included.

**Recommendation:** admit these artifacts to provisional editorial review only; obtain the required H05 decisions before formal scope acceptance and subsequent implementation.
