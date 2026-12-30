# V04 Vibration isolation: lesson manuscript

<!-- Content version 0.3, draft. Phase B of `docs/PARALLEL_AUTHORING.md`, written on the owner's instruction of 24 December 2026 ("resume the task and finish fully"). Not reviewed by faculty; no source was opened (SSOT 1.4). The design, every number and every answer rule are in `../SSOT.md` revision 0.3; every number below is printed by `../reference/v04_reference.py` (output `../reference/v04_reference_output.txt`).

How to read this file. Each block starts with a marker comment of the form `block: ID kind: ...`. The marker and the short lines in square brackets that follow it (`[fields]`, `[answer rule]`, `[source]`) are notes for the people who will move the text into `lesson.ts` and `content.ts`; they are not learner text. Everything else is learner text. Upward is positive for the machine and for a moving floor. Phase angles are given to whole degrees in sentences and to one decimal elsewhere. -->

---

## 1. Overview

<!-- block: V04-OV1 kind: overview -->
[route intro; figure V04-FIG1; prior: V03]

**Question.** Do spring mounts always keep a machine's shaking away from the floor?

A machine with a small out-of-balance stands on four mounts on a workshop floor. Below it, people work at a bench that must stay still. The mounts act as springs and dampers. It seems sensible to stand a shaking machine on springs. Does that always help?

**Guess first.** The machine shakes with a force of 200 N. You will run it up from rest. Will the floor feel less than 200 N at every speed, only above some speed, or at no speed? Write your guess down.

**Before you start.** In Forced vibration and resonance a force shook a mass on a spring, and the swing was largest near the natural frequency. Now the question is a different one: how much of the shaking reaches the floor?

**You will be able to:**
- find the share of the shaking force that reaches the floor, the force on the floor and the isolation (the share kept away from the floor), for a machine on spring and damper mounts at a given speed;
- say at which running speeds mounts reduce the force on the floor, and when more damping helps or hurts;
- choose mount stiffness, or a static deflection, that gives the reduction you need at a given speed;
- for a floor that moves, find how much the mounted mass moves and, separately, how much the mount stretches.

About 50 minutes.

<!-- block: V04-SCOPE kind: scope -->
The machine here moves only up and down, on ideal spring and damper mounts, on a floor that does not give way. The shaking force keeps the same size at every speed, which is a simplification: a real out-of-balance force grows fast with speed. Only steady running is computed, not the run-up. The numbers belong to this ideal model; they are not measurements.

<!-- block: V04-SYM kind: symbols -->
| Symbol | Meaning | Unit |
|---|---|---|
| m, k, c | mass of the machine, total stiffness and total damping of the mounts | kg, N/m, N·s/m |
| F0 | size of the shaking force | N |
| ω | running speed as an angle each second | rad/s (rev/min) |
| ωn | natural frequency of the machine on its mounts | rad/s (rev/min) |
| r, ζ | frequency ratio ω/ωn and damping ratio c/cc | none |
| TR | transmissibility: the share of the shaking force that reaches the floor | none |
| isolation | the share kept away from the floor, (1 − TR) × 100 %, quoted only when TR is below 1 | % |
| MF | magnification factor of Forced vibration and resonance, 1/√((1 − r²)² + (2ζr)²) | none |
| X0 | slow-push displacement F0/k | m (mm) |
| mᵤe | out-of-balance: a small mass mᵤ times its distance e from the axis | kg·m |
| FT | size of the force on the floor, on top of the weight | N |
| X | size of the machine's swing | m (mm) |
| δst | how far the weight squeezes the mounts | m (mm) |
| Y, Z | size of the floor's motion; size of the mount's stretch | m (mm) |

---

## 2. Concepts

<!-- block: V04-C1 kind: concept -->
[title: Two paths to the floor; figure V04-FIG2]

**Gist.** The mounts pass the shaking to the floor in two ways: through the springs and through the dampers.

The rig of this lesson is a 100 kg machine on mounts of 40 kN/m and 400 N·s/m in all, shaken by a force of 200 N. Its natural frequency on the mounts is 20.0 rad/s (191 rev/min) and ζ = 0.100.

The springs push harder the further the machine moves. The dampers push harder the faster it moves. The two pushes are a quarter of a cycle apart, so they do not add like two ordinary numbers. At 600 rev/min the springs pass 22.5 N and the dampers 14.1 N, and together the floor feels 26.6 N, not 36.6 N. The mounts also carry the machine's weight, 981 N, all the time; the shaking part rides on top of it.

**Equation.** FT = X √(k² + (cω)²)

**Quick check.** If the springs pass 22.5 N and the dampers 14.1 N, does the floor feel 36.6 N?
- (a) Yes. Reply: Not quite. The two pushes are not at their largest at the same moment.
- (b) No, less. Reply: Right. They are a quarter of a cycle apart, so they add like two sides of a right angle: 26.6 N.

<!-- block: V04-C2 kind: concept -->
[title: Transmissibility; figure V04-FIG3]

**Gist.** Transmissibility TR is the share of the shaking force that reaches the floor.

**Equation.** TR = FT/F0 = √(1 + (2ζr)²)/√((1 − r²)² + (2ζr)²), with r = ω/ωn and ζ as in Forced vibration and resonance.

At 600 rev/min TR = 0.133: the floor feels 26.6 N of the machine's 200 N.

