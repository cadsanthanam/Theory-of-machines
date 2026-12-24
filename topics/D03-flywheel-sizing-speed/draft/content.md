# D03 — Flywheel sizing and speed: lesson manuscript

Draft revision 0.3 for SSOT revision 0.3, 24 December 2026. Status: draft, written on the owner's instruction of 24 December 2026; no faculty review, no source check. Markers in HTML comments and lines starting with "Meta:" are not learner text.

<!-- block D03-overview kind=overview -->
## Overview
Meta: SSOT 1.3 and 3.1; [Memory] statements: the refresher and the one idea; figure D03-FIG1

**Question.** The machine must stay within 2 % of 300 rev/min. How heavy must the flywheel be, and what happens if it is lighter?

The engine of the last topic now drives a machine that needs a steady speed. Think of a generator: if its speed wanders, its voltage wanders too.

The engine's torque swings inside each turn. So the shaft speeds up and slows down. A flywheel is a heavy wheel on the shaft. It cannot remove the swing of energy, but it can make the change of speed small. The engineer must choose how heavy it is.

Here is the one idea of this topic. A flywheel does not add power. It lends energy when the engine is weak and takes it back when the engine is strong. A heavier flywheel lends the same energy for a smaller change of speed.

Three things to remember before you begin. A turning flywheel holds the energy ½ I ω², where I is its moment of inertia and ω is its speed in rad/s. To turn rev/min into rad/s, multiply by 2π/60: 300 rev/min is 31.415927 rad/s. And the last topic gave you the fluctuation of energy: the most stored energy less the least, in one cycle.

By the end you can:
- find the flywheel that keeps the speed within a stated change, and do it the other way round;
- find the highest and lowest speeds, and say where in the turn each happens;
- tell an exact speed from a straight-line estimate, and the middle speed from the average over time;
- see when a flywheel is too light, and where the machine stops.

**Your guess.** You fit a flywheel twice as heavy. What happens to the swing of energy? (a) It halves. (b) It stays the same. (c) It doubles. — **Note.** Write your guess down. The first experiment will show you why the answer is (b).

**Figure D03-FIG1: Energy above, speed below.** Draw: two plots, one above the other, sharing one crank-angle axis from 0° to 360°. Upper: the stored energy of the engine, with a marker at its highest and lowest points. Lower: the shaft speed, with a band from the lowest to the highest speed. Carry a dotted line from each upper marker down to the lower plot. Before the first guess, the lower plot is hidden. **Text alternative:** The speed curve rises and falls with the energy curve, so its highest and lowest points lie directly under those of the energy.

**Before you start.**
- Turning moment and energy: how to get the stored energy and its swing from a torque curve.
- Kinetic energy of a turning body: ½ I ω², with ω in rad/s.
- The moment of inertia I, in kg·m², as a given number.
<!-- /block -->

<!-- block D03-scope kind=scope -->
## Scope
Meta: SSOT 1.2 Excluded, 2.1

This topic takes the swing of energy from a torque curve and finds what a flywheel does with it. The shaft is stiff and turns one way, counter-clockwise. All the turning inertia is one constant number I. The torque curve does not change with the small change of speed inside a cycle, and there is no friction beyond what the load already includes. Left out: drawing the torque curve (the topic before), the four strokes of an engine, adding several cylinders, a punching press, a governor, and the strength of the flywheel itself beyond one simple rim check. Draft content; faculty review pending.
<!-- /block -->

<!-- block D03-symbols kind=symbols -->
## Symbols
Meta: SSOT 2.1 Quantities and 2.5

| Symbol | Meaning | Unit |
|---|---|---|
| θ | Crank angle, counter-clockwise from the start of the cycle | degree for reading, rad in work |
| I | Moment of inertia of the flywheel and all turning parts | kg·m² |
| ω | Speed of the shaft | rad/s |
| ω_max, ω_min | Highest and lowest speeds in a cycle | rad/s |
| ω_mid | Middle speed: half of ω_max + ω_min | rad/s |
| C_s | Coefficient of fluctuation of speed: (ω_max − ω_min)/ω_mid | none |
| E | Stored energy: energy taken in by the turning parts since θ = 0 | J |
| ΔE | Fluctuation of energy: highest E less lowest E | J |
| W | Work done in one cycle | J |
| C_E | Coefficient of fluctuation of energy: ΔE/W | none |
| ω_ref | Speed known at one chosen angle θ_ref | rad/s |
| t_c | Time for one cycle | s |
| R, m, A | Mean radius, mass and cross-section of a rim | m, kg, m² |
| v, σ, ρ | Rim speed, hoop stress, density | m/s, Pa, kg/m³ |
<!-- /block -->

<!-- block D03-C1 kind=concept -->
### C1. A flywheel stores energy
Meta: SSOT 3.2 C1; [Memory] statements: kinetic energy of a flywheel (2.4.1); figure D03-FIG1

**In one line.** A flywheel holds energy ½ I ω²; it takes in the spare energy and gives it back.

Work from the engine that the machine does not use goes into the spinning parts. They speed up. When the engine falls short, they give the energy back and slow down.

The flywheel makes no energy of its own. Over a whole cycle it ends at the same speed it began with, so it gives back exactly what it took in. It only moves energy from one part of the cycle to another.

**Equations.**
- kinetic energy = ½ I ω²
- ½ I ω(θ)² − ½ I ω(θ_ref)² = E(θ) − E(θ_ref)

**Example.** A flywheel of 21.506 kg·m² turning at 31.415927 rad/s holds 10612.777 J.

**Quick check.** How much energy does a flywheel of 2 kg·m² hold at 10 rad/s? Options: (a) 20 J. (b) 100 J. (c) 200 J. Answer: (b). Replies: (a) Not quite. That is I times ω, not ½ I ω². (b) Right. ½ × 2 × 10 × 10 = 100 J. (c) Not quite. The half is missing.

**Figure D03-FIG1.** As in the Overview: the energy of the turning parts above, the speed below. Label the lower plot "speed rises when energy rises". **Text alternative:** Whenever the upper curve climbs, the lower curve climbs too.
<!-- /block -->

<!-- block D03-C2 kind=concept -->
### C2. The swing of energy fixes the change of speed
Meta: SSOT 3.2 C2; [Memory] statements: the midpoint identity (2.4.3), the definition of C_s; figure D03-FIG2

**In one line.** The swing of energy equals the change of the flywheel's energy between the fastest and slowest points: ΔE = I ω_mid² C_s.

The energy held goes from ½ I ω_min² at the slowest point to ½ I ω_max² at the fastest. The difference is exactly the fluctuation of energy ΔE.

We measure the change of speed by C_s, the coefficient of fluctuation of speed. It is the whole spread, highest less lowest, divided by the middle speed. With the middle speed, ω_mid, a short and exact formula follows.

**Equations.**
- ΔE = ½ I (ω_max² − ω_min²) = I ω_mid² C_s
- C_s = (ω_max − ω_min) / ω_mid
- ω_max = ω_mid (1 + C_s/2), ω_min = ω_mid (1 − C_s/2)

**Example.** A flywheel of 2 kg·m² runs between 9 and 11 rad/s. The swing of energy is 40 J. The middle speed is 10 rad/s and C_s = 0.2.

**Quick check.** A flywheel of 2 kg·m² runs between 29 and 31 rad/s. What are ΔE and C_s? Options: (a) 120 J and 0.066667. (b) 4 J and 0.066667. (c) 120 J and 2. Answer: (a). Replies: (a) Right. ½ × 2 × (31² − 29²) = 120 J, and 2/30 = 0.066667. (b) Not quite. Square the speeds before you take the difference. (c) Not quite. C_s is the spread divided by the middle speed, not the spread itself.

