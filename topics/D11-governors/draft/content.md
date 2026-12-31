# D11 Governors: lesson manuscript

<!-- manuscript: D11 | SSOT: topics/D11-governors/SSOT.md revision 0.4 | Phase B draft, 24 December 2026 | not reviewed, not approved -->
<!-- Reader's note (not learner text). In answer tables the first column is the internal field key and is never rendered. Each block starts with a marker `<!-- block: ID | kind: ... -->` that carries the SSOT's stable ID; only the text between markers is for the learner. Kinds follow the app's lesson data: overview, concept (title, gist, body, equations, check), activity (start, instruction, guess, observation, more), worked, practice and item (prompt, given, answer fields with tolerance, steps or hints, slips with feedback, explanation), recap, figure brief. Every answer number is computed by reference/d11_reference.py or the chapter reference script; none is copied from a source. Teaching statements are recalled and need faculty review (SSOT 1.4). g = 9.80665 m/s² everywhere. -->

## Overview

<!-- block: D11-intro | kind: overview | figure: D11-FIG1 -->

**Question.** The load drops and the engine speeds up. What brings the speed back?

A small generator set must keep its speed when the lights in a hostel are switched off. If the engine speeds up, the lamps flicker and clocks run fast.

A governor is the part that notices. It is a small linkage that spins with the engine. Its balls move out when the speed rises and move in when it falls. That movement slides a sleeve, and the sleeve moves the throttle.

**Your guess (not marked).** The lights go off and the engine starts to speed up. Will a heavier flywheel bring the speed back down? Write your guess down.

**Before you start.** In *Links, joints and constrained motion* you met pinned links and a sleeve that slides on a shaft. In *Friction and inclined plane* you met friction that acts against the way a body slips, or is about to slip.

You will also need:
- the pull toward the centre for a body going round: m ω² r;
- resolving a force, and moments about a point;
- angular speed: 1 rev/min = π/30 rad/s;
- a spring: force = starting force + stiffness × extra squeeze.

**What you will be able to do.**
1. Find the speed of a Watt or a Porter governor at a given ball position, and how much the speed changes over its travel.
2. Find the two speeds at which a sticky sleeve starts to rise and to fall, and the gap between them.
3. Find the spring a Hartnell governor needs, and say whether a spring setting holds a speed.
4. Say what a governor does that a flywheel cannot, and choose the right one.

**Time.** About 50 minutes.

**What this lesson leaves out.** These are the speeds at which the governor balances. It does not show how the engine gets there. The arms have no mass, and the engine's torque is not modelled.

**Symbols.**

| Symbol | Meaning | Unit |
|---|---|---|
| m | Mass of one ball | kg |
| m_s | Mass of the sleeve and what it carries | kg |
| L | Length of each arm | mm |
| r | Distance of a ball from the spindle | mm |
| h | Height of the top pivot above the balls, h = √(L² − r²), when the arms are pinned on the spindle axis | mm |
| r_low | Distance of the balls from the spindle at the inner stop | mm |
| a, b | Ball arm and sleeve arm of a bell crank | mm |
| r_f | Distance of a bell crank's fulcrum from the spindle | mm |
| ω, N | Spindle speed | rad/s, rev/min |
| S | Spring force on the sleeve | N |
| k | Spring stiffness | N/m |
| F | Friction force at the sleeve | N |
| g | Standard gravity, 9.80665 m/s² | m/s² |

## Concepts

<!-- block: D11-C1 | kind: concept | objective: LO4 | figure: D11-FIG2 | corrects: M-a -->

### Governor or flywheel

**In one line.** A flywheel evens out the speed inside each engine cycle; a governor deals with a lasting change of load.

An engine's speed can change in two ways.

**Inside each engine cycle** it speeds up and slows down as the power strokes come and go. A flywheel evens that out: it stores energy when the engine pushes and gives it back between pushes. One cycle is one turn for a two-stroke engine and two turns for a four-stroke engine.

**When the load changes**, the average speed itself drifts and stays changed. A governor notices and moves the throttle.

A flywheel cannot change the average speed. A governor does not smooth the speed inside a cycle.

**Check yourself.** The lights go off and the engine speeds up and stays fast. What brings the speed back?
- A heavier flywheel. *Reply:* A flywheel only lends energy and takes it back inside a cycle. It cannot change the average speed.
- A governor. *Reply:* Right. The governor feels the higher speed and closes the throttle a little.
- Nothing is needed. *Reply:* With less load the engine gets more fuel than it needs, so the speed stays high.

<!-- block: D11-C2 | kind: concept | objective: LO1 | figure: D11-FIG3 | corrects: M-e -->

### The balls are pulled in, not pushed out

**In one line.** Each ball needs a pull toward the spindle, and the arms give it.

Each ball goes round in a circle. To do that it must be pulled toward the spindle with m ω² r. The arms give that pull.

Go faster and the arms must pull harder. So the balls ride out until the arms can give that much pull. Nothing pushes the balls outward.

**Equations.** Pull needed toward the spindle: m ω² r. This pull is called the controlling force.

**Check yourself.** The speed doubles and the balls stay at the same place. How much harder must the arms pull?
- Twice as hard. *Reply:* The pull goes with the square of the speed.
- Four times as hard. *Reply:* Right. m ω² r: twice ω gives four times the pull.
- The same. *Reply:* The pull needed depends on the speed.

<!-- block: D11-C3 | kind: concept | objective: LO1 | figure: D11-FIG4 | corrects: M-b -->

### Watt and Porter governors

**In one line.** A heavy sleeve makes the same governor run faster.

In a **Watt** governor there are only arms and balls. Its speed depends on the height h alone. The mass of the balls cancels.

