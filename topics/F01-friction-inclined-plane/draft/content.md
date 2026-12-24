# F01 — Friction and inclined plane (lesson manuscript, draft)

<!-- meta: topic F01; SSOT revision 0.3; content version 0.1-draft; status draft, faculty review pending; T0 BLOCKED -->

Note for reviewers (not learner text): this is the Phase B lesson manuscript of `topics/F01-friction-inclined-plane/SSOT.md` revision 0.3, written to its six-section design (SSOT 3.1 to 3.7). Every number a learner reads was printed by `reference/f01_reference.py` (cited in `<!-- src: f01:Ln -->` comments as line n of `reference/f01_reference_output.txt`; its section 10, f01:L399 to L411, holds the intermediate steps and the values of the common slips) or by the chapter script (`ch:Ln`, `chapters/CH05-friction-drives/reference/ch05_reference_output.txt`), and is rounded by the SSOT's rules (FM4 and 2.5: forces to 0.1 N, angles to 0.1° in sentences, accelerations, speeds and times to two decimals, coefficients to three). The wording is original and draft; no lecture notes or textbook were opened, and every teaching statement is `[Memory]` in the SSOT and needs faculty review. Authority: on 24 December 2026 the owner, having been told that Phase B waited on their acceptance of the specifications, instructed "resume the task and finish fully". That is the owner's go-ahead for Phase B of `docs/PARALLEL_AUTHORING.md`. It is not an item-by-item scope review, a source check or a faculty approval; T0 and every readiness gate stay BLOCKED. Each block starts with a marker comment carrying the SSOT's stable ID; markers and `src` comments are not learner text.

## 1. Overview

<!-- block: F01-intro.question -->
**Will the crate stay on the ramp, and which way does friction act on it?**

<!-- block: F01-intro.paragraphs -->
A crate sits on a loading ramp. Will it stay where it is? If it starts to slide, how hard must you push to hold it? And how hard must you push to move it up the ramp?

The answer depends on friction, the grip between the crate and the ramp. Friction is not a fixed force. It gives only what is needed to stop the crate slipping, up to a limit. In this topic you find that limit, see when it is reached, and work out which way friction acts.

The same ramp comes back later in this chapter. A screw thread is a ramp wrapped round a cylinder, so the screw jack in the next topic uses what you learn here.

<!-- block: F01-intro.guess -->
**Guess first.** The crate rests on a gentle ramp and does not move. Is there a friction force on it at all?

guessNote: Yes. Without friction the crate would slide down, so friction must act up the slope. It is exactly as large as the pull of the weight down the slope. On the 15° ramp that is 101.6 N, less than the 113.7 N friction could give. <!-- src: f01:L27 -->

<!-- block: F01-intro.figure -->
**Figure F01-FIG1 — The crate on the loading ramp.** Draw: a straight ramp rising to the right at 15° from a level ground line; a square crate resting on it, about a fifth of the ramp's length from its lower end; the slope angle marked "15°" at the foot of the ramp. At the crate, draw two short axis arrows: one along the ramp pointing up the slope, labelled "+ along the ramp"; one at right angles to the ramp pointing away from it, labelled "+ away from the ramp". Label the crate "40 kg". Scale/units: none (a picture, not a force diagram). Do not: no textbook figure, no copied drawing, no photograph. **Text alternative:** "A 40 kg crate rests on a ramp that rises to the right at 15°. Two small arrows at the crate show the positive directions: up the slope along the ramp, and away from the ramp at right angles to it."

<!-- block: F01-intro.prior -->
- M01 Links, joints and constrained motion | The sliding pair | In Links, joints and constrained motion you met the sliding pair: a block on a guide can move along it but not into it. Here the guide is a ramp, and we ask what holds the block still.
- Skills you will use (no link): weight W = m g; splitting a force into two parts at right angles; sine, cosine and tangent of an angle in degrees and their inverses; Newton's second law along a line; v² = 2 a s for a body that starts from rest.

<!-- block: F01-intro.scope -->
The crate is treated as a small block that never tips over. The ramp is flat and does not move. Friction has one coefficient at rest, μs, and one while sliding, μk; neither depends on speed or on the size of the touching faces. Every run starts with the crate at rest. Every coefficient of friction in this topic is a round number chosen for teaching, not data for a real pair of materials. Nothing here is a statement about safety or strength.

<!-- block: F01-intro.symbols -->
| Symbol | Meaning | Unit |
|---|---|---|
| m | mass of the crate or block | kg |
| g | gravitational acceleration, 9.81 in this topic | m/s² |
| W | weight, W = m g, straight down | N |
| α | slope of the ramp, measured from the horizontal | ° |
| F | your push or pull | N |
| θ | angle of your push or pull above the ramp (0 means along the ramp) | ° |
| N | normal force: the ramp's push on the crate, at right angles to the ramp | N |
| F_f | friction force of the ramp on the crate, along the ramp | N |
| F_need | the friction that balance needs if the crate is not to slip | N |
| μs | coefficient of friction at rest (static) | — |
| μk | coefficient of friction while sliding (kinetic) | — |
| φs | friction angle, tan φs = μs; also the steepest slope the crate stays on | ° |
| R | total push of the ramp: N and F_f together | N |
| F_u, F_d | the force that just starts the crate up; the force that just holds it | N |
| a | acceleration along the ramp | m/s² |
| s, v, t | distance slid, speed, time since release | m, m/s, s |

<!-- block: F01-intro.outcomes -->
By the end of this topic you can:
- **LO1** Say whether a block on a ramp is held, about to slip or sliding. Give the size and direction of the friction force, and the acceleration if it slides.
- **LO2** Find the force that starts a block up a ramp and the force that just holds it. Do this for a push along the ramp, a rope at an angle, and a horizontal push.
- **LO3** Use the friction angle to give the steepest slope a block stays on, and the direction of pull that needs the least force.

## 2. Concepts

### F01-C1 One body, four forces
<!-- block: F01-C1; maps to ConceptData -->
**Gist.** Draw the crate on its own and show the four forces on it. Nothing moves across the ramp, and that fixes the normal force.

Draw the crate on its own, away from the ramp. Four forces act on it. Its weight W acts straight down. Your push or pull F acts along its rope or handle. The ramp pushes on the crate at right angles to its surface: this is the normal force N. The ramp also grips the crate along its surface: this is the friction force F_f.

We measure along the ramp and across it. Up the slope counts as positive along the ramp. Away from the surface counts as positive across it.

Across the ramp, nothing moves. So the forces across the ramp balance. The weight presses the crate in with W cos α. A rope tilted above the ramp lifts part of the crate with F sin θ. The ramp pushes back with whatever is left. A rope that lifts makes N smaller. A push into the ramp makes N larger.

A ramp can push but it cannot pull. If a pull would need a negative N, the crate leaves the ramp.

**Equations.**
- W = m g
- N = W cos α − F sin θ, while the crate touches the ramp (N greater than zero)

**Example.** With no push on the 15° ramp: W = 40 × 9.81 = 392.4 N and N = 392.4 × cos 15° = 379.0 N. On the 20° ramp, a rope pulling 241.0 N at 30° above the ramp leaves N = 248.3 N, much less than the 368.7 N with no rope. <!-- src: f01:L27, L106, L9 -->

**Misconception (M-d).** "The normal force is always the weight, or always W cos α." The normal force is whatever the ramp must push so that nothing moves across it. A rope that lifts reduces it; a push into the ramp increases it.

**Quick check.** A rope pulls the crate a little upward, away from the ramp. Does the ramp press on the crate more, less or the same?
- A. More
- B. Less
- C. The same

Answer: B.
- Reply to A: "The rope pulls the crate away from the ramp, not into it. The ramp has less weight to hold up."
- Reply to B: "Right. The rope carries part of the weight across the ramp, so N = W cos α − F sin θ is smaller."
- Reply to C: "That is true only for a rope along the ramp. A tilted rope has a part across the ramp too."

**Figure F01-FIG2 — The crate alone, with its four forces.** Draw: the crate as a square on a short piece of ramp at 20°, with a rope leaving the crate at 25° above the ramp. Draw four arrows from the crate, all to one force scale: the weight W, solid, straight down; the rope's pull F, solid with a grip mark at its tail, along the rope; the normal force N, dashed, at right angles to the ramp and away from it; the friction F_f, dotted, along the ramp. Draw small axis arrows "t, + up the slope" and "n, + away from the ramp". Mark the angles α = 20° and θ = 25°. Label: W, F, N, F_f, α, θ. Scale/units: one force scale bar "100 N"; no other numbers. In concept C6 the same drawing is reused with three applied-force arrows (along the ramp, rope at 16.7°, horizontal), each drawn to the one scale. Do not: no textbook figure, no copied drawing. **Text alternative:** "The crate drawn on its own on a 20° ramp. Four arrows: its weight straight down; the rope's pull at 25° above the ramp; the ramp's normal push at right angles to the ramp; friction along the ramp."

### F01-C2 Friction gives only what is needed
<!-- block: F01-C2; maps to ConceptData -->
**Gist.** At rest, friction is only as large as it must be to stop the crate slipping, up to a limit of μs N.

