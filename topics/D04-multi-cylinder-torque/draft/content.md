# D04 Multi-cylinder torque: lesson manuscript

<!-- manuscript: D04 | SSOT: topics/D04-multi-cylinder-torque/SSOT.md revision 0.3 | Phase B draft, 24 December 2026 | not reviewed, not approved -->
<!-- Reader's note (not learner text). Each block starts with a marker `<!-- block: ID | kind: ... -->` that carries the SSOT's stable ID; only the text between markers is for the learner. Kinds follow the app's lesson data: overview, concept (title, gist, body, equations, check), activity (start, instruction, guess, observation, more), worked, practice and item (prompt, given, answer fields with tolerance, steps or hints, slips with feedback, explanation), recap, figure brief. Every answer number is computed by reference/d04_reference.py or the chapter reference script; none is copied from a source. Teaching statements are recalled and need faculty review (SSOT 1.4). The engine-rig case (P008) is reference-only until D02 can add two engine curves (SSOT 2.3). -->

## Overview

<!-- block: D04-intro | kind: overview | figure: D04-FIG1 -->

**Question.** Four small cylinders do the same work per cycle as one large one. How much smaller is the swing of energy the flywheel has to carry?

A workshop owner must replace a single-cylinder four-stroke engine that drives a saw. A dealer offers the same total power as one large cylinder, or as two or four smaller ones on one shaft. Which runs smoothest? And does it matter when each cylinder fires?

**Your guess (not marked).** Put a second cylinder of the same size on the shaft. Does the swing of energy double, stay about the same, or fall? Write your guess down.

**Before you start.**
- A curve moved later by 180° has, at 400°, the value the first curve had at 220°.
- A four-stroke cycle is 720°.
- The fluctuation of energy is the swing of the stored energy between its highest and lowest values.

In *Four-stroke idealised torque* you built the torque curve of one cylinder. Its work is 750 J per cycle and its fluctuation of energy is 870.871 J. This lesson starts from that result.

**What you will be able to do.**
1. Build the torque curve of several cylinders on one shaft.
2. Find the firing delays from the cylinder count or a firing order.
3. Compare the swing of energy of several cylinders with one cylinder doing the same work.
4. Say what uneven firing costs.

**Time.** About 40 minutes.

**What this lesson leaves out.** Balance, the choice of crank arrangement, twisting of the crankshaft, and the speed and power of the whole engine. All cylinders are alike. Draft content, faculty review pending.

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

At 90°, cylinder 1 is in suction and gives −19.099 N·m. Cylinder 2, 360° behind, is in expansion and gives +668.451 N·m. The shaft has 649.352 N·m.

The work of the sum is simply the sum of the works. Two cylinders do twice the work of one. The smoothness is another matter: it depends on **when** each does its work.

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
| 1 | 870.871 J | 870.871 J | 1.000 |
| 2 | 679.467 J | 1741.741 J | 2.563 |
| 3 | 430.038 J | 2612.612 J | 6.075 |
| 4 | 187.500 J | 3483.482 J | 18.579 |
| 6 | 75.496 J | 5225.223 J | 69.212 |

Two cylinders already swing **less** than one, although they do twice the work.

**Equations.** ΔE of the equal-basis cylinder = n × ΔE of one. Ratio = that ÷ ΔE of the n cylinders.

**Check yourself.** Four cylinders swing by 187.5 J. One cylinder doing the same work swings by 3483.482 J. How many times smaller is the swing with four?
- 4 times. *Reply:* The number of cylinders is not the ratio.
- About 18.6 times. *Reply:* Right. 3483.482 ÷ 187.5 = 18.579.
- About 4.6 times. *Reply:* That compares with one small cylinder, not with one of the same work.

<!-- block: D04-C5 | kind: concept | objective: LO3 | figure: D04-FIG4 | corrects: M-f -->

### Why even spacing works

**In one line.** Even spacing cancels every part of the curve that does not repeat n times a cycle.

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

Take two four-stroke cylinders. With delays 0° and 360°, a working stroke comes every turn. The swing is 679.467 J.

