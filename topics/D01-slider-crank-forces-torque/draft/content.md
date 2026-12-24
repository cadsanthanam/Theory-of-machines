# D01 — Slider-crank forces and torque: lesson manuscript

Draft revision 0.3 for SSOT revision 0.3, 24 December 2026. Status: draft, written on the owner's instruction of 24 December 2026; no faculty review, no source check. Markers in HTML comments and lines starting with "Meta:" are not learner text.

<!-- block D01-overview kind=overview -->
## Overview
Meta: SSOT 1.3 and 3.1; [Memory] statements: the three-line refresher under "Before you start"; figure D01-FIG2

**Question.** The gas pushes on the piston with the same force all the way along. Why does the shaft get no turn at all at the two ends, and less push when the engine runs fast?

A small single-cylinder engine stands on a test bench. Its crank is 40 mm long and its connecting rod 140 mm. The piston and the parts that move with it have a mass of 0.8 kg. The crank turns at 100 rad/s, and the gas pushes on the piston with a steady 1200 N. A belt from the shaft drives a load.

An engineer wants to know what turning push the shaft really gets. It is not simply the gas force.

Here is the one idea of this topic. The crank does not feel the gas force. It feels what is left after the piston has been speeded up or slowed down. And only the part of that force which acts across the crank turns the shaft.

**Your guess.** The crank and the rod lie in one straight line, at the end of the stroke farthest from the shaft. The gas pushes with 1200 N. How much torque does the shaft get? (a) The gas force times the crank length. (b) About half of that. (c) None at all. — **Note.** Write your guess down. Concepts C5 and C6 will show you why the answer is (c).

**Figure D01-FIG2: The engine and the forces on its parts.** Draw: the engine side view to scale (shaft centre O at the left, crank OA, rod AB, piston B on a horizontal line of stroke through O, cylinder walls above and below the piston). Arrows, each with the name of the body it pushes on: "gas on piston" along the stroke toward O; "rod on piston" along BA; "wall on piston" at right angles to the stroke; "rod on crank pin" along AB at A. Label: O, A, B, r, l, crank angle θ measured counter-clockwise from the stroke line, rod slant φ. Line styles differ (solid, dashed, dotted), so colour is not needed. **Text alternative:** A crank turns about the shaft centre on the left. A rod joins the crank pin to a piston that slides along a straight line to the right. The gas pushes the piston toward the shaft. The rod pushes back on the piston along its own length, and the cylinder wall pushes the piston sideways. At the other end the rod pushes on the crank pin.

**Before you start.**
- M04 Slider-crank positions: where the piston is for a given crank angle, and the rod slant.
- K02 Piston velocity: how fast the piston moves for a given crank speed.
- K06 Piston acceleration: how fast that speed changes, exact and short forms.
- A free-body diagram shows every force on one body. Newton's second law: the forces on a body add up to its mass times its acceleration. A force turns a body about a point by the force times its distance from the point, measured at right angles.
<!-- /block -->

<!-- block D01-scope kind=scope -->
## Scope
Meta: SSOT 1.2 Excluded, 2.1

This topic follows one in-line engine: the line of stroke passes through the shaft centre. The crank turns at a steady speed, counter-clockwise. The connecting rod has no mass of its own; all the moving mass is put at the piston pin. The pins and the guide have no friction. The gas load is given: the same at every angle, or found from a pressure at the angle asked. Left out: the rod's own mass and spin (a later topic), friction, a crank that speeds up or slows down, an offset line of stroke, a gas pressure that changes along the stroke, energy and flywheels (D02, D03), and the shaking of the engine frame (D09). Draft content; faculty review pending.
<!-- /block -->

<!-- block D01-symbols kind=symbols -->
## Symbols
Meta: SSOT 2.1 Convention D-xy-ccw-v1, 2.5

| Symbol | Meaning | Unit |
|---|---|---|
| r | Crank radius: shaft centre to crank pin | m (shown in mm) |
| l | Rod length, pin to pin | m (shown in mm) |
| n | Rod-to-crank ratio, l / r | none |
| θ | Crank angle, counter-clockwise from the line of stroke; 0° the extended stop, 180° the folded stop | degree |
| φ | Rod slant below the line of stroke; sin φ = (r / l) sin θ | degree |
| ω | Steady crank speed, counter-clockwise | rad/s (rev/min beside it) |
| x, v, a | Piston position, velocity and acceleration, positive away from the shaft | m, m/s, m/s² |
| m_R | Reciprocating mass: piston, rings, pin and the share of the rod counted with them | kg |
| F_L | Gas load on the piston, positive toward the shaft | N |
| W | Weight along the stroke, positive toward the shaft (upright engines) | N |
| F_I | Inertia force, F_I = −m_R a, positive away from the shaft | N |
| F_P | Piston effort, the force the piston passes to the rod along the stroke, positive toward the shaft | N |
| F_Q | Rod force, positive when the rod is pushed (compression) | N |
| F_N | Side thrust: force of the cylinder wall on the piston, at right angles to the stroke | N |
| F_T | Crank-pin effort: the part of the rod's push across the crank, counter-clockwise positive | N |
| F_R | Radial force: the part of the rod's push along the crank, positive toward the shaft | N |
| T | Crank torque, counter-clockwise positive | N·m |
| ω_rev | Reversal speed: the crank speed at which the piston effort is zero at a given angle | rad/s |
<!-- /block -->

<!-- block D01-C1 kind=concept -->
### C1. The forces on the piston along the stroke
Meta: SSOT 3.2 C1; [Memory] statements: the piston equation F_P = F_L + W − F_I (2.4.4); figure D01-FIG1

**In one line.** Along the stroke the piston feels the gas load, its weight (in an upright engine) and its inertia; what is left over is the piston effort.

The gas pushes the piston toward the shaft. In an upright engine the weight also acts along the stroke. In a horizontal engine it does not.

The piston also has mass, and it is speeding up or slowing down nearly all the time. Part of the push is used for that. We show this part as an extra force on the piston, the inertia force F_I.

What is left after all of these is the piston effort F_P. It is the push the piston passes to the rod along the line of stroke.

**Equations.**
- F_P = F_L + W − F_I (all along the stroke, toward the shaft positive, except F_I, which is positive away from the shaft)

**Example.** The engine rig at 30°, at 100 rad/s: the gas load is 1200 N and the inertia force is 324.76 N away from the shaft. The piston effort is 1200 − 324.76 = 875.24 N toward the shaft.

**Quick check.** At 30° on the rig, why is the piston effort less than the gas load? Options: (a) The rod is slanted. (b) Part of the gas load is used to change the piston's speed. (c) The weight pulls the piston back. Answer: (b). Replies: (a) Not quite. The slant matters later, for the rod force. Along the stroke it does not reduce the effort. (b) Right. The piston is still speeding up toward the shaft, and that takes part of the push. (c) Not quite. In a horizontal engine the weight acts across the stroke, not along it.

**Figure D01-FIG1: Free body of the piston along the stroke.** Draw: the piston as a block on the line of stroke, the shaft off to the left. Three arrows along the stroke: "gas load F_L on piston" toward the shaft; "inertia force F_I" dashed, away from the shaft (at 30° on the rig); "piston effort F_P passed to the rod", toward the shaft. Label each arrow with its name and value at the rig, 30°: 1200 N, 324.76 N, 875.24 N. **Text alternative:** The piston is pushed toward the shaft by 1200 N of gas. A dashed arrow of 324.76 N points away from the shaft: the share used to speed the piston up. The piston passes on 875.24 N toward the shaft.
<!-- /block -->

<!-- block D01-C2 kind=concept -->
### C2. The inertia force points against the acceleration, not the motion
Meta: SSOT 3.2 C2; [Memory] statements: misconception (b), "the inertia force opposes the acceleration"; figure D01-FIG4

**In one line.** F_I = −m_R a: the inertia force points against the piston's acceleration, whichever way the piston is moving.

