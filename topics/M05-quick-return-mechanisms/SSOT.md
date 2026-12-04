# M05 — Quick-return mechanisms

Revision: 0.2-authoring | Status: draft, Phase A candidate for scope review | Master: v0.9, approval commit 9d1650b89e953338ab0683c961940ea8b42be85e (UI scope only); inspected development baseline 553a49a2f4c7564d15c1b1cfc318a47d62aead02 | Reviewer: pending | Date: 2026-12-04

This is the sole topic SSOT. All science, lesson, limits and API identifiers below are proposed for review, not approved or implemented. Master P2/P3, L1–L4, S1–S5, U1–U10, E1/E2, Q1–Q4 and parallel protocol govern. Phase A only; no runtime, shared changes, CI, merge or deployment.

## 1. Learning scope and sources

Family: Mechanisms. Candidate core N/R1; official syllabus pending. Estimated effort 40 min (intro 3, concepts 8, experiment 10, solve 9, assessment 7, summary 3). Proposed prerequisite concepts M02 nominal planar mobility and M04 single-slider inversions, with M01 joint terminology implicit. Both upstream SSOTs at the inspected baseline are incomplete draft starters; no approved API or released prerequisite assumed. Equivalent refresher below is proposed for faculty approval. M05 owns both quick-return loop geometries; no scientific model imports required for Phase A, no duplicate M04 solver (its slider-crank geometry is not the full six-link M05 loop). Reuse only approved model-neutral coordinate/validation/session primitives later. Prerequisite graph M01→M02→M04→M05 with direct learning edge M02→M05; no reverse dependency. Do not freeze upstream versions. 

Application: a mechanical shaper advances a tool across a workpiece during cutting and brings it back without cutting. Driving question: how can a uniformly rotating driver produce unequal times for equal outward and inward distances? Learners should be able to choose geometry to satisfy a timing requirement, not simply memorize a ratio.

| Objective | Observable outcome | Activity | Independent assessment |
|---|---|---|---|
| LO1 | Identify the crank, block, slot, fixed pivot and ram in each mechanism; distinguish rocking from full rotation and explain their geometric condition | M05-A001 | M05-P007 |
| LO2 | Determine true ram stroke, cutting/return driver angles, elapsed times and cutting-to-return time ratio using explicit dimensions and uniform speed | M05-A002 | M05-P008 |
| LO3 | Select feasible dimensions to achieve a target ratio, compare both mechanisms at equal input speed and justify different stroke behaviour | M05-A003 | M05-P009 |

Prior skills: degrees/radians, sine and inverse sine, right triangles, circle radius, rpm to seconds per revolution, distinguishing pin/slider and ground link. Start with equal-time half rotations; mark actual endpoints before measuring angles. Misconceptions: faster return means greater return distance; driver turns at different speeds; every Whitworth is the same as a rocking slotted lever; ram reversals always occur at tangency; a ratio of 1 means no movement; the entire slot length equals ram stroke. Transfer: evaluate an alternative geometry or speed for a reciprocating feed mechanism. Excluded: force, torque, friction, cutting load, collisions, detailed link stress, variable speed, acceleration/Coriolis polygons (K07), arbitrary guide offset, arbitrary slotted-arm pin locations and multiple assembly branches. These need separate scientific scope; the selected restricted models are not general machine design or clearance predictions.

### Source intake and disposition

Private course notes inspected: source ID M05-SRC01, SHA-256 ad3fe97fd102166b67148be17352c7974a603cc629395a76dcc2dd4251a094f5. Original file and private storage locator retained outside Git; no figure extraction, textbook prose or copied question included. Reviewed rendered pp. 5–8 (inversion list; two mechanism explanations; diagrams and worked examples), p. 9 relevant conceptual question, pp. 20–22 Coriolis boundary. Checked corresponding Word paragraphs for quick-return definitions and both examples. Source authorship, textbook edition and redistribution rights unverified; source-rights gate BLOCKED. N coverage is supported for these two configurations, not syllabus completeness. Original source numbers below are mathematical facts for discrepancy checking, not reproduced problem text. Source answer provenance and any restricted images remain private. Candidate public examples use independently authored complete geometry and new questions. No outside publication or clearance is asserted.

| Source locator (private source ID) | Intake finding and independently derived disposition |
|---|---|
| SRC01 p.5 inversion list; p.6 mechanism 4; p.7 lower-left diagram and problem 1 | Rocking slot, pivot outside driver circle; tangent construction and unequal crank angles retained conceptually, relabelled in original frame. For centre separation 0.300 m, crank radius 0.120 m, exact driver angles 227.156356956° and 132.843643044°, ratio 1.70995278172. Printed rounded answer requires correction; use independently calculated value, not a relaxed tolerance. Source does not specify ram linkage dimensions for that timing-only question. P001 adds explicit new dimensions/guide. |
| SRC01 p.6 mechanism 5; p.7 upper-right diagram; p.8 problem 2 and construction | Internal pivot: distance 0.050 m, crank 0.075 m; rotating slot in this geometry (wording suggesting only oscillation is misleading). Angle ratio 2.73523918263 agrees with the rounded timing answer. The dimension identified as pin-to-tip is not unambiguously a fixed pivot-to-tip distance. Pin slides, hence that distance varies. Reported graphical effective stroke is not an independent analytic fixture; BLOCKED pending clarification of dimensions and drawing convention. If pin-to-tip 0.150 m were explicitly specified at horizontal reversal, the fixed tip radius would be 0.150−sqrt(0.075²−0.050²)=0.094098300563 m, yielding 0.188196601125 m under the selected guide model; this is a conditional calculation, NOT an adopted correction. P003 replaces stroke example with a new specified pivot radius. |
| SRC01 pp. 9, 20–22 | Inversion classification and existence of sliding in rotating slot retained as concepts only; Coriolis acceleration deferred. No numerical acceleration answer used here. |

Original figures F01–F03 defined by geometry below; no imported assets. Rights clearance of original authored content/diagram and source comparison disposition, independent faculty and formal syllabus approval remain pending. A public branch is not a private evidence store.

## 2. Complete scientific model

### 2.1 Common conventions and input contract (M05-C01)

Proposed exact ideal planar swept models M05-CSL (crank and slotted lever) and M05-WH (Whitworth), both candidate version 0.1.0, schemaVersion 1, conventionId M05-xy-ccw-v1. These are provisional identifiers, not frozen API. Origin O = fixed slot pivot; +x right along horizontal ram guide, +y up, +z out of plane. Driver angle θ from +x on crank centre C, CCW positive; θ=0 at rightward crank. All coordinate calculations use SI metres and radians. N is positive constant driver speed in rev/min at display boundary; internal ω=2πN/60 rad/s. Physical time t=θ/ω since home; T=2π/ω. One driver revolution per full ram cycle (nonzero stroke). Cutting convention −x; return +x. A real machine may cut in the opposite direction with mirrored geometry/rotation; do not swap labels without changing the model convention. Draw arrows accordingly.

Six links including frame: ground (O,C,guide), driver crank CB, sliding block at B, slotted member about O, connecting rod PR, ram R. Seven binary lower pairs: ground/crank R, crank/block R, block/slot P, slot/ground R, slot/rod R, rod/ram R, ram/ground P. Nominal mobility 3(6−1)−2(7)=1; this count is not a proof at singular geometry. Distinguish pin B moving on crank circle, block sliding in slot, and fixed radius OP=L to rod pivot P. Rigid zero-thickness centres/ideal joints, frictionless, no backlash, planar guide, rod length ℓ fixed, slot long enough to cover computed centre travel. No finite block thickness, loads, wear, collisions, guide limits or acceleration claims. No simulated measurement error.

