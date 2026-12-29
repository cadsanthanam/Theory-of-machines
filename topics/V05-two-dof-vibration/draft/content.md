# V05 Two-DOF vibration: lesson manuscript

<!-- manuscript: V05 | SSOT: topics/V05-two-dof-vibration/SSOT.md revision 0.4 | Phase B draft, 24 December 2026 | not reviewed, not approved -->
<!-- Reader's note (not learner text). In answer tables the first column is the internal field key and is never rendered. Each block starts with a marker `<!-- block: ID | kind: ... -->` that carries the SSOT's stable ID; only the text between markers is for the learner. Kinds follow the app's lesson data: overview, concept (title, gist, body, equations, check), activity (start, instruction, guess, observation, more), worked, practice and item (prompt, given, answer fields with tolerance, steps or hints, slips with feedback, explanation), recap, figure brief. Every answer number is computed by reference/v05_reference.py or the chapter vibration reference script; none is copied from a source. Teaching statements are recalled and need faculty review (SSOT 1.4). The comparisons with one mass on its spring rest on candidate edges to V01 and V03 that are not approved (SSOT 2.6). -->

## Overview

<!-- block: V05-intro | kind: overview | figure: V05-FIG1 -->

**Question.** A machine must run at a speed where it shakes badly. Can a small mass on a spring, fixed to the machine, make it stand still?

A machine on its mounts shakes hardest at its own natural frequency. If it has to run there, one way out is to fix a small mass on a spring to it. To see why that works, we first need to know how two masses joined by springs move.

**Your guess (not marked).** Two equal masses, each on its own spring, are joined by a third spring. How many different rates can they swing at? Write down your guess.

**Before you start.**
- In *Free undamped vibration* one mass on one spring had one natural frequency.
- In *Forced vibration and resonance* a force at that frequency made the swing grow when there was no damper.
- You need to solve a quadratic equation, and two equations with two unknowns.

**What you will be able to do.**
1. Write the two equations of motion and find the natural frequencies.
2. Find the shape that goes with each frequency, say whether the masses move in step or opposite, and find the point that stays still.
3. Write a free motion as a mix of its ways of swinging.
4. Explain how a tuned absorber holds a machine still at one speed, find its spring and mass, and name the new resonances it brings.

**Time.** About 50 minutes.

**What this lesson leaves out.** Damping, more than two masses, and whirling of shafts. The springs have no mass.

**Symbols.**

| Symbol | Meaning | Unit |
|---|---|---|
| m1, m2 | The two masses | kg |
| kA, kc, kB | Spring from the left wall to mass 1, middle spring, spring from mass 2 to the right wall | N/m |
| x1, x2 | Displacement of each mass from its rest place, right is positive | mm |
| ω | Angular frequency; f = ω/2π in Hz | rad/s |
| X1, X2 | Size of the swing of each mass, with its sign | mm |
| J1, J2, kt | Moments of inertia of two rotors, stiffness of the shaft between them | kg·m², N·m/rad |
| F0 | Size of the shaking force | N |
| k1, k2 | In a chain (nothing to the right of mass 2): k1 = kA, the wall spring, and k2 = kc, the spring between the masses. For an absorber, k2 is the spring under the small mass | N/m |
| k11, k22 | k11 = kA + kc and k22 = kc + kB | N/m |
| r1, r2 | Shape X2/X1 at the lower and at the higher frequency | — |
| A1, A2 | Share of each way of swinging in a free motion, at mass 1 | mm |
| Δ | The determinant, (k11 − m1ω²)(k22 − m2ω²) − kc² | (N/m)² |
| μ | Absorber mass ÷ machine mass | — |
| β | A new natural frequency ÷ the tuned frequency | — |

## Concepts

<!-- block: V05-C1 | kind: concept | objective: LO1 | figure: V05-FIG2 -->

### Two masses, two equations

**In one line.** Each mass gets its own equation, and the middle spring appears in both.

Now there are two masses, so we need two positions, x1 and x2. Both are measured from where each mass rests, and both are positive to the right. Each mass is pulled by the springs that touch it.

Mass 1 is pulled back by the left spring (stretched by x1) and pulled forward by the middle spring (stretched by x2 − x1). Mass 2 is pulled by the middle spring and by the right spring.

**Equations.** m1 x1″ + (kA + kc) x1 − kc x2 = 0 and m2 x2″ − kc x1 + (kc + kB) x2 = 0.

**Check yourself.** Mass 2 is held still. Which springs pull on mass 1?
- Only the left spring. *Reply:* The middle spring still touches mass 1 and pulls it.
- The left and the middle spring. *Reply:* Right. Mass 1 behaves as if it were on kA + kc.
- All three springs. *Reply:* The right spring touches mass 2 only.

<!-- block: V05-C2 | kind: concept | objective: LO1, LO2 | figure: V05-FIG2 | corrects: M-a -->

### Together and opposite

**In one line.** There are two special ways to swing, and each has its own rate.

Take two 2 kg masses, end springs of 800 N/m and a middle spring of 500 N/m. We call this the **preset pair**.

Start both masses the same way. They swing together at 3.18 times a second (20.0 rad/s). The middle spring is never stretched.

Start them opposite ways. They swing at 4.77 times a second (30.0 rad/s). Now the middle spring works too, so they swing faster.

