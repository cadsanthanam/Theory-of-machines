<!--
Front matter (not learner text)
topic: D09 Reciprocating mass balance
content version: D09-content-0.2
date: 24 December 2026
SSOT revision: 0.4 (topics/D09-reciprocating-mass-balance/SSOT.md)
status: draft
authority: On 24 December 2026 the owner, having been told that Phase B waited on their acceptance of the specifications, instructed "resume the task and finish fully". That is the go-ahead for Phase B only; it is not a scope review, a source check or a faculty approval.
T0 BLOCKED; not faculty-reviewed.
numbers: every number is taken from reference/d09_reference_output.txt or reference/d09_extra_output.txt, rounded as SSOT 2.5 and 3.6 say (3 significant figures for results, 4 in working steps, angles to one decimal); reference/check_content.py checks them.
markers: a line "block: ID kind: K" inside an HTML comment starts a block; a line "section: ID route: R" starts a route. Markers, and every part headed "For the author", are not learner text.
-->

<!-- section: D09-intro route: intro -->
<!-- block: D09-intro kind: overview -->
# Reciprocating mass balance

## Overview

**Why it matters.** A single-cylinder engine on a test stand shakes along its cylinder. A four-cylinder car engine is smooth once a turn but buzzes twice a turn. In this topic you find out why, and what can be done about it.

**The question.** Why can a rotating counterweight never fully balance a piston?

**Before you start.** In *Slider-crank forces and torque* you found the piston's inertia force, −m a, largest at the outer end of the stroke. In *Rotating mass balance: one plane* you added m r as arrows and put back the opposite. In *Rotating mass balance: two planes* you multiplied each arrow by its distance along the shaft to find couples.

**What you will be able to do.**

- Split the shaking force of one cylinder into a part that repeats once a turn and a part that repeats twice a turn, and say how far the two together are from the exact force.
- Choose a counterweight and find the force left along and across the line of stroke.
- Find the once-a-turn and twice-a-turn forces and couples of an engine with several cylinders in a row, say which cancel, and compare an engine before and after its cranks are rearranged.

**Time.** About 45 minutes.

**Start here.** Start the experiment. You can read the Concepts first if you prefer.

<!-- block: D09-FIG1 kind: figure -->
**Figure: one cylinder shaking, and four cylinders in a row.**

For the author (brief): original, procedural drawings from the model. Left: the engine of this topic in side view on a test stand (crank 40 mm, rod 140 mm, piston in a flat cylinder to the right of the shaft), with a double-headed arrow "shake along the cylinder". Right: four cylinders in a row seen from above, numbered 1 to 4 along the shaft, each with its crank drawn at its angle: 0°, 180°, 180°, 0°.

Text alternative: "Left, a one-cylinder engine on a test stand, shaking backwards and forwards along its cylinder. Right, four cylinders in a row seen from above; the two end cranks point one way and the two middle cranks point the other way."

<!-- section: D09-concepts route: concepts -->
# Concepts

<!-- block: D09-concepts kind: concept -->
## Words and symbols

- **θ** (theta): the crank angle, measured counter-clockwise from the outer end of the stroke, where the piston is farthest from the shaft.
- **α** (alpha): the angle at which a cylinder's crank is set, measured from the same place when crank 1 is at 0°.
- **r**, **l**, **n**: the crank radius, the length of the connecting rod, and n = l ÷ r.
- **m**: the mass that moves with the piston.
- **ω** (omega): the steady crank speed, in rad/s.
- **a**: the acceleration of the piston, positive away from the shaft. So −m a is the inertia force of the piston.
- **P** and **S**: the largest sizes of the once-a-turn force and of the twice-a-turn force (short form) of one cylinder. These two forces are also called **primary** and **secondary**.
- **c**: the share of m r that a counterweight carries. m_c is its mass and r_c its radius.
- **z**: how far a cylinder is along the shaft from the middle of the engine, negative on the side of cylinder 1.
- **Couple**: forces at different places along the shaft that rock the engine end to end. It is measured in N·m.
- **Amplitude**: the largest size, either way, that a force or couple reaches as it goes up and down.

**Signs.** In our drawings the cylinder lies flat with the piston to the right of the shaft. **Along the stroke** means left and right, positive away from the shaft. **Across the stroke** means up and down, positive upward.

The engine you meet all through this topic has r = 40 mm, l = 140 mm (so n = 3.5), m = 0.8 kg and ω = 100 rad/s, which is 955 rev/min.

<!-- block: D09-C1 kind: concept -->
## 1. The piston shakes the frame

The piston does not go round. It stops at each end of its stroke and goes back. To do that it must be speeded up and slowed down all the time, and something has to push it.

**Predict.** Where in the turn do you expect the shake on the frame to be largest?

That push comes, through the guide and the crank bearing, from the **frame**: the engine block and whatever it is bolted to. The piston pushes back on the frame just as hard. This is its inertia force, F = −m a, which you met in *Slider-crank forces and torque*.

On this engine the frame is pushed **411 N away from the shaft** when the piston is at the outer end, and **229 N toward the shaft** at the inner end. The push changes all through every turn, so the engine shakes backwards and forwards along its cylinder.

This has nothing to do with burning fuel. Turn the engine by a motor with the cylinder head off and it shakes just the same.

The steady weight of the parts is not a shake: it does not change. In this topic only the mass that moves with the piston is counted. The turning parts of the crank are taken to be balanced already, as in the two rotating-balance topics, and the connecting rod's own mass is left out.

<!-- block: D09-FIG2 kind: figure -->
**Figure: the force on the frame at the two ends of the stroke.**

For the author (brief): the engine in side view twice, at θ = 0° and at θ = 180°. An arrow on the frame along the stroke: "411 N" pointing away from the shaft in the first, "229 N" pointing toward the shaft in the second. Arrows at the scale "10 units = 50 N".

Text alternative: "At the outer end of the stroke the frame is pushed 411 N away from the shaft. At the inner end it is pushed 229 N the other way."

<!-- block: D09-C2 kind: concept -->
## 2. Once a turn and twice a turn

**Predict.** The shake has a part that repeats once a turn and a part that repeats twice a turn. Which do you expect to be larger?

The force is very nearly the sum of two simple waves:

F ≈ P cos θ + S cos 2θ, with P = m r ω² and S = P ÷ n.

- P cos θ is the **primary** force. It goes through one cycle **once a turn**.
- S cos 2θ is the **secondary** force. It goes through one cycle **twice a turn**.

For this engine P = 0.8 × 0.040 × 100² = 320 N, and S = 320 ÷ 3.5 = 91.4 N.

| Crank angle | Once a turn (N) | Twice a turn (N) | The two together (N) |
|---|---|---|---|
| 0° | 320 | 91.4 | 411 |
| 90° | 0 | −91.4 | −91.4 |
| 180° | −320 | 91.4 | −229 |

