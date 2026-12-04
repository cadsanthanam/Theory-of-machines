<!--
Editorial metadata (not lesson text)
Content version: 0.4.0-editorial-draft
Authority: sole ../SSOT.md, H05 baseline 990e1d6c77bb13fad9a23e84ea3e15548ebe7bbe.
Provisional original manuscript: owner and independent faculty acceptance, syllabus/core designation, source and publication licence, M03 lattice API and visualization policy pending. Not approved Phase B/T1, not runtime content.
Block IDs in comments are stable extraction locators; question, hint, solution, feedback and observation-key blocks have separate visibility. Only learner blocks and the current question may be displayed initially. Do not import teacher-key blocks into initial learner views. No independent attempt after answer exposure for that fixed case/version.
Proposed foundational reading: W01 and T01 (concepts supported by notes, independently authored). E01 and S01 are proposed enrichment. The entire M07 unit remains catalogue enrichment E/R3 pending formal syllabus acceptance; all four objectives are retained in the candidate. No official mandatory/core classification.
-->

# Special linkages

<!-- block:M07-intro audience:learner -->
## 1. Introduction

A fixture designer wants a tool tip to travel along a short straight path without a sliding bearing at the tip. A second designer wants to hold a workpiece firmly by applying a comparatively small force to a clamp handle. A vehicle designer needs the front wheels to turn through different angles so that both wheels can roll around a common centre. These are three different engineering requirements, but each depends on how motion is transmitted through geometry.

**Driving question:** How can the arrangement of rigid links control the path of a point, the direction and magnitude of a force ratio, or the orientation of a wheel?

A linkage does not have to reproduce an ideal motion over its entire range to be useful. We must first decide how much travel is needed, how much deviation is acceptable, and whether a valid configuration exists throughout the intended motion.

In this unit you will study two straight-line mechanisms, a knee toggle and ideal steering geometry. Work through the two path mechanisms together, then the clamp and the steering example. Allow roughly an hour for a first investigation; the calculation and comparison exercises may take longer.

### Before beginning

A **link** is treated here as a rigid body. A **revolute joint** permits one link to rotate relative to another; a **prismatic joint** permits relative translation along a guide. A four-bar has four links including the fixed frame. Its moving input and output links meet the coupler at pivots. For a particular input angle there may be more than one assembly: the chosen arrangement of the moving joints is the *assembly branch*.

![A four-bar at its central position showing fixed pivots, rockers and the coupler midpoint.](../assets/M07-F01-watt-centre.svg)

In the figure, point to the fixed pivots O and D. Neither changes position as the linkage moves. Identify the moving joints A and B and the point P fixed to the middle of AB. The line from O towards D defines positive x; positive y is upwards. Positive rotation is counterclockwise. A point on a moving link can travel on a curve even though all link lengths remain constant.

For lengths, work consistently in millimetres or metres. For derivatives, angles are measured in radians. If an angle is given in degrees, convert by multiplying by π/180 before using a radian derivative. A tangent gives the instantaneous direction at one point on a curve, not the direction of every later point.

### What you will be able to do

1. Calculate the signed path deviation and sampled maximum error of a Watt linkage, and explain how the motion window affects straightness.
2. Derive the inverse-point relationship of the Peaucellier–Lipkin linkage and explain why its tracing point follows an ideal straight line within the regular domain.
3. Calculate the signed ideal force ratio of a symmetric knee toggle and explain why alignment is a singular limit, not unlimited usable force.
4. Calculate the outer wheel angle and common turning centre for an ideal vehicle turn, and explain why equal nonzero steering angles are inconsistent with that geometry.

<!-- block:M07-concepts audience:learner -->
## 2. Concepts

<!-- block:M07-W01 audience:learner -->
### 2.1 Watt linkage: an approximately straight path

Imagine attaching a pencil to the midpoint of a coupler. As the four-bar moves, the pencil traces a curve. A short part of that curve may be almost straight. The Watt linkage studied here has equal rockers OA and DB of length a, a coupler AB of length b, and a fixed pivot spacing OD = g. The tracer P is the midpoint of AB. The four joints are pins; there is no slider constraining P to a straight line.

![Central Watt geometry with equal rocker lengths, ground spacing and tangent.](../assets/M07-F01-watt-centre.svg)

Two dimensionless shapes are used:

| Shape | Ground g | Coupler b |
|---|---:|---:|
| W1 | 1.2a | 1.6a |
| W2 | 1.6a | 1.2a |

Both satisfy g² + b² = 4a². Thus at the central position the joints can be A = (g/2, b/2) and B = (g/2, −b/2), and their midpoint P₀ = (g/2, 0). The rocker lengths are exactly a. The coupler crosses the ground line in this planar idealization; actual links may require physical separation in layers.

Define θ as the angle of OA from positive x. At the central position θ₀ = atan2(b,g). Use q = θ − θ₀ as the input offset, so q = 0 means the central pose, not horizontal OA. Let the motion window be −H to +H. Only the selected crossed assembly is considered.

#### Measuring straightness

Draw the central tangent through P₀. Its unit direction and the chosen normal unit direction are

$$
\mathbf u=\frac{(-b,g)}{2a},\qquad
\mathbf n=\frac{(g,b)}{2a}.
$$

Their lengths are one and their dot product is zero. The projection of P − P₀ along the tangent is travel s; the projection perpendicular to it is signed error e:

$$
s=\mathbf u\cdot(\mathbf P-\mathbf P_0),\qquad
e=\mathbf n\cdot(\mathbf P-\mathbf P_0).
$$

For example, a negative value of e means P lies on the side opposite the normal arrow, not necessarily below the horizontal axis. The shortest distance to the reference line is |e|. The projection along the tangent is not the curved distance travelled by the tracer.

![Projection of the midpoint onto the reference tangent; the inset magnifies deviation, not the mechanism.](../assets/M07-F06-watt-construction.svg)

