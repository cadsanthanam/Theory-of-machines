<!--
C02 Follower motion laws: lesson manuscript. Draft for faculty review. It follows SSOT.md revision 0.3, sections 3.1 to 3.7.
Every number comes from reference/c02_reference_output.txt (c02) or chapters/CH04-cams/reference/ch04_reference_output.txt (ch04).

Comments like this one, and the block markers, are not learner text. Each block starts with <!-- block: ID kind: ... -->.
Inside a problem, "answer:" gives the value the check accepts, and "slip:" gives a wrong answer with its feedback.
"Figure brief" says what to draw; "Text alternative" is what a screen reader hears.
Conventions on every screen: the cam turns anticlockwise; up (away from the cam) is positive; displacement is measured
upward from the follower's lowest position.
-->

# Follower motion laws

<!-- block: C02-OV kind: overview -->

## Overview

**Question.** Four ways to lift a follower 20 mm in a tenth of a second. Which needs the least acceleration, and which asks for an acceleration that is not a finite number?

A cam on a packaging line lifts a pusher, holds it while a carton slides under, and lowers it again, once every turn. An engine's valve is opened the same way. Before anyone cuts the cam, someone has to decide how the follower should move: how fast it starts, how fast it goes, and how it stops.

That choice is called the motion law. In this topic you will compare four of them on one motion.

**Guess first.** The follower rises 20 mm while the cam turns 120°. Which law do you think needs the smallest acceleration: moving at a steady speed, or starting and stopping gently? Write your guess down. The experiment will show you.

**Figure brief.** A cam and roller follower beside its displacement diagram, with one dot on both. Caption: "The cam turns at 200 rev/min. The follower rises 20 mm in a tenth of a second, waits, comes back and waits again."

**Text alternative.** A follower in its guide beside a dial that shows how far the cam has turned; the cam’s shape is not drawn. Next to it, a graph of the follower's height against the cam angle: it climbs from 0 to 20 mm, stays level, falls back to 0 and stays level.

**What you need already.** In *Cam and follower basics* you followed one point of the follower, its trace point, and measured how far it was above its lowest position. Here you choose how that point should move. <!-- link: C01 -->

**What you will be able to do.**
1. Read a displacement diagram and turn any cam angle into a time.
2. For a named law, find the displacement, velocity and acceleration at a cam angle, with their signs, and the largest values.
3. Find where the velocity, the acceleration or the jerk jumps, and say what each jump means.
4. Rank the four laws for one stroke, and say what a faster cam or a longer stroke does to them.

**Primary action:** Start the experiment. Secondary link: Concepts.

---

## Scope and symbols

<!-- block: C02-SC kind: scope -->

This topic is about the motion of the follower along its line, not about the shape of the cam that gives it. The cam turns at one steady speed and the follower always touches it. Nothing here shows springs, forces or wear.
<!-- status: draft content, faculty review pending -->

One turn of the cam has four parts, in this order: a rise, a wait at the top, a return and a wait at the bottom. A wait is called a dwell.

A cam angle where one piece of the motion ends and the next begins is called a join. Uniform acceleration and retardation also has a join half way through each of its strokes. At a join, the values shown are those of the piece that starts there. On a motion that rises over 120° and waits to 180°, the values shown at exactly 180° are those of the return, not of the wait.

| Symbol | Meaning | Unit |
|---|---|---|
| h | Lift: how far the follower travels in all | mm |
| θ | Cam angle, measured from the start of the rise | degrees or rad |
| β | Cam angle taken by one stroke (rise or return) | degrees or rad |
| u | Fraction of the stroke done, from 0 to 1 | none |
| ω | Cam speed | rad/s |
| N | Cam speed | rev/min |
| t | Time from the start of the rise | s |
| T | Time taken by one stroke | s |
| s | Displacement of the follower above its lowest position | mm |
| v | Velocity of the follower, up positive | m/s |
| a | Acceleration of the follower, up positive | m/s² |
| j | Jerk: how fast the acceleration changes | m/s³ |
| f(u) | The motion law: fraction of the lift done at fraction u of the stroke | none |

---

## Concepts

<!-- block: C02-C1 kind: concept -->

### The displacement diagram

**Gist.** One turn of the cam makes one picture.

**Body.** Put the cam angle along the bottom, from 0° to 360°, and the follower's height above its lowest position up the side. The picture shows a rise, a wait at the top, a return and a wait at the bottom. The height of the picture is the lift. The width of each part is the cam angle it takes.

**Figure brief.** The diagram of the motion used in this topic: rise 120°, dwell 60°, return 90°, dwell 90°, lift 20 mm. "Rise", "Dwell", "Return", "Dwell" written above the axis.

**Text alternative.** The curve climbs from 0 to 20 mm between 0° and 120°, stays at 20 mm to 180°, comes down between 180° and 270°, and stays at 0 until 360°.

**Check (unmarked).** Where on the rise is the follower moving fastest?
- Options: At the start of the rise. / Half way up the rise. / At the top of the rise.
- Answer: half way up.
- Replies:
  - At the start: "The curve is flat at the start, so the follower is only just beginning to move."
  - Half way: "Right. The curve is steepest there."
  - At the top: "The curve has levelled off there: the follower is just coming to rest."

<!-- block: C02-C2 kind: concept -->

### From cam angle to time

**Gist.** The shape of the diagram does not depend on speed. How fast the follower moves does.