**Where does the second wave come from?** The connecting rod tilts as the crank goes round. Because of this the piston is speeded up more sharply near the outer end of its stroke than near the inner end. The twice-a-turn wave pushes away from the shaft at both ends of the stroke and toward the shaft at the quarter turns. So it makes the push larger at the outer end (320 N becomes 411 N) and smaller at the inner end (320 N becomes 229 N). A longer rod tilts less, so S is smaller.

The same two waves appear in any machine with a slider driven by a crank, such as a piston pump or a reciprocating compressor.

**A common wrong idea.** "The twice-a-turn force is too small to matter." Here it is 91.4 N, more than a quarter of the once-a-turn force, and you will see that a counterweight cannot touch it.

<!-- block: D09-FIG3 kind: figure -->
**Figure: the two waves and their sum.**

For the author (brief): force against crank angle from 0° to 360° on a fixed vertical scale from −450 to +450 N. Exact force solid; primary (amplitude 320 N) dashed; secondary (amplitude 91.4 N) dashed in a second style; their sum dotted. Each curve labelled: "exact", "once a turn", "twice a turn, approximate", "sum, approximate". A small enlarged view at 90° showing the exact force at −95.4 N and the sum at −91.4 N.

Text alternative: "A wave that repeats once a turn, 320 N high, and a smaller wave that repeats twice a turn, 91.4 N high. Their sum lies almost on top of the exact force. At a quarter turn the exact force is −95.4 N and the sum is −91.4 N."

<!-- block: D09-C3 kind: concept -->
## 3. How good is the short form?

P cos θ + S cos 2θ is a **short form**. It is close, but it is not the exact force. The exact force comes from the exact piston acceleration:

F = P [ cos θ + (n² cos 2θ + sin⁴θ) ÷ (n² − sin²θ)^1.5 ]

(^1.5 means "to the power 1.5".)

On this engine the short form is **at most 4 N out**, which is 1.24 % of P. The worst places are the quarter turns. At 90° the exact force is −95.4 N and the short form gives −91.4 N.

The shorter the rod, the worse the short form:

| n = l ÷ r | Largest error, as a share of P |
|---|---|
| 5 | 0.41 % |
| 3.5 | 1.24 % |
| 2.5 | 3.64 % |

Two more facts about the exact force:

- The primary P cos θ is **exactly** the once-a-turn part of the true force.
- The secondary S cos 2θ is only **close** to the true twice-a-turn part: 91.4 N against 93.4 N on this engine. There are also much smaller parts that repeat four times a turn (1.99 N), six times a turn and so on.

**A common wrong idea.** "Primary plus secondary is the exact force." It is not. When a question asks for the exact force, use the full formula. When it asks for the short form, use P cos θ + S cos 2θ.

<!-- block: D09-C4 kind: concept -->
## 4. What a counterweight can do

**Predict.** Suppose a counterweight is big enough to cancel the whole once-a-turn force along the stroke. Is the shake gone?

A **counterweight** is a mass fixed to the crankshaft opposite the crank. As it goes round, it pulls the bearings outward, and so the frame, in whatever direction it is pointing at that moment.

Say the counterweight carries a share c of m r, the piston mass times the crank radius: its own mass times its radius is m_c r_c = c m r. (This is on top of whatever balances the rotating crank and rod.) Its pull has the steady size c P. At crank angle θ it points opposite the crank, so

- along the stroke it is −c P cos θ,
- across the stroke it is −c P sin θ.

Add this to the piston's force. What is left of the once-a-turn part is

- **along** the stroke: (1 − c) P cos θ,
- **across** the stroke: −c P sin θ.

The secondary, S cos 2θ, stays along the stroke exactly as before.

For the engine of this topic:

| Share c | Largest once a turn, along (N) | Largest once a turn, across (N) | Largest once a turn, any direction (N) | Twice a turn (N) | Largest along, with every part (N) |
|---|---|---|---|---|---|
| 0 | 320 | 0 | 320 | 91.4 | 411 |
| ½ | 160 | 160 | 160 | 91.4 | 251 |
| ⅔ | 107 | 213 | 213 | 91.4 | 198 |
| 1 | 0 | 320 | 320 | 91.4 | 95.4 |

Over a turn the largest once-a-turn force left in any direction is the larger of (1 − c) P and c P. It is smallest, P ÷ 2, when c = ½. Then it is 160 N at every angle: a pull of steady size that turns the opposite way to the crank.

So here is the answer to the question. The piston pushes only **along** one line. A rotating mass pushes in **every** direction in turn. Whatever it takes away along the stroke, it puts across the stroke. And it goes round once a turn, so it can do nothing about a force that repeats twice a turn.

**A common wrong idea.** "A big enough counterweight removes the shake." A full counterweight only turns the once-a-turn shake from along the stroke to across it.

<!-- block: D09-FIG4 kind: figure -->
**Figure: the force left, for four counterweights.**

For the author (brief): four small plots on one fixed scale, c = 0, ½, ⅔ and 1, each with the force left along the stroke and across it against crank angle (exact force along). Under each, the largest once-a-turn values: along 320, 160, 107, 0 N; across 0, 160, 213, 320 N.

Text alternative: "Four small plots, for counterweight shares 0, ½, ⅔ and 1. The largest once-a-turn force along the stroke falls: 320, 160, 107 and 0 N. The largest across the stroke rises: 0, 160, 213 and 320 N. With every part included, the largest force along the stroke is 411, 251, 198 and 95.4 N, because the twice-a-turn force stays."

<!-- block: D09-C5 kind: concept -->
## 5. Several cylinders: add arrows again

Now put several identical cylinders side by side on one crankshaft, all pointing the same way. Each crank is set at its own angle: cylinder 1 at α₁, cylinder 2 at α₂, and so on, measured when crank 1 is at 0°. All their forces are along the stroke, so they simply add.

You add them as you added m r: draw one arrow of unit length for each cylinder, head to tail.

- **Once a turn:** draw each arrow at its crank angle α. The force is P times the length of the sum.
- **Twice a turn:** draw each arrow at **twice** its crank angle, 2α. The force is S times the length of the sum. You may picture a second set of cranks turning twice as fast.

If the arrows close, the forces of that kind cancel at every instant.

| Cranks | Once-a-turn arrows | Twice-a-turn arrows | Force left |
|---|---|---|---|
| 0°, 180° | at 0° and 180°: closed | at 0° and 0°: length 2 | twice a turn, 183 N |
| 0°, 120°, 240° | three sides of a triangle: closed | at 0°, 240°, 120°: closed | no once-a-turn or twice-a-turn force |

The 183 N and every number in this table are for the cylinder of this topic.

A counterweight could only move a force to the side. Spreading the cranks can cancel it.

**A common wrong idea.** "If the once-a-turn and twice-a-turn forces cancel, the force is exactly zero." A small part that repeats more often can stay. With six cylinders at 0°, 240°, 120°, 120°, 240°, 0° both kinds of arrows close, but 0.29 N, repeating six times a turn, is left.

