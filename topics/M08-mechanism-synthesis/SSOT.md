# M08 — Mechanism synthesis

Revision 0.2-phase-a | Status: draft, T0/T1 review candidate | 4 December 2026 | Master v0.9 scoped approval 9d1650b89e953338ab0683c961940ea8b42be85e; inspected development 553a49a2f4c7564d15c1b1cfc318a47d62aead02 | Independent reviewer: pending

Sole topic SSOT. Academic candidate only; no production implementation or scope approval. Read with Master P2/P3, L1–L4, U1–U10, S1–S5, E1/E2, Q3/Q4. Phase A includes all six learner sections below. Phase B content extraction, assets and fixtures require explicit scope acceptance. No runtime code in this increment.

## 1. Learning scope and sources

Mechanisms family; proposed enrichment E/R3, not confirmed syllabus coverage. Suggested effort 55 minutes (5 intro, 12 concepts, 15 experiment, 13 solve, 8 assessment, 2 summary). Prerequisites M03 four-bar geometry/branch/transmission angle, M07 special linkages for transfer, plus M01/M02 concepts via M03. No M07 solver required. Both M03 0.6 (older master, extensive draft geometry) and M07 0.1-authoring were read; neither supplies an approved production model. An equivalent short refresher is provided below, subject to faculty approval; does not waive required upstream model approval.

A packaging fixture must carry a label plate from a loading orientation into a placement orientation. How can we select pivots and link lengths that guide the plate through required positions without approaching a motion limit? This is a hypothetical design exercise based on a real class of material-handling applications, not a claim of a specific industrial installation.

| Objective | Observable outcome | Guided / independent |
|---|---|---|
| LO1 | Distinguish path, function and rigid-body motion generation; explain fixed-distance constraint and why two positions alone do not fix a pivot | A001 / A005 |
| LO2 | Construct and calculate the fixed pivot for two distinct positions with a selected signed offset, and for three noncollinear positions; diagnose rank loss | A002, A003 / A006 |
| LO3 | Synthesize two fixed pivots for a four-bar with prescribed coupler endpoints; determine link lengths and distinguish positional fit from branch/order/interval feasibility | A003 / A007 |
| LO4 | Select a candidate satisfying a prescribed ordered motion, mounting window and minimum acute transmission angle over the entire requested interval | A004 / A008 |

Scope: finite two/three-position planar rigid-body guidance of a specified pair of coupler points, single-pivot subproblem, candidate screening and sampled workspace visualization. Function and path generation are contrasted conceptually, not solved. No arbitrary four/five-position design, general Burmester theory, prescribed input-output timing, approximate least-squares fitting, global optimization, coupler-point search, spatial linkage, force, collision, CAD manufacture or linkage strength. A failed bounded design is not proof that no other linkage exists. A precise finite-position fit is not a prescribed trajectory between positions. Nonuniqueness is conditional on what is fixed.

### Source intake and disposition

Source ID N1: supplied teaching notes privately inspected. Original file identity verified by SHA-256 against the upstream M03 record. Full Word main-document text (3,163 paragraphs, 342 embedded media entries) searched for synthesis/position guidance/precision-point/perpendicular-bisector/function/path/motion-generation terminology; no dedicated textual synthesis section found. Relevant rendered pages inspected: p.4 four-bar and strict Grashof discussion, p.5 beam-engine/coupling-rod/Watt illustrations, p.8 transmission-angle definition and toggle discussion; p.9 conceptual Grashof question text. These support prerequisites, not a synthesis method or numerical synthesis answer. No M08 numerical source answer retained or corrected; all numerical problems below are original, independently calculated additions. Remaining embedded-image-only content outside the relevant reviewed pages has not been exhaustively inspected; T0 completeness and formal source disposition remain BLOCKED. Exact private file locator/hash retained outside this public branch; no source text, figures, handwritten answers or copies are published. Rights/owner license and syllabus approval pending.