**Figure D03-FIG2: The speed band.** Draw: speed against crank angle, one wave per half turn. Mark a top line "ω_max", a bottom line "ω_min" and a dashed middle line "ω_mid". Show the whole spread with an arrow labelled "C_s × ω_mid". **Text alternative:** The curve stays between a top and a bottom line, with a middle line halfway between them.
<!-- /block -->

<!-- block D03-C3 kind=concept -->
### C3. Sizing the flywheel
Meta: SSOT 3.2 C3; [Memory] statements: "in total" against "above and below" (2.4.5)

**In one line.** I = ΔE / (ω_mid² C_s), where C_s is the whole spread, not the half spread.

Turn the formula of the last idea round. You know ΔE from the torque curve, the middle speed from the machine, and how much change of speed you can allow.

Read the words with care. "Within 2 % in total" means C_s = 0.02: the whole band from slowest to fastest is 2 % of the middle speed. "Within 2 % above and below" means C_s = 0.04, and needs only half the flywheel.

A heavier flywheel does not change ΔE. ΔE belongs to the torque curve and the load. A heavier flywheel only changes speed less.

**Equations.**
- I = ΔE / (ω_mid² C_s)
- I = C_E W / (ω_mid² C_s), when you know the coefficient of fluctuation of energy C_E and the work per cycle W

**Example.** ΔE = 424.511 J and ω_mid = 31.415927 rad/s. For 2 % in total, I = 21.506 kg·m². Read as 2 % above and below, the same numbers give 10.753 kg·m².

**Quick check.** A machine must stay within 1 % above and below 300 rev/min. What is C_s? Options: (a) 0.01. (b) 0.02. (c) 0.005. Answer: (b). Replies: (a) Not quite. That is only one side of the band. (b) Right. 1 % up and 1 % down make a spread of 2 %. (c) Not quite. The spread is twice 1 %, not half of it.

**Figure D03-FIG2.** As in C2, with a second, narrower band for a heavier flywheel. **Text alternative:** The heavier flywheel keeps the speed in a narrower band about the same middle speed.
<!-- /block -->

<!-- block D03-C4 kind=concept -->
### C4. Where the shaft is fastest and slowest
Meta: SSOT 3.2 C4; [Memory] statements: speed follows stored energy (2.4.2); figure D03-FIG1

**In one line.** The shaft is fastest where the stored energy is highest, and slowest where it is lowest.

The speed goes up exactly when the stored energy goes up. So look at the energy curve, not at the torque curve.

The torque being greatest only means the energy is rising fastest. The energy goes on rising until the torque falls back to the load. That later point is where the shaft is fastest.

**Equations.**
- ω(θ) = √(ω_ref² + 2 [E(θ) − E(θ_ref)] / I)

**Example.** The curve T = 1000 + 400 sin 2θ − 150 cos 4θ N·m drives a steady load of 1000 N·m. The torque is greatest, 1550 N·m, at 45°, where the stored energy is 200 J. The shaft is fastest later, at 81.116° and again at 261.116°. It is slowest at 8.884° and again at 188.884°.

**Quick check.** A torque curve falls back to the load at 90°, after being above it. Where is the shaft fastest? Options: (a) Where the torque is greatest. (b) At 90°. (c) Where the torque is smallest. Answer: (b). Replies: (a) Not quite. Energy is still coming in after the greatest torque. (b) Right. Energy stops rising where the torque comes down to the load. (c) Not quite. There the energy is falling fast, but has not yet reached its lowest.

**Figure D03-FIG1 with markers.** Markers carried down from the highest and lowest energy to the speed curve, labelled "fastest" and "slowest". **Text alternative:** Each marker of fastest and slowest speed sits below the matching point of the energy curve.
<!-- /block -->

<!-- block D03-C5 kind=concept -->
### C5. The estimate, and two kinds of average
Meta: SSOT 3.2 C5; [Memory] statements: the linearised curve (2.4.6), time-average speed (2.4.10), the size of the idealisation (2.4.11); figure D03-FIG3

**In one line.** A straight-line estimate of the speed is good for a small change of speed, and poor for a large one.

The exact speed needs a square root. For a small change of speed there is a shortcut: the speed change is the energy change divided by I ω. It is only an estimate, and it grows worse as C_s grows.

There are two kinds of average too. The middle speed ω_mid is halfway between the highest and lowest. The time-average speed is one cycle's angle divided by one cycle's time. The shaft spends longer at low speed, so the two differ. For one curve the time average lies below the middle speed, for another it lies above.

The usual method also has a small fault. It puts all the inertia in the flywheel, but a real piston speeds up and slows down too. For a small engine with a light flywheel of 0.05 kg·m² at 100 rad/s, C_s comes out 0.056305. Counting the piston's own energy gives 0.055693, about 1.1 % less.

**Equations.**
- ω ≈ ω_ref + [E(θ) − E(θ_ref)] / (I ω_ref)
- t_c = ∫ dθ / ω, time-average speed = cycle angle / t_c

**Example.** With the sized flywheel (C_s = 0.02) the estimate is never more than 0.0050 % of the middle speed away, and the time average is 0.0019 % below the middle speed. With one twenty times lighter (C_s = 0.4) the estimate is out by up to 2.0000 %, and the time average is 0.7723 % below. For the torque T − T_L = −400 sin θ + 200 sin 2θ N·m with C_s = 0.4 the time average is 3.6814 % above.

**Quick check.** When is the straight-line estimate good? Options: (a) When the flywheel is light. (b) When C_s is small. (c) Always. Answer: (b). Replies: (a) Not quite. A light flywheel changes speed a lot, and the estimate is then poor. (b) Right. A small change of speed makes the shortcut close to the exact value. (c) Not quite. With C_s = 0.4 it is already out by 2 %.

**Figure D03-FIG3: Exact and estimate.** Draw: two speed curves on one axis, the exact one solid and the estimate dashed, labelled "estimate". Add a small plot of the gap between them, magnified. **Text alternative:** The two curves touch at the highest and lowest points and part a little between them.
<!-- /block -->

<!-- block D03-C6 kind=concept -->
### C6. A flywheel that is too light
Meta: SSOT 3.2 C6; [Memory] statements: the stall condition (2.4.8), the smallest flywheel that can run (2.4.4); figure D03-FIG4

**In one line.** A flywheel that holds too little energy runs out before the cycle gives any back, and the machine stops.

There are two ways to say what speed you want. Each has its own test.

If you state the middle speed, a running machine needs the lowest speed above zero. That means C_s below 2. The flywheel must be more than ΔE / (2 ω_mid²).

If you know the speed at one moment, the flywheel holds ½ I ω_ref² at that moment. Going forward, the stored energy can fall by E(θ_ref) − E_min. If the flywheel holds less than that, the speed reaches zero part way round. That is a stall.

**Equations.**
- middle speed stated: I > ΔE / (2 ω_mid²)
- speed known at θ_ref: I > 2 [E(θ_ref) − E_min] / ω_ref²

**Example.** The preset swing is 424.511 J. At a middle speed of 300 rev/min the flywheel must be more than 0.215060 kg·m². At 60 rev/min, a flywheel of 4.838846 kg·m² cannot run: between the two ends of its band its energy could change by at most 382.060 J. From 60 rev/min at the fastest point, a flywheel of 17.205 kg·m² stops at 162.247°.

**Quick check.** A flywheel holds 400 J at the fastest point. The cycle takes out 424.511 J before giving any back. What happens? Options: (a) It completes the cycle slowly. (b) It stops part way. (c) It runs, but only backwards. Answer: (b). Replies: (a) Not quite. It cannot give more energy than it has. (b) Right. The speed reaches zero where the flywheel's energy runs out. (c) Not quite. The shaft stops; this model does not follow it backwards.

