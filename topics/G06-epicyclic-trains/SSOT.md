# G06 — Epicyclic trains

Revision 0.2-draft | 22 December 2026 | Status: draft (preview-only runtime draft of all six sections; not reviewed, not approved, not eligible for production) | Reviewer pending

Sole topic SSOT candidate. It replaces the 0.1 starter. It follows the Gears chapter plan `chapters/CH03-gears/MASTER_PLAN.md` draft 0.2, which is itself a draft. The conventions marked WD are working decisions taken on 22 December 2026 under the owner's standing delegation. They are provisional until the owner and the faculty confirm them. Nothing here is a source review, a faculty approval or a passed gate. Template: [template](../TOPIC_TEMPLATE.md); protocol: [protocol](../../docs/PARALLEL_AUTHORING.md).

## 1. Learning scope and sources

**Identity.** G06, family Gears, prerequisites G01 and G05 (preview drafts). Model dependencies: G01 0.1.0, G05 0.1.0. Core or enrichment status: not known (catalogue tag N/R2 is provisional). Difficulty `intermediate`, 60 minutes `[New, not measured]`.

**Driving question.** How can one set of gears give several speeds without moving a gear?

| ID | The learner can | Activity | Concepts | Solved and practice | Assessment |
|---|---|---|---|---|---|
| LO1 | Check that sun, planet and ring fit together, and find the speed of any member with the three-row table | G06-A001, A002 | C1 to C4, C6 | W1 to W3, P1 to P3 | T1, T2 |
| LO2 | Predict for each held member whether the output is slower, faster or reversed | G06-A001 | C5 | W1, P1 | T3, T4 |
| LO3 | Solve a train with a double planet, and recognise a locked train, a missing condition and conditions that contradict each other | G06-A002 | C7 | W4, P4 | T5, T6 |
| LO4 (draft objective, OG-10) | Find the output torque and the holding torque of an ideal train with one member held | G06-A003 | C8 | W5, P5 | T7, T8 |

**Wrong ideas addressed** `[Memory; FG-15]`: with a held ring the arm speed follows from the tooth ratio alone; row 2 of the table is the speed of the planet; more planets make the output slower; a held member has no torque.

**Left out.** Efficiency and friction, how planets share the load, bevel differentials, trains of several epicyclic stages, tooth fouling, strength.

**Sources.** Intake BLOCKED: no lecture note or textbook was opened. Every number is newly authored. No figure is copied; all drawings are generated from the model.

## 2. Scientific model

### 2.1 Identity, frame and assumptions

Model `epicyclic`, API 0.1.0, static, exact within its assumptions, convention of G01: anticlockwise positive, SI units. **Every speed is absolute (against the fixed frame) unless it is called "as seen from the arm".** Rigid gears, parallel axes, one module, standard centre distances, no backlash, steady speed. Two layouts: `sun-planet-ring`, and `two-sun-compound-planet` (sun A drives planet B; planet C is fixed to B on one pin and drives sun D).

### 2.2 Symbols and units

| Symbol | Meaning | Unit inside | Shown as |
|---|---|---|---|
| z_sun, z_planet, z_ring; zA to zD | tooth counts | none | whole number |
| n_sun, n_planet, n_ring, n_arm | absolute speeds, anticlockwise positive | rad/s | rev/min, 1 decimal |
| x, y | multiplier of row 1; number added in row 3 (speed of the arm) | rad/s | rev/min |
| N | number of planets | none | whole number |
| T_sun, T_ring, T_arm | torques on the members from outside, anticlockwise positive (WD, FG-6) | N m | N m, 2 decimals |

### 2.3 Equations

1. Row 1 (arm held, first gear +1): the train values of G05 `solveTrain`, not restated. Simple train: planet −z_sun/z_planet, ring −z_sun/z_ring. Two suns: planets −zA/zB, sun D +(zA zC)/(zB zD).
2. Row 2 is row 1 times x. Row 3 is row 2 plus y. The two conditions give x and y. This table is the main method (WD, FG-6).
3. Check: z_sun n_sun + z_ring n_ring = (z_sun + z_ring) n_arm.
4. One centre: z_ring = z_sun + 2 z_planet; two suns: zA + zB = zC + zD.
5. N equally spaced planets: (z_sun + z_ring)/N whole. Neighbours clear: (z_sun + z_planet) sin(π/N) > z_planet + 2, for full-depth teeth. Neither rule affects the speeds.
6. Ideal torques (draft): the powers add up to zero and the three outside torques add up to zero, so T_sun : T_ring : T_arm = z_sun : z_ring : −(z_sun + z_ring).

### 2.4 Inputs, ranges and API

`model.ts` exports `solveEpicyclic`, `planetAssembly`, `solveTorques`, the helpers `rowThree`, `ringTeethFor`, `sunDTeethFor`, and their types. A condition is a speed of one member or a lock between two members.

