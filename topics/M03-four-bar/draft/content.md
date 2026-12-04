---
topic: M03
contentVersion: 0.9.0-draft
editorialRevision: B01-B04.1-provisional
baseline: 990e1d6c77bb13fad9a23e84ea3e15548ebe7bbe
scope: lattice teaching lesson only
status: provisional editorial manuscript; not formally accepted
---
<!-- Authoring metadata only. Render the six sections, never this front matter or block IDs. Blocks with role=hint, solution or feedback are separate reveal material, not the initial view. Only one assessment variant is active; its answer blocks and answer-bearing figures remain absent until the permitted reveal. The sole normative contract is ../SSOT.md. -->

# Introduction
<!-- block:M03.intro role:learner -->
## From rotation to rocking

Watch the wiper arm on a car windscreen. The motor can rotate in one direction continuously, yet the arm sweeps back and forth. A rotating crank, a connecting link and a lever pivoted to the vehicle body can produce this change of motion. In a different machine, a linkage may transfer rotation between two shafts instead. The basic chain is the same: four rigid links joined by four pins. It is the relative lengths and the choice of the stationary link that determine what motion is possible.

![Four connected links with fixed pivots O and D, moving joints A and B, and a marked point P.](../assets/anatomy.svg)

**Figure 1.** An ideal four-bar linkage. The frame is 55 mm, input 25 mm, coupler 60 mm and output 40 mm; the input angle is 60°. The lines represent distances between pin centres, not the shapes or thicknesses of actual machine parts.

**Question to investigate:** If we keep the four lengths unchanged but hold a different link stationary, will the same links still move in the same way?

### Before you begin
<!-- block:M03.concepts.mobility role:learner -->
A link is a body treated as rigid: the distance between any two points fixed to it does not change. A revolute (pin) joint allows two connected links to rotate relative to one another. Fixing one link of a closed kinematic chain establishes a reference frame; the other links then move relative to that frame.

In the ordinary planar four-bar, there are four links including the frame and four simple pin joints. The nominal mobility is

$$
M=3(n-1)-2j=3(4-1)-2(4)=1.
$$

A single independent input specifies the ordinary configuration once we have selected an assembly branch. This count assumes independent planar constraints; at a special aligned or coincident position it cannot tell us how motion continues.

You need only basic arithmetic, the idea of a right triangle, Pythagoras and the cosine rule. The optional advanced explanation uses vectors. Allow about 52–61 minutes for the complete lesson; you can return to the numerical work after the basic investigation.

### Learning objectives
By the end you should be able to identify all four links and pin joints and explain the ordinary mobility; test closure and classify strict Grashof, non-Grashof and change-point chains; explain how grounding, input choice and assembly affect the reachable angle range; and interpret the transmission angle and the path of a point fixed to the coupler.

Start with the experiment if you prefer to see the mechanism move first, or work through the concepts below.

# Concepts
<!-- block:M03.concepts.anatomy role:learner -->
## 1. Identify the four links

In Figure 1, O and D are fixed pin centres. OA is the input, AB the coupler, DB the output, and OD the frame. The input is the link whose angle we prescribe; the output is the other moving link attached to the frame. AB joins two moving pin centres. A crank can turn through a complete revolution relative to the frame; a rocker oscillates through a limited range. An input can be either a crank or a rocker.

Think of four links joined in a permanent order around a loop: Link 1, Link 2, Link 3 and Link 4, then back to Link 1. Their lengths and neighbour relationships do not change when we hold a different link. Their roles do. Two lines crossing in the drawing are not a fifth joint.

Use the following notation throughout. The frame length is (g=OD), input length (a=OA), coupler length (b=AB) and output length (c=DB). Take O as the origin and OD as the positive x-axis; positive y is upward. The input angle \(\theta\) is measured counterclockwise from OD, the coupler angle \(\phi\) from +x to AB, and the output angle \(\psi\) from +x to DB. Written problems use millimetres and degrees; in the laboratory the calculations use metres and radians. Convert all lengths to the same unit before using an equation.

<!-- block:M03.concepts.anatomy.check role:question -->
Which link connects the two moving pin centres? Which two pin centres stay still?
<!-- block:M03.concepts.anatomy.check.answer role:solution -->
AB is the coupler; O and D stay fixed.

<!-- block:M03.concepts.feasibility role:learner -->
## 2. Can the chain close?

Imagine four rods laid end to end. Even if the three shorter rods are stretched into a straight line, their total length cannot exceed their sum. If the longest rod is longer than that sum, the ends can never meet. If it is exactly equal, the only closure is a straight line. Only when the longest is shorter than the sum can the rods form a non-flat quadrilateral.

![Three schematic rod arrangements showing a gap, flat equality and a closed non-flat chain.](../assets/closure.svg)

**Figure 2.** Closure before classification. The drawings illustrate the length comparisons, not the motion of a particular mechanism.

Sort the four lengths for arithmetic only: (s\le p\le q\le l), where (s) is shortest and (l) longest. Define the closure margin (C=s+p+q-l). If C is negative the chain cannot close; if zero it is flat-only and excluded from ordinary motion; if positive it can form a nondegenerate chain.

For lengths 20, 30, 40 and 100 mm, the three shorter rods total 90 mm. Thus C=−10 mm: there is a 10 mm shortage even at their maximum extension. Holding a different link cannot remedy this shortage.

<!-- block:M03.concepts.grashof role:learner -->
## 3. Will a link turn all the way?