**Figure D03-FIG4: The stall.** Draw: the speed curve starting at the fastest point and falling to zero, with a marker "stops here". No band is drawn. **Text alternative:** The speed curve falls and ends on the zero line before the turn is complete.
<!-- /block -->

<!-- block D03-C7 kind=concept -->
### C7. A rim-type flywheel (extra)
Meta: SSOT 3.2 C7, optional (FD-8); [Memory] statements: the thin-rim relations (2.4.12); figure D03-FIG5

**In one line.** Put the mass far out: the same inertia needs less mass, but the rim is stressed by its own speed.

Most of a real flywheel's inertia is in its outer rim. Take all of it in a thin rim of mean radius R. Then the inertia is I = m R².

The rim is pulled outward as it spins. The stress in the ring, called hoop stress, grows with the square of the rim speed. It limits how fast and how big the flywheel may be.

**Equations.**
- m = I / R²
- A = m / (ρ 2π R)
- v = R ω
- σ = ρ v²

**Example.** For 21.506 kg·m² at R = 0.45 m in cast iron (7200 kg/m³): the mass is 106.202 kg, the section 5216.86 mm², the rim speed 14.279 m/s and the hoop stress 1.4679 MPa.

**Quick check.** The same inertia is put at twice the radius. What mass does it need? Options: (a) Half. (b) A quarter. (c) The same. Answer: (b). Replies: (a) Not quite. The radius enters squared. (b) Right. At 0.9 m the mass is 26.551 kg instead of 106.202 kg. (c) Not quite. Mass far from the axis counts for more.

**Figure D03-FIG5: A rim.** Draw: a wheel seen from the side and a section of its rim, marked with mean radius R, thickness and width. **Text alternative:** A ring on spokes, with a rectangle showing its cross-section.
<!-- /block -->

<!-- block D03-A001 kind=activity -->
### A001. Size the flywheel
Meta: Guided; preset: the harmonic torque T = 1000 + 400 sin 2θ − 150 cos 4θ N·m with a steady load equal to the mean, middle speed 300 rev/min, I = 20 kg·m², allowed change 2 %; handles: inertia steps 2, 5, 10, 20, 40 kg·m², then the allowed change; SSOT 3.3

**Start.** The machine is paused. The flywheel is 20 kg·m² at a middle speed of 300 rev/min. Read the four numbers: the swing of energy is 424.511 J, C_s is 0.021506, and the speed runs from 296.7741 to 303.2259 rev/min.

**Predict (not marked).** If the flywheel is made twice as heavy, what happens to the swing of energy? To the change of speed?

**Do.** Set the flywheel to 2, then 5, 10, 20 and 40 kg·m². Then set the allowed change to 2 % in total.

**Look for.** The swing of energy, and C_s, at each step.

**What you should see.** The swing of energy stays 424.511 J. C_s falls: 0.215060, 0.086024, 0.043012, 0.021506 and 0.010753. For 2 % in total you need 21.506 kg·m², which keeps the speed between 297.000 and 303.000 rev/min.

**Why.** The swing belongs to the engine and the load. A heavier flywheel takes in the same energy with a smaller change of speed.

**More.** If "2 %" meant 2 % above and below, the flywheel would be 10.753 kg·m². The 20 kg·m² wheel holds far more energy than it lends: the swing is only 4.3012 % of what it holds at the middle speed.
<!-- /block -->

<!-- block D03-A002 kind=activity -->
### A002. Watch the speed
Meta: Guided; preset: the same torque and load, middle speed 300 rev/min, I = 21.505982 kg·m² (the sized flywheel), with a button for I = 1.075299 kg·m²; handle: the cursor, then the estimate switch; SSOT 3.3

**Start.** The sized flywheel is paused at 300 rev/min. The energy curve is above and the speed curve below.

**Predict (not marked).** Where in the turn is the shaft fastest: where the torque is greatest, or where the stored energy is highest?

**Do.** Move the cursor round the turn and watch the speed. Then show the straight-line estimate. Press the button for the light flywheel.

**Look for.** The angles of the fastest and slowest points, and the gap between the two curves.

**What you should see.** The shaft is fastest at 81.116°, where the stored energy is highest, and slowest at 8.884°. Half a turn later both happen again. With the sized flywheel the estimate is never more than 0.0050 % of the middle speed away. With the light one, twenty times lighter, it is up to 2.0000 % away.

**Why.** The speed follows the stored energy. The estimate drops the square root, which matters only when the speed changes a lot.

**More.** The time-average speed is 0.0019 % below the middle speed with the sized flywheel and 0.7723 % below it with the light one.
<!-- /block -->

<!-- block D03-A003 kind=activity -->
### A003. Too light
Meta: Guided; preset: the same torque and load; speed stated as 90 rev/min at the fastest point (81.116°), I = 12 kg·m²; handle: the inertia; SSOT 3.3

**Start.** Now the speed is known at one moment: 90 rev/min at the fastest point. The flywheel is 12 kg·m².

**Predict (not marked).** How light can the flywheel be before the machine cannot finish a turn?

**Do.** Make the flywheel lighter step by step: 10, then 9, then 8 kg·m².

**Look for.** The lowest speed, and whether the curve reaches zero.

**What you should see.** The turn needs more than 9.558 kg·m² from this speed. With 12 kg·m² the lowest speed is 40.5981 rev/min, and with 10 kg·m² it is 18.9168 rev/min. With 9 kg·m² the machine stops at 175.927°. With 8 kg·m² the flywheel holds 355.306 J, but the turn takes 424.511 J out before giving any back, and the machine stops at 165.485°.

**Why.** From the fastest point the stored energy only falls until it reaches its lowest. A flywheel that holds less than that fall runs out on the way.

**More.** A flywheel with 0.8 times the smallest inertia always stops at 162.247°, whatever the speed, because it then holds 0.8 of the swing.
<!-- /block -->

<!-- block D03-P001 kind=worked -->
### P001. Inertia for an allowed change (worked example)
Meta: objective O1; fixture D03-F1; SSOT 3.4

**Problem.** An engine drives a machine with a fluctuation of energy of 424.511 J. The machine runs at a middle speed of 300 rev/min and the speed must stay within 2 % in total. Find the flywheel inertia and the speed range.

**Given.**
- ΔE = 424.511 J
- ω_mid = 300 rev/min = 31.415927 rad/s
- C_s = 0.02 (2 % in total)

**Find.**
- field `inertia`: Flywheel inertia — **answer 21.506 kg·m²** · digits 3 · tolerance within 0.005 kg·m² + 0.5 % · source d03:L28
- field `lowest`: Lowest speed — **answer 297.000 rev/min** · digits 3 · tolerance within 0.05 rev/min + 0.5 % · source d03:L30
- field `highest`: Highest speed — **answer 303.000 rev/min** · digits 3 · tolerance within 0.05 rev/min + 0.5 % · source d03:L29

**Solution.**
1. The middle speed is 31.415927 rad/s, and its square is 986.960440 rad²/s².
2. The product of that square and C_s = 0.02 is 19.739209 rad²/s².
3. The inertia is I = 424.511 / 19.739209 = 21.506 kg·m².
4. The whole spread of speed is 0.02 × 31.415927 = 0.628319 rad/s, half above, half below.
5. The speed runs from 31.101767 to 31.730086 rad/s.
6. In rev/min that is 297.000 to 303.000.

**Check.** ½ × 21.506 × (31.730086² − 31.101767²) gives back the swing of 424.511 J.
<!-- /block -->

<!-- block D03-P002 kind=practice -->
### P002. A new curve, a tighter machine (practice)
Meta: objective O1; fixture D03-F8; SSOT 3.4