| Input | Model accepts | Control in the Experiment | Start |
|---|---|---|---|
| Sun, planet teeth | whole, 3 to 500 | 12 to 60; 12 to 40 | 24, 18 |
| Ring teeth | must fit the centre rule | follows from the others; free only under More | 60 |
| Module | finite, above 0 | G01's list `[Memory; FG-2]` | 2.5 mm |
| Planets | whole, 2 to 500 | 2 to 6 | 3 |
| Two suns A, B, C (D follows) | whole, centre rule | 12 to 60; 12 to 40 | 40, 30, 25 (D 45) |
| Speed | finite | −2000 to +2000 rev/min | +350 rev/min |
| Torque | finite | −200 to +200 N m | +30 N m |

Additions to the planned results: `rowOne`, `speedLine` (three signed points), and for torques `outputMember`, `outputTorque_N_m` and the three powers. Method: closed form.

### 2.5 Statuses and diagnostics

| Status | Code | When |
|---|---|---|
| `invalid-input` | `teeth-not-integer`, `teeth-out-of-range`, `module-not-positive`, `speed-not-finite` | as named |
| `invalid-input` | `lock-needs-two-members` | as named |
| `invalid-input` | `condition-unknown`, `member-unknown`, `layout-unknown`, `planet-count-out-of-range`, `torque-not-finite` | **new here** |
| `infeasible` | `ring-teeth-mismatch`, `conditions-conflict` | as named |
| `infeasible` | `centre-distance-mismatch` | **new here** for two suns that are not on one centre; G05's code |
| `underdetermined` | `needs-two-conditions` | fewer than two independent conditions |
| `unsupported` | `torque-needs-one-held-member` | as named |
| `valid`, with a note | `locked-train`, `redundant-condition`, `unit-train-value`, `planets-not-equally-spaced`, `planets-overlap` | as named |

### 2.6 Run contract (master S2)

`run.ts` wraps `solveEpicyclic` as a static run with at most three conditions and solves nothing. All parameters are numbers; unused slots hold zeros. An invalid input is refused before a run exists.

## 3. Learning design

Learner text is in `lesson.ts`, `content.ts` and `view.ts` with `TryEpicyclic.tsx`. Those files are the exact content of this revision.

### 3.1 Overview, Concepts, Recap

C1 parts and two freedoms; C2 seen from the arm; C3 the three-row table; C4 the one-line equation as a check; C5 hold each member of a train of sun, planets and ring, with speed lines (with two suns a held sun can reverse the direction); C6 which teeth and planets fit; C7 double planet and locked train; C8 torques (draft). Each has a quick check whose replies name the slip. Recap: ideas, formulas with conditions, the four wrong ideas, limits, one recall question per objective.

### 3.2 Experiment

End view with a turning arm; paused at entry; 20 times slower than real speed. Painted teeth and signed turn counters show absolute turning.

| Task | What the learner does | What appears |
|---|---|---|
| G06-A001 Hold one, drive one | Chooses the held and the driven member, guesses, shows, runs; changes teeth and number of planets | One sentence, the speeds along one radius, a growing table of cases |
| G06-A002 Fill the table | Gives two conditions, writes row 1, finds x and y | The entry of row 3 that disagrees, never the right x and y unless asked; two suns with a side view |
| G06-A003 Torques (draft) | Holds one member, drives another with a torque, guesses the output torque | Output and holding torque, table of torques, speeds and powers |

| State | Learner sentence |
|---|---|
| Entry not usable, or ring that does not fit | A sentence with the range or the needed ring; the previous train stays and is labelled previous |
| Planets not equally spaced, in any activity | The model's sentence; the picture puts them at the nearest places where the teeth fit, and says so; it also says when some of them overlap there |
| One condition; conflict; lock; equal suns | The model's sentence |
| x and y typed | Accepted when each is right to one decimal; nothing wider, because a wrong method can change a speed by very little |
| A value below the last printed digit | Two significant figures, so that a member that turns is never printed as 0.0 |
| Torque asked at zero speed | "Nothing turns at this speed, so the power balance gives no torque." |

### 3.3 Solved problems

Teeth in the order sun, planet, ring or A, B, C, D. Speeds in rev/min, anticlockwise positive.

| ID | Case | Answers |
|---|---|---|
| W1 | 24, 18, 60; ring held, sun +350 | arm 100; planets −233.3 |
| P1 | 30, 21, 72; sun held, ring +255 | arm 180; planets 437.1 |
| W2 | 24, 18, 60; sun +350, ring −70 | arm 50; planets −350 |
| P2 | 30, 21, 72; sun −240, arm +60 | ring 185; planets 488.6 |
| W3, P3 | sun 24 with planets 18; with planets 21 | ring 60, 6 planets; ring 66, 5 planets |
| W4 | 40, 30, 25, 45; A held, arm +270 | row 1 entry 0.7407; D 70; planets 630 |
| P4 | 50, 25, 30, 45; D held, arm +120 | row 1 entry 1.3333; A 30; planets 300 |
| W5 | 24, 18, 60; ring held, sun +350, +30 N m | arm −105 N m; ring +75 N m |
| P5 | same train; sun held, arm +100, +40 N m | ring 140; −28.57 N m; sun −11.43 N m |

