# Mechanism synthesis

<!-- M08 editorial version 0.4-b01-draft; source authority SSOT.md at H05 baseline 990e1d6c77bb13fad9a23e84ea3e15548ebe7bbe. Blocks are non-normative renderable manuscript candidates. Question, hint, and answer blocks are separate; comments and IDs are editorial metadata, not lesson prose. Do not present answer blocks or answer assets before their permitted reveal. No runtime lesson or approved experiment implied. Collapsed details protect the ordinary Markdown preview from accidental answer exposure only; raw public repository contents remain inspectable. For assessment, present only the selected variant and its own feedback; do not expose the other variant when one is revealed. No secure exam claim. -->

> Draft for academic review. The first part covers static pivot construction. The four-bar guidance study is supplementary; its interactive forward-motion verification is not available.

## 1. Introduction

<!-- block:intro-I1 -->
A packaging machine must transfer a small label plate from a horizontal loading station to an inclined placement station. The designer knows where the plate must start and where it must finish, but does not yet know where to place the fixed pivots or how long the links should be.

In mechanism **analysis**, the dimensions of a linkage are known and we determine its motion. In mechanism **synthesis**, we work in the opposite direction: prescribe the required motion, then find suitable geometry.

![Two required plate poses, with their two labelled material points; the pivots have not been chosen.](../assets/F00-application.svg)

If a pin joint must occupy two given positions, is there only one possible fixed pivot? In this lesson you will discover why the answer is no, and how one more position can change the problem completely.

### Before you begin

A rigid link turning about a fixed pin keeps its length constant. Its moving pin therefore lies on a circle. For a line joining two points, recall the midpoint and the perpendicular through that midpoint. In Cartesian coordinates, positive x is to the right and positive y is upwards; counterclockwise rotation is positive. Unless specified otherwise, all drawing dimensions and coordinates are in millimetres. A drawing scale is a coordinate scale, not necessarily a physical ruler scale on a screen.

Recall the distance formula: the distance between (0,0) and (30,40) is √(30²+40²)=50 mm. We will use this simple calculation repeatedly. A four-bar chain comprises four rigid links joined by four ideal pin joints; one link is fixed.

### Learning outcomes

By the end of the static part you should be able to:

- Distinguish function, path and motion generation, and explain why two positions of a moving pin leave a family of possible fixed pivots (LO1).
- Construct and calculate fixed pivots for two positions with a selected offset and for three noncollinear positions, and diagnose repeated, collinear and nearly collinear data (LO2).

In the supplementary four-bar design study, you will also learn to:

- Find the two fixed pivots and four link lengths for a prescribed pair of moving material points, and distinguish positional fit from continuous motion (LO3).
- Judge a candidate against a specified order, direction, mounting area and minimum acute transmission angle throughout its required motion (LO4).

Allow about 55 minutes for the main lesson when all activities are available; the detailed constructions and supplementary design study may need a second session. Begin with the first two construction activities.

## 2. Concepts

<!-- block:concepts-C1 -->
### Three kinds of synthesis

| Design requirement | Name | Example |
|---|---|---|
| Output angle or displacement as a function of the input | Function generation | Valve position for each shaft angle |
| Locus of a selected point | Path generation | Pen tip following a curved line |
| Position and orientation of a rigid body | Motion generation | A plate arriving at two prescribed poses |

![Three schematic design requirements: input/output relation, point locus and labelled body poses.](../assets/F05-generation.svg)

Knowing only the path of a marker does not determine the orientation of the body carrying it. For planar motion generation, label two distinct material points A and B on the body. Their separation remains constant, and the direction of A→B determines its orientation. Interchanging A and B reverses that direction by 180°. We prescribe only a finite number of poses in this lesson; we do not prescribe the exact path or time history between them.

**Think:** classify (i) cam angle to follower displacement, (ii) a tracing point's route alone, (iii) gripper location and orientation.

<!-- answer:concepts-C1-check; reveal after attempt -->
<details>
<summary>Feedback and answer</summary>

Function, path and motion generation respectively. Ask whether the requirement concerns an input-output relationship, a point's locus or the complete body pose.

</details>
<!-- end-answer -->

<!-- block:concepts-C2 -->
### Two-position synthesis — a family of circles

Let X₁ and X₂ be two distinct required locations of a moving pin. The unknown fixed pivot C must satisfy CX₁=CX₂, because both distances are the same rigid-link length.

![Given points X1 and X2, with their chord. No centre is shown.](../assets/F02a-chord.svg)

Construct the segment X₁X₂ and its midpoint M. Through M draw a line at right angles to the chord. Every point C on this perpendicular bisector is equidistant from X₁ and X₂: the two right triangles CMX₁ and CMX₂ have equal corresponding legs. Conversely, a point equidistant from the two ends must lie on this line.

![The midpoint and perpendicular bisector; the normal points towards the left of the directed chord.](../assets/F02b-bisector.svg)

Choose a signed distance t measured from M along the positive normal. When looking from X₁ towards X₂, the positive normal points to the left. A negative t selects the opposite side. This is a design choice, not an additional measured position.

Let u=X₂−X₁=(uₓ,uᵧ) and l=‖u‖. Write J(u)=(-uᵧ,uₓ), a 90° counterclockwise rotation. For l>0,

$$M=\frac{X_1+X_2}{2},\qquad n=\frac{J(u)}{l}.$$

$$C=M+tn,\qquad r=\sqrt{(l/2)^2+t^2}.$$

Here n is dimensionless, and l,t,r and the components of C have dimensions of length. In the example X₁=(0,0), X₂=(60,0), t=+40 mm, the midpoint is (30,0) and n=(0,1). The resulting centre is (30,40) and the radius is 50 mm.

![Completed two-position construction with midpoint, normal, signed 40 mm offset and circle of radius 50 mm.](../assets/F02c-result.svg)

At t=0 the centre is at the midpoint and the radius is the smallest possible, l/2. Positive and negative offsets of equal magnitude give the same radius but different centres. Thus the two given positions do not determine a unique pivot.

**Predict:** if the offset changes from +40 mm to −40 mm, will the circle still pass through both positions? What happens to its radius?

<!-- answer:concepts-C2-check; reveal after prediction -->
<details>
<summary>Feedback and answer</summary>

Yes. The new centre is (30,−40), and the radius remains 50 mm. The two centres lie on opposite sides of the chord.
![Three possible centres on the same perpendicular bisector, with radius circles.](../assets/F06-family.svg)