**Problem.** A torque curve made of straight lines gives a fluctuation of energy of 1085.058 J. The machine runs at 240 rev/min and the speed must stay within 3 % in total. Find the inertia and the speed range.

**Given.**
- ΔE = 1085.058 J
- ω_mid = 240 rev/min
- 3 % in total

**Find.**
- field `inertia`: Flywheel inertia — **answer 57.260 kg·m²** · digits 3 · tolerance within 0.005 kg·m² + 0.5 % · source d03:L174
- field `lowest`: Lowest speed — **answer 236.400 rev/min** · digits 3 · tolerance within 0.05 rev/min + 0.5 % · source d03:L175
- field `highest`: Highest speed — **answer 243.600 rev/min** · digits 3 · tolerance within 0.05 rev/min + 0.5 % · source d03:L175

**Hints.** 1. Turn 240 rev/min into rad/s. 2. "3 % in total" is the whole band, so C_s = 0.03. 3. The band is 1.5 % below and 1.5 % above the middle speed.

**Feedback.** - field `inertia`: otherwise: "Use I = ΔE / (ω² C_s), with ω in rad/s and C_s = 0.03."
- slip 0.628 kg·m² (field `inertia`): "The speed went in as rev/min. Turn it into rad/s."
- slip 114.520 kg·m² (field `inertia`): "That uses 1.5 % as the whole spread. The spread is 3 %."
- slip 0.573 kg·m² (field `inertia`): "3 % is 0.03, not 3."
- field `lowest`: otherwise: "The lowest speed is the middle speed less half the spread."
- slip 232.800 rev/min (field `lowest`): "3 % in total is 1.5 % on each side, not 3 %."
- field `highest`: otherwise: "The highest speed is the middle speed plus half the spread."
- slip 247.200 rev/min (field `highest`): "3 % in total is 1.5 % on each side, not 3 %."

**Full solution.**
1. The middle speed is 25.132741 rad/s, and its square is 631.654682 rad²/s².
2. The product of that square and 0.03 is 18.949640 rad²/s².
3. The inertia is 1085.058 / 18.949640 = 57.260 kg·m².
4. Half the spread is 1.5 % of 240 rev/min, so the speed runs from 236.400 to 243.600 rev/min.

**After a right answer.** A bigger swing and a slower shaft both ask for a much heavier flywheel.
<!-- /block -->

<!-- block D03-P003 kind=worked -->
### P003. Speeds from a given flywheel (worked example)
Meta: objective O2; fixture D03-F2b; SSOT 3.4

**Problem.** The engine of the first worked example now has a flywheel of only 1.075299 kg·m² at a middle speed of 300 rev/min. Find C_s, the highest and lowest speeds, and where they happen.

**Given.**
- ΔE = 424.511 J
- I = 1.075299 kg·m²
- ω_mid = 31.415927 rad/s
- Stored energy highest at 81.116° and lowest at 8.884°

**Find.**
- field `coefficient`: C_s — **answer 0.4** · digits 3 · tolerance within 0.0005 + 0.5 % · source d03:L73
- field `highest`: Highest speed — **answer 37.699 rad/s** · digits 3 · tolerance within 0.005 rad/s + 0.5 % · source d03:L74
- field `lowest`: Lowest speed — **answer 25.133 rad/s** · digits 3 · tolerance within 0.005 rad/s + 0.5 % · source d03:L75
- field `angle`: Angle of the highest speed — **answer 81.116 °** · digits 3 · tolerance within 0.05° + 0.5 % · source d03:L74

**Solution.**
1. The coefficient is C_s = ΔE / (I ω_mid²) = 0.4.
2. Half of the spread is ω_mid C_s / 2 = 6.283185 rad/s.
3. The highest speed is 31.415927 + 6.283185 = 37.699112 rad/s.
4. The lowest speed is 31.415927 − 6.283185 = 25.132741 rad/s.
5. The highest speed is at 81.116°, and the lowest at 8.884°.

**Check.** ½ × 1.075299 × (37.699112² − 25.132741²) gives back 424.511 J.
<!-- /block -->

<!-- block D03-P004 kind=practice -->
### P004. A load that changes too (practice)
Meta: objective O2; fixture D03-F9; SSOT 3.4

**Problem.** An engine gives T = 1500 + 450 sin 3θ N·m to a machine that takes 1500 + 180 sin θ N·m. The stored energy is highest at 53.729° and lowest at 126.271°, and ΔE = 496.951 J. The flywheel is 6 kg·m² and the middle speed 400 rev/min. Find C_s and the highest and lowest speeds.

**Given.**
- ΔE = 496.951 J
- I = 6 kg·m²
- ω_mid = 400 rev/min

**Find.**
- field `coefficient`: C_s — **answer 0.047205** · digits 6 · tolerance within 0.0005 + 0.5 % · source d03:L179
- field `highest`: Highest speed — **answer 42.877 rad/s** · digits 3 · tolerance within 0.005 rad/s + 0.5 % · source d03:L180
- field `lowest`: Lowest speed — **answer 40.899 rad/s** · digits 3 · tolerance within 0.005 rad/s + 0.5 % · source d03:L181
- field `where`: Where the shaft is fastest — choice: (a) at 126.271° (b) at 53.729° (c) at 0° ; **correct (b)**

**Hints.** 1. The angles come from the energy curve. 2. Find C_s first, with the speed in rad/s. 3. Put half of the spread on each side of the middle speed.

**Feedback.** - field `coefficient`: otherwise: "Use C_s = ΔE / (I ω²), with ω in rad/s."
- slip 0.000518 (field `coefficient`): "The speed went in as rev/min. Turn it into rad/s."
- field `highest`: otherwise: "Add half of ω C_s to the middle speed."
- slip 43.865 rad/s (field `highest`): "You added the whole spread. Add half of it."
- field `lowest`: otherwise: "Take half of ω C_s from the middle speed."
- slip 39.911 rad/s (field `lowest`): "You took the whole spread. Take half of it."
- field `where`: (a) "That is where the energy, and so the speed, is lowest." (c) "The start of the cycle is not special. Look for the highest energy."

**Full solution.**
1. The middle speed is 41.887902 rad/s, and I ω² is 10527.578 J.
2. The coefficient is 496.951 / 10527.578 = 0.047205.
3. Half of the spread is 0.988652 rad/s.
4. The highest speed is 41.887902 + 0.988652 = 42.876554 rad/s, at 53.729°.
5. The lowest speed is 41.887902 − 0.988652 = 40.899250 rad/s, at 126.271°.

**After a right answer.** A heavy flywheel at a high speed makes the change of speed small.
<!-- /block -->

<!-- block D03-P005 kind=worked -->
### P005. A speed known at one angle (worked example)
Meta: objective O3; fixture D03-F3; SSOT 3.4

**Problem.** The light flywheel of the last worked example, 1.075299 kg·m², turns at 31.415927 rad/s at 0°, where the stored energy is 0. Find the highest speed exactly and by the straight-line estimate, and say how far the estimate is out.

**Given.**
- ω_ref = 31.415927 rad/s at θ_ref = 0°
- I = 1.075299 kg·m²
- Highest stored energy 412.256 J at 81.116°

**Find.**
- field `exact`: Highest speed, exact — **answer 41.878 rad/s** · digits 3 · tolerance within 0.005 rad/s + 0.5 % · source d03:L91
- field `estimate`: Highest speed, estimate — **answer 43.620 rad/s** · digits 3 · tolerance within 0.005 rad/s + 0.5 % · source d03:L92
- field `error`: How far the estimate is above the exact value — **answer 4.1595 %** · digits 4 · tolerance within 0.005 + 0.5 % · source d03:L93