**Body.**
- A cam at N rev/min turns at ω = 2πN/60 rad/s.
- The time to turn through θ is t = θ/ω. A stroke of cam angle β takes T = β/ω.
- At 200 rev/min one turn takes 0.300 s, so a 120° rise takes 0.100 s.
- Turn the cam twice as fast and the velocity doubles, the acceleration becomes four times as large and the jerk eight times as large.

**Equations.** ω = 2πN/60; t = θ/ω; T = β/ω.

**Figure brief.** The diagram with a second axis in seconds under the degrees.

**Text alternative.** The same curve with times marked: 0.100 s at 120°, 0.150 s at 180°, 0.225 s at 270° and 0.300 s at 360°.

<!-- source: c02 L52 to L56, L88, L89 -->

**Check (unmarked).** At 400 rev/min, how long does the 120° rise take?
- Options: 0.050 s. / 0.100 s. / 0.200 s.
- Answer: 0.050 s.
- Replies:
  - 0.050 s: "Right. Twice the speed takes half the time."
  - 0.100 s: "That is the time at 200 rev/min."
  - 0.200 s: "A faster cam takes less time, not more."

<!-- block: C02-C3 kind: concept -->

### One law, any stroke

**Gist.** Write every law for a stroke of unit size, then stretch it to fit your lift and your time.

**Body.**
- u is the fraction of the stroke already done: u = (θ − θ₀)/β, where θ₀ is the cam angle where the stroke starts.
- A rise is s = h f(u). A return is s = h(1 − f(u)): the same law, turned upside down.
- Velocity v = (h/T) f′(u). Acceleration a = (h/T²) f″(u). Jerk j = (h/T³) f‴(u). On a return all three change sign. Here f′(u) is the slope of f against u, f″(u) is the slope of f′, and f‴(u) is the slope of f″.
- Up is positive, so the velocity on the way back down is negative.

**Figure brief.** One stroke with u marked 0, 1/4, 1/2, 3/4 and 1 along the bottom.

**Text alternative.** A single rising curve with five equally spaced marks.

**Check (unmarked).** On the return, is the velocity positive or negative?
- Options: positive / negative / zero.
- Answer: negative.
- Replies:
  - positive: "The follower is coming down, and up is positive."
  - negative: "Right. It is coming down, and up is positive."
  - zero: "It is zero only at the ends of the stroke and in the dwells."

<!-- block: C02-C4 kind: concept -->

### Four laws

**Gist.** On the displacement diagram the four look much alike. Their velocity and acceleration do not.

**Body.**

| Law | f(u) | How it moves |
|---|---|---|
| Uniform velocity | u | The same distance for every degree |
| Simple harmonic | (1 − cos πu)/2 | Like the height of a point going half way round a circle of diameter h |
| Uniform acceleration and retardation | 2u² to half way, then 1 − 2(1 − u)² | Speeds up steadily, then slows down steadily |
| Cycloidal | u − sin(2πu)/(2π) | Like a point on a rolling circle |

At 30° of a 120° rise (u = 1/4), with a 20 mm lift, the four are at 5.00 mm, 2.93 mm, 2.50 mm and 1.82 mm.

**More.** A fifth law, the 3-4-5 polynomial f(u) = 10u³ − 15u⁴ + 6u⁵, is used in *Cam design constraints*. Simple harmonic motion up over 180° and down over 180° is exactly the motion of a flat face on the round disc cam of *Cam and follower basics*.

<!-- source: c02 L97 to L138; L242 to L244 -->

**Figure brief.** The four displacement curves over one stroke on one axis, each in its own line style and named.

**Text alternative.** All four curves start at 0 and end at the full lift. Uniform velocity is a straight line. The other three start flat and end flat; cycloidal stays lowest at the start.

**Check (unmarked).** Which law will have the largest velocity half way up?
- Options: uniform velocity / simple harmonic / uniform acceleration and cycloidal together / all equal.
- Answer: uniform acceleration and cycloidal together.
- Replies:
  - uniform velocity: "It has the smallest largest velocity, because it never needs to speed up."
  - simple harmonic: "Simple harmonic is next above uniform velocity, at π/2 times h/T."
  - uniform acceleration and cycloidal: "Right. Both reach 2 h/T half way."
  - all equal: "The curves cross half way up, but their slopes there differ."

**A common mistake.** A smooth-looking displacement curve does not mean a smooth motion.

<!-- block: C02-C5 kind: concept -->

### Where a stroke meets a dwell

**Gist.** A jump in one quantity makes the next quantity up not a finite number.

**Body.**
- If the velocity jumps, the acceleration at that instant is not a finite number: no number, however large, describes a change in no time at all.
- If the acceleration jumps, the jerk is not a finite number.
- Uniform velocity: the velocity jumps at both ends of a stroke.
- Simple harmonic: the acceleration jumps at both ends.
- Uniform acceleration and retardation: the acceleration jumps at both ends and also half way.
- Cycloidal: velocity and acceleration both start and end at zero, so neither jumps. Only the jerk jumps, and by a finite amount.

**Figure brief.** The acceleration of a simple harmonic rise, with the two jumps drawn as dotted vertical steps and filled dots on the side that owns the angle. Arrows labelled "not finite" on the jerk.

**Text alternative.** The acceleration starts at zero, jumps to a positive value, falls smoothly through zero to a negative value, and jumps back to zero.

**Check (unmarked).** For uniform velocity, is the acceleration zero at the very start of the rise?
- Options: yes, it is zero. / no, it is not a finite number. / it is very large but finite.
- Answer: no, it is not a finite number.
- Replies:
  - zero: "It is zero just before and just after, but at that instant the velocity changes in no time."
  - not finite: "Right. The velocity changes in no time at all."
  - very large: "However large you choose it, a change in no time is larger."