**Quick check.** What value of TR would mean the mounts change nothing?
- (a) TR = 0. Reply: Not quite. That would mean nothing reaches the floor.
- (b) TR = 1. Reply: Right. The floor would feel the whole shaking force.

<!-- block: V04-C3 kind: concept -->
[title: Three regions; figure V04-FIG3 with the regions labelled]

**Gist.** Mounts can make things better or much worse, depending on the speed.

Running slowly, the floor feels a little more than the shaking force: 1.33 times at half the natural frequency. Near the natural frequency it feels much more: 5.10 times, about 1020 N, at 191 rev/min, while the machine swings 25.0 mm. Only above 1.41 times the natural frequency, 270 rev/min, does the floor feel less than the shaking force, and less still the faster the machine runs. With no damper at all, running exactly at the natural frequency, there is no steady force: it keeps growing.

**Quick check.** A machine on soft mounts runs exactly at the natural frequency on them. Does the floor feel less than the shaking force?
- (a) Yes. Reply: Not quite. This is where it feels much more.
- (b) No, much more. Reply: Right. Mounts help only above 1.41 times the natural frequency.

<!-- block: V04-C4 kind: concept -->
[title: Why every curve crosses at 1.41; figure V04-FIG4]

**Gist.** At r = √2 the floor feels the whole shaking force, whatever the damping.

At r = √2 the term (1 − r²)² equals 1, so the top and the bottom of TR are the same whatever the damping: TR = 1 exactly. Every curve, with any damper or with none, passes through that one point.

**Quick check.** With a much heavier damper, will the curve still pass through TR = 1 at 1.41 times the natural frequency?
- (a) Yes. Reply: Right. The damping cancels out there.
- (b) No. Reply: Not quite. Put r = √2 into the formula: the top and the bottom are equal.

<!-- block: V04-C5 kind: concept -->
[title: The price of damping; figure V04-FIG5]

**Gist.** Below 1.41 times the natural frequency more damping passes less force; above it, more damping passes more.

The heavier damper (2000 N·s/m) cuts the force at 191 rev/min from about 1020 N to 283 N, and raises it at 600 rev/min from 26.6 N to 70.1 N. So damping helps while the machine runs up through resonance and costs a little at its running speed.

**Note.** These are steady values. If a machine is run up quickly, it passes through resonance before the swing has time to build up fully, and the floor feels less than the steady value. Run up slowly, or left near resonance, the floor can feel the full steady value.

**Quick check.** Above 1.41 times the natural frequency, does a heavier damper pass more force or less?
- (a) Less. Reply: Not quite. That is what happens below 1.41.
- (b) More. Reply: Right. It ties the machine more firmly to the floor.

<!-- block: V04-C6 kind: concept -->
[title: Choosing mounts; figure V04-FIG6]

**Gist.** To isolate, the machine must run well above its natural frequency on the mounts, so the mounts must be soft.

With damping neglected, and r above 1, TR = 1/(r² − 1), so for a required TR you need r = √(1 + 1/TR). Then ωn = ω/r and k = m ωn². The weight squeezes softer mounts further: δst = g/ωn². At 600 rev/min this short form gives 136 N for stiff mounts of 160 kN/m and 13.5 N for soft mounts of 25 kN/m. With dampers of 400 N·s/m the true values are 137 N and 19.1 N. The weight of the machine squeezes the soft mounts 39.2 mm.

**Note.** Damping makes the mounts pass a little more than the short form says when it is light, and much more when it is heavier and the machine is far above resonance. For TR = 0.1 with ζ = 0.05 the true TR is 0.105. The soft mounts above have ζ = 0.126 and pass 19.1 N, not 13.5 N.

**Quick check.** A machine runs well above its natural frequency on its mounts. If the mounts are made a little stiffer, will they pass more shaking to the floor or less?
- (a) More. Reply: Right. Stiffer mounts raise the natural frequency, so the machine runs closer to it.
- (b) Less. Reply: Not quite. Holding the machine firmly is not the same as keeping the shaking off the floor.

<!-- block: V04-C7 kind: concept -->
[title: The other way round: a moving floor; figure V04-FIG7]

**Gist.** The same number that says how much force reaches the floor says how much floor motion reaches an instrument.

Now the floor moves, Y sin ωt, and an instrument on mounts should stay still. X/Y = TR. A 2 kg instrument on mounts of 800 N/m and 16 N·s/m (ωn = 20 rad/s, ζ = 0.200), on a bench that moves 2 mm at 50 rad/s, moves only 0.529 mm.

**Quick check.** If the bench shakes slowly, will the instrument move less than the bench?
- (a) Yes. Reply: Not quite. Below 1.41 times the natural frequency it moves more than the bench.
- (b) No, a little more. Reply: Right. Slowly shaken, the instrument goes with the bench and a bit beyond.

<!-- block: V04-C8 kind: concept -->
[title: The stretch of the mount is a separate question; figure V04-FIG8]

**Gist.** A still instrument does not mean a mount that hardly stretches.

The mount stretches by z = x − y, and Z/Y = r² × MF, a different curve from X/Y. For the instrument at 50 rad/s it is 1.17: the mount stretches 2.34 mm, more than the bench moves, while the instrument hardly moves. It is not 2 − 0.529 = 1.47 mm, because the instrument and the bench are not in step. Far above resonance Z/Y tends to 1, not 0: the instrument stays still and the bench moves under it.

