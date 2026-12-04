# M04 — Single-slider crank inversions

Revision 0.2-phase-a | Status: draft; T0 technical intake partially complete, T1 candidate for scope review | Date: 2026-12-04 | Reviewer: pending
Master v0.9 scoped approval commit 9d1650b89e953338ab0683c961940ea8b42be85e; authoring baseline 553a49a2f4c7564d15c1b1cfc318a47d62aead02, master blob d572d394dee2c0eaab2458b838c41de24042039f. This is the sole topic SSOT; no approval, runtime implementation or release implied. Master P2/P3, L1–L4, S1–S5, U1–U10, E1/E2, Q1–Q4 apply.

## 1. Learning scope and sources

Mechanisms family; N/R1 provisional core; proposed 50 minutes (5 introduction, 10 concepts, 15 experiment, 12 solve, 6 assessment, 2 summary). Proposed learning prerequisites M01 (rigid links, R/P pairs, relative motion), M02 (nominal planar mobility), basic right-triangle geometry, signed Cartesian coordinates and degrees/radians. Neither upstream topic is released; refresher below does not waive prerequisite approval. M03 not a numerical dependency. M04 owns position and assembly of this RRRP chain; no runtime model import proposed from M01/M02 because their concepts, not their particular numerical models, are needed. Candidate downstream consumers M05 only if a genuinely matching subchain exists, K02/K06/D01 for the centered/offset position API, subject to each topic's scope and approval; no API version frozen.

Objectives:
- LO1: identify the fixed member, three revolute pairs and one prismatic pair in each inversion and distinguish relative from absolute motion (A001, P001/P002, P011).
- LO2: calculate a signed slider position and identify the assembly root and dead centres for a centered or offset guide (A002, P003–P006, P012/P013).
- LO3: predict piston travel, rotating versus oscillating guide behaviour and calculate positions in crank-, rod- and slider-fixed frames (A003, P007–P010, P014–P016).
- LO4: identify an infeasible pose, a branch meeting or an orientation degeneracy and explain why a full regular stroke may be undefined (A004, P017/P018, P019).

Application: a reciprocating compressor converts shaft rotation into piston travel; reversing which member is held changes the motion seen by a stationary observer. Driving question: how can the same four connections produce different machines? Transfer to pump and oscillating-cylinder mechanisms. Do not equate link numbers across textbook illustrations; use persistent topology. Distinguish a rotating cylinder from a piston rotating relative to its cylinder, a stationary slider from no relative sliding, and dead centre from loss of position assembly. Exclude quick-return ratios and ram extensions (M05), velocity/rubbing speed (K02), acceleration/Coriolis (K06/K07), forces/torque (D01), flow, combustion, valve timing, multi-cylinder phasing and collision/manufacturability.

Source register (public-safe):
- SRC-M04-01: owner-supplied teaching notes, original text and relevant embedded inversion figures, classification overview, pump, oscillating-cylinder, rotary and quick-return diagrams and adjacent worked answers inspected privately on 2026-12-04. Original filename/hash and precise page/figure locators retained in private authoring handoff, not public Git. Authorship/publication rights not demonstrated; no notes, images, copied prose, extracted source problems or source-derived assets committed.
- Source disposition: general RRRP topology and concept of grounding a different member retained as engineering facts; inconsistent member numbering in overview versus detailed examples replaced by canonical persistent identities below (do not claim a universal textbook numbering). Pump and oscillating-cylinder labels normalized by connection roles. Rotary illustration reduced to a single-cylinder idealization, not a historical machine reconstruction. Quick-return worked answers are out of scope and deferred to M05; no ram-stroke answer treated as an M04 fixture. Later velocity/acceleration exercises excluded. M04 benchmark is an independently specified analytic case, not a transcription of a source answer.
- New derivations, synthetic examples and figure instructions below are original candidate material. T0 rights/provenance and independent faculty/syllabus confirmation BLOCKED; no external approval or content license assumed.

## 2. Complete scientific model

### 2.1 Persistent topology, notation and frames (M04-C01)

Candidate model ID m04-rrrp-position, proposed version 0.1.0, convention m04-planar-ground-v1, schema 1; exact ideal planar geometry; illustrative machine labels, no approximation of position equations. Four rigid bodies: L1 guide/frame with crank pivot O and prismatic axis; L2 crank OA length r; L3 rod AB length l; L4 sliding body at B. R12 at O, R23 at A, R34 at B, P41 along guide. L4 maintains the guide orientation; B denotes the slider pin, not an arbitrary point on a piston. All four constraints persist in every inversion. Generic mobility 3(4−1)−2(4)=1 (M02 concept); this count is not proof of regularity at singular positions. Ground means zero rigid-body motion of that member, not simply a stationary joint.

| Mode key | Ground | Fixed anchors/axis | Independent angle q, positive CCW from +x | Machine interpretation |
|---|---|---|---|---|
| frame | L1 | O=(0,0), horizontal guide y=e | crank O→A | piston/cylinder |
| crank | L2 | O=(0,0), A=(r,0) | guide direction u | single-cylinder rotary idealization |
| rod | L3 | A=(0,0), B=(l,0) | A→O | oscillating cylinder when r<l |
| slider | L4 | B=(0,0), horizontal guide through B | crank O→A | pump with translating guide |

Right-handed planar +x right,+y up, +z out of plane. u(a)=(cos a,sin a), J(x,y)=(-y,x). Lengths SI metres, angles radians; degree display only. Ground-relative angle conventions are different in each mode; changing ground is not a promise of the same numerical input phase. Angles of links defined by their directed axes; principal angles atan2 in (−π,π], convert −π to +π, not evidence of physical discontinuity at display wrap. All q in [0,2π] inclusive with periodic seam; q=0 and 2π identical physical configuration if feasible. No physical speed/time input: angle-driven quasi-static inspection, no speed-dependent claim.

