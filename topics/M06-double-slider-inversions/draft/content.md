---
topic: M06
contentVersion: 0.3.1-editorial-draft
status: provisional
ssotBaseline: 860a9eb9b9c0601dc3b04d9a2d3f3b1b6240f8c4
---
<!-- Original editorial manuscript; sole authority ../SSOT.md at H05 baseline. All stable block markers, preset links and check blocks are editorial metadata, not learner prose. Do not display this entire file as one lesson. Initial questions exclude answers, answer figures, hints, calculated target geometry, accessible equivalents, help and export. Reveal hints one at a time only on request. Practice/assessment solutions and corrective feedback with answer-specific information are separate reveal blocks. For assessment, record assistance before revealing any hint, equation, answer-specific feedback or opening its case in Experiment; persist by item/content version. Never reclassify a revealed item as independent mastery. Check blocks and their contents are editorial comments and must not be rendered. In self-study, the independent designation means no recorded assistance for the current item, not proof of no outside help. Show figures at a readable scale with a text/table equivalent; never expose a withheld value through an alternative description. -->
# Introduction
<!-- block intro-purpose; LO1–LO4 -->

## One chain, three useful motions

A designer has to connect two rotating shafts whose axes are parallel but a small distance apart. A different machine needs a table that moves back and forth as a crank rotates. A drawing instrument needs to trace an oval of prescribed width and height. These tasks seem unrelated, but each can be understood through the same chain of four rigid members and four joints. The useful motion changes when a different member is held still.

A mechanism obtained by fixing one link of a kinematic chain is called an inversion. The relative connections of the chain are retained, even though motion relative to the frame changes. The important question is: **which member should be stationary to obtain the motion you need?**

![Crossed guide, two sliders and a rigid bar, the four members of the chain](../assets/chain.svg)

Allow about 65 minutes for the main lesson and additional time for practice (65–80 minutes in all). By the end, you should be able to:

- Identify the fixed link and the two turning and two sliding pairs in each inversion; explain why the two slider-ground choices are equivalent.
- Calculate a trammel point's coordinates, identify its ellipse, circle or straight-line path, and distinguish its phase rate from the bar's physical rotation.
- Calculate Scotch yoke displacement, signed velocity, acceleration and stroke; explain why a steadily rotating crank gives a varying yoke speed.
- Calculate Oldham coupling rotation and relative sliding; distinguish disc rotation from the orbit of its centre.

### Before you begin

A revolute pair (R) allows relative rotation about a pin. A prismatic pair (P) allows relative translation along a guide without relative rotation. A slider moving along a straight guide is not an additional independent input if its position is constrained by the other links. A rigid bar maintains the distance between its pins. Measure coordinates from a declared origin: rightwards is positive x, upwards is positive y, and counterclockwise physical rotation is positive. A negative velocity points in the negative direction; its speed is the magnitude, never a negative number.

Recall that a vector of length d at angle θ counterclockwise from +x has horizontal component d cos θ and vertical component d sin θ. These components can be negative. For example, a 20 mm line at 30° has components 20 cos 30°=17.32 mm and 20 sin 30°=10 mm. At 90° its horizontal component vanishes; at 180° its horizontal component is −20 mm. Use a right triangle when the angle is acute and the signed trigonometric functions in every quadrant.

| θ | 0° | 30° | 45° | 60° | 90° | 180° |
|---|---:|---:|---:|---:|---:|---:|
| sin θ | 0 | 0.5 | √2/2 | √3/2 | 1 | 0 |
| cos θ | 1 | √3/2 | √2/2 | 0.5 | 0 | −1 |

One millimetre is 0.001 m; 180°=π radians. Use degree mode for the given angles or convert them to radians for radian mode. Angular velocity must be in rad/s for the time-rate equations.

Position tells where a point is, velocity tells how fast and in which direction its position changes, and acceleration tells how its velocity changes. A dot above a symbol means one differentiation with respect to time; two dots mean two differentiations. Thus X is a displacement in metres, Ẋ is velocity in m/s and Ẍ is acceleration in m/s². Negative velocity does not necessarily mean slowing down. A moving point speeds up when its velocity and acceleration along the same straight line have the same sign.

# Concepts
<!-- block concepts-ground; LO1 -->

## 1. Follow the double-slider crank chain

Number the links consistently: 1 is the crossed guide with two perpendicular sliding directions; 2 is slider A; 3 is the rigid pin-to-pin member AB; 4 is slider B. A and B are the pin centres, not extra bodies. Slider 2 moves along one guide of 1, and slider 4 along the other. The bar 3 turns relative to each slider at its pin. The connections around the loop are therefore P12, R23, R34 and P41. The subscript numbers identify the two members joined: P12 means the sliding pair between links 1 and 2. Do not confuse the letter P used for a sliding pair with the tracing point P on the bar.

![Labelled four-link incidence diagram showing the two sliding and two turning pairs](../assets/topology.svg)

There are four links including the frame and four lower pairs, each permitting one relative motion. An unconstrained rigid link in a plane can translate in two directions and rotate. With one link fixed, the three moving links initially contribute nine freedoms. Each ordinary revolute or prismatic pair removes two of them. The nominal planar mobility is therefore 3(4−1)−2(4)=1. In this geometry, prescribing one phase fixes the remaining positions; the sliders do not require two independent drives. The count assumes independent constraints and is not a proof for every exceptional mechanism.

| Held still | Resulting inversion | Useful motion |
|---|---|---|
| Link 1, the crossed guide | Elliptical trammel | A marked point traces a closed locus |
| Link 2, a slider | Scotch yoke | Rotation converted into reciprocating translation |
| Link 4, the other slider | Equivalent Scotch yoke | Same type after exchanging the sliders and turning the guide axes |
| Link 3, the pin-to-pin member | Oldham coupling | Two parallel offset shafts turn together |

There are four choices of ground but three distinct inversion types. Fixing a different member does not change any relative joint into a different kind of joint. A revolute bearing may become fixed in space instead of moving with a slider; it remains a revolute pair.

For a literal inversion of one sized chain the pin separation L in the trammel equals the crank radius r of the yoke and the shaft separation e of Oldham. The examples may use different lengths, so compare the connections and constraints, not the absolute size of the drawings. Even if the lengths agree, the displayed phases refer to different frames; equal displayed angles are not generally the same physical configuration.

