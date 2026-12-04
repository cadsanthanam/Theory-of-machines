<!-- Editorial metadata (not part of the lesson): M02 | provisional editorial draft | 0.5.0-editorial-draft | H05 baseline 990e1d6c77bb13fad9a23e84ea3e15548ebe7bbe | sole normative contract ../SSOT.md §1–4 | no formal T1/Phase B acceptance. Stable block headings below identify extraction boundaries; IDs, answer keys and review metadata are not learner navigation labels. Questions and hints are separate from solutions; the answer appendix is reveal-only, never initially rendered or linked directly. Figures ending -solution.svg are reveal/teaching-only, not protected givens. -->

# Mobility and mechanisms

## Introduction
<!-- block: intro/application -->
A packaging machine has to pick up a carton, move it to a second station and return for the next carton. The designer can connect a transfer arm to a motor through a linkage. But adding a guide or a second joint changes the restrictions on the parts. Before choosing motors, ask: **how many independent coordinates are needed to describe the linkage?** Does another guide necessarily stop motion?

![A linkage with fixed supports on a hatched base and marked pin locations.](../assets/m02-f01.svg)

Imagine moving each coloured part while keeping the hatched base fixed. A pin permits a change of angle between the connected parts; a sliding guide permits motion along its axis. If two pieces are bolted rigidly together, treat them as one part. The fixed supports may appear separated on a drawing, yet they belong to a single frame if rigidly connected.

This lesson uses ideal rigid links moving in a plane. It does not calculate forces, speeds, collisions or actual motor control. It teaches a first step in mechanism analysis: identify the bodies and constraints before studying their lengths and motion.

**Before you begin:** Recall the meaning of a rigid body, a turning pair and a sliding pair from *Links, joints and constrained motion*. The refresher below is sufficient to follow the explanations. Allow about 50 minutes for the core lesson; the advanced proofs and reserve questions are optional.

By the end, you should be able to:
- Identify the fixed frame, separate rigid moving links and physical joint locations in an unfamiliar planar sketch.
- Convert a pin shared by several links into the correct number of binary revolute equivalents.
- Calculate signed nominal planar mobility and explain the assumptions needed to interpret it as local freedom.
- Distinguish redundant restrictions, incompatible restrictions, detached links and singular configurations, and explain why a count alone cannot always establish physical motion.

Try the opening sketch: how many independent coordinates would you expect to specify its configuration, if the links fit and the restrictions are independent? Keep your prediction until the first investigation.

## Concepts
<!-- block: concepts/bodies -->
### 1. Start with the bodies, not the lines
A rigid body is an idealization: distances between its material points do not change as the body moves. A connecting rod, its rigidly attached fasteners and a permanently fixed extension are therefore one link. A pin between two independently moving links is a connection, not automatically a third link. A slider attached rigidly to its piston rod is one moving body. A frame can contain a number of bearing supports and guide rails, all fixed relative to each other; count that entire group once.

![A rigid plate with a horizontal coordinate, a vertical coordinate and an orientation angle.](../assets/m02-d00.svg)

Place a free plate on a flat table. You can describe its position by the horizontal and vertical coordinates, x and y, of a chosen point, and its orientation θ. In physical calculations x and y are measured in metres, θ in radians; positive rotation is counterclockwise when viewed from the positive z axis. A free planar rigid body has three independent coordinates. If you fix it to the table, all three are prescribed, leaving no free coordinate.

A **kinematic chain** is a connected assembly of links and pairs. An articulated robot arm is an open chain; a linkage whose end returns to the frame is a closed chain. Both are valid chains. Once a link is fixed and feasible relative motion remains, the assembly can serve as a mechanism for transmitting or transforming motion. A machine also transmits energy to perform useful work; a structure is intended to carry loads without relative motion of its ideal members. Whether a structure is statically determinate is a separate question in force equilibrium.

A link may have one joint location, as at the end of an open chain. A binary link has two incident locations, a ternary link has three, and a quaternary link has four. These terms describe the number of locations on a body, not the number of bodies sharing a single joint.

![A closed chain of separate coloured links on a common hatched frame.](../assets/m02-f02.svg)

When reading a new diagram, follow a rigid outline from joint to joint. A bent or triangular plate can still be one link. Trace through the joint only when moving to a different body. Mark each physical joint once; a crossing of lines does not imply a joint without a joint symbol. Use the hatched support as a clue to the frame. A small unpinned end of a bar is not another joint.

<!-- block: concepts/pairs -->
### 2. What does a joint prevent?
Consider the relative movement of two free planar bodies. It has three possible coordinates. The type of joint determines which relative movements are allowed.

![Turning pair and sliding pair, with the permitted directions of relative movement.](../assets/m02-d03-pairs.svg)

In a **revolute pair (R)**, the centres of the pin on the two bodies must coincide in both x and y. Relative rotation about the pin remains possible. Thus there are two scalar restrictions and one relative freedom.

In a **prismatic pair (P)**, the guide holds the relative orientation and prescribed transverse offset constant. Sliding along the guide remains possible. Again there are two scalar restrictions and one relative freedom. The offset may be zero in a convenient coordinate system; it need not be zero in every reference frame.

Turning and sliding joints are lower pairs in the ideal contact classification, because the mating surfaces have surface contact. Higher pairs, such as smooth cams or disk contacts, have idealized point or line contact. Contact classification and the number of independent restrictions are not identical concepts.

![A disk touching a fixed straight guide, with arrows for slip and spin.](../assets/m02-f06.svg)

For the smooth disk held against a straight guide, the centre cannot move toward or away from the guide in the normal direction while contact is maintained. It can slide along the guide and spin. There is one normal restriction and two relative freedoms. Do not add a rolling-without-slip condition: it would be a different model. For a curved contact, translation and rotation can be coupled through the shape, even though the regular maintained normal condition supplies one scalar restriction. A spring or load may maintain contact in practice; the following count assumes contact is maintained and does not calculate the force.