**Common mistakes.** The cycloidal law still has a jump: its jerk jumps. A jump does not mean "very large".

<!-- block: C02-C6 kind: concept -->

### Choosing a law

**Gist.** The law with the smallest peak is not always the best.

**Body.** For one stroke, the largest velocity is (h/T) times a number for that law, and the largest acceleration is (h/T²) times another.

| Law | Largest velocity ÷ (h/T) | Largest acceleration ÷ (h/T²) |
|---|---|---|
| Uniform velocity | 1 | 0 inside the stroke; not finite at the ends |
| Simple harmonic | π/2 = 1.571 | π²/2 = 4.935 |
| Uniform acceleration and retardation | 2 | 4 |
| Cycloidal | 2 | 2π = 6.283 |

- Uniform acceleration and retardation has the smallest peak acceleration, simple harmonic next, cycloidal the largest.
- A smaller peak is not the whole story: the law that never jumps in acceleration is the one with the largest peak.
- A longer stroke angle lowers every peak. Twice the angle takes twice the time, so the acceleration is a quarter.

<!-- source: c02 L37 to L43, L185 to L189 -->

**Figure brief.** Four small acceleration plots on one fixed scale.

**Text alternative.** Four plots of the acceleration over one rise, on the same scale. Uniform velocity: zero all the way, with a "not finite" mark at each end. Simple harmonic: starts high, falls smoothly, crosses zero half way and ends the same size below zero. Uniform acceleration and retardation: a level positive value for the first half, then the same level below zero, lower in size than simple harmonic's peak. Cycloidal: starts at zero, peaks a quarter of the way, crosses zero half way, dips as far below at three quarters and returns to zero; its peak is the highest.

**Check (unmarked).** A follower can rise with cycloidal motion over 120°, or simple harmonic motion over 90°. Which needs the smaller largest acceleration?
- Options: cycloidal over 120°. / simple harmonic over 90°.
- Answer: cycloidal over 120°.
- Replies:
  - cycloidal: "Right. The longer angle more than makes up for the larger number."
  - simple harmonic: "Its number is smaller, but over 90° the time is shorter, and the acceleration depends on the time squared."

**A common mistake.** Doubling the cam speed makes the acceleration four times as large, not twice.

<!-- block: C02-C7 kind: concept -->

### What this lab leaves out

**Gist.** Everything here is for a perfect follower that always touches the cam.

**Body.** The cam turns at one steady speed. Nothing here shows springs, forces or wear, or whether the follower would jump off at speed. You may compare an acceleration with standard gravity, 9.807 m/s², as a size only.

---

## Experiment

<!-- block: C02-EX kind: experiment-stage -->

**The stage.** On the left, the cam and its follower; on the right, the motion diagram, one quantity at a time, with one dot on both.

**Entry state.** Activity 1, paused, θ = 0: lift 20 mm; rise 120° simple harmonic, dwell 60°, return 90° simple harmonic, dwell 90°; 200 rev/min. The cam drawing is a fixed illustration of this motion's cam; for any other motion the follower is shown alone, with the note "cam shape: see Translating cam profiles".

**Controls.** Play/Pause (one turn in 6 s on screen, labelled "Slowed down 20 times"), Reset this, the activity's action, More, Next. Drag the cam to turn it; arrow keys 5°, Page Up and Page Down 30°, step buttons 1°. A move that would pass a join stops on it once.

**Figure brief.** Cam and follower beside the diagram. Fixed ranges in activities 1 to 3: s 0 to 25 mm, v −0.5 to 0.5 m/s, a −20 to 20 m/s², j −1000 to 1000 m/s³. Jumps: two end dots joined by a dotted line. Not finite: an arrow leaving the plot with the words "not finite".

**Text alternative.** A cam turns with its follower above it, and beside it is a graph of one quantity against the cam angle, with a dot that moves with the cam. At the start, the displacement graph climbs to 20 mm over the first 120°, stays level to 180°, comes down by 270° and stays at zero to 360°. The velocity, acceleration and jerk graphs show each jump as two dots joined by a dotted step, and mark values that are not finite. The table in More gives θ, t, s, v, a and j every 30°, at every join and at every peak.

<!-- block: C02-A001 kind: activity -->

### Read the diagram

**Instruction.** Turn the cam and follow the dot along the diagram.

**Steps.**
1. Turn the cam one full turn, by dragging, with the keys or with Play.
2. Watch the names light up as the dot passes: rise, dwell, return, dwell.

**What to observe.** "The follower rises 20 mm in the first 120°, waits for 60°, comes back in 90° and waits again for 90°."

**Done when.** The cam has turned at least 360°.

**More.** "At 200 rev/min the rise takes 0.100 s, the wait 0.0500 s, the return 0.0750 s and the last wait 0.0750 s; one turn takes 0.300 s."

<!-- source: c02 L52 to L56; leads to: C02-P101 -->

<!-- block: C02-A002 kind: activity -->

### Same lift, four laws

**Optional guess (unmarked).** Which law will need the least acceleration?

**Instruction.** Choose a law for the rise, then press Show velocity.

**Steps.**
1. Choose a law for the rise (the return stays simple harmonic).
2. Press the button to move between Show velocity, Show acceleration and Show displacement.
3. Try at least three laws.