Closure tells us whether at least one non-flat arrangement is possible. It does not tell us whether an input can complete a turn. As the input turns, the distance between A and D changes: the two remaining links must always be able to span that distance. A short link may have room to pass all the way around; a larger mismatch may cause the circles describing the remaining links to stop meeting.

For a chain that can close, compare the sum of the shortest and longest lengths with the sum of the middle lengths. Grashof's criterion is

$$G=p+q-s-l.$$

| Margin | Meaning |
|---|---|
| G > 0 | Strict Grashof: full relative rotation is possible with a suitable choice of frame and input. |
| G = 0 | Change-point family: aligned configurations require special treatment. |
| G < 0 | Non-Grashof: neither frame-adjacent link can complete a full turn, whichever link is fixed. |

For 30, 50, 70 and 80 mm, the closure margin is 70 mm and G=50+70−30−80=10 mm. It is strict Grashof. The chain class alone does not tell us which link is fixed. In a strict Grashof chain the shortest link is unique: if s=p then G=q−l cannot be positive. Ties in the longest length are allowed. Do not assign ordinary strict-Grashof inversion names to an equality case.

<!-- block:M03.concepts.inversions role:learner -->
## 4. Inversion: change the stationary link

![Four exact configurations of the same connected link lengths, grounded successively at links 1, 2, 3 and 4.](../assets/inversions.svg)

**Figure 3.** Connected lengths 55, 25, 60 and 40 mm. The four panels use the same scale and permanent link identities. Each panel has its own reference frame; the poses are examples, not a sequence of one moving mechanism.

In an ordinary strict-Grashof chain the shortest link is special. If we fix it, either adjacent link can rotate fully: this is a double-crank or drag-link mechanism. Fix a neighbour of the shortest and the shortest becomes a crank while the other grounded-adjacent link rocks. This is a crank-rocker. Fix the link opposite the shortest and both frame-adjacent links rock; the shortest is the rotating coupler. This is a double-rocker.

| Fixed member relative to shortest | Inversion | Motion of frame-adjacent members |
|---|---|---|
| Shortest | Double-crank | Both can turn fully |
| Neighbour | Crank-rocker | Shortest turns fully, the other rocks |
| Opposite | Double-rocker | Both rock |

The connected order matters. Sort a copy of the lengths to calculate C and G, but locate the shortest in the original loop to name the inversion. The selected input matters too: driving the rocker of a crank-rocker does not make it a crank.

A beam engine uses a crank and oscillating lever to drive a reciprocating member through a connection beyond the four-bar. A locomotive coupling rod is often represented as a parallelogram with equal opposite sides. This is a special equality case, not the unique-shortest strict-Grashof example. The actual machinery can have additional constraints or inertia that carry it through alignment; our ideal position study does not infer that continuation. A Watt-type linkage can guide a selected coupler point along an approximately straight segment over a limited range, not an exactly straight line over the whole curve.

![Non-Grashof linkage and equal-opposite parallelogram at 90 degrees.](../assets/special-cases.svg)

**Additional illustration.** The non-Grashof chain 70/30/50/40 mm has limited input motion. The equal-opposite 50/20/50/20 mm chain has a parallelogram assembly at 90° and aligned events at 0° and 180°. Equality is not the ordinary strict-Grashof double-crank rule.

<!-- block:M03.concepts.inversions.check role:question -->
If you drive the rocker instead of the crank, can it turn through a full revolution?
<!-- block:M03.concepts.inversions.check.answer role:solution -->
No. Changing the driven link does not remove its geometric motion limits.

<!-- block:M03.concepts.assembly-branches role:learner -->
## 5. Find the position: one input angle, two possible shapes

At a prescribed input angle, A is known. B must be at distance b from A and at distance c from D. Draw a circle about A of radius b, and a second circle about D of radius c. The possible positions of B are precisely their intersections.

![Two circles centred at A and D with two intersections B plus and B minus, and the directed centre line.](../assets/circle-construction.svg)

**Figure 4.** Circle construction for g=50, a=20, b=50, c=40 mm at θ=0°. Both circles are drawn at one common scale. The centre line runs from A to D. Branch + lies to its left when viewed along that directed line; Branch − lies to its right.

![Two equal-scale four-bar configurations with B above and below the centre line.](../assets/branches.svg)

**Figure 5.** The same link lengths and input angle admit two configurations. At θ=0°, the input OA overlaps part of OD in this ideal geometry. Such overlap does not prove that physical links of finite thickness can pass through each other.

### Reachable input angles

Write (d=AD). The triangle ADB can exist only when

$$|b-c|\le d\le b+c.$$

The distance d changes from (|g-a|) to (g+a) as θ moves from 0° to 180°, and retraces the same distances on the second half-turn. Therefore every angle is geometrically reachable if (|g-a|\ge |b-c|) and (g+a\le b+c). If both inequalities are strict the selected input has no tangent or coincident event. At equality there may be full angular coverage without uninterrupted motion through a regular branch.

![Reachable arcs from zero to 123.20 degrees and from 236.80 to 360 degrees; middle arc unavailable.](../assets/reachable-range.svg)

**Figure 6.** With 70, 30, 50 and 40 mm as g,a,b,c, the reachable parts join across 0°/360°. They are one periodic arc displayed in two pieces. The limiting angles are rounded here for reading.

![Three exact event configurations and a coincident-centre circle.](../assets/events.svg)

**Figure 7.** The outer tangent of the 70/30/50/40 mm case, the aligned 50/20/40/30 mm change point, and the coincident-centre 60/60/40/40 mm case. At the first two a unique B exists; at coincidence an entire circle of possible B positions remains. The separate panels use different origins but a common drawing scale.

