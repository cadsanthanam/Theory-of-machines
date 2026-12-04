# M07 — Special linkages | H02–H04 review ledger

Date: 2026-12-04. Review baseline: `3c67de91bd9eb09f6242739a9092494cd6e3c6d4` (review/mechanisms-phase-a). Working branch: harden/m07. Candidate revision 0.3-H04. Status: **hardened T1 review candidate, not approved**. This is evidence and disposition, not a second normative contract. The sole topic specification remains ../SSOT.md. No independent faculty sign-off, approved runtime API, production qualification or release is implied.

## H02 — independently executed scientific review

The authoritative baseline topic and master constraints were inspected; upstream M02/M03 candidate ownership and contracts checked. Recomputed the geometry and ratios independently, without calling a repository production solver. Separate local Python mpmath 80-digit reference arithmetic and isolated JS binary64 reference calculation were executed. Data, input grids, expected/actual comparisons, residuals and stress observations: [reference-verification.json](reference-verification.json). Historical Phase A 60-digit results are retained in the SSOT, but not counted as fresh H02 executions.

| Check | Fresh evidence | Disposition |
|---|---|---|
| Watt centre, branch sign, tangent derivative and normal projection | A and B opposite about P0; derivative along (-b,g); branch cross product negative; all 18 geometries, 161 quarter-degree offsets each = 2,898 positions; max length residual 6.939e-17 m (binary64) | Scientific reference check passed |
| Watt stroke, sampled error and refinement | 72 shape/length/window combinations, 1°, 0.5°, 0.25° grids; zero observed E/S metric differences at recorded precision; closed endpoints | Sampled metrics passed; continuous extrema NOT certified |
| Peaucellier circle closure, inversion and straight line | 71 crank radii tested; 10,755 regular integer-degree positions; six-link residual max 1.665e-16 m, line residual 1.249e-16 m, inversion residual 2.949e-17 m² | Reference check passed; no zero residual asserted for an empty regular domain |
| Peaucellier collapse and tangent | Analytical event angles/anchors; 80-digit versus direct/stable binary64 height near c80,120,130 events; offsets 1e-11 through 1e-6 rad | Direct subtraction demonstrated defective near c120; stable factor restores nonzero height. Exact event/guard runtime dispatch and coordinate conditioning still BLOCKED |
| Toggle geometry and virtual work | 2,541 lattice positions, closure max 2.776e-17 m; work residual 4.163e-17 per unit input force; signed ratio changes sign and is undefined at alignment | Reference check passed; no load or strength prediction |
| Ideal steering | 33,306 lattice positions; cross-multiplied residual max 2.776e-16; strict inner > outer for positive turn; mirrored centre and equal-angle mismatch | Reference check passed; no physical steering trapezoid synthesized |
| Numerical problems | 65 scalar comparisons, zero failed; 28 unique fixture IDs represented by 29 records (P-F07 two endpoints); P001–P012 linked to appropriate fixtures or Watt window metrics | Reference targets reproduced; intermediate quantities retained; not a runtime grading test |

Total binary64 lattice positions: 49,500 (not 49,500 separate production assertions). Watt 80-digit maximum closure 7.9066485e-82 m; Peaucellier 80-digit maximum six-length residual 1.4495522e-81 m and line residual 1.3177747e-81 m. These are arithmetic residuals, not achievable physical tolerances. Repeated sample grids and separate endpoint cases are explicitly recorded. P-F06/08/09 status expectations are analytical, not executed runtime checks. No claim that every continuum coordinate or source exercise is exhausted.

### Source intake and rights

Reopened the actual supplied notes privately. Recomputed original DOCX SHA-256 and matched upstream source record. Independently repeated full-document text search and inspected rendered relevant figures/definitions, compound-toggle graphical worked solution and additional exercises (including an image-only exercise). One relevant conceptual MCQ/answer-key page was text-readable but its rendered image could not be inspected. No original notes, source screenshots, private identifiers, restricted dimensions/answers, copied content or private locators committed. The source map in SSOT §1 records dispositions:

- S1-A: approximate Watt indicator idea supported; use original dimensioned W1/W2 geometry, not source figure dimensions.
- S1-B: mechanical advantage/toggle definition supported; distinguish ideal signed input/output virtual work from actual force ratings.
- S1-C: original compound mechanism is a crank-driven velocity/acceleration problem, not the symmetric two-link knee force example. Independent closure and linear velocity computation confirmed graphical direction and order of magnitude, not every rounded magnitude. Exclude from M07 numerical fixtures; retain as K03/K05 review input subject to rights and separate solution audit.
- S1-D: dedicated Peaucellier/steering coverage not located by text search; original extensions, not claimed source coverage.
- External bibliographic locators retained; full external-source verification/rights, complete visual source coverage, formal syllabus decision and independent faculty review remain BLOCKED. Absence in indexed text is not proof of absence in every image.

## H03 — pedagogical, assessment and GUI audit