**Predict.** Four cylinders have their cranks at 0°, 180°, 180° and 0°. Which arrows close?

<!-- block: D09-FIG5 kind: figure -->
**Figure: the arrow diagrams of a three-cylinder engine.**

For the author (brief): two arrow diagrams at the fixed scale "10 units = 1 cylinder". Left, "once a turn": unit arrows at 0°, 120°, 240° head to tail, closing. Right, "twice a turn": arrows at 0°, 240°, 120°, closing. Each marked "closed".

Text alternative: "For cranks at 0, 120 and 240 degrees, the three once-a-turn arrows make a closed triangle, and the three twice-a-turn arrows make a closed triangle taken the other way round."

<!-- block: D09-C6 kind: concept -->
## 6. Couples from the spacing

**Predict.** If the forces of an engine cancel, must its couples cancel too?

The cylinders are at different places along the shaft. Forces that cancel can still **rock the engine end to end**, because they do not act along the same line. This is a couple, as in *Rotating mass balance: two planes*.

Take the middle of the engine as the reference plane. Give each cylinder its arm z: its distance along the shaft from the middle, negative on the side of cylinder 1 and positive on the other side.

1. Multiply each unit arrow by its arm z. A negative arm turns the arrow round.
2. Add these arrows head to tail.
3. Once a turn: the couple is P times the length of the sum (with z in metres, the couple is in N·m).
4. Twice a turn: do the same with the arrows at 2α, and multiply by S.

**Example.** Two cylinders 100 mm apart, cranks at 0° and 180°. The arms are −50 and +50 mm. Cylinder 1's arrow, at 0° with a negative arm, turns to 180°. Cylinder 2's arrow is already at 180°. They add to 100 mm, so the once-a-turn couple is 320 × 0.100 = **32 N·m**, although the once-a-turn forces cancel completely.

If the forces of one kind cancel, their couple is the same about every plane. If they do not cancel, the couple depends on the plane you choose, so always say "about the middle of the engine".

**Rearranging the cranks.** Take four cylinders of this topic, 100 mm apart, so the arms are −150, −50, +50 and +150 mm. With the cranks at 0°, 180°, 0°, 180° the once-a-turn forces cancel, but the arrows multiplied by z add to 200 mm: the couple is 64 N·m. Set the same cranks at 0°, 180°, 180°, 0° and those arrows add to nothing: the couple is gone. The twice-a-turn force is 366 N in both, because twice every angle is 0° or 360° either way. Only the order of the cranks along the shaft has changed.

**A common wrong idea.** "If the forces of an engine balance, so do its couples." The example above shows they need not.

<!-- block: D09-FIG6 kind: figure -->
**Figure: forces cancel, the couple does not.**

For the author (brief): a side view along the shaft of the two-cylinder engine with cranks at 0° and 180°, at crank angle 0: the two cylinders 100 mm apart, each with its once-a-turn force, equal and opposite, "320 N", and a curved arrow about the middle plane, "32 N·m".

Text alternative: "Two cylinders 100 mm apart push equally hard in opposite directions once a turn. The two pushes add to no force but to a couple of 32 N·m that rocks the engine."

<!-- block: D09-C7 kind: concept -->
## 7. The gas force does not shake the frame

When fuel burns, the gas pushes the piston toward the shaft. It pushes the cylinder head away from the shaft just as hard. The push on the piston travels down the rod to the crankshaft bearing, and that bearing is held by the same engine block that holds the cylinder head. The two pushes cancel inside the block, so the gas adds **no shaking force** along the stroke.

It does try to twist the engine on its mounts: that is the reaction to the crank torque, which you met in *Slider-crank forces and torque*.

**A common wrong idea.** "The explosions are what shake the engine backwards and forwards." The backwards and forwards shake comes from speeding up and slowing down the pistons.

<!-- section: D09-experiment route: experiment -->
# Experiment

For the author: one mode; an optional guess before the action is never marked. The stage shows the machine drawing and one figure that the activity sets (the force curve against crank angle in activities 1 and 2, the arrow diagram in activity 3). Controls: Play, Reset this, the activity's action, More, Next. The force arrow on the frame is drawn at "10 units = 50 N". The crank turns once every 6 s on screen at every speed, with the badge "Shown slowed: the real engine turns at {N} rev/min." Text alternative of the drawing, from the model, for example: "Crank at 90°. The engine is pushed 95.4 N toward the shaft." Every number below is a model value.

<!-- block: D09-A001 kind: activity -->
## Activity 1. Two waves

**Starting state.** Paused. The engine of this topic (crank 40 mm, rod 140 mm, piston mass 0.8 kg, 100 rad/s), crank at 0°. The force curve plot is empty, with fixed axes from 0° to 360° and from −450 to +450 N.

**Your task.** Run the engine and compare the force with its two parts.

**Guess first (optional).** The twice-a-turn force is: about the same as the once-a-turn force / about a quarter of it / tiny.

**What to do.**

1. Press Play and watch four curves being drawn: the exact force (solid), the once-a-turn part and the twice-a-turn part (two kinds of dashes), and their sum (dotted).
2. Pause. Drag the crank-angle cursor to 0°, then to 90°, then to 180°. The arrow keys move it 1° at a time (Shift for 10°).

**What you see.**

- "Once a turn plus twice a turn comes within 4 N of the true force, out of 411 N."
- At the cursor, for example at 60°: "At 60° the true force is 114 N away from the shaft; the primary is 160 N away from the shaft and the secondary 45.7 N toward it."

**Remember.** One force, two rhythms: once a turn and twice a turn.

**More.** The parts of the exact force: once a turn 320 N, twice a turn 93.4 N, four times a turn 1.99 N, six times a turn about 0.05 N. The short form uses P = 320 N and S = 91.4 N. A curve of the gap between the exact force and the short form. A table every 30° (the second half of the turn mirrors the first):

| Crank angle | Exact (N) | Once a turn (N) | Twice a turn (N) | Sum (N) |
|---|---|---|---|---|
| 0° | 411 | 320 | 91.4 | 411 |
| 30° | 325 | 277 | 45.7 | 323 |
| 60° | 114 | 160 | −45.7 | 114 |
| 90° | −95.4 | 0 | −91.4 | −91.4 |
| 120° | −206 | −160 | −45.7 | −206 |
| 150° | −229 | −277 | 45.7 | −231 |
| 180° | −229 | −320 | 91.4 | −229 |

**Done when.** You have pressed Play once, or moved the cursor to both ends of the stroke and to 90°. There is no score.

<!-- block: D09-A002 kind: activity -->
## Activity 2. Add a counterweight

**Starting state.** Paused. The same engine, crank at 0°, no counterweight (share 0). The plot shows the force "along the stroke" and "across the stroke" on the same fixed scale.

**Your task.** Choose how much counterweight to add, and watch the shake.