### 2.2 Inputs and domains (M04-C02)

Every effective parameter is in the immutable snapshot. Default frame preset r=.05, l=.15, e=0, branch=+1; cursor q=0. For other modes retain lengths on compatible explicit mode switch, reset q=0 and set newly applicable branch +1; incompatible offset is explicitly reset to zero with notice. Undo restores previous snapshot and cursor. No silent conversion of branch or hidden values.

| Key | Meaning | SI allowed inclusive | Display / step / default |
|---|---|---|---|
| mode | fixed-member variant | frame, crank, rod, slider | select; frame |
| r | OA distance | .020–.120 m | 20–120 mm / 1 mm / 50 |
| l | AB distance | .040–.300 m | 40–300 mm / 1 mm / 150 |
| e | signed axis y offset from O | frame −.080 to +.080 m; other modes exactly 0 | −80–80 mm / 1 mm / 0 |
| branch | signed projection of B−A on guide | frame/crank/slider ±1; rod exactly +1 | positive/negative root; +1 |
| q (cursor, not parameter) | angle of selected input | 0–2π rad | 0–360° / 1° step / 0° |

Numeric commit may use finer resolution within bounds; degrees ×π/180, mm /1000. Domain checks: all finite, strict keys/enums, reject unsupported nonzero e or negative rod branch, unsupported schema/convention/model/version and unknown solverConfig keys. Config fixed empty record; grid policy is versioned model constant. No arbitrary physical geometry beyond these ideal infinite guide models. Physical positive-side engine examples use + branch with l>r+|e|; other assemblies are mathematical examples, not necessarily constructible real machines. Negative root is the opposite projection, not necessarily negative position for all dimensions. r,l positive by domain, zero offset supported; zero-length links invalid. Rod mode adopts guide from O towards B (positive s), not the alternate reversed-axis chart. No toggling root through a meeting automatically.

### 2.3 Frame fixed — centered and offset

Set A=r u(q), guide origin F=(0,e), B=F+x(1,0). Length constraint |B−A|²=l² gives (x−r cos q)²+(e−r sin q)²=l². Set h=e−r sin q (m), D=l²−h² (m²). Thus
x=r cos q+b sqrt(D), b=±1.
For e=0 this becomes r cos q±sqrt(l²−r²sin²q). Rod orientation atan2(h,x−r cos q), slider relative guide coordinate s=x; crank orientation q; guide and slider orientations 0. F is an axis origin, not an extra joint. D<0: no circle/line intersection; D=0: roots meet at tangency; D>0: distinct roots.

For a regular full cycle l>r+|e|, differentiating position is unnecessary to find endpoints: the extremal position of B occurs when OA and AB are collinear (stationary slider for infinitesimal crank change); then |OB|=l+r or l−r. Since B=(x,e), positive root extremes x_min=sqrt((l−r)²−e²), x_max=sqrt((l+r)²−e²); negative branch extremes −x_max and −x_min by reflection in y-axis with q→π−q. Stroke S=x_max−x_min≥0, centered S=2r. Dead centre is a stroke reversal, not the D=0 branch meeting. In regular centered positive root q=0,π give l+r,l−r, both assembled. Offset dead-centre angles from B directions: positive outer q=atan2(e,x_max); inner q=atan2(−e,−x_min), normalized to [0,2π); negative branch q=π−positive angle. No approximate connecting-rod expansion taught. For partial/singular cycles no full regular stroke metric; report feasible positions and events, not a sampled max-minus-min mislabeled full stroke.

### 2.4 Crank fixed — rotary idealization

Here O,A fixed and the guide rotates about O. Let u=u(q), B=s u. Resolve the fixed A along u and Ju: A·u=r cos q; A·Ju=−r sin q. The rod-length constraint (s−A·u)²+(A·Ju)²=l² yields s=r cos q+b sqrt(l²−r² sin²q). This is a separate loop, not a translating ground-fixed piston: B moves in the plane while its signed coordinate s changes in the rotating guide. Rod orientation atan2(B_y−A_y,B_x−A_x), crank orientation 0, guide/slider orientation q. Relative stroke is 2r for l>r; B's absolute path is not that stroke, and cylinder rotation is not modeled combustion. Tangency and infeasibility use D as above with e=0.

### 2.5 Rod fixed — oscillating cylinder

A=(0,0), B=(l,0), O=r u(q); crank direction O→A is q+π. The guide from O toward B is v=B−O=(l−r cos q,−r sin q), hence s=|v|=sqrt(l²+r²−2lr cos q), u_g=v/s, alpha=atan2(v_y,v_x). Derivation: vector triangle O+s u_g=B; taking norms gives cosine-law expression. Rod direction zero, guide and slider orientation alpha; B stays fixed as a joint but L4 rotates with the guide. For r≠l, s_min=|l−r|, s_max=l+r, stroke 2 min(l,r); q=0,π respectively. If r<l, guide oscillates in [−asin(r/l),+asin(r/l)]; tangents from B to O's circle give sin(max deflection)=r/l, total swing 2 asin(r/l). If r>l, B lies inside the circle traced by O: guide direction makes one full revolution per cycle, so oscillation amplitude is not applicable. If r=l and q=0 or 2π, O=B, s=0 but u_g and alpha are underdetermined: crank and rod anchors still defined, no unique guide pose. This is not the same as D=0. No full regular stroke/swing value for that degenerate run. No second branch permitted in this orientation chart.

### 2.6 Slider fixed — pump idealization