A tangent is one intersection, not two different positions. When d=0 and b=c the two circles coincide: the input alone does not determine B. If d=0 and b differs from c the circles are concentric with unequal radii and cannot meet. If the circles are too far apart or one lies entirely inside the other without touching, there is no configuration at that angle. At a regular rocker limit the two intersections merge; this is a singularity of the selected input coordinate, not necessarily a singularity of every possible description of the whole mechanism. Do not infer a physical branch change from the branch selector.

### Optional: derive the position equations

![Vector loop O–A–B–D–O, centre line AD and perpendicular distance HB from B to projection H.](../assets/vector-loop.svg)

**Construction detail.** The signed projection AH is x; the perpendicular magnitude HB is h. Both are lengths. The figure shows a regular Branch + pose; x need not be positive for every mechanism.

Use (O=(0,0)), (D=(g,0)), (A=(a\cos\theta,a\sin\theta)). From the squared distance between D and A,

$$d^2=(g-a\cos\theta)^2+a^2\sin^2\theta=g^2+a^2-2ga\cos\theta.$$

The vector loop around O–A–B–D–O is

$$a\,e(\theta)+b\,e(\phi)-c\,e(\psi)-g\,e(0)=0,$$

where (e(t)=(\cos t,\sin t)). Each term is a length vector. The x and y components give two scalar closure equations. We can solve position without iterating angles: for d>0 take the unit vector (\hat{u}=(D-A)/d) along AD and the perpendicular (J\hat{u}=(-u_y,u_x)). Let B have coordinates x and ±h relative to A along these directions. The two circle equations become

$$x^2+h^2=b^2,\qquad (x-d)^2+h^2=c^2.$$

Subtract the second from the first to obtain (2dx=d^2+b^2-c^2). Hence

$$x=\frac{b^2-c^2+d^2}{2d},\quad h=\sqrt{b^2-x^2},\quad B=A+x\hat{u}+\sigma hJ\hat{u},\quad \sigma\in\{-1,+1\}.$$

The sign chooses the assembly. The equivalent factorization

$$h^2=\frac{[(b+c)^2-d^2][d^2-(b-c)^2]}{4d^2}$$

makes the two limits visible: either factor vanishes at tangency. x and h have length units. For hand calculation use either expression away from coincidence; near a limiting position avoid treating a rounded result as a separate branch. For d=0 this construction is not defined.

To calculate the positive half-turn limit, set d to the appropriate tangent distance and rearrange the cosine rule:

$$\theta=\cos^{-1}\left(\frac{g^2+a^2-d^2}{2ga}\right).$$

Only a distance within the attainable range ([|g-a|,g+a]) can yield a limiting event. The reflected angle is (360^\circ-\theta). In the experiment use an event button to inspect the actual limit. An angle typed as 123.20° is a rounded approximation and not the exact 123.2038…° tangent.

<!-- block:M03.concepts.transmission-and-locus role:learner -->
## 6. Read the transmission angle and the coupler curve

![Linkage triangle with the included angle at B between BA and BD, and perpendicular moment arm from D to BA.](../assets/transmission.svg)

**Figure 8.** The included transmission angle at B is the angle between the two vectors pointing from B to A and B to D. The dashed line from D perpendicular to BA indicates the moment arm for an assumed force along BA.

From the cosine rule in ADB,

$$\cos\mu=\frac{b^2+c^2-d^2}{2bc},\qquad 0^\circ\le\mu\le180^\circ.$$

The acute equivalent is (\mu_a=\min(\mu,180^\circ-\mu)). For a force of a given magnitude acting along the coupler, the magnitude of the moment arm about D is (c|\sin\mu|). It is greatest at 90°, for the same output length. At 0° or 180° the assumed line of action passes through D. This is a geometric comparison, not a calculation of actual torque, friction, efficiency or load capacity. A 40°–140° band is sometimes used in preliminary design; it is a guideline, not a universal feasibility condition.

Optional signed angle: take the directed angle from BA to BD, counterclockwise positive, in (−180°,180°]. For regular Branch + it is +μ, for Branch − it is −μ. At an inner tangent it is zero, at an outer tangent the convention is +180° for either branch. Do not confuse that sign with the sign of torque.

### Trace a marked point
![Three paths on the same crank-rocker geometry: the input circle, the coupler midpoint locus and an offset point locus.](../assets/loci.svg)

**Figure 9.** Sampled curves for the 55/25/60/40 mm strict-Grashof crank-rocker, Branch +. The dotted circle is A, the solid line is the midpoint, and the dashed line is an offset point. They are computed ideal loci, not measured tracks or exact extrema.

A point P attached to the coupler stays at a fixed location relative to that link, even as the link changes orientation. With (J(x,y)=(-y,x)),

$$P=A+u(B-A)+vJ(B-A).$$

The two quantities u and v are dimensionless fractions of the coupler length. If u=v=0, P=A; if u=1 and v=0, P=B; if u=0.5 and v=0, P is the midpoint. Positive v offsets P to the left of the directed line A→B. Moving P changes the traced locus, not the link lengths or μ. A traces a circle about O, B traces a circle about D, but only the portions admitted by the mechanism motion are traced. The output rocker in a crank-rocker does not trace a complete circle even when the input does.

# Experiment
<!-- block:M03.experiment role:learner -->
## Predict, observe and explain