Over a chosen window, sample the point at angular increments of 1°, including both endpoints. Calculate

$$
E=\max_j|e_j|,\quad S=\max_j s_j-\min_j s_j,\quad
\text{relative error}=E/S.
$$

E and S are lengths; E/S is dimensionless and may be expressed as a percentage. Compare both lengths when judging a useful motion window. If the sampled maximum is small, the path may be suitable for that sampled tolerance. This alone cannot prove that a larger error does not occur between samples.

Predict whether doubling H will double the maximum deviation before looking at the following plot.

![Sampled signed Watt path error over two motion windows, with the 1 degree sample points and zero line.](../assets/M07-F05-watt-error.svg)
 The curve does not generally depart from the tangent line at a constant rate. Nor must equal positive and negative angle offsets give equal error magnitudes.

#### Why this direction is tangent (optional derivation)

At centre B = D − A. Let J(x,y) = (−y,x), a counterclockwise rotation through 90°. Differentiate with respect to θ, not time. Then A′ = J(A). If ψ denotes the output rocker angle, B′ = ψ′J(B−D) = −ψ′J(A). Since AB is vertical at centre and its length is constant, (B−A)·(B′−A′) = 0 forces the y-components of A′ and B′ to agree. As Aₓ = g/2 is nonzero, ψ′ = −1. Hence P′ = (A′+B′)/2 = J(A) = a u. Its normal component is zero at centre. This proves a tangent direction, not a straight path for other angles.

For the two shapes, rocker lengths from 80 to 120 mm in 5 mm increments, and the specified windows (5°, 10°, 15°, 20°), the chosen four-bar assembly stays geometrically regular. Outside a valid assembly range one must not invent a position. This is an ideal rigid-link position study, not a collision or accuracy test of a manufactured guide.

<!-- block:M07-E01 audience:learner -->
### 2.2 Peaucellier–Lipkin linkage: an exact ideal straight line

In the Watt mechanism, straightness was approximate. Can a collection of pin-jointed links produce an exact line without a slider at the tracing point?

First imagine two points P and Q on the same ray from O. If the product OP × OQ remains constant, then bringing P closer to O pushes Q farther away. This is **inversion**. If P doubles its distance from O, Q halves its distance. The Peaucellier–Lipkin cell makes this relation through equal-length links.

![Dimensioned regular cell at q=60 degrees; O and C are fixed, P is driven and Q traces the line.](../assets/M07-F02-peaucellier.svg)

The fixed pivots are O=(0,0) and C=(c,0). The crank CP has length c, so P moves on a circle that passes through O. The equal long links OU and OV have length l = 150 mm. Four short links UP, PV, VQ and QU each have length r = 90 mm, forming a rhombus in the selected regular assembly. U and V are the side joints. P is the driven vertex and Q is the tracing vertex; T is the midpoint of UV. There are eight links including the frame, and ten equivalent binary revolute joints. The nominal planar mobility is 3(8−1)−2(10)=1 when constraints are independent.

For crank angle q measured counterclockwise from +x,

$$
P_x=c(1+\cos q),\quad P_y=c\sin q,\quad
\rho=OP=2c\cos(q/2)
$$

in the requested −90° to +90° window. Because OU=OV and PU=PV, O and P lie on the perpendicular bisector of UV. Q, the other intersection of the circles centred at U and V, also lies on this line. Select the noncoincident root, not the folded arrangement Q=P.

Set k=l²−r², which has units of length squared. For this cell k=14,400 mm². The relation is

$$
OP\,OQ=k,\qquad \mathbf Q=\frac{k}{\rho^2}\mathbf P.
$$

The driver circle satisfies (Pₓ−c)²+Pᵧ²=c². Expanding gives ρ²=Pₓ²+Pᵧ²=2cPₓ. Substitute into the inverse-point relation:

$$
Q_x=\frac{kP_x}{\rho^2}=\frac{k}{2c},\qquad
Q_y=\frac{k}{2c}\tan(q/2).
$$

The x-coordinate is constant, irrespective of q, while the y-coordinate changes. That is the equation of a vertical straight line. It is exact for this ideal geometric branch, not a promise of zero error in a manufactured mechanism. The line location is not the error; the error is Qₓ−k/(2c).

#### Derivation of the inverse-point product (optional deeper study)

If you are meeting inversion for the first time, apply the line equation in the worked example first; return to this proof before attempting the derivation question.

Write v=P/ρ, T=fv. Subtract the squared link constraints:

$$
|\mathbf U|^2=l^2,\quad |\mathbf U-\mathbf P|^2=r^2
$$

so that 2U·P=l²+ρ²−r². Since U and V are symmetric about the ray, T·P=U·P. Hence f=(ρ²+k)/(2ρ). The two noncoincident rhombus vertices P and Q are symmetric about T:

$$
\mathbf Q=2\mathbf T-\mathbf P=(2f-\rho)\mathbf v
=\frac{k}{\rho}\mathbf v.
$$

Multiplication by OP=ρ gives OP·OQ=k. For the other dimension of the rhombus, U=T+hJ(v), V=T−hJ(v), with h²=l²−f². The squared short-link length is (ρ−f)²+h²=r²; the squared long-link length is f²+h²=l². Both long links and all four short links satisfy these equalities.

#### Usable motion and limiting configurations

The selected branch requires 120 mm < OP < 240 mm. A positive crank radius and a prescribed angle do not guarantee that condition.

![Comparison of the regular cell, collapse with P=Q, and tangency with U=V; event annotations are not usable motion poses.](../assets/M07-F07-peaucellier-limits.svg)

At OP=120 mm, the driven and tracing vertices coincide. The two circles centred at U and V are tangent, giving one isolated Q position for that prescribed input and labelling. The constraint loses rank; the position is not a regular motion point.

At OP=240 mm, the side joints U and V coincide. The two circle constraints on Q become identical, leaving a whole circle of possible Q positions. A limiting Q calculated from the regular branch is not a unique current position.