A **Porter** governor hangs a heavy sleeve on a second pair of arms. Now the arms must also hold the sleeve up. So at the same height it needs more speed.

**Equations.** Watt: ω² = g/h. Porter: ω² = (m + m_s) g / (m h). Here h = √(L² − r²), in metres in these formulas. The Porter formula holds when all four arms are the same length and their top and bottom pivots are on the spindle axis.

**Example.** A governor with 1.5 kg balls, a 12 kg sleeve and 250 mm arms runs at 200.6 rev/min with its balls 150 mm out. A Watt governor with the same arms runs at only 66.9 rev/min there: three times slower.

**Check yourself.** You make the sleeve heavier. With the balls at the same place, does the governor run slower or faster?
- Slower. *Reply:* The arms have more weight to hold up, so they need more pull, and that means more speed.
- Faster. *Reply:* Right. ω² = (m + m_s) g / (m h): a bigger m_s gives a bigger ω.
- The same. *Reply:* Only the Watt governor ignores mass. The Porter governor has the sleeve to hold up.

<!-- block: D11-C4 | kind: concept | objective: LO1 -->

### Travel, range and sensitiveness

**In one line.** The range is the change of speed from one stop to the other; dividing it by the average speed gives the sensitiveness.

The balls can only move between two stops. The speeds at the two stops differ by the **range**. The range divided by the average of the two speeds is the **sensitiveness**. A smaller number means the governor holds the speed more closely.

**Equations.** Range = N at the outer stop − N at the inner stop. Sensitiveness = range / average speed.

**Example.** The governor above runs at 200.6 rev/min at its inner stop and 231.6 rev/min at its outer stop. The range is 31.0 rev/min and the sensitiveness is 0.144.

**Check yourself.** Which would you rather have on a generator: a range of 31 rev/min or a range of 3 rev/min?
- 31 rev/min. *Reply:* A bigger range means the speed differs more between light and full load.
- 3 rev/min. *Reply:* Right, for a generator the speed should change very little. Too little has its own problem, which you meet with the spring.

<!-- block: D11-C5 | kind: concept | objective: LO2 | figure: D11-FIG5 | corrects: M-d -->

### Friction at the sleeve

**In one line.** Friction gives two speeds, one for rising and one for falling, with a gap between them where nothing moves.

Friction at the sleeve acts against the way the sleeve moves, or is about to move.

- Speeding up, friction holds the sleeve **down**. The speed must rise a little more before the sleeve moves.
- Slowing down, friction holds the sleeve **up**. The speed must fall a little more before it moves.

So there are two speeds, and between them nothing moves. This gap is the **dead band**.

**Equations.** Porter: ω² = (m g + m_s g ± F) / (m h), + for rising and − for falling. h is in metres, and all four arms are equal and pinned on the spindle axis.

**Check yourself.** The governor is balanced and friction at the sleeve is 20 N. You raise the speed very slightly. Does the sleeve move?
- Yes, at once. *Reply:* Friction holds it until the speed passes the rising speed.
- No, not until the speed reaches the rising speed. *Reply:* Right. Inside the dead band the sleeve stays where it is.

<!-- block: D11-C6 | kind: concept | objective: LO3 | figure: D11-FIG6 -->

### A spring instead of weight: Hartnell

**In one line.** A Hartnell governor balances the balls with a spring through two bell cranks.

A bell crank is a lever bent at a right angle. The ball arm a stands upright and the sleeve arm b lies level. A stiff spring pushes the sleeve down.

Take moments about the crank's fulcrum: the ball's pull m ω² r, acting through a, balances half the sleeve's load, acting through b. Each of the two cranks carries half the load.

As the balls go out, the sleeve rises and squeezes the spring harder.

**Equations.** m ω² r a = ½ (m_s g + S) b. S = S₁ + k (b/a)(r − r_low), where S₁ is the spring force with the balls at the inner stop.

The balls' own weight is left out. For the governor of Activity 3 it changes the speeds by less than half a percent.

**Check yourself.** You squeeze the spring harder at the start. With the balls at the same place, is the speed higher or lower?
- Higher. *Reply:* Right. A bigger S needs a bigger pull from the balls, so more speed.
- Lower. *Reply:* The balls must push against more spring force, so they need more speed.

<!-- block: D11-C7 | kind: concept | objective: LO3 | corrects: M-c -->

### Stable, isochronous, unstable

**In one line.** A governor is stable only if it needs more speed to push its balls further out.

- **Stable:** a higher speed is needed further out. Each speed has one place for the balls.
- **Isochronous:** one speed holds the balls anywhere. It sounds perfect, but the governor cannot choose a place, so the sleeve swings from stop to stop.
- **Unstable:** a lower speed is needed further out. It cannot hold a speed at all.

For a Hartnell governor the spring setting decides. Below S₁* it is stable.

**Equations.** S₁* = k (b/a) r_low − m_s g. S₁ < S₁*: stable. S₁ = S₁*: isochronous. S₁ > S₁*: unstable.

**More.** Plot the controlling force m ω² r against r. For a Hartnell governor it is a straight line. If the line meets the r axis to the right of the origin, the setting is stable; through the origin, isochronous; to the left, unstable.

**Check yourself.** Which setting would you fit to a generator?
- Isochronous. *Reply:* It cannot choose a sleeve position, so it hunts from stop to stop.
- Stable, close to isochronous. *Reply:* Right. It holds the speed closely and still has a definite position for each speed.
- Unstable. *Reply:* An unstable governor cannot hold any speed.

<!-- block: D11-C8 | kind: concept | objective: LO4 | corrects: M-c -->

