# V02 Free damped vibration: lesson manuscript

<!-- Content version 0.3, draft. Phase B of `docs/PARALLEL_AUTHORING.md`, written on the owner's instruction of 24 December 2026 ("resume the task and finish fully"). Not reviewed by faculty; no source was opened (SSOT 1.4). The design, every number and every answer rule are in `../SSOT.md` revision 0.3; every number below is printed by `../reference/v02_reference.py` (output `../reference/v02_reference_output.txt`).

How to read this file. Each block starts with a marker comment of the form `block: ID kind: ...`. The marker and the short lines in square brackets that follow it (`[fields]`, `[answer rule]`, `[source]`) are notes for the people who will move the text into `lesson.ts` and `content.ts`; they are not learner text. Everything else is learner text. Right is positive in every problem. -->

---

## 1. Overview

<!-- block: V02-OV1 kind: overview -->
[route intro; figure V02-FIG1; prior: V01]

**Question.** How much damping stops the mass soonest?

The pointer of a spring scale has to settle quickly, or you cannot read it. A door must close without banging back and forth. A car's shock absorber stops the body bouncing after a bump. In each case something takes the energy out of the motion, and the question is how strongly it should do it.

**Guess first.** You will try three dampers: a light one, a heavy one and one in between, called the critical damper. Which do you think brings the mass back to rest soonest? Write your guess down. The experiment will show you.

**Before you start.** In Free undamped vibration the mass swung for ever, 0.314 s a swing. Here a damper is added: the same mass, the same spring, and something that slows the motion.

**You will be able to:**
- find the critical damping coefficient and the damping ratio, say which of the three kinds of motion you have, and find the damped frequency and period;
- work out the damping of a real system from two tops of its trace;
- say how high each top of a lightly damped motion will be, and how many swings it takes to fall to a given fraction;
- compare how a light, a critical and a heavy damper bring the mass back to rest, and say which of them swing past the centre.

About 45 minutes.

<!-- block: V02-SCOPE kind: scope -->
The damper here pushes back with a force that grows exactly with speed. The spring has no mass, and there is no dry friction. Real damping can be different. The numbers belong to this ideal model; they are not measurements.

<!-- block: V02-SYM kind: symbols -->
| Symbol | Meaning | Unit |
|---|---|---|
| m, k | mass of the block, stiffness of the spring | kg, N/m |
| c | damping coefficient: the force for each metre per second | N·s/m |
| cc | critical damping coefficient | N·s/m |
| ζ (zeta) | damping ratio c/cc | none |
| x, v | position and velocity, right positive | m (mm), m/s |
| x0, v0 | where the block is and how fast it moves when let go | m, m/s |
| ωn | natural angular frequency, with no damper | rad/s |
| ωd | damped angular frequency | rad/s |
| Td | damped period: the time between two tops on the same side | s |
| δ (delta) | logarithmic decrement | none |
| x1, x2, ... | heights of successive tops | m (mm) |

---

## 2. Concepts

<!-- block: V02-C1 kind: concept -->
[title: What a damper does; figure V02-FIG2]

**Gist.** A damper pushes against the motion, and the faster the mass moves, the harder it pushes.

Think of a piston moving in oil. Push it slowly and it gives way easily. Push it quickly and it resists hard. The force of an ideal damper is c v, always pointing against the velocity: to the left while the block moves right, to the right while it moves left. When the block is still for an instant, the damper pushes with no force at all.

Because the damper's force always points against the motion, it takes energy out of the swing and turns it into heat. So the swing gets smaller.

**Equation.** damper force = −c v

**A note.** A negative value of c would push the mass along and make each swing bigger than the last. That is not a damper, so the lab does not allow it.

**Quick check.** Where in the swing does the damper push hardest?
- (a) At the ends of the swing. Reply: Not quite. At the ends the block stops for an instant, so the damper pushes with no force.
- (b) At the centre. Reply: Right. The block is fastest there, and the damper force grows with speed.
- (c) It pushes equally hard everywhere. Reply: Not quite. The force is c v, so it follows the speed.

<!-- block: V02-C2 kind: concept -->
[title: Light damping: each top a fixed fraction; figure V02-FIG3 part 1]

**Gist.** With a light damper the mass still swings, but each top is a fixed fraction of the one before.

Fit a light damper, 10 N·s/m, to the rig of 2.50 kg and 1000 N/m, pull it 20 mm and let go. The tops on the starting side are 20.0, 10.6, 5.66 and 3.01 mm. Each is 0.532 of the one before.

Notice what is not the same: the fall in millimetres. From the first top to the second it falls 9.36 mm; from the second to the third, 4.98 mm; then 2.65 mm. It is the fraction that stays fixed, not the number of millimetres.

**Equation.** each top = (top before) × 0.532 for this rig

**Quick check.** The first fall is about 9 mm. Will the next fall also be about 9 mm?
- (a) Yes, the same fall every time. Reply: Not quite. The next fall is only about 5 mm.
- (b) No, it will be smaller, about 5 mm. Reply: Right. Each top is a fixed fraction of the one before, so the falls get smaller too.
- (c) No, it will be bigger. Reply: Not quite. The swing shrinks, so the falls shrink as well.

<!-- block: V02-C3 kind: concept -->
[title: Critical damping and the damping ratio]

**Gist.** There is one damper that only just stops the swinging. It is the critical damper.

A very light damper lets the mass swing many times. A very heavy damper lets it creep back with no swing. Between them is the critical damper, the smallest damper with no swing past the centre when the mass is let go from rest. Its coefficient is

