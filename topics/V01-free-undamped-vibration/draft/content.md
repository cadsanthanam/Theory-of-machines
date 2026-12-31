# V01 Free undamped vibration: lesson manuscript

<!-- Content version 0.3, draft. Phase B of `docs/PARALLEL_AUTHORING.md`, written on the owner's instruction of 24 December 2026 ("resume the task and finish fully"). Not reviewed by faculty; no source was opened (SSOT 1.4). The design, every number and every answer rule are in `../SSOT.md` revision 0.3; every number below is printed by `../reference/v01_reference.py` (output `../reference/v01_reference_output.txt`).

How to read this file. Each block starts with a marker comment of the form `block: ID kind: ...`. The marker and the short lines in square brackets that follow it (`[fields]`, `[answer rule]`, `[source]`) are notes for the people who will move the text into `lesson.ts` and `content.ts`; they are not learner text. Everything else is learner text. The block kinds follow the implemented topics (G01): overview, scope, symbols, concept (with a quick check), worked, practice, item (assessment), activity, recap, figure. Right is positive; up is positive for the hanging rig; a twist counter-clockwise, seen from the free end of the shaft, is positive. -->

---

## 1. Overview

<!-- block: V01-OV1 kind: overview -->
[route intro; figure V01-FIG1; prior: M01]

**Question.** Pull a mass on a spring a little, or pull it a lot, and let go. Which takes longer to come back?

A machine standing on spring mounts bounces at a rate of its own when something bumps it. A car body does the same on its springs, and so does a gauge needle on its hair spring. In this topic you meet the simplest case: one block on one spring, with nothing to slow it down.

To understand the bounce you need three answers. How long does one swing take? How far does the block go? Where is it fastest?

**Guess first.** You will pull the block 10 mm and let go, then pull it 30 mm and let go. Will the bigger pull take longer to come back, less time, or the same time? Write your guess down. The experiment will show you.

**You will be able to:**
- find how fast a mass on a spring swings, in rad/s and in Hz, and how long one swing takes, from the mass and the spring, from how far the mass sinks when it is hung on the spring, or for a disc on a shaft;
- write down where the mass is at any time after it is let go, and how far it swings;
- say how the time of one swing changes when the mass or the spring changes, and what the size of the pull does to it;
- follow the energy as it passes between the spring and the mass, and use it to find the speed.

About 45 minutes.

**Before you start.** In Links, joints and constrained motion you saw that a block on a straight guide needs one number to say where it is. Here that number is x, how far the block is from its rest position.

<!-- block: V01-SCOPE kind: scope -->
This topic uses an ideal spring: it has no mass, and its force grows exactly with its stretch. There is no friction, no air and no damper, so once the block is let go it swings for ever. Real machines slow down; the next topic, Free damped vibration, adds that. The numbers here belong to this ideal model. They are not measurements.

<!-- block: V01-SYM kind: symbols -->
| Symbol | Meaning | Unit |
|---|---|---|
| m | mass of the block | kg |
| k | stiffness of the spring: the force for each metre of stretch | N/m |
| x | how far the block is from its rest position, right (or up) positive | m (shown in mm) |
| v | velocity of the block, positive to the right | m/s |
| x0, v0 | where the block is and how fast it moves when the clock starts | m, m/s |
| ωn | natural angular frequency | rad/s |
| fn | natural frequency: swings in one second | Hz |
| Tn | natural period: the time of one swing, out and back | s |
| X | amplitude: the largest distance from rest | m (shown in mm) |
| E | total energy of the swing | J |
| δst | static deflection: how far the block sinks when it is hung on the spring | m (shown in mm) |
| g | standard gravity, 9.80665 m/s² | m/s² |
| J | moment of inertia of a disc about its shaft | kg·m² |
| kt | torsional stiffness of a shaft: the torque for each radian of twist | N·m/rad |
| θ | twist angle of the disc, counter-clockwise positive | rad (shown in degrees) |
| G, d, L | shear modulus, diameter and length of a solid round shaft | Pa, m, m |

---

## 2. Concepts

<!-- block: V01-C1 kind: concept -->
[title: What pulls the mass back; figure V01-FIG2]

**Gist.** When you pull the block to one side, the spring pulls it back toward its rest position. The further you pull, the harder it pulls.

The rest position is where the spring is neither stretched nor squashed, so it pushes nothing. Pull the block 20 mm to the right and the spring is stretched by 20 mm. A spring of 1000 N/m then pulls with 1000 × 0.020 = 20 N, toward the wall. Push the block 20 mm to the left and the spring is squashed; it pushes with 20 N, to the right. Either way the force points back toward the rest position.

We write this force as −k x. The minus sign says "back toward the centre": when x is positive the force is negative, and when x is negative the force is positive.

**Equation.** spring force = −k x

**Quick check.** If you pull the block 30 mm instead of 20 mm, how hard does the spring pull?
- (a) 20 N, the same as before. Reply: Not quite. The spring pulls harder the further it is stretched.
- (b) 30 N. Reply: Right. 1000 N/m × 0.030 m = 30 N, toward the wall.
- (c) 45 N. Reply: Not quite. The force grows in step with the stretch, not faster: 1.5 times the pull gives 1.5 times the force.

<!-- block: V01-C2 kind: concept -->
[title: One swing: period and frequency; figure V01-FIG3 part 1]

**Gist.** One swing, out and back, takes a time called the period, Tn. The number of swings in one second is the frequency, fn, in hertz (Hz).

Let the block go and it moves to the other side, stops for an instant, and comes back to where it started. That whole trip is one swing. Its time is the period Tn, in seconds. If one swing takes 0.25 s, the block makes 4 swings every second: its frequency is 4 Hz. So fn = 1/Tn.

The formulas of vibration use a third way of saying the same thing: the angular frequency ωn, in radians per second. One swing is one full turn of 2π radians, so ωn = 2π fn. For the rig of this topic ωn is 20.0 rad/s, which is 3.18 Hz.

**Watch out.** √(k/m) gives ωn, in rad/s, not the frequency in hertz: fn = ωn/2π. A formula that needs ωn, such as the x = x0 cos ωn t of Concept 4, must not be given a value in Hz. Putting 3.18 where 20.0 belongs in that formula describes a block that swings more than six times too slowly.