| Ideal planar pair | Relative freedom | Nominal scalar restrictions |
|---|---:|---:|
| Revolute (R) | 1 | 2 |
| Prismatic (P) | 1 | 2 |
| Maintained smooth contact (H, in this lesson) | 2 | 1 |

### 3. A shared pin is one location, not necessarily one binary pair
![Two rigid members connected by a single pin.](../assets/m02-d02-binary.svg)

Two links on a pin give one binary revolute pair. Now consider a pin that connects three separate links. Each must have its centre at the same point, but counting all possible pairs of links would repeat an equality.

![A physical common pin and a separate equivalent connection diagram with a chosen reference member.](../assets/m02-d02-ternary-solution.svg)

Choose one of the links as a reference. Make the centre of the second link coincide with it, and then make the centre of the third link coincide with it. Each coincidence is two scalar equations, one for x and one for y. Once these hold, the centres of the second and third link already coincide. There is no new independent centre equality between them. The common pin is one physical location but gives two binary equivalents.

![A fixed support and moving arms share a pin; the separate reference-member diagram shows the binary equivalents.](../assets/m02-d02-quaternary-solution.svg)

For a common pin joining k distinct planar links, choose one reference member and connect it to every other member. There are k−1 binary equivalents. For two, three and four bodies the equivalent counts are 1, 2 and 3 respectively. A different reference member gives the same count. These equivalent connections are an accounting device, not additional physical pins. Two physically distinct guides joining the same bodies still have two nominal locations; their restrictions may repeat each other.

<!-- block: concepts/count -->
### 4. Derive the planar mobility count
Let n be the total number of rigid links, including the frame. Each of the n−1 moving bodies begins with three planar coordinates. Before imposing joints, the number of available coordinates is 3(n−1).

Let j₁ be the number of equivalent binary one-freedom pairs: every binary revolute or prismatic pair contributes one; a common pin joining k bodies contributes k−1. Let j₂ be the number of maintained smooth binary contacts imposing one regular normal restriction. Then the nominal number of restrictions is

$$C_{nom}=2j_1+j_2.$$

Subtracting the restrictions gives the signed planar Kutzbach count:

$$M_{nom}=3(n-1)-2j_1-j_2.$$

All these quantities are dimensionless counts. This is the general form of the count used here; the one-mobility, one-freedom-pair-only Grübler specialization is obtained by setting Mnom=1 and j₂=0, giving

$$3n-2j_1-4=0.$$

It is not another rule that can prove a linkage fits together.

Use this sequence on paper:

1. Identify and count the frame and every rigid moving body.
2. Mark physical revolute and prismatic locations and expand each common pin.
3. Count the maintained smooth contacts separately.
4. Substitute in the equation, preserve the sign, and state what assumptions are needed to interpret the result.

For the four-link loop, n=4 and four binary pins give j₁=4, j₂=0. Three moving links begin with nine coordinates. Eight nominal restrictions leave Mnom=9−8=1. Under the independent-constraint and feasible-assembly conditions, one independent local configuration coordinate remains. This does not tell us which link is a suitable input or whether any link can make a complete revolution. The next lesson studies actual four-bar geometry.

<!-- block: concepts/limits -->
### 5. When the subtraction is not enough
A count is a useful starting point, not a proof of the existence of motion. First ask whether the bodies are connected to the frame. Then ask whether the joints can be satisfied simultaneously, and whether their restrictions are independent.

**Repeated restrictions.** Imagine a rigid block in two perfectly compatible parallel guides. One ideal guide fixes its transverse offset and orientation. If the second guide repeats both restrictions, it does not remove two more independent freedoms. The subtraction gives a negative nominal number, but the block can still slide.

**Conflicting restrictions.** If one guide requires the same reference coordinate to be zero and the other requires it to be 10 mm, the two conditions cannot be satisfied together. This is not zero mobility; there is no assembly satisfying the assumptions.

**A detached part.** Trace a path from each body through its physical joints to the frame. A separate body, or a pair of bodies joined only to each other, does not form part of the same grounded mechanism. The combined drawing is not a supported single-assembly count. Do not give the detached body an invented connection.

**A singular configuration.** Place two rigid rods between fixed pivots and meet their free ends. If the sum of the rod lengths equals the pivot separation, the rods are straight. A first-order calculation can suggest a vertical velocity at their meeting point, but any nonzero finite sideways movement would require changing a rigid length. The first-order algebraic freedom and finite motion are different.

![Straight triangle with a dashed instantaneous direction, explicitly not finite displacement.](../assets/m02-d04-tangent-solution.svg)

A positive count equals local freedom only for a feasible assembly with independent restrictions at a regular configuration. A zero count is not proof about static determinacy, and a negative count is not negative physical freedom. Neither the number of motors nor the choice of input follows from the subtraction alone.

### Optional advanced explanation: why rank matters
Let q collect the 3(n−1) moving-body coordinates. Smooth bilateral constraints are written F(q)=0. Differentiation gives J(q) q̇=0, where J is the matrix of constraint differentials. At a feasible pose, the nullity

$$d_I=3(n-1)-\operatorname{rank}(J)$$

is the dimension of the linearized velocity space. If rank is constant in an open neighborhood of the pose (or a regular configuration manifold with the same tangent space has independently been established), this is also the local configuration dimension. At a singular pose a nonzero null direction need not be a realizable finite motion. If the counted constraints have full row rank at a feasible pose, Mnom gives that local dimension. In general,

$$d_I-M_{nom}=C_{nom}-\operatorname{rank}(J)\ge 0.$$

The right side counts differential redundancy; it is not a universal finite-mobility correction.

For the compatible-guide case, q=(x,y,θ). The two ideal guides both impose y=0, θ=0. The derivative rows (0,1,0) and (0,0,1) are repeated. Rank is 2, leaving one local finite freedom, x. If one offset becomes 0.01 m instead, the equations y=0 and y=0.01 m have no common solution. The same nominal count cannot distinguish these two situations.