With delays 0° and 180° both working strokes fall in the second turn. The first turn has none. The swing is 1118.757 J: more than one cylinder alone (870.871 J), although the work has doubled.

Two cylinders that fire together, delays 0° and 0°, are just one cylinder of twice the size. The swing is 1741.741 J and nothing is gained.

For four-stroke cylinders, never space the delays over 360°. Four cylinders 90° apart on a 720° cycle swing by 1896.690 J, against 187.500 J when 180° apart.

**Equations.** For four-stroke cylinders, even spacing = 720° / n.

**Check yourself.** Why can two cylinders be worse than one?
- Because two cylinders do more work. *Reply:* More work is not the problem. It is when the work comes.
- Because the two working strokes can come one after the other. *Reply:* Right. Then a whole turn has no drive.
- Because a firing order is missing. *Reply:* The order does not change the combined curve.

## Experiment

<!-- block: D04-A001 | kind: activity | objective: LO1, LO3 | fixtures: D04-F2-1, D04-F2-2 -->

### Activity 1: Add a second cylinder

**Start.** One cylinder on a 720° cycle, paused, with the cursor at 0°. Its swing of energy is 870.871 J.

**Do this.** Add a second cylinder that fires 360° after the first. Move the cursor and watch the two parts and their sum.

**Your guess (not marked).** Will the fluctuation of energy double, stay about the same, or fall?

**What to look for.** The thin curves of each cylinder, the heavy sum, and the line "One cylinder doing the same work".

**What you will read.** "The work per cycle is now 1500 J and the mean torque 119.366 N·m. The swing of energy is 679.467 J, less than the 870.871 J of one cylinder. One cylinder doing the same 1500 J would swing by 1741.741 J, 2.563 times as much."

**More.**
- The parts at the cursor. At 90°: −19.099 and +668.451 N·m, sum 649.352 N·m.
- The coefficient of fluctuation of energy: 0.452978.

<!-- block: D04-A002 | kind: activity | objective: LO3, LO2 | fixtures: D04-F2-3, D04-F2-4, D04-F2-6, D04-F3, D04-F1c -->

### Activity 2: Count up

**Start.** Two cylinders 360° apart, paused.

**Do this.** Try three, four and six cylinders, spaced evenly over the 720° cycle.

**Your guess (not marked).** With four cylinders, how much smaller will the swing be than for one cylinder doing the same work: about 4 times, about 10 times, or more?

**What to look for.** How the sum flattens, and where the torque falls below zero.

**What you will read.** "Three cylinders swing by 430.038 J, four by 187.500 J and six by 75.496 J. Against one cylinder doing the same work that is 6.075, 18.579 and 69.212 times smaller. With four the torque never falls below zero; with six it stays between 261.014 and 534.761 N·m."

**More.**
- Firing orders 1-3-4-2 and 1-2-4-3 give the same curve.
- Choose the other curve on a 360° cycle, 1000 + 400 sin 2θ − 150 cos 4θ. Two cylinders 180° apart gain nothing: the swing against one cylinder of the same work stays 1.000. Three cylinders cancel the swing completely: "The cylinders cancel each other's rise and fall exactly." The ratio then reads "Not defined: the combined torque does not fluctuate."

<!-- block: D04-A003 | kind: activity | objective: LO4 | fixtures: D04-F2-2u, D04-F6, D04-F8 -->

### Activity 3: Space them badly

**Start.** Two cylinders 360° apart, paused.

**Do this.** Make the second cylinder fire 180° after the first instead of 360°.

**Your guess (not marked).** The two cylinders now fire close together. Better or worse than one cylinder?

**What to look for.** Which half of the cycle has the working strokes, and how deep the energy curve goes.

**What you will read.** "The swing is now 1118.757 J, more than one cylinder alone (870.871 J), although the work has doubled. Both working strokes come in the second turn, and the first turn has none."

