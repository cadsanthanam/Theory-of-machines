# D05 Four-stroke idealised torque: lesson manuscript

<!-- manuscript: D05 | SSOT: topics/D05-four-stroke-idealized-torque/SSOT.md revision 0.4 | Phase B draft, 24 December 2026 | not reviewed, not approved -->
<!-- Reader's note (not learner text). In answer tables the first column is the internal field key and is never rendered. Each block starts with a marker `<!-- block: ID | kind: ... -->` that carries the SSOT's stable ID; only the text between markers is for the learner. Kinds follow the app's lesson data: overview, concept (title, gist, body, equations, check), activity (start, instruction, guess, observation, more), worked, practice and item (prompt, given, answer fields with tolerance, steps or hints, slips with feedback, explanation), recap, figure brief. Every answer number is computed by reference/d05_reference.py or the chapter reference script; none is copied from a source. Teaching statements are recalled and need faculty review (SSOT 1.4). The flywheel parts wait on D03's sizing helper being built; the crank shape of the torque curve waits on D01 and D02 being built (SSOT 2.3). -->

## Overview

<!-- block: D05-intro | kind: overview | figure: D05-FIG1 -->

**Question.** The engine gives 1050 J in its working stroke and takes back 300 J in the other three. How much power is that at 1500 rev/min?

A small single-cylinder four-stroke engine drives a water pump. Only one stroke in four pushes the shaft round. In the other three, the shaft has to push the piston.

The pump's owner wants two numbers: the power of the engine, and the flywheel that keeps the pump running smoothly.

**Your guess (not marked).** The engine turns 25 times a second and does 750 J of work in each cycle. Is its power 25 × 750 W, or something else? Write your guess down.

**Before you start.** You need three facts.
- 1 rev/min = π/30 rad/s.
- Power = work ÷ time.
- Area of a triangle = ½ × base × height.

In *Turning moment and energy* you met work from a torque curve, mean torque and fluctuation of energy. This lesson uses them over a cycle of two turns.

**What you will be able to do.**
1. Place the four strokes on a 720° axis and say whether each stroke drives the crank or takes work from it.
2. Find the net work per cycle and the mean torque, and say why the mean is far below the peak.
3. Find the power from the work per cycle and the speed, and the reverse.
4. Find the fluctuation of energy of the cycle and the flywheel it calls for.

**Time.** About 40 minutes.

**What this lesson leaves out.** The work of each stroke is a given number. It is not worked out from burning fuel. The torque shape is a simple idealisation, not a measurement. Friction is not added separately.

Results are shown to four figures. Each step is worked with the unrounded values, so the last figure can differ by one if you work from the rounded ones.

**Symbols.**

| Symbol | Meaning | Unit |
|---|---|---|
| θ | Crank angle from the start of suction | degrees or rad |
| Θ | Crank angle of one whole cycle, two turns | degrees or rad |
| W_k | Work done on the crank in stroke k | J |
| W_net | Net work done on the crank in one cycle | J |
| T, T_m | Torque on the crank, and its mean over the cycle | N·m |
| N, ω | Crank speed | rev/min, rad/s |
| P | Power | W |
| ΔE | Fluctuation of energy | J |
| C_E | Fluctuation of energy ÷ work per cycle | — |
| C_s | Total spread of speed ÷ middle speed | — |
| I | Flywheel moment of inertia | kg·m² |

## Concepts

<!-- block: D05-C1 | kind: concept | objective: LO1 | figure: D05-FIG1 -->

### Four strokes, two turns

**In one line.** One cycle of a four-stroke engine takes two turns of the crank, 720°.

The piston makes four strokes for each cycle of the gas inside the cylinder.

1. **Suction:** the piston moves toward the shaft and draws in a fresh charge.
2. **Compression:** the piston moves away from the shaft and squeezes the charge.
3. **Expansion**, the working stroke: the burning gas drives the piston toward the shaft.
4. **Exhaust:** the piston moves away from the shaft and pushes the burnt gas out.

Each stroke takes half a turn. So one cycle takes two turns. We write Θ for the crank angle of one whole cycle.

In this lesson the cycle starts with suction, with the piston farthest from the shaft. For an upright engine that place is called top dead centre.

| Stroke | Crank angle |
|---|---|
| Suction | 0° to 180° |
| Compression | 180° to 360° |
| Expansion | 360° to 540° |
| Exhaust | 540° to 720° |

**Equations.** Θ = 4π rad = 720°.

**Check yourself.** How many working strokes does one cylinder give in 1000 turns of the crank?
- 1000. *Reply:* That would be one working stroke in every turn. A four-stroke cylinder needs two turns for one.
- 500. *Reply:* Right. One working stroke in every two turns.
- 250. *Reply:* There are four strokes in a cycle, but the cycle takes two turns, not four.

<!-- block: D05-C2 | kind: concept | objective: LO1 | figure: D05-FIG1 | corrects: M-c, M-d -->

### When does the gas drive the crank?

**In one line.** The gas drives the crank when it pushes the piston the way the piston is already going.

The gas presses on the piston. Whether that helps or hinders depends on which way the piston is moving.

- Gas pushes toward the shaft, and the piston moves toward the shaft: the gas **drives** the crank. The work on the crank is positive.
- Gas pushes toward the shaft, and the piston moves away from the shaft: the crank has to push the piston against the gas. The work on the crank is **negative**.

A large force does not always mean that work is given to the crank. In compression the force can be large and the work is still negative.

In an engine at full load, only expansion drives the crank. Compression takes a lot of work. Suction and exhaust take a little, to move the gas in and out.

**Equations.** Work on the crank = load toward the shaft × distance the piston moves toward the shaft.

**Check yourself.** In compression the gas pushes toward the shaft with 2750 N while the piston moves 80 mm away from the shaft. What is the work on the crank?
- +220 J. *Reply:* The piston moves against the gas, so the crank does the work. The sign is negative.
- −220 J. *Reply:* Right. 2750 N against a movement of 0.080 m takes 220 J from the crank.
- Zero, because the valves are closed. *Reply:* The gas is still squeezed by the moving piston, so work is done.