**Guess first (optional).** A full counterweight: removes the shake / moves it across the stroke / makes it worse.

**What to do.**

1. Press Play and look at the two curves with no counterweight.
2. Choose the share ½, then ⅔, then 1. Each time press Play. The curve for no counterweight stays faint behind, for comparison.

**What you see.**

- Share 0: "The shake is all along the stroke, up to 411 N."
- Share ½: "The once-a-turn shake is now 160 N in every direction: half of it has moved across the stroke. The twice-a-turn part, 91.4 N, is untouched, so along the stroke the force still reaches 251 N."
- Share ⅔: "Once a turn: 107 N along the stroke and 213 N across it."
- Share 1: "No once-a-turn shake along the stroke, but 320 N across it. Along the stroke 95.4 N, mostly twice a turn, is left."

**Remember.** A counterweight moves the shake; it does not remove it.

**More.** What is left of each part, along the stroke unless stated:

| Share | Once a turn, along (N) | Once a turn, across (N) | Twice a turn, exact part (N) | Four times (N) | Six times (N) |
|---|---|---|---|---|---|
| 0 | 320 | 0 | 93.4 | 1.99 | 0.05 |
| ½ | 160 | 160 | 93.4 | 1.99 | 0.05 |
| ⅔ | 107 | 213 | 93.4 | 1.99 | 0.05 |
| 1 | 0 | 320 | 93.4 | 1.99 | 0.05 |

These are the exact parts of the force: the short form uses 91.4 N for the twice-a-turn part, close to 93.4 N. Only the first two columns change. At share ½ the once-a-turn force left is a pull of 160 N at every angle that turns the opposite way to the crank.

**Done when.** You have chosen three shares. There is no score.

<!-- block: D09-A003 kind: activity -->
## Activity 3. More cylinders

**Starting state.** Paused. A two-cylinder engine with cranks at 0° and 180° and the cylinders 100 mm apart. Each cylinder has the same crank, rod, piston mass and speed as the engine of activity 1. The arrow diagram shows the once-a-turn arrows; an arrow 10 units long stands for one cylinder.

**Your task.** Choose an engine and see what is left.

**Guess first (optional).** With four cylinders (cranks 0°, 180°, 180°, 0°): nothing is left / a once-a-turn shake is left / a twice-a-turn shake is left.

**What to do.**

1. Look at the two-cylinder engine. Switch the diagram between "Once a turn" and "Twice a turn".
2. Choose 3, then 4, then 6 cylinders. Each time read which forces and couples are left.

**What you see.**

- 2 cylinders (0°, 180°): "The once-a-turn forces cancel but rock the engine with 32 N·m. Twice a turn, 183 N is left."
- 3 cylinders (0°, 120°, 240°): "Both forces cancel. The couples do not: 55.4 N·m once a turn and 15.8 N·m twice a turn."
- 4 cylinders (0°, 180°, 180°, 0°): "The once-a-turn forces and couples cancel. 366 N twice a turn is left."
- 6 cylinders (0°, 240°, 120°, 120°, 240°, 0°): "The once-a-turn and twice-a-turn forces and couples all cancel. What is left, 0.29 N, comes from a small part that repeats six times a turn."

**Remember.** Spread cranks can cancel forces; couples need the right order along the shaft as well.

**More.** The arrow directions:

| Cylinders | Once a turn (α) | Twice a turn (2α) |
|---|---|---|
| 2 | 0°, 180° | 0°, 0° |
| 3 | 0°, 120°, 240° | 0°, 240°, 120° |
| 4 | 0°, 180°, 180°, 0° | 0°, 0°, 0°, 0° |
| 6 | 0°, 240°, 120°, 120°, 240°, 0° | 0°, 120°, 240°, 240°, 120°, 0° |

The four amplitudes (the couples are about the middle of the engine), and the largest exact force over a turn:

| Cylinders | Once-a-turn force (N) | Once-a-turn couple (N·m) | Twice-a-turn force (N) | Twice-a-turn couple (N·m) | Largest exact force (N) |
|---|---|---|---|---|---|
| 2 | 0 | 32 | 183 | 0 | 191 |
| 3 | 0 | 55.4 | 0 | 15.8 | 0.14 |
| 4 | 0 | 0 | 366 | 0 | 382 |
| 6 | 0 | 0 | 0 | 0 | 0.29 |

**Done when.** You have chosen three engines and used the Once/Twice switch once. There is no score.

<!-- section: D09-solve route: solve -->
# Solved problems

<!-- block: D09-solve kind: overview -->
Three methods are taught here, each with worked and practice problems:

- the once-a-turn and twice-a-turn forces of one cylinder, and the exact force;
- a counterweight: its mass, the force left along and across the stroke, and the largest left;
- an engine with several cylinders: a table of α, 2α and z, then the four amplitudes.

In every problem θ is measured counter-clockwise from the outer end of the stroke, forces along the stroke are positive away from the shaft, forces across it are positive upward, and z is measured from the middle of the engine. First change rev/min to rad/s: ω = rev/min × π ÷ 30.

Working values are shown to four or five figures but carried in full, so your last figure may differ by one.

How answers are checked: a number is accepted if it differs from the correct value by no more than 0.5 % of that value plus a small fixed amount (the small amount lets values near zero pass). In Practice problem 1 the short form and the exact force are marked more closely, 0.1 % plus the small amount, so that the two are told apart. Type answers in the unit shown beside the box, with their sign where asked.

<!-- block: D09-P001 kind: worked -->
## Worked problem 1. One cylinder with a counterweight

**Given.** One cylinder: crank 60 mm, rod 240 mm, piston mass 2.4 kg, 600 rev/min. A counterweight at 80 mm carries ⅔ of m r. Crank angle 30°.

**Find.** The primary, secondary and exact forces at 30°, the counterweight mass, and the once-a-turn force left along and across the stroke.

**Diagram.** The engine in side view at 30°, with the counterweight opposite the crank and the two force arrows on the frame.

Text alternative: "The crank points up and to the right, 30° counter-clockwise from the line of stroke. The counterweight is opposite it, down and to the left. Of the once-a-turn force, an arrow on the frame shows 164 N along the stroke, away from the shaft, and another shows 189 N downward."

**Principle.** P = m r ω², S = P ÷ n. The counterweight takes c P cos θ away along the stroke and adds −c P sin θ across it.

**Steps.**

