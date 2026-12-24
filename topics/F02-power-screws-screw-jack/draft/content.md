# F02 — Power screws and screw jack (lesson manuscript, draft)

<!-- meta: topic F02; SSOT revision 0.3; content version 0.1-draft; status draft, faculty review pending; T0 BLOCKED -->

Note for reviewers (not learner text): this is the Phase B lesson manuscript of `topics/F02-power-screws-screw-jack/SSOT.md` revision 0.3, written to its six-section design (SSOT 3.1 to 3.7). Every number a learner reads was printed by `reference/f02_reference.py` (cited in `<!-- src: f02:Ln -->` comments as line n of `reference/f02_reference_output.txt`; its section 9 holds the intermediate steps and the values of the common slips) or by the chapter script (`ch:Ln`, `chapters/CH05-friction-drives/reference/ch05_reference_output.txt`), and is rounded by the SSOT's rules (2.5: forces to 0.1 N below 1000 N and to 1 N from there, torques to 0.01 N·m below 100 N·m and to 0.1 N·m from there, efficiencies to 0.1 %, angles to 0.1° in sentences and 0.01° in tables and working, work to 0.1 J). The wording is original and draft; no lecture notes or textbook were opened, and every teaching statement is `[Memory]` in the SSOT and needs faculty review. Authority: on 24 December 2026 the owner, having been told that Phase B waited on their acceptance of the specifications, instructed "resume the task and finish fully". That is the owner's go-ahead for Phase B of `docs/PARALLEL_AUTHORING.md`. It is not an item-by-item scope review, a source check or a faculty approval; T0 and every readiness gate stay BLOCKED. Each block starts with a marker comment carrying the SSOT's stable ID; markers and `src` comments are not learner text.

## 1. Overview

<!-- block: F02-intro.question -->
**When you let go of the handle, does the load stay up or run back down?**

<!-- block: F02-intro.paragraphs -->
You stop turning the handle of a car jack. Why does the car not come back down? And what does that safety cost you in effort?

A screw jack lifts a heavy load with a small push on a long handle. A screw thread does the work. The same thread is found in a bench vice and in a press screw.

One turn of a screw thread, laid out flat, is a ramp. You already know how a crate behaves on a ramp. In this topic you wrap that ramp round a screw, and find the torque to raise a load, the torque to lower it, and whether the screw holds by itself.

<!-- block: F02-intro.guess -->
**Guess first.** You turn the handle to lower the car. Do you have to push at all, or does the load come down by itself?

guessNote: With the jack in this topic you still have to push. Its thread needs 8.47 N·m to turn the load down. A coarser thread on the same screw would let the load run down by itself. <!-- src: f02:L13, L53 -->

<!-- block: F02-intro.figure -->
**Figure F02-FIG1 — The screw jack.** Draw: side view of a screw jack standing on the floor under a short piece of beam. A fixed body with the nut inside; a vertical screw coming out of it; a load cup on top of the screw, pressing on the beam; a narrow ring between the screw head and the cup; a horizontal handle through the screw head. Draw the screw thread with square crests, and make one full turn of it heavier than the rest. Label: "load 8 kN" with a downward arrow, "handle", "nut (fixed)", "screw", "collar". Scale/units: none (a picture, not a force diagram). Do not: no textbook figure, no copied drawing, no photograph. **Text alternative:** "A screw jack under a beam carrying a load of 8 kN. A vertical square-threaded screw turns in a fixed nut. A load cup sits on the screw head with a ring, the collar, between them. A handle turns the screw. One turn of the thread is picked out."

<!-- block: F02-intro.prior -->
- M01 Links, joints and constrained motion | The screw pair | In Links, joints and constrained motion you met the screw pair: it turns and advances together, by its lead in each turn.
- F01 Friction and inclined plane | The ramp and the friction angle | In Friction and inclined plane you met a crate on a ramp, the friction angle and the three states. Here the ramp is wrapped round a screw.
- Skills you will use (no link): torque as force times radius; work as torque times the angle turned; tangent and inverse tangent in degrees; tan φ = μ.

<!-- block: F02-intro.scope -->
The thread is square, and all of its contact is taken at the middle of the thread's depth. One coefficient of friction applies to the thread, both at rest and while turning. The load does not turn. Every coefficient of friction in this topic is a round number chosen for teaching, not data for a real pair of materials. Nothing here says whether a real jack is strong or safe.

<!-- block: F02-intro.symbols -->
| Symbol | Meaning | Unit |
|---|---|---|
| W | load along the screw's axis | N |
| d_o | outside diameter of the thread | mm |
| d_m | mean diameter, at the middle of the thread's depth | mm |
| p | pitch: distance between neighbouring crests | mm |
| n | number of starts | — |
| L | lead: how far the screw moves in one turn | mm |
| λ | lead angle: the slope of the unwrapped thread | ° |
| μ | coefficient of friction at the thread | — |
| φ | friction angle, tan φ = μ | ° |
| M_r, M_l | torque to raise, torque to lower | N·m |
| μ_c, R_c | coefficient of friction and friction radius at the collar | —, mm |
| M_c | friction torque of the collar | N·m |
| F, ℓ | push on the handle and the handle's length | N, mm |
| η | efficiency | % |

<!-- block: F02-intro.outcomes -->
By the end of this topic you can:
- **LO1** Find the lead of a thread from its pitch and number of starts, the mean diameter of a square thread, and the lead angle. Describe one turn of the thread as a ramp.
- **LO2** Calculate the torque to raise and to lower a load, say whether lowering means turning the screw down or holding it back, add the collar's friction, and find the push on the handle.
- **LO3** Decide whether a screw holds its load, with and without its collar. Calculate the efficiency, and explain why a screw that holds its load is less than half efficient.

## 2. Concepts

### F02-C1 Pitch, starts and lead
<!-- block: F02-C1; maps to ConceptData -->
**Gist.** In one turn a screw moves by its lead, which is the pitch times the number of starts.

Look along a thread. The distance from one crest to the next is the pitch.

A screw can have more than one thread wound side by side. Each one is a start. To see how many there are, count the thread ends at the tip of the screw.

In one turn, the screw moves along its axis by the lead. With one start the lead equals the pitch. With two starts it is twice the pitch, because each thread must climb past its neighbour.

So two screws can look alike, with the same pitch, and still move very different distances in one turn.

**Equations.**
- L = n p, for n starts of pitch p
- Travel after turning through an angle: lead × (angle turned / one full turn)

**Example.** With a pitch of 6 mm, one, two and three starts give leads of 6 mm, 12 mm and 18 mm. <!-- src: f02:L71, L72, L73 -->

**Misconception (M-a).** "Pitch and lead are the same thing." They are equal only for a single-start screw.

**Quick check.** A screw has two starts and a pitch of 6 mm. How far does it move in one turn?
- A. 3 mm
- B. 6 mm
- C. 12 mm

Answer: C.
- Reply to A: "More starts move the screw farther in a turn, not less. Multiply the pitch by the starts."
- Reply to B: "6 mm is the pitch. With two starts the screw moves two pitches in one turn."
- Reply to C: "Right. The lead is 2 × 6 mm = 12 mm." <!-- src: f02:L72 -->

**Figure F02-FIG3 — One, two and three starts.** Draw: three side views of the same screw, each with a pitch of 6 mm, side by side: one start, two starts, three starts. In each, draw one start's thread heavier than the others, so the eye can follow it. Beside each, mark the pitch with a short dimension and the lead with a long one: 6 mm, 12 mm, 18 mm. Number the thread ends at the tip 1, 2, 3. Scale/units: mm, all three to one scale. Do not: no textbook figure, no copied drawing; line weight and numbers, not colour alone. **Text alternative:** "Three screws with the same 6 mm pitch. With one start the lead is 6 mm, with two starts 12 mm and with three starts 18 mm."

### F02-C2 One turn is a ramp
<!-- block: F02-C2; maps to ConceptData -->
**Gist.** Unwrap one turn of the thread and it becomes a ramp. Its slope is the lead angle.

Cut one turn of the thread along the middle of its depth, and lay it flat. It becomes a straight ramp.

The ramp rises by the lead. Its run is the distance once round that middle circle, π times the mean diameter. Its slope is the lead angle λ.

A square thread has a depth of half its pitch. So its mean diameter is the outside diameter minus half the pitch.

The same ramp can be made steeper in two ways: more lead, or a smaller diameter.

**Equations.**
- d_m = d_o − p/2, for a square thread
- tan λ = L / (π d_m)

**Example.** The jack's screw has an outside diameter of 30 mm and a pitch of 6 mm. So d_m = 30 − 3 = 27 mm. The run is π × 27 = 84.8 mm, the rise is 6 mm, and the slope is 4.0°. <!-- src: f02:L7, L8; ch:L36, L37, L39 -->

**Misconception (M-a).** "The rise of the ramp is the pitch." The rise is the lead. For two or more starts the lead is larger than the pitch.