B=(0,0), L4 fixed and L1 constrained to translate along x; O=(-s,0), A=O+r u(q). The AB distance gives (s−r cos q)²+r² sin²q=l²; s=r cos q+b sqrt(l²−r² sin²q). Rod direction atan2(−A_y,−A_x), guide/slider orientation 0. Relative piston coordinate s is the position of B measured from O along the moving guide; absolute B stays fixed and O moves by −s. Stroke of guide translation equals relative travel 2r for l>r. This is a driven idealization; link2 rotates relative to guide, its pivot O translates in ground frame. Do not depict a fixed crank shaft on the floor in this mode.

### 2.7 Outputs, algorithm, validity and sampling (M04-C03)

All values exact geometry within floating-point tolerance; retain full numeric precision in records. Mode-specific applicability is explicit, not zero substitution.

| Quantity | Meaning/unit | Display |
|---|---|---|
| O,A,B,F (frame only F) | joint/axis origin coordinates m | mm, 2 decimals |
| theta2, theta3, theta1, theta4 | directed crank/rod/guide/slider orientations rad | °, 2 decimals; wrap label |
| s | signed relative slider coordinate m (frame x; rod nonnegative norm) | mm, 2 decimals |
| D | line-circle discriminant in m², frame/crank/slider only | mm², 2 decimals |
| stroke,minS,maxS | complete regular-cycle relative travel/extrema m | mm, 2 decimals; unavailable otherwise |
| swing | total guide swing rad, rod r<l only | °, 2 decimals |
| guideMotion | fixed / rotating / oscillating / underdetermined at pose; rod r=l event | text |
| groundId, jointPairs, branch, interval/events | discrete topology, assembly choice and validity metadata | human labels |
| normalizedClosure | max length and prismatic transverse residual / max(r,l,|e|), dimensionless; only computable complete pose | scientific notation in technical details |

Candidate API follows S2 swept model validate/solve/query; solve returns immutable full-cycle metadata, exact event list, extrema and 361 nominal grid records; query evaluates same owner function exactly at q; cursor does not alter run identity. Future consumers request canonical frame pose/branch from approved M04 API, not duplicate a solver. No additional numerical owner. No derivatives, forces or time outputs.

For frame/crank/slider, find feasible angles analytically from |e−r sin q|≤l: generate crossings sin q=(e±l)/r if ratio in [−1,1], arcsin and π−arcsin normalized, plus seam 0,2π, sort/dedup; classify open cells by midpoint inequality and exact boundaries, merge contiguous feasible cells while retaining every branch-meeting event; distinguish isolated feasible points and absent assembly. At most four interior crossings plus seam, no iterative solver. If |e|>r+l no feasible pose; if equality only tangent pose(s); full regular if l>r+|e|. Otherwise event-limited if any feasible pose, including a whole cycle containing branch meetings. In rod mode full regular if r≠l; at equality exclude seam endpoints from complete-pose intervals and retain underdetermined event/partial anchors. At D=0 return valid positional query with event diagnostic, coincident roots, no unique continuation by input alone. No automatic root switch. Query strictly outside interval yields infeasible, no pose; at rod coincidence return underdetermined with partial anchors and s=0 explicitly valid. Unsupported and invalid-input distinct per S2.

Use exact geometric interval classification with boundary roundoff allowance ≤32 machine eps times max(1,|q|) rad only when matching analytic event computed from same inputs; for D calculation allowance ≤32 eps max(l²,h²,r²,e²) m², only at a classified event and for tiny negative numerical residue. Do not round a negative physical discriminant to zero for an interior infeasible query. Evaluate rod norm via hypot(v_x,v_y), not cancellation in cosine law near coincidence; exact r=l and seam identifies degenerate state. Near but distinct lengths remain valid, direction may be sensitive; no invented angle at zero. Report nonconverged if nonfinite intermediate or normalized residual>1e−9 despite validated feasible case. Normalized residual includes |OA|−r, |AB|−l, and transverse guide constraint, plus fixed anchors/orientation exact by construction. No collision/contact checks; schematic thickness is not physical.

Grid q=0…360° step 1°, include endpoints and exact additional event/extremum angles; sorted unique, max 373 rows including analytic extras (rod swing tangencies q=acos(r/l) and 2π−acos(r/l) marked when r<l). At most 6 intervals and 4 interior branch events plus seam for line-circle modes; regular stroke extrema and rod swing extrema analytic. Exact queries at any angle; no interpolation for metrics or assessment; plot lines only within same feasible continuous branch and may join adjacent valid samples as visual approximations, never bridge invalid interval or wrapped angle. Rod angle plot split at principal wrap; for r>l add q=π as explicit wrap breakpoint if needed by principal-angle convention, drawing the continuous side limits without joining across the wrap. Export same grid and event rows; 0 and 360 both retained with seam metadata. Refinement reference at 2°,1°,.5°,.25° demonstrates approximate plotted extrema converge; displayed stroke always analytic, not grid estimate. No worker proposed, bounded O(grid rows) plus constant-time query; Q2 actual performance pending.

## 3. Teaching content and experiment design

All six routes contain the following candidate material; subsection IDs stable. Learner-facing wording below is original. Effort/difficulty introductory; reveal reasoning in steps, answers below are author keys, never initially displayed in independent practice/assessment.

### Introduction (intro / M04-I01)
A compressor piston slides inside a cylinder while the crank turns. Imagine holding the crank instead of the cylinder: which parts will now move? The connections have not changed. Changing the stationary member changes the mechanism's absolute motion. By the end, you can identify the four members, predict the motion in each inversion, calculate piston travel and recognize configurations that cannot assemble. Refresher: a rigid link moves as one body; a pin lets two links rotate relative to each other, while a guide lets two links slide without relative rotation. A link can be moving even when one of its pins is stationary. Sketch a horizontal cylinder with a crank at O, crank pin A, piston pin B, and connect A to B.

