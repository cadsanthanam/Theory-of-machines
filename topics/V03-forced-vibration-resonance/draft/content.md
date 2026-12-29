# V03 Forced vibration and resonance: lesson manuscript

<!-- Content version 0.3, draft. Phase B of `docs/PARALLEL_AUTHORING.md`, written on the owner's instruction of 24 December 2026 ("resume the task and finish fully"). Not reviewed by faculty; no source was opened (SSOT 1.4). The design, every number and every answer rule are in `../SSOT.md` revision 0.3; every number below is printed by `../reference/v03_reference.py` (output `../reference/v03_reference_output.txt`).

How to read this file. Each block starts with a marker comment of the form `block: ID kind: ...`. The marker and the short lines in square brackets that follow it (`[fields]`, `[answer rule]`, `[source]`) are notes for the people who will move the text into `lesson.ts` and `content.ts`; they are not learner text. Everything else is learner text. Right is positive in every problem. Phase angles are given to whole degrees in sentences and to one decimal in calculations and tables. -->

---

## 1. Overview

<!-- block: V03-OV1 kind: overview -->
[route intro; figure V03-FIG1; prior: V01, V02]

**Question.** A small force pushes steadily, again and again. At what rate does the swing become large, and does the mass keep in step with the force?

**Guess first.** A force of 20 N pushes the mass to and fro. You will choose how fast it repeats. Will the swing be largest when the force repeats very slowly, very fast, or somewhere between? Write your guess down.

**Before you start.** In Free damped vibration the same mass, spring and damper swung and died away. Now a force pushes the mass to and fro, again and again, at a rate you choose.

**You will be able to:**
- find how far the mass swings and how far behind the force it is, from the mass, spring, damper, force and forcing speed;
- describe how the swing and the lag change from very slow forcing to very fast forcing;
- find at which forcing speed the swing is largest and how large it is, and say when there is no peak at all;
- tell the starting motion from the steady motion, estimate how long the start takes to die away, and say what happens with no damper at the natural frequency.

About 50 minutes.

<!-- block: V03-SCOPE kind: scope -->
The force here keeps the same size at every speed. The damper pushes back with a force that grows exactly with speed, and there is no dry friction. A real out-of-balance machine pushes harder when it turns faster; that is not this lesson. The numbers belong to this ideal model; they are not measurements.

<!-- block: V03-SYM kind: symbols -->
| Symbol | Meaning | Unit |
|---|---|---|
| m, k, c | mass of the block, stiffness of the spring, damping coefficient | kg, N/m, N·s/m |
| F0 | size of the force | N |
| ω | how fast the force repeats, as an angle each second | rad/s (Hz = ω/2π) |
| ωn | natural angular frequency, with no damper and no force | rad/s |
| cc | critical damping coefficient 2√(k m) | N·s/m |
| ωd | damped angular frequency of a free swing | rad/s |
| r | frequency ratio ω/ωn | none |
| ζ (zeta) | damping ratio c/cc | none |
| X0 | slow-push displacement F0/k: how far the force would move the mass if applied slowly and held | m (mm) |
| X | size of the steady swing, from rest to the far end | m (mm) |
| MF | magnification factor X/X0 | none |
| φ (phi) | lag: how far the displacement comes behind the force | degrees or rad |

---

## 2. Concepts

<!-- block: V03-C1 kind: concept -->
[title: A force that repeats; figure V03-FIG2]

**Gist.** The force pushes right, then left, then right again, over and over.

We write it F(t) = F0 sin ωt. F0 is its size. The rig is the one of Free damped vibration, 2.50 kg on 1000 N/m with its 10 N·s/m damper (ζ = 0.1), and here F0 is 20 N. ω says how fast it repeats, in rad/s; one push and one pull take 2π/ω seconds. Push slowly and hold, and 20 N moves the mass 20.0 mm. We call that the slow-push displacement, X0 = F0/k. Everything else in this lesson is compared with it.

**Equation.** F(t) = F0 sin ωt; X0 = F0/k

**Quick check.** If the same force repeats twice as fast, is its size different?
- (a) Yes, it is twice as large. Reply: Not quite. Only how often it changes direction is different. Its size is still F0.
- (b) No, only the timing changes. Reply: Right. F0 is the size; ω is how fast it repeats.

<!-- block: V03-C2 kind: concept -->
[title: Slow forcing: the spring does the work; figure V03-FIG3 part 1]

**Gist.** When the force repeats slowly, the spring alone resists it and the mass moves with the force.

The mass has time to follow. Its swing is close to X0: 21.3 mm at 5 rad/s, only 3° behind the force. Very slow forcing gives almost exactly X0. (At ω = 0 the formula F0 sin ωt gives no force at all, so X0 is the value the swing comes close to, not one the rig reaches.)

**Quick check.** Forcing very slowly, about how far will 20 N move this mass?
- (a) About 20 mm. Reply: Right. That is the slow-push displacement X0 = F0/k.
- (b) Much more than 20 mm. Reply: Not quite. Slow forcing does not build up a large swing.
- (c) Not at all. Reply: Not quite. The spring still stretches under the force.