**More.**
- "These cylinders do not fire at equal intervals. Look at the gaps between working strokes."
- Delays 0° and 0°: "The cylinders that fire together act on the shaft like one larger cylinder." The swing is 1741.741 J.
- Four cylinders 90° apart: "These delays are spaced for a 360° cycle. On a 720° cycle they leave a long stretch without a working stroke." The swing is 1896.690 J.
- Messages for a bad entry: "A firing delay must lie from 0 up to, but not including, the cycle angle (here 720°)." "This delay would fit a four-stroke cycle of 720°. Check which cycle these cylinders have." "Give one firing delay for each cylinder." "The firing order must name every cylinder once." "Cylinders on a 360° cycle and on a 720° cycle cannot be added on one axis." "Say whether these cylinders have a 360° or a 720° cycle." "Choose from 1 to 12 cylinders."

## Solved problems

<!-- block: D04-P001 | kind: worked | objective: LO1 | method: M1 | fixture: D04-F2-2 | lab: D04-A001 -->

### Two cylinders 360° apart

**Problem.** A four-stroke cylinder with stroke works −30, −220, +1050 and −50 J, drawn as triangles, has a twin on the same shaft that fires 360° after it. Find the shaft torque at 90°, 450°, 540° and 630°, the work per cycle and the mean torque.

**Solution.**
1. Cylinder 2 is 360° behind. At θ it is where cylinder 1 is at θ − 360° (the same as θ + 360° on a 720° cycle).
2. At 90°: cylinder 1 is in suction, −19.099 N·m; cylinder 2 is at 450°, in expansion, +668.451 N·m. The sum is +649.352 N·m.
3. At 450° the two swap, so the sum is again +649.352 N·m.
4. At 540° both are at the end of a stroke: the sum is 0.
5. At 630°: −31.831 + (−140.056) = −171.887 N·m, the smallest value of the sum.
6. Work per cycle = 2 × 750 = 1500 J. Mean torque = 1500 / 4π = 119.366 N·m.

| Field | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| T90 | Shaft torque at 90° | N·m | 649.352 | 0.5 % + 0.05 N·m |
| T450 | Shaft torque at 450° | N·m | 649.352 | 0.5 % + 0.05 N·m |
| T540 | Shaft torque at 540° | N·m | 0 | 0.05 N·m |
| T630 | Shaft torque at 630° | N·m | -171.887 | 0.5 % + 0.05 N·m |
| W | Work per cycle | J | 1500 | 0.5 % + 0.5 J |
| Tm | Mean torque | N·m | 119.366 | 0.5 % + 0.05 N·m |

<!-- block: D04-P002 | kind: practice | objective: LO1 | method: M1 | fixture: D04-F10 -->

**Problem.** A cylinder has stroke works −40, −260, +1300 and −60 J, as triangles. Two of them on one shaft fire 360° apart. Find the shaft torque at 450°, the work per cycle, the mean torque and the fluctuation of energy (read from the plot table).

| Field | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| T450 | Shaft torque at 450° | N·m | 802.141 | 0.5 % + 0.05 N·m |
| W | Work per cycle | J | 1880 | 0.5 % + 0.5 J |
| Tm | Mean torque | N·m | 149.606 | 0.5 % + 0.05 N·m |
| dE | Fluctuation of energy | J | 833.829 | 0.5 % + 0.5 J |

**Hints.** (1) At 450° the second cylinder is where the first is at 90°. (2) The peak of a triangle is twice its area divided by π. (3) The work per cycle is twice one cylinder's.

| Slip | Feedback |
|---|---|
| Both cylinders read at 450°, giving twice the expansion torque | The second cylinder is 360° behind. Read it at 90°. |
| The work of one cylinder only | There are two cylinders. |

**Solution.** At 450° cylinder 1 is at its expansion peak and cylinder 2 is in suction at 90°: the sum is 802.141 N·m. Work 1880 J, mean 149.606 N·m, fluctuation 833.829 J.

<!-- block: D04-P003 | kind: worked | objective: LO2 | method: M2 | fixture: D04-F3 -->

### Firing delays

