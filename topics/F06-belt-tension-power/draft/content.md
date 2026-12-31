# Belt tension and power

<!-- meta: topic F06; SSOT revision 0.3; content version 0.1-draft; status draft, faculty review pending; T0 BLOCKED -->

<!-- Note for reviewers (not learner text): this is the Phase B lesson manuscript of `topics/F06-belt-tension-power/SSOT.md` revision 0.3, written to its six-section design (SSOT 3.1 to 3.7). Every number a learner reads was printed by `reference/f06_reference.py` (cited in the `src` comments as f06:Ln, line n of `reference/f06_reference_output.txt`; section 10 of that output, from line 253, holds the intermediate steps and the values of the common slips, and section 11, from line 290, the values added by the audit repair of 24 December 2026) or by the chapter script (`ch:Ln`, `chapters/CH05-friction-drives/reference/ch05_reference_output.txt`), and is rounded by the SSOT's rules (FM4 and 2.5: forces to 0.1 N below 1000 N and to the whole newton from 1000 N; power in W below 1000 W and in kW to two decimals from 1000 W; angles to 0.1° in sentences; belt speed to 0.01 m/s; tension ratios and the effective coefficient to three decimals). The wording is original and draft; no lecture notes or textbook were opened, and every teaching statement is `[Memory]` in the SSOT and needs faculty review. Authority: on 24 December 2026 the owner, having been told that Phase B waited on their acceptance of the specifications, instructed "resume the task and finish fully". That is the owner's go-ahead for Phase B of `docs/PARALLEL_AUTHORING.md`. It is not an item-by-item scope review, a source check or a faculty approval; T0 and every readiness gate stay BLOCKED. Each block starts with a marker comment carrying the SSOT's stable ID; markers and `src` comments are not learner text. -->

## 1. Overview

<!-- block: F06-intro.question -->
**The motor is strong enough and the belt is whole, yet it squeals and the machine slows. How much power can this belt carry before it slips, and what changes that limit?**

<!-- block: F06-intro.paragraphs -->
A motor drives a machine through a flat belt. The belt is loaded now: the machine resists, and the belt has to pull.

The belt pulls by friction. One side of the belt is tight and the other side is slack. The difference between the two tensions is what turns the machine.

Friction has a limit, so the difference has a limit too. In this topic you find that limit and see what changes it: the wrap, the initial tension, the speed of the belt and the shape of the belt.

By the end you can say whether a given load will run, and how many belts it needs.

<!-- block: F06-intro.guess -->
**Guess first.** You run the same belt faster. Can it carry more power every time?
Options: Yes, every time / No, only up to a certain speed / Speed makes no difference.

<!-- guessNote, shown after the guess -->
Write your guess down. The third activity of the experiment shows it.

<!-- block: F06-intro.figure -->
<!-- figure: F06-FIG1 -->
**Figure 1 — The loaded drive.** <!-- figure F06, learner Figure 1. Brief: Draw: the drive of Belt geometry seen along the shafts: a 200 mm motor pulley on the left, labelled "driver", and a 500 mm pulley on the right, labelled "driven", shafts 1.2 m apart, an open flat belt round both. A curved arrow on the driver marked "anticlockwise". The upper straight part, which runs onto the driver, drawn thicker and labelled "tight". The lower straight part drawn thinner and labelled "slack". Scale/units: the pulleys and distance to one scale; tension shown only as thickness here, with no numbers. Do not: no textbook figure, no copied drawing, no photograph. --> **Text alternative:** "A small motor pulley turns anticlockwise and drives a large pulley through an open belt. The upper part of the belt, running onto the motor pulley, is tight. The lower part is slack."

<!-- block: F06-intro.prior -->
- Friction and inclined plane | About to slip | On a ramp, friction holds a crate up to μ times the push between the surfaces, and no more; at that limit the crate is on the point of slipping. <!-- F01 -->
- Belt geometry and speed ratio | Angle of wrap | There you found how much of each pulley the belt covers, 165.6° of the small one, and how fast the belt runs, 9.42 m/s. <!-- F05 -->
- Skills you will use: <!-- no link --> splitting a force into two parts at right angles; sin x is nearly x for a small angle x; the exponential function e^x and its inverse ln; degrees to radians; power = force × speed.
<!-- src: f06:L6 -->

<!-- block: F06-intro.scope -->
The coefficients of friction, belt masses, speeds and tension limits in this topic are round numbers chosen for teaching. The tension limit is a given number, not the strength of a real belt. The belt is taken as perfectly flexible, running at one speed, with one coefficient of friction everywhere. Nothing here says how long a belt lasts or whether a drive is safe.

<!-- block: F06-intro.symbols -->
| Symbol | Meaning | Unit |
|---|---|---|
| T₁ | tension on the tight side | N |
| T₂ | tension on the slack side | N |
| T | tension in the belt at any point | N |
| m | mass of the belt per metre of length | kg/m |
| v | belt speed | m/s |
| T_c | centrifugal tension, m v² | N |
| T − T_c | gripping tension: the part of the tension that presses the belt on the pulley | N |
| μ | coefficient of friction between belt and pulley | — |
| 2β | angle of the V groove | ° |
| μₑ | effective coefficient: μ for a flat belt, μ/sin β for a V-belt | — |
| θ | angle of wrap (radians in formulas, degrees on screen) | rad or ° |
| ψ | angle round the wrap, measured from the slack end | rad or ° |
| Tₘₐₓ | greatest tension allowed in the belt | N |
| T₀ | initial tension: the tension in both sides before the drive is loaded | N |
| P | power carried by the belt | W or kW |
| Pₛ | slip power: the load at which the belt starts to slip | W or kW |

<!-- block: F06-intro.outcomes -->
By the end of this topic you can:
- Explain why more wrap gives more grip, use the tension ratio at the point of slipping only, say which pulley slips first, and say whether a pair of tensions is possible. <!-- LO1 -->
- Find the power a belt can carry from its tension limit, speed, wrap and mass, and how many belts a load needs. <!-- LO2 -->
- Use the initial tension to say whether a belt slips, find the range of initial tension that works, and see how the speed of the belt changes the power. <!-- LO3 -->
- Compare a V-belt with a flat belt. <!-- LO4 -->

## 2. Concepts

### Idea 1: A short piece of belt
<!-- block: F06-C1; maps to ConceptData -->
**Gist.** Look at a tiny piece of belt on the pulley. Friction makes up the difference between the pulls at its two ends.

Take a very short piece of belt that lies on the pulley. It covers a small angle.

Three things act on it. The belt on each side pulls its two ends, a little harder at the tight end. The pulley pushes it outwards. Friction from the pulley acts along the pulley's surface, towards the slack end. So it helps the weaker pull.

The two end pulls lean inwards a little. So together they press the piece onto the pulley, and the pulley pushes back.

A moving piece also needs some pull just to keep turning round the circle. That part does not press on the pulley. Only the rest does, and we call it the gripping tension, T − T_c.

Friction can give at most μ times the push. So the two end tensions can differ by at most that much.

**Equations.**
- rim push on a piece covering the small angle dψ: dN = (T − T_c) dψ
- at the point of slipping: dT = μ dN = μ (T − T_c) dψ

**Example.** A piece covering 1°, at 90° round the wrap of the drive you know: the tensions at its ends are 614.32 N and 617.38 N, a difference of 3.06 N. The pulley pushes it with 10.21 N, and friction can give 0.30 × 10.21 = 3.06 N. So this piece is at its limit. <!-- src: f06:L254 to L256 -->

**Misconception.** "The pulley pushes the belt with the whole tension." Part of the tension only carries the belt's own mass round the curve. The pulley feels the gripping part.

**Quick check.** Which end of the small piece is pulled harder?
- A. The end nearer the tight side
- B. The end nearer the slack side
- C. Both the same

Answer: A.
- Reply to A: "Right. The tension grows from the slack end to the tight end."
- Reply to B: "Friction adds to the tension as you go towards the tight side."
- Reply to C: "Then friction would have nothing to do, and the belt could not pull."

**Which side is tight.** The driving pulley drags the belt round with it. So the straight part of the belt running **onto** the driver is pulled hard: it is the **tight side**. The straight part running off the driver is the **slack side**. Reverse the motor, and the two swap over.

**Quick check.** Now the motor on the left of Figure 1 turns clockwise. Which straight part is tight?
- A. The upper part
- B. The lower part
- C. Both the same

Answer: B.
- Reply to A: "With a clockwise driver the upper part runs off it, so it is now the slack side."
- Reply to B: "Right. The lower part now runs onto the driver."
- Reply to C: "Then the belt could not turn the machine. One side must pull harder."

<!-- figure: F06-FIG2 -->
**Figure 2 — One short piece.** <!-- figure F06, learner Figure 2. Brief: Draw: the small pulley with a short piece of belt highlighted, then the same piece drawn large beside it. On the large piece, name the pull at the slack end "T" and the pull at the tight end "T + dT", drawn faint and not to scale. Then draw three forces to one scale, with a bar marked "10 N": the two end pulls added together, one arrow labelled "pull of the belt", pointing inwards and a little towards the tight end; the pulley's push "dN", 10.21 N, outwards; and friction "dF", 3.06 N, along the surface towards the slack end. The pull of the belt is 10.75 N inwards and 3.06 N towards the tight end. Under the drawing write: "These three do not cancel. The push is 0.54 N less than the inward pull. That remainder turns the moving piece round the circle." Scale/units: N. Do not: no textbook figure, no copied drawing. --> **Text alternative:** "A short piece of belt. It is pulled at both ends, a little harder at the tight end. Together the two end pulls give 10.75 N inwards and 3.06 N towards the tight end. The pulley pushes outwards with 10.21 N, and friction of 3.06 N acts towards the slack end. The 0.54 N left over inwards turns the moving piece round the circle." <!-- src: f06:L255, L297 -->

### Idea 2: Wrap multiplies grip
<!-- block: F06-C2; maps to ConceptData -->
**Gist.** Each bit of wrap multiplies the gripping tension by the same factor. More wrap gives more grip.

