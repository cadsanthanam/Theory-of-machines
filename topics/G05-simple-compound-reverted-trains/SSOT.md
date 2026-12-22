# G05 — Simple, compound, reverted trains

Revision 0.3-draft | 22 December 2026 | Status: draft (preview-only runtime draft of all six sections; one independent development review on 22 December 2026, no source or faculty review, not approved, not eligible for production) | Master: root `SSOT.md` revision 0.11 as at commit 286a333 | Reviewer pending

Sole topic SSOT candidate. It replaces the 0.1 starter. It follows the Gears chapter plan `chapters/CH03-gears/MASTER_PLAN.md` draft 0.2, which is itself a draft. The conventions marked WD are working decisions taken on 22 December 2026 under the owner's standing delegation. They are provisional until the owner and the faculty confirm them. Nothing here is a source review, a faculty approval or a passed gate. Template: [template](../TOPIC_TEMPLATE.md); protocol: [protocol](../../docs/PARALLEL_AUTHORING.md).

## 1. Learning scope and sources

**Identity.** G05, family Gears, prerequisite G01 (preview draft). Model dependency: G01 0.1.0. Core or enrichment status: not known (catalogue tag N/R2 is provisional). Difficulty `intermediate`, 45 minutes `[New, not measured]`.

**Driving question.** How do several gears share one large change of speed?

| ID | The learner can | Activity | Concepts | Solved and practice | Assessment |
|---|---|---|---|---|---|
| LO1 | Calculate the signed train value and the speed of every shaft of a simple and of a compound train | G05-A001 | C1, C2 | W1, P1, W2, P2 | T1, T2 |
| LO2 | Explain what an idler changes and what it does not change | G05-A002 | C3, C4 | W1, P1 | T3, T4 |
| LO3 | State and test the condition for a reverted train, with one module and with two | G05-A001, A003 | C5 | W3, P3 | T5, T6 |
| LO4 | Choose whole tooth counts within limits for a required train value, or show that none exist | G05-A003 | C6 | W4, P4 | T7, T8 |

**Wrong ideas addressed** `[Memory; FG-15]`: a bigger idler slows the output; the ratios of the stages add; any four gears make a reverted train; a reverted train always has equal tooth sums.

**Left out.** Trains whose shafts move (G06), gears that run into shafts or other gears, tooth fouling, continuity of contact, strength, efficiency, approximate train values, design searches of three or more stages.

**Sources.** Intake BLOCKED: no lecture note or textbook was opened. Every number is newly authored. No figure is copied; all drawings are generated from the model.

## 2. Scientific model

### 2.1 Identity, frame and assumptions

Model `gear-train`, API 0.1.0, static, exact within its assumptions, convention of G01: anticlockwise positive, SI units. A train is an ordered list of stages. **One stage is one mesh**; shaft k+1 is driven by stage k. The driver of stage k sits on shaft k. Either it is a second gear fixed to that shaft, or it is the driven gear of the stage before, which is then an **idler** (`driverIsPreviousDriven`). Rigid gears, fixed parallel shafts, steady speed, standard centre distances, no backlash.

### 2.2 Symbols and units

| Symbol | Meaning | Unit inside | Shown as |
|---|---|---|---|
| z1, z2; z3, z4; z5, z6 | teeth of driver and driven gear of stages 1, 2, 3 | none | whole number |
| m1, m2, m3 | module of each stage | m | mm |
| ω1, ω2, … (n1, n2, …) | shaft speeds, all seen from the output end, anticlockwise positive | rad/s | rev/min, 1 decimal; 2 significant figures below 1 rev/min |
| ω2/ω1 | velocity ratio of one mesh, driven over driver, signed. Written in full (WD, FG-1) | none | 4 figures |
| ω_out/ω_in (ω3/ω1 for two stages) | train value, output over input, signed (WD, FG-1) | none | 4 figures |
| a1, a2 | centre distance of each stage | m | mm, 2 decimals |
| S | tooth sum of a stage | none | whole number |

### 2.3 Equations

1. One mesh, owned by G01 and not repeated here: ω2/ω1 = −z1/z2 external, +z1/z2 internal.
2. One shaft has one speed, so the ratios multiply: ω_out/ω_in = Π (ratio of each mesh). Its size is the product of driver teeth over the product of driven teeth. Its sign is minus for an odd number of external meshes.
3. Shaft speeds: ω of shaft k+1 = ω of shaft k times the ratio of stage k.
4. Idler: its teeth are once below and once above the line, so they cancel: (−z1/z2)(−z2/z3) = +z1/z3.
5. Reverted layout (last shaft in line with the first): **a1 = a2**, with G01's centre distance. Two external pairs: m1 (z1 + z2) = m2 (z3 + z4); with one module, z1 + z2 = z3 + z4. Second pair internal: m1 (z1 + z2) = m2 (z4 − z3).
6. Closed loop of external meshes: it can turn only when the product of the signed ratios round the loop is +1. The tooth counts cancel, so this is an even number of meshes. The condition is on the speeds only: whether the teeth also fit where the loop closes is not checked.
7. Design of two stages: all whole z1 to z4 within the limits whose product has the target value and, when reverted with one module, whose centre distances are equal.