For the triangle examples let A=(0,0), B=(d,0), C=(X,Y), with all positions in metres. Positive angular velocity is counterclockwise. The fixed pivots have zero translational velocity. Equal velocities at C imply
$$-Y\omega_A+Y\omega_B=0,\qquad X\omega_A+(d-X)\omega_B=0.$$
The determinant is −dY (m²). In the full six-rate system, four fixed-pivot rows plus these two rows give rank 6 if Y is nonzero and rank 5 for the specified straight triangles. A nonzero instantaneous direction at the straight pose does not by itself integrate into a motion.

The exact finite test uses the moving lengths a and b:
$$X^2+Y^2=a^2,\qquad (X-d)^2+Y^2=b^2.$$
Subtract to obtain X=(d²+a²−b²)/(2d), then Y²=a²−X². In the regular example d=2 m, a=b=√2 m: X=1 m, Y=±1 m. These are two discrete configurations, each locally immobile. In the straight equal-length example d=2 m, a=b=1 m: X=1 m, Y=0 only. The unequal straight example d=3 m, a=1 m, b=2 m similarly gives X=1 m, Y=0 only. In both straight cases the linearized nullity is one and the finite local freedom is zero. You need not compute matrices to answer the core questions.

## Experiment
<!-- block: experiment/guided -->
The investigations use fixed ideal mechanism sketches rather than a time simulation. Start with the stated arrangement, make a prediction, inspect the result, and record what the comparison teaches you. A wrong prediction is a useful starting point: retain it, revise the observation after checking, and explain the correction. No physical speed, force or measured displacement is involved.

<!-- block: M02-A001 | LO1 | M02-F01,M02-F02 -->
### Investigation 1 — Identify links and joints
Start with the four-link loop. 
![Marked pin locations on a linkage with a common hatched support.](../assets/m02-f01.svg)

Select the fixed frame, each separate moving body and every physical pin. Enter your predicted total link and physical-joint counts. Submit the prediction. Inspect the highlighted frame and marked connections, then correct the observation if necessary and save it. Change to the five-link loop and repeat the same procedure.

![Second loop with marked physical pin locations.](../assets/m02-f02.svg)

Compare the two observations. What changed? Did the fixed frame become more than one body? Choose the explanation that matches your comparison:
- The two fixed supports must be counted separately.
- The frame remains one body; a moving body and a pin have been added.
- Adding a pin alone creates an additional link.

If your counts disagree, follow the outline of each body and mark each actual connection once. Apply the same reasoning to two bearing housings bolted to one machine bed.

<!-- block: M02-A002 | LO2 | M02-F03,M02-F10 -->
### Investigation 2 — Count a shared pin
Start with the shared-pin linkage.
![Linkage with marked pin positions and an arm extending from a joint.](../assets/m02-f03.svg)

Select the common physical pin. Choose one of its connected members as your reference and select the equivalent binary connections to the other members. Predict the equivalent count at that pin and the total j₁ of the linkage. Submit before opening the equivalent-connections view. Compare your choice with the displayed star; another valid reference member is acceptable. Correct your observation if needed and save it.

![Members meeting at a common marked pin on a fixed support.](../assets/m02-f10.svg)

Repeat for the second common-pin arrangement. Explain why all possible pairwise connections at one location should not be counted as separate restrictions. Choose one reason:
- Every pair of members at the pin gives an independent centre equality.
- One common pin always gives exactly one binary equivalent.
- Choose one member and count a binary equivalent for each of the other members.

Think of hinge leaves sharing the same axis: counting the leaves and counting the actual pin locations are different operations.

<!-- block: M02-A003 | LO3 | M02-F04,M02-F06 -->
### Investigation 3 — Count the restrictions
Start with the slider linkage.
![Pin-connected bars and a slider on a rail attached to the fixed frame.](../assets/m02-f04.svg)

Count n, j₁ and j₂ and predict the signed nominal mobility. Submit the prediction, compare it with the ledger, and correct the separate observation. Save the observation. Now choose the disk on a smooth guide and repeat.

![Disk on a straight guide with slip and spin directions.](../assets/m02-f06.svg)

For each case choose the condition under which the count equals actual local mobility: a feasible assembly with independent restrictions, or a count alone regardless of whether the links fit. For the disk also choose whether maintained contact restrains only the normal relative motion or requires rolling without slip. Explain why a slider guide constrains orientation whereas a smooth contact does not impose an independent no-slip condition. If you counted a slider as a smooth contact, look at the guide: can the block rotate independently of it? Save both corrected observations.

A cam and follower with maintained smooth contact uses the same normal-constraint idea. A wheel rolling without slip does not use the same assumptions.

<!-- block: M02-A004 | LO4 | M02-F07,M02-F05,M02-F14,M02-F15 -->
### Investigation 4 — When the count is insufficient
Begin with **Guide arrangement A**. Predict its signed nominal mobility and whether finite movement is possible before submitting.

![Guide arrangement A with stated reference offset and orientation conditions.](../assets/m02-f07.svg)

After submitting, record the nominal count, instantaneous freedom and finite local freedom. Choose whether repeated restrictions must each remove another independent freedom or may repeat a restriction already present. Save the corrected observation.

Switch to **Triangle A** and then **Triangle B**. For each, predict the nominal count and whether the assembly has any finite movement. Only after submitting each prediction, view its explanation, record all three quantities and save the corrected observation.

![Triangle A with its stated fixed pivots and lengths.](../assets/m02-f05.svg)
![Triangle B with its stated fixed pivots and lengths.](../assets/m02-f14.svg)

Compare the two observations. In the straight triangle choose whether a first-order direction at an isolated feasible configuration proves finite movement. Use the optional circle explanation if the distinction is difficult.

Finally inspect **Guide arrangement B**.

![Two required reference offsets and orientations on a common datum.](../assets/m02-f15.svg)

Can the same coordinate satisfy both requirements? Select your prediction before seeing the diagnostic. If the requirements cannot be met, record that conclusion separately; there is no valid assembled result to save. The engineering conclusion should distinguish a repeated compatible restriction from a conflicting one, rather than assuming that every extra guide simply reduces mobility.