External reference E1: MotionGen documentation, [Three-Position Synthesis](https://docs.motiongen.io/docs/geometry-constructions-for-mechanism-design/three-position-synthesis), accessed 4 Dec 2026, sections Finding Fixed Pivots and Discussion: confirms the paired perpendicular-bisector construction and importance of reachability/actuation/branch checks. Link only; independently authored explanations, examples and figures below, no reproduction. E2: University of Almería Machine and Mechanism Theory, [Introduction to Mechanism Synthesis](https://ingmec.ual.es/tmm/L06_01_intro.html) and [Motion generation](https://ingmec.ual.es/tmm/L06_04_motion_generation.html), discovery snippets located 4 Dec 2026 but full pages not retrievable; supplementary locator only, not a completed source review. No external numerical answer used. Independent reviewer must confirm academic coverage and source permissions. No external image or textbook diagram needed.

## 2. Complete scientific model (candidate)

### 2.1 Identity, frames and assumptions

M08 owns inverse dimension synthesis, rank and candidate acceptance; M03 alone owns forward planar four-bar geometry, interval/events and exact pose query. Proposed IDs M08-dyad2-exact, M08-dyad3-exact (static), M08-guide2-exact, M08-guide3-exact (swept on successful regular interval), versions 0.2-draft, schema 1, convention planar-world-ccw-x-right-y-up. Exact denotes ideal geometric equations, with finite precision, explicit residual and conditioning guards; workspace curve sampling is approximate. API/version dependency proposals only, not frozen. No motion time, prescribed velocity, torque, dynamic stability or interference model. All links rigid, joints ideal pin joints, planar motion; zero thickness, no collision claim.

World frame x right, y up, CCW positive. Target i is ordered pair (A_i,B_i), where A and B denote two distinct fixed material points on the plate, chosen as moving joints. The vector B_i-A_i has fixed length b and determines orientation phi_i=atan2(B_iy-A_iy,B_ix-A_ix). O and D are sought fixed pivots. Ground O-D, input O-A, coupler A-B, output D-B, respective lengths g,a,b,c. P=(A+B)/2 is a marked midpoint (not an added joint). For dyad-only mode use X_i to denote one moving joint and C its fixed pivot; no implied four-bar or second joint.

Original figure F01 (schematic, not to scale):
```text
                  A o------P------o B
                    |             /
                  a |            / c
                    |           /
                  O o==========o D
                       ground g
```
Axes +x to right, +y up; plate orientation measured from world +x to A→B. F02: two dots X1,X2, chord midpoint M, dashed perpendicular through M with arrow +n, C=M+t n, equal-radius segments CX1/CX2. F03: triangle X1,X2,X3, two perpendicular bisectors intersect at C; dashed circle, equal-radius spokes. F04: superimpose required plate outlines at i=1,2,3 with indexed labels, fixed pivots, two target branch-side signs, and midpoint trace with separate target markers; no physical plate thickness. F02/F03 coordinates for worked cases in §3, F04 coordinates in §5. Original schematic definitions in SSOT; Phase B may render original vector figures from these coordinates after approval. No copied asset.

### 2.2 Inputs, control domains and validation

All coordinates and lengths SI m, angles radians; shown in mm and degrees (divide mm by 1000, multiply degrees by pi/180). Strict model-owned schema, no missing/extra keys, strings, sparse arrays, nonfinite values or silent rounding/clamping. Each mode has exactly its fields below plus master snapshot metadata. Manual coordinate entry in mm accepts up to 12 decimal places (canonical SI double, no forced integer lattice); named preset values and their exact shared/exported binary64 inputs may retain more digits, and are not rounded on loading or editing an unchanged field; default examples have high precision, ordinary student entry can use 0.1 mm. Preserve full effective inputs in export and case identity. Step is UI increment, not restriction on valid exact input unless explicitly stated. SolverConfig fixed keys {sampleStepRad: pi/180, rankGuard: 0.001, relativeResidualLimit: 1e-9, branchGuardRad: 1e-8}; constants not learner-editable, exact numeric canonical serialization S2. Separate optional refinement view not a new physical run.

| Key | Mode | Allowed SI domain and default | Display / controls |
|---|---|---|---|
| pointsSI | dyad2/3 | exactly 2/3 ordered [x,y] pairs, each component [-2,2]; D2/D3 below | coordinate table mm, step 1 mm, exact entry |
| offsetSI | dyad2 | signed t in [-2,2]; .04 | mm paired input/slider step 1 mm |
| targetsSI | guide2/3 | exactly 2/3 ordered {A:[x,y],B:[x,y]}, components [-2,2]; R first 2/all | coordinate table mm, step 1 mm |
| offsetASI, offsetBSI | guide2 only | signed t_A,t_B each [-2,2]; R values 0.025980762113533, -0.079946234182599 | mm input/slider step 1 mm |
| direction | guide2/3 | +1 CCW or -1 CW; +1 | labelled select, no angle wrapping implicit in input |
| mountingHalfWidthSI | guide2/3 | W in [.05,2]; .15 | mm slider/number step 5 mm; square centered world origin |
| minAcuteRad | guide2/3 | [10°,60°] inclusive, default 50° | deg slider/number step 1°; exact input finer |
| cursor | successful swept guide, not input | s in [0,span] inclusive; default 0 | travelled input angle degrees, slider 1°, exact entry and target buttons |
| display speed | swept guide, not input | 30°/display s at 1×; rates .25,.5,1,2 | select; not motor speed |

D2 default points (0,0),(60,0) mm; D3 default (0,0),(60,0),(0,80) mm. R targets in §5. Both guide2 and guide3 start with an original valid ideal geometry. Geometry candidates with continuous link dimensions require owner M03 extension approval (§2.7); cannot run in existing proposed integer grid. Static dyad supports benchmark radius sqrt(2) m even though the later four-bar teaching length domain is [0.010,0.300] m.

Cross-field checks: in each pose A≠B; all b_i must agree with b_1 within eps(L) defined below, otherwise invalid-input NONRIGID_TARGET. Require b≥.010 m and ≤.300 m for guide; failure outside supported domain not malformed coordinate. No arbitrary orientation-only or single-point guide input. Repeat positions of one joint (even if plate differs) handled by rank, not by making up a pivot. Dyad center and radius supported within each |C component|≤4 m, .001≤r≤4 m; these are bounded product limits. Guide lengths g,a,b,c each .010–.300 m inclusive; center coincidence or zero length is infeasible; nonzero outside lengths unsupported. No geometric snapping or mm rounding at synthesis→forward boundary. Geometry validity decisions do not use display precision. Mounting window applies to fixed pivots only, not moving body or collision; equality allowed subject to boundary guard below.

### 2.3 Two-position inverse derivation

Let u=X2-X1, length l=||u||; J(x,y)=(-y,x), M=(X1+X2)/2. A fixed pivot has equal distance from each point. Squaring and subtracting removes the unknown radius:

2 u·(C-X1)=u·u; equivalently u·(C-M)=0.

The vector C-M is perpendicular to u. For l>0, n=J(u)/l is a unit normal; C=M+t n, where t is signed length (positive on left of X1→X2), r=hypot(l/2,t). Every real t gives a circle through both points; our offset domain only exposes a bounded subset. t=0 is the smallest possible radius l/2, and +/-t give same radius, different centers. If X1=X2, every center is equidistant, no unique normal; underdetermined even if offset supplied. If 0<l<.001 m, report singular/short-chord guard rather than numerically unstable direction. Use hypot and translated differences rather than large global squared-coordinate subtraction. Compute C and r directly, then check both distances and midpoint dot residual. For two guidance poses solve this independently for X=A and X=B with offsets t_A,t_B; do not confuse a family of possible O,D with unique pair selected by parameters.

### 2.4 Three-position inverse derivation and rank

Let u=X2-X1, v=X3-X1 and z=C-X1. Equal squared distances give u·z=||u||²/2, v·z=||v||²/2. Thus two perpendicular bisectors are two linear equations. With det=u_x v_y-u_y v_x, solve:

z_x=(||u||² v_y-||v||² u_y)/(2 det)
z_y=(u_x ||v||²-v_x ||u||²)/(2 det).
C=X1+z, r=||z||.

Dimensions: determinant m², numerator m³, z m. Derive by eliminating z_y or z_x; use locally scaled u,v (divide by L=max(||u||,||v||,||X3-X2||)) then multiply dimensionless solution by L. Do not form inverse of a nearly singular matrix. For rank classification count exact identical points before solving: 1 distinct → rank 0, infinite plane of centers; 2 distinct → rank 1 consistent, bisector family, no unique center. 3 distinct collinear → rank 1 inconsistent (a line intersects a finite circle at at most two points), infeasible. Exact collinearity uses robust determinant sign/zero on canonical binary inputs (proposed exact dyadic integer predicate, bounded operations); do not label merely small determinant exactly zero. All pair separations ≥.001 m required for regular rank-2 solve. For 3 distinct noncollinear points use dimensionless q=|det|/(||u||||v||); also compute shortest/longest chord ratio. q<.001 or shortest/longest<.001 → singular guard (near-collinear or disproportionately short chord). At q=.001 or ratio=.001 boundary admitted only if residual checks pass. No least-squares fallback. If computed pivot outside supported bounds, unsupported, not a claim that no mathematical solution exists. For 3-position guide solve twice; uniqueness is conditional on these two material points, not uniqueness over all possible placements of joints on a body.

Define eps(L)=1e-10 m+1e-9 L, L=max relevant local chord/radius/link length in m (not global translation); distance residual max_i | ||X_i-C||-r |≤eps(L); normalized residual ≤1e-9 for ordinary well-scaled reference cases. Perpendicular residual |u·(C-M)|/||u||≤eps(L). For triple check all three distances and both linear equations after dividing each equation residual by chord length, not det. If guard passed but residual fails, nonconverged, no current trusted result. Preserve residual diagnostics only.

### 2.5 Assemble and verify guide candidate

Using O=C_A and D=C_B, a=r_A,c=r_B,b=||B1-A1||,g=||D-O||. Four-bar must close nondegenerately: longest < sum remaining; equality collinear-only. Reuse M03's approved classification and event domain rather than duplicate. Check all target lengths and closure residuals in world frame. Transform to M03 frame: e=(D-O)/g, f=J(e), local coordinates (dot(Y-O,e),dot(Y-O,f)); inverse Y=O+local_x e+local_y f. Local x is O→D. Ground role 1, input 2, cyclic lengths [g,a,b,c], marked point u=.5,v=0. Local input angle θ_i=atan2((A_i-O)·f,(A_i-O)·e), canonical [0,2π). A→D branch sign at each target is sign cross(D-A_i,B_i-A_i); nonzero signs must all agree. A sign near zero is not reliably regular; evaluate owner event/angle validity before admission. At a target whose exact owner query is tangent or within its singular guard, return M08_INTERVAL (singular) rather than assigning a branch sign to that target; this is the target-event exception to the branch/interval priority. If a valid regular owner query has two distinct solutions, select the matching sign and independently check fit. Never turn a near-zero cross product into an arbitrary regular branch. Owner exact target query at θ_i with same branch must reconstruct both A_i and B_i to within eps(L); verify signed orientation error wrapped into [-π,π)≤1e-8 rad (radian tolerance). Max target error is Euclidean max across all reconstructed A/B; check every target, not only first. This test detects wrongly assembled branches even when all three lengths agree.

Requested direction h=+1/-1. Starting θ1, travel increments Δ_i=mod(h(θ_i-θ_(i-1)),2π) in [0,2π). Require each >1e-8 rad, total span<2π-1e-8 rad. No extra turns or reversing. If equal-angle duplicate target or order requires ≥one turn → infeasible order for this bounded task. In particular the same set of poses may fail in one order or selected direction. θ(s)=mod(θ1+h s,2π), s_i cumulative, 0≤s≤span. Retain exact target angle query at s_i, including endpoints, to avoid floating rewrap. For interval verification lift M03 candidate/query-valid intervals and events into this unwrapped coordinate; require the entire closed requested interval inside a regular valid interval union, joining only across a regular periodic seam; any encountered tangency, coincident-centres event or numerical guard makes interval non-regular. No sampled-only check and no jumping branches. M03 validity semantics at exact events must prevail. An endpoint can have a unique pose but still fail the no-singularity design task.

Physical meaning: d=||D-A||; by cosine law cos μ=(b²+c²-d²)/(2bc), μ included angle at B (BA,BD). μa=min(μ,π-μ). d²=g²+a²-2ga cosθ; over a regular interval its extrema occur at endpoints and θ=kπ inside interval. μ increases with d, so minimum μa occurs at one of those same extrema. Query the owner at exact target endpoints and each interior kπ, take minimum μa of those finite valid queries. This is an interval-wide analytic certificate, not min of a plot. For W check max absolute of Ox,Oy,Dx,Dy≤W. Let marginAngle=μa_min-minAcuteRad, marginMount=W-maxAbsPivot. A candidate meets design when all fit/order/branch/interval checks pass and both margins nonnegative. Numerical guard bands |marginAngle|≤1e-8 rad, |marginMount|≤eps(L) return verdict boundary-review rather than claimed strict compliance (mathematical equality satisfies condition; do not grade boundary-review as independent success). Negative outside guard = not met. This is a selected kinematic criterion, not universal safe transmission angle, motor torque or manufacturing clearance. A low μa suggests a poor geometric moment arm for a force along coupler; no actual force computed.

### 2.6 Status, bounded method and outputs

Validation then rank, candidate lengths, rigidity/closure/fit, branch, ordering, continuous interval and design constraints; failure priority in that order except invalid schema/rigidity first. If both dyads fail report both deterministic diagnostics A then B. A construction may remain visible as known target data or explicitly labelled partial center/radius when valid. Never show failed candidate motion as current.

| Condition | Outcome / exact learner text |
|---|---|
| missing/nonfinite/range/shape or nonrigid target | invalid-input M08_INPUT/M08_NONRIGID: “Check the highlighted coordinates. The distance between the two marked points must stay constant.” |
| all points identical or only two distinct in three mode | underdetermined M08_RANK: “These positions do not determine one fixed pivot. Supply another distinct position.” |
| three distinct collinear | infeasible M08_COLLINEAR: “Three distinct points on one straight line cannot lie on a finite circle.” |
| short chord, near collinear or disproportionate chords | singular M08_CONDITION: “The positions are too close or nearly aligned for a reliable pivot. Spread them farther apart.” |
| residual fails/nonfinite calculation | nonconverged M08_RESIDUAL: “The calculated pivot did not pass its distance check. Change the positions.” |
| center or nonzero lengths outside supported domain | unsupported M08_BOUNDS: “This candidate is outside the model’s supported size range.” |
| coincident fixed pivots / zero link / degenerate or no closure | infeasible M08_CLOSURE: “These pivots and lengths do not form a nondegenerate four-bar.” |
| target branch mismatch or reconstruction mismatch | infeasible M08_BRANCH/M08_FIT: “The individual positions fit the lengths, but not one continuous assembly.” / “The forward geometry does not reproduce all required positions.” |
| repeated angle / wrong direction order | infeasible M08_ORDER: “The chosen input direction cannot visit the positions in order within one turn.” |
| interval intersects event, guard or gap | singular (event/guard) or infeasible (gap without event; event takes priority) M08_INTERVAL: “A limiting or singular position interrupts this motion. Change the pivots or direction.” |
| feasible regular interval, poor angle or mount constraint | valid run, verdict not-met: “The linkage moves through the positions, but does not meet the selected design limits.” |
| regular interval, threshold within guard | valid run, verdict boundary-review: “This candidate is too close to the selected limit to accept automatically.” |
| all regular and margins positive beyond guard | valid run, verdict meets: “All required positions are reachable in order on one assembly, within the selected geometric limits.” |
| unavailable owner geometry version | unsupported M08_DEPENDENCY: “Forward verification is unavailable for this model version.” No fake pose or pass. |

No event-limited successful M08 run: topic task rejects any event within required interval; do not pretend partial animation meets task. Static dyad mode has no cursor/playback. Only regular guide outcome permits sweep. Guide failed outcome may contain validated target outlines, center/radius/lengths where individually valid, rank and diagnostics as partial data; no fictitious motion, grade or current model export. Unsupported dependency is a T1 blocker; not an executed runtime state. Design constraints not met differ from invalid geometry, allow honest exploration of regular candidate.

Output shape proposal (JSON immutable S2): dyad {pointsSI, rank (0,1,2), distinctCount, conditionQ, chordRatio, centerSI, radiusSI, residualM, diagnostics}; condition/chord ratio only applicable for three distinct points, center/radius only unique selected valid result. Guide {dyadA,dyadB, O,D, lengthsSI:[g,a,b,c], targetAnglesRad, targetOrientationsRad, targetFitErrorsM, maxFitErrorM, closureResidualM, branch, direction, targetTravelRad, spanRad, ownerDomain/eventRefs, minimumAcuteRad, minimumAtTravelRad (earliest travel tie), angleMarginRad, mountMarginM, verdict, diagnostics}. Guide query {travelRad,thetaRad,A,B,P,phiWorldRad,psiWorldRad,muRad,acuteMuRad,closureResidualM}, world point coordinates through invertible transform, owner angle outputs plus frame bearing wrapped [-π,π). Include fixed pivots from run. Angle displays degrees 2 decimals, lengths/coordinates mm 2 decimals (exact field/table full precision accessible); residual scientific notation in m; rank integer, branch +/- text, dimensionless q to 6 significant digits. Undefined outputs null with status/reason in scalar Numeric or omitted when inapplicable. Never substitute zero. Identity includes complete parameter snapshot and model/owner configuration version; cursor and display options not hashed. S2/S3 state: parameter edit commit one run, deterministic cancellation and latest-request admission, readonly outputs, no renderer computation.

### 2.7 Dependency and algorithmic work bounds

M03 draft §2.2 currently accepts integer mm link lengths only, plus near-event guards designed for that lattice. Arbitrary synthesized centers produce continuous lengths, including targets supplied as finite decimals even when nominal lengths are integer. Do not round to fit M03 and do not fork its solver. Request upstream approved continuous SI length adapter/model revision with same role/branch/coordinate semantics, validated interval/events and numerical guard/closure handling for real lengths; test translated/rotated frames, near equality and noninteger values at owner. M08 will use owner pure validate/solve/query and interval metadata through approved public version, not private helpers. Adapter must preserve effective full dimensions and version in snapshot/run/export. No fallback approximation or separate M08 forward solver; reference-only calculations in §5 are not runtime implementations. M07 is conceptual prerequisite, no import. Owner approval also needed for shared construction tools and guide sweep integration. Until then guide run qualification is BLOCKED.

Work: at most two small 2x2 solves, ≤6 pair distances, ≤3 target forward queries, ≤4 periodic event lifts per owner period plus seam/guard checks; extrema candidates ≤4 (endpoints plus at most two interior kπ for span<2π); bounded sample cap 400 at 1°, 1500 at .25°, per segment. No stochastic search or iteration; only learner-selected offsets (finite case bank). Independent reference solver never invoked in production. Use analytic formulas and exact supported queries, no worker proposed for ordinary size; actual Q2 performance pending. Domain and numeric precision guards documented above; independent testing at exact thresholds, large offsets and near-rank conditions still required.

### 2.8 Sampling, playback, comparison and recovery

Guide default paused at s=0 with target 1. Fixed step grid s=j·π/180 for j=0..floor(span/step), exact span appended; union target travels and interior kπ extrema and exact endpoints, dedup exact coordinates; when a grid point is within 1e-12 rad of target/event/extremum replace grid sample only with exact special coordinate; retain distinct special coordinates. Sort ascending. Query every sample through approved owner. Invalid sample stops and marks run nonconverged (certificate mismatch), no connecting line; no interpolation for cursor; sampled midpoint envelope is not an exact workspace bound. Refine .5°/.25°; compare common exact queries and sampled extrema differences; require max change between .5°/.25° ≤0.1 mm per envelope coordinate for labelled resolved sampled display, else label “Sampled range still changing”; do not claim global convergence from samples. Render chords, adaptively midpoint check ≤0.5 CSS px or split max depth 8, 8192 vertices then label resolution limited; display tessellation not exported. Dyad static has no grid or playback.

Play advances travel s monotonically using elapsed display time, stops at final target (no loop); step ±1° clamped to endpoints and paused; exact field/slider and target buttons pause. Direction is an input, not reverse playback; backwards step only visual review. Reduced motion and hidden tab pause, no automatic start. If valid parameter change preserves regular sweep choose closest travel to old numeric travel by clamping within new interval; exact target retained if old and new target coordinates correspond identically, otherwise numeric rule; ties smaller travel, no branch change except newly synthesized branch explicitly labelled. Invalid edit pauses and old results marked previous, disable grading/export; clear affected geometry until new valid run. Reset restores exact entry preset including cursor, direction and limits; U4 undo history, cancel pending edit, focus preserved. No fake motion in static modes.

## 3. Teaching content and experiment design

Stable content blocks intro-I1, concepts-C1..C5, experiment-E1, solve-S1..S4, assessment-Q1..Q4, summary-SUM1, version 0.2. Actual candidate lesson below; table answer rules and IDs are not learner-facing prose. Fixed case bank, no seeded generator, no artificial random questions. All known geometry examples are new and idealized; answer tolerance separate from numerical oracle.

### 3.1 Introduction (I1)

A plate carrying a workpiece may need to move from a loading station to an inclined placement station. A linkage can guide the plate without a separately commanded motor at every joint. First specify where the plate should be; then choose the linkage. This reverses ordinary analysis, where the link lengths are given and we calculate the motion.

Think: if two points on a plate must visit two known positions, do we know exactly where to mount the fixed pivots?

Before starting: a four-bar has four rigid links joined by four pin joints. The ground fixes two pivots; one input angle normally determines the configuration once its assembly is selected. A coupler connects the moving joints. A point on a rotating rigid link travels on a circle around its fixed pivot. Recall midpoint, perpendicular line, Pythagoras and the cosine rule. All coordinates in the lesson are mm unless specified. The laboratory calculates in metres. You will construct candidate pivots, test whether the linkage visits the intended poses and decide whether its transmission angle is acceptable throughout the movement.

### 3.2 Concepts (C1–C5)

C1 — Three design questions. Function generation specifies a relation between input and output (for example, a valve angle for each shaft angle). Path generation specifies where a chosen tracing point should go, without necessarily specifying body orientation. Motion generation specifies the position and orientation of a rigid body. A marker following a line does not guarantee that a plate stays level. F01 labels O,A,B,D,P. Mark the two body points consistently; interchanging A and B reverses the reference orientation.

C2 — Two positions. Mark X1 and X2. Draw the segment between them and find its midpoint. A center must be equally far from both points; every point on the perpendicular bisector meets that condition. In F02, moving the center along the bisector changes the radius but not the two required positions. With X1=(0,0), X2=(60,0), the midpoint is (30,0), positive normal upward. A 40 mm offset gives C=(30,40), radius 50 mm. Predict the center at -40 mm before revealing: (30,-40), same radius. A single repeated point cannot determine a bisector.

C3 — Three positions. A second independent bisector fixes the intersection. Draw X1X2 and X1X3, their bisectors, then a circle through all three points. F03 uses (0,0),(60,0),(0,80); center (30,40), radius 50 mm. If the three points are distinct and collinear the bisectors are parallel; no finite circle exists. When nearly collinear, a small change in a point can cause a large shift of the center. Duplicate points add no independent condition. Explain why perpendicular bisectors, not angle bisectors, are used. The equations in §2.4 express the same construction in coordinates.

C4 — Guide the plate. On each target plate mark A_i and B_i so their distance remains constant. Construct a circle through A positions and another through B positions, giving O and D. Connect O-A, A-B, B-D, D-O. These are link lengths, not prescribed motor angles. In two-position guidance choose one center on each bisector. In three-position guidance there is a unique center for each fixed triple if noncollinear; different choices of material points on the body can give other mechanisms. F04 shows the three R poses and circle centers. Matching each target separately is only a first step; a mechanism with the same lengths may admit two assembly shapes. All requested targets must belong to one reachable assembly in the stated order, without passing an aligned limit. A linkage that visits the positions does not necessarily follow a specified intermediate path.

C5 — Check the design. At B examine the included angle between BA and BD. A right angle gives a favourable geometric moment arm for a force along the coupler, whereas an aligned pair is a motion limit for the selected input. Compare the smaller equivalent angle μa with a selected design threshold. Do not treat an endpoint-only or plotted minimum as proof for the whole motion. The distance AD changes with input angle; check endpoints and any 0°/180° (relative to ground) inside the motion, as explained in §2.5. Fixed pivots also need a suitable mounting area. The midpoint trace shows an approximate swept range, not physical clearance. No link thickness, load, speed or obstacle is represented.

### 3.3 Experiment (E1)

Each activity starts paused; prediction before reveal, observation and explanation required, incorrect prediction not penalized. Capture only task-matching committed evidence; explicit Check, Hint, Try again, Record observation. Diagnostic-only captures are separate from numerical results. Do not prefill response with answer. Guided choices hide extraneous controls but show effective inputs read-only. Explore exposes all applicable inputs and selected case.

| ID / LO | Learner wording, start, actions | Observation, acceptance, feedback and transfer |
|---|---|---|
| M08-A001 / LO1 | D2; “Will the circle still pass through both points if you move the pivot? Predict what happens to its radius.” Construct bisector; select t=+40,0,-40 mm; record three centers/radii. Classify a marker following a curve, an input-to-output angular relation, and plate orientation plus position. | V002/V003; centers (30,40),(30,0),(30,-40), radii 50,30,50 mm. Three correct captures and classification path/function/motion. Hint: all centers are equidistant; radius smallest at midpoint. Transfer: can a path alone control tool orientation? No. |
| M08-A002 / LO2 | D3; “Draw two perpendicular bisectors and locate the pivot. What happens if all three points lie on one line?” Construct independently, record center and radius; replace X3 by (120,0), then by (60,0), then (120,.001) mm, recover D3. | V004,V006–V008; center (30,40),50; collinear infeasible, duplicate underdetermined, near-collinear singular. Capture first valid and three diagnostic categories; restore D3. Feedback: near-parallel lines make location sensitive. Transfer: increase geometric spread of targets. |
| M08-A003 / LO2,LO3 | R3; “Design a linkage for these three required plate poses. Will matching each position guarantee the motion?” Build both pairs of bisectors, centers, links. Inspect target 1/2/3 and branch; compare R2 with chosen offsets; load defect BDEF and inspect its two required shapes. | V010,V011,V014. R centers (0,0),(120,0), lengths [120,30,100,80] mm; all branches +, R3 span 120°; R2 span 60°. BDEF radii fit, signs +/−. Require two completed constructions, R3 three valid target captures, one R2 valid capture and BDEF diagnostic with correct explanation. Transfer: alter pivots rather than force branch jump. |
| M08-A004 / LO4 | R3 W=150 mm, minimum 50°, CCW. “Does this candidate meet the limit everywhere? Predict before moving.” Inspect interval minimum, target markers, midpoint trace; change W to 100 mm; restore W, set minimum 60°; restore 50°. Compare 1°/.5°/.25° sampled trace. | V010,V015,V016,V020: minimum acute 58.75156°; W=100 fails mount by 20 mm; 60° fails angle by 1.24844°; restore meets. Record exact certificate, two not-met verdicts, restored valid state and explain sampled vs certified. Transfer: propose moving mounts or changing body-point locations, not threshold manipulation to conceal a failure. |

Explore: choose D2/D3/R2/R3/S2/S3/T2/T3/BDEF, edit one parameter or target coordinate, observe rank, candidate lengths, target error, branch and motion. Default case reset distinct from undo. No hidden automated optimizer. Compare A/B immutable results at aligned target labels and same world coordinate units; not a false comparison of unequal travel angles. Additional invalid diagnostic presets only as labelled such.

### 3.4 Solve (S1–S4)

P001/P002 teach signed two-position center calculation; P003/P004 teach three-position center calculation; P005/P006 and P007/P008 apply each to four-bar guidance and feasibility. All givens original; fixed named presets from §5; exact target coordinates in case table, no rounded visible labels used as model input. Learner tolerance ±0.1 mm per coordinate/length, ±0.2° for angles, exact rank/category/sign. For metre benchmark ±0.0001 m. Hint steps unlock only on request; Show solution makes practice credit non-independent. Provide Open exact case after answer attempt, not before unseen check if it reveals answer. All units signed.

**M08-P001 worked, basic (D2/V002).** Given X1=(0,0), X2=(60,0), t=+40 mm, find C,r. Draw chord, midpoint M=(30,0), n=(0,1). C=M+t n=(30,40). r=√(30²+40²)=50 mm. Check both distances 50 mm. Hints: midpoint first, then signed normal; positive left of directed chord.

**M08-P002 unseen practice, basic (V005).** X1=(0,0), X2=(0,80), t=-30 mm. Find C,r and side. After attempt: M=(0,40), n=(-1,0); C=(30,40), r=√(40²+30²)=50 mm, right side of upward chord. Incorrect sign: draw +normal before multiplying t. Hint: rotate chord CCW, not screen-down. Exact dyad2 case.

**M08-P003 worked, basic (D3/V004).** X1=(0,0), X2=(60,0), X3=(0,80) mm. First bisector x=30; second y=40. Unique intersection C=(30,40), radius 50. Check third distance √(30²+(-40)²)=50. The perpendicular lines intersect at right angle here, not generally. Optional benchmark V001 uses (0,0),(2,0),(0,2) m: x=y=1 m, r=√2=1.4142135623730951 m.

**M08-P004 unseen practice, intermediate (V009).** X1=(10,20), X2=(70,20), X3=(10,100) mm. Locate C and radius; state rank. Bisectors x=40,y=60, rank 2, C=(40,60), r=50 mm. Hints: midpoint of each segment from X1; translation changes center but not radius. If answer (30,40), forgot world origin. Open exact dyad3 case.

**M08-P005 worked, intermediate (R2/V011).** Given first two R plate poses and t_A=25.980762113533 mm, t_B=-79.946234182599 mm, CCW, W=150, threshold 50°. A midpoint=(22.5,12.9903810567665), n approximately (-.8660254,-.5); O≈(0,0). For B midpoint=(97.817367584073,76.807103701929), n≈(-.277469,.960734) (illustrative rounded normal); use full coordinate formula to obtain D≈(120,0). Calculate a≈30,b≈100,c≈80,g≈120 mm. Both target branch signs +. Travel 60°, d range 90–108.1665383 mm; minimum acute 58.75156°. Mount margin 30 mm, angle margin 8.75156°. Meets selected criterion. Check target distances, then use full-interval verification. Hint: do not average A and B across the same pose to find O; each center uses one material point across poses.

**M08-P006 unseen practice, intermediate (S2/V013).** First two S poses, t_A=17.320508075689, t_B=69.862518815422 mm, CCW, W=150, threshold 50°. Find pivots/lengths, ordered travel, minimum acute and verdict. Solution: apply midpoint/normal separately, O≈(0,0),D≈(100,0); g,a,b,c≈100,20,90,70 mm. Both signs +, travel 60°, d range 83.2820412–101.9803903 mm, μa_min≈61.23110°, meets. Hints: normalize each chord; check two target angles; query endpoints and any kπ in interval. Wrong negative B offset: normals depend on ordered points, not absolute location.

**M08-P007 worked, intermediate (R3/V010).** All R poses. Solve the two linear bisector equations for A, then B. For A, u=(-15,25.9807621), v=(-45,25.9807621) mm; right sides 450 and 1350 mm². Subtract gives -30 z_x=900, z_x=-30 mm, z_y≈0; O≈(0,0). For B, u≈(5.6347352,1.6273659), v≈(-18.7807812,-9.0363958) mm; substitute full table values into §2.4 → z≈(25,-75.9934208); D≈(120,0). Link lengths 120,30,100,80 mm. Strict Grashof: 30+120=150<80+100=180; ground adjacent to shortest, crank-rocker. Branch + for all; 0°,60°,120° targets; no event in interval because 20<d<180 everywhere and d ranges 90–137.47727 mm here. μa_min=58.75156°, exceeds 50°, mounting margin 30 mm. Candidate meets selected limits, not a clearance or strength certificate. Hints: set up two equations with same unknown z, check determinant, then forward path.

**M08-P008 unseen practice, intermediate (S3/V012).** All S poses, W=150, threshold 50°, CCW. Determine pivots/lengths, branch, travel and minimum acute; justify. Solution: solve equations separately for A and B; center O≈(0,0),D≈(100,0). g,a,b,c≈100,20,90,70 mm. Target angles 30°,90°,150°, signs +; travel 120°, d interval 83.2820412–117.7459197 mm within (20,160). min acute 61.23110°; mount margin 50 mm; meets. Strict Grashof 20+100<70+90. Hints: compare exact endpoint distances with |b-c| and b+c; check whether kπ lies between endpoints. Do not use rounded figure coordinates. Independent reference data below.

### 3.5 Assessment (Q1–Q4)

One question at a time, no initial answers or solved overlays. Numeric tolerances as above; typed finite inputs; conceptual accepted reasoning choices explicitly listed. All required subparts correct for objective completion. Hint and retry without penalty; reveal makes current case practice only. Alternate fixed case not yet revealed required for independent success; once both viewed do not label subsequent answer unseen. Evidence records actual committed state, not visit or playback. In assessment, neutral target diagram/labels and unsolved construction, no auto-solved metrics until attempt unless the question is explicitly a design exploration.

| ID / LO | Unseen question and starting state | Answer, validation and alternate |
|---|---|---|
| M08-A005 / LO1 | “A gripper must arrive at two locations with two prescribed orientations. Which generation type? Do two positions of a chosen joint determine a unique pivot? Explain.” | Motion; no, locus perpendicular bisector for distinct points. Exact two choices and reasoning. Hint: is orientation specified? Alternate: cam-angle to follower displacement is function generation; marker on a curve without orientation is path generation. |
| M08-A006 / LO2 | Two-position X1=(10,20), X2=(70,20), t=+40 mm; construct center/radius. Then explain why X3=(130,20) cannot define a finite circumcenter. | (40,60),50 mm; three distinct collinear infeasible; construction rule §4.3. Alternate scale all given coordinates and offset by 0.5: (20,30),25 mm; X3=(65,10), collinear. Hint: bisect chord, then apply signed offset. |
| M08-A007 / LO3 | T3 targets, CCW, W=150, 50°. Construct two fixed pivots, give lengths, branch and input travel, explain need for interval check. | O≈(0,0),D≈(110,0), lengths [110,25,95,75], branch +, travel 120°. Require successful construction, correct values and explanation “matching lengths at targets is insufficient; same branch and no singularity on ordered interval.” Alternate U3 scaled T by .8: [88,20,76,60], O=(0,0),D=(88,0), branch +, travel 120°. V017,V018. |
| M08-A008 / LO4 | T2, W=150, min 50°, CCW. Choose between offset pair (0,0) and (21.650635094611,74.977886316766) mm, or enter an alternative pair and justify if meets. Start with zero offsets, explicitly unsupported length (not a valid result). Do not change targets/direction/limits. | Second pair gives [110,25,95,75] mm, branch +, span 60°, min acute 59.47587° and mount margin 40 mm. First pair output radius ≈1.82114345 mm outside supported domain. Accept any committed alternative that meets strict margins, all target and branch/order/interval checks using approved owner. Require saved valid paused run, accurate min angle within tolerance and reason for rejection of first pair. Alternate U2 scaled targets and offsets .8, W=150, min 50°, span 60°, min acute same, mount margin 62 mm; zero pair c≈1.45691476 mm. V019. |

A006 alternate scaled center/radius independently by similarity; A008 alternatives assessed by admitted results only, not a list of fabricated solutions. Diagnostic reasoning answers do not become valid numerical runs. Keep attempt drafts when switching between assessment and experiment; do not accidentally disclose answers through help panel, caption, comparison history or default overlays. A008 deliberately permits model feedback as design task, not memorization.

### 3.6 Summary (SUM1)

Synthesis starts with required motion and seeks geometry. A chosen rotating joint stays equally distant from its fixed pivot. Two distinct positions give a bisector family; selecting a signed offset fixes one candidate. Three distinct noncollinear points determine a circle. Two separate pivot constructions give a four-bar for a rigid plate, but the ordered poses must still be checked on one assembly.

| Idea | Relation |
|---|---|
| Two positions | M=(X1+X2)/2; n=J(X2-X1)/||X2-X1||; C=M+t n |
| Radius | r=||X1-C|| |
| Three positions | 2u·z=||u||²; 2v·z=||v||²; det≠0 |
| Link lengths | g=||D-O||, a=||A-O||, b=||B-A||, c=||B-D|| |
| Candidate fit | same branch, exact target reconstruction, ordered regular interval |
| Transmission criterion | μa=min(μ,π-μ); check interval extrema, not only targets |
| Limits | ideal planar links, no physical interference, load or manufacturing guarantee |

Transfer to M07 special linkages (approximate vs exact path) and K01 velocity analysis when available; links only if actually available, otherwise plain notice. Print summary. No claim of syllabus coverage.

## 4. Topic-specific GUI and interaction contract

### 4.1 Layout and visualization

2d-only under U7. All objectives depend on equal-aspect planar geometric constructions, circle intersections, actual link anchors and signed angle; 3D adds no scientific benefit, can obscure bisectors, and is not requested. No WebGL, external assets or second solver. Original F01–F04 described above. Common shell and tokens U1–U10. Intro prose with diagram and outcomes; Concepts ordered C1–C5 with short figure captions and optional mathematics; Experiment construction-first, task and prediction, metrics, paired target diagram/learner construction on stage (toggle rather than two tiny panes), playback only for admitted guide sweep, inspector, table/plot, observations. Solve progressive reasoning and exact case link; Assessment navigator, unsolved input/diagram then feedback; Summary concise printable table. Desktop workspace at main width≥900 stage/inspector; otherwise stack in DOM order task, metrics, diagram, playback, controls, results, advanced, observation. Essential guided fields fit before scroll per U2, mobile coordinate table locally scrollable with reflowable labelled rows, no drag required. No duplicated role labels or audit language.

Guided A001 exposes offset and construction tool; A002 third point and construct/reset; A003 mode/preset/construct/target buttons; A004 W/minimum/target travel and refinement; effective parameters read-only. Explore mode controls all applicable §2.2 fields. Mode switch resets to corresponding named entry preset after confirmation of unsaved observation; no silent reuse of incompatible points/offsets. Commit complete table transaction, not intermediate malformed rows. Mode-specific controls hidden only when inapplicable (offsets absent in 3-point mode, mounting/direction absent in dyad, no static playback). Numeric entry/slider equivalence, units always visible. Read current position action provides labelled world coordinates, rank/center, branch, angle, reason, dimensions and verdict to assistive technology; no live speech on every frame.

### 4.2 Geometry and plots

World x,y in mm, equal aspect, screen y inverted only at renderer; axes, scale bar in drawing units (not uncalibrated print mm). Target A_i-B_i outlines dashed labelled 1..3; input OA solid input token, AB coupler token, DB output token, ground OD neutral support hatching; pivot markers distinct from moving points, P orange marked point, dashed midpoint trace. F02/F03 chord thin grey, bisector dashed contrast, selected signed normal labelled +n, radii/circle optional explicit toggle. Draw from model coordinates; bisector construction state distinct from model truth. Fit union of target points, solved centers and valid sampled moving positions, stable while scrubbing, pad at least 24 CSS px for labels; Fit/zoom/expand display-only. Rank failure retains targets/chords and diagnostic, not invented center; infeasible guide shows known target outlines, possible center candidates clearly labelled “not verified motion”. No solved center on unseen construction before Check/Reveal. Provide accessible numeric equivalent for every geometry and line.

Metrics dyad: rank, radius, center (pair); guide: max target error, min acute angle, mounting margin, verdict. Exact table includes lengths, positions, orientation, target residuals, branch, target travel, angle/distance margins and events/diagnostics. Primary guide plot μa (°) versus travel (°), threshold dashed labelled, exact cursor and target markers; fixed y range 0–90°, x [0,span]; optional included μ plot separate 0–180°. Plot and table same owner query; no line across any gap, no fake y for invalid cursor. Spatial midpoint trace P_x,P_y in diagram, not second unlabelled plot. Sample envelope table x/y min/max in mm explicitly sampled (grid recorded). No physical timing. Static dyad no synthetic series; show exact distance table for each point. Sample CSV full precision. A/B comparison same model/convention/targets, show changed offsets/limits and both verdicts, aligned target labels and world scale, differing spans independent axes with normalized progress prohibited as exact coordinate comparison. If targets differ, side-by-side only with explicit difference. No pin stale state.

### 4.3 Learner graphical construction

Actual construction, not display of solved geometry. Allowed select chord endpoints, segment, midpoint, perpendicular through selected midpoint, intersect lines, point on line with signed offset, compass circle center/radius, measure length, undo/redo/reset; numeric alternative enter endpoints/line equation/point coordinates. In 2-position mode select endpoints, draw segment, construct midpoint, perpendicular, select point on bisector or type signed t, draw circle and measure distances. In 3-position mode build two bisectors from X1 to X2 and X1 to X3, intersect, draw circle; paired guide repeats for A/B, connect O,A1,B1,D. Exact geometric tool operations from selected learner objects are permitted, but model answer not seeded or snapped. Snap only to explicit selected supplied points or previously constructed intersections/midpoints (hit radius 8 CSS px, confirm keyboard-equivalent); free placement no snap to hidden answer. Numeric line normalized to unit normal, sign invariant. Score construction in physical coordinates: midpoint error ≤0.1 mm, perpendicular angle error ≤0.2°, line-to-midpoint ≤0.1 mm, point-to-bisector ≤0.1 mm, final pivot coordinate error ≤0.1 mm per component and radius error ≤0.1 mm. For chosen two-position t also check signed projection within 0.1 mm. Three-point intersection required via actual two distinct chord bisectors; accept equivalent chord pair for Explore/assessment, but guided requested pair as stated. Both bisectors must be independent. Each drawn radius must match model center-point distances within 0.1 mm, circle through targets. Guide check candidate linkage connects exactly correct labelled joints; tolerance geometric not pixels. Scale tolerances are for precision entry and zoomable construction; graphical calibration with weak learners pending. For metre benchmark use same physical tolerance or numeric entry; zoom localized. No grade for cursor clicks on hidden correct point. Feedback first offending step, hint midpoint/perpendicular, then reveal after explicit request; reveal marks construction no independent credit. Undo/redo history ≤30 operations; changing target case requires confirmation, clear only active draft. All tools keyboard and touch equivalent via labelled selections and numeric fields. Construction evidence stores actual objects/constraints, not screenshots alone.

### 4.4 Evidence and recovery

Master E1/E2: immutable run, observation ID separate, content/model/schema/owner versions, input SI and effective precision, assumptions, branch/direction, solver config, exact cursor and sample policy, runId, app commit, timestamp, actual computed result statuses. Dyad CSV point index,x_m,y_m,distance_m,residual_m,status,reason; static JSON omits cursor/grid. Guide CSV travel_rad,theta_rad,branch,status,reason,A_x_m,A_y_m,B_x_m,B_y_m,P_x_m,P_y_m,phi_world_rad,psi_world_rad,mu_rad,acute_mu_rad,closureResidual_m; separate target table target index, required A/B coords, reconstructed A/B, fit errors, status; metadata companion JSON includes target identities, sampled envelope, exact min certificate and owner version. Missing outputs empty with reason. Failed candidate diagnostic observation may include validated inputs and rank/partial valid quantities, never fabricated current numerical export. Valid regular not-met case export allowed honestly with verdict. JSON import strict schema/version/size and re-solve using compatible owner, never trust imported scores or results; incompatible historical read-only/ungraded. Observation and assessment store learner prediction, actual constructed objects/capture IDs, explanation choice, note, attempt/reveal status. No auto-completion or PII. Share case cap E1; oversize use JSON. Print objective, actual input diagram, computed results/limitations, observations and conclusion, no certificate. Stale/invalid edits pause, disable capture, grade and current export; corrected commit restores exact query or diagnostic; failed save does not show success.

## 5. Verification cases and source approval

### 5.1 Fixed case inputs (original)

All coordinates below in mm, converted individually to SI; nominal ideal integer lengths are not a rounding instruction. R/S/T numbers supplied at displayed full precision, chosen from known nominal linkages by independent triangle-bearing calculation; U = each T coordinate multiplied by 0.8 (do not truncate). R2/S2/T2/U2 first two rows; R3/S3/T3/U3 all three. Direction CCW, W=150 mm, min acute=50° unless overridden; guide2 offset pairs in table. D2/D3 as §2.2. All modes use fixed solver config §2.2.

| Case | i | A_x,A_y | B_x,B_y |
|---|---:|---|---|
| R | 1 | 30,0 | 95,75.993420767853 |
| R | 2 | 15,25.980762113533 | 100.634735168146,77.620786636005 |
| R | 3 | -15,25.980762113533 | 76.219218804104,66.957025007665 |
| S | 1 | 17.320508075689,10 | 85.695104454681,68.522769671384 |
| S | 2 | 0,20 | 77.239257698017,66.196288490086 |
| S | 3 | -17.320508075689,10 | 59.412643589916,57.032153208877 |
| T | 1 | 24.148145657227,6.470476127563 | 92.121432044351,72.837880308636 |
| T | 2 | 6.470476127563,24.148145657227 | 88.606271721413,71.883992587655 |
| T | 3 | -17.677669529664,17.677669529664 | 66.734267069045,61.262356744964 |

| guide2 case | t_A,t_B mm |
|---|---|
| R2 | 25.980762113533,-79.946234182599 |
| S2 | 17.320508075689,69.862518815422 |
| T2 | 21.650635094611,74.977886316766 |
| U2 | T2 offsets ×.8 |

BDEF: A1=(0,0),A2=(60,0),B1=(0,80),B2=(60,80), offsets -40,+40 mm (both normals up), O=(30,-40),D=(30,120), W=150, threshold 50°, CCW. Lengths [160,50,80,50] mm; signs +,-; length fit exact but branch defect; fixed branch forward error at second target about 38.8057 mm. It also exceeds motion feasibility in the requested interval; diagnostic priority branch.

### 5.2 Executed independent calculations

Executed 4 Dec 2026 in local Python/NumPy tool environment, not production code or pinned CI. Three-position oracle solves the global squared-distance linear system using numpy.linalg.solve; two-position oracle independently solves equidistance plus signed normal projection as two linear equations (not the production midpoint expression). Reconstruct B by triangle bearing + branch-signed arccos, not circle-intersection runtime algorithm; compute target length residuals and signed determinants. Check interval d extrema at endpoints and kπ, cosine rule μa. This is independent of M03 implementation (no production solver imported). For defect only, cosine clamping in exploratory reference does not authorize physically infeasible angles; branch sign mismatch is sufficient for rejection. Reference calculations in mm, converted for SI comparison. Rounded authored table values below not substitute for full precision input.

| Fixture | Complete effective case / query | Expected reference result (units as noted) | Disposition |
|---|---|---|---|
| V001 | dyad3 (0,0),(2,0),(0,2) m | C=(1,1) m, r=sqrt2 m, rank 2 | benchmark solved, center executed; r by exact Pythagoras |
| V002 | D2 t=+40 mm | C=(30,40) mm,r=50 | executed |
| V003 | D2 t=0,-40 mm (two subcases) | C=(30,0),(30,-40),r=30,50 | executed; also exact symmetry |
| V004 | D3 | C=(30,40),r=50 mm, rank 2 | executed center, exact radius |
| V005 | dyad2 (0,0),(0,80) mm,t=-30 | C=(30,40),r=50 | executed |
| V006 | dyad3 (0,0),(60,0),(120,0) mm | det=0, rank1 inconsistent, infeasible | determinant executed |
| V007 | dyad3 (0,0),(60,0),(60,0) mm | two distinct, rank1 consistent, underdetermined | distinct count executed |
| V008 | dyad3 (0,0),(60,0),(120,.001) mm | q≈8.33333333e-6, singular guard; unconstrained center y≈3600 m | determinant/center executed; no admitted result |
| V009 | dyad3 (10,20),(70,20),(10,100) mm; dyad2 first two t=40 | C=(40,60),r=50 mm | executed both |
| V010 | R3 target travel 0,60,120° | O≈(0,0),D≈(120,0), lengths 120,30,100,80 mm; signs +++; span120°, d min/max 90/137.477270849 mm, min acute58.751558738°, meets | executed |
| V011 | R2 target travel 0,60° | same nominal pivots/lengths, ++, d max108.166538264, min acute58.751558738°, meets | executed |
| V012 | S3 target travel 0,60,120° | O≈0,D≈(100,0), 100,20,90,70 mm, +++, d min/max83.282041191/117.745919739, min acute61.231102628°, meets | executed |
| V013 | S2 0,60° | same S lengths, ++, d max101.980390272, minimum61.231102628°, meets | executed |
| V014 | BDEF at both targets | lengths 160,50,80,50 mm, signed crosses +2400,-2400 mm²; infeasible branch | executed |
| V015 | R3 W=100 mm | mount margin -20 mm, regular but not-met | derived from executed pivots |
| V016 | R3 min acute=60° | angle margin -1.248441262°, regular but not-met | derived from executed minimum |
| V017 | T3 and T2 | O≈0,D≈(110,0), lengths110,25,95,75 mm; +++/++; span120/60°, min acute59.475869680° | executed both |
| V018 | U3 and U2 | O≈0,D≈(88,0), lengths88,20,76,60 mm; same angles and signs as T, distances ×.8 | executed both |
| V019 | T2/U2 offset pair (0,0) | c≈1.821143451/1.456914761 mm, unsupported | executed |
| V020 | R3/S3/T3/U3 sampled midpoint range | grid results below | executed refinement |

Numerical maxima across eight regular guide inverse/target checks (R/S/T/U each 2 and 3): maximum absolute target link distance residual 6.394884621840902e-13 mm = 6.394884621840902e-16 m; maximum forward target B Euclidean error 6.545097600274714e-13 mm = 6.545097600274714e-16 m. For eight successful reference cases A is input to independent bearing reconstruction; production must independently verify reconstructed A as well. Nominal lengths/pivots match within about 1e-10 mm. These are executed reference observations, not tests of proposed production guards, schemas or API. Reference residuals are well below S4 target for these ordinary cases; no universal precision guarantee. No fabricated qualification PASS.

Reference reproduction (mathematical recipe, no executable test file in Phase A): for each target triple in mm set rows of Q=2(X_i-X_1), RHS=dot(X_i,X_i)-dot(X_1,X_1), i=2,3; solve Q C=RHS using independent linear algebra. For two points use first row above and second row n=J(chord)/norm(chord), RHS_2=n·M+t. Radius from first point. For forward check take A from target, d=norm(D-A); bearing beta=atan2(D_y-A_y,D_x-A_x), gamma=acos((b²+d²-c²)/(2bd)), B_ref=A+b(cos(beta+sign·gamma),sin(beta+sign·gamma)). Do not call acos for infeasible distances; compare each requested point with one fixed branch. Compute θ in O→D frame; unwrap directed increments, d extrema at endpoints and kπ. This reference formulation is intentionally different from M03 proposed production circle-intersection method. Store executable independent reference and pure data only in later authorized phases.

Executed midpoint envelope refinement: independently calculated bearing curve on uniform subdivisions (121,241,481 samples, endpoints included for nominal 120° span), no interpolation. This is a reference grid study, not exact final union-grid implementation. Values mm (min x,min y,max x,max y); rounded here to 6 decimal places.

| Case | 1° | .5° | .25° |
|---|---|---|---|
| R3 | 30.609609,37.996710,65.037128,52.632363 | 30.609609,37.996710,65.037128,52.632989 | 30.609609,37.996710,65.037128,52.632989 |
| S3 | 21.046068,33.516077,51.507806,43.395918 | 21.046068,33.516077,51.507806,43.395918 | 21.046068,33.516077,51.507806,43.395918 |
| T3 | 24.528299,39.470013,58.369139,48.028377 | 24.528299,39.470013,58.369406,48.028377 | 24.528299,39.470013,58.369548,48.028456 |
| U3 | 19.622639,31.576011,46.695311,38.422702 | 19.622639,31.576011,46.695525,38.422702 | 19.622639,31.576011,46.695639,38.422765 |

Maximum .5° to .25° envelope difference about .000143 mm (T3 max x). This demonstrates refinement behavior only for these cases; exact target/extremum inclusion, sample-grid parity and tessellation remain tests. For reference comparisons use componentwise atol=1e-10 m, rtol=1e-8 (coordinates/lengths), angle atol=1e-9 rad plus rtol=1e-8 using wrapped difference where appropriate, distance residual ≤1e-9 normalized by longest dimension for regular ideal cases and §2.4 eps; classifications/statuses exact. Near guards separate adversarial review, not inflated tolerance.

### 5.2a Additional boundary reference evidence

Executed independently in Python/NumPy and mpmath 1.3.0 (60 decimal digits), 4 Dec 2026. These checks extend the original reference calculations; none executes a runtime model or production test. Numerical decimal target tables below are rounded to 12 decimal places in mm where needed; nominal algebraic tangent geometry is distinguished from finite-representation guard behavior.

| Fixture | Effective inputs / query | Calculated expectation |
|---|---|---|
| V021 | dyad2/3 all points (0,0) m; offsets default for dyad2 | 1 distinct, rank0, underdetermined (distinct count executed) |
| V022 | dyad2 (0,0),(.0005,0) m,t=.04 m | chord .0005 m < .001, singular guard (length executed) |
| V023 | dyad3 (0,0),(.06,0),(.12,y) m; y=.00012 or .000121 | q=0.000999999500000375 or 0.0010083328207292682 respectively (60-digit calculation); first singular, second rank2 but eventual pivot outside supported bounds (y center ≈29.75 m); no valid admitted result in either case |
| V024 | R3 rotated +90° about origin then translated by (12,-15) mm; same W/minimum/direction | centers (12,-15),(12,105) mm; nominal lengths/angle and branch unchanged; linear solves executed |
| V025 | R3 with only B2_x increased 1 mm | b2≈100.85766937 mm vs b1≈100, nonrigid invalid-input (distance executed) |
| V026 | R3 target order 1,3,2 CCW; all other inputs unchanged | increments 120°,300° =420°, infeasible order, arithmetic executed |
| V027 | guide2 tangent case below | [60,30,50,40] mm; at second target d=90=b+c, included μ=180°, aligned, singular interval; target event/guard rather than regular branch. Executed two pivot solves; nominal exact tangent geometry and cross=0 by hand, finite-input cross ~7.1e-14 mm² |
| V028 | guide2 gap case below, CCW | nominal [70,30,50,40] mm; both regular target signs +, d=60.827625303 mm at both, but travel240° crosses outer events at 123.203822530° and 236.796177470°; singular interval, no animation |
| V029 | V028 same data, CW | travel120° across regular seam, d minimum40 mm, minimum acute51.317812547°, positive mount and angle margins, meets; extrema evaluated |
| V030 | guide2 seam case below, CCW | nominal [120,30,100,80] mm; target θ=300°,30°, travel90°, both signs +; d_min90 mm, μa_min58.751558738°, meets; endpoints and extrema evaluated |

All guide cases use W=150 mm, threshold50° unless changed above; V027 pivot at (60,0) lies inside W. Additional guide target table and signed offsets (mm):

| Case | A1; B1 | A2; B2 | t_A; t_B |
|---|---|---|---|
| V027 | (30,0);(60,40) | (-30,0);(20,0) | 0;20√2 (canonical binary64 equivalent) |
| V028/V029 | (15,25.980762113533);(63.162449680768,39.411266227209) | (15,-25.980762113533);(35.215928697610,19.750148952103) | -15;36.1677772071786 |
| V030 | (15,-25.980762113533);(66.672957139546,59.634105172789) | (25.980762113533,15);(103.425240241050,78.264151045885) | 21.213203435596427;-77.30166731318485 |

For V027 exact hand calculation O=(0,0), D=(60,0), first B=(60,40) makes a 30–40–50 triangle, second B=(20,0) is between A=(-30,0) and D. The executed two-equation inverse gave D_y≈-1.41e-15 mm. Do not force floating coordinates to zero or classify a rounded nominal event as exact; the proposed owner continuous-length guard must reject passage in this case whether represented as an exact tangent or within its numerical guard. V028/CW confirms same endpoints and assembly sign do not guarantee the requested direction is feasible. Target tables were generated from independent bearing reference; final production reconstruction of finite inputs and interval/event handling remain unexecuted.

High-precision R3 from the exact decimal table: O=(0,-1.59402911695123077e-13) mm; D=(120.000000000024474103,-5.33743036897358205e-11) mm. g=120.000000000024474103, a=30, b=99.99999999999975822059, c=80.0000000000580471319 mm. This agrees with binary64 reference to far below stated tolerance and illustrates why a discrete owner length grid cannot be imposed by silent rounding. High precision checked R3 and rank q values only, not all adversarial cases. These new fixture IDs supplement the objective map: LO2 V021–V023, LO3 V024–V028, LO4 V027–V030.

### 5.3 Remaining required scientific tests (not executed as production tests)

Test all V001–V030 reference cases and their declared guards in the eventual production model; also add invalid coordinate 2.1 m and nonfinite/extra key → invalid-input, near-duplicate and exact rank threshold, exact unsupported dyad center, equal pivot/zero link, impossible closure, threshold equality/guard and continuous noninteger dimensions. Use the complete V027–V030 target tables and test both sides of events; never round lengths to force nominal tangent classification. Reject incorrect branch and rank by explicit code, verify exact signed angle and all target positions, closure and owner identity. Near-singular reference high precision and complete boundary cases remain BLOCKED; no claim of complete qualification. Assess A006 alternate by exact similarity, test all numerical answer fields and every capture predicate. Proposed noninteger length owner integration tests required before T2. Grid study above does not test runtime grid implementation.

### 5.4 Browser, learning and source review

Planned tests, none executed: direct six routes, first-run A001 ready static paused; keyboard/numeric construction and reveal masking, undo/redo; A002 invalid rank and recovery; guide A003 target fit, branch defect, no fabricated pose; A004 edit margins, true no-singular interval certificate, compare and grid; all exact practice links and unseen assessments including alternate/reveal behavior; no stale grade or export during edit; plot/table/diagram exact owner query parity; exact endpoint stop, no wrap/reversal, hidden tab/reduced motion, parameter undo and reset; mobile target table and construction tool labels, 320 CSS px/200% zoom, 1366×768/1920×1080 essential bounds, keyboard-only and screen reader, three engines, screenshots and axe; JSON/CSV reparse, immutable run/observations, historical incompatible read-only, storage failure, import validation, metadata identity; Q2 latency/memory/device/security and root/subpath smoke. No 3D-specific tests (NA, 2d-only). Formal student/faculty walkthrough pending.

| LO | Content and method | Guided | Assessment | Reference |
|---|---|---|---|---|
| LO1 | I1,C1,C2,P001 | A001 | A005 | V002,V003 |
| LO2 | C2,C3,P001–P004 | A002,A003 | A006 | V001–V009 |
| LO3 | C4,P005–P008 | A003 | A007 | V010–V014,V017,V018 |
| LO4 | C5,P005–P008 | A004 | A008 | V010,V015–V020 |

Source discrepancy table: N1 four-bar strict inequality and transmission definition retained only as prerequisite conceptual alignment with M03, no copied examples or numeric source answers; N1 no located synthesis text → replaced by original extension, coverage unresolved for image-only pages; E1 external method conceptual corroboration only, no numeric answers adopted; E2 full pages unavailable, not verified in full. All actual M08 numerical answers are newly authored and checked to extent explicitly recorded. No institutional/source/public-content licensing approval inferred. Private original not uploaded.

## 6. Implementation and readiness

Phase A changes only this SSOT. No Phase B file, runtime manifest, solver, executable tests, shared files, lockfile, registry or deployment change. Later after explicit acceptance: draft/content.md referencing versioned blocks, optional draft/fixtures.json, rights-cleared original assets and permissible reference locators. After Q3/Q4 predecessor and T1 approvals: topic.ts, lesson.ts, model.ts (inverse only, owner import), Lab.tsx, topic-local assets and tests/reference oracle as needed. Proposed public interfaces static dyad models, swept guide models and strict candidate output; no version freeze until M03 continuous-input approval. Reusable construction tools under master L3/U8 require coordinator approval if not already supported. No duplicate forward solver. No production eligibility, no runtime release-enabled status.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | Phase A draft and executed independent calculations recorded; owner, faculty and near-boundary review pending |
| Source/rights and faculty content review | BLOCKED | N1 relevant text/images inspected and original extension identified, private full image-only intake/permissions/syllabus and independent reviewer pending |
| Upstream model contract | BLOCKED | M03 draft integer-mm interface incompatible with arbitrary continuous synthesis; approved continuous-domain/event API required; M07 prerequisite/refresher not approved |
| Scientific and content tests | BLOCKED | Local reference calculations only; additional edge cases, executable tests, owner integration pending |
| Integrated browser/UX/accessibility | BLOCKED | No application or executed browser tests; construction calibration pending |
| Performance/security/export | BLOCKED | No production model, device measurements, evidence round-trip or host checks |
| 3D-specific qualification | NA | 2d-only proposed |
| Candidate approval and release smoke | BLOCKED | No deployment, CI, publication or promotion |

Baseline source commit 553a49a2f4c7564d15c1b1cfc318a47d62aead02; master blob d572d394dee2c0eaab2458b838c41de24042039f. Topic commit recorded by Git history (avoid self-reference); branch content/m08. Candidate content/model 0.2-draft, schema 1; runtime dependency/version, lock qualification, reviewer decisions, CI run, artifact checksum, evaluation/public URL, rollback target not applicable to this authoring increment and remain pending for release. M01 F05 and Q3/Q4 sequential integration remain binding. Stop for owner review of this candidate; no Phase B or runtime start, no merge and no Actions dispatch.

## Central academic review hardening (4 December 2026)

This review increment is a draft, not an approval or a new production gate. Original author branch and reference evidence remain intact; central numerical spot-checks and their limitations are recorded in [review ledger](../../docs/MECHANISMS_REVIEW.md). Only accepted topic/model versions may be used in future T2. Reference calculations performed by an author or central AI are not independent faculty signoff. Any observation of an invalid or unsupported case records diagnostic status only, not a valid scientific pose or earned numerical credit. During Phase B keep a concise learner-facing path with advanced proof and edge cases optional, preserve exact problem IDs/keys, use only original cleared diagrams, and keep answer overlays unavailable until explicit reveal. Owner review, independent scientific/faculty reviewer, rights/syllabus disposition and applicable Q4 gates remain BLOCKED.
**M08 — continuous owner interface and evidence identity.** M03 owns forward geometry; do not round inverse-derived dimensions to its existing lattice, even when nominal targets were generated at integer mm. Use the proposed versioned continuous-length M03 adapter only after owner approval and independent qualification (M03 central review addendum). Require exact finite target and canonical snapshot values, robust classification, branch/interval metadata, and preservation of transformed world frame and full effective lengths in evidence. Verify every exact target and the full ordered unwrapped interval; an endpoint tangent or unresolved guard disqualifies a continuous-motion claim, even when target fit is within tolerance. A near-zero finite cross product is not proof of a valid regular target. No forward fallback; guide-mode qualification stays BLOCKED. Static dyad learning can be authored separately without implying guide readiness. A005–A008 remain manipulation/assessment activity identities; assign M08-P009–P012 respectively as stable assessment problem IDs, preserving A references and fixtures. Verify exact target fit and numerical conditioning separately from learner construction tolerance; no grade from a failed design or an automatically revealed construction.