### 2.4 Inputs, ranges and API

`model.ts` exports `solveTrain`, `loopCanTurn`, `designTrain`, the constant `DESIGN_MAX_COUNTS` and their types. G06 may import it. **The reverted layout is asked for and never guessed**: a train whose stages happen to have equal distances is still in line unless `reverted` is true; `stagesShareCentreDistance` reports the fact.

| Input | Model accepts | Control in the Experiment | Start |
|---|---|---|---|
| Stages | one or more | 1 to 3 | 2 |
| Teeth | whole, 3 to 500 | 12 to 100, slider or typed | 18 to 54, 20 to 70 |
| Module of a stage | finite, above 0 | G01's list, 1 to 10 mm `[Memory; FG-2]` | 3 mm and 4 mm |
| Mesh | external or internal | two choices for each stage | external |
| Idler flag | from stage 2 on; same teeth and module as the gear before | two choices for each inner shaft; teeth and module follow | no |
| Input speed | finite | −3000 to +3000 rev/min | +1260 rev/min |
| Layout | in line or reverted | offered for two stages without an idler | in line |

Results: `trainValue`, `shaftSpeeds_rad_s`, `omegaOut_rad_s`, `centreDistances_m`, `trainKind`, `stagesShareCentreDistance`, `classification`, and two additions, `meshRatios` and `runningProducts`. Method: closed form. `designTrain` is an exhaustive search over z1, z2, z3, with z4 from the target; at most 100 different tooth counts, so at most 10⁶ trials.

### 2.5 Statuses and diagnostics

| Status | Code | When |
|---|---|---|
| `invalid-input` | `no-stage`, `teeth-not-integer` (also for a value that is not a number), `teeth-out-of-range`, `module-not-positive`, `mesh-unknown`, `speed-not-finite`, `idler-without-previous-stage`, `idler-teeth-mismatch` | as named |
| `invalid-input` | `loop-not-closed`, `target-not-finite`, `target-is-zero`, `tooth-limits-reversed` | **new here** |
| `infeasible` | `ring-not-larger-than-pinion`; `module-mismatch`; `centre-distance-mismatch` (both distances still returned); `locked-loop` (loop product returned); `no-integer-solution` | as named |
| `infeasible` | `idler-is-ring` | **new here**: a ring has teeth inside only, and both kinds of mesh that can follow (an external gear, or a larger ring round it) need teeth outside. The chapter reference accepts this train; no fixture covers it. See section 6 |
| `unsupported` | `reverted-needs-two-stages-without-idler` | as named |
| `unsupported` | `design-needs-two-stages`, `search-too-large` | **new here** |

Zero and negative input speeds are `valid`. Classification: `in-line` or `reverted-coaxial`.

### 2.6 Run contract (master S2)

`run.ts` wraps `solveTrain` as a static run of at most three stages and solves nothing. All parameters of a run are numbers: the kind of mesh is `meshSign` −1 or +1, flags are 0 or 1, and unused stages hold zeros. An invalid input is refused before a run exists; an infeasible train is a run with that status.

## 3. Learning design

Learner text is in `lesson.ts` (Overview, Concepts, Recap), `content.ts` (Solved problems, Assessment) and `view.ts` with `TryTrain.tsx` (Experiment). Those files are the exact content of this revision.

### 3.1 Overview, Concepts, Recap

Concepts, each with one idea sentence, a quick check whose replies name the slip, and the explanation: C1 two gears on one shaft; C2 the product and its sign; C3 the idler; C4 locked loops; C5 the reverted condition; C6 choosing teeth. Recap: ideas, formulas with conditions, the four wrong ideas, limits, one recall question per objective.

### 3.2 Experiment "Build the train"

One picture with two views: an end view from the output end, and a side view that shows which gears share a shaft. Entry is paused. The turning is slowed 100 times and uses the model's shaft speeds.