The piston stops at each end of the stroke and moves fastest in between. Its acceleration a is positive when it points away from the shaft.

At the extended stop the piston has just stopped. It is starting to move toward the shaft, so its acceleration points toward the shaft. The inertia force therefore points away from the shaft: it takes away from the gas load.

At the folded stop the piston is also at rest. Now its acceleration points away from the shaft, and the inertia force points toward the shaft: it adds to the gas load.

Where the piston is fastest, its acceleration is zero, and so is the inertia force. On the rig this happens at 75.1356°.

**Equations.**
- F_I = −m_R a
- At the extended stop a = −r ω² (1 + r / l); at the folded stop a = +r ω² (1 − r / l)

**Example.** On the rig at 100 rad/s the inertia force is +411.43 N at the extended stop and −228.57 N at the folded stop.

**Quick check.** The piston is at the folded stop, at rest for an instant. Which way does its inertia force point? Options: (a) Nowhere: the piston is not moving. (b) Toward the shaft. (c) Away from the shaft. Answer: (b). Replies: (a) Not quite. The piston is at rest, but its speed is changing. The inertia force follows the acceleration, not the speed. (b) Right. The acceleration points away from the shaft here, so the inertia force points toward it. (c) Not quite. That is the extended stop. At the folded stop the acceleration points away from the shaft.

**Figure D01-FIG4: Inertia force against crank angle.** Draw: horizontal axis crank angle 0° to 360°, ticks every 30°; vertical axis inertia force F_I in N, positive away from the shaft. The rig curve at 100 rad/s. Mark +411.43 N at 0°, −228.57 N at 180°, the zero crossings at 75.1356° and 284.8644°. A zero line drawn thicker. **Text alternative:** The inertia force is largest away from the shaft at the extended stop, 411.43 N, falls through zero at 75.1° and is −228.57 N at the folded stop. It returns through zero at 284.9° and back to 411.43 N at 360°.
<!-- /block -->

<!-- block D01-C3 kind=concept -->
### C3. The weight in an upright engine
Meta: SSOT 3.2 C3; [Memory] statements: weight along the stroke m_R g sin β, across m_R g cos β (2.4.3); no figure

**In one line.** In an upright engine the weight acts along the stroke: it adds to the gas load when the cylinder is above the shaft and takes away from it when the cylinder is below.

With the cylinder above the shaft, the weight of the piston pulls it down, toward the shaft. W = m_R g is then added to the gas load.

With the cylinder below the shaft, the weight pulls the piston away from the shaft. Then W = −m_R g.

In a horizontal engine the weight acts across the stroke. The cylinder wall carries it, and it does not change the piston effort.

**Equations.**
- Cylinder above: W = +m_R g; cylinder below: W = −m_R g; horizontal: W = 0 along the stroke
- g = 9.80665 m/s²

**Example.** For the rig's 0.8 kg, m_R g = 0.8 × 9.80665 = 7.845 N. That is small beside a gas load of 1200 N, but it is not zero.

**Quick check.** The cylinder is below the shaft. Does the weight add to the gas load or take away from it? Options: (a) It adds. (b) It takes away. (c) Neither. Answer: (b). Replies: (a) Not quite. Below the shaft, down is away from the shaft, and the gas load is positive toward it. (b) Right. The weight pulls the piston away from the shaft, against the gas load. (c) Not quite. In an upright engine the weight lies along the stroke.
<!-- /block -->

<!-- block D01-C4 kind=concept -->
### C4. The rod pushes along its own length
Meta: SSOT 3.2 C4; [Memory] statements: the massless rod is a two-force member (2.4.5); figure D01-FIG2 (drawn in the Overview)

**In one line.** The rod can only push or pull along its own line, so the cylinder wall must push the piston sideways to keep it on its line.

The rod has pins at both ends and no mass. So the only forces on it are at its two pins, and they must lie along the rod. The rod force F_Q acts along the rod.

The rod is slanted by φ. Its push on the piston has a part along the stroke, which must balance the piston effort, and a part across the stroke. The cylinder wall pushes back on the piston with the side thrust F_N to balance that part.

**Equations.**
- sin φ = (r / l) sin θ
- F_Q = F_P / cos φ
- F_N = F_P tan φ (the wall on the piston)

**Example.** The rig at 30°: φ = 8.213°, so F_Q = 875.24 / cos 8.213° = 884.31 N and F_N = 875.24 × tan 8.213° = 126.33 N.

**Quick check.** At which crank angles is the rod force equal to the piston effort? Options: (a) At the two stops. (b) At 90°. (c) Never. Answer: (a). Replies: (a) Right. At the stops the rod lies along the stroke, φ = 0, and cos φ = 1. (b) Not quite. At 90° the rod slant is largest, so the rod force is most above the piston effort. (c) Not quite. Look at the two ends of the stroke.
<!-- /block -->

<!-- block D01-C5 kind=concept -->
### C5. At the crank pin: one part turns, one part only presses
Meta: SSOT 3.2 C5; [Memory] statements: F_T = F_Q sin(θ + φ), F_R = F_Q cos(θ + φ) (2.4.6); figure D01-FIG3

**In one line.** At the crank pin the rod's push splits into a part across the crank, which turns the shaft, and a part along the crank, which only presses on the bearing.

The rod pushes on the crank pin with F_Q, along the rod. The angle between the rod and the crank is θ + φ.

The part across the crank is the crank-pin effort F_T. Only this part turns the shaft. The part along the crank is the radial force F_R. It pushes the crank toward the shaft bearing (or pulls it away) and turns nothing.

Every arrow belongs to one body. The rod pushes on the crank pin; the crank pin pushes back on the rod with an equal and opposite force.

**Equations.**
- F_T = F_Q sin(θ + φ)
- F_R = F_Q cos(θ + φ), positive toward the shaft

**Example.** The rig at 30°: θ + φ = 38.213°, so F_T = 547.03 N across the crank and F_R = 694.82 N along the crank toward the shaft. Both act on the crank pin.

**Quick check.** Past θ + φ = 90°, which way does the radial force point? Options: (a) Toward the shaft. (b) Away from the shaft. (c) It is zero. Answer: (b). Replies: (a) Not quite. The cosine of an angle above 90° is negative, so F_R is negative. (b) Right. The rod now pulls the pin outward along the crank. (c) Not quite. It is zero only at exactly 90°.

**Figure D01-FIG3: The rod's push on the crank pin, split in two.** Draw: the crank OA at 30°, the rod direction at A. An arrow "rod on crank pin, F_Q" along the rod. Its two parts drawn dashed: "F_T across the crank" and "F_R along the crank, toward O". Label the angle θ + φ between crank and rod. **Text alternative:** The rod pushes on the crank pin along the rod. This push is drawn as two parts: one at right angles to the crank, which turns it, and one along the crank toward the shaft, which only loads the bearing.
<!-- /block -->

<!-- block D01-C6 kind=concept -->
### C6. Torque two ways
Meta: SSOT 3.2 C6; [Memory] statements: the virtual-work route T = F_P × (−dx/dθ) (2.4.7); misconception (a) "torque = gas force × crank radius"; figure D01-FIG5

**In one line.** The crank torque is the crank-pin effort times the crank radius, and it is also the piston effort times the torque arm: how far the piston moves for each radian of crank.

Route 1 follows the forces: T = F_T × r.

Route 2 follows the motion. When the crank turns a small angle, the piston moves a small distance. The work in on the piston equals the work out at the crank. So T = F_P × (distance the piston moves toward the shaft for one radian of crank). We call this distance the torque arm. It is a length you can see on the drawing.

The two routes always give the same torque. At both stops the piston does not move at all for a small turn of the crank, so the torque arm is zero. However large the push, there is no torque.

**Equations.**
- T = F_T × r
- T = F_P × torque arm, torque arm = −dx/dθ