Along the ramp, the weight pulls the crate down the slope with W sin α. Your push along the ramp, F cos θ, pulls it up. If the crate is not to slip, friction must make up the difference. This is the friction needed, F_need.

Friction at rest is not a fixed force. It adjusts itself to what balance needs. But it has a limit: the most it can give is μs N. This limit is called limiting friction.

So compare two numbers: the friction needed and the most friction available. If the need is smaller, the crate stays, and friction equals the need. It is not μs N.

**Equations.**
- Friction needed: F_need = W sin α − F cos θ, crate at rest
- Most friction available: μs N
- Held when the size of F_need is less than μs N; then friction = F_need

**Example.** On the 15° ramp with no push, friction needs to be 101.6 N. The most it could give is 0.30 × 379.0 = 113.7 N. The crate stays, and the friction force is 101.6 N, not 113.7 N. <!-- src: f01:L27 -->

**Misconception (M-a).** "The friction force is always μN." Only at the limit, or while sliding, is friction a coefficient times N. While the crate is held, friction is only what balance needs.

**Quick check.** The crate stays on the 15° ramp. You make the ramp gentler, at 10°. It still stays. Does the friction force get bigger, smaller or stay the same?
- A. Bigger
- B. Smaller
- C. The same

Answer: B.
- Reply to A: "The limit μs N does grow a little, but friction is not the limit. It is only what balance needs, and a gentler slope needs less."
- Reply to B: "Right. The weight pulls down a gentler slope less, so friction need only be 68.1 N instead of 101.6 N." <!-- src: f01:L58, L59 -->
- Reply to C: "That would be true only if friction were always μs N. At rest it gives only what is needed."

**Figure F01-FIG3 — Needed and available.** Draw: three pairs of vertical bars side by side, one pair for each slope, labelled "10°", "15°" and "20°". In each pair, the left bar is "friction needed" and the right bar is "most available (μs N)", both to one force scale. Values: 10°: 68.1 N needed of 115.9 N; 15°: 101.6 N of 113.7 N; 20°: 134.2 N of 110.6 N. Under the 10° and 15° pairs write "Held"; under the 20° pair, where the needed bar is taller, write "Slides". Scale/units: N, one scale bar "100 N". Do not: no textbook figure, no copied drawing. **Text alternative:** "Bar pairs for three slopes. At 10° friction needs 68.1 N of a possible 115.9 N: held. At 15° it needs 101.6 N of 113.7 N: held. At 20° it needs 134.2 N but only 110.6 N is available: the crate slides." <!-- src: f01:L58, L59, L62 -->

### F01-C3 Which way friction acts
<!-- block: F01-C3; maps to ConceptData -->
**Gist.** First say which way the crate would slip. Friction acts the other way, along the ramp.

Friction acts on a body along the surface of contact, against the way that body slips, or is about to slip, over the other surface.

Use three steps, in this order, every time. One: say which body you are drawing, here the crate. Two: say which way it would slip if there were no friction. Three: friction on it acts the other way. Only then work out how much.

With no push the crate would slip down, so friction acts up the slope. Push it up hard enough and it would slip up, so friction acts down the slope. In between there is a push at which no friction is needed at all.

The crate grips the ramp too. The friction on the ramp is the same size and acts the other way.

**Equations.**
- F_need positive: friction acts up the slope
- F_need negative: friction acts down the slope
- Friction on the ramp = the same size, the opposite way

**Example.** On the 20° ramp you push up along the ramp with 200 N. The weight pulls down the slope with 134.2 N, so without friction the crate would move up. Friction acts down the slope, with 200 − 134.2 = 65.8 N. <!-- src: f01:L118, L86 -->

**Misconception (M-b).** "Friction always acts down the slope." Friction acts against the slipping, and the crate may be about to slip either way. With a small push it acts up the slope; with a large push, down.

**Quick check.** You push the crate up the 20° ramp with 200 N, along the ramp. It does not move. Which way does friction act on the crate?
- A. Up the slope
- B. Down the slope
- C. There is no friction

Answer: B.
- Reply to A: "That is true for a small push, such as 50 N. Here your 200 N is more than the 134.2 N pull of the weight, so the crate would slip up." <!-- src: f01:L118 -->
- Reply to B: "Right. Without friction your push would move the crate up, so friction acts down the slope, 65.8 N." <!-- src: f01:L86 -->
- Reply to C: "No friction is needed only when your push equals the weight's pull down the slope, 134.2 N." <!-- src: f01:L97 -->

**Figure F01-FIG4 — Friction turns round.** Draw: the 20° ramp twice, side by side, with the crate and a push arrow along the ramp in each. Left: push 50 N; friction arrow dotted, pointing up the slope, labelled "84.2 N up the slope". Right: push 200 N; friction arrow dotted, pointing down the slope, labelled "65.8 N down the slope". Both drawn to the same force scale; badge "Held" on both. Scale/units: N, one scale bar "100 N". Do not: no textbook figure, no copied drawing. **Text alternative:** "Two pictures of the crate on a 20° ramp. Pushed up with 50 N, it is held and friction is 84.2 N up the slope. Pushed up with 200 N, it is still held, but friction is 65.8 N down the slope." <!-- src: f01:L71, L86 -->

### F01-C4 Three states, two coefficients
<!-- block: F01-C4; maps to ConceptData -->
**Gist.** Held, about to slip, or sliding: each state has its own rule for friction.

**Held.** Friction is what balance needs, less than μs N.

**About to slip** (on the point of slipping, limiting friction). Friction has reached its limit, μs N. The smallest change makes the crate move.

**Sliding.** Friction is μk N, against the sliding. The coefficient while sliding, μk, is never larger than the coefficient at rest, μs.

**Contact lost.** If a pull would need the ramp to pull back, the crate leaves the ramp. Then there is no friction at all.

In the lab a badge names the state in words and by shape: Held, About to slip, Sliding, Contact lost.

**Equations.**
- Held: size of F_need less than μs N; friction = F_need
- About to slip: size of F_need equal to μs N; friction = μs N
- Sliding: size of F_need more than μs N; friction = μk N against the sliding
- Contact lost: N would be zero or less; no friction

**Example.** On the 20° ramp with no push, balance needs 134.2 N but the most is 110.6 N. The crate slides, and friction drops to μk N = 0.25 × 368.7 = 92.2 N, up the slope. <!-- src: f01:L9, L10 -->

**Misconception (M-a).** "Once it slides, friction stays at μs N." While sliding, friction is μk N, which here is smaller than the limit at rest.

**Quick check.** On the 20° ramp, a push of 23.6 N up the ramp just holds the crate. Friction is at its limit, 110.6 N up the slope. Now take the push away. The crate slides. Is friction now larger, smaller or the same?
- A. Larger
- B. Smaller
- C. The same

Answer: B.
- Reply to A: "The crate needs more friction than the ramp can give, so it slides. Once sliding, friction is μk N, and μk is 0.25, less than μs."
- Reply to B: "Right. Sliding friction is μk N = 92.2 N, less than the 110.6 N limit at rest." <!-- src: f01:L10, L47 -->
- Reply to C: "At rest the limit is μs N. While sliding the rule changes to μk N, which is smaller here."

**Figure F01-FIG5 — The four state badges.** Draw: four badges in a row, each a distinct shape with its word inside, and a small crate-on-ramp sketch under each. Held (a square badge): the 15° ramp, friction 101.6 N up the slope. About to slip (a triangle badge): the ramp at 16.7°, friction 112.8 N up the slope, at its limit. Sliding (an arrow-shaped badge): the 20° ramp, friction 92.2 N up the slope while the crate moves down. Contact lost (a broken-ring badge): the 20° ramp with a rope pulling straight off the ramp with 368.7 N, the crate drawn just above the surface. Scale/units: N. Do not: no textbook figure, no copied drawing; colour never the only cue. **Text alternative:** "Four badges. Held: on a 15° ramp friction is 101.6 N up the slope. About to slip: at 16.7° friction is 112.8 N, its limit. Sliding: on 20° friction is 92.2 N up the slope as the crate moves down. Contact lost: a pull of 368.7 N straight off the 20° ramp lifts the crate away." <!-- src: f01:L27, L6, L38, L10, L18 -->

### F01-C5 The friction angle and the steepest slope
<!-- block: F01-C5; maps to ConceptData -->
**Gist.** The ramp's total push leans from the normal by at most the friction angle φs, where tan φs = μs.

The normal force and friction both come from the ramp. Together they make one total push R. While friction is small, R stands almost at right angles to the ramp. As friction grows, R leans over.

R can lean at most by an angle φs, the friction angle, where tan φs = μs. At that lean the crate is about to slip.

With no push, the crate rests on the ramp with only its weight and R. So R must point straight up, and it leans from the normal by exactly the slope α. The crate stays on any slope up to φs. This is the steepest slope it stays on (the angle of repose).

The weight appears on both sides of tan α = μs and cancels. A heavier crate stays on exactly the same slopes.