**Problem.** Find the firing delays for (a) three, four and six cylinders evenly spaced on a four-stroke cycle; (b) three and two cylinders on a 360° cycle; (c) four cylinders on 720° firing in the order 1-3-4-2.

**Solution.**
1. Even spacing is the cycle divided by the number of cylinders.
2. (a) 720°/3 = 240°: 0°, 240°, 480°. 720°/4 = 180°: 0°, 180°, 360°, 540°. 720°/6 = 120°: 0°, 120°, 240°, 360°, 480°, 600°.
3. (b) 360°/3 = 120°: 0°, 120°, 240°. 360°/2 = 180°: 0°, 180°.
4. (c) The order gives the places: cylinder 1 fires first (0°), cylinder 3 second (180°), cylinder 4 third (360°), cylinder 2 fourth (540°). Listed by cylinder number: 0°, 540°, 180°, 360°.
5. The order 1-2-4-3 gives 0°, 180°, 540°, 360°: the same four delays, so the same combined curve.

| Field | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| a3 | Three on 720° | degrees | 0, 240, 480 | 0.5° |
| a4 | Four on 720° | degrees | 0, 180, 360, 540 | 0.5° |
| a6 | Six on 720° | degrees | 0, 120, 240, 360, 480, 600 | 0.5° |
| b3 | Three on 360° | degrees | 0, 120, 240 | 0.5° |
| b2 | Two on 360° | degrees | 0, 180 | 0.5° |
| c | Order 1-3-4-2, cylinders 1 to 4 | degrees | 0, 540, 180, 360 | 0.5° |

<!-- block: D04-P004 | kind: practice | objective: LO2 | method: M2 | fixture: D04-F11 -->

**Problem.** Six cylinders on a 720° cycle fire in the order 1-5-3-6-2-4. Give the firing delays of cylinders 1 to 6.

| Field | Quantity | Unit | Answer | Accepted |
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

**Problem.** One cylinder's torque on a 360° cycle is 400 + 250 sin θ − 90 cos 2θ + 60 sin 3θ + 25 cos 6θ N·m. Three such cylinders have cranks 120° apart. Find the combined torque, the fluctuations of energy and the equal-basis ratio.

**Solution.**
1. Moving a wave that repeats k times by 120° turns it by k × 120°. Three copies cancel unless k × 120° is a whole number of turns, that is unless k is a multiple of 3.
2. So the survivors are k = 3 and k = 6: the shaft torque is 1200 + 180 sin 3θ + 75 cos 6θ N·m.
3. One cylinder: work 2513.274 J, fluctuation 550.615 J, coefficient 0.219083.
4. Three: work 7539.822 J, fluctuation 128.854 J, coefficient 0.017090.
5. One cylinder doing the same work swings by 3 × 550.615 = 1651.846 J, 12.820 times as much.

| Field | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| dE1 | Fluctuation of one | J | 550.615 | 0.5 % + 0.5 J |
| dE3 | Fluctuation of three | J | 128.854 | 0.5 % + 0.5 J |
| dEeq | Equal-basis fluctuation | J | 1651.846 | 0.5 % + 0.5 J |
| r | Equal-basis ratio | — | 12.820 | 0.5 % + 0.005 |

<!-- block: D04-P006 | kind: practice | objective: LO3 | method: M3 | fixture: D04-F12 -->

**Problem.** One cylinder gives 300 + 120 sin θ + 80 cos 2θ − 40 sin 3θ + 30 sin 4θ N·m on a 360° cycle. Two such cylinders are 180° apart. Find the fluctuation of energy of the shaft and of one cylinder, and the equal-basis ratio.

| Field | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| dE2 | Fluctuation of two | J | 160.000 | 0.5 % + 0.5 J |
| dE1 | Fluctuation of one | J | 280.350 | 0.5 % + 0.5 J |
| r | Equal-basis ratio | — | 3.504 | 0.5 % + 0.005 |