<!-- block concepts-ground-advanced -->
### Optional: compare ground frames

In the trammel let the path phase be q. With link 2 held still, translate the origin to A without rotating the axes. The vector from A to B is L(−cos q,sin q); the yoke crank angle is π−q (modulo a complete turn). Its signed rate is the negative of the trammel phase rate. With link 4 held still, take new +x along old +y and new +y along old −x. The vector to the other pin has components (−L sin q,−L cos q), so its angle is 3π/2−q. With the pin-to-pin member fixed, translate by −A and rotate coordinates by q−π so AB lies along +x. The former crossed-guide origin now becomes the floating centre; its transformed coordinates are (L cos²q,L cos q sin q). Choose directed body marks as explained below and the flange phase is q. These relations explain why a fixed link changes the reference frame, not the pair connections. They refer to an ordinary positive-length chain.

<!-- block concepts-trammel; LO2 -->
## 2. Elliptical trammel: a point on the rigid bar

![Dimensioned trammel at 60 degrees, perpendicular guides, slider pins and marked point](../assets/trammel.svg)

The crossed guide (link 1) is fixed. A slides on the x axis and B slides on the y axis. Let P be a marked point **on the segment** AB. Use the distances AP=b and BP=a, so the pin spacing is L=a+b. It is easy to exchange a and b accidentally: the horizontal semi-axis will be BP, while the vertical semi-axis will be AP.

Let θ be the clockwise angle of the directed bar B→A measured from +x, starting at θ=0 when B is at the guide intersection O and A is on the positive x axis. In the illustrated first-quadrant pose it is also the angle from A→O to A→B. This phase convention is useful for describing the tracing path; it is not the counterclockwise physical orientation of A→B.

The horizontal projection of the vector B→A is L cos θ and its vertical projection is −L sin θ. Since A has zero y coordinate and B has zero x coordinate, the two slider coordinates are
$$A=(L\cos\theta,0),\qquad B=(0,L\sin\theta).$$
The bar length is constant because the squared distance AB is L²(cos²θ+sin²θ)=L². To locate P, start at A and travel a fraction b/L of the way along the vector from A to B. For example, if AP is half of AB, P is the midpoint. The same fraction applies separately to the horizontal and vertical changes:
$$P=A+\frac bL(B-A).$$
Substitute the two pin coordinates:
$$x_P=L\cos\theta-b\cos\theta=a\cos\theta,\qquad y_P=b\sin\theta.$$

At θ=0° P=(a,0), and at θ=90° P=(0,b). At 180° the point is at (−a,0), and at 270° it is at (0,−b). The full width is 2a and the full height 2b. If both lengths are positive, divide each coordinate by its corresponding semi-axis and add the squares:
$$\frac{x_P^2}{a^2}+\frac{y_P^2}{b^2}=\cos^2\theta+\sin^2\theta=1.$$
This is an ellipse. Neither semi-axis is automatically the major axis; compare a with b.

<!-- block concepts-trammel-prediction -->
Before looking at the comparison below, predict the path if the distances AP and BP are equal. What if the tracing point coincides with A? With B?

<!-- block concepts-trammel-reveal -->
![Equal-aspect comparison of an ellipse, a circle, a horizontal segment and a vertical segment](../assets/trammel-limits.svg)

If a=b>0, the ellipse becomes a circle of radius a. If b=0, P coincides with A and moves on the horizontal segment −a≤x≤a. If a=0, P coincides with B and moves on the vertical segment −b≤y≤b. Do not divide by a zero semi-axis. These are valid geometric paths, not broken equations to be evaluated as ellipses. Both lengths zero would remove the bar; here their sum must be at least 5 mm. A point at the guide intersection in a segment case is an ordinary position.

### Phase is not the physical bar angle

The directed vector from A to B is L(−cosθ,sinθ). Its direction measured counterclockwise from +x is π−θ. As θ increases from 0° to 90°, the bar direction changes from 180° to 90°: the bar turns clockwise while P traverses a nondegenerate ellipse counterclockwise. Let ω=dθ/dt be the signed **phase rate**. The physical angular velocity of the bar is −ω.

To obtain time rates, imagine the phase changes by ω times a small elapsed time. The rate ω is constant and may be positive, negative or zero. Because θ itself changes with time, the chain rule gives

$\frac{d(\cos\theta)}{dt}=-\sin\theta\,\frac{d\theta}{dt}=-\omega\sin\theta,\qquad
\frac{d(\sin\theta)}{dt}=\omega\cos\theta.$

For example, differentiating x_P=a cos θ first gives −aω sin θ. Differentiating again multiplies cos θ by −aω², since a and ω are constant. This gives the velocity and acceleration components:
$\mathbf v_P=(-a\omega\sin\theta,\ b\omega\cos\theta),$
$\mathbf a_P=(-a\omega^2\cos\theta,\ -b\omega^2\sin\theta).$
The bold symbols are vectors with x and y components; the plain a denotes BP, a length. Apply the same rule to slider A using (L,0) as coordinate amplitudes, and to B using (0,L). Both slider bodies translate without rotating. Lengths in metres give velocity in m/s and acceleration in m/s². Reversing the phase rate reverses the velocities but not the accelerations at a specified pose; at zero phase rate the selected pose is stationary.

<!-- block concepts-yoke; LO3 -->
## 3. Scotch yoke: project the crank pin onto the guide

![Scotch yoke at 60 degrees with fixed former slider, crank, moving block and translating slotted member](../assets/yoke.svg)

Fix link 2. Its former pin A becomes the fixed crank bearing O. Its contact with link 1 forms the horizontal ground guide. Both the bearing and guide belong to the same stationary member 2. The former bar (link 3) becomes a crank of radius r, with moving pin Q at the former B. The block 4 turns relative to the crank at Q and slides vertically relative to the translating yoke 1. The yoke cannot rotate; it moves horizontally. No extra fixed link is needed.

For the crank angle θ measured counterclockwise from +x, the pin is at Q=(r cos θ,r sin θ). The vertical slot's centreline must pass through Q; thus its horizontal coordinate X is the yoke displacement relative to the central guide datum. The block is free to move vertically within the slot. Denote this relative vertical coordinate by h:
$$X=r\cos\theta,\qquad h=r\sin\theta.$$
The reference position X=0 occurs when the crank is vertical. The yoke travels from −r to +r, so stroke is the difference between the extreme positions: S=r−(−r)=2r. The crank pin Q traces a circle, but a point attached to the yoke follows a straight line. The vertical slot absorbs the vertical component of the pin's motion while transmitting the horizontal component.