### Concepts (concepts / M04-C01…C03)
Read topology and signed coordinate model in §2 in order. Figure F01 shows the same three pins and one sliding pair in four ground choices. Trace O→A→B and B along the guide; predict which part no longer moves before revealing ground. Figure F02: draw A's circle, guide y=e, rod circle centered at A; the two intersections are the two roots. The square root is the horizontal projection of the rod, not its length. A negative coordinate is left of the guide origin, not negative length. A tangent intersection is possible but cannot supply two distinct assemblies; a circle missing the guide is impossible. Figure F03 compares guide rotation in crank-fixed and rod-fixed arrangements; relative travel along the guide remains distinct from motion seen on the floor. Figure F04 compares regular dead centres and branch meetings, marking the line of centres and the tangent. In the normal centered engine both dead centres are valid poses; the piston reverses, not the rotating crank. Use mm for convenient calculation, convert to metres in records; angles shown in degrees but trigonometry receives radians.

### Experiment (experiment / M04-E01)

Presets below use SI r,l,e, b, q in degrees for readability; all begin paused. Select an activity, predict before viewing its answer-bearing observation; store explicitly captured exact poses. Fixed tasks are intentional; no seeded question generator or random attempt cap applicable.

| Activity / objective | Starting state and exact learner actions | Observation, check, feedback and transfer |
|---|---|---|
| M04-A001 / LO1 | frame .05,.15,0,+,0; predict grounded body in each mode, then select frame/crank/rod/slider, capture each at 60° | Correct L1/L2/L3/L4 respectively; identify R at O,A,B and P between guide/slider; compare fixed anchors and moving body. If wrong, trace rigid body rather than just fixed point; retry. Transfer: which body is held in a pump? |
| M04-A002 / LO2 | frame .05,.15,0,+,0; predict stroke; capture 0°,180°; change e to .03 and r=.04,l=.12; capture 90° and 270°; predict symmetry | Centered s=.20,.10, stroke=.10 m. Offset s=.1195826074,.09746794345 m; unequal because perpendicular separation changes. Check signed captures ±0.1 mm; hint sketch projection h, retry. Transfer: explain why offset changes stroke. |
| M04-A003 / LO3 | crank .05,.15,0,+,90°; capture; rod same dimensions at 90°, then slider at 90°; predict which B is fixed | crank B=(0,.1414213562), rod B=(.15,0), rod s=.1581138830 and alpha=−18.434949°; slider B=(0,0), O=(−.1414213562,0). Explain relative versus world motion; ±0.1 mm/0.1°. Hint follow the ground hatching. Transfer: compare rotating cylinder and moving guide. |
| M04-A004 / LO4 | frame .10,.06,0,+,0; predict at 90°, move to exact event 36.869897645844° using event control, then 90° and 180°; switch branch explicitly at valid 180°; rod .06,.06,0,+,0 | Tangency at event; 90° infeasible, 180° valid, rod seam underdetermined. Compare −/+ projections at 180°. Invalid query cannot be saved as a valid scientific pose; record event and diagnostic separately. Hint draw circle and line; retry by selecting feasible interval. Transfer: dead centre is not automatically a branch meeting. |

A001–A004 use prerequisites above and concept figures; checks require exact task inputs and paused queried captures, no visit-based completion. For A004 expected diagnostics/events may be recorded as typed observations of the explicit status, never graded as valid numeric poses. A002 comparisons require both captures; A003 three modes; each explanation must identify named relative coordinate/ground distinction. Prediction correctness not graded; feedback/retry without penalty; learner may explore all allowed controls separately and return to preset.

### Solve (solve / M04-S01)

Original deterministic fixed cases. All geometries follow §2; mm/degree givens converted to SI before lab; use signed answers, not absolute magnitude. Difficulty E=elementary, M=moderate; worked W, unseen practice U. Each case maps exactly to mode/r/l/e/b/q. Hint ladder: identify ground/axis → write constraint → substitute signed values → reveal solution on request. Analytic assessment tolerance ±0.1 mm, ±0.1°; classification exact. No graphical measurement grading or claimed ruler scale; drawings support analytic reasoning only.