**Quick check.** The instrument hardly moves. Does its mount hardly stretch?
- (a) Yes. Reply: Not quite. The bench is still moving underneath it.
- (b) No. Reply: Right. The mount takes up nearly all the floor's motion.

---

## 3. Experiment

<!-- block: V04-A001 kind: activity -->
[objective LO1 (main), LO2, LO4 (More); start: 0 rev/min, machine at rest on its mounts; empty curve, r 0 to 4 (0 to 764 rev/min), TR 0 to 6, lines TR = 1 and r = √2, isolation region shaded; the sentences for states this activity cannot reach are those of SSOT 2.5]

**Run the machine up.** Raise the machine's speed and watch the force on the floor.

What you see: a 100 kg machine on mounts, an arrow for the shaking force on the machine and another for the force on the floor, and an empty graph.

What to do:
1. Guess: will the floor feel less than 200 N at every speed, only above some speed, or at no speed?
2. Raise the speed with the slider, the arrow keys or the − and + buttons, in steps of 10 rev/min.
3. Watch the floor-force arrow and the new point on the graph. The mark "largest so far" stays.

What to look for: the floor force rises to a large value and then falls. Go past 600 rev/min so that you can see all three regions.

At 0 rev/min the lab says: "The machine is not running yet: raise the speed."

At other speeds it says, for example:
- 190 rev/min: "The mounts make it worse: the floor feels about 1020 N, 5.12 times the shaking force."
- 600 rev/min: "The floor feels 26.6 N of the machine's 200 N shaking force: isolation of 87 %."

More: the whole curve, with TR = 1 and r = √2 marked. "Isolation begins above 270 rev/min." The true largest is about 1020 N at 189 rev/min, and resonance is at 191 rev/min. A logarithmic view (r from 0.1 to 10 and TR from 0.01 to 10), with rev/min on a second row, and under it a table of the curve at r = 0.1, 0.2, 0.5, 1, 1.41, 2, 5 and 10. Only steady values are shown.

Forces of 1000 N and more are shown to the nearest 10 N, so 190 and 191 rev/min both read about 1020 N although the shares are a little different.

| Speed (rev/min) | r | TR | Floor force | Machine swing | What the mounts do |
|---|---|---|---|---|---|
| 180 | 0.942 | 4.64 | 929 N | 22.8 mm | make it worse |
| 190 | 0.995 | 5.12 | 1020 N | 25.1 mm | make it worse |
| 191 (natural speed, between steps) | 1 | 5.10 | 1020 N | 25.0 mm | make it worse |
| 200 | 1.05 | 4.43 | 886 N | 21.7 mm | make it worse |
| 270 | 1.41 | 1.00 | 200 N | 4.82 mm | make it very slightly worse |
| 270.1 (1.41 times natural, between steps) | 1.41 | 1.00 | 200 N | 4.81 mm | no change |
| 280 | 1.47 | 0.879 | 176 N | 4.22 mm | isolation 12 % |
| 600 | 3.14 | 0.133 | 26.6 N | 0.562 mm | isolation 87 % |
| 760 | 3.98 | 0.0860 | 17.2 N | 0.337 mm | isolation 91 % |

**A moving floor (More).** An instrument of 2 kg on mounts of 800 N/m and 16 N·s/m (ζ = 0.200) stands on a bench moving 2 mm. Choose 10, 20 or 50 rad/s.
- 10 rad/s: "Shaken slowly, the instrument moves 2.63 mm, a little more than the bench, and the mounts stretch only 0.644 mm."
- 20 rad/s: "At its natural frequency the instrument moves 5.39 mm, 2.69 times the bench, and the mounts stretch 5.00 mm."
- 50 rad/s: "The instrument moves only 0.529 mm while the bench moves 2 mm, but the mounts stretch 2.34 mm."

| Bench speed | r | X/Y | Instrument moves | Z/Y | Mounts stretch |
|---|---|---|---|---|---|
| 10 rad/s (1.59 Hz) | 0.5 | 1.31 | 2.63 mm | 0.322 | 0.644 mm |
| 20 rad/s (3.18 Hz) | 1 | 2.69 | 5.39 mm | 2.50 | 5.00 mm |
| 50 rad/s (7.96 Hz) | 2.5 | 0.265 | 0.529 mm | 1.17 | 2.34 mm |

The activity is explored once the speed has passed 600 rev/min. Nothing is marked.

<!-- block: V04-A002 kind: activity -->
[objective LO2 (main); start: light damper, 191 rev/min, paused; floor-force arrow on a printed scale of ±1250 N]

**Add damping.** Fit the heavier damper and compare the two speeds.

What to do:
1. Guess whether the heavier damper will pass less force at both speeds, at one, or at neither.
2. Choose the light damper (400 N·s/m) and play it at 191 rev/min, then at 600 rev/min.
3. Choose the heavy damper (2000 N·s/m) and play it at both speeds.

What to look for: how long the floor-force arrow is at each speed, with each damper.

The lab says, for each:
- Light at 191 rev/min: "About 1020 N, 5.10 times the shaking force."
- Heavy at 191 rev/min: "283 N, 1.41 times."
- Light at 600 rev/min: "26.6 N, isolation of 87 %."
- Heavy at 600 rev/min: "70.1 N, isolation of 65 %."
- After all four: "The heavier damper cuts the force at 191 rev/min from about 1020 N to 283 N, and raises it at 600 rev/min from 26.6 N to 70.1 N."