### What the model leaves out

**In one line.** Balance speeds say where the balls end up, not how they get there.

A real governor and engine take time to settle. If the governor is too sensitive, it overshoots: the throttle swings open and shut and the speed rises and falls again and again. This is called **hunting**.

Two more words describe how strongly a governor can move a stiff throttle. The **effort** is the force it can give the throttle for a small change of speed. The **power** is that force times the distance the sleeve moves. This lesson names them and does not work them out.

**Check yourself.** What is hunting?
- The speed rising and falling again and again. *Reply:* Right. A governor that is too sensitive overshoots each time.
- Friction holding the sleeve. *Reply:* That is the dead band.

## Experiment

<!-- block: D11-A001 | kind: activity | objective: LO1, LO4 | fixtures: D11-F1, D11-F2, D11-F4 -->

### Activity 1: Change the load

**Start.** The engine drives the generator at full load. The throttle is wide open and the sleeve rests on its bottom stop. You see the governor from the front, and a graph of speed against ball position with its first point.

**Do this.** Switch the load from full to half to none, and watch the balls.

**Your guess (not marked).** Before you switch to no load: will the engine run faster, slower or at the same speed?

**What to look for.** Where the balls go, how far the sleeve rises, and what speed the engine settles at.

**What you will read.**
- Full load: "At full load the throttle is wide open, the sleeve is on its bottom stop and the engine runs at 201 rev/min."
- Half load: "At half load the balls move out, the sleeve rises 50 mm and the engine settles at 214 rev/min."
- No load: "With no load the balls move out to the top stop, the sleeve rises 100 mm and the engine settles at 232 rev/min instead of 201."

**More.**
- The curve with its three points, and the range 31.0 rev/min and sensitiveness 0.144.
- The Watt curve with the same arms, 66.9 to 77.2 rev/min: "Without the heavy sleeve the same arms would run three times slower."
- A note: "The throttle link here is a simple drawing: wide open at the bottom, shut at the top. A real engine's speed also depends on how its torque changes."
- A card: "A heavier flywheel?" It evens the speed inside each cycle. It cannot bring the average speed back.

<!-- block: D11-A002 | kind: activity | objective: LO2 | fixtures: D11-F6, D11-F8, D11-F9 -->

### Activity 2: The sticky sleeve

**Start.** The balls are 175 mm out, the engine runs at 212 rev/min and there is 20 N of friction at the sleeve. The stage says: "The sleeve stays put: friction holds it."

**Do this.** Change the speed slowly, up and then down. Use the slider or the − and + buttons.

**Your guess (not marked).** Before your first step up: will the sleeve move at once, or only after a bit more speed?

**What to look for.** The speed at which the sleeve first moves, going up and coming down.

**What you will read.**
- "Going up, the sleeve did not move until 228 rev/min."
- "Coming down, it stayed put until 206 rev/min." (The number depends on where the balls had reached.)
- Once you have seen both: "At 175 mm the sleeve does not move at all between 196 and 228 rev/min."
- With friction switched off: "Without friction the sleeve follows every change of speed."

**More.**
- At 175 mm the dead band is 32.2 rev/min, 0.152 of the average speed. For this governor the share is the same wherever the balls are.
- The two speeds drawn on the graph, with the gap shaded.
- At the bottom stop the rising speed is 215.2 rev/min and the falling speed 184.8 rev/min. On the stop the sleeve cannot fall anyway, so the lower speed is only seen once the sleeve has lifted.

<!-- block: D11-A003 | kind: activity | objective: LO3 | fixtures: D11-F11, D11-F12, D11-F13, D11-F14 -->

### Activity 3: Set the spring

**Start.** A Hartnell governor with 2 kg balls and a spring of 20 000 N/m. The spring setting is 1000 N. No curve is drawn yet.

**Do this.** Choose a spring setting, then press "Run through the travel". Do all three settings: 1000 N, 1284 N (isochronous) and 1500 N.

**Your guess (not marked).** Before 1500 N: will this governor be stable, hold one speed, or fail to hold a speed?

**What to look for.** Whether the speed rises, stays the same or falls as the balls go out.

**What you will read.**
- 1000 N: "The faster it runs, the further out the balls go: stable. 399 to 414 rev/min."
- 1284 N: "One speed, 450 rev/min, holds the balls anywhere: isochronous."
- 1500 N: "The balls go out as the speed falls: unstable. 485 down to 475 rev/min."

**More.**
- All three curves on one scale.
- S₁* = 1284.3 N: "Below it, the governor is stable."
- The controlling-force line for each setting; the sleeve lift, 26.7 mm.
- Try a speed: 1 rev/min above or below the balance speed, and see where the balls go.
- "The balls' own weight is left out here; it would change these speeds by less than half a percent."
- For the isochronous setting: a small change of speed sends the balls to a stop, and the engine hunts.
- A radius cursor, "Read the governor at a ball radius", in steps of 0.8 mm: "With 1500 N at 116.0 mm: 480.5 rev/min holds the balls there, the sleeve is up 10.7 mm, the spring pushes with 1713 N and the controlling force is 587.5 N."

**Links from the solved problems.** Worked problem 2: "Try friction at the sleeve in the Experiment, on another governor" (Activity 2). Practice problem 3: "Try spring settings in the Experiment, on another governor" (Activity 3). The Experiment then offers "Back to the solved problems".

**Figures added to the concepts.** Range: "Speed against ball radius for the governor of the first two activities: one line that rises from the inner stop to the outer stop." Stable, isochronous, unstable: "Speed against ball radius for three spring settings on one scale: the line of 1000 N rises, the isochronous line is level and the line of 1500 N falls." Under it, "More: the controlling force of the three settings".