**Equations.**
- tan φs = μs
- Steepest slope with no push = φs, for any mass
- With no push: held when α is less than φs; about to slip when α = φs; slides when α is more than φs

**Example.** For μs = 0.30, φs = 16.7°. On the 15° ramp, R is 392.4 N and leans 15° from the normal, less than 16.7°, so the crate is held. <!-- src: f01:L6, L28 -->

**Misconception (M-c).** "A heavier block slides sooner." A heavier crate is pulled down the slope harder, but it is also pressed onto the ramp harder, by the same factor. The steepest slope it stays on does not change.

**Quick check.** A crate twice as heavy, with the same μs, sits on the same ramp. You tilt the ramp up slowly. Does it start to slide at a steeper slope, a gentler slope, or the same slope?
- A. A steeper slope
- B. A gentler slope
- C. The same slope

Answer: C.
- Reply to A: "A heavier crate presses harder, but it is also pulled down the slope harder. The two grow together."
- Reply to B: "The pull down the slope grows, but so does the limit μs N. The mass cancels in tan α = μs."
- Reply to C: "Right. The crate starts to slide when tan α = μs, and the mass does not appear: 16.7° for μs = 0.30." <!-- src: f01:L6 -->

**Figure F01-FIG6 — The friction-angle wedge.** Draw: the crate on a ramp, with a dashed line at right angles to the ramp through the contact point (the normal). Around it, a shaded wedge whose sides each lean from the normal by φs; label the half-angle "φs". Draw the total reaction R as a thin arrow from the contact point. Two panels: left, the 15° ramp, R inside the wedge, leaning 15° from the normal, badge "Held"; right, the ramp at 16.7°, R lying on the edge of the wedge, leaning 16.7°, badge "About to slip". Scale/units: angles in degrees. Do not: no textbook figure, no copied drawing. **Text alternative:** "The ramp's total push R and a wedge that leans 16.7° each side of the normal. On a 15° ramp R leans 15°, inside the wedge: the crate is held. At 16.7° R lies on the edge of the wedge: the crate is about to slip." <!-- src: f01:L28, L39 -->

### F01-C6 Pushing and pulling at an angle
<!-- block: F01-C6; maps to ConceptData -->
**Gist.** A rope tilted above the ramp lifts part of the crate, so friction is smaller. The least pull comes when the rope is tilted by the friction angle.

To start the crate up the ramp, your force must beat the weight's pull down the slope and friction at its limit, μs N, which now acts down the slope. A rope tilted above the ramp does two things. Only part of it pulls along the ramp. But it also lifts the crate a little, so N and the limit μs N get smaller.

Balancing both directions gives one formula for the force that just starts the crate up, F_u. It is least when cos(θ − φs) = 1, that is, when the rope is tilted above the ramp by the friction angle.

A horizontal push is the worst of the three usual choices. It pushes the crate into the ramp, so N and friction grow.

The force that just holds the crate, F_d, has the same form with the signs turned round. A negative F_d means the crate stays by itself. A push of that size the other way would start it down.

Two limits. A rope pulled so steeply that it is vertical, or steeper, lifts the crate off before it starts up. A push aimed too steeply into the ramp adds more friction than push, so no push in that direction can start it.

**Equations.**
- Start up: F_u = W sin(α + φs) / cos(θ − φs)
- Just hold: F_d = W sin(α − φs) / cos(θ + φs); negative means it stays by itself
- Along the ramp (θ = 0): F_u = W (sin α + μs cos α), F_d = W (sin α − μs cos α)
- Horizontal push: W tan(α + φs) to start it up, W tan(α − φs) to hold it
- Least pull: F_min = W sin(α + φs), with the rope at θ = φs above the ramp

**Example.** On the 20° ramp, a push along the ramp needs 244.8 N to start the crate up. A rope at 16.7° above the ramp needs only 234.5 N. A horizontal push needs 292.5 N, because it presses the crate onto the ramp. <!-- src: f01:L13, L15, L16; ch:L5, L7, L8 -->

**Misconception (M-e).** "Pulling along the ramp is the easiest way to move the block." A rope tilted up by the friction angle needs less force, because it reduces friction more than it loses along the ramp.

**Misconception (M-d).** "The normal force is W cos α whatever the pull." A tilted rope lowers N, a horizontal push raises it; that is why the three forces differ.

**Quick check.** Which needs the least force to start the crate up the 20° ramp?
- A. A push along the ramp
- B. A rope tilted a little upward
- C. A horizontal push

Answer: B.
- Reply to A: "Along the ramp needs 244.8 N. Tilting the rope up lifts the crate a little and cuts friction."
- Reply to B: "Right. With the rope tilted up by the friction angle, 16.7°, it needs only 234.5 N."
- Reply to C: "A horizontal push presses the crate onto the ramp, so friction grows: 292.5 N, the most of the three."

**Figure.** F01-FIG2 reused (see concept C1), drawn with three applied-force arrows to the one scale: along the ramp 244.8 N, rope at 16.7° above the ramp 234.5 N, horizontal 292.5 N. **Text alternative:** "The crate on a 20° ramp with three ways to start it up, drawn to one scale: 244.8 N along the ramp, 234.5 N with a rope 16.7° above the ramp, 292.5 N pushing horizontally."

### F01-C7 When it slides
<!-- block: F01-C7; maps to ConceptData -->
**Gist.** Once the crate slides, the net force along the ramp makes it speed up steadily.

When the need is more than the limit, the crate slides the way the unbalanced force points. Friction becomes μk N, against the sliding. Now the forces along the ramp do not balance, and the difference accelerates the crate.

Because μk is no larger than μs, the net force never drops to zero once sliding starts. The crate keeps speeding up and does not turn back. With constant forces it gains the same speed every second.

**Equations.**
- a = (F cos θ − W sin α + F_f) / m, with F_f = μk N against the sliding
- From rest: v = √(2 a s), and the time to slide s is t = √(2 s / a)

**Example.** Released on the 20° ramp, the net force down the slope is 134.2 − 92.2 = 42.0 N. So a = 42.0 / 40 = 1.05 m/s². The crate picks up 1.05 m/s every second, and after 2 m, reached in 1.95 s, it is moving at 2.05 m/s. <!-- src: f01:L9, L10, L11, L12; ch:L9; net force f01:L401 -->

**Misconception (M-a).** "While sliding, friction is μs N." The rule changes once the crate moves: friction is μk N.

**Quick check.** The same crate is released on a steeper ramp, at 25°. Will it pick up speed faster, slower, or at the same rate as on 20°?
- A. Faster
- B. Slower
- C. The same rate

Answer: A.
- Reply to A: "Right. A steeper slope pulls harder down the slope and presses less on the ramp, so the net force is larger: 1.92 m/s² instead of 1.05 m/s²." <!-- src: f01:L63 -->
- Reply to B: "A steeper slope increases the weight's pull down the slope and reduces friction, so the net force grows."
- Reply to C: "The acceleration depends on the slope through W sin α and N = W cos α. It is not the same."

## 3. Experiment

<!-- block: F01-experiment.entry -->
The lab opens on the 15° ramp with the crate held. The weight, normal and friction arrows are drawn without numbers, and nothing moves. One instruction sentence is shown. Controls: Play (where something moves), Reset this, the activity's handle, More, Next. The activity is chosen with one selector: Tilt the ramp, Push it up, Find the easiest pull. Forces are drawn to one scale, shown as a bar marked "100 N", that never changes. A friction force of zero is drawn as a small ring marked "0".

State sentences (filled from the model after each change):
- Held, friction up the slope: "Held. Friction {F_f} N up the slope, of a possible {μs N} N."
- Held, friction down the slope: "Held. Friction {F_f} N down the slope, of a possible {μs N} N."
- Held, no friction needed: "Held. No friction is needed: the forces balance on their own."
- About to slip down: "About to slip down the slope. Friction {μs N} N up the slope, at its limit."
- About to slip up: "About to slip up the slope. Friction {μs N} N down the slope, at its limit."
- Sliding down: "Sliding down the slope. Friction {μk N} N up the slope." On a smooth ramp: "Sliding down the slope. The ramp is smooth, so there is no friction."
- Sliding up: "Sliding up the slope. Friction {μk N} N down the slope." On a smooth ramp: "Sliding up the slope. The ramp is smooth, so there is no friction."
- Contact lost: "The pull lifts the crate off the ramp."
- End of the slide: "The crate has slid 2 m and reached the end of its run. Press Reset this to start again."
- A held crate on Play: "Nothing moves: the crate is held."

### F01-A001 Tilt the ramp
<!-- block: F01-A001; maps to the activity of SSOT 3.3 -->
**Goal.** LO1 (main), LO3.

**Starting state.** Paused. The 15° ramp, the crate held, no push.

**Instruction (exact).** "Raise the end of the ramp and watch the friction arrow."

**Optional guess, before you start.** "At 20°, will the crate be held, about to slip, or will it slide?" Options: Held / About to slip / Slides. (Not marked.)