These are the two natural frequencies of the preset pair. Each of these two special ways of swinging is called a **mode**: both masses move at one rate and pass their rest places together.

**Check yourself.** Why is the opposite way faster?
- Because the masses move further. *Reply:* The size of the swing does not change the rate.
- Because the middle spring is stretched and pushes too. *Reply:* Right.
- Because the masses are lighter. *Reply:* The masses are the same in both.

<!-- block: V05-C3 | kind: concept | objective: LO1 | corrects: M-a -->

### The frequency equation

**In one line.** Ask when both equations can be satisfied by a motion that is not zero.

Put x = X cos ωt into the two equations. You get two equations in X1 and X2. Both X1 = 0 and X2 = 0 always fit, which means no motion. Any other answer is possible only when the determinant is zero. That gives one equation in ω², with two roots.

For the preset pair the equation is 4ω⁴ − 5200ω² + 1 440 000 = 0, so ω² = 400 or 900.

Hold one mass and the other swings on its two springs at 25.5 rad/s. The joined pair does **not** have that frequency. It has 20.0 and 30.0 rad/s.

**Equations.** (k11 − m1ω²) X1 − kc X2 = 0 and −kc X1 + (k22 − m2ω²) X2 = 0, with k11 = kA + kc and k22 = kc + kB. So m1 m2 ω⁴ − (m1 k22 + m2 k11) ω² + (k11 k22 − kc²) = 0.

**Check yourself.** A pair of joined masses has how many natural frequencies?
- One for each spring. *Reply:* The count follows the masses, not the springs.
- Two, one for each mass, but not equal to each mass's own rate. *Reply:* Right.
- Only one, the average. *Reply:* The determinant gives two roots.

<!-- block: V05-C4 | kind: concept | objective: LO2 | figure: V05-FIG3, V05-FIG4 | corrects: M-c -->

### Shape and the still point

**In one line.** Each frequency has a shape: how far mass 2 moves for every millimetre of mass 1.

The shape is the ratio X2/X1. A plus sign means the masses move in step. A minus sign means they move opposite ways. The shape fixes only the ratio. It does not say how far they swing.

In the opposite way one point of the middle spring does not move at all. It is called the **node**. It is 1/(1 − X2/X1) of the way from mass 1.

Call the rotors on a shaft rotor 1, with moment of inertia J1, and rotor 2, with J2. Two rotors on a shaft that can turn freely have one frequency of zero: both just turn together. That is not a vibration. The other is a real vibration, and its node is nearer the heavier rotor, at J2/(J1 + J2) of the shaft from rotor 1.

**Equations.** X2/X1 = (k11 − m1ω²)/kc. Two rotors: ω² = kt (J1 + J2)/(J1 J2), θ2/θ1 = −J1/J2.

**Check yourself.** A shaft carries a light rotor and a heavy one. Where is the still point?
- Nearer the light rotor. *Reply:* The light rotor moves most, so the still point is far from it.
- Nearer the heavy rotor. *Reply:* Right. The heavy rotor hardly moves.
- Exactly in the middle. *Reply:* Only when the two rotors are equal.

<!-- block: V05-C5 | kind: concept | objective: LO3 | corrects: M-b, M-c -->

### Any free motion is a mix

**In one line.** Pull one mass and let go: you get a mix of the two ways, not one of them.

The motion is x1 = A1 cos ω1t + A2 cos ω2t, and x2 is the same with each part multiplied by its own shape. The shares A1 and A2 come from how you start.

Start in one pure shape and that shape is kept for ever. Start any other way and both parts are present.

**Equations.** x1(0) = A1 + A2 and x2(0) = r1 A1 + r2 A2, where r1 and r2 are the two shapes.

**Check yourself.** You pull only mass 1 and hold mass 2 still, then release both. Does mass 2 stay still?
- Yes, it started still. *Reply:* The middle spring pulls it at once.
- No, it starts to swing. *Reply:* Right.
- Only if mass 2 is heavier. *Reply:* It moves for any masses while the middle spring joins them.

<!-- block: V05-C6 | kind: concept | objective: LO3 | corrects: M-b -->

### The swing passes across

**In one line.** With equal sides, a pull on one mass passes wholly to the other and back.

Take the preset pair (two 2 kg masses, end springs of 800 N/m and a middle spring of 500 N/m), and pull mass 1 alone. After 0.314 s mass 1 is still and mass 2 is at the full pull. After twice that time the swing is back.

With a weak middle spring of 41 N/m the two frequencies are close, 20.0 and 21.0 rad/s. The hand-over takes ten times as long, 3.14 s.

This only happens fully when the two sides are equal. If they are not, the swing never passes across completely.

**Equations.** For equal sides, mass 1 is at zero at t = π/(ω2 − ω1).

**Check yourself.** The middle spring is made weaker. Does the hand-over get faster or slower?
- Faster. *Reply:* A weak spring passes the swing across slowly.
- Slower. *Reply:* Right. The two frequencies come closer together.
- The same. *Reply:* The time is π ÷ (difference of the two frequencies), and that changes.

<!-- block: V05-C7 | kind: concept | objective: LO4 -->

### Shaking two masses

**In one line.** A forced pair has two resonances, and between them a speed where mass 1 does not move.