<!-- block: D05-C3 | kind: concept | objective: LO1, LO2 | figure: D05-FIG2 -->

### A simple shape for the torque

**In one line.** Give each stroke a triangle whose area is the stroke's work.

The torque on the crank changes all through a stroke. To draw it, we use a simple idealisation: a triangle on each half turn, with its point at the middle of the stroke. The torque starts at zero, rises to a peak and falls back to zero.

The area of the triangle must equal the work of the stroke. The base is half a turn, π rad. So the height is 2 × work ÷ π.

For an engine with stroke works −30, −220, +1050 and −50 J the peaks are:

| Stroke | Work | Peak torque |
|---|---|---|
| Suction | −30 J | −19.10 N·m |
| Compression | −220 J | −140.1 N·m |
| Expansion | +1050 J | +668.5 N·m |
| Exhaust | −50 J | −31.83 N·m |

A real engine does not give exact triangles. If the same works come from a steady gas load in each stroke, acting through a crank of 40 mm and a rod of 140 mm, the expansion peak is 546.1 N·m, at 435.1°. The work of each stroke is the same. The swing of stored energy is nearly the same: 869.9 J against 870.9 J for the triangles.

**Equations.** ½ × π × T_peak = W_k, so T_peak = 2 W_k / π.

**Check yourself.** The expansion work doubles. What happens to the peak of its triangle?
- It doubles. *Reply:* Right. The base stays half a turn, so the height grows with the area.
- It becomes four times as large. *Reply:* Only the height changes. The base is fixed at half a turn.
- It stays the same. *Reply:* A larger area on the same base needs a taller triangle.

<!-- block: D05-C4 | kind: concept | objective: LO2 | figure: D05-FIG3 | corrects: M-b -->

### Net work and mean torque

**In one line.** Add the four works with their signs, then divide by 4π.

The **net work** per cycle is the work left over after the three other strokes have taken theirs back. For our engine:

W_net = −30 − 220 + 1050 − 50 = 750 J.

The **mean torque** is the steady torque that would do the same work in one cycle. The cycle is two turns, so divide by 4π.

T_m = 750 / 4π = 59.68 N·m.

The peak is 668.5 N·m. The mean is less than a tenth of the peak, 0.0893 of it. The reason is not only the shape of the pulse. Only one stroke in four drives, and the other three take work back.

**Equations.** W_net = W_1 + W_2 + W_3 + W_4. T_m = W_net / 4π.

**Check yourself.** Why is the mean torque so much smaller than the peak?
- Because the peak is measured wrongly. *Reply:* The peak is correct. It is simply short.
- Because one stroke in four drives and the other three take work back. *Reply:* Right.
- Because a flywheel absorbs torque. *Reply:* The mean torque is found from the engine's work alone. A flywheel does not change it.

<!-- block: D05-C5 | kind: concept | objective: LO3 | figure: D05-FIG3 | corrects: M-a, M-e -->

### Power: count cycles, not turns

**In one line.** Power is the net work per cycle times the number of cycles per second.

At N rev/min the engine turns N/60 times a second. It finishes a cycle every two turns. So it completes N/120 cycles a second.

At 1500 rev/min that is 12.5 cycles a second.

P = 750 J × 12.5 = 9375 W.

The same answer comes from the mean torque: P = T_m × ω.

A common mistake is to multiply the work by the turns per second, 25. That gives 18750 W, twice the true power.

An engine that gave one working pulse of 1050 J in **every** turn would be a different machine. Its mean torque would be 167.1 N·m and its power 26250 W at 1500 rev/min. With one pulse in every two turns the figures are 83.56 N·m and 13125 W.

**Equations.** P = W_net × N / 120 = T_m × ω.

**Check yourself.** An engine does 600 J of net work per cycle at 1200 rev/min. How many cycles does it finish each second?
- 20. *Reply:* 20 is the number of turns per second. A cycle takes two turns.
- 10. *Reply:* Right. 1200 / 120 = 10.
- 5. *Reply:* Each cycle takes two turns, not four.

<!-- block: D05-C6 | kind: concept | objective: LO4 | figure: D05-FIG4 -->

### Stored energy and the flywheel

**In one line.** The flywheel stores the extra work of the working stroke and gives it back in the other three.

Think of a steady load that takes exactly the mean torque. When the engine's torque is above the mean, the extra energy goes into the flywheel and the shaft speeds up. When it is below, the flywheel gives energy back and the shaft slows.

For our engine the stored energy is lowest, −629.2 J, at 368.0°. It is highest, +241.7 J, at 532.0°. The **fluctuation of energy** is the difference, ΔE = 870.9 J.

Both points are inside the working stroke. The energy is lowest just after that stroke starts, where the rising torque reaches the mean. It is highest where the falling torque drops back to the mean.

A flywheel keeps the speed inside a band. For 4 % in total at 1500 rev/min, from 1470 to 1530 rev/min, it needs I = 0.8824 kg·m².

**Equations.** ΔE = E_highest − E_lowest. I = ΔE / (ω² C_s), with ω the middle speed and C_s the total spread as a fraction.

**Check yourself.** The same cycle now runs at twice the speed, with the same 4 % band. What flywheel does it need?
- The same as before. *Reply:* The energy swing is the same, but a fast wheel stores it with a smaller inertia.
- Half as much. *Reply:* The speed is squared in the formula.
- A quarter as much. *Reply:* Right: 0.2206 kg·m² instead of 0.8824 kg·m².

<!-- block: D05-C7 | kind: concept | objective: LO3, LO4 | figure: D05-FIG5 | corrects: M-f -->

### When the cycle does not pay

**In one line.** If the three other strokes take as much as expansion gives, or more, the engine cannot run by itself.