**Solution.**
1. The square of the speed at 0° is 986.960440 rad²/s².
2. Twice the highest energy divided by I adds 766.773701 rad²/s².
3. The exact speed is √1753.734141 = 41.877609 rad/s.
4. The straight-line term is 412.256 / (1.075299 × 31.415927) = 12.203582 rad/s.
5. The estimate is 31.415927 + 12.203582 = 43.619509 rad/s.
6. The estimate is 4.1595 % above the exact value.

**Check.** The speed at the highest point is above the speed at 0°, because energy has been taken in.
<!-- /block -->

<!-- block D03-P006 kind=practice -->
### P006. Exact and estimate, a new curve (practice)
Meta: objective O3; fixture D03-F10; SSOT 3.4

**Problem.** An engine gives T = 600 + 250 sin θ − 100 cos 2θ N·m against a steady load equal to its mean. It turns at 200 rev/min at 0°, with a flywheel of 3 kg·m². The highest stored energy is 517.172 J. Find the highest speed exactly and by the estimate, and the error of the estimate.

**Given.**
- ω_ref = 200 rev/min at 0°, where E = 0
- I = 3 kg·m²
- E_max = 517.172 J

**Find.**
- field `exact`: Highest speed, exact — **answer 27.990 rad/s** · digits 3 · tolerance within 0.005 rad/s + 0.5 % · source d03:L185
- field `estimate`: Highest speed, estimate — **answer 29.175 rad/s** · digits 3 · tolerance within 0.005 rad/s + 0.5 % · source d03:L186
- field `error`: How far the estimate is above the exact value — **answer 4.2343 %** · digits 4 · tolerance within 0.005 + 0.5 % · source d03:L187

**Hints.** 1. E is 0 at 0°, so the reference energy is 0. 2. Square the speed, add 2E/I, then take the square root. 3. For the estimate add E/(I ω_ref) to ω_ref.

**Feedback.** - field `exact`: otherwise: "ω = √(ω_ref² + 2 E / I), in rad/s."
- slip 783.430 rad/s (field `exact`): "You stopped before the square root."
- slip 24.719 rad/s (field `exact`): "The 2 is missing: it is 2 E / I."
- slip 29.175 rad/s (field `exact`): "That is the straight-line estimate, not the exact speed."
- field `estimate`: otherwise: "Add E/(I ω_ref) to the speed at 0°."
- field `error`: otherwise: "Take the estimate less the exact value, and divide by the exact value."
- slip 4.0623 % (field `error`): "You divided by the estimate. Divide by the exact value."

**Full solution.**
1. The speed at 0° is 20.943951 rad/s, and its square is 438.649084 rad²/s².
2. Twice the highest energy divided by I adds 344.781379 rad²/s².
3. The exact speed is √783.430464 = 27.989828 rad/s.
4. The straight-line term is 8.231049 rad/s, so the estimate is 29.175000 rad/s.
5. The estimate is 4.2343 % above the exact value.

**After a right answer.** The lowest speed hardly differs, because the energy is close to zero there.
<!-- /block -->

<!-- block D03-P007 kind=worked -->
### P007. Time for one turn (worked example)
Meta: objective O3; fixture D03-F2b; SSOT 3.4

**Problem.** For the light flywheel (1.075299 kg·m², middle speed 31.415927 rad/s), find the time for one turn and the time-average speed, and compare it with the middle speed.

**Given.**
- ω_mid = 31.415927 rad/s
- The time for a small angle dθ is dθ/ω; a computer adds these up over the turn

**Find.**
- field `time`: Time for one turn — **answer 0.201557 s** · digits 6 · tolerance within 0.0005 s + 0.5 % · source d03:L78
- field `average`: Time-average speed — **answer 31.173 rad/s** · digits 3 · tolerance within 0.005 rad/s + 0.05 % · source d03:L81
- field `below`: How far below the middle speed — **answer 0.7723 %** · digits 4 · tolerance within 0.005 + 0.5 % · source d03:L83

**Solution.**
1. Adding dθ/ω round one turn gives a time of 0.201557 s.
2. The time-average speed is 6.283185 / 0.201557 = 31.173300 rad/s.
3. It is 0.7723 % below the middle speed of 31.415927 rad/s.
4. With the sized flywheel of 21.506 kg·m² the gap is only 0.0019 %.

**Check.** The average lies between the lowest speed 25.132741 and the highest 37.699112 rad/s.
<!-- /block -->

<!-- block D03-P008 kind=practice -->
### P008. A medium flywheel (practice)
Meta: objective O3; fixture D03-F11; SSOT 3.4

**Problem.** The engine of the first worked example has a flywheel of 2 kg·m² at a middle speed of 300 rev/min. One turn takes 0.200441 s. Find C_s, the speed range, the time-average speed and how far it lies below the middle speed.

**Given.**
- ΔE = 424.511 J
- I = 2 kg·m²
- ω_mid = 300 rev/min
- Time for one turn: 0.200441 s

**Find.**
- field `coefficient`: C_s — **answer 0.215060** · digits 6 · tolerance within 0.0005 + 0.5 % · source d03:L191
- field `lowest`: Lowest speed — **answer 28.038 rad/s** · digits 3 · tolerance within 0.005 rad/s + 0.5 % · source d03:L192
- field `highest`: Highest speed — **answer 34.794 rad/s** · digits 3 · tolerance within 0.005 rad/s + 0.5 % · source d03:L192
- field `average`: Time-average speed — **answer 31.347 rad/s** · digits 3 · tolerance within 0.005 rad/s + 0.05 % · source d03:L194
- field `below`: How far below the middle speed — **answer 0.2201 %** · digits 4 · tolerance within 0.005 + 0.5 % · source d03:L195

**Hints.** 1. Find C_s and the band first. 2. The time-average speed is the angle of one turn divided by the time. 3. One turn is 6.283185 rad.

**Feedback.** - field `coefficient`: otherwise: "Use C_s = ΔE / (I ω²), with ω in rad/s."
- slip 0.002358 (field `coefficient`): "The speed went in as rev/min. Turn it into rad/s."
- field `lowest`: otherwise: "Take half of ω C_s from the middle speed."
- slip 24.660 rad/s (field `lowest`): "You took the whole spread. Take half of it."
- field `highest`: otherwise: "Add half of ω C_s to the middle speed."
- slip 38.172 rad/s (field `highest`): "You added the whole spread. Add half of it."
- field `average`: otherwise: "Divide 6.283185 rad by the time for one turn."
- slip 31.416 rad/s (field `average`): "That is the middle speed. The time average comes from the time."
- slip 1796.04 rad/s (field `average`): "You divided 360 degrees. Use radians: one turn is 6.283185 rad."
- field `below`: otherwise: "Take the average from the middle speed and divide by the middle speed."

**Full solution.**
1. The coefficient is 424.511 / (2 × 986.960440) = 0.215060.
2. Half of the spread is 3.378152 rad/s.
3. The speed runs from 28.037775 to 34.794078 rad/s.
4. The time-average speed is 6.283185 / 0.200441 = 31.346771 rad/s.
5. It is 0.2201 % below the middle speed.

**After a right answer.** The change of speed here is larger than in the sized case, so the two speeds differ more.
<!-- /block -->

<!-- block D03-P009 kind=worked -->
### P009. Will it finish the turn? (worked example)
Meta: objective O4; fixture D03-F4; SSOT 3.4

**Problem.** The machine of the first worked example turns at 60 rev/min at its fastest point, 81.116°, with a flywheel of 17.205 kg·m². Will it complete the turn? If not, where does it stop?

**Given.**
- ω_ref = 60 rev/min at 81.116°
- I = 17.205 kg·m²
- From 81.116° the stored energy falls by 424.511 J before it rises