<!-- block: experiment/explore -->
### Explore independently
Choose one of the available study arrangements. Inspect the physical joint locations, switch to equivalent connections, and compare valid results side by side where useful. Compare the four-link loop and five-link loop, or the two triangle arrangements with the same topology but different geometry. Try the fixed-frame-only case. Explain why a zero count there does not describe a moving mechanism. A diagnostic arrangement may be examined but does not supply a valid scientific run. The practice and assessment sketches are reserved for independent reasoning until you answer correctly or choose to study their solutions. You may study them at any time, knowing that opening the answer will make subsequent attempts assisted.

Record a prediction, your observation and a one-sentence physical explanation. The goal is not to obtain a particular number of motions, but to justify the count and identify what the count cannot establish.

## Solve
<!-- block: solve/worked -->
### Worked examples
Read the question and sketch first. Then open each worked step in order. Notice how each solution starts from the bodies, passes through the joint inventory, and ends with a conditional physical interpretation. The counts are dimensionless.

<!-- block: M02-P001/question | M02-F01 -->
### Four-link loop

![Hatched member K joins supports A and M. R connects A and C, V connects C and F, D connects F and M. Circles mark pins.](../assets/m02-f01.svg)

Count the links including ground and calculate nominal planar mobility. How many independent local configuration coordinates would this suggest in a regular feasible assembly?

Consider the givens before reading the worked steps.

<!-- block: M02-P002/question | M02-F03 -->
### Shared-pin linkage

![Hatched K connects A and C. R joins A and F, V joins C and F, D extends from F to its unpinned end.](../assets/m02-f03.svg)

Two ground-pivoted bars and a third arm share a pin. Find physical and equivalent joint counts and nominal mobility.

Consider the givens before reading the worked steps.

<!-- block: M02-P003/question | M02-F06 -->
### Disk and guide

![Disk R touches hatched guide K at contact A. Arrows show tangential slide and spin in the maintained-contact idealization.](../assets/m02-f06.svg)

A disk is held in smooth contact with a straight guide. Find nominal mobility if sliding is permitted.

Consider the givens before reading the worked steps.

<!-- block: M02-P004/question | M02-F07 -->
### Double guide

![A rigid block R has two distinct prismatic guide stations A and C attached to hatched frame K. Both require the same reference offset and orientation.](../assets/m02-f07.svg)

A block has two perfectly compatible parallel prismatic guides attached to the same frame. Compare the count with actual freedom.

Consider the givens before reading the worked steps.

<!-- block: solve/practice -->
### Practice problems
Work these without the solution. Use a hint when needed, correct your answer and try again. Opening the arrangement in the experiment may expose the answer; choose to reveal only when you are ready.

<!-- block: M02-P005/question | M02-F21 -->
### Open chain

![Hatched K meets R at pin A. R houses a sliding member V at guide C; V meets D at F; D meets T at M.](../assets/m02-f21.svg)

Inspect the open-chain sketch. Find n, physical joint count, j1, j2 and nominal mobility. When would this count equal local mobility?

Enter exact whole-number counts where requested; preserve a minus sign where appropriate. No length measurement from the sketch is needed.

Choose the explanation that fits your result.
- The assembly is feasible and the counted restrictions are independent at the configuration.
- The nominal count establishes physical mobility even if the links cannot be assembled.

<!-- block: M02-P006/question | M02-F22 -->
### Common-pin linkage

![Hatched K, R, V and D meet at A. D meets T at C.](../assets/m02-f22.svg)

Inspect the common-pin linkage. Find physical joint count, binary-equivalent count at the shared pin, total j1 and nominal mobility. Choose the correct common-pin rule.

Enter exact whole-number counts where requested; preserve a minus sign where appropriate. No length measurement from the sketch is needed.

Choose the explanation that fits your result.
- Count every possible pair of members as an independent pair.
- Choose one reference member and count a binary equivalent for each other member.
- One physical pin always counts as one binary pair.

<!-- block: M02-P007/question | M02-F16 -->
### Arm and disk

![Hatched K supports arm R at pin A. R reaches the centre of disk V at pin C; disk V meets the guide at contact F.](../assets/m02-f16.svg)

A pivoted arm carries a disk on a pin; the disk stays in smooth contact with a guide on the frame. Find n, j1, j2 and nominal mobility. Choose the contact assumption and the condition under which the nominal count equals local mobility.

Enter exact whole-number counts where requested; preserve a minus sign where appropriate. No length measurement from the sketch is needed.

Choose the contact assumption.
- The contact requires rolling without slip.
- Maintained contact restrains normal relative motion only; no no-slip condition is imposed.

When does the count equal local mobility?
- The assembly is feasible and the counted restrictions are independent at the configuration.
- The nominal count establishes physical mobility even if the links cannot be assembled.

<!-- block: M02-P008/question | M02-F23 -->
### Two rods

![Fixed pivots A=(0,0), B=(3,0), meeting pin C=(1,0) metres. Moving bars have lengths 1 and 2 metres.](../assets/m02-f23.svg)

Rigid bars of lengths 1 m and 2 m join fixed pivots 3 m apart and meet at C. Find nominal mobility. A first-order velocity calculation permits a direction at C. How many finite local freedoms exist, and why?

Enter exact whole-number counts where requested; preserve a minus sign where appropriate. No length measurement from the sketch is needed.

Choose the explanation that fits your result.
- A first-order direction at an isolated feasible configuration does not establish finite movement.
- A nonzero first-order direction always proves finite movement.

## Assessment
<!-- block: assessment/questions -->
Answer one question at a time. Select bodies or joint locations in the sketch or its equivalent text list. Enter exact integer values and choose the relevant reason for each question. All requested parts must be correct. A hint helps with the method but does not show the answer. You may retry without penalty. If you reveal a solution before answering correctly, your subsequent work on that question is assisted. Use a different, previously unseen reserve question to demonstrate independent understanding. This is a self-study check, not a secure examination.

<!-- block: M02-P009/question | M02-F08 -->
### Linkage question

