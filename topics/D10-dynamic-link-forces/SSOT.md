# D10 — Dynamic link forces

Revision 0.3 | 24 December 2026, screens repaired 29 December 2026 | Status: **draft (Phase A of `docs/PARALLEL_AUTHORING.md`: the topic specification, written to the topic template from the chapter plan draft 1.0, reconciled in Phase B; not reviewed, not approved; a draft, preview-only model was written from it on the owner's instruction of 24 December 2026, section 6)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) at baseline commit `8a9f556`; no chapter SSOT exists for this family, the chapter plan `chapters/CH06-dynamics/MASTER_PLAN_D07-D12.md` (draft 1.0, non-normative) is the companion | Reviewer: pending

Sole topic SSOT for D10. It replaces the starter (revision 0.1-authoring). Master clauses are referred to by ID and not copied. Chapter plan rules (YN, YC, YS, YQ, YP, YX, YM) are proposals of a non-normative plan; this file applies them as working decisions (section 7), not as approved rules. Every number in this file is `[Derived]`: it was computed by `chapters/CH06-dynamics/reference/ch06_d07_d12_reference.py` (output cited as **ch:L*n***, line *n* of `ch06_d07_d12_reference_output.txt`) or by the topic-local script `reference/d10_reference.py` (output cited as **d10:L*n***, line *n* of `reference/d10_reference_output.txt`). Neither shares code with the application or with the other. No lecture notes or textbook were opened; every teaching statement and formula is `[Memory]` (recalled, checked numerically, **needs faculty review**, FY-6). Sentences in quotation marks are draft `[New]` learner wording. Where this file and the chapter plan differ, this file is the topic authority and the difference is listed in 5.5.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | D10 Dynamic link forces; family Dynamics and vibrations, balancing and machine-dynamics part (master A3). Chapter number and name wait on YD-1; no display number is used here |
| Prerequisites | M03 (four-bar assembly), K01 (relative velocity of the four-bar), K05 (four-bar acceleration), as in the starter. They are **model** prerequisites: D10 consumes their outputs (2.7) and re-derives none of them. No other edge is proposed |
| Required prior skills (not edges) | Newton's second law for a particle; moments of a force in a plane (r × F); vectors in components; free-body diagrams of a body at rest (statics) |
| Model ownership | D10 owns model `d10-four-bar-inverse-dynamics` (equation set YE5 of the plan; 2.7). Candidate consumers: none in the plan (2.7) |
| Duration | 50 minutes estimated `[New]`, to be replaced by a measured figure from a five-student test |
| Difficulty | advanced (chapter plan section 6; 5.5-F24) |
| Status in the syllabus | Catalogue E/R3 (`TOPICS.md`), provisional; the syllabus is not approved |
| Subsection IDs | Six canonical sections. Concepts blocks `c1` to `c8` (D10-C1 to D10-C8); Experiment activities D10-A001 to D10-A003; worked and practice problems D10-P001 to D10-P006; assessment items D10-P101 to D10-P108; figures D10-FIG1 to D10-FIG8; fixtures D10-F0 to D10-F31 |

### 1.2 Objectives

| ID | The learner can | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|---|
| LO1 | Find the inertia force (−m a_G, acting at the mass centre) and the inertia couple (−I_G α) of each moving link from the accelerations of the four-bar linkage | C1, C2 | D10-A002 (inertia forces drawn at G, More) | P001 (worked); P003, P004 (practice) | P101, P102 | F1, F2, F9, F10, F17, F18 |
| LO2 | Draw the free-body diagram of each link and solve for the four pin forces and the driving torque at one crank angle, taking the rocker first | C3, C4 | D10-A001 (More: the three diagrams), D10-A002 | P001, P002 (worked); P003, P004 (practice) | P103, P104 | F2, F3, F8 to F10, F12 to F14, F19, F20 |
| LO3 | Check the driving torque by a power balance, and find it in the slow-turning limit by virtual work | C5 | D10-A001 (More: the virtual-work check) | P001, P005 (worked); P003, P004 (practice) | P105, P106 | F2 to F4, F7, F21, F22 |
| LO4 | Predict how the driving torque and the pin forces change with speed, and what the driving torque does over one turn | C6, C7, C8 | D10-A002, D10-A003 | P002 (worked); P006 (practice) | P107, P108 | F4 to F7, F11, F23, F24 |

Excluded content, and why (all pending FY-6, FY-7 and YD-3): the slider-crank and the inertia of its connecting rod (handed to D10 by the D01 to D06 part, its DR10 and FD-3; kept out of this release by YD-3, finding 5.5-F14); a crank that speeds up or slows down (α2 ≠ 0), and with it the crank's own inertia, flywheels and speed fluctuation (the D part's topics); friction at the pins (F part); graphical force polygons as a taught method (FY-7); balancing of linkages (C8 is a lead-in only, not a plan topic); the six-bar and other linkages; elastic links; the full assembly-mode choice (only the open assembly of K01); the single offset inertia force that replaces −m a_G and −I_G α together; the two-point-mass (dynamically equivalent) model of a link and the correction couple that goes with it (neither is taught in this revision; section 7 records that teaching them is an owner decision); the moment (shaking couple) on the frame. They are excluded because the chapter plan places them elsewhere or out of the plan until faculty decide; none is designed here.

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | "A packaging machine rocks an arm back and forth with a four-bar linkage. When it runs fast, its pins wear quickly and its motor needs more torque than the load alone would ask for." `[New]` (FY-14) |
| Driving question | "How much harder must the pins work when the linkage runs fast?" (plan 6.4 heading 1) |
| Misconceptions `[Memory]` | M-a: a linkage turning at a steady speed needs no torque beyond the load. M-b: the inertia force acts at the pin. M-c: the inertia couple can be left out. M-d: doubling the speed doubles the forces. M-e: the torque needed at a steady speed is the same at every crank angle. M-f `[New]`: the pin force on one link and the pin force on the other link at the same pin are two different forces to be found separately (they are one pair, F_ji = −F_ij) |
| Weak-learner scaffolds | One linkage met throughout (the K01 rig: crank 30, coupler 60, rocker 70, frame 80 mm); one link at a time, always the rocker first; each free-body diagram drawn before any equation; signs from a fixed frame (x right, y up, counter-clockwise positive); the inertia force drawn dashed at G so it is never confused with a pin force; one sentence after each action; units always written; hint ladders of two rungs in Solved problems and Assessment |
| Transfer goal | The same balance of forces and couples, with the inertia force and couple added, applies to any machine part that accelerates; the force of the links on the frame (C8) is what the balancing topics D07 to D09 try to cancel for rotors and engines |

### 1.4 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | **BLOCKED** | No source opened. Every numerical answer in this file is new and `[Derived]`: classification **replaced** (no source answer exists to retain or correct) |

