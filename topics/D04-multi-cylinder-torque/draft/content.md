# D04 Multi-cylinder torque: lesson manuscript

<!-- manuscript: D04 | SSOT: topics/D04-multi-cylinder-torque/SSOT.md revision 0.4 | Phase B draft, 24 December 2026 | not reviewed, not approved -->
<!-- Reader's note (not learner text). In answer tables the first column is the internal field key and is never rendered. Each block starts with a marker `<!-- block: ID | kind: ... -->` that carries the SSOT's stable ID; only the text between markers is for the learner. Kinds follow the app's lesson data: overview, concept (title, gist, body, equations, check), activity (start, instruction, guess, observation, more), worked, practice and item (prompt, given, answer fields with tolerance, steps or hints, slips with feedback, explanation), recap, figure brief. Every answer number is computed by reference/d04_reference.py or the chapter reference script; none is copied from a source. Teaching statements are recalled and need faculty review (SSOT 1.4). The engine-rig case (P008) is reference-only until D01 and D02 are built (SSOT 2.3); their specifications now provide for adding two engine curves. -->

## Overview

<!-- block: D04-intro | kind: overview | figure: D04-FIG1 -->

**Question.** Four small cylinders do the same work per cycle as one large one. How much smaller is the swing of energy the flywheel has to carry?

A workshop owner must replace a single-cylinder four-stroke engine that drives a saw. A dealer offers the same total power as one large cylinder, or as two or four smaller ones on one shaft. Which runs smoothest? And does it matter when each cylinder fires?

**Your guess (not marked).** Put a second cylinder of the same size on the shaft. Does the swing of energy double, stay about the same, or fall? Write your guess down.

**Before you start.**
- A curve moved later by 180° has, at 400°, the value the first curve had at 220°.
- A four-stroke cycle is 720°.
- The fluctuation of energy is the swing of the stored energy between its highest and lowest values.

In *Four-stroke idealised torque* you built the torque curve of one cylinder. Its work is 750 J per cycle and its fluctuation of energy is 870.9 J. This lesson starts from that result.

**What you will be able to do.**
1. Build the torque curve of several cylinders on one shaft.
2. Find the firing delays from the cylinder count or a firing order.
3. Compare the swing of energy of several cylinders with one cylinder doing the same work.
4. Say what uneven firing costs.

**Time.** About 40 minutes.

**What this lesson leaves out.** Balance, the choice of crank arrangement, twisting of the crankshaft, and the speed and power of the whole engine. All cylinders are alike.

Results are shown to four figures. Each step is worked with the unrounded values, so the last figure can differ by one if you work from the rounded ones.

**Symbols.**

| Symbol | Meaning | Unit |
|---|---|---|
| Θ | Angle of one cycle, 360° or 720° | degrees or rad |
| n | Number of cylinders | — |
| d | Firing delay of a cylinder: how far its cycle runs behind cylinder 1's | degrees |
| T, T_1 | Torque on the shaft, and torque of one cylinder | N·m |
| T_m | Mean torque of the shaft | N·m |
| W | Work per cycle | J |
| ΔE | Fluctuation of energy | J |
| C_E | Fluctuation of energy ÷ work per cycle | — |

## Concepts

<!-- block: D04-C1 | kind: concept | objective: LO1 | figure: D04-FIG1 -->

### One shaft, one cycle

**In one line.** Every cylinder has the same torque curve, moved later by its firing delay.

All the cylinders turn the same crankshaft, so they share its angle. A second cylinder of the same kind does everything the first does, only later. We call how much later its **firing delay**.

The cycle must be stated first. A four-stroke cylinder repeats every 720°. A double-acting steam engine repeats every 360°. Curves on different cycles cannot be added on one axis.

**Equations.** Torque of cylinder i at angle θ is T_1(θ − d_i), read round the cycle Θ.

**Check yourself.** Cylinder 2 fires 360° after cylinder 1 on a 720° cycle. At 90°, which part of its cycle is cylinder 2 in?
- The same as cylinder 1 at 90°. *Reply:* Cylinder 2 is 360° behind, so it is not at the same point.
- The same as cylinder 1 at 450°. *Reply:* Right. 90° − 360° is the same as 450° on a 720° cycle.
- The same as cylinder 1 at 180°. *Reply:* The delay is 360°, not 90°.

<!-- block: D04-C2 | kind: concept | objective: LO1 | figure: D04-FIG1 -->

### Add the curves angle by angle

**In one line.** The shaft feels the sum of the torques of all cylinders at the same angle.

At 90°, cylinder 1 is in suction and gives −19.10 N·m. Cylinder 2, 360° behind, is in expansion and gives +668.5 N·m. The shaft has 649.4 N·m.

This sum is called the **combined curve**. The work of the sum is simply the sum of the works. Two cylinders do twice the work of one. The smoothness is another matter: it depends on **when** each does its work.

**Equations.** T(θ) = Σ T_1(θ − d_i). Work per cycle of n cylinders = n × work of one.

**Check yourself.** A third cylinder is added. What happens to the work per cycle?
- It does not change. *Reply:* Each cylinder adds its own work.
- It grows by the work of one cylinder. *Reply:* Right.
- It depends on the delay. *Reply:* The delay changes the shape of the sum, not its work.

<!-- block: D04-C3 | kind: concept | objective: LO2 | figure: D04-FIG2 | corrects: M-b -->

### Firing delays and firing order

**In one line.** For even spacing, divide the cycle by the number of cylinders.