**No net work.** Suppose the expansion stroke gives only 300 J, and the other three take 30, 220 and 50 J. The net work is zero. The mean torque is zero and the power is zero. The stored energy still swings, by 300 J: it is lowest, −250 J, at 360° and highest, +50 J, at 540°. A cycle with no net work still needs a flywheel to turn smoothly.

**Motored.** Suppose expansion gives only 280 J. The net work is −20 J and the mean torque −1.592 N·m. At 1500 rev/min the power is −250 W. Something outside must drive the engine with 250 W. This happens in a motoring test, when an electric machine turns an engine to measure its losses.

Keep the sign. A negative power is power that must be supplied to the engine.

**Equations.** The same as before: W_net = W_1 + W_2 + W_3 + W_4; P = W_net × N / 120.

**Check yourself.** A cycle has a net work of zero. Is the fluctuation of energy also zero?
- Yes. *Reply:* The work cancels over the whole cycle, but not at every moment.
- No. *Reply:* Right. The energy still rises and falls inside the cycle.

## Experiment

<!-- block: D05-A001 | kind: activity | objective: LO1, LO2 | fixtures: D05-F1 -->

### Activity 1: Four strokes, one that pays

**Start.** You see the torque over 720° with the four stroke names under the axis. The cursor is at 0°, the start of suction, and the engine is paused. The torque there is 0 N·m.

**Do this.** Move the cursor through the two turns and watch which strokes push the crank and which hold it back.

**Your guess (not marked).** Where will the mean line lie: near the top of the working stroke, about halfway up, or close to zero?

**What to look for.** Which side of zero each stroke lies on, and the height of the mean line.

**What you will read.** "Only the expansion stroke drives the crank: +1050 J. Suction, compression and exhaust take back 30, 220 and 50 J. That leaves 750 J per cycle, so the mean torque is 750 ÷ 4π = 59.68 N·m, less than a tenth of the 668.5 N·m peak."

**More.**
- The bar for each stroke and for the net work.
- The peak of each stroke: −19.10, −140.1, +668.5 and −31.83 N·m.

<!-- block: D05-A002 | kind: activity | objective: LO3 | fixtures: D05-F1, D05-F1b -->

### Activity 2: From work to power

**Start.** The engine runs at 1500 rev/min and gives 750 J of net work in each cycle.

**Do this.** Find the power. Then change the speed with the slider.

**Your guess (not marked).** Is the power 9375 W or 18750 W? Or type your own value.

**What to look for.** How the number of cycles per second compares with the number of turns per second.

**What you will read.** "At 1500 rev/min the engine makes 750 cycles a minute, 12.5 a second, because each cycle takes two turns. So the power is 750 × 12.5 = 9375 W, not 18750 W. At 3000 rev/min it is 18750 W, with the same work per cycle and the same fluctuation of energy."

**More.**
- At 600 rev/min the power is 3750 W.
- At 3000 rev/min the flywheel for the same 4 % needs only a quarter of the inertia: 0.2206 kg·m².
- The speed slider changes only how often the cycle happens. In a real engine the torque curve also changes with speed.
- One pulse of 1050 J in every turn, instead of one in two turns, would double the power.

<!-- block: D05-A003 | kind: activity | objective: LO4 | fixtures: D05-F1, D05-F1b, D05-F3, D05-F5 -->

### Activity 3: What the flywheel must carry

**Start.** The preset engine at 1500 rev/min, paused. The stored-energy curve is hidden.

**Do this.** Show the stored-energy curve. Then change one stroke at a time. (For a worked engine that opens with the curve already shown: "Change one stroke at a time.")

**Your guess (not marked).** If the compression stroke takes more work, will the swing of energy get bigger or smaller?

**What to look for.** Where the energy is lowest and highest, and how the swing changes.

**What you will read.** "The energy is lowest at 368.0°, just after the working stroke starts, and highest at 532.0°, just before it ends: a swing of 870.9 J, 1.161 times the work per cycle. With compression at −320 J the work falls to 650 J (8125 W) and the swing grows to 893.8 J. With expansion at +1250 J the work is 950 J (11875 W) and the swing 1024 J. To keep the preset within 4 % in total at 1500 rev/min the flywheel needs 0.8824 kg·m²."

**More.**
- With expansion at 2000 J the work is 1700 J, the power 21250 W and the swing 1598 J.
- With compression at −500 J the work is 470 J, the power 5875 W and the swing 935.8 J.
- Set expansion to 300 J: "This cycle gives back exactly the work it takes. It can keep turning only if nothing is connected to it." The coefficient of fluctuation of energy reads "Not defined: the work per cycle is zero."
- Set expansion to 250 J: "This cycle takes in more work than it gives out. It cannot run by itself: something must drive it." The coefficient reads "Not defined: this cycle gives no work to compare with."
- With all four works at zero: "Nothing happens in this cycle."
- Shape of each stroke: "A triangle" or "A steady gas load through a real crank (40 mm, rod 140 mm)". With the crank: "With a steady gas load in each stroke, through a crank of 40 mm and a rod of 140 mm, each stroke does the same work as before. The expansion torque is largest at 435.1°: 546.1 N·m, against 668.5 N·m for the triangle. The swing of energy is 869.9 J, against 870.9 J." The last sentence appears once the energy curve is shown; the middle one is left out when the expansion work is zero.
- With the energy curve shown, the reading at the cursor ends: "The stored energy there is −217.5 J." (at 180°)
- Messages for a bad entry: "Choose a speed above zero." "Choose a speed up to 1000 rad/s (about 9500 rev/min)." "Give one work for each of the four strokes." "This value is outside what the model accepts here."

## Solved problems

Worked examples 1, 2, 3, 4 and 5 (the ones that are one engine) each offer the link "See this engine in the Experiment". There a line says which engine it is, for example "This is the engine of the worked example: its expansion stroke gives only 280 J.", followed by "Choosing another activity returns to the starting engine." and "Back to the solved problems". An activity that has been done carries a tick in its button.