</details>
<!-- end-answer -->

**Optional coordinate proof.** From ‖C−X₁‖²=‖C−X₂‖², expand the second squared distance as ‖(C−X₁)−u‖². Cancellation gives 2u·(C−X₁)=u·u. Since M=X₁+u/2, this is u·(C−M)=0. This is the equation of the perpendicular bisector. Choosing t removes the remaining freedom.

If X₁=X₂, there is no directed chord and no unique normal; every centre is equidistant from the repeated point. Do not divide by zero or invent a normal. The construction needs a second distinct location.

<!-- block:concepts-C3 -->
### Three-position synthesis — a unique circle, if one exists

A third required position X₃ adds a second equal-distance condition. Draw the chords X₁X₂ and X₁X₃. Construct their perpendicular bisectors independently. Their intersection, if unique, is equidistant from all three points and is the required centre.

![Three required points and the two chords from X1; the centre and bisectors are not yet drawn.](../assets/F03a-chords.svg)

For X₁=(0,0), X₂=(60,0) and X₃=(0,80), the first chord has midpoint (30,0), so its perpendicular bisector is x=30. The second has midpoint (0,40), so its perpendicular bisector is y=40. Their intersection is C=(30,40). Set the compass to CX₁=50 mm and check that the circle passes through the other two points.

![Completed three-position circle construction, both chord midpoints and both perpendicular bisectors.](../assets/F03b-result.svg)

The two bisectors happen to be at right angles in this example. In general they need only be independent and nonparallel.

**Optional coordinate method.** Let u=X₂−X₁, v=X₃−X₁ and z=C−X₁. The same squared-distance subtraction gives

$$u_xz_x+u_yz_y=\frac{u_x^2+u_y^2}{2},\qquad
v_xz_x+v_yz_y=\frac{v_x^2+v_y^2}{2}.$$

If det=uₓvᵧ−uᵧvₓ is nonzero, eliminate one unknown at a time:

$$z_x=\frac{\|u\|^2v_y-\|v\|^2u_y}{2\det},\qquad
z_y=\frac{u_x\|v\|^2-v_x\|u\|^2}{2\det}.$$

Then C=X₁+z, r=‖z‖. The determinant has units mm² and each numerator mm³, so each component of z has units mm. The same equations work in metres if all inputs are consistently converted. For reliable calculation, use coordinate differences and scale both chords by their largest pairwise separation before solving; multiply the dimensionless result by that scale. Do not round intermediate values.

### When the construction fails

![Three distinct collinear points, two distinct points with one repeated, and nearly aligned points, shown as separate cases.](../assets/F07-rank.svg)

| Required locations | What the geometry tells us |
|---|---|
| One distinct point | No independent equal-distance equation; infinitely many choices, no unique bisector |
| Two distinct points | One independent equation; a family of centres on one bisector |
| Three distinct collinear points | Parallel, distinct bisectors; no finite circle |
| Three noncollinear points | Two independent equations; one algebraic centre |
| Three nearly collinear points | A unique algebraic centre can exist, but it may be extremely sensitive to small changes |

The rank of the coefficient equations is the number of independent equations. Three distinct collinear points give coefficient rank 1 but augmented rank 2: the equations are inconsistent. Three noncollinear points give both ranks 2. Two distinct points give both ranks 1, even when one is repeated.

**Advanced: sensitivity.** The quantity q=|det|/(‖u‖‖v‖) is the absolute sine of the angle between the two chords. A small q means the bisectors intersect at a very shallow angle. The construction also becomes unreliable if one chord is extremely short. In this bounded laboratory, each chord must be at least 1 mm and, for a three-point calculation, q and the shortest-to-longest chord ratio must be at least 0.001. These are numerical reliability limits, not definitions of mathematical collinearity. The supported static pivot coordinates are between −4 and +4 m per component, and radius is 1 mm to 4 m. Required coordinates are between −2 and +2 m per component. A centre outside these bounds is outside the laboratory's supported range, not a proof that a circle cannot exist.

For (0,0),(60,0),(120,0.001) mm, the second chord is nearly horizontal, and the calculated ideal centre would be about 3,600 m away. Reject this construction as too sensitive instead of pretending the points are exactly collinear. Increasing their spread may improve the result.

<!-- block:concepts-C4; conditional -->
### Supplementary study — guide a rigid plate using two dyads

![Labelled four-bar topology with fixed pivots O and D, moving joints A and B and midpoint P.](../assets/F01-four-bar.svg)

Suppose a rigid plate contains moving joints A and B. At every prescribed pose, check that AB has the same length. Construct a circle through the A positions to find O, and a separate circle through the B positions to find D. The two circles generally have different centres and radii.

The links are ground OD, input OA, coupler AB and output DB. Their lengths are

$$g=\|D-O\|,\quad a=\|A_1-O\|,\quad b=\|B_1-A_1\|,\quad c=\|B_1-D\|.$$

Two positions require two selected offsets, one for each moving joint. Three noncollinear positions of each joint determine its centre. This uniqueness depends on our choice of the material points on the plate; other choices can give other designs.

![Given three R plate poses with material points A and B marked.](../assets/R3-givens.svg)

Matching the distances at the target poses is necessary, not sufficient. For the same input angle, two circle intersections may give two assembly shapes. Define the branch by the sign of (D−A)×(B−A), where the planar cross product is uₓvᵧ−uᵧvₓ. A positive sign puts B on the left of the directed A→D line. A negative sign puts it on the other side. At alignment the sign vanishes. A nearly aligned shape must not be assigned an arbitrary branch.

![Separate examples of the two target shapes in the branch-defect geometry.](../assets/F08-branch.svg)

We must reconstruct both A and B at every target, choose one uniquely matching branch and establish that the same branch remains reachable throughout the prescribed interval. We measure the input angle θ counterclockwise from O→D to O→A, not from an arbitrary screen axis. For clockwise travel, follow decreasing θ; for counterclockwise travel, increasing θ. A path crossing 0° may still be continuous, but the requested interval must not cross an unreachable or singular region. Visiting positions 1, 3, 2 instead of 1, 2, 3 may require more than one turn.

**Optional coordinate explanation.** For g>0 let e=(D−O)/g and f=J(e). The local coordinates of a world point Y are ((Y−O)·e,(Y−O)·f). Recover the world point as O+x e+y f. This rotation and translation preserve distances and branch signs. The input angle follows from the atan2 of the local A coordinates. Keep all calculated link lengths at full precision.