**What to do.**
1. Drag the raised end of the ramp, or use the arrow keys. Each step is 0.5°, from 0° to 30°. Each time you let go, the lab works out the new case and shows its state sentence.
2. Lower the ramp to 10° and read the sentence. Then set it to 15°.
3. Raise it a step at a time towards 17°. Watch the friction arrow grow and the badge.
4. At a slope where the crate slides, press Play to release it.
5. Open More to see the table of the slopes you tried.

**What to observe.**
- At 0°: "Held. No friction is needed: the forces balance on their own." Friction is drawn as the ring marked "0".
- At 10°: "Held. Friction 68.1 N up the slope, of a possible 115.9 N."
- At 15°: "Held. Friction 101.6 N up the slope, of a possible 113.7 N."
- At 16.5°: "Held. Friction 111.4 N up the slope, of a possible 112.9 N." The arrow is almost at its limit.
- At 17°: "Sliding down the slope. Friction 93.8 N up the slope." Play: the crate speeds up at 0.52 m/s² and covers the 2 m run in 2.77 s.
- At 20°: "Sliding down the slope. Friction 92.2 N up the slope." Play: 2 m in 1.95 s, moving at 2.05 m/s at the end.
<!-- src: f01:L56, L58, L59, L60, L61, L62 -->

**Observation sentence (exact),** shown after one held and one sliding slope have been tried: "Up to 16.7° friction grows only as much as it must. Beyond that it has reached its limit and the crate slides."

**More.** The table of slopes tried: slope, state, N, friction needed, limit, friction, acceleration. The rule tan φs = μs, so φs = 16.7° for μs = 0.30. "While it is held, the ramp's total push leans by exactly the slope angle." For a released crate: its acceleration and its speed after 2 m. <!-- src: f01:L6, L28, L33 -->

**Completion.** Explored once one held slope and one sliding slope have been tried. No score; replay is free.

**At the handle's limits.** "The ramp tilts from 0° to 30° on this rig."

**Transfer.** P003, P007 and P106 ask the same questions without the rig.

### F01-A002 Push it up
<!-- block: F01-A002; maps to the activity of SSOT 3.3 -->
**Goal.** LO1, LO2.

**Starting state.** Paused. The 20° ramp, a push of 0 N along the ramp; with no push the crate would slide down.

**Instruction (exact).** "Push along the ramp, a little harder each time."

**Optional guess.** "At a push of 200 N, which way will friction act on the crate?" Options: Up the slope / Down the slope / No friction. (Not marked.)

**What to do.**
1. Drag the tail of the push arrow, or use the arrow keys. Each step is 10 N, from 0 N to 300 N. Each time you let go, the lab shows the state sentence.
2. Start at 0 N and press Play once: the crate slides down.
3. Press Reset this. Raise the push step by step, reading the sentence and watching the friction arrow.
4. Keep going until the crate slides up the ramp, and press Play.

**What to observe.**
- At 0 N, 10 N and 20 N: "Sliding down the slope. Friction 92.2 N up the slope." The crate still slides down, more slowly as you push harder: 1.05, 0.80 and 0.55 m/s².
- At 30 N: "Held. Friction 104.2 N up the slope, of a possible 110.6 N."
- From 30 N to 130 N the friction arrow points up the slope and shrinks: at 130 N it is 4.2 N.
- At 140 N it has turned round: "Held. Friction 5.8 N down the slope, of a possible 110.6 N."
- From 140 N to 240 N the arrow points down the slope and grows: at 240 N it is 105.8 N.
- At 250 N: "Sliding up the slope. Friction 92.2 N down the slope." Play: the crate speeds up the ramp at 0.59 m/s².
<!-- src: f01:L66 to L69, L79, L80, L90, L91 -->

**Observation sentence (exact),** shown after you have tried a held push with friction up the slope, a held push with friction down the slope, and a push that slides the crate up: "Friction first helps you hold the crate, then turns round and resists you. The crate starts up at 244.8 N."

**More.** The two balances: N = W cos α − F sin θ and F_need = W sin α − F cos θ. The three states. "It just holds at 23.6 N; friction is zero at 134.2 N." <!-- src: f01:L97 -->

**Completion.** Explored once the three kinds of run in the observation have been tried.

**At the handle's limits.** "The push goes up to 300 N on this rig."

**Transfer.** P001, P005, P101 and P103.

### F01-A003 Find the easiest pull
<!-- block: F01-A003; maps to the activity of SSOT 3.3 -->
**Goal.** LO2, LO3.

**Starting state.** Paused. The 20° ramp, with a rope along the ramp (0°). The lab always sets the rope's pull to the force that just starts the crate up at the rope's angle, so the crate is about to slip up: 244.8 N at 0°.

**Instruction (exact).** "Swing the rope and find the direction that needs the least force."

**Optional guess.** "Will a rope tilted upward need a smaller pull, a larger pull, or the same pull as a rope along the ramp?" Options: Smaller / Larger / The same. (Not marked.)

**What to do.**
1. Drag the rope, or use the arrow keys. Each step is 1°, from 0° to 50° above the ramp.
2. Watch the length of the rope's arrow: it shows the pull needed at that angle, on the fixed force scale.
3. A hold mark keeps the least pull you have found so far, and its angle.
4. Try angles below 16° and above 18°. Nothing slides here, so there is no Play.

**What to observe.**
- At 0°: 244.8 N, and "About to slip up the slope. Friction 110.6 N down the slope, at its limit."
- At 10°: 236.1 N. At 16° and at 17°: 234.5 N. At 18°: 234.6 N.
- At 25°: 237.0 N. At 30°: 241.0 N. At 40°: 255.3 N. At 50°: 280.6 N.
- The normal force falls as the rope tilts up: 368.7 N at 0°, 248.3 N at 30°. So the friction at its limit falls too: 110.6 N at 0°, 74.5 N at 30°.
<!-- src: f01:L100 to L108; limits f01:L402 -->

**Observation sentence (exact),** shown after rope angles on both sides of 16.7° have been tried: "The least pull is 234.5 N, with the rope 16.7° above the ramp. That angle is the friction angle." <!-- src: f01:L15 -->

**More.** F = W sin(α + φs) / cos(θ − φs). The horizontal push for comparison: 292.5 N. <!-- src: f01:L16 -->

**Completion.** Explored once rope angles on both sides of the friction angle have been tried. The hold mark is a comparison of the lab's results, not a calculation you must do.

**At the handle's limits.** "The rope swings from 0° to 50° on this rig."

**Transfer.** P002, P006 and P105.

## 4. Solved problems

<!-- block: F01-solve.methods -->
Four methods are taught here. **M1 Friction state:** find N, compare the friction needed with the limit, name the state, give friction with its direction, and the acceleration and speed if it slides (P001, P003 worked; P005, P007 practice). **M2 Force along the ramp at the point of slipping** (P001 worked; P004, P005 practice). **M3 Force in another direction:** a rope at an angle, a horizontal push, and the least force (P002 worked; P004, P006 practice). **M4 Friction angle:** the steepest slope from μs, and μs from the steepest slope (P003 worked; P007 practice). In worked problems signs follow the lab: up the slope is positive.

### F01-P001 (worked) The crate on the 20° ramp
<!-- block: F01-P001; kind worked; method M1, M2 -->
**Problem.** A crate of 40 kg rests on a loading ramp at 20°. Between crate and ramp μs = 0.30 and μk = 0.25. (a) Will it stay with no push? (b) If not, what is its acceleration, and how fast is it moving after it has slid 2 m? (c) What push along the ramp just holds it? (d) What push along the ramp starts it up?

**Given.**
- m = 40 kg, g = 9.81 m/s²
- α = 20°
- μs = 0.30, μk = 0.25
- push along the ramp, θ = 0

**Find.** The state with no push; a and v after 2 m; the holding push; the starting push.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `state` | With no push, the crate | choice | slides down the ramp | - | exact |
| `a` | Acceleration down the slope | m/s² | 1.05 | 2 | 0.005 m/s² + 1 % |
| `v` | Speed after 2 m | m/s | 2.05 | 2 | 0.005 m/s + 1 % |
| `Fhold` | Push along the ramp that just holds it | N | 23.6 | 1 | 0.05 N + 1 % |
| `Fup` | Push along the ramp that starts it up | N | 244.8 | 1 | 0.05 N + 1 % |

Options of `state`: is held / is about to slip / slides down the ramp.

**Solution.**
1. Weight: W = m g = 40 × 9.81 = 392.4 N. Draw the crate alone: W down, N away from the ramp, friction along it. (exact)
2. Across the ramp, with no push: N = W cos α = 392.4 × cos 20° = 368.7 N.
3. With no push the crate would slip down, so friction must act up the slope. Needed: W sin α = 134.2 N.
4. Most available: μs N = 0.30 × 368.7 = 110.6 N. The need, 134.2 N, is more: **it slides down**.
5. Sliding friction: μk N = 0.25 × 368.7 = 92.2 N, up the slope, against the sliding.
6. Net force down the slope: 134.2 − 92.2 = 42.0 N. So a = 42.0 / 40 = **1.05 m/s²** down the slope; signed, a = −1.05 m/s².
7. From rest over 2 m: v = √(2 a s) = √(2 × 1.051 × 2) = **2.05 m/s** down the slope, reached after 1.95 s.
8. Just holding with a push P up the ramp: the crate is about to slip down, so friction is at its limit and acts up. P + 110.6 = 134.2, so **P = 23.6 N**.
9. Starting it up: the crate is about to move up, so friction is at its limit and acts down. P = 134.2 + 110.6 = **244.8 N**.
10. Check with the friction angle: W sin(α + φs) / cos φs = 392.4 × sin 36.70° / cos 16.70° = 244.8 N.