## Solved problems

<!-- block: D11-P001 | kind: worked | objective: LO1 | method: M1 | fixture: D11-F19 -->

### Worked problem 1: A Porter governor over its travel

**Problem.** A Porter governor has balls of 2.5 kg each and a sleeve of 20 kg. All four arms are 300 mm long and pinned on the spindle axis. The balls move from 180 mm to 220 mm from the axis. Find the speeds at the two stops, the sleeve's lift, the range and the sensitiveness. How fast would a Watt governor with the same arms run at 180 mm?

**Given.** m = 2.5 kg, m_s = 20 kg, L = 300 mm, balls from 180 mm to 220 mm.

**Answers.**

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| h1 | Height at 180 mm | mm | 240.0 | 1 % + 0.1 mm |
| h2 | Height at 220 mm | mm | 204.0 | 1 % + 0.1 mm |
| N1 | Speed at 180 mm | rev/min | 183.1 | 1 % + 0.1 rev/min |
| N2 | Speed at 220 mm | rev/min | 198.6 | 1 % + 0.1 rev/min |
| lift | Sleeve lift | mm | 72.1 | 1 % + 0.1 mm |
| range | Range | rev/min | 15.5 | 1 % + 1 rev/min |
| sens | Sensitiveness | — | 0.0813 | 1 % + 0.005 |
| Watt | Watt speed at 180 mm | rev/min | 61.0 | 1 % + 0.1 rev/min |

**Solution.**
1. Heights: h = √(L² − r²). At 180 mm: √(300² − 180²) = 240.0 mm. At 220 mm: √(300² − 220²) = 204.0 mm.
2. Porter at 180 mm: ω² = (m + m_s) g / (m h) = 22.5 × 9.80665 / (2.5 × 0.240) = 367.7, so ω = 19.18 rad/s = 183.1 rev/min.
3. At 220 mm: ω² = 22.5 × 9.80665 / (2.5 × 0.2040) = 432.7, so ω = 20.80 rad/s = 198.6 rev/min.
4. The sleeve hangs 2h below the top pivot, so it rises 2 × (240.00 − 203.96) = 72.1 mm.
5. Range = 198.6 − 183.1 = 15.5 rev/min. Average = 190.9 rev/min. Sensitiveness = range / average = 0.0813 (from the unrounded speeds).
6. Watt at 180 mm: ω² = g/h = 9.80665 / 0.240, ω = 6.392 rad/s = 61.0 rev/min. That is one third of the Porter speed, because √(22.5/2.5) = 3: the heavy sleeve makes the governor run faster.

**What it means.** The balls move out only 40 mm while the speed changes by about 8 %.

<!-- block: D11-P002 | kind: worked | objective: LO2 | method: M2 | fixture: D11-F20 | lab: D11-A002 -->

### Worked problem 2: The same governor with friction

**Problem.** The governor of Worked problem 1 has 30 N of friction at its sleeve. With the balls at 180 mm, at what speeds does the sleeve start to rise and to fall? What is the dead band, and what share of the average speed is it?

**Given.** As before, F = 30 N, r = 180 mm, h = 240 mm.

**Answers.**

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| Nr | Speed at which it starts to rise | rev/min | 195.2 | 1 % + 0.1 rev/min |
| Nf | Speed at which it starts to fall | rev/min | 170.2 | 1 % + 0.1 rev/min |
| band | Dead band | rev/min | 25.0 | 1 % + 1 rev/min |
| share | Share of the average speed | — | 0.137 | 1 % + 0.005 |

**Solution.**
1. Rising: friction acts down, with the weight. ω² = (m g + m_s g + F) / (m h) = (22.5 × 9.80665 + 30) / (2.5 × 0.240) = 417.7, ω = 20.44 rad/s = 195.2 rev/min.
2. Falling: friction acts up. ω² = (220.65 − 30) / 0.600 = 317.7, ω = 17.83 rad/s = 170.2 rev/min.
3. Dead band = 195.2 − 170.2 = 25.0 rev/min. Average of the two = 182.7 rev/min, so the share is 0.137.
4. Check: without friction the speed is 183.1 rev/min, about 12 rev/min below the rising speed and 13 above the falling one. The gap is the same each side in ω², but not quite in rev/min.

**What it means.** Inside this band the engine's speed can wander and the throttle does not move.

<!-- block: D11-P003 | kind: worked | objective: LO3 | method: M3 | fixture: D11-F21 -->

### Worked problem 3: Choosing a Hartnell spring

**Problem.** A Hartnell governor has balls of 2.5 kg, a ball arm of 150 mm and a sleeve arm of 100 mm. The sleeve has a mass of 6 kg. It must run at 280 rev/min with the balls 120 mm from the axis, and at 300 rev/min with them 150 mm from the axis. Find the spring force at each place, the sleeve's lift and the spring's stiffness. Is the governor stable?

**Given.** m = 2.5 kg, a = 150 mm, b = 100 mm, m_s = 6 kg, (120 mm, 280 rev/min), (150 mm, 300 rev/min).

**Answers.**

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| S1 | Spring force at 120 mm | N | 715 | 1 % + 1 N |
| S2 | Spring force at 150 mm | N | 1051 | 1 % + 1 N |
| lift | Sleeve lift | mm | 20.0 | 1 % + 0.1 mm |
| k | Spring stiffness | N/m | 16828 | 1 % + 10 N/m |
| class | The governor is | choice | stable | exact |

