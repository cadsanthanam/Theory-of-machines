# D08 — Rotating mass balance: two planes

Revision 0.7 (draft screens and repairs from an audit of them) | 28 December 2026 | Status: **draft (Phase B drafted: the learner manuscript `draft/content.md` and the data fixtures `draft/fixtures.json` of `docs/PARALLEL_AUTHORING.md`; a draft model and draft screens for preview-only builds; not reviewed, not approved)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) at baseline commit `08c7060` (branch `claude/content-d07-112e6e`: the D07 to D12 plan `8a9f556` plus the D07 specification, now at revision 0.4, which is itself unreviewed); no chapter SSOT exists for this family, the chapter plan `chapters/CH06-dynamics/MASTER_PLAN_D07-D12.md` (draft 1.0, non-normative) is the companion | Reviewer: pending

Sole topic SSOT for D08. It replaces the starter (revision 0.1-authoring). Master clauses are referred to by ID and not copied. Chapter plan rules (YN, YC, YS, YQ, YP, YX, YM) are proposals of a non-normative plan; this file applies them as working decisions (section 7), not as approved rules. D07 clauses are cited as **D07 *n*** (its SSOT revision 0.4, section *n*). Every number in this file is `[Derived]`: it was computed by `chapters/CH06-dynamics/reference/ch06_d07_d12_reference.py` (output cited as **ch:L*n***, line *n* of `ch06_d07_d12_reference_output.txt`) or by the topic-local script `reference/d08_reference.py` (output cited as **d08:L*n***, line *n* of `reference/d08_reference_output.txt`) or its companion `reference/d08_extra.py`, which imports it and prints the values added in revisions 0.3 and 0.4 (output cited as **d08x:L*n***, line *n* of `reference/d08_extra_output.txt`). Neither shares code with the application, with the other or with the D07 script. No lecture notes or textbook were opened; every teaching statement and formula is `[Memory]` (recalled, checked numerically, **needs faculty review**, FY-1 to FY-3, FY-15). Sentences in quotation marks are draft `[New]` learner wording. Where this file and the chapter plan differ, this file is the topic authority and the difference is listed in 5.5. **Notation:** "m r × arm" is m r times the signed arm z − z_ref, where z is the position of the mass along the shaft; the learner text writes it the same way and never calls the arm z.

**Authority for Phase B.** On 24 December 2026 the owner, having been told that Phase B waited on their acceptance of the specifications, instructed "resume the task and finish fully". This is recorded as the owner's go-ahead for Phase B of `docs/PARALLEL_AUTHORING.md`. It is **not** an item-by-item scope review, a source check or a faculty approval: source intake T0 and every readiness gate of section 6 stay **BLOCKED**, and no approval or PASS is claimed.

**Revision 0.5 (24 December 2026, draft model).** The owner's instruction of 24 December 2026 to start the runtime implementation of these topics is read as approval for draft-labelled, preview-only builds. `model.ts`, `tests/model.test.ts`, a draft `topic.ts` and an empty `Lab.tsx` now exist as unreviewed drafts. This revision states rules that the model needed and this file did not give (5.5-F21 to F26). No equation, input, domain or fixture value changed.

**Revision 0.6 (24 December 2026, draft run adapter, view and written sections).** `run.ts`, `view.ts`, `content.ts`, `lesson.ts` and their tests now exist as unreviewed drafts, under the same authority as revision 0.5. There is still no screen (`Lab.tsx` is empty). This revision records provisional presentation choices and new learner wording (5.5-F27 to F33) and adds numbers to the reference output and the fixture file without changing any that were there. No equation, input domain, model tolerance, answer tolerance or answer changed. It approves nothing and every gate stays BLOCKED.

**Revision 0.7 (28 December 2026, draft screens and audit repair).** The draft screens (`Lab.tsx`, the Experiment, the drawing kit, the figures and the two browser specs) exist, and an audit of them has been repaired (change log). The content version is now `D08-content-0.3`. The notes above that say there is no screen are those of their revisions. Nothing here is a review or an approval: every gate stays BLOCKED.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | D08 Rotating mass balance: two planes; family Dynamics and vibrations, D subgroup (master A3). Chapter number and name wait on YD-1; no display number is used here |
| Prerequisite | D07 (as in the starter and plan YM2, the only edge proposed). D08 **consumes** from D07, without re-deriving them (D07 2.7): the arrow sum of m r, U = Σ m r (cos θ, sin θ), with the rotor frame `rotor-ccw-v1` and D07's zero rule; the one-plane correction rule (used once, in D08-A002 and P107); and the knife-edge result that a disc with U = 0 stays where it is put. The edge is a candidate: D07's API is not frozen, and D08 names no function of it |
| Required prior skills (not edges) | D07's objectives; the moment of a force about a point; a simply supported beam: the share of a load carried by each support (lever rule) |
| Model ownership | D08 owns model `d08-two-plane-balance`, the chapter plan's equation set YE2 (section 2.7). Candidate consumer: D09, which takes the couple phasor as a candidate edge in its revision 0.3 (2.7); no API is frozen |
| Duration | 45 minutes estimated `[New]` (plan section 6, common list), to be replaced by a measured figure |
| Difficulty | intermediate |
| Status in the syllabus | Catalogue N/R2 (`TOPICS.md`), provisional; the syllabus is not approved |
| Subsection IDs | Six canonical sections. Concepts blocks D08-words ("Words and symbols") and `c1` to `c7` (D08-C1 to D08-C7); route overview blocks D08-experiment, D08-solve and D08-assessment; Experiment activities D08-A001 to D08-A003; worked and practice problems D08-P001 to D08-P008; assessment items D08-P101 to D08-P108; figures D08-FIG1 to D08-FIG8; fixtures D08-F0 to D08-F41 |

### 1.2 Objectives

| ID | The learner can | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|---|
| LO1 | Tell from the table of m r and m r × arm, or from the force and couple polygons, whether a shaft is unbalanced, balanced at rest only, or fully balanced | C1, C2, C3 | D08-A001, D08-A002 | P004 (worked); P008 (practice); also P002, P006 | P101, P102 | F5, F6, F12 to F14, F27, F31, F32, F33 |
| LO2 | Find the two balance masses and their angles in two chosen planes, taking moments about one of them, with masses between or outside the planes, by components and by drawing to scale | C2, C4, C5 | D08-A003 | P001, P002, P003 (worked); P005, P006, P007 (practice) | P103, P104 | F0 to F3, F7 to F9, F10 to F13, F16, F19, F24 to F26, F28 to F30, F34, F35 |
| LO3 | Find the force of the shaft on each of its two bearings at a given speed, before and after balancing | C6 | D08-A001, D08-A003 | P001, P004 (worked); P005, P008 (practice); also P003 | P105, P106 | F1, F4, F5, F7, F17, F24, F26, F27, F28, F31, F36, F37, F41 |
| LO4 | Explain why balancing in one plane leaves the shaft shaking, and why two balance planes at the same place cannot work | C3, C5, C7 | D08-A002 | P004 step 6 (worked); P008 part (d) (practice) | P107, P108 | F6, F10, F11, F38, F39 |

LO2's drawing is practised (P002 worked, P006 practice) but not assessed: P103 and P104 ask for numbers only, and P102 assesses drawing both polygons for classification (LO1). The learner wording of LO2 says so.