At constant signed crank rate ω,
$$\dot X=-r\omega\sin\theta,\qquad\ddot X=-r\omega^2\cos\theta.$$
The relative block-coordinate rates are
$$\dot h=r\omega\cos\theta,\qquad\ddot h=-r\omega^2\sin\theta.$$

<!-- block concepts-yoke-prediction -->
Predict the yoke velocity when the crank points right and when it points vertically upwards. Which is the faster position? Is acceleration necessarily zero when velocity is zero?

<!-- block concepts-yoke-reveal -->
![Separate displacement, velocity and acceleration curves against crank phase, with units and landmarks](../assets/yoke-curves.svg)

At θ=0°, X=r, velocity is zero and acceleration is −rω² (towards the centre). At 90°, X=0, velocity is −rω and acceleration is zero. At 180°, X=−r, velocity is zero and acceleration is +rω². At 270°, X=0, velocity is +rω and acceleration is zero. At 360° the right-end pose repeats. For nonzero speed the ends are regular reversals and the two half cycles take the same time π/|ω|. The maximum speed is r|ω|, maximum acceleration magnitude rω². This is simple harmonic translation at constant crank rate: Ẍ=−ω²X. Acceleration is directed towards X=0 whenever X is nonzero. Constant crank speed does not mean constant yoke speed, and at constant nonzero rate the two strokes take equal times—there is no quick-return effect. At zero speed the swept positions are possible geometries, not actual motion; the rate quantities are zero and a temporal period is not defined.

<!-- block concepts-oldham; LO4 -->
## 4. Oldham coupling: rotation through an offset

Consider two shafts with parallel axes normal to the drawing plane, with their projected centres separated by e. An ideal Oldham coupling connects them using an intermediate floating disc. The two flanges have diametral slots. The disc has a tongue on each of its two opposite faces; their directions are at right angles. Each tongue slides within its corresponding flange slot but prevents relative rotation. The fixed link 3 is the frame maintaining the two bearing centres. Link 2 is the input flange, link 4 is the output flange and link 1 is the intermediate disc.

![Opposite disc faces, perpendicular tongues, two separate flange interfaces and parallel offset shafts](../assets/oldham-faces.svg)

The upper sketches look at both tongues in the same projected coordinate frame so that their perpendicular directions can be compared. The lower sketch separates the parts along the shaft direction to show which faces engage. The axial distances and part thicknesses are illustrative, not hardware dimensions. The two bearings have separate axes; there is no common pin joining all three discs.

![Planar projection of both rotating slot lines and their intersection, with directed body marks](../assets/oldham.svg)

Choose A=(0,0), B=(e,0). The direction of the input slot is u=(cosθ,sinθ), and that of the output slot is v=(−sinθ,cosθ). At θ=0 the directed body marks of all three rotating members point along +x; the output slot is intrinsically 90° to its mark. The two sliding pairs prevent relative rotation, so all three marks turn through the same angle θ, at the same signed angular rate ω. The marks are directed arrows, not undirected slot lines: a half-turn reverses a mark.

The floating centre C lies on both slot lines. Let s be its signed distance along u from A, and t its signed distance along v from B:
$$C=A+s\,u=B+t\,v.$$
The lengths s and t describe C relative to the corresponding flange along the indicated positive slot directions. Here t is a slot distance in metres, not a time variable; an overdot means change with respect to physical time. A negative s or t means that C lies opposite the corresponding positive arrow.

Rearrange to s u−t v=B−A=(e,0). A dot product with a unit vector gives the signed projection onto that vector. Since the slot directions are perpendicular, their dot product is zero and each has unit length. Taking the dot product with u gives s=e cos θ. Taking the dot product with v gives −t=−e sin θ, hence t=e sin θ. The two perpendicular lines intersect at exactly one point at every angle, even when the projected shaft centres coincide.

Substitute s into C=A+s u:
$$C=(e\cos^2\theta,\ e\cos\theta\sin\theta).$$
Let M=(e/2,0), the midpoint between the fixed centres. Use cos²θ=(1+cos 2θ)/2 and cos θ sin θ=sin 2θ/2. Subtracting M separates the stationary midpoint from the rotating centre vector:
$$C-M=\frac e2(\cos 2\theta,\sin 2\theta).$$

<!-- block concepts-oldham-prediction -->
Predict how many times the centre travels around M in one full shaft revolution. At the half-turn, will the centre and the directed body mark both return to their original states?

<!-- block concepts-oldham-reveal -->
![Centre orbit with radius e/2, doubled orbital phase and separate directed body marks](../assets/oldham-orbit.svg)

The length of C−M is (e/2)√(cos²2θ+sin²2θ)=e/2. For e>0, the orbit is therefore a circle of **radius e/2 and diameter e**. The angle of C−M is 2θ. As the shaft turns through 360°, this angle increases by 720° for a positive turn, so the centre completes two circuits. The centre repeats after half a shaft turn, but the body's directed mark reverses; it only repeats after a full shaft turn. The intermediate disc body rotates at ω, not 2ω. For ω<0 the centre travels clockwise and the bodies rotate clockwise. The geometric 0° and 180° poses can still be compared, but increasing displayed phase is not then the direction of actual time progression.

The relative slot-coordinate derivatives are
$$\dot s=-e\omega\sin\theta,\qquad\dot t=e\omega\cos\theta,$$
$$\ddot s=-e\omega^2\cos\theta,\qquad\ddot t=-e\omega^2\sin\theta.$$
The largest magnitude of each sliding velocity is e|ω|. The centre's absolute velocity and acceleration follow from the doubled-angle coordinates:
$$\dot C=e\omega(-\sin2\theta,\cos2\theta),$$
$$\ddot C=-2e\omega^2(\cos2\theta,\sin2\theta).$$
The centre speed magnitude also equals e|ω|; this agreement does not mean that the centre's absolute velocity equals either signed relative slot velocity.

<!-- block concepts-oldham-advanced -->
### Optional: why relative and absolute acceleration differ