<!-- block: V03-C3 kind: concept -->
[title: Fast forcing: the mass cannot keep up; figure V03-FIG3 part 2]

**Gist.** When the force repeats fast, the mass swings very little and moves opposite to the force.

The mass has no time to follow. At 60 rad/s the swing is only 2.49 mm and it comes 176° behind the force, almost half a cycle: when the force pushes right, the mass is left of the middle.

**Quick check.** Forcing very fast, will the mass move with the force or against it?
- (a) With it. Reply: Not quite. That is slow forcing.
- (b) Against it. Reply: Right. Far above the natural frequency the lag is close to 180°.

<!-- block: V03-C4 kind: concept -->
[title: Forcing near the natural frequency; figure V03-FIG4]

**Gist.** Near the mass's own rate, a small force can make a large swing, and only the damper holds it back.

The rig's natural frequency is ωn = √(k/m) = 20 rad/s. At that rate the spring and the mass's own inertia cancel each other, and only the damper resists the force. At 20 rad/s the swing is 100 mm, five times the slow push. With half the damping it would be ten times.

**Note.** Forcing at r = 1 is called resonance.

**Quick check.** If the damper were removed, how big would the swing at 20 rad/s become?
- (a) 200 mm and then stay there. Reply: Not quite. With no damper there is no steady size at all.
- (b) It would keep growing. Reply: Right. It grows and grows; it is never infinite at any one moment.
- (c) Infinite straight away. Reply: Not quite. It starts from rest and grows with time.

<!-- block: V03-C5 kind: concept -->
[title: The magnification factor and the peak; figure V03-FIG5]

**Gist.** The magnification factor says how many times larger the swing is than the slow push.

**Equation.** MF = X/X0 = 1/√((1 − r²)² + (2ζr)²), with r = ω/ωn

Why this shape: the spring and the mass's inertia together give a part in step with the motion, 1 − r², which is zero at r = 1. The damper gives a part a quarter of a cycle apart from it, 2ζr. Two parts a quarter cycle apart add like the two sides of a right angle, so the force needed for each millimetre of swing goes with the square root of the sum of their squares, and the swing goes with one over it.

The largest swing is not exactly at the natural frequency. It is a little below, at r = √(1 − 2ζ²), where MF = 1/(2ζ√(1 − ζ²)). For the rig that is 19.8 rad/s and 100.5 mm, against 100 mm at 20.0 rad/s. The damped frequency of a free swing, 19.9 rad/s, is a third, different value. So there are three frequencies to keep apart: the peak, the damped frequency and the natural frequency.

With ζ of 0.707 or more there is no peak at all: the swing is largest for the slowest forcing and only gets smaller as the force repeats faster. A force twice as large doubles every swing but does not move the peak.

**Note.** If you measure the swing with the force at exactly the natural frequency, then ζ = 1/(2 MF), with no approximation.

**Quick check.** With more damping, does the peak move to a higher or a lower forcing speed?
- (a) Higher. Reply: Not quite. The peak is at r = √(1 − 2ζ²), which gets smaller as ζ grows.
- (b) Lower. Reply: Right. It moves below the natural frequency, and above ζ = 0.707 it disappears.

<!-- block: V03-C6 kind: concept -->
[title: The lag; figure V03-FIG6]

**Gist.** The mass reaches its far end a little after the force reaches its largest. That delay is the lag.

**Equation.** φ = tan⁻¹(2ζr/(1 − r²)), between 0° and 180°

The lag is the angle of the same right triangle, with sides 1 − r² and 2ζr. When r is above 1, 1 − r² is negative and the calculator gives a negative angle: add 180°. At r = 1, φ = 90°.

Below the natural frequency the lag is less than 90°. Above it, more than 90°. At r = 1 it is exactly 90°, a quarter of a cycle, for any damper.

**Quick check.** At the matching speed, when the force is at its largest, where is the mass?
- (a) At the far end. Reply: Not quite. That would be no lag at all.
- (b) At the middle, moving fastest. Reply: Right. It is a quarter of a cycle behind.
- (c) At the far end on the other side. Reply: Not quite. That is a half cycle behind, which is far above the natural frequency.

<!-- block: V03-C7 kind: concept -->
[title: The start dies away; figure V03-FIG7 part 1]

**Gist.** After the force is switched on, the motion is the steady swing plus a free swing that dies away.

When the force starts, the mass is not yet moving as it will in the end. The extra part is a free damped swing, like those in Free damped vibration. It shrinks as e^(−ζωn t). What is left is the steady swing, which does not depend on how the motion started.

On the rig, forced at 20 rad/s from rest, the start part has died away (within 5 % of the steady swing for good) after 1.45 s. A quick estimate, ln(20)/(ζωn), gives 1.50 s. This estimate is meant for a start from rest at the matching speed.

**Quick check.** Started by pulling the mass 30 mm aside instead of from rest, will the steady swing be larger?
- (a) Yes. Reply: Not quite. The pull changes only the part that dies away.
- (b) No. Reply: Right. The steady swing comes from the mass, spring, damper, force and forcing speed only.

<!-- block: V03-C8 kind: concept -->
[title: No damper: a swing that grows; figure V03-FIG7 part 2]

