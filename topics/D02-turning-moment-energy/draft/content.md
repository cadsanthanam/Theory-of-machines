# D02 — Turning moment and energy: lesson manuscript

Draft revision 0.3 for SSOT revision 0.3, 24 December 2026. Status: draft, written on the owner's instruction of 24 December 2026; no faculty review, no source check. Markers in HTML comments and lines starting with "Meta:" are not learner text.

<!-- block D02-overview kind=overview -->
## Overview
Meta: SSOT 1.3 and 3.1; [Memory] statements: the three-line refresher and the one idea; figure D02-FIG2

**Question.** Over a whole turn the engine gives exactly the work the machine takes. So why does the shaft still speed up and slow down inside the turn? And how much energy goes back and forth?

In the last topic you found the torque that an engine puts on its crankshaft. The test engine there had a 40 mm crank, a 140 mm rod and 0.8 kg of parts that move to and fro, and ran at 100 rad/s. Now it drives a machine through a belt, at a steady average speed.

The engine's turning moment (its torque) rises and falls within each turn. The machine asks for a steady torque. Sometimes the engine gives more than the machine takes, and sometimes less.

The spare energy goes into the moving parts, and they speed up a little. When the engine falls short, the parts give it back, and they slow down a little. An engineer who wants to choose a flywheel first needs to know how much energy goes in and out in each turn.

To study this, we use a simple torque curve written as a formula. The engine of the last topic appears later, as one of the curves you can try.

Here is the one idea of this topic. The area under the torque curve is work. Where the torque is above the load the shaft takes in energy, and where it is below, the shaft gives it back. The fluctuation of energy is the gap between the most and the least energy the shaft holds in one cycle.

By the end you can:
- find the work done in one cycle and the mean torque;
- find where the torque curve crosses the load line, and say if the stored energy is at a high or a low there;
- find the fluctuation of energy, by integration or from a table of areas;
- say when there is no steady fluctuation, and why.

**Your guess.** Picture a torque that rises and falls twice in each turn. Where in the turn does the shaft hold the most energy: (a) where the torque is greatest, (b) where the torque has fallen back to the load, or (c) where the torque is smallest? — **Note.** Write your guess down. The first experiment will show you why the answer is (b).

**Figure D02-FIG2: Torque above, stored energy below.** Draw: two plots, one above the other, sharing the same crank-angle axis from 0° to 360°. Upper: the torque curve T = 1000 + 400 sin 2θ − 150 cos 4θ N·m and a level load line at 1000 N·m, labelled "load". Areas above the load line are shaded one way and areas below it another way, with a hatch. Lower: the stored energy, with a marker at each crossing labelled "high" or "low" and a bracket from the lowest to the highest value. Before the first guess, the lower plot is hidden. **Text alternative:** The upper curve crosses the level load line four times in a turn. Below it, the stored energy falls while the torque is under the load and rises while the torque is over it, so its turning points sit under the four crossings.

**Before you start.**
- D01 Slider-crank forces and torque: what a crank torque is, and that a positive torque drives the shaft while a negative torque holds it back.
- Work of a torque: torque × angle turned, with the angle in radians. One turn, 360°, is 6.283185 rad, and 1° is 0.0174533 rad.
- The area under a graph: a triangle is half of base × height, and a trapezium is the average of its two sides × width.
<!-- /block -->

<!-- block D02-scope kind=scope -->
## Scope
Meta: SSOT 1.2 Excluded, 2.1

This topic takes a torque curve against crank angle as given and finds the work and energy in it. The crank turns one way, counter-clockwise. The curve repeats after one cycle: one turn (360°), two turns (720°) or more. We assume the small change of speed inside a cycle does not change the curve, and that there is no friction beyond what the load already includes. Left out: the size of a flywheel and the change of speed (D03), the four strokes of an engine (D05), adding several cylinders (D04), a punching press (D06), the forces inside the engine (D01). Draft content; faculty review pending.
<!-- /block -->

<!-- block D02-symbols kind=symbols -->
## Symbols
Meta: SSOT 2.1 Quantities, 2.4.11 and 2.5

| Symbol | Meaning | Unit |
|---|---|---|
| θ | Crank angle, counter-clockwise from the start of the cycle | degree for reading, rad in every area |
| Θ | Cycle angle: the angle after which the curve repeats (360° or 720° here) | rad |
| T | Engine torque on the crankshaft, positive when it drives the shaft | N·m |
| T_L | Load torque of the driven machine, positive when it opposes the turning | N·m |
| W | Work done by the engine torque in one cycle | J |
| T_m | Mean torque, W / Θ | N·m |
| E | Stored energy: the energy taken in by the turning parts since θ = 0 | J |
| ΔE | Fluctuation of energy: the highest E less the lowest E | J |
| C_E | Coefficient of fluctuation of energy, ΔE / W | none |
| A | Signed area between two crossings on a printed diagram | mm² |
| k_T, k_θ | Scales of a printed diagram: torque per mm, angle per mm | N·m per mm, rad per mm |
<!-- /block -->

<!-- block D02-C1 kind=concept -->
### C1. Work is the area under the torque curve
Meta: SSOT 3.2 C1; [Memory] statements: the work of a torque (2.4.1); figure D02-FIG1

**In one line.** The work done in a cycle is the area between the torque curve and the zero line, with the angle measured in radians.

A torque T that turns a shaft through a small angle does work T × (that angle). The angle must be in radians. Then N·m × rad gives joules.

When the torque changes, add up the small pieces. That sum is the area under the curve. Parts below the zero line count as negative work.

If you leave the angle in degrees, every area comes out 57.296 times too large.

**Equations.**
- W = ∫₀^Θ T dθ (θ in radians)

**Example.** A torque rises in a straight line from 0 to 900 N·m over the first 60° of a turn. 60° is 1.047198 rad. The work in this part is the triangle ½ × 900 × 1.047198 = 471.239 J.

**Quick check.** A steady torque of 100 N·m turns a shaft through one full turn. How much work is done? Options: (a) 36000 J. (b) 628.319 J. (c) 100 J. Answer: (b). Replies: (a) Not quite. That is 100 × 360, with the angle left in degrees. (b) Right. 100 × 6.283185 = 628.319 J. (c) Not quite. The torque acts through the whole turn, not through one radian.

**Figure D02-FIG1: The torque curve over one turn.** Draw: torque (N·m) against crank angle (degrees), 0° to 360°, for T = 1000 + 400 sin 2θ − 150 cos 4θ. Shade the whole area down to the zero line and label it "work per turn". Add a level line at 1000 N·m labelled "mean". Mark the angle axis "one turn = 6.283185 rad". **Text alternative:** The torque goes up and down twice in a turn, between about 717 and 1550 N·m. The area under it over the whole turn is 6283.185 J.
<!-- /block -->

<!-- block D02-C2 kind=concept -->
### C2. The mean torque
Meta: SSOT 3.2 C2; [Memory] statements: a steady load equal to the mean balances a cycle (2.4.2); figure D02-FIG1

**In one line.** The mean torque is the steady torque that does the same work in one cycle.

Divide the work per cycle by the cycle angle. A steady load equal to this mean takes out, over a cycle, exactly what the engine puts in.