**Equations.** fn = 1/Tn; ωn = 2π fn; Tn = 2π/ωn

**Quick check.** A block swings 3 times every second. How long is one swing?
- (a) 3 s. Reply: Not quite. 3 is the number of swings in one second, the frequency.
- (b) 0.333 s. Reply: Right. Tn = 1/fn = 1/3 s.
- (c) 0.0531 s. Reply: Not quite. That divides by 2π as well. The period is simply 1/fn.

<!-- block: V01-C3 kind: concept -->
[title: Natural frequency, and why the pull is not in it; figure V01-FIG3 part 2]

**Gist.** A stiffer spring makes the block swing faster. A heavier block swings slower. The size of the pull does not change the time of a swing.

Newton's second law for the block is m x″ = −k x: mass times acceleration equals the spring force. Rearranged, x″ = −(k/m) x. The acceleration is always toward the centre and grows with the distance from it. Motion of this kind repeats at the rate

ωn = √(k/m).

A stiffer spring (larger k) pulls harder for the same stretch, so the block is turned round sooner: faster swings. A heavier block (larger m) is harder to speed up and to stop: slower swings.

Now the pull. Pull twice as far and the spring pulls twice as hard, so the block moves twice as fast at every stage. But it also has twice as far to go. The two cancel exactly, so one swing takes the same time. The size of the swing, X, does not appear anywhere in ωn or Tn.

Because ωn grows with the square root of k/m, the changes are gentler than you might expect. Four times the mass makes each swing take twice as long, not four times as long. Four times the stiffness halves the time.

**Equations.** ωn = √(k/m); Tn = 2π √(m/k)

**Example.** The rig has m = 2.50 kg and k = 1000 N/m. ωn = √(1000/2.5) = √400 = 20.0 rad/s, so fn = 20/2π = 3.18 Hz and Tn = 2π/20 = 0.314 s.

**Quick check.** You hang four times the mass on the same spring. How long does one swing take now?
- (a) Four times as long. Reply: Not quite. The period grows with the square root of the mass. √4 = 2.
- (b) Twice as long. Reply: Right. Tn = 2π √(m/k), and √4 = 2.
- (c) The same time. Reply: Not quite. The pull does not matter, but the mass does: a heavier block is slower to turn round.

<!-- block: V01-C3S kind: concept-side-note -->
[title: Outside the model]

Two cases are not vibrations at all, and the lab refuses them.

With no spring (k = 0), nothing pulls the block back. If it was moving it keeps moving at its starting speed; if it was still it stays where it is. There is no swing and no period.

With a spring that pushes the block away (k less than zero), the push grows as the block moves off, so it runs away faster and faster. With the rig's numbers, a block let go 20 mm from the centre would double its distance in 0.0658 s. Again there is no swing and no period.

<!-- block: V01-C4 kind: concept -->
[title: The motion as a cosine; figure V01-FIG3 part 3]

**Gist.** Let go from rest and the block follows a cosine curve. Give it a push as well and it swings further.

Pull the block to x0 and let go with no push. It starts at x0, moves to −x0 half a period later, and is back at x0 after one period. Its position is

x = x0 cos ωn t,

with ωn t in radians. At t = 0 the cosine is 1, so x = x0, as it must be.

Now give it a push v0 at the same moment. The push adds a sine part:

x = x0 cos ωn t + (v0/ωn) sin ωn t.

The sine part starts at zero, so the block still starts at x0, but now it is already moving. The two parts reach their peaks a quarter of a swing apart, so the swing is not their sum. Its size is

X = √(x0² + (v0/ωn)²).

The velocity of the block at any time follows from the same motion:

v = −x0 ωn sin ωn t + v0 cos ωn t.

At t = 0 this gives v = v0, as it must.

**Signs.** Right is positive. A block left of rest has a negative x0. A push toward the left is a negative v0. Write the signs down before you put numbers in.

**Example.** On the rig, pull 12 mm and push outward at 0.32 m/s. v0/ωn = 0.32/20 = 0.016 m = 16 mm, so X = √(12² + 16²) = 20.0 mm. The block first reaches +20 mm at 0.0464 s, then swings with the same 0.314 s period.

**Equations.** x = x0 cos ωn t + (v0/ωn) sin ωn t; v = −x0 ωn sin ωn t + v0 cos ωn t; X = √(x0² + (v0/ωn)²)

**Quick check.** The block is pulled 12 mm and pushed outward. Will the swing be more or less than 12 mm?
- (a) More than 12 mm. Reply: Right. The push carries it past 12 mm before the spring turns it round.
- (b) Exactly 12 mm. Reply: Not quite. 12 mm would be the swing with no push.
- (c) Less than 12 mm. Reply: Not quite. A push outward adds energy; it cannot make the swing smaller.

<!-- block: V01-C5 kind: concept -->
[title: Where it is fastest, and the energy; figure V01-FIG4]

**Gist.** At the ends of the swing all the energy is in the spring. At the centre it is all in the moving block. The total stays the same.

At each end of the swing the block stops for an instant. It has no energy of motion, but the spring is stretched (or squashed) by X and holds energy ½ k X². At the centre the spring is slack and holds nothing, so all the energy is in the moving block, ½ m v². That is where the block is fastest. In between, the energy is shared. With nothing to take energy away, the total never changes:

½ m v² + ½ k x² = ½ k X².

This gives the speed anywhere without any time: |v| = ωn √(X² − x²). At the centre, x = 0, the speed is the greatest, ωn X. At the ends, x = ±X, it is zero.

The shares are equal where ½ k x² is half the total, at x = X/√2, about 0.707 of the way out. Half way out is not where the energy is half and half: there the spring holds only a quarter of it.

**Example.** On the rig released from 20 mm: E = ½ × 1000 × 0.020² = 0.200 J. At the centre the block moves at 20 × 0.020 = 0.400 m/s. At 14.1 mm from the centre each share is 0.100 J.

**Equations.** E = ½ m v² + ½ k x² = ½ k X²; |v| = ωn √(X² − x²); greatest speed ωn X

**Quick check.** Where is the block fastest?
- (a) At the ends of the swing. Reply: Not quite. At the ends it stops for an instant to turn round.
- (b) At the centre. Reply: Right. There the spring holds no energy, so all of it is energy of motion.
- (c) Half way between the centre and an end. Reply: Not quite. It is still speeding up there; it is fastest at the centre.