Push mass 1 with F0 sin ωt. The pair now swings at the speed of the force. At each natural frequency there is no steady swing: with no damper it would grow without limit.

Between the two resonances there is one speed at which mass 1 stands still. There the spring on mass 2 pushes on mass 1 exactly as hard as the force, the other way.

**Equations.** X1 = F0 (k22 − m2ω²)/Δ and X2 = F0 kc/Δ, where Δ = (k11 − m1ω²)(k22 − m2ω²) − kc². Mass 1 is still when k22 − m2ω² = 0.

**Check yourself.** When is mass 1 still while the force keeps pushing?
- When the force is zero. *Reply:* The force goes on. Something must push back.
- When the middle spring pushes back with the same force. *Reply:* Right.
- When the force is at a natural frequency. *Reply:* There the swing grows; it does not stop.

<!-- block: V05-C8 | kind: concept | objective: LO4 | corrects: M-d, M-e -->

### The tuned absorber and what it costs

**In one line.** A small mass tuned to the running speed holds the machine still at that one speed.

Fix a small mass on a spring to the machine. Choose them so that k2/m2 = ω² of the running speed. Now the small mass swings, F0/k2, and the machine stands still.

Nothing is soaked up. At the tuned speed the machine does not move, so the force does no work on it. The small mass's energy passes back and forth between its own spring and mass, and its spring pushes on the machine as hard as the force, the other way. There is a cost: the pair now has two resonances, one below and one above the running speed. For example, take a 20 kg machine on 8000 N/m, shaken at 20 rad/s, with a 4 kg absorber on a 1600 N/m spring. The machine runs at 191 rev/min and the new resonances are at 153 and 238 rev/min. Away from the tuned speed the machine moves again.

"Stands still" means in the steady motion. Start from rest with no damping and the machine is not still.

**Equations.** For an absorber, mass 1 is the machine, kA is its mounts, kc = k2 is the absorber spring and kB = 0. Then k2 = m2 ω² and X2 = −F0/k2. If the absorber is tuned to the machine's own frequency, with μ = m2/m1: β² = 1 + μ/2 ∓ √(μ + μ²/4), where β is a new natural frequency divided by the tuned frequency.

**Check yourself.** The machine speeds up a little. Will it stay still?
- Yes, the absorber works at any speed. *Reply:* It was tuned to one speed only.
- No, it moves again. *Reply:* Right.
- It stops harder. *Reply:* At one speed it is already still.

## Experiment

<!-- block: V05-A001 | kind: activity | objective: LO1, LO2 | fixtures: V05-F1, V05-F2, V05-F3 -->

### Activity 1: Find the two ways it swings

**Start.** The preset pair (two 2 kg masses, end springs of 800 N/m and a middle spring of 500 N/m) at rest, paused, with **Together** chosen: both masses will be pulled 10 mm to the right.

**Do this.** Play **Together** to the end of the time axis. Then choose **Opposite** (mass 1 right, mass 2 left, 10 mm each) and play it.

**Your guess (not marked).** Which way will be faster: together, opposite, or the same?

**What to look for.** The two traces, one for each mass, and whether the middle spring changes its length.

**What you will read.** "Together they swing 3.18 times a second, and the middle spring is never stretched." Then: "Opposite, with the middle spring working, they swing 4.77 times a second."

**More.**
- The frequency equation and the shapes +1 and −1.
- The node: the middle of the middle spring.
- One mass alone on its end spring would swing at 20.0 rad/s, and with both its springs at 25.5 rad/s. "25.5 rad/s is not a natural frequency of the pair."

<!-- block: V05-A002 | kind: activity | objective: LO3 | fixtures: V05-F4, V05-F6 -->

### Activity 2: Pull one mass only

**Start.** The preset pair (two 2 kg masses, end springs of 800 N/m and a middle spring of 500 N/m) at rest, the left mass not yet pulled. If you press Play now you read: "Pull the left mass first."

The left mass can also be dragged along the guide, in whole millimetres from 1 to 10. A worked example opened in the lab (the second and the fourth) shows its own system apart from the activities: "On the stage: the chain of worked example 2." with "Back to the rig of the lesson", and "Press Play to let go of both masses." or "Press Play to watch the steady swing." Once watched it says, for example, "0.05 s after release mass 1 is 0.58 mm left and mass 2 is 3.83 mm right." or "The machine stands still, and the small mass swings 4.00 mm instead."

**Do this.** Pull the left mass (1 to 10 mm), hold the right one, and let both go.

**Your guess (not marked).** The right mass stays still, it starts to swing, or it takes over the whole swing?

**What to look for.** When the left mass comes to rest and how large the right swing is then.

**What you will read.** "The swing passes to the other mass and back: after 0.314 s the first is still and the second swings the full pull, 10 mm if you pulled 10 mm." With the weak middle spring (41 N/m): "With a weak middle spring the hand-over takes ten times as long, 3.14 s."

**More.**
- The motion as a mix of the two ways, with shares 5.00 mm and 5.00 mm for a 10 mm pull.
- The product form x1 = 10 cos 5t cos 25t mm.
- Both traces on one time axis, and values at 0.05, 0.10, 0.20 and 0.50 s.

<!-- block: V05-A003 | kind: activity | objective: LO4 | fixtures: V05-F17, V05-F18, V05-F19, V05-F21, V05-F24 -->