Watch the cycle angle. It is 6.283185 rad for one turn, and 12.566371 rad for a cycle of two turns. Dividing a two-turn cycle by one turn doubles the answer.

**Equations.**
- T_m = W / Θ
- Θ = 2π for one turn, 4π for two turns

**Example.** The curve T = 1000 + 400 sin 2θ − 150 cos 4θ does 6283.185 J in a turn, so T_m = 6283.185 / 6.283185 = 1000 N·m. A second curve does 3769.911 J in a cycle of two turns, so its mean is 3769.911 / 12.566371 = 300 N·m.

**Quick check.** An engine does 3769.911 J in a cycle of two turns. What is its mean torque? Options: (a) 600 N·m. (b) 300 N·m. (c) 150 N·m. Answer: (b). Replies: (a) Not quite. That divides by one turn, but the cycle has two. (b) Right. 3769.911 / 12.566371 = 300 N·m. (c) Not quite. Two turns are 4π radians, not 8π.
<!-- /block -->

<!-- block D02-C3 kind=concept -->
### C3. Above the load line, below the load line
Meta: SSOT 3.2 C3; [Memory] statements: the sign rule; figure D02-FIG1

**In one line.** Above the load line the shaft takes in energy; below it, the shaft gives energy back.

Draw the load torque as a second line on the same plot. The gap between the two lines is the net torque, T − T_L.

Where the engine torque is higher than the load, there is torque to spare. The turning parts take in that energy and speed up a little. Where it is lower, the parts give energy back and slow down a little.

Each area between the curve and the load line is a parcel of energy. Above is plus. Below is minus.

**Equations.**
- net torque = T − T_L

**Example.** With a steady load of 1000 N·m, the curve T = 1000 + 400 sin 2θ − 150 cos 4θ is above the load by up to 550 N·m (at 45°, where T = 1550 N·m) and below it by up to about 283 N·m (T = 716.667 N·m at 110.905°).

**Quick check.** Over part of a turn the torque curve lies below the load line. What happens to the energy stored in the turning parts? Options: (a) It rises. (b) It falls. (c) It stays the same. Answer: (b). Replies: (a) Not quite. The engine gives less than the load asks, so nothing is spare. (b) Right. The shortfall comes out of the stored energy. (c) Not quite. The load still takes its full torque, so the parts must supply the difference.

**Figure D02-FIG1 with the load line.** Draw: the same plot, with the area between the curve and the load line shaded above with one tone and a "+" sign, below with another tone, a hatch and a "−" sign. **Text alternative:** Two areas above the load line, marked plus, alternate with two areas below it, marked minus.
<!-- /block -->

<!-- block D02-C4 kind=concept -->
### C4. Highs and lows of the stored energy
Meta: SSOT 3.2 C4; [Memory] statements: stationary energy at a crossing (2.4.5); figure D02-FIG2

**In one line.** The stored energy is at a high where the torque curve goes down through the load line, and at a low where it goes up through it.

E is the energy taken in since the start of the cycle. We set E = 0 at θ = 0.

While the curve is above the load, E climbs. It can only stop climbing where the curve meets the load line and goes below it. That is a high. Where the curve goes back up through the line, E stops falling. That is a low.

So the highest energy is not at the greatest torque. It is later, where the torque has come back down to the load.

If the curve only touches the line and turns back, E does not turn. That point is neither a high nor a low.

A high is a high compared with its neighbours. It can still be a negative energy.

**Equations.**
- E(θ) = ∫₀^θ (T − T_L) dθ
- At a high or a low, T = T_L

**Example.** For T = 1000 + 400 sin 2θ − 150 cos 4θ with a load of 1000 N·m, the lows are −12.256 J at 8.884° and 188.884°. The highs are +412.256 J at 81.116° and 261.116°. In another case, an engine torque of 1500 + 450 sin 3θ against a load of 1500 + 180 sin θ has a high at 180°, where E = −60 J. In a third case the curve touches its mean line at 90° without crossing; E there is 314.159 J, and it is neither a high nor a low.

**Quick check.** Where is the stored energy highest, for a curve that is above the load from 9° to 81° and below it from 81° to 189°? Options: (a) At the angle of greatest torque. (b) At 81°. (c) At 189°. Answer: (b). Replies: (a) Not quite. The torque is still above the load after its peak, so energy is still coming in. (b) Right. E climbs until the curve goes down through the load line. (c) Not quite. E has been falling since 81°; 189° is a low.

**Figure D02-FIG2: Torque above, stored energy below.** As in the Overview, with a dotted vertical line from each crossing on the upper plot to the marker on the lower plot. Label the markers "low", "high", "low", "high". **Text alternative:** Each turning point of the energy curve lies straight below a point where the torque curve crosses the load line.
<!-- /block -->

<!-- block D02-C5 kind=concept -->
### C5. Fluctuation of energy and its coefficient
Meta: SSOT 3.2 C5; [Memory] statements: the definition of C_E (2.4.8); figure D02-FIG2

**In one line.** The fluctuation of energy is the highest stored energy less the lowest; its coefficient compares it with the work of one cycle.

Find E at every crossing, and at the start. Take the largest and the smallest. Their difference is ΔE. It is never negative.

ΔE tells you how much energy a flywheel must be able to take in and give back.

The coefficient C_E = ΔE / W says what share of the work of a cycle swings back and forth. It has a value only when the work per cycle is positive.

**Equations.**
- ΔE = E_max − E_min
- C_E = ΔE / W

**Example.** For T = 1000 + 400 sin 2θ − 150 cos 4θ: ΔE = 412.256 − (−12.256) = 424.511 J and C_E = 424.511 / 6283.185 = 0.067563.

**Quick check.** The highest stored energy is +412.256 J and the lowest is −12.256 J. What is ΔE? Options: (a) 400 J. (b) 412.256 J. (c) 424.511 J. Answer: (c). Replies: (a) Not quite. That adds the two with their signs. ΔE is highest less lowest. (b) Not quite. That takes the lowest as zero, but it is below zero. (c) Right. Taking away a negative number adds its size.

**Figure D02-FIG2 with the bracket.** Add to the lower plot a bracket from the lowest to the highest marker, labelled "ΔE = 424.511 J". **Text alternative:** A vertical bracket spans from the lowest point of the energy curve to the highest.
<!-- /block -->

<!-- block D02-C6 kind=concept -->
### C6. Reading a printed diagram
Meta: SSOT 3.2 C6; [Memory] statements: the area ledger (2.4.11); figure D02-FIG3

**In one line.** Add the signed areas one at a time; the running total is the stored energy, in mm², at each crossing.

A printed diagram gives the areas between the curve and the load line, in order, in mm². Areas above the line are plus. Areas below are minus.

Start a running total at 0. Add one area at a time. The total after each area is the stored energy at that crossing. Over a full cycle it must come back to 0. If it does not, an area or the mean line is wrong.

Then ΔE is the highest total less the lowest total, turned into joules. One mm² of area is worth (torque per mm) × (angle per mm), with the angle in radians.

**Equations.**
- 1 mm² = k_T × k_θ joules, with k_θ in radians per mm
- ΔE = (highest total − lowest total) × k_T × k_θ