| ID/type | Given and ask | Stepwise solution / answer and interpretation |
|---|---|---|
| M04-P001 W/E | frame .05,.15,0,+,0; identify ground and pairs | L1 held, O fixed, A/B moving as q changes; O,A,B pins R12,R23,R34; P41 guide; generic mobility 1. |
| M04-P002 U/E | slider .05,.15,0,+,60°; which part fixed, what slides? | L4 held, B fixed; L1 translates relative to slider; three R, one P unchanged. Ground is not selected by seeing a fixed point alone. |
| M04-P003 W/E | frame .05,.15,0,+,0°/180°; s and stroke | h=0, root .15; .05+.15=.20; −.05+.15=.10; S=.10 m. Both valid dead centres. |
| M04-P004 U/E | frame .03,.10,0,+,90°; s and full stroke | h=−.03; sqrt(.01−.0009)=.09539392014; cos90=0; S=.06 m. |
| M04-P005 W/M | frame .04,.12,.03,+,90°; x and full stroke | h=.03−.04=−.01; x=sqrt(.0144−.0001)=.11958260743; outer sqrt(.16²−.03²), inner sqrt(.08²−.03²); difference .08300035158 m. |
| M04-P006 U/M | frame .03,.10,.02,+,30°; x and stroke | h=.02−.015=.005; x=.03 cos30+sqrt(.10²−.005²)=.12585568389; S=sqrt(.13²−.02²)−sqrt(.07²−.02²)=.06137028646 m. |
| M04-P007 W/M | crank .05,.15,0,+,90°; s, B | A=(.05,0); u=(0,1); s=sqrt(.15²−.05²)=.14142135624; B=(0,.14142135624). Not horizontal translation. |
| M04-P008 U/M | crank .04,.10,0,+,120°; s, B | projection −.02, transverse magnitude .04 sin120; root sqrt(.01−.0012); s=.07380831520; B=(−.03690415760,.06391987597067) m; exact B=s u(120°). |
| M04-P009 W/M | rod .05,.15,0,+,90°; s, alpha, stroke | O=(0,.05), v=(.15,−.05); s=.15811388301, alpha=−18.43494882°; S=.10 m; cylinder oscillates, B fixed. |
| M04-P010 U/M | rod .03,.12,0,+,60°; s and alpha | O=(.015,.02598076211), v=(.105,−.02598076211); s=.10816653826, alpha=−13.89788625°; stroke=.06 m. |
| M04-P017 W/M | frame .10,.06,0,+,90° then 36.869897645844°; decide assembly | D=.0036−.01<0 at 90°, impossible. sin q=.6 at event; D=0, x=.08, both roots coincide. No regular full stroke. |
| M04-P018 U/M | rod .06,.06,0,+,0°; decide what can be known | O=B, s=0, no unique guide direction; underdetermined. Do not assign alpha=0 or full regular stroke. |

Pump method worked via A003 and explicit supplemental worked/practice: M04-P020 W/E slider .05,.15,0,+,90°: s=.14142135624; O=(-s,0), A=(-s,.05), B=(0,0); S=.10. M04-P021 U/E slider .03,.09,0,+,90°: D=.0081−.0009, s=.08485281374; O=(-.08485281374,0), A=(-.08485281374,.03), B=(0,0); S=.06. Same loop algebra as centered case but moving ground-relative O. All fixed problems have exact preset links; P003/P017 include two exact cursor controls, no additional run identity.

### Assessment (assessment / M04-AS01)

Separate unseen reasoning/answers, fixed deterministic cases; no initial answer disclosure. Each entry states check and targeted hint; learner can check/retry, reveal solution only on request (revealed response not independent mastery). Model-dependent captures must match admitted paused run and exact requested cursor ±1e−10 rad; numeric learner answers as above. Explanation checks use explicit selectable reasoning statements, not free-text AI scoring.

| ID / LO | Unseen prompt | Answer rule and feedback |
|---|---|---|
| M04-P011 / LO1 | crank .05,.15,0,+,60° sketch, O and A fixed; select ground and P pair | L2 and L1–L4. Hint one rigid body includes both fixed pins; a pin is not the prismatic pair. |
| M04-P012 / LO2 | frame .06,.18,0,−,0°; find s | .06−.18=−.12 m. Hint use negative projection root, not negative r. |
| M04-P013 / LO2 | frame .04,.12,.03,−,90°; find x | −.11958260743 m. Hint negative branch changes square-root sign only. |
| M04-P014 / LO3 | rod .05,.15,0,+,180°; s, fixed joint and motion class | .20 m, A and B fixed on L3, guide oscillates. Hint vector B−O. |
| M04-P015 / LO3 | slider .04,.11,0,+,60°; which is stationary and where is O? | B stationary, s=.02+sqrt(.0121−.0012)=.12440306509 m, O=(−.12440306509,0) m; guide translates. Hint use B as origin. |
| M04-P016 / LO3 | rod .10,.06,0,+,90°; predict guide type and s | rotates (r>l), s=.11661903790 m; alpha not required. Hint is B inside or outside O's circle? |
| M04-P019 / LO4 | frame .02,.06,.08,+,90°; classify; can it run through a full turn? | isolated tangent, s=0; no continuous full cycle. Hint compare guide separation to l at 90° and nearby. |

P015 uses different geometry and angle from P020/P021; no practice result is reused as its answer. Require independent P014–P016 reasoning and answers before LO3 credit. Assessment feedback identifies sign, frame or assembly error; never mark an invalid pose as successful numeric run. P019 checks classification rather than generating an invalid-grade capture.

### Summary (summary / M04-SU01)
Three pins and one sliding pair remain connected in every inversion. Identify ground first. Centered position s=r cos q±sqrt(l²−r²sin²q); offset changes the squared transverse separation to (e−r sin q)². For a normal centered full turn stroke=2r. A rotating guide changes absolute path; a stationary slider can still move relative to its guide. Rod-fixed travel follows the cosine law, with swing only for r<l. Check root feasibility, tangent meetings and coincident anchors before reporting a position. These are ideal rigid-body models with no friction, forces or contact clearance. Next: quick-return mechanisms extend the chain to control tool travel and cutting/return time (availability subject to release).

## 4. Topic-specific GUI and interaction

U7 policy proposal 2d-only: planar joint geometry and signed distances fully observable in equal-aspect drawing and text; extrusions add no required learning benefit, could obscure sliding pair and add misleading cylinder fidelity. No WebGL, 3D assets, imports, controls or independent clock. Approval pending.

Intro application/figure then outcomes and Start experiment; Concepts ordered F01–F04 with compact topology table and optional text alternatives; Experiment simulation-first with task, metrics (s, stroke or status, ground and guide motion), scene, play/step/angle/event controls, inspector, synchronized plot and result table, observation; desktop side inspector per U2, mobile same DOM order stacked; Solve given sketch, known/unknown, progressive derivation, practice input and exact lab link; Assessment one question, navigator, check/hint/retry, return from exact lab preserving draft; Summary printable formula/condition table. No duplicate controls or answers in prediction captions. No construction palette: no graphical construction objective or score claimed.