Parameter table (inclusive unless stated; exact input accepts decimal mm to 0.001 mm and rpm to 0.01; sliders 1 mm / 1 rpm; internal SI accepts finite continuous values within the same domain, fixtures may use exact irrational dimensions; never quantize model to display). Separate mode records contain d,r,L,rodLength,omega, no redundant guide/ratio fields. 

| Key | Meaning / SI unit | CSL domain, default | WH domain, default | Display |
|---|---|---|---|---|
| d | pivot separation, m | 0.020–0.500; 0.300 | 0–0.400; 0.050 | mm |
| r | driver radius, m | 0–0.400; 0.120 | 0.020–0.500; 0.075 | mm |
| L | O to rod pin P, m | 0.020–0.300; 0.200 | 0.020–0.300; 0.060 | mm |
| rodLength = ℓ | rod PR, m | 0.022–0.900; 0.300 | 0.022–0.900; 0.150 | mm |
| omega = ω | constant driver speed, rad/s | [π/3,4π]; 2π | [π/3,4π]; 2π | 10–120 rpm; default 60 |
| derived h | guide height above O, m | exactly L | exactly 0 | mm read-only |
| derived k | ratio controlling timing | r/d; 0 or [0.01,0.8] | d/r; [0,0.8] | dimensionless read-only |

Both require 1.1L ≤ ℓ ≤ 3L. No separate control for h, branch, crank sense, slot length or physical time offset. Range excludes near-tangent near-singular layouts as a teaching design decision; 0.8 cap is not a general physical limit. CSL r=0 is a stationary mathematical limit, WH d=0 is a coaxial equal-time mathematical limit. For a full-cycle model, diagnostic priority: reject missing/unknown/nonfinite/out-of-field values or metadata (invalid-input); test r=d>0 (singular, coincident B/O at one angle); reject reversed topology (unsupported); determine worst vertical gap gmax (below) and reject ℓ<gmax (infeasible full revolution), ℓ=gmax (singular rod/guide tangency), remaining outside approved k or rod ratios (unsupported). If multiple defects, report fields with first decisive status; all checks deterministic. Equality checks exact on canonical input; do not silently snap near boundaries. Use scale-aware residuals, not broad equality tolerance to change physical classification. No admitted event-limited partial run in v0.2; excluded configurations return diagnostics, with no current plot, pose or grade. Fix dimensions and commit again.

### 2.2 Crank and slotted lever (M05-C02, original diagram F01)

Coordinate construction: O=(0,0), C=(0,d), B=C+r(cosθ,sinθ). The driver circle is above O; r<d puts O outside it. At θ=0 B is right of C. Draw line O–B as slot centreline; P lies on the same ray as B at fixed L, not at the instantaneous crank pin. P may lie before or after B depending on L. The ram guide y=L is perpendicular to OC. Draw PR to the right-hand intersection R. Ground O/C and horizontal guide fixed; block at B distinct from P. Figure F01 original schematic (not to scale; at θ=0):
 
    y ↑
      |   C ●────● B       (crank CB, θ=0)
      |     │  ╱           (line O–B is slot)
      |  ───│─╱────────────────────● R ── guide y=L, motion ±x
      |     │● P ─────────────────╱    (rod PR joins P to R)
      |     ╱
      |   O ●──────────────────────→ x

Use actual coordinate anchors rather than this schematic's spacing in later drawing. Slot extends from O to at least max(L,d+r) with B sliding on its centreline; no manufacturing slot limit is implied.

Let q=B−O, ρ=|q|=sqrt(d²+r²+2dr sinθ), u=q/ρ. Positional loop is C+r(cosθ,sinθ)=O+ρu, P=O+Lu, R=(x,h), |R−P|²=ℓ². Solve:
 
x = P_x + sqrt(ℓ²−(L−P_y)²).
 
The positive square root is the explicitly selected right-hand assembly (x−P_x>0); left-hand assembly not offered. From the outside-pivot tangent triangle, |φ|≤α=asin(r/d), where φ is signed angle from +y toward +x so P=(L sinφ,L cosφ). Derive from the right triangle OCB at tangency: sinα=r/d. For actual ram extrema, prove that x(φ) is strictly increasing on [−α,α]:
 
dx/dφ = L cosφ − L²(1−cosφ) sinφ / sqrt(ℓ²−L²(1−cosφ)²).
 
Since cosφ≥sqrt(1−0.8²)=0.6, the sufficient condition ℓ>L(1−cosφ)/cosφ ≤ (2/3)L holds throughout the declared ℓ≥1.1L domain; the derivative is positive (negative φ gives a positive second contribution). Therefore ram extremes occur at slot tangency, not because every possible rod layout necessarily has this property. gmax=L(1−sqrt(1−k²)); ℓ>gmax throughout approved domain. Equivalent tangent criterion q×B′=r²+dr sinθ=0, B′=dB/dθ. For r>0, right/maximum x at θmax=2π−α, left/minimum at θmin=π+α. At extremes P_x=±Lk and P_y=L sqrt(1−k²). Equal rod horizontal projections give
 
x_min = H−Lk, x_max=H+Lk, H=sqrt(ℓ²−gmax²), S=x_max−x_min=2Lk.
 
From θmax CCW across seam to θmin: Δθ_c=π+2α. From θmin to θmax: Δθ_r=π−2α. The rocking slot reverses angular direction at these events; signed block coordinate ρ∈[d−r,d+r]. At r=0, B=(0,d), P=(0,L), x=ℓ at all angles, S=0, no distinct reversal events, cutting/return durations/angles/ratio and mean stroke speeds are underdetermined (not 1 or 0); T remains valid driver convention. No actual cutting claim for zero crank.

### 2.3 Whitworth (M05-C03, original diagram F02)

Distinct geometry: O=(0,0), C=(0,−d), B=C+r(cosθ,sinθ), r>d. O is inside driver circle. The slotted member extends through O, with rod pivot P on the opposite ray to block B at fixed radius L. P is not a fixed distance from B. Horizontal ram guide passes through O, h=0. At θ=0 draw driver from C rightwards; P opposite B across O; R on right-hand rod intersection. F02 schematic, not to scale:

    y ↑     P ●
      |      ╲ ╲ rod
      |       O ●───────● R ─── guide y=0 → x
      |        ╲
      |   C ●───● B    (crank CB, θ=0)

Slot centre range from O toward B is [r−d,r+d]; rod arm extends on opposite side by L. These are kinematic centreline lengths, not physical manufactured dimensions.

q=B−O, ρ=sqrt(d²+r²−2dr sinθ), u=q/ρ, P=−Lu. Loop C+r(cosθ,sinθ)=O+ρu, R=(x,0), |R−P|²=ℓ² yields x=P_x+sqrt(ℓ²−P_y²) with the same explicitly right-hand rod assembly. Although both solve a rod-guide circle intersection, the slot orientation and topology relative to the driver circle differ. Do not implement Whitworth by swapping labels on the rocking model or assigning a tangent reversal. q×B′=r²−dr sinθ>0, so the slot and OP rotate continuously CCW once per driver revolution, never rock within this domain. Since P_x²+P_y²=L², x=P_x+sqrt(ℓ²−L²+P_x²), dx/dP_x=1+P_x/sqrt(ℓ²−L²+P_x²)>0 for ℓ>L. Hence ram extrema occur where P is horizontal, P_x=±L (not tangent to driver circle). gmax=L. At horizontal extremes B_y=0 so sinθ=d/r=k. Let δ=asin(d/r); θmax=π−δ (B left, P right), θmin=δ (B right, P left). Travel from maximum to minimum across seam is Δθ_c=π+2δ, return Δθ_r=π−2δ. x_min=ℓ−L, x_max=ℓ+L, S=2L. For d=0 both halves π, Q=1 and S>0, no quick return advantage but a full reciprocating cycle remains. At r=d>0, q=0 at θ=π/2, slot direction undefined; reject full cycle. For CSL r=d>0 the coincident pose is θ=3π/2. Neither is a regular ram reversal.