<!-- block: V01-C6 kind: concept -->
[title: The hanging mass and the static deflection; figure V01-FIG5]

**Gist.** Hang the block on the spring and it settles lower. It swings about that new rest position at exactly the same rate.

Hang the spring from a hook and the block below it. The block sinks until the spring holds its weight: k δst = m g. That sinking is the static deflection, δst = m g/k. For the rig it is 2.5 × 9.80665/1000 = 0.0245 m, that is 24.5 mm.

Now measure x upward from this new rest position. Move the block up by x and the spring holds a little less, so the spring force minus the weight is −k x: the same law as on the table. So gravity only moves the rest position down; it does not change the swing. The rig swings at 20.0 rad/s whether it lies on the table or hangs.

Since k/m = g/δst, the natural frequency can be found from the sinking alone:

ωn = √(g/δst).

You do not even need the mass. If the mounts behave like ideal springs, stretching in proportion to the load both at rest and while bouncing (steel coil springs nearly do, rubber mounts do not), then measure how far a machine sinks when it is lowered onto them, and you know how fast it will bounce.

**Watch out.** δst must be in metres. Putting 24.5 (millimetres) into √(g/δst) gives a frequency about 32 times too small.

**Equations.** δst = m g/k; ωn = √(g/δst)

**Quick check.** Will the hanging block swing faster, slower or at the same rate as the same block on the table?
- (a) Faster, because gravity helps pull it down. Reply: Not quite. Gravity is the same at every point of the swing, so it only shifts the centre.
- (b) Slower, because it has to lift its weight. Reply: Not quite. At rest the spring already holds the weight; the swing about that point is unchanged.
- (c) At the same rate. Reply: Right. ωn = √(k/m) either way; gravity moves the rest position down by m g/k.

<!-- block: V01-C7 kind: concept -->
[title: The same idea for a disc on a shaft; figure V01-FIG6]

**Gist.** A disc on the end of a shaft twists back and forth in the same way. Its inertia J plays the part of the mass, and the shaft's torsional stiffness kt the part of the spring.

Fix one end of a shaft and put a disc on the other end. Twist the disc by an angle θ and the shaft twists back with a torque −kt θ. Newton's law for turning, J θ″ = −kt θ, has the same form as before. So everything you have learnt carries over:

ωn = √(kt/J), θ = θ0 cos ωn t (let go at rest), and the energy is ½ kt θ² in the shaft plus ½ J (θ′)² in the disc.

For a solid round shaft the torsional stiffness is

kt = G π d⁴/(32 L),

where G is the shear modulus of the material (about 80 GPa for steel), d the diameter and L the length. The group π d⁴/32 is called the polar second moment of area. It grows with the fourth power of the diameter: a shaft twice as thick is 16 times as stiff.

**Watch out.** J here is the disc's moment of inertia, in kg·m². It is not the polar second moment of area of the shaft, which is in m⁴.

**Equations.** ωn = √(kt/J); kt = G π d⁴/(32 L)

**Quick check.** You replace the shaft by a thicker one of the same length. Does the disc twist back and forth faster or slower?
- (a) Faster. Reply: Right. A thicker shaft is much stiffer, so kt grows and ωn = √(kt/J) grows.
- (b) Slower. Reply: Not quite. The shaft has more material, but its stiffness is what matters, and it grows with d⁴.
- (c) The same. Reply: Not quite. The diameter is in kt, so it changes the rate.

---

## 3. Experiment

<!-- block: V01-A001 kind: activity -->
[objective LO3 (main), LO1, LO2; start: paused, block held at +20 mm, empty time axis 0 to 1.571 s, displacement ±37.5 mm, gridlines every 10 mm]

**Pull and let go.**

What you see: a block on a smooth guide, joined to a wall by a spring. The block is 2.50 kg and the spring 1000 N/m. Beside the rig is an empty graph: time across, the block's position up and down.

What to do:
1. Before you start, guess: will a bigger pull take longer to come back, less time, or the same time?
2. Drag the block to one side, or choose a pull of 10 mm, 20 mm or 30 mm. Press Play.
3. Watch the block and the line it draws on the graph. Count the peaks.
4. Press Reset this, choose a different pull, and press Play again.

What to look for: the peaks of the two lines fall at the same times, even though one line is taller than the other.

After one release the lab says: "The mass came back every 0.314 s."
After a second release with a different pull: "The mass comes back every 0.314 s, whether you pull it {a} mm or {b} mm."

If you choose no pull: "The mass was not pulled or pushed, so it stays at rest." If you drag past 30 mm: "The pull stops at 30 mm on this rig."

More: ωn = √(k/m) = 20.0 rad/s = 3.18 Hz; the table of the trace; "Why does the pull not matter?" (Concept 3). The card **Pull and push**: start 12 mm right of rest and moving right at 0.32 m/s. "Pulled 12 mm and pushed outward at 0.32 m/s, the mass swings 20.0 mm each way, in the same 0.314 s."

The activity is explored once you have let go two different pulls. Nothing is marked.

A solved problem can put its own block on the rig (worked example 1 and practice problem 1, the latter only after a right answer or a shown solution). The instruction then reads "Press Play to let this block go.", the lab says "On the rig: the block of worked example 1. Reset this brings back the rig of the lesson." (or "practice problem 1"), and after one swing "This block swings {X} mm each way and comes back every {T} s." Worked example 4 opens the second activity. The link reads "Try it in the lab".

An activity that has been explored is marked "Explored" on its button.

<!-- block: V01-A002 kind: activity -->
[objective LO3, LO1; start: paused, As built, block held at +20 mm, displacement ±25 mm, same time axis]

**Change the mass or the spring.**

What to do:
1. Guess: with four times the mass, will one swing take four times as long, twice as long, or the same time?
2. Choose Four times the mass and press Play. The previous line stays on the graph as a dashed line.
3. Choose Four times the stiffness and press Play.

What to look for: count how many peaks each line makes before the end of the graph. The heavier block makes half as many; the stiffer spring makes twice as many.

The lab says:
- Four times the mass: "With four times the mass each swing takes twice as long: 0.628 s instead of 0.314 s."
- Four times the stiffness: "With a spring four times as stiff each swing takes half as long: 0.157 s instead of 0.314 s."
- As built: "As built, each swing takes 0.314 s."