For four four-stroke cylinders the delay step is 720° / 4 = 180°: the delays are 0°, 180°, 360° and 540°. For four cylinders on a 360° cycle the step is 90°.

A **firing order** lists the cylinders in the order they fire. For order 1-3-4-2, cylinder 1 fires first (delay 0°), cylinder 3 second (180°), cylinder 4 third (360°) and cylinder 2 last (540°).

The order 1-2-4-3 gives the same four delays to different cylinders. The shaft cannot tell which cylinder is which, so the combined curve is the same. A firing order matters for other things, such as balance, which this lesson does not cover.

**Equations.** Delay of the cylinder in place p of the order = (p − 1) × Θ / n.

**Check yourself.** Six cylinders on a 720° cycle are evenly spaced. What is the step between firing delays?
- 60°. *Reply:* That is 360° / 6. A four-stroke cycle is 720°.
- 120°. *Reply:* Right. 720° / 6.
- 180°. *Reply:* That would be four cylinders.

<!-- block: D04-C4 | kind: concept | objective: LO3 | figure: D04-FIG3 | corrects: M-a, M-e -->

### Compare like with like

**In one line.** Compare n cylinders with one cylinder that does the same work per cycle.

Adding cylinders adds work. If you compare four small cylinders with one small cylinder, you mix two changes. The fair comparison keeps the same cycle, the same work per cycle and the same shape of curve, and uses one larger cylinder.

That larger cylinder swings by n times as much as one small one.

| Cylinders, evenly spaced | Swing of energy | One cylinder doing the same work | Ratio |
|---|---|---|---|
| 1 | 870.9 J | 870.9 J | 1.000 |
| 2 | 679.5 J | 1742 J | 2.563 |
| 3 | 430.0 J | 2613 J | 6.075 |
| 4 | 187.5 J | 3483 J | 18.58 |
| 6 | 75.50 J | 5225 J | 69.21 |

Two cylinders already swing **less** than one, although they do twice the work.

**Equations.** ΔE of the equal-basis cylinder = n × ΔE of one. Ratio = that ÷ ΔE of the n cylinders.

**Check yourself.** Four cylinders swing by 187.5 J. One cylinder doing the same work swings by 3483 J. How many times smaller is the swing with four?
- 4 times. *Reply:* The number of cylinders is not the ratio.
- About 18.6 times. *Reply:* Right. 3483 ÷ 187.5 = 18.58.
- About 4.6 times. *Reply:* That compares with one small cylinder, not with one of the same work.

<!-- block: D04-C5 | kind: concept | objective: LO3 | figure: D04-FIG4 | corrects: M-f -->

### Why even spacing works

**In one line.** Even spacing cancels every part of the curve that does not repeat a multiple of n times in a cycle.

A torque curve can be written as a mean plus waves that repeat once, twice, three times, and so on, in one cycle. Moving a cylinder's curve later turns each wave. With n cylinders evenly spaced, the turned waves cancel each other, except those that repeat n, 2n, 3n… times. Those add up to n times as large. The mean also becomes n times as large.

For one cylinder on a 360° cycle with 400 + 250 sin θ − 90 cos 2θ + 60 sin 3θ + 25 cos 6θ N·m, three cylinders 120° apart give 1200 + 180 sin 3θ + 75 cos 6θ N·m.

This also shows a warning. A curve whose waves repeat only an even number of times gains nothing from a second cylinder half a turn later: every wave survives.

**Equations.** For even spacing, T = n T_m1 + n × (waves of one cylinder with k = n, 2n, …).

**Check yourself.** Five cylinders are evenly spaced. Which of these waves of one cylinder survive: repeating 2, 5 or 7 times a cycle?
- Only 5. *Reply:* Right. Only multiples of 5 survive.
- 2 and 7. *Reply:* These cancel among five evenly spaced cylinders.
- All of them. *Reply:* Then even spacing would do nothing.

<!-- block: D04-C6 | kind: concept | objective: LO4 | figure: D04-FIG2 | corrects: M-c, M-d -->

### Bad timing

**In one line.** Working strokes that come close together leave a long stretch with no drive, and the energy swings widely.

Take two four-stroke cylinders. With delays 0° and 360°, a working stroke comes every turn. The swing is 679.5 J.

With delays 0° and 180° both working strokes fall in the second turn. The first turn has none. The swing is 1119 J: more than one cylinder alone (870.9 J), although the work has doubled.

Two cylinders that fire together, delays 0° and 0°, are just one cylinder of twice the size. The swing is 1742 J and nothing is gained.

For four-stroke cylinders, divide 720° by the number of cylinders, never 360°. Four cylinders 90° apart on a 720° cycle swing by 1897 J, against 187.5 J when 180° apart.

**Equations.** For four-stroke cylinders, even spacing = 720° / n.

**Check yourself.** Why can two cylinders be worse than one?
- Because two cylinders do more work. *Reply:* More work is not the problem. It is when the work comes.
- Because the two working strokes can come one after the other. *Reply:* Right. Then a whole turn has no drive.
- Because a firing order is missing. *Reply:* The order does not change the combined curve.

## Experiment

<!-- block: D04-A001 | kind: activity | objective: LO1, LO3 | fixtures: D04-F2-1, D04-F2-2 -->

### Activity 1: Add a second cylinder

**Start.** One cylinder on a 720° cycle, paused, with the cursor at 0°. Its swing of energy is 870.9 J.

**The table under the plot.** Open **More** to see a table: the crank angle, the torque of each cylinder, their sum (the combined curve) and the stored energy. The fluctuation of energy ΔE is the highest stored energy in the table minus the lowest.