**Example.** The rig at 30°: route 1, T = 547.03 × 0.040 = 21.881 N·m. Route 2, the torque arm is 0.025 m, and T = 875.24 × 0.025 = 21.881 N·m.

**Quick check.** Why is the torque zero at the extended stop, whatever the gas load? Options: (a) The gas load is zero there. (b) The piston does not move for a small turn of the crank. (c) The inertia force cancels the gas load. Answer: (b). Replies: (a) Not quite. The gas still pushes with its full load. (b) Right. The torque arm is zero, so the torque is zero. (c) Not quite. At 100 rad/s the effort is still 788.57 N there, yet the torque is zero.

**Figure D01-FIG5: The torque arm against crank angle.** Draw: horizontal axis crank angle 0° to 360°, ticks every 30°; vertical axis torque arm −dx/dθ in m. The rig curve: zero at 0° and 180°, greatest 0.0416098 m at 75.1356°, 0.040 m (the crank radius) at 90°, negative on 180° to 360°. A dotted horizontal line at the crank radius. **Text alternative:** The torque arm is zero at both stops. On the first half turn it rises to 0.0416 m at 75.1°, a little more than the crank, and falls back to zero. On the second half turn it is the same shape below the axis.
<!-- /block -->

<!-- block D01-C7 kind=concept -->
### C7. The torque over a whole turn
Meta: SSOT 3.2 C7, 2.4.8, 2.4.10, 2.4.11; [Memory] statements: misconception (e) "a steady push keeps the crank going"; the short form is close for long rods; figure D01-FIG6

**In one line.** With the same gas load on both strokes, the torque drives the crank on the first half turn and resists it on the second, so a whole turn gives no net work.

On the first half turn, from 0° to 180°, the piston moves toward the shaft. A push toward the shaft helps it, and the torque is positive: it drives the crank.

On the second half turn the piston moves away from the shaft. The same push now works against it, and the torque is negative: it resists.

At the rig the crank gains 96 J on the first half turn and gives back 96 J on the second. Over the turn the work is zero, and so is the mean torque.

A real engine works because the gas load changes from stroke to stroke. If the load turned round with the piston, pushing toward the shaft on the first half turn and away on the second, both halves would drive. At the rig that would give 192 J per turn.

There is also a short form of the torque. It uses only the first two terms of the piston motion and is labelled "approximate". At the rig it is never more than 0.2495 N·m from the exact torque.

**Equations.**
- Work from θa to θb = F_L × (x(θa) − x(θb)) − change of ½ m_R v², for a load that stays the same
- Short form, approximate: T ≈ F_P × r (sin θ + sin 2θ / (2n))

**Example.** At the rig: +96 J from 0° to 180°, −96 J from 180° to 360°, 0 over the turn.

**Quick check.** At 270° on the rig, is the torque driving or resisting? Options: (a) Driving. (b) Resisting. (c) Zero. Answer: (b). Replies: (a) Not quite. At 270° the piston moves away from the shaft, against the gas load. (b) Right. On the second half turn the torque arm is negative, so the torque is too. (c) Not quite. It is zero only at the stops.

**Figure D01-FIG6: The crank torque over one turn.** Draw: horizontal axis crank angle 0° to 360°, ticks every 30°, "extended stop" at 0° and 360°, "folded stop" at 180°; vertical axis torque T in N·m, −60 to +60. The rig at 100 rad/s (solid) and at rest (dotted). Shade 0° to 180° with hatching labelled "driving" and 180° to 360° with dots labelled "resisting". Mark the greatest torque 51.8624 N·m at 88.0079° and the most negative −51.8624 N·m at 271.9921°. **Text alternative:** The torque is zero at both stops. It is positive on the first half turn, up to 51.86 N·m near 88°, and negative on the second, down to −51.86 N·m near 272°. The two halves are mirror images, so the work over the turn is zero.
<!-- /block -->

<!-- block D01-C8 kind=concept -->
### C8. The reversal speed
Meta: SSOT 3.2 C8, 2.4.9; [Memory] statements: inertia grows with the square of the speed; no figure

**In one line.** The inertia force grows with the square of the crank speed; where it pulls against the gas load, there is one speed at which it cancels the load completely.

At an angle where the piston accelerates toward the shaft, the inertia force takes away from the gas load. At low speed it takes a little; as the speed rises it takes more, in proportion to ω².

At one speed, the reversal speed ω_rev, it takes all of it. The piston effort is zero. Above that speed the effort changes sign: the rod is pulled, and the shaft drags the piston along.

Where the piston accelerates away from the shaft, the inertia force adds to the gas load. No speed can make the effort zero there. And where the acceleration is zero, the speed does not change the effort at all.

**Equations.**
- F_P = (F_L + W) + m_R × (d²x/dθ²) × ω²
- ω_rev = √(−(F_L + W) / (m_R × d²x/dθ²)), only where the inside of the root is positive

**Example.** At the extended stop of the rig, ω_rev = 170.7825 rad/s. At 120° the piston accelerates away from the shaft, so there is no reversal speed.

**Quick check.** At 1.1 times the reversal speed, what is the piston effort? Options: (a) Zero. (b) A little more than the gas load. (c) A little less than zero: the rod is pulled. Answer: (c). Replies: (a) Not quite. It is zero only at the reversal speed itself. (b) Not quite. Above the reversal speed the inertia takes more than the whole load. (c) Right. At the rig it is −252.00 N: the rod is pulled.
<!-- /block -->

## Experiment

<!-- block D01-A001 kind=activity -->
### A001. Where the torque comes from
Meta: mode Guided; preset r 0.040 m, l 0.140 m, m_R 0.8 kg, ω 0 rad/s, F_L 1200 N (force form), β 0 (horizontal), cursor θ 0°, paused; handle: the crank-angle cursor, 0° to 180°; SSOT 3.3

**Start.** The crank is stopped. The gas load of 1200 N stays on. You turn the crank by hand. **Predict (not marked).** At which crank angle will the same push give the most torque: 45°, about 75°, 90° or 135°? **Do.** Move the crank angle slowly from one end of the stroke to the other. **Look for.** The torque readout, and how far the piston moves as you turn the crank a little. **What you should see.** The torque is zero at both ends. It is largest near 75°, 49.93 N·m, not at 90°, because there the piston moves farthest for each bit the crank turns: 0.04161 m per radian, a little more than the crank. **Why.** At rest the piston effort equals the gas load, so the torque is the gas load times the torque arm, and the torque arm is longest near 75°. **More.** The torque arm curve (Figure D01-FIG5), and the torque found as F_T × r and as F_P × torque arm side by side: they agree at every angle. The force arrows show which body each force acts on.
<!-- /block -->

<!-- block D01-A002 kind=activity -->
### A002. What the piston's mass takes away
Meta: mode Guided; preset r 0.040 m, l 0.140 m, m_R 0.8 kg, ω 100 rad/s, F_L 1200 N, β 0, cursor θ 0°, paused; handle: crank speed in steps 0, 50, 100, 150, 200 rad/s, then free; SSOT 3.3

**Start.** The crank is at the extended end, where the crank and rod lie in one line. **Predict (not marked).** The crank now turns fast. At the extended end, will the push on the crank pin be more than, equal to or less than the gas load? Then: find the speed at which the rod stops pushing. **Do.** Set the speed to 0, then raise it in steps to 200 rad/s. Then move the speed freely until the piston effort reads zero. **Look for.** The piston effort at the extended end, and the dashed inertia arrow. **What you should see.** At the extended end the piston effort falls from 1200 N to 1097 N, 789 N, 274 N and then −446 N at 200 rad/s: the rod is pulled. It reverses at 170.8 rad/s (1631 rev/min). Near 75° the torque stays 49.93 N·m at every speed, because the piston is not speeding up or slowing down there. **Why.** At the extended end the piston accelerates toward the shaft, so its inertia force points away from the shaft and grows with ω². **More.** The inertia force arrow, and a check at 0.9 and 1.1 times the reversal speed: +228 N and −252 N.
<!-- /block -->