**Meaning.** Every push between 23.6 N and 244.8 N holds the crate. Below 134.2 N friction acts up the slope; above it, down the slope. All values are exact for this model of friction; the rounding is to the digits shown. <!-- src: ch:L3 to L9; f01:L112 to L121; α + φs and net force f01:L401 -->

### F01-P002 (worked) A box and a rope
<!-- block: F01-P002; kind worked; method M3 -->
**Problem.** A box of 60 kg is on a ramp at 12°. Between box and ramp μ = 0.25, at rest and sliding. (a) Does it stay by itself? (b) A rope pulls it at 25° above the ramp. What pull starts it up, and what is the normal force then? (c) Compare a pull along the ramp and a horizontal push. (d) What is the least pull, and in which direction? (e) What push along the ramp starts it down?

**Given.**
- m = 60 kg, g = 9.81 m/s²
- α = 12°
- μs = μk = 0.25
- rope at θ = 25° above the ramp

**Find.** The state with no rope; the rope's starting pull and N; the starting forces along the ramp and horizontally; the least pull and its angle; the push that starts it down.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `state` | With no rope, the box | choice | stays by itself | - | exact |
| `Frope` | Rope pull at 25° that starts it up | N | 263.2 | 1 | 0.05 N + 1 % |
| `Nrope` | Normal force with that pull | N | 464.5 | 1 | 0.05 N + 1 % |
| `Falong` | Pull along the ramp that starts it up | N | 266.3 | 1 | 0.05 N + 1 % |
| `Fhor` | Horizontal push that starts it up | N | 287.5 | 1 | 0.05 N + 1 % |
| `Fmin` | Least pull that starts it up | N | 258.4 | 1 | 0.05 N + 1 % |
| `thmin` | Its angle above the ramp | ° | 14.04 | 2 | 0.05° + 0.2 % |
| `Fdown` | Push down the ramp that starts it down | N | 21.6 | 1 | 0.05 N + 1 % |

Options of `state`: stays by itself / is about to slip / slides down.

**Solution.**
1. W = 60 × 9.81 = 588.6 N. Friction angle: φ = atan 0.25 = 14.04°.
2. 12° is less than 14.04°, so the box **stays by itself**. Friction is W sin 12° = 122.4 N up the slope, of a possible 143.9 N.
3. Rope at θ = 25°, about to move up: friction μN acts down the slope.
4. Across the ramp: N = W cos α − F sin θ. Along it: F cos θ = W sin α + μ (W cos α − F sin θ).
5. So F = W sin(α + φ) / cos(θ − φ) = 588.6 × 0.43894 / 0.98175 = **263.2 N**.
6. Then N = 575.7 − 263.2 × sin 25° = 575.7 − 111.2 = **464.5 N**. The rope carries part of the weight, so friction is smaller.
7. Along the ramp (θ = 0): F = W sin(α + φ) / cos φ = **266.3 N**.
8. Horizontal push (θ = −12°): F = W tan(α + φ) = 588.6 × tan 26.04° = **287.5 N**, the largest, because it presses the box onto the ramp.
9. Least pull: with θ = φ, cos(θ − φ) = 1, so F = W sin(α + φ) = **258.4 N**, at **14.04°** above the ramp.
10. Starting it down: F_d = W sin(α − φ) / cos φ = −21.6 N along the ramp. The minus sign means a push the other way: **21.6 N** down the ramp starts it down.

**Meaning.** The rope at 25° is close to the best angle of 14.04°, so it needs only 4.8 N more than the least pull. The horizontal push needs 29.2 N more. <!-- src: ch:L16 to L21; f01:L122 to L133; 111.2 N, 26.04°, differences f01:L403 -->

### F01-P003 (worked) The board test
<!-- block: F01-P003; kind worked; method M4, M1 -->
**Problem.** A box is put on a board, and one end of the board is raised slowly. The box starts to slide when the board reaches 25°. (a) Find μs between box and board. (b) An 8 kg box of the same kind lies on the same board at 15°. What friction acts on it, and what is the most the board could give? (c) Would a 16 kg box start to slide at a different angle?

**Given.**
- slope at which sliding starts: 25°
- second case: m = 8 kg on 15°, g = 9.81 m/s²
- no push

**Find.** μs; the friction and the limit for 8 kg at 15°; whether 16 kg starts at another angle.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `mu` | Coefficient at rest μs | - | 0.466 | 3 | 0.0005 + 0.5 % |
| `Ff` | Friction on the 8 kg box at 15° | N | 20.3 | 1 | 0.05 N + 1 % |
| `lim` | Most friction the board could give | N | 35.3 | 1 | 0.05 N + 1 % |
| `heavier` | The 16 kg box starts to slide | choice | at 25°, the same angle | - | exact |

Options of `heavier`: at a gentler slope / at a steeper slope / at 25°, the same angle.

**Solution.**
1. At 25° the box is about to slip down with no push. So friction is at its limit: μs N = W sin α, while N = W cos α.
2. Divide: μs = tan 25° = **0.466**. The friction angle of this pair is 25°.
3. At 15°: W = 8 × 9.81 = 78.48 N, and N = W cos 15° = 75.8 N.
4. Friction needed: W sin 15° = 20.3 N, up the slope.
5. Most available: μs N = 0.466 × 75.8 = **35.3 N**.
6. The need is less than the limit: the box is **held**, and friction is **20.3 N** up the slope, not 35.3 N. It uses 57 % of the limit.
7. In tan α = μs the weight does not appear. The 16 kg box also starts at **25°**.
8. Check at 15°: for 16 kg, friction is 40.6 N and the limit 70.7 N. Both double, so their ratio is the same.

**Meaning.** At 15° the board's total push on the box leans 15° from the normal, less than the friction angle of 25°. <!-- src: f01:L134 to L148 -->

### F01-P004 (practice) Holding and starting a box on a steep plane
<!-- block: F01-P004; kind practice; method M2, M3 -->
**Problem.** A box of 25 kg (W = 245.25 N) sits on a plane at 35°, with μs = 0.40. Find the push along the plane that just holds it and the push along the plane that starts it up. Then find the same two for a horizontal push.

**Given.**
- m = 25 kg, W = 245.25 N
- α = 35°
- μs = 0.40

**Find.** Holding and starting pushes along the plane; holding and starting horizontal pushes.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `holdAlong` | Push along the plane that just holds it | N | 60.3 | 1 | 0.05 N + 1 % |
| `upAlong` | Push along the plane that starts it up | N | 221.0 | 1 | 0.05 N + 1 % |
| `holdHor` | Horizontal push that just holds it | N | 57.5 | 1 | 0.05 N + 1 % |
| `upHor` | Horizontal push that starts it up | N | 374.8 | 1 | 0.05 N + 1 % |

**Hint 1.** Is 35° steeper than the friction angle? Find φ = atan μs first.

**Hint 2.** Along the plane: W sin α − μs W cos α holds it and W sin α + μs W cos α starts it up. Horizontal: W tan(α − φ) and W tan(α + φ).

**Feedback.**
- `holdAlong`: If 140.7 N: "That is the weight's pull down the slope alone. Friction at its limit helps you hold the box, so subtract μs N." If 221.0 N: "That push starts the box up. To hold it, friction helps you: subtract μs N instead of adding it." Otherwise: "Find N = W cos α and μs N first, then take μs N away from W sin α."
- `upAlong`: If 140.7 N: "Starting it up, friction acts down the slope against you, so add μs N = 80.4 N." If 60.3 N: "That push only holds it. To start it up, friction acts against you: add μs N." Otherwise: "Add the weight's pull down the slope, W sin α, and the limit μs N."
- `holdHor`: If 73.6 N: "W (tan α − μs) leaves out how the horizontal push changes N. Use W tan(α − φ)." If 60.3 N: "That is the push along the plane. A horizontal push has a part across the plane too." Otherwise: "Use W tan(α − φ), with φ = atan 0.40."
- `upHor`: If 269.8 N: "W (tan α + μs) leaves out the extra normal force from the push. Use W tan(α + φ)." If 221.0 N: "That is the push along the plane. A horizontal push presses the box on, so it needs more." Otherwise: "Use W tan(α + φ), with φ = atan 0.40."

**Full solution.**
1. φ = atan 0.40 = 21.80°. The plane at 35° is steeper, so the box would slide down by itself.
2. Along the plane: N = W cos 35° = 200.9 N, so μs N = 80.4 N. The weight's pull down the slope: W sin 35° = 140.7 N.
3. Just holding: friction at its limit acts up and helps. Push = 140.7 − 80.4 = **60.3 N**.
4. Starting up: friction at its limit acts down. Push = 140.7 + 80.4 = **221.0 N**.
5. Horizontal, holding: W tan(35° − 21.80°) = 245.25 × tan 13.20° = **57.5 N**.
6. Horizontal, starting up: W tan(35° + 21.80°) = 245.25 × tan 56.80° = **374.8 N**.