Use the virtual linkage as you would a laboratory model. Begin each investigation with a paused mechanism. Record your prediction before displaying the calculated results. The purpose of a prediction is to test your understanding; an incorrect prediction is a useful starting point. Record calculated positions and angles as model results, not physical measurements. Use the angle field, step buttons or event buttons; dragging is not required.

The length controls are in integer millimetres from 10 to 300. Both grounded neighbours are available as input. Branch + and Branch − choose the assembly. Point u ranges from −1 to 2 and v from −1 to 1 in steps of 0.05. The speed control changes the animation rate, not motor rpm. A complete turn is allowed only where the geometry admits it without a blocked event.

<!-- block:M03-A001.prompt role:question -->
### Investigation 1 — Same rods, different inversions

Keep the connected lengths 55, 25, 60, 40 mm. Start with Link 1 fixed, Link 2 driven, input angle 60°, Branch +, and P at the midpoint (u=0.5, v=0). On the neutral drawing identify the fixed and moving pivots, input and coupler. Before showing the classification, predict what each fixed-link choice will do.

Load the four configurations below in order. The angles are starting positions, not angular motion limits. Record the frame, input, output, inversion and whether each adjacent link can complete a full regular turn.

| Case | Fixed link | Input link | Starting angle | Prediction | Observation |
|---|---:|---:|---:|---|---|
| First | 1 | 2 | 60° | | |
| Second | 2 | 3 | 90° | | |
| Third | 3 | 2 | 60° | | |
| Fourth | 4 | 1 | 90° | | |

At the fourth case, choose the upper event on the first half-turn and inspect the limiting configuration. Why has the behaviour changed although the rods are identical? Which link would you hold fixed to transfer rotary motion?
<!-- block:M03-A001.hint role:hint -->
Find the shortest link in the original cyclic order. Compare the frame with that link and its two neighbours.
<!-- block:M03-A001.solution role:solution -->
The fixed pivots are O,D; moving pivots A,B; OA is input and AB coupler. The four inversions are crank-rocker, double-crank, crank-rocker and double-rocker. The selected inputs turn fully, fully, fully and through a limited arc respectively. For fixed Link 1, Link 4 rocks; fixed Link 2 permits both adjacent cranks; fixed Link 3, Link 4 rocks; fixed Link 4 neither adjacent member turns fully. The outputs are Links 4,1,4,3 respectively. At the fourth case the upper limit is approximately 126.22° and μ=180° at the exact tangent. G stays 10 mm. Fix Link 2 to obtain rotary transfer. The stationary member changes the role of the shortest link.
<!-- block:M03-A001.feedback role:feedback -->
If your prediction differs, follow the links around the original loop rather than their sorted lengths. Check that the second and third cases have the prescribed input as well as the correct frame.

<!-- block:M03-A002.prompt role:question -->
### Investigation 2 — Will the rods meet?

Return to the first configuration, then consider these three sets in order: [100,20,30,40], [90,20,30,40], [50,20,40,30] mm. Keep frame 1, input 2, Branch + and midpoint P. Predict the closure margin and whether a non-flat assembly is possible before applying each set. For the third set choose 90°. Record each margin and classification or diagnostic.

| Connected lengths (mm) | Closure margin (mm) | Can the rods form a non-flat chain? | Observation |
|---|---|---|---|
| 100,20,30,40 | | | |
| 90,20,30,40 | | | |
| 50,20,40,30 | | | |

Why is an invalid geometry message a useful observation rather than a failed experiment? What could happen as the longest link is increased?
<!-- block:M03-A002.hint role:hint -->
Calculate the maximum length the three shorter rods could span. At equality, picture them stretched along one straight line.
<!-- block:M03-A002.solution role:solution -->
The margins are −10, 0 and +40 mm. The first cannot close, the second is flat-only, and the third closes with G=0 (change-point). For the first two there is no ordinary moving pose to measure. The longest link can change the rotation class before becoming too long for assembly.
<!-- block:M03-A002.feedback role:feedback -->
Check closure before comparing Grashof sums. Reset the case to return to the original working linkage; do not force an impossible configuration.

<!-- block:M03-A003.prompt role:question -->
### Investigation 3 — Where does rotation stop?

Load 70,30,50,40 mm, frame 1, input 2, Branch +, midpoint, 90°. Predict whether the input can reach 180° before displaying the range. Observe the regular pose at 90°, then type 180° and record the diagnostic. Select the upper event in the first half-turn with the event button. Record its displayed angle and the aligned geometry. Use Reverse into reachable range, then step once toward the interior (about 122.20°). Record the resulting regular pose.

Next load 50,20,40,30 mm, frame 1, input 2, Branch +, midpoint, 90°. Jump to the exact 180° event and compare the aligned pose with the previous limit. For enrichment, inspect 60,60,40,40 mm with the same role and point settings, starting at 45°; then select 0°.

Why can the first mechanism not reach 180°? Does seeing a unique aligned pose in the second mechanism tell you which configuration follows it?
<!-- block:M03-A003.hint role:hint -->
At 180° the input points away from D, so AD=g+a. Compare this with b+c.
<!-- block:M03-A003.solution role:solution -->
At 90° the first case is regular. At 180°, AD=100 mm but b+c=90 mm, so the circles cannot intersect. The upper event is about 123.2038°, with μ=180°; the next step toward the reachable interior is regular. The 50/20/40/30 mm mechanism has a change point at 180°, with a unique aligned pose but no uniquely inferred continuation. At 0° in the 60/60/40/40 mm case the circle centres coincide and their radii are equal, giving infinitely many choices of B. The model reports an underdetermined configuration instead of inventing one.
<!-- block:M03-A003.feedback role:feedback -->
A typed rounded limit is not the same as selecting the exact event. If a result is too close to an event for reliable resolution, use the event button or move farther into a reachable arc.