**Solution.**
1. One crank: m ω² r a = ½ (m_s g + S) b, so S = 2 a m ω² r / b − m_s g.
2. At 120 mm: ω = 280 × π/30 = 29.32 rad/s, and m ω² r = 2.5 × 29.32² × 0.120 = 257.9 N. So S₁ = 2 × 0.150 × 257.9 / 0.100 − 6 × 9.80665 = 773.8 − 58.8 = 715 N.
3. At 150 mm: ω = 31.42 rad/s, m ω² r = 370.1 N, so S₂ = 3 × 370.1 − 58.8 = 1051 N.
4. Lift = (b/a)(r₂ − r₁) = (100/150) × 30 = 20.0 mm. Stiffness k = change of spring force / lift = 16 828 N/m (using the unrounded forces).
5. The speed rises as the balls go out (280 to 300 rev/min), so it is stable. Check: S₁* = k (b/a) r₁ − m_s g = 1287 N, and S₁ = 715 N is below it.

**What it means.** The same spring gives 291.3 rev/min with the balls at 135 mm, between the two.

<!-- block: D11-P004 | kind: practice | objective: LO1 | method: M1 | fixture: D11-F22 -->

### Practice problem 1: A Watt governor at two speeds

**Problem.** A Watt governor's arms are 300 mm long and pinned on the spindle axis. Find the height h and the ball position when it runs at 75 rev/min and at 80 rev/min. By how much do the balls rise?

**Given.** L = 300 mm; 75 rev/min, then 80 rev/min.

**Answers.**

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| h75 | Height at 75 rev/min | mm | 159.0 | 1 % + 0.1 mm |
| r75 | Ball position at 75 rev/min | mm | 254.4 | 1 % + 0.1 mm |
| h80 | Height at 80 rev/min | mm | 139.7 | 1 % + 0.1 mm |
| r80 | Ball position at 80 rev/min | mm | 265.5 | 1 % + 0.1 mm |
| rise | Rise of the balls | mm | 19.25 | 1 % + 0.1 mm |

**Hints.**
1. For a Watt governor ω² = g/h, with ω in rad/s and h in metres.
2. Then r = √(L² − h²).

**If your answer is …**

| Slip | Feedback |
|---|---|
| Heights of a few millimetres or less | You used rev/min as if it were rad/s. Multiply by π/30 first. |

**Full solution.**
1. 75 rev/min = 7.854 rad/s, so h = 9.80665 / 7.854² = 0.1590 m = 159.0 mm, and r = √(300² − 159.0²) = 254.4 mm.
2. 80 rev/min = 8.378 rad/s, so h = 139.7 mm and r = 265.5 mm.
3. The height falls by 19.25 mm (from the unrounded heights), so the balls rise 19.25 mm.

**What it means.** At these slow speeds 5 rev/min more lifts the balls 19.25 mm, which is easy to use. The movement shrinks quickly as the speed rises: from 300 to 320 rev/min the height h changes only from 9.94 mm to 8.73 mm, about 1 mm. At high speed a Watt governor hardly moves at all, and that is why it suits only slow engines.

<!-- block: D11-P005 | kind: practice | objective: LO2 | method: M2 | fixture: D11-F23 -->

### Practice problem 2: Friction on a bigger governor

**Problem.** A Porter governor has balls of 4 kg, a sleeve of 30 kg and arms of 350 mm, all pinned on the axis. With the balls 200 mm out there is 40 N of friction at the sleeve. Find the height h, the speeds at which the sleeve starts to rise and to fall, the dead band and its share of the average speed.

**Given.** m = 4 kg, m_s = 30 kg, L = 350 mm, r = 200 mm, F = 40 N.

**Answers.**

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| h | Height | mm | 287.2 | 1 % + 0.1 mm |
| Nr | Speed at which it starts to rise | rev/min | 172.2 | 1 % + 0.1 rev/min |
| Nf | Speed at which it starts to fall | rev/min | 152.6 | 1 % + 0.1 rev/min |
| band | Dead band | rev/min | 19.55 | 1 % + 1 rev/min |
| share | Share of the average speed | — | 0.120 | 1 % + 0.005 |

**Hints.**
1. h = √(L² − r²). Rising, friction adds to the weight; falling, it takes away.
2. ω² = (m g + m_s g ± F) / (m h).

**If your answer is …**

| Slip | Feedback |
|---|---|
| 9.48 for the dead band | That is only the gap above the no-friction speed. The band runs from the falling speed to the rising speed. |

**Full solution.**
1. h = √(350² − 200²) = 287.2 mm.
2. Rising: ω² = (34 × 9.80665 + 40) / (4 × 0.2872) = 325.0, ω = 18.03 rad/s = 172.2 rev/min.
3. Falling: ω² = (333.4 − 40) / 1.149 = 255.4, ω = 15.98 rad/s = 152.6 rev/min.
4. Dead band 19.55 rev/min (from the unrounded speeds), 0.120 of the average.

**What it means.** Without friction it would run at 162.7 rev/min, inside the band.

<!-- block: D11-P006 | kind: practice | objective: LO3 | method: M3 | fixture: D11-F24 | lab: D11-A003 -->

### Practice problem 3: A Hartnell spring

**Problem.** A Hartnell governor has balls of 1.8 kg, a ball arm of 100 mm, a sleeve arm of 60 mm and a sleeve of 4 kg. It must run at 300 rev/min with the balls 90 mm out, and at 315 rev/min with them 120 mm out. Find the two spring forces, the stiffness and the sleeve's lift. Is the setting stable?

**Given.** m = 1.8 kg, a = 100 mm, b = 60 mm, m_s = 4 kg, (90 mm, 300 rev/min), (120 mm, 315 rev/min).