**Quick check.** Give the same screw three starts. Is the ramp steeper, gentler or the same?
- A. Steeper
- B. Gentler
- C. The same

Answer: A.
- Reply to A: "Right. The run stays 84.8 mm, but the rise grows from 6 mm to 18 mm, so the slope goes from 4.0° to 12.0°." <!-- src: f02:L71, L73 -->
- Reply to B: "The rise is the lead, and three starts make the lead three times as large. The run does not change."
- Reply to C: "The pitch is the same, but the lead is not. Three starts make the ramp rise three times as far."

**Figure F02-FIG2 — One turn laid flat.** Draw: on the left, the screw with one turn of the thread drawn heavy along its mean diameter; on the right, that turn unrolled into a right-angled triangle. Base labelled "π × 27 mm = 84.8 mm", upright labelled "lead 6 mm", angle labelled "λ = 4.0°", slope side labelled "85.0 mm". A curved arrow from the screw to the triangle. Draw the triangle to true scale, so it looks as flat as it is. Scale/units: mm and degrees. Do not: no textbook figure, no copied drawing. **Text alternative:** "One turn of the thread unrolled into a ramp that rises 6 mm over a run of 84.8 mm, a slope of 4.0°." <!-- src: f02:L7, L8 -->

### F02-C3 Raising: the crate pushed up the ramp
<!-- block: F02-C3; maps to ConceptData -->
**Gist.** Turning the screw up is like pushing a crate up the ramp with a level push.

The load is the crate, and the thread is its ramp. The load presses the screw's thread down onto the thread of the fixed nut.

Turning the screw pushes its thread round, along the base of the unwrapped ramp. That is a level push, like a horizontal push on the crate in Friction and inclined plane.

To move up, friction is at its limit and acts down the slope. The push that does this is W tan(λ + φ). It acts at the mean radius, half the mean diameter. So the torque at the screw is that push times the mean radius.

The formula only works while λ + φ is below 90°. Beyond that, no torque can raise the load.

**Equations.**
- Level push at the mean radius: F_t = W tan(λ + φ), when λ + φ is below 90°
- Torque to raise: M_r = (W d_m/2) tan(λ + φ)

**Example.** For the jack, W = 8000 N, λ = 4.05° and φ = 8.53°. The push at the thread is 1785 N, and the torque to raise is 24.10 N·m. <!-- src: f02:L8, L10; ch:L40 -->

**Misconception.** "The push at the thread is the load." The push is much smaller than the load here, 1785 N against 8000 N, because the ramp is gentle. <!-- src: f02:L10 -->

**Quick check.** Which takes more torque: raising the load on a steep thread or on a gentle one, with the same mean diameter and μ?
- A. On the steep thread
- B. On the gentle thread
- C. The same

Answer: A.
- Reply to A: "Right. tan(λ + φ) grows with λ. With three starts the jack needs 40.40 N·m instead of 24.10 N·m." <!-- src: f02:L10, L50 -->
- Reply to B: "A gentle ramp is easier to push up. It only takes more turns to lift the load the same height."
- Reply to C: "The load is the same, but the slope is not, and the push depends on the slope."

**Figure F02-FIG4 — Forces on the unwrapped thread.** Draw: the unwrapped ramp with a small block on it for the loaded thread. Four arrows to one force scale: the weight W = 8000 N, solid, straight down; the level push at the mean radius, solid with a grip mark at its tail, 1785 N; the normal force N, dashed, at right angles to the ramp, 8106 N; friction, dotted, along the ramp and pointing down it, 1216 N. Draw the ramp's slope larger than true so the arrows can be told apart, and write "slope drawn steeper than it is". Label each arrow with its letter and value. Scale/units: N, one scale bar "2 kN". In concept C4 the same drawing is used with the push turned round (627.5 N), friction up the slope (1190 N) and N = 7936 N. Do not: no textbook figure, no copied drawing. **Text alternative:** "The loaded thread as a block on the unwrapped ramp. Raising: weight 8000 N down, a level push of 1785 N up the ramp, normal force 8106 N, friction 1216 N down the slope. Lowering: the level push is 627.5 N the other way, normal force 7936 N, friction 1190 N up the slope." <!-- src: f02:L10 and section 9, FIG4 lines -->

### F02-C4 Lowering: turn it down or hold it back
<!-- block: F02-C4; maps to ConceptData -->
**Gist.** Lowering, friction changes direction. The torque is W tan(φ − λ) at the mean radius, and its sign tells you what your hand must do.

Now the load moves down the ramp. Friction acts against that motion, so it points up the slope.

If the thread is gentler than the friction angle, the load will not slide by itself. You must turn the screw down, against friction.

If the thread is steeper than the friction angle, the load drives the screw down. You must hold it back, or it runs away.

One formula covers both. A positive answer means turn it down. A negative answer means hold it back with that much torque.

**Equations.**
- Torque to lower: M_l = (W d_m/2) tan(φ − λ)
- M_l positive: turn it down; M_l negative: hold it back; M_l zero: the load is on the edge

**Example.** The jack: 108 × tan(8.53° − 4.05°) = 8.47 N·m, turned the lowering way. With three starts the answer is negative: the load must be held back with 6.51 N·m. <!-- src: f02:L13, L53; ch:L41, L55; 108 and angles f02 section 9 -->

**Misconception (M-b).** "Lowering a load needs no torque, because gravity does the work." In a screw that holds its load, friction is larger than gravity's pull along the thread. You still have to turn.

**Quick check.** With the jack's gentle thread, will the load come down by itself when you start lowering?
- A. Yes, gravity brings it down
- B. No, you must turn it down
- C. Only if the load is heavy enough

Answer: B.
- Reply to A: "Gravity pulls it down the ramp, but friction can hold more than that pull on this slope."
- Reply to B: "Right. The slope, 4.0°, is less than the friction angle, 8.5°, so you turn it down with 8.47 N·m." <!-- src: f02:L8, L13 -->
- Reply to C: "A heavier load pulls harder and also presses harder. Both grow together, so the answer does not change."

**Figure.** F02-FIG4 with the push turned round. **Text alternative:** "Lowering the jack: a level push of 627.5 N the lowering way, normal force 7936 N, friction 1190 N up the slope." <!-- src: f02 section 9, FIG4 lines -->

### F02-C5 Does it hold its load?
<!-- block: F02-C5; maps to ConceptData -->
**Gist.** Let go of the handle. The load stays if the thread is gentler than the friction angle.

With no torque on the screw, the loaded thread is a crate resting on a ramp with no push. You know the answer from Friction and inclined plane.

If λ is less than φ, the thread holds its load. The engineering word is self-locking.

If λ is more than φ, the load runs down by itself. The thread is overhauling.

If the two angles are equal, the load is on the edge: the smallest shake can start it.

The load does not appear in this test. A heavy load and a light load behave the same way.

**Equations.**
- λ < φ: holds its load
- λ = φ: on the edge
- λ > φ: the load runs down by itself
- A smooth thread (μ = 0) always lets the load run down

**Example.** For μ = 0.15 the friction angle is 8.5°. On the jack, one start (4.0°) and two starts (8.1°) hold. Three starts (12.0°) run down. <!-- src: f02:L8, L28, L48, L83; ch:L39, L46, L53 -->

**Misconception (M-e).** "A coarser thread is always harder to turn, so it is always safer." A larger lead makes the ramp steeper. It is harder to turn up, but it can stop holding the load.

**Quick check.** Three starts move the load three times as far per turn. Will the jack still hold its load, without a collar?
- A. Yes, it holds
- B. No, it runs down

Answer: B.
- Reply to A: "With three starts the slope is 12.0°, steeper than the friction angle of 8.5°. Friction is not enough."
- Reply to B: "Right. 12.0° is steeper than 8.5°, so the load runs down by itself." <!-- src: f02:L48, L49 -->

**Figure F02-FIG5 — Three ramps and the friction angle.** Draw: three unwrapped ramps one above another, on the same base of 84.8 mm, rising 6, 12 and 18 mm (slopes 4.0°, 8.1°, 12.0°), drawn to true scale. Lay a dashed line at the friction angle, 8.5°, over each from the same corner, labelled "friction angle 8.5°". Beside each, a badge in words and shape: "Holds its load", "Holds its load", "Runs down". Scale/units: mm and degrees. Do not: no textbook figure, no copied drawing; colour never the only cue. **Text alternative:** "Three ramps with slopes of 4.0°, 8.1° and 12.0° beside the friction angle of 8.5°. The first two are flatter than the friction angle and hold their load. The third is steeper and lets the load run down." <!-- src: f02:L8, L28, L48 -->

### F02-C6 The collar, added on
<!-- block: F02-C6; maps to ConceptData -->
**Gist.** The ring under the load cup rubs too. Add its friction torque to the thread's, both raising and lowering.

In a jack the load sits on a cup that does not turn. The screw's head turns under it. That ring of contact is the collar.