<!-- block D01-A003 kind=activity -->
### A003. Stand the engine upright, and try the short form
Meta: mode Explore; preset r 0.040 m, l 0.140 m, m_R 0.8 kg, ω 100 rad/s, F_L 1200 N, β 0 then +90 and −90, cursor θ 0°, paused, short-form overlay off; handles: orientation choice, short-form switch; SSOT 3.3

**Start.** The engine rig lies horizontal. **Predict (not marked).** With the cylinder above the shaft, will the reversal speed be higher or lower? **Do.** Choose "cylinder above", read the reversal speed at the extended end; choose "cylinder below" and read it again. Then switch on the approximate curve. **Look for.** The reversal speed, and the gap between the exact and the dashed approximate torque curves. **What you should see.** With the cylinder above the shaft the reversal speed rises to 171.3 rad/s; below, it falls to 170.2 rad/s. The approximate torque is never more than 0.25 N·m from the exact one here. **Why.** Above the shaft the weight adds to the gas load, so more inertia is needed to cancel it. The short form leaves out small terms that shrink as the rod gets longer compared with the crank. **More.** The upright drawing is the same engine turned by 90°; the error curve between the exact and the approximate torque.
<!-- /block -->

## Solve

<!-- block D01-P001 kind=worked -->
### P001. Upright engine: inertia force and piston effort (worked example)
Meta: objective O1; fixture D01-F3; SSOT 3.4

**Problem.** An upright single-cylinder engine has its cylinder above the shaft. Find the inertia force and the piston effort when the crank is 40° from the extended stop.

**Given.**
- crank radius r = 0.060 m (60 mm)
- rod length l = 0.240 m (240 mm)
- reciprocating mass m_R = 1.5 kg
- crank speed 900 rev/min
- crank angle θ = 40°
- gas pressure 0.70 MPa (gauge) on a bore of 0.090 m (90 mm)

**Find.**
- field `inertiaForce`: inertia force F_I, positive away from the shaft — **answer 650.72 N** · digits 2 · tolerance rtol 0.005, atol 0.5 N · source d01:L426
- field `pistonEffort`: piston effort F_P, positive toward the shaft — **answer 3817.20 N** · digits 2 · tolerance rtol 0.005, atol 0.5 N · source d01:L427

**Solution.**
1. Crank speed: ω = 900 × 2π / 60 = 94.2478 rad/s.
2. Piston area: A = π × (0.090)² / 4 = 0.0063617 m².
3. Gas load: F_L = 0.70 MPa × 0.0063617 m² = 4453.21 N toward the shaft.
4. The cylinder is above, so the weight pushes toward the shaft: W = 1.5 × 9.80665 = 14.710 N.
5. From the piston acceleration of K06 with n = 4: a = −433.811 m/s², toward the shaft.
6. Inertia force: F_I = −m_R a = +650.72 N, away from the shaft, against the gas load.
7. Piston effort: F_P = 4453.21 + 14.71 − 650.72 = 3817.20 N toward the shaft.

**Check.** The piston is speeding up toward the shaft at 40°, so the inertia force must take away from the gas load. It does: the effort is less than the gas load.
<!-- /block -->

<!-- block D01-P002 kind=practice -->
### P002. Horizontal engine near the folded end
Meta: objective O1; fixture D01-F10; SSOT 3.4

**Problem.** A horizontal engine runs at 1500 rev/min. Find the inertia force and the piston effort when the crank is at 135°.

**Given.**
- crank radius r = 0.045 m (45 mm)
- rod length l = 0.180 m (180 mm)
- reciprocating mass m_R = 1.1 kg
- crank speed 1500 rev/min
- crank angle θ = 135°
- gas pressure 0.40 MPa on a bore of 0.080 m (80 mm)

**Find.**
- field `inertiaForce`: inertia force F_I, positive away from the shaft — **answer -858.63 N** · digits 2 · tolerance rtol 0.005, atol 0.5 N · source d01:L671
- field `pistonEffort`: piston effort F_P, positive toward the shaft — **answer 2869.25 N** · digits 2 · tolerance rtol 0.005, atol 0.5 N · source d01:L672

**Hints.**
1. Past about 75° the piston is slowing down as it nears the folded end. Which way is its acceleration?
2. The acceleration points away from the shaft, so the inertia force points toward it.
3. Here the inertia force adds to the gas load.

**Feedback.**
- field `inertiaForce`: otherwise: "Find the acceleration first, then multiply by −m_R. Keep the sign."
- slip 858.63 N (field `inertiaForce`): "The size is right but the sign is not. The piston accelerates away from the shaft here, so the inertia force points toward it."
- field `pistonEffort`: otherwise: "Start from the gas load, add the weight along the stroke (none here), then subtract the inertia force with its sign."
- slip 1151.99 N (field `pistonEffort`): "The inertia force was taken away from the gas load. Here it points toward the shaft, so it adds."

**Full solution.**
1. Crank speed: ω = 1500 × 2π / 60 = 157.080 rad/s.
2. Piston area: A = π × (0.080)² / 4 = 0.0050265 m².
3. Gas load: F_L = 0.40 MPa × 0.0050265 m² = 2010.62 N toward the shaft.
4. The engine is horizontal, so there is no weight along the stroke.
5. From K06 with n = 4: a = +780.573 m/s², away from the shaft.
6. Inertia force: F_I = −1.1 × 780.573 = −858.63 N, toward the shaft.
7. Piston effort: F_P = 2010.62 − (−858.63) = 2869.25 N toward the shaft.

**After a right answer.** Near the folded end the piston's inertia helps the gas. The rod now carries more than the gas load.
<!-- /block -->

<!-- block D01-P003 kind=worked -->
### P003. The four forces of P001 (worked example)
Meta: objective O2; fixture D01-F3; SSOT 3.4

**Problem.** Continue P001. Find the rod force, the side thrust, the crank-pin effort and the radial force, and say which body each acts on.

**Given.**
- everything in P001
- piston effort F_P = 3817.20 N toward the shaft (from P001)

**Find.**
- field `rodForce`: rod force F_Q, compression positive — **answer 3867.46 N** · digits 2 · tolerance rtol 0.005, atol 0.5 N · source d01:L428
- field `sideThrust`: side thrust F_N, wall on piston — **answer 621.49 N** · digits 2 · tolerance rtol 0.005, atol 0.5 N · source d01:L429
- field `crankPinEffort`: crank-pin effort F_T — **answer 2929.74 N** · digits 2 · tolerance rtol 0.005, atol 0.5 N · source d01:L431
- field `radialForce`: radial force F_R, toward the shaft positive — **answer 2524.66 N** · digits 2 · tolerance rtol 0.005, atol 0.5 N · source d01:L432

**Solution.**
1. Rod slant: sin φ = (60 / 240) × sin 40° = 0.16070, so φ = 9.247°.
2. Rod force: F_Q = 3817.20 / cos 9.247° = 3817.20 / 0.98700 = 3867.46 N, compression.
3. The rod pushes on the piston and on the crank pin with this force.
4. Side thrust: F_N = 3817.20 × tan 9.247° = 621.49 N, the wall on the piston.
5. It acts at right angles to the stroke, toward the side the crank pin is on.
6. At the crank pin the angle between crank and rod is θ + φ = 49.247°.
7. Crank-pin effort: F_T = 3867.46 × sin 49.247° = 2929.74 N across the crank.
8. Radial force: F_R = 3867.46 × cos 49.247° = 2524.66 N along the crank, toward the shaft.

**Check.** F_T² + F_R² should equal F_Q²: the two parts rebuild the rod's push.
<!-- /block -->

<!-- block D01-P004 kind=practice -->
### P004. The four forces of P002
Meta: objective O2; fixture D01-F10; SSOT 3.4

**Problem.** Continue P002. Find the rod force, the side thrust, the crank-pin effort and the radial force. Say which way the radial force points.

