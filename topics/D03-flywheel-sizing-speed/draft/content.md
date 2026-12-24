<!--
Front matter (not learner text)
topic: D03 Flywheel sizing and speed, lesson manuscript
draft revision 0.3 for SSOT revision 0.3, 24 December 2026; audit repair of 0.3 the same day
status: draft, written on the owner's instruction of 24 December 2026; no faculty review, no source check. Draft content; faculty review pending.
not learner text: every HTML comment (block markers, field keys, source lines) and every line starting with "Meta:".
digits: in the comment after a field line, digits is the number of significant figures shown (a port turns it into the app's decimals).
-->

# Flywheel sizing and speed

<!-- block: D03-overview kind: overview -->
## Overview
Meta: SSOT 1.3 and 3.1; [Memory] statements: the refresher and the one idea; figure D03-FIG1

**Question.** The machine must stay within 2 % in total of 300 rev/min. How heavy must the flywheel be, and what happens if it is lighter?

The engine of the last topic now drives a machine that needs a steady speed. Think of a generator: if its speed wanders, its voltage wanders too. The 2 % in this lesson is a teaching figure, not a standard for any machine.

The engine's torque swings inside each turn. So the shaft speeds up and slows down. A flywheel is a heavy wheel on the shaft. It cannot remove the swing of energy, but it can make the change of speed small. The engineer must choose how heavy it is.

Here is the one idea of this topic. A flywheel does not add power. It lends energy when the engine is weak and takes it back when the engine is strong. A heavier flywheel lends the same energy for a smaller change of speed. "Heavier" in this lesson means a larger moment of inertia I, not only more mass.

Three things to remember before you begin. A turning flywheel holds the energy ½ I ω², where I is its moment of inertia and ω is its speed in rad/s. To turn rev/min into rad/s, multiply by 2π/60: 300 rev/min is 31.42 rad/s. And the last topic gave you the fluctuation of energy: the most stored energy less the least, in one cycle. This lesson also calls it the swing of energy.

Time: about 45 minutes.

By the end you can:
- find the flywheel that keeps the speed within a stated change, and do it the other way round;
- find the highest and lowest speeds, and say where in the turn each happens;
- tell an exact speed from a straight-line estimate, and the middle speed from the average over time;
- see when a flywheel is too light, and where the machine stops.

**Your guess.** You fit a flywheel twice as heavy. What happens to the swing of energy? (a) It halves. (b) It stays the same. (c) It doubles. — **Note.** Write your guess down. The first experiment will test it.

**Figure 1: Energy above, speed below.** Draw: two plots, one above the other, sharing one crank-angle axis from 0° to 360°. Upper: the stored energy of the engine, with a marker at its highest and lowest points. Lower: the shaft speed, with a band from the lowest to the highest speed. Carry a dotted line from each upper marker down to the lower plot. Before the first guess, the lower plot is hidden. **Text alternative:** Two plots share one crank-angle axis from 0° to 360°. The stored energy runs from −12.26 J, at 8.884° and again at 188.9°, to 412.3 J, at 81.12° and again at 261.1°. **Text alternative added after the first guess:** The lower plot appears. The speed runs from 296.8 to 303.2 rev/min, and its highest and lowest points lie directly under those of the energy.

**Before you start.**
- Turning moment and energy: how to get the stored energy and its swing from a torque curve.
- Kinetic energy of a turning body: ½ I ω², with ω in rad/s.
- The moment of inertia I, in kg·m², as a given number.
<!-- /block -->

<!-- block: D03-scope kind: scope -->
## Scope
Meta: SSOT 1.2 Excluded, 2.1

This topic takes the swing of energy from a torque curve and finds what a flywheel does with it. The shaft is stiff and turns one way, counter-clockwise. All the turning inertia is one constant number I. The torque curve does not change with the small change of speed inside a cycle, and there is no friction beyond what the load already includes. Left out: drawing the torque curve (the topic before), the four strokes of an engine, adding several cylinders, a punching press, a governor, and the strength of the flywheel itself beyond one simple rim check.
<!-- /block -->

<!-- block: D03-symbols kind: symbols -->
## Symbols
Meta: SSOT 2.1 Quantities and 2.5

| Symbol | Meaning | Unit |
|---|---|---|
| θ | Crank angle, counter-clockwise from the start of the cycle | degree for reading, rad in work |
| θ_ref | The angle at which a speed is known | degree |
| T, T_L | Torque of the engine; torque of the load | N·m |
| I | Moment of inertia of the flywheel and all turning parts | kg·m² |
| ω | Speed of the shaft | rad/s |
| N | Speed in revolutions per minute; ω = 2πN/60 | rev/min |
| ω_max, ω_min | Highest and lowest speeds in a cycle | rad/s |
| ω_mid | Middle speed (textbooks call it the mean speed): half of ω_max + ω_min | rad/s |
| C_s | Coefficient of fluctuation of speed: (ω_max − ω_min)/ω_mid | none |
| E | Stored energy: energy taken in by the turning parts since θ = 0 | J |
| E_max, E_min | Highest and lowest stored energy in a cycle | J |
| E_ref | Stored energy at θ_ref | J |
| ΔE | Fluctuation of energy, or swing of energy: E_max − E_min | J |
| W | Work done in one cycle | J |
| C_E | Coefficient of fluctuation of energy: ΔE/W | none |
| ω_ref | Speed known at θ_ref | rad/s |
| t_c | Time for one cycle | s |
| R, m, A | Mean radius, mass and cross-section of a rim | m, kg, m² |
| v, σ, ρ | Rim speed, hoop stress, density | m/s, Pa, kg/m³ |
<!-- /block -->

<!-- block: D03-C1 kind: concept -->
### 1. A flywheel stores energy
Meta: SSOT 3.2 C1; [Memory] statements: kinetic energy of a flywheel (2.4.1); figure D03-FIG1

**In one line.** A flywheel holds energy ½ I ω²; it takes in the spare energy and gives it back.

Work from the engine that the machine does not use goes into the spinning parts. They speed up. When the engine falls short, they give the energy back and slow down.

The flywheel makes no energy of its own. Over a whole cycle of steady running it ends at the same speed it began with, so it gives back exactly what it took in. It only moves energy from one part of the cycle to another.

**Equations.**
- kinetic energy = ½ I ω²
- ½ I ω(θ)² − ½ I ω(θ_ref)² = E(θ) − E(θ_ref)

**Example.** A flywheel of 21.506 kg·m² turning at 31.416 rad/s holds about 10610 J.

**Quick check.** How much energy does a flywheel of 2 kg·m² hold at 10 rad/s? Options: (a) 20 J. (b) 100 J. (c) 200 J. Answer: (b). Replies: (a) Not quite. That is I times ω, not ½ I ω². (b) Right. ½ × 2 × 10 × 10 = 100 J. (c) Not quite. The half is missing.

**Figure 1, with labels.** The energy of the turning parts above, the speed below. Label the lower plot "speed rises when energy rises". **Text alternative:** From 8.884° to 81.12° the upper curve climbs from −12.26 J to 412.3 J, and the lower curve climbs with it, from 296.8 to 303.2 rev/min.
<!-- /block -->

<!-- block: D03-C2 kind: concept -->
### 2. The swing of energy fixes the change of speed
Meta: SSOT 3.2 C2; [Memory] statements: the midpoint identity (2.4.3), the definition of C_s; figure D03-FIG2

**In one line.** The swing of energy equals the change of the flywheel's energy between the fastest and slowest points: ΔE = I ω_mid² C_s.

The energy held goes from ½ I ω_min² at the slowest point to ½ I ω_max² at the fastest. The difference is exactly the fluctuation of energy ΔE, the swing of energy.

We measure the change of speed by C_s, the coefficient of fluctuation of speed. It is the whole spread, highest less lowest, divided by the middle speed. Textbooks call ω_mid the mean speed. Some books quote 1/C_s instead, the coefficient of steadiness. With the middle speed a short and exact formula follows.

**Equations.**
- ΔE = ½ I (ω_max² − ω_min²) = I ω_mid² C_s
- C_s = (ω_max − ω_min) / ω_mid
- ω_max = ω_mid (1 + C_s/2), ω_min = ω_mid (1 − C_s/2)

**Example.** A flywheel of 2 kg·m² runs between 9 and 11 rad/s. The swing of energy is 40 J. The middle speed is 10 rad/s and C_s = 0.2.

**Quick check.** A flywheel of 2 kg·m² runs between 29 and 31 rad/s. What are ΔE and C_s? Options: (a) 120 J and 0.06667. (b) 4 J and 0.06667. (c) 120 J and 2. Answer: (a). Replies: (a) Right. ½ × 2 × (31² − 29²) = 120 J, and 2/30 = 0.06667. (b) Not quite. Square the speeds before you take the difference. (c) Not quite. C_s is the spread divided by the middle speed, not the spread itself.

**Figure 2: The speed band.** Draw: speed against crank angle for the sized flywheel of the next idea, one wave per half turn. Mark a top line "ω_max", a bottom line "ω_min" and a dashed middle line "ω_mid". Show the whole spread with an arrow labelled "C_s × ω_mid". **Text alternative:** The speed curve stays between a top line ω_max = 303.0 rev/min and a bottom line ω_min = 297.0 rev/min, with a middle line ω_mid = 300.0 rev/min halfway between them. An arrow labelled C_s × ω_mid spans the whole spread of 6.0 rev/min.
<!-- /block -->

<!-- block: D03-C3 kind: concept -->
### 3. Sizing the flywheel
Meta: SSOT 3.2 C3; [Memory] statements: "in total" against "above and below" (2.4.5)

**In one line.** I = ΔE / (ω_mid² C_s), where C_s is the whole spread, not the half spread.

Turn the formula of the last idea round. You know ΔE from the torque curve, the middle speed from the machine, and how much change of speed you can allow.

Read the words with care. "Within 2 % in total" means C_s = 0.02: the whole band from slowest to fastest is 2 % of the middle speed. "Within 2 % above and below" means C_s = 0.04, and needs only half the flywheel.

A heavier flywheel does not change ΔE. ΔE belongs to the torque curve and the load. A heavier flywheel only changes speed less.

**Equations.**
- I = ΔE / (ω_mid² C_s)
- flywheel inertia I (kg·m²) = swing of energy ΔE (J) ÷ [ middle speed ω_mid (rad/s), squared × whole spread C_s (no unit) ]
- I = C_E W / (ω_mid² C_s), when you know the coefficient of fluctuation of energy C_E and the work per cycle W

**Example.** ΔE = 424.51 J and ω_mid = 31.416 rad/s. For 2 % in total, I = 21.51 kg·m². Read as 2 % above and below, the same numbers give 10.75 kg·m².

**The same with C_E.** The curve T = 1000 + 400 sin 2θ − 150 cos 4θ N·m against a steady 1000 N·m load does the work W = 2π × 1000 = 6283.2 J in one turn. So C_E = 424.51 / 6283.2 = 0.067563, and I = 0.067563 × 6283.2 / (31.416² × 0.02) = 21.51 kg·m².

**Quick check.** A machine must stay within 1 % above and below 300 rev/min. What is C_s? Options: (a) 0.01. (b) 0.02. (c) 0.005. Answer: (b). Replies: (a) Not quite. That is only one side of the band. (b) Right. 1 % up and 1 % down make a spread of 2 %. (c) Not quite. The spread is twice 1 %, not half of it.

**Figure 2, with a second band.** As in Figure 2, with a second, narrower band for a flywheel twice as heavy. **Text alternative:** The wider band runs from 297.0 to 303.0 rev/min. The narrower band of the heavier flywheel runs from 298.5 to 301.5 rev/min about the same middle speed of 300.0 rev/min.
<!-- /block -->

<!-- block: D03-C4 kind: concept -->
### 4. Where the shaft is fastest and slowest
Meta: SSOT 3.2 C4; [Memory] statements: speed follows stored energy (2.4.2); figure D03-FIG1

**In one line.** The shaft is fastest where the stored energy is highest, and slowest where it is lowest.

The speed goes up exactly when the stored energy goes up. So look at the energy curve, not at the torque curve.

The torque being greatest only means the energy is rising fastest. The energy goes on rising until the torque falls back to the load. If the torque falls back to the load more than once in a turn, the shaft is fastest at whichever of those points has the highest stored energy.

**Equations.**
- ω(θ) = √(ω_ref² + 2 [E(θ) − E(θ_ref)] / I)

**Example.** The curve T = 1000 + 400 sin 2θ − 150 cos 4θ N·m drives a steady load of 1000 N·m. The torque is greatest, 1550 N·m, at 45°, where the stored energy is 200 J. The shaft is fastest later, at 81.12° and again at 261.1°. It is slowest at 8.884° and again at 188.9°.

**Quick check.** A torque curve falls back to the load only once, at 90°, after being above it. Where is the shaft fastest? Options: (a) Where the torque is greatest. (b) At 90°. (c) Where the torque is smallest. Answer: (b). Replies: (a) Not quite. Energy is still coming in after the greatest torque. (b) Right. Energy stops rising where the torque comes down to the load. (c) Not quite. There the energy is falling fast, but has not yet reached its lowest.

**Figure 1, with markers.** Markers carried down from the highest and lowest energy to the speed curve, labelled "fastest" and "slowest". **Text alternative:** Markers at 81.12° and 261.1° run from the energy peaks of 412.3 J down to the speed curve, labelled "fastest", 303.2 rev/min. Markers at 8.884° and 188.9° run from the energy lows of −12.26 J to "slowest", 296.8 rev/min.
<!-- /block -->

<!-- block: D03-C5 kind: concept -->
### 5. The estimate, and two kinds of average
Meta: SSOT 3.2 C5; [Memory] statements: the linearised curve (2.4.6), time-average speed (2.4.10), the size of the idealisation (2.4.11); figure D03-FIG3

**In one line.** A straight-line estimate of the speed is good for a small change of speed, and poor for a large one.

The exact speed needs a square root. For a small change of speed there is a shortcut: the speed change is the energy change divided by I ω. It is only an estimate, and it grows worse as C_s grows.

The shortcut can be written in two ways. If you know the speed at one angle, start from that angle and divide by I ω_ref. If the middle speed is stated, start from the slowest point and divide by I ω_mid. The second form meets the exact curve at the slowest and fastest points and lies a little below it in between.

There are two kinds of average too. The middle speed ω_mid is halfway between the highest and lowest. The time-average speed is one cycle's angle divided by one cycle's time. The shaft spends longer at low speed, so the two differ. For one curve the time average lies below the middle speed, for another it lies above.

The usual method also has a small fault. It works out the piston's inertia as if the crank turned at a perfectly steady speed. To see how much that matters, take a small single-cylinder engine on a test bench, with its cylinder horizontal; we call it the engine rig. With a light flywheel of 0.05 kg·m² at 100 rad/s, the usual method gives C_s = 0.05631. Letting the piston follow the real, changing speed gives 0.05569, about 1.1 % less.

**Equations.**
- speed known at one angle: ω ≈ ω_ref + [E(θ) − E(θ_ref)] / (I ω_ref)
- middle speed stated: ω ≈ ω_min + [E(θ) − E_min] / (I ω_mid)
- t_c = ∫ dθ / ω, time-average speed = cycle angle / t_c

**Example.** Take the curve T = 1000 + 400 sin 2θ − 150 cos 4θ N·m against a steady 1000 N·m, with the middle speed in the shortcut and the start at the slowest point. With the sized flywheel (C_s = 0.02) the estimate is never more than 0.005 % of the middle speed away, and the time average is 0.0019 % below the middle speed. With a flywheel twenty times lighter (C_s = 0.4) the estimate is out by up to 2.0 % of the middle speed, and the time average is 0.7723 % below. In this form the largest gap is ω_mid C_s² / 8. For the torque T − T_L = −400 sin θ + 200 sin 2θ N·m with C_s = 0.4 the time average is 3.681 % above.

**Quick check.** When is the straight-line estimate good? Options: (a) When the flywheel is light. (b) When C_s is small. (c) Always. Answer: (b). Replies: (a) Not quite. A light flywheel changes speed a lot, and the estimate is then poor. (b) Right. A small change of speed makes the shortcut close to the exact value. (c) Not quite. With C_s = 0.4 even the middle-speed form is out by 2 % at its worst.

**Figure 3: Exact and estimate.** Draw: for C_s = 0.4, two speed curves on one axis, the exact one solid and the middle-speed estimate dashed, labelled "estimate". Add a small plot of the gap between them, magnified. **Text alternative:** With C_s = 0.4 both curves run between 25.13 and 37.70 rad/s. They meet at the slowest and fastest points. Between them the dashed estimate lies below the solid curve, by at most 0.6283 rad/s, which is 2.0 % of the middle speed of 31.42 rad/s.
<!-- /block -->

<!-- block: D03-C6 kind: concept -->
### 6. A flywheel that is too light
Meta: SSOT 3.2 C6; [Memory] statements: the stall condition (2.4.8), the smallest flywheel that can run (2.4.4); figure D03-FIG4

**In one line.** A flywheel that holds too little energy runs out before the cycle gives any back, and the machine stops.

There are two ways to say what speed you want. Each has its own test.

If you state the middle speed, a running machine needs the lowest speed above zero. That means C_s below 2. The flywheel must be more than ΔE / (2 ω_mid²).

If you know the speed at one moment, the flywheel holds ½ I ω_ref² at that moment. Going forward, the stored energy can fall by E(θ_ref) − E_min. If the flywheel holds less than that, the speed reaches zero part way round. That is a stall.

**Equations.**
- middle speed stated: I > ΔE / (2 ω_mid²)
- speed known at θ_ref: I > 2 [E(θ_ref) − E_min] / ω_ref²

**Example.** For the curve T = 1000 + 400 sin 2θ − 150 cos 4θ N·m against a steady 1000 N·m, the swing is 424.5 J. At a middle speed of 300 rev/min the flywheel must be more than 0.2151 kg·m². At 60 rev/min, a flywheel of 4.839 kg·m² cannot run: between the two ends of its band its energy could change by at most 382.1 J. A flywheel of 17.205 kg·m² that turns at 60 rev/min at its fastest point stops at 162.2°.

**Quick check.** A flywheel holds 400 J at the fastest point. The cycle takes out 424.5 J before giving any back. What happens? Options: (a) It completes the cycle slowly. (b) It stops part way. (c) It runs, but only backwards. Answer: (b). Replies: (a) Not quite. It cannot give more energy than it has. (b) Right. The speed reaches zero where the flywheel's energy runs out. (c) Not quite. The shaft stops; this lesson does not follow it backwards.

**Figure 4: The stall.** Draw: the speed curve starting at the fastest point and falling to zero, with a marker "stops here". No band is drawn. **Text alternative:** The speed curve starts at 81.12° at 60 rev/min, falls, and reaches zero at 162.2°, well before the turn is complete.
<!-- /block -->

<!-- block: D03-C7 kind: concept -->
### 7. A rim-type flywheel (extra)
Meta: SSOT 3.2 C7, optional (FD-8); [Memory] statements: the thin-rim relations (2.4.12); figure D03-FIG5

**In one line.** Put the mass far out: the same inertia needs less mass, but the rim is stressed by its own speed.

In a rim-type flywheel most of the inertia is in the outer rim. Here we take all of it in a thin rim of mean radius R. Then the inertia is I = m R².

The rim is pulled outward as it spins. The stress in the ring, called hoop stress, grows with the square of the rim speed. It limits how fast and how big the flywheel may be.

**Equations.**
- m = I / R²
- A = m / (ρ 2π R)
- v = R ω
- σ = ρ v²

**Example.** For 21.506 kg·m² at R = 0.45 m in cast iron (7200 kg/m³), at its highest speed of 31.73 rad/s: the mass is 106.2 kg, the section 5217 mm², the rim speed 14.28 m/s and the hoop stress 1.468 MPa.

**Quick check.** The same inertia is put at twice the radius. What mass does it need? Options: (a) Half. (b) A quarter. (c) The same. Answer: (b). Replies: (a) Not quite. The radius enters squared. (b) Right. At 0.9 m the mass is 26.55 kg instead of 106.2 kg. (c) Not quite. Mass far from the axis counts for more.

**Figure 5: A rim.** Draw: a wheel seen from the side and a section of its rim, marked with mean radius R, thickness and width. **Text alternative:** A ring of mean radius R = 0.45 m on spokes, with a rectangle showing its cross-section: thickness 51.07 mm measured along the radius, and width 102.1 mm.
<!-- /block -->

<!-- block: D03-A001 kind: activity -->
### Activity 1. Size the flywheel
Meta: Guided; preset: the harmonic torque T = 1000 + 400 sin 2θ − 150 cos 4θ N·m with a steady load equal to the mean, middle speed 300 rev/min, I = 20 kg·m², allowed change 2 %; handles: inertia steps 2, 5, 10, 20, 40 kg·m², then the allowed change; SSOT 3.3

**Start.** The machine is paused. The torque is T = 1000 + 400 sin 2θ − 150 cos 4θ N·m against a steady 1000 N·m load. The flywheel is 20 kg·m² at a middle speed of 300 rev/min. Read the four numbers: the swing of energy is 424.5 J, C_s is 0.02151, and the speed runs from 296.8 to 303.2 rev/min.

**Predict (not marked).** If the flywheel is made twice as heavy, what happens to the swing of energy? To the change of speed?

**Do.** Set the flywheel to 2, then 5, 10, 20 and 40 kg·m². Then move the allowed change of speed to 1 % in total, then 4 %, and back to 2 %.

**Look for.** The swing of energy, C_s at each step, and the flywheel needed for each allowed change.

**What you should see.** The swing of energy stays 424.5 J. C_s falls: 0.2151, 0.08602, 0.04301, 0.02151 and 0.01075. For 2 % in total you need 21.51 kg·m², which keeps the speed between 297.0 and 303.0 rev/min. For 1 % you need 43.01 kg·m², and for 4 % you need 10.75 kg·m².

**Why.** The swing belongs to the engine and the load. A heavier flywheel takes in the same energy with a smaller change of speed.

**More.** If "2 %" meant 2 % above and below, the flywheel would be 10.75 kg·m². The 20 kg·m² wheel holds far more energy than it lends: the swing is only 4.301 % of what it holds at the middle speed.
<!-- /block -->

<!-- block: D03-A002 kind: activity -->
### Activity 2. Watch the speed
Meta: Guided; preset: the same torque and load, middle speed 300 rev/min, I = 21.505982 kg·m² (the sized flywheel), with a button for I = 1.075299 kg·m²; handle: the cursor, then the estimate switch; SSOT 3.3

**Start.** The same engine and load, with the sized flywheel of 21.51 kg·m², paused at 300 rev/min. The energy curve is above and the speed curve below.

**Predict (not marked).** Where in the turn is the shaft fastest: where the torque is greatest, or where the stored energy is highest?

**Do.** Move the cursor round the turn and watch the speed. Then show the straight-line estimate. Press the button for the light flywheel.

**Look for.** The angles of the fastest and slowest points, and the gap between the two curves.

**What you should see.** The shaft is fastest at 81.12°, where the stored energy is highest, and slowest at 8.884°. Half a turn later both happen again. The estimate here starts from the slowest point and divides by I ω_mid. With the sized flywheel it is never more than 0.005 % of the middle speed away. With the light one, twenty times lighter, it is up to 2.0 % away.

**Why.** The speed follows the stored energy. The estimate drops the square root, which matters only when the speed changes a lot.

**More.** The time-average speed is 0.0019 % below the middle speed with the sized flywheel and 0.7723 % below it with the light one.
<!-- /block -->

<!-- block: D03-A003 kind: activity -->
### Activity 3. Too light
Meta: Guided; preset: the same torque and load; speed stated as 90 rev/min at the fastest point (81.116°), I = 12 kg·m²; handle: the inertia; SSOT 3.3

**Start.** The same engine and load. Now the speed is known at one moment: 90 rev/min at the fastest point, 81.12°. The flywheel is 12 kg·m².

**Predict (not marked).** How light can the flywheel be before the machine cannot finish a turn?

**Do.** Make the flywheel lighter step by step: 10, then 9, then 8 kg·m².

**Look for.** The lowest speed, and whether the curve reaches zero.

**What you should see.** To finish a turn from this speed the flywheel must be more than 9.558 kg·m². With 12 kg·m² the lowest speed is 40.60 rev/min, and with 10 kg·m² it is 18.92 rev/min. With 9 kg·m² the machine stops at 175.9°. With 8 kg·m² the flywheel holds 355.3 J, but the turn takes 424.5 J out before giving any back, and the machine stops at 165.5°.

**Why.** From the fastest point the stored energy only falls until it reaches its lowest. A flywheel that holds less than that fall runs out on the way.

**More.** For this curve, a flywheel with 0.8 times the smallest inertia stops at 162.2° whatever the speed, because it then holds 0.8 of the swing.
<!-- /block -->

<!-- block: D03-P001 kind: worked -->
### Worked example 1. Inertia for an allowed change
Meta: objective O1; fixture D03-F1; SSOT 3.4

**Problem.** An engine drives a machine with a fluctuation of energy of 424.51 J. The machine runs at a middle speed of 300 rev/min and the speed must stay within 2 % in total. Find the flywheel inertia, and the lowest and highest speeds in rev/min.

**Given.**
- ΔE = 424.51 J
- N_mid = 300 rev/min, so ω_mid = 31.416 rad/s
- C_s = 0.02 (2 % in total)

**Find.**
- Flywheel inertia — **answer 21.51 kg·m²** · tolerance within 0.005 kg·m² + 0.5 % <!-- field: inertia; digits: 4; source: d03:L28 -->
- Lowest speed — **answer 297.0 rev/min** · tolerance within 0.1 rev/min <!-- field: lowest; digits: 4; source: d03:L30 -->
- Highest speed — **answer 303.0 rev/min** · tolerance within 0.1 rev/min <!-- field: highest; digits: 4; source: d03:L29 -->

**Solution.**
1. The middle speed is 31.4159 rad/s, and its square is 986.96 rad²/s².
2. The product of that square and C_s = 0.02 is 19.739 rad²/s².
3. The inertia is I = 424.51 / 19.739 = 21.51 kg·m².
4. The whole spread of speed is 0.02 × 31.416 = 0.6283 rad/s, half above, half below.
5. The speed runs from 31.102 to 31.730 rad/s.
6. In rev/min that is 297.0 to 303.0.

**Check.** ½ × 21.506 × (31.7301² − 31.1018²) gives back the swing of 424.5 J.

**Figure 2 for this case.** The speed band of the sized flywheel. **Text alternative:** The speed stays between 297.0 and 303.0 rev/min about the middle speed of 300.0 rev/min.
<!-- /block -->

<!-- block: D03-P002 kind: practice -->
### Practice 1. A new curve, a tighter machine
Meta: objective O1; fixture D03-F8; SSOT 3.4

**Problem.** A torque curve made of straight lines gives a fluctuation of energy of 1085.1 J. The machine runs at 240 rev/min and the speed must stay within 3 % in total. Find the inertia, and the lowest and highest speeds in rev/min.

**Given.**
- ΔE = 1085.1 J
- N_mid = 240 rev/min
- 3 % in total

**Find.**
- Flywheel inertia — **answer 57.26 kg·m²** · tolerance within 0.005 kg·m² + 0.5 % <!-- field: inertia; digits: 4; source: d03:L174 -->
- Lowest speed — **answer 236.4 rev/min** · tolerance within 0.1 rev/min <!-- field: lowest; digits: 4; source: d03:L175 -->
- Highest speed — **answer 243.6 rev/min** · tolerance within 0.1 rev/min <!-- field: highest; digits: 4; source: d03:L175 -->

**Hints.** 1. Turn 240 rev/min into rad/s. 2. "3 % in total" is the whole band, so C_s = 0.03. 3. The band is 1.5 % below and 1.5 % above the middle speed.

**Feedback.** - Flywheel inertia, otherwise: "Use I = ΔE / (ω² C_s), with ω in rad/s and C_s = 0.03." <!-- field: inertia -->
- slip 0.6279 kg·m² (flywheel inertia): "That is far too small. Check that the speed is in rad/s, not rev/min, and that 3 % went in as 0.03." <!-- field: inertia -->
- slip 114.5 kg·m² (flywheel inertia): "That uses 1.5 % as the whole spread. The spread is 3 %." <!-- field: inertia -->
- slip 0.5726 kg·m² (flywheel inertia): "That is far too small. Check that the speed is in rad/s, not rev/min, and that 3 % went in as 0.03." <!-- field: inertia -->
- Lowest speed, otherwise: "The lowest speed is the middle speed less half the spread." <!-- field: lowest -->
- slip 232.8 rev/min (lowest speed): "3 % in total is 1.5 % on each side, not 3 %." <!-- field: lowest -->
- Highest speed, otherwise: "The highest speed is the middle speed plus half the spread." <!-- field: highest -->
- slip 247.2 rev/min (highest speed): "3 % in total is 1.5 % on each side, not 3 %." <!-- field: highest -->

**Full solution.**
1. The middle speed is 25.1327 rad/s, and its square is 631.65 rad²/s².
2. The product of that square and 0.03 is 18.950 rad²/s².
3. The inertia is 1085.1 / 18.950 = 57.26 kg·m².
4. Half the spread is 1.5 % of 240 rev/min, so the speed runs from 236.4 to 243.6 rev/min.

**After a right answer.** A bigger swing and a slower shaft both ask for a much heavier flywheel.
<!-- /block -->

<!-- block: D03-P003 kind: worked -->
### Worked example 2. Speeds from a given flywheel
Meta: objective O2; fixture D03-F2b; SSOT 3.4

**Problem.** An engine and load have a fluctuation of energy of 424.51 J. The flywheel is only 1.0753 kg·m² and the middle speed 300 rev/min. Find C_s, the highest and lowest speeds in rad/s, and where they happen.

**Given.**
- ΔE = 424.51 J
- I = 1.0753 kg·m²
- ω_mid = 31.416 rad/s
- Stored energy highest at 81.12° and again at 261.1°, lowest at 8.884° and again at 188.9°

**Find.**
- C_s — **answer 0.4000** · tolerance within 0.00005 + 0.5 % <!-- field: coefficient; digits: 4; source: d03:L73 -->
- Highest speed — **answer 37.70 rad/s** · tolerance within 0.01 rad/s <!-- field: highest; digits: 4; source: d03:L74 -->
- Lowest speed — **answer 25.13 rad/s** · tolerance within 0.01 rad/s <!-- field: lowest; digits: 4; source: d03:L75 -->
- Angle of the highest speed — **answer 81.12 °** (261.1° is also right) · tolerance within 0.1° of either <!-- field: angle; digits: 4; source: d03:L74, d03:L528 -->

**Solution.**
1. The coefficient is C_s = ΔE / (I ω_mid²) = 424.51 / (1.0753 × 986.96) = 0.4000.
2. Half of the spread is ω_mid C_s / 2 = 6.283 rad/s.
3. The highest speed is 31.416 + 6.283 = 37.699 rad/s.
4. The lowest speed is 31.416 − 6.283 = 25.133 rad/s.
5. The highest speed is at 81.12° and 261.1°, and the lowest at 8.884° and 188.9°.

**Check.** ½ × 1.0753 × (37.699² − 25.133²) gives back 424.5 J.

**Figure 1 for this flywheel.** Energy above, speed below. **Text alternative:** The speed follows the energy curve from 25.13 rad/s to 37.70 rad/s. It is highest at 81.12° and 261.1° and lowest at 8.884° and 188.9°.
<!-- /block -->

<!-- block: D03-P004 kind: practice -->
### Practice 2. A load that changes too
Meta: objective O2; fixture D03-F9; SSOT 3.4

**Problem.** An engine gives T = 1500 + 450 sin 3θ N·m to a machine that takes 1500 + 180 sin θ N·m. The stored energy is highest at 53.73° and again at 306.3°, and lowest at 126.3° and again at 233.7°. The fluctuation of energy is 496.95 J. The flywheel is 6 kg·m² and the middle speed 400 rev/min. Find C_s, and the highest and lowest speeds in rad/s.

**Given.**
- ΔE = 496.95 J
- I = 6 kg·m²
- N_mid = 400 rev/min

**Find.**
- C_s — **answer 0.04720** · tolerance within 0.00005 + 0.5 % <!-- field: coefficient; digits: 4; source: d03:L179 -->
- Highest speed — **answer 42.88 rad/s** · tolerance within 0.01 rad/s <!-- field: highest; digits: 4; source: d03:L180 -->
- Lowest speed — **answer 40.90 rad/s** · tolerance within 0.01 rad/s <!-- field: lowest; digits: 4; source: d03:L181 -->
- Where the shaft is fastest — choice: (a) at 126.3° and 233.7° (b) at 53.73° and 306.3° (c) at 0° ; **correct (b)** <!-- field: where -->

**Hints.** 1. The angles come from the energy curve. 2. Find C_s first, with the speed in rad/s. 3. Put half of the spread on each side of the middle speed.

**Feedback.** - C_s, otherwise: "Use C_s = ΔE / (I ω²), with ω in rad/s." <!-- field: coefficient -->
- slip 0.0005177 (C_s): "The speed went in as rev/min. Turn it into rad/s." <!-- field: coefficient -->
- Highest speed, otherwise: "Add half of ω C_s to the middle speed." <!-- field: highest -->
- slip 43.87 rad/s (highest speed): "You added the whole spread. Add half of it." <!-- field: highest -->
- Lowest speed, otherwise: "Take half of ω C_s from the middle speed." <!-- field: lowest -->
- slip 39.91 rad/s (lowest speed): "You took the whole spread. Take half of it." <!-- field: lowest -->
- Where the shaft is fastest, (a): "That is where the energy, and so the speed, is lowest." <!-- field: where -->
- Where the shaft is fastest, (c): "The start of the cycle is not special. Look for the highest energy." <!-- field: where -->

**Full solution.**
1. The middle speed is 41.888 rad/s, and I ω² is 10528 J.
2. The coefficient is 496.95 / 10528 = 0.04720.
3. Half of the spread is 41.888 × 0.04720 / 2 = 0.9887 rad/s.
4. The highest speed is 41.888 + 0.9887 = 42.877 rad/s, at 53.73° and 306.3°.
5. The lowest speed is 41.888 − 0.9887 = 40.899 rad/s, at 126.3° and 233.7°.

**After a right answer.** A heavy flywheel at a high speed makes the change of speed small.
<!-- /block -->

<!-- block: D03-P005 kind: worked -->
### Worked example 3. A speed known at one angle
Meta: objective O3; fixture D03-F3; SSOT 3.4

**Problem.** An engine gives T = 1000 + 400 sin 2θ − 150 cos 4θ N·m against a steady 1000 N·m load. With a flywheel of 1.0753 kg·m² it turns at 31.416 rad/s at 0°, where the stored energy is 0. Find the highest speed exactly and by the straight-line estimate, both in rad/s, and say how far the estimate is out.

**Given.**
- ω_ref = 31.416 rad/s at θ_ref = 0°
- I = 1.0753 kg·m²
- Highest stored energy 412.26 J at 81.12°

**Find.**
- Highest speed, exact — **answer 41.88 rad/s** · tolerance within 0.01 rad/s <!-- field: exact; digits: 4; source: d03:L91 -->
- Highest speed, estimate — **answer 43.62 rad/s** · tolerance within 0.01 rad/s <!-- field: estimate; digits: 4; source: d03:L92 -->
- How far the estimate is above the exact value — **answer 4.160 %** · tolerance within 0.005 percentage points + 0.5 % of the value <!-- field: error; digits: 4; source: d03:L93 -->

**Solution.**
1. The square of the speed at 0° is 986.96 rad²/s².
2. Twice the highest energy divided by I adds 2 × 412.26 / 1.0753 = 766.77 rad²/s².
3. The exact speed is √(986.96 + 766.77) = √1753.73 = 41.878 rad/s.
4. The straight-line term is 412.26 / (1.0753 × 31.416) = 12.204 rad/s.
5. The estimate is 31.416 + 12.204 = 43.620 rad/s.
6. The estimate is (43.620 − 41.878) / 41.878 = 4.160 % above the exact value.

**Check.** The speed at the highest point is above the speed at 0°, because energy has been taken in.

**Figure 3 for this case.** The exact curve and the estimate from 0°. **Text alternative:** Both curves start at 31.42 rad/s at 0°. At 81.12° the exact curve reaches 41.88 rad/s and the dashed estimate 43.62 rad/s.
<!-- /block -->

<!-- block: D03-P006 kind: practice -->
### Practice 3. Exact and estimate, a new curve
Meta: objective O3; fixture D03-F10; SSOT 3.4

**Problem.** An engine gives T = 600 + 250 sin θ − 100 cos 2θ N·m against a steady load equal to its mean. It turns at 200 rev/min at 0°, with a flywheel of 3 kg·m². The highest stored energy is 517.17 J. Find the highest speed exactly and by the estimate, both in rad/s, and the error of the estimate.

**Given.**
- ω_ref = 200 rev/min at 0°, where E = 0
- I = 3 kg·m²
- E_max = 517.17 J

**Find.**
- Highest speed, exact — **answer 27.99 rad/s** · tolerance within 0.01 rad/s <!-- field: exact; digits: 4; source: d03:L185 -->
- Highest speed, estimate — **answer 29.18 rad/s** · tolerance within 0.01 rad/s <!-- field: estimate; digits: 4; source: d03:L186 -->
- How far the estimate is above the exact value — **answer 4.234 %** · tolerance within 0.005 percentage points + 0.5 % of the value <!-- field: error; digits: 4; source: d03:L187 -->

**Hints.** 1. E is 0 at 0°, so the reference energy is 0. 2. Square the speed, add 2E/I, then take the square root. 3. For the estimate add E/(I ω_ref) to ω_ref.

**Feedback.** - Highest speed, exact, otherwise: "ω = √(ω_ref² + 2 E / I), in rad/s." <!-- field: exact -->
- slip 783.4 rad/s (exact speed): "You stopped before the square root." <!-- field: exact -->
- slip 24.72 rad/s (exact speed): "The 2 is missing: it is 2 E / I." <!-- field: exact -->
- slip 29.18 rad/s (exact speed): "That is the straight-line estimate, not the exact speed." <!-- field: exact -->
- Highest speed, estimate, otherwise: "Add E/(I ω_ref) to the speed at 0°." <!-- field: estimate -->
- Error of the estimate, otherwise: "Take the estimate less the exact value, and divide by the exact value." <!-- field: error -->
- slip 4.062 % (error of the estimate): "You divided by the estimate. Divide by the exact value." <!-- field: error -->

**Full solution.**
1. The speed at 0° is 20.944 rad/s, and its square is 438.65 rad²/s².
2. Twice the highest energy divided by I adds 2 × 517.17 / 3 = 344.78 rad²/s².
3. The exact speed is √(438.65 + 344.78) = √783.43 = 27.990 rad/s.
4. The straight-line term is 517.17 / (3 × 20.944) = 8.2310 rad/s, so the estimate is 29.175 rad/s.
5. The estimate is (29.175 − 27.990) / 27.990 = 4.234 % above the exact value.

**After a right answer.** The lowest speed hardly differs, because the energy is close to zero there.
<!-- /block -->

<!-- block: D03-P007 kind: worked -->
### Worked example 4. Time for one turn
Meta: objective O3; fixture D03-F2b; SSOT 3.4

**Problem.** An engine gives T = 1000 + 400 sin 2θ − 150 cos 4θ N·m against a steady 1000 N·m load, with a flywheel of 1.0753 kg·m² at a middle speed of 31.416 rad/s. Find the time for one turn and the time-average speed in rad/s, and compare it with the middle speed.

**Given.**
- ω_mid = 31.416 rad/s
- The time for a small angle dθ is dθ/ω; a computer adds these up over the turn

**Find.**
- Time for one turn — **answer 0.2016 s** · tolerance within 0.0005 s + 0.5 % <!-- field: time; digits: 4; source: d03:L78 -->
- Time-average speed — **answer 31.17 rad/s** · tolerance within 0.01 rad/s <!-- field: average; digits: 4; source: d03:L81 -->
- Gap between the two speeds, as a share of the middle speed — **answer 0.772 %** · tolerance within 0.005 percentage points + 0.5 % of the value <!-- field: gap; digits: 3; source: d03:L83 -->
- Which is larger? — choice: (a) the time-average speed (b) the middle speed (c) they are equal ; **correct (b)** <!-- field: larger -->

**Solution.** A small difference between two speeds needs more figures than usual.
1. Adding dθ/ω round one turn gives a time of 0.2015566 s.
2. The time-average speed is 6.283185 / 0.2015566 = 31.1733 rad/s.
3. It is below the middle speed by 31.4159 − 31.1733 = 0.2426 rad/s.
4. As a share of the middle speed that is 0.2426 / 31.4159 = 0.772 %.
5. With the sized flywheel of 21.51 kg·m² the gap is only 0.0019 %.

**Check.** The average lies between the lowest speed 25.13 and the highest 37.70 rad/s.

**Figure 2 with the time average.** The speed curve of this flywheel with a dashed line at the middle speed and a dotted line at the time average. **Text alternative:** The speed runs between 25.13 and 37.70 rad/s. The dashed middle line is at 31.42 rad/s and the dotted time-average line is a little below it, at 31.17 rad/s.
<!-- /block -->

<!-- block: D03-P008 kind: practice -->
### Practice 4. A medium flywheel
Meta: objective O3; fixture D03-F11; SSOT 3.4

**Problem.** An engine gives T = 1000 + 400 sin 2θ − 150 cos 4θ N·m against a steady 1000 N·m load, with a flywheel of 2 kg·m² at a middle speed of 300 rev/min. One turn takes 0.200441 s. Find C_s, the lowest and highest speeds in rad/s, the time-average speed, and the gap between it and the middle speed. Keep at least five figures in the two speeds before you take the gap.

**Given.**
- ΔE = 424.51 J
- I = 2 kg·m²
- N_mid = 300 rev/min
- Time for one turn: 0.200441 s

**Find.**
- C_s — **answer 0.2151** · tolerance within 0.00005 + 0.5 % <!-- field: coefficient; digits: 4; source: d03:L191 -->
- Lowest speed — **answer 28.04 rad/s** · tolerance within 0.01 rad/s <!-- field: lowest; digits: 4; source: d03:L192 -->
- Highest speed — **answer 34.79 rad/s** · tolerance within 0.01 rad/s <!-- field: highest; digits: 4; source: d03:L192 -->
- Time-average speed — **answer 31.35 rad/s** · tolerance within 0.01 rad/s <!-- field: average; digits: 4; source: d03:L194 -->
- Gap between the two speeds, as a share of the middle speed — **answer 0.220 %** · tolerance within 0.005 percentage points + 0.5 % of the value <!-- field: gap; digits: 3; source: d03:L195 -->
- Which is larger? — choice: (a) the time-average speed (b) the middle speed (c) they are equal ; **correct (b)** <!-- field: larger -->

**Hints.** 1. Find C_s and the band first. 2. The time-average speed is the angle of one turn divided by the time. 3. One turn is 6.283185 rad.

**Feedback.** - C_s, otherwise: "Use C_s = ΔE / (I ω²), with ω in rad/s." <!-- field: coefficient -->
- slip 0.002358 (C_s): "The speed went in as rev/min. Turn it into rad/s." <!-- field: coefficient -->
- Lowest speed, otherwise: "Take half of ω C_s from the middle speed." <!-- field: lowest -->
- slip 24.66 rad/s (lowest speed): "You took the whole spread. Take half of it." <!-- field: lowest -->
- Highest speed, otherwise: "Add half of ω C_s to the middle speed." <!-- field: highest -->
- slip 38.17 rad/s (highest speed): "You added the whole spread. Add half of it." <!-- field: highest -->
- Time-average speed, otherwise: "Divide 6.283185 rad by the time for one turn." <!-- field: average -->
- slip 31.42 rad/s (time-average speed): "That is the middle speed. The time average comes from the time." <!-- field: average -->
- slip 1796 rad/s (time-average speed): "You divided 360 degrees. Use radians: one turn is 6.283185 rad." <!-- field: average -->
- Gap between the two speeds, otherwise: "Take the average from the middle speed and divide by the middle speed." <!-- field: gap -->
- Which is larger, (a) or (c): "Compare your two speeds. The shaft spends longer where it is slow." <!-- field: larger -->

**Full solution.**
1. The coefficient is 424.51 / (2 × 986.96) = 0.21506.
2. Half of the spread is 31.416 × 0.21506 / 2 = 3.378 rad/s.
3. The speed runs from 28.038 to 34.794 rad/s.
4. The time-average speed is 6.283185 / 0.200441 = 31.3468 rad/s.
5. The gap is 31.4159 − 31.3468 = 0.0691 rad/s, and 0.0691 / 31.4159 = 0.220 %. The time average is below.

**After a right answer.** The change of speed here is larger than with a heavy flywheel, so the two speeds differ more.
<!-- /block -->

<!-- block: D03-P009 kind: worked -->
### Worked example 5. Will it finish the turn?
Meta: objective O4; fixture D03-F4; SSOT 3.4

**Problem.** An engine gives T = 1000 + 400 sin 2θ − 150 cos 4θ N·m against a steady 1000 N·m load. The machine turns at 60 rev/min at its fastest point, 81.12°, with a flywheel of 17.205 kg·m². Will it complete the turn? How far does the shaft get?

**Given.**
- N_ref = 60 rev/min at 81.12°
- I = 17.205 kg·m²
- From 81.12° the stored energy falls by 424.51 J before it rises
- E(θ) = 200 (1 − cos 2θ) − 37.5 sin 4θ J, with E(81.12°) = 412.26 J, E(160°) = 83.72 J and E(165°) = 59.27 J

**Find.**
- Does it complete the turn? — choice: (a) yes (b) no ; **correct (b)** <!-- field: completes -->
- Energy the flywheel holds at 81.12° — **answer 339.6 J** · tolerance within 0.5 J + 0.5 % <!-- field: held; digits: 4; source: d03:L105 -->
- Furthest crank angle the shaft reaches, counting on from 81.12° — **answer 162.2 °** · tolerance within 0.5° <!-- field: stall; digits: 4; source: d03:L106 -->
- Inertia the flywheel must exceed — **answer 21.51 kg·m²** · tolerance within 0.005 kg·m² + 0.5 % <!-- field: smallest; digits: 4; source: d03:L103 -->

**Solution.**
1. The speed at the fastest point is 6.28319 rad/s, and its square is 39.478 rad²/s².
2. The flywheel holds ½ × 17.205 × 39.478 = 339.6 J.
3. The turn takes 424.51 J out from this point before giving any back.
4. The flywheel holds less, so the machine cannot finish the turn.
5. The speed reaches zero where E = 412.26 − 339.61 = 72.65 J.
6. A straight line between E = 83.72 J at 160° and 59.27 J at 165° puts that at 162.3°.
7. The formula gives E = 72.88 J at 162.2° and 72.39 J at 162.3°. The finer value is 162.2°.
8. To finish, the flywheel must be more than 2 × 424.51 / 39.478 = 21.51 kg·m².

**Check.** This limit equals the flywheel that keeps this machine within 2 % in total at 300 rev/min only because of the two speeds chosen. It is not a rule.

**Figure 4 for this case.** The speed curve from the fastest point. **Text alternative:** The speed falls from 60 rev/min at 81.12° to zero at 162.2°, marked "stops here".
<!-- /block -->

<!-- block: D03-P010 kind: practice -->
### Practice 5. Where does it stop?
Meta: objective O4; fixture D03-F12; SSOT 3.4

**Problem.** An engine gives T = 1500 + 450 sin 3θ N·m to a machine that takes 1500 + 180 sin θ N·m. It turns at 100 rev/min at its fastest point, 53.73°, with a flywheel of 6 kg·m². Find where it stops, and the inertia the flywheel must exceed to complete the turn.

**Given.**
- N_ref = 100 rev/min at 53.73°
- I = 6 kg·m²
- E(θ) = 150 (1 − cos 3θ) − 180 (1 − cos θ) J, with E_max = 218.48 J and fluctuation 496.95 J

**Find.**
- Angle where it stops — **answer 97.46 °** · tolerance within 0.5° <!-- field: stall; digits: 4; source: d03:L201 -->
- Inertia the flywheel must exceed — **answer 9.063 kg·m²** · tolerance within 0.005 kg·m² + 0.5 % <!-- field: smallest; digits: 4; source: d03:L199 -->

**Hints.** 1. Find the energy the flywheel holds, ½ I ω². 2. The speed reaches zero where the stored energy has fallen by that much. 3. Try angles between 90° and 100° in the energy formula.

**Feedback.** - Angle where it stops, otherwise: "Find where E has fallen from 218.48 J by the energy the flywheel holds." <!-- field: stall -->
- slip 126.3 ° (angle where it stops): "That is where the energy is lowest. The flywheel runs out before it gets there." <!-- field: stall -->
- Inertia the flywheel must exceed, otherwise: "The flywheel must hold the whole fall: I = 2 × ΔE / ω²." <!-- field: smallest -->
- slip 4.532 kg·m² (inertia to exceed): "The 2 is missing: ½ I ω² must equal the fall." <!-- field: smallest -->
- slip 0.09939 kg·m² (inertia to exceed): "The speed went in as rev/min. Turn it into rad/s." <!-- field: smallest -->

**Full solution.**
1. The speed is 10.472 rad/s, so the flywheel holds ½ × 6 × 109.662 = 328.99 J.
2. The stored energy stops it where E = 218.48 − 328.99 = −110.51 J.
3. At 97° E is −105.69 J and at 100° it is −136.26 J.
4. A straight line between these gives 97.47°.
5. The formula gives E = −110.48 J at 97.46°, so the machine stops at 97.46°.
6. The inertia must exceed 2 × 496.95 / 109.662 = 9.063 kg·m².

**After a right answer.** The stall comes long before the point of lowest energy.
<!-- /block -->

<!-- block: D03-P011 kind: worked -->
### Worked example 6. A cast-iron rim (extra)
Meta: optional (FD-8), no objective; fixture D03-F6; SSOT 3.4

**Problem.** Put a flywheel of 21.506 kg·m² in a cast-iron rim of density 7200 kg/m³ and mean radius 0.45 m, its width twice its thickness. Find the mass, the thickness, the width, the rim speed and the hoop stress at the highest speed, 31.730 rad/s.

**Given.**
- I = 21.506 kg·m²
- R = 0.45 m, ρ = 7200 kg/m³
- Width = 2 × thickness
- ω_max = 31.730 rad/s

**Find.**
- Rim mass — **answer 106.2 kg** · tolerance within 0.005 kg + 0.5 % <!-- field: mass; digits: 4; source: d03:L130 -->
- Thickness — **answer 51.07 mm** · tolerance within 0.05 mm + 0.5 % <!-- field: thickness; digits: 4; source: d03:L132 -->
- Width — **answer 102.1 mm** · tolerance within 0.05 mm + 0.5 % <!-- field: width; digits: 4; source: d03:L132 -->
- Rim speed — **answer 14.28 m/s** · tolerance within 0.005 m/s + 0.5 % <!-- field: rimspeed; digits: 4; source: d03:L133 -->
- Hoop stress — **answer 1.468 MPa** · tolerance within 0.005 MPa + 0.5 % <!-- field: stress; digits: 4; source: d03:L134 -->

**Solution.**
1. The mass is I / R² = 106.20 kg.
2. The rim is a ring of length 2π × 0.45 = 2.8274 m.
3. The section is mass divided by density and length: 106.20 / (7200 × 2.8274) m², which is 5217 mm².
4. With width twice thickness, the thickness is √(5217 / 2) = 51.07 mm and the width 102.1 mm.
5. The rim speed is 0.45 × 31.730 = 14.279 m/s.
6. The hoop stress is 7200 × 14.279² Pa = 1.468 MPa.

**Check.** As an example limit, 6 MPa would allow a rim speed of 28.87 m/s, so this rim is well inside it. Real limits depend on the material and the design.

**Figure 5 for this rim.** The rim with its section. **Text alternative:** A ring of mean radius 0.45 m with a rectangular section 51.07 mm thick along the radius and 102.1 mm wide.
<!-- /block -->

<!-- block: D03-P012 kind: practice -->
### Practice 6. A steel rim (extra)
Meta: optional (FD-8), no objective; fixture D03-F13; SSOT 3.4

**Problem.** A flywheel of 10 kg·m² is a steel rim of density 7850 kg/m³ and mean radius 0.3 m, its width twice its thickness, turning at 500 rev/min. Find the mass, the thickness, the width, the rim speed and the hoop stress.

**Given.**
- I = 10 kg·m², R = 0.3 m, ρ = 7850 kg/m³
- Width = 2 × thickness
- N = 500 rev/min

**Find.**
- Rim mass — **answer 111.1 kg** · tolerance within 0.005 kg + 0.5 % <!-- field: mass; digits: 4; source: d03:L204 -->
- Thickness — **answer 61.27 mm** · tolerance within 0.05 mm + 0.5 % <!-- field: thickness; digits: 4; source: d03:L206 -->
- Width — **answer 122.5 mm** · tolerance within 0.05 mm + 0.5 % <!-- field: width; digits: 4; source: d03:L206 -->
- Rim speed — **answer 15.71 m/s** · tolerance within 0.005 m/s + 0.5 % <!-- field: rimspeed; digits: 4; source: d03:L207 -->
- Hoop stress — **answer 1.937 MPa** · tolerance within 0.005 MPa + 0.5 % <!-- field: stress; digits: 4; source: d03:L208 -->

**Hints.** 1. The mass is I / R². 2. The section is the mass divided by ρ × 2πR. 3. The rim speed is R ω, with ω in rad/s.

**Feedback.** - Rim mass, otherwise: "Use m = I / R²." <!-- field: mass -->
- slip 33.33 kg (rim mass): "You divided by R once. Divide by R²." <!-- field: mass -->
- Thickness, otherwise: "The section is thickness × width, and the width is twice the thickness." <!-- field: thickness -->
- Width, otherwise: "The width is twice the thickness." <!-- field: width -->
- Rim speed, otherwise: "Use v = R ω, with ω in rad/s." <!-- field: rimspeed -->
- slip 150 m/s (rim speed): "The speed went in as rev/min. Turn it into rad/s." <!-- field: rimspeed -->
- Hoop stress, otherwise: "Use σ = ρ v², then turn Pa into MPa." <!-- field: stress -->
- slip 176.6 MPa (hoop stress): "The rim speed used rev/min. Use rad/s." <!-- field: stress -->

**Full solution.**
1. The mass is 10 / 0.3² = 111.11 kg.
2. The rim length is 2π × 0.3 = 1.885 m, so the section is 7509 mm².
3. The thickness is 61.27 mm and the width 122.5 mm.
4. The speed is 52.360 rad/s, so the rim speed is 0.3 × 52.360 = 15.708 m/s.
5. The hoop stress is 7850 × 15.708² Pa = 1.937 MPa.

**After a right answer.** The stress depends on the rim speed and the material, not on how thick the rim is.
<!-- /block -->

<!-- block: D03-P101 kind: item lo: O1 -->
### Question 1. Coefficient from a flywheel
Meta: objective O1; fixture D03-F14; SSOT 3.5

**Problem.** A fluctuation of energy of 496.95 J, a flywheel of 8 kg·m² and a middle speed of 450 rev/min. Find the coefficient of fluctuation of speed.

**Given.**
- ΔE = 496.95 J
- I = 8 kg·m²
- N_mid = 450 rev/min

**Find.**
- C_s — **answer 0.02797** · tolerance within 0.00005 + 0.5 % <!-- field: coefficient; digits: 4; source: d03:L211 -->

Meta: hints are not shown before the first Check of this item; after a wrong Check they are offered one at a time, with retry without penalty.
**Hints.** 1. Turn the speed into rad/s. 2. Rearrange ΔE = I ω² C_s. 3. Divide the swing by I times the square of the speed.

**Feedback.** - C_s, otherwise: "C_s = ΔE / (I ω²), with ω in rad/s." <!-- field: coefficient -->
- slip 0.0003068 (C_s): "The speed must be in rad/s, not rev/min." <!-- field: coefficient -->

**Full solution.**
1. The speed is 47.124 rad/s.
2. I ω² = 8 × 2220.66 = 17765 J.
3. C_s = 496.95 / 17765 = 0.02797.

**After a right answer.** The spread here is under 3 % of the middle speed.
<!-- /block -->

<!-- block: D03-P102 kind: item lo: O1 -->
### Question 2. Inertia for a speed band
Meta: objective O1; fixture D03-F15; SSOT 3.5

**Problem.** A fluctuation of energy of 1085.1 J. The speed must stay within 1.5 % above and below 360 rev/min. Find the inertia.

**Given.**
- ΔE = 1085.1 J
- 1.5 % above and below
- N_mid = 360 rev/min

**Find.**
- Flywheel inertia — **answer 25.45 kg·m²** · tolerance within 0.005 kg·m² + 0.5 % <!-- field: inertia; digits: 4; source: d03:L215 -->

Meta: hints are not shown before the first Check of this item; after a wrong Check they are offered one at a time, with retry without penalty.
**Hints.** 1. Find the whole spread first. 2. Above and below together make C_s. 3. Use I = ΔE / (ω² C_s).

**Feedback.** - Flywheel inertia, otherwise: "Use C_s as the whole spread and ω in rad/s." <!-- field: inertia -->
- slip 50.90 kg·m² (flywheel inertia): "1.5 % above and below is 3 % in total." <!-- field: inertia -->

**Full solution.**
1. The whole spread is twice 1.5 %, so C_s = 0.03.
2. The speed is 37.6991 rad/s, and ω² C_s = 1421.22 × 0.03 = 42.637 rad²/s².
3. I = 1085.1 / 42.637 = 25.45 kg·m².

**After a right answer.** Reading the words as the whole spread doubles the flywheel.
<!-- /block -->

<!-- block: D03-P106 kind: item lo: O1 -->
### Question 3. Heavier and slower
Meta: objective O1; fixture D03-F28; SSOT 3.5

**Problem.** A machine's flywheel is replaced by one with three times the moment of inertia, and the middle speed is halved. The engine and the load stay the same. By what factor does C_s change?

**Given.**
- Same torque curve and same load
- Three times the inertia
- Half the middle speed

**Find.**
- What happens to C_s — choice: (a) it becomes 1/3 as large (b) it becomes 2/3 as large (c) it becomes 4/3 as large (d) it becomes 3/4 as large ; **correct (c)** <!-- field: factor; source: d03:L682 -->

Meta: hints are not shown before the first Check of this item; after a wrong Check they are offered one at a time, with retry without penalty.
**Hints.** 1. Ask where the swing of energy comes from. 2. Write C_s = ΔE / (I ω_mid²). 3. The speed enters squared.

**Feedback.** - What happens to C_s, (a): "That counts the heavier flywheel and leaves out the slower speed." <!-- field: factor -->
- What happens to C_s, (b): "The speed enters squared. Half the speed gives a quarter." <!-- field: factor -->
- What happens to C_s, (d): "That is the factor turned upside down. C_s is the swing divided by I ω_mid²." <!-- field: factor -->

**Full solution.**
1. The swing of energy comes from the torque curve and the load, so it stays.
2. The product I ω_mid² becomes 3 × (1/2)² = 3/4 of what it was.
3. Since C_s = ΔE / (I ω_mid²), C_s becomes 4/3 as large.

**After a right answer.** A heavier flywheel does not make up for a slower shaft so easily, because the speed enters squared.
<!-- /block -->

<!-- block: D03-P103 kind: item lo: O2 -->
### Question 4. Highest and lowest speeds
Meta: objective O2; fixture D03-F16; SSOT 3.5

**Problem.** A fluctuation of energy of 534.34 J, a flywheel of 4 kg·m² and a middle speed of 250 rev/min. The stored energy is highest at 161.4° and lowest at 18.59°. Find the highest and lowest speeds in rad/s, and say where the shaft is fastest.

**Given.**
- ΔE = 534.34 J, I = 4 kg·m²
- N_mid = 250 rev/min
- Energy highest at 161.4°, lowest at 18.59°

**Find.**
- Highest speed — **answer 28.73 rad/s** · tolerance within 0.01 rad/s <!-- field: highest; digits: 4; source: d03:L220 -->
- Lowest speed — **answer 23.63 rad/s** · tolerance within 0.01 rad/s <!-- field: lowest; digits: 4; source: d03:L221 -->
- Where the shaft is fastest — choice: (a) at 18.59° (b) at 161.4° ; **correct (b)** <!-- field: where -->

Meta: hints are not shown before the first Check of this item; after a wrong Check they are offered one at a time, with retry without penalty.
**Hints.** 1. Find C_s first. 2. Put half of the spread on each side. 3. The fastest point is where the stored energy is highest.

**Feedback.** - Highest speed, otherwise: "Add half of ω C_s to the middle speed." <!-- field: highest -->
- slip 23.63 rad/s (highest speed): "The two speeds are swapped." <!-- field: highest -->
- slip 31.28 rad/s (highest speed): "You added the whole spread. Add half of it." <!-- field: highest -->
- Lowest speed, otherwise: "Take half of ω C_s from the middle speed." <!-- field: lowest -->
- slip 28.73 rad/s (lowest speed): "The two speeds are swapped." <!-- field: lowest -->
- slip 21.08 rad/s (lowest speed): "You took the whole spread. Take half of it." <!-- field: lowest -->
- Where the shaft is fastest, (a): "The energy is lowest there, so the shaft is slowest." <!-- field: where -->

**Full solution.**
1. The speed is 26.180 rad/s, and I ω² = 2741.6 J.
2. Half of the spread is 26.180 × (534.34 / 2741.6) / 2 = 2.551 rad/s.
3. The highest speed is 28.731 rad/s, at 161.4°.
4. The lowest speed is 23.629 rad/s, at 18.59°.

**After a right answer.** The angles come from the energy curve alone; the flywheel does not move them.
<!-- /block -->

<!-- block: D03-P104 kind: item lo: O2 -->
### Question 5. Mark the fastest point
Meta: objective O2; fixture D03-F17; SSOT 3.5; the learner marks an angle on the energy curve, or types it

**Problem.** The energy curve of T = 800 + 300 sin 2θ + 200 cos θ N·m against a steady load equal to the mean is drawn. Mark where the shaft is fastest.

**Given.**
- The energy curve over one turn, E(θ) = 150 (1 − cos 2θ) + 200 sin θ J

**Find.**
- Angle of the fastest point — **answer 90.00 °** · tolerance within 1° <!-- field: angle; digits: 4; source: d03:L224 -->

Meta: hints are not shown before the first Check of this item; after a wrong Check they are offered one at a time, with retry without penalty.
**Hints.** 1. Look at the energy curve, not the torque. 2. The speed is highest where the energy is highest. 3. The energy turns from rising to falling where the torque comes back down to the load.

**Feedback.** - Angle of the fastest point, otherwise: "Find the highest point of the energy curve." <!-- field: angle -->
- slip 38.95 ° (angle of the fastest point): "That is where the torque is greatest. There the energy is still rising. Follow it to its highest point." <!-- field: angle -->
- slip 199.5 ° (angle of the fastest point): "That is a lowest point, where the shaft is slowest." <!-- field: angle -->
- slip 340.5 ° (angle of the fastest point): "That is a lowest point, where the shaft is slowest." <!-- field: angle -->

**Full solution.**
1. The stored energy is highest, 500.0 J, at 90°.
2. So the shaft is fastest at 90°.
3. It is slowest at 199.5° and again at 340.5°, where the stored energy is lowest.

**After a right answer.** The greatest torque, at 38.95°, comes well before the fastest point.
<!-- /block -->

<!-- block: D03-P105 kind: item lo: O3 -->
### Question 6. Exact and estimate
Meta: objective O3; fixture D03-F18; SSOT 3.5

**Problem.** For T = 1500 + 450 sin 3θ against 1500 + 180 sin θ N·m, the highest stored energy is 218.475 J. The shaft turns at 20 rad/s at 0°, with a flywheel of 2 kg·m². Find the highest speed exactly and by the estimate, both in rad/s, and say how far the estimate is out.

**Given.**
- ω_ref = 20 rad/s at 0°, where E = 0
- I = 2 kg·m²
- E_max = 218.475 J

**Find.**
- Highest speed, exact — **answer 24.87 rad/s** · tolerance within 0.01 rad/s <!-- field: exact; digits: 4; source: d03:L668 -->
- Highest speed, estimate — **answer 25.46 rad/s** · tolerance within 0.01 rad/s <!-- field: estimate; digits: 4; source: d03:L670 -->
- How far the estimate is above the exact value — **answer 2.383 %** · tolerance within 0.005 percentage points + 0.5 % of the value <!-- field: error; digits: 4; source: d03:L672 -->

Meta: hints are not shown before the first Check of this item; after a wrong Check they are offered one at a time, with retry without penalty.
**Hints.** 1. E is 0 at 0°. 2. Square the speed, add 2E/I, then take the root. 3. The estimate adds E/(I ω_ref).

**Feedback.** - Highest speed, exact, otherwise: "ω = √(ω_ref² + 2 E / I)." <!-- field: exact -->
- slip 25.46 rad/s (exact speed): "That is the estimate. Square the speed, add 2E/I, then take the root." <!-- field: exact -->
- Highest speed, estimate, otherwise: "Add E/(I ω_ref) to the speed at 0°." <!-- field: estimate -->
- Error of the estimate, otherwise: "Take the estimate less the exact value and divide by the exact value." <!-- field: error -->
- slip 2.328 % (error of the estimate): "You divided by the estimate. Divide by the exact value." <!-- field: error -->

**Full solution.**
1. ω² = 400 + 2 × 218.475 / 2 = 618.475 rad²/s².
2. The exact speed is 24.8692 rad/s.
3. The straight-line term is 218.475 / (2 × 20) = 5.4619 rad/s, so the estimate is 25.4619 rad/s.
4. The estimate is (25.4619 − 24.8692) / 24.8692 = 2.383 % above the exact value.

**After a right answer.** The change of speed here is moderate, and so is the error of the estimate.
<!-- /block -->

<!-- block: D03-P109 kind: item lo: O3 -->
### Question 7. Middle speed and time average
Meta: objective O3; fixture D03-F29; SSOT 3.5

**Problem.** A torque curve made of straight lines has a fluctuation of energy of 1085.1 J. The flywheel is 4 kg·m² and the middle speed 200 rev/min. One turn takes 0.30483 s. Find C_s, the time-average speed in rad/s, and the gap between it and the middle speed as a share of the middle speed, and say which is larger.

**Given.**
- ΔE = 1085.1 J, I = 4 kg·m²
- N_mid = 200 rev/min
- Time for one turn: 0.30483 s

**Find.**
- C_s — **answer 0.6184** · tolerance within 0.00005 + 0.5 % <!-- field: coefficient; digits: 4; source: d03:L689 -->
- Time-average speed — **answer 20.61 rad/s** · tolerance within 0.01 rad/s <!-- field: average; digits: 4; source: d03:L692 -->
- Gap between the two speeds, as a share of the middle speed — **answer 1.584 %** · tolerance within 0.005 percentage points + 0.5 % of the value <!-- field: gap; digits: 4; source: d03:L693, d03:L696 -->
- Which is larger? — choice: (a) the time-average speed (b) the middle speed (c) they are equal ; **correct (b)** <!-- field: larger -->

Meta: hints are not shown before the first Check of this item; after a wrong Check they are offered one at a time, with retry without penalty.
**Hints.** 1. Turn the middle speed into rad/s. 2. The time-average speed is the angle of one turn divided by the time. 3. Keep at least five figures in the two speeds before you take the gap.

**Feedback.** - C_s, otherwise: "Use C_s = ΔE / (I ω²), with ω in rad/s." <!-- field: coefficient -->
- slip 0.006782 (C_s): "The speed went in as rev/min. Turn it into rad/s." <!-- field: coefficient -->
- Time-average speed, otherwise: "Divide 6.283185 rad by the time for one turn." <!-- field: average -->
- slip 20.94 rad/s (time-average speed): "That is the middle speed. The time average comes from the time." <!-- field: average -->
- slip 1181 rad/s (time-average speed): "You divided 360 degrees. Use radians: one turn is 6.283185 rad." <!-- field: average -->
- Gap between the two speeds, otherwise: "Take the average from the middle speed and divide by the middle speed." <!-- field: gap -->
- slip 1.612 % (gap between the two speeds): "You divided by the time average. Divide by the middle speed." <!-- field: gap -->
- Which is larger, (a) or (c): "Compare your two speeds." <!-- field: larger -->

**Full solution.**
1. The middle speed is 20.944 rad/s and I ω² = 1754.6 J, so C_s = 1085.1 / 1754.6 = 0.6184.
2. The time-average speed is 6.283185 / 0.30483 = 20.6121 rad/s.
3. The gap is 20.94395 − 20.61210 = 0.33185 rad/s.
4. As a share of the middle speed that is 0.33185 / 20.94395 = 1.584 %. The time average is below.

**After a right answer.** The shaft spends longer where it is slow, and here that pulls the time average down.
<!-- /block -->

<!-- block: D03-P107 kind: item lo: O4 -->
### Question 8. Will this machine complete the cycle?
Meta: objective O4; fixture D03-F19; SSOT 3.5

**Problem.** A torque curve made of straight lines has a fluctuation of energy of 1085.1 J. The machine turns at 120 rev/min at its fastest point, 166.9°, with a flywheel of 10 kg·m². Will it complete the turn? Why?

**Given.**
- ΔE = 1085.1 J
- N_ref = 120 rev/min at the fastest point
- I = 10 kg·m²

**Find.**
- Will it complete the turn? — choice: (a) yes, it is already turning (b) no, it holds less energy than the turn takes out (c) yes, the flywheel is heavier than the smallest needed (d) no, the load is larger than the engine's torque on average ; **correct (b)** <!-- field: completes -->
- Energy the flywheel holds at the fastest point — **answer 789.6 J** · tolerance within 0.5 J + 0.5 % <!-- field: held; digits: 4; source: d03:L237 -->
- Inertia the flywheel must exceed — **answer 13.74 kg·m²** · tolerance within 0.005 kg·m² + 0.5 % <!-- field: smallest; digits: 4; source: d03:L236 -->

Meta: hints are not shown before the first Check of this item; after a wrong Check they are offered one at a time, with retry without penalty.
**Hints.** 1. Find the energy the flywheel holds. 2. From the fastest point the energy falls by the whole swing. 3. Compare the two.

**Feedback.** - Will it complete the turn, (a): "Compare the energy it holds with the energy the turn takes out." <!-- field: completes -->
- Will it complete the turn, (c): "Work out the inertia it must exceed: it is more than 10 kg·m²." <!-- field: completes -->
- Will it complete the turn, (d): "The load equals the engine's torque on average. Compare the two energies." <!-- field: completes -->
- Energy the flywheel holds, otherwise: "The flywheel holds ½ I ω², with ω in rad/s." <!-- field: held -->
- Inertia the flywheel must exceed, otherwise: "The flywheel must hold the whole swing: I = 2 ΔE / ω²." <!-- field: smallest -->
- slip 6.871 kg·m² (inertia to exceed): "The 2 is missing: ½ I ω² must equal the swing." <!-- field: smallest -->

**Full solution.**
1. The speed is 12.566 rad/s.
2. The flywheel holds ½ × 10 × 157.91 = 789.6 J.
3. The turn takes 1085.1 J out from this point, which is more.
4. So the machine stops. From the energy curve, it stops at 300.3°.
5. The inertia must exceed 2 × 1085.1 / 157.91 = 13.74 kg·m².

**After a right answer.** The shaft gets well round, but a turn that stops short is still a stall.
<!-- /block -->

<!-- block: D03-P108 kind: item lo: O4 -->
### Question 9. The lightest flywheel that can run
Meta: objective O4; fixture D03-F20; SSOT 3.5

**Problem.** An engine and load have a fluctuation of energy of 424.51 J. The middle speed is 150 rev/min. Any flywheel that can run at all must be heavier than what inertia?

**Given.**
- ΔE = 424.51 J
- N_mid = 150 rev/min

**Find.**
- Inertia that the flywheel must exceed — **answer 0.8602 kg·m²** · tolerance within 0.005 kg·m² + 0.5 % <!-- field: limit; digits: 4; source: d03:L241 -->

Meta: hints are not shown before the first Check of this item; after a wrong Check they are offered one at a time, with retry without penalty.
**Hints.** 1. The limit is where the lowest speed reaches zero. 2. That happens when C_s = 2. 3. Put C_s = 2 into I = ΔE / (ω² C_s).

**Feedback.** - Inertia that the flywheel must exceed, otherwise: "Set C_s = 2, with ω in rad/s." <!-- field: limit -->
- slip 1.720 kg·m² (inertia to exceed): "That gives C_s = 1. The limit is C_s = 2, where the lowest speed reaches zero." <!-- field: limit -->
- slip 0.4301 kg·m² (inertia to exceed): "That gives C_s = 4, which is past the limit." <!-- field: limit -->

**Full solution.**
1. The speed is 15.708 rad/s, and its square is 246.74 rad²/s².
2. The limit is 424.51 / (2 × 246.74) = 0.8602 kg·m².

**After a right answer.** Halving the speed makes the lightest flywheel four times heavier.
<!-- /block -->

<!-- block: D03-recap kind: recap -->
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
| Sizing | I = ΔE / (ω_mid² C_s) = C_E W / (ω_mid² C_s) | 0 < C_s < 2 |
| Speed at any angle | ω = √(ω_ref² + 2 [E − E_ref] / I) | Exact |
| Speed, estimate from a known angle | ω ≈ ω_ref + [E − E_ref] / (I ω_ref) | Small change of speed only |
| Speed, estimate with the middle speed | ω ≈ ω_min + [E − E_min] / (I ω_mid) | Small change of speed only |
| Completes the cycle | I > 2 [E_ref − E_min] / ω_ref² | Speed known at one angle |

**Mistakes.**
- "A heavier flywheel lowers the swing of energy." → The swing belongs to the engine and the load.
- "2 % means 2 % above and below." → "In total" means the whole spread; check the words.
- "The shaft is fastest where the torque is greatest." → It is fastest where the stored energy is highest.
- "The average speed over time is always below the middle speed." → It can be below or above; it depends on the curve.

**Limits.** The shaft is stiff. The inertia is one constant number. The usual method takes the torque curve at a steady speed; on the engine rig with a light flywheel, letting the piston follow the real speed changes C_s by about 1.1 %. There is no friction beyond the load.

**Recall.**

| Prompt | Answer |
|---|---|
| Why does a flywheel not add power? | It gives back over a cycle exactly what it takes in; it only moves energy in time. |
| Where is the shaft fastest? | Where the stored energy is highest, at one of the points where the torque comes back down to the load. |
| When does the straight-line estimate fail? | When the speed changes a lot, that is, when C_s is large. |
| What does a machine need in order to finish a turn from a known speed? | The flywheel must hold more energy than the turn takes out before giving any back. |

**Next.** The four-stroke engine, whose flywheel is sized with the same formula over two turns.
<!-- /block -->