Friction at the collar resists turning, whichever way you turn. So it adds to the torque to raise and also to the torque to lower.

Its torque is the friction force, μ_c W, acting at a radius R_c, the friction radius. Here R_c is a given number.

How R_c comes from the ring's inner and outer sizes depends on what is assumed about how the two faces press together: uniform pressure or uniform wear. The topic Pivot and collar bearings shows both. The formula below holds with either; only the value of R_c changes. No such assumption is made here, because R_c is given.

**Equations.**
- M_c = μ_c W R_c
- Whole jack: raise M_r + M_c; lower M_l + M_c
- Push on the handle: F = torque / ℓ

**Example.** With μ_c = 0.12 and R_c = 20 mm, M_c = 0.12 × 8000 × 0.020 = 19.20 N·m. Raising now needs 43.30 N·m and lowering 27.67 N·m. <!-- src: f02:L23; ch:L43 -->

**Misconception (M-d).** "Collar friction is small, so it can be left out." Here it is 19.20 N·m of the 43.30 N·m needed to raise. <!-- src: f02:L23 -->

**Quick check.** Does the collar make lowering this jack easier or harder?
- A. Easier
- B. Harder
- C. No difference

Answer: B.
- Reply to A: "Friction at the collar never helps you turn. It resists the turning in both directions."
- Reply to B: "Right. Lowering now needs 27.67 N·m instead of 8.47 N·m." <!-- src: f02:L13, L23 -->
- Reply to C: "The collar turns when you lower as well as when you raise, so it rubs both times."

Because the collar only adds friction, a whole jack may hold its load even when its thread alone would let it run down. With three starts the thread must be held back with 6.51 N·m, but the collar gives 19.20 N·m. Lowering then needs 12.69 N·m. <!-- src: f02:L53, L63; ch:L57 -->

**Figure F02-FIG1, detail — The collar.** Draw: an enlarged side view of the screw head under the load cup, with the ring of contact between them picked out; next to it the ring seen from above, with its friction radius R_c marked and a curved arrow for the friction torque, against the turning. Draw the thread apart from the collar and label the two "thread friction" and "collar friction". Scale/units: mm and N·m. Do not: no textbook figure, no copied drawing. **Text alternative:** "The screw head turns under a load cup that does not turn. Friction on the ring between them, the collar, gives a torque of 19.20 N·m against the turning." <!-- src: f02:L23 -->

### F02-C7 Efficiency, and the price of holding
<!-- block: F02-C7; maps to ConceptData -->
**Gist.** A screw that holds its load wastes more than half of your work in friction.

In one turn you put in work: the torque times one full turn. The load gains its weight times the lead. The efficiency is the second divided by the first.

The thread's efficiency depends only on the two angles, λ and φ. A very gentle thread is poor: you turn a long way for a small lift. The efficiency rises as the thread gets steeper, up to a best lead angle, and falls again after it.

But a thread that holds its load can be no steeper than the friction angle. At that edge its efficiency is (1 − μ²)/2, which is less than one half. So a screw that holds its load is always less than half efficient.

The collar does not get round this. A jack that holds its load is under half efficient too.

**Equations.**
- η = work on the load / work put in = W L / (2π M_r) = tan λ / tan(λ + φ)
- With the collar: η_o = W L / (2π (M_r + M_c))
- Best lead angle 45° − φ/2; best efficiency (1 − sin φ)/(1 + sin φ), for μ above 0
- On the holding edge: η = (1 − μ²)/2

**Example.** For μ = 0.15 the best efficiency is 74.2 %, at a lead angle of 40.7°. That thread is far steeper than 8.5°, so it does not hold. The most a holding thread can reach is 48.9 %. The jack, at 4.0°, reaches 31.7 %. <!-- src: f02:L8, L11, L66, L67; ch:L42, L59, L60 -->

**Misconception (M-c).** "A good screw can be very efficient and also hold its load." It cannot. Holding by friction and wasting little in friction pull against each other.

**Quick check.** Can you make a square-thread jack with μ = 0.15 that holds its load and is 60 % efficient?
- A. Yes, with the right lead angle
- B. No
- C. Yes, with a lighter load

Answer: B.
- Reply to A: "60 % needs a thread steeper than the friction angle, and such a thread lets the load run down."
- Reply to B: "Right. A thread that holds reaches at most 48.9 % with this μ." <!-- src: f02:L67 -->
- Reply to C: "The load cancels in tan λ / tan(λ + φ). A lighter load changes neither the efficiency nor the holding."

**Figure F02-FIG6 — Efficiency against lead angle.** Draw: a graph with lead angle from 0° to 60° across and efficiency from 0 to 100 % up, for μ = 0.15. The curve passes through 18.8 % at 2°, 31.5 % at 4°, 47.4 % at 8°, 66.9 % at 20°, 74.2 % at 40°, 72.9 % at 50°. Shade the region from 0° to 8.5° and label it "holds its load". Mark the best point, 74.2 % at 40.7°, and the jack with one, two and three starts: 31.7 % at 4.0°, 47.5 % at 8.1°, 56.7 % at 12.0°. Label the edge value 48.9 %. Scale/units: degrees and percent. Do not: no textbook figure, no copied drawing; shade with a pattern and a word, not colour alone. **Text alternative:** "Efficiency rises from zero as the lead angle grows, reaches 74.2 % near 40.7° and then falls. Only lead angles up to 8.5° hold the load, and there the efficiency stays below 48.9 %." <!-- src: f02:L11, L31, L51, L66, L67, L276, L277, L278, L279, L280, L281 -->

## 3. Experiment

<!-- block: F02-experiment.entry -->
The lab opens on the single-start jack at rest, carrying its load, without the collar. The load's weight arrow is drawn without a number, and nothing moves. One instruction sentence is shown. Controls: at most five of Play (where something moves), Reset this, the activity's action or handle, the choice of starts, More, Next. The activity is chosen with one selector: Unwrap the thread, Raise and lower, Will it run back? Forces on the unwrapped ramp are drawn to one scale, shown as a bar marked "2 kN", that never changes.

State sentences (filled from the model after each action; the badge reads Holds its load, On the edge or Runs down, in words and shape):
- Let go, the thread holds: "It holds. The thread's slope ({λ}°) is gentler than the friction angle ({φ}°), so friction stops the load running down." With the collar, add: "The collar adds more friction."
- Let go, thread on the edge, no collar: "On the edge. The thread's slope equals the friction angle: the load is about to run down."
- Let go, runs down, no collar: "The load runs down by itself. The thread's slope ({λ}°) is steeper than the friction angle ({φ}°)."
- Let go, the collar holds what the thread cannot: "The thread alone would not hold the load, but the collar's friction does. Lowering needs {M} N·m."
- Let go, whole jack on the edge: "On the edge. The collar's friction only just holds the load."
- Let go, runs down even with the collar: "The load runs down by itself, even with the collar's friction."
- Raising (A002, thread only): "Raising needs {M_r} N·m at the thread."
- Raising with the collar: "Raising needs {M} N·m at the screw: {F} N on the end of the {ℓ} mm handle."
- Lowering, turn it down: "Lowering still needs {M} N·m, because friction holds the load. Turn the handle the lowering way."
- Lowering, no torque: "Lowering needs no torque: the load is on the edge of running down."
- Lowering, hold it back: "The load drives the screw down. Hold the handle back with {M} N·m ({F} N) to lower it slowly."
- Cannot raise: "This thread cannot raise the load, however hard you turn: its slope and its friction angle add up to a right angle or more."
- End of the turn: "One turn done. Press Reset this to start again."

### F02-A001 Unwrap the thread
<!-- block: F02-A001; maps to the activity of SSOT 3.3 -->
**Goal.** LO1.

**Starting state.** Paused. The single-start jack, without the collar, not yet unwrapped.

**Instruction (exact).** "Press Unwrap and watch one turn of the thread."

**Optional guess, before you start.** "If the screw had three starts, would the ramp be steeper, gentler or the same?" Options: Steeper / Gentler / The same. (Not marked.)

**What to do.**
1. Press Unwrap. One turn of the thread lifts off the screw and lies flat beside it, to the screw's own scale.
2. Read the rise and the run of the ramp.
3. Choose 2 or 3 starts, then press Unwrap again.
4. Compare the two ramps.

**What to observe.**
- One start: "One turn of the thread is a ramp that rises 6 mm over a run of 84.8 mm: a slope of 4.0°."
- Two starts: "With 2 starts the thread climbs 12 mm in one turn: 2 times the pitch. The slope is 8.1°."
- Three starts: "With 3 starts the thread climbs 18 mm in one turn: 3 times the pitch. The slope is 12.0°."
- One start chosen again after another: "With one start the thread climbs 6 mm in one turn, the same as the pitch. The slope is 4.0°."
- The run stays 84.8 mm in every case. Only the rise changes.
<!-- src: f02:L71, L72, L73 -->