cc = 2√(k m).

It depends on both the mass and the spring. A heavier mass on the same spring needs a bigger critical damper, and so does a stiffer spring.

The damping ratio says how big your damper is compared with the critical one:

ζ = c/cc.

For the rig, cc = 2√(1000 × 2.5) = 100 N·s/m, so the 10 N·s/m damper has ζ = 0.1.

Because ωn = √(k/m), the same critical damper can also be written cc = 2 m ωn.

**Equations.** cc = 2√(k m) = 2 m ωn; ζ = c/cc

**Quick check.** You keep the spring and use a mass four times as heavy. What happens to the critical damper?
- (a) It stays the same. Reply: Not quite. cc depends on the mass as well as the spring.
- (b) It becomes twice as big, 200 N·s/m for this rig. Reply: Right. cc grows with √m.
- (c) It becomes four times as big. Reply: Not quite. The mass is under a square root, so four times the mass gives twice the damper.

<!-- block: V02-C4 kind: concept -->
[title: The three regimes side by side; figure V02-FIG4]

**Gist.** Below critical the mass swings and dies away. At critical or above it comes back without swinging, but above critical it comes back more slowly.

- **Under-damped** (ζ < 1): the mass swings past the centre again and again, each swing smaller.
- **Critically damped** (ζ = 1): it comes back without a swing past the centre.
- **Over-damped** (ζ > 1): it also comes back without a swing, but the heavy damper slows it all the way in.

**Where the mass is.** Each formula gives the position x at time t for a mass that starts at x0 with velocity v0. It is the one motion that obeys m x″ + c x′ + k x = 0 from that start.

- Under-damped: x = e^(−ζωn t) [x0 cos ωd t + ((v0 + ζωn x0)/ωd) sin ωd t], where ωd = ωn √(1 − ζ²) is the damped angular frequency. The cosine and sine swing the mass and the exponential shrinks the swing.
- Critically damped: x = [x0 + (v0 + ωn x0) t] e^(−ωn t).
- Over-damped: x = C1 e^(s1 t) + C2 e^(s2 t), where s1 = −ωn (ζ − √(ζ² − 1)), s2 = −ωn (ζ + √(ζ² − 1)), C1 = (v0 − s2 x0)/(s1 − s2) and C2 = (s1 x0 − v0)/(s1 − s2). Two dying parts add up; the one with s1 dies more slowly.

Time the three dampers on the rig, released from 20 mm. Measure how long until the mass stays within 1 mm of rest for good. The light damper (10 N·s/m) takes 1.45 s, the critical damper (100 N·s/m) takes 0.237 s, and the heavy damper (200 N·s/m) takes 0.573 s.

**Watch out.** More damping is not always sooner: above critical, more damping is slower.

**Watch out.** Critical damping does not mean the mass cannot cross the centre. If you throw it hard toward the centre it can cross once, though it does not swing back and forth.

**Quick check.** Will the heaviest damper bring the mass back soonest?
- (a) Yes, more damping stops it faster. Reply: Not quite. Beyond critical, the damper holds the mass back and the return is slower.
- (b) No, the critical damper is quicker than the heavy one. Reply: Right. 0.237 s against 0.573 s for this rig.
- (c) All dampers take the same time. Reply: Not quite. The three traces reach the 1 mm band at very different times.

<!-- block: V02-C5 kind: concept -->
[title: The damped frequency, and how little it differs; figure V02-FIG3 part 2]

**Gist.** A damped mass swings a little more slowly, but for light damping the difference is very small.

With damping the angular frequency of the swing is

ωd = ωn √(1 − ζ²), and the damped period is Td = 2π/ωd.

For the rig with ζ = 0.1, ωd is 19.9 rad/s instead of 20.0 rad/s, only 0.501 % lower. One swing takes 0.316 s instead of 0.314 s. The damper mostly changes how fast the swing dies, not how fast the mass swings. Only when ζ is large does the frequency drop much; at ζ = 0.5 it is 13.4 % lower.

**Equations.** ωd = ωn √(1 − ζ²); Td = 2π/ωd (for ζ < 1)

**Quick check.** With a light damper (ζ = 0.1), does one swing take much longer, a little longer, or the same time as with no damper?
- (a) Much longer. Reply: Not quite. The change is about half of one per cent.
- (b) A little longer. Reply: Right. 0.316 s instead of 0.314 s.
- (c) Exactly the same time. Reply: Not quite. It is very close, but the damped swing is slightly longer.

<!-- block: V02-C6 kind: concept -->
[title: The logarithmic decrement: damping from two tops; figure V02-FIG5]

**Gist.** Measure two tops on a trace, and you can work out the damping.

Since each top is the same fraction of the one before, the natural logarithm of the ratio of two successive tops is a fixed number. It is called the logarithmic decrement:

δ = ln(x1/x2).

If the two tops are n whole cycles apart, divide by n:

δ = (1/n) ln(x_i/x_(i+n)).

From δ you get the damping ratio:

ζ = δ/√(4π² + δ²).

For light damping a short form is close: ζ ≈ δ/2π. For the rig with a 16 N·s/m damper, the true value is ζ = 0.160 and the short form gives 0.162. When the damping is heavier, the short form is further out.

**Equations.** δ = (1/n) ln(x_i/x_(i+n)); ζ = δ/√(4π² + δ²)

**Quick check.** You measure two tops two cycles apart. Is δ the log of their ratio, or half of it?
- (a) The log of their ratio. Reply: Not quite. That is for two tops one cycle apart.
- (b) Half of the log of their ratio. Reply: Right. δ = (1/2) ln(x1/x3).
- (c) Twice the log of their ratio. Reply: Not quite. Each cycle shares the log, so you divide by 2.