1. n = 240 ÷ 60 = 4. ω = 600 × π ÷ 30 = 62.832 rad/s. P = 2.4 × 0.060 × 62.832² = 568.49 N. S = 568.49 ÷ 4 = 142.12 N.
2. At 30°: primary 568.49 × cos 30° = 492.33 N; secondary 142.12 × cos 60° = 71.061 N. Short form 492.33 + 71.061 = 563.39 N, away from the shaft.
3. Exact force: n² cos 60° + sin⁴30° = 8.063; (n² − sin²30°)^1.5 = 62.51; their ratio is 0.129. So F = 568.49 × (cos 30° + 0.129) = 565.7 N. The short form is 0.40 % low here. At the two ends of the stroke the exact force is +710.6 N and −426.4 N.
4. m_c r_c = ⅔ × 2.4 kg × 60 mm = 96 kg·mm. At 80 mm: m_c = 96 ÷ 80 = 1.20 kg.
5. Once-a-turn force left at 30°: along (1 − ⅔) × 492.33 = 164.11 N; across −⅔ × 568.49 × sin 30° = −189.50 N, that is, downward. Together 250.7 N.
6. Over a whole turn the once-a-turn force left is at most 189.5 N along and 379.0 N across, so 379.0 N in any direction. With every part included, the largest force left in any direction is 410.9 N, when the crank is at 97.4°. The secondary, 142.1 N, is untouched.

**Answer.** Primary **492 N**, secondary **71.1 N**, short form **563 N**, exact **566 N**; counterweight **1.20 kg**; once-a-turn force left at 30°: **164 N** along and **189 N** across, **downward**.

**What it means.** Two thirds of a counterweight moves most of the once-a-turn shake across the stroke.

**Try it in the lab.** Open this case in the Experiment: the engine, the counterweight and 600 rev/min are loaded, with their own printed scale.

<!-- block: D09-P002 kind: worked -->
## Worked problem 2. How much counterweight?

**Given.** One cylinder: crank 50 mm, rod 200 mm, 1.6 kg, 1500 rev/min. A counterweight at 80 mm carries 60 % of m r.

**Find.** Its mass, the once-a-turn force left at 45°, the largest once-a-turn force left over a turn, and compare with no counterweight and with a share of ½.

**Diagram.** The once-a-turn force left along and across the stroke against crank angle.

Text alternative: "Two waves over one turn, each repeating once. Along the stroke the wave is 790 N high: away from the shaft at 0°, zero at 90°, toward the shaft at 180°. Across the stroke it is 1184 N high: zero at 0°, downward at 90°, zero at 180° and upward at 270°."

**Principle.** Left along (1 − c) P cos θ, across −c P sin θ. Over a turn the largest in any direction is the larger of (1 − c) P and c P.

**Steps.**

1. ω = 157.08 rad/s. P = 1.6 × 0.050 × 157.08² = 1973.9 N. S = 1973.9 ÷ 4 = 493.48 N.
2. m_c r_c = 0.6 × 1.6 × 50 = 48 kg·mm. At 80 mm: 0.600 kg.
3. At 45°: along 0.4 × 1973.9 × 0.70711 = 558.31 N; across −0.6 × 1973.9 × 0.70711 = −837.46 N, downward; together 1006.5 N.
4. Largest once a turn: along 789.6 N, across 1184 N, so 1184 N in any direction, which is 0.6 P.
5. With no counterweight the once-a-turn force is 1974 N, all along the stroke (2467 N with the secondary, at the outer end). With a share of ½ it is 987 N in every direction, the smallest largest value that any share can give.
6. The secondary, 493.5 N twice a turn, is the same in all three.

**Answer.** **0.600 kg**; at 45° **558 N** along and **837 N** downward; largest once-a-turn force left **1184 N**. A share of ½ would give **987 N**.

**What it means.** More than half the counterweight makes the once-a-turn shake across the stroke the larger one. With every part included, the shake along the stroke is still the larger: 1283 N, against 1184 N across.

<!-- block: D09-P003 kind: worked -->
## Worked problem 3. Two cylinders, cranks at right angles

**Given.** Two cylinders with cranks at 0° and 90°, 120 mm apart; each 1.5 kg, crank 50 mm, rod 200 mm; 1200 rev/min.

**Find.** The once-a-turn and twice-a-turn forces and couples about the middle of the engine.

**Diagram.** The two cylinders seen from above, and the arrow diagrams at α and at 2α.

Text alternative: "Seen from above, cylinder 1 is 60 mm to one side of the middle with its crank at 0°, and cylinder 2 is 60 mm to the other side with its crank at 90°. The once-a-turn arrows, at 0° and 90°, add to an arrow of length 1.414 at 45°. The twice-a-turn arrows, at 0° and 180°, cancel."

**Principle.** Add unit arrows at α for once a turn and at 2α for twice a turn; multiply each by its arm z for the couples.

**Steps.**

1. ω = 125.66 rad/s. P = 1.5 × 0.050 × 125.66² = 1184.4 N. S = 1184.4 ÷ 4 = 296.1 N. The arms are z = −60 and +60 mm.
2. Fill the table.

| Cylinder | α | z (mm) | cos α | sin α | z cos α | z sin α |
|---|---|---|---|---|---|---|
| 1 | 0° | −60 | 1 | 0 | −60 | 0 |
| 2 | 90° | 60 | 0 | 1 | 0 | 60 |

3. Once a turn: the arrows add to (1, 1), length 1.4142 at 45°. The z arrows add to (−60, 60) mm, length 84.853 mm at 135°. Force 1184.4 × 1.4142 = 1675 N. Couple 1184.4 × 0.084853 = 100.50 N·m.
4. Twice a turn: 2α = 0° and 180°, with cosines 1 and −1 and sines 0. The arrows cancel: no twice-a-turn force. z cos 2α = −60 and −60, sum −120 mm, so the couple is 296.1 × 0.120 = 35.53 N·m.
5. Neither kind is fully balanced. The once-a-turn force is not zero, so its couple of 100.5 N·m is about the middle of the engine only.

**Answer.** Once a turn: force **1675 N**, couple **100.5 N·m**. Twice a turn: force **0**, couple **35.5 N·m**. With every part included the force reaches 1685 N and the couple 118.8 N·m.

**What it means.** Cranks at right angles cancel the twice-a-turn force but not its couple.

<!-- block: D09-P004 kind: worked -->
## Worked problem 4. Three cylinders: forces cancel, couples do not

**Given.** Three cylinders, cranks at 0°, 120° and 240°, 150 mm apart; each 1.0 kg, crank 40 mm, rod 160 mm; 2000 rev/min.

**Find.** Which forces and couples cancel? Find those that do not.

**Diagram.** The arrow diagrams at α and 2α, and the same with each arrow multiplied by its arm.

Text alternative: "The once-a-turn arrows, at 0°, 120° and 240°, close into a triangle, and so do the twice-a-turn arrows, at 0°, 240° and 120°. With each arrow multiplied by its arm (−150, 0 and +150 mm) neither set closes: the once-a-turn arrows add to 259.8 mm at 210° and the twice-a-turn arrows to 259.8 mm at 150°."

**Principle.** Forces: add the arrows. Couples: add the arrows multiplied by z.

**Steps.**