**Answers.**

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| S1 | Spring force at 90 mm | N | 493.7 | 1 % + 1 N |
| S2 | Spring force at 120 mm | N | 744.2 | 1 % + 1 N |
| lift | Sleeve lift | mm | 18.0 | 1 % + 0.1 mm |
| k | Spring stiffness | N/m | 13916 | 1 % + 10 N/m |
| class | The setting is | choice | stable | exact |

**Hints.**
1. S = 2 a m ω² r / b − m_s g at each place.
2. The sleeve lifts (b/a)(r₂ − r₁). The stiffness is the change of force divided by the lift.

**If your answer is …**

| Slip | Feedback |
|---|---|
| About 153 N for a spring force | The arms are the wrong way round: the ball arm a goes with m ω² r, the sleeve arm b with the sleeve load. |

**Full solution.**
1. 300 rev/min = 31.42 rad/s: S₁ = 2 × 0.100 × 1.8 × 31.42² × 0.090 / 0.060 − 4 × 9.80665 = 533.0 − 39.2 = 493.7 N (from unrounded values).
2. 315 rev/min = 32.99 rad/s: S₂ = 744.2 N.
3. Lift = (60/100) × 30 = 18.0 mm. k = change of force / lift = 13 916 N/m (using the unrounded forces).
4. The speed rises as the balls go out, so it is stable. The isochronous setting would be 712.2 N, and S₁ is below it.

<!-- block: D11-P007 | kind: worked | objective: LO4 | method: M4 -->

### Worked problem 4: A generator and a welding machine

**Problem.** A one-cylinder diesel engine drives a generator for a workshop. Its speed rises and falls a little in every engine cycle, and when the welding machine is switched on, the speed drops and stays low. What does a flywheel do here, and what does a governor do?

**Answers.**

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| ripple | Which evens out the speed inside each cycle | choice | flywheel | exact |
| mean | Which brings back the average speed | choice | governor | exact |

**Solution.**
1. In each cycle the engine pushes in one stroke, but the generator takes power all the time. So the speed rises and falls once each cycle. A flywheel stores energy when the engine pushes and gives it back between pushes, so the rise and fall get smaller.
2. The welding machine raises the load for minutes. The average speed falls and stays down. No flywheel can bring it back: it only lends energy and takes it back inside a cycle.
3. A governor feels the lower average speed. Its balls move in, and through the sleeve it gives the engine more fuel, so the engine settles near its old speed.

**What it means.** A generator set needs both.

<!-- block: D11-P008 | kind: practice | objective: LO4 | method: M4 -->

### Practice problem 4: A water pump

**Problem.** A water pump is driven by a small petrol engine. When a second hose is opened the pump needs more power for an hour. The engine also has a slight speed ripple in every cycle. Which device keeps the pump at nearly the same speed after the second hose is opened, and which makes the ripple smaller?

**Answers.**

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| mean | Keeps the speed after the second hose opens | choice | governor | exact |
| ripple | Makes the ripple smaller | choice | flywheel | exact |

**Hints.**
1. Is the change inside one cycle, or does it last?
2. A flywheel cannot change the average speed.

**If your answer is …**

| Slip | Feedback |
|---|---|
| A flywheel for the second hose | The extra load lasts an hour. A flywheel only lends energy inside a cycle. |

**Full solution.** The second hose is a lasting change of load, so the governor deals with it by opening the throttle. The ripple inside each cycle is evened out by the flywheel.

## Assessment

<!-- assessment note (not learner text): two unseen items per objective; one at a time; Check, two hints on request, free retry; a number is right when |answer − expected| ≤ atol + 0.01 × |expected| (SSOT 3.6: speed atol 0.1 rev/min; range and dead band 1 rev/min; sensitiveness 0.005; force 1 N; stiffness 10 N/m; lengths 0.1 mm); classes and devices are chosen, never typed, exact match. g = 9.80665 m/s² is printed with every numerical item. -->

<!-- block: D11-P101 | kind: item | objective: LO1 | fixture: D11-F25 -->

**Question.** A Watt governor's arms are 200 mm long, pinned on the spindle axis. The balls run 120 mm from the axis. At what speed, in rev/min? (g = 9.80665 m/s²)

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| N | Speed | rev/min | 74.8 | 1 % + 0.1 rev/min |

**Hints.** (1) First find the height h = √(L² − r²). (2) ω² = g/h.

| Slip | Feedback |
|---|---|
| 66.9 | h is the height of the pivot above the balls, not the arm's length. |
| 86.3 | h is not the radius: h = √(200² − 120²) = 160 mm. |

**After a right answer.** h = 160 mm, ω = √(9.80665/0.160) = 7.829 rad/s = 74.8 rev/min.

<!-- block: D11-P102 | kind: item | objective: LO1 | fixture: D11-F26 -->

**Question.** A Porter governor has balls of 3 kg, a sleeve of 25 kg and four arms of 250 mm pinned on the axis. The balls move from 150 mm to 180 mm. Find the speeds at the two stops, the range and the sensitiveness. (g = 9.80665 m/s²)

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| N1 | Speed at 150 mm | rev/min | 204.3 | 1 % + 0.1 rev/min |
| N2 | Speed at 180 mm | rev/min | 219.3 | 1 % + 0.1 rev/min |
| range | Range | rev/min | 15.1 | 1 % + 1 rev/min |
| sens | Sensitiveness | — | 0.0711 | 1 % + 0.005 |

**Hints.** (1) h at each stop, then ω² = (m + m_s) g / (m h). (2) Sensitiveness = range ÷ average of the two speeds.

| Slip | Feedback |
|---|---|
| 66.9 and 71.8 | That is the Watt speed. The sleeve's weight must be held up too: multiply by √((m + m_s)/m). |