More: both curves, crossing at r = √2. At 600 rev/min the spring and damper parts are 22.5 N and 14.1 N with the light damper, and 21.3 N and 66.8 N with the heavy one. The floor force lags the shaking force by 143.8° (light) and 88.2° (heavy).

The activity is explored once both dampers have been played at both speeds.

<!-- block: V04-A003 kind: activity -->
[objective LO3 (main); start: medium mounts, 600 rev/min, paused; arrows on a printed scale of ±250 N]

**Choose the mounts.** Pick the mounts that keep the floor force under 20 N at 600 rev/min.

What to do:
1. Guess: stiff, medium or soft?
2. Try stiff (160 kN/m), medium (40 kN/m) and soft (25 kN/m), each with dampers of 400 N·s/m.

What to look for: how long the floor arrow is, and how far the weight of the machine squeezes the mounts.

The lab says:
- Soft: "The soft mounts pass 19.1 N, and the weight of the machine squeezes them 39.2 mm."
- Stiff: "These mounts pass 137 N: the machine runs too close to their own frequency, 382 rev/min."
- Medium: "These mounts pass 26.6 N, not yet under 20 N."

| Mounts | ωn (rad/s) | ζ | r | TR | Floor force | Isolation | Squeezed by the weight |
|---|---|---|---|---|---|---|---|
| Stiff, 160 kN/m | 40.0 (382 rev/min) | 0.0500 | 1.57 | 0.686 | 137 N | 31 % | 6.13 mm |
| Medium, 40 kN/m | 20.0 (191 rev/min) | 0.100 | 3.14 | 0.133 | 26.6 N | 87 % | 24.5 mm |
| Soft, 25 kN/m | 15.8 (151 rev/min) | 0.126 | 3.97 | 0.0956 | 19.1 N | 90 % | 39.2 mm |

More: how far the machine sinks against the isolation you get. The quick rule r = √(1 + 1/TR), and how far off it is when there is damping.

The activity is explored once all three mounts have been played.

A worked example opened in the lab shows its own case apart from the activities: "On the stage: the machine of worked example 1." with "Back to the machine of the lesson", and "Press Play to watch it in steady running." Once played it says, for example, "TR = 0.0745: the floor feels 36.7 N of the 493 N shaking force, and the machine swings 0.107 mm." For worked example 3 it also says: "The problem gives no shaking force. The drawing takes 100 N; the share TR does not depend on its size."

---

## 4. Solved problems

Upward is positive. All running is steady.

<!-- block: V04-P001 kind: worked -->
[method M1; lab link; source v04:L133 to L139]

**A machine on mounts.** A machine of 200 kg stands on mounts of total stiffness 320 kN/m and total damping 800 N·s/m. It runs at 1500 rev/min and has an out-of-balance mᵤe of 0.02 kg·m (a small mass mᵤ at a distance e from the axis). Find the shaking force, the transmissibility and the force on the floor.

Given: m = 200 kg; k = 320 kN/m; c = 800 N·s/m; 1500 rev/min; mᵤe = 0.02 kg·m.

1. ω = 1500 × 2π/60 = 157.1 rad/s (25.0 Hz).
2. The shaking force of an out-of-balance is mᵤe ω² = 0.02 × 157.1² = 493 N. (Where this comes from is taught with balancing; here it only gives the size of the force.)
3. ωn = √(320 000/200) = 40.0 rad/s; cc = 2√(k m) = 16 000 N·s/m; ζ = 800/16 000 = 0.0500; r = 157.1/40.0 = 3.93, above √2, so the mounts isolate.
4. 2ζr = 0.393 and 1 − r² = −14.42, so TR = √(1 + 0.393²)/√(14.42² + 0.393²) = 1.074/14.43 = 0.0745.
5. FT = TR × F0 = 0.0745 × 493 = 36.7 N; isolation (1 − 0.0745) × 100 = 93 %.
6. The machine itself: X0 = F0/k = 1.54 mm and MF = 1/14.43 = 0.0693, so it swings 0.107 mm.

Answers: F0 = 493 N; TR = 0.0745; FT = 36.7 N, isolation 93 %; the machine swings 0.107 mm.

A trap: the spring force alone, k X = 34.2 N, leaves out the dampers.

What it means: the mounts keep 93 % of the shaking away from the floor, because the machine runs nearly four times faster than its natural frequency on them.

More: the floor force lags the shaking force by 157.0°.

[fields: F0 (N); TR; FT (N); isolation (%); X (mm)]

<!-- block: V04-P002 kind: worked -->
[method M2; lab link; source v04:L140 to L146]

**Do the mounts help, and does damping help?** The machine of the experiment (100 kg on 40 kN/m) has a shaking force of 200 N. Find the force on the floor at 150 rev/min, at 1.41 times the natural speed, and at 600 rev/min, first with the light damper (400 N·s/m) and then with the heavy one (2000 N·s/m).

Given: m = 100 kg; k = 40 kN/m; F0 = 200 N; c = 400 or 2000 N·s/m.