Go round the wrap one small piece at a time. Each piece multiplies the gripping tension by the same factor. So the factors multiply, not add.

At the point of slipping the two gripping tensions are in the ratio e^(μθ). The angle θ must be in radians. This largest possible ratio is called the **limiting ratio**.

This is a limit, not a rule for every load. With a lighter load, friction supplies less, and the ratio is smaller.

The same ratio also holds while a band slips steadily on a turning drum. The next topic uses this.

**Equations.**
- at the point of slipping: (T₁ − T_c)/(T₂ − T_c) = e^(μθ)
- at the point of slipping, at an angle ψ from the slack end: T = T_c + (T₂ − T_c) e^(μψ)

**Example.** The drive's small pulley is wrapped 165.6° and μ = 0.30. The limiting ratio of the gripping tensions is 2.380. Half that wrap allows 1.543, and twice that wrap would allow 5.666. <!-- src: f06:L7, L257 -->

<!-- M-a -->
**Misconception.** "The tight side is always e^(μθ) times the slack side." Only at the point of slipping. Also, it is the gripping tensions that are in that ratio. Here the whole tensions are in the ratio 2.272, not 2.380. <!-- src: f06:L8 -->

**Quick check.** You double the angle of wrap. What happens to the limiting ratio?
- A. It doubles
- B. It is squared
- C. It does not change

Answer: B.
- Reply to A: "The factors multiply. Doubling the wrap gives the factor twice: 2.3804 × 2.3804."
- Reply to B: "Right. From 2.380 it becomes 5.666, which is 2.3804 × 2.3804."
- Reply to C: "More wrap means more pieces, and each one multiplies the grip."
<!-- src: f06:L257 -->

**Can these two tensions happen?** Work out the ratio of the gripping tensions, (T₁ − T_c)/(T₂ − T_c), and compare it with the limiting ratio.
- Below the limiting ratio: the belt **holds**.
- Equal to it: the belt is **on the point of slipping**.
- Above it: the pair is **impossible**. The belt would slip before those tensions could arise.

A pair with T₂ at or below T_c and T₁ larger is impossible too.

**Example.** On the drive, T_c = 31.1 N. With 900 N and 500 N: (900 − 31.1)/(500 − 31.1) = 1.853, below 2.380, so the belt holds. With 900 N and 300 N: (900 − 31.1)/(300 − 31.1) = 3.231, above 2.380, so the pair is impossible. <!-- src: f06:L292, L293 -->

<!-- figure: F06-FIG3 -->
**Figure 3 — Tension round the wrap.** <!-- figure F06, learner Figure 3. Brief: Draw: the small pulley with the belt round its 165.6° of wrap. The belt's thickness grows in proportion to the tension, from 396.1 N at the slack end to 900.0 N at the tight end, with 615.8 N marked at 90°. Beside the pulley draw a short key piece of belt, as thick as the belt is drawn where the tension is 500 N, and label it "500 N". Label the two ends "slack" and "tight". Scale/units: N. Do not: no textbook figure, no copied drawing. --> **Text alternative:** "The belt round the pulley, getting thicker from the slack end to the tight end: 396.1 N at 0°, 615.8 N at 90°, 900.0 N at 165.6°." <!-- src: f06:L32, L35, L38 -->

### Idea 3: Which pulley slips first
<!-- block: F06-C3; maps to ConceptData -->
**Gist.** With the same friction on both pulleys, the pulley with the smaller angle of wrap slips first.

Both pulleys carry the same two tensions, the tight one and the slack one.

With the same μ, each pulley can hold the ratio e^(μθ) with its own wrap.

The pulley with less wrap can hold the smaller ratio. So it reaches its limit first. It decides how much the drive can carry.

On an open drive that is the small pulley. On a crossed drive both wraps are equal.

**Equations.**
- θ = the smaller of the two wraps

**Example.** Open drive: the small pulley at 165.6° holds 2.380. The large pulley at 194.4° could hold 2.767. The small one slips first. Crossed, both wraps are 213.9° and both can hold 3.065. <!-- src: f06:L18 to L21; ch:L137, L140 -->

<!-- M-d -->
**Misconception.** "The larger pulley decides when the belt slips." With the same friction on both, the wrap decides. On an open drive the larger pulley has more wrap, so it is the safer one.

**Quick check.** On the open drive, which pulley slips first?
- A. The small pulley
- B. The large pulley
- C. Both together

Answer: A.
- Reply to A: "Right. It has less wrap, so it holds the smaller ratio."
- Reply to B: "The large pulley has more wrap and could hold a larger ratio."
- Reply to C: "That happens only when the wraps are equal, as on a crossed drive."
<!-- src: f06:L18 -->

<!-- figure: F06-FIG6 -->
**Figure 4 — The two wraps.** <!-- figure F06, learner Figure 4. Brief: Draw: the drive of Figure 1 with each angle of wrap shaded with a pattern: 165.6° on the small pulley, labelled "holds 2.380", and 194.4° on the large one, labelled "holds 2.767". Do not: no textbook figure, no copied drawing. --> **Text alternative:** "The small pulley is wrapped 165.6° and can hold a ratio of 2.380. The large pulley is wrapped 194.4° and could hold 2.767. The friction is the same on both." <!-- src: f06:L18 -->

### Idea 4: The belt's own mass and the initial tension
<!-- block: F06-C4; maps to ConceptData -->
**Gist.** A moving belt needs some tension just to go round the pulley. It is set up with a tension in both sides before it is loaded.

A belt moving round a pulley must be pulled inwards to turn. This needs the tension T_c = m v², the **centrifugal tension**.

That part does not press on the pulley. So only T − T_c grips.

Before it is loaded, the belt is set up with the same tension T₀ in both sides.

Under load, the tight side stretches and the slack side shortens. If the belt keeps its length, the tight side gains about what the slack side loses. So T₀ is about half way between them. This is **approximate**.

The more initial tension, the more load the belt can carry before it slips. But the tight side also carries more, and it has a limit.

**Equations.**
- T_c = m v²
- T₀ = (T₁ + T₂)/2 (approximate)
- P = (T₁ − T₂) v, where T₁ − T₂ is the **rim pull**

**Example.** The drive's belt has a mass of 0.35 kg per metre and runs at 9.42 m/s: T_c = 31.1 N. At its limit the tight side is 900.0 N and the slack side 396.1 N. The difference, 503.89 N, times the speed, 9.4248 m/s, gives 4749 W, that is 4.75 kW. The initial tension that goes with this is 648.1 N. Leave out the belt's mass and you would wrongly get 4.92 kW. <!-- src: f06:L7 to L9; ch:L175 to L177 -->

<!-- M-c, M-e -->
**Misconception.** "Tightening a belt raises its power without limit." The tight side would pass its limit.

**Misconception.** "Centrifugal tension only pulls the belt off the pulley." It also uses part of the tension the belt is allowed to carry.

**Quick check.** A heavier belt has the same tension limit and runs at the same speed. Can it carry more or less power?
- A. More
- B. Less
- C. The same

Answer: B.
- Reply to A: "A heavier belt needs more centrifugal tension, which does not grip."
- Reply to B: "Right. More of the allowed tension goes into carrying the belt itself."
- Reply to C: "The mass changes T_c, and T_c is taken out of the gripping part."

**The range of initial tension that works.** Too little initial tension and the belt slips. Too much and the tight side passes its limit. For a load P at speed v, half the rim pull is P/(2v).
- least: T₀ = T_c + (P/(2v)) × (e^(μθ) + 1)/(e^(μθ) − 1)
- most: T₀ = Tₘₐₓ − P/(2v)

If the least is more than the most, no initial tension works.

**Example.** For 3 kW on the drive, P/(2v) = 3000/(2 × 9.425) = 159.2 N. Least: 31.09 + 159.155 × 3.3804/1.3804 = 420.8 N. Most: 900 − 159.2 = 740.8 N. <!-- src: f06:L26, L294 -->

<!-- figure: F06-FIG4 -->
**Figure 5 — Two tensions, split.** <!-- figure F06, learner Figure 5. Brief: Draw: two vertical bars to one force scale, "tight 900.0 N" and "slack 396.1 N". Split each bar into a lower part "T_c = 31.1 N" with a hatched pattern and an upper part "gripping" (868.9 N and 365.0 N) with a solid fill. Under the bars write "gripping ratio 2.380". Scale/units: N. Do not: no textbook figure, no copied drawing. --> **Text alternative:** "Two bars. The tight side is 900.0 N and the slack side 396.1 N. In each, 31.1 N carries the belt round the curve; the rest, 868.9 N and 365.0 N, grips, in the ratio 2.380." <!-- src: f06:L7, L259 -->

### Idea 5: Too fast is worse
<!-- block: F06-C5; maps to ConceptData -->
**Gist.** Power rises with speed at first, then falls. The belt's own mass is the reason.

With the tight side at its limit, the power is the rim pull times the speed. Keeping it at the limit at every speed means setting the belt again each time: the initial tension is 648.1 N at 9.42 m/s and 726.0 N at 29.28 m/s. <!-- src: f06:L296 -->

A faster belt covers more distance each second, which helps. But T_c grows with the square of the speed, which takes away grip.

At one speed the two balance and the power is greatest. There, T_c is exactly one third of the tension limit.

Faster than that, the power falls. When T_c equals the whole limit, the belt can carry nothing.

**Equations.**
- P = (Tₘₐₓ − m v²)(1 − e^(−μθ)) v, with the tight side at Tₘₐₓ
- most power: v = √(Tₘₐₓ/(3m))
- no power: v = √(Tₘₐₓ/m)

**Example.** The drive's belt, its tight side kept at 900 N: it carries the most, 10.19 kW, at 29.28 m/s, where 300.0 N goes into carrying the belt. At 50.71 m/s it carries nothing. <!-- src: f06:L10; ch:L178 -->