<!-- block:M03-A004.prompt role:question -->
### Investigation 4 — Force direction and point motion

Load the original 55,25,60,40 mm crank-rocker, frame 1, input 2, Branch +, midpoint, 0°. Predict whether the moment arm for an equal force acting along BA is larger at 0° or 180°. Record the included angle and its acute equivalent at both positions.

Return to 0°. Set u=v=0, record P and μ, and inspect its locus. Restore u=0.5, v=0, record P and μ at the same cursor. Compare the two curves. Which quantity has changed? Which remains the same?

| Input angle | Included μ | Acute equivalent |
|---:|---|---|
| 0° | | |
| 180° | | |

| Point at 0° | P coordinates (mm) | Included μ |
|---|---|---|
| A | | |
| Midpoint | | |

If you wanted a tracing tool to follow a path, why might you adjust the point rather than change the link dimensions?
<!-- block:M03-A004.hint role:hint -->
For equal force magnitude and the same output length, compare sin μ. P is a marked point on the rigid coupler, not an extra joint.
<!-- block:M03-A004.solution role:solution -->
At 0° μ≈26.3843° and μa≈26.3843°. At 180° μ≈104.4775° and μa≈75.5225°. The second position has a larger moment arm because the sine is larger. At 0° P=A=(25,0) mm when u=v=0. Moving to the midpoint gives P ≈ (49.1667, 17.7756) mm and changes the path, but μ stays 26.3843°. A traces the input circle, while the midpoint traces a different locus for this geometry. Changing the marked point is a way to change a tool path without altering the linkage's motion.
<!-- block:M03-A004.feedback role:feedback -->
Do not compare 104° and 26° simply by their magnitudes. Compare their acute equivalents or sines. Keep all other settings, including branch and angle, identical when comparing points.

<!-- block:M03.experiment.explore role:learner -->
## Explore on your own

Change one quantity at a time. For the original case, keep frame 1 and select Link 4 as input; inspect 90°. Does choosing the other driven link change G or its motion range? Then return to frame 1/input 2 and change only Link 3 from 60 to 70 to 75 mm. Before each change calculate C and G, then compare with the lab. In the last case the positive half-turn begins at an inner limiting angle rather than at 0°. Try both branches at a regular angle and observe the effect of an offset point. Never assume that shortening one link always reduces the rocker swing.

<!-- block:M03.experiment.explore.answer role:solution -->
The margins C are 60,50,45 mm and G are 10,0,−5 mm. The final case is non-Grashof, with the first-half candidate interval approximately [28.1375°,180°] and its reflection. Changing the driven link in the original case leaves G unchanged; Link 4 has limited input motion. The two branches have equal included μ for the same geometry and angle but generally different points B and P.

# Solve
<!-- block:M03.solve.intro role:learner -->
Work in millimetres and degrees for these written problems. Keep all lengths in a single unit. Sketch the chain, identify the given and required quantities, then calculate. Reveal the next step only when you need it. Try each practice problem before opening its lab case.

<!-- block:M03-P001.question role:question -->
## Worked example — Classify the inversions

Four links in cyclic order are 55,25,60,40 mm. Determine whether the chain can close, whether it is strict Grashof, and the inversion for each fixed link.
<!-- block:M03-P001.hint role:hint -->
First compare the longest with the other three. Next find the shortest in the original order, not the sorted order.
<!-- block:M03-P001.solution role:solution -->
1. The longest is 60 mm. The other three sum to 120 mm, so C=120−60=60 mm; closure is possible.
2. Sort for the test: s=25, p=40, q=55, l=60 mm. Then s+l=85 mm and p+q=95 mm. G=10 mm, so the chain is strict Grashof.
3. Link 2 is shortest. Fix Link 1: neighbour, crank-rocker. Fix Link 2: shortest, double-crank. Fix Link 3: neighbour, crank-rocker. Fix Link 4: opposite, double-rocker.
4. Check the interpretation: in the two crank-rockers Link 2 can be the crank. In the double-rocker it is the rotating coupler and both grounded-adjacent links rock. The closure and Grashof margins do not depend on which link is fixed.

Open each of the four configurations in Investigation 1 to verify the result. Figure 3 shows their positions.

<!-- block:M03-P002.question role:question -->
## Practice — A different chain

Links in cyclic order measure 40,20,60,45 mm. Link 4 is fixed. Calculate C and G in mm and name the inversion.
<!-- block:M03-P002.hint.1 role:hint -->
Which length is longest? Add the other three and subtract the longest.
<!-- block:M03-P002.hint.2 role:hint -->
Compare shortest plus longest with the two middle lengths. Locate the shortest link in the original loop and find the opposite link.
<!-- block:M03-P002.solution role:solution -->
C=40+20+45−60=45 mm. Sorted lengths are 20,40,45,60 mm. G=40+45−20−60=5 mm. It is strict Grashof. Link 2 is shortest and Link 4 is opposite; the inversion is a double-rocker. Check: positive C permits assembly and positive G permits some relative full rotation, but neither link adjacent to the selected frame rotates fully.
<!-- block:M03-P002.feedback role:feedback -->
Enter exact integer margins and the inversion. If G is wrong, check which sums you compared; if the type is wrong after G is correct, trace the neighbours of Link 2. After attempting, open the case with frame 4, input 1, Branch +, midpoint and 90°.