<!-- block:concepts-C5; conditional -->
### Check the complete motion, not just the targets

At B the included transmission angle μ is the angle between BA and BD. The acute equivalent μₐ=min(μ,180°−μ) is between 0° and 90°. A right angle gives a favourable geometric moment arm for a force along the coupler. An aligned pair is singular for the selected input coordinate; it may be a motion limit or change point. This angle alone does not determine torque, power or safety.

![A labelled transmission-angle triangle, with d=AD and the angle at B.](../assets/F09-transmission.svg)

For positive link lengths, a regular configuration requires |b−c|<d<b+c, where d=AD. The cosine rule gives

$$d^2=g^2+a^2-2ga\cos\theta,\qquad
\cos\mu=\frac{b^2+c^2-d^2}{2bc}.$$

As d increases in the regular range, the included angle increases. The acute angle increases up to 90° and then decreases. Therefore the smallest acute angle on a continuous regular interval must occur at the smallest or largest d. Check the start and finish and every interior θ=0° or 180° (including equivalent angles after a full turn). This is stronger than reading a minimum from a sampled curve.

A square mounting region with half-width W, centred at the world origin, permits fixed pivots when each of |Oₓ|,|Oᵧ|,|Dₓ|,|Dᵧ|≤W. A candidate must satisfy both the mounting and transmission limits; a value extremely close to a limit requires review. A geometrically reachable candidate may fail the chosen design limit. A midpoint trace describes a sampled path, not collision clearance.

The supplementary exercises use ideal mathematical reference geometry. Four-bar lengths are limited to 10–300 mm in this study; a nonzero length outside this range is unsupported, not necessarily physically impossible. Coincident fixed pivots or zero link lengths do not form the required four-bar chain. The continuous-motion experiment is unavailable until the forward four-bar model can verify every target and the entire ordered interval on one regular assembly. Do not mistake a drawing, an isolated reachable pose or a sampled curve for that verification. No physical thickness, interference, loads or speed are modelled.

## 3. Experiment

<!-- block:experiment-E1 -->
### A moving pin with two required positions (M08-A001, LO1–LO2)

Start with X₁=(0,0), X₂=(60,0) mm and offset +40 mm. The answer is initially hidden. Predict whether moving the centre along the perpendicular bisector preserves both required positions and whether the radius will change.

![The two target points before any learner construction.](../assets/F02a-chord.svg)

1. Select the two labelled points and draw their joining segment.
2. Construct its midpoint. Draw a perpendicular through the midpoint.
3. Select the positive normal and locate the point 40 mm along it. Draw a circle centred at your point, passing through X₁. Measure both distances.
4. Check your construction. If a step is incorrect, revise it before revealing the completed construction.
5. After the construction attempt, set t to +40, 0 and −40 mm, in turn. Record the centre and radius for each setting. Explain what remained constant and what changed.
6. Classify a marker following a curve, an input-output angular relation, and a plate with required position and orientation.

| Offset (mm) | Centre (mm) | Radius (mm) | Both targets on circle? |
|---:|---|---|---|
| +40 | | | |
| 0 | | | |
| −40 | | | |

Can a path alone prescribe tool orientation? Explain.

<!-- answer:M08-A001; guided feedback after attempt -->
<details>
<summary>Feedback and answer</summary>

The three centres are (30,40), (30,0), (30,−40); radii 50,30,50 mm. Each circle passes through both targets. Offset selects a centre, while the two positions constrain it to the bisector. Classifications: path, function, motion. A path alone does not constrain orientation. Your record should contain your construction, all three matching observations and your classification with a reason. If distances differ, check the midpoint and perpendicular before changing the radius.

</details>
<!-- end-answer -->

### Find a pivot from three positions (M08-A002, LO2)

Start with (0,0),(60,0),(0,80) mm. Predict whether one circle can pass through the three positions.

![Three given points and chords, without a solved centre.](../assets/F03a-chords.svg)

Construct X₁X₂ and X₁X₃ independently. Find each midpoint, erect its perpendicular and locate their intersection. Draw the circle and measure all three distances. Check your construction, then record the centre and radius.

Keep the first two points fixed. Replace X₃ by (120,0), then (60,0), then (120,0.001) mm. Before each change, predict whether the centre will be unique, impossible, or too sensitive to calculate reliably. Record the diagnostic and explain why. Restore the original case. What change to the required positions could improve an unreliable construction?

<!-- answer:M08-A002; guided feedback after attempt -->
<details>
<summary>Feedback and answer</summary>

The starting centre is (30,40) mm, radius 50 mm. The replacements respectively give no finite circle, insufficient distinct points, and a nearly collinear construction too sensitive for reliable calculation. Record the reason instead of a centre or radius for a rejected case. Complete the original construction, record the three reasons and restore the starting positions. For collinearity explain the two distinct parallel bisectors; for repetition explain that one independent constraint is missing; for near alignment explain sensitivity rather than exact nonexistence. Increase geometric spread.

</details>
<!-- end-answer -->

### Construction tools and keyboard alternatives

For a checked construction, locate each midpoint to within 0.1 mm, make each perpendicular accurate to 0.2°, and keep the line within 0.1 mm of its midpoint. Your centre must lie within 0.1 mm of each required bisector, its coordinates and radius must agree within 0.1 mm, and the signed offset must agree within 0.1 mm when specified. The drawn circle must be centred within 0.1 mm of your selected centre and pass through each target within 0.1 mm radially. These tolerances refer to drawing coordinates, not screen pixels; use zoom or keyboard entry for precision.

For a ruler-and-compass construction, select or name the two point labels, draw a segment, construct its midpoint, then draw a perpendicular. With keyboard entry, select the same endpoint labels and enter the midpoint or line equation. A line constructed from selected objects can be intersected with another independently constructed line. For two positions enter the signed offset on the selected bisector; for three positions choose the intersection of two bisectors. Draw the circle from the selected centre and one required point. Use Undo or Redo to correct a construction. Zoom or enter precise coordinates if a small displacement is difficult to place.

A correct final number is not a substitute for the geometric construction. Check the bisector against its selected chord, the centre, the circle and its distances. For three positions, construct and check two independent bisectors. A diagnostic question does not require an impossible graphical construction.