For c=60 mm there is no regular motion in the requested window. For c between 61 and 84 mm there are collapse limits; for 85–119 mm the entire requested window is regular. At 120 mm there is an upper tangent at q=0; for 121–130 mm there is a central gap. The other inner branch is outside the study. Near limits a calculation may also be withheld when the geometry cannot be reliably resolved; move back into a regular interval.

![Watt midpoint samples and the Peaucellier driver arc and tracing segment; each view has its own equal-aspect scale.](../assets/M07-F14-path-comparison.svg)

When a regular interval ends, its usable sample span is not obtained by joining points on the opposite side of an invalid gap. A fine grid may change the reported sample span without changing the exact line equation. The extra joints needed for exact ideal motion are a practical design consideration.

<!-- block:M07-T01 audience:learner -->
### 2.3 Knee toggle: exchanging displacement for force

A toggle clamp extends a slider as the knee of a pair of links approaches the line of the guide. The two links OB and BC have equal length ℓ. O is fixed, B is the knee and C is constrained to move horizontally. The angle q is measured from positive x to OB; it is positive above the guide and negative below it.

![Symmetric knee toggle at a positive angle, showing guide, vertical input and signed axial output.](../assets/M07-F03-toggle.svg)

The vertical force Fᵧ acts at B, which is free to move horizontally as well as vertically. Fₓ is the signed force delivered by the mechanism on C; positive Fₓ points towards extension. The external balancing load on C is −Fₓ. There is no vertical guide at B.

The coordinates are

$$
y=\ell\sin q,\qquad
x=\ell\cos q+\sqrt{\ell^2-y^2}=2\ell\cos q.
$$

The positive square root places the slider to the right of B, since |q|≤60°. Both x and y are lengths. For a small change dq in radians,

$$
\frac{dx}{dq}=-2\ell\sin q,\qquad
\frac{dy}{dq}=\ell\cos q.
$$

Under ideal frictionless, quasi-static conditions the input work equals the delivered output work for a compatible small displacement:

$$
F_y\,dy=F_x\,dx,\quad
\frac{F_x}{F_y}=\frac{dy/dq}{dx/dq}=-\frac12\cot q.
$$

The ratio is dimensionless; mechanical advantage is its magnitude. For positive q, pushing down means Fᵧ is negative and Fₓ is positive. For negative q, pushing up gives positive extension force.

![Aligned position and mirrored negative angle with force directions; ratios are not defined at exact alignment.](../assets/M07-F08-toggle-limits.svg)

As q approaches zero the slider displacement per radian becomes very small, while the vertical knee displacement per radian remains finite. The ideal ratio becomes large in magnitude. At q=0 the mechanism has a finite position x=2ℓ, y=0, but the ratio involves division by zero and is undefined. Neither infinite safe force nor self-locking follows from this model. Real link strength, buckling, pin clearance, compliance, friction and the actual actuator determine usable load. The angle is prescribed, not a time or speed law.

<!-- block:M07-S01 audience:learner -->
### 2.4 Ackermann steering: a common turning centre

Consider a four-wheel vehicle in a slow ideal turn, with fixed rear-wheel orientations. Each wheel rolls in its heading direction, perpendicular to its axle normal. In pure rolling, the normal line from each wheel passes through the same instantaneous turning centre I. The rear-wheel normals lie along the rear axle, so I must lie on that axle.

![Ideal left steering geometry, front normals intersect the rear axle at I; wheelbase L and track t are marked.](../assets/M07-F04-steering.svg)

Use +x towards the right of the vehicle and +y towards the front, with rear axle y=0 and front axle y=L. The track t is the wheel-centre separation on either axle. For a left turn I=(−R,0), where R is the distance from the rear axle midpoint. The left front wheel is the inner wheel. The inner and outer steering magnitudes δᵢ and δₒ are measured from the forward direction, not from the axle. The left turn has positive signed steering angles; a right turn mirrors the geometry and uses negative signed angles.

For the right triangles from I to the two front wheels,

$$
\tan\delta_i=\frac{L}{R-t/2},\qquad
\tan\delta_o=\frac{L}{R+t/2}.
$$

Taking reciprocals and subtracting gives the Ackermann condition

$$
\cot\delta_o-\cot\delta_i=\frac{t}{L}.
$$

For nonzero positive inner angle, the outer angle is smaller: the outer triangle has the greater horizontal leg. Calculate

$$
R=t/2+L\cot\delta_i,\qquad
\delta_o=\operatorname{atan2}(L\sin\delta_i,L\cos\delta_i+t\sin\delta_i).
$$

Here the two arguments of atan2 are the numerator and denominator of the tangent; the angle is in the correct quadrant. Front turning radii are the hypotenuses of the triangles; rear radii are R−t/2 and R+t/2. These differ from R itself.

If both front wheels are steered through the same nonzero angle, their normal lines are parallel. Their intersections with the rear axle are separated by t, so there is no common finite centre. At straight-ahead motion both angles are zero and the normal lines of the front and rear wheels lie on parallel axle lines; there is no finite centre. Do not assign zero turning radius to straight travel.

![Equal-angle nonzero turn and straight-ahead normal lines; neither has a common finite turning centre.](../assets/M07-F09-steering-comparison.svg)

The equations are an ideal low-speed steering target. A rack-and-pinion steering system or steering trapezoid must be designed to approximate the target over a range of angles; tyre deformation and slip are not represented here. We are not calculating tie-rod dimensions or safe vehicle handling.

<!-- block:M07-experiment audience:learner -->
## 3. Experiment

Use the indicated settings as a starting point. Make a prediction before reading the numerical result. Pause at each requested angle, record the displayed values with units, and explain the result. A different point on the same run is a different observation; when a setting changes, record which setting you changed. Never treat a missing value as zero. The sketches in Concepts are a reference for interpreting the geometry, not live positions.