![Hatched K meets R at A; R meets V at C; V has an unpinned end.](../assets/m02-f08.svg)

Inspect the linkage sketch. Select the fixed frame and every physical joint. Count the bodies and physical joints, and decide whether a kinematic chain must contain a closed loop.

Enter exact whole-number counts where requested; preserve a minus sign where appropriate. No length measurement from the sketch is needed.

Choose the explanation that fits your result.
- A chain must return to the fixed frame.
- A kinematic chain may be open or closed.

<!-- block: M02-P010/question | M02-F09 -->
### Linkage question

![Hatched K joins A and S; R joins A and C; V joins C and F; D joins C and M; T joins F and P; rigid plate H joins M, P and S.](../assets/m02-f09.svg)

From the sketch, find n, physical joint count, j1 and nominal mobility. Select the common pin, state its binary-equivalent count, and choose the rule.

Enter exact whole-number counts where requested; preserve a minus sign where appropriate. No length measurement from the sketch is needed.

Choose the explanation that fits your result.
- Count every possible pair of members as an independent pair.
- Choose one reference member and count a binary equivalent for each other member.
- One physical pin always counts as one binary pair.

<!-- block: M02-P011/question | M02-F13 -->
### Cam and follower

![Hatched K supports cam R at pin A and follower V in horizontal guide C. Cam and follower meet at contact F; smooth contact is maintained.](../assets/m02-f13.svg)

A pivoted cam and a translating follower remain in smooth contact. List n, j1, j2 and calculate nominal mobility. Choose the contact assumption and the condition under which the nominal count equals local mobility.

Enter exact whole-number counts where requested; preserve a minus sign where appropriate. No length measurement from the sketch is needed.

Choose the contact assumption.
- The contact requires rolling without slip.
- Maintained contact restrains normal relative motion only; no no-slip condition is imposed.

When does the count equal local mobility?
- The assembly is feasible and the counted restrictions are independent at the configuration.
- The nominal count establishes physical mobility even if the links cannot be assembled.

<!-- block: M02-P012/question | M02-F12 -->
### Assembly question

![Hatched K and R meet at A. V is drawn elsewhere without a marked joint.](../assets/m02-f12.svg)

Trace the connections in the sketch. Select the bodies reachable from the fixed frame and decide whether the whole drawing is one grounded mechanism. For three different hypothetical assemblies: (a) an added restriction repeats a previous one and the nominal count is negative — must motion cease? (b) two conditions require one position coordinate to equal 2 mm and 5 mm at once — does an assembly exist? (c) a velocity equation permits a direction at an isolated feasible pose — must finite motion exist?

Enter exact whole-number counts where requested; preserve a minus sign where appropriate. No length measurement from the sketch is needed.

Does the whole drawing form one grounded mechanism?
- A joint between detached bodies makes them part of the grounded mechanism.
- Every member of the supported grounded assembly must have a path through joints to the frame.

What follows from repeated restrictions?
- Repeated restrictions need not remove another independent freedom.
- Every additional physical restriction necessarily removes another independent freedom.

Can the conflicting offsets be satisfied?
- The count proves assembly, even when two fixed values conflict.
- One coordinate cannot satisfy two different fixed values simultaneously.

Does the instantaneous direction establish finite motion?
- A first-order direction at an isolated feasible configuration does not establish finite movement.
- A nonzero first-order direction always proves finite movement.

<!-- block: assessment/reserve -->
### Reserve questions
Use the corresponding question below when you have studied a primary solution without completing it independently. These are different sketches or reasoning examples addressing the same objectives.

<!-- block: M02-P013/question | M02-F17 -->
### Linkage question

![Hatched K meets R at A; R meets V at C; V meets D at F; D has an unpinned end.](../assets/m02-f17.svg)

Inspect this different linkage sketch. Select the fixed frame and every physical joint. Count the bodies and physical joints. Does a chain need to form a loop?

Enter exact whole-number counts where requested; preserve a minus sign where appropriate. No length measurement from the sketch is needed.

Choose the explanation that fits your result.
- A chain must return to the fixed frame.
- A kinematic chain may be open or closed.

<!-- block: M02-P014/question | M02-F18 -->
### Linkage question

![Hatched K, R and V meet at A. V meets D at C.](../assets/m02-f18.svg)

Inspect the shared-pin linkage sketch. Count physical joints, j1 and nominal mobility. Select the common pin, state its binary-equivalent count, and choose the correct rule.

Enter exact whole-number counts where requested; preserve a minus sign where appropriate. No length measurement from the sketch is needed.

Choose the explanation that fits your result.
- Count every possible pair of members as an independent pair.
- Choose one reference member and count a binary equivalent for each other member.
- One physical pin always counts as one binary pair.

<!-- block: M02-P015/question | M02-F19 -->
### Guided blocks

![R and V slide on horizontal guides A and C on hatched K. Their opposed vertical faces meet at contact F. The contact normal is horizontal.](../assets/m02-f19.svg)

Inspect the guided-block sketch. The facing surfaces remain in smooth contact. Count n, j1, j2 and nominal mobility. Choose the contact assumption and the condition under which the count equals local mobility.

Enter exact whole-number counts where requested; preserve a minus sign where appropriate. No length measurement from the sketch is needed.

Choose the contact assumption.
- The contact requires rolling without slip.
- Maintained contact restrains normal relative motion only; no no-slip condition is imposed.

When does the count equal local mobility?
- The assembly is feasible and the counted restrictions are independent at the configuration.
- The nominal count establishes physical mobility even if the links cannot be assembled.

<!-- block: M02-P016/question | M02-F20 -->
### Assembly question

![Hatched K and R share pin A. V meets D at pin C elsewhere in the drawing.](../assets/m02-f20.svg)

Trace the connections in this different sketch. Select the bodies reachable from the fixed frame and decide whether the whole drawing is one grounded mechanism. In three other hypothetical cases: (a) two ideal guide restrictions repeat exactly — must both remove additional independent freedoms? (b) one coordinate is required to be both 1 mm and −1 mm — does a mobility count establish feasibility? (c) an isolated configuration has nonzero instantaneous nullity — is continuous motion established?