**Given.**
- everything in P002
- piston effort F_P = 2869.25 N toward the shaft (from P002)

**Find.**
- field `rodForce`: rod force F_Q, compression positive — **answer 2915.16 N** · digits 2 · tolerance rtol 0.005, atol 0.5 N · source d01:L673
- field `sideThrust`: side thrust F_N, wall on piston — **answer 515.33 N** · digits 2 · tolerance rtol 0.005, atol 0.5 N · source d01:L674
- field `crankPinEffort`: crank-pin effort F_T — **answer 1664.47 N** · digits 2 · tolerance rtol 0.005, atol 0.5 N · source d01:L676
- field `radialForce`: radial force F_R, toward the shaft positive — **answer -2393.26 N** · digits 2 · tolerance rtol 0.005, atol 0.5 N · source d01:L677

**Hints.**
1. Find the rod slant φ from sin φ = (r / l) sin θ.
2. The rod force and the side thrust come from F_P and φ only.
3. Check the sign of cos(θ + φ) before you name the direction of the radial force.

**Feedback.**
- field `rodForce`: otherwise: "Divide the piston effort by cos φ, where φ is the rod slant."
- field `sideThrust`: otherwise: "Multiply the piston effort by tan φ, using the rod slant."
- slip -2869.25 N (field `sideThrust`): "This used the crank angle, 135°, instead of the rod slant. Use φ = 10.182°."
- field `crankPinEffort`: otherwise: "Multiply the rod force by sin(θ + φ)."
- field `radialForce`: otherwise: "Multiply the rod force by cos(θ + φ), and keep the sign."
- slip 2393.26 N (field `radialForce`): "The size is right but the direction is not. θ + φ is more than 90°, so the rod pulls the pin away from the shaft."

**Full solution.**
1. Rod slant: sin φ = (45 / 180) × sin 135° = 0.176777, so φ = 10.182°.
2. Rod force: F_Q = 2869.25 / 0.984251 = 2915.16 N, compression.
3. Side thrust: F_N = 2869.25 × tan 10.182° = 515.33 N, the wall on the piston.
4. At the crank pin, θ + φ = 145.1821°.
5. Crank-pin effort: F_T = 2915.16 × sin 145.1821° = 1664.47 N across the crank.
6. Radial force: F_R = 2915.16 × cos 145.1821° = −2393.26 N.
7. The minus sign means 2393.26 N along the crank, away from the shaft.

**After a right answer.** Past θ + φ = 90° the crank pin is pulled outward along the crank, even though the rod is still pushed.
<!-- /block -->

<!-- block D01-P005 kind=worked -->
### P005. Double-acting cylinder: torque two ways (worked example)
Meta: objective O3; fixture D01-F4; SSOT 3.4

**Problem.** A horizontal double-acting engine has gas on both sides of the piston. A piston rod passes through the crank-side cover. Find the crank torque two ways, and by the short form.

**Given.**
- crank radius r = 0.100 m (100 mm)
- rod length l = 0.300 m (300 mm)
- bore 0.150 m (150 mm); piston rod 0.030 m (30 mm)
- pressure 0.50 MPa on the cover side, 0.10 MPa on the crank side
- reciprocating mass m_R = 12 kg
- crank speed 240 rev/min; crank angle θ = 60°

**Find.**
- field `torque`: crank torque T, counter-clockwise positive — **answer 700.18 N·m** · digits 2 · tolerance rtol 0.005, atol 0.05 N·m · source d01:L518
- field `torqueShort`: crank torque by the short form (approximate) — **answer 695.80 N·m** · digits 2 · tolerance rtol 0.005, atol 0.05 N·m · source d01:L523

**Solution.**
1. Cover-side area: π × (0.150)² / 4 = 0.0176715 m², that is 17671.46 mm².
2. The piston rod takes 706.86 mm², so the crank-side area is 16964.60 mm².
3. Gas load: F_L = 0.50 MPa × 0.0176715 m² − 0.10 MPa × 0.0169646 m² = 7139.27 N toward the shaft.
4. Crank speed: ω = 240 × 2π / 60 = 25.1327 rad/s.
5. From K06: a = −21.087 m/s², so F_I = +253.04 N, away from the shaft.
6. Piston effort: F_P = 7139.27 − 253.04 = 6886.23 N toward the shaft.
7. Route 1: φ = 16.779°, so F_Q = 7192.43 N and θ + φ = 76.779°.
8. Crank-pin effort F_T = 7001.79 N; torque T = 7001.79 × 0.100 = 700.179 N·m.
9. Route 2: the torque arm, from K02 at 1 rad/s, is 0.101678 m.
10. T = 6886.23 × 0.101678 = 700.179 N·m: the same as route 1.
11. Short form (approximate): T ≈ 695.797 N·m, which is 0.626 % low.

**Check.** The torque is positive, so the gas drives the crank: on the first half turn the piston moves toward the shaft.
<!-- /block -->

<!-- block D01-P006 kind=practice -->
### P006. Cylinder below the shaft, on the return stroke
Meta: objective O3; fixture D01-F11; SSOT 3.4

**Problem.** An engine has its cylinder below the shaft. Find the crank torque two ways, and say whether the gas is driving the crank.

**Given.**
- crank radius r = 0.035 m (35 mm)
- rod length l = 0.125 m (125 mm)
- reciprocating mass m_R = 0.6 kg
- crank speed 2400 rev/min; crank angle θ = 250°
- gas load F_L = 300 N toward the shaft

**Find.**
- field `torque`: crank torque T, counter-clockwise positive — **answer -30.791 N·m** · digits 3 · tolerance rtol 0.005, atol 0.05 N·m · source d01:L720
- field `driving`: Is the gas driving the crank here? — choice: (a) yes, the torque is counter-clockwise (b) no, the crank is driving the piston ; **correct (b)**

**Hints.**
1. On the second half turn the piston moves away from the shaft.
2. The cylinder is below the shaft, so the weight pulls the piston away from the shaft.
3. Keep the sign of the torque arm.

**Feedback.**
- field `torque`: otherwise: "Find the piston effort with the weight and the inertia force, then multiply by the torque arm with its sign."
- slip 30.791 N·m (field `torque`): "The size is right but the sign is not. On the second half turn the torque arm is negative."
- slip -30.965 N·m (field `torque`): "The weight was left out. With the cylinder below, W = −m_R g along the stroke."
- field `driving`, option (a): "Not quite. The torque is clockwise here, against the crank's turning."

**Full solution.**
1. Crank speed: ω = 2400 × 2π / 60 = 251.327 rad/s.
2. Weight: the cylinder is below, so W = −0.6 × 9.80665 = −5.884 N.
3. From K06: a = +1242.07 m/s², so F_I = −745.24 N, toward the shaft.
4. Piston effort: F_P = 300 − 5.884 + 745.24 = 1039.36 N toward the shaft.
5. Route 2: the torque arm is −0.0296246 m, negative because the piston moves away from the shaft.
6. T = 1039.36 × (−0.0296246) = −30.791 N·m.
7. Route 1: φ = −15.255°, F_Q = 1077.32 N and θ + φ = 234.7451°.
8. F_T = 1077.32 × sin 234.7451° = −879.73 N, and T = −879.73 × 0.035 = −30.791 N·m.
9. Short form (approximate): −30.701 N·m.

**After a right answer.** The torque is clockwise: the crank pushes the piston up against the gas. A load that is the same on both strokes always resists on the return.
<!-- /block -->

<!-- block D01-P007 kind=worked -->
### P007. The reversal speed at the extended stop (worked example)
Meta: objective O4; fixtures D01-F5a, D01-F5e; SSOT 3.4

**Problem.** Take the engine rig. Find the speed at which the piston effort reverses at the extended stop, and check it. Is there such a speed at 120°?

**Given.**
- crank radius r = 0.040 m (40 mm); rod length l = 0.140 m (140 mm)
- reciprocating mass m_R = 0.8 kg
- gas load F_L = 1200 N; horizontal engine