**Hints.** (1) Which values of k are multiples of 2? (2) The stored energy of the sum is 80 sin 2θ + 15(1 − cos 4θ); the torque crosses its mean at 45°, 135°, 225° and 315°. (3) On an equal basis compare with twice one cylinder's fluctuation.

| Slip | Feedback |
|---|---|
| The sin θ and sin 3θ waves kept in the sum | With two cylinders only even values of k survive. |
| Compared with one cylinder only | The fair comparison is one cylinder doing the same work: twice one cylinder's fluctuation. |

**Solution.** The shaft torque is 600 + 160 cos 2θ + 60 sin 4θ N·m. The fluctuation is 160.000 J. One cylinder swings by 280.350 J, so the equal-basis ratio is 2 × 280.350 / 160 = 3.504.

<!-- block: D04-P007 | kind: worked | objective: LO3 | method: M4 | fixture: D04-F2-1, D04-F2-2, D04-F2-3, D04-F2-4, D04-F2-6 | lab: D04-A002 -->

### Four-stroke cylinders on an equal basis

**Problem.** The cylinder with stroke works −30, −220, +1050 and −50 J is used in groups of 1, 2, 3, 4 and 6, evenly spaced on 720°. Find each fluctuation of energy and its ratio to one cylinder doing the same work.

**Solution.**
1. The delays are 360°, 240°, 180° and 120° apart.
2. The work per cycle is 750, 1500, 2250, 3000 and 4500 J.
3. Fluctuation read from the combined curve: 870.871, 679.467, 430.038, 187.500 and 75.496 J.
4. One cylinder of the same work swings by n × 870.871 J: 870.871, 1741.741, 2612.612, 3483.482 and 5225.223 J.
5. The ratios are 1.000, 2.563, 6.075, 18.579 and 69.212.
6. Check for four cylinders: the half turns add to one triangle each, and the swing is 750/4 = 187.5 J.

| Field | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| r2 | Ratio, two cylinders | — | 2.563 | 0.5 % + 0.005 |
| r3 | Ratio, three cylinders | — | 6.075 | 0.5 % + 0.005 |
| r4 | Ratio, four cylinders | — | 18.579 | 0.5 % + 0.005 |
| r6 | Ratio, six cylinders | — | 69.212 | 0.5 % + 0.005 |

<!-- block: D04-P012 | kind: practice | objective: LO3 | method: M4 | fixture: D04-F10 -->

**Problem.** The two cylinders of P002 (stroke works −40, −260, +1300 and −60 J, 360° apart) swing by 833.829 J. One cylinder alone swings by 1075.620 J. Find the swing of one cylinder doing the same work as the two, and how many times smaller the swing of the two is.

| Field | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| dEeq | Equal-basis fluctuation | J | 2151.240 | 0.5 % + 0.5 J |
| r | Equal-basis ratio | — | 2.580 | 0.5 % + 0.005 |

**Hints.** (1) The two cylinders do twice the work of one. (2) Make one cylinder twice as strong: its swing doubles. (3) Divide by the swing of the two.

| Slip | Feedback |
|---|---|
| Ratio 1075.620 ÷ 833.829 | That compares with one small cylinder, which does half the work. |
| Equal-basis fluctuation left at 1075.620 J | One cylinder doing all 1880 J swings twice as much as one doing 940 J. |

**Solution.** The equal-basis cylinder swings by 2 × 1075.620 = 2151.240 J. The ratio is 2151.240 / 833.829 = 2.580.

<!-- block: D04-P008 | kind: worked | objective: LO3 | method: M5 | fixture: D04-F4 -->

### Two engines with cranks at right angles

**Problem.** Two engine rigs (crank 40 mm, rod 140 mm, reciprocating mass 0.8 kg, 100 rad/s, a 1200 N gas load that drives on both strokes) share one shaft, their cranks 90° apart, on a 360° cycle. One rig gives 192 J per turn, a mean torque of 30.558 N·m, a fluctuation of 28.153 J and a coefficient of 0.146629. Compare two rigs with one.

