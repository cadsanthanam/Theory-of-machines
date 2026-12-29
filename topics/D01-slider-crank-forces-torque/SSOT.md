# D01 — Slider-crank forces and torque

Revision 0.3 | 24 December 2026, screens repaired 29 December 2026 | Status: **draft (Phase A of `docs/PARALLEL_AUTHORING.md`, reconciled in Phase B with the requests of the other D specifications; not reviewed, not approved; a draft, preview-only model was written from it on the owner's instruction of 24 December 2026, section 6)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) at baseline commit `8a9f556`; no chapter SSOT exists for this family, the chapter plan `chapters/CH06-dynamics/MASTER_PLAN.md` (draft 0.1, D01 to D06, non-normative) is the companion | Reviewer: pending

Sole topic SSOT for D01. It replaces the starter (revision 0.1-authoring). Master clauses are referred to by ID and not copied. Chapter plan rules (DR1 to DR12) and decisions (DD-1 to DD-12, FD-1 to FD-14) are proposals of a non-normative plan; this file applies them as working decisions (section 7), not as approved rules. Every number in this file is `[Derived]`: it was computed by `chapters/CH06-dynamics/reference/ch06_reference.py` (output cited as **ch:L*n***, line *n* of `ch06_reference_output.txt`) or by the topic-local script `reference/d01_reference.py` (output cited as **d01:L*n***, line *n* of `reference/d01_reference_output.txt`). The two scripts share no code; the second recomputes every chapter value it cites and prints "same" for 196 of 196 (d01:L1304). No lecture notes or textbooks were opened (source intake BLOCKED, 1.4). Tags: `[Memory]` a teaching statement recalled from general knowledge, needing faculty review; `[New]` wording or a choice made in this file; `[Derived]` computed; `[Repo]` taken from a repository file named beside it. Sentences in quotation marks are draft learner-facing wording `[New]` (plan DR11, master L2).

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | D01 Slider-crank forces and torque; family Dynamics and vibrations, engine-dynamics part (master A3). Chapter number and name wait on DD-1; no display number is used here |
| Prerequisites | M04 (slider-crank positions), K02 (piston velocity), K06 (piston acceleration, exact and short forms), as in the starter and plan 6.1 heading 4. They are **model** prerequisites: D01 consumes their outputs (2.3) and re-derives none of them. No other edge is proposed |
| Required prior skills (not edges) | Free-body diagrams of a body at rest; Newton's second law for a particle; the moment of a force about a point. The Overview carries a three-line refresher of these (plan 6.1) |
| Model ownership | D01 owns model `d01-slider-crank-forces` (equation sets E1 to E6 of plan 4.2; 2.7). Candidate consumers named in the specifications: D02 and D05 (torque and its work, E5), D04 (through D02's `'engine'` curve), D09 (the inertia force, E2; D09 adopted YD-2) and D10 (later, subject to YD-3); D03 reaches D01 only through D02 (2.7) |
| Duration | 50 minutes `[New]`: an unmeasured planning figure, shown on the Overview as "Time: about 50 minutes.", to be replaced by a measured figure from the five-student test (DD-12; 5.5-F31) |
| Difficulty | intermediate |
| Status in the syllabus | Catalogue N+P/R1 (`TOPICS.md`, as in the starter), provisional; the syllabus is not approved |
| Subsection IDs | Six canonical sections. Concepts blocks `c1` to `c8` (D01-C1 to D01-C8); Experiment activities D01-A001 to D01-A003; worked and practice problems D01-P001 to D01-P008; assessment items D01-P101 to D01-P108; figures D01-FIG1 to D01-FIG10; fixtures D01-F0 to D01-F28 |

### 1.2 Objectives

The four objectives are the plan's D01-O1 to D01-O4 (plan 6.1 heading 3), worded for the learner.

| ID | The learner can | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|---|
| O1 | Find the inertia force and the piston effort, with their signs, from the gas load, the reciprocating mass, the crank speed and the crank angle, for a horizontal or an upright engine | C1, C2, C3 | D01-A002, D01-A003 | P001 (worked), P002 (practice) | P101, P102 | F1, F3, F6, F8a, F8b, F10, F13, F14 |
| O2 | Split the piston effort into the rod force, the side thrust, the crank-pin effort and the radial force, and say which body each one acts on | C4, C5 | D01-A001 (the two parts of the rod's push at 0°, 90° and 180°; More: the force arrows), D01-A002 | P003 (worked), P004 (practice) | P103, P104 | F0, F1, F3, F10, F15, F16, F21 |
| O3 | Find the crank torque two ways (crank-pin effort × crank radius, and piston effort × piston travel per radian) and show that they agree; tell driving from resisting torque | C6, C7 | D01-A001, D01-A003 | P005 (worked), P006 (practice) | P105, P106 | F0, F1, F2, F4, F11, F17, F18, F22, F23, F24, F26 |
| O4 | Find the crank speed at which the piston effort reverses at a stated angle, and say why there is no such speed at some angles | C8 | D01-A002, D01-A003 | P007 (worked), P008 (practice) | P107, P108 | F5a to F5e, F12, F19, F20, F25 |

Excluded content, and why: the mass and inertia of the connecting rod (plan DR10 and FD-3 hand it to D10; D10's first release leaves it out, YD-3; finding 5.5-F14); piston and guide friction (FD-6); a crank that speeds up or slows down (α ≠ 0; K06-P2 owns that kinematics); an offset line of stroke (K02 and K06 fix e = 0); a gas load that changes inside a half turn (a pressure that follows the crank angle); a load that is steady on each half turn is accepted as a list (2.2, 2.4.11), but the four-stroke schedule that fills the list over 720° belongs to D05 (plan 6.4; 5.5-F23, F27); energy, fluctuation and flywheels (D02, D03); the shaking force on the frame and balancing (D09); clockwise rotation (DD-5); graphical constructions for the piston acceleration (K06 owns the acceleration; FD-1 may ask for one later).

### 1.3 Application, question, misconceptions, scaffolds, transfer

**Application `[New]`.** A small single-cylinder engine on a test bench, with its cylinder horizontal; we call it the engine rig (the engine of plan 7.1 `[Repo]`: crank 40 mm, rod 140 mm, reciprocating parts 0.8 kg, 100 rad/s, a steady gas load of 1200 N). A belt from the shaft drives a load; an engineer wants to know what turning push the shaft really gets.

**Driving question `[New]`.** "The gas pushes on the piston with the same force all the way along. Why is the turning push on the shaft so different from one crank position to another, and weaker early in the stroke when the engine runs fast?" (Reworded in the audit repair: the earlier wording printed the answer of the Overview guess, and "less push when the engine runs fast" holds only early in the stroke.)

**The one idea (plan 6.1, draft).** "The crank does not feel the gas force. It feels what is left after the piston has been speeded up or slowed down, and only the part of that force which acts across the crank turns the shaft."

**Misconceptions addressed `[Memory]`.** (a) "Torque is the gas force times the crank radius, so it is greatest when the force is greatest" (C6, A001, P105 slip). At the rig the gas load is 1200 N at every angle, yet the torque is 0 at both stops, 21.881 N·m at 30° and 51.816 N·m at 90° (ch:L17, L25, L41). (b) "The inertia force opposes the motion." It opposes the **acceleration**: +411.43 N (away from the shaft) at the extended stop, −228.57 N at the folded stop, zero where the piston is fastest (ch:L17, L65; C2, P102). (c) "The piston effort is the gas load" (true only at rest or where the acceleration is zero; A002). (d) "The rod force equals the piston effort" (only at the stops; C4). (e) "A steady push on the piston keeps the crank going": with the same load on both strokes the crank gains 96 J on the first half turn and gives back 96 J on the second (d01:L355, L357; C7, F22). (f) "The piston effort is largest at the folded stop": with this short rod (n = 3.5 < 4) it is largest at 154.84°, 1429.70 N against 1428.57 N at the stop (d01:L347, L348, L315; 5.5-F16; taught in C2).

**Scaffolds `[New]`.** The three-line refresher in the Overview; a prediction before A001 and A002 (unmarked); the torque arm introduced as "how far the piston moves for each radian the crank turns", a length the learner can see on the drawing; every force arrow labelled with the body it acts on (DR4); worked solutions in numbered steps with signs stated in words; the approximate (short) form always labelled "approximate" (DR3).

**Transfer.** D02 integrates this torque curve to energy; D09 uses the same inertia force −m_R a to find the shake of the frame; D10 adds the rod's own mass later (YD-3).

### 1.4 Source map and rights

**BLOCKED.** No lecture notes, textbook or faculty problem set was opened (plan X-3, FD-1). Every teaching statement tagged `[Memory]` needs faculty review; every number is newly authored and computed by the two scripts named in the header. Nothing is copied from a textbook. No figure exists yet; D01-FIG1 to D01-FIG10 are to be drawn in code from the model (4), with no third-party asset. When sources are supplied, each solved-problem type of 3.4 is matched to the notes problem by problem (FD-1), and any disagreement goes to 5.4.

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | Model `d01-slider-crank-forces`, version 0.1.0 (draft), owner D01. Convention `D-xy-ccw-v1` (plan section 3). Consumes M04, K02 and K06 (2.3). **Exact for this model**: every output is a closed-form function of the consumed kinematics and the inputs. The two-term ("short") forms are separate outputs labelled approximate (DR3) and are never shown as exact |
| Mechanism | In-line slider-crank: crank OA of radius r about the shaft O, rod AB of length l, piston pin B on the line of stroke through O, on the piston side of the shaft, x > 0 (M04 branch +1, offset e = 0) |
| Mass model | One reciprocating mass m_R at the piston pin (piston, rings, pin and whatever share of the rod faculty count with them, FD-3). The rod is massless (DR10). The crank is balanced and turns at a steady speed about a fixed point, so its own inertia does not enter |
| Assumptions | Rigid links; frictionless pins and guide (FD-6); steady crank speed ω ≥ 0 (α = 0); planar motion; the gas load is given (a constant over the turn, found from pressures at the angle asked, or steady on each half turn as a list of two or four values, 2.4.11); weight acts along the stroke for an upright engine (FD-4); for a horizontal engine the piston's weight across the stroke rests on the guide and is reported apart from the side thrust (2.4.5, 5.5-F5); g = 9.80665 m/s² (FD-4) |
| Convention `D-xy-ccw-v1` | Origin O at the shaft centre. +x along the line of stroke from the shaft toward the piston; +y at 90° counter-clockwise from +x. Crank angle θ counter-clockwise from +x: θ = 0 the **extended stop** (crank and rod in one line, piston farthest from the shaft), θ = 180° the **folded stop** (names: FD-2). Piston position x, velocity v and acceleration a positive away from the shaft. Gas load F_L and piston effort F_P positive **toward** the shaft. Inertia force F_I = −m_R a, positive away from the shaft. Rod force F_Q positive in compression. Side thrust F_N: force of the guide on the piston along +y. Crank-pin effort F_T: force of the rod on the crank pin along the counter-clockwise tangent. Radial force F_R: force of the rod on the crank pin along A→O (toward the shaft). Crank torque T: torque of the rod on the crank about O, counter-clockwise positive. Rod slant φ: angle of the rod below the line of stroke, sin φ = (r/l) sin θ |
| Mapping to the master frame (S1) | The D frame is K-xy-ccw-v1 of K02 and K06 with the same axes, origin and angle: the identity map, so every consumed value enters unchanged, and φ = −θ3 of M04 (plan 3). For a horizontal engine the master frame (+x right, +y up) is the D frame. For an upright engine of stroke direction β (β = +90° cylinder above the shaft, −90° below) the master coordinates are (X, Y) = (x cos β − y sin β, x sin β + y cos β), and the crank direction in the master frame is θ + β; the inverse is the same map with −β. Rotations keep the sense of turning, so T and θ stay counter-clockwise positive in both frames. Gravity (0, −g) in the master frame is (−g sin β, −g cos β) in the D frame: m_R g sin β toward the shaft along the stroke, m_R g cos β against +y across it. Only the renderer applies the map (master S1, U7) |
| Method | Closed form at each queried angle; the work between two angles in closed form (2.4.10); no time stepping, no numerical differentiation. Run-level extremes (greatest torque, longest torque arm, largest forces over a turn) by a grid of 3600 points then golden-section refinement, at most 200 iterations, once per run, cached (2.8) |
| Outputs | 2.5 |
| Status | Run status `valid` or `invalid-input` (master S2). Never `singular` or `event-limited` in the offered domain: with l > r the rod slant satisfies cos φ ≥ √(1 − (r/l)²) > 0. The reversal speed is a per-quantity Outcome that may be `infeasible` with a reason inside a `valid` run (DD-7, 2.6) |
| Verification | Independent reference `reference/d01_reference.py` (two routes per quantity, 5.2) and the chapter script (ch); model tests at rtol 1e-9 on the natural scale of each quantity with atol 1e-12 in its unit (plan 6.1 heading 8; master S4) |

### 2.2 Inputs of the model

All values SI inside the model (master S1). The model rejects missing, non-finite, unknown and out-of-domain values (master S2). Bounds marked `[New]` are proposals of this file, chosen to contain every case of the lesson with room to spare; they are test bounds, not physical limits. Key names are candidates (2.7).

| Key | Symbol | Meaning | SI unit | Allowed (model) | Default |
|---|---|---|---|---|---|
| `crankRadiusM` | r | Crank radius | m | 0.020 to 0.120 (M04 limits `[Repo]`, DD-4) | 0.040 |
| `rodLengthM` | l | Rod length, pin to pin | m | 0.040 to 0.300 (M04 `[Repo]`) and l > r | 0.140 |
| `reciprocatingMassKg` | m_R | Mass moving with the piston | kg | 0 to 50 `[New]` | 0.8 |
| `crankSpeedRadS` | ω | Steady crank speed, counter-clockwise | rad/s | 0 to 1000 (K02 bound `[Repo]`); 0 is valid (DD-3); clockwise refused (DD-5) | 100 |
| `strokeElevationDeg` | β | Direction of the line of stroke | degree (exact value) | one of 0 (horizontal), +90 (cylinder above the shaft), −90 (cylinder below) | 0 |
| `gasLoad` | F_L | One of: `{ kind: 'force', towardShaftN }` with \|F_L\| ≤ 10⁶ N `[New]`; `{ kind: 'single-acting', gaugePressurePa, boreM }`; `{ kind: 'double-acting', coverPressurePa, crankSidePressurePa, boreM, pistonRodM }` (pressures finite, gauge, \|p\| ≤ 50 MPa `[New]`; bore 0.01 to 0.5 m `[New]`; 0 ≤ piston rod < bore); `{ kind: 'per-half-turn', towardShaftN: number[] }` `[New]` (revision 0.3, 5.5-F23): two values (cycle 360°) or four (cycle 720°), each \|F\| ≤ 10⁶ N, value k applying from (k − 1)·180° to k·180° | N, Pa, m | as stated | `{ kind: 'force', towardShaftN: 1200 }` |
| query `crankAngleRad` | θ | Crank angle | rad | any finite value; reduced modulo the cycle span `cycleSpanRad` (2π; 4π for a four-value half-turn list); 0 and the span give the same state | — |

Cross-field constraints: l > r (`D01.rod-not-longer-than-crank`); piston rod smaller than the bore (`D01.piston-rod-not-smaller-than-bore`); a half-turn list of two or four values (`D01.half-turn-load-count`). No effective value is hidden: every input used by a shown number appears in More and in the export (master U5).

**Experiment controls** (plan 6.1 heading 6; Guided and Explore modes, working decision WD-1 in section 7):

| Control | Symbol | Unit shown | Range | Step | Preset | Mode |
|---|---|---|---|---|---|---|
| Crank angle (the cursor, not a parameter) | θ | degree | 0 to 360 | 1 | 60 | Guided |
| Crank speed | ω | rad/s, with rev/min beside it | 0 to 300 (typed entry to 1000) | 5 | 100 | Guided |
| Gas load toward the shaft | F_L | N | 0 to 3000; Explore −3000 to 3000 | 50 | 1200 | Guided |
| Reciprocating mass | m_R | kg | 0 to 5 | 0.1 | 0.8 | Explore |
| Crank radius | r | mm | 20 to 120 | 1 | 40 | Explore |
| Rod length | l | mm | r + 1 to 300 | 1 | 140 | Explore |
| Orientation | β | choice | horizontal, cylinder above, cylinder below | — | horizontal | Explore |
| Short-form overlay | — | switch | off, on ("approximate") | — | off | Explore |

The pressure forms of `gasLoad` are used by Solved problems and Assessment only; the Experiment offers the force form. The half-turn list is for consuming models (D02, D04, D05) and is not a control of this lesson (5.5-F23).

### 2.3 What is consumed, and from whom

D01 re-derives none of these. The reference script recomputes them by its own routes only to check the numbers (5.2).

| From | What D01 takes | API today `[Repo]` | Gap and handling |
|---|---|---|---|
| M04 | Piston position x and rod angle θ3 (φ = −θ3) at θ, in-line case e = 0, branch +1 | `queryAt(input, q)`; SI | None for positions |
| K02 | Piston velocity v, hence the travel per radian x′ = dx/dθ = v/ω | `velocitiesAt(rMm, lMm, theta, omega)`, `vB[0]`; inputs in mm through `rigInput(rMm, lMm)`; run contract `sliderCrankVelocityRun` in preview (K02 SSOT section 6, 22 December 2026) | K02 refuses ω = 0 as `invalid-input`; D01 treats rest as valid (DD-3). Until K02 exports the speed-free ratio x′ in SI (DD-3, X-1), D01 queries K02 at ω = 1 rad/s and scales: v = ω x′. The mm arguments are converted at D01's boundary (5.5-F7, F8) |
| K06 | Piston acceleration a, hence x″ = d²x/dθ² = a/ω² (steady crank); the short-form acceleration (approximate) | `accelerationsAt(rMm, lMm, theta, omega)`, `aB[0]`; the short formula; run contract `sliderCrankAccelerationRun` in preview (K06 SSOT section 6) | As K02: query at ω = 1 rad/s and scale a = ω² x″; the short form likewise (DD-3, X-1) |

### 2.4 Derivation `[Memory]` (signed, SI)

**2.4.1 Kinematics (consumed, recalled for reading only).** With n = l/r: x = r cos θ + √(l² − r² sin² θ); x′ = −r sin(θ + φ)/cos φ; x″ = −r [cos θ + (n² cos 2θ + sin⁴ θ)/(n² − sin² θ)^{3/2}] (K02 and K06 own these). v = ω x′ and a = ω² x″ for a steady crank. At the stops x″ is −r(1 + 1/n) and +r(1 − 1/n), so a = −514.2857 and +285.7143 m/s² at the rig (d01:L603, L604). x″ = 0 at 75.1356° and 284.8644°, where the piston is fastest (d01:L553).

**2.4.2 Gas load (E1).** Single-acting: F_L = p A with A = π D²/4. Double-acting: F_L = p_cover A_cover − p_crank (A_cover − π d²/4), where d is the piston rod, which takes area from the crank side only. Positive toward the shaft.

**2.4.3 Weight.** Along the stroke W = m_R g sin β toward the shaft (positive for the cylinder above the shaft); across the stroke m_R g cos β, carried by the guide.

**2.4.4 Inertia force and piston effort (E2).** F_I = −m_R a (positive away from the shaft). The piston effort, the force the piston passes to the rod along the stroke, is F_P = F_L + W − F_I = F_L + W + m_R ω² x″.

**2.4.5 Piston equilibrium (E3).** The rod is a two-force member (massless): it pushes on the piston along A→B with F_Q (compression positive). Along x: F_Q cos φ = F_P, so F_Q = F_P / cos φ. Across: the guide pushes the piston with F_N = F_P tan φ along +y, and, for a horizontal engine, also carries the weight: guide force = F_P tan φ + m_R g cos β. This file reports the first as the side thrust (plan F_N, `wallForceOnPistonYN`) and the sum as a separate output (WD-3, 5.5-F5): at the rig 7.8453 N more (d01:L637 to L641).

**2.4.6 Crank pin (E4).** The rod pushes the crank pin along B→A with F_Q. Its part along the counter-clockwise tangent is F_T = F_Q sin(θ + φ); its part toward the shaft is F_R = F_Q cos(θ + φ). The crank torque is T = F_T r (E5).

**2.4.7 Torque by virtual work (E5).** The power the piston effort delivers to the crank is −F_P v (F_P toward the shaft, v away from it), so T ω = −F_P v and **T = −F_P x′** at any speed, including rest. The two routes are the same quantity because −x′ = r sin(θ + φ)/cos φ (use r sin θ = l sin φ), so F_T r = (F_P / cos φ) r sin(θ + φ) = −F_P x′. The length −x′ is the **torque arm**: it is the length OM, where M is the point in which the line of the rod meets the line through O at right angles to the stroke (OM = x tan φ). At the rig it is 40 mm at 90° and longest, 41.6098 mm = 1.04024 r, at 75.1356° (d01:L333 to L335). At either stop x′ = 0 and φ = 0, so T = 0 whatever F_P is.

**2.4.8 Short forms (E5, approximate).** Expanding in 1/n: x′ ≈ −r (sin θ + sin 2θ/(2n)), a ≈ −r ω² (cos θ + cos 2θ/n) (K06 owns the latter). The short piston effort uses the short a; the short torque is T ≈ F_P,short · r (sin θ + sin 2θ/(2n)). Largest errors over a turn: acceleration 3.6436 %, 1.2428 % and 0.4124 % of r ω² for n = 2.5, 3.5 and 5 (d01:L381, L385, L389); rig torque at most 0.2495 N·m, 0.481 % of the greatest torque, at 75.54° (d01:L392, L393).

**2.4.9 Reversal speed (E6).** F_P(ω) = (F_L + W) + m_R x″ ω², with F_L the load that applies at θ. It is zero at ω_rev = √(−(F_L + W)/(m_R x″)), which exists only when m_R > 0 and (F_L + W) and x″ have opposite signs. Below ω_rev the effort keeps the sign of F_L + W; above, it changes sign. At k·ω_rev the effort is (F_L + W)(1 − k²): 0.19 (F_L + W) at 0.9 and −0.21 (F_L + W) at 1.1, which is why the rig gives +228.00 N and −252.00 N at both 0° and 60° (d01:L534, L549). For the rig (F_L + W > 0) there is no reversal speed from 75.1356° to 284.8644°, where the piston's acceleration is away from the shaft and its inertia force adds to the gas load; the lowest reversal speed in the turn is at the extended stop, 170.7825 rad/s (d01:L552, L553).

**2.4.10 Work between two angles (E5; offered from revision 0.3, 5.5-F24).** ∫ T dθ from θa to θb = F_L (x(θa) − x(θb)) + W (x(θa) − x(θb)) − [½ m_R v²] from θa to θb for a load that is the same throughout; for a half-turn list the first two terms are summed piece by piece between the stops that lie in [θa, θb], each piece with its own F_L,k. Angles are not reduced (θb − θa may exceed a cycle); θb < θa gives the negative. At the rig: 0° to 60° +22.904290 J, 60° to 240° +50.830886 J, 240° to 60° −50.830886 J, 0° to 720° 0 (d01:L1423 to L1429). A load that stays the same on both strokes does no net work over a turn, and the inertia part returns to zero at each stop: at the rig, +96 J on 0° to 180° (= F_L · 2r), −96 J on 180° to 360°, 0 over the turn, so the **mean torque is zero** (d01:L355 to L360). The inertia part alone from the extended stop is −½ m_R v²: −6.319791 J to 60°, −6.925442 J to 75° (d01:L624, L626; ch:L147, L149).

**2.4.11 Gas load per half turn (E1 input; revision 0.3, 5.5-F23).** The list [F_1, …, F_k], k = 2 or 4, gives F_L = F_j on half turn j, from (j − 1)π to jπ after θ is reduced modulo kπ; at a stop the half turn that begins there applies. The load steps only at a stop, where the torque arm is zero, so the torque stays continuous (it has a corner there); the piston effort, rod force and side thrust step. D01 does not build the list: D05 builds the four-stroke list (D05 5.5-F2), D02 passes [F, −F] for a load that drives on both strokes (D02 5.5-F2). With [+1200, −1200] N at the rig both half turns drive: +96 J each, 192 J = 4 r F per turn, mean torque 30.557749 N·m; at 60° T = 43.152737 N·m as with the constant load, at 240° +29.366822 N·m, at 180° F_L −1200 N and T 0 (d01:L1379 to L1402). With D05's four loads [−375, +2750, +13125, +625] N, no reciprocating mass, over 720°: half-turn works −30, −220, +1050, −50 J, net 750 J, mean 59.683104 N·m, greatest 546.128144 N·m at 435.1356°; 780° gives the state at 60° (d01:L1403 to L1420).

### 2.5 Equations and outputs

Per query (θ), all SI, every value exact unless marked approximate. Candidate keys follow the plan's fixture keys (`chapters/CH06-dynamics/reference/fixtures.json` `[Repo]`).

| Output | Key | Equation | Unit | Sign |
|---|---|---|---|---|
| Piston position, velocity, acceleration (echoed from the owners) | `pistonPositionM`, `pistonVelocityMS`, `pistonAccelerationMS2` | 2.4.1 | m, m/s, m/s² | away from the shaft + |
| Rod slant | `rodSlantRad` | sin φ = (r/l) sin θ | rad | below the stroke line + |
| Torque arm | `torqueArmM` | −x′ | m | + where the piston moves toward the shaft |
| Gas load | `gasLoadTowardShaftN` | 2.4.2, or the half turn's value (2.4.11) | N | toward the shaft + |
| Weight along, across | `weightTowardShaftN`, `weightAcrossStrokeN` | 2.4.3 | N | toward the shaft +; against +y + |
| Inertia force | `inertiaForceAwayFromShaftN` | F_I = −m_R a | N | away + |
| Piston effort | `pistonEffortTowardShaftN` | F_P = F_L + W − F_I | N | toward + |
| Rod force | `rodForceCompressionN` | F_P / cos φ | N | compression + |
| Side thrust | `wallForceOnPistonYN` | F_P tan φ | N | guide on piston, +y |
| Guide force with the weight | `guideForceOnPistonYN` `[New]` | F_P tan φ + m_R g cos β | N | +y |
| Crank-pin effort | `crankPinEffortN` | F_Q sin(θ + φ) | N | counter-clockwise tangent + |
| Radial force | `crankRadialForceTowardShaftN` | F_Q cos(θ + φ) | N | toward the shaft + |
| Crank torque | `crankTorqueNm` | F_T r = −F_P x′ | N·m | counter-clockwise + |
| Short forms (approximate) | `approxTwoHarmonic { pistonAccelerationMS2, pistonEffortTowardShaftN, crankTorqueNm }` | 2.4.8 | | as above |
| Reversal speed | `reversalSpeedRadS` | 2.4.9 | rad/s | Outcome: value, or Failure `infeasible` with a reason (2.6) |

Per run: stroke 2r; `cycleSpanRad` (2π, or 4π for a four-value half-turn list); the longest torque arm and its angle; the torque curve over the cycle (0° to 360°, or 0° to 720°, 2.8) with its greatest and most negative values and their angles; the largest piston effort, rod force and side thrust over the turn and their angles; the work on each half turn and over the cycle, and the mean torque (work over the cycle divided by the cycle span); the lowest reversal speed in the turn and the angles between which there is none. At the rig: greatest torque 51.8624 N·m at 88.0079°, most negative −51.8624 N·m at 271.9921° (mirror image, no weight), largest effort 1429.697 N at 154.8399°, largest rod force 1455.303 N at 129.7391°, largest side thrust 394.348 N at 99.6629° (d01:L338 to L352). Each of these occurs twice, at mirror angles: the largest effort also at 205.16°, the largest rod force also at 230.26°, the side thrust −394.348 N at 260.34° (d01:L1681 to L1683); the run output keeps the first of equals.

On request (revision 0.3): the work of the crank torque between any two angles, `workBetweenJ(θa, θb)` (2.4.10, 5.5-F24); the inertia force alone at θ from r, l, m_R and ω, with no gas load or stroke direction (`inertiaForceAwayFromShaftN`, 5.5-F28): 324.759526 N at the rig at 30°, the same as the full query (d01:L1432).

### 2.6 Invalid, singular and event states (exact sentences, draft `[New]`)

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| Normal | inputs in domain | `valid` | — |
| Rod not longer than crank | l ≤ r, and within 1 nm of it (5.5-F35) | `invalid-input`, `D01.rod-not-longer-than-crank` (F7a, F7b) | "The rod must be longer than the crank, or the crank cannot turn all the way round." The last valid result stays on screen, marked as the previous one (master S3) |
| Crank outside its range | r outside 20 to 120 mm | `invalid-input`, `D01.crank-out-of-range` (F7c) | "Choose a crank from 20 to 120 mm." |
| Rod outside its range | l outside 40 to 300 mm | `invalid-input`, `D01.rod-out-of-range` `[New]` (F7g; 5.5-F6) | "Choose a rod from 40 to 300 mm, longer than the crank." |
| Speed outside its range, or clockwise | ω < 0 or ω > 1000 rad/s; reachable only by typed entry | `invalid-input`, `D01.speed-out-of-range` (F7d, F7e) | "Choose a speed from 0 to 1000 rad/s, turning counter-clockwise." |
| Stroke direction not offered | β not 0, +90 or −90 | `invalid-input`, `D01.stroke-direction-unknown` `[New]` (F7f) | "Choose horizontal, cylinder above or cylinder below." |
| Mass outside its range | m_R < 0 or > 50 kg | `invalid-input`, `D01.mass-out-of-range` `[New]` (F7h) | "Choose a mass from 0 to 50 kg." |
| Gas load outside its range | \|F_L\| > 10⁶ N, in the force form or any value of a half-turn list | `invalid-input`, `D01.gas-load-out-of-range` `[New]` (F7j, F7l; 5.5-F29) | "Choose a gas load of at most 1 000 000 N either way." |
| Half-turn list of the wrong length | not 2 or 4 values | `invalid-input`, `D01.half-turn-load-count` `[New]` (F7k; 5.5-F23) | "Give one load for each half turn: two for one turn, four for two turns." |
| Bore outside its range | bore outside 0.01 to 0.5 m | `invalid-input`, `D01.bore-out-of-range` `[New]` (F7m; 5.5-F29) | "Choose a bore from 10 to 500 mm." |
| Pressure outside its range | \|p\| > 50 MPa or not a number | `invalid-input`, `D01.pressure-out-of-range` `[New]` (F7n; 5.5-F29) | "Choose a pressure of at most 50 MPa." |
| Piston rod not smaller than the bore | d ≥ D | `invalid-input`, `D01.piston-rod-not-smaller-than-bore` `[New]` (F7i) | "The piston rod must be thinner than the cylinder bore." |
| Missing, non-number or non-finite entry (crank angle and work limits included) | — | `invalid-input`, `D01.value-missing` `[New]` (master S2; 5.5-F34) | "Enter a number." |
| Entry the model does not take | — | `invalid-input`, `D01.unknown-field` `[New]` (5.5-F34) | "This input is not one the model takes." |
| Gas load of no known kind | — | `invalid-input`, `D01.gas-load-kind-unknown` `[New]` (5.5-F34) | "Choose how the gas load is given." |
| Negative piston rod | d < 0 | `invalid-input`, `D01.piston-rod-out-of-range` `[New]` (5.5-F34) | "The piston rod diameter cannot be negative." |
| Crank at rest | ω = 0 | `valid`, diagnostic `D01.static-case` (F6; DD-3) | "The crank is at rest. Nothing is being speeded up, so the piston effort equals the gas load." |
| Either stop | θ = 0° or 180° | `valid` (F8a, F8b) | "The rod lies along the crank. However large the force, it cannot turn the shaft here." |
| Piston effort exactly zero | ω = ω_rev | `valid`; every force and the torque are zero | "At this speed the gas load is just enough to speed up or slow down the piston. Nothing is left for the crank." |
| Piston effort negative | F_P < 0 | `valid`; rod force negative (the rod is pulled), side thrust and torque change sign | "The rod is now being pulled: the shaft is dragging the piston along." |
| No reciprocating mass | m_R = 0 | `valid` | "With no mass to speed up, the piston effort equals the gas load at every speed." |
| Reversal speed: inertia helps the load | (F_L + W) x″ > 0 (F5e, 120°) | quantity `infeasible` (DD-7) | "Not defined: at this angle the piston's inertia pushes the same way as the gas load, so no speed makes the piston effort zero." |
| Reversal speed: piston not accelerating | x″ = 0 (75.1356° at the rig) | quantity `infeasible` | "Not defined: the piston is not speeding up or slowing down here, so speed does not change the piston effort." |
| Reversal speed: no mass, or no load | m_R = 0, or F_L + W = 0 | quantity `infeasible` | "Not defined: there is no piston mass to change the effort." / "Not defined: there is no gas load or weight to reverse." |
| Reversal speed above the model's range | ω_rev > 1000 rad/s (75° at the rig: 3519.66 rad/s, d01:L554) | value given, diagnostic `D01.reversal-above-speed-range` `[New]` (F25; 5.5-F15) | "This speed is higher than the model allows, so the Experiment cannot reach it." |
| Rod at right angles to the stroke | cos φ = 0 | cannot occur when l > r | — |

### 2.7 What D01 owns, and who may consume it (candidate, not frozen)

D01 owns exactly the six equation sets of plan 4.2 and nothing else. The API names are candidates; no API is frozen here.

| Set | Content | Candidate consumers (plans) | Today |
|---|---|---|---|
| E1 | Gas load from pressures and areas, single- and double-acting; from revision 0.3 the per-half-turn list as an input form (2.4.11) | None for the pressure forms (D05 5.5-F17 derives its loads from stroke works); the list: D05 (four values, 720°), D02 (two values for its F5) | D04 E-b and D05 WD-8 wait on the list; offered here, not built |
| E2 | Inertia force F_I = −m_R a and piston effort F_P | D02 (`'engine'` torque curve), D05, D09 (the inertia force alone, at any speed including rest; D09 adopted YD-2, D09 5.5-F14, F16; 5.5-F28), D10 (later, YD-3) | No consumer is built |
| E3 | Rod force F_Q, side thrust F_N (and the guide force, WD-3) | D10 (later) | — |
| E4 | Crank-pin effort F_T, radial force F_R | D10 (later) | — |
| E5 | Crank torque, exact and short form; the torque curve over the cycle; from revision 0.3 the work between two angles (2.4.10) | D02 (`'engine'` kind and its energy, D02 5.5-F3), D04 (through D02, its E-a), D05 (steady-load shape); D03 only through D02 | — |
| E6 | Reversal speed | none | — |

**Not owned by D01:** x, v, a, φ and the short-form acceleration (M04, K02, K06); the stroke schedule of an engine cycle and the 720° cycle (D05); energy, fluctuation, flywheel size (D02, D03); shaking forces and balancing (D09, which per its plan must consume E2 and not restate it, HY-04); the rod's own inertia (D10, DR10). Where a reversal speed is `infeasible` the quantity's `reason` is one of "no reciprocating mass", "no gas load or weight", "the piston is not accelerating at this angle" or "inertia acts with the load at this angle" (5.5-F36); the learner sentences are those of 2.6. In the run outputs "largest" and "longest" mean largest by size, the sign kept, first of equals in angle order, and the angles without a reversal speed are a list of intervals (5.5-F37).

**Built in the draft model (`model.ts`, runtime wave 1):** `validateD01Params`, `d01ForcesAt`, `d01Run`, `d01WorkBetween`, `d01InertiaForceAt`, `d01PistonAreasM2`; the types `D01Params`, `D01MechanismParams`, `GasLoad`, `StrokeElevationDeg`, `D01Forces`, `D01ShortForms`, `D01RunData`, `D01TorqueCurve`; the limits, `STANDARD_GRAVITY_M_S2`, `CONVENTION_ID`, `MODEL_ID`, `MODEL_VERSION`, `REVERSAL_REASONS`, `REVERSAL_SENTENCES`. Preview only; no API is frozen.

Candidate API sketch (plan 6.1 heading 8, changed in revision 0.3; not frozen): `d01ForcesAt(params, θ)` returning the 2.5 row set as an Outcome; `d01Run(params)` returning the run outputs of 2.5 and a torque curve of kind `'engine'` over `cycleSpanRad` (2π, or 4π for a four-value half-turn list); `d01WorkBetween(params, θa, θb)` returning the work in J as an Outcome (2.4.10, 5.5-F24); `d01InertiaForceAt({ crankRadiusM, rodLengthM, reciprocatingMassKg, crankSpeedRadS }, θ)` returning F_I as an Outcome, with no gas load or stroke direction (5.5-F28). `params.gasLoad` takes the four kinds of 2.2; the plan's `'constant'`, `'pressures'` and `'schedule'` kinds are replaced by them (5.5-F25). Every consumer imports through that API only, once the K run contract settles (DD-8).

### 2.8 Sampling, cursor and query policy

The query coordinate is θ; every shown value is an exact closed-form query at the cursor. The torque curve and the force curves are sampled at 1° over the cycle span: 0° to 360° (361 samples, the two ends identical), or 0° to 720° for a four-value half-turn list (721 samples); the export uses the same samples (4.1). Run extremes: grid of 3600 then golden-section refinement (≤ 200 iterations); the reference shows that a grid of 36000 changes the greatest torque by less than 1.4e-16 relative and its angle by 1.2e-8 rad (d01:L1327, L1313). Play turns the crank once in 6 s on screen `[New]`, with the badge "Slowed"; section change, hidden tab or unmount pauses (master U4); reduced motion: no transitions, the learner moves the cursor.

## 3. Teaching content and experiment design

### 3.1 Overview (route `intro`)

Content blocks (`draft/content.md`): `D01-overview`, `D01-scope`, `D01-symbols`.

The test-bench engine (1.3), the driving question and the one idea. A three-line refresher `[Memory]`: "A free-body diagram shows every force on one body. Newton's second law: the forces on a body add up to its mass times its acceleration. A force turns a body about a point by the force times its distance from the point, measured at right angles." Links: M04 (where the piston is), K02 (how fast it moves), K06 (how fast that speed changes), named for the learner by their catalogue titles, without the IDs. Then the line "Time: about 50 minutes." (1.1, an unmeasured planning figure `[New]`) and, under "By the end you can:", the four objectives in plain words. The guess about the torque at the extended stop comes last and its answer is not printed.

### 3.2 Concepts (route `concepts`), in dependency order

Content blocks: `D01-C1` to `D01-C8`, one per row below; figure briefs in `D01-figures`.

| Block | Idea | Figure | Numbers |
|---|---|---|---|
| C1 | The forces on the piston along the stroke: the gas load, the weight (upright engines), and the inertia force; what is left is the piston effort F_P = F_L + W − F_I | FIG1 piston free body | Rig at 30°: 1200 − 324.8 = 875.2 N (d01:L119, L120) |
| C2 | The inertia force is minus mass times acceleration: it points against the **acceleration**, not the motion. At the extended stop it pulls the piston away from the shaft (+411.4 N), at the folded stop toward it (−228.6 N), and it is zero where the piston is fastest. The concept states the exact acceleration a = −r ω² [cos θ + (n² cos 2θ + sin⁴ θ)/(n² − sin² θ)^(3/2)] and the short form a ≈ −r ω² (cos θ + cos 2θ/n), labelled approximate; an item that needs one says which | FIG4 inertia force against crank angle | d01:L80, L314; 75.14° (d01:L333); −229.7 N near 155° and 205°, piston effort 1430 N there (d01:L347, L1680) |
| C3 | Upright engines: the weight adds m_R g along the stroke when the cylinder is above the shaft and takes it away when below. For a horizontal engine the weight presses on the guide instead | — | 7.845 N for 0.8 kg (d01:L641) |
| C4 | The rod is a two-force member: it pushes along its own length. The guide supplies the side thrust so the piston stays on its line: F_Q = F_P / cos φ, F_N = F_P tan φ | FIG2 piston with rod and guide arrows | 30°: 884.3 N, 126.3 N (d01:L121, L122) |
| C5 | At the crank pin the rod's push splits into a part across the crank (the crank-pin effort F_T, which turns the shaft) and a part along the crank (the radial force F_R, which only loads the bearing). Every arrow is labelled with the body it acts on (DR4) | FIG3 crank with F_T and F_R | 30°: 547.0 N, 694.8 N (d01:L124, L125) |
| C6 | Torque two ways: T = F_T r, and T = F_P × torque arm, where the torque arm is how far the piston moves for one radian of crank, r sin(θ + φ)/cos φ, the length OM on the drawing. They always agree. Both stops: no torque | FIG5 torque arm against crank angle | 30°: 21.88 N·m both ways (d01:L126; ch:L25) |
| C7 | The torque over a turn: with the gas load the same on both strokes the torque drives on the first half turn (piston moving toward the shaft) and resists on the second, so the net work over a turn is zero. If the load turns round with the piston (pushing toward the shaft on the first half turn and away on the second), both halves drive. The short form, T ≈ F_P,short · r (sin θ + sin 2θ/(2n)) with the short-form piston effort, is labelled approximate and is close for long rods | FIG6 torque curve over a turn | +96 J, −96 J, 0 (d01:L355 to L359); both halves driving: 192 J per turn (d01:L1398); short form within 0.2495 N·m (d01:L392) |
| C8 | The reversal speed: the piston's inertia grows with the square of the speed; where it pulls against the gas load, it cancels it at ω_rev. Where the piston accelerates away from the shaft, inertia adds to the load and nothing reverses | — | 170.8 rad/s at the extended stop (d01:L533); none at 120° (d01:L550) |

### 3.3 Experiment (route `experiment`)

Content blocks: `D01-A001`, `D01-A002`, `D01-A003`.

Diagram first: the engine to scale with force arrows labelled by the body they act on (DR4); four readouts (piston effort, rod force, side thrust, crank torque); below, the torque over one turn with the cursor on it and a faint second line for "gas load alone" (ω = 0). Initial state: paused, preset, θ = 60°: piston effort +1085.64 N, rod force +1120.49 N, side thrust 277.25 N, torque +43.153 N·m (d01:L159 to L165; ch:L33). Three activities (DR7), each with an unmarked prediction first (master L1; no grade on a prediction).

| ID | Activity | Mode | Instruction | Prediction (unmarked) | Handle and action | Observation sentence | More |
|---|---|---|---|---|---|---|---|
| D01-A001 | Where the torque comes from | Guided | "Stop the crank, keep the gas load on, and turn the crank by hand from one end to the other." | "At which crank angle will the same push give the most torque: 45°, about 75°, 90° or 135°?" | Speed set to 0; the crank-angle cursor | "The torque is zero at both ends. It is largest near 75°, 49.93 N·m, not at 90°: near 75° the piston moves farthest for each bit the crank turns, 0.04161 m per radian, a little more than the crank. At the two ends the crank-pin effort is zero, and the whole push of the rod goes along the crank. At 90° the crank-pin effort is 1200 N, and 357.8 N of the rod's push points outward along the crank." (d01:L341, L342, L334, L1684 to L1686) | The torque arm curve; T = F_T r and T = F_P × arm side by side |
| D01-A002 | What the piston's mass takes away | Guided | "Set the speed to 0, then raise it in steps to 200 rad/s, and watch the push at the extended end. Then move the speed freely until the piston effort reads zero." | "The crank now turns fast. At the extended end, will the push on the crank pin be more than, equal to or less than the gas load?" Then: "Find the speed at which the rod stops pushing." | Speed steps 0, 50, 100, 150, 200 rad/s; then free speed | "At the extended end the piston effort falls from 1200 N to 1097 N, 788.6 N, 274.3 N and then −445.7 N at 200 rad/s: the rod is pulled. It reverses at 170.8 rad/s (1631 rev/min). Near 75° the torque stays 49.93 N·m at every speed, because the piston is not speeding up or slowing down there." (d01:L365 to L369, L533) | The inertia force arrow; the 0.9 and 1.1 check (+228.0 N, −252.0 N, d01:L534) |
| D01-A003 | Stand the engine upright, and try the short form | Explore | "Turn the engine upright, then switch on the approximate curve." | "With the cylinder above the shaft, will the reversal speed be higher or lower?" | Orientation choice; short-form overlay | "With the cylinder above the shaft the reversal speed rises to 171.3 rad/s; below, it falls to 170.2 rad/s. The approximate torque is never more than 0.25 N·m from the exact one here." (d01:L538, L543, L392) | Upright drawing turned by β (2.1); the error curve |

Task contract (each activity): starts from its own valid paused preset; one handle changes one variable; the observation sentence appears after the first action and reads from the model (no number is typed into the text); Reset this restores the activity's start; the learner may save a written observation with the run (E1). Explore exposes every control of 2.2.

### 3.4 Solved problems (route `solve`)

Content blocks: `D01-P001` to `D01-P008` (kinds `worked` and `practice`, as in the table).

One worked and one practice case per objective (master L1). Practice cases use new numbers. Hints on request in practice, one at a time (master L2). Expected answers are the exact forms unless the item asks for the short form (FD-5); P001, P002, P006, P007 and P008 say "Use the exact acceleration." in the problem. Answers and prose show four significant figures (a fifth is carried in an intermediate where a step would otherwise not reproduce); fixtures keep full precision. Each worked example has a figure (D01-FIG7 to D01-FIG10; 5.5-F33).

| ID | Kind | Objective | Case | Fixture |
|---|---|---|---|---|
| D01-P001 | worked | O1 | Upright engine, pressure given (plan type 2) | F3 |
| D01-P002 | practice | O1 | Horizontal engine, pressure given, 135° | F10 |
| D01-P003 | worked | O2 | P001 continued: the four forces | F3 |
| D01-P004 | practice | O2 | P002 continued | F10 |
| D01-P005 | worked | O3 | Double-acting cylinder with a piston rod (plan type 3) | F4 |
| D01-P006 | practice | O3 | Cylinder below the shaft, on the return stroke | F11 |
| D01-P007 | worked | O4 | Reversal speed at the extended stop (plan type 4) | F5a, F5e |
| D01-P008 | practice | O4 | Reversal speed at 20°, then the effort above it | F12 |

The plan's type 1 (horizontal engine at one angle) is the Experiment preset at 30° and appears as the C1 to C6 example instead of a solved problem.

**D01-P001 (worked, O1).** An upright single-cylinder engine has its cylinder above the shaft. Crank 60 mm, rod 240 mm, reciprocating parts 1.5 kg, 900 rev/min, crank at 40° from the extended stop (top dead centre here), gas at 0.70 MPa (gauge) on a 90 mm bore. Find the inertia force and the piston effort.
1. Crank speed ω = 900 × 2π/60 = 94.25 rad/s (d01:L400).
2. Piston area A = π (0.090)²/4 = 0.0063617 m²; gas load F_L = 0.70 × 10⁶ × A = 4453 N toward the shaft (d01:L401, L423).
3. Weight along the stroke: the cylinder is above, so the weight pushes toward the shaft: W = 1.5 × 9.80665 = 14.71 N (d01:L424).
4. Acceleration of the piston, exact, at n = 4: a = −433.8 m/s², i.e. toward the shaft (d01:L421).
5. Inertia force F_I = −m_R a = +650.7 N: away from the shaft, against the gas load (d01:L426).
6. Piston effort F_P = 4453 + 14.71 − 650.7 = 3817 N toward the shaft (d01:L427; ch:L100, L101).
Answer: F_I = 650.7 N away from the shaft; F_P = 3817 N toward the shaft. The piston effort is held to rtol 0.002, so that leaving out the weight (3802 N) is marked wrong.

**D01-P002 (practice, O1).** A horizontal engine: crank 45 mm, rod 180 mm, reciprocating parts 1.1 kg, 1500 rev/min, crank at 135°, gas at 0.40 MPa (gauge) on an 80 mm bore. Find the inertia force and the piston effort. Answers: ω = 157.08 rad/s; F_L = 2010.6 N; a = +780.57 m/s² (away from the shaft); F_I = −858.6 N (toward the shaft, helping the gas load); F_P = 2869 N (d01:L685, L687, L666, L671, L672). Hints: (1) "Past about 77° the piston is slowing down as it nears the folded end. Which way is its acceleration?" (2) "The acceleration points away from the shaft, so the inertia force points toward it." (3) "Here the inertia force adds to the gas load."

**D01-P003 (worked, O2).** The engine of P001 (crank 60 mm, rod 240 mm, crank at 40°, piston effort 3817.2 N): find the rod force, the side thrust, the crank-pin effort and the radial force, and say which body each acts on. The data are restated, not referred to.
1. Rod slant: sin φ = (60/240) sin 40° = 0.16070, φ = 9.247° (d01:L1359, L422).
2. Rod force F_Q = F_P / cos φ = 3817.2 / 0.98700 = 3867.5 N (cos φ: d01:L1360), compression: the rod pushes on the piston and on the crank pin (d01:L428).
3. Side thrust F_N = F_P tan φ = 621.5 N: the cylinder wall pushes on the piston, at right angles to the stroke, toward the side the crank pin is on (d01:L429).
4. At the crank pin, θ + φ = 49.247° (d01:L1361): crank-pin effort F_T = 3867.5 sin 49.247° = 2930 N across the crank; radial force F_R = 3867.5 cos 49.247° = 2525 N along the crank toward the shaft. Both act on the crank pin (d01:L431, L432; ch:L101).
Answer: 3867 N (rod, compression); 621.5 N (wall on piston); 2930 N and 2525 N (rod on crank pin).

**D01-P004 (practice, O2).** The engine of P002 (crank 45 mm, rod 180 mm, crank at 135°, piston effort 2869 N), data restated. Answers: φ = 10.182°; F_Q = 2915 N (compression); F_N = 515.3 N (wall on piston); F_T = 1664 N; F_R = −2393 N, that is 2393 N along the crank **away from** the shaft, because θ + φ is more than 90° (d01:L667, L673, L674, L676, L677). Hints: (1) "Find the rod slant φ from sin φ = (r / l) sin θ." (2) "The rod force and the side thrust come from F_P and φ only." (3) "Check the sign of cos(θ + φ) before you name the direction of the radial force."

**D01-P005 (worked, O3).** A horizontal double-acting engine: crank 100 mm, rod 300 mm, bore 150 mm, piston rod 30 mm, 0.50 MPa (gauge) on the head side (away from the crank; the cover side of 2.2) and 0.10 MPa on the crank side, reciprocating parts 12 kg, 240 rev/min, crank at 60°. Find the crank torque two ways, and by the short form. The double-acting gas load is shown here for reference; no practice or assessment item uses it (5.5-F33).
1. Head-side area π (0.150)²/4 = 0.017671 m²; crank-side area, less the piston rod, π (0.150² − 0.030²)/4 = 0.016965 m² (d01:L484, L485, L1362; ch:L111).
2. Gas load F_L = 0.50 × 10⁶ × 0.017671 − 0.10 × 10⁶ × 0.016965 = 7139 N toward the shaft (d01:L486).
3. ω = 25.13 rad/s; a = −21.09 m/s²; F_I = +253.0 N; F_P = 6886 N (d01:L506, L511, L512; ch:L112).
4. Route 1: φ = 16.779°, θ + φ = 76.779° (d01:L1363), F_Q = 7192 N, F_T = 7002 N, T = F_T r = 7002 × 0.100 = 700.2 N·m (d01:L507, L513, L516, L518).
5. Route 2: torque arm −x′ = r sin(θ + φ)/cos φ = 0.10168 m, T = F_P × arm = 6886 × 0.10168 = 700.2 N·m: the same (d01:L503, L1678).
6. Short form (approximate), with the short-form piston effort: F_I ≈ +252.7 N, F_P,short ≈ 7139 − 252.7 = 6886 N (d01:L521, L522, L1677); r (sin 60° + sin 120°/6) = 0.10104 m; T ≈ 6886 × 0.10104 = 695.8 N·m, 0.626 % low (d01:L523, L525; ch:L113).
Answer: 700.2 N·m counter-clockwise, driving; the short form gives 695.8 N·m.

**D01-P006 (practice, O3).** An engine with its cylinder below the shaft: crank 35 mm, rod 125 mm, reciprocating parts 0.6 kg, 2400 rev/min, crank at 250°, gas load 300 N toward the shaft. Find the torque two ways and say whether the gas is driving the crank. Answers: W = −5.884 N (the weight pulls the piston away from the shaft); a = +1242 m/s²; F_I = −745.2 N; F_P = 1039 N; torque arm −x′ = −0.029625 m (the piston is moving away from the shaft); T = −30.79 N·m by both routes (F_T = −879.7 N); clockwise, so the crank is driving the piston here, not the gas; short form −30.70 N·m, with its own piston effort 1032 N and arm −0.029740 m (d01:L705, L711, L708, L713, L714, L718, L720, L725, L1664). The torque is held to rtol 0.002: leaving out the weight (−30.96 N·m) is marked wrong, the short form still passes, the short acceleration used with the exact arm (−30.58 N·m, d01:L1665) is rejected, and two figures (−31) are rejected. Hints: (1) "On the second half turn the piston moves away from the shaft." (2) "The cylinder is below the shaft, so the weight pulls the piston away from the shaft." (3) "Keep the sign of the torque arm."

**D01-P007 (worked, O4).** The engine rig (crank 40 mm, rod 140 mm, 0.8 kg, gas load 1200 N, horizontal). Find the speed at which the piston effort reverses at the extended stop, and check it. Find the speed also at 60°. Is there such a speed at 120°?
1. At the extended stop x″ = −r (1 + r/l) = −0.051429 m (d01:L73).
2. F_P = 1200 + 0.8 × (−0.051429) × ω² = 0 gives ω_rev = √(1200 / 0.041143) = 170.8 rad/s (m_R x″: d01:L1364) = 1631 rev/min (d01:L533; ch:L116).
3. Check: at 0.9 ω_rev, F_P = 1200 × (1 − 0.81) = +228.0 N; at 1.1 ω_rev, 1200 × (1 − 1.21) = −252.0 N (d01:L534).
4. At 60°, a general angle, x″ = −0.014295 m, m_R x″ = −0.011436 kg·m, ω_rev = √(1200 / 0.011436) = 323.9 rad/s (d01:L548, L1687; F5d).
5. At 120°, x″ = +0.025705 m: the piston accelerates away from the shaft, its inertia force points toward the shaft and adds to the gas load, so no speed makes the effort zero (d01:L550; ch:L123).
Answer: 170.8 rad/s; 323.9 rad/s at 60°; none at 120°.

**D01-P008 (practice, O4).** Crank 50 mm, rod 200 mm, reciprocating parts 1.2 kg, gas load 900 N, horizontal, crank at 20°. (a) Find the reversal speed. (b) At 1500 rev/min, find the piston effort and the rod force. Answers: x″ = −0.056677 m; ω_rev = 115.0 rad/s = 1098 rev/min; at 1500 rev/min F_P = −778.1 N and F_Q = −781.0 N: the rod is pulled (d01:L747, L770, L1102, L1103). The rod force is held to rtol 0.002, so that the piston effort (−778.1 N) is marked wrong; the short form, −777.5 N (d01:L1676), is then rejected too. Hints: (1) "Find d²x/dθ² at 20°: it is the exact acceleration divided by ω²." (2) "Set the piston effort to zero and solve for ω²." (3) "Above the reversal speed the effort changes sign."

### 3.5 Assessment (route `assessment`)

Content blocks: `D01-P101` to `D01-P108` (kind `item`). The manuscript writes hints for each item and marks every hint line with the rule below. Hints are not shown before the first Check of an item; after a wrong Check they are offered one at a time, with retry without penalty (master L1; reconciled in 5.5-F30).

Eight unseen items, two per objective, new numbers (none is an Experiment value; 5.5-F11). Feedback after a Check names the slip if the answer matches a listed slip. Numbers are exact forms (FD-5); answers show four significant figures.

| ID | Objective | Kind | Wording (draft) | Answer | Slip feedback |
|---|---|---|---|---|---|
| D01-P101 | O1 | numeric with sign | "A horizontal engine: crank 30 mm, rod 120 mm, reciprocating parts 0.5 kg, 3000 rev/min, gas load 800 N toward the shaft. Find the inertia force and the piston effort at the extended stop, with their directions." | F_I = 1851 N away from the shaft; F_P = −1051 N (the rod is pulled) (d01:L796, L797) | Using r ω² without the rod's part (1 + r/l) gives 1480 N and −680.4 N (d01:L1365, L1366): "At the extended stop the piston's acceleration is r ω² (1 + r/l)." |
| D01-P102 | O1 | direction choice, then numeric | "An upright engine with the cylinder above the shaft: crank 55 mm, rod 200 mm, 2.0 kg, 1200 rev/min, crank at 210°, no gas load. Which way does the inertia force act on the piston? Find the piston effort. Use the exact acceleration." | Toward the shaft (F_I = −1256 N); F_P = 1276 N (d01:L839, L840) | Forgetting the weight gives 1256 N (d01:L1367): "The cylinder is above the shaft, so the weight, 19.61 N, also pushes toward it." (d01:L837). The short form, 1285 N (d01:L1672), is rejected |
| D01-P103 | O2 | numeric and "which body, which way?" | "At rest, crank 50 mm, rod 175 mm, crank at 50°, gas load 2400 N. Find the rod force and the side thrust. Which body does the side thrust act on, and which way does it point?" | F_Q = 2460 N; F_N = 538.3 N; the cylinder wall pushes on the piston, at right angles to the stroke, toward the crank pin's side (d01:L882, L883) | 2400 × tan 50° = 2860 N (crank angle instead of rod slant, d01:L1368): "Use the rod's slant, 12.64°, not the crank angle." (d01:L876). All three choices are fully worded |
| D01-P104 | O2 | numeric with direction | "At rest, crank 40 mm, rod 160 mm, crank at 140°, gas load 1500 N. Find the crank-pin effort and the radial force on the crank pin, and say which way the radial force points." | F_T = 777.1 N; F_R = 1306 N away from the shaft (−1306 toward) (d01:L925, L926) | A positive radial force "toward the shaft": "Past θ + φ = 90° the rod pushes the pin outward." |
| D01-P105 | O3 | numeric, two routes | "At rest, crank 70 mm, rod 280 mm, crank at 35°, gas load 3000 N. Find the crank torque as F_T × r and as F_P × torque arm." | 145.4 N·m both ways (F_T = 2077 N; arm 0.04846 m) (d01:L1541, L1543, L1552) | 3000 × 0.070 = 210.0 N·m (gas load × crank, d01:L1369), 44 % high: "That is the commonest mistake: the arm is the piston's travel per radian, not the crank." Arm 0.070 m: "That is the crank radius." The short form, 145.12 N·m (−0.18 %, d01:L1554), is within the tolerance and is accepted (5.5-F10) |
| D01-P106 | O3 | numeric with sign, then choice (a running case) | "A horizontal engine: crank 55 mm, rod 220 mm, reciprocating parts 1.0 kg, 2400 rev/min, gas load 1500 N toward the shaft. Find the crank torque at 30° and say whether it is driving the crank or resisting it. Use the exact acceleration." | T = −65.55 N·m, resisting (clockwise): F_I = +3457 N is larger than the gas load, so F_P = −1957 N (d01:L1580, L1581, L1587) | Gas load alone, 50.25 N·m (d01:L1597): "The inertia force was left out." +65.55 N·m: "The size is right but the sign is not." Inertia added, 166.1 N·m (d01:L1598): "it takes away." The short form, −65.00 N·m (d01:L1592), is rejected |
| D01-P107 | O4 | numeric | "A horizontal engine: crank 60 mm, rod 210 mm, 1.4 kg, gas load 1500 N. At what speed does the piston effort reverse at the extended stop? Give rad/s and rev/min." | 117.9 rad/s = 1125 rev/min (d01:L1056) | Leaving out (1 + r/l): 133.6 rad/s (d01:L1370): "The acceleration at the stop includes the rod's part." |
| D01-P108 | O4 | choice with reason, then numeric | "A horizontal engine: crank 45 mm, rod 180 mm, 1.0 kg, gas load 1000 N. At which of 40°, 100° and 320° is there a speed at which the piston effort reverses? Find it at 320°. Use the exact acceleration." | At 40° and 320°, not at 100°; 165.2 rad/s at 320° (d01:L1640, L1644, L1649) | Choosing 100°: "There the piston accelerates away from the shaft, so its inertia adds to the gas load." The extended-stop speed, 133.3 rad/s (d01:L1652): "At 320° the piston accelerates less, so the speed is higher." The short form, 165.7 rad/s (d01:L1653), passes |

### 3.6 Answer rule and tolerances (Solved problems and Assessment)

A numeric answer is right when |answer − expected| ≤ atol + rtol |expected| (master S4) with rtol = 0.005 (plan proposal, FD-5) and atol 0.5 N for forces, 0.05 N·m for torques, 0.05 rad/s for speeds, 0.05° for angles `[New]`; lengths and rev/min have no atol. Three fields are held to rtol 0.002, because 0.005 would accept a listed mistake: the piston effort of P001, the torque of P006 and the rod force of P008. The manuscript shows each field's tolerance, and in its field comment `digits`, the number of significant figures of the printed answer (four). Sign or a direction word is required where the item asks for it; a correct size with the wrong sign is wrong, with the slip feedback. A typed value counts as a listed slip when it lies within the field's tolerance of the slip value; the correct answer is checked first. Where the exact and the short form differ, the problem says "Use the exact acceleration" and the feedback says so too. 5.5-F10 records that 0.5 % cannot separate the two forms in some items and differs from K05's 2 %.

### 3.7 Recap (route `summary`)

Content block: `D01-recap` (one recall question per objective, including the two below).

Take-away (draft `[New]`): "The crank gets what is left of the gas load after the piston has been speeded up or slowed down, and only the part across the crank turns it. Multiply that piston effort by how far the piston moves for each radian of crank and you have the torque."

| Formula | Meaning |
|---|---|
| F_I = −m_R a | Inertia force, against the acceleration |
| F_P = F_L + W − F_I | Piston effort along the stroke |
| F_Q = F_P / cos φ, F_N = F_P tan φ, sin φ = (r/l) sin θ | Rod force; side thrust |
| F_T = F_Q sin(θ + φ), F_R = F_Q cos(θ + φ) | Crank-pin effort; radial force |
| T = F_T r = F_P × torque arm, torque arm = r sin(θ + φ)/cos φ | Crank torque, two ways |
| ω_rev = √(−(F_L + W)/(m_R x″)) | Reversal speed, where it exists |
| T ≈ F_P,short r (sin θ + sin 2θ / 2n) | Short form, approximate; F_P,short uses the short-form acceleration |

Common mistake: torque = gas load × crank radius. Limits of the model: massless rod (D10 later), no friction, steady crank, in-line guide, a given gas load. Four recall questions `[New]`, one per objective, among them "Why is the torque zero at both stops?" and "With a load toward the shaft, at which angles can no speed reverse the piston effort?" Next: D02, where this torque curve becomes energy.

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (master U1 to U7); only differences and content-specific details follow. Master Q3 wave W4 names D01 as the topic that introduces advanced plots and numerical exports; this section specifies them for D01, and 5.5-F21 records that their reusable parts need a shared contract before T2.

| Item | Specification |
|---|---|
| Layout and priority | Workspace pattern simulation-first (U2): stage = the engine with force arrows; the torque plot directly below the stage; instruction above, observation below in a fixed place; essential controls under the plot (Play, Reset this, the activity's handle, More, Next). Desktop: engine left, readouts and plot right. Mobile: engine, plot, instruction, observation, controls, More. Guided shows only the activity's handle; Explore adds the controls of 2.2 in an inspector |
| Diagram | Frame, crank, rod and piston in K02's style, pose from M04 through the run; the renderer computes nothing (U7, A3). Force arrows (DR4), each labelled with the body acted on: gas load on piston, inertia force on piston (dashed), piston effort, rod on piston, guide on piston, rod on crank pin split into F_T (across) and F_R (along). Arrow kind, colour and head wait on DD-10. Printed fixed force scale per activity: "500 N per grid square" for A001 to A003 at the rig (largest arrow 1455 N, d01:L349); an arrow longer than the stage is clipped with its value printed |
| Visualization policy (U7) | `2d-only`: the engine moves in its own plane and every force lies in it; every objective is a planar balance. An upright engine is drawn turned by β (2.1). No 3D dependency or asset. No Plant visit (DD-6) |
| Plot 1 (advanced plot) | Crank torque T (N·m) against crank angle θ (degrees), 0° to 360°, ticks every 30°, both stops marked "extended stop" and "folded stop"; zero line emphasised; the cursor as a vertical line with the value; a faint second series "gas load alone" (ω = 0); in A003 a dashed series labelled "approximate". The axis is fixed per activity and printed: A001 −60 to +60 N·m; A002 and A003 −120 to +120 N·m `[New]` (the rig's largest |T| over a turn is 66.54 N·m at 200 rad/s and 95.90 N·m at 300 rad/s, d01:L1373, L1374). The driving and resisting half turns are shaded with a legend in words, not colour alone |
| Plot 2 (Explore, More) | The piston effort, rod force and side thrust (N) against crank angle on one axis with units, and the inertia force on the same axis dashed; a legend names each series and the body it acts on |
| Accessible alternative | The curve's table in More (θ, T, F_P, F_Q, F_N, F_T, F_R, short-form T), units in the headers; the plot's value at the cursor read out on change |
| Playback | 2.8 |
| Compare | A002 compares two immutable runs (two speeds) with the changed input named (U5) |
| Invalid and recovery | The sentences of 2.6; the last valid result stays, marked as the previous one; Reset this restores the activity's start; an imported invalid file is rejected with its sentence |

### 4.1 Evidence and export contract (master E1, E2)

**JSON run backup** (one record per saved run): `topicId` "D01"; `modelId` `d01-slider-crank-forces`; `modelVersion`; `schemaVersion`; `contentVersion`; `conventionId` `D-xy-ccw-v1`; `parametersSI` (every key of 2.2, including the `gasLoad` form and any pressures); `solverConfig` `{ curveStepDeg: 1, extremaGrid: 3600, goldenMaxIter: 200 }`; `assumptions` (2.1 row Assumptions, "g = 9.80665 m/s²", "massless rod"); `consumed` (for each of M04, K02 and K06: modelId, modelVersion, runId and the speed used for the query, 2.3); `runId` (SHA-256 of the canonical snapshot of all of the above, as K02 and K06 do); `createdAt`; `cursorDeg`; `outputsSI` at the cursor (2.5, full precision); `runOutputsSI` (2.5 run outputs); `statuses` (run and per quantity, with reasons); the learner's observation text, kept apart from computed values. No grade is stored.

**CSV numerical export** (the curve's table, one row per 1° sample plus the cursor row marked in a `row` column): headers `row,theta_deg,theta_rad,x_m,v_m_per_s,a_m_per_s2,phi_rad,torque_arm_m,F_L_N,W_N,F_I_N,F_P_N,F_Q_N,F_N_N,guide_N,F_T_N,F_R_N,T_N_m,T_short_N_m,status,reason`. Full numeric precision (shortest round-trip form); UTF-8; RFC 4180 quoting; text cells beginning with =, +, − or @ are prefixed with an apostrophe (spreadsheet-injection protection); a metadata block of `# key,value` lines first repeats `runId`, `modelVersion`, `conventionId` and the SI inputs. A case that cannot supply a column is refused, not exported with blanks (as K02 and K06).

**Print record:** objective, inputs, the drawing with force arrows at the cursor, the torque plot, the learner's observation, results, assumptions, conclusion.

**Import:** re-validate and re-solve under the current models (D01 and the consumed M04, K02, K06); reject unsupported versions, out-of-domain values and imported results or scores (E1).

## 5. Verification cases and source approval

### 5.1 Fixtures

Model tolerance: rtol 1e-9 on the natural scale of each quantity (forces: F_L + |W| + m_R r ω² (1 + r/l); torque: that × r; lengths: l + r), atol 1e-12 in the same unit. `draft/fixtures.json` holds every fixture below as pure data, generated by `reference/d01_reference.py --fixtures` (F12's part (b) under `partB.`; F3's horizontal twin under `laidHorizontal.`). F0 to F9 are the plan's 25 fixtures (`chapters/CH06-dynamics/reference/fixtures.json` `[Repo]`), every value recomputed here; F7f to F7i and F10 to F25 are new in revision 0.2, F7j to F7n and F26 to F28 in revision 0.3.

| ID | Inputs (SI) | Expected | Source lines | Purpose |
|---|---|---|---|---|
| D01-F0 | r 0.05, l 0.20, m_R 0, ω 0, F_L −1000 (1000 N away from the shaft), β 0, θ π/2 | x′ −0.05 m; F_P −1000; F_Q −1032.80; F_N −258.20; F_T −1000; F_R +258.20; T −50.000 N·m | d01:L24 to L47; ch:L6 to L13 | The starter's hand-check: F_x dx/dθ with F_x = +1000 N along +x is the same −50 N·m (d01:L46, L47; 5.5-F18) |
| D01-F1-000 … F1-180 | The rig: r 0.04, l 0.14, m_R 0.8, ω 100, F_L 1200, β 0; θ 0, 30, 60, 90, 120, 150, 180° | Each row: x, v, a, F_I, F_P, F_Q, F_N, F_T, F_R, T and the short a, F_P, T | d01:L69 to L326; ch:L17 to L65 | Nominal, both stops, the sign change of F_R |
| D01-F2 | r 0.04; n 2.5, 3.5, 5 | Largest short-form error: acceleration 3.6436, 1.2428, 0.4124 % of r ω²; speed ratio 1.1442, 0.3971, 0.1329 % of r; rig torque 0.2495 N·m (0.4811 %) | d01:L381 to L394; ch:L88 to L91 | The approximate forms, labelled |
| D01-F3 | r 0.06, l 0.24, m_R 1.5, ω 94.2478, p 0.70 MPa, bore 0.090, β +90, θ 40° | F_L 4453.21; W 14.710; a −433.811; F_I +650.72; F_P 3817.20; F_Q 3867.46; F_N 621.49; F_T 2929.74; F_R 2524.66; T 175.784; horizontal F_P 3802.49, T 175.107; short T 175.579 | d01:L400 to L476; ch:L100 to L102 | Upright engine, weight, pressure form |
| D01-F4 | r 0.10, l 0.30, m_R 12, ω 25.1327, double-acting 0.50 / 0.10 MPa, bore 0.150, rod 0.030, θ 60° | Areas 17671.46, 16964.60 mm²; F_L 7139.27; F_P 6886.23; F_Q 7192.43; F_N 2076.28; F_T 7001.79; T 700.179; short T 695.797 | d01:L484 to L525; ch:L111 to L113 | Double-acting form |
| D01-F5a … F5d | The rig at 0° (β 0, +90, −90) and at 60° | ω_rev 170.7825, 171.3399, 170.2233, 323.9359 rad/s; F_P at 0.9 and 1.1 of it | d01:L533 to L549; ch:L116 to L122 | Reversal speed, weight effect |
| D01-F5e | The rig at 120° | `reversalSpeedRadS` `infeasible` with the reason of 2.6; x″ +0.025705 m | d01:L550; ch:L123 | Per-quantity Failure |
| D01-F6 | The rig at rest, 30° | `valid`, diagnostic `D01.static-case`; F_P 1200; F_Q 1212.44; F_N 173.21; F_T 750; F_R 952.63; T 30.000 | d01:L574 to L597; ch:L131 | Rest is valid (DD-3) |
| D01-F7a … F7e | The plan's five refused inputs | `invalid-input` with the codes of 2.6 | d01:L609 to L613; ch:L133 to L137 | Domain |
| D01-F7f … F7i `[New]` | β 45°; l 0.35; m_R 60; piston rod 0.150 on bore 0.150 | `invalid-input`: `D01.stroke-direction-unknown`, `D01.rod-out-of-range`, `D01.mass-out-of-range`, `D01.piston-rod-not-smaller-than-bore` | d01:L614 to L617 | Domain (new codes) |
| D01-F7j … F7n `[New]` (rev. 0.3) | F_L 2 × 10⁶ N; a half-turn list of three values; a list [+1200, −2 × 10⁶] N; bore 0.6 m; 60 MPa on a 0.090 m bore | `invalid-input`: `D01.gas-load-out-of-range`, `D01.half-turn-load-count`, `D01.gas-load-out-of-range`, `D01.bore-out-of-range`, `D01.pressure-out-of-range` | d01:L1434 to L1438 | Domain (5.5-F23, F29) |
| D01-F8a, F8b | The rig at 0° and 180° | a −514.2857 / +285.7143; F_I +411.429 / −228.571; F_P 788.571 / 1428.571; T 0 (to 1e-12) | d01:L599 to L604; ch:L141, L144 | The stops |
| D01-F9 | The rig with F_L 0 | Inertia work −6.319791 J to 60°, −6.925442 J to 75°, 0 to 180° and 360°; largest size of the inertia torque 8.3969 N·m at 35.99° (negative there, positive at 324.01°; the stored value is the size) | d01:L624 to L632; ch:L147 to L154 | Work identity |
| D01-F10 `[New]` | r 0.045, l 0.18, m_R 1.1, ω 157.080, p 0.40 MPa, bore 0.080, β 0, θ 135° | F_L 2010.62; a +780.573; F_I −858.63; F_P 2869.25; F_Q 2915.16; F_N 515.33; F_T 1664.47; F_R −2393.26; T 74.901 | d01:L660 to L687 | P002, P004 |
| D01-F11 `[New]` | r 0.035, l 0.125, m_R 0.6, ω 251.327, F_L 300, β −90, θ 250° | W −5.884; F_I −745.24; F_P 1039.36; F_T −879.73; T −30.791; short T −30.701 | d01:L702 to L727 | P006: return stroke, cylinder below |
| D01-F12 `[New]` | r 0.05, l 0.20, m_R 1.2, F_L 900, β 0, θ 20° | ω_rev 115.034 rad/s; at 157.080 rad/s F_P −778.14, F_Q −781.00 | d01:L743 to L770, L1102, L1103 | P008 |
| D01-F13 … F20 `[New]` | The cases of P101 to P108 (3.5) | The answers of 3.5; F17, F18 and F20 are the cases of the audit repair | d01:L785 to L1101 (F13 to F16, F19); d01:L1525 to L1653 (F17, F18, F20) | Assessment |
| D01-F21 `[New]` | The rig at 0, 30, 90, 270° | Side thrust and guide force with the weight (0 / 7.8453; 126.3301 / 134.1754; 386.2153 / 394.0606; −386.2153 / −378.3700 N) | d01:L637 to L641 | WD-3 |
| D01-F22 `[New]` | The rig | Work +96 J on 0° to 180°, −96 J on 180° to 360°, 0 over the turn; mean torque 0 | d01:L355 to L360 | Driving and resisting halves (C7) |
| D01-F23 `[New]` | The rig, and at rest | Longest torque arm 41.6098 mm at 75.1356°; greatest torque 51.8624 N·m at 88.0079° (100 rad/s), 49.9317 N·m at 75.1356° (rest) | d01:L333 to L342 | Run extremes (5.4) |
| D01-F24 `[New]` | The rig | Most negative torque −51.8624 at 271.9921°; largest F_P 1429.697 at 154.8399°; largest F_Q 1455.303 at 129.7391°; largest F_N 394.348 at 99.6629° | d01:L343 to L352 | Curve extremes (5.5-F16) |
| D01-F25 `[New]` | The rig | Lowest reversal speed 170.7825 rad/s at 0°; none from 75.1356° to 284.8644°; at 75°, 3519.664 rad/s with `D01.reversal-above-speed-range`; at 300°, 323.9359 rad/s | d01:L552 to L556 | Reversal-speed states |
| D01-F26 `[New]` (rev. 0.3) | The rig, `gasLoad` per half turn [+1200, −1200] N (D02-F5's load) | Cycle 2π; at 60° F_L +1200, F_P 1085.642901, T 43.152737; at 180° F_L −1200, F_P −971.428571, T 0; at 240° F_P −994.357099, T 29.366822; work +96, +96, 192 J; 30° to 250° 111.197981 J; mean torque 30.557749 N·m | d01:L1379 to L1402 | Half-turn list, stop rule, work (5.5-F23, F24) |
| D01-F27 `[New]` (rev. 0.3) | Rig geometry, m_R 0, ω 0, per half turn [−375, +2750, +13125, +625] N (D05-F2's loads) | Cycle 4π; half-turn works −30, −220, +1050, −50 J; net 750 J; mean 59.683104 N·m; greatest 546.128144 N·m at 435.1356°; 60° and 780° both T −14.905708 N·m; at 540° the fourth load | d01:L1403 to L1420 | 720° list, reduction modulo 4π |
| D01-F28 `[New]` (rev. 0.3) | The rig, constant load | Work 0° to 60° +22.904290 J; 60° to 240° +50.830886 J; 240° to 60° −50.830886 J; 0° to 720° 0; inertia force alone at 30° 324.759526 N | d01:L1421 to L1432 | `d01WorkBetween`, `d01InertiaForceAt` |

### 5.2 Reference execution, properties and browser scenarios

**Executed (22 December 2026, Python 3.11, `py -3.11 -B`):** `reference/d01_reference.py --write` then `--check`: "output file identical", exit 0; two `--write` runs give byte-identical files. Every quantity by two routes written separately in the script: closed forms against the loop route (pin by bisection, velocity and acceleration loops by 2 × 2 elimination, vector equilibrium of piston and crank pin), torque by F_T r, by virtual work and by the moment of the vector force, reversal speed by closed form and by bisection of F_P(ω), areas by π d²/4 and by a 2²⁴-sided polygon, work by closed form and by Simpson's rule, extremes on two grids. Largest disagreement between exact routes 3.0e-16 relative (crank torque); five-point differences 2.9e-9; zero failures (d01:L1311 to L1353). Chapter values cited: 196 of 196 print the same digits (d01:L1304); two chapter grid angles are not reproduced and are recorded in 5.4 (d01:L1306 to L1308). The chapter script itself was not run in this session; its committed output was read.

**Executed (24 December 2026, revision 0.3, Python 3.11):** the script with section 17 appended (half-turn loads, work between two angles, the inertia force alone, five more refused inputs) and `--write`, then `--check`: "output file identical", exit 0; lines 1 to 1374 unchanged, so every earlier citation holds; two `--write` runs byte-identical; the new route pairs differ beyond tolerance in 0 cases (d01:L1440).

**Executed (24 December 2026, Phase B, Python 3.11):** `reference/d01_reference.py --write --fixtures`, then `--check`: "output file identical", exit 0; sections 18 (step and slip values the manuscript quotes, d01:L1441 to L1464) and 19 (status and diagnostics of each valid fixture, d01:L1465 to L1507) appended, lines 1 to 1440 unchanged. `draft/fixtures.json`: 53 fixtures, 624 expected values, each stored when its line is printed; every value checked against the text of its cited line (0 mismatches); two runs byte-identical (`cmp`); it parses with `json.load`. `chk_content.py draft/content.md reference/d01_reference_output.txt`: 32 blocks opened and closed, no duplicate; answers and slip values 51, found 51, not found 0; numbers in solution steps 260, found 260, not found 0; each of the 34 answer fields matches its cited line.

**Executed (24 December 2026, audit repair, Python 3.11):** section 20 appended to the reference output (d01:L1509 to L1691): the replaced cases of P105, P106 and P108 and the values the repaired manuscript quotes, the exact acceleration formula of C2 against the closed form, and the short-form answers; 0 route pairs differ beyond tolerance. Before line 1508 only labels changed in place (superseded cases; "infeasible" on the lines the status leaves cite; the F9 size label). `--write --fixtures`, then `--check`: "output file identical", exit 0; two `--fixtures` runs byte-identical; 53 fixtures, 629 expected values (`torqueArmM` added to F17 and F18; rounding noise stored as 0; the half-turn count has unit "1"); it parses with `json.load`. Content checker: 32 blocks opened and closed, no duplicate; answers and slip values 55, found 55; numbers in solution steps 320, found 320. A second script re-evaluated the displayed arithmetic from the printed figures; a third found that each of the 35 numeric fields accepts its printed answer and rejects each of the 20 listed slips.

**Executed (24 December 2026, runtime wave 1):** `tests/model.test.ts` run alone with vitest: 69 tests passed. It reads `draft/fixtures.json` in place and checks all 53 fixtures (629 expected values, statuses, codes and texts) within each fixture's own tolerance, the property tests below, and the input rules no fixture covers. No fixture, reference output or tolerance was changed. ESLint on the two files: clean. `tsc --noEmit` over the project: clean, with the generated catalogue files made before the new files were in place (5.5-F38).

**Not executed:** any content, browser, accessibility or export test (none exists); the whole unit suite, `npm ci`, `npm test` and builds (not run, by instruction).

**Executed (24 December 2026, runtime wave 2, stage A):** the topic's four test files (model 71, content 90, view 15, run 12) and the shared identifier guard (5) passed; `tsc --noEmit`, ESLint on the topic's files and `npm run generate` in both modes are recorded with the commit. `run.ts`, `view.ts`, `content.ts` and `lesson.ts` exist; there is no screen yet. **Not executed:** any browser, accessibility or export test, the whole unit suite and builds.

**Property tests (for T2):** T = F_T r = −F_P x′ at every sample; F_Q² = F_P² + F_N²; F_T² + F_R² = F_Q²; T = 0 at both stops; T(360° − θ) = −T(θ) for β = 0 and constant F_L; work over a turn zero for a constant load; F_P(k ω_rev) = (F_L + W)(1 − k²); the short forms approach the exact ones as l/r grows; results unchanged by adding 2π to θ; m_R = 0 makes F_P = F_L + W at every speed.

**Browser scenarios (for T2):** initial paused preset values of 3.3; A001 to A003 step through with their observations; invalid typed entries show the 2.6 sentence and keep the previous result; export JSON and CSV and re-import; hidden tab pauses Play; mobile order; reduced motion.

### 5.3 Objective → activity → assessment → fixture traceability

| Objective | Concepts | Activity | Solved | Assessment | Fixtures |
|---|---|---|---|---|---|
| O1 | C1, C2, C3 | A002, A003 | P001, P002 | P101, P102 | F1, F3, F6, F8, F10, F13, F14 |
| O2 | C4, C5 | A001, A002 | P003, P004 | P103, P104 | F0, F1, F3, F10, F15, F16, F21 |
| O3 | C6, C7 | A001, A003 | P005, P006 | P105, P106 | F0, F1, F2, F4, F11, F17, F18, F22 to F24, F26 |
| (consumers) | — | — | — | — | F26, F27, F28 serve D02, D04, D05 and D09 (5.5-F23, F24, F28) |
| O4 | C8 | A002, A003 | P007, P008 | P107, P108 | F5a to F5e, F12, F19, F20, F25 |

### 5.4 Source answer discrepancies and rights

No source answers exist (1.4). Discrepancies with repository values: (a) ch:L74 prints the rig's greatest torque at 88.00°; the refined angle is 88.0079° (d01:L339), because the chapter reports the best point of a 0.05° grid. (b) ch:L75 and plan 6.1 group A give 75.15° for the greatest torque at rest; the refined angle is 75.1356° (d01:L342), the same angle as the longest torque arm in ch:L73 (75.136°), and 75.14° to two decimals as K06 prints it. The torque values (51.862 and 49.932 N·m) agree. Rights: all numbers newly authored; no figure or text from outside the repository.

### 5.5 Findings

Errors or gaps found in the plans and starters. The plans are not edited; each finding names where it matters here.

| ID | Finding | Where it matters |
|---|---|---|
| 5.5-F1 | The D01 to D06 plan designs D01's Experiment in Guided and Explore modes (the master default, L1 and L2); the D07 to D12 part uses one mode for its topics (YN1, YD-7). No chapter SSOT exists to choose one rule for the family | WD-1; 3.3, 4 |
| 5.5-F2 | The chapter output calls 0° to 180° the "outward stroke" (ch:L74, L91), but there the piston moves toward the shaft. The stroke and stop names are open (FD-2, CY-16) | This file says "the first half turn, piston moving toward the shaft" |
| 5.5-F3 | Grid angles 88.00° and 75.15° (ch:L74, L75; plan 6.1 group A) where the refined angles are 88.0079° and 75.1356° | 5.4; A001 says "near 75°" |
| 5.5-F4 | With a constant gas load the rig's torque has mean zero over a turn (d01:L359, L360): the load drives on one half turn and resists on the other. D02's "engine of the previous topic" (D02-F5, ch:L211) uses a load that drives on both strokes, which is a schedule, not D01's constant load. Revision 0.3: D02 passes it as the half-turn list [F, −F] (5.5-F23, F26) | 2.7 E5 must state which load kind each consumer gets |
| 5.5-F5 | The plan's side thrust F_N = F_P tan φ leaves out the piston's weight across the stroke in a horizontal engine (m_R g, 7.85 N at the rig), which the guide also carries; the plan does not say | WD-3; 2.4.5, 2.5, F21 |
| 5.5-F6 | The plan uses `D01.crank-out-of-range` for a rod outside its range too, which would tell the learner the wrong field | 2.6 proposes `D01.rod-out-of-range` |
| 5.5-F7 | K02 refuses ω = 0 as `invalid-input`; D01 treats rest as valid (DD-3). D01 needs a speed-free x′ and x″ from K02 and K06, or queries them at 1 rad/s | 2.3 |
| 5.5-F8 | K02's and K06's exported functions take millimetres (`rigInput(rMm, lMm)`); D01's model is SI (master S1) | 2.3: conversion at D01's boundary until an SI export exists |
| 5.5-F9 | Plan X-1 says the K run contract is open; the K02 and K06 SSOTs record preview run contracts (`sliderCrankVelocityRun`, `sliderCrankAccelerationRun`, 22 December 2026), unapproved | DD-8 stays: T2 waits until the owner accepts them |
| 5.5-F10 | The 0.5 % answer tolerance (FD-5) is tighter than K05's 2 % (CY-14), and it cannot separate exact from short form where they differ by less than 0.5 %: P105 at 35° (−0.18 %, d01:L1554), the P001 case (−0.12 %, d01:L1372); P005 differs by −0.63 % (d01:L525). Audit repair: P105 moved from 65° to 35°, because at 65° the tolerance accepted the slip F_L × r (and the crank radius as the torque arm); P001, P006 and P008 each hold one field to rtol 0.002 (3.6) | 3.6; faculty decision |
| 5.5-F11 | The plan's assessment example (piston effort at the preset and 120°, 1405.64 N) is a value the Experiment shows | 3.5 uses new numbers |
| 5.5-F12 | The plan's Experiment speed slider stops at 300 rad/s and its mass at 5 kg, but its own F4 uses 12 kg and the model must accept it | 2.2 model bounds 0 to 50 kg `[New]` |
| 5.5-F13 | D09 needs D01's inertia force (HY-04, CY-8) but its starter's prerequisites are M04, K06 and D07; without YD-2 D09 would restate E2, against master P2. Settled in revision 0.3: D09 revision 0.2 adopts YD-2 and the D01 edge (D09 5.5-F16); D01 offers F_I alone (5.5-F28) | 2.7 |
| 5.5-F14 | The rod's mass is handed to D10 (DR10, FD-3), but D10's first release leaves the slider-crank out (YD-3): no topic of the first release covers rod inertia | 1.2 Excluded; faculty decision |
| 5.5-F15 | The plan does not say what happens when the reversal speed exists but exceeds the 1000 rad/s limit (3519.66 rad/s at 75°, d01:L554) | 2.6 diagnostic `D01.reversal-above-speed-range` `[New]` |
| 5.5-F16 | With n = 3.5 (< 4) the piston effort is largest at 154.84° (1429.70 N), not at the folded stop (1428.57 N), and the acceleration away from the shaft is largest there too; plan heading F8 calls the stops "a large piston effort", which is true but a lesson must not say "largest" | 1.3 (f); F24 |
| 5.5-F17 | g: this part and the V part use 9.80665 m/s²; the D11 starter and the friction plan use 9.81 (HY-06, FD-4) | 2.1; every upright case |
| 5.5-F18 | The starter's hand-check "F_x 1000" is 1000 N along +x, away from the shaft; in D-xy-ccw-v1 the gas load is positive toward the shaft, so F_L = −1000 N. The torque is the same −50 N·m (d01:L46, L47) | F0 |
| 5.5-F19 | The plan's Experiment lets the gas load go negative only in Explore (a resisting load), but the starter's hand-check needs a negative load; the model accepts both signs | 2.2 |
| 5.5-F20 | The plan's one-line state for "Crank or rod outside the position model's limits" says 20 to 120 mm and "a rod up to 300 mm" but no lower rod limit; M04's is 40 mm | 2.6 |
| 5.5-F21 | Master Q3 W4 names D01 as the topic that introduces advanced plots and numerical exports, but no shared plot or numerical-export contract exists in `src/shared`; built inside D01 they would be a common contract owned by one topic (AGENTS rule 4, master P2) | 4; a shared-contract review before T2 |
| 5.5-F22 | The plan's API sketch gives D01 a `'schedule'` gas load and a `cycleSpanRad` for D05, while D05 owns the 720° schedule (plan 6.4; revision 0.2 said 6.5, 5.5-F27). The split of who evaluates the scheduled load is not stated. **Resolved in revision 0.3** by 5.5-F23 and F25: D05 builds the list, D01 evaluates it | 2.7 |
| 5.5-F23 | **Adopted (revision 0.3).** D05 5.5-F2 and D04 E-b (also D02 5.5-F2) ask D01 to accept a gas load that is steady on each half turn, as a list of two values over 360° or four over 720°. Adopted as the `'per-half-turn'` kind (2.2, 2.4.11): the load steps only at a stop, so the torque stays continuous and D01 stays the one owner of the force physics; D05 builds and owns the four-stroke list, D02 passes [F, −F] for its F5 (F26, F27). New code `D01.half-turn-load-count`. Resolves 5.5-F4's open question of which load kind each consumer gets | 2.2, 2.4.11, 2.6, 2.7, F7k, F26, F27 |
| 5.5-F24 | **Adopted (revision 0.3).** D02 5.5-F3, D04 E-a and D05 2.3 ask D01 to offer the work of its torque between two angles, so that no consumer restates D01's physics to integrate it. Adopted as `d01WorkBetween(params, θa, θb)` in closed form (2.4.10), checked against Simpson's rule on the vector-route torque, piece by piece; largest disagreement 8.3e-14 of the natural scale (d01:L1393 to L1429) | 2.4.10, 2.5, 2.7, F26 to F28 |
| 5.5-F25 | **Refused (revision 0.3).** The plan's `'schedule'` kind with free segments [from, to, load] (plan 6.1 heading 8) is not adopted: a step away from a stop makes the torque jump while the crank turns, the run extremes would need a search around each step, and no specification asks for it (D05 and D02 need steps at the stops only). The plan's `'constant'` and `'pressures'` kinds are the `'force'`, `'single-acting'` and `'double-acting'` kinds of 2.2 | 2.2, 2.7 |
| 5.5-F26 | **Refused (revision 0.3).** D05 5.5-F2 leaves open whether D01's double-acting form should build D02-F5's load that drives on both strokes. Not adopted: D01's pressure forms give the force at the angle asked and stay the same on both strokes; a load that reverses with the stroke is a schedule, which the consumer writes as a list [F, −F] (F26) | D02 5.5-F2; D05 5.5-F2 |
| 5.5-F27 | **Corrected (revision 0.3).** Revision 0.2 cited D05's 720° schedule as plan 6.5 (1.2, 5.5-F22); in the plan D05 is section 6.4 and D04 6.5, as D02 5.5-F18 and D05 5.5-F15 record | 1.2, 5.5-F22 |
| 5.5-F28 | **Adopted (revision 0.3).** D09 5.5-F14 asks that D01 export the inertia force alone, since D09 needs F_I at 360 angles per run, at any speed including rest, and has no gas load. Adopted as `d01InertiaForceAt` (2.7), needing no gas load or stroke direction (F28). D09 5.5-F16 records that D09 adopted YD-2; 5.5-F13 is thereby settled | 2.5, 2.7 |
| 5.5-F29 | **Corrected (revision 0.3).** Revision 0.2's script refused an out-of-range gas load, bore or pressure (codes `D01.gas-load-out-of-range`, `D01.bore-invalid`, `D01.pressure-invalid`), but 2.6 named none of them and the bore check was only bore > 0. 2.6 now lists `D01.gas-load-out-of-range`, `D01.bore-out-of-range` (0.01 to 0.5 m) and `D01.pressure-out-of-range` (\|p\| ≤ 50 MPa), as 2.2 already bounded them; the script applies the 2.2 bounds (F7j to F7n) | 2.2, 2.6 |
| 5.5-F30 | **Reconciled with the master (audit repair).** 3.5 said "No hints" and hints only in the review after submit; master L1 (Assessment row) asks for actionable hints and retry without penalty, and a hint seen after final submission cannot be acted on. 3.5 and every item now say: hints are not shown before the first Check; after a wrong Check they are offered one at a time, with retry without penalty. For the owner to see | 3.5; every item |
| 5.5-F31 | The Overview now shows "Time: about 50 minutes." (master L1, Introduction row, estimated effort). The figure is unmeasured. Elsewhere the master shows only an approved duration (U2 title bar), so the owner may still remove the line | 1.1, 3.1 |
| 5.5-F32 | O3 was assessed only at rest, so the one idea of the topic was never assessed through a torque: P106 is now a running case in which the inertia force turns the sign of the torque. P108 was the Experiment preset: it has new numbers. O4 at a general angle is now worked (P007, 60°) | 3.4, 3.5 |
| 5.5-F33 | The double-acting gas load (P005) has no practice or assessment case (master L2 asks for one worked and one practice case per method): it is marked "for reference". The worked examples had no diagram (master L1, Solve row): figure briefs D01-FIG7 to D01-FIG10 added | 3.4; faculty decision |
| 5.5-F34 | **Runtime wave 1.** 2.6 gave no code for a missing or non-number entry ("the field's own message"), for an entry the model does not take, for an unknown gas-load kind or for a negative piston rod (2.2 bounds 0 ≤ d). The model needs one for each refusal: four codes added, `[New]` | 2.6; faculty or owner |
| 5.5-F35 | **Runtime wave 1.** 2.6 says l > r is enough for the pose never to be singular. In floating point a rod longer than the crank by about 10⁻¹² m cannot be told from one at right angles to the stroke at 90° (M04's tangent band). The model refuses l − r ≤ 1 nm as `D01.rod-not-longer-than-crank` | 2.6; no fixture or learner control comes near it |
| 5.5-F36 | **Runtime wave 1.** The fixtures give the reason of an `infeasible` reversal speed as a short text ("inertia acts with the load at this angle") that the SSOT did not define, and none for the other three cases. All four are now stated in 2.7 | 2.7; F5e, F10, F11, F14, F20, F25 |
| 5.5-F37 | **Runtime wave 1.** 2.5 did not say whether the "largest" forces are by size or by signed value (they agree for the rig, not for a resisting load), and F25 stores a single interval without a reversal speed where a resisting or half-turn load has several. Stated in 2.7: by size with the sign kept; a list of intervals | 2.5, 2.7; D02 to D05 do not read these |
| 5.5-F38 | **Runtime wave 1, closed.** `model.ts` imports the M04, K02 and K06 models, as 2.3 requires. The topic boundary check of `npm run generate` allows that only when `topic.ts` names them in `modelDependencies` with their model API versions, so wave 1 writes the manifest (M04 0.1.0, K02 0.2.0, K06 0.1.0). A later change of one of those versions makes generate fail until the manifest follows | Section 6 |
| 5.5-F39 | **Runtime wave 2, stage A: manuscript corrected (fixtures decide).** P005, short form: the manuscript printed F_P ≈ 6886 N; D01-F4 gives 6886.6 N, which to four figures is 6887, not 6886. Steps 11 and 13 now print 7139.3 − 252.7 = 6886.6 and 6886.6 × 0.10104 = 695.8, so that the arithmetic can be repeated | `draft/content.md` P005 |
| 5.5-F40 | **Runtime wave 2, provisional presentation decisions.** (a) and (b) The shared problem card has one hint button and offers a question no hint, so the topic offers them itself in the card's figure place (`Hints.tsx`): a practice problem's hints one at a time, a question's only after a wrong Check, with the full solution after the last. (c) The "Check." paragraph of a worked example is its last step. (d) Each answer field carries the bound of 3.6 as one absolute number, atol + rtol · \|answer\|. (e) The other textbook names and the free-body refresher stand in the Overview text, and the "Next topic" line ends the limits of the Recap. (f) The manuscript gave no feedback for P008 in rev/min; it uses P107's sentence. (g) Figure captions and activity words are in `lesson.ts`, what an activity shows is worded in `view.ts` from the model | 3.4, 3.5, 3.6; owner |
| 5.5-F41 | **Runtime wave 2.** Slip answers and intermediate values that the written sections quote are not fixtures. Reference section 21 writes them without the model into a new `written` block of `draft/fixtures.json`; no fixture value changed. `model.ts` gained `d01ShortFormError` (the worst two-term torque error over a cycle, checked against D01-F2) for the sentence of activity 3, and returns +0 rather than −0 in the torque curve, so that a saved run reads back bit for bit | 5.1; no existing value changed |
| 5.5-F42 | **Screen stage.** Every activity of the Experiment starts at θ = 0° (the extended stop), as the manuscript says, where 3.3 asks for θ = 60°. It is the owner’s decision, not changed here. Not built: the JSON and CSV export, import, print record and saved observation of 4.1 and of the task contract of 3.3 | 3.3, 4.1; owner |
| 5.5-F43 | The Overview settled its own opening guess. “It is not simply the gas force.” and the last sentence of the “one idea” paragraph (only the part across the crank turns the shaft) are removed; the Concept on the crank pin already says the second | 3.1 |
| 5.5-F44 | What answers an open guess appears once the learner has guessed or carried out the action it is about; the guess stays optional. A001: the torque curve is drawn only as far as the crank has turned, and the torque arm curve, the table, the reason and the observation wait for the folded stop. A002: it opens at rest instead of at the preset’s 100 rad/s, and the reason, the check values and the observation wait for a speed above zero. A003: the reason and the observation wait for the cylinder above the shaft. On a phone the instruction and the guess stand above the engine, where 4 puts the engine first. **Open**, for the owner: the torque curve at rest at the start of A002 still shows where the torque is largest, which is A001’s guess | 3.3, 4 |
| 5.5-F45 | A002 asked for the speed to be moved until the piston effort reads zero, which the control cannot do: it steps by 5 rad/s and the reversal is at 170.8 rad/s. It now asks for the change of sign and points to “At the reversal speed” under More | 3.3 |
| 5.5-F46 | A few displayed working values are arithmetic done in `content.ts` on model results: the short-form inertia force, the products m_R × d²x/dθ² and one percentage. Each is compared with the fixtures | 3.4, 3.5 |
| 5.5-F47 | Unicode has no capital subscript letters, so F_P, F_L, F_I, F_Q, F_N, F_T, F_R and m_R keep the underscore in running text on the shared pages; ωᵣₑᵥ uses true subscripts, and the drawings and keys set the letters as subscripts. A limit of the shared pages, for the owner’s list | 4 |
| 5.5-F48 | The graphs of the reading pages have no table of values under them: the values a reader needs are in the captions and the text | 4 |
| 5.5-F49 | Each run record goes back into its own model (tested), so replay is not affected and the adapter is unchanged. Beside the settings 4.1 names, the record carries `method: "closed form"` and the consumed versions `modelM04` 0.1.0, `modelK02` 0.2.0 and `modelK06` 0.1.0 | 4.1 |
| 5.5-F50 | **Phone order, looked at on 390 and 320 px screens.** In the order of 4 the activity’s control and Play stood several screens below the drawing they change (the speed steps of activity 2 about 1200 px below it at 390 px), so their effect could not be seen. Below 800 px the control of the activity, the crank-angle cursor and Play and Reset now stand directly under the drawing, before the force key, the readouts and the plot; Next stays at the end. The order of the page changes with them, so a keyboard and a screen reader follow the same order. From 800 px nothing moved. This departs from 4, which puts the controls after the plot and what is seen, on a phone; the guess stays above the engine (5.5-F44) | 4; owner |
| 5.5-F51 | **Names on the plots.** On a narrow screen the name “extended stop” lay on the rise of the torque and of the torque arm, hid the dot of the greatest value in the two figures, and lay under the cursor at 75°. On those plots it is now written at 360°, which is the same stop (both lines are still drawn). The force plot and the short-form error plot have a wider axis, so that their curves stay under the names | 4 |
| 5.5-F52 | Built from what 2.2 and 4 ask: the crank speed has rev/min beside it in activity 3 too, and the torque at the cursor is said to a screen reader when the crank angle or the engine changes (not while Play turns the crank) | 2.2, 4 |

## 6. Implementation and readiness

**Runtime wave 1 (24 December 2026):** the owner said "now start the runtime implementation for these topics"; the coordinator reads this as scope approval for draft-labelled, preview-only builds. `model.ts` and `tests/model.test.ts` exist. It approves no content, source or right and qualifies nothing; the topic stays `draft`, production lists no topic, and T0 and every readiness gate stay BLOCKED. `topic.ts` (draft) lists M04, K02 and K06 in `modelDependencies`; `Lab.tsx` is a placeholder that draws nothing, and the topic is in no build. The search synonyms in `topic.ts` are `[New]` (1.1 and 1.2 list none). The manifest writes the objectives O1 to O4 as LO1 to LO4, the only IDs the catalogue schema accepts.

Later files: `lesson.ts` (the content of section 3, referencing `draft/content.md` blocks once Phase B is accepted), `model.ts` (written in wave 1), the real `Lab.tsx` (no Plant visit), original figures D01-FIG1 to D01-FIG10 in `assets/`, `tests/reference.json` cut from the two reference outputs, content, sentence and browser tests. Shared plot and export parts only after 5.5-F21 is settled.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file is a draft, unreviewed. Numbers computed by two independent scripts with several routes each (5.2); no independent reviewer has read the derivation or the scripts (FD-14, X-5) |
| Source/rights and faculty content review | BLOCKED | No source opened (1.4, X-3, FD-1); FD-2 to FD-6, FD-13; every `[Memory]` statement |
| Phase B drafting | DRAFTED (not a gate) | Phase B (draft/content.md, draft/fixtures.json) drafted on the owner's instruction of 24 December 2026, 'resume the task and finish fully', and repaired the same day after an independent audit; not a scope review, source check or faculty approval; T0 and every gate remain BLOCKED. Counts (5.2): answers and slip values 55 of 55 found; solution-step numbers 320 of 320 found; 53 fixtures, 629 values |
| Scientific and content tests | BLOCKED | Model, content, view, run and screen tests pass against the independent fixtures. No independent reviewer has read the model or the lesson |
| Integrated browser/UX/accessibility | BLOCKED | The screens exist. Their Chromium specs and the two sweeps ran in a preview build with D01 admitted for the run only (28 December 2026). The topic is on no preview list, so as committed the specs check the placeholder; no person has reviewed the screens |
| Performance/security/export | BLOCKED | Not executed; the export of 4.1 is not built (5.5-F42) and its contract is unreviewed |
| Candidate approval and release smoke | BLOCKED | Not deployed; no approval of this file, of the chapter plan or of its decisions DD-1 to DD-12; T2 also waits on DD-8 and X-1 (5.5-F9) |

**Screens and audit repairs (27 and 28 December 2026):** `Lab.tsx` draws all six sections; no Plant visit. After a read-only audit: 5.5-F42 to F48. No model equation, fixture or expected value changed. Still draft; no approval; every gate as above. 29 December 2026: the phone screens were looked at and repaired (5.5-F50 to F52); again no model equation, fixture or expected value changed, and no sentence of the manuscript.

Record of revision 0.2: baseline `8a9f556`, branch `claude/content-d01`, master revision 0.11. Revision 0.3 and Phase B: branch `claude/phase-b-engine`, from the integration commit `eed47aa`; commits `85b1cf4` (reconciliation), `e5ef8e2` (manuscript), `ea8b332` (fixtures) and the commit that records this check. No reviewer, lock, CI run, artifact or URL exists for D01.

## 7. Working decisions awaiting the owner

The chapter plan's owner decisions DD-1 to DD-12 are undecided. On the owner's direction of 22 December 2026 this file proceeds on the plan's recommendation for each one it relies on, to be ratified afterwards. Each line says where the decision is used, so that reversing it is a local edit.

| Decision | Recommendation relied on | Where used here | To reverse |
|---|---|---|---|
| DD-1 Chapter placement | Keep `chapters/CH06-dynamics/`; decide the split later | Header, 1.1 | Change the path in the header, 1.1 and 5.5 |
| DD-2 Queue and teaching order | Follow the master queue (D01 after K06); teaching order D01, D02, D03, D05, D04, D06 | 1.3 Transfer, 3.7 Next | Change the next-topic link |
| DD-3 Speed-free exports; rest | Ask K02 and K06 for speed-free SI ratios; until then query at 1 rad/s; rest is `valid` | 2.2, 2.3, 2.6, A001, F0, F6, P103 to P106 | If rest is refused: F0, F6, F15 to F18, A001 and the 2.6 row change to `invalid-input`, and A001 needs a small speed |
| DD-4 Limits | Keep every case inside the M04 limits | 2.2, all cases | Widen 2.2 and add cases |
| DD-5 Clockwise | Refuse | 2.2, 2.6, F7e | Add a mirrored case and its fixtures |
| DD-6 Plant visit | None now | 4, 6 | Add a station section |
| DD-7 Failure value | A failed quantity inside a `valid` run; "no value" as the plan proposes; for the reversal speed this file uses `infeasible` as the plan's F5e does | 2.1, 2.6, F5e | Rename the status in 2.6 and F5e |
| DD-8 Build waits for the K run contract | Yes for T2; T1 need not wait | 6 | — |
| DD-9 Private prototype | Ignore until supplied | — | Review under master L4 |
| DD-10 Force arrow kind | Owner and design review | 4 Diagram | Fill in the arrow kind |
| DD-11 Chapter SSOT | After faculty have seen the plan's sections 3 and 4 | Header | Move shared rules to a chapter SSOT |
| DD-12 Five-student test | Applies, starting with D01 | 1.1 Duration | Remove the measured-duration line |
| WD-1 Modes `[New]` | Guided and Explore (master default; plan 6.1) rather than the D07 to D12 part's one mode (5.5-F1) | 2.2 Controls, 3.3, 4 | Rewrite 3.3 for one mode with an optional unmarked guess |
| WD-2 Rest via 1 rad/s `[New]` | The ratios x′, x″ from K02 and K06 at 1 rad/s | 2.3 | Use the speed-free exports once they exist |
| WD-3 Guide force `[New]` | Report F_N = F_P tan φ as the side thrust (plan) and the guide force with the weight as a separate output | 2.4.5, 2.5, F21 | Drop the extra output, or add the weight into F_N |

Faculty items the file relies on with the plan's proposal: FD-2 (stop names: extended and folded), FD-3 (massless rod), FD-4 (weight along the stroke; g = 9.80665), FD-5 (exact forms; 0.5 %), FD-6 (no friction), FD-13 (symbols m_R, F_L, F_I, F_P, F_Q, F_N, F_T, F_R, T, n). Proposals of this file that are not plan decisions and await faculty or the owner: the new codes and bounds (2.2, 2.6); the reversal-above-range diagnostic (2.6); the playback rate, force scale and plot axes (2.8, 4); the CSV columns (4.1); the assessment items and wording (3.5); the atol values (3.6).

Points for faculty raised by the audit repair; no source could be checked: (a) what the side thrust does to the cylinder wall (the lesson now says only that it is one cause of wear of the piston and the wall; any statement about which face wears more needs a source); (b) the textbook names now given in Symbols (inner or top dead centre for the extended stop, outer or bottom for the folded stop, crank effort or tangential force, turning moment, thrust in the connecting rod, thrust on the cylinder wall), under FD-2.

## Change log

**Revision 0.1-authoring:** starter. **Revision 0.2 (22 December 2026):** rewritten to the topic template against master revision 0.11, from the chapter plan draft 0.1 section 6.1, on the owner's direction of 22 December 2026 ("Documents only", Phase A). Replaced: sections 1 to 6 of the starter. Kept: the starter's scope (gas, inertia and gravity forces; thrusts, crank effort, torque, reversal speed; prerequisites M04, K02, K06; "input driving vs resisting sign, rod mass assumptions, dead center") and its hand-check as fixture D01-F0. Added: `reference/d01_reference.py` and its output.

**Revision 0.3 (24 December 2026):** reconciliation of Phase B, on the owner's instruction of 24 December 2026, "resume the task and finish fully" (not a scope review, source check or faculty approval). Requests searched in D02 to D06, D09, D10 and the chapter plans. **Adopted:** a gas load steady on each half turn, two or four values, with the cycle span 2π or 4π (D05 5.5-F2, D04 E-b, D02 5.5-F2; 5.5-F23; 2.2, 2.4.11, F26, F27); the work of the torque between two angles, `d01WorkBetween` (D02 5.5-F3, D04 E-a, D05 2.3; 5.5-F24; 2.4.10, F28); the inertia force alone, `d01InertiaForceAt` (D09 5.5-F14; 5.5-F28). **Refused:** the plan's free-segment `'schedule'` kind (5.5-F25); D01 building D02-F5's reversing load from its double-acting form (5.5-F26). **Corrected:** plan section of D05's schedule 6.5 → 6.4 (5.5-F27; D02 5.5-F18, D05 5.5-F15); 2.6 now names the gas-load, bore and pressure range codes, and the script checks the 2.2 bore and pressure bounds (5.5-F29); 5.5-F4, F13 and F22 marked settled; consumers in 1.1 and 2.7 brought into line with the D specifications (D03 only through D02; E1's pressure forms have no consumer, D05 5.5-F17). New fixtures F7j to F7n, F26 to F28, from section 17 of the reference output (d01:L1375 to L1441), appended so that no earlier line moved. Phase B files: `draft/content.md` (32 blocks, 3.1 to 3.7 point to them), `draft/fixtures.json` (generated by `--fixtures`), sections 18 and 19 of the reference output (5.2, section 6).

**Revision 0.3, audit repair (24 December 2026):** after an independent audit of the Phase B draft. P105 at 35°, P106 a running case, P108 new numbers, rtol 0.002 on three fields, the exact and short acceleration formulas stated and asked for by name, the torque arm given as a construction, hints reconciled with the master (5.5-F30), Overview outcomes and time, engine name "the engine rig", four significant figures, no internal IDs in learner text, figure briefs for the worked examples. Reference section 20 appended; fixtures regenerated. Revision number unchanged.

**Revision 0.3, screen repair (29 December 2026):** the order of the Experiment on a phone, the names on the plots, rev/min and the value at the cursor (5.5-F50 to F52); 5.5-F40 brought up to what the screens do. Revision number unchanged; nothing is approved.