### 2.4 Timing, inverse design and outputs (M05-C04)

For constant positive ω, Δt=Δθ/ω. Define a=α in CSL or δ in WH. For nonzero stroke:
 
T_c=(π+2a)/ω, T_r=(π−2a)/ω, Q=T_c/T_r=(π+2a)/(π−2a).
 
T_c+T_r=T. Both distances are S. Mean speed magnitudes S/T_c and S/T_r; ratio of return to cutting mean speed is Q (signed mean velocities −S/T_c and +S/T_r). No implication that instantaneous ram velocity is constant. If ω changes over the cycle, times are integrals of dθ/ω(θ); angular ratio alone is insufficient. For target Q≥1 solve a=(π/2)(Q−1)/(Q+1) and k=sin a. CSL choose r=d k; WH choose d=r k. Valid Q interval WH [1,3.882031453654]; CSL nonzero Q≥(π+2asin(.01))/(π−2asin(.01)) and ≤3.882031453654; Q=1 not achievable as a nonzero CSL stroke in this selected family. No general claim about all quick-return mechanisms. F03: original driver-circle/angle diagram; for each mode show radial arrows at the analytic θmax and θmin, colour/pattern longer CCW cutting arc and shorter CCW return arc, include θ=0 reference and seam. Angle arcs are driver angles, not angle of lever swing. Original F01/F02/F03 generated only from anchors/events.

| Quantity (candidate keys) | Definition / SI unit | Display |
|---|---|---|
| O,C,B,P,R (x,y pairs) | model-owned anchor coordinates, m; ground O,C, guide h | mm, 2 decimals in table |
| slotDistance | ρ positive from O toward B, m | mm, 2 decimals |
| slotDistanceMin/Max | CSL d∓r; WH r∓d, m | mm, 2 decimals |
| slotAngle | atan2(q_y,q_x), rad in [−π,π); q points toward B, WH OP opposite | deg, 2 decimals; not plotted as continuous angle |
| ramX, displacement | x absolute, x−x_min respectively, m; displacement nonnegative, never distance travelled | mm, 2 decimals |
| ramMin/Max, stroke | actual extreme x and S, m | mm, 2 decimals |
| theta, thetaMax/Min | cursor θ and true reversal angles, rad; events canonical [0,2π), query may include 2π | deg, 2 decimals |
| cutAngle/returnAngle | positive driver-angle magnitudes, rad | deg, 2 decimals |
| elapsed, period, cutTime/returnTime | time from θ=0, T, T_c,T_r, s | s, 4 decimals |
| ratio | cutting time / return time, dimensionless | 3 decimals |
| meanCutVelocity/meanReturnVelocity | signed −S/T_c, +S/T_r, m/s | m/s, 4 decimals |
| phase, direction | cutting / returning / reversal-max / reversal-min / stationary; direction −x,+x,zero at reversal, stationary | named text, not colour only |
| geometry metadata | h, k, gmax, branch right, slot ray, assumptions; closure residuals optional advanced | full SI in export |

All applicable numeric outputs use S2 Numeric; zero CSL stroke remains valid and timing/angle/event/mean-speed quantities explicitly underdetermined with reason "No distinct strokes at zero crank radius"; θmax/Min absent with applicability metadata (no unique reversal); phase stationary. No null shown as zero. WH zero separation remains valid with 180° halves. Query validation finite θ∈[0,2π], out-of-range invalid-input; do not silently wrap external queries. Internally playback advances modulo 2π, endpoints identical pose, but elapsed=0 vs T at endpoint, and seam event for WH d=0 θmin=0 is labelled reversal both at 0 and 2π. Canonical atan2 half-open; angle is a direction, not cumulative rotation. At exact reversal, classify event with angular comparison ≤1e−10 rad solely to handle arithmetic roundoff; use actual query pose and coordinate, not snap data. At other poses compute directed modular distance from θmax: 0<distance<cutAngle is cutting, remaining open interval returning. At zero S no event or division.

Algorithm: strict model metadata/parameter schema → validate cross constraints → compute analytic extrema/timing once → immutable run → evaluate same point geometry for each cursor or sample. Norm with hypot; reject ρ≤0; positive branch requires positive rod radicand. If computed invalid radicand/ρ despite admitted domain, report singular or infeasible/numerical failure, do not force real output by clipping. No iterative runtime root search required; bounded O(1) point evaluation. Full revolution sample base 1° inclusive endpoints (361); insert both exact analytic event angles sorted unique (deduplicate within 1e−10 rad, prefer event; preserve 0 and 2π), max 363. No curve interpolation for numeric readout, assessment, saved pose or extrema; straight connecting segments for display only. Plot/export use same base plus events; full-precision SI. Convergence checks compare base grids 1°, 0.5°, 0.25° plus events (max 1443) in tests, not runtime adaptation. Event exact extrema must be independent of sample step; periodic closure and monotonic phases checked. Exact point query at any valid cursor, 1° keyboard step; endpoint steps clamp cursor (not input) at 0/360 while playing wraps. Run never inferred from a rendered pixel. Fixed candidate solverConfig keys sampleStepRad=π/180, eventPolicy='analytic-insert-v1'; reject other values/unknown keys pending schema approval. No worker proposed for analytic small sweep; test actual Q2 before adopting.

Acceptance tolerances: position/length/displacement atol 1e−10 m + rtol 1e−8; time atol 1e−10 s + rtol 1e−8; angle magnitude atol 1e−9 rad + rtol 1e−8 (cyclic difference for orientation/events); ratio atol 1e−10 + rtol 1e−8; mean velocities atol 1e−9 m/s + rtol 1e−8; seam position ≤1e−10 m; closure residual each dimensionless ≤1e−9. Normalize crank length residual by max(d,r), tip length by L, slot collinearity by Lρ, rod length by ℓ; guide residual by max(L,ℓ); θ intervals sum 2π and times sum T within corresponding tolerances. Separate human answer tolerances below. No graphical screen-measurement tolerance used to mask analytic error.

## 3. Teaching content and experiment design

Six canonical sections, stable local subtopics below. Actual original candidate content, not runtime; later Phase B may move approved learner-facing blocks to versioned draft/content.md by exact reference without a second SSOT. Learner-facing text excludes internal IDs, audit terminology and release claims.

### Introduction (M05-I01)

A shaper removes material when its tool travels through a workpiece. On the way back it is idle. If the cutting and return paths are the same length, can the machine spend less time returning without speeding up its motor? You will compare two ways of connecting a rotating crank to a reciprocating ram and find the geometry that produces the required timing.

Refresher: a crank makes a full turn; a rocker swings through a limited angle; a sliding pair allows relative motion along one line; a turning pair permits rotation around a pin. A pin travelling on a circle does not imply that a point connected through a sliding block moves with the same angle. One revolution is 360° or 2π rad. At N rpm each revolution takes 60/N seconds. A straight-line stroke is the distance between the ram's two extreme positions. Start by tracing the fixed centres in F01 and F02. After this lesson you should be able to identify their moving parts, calculate stroke and timing, and choose a geometry for a desired quick-return ratio.