**Solution.**
1. The two curves are added angle by angle, the second 90° later.
2. The two rigs give a mean torque of 61.115 N·m, a fluctuation of 18.031 J and a coefficient of 0.046957.
3. One rig doing the same work would swing by 56.305 J.
4. The equal-basis ratio is 56.305 / 18.031 = 3.123.

| Field | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| Tm2 | Mean torque of two | N·m | 61.115 | 0.5 % + 0.05 N·m |
| dE2 | Fluctuation of two | J | 18.031 | 0.5 % + 0.5 J |
| r | Equal-basis ratio | — | 3.123 | 0.5 % + 0.005 |

**Note.** This case is shown for reading only. It waits until the program can add two engine curves.

<!-- block: D04-P009 | kind: worked | objective: LO4 | method: M6 | fixture: D04-F2-2u | lab: D04-A003 -->

### Firing 180° then 540° apart

**Problem.** The two cylinders of P001 now have the second firing 180° after the first. Find the fluctuation of energy and compare it with one cylinder and with even spacing.

**Solution.**
1. Delays 0° and 180°: the working strokes run from 360° to 540° and from 540° to 720°. Both are in the second turn.
2. The stored energy falls through the whole first turn to −1101.178 J at 380.331°. It is highest, +17.578 J, at 703.125°.
3. ΔE = 1118.757 J. The coefficient is 0.745838.
4. One cylinder alone swings by 870.871 J, so the pair swings by 247.886 J more. Even spacing gives 679.467 J.

| Field | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| dE | Fluctuation of energy | J | 1118.757 | 0.5 % + 0.5 J |
| CE | Coefficient | — | 0.745838 | 0.005 |
| extra | More than one cylinder alone | J | 247.886 | 0.5 % + 0.5 J |

<!-- block: D04-P010 | kind: practice | objective: LO4 | method: M6 | fixture: D04-F9 -->

**Problem.** Three of the preset cylinders fire at 0°, 180° and 360°. Find the fluctuation of energy, its coefficient, and how many times it is that of three evenly spaced cylinders.

| Field | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| dE | Fluctuation of energy | J | 952.712 | 0.5 % + 0.5 J |
| CE | Coefficient | — | 0.423428 | 0.005 |
| times | Times the evenly spaced value | — | 2.215 | 0.5 % + 0.005 |

**Hints.** (1) Even spacing would be 240°. (2) Find the longest stretch without a working stroke. (3) Compare with the 430.038 J of three evenly spaced cylinders.

| Slip | Feedback |
|---|---|
| 430.038 J, the evenly spaced value | These delays are 0°, 180° and 360°, not 0°, 240° and 480°. |
| Ratio upside down, below 1 | Divide the bunched swing by the even one. |

**Solution.** ΔE = 952.712 J and C_E = 0.423428, 2.215 times the 430.038 J of three evenly spaced cylinders.

<!-- block: D04-P011 | kind: worked | objective: LO4 | method: M6 | fixture: D04-F6 -->

### Cylinders that fire together

**Problem.** Two of the preset cylinders have the same firing delay. Find the fluctuation of energy and the equal-basis ratio.

**Solution.**
1. With equal delays the sum is twice one curve: one cylinder of twice the size.
2. ΔE = 2 × 870.871 = 1741.741 J. The coefficient stays 1.161161.
3. One cylinder doing the same work is the same thing, so the ratio is 1.000. Nothing is gained.

| Field | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| dE | Fluctuation of energy | J | 1741.741 | 0.5 % + 0.5 J |
| r | Equal-basis ratio | — | 1.000 | 0.005 |

## Assessment

<!-- block: D04-P101 | kind: item | objective: LO1 | fixture: D04-F13 -->

**Question.** A cylinder has stroke works −35, −210, +1100 and −45 J as triangles on 720°. Two such cylinders fire 360° apart. Find the shaft torque at 420°.

| Field | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| T420 | Shaft torque at 420° | N·m | 452.000 | 0.5 % + 0.05 N·m |

**Hints.** (1) Read cylinder 1 at 420°. (2) The second cylinder is 360° behind: read it at 60°. (3) Add with signs.