### Supplementary four-bar investigation (conditional)

The following investigations describe the intended learning tasks. Work through the given geometry on paper and compare it with the reference explanations after attempting the tasks. Interactive forward-motion results, numerical captures and completion credit for these investigations are unavailable.

#### Choose pivots for three poses (M08-A003, LO2–LO3)

Use all three R target poses in P007 below, CCW, W=150 mm, minimum 50°. Before constructing, predict whether fitting all three poses alone guarantees motion. Construct the A bisectors and centre O first; then independently construct the B bisectors and centre D. Connect O,A₁,B₁,D,O and calculate all four lengths. Compare with the first two R poses and the offsets in P005. When forward verification is available, check all three exact R3 targets and one R2 target on their admitted branch. Do not animate an unsuccessful candidate.

Next consider BDEF: A₁=(0,0), A₂=(60,0), B₁=(0,80), B₂=(60,80), t_A=−40 mm, t_B=+40 mm. Inspect the two given targets. Find the centres and lengths; compare the sides of A→D on which B lies. Does an exact distance fit guarantee one continuous assembly?

![Branch-defect target outlines without pivot answers.](../assets/BDEF-givens.svg)

<!-- answer:M08-A003; conditional reference feedback -->
<details>
<summary>Feedback and answer</summary>

R gives O≈(0,0), D≈(120,0), [g,a,b,c]≈[120,30,100,80] mm, positive target branches; nominal R3 and R2 travels are 120° and 60°. BDEF gives O=(30,−40), D=(30,120), [160,50,80,50] mm; the cross products are +2400 and −2400 mm². Both targets fit the lengths but belong to different branches. Alter the candidate pivots rather than force a branch jump. When the interactive study becomes available, retain both constructions, the observations at all three R3 poses and one R2 pose, and your explanation of the BDEF rejection.
![Completed R3 construction with target overlays and fixed pivots.](../assets/F04-R3-result.svg)

</details>
<!-- end-answer -->

#### Check the design limits throughout the motion (M08-A004, LO4)

Use R3, W=150 mm, minimum acute angle 50°, CCW. Predict the effect of reducing W to 100 mm without changing the linkage. Restore W; predict the effect of increasing the angle requirement to 60°. Restore 50°. In a verified interactive experiment, record the exact interval minimum, the mounting margin and each verdict. Compare midpoint traces with 1°, 0.5° and 0.25° travel steps; explain why closer sampled envelopes do not prove an exact workspace bound.

For a direction comparison, use the V028/V029 targets and offsets:

| Pose | A (mm) | B (mm) |
|---|---|---|
| 1 | (15,25.980762113533) | (63.162449680768,39.411266227209) |
| 2 | (15,−25.980762113533) | (35.215928697610,19.750148952103) |

Offsets −15 and 36.1677772071786 mm; W=150 mm, minimum 50°. Compare CCW and CW. Keep CW and change the limit to 55°. Predict whether the two endpoint angles are sufficient to decide. Determine the minimum in the middle of the interval.

<!-- answer:M08-A004; conditional reference feedback -->
<details>
<summary>Feedback and answer</summary>

R3 minimum acute angle 58.75156°; reducing W to 100 mm fails mounting by 20 mm; increasing minimum to 60° fails by 1.24844°. Restoring the original limits gives ideal reference margins +30 mm and +8.75156°. The four original sampled R/S/T/U cases differ by at most about 0.000143 mm in their envelope coordinates from 0.5° to 0.25°; this is evidence about these sampled traces, not proof of exact extrema. CCW for V028 crosses forbidden geometry, whereas the CW V029 path has regular nominal geometry. With 55° threshold (V039), the two target acute angles are about 84.26°, but the interior value at 60° travel is 51.32°; the design fails. When the interactive study becomes available, retain the original interval check, the two failures, the restored case and your explanation of the difference between sampled and interval-wide quantities. Propose changing mounts or material-point choice, not hiding failure by changing the requirement.
![The nominal CW direction study, including the interior minimum witness; answer illustration.](../assets/F10-interval.svg)

</details>
<!-- end-answer -->

## 4. Solve

<!-- block:solve-S1 -->
### M08-P001 — Two positions, worked example

Given X₁=(0,0), X₂=(60,0) mm and t=+40 mm, find the fixed centre and link radius.
![Given chord for the two-position example.](../assets/F02a-chord.svg)

<!-- hint:M08-P001-1 -->
<details>
<summary>Hint</summary>

Find the midpoint of the chord.

</details>
<!-- end-hint -->
<!-- hint:M08-P001-2 -->
<details>
<summary>Hint</summary>

Rotate X₁→X₂ by 90° counterclockwise and normalize before applying t.

</details>
<!-- end-hint -->

<!-- solution:M08-P001 -->
<details>
<summary>Worked solution</summary>

M=(30,0) mm, l=60 mm, n=(0,1). Then C=M+40n=(30,40) mm. By Pythagoras, r=√(30²+40²)=50 mm. Check CX₂=√((60−30)²+(0−40)²)=50 mm as well. Since r≥l/2, the answer is reasonable. Draw the circle to confirm both required positions. 
![Completed worked construction.](../assets/F02c-result.svg)

</details>
<!-- end-solution -->

### M08-P002 — Two positions, practice

Given X₁=(0,0), X₂=(0,80) mm and t=−30 mm, construct the centre and find its coordinates, radius and side of the directed chord.
![Vertical chord, with no solved centre.](../assets/P002-givens.svg)

<!-- hint:M08-P002-1 -->
<details>
<summary>Hint</summary>

Which way does the directed chord point? Identify its left-hand normal first.

</details>
<!-- end-hint -->
<!-- hint:M08-P002-2 -->
<details>
<summary>Hint</summary>

Use M=(X₁+X₂)/2 and then apply the signed offset.

</details>
<!-- end-hint -->
<!-- solution:M08-P002 -->
<details>
<summary>Worked solution</summary>

M=(0,40), l=80, n=(−1,0). C=(0,40)−30(−1,0)=(30,40) mm. r=√(40²+30²)=50 mm. Both distances are 50 mm, and the centre is to the right of the upward chord. If your x-coordinate is negative, you have used the positive normal instead of the negative offset. 
![Completed vertical-chord construction.](../assets/P002-answer.svg)

</details>
<!-- end-solution -->

<!-- block:solve-S2 -->
### M08-P003 — Three positions, worked example