1. ωn = √(40 000/100) = 20.0 rad/s = 191 rev/min, and √2 × 191 = 270 rev/min.
2. At 150 rev/min r = 0.785, below √2: the mounts make it worse. Light damper (ζ = 0.100): TR = 2.44, so 489 N. Heavy damper (ζ = 0.500): TR = 1.46, so 291 N. Here the heavy damper helps.
3. At 270 rev/min r = √2: TR = 1.00 with either damper; the floor feels the whole 200 N.
4. At 600 rev/min r = 3.14, above √2: light TR = 0.133, 26.6 N, isolation 87 %; heavy TR = 0.350, 70.1 N, isolation 65 %. Here the heavy damper hurts.

Answers: worse at 150 rev/min (489 N and 291 N); no change at 270 rev/min (200 N); better at 600 rev/min (26.6 N and 70.1 N).

What it means: whether the mounts help, and whether damping helps, depends only on which side of 1.41 ωn the machine runs.

[fields: FT at each speed for each damper (N)]

<!-- block: V04-P003 kind: worked -->
[method M3; lab link; source v04:L147 to L153]

**Choose the mounts.** A machine of 80 kg runs at 1500 rev/min. No more than one tenth of its shaking force may reach the floor. Neglecting damping, find the total mount stiffness and how far the machine sinks. Then check with ζ = 0.05.

Given: m = 80 kg; 1500 rev/min; at most TR = 0.1; damping neglected, then ζ = 0.05.

1. ω = 157.1 rad/s and TR = 0.1.
2. With damping neglected, TR = 1/(r² − 1), so r² = 1 + 1/TR = 11 and r = √11 = 3.32.
3. ωn = ω/r = 157.1/3.317 = 47.4 rad/s (7.54 Hz).
4. k = m ωn² = 80 × 47.36² = 179 kN/m.
5. δst = g/ωn² = 9.807/47.36² = 4.37 mm, the same as m g/k.
6. Check with ζ = 0.05 (dampers c = 0.05 × 2√(k m) = 379 N·s/m): 2ζr = 0.332 and TR = √(1 + 0.110)/√(10.0² + 0.110) = 0.105, a little over the target: isolation 89 %, not 90 %.

Answers: k = 179 kN/m; δst = 4.37 mm; with ζ = 0.05, TR = 0.105.

More: with ζ = 0.05 allowed for exactly, r = 3.40, k = 171 kN/m and δst = 4.59 mm.

Traps: r = √(1/TR) gives 197 kN/m; r = 1/TR gives 19.7 kN/m.

What it means: a little damping makes the mounts fall just short of the target, so choose them somewhat softer than the short form says.

[fields: k (kN/m); δst (mm); TR with ζ = 0.05]

<!-- block: V04-P004 kind: worked -->
[method M4; lab link; source v04:L155 to L157]

**An instrument on a moving bench.** An instrument of 2 kg stands on mounts with k = 800 N/m and c = 16 N·s/m. Its bench moves up and down 2 mm at 50 rad/s. Find the motion of the instrument and the stretch of the mounts.

Given: m = 2 kg; k = 800 N/m; c = 16 N·s/m; bench motion Y = 2 mm at 50 rad/s.

1. ωn = √(800/2) = 20.0 rad/s; cc = 80 N·s/m; ζ = 0.200; r = 2.50.
2. 2ζr = 1.00 and 1 − r² = −5.25, so √(5.25² + 1.00²) = 5.34.
3. X/Y = √(1 + 1.00²)/5.34 = 0.265, so X = 0.265 × 2 = 0.529 mm.
4. Z/Y = r²/5.34 = 6.25/5.34 = 1.17, so Z = 2.34 mm, more than the bench moves.
5. The force in the mounts is m ω² X = 2 × 50² × 0.000529 = 2.65 N.

Answers: X = 0.529 mm; Z = 2.34 mm; force in the mounts 2.65 N.

A trap: Z = 2 − 0.529 = 1.47 mm subtracts the sizes of two motions that are not in step: the instrument lags the bench by 124° and the stretch lags it by 169°.

What it means: the instrument is kept still, but its mounts must have room to stretch by more than the bench moves.

[fields: X (mm); Z (mm); force (N)]

<!-- block: V04-P005 kind: practice -->
[method M1; source v04:L158 to L162]

**Mounts that isolate.** A machine of 50 kg on mounts with k = 180 kN/m and c = 600 N·s/m runs at 1440 rev/min with a shaking force of 300 N. Find TR, the force on the floor and the isolation.

Hints:
1. Turn rev/min into rad/s: ω = 1440 × 2π/60.
2. r is above √2, so the mounts isolate. Use the TR formula, not MF.

Solution: ω = 151 rad/s (24.0 Hz); ωn = 60.0 rad/s; cc = 6000 N·s/m; ζ = 0.100; r = 2.51; TR = 0.210; FT = 62.9 N; isolation 79 %; the machine swings 0.312 mm.

Feedback on common slips:
- 56.2 N: "That is the spring part only. The floor feels the damper part too."

<!-- block: V04-P006 kind: practice -->
[method M2; source v04:L163 to L167, L431]

**The same machine, slower.** The machine of the last problem is run at 720 rev/min with the same 300 N. Do the mounts help?

Hints:
1. Find 1.41 ωn in rev/min and compare.
2. Below that speed TR is more than 1.