1. ω = 209.44 rad/s. P = 1.0 × 0.040 × 209.44² = 1754.6 N. S = 1754.6 ÷ 4 = 438.65 N. The arms are z = −150, 0 and +150 mm.
2. Once a turn: cos α = 1, −0.5, −0.5 and sin α = 0, 0.866, −0.866. Both columns add to zero: no force. z cos α = −150, 0, −75 (sum −225) and z sin α = 0, 0, −129.9 (sum −129.9): length 259.81 mm at 210°. Couple 1754.6 × 0.25981 = 455.9 N·m.
3. Twice a turn: 2α = 0°, 240°, 120°. Both sums are zero: no force. z cos 2α = −150, 0, −75 and z sin 2α = 0, 0, 129.9: length 259.81 mm at 150°. Couple 438.65 × 0.25981 = 114.0 N·m.
4. Both forces balance; neither couple does. Because both forces are zero, these couples are the same about every plane.
5. A small force of about 0.39 N, repeating six times a turn, is left.

**Answer.** Both forces **0**; once-a-turn couple **456 N·m**; twice-a-turn couple **114 N·m**.

**What it means.** This engine does not push itself along its cylinders but it rocks end to end, once and twice a turn.

<!-- block: D09-P005 kind: practice -->
## Practice problem 1. One cylinder at 45°

**Given.** One cylinder: crank 50 mm, rod 225 mm, 1.8 kg, 900 rev/min.

**Find.** At 45°: the primary, the secondary, their sum (the short form) and the exact force. Also the exact force at each end of the stroke. Give each force with its sign: positive away from the shaft, negative toward it.

- Primary at 45°: ______ N
- Secondary at 45°: ______ N
- Short form at 45°: ______ N
- Exact force at 45°: ______ N
- Exact force at the outer end: ______ N
- Exact force at the inner end: ______ N

**Hints.**

1. n = l ÷ r; P = m r ω² with ω in rad/s.
2. cos(2 × 45°) = cos 90° = 0. For the ends of the stroke the force is P + S and −P + S.

**Full solution.** n = 4.5; ω = 94.248 rad/s; P = 1.8 × 0.050 × 94.248² = 799.44 N; S = 799.44 ÷ 4.5 = 177.65 N. At 45°: primary 799.44 × 0.70711 = 565.29 N; secondary 0; short form 565.29 N. Exact: n² cos 90° + sin⁴45° = 0.25; (n² − sin²45°)^1.5 = 87.77; F = 799.44 × (cos 45° + 0.25 ÷ 87.77) = 567.6 N, which is 2.28 N more than the short form. At the outer end +977.1 N; at the inner end −621.8 N.

**Answers.** Primary **+565 N**, secondary **0**, short form **+565 N**, exact **+568 N**; at the ends **+977 N** and **−622 N**.

**If your answer is wrong.**

- Forces about 1000 times too big: "Put r in metres."
- Forces about 91 times too big: "Change rev/min to rad/s before you square the speed."
- The same value for the short form and the exact force: "The exact force needs the full formula. Here it is 2.28 N more than the short form."
- Inner-end force positive: "At 180° the primary is negative and the secondary is positive, and the primary is the larger."

For the author: fields and marking (SSOT 3.6). Primary 565.288 N, secondary 0 N, short form 565.288 N, exact 567.565 N, outer end 977.091 N, inner end −621.785 N; atol 0.05 N; rtol 0.005, except the short form and the exact force, rtol 0.001, which tells the two apart; signs required.

<!-- block: D09-P006 kind: practice -->
## Practice problem 2. Half a counterweight

**Given.** One cylinder: crank 45 mm, rod 180 mm, 2.0 kg, 1200 rev/min, with a counterweight at 60 mm carrying half of m r.

**Find.** The counterweight mass, the once-a-turn force left along and across at 120°, and the largest once-a-turn force left in any direction. Give the two forces at 120° with their signs: along the stroke positive away from the shaft, across the stroke positive upward.

- Counterweight mass: ______ kg
- Once a turn, along at 120°: ______ N
- Once a turn, across at 120°: ______ N
- Largest once a turn, any direction: ______ N

**Hints.**

1. m_c r_c = c m r; then divide by 60 mm.
2. Along: (1 − c) P cos θ. Across: −c P sin θ.

**Full solution.** ω = 125.66 rad/s; P = 2.0 × 0.045 × 125.66² = 1421.2 N; S = 355.31 N. m_c = 0.5 × 2.0 × 45 ÷ 60 = 0.750 kg. At 120°: along 0.5 × 1421.2 × (−0.5) = −355.3 N, toward the shaft; across −0.5 × 1421.2 × 0.86603 = −615.4 N, downward; together 710.6 N. With c = ½ the once-a-turn force left is 710.6 N, half of P, at every angle. (With the secondary, −177.7 N at 120°, the short form along the stroke is −533.0 N. With every part included the force along the stroke at 120° is −532.8 N, and over a whole turn the largest force left in any direction is 1065.9 N.)

**Answers.** **0.750 kg**; **−355 N** (toward the shaft) and **−615 N** (downward); largest once-a-turn force left **711 N**.

**If your answer is wrong.**

- Across force positive (upward): "The counterweight is opposite the crank. At 120° the crank is above the line of stroke, so the counterweight is below it."
- Along force positive (away from the shaft): "cos 120° is negative."

For the author: fields and marking. Mass 0.750000 kg, atol 0.0005 kg, rtol 0.005; along −355.306 N and across −615.408 N (signs required), largest 710.612 N; atol 0.05 N, rtol 0.005.

<!-- block: D09-P007 kind: practice -->
## Practice problem 3. Four cylinders in line

**Given.** Four cylinders, cranks at 0°, 180°, 180°, 0°, 110 mm apart; each 1.2 kg, crank 45 mm, rod 160 mm; 3000 rev/min.

**Find.** (a) The once-a-turn force and couple and the twice-a-turn force and couple. (b) The same four for the cranks at 0°, 180°, 0°, 180° instead, and say what setting them at 0°, 180°, 180°, 0° removes. Give each as a size, without a sign.

| Cranks | Once-a-turn force (N) | Once-a-turn couple (N·m) | Twice-a-turn force (N) | Twice-a-turn couple (N·m) |
|---|---|---|---|---|
| (a) 0°, 180°, 180°, 0° | ______ | ______ | ______ | ______ |
| (b) 0°, 180°, 0°, 180° | ______ | ______ | ______ | ______ |

Setting the cranks as in (a) removes: the once-a-turn force / the once-a-turn couple / the twice-a-turn force / the twice-a-turn couple.

**Hints.**

1. The arms are z = −165, −55, +55 and +165 mm.
2. Twice every crank angle is 0° or 360°.