As the input slot rotates, its direction u changes even if s were constant. Let J(x,y)=(−y,x), a quarter-turn counterclockwise. Differentiate C=A+s u using constant ω:
$$\dot C=\dot s\,u+s\omega Ju,\qquad
\ddot C=(\ddot s-s\omega^2)u+2\dot s\omega Ju.$$
Differentiating only s gives the acceleration along the moving slot coordinate. The additional terms arise because the slot direction rotates; together they give the absolute Cartesian acceleration of C.

<!-- block concepts-limits -->
### 5. Stationary and limiting cases

![Coincident shaft axes with nonzero body rotation, no centre orbit](../assets/oldham-zero.svg)

At e=0, A, B and C coincide in projection, although the two bearing pairs and opposite-face interfaces remain distinct. The centre is fixed, the orbit radius and diameter are zero, and both sliding displacements and all translational derivatives are zero. The disc and flanges can still rotate together. The geometric orbit phase, orbit rate, orbit period and circuit count are not defined because there is no nonzero-radius orbit. This is not a loss of the geometric solution.

At positive offset but ω=0, the orbit geometry and the selected orbit phase are defined; all rates are zero. The hypothetical full shaft revolution would produce two circuits, but there is no actual traversal and no finite temporal period. At standstill the speed quotient ω_out/ω_in is 0/0 and undefined, even though the angular mapping is still 1:1. For ω≠0 the speed quotient is 1, the full configuration period is 2π/|ω| and, when e>0, the centre-only period is π/|ω|.

### Assumptions and available settings

We assume rigid bodies and ideal joints with perpendicular guide directions. The imposed phase rate is constant. The following ranges apply to the educational experiment, not to the size or safe operating speed of a real machine.

| Mechanism | Dimensions (1 mm increments) | Additional condition |
|---|---|---|
| Trammel | a and b: 0–120 mm each | a+b must be at least 5 mm; P stays on AB |
| Yoke | r: 5–120 mm | Nonzero crank radius |
| Oldham | e: 0–40 mm | Shaft axes parallel |

All three accept signed rates from −10 to +10 rad/s in increments of 0.5 rad/s. These calculations describe motion, not force, torque, wear, friction, collision or allowable misalignment. Inclined shaft axes and nonperpendicular slots are outside the lesson.

# Experiment
<!-- block experiment-inversions; task predictions before target views; no automatic grade from visiting -->
Begin each investigation with the stated settings and the mechanism paused at 0°.

1. Read the given dimensions and predict the requested position, direction or motion in your own words. You need not get the prediction right.
2. Submit the prediction. Select the exact stated angle, or use Play to watch the motion and then Pause. Use the exact-angle control rather than judging a position from the animation alone.
3. Record the observation from the drawing or its labelled numerical table. Save that case and angle, then change the specified setting and repeat.
4. Compare your observations with your prediction. Explain the difference using the joint constraint or a formula, then try the optional transfer question.

When ω=0, use the angle control to inspect possible configurations; changing the angle this way does not mean the mechanism moves on its own at standstill. If a dimension is rejected, restore an allowed value before recording a numerical result.

<!-- block M06-A001-question; LO1 -->
## Investigation 1 — Change the fixed link

![Four numbered links and unclassified pair connections](../assets/p007-chain.svg)

All three cases use the same ordinary pin separation, 30 mm, and local phase rate +2 rad/s. Start with the trammel: AP=10 mm, BP=20 mm. Predict which member is fixed, identify the four joint locations, and predict the motion of each moving member. Record paused positions at 0° and 90°. Next set the yoke radius to 30 mm and repeat at 0° and 90°. Finally select the coupling with shaft offset 30 mm and record those two angles.

| Arrangement | Fixed link | Pair 12 | Pair 23 | Pair 34 | Pair 41 | Useful motion |
|---|---|---|---|---|---|---|
| Trammel | | | | | | |
| Yoke | | | | | | |
| Coupling | | | | | | |

Keep six observations, one for each stated pose and case. In the last column, describe the motion you see rather than simply repeating the mechanism's name. What changed when a different link was fixed? What remained the same?

Which statement best explains the equivalent fourth ground choice?

A. Fixing the other slider changes a sliding pair into a turning pair.  
B. Exchanging the two sliders and the perpendicular guide directions retains the same relative connections.  
C. Every fixed link gives the same motion relative to the frame.

Explain why the equal displayed phase values do not necessarily describe identical physical configurations in the three ground frames.

<!-- block M06-A001-hint-1 -->
Identify the member whose guide or bearing centres stay fixed through both poses, not just a point which happens to be stationary at one instant.
<!-- block M06-A001-hint-2 -->
Trace the connections 1–2–3–4–1 and identify which permit sliding and which permit turning.
<!-- block M06-A001-feedback -->
The fixed links are respectively 1, 2 and 3. In all cases pairs 12 and 41 slide, 23 and 34 turn. In the trammel, both sliders translate along their guides and the bar changes orientation. In the yoke, the crank rotates, the block slides relative to the slot and the yoke translates. In the coupling, both flanges rotate about fixed bearings and the floating disc rotates and translates. Choice B explains the equivalence: link 4 as ground interchanges the two sliders and guide axes and gives an equivalent yoke. The six local-phase views show the different motions relative to their grounds, not a matched time sequence. A fixed pin-to-pin member gives the two fixed shaft bearings. For another parallel-offset transmission task choose this ground.
<!-- block M06-A001-check; editorial only -->
<!-- Correct reasoning selection: B; other required fields and acceptance rules unchanged. -->
<!-- Require all six exact matching paused captures, ground 1/2/3 (4 only as equivalent yoke), all four pair identities in each, correct motion and equivalence reasoning. Prediction is ungraded. All exact task coordinates match within 1e-10 rad without modulo aliasing; capture and submitted answer separate. -->

<!-- block experiment-path -->
<!-- block M06-A002-question; LO2 -->
## Investigation 2 — Change the tracing point

Start with a=60 mm, b=40 mm and ω=+2 rad/s. Predict P at 0° and 90° before checking either pose. Capture both and record the direction of the bar from A to B at each. Next predict and observe the following at the same phase rate:

| Setting | Exact angle | Your P coordinate (mm) | Predicted shape / observation |
|---|---:|---|---|
| a=60, b=40 mm | 0° | | |
| a=60, b=40 mm | 90° | | |
| a=b=40 mm | 45° | | |
| a=0, b=40 mm | 45° | | |
| a=40, b=0 mm | 45° | | |

Before each change, choose ellipse, circle, horizontal segment or vertical segment and state why. Save all five paused observations. Compare the arrow A→B at 0° and 90° in the first case. Does the bar turn clockwise or counterclockwise as the positive phase increases? Which distance controls the width and which controls the height?

<!-- block M06-A002-hint-1 -->
At 0° only the cosine projection remains; at 90° only the sine projection remains.
<!-- block M06-A002-hint-2 -->
If a=0 all horizontal coordinates are zero; if b=0 all vertical coordinates are zero. Do not divide by either zero.
<!-- block M06-A002-feedback -->
The first two points are (60,0) and (0,40) mm. The directed bar turns from 180° to 90° while phase increases. The other coordinates are (28.2843,28.2843), (0,28.2843) and (28.2843,0) mm; their paths are a circle, vertical segment and horizontal segment respectively. If you exchanged the axes, look again at the distances BP=a and AP=b. For an ellipse 100 mm wide and 60 mm high, choose a=50 mm and b=30 mm; this is an optional transfer exercise.

![Completed path comparison](../assets/trammel-limits.svg)
<!-- block M06-A002-check; editorial only -->
<!-- Require all five matching exact paused captures, all coordinate components within ±0.1 mm, three classifications and correct signed bar-direction comparison. Apply the common sign/zero rule in Assessment. -->

<!-- block experiment-yoke -->
<!-- block M06-A003-question; LO3 -->
## Investigation 3 — Where is the yoke moving fastest?

Use r=30 mm and ω=+4 rad/s. Predict the displacement and signed velocity at 0°, 90° and 180°. After each prediction capture the pose and record acceleration as well. Then double only the radius to 60 mm, keeping the rate unchanged, and capture 90°. Predict how stroke and peak speed change before committing the new radius.

| Radius (mm) | Angle | X (mm) | Signed velocity (m/s) | Signed acceleration (m/s²) |
|---|---:|---|---|---|
| 30 | 0° | | | |
| 30 | 90° | | | |
| 30 | 180° | | | |
| 60 | 90° | | | |

Record stroke and maximum speed for both radii. Which statement explains the speed variation?

A. Constant crank speed makes every horizontal component of pin velocity constant.  
B. At the travel ends the pin itself stops.  
C. The direction of pin velocity changes, so its horizontal component changes even when its speed is constant.

Explain why zero acceleration and zero velocity occur at different positions in this investigation.

<!-- block M06-A003-hint-1 -->
At an end the crank pin moves vertically, with no horizontal velocity.
<!-- block M06-A003-hint-2 -->
Use X=r cos θ, then differentiate. The factor −ω sin θ comes from the cosine derivative.
<!-- block M06-A003-feedback -->
| Radius and angle | X (mm) | Velocity (m/s) | Acceleration (m/s²) |
|---|---:|---:|---:|
| 30 mm, 0° | 30 | 0 | −0.48 |
| 30 mm, 90° | 0 | −0.12 | 0 |
| 30 mm, 180° | −30 | 0 | +0.48 |
| 60 mm, 90° | 0 | −0.24 | 0 |

Stroke increases from 60 to 120 mm and maximum speed from 0.12 to 0.24 m/s. Choice C is correct. The slot permits relative vertical motion at the ends; the horizontal velocity is zero, but acceleration points inward. At mid-stroke the pin velocity is horizontal, so the yoke speed is greatest while its acceleration is zero. Doubling r doubles the stroke and the peak speed at fixed rate. To halve the stroke, halve the radius, provided it stays within the allowed range.
![Comparison of 30 and 60 mm yoke radii at mid-stroke](../assets/yoke-radius.svg)
<!-- block M06-A003-check; editorial only -->
<!-- Correct reasoning selection: C; other required fields and acceptance rules unchanged. -->
<!-- Require four matching exact paused captures, all requested signed positions/rates/accelerations, both stroke and peak-speed values, and correct constant-input-rate explanation. Apply ±0.1 mm, ±0.002 m/s, ±0.02 m/s², with sign/zero requirement. -->

<!-- block experiment-coupling -->
<!-- block M06-A004-question; LO4 -->
## Investigation 4 — Follow the centre and the mark separately

Use e=20 mm, ω=+5 rad/s. Predict whether output shaft rotation will be faster, slower or equal to input rotation. Predict the path of the intermediate centre and its position after half a turn. Capture 0°, 45°, 90°, 180° and 360°. At each pose record the centre C and the direction of the disc's marked arrow. Record the accumulated angle at 360° separately from 0°, even though the arrow points in the same direction. At 45° record signed slot displacements s,t and signed sliding velocities. Compare the centre and the directed mark at 0°,180° and 360°. Record the orbit diameter and all three body rates.

| Angle | C_x, C_y (mm) | Disc mark angle | Compare centre / mark with home |
|---|---|---|---|
| 0° | | | |
| 45° | | | |
| 90° | | | |
| 180° | | | |
| 360° | | | |

Now predict what changes when e becomes zero. Keep ω=+5 rad/s and capture 45° with e=0. Record C, s,t, their sliding velocities, the three body rates and whether an orbital phase or orbital rate exists. Do not confuse a quantity that is undefined with a quantity whose value is zero.

Which statement is consistent with the observations?

A. The centre and the directed body mark must repeat together at every half-turn.  
B. The centre can repeat after a half-turn while the directed mark reverses.  
C. At zero offset, the two shafts cannot rotate.