<!-- block:M03-P003.question role:question -->
## Worked example — Two possible positions

Given g=50, a=20, b=50 and c=40 mm, θ=0°, O=(0,0) and D=(50,0) mm. Find B on both branches and the included transmission angle. Find the midpoint P and compare an offset u=0.5, v=0.25.
<!-- block:M03-P003.hint role:hint -->
Work out AD. Look for a 30–40–50 right triangle; the right angle need not be the transmission angle.
<!-- block:M03-P003.solution role:solution -->
The input lies along +x, so A=(20,0) mm and AD=30 mm. Since 30²+40²=50², triangle ADB has its right angle at D. Thus B+=(50,40) and B−=(50,−40) mm. Check that AB=50 mm and DB=40 mm in each case. Figures 4 and 5 illustrate this construction.

The transmission angle is at B, not at D. Use

$$\cos\mu=\frac{50^2+40^2-30^2}{2(50)(40)}=0.8,$$

so μ=36.8699…° in either branch. The midpoint is the average of A and B: P+=(35,20), P−=(35,−20) mm. For the offset, AB=(30,±40) mm and (J(AB)=(\mp40,30)) mm. Add one half of AB and one quarter of J(AB) to A: P+=(25,27.5), P−=(45,−12.5) mm. The offset has not changed μ. Both branches satisfy the same distance constraints; it is the side of directed AD that differs.

Open the right-triangle case at 0°, first with v=0 and then v=0.25; explicitly select each branch.

<!-- block:M03-P004.question role:question -->
## Practice — Equal circle radii

Given g=60,a=20,b=c=50 mm, θ=0° and Branch +, determine B, included μ and midpoint P.

![Known centre line with O at zero, A at 20 and D at 60 millimetres; B is not drawn.](../assets/practice-centres.svg)

**Figure 10.** Given information only. The two unknown-circle radii are both 50 mm. Draw the two circles on paper if helpful; the calculation below does not require a measured drawing.
<!-- block:M03-P004.hint.1 role:hint -->
Equal circle radii place B on the perpendicular bisector of AD.
<!-- block:M03-P004.hint.2 role:hint -->
AD=40 mm; use half that distance and the 50 mm radius in Pythagoras. Select the positive side for Branch +. The cosine rule gives the angle at B.
<!-- block:M03-P004.solution role:solution -->
A=(20,0) and D=(60,0) mm. AD=40 mm, so the perpendicular bisector passes through (40,0). By Pythagoras (B_y=\sqrt{50^2-20^2}=\sqrt{2100}=45.82575695\) mm. Branch + is above the directed line A→D. Hence B=(40,45.83) mm.

$$\cos\mu=\frac{2500+2500-1600}{5000}=0.68,\qquad\mu=47.15636\ldots^\circ.$$

P=(30,22.91287847) mm. Check: both distances from B to A and D equal 50 mm, the sign of By is positive and P is halfway between A and B.
<!-- block:M03-P004.feedback role:feedback -->
Accept coordinates within ±0.1 mm and angle within ±0.2°. A negative By describes the other branch; an angle at D is not μ. After attempting, open [60,20,50,50] mm, frame 1/input 2, Branch +, midpoint, 0°.

<!-- block:M03-P005.question role:question -->
## Worked example — Calculate a motion limit

For g=70,a=30,b=50,c=40 mm, find whether the input can turn through a full revolution. Calculate the limiting angle in 0°–180°.
<!-- block:M03-P005.hint role:hint -->
Compare the largest attainable AD with the largest distance b+c that the remaining two links can span.
<!-- block:M03-P005.solution role:solution -->
At 0°, AD=70−30=40 mm; at 180°, AD=70+30=100 mm. The allowable distance lies between |50−40|=10 mm and 50+40=90 mm. The lower limit is never violated, but the upper limit is. There cannot be a full turn.

At the positive limiting angle the circles are externally tangent: AD=90 mm. Substitute in the cosine rule:

$$90^2=70^2+30^2-2(70)(30)\cos\theta,$$
$$\cos\theta=\frac{4900+900-8100}{4200}=-\frac{23}{42},$$
$$\theta=123.20382253\ldots^\circ.$$

The negative cosine is sensible: the limit lies beyond 90° and before 180°. By reflection the reachable ranges are [0°,123.2038…°] and [236.7962…°,360°]. At both limit positions μ=180°. Figure 6 shows the ranges; the first panel of Figure 7 shows the positive tangent. Inspect the exact event with the event control rather than entering the rounded angle.
<!-- block:M03-P006.question role:question -->
## Practice — Another limiting angle

Given g=80,a=40,b=50,c=40 mm, ground 1/input 2 and Branch +, decide whether all angles are reachable and calculate the positive limiting angle in 0°–180°. Use the same geometry convention as the worked example.
<!-- block:M03-P006.hint.1 role:hint -->
Find minimum and maximum AD, then compare them with |b−c| and b+c.
<!-- block:M03-P006.hint.2 role:hint -->
At the upper limit set AD=b+c=90 mm in the cosine rule. Rearrange for cos θ before taking its inverse.
<!-- block:M03-P006.solution role:solution -->
AD ranges from 40 to 120 mm, but the remaining links can span only 10 to 90 mm. No full revolution is possible. At AD=90 mm,

$$\cos\theta=\frac{80^2+40^2-90^2}{2(80)(40)}=-\frac{1}{64}.$$