More: twice the mass gives 0.444 s, half the mass 0.222 s. The rule: the time of one swing grows with √(m/k).

The activity is explored once you have played a choice other than As built.

<!-- block: V01-A003 kind: activity -->
[objective LO4; start: paused, As built at +20 mm; two energy bars and a total line, full scale 0.25 J; the trace is in More]

**Follow the energy.**

What to do:
1. Guess: where will the block be fastest?
2. Press Show energy, then Play.
3. Watch the two bars: the spring's energy and the moving block's energy. Pause when the two bars are the same height.

What to look for: one bar grows exactly as the other shrinks. The top of the pair, the total, never moves.

The lab says: "The energy passes between the spring and the mass, and the two together always make 0.200 J."

More: the block is fastest at the centre, 0.400 m/s, which is ωn X. The shares are equal one eighth of a period after release, at 14.1 mm from the centre, 0.100 J each. "Why?": the spring holds ½ k x², the moving block ½ m v².

The activity is explored once you have pressed Show energy and played the motion.

---

## 4. Solved problems

Right is positive in every problem. Give a direction as a sign, or in words where the answer box asks for words. Answers are accepted within 1 % (more for very small values); the exact rule is noted with each answer box.

<!-- block: V01-P001 kind: worked -->
[methods M1, M4, M5; lab link: the case opens in the Experiment; source v01:L53 to L60, L240, L247, L249, L259]

**A block pushed back toward the wall.** A block of 5 kg sits on a spring of 4500 N/m. When the clock starts it is 8 mm to the right of rest and moving left at 0.45 m/s. Find the natural frequency, the amplitude, where the block is and how fast it moves at 0.05 s, its greatest speed, the energy of the swing, and its speed as it passes 8 mm to the right of rest on the way back.

Given: m = 5 kg; k = 4500 N/m; x0 = 8 mm right of rest; v0 = 0.45 m/s to the left.

1. **Signs.** Right is positive, so x0 = +0.008 m and v0 = −0.45 m/s.
2. **Natural frequency.** ωn = √(k/m) = √(4500/5) = √900 = 30.0 rad/s. fn = 30/2π = 4.77 Hz. Tn = 1/fn = 0.209 s.
3. **Amplitude.** v0/ωn = −0.45/30 = −0.015 m = −15.0 mm. X = √(8² + 15²) = √289 = 17.0 mm.
4. **Position at 0.05 s.** ωn t = 30 × 0.05 = 1.5 rad. cos 1.5 = 0.0707 and sin 1.5 = 0.9975. x = 8 × 0.0707 + (−15) × 0.9975 = 0.566 − 14.96 = −14.4 mm. The block is 14.4 mm left of rest.
5. **Velocity at 0.05 s.** v = −x0 ωn sin ωn t + v0 cos ωn t = −0.008 × 30 × 0.9975 + (−0.45) × 0.0707 = −0.239 − 0.032 = −0.271 m/s. It is still moving left.
6. **Greatest speed and energy.** Greatest speed ωn X = 30 × 0.017 = 0.510 m/s. E = ½ k X² = ½ × 4500 × 0.017² = 0.650 J. Check with the start: ½ k x0² + ½ m v0² = 0.144 + 0.506 = 0.650 J.
7. **Speed passing +8 mm.** |v| = ωn √(X² − x²) = 30 × √(17² − 8²) mm/s = 30 × 15 = 450 mm/s = 0.450 m/s, now moving right. It is the starting speed again: the same place means the same energy.

Answers: ωn = 30.0 rad/s, fn = 4.77 Hz, Tn = 0.209 s; X = 17.0 mm; x = −14.4 mm and v = −0.271 m/s at 0.05 s; greatest speed 0.510 m/s; E = 0.650 J; 0.450 m/s.

What it means: the push makes the swing larger than the pull alone, 17 mm instead of 8 mm.

[fields: ωn rad/s 3 s.f.; fn Hz; Tn s; X mm; x(0.05) mm signed; v(0.05) m/s signed; greatest speed m/s; E J; speed at +8 mm m/s. Answer rule SSOT 3.6]

<!-- block: V01-P002 kind: worked -->
[method M2; no lab link; source v01:L61 to L63]

**A machine lowered onto its springs.** A machine of 120 kg sinks 6.0 mm when it is lowered onto its springs. Find its natural frequency and the total stiffness of the springs.

Given: m = 120 kg; δst = 6.0 mm.

1. **Units first.** δst = 6.0 mm = 0.0060 m. Millimetres must become metres before the square root.
2. **Natural frequency.** ωn = √(g/δst) = √(9.80665/0.0060) = 40.4 rad/s. fn = 40.4/2π = 6.43 Hz. Tn = 0.155 s. The mass was not needed for this.
3. **Stiffness.** k = m g/δst = 120 × 9.80665/0.0060 = 196 133 N/m, about 196 kN/m.
4. **Check.** √(k/m) = √(196 133/120) = 40.4 rad/s, the same.

Answers: ωn = 40.4 rad/s, fn = 6.43 Hz, Tn = 0.155 s; k = 196 kN/m. With g = 9.81 m/s² you get 40.44 instead of 40.43 rad/s; both are accepted.

What it means: a sinking of only 6 mm already means the machine bounces more than six times a second. Softer mounts would let it sink further and bounce more slowly.

[fields: ωn rad/s; fn Hz; Tn s; k kN/m]

<!-- block: V01-P003 kind: worked -->
[method M3; no lab link; source v01:L64 to L74, L242, L243]

**A disc on a steel shaft.** A disc with J = 0.06 kg·m² is fixed to the free end of a solid steel shaft 12 mm in diameter and 0.6 m long. The other end of the shaft is held. Take G = 80 GPa. The disc is twisted 3° and let go. Find the torsional stiffness, the natural frequency, the greatest angular speed, and the angle after 0.005 s and after 0.010 s.

Given: J = 0.06 kg·m²; d = 0.012 m; L = 0.6 m; G = 80 × 10⁹ Pa; θ0 = 3°, let go at rest.