**Example.** The areas are +320, −410, +280, −350, +490 and −330 mm². The totals are 0, +320, −90, +190, −160, +330, 0. With 1 mm = 400 N·m and 1 mm = 5°, one mm² is 400 × 5 × 0.0174533 = 34.906585 J. The swing is 490 mm², so ΔE = 17104.227 J. With the angle left in degrees you would get 980000, which is 57.296 times too large.

**Quick check.** A diagram has 1 mm = 500 N·m and 1 mm = 6°. What is one mm² of area worth? Options: (a) 3000 J. (b) 52.359878 J. (c) 500 J. Answer: (b). Replies: (a) Not quite. The 6° must be turned into radians first. (b) Right. 500 × 6 × 0.0174533 = 52.359878 J. (c) Not quite. That is only the torque scale; the angle scale is also needed.

**Figure D02-FIG3: The ledger.** Draw: one bar for each area, in order, above the zero line for plus and below it for minus, each labelled with its value. Draw the running total as a step line over the bars. Mark its highest and lowest steps. **Text alternative:** Six bars alternate up and down; the step line of running totals reaches +330 mm² after the fifth bar and −160 mm² after the fourth.
<!-- /block -->

<!-- block D02-C7 kind=concept -->
### C7. When there is no steady fluctuation
Meta: SSOT 3.2 C7, 2.4.4, 2.4.7, 2.4.8; [Memory] statements: the speed drifts when the cycle does not balance; figure D02-FIG5

**In one line.** A steady fluctuation exists only when the work in equals the work out over a cycle.

If the load takes more work per cycle than the engine gives, the shaft loses energy every cycle. It gets slower and slower. There is no repeating swing to measure. The same is true the other way: if the load takes less, the shaft gets faster and faster.

So first check that the load balances the engine. The curve may still cross the load line, but that alone does not make a steady cycle.

If the torque never leaves the load line, nothing swings: ΔE = 0. There is nothing for a flywheel to do.

The coefficient also needs work to compare with. If the work per cycle is zero, the ratio has no value. If the work is negative, the load is driving the engine, and the coefficient has no meaning either.

**Equations.**
- steady cycle: work in = work out, so E returns to 0 at the end of the cycle

**Example.** The curve T = 1000 + 400 sin 2θ − 150 cos 4θ against a steady 1600 N·m never reaches the load. The shaft loses 3769.911 J every turn. A torque of exactly 250 N·m against a 250 N·m load gives ΔE = 0. A torque of 300 sin θ N·m with no load does no work over a turn, yet it swings by 600 J, so C_E has no value.

**Quick check.** A load is above the mean torque of the engine, but the torque curve still crosses it four times in a turn. Is there a steady fluctuation of energy? Options: (a) Yes, because there are crossings. (b) No, because the shaft loses energy every turn. (c) Yes, if the crossings come in pairs. Answer: (b). Replies: (a) Not quite. Crossings mark the turning points of E, but E does not come back to where it started. (b) Right. The work out is more than the work in, so the speed keeps falling. (c) Not quite. Pairs of crossings do not make the work in equal the work out.

**Figure D02-FIG5: A load the engine never reaches.** Draw: the torque curve with a level line at 1600 N·m well above it, and below, the stored energy falling turn after turn. **Text alternative:** The whole torque curve lies under the load line, and the energy curve goes down and ends lower than it began.
<!-- /block -->

<!-- block D02-A001 kind=activity -->
### A001. Where the energy peaks
Meta: mode Guided; preset: T_m 1000 N·m, sin 2θ term 400 N·m, cos 4θ term −150 N·m, load at the mean, cursor 0°, energy curve hidden until the prediction; handle: the cursor; SSOT 3.3

**Start.** The torque curve T = 1000 + 400 sin 2θ − 150 cos 4θ N·m with a steady load equal to its mean, 1000 N·m. The cursor is at 0°, where the torque is 850 N·m and the stored energy is 0.

**Predict (not marked).** Where in the turn does the shaft hold the most energy: at 45°, at about 81°, or at 90°?

**Do.** Move the cursor slowly through the turn and watch the shaded area grow.

**Look for.** Where the energy curve stops rising. Compare that angle with where the torque is greatest.

**What you should see.** The torque is greatest at 45°, 1550 N·m, but the energy is still rising there (+200.000 J). It keeps rising until the curve comes down to the load line at 81.116°: +412.256 J. The lowest energy is −12.256 J at 8.884°, so the fluctuation is 424.511 J. **Why.** Energy keeps coming in while the torque is above the load, even after the torque has passed its peak. It stops coming in only at the crossing.

**More.** Highs: +412.256 J at 81.116° and 261.116°. Lows: −12.256 J at 8.884° and 188.884°. The work per turn is 6283.185 J and the mean torque is 1000 N·m.
<!-- /block -->

<!-- block D02-A002 kind=activity -->
### A002. Make the swing bigger
Meta: mode Guided; preset: as A001, restored by Reset this; handles: the sin 2θ term (0 to 600 N·m, step 50) and the cos 4θ term (−300 to 0 N·m, step 50), one at a time; SSOT 3.3

**Start.** The same curve, 1000 + 400 sin 2θ − 150 cos 4θ N·m, with its load at the mean.

**Predict (not marked).** If one of these terms is made larger in size, will the work per turn change? Will the fluctuation of energy?

**Do.** Change one term at a time and watch the readouts. Press Compare to keep the old run beside the new one.

**Look for.** Which readouts move and which stay still.

**What you should see.** The work per turn stays 6283.185 J whatever you do. The swing grows: 238.886, 424.511 and 617.500 J for a sin 2θ term of 200, 400 and 600 N·m; 400.000, 424.511 and 477.772 J for a cos 4θ term of 0, −150 and −300 N·m. **Why.** Each of these terms gives as much as it takes over a whole turn, so it adds no work. But inside the turn it moves more energy in and out.

**More.** The high point also moves: it is at 76.68° with a sin 2θ term of 200 N·m and at 83.51° with 600 N·m.
<!-- /block -->

<!-- block D02-A003 kind=activity -->
### A003. Read it off a diagram
Meta: mode Guided; preset: the ledger +320, −410, +280, −350, +490, −330 mm², 1 mm = 400 N·m, 1 mm = 5°; handle: Next (adds one area); SSOT 3.3; the Explore choices named in More use F7 (load), F3 and F5 (curves)

**Start.** These are the areas of a printed diagram, in mm²: +320, −410, +280, −350, +490, −330. The running total is 0.

**Predict (not marked).** After which area will the running total be highest?

**Do.** Keep a running total, one area at a time, with the Next button.

**Look for.** The highest and lowest totals, and where the total ends.

**What you should see.** The total goes 0, +320, −90, +190, −160, +330 and back to 0. The highest is after the fifth area, the lowest after the fourth, 490 mm² apart. One mm² is 400 N·m × 5° in radians = 34.906585 J, so the fluctuation is 17104.227 J. **Why.** The running total is the stored energy at each crossing. The fluctuation is the gap between its highest and lowest values.

**More.** In Explore you can set the load to 1600 N·m: the curve never reaches it, the shaft loses energy every turn, and the fluctuation is not defined. You can also pick a curve made of straight lines, or the torque of the test engine of the last topic with its gas load driving on both strokes: that engine does 192 J per turn and swings by 28.153 J.