<!-- block: D05-P001 | kind: worked | objective: LO1 | method: M1 | fixture: D05-F2 | lab: D05-A001 -->

### Stroke works from steady gas loads

**Problem.** A single-cylinder four-stroke engine has a stroke of 80 mm. Treat the gas load as steady in each stroke: 375 N away from the shaft in suction, and 2750 N, 13125 N and 625 N toward the shaft in compression, expansion and exhaust. Find the work done on the crank in each stroke, with its sign, and the net work per cycle.

**Solution.**
1. In suction and expansion the piston moves toward the shaft. In compression and exhaust it moves away.
2. Work on the crank = load toward the shaft × distance moved toward the shaft. A load away from the shaft counts as negative, and so does a movement away from the shaft.
3. Suction: (−375 N) × (+0.080 m) = −30 J.
4. Compression: (+2750 N) × (−0.080 m) = −220 J.
5. Expansion: (+13125 N) × (+0.080 m) = +1050 J.
6. Exhaust: (+625 N) × (−0.080 m) = −50 J.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| W1 | Suction work | J | -30 | 0.5 % + 0.5 J |
| W2 | Compression work | J | -220 | 0.5 % + 0.5 J |
| W3 | Expansion work | J | 1050 | 0.5 % + 0.5 J |
| W4 | Exhaust work | J | -50 | 0.5 % + 0.5 J |
| Wnet | Net work per cycle | J | 750 | 0.5 % + 0.5 J |

**Meaning.** Only expansion drives the crank. After the other three, 750 J is left in each cycle.

<!-- block: D05-P002 | kind: practice | objective: LO1 | method: M1 | fixture: D05-F9 -->

### Stroke works, net work and mean torque

**Problem.** An engine has a crank of 50 mm, a rod of 200 mm and so a stroke of 100 mm. Treat each gas load as steady: 300 N away from the shaft in suction, and 3000, 12000 and 500 N toward the shaft in compression, expansion and exhaust. Find the work of each stroke, the net work and the mean torque.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| W1 | Suction work | J | -30 | 0.5 % + 0.5 J |
| W2 | Compression work | J | -300 | 0.5 % + 0.5 J |
| W3 | Expansion work | J | 1200 | 0.5 % + 0.5 J |
| W4 | Exhaust work | J | -50 | 0.5 % + 0.5 J |
| Wnet | Net work per cycle | J | 820 | 0.5 % + 0.5 J |
| Tm | Mean torque | N·m | 65.25 | 0.5 % + 0.05 N·m |

**Hints.** (1) The stroke is twice the crank radius. (2) Decide first which way the piston moves in each stroke. (3) A load against the piston's movement takes work from the crank.

| Slip | Feedback |
|---|---|
| The stroke taken as 50 mm, so every work is half | The piston travels the whole stroke, 100 mm, not the crank radius. |
| Compression given a plus sign | The piston moves away from the shaft while the gas pushes toward it. The work on the crank is negative. |
| Mean torque twice as large | A cycle is two turns. Divide the net work by 4π. |

**Solution.** The works are −30, −300, +1200 and −50 J, so the net work is 820 J. The mean torque is 820 / 4π = 65.25 N·m.

<!-- block: D05-P003 | kind: worked | objective: LO2 | method: M2 | fixture: D05-F1 | lab: D05-A001 -->

### Net work, mean torque and peaks

**Problem.** An engine's stroke works are −30, −220, +1050 and −50 J. Each is drawn as a triangle on its half turn. Find the net work per cycle, the mean torque and the peak torque of each stroke.

**Solution.**
1. Net work = −30 − 220 + 1050 − 50 = 750 J.
2. The cycle is 720° = 4π rad = 12.57 rad.
3. Mean torque = 750 / 12.57 = 59.68 N·m.
4. A triangle of base π and area W has height 2W/π: −19.10, −140.1, +668.5 and −31.83 N·m.
5. The mean is 0.0893 of the expansion peak: one stroke in four drives, and the other three take back 300 J of its 1050 J.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| Wnet | Net work per cycle | J | 750 | 0.5 % + 0.5 J |
| Tm | Mean torque | N·m | 59.68 | 0.5 % + 0.05 N·m |
| T1 | Suction peak | N·m | -19.10 | 0.5 % + 0.05 N·m |
| T2 | Compression peak | N·m | -140.1 | 0.5 % + 0.05 N·m |
| T3 | Expansion peak | N·m | 668.5 | 0.5 % + 0.05 N·m |
| T4 | Exhaust peak | N·m | -31.83 | 0.5 % + 0.05 N·m |

<!-- block: D05-P004 | kind: practice | objective: LO2 | method: M2 | fixture: D05-F10 -->

### Mean and peak torque of another engine

**Problem.** The stroke works of an engine are −40, −260, +1300 and −60 J, each drawn as a triangle. Find the net work, the mean torque and the peak torque of the expansion stroke.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| Wnet | Net work per cycle | J | 940 | 0.5 % + 0.5 J |
| Tm | Mean torque | N·m | 74.80 | 0.5 % + 0.05 N·m |
| T3 | Expansion peak | N·m | 827.6 | 0.5 % + 0.05 N·m |

**Hints.** (1) Add the four works with their signs. (2) Divide by 4π, not 2π. (3) The height of a triangle is twice its area divided by its base.

| Slip | Feedback |
|---|---|
| Mean torque twice as large | This cycle is two turns. Divide the net work by 4π. |
| Peak half as large | The area of a triangle is half of base times height, so height = 2 × area ÷ base. |

**Solution.** Net work = 940 J, mean torque = 940 / 4π = 74.80 N·m, expansion peak = 2 × 1300 / π = 827.6 N·m.

<!-- block: D05-P005 | kind: worked | objective: LO3 | method: M3 | fixture: D05-F1, D05-F11 | lab: D05-A002 -->

### Power from work, and work from power