**Gist.** With no damper, forced at exactly its own frequency, the mass has no steady swing.

The swing grows by X0 ωn/2 every second: 200 mm each second on the rig. It is never infinite at any one moment. It just never stops growing, until something breaks or stops it.

**Equation.** from rest, x = (X0/2)(sin ωn t − ωn t cos ωn t)

**Quick check.** After 3 s with no damper, is the swing infinite, or a number of millimetres?
- (a) Infinite. Reply: Not quite. It is a number of millimetres, about 600 mm, and still growing.
- (b) A number of millimetres. Reply: Right. It is finite at every moment, and it keeps growing.

---

## 3. Experiment

<!-- block: V03-A001 kind: activity -->
[objective LO2, LO3 (main), LO1; start: speed 0 rad/s, rig at rest; empty curve, r 0 to 3 (0 to 60 rad/s), MF 0 to 6 "times the slow push", r = 1 line]

**Sweep the forcing speed.**

What you see: the same rig with a force arrow on the block, and an empty graph.

What to do:
1. Guess: will the largest swing be below, at, or above 20 rad/s?
2. Raise the forcing speed one step at a time with the slider, the arrow keys or the − and + buttons.
3. Watch the swing on the rig and the new point on the graph. The mark "largest so far" stays.

What to look for: the points rise, then fall again. Keep going past 25 rad/s so that you can see both sides of the top.

At 0 rad/s the lab says: "No force is acting yet: raise the speed."

After you have passed 20 rad/s the lab says: "The swing is largest near 20 rad/s: 100 mm, five times what the same force does when it is applied slowly."

More: the table below. The true peak, 19.8 rad/s and 100.5 mm, and the damped frequency, 19.9 rad/s, are marked. With a heavier damper, 20 N·s/m, the peak is 51.0 mm at 19.2 rad/s. With twice the force the swing at 20 rad/s is 200 mm, and the peak is still at 19.8 rad/s. The phase curve is here too.

| r | ω (rad/s) | MF | X (mm) | Lag |
|---|---|---|---|---|
| 0.25 | 5 | 1.07 | 21.3 | 3.1° |
| 0.5 | 10 | 1.32 | 26.4 | 7.6° |
| 0.75 | 15 | 2.16 | 43.2 | 18.9° |
| 0.9 | 18 | 3.82 | 76.4 | 43.5° |
| 0.95 | 19 | 4.68 | 93.7 | 62.8° |
| 1 | 20 | 5.00 | 100 | 90.0° |
| 1.05 | 21 | 4.28 | 85.6 | 116.0° |
| 1.1 | 22 | 3.29 | 65.8 | 133.7° |
| 1.25 | 25 | 1.62 | 32.5 | 156.0° |
| 1.5 | 30 | 0.778 | 15.6 | 166.5° |
| 2 | 40 | 0.330 | 6.61 | 172.4° |
| 3 | 60 | 0.125 | 2.49 | 175.7° |

The activity is explored once the speed has passed 25 rad/s. Nothing is marked.

<!-- block: V03-A002 kind: activity -->
[objective LO2 (main); start: 10 rad/s chosen, paused; time axis 0 to 0.628 s, displacement ±125 mm, force ±25 N on its own printed scale]

**Watch the lag.**

What to do:
1. Guess: at 20 rad/s, will the mass be in step with the force, a quarter of a cycle behind, or opposite?
2. Choose 10 rad/s and press Play. Then choose 20 rad/s, then 40 rad/s.

What to look for: the force arrow and the block. Is the arrow largest when the block is at its far end, or somewhere else?

The lab says, for each:
- 20 rad/s: "At the matching speed the mass is a quarter of a cycle behind the force."
- 10 rad/s: "The mass moves almost in step with the force, 8° behind."
- 40 rad/s: "The mass moves almost opposite to the force, 172° behind."

More: force and displacement drawn on one time axis. The lag as a time: 0.0133 s at 10 rad/s, 0.0785 s at 20 rad/s, 0.0752 s at 40 rad/s. The phase curve with the three points.

The activity is explored once all three speeds have been played. Until then More says "Watch all three speeds to compare the runs here."; after that it draws the three steady swings on one time axis and lists the swing and the lag of each.

<!-- block: V03-A003 kind: activity -->
[objective LO4 (main), LO1; start: 20 rad/s, at rest, force off; time axis 0 to 3 s, ±125 mm]

**Start from rest.**

What to do:
1. Guess: will the swing grow and settle, grow for ever, or start at full size?
2. Press Switch on, then Play.
3. Then turn on "Remove the damper" and press Switch on again.

What to look for: with the damper, the swing grows and then stays the same. Without it, the swing keeps growing.

The lab says:
- With the damper: "The swing grows for about a second and a half and then stays at 100 mm."
- Without it: "With no damper the swing never settles: it grows by 200 mm every second."

With no damper the graph stops where the swing leaves it, at 125 mm, 0.623 s after the start: "The swing has gone off the scale and is still growing."