<!-- block:M07-A001 audience:learner -->
### A. How much motion can a nearly straight linkage provide?

**Watt linkage.** Start with W1, a=100 mm, H=10°, q=0°. Predict whether P will stay exactly on the tangent, and whether widening the motion window will affect the error.

1. At q=0 record s and e. Move to q=+10° using the angle entry, pause and record s and signed e. Repeat at −10°.
2. Record the sampled maximum E, span S and relative error E/S for the 1° grid. Save the H=10° case with the observations.
3. Change only H to 20°, return to q=0 and record the same three window quantities. Compare the two cases.
4. For a tool guide with a sampled tolerance of 1 mm, select one of these windows. Explain why your choice is conditional on the sampling resolution.

| Window | s and e at requested pose (mm) | E (mm) | S (mm) | E/S (%) |
|---|---|---|---|---|
| 10°, q=0,+10°,−10° | Record three pairs | | | |
| 20°, q=0 | Record centre | | | |

If the signs surprise you, look at the normal arrow rather than the horizontal axis. If the larger window has a larger error, ask whether its longer projected travel is worth the trade-off. Explore W2 only after completing the comparison; keep one variable fixed at a time.

<!-- block:M07-A002 audience:learner -->
### B. When does an exact straight-line mechanism stop being usable?

**Peaucellier–Lipkin.** Set c=100 mm, with l=150 mm and r=90 mm. Predict whether Qₓ changes when the crank turns.

1. Enter q=−60°, 0° and +60° separately. Record Qₓ and Qᵧ at each regular position.
2. Record the full-window sampled span and transverse error. Compare with your saved Watt H=10° case; the two spans are different, so do not claim an equal-travel comparison.
3. Change c to 90 mm, enter q=45° and record Qₓ, Qᵧ, line location and full-window sampled span. What changed about the reference line?
4. Set c=120 mm and explicitly select the q=0 limiting event. A change in radius may first move the cursor to a regular position; select the exact event, rather than merely reading the displayed rounded angle. Describe what cannot be determined. Record the diagnostic, not a numerical Q.
5. Recover by setting c=100 mm and q=0. Confirm that a regular position returns.

| c (mm) | q (°) | Qₓ (mm) | Qᵧ (mm) | Line error or diagnostic |
|---:|---:|---|---|---|
| 100 | −60 | | | |
| 100 | 0 | | | |
| 100 | +60 | | | |
| 90 | 45 | | | |
| 120 | 0 (event) | | | |
| 100 | 0 (recovery) | | | |

Explain the constant line location using the inverse product and the driver circle. Why might a designer still choose a simple Watt linkage for a short motion? Consider the required error, usable span and number of joints. If you explore other radii, do not combine separated valid intervals into a continuous stroke.

<!-- block:M07-A003 audience:learner -->
### C. Why does a clamp become more effective near alignment?

**Knee toggle.** Set ℓ=100 mm and q=+30°. Predict how the horizontal displacement and force ratio change as the knee approaches the guide.

1. Record x, y, signed force ratio and its magnitude at +30°.
2. Move to +10° and +5°, pausing and recording each result. Compare the remaining extension with the change in knee height.
3. Use the alignment event at q=0. Record the finite slider position and the explanation for the missing force ratio.
4. Explicitly select q=−15°. Record the sign of the force ratio and the direction of vertical force required for extension.

| q (°) | x (mm) | y (mm) | Fₓ/Fᵧ | MA |
|---:|---|---|---|---|
| +30 | | | | |
| +10 | | | | |
| +5 | | | | |
| 0 | | | | |
| −15 | | | | |

Explain the result in terms of small compatible displacements. Would you specify exact alignment as a working angle solely because the ideal ratio grows near zero? Explain which real factors would need separate investigation.

<!-- block:M07-A004 audience:learner -->
### D. Why should inner and outer wheels have different steering angles?

**Ideal steering.** Set track t=1.5 m, wheelbase L=3 m, left turn, δᵢ=45°. Predict which front wheel is steered through the greater angle.

1. Record inner and outer angles, the rear midpoint radius R and the centre I. Trace the two front axle normals to the rear axle.
2. Show the equal-angle comparison without changing the ideal steering case. Record the two rear-axis intercepts and their separation. Explain whether the normals meet at one point.
3. Turn off the comparison and change only t to 1.2 m. Keep L and δᵢ fixed. Record the outer angle and R. Explain why the difference in steering angles changes.
4. Select the right turn at the same dimensions and inner magnitude; record the signed left/right angles and centre. Then enter δᵢ=0°. Record both headings and whether a finite centre exists.

| Setting | Left angle (°) | Right angle (°) | R (m) | Centre or explanation |
|---|---|---|---|---|
| t=1.5 m, left, 45° | | | | |
| t=1.2 m, left, 45° | | | | |
| t=1.2 m, right, 45° | | | | |
| t=1.2 m, right, 0° | | | | |

Compare vehicles with different track and wheelbase. The result is a geometric requirement, not a design instruction for adjusting a real steering system.

<!-- block:M07-solve audience:learner -->
## 4. Solve

Use one length unit throughout a calculation. The diagrams labelled “schematic” identify parts and directions but are not to scale. For the worked cases, reveal each step only after deciding which principle to use. For practice, first solve independently, then use the hints in order.

<!-- block:M07-P001-question audience:learner -->
### Worked example 1 — Deviation of a Watt coupler point

W1 has equal rockers a=100 mm, g=120 mm and b=160 mm. H=10°, q=+10°. Find signed deviation e and projected travel s relative to the central tangent. Use the selected negative-cross-product assembly and the midpoint of AB.

![Watt linkage topology, not a solved pose.](../assets/M07-F10-watt-question.svg)

<!-- block:M07-P002-question audience:learner -->
### Practice 1 — Choose a useful window