<!-- block: V02-C7 kind: concept -->
[title: Where the decrement cannot be used; figure V02-FIG6]

**Gist.** The decrement needs two tops. With critical or heavier damping there are none to compare.

If ζ is 1 or more, the mass does not swing, so there is no second top and δ is not defined. The short form also gets worse as the damping grows: at ζ = 0.3 it is 4.83 % too high. For such damping use the exact formula, or measure the motion another way.

**Quick check.** Could you measure the damping of the heavy damper (200 N·s/m) with two tops?
- (a) Yes, with more care. Reply: Not quite. The mass never swings past the centre, so there is no second top.
- (b) No, there are no tops to compare. Reply: Right. The decrement needs an under-damped motion.
- (c) Yes, with the short form. Reply: Not quite. The short form also needs two tops.

---

## 3. Experiment

<!-- block: V02-A001 kind: activity -->
[objective LO3 (main), LO2; start: paused, damper 10 N·s/m, block held at +20 mm, empty time axis 0 to 1.571 s, ±25 mm, gridlines every 5 mm]

**Watch it die away.**

What you see: the rig from the last topic, 2.50 kg on 1000 N/m, now with a damper beside the spring, and an empty graph.

What to do:
1. Guess: will each top be a fixed fraction of the last, or fall by the same number of millimetres, or follow no pattern?
2. Pull the block 10 mm or 20 mm (or drag it, at most 20 mm) and press Play.
3. Watch the top of each swing on the starting side.

What to look for: the dots on the tops get lower quickly at first, then more slowly.

The lab says: "Each top is 0.532 of the one before: just over half."

If you choose no pull: "The mass was not pulled or pushed, so it stays at rest." If you drag past 20 mm: "The pull stops at 20 mm on this rig."

More: tops 20.0, 10.6, 5.66 and 3.01 mm for a 20 mm pull; the ratio and δ = 0.631; the curve through the tops; "Is the fall the same number of millimetres each time?" "No: 9.36 mm, then 4.98 mm, then 2.65 mm. The fraction stays the same."

The activity is explored once you have released the mass and seen the fourth top. Nothing is marked.

<!-- block: V02-A002 kind: activity -->
[objective LO4 (main), LO1; start: paused, Light, block at +20 mm, same axes]

**Try three dampers.**

What to do:
1. Guess which of the three will bring the mass back soonest.
2. Choose Light (10 N·s/m) and press Play. Then choose Critical (100 N·s/m), then Heavy (200 N·s/m). The two latest traces stay on the graph.

What to look for: a thin band marked "within 1 mm". Watch which trace enters the band and stays there first.

The lab says, for each:
- Light: "With the light damper the mass swings past the centre again and again, and stays within 1 mm of rest only after 1.45 s."
- Critical: "With the critical damper the mass comes back without swinging past the centre, and stays within 1 mm of rest after 0.237 s."
- Heavy: "With the heavy damper the mass creeps back, and stays within 1 mm of rest only after 0.573 s."
- After all three: "The critical damper brought the mass back soonest of the three: 0.237 s, against 1.45 s and 0.573 s."

More: the three traces together; ζ = 0.1, 1 and 2; the card **Just under critical**: "With 70 N·s/m (ζ = 0.700) the mass swings 0.920 mm past the centre, less than the 1 mm band, and is within 1 mm of rest from 0.145 s, sooner than with the critical damper. Critical damping is the least damping with no swing past the centre." A table of the times for damping ratios from 0.1 to 2.

The activity is explored once all three dampers have been played.

<!-- block: V02-A003 kind: activity -->
[objective LO2; start: paused, damper 16 N·s/m, block at +20 mm, same axes; the whole trace is drawn before marks can be placed]

**Measure the damping.**

The trace has dots on tops 1 to 4: 20.0, 7.22, 2.61 and 0.942 mm.

What to do:
1. Tap two of the dots, or choose them from the list.
2. Count how many whole cycles lie between them.
3. Press Compare.

The lab says: "Tops {i} and {j} are {n} cycles apart: δ = ln(x_i/x_j)/n = 1.02, so the damping ratio is 0.160, the model's value."

If you mark only one dot: "Mark a second top." If you mark the same dot twice: "Choose two different tops."

More: δ = 1.018; ζ = δ/√(4π² + δ²) = 0.160; the short form δ/2π gives 0.162, 1.31 % high.

The activity is explored once you have compared two different tops.

---

## 4. Solved problems

Right is positive. Every mass is released from rest unless stated.

You can also tap the dots on the graph: the first tap marks the first top, the second the second, and a third starts again.