**Do this.** Add a second cylinder that fires 360° after the first. Move the cursor and watch the two parts and their sum.

**Your guess (not marked).** Will the fluctuation of energy double, stay about the same, or fall?

**What to look for.** The thin curves of each cylinder, the heavy sum, and the line "One cylinder doing the same work".

**What you will read.** "The work per cycle is now 1500 J and the mean torque 119.4 N·m. The swing of energy is 679.5 J, less than the 870.9 J of one cylinder. One cylinder doing the same 1500 J would swing by 1742 J, 2.563 times as much."

**More.**
- The parts at the cursor. At 90°: −19.10 and +668.5 N·m, sum 649.4 N·m.
- The coefficient of fluctuation of energy: 0.4530.

<!-- block: D04-A002 | kind: activity | objective: LO3, LO2 | fixtures: D04-F2-3, D04-F2-4, D04-F2-6, D04-F3, D04-F1c -->

### Activity 2: Count up

**Start.** Two cylinders 360° apart, paused.

**Do this.** Try three, four and six cylinders, spaced evenly over the 720° cycle.

**Your guess (not marked).** With four cylinders, how much smaller will the swing be than for one cylinder doing the same work: about 4 times, about 10 times, or more?

**What to look for.** How the sum flattens, and where the torque falls below zero.

**What you will read.** "Three cylinders swing by 430.0 J, four by 187.5 J and six by 75.50 J. Against one cylinder doing the same work that is 6.075, 18.58 and 69.21 times smaller. With four the torque never falls below zero; with six it stays between 261.0 and 534.8 N·m."

**More.**
- Firing orders 1-3-4-2 and 1-2-4-3 give the same curve.
- Choose the other curve on a 360° cycle, 1000 + 400 sin 2θ − 150 cos 4θ. Two cylinders 180° apart gain nothing: the swing against one cylinder of the same work stays 1.000. Three cylinders cancel the swing completely: "The cylinders cancel each other's rise and fall exactly." The ratio then reads "Not defined: the combined torque does not fluctuate."

<!-- block: D04-A003 | kind: activity | objective: LO4 | fixtures: D04-F2-2u, D04-F6, D04-F8 -->

### Activity 3: Space them badly

**Start.** Two cylinders 360° apart, paused.

**Do this.** Make the second cylinder fire 180° after the first instead of 360°.

**Your guess (not marked).** The two cylinders now fire close together. Better or worse than one cylinder?

**What to look for.** Which half of the cycle has the working strokes, and how deep the energy curve goes.

**What you will read.** "The swing is now 1119 J, more than one cylinder alone (870.9 J), although the work has doubled. Both working strokes come in the second turn, and the first turn has none."

**More.**
- "These cylinders do not fire at equal intervals. Look at the gaps between working strokes."
- Delays 0° and 0°: "The cylinders that fire together act on the shaft like one larger cylinder." The swing is 1742 J.
- Four cylinders 90° apart: "These delays are spaced for a 360° cycle. On a 720° cycle they leave a long stretch without a working stroke." The swing is 1897 J.
- Messages for a bad entry: "A firing delay must lie from 0 up to, but not including, the cycle angle (here 720°)." "This delay would fit a four-stroke cycle of 720°. Check which cycle these cylinders have." "Give one firing delay for each cylinder." "The firing order must name every cylinder once." "Cylinders on a 360° cycle and on a 720° cycle cannot be added on one axis." "Say whether these cylinders have a 360° or a 720° cycle." "Choose from 1 to 12 cylinders."

### Explore

"Change one thing at a time and watch the sum and its stored energy. Keep a run to compare the next one with it."

**The controls.** "Explore: set the shaft yourself". "Cylinders on the shaft" (1, 2, 3, 4 or 6). "Curve of each cylinder": "The four-stroke cylinder of this lesson, on a 720° cycle." "The curve 1000 + 400 sin 2θ − 150 cos 4θ, on a 360° cycle." "The engine rig: 40 mm crank, 1200 N of gas on both strokes, 100 rad/s, on a 360° cycle." "How they fire": "Evenly spaced", "In a firing order" or "A delay for each cylinder". "Keep this run to compare" and "Stop comparing". The curves are named "Four-stroke (720°)", "Waves (360°)" and "Engine rig (360°)". For a firing order: "Firing order, for example 1-3-4-2". For typed delays: "Firing delay of cylinder 1 (°)", and so on for each cylinder.

**What you will read.** "2 cylinders swing by 679.5 J. One cylinder doing the same work would swing by 1742 J. Ratio: 2.563." With one cylinder: "One cylinder swings by 870.9 J." Under More, with two or more: "This swing is 0.7802 times the swing of one of these cylinders alone."

**With a kept run.** "The kept run swings by 28.15 J and this one by 18.03 J. What changed: the number of cylinders, from 1 to 2; the firing delays, from (0°) to (0°, 90°)." Before any change: "Nothing has been changed yet." The kept line on the plot is named, for example, "Kept: 1 cylinder, delays 0°". When the two cycles differ: "Their cycles differ, so the two are not drawn on one axis."

## Solved problems

<!-- block: D04-P001 | kind: worked | objective: LO1 | method: M1 | fixture: D04-F2-2 | lab: D04-A001 -->

### Two cylinders 360° apart

Some problems below ask for a fluctuation of energy ΔE that has no short hand method. Read it from the table under the plot: it is the highest stored energy minus the lowest.