**Find.**
- field `completes`: Does it complete the turn? — choice: (a) yes (b) no ; **correct (b)**
- field `held`: Energy the flywheel holds — **answer 339.609 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d03:L105
- field `stall`: Angle where it stops — **answer 162.247 °** · digits 3 · tolerance within 0.05° + 0.5 % · source d03:L106
- field `smallest`: Smallest inertia that completes the turn — **answer 21.506 kg·m²** · digits 3 · tolerance within 0.005 kg·m² + 0.5 % · source d03:L103

**Solution.**
1. The speed at the fastest point is 6.283185 rad/s, and its square is 39.478418 rad²/s².
2. The flywheel holds ½ × 17.205 × 39.478418 = 339.609 J.
3. The turn takes 424.511 J out from this point before giving any back.
4. The flywheel holds less, so the machine cannot finish the turn.
5. It stops where 339.609 J has been taken out, at 162.247°.
6. The smallest inertia that finishes is 849.022 / 39.478418 = 21.506 kg·m².

**Check.** This smallest inertia equals the flywheel of the first worked example only because of the two speeds chosen. It is not a rule.
<!-- /block -->

<!-- block D03-P010 kind=practice -->
### P010. Where does it stop? (practice)
Meta: objective O4; fixture D03-F12; SSOT 3.4

**Problem.** The engine of the changing-load problem (1500 + 450 sin 3θ against 1500 + 180 sin θ) turns at 100 rev/min at its fastest point, 53.729°, with a flywheel of 6 kg·m². Find where it stops, and the smallest inertia that would complete the turn. The stored energy is E = 150 (1 − cos 3θ) − 180 (1 − cos θ) J.

**Given.**
- ω_ref = 100 rev/min at 53.729°
- I = 6 kg·m²
- E_max = 218.475 J, fluctuation 496.951 J

**Find.**
- field `stall`: Angle where it stops — **answer 97.463 °** · digits 3 · tolerance within 0.05° + 0.5 % · source d03:L201
- field `smallest`: Smallest inertia that completes the turn — **answer 9.063 kg·m²** · digits 3 · tolerance within 0.005 kg·m² + 0.5 % · source d03:L199

**Hints.** 1. Find the energy the flywheel holds, ½ I ω². 2. The speed reaches zero where the stored energy has fallen by that much. 3. Try angles between 90° and 100° in the energy formula.

**Feedback.** - field `stall`: otherwise: "Find where E has fallen from 218.475 J by the energy the flywheel holds."
- slip 126.271 ° (field `stall`): "That is where the energy is lowest. The flywheel runs out before it gets there."
- field `smallest`: otherwise: "The flywheel must hold the whole fall: I = 2 × ΔE / ω²."
- slip 4.532 kg·m² (field `smallest`): "The 2 is missing: ½ I ω² must equal the fall."
- slip 0.099 kg·m² (field `smallest`): "The speed went in as rev/min. Turn it into rad/s."

**Full solution.**
1. The speed is 10.471976 rad/s, so the flywheel holds 328.987 J.
2. The stored energy stops it where E = 218.475 − 328.987 = −110.511 J.
3. At 97° E is −105.692 J and at 100° it is −136.257 J.
4. So the machine stops at 97.463°.
5. The smallest inertia is 2 × 496.951 / 109.662271 = 9.063 kg·m².

**After a right answer.** The stall comes long before the point of lowest energy.
<!-- /block -->

<!-- block D03-P011 kind=worked -->
### P011. A cast-iron rim (worked example, extra)
Meta: optional (FD-8), no objective; fixture D03-F6; SSOT 3.4

**Problem.** Put the 21.506 kg·m² of the first worked example in a cast-iron rim of density 7200 kg/m³, mean radius 0.45 m, its width twice its thickness. Find the mass, the section, the rim speed and the hoop stress at the highest speed, 31.730086 rad/s.

**Given.**
- I = 21.506 kg·m²
- R = 0.45 m, ρ = 7200 kg/m³
- Width = 2 × thickness
- ω_max = 31.730086 rad/s

**Find.**
- field `mass`: Rim mass — **answer 106.202 kg** · digits 3 · tolerance within 0.005 kg + 0.5 % · source d03:L130
- field `thickness`: Thickness — **answer 51.07 mm** · digits 2 · tolerance within 0.05 mm + 0.5 % · source d03:L132
- field `width`: Width — **answer 102.15 mm** · digits 2 · tolerance within 0.05 mm + 0.5 % · source d03:L132
- field `rimspeed`: Rim speed — **answer 14.279 m/s** · digits 3 · tolerance within 0.005 m/s + 0.5 % · source d03:L133
- field `stress`: Hoop stress — **answer 1.4679 MPa** · digits 4 · tolerance within 0.005 MPa + 0.5 % · source d03:L134

**Solution.**
1. The mass is I / R² = 106.202 kg.
2. The rim is a ring of length 2.827433 m.
3. The section is mass divided by density and length, 5216.86 mm².
4. With width twice thickness, the thickness is 51.07 mm and the width 102.15 mm.
5. The rim speed is 0.45 × 31.730086 = 14.279 m/s.
6. The hoop stress is 7200 × 14.279² = 1.4679 MPa.

**Check.** A limit of 6 MPa would allow a rim speed of 28.868 m/s, so this rim is well inside it.
<!-- /block -->

<!-- block D03-P012 kind=practice -->
### P012. A steel rim (practice, extra)
Meta: optional (FD-8), no objective; fixture D03-F13; SSOT 3.4

**Problem.** A flywheel of 10 kg·m² is a steel rim of density 7850 kg/m³ and mean radius 0.3 m, its width twice its thickness, turning at 500 rev/min. Find the mass, the thickness, the width, the rim speed and the hoop stress.

**Given.**
- I = 10 kg·m², R = 0.3 m, ρ = 7850 kg/m³
- Width = 2 × thickness
- N = 500 rev/min

**Find.**
- field `mass`: Rim mass — **answer 111.111 kg** · digits 3 · tolerance within 0.005 kg + 0.5 % · source d03:L204
- field `thickness`: Thickness — **answer 61.27 mm** · digits 2 · tolerance within 0.05 mm + 0.5 % · source d03:L206
- field `width`: Width — **answer 122.55 mm** · digits 2 · tolerance within 0.05 mm + 0.5 % · source d03:L206
- field `rimspeed`: Rim speed — **answer 15.708 m/s** · digits 3 · tolerance within 0.005 m/s + 0.5 % · source d03:L207
- field `stress`: Hoop stress — **answer 1.9369 MPa** · digits 4 · tolerance within 0.005 MPa + 0.5 % · source d03:L208

**Hints.** 1. The mass is I / R². 2. The section is the mass divided by ρ × 2πR. 3. The rim speed is R ω, with ω in rad/s.

**Feedback.** - field `mass`: otherwise: "Use m = I / R²."
- slip 33.333 kg (field `mass`): "You divided by R once. Divide by R²."
- field `thickness`: otherwise: "The section is thickness × width, and the width is twice the thickness."
- field `width`: otherwise: "The width is twice the thickness."
- field `rimspeed`: otherwise: "Use v = R ω, with ω in rad/s."
- slip 150 m/s (field `rimspeed`): "The speed went in as rev/min. Turn it into rad/s."
- field `stress`: otherwise: "Use σ = ρ v², then turn Pa into MPa."
- slip 176.625 MPa (field `stress`): "The rim speed used rev/min. Use rad/s."

**Full solution.**
1. The mass is 10 / 0.3² = 111.111 kg.
2. The rim length is 1.884956 m, so the section is 7509.08 mm².
3. The thickness is 61.27 mm and the width 122.55 mm.
4. The speed is 52.359878 rad/s, so the rim speed is 15.708 m/s.
5. The hoop stress is 7850 × 15.708² = 1.9369 MPa.