### Activity 3: Tune the absorber

**Start.** A 20 kg machine on 8000 N/m, shaken by 40 N at 20 rad/s, with a 4 kg absorber on a 1000 N/m spring. The motion shown is the **steady swing**.

**Do this.** Step the absorber spring up, 100 N/m at a time, until the machine stands still. Look at one setting on each side.

**Your guess (not marked).** A stiffer spring is always better, one setting is best, or the spring makes no difference?

**What to look for.** The machine's swing on the curve, and how far the small mass swings.

**What you will read.** At 1600 N/m: "With the 1600 N/m spring the machine stands still, and the small mass swings 25.0 mm instead." At other settings: "The machine still swings {its swing} mm." For example 15.0 mm at 1000, 3.57 mm at 1400 and 2.78 mm at 1800.

**More.**

| Absorber spring (N/m) | 1000 | 1200 | 1400 | 1500 | 1600 | 1700 | 1800 | 2000 | 2200 |
|---|---|---|---|---|---|---|---|---|---|
| Machine swing (mm), in step with the force or opposite to it | 15.0 in step | 8.33 in step | 3.57 in step | 1.67 in step | 0 | 1.47 opposite | 2.78 opposite | 5.00 opposite | 6.82 opposite |

- The small mass swings 25.0 mm at every setting here, because the machine is at its own resonance.
- With the 1600 N/m spring the two new resonances are at 153 and 238 rev/min (16.0 and 25.0 rad/s).
- Without the absorber the machine has no steady swing at this speed.
- At 19 and 21 rad/s the tuned machine swings 2.85 and 2.44 mm, against 51.3 and 48.8 mm without the absorber.
- Started from rest with the 1600 N/m spring and no damping, the machine is not still: in the first ten forcing periods it swings up to 11.2 mm. Only the steady part is still.

## Solved problems

<!-- block: V05-P001 | kind: worked | objective: LO1, LO2 | method: M1 | fixture: V05-F12 -->

### Two natural frequencies of a chain

**Problem.** A chain: a wall, a spring k1 = 2400 N/m, a mass m1 = 3 kg, a spring k2 = 1200 N/m, a mass m2 = 1.5 kg. Find the two natural frequencies, the two shapes and the node of the opposite mode.

**Solution.**
1. Equations: 3 x1″ + 3600 x1 − 1200 x2 = 0 and 1.5 x2″ − 1200 x1 + 1200 x2 = 0.
2. With x = X cos ωt: (3600 − 3ω²) X1 − 1200 X2 = 0 and −1200 X1 + (1200 − 1.5ω²) X2 = 0.
3. Determinant zero: 4.5ω⁴ − 9000ω² + 2 880 000 = 0, so ω² = 400 or 1600.
4. ω = 20.0 rad/s (3.18 Hz) and 40.0 rad/s (6.37 Hz). Each mass alone would swing at 28.3 rad/s; neither pair frequency is that.
5. Shapes X2/X1 = (3600 − 3ω²)/1200: +2.00 (in step) and −1.00 (opposite).
6. Node of the second mode: 1/(1 − (−1)) = 0.500, the middle of the second spring.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| w1 | Lower natural frequency | rad/s | 20.0 | 1 % + 0.01 rad/s |
| w2 | Higher natural frequency | rad/s | 40.0 | 1 % + 0.01 rad/s |
| r1 | Shape of the lower mode | — | 2.00 | 1 % + 0.005 |
| r2 | Shape of the higher mode | — | -1.00 | 1 % + 0.005 |
| s | Node, fraction of spring 2 from mass 1 | — | 0.500 | 1 % + 0.005 |

<!-- block: V05-P002 | kind: worked | objective: LO3 | method: M3 | fixture: V05-F13 | lab: V05-A002 -->

### One mass pulled, then released

**Problem.** A wall, a spring of 2400 N/m, a mass of 3 kg, a spring of 1200 N/m and a mass of 1.5 kg form a chain. Its natural frequencies are 20 and 40 rad/s, with shapes +2 and −1. Mass 1 is pulled 6 mm to the right while mass 2 is held at rest, and both are released. Find both displacements at 0.05 s.

**Solution.**
1. The motion is a mix: x1 = A1 cos 20t + A2 cos 40t and x2 = 2 A1 cos 20t − A2 cos 40t.
2. At t = 0: A1 + A2 = 6 and 2A1 − A2 = 0, so A1 = 2.00 mm and A2 = 4.00 mm.
3. So x1 = 2 cos 20t + 4 cos 40t and x2 = 4 cos 20t − 4 cos 40t, in mm.
4. At 0.05 s (cos 1 = 0.5403, cos 2 = −0.4161): x1 = −0.584 mm and x2 = +3.83 mm.
5. At 0.10 s: x1 = −3.45 mm and x2 = +0.950 mm.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| A1 | Share of the lower mode at mass 1 | mm | 2.00 | 1 % + 0.05 mm |
| A2 | Share of the higher mode at mass 1 | mm | 4.00 | 1 % + 0.05 mm |
| x1 | Mass 1 at 0.05 s | mm | -0.584 | 1 % + 0.005 mm |
| x2 | Mass 2 at 0.05 s | mm | 3.83 | 1 % + 0.05 mm |