### 3.4 Assessment

Free retry, one reply per known slip, no hint and no answer shown before a right attempt, nothing stored. Calculated answers are accepted within 0.5 percent or half the last printed digit `[New; FG-14]`; tooth counts and numbers of planets must be exact.

| ID | Objective | Item | Answer |
|---|---|---|---|
| T1 | LO1 | 28, 16, 60; ring held, sun +660 | arm 210; planets −577.5 |
| T2 | LO1 | sun 20, planets 28; 4, 5 or 6 planets | ring 76; 4 |
| T3 | LO2 | three cases of held and driven member | faster; slower; opposite |
| T4 | LO2 | 26, 26, 78; output reversed and slower | hold the arm, drive the sun; −0.3333 |
| T5 | LO3 | 36, 24, 20, 40; A held, arm +240 | 0.75; D 60 |
| T6 | LO3 | 32, 20, 72; three sets of conditions | missing; contradiction; solvable |
| T7 | LO4 | 30, 30, 90; ring held, sun +400, +20 N m | arm −80 N m; ring +60 N m |
| T8 | LO4 | 28, 16, 60; sun held, ring +220, +45 N m | arm −66 N m; 21 N m, anticlockwise |

## 4. Interface

2D only; no Plant station in this pass (WD, OG-2). The stage is the shared `GearStage`; the arm is passed as its children, so no shared part changed. Every control works by keyboard and is at least 44 by 44 px. The stage has a text alternative; all numbers are also in sentences or tables. No notebook entry, saved evidence or export exists yet.

## 5. Verification

Expected values come from `chapters/CH03-gears/reference/ch03_reference.py`, never from the application model. Tolerance 10⁻⁹ relative, floor 10⁻¹² times the natural scale.

| Fixture | Purpose | Status | Diagnostics |
|---|---|---|---|
| G06-F0 | Starter hand-check | `valid` | none |
| G06-F1 to F3 | Ring, sun, arm held in turn | `valid` | none |
| G06-F4, F6 | Two inputs; two inputs that leave the arm at rest | `valid` | none |
| G06-F5 | Sun and ring locked, arm driven | `valid` | `locked-train` |
| G06-F7 | At rest | `valid` | none |
| G06-F8 | Two suns, A held | `valid` | none |
| G06-F9 to F11 | Practice train 30, 21, 72 | `valid` | none |
| G06-L1, L2 | One condition; two locks | `underdetermined` | `needs-two-conditions` |
| G06-L3, L7 | Contradicting conditions | `infeasible` | `conditions-conflict` |
| G06-L4 | Teeth that cannot share one centre | `infeasible` | `ring-teeth-mismatch` |
| G06-L5 | Tooth count not whole | `invalid-input` | `teeth-not-integer` |
| G06-L6 | A condition given twice | `valid` | `redundant-condition` |
| G06-L8 | Equal suns | `valid` | `unit-train-value` |
| G06-L9 | Equal suns, arm left free | `underdetermined` | `needs-two-conditions`, `unit-train-value` |
| G06-P1 | Numbers of planets that can be assembled | `valid` | none |
| G06-P2, P3 | Spacing rule broken; neighbours overlap | `valid` | `planets-not-equally-spaced`; `planets-overlap` |
| G06-X1 to X3 | Torques with ring, sun, arm held (draft) | `valid` | none |

Codes without a chapter fixture have their own tests in `tests/model.test.ts`. Numbers of sections 3.3 and 3.4 are checked against `tests/content-reference.json`.

**Checks still missing:** independent review of the science and of the wording; comparison with the lecture notes; Firefox, WebKit and a real phone; a screen-reader pass; a student trial.

## 6. Readiness and open questions

| Gate | Status | Blocker |
|---|---|---|
| Sources and rights | BLOCKED | No source opened |
| Topic SSOT and faculty content review | BLOCKED | This draft has no reviewer |
| Independent science review | BLOCKED | The reference has two methods, but one author |
| Browser matrix, devices, accessibility review | BLOCKED | Development checks on Chromium only |
| Notebook, evidence and export | BLOCKED | Not built |
| Release | BLOCKED | Not authorised; the manifest stays `draft` and production lists no G topic |

Open for faculty: FG-6 (are torques taught, and with which sign convention; which method is primary; the bevel differential; how many double-planet layouts), FG-1 (symbols), FG-9 and FG-10 (all numbers and sentences), FG-14 (rounding), FG-15 (the wrong ideas). Open for the owner: OG-10 (torques as a draft third activity), OG-2 (no station), OG-6 (topic order), OG-9 (student test), and admission of G06 to the preview build, which rests on the standing delegation only.

**Change log.** 0.1-authoring: starter. 0.2-draft (22 December 2026): rewritten from the chapter plan; two layouts, conditions with locks, planet rules, draft torques; preview build of six sections. Same day, after an independent development review (not a source or faculty review): no number of the model or of the answer key changed; x and y are checked to one decimal; small values, narrow tables, labels, conditions of the rules, draft marks and slips repaired.