**Figure D02-FIG4: The test engine beside its torque curve.** Draw: the engine side view (crank, rod, piston) and beside it its torque over one turn with the mean torque line at 30.558 N·m. **Text alternative:** The engine's torque has two humps in each turn, and both strokes drive the shaft.
<!-- /block -->

<!-- block D02-P001 kind=worked -->
### P001. Work and mean of a straight-line curve (worked example)
Meta: objective O1; fixture D02-F3; SSOT 3.4

**Problem.** A torque diagram over one turn is made of straight lines through (0°, 0), (60°, 900), (150°, 400), (180°, 0), (240°, −300), (330°, −100) and (360°, 0 N·m). Find the work per turn and the mean torque.

**Given.**
- Corners, angle and torque: (0°, 0), (60°, 900), (150°, 400), (180°, 0), (240°, −300), (330°, −100), (360°, 0 N·m)
- One cycle is one turn, 360° = 6.283185 rad

**Find.**
- field `work`: Work per turn — **answer 1099.557 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d02:L140
- field `mean`: Mean torque — **answer 175.000 N·m** · digits 3 · tolerance within 0.05 N·m + 0.5 % · source d02:L141

**Solution.**
1. Turn each width into radians: 60° is 1.047198, 90° is 1.570796, 30° is 0.523599.
2. First piece, a triangle from 0° to 60°: ½ × 900 × 1.047198 = 471.239 J.
3. From 60° to 150°, a trapezium: ½ × (900 + 400) × 1.570796 = 1021.018 J.
4. From 150° to 180°, a triangle: ½ × 400 × 0.523599 = 104.720 J.
5. From 180° to 240°, below zero: ½ × (−300) × 1.047198 = −157.080 J.
6. From 240° to 330°: ½ × (−300 − 100) × 1.570796 = −314.159 J.
7. From 330° to 360°: ½ × (−100) × 0.523599 = −26.180 J.
8. Add all six pieces with their signs: W = 1099.557 J.
9. The mean torque is W divided by one turn: 1099.557 / 6.283185 = 175.000 N·m.

**Check.** With the widths left in degrees the same sum gives 63000, which is not a work in joules.
<!-- /block -->

<!-- block D02-P002 kind=practice -->
### P002. Work and mean, new corners (practice)
Meta: objective O1; fixture D02-F11; SSOT 3.4

**Problem.** A torque diagram over one turn is made of straight lines through (0°, 200), (90°, 1100), (180°, 200), (270°, −300) and (360°, 200 N·m). Find the work per turn and the mean torque.

**Given.**
- Corners: (0°, 200), (90°, 1100), (180°, 200), (270°, −300), (360°, 200 N·m)
- One cycle is one turn, 360° = 6.283185 rad

**Find.**
- field `work`: Work per turn — **answer 1884.956 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d02:L289
- field `mean`: Mean torque — **answer 300.000 N·m** · digits 3 · tolerance within 0.05 N·m + 0.5 % · source d02:L290

**Hints.** 1. Each quarter turn is 1.570796 rad. 2. Each piece is a trapezium: the average of its two end torques times its width. 3. Divide the work by 6.283185, the angle of one turn.

**Feedback.** - field `work`: otherwise: "Add the four quarter turns with their signs. Each width is 1.570796 rad."
- slip 108000 J (field `work`): "The angles went in as degrees. Turn each width into radians."
- slip 2199.115 J (field `work`): "The parts below zero count as negative work. Subtract them, do not add them."
- field `mean`: otherwise: "The mean torque is the work per turn divided by 6.283185."
- slip 280 N·m (field `mean`): "That is the average of the five listed torques. The mean is the work divided by the angle."

**Full solution.**
1. Each quarter turn is 1.570796 rad.
2. From 0° to 90°: ½ × (200 + 1100) × 1.570796 = 1021.018 J.
3. From 90° to 180°: the same size, 1021.018 J.
4. From 180° to 270°: ½ × (200 − 300) × 1.570796 = −78.540 J.
5. From 270° to 360°: the same again, −78.540 J.
6. The work per turn is 1021.018 + 1021.018 − 78.540 − 78.540 = 1884.956 J.
7. The mean torque is 1884.956 / 6.283185 = 300.000 N·m.

**After a right answer.** The curve dips below zero, so on balance the engine drives, but for part of each turn it holds the shaft back.
<!-- /block -->

<!-- block D02-P003 kind=worked -->
### P003. Engine and load both change (worked example)
Meta: objective O2; fixture D02-F2; SSOT 3.4

**Problem.** An engine gives T = 1500 + 450 sin 3θ N·m to a machine that takes T_L = 1500 + 180 sin θ N·m. Find where the stored energy has its highs and lows, and the fluctuation of energy.

**Given.**
- Engine torque: 1500 + 450 sin 3θ N·m
- Load torque: 1500 + 180 sin θ N·m
- One cycle is one turn

**Find.**
- field `highAngle`: First angle of the highest energy — **answer 53.729 °** · digits 3 · tolerance within 0.05° + 0.5 % · source d02:L107
- field `high`: Highest stored energy — **answer 218.475 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d02:L107
- field `lowAngle`: First angle of the lowest energy — **answer 126.271 °** · digits 3 · tolerance within 0.05° + 0.5 % · source d02:L108
- field `dE`: Fluctuation of energy — **answer 496.951 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d02:L109
- field `at180`: At 180° the stored energy is — choice: (a) a high (b) a low (c) neither; **correct (a)**

**Solution.**
1. The net torque is T − T_L = 450 sin 3θ − 180 sin θ, in N·m.
2. Use the identity sin 3θ = 3 sin θ − 4 sin³ θ.
3. The net torque becomes sin θ × (1170 − 1800 sin² θ).
4. It is zero when sin θ = 0, at 0° and 180°.
5. It is also zero when sin² θ = 1170 / 1800 = 0.65.
6. Those angles are 53.729°, 126.271°, 233.729° and 306.271°.
7. The stored energy is E = 150 (1 − cos 3θ) − 180 (1 − cos θ) joules.
8. E is +218.475 J at 53.729° and −278.475 J at 126.271°.
9. E is −60.000 J at 180°, then −278.475 J and +218.475 J.
10. Just after 53.729° the net torque turns negative, so 53.729° is a high.
11. Just after 126.271° the net torque turns positive, so 126.271° is a low.
12. The fluctuation is 218.475 − (−278.475) = 496.951 J.

**Check.** At 180° the net torque goes from positive to negative, so 180° is a high, even though its energy is −60 J.
<!-- /block -->

<!-- block D02-P004 kind=practice -->
### P004. Highs and lows with a steady load (practice)
Meta: objective O2; fixture D02-F12; SSOT 3.4

**Problem.** An engine torque is T = 800 + 300 sin 2θ + 200 cos θ N·m. The load is steady and equal to the mean torque. Find where the curve crosses the load line, and say at each crossing whether the stored energy is at a high or a low.

**Given.**
- T = 800 + 300 sin 2θ + 200 cos θ N·m
- Steady load equal to the mean torque
- One cycle is one turn