More: the steady part and the start part drawn separately. The start has died away (within 5 mm of the steady swing for good) after 1.45 s; the quick estimate ln(20)/(ζωn) gives 1.50 s; the swing first reaches 95 mm at 1.56 s. After 1, 2 and 3 s there is 13.5 %, 1.83 % and 0.248 % of the start left. With no damper the block is at 78.5 mm after 0.5 s, 274 mm after 2.0 s and 568 mm after 3.0 s. With no damper at 18 rad/s the swing swells and fades every 3.14 s, up to 200 mm, about a steady part of 105 mm.

The activity is explored once you have switched on with the damper and watched it to 3 s.

A worked example opened in the lab shows its own block apart from the activities: "On the rig: the block of worked example 1." with "Back to the rig of the lesson", and "Press Play to watch the steady swing." or "Press Play: the force is switched on with the block at rest." Once watched it says, for example, "This block swings 27.0 mm each side of rest, 18.9° behind the force."

---

## 4. Solved problems

Right is positive. Every start is from rest unless stated.

<!-- block: V03-P001 kind: worked -->
[method M1; lab link; source v03:L80 to L83]

**Steady swing and lag.** A block of 10 kg on a spring of 4000 N/m with a damper of 40 N·s/m is pushed by a force of 50 N at 15 rad/s. Find the size of the steady swing and the lag.

Given: m = 10 kg; k = 4000 N/m; c = 40 N·s/m; F0 = 50 N; ω = 15 rad/s.

1. ωn = √(k/m) = √400 = 20.0 rad/s; cc = 2√(k m) = 400 N·s/m; ζ = c/cc = 40/400 = 0.100.
2. r = ω/ωn = 15/20 = 0.750; X0 = F0/k = 50/4000 = 12.5 mm.
3. 1 − r² = 0.4375 and 2ζr = 0.150, so √(0.4375² + 0.150²) = 0.4625 and MF = 1/0.4625 = 2.16.
4. X = X0 × MF = 12.5 × 2.162 = 27.0 mm.
5. φ = tan⁻¹(0.150/0.4375) = 18.9°: below the natural frequency, so less than 90°.

Answers: X = 27.0 mm; 18.9° behind the force.

What it means: the force repeats at three quarters of the natural rate, and the swing is already more than twice the slow push.

[fields: X (mm); φ (degrees). Answer rule SSOT 3.6]

<!-- block: V03-P002 kind: worked -->
[method M2; lab link; source v03:L84 to L90]

**At the natural frequency and at the peak.** The same system. Find the swing and lag at ω = ωn, the forcing speed and swing at the peak, and the damped frequency.

Given: m = 10 kg; k = 4000 N/m; c = 40 N·s/m; F0 = 50 N.

1. At ω = ωn, r = 1, so MF = 1/(2ζ) = 5.00: X = 62.5 mm and φ = 90.0°.
2. The peak is at r = √(1 − 2ζ²) = √0.98 = 0.990, so ω = 19.8 rad/s (3.15 Hz). There MF = 1/(2ζ√(1 − ζ²)) = 5.03, X = 62.8 mm and the lag is 84.2°.
3. ωd = ωn √(1 − ζ²) = 19.9 rad/s. The peak is below both ωd and ωn.

Answers: at ωn, 62.5 mm, 90.0° behind; peak 62.8 mm at 19.8 rad/s; ωd = 19.9 rad/s.

What it means: here the peak is only 0.5 % higher than the swing at ωn. With more damping the two differ more.

[fields: X at ωn (mm); φ at ωn; ω peak (rad/s); X peak (mm); ωd (rad/s). Answer rule: for the two swings and the two speeds, atol 0.05 mm or 0.05 rad/s with rtol 0, so that the three nearly equal values are told apart; φ by SSOT 3.6]

<!-- block: V03-P003 kind: worked -->
[method M3; lab link; source v03:L91 to L93]

**Damping from a resonance test.** A block of 8 kg on a spring of 7200 N/m is forced by 18 N at its natural frequency, and the steady swing is measured as 30 mm. Find ζ and c.

Given: m = 8 kg; k = 7200 N/m; F0 = 18 N at the natural frequency; steady swing 30 mm.

1. ωn = √(7200/8) = 30.0 rad/s; X0 = 18/7200 = 2.50 mm.
2. MF = X/X0 = 30/2.5 = 12.0.
3. At r = 1 exactly, MF = 1/(2ζ), so ζ = 1/(2 × 12) = 0.0417. This is exact, because the test is at r = 1.
4. cc = 2√(k m) = 480 N·s/m, so c = ζ cc = 20.0 N·s/m.

Check: putting these values back gives 30.0 mm at 90.0°.

Answers: ζ = 0.0417; c = 20.0 N·s/m.

A trap: writing ζ = 1/MF = 0.0833 forgets the 2 and doubles the damper to 40 N·s/m.

What it means: one swing measured at the natural frequency is enough to find the damper.

[fields: ζ; c (N·s/m)]

<!-- block: V03-P004 kind: worked -->
[method M4; lab link; source v03:L94 to L96, L352]

**How long the start lasts.** A block of 4 kg on a spring of 1600 N/m with a damper of 24 N·s/m is at rest when a force of 16 N at 20 rad/s is switched on. Find the steady swing, estimate how long the start takes to die away, and find how much of the start is left after 0.5 s.