**Full solution.** ω = 314.16 rad/s; P = 1.2 × 0.045 × 314.16² = 5329.6 N; S = P ÷ (160 ÷ 45) = 1498.9 N. (a) Once a turn: cos α = 1, −1, −1, 1 adds to zero, and z cos α = −165, 55, −55, 165 adds to zero: no force, no couple. Twice a turn: all four arrows point at 0°, so the force is 4 × S = 5995.8 N. z cos 2α = −165, −55, 55, 165 adds to zero: no couple. (b) Once a turn: cos α = 1, −1, 1, −1 adds to zero, so no force. z cos α = −165, 55, 55, −165 adds to −220 mm, so the couple is 5329.6 × 0.220 = 1172.5 N·m. Twice a turn: all four arrows point at 0° again, so the force is 5995.8 N and the couple 0. So the arrangement in (a) removes the once-a-turn couple and leaves the twice-a-turn force as it was. With every part included the force in (a) reaches 6248 N.

**Answers.** (a) Once a turn: force **0**, couple **0**. Twice a turn: force **5996 N**, couple **0**. (b) Once a turn: force **0**, couple **1173 N·m**. Twice a turn: force **5996 N**, couple **0**. Removed: **the once-a-turn couple**.

**If your answer is wrong.**

- Twice-a-turn force zero: "Twice 180° is 360°: all four twice-a-turn arrows point the same way."
- A couple that is not zero in (a): "Measure z from the middle of the engine and keep the minus signs."
- Once-a-turn couple zero in (b): "The forces cancel, but multiply each arrow by its arm before you add."

**Try it in the lab.** After a correct answer, or after you show the solution, you can open this case in the Experiment.

For the author: marking. (a) Once-a-turn force 0 N and couple 0 N·m; twice-a-turn force 5995.78 N and couple 0 N·m. (b) 0 N, 1172.51 N·m, 5995.78 N, 0 N·m. atol 0.05 N and 0.05 N·m, rtol 0.005. The choice "the once-a-turn couple" is exact. The lab link appears only after a correct answer or an explicit reveal, and prints its own scale.

<!-- block: D09-P008 kind: practice -->
## Practice problem 4. Which amplitudes are zero?

**Given.** Four cylinders, cranks at 0°, 90°, 270°, 180°, 100 mm apart; each 1.0 kg, crank 40 mm, rod 150 mm; 1800 rev/min.

**Find.** For each of the four amplitudes, say whether it is zero. Type a value, as a size, for each one that is not.

| Amplitude | Choose one | If not zero, its value |
|---|---|---|
| Once-a-turn force | zero / not zero | ______ N |
| Once-a-turn couple | zero / not zero | ______ N·m |
| Twice-a-turn force | zero / not zero | ______ N |
| Twice-a-turn couple | zero / not zero | ______ N·m |

**Hints.**

1. The arms are z = −150, −50, +50 and +150 mm.
2. Twice the angles: 0°, 180°, 540° (the same as 180°) and 360° (the same as 0°).

**Full solution.** ω = 188.50 rad/s; P = 1421.2 N, S = 378.99 N. Once a turn: the arrows at 0°, 90°, 270°, 180° cancel in pairs, so no force. z cos α = −150, 0, 0, −150 (sum −300 mm) and z sin α = 0, −50, −50, 0 (sum −100 mm): length 316.23 mm at 198.4°, so the couple is 1421.2 × 0.31623 = 449.4 N·m. Twice a turn: cos 2α = 1, −1, −1, 1 adds to zero, and z cos 2α = −150, 50, −50, 150 adds to zero: no force, no couple. A force of 28.5 N, mostly four times a turn, is left.

**Answers.** Once-a-turn force **zero**, twice-a-turn force **zero**, twice-a-turn couple **zero**; once-a-turn couple **449 N·m**.

**If your answer is wrong.**

- Once-a-turn couple zero: "The arrows cancel, but check the sum after you multiply each one by its arm."

For the author: fields and marking. Three exact choices "zero / not zero" for the two forces and two couples; once-a-turn couple 449.430 N·m, atol 0.05 N·m, rtol 0.005.

<!-- section: D09-assessment route: assessment -->
# Assessment

<!-- block: D09-assessment kind: overview -->
Six questions, two for each thing you set out to learn. Answer one at a time. Ask for a hint when you need one; you can try again as often as you like. After a correct answer a short solution appears. Forces along the stroke are positive away from the shaft; forces across it are positive upward.

<!-- block: D09-P101 kind: item -->
## Question 1. Primary and secondary

One cylinder: crank 55 mm, rod 220 mm, piston mass 1.5 kg, 1000 rev/min. Find the primary and secondary amplitudes, and then, at a crank angle of 60°, the primary, the secondary and their sum (the short form), with their signs.

- P: ______ N
- S: ______ N
- Primary at 60°: ______ N
- Secondary at 60°: ______ N
- Sum at 60°: ______ N

**Hints.**

1. ω = 104.72 rad/s; n = 4.
2. The secondary uses cos 120°.

**Feedback on common slips.**

- S about 3620 N: "Divide P by n, do not multiply."
- Secondary +113 N: "Twice 60° is 120°, and cos 120° is negative."

**Short solution (after a correct answer).** P = 1.5 × 0.055 × 104.72² = 904.71 N; S = 904.71 ÷ 4 = 226.18 N. At 60°: primary 452.36 N, secondary −113.09 N, sum 339.27 N.

For the author: marking (SSOT 3.6). P 904.714 N, S 226.178 N, primary 452.357 N, secondary −113.089 N, sum 339.268 N; atol 0.05 N, rtol 0.005; sign required.

<!-- block: D09-P102 kind: item -->
## Question 2. Exact or short form?

One cylinder: crank 40 mm, rod 120 mm, 1.0 kg, 1500 rev/min. At a quarter turn (90°), find the **exact** force on the frame and the **short-form** force, with their signs, and say how far apart they are as a percentage of P.

- Exact force: ______ N
- Short-form force: ______ N
- Apart: ______ % of P (as a positive number)

**Hints.**

1. At 90° the primary is zero, so the short form is −S.
2. The exact force is F = P [ cos θ + (n² cos 2θ + sin⁴θ) ÷ (n² − sin²θ)^1.5 ].

**Feedback on common slips.**

- −329 N given as the exact force: "That is the short form. The exact force is larger here: with a short rod the difference is 2 % of P."
- About −2960 N: "S is P divided by n = 3."

**Short solution (after a correct answer).** n = 3, ω = 157.08 rad/s, P = 986.96 N, S = 328.99 N. Short form −328.99 N. Exact: n² cos 180° + sin⁴90° = −8; (n² − 1)^1.5 = 22.627; F = 986.96 × (−0.35355) = −348.94 N. Apart by 2.02 % of P.

For the author: marking. Exact −348.943 N, short form −328.987 N, atol 0.05 N, rtol 0.005; share 2.02201 %, atol 0.05 percentage points, rtol 0.005.

<!-- block: D09-P103 kind: item -->
## Question 3. A counterweight at 60°

One cylinder: crank 60 mm, rod 300 mm, 3.0 kg, 600 rev/min, with a counterweight carrying 75 % of m r. At 60°, find the once-a-turn force left along the stroke and across it, with their signs. What is the largest once-a-turn force left in any direction over a turn?