Enter exact whole-number counts where requested; preserve a minus sign where appropriate. No length measurement from the sketch is needed.

Does the whole drawing form one grounded mechanism?
- A joint between detached bodies makes them part of the grounded mechanism.
- Every member of the supported grounded assembly must have a path through joints to the frame.

What follows from repeated restrictions?
- Repeated restrictions need not remove another independent freedom.
- Every additional physical restriction necessarily removes another independent freedom.

Can the conflicting offsets be satisfied?
- The count proves assembly, even when two fixed values conflict.
- One coordinate cannot satisfy two different fixed values simultaneously.

Does the instantaneous direction establish finite motion?
- A first-order direction at an isolated feasible configuration does not establish finite movement.
- A nonzero first-order direction always proves finite movement.

## Summary
<!-- block: summary/reference -->
Use a simple counting routine whenever you meet a new planar linkage. Start with the frame and trace each rigid body. Mark physical joints before expanding shared pins. Keep one-freedom pairs separate from maintained smooth contacts. Calculate the signed count, then explain the conditions needed to interpret it.

| Quantity or rule | Meaning |
|---|---|
| 3(n−1) | Available planar coordinates after fixing one of n links |
| j₁ | Equivalent one-freedom pairs: revolute and prismatic |
| j₂ | Maintained smooth contacts imposing one regular normal restriction each |
| k−1 | Binary revolute equivalents for one pin joining k distinct links |
| Cnom=2j₁+j₂ | Nominal scalar constraints |
| Mnom=3(n−1)−2j₁−j₂ | Signed nominal planar mobility |
| 3n−2j₁−4=0 | Special case: one nominal freedom, j₂=0 |

If a member has no path to the frame, the combined sketch is not a single grounded assembly. If restrictions conflict, there is no feasible configuration. If they repeat, the actual freedom may exceed the nominal count. At a singular pose the linearized freedom may not extend to finite motion. Do not equate nominal zero with static determinacy, negative nominal count with negative physical freedom, or nominal one with a particular motor or full rotation.

The next topic, *Four-bar chain and inversions*, examines how the actual lengths and choice of fixed link determine the possible motion of a four-bar. Check the course catalogue for availability. You should now be able to approach an unfamiliar sketch by asking: what are the bodies, where are the connections, and what do those connections really restrain?

<!-- REVEAL-ONLY APPENDIX: not a seventh navigation section. Each worked/practice/assessment solution is a separate block, shown only on explicit reveal or correct check as specified. Method hints and corrective feedback blocks are independently available without result values. Guided observations below are after-prediction only. -->
## Reveal material
<!-- block: M02-P001/hint-1 -->
Find the rigid frame first.

<!-- block: M02-P001/hint-2 -->
Count the binary turning locations, then subtract their restrictions.

<!-- block: M02-P001/feedback -->
Start with the frame, then mark one physical pin at a time.

<!-- block: M02-P001/solution -->
**Solution — Four-link loop**

1. The hatched base K is one link and the three moving bars are separate links: n=4. The four circles mark separate binary pins, so j₁=4 and j₂=0.

2. Start with 3(4−1)=9 coordinates. The four pins impose 2×4=8 nominal restrictions.

3. Mnom=9−8=1. The dimensionless result is one independent local configuration coordinate in a regular feasible assembly with independent constraints. It does not prove any particular bar can rotate completely.

<!-- block: M02-P002/hint-1 -->
Separate the physical pin locations from their equivalent pairs.

<!-- block: M02-P002/hint-2 -->
Choose a reference member at the common pin; the other pins each contribute one.

<!-- block: M02-P002/feedback -->
Separate the common physical pin from the equivalent count.

<!-- block: M02-P002/solution -->
**Solution — Shared-pin linkage**

1. K and the three moving arms are separate bodies, n=4. There are two ordinary binary pins and one common pin F; the physical count is 3.

2. The shared pin joins three members, giving 3−1=2 equivalents. Hence j₁=1+1+2=4, j₂=0.

3. Mnom=3(4−1)−2(4)=9−8=1. In a regular assembled triangle with the free arm attached at F, the free arm can pivot while a triangle side need not be a suitable input. The count is conditional.

<!-- block: M02-P003/hint-1 -->
Ask whether the disk may slip along the guide.

<!-- block: M02-P003/hint-2 -->
Count the one normal restriction, not an extra rolling condition.

<!-- block: M02-P003/feedback -->
Ask whether the disk is constrained to roll without slipping.

<!-- block: M02-P003/solution -->
**Solution — Disk and guide**

1. Count the fixed guide and disk as separate bodies, n=2. A maintained smooth contact is not a pin or a prismatic pair, so j₁=0, j₂=1.

2. The disk starts with three coordinates. The maintained contact removes one nominal normal coordinate.

3. Mnom=3(2−1)−1=2. The disk can translate along the straight guide and rotate about its centre; no rolling-without-slip condition was imposed.

<!-- block: M02-P004/hint-1 -->
Write the conditions imposed by each guide.

<!-- block: M02-P004/hint-2 -->
If two conditions are identical, count their independent content, not just the number of equations.

<!-- block: M02-P004/feedback -->
Write both sets of guide conditions and look for repeated equations.

<!-- block: M02-P004/solution -->
**Solution — Double guide**

1. The block and the frame give n=2. Both physical guides are prismatic; j₁=2, j₂=0.

2. The formal count is Mnom=3(2−1)−2(2)=−1. Each guide prescribes the same transverse coordinate and orientation, y=0 and θ=0.

3. Only two independent restrictions remain. x is free, giving one actual finite local freedom. The negative nominal number is not negative physical motion.

<!-- block: M02-P005/hint-1 -->
Start with the fixed frame and trace the chain.

<!-- block: M02-P005/hint-2 -->
Count each turning or sliding connection once, then subtract nominal restrictions from three coordinates per moving link.