<!-- M-b -->
**Misconception.** "A faster belt always carries more power." Only up to the best speed.

**Quick check.** The same belt runs at 40 m/s instead of 29.28 m/s, set again so that its tight side is at the limit. What happens to the power it can carry?
- A. It rises
- B. It falls
- C. It stays the same

Answer: B.
- Reply to A: "Past the best speed, the belt's mass takes more than the extra speed gives."
- Reply to B: "Right. It falls from 10.19 kW to 7.89 kW."
- Reply to C: "The power changes with speed all the way; it has one highest point."
<!-- src: f06:L70 -->

<!-- figure: F06-FIG5 -->
**Figure 6 — Power against speed.** <!-- figure F06, learner Figure 6. Brief: Draw: a curve of power (0 to 12 kW) against belt speed (0 to 55 m/s) for the drive's belt, with the peak marked "10.19 kW at 29.28 m/s" and the end marked "no power at 50.71 m/s". Mark also 9.42 m/s, 4.75 kW. Scale/units: kW, m/s. Do not: no textbook figure, no copied drawing. --> **Text alternative:** "With the tight side kept at 900 N, the power rises from zero, reaches 10.19 kW at 29.28 m/s, then falls to zero at 50.71 m/s. At 9.42 m/s it is 4.75 kW." <!-- src: f06:L10, L63 -->

### Idea 6: A V-belt grips harder
<!-- block: F06-C6; maps to ConceptData -->
**Gist.** A V-belt is wedged into its groove, so it behaves as if friction were much larger.

A V-belt sits in a V-shaped groove and touches only its two sides.

Each side pushes on the belt at a slant. Only part of each push points outwards. So the two pushes must be larger than for a flat belt.

Friction acts on both sides, and it grows with the pushes. The belt behaves as if μ were μ/sin β, where 2β is the angle of the groove.

All the other formulas stay the same, with μₑ in place of μ.

**Equations.**
- μₑ = μ / sin β
- at the point of slipping: (T₁ − T_c)/(T₂ − T_c) = e^(μₑ θ)

**Example.** A groove of 40° turns μ = 0.30 into 0.877. On the same wrap the ratio becomes 12.626 instead of 2.380, and the same tension limit gives 7.54 kW instead of 4.75 kW. For 3 kW the belt needs at least 217.6 N of initial tension, against 420.8 N for the flat belt. <!-- src: f06:L14 to L16, L26, L263; ch:L186 to L188 -->

**Misconception.** "Use the whole groove angle in μ/sin β." Use β, which is half the groove angle.

**Quick check.** For the same load, which belt needs less initial tension?
- A. The V-belt, because wedging gives more grip
- B. The flat belt, because it covers more of the pulley
- C. Both the same

Answer: A.
- Reply to A: "Right. For 3 kW the V-belt needs 217.6 N and the flat belt 420.8 N."
- Reply to B: "Both have the same wrap here. The groove is what raises the grip."
- Reply to C: "The effective coefficient is much larger for the V-belt, so it needs less."
<!-- src: f06:L26, L263 -->

<!-- figure: F06-FIG7 -->
**Figure 7 — A V-belt in its groove.** <!-- figure F06, learner Figure 7. Brief: Draw: a cut across a V-belt in its groove of angle 2β: the two flank pushes, each at right angles to its side of the groove, labelled "14.92 N", their combined outward push labelled "10.21 N", and the angle β marked. Do not: no textbook figure, no copied drawing. --> **Text alternative:** "A V-belt in its groove. Each side pushes it with 14.92 N at a slant; together they give the same outward push of 10.21 N as a flat belt would get, so friction on the two sides is larger." <!-- src: f06:L279 -->

## 3. Experiment

<!-- block: F06-experiment.reveal -->
<!-- The guess is optional. What answers it (what to observe, "What you found", the numbers, the table, and on the graph the curve, its peak and its zero) appears after a guess, or after the learner has done what the guess is about: activities 1 and 2 completed, activity 3 with the power seen to fall as the speed went up. -->
**Until then, under More.** "What to observe, the numbers and the table appear after you make your guess, or after you have carried out the steps above."

**Until then, round the pulley (activity 1).** The straight parts are drawn as thick as their tensions. Round the pulley the belt is a dashed line, which gets its thickness only as far as the marker has been: "The belt round the pulley is drawn with its thickness as you move the marker along it, or after your guess." The whole thickness from one end to the other would answer the guess. <!-- what answers the guess waits -->

**The mark of an explored activity.** A tick on the activity's button, read out as "(explored)".

**When the belt slips.** The readouts and the drawing call the two tensions needed: "Tight side needed", "Slack side needed", "Gripping ratio needed". The drawing writes "tight needs" and "slack needs".

**Where the drawing has no tension round the wrap.** The arc is a dashed line, with: "The dashed arc has no thickness: the tension round the wrap is given only at the point of slipping."

**The graph until then.** It marks only the speeds tried: "The speeds you try are marked here.", then "Speeds tried: {power} at {v} m/s, …".

<!-- block: F06-experiment.entry -->
<!-- Design, not learner text. The lab opens on the small pulley with the belt wrapped on it, the tight and slack sides labelled and the tight side drawn thicker; no numbers, nothing moving; one instruction sentence. Controls: at most five of Play (where something moves), the activity's handle or action, Reset this, More, Next. One selector chooses the activity. The belt may be drawn moving slowly to show the direction of turning; it stops when reduced motion is asked for or the page is left. The state sentences are filled in after each action; the condition of each is in the comment before it. -->
Choose an activity: Follow the tension / Load the belt / Run it faster.

**What the lab tells you.**
- "With the tight side at {Tₘₐₓ} N the belt is on the point of slipping. The slack side is {T₂} N and the belt carries {P}." <!-- at the limit -->
- "The belt holds. The gripping tensions are in the ratio {ratio}; this wrap allows up to {limit}." <!-- holds -->
- "The belt is on the point of slipping: the ratio {ratio} has reached its limit." <!-- on the point of slipping -->
- "The belt slips. At this initial tension it can carry only {Pₛ}." <!-- slips -->
- "These tensions cannot happen on this wrap: they need a ratio of {ratio}, more than the {limit} the wrap allows. The belt would slip first." <!-- impossible pair -->
- "At {v} m/s the belt's own mass takes {T_c} N of tension, more than the {T₀} N it was set to. It cannot grip at all." <!-- no grip -->
- "With no friction or no wrap the belt cannot grip." <!-- no friction or no wrap -->
- "The belt holds, but its tight side carries {T₁} N, more than the {Tₘₐₓ} N allowed." <!-- holds over the limit -->
- "This is the best speed: the belt carries the most, {P}, when a third of the tension limit goes into carrying its own mass." <!-- most power -->
- "Faster than {v_best} m/s the belt carries less: its own mass uses up more of the tension." <!-- faster than best -->
- "At {v_0} m/s the belt's own mass takes all {Tₘₐₓ} N. It can carry nothing." <!-- no power -->
- "At {v} m/s the belt's own mass would need {T_c} N, more than the {Tₘₐₓ} N allowed. Run it slower." <!-- over the limit from its own mass -->
- "A {P} load holds for any initial tension from {T₀ least} N to {T₀ most} N." <!-- a range -->
- "No initial tension works: below {T₀ least} N the belt slips, and above {T₀ most} N its tight side passes {Tₘₐₓ} N. Use {n} belts." <!-- no range -->
- "With the belt's mass left out you would get {P₀}, {e} % too much." <!-- mass left out, shown in More -->

**If a saved case cannot be used.**
- "The tight side is the larger tension. Swap the two values."
- "Choose a {quantity} from {low} to {high} {unit}."
- "Enter a number for {quantity}." or "This file has a value the lab cannot use: {field}."
- "A belt that is not moving carries no power. Give it a speed."
- "With no friction or no wrap no tension can carry a load."
- "That point is not on the belt's arc."

### Activity 1: Follow the tension round the pulley
<!-- block: F06-A001; maps to the activity of SSOT 3.3 -->
<!-- goal: LO1, LO2 -->

**Start.** The small pulley with the belt at its limit: μ = 0.30, wrap 165.6°, 0.35 kg/m, limit 900 N, belt at 9.42 m/s. The marker is at the slack end.

**Instruction.** "Move the marker along the belt from the slack side to the tight side."

**Guess first, if you like.** (The guess sits above the drawing.) "Half way round the wrap, is the tension half way between the two ends?" Options: Yes / No, less than half way / No, more than half way. <!-- not marked -->

**What to do.**
1. Drag the marker, or step it, from the slack end towards the tight end.
2. Read the tension at the marker and watch the belt grow thicker.
3. Go all the way to the tight end.

**Exact entry, under More.** "Type the marker's angle from the slack end (0 to 165.6°)". An angle outside the wrap: "That point is not on the belt's arc." No number: "Enter a number for the angle round the wrap."

**What to observe.**
- With the flat belt: 396.1 N at the slack end, 615.8 N at 90°, 900.0 N at the tight end. A button, "Put the marker at 90°", sets the angle the marker's equal steps pass by.
- The growth is faster near the tight end: each bit of wrap multiplies.
<!-- src: f06:L32, L35, L38 -->

<!-- observation sentence -->
**What you found.** "Each bit of wrap multiplies the grip. Over 165.6° the gripping tension can grow 2.38 times, and no more." <!-- src: f06:L38 -->

**More.**
- The short piece and its three forces, as in Idea 1.
- At the point of slipping: (T₁ − T_c)/(T₂ − T_c) = e^(μθ) and T = T_c + (T₂ − T_c) e^(μψ), with T_c = 31.1 N.

| Angle from the slack end | Tension | Gripping tension | Times the slack end's gripping tension |
|---|---|---|---|
| 0° | 396.1 N | 365.0 N | 1.000 |
| 30° | 458.2 N | 427.1 N | 1.170 |
| 60° | 530.8 N | 499.8 N | 1.369 |
| 90° | 615.8 N | 584.8 N | 1.602 |
| 120° | 715.3 N | 684.2 N | 1.874 |
| 150° | 831.7 N | 800.6 N | 2.193 |
| 165.6° | 900.0 N | 868.9 N | 2.380 |