For W2 take a=100 mm, g=160 mm, b=120 mm, H=15° and q=+15°. Calculate s and e. For the 1° grid from −15° to +15° calculate E and S. Explain why the maximum obtained is a sampled value. Use the general topology below; construct the new pose rather than measuring the sketch.

![General Watt topology, not to scale.](../assets/M07-F10-watt-question.svg)

<!-- block:M07-P003-question audience:learner -->
### Worked example 2 — Locate an inverse point

A Peaucellier–Lipkin cell has l=150 mm, r=90 mm, c=100 mm and q=+60°. Find the coordinates of Q and confirm that the prescribed point lies on the regular branch.

![Inverse-cell topology, not a solved pose.](../assets/M07-F11-peaucellier-question.svg)

<!-- block:M07-P004-question audience:learner -->
### Practice 2 — Change the crank radius

The same cell has c=90 mm and q=45°. Find the constant x-coordinate of the tracing line and Qᵧ at the stated angle. Check the regular-domain condition. Use the labelled topology below, not measured coordinates from the sketch.

![Inverse-cell topology, not to scale.](../assets/M07-F11-peaucellier-question.svg)

<!-- block:M07-P005-question audience:learner -->
### Worked example 3 — Signed toggle force ratio

A symmetric toggle has ℓ=100 mm and q=10°. Calculate slider position x, knee height y, signed Fₓ/Fᵧ and mechanical advantage. State the input force direction for extension.

![Toggle topology only; construct the positive-angle position using the given q.](../assets/M07-F12-toggle-question.svg)

<!-- block:M07-P006-question audience:learner -->
### Practice 3 — Does changing link length change mechanical advantage?

Take ℓ=120 mm and q=20°. Calculate x, y, signed force ratio and MA. Explain whether changing both equal lengths, while keeping q fixed, changes the ideal force ratio. Construct the positive-angle pose from the general topology below; the sketch is not the given position.

![Toggle topology, not to scale.](../assets/M07-F12-toggle-question.svg)

<!-- block:M07-P007-question audience:learner -->
### Worked example 4 — Inner and outer steering angles

A vehicle has t=1.5 m, L=3 m and turns left. If δᵢ=45°, find δₒ, the rear midpoint radius R and the signed front wheel angles. Locate I.

![Wheel-centre layout without solved wheel orientations.](../assets/M07-F13-steering-question.svg)

<!-- block:M07-P008-question audience:learner -->
### Practice 4 — A right turn

A vehicle has t=1.2 m, L=2.4 m and turns right with inner steering magnitude 30°. Find the outer angle, R, signed left and right wheel angles and the common centre. Sketch the right-turn arrangement on the general wheel-centre layout.

![Wheel-centre layout, schematic only.](../assets/M07-F13-steering-question.svg)

<!-- block:M07-assessment audience:learner -->
## 5. Assessment

Attempt each question before opening the experiment or revealing a solution. Give signed results where requested, with units. You may use a calculator and the formulas learned in Concepts. A full numerical laboratory view, an answer-bearing hint or a revealed solution makes that question a practice attempt. You can still retry it to learn the method; it is no longer a new unseen question. The assessment sketches identify geometry only, not a solved configuration.

<!-- block:M07-P009-question audience:learner -->
### Question 1 — Guide tolerance

W2, a=80 mm, H=10°, q=+10°. The negative-cross-product assembly is selected. Calculate signed e and s in mm and the maximum error E on the 1° grid. Is the path exactly straight? Does the window satisfy a sampled tolerance of 0.20 mm?

![Watt linkage topology, not to scale; no current pose or solution is shown.](../assets/M07-F10-watt-question.svg)

Choose the most appropriate reason:

- A. The point starts on its tangent, so the entire path is exact.
- B. Compare the largest magnitude on the finite grid with the tolerance. A nonzero deviation prevents exact straightness; a continuous bound needs separate evidence.
- C. The deviation at one input angle is enough to certify the whole window.

<!-- block:M07-P010-question audience:learner -->
### Question 2 — Exact line by inversion

For l=150 mm, r=90 mm, c=110 mm and q=−30°, find Qₓ and Qᵧ in mm. Complete the reasoning by selecting an intermediate equality, an inverse-point relationship and the driver-circle equation.

![Inverse-cell topology, schematic only.](../assets/M07-F11-peaucellier-question.svg)

1. Subtract the squared link equations: (A) 2U·P=l²+ρ²−r²; (B) U·P=l²+r²; (C) OU=OP.
2. For the noncoincident rhombus root: (A) OP=OQ for all inputs; (B) Q=2T−P and OP·OQ=k; (C) Q=P for every input.
3. Driver circle through O: (A) ρ²=c²; (B) ρ²=2cPᵧ; (C) ρ²=2cPₓ.

Use the chosen relations to justify why the line coordinate is constant. Is that line exact within the selected regular branch? Select yes or no and explain using your chosen relations, not the appearance of a drawing.

<!-- block:M07-P011-question audience:learner -->
### Question 3 — Force direction below the guide

For ℓ=80 mm and q=−15°, find x, y, signed Fₓ/Fᵧ and MA. Which vertical force direction produces positive extension? What happens to the ideal ratio at exact alignment?

![Knee-toggle topology with a horizontal slider, schematic only.](../assets/M07-F12-toggle-question.svg)

Choose the most appropriate explanation:

- A. Upward input produces extension on the negative-angle side; the ideal ratio is undefined at alignment.
- B. Downward input always produces extension, irrespective of the angle sign.
- C. The aligned mechanism supplies unlimited safe force.

<!-- block:M07-P012-question audience:learner -->
### Question 4 — Common centre of turning

For t=1.6 m, L=2.8 m, a left turn and inner magnitude 40°, calculate the outer angle, R and signed x-coordinate of I. Explain why equal nonzero front steering angles do not satisfy ideal rolling.

![Vehicle wheel-centre layout, schematic only; no solved wheel angles or turning centre.](../assets/M07-F13-steering-question.svg)

Choose the most appropriate reason:

- A. The wheel headings themselves must meet on the rear axle.
- B. All wheel turning radii are equal in ideal rolling.
- C. The two axle-normal intersections with the rear axis differ when the front steering angles are equal and nonzero.

<!-- block:M07-summary audience:learner -->
## 6. Summary

The four mechanisms illustrate four distinct ways of using geometry. A Watt linkage trades straightness for range. An inversor gives an exact mathematical line on its selected regular branch. A toggle exchanges output displacement for force in an ideal virtual-work balance. Ideal steering requires two different front-wheel orientations in a nonzero turn.

| Mechanism | Key relationship | Condition and interpretation |
|---|---|---|
| Watt | s=u·(P−P₀), e=n·(P−P₀), E=max sampled \|e\|, S=max s−min s | Tangent local; error and span depend on the sampled window. |
| Peaucellier–Lipkin | OP·OQ=l²−r²; Qₓ=k/(2c) | Noncoincident regular branch, 120<OP<240 mm; exact ideal line, not a manufactured accuracy claim. |
| Toggle | x=2ℓ cos q; y=ℓ sin q; Fₓ/Fᵧ=−cot q/2 | Ideal vertical input and horizontal output; undefined at alignment. |
| Ackermann | cot δₒ−cot δᵢ=t/L; R=t/2+L cot δᵢ | Nonzero ideal turn; straight has no finite centre. |

**Glossary.** Coupler curve: the path of a point fixed to the coupler. Tangent: its instantaneous direction at a point. Normal deviation: signed perpendicular distance to a reference line. Inverse points: points on a common ray whose distances multiply to a constant. Rhombus: a quadrilateral with four equal sides. Virtual work: force multiplied by its compatible infinitesimal displacement along the force. Alignment: the straight-bar toggle configuration. Instantaneous turning centre: the common centre of the ideal rolling paths at an instant.

Before selecting a linkage, ask three questions: what motion must it produce, over what usable range, and what assumptions limit the calculation? Do not mistake exact ideal geometry for structural strength or guaranteed physical performance. Mechanism synthesis takes the next step: choosing dimensions and arrangements to meet a prescribed motion requirement.

---

<!-- block:M07-feedback-bank audience:reveal-only
The following independent blocks are not part of the initial learner view. The teacher/author uses the explicit block IDs to associate hints, steps, observations and feedback. These are original problems derived from the candidate SSOT, not source transcriptions. Do not count answer exposure as unseen mastery. -->
## Hints, worked steps and feedback

<!-- block:M07-P001-hints audience:reveal-only -->
### Hints
1. Find the midpoint, not a rocker endpoint. Determine the input angle relative to +x.
2. Intersect the two circles with radii b and a, choose the stated branch, then subtract P₀ and project along u and n.

<!-- block:M07-P001-solution audience:reveal-only -->
### Solution
![Circle construction and exaggerated signed projection at the worked pose.](../assets/M07-F06-watt-construction.svg)

**Step 1 — Locate the input joint.** θ₀=atan2(160,120)=53.130102°, θ=63.130102°. A=(100 cosθ,100 sinθ)=(45.196611,89.203511) mm and D=(120,0) mm.

**Step 2 — Close the triangle.** Draw the circle about A with radius 160 mm and about D with radius 100 mm. For a numerical construction, d=|D−A|=116.416551 mm. Let α be the direction of D−A from +x, and use the cosine rule for the angle at A: cos β=(d²+b²−a²)/(2db). For the specified branch, AB has direction α−β. Thus B=A+b(cos(α−β),sin(α−β))=(49.321956,−70.743298) mm. This is the intersection with cross(D−A,B−A)<0. Bisect AB to obtain P=(47.259284,9.230107) mm.

**Step 3 — Project.** Since P₀=(60,0), u=(−0.8,0.6), n=(0.6,0.8), the displacement is (−12.740716,9.230107) mm.

s=(−0.8)(−12.740716)+0.6(9.230107)=15.730637 mm.

e=0.6(−12.740716)+0.8(9.230107)=−0.260344 mm.

The negative sign means the point lies opposite the chosen normal. The deviation is small relative to travel but not zero. The circle construction respects all three moving link lengths; the position is a regular pose.

<!-- block:M07-P002-hints audience:reveal-only -->
### Hints
1. Use the W2 central tangent, not W1.
2. Calculate the signed projections at +15°. For E and S include all integer offsets −15,…,+15, not only the current cursor.

<!-- block:M07-P002-solution audience:reveal-only -->
### Solution
θ₀=atan2(120,160)=36.869898°, θ=51.869898°. Close the selected four-bar as in the previous problem, with the changed ground and coupler radii. P=(65.297109,18.766316) mm, P₀=(80,0), u=(−0.6,0.8), n=(0.8,0.6). Thus s=23.834787 mm and e=−0.502524 mm. Use the same triangle construction for each of the 31 integer offsets. In a table keep q, s, e and |e| in separate columns; take the largest |e| and subtract the smallest s from the largest s. This gives E=0.884412 mm and S=52.653829 mm. E is larger than |e| at this cursor; the larger magnitude occurs elsewhere in the sampled window. The result is not a certified continuous extremum.

<!-- block:M07-P003-hints audience:reveal-only -->
### Hints
1. The product of the inverse distances is fixed, not the distances separately.
2. Compute k=l²−r², P and ρ²; multiply P by k/ρ².

<!-- block:M07-P003-solution audience:reveal-only -->
### Solution
![Regular cell at the given angle.](../assets/M07-F02-peaucellier.svg)

k=150²−90²=14,400 mm². P=(100+100 cos60°,100 sin60°)=(150,86.602540) mm. ρ²=150²+86.602540²≈30,000 mm² using the unrounded coordinates. ρ=173.205 mm, between 120 and 240 mm. Therefore Q=(14,400/30,000)P=(72,41.569219) mm. The predicted line is x=14,400/(2×100)=72 mm. Its ideal transverse deviation is zero. The domain check matters: the same formula for a limiting inverse point would not establish a regular assembly.