<!-- block: M02-P005/feedback -->
Trace each rigid outline, including the fixed frame; classify the slider before counting restrictions.

<!-- block: M02-P005/solution -->
**Solution — Open chain**

1. The fixed frame and the moving bodies in the sketch give n=5. Mark four physical locations: three R and one P.

2. Each is a binary one-freedom pair. Thus j₁=4, j₂=0 and the initial coordinate count is 3(5−1)=12.

3. Mnom=12−8=4. Four nominal freedoms are consistent with an open chain of four moving bodies. This equals local mobility only for a feasible assembly with independent restrictions.

<!-- block: M02-P006/hint-1 -->
Look at the common pin.

<!-- block: M02-P006/hint-2 -->
Choose a reference member; connect each other member to it once and count the distal pin separately.

<!-- block: M02-P006/feedback -->
Identify the shared location, choose a reference member and count the other connections separately.

<!-- block: M02-P006/solution -->
**Solution — Common-pin linkage**

1. There are five bodies including ground and two distinct physical pin locations. At the common pin four members share the centre.

2. The shared pin contributes 4−1=3 binary equivalents; the distal pin contributes one. Hence j₁=4 and j₂=0.

3. Mnom=3(5−1)−2(4)=4. The count uses one reference member with one connection to each other member, not all pair combinations.

<!-- block: M02-P007/hint-1 -->
Count the disk separately from the arm.

<!-- block: M02-P007/hint-2 -->
Ask what the maintained contact, pin and guide prevent. Use the count before drawing a conclusion about motion.

<!-- block: M02-P007/feedback -->
The disk is a separate rigid body. Distinguish its pin from the contact at the guide.

<!-- block: M02-P007/solution -->
**Solution — Arm and disk**

1. Identify the fixed frame, arm and disk: n=3. The frame-arm and arm-disk pins give j₁=2. The maintained disk-guide contact gives j₂=1.

2. Available coordinates=3(3−1)=6; nominal restrictions=2(2)+1=5.

3. Mnom=6−5=1. Contact is maintained normal-only, not rolling without slip. For a feasible configuration with independent constraints this equals local mobility; the unscaled sketch does not prove regularity at every possible pose.

<!-- block: M02-P008/hint-1 -->
Draw a circle about each fixed pivot with radius equal to its bar length.

<!-- block: M02-P008/hint-2 -->
Compare the sum of the radii with the pivot spacing. Can their common point move to another position?

<!-- block: M02-P008/feedback -->
Use the fixed pivots as circle centres; distinguish first-order direction from finite displacement.

<!-- block: M02-P008/solution -->
**Solution — Two rods**

1. The two bars and fixed frame give n=3, with three binary pins: j₁=3, j₂=0. Mnom=3(3−1)−2(3)=0.

2. The meeting point C=(X,Y) must be 1 m from A=(0,0) and 2 m from B=(3,0). Using metre-valued coordinates, X²+Y²=1 and (X−3)²+Y²=4. Subtract to get −6X+9=3, hence X=1 and Y=0.

3. The two circles touch externally at a single point. Finite local freedom is 0. A linearized direction is not a finite displacement. The optional rank proof gives instantaneous nullity 1, but no rank calculation is required.

![Exact circle-intersection explanation of the two rods.](../assets/m02-d04-circle-solution.svg)

<!-- block: M02-P009/hint-1 -->
Trace each connection from the fixed support.

<!-- block: M02-P009/hint-2 -->
Count marked joint locations; must the last link return to the frame?

<!-- block: M02-P009/feedback -->
Trace the actual connections and include the fixed support once. Do not add a joint at an unpinned end.

<!-- block: M02-P009/solution -->
**Solution — Linkage question**

1. Select K, the hatched frame, and pins A and C. There are three bodies and two physical joint locations.

2. The unpinned end is allowed: an open chain is a kinematic chain. A joint is a physical connection, not simply the end of a drawn bar.

3. Answer: n=3, physical joints=2; ground K, pins A and C; a chain may be open or closed.

<!-- block: M02-P010/hint-1 -->
Find a pin with more than two members.

<!-- block: M02-P010/hint-2 -->
Choose a reference member and count the connections to others, then the other pins.

<!-- block: M02-P010/feedback -->
Count physical locations before expanding the shared pin. Check for repeated centre equalities.

<!-- block: M02-P010/solution -->
**Solution — Linkage question**

1. The fixed frame and five moving bodies give n=6. Six circles mark the physical pin locations. At C, three distinct bodies share the same pin.

2. The shared pin contributes two binary equivalents, and the five other pins each contribute one. j₁=2+5=7, j₂=0.

3. Mnom=3(6−1)−2(7)=15−14=1. The common pin is C. A chosen reference member gives one equivalent connection to every other member; the count alone does not establish geometry.

<!-- block: M02-P011/hint-1 -->
Separate turning, sliding and smooth-contact restrictions.

<!-- block: M02-P011/hint-2 -->
Recall the assumptions needed to interpret a count as local mobility.

<!-- block: M02-P011/feedback -->
Distinguish the follower guide from the smooth contact; then review the conditions required by the count.

<!-- block: M02-P011/solution -->
**Solution — Cam and follower**

1. Count the frame, pivoted cam and translating follower: n=3. The pivot and slider are one-freedom pairs, j₁=2; the maintained contact gives j₂=1.

2. Available coordinates=6, nominal restrictions=2(2)+1=5. Mnom=6−5=1.

3. Only normal relative motion is restricted by maintained smooth contact. The count equals local mobility when the assembly exists and restrictions are independent; no cam profile or force calculation is implied.

<!-- block: M02-P012/hint-1 -->
Trace a route through joints from the frame.

<!-- block: M02-P012/hint-2 -->
For each separate example ask whether the restrictions can be satisfied, whether they repeat and whether a velocity direction establishes finite displacement.

<!-- block: M02-P012/feedback -->
Follow joint paths from the frame. Test feasibility, repetition and finite motion as separate questions.

<!-- block: M02-P012/solution -->
**Solution — Assembly question**