### Concepts (M05-C01…C04)

Use the explanations and derivations in section 2 in this order: identify the fixed pivots, follow the block, distinguish rod pivot from block, locate actual ram endpoints, then measure driver angles. In the rocking mechanism the pivot sits outside the circle; imagine the two lines drawn from that pivot that just touch the circle. The slotted arm cannot swing farther than these lines. The selected ram linkage then reaches its ends at the same configurations. In the rotating-slot mechanism the pivot sits inside the circle. Follow the block through a full turn: the slot direction goes all the way around. The ram reaches its ends when the rod pivot is on the horizontal guide, not at tangent lines. F01/F02 annotated labels identify O, C, B, P and R and ground. F03 compares unequal driver arcs. Put a finger on the motor crank and count degrees, not the angle swept by the slotted member.

Prediction: if the motor turns twice as fast without changing any length, will the ratio change? It will not: both stroke times halve. Another prediction: if the ram travels 100 mm in each direction, why can one return be quicker? A shorter return time implies a greater average speed magnitude, not a shorter travel. The ratio is always defined as cutting time divided by return time here. Show equation, angle convention and units next to each result; never use the reciprocal without naming it.

### Experiment (M05-E01)

Guided mode begins paused at θ=0. Prediction is not scored; require explicit recorded answer and reveal only after committing prediction. Show original diagram with fixed centres and motion arrows; no hidden calculation in renderer. Each activity has accessible numeric equivalents; observation capture must be explicit, valid and paused. Hints: first conceptual, then where to inspect, then numeric substitution after learner requests it. Retry without penalty; use task-matching runs rather than visits as evidence.

| Task and prerequisite | Learner-facing task, exact starting state and actions | Observations, completion and feedback |
|---|---|---|
| M05-A001 / LO1; joint refresher | "Find the crank centre and the pivot of the slotted member. Predict whether the slot rocks or turns fully." Start CSL F-C1 at θ=0. Identify O,C,B,P,R by labelled keyboard choices; step to both reversal markers and play one full cycle, or inspect exact event/end queries. Switch WH F-W1, repeat, including quarter-turns. | Save two paused captures with distinct model IDs and a completed classification. Accept O fixed slot pivot, C fixed crank centre, B sliding block, P fixed-radius pin, R translating ram; CSL outside/rocking, WH inside/rotating. Feedback: B and P are not the same point; if confused, highlight block on line OP and show signed side. Transfer: classify an unfamiliar sketch with internal pivot. |
| M05-A002 / LO2; A001 or refresher | "Will the return take less time even though the distance is the same? Find both endpoints and record the times." Start CSL F-C1. Use endpoint buttons and compare ram coordinates, driver arcs and durations. Change only r from 120 to 150 mm, save valid paused run; reset and change speed 60→120 rpm, capture. | First case S=160 mm, Q≈1.710; r=150 gives k=.5, S=200 mm, Q=2, T_c=2/3 s, T_r=1/3 s. Doubled speed gives S unchanged, Q unchanged, times half. Completion: three exact parameter snapshots and correct explanation (both distances equal; driver-angle magnitudes unequal; speed changes times but not ratio). Human numeric check stroke ±0.1 mm, Q ±.005, times ±.002 s. If ratio inverted, prompt to name numerator. Transfer: predict effect of speed before checking. |
| M05-A003 / LO3; A001/A002 or equivalent | "Design both mechanisms for cutting time twice return time. Compare their strokes." Start paused at θ=0 in CSL with d=200, r=120, L=180, ℓ=270 mm, N=30; choose only r. Start paused at θ=0 in WH with d=50, r=80, L=50, ℓ=120 mm, N=30; choose only d. Both starting geometries are valid, not the answer. Use inverse relation or experiment. Open exact target F-C2 and F-W2 only after check/reveal. | Save two distinct valid runs with Q within .01 of 2, same speed, all fixed dimensions. Exact targets r=100 mm and d=40 mm, T_c=1.333333 s, T_r=.666667 s; S=180 and 100 mm. Explain why equal Q does not guarantee equal travel: CSL S=2Lr/d, WH S=2L. Feedback: check which length is in numerator, then target half-angle 30°. Transfer: different desired ratio in assessment. |

A002 extra case F-C1R: same F-C1 except r=.150 m, analytic S=.200 m, H=sqrt(.3²−(.2(1−sqrt(.75)))²); x_min=.198800991134158 m, x_max=.398800991134158 m, x(0)=.388698755430077 m, x(π/2)=.300 m; θmax=330°, θmin=210°, Q=2 exactly. Independently bracketed geometry and minimized actual ram displacement; stroke difference from analytic result 2.78e−17 m; coarse numerical extremum angle estimates are not fixture authority. F-C1N: same F-C1 except N=120, T=.5 s, T_c=.315494940217 s, T_r=.184505059783 s; anchors independent of speed. Independent analytic substitutions using C2 same k and C1 times; speed independence follows because position constraints contain no omega, and times scale inversely. Later runtime property fixtures must compare exact results. Explore supports all approved parameters, full diagram, comparisons and invalid recovery.

### Solve (M05-S01)

All cases original complete specifications, using same conventions and explicit guide height. Figures F01/F02/F03 with given dimensions; no copied textbook figures or automatic solution in practice. Each worked example reveals principle → geometry → substitutions → result → interpretation. Each unseen practice initially shows givens, unknowns, figure and blank answer, no solved preset until after requested reveal/check; attempts with reveal cannot count as independent mastery. Fixed authored cases only, no random generator (NA; reproducible fixed case IDs). Numbers below are rounded for explanation; section 5 fixtures retain reference precision. Tolerances for human analytical submissions: angle ±0.1°, stroke/position ±0.1 mm, time ±.002 s, Q ±.005, target dimension ±.1 mm, unless specified; units must be indicated and converted. Correct signs/direction separately. No graphical construction objective; diagrams are explanatory, not a graded graphical measurement method. L3 construction tools NA because no graphical method claimed; if faculty requires manual construction, add reviewed equal-aspect learner task before scope approval.

**M05-P001 — worked, rocking slot (LO2, F-C1; introductory).** Given d=300 mm, r=120 mm, OP=200 mm, PR=300 mm, 60 rpm, guide y=200 mm. Find both end positions, stroke, driver angles, times and Q. Identify the tangent triangle: sin α=120/300=.4, α=23.57817848°. The arm swings ±α; its pin's horizontal positions are ±80 mm and height 183.3030278 mm. Gap to guide is 16.6969722 mm; horizontal rod projection sqrt(300²−16.6969722²)=299.5349915 mm. Thus x_min=219.5349915 mm, x_max=379.5349915 mm, stroke 160 mm. Cutting angle 180+47.15635696=227.15635696°, return 132.84364304°. T=1 s, times .6309898804 s and .3690101196 s, Q=1.709952782. The return covers 160 mm in less time. Use F-C1 in lab.

**M05-P002 — unseen practice, rocking slot (LO2, F-C3; moderate).** Given d=250, r=150, L=200, ℓ=300 mm, N=60 rpm, h=L. Find S, angles, times, Q. Hint 1: draw a tangent from outside pivot; hint 2: sinα=r/d; hint 3: substitute .6. Solution α=36.86989765°, H=297.32137495 mm, extrema 177.32137495 and 417.32137495 mm, S=240 mm. Δθ_c=253.73979529°, Δθ_r=106.26020471°, times .7048327647 and .2951672353 s, Q=2.387909905. Same stroke length each way. Link exact F-C3 after check.