**Observation sentence (exact),** after the first Unwrap: "One turn of the thread is a ramp that rises 6 mm over a run of 84.8 mm: a slope of 4.0°." After a second number of starts it is the sentence for that number, above.

**More.** tan λ = L / (π d_m), with d_m = d_o − p/2 = 27 mm. The pitch against the lead. The sloping side of the ramp is 85.0 mm long with one start. <!-- src: f02:L7 -->

**Completion.** Explored once you have pressed Unwrap with two different numbers of starts. No score; replay is free.

**Transfer.** P004, P101 and P102.

### F02-A002 Raise and lower
<!-- block: F02-A002; maps to the activity of SSOT 3.3 -->
**Goal.** LO2.

**Starting state.** Paused. The single-start jack, without the collar, handle at 0°.

**Instruction (exact).** "Turn the handle to raise the load, then turn it the other way to lower it."

**Optional guess.** "Will lowering take more torque than raising, less, or the same?" Options: More / Less / The same. (Not marked.)

**What to do.**
1. Drag the handle round, or use the arrow keys; each key press turns it 10°. The first direction you turn chooses raising or lowering.
2. Press Play to turn one full turn in that direction. The turning is not to time.
3. Read the sentence, and watch the load rise.
4. Press Reset this, turn the handle the other way, and press Play again.

**What to observe.**
- Raising: "Raising needs 24.10 N·m at the thread." The load rises 1.5 mm in a quarter turn, 3 mm in half a turn and 6 mm in a full turn.
- Lowering: "Lowering still needs 8.47 N·m, because friction holds the load." The load falls 6 mm in a full turn.
<!-- src: f02:L10, L13, L76, L77, L78, L81 -->

**Observation sentence (exact),** after you have raised and lowered once: "Lowering takes less torque than raising, but it still takes torque."

**More.**
- The unwrapped ramp with its force arrows for the direction you turned (F02-FIG4).
- One turn's work. Raising: 151.4 J in, 48 J to the load, 103.4 J to friction. Lowering: 53.2 J in, 48 J given by the load, 101.2 J to friction.
- The push on the 400 mm handle: 60.2 N raising, 21.2 N lowering.
- "Add the collar's friction": raising 43.30 N·m (108.2 N on the handle), lowering 27.67 N·m (69.2 N), overall efficiency 17.6 %.
- A slider for the handle angle from 0° to 360° shows the load's travel and the work at that angle.
<!-- src: f02:L14, L23, L24, L25, L78, L81; ch:L43, L44 -->

**Completion.** Explored once you have raised once and lowered once. No score.

**At the handle's limits.** "One turn done. Press Reset this to start again."

**Transfer.** P001, P002, P103 and P104.

### F02-A003 Will it run back?
<!-- block: F02-A003; maps to the activity of SSOT 3.3 -->
**Goal.** LO3.

**Starting state.** Paused. One start chosen, the handle held.

**Instruction (exact).** "Choose one, two or three starts and let go of the handle."

**Optional guess.** "With three starts, what will happen when you let go?" Options: It holds / On the edge / It runs down. (Not marked.)

**What to do.**
1. Choose the number of starts.
2. Press Let go.
3. Read the sentence and the badge. A load that runs down is shown with a downward arrow. It is not animated, because how fast it falls is not worked out here.
4. Try a thread that holds and one that does not.

**What to observe.**
- One start: "It holds. The thread's slope (4.0°) is gentler than the friction angle (8.5°), so friction stops the load running down."
- Two starts: "It holds. The thread's slope (8.1°) is gentler than the friction angle (8.5°), so friction stops the load running down." It is close to the edge.
- Three starts: "The load runs down by itself. The thread's slope (12.0°) is steeper than the friction angle (8.5°)."
<!-- src: f02:L8, L28, L48, L83 -->

**Observation sentence (exact),** after three starts: "With three starts the slope (12.0°) is steeper than the friction angle (8.5°). The thread no longer holds the load by itself." <!-- src: f02:L48; ch:L53 -->

**More.**
- The graph of efficiency against lead angle (F02-FIG6), with the three cases and the holding edge marked.
- A table of the same three cases:

| Starts | Lead angle | State | Thread efficiency |
|---|---|---|---|
| 1 | 4.05° | Holds its load | 31.7 % |
| 2 | 8.05° | Holds its load | 47.5 % |
| 3 | 11.98° | Runs down | 56.7 % |

<!-- src: f02:L8, L11, L28, L31, L48, L51 -->
- The graph's points as a table: 2°: 18.8 %; 4°: 31.5 %; 8°: 47.4 %; 20°: 66.9 %; 40°: 74.2 %; 50°: 72.9 %; 70°: 55.7 %. <!-- src: f02:L276, L277, L278, L279, L280, L281, L282 -->
- "Add the collar's friction": all three hold. With three starts: "The thread alone would not hold the load, but the collar's friction does. Lowering needs 12.69 N·m." <!-- src: f02:L63, L84; ch:L57 -->

**Completion.** Explored once you have let go with one thread that holds and one that does not. No score.

**Transfer.** P005, P007, P105 and P106.

## 4. Solved problems

<!-- block: F02-solve.methods -->
Five methods are taught here. **M1 Thread geometry:** mean diameter, lead from pitch and starts, lead angle (P001 worked; P004 practice). **M2 Thread torque to raise and to lower,** saying which way the hand acts (P001 worked; P004, P005, P007 practice). **M3 Collar torque, totals, handle push and overall efficiency** (P002 worked; P004, P007 practice). **M4 Holding:** the thread, and the whole jack with its collar (P001, P002 worked; P005, P007 practice). **M5 Efficiency and the best lead angle,** and the most efficient thread that holds (P003 worked; P006 practice). In worked problems the lowering torque is signed: positive means turn it down, negative means hold it back.

### F02-P001 (worked) The screw jack without its collar
<!-- block: F02-P001; kind worked; method M1, M2, M4 -->
**Problem.** A screw jack carries 8000 N. Its square thread has an outside diameter of 30 mm and a pitch of 6 mm, single start; μ = 0.15. Leave out the collar. (a) Find the mean diameter, the lead and the lead angle. (b) Does the thread hold its load? (c) Find the torque to raise the load and the torque to lower it. (d) How efficient is the thread, and how much work goes to friction in one turn?

**Given.**
- W = 8000 N
- d_o = 30 mm, p = 6 mm, one start
- μ = 0.15

**Find.** d_m, L, λ; the state; M_r and M_l; the efficiency; the work lost in one turn.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `dm` | Mean diameter | mm | 27.0 | 1 | 0.05 mm + 0.2 % |
| `lead` | Lead | mm | 6.0 | 1 | 0.05 mm + 0.2 % |
| `lam` | Lead angle | ° | 4.05 | 2 | 0.05° + 0.2 % |
| `state` | With no torque, the load | choice | It holds | - | exact |
| `Mr` | Torque to raise | N·m | 24.10 | 2 | 0.005 N·m + 1 % |
| `Ml` | Torque to lower (size) | N·m | 8.47 | 2 | 0.005 N·m + 1 % |
| `sense` | To lower, you | choice | Turn it down | - | exact |
| `eta` | Thread efficiency | % | 31.7 | 1 | 0.05 point + 0.5 % |
| `lost` | Work lost to friction in one turn | J | 103.4 | 1 | 0.05 J + 1 % |

Options of `state`: It holds / On the edge / It runs down. Options of `sense`: Turn it down / Hold it back.

**Solution.**
1. A square thread is half its pitch deep, 3 mm here. So d_m = 30 − 3 = **27 mm**. With one start, L = p = **6 mm**. (definitions)
2. One turn unwrapped is a ramp 6 mm high on a base of π × 27 = 84.8 mm. tan λ = 6 / 84.82 = 0.07074, so **λ = 4.05°**. (exact)
3. Friction angle: φ = atan 0.15 = 8.53°. The slope 4.05° is gentler than 8.53°, so the thread **holds its load**.
4. Raising: M_r = (W d_m/2) tan(λ + φ). W d_m/2 = 8000 × 0.0135 = 108 N·m, and λ + φ = 12.58°. M_r = 108 × 0.2231 = **24.10 N·m**.
5. Lowering: M_l = 108 × tan(8.53° − 4.05°) = 108 × tan 4.48° = **8.47 N·m**. It is positive, so you turn the screw down: friction still holds the load.
6. Efficiency: η = tan λ / tan(λ + φ) = 0.07074 / 0.2231 = **31.7 %**.
7. Check by work. One turn takes 2π × 24.10 = 151.4 J and lifts 8000 N by 6 mm, which is 48 J. 48 / 151.4 = 31.7 %. The other **103.4 J** goes to friction at the thread.

**Meaning.** The jack holds its load because its thread is flatter than the friction angle. It pays for that: about two thirds of your work is lost. All values are exact for this idealised thread; the rounding is to the digits shown. <!-- src: f02:L6 to L14, L71; ch:L36 to L42; 108, tan and sums f02 section 9 -->