1. Starting at K, pin A leads to R. V has no marked joint to the frame or R. Select K and R; the whole sketch cannot be counted as one supported grounded assembly.

2. Repeated restrictions may leave a freedom, so a negative nominal count does not prove that motion ceases. Requiring 2 mm and 5 mm for the same coordinate gives a 3 mm discrepancy and no solution.

3. A first-order direction at an isolated feasible pose cannot establish finite motion. The four reasons concern grounded connectivity, redundant restrictions, incompatible positions and singular finite immobility, separately. No nominal mobility value is reported for the combined detached assembly.

<!-- block: M02-P013/hint-1 -->
Trace each connection from the fixed support.

<!-- block: M02-P013/hint-2 -->
Count marked joint locations; must the last link return to the frame?

<!-- block: M02-P013/feedback -->
Trace each connection from the fixed support. A free end is not a closing joint.

<!-- block: M02-P013/solution -->
**Solution — Linkage question**

1. Select K and pins A, C and F. Count the frame plus the moving bars: n=4.

2. The serial chain has three physical joints; no closing connection is required.

3. Answer: ground K, marked pins A,C,F, n=4, physical joints=3; open chains are valid.

<!-- block: M02-P014/hint-1 -->
Find a pin with more than two members.

<!-- block: M02-P014/hint-2 -->
Choose a reference member and count the connections to others, then the other pins.

<!-- block: M02-P014/feedback -->
At the shared pin, include the fixed member when identifying the connected bodies.

<!-- block: M02-P014/solution -->
**Solution — Linkage question**

1. The shared pin is A and the distinct distal pin is C; there are two physical locations.

2. A joins three members and contributes 3−1=2 equivalents; C is binary and contributes one. j₁=3, j₂=0. The frame plus moving bodies gives n=4.

3. Mnom=3(4−1)−2(3)=9−6=3. The shared pin contributes two, not one or three. A reference member supplies one centre equality to each other member.

<!-- block: M02-P015/hint-1 -->
Separate turning, sliding and smooth-contact restrictions.

<!-- block: M02-P015/hint-2 -->
Recall the assumptions needed to interpret a count as local mobility.

<!-- block: M02-P015/feedback -->
Classify the slider guides separately from the maintained contact. The count is conditional.

<!-- block: M02-P015/solution -->
**Solution — Guided blocks**

1. The two blocks and their common frame give n=3. Each block has a prismatic guide, so j₁=2; their maintained smooth contact gives j₂=1.

2. The two guide directions are horizontal and the contact normal is horizontal at the facing surfaces. The contact imposes one nominal normal restriction. Mnom=3(3−1)−2(2)−1=1.

3. Choose the maintained-normal-only condition and feasible independent restrictions. This count alone does not establish motion for arbitrary guide directions.

<!-- block: M02-P016/hint-1 -->
Trace a route through joints from the frame.

<!-- block: M02-P016/hint-2 -->
For each separate example ask whether the restrictions can be satisfied, whether they repeat and whether a velocity direction establishes finite displacement.

<!-- block: M02-P016/feedback -->
An internal joint is not a connection to the frame. Distinguish conflicting and repeated conditions.

<!-- block: M02-P016/solution -->
**Solution — Assembly question**

1. Starting from K, pin A reaches R. The other two bodies V and D meet at C but have no joint path to the frame. Select K and R. The combined drawing is not one grounded mechanism.

2. Two identical guide restrictions need not remove two independent freedoms. Requiring one coordinate to be both +1 mm and −1 mm is incompatible; the difference is 2 mm. A count cannot establish feasibility.

3. A nonzero linearized nullity at an isolated feasible configuration does not establish continuous motion. Treat these four reasons separately; no valid combined assembly mobility is assigned.

<!-- block: M02-A001/observation -->
**Compare your observations.** The first loop has n=4 and four physical pins; the second has n=5 and five. The fixed frame remains one body. Both ground selections are K. Moving selections are R,V,D and R,V,D,T respectively. The marked joint sets are A,C,F,M and A,C,F,M,P. One moving body and one pin were added.

<!-- block: M02-A002/observation -->
**Compare your observations.** In the first linkage the common pin is F and its three members contribute two equivalents; j₁=4. In the second the common pin is A and four members contribute three equivalents; j₁=3. Any chosen member is a valid anchor if exactly one edge connects it to each other member, with no extra edge. The two earlier predictions and corrected observations remain separate.

![Common pin with separate ternary equivalent connections.](../assets/m02-d02-ternary-solution.svg)
![Common pin with separate quaternary equivalent connections.](../assets/m02-d02-quaternary-solution.svg)

<!-- block: M02-A003/observation -->
**Compare your observations.** Slider: n=4, j₁=4, j₂=0, Mnom=1. Disk: n=2, j₁=0, j₂=1, Mnom=2. A prismatic guide fixes relative orientation and normal offset; maintained smooth contact gives a single normal restriction, no no-slip condition. In both, use the count as actual local mobility only if the assembly is feasible and the counted constraints are independent.

<!-- block: M02-A004/F07-observation -->
Guide arrangement A: nominal −1, instantaneous 1, finite local 1. The compatible guide restrictions repeat; x can vary locally.

<!-- block: M02-A004/F05-observation -->
Triangle A: nominal 0, instantaneous 0, finite local 0. The two mirror configurations are discrete; no local continuous freedom exists in either.

<!-- block: M02-A004/F14-observation -->
Triangle B: nominal 0, instantaneous 1, finite local 0. The first-order direction does not extend to finite movement. ![Dashed first-order direction only.](../assets/m02-d04-tangent-solution.svg)

<!-- block: M02-A004/F15-diagnostic -->
No assembly: the specified guides require incompatible offsets. A coordinate cannot be both 0 and 0.01 m. This diagnostic is an explanation, not a valid assembled result.

<!-- block: M02-A004/transfer -->
The same nominal topology can have different constraint dependence or feasibility; the guide comparison shows repeated versus conflicting restrictions, and the triangle comparison shows the distinction between instantaneous and finite freedom.