| Slip | Feedback |
|---|---|
| 933.709 | The second cylinder is 360° behind. At 420° it is where the first was at 60°. |

**After a right answer.** 466.854 − 14.854 = 452.000 N·m.

<!-- block: D04-P102 | kind: item | objective: LO1 | fixture: D04-F14 -->

**Question.** Three of the cylinders of P101 fire 240° apart. Find the work per cycle and the mean torque of the shaft.

| Field | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| W | Work per cycle | J | 2430 | 0.5 % + 0.5 J |
| Tm | Mean torque | N·m | 193.373 | 0.5 % + 0.05 N·m |

**Hints.** (1) The work per cycle of one cylinder is the sum of its four stroke works. (2) Divide the work by the angle of one cycle in radians.

| Slip | Feedback |
|---|---|
| 386.747 | The cycle is 720°. Divide the work by 4π, not 2π. |

**After a right answer.** 3 × 810 = 2430 J; 2430 / 4π = 193.373 N·m.

<!-- block: D04-P103 | kind: item | objective: LO2 | fixture: D04-F15 -->

**Question.** Five cylinders on a four-stroke cycle are evenly spaced. Give their firing delays.

| Field | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| d | Five delays | degrees | 0, 144, 288, 432, 576 | 0.5° |

**Hints.** (1) How long is one four-stroke cycle? (2) Divide it by the number of cylinders.

| Slip | Feedback |
|---|---|
| 0, 72, 144, 216, 288 | A four-stroke cycle is 720°. Divide 720° by 5. |

**After a right answer.** 720°/5 = 144°.

<!-- block: D04-P104 | kind: item | objective: LO2 | fixture: D04-F16 -->

**Question.** Three cylinders on a 720° cycle fire in the order 1-3-2, or in the order 1-2-3. Give the delays of cylinders 1, 2 and 3 for each order. Does the shaft torque curve change?

| Field | Quantity | Unit | Answer | Accepted |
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

**Question.** For the three cylinders of P102, read the fluctuation of energy of the shaft and its coefficient from the combined curve.

| Field | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| dE | Fluctuation of energy | J | 450.775 | 0.5 % + 0.5 J |
| CE | Coefficient | — | 0.1855 | 0.005 |

**Hints.** (1) The fluctuation is the highest stored energy minus the lowest. (2) The coefficient is the fluctuation divided by the work per cycle.

**After a right answer.** ΔE = 450.775 J and C_E = 450.775 / 2430 = 0.1855.

<!-- block: D04-P106 | kind: item | objective: LO3 | fixture: D04-F14 -->

**Question.** One cylinder of P101 alone swings by 906.820 J. The three cylinders of P102 swing by 450.775 J. How many times smaller is the swing of the three than that of one cylinder doing the same work?

| Field | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| r | Equal-basis ratio | — | 6.035 | 0.5 % + 0.005 |

**Hints.** (1) One cylinder doing the same work does three times the work. (2) Its swing is three times as large.

| Slip | Feedback |
|---|---|
| 2.012 | That compares with the one small cylinder. The fair comparison is one cylinder doing all 2430 J. |

**After a right answer.** 3 × 906.820 = 2720.459 J, and 2720.459 / 450.775 = 6.035.

<!-- block: D04-P107 | kind: item | objective: LO4 | fixture: D04-F2-2, D04-F2-2u -->

**Question.** Two of the preset cylinders: one pair fires 360° apart, another 180° apart. Which shaft runs smoother, and why?

A. The pair 360° apart, because the working strokes are spread over the cycle.
B. The pair 180° apart, because the two strokes come one straight after the other.
C. Both the same, because they do the same work.
D. The pair 180° apart, because it has the smaller delay.

| Field | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| pick | The answer | choice | A | exact |

**Hints.** (1) In which turn do the two working strokes fall? (2) How long does the shaft go without one?

| Slip | Feedback |
|---|---|
| B or D | The two working strokes come one after the other, so a whole turn has none. |
| C | The work is the same, but not when it comes. |