<!-- block:M07-P004-hints audience:reveal-only -->
### Hints
1. Find the inverse constant before the line location.
2. Use Qᵧ=Qₓ tan(q/2) and verify ρ=2c cos(q/2).

<!-- block:M07-P004-solution audience:reveal-only -->
### Solution
k=14,400 mm², Qₓ=14,400/(2×90)=80 mm. Qᵧ=80 tan22.5°=33.137085 mm. ρ=180 cos22.5°≈166.30 mm, inside the regular branch. The ideal error is zero; the line is farther from O than for c=100 mm, as expected from the reciprocal dependence on c.

<!-- block:M07-P005-hints audience:reveal-only -->
### Hints
1. Sum the horizontal projections of the two equal bars.
2. Use the ratio of the derivatives, including the minus sign of dx/dq.

<!-- block:M07-P005-solution audience:reveal-only -->
### Solution
![Force directions at the given positive angle.](../assets/M07-F03-toggle.svg)

x=200 cos10°=196.961551 mm; y=100 sin10°=17.364818 mm. The derivatives are dx/dq=−200 sin10° and dy/dq=100 cos10°, in mm/rad. The force ratio is (100 cos10°)/(−200 sin10°)=−2.835641. MA=2.835641. Since the signed ratio is negative, a downward input gives positive extension force. The slider is short of its aligned length of 200 mm. At exact alignment the ratio is undefined; this is not an estimate of physical clamp strength.

<!-- block:M07-P006-hints audience:reveal-only -->
### Hints
1. The two lengths affect displacement but appear in both derivatives.
2. Evaluate x=2ℓ cos q, y=ℓ sin q, and simplify dy/dx before substitution.

<!-- block:M07-P006-solution audience:reveal-only -->
### Solution
x=240 cos20°=225.526229 mm, y=120 sin20°=41.042417 mm. Fₓ/Fᵧ=(120 cos20°)/(−240 sin20°)=−1.373739, MA=1.373739. The common length cancels, so at the same angle the ideal force ratio is independent of ℓ. A greater ℓ changes the available displacement, not this ratio.

<!-- block:M07-P007-hints audience:reveal-only -->
### Hints
1. Use the inner rear-axis leg R−t/2.
2. Add t/L to cot δᵢ to find cot δₒ; use the common centre for the sign.

<!-- block:M07-P007-solution audience:reveal-only -->
### Solution
![Ideal left-turn geometry at the given input.](../assets/M07-F04-steering.svg)

R=3 cot45°+0.75=3.75 m. cot δₒ=cot45°+1.5/3=1.5, so δₒ=atan(1/1.5)=33.690068°. The inner left angle is +45°, outer right +33.690068°; I=(−3.75,0) m. The outer angle is smaller, because the outer rear-axis distance is larger. The centre is to the left of the vehicle, consistent with the turn.

<!-- block:M07-P008-hints audience:reveal-only -->
### Hints
1. First calculate positive magnitudes.
2. Use cot30°=√3, then reflect the centre and assign negative steering signs.

<!-- block:M07-P008-solution audience:reveal-only -->
### Solution
R=0.6+2.4 cot30°=4.756922 m. cot δₒ=√3+0.5, hence δₒ=24.133261°. The signed inner right angle is −30°, outer left −24.133261°, I=(+4.756922,0) m. The magnitudes are ordered inner greater than outer; the centre sign correctly changes for a right turn.

<!-- block:M07-P009-hints audience:reveal-only -->
### Hints
1. The largest deviation is a magnitude over the full sample set, not the signed deviation at one pose.
2. Form u and n using W2. Calculate dot products and include both endpoints in the 1° grid.

<!-- block:M07-P009-solution audience:reveal-only -->
### Answer and feedback
P=(56.033849,10.402999) mm; P₀=(64,0), u=(−0.6,0.8), n=(0.8,0.6). s=13.102090 mm, e=−0.131122 mm. E=0.192910 mm on the 1° grid (S=28.010872 mm). The path is not exactly straight; the sampled tolerance is met because the unrounded E is below 0.20 mm. Reason B. A confuses tangent with a whole path; C uses only one pose. Correct the projection if its sign is wrong; calculate all samples if E was taken from the current pose.

<!-- block:M07-P010-hints audience:reveal-only -->
### Hints
1. Subtract the squared long and short constraints; choose the other circle intersection.
2. Use the circle through O to eliminate ρ² from the x-component of Q.

<!-- block:M07-P010-solution audience:reveal-only -->
### Answer and feedback
k=14,400 mm²; Qₓ=14,400/220=65.454545 mm, Qᵧ=Qₓ tan(−15°)=−17.538493 mm. ρ=220 cos15° is within the regular domain. Choices 1A, 2B, 3C and yes. The subtraction yields f, the noncoincident root yields the inverse product, and ρ²=2cPₓ cancels Pₓ in Qₓ=kPₓ/ρ². The drawing alone proves nothing. Equal OP and OQ would occur at collapse, not throughout the regular branch.

<!-- block:M07-P011-hints audience:reveal-only -->
### Hints
1. Reflect the positive-angle pose below the axis and retain the signs.
2. Calculate −cot q/2, not merely its magnitude.

<!-- block:M07-P011-solution audience:reveal-only -->
### Answer and feedback
x=160 cos15°=154.548132 mm, y=80 sin(−15°)=−20.705524 mm. Signed ratio=+1.866025, MA=1.866025. Reason A: upward input extends the slider; at zero the ratio is undefined. B ignores the angle sign; C confuses a singular ideal ratio with real strength. Check y and the ratio separately when reflecting a pose.

<!-- block:M07-P012-hints audience:reveal-only -->
### Hints
1. Use the inner triangle based on R−t/2.
2. cot δₒ=cot δᵢ+t/L. The axle normals, not the headings, are the lines through I.