Parameter controls per §2.2: mode and r,l in guided A001/A003; r,l,e for A002; branch and event in A004; exact fields and mode-specific slider ranges; Explore shows all applicable. Hidden offset=0 and branch=+1 explicit effective metadata. Mode change pauses; show “This inversion uses a centered guide; offset reset to 0 mm” when relevant. All physical commits recompute, q/event/layer/zoom display changes do not. Reject incomplete/nonfinite/domain with field-specific “Enter a crank length from 20 to 120 mm”, analogous rod/offset, and “This guide-fixed offset is not supported in this inversion”; retain previous run only as previous, no current grade/export. Explicit reset full preset, 30-case Undo U4. Select feasible cursor nearest in ordinary [0,360] angular distance, ties lower angle; preserve branch. If no valid interval show no current pose and controls to recover. If rod seam underdetermined default cursor 0 may display diagnostic; explicit move to first nominal valid 1° for playing/recovery; no nearest point claim for an open endpoint. If branch meeting at cursor pause with event marker; user may change branch explicitly or step on chosen branch, never silently switch. For isolated tangent only, no play; event selection and branch display permitted.

F01 original procedural drawing specification: canonical joint graph and four grounded poses at q=60°; labels L1…L4 in concept diagram with descriptive names; hatching on entire grounded member's anchor/axis, not every stationary pin. F02 construction illustration: circle centered O radius r, rod circle at A radius l and horizontal guide y=e; two roots marked B+/B− when feasible; signed x axis, e perpendicular dimension and projection h. F03 model anchors for rotary/cylinder/pump; show directed guide arrow and dimension s along axis from O (F for offset); stationary pin and ground labels separate. F04 exact event and dead-centre sketches, not copied source figures. Use U3 role tokens with hatch/solid/dashed/dotted distinctions and direct labels; input blue, rod teal, output violet, fixed hatch grey, alternate root dashed, dimension/axis muted. Render O,A,B,F and orientation/axis from exact owner query, no position calculation in renderer. Equal scale x/y, screen y flip only; stable envelope bounds based on max(r+l+|e|) around ground origins, fit with 24 px preferred label margin; schematic cylinder thickness, clearance and ram shape illustrative only. Show length dimensions OA, AB and signed s; offset e where applicable; no fabricated force/velocity arrows. At invalid pose hide affected links, show known anchors if valid with explicit label; rod coincidence no guessed guide. Numeric text equivalent lists fixed body, pairs, coordinates, relative travel, guide orientation, root and reason; keyboard event select and exact angle field, no drag required.

Plot: s(mm) vs q(deg), exact grid + event/extrema, invalid gaps, zero reference, active cursor; optional second separate plot of guide orientation(deg) vs q only rod mode; wrap gaps and event marker, no unlabelled mixed axes. Scale y from valid range plus margin; comparison same mode/convention and quantity on aligned axes; explicit changed inputs, fixed same branch unless investigating root; do not compare q as same physical angle between modes. Across modes compare paused table labeled frame and q convention, not overlaid phase. Table exact s/anchors/orientation and status; plot interpolation only visual. Exact cursor query owns all views. At invalid query show “No assembly at this angle: the rod cannot reach the guide.” Tangent: “The two assembly roots meet here. Position is defined; choose the next motion explicitly.” Rod coincidence: “The crank pivot and slider pin coincide. Guide direction is not determined.” Stroke unavailable: “A complete regular cycle is not available for this geometry.” No feasible run: “No angle assembles with these dimensions. Reduce offset or increase rod length.” Invalid old result clearly previous. Distinguish zero-length invalid input from zero travel coordinate.

Playback display-only 30° per display second at 1×, 0.5/1/2× selectable; not a physical rpm. 1° steps, exact angle entry, scrub 0–360, event jump to exact event. Advance only current feasible continuous interval, stop at exact boundary/meeting and pause; if endpoint open stop before it at last valid nominal step with event indication and allow explicit diagnostic query. Full regular cycle wraps seam (endpoints equivalent); event-limited seam never auto-crosses an event. Invalid scrub stays paused; select valid interval or reset. Route/hidden tab/unmount pauses, reduced motion no autoplay. Compare captures are immutable. Save explicit task/case observation and learner reasoning, separately from computed values, no saved result from rejected edit. Invalid event observation can contain inputs, query status and diagnostic as observation only, not valid numeric result or grade. Export JSON S2/E1/E2 snapshot, versions, ground/branch/convention, grid/events, exact cursor and outcome validity, app commit, UTC, assumptions, runId; CSV q_rad,q_deg,s_m,O_x_m,O_y_m,A_x_m,A_y_m,B_x_m,B_y_m,guide_rad,query_status,reason plus companion JSON; inapplicable/undefined blank with reason, finite values full precision. Print objective, diagram, assumptions, givens, observations and conclusion. Import revalidates and re-solves supported inputs; no score trust. Storage failure explicit, experiment remains usable. No private notes, source images, external assets or unsupported controls.

## 5. Verification cases and source approval

Candidate tolerances for well-conditioned analytic geometry: lengths/coordinates/stroke 1e−10 m +1e−8 relative; angles 1e−10 rad +1e−8 relative using circular angular difference; D 1e−12 m² +1e−8 relative; normalized closure ≤1e−9; exact status/ground/branch/event kind; event angles 1e−10 rad +1e−8 relative. Near rod coincidence orientation sensitivity follows norm conditioning; avoid fixed angular accuracy promise when |v| approaches floating-point resolution; use reconstructed vector residual and explicit underdetermined at exact coincidence. No tolerance relaxation for wrong source answer. Student tolerance separately ±0.1 mm/0.1°; not model tolerance.