1. **Polar second moment of area.** Jp = π d⁴/32 = π × 0.012⁴/32 = 2.04 × 10⁻⁹ m⁴.
2. **Torsional stiffness.** kt = G Jp/L = 80 × 10⁹ × 2.036 × 10⁻⁹/0.6 = 271 N·m/rad.
3. **Natural frequency.** ωn = √(kt/J) = √(271.4/0.06) = 67.3 rad/s. fn = 10.7 Hz. Tn = 0.0934 s.
4. **Greatest angular speed.** θ0 = 3° = 0.0524 rad. Let go at rest, so θ = θ0 cos ωn t, and the greatest angular speed is ωn θ0 = 67.26 × 0.0524 = 3.52 rad/s.
5. **Angle at 0.005 s.** ωn t = 0.336 rad, cos = 0.944, θ = 3° × 0.944 = 2.83°.
6. **Angle at 0.010 s.** ωn t = 0.673 rad, cos = 0.782, θ = 3° × 0.782 = 2.35°. The disc is still on the starting side, turning back.

Answers: kt = 271 N·m/rad; ωn = 67.3 rad/s, fn = 10.7 Hz, Tn = 0.0934 s; 3.52 rad/s; 2.83° and 2.35°.

What it means: the shaft works as a torsion spring and the disc swings about ten times every second, far too fast to follow by eye.

[fields: kt N·m/rad; ωn rad/s; fn Hz; Tn s; greatest angular speed rad/s; θ(0.005) deg; θ(0.010) deg]

<!-- block: V01-P004 kind: worked -->
[method M6; lab link: Activity 2 shows the same rule with four times the mass; source v01:L75 to L80]

**A test rig that swings once every 0.40 s.** (a) The pull is doubled. How long is one swing? (b) The block is replaced by one 1.5 times as heavy, on the same spring. How long is one swing? (c) With the heavier block, how many times stiffer must the spring be to bring the swing back to 0.40 s?

Given: Tn = 0.40 s with the first block; then the pull doubled; then a block 1.5 times as heavy. The mass and the stiffness themselves are not given.

1. **The rule.** Tn = 2π √(m/k). The pull is not in it, and Tn changes with the square root of m/k.
2. **(a)** The pull does not change the period: Tn = 0.400 s.
3. **(b)** Tn = 0.40 × √1.5 = 0.490 s. Not 0.60 s: the period grows with the square root of the mass.
4. **(c)** For 0.40 s again, m/k must return to its old value. The mass is 1.5 times as large, so the stiffness must also be 1.5 times as large.

Answers: (a) 0.400 s; (b) 0.490 s; (c) 1.5 times as stiff.

What it means: only the ratio of mass to stiffness sets the time of a swing. The size of the pull never enters.

[fields: Tn(a) s; Tn(b) s; factor (c), atol 0.01]

<!-- block: V01-P005 kind: practice -->
[methods M1, M4, M5; lab link; source v01:L81 to L87, L241, L248, L260, L262]

**A block pushed away from the wall.** A block of 0.8 kg is on a spring of 500 N/m. When the clock starts it is 7 mm to the left of rest and moving right at 0.6 m/s. Find the natural frequency, the amplitude, the position and velocity at 0.10 s, the energy, and the speed as it passes 15 mm to the right of rest.

Hints:
1. Write the signs first. Left of rest is negative, so x0 = −0.007 m; moving right is positive, so v0 = +0.6 m/s.
2. Find ωn = √(k/m), then v0/ωn in millimetres. The amplitude combines x0 and v0/ωn at right angles.

Solution:
1. x0 = −0.007 m, v0 = +0.6 m/s.
2. ωn = √(500/0.8) = √625 = 25.0 rad/s; fn = 3.98 Hz; Tn = 0.251 s.
3. v0/ωn = 0.6/25 = 0.024 m = 24.0 mm. X = √(7² + 24²) = √625 = 25.0 mm.
4. At 0.10 s, ωn t = 2.5 rad, cos 2.5 = −0.8011, sin 2.5 = 0.5985. x = −7 × (−0.8011) + 24 × 0.5985 = 5.61 + 14.36 = +20.0 mm, right of rest.
5. v = −x0 ωn sin ωn t + v0 cos ωn t = 0.007 × 25 × 0.5985 + 0.6 × (−0.8011) = 0.105 − 0.481 = −0.376 m/s, moving left.
6. Greatest speed ωn X = 25 × 0.025 = 0.625 m/s. E = ½ × 500 × 0.025² = 0.156 J.
7. Passing +15 mm: |v| = 25 × √(25² − 15²) = 25 × 20 = 500 mm/s = 0.500 m/s.

Answers: 25.0 rad/s, 3.98 Hz, 0.251 s; X = 25.0 mm; x = +20.0 mm and v = −0.376 m/s at 0.10 s; E = 0.156 J; 0.500 m/s.

Feedback on common slips:
- X = 31.0 mm: "The two parts are a quarter of a swing apart in time. Combine them as √(x0² + (v0/ωn)²), not as a sum."
- x = +8.76 mm at 0.10 s: "Check the sign of x0. Left of rest is negative: x0 = −7 mm."
- x = +5.61 mm: "Include the (v0/ωn) sin ωn t part: the push matters."
- x = −5.95 mm: "ωn t must be in radians. 2.5 rad is about 143°, not 2.5°."

[fields as P001; answer rule SSOT 3.6]

<!-- block: V01-P006 kind: practice -->
[method M3; no lab link; source v01:L88 to L95, L244, L263]

**A disc on a thicker shaft.** A disc with J = 0.25 kg·m² is fixed to the free end of a solid steel shaft 20 mm in diameter and 0.5 m long, held at its other end. G = 80 GPa. The disc is twisted 2° and let go. Find the torsional stiffness, the natural frequency, the greatest angular speed and the angle after 0.01 s.

Hints:
1. Find Jp = π d⁴/32 with d in metres: d = 0.020 m.
2. Then kt = G Jp/L and ωn = √(kt/J). Change 2° to radians for the angular speed.

Solution:
1. Jp = π × 0.020⁴/32 = 1.571 × 10⁻⁸ m⁴.
2. kt = 80 × 10⁹ × 1.571 × 10⁻⁸/0.5 = 2513 N·m/rad.
3. ωn = √(2513/0.25) = 100.3 rad/s; fn = 16.0 Hz; Tn = 0.0627 s.
4. θ0 = 2° = 0.0349 rad. Greatest angular speed ωn θ0 = 100.3 × 0.0349 = 3.50 rad/s.
5. At 0.01 s, ωn t = 1.003 rad, cos = 0.538. θ = 2° × 0.538 = +1.08°.