Given: m = 4 kg; k = 1600 N/m; c = 24 N·s/m; F0 = 16 N at 20 rad/s, switched on with the block at rest.

1. ωn = 20.0 rad/s, so r = 1; cc = 160 N·s/m; ζ = 0.150; X0 = 10.0 mm; MF = 1/(2ζ) = 3.33; X = 33.3 mm.
2. The start part shrinks as e^(−ζωn t), and ζωn = 3.00 per second. It starts as large as X, so it is down to 5 % when e^(−3t) = 0.05: t = ln 20/3 = 1.00 s.
3. After 0.5 s, e^(−1.5) = 22.3 % of the start is left.

Answers: X = 33.3 mm; about 1.00 s; 22.3 %.

What it means: the exact time for the start part to stay within 5 % is 0.979 s. The whole swing first reaches 95 % of its steady size only at 1.09 s. "Died away" is judged on the start part, not on the whole swing.

[fields: X (mm); estimated time (s); share left (%). The time is accepted from 0.970 s to 1.009 s]

<!-- block: V03-P005 kind: worked -->
[method M5; lab link; source v03:L97 to L99]

**No damper.** A block of 2 kg on a spring of 800 N/m has no damper. A force of 8 N is switched on at its natural frequency. How fast does the swing grow, where is the block after 1 s, and what happens instead at 18 rad/s?

Given: m = 2 kg; k = 800 N/m; no damper; F0 = 8 N switched on with the block at rest, first at the natural frequency and then at 18 rad/s.

1. ωn = 20.0 rad/s; X0 = 8/800 = 10.0 mm.
2. There is no steady swing. From rest x = (X0/2)(sin ωn t − ωn t cos ωn t), and the swing grows by X0 ωn/2 = 100 mm every second.
3. At t = 1 s, ωn t = 20 rad, sin 20 = 0.9129 and cos 20 = 0.4081. x = 5 × (0.9129 − 20 × 0.4081) = −36.2 mm: 36.2 mm left of rest. This is not one of the far ends; the swing by then reaches about 100 mm.
4. At 18 rad/s (r = 0.9) there is a steady part X0/(1 − r²) = 52.6 mm, with no lag, plus a free swing that never dies. The two go in and out of step every 2π/(20 − 18) = 3.14 s, and the swing reaches up to X0/(1 − r) = 100 mm.

Answers: 100 mm each second; −36.2 mm; it swells and fades every 3.14 s, up to 100 mm.

What it means: without a damper, forcing at the natural frequency builds the swing up for as long as the force lasts. A little off it, the swing stays bounded but never settles.

[fields: growth (mm/s); x at 1 s (mm, signed); beat time (s); largest (mm)]

<!-- block: V03-P006 kind: practice -->
[method M1; source v03:L100 to L104]

**Above the natural frequency.** m = 20 kg, k = 18 000 N/m, c = 240 N·s/m. A force of 90 N at 6 Hz. Find the steady swing and the lag.

Hints:
1. First turn 6 Hz into rad/s: ω = 2π × 6.
2. r is more than 1, so the lag is more than 90°: add 180° to the negative angle your calculator gives.

Solution: ω = 37.7 rad/s; ωn = 30.0 rad/s; cc = 1200 N·s/m; ζ = 0.200; r = 1.257; X0 = 5.00 mm; MF = 1.30; X = 6.52 mm; φ = 139.0°.

Feedback on common slips:
- 5.19 mm at 4.8°: "6 Hz is 37.7 rad/s, not 6 rad/s."
- −41.0°: "The lag is between 0° and 180°. When r is above 1, add 180°."

<!-- block: V03-P007 kind: practice -->
[method M2; source v03:L105]

**Where is the peak?** m = 1.5 kg, k = 2400 N/m, c = 36 N·s/m, F0 = 48 N. At what forcing speed is the swing largest, and how large is it? Compare with the swing at the natural frequency.

Hints:
1. ζ = c/(2√(k m)); the peak is at r = √(1 − 2ζ²).
2. The largest MF is 1/(2ζ√(1 − ζ²)).

Solution: ωn = 40.0 rad/s; ζ = 0.300; r = 0.906; ω = 36.2 rad/s; MF = 1.75; X0 = 20.0 mm; the peak swing is 34.9 mm, against 33.3 mm at ωn. The damped frequency, ωd = 38.2 rad/s, lies between.

Feedback on common slips:
- 40.0 rad/s: "The largest swing is below the natural frequency, not at it."
- 38.2 rad/s: "That is the damped frequency of a free swing, not the peak of a forced one."

<!-- block: V03-P008 kind: practice -->
[method M3; source v03:L106]

**Find the damper.** m = 5 kg, k = 2000 N/m. A force of 10 N at the natural frequency gives a measured swing of 40 mm. Find ζ and c.

Hints:
1. X0 = F0/k and MF = X/X0.
2. At r = 1, MF = 1/(2ζ).

Solution: X0 = 5.00 mm; MF = 8.00; ζ = 0.0625; cc = 200 N·s/m; c = 12.5 N·s/m. Check: 40.0 mm at 90.0°.