**Problem.** (a) An engine gives 750 J of net work per cycle at 1500 rev/min. Find its power. (b) Another four-stroke engine gives 15 kW at 1800 rev/min. Find its work per cycle and its mean torque.

**Solution.**
1. (a) A cycle takes two turns, so at 1500 rev/min there are 1500/120 = 12.5 cycles a second.
2. Power = 750 J × 12.5 per second = 9375 W.
3. Check: ω = 1500π/30 = 157.1 rad/s and T_m ω = 59.68 × 157.1 = 9375 W.
4. (b) 1800/120 = 15 cycles a second, so the work per cycle is 15000 / 15 = 1000 J.
5. Mean torque = 1000 / 4π = 79.58 N·m, the same as P / ω.

Check: dividing by the turns per second, 30, would give 500 J, half the true work.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| Pa | Power (a) | W | 9375 | 0.5 % + 1 W |
| Wb | Work per cycle (b) | J | 1000 | 0.5 % + 0.5 J |
| Tb | Mean torque (b) | N·m | 79.58 | 0.5 % + 0.05 N·m |

<!-- block: D05-P006 | kind: practice | objective: LO3 | method: M3 | fixture: D05-F12 | lab: D05-A002 -->

### Work per cycle from the power

**Problem.** A four-stroke engine gives 22 kW at 2400 rev/min. Find the number of cycles per second, the net work per cycle and the mean torque.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| f | Cycles per second | 1/s | 20 | 0.01 |
| Wnet | Net work per cycle | J | 1100 | 0.5 % + 0.5 J |
| Tm | Mean torque | N·m | 87.54 | 0.5 % + 0.05 N·m |

**Hints.** (1) Count cycles, not turns. (2) Work per cycle = power ÷ cycles per second. (3) Check with P = T_m ω.

| Slip | Feedback |
|---|---|
| 550 | That is the work per turn. A cycle is two turns. |

**Solution.** 2400/120 = 20 cycles a second; 22000/20 = 1100 J; 1100 / 4π = 87.54 N·m.

<!-- block: D05-P007 | kind: worked | objective: LO3 | method: M3 | fixture: D05-F3 | lab: D05-A003 -->

### A cycle that does not pay

**Problem.** An engine's expansion stroke gives only 280 J, while suction, compression and exhaust take 30, 220 and 50 J. Find the net work, the mean torque and the power at 1500 rev/min. Can the engine run by itself?

**Solution.**
1. Net work = −30 − 220 + 280 − 50 = −20 J.
2. Mean torque = −20 / 4π = −1.592 N·m.
3. Power = −20 × 12.5 = −250 W. Check: T_m ω gives −250 W too.
4. The power is negative, so the engine takes in 250 W. It cannot run by itself. An outside motor must drive it with 250 W, as in a motoring test.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| Wnet | Net work per cycle | J | -20 | 0.5 % + 0.5 J |
| Tm | Mean torque | N·m | -1.592 | 0.5 % + 0.05 N·m |
| P | Power | W | -250 | 0.5 % + 1 W |
| run | Can it run by itself? | choice | no | exact |

**Meaning.** Report the power with its sign. Writing +250 W would say that the engine gives power, which is the opposite of what happens.

<!-- block: D05-P012 | kind: practice | objective: LO3 | method: M3 | fixture: D05-F5m | lab: D05-A002 -->

### An engine turned by a motor

**Problem.** An engine is turned with no fuel. Its expansion stroke gives back only 180 J, while suction, compression and exhaust take 30, 220 and 50 J. Find the net work per cycle, the mean torque and the power at 1500 rev/min, and the power an outside motor must supply.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| Wnet | Net work per cycle | J | -120 | 0.5 % + 0.5 J |
| Tm | Mean torque | N·m | -9.549 | 0.5 % + 0.05 N·m |
| P | Power | W | -1500 | 0.5 % + 1 W |
| supply | Power the motor supplies | W | 1500 | 0.5 % + 1 W |

**Hints.** (1) Add the four works with their signs. (2) A cycle is two turns. (3) A negative power is power that goes into the engine.

| Slip | Feedback |
|---|---|
| The signs dropped, so the power is positive | Keep the signs. The three losing strokes take more than expansion gives back. |
| Power twice the right size | Count cycles, not turns: there are 1500/120 cycles a second. |

**Solution.** Net work = −30 − 220 + 180 − 50 = −120 J. Mean torque = −120 / 4π = −9.549 N·m. Power = −120 × 12.5 = −1500 W. The motor must supply 1500 W.

<!-- block: D05-P008 | kind: worked | objective: LO4 | method: M4 | fixture: D05-F1 | lab: D05-A003 -->

### Fluctuation of energy and the flywheel

**Problem.** For the engine with stroke works −30, −220, +1050 and −50 J as triangles, find the fluctuation of energy against a steady load equal to the mean torque. Then find the flywheel that keeps the speed within 4 % in total at 1500 rev/min.

**Solution.**
1. Only the expansion triangle rises above the mean line. The part above the line is a smaller triangle of the same shape. Its height is (1 − T_m / T_peak) = 1 − 0.08929 of the whole.
2. The area of a similar shape goes with the square of that: ΔE = 1050 × 0.8294 = 870.9 J.
3. The energy is lowest where the torque first reaches the mean: 360° + 90° × 0.08929 = 368.0°. It is highest where the torque falls back to the mean: 532.0°.
4. ω = 1500π/30 = 157.1 rad/s, so ω² = 24674.
5. I = 870.9 / (24674 × 0.04) = 0.8824 kg·m².
6. The speed stays between 1470 and 1530 rev/min.