**M05-P003 — worked, rotating slot (LO2, F-W1; introductory).** Given d=50, r=75, L=60, ℓ=150 mm, guide through O, 60 rpm. First note O is inside the circle. Horizontal OP at reversal means B is at y=0. Thus sinδ=50/75, δ=41.81031490°. θmax=138.18968510°, θmin=41.81031490°; travel CCW through 0° to minimum is 263.62062979°, return 96.37937021°. At horizontal OP the rod is horizontal, so x_min=150−60=90 mm, x_max=150+60=210 mm. S=120 mm. T=1 s, times .7322795272 and .2677204728 s, Q=2.735239183. This model needs a fixed OP length; the sliding pin-to-tip distance is not OP. Link F-W1.

**M05-P004 — unseen practice, rotating slot (LO2, F-W3; moderate).** Given d=60, r=100, L=70, ℓ=160 mm, N=60, h=0. Find S, extrema, angles and times. Hint 1: ram reverses with OP horizontal; hint 2: sinδ=d/r; hint 3: use δ=asin(.6). Solution x_min=90, x_max=230, S=140 mm; δ=36.86989765°, angles 253.73979529° and 106.26020471°; times .7048327647 and .2951672353 s; Q=2.387909905. This has the same timing as P002 but different travel. F-W3 exact case.

**M05-P005 — worked inverse design (LO3, F-C2/F-W2; moderate).** Design Q=2 at 30 rpm with CSL d=200,L=180,ℓ=270 mm and WH r=80,L=50,ℓ=120 mm. From Q(π−2a)=π+2a, 2a(Q+1)=π(Q−1), a=30°, k=.5. Hence CSL r=100 mm; WH d=40 mm. Both satisfy .8 cap and rod ratio. Angles 240°,120°; T=2 s, T_c=4/3 s, T_r=2/3 s. CSL S=180 mm, WH S=100 mm. Same ratio and motor speed do not imply same mean ram speeds. Open F-C2 and F-W2 separately.

**M05-P006 — unseen inverse practice (LO3, F-C4/F-W4; moderate).** Q=1.8, N=60; CSL d=250,L=160,ℓ=240 mm; WH r=100,L=80,ℓ=150 mm. Find missing r and d, times and strokes. Hint 1: ratio equation; hint 2: a=(π/2)(Q−1)/(Q+1); hint 3: a=180/7° then take sine. Solution a=25.714285714°, k=.433883739118, r=108.470934779 mm, d=43.388373912 mm. Angles 231.428571429°,128.571428571°; times .642857142857 s,.357142857143 s. CSL S=138.842796518 mm, WH S=160 mm; valid. Exact ideal fixture uses irrational dimension; typed presets round to 108.471 and 43.388 mm with Q≈1.800000723 and 1.799989643 respectively, not bit-identical exact fixtures. Explicitly distinguish exact mathematical fixture and rounded learner case; display both as approximately 1.800. No grading from screen rounding.

### Assessment (M05-AS01)

One question at a time, no initial answer/hint leakage. IDs stable; accept unit-correct numeric answers, explicit independent check, retry; hints and solution reveal recorded separately. Require current valid paused case for manipulation; invalid/stale case cannot grade. Only independent correct attempts count as objective progress; revealed answers are practice, not independent mastery.

| Problem, objective, given and question | Accepted solution, tolerance and feedback |
|---|---|
| M05-P007, LO1 (F-C8/F-W8), conceptual transfer | Present original unlabelled-motion F01/F02 variants with d=200,r=160 mm and d=80,r=100 mm respectively. Ask which pivot is outside/inside, name block and slot, predict rocking or full rotation, and select why ram endpoints differ. Correct: first outside/rocking/tangent; second inside/rotation/horizontal OP; B slides and P fixed radius. Require all choices and reason, no fabricated numeric score. Hint: compare d with r and locate P relative to B. |
| M05-P008, LO2 (F-T1), timing-only independent case | Given a verified 220° cutting / 140° return partition at 40 rpm and measured/design stroke 110 mm (specified, not simulated), find Q, times and mean velocity directions/magnitudes. T=1.5 s; Q=11/7=1.57142857143, T_c=11/12=.916666666667 s, T_r=7/12=.583333333333 s; mean velocities −.120 and +.188571428571 m/s. Require Q ±.005, times ±.002 s, velocities ±.001 m/s and signs; sum angles 360°. Hint: divide both angles by 360°, multiply by period. Not a geometry preset; no invented model identity. |
| M05-P009, LO3 (F-C5/F-W5), independent design | Target Q=2.5±.01 at N=90 rpm. CSL fixed d=240,L=150,ℓ=250 mm; WH fixed r=120,L=80,ℓ=180 mm. Choose other dimension in each, commit and pause each. Explain stroke difference. Key a=38.571428571°, k=.623489801859; r=149.637552446 mm and d=74.818776223 mm, angles 257.142857143°/102.857142857°, times .476190476190/.190476190476 s; CSL S=187.046940558 mm, WH 160 mm. Accept target ratio tolerance on BOTH valid matching snapshots, fixed values exact, correct formulas and explanation; numerical stroke answers within ±.1 mm of the learner's own valid computed strokes, not the ideal values if dimensions differ within tolerance. Hint 1: isolate a; hint 2: compare ratio k; feedback: use r/d for rocking, d/r for rotating. No preset of exact answer before submission. |

### Summary (M05-SU01)

For uniform driver speed the cutting/return time ratio equals the ratio of the two driver-angle magnitudes. One revolution gives 360°. Rocking slot: r<d, α=asin(r/d), stroke 2Lr/d in our selected linkage. Rotating Whitworth: r>d, δ=asin(d/r), stroke 2L in our selected guide-through-pivot arrangement. In both, angles π±2a and times angle/ω; choose k=sin[(π/2)(Q−1)/(Q+1)]. The slot pivot and rod pin are different from the crank pin. If there is no ram travel, stroke timing is not defined. Equal times can still give nonzero travel. A change of constant speed changes actual seconds but not Q. The equations assume ideal rigid planar geometry and specific guide placement; do not apply blindly to other layouts or variable speed. Next: M06 double-slider inversions (catalogue planned, no availability claim). Printable formula/condition table and glossary: crank, slot, sliding block, ram, stroke, reversal, ratio.

## 4. Topic-specific GUI and interaction contract

2d-only U7: planar topology, tangent and horizontal event constructions, dimensioned views and timing arcs are the learning objective; extrusion cannot improve their quantitative interpretation and adds no distinct objective. No 3D assets, WebGL or camera dependencies. Use U2 simulation-first workspace, all shared controls per U3–U8/U10. Intro application→diagram→objectives/effort/refresher→Start experiment. Concepts ordered F01/F02, labelled geometry, F03, predictions. Experiment desktop task→mode selector→metrics→equal-aspect stage with compact primary displacement plot→playback→inspector→detail/observation; stage and inspector side by side at measured content ≥900 px. Mobile task/metrics/stage/playback/essential controls/plot/details/observation in DOM order. Solve given/unknown→figure→progressive reasoning→answer→exact-case link where applicable. Assessment question navigator→unseen prompt→input/check/hint→feedback; preserve unanswered input returning from Experiment. Summary compact table/print. No visible internal identifiers or audit language in learner interface.