A solved problem can put its own block on the rig (worked examples 1 and 3, and practice problems 1 and 3, these only after a right answer or a shown solution). The instruction then reads "Press Play to let this block go.", and the lab says "On the rig: the block of worked example 1. Reset this brings back the rig of the lesson." (with "with the pull drawn to a smaller scale" where the pull is bigger than the rig's). After one watched run it says one of: "With this damper each top is {r} of the one before, and the block stays within {b} mm of rest for good after {t} s.", "With this damper the block comes back without swinging past the centre, and stays within {b} mm of rest for good after {t} s." or "Thrown toward the centre, the block passes it once, goes {x} mm past it, and stays within {b} mm of rest for good after {t} s." The link reads "Try it in the lab".

An activity that has been explored is marked "Explored" on its button.

<!-- block: V02-P001 kind: worked -->
[methods M1, M3, M5; lab link; source v02:L143 to L150]

**A block with a damper.** A block of 4 kg on a spring of 2500 N/m with a damper of 40 N·s/m is pulled 10 mm to the right and let go. Find cc, ζ, the kind of motion, ωd, Td, δ, the position after one and after two damped periods, and the position at 0.10 s.

Given: m = 4 kg; k = 2500 N/m; c = 40 N·s/m; x0 = 10 mm to the right, let go at rest.

1. **Natural frequency** (as in Free undamped vibration): ωn = √(k/m) = √(2500/4) = 25.0 rad/s.
2. **Critical damper and damping ratio:** cc = 2√(k m) = 2√(2500 × 4) = 200 N·s/m. ζ = c/cc = 40/200 = 0.200. Since ζ < 1 it is under-damped: it swings.
3. **Damped frequency and period:** ωd = ωn √(1 − ζ²) = 25 × √0.96 = 24.5 rad/s. Td = 2π/ωd = 0.257 s.
4. **Decrement:** δ = 2πζ/√(1 − ζ²) = 1.257/0.9798 = 1.283. Each top is e^(−δ) = 0.277 of the last, so the top ratio is 3.61.
5. **Tops:** the mass is let go at rest, so the top n whole cycles after release is at t = n Td, with height x0 e^(−nδ). After one period x = 10 × 0.2773 = 2.77 mm. After two, x = 0.769 mm.
6. **At 0.10 s:** ζωn t = 0.5 and e^(−0.5) = 0.6065. ωd t = 2.449 rad, cos = −0.7699, sin = 0.6382. (v0 + ζωn x0)/ωd = (0 + 5 × 10 mm)/24.49 = 2.041 mm.
   x = 0.6065 × (10 × (−0.7699) + 2.041 × 0.6382) = −3.88 mm, that is 3.88 mm left of rest.

Answers: cc = 200 N·s/m; ζ = 0.200, under-damped; ωd = 24.5 rad/s; Td = 0.257 s; δ = 1.28; 2.77 mm; 0.769 mm; −3.88 mm.

What it means: after two swings less than a tenth of the pull is left.

[fields: cc; ζ; regime (choice); ωd; Td; δ; x(Td) mm; x(2Td) mm; x(0.10 s) mm signed. Answer rule SSOT 3.6]

<!-- block: V02-P002 kind: worked -->
[method M2; no lab link; source v02:L151 to L155]

**Damping from a recorded trace.** On a trace, a top of 12.0 mm is followed four whole cycles later by a top of 3.0 mm on the same side. The damped period is 0.25 s and the mass is 3 kg. Find δ, ζ, the stiffness and the damping coefficient.

Given: a top of 12.0 mm and, four whole cycles later, a top of 3.0 mm; Td = 0.25 s; m = 3 kg.

1. **Decrement:** δ = (1/n) ln(x_i/x_(i+n)) = ¼ ln(12/3) = ¼ ln 4 = 0.347.
2. **Damping ratio:** ζ = δ/√(4π² + δ²) = 0.3466/6.2927 = 0.0551. The short form δ/2π = 0.0552 is close, because the damping is light.
3. **Frequencies:** ωd = 2π/Td = 25.1 rad/s; ωn = ωd/√(1 − ζ²) = 25.2 rad/s.
4. **Stiffness and damper:** k = m ωn² = 3 × 25.17² = 1901 N/m; cc = 2√(k m) = 151 N·s/m; c = ζ cc = 8.32 N·s/m.

Answers: δ = 0.347; ζ = 0.0551 (0.0552 also accepted); k = 1901 N/m; c = 8.32 N·s/m. A run with these values gives a fourth-cycle top of 3.000 mm and a period of 0.2500 s.

What it means: two tops and the period are enough to find the spring and the damper of a rig you cannot take apart.

[fields: δ; ζ; k N/m; c N·s/m]

<!-- block: V02-P003 kind: worked -->
[method M3; no lab link; source v02:L156 to L163]

**How many swings?** A block of 0.5 kg on 1250 N/m with a damper of 2.5 N·s/m is pulled 25 mm and let go. Find ζ, δ, the height of the top four whole cycles after release and when it occurs, and the number of whole cycles before the tops are below 5 mm.

Given: m = 0.5 kg; k = 1250 N/m; c = 2.5 N·s/m; x0 = 25 mm, let go at rest.

1. ωn = √(1250/0.5) = 50.0 rad/s; cc = 2√(1250 × 0.5) = 50.0 N·s/m; ζ = 0.0500.
2. δ = 2π × 0.05/√(1 − 0.0025) = 0.315 (the short form gives 0.314). Each top is 0.730 of the last.
3. Td = 2π/ωd = 0.126 s. Four whole cycles after release is t = 4Td = 0.503 s, and the height there is 25 e^(−4 × 0.3146) = 7.10 mm.
4. 5 mm is one fifth of 25 mm. We need e^(−nδ) < 1/5, so n > ln 5/δ = 5.12. So 6 whole cycles: after 5 the top is still 5.19 mm, after 6 it is 3.79 mm.

Answers: ζ = 0.0500; δ = 0.315; 7.10 mm at 0.503 s; 6 cycles.

What it means: a lightly damped mass keeps swinging for many cycles. It takes six before the tops are below one fifth of the pull.

A wrong way: "the first fall is 6.75 mm, so losing 20 mm takes 3 cycles." That assumes a fixed fall in millimetres, which is not how damping works.

[fields: ζ; δ; top 4 mm; time s; cycles (exact)]

<!-- block: V02-P004 kind: worked -->
[method M4; lab link; source v02:L164 to L176]

**Critical, heavy, and thrown.** A block of 8 kg on 800 N/m is pulled 30 mm and let go. (a) With a damper of 160 N·s/m, find the kind of motion, the position at 0.2 s and at 0.5 s, and when it stays within 1.5 mm of rest. (b) The same with 400 N·s/m. (c) With 160 N·s/m the block is now thrown from 30 mm toward the centre at 0.9 m/s. Does it cross the centre, and how far past does it go?

Given: m = 8 kg; k = 800 N/m; x0 = 30 mm, let go at rest; (a) c = 160 N·s/m; (b) c = 400 N·s/m; (c) c = 160 N·s/m and v0 = 0.9 m/s toward the centre.

1. ωn = √(800/8) = 10.0 rad/s; cc = 2 × 8 × 10 = 160 N·s/m.
2. **(a)** c = cc: critically damped, x = x0 (1 + ωn t) e^(−ωn t).
   x(0.2 s) = 30 × 3 × e^(−2) = 12.2 mm. x(0.5 s) = 30 × 6 × e^(−5) = 1.21 mm.
   To find when it stays within 1.5 mm, solve (1 + ωn t) e^(−ωn t) = band/x0 = 1.5/30 = 0.05 by trial. The left side is 0.0916 at 0.4 s (too big), 0.0404 at 0.5 s (too small), 0.0518 at 0.47 s and 0.0502 at 0.474 s. So it stays within 1.5 mm from 0.474 s.
3. **(b)** ζ = 400/160 = 2.50, over-damped. √(ζ² − 1) = 2.291, so the roots are s1 = −10 × (2.5 − 2.291) = −2.09 per second and s2 = −47.9 per second. With v0 = 0, C1 = −s2 x0/(s1 − s2) = +31.4 mm and C2 = s1 x0/(s1 − s2) = −1.37 mm, and x = C1 e^(s1 t) + C2 e^(s2 t).
   x(0.2 s) = 20.7 mm; x(0.5 s) = 11.0 mm. 
   For the band time the fast part has long died away, so solve C1 e^(s1 t) = 1.5 mm: t ≈ ln(C1/band)/|s1| = ln 20.9/2.09 = 1.46 s. It stays within 1.5 mm only from then, about three times as long as in (a).
4. **(c)** v0 = −0.9 m/s. B = v0 + ωn x0 = −0.9 + 0.3 = −0.6 m/s. x = (x0 + B t) e^(−ωn t) is zero at t = x0/(−B) = 0.0500 s: it crosses the centre once. Its furthest point is where v = 0, at t = (B − ωn x0)/(ωn B) = 0.150 s: x = (0.030 − 0.6 × 0.150) × e^(−1.5) = −0.0134 m = −13.4 mm. Then it comes back without crossing again.

Answers: (a) 12.2 mm, 1.21 mm, 0.474 s; (b) 20.7 mm, 11.0 mm, 1.46 s; (c) yes, at 0.0500 s, and 13.4 mm past the centre.

What it means: more damping than critical is slower. Critical damping does not stop a hard throw from crossing the centre once.

[fields: regime (choice); x(0.2) x(0.5) mm; time within band s; (b) same; crosses (yes/no); time s; distance past mm]

<!-- block: V02-P005 kind: practice -->
[methods M1, M3; lab link; source v02:L177 to L181]

**A heavier rig.** m = 10 kg, k = 9000 N/m, c = 90 N·s/m. Find ζ, ωd, Td, δ and the number of whole cycles for the tops to fall below one tenth of the first.

Hints:
1. First cc = 2√(k m), then ζ = c/cc.
2. Each cycle multiplies the top by e^(−δ). Solve e^(−nδ) < 0.1.

Solution:
1. ωn = 30.0 rad/s; cc = 600 N·s/m; ζ = 0.150, under-damped.
2. ωd = 29.7 rad/s; Td = 0.212 s; δ = 0.953, a top ratio of 2.59.
3. n > ln 10/δ = 2.42, so 3 whole cycles. After 3 cycles the top is 0.0573 of the first; after 2 it is still 0.149.

Answers: ζ = 0.150; ωd = 29.7 rad/s; Td = 0.212 s; δ = 0.953; 3 cycles.

Feedback on common slips:
- 2 cycles: "After 2 cycles the top is still 0.149 of the first. Round up to the next whole cycle."
- ζ = 0.300: "cc is 2√(k m) = 600, not √(k m) = 300."

<!-- block: V02-P006 kind: practice -->
[method M2; no lab link; source v02:L182 to L184]

**A measured trace.** Tops of 9.0 mm and 2.0 mm on the same side are three whole cycles apart. The mass is 1.2 kg and the stiffness 3000 N/m. Find δ, ζ, the damping coefficient and the damped period.

Hints:
1. δ = (1/n) ln(x_i/x_(i+n)) with n = 3.
2. ζ = δ/√(4π² + δ²), then c = ζ × 2√(k m).

Solution:
1. δ = ⅓ ln(9.0/2.0) = ⅓ ln 4.5 = 0.501.
2. ζ = 0.0795 (the short form 0.0798 is also accepted).
3. ωn = 50.0 rad/s; cc = 120 N·s/m; c = ζ cc = 9.54 N·s/m.
4. ωd = 49.8 rad/s; Td = 0.126 s.

Answers: δ = 0.501; ζ = 0.0795; c = 9.54 N·s/m; Td = 0.126 s.

Feedback on common slips:
- δ = 1.50: "The tops are three cycles apart. Divide the log by 3."
- ζ = δ: "δ is not ζ. Use ζ = δ/√(4π² + δ²)."

<!-- block: V02-P007 kind: practice -->
[methods M4, M5; lab link; source v02:L185 to L192]

**Three dampers.** m = 2 kg, k = 50 N/m. The mass is pulled 50 mm and let go. For dampers of 8, 20 and 52 N·s/m, name the kind of motion and find the position after 0.5 s. Which damper brings the mass within 2.5 mm of rest for good soonest?

Hints:
1. cc = 2√(k m) = 20 N·s/m: compare each damper with it.
2. Use the formula for each kind of motion. For 52 N·s/m, find the two roots first. For the band times, use the trial and logarithm methods of the worked problem with the 8 kg block.

Solution:
1. ωn = 5.00 rad/s; cc = 20.0 N·s/m.
2. c = 8: ζ = 0.400, under-damped; ωd = 4.58 rad/s; x(0.5 s) = −6.10 mm. Its swings past the middle are 12.7 mm at 0.686 s, 3.22 mm at 1.37 s and 0.818 mm at 2.06 s, so it settles between 1.37 s and 2.06 s (the model gives 1.52 s).
3. c = 20: critically damped; x(0.5 s) = +14.4 mm. Trial gives (1 + 5t) e^(−5t) = 0.05 at 5t = 4.744, so it is within 2.5 mm from 0.949 s.
4. c = 52: ζ = 2.60, over-damped; roots −1.00 and −25.0 per second; x(0.5 s) = +31.6 mm. C1 = 52.1 mm, and t ≈ ln(52.1/2.5)/1.00 = 3.04 s.
5. The critical damper is soonest of the three.

Answers: under-damped, −6.10 mm; critically damped, +14.4 mm; over-damped, +31.6 mm; the 20 N·s/m damper.

Feedback on common slips:
- "The 52 N·s/m damper is soonest": "Above critical, more damping means a slower return."
- A positive position for c = 8: "At 0.5 s the light damper has already swung past the centre; keep the sign."

---

## 5. Assessment

Questions you have not seen before. Check your answer, ask for a hint if you need one, and try again. Right is positive.

<!-- block: V02-P101 kind: item -->
[LO1; answer rule SSOT 3.6; source v02:L195 to L197]

A block of 6 kg on a spring of 5400 N/m has a damper of 300 N·s/m. Find the damping ratio, name the kind of motion, and find the damped period.

Answer boxes: ζ; kind (choice of under-damped, critically damped, over-damped); Td (s).
Answer: ζ = 0.833, under-damped; Td = 0.379 s. (ωn = 30.0 rad/s, cc = 360 N·s/m, ωd = 16.6 rad/s.)

Hints:
1. cc = 2√(k m).
2. Td = 2π/ωd with ωd = ωn √(1 − ζ²).

Feedback:
- ζ = 1.67, or "over-damped": "cc is 2√(k m) = 360 N·s/m, not √(k m) = 180."
- Td = 0.209 s: "At this damping ωd is much less than ωn. Use ωd = ωn √(1 − ζ²)."
- Otherwise: "Find cc first, then ζ, then ωd."

After a correct answer: cc = 2√(5400 × 6) = 360 N·s/m, ζ = 300/360 = 0.833, ωd = 30 √(1 − 0.833²) = 16.6 rad/s, Td = 0.379 s.

<!-- block: V02-P102 kind: item -->
[LO1; answer rule SSOT 3.6; source v02:L198, L199]

A mass of 0.4 kg hangs on a spring of 1000 N/m. What damper would make it critically damped? With a damper of half that size, how long is one damped swing?

Answer boxes: cc (N·s/m); Td (s).
Answer: cc = 40.0 N·s/m; with 20 N·s/m, ζ = 0.500 and Td = 0.145 s.

Hints:
1. Critical damping is cc = 2√(k m).
2. Half of it is ζ = 0.5.

Feedback:
- 20 for cc: "That is √(k m). The critical damper is twice that."
- 100: "cc = 2√(k m), not 2√(k/m)."
- 0.126 s: "That is the undamped period. With ζ = 0.5 the swing is slower."
- Otherwise: "Find cc first, then use half of it as the damper."

After a correct answer: cc = 2√(1000 × 0.4) = 40.0 N·s/m; ωd = 43.3 rad/s; Td = 2π/43.3 = 0.145 s.

<!-- block: V02-P103 kind: item -->
[LO2; answer rule SSOT 3.6; source v02:L200 to L202]

On a trace, a top of 15.0 mm is followed five whole cycles later by a top of 4.0 mm on the same side. Find the damping ratio.

Answer box: ζ.
Answer: ζ = 0.0420 (δ = 0.264). The short form 0.0421 is also accepted.

Hints:
1. δ = (1/n) ln(x_i/x_(i+n)).
2. ζ = δ/√(4π² + δ²).

Feedback:
- 0.206: "The tops are five cycles apart. Divide the log by 5."
- 0.0183: "Use the natural log, ln, not log to base 10."
- Otherwise: "Find δ for one cycle first, then turn it into ζ."

After a correct answer: δ = (1/5) ln(15.0/4.0) = 0.264 and ζ = 0.0420.

<!-- block: V02-P104 kind: item -->
[LO2; answer rule SSOT 3.6; source v02:L203 to L205]

A mass of 2 kg on a spring of 3200 N/m swings with two successive tops of 10.0 mm and 3.0 mm. Find the damping ratio and the damping coefficient.

Answer boxes: ζ; c (N·s/m).
Answer: ζ = 0.188; c = 30.1 N·s/m. (δ = 1.20, cc = 160 N·s/m.)

Hints:
1. Successive tops: δ = ln(10.0/3.0).
2. Then find ζ, then c = ζ × 2√(k m).

Feedback:
- ζ = 0.192 or c = 30.7: "At this damping the short form δ/2π is 1.8 % high. Use ζ = δ/√(4π² + δ²)."
- c = 15.1: "cc is 2√(k m) = 160 N·s/m."
- Otherwise: "δ first, then ζ, then the damper."

After a correct answer: δ = 1.20, ζ = δ/√(4π² + δ²) = 0.188, c = 0.188 × 160 = 30.1 N·s/m.

<!-- block: V02-P105 kind: item -->
[LO3; answer rule SSOT 3.6; source v02:L206 to L208]

A block of 5 kg on 8000 N/m with a damper of 24 N·s/m is pulled 18 mm and let go. How high is the top three whole cycles after release, and when is it reached?

Answer boxes: height (mm); time (s).
Answer: 5.80 mm at 0.472 s. (ζ = 0.0600, δ = 0.378, Td = 0.157 s.)

Hints:
1. Let go at rest, the top n whole cycles after release is x0 e^(−nδ), at time n Td.
2. δ = 2πζ/√(1 − ζ²).

Feedback:
- 15.0 mm: "Each cycle multiplies the top by e^(−δ), not e^(−ζ). Here δ = 0.378."
- 1.01 mm: "The tops fall by a fixed fraction, not a fixed number of millimetres."
- Otherwise: "Find ζ, then δ and Td, then the top three cycles later."

After a correct answer: the top three cycles after release is 18 × e^(−3 × 0.378) = 5.80 mm, at 3 × 0.157 = 0.472 s.

<!-- block: V02-P106 kind: item -->
[LO3; cycles exact; ζ by SSOT 3.6; source v02:L209, L210]

Each top of a trace is 0.80 of the one before. After how many whole cycles are the tops below 5 % of the first? What is the damping ratio?

Answer boxes: whole cycles; ζ.
Answer: 14 cycles; ζ = 0.0355. (δ = 0.223.)

Hints:
1. After n cycles the top is 0.80 to the power n of the first.
2. Solve 0.80ⁿ < 0.05: n > ln 20/ln 1.25.

Feedback:
- 13 cycles: "After 13 cycles the top is still 0.0550 of the first, above 5 %."
- 5 cycles: "The tops do not fall by 0.2 of the first each time. Each is 0.8 of the last."
- Otherwise: "Find δ from the ratio, then ζ."

After a correct answer: n > ln 20/ln 1.25 = 13.4, so 14 cycles; δ = ln 1.25 = 0.223 and ζ = 0.0355.

<!-- block: V02-P107 kind: item -->
[LO4; choose one letter; source v02:L211 to L214]

The same 2.5 kg mass on 1000 N/m is let go from 20 mm with three different dampers. The table gives the positions in mm. Which trace is critically damped?

| Time | Trace A | Trace B | Trace C |
|---|---|---|---|
| 0.1 s | 13.8 | 3.01 | 8.12 |
| 0.2 s | 9.07 | −3.06 | 1.83 |
| 0.3 s | 5.98 | −0.0458 | 0.347 |
| 0.4 s | 3.94 | 0.420 | 0.0604 |

Answer: C.

Hints:
1. Let go from rest, critical damping never swings past the centre.
2. Of the traces that never cross zero, which returns fastest?

Feedback:
- B: "Trace B swings past the centre, up to 3.26 mm on the other side, so it is under-damped."
- A: "Trace A never swings past, but it is slower than C. It has more than critical damping."

After a correct answer: C has 100 N·s/m, the critical damper. A has 250 N·s/m and B has 50 N·s/m.

<!-- block: V02-P108 kind: item -->
[LO4; choose P or Q; source v02:L215 to L218, L408, L409]

A block of 4 kg on 400 N/m is pulled 40 mm and let go. Damper P is 40 N·s/m and damper Q is 160 N·s/m. Which damper brings the block within 2 mm of rest for good sooner?

Answer box: damper (P or Q).
Answer: P. (P settles between 0.36 s and 0.73 s; Q takes 1.15 s.)

Hints:
1. cc = 2√(k m) = 80 N·s/m, so P has ζ = 0.5 and Q has ζ = 2.
2. For P, look at how big its swings are each half period. For Q, find when C1 e^(s1 t) falls to 2 mm.

Feedback:
- Q: "More damping is not always sooner. Above critical, the damper holds the block back all the way in."
- Otherwise: "Work out the damping ratio of each damper first."

After a correct answer: P's first swing past the centre is 6.52 mm at 0.36 s, still outside the band, and its next top, 1.06 mm at 0.73 s, is inside it, so P settles between those times. Q takes t ≈ ln(43.1/2)/2.68 = 1.15 s: above critical, the damper holds the block back all the way in. The critical damper would take 0.474 s.

---

## 6. Recap

<!-- block: V02-RC1 kind: recap -->
[the four recall questions are for objectives LO1, LO2, LO3, LO4, in that order]
[route summary]

**Take-away.** With light damping each swing is a fixed fraction of the one before. Critical damping returns the mass to rest soonest without a swing; more damping than that is slower.

*A damper a little below critical can get within a small band sooner, by swinging past the centre by less than the band.*

**Ideas.**
- A damper pushes against the motion, harder when the mass moves faster, and takes energy out.
- cc = 2√(k m) is the damper that only just stops the swinging; ζ = c/cc compares yours with it.
- Under-damped: swings and dies away. Critical and over-damped: no swinging; over-damped is slower.
- Light damping changes the period very little.
- Two tops give the decrement δ, and δ gives ζ.

**Formulas.**

| Quantity | Formula | When it holds |
|---|---|---|
| Critical damping, damping ratio | cc = 2√(k m) = 2 m ωn; ζ = c/cc | viscous damper |
| Kinds of motion | ζ < 1 under-damped; ζ = 1 critical; ζ > 1 over-damped | — |
| Damped frequency and period | ωd = ωn √(1 − ζ²); Td = 2π/ωd | ζ < 1 |
| Logarithmic decrement | δ = (1/n) ln(x_i/x_(i+n)) = 2πζ/√(1 − ζ²); ζ = δ/√(4π² + δ²) | two tops on the same side, n cycles apart; ζ < 1 |
| Short form | δ ≈ 2πζ | within 1 % up to ζ = 0.14 |
| Tops after release at rest | x0 e^(−nδ) at t = n Td, for the top n whole cycles after release | ζ < 1 |
| Under-damped motion | x = e^(−ζωn t) [x0 cos ωd t + ((v0 + ζωn x0)/ωd) sin ωd t] | ζ < 1 |
| Critically damped | x = [x0 + (v0 + ωn x0) t] e^(−ωn t) | ζ = 1 |
| Over-damped motion | x = C1 e^(s1 t) + C2 e^(s2 t); s1, s2 = −ωn (ζ ∓ √(ζ² − 1)); C1 = (v0 − s2 x0)/(s1 − s2); C2 = (s1 x0 − v0)/(s1 − s2) | ζ > 1 |

**Mistakes to avoid.**
- Wrong: more damping always brings the mass to rest sooner. Right: above critical, more damping is slower.
- Wrong: each swing is smaller by the same number of millimetres. Right: it is a fixed fraction of the one before.
- Wrong: damping changes the frequency a great deal. Right: for light damping it changes very little.
- Wrong: the decrement works for any damping. Right: it needs two tops, so the mass must swing.
- Wrong: critical damping means the mass does not move. Right: it moves back; it does not swing past the centre when let go.

**Limits.** The damper force here grows exactly with speed. Real damping can be dry friction or can change with the size of the swing. Nothing here says anything about comfort, wear or safety.

**Recall.**
- A 2.5 kg mass on 1000 N/m: what damper makes it critically damped? Answer: cc = 2√(k m) = 100 N·s/m.
- Two successive tops are in the ratio 2 to 1. What is δ? Answer: ln 2.
- Each top is 0.532 of the last. Do the millimetres lost stay the same? Answer: no, only the fraction.
- Which is slower to return: critical damping or twice critical? Answer: twice critical.

**Next topic.** Forced vibration and resonance: the same damped rig, now pushed by a force.

---

## Figure briefs

All figures are original drawings or traces from the model in the style of the Experiment rig. Each has a text alternative.

<!-- block: V02-FIG1 kind: figure -->
**The damped rig.** As V01's rig, drawn horizontally: a wall, a coil spring and, beside it, a dashpot (a cylinder fixed to the wall with a piston rod fixed to the block), a block on a straight guide, the x axis with zero at rest and "+x" to the right. Labels "2.50 kg", "1000 N/m", and "damper".
Text alternative: "A block of 2.50 kg on a guide, joined to a wall by a spring of 1000 N/m and a damper beside it. Position x is measured from rest, right positive."

<!-- block: V02-FIG2 kind: figure -->
**The damper force.** Two copies of the rig. Top: the block moving right (velocity arrow to the right), damper force arrow to the left. Bottom: the block moving left, damper force arrow to the right. Label the arrows "v" and "damper force".
Text alternative: "Moving right, the block is pushed left by the damper. Moving left, it is pushed right. The force always opposes the motion."

<!-- block: V02-FIG3 kind: figure -->
**Light damping.** Part 1: the trace for 10 N·s/m, 0 to 1.571 s, with dots on the tops labelled 20.0, 10.6, 5.66 and 3.01 mm. Part 2: the trace with no damper and with 10 N·s/m on one axis, their first tops 0.314 s and 0.316 s after release.
Text alternative: "With a light damper the tops are 20.0, 10.6, 5.66 and 3.01 mm: each a little over half the one before. With no damper a swing takes 0.314 s; with the damper 0.316 s."

<!-- block: V02-FIG4 kind: figure -->
**Three dampers.** The three traces for 10, 100 and 200 N·s/m on one fixed scale, with a thin band 1 mm each side of rest, and marks at 1.45 s, 0.237 s and 0.573 s where each trace enters the band for good.
Text alternative: "The light damper's trace swings across the centre many times and settles within 1 mm after 1.45 s. The critical trace falls straight back, within 1 mm after 0.237 s. The heavy trace creeps back, within 1 mm after 0.573 s."

<!-- block: V02-FIG5 kind: figure -->
**Two tops.** The trace for 16 N·s/m with its first and third tops marked, the two cycles between them counted, and the formula δ = (1/n) ln(x_i/x_(i+n)) beside it.
Text alternative: "Two marked tops of a damped trace, two whole cycles apart. δ is half the log of their ratio."

<!-- block: V02-FIG6 kind: figure -->
**No tops.** The trace for 100 N·s/m, falling to rest without a second top, labelled "no tops to compare".
Text alternative: "A critically damped trace returns to rest without swinging, so there is no second top to measure."