**What to observe, one sentence per law.**
- Uniform velocity: "The smallest peak speed of the four, 0.200 m/s, but the velocity jumps at both ends of the rise, so the acceleration there is not a finite number."
- Simple harmonic: "A peak speed of 0.314 m/s, and the acceleration jumps straight to 9.87 m/s² as the rise starts."
- Uniform acceleration and retardation: "The lowest peak acceleration of the four, 8.00 m/s², but it flips from plus to minus half way up."
- Cycloidal: "No jump in velocity or acceleration anywhere on the rise, and it pays for that with the largest peak acceleration of the four, 12.6 m/s²."

**Done when.** Three laws have been shown with velocity or acceleration.

<!-- source: c02 L97 to L130; ch04 L28 to L31; leads to: C02-P107 -->

<!-- block: C02-A003 kind: activity -->

### Find the jumps

**Optional guess (unmarked).** Will the cycloidal law jump?

**Instruction.** Show acceleration and step the cam through the start of the rise.

**Steps.**
1. Start at 350° with acceleration shown.
2. Step forward 1° at a time. The cam stops exactly on the start of the rise, 0°.
3. Try another law.

**What to observe.**
- Simple harmonic: "The acceleration goes from 0 to 9.87 m/s² in no time at all, so the jerk here is not a finite number."
- Uniform velocity: "The velocity goes from 0 to 0.200 m/s in no time at all, so the acceleration here is not a finite number."
- Uniform acceleration and retardation: "The acceleration goes from 0 to 8.00 m/s² in no time at all, so the jerk here is not a finite number."
- Cycloidal: "Velocity and acceleration both carry on smoothly, so neither jumps. Only the jerk jumps, by 790 m/s³, and it is still a number."

**Done when.** The cursor has been stepped onto the start of the rise for two laws.

**More.** The jerk plot, and the list of every join of the motion with what jumps there.

<!-- source: c02 L101, L109, L118, L127; ch04 L40 to L42; leads to: C02-P105 -->

---

## Solved problems

Worked problems show one step at a time. Practice problems start empty: check each answer, ask for hints one at a time, and see the solution only when you ask.

**Answer rule.** An answer is accepted within 1 percent of the value plus a small margin (0.02 mm, 0.002 m/s, 0.02 m/s², 1 m/s³, 0.0002 s, 0.5 rev/min), and a cam angle within 0.5°. A box for a "largest" value or a "size" takes the number with no sign. Every other velocity, acceleration and jump box takes the sign. The value printed in the solution is always accepted.

<!-- block: C02-P001 kind: worked -->

### Simple harmonic rise

**Given.** A follower rises h = 30 mm with simple harmonic motion while the cam turns β = 150°, at N = 240 rev/min.

**Find.** The cam speed and stroke time; the displacement, velocity and acceleration at a cam angle of 50°; the largest velocity and acceleration.

**Figure brief.** The stroke with u = 1/3 marked.

**Text alternative.** A simple harmonic rise from 0 to 30 mm over 150° of cam turn, flat at both ends, with a mark one third of the way along (50°), where the follower is 7.50 mm up.

**Steps.**
1. Cam speed: ω = 2π × 240/60 = 25.13 rad/s.
2. Stroke angle in radians: 150° = 2.618 rad. Stroke time T = β/ω = 2.618/25.13 = 0.1042 s.
3. Sizes: h/T = 0.030/0.1042 = 0.2880 m/s; h/T² = 2.765 m/s².
4. Fraction done at 50°: u = 50/150 = 1/3, so πu = 60°.
5. Displacement: s = h(1 − cos 60°)/2 = 30 × 0.25 = 7.50 mm.
6. Velocity: v = (h/T)(π/2) sin 60° = 0.392 m/s, upward.
7. Acceleration: a = (h/T²)(π²/2) cos 60° = 6.82 m/s², upward: the follower is speeding up.
8. Largest velocity at u = 1/2 (75°): 0.2880 × π/2 = 0.452 m/s. Largest acceleration at the ends: 2.765 × π²/2 = 13.6 m/s².
9. What it means. The acceleration is largest at the very start and end, which is exactly where it jumps from or to zero.

**Results.**
- ω: answer: 25.13 rad/s
- T: answer: 0.104 s
- s at 50°: answer: 7.50 mm
- v at 50°: answer: 0.392 m/s
- a at 50°: answer: 6.82 m/s²
- largest v: answer: 0.452 m/s at answer: 75°
- largest a: answer: 13.6 m/s²

<!-- source: c02 L147 to L149; ch04 L47, L48 -->

<!-- block: C02-P002 kind: worked -->

### Uniform acceleration and retardation

**Given.** A follower rises h = 36 mm with uniform acceleration and retardation over 90° of cam turn, at ω = 15 rad/s.

**Find.** The displacement, velocity and acceleration at 30° and at 60°, and the largest velocity.

**Steps.**
1. T = (π/2)/15 = 0.1047 s; h/T = 0.3438 m/s; h/T² = 3.283 m/s².
2. At 30°, u = 1/3, in the first half: s = 2u²h = 36 × 2/9 = 8.00 mm. v = (h/T) × 4u = 0.458 m/s. a = +4 h/T² = +13.1 m/s².
3. At 60°, u = 2/3, in the second half: s = 36 × (1 − 2 × (1/3)²) = 28.00 mm. v = (h/T) × 4(1 − u) = 0.458 m/s. a = −4 h/T² = −13.1 m/s².
4. Largest velocity half way (45°): 2 h/T = 0.688 m/s. There the acceleration jumps from +13.1 to −13.1 m/s².
5. What it means. The speed is the same at 30° and at 60°, but the follower is speeding up at one and slowing down at the other.