### F02-P002 (worked) The collar and the handle
<!-- block: F02-P002; kind worked; method M3, M4 -->
**Problem.** The jack of P001 also has a collar: μ_c = 0.12 on a friction radius of 20 mm. The handle is 400 mm long. (a) Find the collar torque, the total torques to raise and to lower, and the pushes on the handle. (b) Find the overall efficiency. (c) The same jack is made with three starts. Does the thread hold its load? Does the jack? What does it take to lower and to raise it now?

**Given.**
- W = 8000 N, d_m = 27 mm, p = 6 mm, μ = 0.15
- collar: μ_c = 0.12, R_c = 20 mm (given)
- handle ℓ = 400 mm
- part (c): three starts

**Find.** M_c, the totals and handle pushes; η_o; the states with three starts and the new torques.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `Mc` | Collar torque | N·m | 19.20 | 2 | 0.005 N·m + 1 % |
| `Mrt` | Total torque to raise | N·m | 43.30 | 2 | 0.005 N·m + 1 % |
| `Fr` | Push on the handle to raise | N | 108.2 | 1 | 0.05 N + 1 % |
| `Mlt` | Total torque to lower | N·m | 27.67 | 2 | 0.005 N·m + 1 % |
| `Fl` | Push on the handle to lower | N | 69.2 | 1 | 0.05 N + 1 % |
| `etao` | Overall efficiency | % | 17.6 | 1 | 0.05 point + 0.5 % |
| `thread3` | Three starts: the thread alone | choice | It runs down | - | exact |
| `jack3` | Three starts: the whole jack | choice | It holds | - | exact |
| `Ml3` | Three starts: total torque to lower | N·m | 12.69 | 2 | 0.005 N·m + 1 % |
| `Mr3` | Three starts: total torque to raise | N·m | 59.60 | 2 | 0.005 N·m + 1 % |
| `etao3` | Three starts: overall efficiency | % | 38.5 | 1 | 0.05 point + 0.5 % |

Options of `thread3` and `jack3`: It holds / On the edge / It runs down.

**Solution.**
1. Collar: M_c = μ_c W R_c = 0.12 × 8000 × 0.020 = **19.20 N·m**, against the turning both ways.
2. Raising: 24.10 + 19.20 = **43.30 N·m**. On the handle: 43.30 / 0.4 = **108.2 N**.
3. Lowering: 8.47 + 19.20 = **27.67 N·m**, turned the lowering way. On the handle: **69.2 N**.
4. Overall efficiency: the load gains 48 J, and you put in 2π × 43.30 = 272.0 J. η_o = **17.6 %**.
5. Three starts: L = 18 mm, tan λ = 18 / 84.82, so λ = 11.98°. That is steeper than 8.53°: the **thread runs down** by itself.
6. The thread alone, lowering: 108 × tan(8.53° − 11.98°) = −6.51 N·m. It would have to be held back with 6.51 N·m.
7. With the collar: −6.51 + 19.20 = **+12.69 N·m**, turned the lowering way. The **jack as a whole holds** its load. On the handle: 31.7 N.
8. Raising: 40.40 + 19.20 = **59.60 N·m**, 149.0 N on the handle. The load gains 144 J per turn, so η_o = **38.5 %**.

**Meaning.** The collar's friction holds a load that the thread alone would let run down. It also takes a large part of your work. Whether such a jack is safe is not something this calculation can say. <!-- src: f02:L15 to L25, L46 to L65; ch:L43, L44, L53 to L58; 272.0 J and 144 J f02 section 9 -->

### F02-P003 (worked) The best lead angle, and the best one that holds
<!-- block: F02-P003; kind worked; method M5 -->
**Problem.** A square thread runs with μ = 0.15. (a) At what lead angle is the thread most efficient, and how efficient is it there? Does such a thread hold its load? (b) What is the most efficient thread with this μ that still holds? (c) On the jack of P001, with a mean diameter of 27 mm, what lead would put the thread on the edge of holding?

**Given.**
- μ = 0.15
- part (c): d_m = 27 mm

**Find.** λ* and η*; whether it holds; the efficiency on the holding edge; the lead on the edge.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `lamBest` | Best lead angle | ° | 40.73 | 2 | 0.05° + 0.2 % |
| `etaBest` | Best efficiency | % | 74.2 | 1 | 0.05 point + 0.5 % |
| `holds` | A thread at the best lead angle | choice | It runs down | - | exact |
| `etaEdge` | Most efficient thread that still holds | % | 48.9 | 1 | 0.05 point + 0.5 % |
| `leadEdge` | Lead on the holding edge, 27 mm mean diameter | mm | 12.7 | 1 | 0.05 mm + 0.2 % |

Options of `holds`: It holds / On the edge / It runs down.

**Solution.**
1. φ = atan 0.15 = 8.53°.
2. (a) The best lead angle is λ* = 45° − φ/2 = 45° − 4.27° = **40.73°**.
3. The efficiency there is η* = (1 − sin φ)/(1 + sin φ) = (1 − 0.1483)/(1 + 0.1483) = **74.2 %**.
4. 40.73° is much steeper than 8.53°: such a thread **does not hold** its load.
5. (b) A thread that holds is no steeper than φ. The efficiency rises with the lead angle all the way up to 40.73°. So the best holding thread is on the edge, λ = φ.
6. There η = tan φ / tan 2φ = (1 − μ²)/2 = (1 − 0.0225)/2 = **48.9 %**, under one half.
7. (c) On the edge tan λ = μ, so L = π d_m μ = π × 27 × 0.15 = **12.7 mm**.

**Meaning.** Two starts of 6 mm pitch give a lead of 12 mm, a slope of 8.05°, just inside the edge. Its efficiency, 47.5 %, is close to the best a holding thread can do with this μ. <!-- src: f02:L28, L31, L66, L67, L85; ch:L46, L49, L59, L60; sin and φ/2 f02 section 9 -->

### F02-P004 (practice) A two-start jack
<!-- block: F02-P004; kind practice; method M1, M2, M3, M4 -->
**Problem.** A screw jack lifts 25 kN. Its square thread has an outside diameter of 50 mm, a pitch of 8 mm and two starts; μ = 0.12. The collar has μ_c = 0.10 on a friction radius of 30 mm, and the handle is 600 mm long. Find the lead angle, say whether the thread holds its load, and find the thread torques to raise and to lower, the thread efficiency, the total torques, the pushes on the handle and the overall efficiency.

**Given.**
- W = 25 000 N
- d_o = 50 mm, p = 8 mm, two starts, μ = 0.12
- μ_c = 0.10, R_c = 30 mm, ℓ = 600 mm

**Find.** λ; the state; M_r, M_l, η; the totals, handle pushes and η_o.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `lam` | Lead angle | ° | 6.32 | 2 | 0.05° + 0.2 % |
| `state` | The thread alone | choice | It holds | - | exact |
| `Mr` | Thread torque to raise | N·m | 134.4 | 1 | 0.005 N·m + 1 % |
| `Ml` | Thread torque to lower (turned down) | N·m | 5.27 | 2 | 0.005 N·m + 1 % |
| `eta` | Thread efficiency | % | 47.4 | 1 | 0.05 point + 0.5 % |
| `Mrt` | Total torque to raise | N·m | 209.4 | 1 | 0.005 N·m + 1 % |
| `Mlt` | Total torque to lower | N·m | 80.27 | 2 | 0.005 N·m + 1 % |
| `Fr` | Push on the handle to raise | N | 349.1 | 1 | 0.05 N + 1 % |
| `Fl` | Push on the handle to lower | N | 133.8 | 1 | 0.05 N + 1 % |
| `etao` | Overall efficiency | % | 30.4 | 1 | 0.05 point + 0.5 % |

Options of `state`: It holds / On the edge / It runs down.

**Hint 1.** Lead = pitch × starts. Mean diameter = outside diameter − pitch/2.

**Hint 2.** M = (W d_m/2) tan(φ + λ) to raise and (W d_m/2) tan(φ − λ) to lower. Then add the collar's μ_c W R_c to both.