**After a right answer.** The stress depends on the rim speed and the material, not on how thick the rim is.
<!-- /block -->

<!-- block D03-P101 kind=item lo=O1 -->
### P101. Coefficient from a flywheel
Meta: objective O1; fixture D03-F14; SSOT 3.5

**Problem.** A fluctuation of energy of 496.951 J, a flywheel of 8 kg·m² and a middle speed of 450 rev/min. Find the coefficient of fluctuation of speed.

**Given.**
- ΔE = 496.951 J
- I = 8 kg·m²
- ω_mid = 450 rev/min

**Find.**
- field `coefficient`: C_s — **answer 0.027973** · digits 6 · tolerance within 0.0005 + 0.5 % · source d03:L211

**Hints.** 1. Turn the speed into rad/s. 2. Rearrange ΔE = I ω² C_s. 3. Divide the swing by I times the square of the speed.

**Feedback.** - field `coefficient`: otherwise: "C_s = ΔE / (I ω²), with ω in rad/s."
- slip 0.000307 (field `coefficient`): "The speed must be in rad/s, not rev/min."

**Full solution.**
1. The speed is 47.123890 rad/s.
2. I ω² = 8 × 2220.660990 = 17765.288 J.
3. C_s = 496.951 / 17765.288 = 0.027973.

**After a right answer.** The spread here is under 3 % of the middle speed.
<!-- /block -->

<!-- block D03-P102 kind=item lo=O1 -->
### P102. In total, or above and below?
Meta: objective O1; fixture D03-F15; SSOT 3.5

**Problem.** A fluctuation of energy of 1085.058 J. The speed must stay within 1.5 % above and below 360 rev/min. Find the inertia.

**Given.**
- ΔE = 1085.058 J
- 1.5 % above and below
- ω_mid = 360 rev/min

**Find.**
- field `inertia`: Flywheel inertia — **answer 25.449 kg·m²** · digits 3 · tolerance within 0.005 kg·m² + 0.5 % · source d03:L215

**Hints.** 1. Find the whole spread first. 2. Above and below together make C_s. 3. Use I = ΔE / (ω² C_s).

**Feedback.** - field `inertia`: otherwise: "Use C_s as the whole spread and ω in rad/s."
- slip 50.898 kg·m² (field `inertia`): "1.5 % above and below is 3 % in total."

**Full solution.**
1. The whole spread is twice 1.5 %, so C_s = 0.03.
2. The speed is 37.699112 rad/s, and ω² C_s = 42.636691 rad²/s².
3. I = 1085.058 / 42.636691 = 25.449 kg·m².

**After a right answer.** Reading the words as the whole spread doubles the flywheel.
<!-- /block -->

<!-- block D03-P103 kind=item lo=O2 -->
### P103. Highest and lowest speeds
Meta: objective O2; fixture D03-F16; SSOT 3.5

**Problem.** A fluctuation of energy of 534.344 J, a flywheel of 4 kg·m² and a middle speed of 250 rev/min. The stored energy is highest at 161.414° and lowest at 18.586°. Find the highest and lowest speeds, and say where the shaft is fastest.

**Given.**
- ΔE = 534.344 J, I = 4 kg·m²
- ω_mid = 250 rev/min
- Energy highest at 161.414°, lowest at 18.586°

**Find.**
- field `highest`: Highest speed — **answer 28.731 rad/s** · digits 3 · tolerance within 0.005 rad/s + 0.5 % · source d03:L220
- field `lowest`: Lowest speed — **answer 23.629 rad/s** · digits 3 · tolerance within 0.005 rad/s + 0.5 % · source d03:L221
- field `where`: Where the shaft is fastest — choice: (a) at 18.586° (b) at 161.414° ; **correct (b)**

**Hints.** 1. Find C_s first. 2. Put half of the spread on each side. 3. The fastest point is where the stored energy is highest.

**Feedback.** - field `highest`: otherwise: "Add half of ω C_s to the middle speed."
- slip 23.629 rad/s (field `highest`): "The two speeds are swapped."
- slip 31.283 rad/s (field `highest`): "You added the whole spread. Add half of it."
- field `lowest`: otherwise: "Take half of ω C_s from the middle speed."
- slip 28.731 rad/s (field `lowest`): "The two speeds are swapped."
- slip 21.077 rad/s (field `lowest`): "You took the whole spread. Take half of it."
- field `where`: (a) "The energy is lowest there, so the shaft is slowest."

**Full solution.**
1. The speed is 26.179939 rad/s, and I ω² = 2741.556778 J.
2. Half of the spread is 2.551305 rad/s.
3. The highest speed is 28.731244 rad/s, at 161.414°.
4. The lowest speed is 23.628633 rad/s, at 18.586°.

**After a right answer.** The angles come from the energy curve alone; the flywheel does not move them.
<!-- /block -->

<!-- block D03-P104 kind=item lo=O2 -->
### P104. Mark the fastest point
Meta: objective O2; fixture D03-F17; SSOT 3.5; the learner marks an angle on the energy curve, or types it

**Problem.** The energy curve of T = 800 + 300 sin 2θ + 200 cos θ N·m against a steady load equal to the mean is drawn. Mark where the shaft is fastest.

**Given.**
- The energy curve over one turn

**Find.**
- field `angle`: Angle of the fastest point — **answer 90.000 °** · digits 0 · tolerance within 0.05° + 0.5 % · source d03:L224

**Hints.** 1. Look at the energy curve, not the torque. 2. The speed is highest where the energy is highest. 3. The energy stops rising where the torque comes back down to the load.

**Feedback.** - field `angle`: otherwise: "Find the highest point of the energy curve."
- slip 38.95 ° (field `angle`): "That is where the torque is greatest. There the energy is still rising. Follow it to its highest point."
- slip 199.471 ° (field `angle`): "That is the lowest point, where the shaft is slowest."

**Full solution.**
1. The stored energy is highest, 500.000 J, at 90°.
2. So the shaft is fastest at 90°.
3. It is slowest at 199.471°, where the stored energy is lowest.

**After a right answer.** The greatest torque, at 38.95°, comes well before the fastest point.
<!-- /block -->

<!-- block D03-P105 kind=item lo=O3 -->
### P105. Exact and estimate
Meta: objective O3; fixture D03-F18; SSOT 3.5

**Problem.** For T = 1500 + 450 sin 3θ against 1500 + 180 sin θ N·m, the highest stored energy is 218.475 J. The shaft turns at 30 rad/s at 0°, with a flywheel of 2 kg·m². Find the highest speed exactly and by the estimate, and say how far the estimate is out.

**Given.**
- ω_ref = 30 rad/s at 0°, where E = 0
- I = 2 kg·m²
- E_max = 218.475 J

**Find.**
- field `exact`: Highest speed, exact — **answer 33.444 rad/s** · digits 3 · tolerance within 0.005 rad/s + 0.05 % · source d03:L229
- field `estimate`: Highest speed, estimate — **answer 33.641 rad/s** · digits 3 · tolerance within 0.005 rad/s + 0.05 % · source d03:L230
- field `error`: How far the estimate is above the exact value — **answer 0.5910 %** · digits 4 · tolerance within 0.005 + 0.5 % · source d03:L231

**Hints.** 1. E is 0 at 0°. 2. Square the speed, add 2E/I, then take the root. 3. The estimate adds E/(I ω_ref).

**Feedback.** - field `exact`: otherwise: "ω = √(ω_ref² + 2 E / I)."
- slip 33.641 rad/s (field `exact`): "That is the estimate. Square the speed, add 2E/I, then take the root."
- field `estimate`: otherwise: "Add E/(I ω_ref) to the speed at 0°."
- field `error`: otherwise: "Take the estimate less the exact value and divide by the exact value."