**Results.**
- T: answer: 0.105 s
- at 30°: s answer: 8.00 mm; v answer: 0.458 m/s; a answer: 13.1 m/s²
- at 60°: s answer: 28.00 mm; v answer: 0.458 m/s; a answer: −13.1 m/s²
- largest v: answer: 0.688 m/s at answer: 45°

<!-- source: c02 L150 to L155; ch04 L49 to L52 -->

<!-- block: C02-P003 kind: practice -->

### Cycloidal rise

**Given.** A cycloidal rise of 25 mm over 100° of cam turn, at 300 rev/min.

**Find.** ω and T; at 25°, the displacement, velocity and acceleration; the largest velocity, acceleration and jerk.

**Fields.**
- ω: answer: 31.42 rad/s
- T: answer: 0.0556 s
- s at 25°: answer: 2.27 mm
- v at 25°: answer: 0.450 m/s
  - slip: 0.900. "That is the value half way, at 50°. At 25° the slope factor f′ is 1."
- a at 25°: answer: 50.9 m/s²
  - slip: 0. "Zero is the value at 50°. At 25° the acceleration is at its largest."
- largest v: answer: 0.900 m/s
- largest a: answer: 50.9 m/s²
- largest jerk: answer: 5760 m/s³

**Hints, one at a time.**
1. "u = 25/100."
2. "f′ = 1 − cos 2πu and f″ = 2π sin 2πu."
3. "The largest jerk is at the ends: (h/T³) × 4π²."

**Solution.**
1. ω = 31.42 rad/s; T = 1.745/31.42 = 0.0556 s; h/T = 0.450 m/s; h/T² = 8.10 m/s²; h/T³ = 145.8 m/s³.
2. u = 0.25: f = 0.25 − 1/(2π) = 0.0908, so s = 2.27 mm. f′ = 1, so v = 0.450 m/s. f″ = 2π, so a = 50.9 m/s², the largest.
3. Largest velocity 2 × 0.450 = 0.900 m/s at 50°. Largest jerk 4π² × 145.8 = 5760 m/s³.

<!-- source: c02 L156 to L159; ch04 L53, L54 -->

<!-- block: C02-P004 kind: practice -->

### A whole program

**Given.** Lift 16 mm, cam at 12 rad/s: rise over 90° with simple harmonic motion, dwell 45°, return over 135° with uniform acceleration and retardation, dwell 90°.

**Find.** The stroke times; s, v and a at 60°, 120°, 180° and 240°; the largest v and a on each stroke.

**Fields.**
- rise time: answer: 0.131 s
- return time: answer: 0.196 s
- at 60°: s answer: 12.00 mm; v answer: 0.166 m/s; a answer: −2.30 m/s²
- at 120°: s answer: 16.00 mm; v answer: 0 m/s; a answer: 0 m/s²
- at 180°: s answer: 12.44 mm; v answer: −0.109 m/s; a answer: −1.66 m/s²
  - slip: 0.109. "On the way back down the velocity is negative."
  - slip: 1.66. "In the first half of the return the follower speeds up downward, so the acceleration is downward too."
- at 240°: s answer: 1.58 mm; v answer: −0.0724 m/s; a answer: 1.66 m/s²
- rise (size, no sign): largest v answer: 0.192 m/s; largest a answer: 4.61 m/s²
- return (size, no sign): largest v answer: 0.163 m/s; largest a answer: 1.66 m/s²

**Hints, one at a time.**
1. "The return starts at 90° + 45° = 135°."
2. "At 180° the return is a third done: u = 45/135."
3. "On the return s = h(1 − f), and v and a change sign."

**Solution.**
1. Rise time (π/2)/12 = 0.1309 s; return time 0.1963 s.
2. At 60°: u = 2/3; s = 16 × (1 − cos 120°)/2 = 12.00 mm; v = 0.166 m/s; a = −2.30 m/s².
3. At 120°: the wait at the top: s = 16.00 mm, at rest.
4. At 180°: u = 1/3; f = 2/9; s = 16 × (1 − 2/9) = 12.44 mm; v = −(0.016/0.1963) × 4/3 = −0.109 m/s; a = −4 h/T² = −1.66 m/s².
5. At 240°: u = 7/9; f = 1 − 2 × (2/9)² = 0.901; s = 1.58 mm; v = −0.0724 m/s; a = +1.66 m/s², because the follower is slowing down.
6. Peaks: rise 0.192 m/s and 4.61 m/s²; return 0.163 m/s (at 202.5°) and 1.66 m/s².

<!-- source: c02 L160 to L166; ch04 L55 to L60 -->

<!-- block: C02-P005 kind: worked -->

### Joins: simple harmonic, then cycloidal

**Given.** The motion of this topic at 200 rev/min: lift 20 mm, rise 120°, dwell 60°, return 90°, dwell 90°. First with simple harmonic motion on both strokes, then with cycloidal motion on both.

**Find.** Every join, what jumps there, and by how much.