Executed independently 2026-12-04: Python mpmath 60 decimal digit quadratic line-circle intersections using coefficients from vector projection; Python math Cartesian distance/atan2 for rod-fixed and independent rigid transforms for other grounded members. No production solver exists or used. Nominal and both-root checks below obtained from these executions or exact algebra explicitly identified. Values rounded here for readability, not input rounding. Every row uses proposed model/version in §2; q in degrees, SI lengths, b=+ unless stated, e=0 unless stated.

| Fixture | Inputs mode,r,l,e,b,q | Expected outputs/status and independent method |
|---|---|---|
| F01 | frame,.05,.15,0,+,0/180 | .20/.10 m, stroke .10; valid; high precision roots |
| F02 | frame,.05,.15,0,±,60 | +.16861406616345 / −.11861406616345; valid; high precision roots |
| F03 | frame,.04,.12,.03,+,90/270 | .11958260743101/.09746794344809; full stroke .08300035158406; valid; roots/collinearity |
| F04 | frame,.04,.12,.03,−,90 | −.11958260743101; valid; high precision roots |
| F05 | frame,.10,.06,0,+,90 | infeasible query, event-limited run; no root |
| F06 | frame,.10,.06,0,+,36.869897645844 | tangent x=.08, roots meet, valid positional query; event-limited run; feasible intervals [0,36.869897645844], [143.130102354156,216.869897645844], [323.130102354156,360] degrees; algebra and evaluated discriminants |
| F07 | frame,.06,.06,0,+,90 | tangent s=0; event-limited run; high precision roots |
| F08 | frame,.02,.06,.08,+,90 | isolated tangent s=0, event-limited; high precision roots |
| F09 | rod,.05,.15,0,+,90 | s=.15811388300842, alpha=−18.434948822922°; valid; Cartesian distance; endpoints .10,.20 |
| F10 | rod,.06,.06,0,+,0 | underdetermined query, s=0 valid, event-limited run; Cartesian coincidence |
| F11 | rod,.10,.06,0,+,90 | s=.11661903789691, alpha=−59.036243467926°, rotating; valid; Cartesian |
| F12 | frame,.03,.10,.02,+,30 | .12585568389072, stroke .06137028646166; valid; high precision root and extrema |
| F13 | crank,.04,.10,0,+,120 | s=.07380831519647, B=s u(120°); valid; centered roots and frame transform |
| F14 | slider,.03,.09,0,+,90 | s=.08485281374239, O=(-s,0); valid; roots and frame transform |
| F15 | frame,.03,.10,0,+,90 | .09539392014169, stroke .06; valid; high precision root |
| F16 | rod,.03,.12,0,+,60 | .10816653826392, −13.897886248014°; valid; Cartesian |
| F17 | frame,.06,.18,0,−,0 | −.12 m; valid; exact subtraction |
| F18 | crank/slider,.05,.15,0,+,90 | s=sqrt(.02)=.14142135623731, B=(0,s) crank; O=(-s,0), B=(0,0) slider; exact right triangle |
| F19 | frame,.02,.04,.08,+,0 | infeasible entire run because |e|>r+l; exact inequality |
| F20 | rod,.05,.15,.01,+,90; rod,.05,.15,0,−,90; frame,r=0,l=.15,e=0,+,0 | invalid-input (cross-field/domain); analytic policy, runtime rejection unexecuted |
| F22 | slider,.04,.11,0,+,60 | s=.12440306508911, O=(-s,0), A=(-.10440306508911,.03464101615138); valid; independent Cartesian constraint evaluation |
| F23 | rod,.05,.15,0,+,70.52877936550931 | alpha=−19.471220634491°, total swing 38.942441268981°; valid; geometric tangent formula |
| F24 | frame,.04,.12,.03,+,10.80692287486034/202.02431283704215 | outer .15716233645502, inner .07416198487096 m; valid; independent collinear distances/angles |
| F21 | valid default frame, q=NaN or >2π; unknown schema/key; crank with nonzero e | invalid-input; policy only; runtime rejection unexecuted |

Further properties actually executed: centered canonical poses at r,l pairs (.02,.04),(.05,.15),(.12,.30),(.12,.04), both roots, integer-degree grid 0–360 inclusive, excluding invalid and near-tangent discriminants <1e−14 m². Rigid transformations to crank fixed and slider fixed, and to rod fixed for positive s: 5,811 transformed pose checks, 2,324 centered half-turn/opposite-root symmetry checks; max normalized length closure 3.7007434154171886e−16, max position/length discrepancy 5.273559366969494e−16 m. This is a reference arithmetic check, not runtime qualification; tangent and isolated cases separately checked by high precision quadratic; additional independent offset reflection sweep at (.04,.12,.03),(.03,.10,.02),(.12,.04,.03),(.02,.06,−.08), 1° grid both branches, excluding D≤1e−14 m²: 1,606 pose checks, maximum reflection discrepancy 1.942890293094024e−16 m, maximum normalized rod closure 2.7755575615628914e−16. Full orientation/residual qualification still required. Centered sampled stroke .10 m at all four steps. Offset F03 sampled stroke 2°,1°,.5°,.25° respectively .08299495963983,.08300004077293,.08300004077293,.08300032219676 m; absolute errors 5.39194423e−6,3.10811135e−7,3.10811135e−7,2.93873021e−8 m. Analytic extrema authoritative; grid can miss them. No fabricated production pass. Re-execute all fixtures, events, pose/plot parity and independently reviewed precision bounds in T3.