Thus θ=90.89528299…°; the second limiting angle is 269.10471701…°. The positive limit is just beyond 90°, consistent with a small negative cosine. The remaining links align at both limits.
<!-- block:M03-P006.feedback role:feedback -->
Accept the positive angle within ±0.2° and the exact no/full-turn choice. Do not substitute the crank length for AD. After attempting, open [80,40,50,40] mm, frame 1/input 2, Branch +, midpoint, 60°.

# Assessment
<!-- block:M03.assessment.intro role:learner -->
## Check your understanding

Attempt the questions before inspecting the calculated answers. You may retry with a hint. If you have already viewed a solution, practise with the alternate question before checking your independent understanding. A model observation supports your explanation; it is not a substitute for your own reasoning. The four questions check different learning objectives.

<!-- block:M03-P007.primary.question role:question -->
### Identify the mechanism

![Four neutral connections with supports at J and M and a driven arrow on the connection J–K.](../assets/assessment-roles-primary.svg)

The support symbols mark the fixed pivots and the arrow identifies the driven connection. Select both fixed pivots, the frame, input, coupler and output. How many pin joints are present? How many independent inputs are needed at an ordinary position?
<!-- block:M03-P007.alternate.question role:question -->
### Identify the mechanism — alternate

![Four neutral connections with supports at L and K and a driven arrow on the connection L–J.](../assets/assessment-roles-alternate.svg)

Use the same questions on this differently labelled linkage. Identify the two supported pivots, frame, input, coupler and output, pin-joint count and number of independent inputs.
<!-- block:M03-P007.hint role:hint -->
Start with the fixed support, then follow the connected links. The link between the two moving pivots has a special role.
<!-- block:M03-P007.primary.solution role:solution -->
J and M are fixed; JM is frame; JK is input; KL is coupler; LM is output. Four pin joints, one independent input at an ordinary position.
<!-- block:M03-P007.alternate.solution role:solution -->
L and K are fixed; LK is frame; LJ is input; JM is coupler; MK is output. Four pin joints, one independent input.
<!-- block:M03-P007.feedback role:feedback -->
The frame counts as a link even though it does not move. Use the support and driven-connection cues instead of relying on memorized letters.

<!-- block:M03-P008.primary.question role:question -->
### Decide and build

Connected lengths 45,25,55,40 mm. Before using the lab, enter C and G in mm and predict which link must be fixed for a strict-Grashof double-crank. Begin with frame 1, input 2, 90°, Branch +, midpoint. After committing your reasoning, change to your chosen frame and either legal input. Record a regular pose and verify the full-turn behaviour of both adjacent links.

For each additional set, calculate C, state whether non-flat closure is possible and, only if it is possible, calculate G and give the chain class.

| Connected lengths (mm) | C | G if applicable | Class or closure diagnosis |
|---|---|---|---|
| 110,20,30,40 | | | |
| 60,20,50,30 | | | |
| 75,30,50,40 | | | |

<!-- block:M03-P008.alternate.question role:question -->
### Decide and build — alternate

Use [60,20,55,45] mm with the same initial frame, input, angle, branch and point. Predict C, G and the frame for a strict-Grashof double-crank; build it and record a regular pose with the two rotation flags. Independently classify the following sets using the same closure-first procedure.

| Connected lengths (mm) | C | G if applicable | Class or closure diagnosis |
|---|---|---|---|
| 95,20,35,40 | | | |
| 65,25,55,35 | | | |
| 80,35,50,40 | | | |
<!-- block:M03-P008.hint role:hint -->
Compare the longest with the other three before the Grashof sums. For the build, find the shortest in the original order.
<!-- block:M03-P008.primary.solution role:solution -->
Build: C=55 mm, G=5 mm, ground 2, input 1 or 3. Both adjacent links can rotate fully. Additional cases: −20 mm, cannot close (no G classification); 40 mm, G=0, change-point; 45 mm, G=−15 mm, non-Grashof.
<!-- block:M03-P008.alternate.solution role:solution -->
Build: C=60 mm, G=20 mm, ground 2, input 1 or 3. Both adjacent links can rotate fully. Additional cases: C=0, flat-only (no G classification); C=50 mm, G=0, change-point; C=45 mm, G=−25 mm, non-Grashof.
<!-- block:M03-P008.feedback role:feedback -->
If the sum is wrong, sort a copy of the four lengths and compare the correct pairs. If the frame choice is wrong, locate the shortest in the loop. A flat-only chain is not an ordinary operating mechanism.

<!-- block:M03-P009.primary.question role:question -->
### Reachability and assembly

With [85,35,55,40] mm in connected order, frame 1/input 2, Branch +, midpoint, 60°, predict whether 120° is reachable. Explain using AD and the allowable circle distances. Before displaying the results, explain why there may be two B positions at 60° and whether selecting another branch proves the mechanism can physically move between them at that angle. Then record the unreachable-angle diagnostic and capture both regular branches at 60° without changing any other parameter. Compare the included angles.
<!-- block:M03-P009.alternate.question role:question -->
### Reachability and assembly — alternate