**After a right answer.** 204.3 and 219.3 rev/min; range 15.1, taken from the unrounded speeds; average 211.8; sensitiveness 0.0711.

<!-- block: D11-P103 | kind: item | objective: LO2 | fixture: D11-F27 -->

**Question.** A Porter governor has balls of 2 kg, a sleeve of 18 kg and arms of 300 mm pinned on the axis. With the balls 200 mm out there is 25 N of friction at the sleeve. At what speeds does the sleeve start to rise and to fall? (g = 9.80665 m/s²)

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| Nr | Starts to rise at | rev/min | 212.3 | 1 % + 0.1 rev/min |
| Nf | Starts to fall at | rev/min | 186.8 | 1 % + 0.1 rev/min |

**Hints.** (1) Rising, friction acts down with the sleeve's weight. (2) ω² = (m g + m_s g ± F) / (m h).

| Slip | Feedback |
|---|---|
| 200 for both | That is the speed without friction. Friction gives two speeds, one each side. |
| The two answers swapped | Rising, friction pushes the sleeve down, so it needs the larger speed. |

**After a right answer.** h = 223.6 mm; rising 212.3 rev/min, falling 186.8 rev/min.

<!-- block: D11-P104 | kind: item | objective: LO2 | fixture: D11-F28 -->

**Question.** A Hartnell governor has balls of 1.5 kg, a ball arm of 100 mm and a sleeve arm of 70 mm; the sleeve is 3 kg. With the balls 100 mm out the spring pushes the sleeve down with 600 N, and there is 15 N of friction at the sleeve. At what speeds does the sleeve start to rise and to fall? (g = 9.80665 m/s²)

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| Nr | Starts to rise at | rev/min | 370.3 | 1 % + 0.1 rev/min |
| Nf | Starts to fall at | rev/min | 361.6 | 1 % + 0.1 rev/min |

**Hints.** (1) m ω² r a = ½ (m_s g + S ± F) b. (2) Rising: + F.

| Slip | Feedback |
|---|---|
| 529 | The arms are the other way round: the ball arm a goes with m ω² r, the sleeve arm b with the sleeve load. |
| 524 | Each crank carries half the sleeve load: ½ (m_s g + S ± F). |

**After a right answer.** Rising 370.3 rev/min, falling 361.6 rev/min.

<!-- block: D11-P105 | kind: item | objective: LO3 | fixture: D11-F29 -->

**Question.** A Hartnell governor has balls of 2 kg, a ball arm of 120 mm, a sleeve arm of 90 mm and a sleeve of 8 kg. It must run at 360 rev/min with the balls 100 mm out, and at 380 rev/min with them 130 mm out. Find the two spring forces and the stiffness. (g = 9.80665 m/s²)

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| S1 | Spring force at 100 mm | N | 680 | 1 % + 1 N |
| S2 | Spring force at 130 mm | N | 1019 | 1 % + 1 N |
| k | Spring stiffness | N/m | 15108 | 1 % + 10 N/m |

**Hints.** (1) S = 2 a m ω² r / b − m_s g. (2) The spring is squeezed by the sleeve's lift (b/a)(r₂ − r₁), not by r₂ − r₁.

| Slip | Feedback |
|---|---|
| 11 331 N/m | The spring moves with the sleeve: divide by the lift (b/a)(r₂ − r₁) = 22.5 mm. |
| 758 and 1098 N | The sleeve's own weight does part of the work: take away m_s g. |

**After a right answer.** S₁ = 680 N, S₂ = 1019 N, lift 22.5 mm, k = 15 108 N/m (using the unrounded forces).

<!-- block: D11-P106 | kind: item | objective: LO3 | fixture: D11-F30 -->

**Question.** A Hartnell governor has balls of 1.6 kg, a ball arm of 100 mm, a sleeve arm of 80 mm, a sleeve of 4 kg and a spring of 15 000 N/m. The balls' inner stop is 90 mm out. Find the spring force at the inner stop that makes it isochronous. Then say whether it is stable, isochronous or unstable with a spring force of (a) 900 N, (b) 1200 N at the inner stop. (g = 9.80665 m/s²)

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| Siso | Isochronous spring force | N | 1041 | 1 % + 1 N |
| a | With 900 N | choice | stable | exact |
| b | With 1200 N | choice | unstable | exact |

**Hints.** (1) Isochronous when S₁ = k (b/a) r_low − m_s g. (2) Less spring force than that: stable.

| Slip | Feedback |
|---|---|
| (a) unstable and (b) stable | Check with speeds: with 900 N it runs at 488 rev/min at 90 mm and 494 at 110 mm, faster further out, so stable. |
| Too large by the sleeve's weight | Take away the sleeve's weight, 4 × 9.80665 N. |

**After a right answer.** S₁* = 15 000 × 0.8 × 0.090 − 4 × 9.80665 = 1041 N. 900 N is below it (stable); 1200 N is above it (unstable).

<!-- block: D11-P107 | kind: item | objective: LO4 -->

**Question.** A punching press is driven by a small motor. Each punch takes a large burst of energy once every two seconds; the speed dips during the punch and recovers before the next. Which keeps this dip small: (a) a heavier flywheel, (b) a governor, (c) both equally?

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| dev | Keeps the dip small | choice | a heavier flywheel | exact |

**Hints.** (1) Does the dip happen inside each cycle, or does the average speed change for good? (2) Which device stores energy and gives it back inside a cycle?

| Slip | Feedback |
|---|---|
| A governor | The average speed does not change. The dip is inside each cycle, which is a flywheel's job. |
| Both equally | A governor cannot act inside one cycle; it corrects the average speed. |