Given X₁=(0,0), X₂=(60,0), X₃=(0,80) mm, construct the fixed pivot and find its radius.
![Given three-point geometry.](../assets/F03a-chords.svg)

<!-- hint:M08-P003-1 -->
<details>
<summary>Hint</summary>

Use two different chords from X₁.

</details>
<!-- end-hint -->
<!-- hint:M08-P003-2 -->
<details>
<summary>Hint</summary>

Find the equation of each perpendicular bisector.

</details>
<!-- end-hint -->
<!-- solution:M08-P003 -->
<details>
<summary>Worked solution</summary>

First chord midpoint (30,0), bisector x=30. Second midpoint (0,40), bisector y=40. Their intersection is C=(30,40) mm; r=√(30²+40²)=50 mm. The third-point distance is √(30²+(40−80)²)=50 mm. Alternatively, with u=(60,0), v=(0,80), the equations are 60zₓ=1800 and 80zᵧ=3200, giving the same centre. The determinant is 4800 mm², nonzero, so the coefficient rank is 2.
![Completed construction.](../assets/F03b-result.svg)
For an optional benchmark in metres, the points (0,0),(2,0),(0,2) have bisectors x=1 and y=1. Hence C=(1,1) m and r=√2 m≈1.4142135623730951 m.

</details>
<!-- end-solution -->

### M08-P004 — Three positions, practice

Given X₁=(10,20), X₂=(70,20), X₃=(10,100) mm, locate the fixed centre, calculate its radius and state the coefficient rank.
![Translated three-point givens.](../assets/P004-givens.svg)

<!-- hint:M08-P004-1 -->
<details>
<summary>Hint</summary>

Work in the given world coordinates; do not treat X₁ as the origin without transforming back.

</details>
<!-- end-hint -->
<!-- hint:M08-P004-2 -->
<details>
<summary>Hint</summary>

The two chords are horizontal and vertical, so their perpendicular bisectors have particularly simple equations.

</details>
<!-- end-hint -->
<!-- solution:M08-P004 -->
<details>
<summary>Worked solution</summary>

The midpoints are (40,20) and (10,60). The equations x=40 and y=60 intersect at C=(40,60) mm. r=√(30²+40²)=50 mm; CX₂ and CX₃ are also 50 mm. Rank 2, unique. The relative triangle is unchanged from P003, but the centre is translated by (10,20). 
![Translated construction answer.](../assets/P004-answer.svg)

</details>
<!-- end-solution -->

<!-- block:solve-S3; conditional -->
### M08-P005 — Two-position plate guidance, worked design study (supplementary)

All quantities are mm unless stated. Given the following two R poses, t_A=25.980762113533, t_B=−79.946234182599, W=150, minimum acute 50°, CCW:

| Pose | A | B |
|---|---|---|
| 1 | (30,0) | (95,75.993420767853) |
| 2 | (15,25.980762113533) | (100.634735168146,77.620786636005) |

Find O,D, four link lengths, branch signs, ordered travel and minimum acute transmission angle. Decide whether the ideal reference candidate meets the limits.
![Two R target poses without solved pivots.](../assets/R2-givens.svg)

<!-- hint:M08-P005-1 -->
<details>
<summary>Hint</summary>

Use A₁,A₂ for O and B₁,B₂ for D, not A and B from the same plate pose.

</details>
<!-- end-hint -->
<!-- hint:M08-P005-2 -->
<details>
<summary>Hint</summary>

Calculate each midpoint and its own signed normal; then calculate distances and check the interval.

</details>
<!-- end-hint -->
<!-- solution:M08-P005; conditional -->
<details>
<summary>Worked solution</summary>

For A, midpoint (22.5,12.9903810567665); n_A≈(−0.8660254,−0.5). Substitution O=M_A+t_A n_A gives O≈(0,0). For B, midpoint (97.817367584073,76.807103701929), chord (5.634735168146,1.627365868152); n_B≈(−0.2774693848,0.9607344797). Substituting its negative offset gives D≈(120,0). Measure OA₁≈30, A₁B₁≈100, D B₁≈80, OD≈120. All target length checks agree within numerical tolerance.

Nominal angles θ₁=0°,θ₂=60°, both target sides positive. The travel is 60°. The distance d increases from 90 to 108.1665383 mm, within (20,180) mm. At d=90, cos μ=(100²+80²−90²)/(2×100×80)=0.51875, μ≈58.75156°. At d=108.1665383 the angle is larger and still acute. The minimum is therefore 58.75156°, giving +8.75156° margin; mounting margin is 150−120=30 mm. Ideal reference limits are met. The forward-motion calculation must still verify every target, assembly branch and the regular interval before this candidate can be accepted.
![Reference solved two-position R geometry.](../assets/R2-answer.svg)

</details>
<!-- end-solution -->

### M08-P006 — Two-position plate guidance, practice (supplementary)

Given the first two S poses:

| Pose | A | B |
|---|---|---|
| 1 | (17.320508075689,10) | (85.695104454681,68.522769671384) |
| 2 | (0,20) | (77.239257698017,66.196288490086) |

Offsets 17.320508075689 and 69.862518815422 mm respectively, CCW, W=150 mm, minimum 50°. Find both centres, lengths, ordered travel, minimum acute angle and verdict.
![Two S target poses without solved pivots.](../assets/S2-givens.svg)

<!-- hint:M08-P006-1 -->
<details>
<summary>Hint</summary>

Normalize each chord separately.

</details>
<!-- end-hint -->
<!-- hint:M08-P006-2 -->
<details>
<summary>Hint</summary>

Determine the nominal local input angles, then compare d at the endpoints and any interior multiples of 180°.

</details>
<!-- end-hint -->
<!-- solution:M08-P006; conditional -->
<details>
<summary>Worked solution</summary>

M_A≈(8.660254,15), n_A≈(−0.5,−0.8660254); substitution gives O≈(0,0). M_B≈(81.467181,67.359529), n_B≈(0.26527556,−0.96417264); the positive B offset gives D≈(100,0). The lengths [g,a,b,c]≈[100,20,90,70] mm. Target sides positive; nominal θ=30°,90°, travel 60°. d runs from 83.2820412 to 101.9803903 mm, within (20,160). At both limits apply the cosine rule with b=90,c=70; the minimum acute angle is 61.23110°. Mount margin 50 mm and angle margin 11.23110°. The ideal reference limits are met, subject to forward-motion verification. The sign of the B normal depends on the ordered chord, not on where B lies relative to the world origin.
![Reference solved two-position S geometry.](../assets/S2-answer.svg)