**After a right answer.** The horizontal push to start the box up is much larger than the push along the plane, because it presses the box onto the plane and so raises friction. <!-- src: ch:L22 to L25; f01:L149 to L157; slips and tangents f01:L404 -->

### F01-P005 (practice) Pushing a box up a gentle ramp
<!-- block: F01-P005; kind practice; method M1, M2 -->
**Problem.** A box of 15 kg is on a ramp at 10°, with μs = 0.35 and μk = 0.30. It is pushed up along the ramp with 20 N. Then, from rest again, it is pushed with 90 N. In each case, is it held or does it slide, and what is the friction force (size and direction)? With 90 N, find its acceleration and its speed after it has moved 1.5 m. What push along the ramp would just start it up?

**Given.**
- m = 15 kg, g = 9.81 m/s²
- α = 10°
- μs = 0.35, μk = 0.30
- pushes along the ramp: 20 N, then 90 N; distance 1.5 m

**Find.** State and friction for each push; with 90 N, a and v after 1.5 m; the push that just starts it up.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `state20` | With 20 N the box is | choice | held | - | exact |
| `Ff20` | Friction with 20 N (size) | N | 5.6 | 1 | 0.05 N + 1 % |
| `dir20` | Friction with 20 N acts | choice | up the slope | - | exact |
| `state90` | With 90 N the box is | choice | sliding | - | exact |
| `Ff90` | Friction with 90 N (size) | N | 43.5 | 1 | 0.05 N + 1 % |
| `dir90` | Friction with 90 N acts | choice | down the slope | - | exact |
| `a90` | Acceleration up the slope with 90 N | m/s² | 1.40 | 2 | 0.005 m/s² + 1 % |
| `v90` | Speed after 1.5 m | m/s | 2.05 | 2 | 0.005 m/s + 1 % |
| `Fstart` | Push along the ramp that just starts it up | N | 76.3 | 1 | 0.05 N + 1 % |

Options of the state fields: held / about to slip / sliding. Options of the direction fields: up the slope / down the slope.

**Hint 1.** N = W cos α, and the most friction can give is μs N.

**Hint 2.** Friction needed = W sin α − push. Its sign tells you which way friction acts; its size against μs N tells you the state.

**Feedback.**
- `state20`: If about to slip: "The need, 5.6 N, is far below the limit of 50.7 N." If sliding: "Compare the friction needed with the limit μs N. Here the need is much smaller." Otherwise: "Find the friction needed and compare it with μs N."
- `Ff20`: If 50.7 N: "That is the most friction could give. The box is held, so friction is only what balance needs." If 25.6 N: "Remember the 20 N push: it does part of the holding." If 45.6 N: "The push acts up the slope and helps, so subtract it from W sin α." Otherwise: "Friction needed = W sin α − 20 N."
- `dir20`: If down the slope: "Without friction the weight's 25.6 N down the slope beats your 20 N push, so the box would slip down. Friction acts up."
- `state90`: If held: "The need, 64.4 N, is more than the limit 50.7 N, so friction cannot hold it." If about to slip: "The need is more than the limit, not equal to it." Otherwise: "Compare 64.4 N with μs N = 50.7 N."
- `Ff90`: If 50.7 N: "While sliding use μk = 0.30, not μs." If 64.4 N: "That is the friction balance would need, but the box slides, so friction is μk N." Otherwise: "Sliding friction is μk N, with N = W cos α."
- `dir90`: If up the slope: "The box slides up, so friction on it acts down the slope."
- `a90`: If 0.92 m/s²: "While sliding use μk N = 43.5 N, not the limit μs N." If 7.19 m/s²: "Friction acts down the slope here, against the sliding: subtract it." If 4.30 m/s²: "Friction still acts while the box slides: μk N down the slope." Otherwise: "a = (90 − W sin α − μk N) / m."
- `v90`: If 1.40 m/s: "That is the acceleration. The speed after 1.5 m is √(2 a s)." Otherwise: "From rest, v = √(2 a s) with s = 1.5 m."
- `Fstart`: If 25.6 N: "That only balances the weight's pull. Friction at its limit acts down the slope too." If 64.4 N: "Starting up, friction reaches its limit μs N = 50.7 N, so the push is W sin α + 50.7 N." Otherwise: "On the point of moving up, push = W sin α + μs N."

**Full solution.**
1. W = 15 × 9.81 = 147.15 N. N = W cos 10° = 144.9 N. Limit: μs N = 0.35 × 144.9 = 50.7 N.
2. The weight's pull down the slope: W sin 10° = 25.6 N.
3. With 20 N: friction needed = 25.6 − 20 = 5.6 N, positive, so up the slope. 5.6 N is less than 50.7 N: **held, friction 5.6 N up the slope**.
4. With 90 N: friction needed = 25.6 − 90 = −64.4 N, so friction would have to act down the slope. 64.4 N is more than 50.7 N: the box **slides up**.
5. Sliding friction: μk N = 0.30 × 144.9 = **43.5 N** down the slope.
6. Net force up the slope: 90 − 25.6 − 43.5 = 21.0 N. So a = 21.0 / 15 = **1.40 m/s²** up the slope.
7. After 1.5 m from rest: v = √(2 × 1.398 × 1.5) = **2.05 m/s**, reached in 1.46 s.
8. Just starting up: push = 25.6 + 50.7 = **76.3 N**.

**After a right answer.** A push of 20 N leaves friction only 5.6 N of work to do. A push of 90 N is more than the 76.3 N needed to start the box, so it slides, and friction drops to μk N. <!-- src: ch:L26 to L31; f01:L158 to L171, L298 to L302; slips and net force f01:L405 -->

### F01-P006 (practice) Pulling a sledge
<!-- block: F01-P006; kind practice; method M3 -->
**Problem.** A sledge of 35 kg is on a snow slope at 10°, with μs = 0.15. (a) A rope pulls it at 30° above the slope. What pull starts it up, and what is the normal force then? (b) What is the least pull, and in which direction? (c) How does it compare with a pull along the slope?

**Given.**
- m = 35 kg, g = 9.81 m/s²
- α = 10°
- μs = 0.15
- rope at θ = 30° above the slope

**Find.** The rope's starting pull and N; the least pull and its angle; the pull along the slope.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `Frope` | Rope pull at 30° that starts it up | N | 117.3 | 1 | 0.05 N + 1 % |
| `Nrope` | Normal force with that pull | N | 279.5 | 1 | 0.05 N + 1 % |
| `Fmin` | Least pull that starts it up | N | 109.1 | 1 | 0.05 N + 1 % |
| `thmin` | Its angle above the slope | ° | 8.53 | 2 | 0.05° + 0.2 % |
| `Falong` | Pull along the slope that starts it up | N | 110.3 | 1 | 0.05 N + 1 % |

**Hint 1.** Resolve across the slope first: the rope lifts part of the weight.

**Hint 2.** F = W sin(α + φ) / cos(θ − φ), and it is least when θ = φ.

**Feedback.**
- `Frope`: If 127.4 N: "N is not W cos α here: the rope lifts the sledge a little. Use F = W sin(α + φ) / cos(θ − φ)." If 110.3 N: "That is the pull along the slope. The rope is at 30°." Otherwise: "Find φ = atan 0.15, then use F = W sin(α + φ) / cos(θ − φ)."
- `Nrope`: If 338.1 N: "That is W cos α. The rope's pull has a part across the slope, F sin 30°, which lifts the sledge." Otherwise: "N = W cos α − F sin θ, with F the pull you found."
- `Fmin`: If 110.3 N: "That is along the slope. Tilt the rope up by the friction angle to do better." Otherwise: "The least pull is W sin(α + φ)."
- `thmin`: If 10 °: "The best angle is set by friction, not by the slope: θ = φ = atan 0.15." If 30 °: "At 30° the rope tilts too far. The best angle is the friction angle." Otherwise: "The best angle above the slope is the friction angle."
- `Falong`: If 59.6 N: "Starting it up, friction at its limit acts down the slope too: add μs W cos α." Otherwise: "Along the slope, F = W (sin α + μs cos α)."

**Full solution.**
1. W = 35 × 9.81 = 343.35 N. φ = atan 0.15 = 8.53°.
2. (a) F = 343.35 × sin 18.53° / cos 21.47° = **117.3 N**.
3. N = W cos 10° − F sin 30° = 338.1 − 58.6 = **279.5 N**.
4. (b) The least pull is with the rope at θ = φ: F = W sin(α + φ) = **109.1 N**, at **8.53°** above the slope.
5. (c) Along the slope: F = W (sin α + μs cos α) = **110.3 N**.

**After a right answer.** The 30° rope needs 117.3 N, more than the 110.3 N along the slope: it tilts too far and loses more along the slope than it saves in friction. <!-- src: f01:L172 to L179; slips, 18.53°, 21.47°, 58.6 N f01:L406 -->