Feedback on common slips:
- ζ = 0.125, c = 25 N·s/m: "At r = 1, MF = 1/(2ζ): do not forget the 2."

<!-- block: V03-P009 kind: practice -->
[method M4; source v03:L107, L353]

**About how long?** A block of 10 kg on a spring of 4000 N/m with a damper of 40 N·s/m is at rest when a force of 50 N is switched on at 20 rad/s. About how long until the start has died away to 5 % of the steady 62.5 mm?

Hints:
1. The start part shrinks as e^(−ζωn t).
2. Solve e^(−ζωn t) = 0.05.

Solution: ζωn = 2.00 per second; ln(20)/(ζωn) = 1.50 s. The exact value is 1.45 s, and the swing first reaches 95 % of its steady size at 1.56 s. Any answer from 1.44 s to 1.51 s is accepted.

Feedback on common slips:
- 0.150 s: "Use ζωn = 2.00 per second, not ωn."

<!-- block: V03-P010 kind: practice -->
[method M5; source v03:L108, L109]

**A growing swing.** A block of 0.5 kg on a spring of 450 N/m has no damper. A force of 4.5 N is switched on at the natural frequency. How fast does the swing grow? Where is the block after 0.5 s? What happens at 27 rad/s?

Hints:
1. X0 = F0/k; the swing grows by X0 ωn/2 each second.
2. Away from ωn the swing swells and fades every 2π/|ωn − ω|.

Solution: ωn = 30.0 rad/s; X0 = 10.0 mm; 150 mm each second; after 0.5 s the block is at +60.2 mm; at 27 rad/s (r = 0.9) there is a steady part of 52.6 mm, and the swing swells and fades every 2.09 s, up to 100 mm.

Feedback on common slips:
- 300 mm each second: "The growth is X0 ωn/2: do not forget to halve."

---

## 5. Assessment

Eight new questions, two for each aim. Try, check, ask for a hint, try again.

<!-- block: V03-P101 kind: item -->
[LO1; answer rule SSOT 3.6; source v03:L112 to L115]

A block of 4 kg on a spring of 3600 N/m with a damper of 48 N·s/m is pushed by 36 N at 24 rad/s. Find the steady swing and the lag.

Answer boxes: X (mm); φ (degrees).
Answer: X = 20.8 mm; φ = 41.6°. (ωn = 30.0 rad/s, ζ = 0.200, r = 0.800, X0 = 10.0 mm, MF = 2.08.)

Hints:
1. r = ω/ωn and ζ = c/(2√(k m)).
2. MF = 1/√((1 − r²)² + (2ζr)²).

Feedback:
- 27.8 mm: "That leaves out the damper. Include the (2ζr)² term."
- Otherwise: "Find ωn and ζ first, then r, then MF."

After a correct answer: MF = 2.08, so X = 2.08 × 10.0 = 20.8 mm, 41.6° behind.

<!-- block: V03-P102 kind: item -->
[LO1; answer rule SSOT 3.6; source v03:L116 to L120]

A mass of 0.5 kg on a spring of 800 N/m with a damper of 4 N·s/m is forced by 12 N at 9 Hz. Find the steady swing and the lag.

Answer boxes: X (mm); φ (degrees).
Answer: X = 14.5 mm; φ = 164.2°. (ω = 56.5 rad/s, ωn = 40.0 rad/s, ζ = 0.100, r = 1.41, MF = 0.964.)

Hints:
1. Turn 9 Hz into rad/s first.
2. Above the natural frequency the lag is between 90° and 180°.

Feedback:
- 15.8 mm, or 2.7°: "9 Hz is 56.5 rad/s, not 9 rad/s."
- −15.8°: "The lag is between 0° and 180°. When r is above 1, add 180°."
- Otherwise: "Check that ω is in rad/s before you divide by ωn."

After a correct answer: r = 56.5/40 = 1.41, so the mass moves well behind the force: 14.5 mm, 164.2° behind.

<!-- block: V03-P103 kind: item -->
[LO2; marked exactly; source v03:L121 to L124]

A system with natural frequency 12 Hz and ζ = 0.05 is forced at 3 Hz, 12 Hz and 36 Hz. For each, say how the swing compares with the slow push (about the same, far larger, much smaller) and whether the mass is nearly in step, a quarter cycle behind, or nearly opposite.

Answer boxes: for 3, 12 and 36 Hz: size of swing (choice); phase (choice).
Answer: 3 Hz: about the same, nearly in step (MF = 1.07, 1.5°). 12 Hz: far larger, a quarter cycle behind (MF = 10.0, 90°). 36 Hz: much smaller, nearly opposite (MF = 0.125, 177.9°).

Hints:
1. Work out r for each.
2. r well below 1: nearly in step. r equal to 1: a quarter cycle. r well above 1: nearly opposite.

Feedback:
- 36 Hz "nearly in step": "Far above the natural frequency the mass cannot keep up: it moves against the force."
- Otherwise: "Work out r = forced frequency divided by natural frequency for each."

After a correct answer: r = 0.25, 1 and 3 are well below, at and well above the natural frequency.

<!-- block: V03-P104 kind: item -->
[LO2; answer rule SSOT 3.6; source v03:L125 to L128]