**Find.**
- field `cross`: The crossing between 180° and 270° — **answer 199.471 °** · digits 3 · tolerance within 0.05° + 0.5 % · source d02:L311
- field `at90`: At 90° the stored energy is — choice: (a) a high (b) a low; **correct (a)**
- field `atCross`: At that crossing between 180° and 270° the stored energy is — choice: (a) a high (b) a low; **correct (b)**
- field `energy`: Stored energy at that crossing — **answer −33.333 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d02:L318

**Hints.** 1. The mean torque is 800 N·m, so the net torque is 300 sin 2θ + 200 cos θ. 2. Write sin 2θ as 2 sin θ cos θ and take out 200 cos θ. 3. A high is where the net torque goes from positive to negative.

**Feedback.** - field `cross`: otherwise: "Solve 200 cos θ (1 + 3 sin θ) = 0 and pick the angle between 180° and 270°."
- slip 19.471 ° (field `cross`): "The sine is −1/3, not +1/3. A negative sine puts the angle past 180°."
- slip 340.529 ° (field `cross`): "That crossing is real, but it lies between 270° and 360°."
- field `at90`: (b): "Just before 90° the net torque is positive, so the energy is rising up to that point."
- field `atCross`: (a): "Just before this angle the net torque is negative, so the energy is falling up to that point."
- field `energy`: otherwise: "Integrate the net torque from 0 to the angle: E = 150 (1 − cos 2θ) + 200 sin θ."
- slip 33.333 J (field `energy`): "Check the sign. The stored energy at this crossing is below its starting value."

**Full solution.**
1. The mean torque is 800 N·m, because the sine and cosine terms average to zero.
2. The net torque is 300 sin 2θ + 200 cos θ.
3. With sin 2θ = 2 sin θ cos θ it becomes 200 cos θ × (1 + 3 sin θ).
4. The factor cos θ is zero at 90° and 270°.
5. The factor (1 + 3 sin θ) is zero at 199.471° and 340.529°.
6. At 90° and 270° the net torque goes from positive to negative: highs.
7. At 199.471° and 340.529° it goes from negative to positive: lows.
8. The stored energy is E = 150 (1 − cos 2θ) + 200 sin θ joules.
9. E is +500.000 J at 90° and −33.333 J at 199.471°.
10. E is +100.000 J at 270° and −33.333 J at 340.529°.

**After a right answer.** The highest energy is +500.000 J, at 90°, so ΔE = 500.000 + 33.333 = 533.333 J.
<!-- /block -->

<!-- block D02-P005 kind=worked -->
### P005. Fluctuation by integration (worked example)
Meta: objective O3; fixture D02-F1; SSOT 3.4

**Problem.** An engine gives T = 1000 + 400 sin 2θ − 150 cos 4θ N·m. The load is steady and equal to the mean torque. Find the fluctuation of energy and its coefficient.

**Given.**
- T = 1000 + 400 sin 2θ − 150 cos 4θ N·m
- Steady load equal to the mean torque
- One cycle is one turn

**Find.**
- field `dE`: Fluctuation of energy — **answer 424.511 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d02:L52
- field `CE`: Coefficient of fluctuation of energy — **answer 0.067563** · digits 6 · tolerance within 0.0005 + 0.5 % · source d02:L53

**Solution.**
1. The mean torque is 1000 N·m, so the net torque is 400 sin 2θ − 150 cos 4θ.
2. Use cos 4θ = 1 − 2 sin² 2θ and write s for sin 2θ.
3. The crossings then satisfy 300 s² + 400 s − 150 = 0.
4. Only s = 0.305159 lies between −1 and 1.
5. So 2θ is 17.768° or 162.232°, and θ is 8.884° or 81.116°.
6. Adding 180° gives the other two crossings, 188.884° and 261.116°.
7. The stored energy is E = 200 (1 − cos 2θ) − 37.5 sin 4θ.
8. E is −12.256 J at 8.884° and +412.256 J at 81.116°.
9. The fluctuation is 412.256 − (−12.256) = 424.511 J.
10. The work per turn is 1000 × 6.283185 = 6283.185 J.
11. The coefficient is 424.511 / 6283.185 = 0.067563.

**Check.** A fine numerical sum of the area, on 7200 small steps, gives 424.511068 J.
<!-- /block -->

<!-- block D02-P006 kind=practice -->
### P006. Fluctuation by integration, a new curve (practice)
Meta: objective O3; fixture D02-F13; SSOT 3.4

**Problem.** An engine gives T = 600 + 250 sin θ − 100 cos 2θ N·m. The load is steady and equal to the mean torque. Find the fluctuation of energy and its coefficient.

**Given.**
- T = 600 + 250 sin θ − 100 cos 2θ N·m
- Steady load equal to the mean torque
- One cycle is one turn

**Find.**
- field `dE`: Fluctuation of energy — **answer 534.344 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d02:L342
- field `CE`: Coefficient of fluctuation of energy — **answer 0.141739** · digits 6 · tolerance within 0.0005 + 0.5 % · source d02:L343

**Hints.** 1. Write cos 2θ as 1 − 2 sin² θ to get a quadratic in sin θ. 2. The stored energy is E = 250 (1 − cos θ) − 50 sin 2θ. 3. The work per turn is 3769.911 J.

**Feedback.** - field `dE`: otherwise: "Find E at both crossings and take the highest less the lowest."
- slip 517.172 J (field `dE`): "That is the highest energy alone. The lowest is below zero, so take it away too."
- slip 500 J (field `dE`): "That is the swing of the sine term alone. The cos 2θ term changes it."
- field `CE`: otherwise: "Divide the fluctuation by the work per turn."
- slip 0.890574 (field `CE`): "That divides by the mean torque. Divide by the work per turn, 3769.911 J."

**Full solution.**
1. The mean torque is 600 N·m, so the net torque is 250 sin θ − 100 cos 2θ.
2. With cos 2θ = 1 − 2 sin² θ the crossings satisfy 200 s² + 250 s − 100 = 0.
3. Here s = sin θ = 0.318729, so θ is 18.586° or 161.414°.
4. The stored energy is E = 250 (1 − cos θ) − 50 sin 2θ.
5. E is −17.172 J at 18.586° and +517.172 J at 161.414°.
6. The fluctuation is 517.172 − (−17.172) = 534.344 J.
7. The work per turn is 600 × 6.283185 = 3769.911 J.
8. The coefficient is 534.344 / 3769.911 = 0.141739.

**After a right answer.** About 14 % of the work of a turn goes into the shaft and comes back out.
<!-- /block -->

<!-- block D02-P007 kind=worked -->
### P007. Fluctuation from a table of areas (worked example)
Meta: objective O3; fixture D02-F4; SSOT 3.4

**Problem.** A printed torque diagram has 1 mm = 400 N·m and 1 mm = 5°. The areas between the curve and the mean torque line are, in turn, +320, −410, +280, −350, +490 and −330 mm². Find the fluctuation of energy.

**Given.**
- Areas in turn: +320, −410, +280, −350, +490, −330 mm²
- Torque scale 1 mm = 400 N·m; angle scale 1 mm = 5°

**Find.**
- field `dE`: Fluctuation of energy — **answer 17104.227 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d02:L168

**Solution.**
1. Keep a running total: 0, +320, −90, +190, −160, +330 and 0 mm².
2. The total ends at 0, so the areas agree with each other.
3. The highest total is +330 mm², after the fifth area.
4. The lowest total is −160 mm², after the fourth area.
5. The swing is 330 + 160 = 490 mm².
6. One mm² is 400 × 5 × 0.0174533 = 34.906585 J.
7. The fluctuation is 490 × 34.906585 = 17104.227 J.