**Feedback.**
- `lam`: If 3.17 °: "8 mm is the pitch. With two starts the lead is 16 mm." If 5.82 °: "Use the mean diameter, 46 mm, not the outside diameter." Otherwise: "tan λ = lead / (π × mean diameter)."
- `state`: If It runs down: "Compare the two angles again: 6.32° is just less than 6.84°." If On the edge: "It is close, but the two angles are not equal." Otherwise: "Compare the lead angle with atan 0.12."
- `Mr`: If 101.5 N·m: "That uses the pitch as the lead. With two starts the lead is 16 mm." If 140.4 N·m: "Use the mean diameter, 46 mm, not the outside diameter." If 209.4 N·m: "That includes the collar. This field is the thread alone." Otherwise: "M_r = (W d_m/2) tan(λ + φ), with W d_m/2 = 575 N·m."
- `Ml`: If 36.92 N·m: "That uses the pitch as the lead." If 134.4 N·m: "Lowering, friction changes direction: use tan(φ − λ)." Otherwise: "M_l = (W d_m/2) tan(φ − λ)."
- `eta`: If 92.3 %: "Efficiency is tan λ / tan(λ + φ), not tan λ / tan φ." If 31.4 %: "That uses the pitch as the lead." Otherwise: "η = tan λ / tan(λ + φ)."
- `Mrt`: If 134.4 N·m: "Add the collar's torque, 75.00 N·m." Otherwise: "Total = thread torque + μ_c W R_c."
- `Mlt`: If 5.27 N·m: "The collar rubs when lowering too: add 75.00 N·m." If 69.73 N·m: "The collar resists turning both ways, so add it; do not subtract it." Otherwise: "Total = thread torque to lower + collar torque."
- `Fr`: If 224.1 N: "That leaves out the collar." Otherwise: "Push = total torque / handle length, with the length in metres."
- `Fl`: If 8.8 N: "That leaves out the collar." If 116.2 N: "The collar torque must be added, not subtracted." Otherwise: "Push = total torque to lower / 0.6 m."
- `etao`: If 47.4 %: "That is the thread alone. Use the total torque with the collar." Otherwise: "η_o = W L / (2π × total torque to raise)."

**Full solution.**
1. d_m = 50 − 4 = 46 mm and L = 2 × 8 = 16 mm. tan λ = 16 / (π × 46) = 0.1107, so λ = **6.32°**.
2. φ = atan 0.12 = 6.84°. λ is less than φ: **it holds**, only just.
3. W d_m/2 = 25 000 × 0.023 = 575 N·m.
4. M_r = 575 × tan 13.16° = **134.4 N·m**. M_l = 575 × tan 0.52° = **5.27 N·m**, turned down.
5. η = tan 6.32° / tan 13.16° = **47.4 %**.
6. M_c = 0.10 × 25 000 × 0.030 = 75.00 N·m.
7. Totals: **209.4 N·m** to raise and **80.27 N·m** to lower. On the handle: **349.1 N** and **133.8 N**.
8. η_o = **30.4 %**.

**After a right answer.** The thread is very close to the holding edge, so lowering it takes little torque at the thread. Most of the lowering torque is the collar's. <!-- src: f02:L92 to L103; ch:L62 to L68; steps and slips f02 section 9 -->

### F02-P005 (practice) A lead screw
<!-- block: F02-P005; kind practice; method M2, M4 -->
**Problem.** A lead screw carries 5 kN. Its square thread has a mean diameter of 40 mm and a lead of 20 mm; μ = 0.10; no collar. Does it hold its load? Find the torque to raise the load, the torque needed while lowering and which way it acts, and the efficiency.

**Given.**
- W = 5000 N
- d_m = 40 mm, L = 20 mm
- μ = 0.10

**Find.** The state; M_r; the lowering torque and its direction; η.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `state` | With no torque, the load | choice | It runs down | - | exact |
| `Mr` | Torque to raise | N·m | 26.33 | 2 | 0.005 N·m + 1 % |
| `Ml` | Torque while lowering (size) | N·m | 5.82 | 2 | 0.005 N·m + 1 % |
| `sense` | While lowering, you | choice | Hold it back | - | exact |
| `eta` | Efficiency | % | 60.4 | 1 | 0.05 point + 0.5 % |

Options of `state`: It holds / On the edge / It runs down. Options of `sense`: Turn it down / Hold it back.

**Hint 1.** Compare the lead angle with the friction angle.

**Hint 2.** A negative lowering torque means you must hold the load back.

**Feedback.**
- `state`: If It holds: "The lead angle is 9.04° and the friction angle 5.71°. The thread is steeper than friction can hold." Otherwise: "Compare atan(L / (π d_m)) with atan μ."
- `Mr`: If 25.92 N·m: "tan(λ + φ) is not tan λ + tan φ. Add the angles first." If 52.67 N·m: "Use the mean radius, half of 40 mm." Otherwise: "M_r = (W d_m/2) tan(λ + φ), with W d_m/2 = 100 N·m."
- `Ml`: If 11.65 N·m: "Use the mean radius, half of 40 mm." If 26.33 N·m: "That is the torque to raise. Lowering uses tan(φ − λ)." Otherwise: "M_l = 100 × tan(φ − λ); give its size here."
- `sense`: If Turn it down: "The lowering torque is negative: the load drives the screw, so your hand holds it back."
- `eta`: If 159.2 %: "Efficiency is tan λ / tan(λ + φ), never more than 100 %." Otherwise: "η = tan λ / tan(λ + φ)."

**Full solution.**
1. λ = atan(20 / (π × 40)) = 9.04°. φ = atan 0.10 = 5.71°. λ is more than φ: **it runs down**.
2. W d_m/2 = 5000 × 0.020 = 100 N·m.
3. Raising: 100 × tan 14.75° = **26.33 N·m**.
4. Lowering: 100 × tan(5.71° − 9.04°) = 100 × tan(−3.33°) = −5.82 N·m. **Hold it back with 5.82 N·m.**
5. Efficiency: tan 9.04° / tan 14.75° = **60.4 %**.

**After a right answer.** This screw wastes less of your work than the jack, and the price is that it cannot hold its load by itself. <!-- src: f02:L104 to L112; ch:L69 to L73; steps and slips f02 section 9 -->

### F02-P006 (practice) The best thread for one μ
<!-- block: F02-P006; kind practice; method M5 -->
**Problem.** With μ = 0.10, at what lead angle is a square thread most efficient, and how efficient is it? Does that thread hold its load? What is the most efficient thread that still holds its load?

**Given.**
- μ = 0.10

**Find.** The best lead angle and efficiency; whether it holds; the efficiency of the best holding thread.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `lamBest` | Best lead angle | ° | 42.14 | 2 | 0.05° + 0.2 % |
| `etaBest` | Best efficiency | % | 81.9 | 1 | 0.05 point + 0.5 % |
| `holds` | A thread at that angle | choice | It runs down | - | exact |
| `etaEdge` | Most efficient thread that holds | % | 49.5 | 1 | 0.05 point + 0.5 % |

Options of `holds`: It holds / On the edge / It runs down.

**Hint 1.** The best lead angle is 45° − φ/2.

**Hint 2.** The best thread that holds is on the edge, λ = φ, where η = (1 − μ²)/2.

**Feedback.**
- `lamBest`: If 39.29 °: "Subtract half the friction angle, not all of it." If 47.86 °: "The half friction angle is subtracted from 45°, not added." Otherwise: "Find φ = atan 0.10, then 45° − φ/2."
- `etaBest`: If 49.5 %: "That is the best thread that holds. The best of all is steeper." Otherwise: "η* = (1 − sin φ)/(1 + sin φ)."
- `holds`: If It holds: "42.14° is far steeper than the friction angle of 5.71°."
- `etaEdge`: If 81.9 %: "That thread does not hold. A holding thread is no steeper than 5.71°." If 45 %: "Square μ before you subtract it: (1 − μ²)/2." Otherwise: "On the edge η = (1 − μ²)/2."

**Full solution.**
1. φ = atan 0.10 = 5.71°.
2. Best lead angle: 45° − 2.86° = **42.14°**. Best efficiency: (1 − sin φ)/(1 + sin φ) = **81.9 %**.
3. 42.14° is far steeper than 5.71°: it **does not hold**.
4. The best holding thread is on the edge: (1 − 0.01)/2 = **49.5 %**.

**After a right answer.** Less friction makes the best thread much better, but the best holding thread can never pass one half. <!-- src: f02:L121 to L123; slips f02 section 9 -->

### F02-P007 (practice) A small press screw
<!-- block: F02-P007; kind practice; method M2, M3, M4 -->
**Problem.** A small press screw carries 4000 N. Its square thread has an outside diameter of 24 mm, a pitch of 5 mm and three starts; μ = 0.12. Its collar has μ_c = 0.15 on a friction radius of 12 mm; the handle is 250 mm long. Does the thread alone hold the load? Does the press with its collar? Find the torque and the handle push to lower the load, and to raise it.

**Given.**
- W = 4000 N
- d_o = 24 mm, p = 5 mm, three starts, μ = 0.12
- μ_c = 0.15, R_c = 12 mm, ℓ = 250 mm

**Find.** Both states; the total torque and handle push to lower and to raise; the overall efficiency.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `thread` | The thread alone | choice | It runs down | - | exact |
| `press` | The press with its collar | choice | It holds | - | exact |
| `Mlt` | Total torque to lower (turned down) | N·m | 2.92 | 2 | 0.005 N·m + 1 % |
| `Fl` | Push on the handle to lower | N | 11.7 | 1 | 0.05 N + 1 % |
| `Mrt` | Total torque to raise | N·m | 22.31 | 2 | 0.005 N·m + 1 % |
| `Fr` | Push on the handle to raise | N | 89.2 | 1 | 0.05 N + 1 % |
| `etao` | Overall efficiency | % | 42.8 | 1 | 0.05 point + 0.5 % |