Answers: kt = 2513 N·m/rad; ωn = 100 rad/s, fn = 16.0 Hz, Tn = 0.0627 s; 3.50 rad/s; +1.08°.

Feedback on common slips:
- kt 2500 times too large: "The diameter is raised to the fourth power. Use d⁴, not d², with d = 0.020 m."
- ωn = 0.00997 rad/s: "J goes underneath: ωn = √(kt/J)."
- Angular speed 201 rad/s: "Change 2° to radians (multiply by π/180) before you multiply by ωn."

<!-- block: V01-P007 kind: practice -->
[method M2; no lab link; source v01:L96, L97, L264]

**A motor on its mounts.** A motor sinks 2.5 mm when it is set on its mounts. Find its natural frequency, and the speed in rev/min at which a motor would turn once for every swing.

Hints:
1. Change 2.5 mm to metres first: 0.0025 m.
2. One turn for every swing means turns per minute = 60 × fn.

Solution:
1. ωn = √(9.80665/0.0025) = 62.6 rad/s; fn = 62.6/2π = 9.97 Hz; Tn = 0.100 s.
2. N = 60 × 9.968 = 598 rev/min.

Answers: ωn = 62.6 rad/s, fn = 9.97 Hz; 598 rev/min.

What it means: a motor running near 600 rev/min would push this system almost exactly at its own rate. The topic Forced vibration and resonance shows why that matters.

Feedback on common slips:
- 1.98 rad/s: "δst must be in metres: 2.5 mm = 0.0025 m."
- 3758 rev/min: "That multiplies ωn by 60. Use fn, the swings per second, not ωn."

<!-- block: V01-P008 kind: practice -->
[method M6; no lab link; source v01:L98 to L102]

**A new spring and a new block.** A rig vibrates at 5.0 Hz. Its spring is replaced by one 4 times as stiff and its block by one 2 times as heavy. Find the new frequency and period. Then: by how many times must the original block's mass be multiplied to bring the frequency back to 5.0 Hz with the new spring?

Hints:
1. fn grows with √(k/m).
2. What happens to k/m when k is 4 times and m is 2 times as large?

Solution:
1. k/m becomes 4/2 = 2 times as large, so fn = 5.0 × √2 = 7.07 Hz and Tn = 1/7.07 = 0.141 s.
2. For 5.0 Hz again, k/m must return to its old value. With 4 times the stiffness the mass must be 4 times the original.

Answers: 7.07 Hz; 0.141 s; 4 times.

Feedback on common slips:
- 10.0 Hz: "The frequency grows with the square root of k/m, not with k/m itself."
- 3.54 Hz: "k/m is 4 over 2, not 2 over 4. A stiffer spring raises the frequency."

---

## 5. Assessment

Questions you have not seen before. Check your answer, ask for a hint if you need one, and try again as often as you like. Right is positive.

<!-- block: V01-P101 kind: item -->
[LO1; answer rule SSOT 3.6: rtol 0.01, atol 0.001 Hz and 0.0001 s; source v01:L105 to L107]

A disc with an inertia of 0.032 kg·m² is on a shaft of torsional stiffness 800 N·m/rad. Find its natural frequency in Hz and its period.

Answer boxes: fn (Hz); Tn (s).
Answer: fn = 25.2 Hz; Tn = 0.0397 s. (ωn = 158 rad/s.)

Hints:
1. ωn = √(kt/J) gives rad/s.
2. fn = ωn/2π; Tn = 1/fn.

Feedback:
- 158 Hz: "158 is ωn in rad/s. Divide by 2π to get Hz."
- 993 Hz: "Divide ωn by 2π; do not multiply."
- 0.00632: "The inertia goes underneath: ωn = √(kt/J)."
- Otherwise: "Find ωn from kt and J first, then turn it into Hz."

After a correct answer: ωn = √(800/0.032) = 158 rad/s, so fn = 158/2π = 25.2 Hz and Tn = 0.0397 s.

<!-- block: V01-P102 kind: item -->
[LO1; answer rule SSOT 3.6: rtol 0.01, atol 0.001 Hz and 1 N/m; g = 9.81 also accepted; source v01:L108 to L111, L265]

A pump of 60 kg sinks 4.0 mm when it is lowered onto its mounts. Find its natural frequency in Hz and the total stiffness of the mounts.

Answer boxes: fn (Hz); k (N/m).
Answer: fn = 7.88 Hz (ωn = 49.5 rad/s); k = 147 100 N/m, about 147 kN/m.

Hints:
1. ωn = √(g/δst), with δst in metres.
2. k = m g/δst.

Feedback:
- 0.249 Hz, or 1.57 rad/s entered as a frequency: "The static deflection must be in metres: 4.0 mm = 0.0040 m."
- 49.5: "That is ωn in rad/s. Divide by 2π for Hz."
- 147 N/m: "δst must be in metres for the stiffness too."
- Otherwise: "The sinking alone gives the frequency; the mass is needed only for the stiffness."

After a correct answer: ωn = √(9.80665/0.0040) = 49.5 rad/s, fn = 7.88 Hz; k = 60 × 9.80665/0.0040 = 147 100 N/m.

<!-- block: V01-P103 kind: item -->
[LO2; answer rule SSOT 3.6: rtol 0.01, atol 0.05 mm; x signed; source v01:L112 to L119, L245, L261]

A block of 3 kg on a spring of 2700 N/m is 5 mm to the right of rest and moving right at 0.36 m/s when the clock starts. Find the amplitude, and the position at 0.08 s.

Answer boxes: X (mm); x at 0.08 s (mm, right positive).
Answer: X = 13.0 mm; x = +4.42 mm (right of rest).

Hints:
1. ωn = √(k/m), then v0/ωn in mm.
2. x = x0 cos ωn t + (v0/ωn) sin ωn t, with ωn t in radians.

Feedback:
- 17.0 mm: "The two parts are a quarter of a swing apart in time: X = √(x0² + (v0/ωn)²), not their sum."
- 5.0 mm: "The starting speed adds to the swing."
- 360 mm: "Divide v0 by ωn before you combine it with x0."
- −3.69 mm: "Include the (v0/ωn) sin ωn t part."
- 5.50 mm: "Use radians, not degrees, for ωn t."
- Otherwise: "Write x0 and v0 with their signs, find ωn, then use the formula for x."