**After a right answer.** 360° apart swings by 679.467 J, 180° apart by 1118.757 J.

<!-- block: D04-P108 | kind: item | objective: LO4 | fixture: D04-F17 -->

**Question.** Four cylinders of P101 run on a 720° cycle, first spaced 90° apart, then 180° apart. Find both fluctuations of energy and their ratio.

| Field | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| dE90 | Fluctuation, 90° apart | J | 1992.247 | 0.5 % + 0.5 J |
| dE180 | Fluctuation, 180° apart | J | 202.500 | 0.5 % + 0.5 J |
| ratio | 90° value ÷ 180° value | — | 9.838 | 0.5 % + 0.005 |

**Hints.** (1) The even spacing for four cylinders is 720°/4. (2) With 90° spacing, which part of the cycle has no working stroke? (3) For 180° spacing you can use one cylinder's net work divided by 4.

| Slip | Feedback |
|---|---|
| "Spacing 90° is right" | 90° spacing is for a 360° cycle. On 720° it leaves 270° of the cycle without a working stroke. |

**After a right answer.** 1992.247 J against 202.500 J (810 J ÷ 4): a ratio of 9.838.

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
- Spacing four-stroke cylinders over 360°.
- Comparing with the small cylinder instead of one doing the same work.
- Thinking the firing order changes the curve.
- Adding parts at the same angle without the delay.

**Limits of the model.** All cylinders are alike, the single curve is taken as given, the shaft is rigid and there is no balance.

**Recall.**
1. Why do three cylinders 120° apart cancel the first and second waves but not the third?
2. Why can two cylinders be worse than one?

**Next.** Machines where the work comes in one short pulse per cycle.

## Figure briefs

<!-- block: D04-FIG1 | kind: figure-brief | used in: D04-intro, D04-C1, D04-C2 -->

**Draw.** One 720° axis. Two copies of the single-cylinder torque curve, thin, in two colours and two dash patterns: the second shifted by 360°. Their sum, heavy. A cursor at 90° with the two parts and the sum marked.
**Label.** "720° = one cycle", the delays 0° and 360°, "−19.099 + 668.451 = 649.352 N·m".
**Text alternative.** Two equal curves, one a whole turn later than the other, and their sum. At 90° one cylinder gives −19.099 N·m and the other +668.451 N·m, so the shaft has 649.352 N·m.

<!-- block: D04-FIG2 | kind: figure-brief | used in: D04-C3, D04-C6 -->

**Draw.** Four cylinders drawn as numbered blocks under the axis with their delays for order 1-3-4-2 and for order 1-2-4-3 side by side, above each the same summed curve. A second panel: two cylinders 180° apart, both working strokes in the second turn.
**Label.** The delays by cylinder number; "same sum"; "no working stroke in the first turn".
**Text alternative.** Two firing orders give different delays to the cylinders but the same combined curve. Two cylinders 180° apart put both working strokes in the second turn and none in the first.

<!-- block: D04-FIG3 | kind: figure-brief | used in: D04-C4, D04-A002 -->

**Draw.** Pairs of bars for 1, 2, 3, 4 and 6 cylinders: the swing of the evenly spaced group, and beside it the swing of one cylinder doing the same work.
**Label.** 870.871, 679.467, 430.038, 187.500, 75.496 J against 870.871, 1741.741, 2612.612, 3483.482, 5225.223 J.
**Text alternative.** As cylinders are added, the group's swing falls while the swing of one large cylinder doing the same work rises.

<!-- block: D04-FIG4 | kind: figure-brief | used in: D04-C5 -->

**Draw.** The one-cylinder curve 400 + 250 sin θ − 90 cos 2θ + 60 sin 3θ + 25 cos 6θ over 360°, and below it the three-cylinder sum 1200 + 180 sin 3θ + 75 cos 6θ.
**Label.** The two equations; "waves 1 and 2 cancel; 3 and 6 remain".
**Text alternative.** The sum of three cylinders is flatter than one: only the waves repeating three and six times a cycle remain.