Options of `thread` and `press`: It holds / On the edge / It runs down.

**Hint 1.** First the thread alone: compare λ and φ, and find (W d_m/2) tan(φ − λ).

**Hint 2.** Add the collar's μ_c W R_c to the lowering torque. If the sum is positive, the press holds.

**Feedback.**
- `thread`: If It holds: "With three starts the lead is 15 mm and the slope 12.52°, steeper than 6.84°." Otherwise: "Compare the lead angle with atan 0.12."
- `press`: If It runs down: "The collar adds 7.20 N·m of friction, more than the 4.28 N·m the thread needs holding back." Otherwise: "Add the collar torque to the thread's lowering torque and look at the sign."
- `Mlt`: If 4.28 N·m: "That is the thread alone. Add the collar." If 11.48 N·m: "The thread's lowering torque is negative, −4.28 N·m. Add 7.20 N·m to it with its sign." If 9.16 N·m: "That uses the pitch as the lead. With three starts the lead is 15 mm." Otherwise: "Total = −4.28 + 7.20."
- `Fl`: If 17.1 N: "That is the thread without its collar." If 36.6 N: "That uses the pitch as the lead." Otherwise: "Push = total torque / 0.25 m."
- `Mrt`: If 15.11 N·m: "Add the collar's 7.20 N·m." If 15.62 N·m: "That uses the pitch as the lead." Otherwise: "Total = (W d_m/2) tan(λ + φ) + μ_c W R_c."
- `Fr`: If 60.4 N: "That leaves out the collar." If 62.5 N: "That uses the pitch as the lead." Otherwise: "Push = total torque / 0.25 m."
- `etao`: If 63.2 %: "That is the thread alone. Use the total torque with the collar." Otherwise: "η_o = W L / (2π × total torque to raise)."

**Full solution.**
1. d_m = 24 − 2.5 = 21.5 mm, L = 3 × 5 = 15 mm, λ = **12.52°**. φ = 6.84°: the thread **runs down**.
2. W d_m/2 = 4000 × 0.01075 = 43 N·m. Lowering, thread alone: 43 × tan(6.84° − 12.52°) = −4.28 N·m.
3. Collar: 0.15 × 4000 × 0.012 = 7.20 N·m.
4. Total to lower: −4.28 + 7.20 = **+2.92 N·m**, turned down: **the press holds**. On the handle: **11.7 N**.
5. Total to raise: 15.11 + 7.20 = **22.31 N·m**, **89.2 N** on the handle.
6. Overall efficiency: **42.8 %**.

**After a right answer.** Here the collar is what holds the load. If the collar were greased so that it rubbed less, the same press could start to run back. <!-- src: f02:L124 to L144; steps and slips f02 section 9; 63.2 % f02:L130 -->

## 5. Assessment

<!-- block: F02-assessment.rules -->
Two questions for each objective, one at a time. Check your answer, ask for a hint, and try again as often as you like. A torque is accepted within 0.005 N·m plus 1 % of the answer, a force within 0.05 N plus 1 %, an angle within 0.05° plus 0.2 %, a length within 0.05 mm plus 0.2 %, and an efficiency within 0.05 of a percent point plus 0.5 %. A number of starts must be exact. The printed answer is always accepted. A state or a direction is marked on its own, apart from the size.

### F02-P101 (LO1)
<!-- block: F02-P101; kind item; lo LO1 -->
**Question.** A square thread has three starts, an outside diameter of 40 mm and a pitch of 4 mm. Find its lead, its mean diameter and its lead angle.

**Given.**
- three starts, d_o = 40 mm, p = 4 mm

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `lead` | Lead | mm | 12.0 | 1 | 0.05 mm + 0.2 % |
| `dm` | Mean diameter | mm | 38.0 | 1 | 0.05 mm + 0.2 % |
| `lam` | Lead angle | ° | 5.74 | 2 | 0.05° + 0.2 % |

**Hint 1.** Lead = pitch × number of starts.

**Hint 2.** Mean diameter = outside diameter − pitch/2. Then tan λ = lead / (π × mean diameter).

**Feedback.**
- `lead`: If 4 mm: "That is the pitch. With three starts the screw moves three pitches in one turn." Otherwise: "Lead = 3 × the pitch."
- `dm`: If 40 mm: "That is the outside diameter. Take off half the pitch." If 36 mm: "That is the core diameter. The mean diameter takes off half the pitch, not the whole pitch." Otherwise: "d_m = d_o − p/2."
- `lam`: If 1.92 °: "That is the pitch. With three starts the screw moves three pitches in one turn." If 5.45 °: "Use the mean diameter, 38 mm, not the outside diameter." If 6.06 °: "That uses the core diameter, 36 mm. The thread is unwrapped at the mean diameter." Otherwise: "tan λ = 12 / (π × 38)."

**Short solution.** Lead 3 × 4 = 12 mm; mean diameter 40 − 2 = 38 mm; λ = atan(12 / (π × 38)) = 5.74°. <!-- src: f02:L147, L148, L149 -->

### F02-P102 (LO1)
<!-- block: F02-P102; kind item; lo LO1 -->
**Question.** A jack screw raises its load 50 mm in 10 turns of the handle. Its square thread has a pitch of 2.5 mm and a mean diameter of 30 mm. How many starts does it have, and what is its lead angle?

**Given.**
- 50 mm in 10 turns
- p = 2.5 mm, d_m = 30 mm

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `starts` | Number of starts | - | 2 | 0 | exact |
| `lam` | Lead angle | ° | 3.04 | 2 | 0.05° + 0.2 % |

**Hint 1.** The distance moved in one turn is the lead.

**Hint 2.** Starts = lead / pitch.

**Feedback.**
- `starts`: If 1: "The screw moves 5 mm in each turn, which is two pitches." Otherwise: "Find the lead first: 50 mm over 10 turns."
- `lam`: If 1.52 °: "That uses the pitch as the lead. The screw moves 5 mm per turn." Otherwise: "tan λ = lead / (π × 30)."

**Short solution.** Lead 50 / 10 = 5 mm, which is 2 pitches, so 2 starts; λ = atan(5 / (π × 30)) = 3.04°. <!-- src: f02:L150, L151, L152 -->

### F02-P103 (LO2)
<!-- block: F02-P103; kind item; lo LO2 -->
**Question.** A screw jack lifts 12 kN with a single-start square thread of 39 mm outside diameter and 6 mm pitch; μ = 0.13. Leave out the collar. Find the torque to raise the load and the torque to lower it, and say whether lowering means turning the screw down or holding it back.

**Given.**
- W = 12 000 N
- d_o = 39 mm, p = 6 mm, one start, μ = 0.13

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `Mr` | Torque to raise | N·m | 39.81 | 2 | 0.005 N·m + 1 % |
| `Ml` | Torque to lower (size) | N·m | 16.51 | 2 | 0.005 N·m + 1 % |
| `sense` | To lower, you | choice | Turn it down | - | exact |

Options of `sense`: Turn it down / Hold it back.

**Hint 1.** The mean diameter is 36 mm. Find λ and φ.

**Hint 2.** Raise: (W d_m/2) tan(φ + λ). Lower: (W d_m/2) tan(φ − λ).

**Feedback.**
- `Mr`: If 43.13 N·m: "Use the mean radius, 18 mm, not half of 39 mm." If 42.15 N·m: "Use the mean diameter, 36 mm, not the outside diameter, 39 mm." Otherwise: "M_r = (W d_m/2) tan(λ + φ), with W d_m/2 = 216 N·m."
- `Ml`: If 39.81 N·m: "Lowering is not raising backwards: friction changes direction, so use tan(φ − λ)." If 18.84 N·m: "Use the mean diameter, 36 mm, not 39 mm." If 17.88 N·m: "Use the mean radius, 18 mm, not half of 39 mm." If 0 N·m: "Friction still holds the load: lowering needs torque." Otherwise: "M_l = (W d_m/2) tan(φ − λ)."
- `sense`: If Hold it back: "λ = 3.04° is gentler than φ = 7.41°, so the load does not run down. You must turn it down."

**Short solution.** d_m = 36 mm, λ = 3.04°, φ = 7.41°, W d_m/2 = 216 N·m. Raise 216 × tan 10.44° = 39.81 N·m. Lower 216 × tan 4.37° = 16.51 N·m, turned down. <!-- src: f02:L154 to L163; steps and slips f02 section 9 -->

### F02-P104 (LO2)
<!-- block: F02-P104; kind item; lo LO2 -->
**Question.** A jack lifts 20 kN. Its single-start square thread has an outside diameter of 44 mm and a pitch of 8 mm; μ = 0.11. The collar has μ_c = 0.14 on a friction radius of 25 mm. The handle is 500 mm long. Find the push on the end of the handle to raise the load and to lower it.