**Steps.**
1. The joins are at 0°, 120°, 180° and 270°.
2. Rise: h/T² = 2.00 m/s². Simple harmonic ends with f″ = ±π²/2, so the acceleration just inside the rise is +9.87 m/s² at its start and −9.87 m/s² at its end.
3. At 0°: from 0 to +9.87, a jump of +9.87 m/s². At 120°: from −9.87 to 0, a jump of +9.87 m/s².
4. Return: h/T² = 3.56 m/s². On a return the signs reverse: −17.5 m/s² just after 180° and +17.5 m/s² just before 270°. So the jumps are −17.5 m/s² at 180° and −17.5 m/s² at 270°.
5. Simple harmonic strokes start and end at rest, so the velocity never jumps. At all four joins the jerk is not a finite number.
6. Cycloidal on both strokes: velocity and acceleration are zero at both ends, so neither jumps. The jerk just inside the rise is (h/T³) × 4π² = 790 m/s³, and inside the return −1870 m/s³. So the jerk jumps by +790, −790, −1870 and +1870 m/s³ at 0°, 120°, 180° and 270°. Every jump is a finite number.
7. What it means. The cycloidal law removes every jump that makes something not finite. It does not remove the jump in jerk.

**Results.**
- simple harmonic, jump in acceleration: at 0° answer: 9.87; at 120° answer: 9.87; at 180° answer: −17.5; at 270° answer: −17.5 (m/s²)
- cycloidal, jump in jerk: at 0° answer: 790; at 120° answer: −790; at 180° answer: −1870; at 270° answer: 1870 (m/s³)

<!-- source: c02 L76 to L84, L167 to L175 -->

<!-- block: C02-P006 kind: practice -->

### Joins with a stroke meeting a stroke

**Given.** Lift 12 mm at 20 rad/s: a rise of 80° with uniform acceleration and retardation, then straight into a cycloidal return of 120° with no wait at the top, then a wait of 160°.

**Find.** The joins in order of cam angle: where each one is, which quantity jumps there and by how much (the value just after minus the value just before, with its sign).

**Fields.** Four rows, one for each join. The unit of the jump box follows the quantity chosen.
- join 1: cam angle answer: 0°; quantity that jumps (velocity, acceleration or jerk) answer: acceleration; jump answer: 9.85 m/s²
- join 2: cam angle answer: 40°; quantity answer: acceleration; jump answer: −19.7 m/s²
- join 3: cam angle answer: 80°; quantity answer: acceleration; jump answer: 9.85 m/s²
- join 4: cam angle answer: 200°; quantity answer: jerk; jump answer: 413 m/s³
- largest velocity on the rise (size, no sign): answer: 0.344 m/s
- slip: join 3 left out. "The rise ends with an acceleration of −9.85 m/s², and the cycloidal return starts with 0: that is a jump."

**Hints, one at a time.**
1. "Uniform acceleration and retardation has a join half way, at 40°."
2. "At 80° compare the end of the rise with the start of the return."
3. "Cycloidal motion starts and ends with zero velocity and acceleration."

**Solution.**
1. Rise: T = 1.396/20 = 0.0698 s, so 4h/T² = 9.85 m/s².
2. At 0°: from 0 to +9.85, jump +9.85; the jerk is not finite.
3. At 40°: from +9.85 to −9.85, jump −19.7; the jerk is not finite. The velocity is 0.344 m/s on both sides.
4. At 80°: from −9.85 to 0, jump +9.85; the jerk is not finite. The velocity is 0 on both sides.
5. At 200°: the acceleration is 0 on both sides; the jerk goes from −413 to 0, a finite jump of +413 m/s³.
6. The velocity never jumps.

<!-- source: c02 L176 to L184 -->

<!-- block: C02-P007 kind: worked -->

### Ranking the four laws

**Given.** A lift of 20 mm over 120° of cam turn at 200 rev/min.

**Find.** The order of the four laws by largest velocity and by largest acceleration.

**Steps.**
1. T = 0.100 s, so h/T = 0.200 m/s and h/T² = 2.00 m/s².
2. Largest velocity = 0.200 × (1, π/2, 2, 2).
3. Largest acceleration = 2.00 × (π²/2, 4, 2π) for the simple harmonic, uniform acceleration and cycloidal laws. Uniform velocity has no acceleration inside the stroke, but at the ends it is not a finite number, so it does not belong in the order at all.
4. Jumps: uniform velocity in velocity; simple harmonic and uniform acceleration in acceleration; cycloidal in neither.
5. What it means. No law is best at everything. At twice the speed every acceleration would be four times as large, and the order would not change.

**Results.**
- largest velocity (m/s): uniform velocity answer: 0.200; simple harmonic answer: 0.314; uniform acceleration answer: 0.400; cycloidal answer: 0.400
- largest acceleration (m/s²): uniform acceleration answer: 8.00; simple harmonic answer: 9.87; cycloidal answer: 12.6

<!-- source: c02 L185 to L189; ch04 L28 to L31 -->

<!-- block: C02-P008 kind: practice -->

### A faster cam

**Given.** A lift of 12 mm over 60° of cam turn at 500 rev/min.

**Find.** Rank the four laws by largest velocity and by largest acceleration. Then give the largest cycloidal acceleration at 250 rev/min.

**Fields.**
- h/T: answer: 0.600 m/s
- h/T²: answer: 30.0 m/s²
- largest velocity (m/s): uniform velocity answer: 0.600; simple harmonic answer: 0.942; uniform acceleration answer: 1.20; cycloidal answer: 1.20
- largest acceleration (m/s²): uniform acceleration answer: 120; simple harmonic answer: 148; cycloidal answer: 188
- largest cycloidal acceleration at 250 rev/min: answer: 47.1 m/s²
  - slip: 94.2. "Half the speed gives a quarter of the acceleration, not a half."

**Hint.** "Work out h/T and h/T² once. Each law only multiplies them by its number."