**Result.** Mass 2 was held at rest, yet a moment later it is the one moving most. Because the two shares are unequal, the swing never passes across completely.

<!-- block: V05-P003 | kind: worked | objective: LO1, LO2 | method: M2 | fixture: V05-F14 -->

### Two rotors on a shaft

**Problem.** Rotor 1 (2 kg·m²) and rotor 2 (6 kg·m²) are on a solid steel shaft 50 mm across and 1.2 m long (G = 80 GPa). The shaft can turn freely in its bearings. Find the natural frequency of torsional vibration and the node.

**Solution.**
1. From *Free undamped vibration*, a solid shaft has Jp = π d⁴/32 = 6.136 × 10⁻⁷ m⁴ and stiffness kt = G Jp/L = 40 906 N·m/rad.
2. One frequency is zero: both rotors turn together and the shaft is not twisted.
3. The other: ω² = kt (J1 + J2)/(J1 J2) = 40 906 × 8/12 = 27 271, so ω = 165 rad/s (26.3 Hz).
4. θ2/θ1 = −J1/J2 = −0.333. The rotors twist opposite ways, the light one three times as far.
5. The node is J2/(J1 + J2) = 0.750 of the length from rotor 1: 0.900 m from rotor 1.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| w | Natural frequency | rad/s | 165 | 1 % + 0.01 rad/s |
| r | Ratio of the twists | — | -0.333 | 1 % + 0.005 |
| pos | Node from rotor 1 | m | 0.900 | 1 % + 1 mm |

**Result.** The still point is near the heavy rotor, which hardly moves.

<!-- block: V05-P004 | kind: worked | objective: LO4 | method: M4 | fixture: V05-F25 | lab: V05-A003 -->

### Design an absorber

**Problem.** A machine of 150 kg on mounts of 540 kN/m must run at 60 rad/s, where a shaking force of 180 N acts. Design an absorber whose mass may swing 4 mm, and find the two new natural frequencies.

**Solution.**
1. The machine's own frequency is √(540 000/150) = 60.0 rad/s (573 rev/min). It runs at its own resonance.
2. The machine is still when k2/m2 = ω². Then the absorber swings F0/k2, so k2 = 180/0.004 = 45 000 N/m.
3. m2 = k2/ω² = 45 000/3600 = 12.5 kg. The mass ratio is μ = 12.5/150 = 0.0833.
4. The absorber is tuned to the machine's own frequency, so β² = 1 + μ/2 ∓ √(μ + μ²/4) = 0.750 or 1.333.
5. The new natural frequencies are 52.0 and 69.3 rad/s (496 and 662 rev/min).
6. Nothing is soaked up: the 12.5 kg mass swings 4 mm opposite to the force, and its spring pushes on the machine with 180 N against the shaking force.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| k2 | Absorber spring | N/m | 45000 | 1 % + 1 N/m |
| m2 | Absorber mass | kg | 12.5 | 1 % + 0.01 kg |
| w1 | Lower new frequency | rad/s | 52.0 | 1 % + 0.01 rad/s |
| w2 | Higher new frequency | rad/s | 69.3 | 1 % + 0.01 rad/s |

**Result.** While the machine speeds up it must pass the new resonance at 496 rev/min.

<!-- block: V05-P005 | kind: practice | objective: LO1, LO2, LO3 | method: M1, M3 | fixture: V05-F15 -->

### A chain, then a released start

**Problem.** A chain: a wall, a spring k1 = 4000 N/m, a mass m1 = 5 kg, a spring k2 = 1500 N/m, a mass m2 = 2 kg. Find the two frequencies, the two shapes and the node. Then mass 2 is pulled 10 mm to the right while mass 1 is held at rest, and both are released. Find both displacements at 0.05 s.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| w1 | Lower natural frequency | rad/s | 20.5 | 1 % + 0.01 rad/s |
| w2 | Higher natural frequency | rad/s | 37.8 | 1 % + 0.01 rad/s |
| r1 | Shape of the lower mode | — | 2.27 | 1 % + 0.005 |
| r2 | Shape of the higher mode | — | -1.10 | 1 % + 0.005 |
| s | Node, fraction from mass 1 | — | 0.476 | 1 % + 0.005 |
| x1 | Mass 1 at 0.05 s | mm | 2.48 | 1 % + 0.05 mm |
| x2 | Mass 2 at 0.05 s | mm | 2.47 | 1 % + 0.05 mm |

**Hints.** (1) Write the determinant with k11 = k1 + k2 and k22 = k2. (2) For the motion, find the two shares from x1(0) = 0 and x2(0) = 10 mm.

| Slip | Feedback |
|---|---|
| Each mass's own rate given as a natural frequency | The two masses are joined, so solve the frequency equation. |
| Shares taken as the starting displacements | A start is a mix of both ways. Solve for the two shares. |

**Solution.** 10ω⁴ − 18 500ω² + 6 000 000 = 0 gives ω² = 419.4 and 1430.6: 20.5 rad/s (3.26 Hz) with shape +2.27, and 37.8 rad/s (6.02 Hz) with shape −1.10. The node is 0.476 of the second spring from mass 1. The shares at mass 1 are +2.97 and −2.97 mm. At 0.05 s: x1 = +2.48 mm, x2 = +2.47 mm.