For ζ = 0.2, find MF and the lag at r = 0.5, 1 and 2.

Answer boxes: MF and φ for each r.
Answer: MF = 1.29, 2.50 and 0.322; lags 14.9°, 90.0° and 165.1°.

Hints:
1. Use the MF and lag formulas with ζ = 0.2.
2. At r = 1 the lag is 90° for any damper.

Feedback:
- −14.9° at r = 2: "Above r = 1 the lag is more than 90°: 165.1°."
- Otherwise: "Work out 1 − r² and 2ζr for each r, then put them in both formulas."

After a correct answer: the lag passes from below 90° through 90° to above 90° as r goes through 1.

<!-- block: V03-P105 kind: item -->
[LO3; answer rule: ω atol 0.05 rad/s, X atol 0.05 mm, both rtol 0 (SSOT 3.6), so the swing at ωn, 16.7 mm, is not accepted; source v03:L129, L130]

A block of 8 kg on a spring of 12 800 N/m with a damper of 96 N·s/m is forced by 64 N. At what forcing speed is the swing largest, and how large is it?

Answer boxes: ω (rad/s); X (mm).
Answer: ω = 39.1 rad/s; X = 16.9 mm. (ζ = 0.150. At ωn the swing is 16.7 mm; at ωd = 39.5 rad/s it is 16.8 mm.)

Hints:
1. The peak is at r = √(1 − 2ζ²).
2. The largest MF is 1/(2ζ√(1 − ζ²)).

Feedback:
- 40.0 rad/s: "The largest swing is a little below the natural frequency, at r = √(1 − 2ζ²)."
- 16.7 mm: "That is the swing at the natural frequency. The largest swing, a little below it, is larger."
- 39.5 rad/s: "That is the damped frequency of a free swing, not the peak of the forced swing."
- Otherwise: "Find ζ, then the peak r, then multiply by ωn."

After a correct answer: r = √(1 − 2 × 0.150²) = 0.977 of ωn, so ω = 39.1 rad/s.

<!-- block: V03-P106 kind: item -->
[LO3; choice; source v03:L131]

A system has ζ = 0.8. Where is its forced swing largest?

Options:
- (a) At r = 1.
- (b) A little below r = 1.
- (c) There is no peak: the slowest forcing gives the largest swing.

Answer: (c), there is no peak. 1 − 2ζ² = −0.28 is negative. The swing is largest as r goes to 0, and it falls for every r above 0 (MF = 1 at r = 0, 0.912 at r = 0.5, 0.625 at r = 1).

Hints:
1. The peak is at r = √(1 − 2ζ²) only when that number exists.
2. Is 1 − 2 × 0.8² positive?

Feedback:
- (a): "At this damping MF is only 0.625 at r = 1, less than the slow push: there is no peak at all."
- (b): "A peak a little below r = 1 needs 1 − 2ζ² to be positive. Here it is not."
- Otherwise: "Check the sign of 1 − 2ζ²."

After a correct answer: with this much damping, slow forcing gives the largest swing.

<!-- block: V03-P107 kind: item -->
[LO4; estimate accepted from 0.717 s to 0.757 s; source v03:L133, L354]

A block of 3 kg on a spring of 4800 N/m with a damper of 24 N·s/m is at rest when a force of 12 N at its natural frequency is switched on. Estimate how long the start takes to die away to 5 % of the steady swing.

Answer box: t (s).
Answer: about 0.749 s (quick estimate ln(20)/(ζωn)); the exact time is 0.724 s. Both are accepted. (ζ = 0.100, ωn = 40.0 rad/s, X = 12.5 mm.)

Hints:
1. The start part shrinks as e^(−ζωn t).
2. Solve e^(−ζωn t) = 0.05.

Feedback:
- 0.0749 s: "Use ζωn = 4.00 per second, not ωn."
- 30.0 s: "The exponent is ζωn t, not ζ t."
- Otherwise: "Find ζ and ωn, multiply them, then use ln 20."

After a correct answer: ln(20)/4.00 = 0.749 s.

<!-- block: V03-P108 kind: item -->
[LO4; answer rule SSOT 3.6; source v03:L135 to L140]

A block of 1 kg on a spring of 400 N/m with a damper of 8 N·s/m is forced by 8 N at 30 rad/s. It is started once from rest and once after being pulled 30 mm to the right. Find the steady swing in each case.

Answer boxes: X from rest (mm); X from 30 mm (mm).
Answer: 14.4 mm in both cases.

Hints:
1. The steady swing comes from m, k, c, F0 and ω only.
2. The start adds a free swing that dies away.

Feedback:
- 44.4 mm: "The 30 mm pull belongs to the start, which dies away; the steady swing does not depend on it."
- Otherwise: "Work out MF from r and ζ. The starting position does not enter."

After a correct answer: after 2 s the two motions already differ by only about 0.003 mm.

---

## 6. Recap

<!-- block: V03-RC1 kind: recap -->
[the four recall questions are for objectives LO1, LO2, LO3, LO4, in that order]
[route summary]