**Check.** With the angle left in degrees the answer would be 980000, too large by the factor 57.296.
<!-- /block -->

<!-- block D02-P008 kind=practice -->
### P008. A table of areas with new scales (practice)
Meta: objective O3; fixture D02-F14; SSOT 3.4

**Problem.** A printed torque diagram has 1 mm = 250 N·m and 1 mm = 4°. The areas in turn are +180, −260, +410, −150, +90 and −270 mm². Find the fluctuation of energy.

**Given.**
- Areas in turn: +180, −260, +410, −150, +90, −270 mm²
- Torque scale 1 mm = 250 N·m; angle scale 1 mm = 4°

**Find.**
- field `dE`: Fluctuation of energy — **answer 7155.850 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d02:L472

**Hints.** 1. Start the running total at 0. 2. One mm² is worth 17.453293 J. 3. The fluctuation is the highest total less the lowest total.

**Feedback.** - field `dE`: otherwise: "Take the highest running total less the lowest, then multiply by the joules in one mm²."
- slip 410000 J (field `dE`): "The angle scale was left in degrees. Turn 4° into radians."
- slip 5759.587 J (field `dE`): "That uses the highest total only. The total also goes down to −80 mm²."
- slip 11868.239 J (field `dE`): "That adds all the positive areas. Use the running total, not the sum of the areas."

**Full solution.**
1. The running totals are 0, +180, −80, +330, +180, +270 and 0 mm².
2. The highest is +330 mm² and the lowest is −80 mm².
3. The swing is 410 mm².
4. One mm² is 250 × 4 × 0.0174533 = 17.453293 J.
5. The fluctuation is 410 × 17.453293 = 7155.850 J.

**After a right answer.** The total ends at 0, which shows the areas are consistent with the mean line.
<!-- /block -->

<!-- block D02-P009 kind=worked -->
### P009. A load the engine never reaches (worked example)
Meta: objective O4; fixture D02-F7; SSOT 3.4

**Problem.** An engine gives T = 1000 + 400 sin 2θ − 150 cos 4θ N·m to a machine that needs a steady 1600 N·m. Is there a steady fluctuation of energy?

**Given.**
- T = 1000 + 400 sin 2θ − 150 cos 4θ N·m
- Load torque 1600 N·m, steady

**Find.**
- field `net`: Work in less work out, per turn — **answer −3769.911 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d02:L221
- field `steady`: Is there a steady fluctuation? — choice: (a) Yes, ΔE = 424.511 J (b) No, the machine slows down every turn (c) Yes, ΔE = 3769.911 J; **correct (b)**

**Solution.**
1. The largest engine torque is 1550 N·m, at 45°.
2. The load, 1600 N·m, is always higher, so the curve never meets it.
3. The engine gives 6283.185 J in each turn.
4. The load takes 1600 × 6.283185 = 10053.096 J in each turn.
5. Work in less work out is 6283.185 − 10053.096 = −3769.911 J.
6. The shaft loses this energy every turn and slows down.
7. No turn repeats the one before, so no steady fluctuation can be given.

**Check.** A steady cycle needs a load equal to the mean torque, 1000 N·m. This load is 600 N·m more.
<!-- /block -->

<!-- block D02-P010 kind=practice -->
### P010. A load that is not the mean (practice)
Meta: objective O4; fixture D02-F15; SSOT 3.4

**Problem.** An engine gives T = 1200 + 500 sin 2θ N·m to a machine that needs a steady 1300 N·m. Is there a steady fluctuation of energy?

**Given.**
- T = 1200 + 500 sin 2θ N·m
- Load torque 1300 N·m, steady

**Find.**
- field `net`: Work in less work out, per turn — **answer −628.319 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d02:L350
- field `steady`: Is there a steady fluctuation? — choice: (a) Yes, because the curve crosses the load four times (b) No, the machine slows down every turn (c) No, because the torque is steady; **correct (b)**

**Hints.** 1. Find the mean torque of the engine. 2. Compare it with the load. 3. Crossings alone do not make a steady cycle.

**Feedback.** - field `net`: otherwise: "Subtract the work the load takes in one turn from the work the engine gives."
- slip 628.319 J (field `net`): "Check the sign. The load takes more than the engine gives, so the result is negative."
- slip 7539.822 J (field `net`): "That is the work of the engine alone. Take away the work of the load."
- field `steady`: (a): "The curve does cross the load, but the shaft ends each turn with less energy than it began."
- field `steady`: (c): "The torque is not steady: it swings by 500 N·m each way."

**Full solution.**
1. The mean torque is 1200 N·m, below the load of 1300 N·m.
2. The curve crosses the load at 5.768°, 84.232°, 185.768° and 264.232°.
3. Work in less work out is (1200 − 1300) × 6.283185 = −628.319 J.
4. The shaft slows down every turn, so no steady fluctuation exists.

**After a right answer.** Crossings show where the energy turns; only a balanced cycle makes it repeat.
<!-- /block -->

<!-- block D02-P101 kind=item lo=O1 -->
### P101. Work and mean of a formula curve
Meta: objective O1; fixture D02-F16; SSOT 3.5

**Problem.** An engine gives T = 450 + 180 sin θ + 90 cos 2θ N·m over one turn. Find the work per turn and the mean torque.

**Given.**
- T = 450 + 180 sin θ + 90 cos 2θ N·m
- One cycle is one turn

**Find.**
- field `work`: Work per turn — **answer 2827.433 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d02:L357
- field `mean`: Mean torque — **answer 450.000 N·m** · digits 3 · tolerance within 0.05 N·m + 0.5 % · source d02:L358

**Hints.** 1. Over a whole turn a sine or cosine term does no work. 2. A turn is 6.283185 rad. 3. The mean torque is the work divided by the turn.

**Feedback.** - field `work`: otherwise: "Integrate the whole curve over one turn, in radians."
- slip 1773.717 J (field `work`): "That is half a turn. A cycle here is the whole 360°."
- slip 162000 J (field `work`): "The angle went in as degrees. Use radians."
- field `mean`: otherwise: "Divide the work by the angle of one turn."
- slip 900 N·m (field `mean`): "That divides by π. One turn is 2π radians."

**Full solution.**
1. The sine and cosine terms add no work over a whole turn.
2. The work is 450 × 6.283185 = 2827.433 J.
3. The mean torque is 2827.433 / 6.283185 = 450.000 N·m.

**After a right answer.** The mean torque is the constant part of the formula.
<!-- /block -->

<!-- block D02-P102 kind=item lo=O1 -->
### P102. The mean over a two-turn cycle
Meta: objective O1; fixture D02-F10; read from the plot; SSOT 3.5

**Problem.** The plot shows a torque curve made of straight lines over a cycle of two turns, through (0°, 0), (180°, 1600), (360°, 0), (540°, −400) and (720°, 0 N·m). What is the mean torque over the cycle?

**Given.**
- Corners: (0°, 0), (180°, 1600), (360°, 0), (540°, −400), (720°, 0 N·m)
- One cycle is two turns, 720° = 12.566371 rad