<!-- block: V05-P006 | kind: practice | objective: LO1, LO2 | method: M2 | fixture: V05-F16 -->

### Two rotors joined by a shaft

**Problem.** Rotor 1 (0.4 kg·m²) and rotor 2 (0.6 kg·m²) are joined by a shaft of stiffness 2160 N·m/rad and can turn freely. Find the natural frequency of torsional vibration and the node.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| w | Natural frequency | rad/s | 94.9 | 1 % + 0.01 rad/s |
| f | Frequency | Hz | 15.1 | 1 % + 0.001 Hz |
| s | Node, fraction from rotor 1 | — | 0.600 | 1 % + 0.005 |

**Hints.** (1) One frequency is zero. For the other, ω² = kt (J1 + J2)/(J1 J2). (2) The node is nearer the heavier rotor, at J2/(J1 + J2) from rotor 1.

| Slip | Feedback |
|---|---|
| Node at J1/(J1 + J2) | The still point is near the heavy rotor. Use J2/(J1 + J2). |
| One rotor on the shaft, √(kt/J) | Both rotors move. Use both inertias. |

**Solution.** ω² = 9000, ω = 94.9 rad/s, 15.1 Hz (906 rev/min). θ2/θ1 = −0.667. The node is 0.600 of the shaft from rotor 1.

<!-- block: V05-P007 | kind: practice | objective: LO4 | method: M4 | fixture: V05-F26 -->

### An absorber and a change of speed

**Problem.** A 60 kg machine on 96 kN/m is shaken by 120 N at 40 rad/s. An absorber mass of 6 kg is fitted, tuned to 40 rad/s. Find its spring, its swing and the two new natural frequencies. Then the speed rises to 42 rad/s. The force stays 120 N and the absorber is not changed. Find the machine's swing.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| k2 | Absorber spring | N/m | 9600 | 1 % + 1 N/m |
| X2 | Absorber swing (size) | mm | 12.5 | 1 % + 0.05 mm |
| w1 | Lower new frequency | rad/s | 34.2 | 1 % + 0.01 rad/s |
| w2 | Higher new frequency | rad/s | 46.8 | 1 % + 0.01 rad/s |
| X1 | Machine swing at 42 rad/s | mm | 1.28 | 1 % + 0.05 mm |

**Hints.** (1) Tuned: k2 = m2 ω², and the absorber swings F0/k2. (2) At 42 rad/s use X1 = F0 (k2 − m2 ω²)/Δ.

| Slip | Feedback |
|---|---|
| The spring worked out again for 42 rad/s (10 584 N/m) | The absorber is tuned for 40 rad/s and is not changed. |
| Machine said to stay still at 42 rad/s | It is still only at the tuned speed. |

**Solution.** k2 = 6 × 40² = 9600 N/m and X2 = 120/9600 = 12.5 mm. The new natural frequencies are 34.2 and 46.8 rad/s (326 and 447 rev/min). At 42 rad/s the machine swings 1.28 mm, against 12.2 mm without the absorber.

## Assessment

<!-- block: V05-P101 | kind: item | objective: LO1 | fixture: V05-F27 -->

**Question.** A chain: a wall, k1 = 9000 N/m, m1 = 6 kg, k2 = 3000 N/m, m2 = 2 kg. Find the two natural frequencies.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| w1 | Lower natural frequency | rad/s | 29.1 | 1 % + 0.01 rad/s |
| w2 | Higher natural frequency | rad/s | 51.5 | 1 % + 0.01 rad/s |

**Hints.** (1) k11 = k1 + k2 = 12 000 and k22 = k2. (2) m1 m2 ω⁴ − (m1 k22 + m2 k11) ω² + (k11 k22 − k2²) = 0.

| Slip | Feedback |
|---|---|
| 38.7 | That is one mass on its own spring. The two masses are joined, so solve the frequency equation. |
| 44.7 | √((k1 + k2)/m1) is not a natural frequency either. |

**After a right answer.** ω² = 848.6 and 2651.4, so 29.1 and 51.5 rad/s (4.64 and 8.20 Hz).

<!-- block: V05-P102 | kind: item | objective: LO1 | fixture: V05-F1 -->

**Question.** Two masses between two walls: wall, kA, m1, kc, m2, kB, wall. Which pair of equations is right?

A. m1x1″ + (kA + kc)x1 − kc x2 = 0 and m2x2″ − kc x1 + (kc + kB)x2 = 0
B. m1x1″ + kA x1 = 0 and m2x2″ + kB x2 = 0
C. m1x1″ + (kA + kc)x1 + kc x2 = 0 and m2x2″ + kc x1 + (kc + kB)x2 = 0
D. m1x1″ + (kA + kc)x1 − kc x2 = 0 and m2x2″ + (kc + kB)x2 = 0

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| pick | The right pair | choice | A | exact |

**Hints.** (1) The middle spring stretches by x2 − x1. (2) It pulls on both masses.

| Slip | Feedback |
|---|---|
| B | That leaves out the middle spring. |
| C | Moving mass 2 to the right pulls mass 1 to the right, so the term is −kc x2. |
| D | The middle spring pulls on mass 2 too: −kc x1 is missing. |

**After a right answer.** Each mass feels every spring that touches it.

<!-- block: V05-P103 | kind: item | objective: LO2 | fixture: V05-F28 -->