Solution: ω = 75.4 rad/s; r = 1.26, below √2 (√2 ωn = 84.9 rad/s, 810 rev/min); TR = 1.63; FT = 490 N. The mounts make it worse: the floor feels 1.63 times the shaking force, and the machine swings 2.64 mm.

Feedback on common slips:
- "They help": "720 rev/min is below 1.41 times the natural speed, 810 rev/min, so TR is more than 1."

<!-- block: V04-P007 kind: practice -->
[method M3; source v04:L168 to L170]

**How soft?** A machine of 120 kg runs at 960 rev/min and needs 85 % isolation. Neglecting damping, find the total mount stiffness and how far the machine sinks. What isolation do you get if those mounts have ζ = 0.08?

Hints:
1. 85 % isolation means TR = 0.15.
2. r = √(1 + 1/TR), then ωn = ω/r and k = m ωn².

Solution: ω = 101 rad/s; r = 2.77; ωn = 36.3 rad/s; k = 158 kN/m; δst = 7.44 mm. With ζ = 0.08: TR = 0.164, isolation 84 %, just short of 85 %.

More: allowing for ζ = 0.08 exactly gives r = 2.89, k = 146 kN/m and δst = 8.08 mm.

Feedback on common slips:
- TR taken as 0.85: "TR is the share that gets through, 0.15, not the 0.85 that is stopped."

<!-- block: V04-P008 kind: practice -->
[method M4; source v04:L171 to L174]

**A floor that shakes.** An instrument of 5 kg on mounts with k = 4500 N/m and c = 60 N·s/m stands on a floor that moves 1.5 mm at 12 Hz. Find the motion of the instrument and the stretch of the mounts.

Hints:
1. 12 Hz is 75.4 rad/s.
2. X/Y is TR, and Z/Y = r² × MF.

Solution: ω = 75.4 rad/s; ωn = 30.0 rad/s; ζ = 0.200; r = 2.51; X/Y = 0.262, so X = 0.393 mm; Z/Y = 1.17, so Z = 1.75 mm; force in the mounts 11.2 N.

Feedback on common slips:
- 1.11 mm: "That is 1.5 minus the instrument's motion, but the two are not in step. Use Z/Y = r² × MF."

---

## 5. Assessment

Eight new questions, two for each aim. Try, check, ask for a hint, try again.

<!-- block: V04-P101 kind: item -->
[LO1; answer rule SSOT 3.6; source v04:L177 to L182]

A machine of 150 kg on mounts of 600 kN/m with dampers of 1200 N·s/m runs at 1800 rev/min with a shaking force of 400 N. Find TR, the force on the floor and the isolation.

Answer boxes: TR; FT (N); isolation (%).
Answer: TR = 0.135; FT = 54.2 N; isolation 86 %. (ω = 188 rad/s, ωn = 63.2 rad/s, ζ = 0.0632, r = 2.98.)

Hints:
1. r = ω/ωn and ζ = c/(2√(k m)).
2. TR = √(1 + (2ζr)²)/√((1 − r²)² + (2ζr)²).

Feedback:
- 50.7 N: "That is the spring part only: the floor feels the damper part too."
- 14 %: "That is TR as a percentage. Isolation is 1 − TR, here 86 %."
- Otherwise: "Find ωn and ζ, then r, then TR."

After a correct answer: TR = 0.135, so the floor feels 0.135 × 400 = 54.2 N.

<!-- block: V04-P102 kind: item -->
[LO1; answer rule SSOT 3.6; source v04:L183 to L188]

A machine of 60 kg on mounts of 96 kN/m with dampers of 480 N·s/m is shaken by 250 N at 15 Hz. Find TR and the force on the floor.

Answer boxes: TR; FT (N).
Answer: TR = 0.242; FT = 60.4 N. (Isolation 76 %; ω = 94.2 rad/s, ωn = 40.0 rad/s, ζ = 0.100, r = 2.36.)

Hints:
1. Turn 15 Hz into rad/s first.
2. Then r = ω/ωn.

Feedback:
- 291 N, or TR 1.16: "15 Hz is 94.2 rad/s, not 15 rad/s."
- Otherwise: "Check that ω is in rad/s."

After a correct answer: r = 94.2/40 = 2.36, above √2, so the mounts isolate.

<!-- block: V04-P103 kind: item -->
[LO2; marked exactly; source v04:L189 to L194, L432]

A machine of 40 kg on mounts of 36 kN/m with dampers of 240 N·s/m can run at 180, 300, 420 or 900 rev/min. At which speeds do the mounts reduce the force on the floor?

Answer boxes: tick each speed.
Answer: 420 and 900 rev/min only (TR = 0.879 and 0.133). At 180 and 300 rev/min they make it worse (TR = 1.63 and 4.43). The natural speed is 286 rev/min and the crossover 405 rev/min.

Hints:
1. Find the natural speed and multiply by 1.41.
2. The mounts help only above that speed.

Feedback:
- 300 rev/min ticked: "300 rev/min is just above the natural speed, 286 rev/min, where the floor feels 4.43 times the force. The mounts help only above 1.41 times it, 405 rev/min."
- Otherwise: "Compare each speed with 405 rev/min."

After a correct answer: the mounts help only above 1.41 times the natural speed.

<!-- block: V04-P104 kind: item -->
[LO2; marked exactly; source v04:L195 to L197]