This short way works only when the mean torque is positive and lies below the expansion peak, and the other three strokes do no positive work. In other cases, add up the areas stroke by stroke.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| th_lo | Angle of lowest energy | ° | 368.0 | 0.1° |
| th_hi | Angle of highest energy | ° | 532.0 | 0.1° |
| dE | Fluctuation of energy | J | 870.9 | 0.5 % + 0.5 J |
| I | Flywheel inertia | kg·m² | 0.8824 | 0.5 % + 0.0005 kg·m² |
| N1 | Lowest speed | rev/min | 1470 | 1 rev/min |
| N2 | Highest speed | rev/min | 1530 | 1 rev/min |

<!-- block: D05-P009 | kind: practice | objective: LO4 | method: M4 | fixture: D05-F10, D05-F13 -->

### A flywheel for another engine

**Problem.** An engine's stroke works are −40, −260, +1300 and −60 J, each drawn as a triangle on its half turn. It runs at 2000 rev/min. Find the angles of lowest and highest stored energy, the fluctuation of energy, and the flywheel for 3 % in total, with the lowest and highest speeds.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| th_lo | Angle of lowest energy | ° | 368.1 | 0.1° |
| th_hi | Angle of highest energy | ° | 531.9 | 0.1° |
| dE | Fluctuation of energy | J | 1076 | 0.5 % + 0.5 J |
| I | Flywheel inertia | kg·m² | 0.8174 | 0.5 % + 0.0005 kg·m² |
| N1 | Lowest speed | rev/min | 1970 | 1 rev/min |
| N2 | Highest speed | rev/min | 2030 | 1 rev/min |

**Hints.** (1) Divide the mean torque 74.80 by the expansion peak 827.6. (2) The angle of lowest energy is 360° plus 90° times that ratio. (3) Take (1 − that ratio), square it and multiply by 1300 J. (4) I = ΔE / (ω² C_s) with C_s = 0.03.

| Slip | Feedback |
|---|---|
| ΔE larger than the right answer, because 1 − T_m/T_peak was not squared | The part above the mean line is a smaller triangle of the same shape, so its area goes with the square. |
| Flywheel half the right size | "3 % in total" is the whole band from slowest to fastest, so C_s = 0.03. |

**Solution.** The lowest energy is at 368.1° and the highest at 531.9°. ΔE = 1076 J, I = 0.8174 kg·m², and the speed stays between 1970 and 2030 rev/min.

<!-- block: D05-P010 | kind: worked | objective: LO4 | method: M5 | fixture: D05-F14 -->

### A diagram given as areas

**Problem.** The turning-moment diagram of a four-stroke engine is drawn over 720°, with 1 mm = 50 N·m upright and 1 mm = 6° along. The mean torque line is at 300 N·m. The areas between the curve and the mean line, in order, are −120, +860, −310, +240 and −670 mm². The engine runs at 1200 rev/min. Find the power, the fluctuation of energy and the flywheel for 3 % in total.

**Solution.**
1. Keep a running total of the areas: 0, −120, +740, +430, +670, 0 mm². It returns to zero, so the diagram closes.
2. The highest total is +740 (after the second area) and the lowest −120 (after the first). They are 860 mm² apart.
3. One mm² = 50 N·m × 6° × π/180 = 5.236 J. So ΔE = 860 × 5.236 = 4503 J.
4. Work per cycle = 300 × 4π = 3770 J. Power = 3770 × 1200/120 = 37700 W.
5. The coefficient of fluctuation of energy is ΔE ÷ work per cycle = 1.194.
6. With ω = 1200π/30, I = 4503 / (ω² × 0.03) = 9.505 kg·m². The speed stays between 1182 and 1218 rev/min.

Check: the angle scale must be in radians. Leaving it in degrees gives 258000, which is not an amount of work.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| dE | Fluctuation of energy | J | 4503 | 0.5 % + 0.5 J |
| P | Power | W | 37700 | 0.5 % + 1 W |
| CE | Coefficient of fluctuation of energy | — | 1.194 | 0.005 |
| I | Flywheel inertia | kg·m² | 9.505 | 0.5 % + 0.0005 kg·m² |
| N1 | Lowest speed | rev/min | 1182 | 1 rev/min |
| N2 | Highest speed | rev/min | 1218 | 1 rev/min |

<!-- block: D05-P011 | kind: practice | objective: LO4 | method: M5 | fixture: D05-F15 -->

### Another diagram given as areas

**Problem.** A four-stroke diagram has 1 mm = 40 N·m and 1 mm = 5°. The mean line is at 180 N·m, and the areas between curve and line, in order, are +90, −150, +720, −480 and −180 mm². The engine runs at 1500 rev/min. Find the fluctuation of energy, the power and the flywheel for 2 % in total.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| dE | Fluctuation of energy | J | 2513 | 0.5 % + 0.5 J |
| P | Power | W | 28270 | 0.5 % + 1 W |
| I | Flywheel inertia | kg·m² | 5.093 | 0.5 % + 0.0005 kg·m² |
| N1 | Lowest speed | rev/min | 1485 | 1 rev/min |
| N2 | Highest speed | rev/min | 1515 | 1 rev/min |

**Hints.** (1) Start the running total at 0 and add the areas in order. (2) One mm² is 3.491 J. (3) The work per cycle is the mean torque times 4π.

| Slip | Feedback |
|---|---|
| All the areas above the mean line added together | The energy swing is the gap between the highest and lowest running totals, not the sum of the areas above the line. |
| 144000 | The angle scale is still in degrees. Change it to radians before finding the energy of 1 mm². |
| Power twice as large | A cycle takes two turns, so there are 1500/120 cycles a second. |

**Solution.** The running totals are 0, +90, −60, +660, +180 and 0 mm², so ΔE = 720 mm² = 2513 J. The power is 28270 W, and I = 5.093 kg·m² with speeds from 1485 to 1515 rev/min.

## Assessment

<!-- block: D05-P101 | kind: item | objective: LO1 | fixture: D05-F1 -->

**Question.** Put the four strokes of a four-stroke engine in order over the 720° cycle, starting at 0° with suction. For an engine at full load, mark each stroke + if the gas drives the crank in it, or − if the crank must work on the gas.