| Area | Finding and disposition |
|---|---|
| Objectives and prerequisite recovery | Four measurable outcomes retained. M02/M03 remain proposed prerequisite candidates, not available production links; introductory sketch/branch/tangent check added. |
| Cognitive load | Four distinct investigations in 55–65 minutes may overload novices. Retain all four IDs and objectives but stage Watt and toggle first, then Peaucellier and steering; advanced proofs optional depth, not a waived outcome. Time is a proposed faculty/pilot estimate. |
| Guided experiments | A001 requires separate immutable window runs and exact cursor captures; A002 explicitly selects c120 zero tangent after an edit may move cursor; A003 distinguishes pose and ratio; A004 includes equal-angle comparison, narrower track, mirror and straight. Invalid observations contain diagnostic only. |
| Worked/practice/assessment | P001–P008 worked/practice, P009–P012 independent assessment; fixed cases, no random variant promise. Initial assessment shows no numeric answer or solved overlay. Full lab or answer-bearing hint marks assisted; fresh unassisted attempt distinct. Score only requested fields and required reasoning, not intermediate teacher values. |
| Diagrams and controls | F01–F04 original coordinate recipes, equal-aspect geometry, signed error/forces, valid-only anchors, exact cursor and keyboard alternative. 2D-only proposed; no fabricated 3D benefit. |
| Plot and comparison | Sampled error/span not true extrema, P gaps separate segments, toggle undefined ratio gap with valid geometry, steering offscreen centre/straight labels. No extrapolation or fabricated values. |
| Accessibility | Textual joint tables, focus/labels, non-colour encodings, reduced motion, responsive order and keyboard parity specified. No browser/device or WCAG qualification executed. |
| Evidence | Same run/query feeds numerical metrics and observation; retain SI units, versions, interval/guard/status, distinct IDs, sample count, assumptions, null/reason and source-free export. No DOM-derived truth or invalid-pose numerical credit. |

## H04 — surgical findings register

| ID | Severity | Issue at review baseline | Resolution / remaining gate |
|---|---|---|---|
| M07-H01 | Major | M03 dependency referred to older draft and did not make owner snapshot mapping explicit | Updated §1/2.2 to current M02 0.3-phase-A, M03 0.7 and proposed M03 owner model 1.1.0-draft; canonical integer-mm lengths and owner identity, no copied closure solver; owner acceptance/integration BLOCKED |
| M07-H02 | Major | Derivative wording confused geometric parameter derivative with time velocity; E/S interpretation | Defined prime in rad and J rotation, error/travel dimensionless; certified continuous extremum not asserted |
| M07-H03 | Critical | Peaucellier root Q=P also satisfies circle constraints for regular side joints; noncoincident root and collapse uniqueness needed explicit distinction | Select second noncoincident intersection, show individual link closure; P=Q fixed-input isolated singular pose, U=V underdetermined Q; exact query behavior specified, implementation BLOCKED |
| M07-H04 | Critical | Direct height-factor subtraction loses nonzero h near c=.120, including outside numerical guard | Measured at 1.01e-10 and 1e-9 rad: direct h=0 while stable h approximately 5.868e-12 and 5.809e-11 m; use stable upper factor, stable separation and positivity guards; near-event dispatch and production verification BLOCKED |
| M07-H05 | Major | Disjoint P intervals could make a global sampled span look like one usable stroke; failed run/event interpretation ambiguous | Separate regular interval span from global envelope; c=.060 infeasible run, tangent null pose, collapse event-limited, canonical event then domain then guard order |
| M07-H06 | Major | Toggle guard could be read as invalidating regular finite pose; load sign ambiguous | Signed external balancing force and virtual work, geometry/derivative validity distinct from singular ratios; no infinite force assertion |
| M07-H07 | Major | Steering near-zero finite intercept subtraction can lose mismatch; straight geometry and residual scale needed precision | Exact direct gap t for nonzero turn; finite centre/individual intercept guard; valid angles at zero; normalized incidence check |
| M07-H08 | Major | Refined samples could silently replace scored base metric; event/gap samples unclear | Fixed 1° assessment metrics, separate refinement diagnostics; grid count/endpoints, event/guard order, no gap interpolation |
| M07-H09 | Major | Experiment evidence did not completely specify distinct observations and explicit singular event selection | Exact paused captures; diagnostic-only event observation, explicit recovery |
| M07-H10 | Major | Exact assessment lab link could expose answer without marking assistance | Full lab/answer-bearing hints mark assisted, independent attempt remains blank; explicit fresh attempt |
| M07-H11 | Moderate | Overloaded first exposure and premature prediction answer | Staged four investigations, prerequisite sketch check, feedback after prediction |
| M07-H12 | Major | Prior spot checks insufficient for all declared parameter lattices | Fresh arithmetic grids and scalar results recorded, limitations and production qualification separate |
| M07-H13 | Major/open | Source/rights/syllabus incomplete; original external references not fully validated | Reinspection and disposition documented, no restricted source committed; owner/faculty/rights approval BLOCKED |
| M07-H14 | Minor | Duplicate endpoint fixture ID in evidence and zero residual for empty domain could mislead | Preserve ID with caseKey for each endpoint; no regular-sample residual represented by null, not zero |

## Gate disposition and handoff

H02 reference arithmetic executed; H03 design/learning review completed at specification level; H04 topic text hardened. No T2, runtime model, content extraction, release artifact, manifest, registry, shared UI/API or dependency lock authorized or changed. No CI dispatched by this review. No merge or publication. All scope choices remain proposals.

**Remaining before approval:** coordinator's scope/2D and source-rights/syllabus decisions; independent faculty/science review; prerequisite and approved M03 owner version, predecessor sequencing; runtime schema/event/guard dispatch, exact regular-query conditioning (including stable separation), owner integration and scientific fixture tests; browser/UX/accessibility, device/performance/security/export and release qualification. Do not infer production certification from the reference residuals. Stop at the hardened academic candidate until authorized next phase.

Exact final commit and changed-file inventory are to be verified against the review baseline after committing this ledger. The ledger intentionally does not embed a self-referential commit SHA.