</details>
<!-- end-solution -->

<!-- block:solve-S4; conditional -->
### M08-P007 — Three-position plate guidance, worked design study (supplementary)

Given all three R poses:

| Pose | A (mm) | B (mm) |
|---|---|---|
| 1 | (30,0) | (95,75.993420767853) |
| 2 | (15,25.980762113533) | (100.634735168146,77.620786636005) |
| 3 | (−15,25.980762113533) | (76.219218804104,66.957025007665) |

Use CCW, W=150 mm, minimum 50°. Construct both fixed pivots, calculate the lengths, check target sides and ordered interval and determine the minimum acute angle.
![Three R target poses.](../assets/R3-givens.svg)

<!-- hint:M08-P007-1 -->
<details>
<summary>Hint</summary>

Write two equations for O from the A chords and two different equations for D from the B chords.

</details>
<!-- end-hint -->
<!-- hint:M08-P007-2 -->
<details>
<summary>Hint</summary>

Solve in coordinates relative to the first point of each triple, then translate back.

</details>
<!-- end-hint -->
<!-- solution:M08-P007; conditional -->
<details>
<summary>Worked solution</summary>

For A, u≈(−15,25.9807621), v≈(−45,25.9807621) mm. Their half-squared lengths are 450 and 1350 mm². Subtract equations to obtain −30zₓ=900, so zₓ=−30 mm and zᵧ≈0. O=A₁+z≈(0,0).

For B, u≈(5.6347352,1.6273659), v≈(−18.7807812,−9.0363958) mm. Solve
5.6347352zₓ+1.6273659zᵧ≈17.19928004 and −18.7807812zₓ−9.0363958zᵧ≈217.18709533, with all quantities in consistent mm units and unrounded inputs. det≈−20.35449469 mm² is nonzero. z≈(25,−75.9934208), hence D=B₁+z≈(120,0). Distances yield [120,30,100,80] mm nominally. Strict Grashof: 30+120<80+100; with ground adjacent to shortest, the nominal inversion is a crank-rocker.

All target sides are positive. Nominal angles 0°,60°,120°, travel 120°. d_min=90 mm, d_max≈137.477270849 mm, strictly inside (20,180) mm. At d_min, μ≈58.75156°; at d_max, μ exceeds 90°, so compare its acute equivalent. The minimum acute angle is 58.75156°; mounting margin 30 mm. The ideal reference candidate meets the selected geometric limits. This is a nominal geometry calculation, not a completed forward-motion check or manufacturing clearance.
![Separate construction of the input pivot from A₁, A₂ and A₃.](../assets/F04a-A-construction.svg)

![Separate construction of the output pivot from B₁, B₂ and B₃.](../assets/F04b-B-construction.svg)

![Reference completed R3 construction, with fixed pivots, plate poses and centre-distance geometry.](../assets/F04-R3-result.svg)

</details>
<!-- end-solution -->

### M08-P008 — Three-position plate guidance, practice (supplementary)

Use all three S poses:

| Pose | A (mm) | B (mm) |
|---|---|---|
| 1 | (17.320508075689,10) | (85.695104454681,68.522769671384) |
| 2 | (0,20) | (77.239257698017,66.196288490086) |
| 3 | (−17.320508075689,10) | (59.412643589916,57.032153208877) |

CCW, W=150 mm, minimum 50°. Construct both pivots; determine lengths, branch, travel, minimum acute angle and verdict. Explain your interval check.
![Three S target poses without solved pivots.](../assets/S3-givens.svg)

<!-- hint:M08-P008-1 -->
<details>
<summary>Hint</summary>

Form both chord equations from each first point; calculate the determinant before division.

</details>
<!-- end-hint -->
<!-- hint:M08-P008-2 -->
<details>
<summary>Hint</summary>

Check the minimum and maximum d against the regular triangle range, not just the three target angles.

</details>
<!-- end-hint -->
<!-- solution:M08-P008; conditional -->
<details>
<summary>Worked solution</summary>

A chords u≈(−17.320508,10), v≈(−34.641016,0); half-squared lengths 200 and 600 mm². The second equation gives zₓ≈−17.320508; the first gives zᵧ≈−10. O≈(0,0). For B, u≈(−8.455847,−2.326481), v≈(−26.282461,−11.490616); half-squared lengths ≈38.45692953 and 411.40100790 mm². det≈36.01724135 mm². Solve to obtain z≈(14.30489555,−68.52276967), D≈(100,0). [g,a,b,c]≈[100,20,90,70] mm. Nominal angles 30°,90°,150°, all sides positive; travel 120°. The d interval is 83.2820412–117.7459197 mm, strictly within (20,160). Apply the cosine rule at both extrema: minimum acute 61.23110°, angle margin 11.23110°, mounting margin 50 mm. The ideal reference satisfies both requirements, subject to forward verification. Strict Grashof: 20+100<70+90. Do not use rounded drawing coordinates in place of the givens.
![Reference completed S3 geometry.](../assets/S3-answer.svg)

</details>
<!-- end-solution -->

## 5. Assessment

Attempt one question at a time. Use the hints when needed and try again without penalty. A revealed solution makes that case practice; use the alternate question for a fresh attempt if you have not seen its solution. For numerical entries use ±0.1 mm per coordinate or length and ±0.2° per angle; give rank, side, branch and classification exactly. For construction, use the actual tools and submit your constructed objects, not just a numerical answer.

<!-- block:assessment-Q1; question:M08-P009-primary; activity:M08-A005 -->
### M08-P009 — Identify the design problem (LO1)

Classify each requirement: a tray at specified pickup and delivery poses; brake-lever output angle for each input angle; a pen tip following an ellipse without specified orientation. Do two distinct positions of a chosen joint determine a unique fixed pivot? Explain.

<!-- variant:M08-P009-reserve -->
Classify steering input angle to output angle; a sensor tip following a straight line; an upright part visiting specified locations and orientations. Do two distinct positions determine a unique pivot? Explain.

<!-- hint:M08-P009-1 -->
<details>
<summary>Hint</summary>

What is specified: input-output relation, point locus, or the whole body's pose?

</details>
<!-- end-hint -->
<!-- hint:M08-P009-2 -->
<details>
<summary>Hint</summary>