**Choices for the order.**
- suction, compression, expansion, exhaust
- suction, expansion, compression, exhaust
- compression, suction, expansion, exhaust
- suction, compression, exhaust, expansion

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| order | Order of the strokes | choice | suction, compression, expansion, exhaust | exact |
| s1 | Suction sign | choice | − | exact |
| s2 | Compression sign | choice | − | exact |
| s3 | Expansion sign | choice | + | exact |
| s4 | Exhaust sign | choice | − | exact |

**Hints.** (1) Ask which way the piston moves in each stroke. (2) Then ask which way the gas pushes.

| Slip | Feedback |
|---|---|
| Compression marked + | In compression the piston moves away from the shaft, against the gas. The crank does the work. |
| Exhaust marked + | The piston moves away from the shaft and pushes the gas out. The crank does that work. |
| Suction marked + | The piston has to draw the charge in against the low pressure in the cylinder. The crank does that work. |

**After a right answer.** Suction 0° to 180° (−), compression 180° to 360° (−), expansion 360° to 540° (+), exhaust 540° to 720° (−).

<!-- block: D05-P102 | kind: item | objective: LO1 | fixture: D05-F16 -->

**Question.** The stroke is 90 mm. The steady gas loads are 200 N away from the shaft in suction, and 2400, 9000 and 400 N toward the shaft in compression, expansion and exhaust. Give the work done on the crank in each stroke, with its sign.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| W1 | Suction work | J | -18 | 0.5 % + 0.5 J |
| W2 | Compression work | J | -216 | 0.5 % + 0.5 J |
| W3 | Expansion work | J | 810 | 0.5 % + 0.5 J |
| W4 | Exhaust work | J | -36 | 0.5 % + 0.5 J |

**Hints.** (1) Work = load × 90 mm, written in metres. (2) Take the sign from the direction of the load compared with the movement.

| Slip | Feedback |
|---|---|
| 405 | The piston travels the whole stroke, 90 mm, not the crank radius. |
| A correct size with the wrong sign | Compare the direction of the load with the way the piston moves. |

**After a right answer.** −18, −216, +810 and −36 J.

<!-- block: D05-P103 | kind: item | objective: LO2 | fixture: D05-F17 -->

**Question.** The stroke works of an engine are −25, −180, +950 and −45 J. Find the net work per cycle and the mean torque.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| Wnet | Net work per cycle | J | 700 | 0.5 % + 0.5 J |
| Tm | Mean torque | N·m | 55.70 | 0.5 % + 0.05 N·m |

**Hints.** (1) Add the four works with their signs. (2) Ask how many radians one cycle covers.

| Slip | Feedback |
|---|---|
| 111.4 | This cycle is two turns. Divide the work by 4π, not 2π. |

**After a right answer.** 700 J and 700 / 4π = 55.70 N·m.

<!-- block: D05-P104 | kind: item | objective: LO2 | fixture: D05-F17 -->

**Question.** An engine's stroke works are −25, −180, +950 and −45 J, each drawn as a triangle on its half turn. The peak torque is about eleven times the mean torque. Pick the sentence that says why.

A. Because the peak is a short spike.
B. Because only one stroke in four drives the crank, and the other three take back part of its work.
C. Because the flywheel absorbs most of the torque.
D. Because the mean torque is measured over one turn only.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| why | The reason | choice | B | exact |

**Hints.** (1) Count how many strokes drive the crank. (2) Look at what the other strokes do with the expansion work.

| Slip | Feedback |
|---|---|
| A | The shape matters less than the count. Even a flat working stroke would give a mean far below it, because three strokes in four do not drive. |
| C | The mean torque is found from the engine's work alone. The flywheel does not change it. |
| D | The mean is taken over the whole cycle, two turns. |

**After a right answer.** The peak is 10.86 times the mean, and the three other strokes take back 26.3 % of the expansion work.

<!-- block: D05-P105 | kind: item | objective: LO3 | fixture: D05-F18 -->

**Question.** A four-stroke engine does 780 J of net work per cycle at 1800 rev/min. One student writes 23400 W for the power, another 11700 W. Which is right, and what did the other student do?

**Choices for what the other student did.**
- counted one cycle in every turn
- counted one cycle in every four turns
- multiplied the work by the speed in rad/s

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| right | Correct power | choice | 11700 W | exact |
| error | What the other student did | choice | counted one cycle in every turn | exact |

**Hints.** (1) Find the cycles per second. (2) Compare it with the turns per second.

| Slip | Feedback |
|---|---|
| 23400 | Each cycle takes two turns, so there are 15 cycles a second, not 30. |

**After a right answer.** 1800/120 = 15 cycles a second; 780 × 15 = 11700 W.

<!-- block: D05-P106 | kind: item | objective: LO3 | fixture: D05-F19 -->

**Question.** A four-stroke engine gives 18 kW at 3000 rev/min. Find the net work per cycle and the mean torque.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| Wnet | Net work per cycle | J | 720 | 0.5 % + 0.5 J |
| Tm | Mean torque | N·m | 57.30 | 0.5 % + 0.05 N·m |

**Hints.** (1) Count cycles per second, not turns. (2) Divide the power by that number.

| Slip | Feedback |
|---|---|
| 360 | That is the work per turn. A cycle is two turns. |

**After a right answer.** 3000/120 = 25 cycles a second; 18000/25 = 720 J; 720 / 4π = 57.30 N·m.

<!-- block: D05-P107 | kind: item | objective: LO4 | fixture: D05-F17 -->

**Question.** An engine's stroke works are −25, −180, +950 and −45 J, drawn as triangles. Its stored energy is reckoned against a steady load equal to its mean torque. At what crank angle is the stored energy lowest?

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| th | Angle of lowest energy | ° | 368.3 | 1° |

**Hints.** (1) The energy falls while the torque is below the mean. (2) Find where the torque of the working stroke climbs up to the mean line.

