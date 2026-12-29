# D12 — Gyroscopic effects

Revision 0.6 | 29 December 2026 | Status: **draft (Phase A of `docs/PARALLEL_AUTHORING.md`: the topic specification, written to the topic template from the chapter plan draft 1.0; Phase B: the lesson manuscript `draft/content.md` and the fixture data `draft/fixtures.json`, drafted on the owner's instruction of 24 December 2026, "resume the task and finish fully"; not reviewed, not approved, authorises no code)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) at baseline commit `8a9f556` (local branch `claude/dynamics-d07-d12-plan-254d22`, which is `integration/wave1-2026-12-22` at `a94e728` plus the D07–D12 plan); no chapter SSOT exists for this family, the chapter plan `chapters/CH06-dynamics/MASTER_PLAN_D07-D12.md` (draft 1.0, non-normative) is the companion | Reviewer: pending

Sole topic SSOT for D12. It replaces the starter (revision 0.1-authoring). Master clauses are referred to by ID and not copied. Chapter plan rules (YN, YC, YS, YQ, YP, YX, YM) are proposals of a non-normative plan; this file applies them as working decisions (section 7), not as approved rules. Every number in this file is `[Derived]`: it was computed by `chapters/CH06-dynamics/reference/ch06_d07_d12_reference.py` (output cited as **ch:L*n***, line *n* of `ch06_d07_d12_reference_output.txt`) or by the topic-local script `reference/d12_reference.py` (output cited as **d12:L*n***, line *n* of `reference/d12_reference_output.txt`). Neither shares code with the application or with the other. No lecture notes or textbook were opened; every teaching statement and formula is `[Memory]` (recalled, checked numerically, **needs faculty review**, FY-10). Sentences in quotation marks are draft `[New]` learner wording. Where this file and the chapter plan differ, this file is the topic authority and the difference is listed in 5.5.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | D12 Gyroscopic effects; family Dynamics and vibrations, D subgroup (master A3). Chapter number and name wait on YD-1; no display number is used here |
| Prerequisite | M01 (as in the starter). It is a **learning** prerequisite: D12 uses the frame, a link, and the revolute pair with its one degree of freedom (the rotor turning in its bearings) and the idea of positive right-handed axes. D12 imports **no** M01 model API |
| Required prior skills (not edges) | Vectors in three components; the cross product and the right-hand rule; angular speed in rad/s and rev/min; moment of a force; the moment of inertia of a disc at school or first-year level |
| Model ownership | D12 owns models `d12-gyro-vehicle` and `d12-precessing-wheel` and the helper `d12-turn-rate` (2.10). It consumes no other topic's model. No consumer is proposed; no API is frozen |
| Duration | 50 minutes estimated `[New]` (chapter plan section 6), to be replaced by a measured figure |
| Difficulty | advanced |
| Status in the syllabus | Catalogue E/R3 (`TOPICS.md`), provisional; the syllabus is not approved |
| Subsection IDs | Six canonical sections. Concepts blocks `c1` to `c8` (D12-C1 to D12-C8); Experiment activities D12-A001 to D12-A003; worked and practice problems D12-P001 to D12-P006; assessment items D12-P101 to D12-P108; figures D12-FIG1 to D12-FIG6; fixtures D12-F0 to D12-F32 |

### 1.2 Objectives

| ID | The learner can | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|---|
| LO1 | Find the size of the gyroscopic couple, I ω Ω, for a rotor whose spin axis is turned, and the steady precession rate, m g d/(I ω), of a spinning wheel held level at one end | C2, C3, C5 | D12-A001 (and More of A002) | P001, P002, P003 (worked); P005, P006 (practice) | P101, P102 | F1 to F3, F6, F17 to F22, F30 |
| LO2 | Find the direction of the couple on the rotor from Ω × H, state the couple on the frame as its opposite, and predict how both change when the spin or the turn is reversed | C1, C3, C4 | D12-A002, D12-A003 | P001, P002 (worked); P004, P005 (practice) | P103, P104 | F0, F4, F6 to F14, F23, F28 |
| LO3 | Say, in the vehicle's own words, what a turning or pitching ship or a turning or climbing aircraft does because of its rotor (the bow or nose rises, falls, or swings to port or to starboard) | C6, C7 | D12-A002, D12-A003 | P001, P002 (worked); P004 (practice) | P105, P106 | F6 to F9, F15 to F17, F24, F28 |
| LO4 | Find the extra bearing forces that the couple makes on a rotor carried in two bearings, with their directions, and the total load on each bearing with the rotor's weight | C8 | D12-A002 (More) | P001 (worked); P004, P005 (practice) | P107, P108 | F6, F7, F10, F15, F18, F25, F26 |

Excluded content, and why (all pending YD-9 and FY-11): a spin axis inclined to the precession axis at any angle other than 0°, 90° or 180° (the general sin β case, and the extra couple from the rotor's transverse inertia that it brings); precession that speeds up or slows down, except at the instant of fastest pitching (2.7); the motion of the vehicle that results (D12 gives the direction of the tendency, not a ship's or aircraft's response); two- and four-wheeled vehicles on curves; a rotor mounted across the vehicle; gyroscopic stabilisers, gyrocompasses and instruments; the nodding of a released wheel (nutation) as a topic of its own (it appears only as a remark, 2.7); torque-free motion and Euler's equations in general. They are excluded because the chapter plan (YD-9) places them outside D12's first release; none is designed here.

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | "A ship's turbine spins thousands of times a minute. When the ship turns, the turbine pushes on its bearings, and the bow moves." `[New]` (FY-14; 5.5-F26) |
| Driving question | "What does the turbine do to the ship in a turn, and why?", asked of a turbine that spins clockwise seen from the stern. The chapter plan's wording, "Why does the bow rise when the ship turns to port?" (section 1), gives away the answer of the guess (5.5-F26) |
| Weak-learner scaffolds | One frame for the whole topic, drawn on every figure (x forward, y to port, z up); the spin's direction always given in words first ("clockwise seen from the stern") and turned into a vector by one fixed rule; one table of the three vectors beside every diagram; the reversal rule ("reverse either and the effect reverses") met in the Experiment before any calculation; the couple on the rotor and the couple on the frame never drawn on the same body (YQ10, principle 3 of the plan); one sentence after each action; units always written; hint ladders of two rungs in Solved problems and Assessment; plain word first, engineering term second (Chapter 1 X10 as working decision YD-7) |
| Transfer goal | The same rule, M = Ω × H, for any rotor whose axis is carried round: a propeller, a turbine, a grinding wheel on a turning arm, a bicycle wheel. D12-P005 (a disc on a turntable) and D12-P003 (a wheel on a string) carry the rule away from vehicles |

Likely misconceptions `[Memory]` (chapter plan 6.6 heading 3, plus M-f), each corrected where named:

| Tag | Wrong idea | Corrected in |
|---|---|---|
| M-a | The couple acts about the spin axis | C3, A002 (component table), P103 feedback |
| M-b | The couple acts about the turn axis | C3, A002, P103 feedback |
| M-c | The frame feels the same couple as the rotor | C4, A002 More, P001 step 5, P103 feedback |
| M-d | Spinning faster makes a gyroscope precess faster (it precesses slower) | C5, A001, P102 feedback |
| M-e | A spin parallel to the turn gives a couple | C6, A002 More (rolling), F11 to F13 |
| M-f | Gyroscopic bearing forces are always up and down | C8, A002 More (pitching), P004, P108 feedback |

### 1.4 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | **BLOCKED** | No source opened. Every numerical answer in this file is new and `[Derived]`: classification **replaced** (no source answer exists to retain or correct) |

Source intake (T0) is BLOCKED: the private lecture notes are not in the repository and no textbook was available (chapter plan 0.3, FY-1). Nothing restricted is in public Git (AGENTS.md rule 5). If the notes contain different problems, notation, sign rules or answers, rows are added to 5.4 and the numbers are re-run through `reference/d12_reference.py`. The words "active" and "reactive" gyroscopic couple are recalled usage (FY-10); see 2.6.

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | Two models and one helper, all owned by D12, version 0.1.0 (draft), no dependencies. `d12-gyro-vehicle` (static): a rotor whose spin axis is the vehicle's x axis, turned at a rate Ω about one of the vehicle's six signed axes; returns H, the active and reactive couples, the vehicle's tendency and, if a bearing span is given, the bearing forces. `d12-precessing-wheel` (swept over time): a spinning wheel with its axle level, one end on a pivot; returns the steady precession and, at each time, the axle's direction. `d12-turn-rate` (static helper): Ω = v/R. **Exact for the stated model** (YX1, 2.7): every output is a closed form of the stated idealisation |
| Geometry | Frames, origins, rotation representation and display mapping in 2.2 (master S1). Figures D12-FIG1, FIG4, FIG5, FIG6 |
| Assumptions | `Idealised` (YX1): rigid rotor, symmetric about its spin axis; spin speed constant relative to the vehicle (or stand); the vehicle's turn steady (constant Ω), or the instant of fastest pitching; rotor's centre midway between two simple bearings on its axis; the force that carries the rotor's centre round a turn, and the vehicle's own response, not modelled; wheel on a stand: point pivot, massless axle, no friction, steady motion only. Every number is a property of that model, not a measurement |
| Inputs | Tables 2.3, 2.4 and 2.5 |
| Equations | Derivation 2.6; outputs 2.8 |
| Outputs | Table 2.8, with per-quantity validity |
| Method | Closed form only. `solve` evaluates the outputs once; the wheel's `query(t)` evaluates the closed form at time t. No iteration, root search or time stepping runs in the application; work per call is constant and bounded |
| Boundary | 2.9: zero spin, zero precession and parallel axes are valid runs with a zero couple whose direction is "Not defined"; a wheel with no spin has no steady precession (`infeasible`); a wheel spun too slowly is outside the supported domain (`unsupported`); invalid inputs with their own sentences. No events, no branches, no singular state inside the valid domain |
| Sampling | 2.11: the vehicle model has no coordinate; the wheel's query coordinate is t in seconds, 0 to 60 s inclusive, export grid one turn round the stand in 72 intervals |
| Verification | Independent references `ch06_d07_d12_reference.py` and `reference/d12_reference.py` (routes A cross product, B quaternion-turned H, C whole-rotor angular momentum with transverse inertia, D I ω Ω sin β, E moments about the back bearing, S bisection, R release simulation; 5.2). Fixtures 5.1 |

### 2.2 Frames and conventions (master S1)

| Item | Vehicle (`D12-vehicle-xyz-v1`, chapter plan YC6) | Wheel on a stand (`D12-stand-xyz-v1`, new here) |
|---|---|---|
| Axes | x forward (toward the bow or nose), y to port (left, seen by someone facing forward), z up. Right-handed: x × y = z | x along the axle from the pivot to the wheel's centre at the reference time, z up, y = z × x. Right-handed |
| Origin | The rotor's mass centre G, on the spin axis midway between the bearings | The pivot O |
| Fixed in | The vehicle (a body frame): every vector is given in it at the instant considered | The ground (the stand's base) |
| Spin | A vector along the spin axis by the right-hand rule: curl the fingers of the right hand the way the rotor turns; the thumb gives the vector. "Clockwise seen from behind" (from the stern, from the cockpit) points forward, +x; "anticlockwise seen from behind" points back, −x. Input `spinSense` = +1 or −1 | The same rule; `spinSense` +1 points from the pivot to the wheel ("clockwise seen from the pivot end, looking along the axle at the wheel") |
| Precession | A vector Ω along one of ±x, ±y, ±z: turn to port +z; turn to starboard −z; bow (nose) rising −y; bow (nose) falling +y; rolling ±x | About +z or −z only (the axle stays level) |
| Rotation representation | Angular velocities as vectors (unit axis × rate). The rotor's angular velocity is the vector sum Ω + σ ω x̂ (angular velocities add; no order). The vehicle model is instantaneous: it applies no finite rotation. Reference route B turns H with the unit quaternion q = (cos φ/2, u sin φ/2), v′ = q v q* | One finite rotation: the axle's azimuth ψ about +z, right-handed (ψ > 0 anticlockwise seen from above), ψ(t) = Ω_z t; the axle at time t is Rz(ψ) x̂. No other rotation (the axle stays level) |
| Reference pose | The vehicle level and on its course at the instant considered, rotor axis along x | t = 0: axle level along +x, wheel spinning, ψ = 0 |
| Units | m, kg, s, rad, rad/s, N, N·m, N·m·s (display: mm only for short lengths, rev/min beside rad/s for speeds, degrees for ψ) | as left |
| 2D display mapping | **Plan view** (seen from above): screen right = +x (bow to the right), screen up = +y (port at the top), +z toward the viewer. **Side view** (seen from the starboard side): screen right = +x (bow to the right), screen up = +z, +y into the page. A vector toward the viewer is drawn ⊙, into the page ⊗, each with its label (finding 5.5-F8) | **Plan view** (from above, ground-fixed): screen right = +x, up = +y. **Side view turning with the axle**: screen right = along the axle (pivot to wheel), screen up = +z |
| 3D display mapping (optional view, 4.1) | Three.js scene axes (X, Y up, Z) = (x, z, −y). The matrix [[1,0,0],[0,0,1],[0,−1,0]] has determinant +1: a proper rotation, no change of handedness (master U7, U9); inverse (x, y, z) = (X, −Z, Y) | The same mapping, origin at O |

Screen y inversion happens only in the renderer (master S1). No planar screen coordinate is converted into a spatial one implicitly.

### 2.3 Inputs of `d12-gyro-vehicle`

All values SI inside the model (master S1). The model rejects missing, non-finite, unknown and out-of-domain values (master S2). Bounds marked `[New]` are proposals of this file, chosen to contain every case of the lesson with room to spare; they are test bounds, not physical limits.

| Key | Symbol | Meaning | SI unit (display) | Allowed range, inclusive | Default (A002 preset) |
|---|---|---|---|---|---|
| `rotorMassKg` | m | mass of the rotor | kg (kg) | 0.001 ≤ m ≤ 50 000 `[New]` | 1800 |
| `radiusOfGyrationM` | k | radius of gyration about the spin axis; I = m k² (a uniform disc of radius a has k = a/√2) | m (mm below 1 m) | 0.001 ≤ k ≤ 5 `[New]` | 0.35 |
| `spinRateRadPerS` | ω | spin speed relative to the vehicle, as a size | rad/s (rev/min, with rad/s beside) | 0 ≤ ω ≤ 2500 (23 873 rev/min) `[New]` | 376.991118430775 (3600 rev/min) |
| `spinSense` | σ | +1: spin vector along +x; −1: along −x | — | the two values | +1 |
| `precessionRateRadPerS` | Ω | rate at which the spin axis is turned, as a size | rad/s | 0 ≤ Ω ≤ 10 `[New]` | 0.05 |
| `precessionAxis` | — | the signed vehicle axis of Ω | — | `+x`, `-x`, `+y`, `-y`, `+z`, `-z` | `+z` (turn to port) |
| `bearingSpanM` (optional) | s | distance between the two bearings, the rotor's centre midway | m | 0.01 ≤ s ≤ 20 `[New]`; may be omitted, then every bearing output is omitted (not zero) | 1.5 |

Cross-field constraints: none. Every combination in the ranges is a valid run (2.9 lists the zero and parallel states, which are valid). Solver configuration: the empty record `{}` for version 0.1.0; any other value is `unsupported`. Standard gravity g = 9.80665 m/s² is a fixed constant of model version 0.1.0 (YS4, YD-4), recorded in the export assumptions, not an input. A precession axis outside the six values is not an inclined axis the model approximates: it is refused (2.9).

### 2.4 Inputs of `d12-precessing-wheel`

| Key | Symbol | Meaning | SI unit (display) | Allowed range, inclusive | Default (A001 preset) |
|---|---|---|---|---|---|
| `wheelMassKg` | m | mass of the wheel (axle massless) | kg | 0.01 ≤ m ≤ 100 `[New]` | 1.2 |
| `radiusOfGyrationM` | k | about the axle; I = m k² | m (mm) | 0.001 ≤ k ≤ 1 `[New]` | 0.0424264068711928 (a 60 mm disc, a/√2) |
| `pivotDistanceM` | d | from the pivot to the wheel's centre, along the axle | m (mm) | 0.005 ≤ d ≤ 2 `[New]` | 0.100 |
| `spinRateRadPerS` | ω | spin speed, as a size | rad/s (rev/min) | 0 ≤ ω ≤ 2500 `[New]`; ω = 0 is `infeasible` (2.9) | 314.159265358979 (3000 rev/min) |
| `spinSense` | σ | +1: spin vector from the pivot to the wheel (+x); −1: toward the pivot | — | the two values | +1 |

**Cross-field constraint** `[New]`: the precession rate it produces must satisfy Ω/ω ≤ 0.05; otherwise the run is `unsupported` (2.9). The steady solution exists for any ω > 0 (2.6), but a wheel spun so slowly would dip and nod far from it when let go (2.7, d12:L29). Every case of the lesson is inside the bound: 0.0221, 0.00552 and 0.00138 for the three Experiment spins (d12:L10, L13, L16). Solver configuration `{}`; g as in 2.3.

### 2.5 Helper `d12-turn-rate` (static)

| Key | Symbol | Meaning | SI unit | Allowed range, inclusive `[New]` | Output |
|---|---|---|---|---|---|
| `speedMPerS` | v | speed of the vehicle along its path | m/s | 0 ≤ v ≤ 400 | Ω = v/R (rad/s), and the time of one full circle 2π R/v (omitted, not infinite, when v = 0) |
| `radiusM` | R | radius of the vehicle's circular path | m | 1 ≤ R ≤ 100 000 | |

### 2.6 Derivation `[Memory]` (signed vectors, SI)

**Spin as a vector.** A rotor turning about a fixed axis at ω rad/s is described by a vector of size ω along the axis, pointing the way the right thumb points when the fingers curl with the rotation. Its angular momentum about its own axis is

  H = I ω e, with I = m k²,  (1)

where e is the unit vector of the spin (σ x̂ in the vehicle). Units: kg·m² × rad/s = kg·m²/s = N·m·s.

**Turning the axis.** When the spin axis is carried round at a constant angular velocity Ω, the unit vector e changes at the rate de/dt = Ω × e (any vector fixed in a turning body changes this way). With I and ω constant,

  dH/dt = I ω (Ω × e) = Ω × H.  (2)

The tip of H moves sideways, at right angles to both H and Ω, at the speed |Ω| |H| sin β, where β is the angle between them. Dimensions: rad/s × N·m·s = N·m.

**The couple on the rotor.** The rotor's moment equation about its mass centre is ΣM_G = dH_G/dt, where H_G is the rotor's whole angular momentum. For a rotor symmetric about its axis, H_G = I ω_a e + I_t ω_⊥, with ω_a the component of its angular velocity along e and ω_⊥ the rest, and I_t its inertia about a transverse axis through G. In the cases of D12:

- *Ω at right angles to e, and constant* (a steady turn): ω_a = ω and ω_⊥ = Ω, so I_t ω_⊥ = I_t Ω is a constant vector along Ω and adds nothing to the rate. Then

  ΣM_G = Ω × H, size |M| = I ω Ω.  (3)

- *Ω at right angles to e at the instant of fastest pitching*: the pitch rate is greatest and its rate of change is zero at that instant, so the I_t term again has no rate and (3) holds at that instant.
- *Ω along ±e* (rolling, or the starter's parallel case): e does not change direction, so (2) gives zero and the couple is zero, β = 0° or 180°.

So M = Ω × H is the whole couple needed on the rotor in every case D12 uses; nothing in it depends on the spin being much faster than the turn (route C confirms it with I_t = 0, 0.6 I and 2 I, d12:L308 to L321; finding 5.5-F1). In components, with H = (σ I ω, 0, 0) and Ω = (Ω_x, Ω_y, Ω_z):

  M = Ω × H = (0, σ I ω Ω_z, −σ I ω Ω_y).  (4)

The x-component is always zero: the couple is never about the spin axis (M-a). It is zero when Ω is along x (M-e), and it is never along Ω itself (M-b). Size: |M| = I ω Ω sin β with sin β = 1 for the four perpendicular axes and 0 for ±x.

**Active and reactive couples (FY-10).** The couple (3) that must act **on the rotor**, supplied by its bearings (or, on a stand, by the weight about the pivot), is called here the **active gyroscopic couple**, M_active = Ω × H. By Newton's third law the rotor presses back on whatever turns it with the equal and opposite couple, the **reactive gyroscopic couple**, M_reactive = −Ω × H, which acts **on the bearings, the frame and the vehicle**. The two are never drawn on the same body (M-c). Some books use "reactive couple" for the d'Alembert inertia couple −Ω × H drawn on the rotor itself; the vector is the same, the body it is drawn on differs; D12 always names the body. This usage is recalled, not checked against a source (FY-10).

**What the vehicle does.** The vehicle's tendency is a turn about the axis of M_reactive (right-hand rule): about −y the bow rises (a rotation about −y carries +x upward); about +y the bow falls; about +z the bow swings to port; about −z to starboard. From (4): a turn (Ω along ±z) gives a couple about ±y, so the bow rises or falls; a pitch (Ω along ±y) gives a couple about ±z, so the bow swings sideways; rolling gives nothing. Reversing σ or the sign of Ω reverses M; reversing both leaves it unchanged (d12:L294 to L305).

**Bearing forces.** Let the front bearing be at x = +s/2 and the back bearing at x = −s/2 (front: the end the +x axis points to; for the turntable of P005, the end the spin vector points to). The bearings push on the rotor with F_f and F_b, at right angles to the axis; the weight W = (0, 0, −m g) acts at G. The rotor's centre does not accelerate in the model, so

  F_f + F_b + W = 0,  (5)
  (s/2) x̂ × F_f + (−s/2) x̂ × F_b = M_active.  (6)

Write F_f = −W/2 + F_c and F_b = −W/2 − F_c: the halves of the weight carry the weight and their moments about G cancel, and (6) becomes s x̂ × F_c = M_active. Since M_active is at right angles to x̂, the solution is

  F_c = (M_active × x̂)/s = (0, M_z/s, −M_y/s), |F_c| = |M|/s.  (7)

Each bearing therefore pushes on the rotor with half the weight, upward, plus or minus the pair F_c of size M/s; the rotor pushes on each bearing with the opposite (Newton's third law). For a turn to port with σ = +1, M_y > 0, so F_c points down at the front: the front bearing holds the rotor down and the rotor lifts on the front bearing by M/s and presses harder on the back one by M/s. Route E solves (5) and (6) directly, by moments about the back bearing and components, and agrees to 1.9 × 10⁻¹⁶ (d12:L381).

**Wheel on a stand.** Take moments about the pivot O, a fixed point, so the pivot force has no moment. The weight at G = d x̂ gives d x̂ × (−m g ẑ) = m g d ŷ (about +y, the couple that would tip the wheel down). The wheel's angular momentum about O is σ I ω x̂ plus terms along z from its transverse inertia and the orbit of its centre (I_t + m d²) Ω_z ẑ, which are constant in a steady turn about z. So dH_O/dt = Ω_z ẑ × σ I ω x̂ = σ I ω Ω_z ŷ, and ΣM_O = dH_O/dt gives

  Ω_z = σ m g d/(I ω).  (8)

The axle does not fall: it turns about the vertical, anticlockwise seen from above when σ = +1. Twice the spin gives half the precession (M-d). The pivot also supplies m g upward and m d Ω_z² toward the pivot to carry the centre round; both pass through O and have no moment about it. One turn round the stand takes T = 2π/|Ω_z|. At time t the axle points along (cos ψ, sin ψ, 0) with ψ = Ω_z t; the wheel's centre is at d (cos ψ, sin ψ, 0); H = σ I ω (cos ψ, sin ψ, 0); the weight couple is m g d (−sin ψ, cos ψ, 0). For the level axle, (8) is exact for the steady motion; route C includes the transverse and orbit terms and agrees to 8.7 × 10⁻¹⁴ (d12:L378).

**Turn rate.** A vehicle that goes once round a circle of radius R travels 2π R and turns its heading through 2π, so its heading turns at Ω = v/R.

### 2.7 Exact, approximate and idealised (YX1)

| Kind | Quantities | What the real machine has that the model leaves out |
|---|---|---|
| Exact for the stated model | H, Ω, β, M_active, M_reactive, the tendency, the bearing pair M/s, the weight shares and total bearing forces (2.3 model); Ω_z, T, ψ(t), H(t), M(t) (2.4 model); Ω = v/R | — |
| Approximate | none | — |
| Idealised | all of the above | A rotor that is not perfectly symmetric or rigid; bearing friction; a spin speed that changes; a turn that is not steady, or a pitch at an instant other than its fastest, where the rotor also needs I_t times the pitch acceleration (not gyroscopic); the force that carries the rotor's centre round the turn, m v²/R (1080 N toward port in P001, 540 N on each bearing, horizontal, d12:L79); the vehicle's actual motion (D12 states the tendency only). Wheel on a stand: a real wheel let go with its axle level dips and nods as it goes round, by up to 14.5° at 1500 rev/min, 3.8° at 3000 and 0.96° at 6000, and its mean precession, averaged over whole nods, is 3.2 %, 0.22 % and 0.014 % below the steady value (dips d12:L29 to L31, means d12:L408, L411, L414); pivot friction and air drag slowly lower the axle |

### 2.8 Outputs

Signed vectors appear only in More and in Solved problems; learner sentences give sizes with the direction in words (YC7). Display precision three significant figures (YS5).

`d12-gyro-vehicle` (static run):

| Output | Definition | Unit (display) | Validity |
|---|---|---|---|
| `inertiaKgM2` I | m k² | kg·m² (3 s.f.) | valid |
| `angularMomentum` H | (σ I ω, 0, 0) and its size I ω | N·m·s | valid; zero vector when ω = 0 |
| `precession` Ω | Ω times the unit vector of `precessionAxis` | rad/s | valid; zero vector when Ω = 0 |
| `angleBetweenDeg` β | angle between H and Ω: 90, 0 or 180 | degrees (More only) | `underdetermined` when ω = 0 or Ω = 0, reason "the rotor is not spinning" or "the spin axis is not being turned" |
| `activeCouple` M_active | Ω × H, equation (4); its size | N·m | valid (the zero vector in the zero and parallel states) |
| `activeCoupleAxis` | signed axis of M_active | `+y`, `-y`, `+z`, `-z` | `underdetermined` when the size is zero, with one of the three reasons of 2.9 |
| `reactiveCouple` M_reactive | −Ω × H; its size | N·m | as `activeCouple` |
| `reactiveCoupleAxis` | signed axis of M_reactive | as above | as above |
| `tendency` | `pitch-up` (reactive about −y), `pitch-down` (+y), `yaw-port` (+z), `yaw-starboard` (−z), `none` | — | `none` exactly when the couple is zero (a valid value, with the reason) |
| `bearingCouplePairN` | |M|/s | N | omitted without `bearingSpanM`; zero in the zero states |
| `weightSharePerBearingN` | m g/2 | N | omitted without `bearingSpanM` |
| `frontBearingOnRotorN`, `backBearingOnRotorN` | −W/2 ± F_c, equation (7) | N (vector) | omitted without `bearingSpanM` |
| `rotorOnFrontBearingN`, `rotorOnBackBearingN` | their opposites | N (vector) | omitted without `bearingSpanM` |
| `downwardLoadFrontN`, `downwardLoadBackN` | the downward component of the rotor's push on each bearing; negative means the rotor pulls that bearing up | N | omitted without `bearingSpanM` |

`d12-precessing-wheel` (swept run, query t):

| Output | Definition | Unit (display) | Validity |
|---|---|---|---|
| `inertiaKgM2` I; `angularMomentumSize` | m k²; I ω | kg·m²; N·m·s | valid |
| `weightCoupleNm` | m g d, about +y at t = 0 | N·m | valid |
| `precessionRateRadPerS` Ω_z (signed about +z) and `precessionRevPerMin` |Ω_z|·30/π | (8) | rad/s; rev/min | valid; the run is `infeasible` when ω = 0 |
| `precessionSense` | `anticlockwise-from-above` (Ω_z > 0) or `clockwise-from-above` | — | valid |
| `turnPeriodS` T | 2π/|Ω_z| | s | valid |
| `ratioPrecessionToSpin` | |Ω_z|/ω | — | valid; the run is `unsupported` above 0.05 |
| query `azimuthRad` ψ(t) | Ω_z t (not wrapped) | rad (degrees, wrapped to 0–360 for display only) | 0 ≤ t ≤ 60 s |
| query `axle`, `wheelCentreM`, `angularMomentum`, `weightCouple` | as in 2.6 | —, m, N·m·s, N·m (vectors, stand frame) | as above |

### 2.9 Invalid, boundary and event states (exact sentences, draft `[New]`)

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| Rotor not spinning (vehicle) | ω = 0 | run `valid`; H = 0; M = 0; axes and β `underdetermined`, reason "the rotor is not spinning"; tendency `none` | "The rotor is not spinning, so turning it needs no gyroscopic couple." In More, for the axis: "Not defined: the rotor is not spinning." |
| Axis not turned | Ω = 0 (going straight ahead) | run `valid`; M = 0; axes and β `underdetermined`, reason "the spin axis is not being turned" | "Going straight, the rotor's axis is not turned, so there is no gyroscopic couple." In More: "Not defined: the axis is not being turned." |
| Axis turning about itself | `precessionAxis` = `+x` or `-x` with ω > 0 and Ω > 0 | run `valid`; β = 0° or 180°; M = 0; axes `underdetermined`, reason "the spin axis is turning about itself" | "Rolling turns the rotor about its own axis. Its axis keeps its direction, so there is no gyroscopic couple." In More: "Not defined: the axis does not change direction." |
| No bearing span | `bearingSpanM` omitted | bearing outputs omitted | No bearing figures are shown; More says "Bearing forces: give the distance between the bearings." (Solved problems only; every Experiment case has a span) |
| Wheel not spinning | ω = 0 (stand) | run `infeasible`, `d12.wheel-no-spin` | "Without spin, nothing holds the wheel up: it falls off the stand." |
| Wheel spun too slowly | |Ω_z|/ω > 0.05 | run `unsupported`, `d12.wheel-spin-too-slow` | "This spin is too slow for a steady turn round the stand: the wheel would dip and wobble. Spin it faster." (Not reachable from the Experiment's three spins) |
| Mass not positive | m ≤ 0 | `invalid-input`, `d12.mass-not-positive` | "The rotor's mass must be more than zero." (stand: "The wheel's mass…") |
| Radius not positive | k ≤ 0, d ≤ 0, s ≤ 0 or R ≤ 0 | `invalid-input`, `d12.length-not-positive`, with the field | "The {quantity} must be more than zero." |
| Negative rate | ω < 0 or Ω < 0 or v < 0 | `invalid-input`, `d12.rate-negative`, with the field | "Give the {quantity} as a size. Choose its direction with the direction switch." |
| Outside the range | any value outside 2.3, 2.4 or 2.5 | `invalid-input`, `d12.out-of-range`, with the field | "Choose a {quantity} from {low} to {high} {unit}." |
| Direction not in the list | `precessionAxis` not one of the six values, or `spinSense` not ±1 | `invalid-input`, `d12.axis-not-supported` | "Choose the turn from the list: to port, to starboard, bow rising, bow falling or rolling." (Not reachable from the Experiment; export and import only) |
| Not a number, missing or unknown key | non-finite, absent required key, extra key, `null` | `invalid-input`, `d12.not-valid` | "Enter a number for {quantity}." |
| Query outside time range | t < 0 or t > 60 s (wheel) | query `unsupported`, `d12.time-out-of-range` | "Time must be from 0 s to 60 s." (Export and tests only; playback stops at 60 s with the sentence below) |
| End of the time axis | playback reaches 60 s | not a model state | "The wheel has been round the stand {n} times in a minute. Press Reset this to start again." ({n}: whole turns, from the query) |

The zero couple is a genuine, valid zero (the size is exactly 0 N·m); only its direction is "Not defined", never shown as 0° or as an arbitrary axis (master U5, YM3). There are **no events** and **no branches** in either model; there is **no singular state** inside the valid domain (the steady precession (8) would divide by zero only at ω = 0, which is refused as `infeasible`). The wheel's motion is periodic with period T; the query has no seam because ψ is evaluated directly at every t and only the display wraps it. With an invalid input the previous run is labelled "Previous result" and grading and export of the current case are disabled (master U4, S3).

### 2.10 What D12 owns, and who may consume it (candidate, not frozen)

D12 owns exactly these equations (master P2; chapter plan YE7):

1. The spin angular momentum H = I ω e with I = m k², and the spin-vector rule (2.2).
2. The active gyroscopic couple M = Ω × H and the reactive couple −Ω × H for a symmetric rotor with its spin axis at right angles to, or along, a steady precession (or at the instant of fastest pitch), and the tendency of a vehicle carrying it.
3. The gyroscopic bearing pair |M|/s with half the weight on each bearing, for a rotor centred between two bearings on its axis.
4. The steady precession rate Ω = m g d/(I ω) of a wheel with its axle level on a pivot.
5. The turn rate of a vehicle on a circle, Ω = v/R.

Candidate public API (logical names under master S2; nothing frozen): `validate(rawSI)` and `solve(snapshot)` for the static `d12-gyro-vehicle` and `d12-turn-rate`; `validate`, `solve` and `query(run, tSI)` for the swept `d12-precessing-wheel`. Snapshots: topicId `D12`, modelVersion `0.1.0`, schemaVersion 1, conventionId `D12-vehicle-xyz-v1` or `D12-stand-xyz-v1`, solverConfig `{}`.

Candidate consumers: none proposed (chapter plan YM2 lists none). D12 does **not** own: the rotating unbalance force (D07), any vibration (V family), general three-dimensional rigid-body dynamics, or the frame and revolute-pair ideas it borrows from M01.

### 2.11 Sampling, cursor and query policy

| Item | Policy |
|---|---|
| Vehicle model | Static: no query coordinate, no cursor, no sampling. Every displayed or exported value is the run's output |
| Wheel: query coordinate | Time t in seconds since release, 0 ≤ t ≤ 60 s inclusive; every displayed or exported value at a time is an exact closed-form query |
| Wheel: cursor | The cursor is not a parameter (master S3). It follows playback; More has a scrubber over one turn and step buttons of 5° of azimuth (T/72). A new committed spin holds the wheel again, with the time at 0 (3.3). No tie or branch rule is needed (unique solution) |
| Wheel: drawing | The path of the centre is drawn as an exact circle of radius d (geometry, not an interpolated trace); the wheel, axle and arrows are drawn at the queried ψ. Nothing is interpolated |
| Export grid | One turn round the stand in 72 equal intervals (every 5° of ψ), both ends included, plus the cursor row; the grid is recorded in the export (E2). Steps: 0.0503 s at 3000 rev/min, 0.0252 s at 1500, 0.101 s at 6000 (d12:L27) |
| Convergence | Not applicable: no numerical method runs in either model |

## 3. Teaching content and experiment design

**Learner text (Phase B).** The learner wording of this section is in `draft/content.md`, one block per stable ID, each opened by a marker `<!-- block: ID | kind: … -->` that is not learner text: `D12-intro` (3.1); `D12-C1` to `D12-C8` (3.2); `D12-A001` to `D12-A003` (3.3); `D12-P001` to `D12-P006` (3.4); `D12-P101` to `D12-P108` (3.5, with the answer rule of 3.6 in each item's table and in the assessment note); `D12-recap` (3.7); `D12-FIG1` to `D12-FIG6` (figure briefs of 4, each with its text alternative). The block kinds follow the lesson and problem data the application already renders (overview, concept with check, problem with fields, hints, slips and explanation, recap), so the text can be moved into `lesson.ts` at T2 without rewriting. Where this section and the manuscript differ, this section governs until the manuscript is reviewed.

### 3.1 Overview (route `intro`)

- **Application and question.** The ship's turbine (1.3) and the driving question. Figure D12-FIG1 (original, procedural): a ship in plan view (from above, bow to the right) and side view (from starboard, bow to the right), the turbine drawn along the ship's length between two bearings, the three axes labelled "x forward", "y to port" and "z up", and the turn to port drawn as a curved arrow in the plan view.
- **Prerequisite refresher.** One sentence and a link: "In Links, joints and constrained motion you met the revolute pair: a shaft that can only turn in its bearings. Here the shaft spins fast, and the bearings are carried round with the ship."
- **Outcomes.** The four objectives of 1.2 in learner words. **Effort.** "About 50 minutes."
- **Primary action.** Start experiment; secondary link: Concepts.

### 3.2 Concepts (route `concepts`), in dependency order

Each block: key statement (draft `[New]` wording of `[Memory]` content), figure, misconception corrected, prediction prompt. Every figure is a still of the Experiment or a drawing in the same style (original, procedural, no textbook figure).

| ID | Block | Key statement | Figure | Misconception | Prediction prompt (optional, unmarked) |
|---|---|---|---|---|---|
| D12-C1 | Spin as an arrow | "A spinning rotor can be drawn as one arrow along its axis. Curl the fingers of your right hand the way it turns: your thumb points along the arrow. A turbine turning clockwise when seen from the stern has its arrow pointing forward." | D12-FIG2: a rotor, a right hand curled round it, the arrow along +x; the same rotor turning the other way with the arrow along −x | — | "The rotor turns anticlockwise seen from the stern. Which way does its arrow point?" |
| D12-C2 | Angular momentum | "A rotor's angular momentum is H = I ω, along its spin arrow. I = m k², where k is the radius of gyration. A heavier rotor, a bigger one or a faster one has more H." Units: kg·m², rad/s, N·m·s. Headline: "The ship's turbine: 220 kg·m² at 377 rad/s (3600 rev/min) has H = 83 100 N·m·s." (ch:L431, L432) | D12-FIG2 (part 2): H drawn along the spin arrow | — | "Double the speed: what happens to H?" |
| D12-C3 | Turning the axis needs a couple | "To turn the spin axis, the tip of the H arrow has to move sideways. In a short time it moves at right angles to both H and the turning axis Ω. The couple on the rotor points the way the tip moves: M = Ω × H, in that order. Its size is I ω Ω." | D12-FIG3: plan view, H at two instants a short time apart, the small change of H drawn at its tip, along +y, for a turn about +z | M-a, M-b | "The ship turns about the vertical. Is the couple about the vertical, about the shaft, or about the third axis?" |
| D12-C4 | On the rotor and on the frame | "The bearings must push the rotor with the couple Ω × H. The rotor pushes back on the bearings, and so on the ship, with the opposite couple, −Ω × H. This lesson calls the first the active couple and the second the reactive couple. The ship feels the reactive one." | D12-FIG4: two separate free-body views, the rotor with Ω × H and the ship's hull with −Ω × H, never on one drawing | M-c | "Which of the two couples decides what the ship does?" |
| D12-C5 | The wheel that does not fall | "Hold a spinning wheel level by one end of its axle and let go. Its weight tries to tip it down, a couple m g d about the horizontal. Instead of falling, the axle swings round the stand at Ω = m g d/(I ω). Spin it faster and it swings round more slowly." | D12-FIG5: the stand in plan and side view, H along the axle, the weight couple and Ω drawn; the preset values 1.18 N·m and 16.6 rev/min (ch:L409) | M-d | "Spin the wheel twice as fast. Will it go round the stand faster or slower?" |
| D12-C6 | Ships: turning, pitching, rolling | "Turning about the vertical makes a couple about the side-to-side axis: the bow rises or falls. Pitching makes a couple about the vertical: the bow swings to port or to starboard. Rolling turns the rotor about its own axis and makes no couple. Reverse the spin or the manoeuvre and the effect reverses." | D12-FIG1 again with the three manoeuvres as small panels and the component table | M-e | "The ship rolls. Which way will the rotor push the bow?" |
| D12-C7 | Aircraft | "An aircraft's propeller and engine are a rotor along the aircraft's length. Turning right with a propeller that turns clockwise seen from the cockpit, the nose drops. Pulling the nose up, the nose swings to the right." | The aircraft in plan and side view, same axes | — | "Turning left instead: does the nose rise or drop?" |
| D12-C8 | Forces on the bearings | "The couple on the rotor comes from its two bearings pushing opposite ways, a distance s apart: each pushes with M/s. Added to the weight each bearing already carries, one bearing is pressed harder and the other less. When the ship pitches, the couple is about the vertical, so these forces are sideways." | D12-FIG6: the rotor between its bearings in side view (turning) and plan view (pitching), the pair of forces and the weight shares | M-f | "The turbine spins clockwise seen from the stern. Turning to port, does the front bearing carry more or less than before?" |

### 3.3 Experiment (route `experiment`)

One mode with an optional, unmarked guess (Chapter 1 SSOT X5, adopted as working decision YD-7). Controls: the activity's action, Reset this, the activity's selector, More, Next (five at most; X1, V2). A001 has Release/Pause as its action; A002 and A003 have no Play, because their model is instantaneous and a Play button would do nothing (master U8: no no-op controls). On entry the stage shows the vehicle or the stand and the three labelled axes of its frame (YN5, the one X1 exception, justified because every direction in the topic is read from these axes); at most two figures with units on entry. No Plant visit (YN4, YD-6). Policy `2d-primary` (4.1).

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 (D12-A001) | The wheel that does not fall | "Spin the wheel, hold it out on the stand and let it go." | Spin selector 1500, 3000, 6000 rev/min (one selector); Release (then Pause) | After one release: "It does not fall. It goes round the stand once every {T} s, anticlockwise seen from above: {N} rev/min." (3000 rev/min: 3.62 s, 16.6 rev/min; 1500: 1.81 s, 33.1; 6000: 7.25 s, 8.28; d12:L9, L10, L12, L13, L15, L16). After a second release at another spin: "At {a} rev/min it went round at {Na} rev/min, at {b} rev/min at {Nb} rev/min. More spin, slower turning: twice the spin, half the turning." | Ω = m g d/(I ω) with the numbers (1.18 N·m, 0.00216 kg·m²); the three vectors in plan and side view and in the component table; the cards "Spin it the other way" ("Now it goes round clockwise seen from above.", d12:L18) and "No spin" (the sentence of 2.9); the remark "A real wheel let go like this dips a little and nods as it goes round: about 15° at 1500 rev/min, 4° at 3000 and 1° at 6000. The drawing shows the steady turning only." (d12:L29 to L31) |
| 2 (D12-A002) | Turn the ship | "Turn the ship to port, then to starboard, and watch the bow." | Manoeuvre selector: Turn to port, Turn to starboard (one selector; More adds Straight ahead, Bow rising, Bow falling, Rolling) | Port: "Turning to port, the rotor pushes the bow up." Starboard: "Turning to starboard, the rotor pushes the bow down." Bow rising: "As the bow rises, the rotor swings the bow to starboard." Bow falling: "As the bow falls, the rotor swings the bow to port." Rolling and Straight ahead: the sentences of 2.9 | 4160 N·m on the rotor about +y (port) and 4160 N·m on the ship about −y; bearings: "Going straight, each bearing carries 8830 N. Turning to port, the front bearing carries 6060 N and the back one 11 600 N." (starboard: front 11 600 N, back 6060 N); pitching: "1660 N on each bearing, sideways: the rotor pushes the front bearing to starboard and the back one to port." (ch:L434 to L439, L455 to L458; d12:L63 to L94, L125 to L202); the component table |
| 3 (D12-A003) | Reverse the spin | "Make the rotor spin the other way, then turn to port again." | Spin direction switch: clockwise or anticlockwise seen from the stern; the turn is to port (More: to starboard) | Reversed spin, turn to port: "Now the bow goes down. Reversing the spin reverses the couple." After the learner has also seen a reversed turn (A002 or More): "Reversing either the spin or the turn reverses the effect." Reversed spin and turn to starboard: "Reverse both, and the bow rises again." (d12:L95 to L124) | The rule M = Ω × H in the component table, with the signs of H and Ω changing; the four combinations as a small table filled in as the learner tries them |

Task contract:

| ID | Objective | Starting state | Meaningful action and completion (X6) | Feedback | Transfer |
|---|---|---|---|---|---|
| D12-A001 | LO1 (main), LO2 | Paused; wheel held level on the stand, axle along +x of the plan view, spin 3000 rev/min selected, not released; plan view and side view (turning with the axle) side by side; t = 0 | Explored after two releases at different spins; no score (X7); replay free | The observation sentence with model values. The optional guess before the second release: "faster", "slower", "the same" | P003, P006 and P102 ask the same without the stand |
| D12-A002 | LO3 (main), LO2, LO4 | Paused; the ship straight ahead (Ω = 0, the sentence of 2.9 shown), rotor as built (clockwise seen from the stern, 3600 rev/min), plan and side views with the three axes and the rotor between its bearings | Explored after both Turn to port and Turn to starboard have been chosen | The observation sentence for the choice. The optional guess before the first turn: "bow up", "bow down", "bow to port", "bow to starboard", "nothing" | P001, P004, P105, P107 |
| D12-A003 | LO2 (main), LO3 | Paused; the ship turning to port, rotor as built, bow pushed up (the A002 sentence shown) | Explored after the spin has been reversed with the turn to port | The observation sentence. The optional guess before the switch: "bow up", "bow down" (this is the activity's prediction of the couple's direction under reversal of the spin; the guess in A002's second choice is the same for a reversal of the turn) | P104, P105, P106 |

Handle details. Every selector choice and switch is a committed case of the model (master U4: a changed valid commit creates one run; an identical snapshot may reuse its result). In A001, Release starts the query time at 0 with the selected spin; changing the spin while released pauses and returns the wheel to the reference pose. Keyboard: Tab to each control, Space or Enter to choose; in A001 Space releases and pauses, and the arrow keys step the cursor by 5° of azimuth when paused (X9). The guess is never marked (X5).

### 3.4 Solved problems (route `solve`)

Distinct numerical methods taught, each with at least one worked and one unseen practice case (master L2):

| Method | Worked | Practice |
|---|---|---|
| M1 Size of the gyroscopic couple, I ω Ω (I = m k², ω from rev/min, Ω = v/R or given) | P001, P002 | P005 |
| M2 Direction of the couple on the rotor (Ω × H) and on the frame, and the vehicle's tendency | P001, P002 | P004, P005 |
| M3 Steady precession of a wheel held level at one end, Ω = m g d/(I ω), and its sense | P003 | P006 |
| M4 Bearing forces: the pair M/s with its directions, and the total load with the weight | P001 | P004, P005 |

Mapping to the chapter plan's case names (finding 5.5-F7):

| Plan case (6.6 heading 9) | This file | Kind |
|---|---|---|
| D12-W1 ship turbine, turn to port | D12-P001 | worked |
| D12-W2 aircraft, turn to the right | D12-P002 | worked |
| (none) | D12-P003 wheel on a string | worked, new (finding 5.5-F6) |
| D12-P1 the W1 ship pitching | D12-P004 | practice |
| D12-P2 disc on a turntable | D12-P005 | practice (weight-inclusive loads added, finding 5.5-F5) |
| (none) | D12-P006 toy gyroscope, spin found from the precession | practice, new (finding 5.5-F6) |
| Starter section 5 hand-check | D12-F0 | fixture |
| Preset (6.6 heading 5) | D12-A001, D12-F1 to F3 | activity and fixtures |

All are `[New]` cases: source disposition **replaced**, no source. Difficulty: P003, P006 intermediate; P001, P002, P004, P005 advanced. Each worked case shows given and unknown, the frame drawn on a diagram of the case (plan and side view), the principle, substitutions with units, the signed result and its meaning in words, revealed step by step. Each practice case has an empty first answer, Check, a two-rung hint, retry and the full solution on request (master U8); a revealed solution does not count as mastery. Lab links: P001 opens A002 (turn to port); P004 opens A002 (bow rising); the others are not Experiment cases and have no lab link. Answers are checked with the rule of 3.6.

**D12-P001 (worked; M1, M2, M4; plan W1).** A ship's turbine rotor has a mass of 1800 kg and a radius of gyration of 0.35 m. It runs at 3600 rev/min, clockwise when seen from the stern. The ship turns to port at 12 m/s on a circle of 240 m radius. The rotor's bearings are 1.5 m apart, with the rotor midway. Find the gyroscopic couple, its direction on the rotor and on the ship, what the ship's bow does, the extra bearing forces, and the downward load on each bearing.
1. Axes: x forward, y to port, z up. Clockwise seen from the stern: by the right-hand rule the spin arrow points forward, along +x.
2. I = m k² = 1800 × 0.35² = 220.5 kg·m². ω = 3600 × π/30 = 377.0 rad/s. H = I ω = 220.5 × 376.99 = 83 127 N·m·s, along +x.
3. Ω = v/R = 12/240 = 0.0500 rad/s. A turn to port is anticlockwise seen from above: about +z.
4. Couple on the rotor: M = Ω × H = (0.05 ẑ) × (83 127 x̂) = 0.05 × 83 127 (ẑ × x̂) = 4156 N·m along +y (ẑ × x̂ = ŷ).
5. Couple on the ship (reactive): 4156 N·m about −y. A turn about −y carries the bow (+x) upward: **the bow rises** and the stern dips.
6. Bearing pair: F = M/s = 4156/1.5 = 2771 N. To give the rotor a couple about +y the front bearing (at x = +0.75 m) must push the rotor down and the back bearing push it up: 0.75 x̂ × (−2771 ẑ) + (−0.75 x̂) × (2771 ẑ) = 2078 ŷ + 2078 ŷ = 4156 ŷ N·m. So the rotor lifts on the front bearing with 2771 N and presses down on the back bearing with an extra 2771 N.
7. Weight 1800 × 9.80665 = 17 652 N, 8826 N on each bearing. Downward load: front 8826 − 2771 = 6055 N; back 8826 + 2771 = 11 597 N.
Answers: 4156 N·m; about +y on the rotor, about −y on the ship; the bow rises; 2771 N; 6055 N on the front bearing and 11 597 N on the back one (ch:L431 to L439; d12:L63 to L78). Interpretation: the rotor lifts at the front, as the bow does. Not included: the 1080 N needed to carry the rotor's centre round the turn, which acts sideways toward port (d12:L79).

**D12-P002 (worked; M1, M2; plan W2).** An aircraft's engine and propeller together have a mass of 40 kg and a radius of gyration of 0.25 m, and turn at 2400 rev/min, clockwise when seen from the cockpit. The aircraft turns right at 60 m/s on a 150 m radius. The aircraft is taken as turning flat (the bank is left out); x toward the nose, y to the left wing, z up. Find the gyroscopic couple and what it does to the aircraft.
1. Clockwise seen from the cockpit (looking forward): spin arrow forward, +x.
2. I = 40 × 0.25² = 2.50 kg·m²; ω = 2400 × π/30 = 251.3 rad/s; H = 628.3 N·m·s along +x.
3. Ω = 60/150 = 0.400 rad/s. A right turn is clockwise seen from above: about −z.
4. M = Ω × H = 0.4 × 628.3 ((−ẑ) × x̂) = 251.3 N·m along −y on the rotor.
5. On the aircraft: 251.3 N·m about +y. A turn about +y carries the nose downward: **the nose drops**.
Answers: 251 N·m; about −y on the rotor, +y on the aircraft; the nose drops (ch:L444 to L448; d12:L205 to L214). Interpretation: the pilot must hold the nose up a little in this turn.

**D12-P003 (worked, new; M3).** A bicycle wheel of 2.2 kg, with a radius of gyration of 0.30 m, spins at 240 rev/min. Its axle is held level by a string tied to the axle 0.18 m from the wheel's centre. Seen from the string end, looking along the axle at the wheel, the wheel turns clockwise. Find how fast, and which way, the axle swings round the string, and how long one turn takes.
1. Axes: x along the axle from the string to the wheel, z up. Clockwise seen looking along +x: the spin arrow points along +x, away from the string.
2. I = 2.2 × 0.30² = 0.198 kg·m²; ω = 240 × π/30 = 25.13 rad/s; H = 4.976 N·m·s along +x.
3. The weight acts at the centre, 0.18 m out: couple about the string's knot m g d = 2.2 × 9.80665 × 0.18 = 3.883 N·m, about +y (it would tip the wheel down).
4. For steady turning, Ω × H must equal this couple. With H along +x, ẑ × x̂ = ŷ, so Ω is about +z: Ω = m g d/(I ω) = 3.883/4.976 = 0.780 rad/s = 7.45 rev/min, anticlockwise seen from above.
5. One turn: 2π/0.780 = 8.05 s.
Answers: 0.780 rad/s (7.45 rev/min), anticlockwise seen from above; 8.05 s (d12:L231 to L233). Interpretation: the weight does not pull the wheel down; it swings the axle round. A real wheel let go like this dips about 3° and nods as it goes round (d12:L234).

**D12-P004 (practice; M2, M4; plan P1).** The ship of P001 pitches. At the instant the bow is rising fastest, it is pitching at 0.03 rad/s. Find the gyroscopic couple, what it does to the ship, and the extra force on each bearing with its direction.
Hints: (1) "Bow rising is a turn about which axis? Use the right-hand rule on the bow going up." (2) "Then M = Ω × H with H along +x."
Solution: H = 83 127 N·m·s along +x (P001). The bow rising is a turn about −y: Ω = −0.03 ŷ. M = (−0.03 ŷ) × (83 127 x̂) = 0.03 × 83 127 (−ŷ × x̂) = 2494 N·m along +z on the rotor (−ŷ × x̂ = +ẑ). On the ship, 2494 N·m about −z, a turn to starboard: **the bow swings to starboard**. Bearing pair 2494/1.5 = 1663 N; with M along +z, equation (7) gives the front bearing pushing the rotor toward port (+y): the rotor pushes the front bearing to starboard and the back bearing to port, each 1663 N, sideways. The weight, 8826 N on each bearing, is unchanged (ch:L452 to L458; d12:L173 to L187).

**D12-P005 (practice; M1, M2, M4; plan P2).** A uniform disc of 5 kg and radius 150 mm spins at 1500 rev/min on a level axle carried in two bearings 300 mm apart, the disc midway. Looking along the axle from the back bearing toward the front bearing, the disc turns clockwise. The whole frame stands on a turntable that turns at 30 rev/min, anticlockwise seen from above. Axes: x from the back bearing to the front one, z up, y level at right angles. Find the gyroscopic couple and its direction on the disc, the force each bearing must add, and the total vertical force between the axle and each bearing.
Hints: (1) "For a uniform disc I = ½ m a², where a is its radius. The spin arrow points from the back bearing to the front one." (2) "M = Ω × H; then the pair is M/s, and each bearing also carries half the weight."
Solution: I = ½ × 5 × 0.15² = 0.05625 kg·m²; ω = 157.1 rad/s; H = 8.836 N·m·s along +x (toward the front bearing). Ω = 30 × π/30 = 3.142 rad/s about +z. M = 27.76 N·m about +y on the disc (on the frame, about −y: it tries to lift the front end). Pair 27.76/0.300 = 92.53 N: the rotor pushes the front bearing up and the back bearing down. Half the weight is 24.52 N. Total: at the front, 92.53 − 24.52 = 68.0 N **upward** on the bearing, so the front bearing must hold the axle down; at the back, 92.53 + 24.52 = 117.0 N downward (ch:L463 to L469; d12:L215 to L229). Interpretation: here the gyroscopic force is larger than the weight, so an open bearing would let the axle lift out.

**D12-P006 (practice, new; M3).** A toy gyroscope's rotor has a mass of 0.15 kg and a radius of gyration of 25 mm. One end of its axle rests on a pivot, with the axle level and the rotor's centre 40 mm from the pivot. It is seen going round the pivot at 0.5 rev/s, clockwise seen from above. Axes: x from the pivot to the rotor, z up, y level at right angles. Find the spin speed in rev/min, and say which way the rotor spins, seen from the outer end of the axle looking toward the pivot.
Hints: (1) "Change 0.5 rev/s to rad/s first. Clockwise from above is about −z." (2) "ω = m g d/(I Ω). For the direction, Ω × H must point the same way as the weight couple, about +y."
Solution: I = 0.15 × 0.025² = 9.375 × 10⁻⁵ kg·m²; Ω = 0.5 × 2π = 3.142 rad/s about −z; weight couple m g d = 0.15 × 9.80665 × 0.040 = 0.05884 N·m about +y. ω = 0.05884/(9.375 × 10⁻⁵ × 3.142) = 199.8 rad/s = 1908 rev/min. Direction: (−ẑ) × (H along −x) = +ŷ, so the spin arrow points toward the pivot (−x); seen from the outer end looking toward the pivot, the arrow points away from the viewer, so the rotor turns **clockwise** (d12:L236 to L240). Common slip: using 0.5 as if it were rad/s gives about 11 990 rev/min (d12:L241).

### 3.5 Assessment (route `assessment`)

Two unseen items per objective, not shown in Solved problems; one at a time with a question navigator; Check, a two-rung hint on request, free retry, feedback for the common slip; no initial disclosure; after a correct answer the short solution line appears (master L1, U8). The items are fixed (no seeded generator in this revision; FY-12 and faculty may add variants). No item depends on the current Experiment case. Answers are computed by `reference/d12_reference.py`; item wording is draft `[New]`. Axes are those of 2.2 and are printed with every item.

| ID | LO | Learner wording (given and ask) | Accepted answer (rule 3.6) | Hints | Feedback on the common slip |
|---|---|---|---|---|---|
| D12-P101 | LO1 | "A ship's generator rotor of 600 kg has a radius of gyration of 0.25 m and runs at 1500 rev/min. The ship turns at a steady 0.02 rad/s. Find the size of the gyroscopic couple." | 118 N·m (117.81) (d12:L244, L245) | (1) "I = m k², ω in rad/s." (2) "M = I ω Ω." | If 1125: "Change rev/min to rad/s first: multiply by π/30." If 471: "The radius of gyration is squared: I = m k²." (d12:L246) |
| D12-P102 | LO1 | "A wheel of 2.5 kg with a radius of gyration of 0.12 m spins at 1200 rev/min. Its axle is level, one end on a pivot, with the wheel's centre 0.15 m from the pivot. How fast does it go round the pivot, in rev/min? How fast if it spins at 600 rev/min instead?" | 7.76 rev/min; 15.5 rev/min (0.8129 and 1.626 rad/s) (d12:L247 to L249) | (1) "The weight couple is m g d." (2) "Ω = m g d/(I ω): less spin, faster turning." | If 0.813: "That is in rad/s. Multiply by 30/π for rev/min." If 3.88 for 600 rev/min: "Less spin means less H, so the weight turns it faster: half the spin, twice the turning." If 1.23: "Ω = m g d/(I ω), not its inverse." (d12:L250) |
| D12-P103 | LO2 | "A rotor's angular momentum is 40 N·m·s along +x. Its frame turns it at 0.5 rad/s about +y. Give the size of the couple on the rotor and its axis, and the axis of the couple on the frame." | 20 N·m; on the rotor about −z; on the frame about +z (d12:L251, L252) | (1) "M = Ω × H, in that order." (2) "ŷ × x̂ = −ẑ." | If +z on the rotor: "That is the frame's couple. The rotor's couple is Ω × H, not H × Ω." If any y or x axis: "The couple is at right angles to both H and Ω, so it can only be about z." |
| D12-P104 | LO2 | "A rotor spins about +x and is turned about +z; the couple on it is about +y. Which way is the couple on the rotor when (a) only the spin is reversed, (b) only the turn is reversed, (c) both are reversed?" | (a) −y, (b) −y, (c) +y (d12:L253 to L257) | (1) "Reversing H or Ω changes the sign of Ω × H." (2) "Two reversals: two sign changes." | If (c) −y: "Each reversal flips the couple once; two flips bring it back to +y." If (a) or (b) +y: "Reversing one arrow in Ω × H reverses the product." |
| D12-P105 | LO3 | "A ship's turbine spins anticlockwise when seen from the stern. The ship turns to starboard. What does the turbine make the bow do: rise, fall, swing to port, swing to starboard, or nothing?" | rise (d12:L258) | (1) "Anticlockwise from the stern: the spin arrow points backward, −x. To starboard: about −z." (2) "Find Ω × H, then the ship feels the opposite." | If fall: "Two things are reversed from the usual ship, the spin and the turn, so the effect is the usual one: the bow rises." If swing to either side: "A turn about the vertical gives a couple about the side-to-side axis, so the bow rises or falls." |
| D12-P106 | LO3 | "An aircraft's propeller turns clockwise when seen from the pilot's seat. The pilot pulls the nose up. What does the propeller make the nose do: rise, drop, swing left, swing right, or nothing?" | swing right (d12:L259) | (1) "Nose rising is a turn about −y." (2) "Ω × H is then about +z; the aircraft feels −z." | If rise or drop: "Pitching turns the axis about the side-to-side axis, so the couple is about the vertical: the nose swings sideways." If swing left: "Check the order: the rotor's couple is Ω × H (about +z); the aircraft feels the opposite, about −z, a swing to the right." |
| D12-P107 | LO4 | "A ship's rotor of 250 kg, radius of gyration 0.20 m, runs at 3000 rev/min clockwise when seen from the stern, in two bearings 0.8 m apart with the rotor midway. The ship turns to port at 0.04 rad/s. Find the downward load on the front bearing and on the back bearing." | front 1069 N, back 1383 N (1068.75 and 1382.91) (d12:L260 to L274) | (1) "First M = I ω Ω and the pair M/s." (2) "Turning to port the bow rises: the rotor lifts on the front bearing." | If 1383 front and 1069 back: "The front and back are swapped. Turning to port, the couple on the rotor is about +y, so the front bearing pushes it down and it lifts on that bearing." If 912 front and 1540 back: "The two forces are s apart, so each is M/s, not M/(s/2)." (d12:L275, L399) |
| D12-P108 | LO4 | "A pump rotor of 24 kg, radius of gyration 0.25 m, runs at 6000 rev/min clockwise when seen from the stern, in bearings 0.5 m apart. At the instant the boat's bow is rising fastest, at 0.1 rad/s, find the extra force on each bearing and say which way the rotor pushes the front bearing." | 188 N (188.50) on each, sideways; the rotor pushes the front bearing to starboard (and the back one to port) (d12:L276 to L290) | (1) "Bow rising is about −y; the couple on the rotor is about +z." (2) "To make a couple about +z the front bearing pushes the rotor toward port." | If up or down: "Pitching makes the couple about the vertical, so the bearing forces are sideways, not up and down." (d12:L291) If to port: "That is the force of the bearing on the rotor. The rotor pushes the bearing the opposite way." |

### 3.6 Answer rule and tolerances (Solved problems and Assessment)

A numerical answer is accepted when |answer − expected| ≤ atol + rtol·|expected| (master S4 form), with the answer entered in the unit printed beside the field. Proposed values `[New]`, pending faculty: rtol = 0.01 for every quantity (accepts three-figure rounding, g = 9.81 and π = 3.14; rejects every slip listed in 3.5), and atol by quantity:

| Quantity | atol | Quantity | atol |
|---|---|---|---|
| inertia | 1 × 10⁻⁷ kg·m² | couple | 0.001 N·m |
| spin speed | 0.01 rad/s; 0.1 rev/min | force | 0.01 N |
| precession rate | 0.0001 rad/s; 0.001 rev/min | time | 0.001 s |
| angular momentum | 0.001 N·m·s | | |

A **direction** is answered by choosing, never by typing: an axis answer is one of the six signed axes (+x, −x, +y, −y, +z, −z) or "Not defined"; a tendency answer is one of the five words of the item; a sense is "clockwise" or "anticlockwise" with the viewpoint printed. Direction answers are marked by exact match, with no tolerance, and an item with both a size and a direction is correct only if both are. P104 is marked part by part. The printed answer value is always accepted. These learner tolerances are separate from the model tolerance of 5.1.

### 3.7 Recap (route `summary`)

- **Take-away** (chapter plan draft, unchanged): "Turning a spinning rotor's axis takes a couple about a third axis, at right angles to both. The rotor pushes its frame the other way."
- **Formula and condition sheet.**

| Quantity | Formula | Condition |
|---|---|---|
| Spin and angular momentum | H = I ω, along the spin arrow (right-hand rule); I = m k² | ω in rad/s |
| Couple on the rotor (active) | M = Ω × H; size I ω Ω | spin axis at right angles to the turn; steady turn |
| Couple on the frame (reactive) | −Ω × H | the one the vehicle feels |
| Turn rate | Ω = v/R | steady circle |
| Wheel held level at one end | Ω = m g d/(I ω) | steady turning; spun fast |
| Bearing forces | M/s each, opposite ways; plus half the weight on each | rotor midway between the bearings |

- **Direction table** (ship, spin clockwise from the stern): turn to port, bow rises; to starboard, bow falls; bow rising, bow swings to starboard; bow falling, to port; rolling, nothing. Reverse the spin or the manoeuvre and the effect reverses.
- **Limitations:** steady turns only; the spin axis along or across the turn, never at a slant; D12 gives the tendency, not the ship's actual motion; the force that carries the rotor round the turn is left out.
- **Misconceptions corrected:** M-a to M-f, one line each.
- **Next topic:** Free undamped vibration (V01) in the catalogue order; linked by title with its true status (not labelled available).
- **Printable sheet:** the formula table, the direction table and the take-away.

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (U1 to U7); only differences and content-specific details follow.

| Item | Specification |
|---|---|
| Layout and priority | Experiment, workspace pattern simulation-first (U2): stage = the plan view and the side view side by side, the component table directly below them; instruction above, observation below in a fixed place; controls directly under the stage. Desktop: the two views left and right, inspector minimal (no parameter panel). Mobile: plan view, side view, table, instruction, observation, controls, More. Essential controls: the activity's action, Reset this, the activity's selector or switch, More, Next. Advanced (More): numbers, equations, the extra manoeuvres, scrubber and step buttons (A001), Undo, the optional 3D view (4.1) |
| Parameter schema | No numeric input in the Experiment. A001: spin selector (three values) and Release; A002: manoeuvre selector (two values, four more in More); A003: spin direction switch. Every choice is a committed case; hidden effective values (m, k, ω, σ, Ω, axis, s, d) are listed in More and exported |
| Diagram | Vehicle: the hull outline in the ground token (illustrative proportions); the rotor as a cylinder between two bearing blocks in the input token; axes x, y, z with labels at the frame origin; H in one colour, Ω in a second, M on the rotor in a third, each with a different line pattern and a text label (colour never the only distinction, U3); the reactive couple drawn only on the hull outline, as a curved arrow round its axis with the words of the tendency ("bow up"); vectors at right angles to a view drawn ⊙ or ⊗ with their labels. **Arrow lengths show direction only**: H, Ω and M have different units, so every arrow is drawn at one fixed display length and its size is in the table (U5: vector scale distinct from geometry). The bow's tendency is a fixed-size indicator, not a computed motion. Stand: base, post and pivot; the wheel at the queried ψ; the path of its centre as a circle. All directions and positions come from the run or the query; the renderer computes nothing (master U7, A3). Text alternative: "Spin arrow forward, 83 100 N·m·s. Turn about the vertical, 0.05 rad/s. Couple on the rotor 4160 N·m about the port axis; the ship is pushed bow up." (values from the run) |
| Component table | Rows H, Ω, couple on the rotor, couple on the frame (A002 also: bearing forces); columns x (forward), y (port), z (up), size, "about" in words; units in the header; "Not defined" with the reason where 2.9 says so. It is the accessible numeric equivalent of both views |
| Playback (A001 only) | Model time and screen time are the same ("Real speed"; the preset goes round once in 3.62 s, d12:L13); model time is computed from the elapsed clock, never accumulated per frame. Play stops at 60 s with the sentence of 2.9. The rotor's spin is shown by a fixed curved arrow round the axle, not by a turning spoke (a spoke at 3000 rev/min would alias; illustrative). Section change, hidden tab or unmount pauses (U4). Reduced motion: no transitions; the orbit plays only when the learner presses Release. A002 and A003 have no playback |
| Construction | Not applicable: no graphical construction method is taught in D12 (L3) |
| Compare, feedback, saved observation | A003 fills a four-row table (spin × turn) from immutable runs, each row naming its changed input (U5). The learner may save an observation (text) with the current run to the notebook (E1); it is stored apart from computed values |
| Invalid and recovery | The sentences of 2.9; Reset this restores the activity's starting state; an invalid draft cannot occur in the Experiment (no free entry); it can occur in an imported file, which is rejected with its sentence |

### 4.1 Visualization policy (U7)

One experiential surface (the Experiment section); no Plant visit (YD-6). Policy **`2d-primary`** (working decision YD-5).

| Item | Specification |
|---|---|
| Why not `2d-only` | D12 is the only topic of its part whose model is truly spatial: H, Ω and M are three mutually perpendicular vectors, and LO2 is about which way the third one points. Learners often find the direction of Ω × H hard to see from two flat views `[Memory]`. A view the learner can turn may help them check the right-hand rule |
| 2D first and complete | The plan view, the side view and the component table (4) carry every objective, activity, solved problem and assessment item on their own. They are built and approved first. No item needs the 3D view, and nothing is graded from it |
| Optional 3D view (later, lazy) | A small turnable view in More, "See it in 3D": the same rotor between its bearings (procedural low-poly cylinder and two blocks; the hull or stand as a simple outline), the three arrows at the same fixed display length and colours, axes labelled x, y, z. Anchors: the rotor's centre at G (vehicle) or the wheel's centre at the queried position (stand); the arrows start at G; the axle along the run's spin axis, turned by Rz(ψ) for the stand. Coordinate mapping as 2.2 (det +1). Fidelity: illustrative proportions; no contact, collision or flexing; the spin indicator is a fixed curved arrow. Controls: orbit, zoom, fit/reset and the four buttons Front, Top, Side, Isometric, each with a keyboard equivalent; camera state is display-only and never affects a number or a grade. Assets: none beyond procedural meshes; no external runtime asset |
| U7 obligations, not started | Lazy loading of the pinned Three.js stack only when the view is opened; WebGL unsupported, failed import or context loss falls back to the 2D views and table with an explanatory line and no lost state; the 2D/3D switch preserves run, cursor, validity and task; render on demand when paused; bounded DPR; separate 3D budget (initial target ≤ 2 MiB extra compressed transfer, ≥ 30 fps median over 10 s); parity tests that the 3D arrows match the run's vectors for all twelve rows of the direction table and the stand query; mounting, cleanup and keyboard tests. None of this is authorised or built (T2) |
| If the owner prefers `2d-only` | Nothing an objective or assessment depends on is lost; remove the More card and this subsection |

### 4.2 Evidence and export contract (master E1, E2)

**JSON run backup** (one record per saved run): `topicId` "D12"; `modelId` (`d12-gyro-vehicle` or `d12-precessing-wheel`); `modelVersion`; `schemaVersion`; `contentVersion`; `conventionId` (`D12-vehicle-xyz-v1` or `D12-stand-xyz-v1`); `parametersSI` (every key of 2.3 or 2.4, including hidden effective values; `bearingSpanM` absent if omitted); `solverConfig` `{}`; `assumptions` (the Idealised row of 2.7 and "g = 9.80665 m/s²"); `runId` (SHA-256 of the canonical snapshot, master S2); `outputs` (every quantity of 2.8 as a Numeric with its status and, for `underdetermined`, its reason; vectors as three Numerics in x, y, z order; omitted outputs absent, not zero); for the wheel `sampling` (coordinate "t", unit "s", start 0, end T, intervals 72, endpoints included) and `cursor` (t and the query outputs at it); `observation` (learner text, if any, separate from outputs); `appRelease`, `appCommit`, `savedAtUTC`.

**CSV.** Vehicle (the component table, one row per vector): headers `row,quantity,x,y,z,size,unit,about,status,reason`, rows `angularMomentum`, `precession`, `activeCouple`, `reactiveCouple` and, with a span, `frontBearingOnRotor`, `backBearingOnRotor`, `rotorOnFrontBearing`, `rotorOnBackBearing`; units `N·m·s`, `rad/s`, `N·m`, `N` written in the unit column and in the header comment of the companion JSON. Wheel (the turn, one row per sample plus the cursor row marked in `row`): `row,t_s,psi_rad,centre_x_m,centre_y_m,axle_x,axle_y,H_x_N_m_s,H_y_N_m_s,M_x_N_m,M_y_N_m,status,reason`. Full numeric precision (shortest round-trip form); UTF-8; RFC 4180 quoting; text cells beginning with =, +, − or @ are prefixed with an apostrophe (spreadsheet-injection protection; the axis labels `+y`, `-z` are text cells and are therefore prefixed); numeric cells are never prefixed. The JSON record is the metadata companion. Values come from the model, never from the page.

**Print record:** objective, inputs (m, k, ω and its sense, Ω and its axis, s or d), the two views at the run (or cursor), the component table, the learner's observation, results, assumptions, conclusion (the observation sentence of the activity).

**Import:** re-validate and re-solve under the current model; reject unsupported versions, out-of-domain values and imported results or scores (E1). No grade is exported (X7).

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values come from the independent scripts named in the header, never from the application (master S4). Full-precision values are in d12 output; the chapter output prints six significant figures and is cited where it holds the number (finding 5.5-F9). **Model tolerance** (master S4 form): |actual − expected| ≤ atol + rtol·|expected| per component, with rtol = 1 × 10⁻⁹ and atol = 1 × 10⁻⁹ × the case's natural scale: I ω Ω_case for couples (with Ω_case the case's precession rate, or 1 rad/s if it is zero), I ω for angular momentum, |M|/s + m g/2 for bearing forces, ω for spin, |Ω_z| for precession, T for times, d for positions, 2π for angles; where that scale is zero (F14 H and M), atol = 1 × 10⁻¹² in SI units. Axis labels, tendencies, statuses and codes are compared exactly. All inputs SI; rev/min only for reading.

| ID | Inputs (SI) and query | Expected outputs or status | Source lines | Purpose |
|---|---|---|---|---|
| D12-F0 | Starter hand-check: vehicle, m = 2, k = 1, ω = 1, σ = +1, Ω = 3, axis `+z`, no span | I = 2; H = (2, 0, 0); β = 90; M_active = (0, 6, 0), axis `+y`; M_reactive = (0, −6, 0), axis `-y`; tendency `pitch-up` | ch:L415 to L420, L482; d12:L34 to L42, L328 to L330 | Starter check kept; executed 22 December 2026, correct |
| D12-F1 | Preset wheel: m = 1.2, k = 0.0424264068711928, d = 0.1, ω = 314.159265358979, σ = +1; queries t = 0, T/4, T/2, T, 10, 60 | I = 0.00216; I ω = 0.678584013175395; m g d = 1.176798; Ω_z = +1.73419646963571 (16.5603564261022 rev/min), anticlockwise; T = 3.62311042444889; ratio 0.00552011880870073. ψ(T/4) = 1.5707963267949, centre (0, 0.1, 0), H (0, 0.678584013175395, 0), weight couple (−1.176798, 0, 0); ψ(T/2) = π, centre (−0.1, 0, 0); ψ(10) = 17.3419646963571; ψ(60) = 104.051788178142 (components of size below 1e−15 m are zero within atol) | ch:L407 to L409, L412; d12:L6, L7, L11 to L13, L20 to L26 | Ordinary nominal case, query |
| D12-F2 | As F1 with ω = 628.318530717959 | I ω = 1.35716802635079; Ω_z = 0.867098234817853 (8.2801782130511 rev/min); T = 7.24622084889777; ratio 0.00138002970217518 | ch:L410; d12:L14 to L16 | Activity spin |
| D12-F3 | As F1 with ω = 157.07963267949 | I ω = 0.339292006587698; Ω_z = 3.46839293927141 (33.1207128522044 rev/min); T = 1.81155521222444; ratio 0.0220804752348029 | ch:L411; d12:L8 to L10, L17 | Activity spin; property: Ω ∝ 1/ω (ratios 2 and 0.5) |
| D12-F4 | As F1 with σ = −1 | Ω_z = −1.73419646963571, clockwise from above | d12:L18 | Reversal on the stand |
| D12-F5 | As F1 with ω = 0 | run `infeasible`, `d12.wheel-no-spin`, sentence of 2.9 | d12:L19 | No spin |
| D12-F6 | Ship, turn to port (P001, A002): m = 1800, k = 0.35, ω = 376.991118430775, σ = +1, Ω = 0.05, `+z`, s = 1.5 | I = 220.5; H = (83126.5416139859, 0, 0); M_active = (0, 4156.3270806993, 0), `+y`; M_reactive `-y`; `pitch-up`; pair 2770.8847204662; weight share 8825.985; rotor on front (0, 0, −6055.1002795338); rotor on back (0, 0, −11596.8697204662); downward loads 6055.1002795338 and 11596.8697204662 | ch:L431 to L439; d12:L63 to L78 | Worked case; nominal |
| D12-F7 | As F6 with axis `-z` (A002 starboard) | M_active (0, −4156.3270806993, 0), `-y`; `pitch-down`; downward loads 11596.8697204662 (front) and 6055.1002795338 (back) | d12:L80 to L94 | Reversal of the turn |
| D12-F8 | As F6 with σ = −1 (A003) | M_active (0, −4156.3270806993, 0), `-y`; `pitch-down`; loads as F7 | d12:L95 to L109 | Reversal of the spin |
| D12-F9 | As F6 with σ = −1 and axis `-z` | equal to F6 in every output except H = (−83126.5416139859, 0, 0) and Ω | d12:L110 to L124 | Double reversal |
| D12-F10 | As F6 with Ω = 0 | M = (0, 0, 0); axes and β `underdetermined`, reason "the spin axis is not being turned"; `none`; pair 0; loads 8825.985 and 8825.985 | d12:L125 to L140 | Zero precession boundary |
| D12-F11 | As F0 with axis `+x` | β = 0; M = (0, 0, 0); axes `underdetermined`, reason "the spin axis is turning about itself"; `none` | ch:L421 to L426; d12:L43 to L52 | Parallel boundary |
| D12-F12 | As F0 with axis `-x` | β = 180; otherwise as F11 | d12:L53 to L62 | Antiparallel boundary |
| D12-F13 | As F6 with Ω = 0.05, axis `+x` (A002 Rolling) | as F11 in couples; loads 8825.985 each | d12:L141 to L156 | Rolling (parallel) with bearings |
| D12-F14 | As F6 with ω = 0 | H = (0, 0, 0); M = (0, 0, 0); axes and β `underdetermined`, reason "the rotor is not spinning"; `none`; loads 8825.985 each | d12:L157 to L172 | Zero spin boundary |
| D12-F15 | As F6 with Ω = 0.03, axis `-y` (P004, A002 Bow rising) | M_active (0, 0, 2493.79624841958), `+z`; reactive `-z`; `yaw-starboard`; pair 1662.53083227972; rotor on front (0, −1662.53083227972, −8825.985); rotor on back (0, 1662.53083227972, −8825.985) | ch:L450 to L458; d12:L173 to L187 | Practice case; sideways bearing forces |
| D12-F16 | As F15 with axis `+y` | M_active (0, 0, −2493.79624841958), `-z`; `yaw-port`; rotor on front (0, 1662.53083227972, −8825.985) | d12:L188 to L202 | Pitch reversal |
| D12-F17 | Aircraft (P002): m = 40, k = 0.25, ω = 251.327412287183, σ = +1, Ω = 0.4, `-z`, no span | I = 2.5; H = (628.318530717959, 0, 0); M_active (0, −251.327412287183, 0), `-y`; reactive `+y`; `pitch-down` | ch:L441 to L448; d12:L205 to L214 | Worked case |
| D12-F18 | Turntable (P005): m = 5, k = 0.106066017177982 (0.15/√2), ω = 157.07963267949, σ = +1, Ω = 3.14159265358979, `+z`, s = 0.3 | I = 0.05625; H = (8.83572933822129, 0, 0); M_active (0, 27.7582623780638, 0), `+y`; pair 92.5275412602127; weight share 24.516625; rotor on front (0, 0, 68.0109162602127); rotor on back (0, 0, −117.044166260213); downward loads −68.0109162602127 and 117.044166260213 | ch:L460 to L469; d12:L215 to L229, L386 | Practice case; a bearing pulled up |
| D12-F19 | Wheel (P003): m = 2.2, k = 0.3, d = 0.18, ω = 25.1327412287183, σ = +1 | I = 0.198; I ω = 4.97628276328623; m g d = 3.8834334; Ω_z = 0.780388411336068 (7.45216039174599 rev/min); T = 8.05135649877531; ratio 0.0310506682989416 (inside 0.05) | d12:L231 to L235, L389 | Worked case, new |
| D12-F20 | Wheel (P006): m = 0.15, k = 0.025, d = 0.04, ω = 199.779433302033, σ = −1 | I = 9.375e−5; m g d = 0.0588399; Ω_z = −3.14159265358979 (clockwise); I ω = 0.0187293218720656; spin 1907.75306028697 rev/min; ratio 0.0157253056616705 | d12:L236 to L241, L390 | Practice case, new; inverse use |
| D12-F21 | P101: vehicle m = 600, k = 0.25, ω = 157.07963267949, σ = +1, Ω = 0.02, `+z` | I = 37.5; I ω = 5890.48622548086; size 117.809724509617; slips 1125 and 471.238898038469 rejected by 3.6 | d12:L244 to L246 | Assessment answer |
| D12-F22 | P102: wheel m = 2.5, k = 0.12, d = 0.15, ω = 125.663706143592 and 62.8318530717959, σ = +1 | Ω_z = 0.812904595141737 (7.76266707473541 rev/min) and 1.62580919028347 (15.5253341494708 rev/min); m g d = 3.67749375; ratios 0.00646888922894617 and 0.0258755569157847 | d12:L247 to L250, L387, L391, L392 | Assessment answer |
| D12-F23 | P103: m = 1, k = 1, ω = 40, σ = +1, Ω = 0.5, `+y`; P104: m = 1, k = 1, ω = 1, Ω = 1 with (σ, axis) = (+1, `+z`), (−1, `+z`), (+1, `-z`), (−1, `-z`) | P103: M_active (0, 0, −20), `-z`, reactive `+z`. P104: `+y`, `-y`, `-y`, `+y` | d12:L251 to L257 | Assessment answers, directions |
| D12-F24 | P105: σ = −1, axis `-z`; P106: σ = +1, axis `-y` (any positive sizes) | P105 `pitch-up` (bow rises); P106 `yaw-starboard` (nose swings right) | d12:L258, L259 | Assessment answers, tendency |
| D12-F25 | P107: m = 250, k = 0.2, ω = 314.159265358979, σ = +1, Ω = 0.04, `+z`, s = 0.8 | I = 10; size 125.663706143592; pair 157.07963267949; weight share 1225.83125; downward loads 1068.75161732051 (front) and 1382.91088267949 (back) | d12:L260 to L275, L388 | Assessment answer |
| D12-F26 | P108: m = 24, k = 0.25, ω = 628.318530717959, σ = +1, Ω = 0.1, `-y`, s = 0.5 | I = 1.5; M_active (0, 0, 94.2477796076938), `+z`; pair 188.495559215388; weight share 117.6798; rotor on front (0, −188.495559215388, −117.6798); rotor on back (0, 188.495559215388, −117.6798) | d12:L276 to L291, L388 | Assessment answer, sideways |
| D12-F27 | F1 run; queries t = −0.01, 60, 60.001; export grid | −0.01 and 60.001: `unsupported`, `d12.time-out-of-range`; t = 60 valid, ψ = 104.051788178142 (201.728313396792° after whole turns); grid 72 intervals, step 0.0503209781173457 s (F2: 0.100641956234691; F3: 0.0251604890586728) | d12:L26, L27; rule (2.9, 2.11) | Query domain and sampling |
| D12-F28 | Vehicle with m = k = ω = Ω = 1, every σ ∈ {+1, −1} and every axis | the twelve rows of d12:L294 to L305: active and reactive axes and tendency; M·H = M·Ω = 0 in every row | d12:L294 to L305 | Property: direction table, reversal symmetry, perpendicularity |
| D12-F29 | Reference route C only: F6 rotor with transverse inertia 0, 0.6 I, 2 I, steady about `+z`, `-z`, `+x`; F15 pitch at the instant of fastest rate | whole-rotor dH/dt equals Ω × H to 5.8e−14 (steady) and 9.7e−12 (pitch) of I ω Ω | d12:L308 to L321, L382, L383 | Property: the exactness claim of 2.6 and 2.7 (a reference check, not a model output) |
| D12-F30 | Helper: (v, R) = (12, 240), (60, 150), (200, 2000); invalid R = 0, v = −1 | Ω = 0.05, 0.4, 0.1; circle times 125.663706143592, 15.707963267949, 62.8318530717959; R = 0: `invalid-input`, `d12.length-not-positive`; v = −1: `d12.rate-negative` | d12:L324 to L326; rule (2.9) | Helper |
| D12-F31 | F6 with each of: m = 0; k = −0.1; ω = −1; Ω = −0.05; s = 0; axis `+w`; σ = 0; ω = NaN; extra key `c`; m = 60 000 | `invalid-input` with codes `mass-not-positive`, `length-not-positive`, `rate-negative`, `rate-negative`, `length-not-positive`, `axis-not-supported`, `axis-not-supported`, `not-valid`, `not-valid`, `out-of-range` | by rule (2.3, 2.9) | Invalid vehicle inputs |
| D12-F32 | F1 with each of: d = 0; m = 0; ω = 10 (Ω/ω = 5.44813888888889); ω = 30 (Ω/ω = 0.605348765432099); ω = 80 (Ω/ω = 0.0851271701388889); ω = 120 (Ω/ω = 0.0378342978395062); slowest supported spin 104.385237355566 rad/s (996.805590657543 rev/min) | `length-not-positive`; `mass-not-positive`; `unsupported` `d12.wheel-spin-too-slow` (three cases); ω = 120 valid | by rule (2.4, 2.9); ratios d12:L393 to L398 | Invalid and cross-field wheel inputs |

**Data form (Phase B).** `draft/fixtures.json` holds this table as data: for each fixture its inputs in SI, the expected outputs or state, the tolerance of this rule per value (atol written out, rtol 1 × 10⁻⁹; words, statuses and codes exact) and the d12 output line each value is read from. It is written by `reference/make_fixtures.py`, which runs `d12_reference.py` in memory, stops unless that output equals the committed file line for line, and reads every value from its line; F5, F27, F30, F31 and F32 carry their statuses and codes by rule (2.9), as above. A second run gives a byte-identical file (5.2).

Coverage of the template's categories: ordinary source-style cases F6, F15, F17 to F26 (new numbers, no source); independently derived nominal F0, F1; limit and zero F10 to F14 (zero precession, parallel, antiparallel, rolling, zero spin), F5 (no spin on the stand), F27 (t = 60 s); invalid cross-field F32; invalid single-field F30, F31, F32; singular, branch and event: none exist in the valid domain (2.9), so F5 and F32 test that the states which would divide by zero or leave the model are refused, not solved; symmetry and property F3 (Ω ∝ 1/ω), F7 to F9 and F28 (reversals), F29 (transverse inertia); grid convergence: not applicable (no numerical method), replaced by the sampling rule F27; exact and approximate agreement: not applicable (no short form in D12; the release simulation is reported as an idealisation check, 5.2).

### 5.2 Reference execution, properties and browser scenarios

**Executed** (22 December 2026, Windows 11, Python 3.11.9, `py -3.11 -B`): `reference/d12_reference.py`, exit 0, about 4 s, output byte-identical on a second run (400 lines; section 11, d12:L384 to L400, prints the closed-form inputs and ratios that later fixtures cite). The chapter script was not re-run here; its committed output is cited. Largest disagreement between routes, per quantity (d12:L376 to L383): active couple, cross product against the quaternion-turned H, 4.4 × 10⁻¹⁴ of I ω Ω; size against I ω Ω sin β, 1.2 × 10⁻¹⁶; bearing forces, couple pair against moments about the back bearing, 1.9 × 10⁻¹⁶; wheel, rate of change of H against the weight couple, 4.6 × 10⁻¹⁴; wheel precession, closed form against bisection, 3.4 × 10⁻¹⁴; wheel, whole angular momentum about the pivot with transverse inertia and orbit, 8.7 × 10⁻¹⁴; vehicle, whole-rotor angular momentum in a steady turn, 5.8 × 10⁻¹⁴, and at the instant of fastest pitch, 9.7 × 10⁻¹² (finite differences, as the chapter plan's appendix B explains for its own). Route R (release from rest, Runge-Kutta, step 1 × 10⁻⁴ s over 20 s) gives mean precession ratios, averaged over that fixed 20 s, of 0.969, 0.9987 and 0.9995 of the steady value at 1500, 3000 and 6000 rev/min (averaged over whole nods: 0.968, 0.9978 and 0.99986, section 12, d12:L402 to L414, added 24 December 2026) and greatest dips 14.5°, 3.82° and 0.957°, against the fast-top estimate 15.3°, 3.83° and 0.958° (d12:L29 to L31); these are idealisation checks, not fixtures. Section 9 of d12 output confirms that 40 of 40 cited chapter values print the same digits as this script (d12:L333 to L373).

**Executed for Phase B** (24 December 2026, same machine and Python): `d12_reference.py` re-run, output byte-identical to the committed file (400 lines); `make_fixtures.py` run twice, `draft/fixtures.json` byte-identical (33 fixtures, SHA-256 93c4bf32…58ee), and `--check` reports a match; the file parses as JSON; every numeric answer in the answer tables of `draft/content.md` (39 of 39) and every number in its slip tables (12 of 12) is found in the d12 output at the digits shown. These are checks of documents, not tests of an application. Later on 24 December 2026 section 12 (mean precession over whole nods) was appended: the output is 417 lines, its first 400 byte-identical to the earlier file; in that section quadrature over one nod and the Runge-Kutta run cut at whole nods agree to 1.4e-13. The fixtures were regenerated and `--check` reports a match; only the line count in their header changed (SHA-256 cda26deb…8df1).

**Property tests** (to be written in T2, not executed): reversing σ or the axis sign reverses M_active and M_reactive; reversing both leaves them unchanged; M·H = 0 and M·Ω = 0 for every case; |M| = I ω Ω for the four perpendicular axes and 0 for ±x; the bearing forces on the rotor sum with the weight to zero and their moments about G equal M_active; the downward loads add to m g; Ω_z ω is constant for fixed m, k, d; ψ(t + T) − ψ(t) = 2π σ; scaling m and k leaves the directions unchanged.

**Sentence tests:** every number in an observation sentence equals the model value formatted to three significant figures (YS5); every direction sentence is chosen from the model's `tendency` or axis output, never written into the content as a fixed answer; every speed carries rev/min or rad/s.

**Browser scenarios** (shared tests referenced, not reprinted, master Q1): entry state (paused, X1 count with the YN5 exception); A001 two releases and the sentence, orbit timing against the query, Pause and Reset; A002 both turns and the four More manoeuvres with their sentences, including "Not defined" in the table for Straight ahead and Rolling; A003 reversal and the four-row table; keyboard-only route; mobile route at 320 and 390 px with the views stacked; reduced motion; save, reload and export reparse (JSON and CSV, including the apostrophe on `+y` cells); a Solved problem with hint, retry and reveal; an Assessment item answered wrong (slip feedback) and right, including a direction-only item; and, only if the 3D view is approved, its parity, fallback and cleanup tests (4.1).

### 5.3 Objective → activity → assessment → fixture traceability

| Objective | Content | Activity | Solved | Assessment | Fixtures |
|---|---|---|---|---|---|
| LO1 | C2, C3, C5 | A001 (A002 More) | P001, P002, P003; P005, P006 | P101, P102 | F1 to F3, F6, F17 to F22, F30 |
| LO2 | C1, C3, C4 | A002, A003 | P001, P002; P004, P005 | P103, P104 | F0, F4, F6 to F14, F23, F28 |
| LO3 | C6, C7 | A002, A003 | P001, P002; P004 | P105, P106 | F6 to F9, F15 to F17, F24, F28 |
| LO4 | C8 | A002 (More) | P001; P004, P005 | P107, P108 | F6, F7, F10, F15, F18, F25, F26 |

### 5.4 Source answer discrepancies and rights

None recorded: no source was opened (1.4). If the notes give a different answer, notation, sign rule or method for any problem of 3.4 or 3.5 (in particular a different meaning of "active" and "reactive" couple, FY-10), a row is added here with the source ID, the discrepancy and the disposition (retained, corrected, replaced or blocked) before any release.

### 5.5 Findings

Findings against the chapter plan (`chapters/CH06-dynamics/MASTER_PLAN_D07-D12.md`, draft 1.0). The plan is not edited; each is for the plan's next draft or for faculty.

| ID | Finding | Plan reference | Disposition in this file |
|---|---|---|---|
| 5.5-F1 | The plan labels D12 idealised by "Rotor spin much greater than precession, so that the angular momentum of the precession itself is left out". For the cases it plans (spin axis at right angles to a steady turn, along it, or at the instant of fastest pitch) the rotor's transverse angular momentum I_t Ω is constant or has zero rate, so M = Ω × H is the whole couple with no such assumption (route C, I_t = 0 to 2 I, d12:L308 to L321). The assumption matters only for a slanted axis or a changing Ω, both excluded. The same row says "spin axis perpendicular to precession in every case", but the plan's own parallel case and rolling (C6) have β = 0 | YX1 (4.6), D12 row | D12 is labelled exact for the stated model; the idealisations listed in 2.7 are the real ones. For FY-10 |
| 5.5-F2 | Activity 1 says "let go" and the wheel "does not fall" and "turns round the stand at 16.6 rev/min". The value is the steady precession. A wheel let go from rest with its axle level dips and nods: up to 14.5°, 3.8° and 0.96° at 1500, 3000 and 6000 rev/min, with mean precession, averaged over whole nods, 3.2 %, 0.22 % and 0.014 % below steady (dips d12:L29 to L31, means d12:L408, L411, L414). **Corrected 24 December 2026:** this finding first gave 3.1, 0.13 and 0.054 %, which are averages over a fixed 20 s run; a run that ends part of the way through a nod gives a figure that depends on its length, so the whole-nod figures are the ones to quote. The plan did not say so; its draft 1.1 (branch `claude/plan-fix-dynamics`, commit `0265363`) gives the whole-nod figures | 6.6 heading 7 activity 1 | The sentence in A001 More (3.3); the cross-field domain limit Ω/ω ≤ 0.05 (2.4); idealisation listed (2.7) |
| 5.5-F3 | The W1 bearing loads (6055 N and 11 597 N) include the weight but leave out the horizontal force that carries the rotor's centre round the turn, m v²/R = 1080 N toward port, 540 N on each bearing (d12:L79). The plan's figures are correct as vertical loads | 6.6 heading 9, D12-W1; heading 7 activity 2 | The answers say "downward load"; the omission is stated in P001 and 2.7 |
| 5.5-F4 | Every bearing direction in the plan was checked independently of the plan's script, by moments about the back bearing (route E, 1.9 × 10⁻¹⁶): W1 "lifts at the front" with 6055 N front and 11 597 N back, activity 2's 6060 N and 11 600 N, P1 "pushing the front bearing to starboard" and P2 "pushing its front bearing up" are all correct (ch:L436 to L439, L457, L458, L468, L469; d12:L72 to L77, L182 to L186, L224 to L229). The earlier swap reported by the plan's author is not present in the committed plan. The plan does not say which bearing is "front" for the turntable (P2) | 6.6 headings 7, 9 | No change to the numbers; "front" defined as the end the spin vector points to (2.6) |
| 5.5-F5 | P2's answer gives only the gyroscopic pair. With the weight, the rotor pulls up on its front bearing with a net 68.0 N, so that bearing must hold the axle down (d12:L227 to L229); this is the case where the gyroscopic force exceeds the weight share, a point worth teaching | 6.6 heading 9, D12-P2 | Added to P005 and F18 |
| 5.5-F6 | Master L2 asks for one worked and one practice case per distinct method. The plan teaches the precessing-wheel method Ω = m g d/(I ω) (heading 4, activity 1, C5) but gives it no worked or practice case, and no objective or assessment blueprint names it | 6.6 headings 2, 9, 10 | Added to LO1; worked P003, practice P006, assessment P102 |
| 5.5-F7 | The plan names cases W1, W2, P1, P2; master L4 reserves `<topicId>-Pnnn` for problems, so "D12-P1" and "D12-P001" could be read as one ID | 6.6 heading 9; master L4 | P001 to P006 and P101 to P108, with the mapping table of 3.4 |
| 5.5-F8 | YP6 and heading 8 draw "plan from above; side from port". With x to the right in the plan view, a side view seen from port has the bow on the left. This file uses the side view seen from starboard, so that the bow points right in both views (+y into the page) | YP6; 6.6 heading 8 | 2.2 display mapping; for FY-10 |
| 5.5-F9 | The chapter output prints six significant figures, too few for the 1 × 10⁻⁹ relative fixture tolerance proposed here | appendix B | `reference/d12_reference.py` prints full precision and checks 40 cited chapter values at their printed digits (d12:L333 to L373) |
| 5.5-F10 | YM3 gives "the direction of a zero gyroscopic couple" the status "Not defined" but names no status for a wheel with no spin, where m g d/(I ω) has no value, and no domain for the wheel's spin | YM3; 6.6 heading 4 | `infeasible` (ω = 0) and `unsupported` (Ω/ω > 0.05), 2.9 |
| 5.5-F11 | YC6 declares the vehicle frame only; the wheel on a stand (heading 5, activity 1) uses "spin along +x away from the stand" and "counter-clockwise seen from above" without a frame, origin or rotation representation, which master S1 requires for a spatial model | YC6; 6.6 heading 5 | Frame `D12-stand-xyz-v1` declared in 2.2; the plan's two statements agree with it (d12:L11 to L13) |
| 5.5-F12 | No model domain, query range, export grid or learner tolerance is given for D12, though master S1 forbids unspecified ranges | 6.6 headings 5, 10 | Proposed in 2.3 to 2.5, 2.11 and 3.6 as `[New]` |
| 5.5-F13 | Activity 3's observation "Reversing either the spin or the turn reverses the effect" follows a single reversal of the spin; the second half is only seen if the learner has also reversed the turn | 6.6 heading 7 activity 3 | The sentence appears once both reversals have been seen (3.3) |
| 5.5-F14 | Activity 2's More gives the turning loads (6060 N, 11 600 N) but not the straight-ahead load of 8830 N on each bearing, without which the change cannot be seen | 6.6 heading 7 activity 2 | Added (3.3; d12:L125 to L140) |
| 5.5-F15 | Activity 1 offers Play in the common controls (section 6, "Play, Reset this, one activity action, More, Next"), but activities 2 and 3 have no motion to play; a Play button there would do nothing (master U8) | 6 common list; 6.6 heading 7 | A002 and A003 have no Play (3.3) |

Topic-level findings (not about the plan):

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F16 | The vehicle model fixes the spin axis along the vehicle's x axis; a rotor mounted across the vehicle, or a vertical one, is not covered | Accepted for this revision (1.2 exclusions); FY-11 |
| 5.5-F17 | One Experiment activity (A001) needs a second, swept model; the other two use the static vehicle model. Two models in one topic is allowed (master S2 has no limit) but adds a manifest entry | Accepted; for review at T2 |
| 5.5-F18 | LO3 is assessed by direction-word items only; no number is asked | Accepted: LO3 is a reasoning objective (master L1) |
| 5.5-F19 | The 50-minute effort and the domain bounds are unmeasured proposals | Kept as `[New]` |
| 5.5-F20 | Reconciliation (revision 0.3). D08 finding 5.5-F8 notes that D08 (YE2) and D12 (YE7) both compute the bearing forces of a rotor on two bearings by the same lever rule, and asks the consolidation (YB-2) whether D12 should consume D08's split (master P2: one owner per API) | **Not adopted now.** D12 keeps its own split F = M/s with half the weight on each bearing (2.6, model `d12-gyro-vehicle`): D08 claims rotating masses only and says it does not claim D12's case (D08 2.7 and 5.5-F8); no D08 API exists or is frozen; consuming one would add an edge the chapter plan does not have. The two are the same equation, so if YB-2 makes one shared helper, D12 would consume it with fixtures F6, F7, F10, F13 to F16, F18, F25 and F26 unchanged. Recorded for YB-2 |
| 5.5-F21 | Reconciliation (revision 0.3). No other topic specification or chapter plan asks anything of D12: D11 names D12 only as its next topic (D11 3.7) and as its successor in the queue (YD-12); D07 to D10 list D12 as consuming nothing of theirs | Nothing to adopt |
| 5.5-F22 | Wave 1 (model). 2.9 gives three reasons for a zero couple but no order when two hold at once (no spin and no turn; no spin while rolling) | The model takes the order of the 2.9 table: not spinning, then not turned, then turning about itself. No fixture or equation changed |
| 5.5-F23 | Wave 1 (model). 2.11 makes the export grid one turn round the stand, but inside the 2.4 ranges a heavy, fast wheel on a short arm takes longer than the 60 s of the time axis, where a query is `unsupported` | The grid then runs over 0 to 60 s in the same 72 intervals. No lesson case is affected (the longest turn is 8.05 s) |
| 5.5-F24 | Wave 1 (model). `draft/fixtures.json` writes the inputs with short names (`m`, `k`, `omega`, `sense`, `Omega`, `axis`, `span`, `d`), not with the keys of 2.3 and 2.4. F29 checks the reference alone and has no model input or output | The model uses the keys of 2.3 to 2.5 and the model test maps the names. Wave 2 should keep the keys when it cuts `tests/reference.json` |
| 5.5-F25 | Wave 1 (manifest). 4.1 and YD-5 give `2d-primary`, but the catalogue generator then requires a 3D loader (`load3D`), and wave 1 builds no view. The 3D view is neither built nor approved | `topic.ts` says `2d-only` for now. Set `2d-primary` and add the loader only when a 3D view is approved and built. Nothing an objective or assessment uses depends on it (4.1) |
| 5.5-F26 | Audit repair. The Overview's question, "Why does the bow rise when the ship turns to port?", answered the guess printed below it, and "the bow lifts or dips" narrowed it | 1.3, `lesson.ts` | Reworded (1.3 and the manuscript). The sentence of the Overview that repeated the objectives is removed |
| 5.5-F27 | Audit repair. The spin found from the rate seen (P006) and the radius of gyration of a uniform disc (P005) were worked out outside the models | 2.4, 2.5 | Now `solveWheelSpin` and `discRadiusOfGyrationM` in `model.ts`, tested against F20 and F18. 2.3 to 2.5 do not list them; the sense of P006 comes from the helper |
| 5.5-F28 | Audit repair. The setup drawings showed the turn to port as a dot in the view from above, not the curved arrow of the manuscript | 4, draft figure briefs | Curved arrow added to the setup and worked-example drawings. The Experiment keeps the dot and the dashed arrow |
| 5.5-F29 | All eight assessment questions are on one page at once, not one at a time with a question navigator | 3.5 | The shared assessment page of the wave; not changed by this topic |
| 5.5-F30 | Each practice problem and question has one hint, not two rungs, so some hints hold both in one string | 3.4, 3.5 | Recorded; the shared problem page shows one hint |
| 5.5-F31 | Built in revision 0.6 for P001: a link opens Activity 2, with a way back. Since the audit repair of 29 December 2026 it opens at the activity's ordinary start, the ship going straight and nothing acted on, so that one press of "Turn to port" is the learner's action and nothing answers the open guess on entry. P004 (practice, bow rising) is left without a link: that case on the stage, with its bearing forces under More, gives the answers the problem asks for | 3.4 | P001 built; P004 left |
| 5.5-F32 | Built in revision 0.6: the direction table is a table, worded from the model's tendencies, above the key ideas of the Recap, because the shared Recap page has no place of its own for it. No printable sheet and no link to the next topic (shared pages) | 3.7 | Table built; sheet and link not built |
| 5.5-F33 | Built in revision 0.6: a schematic right hand round the axle, thumb along +x, fingers down the near side with the spin, above the two rotors of the figure | draft/content.md | Built |
| 5.5-F34 | Under More, a zero couple reads "No couple: its direction is not defined." and the lines of the table differ from the sentences of 2.9 | 2.9 | Recorded |
| 5.5-F35 | The Overview lists the formal objectives of `topic.ts`, not the learner wording of the manuscript ("What you will be able to do") | 3.1 | The shared page prints them from the manifest |
| 5.5-F36 | Play adds up the time of each frame, at most 250 ms a frame, through the shared play clock; 4 asks for the time from the elapsed clock | 4 | Recorded; a slow or hidden page falls behind real time |
| 5.5-F37 | In Activity 1, "Back 5°" and "On 5°" and a typed angle count as letting the wheel go. The bearings of the ship are not labelled front and back (the labels "stern" and "bow" give the way round). The spin arrow of the wheel is drawn on the near side | 3.3, 4 | Recorded |
| 5.5-F38 | What answers an open guess appears once the learner has guessed or carried out the action it is about; the guess stays optional. The formula under More in Activity 1 waits for a guess or a second spin let go; the rule under More in Activity 3 and the sentence on either reversal wait for a guess or a changed case | 3.3, 4 | Departure recorded |
| 5.5-F39 | Each run record goes back into its own model (tested), so replay is not affected and the adapter is unchanged. 4.1 gives `solverConfig` `{}`; the record carries `method: "closed form"`, the name of the method | 4.1 |

## 6. Implementation and readiness

Later T2 files, only after scope approval and the master Q3/Q4 queue (D12 follows D11; YD-12): `topic.ts` (`2d-primary`, one surface, no Plant visit; the 3D entry only if approved), `lesson.ts` (content of section 3, referencing `draft/content.md` blocks once Phase B is accepted), `model.ts` or `model/` (section 2: the two models and the helper), `Lab.tsx`, original assets D12-FIG1 to D12-FIG6 in `assets/`, `tests/reference.json` cut from the two reference outputs, `tests/model.test.ts`, content, sentence and browser tests. Shared parts likely needed (chapter plan section 5, none built, none approved): the solved-problem and assessment pages (exist for Chapter 2); the two-view vector drawing is topic-local. None changes a master contract as far as this file can tell. No dependency is added (an optional 3D view would use the master's pinned Three.js stack). At revision 0.3 nothing was implemented. Since then wave 1 and the screens added `topic.ts`, `model.ts`, `run.ts`, `view.ts`, the six screens and their tests; none of it is reviewed, and 5.5 records what differs from this file. Revision 0.3 added the Phase B drafts `draft/content.md` (the learner manuscript of section 3) and `draft/fixtures.json` (section 5.1 as data, from `reference/make_fixtures.py`); neither is reviewed.

**Phase B record.** Drafted on the owner's instruction of 24 December 2026, "resume the task and finish fully", relayed by the coordinating session, and taken as the owner's go-ahead for Phase B. It is not an item-by-item scope review, a source check or a faculty approval: T0 source intake and every gate below stay BLOCKED.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is a draft, unreviewed. The numbers were computed by two independent scripts with several routes each (5.2); no independent reviewer has read the derivation or rerun the scripts (FY-12) |
| Source/rights and faculty content review | BLOCKED | No source opened (1.4, FY-1); FY-10, FY-11, FY-14; every `[Memory]` statement |
| Scientific and content tests | BLOCKED | Unit, drawing and browser tests of the draft exist and are run by the authoring sessions; no independent or CI run |
| Integrated browser/UX/accessibility | BLOCKED | Only the specs of the authoring sessions, in Chromium, on a local preview; no review |
| Performance/security/export | BLOCKED | Not measured; export is not built; the 3D view is not built |
| Candidate approval and release smoke | BLOCKED | Not deployed; no approval of this file, of the chapter plan or of its decisions YD-1 to YD-13 |

Record of revision 0.2: baseline `8a9f556` (branch `claude/dynamics-d07-d12-plan-254d22`), branch `claude/content-d12-a3503e`, master revision 0.11. Record of revision 0.3: baseline `eed47aa` (`integration/wave1-2026-12-22`), branch `claude/phase-b-governors`, master revision 0.11. No reviewer, lock, CI run, artifact or URL exists for D12.

## 7. Working decisions awaiting the owner

The chapter plan's owner decisions YD-1 to YD-13 are undecided. On the owner's direction of 22 December 2026 this file proceeds on the plan's recommendation for each one it relies on, to be ratified afterwards. Each line says where the decision is used, so that reversing it is a local edit.

| Decision | Recommendation relied on | Where used here | To reverse |
|---|---|---|---|
| YD-1 Chapter placement | One folder `chapters/CH06-dynamics/`; split decided at consolidation | Header and 1.1 cite the plan by that path; no chapter number is shown | Change the path in the header, 1.1 and 5.5 |
| YD-4 Value of g | 9.80665 m/s² in models; a case may give 9.81 as a given | 2.3, 2.4, P001, P003, P005, P006, P102, P107, P108, F6, F18 to F22, F25, F26; 3.6 accepts 9.81 within its rtol | Re-run the script with the new g and replace every weight-dependent number (weight shares, loads, Ω of the wheel) |
| YD-5 Visualization | `2d-primary`, 2D built and approved first, optional 3D only after its budget and benefit are measured | 2.2 3D mapping, 3.3, 4.1, 6 | Declare `2d-only`: delete the 3D row of 2.2 and the 3D rows of 4.1; nothing else changes |
| YD-6 Plant visit | None | 3.3, 4.1, 6 | Add a station section to 3 and 4 and a second surface policy |
| YD-7 Structure | Chapter 1 and 2 structure: one mode, optional unmarked guess, X1 clutter budget, five controls, with the YN5 exception of the labelled axes on entry | 3.3 (whole), 4 Layout, 1.3 scaffolds | Rewrite 3.3 for Guided and Explore modes (master L1, L2 default) and add an Explore parameter panel to 4 |
| YD-9 D12 scope | Wheel, ship (turning, pitching), aircraft turning in; vehicles on curves and inclined spin axes out | 1.2 objectives and exclusions, 2.3 (six axes only), 2.6, 2.7 | Add objectives or blocks; an inclined axis needs the transverse-inertia term of 2.6 and new fixtures; L1 allows at most four objectives, so a split may be needed |
| YD-11 Label prefixes | Y… labels renamed at consolidation | Header and every citation of YN, YC, YS, YQ, YP, YX, YM, YE, YD, FY | Rename the citations |
| YD-12 Queue | Master Q3's place: D12 after D11, before V04 | 6 | None needed here |

YD-2, YD-3, YD-8, YD-10 and YD-13 are not used by D12. Plan rules applied as working decisions: YC6 (vehicle frame), YQ10 (active and reactive couple), YS1 to YS5 (units, symbols, g, three significant figures), YP6 (vectors in two views and a table), YX1 (exact, approximate, idealised), YN5 (stage on entry). Proposals of this file that are not plan decisions and await faculty: the stand frame `D12-stand-xyz-v1` (2.2); the side view from starboard (5.5-F8); model domain bounds and the Ω/ω ≤ 0.05 limit (2.3 to 2.5); the query range and export grid (2.11); marking tolerances (3.6); the assessment items and wording (3.5); the new cases P003 and P006; the wording "active" and "reactive" (FY-10).

## Change log

**Revision 0.5 (28 December 2026):** repairs after an independent audit of the lesson screens: the Overview's question (1.3), two model helpers, directions and preset values taken from the model, worked steps with their substitutions, problem ids D12-P001 to P006 and P101 to P108, the cursor rule of 2.11 put as the screens have it, findings 5.5-F26 to F37, section 6. No equation or fixture changed.

**Revision 0.1-authoring:** starter. **Revision 0.2 (22 December 2026):** rewritten to the topic template against master revision 0.11, from the chapter plan draft 1.0 section 6.6, on the owner's direction of 22 December 2026 ("Documents only", Phase A). Replaced: sections 1 to 6 of the starter. Kept: the starter's scope (H = I ω e, rotor couple Ω × H, reaction opposite, M01 prerequisite, the parallel and zero vector, direction and support reaction as critical boundaries, the comparison of `2d-only` and `2d-primary`) and its hand-check as fixture D12-F0, executed and correct. New: four objectives with mapping; declared frames, origin, rotation representation and display mapping; signed derivation with the active and reactive couples and the exactness argument; input, output and state tables; ownership statement; sampling policy; six-section design; three activities with task contracts; six worked and practice cases (two new) with stepwise solutions; eight assessment items with answer rules, tolerances, hints and feedback; visualization policy; export contract; 33 fixtures; findings; working decisions. Added `reference/d12_reference.py` and its output. No owner decision was taken; YD-1 to YD-13 remain open.

**Revision 0.3 (24 December 2026):** Phase B of `docs/PARALLEL_AUTHORING.md`, on the owner's instruction of 24 December 2026, "resume the task and finish fully" (not a scope review, source check or faculty approval; T0 and all gates BLOCKED). Added `draft/content.md`, the learner manuscript of section 3 with block markers carrying the stable IDs, and `draft/fixtures.json`, the fixtures of 5.1 as data, generated by the new `reference/make_fixtures.py` from the d12 output. Section 3 now points to the content blocks; 5.1 and 5.2 record the data form and the Phase B checks; 6 records Phase B. Reconciled with the other specifications: D08 5.5-F8 (bearing split) answered from D12's side and not adopted (5.5-F20); nothing else asks anything of D12 (5.5-F21). No model change: `d12_reference.py` and its output are unchanged.

**Revision 0.4 (24 December 2026):** Repairs from an independent audit of the lesson manuscript. The front-bearing prediction of C8 and the driving question now state the turbine's direction of spin. P002, P005 and P006 state their axes (P002 also that the bank of the turn is left out). The disc radius is a, not R, which is the turn radius. The P108 hint no longer cites an equation number, and P004 says the ship is pitching. No model, equation, number or reference value changed.

**Revision 0.4, follow-up (24 December 2026):** finding 5.5-F2, 2.7 and 5.2 quoted the released wheel's mean precession as averages over a fixed 20 s without saying so. 2.7 and 5.5-F2 now give the averages over whole nods (3.2, 0.22 and 0.014 % below steady), and 5.2 names both. Section 12 of the reference script and its output were added. The lesson manuscript quotes no mean-precession figure and is unchanged. No model, equation, fixture value or learner sentence changed.

**Revision 0.6 (29 December 2026):** built the link from P001 into Activity 2 (5.5-F31), the direction table of the Recap (5.5-F32) and the right hand of figure D12-FIG2 (5.5-F33). The learner sentences are added to `draft/content.md`. No model, equation, tolerance, fixture or reference value changed.