After a correct answer: ωn = 30 rad/s, v0/ωn = 12 mm, X = √(5² + 12²) = 13.0 mm. At 0.08 s, ωn t = 2.4 rad: x = 5 cos 2.4 + 12 sin 2.4 = −3.69 + 8.11 = +4.42 mm.

<!-- block: V01-P104 kind: item -->
[LO2; answer rule SSOT 3.6: rtol 0.01, atol 0.05 mm and 0.0001 s; x signed; source v01:L120 to L128, L266]

A block of 0.5 kg on a spring of 800 N/m is struck at its rest position and starts moving left at 0.6 m/s. Where is it at 0.03 s, and when does it first reach its leftmost point?

Answer boxes: x at 0.03 s (mm, right positive); time of the first leftmost point (s).
Answer: x = −14.0 mm (14.0 mm left of rest); 0.0393 s, a quarter of a period.

Hints:
1. Left is negative: v0 = −0.6 m/s, and x0 = 0.
2. With x0 = 0, x = (v0/ωn) sin ωn t.

Feedback:
- +14.0 mm: "The block was moving left, so v0 is negative and the block is left of rest."
- 0.157 s: "That is a whole period. The leftmost point comes a quarter of the way through."
- 0.0785 s: "That is half a period; by then the block is back at the centre."
- Otherwise: "Find ωn first. The block starts at the centre, so only the sine part is left."

After a correct answer: ωn = √(800/0.5) = 40 rad/s, v0/ωn = −15 mm. At 0.03 s, x = −15 sin 1.2 = −14.0 mm. The block is furthest left a quarter period after the start: Tn/4 = 0.157/4 = 0.0393 s.

<!-- block: V01-P105 kind: item -->
[LO3; answer rule SSOT 3.6: rtol 0.01, atol 0.0001 s; source v01:L129, L130]

A rig swings once every 0.30 s. Its block is replaced by one 2.25 times as heavy, on the same spring. How long does one swing take now? Answer without working out k or m.

Answer box: Tn (s).
Answer: 0.450 s.

Hints:
1. Tn grows with √m when the spring is unchanged.
2. √2.25 = 1.5.

Feedback:
- 0.675 s: "The period grows with the square root of the mass, not with the mass itself."
- 0.200 s: "A heavier block swings more slowly, so the period gets longer."
- Otherwise: "Multiply the old period by the square root of the mass factor."

After a correct answer: Tn = 0.30 × √2.25 = 0.30 × 1.5 = 0.450 s.

<!-- block: V01-P106 kind: item -->
[LO3; marked on the exact set {a, c, d}; source v01:L131 to L137]

A rig of 1.5 kg on 2400 N/m swings once every 0.157 s. Choose every change that leaves the time of one swing unchanged.
- (a) Pull it twice as far before letting go.
- (b) Double the mass.
- (c) Double both the mass and the stiffness.
- (d) Hang the same rig vertically.
- (e) Double the stiffness.

Answer: (a), (c) and (d).

Hints:
1. Which of these change k/m?
2. Gravity moves the rest position only.

Feedback:
- (a) left out: "The pull changes the size of the swing, not its time."
- (d) left out: "Hanging it lowers the rest position by m g/k, 6.13 mm here; the rate stays √(k/m)."
- (b) chosen: "Doubling the mass changes k/m. The swing would take 0.222 s."
- (e) chosen: "Doubling the stiffness changes k/m. The swing would take 0.111 s."

After a correct answer: only k/m sets the period. (a) and (d) leave k and m alone; (c) changes both by the same factor, so k/m is unchanged.

<!-- block: V01-P107 kind: item -->
[LO4; answer rule SSOT 3.6: rtol 0.01, atol 0.001 m/s; source v01:L138 to L144]

A block of 1.2 kg on a spring of 750 N/m is pulled 24 mm and let go. How fast is it moving as it passes 12 mm from its rest position?

Answer box: speed (m/s).
Answer: 0.520 m/s. (Its greatest speed, at the centre, is 0.600 m/s.)

Hints:
1. The energy at release, ½ k X², equals the energy at 12 mm, ½ k x² + ½ m v².
2. This gives |v| = ωn √(X² − x²).

Feedback:
- 0.300 m/s: "Half way out is not half speed: the speed is ωn √(X² − x²)."
- 0.600 m/s: "That is the speed at the centre. At 12 mm the spring still holds some energy."
- Otherwise: "Use the energy: what the spring has lost between 24 mm and 12 mm, the block has gained."

After a correct answer: ωn = √(750/1.2) = 25 rad/s; |v| = 25 × √(24² − 12²) mm/s = 520 mm/s = 0.520 m/s.

<!-- block: V01-P108 kind: item -->
[LO4; answer rule SSOT 3.6: rtol 0.01, atol 0.05 mm and 0.0005 J; source v01:L145 to L147]

A block of 2 kg on a spring of 1800 N/m swings 30 mm each way. Where is the energy shared equally between the spring and the moving block, and how much is each share?

Answer boxes: distance from rest (mm); each share (J).
Answer: 21.2 mm on either side of rest; each share 0.405 J (the total is 0.810 J).

Hints:
1. The total energy is E = ½ k X².
2. Equal shares mean ½ k x² = ½ E, so x = X/√2.

Feedback:
- 15 mm: "At half the amplitude the spring holds only a quarter of the energy, 0.203 J. The spring's energy grows with x²."
- 0.810 J for each share: "That is the total. Each share is half of it."
- Otherwise: "Find the total first, then the position where the spring holds half of it."

After a correct answer: E = ½ × 1800 × 0.030² = 0.810 J; each share 0.405 J at x = 30/√2 = 21.2 mm.

---

## 6. Recap

<!-- block: V01-RC1 kind: recap -->
[the four recall questions are for objectives LO1, LO2, LO3, LO4, in that order]
[route summary]

**Take-away.** A mass on a spring swings at a rate set by the mass and the spring alone. A bigger pull gives a bigger swing in the same time.