Excluded content, and why (all pending faculty review FY-1, FY-3, FY-15): anything already taught in D07 (the arrow sum, the one-plane rule, the knife-edge moment and rest position), which D08 only uses; removing material instead of adding it (D07's rule applies plane by plane; not repeated here); more than two correction planes; reciprocating masses and engine couples (D09); bearings that are not simple supports (fixed or flexible bearings), a bending shaft, whirling and critical speeds (rigid shaft only, YX1); balancing machines and the measurement of the bearing forces (not planned); the gyroscopic couples of a rotor whose axis turns (D12); the rotating unbalance as a forcing of a vibrating mount (V03, V04: no edge proposed, CY-18). They are excluded because the chapter plan places them elsewhere or out of the plan; none is designed here.

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | "A long fan rotor or a crankshaft is spun on a balancing machine that measures the force at each bearing." `[New]` (plan 6.2 heading 1; FY-14) |
| Driving question | "The shaft does not roll on knife edges. Why does it still shake when it spins?" |
| Weak-learner scaffolds | One shaft met throughout (three masses, planes L and M at 100 and 700 mm, bearings at 0 and 800 mm, 900 rev/min); the side view and the end view always side by side; a table with one row per mass and the columns m, r, θ, z, arm, m r, m r × arm, filled before any drawing; the couple polygon always drawn first, then the force polygon, each at a fixed printed scale (YP1, YP2); the sign rule for the arm said in words ("a mass on the far side of the reference plane draws its arrow the other way"); one sentence after each action; units always written; directions in words on screen, signed angles in More (YC7); hint ladders of two rungs in Solved problems and three rungs in the construction |
| Transfer goal | D09 uses the same couple idea for the cranks of an in-line engine (its own equation set YE4). P003 and P007 put masses outside the planes and change the reference plane; P004 and P008 meet a shaft that passes the knife-edge test and still needs two corrections |

Likely misconceptions `[Memory]` (plan 6.2 heading 3), each corrected where named:

| Tag | Wrong idea | Corrected in |
|---|---|---|
| M-a | Balanced at rest means balanced when running | C3, D08-A001, P004, P008, P101 shaft B, P106 |
| M-b | One correction plane is enough if the masses are close together | C3, D08-A002, P107 |
| M-c | The corrections must go in the planes of the masses | C4, P001 (masses in four planes, corrections in two others), P003 |
| M-d | The answer depends on which plane the moments are taken about | C5, P007, P104, fixture F2 |
| M-e | A couple can be cancelled by a single mass | C3, C7, P108 |

### 1.4 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | **BLOCKED** | No source opened. Every numerical answer in this file is new and `[Derived]`: classification **replaced** (no source answer exists to retain or correct) |

Source intake (T0) is BLOCKED: the private lecture notes are not in the repository and no textbook was available (plan 0.3, FY-1). Nothing restricted is in public Git (AGENTS.md rule 5). If the notes contain different problems, notation or answers, rows are added to 5.4 and the numbers are re-run through `reference/d08_reference.py`.

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | Model `d08-two-plane-balance`, version 0.1.0 (draft), owner D08, candidate dependency D07 (2.7). **Exact for this model** (YX1): every output is a closed form of the stated sums. Swept model (master S2) with query coordinate the rotor angle φ |
| Geometry | Convention `rotor-ccw-v1` (D07 2.1, plan YC1), with the axial coordinate z along the shaft axis +z (plan YC1, YC2): θ of each mass measured on the rotor from its reference mark, counter-clockwise seen from the +z end; φ the angle of the reference mark from the fixed +x axis. The side view has z increasing to the right; the end view is seen from the +z end. Correction planes L (the smaller z) and M (the larger z); bearings A (the smaller z) and B. z is measured from any fixed datum on the shaft: only differences of z enter (fixture F3). Figure D08-FIG1 |
| Assumptions | `Idealised` (YX1): a rigid shaft that does not bend (well below its first critical speed); point masses, each in a plane at right angles to the shaft; the bare shaft balanced; constant speed; two simple bearings that carry radial force only and no moment; the axial position of each bearing is the point where its force acts. The bearing loads are the forces of the shaft on its bearings caused by the masses turning; the steady weight of the rotor is not part of them. Every number is a property of that model, not a measurement |
| Inputs | Table 2.2 |
| Equations | Derivation 2.4; final expressions 2.5. No approximate variant |
| Outputs | Table 2.5, with per-quantity validity |
| Method | Closed form. The force phasor U (D07's arrow sum, consumed) and the couple phasor U_z = Σ m r (z − z_ref)(cos θ, sin θ) are **component sums** with compensated summation, never a polygon walked arrow by arrow (D07 2.1). The corrections are found from the moment equation about the reference plane (2.4 (6)); the bearing loads from the lever shares of every mass (2.4 (9)). `solve` evaluates the run outputs once; `query(φ)` turns the run's phasors through φ. No iteration, root search or time stepping; work per query is proportional to the number of masses (at most 8 with the two trial masses) |
| Boundary | 2.6: invalid inputs with their own sentences; coincident correction planes and coincident bearings (`singular`); a correction too heavy for the model (`infeasible`); the balanced states (zero rules, 2.3); a mass in the reference plane; the shaft at rest. No events, no branches |
| Sampling | 2.8: as D07: φ in radians, 0 ≤ φ ≤ 2π inclusive, 2π identical to 0; export grid every 5° |
| Verification | Independent references `ch06_d07_d12_reference.py` (phasor against samples) and `reference/d08_reference.py` (routes comp, cplx, lever, refM, samples, ratio). Fixtures 5.1; tolerance 5.1 header; largest disagreements 5.2 |

### 2.2 Inputs of the model

All values SI inside the model (master S1). The model rejects missing, non-finite, unknown and out-of-domain values (master S2). Bounds marked `[New]` are proposals of this file, chosen to contain every case of the lesson with room to spare, and to stay inside D07's domain for the masses; they are test bounds, not physical limits.

| Key | Symbol | Meaning | SI unit (display) | Allowed range, inclusive unless stated | Default (preset) |
|---|---|---|---|---|---|
| `masses` | — | the masses fixed to the shaft, in the order listed | list | 1 to 6 entries `[New]` (as D07) | the three below |
| `masses[i].massKg` | m_i | one mass | kg | 0 < m ≤ 100 (as D07) | 1.2, 1.0, 0.8 |
| `masses[i].radiusM` | r_i | its distance from the axis | m (mm) | 0 ≤ r ≤ 2 (as D07) | 0.100, 0.120, 0.150 |
| `masses[i].angleRad` | θ_i | its angle on the rotor from the reference mark, counter-clockwise | rad (degrees) | 0 ≤ θ < 2π | 0, 2π/3, 25π/18 (0°, 120°, 250°) |
| `masses[i].axialM` | z_i | the axial position of its plane | m (mm) | −3 ≤ z ≤ 3 `[New]` | 0.200, 0.400, 0.600 |
| `planes.lM`, `planes.mM` | z_L, z_M | axial positions of the correction planes L and M | m (mm) | −3 ≤ z ≤ 3; z_L < z_M (z_L = z_M is the `singular` state of 2.6) | 0.100, 0.700 |
| `correctionRadii.lM`, `correctionRadii.mM` | r_L, r_M | radius of the balance mass in each plane | m (mm) | 0 < r ≤ 2 `[New]` | 0.125, 0.125 |
| `bearings.aM`, `bearings.bM` | z_A, z_B | axial positions of bearings A and B | m (mm) | −3 ≤ z ≤ 3; z_A < z_B (z_A = z_B is `singular` for the bearing outputs) | 0, 0.800 |
| `speedRadPerS` | ω | shaft speed, counter-clockwise seen from +z | rad/s (rev/min with rad/s beside, YS1) | 0 ≤ ω ≤ 1000 (as D07) | 94.24777960769379 (900 rev/min; d08:L27) |
| `referenceM` | z_ref | the plane about which the couple phasor is shown | m (mm) | −3 ≤ z ≤ 3; optional | z_L |
| `trial.l`, `trial.m` | m_tL, θ_tL; m_tM, θ_tM | optional balance masses placed by the learner in plane L at r_L and in plane M at r_M, keys `massKg`, `angleRad` | kg, rad | 0 < m ≤ 100; 0 ≤ θ < 2π; each optional | absent (A002 sets `trial.l` to 0.16733902607550408 kg at 155°, d08:L76; A003 sets both to the exact masses, 2.5) |

Cross-field constraints: z_L < z_M, z_A < z_B; the trial masses do not count toward the six masses. Solver configuration: exactly `{ modelD07: "0.1.0" }`, the version of the one-plane model the run used; anything else, the empty record included, is `unsupported`. 1 rev/min = π/30 rad/s. No gravity value is used by this model: the knife-edge result is D07's (YD-4 not relied on).

### 2.3 Natural scales and the zero rules

Scales of a case (with the trial masses included when present): S = Σ m r (kg·m), as D07; ℓ = z_M − z_L, the plane gap; S_z = Σ m r |z − z_ref| + S ℓ (kg·m², the length of the couple polygon's arrows plus a term that keeps it positive when every arm is zero); S_c = Σ m r (|z − z_L| + |z_M − z|)/ℓ (kg·m, the sum of the lever shares of 2.4 (8), equal to S when every mass lies between the planes).

Whose masses (revision 0.5): the shaft's own quantities and their zero rules take S, S_z and S_c over its masses alone; the residual quantities take the same scales with the trial masses included.

**Zero rules** `[New]`, the same factor as D07's (D07 2.3): the masses are **force balanced** when |U| ≤ 1 × 10⁻¹² S (D07's rule, consumed unchanged); **couple balanced** about z_ref when |U_z| ≤ 1 × 10⁻¹² S_z; a correction is **zero** when its size is ≤ 1 × 10⁻¹² S_c; a bearing force is **zero**, and so has no angle, when ω = 0 or |F|/ω² ≤ 1 × 10⁻¹² S_b, with S_b = Σ m r (|z − z_A| + |z_B − z|)/(z_B − z_A), the lever shares with the bearings as the supports (revision 0.5). Rounding of the component sums is 3.9 × 10⁻¹⁸ kg·m² for a fully balanced pair (d08:L220) and at most 2.8 × 10⁻¹⁶ of the scale for any correction (d08:L783), four orders below the limits. Display rule as D07: a value below 1 × 10⁻⁹ of its natural scale shows as "0" with the word "balanced"; the export keeps the computed value.

### 2.4 Derivation `[Memory]` (signed, SI)

**The rotating pulls.** At rotor angle φ, mass i at radius r_i, angle θ_i and axial position z_i pulls the shaft outward with ω² m_i r_i (cos(θ_i + φ), sin(θ_i + φ), 0), acting at the point (r_i cos(θ_i + φ), r_i sin(θ_i + φ), z_i) (D07 2.4). As in D07 every pull turns with the rotor, so it is enough to work at φ = 0 and turn the result through φ.

**Force balance (consumed).** The total pull is ω² U turned through φ, with U = Σ m_i r_i (cos θ_i, sin θ_i) (D07 2.4).

**Moment balance.** About the point of the axis in a plane z_ref, the pull of mass i has moment (z_i − z_ref) e_z × F_i, because the radial part of the position vector is parallel to F_i. With e_z × (F_x, F_y, 0) = (−F_y, F_x, 0), the total moment is

  M(φ) = ω² × (the vector U_z turned through φ + 90°), with U_z = Σ m_i r_i (z_i − z_ref)(cos θ_i, sin θ_i),  (1)

the **couple phasor** in kg·m². U_z points along the masses' own directions weighted by their **signed arm** z_i − z_ref; the moment it causes is a quarter turn ahead of it (plan YQ5). Size of the moment: ω² |U_z| (N·m). A mass on the −z side of the reference plane has a negative arm: its arrow in the couple polygon points opposite to the mass. A mass in the reference plane has zero arm and adds no couple.

**Moving the reference plane.** For another plane z′,

  U_z(z′) = U_z(z_ref) − U (z′ − z_ref).  (2)

So the couple phasor depends on the plane chosen unless U = 0; then it is the same about every plane and is the shaft's **couple** (fixtures F2, d08:L32 to L37).

**Balance.** The shaft sends no force and no moment to its bearings, at every φ and every ω, exactly when

  U = 0 and U_z = 0  (3)

(about any one plane, by (2)). U = 0 alone is **static balance** (D07: the shaft stays where it is put on knife edges). U = 0 and U_z = 0 together is **dynamic balance** (plan YQ2). A shaft can be balanced at rest only: U = 0, U_z ≠ 0. It then sends a pure couple of size ω² |U_z| to its bearings, which no single added mass can cancel: one mass adds to U as well as to U_z, so it would undo the static balance.

**Two-plane correction.** Masses with m r arrows C_L in plane L and C_M in plane M are added (each C a vector in kg·m: m_L r_L at its angle). Condition (3) for the corrected shaft, with moments about z_ref, gives two vector equations:

  C_L + C_M = −U,  C_L (z_L − z_ref) + C_M (z_M − z_ref) = −U_z(z_ref).  (4)

Their solution, for ℓ = z_M − z_L ≠ 0, is

  C_M = (−U_z(z_ref) + U (z_L − z_ref))/ℓ,  C_L = −U − C_M.  (5)

With moments about L (z_ref = z_L, plan YC2) this is the taught route:

  C_M = −U_z(z_L)/ℓ,  C_L = −U − C_M,  (6)

that is, the couple polygon about L is closed by C_M ℓ, then the force polygon of the masses and C_M is closed by C_L. With moments about M the roles change: C_L = U_z(z_M)/ℓ, then C_M = −U − C_L (P007, P104). By (2) every choice of z_ref gives the same C_L and C_M (fixture F2: changes 2.8 × 10⁻¹⁷ to 5.1 × 10⁻¹⁷ kg·m, d08:L33 to L37). The masses are m_L = |C_L|/r_L at the angle of C_L and m_M = |C_M|/r_M at the angle of C_M; as in D07 only the products m r are fixed.

**The lever rule.** Expanding (6), each mass's own arrow p_i = m_i r_i (cos θ_i, sin θ_i) is shared between the planes like a load on a beam supported at L and M:

  C_M = −Σ p_i (z_i − z_L)/ℓ,  C_L = −Σ p_i (z_M − z_i)/ℓ.  (7)

A mass between the planes is shared in two positive parts that add to p_i. A mass outside the planes gets a share larger than itself in the nearer plane and a negative share in the farther one: at z = −100 mm with planes at 0 and 500 mm the shares are 1.2 and −0.2 (fixture F19, d08:L239). A mass in plane L needs no correction in M; with every mass in L, C_M = 0 and C_L = −U, D07's one-plane rule (F12). The sum of the share sizes is the scale S_c,

  S_c = Σ |p_i| (|z_i − z_L| + |z_M − z_i|)/ℓ.  (8)

**Bearing loads.** The bearings A and B carry the rotating pulls as a simply supported beam carries loads, so the forces of the shaft on the bearings are, at φ = 0,

  F_B = ω² Σ p_i (z_i − z_A)/(z_B − z_A),  F_A = ω² U − F_B,  (9)

both turning with the rotor. Their sizes are constant over a turn. When the bearings are the correction planes, F_A = −ω² C_L and F_B = −ω² C_M: each bearing feels ω² times its plane's correction (P001). For a shaft balanced at rest only, F_A = −F_B: the two bearings are pushed with equal forces in opposite directions, |F_A| = ω² |U_z|/(z_B − z_A) (P004, A001). After a two-plane correction both are zero at every speed.

**Coincident planes.** With z_L = z_M, (4) asks two masses in one plane to give a couple: their moment about that plane is zero, so a solution exists only if the shaft's moment about that plane is already zero, and then any split of −U between them works. In both cases there is no unique answer: `singular` (plan YM3). As the planes close up, (5) makes the masses grow as 1/ℓ: on the preset, 0.571 and 0.488 kg at a 600 mm gap, 3.19 and 3.10 kg at 100 mm, 31.5 kg at 10 mm, 315 kg at 1 mm (d08:L171 to L174). Coincident bearings (z_A = z_B) cannot carry a moment: the bearing loads are `singular`, while the corrections are unaffected.

### 2.5 Outputs

| Output | Definition | Unit (display, YS5) | Validity |
|---|---|---|---|
| `massRadius[i]` | m_i r_i and its components (D07) | kg·m (kg·mm) | valid |
| `arm[i]` | z_i − z_ref, signed | m (mm) | valid |
| `massRadiusArm[i]` | m_i r_i (z_i − z_ref) and its components | kg·m² (kg·mm²) | valid |
| `sumMassRadius` S, `coupleScale` S_z, `correctionScale` S_c | 2.3, of the masses without trial masses | kg·m, kg·m², kg·m | valid; S_c `singular` with the planes, `d08.planes-coincide` (revision 0.5) |
| `unbalanceX`, `unbalanceY`, `unbalance`, `unbalanceAngle`, `forceBalanced` | D07's U, its size, angle and zero rule (consumed) | kg·m (kg·mm); degrees | angle `underdetermined` when force balanced (D07) |
| `referenceZ` | z_ref | m (mm) | valid |
| `coupleX`, `coupleY`, `couple` | U_z about z_ref and its size | kg·m² (kg·mm², 3 s.f.) | valid |
| `coupleAngle` | angle of U_z | rad (degrees, one decimal) | `underdetermined` when couple balanced, reason "there is no couple to point anywhere" |
| `coupleBalanced` | zero rule on U_z | boolean | valid |
| `balanceState` | `fully-balanced` (force and couple balanced), `balanced-at-rest-only` (force balanced only), `unbalanced` (force not balanced) | enumeration | valid. With U ≠ 0 the couple about one particular plane can be zero; the state is still `unbalanced` |
| `correctionL`, `correctionM` | C_L, C_M of (5): components and size | kg·m (kg·mm) | `singular` when z_L = z_M, code `d08.planes-coincide` |
| `correctionMassL`, `correctionMassM` | \|C_L\|/r_L, \|C_M\|/r_M | kg (3 s.f.) | `infeasible` above 100 kg (a mass within 1 × 10⁻¹² of the limit counts as 100 kg, revision 0.5), code `d08.correction-too-heavy`; 0 when the correction is zero; `singular` with the planes |
| `correctionAngleL`, `correctionAngleM` | angles of C_L, C_M | rad (degrees, one decimal) | `underdetermined` when that correction is zero, reason "no balance mass is needed in this plane" |
| `bearingForceA`, `bearingForceB` | F_A, F_B of (9) at φ = 0: components, size, angle on the rotor | N (3 s.f.); degrees | `singular` when z_A = z_B, code `d08.bearings-coincide`; angle `underdetermined` when the size is zero (rounding only) |
| `coupleMoment` | ω² \|U_z\| about z_ref; when force balanced it is the shaft's couple, the same about every plane | N·m (3 s.f.) | valid |
| `residual…` | U′, U_z′, F_A′, F_B′ with the trial masses included, and the flags `residualForceBalanced`, `residualCoupleBalanced` | as above | omitted without a trial mass |
| query `massPositions[i]` | (r_i cos(θ_i + φ), r_i sin(θ_i + φ), z_i) | m (mm) | valid for 0 ≤ φ ≤ 2π |
| query `bearingForceA`, `bearingForceB`, `totalForce` | F_A, F_B, ω² U turned through φ | N (components, size and, revision 0.5, the direction in the fixed frame: the "toward 116°" of section 4) | as above; bearing forces `singular` with the bearings; angle `underdetermined` for a zero force |
| query `coupleVector` | the moment (1) about the axis point in plane z_ref | N·m (components, size and direction) | as above; angle `underdetermined` when couple balanced or at rest |
| query `trialMassPositions` (revision 0.5) | the trial masses at radius r_L or r_M, turned through φ, in their planes | m (mm) | omitted without a trial mass |
| query `residual…` | the same with the trial masses | N, N·m | trial mass present |

Learner sentences give sizes with directions in words ("in opposite directions", "on the far side of plane L"); signed values, components and arms appear only in More and in Solved problems (YC7).

### 2.6 Invalid, boundary and degenerate states (exact sentences, draft `[New]`)

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| Mass not positive | m ≤ 0 for a mass or a trial mass | `invalid-input`, `d08.mass-not-positive` | "A mass must be more than zero." |
| No masses or too many | 0 entries, or more than 6 | `invalid-input`, `d08.mass-count` | "Give from one to six masses." |
| Zero correction radius | r_L = 0 or r_M = 0 | `invalid-input`, `d08.correction-radius-zero` | "A balance mass on the axis adds nothing, so it cannot balance anything. Choose a radius greater than zero in each plane." |
| Planes in the wrong order | z_L > z_M | `invalid-input`, `d08.plane-order` | "Plane L is the one nearer the left end: give it the smaller position along the shaft." |
| Bearings in the wrong order | z_A > z_B | `invalid-input`, `d08.bearing-order` | "Bearing A is the one nearer the left end: give it the smaller position along the shaft." |
| Negative speed | ω < 0 | `invalid-input`, `d08.speed-negative` | "Give the speed as a size. In this topic the shaft turns counter-clockwise, seen from the right-hand end." |
| Outside the range | any other value outside 2.2 | `invalid-input`, `d08.out-of-range`, with the field | "Choose a {quantity} from {low} to {high} {unit}." (angles: "Give the angle from 0° up to, but not including, 360°.") |
| Not a number, missing or unknown key | non-finite, absent or extra key; a rotor angle that is not finite (revision 0.5) | `invalid-input`, `d08.not-valid` | "Enter a number for {quantity}." |
| Snapshot of another model or setting (revision 0.5) | `solverConfig` not `{ modelD07: "0.1.0" }`, or another topic, model, model version, schema version or convention | `unsupported`, `d08.unsupported-snapshot` | Not reachable by a learner: "This saved case was made for a model, version or setting that this page does not have." |
| **Coincident correction planes** (a zero-length arm between L and M) | z_L = z_M, or a gap so small that the shares are not finite numbers (revision 0.5; the same for the bearings) | run `valid` for U, U_z, the state and the bearing loads; `correctionL`, `correctionM` and their masses and angles `singular`, `d08.planes-coincide` | "Two balance masses in the same plane can only add a force there; they cannot make a couple. Move the planes apart." |
| Correction too heavy | m_L or m_M > 100 kg (planes very close, or a very small radius) | run `valid`; that mass `infeasible`, `d08.correction-too-heavy` | "The balance mass in plane {L or M} would have to be {m} kg, beyond the 100 kg limit of this model. Move the planes apart or use a larger radius." (The sentence names no cause: a small radius, or planes far from the masses, can also exceed the limit, F18.) {m} has three figures, or as many more as it takes to read above 100 ("100.003 kg" on F18); a mass too large to be a number reads "immeasurably large" (revision 0.5) |
| Coincident bearings | z_A = z_B | run `valid`; bearing outputs `singular`, `d08.bearings-coincide` | "A shaft on one bearing cannot carry a couple. Put the bearings at different places." |
| **Already balanced** | force and couple balanced | run `valid`; `balanceState` `fully-balanced`; corrections 0 with angles `underdetermined`; bearing loads rounding only, displayed 0 | "These masses already balance each other, at rest and running: no balance masses are needed, and the bearings feel no force at any speed." |
| **Balanced at rest only** (static without dynamic balance) | force balanced, couple not | run `valid`; `balanceState` `balanced-at-rest-only` | "This shaft stays where it is put on knife edges, but it is not balanced when it runs. At {N} rev/min the bearings are pushed {F} N each, in opposite directions." |
| Unbalanced | force not balanced | run `valid`; `balanceState` `unbalanced` | "This shaft rolls on knife edges until its heavy side is at the bottom, and it shakes when it runs." |
| **Zero couple arm** (a mass in the reference plane) | z_i = z_ref | run `valid`; the mass adds no couple | More only: "This mass is in the reference plane, so it adds no couple arrow." When every mass is in plane L: C_M is 0 and the sentence is "All the masses are in plane L: one balance mass in plane L is enough." (F12) |
| No correction needed in one plane | that correction meets the zero rule (F12, F13) | run `valid`; that mass 0, its angle `underdetermined` | "No balance mass is needed in plane {L or M}." |
| After trial masses | trial masses present | run `valid` | "The bearings feel {F_A′} N and {F_B′} N." With both residual flags true: "Both bearings feel no force: both polygons close." |
| Shaft at rest | ω = 0 | run `valid`; bearing loads 0 exactly (d08:L237) | "At rest the masses pull nothing outward. Spin the shaft to feel the forces." |
| Query outside the turn | φ < 0 or φ > 2π | query `unsupported`, `d08.rotor-angle-out-of-range` | Not reachable by a learner; export and tests only: "The rotor angle must be from 0° to 360°." |

There are **no events** and **no branches**; the singular states are a property of the input (the plane or bearing gap), never reached during a run. No quantity without a value is shown as 0°: the angles of a zero phasor or a zero correction are `underdetermined` (master U5, plan YM3). With an invalid input the previous run is labelled "Previous result" and grading and export of the current case are disabled (master U4, S3). In the Experiment no free entry exists, so only the balance states and the trial-mass sentences occur there.

### 2.7 What D08 owns, consumes, and who may consume it (candidate, not frozen)

D08 owns exactly these equations (plan YE2; master P2: one owner per shared equation):

1. The couple phasor U_z = Σ m r (z − z_ref)(cos θ, sin θ) with its signed arm, the reference-plane rule (2), the couple zero rule of 2.3, and the moment it causes, a quarter turn ahead (1).
2. The classification of a shaft as unbalanced, balanced at rest only, or fully balanced (static and dynamic balance, condition (3)).
3. The two-plane correction (5) and (6), its independence of the reference plane, the lever rule (7), and the singular and infeasible states of coincident and close planes.
4. The forces of a rigid shaft on two simple bearings (9) caused by rotating masses, before and after correction.

D08 consumes from D07 (candidate edge, approval at the start of D08's cycle, master Q3): the arrow sum U and the rotor frame `rotor-ccw-v1` (D07 2.7 item 1), D07's force zero rule, and the one-plane rule (D07 2.7 item 2), used only for D08-A002 and P107. D08 does not re-derive them; its model uses D07's sum once D07's API is approved, and its reference script recomputes them independently only to check. D07's total force ω² U (D07 2.7 item 3) is the sum F_A + F_B of (9) and is checked in D08's tests (5.2). The knife-edge behaviour of a shaft with U = 0 is D07's; D08 adds no weight moment.

Candidate public API (logical names under master S2; nothing frozen): `validate(rawSI)`, `solve(snapshot)`, `query(run, phiRad)`; revision 0.5 adds `sumCouple(arrows, referenceM, scaleExtra)` (item 1) and `onePlaneBalance(params)` (the trial mass of D08-A002 and D08-P107). The draft model takes D07's `sumArrows`, zero rule, `correctionFor` and convention name through D07's exported API, which is not yet approved. Snapshot: topicId `D08`, modelId `d08-two-plane-balance`, modelVersion `0.1.0`, schemaVersion 1, conventionId `rotor-ccw-v1`, solverConfig `{ modelD07: "0.1.0" }`.

Candidate consumers (revision 0.3): none is proposed by the plan (YM2). This file **offers** item 1 to D09 (D09 5.5-F8), and D09 revision 0.3 takes it up as a candidate edge (not yet confirmed by the owner or the edge review): the arm-weighted arrow sum Σ w (z − z_ref)(cos α, sin α) with weights w ≥ 0 (w = m r here; unit weights for D09's crank directions), signed arms, the reference-plane rule (2), no count limit (the six-mass limit of 2.2 belongs to D08's `validate` of its lesson cases, not to the sum), D09's own zero rule for its own scale, and the same counter-clockwise sense. D09 revision 0.3 takes it, which adds the candidate edge D08 to D09; the consolidation YB-2 and the owner confirm it.

**Boundary with D12.** D08 owns the split between two bearings of the rotating pulls of rotating masses (item 4), including its couple case, ω² |U_z|/(z_B − z_A) at each bearing: loads that turn with the shaft, weight excluded. D12 keeps its gyroscopic bearing pair (the moment divided by the span, with half the weight on each bearing, fixed in the vehicle's frame). D12 does not cite D08 and builds on M01 only, so no edge from D08 to D12 is proposed. The statics fact that a couple on two bearings a span apart gives couple ÷ span at each is a prerequisite skill (1.1), not a topic's model; if the consolidation wants one shared owner for it, it belongs in a `src/shared` primitive (master P2).

D08 does **not** own: anything of D07 above; reciprocating forces and engine couples (D09); gyroscopic couples (D12); the shaking force of a linkage (D10).

### 2.8 Sampling, cursor and query policy

As D07 2.8, with the shaft in place of the disc: query coordinate φ in radians, 0 ≤ φ ≤ 2π inclusive, 2π returns exactly the values at 0 (seam; direct evaluation differs by 3.0 × 10⁻¹³ N, d08:L885). Playback one display revolution every 4 s at every speed `[New]`, badge "Shown slowed: the real shaft turns at {N} rev/min."; display angle from the clock, never accumulated per frame (master U4). Cursor: the rotor angle, following playback, the step buttons in More (±5°) and exact entry. Export grid: φ = 0 to 360° in 72 steps of 5°, both endpoints included (73 rows), plus the cursor row. No interpolation; no numerical method, so no convergence test (the seam F41 and order-independence F16 are tested instead).

## 3. Teaching content and experiment design

**Learner text (Phase B).** `draft/content.md`, content version D08-content-0.2: Overview, block D08-intro with D08-FIG1; Concepts, blocks D08-words and D08-C1 to D08-C7 with D08-FIG2 to D08-FIG8; Experiment, D08-A001 to D08-A003; Solved problems, D08-P001 to D08-P008; Assessment, D08-P101 to D08-P108; Recap, D08-summary. This section stays the design authority; where the manuscript and this section differ, this section rules until a review says otherwise.

### 3.1 Overview (route `intro`)

- **Application and question.** The balancing machine (1.3); the driving question. Figure D08-FIG1 (original, procedural): the preset shaft in side view (bearings A and B as triangles at 0 and 800 mm, planes L and M as dashed lines at 100 and 700 mm, the three masses at 200, 400 and 600 mm with their labels) beside the end view (the masses at their angles, the reference mark, +x and the counter-clockwise arrow).
- **Prerequisite refresher.** One sentence and a link: "In Rotating mass balance: one plane you added m r as arrows and closed the polygon with one balance mass. Here the masses are spread along a shaft."
- **Outcomes.** The four objectives of 1.2 in learner words. **Effort.** "About 45 minutes."
- **Primary action.** Start experiment; secondary link: Concepts.

### 3.2 Concepts (route `concepts`), in dependency order

First a short "Words and symbols" list (block D08-words: m, r, θ, z, reference plane, arm, ω, U, U_z, couple, L and M, A and B, force on a bearing). Each block: key statement (draft `[New]` wording of `[Memory]` content), figure, misconception corrected, prediction prompt; the prompt stands before the text that answers it. Every figure is a still of the Experiment shaft or a drawing in the same style (original, procedural, no textbook figure).

| ID | Block | Key statement | Figure | Misconception | Prediction prompt (optional, unmarked) |
|---|---|---|---|---|---|
| D08-C1 | Balanced at rest, still shaking | "Two equal masses, opposite each other but at different places along the shaft, have no unbalance: the shaft stays put on knife edges. But when it spins, the two outward pulls are at different places, so together they try to tip the shaft end over end: one bearing is pushed one way while the other is pushed the opposite way." | D08-FIG2: side view of the A001 pair turned a quarter turn (rotor angle 90°), so that the masses lie above and below the axis: 1.0 kg at 100 mm at 200 mm and 600 mm, their pulls, and the two bearing forces of 444 N, up at A and down at B (d08:L66, L67) | M-a | "These two masses balance on knife edges. Will the bearings feel anything when the shaft spins?" |
| D08-C2 | The arm, and the arrow m r × arm | "Pick a reference plane. For each mass, multiply m r by its distance from that plane, the arm. Draw m r × arm as an arrow in the direction of the mass, but turn it round if the mass is on the far side of the plane (a negative arm). These arrows, added head to tail, make the couple polygon. A mass in the reference plane draws no arrow." | D08-FIG3: the preset table (m, r, θ, z, arm, m r, m r × arm) and its couple polygon about L at "10 units = 10 000 kg·mm²" (arrows 12, 36, 60 units; d08:L132, L133) | — | "A mass sits to the left of the plane you measure from. Will its arrow point the same way as the mass, or the opposite way?" |
| D08-C3 | Static and dynamic balance | "The force polygon closes: the shaft is balanced at rest. The couple polygon also closes: it is balanced running too. A shaft whose force polygon closes but whose couple polygon does not is balanced at rest only. One balance mass cannot fix that: it would reopen the force polygon." | D08-FIG4: three small pairs of polygons: neither closed, the force one closed, both closed | M-a, M-b, M-e | "If the force polygon closes, must the couple polygon close too?" |
| D08-C4 | Two planes: couple first, then force | "Take moments about plane L. The balance mass in L has no arm, so it adds nothing to the couple polygon. Close the couple polygon with one more arrow: that arrow, divided by the distance from L to M, is m r for plane M. Then add that m r arrow to the force polygon and close it: the closing side is m r for plane L. The balance masses can go in any two planes you choose, not in the planes of the masses." | D08-FIG5: the preset's couple polygon closed by C_M ℓ, then its force polygon with C_M closed by C_L (d08:L132 to L137) | M-c | "Which balance mass do you find first if you take moments about L?" |
| D08-C5 | Any reference plane gives the same answer | "Take moments about M instead and you find the L mass first. The couple polygon looks different, but the two balance masses come out the same. Each mass is shared between the two planes like a load on a beam: a mass outside the planes puts more than itself on the nearer plane and a pull the other way on the farther one." | D08-FIG6: the preset's couple polygons about L and about M side by side, with the same two balance masses (d08:L32 to L37) | M-d | "Taking moments about M instead of L: will the balance masses change?" |
| D08-C6 | The force on each bearing | "Each bearing carries part of every pull, as the supports of a beam carry a load. When the bearings are in the correction planes, each bearing feels ω² times that plane's balance m r. After balancing, both bearings feel nothing at any speed." Worked in the text by sharing each pull: shares on B 0.250, 0.500, 0.750; B 44.84 kg·mm at 226.7°, A 55.13 kg·mm at 25.5° (d08x:L143 to L150). D08-FIG8: the preset on its bearings, 490 N at A and 398 N at B with their directions, then nothing after balancing (d08:L28 to L30) | — | "After two-plane balancing at 900 rev/min, what happens at 1800 rev/min?" |
| D08-C7 | Limits: why two planes, and a rigid shaft | "Two balance masses in the same plane can only add a force: they cannot make a couple. The closer the planes, the heavier the masses: halve the gap and they roughly double. And all of this assumes a stiff shaft that does not bend. Near its whirling speed, the speed at which it starts to bow out and whip round, a long thin shaft bends." The text also corrects "with heavy enough masses, one plane can cancel a couple" | D08-FIG7: the preset's balance masses at gaps of 600, 100 and 10 mm (0.571, 3.19, 31.5 kg; d08:L171 to L173; at 300 mm, 1.09 and 1.01 kg, d08x:L9) | M-e | — |

### 3.3 Experiment (route `experiment`)

One mode with an optional, unmarked guess (plan YN1, working decision YD-7). Controls: Play, Reset this, one activity action, More, Next (five at most). The stage shows the machine drawing (side view with the end view beside it, counted as one figure) and **one** phasor diagram that fills as the learner acts (YN5); which polygon the diagram shows is set by the activity (below), and the other polygon and the table stay in More (finding 5.5-F4). No Plant visit (YN4, YD-6). Policy `2d-only` (4).

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 (D08-A001) | Balanced at rest | "Put the shaft on knife edges, then spin it." | The A001 pair (1.0 kg at 100 mm, 0°, at 200 mm; 1.0 kg at 100 mm, 180°, at 600 mm; d08:L49, L50). Action button Release (knife edges), then Play | After Release: "The shaft stays where it is put." After Play: "Spinning at 900 rev/min, each bearing is pushed 444 N, in opposite directions." (d08:L66, L67, L73). Diagram: the force polygon, closed | The couple polygon about L, U_z = 40 000 kg·mm² (d08:L55, L139); the shaking couple 355 N·m (d08:L69); "The pulls cancel, but they are at different places along the shaft, so together they try to tip it end over end." |
| 2 (D08-A002) | One plane is not enough | "Balance the preset shaft in plane L only, as you did for one plane." | Preset; action button Balance in L (adds 0.167 kg at 125 mm, 155°, in plane L: D07's rule; d08:L76); Play | Before: "The bearings feel 490 N and 398 N." After Balance in L, with no guess and before Play (revision 0.7, 5.5-F35): "The mass is in plane L. Press Play to spin the shaft." and no bearing force is drawn or written. After Play: "The shaft no longer rolls on knife edges, but at 900 rev/min each bearing is still pushed 406 N, in opposite directions." (d08:L28, L29, L97, L98). Diagram: the couple polygon about L, still open; until a guess or Play after Balance in L the screen puts a sentence there saying when it will appear (revision 0.7, 5.5-F44) | U_z left, 36 600 kg·mm², and the couple, 325 N·m (d08:L86, L100); the force polygon, now closed |
| 3 (D08-A003) | Two planes | Before a guess or a turned mass (revision 0.7, 5.5-F35): "Turn the balance masses in planes L and M until both polygons close." After either: "Turn the balance mass in plane M until the couple polygon closes, then the one in plane L until the force polygon closes." | Preset; balance masses of the exact sizes, 0.571 kg in L and 0.488 kg in M at 125 mm (d08:L21, L24), both starting at 0°; plane selector M / L (one selector; the screen lists L first and picks neither until a guess or a pick, revision 0.7, 5.5-F45); drag the selected mass round its plane in whole degrees, or the arrow keys (1°; Shift for 10°); Play optional | Every committed angle: "The bearings feel {F_A′} N and {F_B′} N." At the start (both at 0°): 1080 N and 403 N (d08:L129). Best whole degrees, M at 44° and L at 208°: "The bearings feel 2.33 N and 3.40 N, against 490 N and 398 N before. Both polygons close." (d08:L111, L119, L122) | The exact balance: 0.571 kg at 207.7° in L, 0.488 kg at 43.5° in M (ch:L69 to L72); both polygons; the residual at neighbouring degrees (d08:L107 to L126) |

Task contract:

| ID | Objective | Starting state | Meaningful action and completion (X6) | Feedback | Transfer |
|---|---|---|---|---|---|
| D08-A001 | LO1 (main), LO3 | Paused on knife edges; the pair; 900 rev/min; rotor angle 0; force polygon at "10 units = 20 kg·mm" (arrows 50 units each, closing 0; d08:L138) | Explored after Release and one Play; no score (X7) | The observation sentences with model values | P004, P101, P106 |
| D08-A002 | LO4 (main), LO1 | Paused; preset at 900 rev/min on its bearings; the couple polygon about L at "10 units = 10 000 kg·mm²" (d08:L132, L133); the screen holds it back until a guess or Play (5.5-F44) | Explored after Balance in L and one Play | The observation sentences | P107 |
| D08-A003 | LO2 (main), LO3 | Paused; preset with both balance masses at 0°; selector on plane M; the couple polygon about L shown (the screen shows neither until a guess or a pick, 5.5-F45) | Explored after the closed marker has been shown on both polygons, or after ten committed angles | The sentence of 2.6 after trial masses; the closed markers | P001 to P003, P103, P104 |

Handle details. A003: the selected balance mass moves round its 125 mm circle in whole degrees, wrapping; a drag commits on release and a key press on key-up, each committing one new run (master U4). While plane M is selected the diagram shows the couple polygon about L (the L mass has no arm and does not appear); while plane L is selected it shows the force polygon of the masses and both balance masses. The **closed marker** shows on the couple polygon when the gap is shorter than 0.5 units (500 kg·mm² at "10 units = 10 000 kg·mm²"), which happens at 43° and 44° (346 and 292 kg·mm²; d08:L110, L111), and on the force polygon (at "10 units = 20 kg·mm") below 0.5 units (1 kg·mm), which with M at 44° happens only at 208° (0.168 kg·mm; d08:L119). Both closed markers therefore show at three whole-degree settings, (L, M) = (207°, 43°), (208°, 43°) and (208°, 44°), with bearing loads 6.22 and 3.55 N, 3.47 and 4.88 N, and 2.33 and 3.40 N (d08x:L24 to L27); the last is the smallest. The exact angles, 43.542° and 207.706°, are not on the whole-degree grid (finding 5.5-F1). The guess, where offered, is a choice of three before Play, never marked (X5): A001 "nothing / each bearing pushed the same way / the bearings pushed opposite ways"; A002 "quiet / still shaking"; A003 "the L mass first / the M mass first / either".

### 3.4 Solved problems (route `solve`)

Distinct numerical methods taught, each with at least one worked and one unseen practice case (master L2):

| Method | Worked | Practice |
|---|---|---|
| M1 Two-plane correction by the table and components, moments about L | P001 | P005 |
| M2 Two-plane correction by drawing the couple polygon, then the force polygon, to scale (learner construction, 3.7) | P002 | P006 |
| M3 Masses outside the planes, and moments about another plane (signed arms, reference-plane choice) | P003 (step 7: moments about plane M) | P007 |
| M4 Bearing loads at a speed, before and after correction | P001 step 6, P004 step 5; sharing each pull between bearings that are not in the balance planes is worked in C6 | P005 step 6, P008 part (c); no practice case shares pulls between such bearings (5.5-F20) |
| M5 Classifying a shaft (unbalanced, balanced at rest only, fully balanced) and the couple of a statically balanced shaft | P004 | P008 |

Mapping of the chapter plan's case names (finding 5.5-F2):

| Plan name (6.2) | This file | Role |
|---|---|---|
| D08-W1 | D08-P001 | worked, M1, M4 |
| — (new) | D08-P002 | worked, M2 |
| D08-W2 | D08-P003 | worked, M3 |
| — (new) | D08-P004 | worked, M5, M4 |
| D08-P1 | D08-P005 | practice, M1, M4 |
| — (new) | D08-P006 | practice, M2 |
| — (new) | D08-P007 | practice, M3 |
| D08-P2 | D08-P008 | practice, M5, M4 |
| heading 10 blueprint, LO1 to LO4 | D08-P101 to D08-P108 | assessment, two per objective |
| heading 7, activities 1 to 3 | D08-A001 to D08-A003 | Experiment |
| heading 5, preset and activity rows | fixtures D08-F1 to D08-F9 | — |
| starter section 5 | fixture D08-F0 | — |
| heading 5, last row (coincident planes) | fixture D08-F10 | — |

All are `[New]` cases: source disposition **replaced**, no source. Difficulty: P004, P008 introductory; the others intermediate. Each worked case shows given and unknown, the side and end views, the table, the principle, substitutions with units, the signed result and its meaning, revealed step by step. Each practice case has an empty first answer, Check, a two-rung hint, retry and the full solution on request (master U8). Answers are checked with the rule of 3.6, graphical readings with the rule of 3.7. The table values printed in the steps (4 s.f.) are at d08:L702 to L745. P001, P003, P005 and P008 open their exact case in the Experiment view (A003's handle then works on it); the others have no lab link. P005 and P008 offer the link only after a right answer or the shown solution.

**D08-P001 (worked; M1, M4; plan W1).** Four masses: 2.0 kg at 120 mm, 0°, at 150 mm along the shaft; 1.5 kg at 100 mm, 90°, at 300 mm; 1.8 kg at 80 mm, 200°, at 450 mm; 1.0 kg at 140 mm, 300°, at 600 mm. Correction planes at the bearings, L at 0 and M at 750 mm; balance radius 150 mm; 600 rev/min. Find the balance masses and the bearing loads before balancing.
1. Table, moments about L (arm = z − 0): m r 240, 150, 144, 140 kg·mm; m r × arm 36 000, 45 000, 64 800, 84 000 kg·mm² (d08:L245 to L248; ch:L89 to L92).
2. Couple components: x 36 000 + 0 − 60 890 + 42 000 = 17 110; y 0 + 45 000 − 22 160 − 72 750 = −49 910 kg·mm² (d08:L704, L705, L253). U_z = 52 760 kg·mm² at 288.92° (d08:L254; ch:L94).
3. C_M = −U_z/ℓ = 52 760/750 = 70.35 kg·mm at 288.92° − 180° = 108.92°: m_M = 70.35/150 = 0.469 kg (d08:L260, L261; ch:L97, L98).
4. Force components: x 240.00 + 0 − 135.32 + 70.00 = 174.7; y 0 + 150.00 − 49.25 − 121.24 = −20.49 kg·mm (d08x:L38, L39; shown to two decimals so that the sum is the printed one). U = 175.9 kg·mm at 353.31° (d08:L251; ch:L93).
5. C_L = −U − C_M: x −174.68 + 22.81 = −151.87; y 20.494 − 66.545 = −46.051 kg·mm (d08x:L155, L156): 158.7 kg·mm at 196.87°, m_L = 158.7/150 = 1.06 kg (d08:L256 to L258; ch:L95, L96).
6. Bearings at the planes: each feels ω² times its plane's balance m r. ω = 600 × π/30 = 62.83 rad/s: F_A = 62.83² × 0.1587 = 626.5 N; F_B = 62.83² × 0.07035 = 277.7 N (d08:L264 to L266; ch:L99).
Answers: 1.06 kg at 196.9° in L; 0.469 kg at 108.9° in M; bearings 627 N and 278 N. Interpretation: the balance masses sit in planes that hold none of the masses.

**D08-P002 (worked, new; M2).** Three masses: 1.0 kg at 120 mm, 30°, at 150 mm; 1.5 kg at 100 mm, 150°, at 300 mm; 1.2 kg at 90 mm, 260°, at 450 mm. Planes L at 0 and M at 600 mm; balance radius 100 mm. Find the balance masses by drawing the couple polygon to "10 units = 10 000 kg·mm²" and the force polygon to "10 units = 20 kg·mm".
1. Table about L: m r 120, 150, 108 kg·mm; m r × arm 18 000, 45 000, 48 600 kg·mm²; couple arrows 18.0, 45.0, 48.6 units at 30°, 150°, 260° (d08:L270 to L272, L290).
2. Draw them head to tail from O: heads at (15.6, 9.0), (−23.4, 31.5), (−31.8, −16.4) units (d08:L291).
3. The closing side, from the last head back to O, is C_M ℓ. Measure: 35.8 units (35.78) at 27.2°, that is 35 780 kg·mm² (d08:L293; d08x:L157). By this drawing C_M = 35 780/600 = 59.6 kg·mm at 27.2°, as by components: m_M = 0.596 kg (d08:L284, L285).
4. Force polygon: arrows 60, 75, 54 units at 30°, 150°, 260°, then the C_M arrow, 29.8 units at 27.2° (d08:L294); heads at (52.0, 30.0), (−13.0, 67.5), (−22.4, 14.3), (4.15, 27.96) (d08:L295).
5. The closing side, from the last head back to O, is C_L: 28.3 units (28.26) at 261.6°, so 56.52 kg·mm (d08x:L158): m_L = 0.565 kg at 261.6° (d08:L297, L281, L282).
6. Check by components: U = 53.1 kg·mm at 147.4°, U_z = 35 780 kg·mm² at 207.2° (d08:L275, L278, L706 to L709). With every arrow within 1° and within 1 % (or half a unit) of its length and the closing sides read exactly, a drawing reaches C_M within 4.1 kg·mm and C_L within 12 kg·mm of these (d08x:L167). The marking's outer bounds, which also allow for the reading, are 6.1 and 18 kg·mm (3.7; d08:L298 to L301).
Answers: 0.565 kg at 261.6° in L; 0.596 kg at 27.2° in M.

**D08-P003 (worked; M3; plan W2).** An overhung mass: 1.0 kg at 100 mm, 0°, at −100 mm (to the left of plane L); 1.5 kg at 120 mm, 150°, at 250 mm. Planes and bearings at 0 and 500 mm; balance radius 100 mm; 1000 rev/min. Find the balance masses and the bearing loads.
1. Arms about L: −100 and 250 mm. m r 100, 180 kg·mm; m r × arm −10 000 and 45 000 kg·mm² (d08:L304, L305). The first mass is on the far side of L: its couple arrow points at 0° + 180° = 180°.
2. Couple: x −10 000 − 38 970 = −48 970; y 0 + 22 500 = 22 500 kg·mm²: U_z = 53 890 kg·mm² at 155.32° (d08:L712, L713, L311; ch:L107).
3. C_M = −U_z/500 = 107.8 kg·mm at 335.32°: m_M = 1.08 kg (d08:L317, L318; ch:L110, L111).
4. Force: x 100 − 155.88 = −55.88 (d08x:L63); y 0 + 90 = 90.0 kg·mm: U = 105.9 kg·mm at 121.84° (d08:L710, L711, L308).
5. C_L = −U − C_M = (55.88 − 97.94, −90.0 + 45.0) = (−42.06, −45.00) kg·mm: 61.6 kg·mm at 226.94°, m_L = 0.616 kg (d08:L313 to L315; ch:L108, L109).
6. Bearings at the planes, ω = 104.7 rad/s: F_A = 104.7² × 0.06159 = 675 N; F_B = 104.7² × 0.1078 = 1182 N (d08:L321 to L323; ch:L112).
7. The same by moments about plane M: arms −600 and −250 mm; m r × arm −60 000 and −45 000 kg·mm², both arrows turned round; sums x −21 029, y −22 500: U_z = 30 797 kg·mm² at 226.9°; C_L = 30 797/500 = 61.59 kg·mm, as in step 5 (d08x:L151 to L154).
Answers: 0.616 kg at 226.9° in L; 1.08 kg at 335.3° in M; bearings 675 N and 1180 N. Interpretation: the overhung mass puts 1.2 times its m r on plane L and a pull of 0.2 times its m r the other way on plane M (d08:L239).

**D08-P004 (worked, new; M5, M4).** 0.6 kg at 125 mm, 40°, at 100 mm, and 0.5 kg at 150 mm, 220°, at 400 mm. Bearings and correction planes at 0 and 500 mm; balance radius 100 mm; 1500 rev/min. Is the shaft balanced at rest? Running? Find the bearing loads and the balance masses.
1. m r: 75 and 75 kg·mm, at 40° and 220°: opposite and equal, so U = 0 (d08:L327 to L331). "The shaft stays where it is put on knife edges."
2. About L the m r × arm arrows are 7 500 kg·mm² at 40° and 30 000 kg·mm² at 220°: U_z = 22 500 kg·mm² at 220° (d08:L333, L714 to L717). The couple polygon does not close: balanced at rest only.
3. U = 0, so U_z, and with it the couple, is the same about every plane.
4. ω = 157.1 rad/s; couple 157.1² × 0.0225 = 555 N·m (d08:L347).
5. Bearing loads: 555/0.5 = 1110 N each, in opposite directions, at 40° and 220° on the rotor (d08:L344, L345).
6. Balance: C_M = −U_z/500 = 45 kg·mm at 40°, C_L = −C_M = 45 kg·mm at 220°: 0.45 kg in each plane (d08:L336 to L340). Two masses, not one: one mass would add to U and the shaft would roll again.
Answers: balanced at rest, not running; 1110 N at each bearing, opposite; 0.450 kg at 220° in L and 0.450 kg at 40° in M.

**D08-P005 (practice; M1, M4; plan P1).** 0.9 kg at 150 mm, 45°, at 100 mm; 1.2 kg at 110 mm, 160°, at 350 mm; 0.7 kg at 130 mm, 280°, at 500 mm. Planes and bearings at 0 and 600 mm; balance radius 120 mm; 750 rev/min. Find the balance masses and the bearing loads before balancing.
Hints: (1) "Fill the table: m r, arm and m r × arm, then the x and y parts of each." (2) "Find the M mass from the couple polygon first, then add its m r to the force sum."
Solution: m r 135, 132, 91 kg·mm; m r × arm 13 500, 46 200, 45 500 kg·mm² (d08:L350 to L352). U_z: x 9 546 − 43 414 + 7 901 = −25 967 (d08x:L61, L62), y 9 546 + 15 800 − 44 810 = −19 460: 32 450 kg·mm² at 216.85° (d08:L720, L721, L358). C_M = 54.08 kg·mm at 36.85°, 0.451 kg (d08:L364, L365). U: x 95.46 − 124.04 + 15.80 = −12.78 (d08x:L61), y 95.46 + 45.15 − 89.62 = 50.99: 52.57 kg·mm at 104.07° (d08:L718, L719, L355). C_L = 88.83 kg·mm at 249.92°, 0.740 kg (d08:L361, L362). Bearings at 78.54 rad/s: 548 N and 334 N (d08:L369, L370; ch:L120 to L126). Answers: 0.740 kg at 249.9° in L; 0.451 kg at 36.9° in M; 548 N and 334 N.

**D08-P006 (practice, new; M2).** 0.8 kg at 150 mm, 70°, at 100 mm; 1.1 kg at 100 mm, 190°, at 350 mm; 0.9 kg at 120 mm, 310°, at 550 mm. Planes L at 0 and M at 700 mm; balance radius 120 mm. Draw the couple polygon to "10 units = 10 000 kg·mm²" and the force polygon to "10 units = 20 kg·mm", and find the balance masses. Built with the construction kit (3.7).
Hints: (1) "Couple arrow lengths: m r × arm divided by 1 000 kg·mm² per unit." (2) "Divide the closing side of the couple polygon by 700 mm before you draw the M arrow in the force polygon."
Solution: couple arrows 12.0, 38.5, 59.4 units at 70°, 190°, 310°; closing side 41.1 units (41.145) at 96.1°, by drawing C_M = 41 145/700 = 58.78 kg·mm (d08x:L159); by components 58.78 kg·mm, 0.490 kg at 96.1° (d08:L394, L397, L388, L389). Force arrows 60, 55, 54 units and the C_M arrow 29.4 units at 96.1°; closing side 34.75 units at 273.4° (d08x:L160): C_L = 69.50 kg·mm, 0.579 kg at 273.4° (d08:L398, L401, L385, L386). With the arrows within 1° and 1 % (or half a unit) and exact readings a drawing reaches C_M within 3.7 kg·mm and C_L within 11 kg·mm (d08x:L168); the marking's outer bounds are 5.4 and 17 kg·mm (d08:L402 to L405). Check by components: U = 11.1 kg·mm at 78.9°, U_z = 41 140 kg·mm² at 276.1° (d08:L379, L382, L722 to L725).

**D08-P007 (practice, new; M3).** 1.2 kg at 100 mm, 20°, at 150 mm; 0.8 kg at 150 mm, 110°, at 400 mm; 0.6 kg at 120 mm, 240°, at 700 mm. Planes L at 50 and M at 550 mm; balance radius 100 mm. Take moments about plane M and find both balance masses.
Hints: (1) "About M the arms are −400, −150 and +150 mm: the first two arrows are turned round." (2) "About M the M mass has no arm, so the couple polygon gives the L mass: C_L = U_z/(z_M − z_L)."
Solution: m r 120, 120, 72 kg·mm; m r × arm about M −48 000, −18 000, +10 800 kg·mm². U_z about M: x −45 110 + 6 156 − 5 400 = −44 350, y −16 420 − 16 910 − 9 353 = −42 680: 61 550 kg·mm² at 223.90° (d08:L726 to L729, L416). C_L = 61 550/500 = 123.1 kg·mm at 223.9°, 1.23 kg (d08:L419, L420). U = 98.2 kg·mm at 68.66° (d08:L413); C_M = −U − C_L = 53.3 kg·mm at 353.45°, 0.533 kg (d08:L422, L423). Moments about L give the same two masses (difference 5.7 × 10⁻¹⁷ kg·m), although U_z about L, 26 660 kg·mm² at 173.5°, is not U_z about M (d08:L427, L428; d08x:L166). Answers: 1.23 kg at 223.9° in L; 0.533 kg at 353.5° in M.

**D08-P008 (practice; M5, M4; plan P2).** Three 0.5 kg masses at 100 mm, at 0°, 120° and 240°, at 100, 300 and 500 mm. Planes and bearings at 0 and 600 mm; balance radius 100 mm; 1200 rev/min. (a) Is it balanced at rest? (b) Running? (c) Find the bearing loads. (d) Find the balance masses, and choose why one mass would not do: it would add to U and reopen the force polygon (correct); it would be too heavy; it cannot be set at the needed angle.
Hints: (1) "Three equal m r 120° apart: the force polygon is a closed triangle." (2) "A statically balanced shaft sends a pure couple: equal and opposite bearing loads."
Solution: (a) yes, U = 0 (d08:L435). (b) no: U_z = 17 320 kg·mm² at 210° (d08:L437; ch:L136). (c) ω = 125.66 rad/s, U_z = 0.017321 kg·m²; couple 273.51 N·m; each bearing 455.86 N (d08x:L162), opposite (d08:L448, L449, L451; ch:L130, L141). (d) 0.289 kg at 210° in L and 0.289 kg at 30° in M (d08:L440 to L444; ch:L137 to L140); one mass would reopen the force polygon (exact choice). Answers: at rest yes, running no; 456 N each, opposite; 0.289 kg at 210° (L) and 0.289 kg at 30° (M).

### 3.5 Assessment (route `assessment`)

Two unseen items per objective, not shown in Solved problems; one at a time with a question navigator; Check, a two-rung hint on request (three rungs for the construction item), free retry, feedback for the common slip; no initial disclosure; after a correct answer the short solution line appears (master L1, U8). The items are fixed (no seeded generator in this revision; FY-3). No item depends on the current Experiment case. Answers are computed by `reference/d08_reference.py`; item wording is draft `[New]`.

| ID | LO | Learner wording (given and ask) | Accepted answer (rules 3.6, 3.7) | Hints | Feedback on the common slip |
|---|---|---|---|---|---|
| D08-P101 | LO1 | "Classify each shaft as unbalanced, balanced at rest only, or fully balanced. P: 0.4 kg at 150 mm, 60°, and 0.6 kg at 100 mm, 240°, both at 200 mm along the shaft. Q: 0.5 kg at 120 mm, 0°, at 100 mm, and 0.3 kg at 200 mm, 180°, at 400 mm. R: 0.5 kg at 100 mm, 0°, and 0.5 kg at 140 mm, 180°, both at 300 mm." | P fully balanced; Q balanced at rest only (U_z = 18 000 kg·mm²); R unbalanced (U = 20 kg·mm at 180°) (d08:L457 to L507, where they are A, B, C) | (1) "Compare m r first: does the force polygon close?" (2) "If it does, are the two masses in the same plane?" | Q as fully balanced: "Fully balanced needs the couple to vanish too. Look where the two masses are along the shaft." R as balanced: "Equal masses are not enough: work out m r for each of the two." P as at rest only: "Look where the two masses are along the shaft, and work out the arm between them." (revision 0.7, 5.5-F41) |
| D08-P102 | LO1 | "Build the force polygon to 10 units = 15 kg·mm and the couple polygon about the plane at 0 mm to 10 units = 5 000 kg·mm², for 0.9 kg at 100 mm, 30°, at 100 mm; 0.6 kg at 150 mm, 150°, at 250 mm; 0.75 kg at 120 mm, 270°, at 500 mm. Does each polygon close? Give U_z, from the start to the last head, and classify the shaft." (construction kit, 3.7) | Force polygon: arrows 60, 60, 60 units at 30°, 150°, 270°, closes. Couple polygon: arrows 18, 45, 90 units; U_z read within the rule of 3.7, exact 31 500 kg·mm² at 248.2° (band 2 700 kg·mm², about 8.6 % or 4.9°); balanced at rest only (d08:L511 to L541) | Three rungs at the first wrong step (3.7) | Per arrow: "Couple arrow {k} should be {L} units at {θ}°; yours is {L′} units at {θ′}°." If couple arrow 3 is at 90°: "Its arm is positive, so its arrow points along the mass, at 270°." (moves the end 90 000 kg·mm², d08:L768) The couple polygon closes: "Draw the couple arrows head to tail, and see whether the last head comes back to the start." Unbalanced: "A shaft is unbalanced only if its force polygon does not close. Look at yours." Fully balanced: "Fully balanced needs both polygons to close. Look at your couple polygon." (revision 0.7, 5.5-F41) |
| D08-P103 | LO2 | "Masses: 1.4 kg at 90 mm, 15°, at 120 mm; 0.9 kg at 130 mm, 135°, at 380 mm; 1.1 kg at 110 mm, 245°, at 520 mm. The correction planes are L at 50 mm and M at 650 mm, both at radius 120 mm. Find the two balance masses and their angles." | L: 0.606 kg at 215.5°; M: 0.668 kg at 27.2° (d08:L555 to L559) | (1) "Measure the arms from plane L: 70, 330 and 470 mm." (2) "C_M = −U_z/600 mm; then C_L = −U − C_M." | M mass about 0.674 kg: "Measure the arms from plane L, not from z = 0." (d08:L563) L mass about 0.112 kg: "Add the M balance arrow to the force polygon before you close it." (d08:L564) An angle 180° out: "The balance arrow closes the polygon: it points back to the start." |
| D08-P104 | LO2 | "0.8 kg at 120 mm, 70°, sits at 700 mm, beyond plane M at 600 mm; 1.2 kg at 100 mm, 200°, at 250 mm. Plane L is at 0 mm; both balance radii are 100 mm. Taking moments about plane M, find both balance masses." | L: 0.812 kg at 28.7°; M: 0.886 kg at 275.6° (d08:L576 to L580); the same as with moments about L | (1) "About M the arms are +100 mm and −350 mm." (2) "About M the couple polygon gives the L mass: C_L = U_z/600 mm." | Arms all positive: "The 1.2 kg mass is on the L side of plane M: its arm is −350 mm and its couple arrow points the other way." (gives 0.610 kg at 188.4° in L, d08:L584) Moments about L giving a different answer: "Check the arithmetic: any reference plane gives the same balance masses." |
| D08-P105 | LO3 | "0.6 kg at 150 mm, 0°, at 150 mm, and 0.9 kg at 100 mm, 100°, at 500 mm, on a shaft with bearings at 0 and 600 mm, running at 1500 rev/min. Find the force on each bearing. After the shaft is balanced in two planes, what does each bearing feel at the same speed: nothing, half as much, or the same?" | A (at 0 mm): 1640 N (1642.2); B (at 600 mm): 1840 N (1837.4) (d08:L604, L605); after balancing: nothing (d08:L606) | (1) "Share each pull like a load on a beam: B takes z/600 of it, A the rest." (2) "ω = 157.1 rad/s; m r in kg·m." | Swapped values: "The mass at 500 mm is near bearing B, so B takes most of its pull." (d08:L608) 1430 N each: "The pulls are not shared equally: it depends where each mass is." (d08:L609) Half as much, or the same: "Balancing in two planes closes both polygons. Think what two closed polygons send to the bearings." (revision 0.7) |
| D08-P106 | LO3 | "Two 0.25 kg masses at 160 mm, one at 0° at 100 mm and one at 180° at 500 mm along a shaft on bearings at 0 and 600 mm. Find the force on each bearing at 1800 rev/min, and how the two forces are directed." | 947 N each (947.5), in opposite directions (d08:L628, L629); couple 568 N·m (d08:L631) | (1) "The m r cancel: only a couple is left, with U_z = m r × 400 mm." (2) "Each bearing force = couple ÷ 0.6 m, where the couple is ω² U_z with U_z in kg·m²." | About 86 400 N: "Change rev/min to rad/s first." 1421 N: "The couple arm is the distance between the masses, 400 mm; the bearing span is 600 mm." (d08:L633, L634) Same direction: "The two bearing forces, added as arrows, make ω² times U. Work out U, then think what that says about their directions." (revision 0.7) |
| D08-P107 | LO4 | "1.0 kg at 100 mm, 0°, at 200 mm and 0.8 kg at 125 mm, 90°, at 500 mm. A worker balances the shaft with one mass in plane L at 100 mm, by the one-plane rule: 1.414 kg at 100 mm, 225°. The bearings are at 0 and 700 mm; speed 1000 rev/min. Does the shaft now roll on knife edges? What couple is left, and what force does each bearing feel?" | It does not roll; couple 452 N·m (452.1); each bearing 646 N (645.9), in opposite directions (d08:L639 to L658) | (1) "After the one-plane rule U = 0, so U_z, and with it the couple, is the same about every plane." (2) "Take it about L, where the new mass has no arm." | "Nothing is left" or 0: "The force polygon closes, but the masses are at different places along the shaft: a couple remains." (d08:L764) Bearings the same direction: the reply of P106 (revision 0.7). |
| D08-P108 | LO4 | "A shaft carries 0.5 kg at 100 mm, 0°, at 200 mm and 0.5 kg at 100 mm, 180°, at 400 mm. With correction planes at 0 and 600 mm each balance mass at 100 mm is 0.167 kg. What is each mass if the planes are moved to 250 and 350 mm? Why can the two planes not both be at 300 mm?" | 1.00 kg each, six times as much (d08:L689, L692, L696); choice: "Two masses in one plane can only add a force there; they cannot make a couple." | (1) "U_z, 10 000 kg·mm², must now be made over 100 mm instead of 600 mm." (2) "What arm does a pair of masses in one plane have?" | 0.167 kg: "The closer the planes, the larger the masses must be to make the same couple." Choosing "they can, with larger masses": "Think what arm the two balance masses would have between them if both stood in one plane." (revision 0.7; 2.6; F10) |

### 3.6 Answer rule and tolerances (Solved problems and Assessment, calculated answers)

A numerical answer is accepted when |answer − expected| ≤ atol + rtol·|expected| (master S4 form), in the unit printed beside the field. Proposed `[New]`, pending FY-5 and CY-14: rtol = 0.005 for every magnitude (CY-14, as D07 3.6; accepts three-figure rounding, rejects every slip listed in 3.5; d08:L748 to L770), and atol:

| Quantity | atol | Quantity | atol |
|---|---|---|---|
| m r | 0.05 kg·mm | force | 0.05 N |
| m r × arm, couple phasor | 5 kg·mm² | couple | 0.05 N·m |
| mass | 0.0005 kg | speed | 0.5 rev/min |
| radius, arm | 0.5 mm | angle | 0.5° on the circle (difference taken modulo 360°; no rtol) |

A classification (P101, P102) is marked on the exact choice per shaft; P107 and P108 mark their choice and their numbers separately. The printed answer value is always accepted. These learner tolerances are separate from the model tolerance of 5.1.

### 3.7 Learner-built couple and force polygons (master L3)

The graphical method (M2) is learner construction, in Solved problems P002 (worked: the kit draws each step as it is revealed), P006 (practice: the learner builds; the readings are checked) and Assessment P102 (marked on geometry and readings). The Experiment's diagram is drawn by the model from the learner's actions, as in D07 3.7.

| Item | Specification |
|---|---|
| Workspace | Construction-first pattern (U2): the case's side and end views and the table beside the drawing surface; the tool palette and measurements in the inspector. The surface holds two drawings, the couple polygon and the force polygon, one shown at a time with a tab "Couple polygon / Force polygon" |
| Drawing surface | As D07 3.7: equal-aspect drawing units (u), origin O, −120 to +120 u (every case fits: P002 couple −32 to 16 by −16 to 32 u, force −22 to 52 by 0 to 68 u; P006 −34 to 4 by −41 to 11 u and −34 to 21 by 0 to 56 u; P102 −23 to 16 by −59 to 32 u and 0 to 52 by 0 to 60 u; d08:L292, L296, L396, L400, L533, L537); grid every 10 u; "0°" on +x with the counter-clockwise sense arrow. Two printed scale bars fixed per case: "10 units = {s} kg·mm" for the force polygon, "10 units = {s} kg·mm²" for the couple polygon (P002 20 and 10 000; P006 20 and 10 000; P102 15 and 5 000; d08:L289, L393, L530). Drawing-coordinate scales, not calibrated print scales |
| Table step | Before drawing, the learner fills the table (m, r, θ, z, arm about the reference plane, m r, m r × arm), typed; each cell is checked with the rule of 3.6 and the sign of the arm is checked exactly. The table is the accessible equivalent of both polygons |
| Required tools | As D07 3.7: T1 **Arrow** from the current end point (snaps to 1° and 0.5 u; exact entry 0.1° and 0.1 u; keys); T2 **Closing side** between two chosen points; T3 **Measure** (0.1 u, 0.1°); **Undo**, **Redo** (30 steps), **Clear** (with confirmation); an editable text list of the drawn items. The learner works out every length from the table and the scale; the kit never fills one in |
| Required steps | S1 couple polygon about the reference plane: one arrow per mass with non-zero arm, length m r \|arm\|/s_c, direction θ for a positive arm and θ + 180° for a negative arm, head to tail in any order; S2 its closing side, from the last head back to O; S3 measure it, convert with the scale and divide by the plane gap to get C_M (with moments about L; C_L with moments about M); S4 force polygon: one arrow per mass, m r/s_f at θ, then the arrow of S3's correction at its angle; S5 its closing side from the last head back to O, the other correction; S6 measure, convert, and divide each correction by its radius. For P102 only S1, S2 (as U_z, from O to the last head) and the force polygon of the masses |
| Geometry marking (not pixels) | Each couple or force arrow matches one mass not already matched: direction within ±1° of the required direction, length within ±1 % or ±0.5 u, whichever is larger. The correction arrow drawn in S4 is checked against the learner's own S3 result (the same limits), not against the exact value, so one slip is marked once. Each closing side joins the required points in the required direction. Marking reads stored geometry, never pixels |
| Reading marking | Primary (the same rule as D07 3.7): each entered reading, converted back to drawing units with the case's scale, must match the closing side the learner actually drew within ±1 % or ±0.5 u, whichever is larger, and ±1° (angle). A quantity calculated from a reading (C_M, C_L in kg·mm and the balance masses) is checked against the learner's own reading with the rule of 3.6, so one slip is marked once. Outer bound: the resulting corrections, as vectors, must lie within τ_M = 0.025 (S_z + \|U_z\|)/ℓ of the exact C_M and τ_L = 0.025 (S + \|C_M\| + \|C_L\|) + τ_M of the exact C_L (S_z here without the S ℓ term); for P102 the couple reading within τ_c = 0.025 (S_z + \|U_z\|) of the exact U_z (S_z without the S ℓ term here too, as in F33; revision 0.5). The bounds are calibrated, not chosen: over every corner of the geometry and reading limits and 20 000 random drawings the worst errors are P002 C_M 5.18 against 6.14 kg·mm and C_L 14.70 against 18.49 kg·mm; P006 4.85 against 5.39 and 13.88 against 17.05 kg·mm; P102 U_z 2 273 against 2 700 kg·mm² (d08:L298 to L301, L402 to L405, L539). With the primary rule a drawing that passes the geometry marking always lies inside these bounds (d08:L767). The bound on C_L is wide (24 to 33 % of \|C_L\|) because the errors of four or five arrows add up; this is why the primary rule, not the bound, carries the marking (finding 5.5-F14) |
| Feedback and reveal | As D07 3.7: Check names the first failing arrow with its target and the learner's values, then the readings; exact values only after a Check that the drawing passes (practice; revision 0.7) or a correct answer or explicit reveal; a reply to a reading does not print the reading it marks, it sends the learner back to the Measure tool; hint ladder of three rungs at the first failing step; a revealed solution does not count as mastery |
| Keyboard path | As D07 3.7; the table and the text list can replace the surface throughout |

### 3.8 Recap (route `summary`)

- **Take-away** (draft, plan 6.2 heading 11): "Balancing the forces stops the rolling. Balancing the couples too stops the shaking. That takes masses in two planes."
- **Formula and condition sheet.**

| Quantity | Formula | Condition |
|---|---|---|
| Force phasor (from D07) | U = Σ m r, added as arrows | — |
| Couple phasor about a plane | U_z = Σ m r (z − z_ref), added as arrows along the masses; a negative arm turns an arrow round | — |
| Balanced at rest | U = 0 | what the knife-edge test checks |
| Fully balanced | U = 0 and U_z = 0 | — |
| Two-plane balance, moments about L | C_M = −U_z/(z_M − z_L); C_L = −U − C_M; m = \|C\|/r for each plane | z_M ≠ z_L; the answer does not depend on the plane chosen |
| Bearing loads | F_B = ω² Σ m r (z − z_A)/(z_B − z_A); F_A = ω² U − F_B | rigid shaft, simple bearings |
| Balanced at rest only | each bearing ω² \|U_z\|/(z_B − z_A), in opposite directions | U = 0 |

- **Limitations** (YX1): rigid shaft, point masses, simple bearings (supports that hold the shaft sideways but let it tilt); a long, flexible rotor near its whirling speed, at which it bows out and whips round, needs more than two planes (not modelled). No statement about permissible unbalance or bearing life.
- **Misconceptions corrected:** M-a to M-e, one line each.
- **Next topic:** Reciprocating mass balance (D09), linked by title with its true status (not labelled available).
- **Printable sheet:** the formula table and the take-away.

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (U1 to U7); only differences and content-specific details follow.

| Item | Specification |
|---|---|
| Layout and priority | Experiment, simulation-first pattern (U2): stage = the machine drawing (side view left, end view right) with the phasor diagram below them (YN5); instruction above, observation below in a fixed place; controls under the stage. Desktop: drawing and diagram side by side. Mobile: side view, end view, diagram, instruction, observation, controls, More. Essential controls: Play, Reset this, the activity's action or selector, More, Next. Advanced (More): the table, the other polygon, the corrections, rotor-angle scrubber, step buttons. Solved problems P002, P006 and Assessment P102 use the construction-first pattern of 3.7 |
| Parameter schema | No numeric input in the Experiment. A001: Release, Play; A002: Balance in L, Play; A003: plane selector, the selected mass's angle (drag, keys). Every choice is a committed case; hidden effective values (masses, planes, bearings, radii, speed, trial masses) are listed in More and exported |
| Machine drawing | Side view: shaft along +z to the right; bearings A and B as ground-token triangles with their z; planes L and M as dashed lines labelled "L" and "M"; each mass as a dot on its plane, labelled with its mass; the balance masses in the output token with dashed outlines; the force of the shaft on each bearing as an arrow at the bearing, labelled "{F} N", at the scale "10 units = 200 N", drawn in the side view as its component in the plane of the drawing at the current rotor angle and in full in the end view. End view: as D07 4, with all masses projected and labelled with their z. All positions and forces come from `query(φ)`; the renderer computes nothing (master U7, A3). Text alternative: "Shaft turned 90°. Bearing A is pushed 490 N toward 116°, bearing B 398 N toward 317°." (values from the query) |
| Phasor diagram | One diagram, in the rotor's own frame ("On the shaft"), not turning with playback; head-to-tail arrows in the order of the masses (YP2), the closing side dashed, the balance arrows in the output token; fixed scales per activity (YP1): force polygon "10 units = 20 kg·mm" (preset arrows 60 units; A001 pair 50 units, d08:L135, L138), couple polygon about L "10 units = 10 000 kg·mm²" (preset arrows 12, 36, 60 units, d08:L132); closed marker below 0.5 units (3.3). Accessible alternative: the table in More |
| Visualization policy (U7) | `2d-only` (plan 6.2 heading 8): every quantity is a phasor in the end plane or a position along the shaft, which the side view, the end view and a flat polygon show fully. A 3D view would show the masses at their angles but would hide the closed polygons the objectives depend on. No 3D dependency or asset |
| Playback | As D07 4: one display revolution every 4 s, the badge, Play and pause, scrubber and ±5° steps in More, reduced motion (no turning; scrubber and steps remain); the A001 Release shows "stays where it is put" as a still |
| Construction | 3.7 |
| Compare, feedback, saved observation | A002 and A003 keep the "before" bearing loads (490 N and 398 N) beside the current ones, with the change named (U5). Saved observation to the notebook as D07 4 |
| Invalid and recovery | The sentences of 2.6; Reset this restores the activity's starting state; invalid input cannot occur in the Experiment; an imported file with one is rejected with its sentence |

### 4.1 Evidence and export contract (master E1, E2)

**JSON run backup:** `topicId` "D08"; `modelId`; `modelVersion`; `schemaVersion`; `contentVersion`; `conventionId` "rotor-ccw-v1"; `parametersSI` (every key of 2.2 used by the run, including hidden effective values: the masses with their z, the planes, the radii, the bearings, the speed, the reference plane and the trial masses); `solverConfig` `{ modelD07: "0.1.0" }`; `assumptions` (the list of 2.1 row Assumptions); `runId` (SHA-256 of the canonical snapshot, master S2); `outputs` (every quantity of 2.5 as a Numeric with its status and, for `underdetermined`, `singular` or `infeasible`, its reason; outputs that do not apply omitted); `sampling` (coordinate "phi", unit "rad", start 0, end 2π, intervals 72, endpoints included, seam rule); `cursor` (φ and the query outputs at it); `observation` (learner text, separate from outputs); `appRelease`, `appCommit`, `savedAtUTC`.

**CSV** (two tables, each with the JSON record as metadata companion). Mass table, one row per mass, then the trial masses, the two corrections and the totals: headers `row,mass_kg,radius_m,angle_rad,axial_m,arm_m,mass_radius_kg_m,mr_x_kg_m,mr_y_kg_m,mrz_x_kg_m2,mrz_y_kg_m2,status,reason`; the total rows carry U, U_z and their angles (blank with status `underdetermined` and its reason when balanced); the correction rows carry C_L and C_M (blank with status `singular` when the planes coincide). Rotor-angle table, 73 grid rows plus the cursor row: `row,phi_rad,bearing_a_x_N,bearing_a_y_N,bearing_b_x_N,bearing_b_y_N,total_x_N,total_y_N,couple_x_N_m,couple_y_N_m,status,reason`. Full precision (shortest round-trip form); UTF-8; RFC 4180; text cells beginning with =, +, − or @ prefixed with an apostrophe; numeric cells never prefixed. Values come from the model, never from the page.

**Construction record** (P006, P102, when saved): the table as typed, both drawings in drawing units with their scales, the readings, the marking result per cell, arrow and reading; learner work, separate from model outputs; no grade certificate.

**Print record:** objective, inputs, both views and the diagram at the cursor, the learner's observation, results (U, U_z, the state, the corrections, the bearing loads), assumptions, conclusion.

**Import:** re-validate and re-solve under the current model; reject unsupported versions, out-of-domain values and imported results or scores (E1). No grade is exported (X7).

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values come from the independent scripts, never from the application (master S4). Full-precision values are in the d08 output; the chapter output prints six significant figures and is cited where it holds the number. **Model tolerance** (master S4 form, as D07 5.1): |actual − expected| ≤ atol + rtol·|expected|, rtol = 1 × 10⁻⁹, atol = 1 × 10⁻⁹ × the case's natural scale (angles are compared modulo 2π: the difference is first brought into −π to π, so 2π − ε agrees with 0): S for m r, U and residual forces; S_z for U_z and its components; S_c for C_L and C_M; S_c/r for correction masses; ω² S for bearing loads and total forces; ω² S_z for couples; 1 × 10⁻⁹ rad for angles (when defined). Booleans, the state and statuses are exact. All inputs SI; masses are listed as (m kg, r m, θ, z m), with θ in degrees for reading only. In `draft/fixtures.json` each numeric expected value has its unit in the fixture's `units` map, and its source line prints it in full: where a d08 line prints fewer figures, section E8 of `d08_extra.py` prints the full value (d08x:L68 to L120).

| ID | Inputs (SI) and query | Expected outputs or status | Source lines | Purpose |
|---|---|---|---|---|
| D08-F0 | Starter hand-check: one mass with m r = 0.1 kg·m at 0°, z = 0.5 (here 1.0 kg at 0.1 m); planes 0 and 1.0; radii 1.0 (so each mass in kg equals its m r) | C_L = C_M = (−0.05, 0) kg·m; masses 0.05 kg at 180° each | ch:L475; d08:L142 to L163 | Starter check kept; executed 22 December 2026, correct (plan HY-01) |
| D08-F1 | Preset: (1.2, 0.100, 0°, 0.200), (1.0, 0.120, 120°, 0.400), (0.8, 0.150, 250°, 0.600); planes 0.100, 0.700; radii 0.125; bearings 0, 0.800; ω = 94.24777960769379 | U = (0.018957582800919803, −0.00884006604017637), \|U\| 0.02091737825943801 at 335.00000000000006°; U_z about L = (−0.026521208599540106, −0.02520464271091471), \|U_z\| 0.03658754596533069 at 223.54197884505157°; C_L 0.07133883… at 207.70578979883442°, mass 0.5707106679051799; C_M at 43.541978845051574°, mass 0.48783394620440923; F_A 489.67912917933324 at 25.5434°; F_B 398.3333556512291 at 226.653°; state `unbalanced`; after correction loads ≤ 9.1e−13 | ch:L64 to L74; d08:L8 to L30; d08x:L68 to L72 | Ordinary nominal case |
| D08-F2 | Preset, referenceM = 0, 0.700, 0.400, −0.350, 1.500 | corrections equal to F1 within 5.1e−17 kg·m; \|U_z\| 0.0358752, 0.0428033, 0.0393193, 0.0342823, 0.0545906 kg·m²; U_z(z′) = U_z(z_L) − U (z′ − z_L) within 2.9e−17 of S_z | d08:L32 to L37 | Reference-plane invariance (M-d) |
| D08-F3 | Preset with every z (masses, planes, bearings) + 0.25 | corrections and bearing loads unchanged (6.9e−18 kg·m; 0 N) | d08:L39, L40 | Datum invariance |
| D08-F4 | Preset at 450 and 1800 rev/min | loads 122.41978229483331, 99.58333891280728 and 1958.716516717333, 1593.3334226049164 N; ratio 4.0 | d08:L42 to L45 | Property: loads with ω² |
| D08-F5 | A001 pair (1.0, 0.100, 0°, 0.200), (1.0, 0.100, 180°, 0.600); preset planes, radii, bearings, speed | force balanced (1.2e−17); U_z 0.04 kg·m² at 180°; state `balanced-at-rest-only`; coupleMoment 355.3057584392168; F_A = F_B = 444.132198049021, directions 180° apart; corrections 0.5333333333333333 kg at 180° (L) and 0° (M) | ch:L76 to L80; d08:L47 to L73 | Activity A001, balanced at rest only |
| D08-F6 | Preset plus trial.l = 0.16733902607550408 kg at 155° | residual force balanced; residual U_z 0.03658754596533069 at 223.542°; coupleMoment 324.9941442160382; F_A′ = F_B′ = 406.24268027004797, opposite | ch:L82 to L85; d08:L75 to L102 | Activity A002, one plane not enough |
| D08-F7 | Preset plus trial.l 0.5707106679051799 kg and trial.m 0.48783394620440923 kg at whole-degree angles | (208°, 44°): F_A′ 2.3313910720233086, F_B′ 3.399424706204369; (0°, 0°): 1084.7407781019679, 402.691994933257; U_z left at M 43° and 44°: 346.1 and 292.5 kg·mm²; at the exact angles both residual flags true | d08:L104 to L129 | Activity A003 |
| D08-F8 | Preset diagrams: couple 10 u = 10 000 kg·mm², force 10 u = 20 kg·mm | couple arrows 12, 36, 60 u; closing C_M ℓ 36.59 u; force arrows 60, 60, 60 and C_M 30.49 u; closing C_L 35.67 u | d08:L131 to L139 | Diagram scales |
| D08-F9 | A003 whole-degree sweep: trial.m at 0°, 40°, 42° to 46°, 50° with trial.l absent; then trial.m at 44° and trial.l at 205° to 210° | couple closed marker (below 500 kg·mm²) at 43° and 44° only (346.1, 292.5 kg·mm²); force closed marker (below 1 kg·mm), with M at 44°, at 208° only (0.168 kg·mm); over all whole degrees both markers show at (207°, 43°), (208°, 43°) and (208°, 44°) only | d08:L107 to L121; d08x:L24 to L27 | Activity A003 closed markers |
| D08-F10 | Preset with planes 0.400, 0.400 | corrections `singular`, `d08.planes-coincide`; U, U_z, state, loads valid | ch:L144, L145; d08:L168, L169 | **Coincident correction planes** |
| D08-F11 | Preset with planes centred at 0.400, gaps 0.6, 0.1, 0.01, 0.001, 0.0001 m | masses (L, M) 0.5707106679051799, 0.4878339462044093; 3.1882021300880057, 3.1045548115549892; 31.497356604647024, 31.413687313602917; at 1 mm and 0.1 mm above 100 kg: `infeasible`, `d08.correction-too-heavy` | d08:L170 to L175 | Close planes, infeasible |
| D08-F12 | (0.5, 0.1, 30°, 0.1), (0.4, 0.15, 160°, 0.1); planes 0.1, 0.7; radii 0.1 | every arm zero: U_z = 0 (`underdetermined` angle); C_M zero, angle `underdetermined`; C_L 0.473632171825433 kg at 286.0317347580907° (D07's one-plane answer) | d08:L176 to L194 | **Zero couple arm** |
| D08-F13 | (0.5, 0.1, 30°, 0.7); planes 0.1, 0.7 | C_L zero (6.9e−17 kg), angle `underdetermined`; C_M 0.49999999999999994 kg at 210° | d08:L195 to L210 | No correction needed in L |
| D08-F14 | (0.4, 0.150, 60°, 0.200), (0.6, 0.100, 240°, 0.200); planes 0, 0.6; bearings 0, 0.6; 1500 rev/min | state `fully-balanced`; U, U_z rounding only (2.2e−17, 3.9e−18); corrections zero, angles `underdetermined`; loads ≤ 4.6e−13 N | d08:L213 to L233 | **Already balanced** |
| D08-F15 | Preset with bearings 0.300, 0.300 | bearing outputs `singular`, `d08.bearings-coincide`; corrections as F1 | by rule; d08:L235 | Coincident bearings |
| D08-F16 | The six orders of the preset masses | corrections equal to F1 (largest change 0.0) | d08:L236 | Property: order independence |
| D08-F17 | Preset at ω = 0, with export | loads 0.0; coupleMoment 0 | d08:L237 | At rest |
| D08-F18 | Preset plus (100, 2.0, 359.9°, 3.0); planes −3, 3; radii 2 | masses 0.006791611773453794 (L), 100.00269501828213 (M): the M mass is `infeasible` (above 100 kg by 0.0027 kg) | d08:L238 | Upper domain and the infeasible edge |
| D08-F19 | One mass at z = −0.1, planes 0 and 0.5 | lever shares 1.2 (L) and −0.2 (M) | d08:L239 | Mass outside the planes |
| D08-F20 | Preset with one massKg = 0, then −0.1; 0 masses; 7 masses | `d08.mass-not-positive`; `d08.mass-count` | by rule (2.6) | Invalid mass and count |
| D08-F21 | Preset with r = −0.01; r = 2.001; θ = 2π; z = 3.001; ω = −1; ω = 1000.001 | `d08.out-of-range`; `d08.speed-negative` for ω = −1 | by rule | Domains |
| D08-F22 | Preset with planes 0.7, 0.1; bearings 0.8, 0; radius L = 0 | `d08.plane-order`; `d08.bearing-order`; `d08.correction-radius-zero` | by rule | Cross-field and zero radius |
| D08-F23 | Preset with massKg NaN; extra key `phase`; query φ = −0.01 and 2π + 0.01 | `d08.not-valid`; `d08.not-valid`; query `unsupported`, `d08.rotor-angle-out-of-range` | by rule (master S2) | Non-finite, unknown key, query domain |
| D08-F24 | P001: (2.0, 0.120, 0°, 0.150), (1.5, 0.100, 90°, 0.300), (1.8, 0.080, 200°, 0.450), (1.0, 0.140, 300°, 0.600); planes and bearings 0, 0.75; radii 0.15; 600 rev/min | U 0.17588238791059232 at 353.3084855564957°; U_z 0.052759767423884066 at 288.92078966305746°; m_L 1.058013028557723 at 196.86827819711831°; m_M 0.46897571043452513 at 108.92078966305749°; F_A 626.5302025837909; F_B 277.71628414251575 | ch:L87 to L100; d08:L244 to L267 | Worked case |
| D08-F25 | P002: (1.0, 0.120, 30°, 0.150), (1.5, 0.100, 150°, 0.300), (1.2, 0.090, 260°, 0.450); planes 0, 0.6; radii 0.1; construction scales 0.002 kg·m/u, 0.001 kg·m²/u | m_L 0.5652318671531587 at 261.55409046559487°; m_M 0.5963646095734173 at 27.21050581417394°; worst C_M 5.18253 within 6.14091 kg·mm; worst C_L 14.6993 within 18.4949 kg·mm | d08:L269 to L301 | Worked case, graphical |
| D08-F26 | P003: (1.0, 0.100, 0°, −0.100), (1.5, 0.120, 150°, 0.250); planes and bearings 0, 0.5; radii 0.1; 1000 rev/min | U_z 0.05389269768165252 at 155.32338314501933°; m_L 0.6159424711980921 at 226.9356865704917°; m_M 1.0778539536330505 at 335.3233831450193°; F_A 675.4565027282827; F_B 1181.9991249453685 | ch:L102 to L113; d08:L303 to L324 | Worked case, overhung mass |
| D08-F27 | P004: (0.6, 0.125, 40°, 0.100), (0.5, 0.150, 220°, 0.400); planes and bearings 0, 0.5; radii 0.1; 1500 rev/min | U = 0 exactly; state `balanced-at-rest-only`; U_z 0.022499999999999996 at 220°; coupleMoment 555.1652475612764; F_A = F_B = 1110.330495122553 at 40° and 220°; masses 0.45 at 220° (L) and 40° (M) | d08:L326 to L347 | Worked case, classification |
| D08-F28 | P005: (0.9, 0.150, 45°, 0.100), (1.2, 0.110, 160°, 0.350), (0.7, 0.130, 280°, 0.500); planes and bearings 0, 0.6; radii 0.12; 750 rev/min | m_L 0.7402083290187642 at 249.91750709179223°; m_M 0.4506997577685842 at 36.85059070547223°; F_A 547.9172536354947; F_B 333.61712346320445 | ch:L115 to L127; d08:L349 to L371 | Practice case |
| D08-F29 | P006: (0.8, 0.150, 70°, 0.100), (1.1, 0.100, 190°, 0.350), (0.9, 0.120, 310°, 0.550); planes 0, 0.7; radii 0.12 | m_L 0.5791382193375822 at 273.38982449455295°; m_M 0.4898212802863054 at 96.09789000028611°; worst C_M 4.85260 within 5.39446; worst C_L 13.8779 within 17.0513 kg·mm | d08:L373 to L405 | Practice case, graphical |
| D08-F30 | P007: (1.2, 0.100, 20°, 0.150), (0.8, 0.150, 110°, 0.400), (0.6, 0.120, 240°, 0.700); planes 0.05, 0.55; radii 0.1; referenceM 0.55 | U_z about M 0.061553153463262 at 223.90444313635012°; m_L 1.2310630692652398 at 223.90444313635012°; m_M 0.5332512467079814 at 353.4501332518461°; same with referenceM 0.05 within 5.7e−17 kg·m | d08:L407 to L428 | Practice case, moments about M |
| D08-F31 | P008: (0.5, 0.1, 0°, 0.1), (0.5, 0.1, 120°, 0.3), (0.5, 0.1, 240°, 0.5); planes and bearings 0, 0.6; radii 0.1; 1200 rev/min | state `balanced-at-rest-only`; U_z 0.017320508075688777 at 210°; masses 0.2886751345948129 at 210° (L), 30° (M); loads 455.85750062112453 each; coupleMoment 273.5145003726748 | ch:L129 to L142; d08:L429 to L452 | Practice case |
| D08-F32 | P101 shafts P, Q, R (3.5; A, B, C in the d08 output); planes 0, 0.5; radii 0.1 | P `fully-balanced`; Q `balanced-at-rest-only`, U_z 0.018 at 180°; R `unbalanced`, U 0.02 at 180° | d08:L457 to L509 | Assessment answer |
| D08-F33 | P102: (0.9, 0.100, 30°, 0.100), (0.6, 0.150, 150°, 0.250), (0.75, 0.120, 270°, 0.500); referenceM 0; construction 0.0015 kg·m/u, 0.0005 kg·m²/u | force balanced; U_z 0.03150000000000001 at 248.21321070173818°; state `balanced-at-rest-only`; worst couple reading 2273.03 within 2700 kg·mm² | d08:L511 to L541 | Assessment answer, graphical |
| D08-F34 | P103: (1.4, 0.090, 15°, 0.120), (0.9, 0.130, 135°, 0.380), (1.1, 0.110, 245°, 0.520); planes 0.05, 0.65; radii 0.12 | m_L 0.6062003677797697 at 215.53162438942638°; m_M 0.6683086285086033 at 27.15021916148181° | d08:L543 to L564 | Assessment answer |
| D08-F35 | P104: (0.8, 0.120, 70°, 0.700), (1.2, 0.100, 200°, 0.250); planes 0, 0.6; radii 0.1; referenceM 0.6 | m_L 0.8121480311924574 at 28.680083659037106°; m_M 0.8857075573523554 at 275.62299974866113° | d08:L565 to L584 | Assessment answer |
| D08-F36 | P105: (0.6, 0.150, 0°, 0.150), (0.9, 0.100, 100°, 0.500); bearings 0, 0.6; 1500 rev/min | F_A 1642.1870353190104; F_B 1837.3752751609516; after two-plane balancing both zero | d08:L585 to L609 | Assessment answer |
| D08-F37 | P106: (0.25, 0.160, 0°, 0.100), (0.25, 0.160, 180°, 0.500); bearings 0, 0.6; 1800 rev/min | F_A = F_B = 947.4820225045785, opposite; coupleMoment 568.4892135027469 | d08:L610 to L634 | Assessment answer |
| D08-F38 | P107: (1.0, 0.100, 0°, 0.200), (0.8, 0.125, 90°, 0.500) plus trial.l 1.414213562373095 kg at 225° (plane L 0.1, r 0.1); planes 0.1, 0.6; bearings 0, 0.7; 1000 rev/min | residual force balanced; coupleMoment 452.1491269861373; F_A′ = F_B′ = 645.9273242659104, opposite | d08:L636 to L658 | Assessment answer, LO4 |
| D08-F39 | P108: (0.5, 0.100, 0°, 0.200), (0.5, 0.100, 180°, 0.400); planes 0, 0.6 and 0.25, 0.35 and 0.2995, 0.3005; radii 0.1 | masses 0.16666666666666669; 1.0000000000000004; 99.99999999999993 kg (each plane); ratio 6.000000000000002 | d08:L660 to L697 | Assessment answer, LO4 |
| D08-F40 | The answer rule of 3.6 and the reading rule of 3.7 against the printed answers and the slips, assessment and practice | assessment 19 of 19 as intended; practice P005 to P008 9 of 9 | d08:L748 to L770; d08x:L128 to L137 | Marking check |
| D08-F41 | Preset run, queries φ = 0, π/2, 2π | F_A (441.81734283946315, 211.14706988283407), F_B (−273.4238844580865, −289.6702291092745), total (168.39345838137658, −78.52315922644073), couple vector about L (223.8838673647757, −235.5784534046069) at 0; turned a quarter turn at π/2; φ = 2π returns the φ = 0 values (seam); couple vector 90° ahead of U_z | d08:L866 to L888 | Query, seam, YQ5 |

Coverage of the template's categories: ordinary source-style cases F24 to F39 (new numbers, no source); independently derived nominal F0, F1; limit and zero F12 to F14, F17 to F19; invalid cross-field F22; invalid single-field F20, F21, F23; **singular** F10 (coincident planes) and F15 (coincident bearings), with F11 approaching F10 and becoming `infeasible`; branch and event: none in the model (2.6); symmetry and property F2 to F4, F16, F41 (seam); force and moment balance: F1, F5 to F7, F14 (residuals after correction); grid convergence and exact-approximate agreement: not applicable (no numerical method, no short form); graphical calibration F8, F9, F25, F29, F33.

### 5.2 Reference execution, properties and browser scenarios

**Executed** (22 December 2026, Windows 11, Python 3.11.9, `py -3.11 -B`): `reference/d08_reference.py`, exit 0, about one second, output byte-identical on a second run, line-feed endings; the chapter output as committed by the plan (not re-run here). Largest disagreement between routes, per quantity, over every case where it occurs (d08:L773 to L792): force phasor, components against complex numbers, 5.0 × 10⁻¹⁷ of S; couple phasor 9.5 × 10⁻¹⁷ of S_z; corrections, components against the lever rule, 2.8 × 10⁻¹⁶ of S_c; corrections with moments about L against about M, 2.8 × 10⁻¹⁶, and about five other planes 1.4 × 10⁻¹⁶; the couple moved by rule (2), 2.9 × 10⁻¹⁷; bearing loads, lever shares against 3D cross-product moment balance at 720 rotor angles, 2.7 × 10⁻¹⁶ of ω² S, and after correction 6.1 × 10⁻¹⁶; shaking couple against 3D samples 1.5 × 10⁻¹⁶; the A003 residual loads 3.0 × 10⁻¹⁵; the query, phasors turned against 3D evaluation at the angle, 2.5 × 10⁻¹⁶ (d08:L888). 210 comparisons in 16 quantities. The chapter script found corrections with two reference planes agreeing to 8.7 × 10⁻¹⁶ and bearing loads against samples to 2.0 × 10⁻¹⁵ (ch:L493 to L495). Section 9 of the d08 output confirms that all 67 cited chapter values print the same digits (d08:L795 to L864).

**Executed** (24 December 2026, the same machine and Python, Phase B): `d08_reference.py` re-run, output compared byte for byte with the committed file: identical (the script and its output are unchanged in revision 0.3); `d08_extra.py` (new), output `d08_extra_output.txt`; `make_fixtures.py` (new), which writes `draft/fixtures.json` (42 fixtures, D08-F0 to D08-F41), byte-identical on a second run; `check_content.py` (new), which looks for every number of `draft/content.md` in the two outputs: 1 274 numbers, 1 274 found. That check shows that each number is printed by a reference script, not that it stands in the right sentence; no independent reviewer has read the manuscript.

**Executed** (24 December 2026, revision 0.4, the same machine and Python): `d08_reference.py` re-run, only its revision line (d08:L2) changed; `d08_extra.py` re-run, its revision line (d08x:L1) changed and sections E8 (full values), E9 (practice checks, 9 of 9) and E10 (working values) added after d08x:L63, lines 2 to 63 unchanged; `make_fixtures.py` run twice, byte-identical (42 fixtures); `check_content.py`: 1 466 numbers of the manuscript, 1 466 found.

**Draft written sections (revision 0.6).** Executed on 24 December 2026 (Windows 11, Python 3.11.9, `py -3.11 -B`): section E11 was appended to `reference/d08_extra.py`; the lines of its output that were there before are unchanged, so every citation holds. `reference/make_fixtures.py` adds a `written` block to `draft/fixtures.json`; its 42 fixtures are unchanged, and only its revision field changed besides. `reference/check_content.py` still finds all 1 466 numbers of the unchanged manuscript. `tests/content.test.ts` compares the givens, answers, slips and printed numbers of `content.ts` and `lesson.ts` with the fixture file and checks the printed arithmetic; `tests/view.test.ts` and `tests/run.test.ts` check the view and the run adapter. These are unit tests of drafts, not a gate pass: no screen exists and nothing was run in a browser.

**Draft screens (revision 0.7).** Executed on 28 December 2026 (Windows 11): the unit tests of the topic (model, run, view, content and screen tests, the last in jsdom) with the shared check for internal IDs in learner text, 237 of 237 passed; the type check of the repository and lint of the topic folder, clean; the catalogue generator in both modes. On a temporary preview build that admits D07 and D08 (restored afterwards), in Chromium only: the two browser specs, 12 passed, and the shared accessibility and internal-ID sweeps for D08, 7 passed; screenshots at 1280 px and 375 px of the changed screens were looked at. `reference/check_content.py` found all 1463 numbers of the manuscript; the other reference scripts were not re-run, and neither they nor the fixture file changed. Not a gate pass: no other browser, device, screen reader or reviewer.

**Property tests** (to be written in T2, not executed): corrections independent of the reference plane and of the order of the masses; every z shifted by a constant changes nothing; U_z changes by −U Δz when the reference plane moves; bearing loads with ω²; F_A + F_B = ω² U (D07's total force); after the exact corrections U = 0, U_z = 0 and both loads zero at every φ; a shaft balanced at rest only has F_A = −F_B; query at 2π equals query at 0; the couple vector is U_z turned a quarter turn ahead.

**Sentence tests:** every number in an observation equals the model value formatted by YS5; every speed carries rev/min; every angle is counter-clockwise from the 0° line; every "opposite directions" sentence appears only when F_A = −F_B to rounding.

**Browser scenarios** (shared tests referenced, master Q1): entry state; A001 Release then Play; A002 Balance in L; A003 select M, drag to 44°, select L, drag to 208°, both closed markers; reduced motion; keyboard-only route; mobile at 320 and 390 px; the P006 construction with the table, both polygons, a wrong couple arrow sign and the three hint rungs, Undo and Redo; P102 marked; save, reload and export reparse (JSON and both CSV tables); a Solved problem with hint, retry and reveal; an Assessment item answered wrong and right.

### 5.3 Objective → activity → assessment → fixture traceability

| Objective | Content | Activity | Solved | Assessment | Fixtures |
|---|---|---|---|---|---|
| LO1 | C1, C2, C3 | A001, A002 | P004; P008 (also P002, P006) | P101, P102 | F5, F6, F12 to F14, F27, F31, F32, F33 |
| LO2 | C2, C4, C5 | A003 | P001, P002, P003; P005, P006, P007 | P103, P104 | F0 to F3, F7 to F9, F10 to F13, F16, F19, F24 to F26, F28 to F30, F34, F35 |
| LO3 | C6 | A001, A003 | P001, P004; P005, P008 | P105, P106 | F1, F4, F5, F7, F17, F24, F26 to F28, F31, F36, F37, F41 |
| LO4 | C3, C5, C7 | A002 | P004 step 6; P008 (d) | P107, P108 | F6, F10, F11, F38, F39 |

### 5.4 Source answer discrepancies and rights

None recorded: no source was opened (1.4). If the notes give a different answer, notation or method for any problem of 3.4 or 3.5, a row is added here with the source ID, the discrepancy and the disposition before any release.

### 5.5 Findings

Findings against the chapter plan (`chapters/CH06-dynamics/MASTER_PLAN_D07-D12.md`, draft 1.0). The plan is not edited.

| ID | Finding | Plan reference | Disposition in this file |
|---|---|---|---|
| 5.5-F1 | Activity 3 moves the balance masses "in 5° steps", but the exact angles are 207.706° and 43.542°: with the nearest 5° steps (210°, 45°) the bearings still feel 20.5 N and 9.0 N; with (205°, 45°) 27.8 N and 15.7 N. The observation "nothing now" is not reachable on any step grid | 6.2 heading 7, row 3; d08:L125, L126 | Whole-degree steps: the best, (208°, 44°), leaves 2.33 N and 3.40 N (d08:L122); the sentence gives the model's residual |
| 5.5-F2 | The plan names cases W1, W2, P1, P2, which collide with master L4's `<topicId>-Pnnn` | 6.2 heading 9; master L4 | D08-P001 to P008 and P101 to P108 with the mapping of 3.4 (as D07 5.5-F2) |
| 5.5-F3 | Activity 3 needs two handles (one mass in each plane), but YN1 allows one handle | 6.2 heading 7; YN1 | One handle and a plane selector (a button equivalent, X9, outside the five-control count, as D07 5.5-F9) |
| 5.5-F4 | YN5 allows one empty phasor diagram on the stage, but D08's activities need two polygons (the plan's own More columns name both) | YN5; 6.2 heading 7 | One diagram whose polygon is set by the activity and, in A003, by the plane selected; the other polygon in More |
| 5.5-F5 | L2 gaps: the plan's four cases are all by components; the graphical couple-then-force construction (YP2, the starter's "learner-built with geometric scoring") has no case; the classification of LO1 has only a practice case (P2), and moments about another plane (heading 3 (d)) none | 6.2 headings 9, 10 | Added P002 and P006 (graphical), P004 (worked classification), P007 (moments about M) |
| 5.5-F6 | YQ5 says the couple phasor is drawn "in the direction of the mass" but gives no rule for a mass on the other side of the reference plane, which W2 needs; the plan says only that W2 "teaches" it | YQ5; 6.2 heading 9 | Signed arm and the reversed arrow (2.4 (1), C2, 3.7 S1) |
| 5.5-F7 | No zero rule is given for the couple phasor or for a correction, so "balanced at rest only" and "no correction needed in this plane" have no numeric test, and neither states its scale | YQ2, YQ4, YM3 | Zero rules of 2.3 with the scales S_z and S_c; states of 2.6 |
| 5.5-F8 | YE2 (D08) and YE7 (D12) both claim "bearing reactions" of a two-bearing rotor: D08's for rotating masses, D12's for a gyroscopic couple. The lever rule for a couple on two bearings is the same equation; master P2 asks for one owner | YM1 | Revision 0.3: D08 owns item 4 for rotating masses, including its couple case; D12 keeps its gyroscopic pair with the weight shares; no edge from D08 to D12 (2.7). A shared statics primitive, if wanted, is for the consolidation (YB-2) |
| 5.5-F9 | The plan's preset and activity sentences give bearing loads as sizes only. "One up while the other is down" (activity 1) is true for the pair only at some rotor angles; the loads are opposite at every angle | 6.2 heading 7, row 1 | "In opposite directions" (3.3), with the angles on the rotor in More |
| 5.5-F10 | YQ4 and YM3 make coincident planes `singular` but do not cover planes very close together, where the masses grow as 1/gap (315 kg at 1 mm on the preset), nor coincident bearings, nor reversed planes or bearings, nor any domain | YQ4, YM3 | `infeasible` above 100 kg, `singular` bearings, order and range states (2.2, 2.6) |
| 5.5-F11 | YX1's idealisation for D08 says "simple bearings" but not that the bearing loads exclude the static weight, nor which body pushes on which | YX1; principle 3 | "The forces of the shaft on its bearings", without weight (2.1) |
| 5.5-F12 | Heading 12 asks for a property test "shifting all z by a constant changes the couple phasor only when U ≠ 0". That holds for moving the reference plane, not for shifting every z together with the planes, which changes nothing | 6.2 heading 12 | Both tested separately: F2 (reference plane, rule (2)) and F3 (datum shift: no change) |
| 5.5-F13 | The plan does not say how the classification of LO1 is assessed when a shaft is unbalanced but has zero couple about one particular plane (a force acting at that plane) | 6.2 heading 10 | Classification by U first (2.5 `balanceState`) |

Findings about D07 (recorded in revision 0.2; all three were answered by D07 revision 0.3, checked in its file; D07 is not edited by this topic):

| ID | Finding | D07 reference | Disposition |
|---|---|---|---|
| 5.5-F14 | D07's reading rule (a vector band τ about the exact answer) is too loose when carried to D08's two-stage construction: the band on C_L reaches 24 to 33 % of its size | D07 3.7 | D08 marks readings against the learner's own drawing first and keeps τ as a calibrated outer bound (3.7). Adopted by D07 0.3 (its 3.7 Reading marking now has the same primary rule) |
| 5.5-F15 | D07's mass count limit (1 to 6) applies to its validated input; D08 sums up to six masses plus two balance masses, so if D08 called D07's `validate` with the balance masses included it would be refused | D07 2.2 | D08 counts the trial masses separately (2.2); Adopted by D07 0.3 (its 2.7: the owned arrow sum has no count limit) |
| 5.5-F16 | D07 2.7 lists D08 as consuming the one-plane correction "for its activity One plane is not enough"; this file also uses it in P107 | D07 2.7 | Adopted by D07 0.3 (its 2.7 D08 row names P107 and the knife-edge result) |

Topic-level findings:

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F17 | The couple's closed marker shows at two neighbouring degrees (43° and 44°) at the A003 scale, and the force marker then shows at 207° or 208° with M at 43°, so both rings show at three settings (corrected in revision 0.3; revision 0.2 said the force polygon decides) | Accepted: all three leave under 7 N at either bearing against 490 and 398 N before; the manuscript names all three and the best one (d08x:L24 to L27) |
| 5.5-F18 | The 45-minute effort, the display rates, every domain bound and the 100 kg infeasible limit are unmeasured proposals | Kept as `[New]` |
| 5.5-F19 | Revision 0.2 printed the P107 mass as 1.41 kg. Taken literally it gives 642.53 N at bearing A, which the rule of 3.6 rejects against 645.93 N, and the shaft would not be exactly balanced at rest | Revision 0.3: the item gives 1.414 kg, whose loads are accepted (d08x:L32, L33); the expected answers are unchanged |
| 5.5-F20 | Method M4 has no practice case in which the learner shares pulls between bearings that are not in the balance planes: P005 and P008 have their bearings in the planes. The method is worked (C6) and assessed (P105) | Open (master L2): a further practice case needs a new fixture and reference values; not added in this repair |
| 5.5-F21 | 2.5 makes a bearing force's angle `underdetermined` "when the size is zero (rounding only)" but 2.3 gave no zero rule or scale for it | Revision 0.5: S_b and the rule in 2.3 |
| 5.5-F22 | 2.3 said the scales include the trial masses "when present", which does not say whether the shaft's own quantities change when a trial mass is placed | Revision 0.5: they do not; only the residual quantities include the trial masses, as the fixture tolerances of F1 and F6 already assume |
| 5.5-F23 | 2.5 listed S_c as always valid, but it has no value when z_L = z_M; a gap or span of the order of 10⁻³⁰⁰ m passes validation and gives shares that are not finite numbers | Revision 0.5: S_c `singular` with the planes; such a gap or span counts as coincident (2.6) |
| 5.5-F24 | The pair of F39 at a 1 mm gap needs exactly 100 kg in exact arithmetic, so rounding could put it either side of the limit; three figures print F18's 100.0027 kg as "100 kg", not beyond 100 kg | Revision 0.5: rounding allowance of 1 × 10⁻¹² on the limit; more figures when needed (2.5, 2.6) |
| 5.5-F25 | Section 4 quotes the direction of each bearing force and draws the balance masses from `query(φ)`, but 2.5 listed neither; no code was given for a snapshot of another model or setting | Revision 0.5: added to 2.5 and 2.6 |
| 5.5-F26 | `coupleMoment` of 2.5 is the couple of the shaft's own masses. F6 and F38 ask for the couple left after a trial mass; the two agree there only because the reference plane is L, where that mass has no arm. 2.5 has no run-level couple left | Open for the interface: it reads the query's residual couple vector (any φ), not `coupleMoment`, when it states the couple left |

**Provisional choices of revision 0.6** (made where this file left them open, following what the Gears topics and D07 do; each waits for the owner or faculty):

| ID | Choice | Why | To reverse |
|---|---|---|---|
| 5.5-F27 | An angle is also accepted a whole turn back or on (−163.1° for 196.9°). Tolerances are otherwise exactly 3.6: atol + 0.005 of the answer | "On the circle" in 3.6 | `content.ts` |
| 5.5-F28 | New learner wording, not in the audited manuscript: the question options and replies of the seven concept quick checks, built from the manuscript's prediction prompts; the Overview guess (the choice of D08-A003, which of the two masses to set first; until revision 0.7 it was that of D08-A002, which the page's own heading and objectives answered); the four recall questions and answers; the wrong statements set against the five "wrong ideas put right"; the replies for a wrong value that matches no known slip; the short sentence after a right practice answer; the captions of the worked-problem figures; the fault messages of the drawing marking that 3.5 and 3.7 do not give | The shared reading and problem pages have places for them; the manuscript has none of these | `lesson.ts`, `content.ts`, `view.ts`; a manuscript revision |
| 5.5-F29 | The two tables of concepts 3 and 7 and the share table of concept 6 are sentences | The shared reading page holds no table | `lesson.ts`; a shared table part |
| 5.5-F30 | The wrong options of each choice carry their own reply; question 1 is three choices, one for each shaft | The shared answer fields are single choices | `content.ts` |
| 5.5-F31 | The geometry and reading marking of 3.7 is written in the topic's `view.ts`, as D07 has its own | The shared construction kit builds velocity diagrams only, and no shared part marks a sum of vectors | Move it to a shared kit that D07 and D08 both use |
| 5.5-F32 | The "open this case in the Experiment" sentences are kept apart from the steps (`TRY_IN_LAB`) | Since revision 0.7 the screens open P001, P003, P005 and P008; the sentences stay apart from the steps, under the figure | `content.ts`, `Figures.tsx` |
| 5.5-F33 | A question keeps its hint rungs in `HINTS`, since the shared card shows a hint button for practice only; the figures exist as captions and text alternatives, their drawings as data in `view.ts` | The hint button is shared code | A shared change |
| 5.5-F34 | The objectives are worded with "balance" for "correction", and the second no longer names the order of the two polygons. The Overview lists these four titles. The plain outcomes of the manuscript are not shown, and the unused list of them in `lesson.ts` is deleted | The shared Overview prints the manifest's titles on the page of the opening guess | `topic.ts`, 1.2; a shared change, or the plain words as the titles |
| 5.5-F35 | In the Experiment the guess sits above the stage, and what answers it waits for the guess or the action: the pair's bearing sentences, couple polygon and couple total (action: Play); the bearing forces with the mass in plane L, drawn or written (action: Play after Balance in L); the order of the two masses in the instruction, the exact balance and the settings near it (action: one committed angle) | So that nothing answers an open guess; the guess stays optional and unmarked | `TryBalance.tsx` |
| 5.5-F36 | Each prediction prompt of 3.2 is asked as the quick check after its block's key statement and figure, which answer it | The order of the shared reading page | A shared reading page that asks first |
| 5.5-F37 | Specified and not built: one question at a time with a navigator (3.5: the page lists all eight, and the note no longer says "one at a time"); the saved observation and notebook (4); the JSON and CSV export, the construction and print records and import (4.1) | No shared part for them, or out of the draft's scope | Build them |
| 5.5-F38 | Some working figures and slip values are arithmetic in the text files on the givens and the model's values, not model outputs: the lever shares, the m r each bearing carries and its sums (concept 6, question 5), the speed slip and the equal-share slip, the ratios of P003 and P108. `tests/content.test.ts` compares them with the fixtures. The reason asked in P008 (d) is a concept choice typed in `content.ts`; the other marked choices are taken from the model | They are steps of a learner's working, or deliberate mistakes, which the model does not compute | Move them into the model |
| 5.5-F39 | U_z, z_A, z_B and F_A keep the underscore form | Unicode has no subscript z and no subscript capitals. For the owner: a shared way to set subscripts would fix every topic | `lesson.ts`, `content.ts`, `view.ts`, the manuscript |
| 5.5-F40 | A case typed into the address (`?case=P005` or `P008`) shows balance masses of the exact size on the drawing and, after a turned mass, the exact balance under More, which answer that practice problem. The page offers the link only after a right answer or the shown solution | 3.3 starts the third activity with balance masses of the right size | Start a practice case without sizes, or gate the address |
| 5.5-F41 | A reply does not print a marked answer: a reading that does not match the drawing is sent back to the Measure tool, and the replies to wrong choices of P008 and of questions 1, 2, 5, 6, 7 and 8 no longer state the right choice | The reply stands between the learner and a free retry | `Kit.tsx`, `content.ts`, 3.5, 3.7 |
| 5.5-F42 | Screen wording that differs from the manuscript: P003 says "as found before" for "as in step 5"; concept 1 and the reply about bearing forces add "with m r in kg·m" | The card numbers its own steps; the unit is needed in the sentence | `lesson.ts`, `content.ts`, or a manuscript revision |
| 5.5-F43 | The worked drawing of P002 and the lab links of P005 and P008 read what the shared problem card prints (steps shown, result, solution) | The card gives its figure no news of either; a change of the card's markup would stop both, and `tests/rig.test.tsx` covers them | A shared way for a card to tell its figure |
| 5.5-F44 | In the second activity the couple polygon, its text alternative and its total are not shown on entry or after Balance in L, until a guess or Play after Balance in L; a sentence in its place says when it appears. 3.3 has it on screen from the start | The mass in plane L has no arm about L, so the polygon is the same before and after, and its open gap answers the guess "quiet or still shaking" | `TryBalance.tsx` |
| 5.5-F45 | In the third activity neither plane is selected on entry and no polygon or couple total is shown, until the learner guesses (the selector then reads M, as in 3.3) or picks a mass (its diagram). The selector lists L before M, where 3.3 writes M / L. A solved problem's case asks for no guess and starts on M | The guess asks which mass to set first: a preselected plane, its polygon or the order of the list would favour one | `TryBalance.tsx` |
| 5.5-F46 | 2.2, 2.7 and 4.1 gave the solver configuration as `{}`, while the shared run adapter writes the one-plane model's version (`modelD07`) into `solverConfig` and the adapter also recorded a method and a zero rule, so the model's own `solve` refused a run the adapter recorded | The model accepts exactly `{ modelD07: "0.1.0" }` (the ruling made for F02 and F04); 2.2, 2.6, 2.7 and 4.1 say so. The adapter records no setting of its own | `model.ts`, `run.ts`, 2.2, 2.6, 2.7, 4.1 |

**Requests from other specifications (revision 0.3).** Found with `grep -rn "D08" topics/*/SSOT.md chapters/*/MASTER_PLAN*.md` on 24 December 2026.

| Source file and section | Request | Adopted | Reason or where |
|---|---|---|---|
| `chapters/CH06-dynamics/MASTER_PLAN_D07-D12.md`, rules YE2, YM2, YM3, YQ2, YQ4, YQ5, section 6.2 | D08 owns the two-plane set, with the edge from D07; coincident planes singular; the stated cases and tests | Yes (already in revision 0.2) | 1.1, 2, 3, 5; differences in 5.5-F1 to F13 |
| `chapters/CH06-dynamics/MASTER_PLAN.md` (D01 to D06), integration table | "The radial force on the crank (E4) is a natural lead-in" to D07 and D08 | No | D08 consumes no D01 quantity; it starts from D07, where any lead-in belongs |
| `topics/D07-rotating-mass-balance-one-plane/SSOT.md` 1.3, 2.7, 5.5-F6 | The second plane, couples and the split of the force between two bearings are D08's; D08 consumes D07's arrow sum, zero rule, one-plane rule and knife-edge result | Yes | 2.7 items 3 and 4 and the consumption paragraph |
| `topics/D09-reciprocating-mass-balance/SSOT.md` 2.7, 5.5-F8 | One owner for the arm-weighted couple sum; whether D09 should consume D08's couple phasor | Offered (D08's side); taken up by D09 0.3 | 2.7: item 1 offered as a candidate and taken up by D09 0.3 as a candidate edge; the consolidation YB-2 confirms |
| `topics/D09-reciprocating-mass-balance/SSOT.md` 2.4 (the reference-plane rule, "D08 2.4 (2)"), 2.2 (range of z "as D08"), 3.6 and 5.1 (tolerances "as D08") | Clauses and patterns cited from D08 | Yes (no change) | Rule (2) and the range of z are unchanged; no section of this file was renumbered |
| `topics/D10-dynamic-link-forces/SSOT.md` 2.7 | Rotor unbalance stays with D07 and D08 | Yes (no change) | Exclusion only; nothing asked |
| `topics/D12-gyroscopic-effects/SSOT.md` | None (it does not cite D08). The overlap on bearing forces is decided from D08's side | n/a | 2.7 "Boundary with D12"; 5.5-F8 |

## 6. Implementation and readiness

Later T2 files, only after scope approval, D07's approval and the master Q3/Q4 queue (D08 follows D07; YD-12): `topic.ts` (2d-only, one surface, no Plant visit), `lesson.ts`, `model.ts` (section 2, using D07's sum through its approved API), `Lab.tsx`, original assets D08-FIG1 to D08-FIG8, `tests/reference.json` cut from the two reference outputs, model, content, sentence, construction and browser tests. Shared parts likely needed (plan section 5, none built, none approved): the rotor drawing kit with a side view, the phasor and polygon diagram, and the construction kit extended with a second drawing tab and a table step. No dependency is added. **Phase B drafted on the owner's instruction of 24 December 2026 ("resume the task and finish fully")**: `draft/content.md` and `draft/fixtures.json` exist. Since revision 0.5 a draft `model.ts`, its fixture and property test and a draft `topic.ts` exist, and since revision 0.7 draft screens with their tests and two browser specs, for preview-only builds; the topic is in no production build. T0 and every gate below stay BLOCKED.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is a draft, unreviewed; D07, its prerequisite, is also unreviewed. The numbers were computed by two independent scripts with several routes each (5.2); no independent reviewer has read the derivation (FY-12) |
| Source/rights and faculty content review | BLOCKED | No source opened (1.4, FY-1); FY-2, FY-3, FY-14, FY-15; every `[Memory]` statement |
| Scientific and content tests | BLOCKED | The draft model, run, view, content and screen tests exist (5.2); they are not a gate pass: the model, the lesson code and this specification are unreviewed |
| Integrated browser/UX/accessibility | BLOCKED | The screens and two browser specs exist and were run in Chromium on a temporary preview build (5.2, revision 0.7); no Firefox or WebKit, device, screen reader or reviewer. Not a gate pass |
| Performance/security/export | BLOCKED | Not executed; the export and import of 4.1 are not built (5.5-F37) |
| Candidate approval and release smoke | BLOCKED | Not deployed; no approval of this file, of D07, of the chapter plan or of its decisions YD-1 to YD-13 |

Record: revision 0.2 from baseline `08c7060` on branch `claude/content-d08`; revision 0.3 (Phase B) on branch `claude/phase-b-balancing`, cut from `integration/wave1-2026-12-22` at `eed47aa`; master revision 0.11. No reviewer, lock, CI run, artifact or URL exists for D08.

## 7. Working decisions awaiting the owner

The chapter plan's owner decisions YD-1 to YD-13 are undecided. On the owner's direction of 22 December 2026 this file proceeds on the plan's recommendation for each one it relies on, to be ratified afterwards.

| Decision | Recommendation relied on | Where used here | To reverse |
|---|---|---|---|
| YD-1 Chapter placement | One folder `chapters/CH06-dynamics/`; split at consolidation | Header, 1.1, 5.5 cite the plan by that path; no chapter number shown | Change the path in the header, 1.1 and 5.5 |
| YD-6 Plant visit | None now | 3.3, 4, 6 | Add a station section to 3 and 4 and a second surface policy |
| YD-7 Structure | One mode, optional unmarked guess, at most three activities, five controls, the YN5 exception of one diagram | 3.3, 4 Layout, 1.3 | Rewrite 3.3 for Guided and Explore modes and add an Explore panel to 4 |
| YD-11 Label prefixes | Y-prefixed plan labels kept until consolidation | Every YC, YS, YQ, YP, YX, YM, YE, HY, FY, CY reference; the convention name `rotor-ccw-v1` | Rename at consolidation |
| YD-12 Queue | Master Q3's place of D08 (after D07, before D09) | 6 | None needed here |

YD-4 (g) is not used: this model has no weight moment (2.2). YD-2, YD-3, YD-5, YD-8, YD-9, YD-10 and YD-13 concern D09 to D12 and are not used. Plan rules applied as working proposals (they need the family chapter SSOT, YB-2): YC1 and YC2 (rotor frame, planes L and M, moments about L by default), YS1 and YS5, YQ2, YQ4, YQ5, YP1, YP2, YX1, YM3, YN1, YN4, YN5; and CY-14 (learner tolerance 0.5 %, pending FY-5), used in 3.6. D07's specification (revision 0.4, unreviewed) is relied on for the consumed rules of 2.7 and for the patterns cited as "as D07"; if D07 changes in review, those references change with it. Proposals of this file that await faculty: the domain bounds and the 100 kg infeasible limit (2.2, 2.6), the zero rules and their scales (2.3), the display rates (2.8, 3.3), the marking tolerances (3.6), the table step, the construction tolerances and the reading rule (3.7), the assessment items and wording (3.5), and the new cases P002, P004, P006, P007.

## Change log

**Revision 0.1-authoring:** starter. **Revision 0.2 (22 December 2026):** rewritten to the topic template against master revision 0.11, from the chapter plan draft 1.0 section 6.2 and the D07 specification revision 0.2, on the owner's direction of 22 December 2026 ("Documents only", Phase A). Replaced: sections 1 to 6 of the starter. Kept: the starter's scope (force and couple phasors, ΣU = 0 and ΣzU = 0, distinct correction planes, "coincident planes singular; origin invariance", D07 prerequisite, 2d-only, learner-built polygons with geometric scoring) and its hand-check as fixture D08-F0, executed and correct. New: four objectives with mapping; signed derivation with the reference-plane rule, the lever rule and the bearing loads; input, output and state tables including coincident and close planes, coincident bearings, the zero couple arm and the balanced at rest only state; zero rules; ownership and consumption statement; six-section design; three activities with task contracts; eight worked and practice cases (four new) with stepwise solutions; eight assessment items with answer rules, tolerances, hints and feedback; the learner-built couple and force polygons with calibrated marking; export contract; 42 fixtures; findings; working decisions. Added `reference/d08_reference.py` and its output. No owner decision was taken; YD-1 to YD-13 remain open.

**Revision 0.3 (24 December 2026):** Phase B, on the owner's instruction of 24 December 2026 ("resume the task and finish fully"; recorded as the go-ahead for Phase B, not as a scope review, source check or faculty approval; T0 and every gate stay BLOCKED). Added `draft/content.md`, `draft/fixtures.json`, `reference/d08_extra.py` with its output, `reference/make_fixtures.py` and `reference/check_content.py`; `d08_reference.py` and its output are unchanged. Reconciled with the sibling specifications (5.5, "Requests from other specifications"). **Adopted:** D07 is now cited at revision 0.3, and its answers to 5.5-F14, F15 and F16 are recorded; from D08's side of the overlap, D08 owns the bearing split of rotating masses and D12 keeps its gyroscopic pair (2.7, 5.5-F8); the couple phasor is offered to D09 as a candidate consumer (1.1, 2.7). **Not adopted:** the D01 to D06 plan's suggestion of the crank's radial force as a lead-in. **Corrected:** the P107 mass printed as 1.414 kg (5.5-F19); the reference for U (D07 2.4, not its equation (2)); the "too heavy" sentence no longer blames close planes (2.6); "nearly double" is now "roughly double" (C7); the three settings at which both A003 rings show (3.3, F9, 5.5-F17); the drawing readings of P002 and P006 distinguished from the component values; the P001 force parts shown to two decimals; the reading-marking rule worded as D07's (3.7). The x sums of P003 and P005 are now written with parts that add to them (d08x:L61 to L63). No model equation, input, output, fixture identifier or expected value changed.

**Revision 0.4 (24 December 2026), audit repair:** repaired after an independent audit of the drafts; no model equation, input, output or fixture identifier changed. No earlier expected value changed, except that F1 now records the residual load its cited line prints (9.1e-13 N, inside the same upper bound). Manuscript (D08-content-0.2): "Words and symbols" list; all learner text inside blocks; the arm never called z, and m r × arm in place of m r z; U_z for the kg·mm² total and "couple" for N·m; the 800 mm bearing span and the 444 N working in Concept 1; the bearing-force sharing and its working in Concept 6 with figure D08-FIG8; moments about plane M worked in P003; the method list of Solved problems; prediction prompts before their answers; FIG2 turned a quarter turn; text alternatives for the worked diagrams; the drawing kit introduced; careful-drawing accuracy distinguished from the marking bounds; chained working shown with more figures; practice feedback with values that can be reproduced; a choice with a marking rule in P008 (d); shafts P, Q, R in Question 1; an after-balancing choice in Question 5; new title for Question 6. This file: the same corrections, 173.5° for U_z about L in P007, the F1 digit of C_L, 5.5-F20 (open). Fixtures: a unit for every numeric expected value, angles compared modulo 2π, every number cited on a line that prints it in full, the wrong lines of F12, F13, F14, F5 and F7 corrected, F1's residual taken from the sampled route, F32 keys P, Q, R, F36 gains the after-balancing choice and F40 the practice checks. Reference scripts: revision number, and sections E8 to E10 of `d08_extra.py`. D07 is now cited at revision 0.4. T0 and every gate stay BLOCKED; no approval or PASS is claimed.

**Revision 0.5 (24 December 2026), draft model:** `model.ts`, `tests/model.test.ts`, `topic.ts` and `Lab.tsx` added as unreviewed drafts for preview-only builds. 2.3 to 2.7 and 3.7 state the bearing zero rule and scale, which masses the scales cover, the coincident and limit edge cases, the query's directions and trial positions and the unsupported snapshot (5.5-F21 to F26). No equation, input, domain or fixture value changed; `draft/fixtures.json` is regenerated with the new revision number only. T0 and every gate stay BLOCKED; no approval or PASS is claimed.

**Revision 0.6 (24 December 2026):** draft run adapter, view, written sections and their tests (`run.ts`, `view.ts`, `content.ts`, `lesson.ts`, `tests/run.test.ts`, `tests/view.test.ts`, `tests/content.test.ts`); no screen. `model.ts` is unchanged. Reference: section E11 appended to `d08_extra.py` (earlier output lines unchanged). `draft/fixtures.json` regenerated with a `written` block; the 42 fixtures are unchanged. 5.2, 5.5 (F27 to F33) and 6 updated. The learner manuscript is unchanged. No equation, domain, tolerance or answer changed. Not a review or an approval; T0 and every gate stay BLOCKED.

**Revision 0.7 (28 December 2026):** the draft screens, and repairs from an audit of them. Content version `D08-content-0.3`. Screen: the Overview guess is now which of the two masses to set first, and the objective titles beside it no longer give it away; in the Experiment the guess is above the stage and what answers it waits for the guess or the action; numbers that leave out the balance masses on the stage say so; the couple polygon of the second activity and the plane of the third wait for the guess or the action; a drawing that fails Check no longer prints the exact values; the mass of plane M is marked with plane M's radius; replies do not print marked answers; the marking arithmetic moved into `view.ts`, and an unused reading check was removed; the direction and after-balancing choices come from the model; "worked example" and "practice" name the cards; a side-view label has one more place to go on a narrow screen. `model.ts`, the reference scripts and `draft/fixtures.json` are unchanged. 1.2, 3.3 to 3.5, 3.7, 5.2, 5.5 (F28, F32, F33, F34 to F45) and 6 updated. Not a review or an approval; T0 and every gate stay BLOCKED. **Solver configuration (5.5-F46):** the snapshot check now accepts exactly the one-plane model's version and refuses the empty record.