**Solution.** T = 0.0200 s, h/T = 0.600 m/s, h/T² = 30.0 m/s². Velocities 0.600, 0.942, 1.20 and 1.20 m/s. Accelerations 120 (uniform acceleration), 148 (simple harmonic) and 188 m/s² (cycloidal); uniform velocity is not finite at the ends. At 250 rev/min the speed is halved, so every acceleration is a quarter: cycloidal 47.1 m/s².

<!-- source: c02 L190 to L195 -->

---

## Assessment

One question at a time. You can retry as often as you like and ask for two hints per question. No answer is shown before you try. The answer rule is the same as for the solved problems.

<!-- block: C02-P101 kind: item lo: LO1 -->

### Reading a diagram

**Question.** A follower rises 24 mm over the first 150° of cam turn, stays up for 30°, comes back over 120° and rests for the last 60°. The cam turns at 180 rev/min.
(a) How long does the rise take? (b) How long does the return take? (c) At what cam angle is the follower back at its lowest?

**Figure brief.** The displacement diagram of this motion, with the lift marked and no times shown.

**Text alternative.** A displacement diagram: a curve rising to 24 mm at 150°, level to 180°, falling to 0 at 300°, then level to 360°.

**Fields.**
- (a): answer: 0.139 s
  - slip: 0.0278. "That is the 30° wait."
- (b): answer: 0.111 s
  - slip: 0.333. "That is one whole turn."
- (c): answer: 300°
  - slip: 180. "That is where the return starts. It ends 120° later."

**Hints.**
1. "One turn at 180 rev/min takes 60/180 = 0.333 s."
2. "The rise is 150/360 of a turn."

<!-- source: c02 L198 to L201 -->

<!-- block: C02-P102 kind: item lo: LO1 -->

### Finding the cam speed

**Question.** A rise must take 0.050 s and fill 90° of cam turn.
(a) At what speed must the cam turn, in rev/min? (b) How long does the 45° wait that follows last?

**Fields.**
- (a): answer: 300 rev/min
  - slip: 31.4. "That is in rad/s. The box asks for rev/min."
  - slip: 1200. "That is four times too large: one turn takes 4 × 0.050 = 0.200 s."
- (b): answer: 0.025 s
  - slip: 0.050. "The wait is half as long as the rise in angle, so it takes half the time."

**Hints.**
1. "90° is a quarter turn, so a whole turn takes four times 0.050 s."
2. "Revolutions per minute = 60 divided by the time for one turn."

<!-- source: c02 L202 to L204 -->

<!-- block: C02-P103 kind: item lo: LO2 -->

### On the way down

**Question.** A follower comes down 22 mm with simple harmonic motion while the cam turns from 200° to 300°, at 150 rev/min. At a cam angle of 240°, give its displacement, velocity and acceleration (up is positive).

**Fields.**
- displacement: answer: 14.40 mm
  - slip: 7.60. "That uses the rise formula h f(u). On a return the follower comes down from h."
- velocity (with sign): answer: −0.296 m/s
  - slip: 0.296. "On the way down the velocity is negative."
  - slip: −0.00516. "Change the stroke angle to radians before dividing."
- acceleration (with sign): answer: −2.72 m/s²
  - slip: 2.72. "Before half way down the follower is speeding up downward, so the acceleration is negative."

**Hints.**
1. "u = (240 − 200)/100 = 0.4. On a return s = h(1 − f(u))."
2. "T is 100° in radians divided by ω; v = −(h/T)(π/2) sin πu."

<!-- source: c02 L205 to L209 -->

<!-- block: C02-P104 kind: item lo: LO2 -->

### Uniform acceleration and retardation

**Question.** A follower rises 28 mm with uniform acceleration and retardation while the cam turns 140°, at 250 rev/min. Give (a) the largest velocity, (b) the cam angle where it happens, (c) the size of the acceleration, (d) the displacement at 105°.

**Fields.**
- (a): answer: 0.600 m/s
  - slip: 0.300. "That is h/T, the value for uniform velocity. This law peaks at twice it."
- (b): answer: 70°
  - slip: 140. "The velocity is largest half way through the rise, not at its end."
- (c): answer: 12.9 m/s²
  - slip: 6.43. "The acceleration is 4h/T², not 2h/T²."
- (d): answer: 24.50 mm
  - slip: 31.5. "105° is in the second half: use 1 − 2(1 − u)²."

**Hints.**
1. "T is 140° in radians divided by ω."
2. "Largest velocity 2h/T half way; acceleration 4h/T² all the way."

<!-- source: c02 L210 to L215 -->

<!-- block: C02-P105 kind: item lo: LO3 -->

### Where the jerk is not finite

**Question.** A motion: lift 18 mm; cycloidal rise from 0° to 100°; wait to 160°; simple harmonic return from 160° to 280°; wait to 360°; 240 rev/min.
(a) At which of these cam angles is the jerk not a finite number: 0°, 50°, 100°, 160°, 220°, 280°? (b) How big is the jump in acceleration at 160° (size, no sign)?

**Fields.**
- (a), choose all that apply: answer: 160° and 280° only
  - slip: 0° or 100° chosen. "The cycloidal rise starts and ends with zero acceleration. Its jerk jumps there, but stays a number."
  - slip: 50° or 220° chosen. "Inside a stroke nothing jumps."
- (b): answer: 12.8 m/s²
  - slip: 23.5. "That is the largest acceleration of the cycloidal rise. The jump at 160° is where the simple harmonic return starts."

**Hints.**
1. "The jerk is not finite only where the acceleration jumps."
2. "Cycloidal motion starts and ends with zero acceleration. Simple harmonic does not."

<!-- source: c02 L216 to L223 -->