<!-- src: f06:L32 to L38 -->
- Choose the V-belt with a 40° groove: the limiting ratio becomes 12.626, the slack side 99.9 N and the power 7.54 kW. <!-- src: f06:L15, L16 -->

<!-- completion: explored after the marker has reached the tight end once; no score. Transfer: F06-P001, F06-P003, F06-P101, F06-P102 -->

### Activity 2: Load the belt
<!-- block: F06-A002; maps to the activity of SSOT 3.3 -->
<!-- goal: LO3 -->

**Start.** The same drive with no load and an initial tension of 648.1 N (approximate).

**Kept the same (under More).** "Kept the same: μ = 0.30; wraps 165.6° (small pulley) and 194.4° (large pulley); belt 0.35 kg per metre; tension limit 900 N; belt speed 9.42 m/s." <!-- src: f06:L18 -->

**Instruction.** "Raise the load until the belt slips. Then slacken the belt and try again."

**Guess first, if you like.** "With less initial tension, will the belt slip at a larger load, a smaller load or the same?" Options: Larger / Smaller / The same. <!-- not marked -->

**What to do.**
1. Step the load: 0, 1.00, 2.00, 2.50, 3.00, 3.50, 4.00, 4.50, 5.00 kW.
2. Read the two tensions and the state at each step, until the belt slips.
3. Choose the initial tension 400 N and step the load again.

**What to observe.**
- At 648.1 N of initial tension (approximate) the belt holds up to 4.50 kW and slips at 5.00 kW.
- At 400 N it holds up to 2.50 kW and slips at 3.00 kW.
<!-- src: f06:L47, L48, L52, L53 -->

<!-- observation sentence -->
**What you found.** "At 648.1 N of initial tension the belt slips at 4.75 kW. Slackened to 400 N it slips at 2.84 kW." <!-- src: f06:L58, L60; ch:L183, L185 -->

**More.**
- The two initial tensions side by side. Caption: "The tensions as the load rises, at both settings of the initial tension (approximate)".

| Load | At 648.1 N: tight / slack | State at 648.1 N | At 400 N: tight / slack | State at 400 N |
|---|---|---|---|---|
| 0 kW | 648.1 / 648.1 N | holds | 400.0 / 400.0 N | holds |
| 1.00 kW | 701.1 / 595.0 N | holds | 453.1 / 346.9 N | holds |
| 2.00 kW | 754.2 / 542.0 N | holds | 506.1 / 293.9 N | holds |
| 2.50 kW | 780.7 / 515.4 N | holds | 532.6 / 267.4 N | holds |
| 3.00 kW | 807.2 / 488.9 N | holds | 559.2 / 240.8 N | slips |
| 3.50 kW | 833.7 / 462.4 N | holds | 585.7 / 214.3 N | slips |
| 4.00 kW | 860.3 / 435.8 N | holds | 612.2 / 187.8 N | slips |
| 4.50 kW | 886.8 / 409.3 N | holds | 638.7 / 161.3 N | slips |
| 5.00 kW | 913.3 / 382.8 N | slips | 665.3 / 134.7 N | slips |

When the belt slips, the tensions shown are those the load would need.
<!-- src: f06:L40 to L57 -->
- At 3 kW and 648.1 N of initial tension (approximate) the gripping tensions are in the ratio 1.695, against a limiting ratio of 2.380. Only 100.8° of the 165.6° of wrap is needed. <!-- src: f06:L44 -->
- A 3 kW load holds, without passing 900 N, for any initial tension from 420.8 N to 740.8 N (approximate). <!-- src: f06:L26 -->

<!-- completion: explored after the belt has slipped at both settings; no score. Transfer: F06-P005, F06-P006, F06-P105 -->

### Activity 3: Run it faster
<!-- block: F06-A003; maps to the activity of SSOT 3.3 -->
<!-- goal: LO2, LO3 -->

**Start.** (On screen under the instruction.) You start at 9.42 m/s with the tight side at 900 N. At every speed the initial tension (approximate) is set again, so that the tight side is at 900 N when the belt is about to slip: 648.1 N at 9.42 m/s, 726.0 N at the best speed. (", 726.0 N at the best speed" is shown with the rest of what answers the guess.) <!-- src: f06:L296 -->

**Kept the same (under More).** "Kept the same: μ = 0.30; wraps 165.6° (small pulley) and 194.4° (large pulley); belt 0.35 kg per metre; tension limit 900 N." <!-- src: f06:L18 -->

**Instruction.** "Raise the belt speed and find where the belt carries the most power."

**Guess first, if you like.** "As the speed goes up, what does the power do?" Options: It only rises / It rises, then falls / It only falls. <!-- not marked -->

**What to do.**
1. Step the belt speed: 5, 9.42, 15, 20, 25, 29, 30, 35, 40, 45, 50, 55 m/s.
2. Watch the point move on the graph. The hold mark keeps the greatest power found.
3. Go on to the fastest speed, 55 m/s.

**What to observe.**
- 2.58 kW at 5 m/s, 4.75 kW at 9.42 m/s, 8.81 kW at 20 m/s.
- 10.19 kW at 29 m/s, 10.18 kW at 30 m/s, 7.89 kW at 40 m/s, 725 W at 50 m/s.
- At 55 m/s the belt is drawn slack, with the sentence: "At 55 m/s the belt's own mass would need 1059 N, more than the 900 N allowed. Run it slower."
<!-- src: f06:L62 to L73 -->

<!-- observation sentence -->
**What you found.** "With its tight side kept at 900 N, the belt carries most, 10.19 kW, at 29.28 m/s. Faster than that, its own mass uses up the tension." <!-- src: f06:L10 -->

**More.**
- At the best speed T_c = Tₘₐₓ/3 = 300.0 N.
- No power at 50.71 m/s, where T_c = Tₘₐₓ.
- The best speed comes from the formula v = √(Tₘₐₓ/(3m)), 29.28 m/s.
- The graph's points are also listed in a table.
<!-- src: f06:L10, L74 -->

<!-- completion: explored after a speed beyond the best has been tried and the hold mark set; no score. Transfer: F06-P002, F06-P004, F06-P106 -->

## 4. Solved problems

### Worked problem 1: How much can the drive carry?
<!-- block: F06-P001; kind worked; method M1 -->
**Problem.** The drive of Belt geometry (pulleys 200 and 500 mm, shafts 1.2 m apart, belt at 9.42 m/s) uses a flat belt of 0.35 kg per metre with μ = 0.30 on both pulleys. The belt may carry at most 900 N. (a) Which pulley slips first? (b) Find the centrifugal tension and the slack-side tension when the tight side is at its limit. (c) What power can the belt carry, and what initial tension goes with it? (d) What would you get with the belt's mass left out?

**Given.**
- wraps 165.6° (small pulley) and 194.4° (large pulley), v = 9.42 m/s
- m = 0.35 kg/m, μ = 0.30, Tₘₐₓ = 900 N

**Find.** The pulley that slips first; T_c and T₂; P and T₀; P with the mass left out and its error.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `pulley` | Slips first | choice | The small pulley | - | exact |
| `tc` | Centrifugal tension | N | 31.1 | 1 | 0.5 N + 0.2 % |
| `t2` | Slack-side tension | N | 396.1 | 1 | 0.5 N + 0.2 % |
| `p` | Power the belt can carry | kW | 4.75 | 2 | 0.005 kW + 0.5 % |
| `t0` | Initial tension (approximate) | N | 648.1 | 1 | 0.5 N + 0.2 % |
| `p0` | Power with the belt's mass left out | kW | 4.92 | 2 | 0.005 kW + 0.5 % |
| `err` | That is too high by | % | 3.6 | 1 | 0.1 + 2 % |

Options of `pulley`: The small pulley / The large pulley.

**Solution.**
1. **Wraps in radians.** Small pulley 165.6° = 2.891 rad; large 194.4° = 3.392 rad.
2. **Limits.** e^(0.30 × 2.891) = **2.380** (2.3804) and e^(0.30 × 3.392) = 2.767. The **small pulley** holds less, so it slips first.
3. **Centrifugal tension.** T_c = m v² = 0.35 × 9.42² = **31.1 N**.
4. **Slack side.** At the point of slipping (T₁ − T_c)/(T₂ − T_c) = 2.380, so T₂ = 31.1 + (900 − 31.1)/2.3804 = 31.1 + 365.0 = **396.1 N**.
5. **Power.** Rim pull 900.0 − 396.1 = 503.9 N. P = 503.89 × 9.4248 = 4749 W = **4.75 kW**.
6. **Initial tension.** T₀ = (900.000 + 396.112)/2 = 648.056 N, that is **648.1 N**. (approximate)
7. **Mass left out.** T₂ = 900/2.3804 = 378.1 N and P = (900 − 378.08) × 9.4248 = 4919 W = **4.92 kW**, which is **3.6 %** too high.

**Meaning.** The belt can carry 4.75 kW. A motor that asks for more makes it slip on the small pulley, even though the belt is whole. Compare gripping tensions: the whole tensions, 900.0 and 396.1 N, are in the ratio 2.272, not 2.380.

<!-- figure: F06-FIG8 -->
**Figure 8 — The pulley at its limit.** <!-- figure F06, learner Figure 8. Brief: Draw: the small pulley with the belt round its 165.6° of wrap, the tight side drawn thicker and labelled "tight 900.0 N", the slack side labelled "slack 396.1 N", and the rim pull 503.9 N noted beside them. Do not: no textbook figure, no copied drawing. --> **Text alternative:** "The small pulley, wrapped 165.6°. The tight side carries 900.0 N and the slack side 396.1 N, a rim pull of 503.9 N." <!-- src: f06:L7, L8; ch:L174 to L177 -->