**Find.**
- field `reversalSpeed`: reversal speed at the extended stop — **answer 170.78 rad/s** · digits 2 · tolerance rtol 0.005, atol 0.05 rad/s · source d01:L533
- field `reversalRpm`: the same in rev/min — **answer 1630.85 rev/min** · digits 2 · tolerance rtol 0.005 · source d01:L533
- field `at120`: Is there a reversal speed at 120°? — choice: (a) yes (b) no ; **correct (b)**

**Solution.**
1. At the extended stop, d²x/dθ² = −r (1 + r / l) = −0.0514286 m.
2. Set F_P = 1200 + 0.8 × (−0.0514286) × ω² = 0, with m_R × d²x/dθ² = −0.041143 kg·m.
3. So ω_rev = √(1200 / 0.041143) = 170.7825 rad/s, which is 1630.85 rev/min.
4. Check at 0.9 ω_rev: F_P = 1200 × (1 − 0.81) = +228.00 N.
5. Check at 1.1 ω_rev: F_P = 1200 × (1 − 1.21) = −252.00 N: the rod is pulled.
6. At 120°, d²x/dθ² = +0.025705 m: the piston accelerates away from the shaft.
7. Its inertia force then points toward the shaft and adds to the gas load, so no speed gives zero.

**Check.** Just below the reversal speed the effort keeps the sign of the gas load; just above, it changes sign.
<!-- /block -->

<!-- block D01-P008 kind=practice -->
### P008. Reversal speed at 20°, then above it
Meta: objective O4; fixture D01-F12; SSOT 3.4

**Problem.** (a) Find the speed at which the piston effort reverses when the crank is at 20°. (b) At 1500 rev/min, find the piston effort and the rod force at the same angle.

**Given.**
- crank radius r = 0.050 m (50 mm); rod length l = 0.200 m (200 mm)
- reciprocating mass m_R = 1.2 kg
- gas load F_L = 900 N; horizontal engine
- crank angle θ = 20°

**Find.**
- field `reversalSpeed`: reversal speed at 20° — **answer 115.034 rad/s** · digits 3 · tolerance rtol 0.005, atol 0.05 rad/s · source d01:L770
- field `reversalRpm`: the same in rev/min — **answer 1098.50 rev/min** · digits 2 · tolerance rtol 0.005 · source d01:L770
- field `pistonEffort`: piston effort at 1500 rev/min, toward the shaft positive — **answer -778.14 N** · digits 2 · tolerance rtol 0.005, atol 0.5 N · source d01:L1102
- field `rodForce`: rod force at 1500 rev/min, compression positive — **answer -781.00 N** · digits 2 · tolerance rtol 0.005, atol 0.5 N · source d01:L1103

**Hints.**
1. Use the exact d²x/dθ² at 20°, from K06 at 1 rad/s.
2. Set the piston effort to zero and solve for ω².
3. Above the reversal speed the effort changes sign.

**Feedback.**
- field `reversalSpeed`: otherwise: "Solve 900 + m_R × (d²x/dθ²) × ω² = 0 for ω."
- slip 126.34 rad/s (field `reversalSpeed`): "This used −r cos θ for d²x/dθ². The exact value has a rod part as well."
- field `pistonEffort`: otherwise: "Put ω = 157.080 rad/s into F_P = F_L + m_R × (d²x/dθ²) × ω²."
- field `rodForce`: otherwise: "Divide the piston effort by cos φ, and keep the sign."
- slip -778.14 N (field `rodForce`): "This is the piston effort. The rod is slanted, so divide by cos φ."

**Full solution.**
1. From K06 at 20°: d²x/dθ² = −0.056677 m.
2. So m_R × d²x/dθ² = −0.0680124 kg·m.
3. ω_rev = √(900 / 0.0680124) = 115.034 rad/s, which is 1098.50 rev/min.
4. At 1500 rev/min, ω = 157.080 rad/s, above the reversal speed.
5. F_P = 900 − 0.0680124 × (157.080)² = −778.14 N.
6. The rod slant gives cos φ = 0.996338, so F_Q = −778.14 / 0.996338 = −781.00 N.
7. Both are negative: the rod is pulled, and the shaft drags the piston.

**After a right answer.** At 1500 rev/min this engine is past its reversal speed at 20°, so its rod is in tension there.
<!-- /block -->

## Assessment

<!-- block D01-P101 kind=item lo=O1 -->
### P101. Inertia force and piston effort at the extended stop
Meta: objective O1; fixture D01-F13; SSOT 3.5; hints are not shown during the assessment (SSOT 3.5), only in the review after submit

**Problem.** A horizontal engine runs at 3000 rev/min with a gas load of 800 N toward the shaft. Find the inertia force and the piston effort at the extended stop, with their directions.

**Given.**
- crank radius r = 0.030 m (30 mm); rod length l = 0.120 m (120 mm)
- reciprocating mass m_R = 0.5 kg
- crank speed 3000 rev/min; crank angle 0° (extended stop)
- gas load F_L = 800 N toward the shaft

**Find.**
- field `inertiaForce`: inertia force F_I, positive away from the shaft — **answer 1850.55 N** · digits 2 · tolerance rtol 0.005, atol 0.5 N · source d01:L796
- field `pistonEffort`: piston effort F_P, positive toward the shaft — **answer -1050.55 N** · digits 2 · tolerance rtol 0.005, atol 0.5 N · source d01:L797

**Hints.**
1. At the extended stop the acceleration is −r ω² (1 + r / l).
2. The inertia force is −m_R a.

**Feedback.**
- field `inertiaForce`: otherwise: "Find the acceleration at the stop, then multiply by −m_R."
- slip 1480.44 N (field `inertiaForce`): "At the extended stop the piston's acceleration is r ω² (1 + r / l). The rod's part was left out."
- field `pistonEffort`: otherwise: "Subtract the inertia force from the gas load, with signs."
- slip -680.44 N (field `pistonEffort`): "At the extended stop the piston's acceleration is r ω² (1 + r / l). The rod's part was left out."

**Full solution.**
1. Crank speed: ω = 3000 × 2π / 60 = 314.159 rad/s.
2. At the extended stop, d²x/dθ² = −r (1 + r / l) = −0.0375 m.
3. Acceleration: a = −3701.10 m/s², toward the shaft.
4. Inertia force: F_I = −0.5 × (−3701.10) = +1850.55 N, away from the shaft.
5. Piston effort: F_P = 800 − 1850.55 = −1050.55 N: the rod is pulled.

**After a right answer.** At this speed the piston's inertia is more than twice the gas load at the stop.
<!-- /block -->

<!-- block D01-P102 kind=item lo=O1 -->
### P102. Upright engine with no gas load
Meta: objective O1; fixture D01-F14; SSOT 3.5; hints are not shown during the assessment, only in the review

**Problem.** An upright engine has its cylinder above the shaft. There is no gas load. Which way does the inertia force act on the piston? Find the piston effort.

**Given.**
- crank radius r = 0.055 m (55 mm); rod length l = 0.200 m (200 mm)
- reciprocating mass m_R = 2.0 kg
- crank speed 1200 rev/min; crank angle θ = 210°
- gas load F_L = 0

**Find.**
- field `direction`: direction of the inertia force on the piston — choice: (a) toward the shaft (b) away from the shaft ; **correct (a)**
- field `pistonEffort`: piston effort F_P, positive toward the shaft — **answer 1275.84 N** · digits 2 · tolerance rtol 0.005, atol 0.5 N · source d01:L840

**Hints.**
1. Just past the folded stop, which way is the piston accelerating?
2. The cylinder is above the shaft. What does the weight do?

**Feedback.**
- field `direction`, option (b): "Not quite. Near the folded stop the piston accelerates away from the shaft, so its inertia force points toward it."
- field `pistonEffort`: otherwise: "Add the weight along the stroke, then subtract the inertia force with its sign."
- slip 1256.22 N (field `pistonEffort`): "The cylinder is above the shaft, so the weight, 19.61 N, also pushes toward it."