**Given.**
- W = 20 000 N
- d_o = 44 mm, p = 8 mm, one start, μ = 0.11
- μ_c = 0.14, R_c = 25 mm, ℓ = 500 mm

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `Fr` | Push to raise | N | 279.9 | 1 | 0.05 N + 1 % |
| `Fl` | Push to lower (turned the lowering way) | N | 176.8 | 1 | 0.05 N + 1 % |

**Hint 1.** Find the two thread torques first. Then the collar adds μ_c W R_c to both.

**Hint 2.** Push on the handle = total torque / handle length.

**Feedback.**
- `Fr`: If 139.9 N: "The collar's friction is missing: it adds 70.00 N·m." Otherwise: "Push = (thread torque + collar torque) / 0.5 m."
- `Fl`: If 36.8 N: "The collar's friction is missing: it rubs when lowering too." If 103.2 N: "The collar resists turning both ways, so add it when lowering too." Otherwise: "Push = (thread torque to lower + collar torque) / 0.5 m."

**Short solution.** Thread: 69.95 N·m to raise, 18.41 N·m to lower. Collar: 70.00 N·m. Totals 140.0 N·m and 88.41 N·m. Pushes 279.9 N and 176.8 N. <!-- src: f02:L164 to L176 -->

### F02-P105 (LO3)
<!-- block: F02-P105; kind item; lo LO3 -->
**Question.** A lead screw carries 6 kN. Its square thread has an outside diameter of 35.5 mm, a pitch of 7 mm and two starts; μ = 0.12; no collar. Will the load stay up if you let go? What torque is needed while lowering, and which way does it act? How efficient is the thread?

**Given.**
- W = 6000 N
- d_o = 35.5 mm, p = 7 mm, two starts, μ = 0.12

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `stays` | Let go, the load | choice | runs down | - | exact |
| `Ml` | Torque while lowering (size) | N·m | 1.82 | 2 | 0.005 N·m + 1 % |
| `sense` | While lowering, you | choice | Hold it back | - | exact |
| `eta` | Thread efficiency | % | 52.8 | 1 | 0.05 point + 0.5 % |

Options of `stays`: stays up / runs down. Options of `sense`: Turn it down / Hold it back.

**Hint 1.** The lead is 14 mm and the mean diameter 32 mm. Compare λ with φ.

**Hint 2.** A negative lowering torque is a holding-back torque.

**Feedback.**
- `stays`: If stays up: "With two starts the lead is 14 mm, not 7 mm: the slope is 7.9°, steeper than 6.8°."
- `Ml`: If 4.80 N·m: "That uses the pitch as the lead. With two starts the lead is 14 mm." Otherwise: "M_l = (W d_m/2) tan(φ − λ); give its size here."
- `sense`: If Turn it down: "The lowering torque is negative: the load drives the screw."
- `eta`: If 116.1 %: "Efficiency is tan λ / tan(λ + φ), never more than 100 %." If 36.4 %: "That uses the pitch as the lead." Otherwise: "η = tan λ / tan(λ + φ)."

**Short solution.** d_m = 32 mm, L = 14 mm, λ = 7.93°, φ = 6.84°: it runs down. Lowering 96 × tan(6.84° − 7.93°) = −1.82 N·m, so hold it back with 1.82 N·m. Efficiency 52.8 %. <!-- src: f02:L177 to L186; steps and slips f02 section 9 -->

### F02-P106 (LO3)
<!-- block: F02-P106; kind item; lo LO3 -->
**Question.** A designer wants a square-thread screw, with μ = 0.08 (a teaching value), that holds its load and is 55 % efficient, the thread alone. Is it possible? Give the best efficiency of a thread that holds its load. Then give the best efficiency possible with this μ, and its lead angle.

**Given.**
- μ = 0.08

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `possible` | A holding thread at 55 % | choice | is not possible | - | exact |
| `etaHold` | Best efficiency of a holding thread | % | 49.7 | 1 | 0.05 point + 0.5 % |
| `etaBest` | Best efficiency possible | % | 85.2 | 1 | 0.05 point + 0.5 % |
| `lamBest` | Lead angle for it | ° | 42.71 | 2 | 0.05° + 0.2 % |

Options of `possible`: is possible / is not possible.

**Hint 1.** A thread that holds is no steeper than the friction angle.

**Hint 2.** On the holding edge, η = (1 − μ²)/2.

**Feedback.**
- `possible`: If is possible: "A thread with 55 % efficiency is steeper than the friction angle of 4.6°, so it lets the load run down."
- `etaHold`: If 85.2 %: "That thread is at 42.7°, far steeper than 4.6°: it does not hold." If 50 %: "(1 − μ²)/2 is just under one half." Otherwise: "Use (1 − μ²)/2."
- `etaBest`: If 49.7 %: "That is the best that holds. The best of all is steeper." Otherwise: "η* = (1 − sin φ)/(1 + sin φ)."
- `lamBest`: If 40.43 °: "Subtract half the friction angle from 45°, not all of it." Otherwise: "λ* = 45° − φ/2."

**Short solution.** No. A thread that holds reaches at most (1 − 0.08²)/2 = 49.7 %. The best with this μ is 85.2 % at 42.71°, and that thread does not hold. <!-- src: f02:L187 to L190; slips f02 section 9 -->

## 6. Recap

<!-- block: F02-summary.ideas -->
**Take-away.** A thread is a ramp. It holds its load when the ramp is flatter than the friction angle, and it pays for that with efficiency below one half.

Key ideas:
- The lead is the pitch times the number of starts.
- One turn of the thread, laid flat, is a ramp: it rises by the lead over π times the mean diameter.
- Raising is pushing up the ramp, and lowering is pushing down it, so friction changes direction.
- A negative lowering torque means you must hold the load back.
- The collar adds friction torque both ways.
- A screw that holds its load is less than half efficient.

<!-- block: F02-summary.formulas -->
| Quantity | Formula | Condition |
|---|---|---|
| Lead | L = n p | n starts, pitch p |
| Mean diameter | d_m = d_o − p/2 | square thread, half a pitch deep |
| Lead angle | tan λ = L / (π d_m) | one turn unwrapped at d_m |
| Torque to raise | M_r = (W d_m/2) tan(λ + φ) | λ + φ below 90° |
| Torque to lower | M_l = (W d_m/2) tan(φ − λ) | positive: turn it down; negative: hold it back |
| Holds its load | λ < φ for the thread; M_l + M_c above zero for the whole jack | on the edge when equal |
| Collar | M_c = μ_c W R_c, added to raising and to lowering | R_c given here |
| Push on the handle | F = torque / ℓ | |
| Efficiency | η = W L / (2π M_r) = tan λ / tan(λ + φ) | thread alone; with the collar use the total torque |
| Best lead angle | 45° − φ/2, with η = (1 − sin φ)/(1 + sin φ) | μ above 0 |
| Holding costs efficiency | η at most (1 − μ²)/2 for a thread that holds | μ up to about 0.58; rougher threads that hold are poorer still; a jack that holds is under 50 % too |

<!-- block: F02-summary.mistakes -->
| Wrong idea | Right idea |
|---|---|
| Pitch and lead are the same thing (M-a) | Lead = pitch × starts; they are equal only for one start |
| Lowering a load needs no torque (M-b) | A screw that holds its load must be turned down against friction |
| A screw can be very efficient and also hold its load (M-c) | A screw that holds its load is less than half efficient |
| Collar friction is small enough to leave out (M-d) | It can be a large part of the torque, and it can hold the load on its own |
| A coarser thread is always harder to turn and so always safer (M-e) | It is harder to raise, but its steeper slope can let the load run down |

<!-- block: F02-summary.limits -->
This topic uses a square thread with all its contact at the middle of its depth, and one coefficient of friction, the same at rest and turning. A real thread that just holds when still may run back once it is moving or shaken. The collar's friction radius is given. Nothing is said about speed, heat, wear, strength or whether a real jack is safe. The coefficients are teaching values.

<!-- block: F02-summary.recall -->
- **LO1.** A screw has two starts and a pitch of 6 mm. What does its ramp rise in one turn? Answer: the lead, 2 × 6 = 12 mm. <!-- src: f02:L72 -->
- **LO2.** The torque to lower comes out negative. What must your hand do? Answer: hold the screw back with a torque of that size, because the load drives it down.
- **LO3.** Why is a screw that holds its load less than half efficient? Answer: to hold, its slope can be no steeper than the friction angle, and even on that edge the efficiency is only (1 − μ²)/2.

<!-- block: F02-summary.next -->
- Next: **Pivot and collar bearings** (F03). It shows where the collar's friction radius comes from. Status: the lesson is not yet available.
- Back: **Friction and inclined plane** (F01), for the ramp, and **Links, joints and constrained motion** (M01), for the screw pair.
- Printable sheet: the formula table and the take-away above.