<!-- block M06-A004-hint-1 -->
Draw the rotating line through A and the perpendicular line through B. Their intersection is the centre.
<!-- block M06-A004-hint-2 -->
Use the two projections for s and t. The body mark follows θ; the centre vector from M follows 2θ.
<!-- block M06-A004-feedback -->
The centre positions in order are (20,0),(10,10),(0,0),(20,0),(20,0) mm. The accumulated body angles are 0°,45°,90°,180°,360° respectively, and all three rates are +5 rad/s. At 45°, s=t=14.1421356 mm, ṡ=−0.0707106781 m/s, ṫ=+0.0707106781 m/s. The orbit diameter is 20 mm; its radius is 10 mm. Choice B is correct. At 180° the centre has repeated but the arrow is opposite; at 360° both have repeated. With e=0 at 45°, C=(0,0), s=t=0, ṡ=ṫ=0 and all three body rates remain +5 rad/s; orbital phase and rate are not applicable. The two bearings have coincident projections, not a finite-radius orbit. Increasing e at the same rate increases maximum sliding speed but not the shaft ratio.
![Comparison of the body mark and centre at three successive geometric landmarks](../assets/oldham-seam.svg)
<!-- block M06-A004-check; editorial only -->
<!-- Correct reasoning selection: B; other required fields and acceptance rules unchanged. -->
<!-- Require six matching exact paused captures, five nominal centres, directed mark comparisons, 45° s,t and signed slot velocities, nominal positive body rate and orbit diameter; zero-offset centre, slips/rates, body rates and undefined orbital phase/rate; correct body/orbit relation. Apply the common numerical tolerances and sign/zero rule in Assessment. 0 and 360 degree captures are distinct. -->

<!-- block experiment-free -->
## Explore on your own

Change one parameter at a time. Try a reversed rate at the same pose: compare velocities and accelerations without changing the geometry. At zero rate compare the possible locus with actual stationary motion. Try a trammel with a+b less than 5 mm, or a yoke radius outside 5–120 mm. Such dimensions are outside the permitted range. Restore an allowed value rather than interpreting the previous drawing as the new mechanism. The two straight-segment paths and the coincident-axis coupling, in contrast, are valid limiting geometries.

# Solve
<!-- block solve-trammel -->
Use metres for lengths in rate calculations, m/s for linear velocity, m/s² for acceleration, and rad/s for angular rate. Choose the appropriate calculator angle mode. Round only the final answers. A negative component indicates direction. For practice and numerical observations, use the same rounding and sign rules stated in Assessment. Try the calculation from the reference sketch before revealing the solution. Open the corresponding experiment after your attempt to compare your result with the exact pose.

<!-- block M06-P001-question; LO2; T1 -->
## Worked example 1 — Trace an ellipse

The trammel has BP=60 mm and AP=40 mm, θ=60°, ω=+2 rad/s. Determine the coordinates of P, its signed velocity components and the full locus width and height.

![Given trammel dimensions at the reference pose; not the requested angle](../assets/p001-trammel.svg)
<!-- block M06-P001-solution-step-1 -->
**Locate the point.** a=.060 m, b=.040 m, L=.100 m. P lies on AB, and BP determines the x amplitude.
<!-- block M06-P001-solution-step-2 -->
**Substitute.** x=.060 cos60°=.030 m; y=.040 sin60°=.034641016 m. The signed velocity is (−.060×2 sin60°, .040×2 cos60°)=(−.103923048,+.040) m/s.
<!-- block M06-P001-solution-step-3 -->
**Check and interpret.** P=(30,34.641) mm; width 2a=120 mm and height 2b=80 mm. The coordinates lie inside their respective limits. P moves left and up at this phase. The larger semi-axis is horizontal; the bar length 100 mm is not the full ellipse width.
![Calculated pose for the worked example](../assets/trammel.svg)

<!-- block M06-P002-question; LO2; T2 -->
## Practice 1 — Reverse the phase

Let BP=50 mm, AP=20 mm, θ=90°, ω=−3 rad/s. Calculate P, its signed velocity and the signed physical bar angular velocity.
![Reference geometry for the given distances](../assets/p002-trammel.svg)
<!-- block M06-P002-hint-1 -->
Use the same geometric equations even when the rate is negative.
<!-- block M06-P002-hint-2 -->
At 90°, cosine is zero and sine is one; the bar angle is π−θ.
<!-- block M06-P002-hint-3 -->
Substitute a=.05, b=.02 and ω=−3 into (−aω sinθ,bω cosθ).
<!-- block M06-P002-solution -->
P=(0,.020) m=(0,20) mm. Velocity=(−.05(−3)×1,.02(−3)×0)=(+.15,0) m/s. The physical bar angular velocity is −ω=+3 rad/s. The point traverses the ellipse clockwise, but the bar turns counterclockwise. The point is at the upper end of its vertical range and moves right. The full dimensions, if needed, are 100 and 40 mm.

<!-- block M06-P002-check; editorial only -->
<!-- Check P components, signed velocity components and signed bar angular rate; width/height explanatory only. Use the existing component tolerances in Assessment; explicit reveal is assisted practice. -->

<!-- block solve-yoke -->
<!-- block M06-P003-question; LO3; Y1 -->
## Worked example 2 — From rotation to translation

A Scotch yoke has crank radius 30 mm, θ=60° and ω=+4 rad/s. Calculate X, signed velocity, signed acceleration and stroke.
![Given yoke radius at reference pose](../assets/p003-yoke.svg)
<!-- block M06-P003-solution-step-1 -->
**Apply the slot constraint.** The pin's horizontal coordinate equals the yoke displacement, r cos θ. Convert r=.030 m.
<!-- block M06-P003-solution-step-2 -->
X=.030 cos60°=.015 m. Velocity=−.030×4 sin60°=−.103923048 m/s. Acceleration=−.030×4² cos60°=−.24 m/s². Stroke=2(.030)=.060 m.
<!-- block M06-P003-solution-step-3 -->
**Check.** X=15 mm, stroke=60 mm, velocity is leftwards and acceleration also leftwards. Speed is less than its peak .12 m/s; the yoke is not at an extreme.
![Calculated pose at the specified angle](../assets/yoke.svg)

<!-- block M06-P004-question; LO3; Y2 -->
## Practice 2 — A reversed crank

Let r=45 mm, θ=180°, ω=−2 rad/s. Find X, signed velocity, acceleration and stroke.
![Given yoke geometry at reference pose](../assets/p004-yoke.svg)
<!-- block M06-P004-hint-1 -->
First identify the direction of the crank pin's velocity relative to its radius. Which component can the horizontally translating yoke follow?
<!-- block M06-P004-hint-2 -->
Use sin180°=0, cos180°=−1. Acceleration depends on the square of the rate.
<!-- block M06-P004-hint-3 -->
Substitute r=.045 m into X=r cosθ, −rω sinθ and −rω² cosθ.
<!-- block M06-P004-solution -->
X=−.045 m=−45 mm, velocity=0, acceleration=−.045×(−2)²×(−1)=+.18 m/s², stroke=.090 m=90 mm. At this left extreme the positive acceleration points back towards the centre, independent of the sign of the input rate. The stroke is twice the radius, not the radius.