| Task | What the learner does | What appears |
|---|---|---|
| G05-A001 Shaft by shaft | Guesses speed and direction of the next shaft, then shows it, mesh by mesh; may change stages, meshes, modules and layout | One sentence and one table row for each mesh with the product so far; the train value and all speeds only after the last shaft; then Run |
| G05-A002 Add an idler | Guesses what an idler changes, shows the result, changes its size, tries two idlers. Preset 20, 35, 50, module 3 mm, +900 rev/min | The train with and without the idler side by side; the idler's own speed |
| G05-A003 Design to a ratio | 1: change z4 until the shafts line up (20 to 60, 18 to z4). 2: reverted, +1/8, 18 to 90 teeth. 3: +1/31, 12 to 60 teeth | What fits and what does not. Task 1 has one answer (62), task 2 has 12, task 3 has none because 1/25 is the smallest value of two such stages |

| State | Learner sentence |
|---|---|
| Tooth count or speed not usable | "A gear has a whole number of teeth."; "Use from 12 to 100 teeth."; "Use from −3000 to 3000 rev/min." The previous train stays and is labelled previous |
| Ring too small, or a ring used as an idler | The model's sentence; previous train kept |
| Stages do not line up | "The two stages do not have the same centre distance, so the last shaft cannot line up with the first." with both distances. The miss is drawn; speeds are "Not defined" |
| Input at rest | A sentence that every shaft is at rest |

### 3.3 Solved problems

All 20°, full depth, anticlockwise positive.

| ID | Case | Answers |
|---|---|---|
| W1 | 20, 35, 50 in a row, m 3, +900 rev/min | −514.3; +360.0 rev/min |
| P1 | 24, 40, 30, 72 in a row, m 2.5, −1500 rev/min | +900; −1200; +500 rev/min |
| W2 | 18 to 54 (m 3), 20 to 70 (m 4), +1260 rev/min | −420; +120 rev/min; +0.09524 |
| P2 | 20 to 50, then 16 in a ring of 80, +1000 rev/min | −400; −80 rev/min; −0.08 |
| W3 | reverted, 30 to 75, 21 to 84, m 2.5, +1500 rev/min | 131.25 mm twice; +150 rev/min; +0.1 |
| P3 | reverted, 21 to 63 (m 4), 14 to 42 (m 6), +1350 rev/min | 168 mm twice; +150 rev/min; +0.1111 |
| W4 | reverted, +1/10 as 3/10 × 1/3, 18 to 90 teeth | S 104; 24, 80, 26, 78 |
| P4 | reverted, +1/12 as 1/3 × 1/4, 18 to 100 teeth | S 100; 25, 75, 20, 80 |

### 3.4 Assessment

Free retry, one reply per known slip, no hint and no answer shown before a right attempt, nothing stored. Calculated answers are accepted within 0.5 percent or half the last printed digit `[New; FG-14]`; tooth counts must be exact.

| ID | Objective | Item | Answer |
|---|---|---|---|
| T1 | LO1 | 16 to 48, 25 to 60, −1440 rev/min | +0.1389; −200 rev/min |
| T2 | LO1 | 15 to 45, 20 to 50, 18 in a ring of 90, +1500 rev/min | 40 rev/min, anticlockwise |
| T3 | LO2 | 25, 40, 75; idler replaced by 60; +1200 rev/min | +400 rev/min; only the idler's speed changes |
| T4 | LO2 | 18 must drive 72 the same way | 1 idler; +0.25 |
| T5 | LO3 | 24 to 60 (m 3), 18 to 45 (m 4) | 126 mm twice; yes |
| T6 | LO3 | m 2.5: 18 to 42, then 20 in a ring | 75 mm; 80 teeth |
| T7 | LO4 | reverted, +1/15 as 1/3 × 1/5, at least 16 teeth | S 96; 24, 72, 16, 80 |
| T8 | LO4 | two stages, 15 to 60 teeth | 0.0625; 1/20 cannot be reached |

## 4. Interface

2D only; no Plant station in this pass (WD, OG-2). The stage is the shared `GearStage` with the shared tooth outline, placed by `meshedDrawAngleRad` so that a tooth always meets a space. Every control works by keyboard and is at least 44 by 44 px. The stage has a text alternative with the current train; all numbers are also in a list or a table. No notebook entry, saved evidence or export exists yet.

## 5. Verification

Expected values come from `chapters/CH03-gears/reference/ch03_reference.py`, never from the application model. Tolerance 10⁻⁹ relative, floor 10⁻¹² times the natural scale.