The same machine can have mounts with ζ = 0.05 or ζ = 0.3. Which passes less force at r = 3? Which passes less at r = 1?

Answer boxes: for r = 3 and r = 1 (choice of ζ = 0.05 or 0.3).
Answer: at r = 3 the lighter damping (TR = 0.130 against 0.251); at r = 1 the heavier damping (TR = 1.94 against 10.0).

Hints:
1. Compare r with √2.
2. Above √2 more damping passes more force.

Feedback:
- The heavier chosen at r = 3: "Above 1.41 times the natural frequency more damping passes more force: 0.251 against 0.130."
- Otherwise: "Decide which side of √2 each value of r is on."

After a correct answer: damping helps below √2 and hurts above it.

<!-- block: V04-P105 kind: item -->
[LO3; answer rule SSOT 3.6; source v04:L198, L199]

A machine of 250 kg runs at 1200 rev/min and needs 90 % isolation. Neglecting damping, find the total mount stiffness and how far the machine sinks.

Answer boxes: k (kN/m); δst (mm).
Answer: k = 359 kN/m; δst = 6.83 mm. (ω = 126 rad/s, r = 3.32, ωn = 37.9 rad/s.)

Hints:
1. 90 % isolation means TR = 0.1, and r = √(1 + 1/TR).
2. ωn = ω/r, k = m ωn² and δst = g/ωn².

Feedback:
- 395 kN/m: "r = √(1 + 1/TR), not √(1/TR)."
- 1870 kN/m: "TR is the share that gets through, 0.1, not the 0.9 that is stopped."
- Otherwise: "Find r from TR first, then ωn."

After a correct answer: r = √11 = 3.32, so ωn = 37.9 rad/s and k = 359 kN/m.

<!-- block: V04-P106 kind: item -->
[LO3; answer rule SSOT 3.6; source v04:L200, L201]

A machine sinks 5 mm when it is set on its mounts. It runs at 1000 rev/min. Neglecting damping, what isolation do the mounts give?

Answer box: isolation (%).
Answer: 78 %. (ωn = √(g/δst) = 44.3 rad/s, r = 2.36, TR = 0.218.)

Hints:
1. ωn = √(g/δst), with δst in metres.
2. TR = 1/(r² − 1), and isolation = (1 − TR) × 100 %.

Feedback:
- 98 %: "ωn = √(g/δst): the g, 9.81 m/s², was left out."
- 76 %: "That uses ζ = 0.1. The question says to neglect damping."
- Otherwise: "Use δst in metres."

After a correct answer: the static sink alone gives the natural frequency.

<!-- block: V04-P107 kind: item -->
[LO4; answer rule SSOT 3.6; the choice marked exactly; source v04:L202 to L205]

An instrument of 3 kg on mounts with k = 2700 N/m and c = 36 N·s/m stands on a bench that moves 1 mm at 20 Hz. Find the motion of the instrument and the stretch of the mounts. Which of the two sets the gap needed between the instrument and the bench?

Answer boxes: X (mm); Z (mm); choice (X or Z).
Answer: X = 0.117 mm; Z = 1.06 mm; the gap is set by the stretch Z. (ω = 126 rad/s, ωn = 30.0 rad/s, ζ = 0.200, r = 4.19, X/Y = 0.117, Z/Y = 1.06.)

Hints:
1. X/Y = TR.
2. Z/Y = r² × MF, and the gap between instrument and bench changes by z.

Feedback:
- Z = 0.883 mm: "The bench and the instrument are not in step: use Z/Y = r² × MF, not 1 − X/Y."
- "The gap is set by X": "The gap changes by the stretch z, which is the difference of the two motions."
- Otherwise: "Find X/Y = TR, then Z/Y = r² × MF."

After a correct answer: the instrument hardly moves but its mount takes up the floor's motion.

<!-- block: V04-P108 kind: item -->
[LO4; answer rule SSOT 3.6; source v04:L206 to L209]

An instrument of 1.5 kg on mounts with k = 600 N/m and c = 12 N·s/m stands on a floor that moves 3 mm at 15 rad/s. Find the motion of the instrument and the stretch of the mounts.

Answer boxes: X (mm); Z (mm).
Answer: X = 5.90 mm; Z = 3.18 mm. (ωn = 20.0 rad/s, ζ = 0.200, r = 0.750, X/Y = 1.97, Z/Y = 1.06.) Below 1.41 times the natural frequency the instrument moves more than the floor.

Hints:
1. r is below √2: will X be more or less than Y?
2. X/Y = TR and Z/Y = r² × MF.

Feedback:
- Z = 2.90 mm: "X and Y are not in step: Z/Y = r² × MF."
- Otherwise: "Find r first, then TR and r² × MF."

After a correct answer: below 1.41 ωn the mounts amplify the floor's motion.

---

## 6. Recap

<!-- block: V04-RC1 kind: recap -->
[the four recall questions are for objectives LO1, LO2, LO3, LO4, in that order]
[route summary]

**Take-away.** Mounts keep a machine's shaking from the floor only when it runs faster than 1.41 times the natural frequency of the machine on its mounts. Softer mounts isolate better and let the machine sink further; damping helps through resonance and costs a little at running speed.