Source answer discrepancies: inconsistent inversion-number/ground-member naming → replace with persistent joint identities, independent faculty confirm aliases; quick-return example results and any graphical measurements → M05 review, not adopted; no source numerical answer retained as M04 truth. Exact source locators/rights record private; permission and formal review BLOCKED.

| Objective | Guided / worked-practice / assessment | Fixture and future test |
|---|---|---|
| LO1 | A001 / P001–P002 / P011 | F01,F18; ground, joints and rigid-body constraints |
| LO2 | A002 / P003–P006 / P012–P013 | F01–F04,F12,F15,F17,F24; sign, offset, exact extrema |
| LO3 | A003 / P007–P010,P020–P021 / P014–P016 | F09,F11,F13,F14,F16,F18,F22,F23; frame transform, relative travel |
| LO4 | A004 / P017–P018 / P019 | F05–F08,F10,F19–F21; status, event-limited playback, invalid recovery |

Future browser acceptance (not executed): first entry paused default, A001 ground selection and hidden answer; A002 exact two captures and compare; offset edit, invalid draft and recovery, undo/reset; A003 exact plot/table/model identity, mode and ground labels; A004 event jump, tangent pause, infeasible gap, isolated tangent and rod underdetermined recovery; separate assessment/practice reveals and no stale grades, keyboard-only task/controls, reduced-motion pause, mobile scene/table order, both themes and U2 viewport/label bounds, save/reload distinct captures, invalid observation labeling, JSON reparse/re-solve and CSV validity/units, unsupported version and storage failures. Reference shared Q1/Q2 and U10 cumulative tests, real device and manual screen-reader evidence. No construction or 3D tests applicable to proposed scope, final NA requires approval.

## 6. Implementation and readiness

Phase A modifies only this SSOT; no Phase B content block/data/asset files, no runtime, executable tests, registry, shared files or lock changes. Proposed later Phase B draft/content.md and optional pure-data draft/fixtures.json referencing exact approved sections here, original cleared F01–F04 assets if needed. T2 only after Q3/Q4 prerequisites: topic.ts, lesson.ts, model.ts (or model/ if justified), Lab.tsx, original Figures.tsx or assets, topic-local tests/ independent oracle and integration tests, evidence adapter if required by shared notebook contract. Candidate swept API in §2, no approved versions/edges; existing shared run admission, control, scene, plot, storage and export contracts should be reused as approved, no new shared physics. If event selector/plot gap or mode-aware comparison cannot be expressed, request master approval rather than modifying shared contracts here. No 3D dependency.

| Gate | Status | Evidence/blocker |
|---|---|---|
| Phase A authoring | BLOCKED for approval | substantive six-section candidate and actual reference computations; owner scope and independent scientific/faculty review pending |
| Source intake/rights/syllabus | BLOCKED | relevant text/figures inspected, private provenance; permissions and syllabus unknown |
| Prerequisite/API/sequential implementation | BLOCKED | M01 F05 and later M02/M03 Q4, API edges and model/content versions not approved |
| Scientific/content tests | BLOCKED | independent arithmetic executed only; no runtime or executable test implementation, full reviewed fixture coverage pending |
| Integrated browser/UX/accessibility | BLOCKED | no runtime/build, visual freeze and manual/device evidence pending |
| Performance/security/export | BLOCKED | no implementation, qualification, host approval or rights/license clearance |
| 3D and graphical construction | BLOCKED for policy approval | proposed 2d-only analytic scope; eventual NA only after owner accepts |
| Candidate approval/release smoke | BLOCKED | no manifest, release, artifact, CI run, deployment URL or rollback target for M04 |

Exact authoring baseline above; branch content/m04. Approved topic commit, reviewer, model/content/schema lock, CI, artifact hash, evaluation/public smoke and rollback all pending. Commit identity is external Git record, never self-referential. Stop at Phase A scope review; no merge to development, no Actions, no runtime implementation. Public-source history audit and owner license decision remain coordinator obligations; this change includes only independently authored engineering explanations, synthetic calculations and figure specifications, not restricted source material.

## Central academic review hardening (4 December 2026)

This review increment is a draft, not an approval or a new production gate. Original author branch and reference evidence remain intact; central numerical spot-checks and their limitations are recorded in [review ledger](../../docs/MECHANISMS_REVIEW.md). Only accepted topic/model versions may be used in future T2. Reference calculations performed by an author or central AI are not independent faculty signoff. Any observation of an invalid or unsupported case records diagnostic status only, not a valid scientific pose or earned numerical credit. During Phase B keep a concise learner-facing path with advanced proof and edge cases optional, preserve exact problem IDs/keys, use only original cleared diagrams, and keep answer overlays unavailable until explicit reveal. Owner review, independent scientific/faculty reviewer, rights/syllabus disposition and applicable Q4 gates remain BLOCKED.
**M04 — preserve the four inversion charts.** Candidate downstream API uses only the canonical frame-fixed chart: O at origin, guide y=e, signed x, q CCW, branch sign of projection B−A. Crank-fixed, rod-fixed and slider-fixed coordinates are separate physical ground conventions, not interchangeable with the canonical frame-fixed x. K02/K06/D01 must explicitly specify the consumed branch, SI coordinates and derivative convention; do not infer a positive stroke direction from the branch sign. Distinguish a dead centre (regular pose with stationary relative slider) from D=0 root coalescence and rod-fixed O=B orientation indeterminacy. Add independent tests on both sides of isolated tangency and r=l, including adjacent representable continuous inputs, and verify interval/query agreement; if event computation cannot reliably separate near-degenerate endpoints, fail closed rather than correct a negative physical discriminant. Preserve positive and negative root checks and physical vs relative stroke labels. No derivative or dynamics API is approved here.