**Question.** Two masses between walls: m1 = 3 kg, m2 = 1 kg, kA = 900 N/m, kc = 300 N/m, kB = 600 N/m. Find the shape of each mode, and where the node of the opposite mode is, as a fraction of the middle spring from mass 1.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| r1 | Shape of the lower mode | — | 0.541 | 1 % + 0.005 |
| r2 | Shape of the higher mode | — | -5.54 | 1 % + 0.005 |
| s | Node from mass 1 | — | 0.153 | 1 % + 0.005 |

**Hints.** (1) X2/X1 = (k11 − m1 ω²)/kc, with k11 = kA + kc. (2) The node is at 1/(1 − X2/X1).

| Slip | Feedback |
|---|---|
| 0.847 | Measured from mass 1 the node is at 1/(1 − X2/X1). 0.847 is measured from mass 2. |
| Signs of the two shapes swapped | The lower frequency is the in-step mode. |

**After a right answer.** The frequencies are 18.6 and 30.9 rad/s.

<!-- block: V05-P104 | kind: item | objective: LO2 | fixture: V05-F29 -->

**Question.** Rotor 1 (1.5 kg·m²) and rotor 2 (4.5 kg·m²) are on a solid steel shaft 40 mm across and 0.9 m long (G = 80 GPa), free to turn. Find the natural frequency of torsional vibration and the distance of the node from rotor 1.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| w | Natural frequency | rad/s | 141 | 1 % + 0.01 rad/s |
| pos | Node from rotor 1 | mm | 675 | 1 % + 1 mm |

**Hints.** (1) kt = G π d⁴/(32 L). (2) The node is at J2/(J1 + J2) of the length from rotor 1.

| Slip | Feedback |
|---|---|
| 225 mm | The node is nearer the heavier rotor: J2/(J1 + J2), not J1/(J1 + J2). |
| 99.6 rad/s | Jp of a solid shaft is π d⁴/32, not π d⁴/64. |

**After a right answer.** kt = 22 340 N·m/rad; 141 rad/s (22.4 Hz); node 675 mm from rotor 1.

<!-- block: V05-P105 | kind: item | objective: LO3 | fixture: V05-F30 -->

**Question.** A chain: a wall, a spring of 4000 N/m, a mass of 4 kg, a spring of 2000 N/m, a mass of 2 kg. The modes are 22.4 rad/s with X2/X1 = +2 and 44.7 rad/s with X2/X1 = −1. Mass 1 is pulled 9 mm and mass 2 3 mm, both to the right, and released together. Find the share of each mode at mass 1, and x1 after 0.05 s.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| A1 | Share of the lower mode | mm | 4.00 | 1 % + 0.05 mm |
| A2 | Share of the higher mode | mm | 5.00 | 1 % + 0.05 mm |
| x1 | Mass 1 at 0.05 s | mm | -1.34 | 1 % + 0.05 mm |

**Hints.** (1) The start is a mix of both modes. At t = 0 each cosine is 1, so each starting displacement is a sum of two parts. (2) A1 + A2 = 9 and 2A1 − A2 = 3; then x1 = A1 cos ω1t + A2 cos ω2t.

| Slip | Feedback |
|---|---|
| Shares of 9 mm and 3 mm | The starts are not the shares: each mass starts with a mix of both modes. |

**After a right answer.** The shares are 4.00 and 5.00 mm, and x1 = −1.34 mm at 0.05 s.

<!-- block: V05-P106 | kind: item | objective: LO3 | fixture: V05-F31 -->

**Question.** A chain: a wall, a spring of 9000 N/m, a mass of 6 kg, a spring of 3000 N/m, a mass of 2 kg. Mass 1 is pulled 5 mm to the right. How far must mass 2 be pulled, and which way, so that the pair swings only at the lower frequency? Only at the higher?

**Choices for which way.**
- right
- left

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| lowway | For the lower mode: which way | choice | right | exact |
| low | For the lower mode: how far | mm | 11.5 | 1 % + 0.05 mm |
| highway | For the higher mode: which way | choice | left | exact |
| high | For the higher mode: how far | mm | 6.51 | 1 % + 0.05 mm |

**Hints.** (1) A pure mode starts in its own shape. (2) x2 at the start is (X2/X1) × 5 mm.

| Slip | Feedback |
|---|---|
| 5 mm the same way | That would be a pure mode only if the shape were +1. |
| "It cannot be done" | Any start in a mode's own shape stays in that mode. |

**After a right answer.** 11.5 mm to the right for the lower mode, 6.51 mm to the left for the higher.

<!-- block: V05-P107 | kind: item | objective: LO4 | fixture: V05-F32 -->

**Question.** An 80 kg machine on 320 kN/m runs at 50 rad/s, where a force of 160 N shakes it. Design an absorber whose mass may swing 5 mm: find its spring and its mass.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| k2 | Absorber spring | N/m | 32000 | 1 % + 1 N/m |
| m2 | Absorber mass | kg | 12.8 | 1 % + 0.01 kg |

**Hints.** (1) The machine is still when k2/m2 = ω² of the running speed; the absorber then swings F0/k2. (2) k2 = F0/X2, then m2 = k2/ω².

| Slip | Feedback |
|---|---|
| 8.00 kg | Tune to the running speed, 50 rad/s, not to the machine's own 63.2 rad/s. |