**Problem.** A four-stroke cylinder with stroke works −30, −220, +1050 and −50 J, drawn as triangles, has a twin on the same shaft that fires 360° after it. Find the shaft torque at 90°, 450°, 540° and 630°, the work per cycle and the mean torque.

**Solution.**
1. Cylinder 2 is 360° behind. At θ it is where cylinder 1 is at θ − 360° (the same as θ + 360° on a 720° cycle).
2. At 90°: cylinder 1 is in suction, −19.10 N·m; cylinder 2 is at 450°, in expansion, +668.5 N·m. The sum is +649.4 N·m.
3. At 450° the two swap, so the sum is again +649.4 N·m.
4. At 540° both are at the end of a stroke: the sum is 0.
5. At 630°: −31.83 + (−140.1) = −171.9 N·m, the smallest value of the sum.
6. Work per cycle = 2 × 750 = 1500 J. Mean torque = 1500 / 4π = 119.4 N·m.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| T90 | Shaft torque at 90° | N·m | 649.4 | 0.5 % + 0.05 N·m |
| T450 | Shaft torque at 450° | N·m | 649.4 | 0.5 % + 0.05 N·m |
| T540 | Shaft torque at 540° | N·m | 0 | 0.05 N·m |
| T630 | Shaft torque at 630° | N·m | -171.9 | 0.5 % + 0.05 N·m |
| W | Work per cycle | J | 1500 | 0.5 % + 0.5 J |
| Tm | Mean torque | N·m | 119.4 | 0.5 % + 0.05 N·m |

<!-- block: D04-P002 | kind: practice | objective: LO1 | method: M1 | fixture: D04-F10 -->

### Two larger cylinders 360° apart

**Problem.** A cylinder has stroke works −40, −260, +1300 and −60 J, as triangles. Two of them on one shaft fire 360° apart. Find the shaft torque at 450°, the work per cycle, the mean torque and the fluctuation of energy.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| T450 | Shaft torque at 450° | N·m | 802.1 | 0.5 % + 0.05 N·m |
| W | Work per cycle | J | 1880 | 0.5 % + 0.5 J |
| Tm | Mean torque | N·m | 149.6 | 0.5 % + 0.05 N·m |
| dE | Fluctuation of energy | J | 833.8 | 0.5 % + 0.5 J |

**Hints.** (1) At 450° the second cylinder is where the first is at 90°. (2) The peak of a triangle is twice its area divided by π. (3) The work per cycle is twice one cylinder's. (4) The shaft torque is the same in every turn: a tall triangle above zero, then a shallow one below. The swing is the part of the tall triangle above the mean line.

| Slip | Feedback |
|---|---|
| Both cylinders read at 450°, giving twice the expansion torque | The second cylinder is 360° behind. Read it at 90°. |
| The work of one cylinder only | There are two cylinders. |

**Solution.** At 450° cylinder 1 is at its expansion peak and cylinder 2 is in suction at 90°: the sum is 802.1 N·m. Work 1880 J, mean 149.6 N·m. In every turn the shaft torque is a triangle of area 1300 − 40 = 1260 J and peak 802.1 N·m, then one of −260 − 60 = −320 J. The part of the tall triangle above the mean is a smaller triangle of the same shape, so ΔE = 1260 × (1 − 149.6/802.1)² = 833.8 J.

<!-- block: D04-P003 | kind: worked | objective: LO2 | method: M2 | fixture: D04-F3 -->

### Firing delays

**Problem.** Find the firing delays for (a) three, four and six cylinders evenly spaced on a four-stroke cycle; (b) three and two cylinders on a 360° cycle; (c) four cylinders on 720° firing in the order 1-3-4-2.

**Solution.**
1. Even spacing is the cycle divided by the number of cylinders.
2. (a) 720°/3 = 240°: 0°, 240°, 480°. 720°/4 = 180°: 0°, 180°, 360°, 540°. 720°/6 = 120°: 0°, 120°, 240°, 360°, 480°, 600°.
3. (b) 360°/3 = 120°: 0°, 120°, 240°. 360°/2 = 180°: 0°, 180°.
4. (c) The order gives the places: cylinder 1 fires first (0°), cylinder 3 second (180°), cylinder 4 third (360°), cylinder 2 fourth (540°). Listed by cylinder number: 0°, 540°, 180°, 360°.
5. The order 1-2-4-3 gives 0°, 180°, 540°, 360°: the same four delays, so the same combined curve.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| a3 | Three on 720° | degrees | 0, 240, 480 | 0.5° |
| a4 | Four on 720° | degrees | 0, 180, 360, 540 | 0.5° |
| a6 | Six on 720° | degrees | 0, 120, 240, 360, 480, 600 | 0.5° |
| b3 | Three on 360° | degrees | 0, 120, 240 | 0.5° |
| b2 | Two on 360° | degrees | 0, 180 | 0.5° |
| c | Order 1-3-4-2, cylinders 1 to 4 | degrees | 0, 540, 180, 360 | 0.5° |

<!-- block: D04-P004 | kind: practice | objective: LO2 | method: M2 | fixture: D04-F11 -->

### Delays from a six-cylinder firing order

**Problem.** Six cylinders on a 720° cycle fire in the order 1-5-3-6-2-4. Give the firing delays of cylinders 1 to 6.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| d | Delays of cylinders 1 to 6 | degrees | 0, 480, 240, 600, 120, 360 | 0.5° |

**Hints.** (1) The step is 720°/6. (2) A cylinder's place in the order gives its delay. (3) Write the delays by cylinder number, not by place.