Controls: model segmented choice CSL/Whitworth (changing model commits its own default or explicitly selected preset; never reinterpret dimensions across modes). Guided A001 mode and event controls only; A002 exposes r and N; A003 shows only design dimension for selected model plus fixed read-only values. Explore shows d,r,L,ℓ,N with numeric+slider per section 2 domains. Unit suffix, range and step visible; every committed valid edit recomputes one new immutable run; identical snapshots may reuse; incomplete/invalid edit pauses, previous run labelled "Previous result — correct the dimensions to calculate a new result"; no current grading/export. Diagnostic messages: "The crank pin meets the slot pivot during the cycle; slot direction is undefined." / "This pivot position belongs to a different mechanism configuration." / "The rod cannot reach the ram guide for the full cycle." / "The rod becomes tangent to the guide; the two assembly branches meet." / "Choose a dimension ratio within the supported range." / "Enter a finite value within the stated range." Show fields/remedy. Zero CSL: "The crank radius is zero. The ram does not travel; cutting and return times are not defined." WH d=0: "Both strokes take the same time." Show previous run only in history; current scene removed on rejected full cycle. Reset restores all effective default/preset dimensions and θ=0 paused. Undo per U4 30-case history, exact prior cursor. On valid edit preserve θ since both domains full; mode switch/preset explicit reset; no nearest-feasible tie needed (no partial run). On navigation/hidden-tab/unmount pause. No autonomous playback until user activates, reduced-motion respected.

Stage: O,C fixed ground markers/hatch; crank input token blue solid; slot secondary token teal with double outline; block square centred B; rod contrasting secondary link with distinguishable dashed label leaders; output ram token violet with horizontal guide. Marked path/angle arc token; cutting solid/return dashed with names; arrow along −x or +x, not at reversal. F01 slot visible on B ray, F02 opposite arm OP visible through pivot; dimension lines d,r,L,ℓ,h; labels O,C,B,P,R and +x,+y, θ. Optional layers dimensions, paths, timing arcs, axis/grid (display-only). Equal aspect, stable envelope from complete model bounding anchors and ram guide extents, include 24 px label margin, no geometry jitter. Fit/zoom/pan display-only and keyboard equivalent; no physical thickness inference. Text equivalent names fixed centres, slot ray/rotation and current coordinates/phase; figure labels accessible, not colour only. No collision simulation or 3D. 

Metrics four: stroke (mm), cutting time, return time, Q. Secondary result table: angle magnitudes, endpoints, current driver angle/time/ram position, slot distance, derived k, phase and signed mean velocities; full anchors/assumptions in advanced. Plot x-axis driver θ 0–360°; y-axis displacement x−x_min in mm, zero baseline, range includes extrema, expand constant zero axis with labelled fixed scale (not artificial stroke). Draw exact reversal markers and phase-labelled intervals crossing seam; no interpolated current values. Optional table time column θ/ω; no incompatible axes or simulated velocity curve. Current cursor same across plot/diagram/table; exact query on click/scrub, keyboard numeric θ entry 0–360° (0.01° fine), ±1° step, jump to maximum/minimum buttons only for nonzero stroke, reset. Sample endpoint 360 distinct elapsed, same pose. Rate choices 0.25×,0.5×,1×,2× display speed, default 1× physical elapsed; while playing advance by ω times elapsed display seconds times rate, no refresh-rate-dependent physics. Playback may skip frames but exact event markers remain accessible; no requirement to pause at normal reversal; cursor phase is current query, not an animation approximation. For zero stroke permit driver-angle cursor inspection but disable play with explanation stationary geometry; no reversal buttons or bogus arcs. No invalid gaps inside admitted full-cycle domains; rejected runs have no current plot, external invalid query explicit error. If later partial intervals approved, U4 gaps/event stop require separate version.

Compare: immutable saved/reference run A and current valid B, show exact changed inputs and both model labels. Plot shared independent θ and displacement units, common y scale; explicitly absolute driver angle (not phase-aligned), different event markers; independent exact cursors queried at same θ on both; compare table shows each own extrema/time ratio and speed. No stale B promoted after invalid edit. Save actual paused capture with model ID/runId, cursor, prediction, separately typed observation/explanation, task ID, content/schema/model version, timestamp; distinguish same run at two cursors. Observation rules section 3 and U5/E1; no grade from view or prediction. JSON backup and CSV table of sample rows (theta_rad, elapsed_s, ram_x_m, displacement_m, slot_distance_m, anchor coordinates in m, phase, quantity status/reason, model metadata companion JSON); E2 full precision, inputs/hidden h/k and solver configuration, build identity, no DOM scraping; zero stroke undefined cycle metrics explicit null status in JSON, no fabricated numbers in CSV summary. Print diagram, assumptions, case, computed results and typed observations; no measured experiment or certificate. Reimport validated schema and re-solve, reject invalid/unsupported; read-only historical versions if not supported. Evidence adapters must not duplicate science. Accessibility per U6; exact table and named buttons are alternative to animation/drag. No construction palette or no-op controls.

## 5. Verification cases and source approval

Independent numerical execution 2026-12-04, local non-runtime Python (NumPy 2.3.5/SciPy 1.17.0; mpmath 60 decimal digits). No production solver exists. First reference solves the geometry using independent quadratic line-circle and rod-circle intersections (select sign of z, larger x root), minimizes actual x over coarse-bracketed cycle to locate extremes, and samples base grids. Second reference solves nonlinear constraints directly with high precision and stationarity of x by centred difference h=1e−20 rad, using broad numerical seeds rather than analytical event formulas (CSL max seeds 5.6,6.1 rad, min 3.4,4.1; WH max 2.5,3.1, min .3,.8; canonicalize modulo 2π). Third independently bracket-solves scalar constraints on nested grids via brentq (xtol=1e−15), checks normalized residuals, seam and monotonic phase. Reproducibility pseudocode (not runtime or executable repo tests):
 
1. For each θ construct B from C and driver radius. Solve |zB|²−L²=0 on positive interval [0,2L/|B|] for CSL, negate for WH. Set P=zB.
2. Solve (x−P_x)²+(h−P_y)²−ℓ²=0 on [P_x,P_x+2ℓ], select x>P_x.
3. Locate min/max of x with sampled bracketing, refine by stationarity using high-precision centred difference and root solve; do not use production closed-form event function. Determine directed CCW angle from max to min by modular subtraction, rest of revolution return. Divide by ω. Check roots by residuals and compare to section 2.
4. At each nested grid 360,720,1440 intervals inclusive, compute actual sample extrema, compare analytic S and event evaluations, check phase direction on 181 samples per interval and exact seam. Reference scripts were executed locally, not committed per Phase A; independent reviewer must reproduce before approval.

Actual results: 14 parameter cases (including zero, domain-edge, inverse and assessment designs), 35,322 base-grid poses independently bracket-solved. Maximum normalized constraint residual 2.5232341469e−15; maximum seam difference 2.0816681712e−17 m; max exact-event stroke difference from formula 5.5511151231e−17 m. Phase monotonicity checks passed for 13 nonzero-stroke cases; stationary C0 constant. Worst sampled-only stroke errors at 1°, .5°, .25° respectively 5.2640738927e−6, 1.1169905779e−6, 6.3234292752e−7 m (not claims of uniform convergence order; exact event insertion eliminates missed extrema). Ordinary double precision minimization showed angle discrepancies up to 5.63e−8 rad; high-precision stationarity reference used for event fixtures below, not loose minimization outputs. Additional executed reference checks: scalar bracketing at 361 angles per scaled C1/W1 pair confirmed ram-x scaling by 1.5 with maximum errors 1.67e−16 m and 1.12e−16 m respectively. Independent boundary geometry evaluations gave pin-to-pivot norm 5.51e−17 m (F-I1 at 270°) and 4.60e−18 m (F-I2 at 90°), consistent with exact coincidence; guide gaps .060 m for F-I6/I7 and .072 m for F-I9/I10, confirming unreachable rod for shorter lengths and coincident rod-guide intersections at mathematical equality (F-I10 x=.144 m). These are independent geometric checks, not executed API status tests. C1R actual geometric extrema checked separately as above. Exact rational arithmetic for F-T1 gave T_c=11/12 s, T_r=7/12 s, Q=11/7, signed mean speeds −3/25 and 33/175 m/s. No production verification or independent human approval inferred.