<!-- block M06-P004-check; editorial only -->
<!-- Check X, signed velocity and acceleration, and stroke; correct units and sign rule. Use the existing component tolerances in Assessment; explicit reveal is assisted practice. -->

<!-- block solve-oldham -->
<!-- block M06-P005-question; LO4; O1 -->
## Worked example 3 — Parallel shaft coupling

Two parallel shaft centres are 20 mm apart. θ=45°, ω=+5 rad/s. Find C, the signed relative slot coordinates s,t, output angular velocity, centre-orbit diameter and maximum slot speed.
![Given offset at reference pose, with slot directions labelled](../assets/p005-oldham.svg)
<!-- block M06-P005-solution-step-1 -->
**Resolve the offset.** e=.020 m. With s=e cos45°, t=e sin45°, both are +.014142136 m. They are projections along different rotating axes.
<!-- block M06-P005-solution-step-2 -->
**Locate the centre.** C=s(cos45°,sin45°)=(.010,.010) m. The radius about M=(.010,0) m is .010 m, so diameter=.020 m. The centre is not at distance e from M.
<!-- block M06-P005-solution-step-3 -->
**Determine rates and check.** Output angular velocity=+5 rad/s, same as input and disc body. Maximum slot speed=.020×5=.10 m/s. The centre orbit rate is +10 rad/s and the centre velocity is (−.10,0) m/s at this pose. The latter has magnitude .10 m/s, also radius × orbital rate. The body turns once per shaft revolution; the centre goes around twice.
![Calculated coupling pose](../assets/oldham.svg)

<!-- block M06-P006-question; LO4; O2 -->
## Practice 3 — A coupling driven clockwise

Let e=30 mm, θ=90° and ω=−4 rad/s. Find C, signed s,t and their signed velocities, output angular velocity, orbit diameter and maximum slot speed.
![Given parallel shaft offset and reference slot directions](../assets/p006-oldham.svg)
<!-- block M06-P006-hint-1 -->
Start with s u−t v=B−A. Locate the centre on both slot lines; remember that t is measured from B along v.
<!-- block M06-P006-hint-2 -->
At 90° the input slot is vertical and the output slot points left.
<!-- block M06-P006-hint-3 -->
Use e=.030 m, s=e cosθ, t=e sinθ, and differentiate each with ω=−4.
<!-- block M06-P006-solution -->
s=0, t=+.030 m; C=(0,0) m. Signed sliding velocities are ṡ=−.03(−4)×1=+.12 m/s and ṫ=.03(−4)×0=0. Output angular velocity=−4 rad/s, orbit diameter=30 mm and maximum slot speed=.12 m/s. The centre velocity is (0,+.12) m/s at this pose. C at A is an ordinary instantaneous configuration; the shafts still have a 30 mm separation. The output rotates clockwise, not oppositely to the input.

<!-- block M06-P006-check; editorial only -->
<!-- Check C components, signed s,t and their signed rates, output angular rate, orbit diameter and maximum slot speed. Centre velocity explanatory only. Use the existing component tolerances in Assessment; explicit reveal is assisted practice. -->

# Assessment
<!-- block assessment-transfer -->
Answer each question before asking for a hint or opening its experiment. You can retry without penalty. If you use a hint or see the solution before obtaining a correct answer, treat that attempt as guided practice rather than independent work. Use explicit units and correct signed directions. The accepted rounding differences are ±0.1 mm, ±0.002 m/s, ±0.02 m/s², ±0.1°, ±0.02 rad/s, ±0.02 s and ±0.01 for ratios. For nonzero quantities the sign must be correct; zero is acceptable only for a true zero within scientific roundoff. All required fields and reasoning must be correct.

<!-- block M06-P007-question; LO1 -->
## Question 1 — Choose the ground

![Unclassified four-member closed-chain incidence sketch](../assets/p007-chain.svg)

A chain has a crossed guide, two sliding blocks and a rigid pin-to-pin member. Using link numbers 1–4 as in the sketch, identify the ground for each required motion. For the yoke, use the link-number convention introduced in Concepts and give the other equivalent choice separately. Classify each pair as turning (R) or sliding (P) for all three arrangements.

| Required motion | Fixed link | 12 | 23 | 34 | 41 |
|---|---|---|---|---|---|
| Trace an ellipse | | | | | |
| Reciprocate a yoke | | | | | |
| Transmit rotation between parallel offset shafts | | | | | |

Why does fixing the other slider give the same type of mechanism?

A. The two slider members are interchangeable when the perpendicular guide directions are exchanged.  
B. The original bar ceases to be a link.  
C. The sliding joints become turning joints.
<!-- block M06-P007-hint-1 -->
To maintain the separation between two fixed shaft bearings, which member must remain stationary?
<!-- block M06-P007-answer -->
Ground 1 gives the trammel; ground 2 gives the canonical yoke, and ground 3 gives the coupling. P12/P41 and R23/R34 remain unchanged in every inversion. Choice A is correct: ground 4 is equivalent to ground 2 by exchanging the sliders and their perpendicular guide directions. If you chose a moving pin as ground, compare the rigid member's motion over a complete cycle rather than one pose.
<!-- block M06-P007-check; editorial only -->
<!-- Correct reasoning selection: A; other required fields and acceptance rules unchanged. -->
<!-- Require all ground choices, all four pair types and equivalence reasoning; exact structured selections, no numeric grading. -->

<!-- block M06-P008-question; LO2; T3 -->
## Question 2 — Design the path and interpret the rate