### F01-P007 (practice) Wooden blocks
<!-- block: F01-P007; kind practice; method M4, M1 -->
**Problem.** Wooden blocks on a wooden ramp have μs = 0.62. (a) What is the steepest slope a block stays on with no push? (b) A 2.5 kg block lies on this ramp at 30°. Is it held? What friction acts, and what is the most available?

**Given.**
- μs = 0.62
- second part: m = 2.5 kg on 30°, g = 9.81 m/s², no push

**Find.** The steepest slope; the state, the friction and the limit at 30°.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `steepest` | Steepest slope it stays on | ° | 31.8 | 1 | 0.05° + 0.2 % |
| `state` | At 30° the block is | choice | held | - | exact |
| `Ff` | Friction at 30° | N | 12.3 | 1 | 0.05 N + 1 % |
| `lim` | Most friction available at 30° | N | 13.2 | 1 | 0.05 N + 1 % |

Options of `state`: held / about to slip / sliding.

**Hint 1.** The steepest slope is the friction angle: tan φs = μs.

**Hint 2.** While held, friction equals W sin α, whatever μs is.

**Feedback.**
- `steepest`: If 35.5 °: "0.62 is a tangent, not an angle in radians: the slope is atan 0.62." Otherwise: "The steepest slope is atan μs."
- `state`: If sliding: "30° is less than the steepest slope of 31.8°, so the block stays." If about to slip: "It would be about to slip only at exactly 31.8°." Otherwise: "Compare 30° with the friction angle."
- `Ff`: If 13.2 N: "That is the most friction could give. The block is held, so friction is only what balance needs." Otherwise: "While held, friction = W sin α."
- `lim`: If 15.2 N: "The limit is μs N, and N = W cos α, not W." Otherwise: "Limit = μs × W cos α."

**Full solution.**
1. (a) The steepest slope is the friction angle: atan 0.62 = **31.8°**.
2. (b) W = 2.5 × 9.81 = 24.5 N. N = W cos 30° = 21.2 N.
3. Friction needed: W sin 30° = 12.3 N, up the slope.
4. Limit: 0.62 × 21.2 = 13.2 N. The need is smaller: **held, friction 12.3 N up the slope, of a possible 13.2 N**.

**After a right answer.** The block is close to its limit because 30° is close to the friction angle of 31.8°. <!-- src: f01:L180 to L184; slips f01:L407 -->

## 5. Assessment

<!-- block: F01-assessment.rules -->
Two questions for each objective, one at a time. Check your answer, ask for a hint, and try again as often as you like. A force is accepted within 0.05 N plus 1 % of the answer. An acceleration, a speed or a time is accepted within 0.005 plus 1 %, an angle within 0.05° plus 0.2 %, and a coefficient within 0.0005 plus 0.5 %. The printed answer is always accepted. A direction is marked on its own, apart from the size.

### F01-P101 (LO1)
<!-- block: F01-P101; kind item; lo LO1 -->
**Question.** A 30 kg box rests on a ramp at 25°. Between box and ramp μs = 0.55 and μk = 0.45. A worker pushes up along the ramp with 50 N. Is the box held, about to slip, or sliding? Give the size and direction of the friction force on the box.

**Given.**
- m = 30 kg, g = 9.81 m/s²
- α = 25°
- μs = 0.55, μk = 0.45
- push 50 N up along the ramp

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `state` | The box is | choice | held | - | exact |
| `Ff` | Friction on the box (size) | N | 74.4 | 1 | 0.05 N + 1 % |
| `dir` | Friction acts | choice | up the slope | - | exact |

Options of `state`: held / about to slip / sliding. Options of `dir`: up the slope / down the slope.

**Hint 1.** Find the friction that balance needs: W sin α minus the push.

**Hint 2.** Compare it with the most friction can give, μs N.

**Feedback.**
- `state`: If about to slip: "The need, 74.4 N, is well below the limit of 146.7 N." If sliding: "Friction can give up to 146.7 N and only 74.4 N is needed, so nothing moves." Otherwise: "Compare the friction needed with μs N."
- `Ff`: If 146.7 N: "That is the most friction could give, μs N. The box is held, so friction is only what balance needs." If 120.0 N: "μk N applies only while the box slides." If 124.4 N: "Remember the 50 N push: friction need only make up W sin α − 50 N." If 174.4 N: "The push helps hold the box, so subtract it." Otherwise: "Friction needed = W sin α − 50 N."
- `dir`: If down the slope: "Without friction the box would slip down (124.4 N down against 50 N up), so friction acts up."

**Short solution.** W = 294.3 N; N = W cos 25° = 266.7 N; limit μs N = 146.7 N. Friction needed = 124.4 − 50 = 74.4 N, up the slope. It is less than the limit: held, friction 74.4 N up the slope. <!-- src: f01:L188 to L191; N f01:L189 -->

### F01-P102 (LO1)
<!-- block: F01-P102; kind item; lo LO1 -->
**Question.** A 12 kg crate on a ramp at 8° (μs = 0.40, μk = 0.32) is pulled by a rope with 80 N at 30° above the ramp. Is it held, about to slip, or sliding? Give the friction force (size and direction) and, if it moves, its acceleration.

**Given.**
- m = 12 kg, g = 9.81 m/s²
- α = 8°
- μs = 0.40, μk = 0.32
- rope 80 N at θ = 30° above the ramp

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `state` | The crate is | choice | sliding up the slope | - | exact |
| `Ff` | Friction on the crate (size) | N | 24.5 | 1 | 0.05 N + 1 % |
| `dir` | Friction acts | choice | down the slope | - | exact |
| `a` | Acceleration up the slope | m/s² | 2.37 | 2 | 0.005 m/s² + 1 % |

Options of `state`: held / about to slip / sliding up the slope / sliding down the slope. Options of `dir`: up the slope / down the slope.

**Hint 1.** The rope lifts the crate a little: N = W cos α − F sin θ.

**Hint 2.** If it slides, friction is μk N against the sliding.

**Feedback.**
- `state`: If held: "The need, 52.9 N, is more than the limit, 30.6 N." If sliding down the slope: "The rope's 69.3 N along the ramp beats the weight's 16.4 N, so it would move up." Otherwise: "Find the friction needed and compare it with μs N."
- `Ff`: If 37.3 N: "The rope pulls partly away from the ramp, so N is less than W cos α: 116.6 − 40.0 = 76.6 N." If 30.6 N: "While sliding use μk = 0.32, not μs." If 52.9 N: "That is what balance would need, but the crate slides, so friction is μk N." Otherwise: "Friction while sliding = μk × (W cos α − F sin θ)."
- `dir`: If up the slope: "The crate slides up, so friction acts down."
- `a`: If 1.30 m/s²: "The rope pulls partly away from the ramp, so N is less than W cos α: 116.6 − 40.0 = 76.6 N." If 1.86 m/s²: "While sliding use μk = 0.32, not μs." Otherwise: "a = (F cos θ − W sin α − μk N) / m."

**Short solution.** W = 117.72 N. N = 116.6 − 80 sin 30° = 116.6 − 40.0 = 76.6 N; limit 0.40 × 76.6 = 30.6 N. Friction needed = 16.4 − 69.3 = −52.9 N: it would have to act down the slope, and 52.9 N is more than 30.6 N, so the crate slides up. Friction μk N = 24.5 N down the slope; a = (69.3 − 16.4 − 24.5) / 12 = 2.37 m/s² up the slope. <!-- src: f01:L193 to L198; W sin f01:L408 -->

### F01-P103 (LO2)
<!-- block: F01-P103; kind item; lo LO2 -->
**Question.** A 50 kg block lies on a plane at 30°, with μs = 0.20. Find the push along the plane that just keeps it from sliding down, and the push along the plane that starts it up.

**Given.**
- m = 50 kg, g = 9.81 m/s²
- α = 30°
- μs = 0.20
- push along the plane

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `Fhold` | Push that just keeps it from sliding down | N | 160.3 | 1 | 0.05 N + 1 % |
| `Fup` | Push that starts it up | N | 330.2 | 1 | 0.05 N + 1 % |

**Hint 1.** About to slip down, friction μs N acts up the slope and helps you.

**Hint 2.** Starting up, friction acts down the slope and works against you.

**Feedback.**
- `Fhold`: If 245.3 N: "That is W sin α alone; friction μs W cos α = 85.0 N must be subtracted here." If 375.7 N: "Along the plane the weight's part is W sin α and N = W cos α; sin and cos are swapped." If 330.2 N: "The smaller push holds it; the larger starts it up." Otherwise: "Push = W sin α − μs W cos α."
- `Fup`: If 245.3 N: "That is W sin α alone; friction μs W cos α = 85.0 N must be added here." If 473.8 N: "Along the plane the weight's part is W sin α and N = W cos α; sin and cos are swapped." If 160.3 N: "The smaller push holds it; the larger starts it up." Otherwise: "Push = W sin α + μs W cos α."