### Fixture data

All effective dimensions in m; N in rpm for readability (effective omega=2πN/60 exactly); h per mode; right assembly, CCW, grid and convention section 2. Each F-* row queries θ=0,π/2 and full cycle including analytic extrema, periodic seam. All valid except designated invalid cases. C4/W4 and C5/W5 exact ideal dimensions as symbolic values; typed round-off cases tested separately. Expected tables independently calculated, rounded to ≥10 significant digits; angles in degrees convert to rad for SI comparison. Tolerances section 2. Model versions both candidate 0.1.0.

| Fixture | mode | d | r | L | ℓ | N | purpose |
|---|---|---:|---:|---:|---:|---:|---|
| F-C1 | CSL | .300 | .120 | .200 | .300 | 60 | nominal/source-style timing |
| F-C2 | CSL | .200 | .100 | .180 | .270 | 30 | inverse design |
| F-C3 | CSL | .250 | .150 | .200 | .300 | 60 | unseen |
| F-C4 | CSL | .250 | .250 sin(π/7) | .160 | .240 | 60 | inverse practice |
| F-C5 | CSL | .240 | .240 sin(3π/14) | .150 | .250 | 90 | assessment |
| F-C0 | CSL | .200 | 0 | .180 | .270 | 30 | zero stroke |
| F-C8 | CSL | .200 | .160 | .180 | .198 | 120 | inclusive domain edge |
| F-W1 | WH | .050 | .075 | .060 | .150 | 60 | nominal/source-style timing |
| F-W2 | WH | .040 | .080 | .050 | .120 | 30 | inverse design |
| F-W3 | WH | .060 | .100 | .070 | .160 | 60 | unseen |
| F-W4 | WH | .100 sin(π/7) | .100 | .080 | .150 | 60 | inverse practice |
| F-W5 | WH | .120 sin(3π/14) | .120 | .080 | .180 | 90 | assessment |
| F-W0 | WH | 0 | .100 | .080 | .150 | 60 | equal times with nonzero travel |
| F-W8 | WH | .080 | .100 | .080 | .088 | 120 | inclusive domain edge |

| Fixture | x_min m | x_max m | S m | θmax deg | θmin deg | x(0) m | x(π/2) m |
|---|---:|---:|---:|---:|---:|---:|---:|
| F-C1 | .219534991477279 | .379534991477279 | .16 | 336.421821521798 | 203.578178478202 | .373936902287791 | .300 |
| F-C2 | .178920892020742 | .358920892020742 | .18 | 330 | 210 | .349828879887069 | .270 |
| F-C3 | .177321374946370 | .417321374946370 | .24 | 323.130102354156 | 216.869897645844 | .401542197800344 | .300 |
| F-C4 | .170054981730558 | .308897778248177 | .138842796517619 | 334.285714285714 | 205.714285714286 | .303320789525547 | .240 |
| F-C5 | .154325387301879 | .341372327859499 | .187046940557620 | 321.428571428571 | 218.571428571429 | .328327579320614 | .250 |
| F-C0 | .270 | .270 | 0 | undefined | undefined | .270 | .270 |
| F-C8 | .0404451137872728 | .328445113787273 | .288 | 306.869897645844 | 233.130102354156 | .306476552637638 | .198 |
| F-W1 | .090 | .210 | .12 | 138.189685104221 | 41.8103148957786 | .0963380765934908 | .137477270848675 |
| F-W2 | .070 | .170 | .10 | 150 | 30 | .0731769016755202 | .109087121146357 |
| F-W3 | .090 | .230 | .14 | 143.130102354156 | 36.869897645844 | .0958695014238077 | .1438749456993816 |
| F-W4 | .070 | .230 | .16 | 154.285714285714 | 25.7142857142857 | .0731914969270590 | .126885775404495 |
| F-W5 | .100 | .260 | .16 | 141.428571428571 | 38.5714285714286 | .107066936971138 | .161245154965971 |
| F-W0 | .070 | .230 | .16 | 180 | 0 | .070 | .126885775404495 |
| F-W8 | .008 | .168 | .16 | 126.869897645844 | 53.13010235415599 | .0099628017409701 | .0366606055596467 |

| Fixture | cutting deg | return deg | Q | T_c s | T_r s |
|---|---:|---:|---:|---:|---:|
| F-C1 | 227.156356956404 | 132.843643043596 | 1.70995278172141 | .630989880434455 | .369010119565545 |
| F-C2/F-W2 | 240 | 120 | 2 | 1.33333333333333 | .666666666666667 |
| F-C3/F-W3 | 253.739795291688 | 106.260204708312 | 2.38790990463657 | .704832764699133 | .295167235300867 |
| F-C4/F-W4 | 231.428571428571 | 128.571428571429 | 1.8 | .642857142857143 | .357142857142857 |
| F-C5/F-W5 | 257.142857142857 | 102.857142857143 | 2.5 | .476190476190476 | .190476190476190 |
| F-C0 | undefined | undefined | undefined | undefined | undefined |
| F-C8/F-W8 | 286.260204708312 | 73.739795291688 | 3.88203145365362 | .397583617650433 | .102416382349567 |
| F-W1 | 263.620629791557 | 96.3793702084428 | 2.73523918263230 | .732279527198770 | .267720472801230 |
| F-W0 | 180 | 180 | 1 | .5 | .5 |

F-T1 independent arithmetic 220+140=360°, 220/140=11/7, exact P008 results in section 3. C1R independent extrema and C1N analytical property cases section 3; required runtime checks not yet executed. Additional signed anchor fixture at θ=0, C1: O=(0,0), C=(0,.3), B=(.12,.3), ρ=sqrt(.1044), P=(.2*.12/ρ,.2*.3/ρ), R=(.373936902287791,.2); W1: C=(0,−.05), B=(.075,−.05), ρ=sqrt(.008125), P=(−.06*.075/ρ,.06*.05/ρ), R=(.0963380765934908,0). Check dot sign P·B and lengths, not screen likeness. Fixture analytic event phase at θ=0 both defaults cutting, at θmin reversal-min, θmax reversal-max, at θmin+small positive within return interval returning; W0 at θ=0/2π reversal-min. At θ=π/2 C1 cutting, W1 returning. Verify default slot distance extrema .18/.42 m for C1, .025/.125 m for W1; mean speeds derived from independently determined stroke and times; compare all applicable outputs including period and displacement.

Boundary/status fixtures (independent mathematical expectations; selected geometric boundary checks actually executed above, no runtime executed; use base named fixture with only specified changes):
 