| Slip | Feedback |
|---|---|
| Delays written in the order of firing | Cylinder 5 fires second, so cylinder 5 gets the second delay. List them by cylinder number. |
| A step of 60° | The cycle is 720°, not 360°. |

**Solution.** Places: 1 first (0°), 5 second (120°), 3 third (240°), 6 fourth (360°), 2 fifth (480°), 4 sixth (600°). By cylinder: 0°, 480°, 240°, 600°, 120°, 360°. The swing of energy is the same as for six evenly spaced cylinders in any order.

<!-- block: D04-P005 | kind: worked | objective: LO3 | method: M3 | fixture: D04-F1 -->

### Which waves survive

**Problem.** One cylinder's torque on a 360° cycle is 400 + 250 sin θ − 90 cos 2θ + 60 sin 3θ + 25 cos 6θ N·m. Three such cylinders have cranks 120° apart. Find the combined torque, the fluctuations of energy and the equal-basis ratio. Read the fluctuation of one cylinder from the table under the plot.

**Solution.**
1. Moving a wave that repeats k times by 120° turns it by k × 120°. Three copies cancel unless k × 120° is a whole number of turns, that is unless k is a multiple of 3.
2. So the survivors are k = 3 and k = 6: the shaft torque is 1200 + 180 sin 3θ + 75 cos 6θ N·m.
3. One cylinder: work 2513 J, fluctuation 550.6 J (from the table under the plot), coefficient 0.2191.
4. Three: work 7540 J. The stored energy of the two surviving waves is E = 60(1 − cos 3θ) + 12.5 sin 6θ, from −4.427 J to 124.4 J. It turns where the torque crosses its mean, at sin 3θ = −0.3274. So the fluctuation is 128.9 J and the coefficient 0.01709.
5. One cylinder doing the same work swings by 3 × 550.6 = 1652 J, 12.82 times as much.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| dE1 | Fluctuation of one | J | 550.6 | 0.5 % + 0.5 J |
| dE3 | Fluctuation of three | J | 128.9 | 0.5 % + 0.5 J |
| dEeq | Equal-basis fluctuation | J | 1652 | 0.5 % + 0.5 J |
| r | Equal-basis ratio | — | 12.82 | 0.5 % + 0.005 |

<!-- block: D04-P006 | kind: practice | objective: LO3 | method: M3 | fixture: D04-F12 -->

### Which waves survive with two cylinders

**Problem.** One cylinder gives 300 + 120 sin θ + 80 cos 2θ − 40 sin 3θ + 30 sin 4θ N·m on a 360° cycle. Two such cylinders are 180° apart. Find the fluctuation of energy of the shaft and of one cylinder, and the equal-basis ratio. Read the fluctuation of one cylinder from the table under the plot.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| dE2 | Fluctuation of two | J | 160.0 | 0.5 % + 0.5 J |
| dE1 | Fluctuation of one | J | 280.3 | 0.5 % + 0.5 J |
| r | Equal-basis ratio | — | 3.504 | 0.5 % + 0.005 |

**Hints.** (1) Which values of k are multiples of 2? (2) The stored energy of the sum is 80 sin 2θ + 15(1 − cos 4θ); the torque crosses its mean at 45°, 135°, 225° and 315°. (3) On an equal basis compare with twice one cylinder's fluctuation.

| Slip | Feedback |
|---|---|
| The sin θ and sin 3θ waves kept in the sum | With two cylinders only even values of k survive. |
| Compared with one cylinder only | The fair comparison is one cylinder doing the same work: twice one cylinder's fluctuation. |

**Solution.** The shaft torque is 600 + 160 cos 2θ + 60 sin 4θ N·m. The stored energy 80 sin 2θ + 15(1 − cos 4θ) runs from −50 J to 110 J, so the fluctuation is 160.0 J. One cylinder swings by 280.3 J (from the table under the plot), so the equal-basis ratio is 2 × 280.3 / 160 = 3.504.

<!-- block: D04-P007 | kind: worked | objective: LO3 | method: M4 | fixture: D04-F2-1, D04-F2-2, D04-F2-3, D04-F2-4, D04-F2-6 | lab: D04-A002 -->

### Four-stroke cylinders on an equal basis

**Problem.** The cylinder with stroke works −30, −220, +1050 and −50 J is used in groups of 1, 2, 3, 4 and 6, evenly spaced on 720°. Find each fluctuation of energy and its ratio to one cylinder doing the same work.

**Solution.**
1. The delays are 360°, 240°, 180° and 120° apart.
2. The work per cycle is 750, 1500, 2250, 3000 and 4500 J.
3. Read each fluctuation from the table under the plot of that arrangement: 870.9, 679.5, 430.0, 187.5 and 75.50 J.
4. One cylinder of the same work swings by n × 870.9 J: 870.9, 1742, 2613, 3483 and 5225 J.
5. The ratios are 1.000, 2.563, 6.075, 18.58 and 69.21.
6. Check for four cylinders: the half turns add to one triangle each, and the swing is 750/4 = 187.5 J. Check for two cylinders: every turn has a triangle of 1020 J and peak 649.4 N·m, so the swing is 1020 × (1 − 119.4/649.4)² = 679.5 J.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| r2 | Ratio, two cylinders | — | 2.563 | 0.5 % + 0.005 |
| r3 | Ratio, three cylinders | — | 6.075 | 0.5 % + 0.005 |
| r4 | Ratio, four cylinders | — | 18.58 | 0.5 % + 0.005 |
| r6 | Ratio, six cylinders | — | 69.21 | 0.5 % + 0.005 |