**Ideas.**
- The spring always pulls the mass back toward its rest position, harder the further it is pulled.
- The time of one swing is the period Tn; the swings per second are the frequency fn; formulas use ωn = 2π fn in rad/s.
- ωn = √(k/m): stiffer is faster, heavier is slower, and the size of the pull does not matter.
- Released with a push, the mass swings further: X = √(x0² + (v0/ωn)²).
- The energy passes between the spring and the mass; the total stays ½ k X², and the mass is fastest at the centre.
- Hanging the mass moves its rest position down by δst = m g/k and nothing else, so ωn = √(g/δst).
- A disc on a shaft behaves the same way, with J for m and kt for k.

**Formulas.**

| Quantity | Formula | When it holds |
|---|---|---|
| Natural frequency | ωn = √(k/m); ωn = √(kt/J) | linear spring, no damping |
| In cycles and time | fn = ωn/2π; Tn = 1/fn = 2π/ωn | ωn in rad/s |
| From the static deflection | ωn = √(g/δst) | δst in metres |
| Solid round shaft | kt = G π d⁴/(32 L) | elastic shaft |
| Motion | x = x0 cos ωn t + (v0/ωn) sin ωn t; v = −x0 ωn sin ωn t + v0 cos ωn t; X = √(x0² + (v0/ωn)²) | ωn t in radians |
| Energy | ½ m v² + ½ k x² = ½ k X²; greatest speed ωn X | no losses |

**Mistakes to avoid.**
- Wrong: a bigger pull takes longer to come back. Right: it takes the same time; it just swings further.
- Wrong: a heavier mass swings faster. Right: it swings slower; four times the mass doubles the period.
- Wrong: gravity changes the frequency of a hanging mass. Right: it only moves the rest position down.
- Wrong: the mass is fastest at the ends. Right: it stops at the ends and is fastest at the centre.
- Wrong: √(k/m) is the frequency in Hz. Right: it is ωn in rad/s; fn = ωn/2π.

**Limits.** The model has no damping, so it swings for ever; a real machine slows down. The spring has no mass and its force follows its stretch exactly. Nothing here says whether a part is strong enough or a ride is comfortable.

**Recall.**
- How do you find the natural frequency of a machine from how far it sinks on its mounts? Answer: ωn = √(g/δst), with δst in metres; the mass is not needed.
- Why is the swing of a block that is pulled and pushed larger than the pull? Answer: the push gives it extra energy, so it travels further before the spring turns it round: X = √(x0² + (v0/ωn)²).
- What happens to the period when the mass is made four times as large? Answer: it doubles, because Tn grows with √m.
- Where on its swing does a block have equal energy in the spring and in its motion? Answer: at X/√2 from the centre, about 0.71 of the way out.

**Next topic.** Free damped vibration: the same rig with a damper added, so the swing dies away.

---

## Figure briefs

All figures are original drawings in the style of the Experiment rig. None is copied from a book. Each has a text alternative for screen readers.

<!-- block: V01-FIG1 kind: figure -->
**The rig.** Draw, left to right: a fixed wall with hatching; a coil spring from the wall to a rectangular block; the block resting on a straight horizontal guide. Label the block "2.50 kg" and the spring "1000 N/m". Below the guide draw an x axis with its zero at the block's rest position, a mark "+x" and an arrow pointing right.
Text alternative: "A block of 2.50 kg on a smooth horizontal guide, joined to a wall on the left by a spring of 1000 N/m. The position x is measured from the rest position, positive to the right."

<!-- block: V01-FIG2 kind: figure -->
**What pulls the mass back.** Two copies of the rig, one above the other. Top: the block 20 mm right of rest, spring stretched, a force arrow on the block pointing left, labelled "20 N". Bottom: the block 20 mm left of rest, spring squashed, the arrow pointing right, labelled "20 N". A dashed vertical line marks the rest position in both.
Text alternative: "Pulled 20 mm right, the spring pulls the block 20 N to the left. Pushed 20 mm left, the spring pushes it 20 N to the right. The force always points back to the rest position."

<!-- block: V01-FIG3 kind: figure -->
**Swing traces.** Three panels on the same time axis, 0 to 0.63 s, position in mm upward.
Part 1: one cosine trace starting at +20 mm; a bracket between two neighbouring peaks labelled "one period, 0.314 s".
Part 2: two cosine traces, starting at +10 mm and +30 mm, with vertical dotted lines through their peaks showing the peaks fall at the same times.
Part 3: the trace that starts at +12 mm with a push outward; its first peak at +20 mm and 0.0464 s marked with a dot; a dashed line at +12 mm for comparison.
Text alternative: "Part 1: one swing of the rig takes 0.314 s. Part 2: released from 10 mm and from 30 mm, the rig reaches its peaks at the same times; only the height differs. Part 3: started at 12 mm with a push, the rig first reaches 20 mm at 0.0464 s."

<!-- block: V01-FIG4 kind: figure -->
**Energy bars.** Three small sketches of the rig, each with two bars beside it (spring, moving block) and a horizontal line for the total at 0.200 J. Left: block at the end of its swing, spring bar full (0.200 J), motion bar empty. Middle: block 14.1 mm from the centre, both bars at 0.100 J. Right: block at the centre, spring bar empty, motion bar full (0.200 J).
Text alternative: "At the end of the swing all 0.200 J is in the spring. At 14.1 mm from the centre each holds 0.100 J. At the centre all 0.200 J is in the moving block."

<!-- block: V01-FIG5 kind: figure -->
**The hanging rig.** A spring hanging from a fixed beam with the block below it. Show three outlines of the block side by side: where it would hang with the spring unstretched; its rest position 24.5 mm lower, labelled "δst"; and the block displaced up from that rest position by x, with an arrow labelled "+x, up". Mark the weight m g with a downward arrow.
Text alternative: "Hung on the spring, the block sinks by the static deflection δst, 24.5 mm for this rig, and swings about that lower rest position. Up is positive."

<!-- block: V01-FIG6 kind: figure -->
**Disc on a shaft.** A horizontal shaft held in a fixed clamp at its left end, with a disc on its right end. Mark d (diameter) and L (length) on the shaft. On the disc draw a curved arrow labelled "θ, counter-clockwise positive, seen from the free end".
Text alternative: "A disc on the free end of a round shaft whose other end is clamped. The disc twists by an angle θ; seen from the free end, counter-clockwise is positive."