**Find.**
- field `mean`: Mean torque — **answer 300.000 N·m** · digits 3 · tolerance within 0.05 N·m + 0.5 % · source d02:L258

**Hints.** 1. The curve makes two triangles, one above zero and one below. 2. Each triangle is one turn wide. 3. Divide by the whole cycle angle.

**Feedback.** - field `mean`: otherwise: "Find the two triangle areas with their signs, add them, and divide by 12.566371 rad."
- slip 600 N·m (field `mean`): "This cycle is two turns. Divide the work by 4π, not 2π."
- slip 240 N·m (field `mean`): "That is the average of the listed torques. The mean is the work divided by the angle."

**Full solution.**
1. The first triangle, one turn wide, is ½ × 1600 × 6.283185 = 5026.548 J.
2. The second is ½ × (−400) × 6.283185 = −1256.637 J.
3. The work per cycle is 5026.548 − 1256.637 = 3769.911 J.
4. The mean torque is 3769.911 / 12.566371 = 300.000 N·m.

**After a right answer.** A four-stroke engine has a cycle of two turns, so this division by 4π matters there.
<!-- /block -->

<!-- block D02-P103 kind=item lo=O2 -->
### P103. Where is the stored energy highest?
Meta: objective O2; fixture D02-F17; SSOT 3.5; two equal highs, either angle is accepted

**Problem.** An engine gives 900 + 240 sin 2θ N·m to a machine that takes 900 + 120 sin θ N·m. At what angle is the stored energy highest, and what is it?

**Given.**
- Engine torque 900 + 240 sin 2θ N·m
- Load torque 900 + 120 sin θ N·m
- E = 0 at θ = 0

**Find.**
- field `angle`: Angle of the highest energy — **answer 75.522 °** · digits 3 · tolerance within 0.05° + 0.5 %; 284.478° is also accepted · source d02:L733
- field `energy`: Highest stored energy — **answer 135.000 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d02:L388

**Hints.** 1. The net torque is the engine torque less the load torque. 2. Factor out 120 sin θ. 3. E is highest where the net torque goes from positive to negative.

**Feedback.** - field `angle`: otherwise: "Solve 120 sin θ (4 cos θ − 1) = 0, then see where the net torque turns negative."
- slip 180 ° (field `angle`): "At 180° the curve goes up through the load line: that is the lowest point."
- slip 45 ° (field `angle`): "At 45° the engine torque is greatest, but the energy is still rising there."
- field `energy`: otherwise: "Put the angle into E = 120 (1 − cos 2θ) − 120 (1 − cos θ)."
- slip −240 J (field `energy`): "That is the lowest stored energy, at 180°."

**Full solution.**
1. The net torque is 240 sin 2θ − 120 sin θ = 120 sin θ (4 cos θ − 1).
2. It is zero at 0°, 75.522°, 180° and 284.478°.
3. The stored energy is E = 120 (1 − cos 2θ) − 120 (1 − cos θ).
4. E at these angles is 0, +135.000, −240.000 and +135.000 J.
5. The highest is +135.000 J, at 75.522° and again at 284.478°.

**After a right answer.** ΔE = 135.000 + 240.000 = 375.000 J here.
<!-- /block -->

<!-- block D02-P104 kind=item lo=O2 -->
### P104. Mark the highest point
Meta: objective O2; fixture D02-F18; mark the crossing on the plot; SSOT 3.5

**Problem.** A torque curve is made of straight lines through (0°, 300), (90°, 900), (180°, 300), (270°, 0) and (360°, 300 N·m). The load is steady and equal to the mean. Mark where the stored energy is highest.

**Given.**
- Corners: (0°, 300), (90°, 900), (180°, 300), (270°, 0), (360°, 300 N·m)
- Steady load equal to the mean torque

**Find.**
- field `angle`: Angle of the highest stored energy — **answer 168.75 °** · digits 2 · tolerance within 0.05° + 0.5 % · source d02:L406

**Hints.** 1. First find the mean torque. 2. Draw the load line and find where the curve crosses it. 3. The energy rises while the curve is above the line.

**Feedback.** - field `angle`: otherwise: "Find the mean torque, then the two points where the curve crosses it."
- slip 90 ° (field `angle`): "That is where the torque is greatest. The energy keeps rising until the curve comes down to the load line."
- slip 11.25 ° (field `angle`): "There the curve goes up through the line: that is the lowest energy."

**Full solution.**
1. The work per turn is 2356.194 J, so the mean torque is 375 N·m.
2. The net torque at the corners is −75, +525, −75, −375 and −75 N·m.
3. It crosses zero going up at 11.25° and going down at 168.75°.
4. The stored energy rises from 11.25° to 168.75°.
5. So it is highest at 168.75°, where it is +714.221 J.

**After a right answer.** The lowest energy is −7.363 J, so ΔE = 721.585 J.
<!-- /block -->

<!-- block D02-P105 kind=item lo=O3 -->
### P105. Fluctuation and coefficient
Meta: objective O3; fixture D02-F19; SSOT 3.5

**Problem.** An engine gives T = 1800 + 600 sin θ − 200 sin 2θ N·m, and the load is steady and equal to the mean torque. Find the fluctuation of energy and its coefficient.

**Given.**
- T = 1800 + 600 sin θ − 200 sin 2θ N·m
- Steady load equal to the mean torque
- One cycle is one turn

**Find.**
- field `dE`: Fluctuation of energy — **answer 1200 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d02:L427
- field `CE`: Coefficient of fluctuation of energy — **answer 0.106103** · digits 6 · tolerance within 0.0005 + 0.5 % · source d02:L428

**Hints.** 1. Write sin 2θ as 2 sin θ cos θ. 2. Find where the net torque is zero. 3. Divide ΔE by the work per turn.

**Feedback.** - field `dE`: otherwise: "Find E at each crossing and take the highest less the lowest."
- slip 68754.935 J (field `dE`): "The angle went in as degrees. Use radians."
- slip 600 J (field `dE`): "Over half a turn the sine term gives twice its size. Check the integral of 600 sin θ."
- field `CE`: otherwise: "Divide the fluctuation by the work per turn."
- slip 0.666667 (field `CE`): "That divides by the mean torque. Divide by the work per turn."

**Full solution.**
1. The mean torque is 1800 N·m, so the net torque is sin θ (600 − 400 cos θ).
2. The bracket is never zero, so the curve crosses only at 0° and 180°.
3. The stored energy is E = 600 (1 − cos θ) − 100 (1 − cos 2θ).
4. E is 0 at 0° and 1200 J at 180°.
5. The fluctuation of energy is 1200 J.
6. The work per turn is 1800 × 6.283185 = 11309.734 J.
7. The coefficient is 1200 / 11309.734 = 0.106103.

**After a right answer.** The 200 sin 2θ term changes where the energy rises, but not ΔE here.
<!-- /block -->

<!-- block D02-P106 kind=item lo=O3 -->
### P106. Complete the ledger
Meta: objective O3; fixture D02-F20; SSOT 3.5

**Problem.** A printed diagram has areas +240, −380, +310, −120, +150 and −200 mm² in turn, with 1 mm = 500 N·m and 1 mm = 6°. Complete the running total and find the fluctuation of energy.