Source intake (T0) is BLOCKED: the private lecture notes are not in the repository and no textbook was available (FY-1). Nothing restricted is in public Git (AGENTS.md rule 5). If the notes contain different problems, notation or answers, rows are added to 5.4 and the numbers are re-run through `reference/d10_reference.py`. Slender uniform bars with I_G = m L²/12 and G at mid-length are the plan's idealisation (YX1), recalled, for faculty review (FY-6).

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | Model `d10-four-bar-inverse-dynamics`, version 0.1.0 (draft), owner D10. Consumes M03, K01 and K05 (2.7). **Exact for this model** (YX1 kind "for the stated masses"): every output is the solution of a linear system whose coefficients come from the consumed kinematics; no approximation, truncation or iteration enters |
| Geometry | Frame `K-xy-ccw-v1` of K01 by reference (YC4): O2 at the origin, O4 at (g, 0) on +x, x right, y up, +z out of the drawing, angles counter-clockwise from +x; open assembly (branch +1, B above the frame line in the preset). Link numbers: 1 frame, 2 crank (O2A, length a), 3 coupler (AB, length b), 4 rocker (O4B, length c). Proposed conventionId for D10's snapshot: `K-xy-ccw-v1` plus the force rules of this row, recorded as `D10-forces-v1` (5.5-F15): F_ij is the force of link i on link j, F_ji = −F_ij (YQ8); T is the torque on the crank from its shaft and M4 the external couple on the rocker, both counter-clockwise positive; the plane is horizontal (no weight) unless the case says vertical, where gravity is (0, −g). Figure D10-FIG1 |
| Mass model | Crank: mass m2 with its mass centre at O2 (balanced crank); its inertia does not enter, because the crank turns at a steady speed (α2 = 0) about a fixed point. Coupler and rocker: masses m3, m4, inertias about their mass centres I3, I4, with the mass centres G3 and G4 at mid-length of AB and O4B (YX1) |
| Assumptions | `Idealised` (YX1): rigid links; G at mid-length; frictionless pins; steady crank speed (α2 = 0); a constant load couple M4 on the rocker, whose sign does not follow the motion (5.5-F4); in the Solved problems, slender uniform bars with I_G = m L²/12. Every number is a property of that model, not a measurement |
| Inputs | Table 2.2 |
| Equations | Derivation 2.4; final expressions 2.5 |
| Outputs | Table 2.5, with per-quantity validity |
| Method | Closed form (YM2): for one crank angle, take the consumed pose, speeds and accelerations; form the inertia force and couple of each link; solve the rocker and coupler moment equations (2 × 2, the same determinant as K01's) for F43; then the force sums give F14, F32, F12 and the crank moment gives T. The power balance is evaluated as an independent check output. Work per query is constant and bounded; no stepping, differencing or search runs in the application |
| Boundary | 2.6: invalid inputs with their own sentences; `singular` and `infeasible` passed on from K01 and M03; the rocker stops as regular events; the slow-turning limit ω2 = 0; zero masses |
| Sampling | 2.8: query coordinate θ2 in radians, 0 to 2π inclusive; curve over a turn on 1° steps; extremes on 0.1° steps; cursor values are exact queries |
| Verification | Independent references `ch06_d07_d12_reference.py` and `reference/d10_reference.py` (routes in 5.2; largest disagreements d10:L634 to L656). Fixtures 5.1; tolerance 5.1 header |

### 2.2 Inputs of the model

All values SI inside the model (master S1). The model rejects missing, non-finite, unknown and out-of-domain values (master S2). Bounds marked `[New]` are proposals of this file, chosen to contain every case of the lesson with room to spare; they are test bounds, not physical limits. Key names are logical names (nothing frozen, 2.7).

| Key | Symbol | Meaning | SI unit (display) | Allowed range, inclusive | Default (preset) |
|---|---|---|---|---|---|
| geometry | a, b, c, g | crank, coupler, rocker, frame lengths | m (mm) | **K01's and M03's own domain and validation, passed on** (whole millimetres from 10 mm to 300 mm in the current K01/M03 SSOTs); D10 does not re-validate | 0.030, 0.060, 0.070, 0.080 |
| `branch` | — | assembly | — | +1 (open) only, as K01 | +1 |
| `crankSpeedRadPerS` | ω2 | steady crank speed, counter-clockwise positive | rad/s (rad/s; rev/min beside it in More) | −1000 ≤ ω2 ≤ 1000 (K01's bound); ω2 = 0 is the **slow-turning limit** (2.4.5) | 100 |
| `crankMassKg` | m2 | crank mass, at O2 | kg | 0 ≤ m2 ≤ 10 `[New]` | 0.15 |
| `couplerMassKg` | m3 | coupler mass, at G3 | kg | 0 ≤ m3 ≤ 10 `[New]` | 0.20 |
| `couplerInertiaKgM2` | I3 | coupler inertia about G3 | kg·m² | 0 ≤ I3 ≤ m3 b²/4 `[New]`; I3 = 0 if m3 = 0 | 6.0 × 10⁻⁵ (= m3 b²/12) |
| `rockerMassKg` | m4 | rocker mass, at G4 | kg | 0 ≤ m4 ≤ 10 `[New]` | 0.24 |
| `rockerInertiaKgM2` | I4 | rocker inertia about G4 | kg·m² | 0 ≤ I4 ≤ m4 c²/4 `[New]`; I4 = 0 if m4 = 0 | 9.8 × 10⁻⁵ (= m4 c²/12) |
| `plane` | — | plane of the linkage | — | `horizontal` or `vertical` | `horizontal` |
| `rockerLoadCoupleNm` | M4 | constant external couple on the rocker, counter-clockwise positive | N·m | −20 ≤ M4 ≤ 20 `[New]` | 0 |

Query: `crankAngleRad` θ2, 0 ≤ θ2 ≤ 2π (2.8); the preset's single-angle cases use 90° (π/2). The model has no input step: any finite value in range is accepted at full precision. Steps exist only in the Experiment's controls below, which offer fixed choices and never free entry.

**Cross-field constraints** `[New]`: I ≤ m L²/4 is the largest inertia about the mid-point for any mass held within the link's length (all of it at the two ends); it rejects typing errors such as an inertia in g·mm² entered as kg·m². An inertia with no mass is rejected (2.6). Solver configuration: the empty record `{}` for version 0.1.0; any other value is `unsupported`. Standard gravity g = 9.80665 m/s² is a fixed constant of model version 0.1.0 (YS4, YD-4), recorded in the export assumptions, not an input. Speed ratios for the slow-turning limit are taken from K01 at ω2 = 1 rad/s (5.5-F7).

Controls of the Experiment (no free numeric entry; every choice is a committed case of 2.2):

| Control | Values and step | Default | Where |
|---|---|---|---|
| Turn slowly (action button) | commits ω2 = 0 (slow-turning limit) with M4 = −1.5 N·m | — | A001 |
| Speed selector | 10, 50, 100 rad/s | 100 | A002 |
| Load toggle (More) | M4 = 0 or −1.5 N·m | 0 | A002 More |
| Play (one turn) | θ2 from the current angle through one full turn at 100 rad/s | — | A003 |
| Crank-angle cursor | 0° to 360°; arrow keys 1°, Shift + arrow 0.1°; scrubber in More with exact entry | 90° | all |
| Plane toggle (More) | horizontal, vertical | horizontal | A001 and A002 More (5.5-F29) |

### 2.3 What is consumed, and from whom

The model computes no pose, speed or acceleration of its own. It consumes, at each crank angle:

| From | Quantity | Used for |
|---|---|---|
| M03 | input validation of the four lengths and of the branch; assembly at the crank angle (closure), events (inner and outer tangency, coincident centres) and their statuses and sentences; the Grashof class (the preset is a crank-rocker, so the crank can make a full turn) | 2.6; the "full turn" claim of A003 |
| K01 | the pose (A, B; hence θ3, θ4), v_A, v_B, ω3, ω4, and v_P at the mid-point of AB (u = 0.5); status `singular` and `infeasible` with their sentences | v_G3 = v_P(0.5), v_G4 = v_B/2; ω3, ω4 for the power balance; the direction vectors of 2.4 |
| K05 | a_A, a_B, α3, α4 with α2 = 0; the same statuses | a_G3, a_G4 (2.4.1), α3, α4 |

K05 publishes no mass-centre or mid-point acceleration (5.5-F6). Until it does, D10 forms a_G3 = (a_A + a_B)/2 and a_G4 = a_B/2: exact for any rigid link, because the acceleration of a point on a link, a_P = a_A + α k × r − ω² r, is linear in its position r along the link (checked against the rigid-body form to 1.5 × 10⁻¹⁶, d10:L12, L13). This is a two-term interpolation of consumed values, not a kinematic solve; the candidate edge in 2.7 would replace it.

### 2.4 Derivation `[Memory]` (signed, SI)

Notation: for plane vectors p × q = p_x q_y − p_y q_x (the z part, counter-clockwise positive); k × r = (−r_y, r_x). Positions: A, B, O4 = (g, 0), G3 = (A + B)/2, G4 = (O4 + B)/2. Gravity vector **g** = (0, −g) in a vertical plane, (0, 0) in a horizontal one.

**2.4.1 Inertia force and couple (YQ8).** For each moving link j with mass m_j and inertia I_j about G_j: inertia force **F**_Ij = −m_j **a**_Gj, acting at G_j; inertia couple C_Ij = −I_j α_j. The crank has none (G2 at O2 does not accelerate; α2 = 0). With weights added, write **P**_j = m_j **g** − m_j **a**_Gj (at G_j) and C3 = −I3 α3, C4 = −I4 α4 + M4. With these added, each link is in balance (d'Alembert's principle): the forces sum to zero and the moments about any point sum to zero.

**2.4.2 Newton–Euler for the three moving links.** Unknowns: F12, F32, F43, F14 (two components each) and T: nine.

- Crank (2): **F**12 + **F**32 + m2 **g** = **0**; about O2: **A** × **F**32 + T = 0.
- Coupler (3): **F**23 + **F**43 + m3 **g** = m3 **a**_G3 with **F**23 = −**F**32; about G3: (**A** − **G**3) × **F**23 + (**B** − **G**3) × **F**43 = I3 α3.
- Rocker (4): **F**34 + **F**14 + m4 **g** = m4 **a**_G4 with **F**34 = −**F**43; about G4: (**B** − **G**4) × **F**34 + (**O**4 − **G**4) × **F**14 + M4 = I4 α4.

Nine linear equations; their determinant equals −(**B** − **A**) × (**B** − **O**4) at every pose tested (d10:L396), so the system loses rank exactly when the coupler and the rocker lie in one line, which is K01's `singular` pose and nowhere else.

**2.4.3 The taught order: rocker first.** Let **u** = **B** − **O**4 and **w** = **B** − **A**.

1. Rocker about O4 (F14 has no moment there): **u** × (−**F**43) + (**G**4 − **O**4) × **P**4 + C4 = 0, so **u** × **F**43 = k1 with k1 = (**G**4 − **O**4) × **P**4 + C4.
2. Coupler about A (F23 has no moment there): **w** × **F**43 + (**G**3 − **A**) × **P**3 + C3 = 0, so **w** × **F**43 = k2 with k2 = −[(**G**3 − **A**) × **P**3 + C3].
3. The two equations u_x F_y − u_y F_x = k1 and w_x F_y − w_y F_x = k2 give, with D = **u** × **w**:
   F43,x = (k1 w_x − u_x k2)/D, F43,y = (k1 w_y − u_y k2)/D. D = 0 is the singular pose (2.6).
4. Rocker forces: **F**14 = **F**43 − **P**4. Coupler forces: **F**32 = **F**43 + **P**3 (so **F**23 = −**F**32). Crank forces: **F**12 = −**F**32 − m2 **g**.
5. Crank moment about O2: T = −**A** × **F**32.

**2.4.4 Power balance (LO3).** Frictionless pins do no net work: at a moving pin the two forces of a pair are equal and opposite and move together; at O2 and O4 the pin does not move. The power of every external force and couple therefore equals the rate of change of kinetic energy:

T ω2 + M4 ω4 + Σ m_j **g** · **v**_Gj = dKE/dt = Σ (m_j **a**_Gj · **v**_Gj + I_j α_j ω_j), j = 3, 4 (the crank adds nothing: G2 is still and α2 = 0).

Every term is in closed form from the consumed speeds and accelerations, so for ω2 ≠ 0: T = [dKE/dt − M4 ω4 − Σ m_j **g** · **v**_Gj]/ω2. The model returns this as a check output; it equals the T of 2.4.3 to rounding (3.0 × 10⁻¹⁶ of the torque scale, d10:L641).

**2.4.5 The slow-turning limit (ω2 → 0).** Accelerations scale with ω2² and speeds with ω2, so dKE/dt/ω2 → 0. With the speed ratios ω4/ω2 and **v**_G/ω2 (K01 at 1 rad/s): T = −M4 (ω4/ω2) − Σ m_j **g** · (**v**_Gj/ω2) (virtual work). In a horizontal plane with no load every force and T vanish (d10:L408). With a load, in a horizontal plane, the coupler carries neither weight nor inertia force, so it is a two-force link: F43 lies along AB, and from the rocker moment its size is |M4|/(c sin γ), γ the angle between coupler and rocker (d10:L78, L79).

**2.4.6 Speed and superposition (LO4).** At a fixed pose with α2 = 0, every acceleration is ω2² times its value at 1 rad/s, so every inertia force and couple scales with ω2². With no weight and no load, every pin force and T scale with ω2², and reversing the crank (ω2 → −ω2) leaves them unchanged (d10:L113 to L118). The equations are linear, so with weight and load the solution is the sum of a static part (weight and load, slow-turning) and an inertia part (ω2² times the inertia part at 1 rad/s): superposition (d10:L380 to L384; d10:L653, L654).

**2.4.7 Over one turn.** With ω2 constant, ∫ T dθ2 over a turn = ∫ (dKE/dt)/ω2 dθ2 − ∫ M4 dθ4 − ∫ Σ m_j **g** · d**r**_Gj = ΔKE − M4 Δθ4 + Δ(potential energy) = 0, since the linkage returns to the same state, the rocker to the same angle and each G to the same height. So the **mean driving torque over a turn is zero**, with or without weight and with or without a constant load couple (d10:L123, L124, L132, L133). A constant couple on the rocker resists on one swing and helps on the return swing: for the preset the rocker swings 51.6° and the load takes 1.35 J on one swing and gives it back on the other (d10:L135, L136; 5.5-F4).

**2.4.8 The force of the links on the frame (C8).** Summing the three link balances, the pin forces at A and B cancel in pairs and −(**F**12 + **F**14) = Σ m_j **g** − Σ m_j **a**_Gj: the weights plus the inertia forces of the coupler and rocker (d10:L43; agreement 1.5 × 10⁻¹⁶, d10:L644). The load couple M4 reaches the frame wherever its source is fixed; it is not part of this force. The turning effect on the frame (from the places where the pin forces act and from the reaction to T) is left out of this release, and C8 says so.

**2.4.9 Starter hand-check (F0).** One body, m = 2 kg, **a**_G = (3, 0) m/s², I = 0.1 kg·m², α = 4 rad/s²: net force m **a**_G = (6, 0) N and net moment about G I α = 0.4 N·m; the same from the rate of momentum (d10:L389 to L391; ch:L478).

### 2.5 Equations and outputs

| Output | Expression | Unit (display) | Status |
|---|---|---|---|
| Consumed pose and kinematics | A, B, G3, G4; ω3, ω4; **v**_G3, **v**_G4; α3, α4; **a**_G3, **a**_G4 (2.3) | m (mm); rad/s; m/s; rad/s²; m/s² | as K01 and K05 |
| Inertia force of coupler and rocker | −m3 **a**_G3 at G3; −m4 **a**_G4 at G4; components and size | N | valid; (0, 0) when the mass is zero or in the slow-turning limit |
| Inertia couple of coupler and rocker | −I3 α3; −I4 α4 | N·m | valid |
| Pin forces | **F**12, **F**32, **F**43, **F**14 (2.4.3), components, size, and direction angle from +x; **F**23 = −**F**32 and **F**34 = −**F**43 are shown on the other link of each pair | N; degrees | valid; the direction of a zero force is "Not defined" (master U5), never 0° |
| Driving torque | T (2.4.3) | N·m | valid; `Not defined` never occurs inside a valid run |
| Power check | dKE/dt, weight power Σ m **g** · **v**_G, load power M4 ω4, T ω2; T by the power balance (ω2 ≠ 0) or by virtual work (ω2 = 0) | W; N·m | valid |
| Force of the links on the frame | −(**F**12 + **F**14) (2.4.8) | N | valid |
| Over a turn (swept run) | T(θ2) on the grid of 2.8; mean T; greatest and least T and their crank angles on the 0.1° grid; rocker stops (ω4 = 0) as events | N·m; degrees | valid; a turn that meets an infeasible or singular angle is `event-limited` (2.6) |

Display: three significant figures on screen (YS5); full precision in export (4.1).

### 2.6 Invalid, singular and event states (exact sentences, draft `[New]`)

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| Linkage does not assemble | M03/K01 report no assembly at this crank angle | `infeasible`, K01's code passed on | K01's own sentence, unchanged. D10 adds in More: "There are no link forces here, because the linkage cannot be put together at this crank angle." |
| Coupler and rocker in one line | (**B** − **A**) × (**B** − **O**4) = 0 (K01 `singular`, relative determinant below K01's 1e−6) | `singular`, K01's code passed on | K01's own sentence for the speeds; D10 adds: "Here the coupler and the rocker are in one line. The pin forces at B and at the rocker's fixed pivot have no single value, so they are not drawn." Not reached by the preset (least \|sin\| of the coupler–rocker angle over a turn 0.700, d10:L397) |
| Geometry out of range | a length outside K01's domain | `invalid-input`, K01's code passed on | K01's own sentence |
| Negative mass | m2, m3 or m4 < 0 | `invalid-input`, `d10.mass-negative` | "A mass cannot be less than zero. Enter zero for a link you want to treat as weightless." |
| Inertia without mass | I3 > 0 with m3 = 0, or I4 > 0 with m4 = 0 | `invalid-input`, `d10.inertia-without-mass` | "A link with no mass has no inertia. Set its inertia to zero, or give it a mass." |
| Negative inertia | I3 or I4 < 0 | `invalid-input`, `d10.inertia-negative` | "An inertia cannot be less than zero." |
| Inertia too large | I3 > m3 b²/4 or I4 > m4 c²/4 | `invalid-input`, `d10.inertia-too-large` | "This inertia is larger than a link of this mass and length can have. Check the units: kg·m²." |
| Outside the range | any other value outside 2.2 | `invalid-input`, `d10.out-of-range`, with the field | "Choose a {quantity} from {low} to {high} {unit}." |
| Not a number, missing or unknown key | non-finite, absent or extra key; a `plane` other than the two values | `invalid-input`, `d10.not-valid` | "Enter a number for {quantity}." (plane: "Choose horizontal or vertical.") |
| Slow-turning limit | ω2 = 0 | run `valid`; inertia forces and couples (0, 0) and 0; power-check rows replaced by the virtual-work row; T ω2 = 0 W | "Turning very slowly, the links need no force to speed them up. Only the load{ and the weights} act." |
| No mass, no load | m2 = m3 = m4 = 0 (inertias 0) and M4 = 0, any speed; or slow-turning, horizontal, no load | run `valid`; every force 0 N, T = 0 N·m; force directions "Not defined" | With no masses and no load: "With no mass and no load, the links carry no force and the crank needs no torque." Turning very slowly with masses: "Turning very slowly in a horizontal plane with no load, the links carry no force and the crank needs no torque." (5.5-F25) |
| Rocker stop (event) | ω4 = 0: crank and coupler in one line (preset: 48.19° extended, 240° folded; K01) | run `valid`; the event is marked on the curve | "The rocker stops here and turns back." In the slow-turning limit in a horizontal plane with a load, T = 0 there (d10:L187, L209): "Here the crank and the coupler are in one line. The load is carried by the pins, and the crank needs no torque." In a vertical plane the weights still ask for a torque there, so only the first sentence is shown (5.5-F26) |
| A turn that meets a bad angle | some grid angle of the turn is `infeasible` or `singular` | swept run `event-limited`; the curve stops at the last good angle | "The turn stops at {angle}°: {the K01 sentence}." Not reachable with the Experiment's preset (a crank-rocker) |
| Query outside the turn | θ2 < 0 or θ2 > 2π | query `unsupported`, `d10.angle-out-of-range` | Export and tests only: "The crank angle must be from 0° to 360°." |

With an invalid input the previous run is labelled "Previous result" and grading and export of the current case are disabled (master U4, S3). There are no branches beyond K01's open assembly, and no event that D10 itself detects other than the rocker stops it receives from K01 (ω4 = 0).

### 2.7 What D10 owns, and who may consume it (candidate, not frozen)

D10 owns exactly this equation set (master P2; the plan's YE5): the inverse dynamics of the four-bar for given masses, inertias, weight and a load couple on the rocker, at a steady crank speed: the inertia force and couple of each link (2.4.1), the pin forces and driving torque (2.4.2, 2.4.3), the power balance and virtual work for the torque (2.4.4, 2.4.5), and the force of the links on the frame (2.4.8). The single-body statement ΣF = m a_G, ΣM_G = I_G α (2.4.9) is taught here as the basis; it is general mechanics, not a shared API.

Candidate edges D10 needs (logical names; no API is frozen; each needs approval at the start of D10's cycle, master Q3):

| From | Candidate output D10 needs | Today |
|---|---|---|
| M03 | `validateInput` and the assembly, event and Grashof results for the four lengths and the branch | exists (M03 SSOT) |
| K01 | pose A, B; ω3, ω4; v_A, v_B, v_P(u = 0.5); status and sentence, through the S2 run contract (YM5) | outputs exist; a preview run adapter `fourBarVelocityRun` (conventionId `K-xy-ccw-v1`) exists in the candidates while `docs/STATUS.md` says these models do not yet return the run contract (5.5-F17) |
| K05 | a_A, a_B, α3, α4 at α2 = 0, through the S2 run contract; **requested:** the acceleration of a point at fraction u along AB, a_P(u), matching K01's v_P (5.5-F6) | a_A, a_B, α exist; a_P(u) does not; a preview adapter `fourBarAccelerationRun` exists |

Candidate public API of D10 (logical names under master S2; nothing frozen): `validate(rawSI)`, `solve(snapshot)` (one run for one parameter set, swept over θ2), `query(run, crankAngleRad)`. Snapshot: topicId `D10`, modelId `d10-four-bar-inverse-dynamics`, modelVersion `0.1.0`, schemaVersion 1, conventionId as 2.1, solverConfig `{}`.

**Built in the draft model (`model.ts`, runtime wave 1):** `validateD10Params`, `d10Run(params)` (the turn: the torque on 1° steps, extremes and mean on 0.1° steps, rocker stops), `d10Query(run, θ2)`, `singleBody(...)` and `slenderBarInertiaKgM2` (2.4.9); the types `D10Params`, `D10Run`, `D10Turn`, `D10Query`, `Force`, `Extreme`, `Vec`; `STANDARD_GRAVITY_M_S2`, the limits, `CONVENTION_ID`, `MODEL_ID`, `MODEL_VERSION`, `SENTENCES`, `slowSentence`. Preview only; no API is frozen.

Candidate consumers: none planned. C8's force on the frame is a lead-in to balancing of linkages, which no topic plans. A later revision of D10 with the slider-crank and rod mass (YD-3) would add edges to D01 and K06; none is proposed now. D01 revision 0.3 offers `d01ForcesAt`, `d01Run`, `d01WorkBetween` and `d01InertiaForceAt` (D01 2.7); this release of D10 consumes none of them, because it has no slider-crank (5.5-F33).

D10 does **not** own: any pose, speed or acceleration (M03, K01, K05); the slider-crank inertia force F_I = −m_R a (D01); rotor unbalance (D07, D08); engine shaking forces (D09); friction at pins (F part).

### 2.8 Sampling, cursor and query policy

| Item | Policy |
|---|---|
| Query coordinate | Crank angle θ2 in radians, 0 ≤ θ2 ≤ 2π inclusive; every displayed or exported value at an angle is an exact query |
| Curve over a turn (A003) | 360 equal intervals (1°), both endpoints included (361 samples). The drawn curve joins samples with straight lines (display only); at 1° the grid extremes differ from the true extremes by 2.0 × 10⁻⁵ and 4.2 × 10⁻⁵ of their size (1.80799 at 329° and −2.95343 at 15°, against 1.80802 at 329.125° and −2.95356 at 15.136°; d10:L125 to L130) |
| Extremes and their angles | Greatest and least T on the 0.1° grid (3600 intervals): 1.80802 N·m at 329.1° and −2.95355 N·m at 15.1° (d10:L131), within 8.2 × 10⁻⁷ and 3.0 × 10⁻⁶ of the true extremes; shown to three figures, so the grid value and the true extreme print the same. No search runs in the application |
| Mean over a turn | The trapezoid mean over the 0.1° grid; for a constant ω2 the exact mean is zero (2.4.7); fixtures F6 check \|mean\| ≤ 1 × 10⁻¹² N·m |
| Cursor | The cursor is not a parameter (master S3). It follows playback, the arrow keys and the scrubber; a new committed case keeps the cursor angle |
| Playback | Model time and screen time are distinct (U4): one turn is shown in 8 s on screen `[New]` (45° per second), labelled "Slowed: one turn takes 8 s here. At {ω} rad/s the real turn takes {2π/ω} s." (0.628, 0.126 and 0.0628 s at 10, 50 and 100 rad/s; d10:L667; 5.5-F27) The crank angle is computed from the elapsed clock, never accumulated per frame |
| Export grid | The 361 samples of the curve plus the cursor row (4.1) |
| Convergence | Not applicable: no numerical method runs. The grid statements above are tested instead (F6) |

## 3. Teaching content and experiment design

### 3.1 Overview (route `intro`)

- **Application and question.** The packaging machine (1.3) and the driving question. Figure D10-FIG1 (original, procedural): the preset linkage drawn to scale in the K01 style: frame pivots O2 and O4 80 mm apart, crank 30 mm at 90°, coupler 60 mm, rocker 70 mm, with the labels "crank", "coupler", "rocker" and the crank speed "100 rad/s".
- **Prerequisite refresher.** The shared page links the three prerequisite topics with one line each; one sentence recalls Newton's second law, the moment of a force and a free-body diagram.
- **What the Overview does not say.** It ends on its question, and says nothing that answers its opening guess. The reason ("the links never move steadily") and the one idea of the topic open Concepts C1.
- **Outcomes and effort.** Printed by the shared page from `topic.ts`: the four objective titles and "About 50 minutes", the unmeasured planning figure of 1.1 `[New]`. They are not repeated in the Overview's text. The master's title-bar duration (U2) still needs an approved figure.
- **Primary action.** Start experiment; secondary link: Concepts.

Content blocks (`draft/content.md`): `D10-overview`, `D10-scope`, `D10-symbols`.

### 3.2 Concepts (route `concepts`), in dependency order

Each block: key statement (draft `[New]` wording of `[Memory]` content), figure, misconception corrected, prediction prompt. Every figure is a still of the Experiment linkage or a drawing in the same style (original, procedural, no textbook figure).

| ID | Block | Key statement | Figure | Misconception | Prediction prompt (optional, unmarked) |
|---|---|---|---|---|---|
| D10-C1 | The accelerations come from K05 | "Four-bar acceleration gave the acceleration of A and B and how fast each link turns faster. The middle of a link moves halfway between its two ends, so its acceleration is halfway too: for the coupler a_G3 = (a_A + a_B)/2; for the rocker, whose end O4 is still, a_G4 = a_B/2." Preset: a_G3 239 m/s², a_G4 102 m/s² (ch:L228, L229) | D10-FIG2 (part 1): the preset with a_A, a_B and a_G3, a_G4 drawn as arrows (fixed scale) | — | "Is the middle of the rocker speeding up more or less than its tip B?" |
| D10-C2 | Inertia force and inertia couple | "A link that is speeding up needs a force to do it. We can draw that need as an extra force on the link, the inertia force −m a_G, pointing against the acceleration and acting at the mass centre G. A link that turns faster and faster also needs a couple; we draw it as the inertia couple −I_G α, turning against α. With these two added, the link is balanced, like a body at rest." Preset coupler: 47.8 N and 0.186 N·m clockwise (ch:L230) | D10-FIG2 (part 2): the coupler with its inertia force dashed at G3 and its inertia couple as a dashed curved arrow (YP5) | M-b, M-c | "Does the coupler's inertia force act at pin A, at pin B, or at its middle?" |
| D10-C3 | One free-body diagram per link | "Draw each moving link on its own with every force on it: the pin forces, the weight if the linkage is vertical, the load couple, and the inertia force and couple. At each pin the two links push on each other equally and oppositely: F_ij on link j, F_ji = −F_ij on link i." | D10-FIG3: the three diagrams of the preset, pin pairs drawn equal and opposite (YP5) | M-f | "At pin B, if the rocker pushes the coupler up and to the right, which way does the coupler push the rocker?" |
| D10-C4 | Solving link by link, rocker first | "Take moments for the rocker about O4: the unknown force there drops out. Take moments for the coupler about A: the force there drops out. These two equations give the force at B. Then the force sums give O4, A and O2, and the crank's moment about O2 gives the driving torque T." Preset: F43 18.1 N, T +0.913 N·m (ch:L234, L236) | D10-FIG4: the order of solution as four numbered steps on the three diagrams | — | "Why start with the rocker rather than the crank?" |
| D10-C5 | Checking the torque by power | "The pins are frictionless, so they do no work overall. The power the crank puts in, T ω2, plus the power of the load and of the weights, must equal the rate at which the links gain kinetic energy. That gives T again, a second way." Preset at 90°: 91.3 W gives 0.913 N·m (d10:L42). "When the linkage turns very slowly in a horizontal plane the kinetic energy hardly changes, so T ω2 + M4 ω4 = 0: the crank puts in what the load takes." | D10-FIG5: a power bar: T ω2 against the four kinetic-energy terms (d10:L528) | M-a | "If the links are gaining kinetic energy at 91 W at 100 rad/s, how big is T?" |
| D10-C6 | Speed squared | "Every acceleration of the linkage grows with the square of the crank speed. So the inertia forces, the pin forces and the torque they need grow with the square of the speed too: twice the speed, four times the forces." Preset at 90°: 0.00913 N·m at 10 rad/s, 0.913 N·m at 100 rad/s (ch:L275, L277). "Weight does not grow with speed: at 10 rad/s in a vertical plane the weights matter more than the inertia; at 100 rad/s much less." (ratio 2.56 and 0.0256, ch:L317) | D10-FIG6: T against speed at 90°, a parabola through the three points | M-d | "Ten times the speed: how many times the torque?" |
| D10-C7 | Over one turn the torque goes both ways | "At a steady speed the crank pushes at some angles and holds back at others, because the links gain kinetic energy and then give it back. Over a whole turn the two balance: the mean torque is zero when nothing is lost. A steady couple on the rocker does not change this: it resists on one swing and helps on the way back." Preset: +1.81 N·m at 329°, −2.95 N·m at 15° (ch:L281, L282; d10:L132) | D10-FIG7: the torque curve over a turn at its fixed scale, with the rocker stops marked | M-e | "Over one whole turn at a steady speed, does the crank put in energy, take it out, or neither?" |
| D10-C8 | The force on the frame | "Add up the three links: the pin forces between them cancel, and the frame feels the weights plus the inertia forces of the coupler and the rocker. This shaking force is what balancing tries to cancel. The frame also feels a turning effect, which is left out here." Preset: (27.8, 65.4) N (ch:L237) | D10-FIG8: the frame with the force at O2 and at O4 and their sum | — | "Does the frame feel the pin force at B?" |

Content blocks: `D10-C1` to `D10-C8`.

### 3.3 Experiment (route `experiment`)

One mode with an optional, unmarked guess (the plan's YN1, adopted as working decision YD-7). Controls: Play, Reset this, one activity action, More, Next (five at most). On entry the stage shows only the linkage drawing (YN5 lists no further entry item for D10): crank at 90°, the label "100 rad/s" in A002 and A003, and in A001 the label "load 1.5 N·m" (no speed label: A001 is the slow-turning limit; 5.5-F28). Force arrows, the inertia forces and the torque curve appear only after the learner acts (5.5-F18). No Plant visit (YN4, YD-6). Policy `2d-only` (4).

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 (D10-A001) | Slowly, with a load | "Turn the linkage slowly against the load on the rocker." | Action button Turn slowly; the cursor | At 90°: "Every pin carries the same 21.7 N, and the crank needs 0.541 N·m." (ch:L249 to L253) At another angle {θ}: "At {θ}°, every pin carries {F} N, and the crank {needs \| holds back with} {\|T\|} N·m." In a vertical plane (More), where the pins do not carry equal forces: "At {θ}°, the crank {needs \| holds back with} {\|T\|} N·m." At a rocker stop: the stop sentence of 2.6 (5.5-F26, F27) | The three free-body diagrams at the cursor; the virtual-work check "T = −M4 × ω4/ω2 = 1.5 × 0.361 = 0.541 N·m" (d10:L77; ch:L255); why the pins carry equal forces (the coupler is a two-force link); the plane toggle: in a vertical plane the weights add (weight alone gives −0.0234 N·m, d10:L286) |
| 2 (D10-A002) | Now fast | "Run it at 10, 50 and 100 rad/s with no load." | Speed selector 10, 50, 100 rad/s; Play shows the crank turning at the chosen speed for one turn and stops at 90° | After one speed: "At {ω} rad/s the crank {needs \| holds back with} {\|T\|} N·m, and the pin at A carries {F32} N." After two different speeds, both horizontal with no load: "{k} times the speed, {k²} times the torque: {T1} N·m at {ω1} rad/s, {T2} N·m at {ω2} rad/s." With the load or in a vertical plane the torque does not scale, and the sentence is: "{T1} N·m at {ω1} rad/s; {T2} N·m at {ω2} rad/s." (5.5-F27) For 10 and 100 rad/s: "Ten times the speed, a hundred times the torque: 0.00913 N·m at 10 rad/s, 0.913 N·m at 100 rad/s." (ch:L275 to L277) | The inertia forces drawn dashed at G3 and G4 (YP5); the load toggle: with the load as well, 1.45 N·m at 100 rad/s (ch:L271), and the sum rule 0.913 + 0.541 = 1.45 (2.4.6); the pin forces at the three speeds (d10:L113 to L115) |
| 3 (D10-A003) | Round a turn | "Run one full turn at 100 rad/s and watch the driving torque." | Play; the crank-angle cursor | After one full turn: "The crank has to push up to 1.81 N·m and hold back up to 2.95 N·m. Over a whole turn the two balance." (ch:L280 to L282; d10:L131) At the cursor: "At {θ}°, the crank {pushes with \| holds back with} {\|T\|} N·m." | The curve's table at 1° steps; the extremes and their angles, 329.1° and 15.1° (d10:L131); the two rocker stops on the curve; the mean of the curve, 0.000 N·m; with the load as well, the mean is still zero (d10:L132) |

Task contract:

| ID | Objective | Starting state | Meaningful action and completion | Feedback | Transfer |
|---|---|---|---|---|---|
| D10-A001 | LO2, LO3 | Paused; crank at 90°; horizontal; load M4 = −1.5 N·m drawn as a clockwise arrow on the rocker; no force arrows | Explored after Turn slowly (one committed slow-turning run) | The observation sentence with model values; pin-force arrows at the fixed scale | P005, P106 |
| D10-A002 | LO4, LO1 | Paused; crank at 90°; horizontal; no load; speed 100 rad/s selected but not run | Explored after two different speeds have been run | The observation sentence for the latest two speeds | P002, P006, P107 |
| D10-A003 | LO4 | Paused; crank at 90°; 100 rad/s; no load; an empty torque axis appears only on Play | Explored after one full turn has played | The observation sentence; the cursor sentence | P108 |

Handle details. The crank-angle cursor moves the crank in 1° steps with the arrow keys (0.1° with Shift), by dragging the crank pin A around O2, or by the scrubber in More; Space plays and pauses. Each new speed, load or plane choice commits one new run (master U4: a changed valid commit creates one run; an identical snapshot may reuse its result). The guess is optional and never marked: A001 "Which pin carries the most force?" (five choices: O2, A, B, O4, all the same; d10:L67 to L70); A002 "At 100 rad/s, how many times the torque at 10 rad/s?" (10, 100, 1000); A003 "Over one turn, does the crank put in energy, take it out, or neither?". On a phone the instruction and the guess stand above the drawing and the plots.

What answers a guess (the More sentences and "Why?" of the activity, and in A003 the numbers and table of the turn) appears once the learner has **either** guessed **or** done the action the guess is about: A001 Turn slowly; A002 two different speeds run; A003 one full turn played. It is never on entry. More of A001 has a button for each rocker stop that sets the crank at that angle exactly (no step of the cursor reaches 48.19°).

Content blocks: `D10-A001`, `D10-A002`, `D10-A003`.

### 3.4 Solved problems (route `solve`)

Distinct numerical methods taught, each with at least one worked and one unseen practice case (master L2):

| Method | Worked | Practice |
|---|---|---|
| M1 Inertia force and inertia couple of a link from a_G and α | P001 | P003, P004 |
| M2 Free-body diagrams and the link-by-link solve for the pin forces and T (rocker first) | P001, P002 | P003, P004 |
| M3 The driving torque by a power balance, and by virtual work in the slow-turning limit | P001, P005 | P003, P004 |
| M4 Speed scaling and superposition of weight, load and inertia | P002 | P006 |

Mapping to the chapter plan's case names (5.5-F13): P001 = plan D10-W1, P002 = D10-W2, P003 = D10-P1, P004 = D10-P2. P005 (the plan's activity 1 as a worked case) and P006 are new in this file. All are `[New]` cases: source disposition **replaced**, no source. Difficulty: P005 introductory; P001, P002, P003, P006 intermediate; P004 advanced. Each worked case shows given and unknown, the three free-body diagrams, the principle, substitutions with units, the signed result and its meaning, revealed step by step. Each practice case has an empty first answer, Check, a two-rung hint, retry and the full solution on request (master U8); a revealed solution does not count as mastery. P001, P002, P005 and P006 open the exact case in the Experiment; P003 and P004 are not Experiment cases. Answers are checked with the rule of 3.6. Kinematics are given in each problem as K01 and K05 results (the learner does not re-solve them); positions in mm, forces in N, torques in N·m, counter-clockwise positive.

**D10-P001 (worked; M1, M2, M3).** The preset: crank 30 mm, coupler 60 mm, rocker 70 mm, frame 80 mm, open assembly, horizontal plane. The crank turns at a steady 100 rad/s counter-clockwise and is at 90°. Coupler: uniform bar 0.20 kg; rocker: uniform bar 0.24 kg; crank balanced. No load. Find the four pin forces and the driving torque, and check the torque by power.
1. Given from K01 and K05: A (0, 30) mm, B (49.96, 63.23) mm, so G3 (24.98, 46.61) mm and G4 (64.98, 31.61) mm; O4 (80, 0) mm. ω3 = −21.68, ω4 = +36.06 rad/s; α3 = +3098, α4 = +2617 rad/s²; a_A = (0, −300) m/s², a_B = (−126.4, −160.8) m/s² (d10:L22 to L27, L526). Mass centres: a_G3 = (a_A + a_B)/2 = (−63.22, −230.4) m/s²; a_G4 = a_B/2 = (−63.22, −80.41) m/s² (d10:L28, L29).
2. Inertia (M1): I3 = m3 b²/12 = 0.20 × 0.060²/12 = 6.0 × 10⁻⁵ kg·m²; I4 = 0.24 × 0.070²/12 = 9.8 × 10⁻⁵ kg·m² (d10:L19). Coupler: −m3 a_G3 = (12.64, 46.08) N at G3; −I3 α3 = −0.1859 N·m (clockwise). Rocker: −m4 a_G4 = (15.17, 19.30) N at G4; −I4 α4 = −0.2565 N·m (d10:L30 to L33). No weight (horizontal).
3. Rocker about O4 (M2): (G4 − O4) × P4 = (−15.02 mm, 31.61 mm) × (15.17, 19.30) N = −0.7695 N·m; plus C4 = −0.2565 gives k1 = u × F43 = −1.026 N·m, with u = B − O4 = (−30.04, 63.23) mm (d10:L34, L47, L49, L527).
4. Coupler about A: (G3 − A) × P3 = (24.98 mm, 16.61 mm) × (12.64, 46.08) N = 0.9411 N·m; plus C3 = −0.1859 gives 0.7552, so k2 = w × F43 = −0.7552 N·m, with w = B − A = (49.96, 33.23) mm (d10:L35, L48, L49, L527).
5. Solve: D = u × w = −0.004157 m²; F43 = ((k1 w_x − u_x k2)/D, (k1 w_y − u_y k2)/D) = (17.79, −3.285) N, size 18.09 N (d10:L38, L44). Rocker sum: F14 = F43 − P4 = (2.616, −22.58) N, 22.73 N. Coupler sum: F32 = F43 + P3 = (30.43, 42.80) N, 52.51 N, so the crank pushes the coupler with F23 = (−30.43, −42.80) N. Crank sum: F12 = −F32 = (−30.43, −42.80) N (d10:L36 to L39).
6. Crank about O2: T = −A × F32 = −(0 × 42.80 − 0.030 × 30.43) = +0.9129 N·m, counter-clockwise: the crank's shaft drives (d10:L40). Power check (M3): dKE/dt = m3 a_G3 · v_G3 + I3 α3 ω3 + m4 a_G4 · v_G4 + I4 α4 ω4 = 58.33 − 4.030 + 27.74 + 9.248 = 91.29 W; with no load and no weight, T = 91.29/100 = 0.9129 N·m (d10:L41, L42, L528).
Answers: F12 (−30.4, −42.8) N, 52.5 N; F32 (30.4, 42.8) N, 52.5 N; F43 (17.8, −3.29) N, 18.1 N; F14 (2.62, −22.6) N, 22.7 N; T +0.913 N·m (ch:L232 to L236). Interpretation: with no load at all, the crank still needs 0.913 N·m here, and pin A carries 52.5 N, because the links are accelerating (M-a).

**D10-P002 (worked; M2, M4).** The preset linkage in a vertical plane at 10 rad/s, crank at 90°; crank 0.15 kg with G at O2; coupler and rocker as P001; no load. Find the pin forces and T, and say whether the weights or the inertia matter more.
1. Split the problem (M4): a weight part (the slow-turning case in a vertical plane) and an inertia part (P001 at 10 rad/s, which is P001 × (10/100)² = P001 × 0.01).
2. Weights: m2 g = 1.471 N at O2, m3 g = 1.961 N at G3, m4 g = 2.354 N at G4, all down (g = 9.80665 m/s²).
3. Weight part, rocker first: k1 = (G4 − O4) × (0, −2.354 N) = 0.03535 N·m; k2 = −(G3 − A) × (0, −1.961 N) = 0.04899 N·m (d10:L280, L281). F43 = (−0.7789, 0.4626) N; F14 = F43 − (0, −2.354) = (−0.7789, 2.816) N; F32 = F43 + (0, −1.961) = (−0.7789, −1.499) N; F12 = −F32 − (0, −1.471) = (0.7789, 2.970) N; T = −A × F32 = −0.02337 N·m (d10:L282 to L287).
4. Inertia part: P001 × 0.01: F12 (−0.3043, −0.4280) N, F32 (0.3043, 0.4280) N, F43 (0.1779, −0.03285) N, F14 (0.02616, −0.2258) N, T +0.009129 N·m (d10:L113, L290).
5. Add: F12 = (0.4746, 2.542) N, 2.586 N; F32 = (−0.4746, −1.071) N, 1.171 N; F43 = (−0.6010, 0.4298) N, 0.7389 N; F14 = (−0.7528, 2.590) N, 2.698 N; T = −0.02337 + 0.00913 = −0.01424 N·m (d10:L233 to L237; ch:L294 to L298).
6. Compare: |weight T|/|inertia T| = 0.02337/0.00913 = 2.56 at 10 rad/s; at 100 rad/s the inertia part is 100 times larger, so the ratio is 0.0256 (d10:L291; ch:L317). They are equal in size at 16.0 rad/s (d10:L292). Power check: T ω2 = −0.1424 W; dKE/dt = 0.09129 W, weight power 0.2337 W: T = (0.09129 − 0.2337)/10 = −0.01424 N·m (d10:L238, L239).
Answers: F12 2.59 N; F32 1.17 N; F43 0.739 N; F14 2.70 N; T −0.0142 N·m (the crank holds back: here the falling links push it round). Interpretation: at low speed the weights decide; at high speed the inertia does.

**D10-P003 (practice; M1, M2, M3).** The preset (horizontal, 100 rad/s, masses as P001, no load) with the crank at 180°. Given from K01 and K05: A (−30, 0) mm, B (19.09, 34.50) mm, G3 (−5.455, 17.25) mm, G4 (49.55, 17.25) mm; ω3 = ω4 = +27.27 rad/s; α3 = +3502, α4 = −2823 rad/s²; a_G3 = (221.3, 73.13) m/s², a_G4 = (71.34, 73.13) m/s² (d10:L299 to L306). Find |F12|, |F43|, |F14| and T.
Solution: coupler inertia force (−44.27, −14.63) N and couple −0.2101 N·m; rocker (−17.12, −17.55) N and +0.2766 N·m (d10:L307 to L310). k1 = 1.106 N·m, k2 = −0.1944 N·m (d10:L311, L312). F43 = (−11.19, −11.83) N, 16.28 N; F14 = (5.928, 5.725) N, 8.241 N; F32 = (−55.46, −26.45) N; F12 = (55.46, 26.45) N, 61.45 N (d10:L313 to L316). T = −A × F32 = −[(−0.030)(−26.45) − 0] = −0.7936 N·m (d10:L317). Check: dKE/dt = −79.36 W, so T = −79.36/100 = −0.7936 N·m (d10:L318, L319). Answers: 61.4 N, 16.3 N, 8.24 N, T −0.794 N·m (ch:L329 to L333): the links are giving back kinetic energy, so the crank holds back. Hints: (1) "Start with the rocker about O4: the force at O4 drops out. After F43, use one force sum for each link, then T = −A × F32." (2) "The rocker's inertia couple is counter-clockwise here, because α4 is clockwise." The torque is marked at rtol 1 % (3.6), so that the slip without the inertia couples falls outside the band. The learner's givens also list v_G3 = (−0.4704, −2.331) and v_G4 = (−0.4704, −0.8306) m/s for the power check. Note: at 180° the coupler and rocker turn at the same rate; that is not a special state for the forces. Slips (5.5-F30): with the inertia couples left out |F12| 55.0 N, |F43| 12.0 N, |F14| 14.4 N, T −0.775 N·m (d10:L723); T with the wrong sign, +0.794 N·m.

**D10-P004 (practice; M1, M2, M3).** A four-bar with crank 50 mm, coupler 120 mm, rocker 100 mm and frame 150 mm, open assembly, horizontal, crank at 45° turning at a steady 40 rad/s; coupler a uniform bar of 0.40 kg (4.8 × 10⁻⁴ kg·m²), rocker 0.30 kg (2.5 × 10⁻⁴ kg·m²), crank balanced; a load couple of 3 N·m clockwise (M4 = −3 N·m) on the rocker. Given from K01 and K05: A (35.36, 35.36) mm, B (137.0, 99.15) mm, G3 (86.17, 67.25) mm, G4 (143.5, 49.58) mm; ω3 = −14.54, ω4 = +4.907 rad/s; α3 = +521.7, α4 = +1126 rad/s²; a_G3 = (−83.96, −36.80) m/s², a_G4 = (−55.67, −8.517) m/s²; v_G3 = (−0.9504, 0.6752) m/s, v_G4 = (−0.2432, −0.03191) m/s (d10:L328 to L335). Find |F12|, |F43|, |F14| and T, and check T by power.
Solution: coupler inertia force (33.58, 14.72) N, couple −0.2504 N·m; rocker (16.70, 2.555) N, couple −0.2815 N·m, so C4 = −0.2815 − 3 = −3.282 N·m (d10:L336 to L339). k1 = −4.126 N·m; k2 = 0.5735 N·m (d10:L340, L341). F43 = (37.77, 29.35) N, 47.83 N; F14 = (21.06, 26.79) N, 34.08 N; F32 = (71.35, 44.07) N; F12 = (−71.35, −44.07) N, 83.86 N; T = +0.9645 N·m (d10:L342 to L346). Power: dKE/dt = 23.86 W, load power M4 ω4 = −14.72 W, so T = (23.86 + 14.72)/40 = 0.9645 N·m (d10:L347, L348). Answers: 83.9 N, 47.8 N, 34.1 N, T +0.964 N·m (ch:L346 to L350). Hints: (1) "Add the load couple to the rocker's inertia couple before taking moments; the load is clockwise, so it is −3 N·m." (2) "In the power check the load takes power: M4 ω4 is negative." Interpretation: here the load (14.7 W) and the links' kinetic energy (23.9 W) both draw on the crank. Slips (5.5-F30): load couple forgotten |F12| 50.9 N, |F43| 15.3 N, |F14| 11.5 N, T +0.596 N·m; load taken counter-clockwise 17.9 N, 19.0 N, 35.8 N, +0.229 N·m; inertia couples left out 79.8 N, 43.6 N, 29.6 N, +1.02 N·m (d10:L739 to L741).

**D10-P005 (worked; M3, M2).** The preset turned very slowly (slow-turning limit) in a horizontal plane, crank at 90°, with a load couple of 1.5 N·m clockwise on the rocker (M4 = −1.5 N·m). Find the driving torque and the pin forces.
1. Turning very slowly: no inertia forces or couples; horizontal: no weight. Speed ratios from K01: ω4/ω2 = 0.3606, ω3/ω2 = −0.2168 (d10:L59).
2. Virtual work (M3): T ω2 + M4 ω4 = 0, so T = −M4 (ω4/ω2) = 1.5 × 0.3606 = +0.5408 N·m (d10:L71, L72, L77).
3. Forces (M2): the coupler now has forces only at A and B, so they lie along AB, equal and opposite. Rocker about O4: u × (−F43) + M4 = 0; with F43 along AB, its size is |M4|/(c sin γ) = 1.5/(0.070 × 0.9897) = 21.65 N (d10:L78, L79). F43 = 21.65 N along A to B = (18.03, 11.99) N; then F14 = F43, F32 = F43, F12 = −F32: every pin carries 21.65 N (d10:L67 to L70).
4. Check: T = −A × F32 = −(0 × 11.99 − 0.030 × 18.03) = 0.5408 N·m (d10:L71).
Answers: T +0.541 N·m; every pin 21.7 N (ch:L249 to L255). Interpretation: the crank puts in exactly the power the load takes.

**D10-P006 (practice; M4).** The preset at 50 rad/s, horizontal, crank at 90°, masses as P001, with the load of P005 (M4 = −1.5 N·m). Using P001 and P005 only, find T and |F43|.
Solution: the inertia part at 50 rad/s is P001 × (50/100)² = P001 × 0.25: T 0.2282 N·m (d10:L114), and F43 = 0.25 × (17.79, −3.285) = (4.447, −0.8213) N. Add the load part of P005: T = 0.2282 + 0.5408 = 0.7691 N·m; F43 = (4.447 + 18.03, −0.8213 + 11.99) = (22.47, 11.17) N, 25.10 N (d10:L373, L375, L382, L384). Answers: T +0.769 N·m; |F43| 25.1 N. Hints: (1) "Half the speed: a quarter of the inertia forces; the load part does not change with speed." (2) "Add force components, not sizes." Feedback for the slip of adding sizes: 4.52 + 21.65 = 26.2 N is not the size of the sum (d10:L759). Slip of halving the inertia part instead of quartering it (5.5-F30): T +0.997 N·m, |F43| 28.8 N (d10:L760).

Content blocks: `D10-P001` to `D10-P006`.

### 3.5 Assessment (route `assessment`)

Two unseen items per objective, not shown in Solved problems; one at a time with a question navigator; Check, a two-rung hint on request, free retry, feedback for the common slip; no initial disclosure; after a correct answer the short solution line appears (master L1, U8). The items are fixed (no seeded generator in this revision). No item depends on the current Experiment case. Answers are computed by `reference/d10_reference.py`; item wording is draft `[New]`. Directions: x right, y up, counter-clockwise positive.

| ID | LO | Learner wording (given and ask) | Accepted answer (rule 3.6) | Hints | Feedback on the common slip |
|---|---|---|---|---|---|
| D10-P101 | LO1 | "A rocker is a uniform bar of 0.30 kg and 90 mm. Its mass centre has acceleration (−40, 25) m/s² and the rocker has angular acceleration −1500 rad/s². Find its inertia force (both parts) and its inertia couple." | I_G = 2.025 × 10⁻⁴ kg·m²; inertia force (12.0, −7.50) N, size 14.2 N; inertia couple +0.304 N·m (counter-clockwise) (d10:L413) | (1) "I_G = m L²/12 for a uniform bar, L in metres." (2) "Both point against: −m a_G and −I_G α." | If (−12, 7.5): "The inertia force points against the acceleration: −m a_G." If −0.304: "Check the sign: the inertia couple turns against α." If 1.215: "That uses m L²/3, the inertia about the end. Use the mass centre: m L²/12." |
| D10-P102 | LO1 | "A coupler is a uniform bar of 0.25 kg and 100 mm, from A to B. Its angular acceleration is +800 rad/s² and its mass centre's acceleration is (5, −120) m/s². Find the inertia couple and the inertia force, and say where the inertia force acts: at A, at the middle, or at B." | Couple −0.167 N·m (clockwise); force (−1.25, 30.0) N, size 30.0 N; it acts at the middle, 50 mm from A (d10:L414) | (1) "The inertia force always acts at the mass centre." (2) "−I_G α with I_G = m L²/12." | If "at A" or "at B": "A pin is where the next link pushes. The inertia force belongs to the mass of the bar: where is its mass centre?" If +0.167: "The inertia couple turns against α." |
| D10-P103 | LO2 | "A four-bar has crank 40 mm, coupler 100 mm, rocker 90 mm and frame 110 mm, open assembly, in a horizontal plane. The crank is at 60° and turns at a steady 60 rad/s counter-clockwise; it is balanced. The coupler is a uniform bar of 0.30 kg, the rocker one of 0.25 kg; no load. From K01 and K05: A (20.00, 34.64) mm, B (103.4, 89.76) mm; α3 = +1307 rad/s², α4 = +1840 rad/s²; a_G3 = (−118.0, −76.77) m/s², a_G4 = (−81.98, −14.42) m/s². Find the force of the rocker on the coupler at B, |F43|, and the driving torque T." | \|F43\| = 18.1 N (18.06); T = +0.960 N·m (d10:L418 to L436; with the givens rounded to four figures 18.06 N and 0.9603 N·m, d10:L441, L442) | (1) "Rocker about O4, coupler about A: two equations for the two parts of F43." (2) "T = −A × F32, with F32 = F43 + (the coupler's inertia force)." | If T is negative: "Check the sign of A × F32: T is counter-clockwise positive." If \|F43\| is 11.9 N or T is 0.974 N·m: "Each link also needs its inertia couple −I_G α in its moment equation." (d10:L779; the torque is marked at rtol 1 %, so that 0.974 falls outside the band; 5.5-F31) |
| D10-P104 | LO2 | "A four-bar has crank 45 mm, coupler 110 mm, rocker 85 mm and frame 120 mm, open assembly, in a **vertical** plane (g = 9.80665 m/s², down). The crank is at 200°, turning at a steady 6 rad/s; it has a mass of 0.20 kg with its mass centre at O2. Coupler: uniform bar 0.35 kg; rocker: uniform bar 0.28 kg; no load. From K01 and K05: A (−42.29, −15.39) mm, B (48.75, 46.35) mm; α3 = +7.106 rad/s², α4 = −13.39 rad/s²; a_G3 = (1.097, 0.7377) m/s², a_G4 = (0.3357, 0.4607) m/s². Find the force of the frame on the crank, |F12|, and T." | \|F12\| = 6.24 N; T = −0.109 N·m (the crank holds back) (d10:L446 to L464; rounded givens 6.240 N and −0.1089 N·m, d10:L469, L470) | (1) "In a vertical plane add each link's weight to its inertia force: P = m g − m a_G." (2) "The frame on the crank also carries the crank's own weight: F12 = −F32 − m2 g." | If 4.58 N: "That is the force at A. The frame at O2 also holds up the crank's own weight, 1.96 N." (\|F32\| 4.578 N, d10:L461) If T ≈ −0.0054 N·m: "The weights matter here: at 6 rad/s they give 95 % of T." (d10:L471) |
| D10-P105 | LO3 | "The preset linkage (coupler 0.20 kg, I_G 6.0 × 10⁻⁵ kg·m²; rocker 0.24 kg, I_G 9.8 × 10⁻⁵ kg·m²; horizontal) runs at a steady 100 rad/s. At crank 300°, with a couple of +1.0 N·m on the rocker: v_G3 = (1.744, 1.554) m/s, a_G3 = (5.516, 225.6) m/s², ω3 = +28.53 rad/s, α3 = −5245 rad/s²; v_G4 = (0.4448, 0.8036) m/s, a_G4 = (80.52, 95.68) m/s², ω4 = −26.24 rad/s, α4 = −3506 rad/s². Find T by a power balance." | T = +1.25 N·m (1.2535) (d10:L478 to L499: dKE/dt 99.10 W, load power −26.24 W; rounded givens 1.254 N·m) | (1) "T ω2 + M4 ω4 = sum of m a_G · v_G + I α ω." (2) "M4 ω4 = 1.0 × (−26.24) W: the load takes power." | If 0.729: "The load term has the wrong sign: T = (dKE/dt − M4 ω4)/ω2." If 0.991: "Include the load: it takes 26.2 W." Note for faculty: leaving out the two I α ω terms changes T by 0.03 % here, because they almost cancel (−8.98 and +9.02 W, d10:L499); that slip cannot be detected by this item |
| D10-P106 | LO3 | "A four-bar 50/120/100/150 mm at crank 45° is turned very slowly in a horizontal plane. Its links are light. A couple of 4 N·m clockwise acts on the rocker. From K01, at 8 rad/s the rocker turns at +0.9813 rad/s. What driving torque is needed?" | T = +0.491 N·m (0.49066 exactly; 0.49065 from the rounded 0.9813/8) (d10:L518, L519, L522, L523) | (1) "Turning slowly: T ω2 + M4 ω4 = 0." (2) "ω4/ω2 = 0.9813/8." | If 32.6: "Multiply by the speed ratio, do not divide: T = −M4 × ω4/ω2." If −0.491: "Check the sign. The load acts clockwise while the rocker turns counter-clockwise: must the crank push, or hold back?" |
| D10-P107 | LO4 | "The preset at 100 rad/s, crank 90°, no load, needs T = 0.9129 N·m and has |F43| = 18.09 N. Without solving again, find both at 150 rad/s." | T = 2.05 N·m (2.054); \|F43\| = 40.7 N (40.70) (d10:L524, L525) | (1) "Forces grow with the square of the speed." (2) "(150/100)² = 2.25." | If 1.37 N·m or 27.1 N: "Not 1.5 times: the square of 1.5, 2.25 times." |
| D10-P108 | LO4 | "The preset runs at a steady 100 rad/s with a steady couple of 1.5 N·m clockwise on the rocker. (a) What is the mean driving torque over one whole turn? (b) With no load, the torque curve shows −2.95 N·m at 15° and +1.81 N·m at 330°. At which of these angles does the crank hold back?" | (a) 0 N·m (d10:L132); (b) at 15° (d10:L129) | (1) "Over a turn the linkage comes back to where it started: same kinetic energy, same rocker angle." (2) "Negative T: the crank's shaft is being pushed round." | If (a) is 0.541 N·m: "That is the torque at one crank angle. A steady couple on the rocker resists on one swing and helps on the way back: add its work over both swings." If (b) is 330°: "Look at the sign of the torque at each angle: where it is positive the crank pushes." |

Content blocks: `D10-P101` to `D10-P108`.

### 3.6 Answer rule and tolerances (Solved problems and Assessment)

A numerical answer is accepted when |answer − expected| ≤ atol + rtol·|expected| (master S4 form), with the answer entered in the unit printed beside the field. Proposed values `[New]`, pending FY-5 and CY-14: rtol = 0.01 for one-step quantities (P101, P102, P106, P107, the P001 to P006 single-step parts) and rtol = 0.02 for answers that come at the end of a chain of steps from rounded givens (P103, P104, P105, and the forces and T of P001 to P006), except the torques of P003 and P103, which take rtol = 0.01 because the slip without the inertia couples lies within 2 % of the answer. The 2 % matches K05's "2 percent (calculated)" for its calculated practice answers; the plan's 0.5 % (CY-14) would reject honest answers built from the four-figure givens of this file in long chains. Every slip with a printed value in 3.4 and 3.5 lies outside these bands (5.5-F31); the one slip that cannot be detected is stated in the P105 note. **Digits:** in a field line of `draft/content.md`, `digits` is the number of significant figures shown (the same meaning as in D06); a port turns it into the app's decimals.

| Quantity | atol | Quantity | atol |
|---|---|---|---|
| force (component or size) | 0.01 N | inertia | 1 × 10⁻⁷ kg·m² |
| torque or couple | 0.001 N·m | power | 0.01 W |
| mean torque (P108 a) | 0.01 N·m (rtol not applied: expected 0) | angle | 0.1° |

A direction is part of the answer: a signed field takes the sign (P101, P102 couples; T everywhere); a choice answer (P102 place, P108 b) is marked on the exact choice. The printed answer value is always accepted. These learner tolerances are separate from the model tolerance of 5.1.

Content blocks: each field of `D10-P001` to `D10-P108` states its expected value, tolerance and reference line.

### 3.7 Recap (route `summary`)

- **Take-away** (plan 6.4 heading 11, draft): "A moving link needs a force m a_G at its mass centre and a couple I α. At the same crank angle they grow with the square of the speed, so a fast linkage works its pins far harder than a slow one."
- **Formula and condition sheet.**

| Quantity | Formula | Condition |
|---|---|---|
| Inertia force and couple | −m a_G at G; −I_G α | rigid link; a_G, α from K05 |
| Mass-centre acceleration | a_G3 = (a_A + a_B)/2; a_G4 = a_B/2 | G at mid-length |
| Uniform bar | I_G = m L²/12 | slender, uniform |
| Pin pairs | F_ji = −F_ij | every pin |
| Order of solution | rocker about O4, coupler about A → F43; then F14, F32, F12; T = −A × F32 | four-bar, crank G at O2 |
| Power balance | T ω2 + M4 ω4 + Σ m g · v_G = Σ (m a_G · v_G + I α ω) | frictionless pins; steady crank with its mass centre at O2 |
| Slow turning | T = −M4 ω4/ω2 (horizontal) | ω2 → 0 |
| Speed | forces and T ∝ ω2² | fixed angle, no weight, no load |
| Over a turn | mean T = 0 | steady speed, no friction, constant load couple |

- **Limitations** (YX1): rigid links, frictionless pins, a steady crank speed, a load couple that does not change; real pins have friction, so a real crank needs a positive mean torque; nothing here is a statement about strength, wear or safety.
- **Misconceptions corrected:** M-a to M-f, one line each.
- **Next topic:** Governors (D11), linked by title with its true status (not labelled available).
- **Printable sheet:** the formula table and the take-away.

Content blocks: `D10-recap`.

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (U1 to U7); only differences and content-specific details follow.

| Item | Specification |
|---|---|
| Layout and priority | Experiment, workspace pattern simulation-first (U2): stage = the linkage; instruction above, observation below in a fixed place; controls directly under the stage. Desktop: linkage left, in A003 the torque axis right; inspector minimal (no parameter panel). Mobile: linkage, then the torque axis below it, instruction, observation, controls, More. Essential controls: Play, Reset this, the activity's action or selector, More, Next. Advanced (More): free-body diagrams, numbers, equations, the curve's table, the scrubber, the load and plane toggles, Undo |
| Parameter schema | No numeric input in the Experiment (2.2 Controls). Hidden effective values (all of 2.2) are listed in More and exported |
| Diagram | Frame pivots in the ground token; links drawn as bars in K01's style; the pose comes from the run (K01); the renderer computes nothing (master U7, A3). Pin-force arrows start at the pin and are drawn on the link they act on; inertia forces dashed at G, inertia couples as dashed curved arrows (YP5); arrow kind, colour and head wait on CY-10 (YP3). Fixed printed force scale per activity: A001 and A002 "10 N per grid square" (largest arrow 73.1 N with the load, d10:L100); A003 "50 N per grid square" (largest over a turn 166 N at 28.4°, d10:L529). An arrow shorter than 2 px is drawn as a ring with its value (KV3 style). Text alternative: "Crank at 90°. Pin A carries 52.5 N; the crank needs 0.913 N·m counter-clockwise." (values from the query) |
| Visualization policy (U7) | `2d-only` on the one experiential surface (plan 6.4 heading 8): the linkage moves in its own plane, every force and couple lies in or about that plane, and every objective is a planar balance. No 3D dependency or asset |
| Plot (A003) | One series: T (N·m) against crank angle (degrees), 0° to 360°, ticks every 30°; T axis fixed from −4 to +3 N·m, ticks every 1 N·m, printed scale; drawn up to the cursor as Play runs; the two rocker stops marked with a small vertical tick and the label "rocker stops"; the zero line emphasised. Accessible numeric alternative: the curve's table in More (θ2, T, the four pin forces), units in headers |
| Playback | 2.8: one turn in 8 s on screen, badge "Slowed". Section change, hidden tab or unmount pauses (U4). Reduced motion: no transitions; playback stays learner-controlled |
| Construction | Not applicable in this revision: no graphical force polygon is taught (FY-7). If faculty ask for one, it must be learner-built with geometric scoring (starter, master L3) |
| Compare, feedback, saved observation | A002 compares two immutable runs (two speeds) with the changed input named (U5). The learner may save an observation (text) with the current run and cursor to the notebook (E1); it is stored apart from computed values |
| Invalid and recovery | The sentences of 2.6; Reset this restores the activity's starting state; an invalid draft cannot occur in the Experiment (no free entry); it can occur in an imported file, which is rejected with its sentence |

### 4.1 Evidence and export contract (master E1, E2)

**JSON run backup** (one record per saved run): `topicId` "D10"; `modelId`; `modelVersion`; `schemaVersion`; `contentVersion`; `conventionId` (2.1); `parametersSI` (every key of 2.2, including hidden effective values and the branch); `solverConfig` `{}`; `assumptions` (the list of 2.1 row Assumptions, and "g = 9.80665 m/s²"); `consumed` (for each of M03, K01 and K05: modelId, modelVersion and runId of the consumed run, so the import can re-solve them); `runId` (SHA-256 of the canonical snapshot, master S2); `outputs` (every quantity of 2.5 at the cursor, each as a Numeric with its status and, for "Not defined", its reason); `sampling` (coordinate "theta2", unit "rad", start 0, end 2π, intervals 360, endpoints included); `cursor` (θ2 and the outputs there); `turnSummary` (mean T, greatest and least T with their angles on the 0.1° grid, the rocker stops); `observation` (learner text, if any, kept apart from computed values).

**CSV** (the curve's table, one row per sample plus the cursor row marked in a `row` column): headers `row,theta2_deg,theta2_rad,T_N_m,F12_x_N,F12_y_N,F32_x_N,F32_y_N,F43_x_N,F43_y_N,F14_x_N,F14_y_N,frame_force_x_N,frame_force_y_N,omega3_rad_per_s,omega4_rad_per_s,alpha3_rad_per_s2,alpha4_rad_per_s2,status,reason`. Full numeric precision (shortest round-trip form); UTF-8; RFC 4180 quoting; text cells beginning with =, +, − or @ are prefixed with an apostrophe (spreadsheet-injection protection); numeric cells are never prefixed. The JSON record is the metadata companion. Values come from the model, never from the page.

**Print record:** objective, inputs, the linkage drawing with the free-body diagrams at the cursor, the learner's observation, results (pin forces, T, power check), assumptions, conclusion (the observation sentence of the activity).

**Import:** re-validate and re-solve under the current models (D10 and the consumed M03, K01, K05); reject unsupported versions, out-of-domain values and imported results or scores (E1). No grade is exported.

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values come from the independent scripts named in the header, never from the application (master S4). Full-precision values are in the d10 output; the chapter output prints six significant figures and is cited where it holds the number; 97 cited chapter values print the same digits when recomputed (d10:L534 to L631). **Model tolerance** (master S4 form): |actual − expected| ≤ atol + rtol·|expected| with rtol = 1 × 10⁻⁹ and atol = 1 × 10⁻⁹ × the case's natural scale: for forces F_s = (m2 + m3 + m4)·max(ω2² a, g if vertical) + |M4|/min(b, c); for torques F_s·a; for kinematics the scales of K01 and K05 (a ω2, a ω2², ω2, ω2²); for the zero cases F15 and F16, atol = 1 × 10⁻¹² N and 1 × 10⁻¹⁴ N·m. The fixtures are written as pure data in `draft/fixtures.json` by `reference/d10_reference.py --fixtures`, each value with the line that prints it (F29 and F31 have one case per input there). Three more IDs are split there into one case per speed or pose: F5 into F5-10, F5-50, F5-100, F5-150 and F5-reversed; F7 into F7-1 (extended stop at speed), F7-2 (extended stop, slow with load) and F7-3 (folded stop, slow with load); F8 into F8-1 (vertical, 10 rad/s), F8-2 (vertical, 100 rad/s) and F8-3 (vertical, slow turning). A dimensionless value carries the unit "1". Inputs are SI; the preset geometry PRE = (0.030, 0.060, 0.070, 0.080) m, open; the preset masses PM = (m2 0.15, m3 0.20, I3 6.0 × 10⁻⁵, m4 0.24, I4 9.8 × 10⁻⁵).

| ID | Inputs (SI) and query | Expected outputs or status | Source lines | Purpose |
|---|---|---|---|---|
| D10-F0 | Starter hand-check, one body: m 2, a_G (3, 0), I 0.1, α 4 | Net force (6, 0) N; net moment about G 0.4 N·m, both routes | d10:L389 to L391; ch:L478 | Starter check kept; executed 22 December 2026, correct |
| D10-F1 | PRE, θ2 = π/2, ω2 = 10 (consumed kinematics only) | ω3 −2.16795364043204, ω4 3.60554905146422; α3 30.9843965453684, α4 26.1731443021215; \|v_B\| 0.252388433602495; \|a_B\| 2.04566908904105; a_G3 = (a_A + a_B)/2 = (−0.632158637464132, −2.3040932548803); a_G4 = (−0.632158637464132, −0.804093254880302) | d10:L7 to L14; ch:L218 to L220 | Consumed values reproduce K01-F4 and K05-F4 (HY-09); the mid-point rule |
| D10-F2 | PRE, PM, θ2 = π/2, ω2 = 100, horizontal, M4 = 0 | B (0.0499599531705424, 0.0632265417881129); inertia forces (12.6431727492826, 46.081865097606), (15.1718072991392, 19.2982381171273); couples −0.18590637927221, −0.256496814160791; F12 (−30.4312647615159, −42.7965078257153); F32 (30.4312647615159, 42.7965078257153); F43 (17.7880920122332, −3.28535727189076); F14 (2.61628471309406, −22.583595389018); T 0.912937942845476 (power route equal); dKE/dt 91.2937942845476 W; frame force (27.8149800484218, 65.3801032147333); 9 × 9 determinant −0.00415692193816531 | d10:L19 to L44, L526 to L528; ch:L225 to L237 | Ordinary nominal case; P001 |
| D10-F3 | As F2 with ω2 = 0 (slow-turning limit), M4 = −1.5 | Ratios ω3/ω2 −0.216795364043204, ω4/ω2 0.360554905146422; F43 = F14 = F32 = (18.0277452573211, 11.9895955285046), F12 the negative; sizes 21.650635094611; T 0.540832357719632 by solve, by virtual work and with all masses zero; frame force (0, 0) | d10:L54 to L79; ch:L249 to L255 | Slow-turning limit; A001, P005; masses do not matter when slow and horizontal |
| D10-F4 | As F2 with M4 = −1.5 | F12 (−48.4590100188369, −54.7861033542199), 73.1422776015691; F43 (35.8158372695543, 8.70423825661384), 36.8583499759158; F14 (20.6440299704151, −10.5939998605134), 23.2036377851396; T 1.45377030056511; load power −54.0832357719632 W | d10:L84 to L108; ch:L267 to L271 | Inertia and load; superposition F2 + F3 |
| D10-F5 | As F2 with ω2 = 10, 50, 100, 150 and −100 | T 0.00912937942845476, 0.228234485711369, 0.912937942845476, 2.05411037140232, and 0.912937942845476 at −100; \|F32\| 0.525128837244917, 13.1282209311229, 52.5128837244917, 118.153988380106, 52.5128837244917; T ω2 at ±100 = ±91.2937942845476 W | d10:L113 to L118; ch:L275 to L277 | Property: forces ∝ ω2²; reversal leaves forces unchanged |
| D10-F6 | As F2, swept 0 ≤ θ2 ≤ 2π | \|mean T\| ≤ 1 × 10⁻¹² (computed 4.76 × 10⁻¹⁶ and 1.24 × 10⁻¹⁶ on 3600 and 1440 steps); true extremes 1.80802254943937 at 329.124772557037° and −2.95355554824488 at 15.1358160879747° (two searches agree to 1.5 × 10⁻⁷°); 1° grid 1.80798524348364 at 329°, −2.95343014106761 at 15°; 0.1° grid 1.8080210746861 at 329.1°, −2.95354683406805 at 15.1°; with M4 = −1.5, \|mean\| ≤ 1 × 10⁻¹²; T every 30° from 0°: −1.48380290658834, −1.79989700437993, 0.952083603583455, 0.912937942845476, 0.123587136905978, −0.610475157977571, −0.793558254483486, −0.409623946825432, −0.0216506350946112, 0.338088343299269, 0.991041412867225, 1.80613452361063 | d10:L123 to L138; ch:L280 to L282 | Swept run; A003, P108; grid policy 2.8 |
| D10-F7 | PRE, PM, θ2 = arccos(2/3) (48.1896851042214°), ω2 = 100, M4 = 0; the same at ω2 = 0, M4 = −1.5; θ2 = 240°, ω2 = 0, M4 = −1.5 | Extended stop: ω4 0, ω3 −50; F43 (26.8875, 57.7324800940727); F14 (−33.8625, 39.6203294763244); \|F12\| 136.268778665777; T 0.2767134122156. Slow with load: all pin forces (±16.7705098312484, ±18.75), T ≤ 1 × 10⁻¹² in size (computed 5.6 × 10⁻¹⁷). Folded stop: pin forces (±10.8253175473055, ±18.75), \|T\| ≤ 1 × 10⁻¹² | d10:L143 to L210 | Event: rocker stops are regular; T = 0 under a static load there |
| D10-F8 | PRE, PM, θ2 = π/2, ω2 = 10, vertical, M4 = 0; the same at ω2 = 100; the same at ω2 = 0 | 10 rad/s: F12 (0.474609612459171, 2.54173019362525), 2.58566174536131; F32 1.17120569732077; F43 0.738891321486183; F14 2.69755053115821; T −0.0142382883737751; frame (0.278149800484218, −5.13212246785267). 100 rad/s: T 0.889570275043246, \|F12\| 49.6531611684587. Slow: T −0.0233676678022299, F12 (0.77892226007433, 2.9696952718824), frame (0, −5.7859235). Ratios 2.55961185372543 and 0.0255961185372543; equal at 15.9987869969115 rad/s | d10:L217 to L292; ch:L294 to L317 | Weight; P002; superposition of weight and inertia |
| D10-F9 | PRE, PM, θ2 = π, ω2 = 100, horizontal | B (0.0190909090909091, 0.0344975744745641); ω3 = ω4 = 27.2727272727273; α3 3502.0264996906, α4 −2822.52882064616; \|F12\| 61.445193674485; F43 (−11.192486851991, −11.8261106545861), 16.2827717280108; \|F14\| 8.24142839552085; T −0.793558254483486 | d10:L297 to L321; ch:L322 to L333 | P003 |
| D10-F10 | (0.05, 0.12, 0.10, 0.15), θ2 = π/4, ω2 = 40, m2 0, m3 0.40, I3 4.8 × 10⁻⁴, m4 0.30, I4 2.5 × 10⁻⁴, horizontal, M4 = −3 | B (0.136992844096685, 0.0991504608930632); ω3 −14.5422146544447, ω4 4.90659551532647; α3 521.70431002851, α4 1126.14473348213; \|F12\| 83.8597642962861; F43 (37.7650594679825, 29.3470520700403), 47.8272849095776; \|F14\| 34.0802931587015; T 0.964491581569887; dKE/dt 23.8598767168161 W, load power −14.7197865459794 W | d10:L326 to L350; ch:L339 to L350 | Ordinary case with load; P004 |
| D10-F11 | PRE, PM, θ2 = π/2, ω2 = 50, horizontal, M4 = −1.5 | F12 (−25.6355614477, −22.6887224849334), 34.2339033523367; F43 (22.4747682603794, 11.1682562105319), 25.0967160230545; F14 19.7294894236256; T 0.769066843431001; equal to F3 + 0.25 × F2 | d10:L355 to L384 | P006; superposition of inertia and load |
| D10-F12 | (0.040, 0.030, 0.050, 0.060), θ2 = arccos(−1/4) exactly (104.47751218593°), ω2 = 10, PM with slender-bar inertias for these lengths (5.5-F34) | `singular`, K01's code and sentence passed on (\|O4 − A\| = b + c = 0.08 m; height² of B above A–O4 2.2 × 10⁻¹⁹ m²); no pin force or T reported | d10:L398 to L400; K01-F18 | Singular pose = K01's |
| D10-F13 | (0.050, 0.040, 0.030, 0.100), θ2 = π/2, ω2 = 10, PM with slender-bar inertias for these lengths (5.5-F34) | `infeasible`, K01's code and sentence passed on (\|O4 − A\| 0.111803398874989 > b + c = 0.07) | d10:L401, L402; K01-F19 | No assembly |
| D10-F14 | PRE, PM, ω2 = 100 at θ2 = 0°, 37°, 90°, 150°, 210°, 300° | 9 × 9 determinant / ((B − A) × (B − O4)) = −1 (to 4.4 × 10⁻¹⁶); least \|sin(coupler − rocker angle)\| over a turn 0.699854212223765 | d10:L396, L397 | Property: rank loss only at K01's singular pose; the preset never reaches it |
| D10-F15 | PRE, all masses and inertias 0, M4 = 0, ω2 = 100, horizontal | every force 0, T 0 (atol 1 × 10⁻¹² N, 1 × 10⁻¹⁴ N·m); force directions "Not defined" | d10:L407 | Zero mass, distinct state |
| D10-F16 | PRE, PM, ω2 = 0, M4 = 0, horizontal | every force 0, T 0 (same atol) | d10:L408 | Slow-turning limit without load |
| D10-F17 | P101: m 0.30, L 0.090, a_G (−40, 25), α −1500 | I_G 2.025 × 10⁻⁴; inertia force (12, −7.5), 14.1509716980849; couple 0.30375 | d10:L413 | Answer P101 |
| D10-F18 | P102: m 0.25, L 0.100, α +800, a_G (5, −120) | I_G 2.08333333333333 × 10⁻⁴; couple −0.166666666666667; inertia force (−1.25, 30), 30.0260303736608 | d10:L414 | Answer P102 |
| D10-F19 | P103: (0.04, 0.10, 0.09, 0.11), θ2 = π/3, ω2 = 60, m2 0, m3 0.30, I3 2.5 × 10⁻⁴, m4 0.25, I4 1.6875 × 10⁻⁴, horizontal | B (0.103437697488705, 0.0897604377537802); F43 (12.9166456442543, 12.6237214196596), 18.0609544925069; \|F12\| 60.0442437931509; \|F14\| 11.7809143711193; T 0.960457914749793 (power route equal) | d10:L415 to L442 | Answer P103 |
| D10-F20 | P104: (0.045, 0.11, 0.085, 0.12), θ2 = 200°, ω2 = 6, m2 0.20, m3 0.35, I3 3.52916666666667 × 10⁻⁴, m4 0.28, I4 1.68583333333333 × 10⁻⁴, vertical | F12 (2.82394394211203, 5.5641355313905), 6.23973265451922; \|F32\| 4.57764864151993; T −0.108885782706727 (power route equal); weight alone T −0.103462414854635 | d10:L443 to L471 | Answer P104 |
| D10-F21 | P105: PRE, PM, θ2 = 300°, ω2 = 100, M4 = +1.0 | T 1.25347010746096 (power and solve equal); dKE/dt 99.1041412867225 W; load power −26.2428694593734 W; terms 72.017037057908, −8.97838982867996, 27.0491205431209, 9.01637351437362 W | d10:L472 to L499 | Answer P105 |
| D10-F22 | P106: (0.05, 0.12, 0.10, 0.15), θ2 = π/4, ω2 = 0, no masses, M4 = −4 | ω4/ω2 0.122664887883162; T 0.490659551532647 (virtual work equal); every pin force 44.0076337825763 | d10:L500 to L523 | Answer P106 |
| D10-F23 | P107: as F5 at ω2 = 150 | T 2.05411037140232; \|F43\| 40.7001174576092 | d10:L524, L525 | Answer P107 |
| D10-F24 | P108: as F6 with M4 = −1.5; T at 15° and 330° with M4 = 0 | \|mean T\| ≤ 1 × 10⁻¹²; T(15°) −2.95343014106761 (holds back), T(330°) 1.80613452361063 | d10:L129, L132 | Answer P108 |
| D10-F25 | As F2 with m3 = −0.1 | `invalid-input`, `d10.mass-negative`, sentence of 2.6 | d10:L806 | Invalid mass |
| D10-F26 | As F2 with m3 = 0, I3 = 6.0 × 10⁻⁵ | `invalid-input`, `d10.inertia-without-mass` | d10:L807 | Inertia without mass |
| D10-F27 | As F2 with I3 = 2.0 × 10⁻⁴ (> m3 b²/4 = 1.8 × 10⁻⁴) | `invalid-input`, `d10.inertia-too-large` | d10:L808 | Cross-field limit |
| D10-F28 | As F2 with ω2 = 1200 | `invalid-input`, `d10.out-of-range` (K01's bound) | d10:L809 | Range |
| D10-F29 | As F2 with plane = "sideways", or a missing m4, or an extra key | `invalid-input`, `d10.not-valid` | d10:L810 to L812 | Schema |
| D10-F30 | As F2 with a = 0.008 (K01-F20) | `invalid-input`, K01's code passed on | d10:L813; K01-F20 | Geometry validation is consumed |
| D10-F31 | As F2, query θ2 = −0.1 or 7 | query `unsupported`, `d10.angle-out-of-range` | d10:L814, L815 | Query domain |

Coverage of the template's categories: nominal F2, F9, F10, F19 to F21; zero and limit F3, F15, F16, F22; event F7; singular F12, F14; infeasible F13; invalid F25 to F30; query F31; properties F5 (speed squared, reversal), F4 and F11 (superposition), F6 (mean zero), F14 (rank); independent consumed-kinematics check F1; starter F0. A Newton–Euler against power-balance check is in every row with ω2 ≠ 0 (largest disagreement 3.0 × 10⁻¹⁶ of the torque scale) and against virtual work in every slow-turning row (1.5 × 10⁻¹⁶).

### 5.2 Reference execution, properties and browser scenarios

**Executed** (22 December 2026, Windows 11, Python 3.11, `py -3.11 -B`): `reference/d10_reference.py`, exit 0, output byte-identical on a second run; the chapter output was used as committed by the plan (not re-run here). Routes: kinematics by Freudenstein's equation with complex loop equations (angle) and by the circle-intersection pose carried through second-order Taylor arithmetic (jet: exact derivatives, no differencing); forces by the 9 × 9 Newton–Euler solve (solve) and by the taught rocker-first order (hand); torque also by the closed-form power balance (power) and by virtual work (vwork); the frame force also from Σ m g − m a_G (direct); extremes by golden-section search and by bisection on the slope. Largest disagreement per quantity (d10:L634 to L656): consumed pose 9.3 × 10⁻¹⁶, speeds 1.8 × 10⁻¹⁶, mass-centre velocities 2.3 × 10⁻¹⁶, angular accelerations 5.5 × 10⁻¹⁶, mass-centre accelerations 8.0 × 10⁻¹⁶; pin forces solve against hand 2.8 × 10⁻¹⁶; driving torque 3.0 × 10⁻¹⁶; slow-turning torque against virtual work 1.5 × 10⁻¹⁶; frame force 1.5 × 10⁻¹⁶; extremes 6.0 × 10⁻¹⁶; superposition 1.1 × 10⁻¹⁶ and 8.9 × 10⁻¹⁷; speed-squared scaling 2.0 × 10⁻¹⁶; reversal and the slow-turning limit against massless links 0; largest overall 9.3 × 10⁻¹⁶. The script also recomputes 97 values printed by the chapter output; all print the same digits (d10:L534 to L631).

**Property tests** (to be written in T2, not executed): T from the solve equals the power balance at 360 angles to 1e−9 of the torque scale; the slow-turning T equals virtual work; at fixed angle with no weight and no load, forces and T at k ω2 are k² times those at ω2, and unchanged for −ω2; superposition of weight, load and inertia; F_ij = −F_ji in every output; the mean T over a turn is zero to 1e−12; the 9 × 9 determinant is −(B − A) × (B − O4); D10's consumed values equal K01's and K05's outputs exactly (no re-derivation).

**Sentence tests:** every number in an observation sentence equals the model value formatted to three significant figures (YS5); every force carries N and every torque N·m.

**Browser scenarios** (shared tests referenced, not reprinted, master Q1): entry state (paused, only the linkage drawing); A001 Turn slowly and its sentence; A002 two speeds and the speed-squared sentence; A003 one full turn and the curve at its fixed scale; cursor at a rocker stop; keyboard-only route (arrow keys, Shift + arrow, Space, the selector); mobile route at 320 and 390 px; reduced motion; save, reload and export reparse (JSON and CSV); a Solved problem with hint, retry and reveal; an Assessment item answered wrong (slip feedback) and right; an imported file with an invalid inertia rejected with its sentence.

**Revision 0.3** (24 December 2026, `py -3.11 -B`): `--write` and then `--check`, identical. The script gained `--write`, `--check` and `--fixtures`, section 18 (values for the lesson manuscript) and section 19 (the invalid inputs of F25 to F31, by the rules of 2.2 and 2.6) and section 20 (given values of the manuscript and six crank angles of F6 in radians); `--fixtures` wrote `draft/fixtures.json`, byte-identical on a second run; the output is now committed with LF line endings. No model or computed value changed: lines 2 to 656 are unchanged, so earlier citations stand.

**Executed (24 December 2026, runtime wave 1):** `tests/model.test.ts` run alone with vitest: 50 tests passed. It reads `draft/fixtures.json` in place and checks all 43 fixtures (statuses, codes, values within each fixture's own tolerance), the nine equations of 2.4.2 and the power balance over a turn, the speed scaling and superposition of 2.4.6, the zero mean of 2.4.7 and the input rules no fixture covers. ESLint on the two files and `tsc --noEmit` over the project: clean (catalogue files generated before the new files existed; D01 5.5-F38 applies here too). **Not executed:** any content, browser, accessibility or export test (none exists); the whole unit suite, `npm ci`, `npm test` and builds (not run, by instruction).

### 5.3 Objective → activity → assessment → fixture traceability

| Objective | Content | Activity | Solved | Assessment | Fixtures |
|---|---|---|---|---|---|
| LO1 | C1, C2 | A002 (More) | P001; P003, P004 | P101, P102 | F1, F2, F9, F10, F17, F18 |
| LO2 | C3, C4 | A001 (More), A002 | P001, P002; P003, P004 | P103, P104 | F2, F3, F8 to F10, F12 to F14, F19, F20 |
| LO3 | C5 | A001 (More) | P001, P005; P003, P004 | P105, P106 | F2 to F4, F7, F21, F22 |
| LO4 | C6, C7, C8 | A002, A003 | P002; P006 | P107, P108 | F4 to F7, F11, F23, F24 |

### 5.4 Source answer discrepancies and rights

None recorded: no source was opened (1.4). If the notes give a different answer, notation or method for any problem of 3.4 or 3.5, a row is added here with the source ID, the discrepancy and the disposition (retained, corrected, replaced or blocked) before any release.

### 5.5 Findings

Findings against the chapter plan (`chapters/CH06-dynamics/MASTER_PLAN_D07-D12.md`, draft 1.0) and the other chapter part (`chapters/CH06-dynamics/MASTER_PLAN.md`). The plans are not edited; each is for the plans' next drafts or for faculty.

| ID | Finding | Plan reference | Disposition in this file |
|---|---|---|---|
| 5.5-F1 | YM3 calls the D10 singular state "a four-bar at a toggle". The 9 × 9 system loses rank exactly when the coupler and rocker are in one line (determinant −(B − A) × (B − O4), d10:L396), which is K01's `singular` pose. The positions usually called toggles of a crank-rocker, crank and coupler in one line, are the rocker stops: regular, with finite forces and T (F7; in the slow-turning limit with a load, T = 0 there) | YM3; 6.4 heading 12 | 2.6 names the state by the coupler–rocker line and passes K01's status on; the stops are events |
| 5.5-F2 | Heading 12 asks for "a toggle position as `singular`" among the fixtures. The preset is a crank-rocker that never reaches the singular pose (least \|sin\| of the coupler–rocker angle 0.700, d10:L397) | 6.4 heading 12 | F12 uses K01-F18's linkage and pose; F14 checks the rank property on the preset |
| 5.5-F3 | YM3 lists "a four-bar that does not assemble" as `invalid-input` ("K01's own status, passed on"), but K01 and M03 report it as `infeasible` | YM3; K01 SSOT 2.1 Boundary, K01-F19 | `infeasible`, passed on (2.6, F13) |
| 5.5-F4 | C7 says the torque "averages to zero with no load (no energy is lost)". It averages to zero with a constant load couple too (d10:L132, L133): a constant couple on a rocker resists on one swing and helps on the other (1.35 J per swing for the preset, d10:L136). The plan's "resisting 3 N·m" (D10-P2) and "the load" of activity 1 are resisting only while the rocker turns against them | 6.4 headings 4, 6, 7, 9 | The model keeps a constant signed couple (2.1); C7, P108 and the recap say it; whether faculty want a load that always opposes the rocker's motion (its sign following ω4, giving a positive mean torque) is added to FY-6 |
| 5.5-F5 | Activity 1 and the reference table compute the slow case with "masses zero". "Turn the linkage slowly" is the slow-turning limit (ω2 → 0) with the masses kept: the same numbers in a horizontal plane (d10:L76), different in a vertical one (weights stay) | 6.4 headings 5, 7 | 2.4.5 defines the limit; A001 uses it; ω2 = 0 is a valid input (2.2) |
| 5.5-F6 | YM2 says D10 consumes "accelerations" from K05, but K05 outputs a_A, a_B, α3, α4 only: no mass-centre or coupler-point acceleration, though K01 offers v_P at a fraction u of AB | YM2; K05 SSOT 2.1 Outputs | Candidate edge: K05 to add a_P(u) (2.7). Until then a_G3 = (a_A + a_B)/2, a_G4 = a_B/2 (2.3), exact for a rigid link |
| 5.5-F7 | K01's own SSOT is inconsistent about ω2 = 0: one table gives "At rest", the slice-b change makes it `invalid-input` (the code rejects 0). D10 needs speed ratios at a valid speed | K01 SSOT (input table; slice-b change) | D10 takes the ratios from K01 at 1 rad/s (2.2); the K01 inconsistency is for K01's owner |
| 5.5-F8 | The preset gives no crank mass ("crank balanced"), while W2 gives 0.15 kg. The crank mass enters only F12 in a vertical plane | 6.4 headings 5, 9 | The preset carries m2 = 0.15 kg throughout; no horizontal result depends on it |
| 5.5-F9 | Several draft sentences break YS5's three significant figures: "hold back up to 3.0 N·m" (2.95, ch:L282), "0.009 N·m … 0.91 N·m", "0.54 N·m" | 6.4 heading 7; YS5 | Three figures: 2.95, 0.00913, 0.913, 0.541 N·m |
| 5.5-F10 | W1 cites "the six-step solution, rocker first", which the plan does not write out | 6.4 heading 9 | Written as P001 |
| 5.5-F11 | The plan's routes use five-point differences for speeds and accelerations (pin forces agree to 5.9 × 10⁻⁹) and a central difference for dKE/dt (1.2 × 10⁻⁸). Closed forms exist for both (dKE/dt = Σ m a_G · v_G + I α ω); with them the routes agree to 3 × 10⁻¹⁶. This is a property of the reference routes, not an error | 6.4 heading 4 | The d10 script uses closed forms and Taylor arithmetic (5.2) |
| 5.5-F12 | The plan gives an assessment blueprint but no items or tolerances; CY-14 agrees to 0.5 %, while K05 already uses 2 % for calculated answers | 6.4 heading 10; CY-14; K05 SSOT | Items 3.5; tolerances 3.6 (1 % and 2 %), pending FY-5 |
| 5.5-F13 | Case IDs W1, W2, P1, P2 collide with master L4's `<topicId>-Pnnn` | 6.4 heading 9; master L4 | D10-P001 to P006 and P101 to P108 with a mapping (3.4) |
| 5.5-F14 | The D01 to D06 part hands D10 the slider-crank with a massive connecting rod (DR10, FD-3; HY-05); this file keeps D10 to the four-bar | `MASTER_PLAN.md` sections 9, 12.2; YD-3 | Excluded (1.2); a later revision of D10 would add D01 and K06 edges |
| 5.5-F15 | YC3's heading says "D09 and D10 adopt `D-xy-ccw-v1`", while YC4 gives D10 the K01 frame | YC3, YC4 | D10 follows YC4 (`K-xy-ccw-v1`) and adds its force rules as `D10-forces-v1` (2.1) |
| 5.5-F16 | No model domain is given (masses, inertias, load, speed) | YM3 | Proposed in 2.2 as `[New]` test bounds |
| 5.5-F17 | YM5 and YD-13 say D10's T2 waits until K01 and K05 return the S2 run contract, as `docs/STATUS.md` reports. The preview candidates already contain run adapters for both (`fourBarVelocityRun`, `fourBarAccelerationRun`, conventionId `K-xy-ccw-v1`, crank angle as the query coordinate). Whether they meet S2 is not established here | YM5, YD-13; `docs/STATUS.md` | Recorded for the owner; T2 still waits (YD-13 kept) |
| 5.5-F18 | YN5 lists no entry exception for D10, while activity 3 needs a torque curve and activity 2 the inertia forces | YN5; 6.4 heading 7 | Nothing but the linkage on entry; the curve and arrows appear only after the action (3.3) |
| 5.5-F19 | YS1 asks for speeds in rev/min with rad/s beside them; the D10 text and K01/K05 use rad/s | YS1; 6.4 heading 7 | rad/s in sentences, rev/min beside it in More (2.2) |

Topic-level findings (not about the plan):

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F20 | In P105 the two I α ω terms almost cancel (−8.98 and +9.02 W), so leaving them out cannot be detected by that item | Accepted; LO1 items assess the couple directly; faculty may change the angle |
| 5.5-F21 | No graphical force polygon method is taught (FY-7) | Accepted until FY-7; 4 Construction says how it would be added |
| 5.5-F22 | The crank's inertia never enters (steady crank, α2 = 0); a crank that speeds up is out of scope though K05 accepts α2 | Accepted (1.2 Excluded) |
| 5.5-F23 | The 50-minute effort, the 8 s playback per turn and the force scales are unmeasured proposals | Kept as `[New]`, for the five-student test |
| 5.5-F24 | **Corrected (revision 0.3).** 1.1 said difficulty `intermediate`; the chapter plan (section 6, common to all six) sets D10 to D12 as `advanced`, 50 minutes, and D11 and D12 follow it. No difference was recorded, so it was an error | 1.1 |
| 5.5-F25 | **Corrected (revision 0.3).** 2.6 gave the sentence "With no mass and no load ..." also to the slow-turning horizontal case without load, where the links have mass | 2.6 |
| 5.5-F26 | **Corrected (revision 0.3).** Statements true only in a horizontal plane now say so: the coupler as a two-force link (2.4.5), T = 0 at a rocker stop under a load (2.6), T ω2 + M4 ω4 = 0 (C5), and A001's "every pin carries" (3.3). In a vertical plane the weights act as well | 2.4.5, 2.6, 3.2, 3.3 |
| 5.5-F27 | **Corrected (revision 0.3).** Observation sentences said "needs" for a torque that can be negative; A002's speed-squared sentence would be false with the load on or in a vertical plane (only the inertia part grows with ω2²); the playback badge named 100 rad/s at every speed | 2.8, 3.3 |
| 5.5-F28 | **Corrected (revision 0.3).** A001, the slow-turning activity, showed the label "100 rad/s" on entry | 3.3 |
| 5.5-F29 | **Corrected (revision 0.3).** 3.4 says P002 (vertical, 10 rad/s) opens in the Experiment, but the plane toggle was in A001 only and the speed selector in A002 only. The plane toggle is now in A001 and A002 More | 2.2, 3.4 |
| 5.5-F30 | **Added (revision 0.3).** The practice cases P003, P004 and P006 had hints but no values for their common slips; added with d10 lines | 3.4 |
| 5.5-F31 | **Corrected (revision 0.3).** 3.5 gave one feedback sentence to "any answer" of P103 made without the inertia couples, and 3.6 said every slip is outside the band. The torque without the couples (0.974 N·m) was inside the 2 % band of 0.960 N·m. **Audit repair:** the torques of P103 and P003 are now marked at 1 %, which puts 0.974 N·m (and P003's −0.775 N·m) outside, and P103 gives feedback on the torque too | 3.4, 3.5, 3.6 |
| 5.5-F32 | **Adopted, already met (revision 0.3).** D07 and D08 (2.7) and the chapter plan D07 to D12 (section 7) leave the shaking force of a linkage to D10: it is in 2.4.8 and C8. The plan's free-body diagram rule (YP5) and run-contract rule (YM5) are applied as before. Search of `topics/*/SSOT.md` and the chapter plans (and, without switching branch, of the other Phase B branches on 24 December 2026) found no other request. D03 and D06 record that D10 asks nothing of them | 2.4.8, 3.2, 3.3 |
| 5.5-F33 | **Refused for this release (revision 0.3).** The other chapter part (`MASTER_PLAN.md` 4.2: D10 a consumer of E2 to E4; section 9 and DR10: D10 removes the massless-rod assumption) and D01 (1.2, 2.7) hand D10 the slider-crank with a massive rod. Not taken now: YD-3 keeps the first release on the four-bar, the objectives are already four (master L1), and the case needs D01 and K06 edges that nobody has approved. D01 is not asked to change: its "D10 later" stands. D10's request that K05 offer a_P(u) (5.5-F6) is still open: K05 has no such output | 1.2, 2.7; 5.5-F14 |
| 5.5-F34 | **Corrected (runtime wave 1).** F12 and F13 gave their short links the preset's inertias, above m L²/4, so 2.2 refused them as input before the pose could be judged. They now carry slender-bar inertias for their own lengths, changed in the reference script; `--check` identical (no output line changed) and `draft/fixtures.json` regenerated (four values) | 2.2, 5.1 |
| 5.5-F35 | **Runtime wave 1.** K01 gives a status and at most a message, no code. D10 passes them on as `K01.invalid-input`, `K01.infeasible`, `K01.singular` with the sentences of 2.6, and names its notes `d10.nothing-to-carry`, `d10.slow-turning`, `d10.rocker-stop`, `d10.rocker-stop-load` `[New]` | 2.6; owner |
| 5.5-F36 | **Runtime wave 1.** A turn that meets a bad angle is `event-limited`; when the first angle (0°) is already bad there is no curve at all, and the model gives that angle's own status. The run still carries its inputs, so a query at another angle works | 2.6 |
| 5.5-F37 | **Runtime wave 1.** K01 takes whole millimetres, D10 metres; a length within 1e-9 mm of a whole millimetre is taken as whole (0.070 m gives 70.00000000000001 mm) | 2.2 |
| 5.5-F38 | **Runtime wave 2, stage A; provisional presentation decisions.** Point, link and force numbers are shown as subscripts (O₂, F₄₃, M₄); prerequisite topics are named by their catalogue titles. The directions paragraphs under Symbols are shown with the concept that solves link by link, a concept's "More" line is its last body line, and "Next topic" ends the limits line. On the linkage one arrow of each pin pair is drawn: on the crank at O₂ and A, on the coupler at B, on the rocker at O₄. A grid square is 10 mm of the drawing; the curve table lists every 30°; the torque axis widens only if a curve would leave −4 to +3 N·m; an activity 2 run with the load on or upright states the two torques and no ratio. For the screens the model also returns a_A, the weights, the four power terms, the greatest pin forces of a turn and the rocker's swing; the reference prints them and every number of the written sections in its section 21 (`written` in `draft/fixtures.json`; earlier lines and values unchanged) | 2.5, 3, 4; owner |
| 5.5-F39 | **Runtime wave 2, stage B; provisional presentation decisions of the screens.** Activity 2 draws 20 N per grid square, not the 10 N of section 4: 10 N was sized at 90°, and Play turns a whole turn at 100 rad/s, where a pin force reaches 166 N (194 N with the load). Each activity has its own fixed frame. Arrows carry short symbols on the drawing and their values in a key under it. The crank is turned by dragging the pin, by the arrow keys on the focused drawing, or by the scrubber in More; activity 3 also has a slider under the curve. Choosing a speed commits a run at the cursor; Play turns once from 90°. Words, numbers and diagrams in More appear only after the learner acts. The curve table lists every 30° (F38), not the 1° of 3.3. The shared plot has no hatching or small ticks: the areas above and below zero differ in tone and are named in a legend, and the rocker stops are dashed lines with one label and a note. Worked cases show the three diagrams closed and without sizes. Not built: saving an observation to the notebook and export (3.3, 4; on the owner’s list), and revealing a worked case’s diagrams step by step (3.4: it does not say which diagram comes with which step, and the shared card tells its figure nothing about the steps). Undo, the solved cases in the Experiment and the 1° table are built since (F46) | 3.3, 3.4, 4; owner |
| 5.5-F40 | **Screen repair, 28 December 2026.** The Overview no longer answers its opening guess or repeats what the shared page prints (3.1); LO4's title says "what the driving torque does over one turn" | 1.2, 3.1 |
| 5.5-F41 | **Screen repair.** Results the screens state now come from the model: the inertia-only torque of P002 (a query at 10 rad/s with no weights), `equalTorqueSpeed` (the speed where inertia and weights ask for the same torque, F8), `loadWorkPerSwingJ` of the turn, and `rockerFirstTerms` (every term of the two moment equations, which `solveAt` uses too). Still worked in the display layer and checked against the fixtures by `tests/content.test.ts` and `tests/view.test.ts`: the ratios weights over inertia torque (Concepts C6), ω4/ω2 from its given value (P106 solution), the square of the speed ratio in words (activity 2) and the real time of a turn, 2π/ω2 | 2.5 |
| 5.5-F42 | **Screen repair.** The shared card shows one method of a worked example only, so each worked example has one solution; its second way (power balance in P001 and P002, the force route in P005) stands in the same steps under a "Check" line | 3.4 |
| 5.5-F43 | **Screen repair.** Symbols use Unicode subscripts where they exist. Unicode has none for capital A, B, G or for y, so a_A, a_B, a_G, I_G, v_G, p_y, q_y, u_y and w_y keep the underscore | 2.1 |
| 5.5-F44 | **Recorded differences from the specification.** The four pin forces at the three speeds, at first missing from A002's More (3.3), are there since (F46); the Assessment shows all eight items at once, as the shared page does, not one at a time with a navigator (3.5); an angle outside the turn is `invalid-input` through the run adapter and `unsupported` (`d10.angle-out-of-range`) in the model and 2.6 | 2.6, 3.3, 3.5; owner |
| 5.5-F45 | **Recorded, not changed.** The run adapter records `solverConfig` `{ method, curveIntervals, extremeIntervals }` with the M03, K01 and K05 model versions, not the `{}` written in 2.8 and 4.1. A saved run is accepted by the adapter's own replay (tested); this model has no other snapshot check | 2.8, 4.1; owner |
| 5.5-F46 | **Built (screen repair, 29 December 2026).** The worked examples P001, P002 and P005 open their case in the Experiment; P006 does so only once it has been answered right or its solution is shown, because its case prints its marked answers (3.4). An opened case says where it came from. The three cases of the second activity are already drawn: one run gives one torque, and the guess there asks for the torques of two speeds. The case of P005 is set but not drawn, because its sentence and arrows answer the first activity’s guess: Turn slowly draws it, and a guess alone opens only the words of More, as in that activity opened by itself; opening it does not mark its activity explored, and Reset this returns to the activity’s own start. A002’s More has the four pin forces at 10, 50 and 100 rad/s, after a run and then a guess or a second speed (3.3). The table of the turn at every 1° stands closed under the 30° one (3.3, 4). An activity that has been done is marked explored (3.3, task contract); the marks are lost on leaving the Experiment. The values of 2.2 that the model is using are listed in More, closed until asked for (4; their export is not built, F39). Undo in More keeps the last 30 committed cases and cursor positions (master U4): one drag, held key or typed entry is one step; the guess and the drawn inertia forces are not part of it. **Working decision:** changing the activity empties the history, as each activity starts from its own state | 3.3, 3.4, 4; owner |
| 5.5-F47 | **Phone order (screen repair).** Below 800 px the speeds of activity 2, Play, Reset this and Turn slowly stand directly under the drawing; the torque graph, what is seen, the key and the table of runs follow, then Next and More. This differs from the order of 4 (torque axis, instruction, observation, controls). From 800 px the drawing and its controls are beside what they change. The page order, which the Tab key follows, is the order seen. The scrubber, the load and plane toggles and the rocker stop buttons stay in More, where 4 puts them, although on a phone that is far below the drawing | 4; owner |
| 5.5-F48 | **Corrected (screen repair), found in other browsers.** Pressing the crank pin started a text selection, so a later drag moved the selection and not the crank (seen in WebKit, and in Chromium on a third drag): the press no longer selects, and focuses the cursor group itself. In WebKit the Concepts page scrolled sideways after the window was narrowed, because the shared quick check floats its legend; this topic lays the card out as a column. The drag by a real finger is tested in Chromium only, as Playwright can send a touch drag to no other browser; a second test checks in all three that the pin cancels the start of a touch and has no touch action. A real finger in Firefox and WebKit is not tried | 4; owner |

## 6. Implementation and readiness

**Draft build (24 December 2026, repaired after a screen audit on 28 December 2026 and again on 29 December 2026, 5.5-F46 to F48):** draft-labelled and preview-only, on the owner's instruction "now start the runtime implementation for these topics", as the coordinator reads it. It approves nothing and qualifies nothing; T0 and every readiness gate stay BLOCKED. The topic is in no build: it is not on the preview review list.

What exists: `model.ts` and the run adapter `run.ts`; the six sections (`Lab.tsx` with `lesson.ts`, `content.ts`, the figures D10-FIG1 to D10-FIG8 drawn in `Figures.tsx`, and the Experiment in `TryLinkage.tsx`, `Rig.tsx`, `view.ts`, `Plots.tsx`); model, run, view, content and rig tests against `draft/fixtures.json`; two browser specs (`tests/e2e/`). `topic.ts` (draft) lists M03, K01 and K05 in `modelDependencies`; its search synonyms are `[New]` (1.1 and 1.2 list none). Not built: what 5.5-F39 and F44 list.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Phase B drafting | DRAFTED (not a gate) | Phase B (draft/content.md, draft/fixtures.json) drafted on the owner's instruction of 24 December 2026, 'resume the task and finish fully'; not a scope review, source check or faculty approval; T0 and every gate remain BLOCKED. Checks run: reference `--check` identical; `draft/fixtures.json` parses; answers and slip values 76 of 76 found in the reference output, the 40 answers on their cited lines; solution-step numbers 320 of 320 found; 43 fixtures with 236 values, each on its cited line; 266 line citations of this file in range. **Audit repair of 0.3** (24 December 2026, after an independent audit of the manuscript): reference `--write` then `--check` identical and the output unchanged; `--fixtures` run twice, byte-identical; answers and slip values 77 of 77 and solution-step numbers 324 of 324 found; the 40 numeric fields accept the printed answer against the full-precision fixture and the 37 slip values are rejected; 266 line citations in range |
| Topic SSOT and independent science review | BLOCKED | This file is a draft, unreviewed. The numbers were computed by two independent scripts with several routes each (5.2); no independent reviewer has read the derivation or the scripts (FY-12) |
| Source/rights and faculty content review | BLOCKED | No source opened (1.4, FY-1); FY-5, FY-6, FY-7, FY-14; every `[Memory]` statement |
| Scientific and content tests | BLOCKED | The model, run, view, content and rig tests run locally against the independent fixtures; no independent reviewer has read the model or the screens |
| Integrated browser/UX/accessibility | BLOCKED | The author runs the browser specs in Chromium, Firefox and WebKit and the sweeps in Chromium, locally with temporary admission; no independent review, assistive-technology review or test with students |
| Performance/security/export | BLOCKED | No export or import is built (5.5-F39); no performance or security check |
| Candidate approval and release smoke | BLOCKED | Not deployed; no approval of this file, of the chapter plan or of its decisions YD-1 to YD-13; T2 also waits on YD-13 (5.5-F17) |

Record of this revision: baseline `8a9f556` (branch `claude/dynamics-d07-d12-plan-254d22`), branch `claude/content-d10-cf8415`, master revision 0.11. No reviewer, lock, CI run, artifact or URL exists for D10.

## 7. Working decisions awaiting the owner

The chapter plan's owner decisions YD-1 to YD-13 are undecided. On the owner's direction of 22 December 2026 this file proceeds on the plan's recommendation for each one it relies on, to be ratified afterwards. Each line says where the decision is used, so that reversing it is a local edit.

| Decision | Recommendation relied on | Where used here | To reverse |
|---|---|---|---|
| YD-1 Chapter placement | One folder `chapters/CH06-dynamics/`; the split decided at consolidation | Header and 1.1 cite the plan by that path; no chapter number is shown | Change the path in the header, 1.1 and 5.5 |
| YD-3 D10 scope | Four-bar only in D10's first release; rod mass later, once D01 is approved | 1.2 Excluded, 2.7 (no D01 or K06 edge), 5.5-F14, the whole of 3 | Add an objective and a slider-crank variant (2.1 to 2.6), D01 and K06 edges (2.7), cases and fixtures; L1 allows at most four objectives, so LO1 to LO4 may need merging |
| YD-4 g | 9.80665 m/s² in the model | 2.2, 2.4, P002, P104, F8, F20 | Change the constant, re-run the script, replace those numbers |
| YD-6 Plant visit | None | 3.3, 4, 6 | Add a station section to 3 and 4 and a second surface policy |
| YD-7 Structure | One-mode Experiment with an optional unmarked guess, at most three activities, five controls | 3.3 (whole), 4 Layout, 1.3 scaffolds | Rewrite 3.3 for Guided and Explore modes (master L1, L2 default) and add an Explore parameter panel to 2.2 Controls and 4 |
| YD-11 Label prefixes | Y… labels kept until consolidation renames them | References to YN, YC, YS, YQ, YP, YX, YM, YE, FY, CY, HY throughout | Rename the references |
| YD-12 Queue | Master Q3's place of D07 to D12 | 6 | None needed here |
| YD-13 Run contract | D10's T2 waits until K01 and K05 return the S2 run contract | 2.7, 6, 5.5-F17 | If the preview adapters are accepted as meeting S2, T2 may start after scope approval; 2.7's "Today" column changes |

**For the owner (audit repair, not a plan decision):** whether D10 should also teach the single offset inertia force, the two-mass model of a link and its correction couple, which standard texts on this subject usually include. They are excluded now (1.2) and the lesson says so; nothing in this file designs them.

YD-2, YD-5, YD-8, YD-9 and YD-10 are not used by D10. Proposals of this file that are not plan decisions and await faculty or the owner: the slow-turning limit as a valid input (2.2, 2.4.5); the mass-centre rule while K05 lacks a_P(u) (2.3); the inertia bound I ≤ m L²/4 and the other domain bounds (2.2); the conventionId `D10-forces-v1` (2.1); the sampling and grid policy (2.8); marking tolerances (3.6, FY-5); the force scales and playback rate (4); the assessment items and wording (3.5); the new cases P005, P006; the crank mass 0.15 kg in the preset (5.5-F8).

## Change log

**Revision 0.1-authoring:** starter. **Revision 0.2 (22 December 2026):** rewritten to the topic template against master revision 0.11, from the chapter plan draft 1.0 section 6.4, on the owner's direction of 22 December 2026 ("Documents only", Phase A). Replaced: sections 1 to 6 of the starter. Kept: the starter's scope (inverse dynamics of the four-bar consuming pose, velocity and acceleration; prerequisites M03, K01, K05; 2d-only; "rank/singularity and mass model") and its hand-check as fixture D10-F0, executed and correct. New: four objectives with mapping; signed derivation in the K01 frame; input, output, control and state tables; ownership and candidate edges; six-section design with three activities; six solved problems and eight assessment items with tolerances; export contract; 32 fixtures; the topic-local reference script `reference/d10_reference.py` and its output; findings 5.5-F1 to F23; working decisions (7).

**Revision 0.3 (24 December 2026):** reconciliation of Phase B, on the owner's instruction of 24 December 2026, "resume the task and finish fully" (not a scope review, source check or faculty approval). Requests searched in the other topic specifications and the chapter plans (5.5-F32). **Adopted (already met):** the shaking force of a linkage belongs to D10 (D07, D08, chapter plan; 5.5-F32). **Refused:** the slider-crank with a massive rod in this release (5.5-F33). **Corrected:** difficulty advanced (F24); the no-load sentence (F25); horizontal-plane conditions (F26); signs and conditions of observation sentences and the playback badge (F27); A001's speed label (F28); the plane toggle for P002 (F29); P103's slip feedback and the claim of 3.6 (F31). **Added:** slips for P003, P004 and P006 (F30); content block IDs in section 3; `--write`, `--check`, `--fixtures` and output sections 18 and 19 of the reference script. The model, its version, inputs, outputs, status codes and candidate API are unchanged.

**Audit repair of revision 0.3 (24 December 2026):** no model, input, output, status code or computed value changed. **Specification:** exclusions named for the single offset inertia force, the two-mass link model, its correction couple and the frame's turning effect (1.2, 2.4.8), with teaching them left to the owner (7); no duration shown in the Overview (3.1); "at 90°" added to preset statements (3.2); P003 given mass-centre velocities and hint wording (3.4); torques of P003 and P103 marked at 1 % and P103 torque feedback added (3.5, 3.6, 5.5-F31); `digits` defined as significant figures (3.6); steady-crank condition on the power balance and "same crank angle" in the take-away (3.7); the F5, F7 and F8 fixture splits declared (5.1). **Manuscript:** block markers in the colon form with `lo:` values LO1 to LO4; internal IDs, field keys and source lines moved into comments; figure text alternatives carry the figures' values and figure 3 shows the inertia couples; the prerequisite refresher added; two-rung hints; the statements true only at 90° say so. **Fixtures:** dimensionless values carry the unit "1".

**Screen repair (28 December 2026, after an audit of the screens):** no input, status code, computed value or fixture changed. The model gains outputs only (5.5-F41). The Overview, the guess rule of the Experiment, the worked examples, several feedback sentences and the plot tables changed as 5.5-F40 to F44 record.

**Estimated time (ruling of the coordinating session, 24 December 2026, one rule for the five engine topics):** the Overview carries the 1.1 estimate, an unmeasured planning figure `[New]`. The master shows only an approved duration in the title bar (U2) and says not to invent one, so the owner may still remove the line. Master L1 does ask the Introduction for an estimated effort, which supports the line.

**Screen repair (29 December 2026):** no model equation, input, status code, computed value, fixture or tolerance changed. Added to the screens: the solved cases in the Experiment, the pin forces at the three speeds, the 1° table, the values the model uses, the explored marks and Undo (5.5-F46); the order on a phone (F47); two faults found in other browsers (F48). The revision number is unchanged and nothing is approved.