<!-- block: C02-P106 kind: item lo: LO3 -->

### A jump in velocity

**Question.** After a wait, a follower rises 20 mm at uniform velocity while the cam turns 60°, at 150 rev/min.
(a) By how much does its velocity jump as the rise starts?
(b) Which is right about its acceleration at that instant?
- (A) Very large but finite.
- (B) Not a finite number, because the velocity changes in no time at all.
- (C) Zero, because the velocity is constant on the rise.
- (D) The same as the jerk.

**Fields.**
- (a): answer: 0.300 m/s
  - slip: 0.00524. "Change 60° to radians before dividing."
- (b): answer: (B)
  - slip: (A). "However large a number you pick, a change in no time at all is larger."
  - slip: (C). "Inside the rise, yes. At the instant it starts, the velocity is changing from 0."
  - slip: (D). "If the acceleration is not finite, the jerk is not finite either, but they are not the same quantity."

**Hints.**
1. "T is 60° in radians divided by ω; v = h/T."
2. "How long does the change from 0 to v take?"

<!-- source: c02 L224 to L227 -->

<!-- block: C02-P107 kind: item lo: LO4 -->

### Putting laws in order

**Question.** A follower must rise 15 mm while the cam turns 75°, at 400 rev/min.
(a) Put simple harmonic, uniform acceleration and retardation, and cycloidal in order of largest acceleration, smallest first.
(b) Give the cycloidal value.
(c) Which of the three has no jump in acceleration where it meets the waits?
(d) Where would uniform velocity go?

**Fields.**
- (a): answer: uniform acceleration and retardation, simple harmonic, cycloidal
  - slip: simple harmonic first. "π²/2 = 4.93 is larger than 4."
- (b): answer: 96.5 m/s²
  - slip: 75.8. "That is simple harmonic."
  - slip: 61.4. "That is uniform acceleration and retardation."
- (c): answer: cycloidal
- (d): answer: nowhere, because its acceleration is not a finite number at the ends
  - slip: first. "Its acceleration is zero inside the stroke but not a finite number at the ends."

**Hints.**
1. "Compare the numbers 4, π²/2 and 2π."
2. "Here h/T² = 15.36 m/s²."

<!-- source: c02 L228 to L233 -->

<!-- block: C02-P108 kind: item lo: LO4 -->

### A longer angle or a smoother law

**Question.** Same lift, 20 mm, same cam speed, 300 rev/min. Design A: simple harmonic rise over 90°. Design B: cycloidal rise over 120° (the wait after it is 30° shorter).
(a) Largest acceleration of A. (b) Largest acceleration of B. (c) Which needs less? (d) The cam is then run at 450 rev/min: B's largest acceleration?

**Fields.**
- (a): answer: 39.5 m/s²
- (b): answer: 28.3 m/s²
  - slip: 50.3. "That is cycloidal over 90°."
- (c): answer: B
  - slip: A. "Cycloidal has the larger number, but over 120° its time is longer, and the acceleration depends on the time squared."
- (d): answer: 63.6 m/s²
  - slip: 42.4. "Speed times 1.5 gives acceleration times 2.25, not times 1.5."

**Hints.**
1. "T = β/ω for each design."
2. "Acceleration grows with the square of the speed: (450/300)² = 2.25."

<!-- source: c02 L234 to L237 -->

---

## Recap

<!-- block: C02-RC kind: recap -->

**Program.** Rise, wait, return, wait. The four angles add to 360°. Displacement is measured up from the lowest position.

**Speed and time.** ω = 2πN/60; t = θ/ω; T = β/ω.

**One stroke.** u = (θ − θ₀)/β. Rise s = h f(u); return s = h(1 − f(u)). v = (h/T) f′, a = (h/T²) f″, j = (h/T³) f‴, with every sign reversed on a return.

**The four laws.** Uniform velocity f = u. Simple harmonic f = (1 − cos πu)/2. Uniform acceleration and retardation f = 2u², then 1 − 2(1 − u)². Cycloidal f = u − sin(2πu)/(2π).

**Largest values.** Velocity ÷ (h/T): 1, π/2, 2, 2. Acceleration ÷ (h/T²): 0 inside the stroke for uniform velocity (not finite at its ends), π²/2, 4, 2π.

**Jumps where a stroke meets a wait.** Uniform velocity: the velocity jumps, so the acceleration is not finite. Simple harmonic: the acceleration jumps, so the jerk is not finite. Uniform acceleration and retardation: the acceleration jumps at both ends and half way. Cycloidal: only the jerk jumps, by a finite amount.

**Take-away.** Judge a law by its velocity, its acceleration and its jumps, not by its displacement curve. Speed multiplies the acceleration by its square; a longer stroke angle divides it by the square.

**Limits of this lab.** A perfect follower, always in contact; one steady cam speed; no forces, springs or wear.

**Mistakes to leave behind.**
- A smooth curve does not mean a smooth motion.
- Steady speed is not the gentlest way to lift.
- The lowest peak acceleration is not automatically the best.
- A jump does not mean "very large": it means not a finite number one level up.
- Twice the speed gives four times the acceleration.
- On the way down, the signs of velocity and acceleration change.
- The cycloidal law still has a jump, in its jerk.

**Glossary, plain word first.** Wait (dwell); how far it rises (lift); how far it has moved (displacement); how fast (velocity); how fast the velocity changes (acceleration); how fast the acceleration changes (jerk).

**Next.** *Translating cam profiles* builds the cam that gives a chosen motion. <!-- shown with its real status -->