<!-- block: D04-P012 | kind: practice | objective: LO3 | method: M4 | fixture: D04-F10 -->

### Two cylinders against one of the same work

**Problem.** Two cylinders with stroke works −40, −260, +1300 and −60 J, as triangles, fire 360° apart. Their shaft swings by 833.8 J. One such cylinder alone swings by 1076 J. Find the swing of one cylinder doing the same work as the two, and how many times smaller the swing of the two is.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| dEeq | Equal-basis fluctuation | J | 2151 | 0.5 % + 0.5 J |
| r | Equal-basis ratio | — | 2.580 | 0.5 % + 0.005 |

**Hints.** (1) The two cylinders do twice the work of one. (2) Make one cylinder twice as strong: its swing doubles. (3) Divide by the swing of the two.

| Slip | Feedback |
|---|---|
| Ratio 1076 ÷ 833.8 | That compares with one small cylinder, which does half the work. |
| Equal-basis fluctuation left at 1076 J | One cylinder doing all 1880 J swings twice as much as one doing 940 J. |

**Solution.** The equal-basis cylinder swings by 2 × 1076 = 2151 J. The ratio is 2151 / 833.8 = 2.580.

<!-- block: D04-P008 | kind: worked | objective: LO3 | method: M5 | fixture: D04-F4 -->

### Two engines with cranks at right angles

**Problem.** Two engine rigs (crank 40 mm, rod 140 mm, reciprocating mass 0.8 kg, 100 rad/s, a 1200 N gas load that drives on both strokes) share one shaft, their cranks 90° apart, on a 360° cycle. One rig gives 192 J per turn, a mean torque of 30.56 N·m, a fluctuation of 28.15 J and a coefficient of 0.1466. Compare two rigs with one.

**Solution.**
1. The two curves are added angle by angle, the second 90° later.
2. The table of the combined curve gives, for the two rigs, a mean torque of 61.12 N·m, a fluctuation of 18.03 J and a coefficient of 0.04696.
3. One rig doing the same work would swing by 56.31 J.
4. The equal-basis ratio is 56.31 / 18.03 = 3.123.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| Tm2 | Mean torque of two | N·m | 61.12 | 0.5 % + 0.05 N·m |
| dE2 | Fluctuation of two | J | 18.03 | 0.5 % + 0.5 J |
| r | Equal-basis ratio | — | 3.123 | 0.5 % + 0.005 |

<!-- block: D04-P009 | kind: worked | objective: LO4 | method: M6 | fixture: D04-F2-2u | lab: D04-A003 -->

### Firing 180° then 540° apart

**Problem.** Two cylinders, each with stroke works −30, −220, +1050 and −50 J, as triangles on 720°, share a shaft. The second fires 180° after the first. Find the fluctuation of energy and compare it with one cylinder and with even spacing.

**Solution.**
1. Delays 0° and 180°: the working strokes run from 360° to 540° and from 540° to 720°. Both are in the second turn.
2. Each half turn holds one triangle, the sum of the two strokes there: −80, −250, +830 and +1000 J. The mean work in a half turn is 375 J, so the stored energy at the ends of the half turns is 0, −455, −1080, −625 and 0 J. It is lowest where the third triangle climbs to the mean torque, −1101 J at 380.3°. It is highest where the fourth falls back to the mean, +17.58 J at 703.1°.
3. ΔE = 1119 J. The coefficient is 0.7458.
4. One cylinder alone swings by 870.9 J, so the pair swings by 247.9 J more. Even spacing gives 679.5 J.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| dE | Fluctuation of energy | J | 1119 | 0.5 % + 0.5 J |
| CE | Coefficient | — | 0.7458 | 0.005 |
| extra | More than one cylinder alone | J | 247.9 | 0.5 % + 0.5 J |

<!-- block: D04-P010 | kind: practice | objective: LO4 | method: M6 | fixture: D04-F9 -->

### Three cylinders bunched together

**Problem.** Three cylinders, each with stroke works −30, −220, +1050 and −50 J, as triangles on 720°, fire at 0°, 180° and 360°. Find the fluctuation of energy, its coefficient, and how many times it is that of three evenly spaced cylinders.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| dE | Fluctuation of energy | J | 952.7 | 0.5 % + 0.5 J |
| CE | Coefficient | — | 0.4234 | 0.005 |
| times | Times the evenly spaced value | — | 2.215 | 0.5 % + 0.005 |

**Hints.** (1) Even spacing would be 240°. (2) In each half turn the three strokes add to one triangle. Find the stored energy at the end of each half turn, then where the torque crosses its mean. (3) Compare with the 430.0 J of three evenly spaced cylinders.

| Slip | Feedback |
|---|---|
| 430.0 J, the evenly spaced value | These delays are 0°, 180° and 360°, not 0°, 240° and 480°. |
| Ratio upside down, below 1 | Divide the bunched swing by the even one. |

**Solution.** The triangles of the four half turns are +970, −300, +800 and +780 J, against a mean of 562.5 J per half turn. The stored energy at the ends is 0, 407.5, −455, −217.5 and 0 J. It is highest, 448.3 J, where the first triangle falls back to the mean, and lowest, −504.4 J, where the third climbs to it. So ΔE = 952.7 J and C_E = 0.4234, 2.215 times the 430.0 J of three evenly spaced cylinders.

<!-- block: D04-P011 | kind: worked | objective: LO4 | method: M6 | fixture: D04-F6 -->