What is the locus of points equidistant from two distinct locations?

</details>
<!-- end-hint -->
<!-- answer:M08-P009-primary -->
<details>
<summary>Primary feedback and answer</summary>

Motion, function, path. Two distinct positions leave a family of pivots along the perpendicular bisector. Selecting an offset or giving a third independent position is necessary for a unique choice. Check all three classifications and your reason.

</details>
<!-- end-answer -->

<!-- answer:M08-P009-reserve -->
<details>
<summary>Reserve feedback and answer</summary>

Function, path, motion. Two distinct positions leave a family of pivots along the perpendicular bisector. Selecting an offset or giving a third independent position is necessary for a unique choice. Check all three classifications and your reason.

</details>
<!-- end-answer -->

<!-- block:assessment-Q2; question:M08-P010-primary; activity:M08-A006 -->
### M08-P010 — Construct the pivot (LO2)

Two-position construction: X₁=(20,10), X₂=(100,10) mm, t=−30 mm. Construct the midpoint, perpendicular bisector, centre and circle; state centre and radius.

Separately, construct the circle through (20,10),(100,10),(20,−70) mm, and give centre, radius and coefficient rank.

For each replacement of the third point by (180,10), (20,10) or (180,10.001) mm, classify the result and explain why.
![Primary assessment given two positions, no solved geometry.](../assets/P010a-two-givens.svg)
![Primary assessment given three positions, no solved geometry.](../assets/P010a-three-givens.svg)

<!-- variant:M08-P010-reserve -->
Two-position X₁=(−15,5), X₂=(−15,65) mm, t=+40 mm. Construct centre and radius. Independently construct the circle with third point (45,5) mm; find centre, radius and rank. Classify replacements (−15,125), (−15,5), (−14.999,125) mm with reasons.
![Reserve two-position givens.](../assets/P010b-two-givens.svg)
![Reserve three-position givens.](../assets/P010b-three-givens.svg)

<!-- hint:M08-P010-1 -->
<details>
<summary>Hint</summary>

Find the midpoint and identify the positive normal before applying the offset.

</details>
<!-- end-hint -->
<!-- hint:M08-P010-2 -->
<details>
<summary>Hint</summary>

In the separate three-point problem, construct two independent chord bisectors.

</details>
<!-- end-hint -->
<!-- hint:M08-P010-3 -->
<details>
<summary>Hint</summary>

Distinguish a repeated point, three exactly aligned points and three almost aligned points.

</details>
<!-- end-hint -->
<!-- answer:M08-P010-primary -->
<details>
<summary>Primary feedback and answer</summary>

M=(60,10), n=(0,1), C=(60,−20), r=50 mm. Three-point bisectors x=60 and y=−30 give C=(60,−30), r=40√2≈56.56854 mm, rank 2. Replacing the third point by (180,10) gives rank 1 and inconsistent equations (no finite circle); by (20,10) gives rank 1 and insufficient distinct points; by (180,10.001) gives rank 2 but an unreliable nearly collinear construction. Check both independent constructions and all reasons. If the offset is reversed, draw the normal from the directed chord. If the same chord is used twice, choose another distinct chord.

![Primary completed two-position answer.](../assets/P010a-two-answer.svg)

![Primary completed three-position answer.](../assets/P010a-three-answer.svg)

</details>
<!-- end-answer -->

<!-- answer:M08-P010-reserve -->
<details>
<summary>Reserve feedback and answer</summary>

M=(−15,35), n=(−1,0), C=(−55,35), r=50 mm. Triple bisectors y=35 and x=15 give C=(15,35), r=30√2≈42.42641 mm, rank 2. Replacing the third point by (−15,125) gives inconsistent collinear equations; by (−15,5) gives insufficient distinct points; by (−14.999,125) gives a nearly collinear unreliable construction. Their coefficient ranks are 1, 1 and 2 respectively. Check both separate constructions and reasons using the same accuracy criteria.

![Reserve completed two-position answer.](../assets/P010b-two-answer.svg)

![Reserve completed three-position answer.](../assets/P010b-three-answer.svg)

</details>
<!-- end-answer -->

<!-- block:assessment-Q3; question:M08-P011-primary; activity:M08-A007; conditional -->
### M08-P011 — Four-bar geometry and order (LO3, supplementary study)

Use T3 targets, CCW, W=150 mm, minimum 50°.

| Pose | A (mm) | B (mm) |
|---|---|---|
| 1 | (24.148145657227,6.470476127563) | (92.121432044351,72.837880308636) |
| 2 | (6.470476127563,24.148145657227) | (88.606271721413,71.883992587655) |
| 3 | (−17.677669529664,17.677669529664) | (66.734267069045,61.262356744964) |

Construct both fixed pivots and find the four lengths, branch and input travel. Explain whether matching target lengths proves continuous motion; check the ordered interval. If the order changes to 1,3,2 with the same direction, can it be visited within one turn?
![T3 target-only geometry.](../assets/T3-givens.svg)

<!-- variant:M08-P011-reserve -->
Use the following independent targets, CW, W=150 mm, minimum 50°. Answer the same questions.

| Pose | A (mm) | B (mm) |
|---|---|---|
| 1 | (−2.882476259680679,41.56296022294938) | (47.476859776351596,−40.46142501711189) |
| 2 | (16.56296022294938,22.11752374031932) | (71.67974126109783,−56.788768454871295) |
| 3 | (9.445436482630058,−4.445436482630057) | (86.92095012963189,−61.55591962831211) |

![Reserve target-only geometry.](../assets/V049-givens.svg)

<!-- hint:M08-P011-1 -->
<details>
<summary>Hint</summary>

Follow each material point across the three poses; do not mix A and B.

</details>
<!-- end-hint -->
<!-- hint:M08-P011-2 -->
<details>
<summary>Hint</summary>

Compute the local input angles and add the directed increments, taking care at the 0° seam.

</details>
<!-- end-hint -->
<!-- answer:M08-P011-primary; conditional -->
<details>
<summary>Primary feedback and answer</summary>

O≈(0,0), D≈(110,0), lengths [110,25,95,75] mm, positive branch. Nominal θ=15°,75°,135°, travel 120°. Reordering requires 120°+300°=420°, outside one turn. The nominal interval is geometrically regular, but distance fit alone is insufficient: the forward calculation must confirm both material points at every target on one regular ordered branch. Check both independent constructions, labelled connections, lengths, branch, travel and reasoning. If you used the world x-axis, reconstruct the local frame along O→D.