**After a right answer.** 32 000 N/m and 12.8 kg.

<!-- block: V05-P108 | kind: item | objective: LO4 | fixture: V05-F33 -->

**Question.** A 200 kg machine on 800 kN/m is shaken by 200 N. An absorber of 10 kg on 40 kN/m is fitted, tuned to the machine's own frequency, 63.2 rad/s. Say what the machine does (a) at 63.2 rad/s, (b) at 66 rad/s, (c) at the lower of the pair's two new natural frequencies. Give its swing in (b).

**Choices for (a) and (c).**
- stands still
- swings in step with the force
- swings opposite to the force
- has no steady swing

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| a | At 63.2 rad/s | choice | stands still | exact |
| b | At 66 rad/s | mm | 0.478 | 1 % + 0.005 mm |
| c | At the lower new frequency | choice | no steady swing | exact |

**Hints.** (1) Tuned: X1 = 0 only when k2/m2 = ω². (2) The absorber adds two resonances, one on each side.

| Slip | Feedback |
|---|---|
| "Stands still" for (c) | The absorber works at one speed only. It adds a resonance on each side. |
| 2.81 mm for (b) | That is the machine without the absorber. |

**After a right answer.** It stands still at 63.2 rad/s, swings 0.478 mm at 66 rad/s (2.81 mm without the absorber), and has no steady swing at 56.6 rad/s. The other new resonance is at 70.7 rad/s.

## Recap

<!-- block: V05-recap | kind: recap -->

Two masses joined by springs have two natural frequencies, each with its own shape. A small mass tuned to the running speed can hold a machine still at that one speed, and it brings a new resonance on each side.

| Quantity | Formula | Condition |
|---|---|---|
| Frequency equation | m1 m2 ω⁴ − (m1 k22 + m2 k11) ω² + (k11 k22 − kc²) = 0 | k11 = kA + kc, k22 = kc + kB; no damping |
| Shape | X2/X1 = (k11 − m1 ω²)/kc | each root |
| Node | 1/(1 − X2/X1) of the middle spring from mass 1 | opposite mode |
| Two rotors | ω² = kt (J1 + J2)/(J1 J2); node at J2/(J1 + J2) from rotor 1 | shaft free to turn |
| Free motion | x1 = A1 cos ω1t + A2 cos ω2t; x2 = r1 A1 cos ω1t + r2 A2 cos ω2t | starting from rest |
| Tuned absorber | k2/m2 = ω²; swing of the absorber F0/k2; machine still | steady motion |

**Limits.** There is no damping, so a start never dies away and the machine is still only in the steady motion. The springs and the shaft have no mass. There are two masses only. Nothing here says anything about stress, wear or safety.

**Common mistakes.**
- Each mass has its own natural frequency. (The pair has two shared ones.)
- The pair always swings in one of its modes. (A free motion is usually a mix.)
- A mode shape gives the sizes of the swings. (It gives only their ratio.)
- An absorber soaks up the vibration. (It pushes back; nothing is lost.)
- An absorber works at every speed. (Only at the tuned one.)

**Print sheet.** The formula table and the first paragraph above.

**Back to the chapter page.** Dynamics and vibrations (not yet available).

## Figure briefs

<!-- block: V05-FIG1 | kind: figure-brief | used in: V05-intro -->

**Draw.** A block on two springs or mounts (the machine), a small block on a spring fixed on top of it, and an arrow for the shaking force on the machine.
**Label.** "machine", "small mass on a spring", "shaking force".
**Text alternative.** A machine on its mounts with a small mass on a spring bolted to its top and a shaking force pushing the machine.

<!-- block: V05-FIG2 | kind: figure-brief | used in: V05-C1, V05-C2, V05-A001 -->

**Draw.** Two blocks on one straight guide: wall, coil spring kA, block 1, coil spring kc, block 2, coil spring kB, wall. Arrows x1 and x2 pointing right. Two stills: both blocks shifted right; block 1 right and block 2 left.
**Label.** "1" and "2" on the blocks, kA, kc, kB, x1, x2, and the stretch of the middle spring x2 − x1.
**Text alternative.** Two masses on a straight line, joined by a middle spring and each held to a wall by a spring. In the first still both move right and the middle spring keeps its length. In the second they move towards each other and the middle spring is squeezed.

<!-- block: V05-FIG3 | kind: figure-brief | used in: V05-C3, V05-C4 -->

**Draw.** The two shapes of the preset as arrows on the blocks: equal arrows the same way; equal arrows opposite ways. A dot at the middle of the middle spring in the second.
**Label.** "20.0 rad/s, in step", "30.0 rad/s, opposite", "node".
**Text alternative.** In the first way both arrows are equal and point the same way. In the second they point opposite ways and the middle point of the middle spring stays still.

<!-- block: V05-FIG4 | kind: figure-brief | used in: V05-C4, V05-P003 -->

**Draw.** A shaft in two bearings with a small rotor at one end and a large rotor at the other, curved arrows twisting opposite ways, and a dot on the shaft near the large rotor.
**Label.** J1, J2, kt, "node at J2/(J1 + J2) from rotor 1".
**Text alternative.** Two rotors on a shaft twist opposite ways. A point of the shaft near the heavier rotor does not turn.