**Full solution.**
1. Crank speed: ω = 1200 × 2π / 60 = 125.664 rad/s.
2. From K06: a = +628.112 m/s², away from the shaft.
3. Inertia force: F_I = −2.0 × 628.112 = −1256.22 N, toward the shaft.
4. Weight along the stroke: W = 2.0 × 9.80665 = 19.613 N toward the shaft.
5. Piston effort: F_P = 0 + 19.61 + 1256.22 = 1275.84 N toward the shaft.

**After a right answer.** With no gas at all, the piston still loads the rod: its own inertia and weight do it.
<!-- /block -->

<!-- block D01-P103 kind=item lo=O2 -->
### P103. Rod force and side thrust at rest
Meta: objective O2; fixture D01-F15; SSOT 3.5; hints are not shown during the assessment, only in the review

**Problem.** An engine is at rest with a gas load on the piston. Find the rod force and the side thrust. Which body does the side thrust act on, and which way?

**Given.**
- crank radius r = 0.050 m (50 mm); rod length l = 0.175 m (175 mm)
- at rest; crank angle θ = 50°
- gas load F_L = 2400 N toward the shaft

**Find.**
- field `rodForce`: rod force F_Q, compression positive — **answer 2459.64 N** · digits 2 · tolerance rtol 0.005, atol 0.5 N · source d01:L882
- field `sideThrust`: side thrust F_N — **answer 538.34 N** · digits 2 · tolerance rtol 0.005, atol 0.5 N · source d01:L883
- field `body`: the side thrust acts — choice: (a) on the crank pin, along the crank (b) on the piston, from the cylinder wall, at right angles to the stroke (c) on the rod, along its length ; **correct (b)**

**Hints.**
1. At rest the piston effort equals the gas load.
2. Find the rod slant φ, not the crank angle.

**Feedback.**
- field `rodForce`: otherwise: "Divide the piston effort by cos φ, using the rod slant."
- field `sideThrust`: otherwise: "Multiply the piston effort by tan φ, using the rod slant."
- slip 2860.21 N (field `sideThrust`): "Use the rod's slant, 12.64°, not the crank angle."
- field `body`, option (a): "Not quite. Forces on the crank pin come from the rod. The side thrust is where the piston meets the wall."
- field `body`, option (c): "Not quite. The rod only carries the rod force along its length."

**Full solution.**
1. At rest, F_P = F_L = 2400 N.
2. Rod slant: sin φ = (50 / 175) × sin 50° = 0.218870, so φ = 12.643°.
3. Rod force: F_Q = 2400 / 0.975754 = 2459.64 N, compression.
4. Side thrust: F_N = 2400 × tan 12.643° = 538.34 N.
5. The cylinder wall pushes on the piston, at right angles to the stroke, toward the crank pin's side.

**After a right answer.** The side thrust is what wears the cylinder wall on one side.
<!-- /block -->

<!-- block D01-P104 kind=item lo=O2 -->
### P104. Crank-pin effort and radial force past 90°
Meta: objective O2; fixture D01-F16; SSOT 3.5; hints are not shown during the assessment, only in the review

**Problem.** An engine is at rest with a gas load on the piston. Find the crank-pin effort and the radial force on the crank pin, and say which way the radial force points.

**Given.**
- crank radius r = 0.040 m (40 mm); rod length l = 0.160 m (160 mm)
- at rest; crank angle θ = 140°
- gas load F_L = 1500 N toward the shaft

**Find.**
- field `crankPinEffort`: crank-pin effort F_T — **answer 777.10 N** · digits 2 · tolerance rtol 0.005, atol 0.5 N · source d01:L925
- field `radialForce`: radial force F_R, positive toward the shaft — **answer -1306.05 N** · digits 2 · tolerance rtol 0.005, atol 0.5 N · source d01:L926

**Hints.**
1. Find φ, then F_Q = F_P / cos φ.
2. Look at θ + φ. Is it more than 90°?

**Feedback.**
- field `crankPinEffort`: otherwise: "Multiply the rod force by sin(θ + φ)."
- field `radialForce`: otherwise: "Multiply the rod force by cos(θ + φ), and keep the sign."
- slip 1306.05 N (field `radialForce`): "Past θ + φ = 90° the rod pushes the pin outward, so F_R toward the shaft is negative."

**Full solution.**
1. At rest, F_P = F_L = 1500 N.
2. Rod slant: φ = 9.247°, so F_Q = 1500 / cos 9.247° = 1519.75 N.
3. At the crank pin, θ + φ = 149.2473°.
4. F_T = 1519.75 × sin 149.2473° = 777.10 N across the crank.
5. F_R = 1519.75 × cos 149.2473° = −1306.05 N: 1306.05 N away from the shaft.

**After a right answer.** Near the folded stop most of the rod's push goes along the crank, and little of it turns the shaft.
<!-- /block -->

<!-- block D01-P105 kind=item lo=O3 -->
### P105. Torque two ways at rest
Meta: objective O3; fixture D01-F17; SSOT 3.5; hints are not shown during the assessment, only in the review; the short form 210.43 N·m (d01:L972) lies within 0.5 % and is accepted (SSOT 5.5-F10)

**Problem.** An engine is at rest with a gas load on the piston. Find the crank torque as F_T × r and as F_P × torque arm.

**Given.**
- crank radius r = 0.070 m (70 mm); rod length l = 0.280 m (280 mm)
- at rest; crank angle θ = 65°
- gas load F_L = 3000 N toward the shaft

**Find.**
- field `torque`: crank torque T, counter-clockwise positive — **answer 210.97 N·m** · digits 2 · tolerance rtol 0.005, atol 0.05 N·m · source d01:L967
- field `torqueArm`: torque arm −dx/dθ — **answer 0.070323 m** · digits 6 · tolerance rtol 0.005 · source d01:L952

**Hints.**
1. At rest the piston effort equals the gas load.
2. The torque arm is the piston's travel for one radian of crank, not the crank radius.

**Feedback.**
- field `torque`: otherwise: "Find F_T from the rod force and θ + φ, then multiply by r. Check with F_P × torque arm."
- slip 210.0 N·m (field `torque`): "That is the commonest mistake: the arm is the piston's travel per radian, not the crank."
- field `torqueArm`: otherwise: "Divide the torque by the piston effort, or take −dx/dθ from K02 at 1 rad/s."

**Full solution.**
1. At rest, F_P = F_L = 3000 N.
2. Rod slant: φ = 13.096°, so F_Q = 3080.10 N.
3. At the crank pin, θ + φ = 78.0956°, so F_T = 3013.86 N.
4. Route 1: T = 3013.86 × 0.070 = 210.97 N·m.
5. Route 2: the torque arm is 0.0703234 m, and T = 3000 × 0.0703234 = 210.97 N·m.

**After a right answer.** Here the torque arm is a little more than the crank, so the torque is a little more than F_L × r.
<!-- /block -->

<!-- block D01-P106 kind=item lo=O3 -->
### P106. Is the gas driving the crank?
Meta: objective O3; fixture D01-F18; SSOT 3.5; hints are not shown during the assessment, only in the review

**Problem.** The engine rig is at rest. Find the crank torque at 300°. Is the gas driving the crank here?

**Given.**
- crank radius r = 0.040 m (40 mm); rod length l = 0.140 m (140 mm)
- at rest; crank angle θ = 300°
- gas load F_L = 500 N toward the shaft

**Find.**
- field `torque`: crank torque T, counter-clockwise positive — **answer -19.874 N·m** · digits 3 · tolerance rtol 0.005, atol 0.05 N·m · source d01:L1007
- field `driving`: Is the gas driving the crank? — choice: (a) yes (b) no, the piston is moving away from the shaft, so the gas load resists ; **correct (b)**

**Hints.**
1. At 300° the piston moves away from the shaft.
2. Keep the sign of the torque arm.