| Fixture | Purpose | Status | Diagnostics | Main expected values |
|---|---|---|---|---|
| G05-F0 | Starter hand-check: 20 to 40, 15 to 45, +600 rev/min | `valid` | none | +0.1667; +100 rev/min |
| G05-F1 | One idler: 20, 35, 50 | `valid` | none | +0.4; +360 rev/min |
| G05-F2 | A second idler of 28 teeth | `valid` | none | −0.4; −360 rev/min |
| G05-F3 | Compound: 18 to 54, 20 to 70 | `valid` | none | +0.09524; +120 rev/min; 108 and 180 mm |
| G05-F4 | Reverted, one module | `valid` | none | +0.1; 131.25 mm twice |
| G05-F5 | Reverted, two modules | `valid` | none | +0.1111; 168 mm twice |
| G05-F6 | Last mesh internal | `valid` | none | −0.08; −80 rev/min |
| G05-F7 | F3 at rest | `valid` | none | all speeds 0 |
| G05-F8 | The stages of L1 in line | `valid` | none | +0.08333; 120 and 135 mm |
| G05-F9 | Reverted, second mesh internal | `valid` | none | −0.125; 90 mm twice |
| G05-L1 | Reverted, distances differ | `infeasible` | `centre-distance-mismatch` | 120 and 135 mm |
| G05-L2 | Triangle of external gears | `infeasible` | `locked-loop` | loop product −1 |
| G05-L3 | Reverted asked of another kind of train | `unsupported` | `reverted-needs-two-stages-without-idler` | none |
| G05-D1, D2 | Design for +1/10 and +1/12 | `valid` | none | 12 and 10 answers; smallest 18, 63, 21, 60 and 18, 81, 27, 72 |
| G05-D3 | Value out of reach | `infeasible` | `no-integer-solution` | 0 answers |
| G05-I1, I2 | Tooth count not whole; zero | `invalid-input` | `teeth-not-integer`; `teeth-out-of-range` | none |
| G05-I3 | Empty train | `invalid-input` | `no-stage` | none |
| G05-I4 | Idler with other teeth than the gear before | `invalid-input` | `idler-teeth-mismatch` | none |
| G05-I5 | Idler with two modules | `infeasible` | `module-mismatch` | none |

Codes without a chapter fixture have their own tests in `tests/model.test.ts`. Numbers of sections 3.2 to 3.4 are checked against `tests/content-reference.json`, written by `reference/make_content_reference.py`.

**Checks still missing:** faculty review of the science and of the wording; comparison with the lecture notes; Firefox, WebKit and a real phone; a screen-reader pass; a student trial.

## 6. Readiness and open questions

| Gate | Status | Blocker |
|---|---|---|
| Sources and rights | BLOCKED | No source opened |
| Topic SSOT and faculty content review | BLOCKED | This draft has no reviewer |
| Independent science review | BLOCKED | A development review recomputed every number on 22 December 2026 with a script of its own; it is not a faculty or source review |
| Browser matrix, devices, accessibility review | BLOCKED | Development checks on Chromium only |
| Notebook, evidence and export | BLOCKED | Not built |
| Release | BLOCKED | Not authorised; the manifest stays `draft` and production lists no G topic |

Open for faculty: FG-1 (symbols; the train value as output over input), FG-9 and FG-10 (all numbers and sentences), FG-11 (how far internal gears go), FG-14 (rounding in answers), FG-15 (the wrong ideas), and FQ-G05-1. Open for the owner: OG-2 (no station in this pass), OG-6 (topic order), OG-9 (student test), and admission of G05 to the preview build, which rests on the standing delegation only.

**FQ-G05-1, the rule `idler-is-ring` (for faculty).** The model refuses a train in which a ring is driven by a pinion inside it and is then flagged as the idler that drives the next stage. The chapter reference script returns a number for it. The development review finds the model right for the trains that this input can describe. In an internal stage the driven gear is always the ring, so the stage after a ring is an external gear or a larger ring, and both need teeth on the outside. One gear with one tooth count and one module cannot have the same pitch circle for teeth inside and outside; teeth cut on the outside of a ring are a second gear on the same shaft, which the model accepts. A ring can be an idler between two pinions that are both inside it (pinion, ring, pinion). This model has no input for that train, because it has no stage in which a ring drives. Question: should the course treat pinion, ring, pinion as an idler case, and should the chapter reference refuse the case that the model refuses?

**Change log.** 0.3-draft (22 December 2026): repairs of the independent development review: slow speeds never print as 0.0; a near miss in the design task is said in words; equal distances allow the reverted layout but do not make a train reverted; the loop rule names its condition; the added-ratios slip is named with either sign; the table of meshes fits 320 px; turn arrows of close shafts no longer cross. 0.1-authoring: starter. 0.2-draft (22 December 2026): rewritten from the chapter plan; stages with an idler flag; reverted layout asked for; loop check; bounded design search; preview build of six sections.