### Cylinders that fire together

**Problem.** Two cylinders, each with stroke works −30, −220, +1050 and −50 J, as triangles on 720°, have the same firing delay. Find the fluctuation of energy and the equal-basis ratio.

**Solution.**
1. With equal delays the sum is twice one curve: one cylinder of twice the size.
2. ΔE = 2 × 870.9 = 1742 J. The coefficient stays 1.161.
3. One cylinder doing the same work is the same thing, so the ratio is 1.000. Nothing is gained.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| dE | Fluctuation of energy | J | 1742 | 0.5 % + 0.5 J |
| r | Equal-basis ratio | — | 1.000 | 0.005 |

## Assessment

<!-- block: D04-P101 | kind: item | objective: LO1 | fixture: D04-F13 -->

**Question.** A cylinder has stroke works −35, −210, +1100 and −45 J as triangles on 720°. Two such cylinders fire 360° apart. Find the shaft torque at 420°.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| T420 | Shaft torque at 420° | N·m | 452.0 | 0.5 % + 0.05 N·m |

**Hints.** (1) Read cylinder 1 at 420°. (2) The second cylinder is 360° behind: read it at 60°. (3) Add with signs.

| Slip | Feedback |
|---|---|
| 933.7 | The second cylinder is 360° behind. At 420° it is where the first was at 60°. |

**After a right answer.** 466.9 − 14.85 = 452.0 N·m.

<!-- block: D04-P102 | kind: item | objective: LO1 | fixture: D04-F14 -->

**Question.** A cylinder has stroke works −35, −210, +1100 and −45 J as triangles on 720°. Three such cylinders fire 240° apart. Find the work per cycle and the mean torque of the shaft.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| W | Work per cycle | J | 2430 | 0.5 % + 0.5 J |
| Tm | Mean torque | N·m | 193.4 | 0.5 % + 0.05 N·m |

**Hints.** (1) The work per cycle of one cylinder is the sum of its four stroke works. (2) Divide the work by the angle of one cycle in radians.

| Slip | Feedback |
|---|---|
| 386.7 | The cycle is 720°. Divide the work by 4π, not 2π. |

**After a right answer.** 3 × 810 = 2430 J; 2430 / 4π = 193.4 N·m.

<!-- block: D04-P103 | kind: item | objective: LO2 | fixture: D04-F15 -->

**Question.** Five cylinders on a four-stroke cycle are evenly spaced. Give their firing delays.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| d | Five delays | degrees | 0, 144, 288, 432, 576 | 0.5° |

**Hints.** (1) How long is one four-stroke cycle? (2) Divide it by the number of cylinders.

| Slip | Feedback |
|---|---|
| 0, 72, 144, 216, 288 | A four-stroke cycle is 720°. Divide 720° by 5. |

**After a right answer.** 720°/5 = 144°.

<!-- block: D04-P104 | kind: item | objective: LO2 | fixture: D04-F16 -->

**Question.** Three cylinders on a 720° cycle fire in the order 1-3-2, or in the order 1-2-3. Give the delays of cylinders 1, 2 and 3 for each order. Does the shaft torque curve change?

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| A | Delays for order 1-3-2 | degrees | 0, 480, 240 | 0.5° |
| B | Delays for order 1-2-3 | degrees | 0, 240, 480 | 0.5° |
| change | Does the shaft curve change? | choice | no | exact |

**Hints.** (1) The step is 720°/3. (2) Compare the two sets of delays, not their order.

| Slip | Feedback |
|---|---|
| Yes | The order only says which cylinder fires at each delay. The shaft adds the same three curves. |

**After a right answer.** Both orders use 0°, 240° and 480°, so the curve is the same.

<!-- block: D04-P105 | kind: item | objective: LO3 | fixture: D04-F14 -->

**Question.** A cylinder has stroke works −35, −210, +1100 and −45 J as triangles on 720°. Three such cylinders fire 240° apart. Read the fluctuation of energy of the shaft from the table under the plot, and find its coefficient.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| dE | Fluctuation of energy | J | 450.8 | 0.5 % + 0.5 J |
| CE | Coefficient | — | 0.1855 | 0.005 |

**Hints.** (1) The fluctuation is the highest stored energy minus the lowest. (2) The coefficient is the fluctuation divided by the work per cycle.

**After a right answer.** ΔE = 450.8 J and C_E = 450.8 / 2430 = 0.1855.

<!-- block: D04-P106 | kind: item | objective: LO3 | fixture: D04-F14 -->

**Question.** A cylinder with stroke works −35, −210, +1100 and −45 J as triangles on 720° swings by 906.8 J on its own. Three such cylinders, 240° apart, swing by 450.8 J. How many times smaller is the swing of the three than that of one cylinder doing the same work?

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| r | Equal-basis ratio | — | 6.035 | 0.5 % + 0.005 |

**Hints.** (1) One cylinder doing the same work does three times the work. (2) Its swing is three times as large.

| Slip | Feedback |
|---|---|
| 2.012 | That compares with the one small cylinder. The fair comparison is one cylinder doing all 2430 J. |

**After a right answer.** 3 × 906.8 = 2720 J, and 2720 / 450.8 = 6.035.

<!-- block: D04-P107 | kind: item | objective: LO4 | fixture: D04-F2-2, D04-F2-2u -->

**Question.** Take cylinders with stroke works −30, −220, +1050 and −50 J, as triangles on 720°. One pair of them fires 360° apart, another 180° apart. Which shaft runs smoother, and why?