**Feedback.**
- field `torque`: otherwise: "Multiply the piston effort by the torque arm, with its sign."
- slip 19.874 N·m (field `torque`): "On the second half turn the torque arm is negative."
- field `driving`, option (a): "Not quite. The torque is clockwise, against the crank's turning."

**Full solution.**
1. At rest, F_P = F_L = 500 N.
2. At 300° the torque arm is −0.0397486 m: the piston moves away from the shaft.
3. T = 500 × (−0.0397486) = −19.874 N·m, clockwise.
4. The torque resists the crank, so the gas is not driving it here.

**After a right answer.** On the return stroke a steady gas load always resists.
<!-- /block -->

<!-- block D01-P107 kind=item lo=O4 -->
### P107. Reversal speed at the extended stop
Meta: objective O4; fixture D01-F19; SSOT 3.5; hints are not shown during the assessment, only in the review

**Problem.** A horizontal engine has a gas load of 1500 N. At what speed does the piston effort reverse at the extended stop? Give rad/s and rev/min.

**Given.**
- crank radius r = 0.060 m (60 mm); rod length l = 0.210 m (210 mm)
- reciprocating mass m_R = 1.4 kg
- gas load F_L = 1500 N toward the shaft

**Find.**
- field `reversalSpeed`: reversal speed — **answer 117.851 rad/s** · digits 3 · tolerance rtol 0.005, atol 0.05 rad/s · source d01:L1056
- field `reversalRpm`: the same in rev/min — **answer 1125.40 rev/min** · digits 2 · tolerance rtol 0.005 · source d01:L1056

**Hints.**
1. At the extended stop d²x/dθ² = −r (1 + r / l).
2. Set the piston effort to zero and solve for ω.

**Feedback.**
- field `reversalSpeed`: otherwise: "Solve 1500 + m_R × (d²x/dθ²) × ω² = 0 for ω."
- slip 133.63 rad/s (field `reversalSpeed`): "The acceleration at the stop includes the rod's part, (1 + r / l)."
- field `reversalRpm`: otherwise: "Multiply rad/s by 60 / 2π."

**Full solution.**
1. At the extended stop, d²x/dθ² = −0.060 × (1 + 60 / 210) = −0.0771429 m.
2. m_R × d²x/dθ² = 1.4 × (−0.0771429) = −0.108 kg·m.
3. ω_rev = √(1500 / 0.108) = 117.851 rad/s.
4. In rev/min: 117.851 × 60 / 2π = 1125.40 rev/min.

**After a right answer.** Above 1125 rev/min this engine's rod is pulled at the extended stop.
<!-- /block -->

<!-- block D01-P108 kind=item lo=O4 -->
### P108. Where can the effort reverse?
Meta: objective O4; fixture D01-F20; SSOT 3.5; hints are not shown during the assessment, only in the review

**Problem.** Take the engine rig. At which of 30°, 110° and 330° is there a speed at which the piston effort reverses? Find it at 330°.

**Given.**
- crank radius r = 0.040 m (40 mm); rod length l = 0.140 m (140 mm)
- reciprocating mass m_R = 0.8 kg
- gas load F_L = 1200 N toward the shaft; horizontal engine

**Find.**
- field `angles`: the angles with a reversal speed — choice: (a) 30° and 330° (b) 110° only (c) all three ; **correct (a)**
- field `reversalSpeed`: reversal speed at 330° — **answer 192.225 rad/s** · digits 3 · tolerance rtol 0.005, atol 0.05 rad/s · source d01:L1101

**Hints.**
1. A reversal speed exists only where the piston accelerates toward the shaft.
2. That is near the extended stop, before about 75° and after about 285°.

**Feedback.**
- field `angles`, option (b): "There the piston accelerates away from the shaft, so its inertia adds to the gas load."
- field `angles`, option (c): "Not at 110°: there the piston accelerates away from the shaft, so its inertia adds to the gas load."
- field `reversalSpeed`: otherwise: "Use d²x/dθ² at 330° and solve F_P = 0 for ω."
- slip 170.78 rad/s (field `reversalSpeed`): "This is the reversal speed at the extended stop. At 330° the acceleration is smaller, so the speed is higher."

**Full solution.**
1. At 30° and 330°, d²x/dθ² = −0.0405949 m: the piston accelerates toward the shaft.
2. At 110°, d²x/dθ² = +0.0226615 m: it accelerates away, so there is no reversal speed.
3. At 330°, m_R × d²x/dθ² = −0.0324760 kg·m.
4. ω_rev = √(1200 / 0.0324760) = 192.225 rad/s.

**After a right answer.** The rig mirrors about the stroke line, so 30° and 330° give the same reversal speed.
<!-- /block -->

<!-- block D01-recap kind=recap -->
## Recap
Meta: SSOT 3.7; [Memory] statements: the take-away and the formulas, faculty review pending

**Ideas.**
- The crank gets what is left of the gas load after the piston has been speeded up or slowed down, and only the part across the crank turns it.
- The inertia force points against the piston's acceleration, not its motion.
- Multiply the piston effort by how far the piston moves for each radian of crank, and you have the torque.
- At both stops the torque is zero, however large the push.

**Formulas.**

| Quantity | Formula | Condition |
|---|---|---|
| Inertia force | F_I = −m_R a | positive away from the shaft |
| Piston effort | F_P = F_L + W − F_I | W only for an upright engine |
| Rod force; side thrust | F_Q = F_P / cos φ, F_N = F_P tan φ, sin φ = (r / l) sin θ | massless rod |
| Crank-pin effort; radial force | F_T = F_Q sin(θ + φ), F_R = F_Q cos(θ + φ) | F_R positive toward the shaft |
| Crank torque | T = F_T r = F_P × torque arm | any speed, including rest |
| Reversal speed | ω_rev = √(−(F_L + W) / (m_R × d²x/dθ²)) | only where the root is real |
| Short-form torque | T ≈ F_P r (sin θ + sin 2θ / (2n)) | approximate |

**Mistakes.**
- Torque = gas load × crank radius → Torque = piston effort × torque arm; the torque arm is zero at the stops.
- The inertia force opposes the motion → It opposes the acceleration.
- The piston effort is the gas load → Only at rest, or where the acceleration is zero.
- The rod force equals the piston effort → Only at the stops; elsewhere divide by cos φ.
- A steady push keeps the crank going → With the same load on both strokes the crank gains on one half turn what it gives back on the other.

**Limits.** The rod has no mass of its own (a later topic adds it). No friction. A steady crank speed. An in-line guide. A given gas load.

**Recall.**

| Objective | Prompt | Answer |
|---|---|---|
| O1 | Which way does the inertia force point at the extended stop? | Away from the shaft: the piston accelerates toward the shaft there. |
| O2 | Which body does the side thrust act on? | On the piston, from the cylinder wall, at right angles to the stroke. |
| O3 | Why is the torque zero at both stops? | The piston does not move for a small turn of the crank, so the torque arm is zero. |
| O4 | At which angles can no speed reverse the piston effort? | Where the piston accelerates away from the shaft (on the rig, 75.1° to 284.9°), because there inertia adds to the gas load. |

**Next topic.** D02 Turning moment and energy: this torque curve becomes energy.
<!-- /block -->

<!-- block D01-figures kind=figures -->
## Figure briefs
Meta: SSOT 1.4, 4; original, drawn in code from the model; no third-party asset; colour never the only cue

- **D01-FIG1** Free body of the piston along the stroke: C1.
- **D01-FIG2** The engine and the forces on its parts: Overview, reused in C4.
- **D01-FIG3** The rod's push on the crank pin, split in two: C5.
- **D01-FIG4** Inertia force against crank angle: C2.
- **D01-FIG5** The torque arm against crank angle: C6, A001 More.
- **D01-FIG6** The crank torque over one turn: C7; the Experiment plot uses the same axes.
<!-- /block -->
