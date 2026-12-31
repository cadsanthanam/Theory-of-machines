<!--
Front matter (not learner text)
topic: D01 Slider-crank forces and torque, lesson manuscript
draft revision 0.3 for SSOT revision 0.3, 24 December 2026; audit repair of 0.3 the same day
status: draft, written on the owner's instruction of 24 December 2026; no faculty review, no source check. Draft content; faculty review pending.
not learner text: every HTML comment (block markers, field keys, source lines) and every line starting with "Meta:".
digits: in the comment after a field line, digits is the number of significant figures shown (a port turns it into the app's decimals).
-->

# Slider-crank forces and torque

<!-- block: D01-overview kind: overview figure: D01-FIG2 -->
## Overview
Meta: SSOT 1.3 and 3.1; [Memory] statements: the three-line refresher under "Before you start"

**Question.** The gas pushes on the piston with the same force all the way along. Why is the turning push on the shaft so different from one crank position to another, and weaker early in the stroke when the engine runs fast?

A small single-cylinder engine stands on a test bench, with its cylinder horizontal. We call it the engine rig. Its crank is 40 mm long and its connecting rod 140 mm. The piston and the parts that move with it have a mass of 0.8 kg. The crank turns at 100 rad/s, and the gas pushes on the piston with a steady 1200 N. A belt from the shaft drives a load.

An engineer wants to know what turning push the shaft really gets.

Here is the one idea of this topic. The crank does not feel the gas force. It feels what is left after the piston has been speeded up or slowed down.

Time: about 50 minutes.

By the end you can:
- find the inertia force and the piston effort, with their signs, for a horizontal or an upright engine;
- split the piston effort into the rod force, the side thrust, the crank-pin effort and the radial force, and say which body each acts on;
- find the crank torque two ways and tell driving from resisting;
- find the speed at which the piston effort reverses, and say where there is none.

**Your guess.** The crank and the rod lie in one straight line, at the end of the stroke farthest from the shaft. The gas pushes with 1200 N. How much torque does the shaft get? (a) The gas force times the crank length. (b) About half of that. (c) None at all. — **Note.** Write your guess down. You will test it in the first experiment.

**Figure 1: The engine and the forces on its parts.** Draw: the engine side view to scale at a crank angle of 30°, where the rod is pushed (shaft centre O at the left, crank OA, rod AB, piston B on a horizontal line of stroke through O, cylinder walls above and below the piston). Arrows, each with the name of the body it pushes on: "gas on piston" along the stroke toward O; "rod on piston" along the rod, pointing from A toward B; "wall on piston" at right angles to the stroke, toward the crank pin's side; "rod on crank pin" along the rod at A, pointing from B toward A. Label: O, A, B, r = 40 mm, l = 140 mm, crank angle θ = 30° measured counter-clockwise from the stroke line, rod slant φ = 8.213°, gas 1200 N. Line styles differ (solid, dashed, dotted), so colour is not needed. **Text alternative:** A 40 mm crank stands at 30° about the shaft centre on the left. A 140 mm rod joins the crank pin to a piston that slides along a horizontal line to the right; the rod slants 8.213° to that line. The gas pushes the piston toward the shaft with 1200 N. The rod pushes the piston along its own length, away from the crank pin, and the cylinder wall pushes the piston sideways toward the crank pin's side. At the other end the rod pushes the crank pin, from the piston toward the pin.

**Before you start.**
- Single-slider crank inversions: where the piston is for a given crank angle, and the rod slant.
- Slider-crank velocity: how fast the piston moves for a given crank speed.
- Slider-crank acceleration: how fast that speed changes, exact and short forms.
- A free-body diagram shows every force on one body. Newton's second law: the forces on a body add up to its mass times its acceleration. A force turns a body about a point by the force times its distance from the point, measured at right angles.
<!-- /block -->

<!-- block: D01-scope kind: scope -->
## Scope
Meta: SSOT 1.2 Excluded, 2.1

This topic follows one in-line engine: the line of stroke passes through the shaft centre. The crank turns at a steady speed, counter-clockwise. The connecting rod has no mass of its own; all the moving mass is put at the piston pin. The pins and the guide have no friction. The gas load is given: the same at every angle, or found from a pressure at the angle asked. Left out: the rod's own mass and spin (a later topic), friction, a crank that speeds up or slows down, an offset line of stroke, a gas pressure that changes along the stroke, energy and flywheels (the next two topics), and the shaking of the engine frame (a later topic).
<!-- /block -->

<!-- block: D01-symbols kind: symbols -->
## Symbols
Meta: SSOT 2.1 Convention D-xy-ccw-v1, 2.5; textbook names: faculty decision FD-2

| Symbol | Meaning | Unit |
|---|---|---|
| r | Crank radius: shaft centre to crank pin | m (shown in mm) |
| l | Rod length, pin to pin | m (shown in mm) |
| n | Rod-to-crank ratio, l / r | none |
| θ | Crank angle, counter-clockwise from the line of stroke; 0° the extended stop, 180° the folded stop | degree |
| φ | Rod slant below the line of stroke; sin φ = (r / l) sin θ; positive on the first half turn (0° to 180°), negative on the second | degree |
| ω | Steady crank speed, counter-clockwise | rad/s (rev/min beside it) |
| x, v, a | Piston position, velocity and acceleration, positive away from the shaft | m, m/s, m/s² |
| dx/dθ | How far the piston moves for one radian of crank, positive away from the shaft | m |
| d²x/dθ² | The piston's acceleration divided by ω²: a = ω² × d²x/dθ² | m |
| torque arm | −dx/dθ: how far the piston moves toward the shaft for one radian of crank | m |
| m_R | Reciprocating mass: piston, rings, pin and the share of the rod counted with them | kg |
| g | Standard gravity, 9.80665 | m/s² |
| p | Gas pressure above the surrounding air (gauge) | Pa (shown in MPa) |
| D, d | Cylinder bore; piston-rod diameter | m (shown in mm) |
| A | Area of the piston that the gas pushes on | m² |
| F_L | Gas load on the piston, positive toward the shaft | N |
| W | Weight along the stroke, positive toward the shaft (upright engines) | N |
| F_I | Inertia force, F_I = −m_R a, positive away from the shaft | N |
| F_P | Piston effort, the force the piston passes to the rod along the stroke, positive toward the shaft | N |
| F_Q | Rod force, positive when the rod is pushed (compression) | N |
| F_N | Side thrust: force of the cylinder wall on the piston, at right angles to the stroke, positive toward the side the crank pin is on during the first half turn | N |
| F_T | Crank-pin effort: the part of the rod's push across the crank, counter-clockwise positive | N |
| F_R | Radial force: the part of the rod's push along the crank, positive toward the shaft | N |
| T | Crank torque, counter-clockwise positive | N·m |
| ωᵣₑᵥ | Reversal speed: the crank speed at which the piston effort is zero at a given angle | rad/s |

Other books use other names. The extended stop is the inner (or top) dead centre, and the folded stop is the outer (or bottom) dead centre. The crank-pin effort is the crank effort or tangential force, and the crank torque is the turning moment. The rod force is the thrust in the connecting rod, and the side thrust is the thrust on the cylinder wall.
<!-- /block -->

<!-- block: D01-C1 kind: concept figure: D01-FIG1 -->
### 1. The forces on the piston along the stroke
Meta: SSOT 3.2 C1; [Memory] statements: the piston equation F_P = F_L + W − F_I (2.4.4)

**In one line.** Along the stroke the piston feels the gas load, its weight (in an upright engine) and its inertia; what is left over is the piston effort.

The gas pushes the piston toward the shaft. In an upright engine the weight also acts along the stroke. In a horizontal engine it does not.

The piston also has mass, and it is speeding up or slowing down nearly all the time. Part of the push is used for that. We show this part as an extra force on the piston, the inertia force F_I.

What is left after all of these is the piston effort F_P. It is the push the piston passes to the rod along the line of stroke.

**Equations.**
- F_P = F_L + W − F_I (all along the stroke, toward the shaft positive, except F_I, which is positive away from the shaft)

**Example.** The engine rig at 30°, at 100 rad/s: the gas load is 1200 N and the inertia force is 324.8 N away from the shaft. The piston effort is 1200 − 324.8 = 875.2 N toward the shaft.

**Quick check.** At 30° on the engine rig, why is the piston effort less than the gas load? Options: (a) The rod is slanted. (b) Part of the gas load is used to change the piston's speed. (c) The weight pulls the piston back. Answer: (b). Replies: (a) Not quite. The slant matters later, for the rod force. Along the stroke it does not reduce the effort. (b) Right. The piston is still speeding up toward the shaft, and that takes part of the push. (c) Not quite. In a horizontal engine the weight acts across the stroke, not along it.

**Figure 2: Free body of the piston along the stroke.** Draw: the piston as a block on the line of stroke, the shaft off to the left, the engine rig at 30°. Three arrows along the stroke: "gas load on piston" toward the shaft; "inertia force" dashed, away from the shaft; "rod on piston", its part along the stroke, away from the shaft. Label each arrow with its name and value: 1200 N, 324.8 N, 875.2 N. **Text alternative:** The piston is pushed toward the shaft by 1200 N of gas. A dashed arrow of 324.8 N points away from the shaft: the share used to speed the piston up. Along the stroke the rod pushes back on the piston with 875.2 N, away from the shaft; this is equal and opposite to the piston effort that the piston passes to the rod.
<!-- /block -->

<!-- block: D01-C2 kind: concept figure: D01-FIG4 -->
### 2. The inertia force points against the acceleration, not the motion
Meta: SSOT 3.2 C2; [Memory] statements: misconception (b), "the inertia force opposes the acceleration"; misconception (f)

**In one line.** F_I = −m_R a: the inertia force points against the piston's acceleration, whichever way the piston is moving.

The piston stops at each end of the stroke and moves fastest in between. Its acceleration a is positive when it points away from the shaft.

At the extended stop the piston has just stopped. It is starting to move toward the shaft, so its acceleration points toward the shaft. The inertia force therefore points away from the shaft: it takes away from the gas load.

At the folded stop the piston is also at rest. Now its acceleration points away from the shaft, and the inertia force points toward the shaft: it adds to the gas load.

Where the piston is fastest, its acceleration is zero, and so is the inertia force. On the engine rig this happens at 75.14°.

**Equations.**
- F_I = −m_R a
- Exact: a = −r ω² [cos θ + (n² cos 2θ + sin⁴ θ) / √((n² − sin² θ)³)], with n = l / r
- Short form, approximate: a ≈ −r ω² (cos θ + cos 2θ / n)
- At the extended stop a = −r ω² (1 + r / l); at the folded stop a = +r ω² (1 − r / l)

Use the exact form unless a question asks for the short form.

**Example.** On the engine rig at 100 rad/s the inertia force is +411.4 N at the extended stop and −228.6 N at the folded stop. It is a little lower still, −229.7 N, near 155° and 205°. So the piston effort is largest there, 1430 N, and not at the folded stop, where it is 1429 N.

**Quick check.** The piston is at the folded stop, at rest for an instant. Which way does its inertia force point? Options: (a) Nowhere: the piston is not moving. (b) Toward the shaft. (c) Away from the shaft. Answer: (b). Replies: (a) Not quite. The piston is at rest, but its speed is changing. The inertia force follows the acceleration, not the speed. (b) Right. The acceleration points away from the shaft here, so the inertia force points toward it. (c) Not quite. That is the extended stop. At the folded stop the acceleration points away from the shaft.

**Figure 3: Inertia force against crank angle.** Draw: horizontal axis crank angle 0° to 360°, ticks every 30°; vertical axis inertia force F_I in N, positive away from the shaft. The engine rig curve at 100 rad/s. Mark +411.4 N at 0°, −228.6 N at 180°, −229.7 N at 154.8° and 205.2°, the zero crossings at 75.14° and 284.9°. A zero line drawn thicker. **Text alternative:** The inertia force is largest away from the shaft at the extended stop, 411.4 N, falls through zero at 75.14° and is −228.6 N at the folded stop. It is a little lower still, −229.7 N, near 155° and 205°. It returns through zero at 284.9° and back to 411.4 N at 360°.
<!-- /block -->

<!-- block: D01-C3 kind: concept -->
### 3. The weight in an upright engine
Meta: SSOT 3.2 C3; [Memory] statements: weight along the stroke m_R g sin β, across m_R g cos β (2.4.3); no figure

**In one line.** In an upright engine the weight acts along the stroke: it adds to the gas load when the cylinder is above the shaft and takes away from it when the cylinder is below.

With the cylinder above the shaft, the extended stop is at the top (top dead centre), and the weight of the piston pulls it down, toward the shaft. W = m_R g is then added to the gas load.

With the cylinder below the shaft, the weight pulls the piston away from the shaft. Then W = −m_R g.

In a horizontal engine the weight acts across the stroke. The cylinder wall carries it, and it does not change the piston effort.

**Equations.**
- Cylinder above: W = +m_R g; cylinder below: W = −m_R g; horizontal: W = 0 along the stroke
- g = 9.80665 m/s²

**Example.** For the engine rig's 0.8 kg, m_R g = 0.8 × 9.80665 = 7.845 N. That is small beside a gas load of 1200 N, but it is not zero.

**Quick check.** The cylinder is below the shaft. Does the weight add to the gas load or take away from it? Options: (a) It adds. (b) It takes away. (c) Neither. Answer: (b). Replies: (a) Not quite. Below the shaft, down is away from the shaft, and the gas load is positive toward it. (b) Right. The weight pulls the piston away from the shaft, against the gas load. (c) Not quite. In an upright engine the weight lies along the stroke.
<!-- /block -->

<!-- block: D01-C4 kind: concept -->
### 4. The rod pushes along its own length
Meta: SSOT 3.2 C4; [Memory] statements: the massless rod is a two-force member (2.4.5); figure D01-FIG2 (drawn in the Overview)

**In one line.** The rod can only push or pull along its own line, so the cylinder wall must push the piston sideways to keep it on its line.

The rod has pins at both ends and no mass. So the only forces on it are at its two pins, and they must lie along the rod. The rod force F_Q acts along the rod.

The rod is slanted by φ. Its push on the piston has a part along the stroke, which must balance the piston effort, and a part across the stroke. The cylinder wall pushes back on the piston with the side thrust F_N to balance that part.

**Equations.**
- sin φ = (r / l) sin θ
- F_Q = F_P / cos φ
- F_N = F_P tan φ (the wall on the piston)

**Example.** The engine rig at 30°: φ = 8.213°, so F_Q = 875.2 / cos 8.213° = 884.3 N and F_N = 875.2 × tan 8.213° = 126.3 N.

**Quick check.** At which crank angles is the rod force equal to the piston effort? Options: (a) At the two stops. (b) At 90°. (c) Never. Answer: (a). Replies: (a) Right. At the stops the rod lies along the stroke, φ = 0, and cos φ = 1. (b) Not quite. At 90° the rod slant is largest, so the rod force is most above the piston effort. (c) Not quite. Look at the two ends of the stroke.
<!-- /block -->

<!-- block: D01-C5 kind: concept figure: D01-FIG3 -->
### 5. At the crank pin: one part turns, one part only presses
Meta: SSOT 3.2 C5; [Memory] statements: F_T = F_Q sin(θ + φ), F_R = F_Q cos(θ + φ) (2.4.6)

**In one line.** At the crank pin the rod's push splits into a part across the crank, which turns the shaft, and a part along the crank, which only presses on the bearing.

The rod pushes on the crank pin with F_Q, along the rod. The angle between the rod and the crank is θ + φ.

The part across the crank is the crank-pin effort F_T. Only this part turns the shaft. The part along the crank is the radial force F_R. It presses the crank pin toward the shaft bearing, or outward away from it, and turns nothing.

Every arrow belongs to one body. The rod pushes on the crank pin; the crank pin pushes back on the rod with an equal and opposite force.

**Equations.**
- F_T = F_Q sin(θ + φ)
- F_R = F_Q cos(θ + φ), positive toward the shaft

**Example.** The engine rig at 30°: θ + φ = 38.213°, so F_T = 547.0 N across the crank and F_R = 694.8 N along the crank toward the shaft. Both act on the crank pin.

**Quick check.** The rod is pushed. Past θ + φ = 90°, which way does the radial force point? Options: (a) Toward the shaft. (b) Away from the shaft. (c) It is zero. Answer: (b). Replies: (a) Not quite. The cosine of an angle above 90° is negative, so F_R is negative. (b) Right. The rod's push now has a part pointing outward along the crank. (c) Not quite. It is zero only at exactly 90°.

**Figure 4: The rod's push on the crank pin, split in two.** Draw: the crank OA at 30° and the rod at A, the engine rig at 100 rad/s. An arrow "rod on crank pin" along the rod, pointing from B toward A, 884.3 N. Its two parts drawn dashed: "across the crank", 547.0 N, and "along the crank, toward O", 694.8 N. Label the angle θ + φ = 38.213° between crank and rod. **Text alternative:** The rod pushes on the crank pin along the rod with 884.3 N, at 38.213° to the crank. This push is drawn as two parts: 547.0 N at right angles to the crank, which turns it, and 694.8 N along the crank toward the shaft, which only loads the bearing.
<!-- /block -->

<!-- block: D01-C6 kind: concept figure: D01-FIG5 -->
### 6. Torque two ways
Meta: SSOT 3.2 C6; [Memory] statements: the virtual-work route T = F_P × (−dx/dθ) (2.4.7); misconception (a) "torque = gas force × crank radius"

**In one line.** The crank torque is the crank-pin effort times the crank radius, and it is also the piston effort times the torque arm: how far the piston moves for each radian of crank.

Route 1 follows the forces: T = F_T × r.

Route 2 follows the motion. When the crank turns a small angle, the piston moves a small distance. The work in on the piston equals the work out at the crank. So T = F_P × (distance the piston moves toward the shaft for one radian of crank). We call this distance the torque arm.

You can see it on the drawing. Extend the rod's line until it meets the line through the shaft centre O at right angles to the stroke, at a point M. The torque arm is the length OM. Count it as positive when M is on the side the crank pin is on during the first half turn, and negative when M is on the other side.

The two routes always give the same torque. At both stops the piston does not move at all for a small turn of the crank, so the torque arm is zero. However large the push, there is no torque.

**Equations.**
- T = F_T × r
- T = F_P × torque arm
- torque arm = −dx/dθ = r sin(θ + φ) / cos φ (the length OM)

**Example.** The engine rig at 30°: route 1, T = 547.0 × 0.040 = 21.88 N·m. Route 2, the torque arm is 0.040 × sin 38.213° / cos 8.213° = 0.02500 m, and T = 875.2 × 0.02500 = 21.88 N·m.

**Quick check.** Why is the torque zero at the extended stop, whatever the gas load? Options: (a) The gas load is zero there. (b) The piston does not move for a small turn of the crank. (c) The inertia force cancels the gas load. Answer: (b). Replies: (a) Not quite. The gas still pushes with its full load. (b) Right. The torque arm is zero, so the torque is zero. (c) Not quite. At 100 rad/s the effort on the engine rig is still 788.6 N there, yet the torque is zero.

**Figure 5: The torque arm against crank angle.** Draw: horizontal axis crank angle 0° to 360°, ticks every 30°; vertical axis torque arm in m. The engine rig curve: zero at 0° and 180°, greatest 0.04161 m at 75.14°, 0.040 m (the crank radius) at 90°, negative on 180° to 360°. A dotted horizontal line at the crank radius. **Text alternative:** The torque arm is zero at both stops. On the first half turn it rises to 0.04161 m at 75.14°, a little more than the crank of 0.040 m, and falls back to zero. On the second half turn it is the same shape below the axis, down to −0.04161 m.
<!-- /block -->

<!-- block: D01-C7 kind: concept figure: D01-FIG6 -->
### 7. The torque over a whole turn
Meta: SSOT 3.2 C7, 2.4.8, 2.4.10, 2.4.11; [Memory] statements: misconception (e) "a steady push keeps the crank going"; the short form is close for long rods

**In one line.** With the same gas load on both strokes and a modest speed, the torque drives the crank on the first half turn and resists it on the second, and a whole turn gives no net work.

On the first half turn, from 0° to 180°, the piston moves toward the shaft. A piston effort toward the shaft helps it, and the torque is positive: it drives the crank.

On the second half turn the piston moves away from the shaft. The same push now works against it, and the torque is negative: it resists.

This is the picture on the engine rig at 100 rad/s, where the piston effort points toward the shaft all the way round. At a much higher speed the inertia force can turn the effort, and then the torque changes sign as well.

On the engine rig the crank gains 96 J on the first half turn and gives back 96 J on the second. Over the turn the work is zero, and so is the mean torque.

A real engine works because the gas load changes from stroke to stroke. If the load turned round with the piston, pushing toward the shaft on the first half turn and away on the second, both halves would drive. On the engine rig that would give 192 J per turn.

There is also a short form of the torque. It uses only the first two terms of the piston motion and is labelled "approximate". On the engine rig it is never more than 0.2495 N·m from the exact torque.

**Equations.**
- Work from θa to θb = F_L × (x(θa) − x(θb)) − change of ½ m_R v², for a horizontal engine and a load that stays the same
- Short form, approximate: T ≈ F_P,short × r (sin θ + sin 2θ / (2n)), where F_P,short is the piston effort found with the short-form acceleration

**Example.** On the engine rig: +96 J from 0° to 180°, −96 J from 180° to 360°, 0 over the turn.

**Quick check.** At 270° on the engine rig at 100 rad/s, is the torque driving or resisting? Options: (a) Driving. (b) Resisting. (c) Zero. Answer: (b). Replies: (a) Not quite. At 270° the piston moves away from the shaft, against the piston effort. (b) Right. On the second half turn the torque arm is negative, and the effort is toward the shaft, so the torque is negative. (c) Not quite. The torque arm is zero only at the stops.

**Figure 6: The crank torque over one turn.** Draw: horizontal axis crank angle 0° to 360°, ticks every 30°, "extended stop" at 0° and 360°, "folded stop" at 180°; vertical axis torque T in N·m, −60 to +60. The engine rig at 100 rad/s (solid) and at rest (dotted). Shade 0° to 180° with hatching labelled "driving" and 180° to 360° with dots labelled "resisting". Mark the greatest torque 51.86 N·m at 88.0° and the most negative −51.86 N·m at 272.0°. **Text alternative:** The torque is zero at both stops. It is positive on the first half turn, up to 51.86 N·m near 88°, and negative on the second, down to −51.86 N·m near 272°. The two halves are mirror images, so the work over the turn is zero.
<!-- /block -->

<!-- block: D01-C8 kind: concept -->
### 8. The reversal speed
Meta: SSOT 3.2 C8, 2.4.9; [Memory] statements: inertia grows with the square of the speed; no figure

**In one line.** The inertia force grows with the square of the crank speed; where it pulls against the gas load, there is one speed at which it cancels the load completely.

At an angle where the piston accelerates toward the shaft, the inertia force takes away from a gas load that pushes toward the shaft. At low speed it takes a little; as the speed rises it takes more, in proportion to ω².

At one speed, the reversal speed ωᵣₑᵥ, it takes all of it. The piston effort is zero. Above that speed the effort changes sign: the rod is pulled, and the shaft drags the piston along.

Where the piston accelerates away from the shaft, the inertia force adds to such a load. When the gas load and weight push toward the shaft, no speed can make the effort zero there. And where the acceleration is zero, the speed does not change the effort at all.

**Equations.**
- F_P = (F_L + W) + m_R × (d²x/dθ²) × ω², where d²x/dθ² = a / ω²
- ωᵣₑᵥ = √(−(F_L + W) / (m_R × d²x/dθ²)), only where the inside of the root is positive

**Example.** At the extended stop of the engine rig, ωᵣₑᵥ = 170.8 rad/s. At 120° the piston accelerates away from the shaft, so there is no reversal speed.

**Quick check.** At 1.1 times the reversal speed, what is the piston effort? Options: (a) Zero. (b) A little more than the gas load. (c) A little less than zero: the rod is pulled. Answer: (c). Replies: (a) Not quite. It is zero only at the reversal speed itself. (b) Not quite. Above the reversal speed the inertia takes more than the whole load. (c) Right. On the engine rig it is −252.0 N: the rod is pulled.
<!-- /block -->

## Experiment

<!-- block: D01-A001 kind: activity -->
### Activity 1. Where the torque comes from
Meta: mode Guided; preset r 0.040 m, l 0.140 m, m_R 0.8 kg, ω 0 rad/s, F_L 1200 N (force form), β 0 (horizontal), cursor θ 0°, paused; handle: the crank-angle cursor, 0° to 180°; SSOT 3.3

**Start.** The crank of the engine rig is stopped. The gas load of 1200 N stays on. You turn the crank by hand.

**Predict (not marked).** At which crank angle will the same push give the most torque: 45°, about 75°, 90° or 135°?

**Do.** Move the crank angle slowly from one end of the stroke to the other.

**Look for.** The torque readout, how far the piston moves as you turn the crank a little, and the two parts of the rod's push on the crank pin.

**What you should see.** The torque is zero at both ends. It is largest near 75°, 49.93 N·m, not at 90°: near 75° the piston moves farthest for each bit the crank turns, 0.04161 m per radian, a little more than the crank. At the two ends the crank-pin effort is zero, and the whole push of the rod goes along the crank. At 90° the crank-pin effort is 1200 N, and 357.8 N of the rod's push points outward along the crank.

**Why.** At rest the piston effort equals the gas load, so the torque is the gas load times the torque arm, and the torque arm is longest near 75°. Only the part of the rod's push across the crank turns the shaft.

**More.** The torque arm curve (Figure 5), and the torque found as F_T × r and as F_P × torque arm side by side: they agree at every angle. The force arrows show which body each force acts on.
<!-- /block -->

<!-- block: D01-A002 kind: activity -->
### Activity 2. What the piston's mass takes away
Meta: mode Guided; preset r 0.040 m, l 0.140 m, m_R 0.8 kg, ω 100 rad/s, F_L 1200 N, β 0, cursor θ 0°, paused; the screen opens at ω = 0, so that nothing answers the guess on entry (SSOT 5.5-F44); handle: crank speed in steps 0, 50, 100, 150, 200 rad/s, then free; SSOT 3.3

**Start.** The crank of the engine rig is at the extended end, where the crank and rod lie in one line. It is not turning yet.

**Predict (not marked).** The crank now turns fast. At the extended end, will the push on the crank pin be more than, equal to or less than the gas load? Then: find the speed at which the rod stops pushing.

**Do.** The speed starts at 0. Raise it in steps to 200 rad/s. Then move the speed until the piston effort changes sign. Under More, “At the reversal speed” sets the speed where it is zero.

**Look for.** The piston effort at the extended end, and the dashed inertia arrow.

**What you should see.** At the extended end the piston effort falls from 1200 N to 1097 N, 788.6 N, 274.3 N and then −445.7 N at 200 rad/s: the rod is pulled. It reverses at 170.8 rad/s (1631 rev/min). Near 75° the torque stays 49.93 N·m at every speed, because the piston is not speeding up or slowing down there.

**Why.** At the extended end the piston accelerates toward the shaft, so its inertia force points away from the shaft and grows with ω².

**More.** The inertia force arrow, and a check at 0.9 and 1.1 times the reversal speed: +228.0 N and −252.0 N.
<!-- /block -->

<!-- block: D01-A003 kind: activity -->
### Activity 3. Stand the engine upright, and try the short form
Meta: mode Explore; preset r 0.040 m, l 0.140 m, m_R 0.8 kg, ω 100 rad/s, F_L 1200 N, β 0 then +90 and −90, cursor θ 0°, paused, short-form overlay off; handles: orientation choice, short-form switch; SSOT 3.3

**Start.** The engine rig lies horizontal.

**Predict (not marked).** With the cylinder above the shaft, will the reversal speed be higher or lower?

**Do.** Choose "cylinder above" and read the reversal speed at the extended end; choose "cylinder below" and read it again. Then switch on the approximate curve.

**Look for.** The reversal speed, and the gap between the exact and the dashed approximate torque curves.

**What you should see.** With the cylinder above the shaft the reversal speed rises to 171.3 rad/s; below, it falls to 170.2 rad/s. The approximate torque is never more than 0.25 N·m from the exact one here.

**Why.** Above the shaft the weight adds to the gas load, so more inertia is needed to cancel it. The short form leaves out small terms that shrink as the rod gets longer compared with the crank.

**More.** The upright drawing is the same engine turned by 90°; the error curve between the exact and the approximate torque.
<!-- /block -->

## Solved problems

<!-- block: D01-P001 kind: worked figure: D01-FIG7 -->
### Worked example 1. Upright engine: inertia force and piston effort
Meta: objective O1; fixture D01-F3; SSOT 3.4; the short form gives F_I = 647.1 N (d01:L1656)

**Problem.** An upright single-cylinder engine has its cylinder above the shaft. Find the inertia force and the piston effort when the crank is 40° from the extended stop (top dead centre in this engine). Use the exact acceleration.

**Given.**
- crank radius r = 0.060 m (60 mm)
- rod length l = 0.240 m (240 mm)
- reciprocating mass m_R = 1.5 kg
- crank speed 900 rev/min
- crank angle θ = 40°
- gas pressure 0.70 MPa (gauge) on a bore of 0.090 m (90 mm)

**Find.**
- Inertia force F_I, positive away from the shaft — **answer 650.7 N** · tolerance within 0.5 N + 0.5 % <!-- field: inertiaForce; digits: 4; source: d01:L426 -->
- Piston effort F_P, positive toward the shaft — **answer 3817 N** · tolerance within 0.5 N + 0.2 % <!-- field: pistonEffort; digits: 4; source: d01:L427 -->

**Solution.**
1. Crank speed: ω = 900 × 2π / 60 = 94.25 rad/s.
2. Piston area: A = π × (0.090)² / 4 = 0.0063617 m².
3. Gas load: F_L = 0.70 MPa × 0.0063617 m² = 4453 N toward the shaft.
4. The cylinder is above, so the weight pushes toward the shaft: W = 1.5 × 9.80665 = 14.71 N.
5. From the exact acceleration formula with n = 4: a = −433.8 m/s², toward the shaft.
6. Inertia force: F_I = −m_R a = +650.7 N, away from the shaft, against the gas load.
7. Piston effort: F_P = 4453 + 14.71 − 650.7 = 3817 N toward the shaft.

**Check.** The piston is speeding up toward the shaft at 40°, so the inertia force must take away from the gas load. It does: the effort is less than the gas load.

**Figure 7: The forces along the stroke of the upright engine.** Draw: the upright engine with its cylinder above the shaft, crank at 40°; on the piston, the arrows "gas load" 4453 N and "weight" 14.71 N pointing down, and "inertia force" 650.7 N dashed, pointing up. **Text alternative:** In the upright engine at 40° the piston is pushed down, toward the shaft, by 4453 N of gas and 14.71 N of weight. A dashed inertia arrow of 650.7 N points up. The piston passes 3817 N down to the rod.
<!-- /block -->

<!-- block: D01-P002 kind: practice -->
### Practice 1. Horizontal engine near the folded end
Meta: objective O1; fixture D01-F10; SSOT 3.4; the short form gives F_I = −863.6 N, outside the tolerance (d01:L1660)

**Problem.** A horizontal engine runs at 1500 rev/min. Find the inertia force and the piston effort when the crank is at 135°. Use the exact acceleration.

**Given.**
- crank radius r = 0.045 m (45 mm)
- rod length l = 0.180 m (180 mm)
- reciprocating mass m_R = 1.1 kg
- crank speed 1500 rev/min
- crank angle θ = 135°
- gas pressure 0.40 MPa (gauge) on a bore of 0.080 m (80 mm)

**Find.**
- Inertia force F_I, positive away from the shaft — **answer −858.6 N** · tolerance within 0.5 N + 0.5 % <!-- field: inertiaForce; digits: 4; source: d01:L671 -->
- Piston effort F_P, positive toward the shaft — **answer 2869 N** · tolerance within 0.5 N + 0.5 % <!-- field: pistonEffort; digits: 4; source: d01:L672 -->

**Hints.**
1. Past about 77° the piston is slowing down as it nears the folded end. Which way is its acceleration?
2. The acceleration points away from the shaft, so the inertia force points toward it.
3. Here the inertia force adds to the gas load.

**Feedback.**
- Inertia force F_I, otherwise: "Find the acceleration first, then multiply by −m_R. Keep the sign. Check that you used the exact acceleration, not the short form." <!-- field: inertiaForce -->
- slip 858.6 N (inertia force): "The size is right but the sign is not. The piston accelerates away from the shaft here, so the inertia force points toward it." <!-- field: inertiaForce -->
- Piston effort F_P, otherwise: "Start from the gas load, add the weight along the stroke (none here), then subtract the inertia force with its sign. Check that you used the exact acceleration, not the short form." <!-- field: pistonEffort -->
- slip 1152 N (piston effort): "The inertia force was taken away from the gas load. Here it points toward the shaft, so it adds." <!-- field: pistonEffort -->

**Full solution.**
1. Crank speed: ω = 1500 × 2π / 60 = 157.08 rad/s.
2. Piston area: A = π × (0.080)² / 4 = 0.0050265 m².
3. Gas load: F_L = 0.40 MPa × 0.0050265 m² = 2010.6 N toward the shaft.
4. The engine is horizontal, so there is no weight along the stroke.
5. From the exact acceleration formula with n = 4: a = +780.57 m/s², away from the shaft.
6. Inertia force: F_I = −1.1 × 780.57 = −858.6 N, toward the shaft.
7. Piston effort: F_P = 2010.6 − (−858.6) = 2869 N toward the shaft.

**After a right answer.** Near the folded end the piston's inertia helps the gas. The rod now carries more than the gas load.
<!-- /block -->

<!-- block: D01-P003 kind: worked figure: D01-FIG8 -->
### Worked example 2. The four forces of an upright engine
Meta: objective O2; fixture D01-F3; SSOT 3.4

**Problem.** An upright engine with its cylinder above the shaft has a crank of 0.060 m and a rod of 0.240 m. At a crank angle of 40° its piston effort is 3817.2 N toward the shaft. Find the rod force, the side thrust, the crank-pin effort and the radial force, and say which body each acts on.

**Given.**
- crank radius r = 0.060 m (60 mm)
- rod length l = 0.240 m (240 mm)
- crank angle θ = 40°
- piston effort F_P = 3817.2 N toward the shaft

**Find.**
- Rod force F_Q, compression positive — **answer 3867 N** · tolerance within 0.5 N + 0.5 % <!-- field: rodForce; digits: 4; source: d01:L428 -->
- Side thrust F_N, wall on piston — **answer 621.5 N** · tolerance within 0.5 N + 0.5 % <!-- field: sideThrust; digits: 4; source: d01:L429 -->
- Crank-pin effort F_T — **answer 2930 N** · tolerance within 0.5 N + 0.5 % <!-- field: crankPinEffort; digits: 4; source: d01:L431 -->
- Radial force F_R, toward the shaft positive — **answer 2525 N** · tolerance within 0.5 N + 0.5 % <!-- field: radialForce; digits: 4; source: d01:L432 -->

**Solution.**
1. Rod slant: sin φ = (60 / 240) × sin 40° = 0.16070, so φ = 9.247°.
2. Rod force: F_Q = 3817.2 / cos 9.247° = 3817.2 / 0.98700 = 3867.5 N, compression.
3. The rod pushes on the piston and on the crank pin with this force.
4. Side thrust: F_N = 3817.2 × tan 9.247° = 621.5 N, the wall on the piston.
5. It acts at right angles to the stroke, toward the side the crank pin is on.
6. At the crank pin the angle between crank and rod is θ + φ = 49.247°.
7. Crank-pin effort: F_T = 3867.5 × sin 49.247° = 2930 N across the crank.
8. Radial force: F_R = 3867.5 × cos 49.247° = 2525 N along the crank, toward the shaft.

**Check.** F_T² + F_R² should equal F_Q²: the two parts rebuild the rod's push.

**Figure 8: The four forces.** Draw: the upright engine at 40°; at the piston the rod's push along the rod and "wall on piston" across the stroke; at the crank pin "rod on crank pin" with its two parts, across and along the crank, dashed. **Text alternative:** The rod pushes the piston and the crank pin with 3867 N. The wall pushes the piston sideways with 621.5 N, toward the crank pin's side. At the crank pin the rod's push has 2930 N across the crank and 2525 N along the crank toward the shaft.
<!-- /block -->

<!-- block: D01-P004 kind: practice -->
### Practice 2. The four forces near the folded end
Meta: objective O2; fixture D01-F10; SSOT 3.4

**Problem.** A horizontal engine has a crank of 0.045 m and a rod of 0.180 m. At a crank angle of 135° its piston effort is 2869 N toward the shaft. Find the rod force, the side thrust, the crank-pin effort and the radial force. Say which way the radial force points.

**Given.**
- crank radius r = 0.045 m (45 mm)
- rod length l = 0.180 m (180 mm)
- crank angle θ = 135°
- piston effort F_P = 2869 N toward the shaft

**Find.**
- Rod force F_Q, compression positive — **answer 2915 N** · tolerance within 0.5 N + 0.5 % <!-- field: rodForce; digits: 4; source: d01:L673 -->
- Side thrust F_N, wall on piston — **answer 515.3 N** · tolerance within 0.5 N + 0.5 % <!-- field: sideThrust; digits: 4; source: d01:L674 -->
- Crank-pin effort F_T — **answer 1664 N** · tolerance within 0.5 N + 0.5 % <!-- field: crankPinEffort; digits: 4; source: d01:L676 -->
- Radial force F_R, toward the shaft positive — **answer −2393 N** · tolerance within 0.5 N + 0.5 % <!-- field: radialForce; digits: 4; source: d01:L677 -->

**Hints.**
1. Find the rod slant φ from sin φ = (r / l) sin θ.
2. The rod force and the side thrust come from F_P and φ only.
3. Check the sign of cos(θ + φ) before you name the direction of the radial force.

**Feedback.**
- Rod force F_Q, otherwise: "Divide the piston effort by cos φ, where φ is the rod slant." <!-- field: rodForce -->
- Side thrust F_N, otherwise: "Multiply the piston effort by tan φ, using the rod slant." <!-- field: sideThrust -->
- slip −2869 N (side thrust): "This used the crank angle, 135°, instead of the rod slant. Use φ = 10.182°." <!-- field: sideThrust -->
- Crank-pin effort F_T, otherwise: "Multiply the rod force by sin(θ + φ)." <!-- field: crankPinEffort -->
- Radial force F_R, otherwise: "Multiply the rod force by cos(θ + φ), and keep the sign." <!-- field: radialForce -->
- slip 2393 N (radial force): "The size is right but the direction is not. θ + φ is more than 90°, so the rod pushes the pin outward, away from the shaft." <!-- field: radialForce -->

**Full solution.**
1. Rod slant: sin φ = (45 / 180) × sin 135° = 0.17678, so φ = 10.182°.
2. Rod force: F_Q = 2869 / 0.98425 = 2915 N, compression.
3. Side thrust: F_N = 2869 × tan 10.182° = 515.3 N, the wall on the piston.
4. At the crank pin, θ + φ = 145.18°.
5. Crank-pin effort: F_T = 2915 × sin 145.18° = 1664 N across the crank.
6. Radial force: F_R = 2915 × cos 145.18° = −2393 N.
7. The minus sign means 2393 N along the crank, away from the shaft.

**After a right answer.** Past θ + φ = 90° the rod's push presses the crank pin outward along the crank.
<!-- /block -->

<!-- block: D01-P005 kind: worked figure: D01-FIG9 -->
### Worked example 3. Double-acting cylinder: torque two ways
Meta: objective O3; fixture D01-F4; SSOT 3.4; the double-acting gas load is shown for reference only (no practice or assessment item uses it)

**Problem.** A horizontal double-acting engine has gas on both sides of the piston. The head side is the side away from the crank. On the crank side a piston rod passes through the cylinder cover. Find the crank torque two ways, and by the short form. The double-acting gas load is shown here for reference; the practice problems and questions use gas on one side only.

**Given.**
- crank radius r = 0.100 m (100 mm)
- rod length l = 0.300 m (300 mm)
- bore 0.150 m (150 mm); piston rod 0.030 m (30 mm)
- pressure 0.50 MPa (gauge) on the head side, 0.10 MPa (gauge) on the crank side
- reciprocating mass m_R = 12 kg
- crank speed 240 rev/min; crank angle θ = 60°

**Find.**
- Crank torque T, counter-clockwise positive — **answer 700.2 N·m** · tolerance within 0.05 N·m + 0.5 % <!-- field: torque; digits: 4; source: d01:L518 -->
- Crank torque by the short form (approximate) — **answer 695.8 N·m** · tolerance within 0.05 N·m + 0.5 % <!-- field: torqueShort; digits: 4; source: d01:L523 -->

**Solution.**
1. Head-side area: π × (0.150)² / 4 = 0.017671 m².
2. Crank-side area, less the piston rod: π × ((0.150)² − (0.030)²) / 4 = 0.016965 m².
3. Gas load: F_L = 0.50 MPa × 0.017671 m² − 0.10 MPa × 0.016965 m² = 7139 N toward the shaft.
4. Crank speed: ω = 240 × 2π / 60 = 25.13 rad/s.
5. From the exact acceleration formula: a = −21.09 m/s², so F_I = +253.0 N, away from the shaft.
6. Piston effort: F_P = 7139 − 253.0 = 6886 N toward the shaft.
7. Route 1: φ = 16.779°, so θ + φ = 76.779° and F_Q = 6886 / cos 16.779° = 7192 N.
8. Crank-pin effort F_T = 6886 × sin 76.779° / cos 16.779° = 7002 N; torque T = 7002 × 0.100 = 700.2 N·m.
9. Route 2: the torque arm is 0.100 × sin 76.779° / cos 16.779° = 0.10168 m.
10. T = 6886 × 0.10168 = 700.2 N·m: the same as route 1.
11. Short form (approximate): the short-form acceleration gives F_I ≈ +252.7 N, so F_P ≈ 7139.3 − 252.7 = 6886.6 N.
12. The short arm is 0.100 × (sin 60° + sin 120° / 6) = 0.10104 m.
13. T ≈ 6886.6 × 0.10104 = 695.8 N·m, which is 0.626 % low.

**Check.** The torque is positive, so the gas drives the crank: on the first half turn the piston moves toward the shaft.

**Figure 9: The torque arm of the worked engine.** Draw: the crank at 60°, the rod, and the rod's line extended to meet, at M, the line through O at right angles to the stroke; mark the length OM. **Text alternative:** With the 100 mm crank at 60° and the 300 mm rod, the rod's line meets the line through the shaft centre at M, 0.1017 m from O. The piston effort of 6886 N times this torque arm gives 700.2 N·m.
<!-- /block -->

<!-- block: D01-P006 kind: practice -->
### Practice 3. Cylinder below the shaft, at 250°
Meta: objective O3; fixture D01-F11; SSOT 3.4; the short form, −30.70 N·m (d01:L725), still passes; −31 (two figures) is rejected; the short acceleration with the exact arm, −30.58 N·m (d01:L1665), is rejected

**Problem.** An engine has its cylinder below the shaft. Find the crank torque two ways, and say whether the gas is driving the crank. Use the exact acceleration. Give the torque to three figures or more.

**Given.**
- crank radius r = 0.035 m (35 mm)
- rod length l = 0.125 m (125 mm)
- reciprocating mass m_R = 0.6 kg
- crank speed 2400 rev/min; crank angle θ = 250°
- gas load F_L = 300 N toward the shaft

**Find.**
- Crank torque T, counter-clockwise positive — **answer −30.79 N·m** · tolerance within 0.05 N·m + 0.2 % <!-- field: torque; digits: 4; source: d01:L720 -->
- Is the gas driving the crank here? — choice: (a) yes, the gas is driving the crank and the torque is counter-clockwise (b) no, the crank is driving the piston and the torque is clockwise ; **correct (b)** <!-- field: driving -->

**Hints.**
1. On the second half turn the piston moves away from the shaft.
2. The cylinder is below the shaft, so the weight pulls the piston away from the shaft.
3. Keep the sign of the torque arm.

**Feedback.**
- Crank torque T, otherwise: "Find the piston effort with the weight and the inertia force, then multiply by the torque arm with its sign. Check that you used the exact acceleration, not the short form." <!-- field: torque -->
- slip 30.79 N·m (crank torque): "The size is right but the sign is not. On the second half turn the torque arm is negative." <!-- field: torque -->
- slip −30.96 N·m (crank torque): "The weight was left out. With the cylinder below, W = −m_R g along the stroke." <!-- field: torque -->
- Is the gas driving the crank, (a): "Not quite. The torque is clockwise here, against the crank's turning." <!-- field: driving -->

**Full solution.**
1. Crank speed: ω = 2400 × 2π / 60 = 251.33 rad/s.
2. Weight: the cylinder is below, so W = −0.6 × 9.80665 = −5.884 N.
3. From the exact acceleration formula: a = +1242 m/s², so F_I = −745.2 N, toward the shaft.
4. Piston effort: F_P = 300 − 5.884 + 745.2 = 1039 N toward the shaft.
5. Route 2: the torque arm is −0.029625 m, negative because the piston moves away from the shaft.
6. T = (300 − 5.884 + 745.2) × (−0.029625) = −30.79 N·m.
7. Route 1: φ = −15.255°, θ + φ = 234.75° and F_Q = 1039 / cos 15.255° = 1077 N.
8. F_T = (300 − 5.884 + 745.2) × sin 234.75° / cos 15.255° = −879.7 N, and T = −879.7 × 0.035 = −30.79 N·m.
9. Short form (approximate): a ≈ +1230.3 m/s², so F_P ≈ 300 − 5.884 + 738.2 = 1032.3 N. The short arm is −0.029740 m, so T ≈ 1032.3 × (−0.029740) = −30.70 N·m.

**After a right answer.** The torque is clockwise: the crank pushes the piston down, away from the shaft, against the gas. A load that is the same on both strokes always resists on the return.
<!-- /block -->

<!-- block: D01-P007 kind: worked figure: D01-FIG10 -->
### Worked example 4. The reversal speed of the engine rig
Meta: objective O4; fixtures D01-F5a, D01-F5d, D01-F5e; SSOT 3.4

**Problem.** Take the engine rig. Find the speed at which the piston effort reverses at the extended stop, and check it. Find the speed also at 60°. Is there such a speed at 120°? Use the exact acceleration.

**Given.**
- crank radius r = 0.040 m (40 mm); rod length l = 0.140 m (140 mm)
- reciprocating mass m_R = 0.8 kg
- gas load F_L = 1200 N; horizontal engine

**Find.**
- Reversal speed at the extended stop — **answer 170.8 rad/s** · tolerance within 0.05 rad/s + 0.5 % <!-- field: reversalSpeed; digits: 4; source: d01:L533 -->
- The same in rev/min — **answer 1631 rev/min** · tolerance within 0.5 % <!-- field: reversalRpm; digits: 4; source: d01:L533 -->
- Reversal speed at 60° — **answer 323.9 rad/s** · tolerance within 0.05 rad/s + 0.5 % <!-- field: reversalSpeed60; digits: 4; source: d01:L548 -->
- Is there a reversal speed at 120°? — choice: (a) yes (b) no ; **correct (b)** <!-- field: at120 -->

**Solution.**
1. At the extended stop, d²x/dθ² = −r (1 + r / l) = −0.051429 m.
2. Set F_P = 1200 + 0.8 × (−0.051429) × ω² = 0, with m_R × d²x/dθ² = −0.041143 kg·m.
3. So ωᵣₑᵥ = √(1200 / 0.041143) = 170.8 rad/s, which is 1631 rev/min.
4. Check at 0.9 ωᵣₑᵥ: F_P = 1200 × (1 − 0.81) = +228.0 N.
5. Check at 1.1 ωᵣₑᵥ: F_P = 1200 × (1 − 1.21) = −252.0 N: the rod is pulled.
6. At 60° the exact acceleration gives d²x/dθ² = a / ω² = −0.014295 m.
7. So m_R × d²x/dθ² = −0.011436 kg·m, and ωᵣₑᵥ = √(1200 / 0.011436) = 323.9 rad/s.
8. It is higher than at the stop, because the piston accelerates less toward the shaft at 60°.
9. At 120°, d²x/dθ² = +0.025705 m: the piston accelerates away from the shaft.
10. Its inertia force then points toward the shaft and adds to the gas load, so no speed gives zero.

**Check.** Just below the reversal speed the effort keeps the sign of the gas load; just above, it changes sign.

**Figure 10: Piston effort against crank speed.** Draw: horizontal axis crank speed 0 to 350 rad/s, vertical axis piston effort in N; two curves, the extended stop (solid) and 60° (dashed), both starting at 1200 N. Mark the points at 153.7, 170.8 and 187.9 rad/s on the solid curve and at 323.9 rad/s on the dashed one. **Text alternative:** Two falling curves start at 1200 N at rest. At the extended stop the effort is 228.0 N at 153.7 rad/s, zero at 170.8 rad/s and −252.0 N at 187.9 rad/s. At 60° it falls more slowly and reaches zero at 323.9 rad/s.
<!-- /block -->

<!-- block: D01-P008 kind: practice -->
### Practice 4. Reversal speed and rod force at 20°
Meta: objective O4; fixture D01-F12; SSOT 3.4; the short form gives a rod force of −777.5 N, outside the tolerance (d01:L1676)

**Problem.** (a) Find the speed at which the piston effort reverses when the crank is at 20°. (b) At 1500 rev/min, find the piston effort and the rod force at the same angle. Use the exact acceleration.

**Given.**
- crank radius r = 0.050 m (50 mm); rod length l = 0.200 m (200 mm)
- reciprocating mass m_R = 1.2 kg
- gas load F_L = 900 N; horizontal engine
- crank angle θ = 20°

**Find.**
- Reversal speed at 20° — **answer 115.0 rad/s** · tolerance within 0.05 rad/s + 0.5 % <!-- field: reversalSpeed; digits: 4; source: d01:L770 -->
- The same in rev/min — **answer 1098 rev/min** · tolerance within 0.5 % <!-- field: reversalRpm; digits: 4; source: d01:L770 -->
- Piston effort at 1500 rev/min, toward the shaft positive — **answer −778.1 N** · tolerance within 0.5 N + 0.5 % <!-- field: pistonEffort; digits: 4; source: d01:L1102 -->
- Rod force at 1500 rev/min, compression positive — **answer −781.0 N** · tolerance within 0.5 N + 0.2 % <!-- field: rodForce; digits: 4; source: d01:L1103 -->

**Hints.**
1. Find d²x/dθ² at 20°: it is the exact acceleration divided by ω².
2. Set the piston effort to zero and solve for ω².
3. Above the reversal speed the effort changes sign.

**Feedback.**
- Reversal speed, otherwise: "Solve 900 + m_R × (d²x/dθ²) × ω² = 0 for ω. Check that you used the exact acceleration, not the short form." <!-- field: reversalSpeed -->
- slip 126.3 rad/s (reversal speed): "This used −r cos θ for d²x/dθ². The exact value has a rod part as well." <!-- field: reversalSpeed -->
- Piston effort, otherwise: "Put ω = 157.08 rad/s into F_P = F_L + m_R × (d²x/dθ²) × ω². Check that you used the exact acceleration, not the short form." <!-- field: pistonEffort -->
- Rod force, otherwise: "Divide the piston effort by cos φ, and keep the sign. Check that you used the exact acceleration, not the short form." <!-- field: rodForce -->
- slip −778.1 N (rod force): "This is close to the piston effort. The rod is slanted, so divide by cos φ. Check also that you used the exact acceleration, not the short form." <!-- field: rodForce -->

**Full solution.**
1. From the exact acceleration formula at 20°: d²x/dθ² = a / ω² = −0.056677 m.
2. So m_R × d²x/dθ² = −0.068012 kg·m.
3. ωᵣₑᵥ = √(900 / 0.068012) = 115.0 rad/s, which is 1098 rev/min.
4. At 1500 rev/min, ω = 157.08 rad/s, above the reversal speed.
5. F_P = 900 − 0.068012 × (157.08)² = −778.1 N.
6. The rod slant gives cos φ = 0.99634, so F_Q = −778.14 / 0.99634 = −781.0 N.
7. Both are negative: the rod is pulled, and the shaft drags the piston.

**After a right answer.** At 1500 rev/min this engine is past its reversal speed at 20°, so its rod is in tension there.
<!-- /block -->

## Assessment

<!-- block: D01-P101 kind: item lo: O1 -->
### Question 1. Inertia force and piston effort at the extended stop
Meta: objective O1; fixture D01-F13; SSOT 3.5

**Problem.** A horizontal engine runs at 3000 rev/min with a gas load of 800 N toward the shaft. Find the inertia force and the piston effort at the extended stop, with their directions.

**Given.**
- crank radius r = 0.030 m (30 mm); rod length l = 0.120 m (120 mm)
- reciprocating mass m_R = 0.5 kg
- crank speed 3000 rev/min; crank angle 0° (extended stop)
- gas load F_L = 800 N toward the shaft

**Find.**
- Inertia force F_I, positive away from the shaft — **answer 1851 N** · tolerance within 0.5 N + 0.5 % <!-- field: inertiaForce; digits: 4; source: d01:L796 -->
- Piston effort F_P, positive toward the shaft — **answer −1051 N** · tolerance within 0.5 N + 0.5 % <!-- field: pistonEffort; digits: 4; source: d01:L797 -->

Meta: hints are not shown before the first Check of this item; after a wrong Check they are offered one at a time, with retry without penalty.
**Hints.**
1. At the extended stop the acceleration is −r ω² (1 + r / l).
2. The inertia force is −m_R a.

**Feedback.**
- Inertia force F_I, otherwise: "Find the acceleration at the stop, then multiply by −m_R." <!-- field: inertiaForce -->
- slip 1480 N (inertia force): "At the extended stop the piston's acceleration is r ω² (1 + r / l). The rod's part was left out." <!-- field: inertiaForce -->
- Piston effort F_P, otherwise: "Subtract the inertia force from the gas load, with signs." <!-- field: pistonEffort -->
- slip −680.4 N (piston effort): "At the extended stop the piston's acceleration is r ω² (1 + r / l). The rod's part was left out." <!-- field: pistonEffort -->

**Full solution.**
1. Crank speed: ω = 3000 × 2π / 60 = 314.16 rad/s.
2. At the extended stop, d²x/dθ² = −r (1 + r / l) = −0.0375 m.
3. Acceleration: a = −3701.1 m/s², toward the shaft.
4. Inertia force: F_I = −0.5 × (−3701.1) = +1850.6 N, away from the shaft.
5. Piston effort: F_P = 800 − 1850.6 = −1050.6 N: the rod is pulled.

**After a right answer.** At this speed the piston's inertia is more than twice the gas load at the stop.
<!-- /block -->

<!-- block: D01-P102 kind: item lo: O1 -->
### Question 2. Upright engine with no gas load
Meta: objective O1; fixture D01-F14; SSOT 3.5; the short form gives F_P = 1285 N, outside the tolerance (d01:L1672)

**Problem.** An upright engine has its cylinder above the shaft. There is no gas load. The crank is 210° from the extended stop (top dead centre in this engine). Which way does the inertia force act on the piston? Find the piston effort. Use the exact acceleration.

**Given.**
- crank radius r = 0.055 m (55 mm); rod length l = 0.200 m (200 mm)
- reciprocating mass m_R = 2.0 kg
- crank speed 1200 rev/min; crank angle θ = 210°
- gas load F_L = 0

**Find.**
- Direction of the inertia force on the piston — choice: (a) toward the shaft (b) away from the shaft ; **correct (a)** <!-- field: direction -->
- Piston effort F_P, positive toward the shaft — **answer 1276 N** · tolerance within 0.5 N + 0.5 % <!-- field: pistonEffort; digits: 4; source: d01:L840 -->

Meta: hints are not shown before the first Check of this item; after a wrong Check they are offered one at a time, with retry without penalty.
**Hints.**
1. Just past the folded stop, which way is the piston accelerating?
2. The cylinder is above the shaft. What does the weight do?

**Feedback.**
- Direction of the inertia force, (b): "Not quite. Near the folded stop the piston accelerates away from the shaft, so its inertia force points toward it." <!-- field: direction -->
- Piston effort F_P, otherwise: "Add the weight along the stroke, then subtract the inertia force with its sign. Check that you used the exact acceleration, not the short form." <!-- field: pistonEffort -->
- slip 1256 N (piston effort): "The cylinder is above the shaft, so the weight, 19.61 N, also pushes toward it." <!-- field: pistonEffort -->

**Full solution.**
1. Crank speed: ω = 1200 × 2π / 60 = 125.66 rad/s.
2. From the exact acceleration formula: a = +628.11 m/s², away from the shaft.
3. Inertia force: F_I = −2.0 × 628.11 = −1256.2 N, toward the shaft.
4. Weight along the stroke: W = 2.0 × 9.80665 = 19.61 N toward the shaft.
5. Piston effort: F_P = 0 + 19.61 + 1256.2 = 1276 N toward the shaft.

**After a right answer.** With no gas at all, the piston still loads the rod: its own inertia and weight do it.
<!-- /block -->

<!-- block: D01-P103 kind: item lo: O2 -->
### Question 3. Rod force and side thrust at rest
Meta: objective O2; fixture D01-F15; SSOT 3.5

**Problem.** An engine is at rest with a gas load on the piston. Find the rod force and the side thrust. Which body does the side thrust act on, and which way does it point?

**Given.**
- crank radius r = 0.050 m (50 mm); rod length l = 0.175 m (175 mm)
- at rest; crank angle θ = 50°
- gas load F_L = 2400 N toward the shaft

**Find.**
- Rod force F_Q, compression positive — **answer 2460 N** · tolerance within 0.5 N + 0.5 % <!-- field: rodForce; digits: 4; source: d01:L882 -->
- Side thrust F_N — **answer 538.3 N** · tolerance within 0.5 N + 0.5 % <!-- field: sideThrust; digits: 4; source: d01:L883 -->
- The side thrust acts — choice: (a) on the crank pin, from the rod, along the crank toward the shaft (b) on the piston, from the cylinder wall, at right angles to the stroke, away from the crank pin's side (c) on the piston, from the cylinder wall, at right angles to the stroke, toward the crank pin's side ; **correct (c)** <!-- field: body -->

Meta: hints are not shown before the first Check of this item; after a wrong Check they are offered one at a time, with retry without penalty.
**Hints.**
1. At rest the piston effort equals the gas load.
2. Find the rod slant φ, not the crank angle.

**Feedback.**
- Rod force F_Q, otherwise: "Divide the piston effort by cos φ, using the rod slant." <!-- field: rodForce -->
- Side thrust F_N, otherwise: "Multiply the piston effort by tan φ, using the rod slant." <!-- field: sideThrust -->
- slip 2860 N (side thrust): "Use the rod's slant, 12.64°, not the crank angle." <!-- field: sideThrust -->
- Where the side thrust acts, (a): "Not quite. Forces on the crank pin come from the rod. The side thrust is where the piston meets the wall." <!-- field: body -->
- Where the side thrust acts, (b): "Not quite. The rod pushes the piston away from the crank pin's side, so the wall must push back the other way." <!-- field: body -->

**Full solution.**
1. At rest, F_P = F_L = 2400 N.
2. Rod slant: sin φ = (50 / 175) × sin 50° = 0.21887, so φ = 12.64° and cos φ = 0.97575.
3. Rod force: F_Q = 2400 / 0.97575 = 2460 N, compression.
4. Side thrust: F_N = 2400 × tan φ = 2400 × 0.21887 / 0.97575 = 538.3 N.
5. The cylinder wall pushes on the piston, at right angles to the stroke, toward the crank pin's side.

**After a right answer.** The side thrust presses the piston against the cylinder wall. It is one cause of wear of the piston and the wall.
<!-- /block -->

<!-- block: D01-P104 kind: item lo: O2 -->
### Question 4. Crank-pin effort and radial force
Meta: objective O2; fixture D01-F16; SSOT 3.5

**Problem.** An engine is at rest with a gas load on the piston. Find the crank-pin effort and the radial force on the crank pin, and say which way the radial force points.

**Given.**
- crank radius r = 0.040 m (40 mm); rod length l = 0.160 m (160 mm)
- at rest; crank angle θ = 140°
- gas load F_L = 1500 N toward the shaft

**Find.**
- Crank-pin effort F_T — **answer 777.1 N** · tolerance within 0.5 N + 0.5 % <!-- field: crankPinEffort; digits: 4; source: d01:L925 -->
- Radial force F_R, positive toward the shaft — **answer −1306 N** · tolerance within 0.5 N + 0.5 % <!-- field: radialForce; digits: 4; source: d01:L926 -->

Meta: hints are not shown before the first Check of this item; after a wrong Check they are offered one at a time, with retry without penalty.
**Hints.**
1. Find φ, then F_Q = F_P / cos φ.
2. Look at θ + φ. Is it more than 90°?

**Feedback.**
- Crank-pin effort F_T, otherwise: "Multiply the rod force by sin(θ + φ)." <!-- field: crankPinEffort -->
- Radial force F_R, otherwise: "Multiply the rod force by cos(θ + φ), and keep the sign." <!-- field: radialForce -->
- slip 1306 N (radial force): "Past θ + φ = 90° the rod pushes the pin outward, so F_R toward the shaft is negative." <!-- field: radialForce -->

**Full solution.**
1. At rest, F_P = F_L = 1500 N.
2. Rod slant: φ = 9.2473°, so F_Q = 1500 / cos 9.2473° = 1519.8 N.
3. At the crank pin, θ + φ = 149.25°.
4. F_T = 1519.8 × sin 149.25° = 777.1 N across the crank.
5. F_R = 1519.8 × cos 149.25° = −1306 N: 1306 N away from the shaft.

**After a right answer.** Near the folded stop more of the rod's push goes along the crank than across it.
<!-- /block -->

<!-- block: D01-P105 kind: item lo: O3 -->
### Question 5. Torque two ways at rest
Meta: objective O3; fixture D01-F17; SSOT 3.5; the short form 145.12 N·m (d01:L1548) lies within the tolerance and is accepted (SSOT 5.5-F10)

**Problem.** An engine is at rest with a gas load on the piston. Find the crank torque as F_T × r and as F_P × torque arm.

**Given.**
- crank radius r = 0.070 m (70 mm); rod length l = 0.280 m (280 mm)
- at rest; crank angle θ = 35°
- gas load F_L = 3000 N toward the shaft

**Find.**
- Crank torque T, counter-clockwise positive — **answer 145.4 N·m** · tolerance within 0.05 N·m + 0.5 % <!-- field: torque; digits: 4; source: d01:L1543 -->
- Torque arm — **answer 0.04846 m** · tolerance within 0.5 % <!-- field: torqueArm; digits: 4; source: d01:L1552 -->

Meta: hints are not shown before the first Check of this item; after a wrong Check they are offered one at a time, with retry without penalty.
**Hints.**
1. At rest the piston effort equals the gas load.
2. The torque arm is the piston's travel for one radian of crank, not the crank radius.

**Feedback.**
- Crank torque T, otherwise: "Find F_T from the rod force and θ + φ, then multiply by r. Check with F_P × torque arm." <!-- field: torque -->
- slip 210.0 N·m (crank torque): "That is the commonest mistake: the arm is the piston's travel per radian, not the crank." <!-- field: torque -->
- Torque arm, otherwise: "Use torque arm = r sin(θ + φ) / cos φ, the length OM on the drawing." <!-- field: torqueArm -->
- slip 0.070 m (torque arm): "That is the crank radius. The torque arm is the length OM, which depends on the crank angle." <!-- field: torqueArm -->

**Full solution.**
1. At rest, F_P = F_L = 3000 N.
2. Rod slant: φ = 8.244°, so F_Q = 3000 / cos 8.244° = 3031.3 N.
3. At the crank pin, θ + φ = 43.244°, so F_T = 3031.3 × sin 43.244° = 2077 N.
4. Route 1: T = 2077 × 0.070 = 145.4 N·m.
5. Route 2: the torque arm is 0.070 × sin 43.244° / cos 8.244° = 0.04846 m.
6. T = 3000 × 0.04846 = 145.4 N·m.

**After a right answer.** Here the torque arm is less than the crank, so the torque is less than F_L × r.
<!-- /block -->

<!-- block: D01-P106 kind: item lo: O3 -->
### Question 6. Torque at speed
Meta: objective O3; fixture D01-F18; SSOT 3.5; the short form gives −65.00 N·m, outside the tolerance (d01:L1592)

**Problem.** A horizontal engine runs at 2400 rev/min with a gas load of 1500 N toward the shaft. Find the crank torque when the crank is 30° from the extended stop, and say whether the torque is driving the crank or resisting it. Use the exact acceleration.

**Given.**
- crank radius r = 0.055 m (55 mm); rod length l = 0.220 m (220 mm)
- reciprocating mass m_R = 1.0 kg
- crank speed 2400 rev/min; crank angle θ = 30°
- gas load F_L = 1500 N toward the shaft

**Find.**
- Crank torque T, counter-clockwise positive — **answer −65.55 N·m** · tolerance within 0.05 N·m + 0.5 % <!-- field: torque; digits: 4; source: d01:L1587 -->
- What is the torque doing to the crank? — choice: (a) driving it: the torque is counter-clockwise (b) resisting it: the torque is clockwise ; **correct (b)** <!-- field: driving -->

Meta: hints are not shown before the first Check of this item; after a wrong Check they are offered one at a time, with retry without penalty.
**Hints.**
1. Find the inertia force first, and compare its size with the gas load.
2. Keep the sign of the piston effort when you multiply by the torque arm.

**Feedback.**
- Crank torque T, otherwise: "Find the piston effort with the inertia force, then multiply by the torque arm, r sin(θ + φ) / cos φ. Check that you used the exact acceleration, not the short form." <!-- field: torque -->
- slip 50.25 N·m (crank torque): "The inertia force was left out. At this speed it is larger than the gas load." <!-- field: torque -->
- slip 65.55 N·m (crank torque): "The size is right but the sign is not. The inertia force is larger than the gas load here, so the rod is pulled." <!-- field: torque -->
- slip 166.1 N·m (crank torque): "The inertia force was added to the gas load. At this angle it points away from the shaft, so it takes away." <!-- field: torque -->
- What the torque is doing, (a): "Not quite. The gas alone would drive here, but speeding up the piston takes more than the whole gas load, so the torque is clockwise." <!-- field: driving -->

**Full solution.**
1. Crank speed: ω = 2400 × 2π / 60 = 251.33 rad/s.
2. From the exact acceleration formula: a = −3456.8 m/s², so F_I = +3456.8 N, away from the shaft.
3. Piston effort: F_P = 1500 − 3456.8 = −1956.8 N: the rod is pulled.
4. Rod slant: φ = 7.181°, so θ + φ = 37.181°.
5. Torque arm: 0.055 × sin 37.181° / cos 7.181° = 0.033501 m.
6. T = −1956.8 × 0.033501 = −65.55 N·m, clockwise.
7. The torque resists the crank: here the crank has to drag the piston.

**After a right answer.** The gas pushes the piston toward the shaft, on the first half turn, and yet the torque resists. The piston's mass changes what the crank feels.
<!-- /block -->

<!-- block: D01-P107 kind: item lo: O4 -->
### Question 7. Reversal speed at the extended stop
Meta: objective O4; fixture D01-F19; SSOT 3.5

**Problem.** A horizontal engine has a gas load of 1500 N. At what speed does the piston effort reverse at the extended stop? Give rad/s and rev/min.

**Given.**
- crank radius r = 0.060 m (60 mm); rod length l = 0.210 m (210 mm)
- reciprocating mass m_R = 1.4 kg
- gas load F_L = 1500 N toward the shaft

**Find.**
- Reversal speed — **answer 117.9 rad/s** · tolerance within 0.05 rad/s + 0.5 % <!-- field: reversalSpeed; digits: 4; source: d01:L1056 -->
- The same in rev/min — **answer 1125 rev/min** · tolerance within 0.5 % <!-- field: reversalRpm; digits: 4; source: d01:L1056 -->

Meta: hints are not shown before the first Check of this item; after a wrong Check they are offered one at a time, with retry without penalty.
**Hints.**
1. At the extended stop d²x/dθ² = −r (1 + r / l).
2. Set the piston effort to zero and solve for ω.

**Feedback.**
- Reversal speed, otherwise: "Solve 1500 + m_R × (d²x/dθ²) × ω² = 0 for ω." <!-- field: reversalSpeed -->
- slip 133.6 rad/s (reversal speed): "The acceleration at the stop includes the rod's part, (1 + r / l)." <!-- field: reversalSpeed -->
- The same in rev/min, otherwise: "Multiply rad/s by 60 / 2π." <!-- field: reversalRpm -->

**Full solution.**
1. At the extended stop, d²x/dθ² = −0.060 × (1 + 60 / 210) = −0.077143 m.
2. m_R × d²x/dθ² = 1.4 × (−0.077143) = −0.10800 kg·m.
3. ωᵣₑᵥ = √(1500 / 0.10800) = 117.85 rad/s.
4. In rev/min: 117.85 × 60 / 2π = 1125 rev/min.

**After a right answer.** Above 1125 rev/min this engine's rod is pulled at the extended stop.
<!-- /block -->

<!-- block: D01-P108 kind: item lo: O4 -->
### Question 8. Where can the effort reverse?
Meta: objective O4; fixture D01-F20; SSOT 3.5; the short form gives 165.7 rad/s and passes (d01:L1653)

**Problem.** A horizontal engine has a gas load of 1000 N. At which of 40°, 100° and 320° is there a speed at which the piston effort reverses? Find it at 320°. Use the exact acceleration.

**Given.**
- crank radius r = 0.045 m (45 mm); rod length l = 0.180 m (180 mm)
- reciprocating mass m_R = 1.0 kg
- gas load F_L = 1000 N toward the shaft

**Find.**
- The angles with a reversal speed — choice: (a) 40° and 320° (b) 100° only (c) all three ; **correct (a)** <!-- field: angles -->
- Reversal speed at 320° — **answer 165.2 rad/s** · tolerance within 0.05 rad/s + 0.5 % <!-- field: reversalSpeed; digits: 4; source: d01:L1649 -->

Meta: hints are not shown before the first Check of this item; after a wrong Check they are offered one at a time, with retry without penalty.
**Hints.**
1. A reversal speed exists only where the piston accelerates toward the shaft.
2. That is near the extended stop. The change comes where the piston is fastest, a little past 75° and a little before 285°.

**Feedback.**
- Angles with a reversal speed, (b): "There the piston accelerates away from the shaft, so its inertia adds to the gas load." <!-- field: angles -->
- Angles with a reversal speed, (c): "Not at 100°: there the piston accelerates away from the shaft, so its inertia adds to the gas load." <!-- field: angles -->
- Reversal speed, otherwise: "Use d²x/dθ² at 320° and solve F_P = 0 for ω. Check that you used the exact acceleration, not the short form." <!-- field: reversalSpeed -->
- slip 133.3 rad/s (reversal speed): "This is the reversal speed at the extended stop. At 320° the piston accelerates less, so the speed is higher." <!-- field: reversalSpeed -->

**Full solution.**
1. At 40° and 320°, d²x/dθ² = −0.036629 m: the piston accelerates toward the shaft.
2. At 100°, d²x/dθ² = +0.018699 m: it accelerates away, so there is no reversal speed.
3. At 320°, m_R × d²x/dθ² = −0.036629 kg·m.
4. ωᵣₑᵥ = √(1000 / 0.036629) = 165.2 rad/s.

**After a right answer.** The engine mirrors about the stroke line, so 40° and 320° give the same reversal speed.
<!-- /block -->

<!-- block: D01-recap kind: recap -->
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
| Torque arm | r sin(θ + φ) / cos φ = −dx/dθ | in-line engine |
| Crank torque | T = F_T r = F_P × torque arm | any speed, including rest |
| Reversal speed | ωᵣₑᵥ = √(−(F_L + W) / (m_R × d²x/dθ²)) | only where the root is real |
| Short-form torque | T ≈ F_P,short r (sin θ + sin 2θ / (2n)) | approximate; F_P,short uses the short-form acceleration |

**Mistakes.**
- Torque = gas load × crank radius → Torque = piston effort × torque arm; the torque arm is zero at the stops.
- The inertia force opposes the motion → It opposes the acceleration.
- The piston effort is the gas load → Only at rest, or where the acceleration is zero.
- The rod force equals the piston effort → Only at the stops; elsewhere divide by cos φ.
- A steady push keeps the crank going → With the same load on both strokes the crank gains on one half turn what it gives back on the other.

**Limits.** The rod has no mass of its own (a later topic adds it). No friction. A steady crank speed. An in-line guide. A given gas load.

**Recall.**

| Prompt | Answer |
|---|---|
| Which way does the inertia force point at the extended stop? | Away from the shaft: the piston accelerates toward the shaft there. |
| Which body does the side thrust act on? | On the piston, from the cylinder wall, at right angles to the stroke. |
| Why is the torque zero at both stops? | The piston does not move for a small turn of the crank, so the torque arm is zero. |
| With a load toward the shaft, at which angles can no speed reverse the piston effort? | Where the piston accelerates away from the shaft (on the engine rig, from 75.14° to 284.9°), because there inertia adds to the load. |

**Next topic.** Turning moment and energy: this torque curve becomes energy.
<!-- /block -->

<!-- block: D01-figures kind: figures -->
<!--
Figure briefs (not learner text). SSOT 1.4, 4; original, drawn in code from the model; no third-party asset; colour never the only cue.
D01-FIG1 (Figure 2) Free body of the piston along the stroke: C1.
D01-FIG2 (Figure 1) The engine and the forces on its parts: Overview, reused in C4.
D01-FIG3 (Figure 4) The rod's push on the crank pin, split in two: C5.
D01-FIG4 (Figure 3) Inertia force against crank angle: C2.
D01-FIG5 (Figure 5) The torque arm against crank angle: C6, Activity 1 More.
D01-FIG6 (Figure 6) The crank torque over one turn: C7; the Experiment plot uses the same axes.
D01-FIG7 (Figure 7) The forces along the stroke of the upright engine: P001.
D01-FIG8 (Figure 8) The four forces: P003.
D01-FIG9 (Figure 9) The torque arm of the double-acting engine: P005.
D01-FIG10 (Figure 10) Piston effort against crank speed: P007.
-->
<!-- /block -->