A. The pair 360° apart, because the working strokes are spread over the cycle.
B. The pair 180° apart, because the two strokes come one straight after the other.
C. Both the same, because they do the same work.
D. The pair 180° apart, because it has the smaller delay.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| pick | The answer | choice | A | exact |

**Hints.** (1) In which turn do the two working strokes fall? (2) How long does the shaft go without one?

| Slip | Feedback |
|---|---|
| B or D | The two working strokes come one after the other, so a whole turn has none. |
| C | The work is the same, but not when it comes. |

**After a right answer.** 360° apart swings by 679.5 J, 180° apart by 1119 J.

<!-- block: D04-P108 | kind: item | objective: LO4 | fixture: D04-F17 -->

**Question.** A cylinder has stroke works −35, −210, +1100 and −45 J as triangles on 720°. Four such cylinders run on one shaft, first spaced 90° apart, then 180° apart. Find both fluctuations of energy, from the table under the plot or by hand, and their ratio.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| dE90 | Fluctuation, 90° apart | J | 1992 | 0.5 % + 0.5 J |
| dE180 | Fluctuation, 180° apart | J | 202.5 | 0.5 % + 0.5 J |
| ratio | 90° value ÷ 180° value | — | 9.838 | 0.5 % + 0.005 |

**Hints.** (1) The even spacing for four cylinders is 720°/4. (2) With 90° spacing, which part of the cycle has no working stroke? (3) For 180° spacing you can use one cylinder's net work divided by 4.

| Slip | Feedback |
|---|---|
| "Spacing 90° is right" | 90° spacing is for a 360° cycle. On 720° it leaves 270° of the cycle without a working stroke. |

**After a right answer.** 1992 J against 202.5 J (810 J ÷ 4): a ratio of 9.838.

## Recap

<!-- block: D04-recap | kind: recap -->

Several cylinders on one shaft add their torque curves, each moved by its firing delay on one declared cycle. Spaced evenly, they cancel most of each other's rise and fall; compared with one cylinder doing the same work, the swing of energy falls sharply. Bunched together, they can be worse than one cylinder.

| Formula | Meaning |
|---|---|
| T(θ) = Σ T_1(θ − d_i), round the cycle | The combined torque |
| d = Θ/n, Θ = 360° or 720° | Even spacing |
| W = n W_1; T_m = W/Θ | Work per cycle and mean of the shaft |
| ΔE_eq = n ΔE_1; ratio = ΔE_eq / ΔE | Equal basis: one cylinder doing the same work |
| Survivors: k = n, 2n, … | Waves left after even spacing |

**Common mistakes.**
- Dividing 360° by the number of cylinders. For four-stroke cylinders divide 720°, never 360°.
- Comparing with the small cylinder instead of one doing the same work.
- Thinking the firing order changes the curve.
- Adding parts at the same angle without the delay.

**Limits of the model.** All cylinders are alike, the single curve is taken as given, the shaft is rigid and there is no balance.

**Recall.**
1. Why do three cylinders 120° apart cancel the first and second waves but not the third?
2. Why can two cylinders be worse than one?

**Next.** Machines where the work comes in one short pulse per cycle: Intermittent machines (not yet available).

## Figure briefs

<!-- block: D04-FIG1 | kind: figure-brief | used in: D04-intro, D04-C1, D04-C2 -->

**Draw.** One 720° axis. Two copies of the single-cylinder torque curve, thin, in two colours and two dash patterns: the second shifted by 360°. Their sum, heavy. A cursor at 90° with the two parts and the sum marked.
**Label.** "720° = one cycle", the delays 0° and 360°, "−19.10 + 668.5 = 649.4 N·m".
**Text alternative.** Two equal curves, one a whole turn later than the other, and their sum. At 90° one cylinder gives −19.10 N·m and the other +668.5 N·m, so the shaft has 649.4 N·m.

<!-- block: D04-FIG2 | kind: figure-brief | used in: D04-C3, D04-C6 -->

**Draw.** Four cylinders drawn as numbered blocks under the axis with their delays for order 1-3-4-2 and for order 1-2-4-3 side by side, above each the same summed curve. A second panel: two cylinders 180° apart, both working strokes in the second turn.
**Label.** The delays by cylinder number; "same sum"; "no working stroke in the first turn".
**Text alternative.** Two firing orders give different delays to the cylinders but the same combined curve. Two cylinders 180° apart put both working strokes in the second turn and none in the first.

<!-- block: D04-FIG3 | kind: figure-brief | used in: D04-C4, D04-A002 -->

**Draw.** Pairs of bars for 1, 2, 3, 4 and 6 cylinders: the swing of the evenly spaced group, and beside it the swing of one cylinder doing the same work.
**Label.** 870.9, 679.5, 430.0, 187.5, 75.50 J against 870.9, 1742, 2613, 3483, 5225 J.
**Text alternative.** As cylinders are added, the group's swing falls while the swing of one large cylinder doing the same work rises.

<!-- block: D04-FIG4 | kind: figure-brief | used in: D04-C5 -->

**Draw.** The one-cylinder curve 400 + 250 sin θ − 90 cos 2θ + 60 sin 3θ + 25 cos 6θ over 360°, and below it the three-cylinder sum 1200 + 180 sin 3θ + 75 cos 6θ.
**Label.** The two equations; "waves 1 and 2 cancel; 3 and 6 remain".
**Text alternative.** The sum of three cylinders is flatter than one: only the waves repeating three and six times a cycle remain.