![Primary solved reference construction.](../assets/T3-answer.svg)

</details>
<!-- end-answer -->

<!-- answer:M08-P011-reserve; conditional -->
<details>
<summary>Reserve feedback and answer</summary>

O≈(−10,15), D≈(102.5,15), lengths [112.5,27.5,96.25,78.125] mm, negative branch. Nominal θ=75°,15°,315°, clockwise travel 120° through the seam. The reordered travel is 420°. The nominal interval is geometrically regular, but distance fit alone is insufficient: the forward calculation must confirm every target and its regular ordered branch. Check both constructions, labelled connections, lengths, branch, travel and reasoning.

![Reserve solved reference construction.](../assets/V049-answer.svg)

</details>
<!-- end-answer -->

<!-- block:assessment-Q4; question:M08-P012-primary; activity:M08-A008; conditional -->
### M08-P012 — Choose a design that meets the requirements (LO4, supplementary study)

Given the two poses below, W=150 mm, minimum acute 50°, CCW:

| Pose | A (mm) | B (mm) |
|---|---|---|
| 1 | (32.88924172750679,11.970705016398405) | (99.50400710132428,64.76722984702762) |
| 2 | (6.077686218342563,34.468271355427284) | (86.39845290560727,62.28147754906823) |

Predict which offset pair works: (0,0) or (30.31088913245535,64.6569127872966) mm. Compare both, or find another pair that meets the same requirements. Do not change targets, direction or limits. Begin at zero offsets with target outlines only. Explain why the rejected candidate fails.

Separately, consider g/a/b/c=80/30/60/50 mm, CW θ=60°→300° through 0°, minimum55°. Do the two endpoint readings establish compliance? Calculate the interval minimum and verdict.
![Primary target-only plate poses.](../assets/V031-givens.svg)

<!-- variant:M08-P012-reserve -->
Use these independent target poses with the same W, minimum and CCW direction:

| Pose | A (mm) | B (mm) |
|---|---|---|
| 1 | (20.478801107224793,14.339410908776152) | (88.9411849052236,64.7170051813842) |
| 2 | (−2.1788935686914543,24.904867452293637) | (74.45917314423298,61.6690719249236) |

Compare (0,0) with (21.650635094610966,64.5774369230823) mm. For the independent interval question use g/a/b/c=90/30/70/60 mm, same CW interval and 55° limit.
![Reserve target-only poses.](../assets/V032-givens.svg)

<!-- hint:M08-P012-1 -->
<details>
<summary>Hint</summary>

At zero offset the radius is half the chord length; compare both radii with the supported 10–300 mm four-bar range.

</details>
<!-- end-hint -->
<!-- hint:M08-P012-2 -->
<details>
<summary>Hint</summary>

For the second pair, check both fixed pivots, all target fits, assembly, direction and full interval, then the two margins.

</details>
<!-- end-hint -->
<!-- hint:M08-P012-3 -->
<details>
<summary>Hint</summary>

For the separate interval question, evaluate d at the interior 0° position as well as at both endpoints.

</details>
<!-- end-hint -->
<!-- answer:M08-P012-primary; conditional -->
<details>
<summary>Primary feedback and answer</summary>

Zero offsets give output radius about 6.669605 mm, outside the supported range. The second pair gives nominal lengths [105,35,85,65] mm, positive branch, travel 60°, minimum acute 56.451255°, mounting margin ≈45 mm. In the separate interval problem, d is 70 mm at each endpoint and 50 mm at θ=0°. The cosine rule gives endpoint μₐ≈78.46304° and interior μₐ≈53.13010°. The interval is geometrically regular but fails the 55° limit at travel 60°. Endpoint checks are insufficient.

An alternative pair must preserve the required poses, direction and limits, satisfy both design margins and pass every forward-motion and regular-interval check when that calculation is available. No interactive completion is awarded for this reference study.

![Primary ideal reference candidate.](../assets/V031-answer.svg)

</details>
<!-- end-answer -->

<!-- answer:M08-P012-reserve; conditional -->
<details>
<summary>Reserve feedback and answer</summary>

Zero offsets give output radius about 7.399638 mm, outside the supported range. The second pair gives nominal lengths [95,25,85,65] mm, positive branch, travel 60°, minimum acute 59.001201°, mounting margin ≈55 mm. For the separate interval problem, d≈79.37254 mm at each endpoint and 60 mm at θ=0°. The cosine rule gives endpoint μₐ≈74.81689° and interior μₐ≈54.31467°. This geometrically regular interval fails 55° at travel 60°; endpoint checks are insufficient.

An alternative pair must preserve the required poses, direction and limits, satisfy both design margins and pass every forward-motion and regular-interval check when available. No interactive completion is awarded for this reference study.

![Reserve ideal reference candidate.](../assets/V032-answer.svg)

</details>
<!-- end-answer -->

## 6. Summary

<!-- block:summary-SUM1 -->
Mechanism synthesis starts with the required motion and seeks suitable geometry. A rotating pin remains at a constant distance from its fixed pivot.

| Idea | Relation or condition |
|---|---|
| Two positions | M=(X₁+X₂)/2; n=J(X₂−X₁)/‖X₂−X₁‖; C=M+tn |
| Radius | r=√((l/2)²+t²)=‖X₁−C‖ |
| Three positions | 2u·z=‖u‖²; 2v·z=‖v‖²; det≠0 |
| Repeated positions | Add no independent equal-distance constraint |
| Three distinct collinear positions | No finite circle |
| Nearly collinear positions | Sensitive; a numerical reliability limit is not mathematical impossibility |
| Supplementary guidance | Two independently constructed pivots; g=OD, a=OA, b=AB, c=DB |
| Ordered movement | Same uniquely fitting branch and entire certified regular interval |
| Transmission criterion | μₐ=min(μ,180°−μ); check extrema of d=AD throughout the interval |

Do not confuse an angle bisector with a perpendicular bisector, or a single valid pose with a valid path. A chosen offset is a design decision, not a new position. Preserve full dimensions in calculation; round only reported answers. A selected kinematic design limit is not a guarantee of force transmission under real loads or of collision-free manufacture.

For further study, compare approximate and exact point paths in special linkages. When an appropriate four-bar geometry has been verified, velocity analysis can determine how fast the links and the coupler points move.