**Take-away.** Forced near its own frequency, a system swings far more than the force would move it slowly, and only the damping limits the swing. Well below that frequency the mass keeps nearly in step with the force; at it, the mass is a quarter of a cycle behind; well above it, the mass moves nearly opposite.

**Ideas.**
- The slow push X0 = F0/k is the yardstick: MF says how many times larger the swing is.
- Slow forcing: swing near X0, nearly in step. Fast forcing: small swing, nearly opposite.
- At r = 1 the lag is 90° for any damper, and MF = 1/(2ζ).
- The largest swing is a little below the natural frequency; with ζ of 0.707 or more there is no peak.
- Every start dies away; the steady swing does not depend on it.
- With no damper at r = 1 the swing grows without limit, but is never infinite.

**Formulas.**

| Quantity | Formula | When it holds |
|---|---|---|
| Frequency ratio, slow push | r = ω/ωn; X0 = F0/k | force F0 sin ωt |
| Magnification factor | MF = X/X0 = 1/√((1 − r²)² + (2ζr)²) | steady motion |
| Lag | φ = tan⁻¹(2ζr/(1 − r²)), 0° to 180°; add 180° to a negative angle; 90° at r = 1 | steady motion |
| Peak | r = √(1 − 2ζ²); MF = 1/(2ζ√(1 − ζ²)) | ζ < 0.707; no peak above |
| At the natural frequency | MF = 1/(2ζ) | r = 1 exactly |
| Start dies away | t ≈ ln(20)/(ζωn) to 5 % | from rest at r = 1 |
| No damper at r = 1 | swing grows by X0 ωn/2 each second | c = 0 |

**Mistakes to avoid.**
- Wrong: at resonance the swing is infinite. Right: with damping it is finite; with none it grows with time.
- Wrong: the largest swing is exactly at the natural frequency. Right: it is a little below, more so with more damping.
- Wrong: the mass always moves the way the force pushes. Right: above the natural frequency it lags by more than 90°.
- Wrong: a larger force moves the resonance. Right: it makes every swing larger but does not move the peak.
- Wrong: the steady swing depends on how you started. Right: the start dies away.

**Limits.** The force here has the same size at every speed, the damper is ideal, and the swings are small. Nothing here says anything about comfort, wear or safety.

**Recall.**
- X0 is 20 mm and MF is 5. How large is the swing? Answer: 100 mm.
- Far above the natural frequency, what is the lag near? Answer: 180°.
- ζ = 0.8: which forcing speed gives the largest swing? Answer: the slowest; there is no peak.
- Does the steady swing depend on how the motion started? Answer: no.

**Next topic.** Vibration isolation: putting a machine like this on mounts, and how much of its force reaches the floor.

---

## Figure briefs

All figures are original drawings or traces from the model in the style of the Experiment rig. Each has a text alternative.

<!-- block: V03-FIG1 kind: figure -->
**The forced rig.** As the damped rig of Free damped vibration, drawn horizontally, with a force arrow on the block labelled "F0 sin ωt", the x axis with zero at rest and "+x" to the right, and labels "2.50 kg", "1000 N/m" and "10 N·s/m".
Text alternative: "A block of 2.50 kg on a guide joined to a wall by a spring of 1000 N/m and a damper of 10 N·s/m. A force that pushes right and left acts on the block."

<!-- block: V03-FIG2 kind: figure -->
**The force against time.** One cycle of F0 sin ωt, with F0 = 20 N and the time of one cycle, 2π/ω, marked.
Text alternative: "A force that rises to 20 N to the right, falls through zero to 20 N to the left, and returns to zero, once each cycle."

<!-- block: V03-FIG3 kind: figure -->
**Slow and fast.** Part 1, slow: force arrow to the right and block right of rest, both at their largest together. Part 2, fast: force arrow to the right while the block is left of rest.
Text alternative: "Forced slowly, the mass moves with the force. Forced fast, it moves against the force and swings only a little."

<!-- block: V03-FIG4 kind: figure -->
**The response curve.** MF against r from 0 to 3 for ζ = 0.1, with the r = 1 line, the slow-push level MF = 1 and the point (r = 1, MF = 5).
Text alternative: "The swing starts near the slow push, rises to about five times it near the natural frequency, and falls towards zero for fast forcing."

<!-- block: V03-FIG5 kind: figure -->
**Two dampers and three frequencies.** Curves for ζ = 0.1 and 0.2 with their peaks marked, and marks on the axis for the peak, the damped frequency and the natural frequency.
Text alternative: "With more damping the top is lower and a little further to the left. The peak, the damped frequency and the natural frequency are three different points, close together."

<!-- block: V03-FIG6 kind: figure -->
**The phase curve.** Lag from 0° to 180° against r, under the response curve on the same r axis, with a line at 90° and the point (r = 1, 90°).
Text alternative: "The lag is near 0 for slow forcing, 90° at the natural frequency and near 180° for fast forcing."

<!-- block: V03-FIG7 kind: figure -->
**The start, and no damper.** Part 1: the trace from rest at 20 rad/s with the steady part dashed and the start part underneath. Part 2: the trace with no damper, growing between two straight bounding lines.
Text alternative: "With a damper, the swing builds from rest and settles at 100 mm. With none, it grows by the same amount each second without settling."