**Ideas.**
- The floor gets the spring push and the damper push, a quarter of a cycle apart.
- TR = FT/F0 is the share that gets through; isolation is (1 − TR) × 100 %.
- Every curve passes through r = √2, TR = 1.
- Below √2 the mounts make things worse; above it they isolate, and damping costs a little.
- Above √2, softer mounts isolate better, and the weight squeezes them further.
- A moving floor: X/Y is the same TR, but the stretch Z/Y is a different curve.

**Formulas.**

| Quantity | Formula | When it holds |
|---|---|---|
| Transmissibility | TR = FT/F0 = √(1 + (2ζr)²)/√((1 − r²)² + (2ζr)²) | steady running |
| Force on the floor | FT = X √(k² + (cω)²), not k X | steady running |
| Crossover | TR = 1 at r = √2 | any damping |
| Isolation | (1 − TR) × 100 % | r > √2 only |
| Choosing mounts | TR = 1/(r² − 1), r = √(1 + 1/TR); ωn = ω/r; k = m ωn²; δst = g/ωn² | damping neglected, r above 1 |
| Moving floor | X/Y = TR; Z/Y = r² × MF | floor moving Y sin ωt |

**Mistakes to avoid.**
- Wrong: any spring mount reduces the force. Right: only above 1.41 times the natural frequency.
- Wrong: more damping always helps. Right: above 1.41 ωn it passes more.
- Wrong: stiffer mounts pass less shaking. Right: for a machine running well above its natural frequency on the mounts, softer mounts isolate better.
- Wrong: a still instrument means a mount that hardly stretches. Right: the mount takes up the floor's motion.
- Wrong: the floor force is the spring force. Right: the damper pushes too.

**Use it.** Choosing mounts for a pump, a fan or a compressor from its mass and running speed; protecting a sensitive instrument from a floor that shakes. Where a machine's shaking force comes from is taught with balancing; this topic shows what reaches the floor.

**Limits.** A shaking force of fixed size at every speed (a real out-of-balance force grows with the square of the speed); steady running only, so the force while the machine runs up through resonance is not computed; ideal mounts and a rigid floor; one direction of motion. Nothing here says anything about comfort, noise, wear or safety.

**Recall.**
- TR = 0.133 and the shaking force is 200 N. What reaches the floor? Answer: 26.6 N.
- A machine runs at 1.2 times its natural frequency on its mounts. Do the mounts help? Answer: no.
- You need more isolation at the same speed: stiffer or softer mounts? Answer: softer.
- Far above resonance, what does Z/Y tend to? Answer: 1.

**Next topic.** Two-degree-of-freedom vibration: two masses, two natural frequencies, and the absorber.

---

## Figure briefs

All figures are original drawings or traces from the model in the style of the Experiment stage. Each has a text alternative.

<!-- block: V04-FIG1 kind: figure -->
**The machine on its mounts.** Drawn vertically: the machine as a block standing on one spring and one damper (the four mounts drawn as one, labelled "4 mounts, 40 kN/m and 400 N·s/m in all"), the floor below; an arrow on the machine labelled "shaking force", an arrow under the mounts labelled "force on the floor"; an x axis upward with zero at rest; labels "100 kg" and "40 kN/m".
Text alternative: "A 100 kg machine stands on mounts on a floor. A shaking force acts on the machine up and down, and the mounts pass a force to the floor."

<!-- block: V04-FIG2 kind: figure -->
**Spring and damper pushes.** Spring force, damper force and floor force against time over one cycle at 600 rev/min, on one scale.
Text alternative: "The spring part peaks at 22.5 N and the damper part at 14.1 N, a quarter of a cycle apart. Their sum, the floor force, peaks at 26.6 N."

<!-- block: V04-FIG3 kind: figure -->
**The transmissibility curve.** TR from 0 to 6 against r from 0 to 4 for ζ = 0.1, with the lines TR = 1 and r = √2 and the region below TR = 1 beyond r = √2 shaded "isolation"; a second labelled copy shows the three regions.
Text alternative: "TR starts near 1, rises to about 5 near the natural frequency, passes through 1 at 1.41 times it, and falls towards zero."

<!-- block: V04-FIG4 kind: figure -->
**Every curve crosses.** Curves for ζ = 0, 0.1, 0.2 and 0.5 through the point (√2, 1).
Text alternative: "Curves for different dampers all pass through TR = 1 at 1.41 times the natural frequency."

<!-- block: V04-FIG5 kind: figure -->
**The price of damping.** The curves for ζ = 0.1 and 0.5 with marks at 191 and 600 rev/min.
Text alternative: "The heavier damper gives the lower curve near the natural frequency and the higher curve beyond 1.41 times it."

<!-- block: V04-FIG6 kind: figure -->
**Sinking against isolation.** Static deflection against isolation for the three mounts.
Text alternative: "Stiff mounts sink 6.13 mm and give 31 % isolation; medium 24.5 mm and 87 %; soft 39.2 mm and 90 %."

<!-- block: V04-FIG7 kind: figure -->
**A moving floor.** An instrument on its mounts on a moving bench, with y (bench) and x (instrument) marked.
Text alternative: "An instrument on spring mounts on a bench that moves up and down."

<!-- block: V04-FIG8 kind: figure -->
**Motion and stretch.** X/Y and Z/Y against r for ζ = 0.2 on one pair of axes.
Text alternative: "X/Y starts at 1, rises near the natural frequency and falls towards zero. Z/Y starts at zero and settles at 1."