**Short solution.** W = 490.5 N. W sin 30° = 245.3 N; N = W cos 30° = 424.8 N, so μs N = 85.0 N. Holding: 245.3 − 85.0 = 160.3 N. Starting up: 245.3 + 85.0 = 330.2 N. <!-- src: f01:L199 to L202; μs N f01:L409 -->

### F01-P104 (LO2)
<!-- block: F01-P104; kind item; lo LO2 -->
**Question.** A 20 kg box on a ramp at 25° (μs = 0.30) is pushed horizontally toward the ramp. Find the horizontal push that starts it up the ramp, and the horizontal push that just stops it sliding down.

**Given.**
- m = 20 kg, g = 9.81 m/s²
- α = 25°
- μs = 0.30
- horizontal push toward the ramp

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `Fup` | Horizontal push that starts it up | N | 174.8 | 1 | 0.05 N + 1 % |
| `Fhold` | Horizontal push that just stops it sliding down | N | 28.6 | 1 | 0.05 N + 1 % |

**Hint 1.** A horizontal push also presses the box onto the ramp, so N grows.

**Hint 2.** F = W tan(α + φ) and W tan(α − φ), with φ = atan μs.

**Feedback.**
- `Fup`: If 150.3 N: "W (tan α + μs) leaves out the extra normal force from the push; use W tan(α + φ)." If 136.3 N: "That is a push along the ramp; this push is horizontal." Otherwise: "Find φ = atan 0.30, then F = W tan(α + φ)."
- `Fhold`: If 32.6 N: "W (tan α − μs) leaves out the extra normal force from the push; use W tan(α − φ)." If 29.6 N: "That is a push along the ramp; this push is horizontal." Otherwise: "F = W tan(α − φ), with φ = atan 0.30."

**Short solution.** W = 196.2 N; φ = atan 0.30 = 16.70°. Starting up: 196.2 × tan 41.70° = 174.8 N. Holding: 196.2 × tan 8.30° = 28.6 N. <!-- src: f01:L203 to L207; angles f01:L410 -->

### F01-P105 (LO3)
<!-- block: F01-P105; kind item; lo LO3 -->
**Question.** A 45 kg crate is on a ramp at 15°, with μs = 0.36. You can move it up with a rope (a) along the ramp, (b) at 20° above the ramp, (c) at 35° above the ramp, or (d) by pushing horizontally. Which needs the least force? What is the least possible pull, and at what angle above the ramp?

**Given.**
- m = 45 kg, g = 9.81 m/s²
- α = 15°
- μs = 0.36
- four directions: along, 20° above, 35° above, horizontal

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `best` | Least force of the four | choice | (b) a rope at 20° above the ramp | - | exact |
| `Fmin` | Least possible pull | N | 251.9 | 1 | 0.05 N + 1 % |
| `thmin` | Its angle above the ramp | ° | 19.8 | 1 | 0.05° + 0.2 % |

Options of `best`: (a) a rope along the ramp / (b) a rope at 20° above the ramp / (c) a rope at 35° above the ramp / (d) a horizontal push.

**Hint 1.** The easiest direction is tilted above the ramp by the friction angle.

**Hint 2.** The least pull is W sin(α + φs).

**Feedback.**
- `best`: If (a): "Along the ramp needs 267.8 N. Tilting the rope a little lifts the crate and reduces friction." If (c): "At 35° you lift more than you save: 261.1 N." If (d): "A horizontal push presses the crate onto the ramp: 306.8 N, the most of the four."
- `Fmin`: If 267.8 N: "That is along the ramp. The least pull has the rope tilted by the friction angle." Otherwise: "F_min = W sin(α + φs), with φs = atan 0.36."
- `thmin`: If 15 °: "The best angle is set by friction, φs = atan 0.36, not by the slope." If 20 °: "Close, but the best angle is exactly the friction angle, atan 0.36." Otherwise: "The best angle above the ramp is φs = atan μs."

**Short solution.** φs = atan 0.36 = 19.8°, so the rope at 20° is nearly the best: 251.9 N. The least pull is W sin(α + φs) = 441.45 × sin 34.80° = 251.9 N, at 19.8° above the ramp. <!-- src: f01:L208 to L213; sin f01:L411 -->

### F01-P106 (LO3)
<!-- block: F01-P106; kind item; lo LO3 -->
**Question.** Rubber pads on a steel ramp have μs = 0.45 (a teaching value). What is the steepest slope a pad stays on with no push? Does a pad stay on a ramp at 26°?

**Given.**
- μs = 0.45
- ramp at 26°, no push

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `steepest` | Steepest slope it stays on | ° | 24.2 | 1 | 0.05° + 0.2 % |
| `stays` | On the 26° ramp the pad | choice | does not stay: it slides | - | exact |

Options of `stays`: stays / does not stay: it slides / it depends on the pad's mass.

**Hint 1.** On the steepest slope the pad is about to slip: tan α = μs.

**Hint 2.** Compare 26° with that angle.

**Feedback.**
- `steepest`: If 25.8 °: "0.45 is a tangent, not an angle in radians: α = atan 0.45." Otherwise: "The steepest slope is atan μs."
- `stays`: If stays: "26° is steeper than 24.2°, so friction cannot hold it." If it depends on the pad's mass: "The weight cancels: every pad starts to slide at the same slope."

**Short solution.** The steepest slope is atan 0.45 = 24.2°. 26° is steeper, so the pad slides, whatever its mass. <!-- src: f01:L214 to L220 -->

## 6. Recap

<!-- block: F01-summary.ideas -->
**Take-away.** Friction gives only what is needed, up to μN. Find which way the block would slip, then which way friction acts, then how much.

Key ideas:
- Draw the body on its own. Across the ramp nothing moves, so N = W cos α − F sin θ.
- At rest, friction is what balance needs, up to the limit μs N. It is μs N only when the block is about to slip.
- Friction acts against the way the block would slip, so it can act up or down the slope.
- Sliding friction is μk N, against the sliding, and μk is no larger than μs.
- The steepest slope a block stays on is the friction angle, tan φs = μs, for any mass.
- A rope tilted above the ramp by the friction angle needs the least force to start the block up.

<!-- block: F01-summary.formulas -->
| Quantity | Formula | Condition |
|---|---|---|
| Normal force | N = W cos α − F sin θ | block touching the ramp (N greater than zero) |
| Friction needed | F_need = W sin α − F cos θ, up the slope if positive | block at rest |
| States | held if the size of F_need is less than μs N; about to slip if equal; sliding if more, then friction μk N against the sliding | μk no larger than μs |
| Sliding | a = (F cos θ − W sin α + F_f) / m; v = √(2 a s) from rest | constant forces |
| Friction angle | tan φs = μs; steepest slope with no push = φs | any mass |
| Starting it up | F = W sin(α + φs) / cos(θ − φs); along the ramp W (sin α + μs cos α); horizontal W tan(α + φs) | θ above φs − 90° and below the vertical |
| Holding it | F = W sin(α − φs) / cos(θ + φs); along the ramp W (sin α − μs cos α); horizontal W tan(α − φs) | negative means it stays by itself |
| Least pull | W sin(α + φs) at θ = φs | α + φs below 90° |

<!-- block: F01-summary.mistakes -->
| Wrong idea | Right idea |
|---|---|
| The friction force is always μN (M-a) | At rest friction is only what balance needs; it is μs N only when about to slip, and μk N while sliding |
| Friction always acts down the slope (M-b) | Friction acts against the way the block would slip, up or down the slope |
| A heavier block slides sooner (M-c) | The mass cancels: every block of the same pair starts to slide at the friction angle |
| The normal force is always the weight, or always W cos α (M-d) | N = W cos α − F sin θ: a rope that lifts lowers it, a push into the ramp raises it |
| Pulling along the plane is the easiest way (M-e) | A rope tilted up by the friction angle needs the least force |

<!-- block: F01-summary.limits -->
This topic uses one coefficient at rest and one while sliding, and neither depends on speed or on the size of the faces. The block is rigid and never tips. Every run starts at rest, so a block that is already moving is not shown. The coefficients are teaching values. Nothing here is a statement about safety, strength or wear.

<!-- block: F01-summary.recall -->
- **LO1.** A block is held on a ramp. Is the friction force on it equal to μs N? Answer: No. It equals what balance needs, W sin α − F cos θ, which is less than μs N. It reaches μs N only when the block is about to slip.
- **LO2.** Which is larger for the same block: the push along the ramp that starts it up, or the push that just holds it, and why? Answer: The push that starts it up. Starting up, friction acts down the slope against you; holding, it acts up the slope and helps you.
- **LO3.** μs = 0.30. What is the steepest slope a crate stays on, and does it depend on the crate's mass? Answer: atan 0.30 = 16.7°, the same for any mass. <!-- src: f01:L6 -->

<!-- block: F01-summary.next -->
- Next: **Power screws and screw jack** (F02). One turn of a screw thread, unwrapped, is this ramp with a horizontal push. Status: the lesson is not yet available.
- Back: **Links, joints and constrained motion** (M01), for the sliding pair.
- Printable sheet: the formula table and the take-away above.