**Full solution.**
1. ω² = 900 + 218.475351 = 1118.475351 rad²/s².
2. The exact speed is 33.443615 rad/s.
3. The straight-line term is 3.641256 rad/s, so the estimate is 33.641256 rad/s.
4. The estimate is 0.5910 % above the exact value.

**After a right answer.** The change of speed here is moderate, and so is the error of the estimate.
<!-- /block -->

<!-- block D03-P106 kind=item lo=O3 -->
### P106. A heavier flywheel
Meta: objective O3; fixture D03-F1; SSOT 3.5

**Problem.** The flywheel is made twice as heavy. The engine and the load stay the same. What happens to the fluctuation of energy, and to the coefficient of fluctuation of speed?

**Given.**
- Same torque curve, same load, same middle speed
- Twice the inertia

**Find.**
- field `choice`: What happens — choice: (a) the energy swing halves and C_s halves (b) the energy swing stays and C_s halves (c) the energy swing stays and C_s stays (d) the energy swing doubles and C_s halves ; **correct (b)**

**Hints.** 1. Ask where the energy swing comes from. 2. Then use ΔE = I ω² C_s. 3. ΔE and ω are unchanged, so look at I and C_s.

**Feedback.** - field `choice`: (a) "The energy swing belongs to the engine and the load, not to the flywheel." (c) "A heavier flywheel changes its speed less for the same energy." (d) "The flywheel does not make or add energy."

**Full solution.**
1. The swing of energy comes from the torque curve and the load, so it stays.
2. Since ΔE = I ω² C_s, twice the inertia gives half of C_s.

**After a right answer.** With the sized flywheel of 21.506 kg·m², C_s is 0.02; with twice that it is 0.01.
<!-- /block -->

<!-- block D03-P107 kind=item lo=O4 -->
### P107. Will this machine complete the cycle?
Meta: objective O4; fixture D03-F19; SSOT 3.5

**Problem.** A torque curve made of straight lines has a fluctuation of energy of 1085.058 J. The machine turns at 120 rev/min at its fastest point, 166.875°, with a flywheel of 10 kg·m². Will it complete the turn? Why?

**Given.**
- ΔE = 1085.058 J
- ω_ref = 120 rev/min at the fastest point
- I = 10 kg·m²

**Find.**
- field `completes`: Will it complete the turn? — choice: (a) yes, it is already turning (b) no, it holds less energy than the turn takes out (c) yes, the flywheel is heavier than the smallest needed ; **correct (b)**
- field `held`: Energy the flywheel holds — **answer 789.568 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d03:L237
- field `smallest`: Smallest inertia that completes the turn — **answer 13.742 kg·m²** · digits 3 · tolerance within 0.005 kg·m² + 0.5 % · source d03:L236

**Hints.** 1. Find the energy the flywheel holds. 2. From the fastest point the energy falls by the whole swing. 3. Compare the two.

**Feedback.** - field `completes`: (a) "Compare the energy it holds with the energy the turn takes out." (c) "Work out the smallest inertia: it is more than 10 kg·m²."
- field `held`: otherwise: "The flywheel holds ½ I ω², with ω in rad/s."
- field `smallest`: otherwise: "The flywheel must hold the whole swing: I = 2 ΔE / ω²."
- slip 6.871 kg·m² (field `smallest`): "The 2 is missing: ½ I ω² must equal the swing."

**Full solution.**
1. The speed is 12.566371 rad/s.
2. The flywheel holds 789.568 J.
3. The turn takes 1085.058 J out from this point, which is more.
4. So the machine stops, at 300.265°.
5. It would need at least 13.742 kg·m².

**After a right answer.** The stop comes near the end of the turn, but it is still a stop.
<!-- /block -->

<!-- block D03-P108 kind=item lo=O4 -->
### P108. The lightest flywheel that can run
Meta: objective O4; fixture D03-F20; SSOT 3.5

**Problem.** The engine of the first worked example runs at a middle speed of 150 rev/min. Any flywheel that can run at all must be heavier than what inertia?

**Given.**
- ΔE = 424.511 J
- ω_mid = 150 rev/min

**Find.**
- field `limit`: Inertia that the flywheel must exceed — **answer 0.860239 kg·m²** · digits 6 · tolerance within 0.005 kg·m² + 0.5 % · source d03:L241

**Hints.** 1. The limit is where the lowest speed reaches zero. 2. That happens when C_s = 2. 3. Put C_s = 2 into I = ΔE / (ω² C_s).

**Feedback.** - field `limit`: otherwise: "Set C_s = 2, with ω in rad/s."
- slip 1.720 kg·m² (field `limit`): "That gives C_s = 1. The limit is C_s = 2, where the lowest speed reaches zero."
- slip 0.430 kg·m² (field `limit`): "That gives C_s = 4, which is past the limit."

**Full solution.**
1. The speed is 15.707963 rad/s, and its square is 246.740110 rad²/s².
2. The limit is 424.511 / (2 × 246.740110) = 0.860239 kg·m².

**After a right answer.** Halving the speed makes the lightest flywheel four times heavier.
<!-- /block -->

<!-- block D03-recap kind=recap -->
## Recap
Meta: SSOT 3.7; [Memory] statements: the take-away, the common mistakes, the governor contrast

**Ideas.**
- The flywheel takes in and gives back the swing of energy of the engine.
- The heavier it is, the smaller the change of speed for the same swing.
- With the middle speed, I = ΔE / (ω² C_s) is exact.
- The shaft is fastest where the stored energy is highest.
- A flywheel too light runs out of energy and the machine stops.
- A flywheel smooths the speed inside one cycle. A governor is for a change of load that lasts.

**Formulas.**

| Quantity | Formula | Condition |
|---|---|---|
| Energy of a flywheel | ½ I ω² | ω in rad/s |
| Swing of energy | ΔE = ½ I (ω_max² − ω_min²) = I ω_mid² C_s | Exact, ω_mid halfway between the extremes |
| Coefficient of fluctuation of speed | C_s = (ω_max − ω_min) / ω_mid | The whole spread |
| Sizing | I = ΔE / (ω_mid² C_s) | 0 < C_s < 2 |
| Speed at any angle | ω = √(ω_ref² + 2 [E − E_ref] / I) | Exact |
| Speed, estimate | ω ≈ ω_ref + [E − E_ref] / (I ω_ref) | Small change of speed only |
| Completes the cycle | I > 2 [E_ref − E_min] / ω_ref² | Speed known at one angle |

**Mistakes.**
- "A heavier flywheel lowers the swing of energy." → The swing belongs to the engine and the load.
- "2 % means 2 % above and below." → "In total" means the whole spread; check the words.
- "The shaft is fastest where the torque is greatest." → It is fastest where the stored energy is highest.
- "The average speed over time is always below the middle speed." → It can be below or above; it depends on the curve.

**Limits.** The shaft is stiff. The inertia is one constant number. The torque curve does not change with the small change of speed, which for one small engine with a light flywheel changes C_s by about 1.1 %. There is no friction beyond the load.

**Recall.**

| Objective | Prompt | Answer |
|---|---|---|
| O1 | Why does a flywheel not add power? | It gives back over a cycle exactly what it takes in; it only moves energy in time. |
| O2 | Where is the shaft fastest? | Where the stored energy is highest, which is where the torque comes back down to the load. |
| O3 | When does the straight-line estimate fail? | When the speed changes a lot, that is, when C_s is large. |
| O4 | What does a machine need in order to finish a turn from a known speed? | The flywheel must hold more energy than the turn takes out before giving any back. |

**Next.** The four-stroke engine, whose flywheel is sized with the same formula over two turns.
<!-- /block -->