A trammel has BP=a=80 mm, AP=b=30 mm, phase θ=30° and phase rate ω=+1 rad/s. Determine P, full horizontal and vertical locus dimensions and the signed bar angular velocity. Predict the path if b becomes zero with a unchanged; if a becomes zero with b unchanged; and if both distances become 30 mm.
![Given lengths at the reference pose](../assets/p008-trammel.svg)
<!-- block M06-P008-hint-1 -->
BP controls the x coordinate. The bar direction is not the phase.
<!-- block M06-P008-answer -->
x=.080√3/2=.0692820323 m, y=.030×.5=.015 m. Thus P=(69.282,15) mm; width=160 mm, height=60 mm and bar angular velocity=−1 rad/s. b=0 gives a horizontal segment, a=0 a vertical segment and a=b=30 mm a circle of radius 30 mm. Do not divide by the zero dimension. If the rate sign is wrong, track the arrow A→B rather than P's motion.
<!-- block M06-P008-check; editorial only -->
<!-- Require P components, width, height, signed bar rate and all three classifications, using stated component tolerances. Circle radius is explanatory unless requested. -->

<!-- block M06-P009-question; LO3; Y3 -->
## Question 3 — Yoke motion at a specified angle

A Scotch yoke has r=25 mm, θ=90°, ω=−6 rad/s. Find X, signed velocity, acceleration and stroke. Explain the velocity sign and compare its magnitude at this pose with either end of travel, keeping the crank rate unchanged. Select the explanation that matches your calculation: (A) the yoke has the same speed as at either travel end; (B) the yoke has its maximum speed here and stops momentarily at the travel ends; (C) the yoke cannot move while the crank turns clockwise.
![Given yoke dimensions at the reference pose](../assets/p009-yoke.svg)
<!-- block M06-P009-hint-1 -->
Differentiating the cosine introduces a minus sign; combine it with the negative crank rate.
<!-- block M06-P009-answer -->
X=.025 cos90°=0, velocity=−.025(−6)sin90°=+.15 m/s, acceleration=−.025×36 cos90°=0, stroke=.050 m=50 mm. Choice B is correct. At this mid-stroke the yoke moves right at peak speed .15 m/s; at either extreme its speed is zero despite constant crank speed. Check by projecting the pin velocity onto the translation axis.
<!-- block M06-P009-check; editorial only -->
<!-- Correct reasoning selection: B; other required fields and acceptance rules unchanged. -->
<!-- Require all four numeric quantities, positive signed velocity and correct comparison/explanation. -->

<!-- block M06-P010-question; LO4; O3 -->
## Question 4 — Distinguish rotation from orbit

For e=12 mm, θ=30°, ω=−8 rad/s, calculate output angular rate, C, signed s,t and their signed velocities, and maximum slot speed. How many centre circuits occur in one full shaft revolution, and in which direction? Compare the directed disc mark and centre at the geometric poses 0° and 180° (these are not an increasing-angle time sequence at the negative rate). Choose whether (A) both repeat, (B) only the mark repeats or (C) only the centre repeats.
![Given shaft offset at the reference pose](../assets/p010-oldham.svg)
<!-- block M06-P010-hint-1 -->
Project the offset onto the input slot and multiply the resulting signed distance by the unit direction.
<!-- block M06-P010-answer -->
e=.012 m. Output rate=−8 rad/s. s=.012 cos30°=.0103923048 m; t=.012 sin30°=.006 m. C=(s cos30°,s sin30°)=(.009,.0051961524) m. ṡ=−.012(−8)sin30°=+.048 m/s; ṫ=.012(−8)cos30°=−.0831384388 m/s. Maximum slot speed=.012×8=.096 m/s. The radius is .006 m. The centre makes two clockwise circuits per full clockwise shaft revolution. Choice C is correct: at 0° and 180° the centre is at (12,0) mm but the directed mark reverses. The body makes only one revolution per shaft turn. If you counted one circuit, subtract M and examine the doubled angle.
<!-- block M06-P010-check; editorial only -->
<!-- Correct reasoning selection: C; other required fields and acceptance rules unchanged. -->
<!-- Require all requested values and correct signs, two clockwise circuits and correct comparison of mark and centre. Radius is explanatory unless requested. Apply assistance policy before revealing hint or answer-case link. -->

# Summary
<!-- block summary-formulas; LO1–LO4 -->
The same double-slider chain has four ground choices and three distinct inversion types. The two prismatic and two revolute pairs do not change type. The frame selection determines which motion is useful.

| Inversion | Fixed member | Main geometric equations | Signed time rates |
|---|---|---|---|
| Trammel | 1 | x=a cosθ, y=b sinθ; width 2a, height 2b | vₓ=−aω sinθ, vᵧ=bω cosθ; aₓ=−ω²x, aᵧ=−ω²y; bar rate −ω |
| Yoke | 2 or equivalent 4 | X=r cosθ, h=r sinθ; stroke 2r | Ẋ=−rω sinθ, Ẍ=−rω² cosθ; ḣ=rω cosθ, ḧ=−rω² sinθ |
| Oldham | 3 | s=e cosθ, t=e sinθ; C=(e/2)(1+cos2θ,sin2θ) | ṡ=−eω sinθ, ṫ=eω cosθ; body rate ω; orbit rate 2ω when e>0 |

For positive a and b the trammel gives an ellipse or circle; exactly one zero distance gives a straight segment. The yoke stops momentarily at the ends for nonzero crank rate, while acceleration points back towards the centre. The Oldham disc centre describes a circle of diameter e, not radius e; its body angle and centre phase are different quantities. The yoke's maximum speed and acceleration magnitude are r|ω| and rω². In the coupling each slot's maximum relative sliding speed and the centre speed are e|ω|; the centre acceleration magnitude is 2eω². The full marked configuration takes 2π/|ω| seconds to repeat when ω≠0; the coupling centre alone repeats in π/|ω| seconds if e>0. At zero offset the centre is fixed and its orbital phase is not defined; at zero rate temporal periods and the measured shaft speed ratio are undefined. Geometric extents remain defined. Negative rate reverses actual progression and signed velocities but not acceleration at the same phase.

**Glossary.** Inversion: fixing a member of a chain. Locus: path traced by a point. Semi-axis: half the corresponding ellipse width or height. Stroke: distance between opposite travel limits. Relative sliding: motion measured along one member's slot relative to another. Orbital phase: angle of the vector from the orbit centre to the moving centre. Body angle: orientation of a directed mark fixed on the body.

**Transfer.** Which inversion would you choose for a drawing tool, a reciprocating stage, or a parallel-offset shaft drive? Give one reason based on the constraints, not merely the mechanism's name. When studying special linkages next, ask whether a point follows an exact or approximate straight path and which member establishes the reference frame. These ideal motions are not predictions of loads, wear or safe machine operating limits.