<!-- block:M07-P012-solution audience:reveal-only -->
### Answer and feedback
δₒ=atan(1/(cot40°+1.6/2.8))=29.560016°, R=0.8+2.8 cot40°=4.136910 m, I=(−4.136910,0) m. Reason C. Equal nonzero steering makes the two rear-axis intercepts differ by t. A confuses perpendicular directions; B confuses the distinct wheel radii with the common centre. If the outer angle exceeds the inner, recheck the sign in the cotangent equation.

<!-- block:M07-A001-feedback audience:reveal-only -->
### Check your observations
At 0° s=e=0. At +10° s=15.730637 mm, e=−0.260344 mm; at −10° s=−19.988745 mm, e=+0.535493 mm. H10: E=0.535493 mm, S=35.719382 mm, E/S=1.499166%. H20: E=8.623924 mm, S=77.996701 mm, E/S=11.056780%. H10 meets the stated sampled 1 mm tolerance; H20 does not. Check both run settings and all requested cursor captures. If you recorded a horizontal difference, project onto the normal instead.

<!-- block:M07-A002-feedback audience:reveal-only -->
### Check your observations
For c100, Qₓ=72 mm at −60°,0°,60°; Qᵧ=−41.569219,0,+41.569219 mm. Full sampled span=144 mm, ideal transverse error=0. For c90 at 45°, Q=(80,33.137085) mm; full sampled span=160 mm. c120 at exact zero has coincident side joints and no unique Q; do not enter a numerical Q. Recovery to c100, q=0 gives Q=(72,0) mm. Compare the spans rather than claiming equal travel.

<!-- block:M07-A003-feedback audience:reveal-only -->
### Check your observations
| q (°) | x (mm) | y (mm) | Signed ratio | MA |
|---:|---:|---:|---:|---:|
| 30 | 173.205081 | 50 | −0.866025 | 0.866025 |
| 10 | 196.961551 | 17.364818 | −2.835641 | 2.835641 |
| 5 | 199.238940 | 8.715574 | −5.715026 | 5.715026 |
| 0 | 200 | 0 | Not defined | Not defined |
| −15 | 193.185165 | −25.881905 | +1.866025 | 1.866025 |

The smaller horizontal movement near alignment accounts for the increased ideal ratio. Do not replace an undefined ratio by zero, infinity or a load capacity.

<!-- block:M07-A004-feedback audience:reveal-only -->
### Check your observations
At t=1.5 m, left turn 45°: δₒ=33.690068°, R=3.75 m, I=(−3.75,0) m; equal-angle intercepts −3.75 and −2.25 m, gap 1.5 m. At t=1.2 m, left turn 45°: outer=35.537678°, R=3.6 m, I=(−3.6,0) m. Right turn 45°: left=−35.537678°, right=−45°, I=(3.6,0) m. At zero both headings are zero and no finite centre exists. A narrower track brings outer angle closer to inner for fixed L and inner angle. Check the signs and the direction of the normal, not the heading.

<!-- block:M07-editorial-scoring audience:author-only -->
## Editorial scoring and case map (not learner prose)

All case records are original fixed problems; no generated variants are specified. All 12 IDs and four activity IDs retained. Exact case bindings, SI output keys and provenance are in fixtures.json. Hints are individually revealed in order; feedback keys and solution blocks are never part of the initial learner view. Correct response after exposure is formative only for the fixed case/version. Numeric entries use SSOT §2.6: signed coordinate/path error ±0.02 mm; span ±0.1 mm; force ratio ±0.02; E/S ±0.0002 dimensionless (±0.02 percentage points); angle ±0.05°; steering length ±0.01 m. When direction is asked, nonzero reference sign required. P009 tolerance decision uses full reference E independent of rounded learner entry. Every requested numeric field plus all required reason choices must be correct; intermediate calculations shown in solutions are not additional hidden scoring fields.

| ID | Exact case / reference | Required fields and reasoning |
|---|---|---|
| P001 | W-F02 | s,e; worked explanation |
| P002 | W-F05 + W2/a100/H15 base grid | s,e,E,S; sampled not continuous |
| P003 | P-F02 | Qx,Qy; regular-domain check |
| P004 | P-F04 | Qx,Qy; regular-domain check |
| P005 | T-F02 | x,y,ratio,MA; downward input |
| P006 | T-F05 | x,y,ratio,MA; length cancels |
| P007 | S-F01 | outer,R,left/right angles,I; worked |
| P008 | S-F02 | outer,R,left/right angles,I; mirror |
| P009 / LO1 | W-F06 + W2/a80/H10 base grid | s,e,E, exact=no, sampled tolerance=yes, B |
| P010 / LO2 | P-F05 | Qx,Qy, 1A/2B/3C, ideal exact regular=yes |
| P011 / LO3 | T-F06 | x,y,ratio,MA,A (upward, undefined at alignment) |
| P012 / LO4 | S-F03 | outer,R,I.x,C |

A001: matching W1 a100 H10 captures q0,+10,−10 and H20 q0, two run identities. A002: c100 at −60,0,+60, c90 at 45, c120 exact tangent diagnostic and c100 q0 recovery. A003: ell100 at 30,10,5,0,−15, geometry valid at alignment with ratios singular. A004: t1.5 L3 left45 with equal-angle comparison, t1.2 left45, t1.2 right45, right0. Require all specified captures and the reasoning in the feedback block; prediction correctness not graded; explanations self-checked by the stated criteria. Diagnostic-only captures have no valid moving-pose numerical credit. Separate transfer reflection from numeric grading.

Provisional original assets use independent reference geometry or clearly non-scale diagrams; final rights/licence, independent faculty review, learner pilot, owner dependency/version and formal core/enrichment decision remain open. The initial assessment must use only the designated unsolved question sketches, not worked-case figures or plot/solution overlays. No L3 construction grading is specified; the circle construction is a worked geometric explanation.