[Open this case in the lab](/#/lab/F06/experiment) <!-- preset: F06-A001, the drive at its limit -->

### Worked problem 2: Faster, a V-belt, and several belts
<!-- block: F06-P002; kind worked; method M2, M4 -->
**Problem.** A flat belt of 0.35 kg per metre, with μ = 0.30, runs on a smaller wrap of 165.6° and may carry at most 900 N. (a) At what speed does it carry the most power, how much, and at what speed can it carry nothing? (b) A V-belt of the same mass and tension limit runs in a 40° groove on the same wrap at 9.42 m/s. Find its effective coefficient, its limiting ratio, its slack side and its power. (c) A machine needs 20 kW at 9.42 m/s. How many flat belts, and how many V-belts? The belts run side by side and share the load equally; each behaves like the single belt above.

**Given.**
- m = 0.35 kg/m, Tₘₐₓ = 900 N, μ = 0.30, wrap 165.6°
- V groove 2β = 40°, load 20 kW

**Find.** v for most power, P there, v for no power; μₑ, limiting ratio, T₂ and P for the V-belt; numbers of belts.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `vb` | Speed for the most power | m/s | 29.28 | 2 | 0.02 m/s + 0.2 % |
| `pb` | Most power | kW | 10.19 | 2 | 0.005 kW + 0.5 % |
| `v0` | Speed with no power | m/s | 50.71 | 2 | 0.02 m/s + 0.2 % |
| `me` | V-belt effective coefficient | - | 0.877 | 3 | 0.002 + 0.2 % |
| `r` | V-belt limiting ratio | - | 12.626 | 3 | 0.002 + 0.2 % |
| `t2` | V-belt slack side | N | 99.9 | 1 | 0.5 N + 0.2 % |
| `pv` | V-belt power | kW | 7.54 | 2 | 0.005 kW + 0.5 % |
| `nf` | Flat belts needed | - | 5 | 0 | exact |
| `nv` | V-belts needed | - | 3 | 0 | exact |

**Solution.**
1. **Best speed.** The power is greatest where Tₘₐₓ = 3 m v²: v = √(900/(3 × 0.35)) = **29.28 m/s**. There T_c = 300.0 N.
2. **Most power.** P = (900 − 300)(1 − 1/2.3804) × 29.277 = 10187 W = **10.19 kW**. (exact for the model)
3. **No power.** When m v² = Tₘₐₓ: v = √(900/0.35) = **50.71 m/s**.
4. **V-belt.** β = 20°, so μₑ = 0.30/sin 20° = 0.87714, that is **0.877**. The limiting ratio is e^(0.87714 × 2.89094) = **12.626**.
5. **V-belt at 9.42 m/s.** T₂ = 31.1 + 868.9/12.626 = **99.9 N**. Rim pull 900.0 − 99.9 = 800.1 N, so P = 800.09 × 9.4248 = 7541 W = **7.54 kW**, 1.59 times the flat belt's.
6. **Number of belts.** One flat belt carries 4.749 kW: 20/4.749 = 4.211, so **5** flat belts. One V-belt carries 7.541 kW: 20/7.541 = 2.652, so **3** V-belts.

**Meaning.** Round the number of belts up: part of a belt cannot be fitted, and fewer belts would slip.

**Figure of the pulley (drawn before Figure 9).** <!-- The small pulley with the flat belt at its limit, the straight parts labelled "tight" and "slack", no values. --> **Text alternative:** "The small pulley with the flat belt wrapped round it. The tight side is drawn thicker than the slack side, and the belt gets thicker round the wrap."

<!-- figure: F06-FIG9 -->
**Figure 9 — One flat belt and one V-belt.** <!-- figure F06, learner Figure 9. Brief: Draw: the flat belt's curve of power against speed, with the tight side kept at 900 N, its peak marked "10.19 kW at 29.28 m/s" and its end "no power at 50.71 m/s"; at 9.42 m/s mark two points, "flat belt 4.75 kW" and "V-belt 7.54 kW". Scale/units: kW, m/s. Do not: no textbook figure, no copied drawing. --> **Text alternative:** "The flat belt's power rises to 10.19 kW at 29.28 m/s and falls to zero at 50.71 m/s. At 9.42 m/s the flat belt carries 4.75 kW and the V-belt 7.54 kW." <!-- src: f06:L10, L14 to L16, L63; ch:L178, L186 to L188 -->

[Open this case in the lab](/#/lab/F06/experiment) <!-- preset: F06-A003, the drive at 9.42 m/s -->

### Practice problem 1: The least tensions for a load
<!-- block: F06-P003; kind practice; method M1 -->
**Problem.** A flat belt must carry 7.5 kW at 15 m/s. μ = 0.25, the wrap is 160° and the belt has a mass of 0.5 kg per metre. Find the limiting ratio, the centrifugal tension, and the least tight-side, slack-side and initial tensions that will carry the load.

**Given.**
- P = 7.5 kW, v = 15 m/s
- μ = 0.25, θ = 160°, m = 0.5 kg/m

**Find.** e^(μθ), T_c, T₂, T₁, T₀.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `r` | Limiting ratio | - | 2.010 | 3 | 0.002 + 0.2 % |
| `tc` | Centrifugal tension | N | 112.5 | 1 | 0.5 N + 0.2 % |
| `t2` | Least slack-side tension | N | 607.6 | 1 | 0.5 N + 0.2 % |
| `t1` | Least tight-side tension | N | 1108 | 0 | 0.5 N + 0.2 % |
| `t0` | Least initial tension (approximate) | N | 857.6 | 1 | 0.5 N + 0.2 % |

**Hint 1.** The rim pull is P/v. With the least tensions the belt is just on the point of slipping.

**Hint 2.** T₂ − T_c = rim pull / (e^(μθ) − 1).

**Feedback.**
- `r`: If about 2.354 × 10¹⁷: "Put the wrap in radians: 160° = 2.793 rad." Otherwise: "Work out e^(μθ) with θ in radians."
- `tc`: If 7.5 N: "Square the speed: T_c = m v²." Otherwise: "T_c = m v²."
- `t2`: If 495.1 N: "You left out the belt's mass. Add T_c to the gripping part." Otherwise: "T₂ = T_c + rim pull/(e^(μθ) − 1)."
- `t1`: If 995.1 N: "Add T_c: the tight side includes the centrifugal tension." Otherwise: "T₁ = T₂ + rim pull."
- `t0`: If 745.1 N: "Include T_c in both tensions before taking the mean." Otherwise: "T₀ = (T₁ + T₂)/2."

**Full solution.**
1. θ = 160° = 2.792527 rad. e^(0.25 × 2.792527) = 2.00999, that is **2.010**.
2. T_c = 0.5 × 15² = **112.5 N**.
3. Rim pull = 7500/15 = 500.0 N.
4. T₂ = 112.5 + 500.0/1.00999 = **607.6 N**.
5. T₁ = 607.6 + 500.0 = 1107.6 N, that is **1108 N**.
6. T₀ = (1107.6 + 607.6)/2 = **857.6 N**. (approximate)

**After a right answer.** Any less initial tension and the belt would slip. More is allowed, as long as the tight side stays within the limit. <!-- src: f06:L79, L80, L265, L266; ch:L192 to L194 -->

### Practice problem 2: V-belts for a large load
<!-- block: F06-P004; kind practice; method M4, M2 -->
**Problem.** V-belts run in grooves of 38°, with μ = 0.28 and a wrap of 150°. Each has a mass of 0.40 kg per metre, runs at 20 m/s and may carry 1.2 kN. (a) Find the effective coefficient, the limiting ratio, the centrifugal tension, the slack side and the power one belt can carry. (b) How many belts are needed for 40 kW? (c) At what speed would one belt carry the most power, how much, and at what speed none?

**Given.**
- 2β = 38°, μ = 0.28, θ = 150°
- m = 0.40 kg/m, v = 20 m/s, Tₘₐₓ = 1200 N, load 40 kW

**Find.** μₑ, limiting ratio, T_c, T₂, P per belt, number of belts; speed for most power, that power, speed for none.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `me` | Effective coefficient | - | 0.860 | 3 | 0.002 + 0.2 % |
| `r` | Limiting ratio | - | 9.503 | 3 | 0.002 + 0.2 % |
| `tc` | Centrifugal tension | N | 160.0 | 1 | 0.5 N + 0.2 % |
| `t2` | Slack-side tension | N | 269.4 | 1 | 0.5 N + 0.2 % |
| `p` | Power per belt | kW | 18.61 | 2 | 0.005 kW + 0.5 % |
| `n` | Belts needed | - | 3 | 0 | exact |
| `vb` | Speed for the most power | m/s | 31.62 | 2 | 0.02 m/s + 0.2 % |
| `pb` | Most power per belt | kW | 22.64 | 2 | 0.005 kW + 0.5 % |
| `v0` | Speed with no power | m/s | 54.77 | 2 | 0.02 m/s + 0.2 % |

**Hint 1.** μₑ = μ/sin β, where β is half the groove angle.

**Hint 2.** Number of belts = load ÷ one belt's power, rounded up. For the best speed, T_c = Tₘₐₓ/3.

**Feedback.**
- `me`: If 0.455: "Use half the groove angle: sin 19°, not sin 38°." If 0.296: "Divide by sin β, not cos β." Otherwise: "μₑ = μ/sin β."
- `r`: If 3.289: "Use half the groove angle in μₑ." If 2.081: "For a V-belt use μₑ, not μ." Otherwise: "e^(μₑ θ) with θ in radians."
- `tc`: Otherwise: "T_c = m v²."
- `t2`: If 126.3 N: "You left out the centrifugal tension." Otherwise: "T₂ = T_c + (Tₘₐₓ − T_c)/ratio."
- `p`: If 21.47 kW: "You left out the belt's mass: T_c does not grip." If 10.81 kW: "For a V-belt use μₑ, not μ." Otherwise: "P = (Tₘₐₓ − T₂) v."
- `n`: If 2: "Part of a belt cannot be fitted: round the number of belts up, not down." Otherwise: "Divide the load by one belt's power and round up."
- `vb`: If 38.73 m/s: "At the best speed T_c is a third of the limit, not a half." If 54.77 m/s: "That is the speed at which the belt carries nothing." Otherwise: "v = √(Tₘₐₓ/(3m))."
- `pb`: If 18.61 kW: "That is the power at 20 m/s, not at the best speed." Otherwise: "Put T_c = Tₘₐₓ/3 and the best speed into the power formula."
- `v0`: If 31.62 m/s: "That is the best speed. No power when m v² = Tₘₐₓ." Otherwise: "v = √(Tₘₐₓ/m)."

**Full solution.**
1. β = 19°, so μₑ = 0.28/sin 19° = 0.860035, that is **0.860**.
2. θ = 150° = 2.617994 rad. Limiting ratio e^(0.860035 × 2.617994) = **9.503**.
3. T_c = 0.40 × 20² = **160.0 N**.
4. T₂ = 160.0 + (1200 − 160.0)/9.503 = **269.4 N**. P = (1200 − 269.44) × 20 = 18611 W = **18.61 kW**.
5. Belts: 40/18.61 = 2.149, so **3** belts.
6. Best speed √(1200/(3 × 0.40)) = **31.62 m/s**; most power **22.64 kW** per belt; no power at **54.77 m/s**.

**After a right answer.** With the belt's mass left out you would get 21.47 kW per belt, 15.4 % too much. At 20 m/s the belt's mass matters. <!-- src: f06:L82 to L87, L267 to L269; ch:L195 to L200 -->

### Worked problem 3: Does it hold? The range that works
<!-- block: F06-P005; kind worked; method M3 -->
**Problem.** A flat belt of 0.35 kg per metre, with μ = 0.30 on both pulleys, runs at 9.42 m/s on a smaller wrap of 165.6° and may carry at most 900 N. It is set up with an initial tension of 648.1 N and drives a 3 kW load. (a) Does it hold, and how much of the wrap does it need? (b) In service the belt stretches and its initial tension falls to 400 N. Does it still hold 3 kW? At what load does it slip? (c) What range of initial tension carries 3 kW without the tight side passing 900 N?

**Given.**
- T₀ = 648.1 N, then 400 N; P = 3 kW
- μ = 0.30, m = 0.35 kg/m, wrap 165.6°
- v = 9.42 m/s, T_c = 31.1 N, limiting ratio 2.380, Tₘₐₓ = 900 N

**Find.** The state at each initial tension; the wrap needed; the slip power at 400 N; the least and most initial tension.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `t1` | Tight side at 648.1 N | N | 807.2 | 1 | 0.5 N + 0.2 % |
| `t2` | Slack side at 648.1 N | N | 488.9 | 1 | 0.5 N + 0.2 % |
| `r` | Gripping ratio at 648.1 N | - | 1.695 | 3 | 0.002 + 0.2 % |
| `state` | At 648.1 N the belt | choice | holds | - | exact |
| `wrap` | Wrap needed | ° | 100.8 | 1 | 0.1° + 0.2 % |
| `state400` | At 400 N the belt | choice | slips | - | exact |
| `ps` | Slip power at 400 N | kW | 2.84 | 2 | 0.005 kW + 0.5 % |
| `lo` | Least initial tension for 3 kW (approximate) | N | 420.8 | 1 | 0.5 N + 0.2 % |
| `hi` | Most initial tension for 3 kW (approximate) | N | 740.8 | 1 | 0.5 N + 0.2 % |

Options of `state` and `state400`: holds / is on the point of slipping / slips.

**Solution.**
1. **Rim pull.** The speed is 9.425 m/s, shown rounded as 9.42. 3000/9.425 = 318.3 N, and half of it is 159.155 N.
2. **Tensions.** T₁ = 648.056 + 159.155 = 807.211, so **807.2 N**, and T₂ = 648.056 − 159.155 = 488.901, so **488.9 N**.
3. **State.** (807.211 − 31.089)/(488.901 − 31.089) = **1.695**, below the limiting ratio 2.380: the belt **holds**.
4. **Wrap needed.** ln(1.6953)/0.30 = 1.7595 rad = **100.8°** of the 165.6° available.
5. **At 400 N.** T₁ = 400 + 159.155 = 559.2 N and T₂ = 400 − 159.155 = 240.8 N. The ratio (559.155 − 31.089)/(240.845 − 31.089) = 2.518 is above 2.380: the belt **slips**.
6. **Slip power.** Pₛ = 2(T₀ − T_c)(e^(μθ) − 1)/(e^(μθ) + 1) × v = 2 × (400 − 31.089) × 1.3804/3.3804 × 9.425 = 2840 W = **2.84 kW**.
7. **Least.** With the belt just on the point of slipping, T₂ = 31.089 + 318.310/1.3804 = 261.68 N and T₁ = 261.68 + 318.31 = 579.99 N, so T₀ = (579.99 + 261.68)/2 = **420.8 N**. (approximate)
8. **Most.** T₁ = T₀ + 159.2 must stay within 900 N, so T₀ = 900 − 159.2 = **740.8 N**. (approximate)

**Meaning.** 3 kW holds for any initial tension from 420.8 N to 740.8 N. The setting of 648.1 N is inside this range; 400 N is not.

**Figure of the pulley (drawn before Figure 10).** <!-- The small pulley under the 3 kW load at 648.1 N, the straight parts labelled "tight" and "slack", no values, the wrap needed shaded. --> **Text alternative:** "The small pulley with the belt under the load of part (a). The tight side is drawn thicker than the slack side. Round the pulley the belt is a dashed line: its tension there is given only at the point of slipping. The shaded sector is the wrap this load needs."

<!-- figure: F06-FIG10 -->
**Figure 10 — The range of initial tension.** <!-- figure F06, learner Figure 10. Brief: Draw: a horizontal line of initial tension from 400 to 900 N, with the range 420.8 to 740.8 N marked "holds 3 kW", and the two settings 400 N and 648.1 N marked. Scale/units: N. Do not: no textbook figure, no copied drawing. --> **Text alternative:** "A line of initial tension from 400 to 900 N. A 3 kW load holds from 420.8 N to 740.8 N. The setting 648.1 N is inside this range and 400 N is below it." <!-- src: f06:L26, L44, L53, L60, L89, L90, L264, L295; ch:L182, L185 -->

[Open this case in the lab](/#/lab/F06/experiment) <!-- preset: F06-A002, initial tension 648.1 N, load 3 kW -->

### Practice problem 3: A second drive
<!-- block: F06-P006; kind practice; method M3, M2 -->
**Problem.** A flat belt with μ = 0.35 and a wrap of 170° runs at 12 m/s. It has a mass of 0.25 kg per metre and may carry 800 N. It is set up with 500 N of initial tension and drives 2.5 kW. (a) Find the tight and slack sides. Does it hold? (b) At what load would it slip at this initial tension? (c) At what speed could it carry the most power at its limit, and how much? (d) Over what range of initial tension does it carry 2.5 kW without passing 800 N?

**Given.**
- μ = 0.35, θ = 170°, v = 12 m/s, m = 0.25 kg/m
- T₀ = 500 N, P = 2.5 kW, Tₘₐₓ = 800 N

**Find.** T₁, T₂ and the state; the slip power; the best speed and power; the least and most initial tension.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `t1` | Tight side | N | 604.2 | 1 | 0.5 N + 0.2 % |
| `t2` | Slack side | N | 395.8 | 1 | 0.5 N + 0.2 % |
| `state` | The belt | choice | holds | - | exact |
| `ps` | Slip power | kW | 5.31 | 2 | 0.005 kW + 0.5 % |
| `vb` | Speed for the most power | m/s | 32.66 | 2 | 0.02 m/s + 0.2 % |
| `pb` | Most power | kW | 11.25 | 2 | 0.005 kW + 0.5 % |
| `lo` | Least initial tension for 2.5 kW (approximate) | N | 254.3 | 1 | 0.5 N + 0.2 % |
| `hi` | Most initial tension for 2.5 kW (approximate) | N | 695.8 | 1 | 0.5 N + 0.2 % |

Options of `state`: holds / is on the point of slipping / slips.

**Hint 1.** T₁ and T₂ are T₀ plus and minus half the rim pull P/v. Compare (T₁ − T_c)/(T₂ − T_c) with e^(μθ).

**Hint 2.** Slip power = 2(T₀ − T_c)(e^(μθ) − 1)/(e^(μθ) + 1) × v. For (d), the least setting puts the belt just on the point of slipping; the most puts the tight side at 800 N.

**Feedback.**
- `t1`: If 708.3 N: "Only half the rim pull is added to T₀; the other half is taken from it." Otherwise: "T₁ = T₀ + P/(2v)."
- `t2`: If 291.7 N: "Only half the rim pull is taken from T₀." Otherwise: "T₂ = T₀ − P/(2v)."
- `state`: If slips: "The belt slips only if the ratio of the gripping tensions, T − T_c, is more than e^(μθ). Work out both before you choose." If is on the point of slipping: "The belt is on the point of slipping only if the ratio of the gripping tensions, T − T_c, equals e^(μθ) exactly. Work out both." Otherwise: "Compare the ratio of the gripping tensions with the limiting ratio."
- `ps`: If 5.73 kW: "Take T_c = m v² off the initial tension: only T₀ − T_c grips." Otherwise: "Use the slip power formula."
- `vb`: If 40.00 m/s: "At the best speed T_c is a third of the limit, not a half." If 56.57 m/s: "That is the speed with no power." Otherwise: "v = √(Tₘₐₓ/(3m))."
- `pb`: If 10.34 kW: "Use T_c = Tₘₐₓ/3 at the best speed." If 16.88 kW: "You left out the belt's mass." Otherwise: "Put T_c = Tₘₐₓ/3 into the power formula at the limit."
- `lo`: If 218.3 N: "Add T_c: only the tension above T_c grips." Otherwise: "T₀ = T_c + (P/(2v)) × (e^(μθ) + 1)/(e^(μθ) − 1)."
- `hi`: If 591.7 N: "Only half the rim pull is added to T₀ on the tight side." Otherwise: "T₀ = Tₘₐₓ − P/(2v)."

**Full solution.**
1. Rim pull 2500/12 = 208.3 N, so T₁ = 500 + 104.2 = **604.2 N** and T₂ = 500 − 104.2 = **395.8 N**.
2. T_c = 0.25 × 12² = 36.0 N. Ratio (604.2 − 36.0)/(395.8 − 36.0) = 1.579, below the limiting ratio e^(0.35 × 2.967) = 2.825: the belt **holds**. It needs only 74.8° of wrap.
3. Slip power = 2 × (500 − 36.0) × (2.8249 − 1)/(2.8249 + 1) × 12 = 5313 W = **5.31 kW**.
4. Best speed √(800/(3 × 0.25)) = **32.66 m/s**; most power **11.25 kW**. No power at 56.57 m/s.
5. Half the rim pull is 104.167 N. Least: 36.0 + 104.167 × 3.82489/1.82489 = **254.3 N**. Most: 800 − 104.2 = **695.8 N**. (approximate)

**After a right answer.** The setting of 500 N is inside this range, so the belt holds, as you found in (a). <!-- src: f06:L93 to L96, L270 to L272, L298 -->

## 5. Assessment

<!-- block: F06-assessment.rules -->
Two questions for each objective. Check your answer, ask for a hint, and try again as often as you like. A tension is accepted within 0.5 N plus 0.2 % of the answer, a power within 0.005 kW plus 0.5 %, a ratio or an effective coefficient within 0.002 plus 0.2 %, a speed within 0.02 m/s plus 0.2 %, and an angle within 0.1° plus 0.2 %. A number of belts must be exact. A choice, such as a state or a pulley, is marked on its own, apart from the numbers. <!-- the printed answer is always accepted -->

### Question 1: Possible or not?
<!-- block: F06-P101; kind item; lo LO1 -->
**Question.** A flat belt (μ = 0.30, wrap 160°, 0.2 kg/m) runs at 10 m/s. For each pair of tensions, say whether the belt holds, is on the point of slipping, or the pair is impossible.

**Given.**
- (a) 600 N and 300 N
- (b) 650 N and 290 N

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `a` | (a) 600 N and 300 N | choice | holds | - | exact |
| `b` | (b) 650 N and 290 N | choice | is impossible | - | exact |

Options of `a` and `b`: holds / is on the point of slipping / is impossible.

**Hint 1.** T_c = m v² = 20 N. Compare (T₁ − T_c)/(T₂ − T_c), not T₁/T₂.

**Hint 2.** The limiting ratio is e^(μθ) with θ in radians.

**Feedback.**
- `a`: If is on the point of slipping: "The pair is on the point of slipping only if the ratio of the gripping tensions, T − T_c on each side, equals e^(μθ). Work out both." If is impossible: "A pair is impossible only if the ratio of the gripping tensions is more than e^(μθ). Take T_c from both tensions, then compare." Otherwise: "Compare the gripping ratio with e^(μθ)."
- `b`: If holds: "Do not compare the whole tensions. Take T_c from both first, then set the ratio of what is left against e^(μθ)." If is on the point of slipping: "The pair is on the point of slipping only if the gripping ratio equals e^(μθ) exactly. Work out both to three decimals." Otherwise: "Compare the gripping ratio with e^(μθ)."

**Short solution.** θ = 2.7925 rad, limiting ratio e^(0.30 × 2.7925) = 2.311. (a) 580/280 = 2.071: holds. (b) 630/270 = 2.333: impossible; the belt would slip first. <!-- src: f06:L100 to L102, L273 -->

### Question 2: Which pulley slips first?
<!-- block: F06-P102; kind item; lo LO1 -->
**Question.** An open drive: the belt wraps 158° of the small pulley and 202° of the large one, with μ = 0.25 on both. Which pulley slips first, and what is the limiting ratio of gripping tensions for the drive?

**Given.**
- wraps 158° and 202°, μ = 0.25

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `pulley` | Slips first | choice | The small pulley | - | exact |
| `r` | Limiting ratio | - | 1.993 | 3 | 0.002 + 0.2 % |

Options of `pulley`: The small pulley / The large pulley.

**Hint 1.** Each pulley can hold e^(μθ) with its own wrap.

**Hint 2.** The one with the smaller limiting ratio slips first.

**Feedback.**
- `pulley`: If The large pulley: "Work out e^(μθ) for each pulley with its own wrap. The pulley with the smaller value slips first."
- `r`: If 2.414: "That is the large pulley's limit. The pulley with the smaller limit governs the drive." If about 1.428 × 10¹⁷: "Put the wrap in radians: 158° = 2.758 rad." Otherwise: "Use the smaller wrap, in radians."

**Short solution.** e^(0.25 × 2.758) = 1.993 for the small pulley and e^(0.25 × 3.5256) = 2.414 for the large one. The small pulley governs. <!-- src: f06:L104, L105 -->

### Question 3: The power of one belt
<!-- block: F06-P103; kind item; lo LO2 -->
**Question.** A flat belt (μ = 0.25, wrap 170°, 0.4 kg/m) runs at 15 m/s and may carry at most 1000 N. What power can it carry?

**Given.**
- μ = 0.25, θ = 170°, m = 0.4 kg/m, v = 15 m/s, Tₘₐₓ = 1000 N

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `p` | Power | kW | 7.15 | 2 | 0.005 kW + 0.5 % |

**Hint 1.** T_c = m v². At the limit T₂ = T_c + (Tₘₐₓ − T_c)/e^(μθ).

**Hint 2.** P = (T₁ − T₂) v.

**Feedback.**
- `p`: If 7.86 kW: "You left out the belt's mass: T_c = 90 N does not grip." If 13.65 kW: "You multiplied all of Tₘₐₓ − T_c by the speed. The slack side grips with some tension too: find T₂ from the ratio first." Otherwise: "Find T_c, then T₂, then (Tₘₐₓ − T₂) v."

**Short solution.** T_c = 90 N, limiting ratio 2.0996, T₂ = 90 + (1000 − 90)/2.0996 = 523.4 N, P = (1000 − 523.41) × 15 = 7149 W = 7.15 kW. <!-- src: f06:L107 to L109, L274 -->

### Question 4: How many belts?
<!-- block: F06-P104; kind item; lo LO2 -->
**Question.** One flat belt (μ = 0.30, wrap 165°, 0.3 kg/m, 12 m/s) may carry at most 1500 N. (a) What power can one belt carry? (b) How many such belts, side by side and sharing the load equally, are needed for 12 kW?

**Given.**
- μ = 0.30, θ = 165°, m = 0.3 kg/m, v = 12 m/s, Tₘₐₓ = 1500 N, load 12 kW

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `p` | (a) Power of one belt | kW | 10.11 | 2 | 0.005 kW + 0.5 % |
| `n` | (b) Belts needed | - | 2 | 0 | exact |

**Hint 1.** Find one belt's power at its limit first.

**Hint 2.** Belts = 12 kW ÷ one belt's power, rounded up.

**Feedback.**
- `p`: If 10.41 kW: "Include the centrifugal tension m v²: that part of the tension does not grip." Otherwise: "(Tₘₐₓ − m v²)(1 − e^(−μθ)) v."
- `n`: If 1: "Part of a belt cannot be fitted: round the number of belts up, not down." Otherwise: "Divide the load by one belt's power and round up."

**Short solution.** One belt carries 10.11 kW. 12/10.11 = 1.187, so 2 belts. <!-- src: f06:L110, L112, L113 -->

### Question 5: Holding, slipping and the range
<!-- block: F06-P105; kind item; lo LO3 -->
**Question.** A flat belt (μ = 0.30, wrap 160°, 0.3 kg/m, 10 m/s) is set up with 450 N of initial tension. (a) Does it hold a 3 kW load? (b) At what load does it slip? (c) The belt may carry at most 700 N. Over what range of initial tension does it carry 3 kW?

**Given.**
- μ = 0.30, θ = 160°, m = 0.3 kg/m, v = 10 m/s, T₀ = 450 N
- for (c): Tₘₐₓ = 700 N, load 3 kW

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `a` | (a) At 3 kW the belt | choice | holds | - | exact |
| `ps` | (b) Slip power | kW | 3.33 | 2 | 0.005 kW + 0.5 % |
| `lo` | (c) Least initial tension | N | 408.8 | 1 | 0.5 N + 0.2 % |
| `hi` | (c) Most initial tension | N | 550.0 | 1 | 0.5 N + 0.2 % |

Options of `a`: holds / is on the point of slipping / slips.

**Hint 1.** T₁ = T₀ + P/(2v) and T₂ = T₀ − P/(2v).

**Hint 2.** Slip power = 2(T₀ − T_c)(e^(μθ) − 1)/(e^(μθ) + 1) × v. For (c), the least setting puts the belt just on the point of slipping; the most puts the tight side at 700 N.

**Feedback.**
- `a`: If slips: "Add only half the rim pull to T₀ and take half from it, take T_c from each, and set the ratio of what is left against e^(μθ)." If is on the point of slipping: "The belt is on the point of slipping only if the ratio of the gripping tensions equals e^(μθ) exactly. Work out both." Otherwise: "Compare the gripping ratio with e^(μθ)."
- `ps`: If 3.56 kW: "Take T_c = m v² off the initial tension: only T₀ − T_c grips." If 1.66 kW: "Both sides change, so the rim pull is twice (T₀ − T_c)(e^(μθ) − 1)/(e^(μθ) + 1)." Otherwise: "Use the slip power formula."
- `lo`: If 378.8 N: "Add T_c: only the tension above T_c grips." Otherwise: "T₀ = T_c + (P/(2v)) × (e^(μθ) + 1)/(e^(μθ) − 1)."
- `hi`: If 400.0 N: "Only half the rim pull is added to T₀ on the tight side." Otherwise: "T₀ = Tₘₐₓ − P/(2v)."

**Short solution.** (a) T₁ = 450 + 150 = 600 N, T₂ = 450 − 150 = 300 N, ratio 570/270 = 2.111 < 2.311: holds. (b) 2 × (450 − 30) × 1.3112/3.3112 × 10 = 3326 W = 3.33 kW. (c) Least 30 + 150 × 3.3112/1.3112 = 408.8 N; most 700 − 150 = 550.0 N. <!-- src: f06:L114 to L116, L275, L299, L300 -->

### Question 6: The speed of most power
<!-- block: F06-P106; kind item; lo LO3 -->
**Question.** A flat belt (μ = 0.30, wrap 170°, 0.5 kg/m) may carry at most 1200 N. At what speed does it carry the most power, and how much?

**Given.**
- μ = 0.30, θ = 170°, m = 0.5 kg/m, Tₘₐₓ = 1200 N

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `v` | Speed | m/s | 28.28 | 2 | 0.02 m/s + 0.2 % |
| `p` | Most power | kW | 13.34 | 2 | 0.005 kW + 0.5 % |

**Hint 1.** The most power comes when T_c = Tₘₐₓ/3.

**Hint 2.** v = √(Tₘₐₓ/(3m)).

**Feedback.**
- `v`: If 34.64 m/s: "At the best speed T_c is a third of the limit, not a half." If 48.99 m/s: "That is the speed at which the belt carries nothing." Otherwise: "v = √(Tₘₐₓ/(3m))."
- `p`: If 12.25 kW: "Use T_c = Tₘₐₓ/3 at the best speed." If 20.00 kW: "You left out the belt's mass." Otherwise: "(Tₘₐₓ − T_c)(1 − e^(−μθ)) v at that speed."

**Short solution.** v = √(1200/(3 × 0.5)) = 28.28 m/s, T_c = 1200/3 = 400 N, P = 13.34 kW. <!-- src: f06:L117, L118, L276 -->

### Question 7: What the groove does
<!-- block: F06-P107; kind item; lo LO4 -->
**Question.** A V-belt runs in a groove of 40°, with μ = 0.25 and a wrap of 150°. Find its effective coefficient and its limiting ratio. How many times is that the limiting ratio of a flat belt with the same μ and wrap?

**Given.**
- 2β = 40°, μ = 0.25, θ = 150°

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `me` | Effective coefficient | - | 0.731 | 3 | 0.002 + 0.2 % |
| `rv` | Limiting ratio, V-belt | - | 6.778 | 3 | 0.002 + 0.2 % |
| `times` | Times the ratio of a flat belt with the same μ and wrap | - | 3.522 | 3 | 0.002 + 0.2 % |

**Hint 1.** β is half the groove angle: 20°.

**Hint 2.** μₑ = μ/sin β; ratio e^(μₑ θ). The flat belt's ratio is e^(μθ).

**Feedback.**
- `me`: If 0.389: "Use half the groove angle: sin 20°, not sin 40°." If 0.266: "Divide by sin β, not cos β." Otherwise: "μ/sin β."
- `rv`: If 2.768: "Use half the groove angle in μₑ." If 2.007: "Divide by sin β, not cos β." If 1.924: "That is the flat belt's ratio." Otherwise: "e^(μₑ θ)."
- `times`: If 0.284: "Divide the V-belt's ratio by that of the flat belt with the same μ and wrap, not the other way round." If 2.924: "That compares the coefficients. Compare the ratios." Otherwise: "Divide the two ratios."

**Short solution.** μₑ = 0.25/sin 20° = 0.73095. V-belt: e^(0.73095 × 2.61799) = 6.7776. Flat belt with the same μ and wrap: e^(0.25 × 2.61799) = 1.9242. 6.7776/1.9242 = 3.522 times. <!-- src: f06:L120, L121, L277 -->

### Question 8: V-belts for a machine
<!-- block: F06-P108; kind item; lo LO4 -->
**Question.** V-belts in 36° grooves (μ = 0.30, wrap 160°, 0.25 kg/m, 18 m/s) may each carry 700 N. How much power can one belt carry, and how many are needed for 25 kW?

**Given.**
- 2β = 36°, μ = 0.30, θ = 160°, m = 0.25 kg/m, v = 18 m/s, Tₘₐₓ = 700 N, load 25 kW

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `p` | Power of one belt | kW | 10.40 | 2 | 0.005 kW + 0.5 % |
| `n` | Belts needed | - | 3 | 0 | exact |

**Hint 1.** μₑ = 0.30/sin 18°.

**Hint 2.** Find one belt at its limit, then round the number of belts up.

**Feedback.**
- `p`: If 11.76 kW: "Include T_c = 81 N." If 8.46 kW: "Use half the groove angle: sin 18°, not sin 36°." If 6.32 kW: "For a V-belt use μₑ, not μ." Otherwise: "(Tₘₐₓ − m v²)(1 − e^(−μₑ θ)) v."
- `n`: If 2: "Part of a belt cannot be fitted: round the number of belts up, not down." Otherwise: "Divide the load by one belt's power and round up."

**Short solution.** μₑ = 0.30/sin 18° = 0.97082; limiting ratio e^(0.97082 × 2.79253) = 15.045; one belt (700 − 81) × (1 − 1/15.045) × 18 = 10401 W = 10.40 kW; 25/10.40 = 2.404, so 3 belts. <!-- src: f06:L122 to L127, L278 -->

## 6. Recap

<!-- block: F06-summary.ideas -->
**Take away.** Wrap multiplies grip: the ratio of the gripping tensions can reach the limiting ratio e^(μθ) and no further. That limit, not the motor, decides what the belt can carry.

- The belt pulls by the difference between its tight and slack sides. The tight side runs onto the driver.
- Only the gripping tension, T − T_c, presses the belt on the pulley.
- With the same friction on both pulleys, the one with the smaller wrap slips first.
- More initial tension carries more load, up to the tension limit.
- There is one speed of most power.
- A V-belt grips harder than a flat belt.

<!-- block: F06-summary.formulas -->
| Quantity | Formula | Condition |
|---|---|---|
| Limiting ratio | (T₁ − T_c)/(T₂ − T_c) = e^(μθ) | at the point of slipping only, or while slipping steadily; θ in rad; with the same μ on both pulleys the smaller wrap governs |
| Centrifugal tension | T_c = m v² | m in kg/m |
| V-belt | μ → μ / sin β | 2β the groove angle |
| Power | P = (T₁ − T₂) v | any load |
| Power at a limit | P = (Tₘₐₓ − m v²)(1 − e^(−μθ)) v | tight side at Tₘₐₓ |
| Best and no-power speeds | v = √(Tₘₐₓ/(3m)); v = √(Tₘₐₓ/m) | tight side kept at Tₘₐₓ at every speed; exact for a perfectly flexible belt |
| Initial tension | T₀ = (T₁ + T₂)/2 | approximate: a belt that keeps its length |
| Slip power at T₀ | 2(T₀ − T_c)(e^(μθ) − 1)/(e^(μθ) + 1) × v | below it the belt holds |
| Range of T₀ for a load | from T_c + (P/(2v)) × (e^(μθ) + 1)/(e^(μθ) − 1) up to Tₘₐₓ − P/(2v) | none when the least is more than the most |

<!-- block: F06-summary.mistakes -->
| Wrong idea | Right idea |
|---|---|
| The tight side is always e^(μθ) times the slack side. | Only at the point of slipping, and for the gripping tensions. |
| A faster belt always carries more power. | Only up to the best speed. |
| Tightening a belt raises its power without limit. | The tight side must stay within its limit. |
| The larger pulley decides when the belt slips. | With the same friction on both pulleys, the smaller wrap decides. |
| Centrifugal tension only pulls the belt off the pulley. | It also uses part of the tension the belt is allowed to carry. |

<!-- block: F06-summary.limits -->
This topic treats a perfectly flexible belt with one coefficient of friction everywhere and a given tension limit. The initial tension rule is approximate. Nothing here covers creep, the belt's strength, heat or life, or whether a drive is safe.

<!-- block: F06-summary.recall -->
- When do the gripping tensions have the ratio e^(μθ), and, with the same friction on both pulleys, which reaches it first? *At the point of slipping (or while slipping steadily); the pulley with the smaller wrap.* <!-- LO1 -->
- How do you find the number of belts? *Find the power of one belt at its limit, divide the load by it and round up.* <!-- LO2 -->
- Why is there a speed of most power? *With the tight side kept at its limit, speed helps, but T_c = m v² takes more of the tension; the best speed puts T_c at a third of the limit.* <!-- LO3 -->
- What does a V-groove do? *It makes the belt behave as if μ were μ/sin β, with 2β the groove angle.* <!-- LO4 -->

<!-- block: F06-summary.glossary -->
| In plain words | Name in engineering |
|---|---|
| how much of the pulley the belt covers | angle of wrap, θ |
| the straight part running onto the driver, pulled harder | tight side, tension T₁ |
| the straight part running off the driver | slack side, tension T₂ |
| the difference that turns the machine | rim pull, T₁ − T₂ |
| the tension that only keeps the moving belt on its curve | centrifugal tension, T_c |
| the part of the tension that presses on the pulley | gripping tension, T − T_c |
| the tension in both sides before any load | initial tension, T₀ |
| the largest ratio of gripping tensions the wrap can hold | limiting ratio, e^(μθ) |
| the belt sliding on the pulley | slip |
| the load at which sliding starts | slip power, Pₛ |
| the friction a belt in a groove behaves as if it had | effective coefficient, μₑ |

<!-- block: F06-summary.next -->
- Next: **Brakes and dynamometers**. It uses this ratio for a band brake. Coming soon. <!-- F07 -->
- Later: **Chain drives**. Coming soon. <!-- F08 -->
- Back: **Belt geometry and speed ratio**, <!-- F05 --> for the wraps and the belt speed.
<!-- printable sheet: the formula table and the take-away -->