| Slip | Feedback |
|---|---|
| 360 or 450 | The energy keeps falling until the rising working-stroke torque reaches the mean line, a little after 360°. |

**After a right answer.** The energy is lowest at 368.3° and highest at 531.7°.

<!-- block: D05-P108 | kind: item | objective: LO4 | fixture: D05-F17 -->

**Question.** An engine's stroke works are −25, −180, +950 and −45 J, each drawn as a triangle on its half turn. It runs at 2400 rev/min. Find the fluctuation of energy and the flywheel inertia that keeps the speed within 2 % in total.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| dE | Fluctuation of energy | J | 783.1 | 0.5 % + 0.5 J |
| I | Flywheel inertia | kg·m² | 0.6198 | 0.5 % + 0.0005 kg·m² |

**Hints.** (1) Only the expansion triangle rises above the mean line. (2) The mean torque and the expansion peak give the height ratio. (3) Use I = ΔE / (ω² C_s) with the total spread C_s = 0.02.

| Slip | Feedback |
|---|---|
| 0.3099 | "2 % in total" is the whole band from slowest to fastest, not 2 % each way. |

**After a right answer.** ΔE = 783.1 J and I = 0.6198 kg·m², for speeds from 2376 to 2424 rev/min.

## Recap

<!-- block: D05-recap | kind: recap -->

A four-stroke cylinder drives the crank in one stroke out of four, and its cycle takes two turns. Add the four stroke works with their signs, divide by 4π for the mean torque, and multiply the work by the cycles per second, half the turns per second, for the power.

| Formula | Meaning |
|---|---|
| Θ = 4π = 720° | One cycle: four strokes, two turns |
| W = load × distance the piston moves toward the shaft | Work on the crank in a stroke with a steady load |
| W_net = W_1 + W_2 + W_3 + W_4 | Net work per cycle |
| T_m = W_net / 4π | Mean torque |
| P = W_net × N / 120 = T_m ω | Power, N in rev/min, ω in rad/s |
| ΔE = E_highest − E_lowest; I = ΔE / (ω² C_s) | Fluctuation of energy and the flywheel |

**Common mistakes.**
- Counting turns instead of cycles.
- Dividing by 2π instead of 4π.
- A plus sign on the compression work.
- A positive power for a cycle that does not pay.

**Limits of the model.** The stroke works are given numbers, not the result of a combustion model. The triangle shape is an idealisation. There is no friction, the mean speed is steady, and the stroke shape leaves out the mass of the piston and rod.

**Recall.**
1. Why is the power the work per cycle times half the turns per second?
2. Why does a cycle with no net work still need a flywheel to turn smoothly?

**Next.** Several of these cylinders on one shaft: Multi-cylinder torque (not yet available).

## Figure briefs

<!-- block: D05-FIG1 | kind: figure-brief | used in: D05-intro, D05-C1, D05-C2 -->

**Draw.** A horizontal angle axis from 0° to 720°, split into four equal parts marked suction, compression, expansion, exhaust. Above it, four small slider-crank drawings at 0°, 180°, 360° and 540°, each with the crank turning counter-clockwise. In each part, an arrow for the piston's movement and an arrow for the gas force on the piston.
**Label.** The four stroke names, "720° = one cycle, two turns", "toward the shaft" and "away from the shaft".
**Text alternative.** Four strokes of 180° each along 720°. In suction and expansion the piston moves toward the shaft; in compression and exhaust it moves away. Only in expansion does the gas push in the direction the piston moves, so only expansion drives the crank.

<!-- block: D05-FIG2 | kind: figure-brief | used in: D05-C3 -->

**Draw.** Torque against crank angle over 720°: four triangles, one in each stroke, three below zero and a tall one above zero from 360° to 540°. A faint second line for the same works as steady loads through a real crank. Stroke names under the axis.
**Label.** Each peak in N·m (−19.10, −140.1, +668.5, −31.83), "triangle shape (idealised)" and "crank shape, 546.1 N·m at 435.1°".
**Text alternative.** A curve with three small dips and one tall pulse, for the triangles and for a crank of 40 mm with a rod of 140 mm. The triangle peaks are −19.10 N·m in suction, −140.1 N·m in compression, +668.5 N·m in expansion and −31.83 N·m in exhaust. The real-crank curve peaks lower, at 546.1 N·m, earlier in the expansion stroke.

<!-- block: D05-FIG3 | kind: figure-brief | used in: D05-C4, D05-C5 -->

**Draw.** Four signed bars for the stroke works with a fifth bar for the net work, beside the torque curve with a dashed mean line. A small counter showing turns and cycles side by side.
**Label.** The works −30, −220, +1050, −50 J and net +750 J; "mean 59.68 N·m"; "1500 turns a minute = 750 cycles a minute".
**Text alternative.** One tall positive bar and three short negative bars add up to 750 J. The mean torque line lies close to zero compared with the peak. Every two turns make one cycle.

<!-- block: D05-FIG4 | kind: figure-brief | used in: D05-C6, D05-A003 -->

**Draw.** The stored-energy curve below the torque plot, on the same 720° axis, with the zero line marked. Two markers for the lowest and highest points and a bracket between their heights.
**Label.** "lowest −629.2 J at 368.0°", "highest +241.7 J at 532.0°", "ΔE = 870.9 J".
**Text alternative.** The stored energy falls during suction, compression and the first few degrees of expansion, rises steeply through most of expansion, then falls again. The gap between its lowest and highest values is 870.9 J.

<!-- block: D05-FIG5 | kind: figure-brief | used in: D05-C7 -->

**Draw.** The torque curve for a motored cycle, with a smaller expansion triangle and the mean line below zero. Beside it an electric motor turning the engine shaft, with an arrow of power flowing into the engine.
**Label.** "net work −20 J per cycle", "mean −1.592 N·m", "power −250 W: supplied from outside".
**Text alternative.** The working triangle is small, the mean line is below zero, and a motor must supply 250 W to keep the engine turning.