**Given.**
- Areas in turn: +240, −380, +310, −120, +150, −200 mm²
- Torque scale 1 mm = 500 N·m; angle scale 1 mm = 6°

**Find.**
- field `high`: Highest running total — **answer 240 mm²** · digits 0 · tolerance exact · source d02:L477
- field `low`: Lowest running total — **answer −140 mm²** · digits 0 · tolerance exact · source d02:L477
- field `dE`: Fluctuation of energy — **answer 19896.753 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d02:L481

**Hints.** 1. Start at 0 and add each area with its sign. 2. One mm² is worth 52.359878 J. 3. The fluctuation is the highest total less the lowest.

**Feedback.** - field `high`: otherwise: "Read the largest value in your running total."
- field `low`: otherwise: "Read the smallest value in your running total, with its sign."
- field `dE`: otherwise: "Multiply the swing of the running total by the joules in one mm²."
- slip 1140000 J (field `dE`): "The angle scale must be in radians per mm."
- slip 380 J (field `dE`): "That is the swing in mm². Turn it into joules."
- slip 16231.562 J (field `dE`): "That uses one area. Use the swing of the running total."

**Full solution.**
1. The running totals are 0, +240, −140, +170, +50, +200 and 0 mm².
2. The highest is +240 and the lowest is −140, a swing of 380 mm².
3. One mm² is 500 × 6 × 0.0174533 = 52.359878 J.
4. The fluctuation is 380 × 52.359878 = 19896.753 J.

**After a right answer.** The total returns to 0, so the reading is consistent.
<!-- /block -->

<!-- block D02-P107 kind=item lo=O4 -->
### P107. A load that is too large
Meta: objective O4; fixture D02-F21; SSOT 3.5

**Problem.** An engine gives T = 800 + 200 sin 2θ N·m to a machine needing a steady 1100 N·m. What happens, and can a fluctuation of energy be given?

**Given.**
- T = 800 + 200 sin 2θ N·m
- Load torque 1100 N·m, steady

**Find.**
- field `net`: Work in less work out, per turn — **answer −1884.956 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d02:L435
- field `what`: What happens? — choice: (a) The shaft speed stays steady and ΔE = 400 J (b) The machine slows down every turn and no steady fluctuation exists (c) The machine speeds up every turn (d) Nothing changes, because the curve never reaches the load; **correct (b)**

**Hints.** 1. Compare the largest engine torque with the load. 2. Find the work in and the work out in one turn. 3. Ask whether the energy comes back to where it started.

**Feedback.** - field `net`: otherwise: "The work in is 800 × 6.283185 J and the work out is 1100 × 6.283185 J."
- slip 1884.956 J (field `net`): "Check the sign. The load takes more than the engine gives."
- field `what`: (a): "The machine slows down every turn, so there is no steady swing to measure."
- field `what`: (c): "The load takes more than the engine gives, so the shaft loses energy and slows."
- field `what`: (d): "A load the curve never reaches is not balanced: the shaft gives up energy all the time."

**Full solution.**
1. The largest engine torque is 1000 N·m, below the load of 1100 N·m.
2. Work in less work out is (800 − 1100) × 6.283185 = −1884.956 J.
3. The shaft loses this energy in every turn and slows down.
4. So no steady fluctuation of energy can be given.

**After a right answer.** A flywheel would slow the fall of speed, but it could not stop it.
<!-- /block -->

<!-- block D02-P108 kind=item lo=O4 -->
### P108. The coefficient when the work is zero
Meta: objective O4; fixture D02-F22; read from the plot; SSOT 3.5

**Problem.** The plot shows the stored energy of the torque T = 300 sin θ N·m with no load. The fluctuation of energy is 600 J. What is its coefficient of fluctuation of energy?

**Given.**
- T = 300 sin θ N·m, load 0
- ΔE = 600 J

**Find.**
- field `CE`: Coefficient of fluctuation of energy — choice: (a) 0 (b) 600 (c) It has no value, because the work per turn is zero (d) 2; **correct (c)**

**Hints.** 1. Write the definition of the coefficient. 2. Find the work of this torque over one turn. 3. Ask what dividing by that work means.

**Feedback.** - field `CE`: (a): "The coefficient is the fluctuation divided by the work per turn, and here the work is zero."
- field `CE`: (b): "That is the fluctuation itself, in joules. The coefficient divides it by the work per turn."
- field `CE`: (d): "Dividing 600 J by the torque size gives a number with no meaning. Divide by the work per turn."

**Full solution.**
1. The work per turn of 300 sin θ is zero.
2. The coefficient is ΔE divided by the work per turn.
3. Dividing by zero has no value, so the coefficient is not defined.

**After a right answer.** The energy still swings, from 0 to 600 J, so the fluctuation itself is real.
<!-- /block -->

<!-- block D02-recap kind=recap -->
## Recap
Meta: SSOT 3.7; [Memory] statements: the take-away and the common mistakes

**Ideas.**
- The area under a torque curve is work, with the angle in radians.
- The mean torque is the work per cycle divided by the cycle angle.
- Above the load line the shaft takes in energy; below it, it gives energy back.
- The stored energy is at a high where the curve goes down through the load line, and at a low where it goes up.
- The fluctuation of energy is the most stored energy less the least, and it only means something when the cycle balances.

**Formulas.**

| Quantity | Formula | Condition |
|---|---|---|
| Work per cycle | W = ∫₀^Θ T dθ | θ in radians |
| Mean torque | T_m = W / Θ | Θ = 2π for one turn, 4π for two |
| Stored energy | E(θ) = ∫₀^θ (T − T_L) dθ | E = 0 at θ = 0 |
| High or low | T = T_L | High: curve goes down through the line. Low: it goes up |
| Fluctuation of energy | ΔE = E_max − E_min | The cycle balances |
| Coefficient of fluctuation of energy | C_E = ΔE / W | The work per cycle is positive |
| Area on a printed diagram | 1 mm² = k_T × k_θ | k_θ in radians per mm |

**Mistakes.**
- "The shaft holds the most energy where the torque is greatest." → It holds the most where the curve comes back down to the load line.
- "Degrees are fine for areas." → The angle must be in radians, or the answer is 57.296 times too large.
- "A high is a positive energy." → A high is higher than its neighbours; it can be negative.
- "If the curve crosses the load there is a fluctuation." → Only when the work in equals the work out.
- "If there is a fluctuation there is a coefficient." → Not when the work per cycle is zero or negative.

**Limits.** The torque curve is given against angle. The shaft turns one way. The curve does not change with the small change of speed inside a cycle. Friction is only what the load already includes.

**Recall.**

| Objective | Prompt | Answer |
|---|---|---|
| O1 | How do you find the mean torque of a two-turn cycle? | Divide the work of the whole cycle by 4π, not 2π. |
| O2 | Why is the energy still rising where the torque is greatest? | The torque is still above the load there, so energy is still coming in. |
| O3 | After you have a running total of areas, what is ΔE? | The highest total less the lowest, times the joules in one mm². |
| O4 | Why can there be no steady fluctuation when the load is more than the mean torque? | The shaft loses energy every cycle, so its speed keeps falling. |

**Next topic.** D03 turns the fluctuation of energy into the size of a flywheel and the range of speed.
<!-- /block -->