**After a right answer.** The flywheel gives the punch its energy and takes it back before the next punch.

<!-- block: D11-P108 | kind: item | objective: LO4 -->

**Question.** A hostel's generator: in the evening the load rises from 20 % to 90 % over a few minutes, and the engine's average speed falls by 8 % unless something opens the throttle. Which brings the average speed back: (a) a heavier flywheel, (b) a governor, (c) both? And can a heavier flywheel alone bring it back: yes or no?

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| dev | Brings the average speed back | choice | a governor | exact |
| fly | A heavier flywheel alone can | choice | no | exact |

**Hints.** (1) Is this a change inside each cycle or a lasting change of load? (2) A flywheel only lends energy inside a cycle.

| Slip | Feedback |
|---|---|
| A flywheel, or yes | A flywheel cannot change the average speed: the energy it lends must be paid back. The governor opens the throttle. |

**After a right answer.** A lasting change of load needs more fuel, and only the governor gives that.

## Recap

<!-- block: D11-recap | kind: recap -->

**Take-away.** A flywheel evens out the speed within a cycle. A governor moves the throttle when the load changes, and settles at a new average speed.

**Formulas and when they hold.**

| Quantity | Formula | When |
|---|---|---|
| Height | h = √(L² − r²) | arms pinned on the axis |
| Watt | ω² = g/h | arms and balls only |
| Porter | ω² = (m g + m_s g ± F)/(m h) | equal arms, pinned on the axis; + rising, − falling |
| Hartnell | m ω² r a = ½ (m_s g + S ± F) b; S = S₁ + k (b/a)(r − r_low) | balls' weight left out |
| Range, sensitiveness | N_top − N_bottom; range / average | over the travel |
| Stable spring | S₁ < k (b/a) r_low − m_s g | isochronous when equal |
| Spring design | S = 2 a m ω² r/b − m_s g; k = change of S / ((b/a) × change of r) | two stated speeds |

**Words.** Balance speed, range, sensitiveness, stable, isochronous, unstable, dead band, controlling force, hunting, effort, power.

**Mistakes to avoid.**
- A governor does not smooth the speed inside a cycle.
- A heavier sleeve makes the governor run faster, not slower.
- Isochronous is not best: it hunts.
- Friction gives two speeds, not just a slower one.
- Nothing pushes the balls out; the arms pull them in.

**Limits.** Balance speeds only. Arms without mass. No engine model. The Hartnell balls' weight left out.

**Recall.** (1) Why does a Porter governor run faster than a Watt governor at the same height? (2) Why can an isochronous governor not be used on its own?

**Next.** Gyroscopic effects (not yet available).

## Figure briefs

<!-- Figure briefs are for the illustrator (not learner text), except each "Text alternative", which is learner text. All figures are original drawings made from the model. -->

<!-- block: D11-FIG1 | kind: figure-brief | used in: D11-intro -->
**Draw.** An engine driving a generator that lights lamps. The governor stands on top of the engine; a lever links its sleeve to the throttle. A speed readout.
**Label.** "engine", "generator", "governor", "sleeve", "throttle", "speed (rev/min)".
**Text alternative.** An engine drives a generator that lights some lamps. A governor spins on top of the engine. Its sleeve moves a lever that opens or closes the throttle.

<!-- block: D11-FIG2 | kind: figure-brief | used in: D11-C1 -->
**Draw.** A graph of speed against time over several cycles: a small ripple on a level line; at one moment the load drops and the level steps up, then the governor brings it back.
**Label.** "ripple inside each cycle: the flywheel's job", "change of level: the governor's job".
**Text alternative.** A graph of speed against time. The speed wobbles a little in every cycle. When the load drops, the whole level moves up, and then comes back down.

<!-- block: D11-FIG3 | kind: figure-brief | used in: D11-C2 -->
**Draw.** One ball on its arm: its weight down, the arm's pull along the arm, and their sum drawn level, pointing at the spindle.
**Label.** "weight m g", "pull of the arm", "sum = m ω² r, toward the spindle".
**Text alternative.** A ball on an arm. Its weight pulls down and the arm pulls up and inward. Together they make one level pull toward the spindle.

<!-- block: D11-FIG4 | kind: figure-brief | used in: D11-C3, D11-C4, D11-A001 -->
**Draw.** Front view of a Watt governor and a Porter governor side by side at the same height, with the spindle upright, both balls, the sleeve and lower arms (Porter).
**Label.** "h", "r", "L", "balls", "sleeve".
**Text alternative.** Two governors drawn from the front. The first has only two arms with balls. The second also has a heavy sleeve joined to the balls by two lower arms.

<!-- block: D11-FIG5 | kind: figure-brief | used in: D11-C5, D11-A002 -->
**Draw.** The sleeve twice: rising, with its weight and friction both down; falling, with friction up. Beside it, the speed curve drawn twice with the gap between shaded.
**Label.** "rising: friction down", "falling: friction up", "dead band".
**Text alternative.** When the sleeve tries to rise, friction pushes down on it. When it tries to fall, friction pushes up. So there are two speed curves with a gap between them.

<!-- block: D11-FIG6 | kind: figure-brief | used in: D11-C6, D11-A003 -->
**Draw.** Front view of a Hartnell governor: two bell cranks with the ball arms upright and the sleeve arms level, the fulcrums at radius r_f, the sleeve, and a spring above it.
**Label.** "a", "b", "r_f", "r", "spring", "sleeve".
**Text alternative.** A Hartnell governor. Two bent levers turn about pivots near the spindle. A ball sits on top of each upright arm, and the level arms push the sleeve against a spring.