- Along at 60°: ______ N
- Across at 60°: ______ N
- Largest in any direction: ______ N

**Hints.**

1. P = 710.6 N.
2. Across: −c P sin θ. Largest: the larger of (1 − c) P and c P.

**Feedback on common slips.**

- Across about 154 N, with either sign: "Across the stroke it is the counterweight's share c, not 1 − c."
- Across +462 N: "The counterweight is opposite the crank, so here it pulls downward."

**Short solution (after a correct answer).** P = 3.0 × 0.060 × 62.832² = 710.61 N. Along (1 − 0.75) × 710.61 × 0.5 = 88.83 N; across −0.75 × 710.61 × 0.86603 = −461.6 N; largest 0.75 × 710.61 = 533.0 N.

For the author: marking. Along 88.8264 N, across −461.556 N, largest 532.959 N; atol 0.05 N, rtol 0.005; signs required.

<!-- block: D09-P104 kind: item -->
## Question 4. The best share

One cylinder: crank 50 mm, rod 200 mm, 2.0 kg, 1200 rev/min.

- (a) Which counterweight share makes the largest once-a-turn force left, in any direction, as small as possible? Share: ______ (a decimal between 0 and 1)
- And what is that largest force? ______ N
- (b) What counterweight mass at 75 mm gives that share? ______ kg

**Hints.**

1. The largest left is the larger of (1 − c) P and c P.
2. m_c r_c = c m r.

**Feedback on common slips.**

- Share 1: "A full counterweight leaves 1579 N across the stroke."

**Short solution (after a correct answer).** (a) The larger of (1 − c) P and c P is smallest when they are equal: c = ½, leaving 789.6 N. (b) m_c = 0.5 × 2.0 × 50 ÷ 75 = 0.667 kg.

For the author: marking. Share 0.5 (atol 0.005, rtol 0.005), largest 789.568 N (atol 0.05 N, rtol 0.005), mass 0.666667 kg (atol 0.0005 kg, rtol 0.005).

<!-- block: D09-P105 kind: item -->
## Question 5. Rearranging four cranks

Four cylinders, each 1.0 kg, crank 45 mm, rod 150 mm, 90 mm apart, run at 2400 rev/min. The cranks are at 0°, 180°, 0°, 180°. They are then rearranged to 0°, 180°, 180°, 0°. For both arrangements, find the once-a-turn force and couple and the twice-a-turn force and couple, and say which one the change removes.

| | Once-a-turn force (N) | Once-a-turn couple (N·m) | Twice-a-turn force (N) | Twice-a-turn couple (N·m) |
|---|---|---|---|---|
| Before | ______ | ______ | ______ | ______ |
| After | ______ | ______ | ______ | ______ |

The change removes: the once-a-turn force / the once-a-turn couple / the twice-a-turn force / the twice-a-turn couple.

**Hints.**

1. The arms are z = −135, −45, +45 and +135 mm.
2. Twice every crank angle is 0° or 360°.

**Feedback on common slips.**

- Twice-a-turn force 0: "Twice 180° is 360°: all four twice-a-turn arrows point the same way."
- Once-a-turn couple after not zero: "With 0°, 180°, 180°, 0° the z cos α values are −135, 45, −45, 135 mm: they add to 0."

**Short solution (after a correct answer).** P = 2842.4 N, S = 852.73 N. Before: once-a-turn force 0, couple 511.6 N·m; twice-a-turn force 3411 N, couple 0. After: 0, 0, 3411 N, 0. The change removes the once-a-turn couple; the twice-a-turn force stays.

For the author: marking. Before: 0, 511.640 N·m, 3410.94 N, 0. After: 0, 0, 3410.94 N, 0. atol 0.05 N and 0.05 N·m, rtol 0.005. The choice "the once-a-turn couple" is exact.

<!-- block: D09-P106 kind: item -->
## Question 6. Two cylinders, 120° apart

Two cylinders 100 mm apart, cranks at 0° and 120°; each 1.2 kg, crank 40 mm, rod 140 mm; 3000 rev/min. Find the once-a-turn force and the once-a-turn couple about the middle of the engine.

- Force: ______ N
- Couple: ______ N·m

**Hints.**

1. The two unit arrows add to one arrow of length 1, at 60°.
2. The arms are z = −50 and +50 mm.

**Feedback on common slips.**

- 9470 N: "The arrows are 120° apart: together they are only as long as one arrow, not two."
- 821 N·m: "Each cylinder is 50 mm from the middle, not 100 mm."
- 474 N·m: "The two arm arrows point different ways, so their lengths do not add to 100 mm. Add them head to tail: 86.6 mm."

**Short solution (after a correct answer).** ω = 314.16 rad/s; P = 4737.4 N. The arrows add to length 1: force 4737 N. The z arrows add to 86.6 mm: couple 4737.4 × 0.086603 = 410.3 N·m.

For the author: marking. Force 4737.41 N, atol 0.05 N, rtol 0.005; couple 410.272 N·m, atol 0.05 N·m, rtol 0.005.

<!-- section: D09-summary route: summary -->
# Recap

<!-- block: D09-summary kind: recap -->
## Recap

**The one idea.** A piston shakes along one line, once a turn and, a little, twice a turn. A rotating counterweight can only move part of that shake to the side. Several cylinders, with their cranks spread out, can cancel it.

**Formulas and when they hold.**

| Quantity | Formula | Holds when |
|---|---|---|
| Shaking force of one cylinder | F = −m a, along the stroke | exact |
| Primary, once a turn | P cos θ, with P = m r ω² | exactly the once-a-turn part of F |
| Secondary, twice a turn | S cos 2θ, with S = P ÷ n and n = l ÷ r | short form, approximate |
| Counterweight share c | left along (1 − c) P cos θ, across −c P sin θ; largest the larger of (1 − c) P and c P, least at c = ½ | once-a-turn part; the secondary is untouched |
| Engine, once a turn | force P × length of the sum of the arrows at α; couple P × length of the sum of those arrows, each times its z | z from the middle of the engine |
| Engine, twice a turn | force S × length of the sum of the arrows at 2α; couple S × length of the sum of those arrows, each times its z | as above |

**Limits of this model.** Identical cylinders in one row; the rod's own mass left out; the gas force left out, because it does not shake the frame; steady speed. The short form gets poor for short rods. V engines, radial engines and locomotives are not covered.

**Wrong ideas put right.**

- A counterweight cannot balance a piston completely.
- The twice-a-turn force is not always too small to matter.
- Primary plus secondary is not the exact force.
- Balanced forces do not mean balanced couples.
- The gas force does not shake the frame along the stroke.

**Next.** *Free undamped vibration* starts the study of how a machine on springs moves when something shakes it.

**Print.** The formula table and the one idea above make the printable sheet.