| ID | input/query delta | expected |
|---|---|---|
| F-I1 | C1 r=.300 | singular; B=O at 270°, no admitted run |
| F-I2 | W1 d=.075 | singular; B=O at 90°, no admitted run |
| F-I3 | C1 r=.350; separate W1 d=.080 | unsupported reversed pivot regime |
| F-I4 | C1 r=.270; separate W1 d=.065 | unsupported k>.8, not silently clamped |
| F-I5 | C1 r=.001 | unsupported nonzero k<.01 |
| F-I6 | W1 ℓ=.050 | infeasible for full cycle: gmax=.060 |
| F-I7 | W1 ℓ=.060 | singular rod-guide tangent; branch meeting at vertical OP |
| F-I8 | W1 ℓ=.063; separate C1 ℓ=.610 | unsupported rod ratio |
| F-I9 | C8 ℓ=.050 | infeasible: gmax=.072 |
| F-I10 | C8 ℓ=.072 (mathematical equality; compute gmax from same exact input) | singular rod-guide tangent; see equality caveat below |
| F-I11 | any missing/unknown/nonfinite key, negative r, ω=0, invalid schema/modelVersion/config | invalid-input, no current run |
| F-I12 | valid C1 query θ=−.01,2π+.01,NaN separately | invalid-input; no current query data |
| F-P1 | C1N double speed; C1R change r; same θ for C1/C1N | identical anchors and stroke for speed-only change, half durations, same ratio; r change independent relation |
| F-P2 | scale C1 or W1 all lengths by 1.5 (within bounds), same N/θ | positions/stroke/slot distances scale by 1.5, angles/times/Q unchanged |
| F-P3 | all admitted cases, three nested grids + inserted events | exact event extrema unaffected, closure, monotonic phases, full seam and duration partition |
| F-P4 | C4 and W4 rounded UI inputs specified P006 | valid and within target .01; not same snapshot as ideal fixture |

For F-I10 compute gmax in the model's documented expression from canonical inputs for exact floating equality, not a decimal that differs by a last bit; test immediately below/above separately. A below/above-bound numerical rounding discrepancy may affect diagnostic subclassification only at representational equality; no such case admitted under ℓ≥1.1L. Production tests must demonstrate deterministic distinction and no false valid data. Energy/force conservation NA: kinematic model with no force or energy outputs. Exact/approx comparison NA: no approximate motion model; graphical sampling vs exact event comparison performed.

Browser scenarios to execute only in authorized T3: all six routes in both build modes with eligible manifest; A001 first-run paused identification and both mode topology; A002 valid parameter edit/invalid drafts and recovery/reset/undo; actual θ plot/table/diagram/export identity, exact endpoint events and zero CSL; A003 comparison/save both cases, invalid comparison blocks current export; P002/P004 unseen practice check/reveal and P009 independent design (no answer leakage, stale run rejected); keyboard-only mode/fields/scrub/event buttons, screen reader quantities, reduced motion, 320 px/mobile with stage/labels no overflow, desktop essential controls U2; notebook save same run at distinct cursors, reload/import re-solve/CSV reparse, failure handling; F-I1/I2 singular diagnostics and W0 seam. No screenshot or browser claim before real tests.

| Objective | Activity | Assessment | Reference and later test mapping |
|---|---|---|---|
| LO1 | A001 | P007 | F-C1,W1,C8,W8,I1,I2; model anchor/ray and first-run browser |
| LO2 | A002 | P008 | F-C1,C3,W1,W3,T1,C0,W0,P1,P3; model/time partition, event, plot and export tests |
| LO3 | A003 | P009 | F-C2,W2,C4,W4,C5,W5,P2,P4,I3–I12; valid design, invalid recovery and assessment/evidence tests |

Rights/source and science: source inspection and independent numerical computations executed, not final faculty qualification. Historical original answers preserved privately; P001/P003 candidate corrected/replacement material requires reviewer signoff. No claim that source licences or original authored-content licence approved.

## 6. Implementation and readiness

Only this SSOT edited in Phase A. Phase B after explicit scope acceptance may author versioned draft/content.md, optional pure-data draft/fixtures.json, cleared original assets/ and permissible reference/ locators; retain this sole normative SSOT. No runtime until sequential Q3/Q4 predecessor and M05 scope/rights approval. Proposed eventual topic-local topic.ts (metadata), lesson.ts (structured reviewed content), model.ts (distinct owner loops and model-neutral adapter), Lab.tsx (views), evidence.ts only if needed for model-specific assessment/evidence, assets/ original diagrams as needed, tests/ independent reference, fixture, model/content/browser. No separate manifest specification. Reuse shared S2/S3 session, plotting, E1/E2 and validation interfaces only after their approved availability. Candidate public API: strict validate(rawSI), solve(snapshot), query(admittedRun,thetaSI); outputs section 2, no upstream science dependency. Shared need: event marker/cursor and numeric comparison capability if existing components cannot support it; seek master approval before modifying shared contracts. No new package or worker proposed. No lock changes.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | Phase A substantive candidate; 14 reference cases, residual/refinement evidence above; owner and independent faculty/science reviewer not yet approved; reproduce reference and resolve source stroke ambiguity or approve replacement |
| Source/rights and faculty content review | BLOCKED | Relevant private notes inspected, no clearance; formal syllabus, reviewer, diagrams/content and source discrepancy approval pending |
| Scientific and content tests | BLOCKED | No runtime or executable tests committed; independent numeric checks executed but not production qualification; all fixture/answer/browser assertions require later implementation and execution |
| Integrated browser/UX/accessibility | BLOCKED | No implementation, screenshots, accessibility/manual/device evidence |
| Performance/security/export | BLOCKED | No production build, actual headers, device performance or evidence round-trip |
| Candidate approval and release smoke | BLOCKED | Not ready, not release-enabled, not deployed; no Actions run or artifacts |
| 3D qualification | NA | 2d-only policy proposed; no 3D objective or assets |

Development baseline and master approval identities in header. Topic commit is the Git commit carrying this revision (do not self-reference its hash). Topic/model/content versions remain candidate; no approved topic commit, lock change, reviewer, CI run, artifact checksum, evaluation/public URL, rollback target or release record for M05. Prior platform preview is not evidence for M05. All gate decisions external to authoring remain open. Stop at Phase A for owner scope review, including specific geometry choices (fixed h, restricted k/rod domain, right assembly, −x cutting convention and zero cases). Repository preflight verified the current tree contains no tracked DOC/DOCX/PDF/PPT/PPTX source, M05 history consists of the bootstrap before this work, and all six workflow triggers exclude content/m05 updates; full repository-wide historical rights/secret audit remains a coordinator gate, not asserted by this topic-local inspection. No Phase B without explicit acceptance. M01 F05 and sequential predecessor gates unchanged.

## Central academic review hardening (4 December 2026)

This review increment is a draft, not an approval or a new production gate. Original author branch and reference evidence remain intact; central numerical spot-checks and their limitations are recorded in [review ledger](../../docs/MECHANISMS_REVIEW.md). Only accepted topic/model versions may be used in future T2. Reference calculations performed by an author or central AI are not independent faculty signoff. Any observation of an invalid or unsupported case records diagnostic status only, not a valid scientific pose or earned numerical credit. During Phase B keep a concise learner-facing path with advanced proof and edge cases optional, preserve exact problem IDs/keys, use only original cleared diagrams, and keep answer overlays unavailable until explicit reveal. Owner review, independent scientific/faculty reviewer, rights/syllabus disposition and applicable Q4 gates remain BLOCKED.
**M05 — geometry-specific timing and source replacement.** The source Whitworth pin-to-tip dimension is ambiguous; do not interpret it as fixed OP or adopt the original stroke answer as a verified fixture. Use the explicitly dimensioned original F-W1 and its original practice variants; retain historical source discrepancy privately and require reviewer approval of replacement, not a reconstructed measurement. Keep independent checks of actual extrema for each mechanism (CSL tangency versus WH horizontal arm), equal stroke distance, longer cutting arc under the declared −x/CCW convention, and the stationary CSL versus equal-time WH zero cases. Verify numerical target-ratio answers against the learner's admitted continuous dimensions, not the ideal inverse values when entry is rounded. On every mode switch preserve only explicitly compatible fields and label fixed guide heights; do not use M04 slider-crank position as a proxy for either slot topology.