Use [90,40,60,40] mm with the same frame/input, initial cursor, branch and point. Predict reachability at 150° and explain as above. Observe that diagnostic and capture both regular branches at 60°.
<!-- block:M03-P009.hint role:hint -->
Calculate AD using the input angle and compare it to b+c. At a regular pose, two circles may have two intersections of unchanged radii.
<!-- block:M03-P009.primary.solution role:solution -->
At 120°, AD≈106.8878 mm, greater than 95 mm; no pose. At 60°, AD≈73.9932 mm, between 15 and 95 mm. B+=(71.9845,37.8232) mm, B−=(48.0840,−15.4015) mm. Included μ≈101.1385° in both. The two circle intersections are alternative assemblies, not evidence of a physical path switching between them at a fixed input angle.
<!-- block:M03-P009.alternate.solution role:solution -->
At 150°, AD≈126.2354 mm, greater than 100 mm; no pose. At 60°, AD≈78.1025 mm, between 20 and 100 mm. B+=(79.8629,38.6942) mm, B−=(53.0879,−15.4109) mm; included μ≈100.8069° in both. Changing the assembly selection is not a demonstrated physical transition.
<!-- block:M03-P009.feedback role:feedback -->
The circle centres and radii determine reachability. An unreachable request does not produce a numerical position. Compare both regular observations at exactly the same angle and check that only the assembly choice changed.

<!-- block:M03-P010.primary.question role:question -->
### Angle and path

Use [65,25,55,50] mm, frame 1/input 2, Branch +, 0°, midpoint. Predict whether μ changes when P moves to A and then back to the midpoint. Which point setting traces a circle about O? Which traces a circle about D? Explain why a marked point changes its locus without changing the linkage. For equal force magnitude along the coupler and the same output length, which has a larger moment arm, μ=30° or 90°? Commit your reasoning, then record P=A and the midpoint at the specified cursor.
<!-- block:M03-P010.alternate.question role:question -->
### Angle and path — alternate

Use [75,35,55,45] mm, frame 1/input 2, Branch +, 90°, midpoint. Answer the same point and circle questions; compare μ=150° with 90° for equal force magnitude and output length. Capture P=A and the midpoint at 90°.
<!-- block:M03-P010.hint role:hint -->
Think about which moving pin stays a fixed distance from each fixed pivot. Compare sin μ for the force question.
<!-- block:M03-P010.primary.solution role:solution -->
μ is unchanged, approximately 44.4684°. P=A=(25,0) mm; the midpoint is (38.28125,24.08025) mm. A traces a circle about O (radius a), B a circle about D (radius c); only the admitted portions are traced. Here the input is a crank and the output rocks, so B does not trace a complete circle. At 90° the moment arm is c; at 30° it is c/2.
<!-- block:M03-P010.alternate.solution role:solution -->
μ is unchanged, approximately 111.3237°. P=A=(0,35) mm; the midpoint is (27.37735,37.59433) mm. A lies on the circle about O and B on that about D. In this non-Grashof case both frame-adjacent links have limited ranges. At 90° the moment arm is c; at 150° it is c/2.
<!-- block:M03-P010.feedback role:feedback -->
Moving the tracing point does not alter the triangle ADB. The included angle is defined by that triangle; the larger moment arm is not necessarily the larger numerical angle.

<!-- Author-only scoring and routing metadata: A005↔P007, A006↔P008, A007↔P009, A008↔P010. All components must be correct for objective completion. P007 unordered link endpoint pairs and support sets, four pin joints and mobility 1 exact; neutral labels map to canonical roles as in SSOT §3.5. P008 exact C/G where applicable and category, all three reasoning subitems plus correct build-frame prediction and regular current capture with ground 2, input 1/3, either branch, u=.5,v=0, any regular cursor, both rotation flags true. P009 exact unreachable answer/reason and assembly explanation before reveal, diagnostic record plus two regular paused captures at 60° with only branch changed, equal included μ per SSOT tolerance. P010 angle/curve/moment-arm reasoning before reveal; exact prescribed geometry/branch/cursor and two regular captures differing only by u=0 versus .5, v=0, μ unchanged per SSOT tolerance. Variant keys primary/alternate, no preselected answers, preserve separate observation IDs and immutable run IDs. Correct after reveal is practice only; alternate is independent only if no equivalent answer has been exposed. See fixtures.json case and block references. -->

# Summary
<!-- block:M03.summary role:learner -->
## What to remember

A four-bar consists of four links, including the frame, and four pin joints. Ordinary mobility is one. Always test closure before naming the chain class. The Grashof condition concerns lengths; inversion concerns the position of the fixed link in the original cyclic order. The input must be chosen as well as the frame. Two regular assembly positions can satisfy the same lengths and input angle. At a tangent there is one intersection; at coincident centres there may be infinitely many. A numerical exclusion near a limiting event is not a change in the underlying physical geometry.

| Quantity | Condition or equation |
|---|---|
| Non-flat closure | C=s+p+q−l > 0 |
| Strict Grashof | G=p+q−s−l > 0, after closure |
| Change point / non-Grashof | G=0 / G<0, after closure |
| Ordinary mobility | 3(4−1)−2(4)=1 |
| Centre distance | d²=g²+a²−2ga cos θ |
| Geometric reachability | abs(b−c) ≤ d ≤ b+c |
| Included transmission angle | cos μ=(b²+c²−d²)/(2bc) |
| Coupler point | P=A+u(B−A)+vJ(B−A) |

Remember that sorting lengths does not rearrange the links, the transmission angle is at B, a branch selection does not demonstrate physical passage, and a marked point is not another joint. Use an exact event control to inspect a limit. A sampled locus is a representation of the ideal curve, not a calibrated measurement or a proof of its exact extrema.

The model assumes rigid planar links and ideal pins; it does not calculate velocities, accelerations, forces, contact, clearance, deformation or manufacturability. In the next lesson you can study single-slider crank inversions. Later, the same four-bar positions provide the starting geometry for relative velocity and acceleration.
