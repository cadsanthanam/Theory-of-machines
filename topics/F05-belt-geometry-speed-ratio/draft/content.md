# Belt geometry and speed ratio

<!-- meta: topic F05; SSOT revision 0.3; content version 0.1-draft; status draft, faculty review pending; T0 BLOCKED -->

<!-- Note for reviewers (not learner text): this is the Phase B lesson manuscript of `topics/F05-belt-geometry-speed-ratio/SSOT.md` revision 0.3, written to its six-section design (SSOT 3.1 to 3.7). Every number a learner reads was printed by `reference/f05_reference.py` (cited in src comments as f05:Ln, line n of `reference/f05_reference_output.txt`; sections 10 and 11 of that output hold the intermediate steps and the values of the common slips) or by the chapter script (`ch:Ln`, `chapters/CH05-friction-drives/reference/ch05_reference_output.txt`), and is rounded by the SSOT's rules (2.5: the belt-line angle to 0.01°; wraps to 0.1° in sentences and 0.01° in tables; sizes to 0.1 mm, or 0.01 mm where two are compared or added; belt lengths to 0.001 m; a difference of two lengths to 0.01 mm below 10 mm and 0.1 mm from there; shaft speeds to 0.1 rev/min; belt speed to 0.01 m/s; the velocity ratio to three decimals, four in written answers). The wording is original and draft; no lecture notes or textbook were opened, and every teaching statement is `[Memory]` in the SSOT and needs faculty review. Authority: on 24 December 2026 the owner, having been told that Phase B waited on their acceptance of the specifications, instructed "resume the task and finish fully". That is the owner's go-ahead for Phase B of `docs/PARALLEL_AUTHORING.md`. It is not an item-by-item scope review, a source check or a faculty approval; T0 and every readiness gate stay BLOCKED. Each block starts with a marker comment carrying the SSOT's stable ID; markers and `src` comments are not learner text. Audit repair of 24 December 2026 applied (SSOT change log). -->

## 1. Overview

<!-- block: F05-intro.question -->
**Two shafts are 1.2 m apart. How long a belt do you order, how fast does the second shaft turn, and which way?**

<!-- block: F05-intro.paragraphs -->
An electric motor often drives a machine through a flat belt. One pulley sits on the motor shaft and one on the machine shaft. The belt runs round both.

Before you fit it you need three answers: how long the belt must be, how fast the machine will turn, and which way.

All three come from the shape of the belt. It has two straight parts and two curved parts. The straight parts just touch the pulleys.

You will also learn how much of each pulley the belt covers. That matters later, when the belt has to pull a load.

<!-- block: F05-intro.guess -->
**Guess first.** An open flat belt joins a small pulley to a large one (open means the belt does not cross itself). Does it cover more than half of the small pulley, less than half, or exactly half?

<!-- guessNote, shown after the guess -->
Write your guess down. The first activity of the experiment shows it.

<!-- block: F05-intro.figure -->
<!-- figure: F05-FIG1 -->
**Figure 1 — The drive.** <!-- figure F05, learner Figure 1. Brief: Draw: two pulleys seen along their shafts, a small one of 200 mm diameter on the left, labelled "driver (motor)", and a large one of 500 mm diameter on the right, labelled "driven (machine)". An open flat belt round both. A dimension line between the two centres marked "1.2 m". A curved arrow on the driver labelled "900 rev/min anticlockwise". No arrow on the driven pulley. Scale/units: the two diameters and the centre distance to one scale. Do not: no textbook figure, no copied drawing, no photograph. --> **Text alternative:** "A small motor pulley and a large machine pulley, 1.2 m apart, joined by an open belt. The motor turns anticlockwise at 900 revolutions per minute."

<!-- block: F05-intro.prior -->
<!-- route: G01 -->
- Gear terminology and ratio | Velocity ratio | There you wrote the velocity ratio as ω₂/ω₁, driven over driver, with a minus sign when the two shafts turn opposite ways. A belt does the same job as a pair of gears, but the shafts can be far apart. Here the same ratio is also called the speed ratio.
<!-- no link -->
- Skills you will use: a tangent is at right angles to the radius where it touches; arc length is radius times angle in radians; degrees to radians; Pythagoras' rule; rev/min to rad/s; rim speed is angular speed times radius.

<!-- block: F05-intro.scope -->
The pulley sizes, speeds, belt thickness and slip in this topic are round numbers chosen for teaching. The belt is taken as tight and straight between the pulleys. Its length is measured on the pulley surfaces, as for a thin belt. Its thickness is used only for the speed and for the length of its middle line. The slip is a given percentage, not a prediction. Nothing here says how much a belt can pull or how long it lasts.

<!-- block: F05-intro.symbols -->
| Symbol | Meaning | Unit |
|---|---|---|
| d₁, d₂ | diameters of the driving and the driven pulley | mm |
| r, R | radius of the smaller and of the larger pulley | mm |
| C | centre distance: the distance between the two shaft centres | mm |
| γ | belt-line angle: the angle between a straight part of the belt and the line joining the centres | ° or rad |
| θ | angle of wrap: the angle of a pulley that the belt covers | ° or rad |
| θ₁, θ₂ | angle of wrap on the driving and on the driven pulley | ° or rad |
| L | length of the belt, measured on the pulley surfaces | m |
| L(C) | the exact belt length worked out with the shafts C apart | m or mm |
| t | belt thickness | mm |
| s | total slip between the two pulleys; in a formula write it as a fraction (3 % is 0.03) | % |
| ω₁, ω₂ | angular speeds of driver and driven pulley, anticlockwise positive | rad/s |
| n₁, n₂ | the same speeds | rev/min |
| ω₂/ω₁ | velocity ratio, or speed ratio: driven speed over driver speed, with its sign | — |
| v | rim speed of the driving pulley; the belt speed if the belt were thin | m/s |

<!-- block: F05-intro.outcomes -->
By the end of this topic you can:
<!-- outcome LO1 -->
- Find the speed and the direction of the driven pulley for an open or a crossed belt, with and without belt thickness and a stated slip.
<!-- outcome LO2 -->
- Find how much of each pulley an open or a crossed belt covers, and say which pulley has the smaller angle of wrap.
<!-- outcome LO3 -->
- Calculate the exact belt length for an open and a crossed belt, and say how far the short formula is from it.
<!-- outcome LO4 -->
- Find the centre distance for a belt of a given length, and recognise when no centre distance exists because the pulleys would touch.

## 2. Concepts

### Idea 1: Where the belt leaves the pulley
<!-- block: F05-C1; maps to ConceptData -->
**Gist.** A straight part of the belt just touches each pulley. So it is at right angles to the radius where it touches.

**Predict first.** Which belt leaves the pulleys at a steeper angle, open or crossed?

A belt is **open** when its straight parts do not cross. It is **crossed** when they cross between the pulleys.

Draw a line from the centre of the small pulley, parallel to one straight part. Together with the line of centres it makes a right-angled triangle.

The long side of the triangle is the centre distance C. The short side is R − r for an open belt. It is R + r for a crossed belt.

The angle γ of this triangle is the angle between a straight part and the line of centres. We call it the **belt-line angle**. It fixes everything else. Each straight part has the length of the third side, C cos γ.

**Equations.**
- open: sin γ = (R − r) / C
- crossed: sin γ = (R + r) / C
- each straight part = C cos γ

**Example.** Pulleys of 200 mm and 500 mm, centres 1.2 m. Open: sin γ = (250 − 100)/1200 = 0.125, so γ = 7.18°. Crossed: sin γ = (250 + 100)/1200 = 0.2917, so γ = 16.96°. <!-- src: f05:L7, L17, L446, L449; ch:L137, L140 -->

**Misconception.** "The short side of the triangle is always R − r." For a crossed belt the straight part passes between the pulleys, so the two radii add.

**Quick check.** For a crossed belt, which is the short side of the triangle?
- A. R − r
- B. R + r
- C. C

Answer: B.
- Reply to A: "That is the open belt. A crossed belt passes between the pulleys."
- Reply to B: "Right. The two radii point to opposite sides of the belt, so they add."
- Reply to C: "C is the long side, the one between the two centres."

<!-- figure: F05-FIG2 -->
**Figure 2 — The triangle on the drive.** <!-- figure F05, learner Figure 2. Brief: Draw: the drive of this topic (pulleys of 200 mm and 500 mm, shafts 1.2 m apart) twice, open and crossed, side by side. In each, the line of centres, the radius to each touching point, and the parallel line from the small pulley's centre, making a right-angled triangle. Label "C", "R − r" (open), "R + r" (crossed) and "γ", with the right angle marked. Scale/units: one length scale. Do not: no textbook figure, no copied drawing. --> **Text alternative:** "On each drive a right-angled triangle. Its long side is the centre distance. Its short side is the difference of the radii for the open belt and their sum for the crossed belt."

### Idea 2: How much of each pulley the belt covers
<!-- block: F05-C2; maps to ConceptData -->
**Gist.** The straight parts are tilted, and the tilt sets how much of each pulley the belt covers.

**Predict first.** Does the belt cover half of each pulley?

The **angle of wrap** is the angle of the pulley that the belt touches. Half a turn is 180°.

The straight parts are tilted by γ. So each curved part is shorter or longer than half a turn by 2γ.

On an open drive the small pulley loses 2γ and the large pulley gains it. The two wraps always add to 360°.

On a crossed drive both pulleys gain 2γ. Both wraps are equal and more than half a turn.

**Equations.** Angles in radians.
- open: small θ = π − 2γ, large θ = π + 2γ
- crossed: both θ = π + 2γ

**Example.** The open drive: the small pulley is wrapped 165.6° and the large one 194.4°. Crossed: each is wrapped 213.9°. <!-- src: f05:L8, L18; ch:L137, L140 -->

<!-- M-a -->
**Misconception.** "The belt covers half of each pulley." That is true only for an open belt on two equal pulleys.

**Quick check.** On the open drive, how much of the small pulley does the belt cover?
- A. Exactly half
- B. Less than half
- C. More than half

Answer: B.
- Reply to A: "Half is right only for equal pulleys. Here the straight parts are tilted."
- Reply to B: "Right: 165.6°, a little less than 180°."
- Reply to C: "That is the large pulley. It has 194.4°."
<!-- src: f05:L8 -->

<!-- figure: F05-FIG3 -->
**Figure 3 — The wraps.** <!-- figure F05, learner Figure 3. Brief: Draw: the same open and crossed drives, with each angle of wrap as a shaded sector and its value beside it: 165.6° and 194.4° (open), 213.9° on both (crossed). Scale/units: angles in degrees. Do not: no textbook figure; shading with a pattern and a label, never colour alone. --> **Text alternative:** "Open belt: 165.6° of the small pulley and 194.4° of the large one are covered. Crossed belt: 213.9° of each." <!-- src: f05:L8, L18 -->

### Idea 3: How long the belt is
<!-- block: F05-C3; maps to ConceptData -->
**Gist.** Add the two straight parts and the two curved parts.

**Predict first.** Is a crossed belt longer, shorter or the same as an open one?

Each straight part is C cos γ long. Each curved part is the pulley's radius times its angle of wrap in radians.

Their sum is the **exact** length of a thin, tight belt. It is measured on the pulley surfaces.

A real belt has a thickness t. Its **middle line** runs half a thickness outside each pulley. On an open belt the straight parts do not change. Each curved part now has a radius t/2 larger. The two wraps add to a full turn, 2π. So the middle line is π × t longer than the length on the pulleys.

There is also a **short formula**. It is only approximate. It is always a little short, except for equal pulleys on an open belt, where it is exact.

The short formula is good when the shafts are far apart compared with the pulleys. With the shafts close together, a crossed belt can be centimetres longer than it says.

**Equations.** γ in radians.
- open, exact: L = 2C cos γ + π(R + r) + 2γ(R − r)
- crossed, exact: L = 2C cos γ + (π + 2γ)(R + r)
- short formula, approximate: L ≈ 2C + π(R + r) + (R ∓ r)²/C, minus for open, plus for crossed
- middle line of an open belt: L + π t

**Example.** The open drive: two straight parts of 1190.59 mm and curved parts of 289.09 mm and 848.06 mm make 3518.33 mm, so L = 3.518 m. The crossed belt is 84.1 mm longer. The short formula is 0.02 mm short for the open belt and 0.74 mm short for the crossed one. With the shafts only 400 mm apart it is 26.9 mm short for the crossed belt. The open belt is 5 mm thick: its middle line is π × 5 = 15.7 mm longer, 3.534 m. <!-- src: f05:L9, L10, L11, L20, L26, L67, L446; ch:L138, L141, L142, L156 -->

<!-- M-b -->
**Misconception.** "A crossed belt is the same length as an open one." It wraps more of each pulley and it is longer.

<!-- M-e -->
**Misconception.** "The short formula gives the exact length." It is approximate. Check it when the shafts are close.

**Quick check.** Same pulleys, same shafts. You change the open belt to a crossed one. What happens to the length needed?
- A. It grows
- B. It shrinks
- C. It stays the same

Answer: A.
- Reply to A: "Right. Here it grows from 3.518 m to 3.602 m."
- Reply to B: "A crossed belt covers more of both pulleys, so it needs more length."
- Reply to C: "The straight parts and the curved parts both change."
<!-- src: f05:L10, L20 -->

<!-- figure: F05-FIG4 -->
**Figure 4 — The belt unrolled.** <!-- figure F05, learner Figure 4. Brief: Draw: the four parts of the open belt laid end to end against a ruler marked in metres: straight part 1, the curve on the driver, straight part 2, the curve on the driven pulley. Number the parts 1 to 4 and give each a different pattern. Mark the end at 3518.33 mm, that is 3.518 m. Scale/units: m. Do not: no textbook figure, no copied drawing. --> **Text alternative:** "The belt laid straight against a ruler: parts of 1190.59 mm, 289.09 mm, 1190.59 mm and 848.06 mm, ending at 3518.33 mm, that is 3.518 m." <!-- src: f05:L31 to L34 -->

### Idea 4: How fast the driven pulley turns
<!-- block: F05-C4; maps to ConceptData -->
**Gist.** A thin belt that does not slip moves at one speed all round, and each pulley's rim moves with it.

**Predict first.** Which pulley turns faster, the large one or the small one?

Rim speed is angular speed times radius. If the belt is thin and does not slip, both rims have the belt's speed.

So the small pulley must turn faster than the large one.

A thick belt runs on a slightly bigger circle. Measure to the middle of the belt: use d + t for each diameter.

A real belt also slips a little. A **slip** of 3 % means the driven pulley turns 3 % slower. In this topic the slip is a given number.

**Equations.**
- thin belt, no slip: size of ω₂/ω₁ = d₁/d₂
- with thickness and slip: size of ω₂/ω₁ = (d₁ + t)/(d₂ + t) × (1 − s), with the slip s as a fraction (3 % is 0.03)
- rim speed of the driver: v = π d₁ n₁ / 60, with d₁ in metres. If the belt were thin, this would be the belt speed.

**Example.** The motor turns at 900 rev/min. Thin belt, no slip: the machine turns at 360.0 rev/min. With a 5 mm belt: 365.3 rev/min. With 3 % slip: 349.2 rev/min. With both: 354.4 rev/min. The rim of the motor pulley moves at 9.42 m/s. For a thin belt, that is the belt speed. <!-- src: f05:L14, L15; ch:L143 -->

<!-- M-d -->
**Misconception.** "The larger pulley turns faster." Its rim is longer, so it needs more time for one turn.

<!-- M-c -->
**Misconception.** "Slip changes the direction or the pulley sizes." Slip only makes the driven pulley slower.

**Quick check.** A 500 mm pulley at 360 rev/min drives a 200 mm pulley with a thin belt and no slip. The driven pulley turns:
- A. Slower than 360 rev/min
- B. At 900 rev/min
- C. At 360 rev/min

Answer: B.
- Reply to A: "The driven pulley is the small one here, so it turns faster."
- Reply to B: "Right. The ratio is 500/200, so 900 rev/min."
- Reply to C: "Equal rim speeds do not mean equal turning speeds."
<!-- src: f05:L225 -->

<!-- figure: F05-FIG5 -->
**Figure 5 — One belt speed.** <!-- figure F05, learner Figure 5. Brief: Draw: the open drive with a thin belt and no slip, with one arrow along the belt at each rim, both the same length, labelled "9.42 m/s", and a scale bar marked "5 m/s". Curved arrows on the pulleys with "900 rev/min" and "360.0 rev/min" and their direction in words. Scale/units: m/s, rev/min. Do not: no textbook figure, no copied drawing. --> **Text alternative:** "With a thin belt and no slip, both rims move at 9.42 m/s. The small pulley turns at 900 rev/min and the large one at 360.0 rev/min." <!-- src: f05:L14, L15 -->

### Idea 5: Which way it turns
<!-- block: F05-C5; maps to ConceptData -->
**Gist.** The belt carries the motion from rim to rim, so the way it runs round a pulley sets the way that pulley turns.

**Predict first.** The motor turns anticlockwise. Which way does the machine pulley turn with a crossed belt?

An open belt runs round both pulleys the same way. So both turn the same way.

A crossed belt runs round them opposite ways. So they turn opposite ways.

With the sign you used for gears, ω₂/ω₁ is positive for an open belt. It is like a small gear inside a ring. It is negative for a crossed belt, like two external gears in mesh.

**Equations.**
- open: ω₂/ω₁ = + (d₁ + t)/(d₂ + t) × (1 − s)
- crossed: ω₂/ω₁ = − (d₁ + t)/(d₂ + t) × (1 − s)

**Example.** Thin belt, no slip: ω₂/ω₁ = +0.400 open and −0.400 crossed. <!-- src: f05:L13, L23; ch:L144 -->

**Misconception.** "A crossed belt changes the speed." The size of the ratio is the same. Only the direction changes.

**Quick check.** The motor turns clockwise and the belt is crossed. Which way does the machine pulley turn?
- A. Clockwise
- B. Anticlockwise

Answer: B.
- Reply to A: "A crossed belt reverses the direction."
- Reply to B: "Right. Opposite to the motor, whichever way the motor turns."
<!-- src: f05:L249 -->

<!-- figure: F05-FIG6 -->
**Figure 6 — Which way they turn.** <!-- figure F05, learner Figure 6. Brief: Draw: the open and the crossed drive side by side, with a curved arrow on each pulley and the words "anticlockwise" or "clockwise" beside it. --> **Text alternative:** "Open belt: both pulleys anticlockwise. Crossed belt: motor anticlockwise, machine clockwise."

### Idea 6: Fitting a belt you can buy
<!-- block: F05-C6; maps to ConceptData -->
**Gist.** When you have the belt, you choose the centre distance to suit it.

**Predict first.** You move the shafts 10 mm further apart. How much longer must the belt be?

Belts come in set lengths. So you often know L and need C.

The short formula turns into an equation with C² and C. Its larger root is a close first value of C.

To make it exact, work out the true length at that C. Then correct C once. L(C) means that true length with the shafts C apart. Moving the shafts apart by 1 mm uses 2 cos γ mm more belt.

If the belt is no longer than the one that fits with the pulleys touching, it cannot be used at all.

To find that shortest belt, put C = R + r into the exact length. A crossed belt then has no straight parts, so it is 2π(R + r). An open belt still has two straight parts.

**Equations.**
- first value: 2C² − bC + (R ∓ r)² = 0, where b = L − π(R + r); take the larger root
- corrected C = C + (L − L(C)) / (2 cos γ)
- shortest open belt: the exact open length with C = R + r, where sin γ = (R − r)/(R + r)
- shortest crossed belt: 2π(R + r)

**Example.** A 3.000 m open belt on the 200 mm and 500 mm pulleys. The short formula gives C = 938.23 mm. The true length there is a little over 3.000 m. One correction gives C = 938.20 mm. <!-- src: f05:L71, L72, L73 -->

**Misconception.** "The short formula's centre distance is exact." It is never too small, and it is usually a little too large.

**Quick check.** For the open drive of this topic (shafts 1.2 m apart), you move the shafts 10 mm further apart. The belt must be longer by about:
- A. 10 mm
- B. 20 mm
- C. Nothing

Answer: B.
- Reply to A: "There are two straight parts, and each grows."
- Reply to B: "Right: 19.8 mm, close to 2 cos γ × 10 mm."
- Reply to C: "The straight parts grow, so the belt must grow too."
<!-- src: f05:L452 -->

<!-- figure: F05-FIG7 -->
**Figure 7 — Moving the shafts apart.** <!-- figure F05, learner Figure 7. Brief: Draw: the open drive of this topic with the large pulley drawn twice, at 1.2 m and a little further out, and the two straight parts of each belt, with a small arrow labelled "shafts move apart" along the line of centres. --> **Text alternative:** "Moving the large pulley further out makes both straight parts longer."

## 3. Experiment

<!-- block: F05-experiment.entry -->
<!-- Design notes, not learner text. The lab opens on the open drive at rest: both pulleys and the belt drawn, no numbers, nothing moving. One instruction sentence is shown. Controls: at most five of Play (where something moves), the activity's handle or action, Reset this, More, Next. The activity is chosen with one selector: Open or crossed, Measure the belt, Move the shafts closer. The two straight parts of the belt are numbered in the order the belt runs. Each angle of wrap is a shaded sector with its value. The direction of each pulley is shown by a curved arrow and in words. In the crossed drive one straight part is drawn passing over the other; the twist of a real crossed belt is not shown. When the pulleys would touch, no belt is drawn and the pulleys stay drawn. -->

<!-- shown while the belt runs -->
- "Slowed down"

<!-- shown on the button of an activity once what was tried shows its finding (read aloud after its title) -->
- "(explored)"

<!-- under More of activity 1: the label of the box for an exact distance along the belt, beside the slider -->
- "Type a distance along the belt (m)"

<!-- under More of activities 1 and 3: the line above the short formula sentence for the belt drawn -->
- "For the belt on the drawing"

<!-- state sentences, filled in after each action: open, crossed, speed, at rest, equal open, equal crossed, short formula (in More), centre distance found, pulleys touching, belt too short -->
- "Open belt: both pulleys turn the same way. The small pulley is wrapped {θ_small}°, the large one {θ_large}°. The belt is {L} m long."
- "Crossed belt: the pulleys turn opposite ways. Both are wrapped {θ}°. The belt is {L} m long."
- "The driven pulley turns at {n₂} rev/min {anticlockwise / clockwise}, {the same way as / the opposite way to} the driver."
- "The driver is not turning, so nothing turns. The belt's shape and length are the same."
- "Equal pulleys: the two straight parts are parallel, each pulley is wrapped exactly half way round, and, with no slip, both turn at the same speed. Here the short formula is exact."
- "Equal pulleys: with no slip, both turn at the same speed, opposite ways."
- "The short formula gives {L_s} m, {difference} mm short of the exact length."
- "A {L} m belt fits with the shafts {C} mm apart. The short formula says {C_s} mm, {difference} mm too far."
- "The pulleys would touch. Move the shafts apart: they must be more than {R + r} mm apart."
- "This belt is too short. Even with the pulleys touching, a {drive} belt needs more than {L_min} m."

<!-- messages for a saved or imported case that cannot be used -->
- "A pulley size and the distance between the shafts must be more than zero."
- "Choose a {quantity} from {low} to {high} {unit}."
- "Enter a number for {quantity}." or "This file has a value the lab cannot use: {field}."
- "That point is not on this belt."

### Activity 1: Open or crossed
<!-- block: F05-A001; maps to the activity of SSOT 3.3 -->
<!-- goal: LO1, LO2 -->
**Goal.** See how crossing the belt changes the wraps and the direction.

**Starting state.** The open drive at rest: pulleys of 200 mm (driver) and 500 mm, shafts 1.2 m apart, motor at 900 rev/min anticlockwise, belt 5 mm thick, slip 3 %.

**Instruction.** "Switch the belt between open and crossed, then press Play."

<!-- not marked -->
**Optional guess, before you start.** "With a crossed belt, does the machine pulley turn the same way as the motor or the opposite way?" Options: The same way as the motor / The opposite way to the motor.

**What to do.**
1. Press Play with the open belt. Follow the mark on the belt and watch both pulleys.
2. Press Crossed. Press Play again.
3. Compare the shaded wraps of the two drives.

**What to observe.**
- Open: both pulleys turn anticlockwise. The wraps are 165.6° and 194.4°.
- Crossed: the machine pulley turns clockwise. Both wraps are 213.9°.
- The large pulley turns more slowly than the small one in both.
<!-- src: f05:L8, L15, L18, L25 -->

<!-- shown after both have been played -->
**Observation.** "Open: both pulleys turn the same way, and the small one is wrapped 165.6°. Crossed: they turn opposite ways, and both are wrapped 213.9°." <!-- src: f05:L8, L18 -->

**More.**
- γ = 7.18° (open) and 16.96° (crossed). Open wraps 180° − 2γ and 180° + 2γ; crossed wraps 180° + 2γ.
- ω₂/ω₁: +0.400 open and −0.400 crossed, thin belt with no slip.
- The machine pulley's speed, the same way as the motor (open) or the opposite way (crossed): 360.0 rev/min thin and no slip, 365.3 with the belt's thickness, 349.2 with the slip, 354.4 with both.
- Rim speed of the motor pulley 9.42 m/s (the belt speed if the belt were thin).
<!-- src: f05:L7, L17, L13, L14, L24, L15 -->

<!-- completion: explored after Play has run with both the open and the crossed belt; no score. transfer: P001 to P004, P101 to P104 -->

### Activity 2: Measure the belt
<!-- block: F05-A002; maps to the activity of SSOT 3.3 -->
<!-- goal: LO3 -->
**Goal.** Measure the four parts of the belt.

**Starting state.** The open drive at rest, as above.

**Instruction.** "Press Unroll and read the belt against the ruler."

<!-- not marked -->
**Optional guess.** "Is the belt longer or shorter than two shaft distances plus half of each rim?" Options: Longer / Shorter / Exactly that.

**What to do.**
1. Press Unroll.
2. Read the four parts in turn: straight part, curve, straight part, curve.
3. Read the end of the belt on the ruler.

**What to observe.**
- Straight parts of 1190.59 mm each.
- A curve of 289.09 mm on the small pulley and of 848.06 mm on the large one.
- The belt ends at 3518.33 mm, that is 3.518 m.
<!-- src: f05:L31 to L34 -->

**Observation.** "Two straight parts of 1.191 m and two curved parts make 3.518 m of belt." <!-- src: f05:L9, L31 -->

**More.**
- The exact formula, term by term: 2C cos γ = 2.3812 m, π(R + r) = 1.0996 m, 2γ(R − r) = 0.0376 m.
- The short formula (approximate) gives 3.518 m, 0.02 mm short of the exact length.
- The belt is 5 mm thick. Its middle line is π × 5 = 15.7 mm longer than the length on the pulleys: 3.534 m. Belt makers may quote either length, so check which one is meant.
<!-- src: f05:L10, L11, L448 -->

<!-- completion: explored after Unroll has finished once; no score. transfer: P001, P002, P105, P106 -->

### Activity 3: Move the shafts closer
<!-- block: F05-A003; maps to the activity of SSOT 3.3 -->
<!-- goal: LO2, LO3, LO4 -->
**Goal.** See what closer shafts do to the wraps and the length, and fit a belt of a set length.

**Starting state.** The open drive at rest with the shafts 1200 mm apart.

**Instruction.** "Slide the large pulley toward the small one."

<!-- not marked -->
**Optional guess.** "As the shafts come closer, does the belt cover more, less or the same of the small pulley?" Options: More / Less / The same.

**What to do.**
1. Step the centre distance: 1200, 900, 600, 400, 360, 340 mm.
2. Watch the two shaded wraps and the belt length at each step.
3. At 340 mm, read what the lab says.
4. In More, look at the crossed belt at 400 mm, then choose "Fit a 3.000 m belt".

**What to observe.**
- The small pulley's wrap falls: 165.6° at 1200 mm, 151.0° at 600 mm, 136.0° at 400 mm.
- At 340 mm no belt is drawn: "The pulleys would touch. Move the shafts apart: they must be more than 350 mm apart."
<!-- src: f05:L8, L48, L53, L62 -->

**Observation.** "The closer the shafts, the less the open belt wraps the small pulley. At 400 mm it wraps only 136.0°." <!-- src: f05:L53 -->

**More.**
- The open belt at each step: <!-- src: f05:L36 to L60; ch:L145 to L153 -->

| Shaft distance | γ | Small wrap | Large wrap | Belt length | Short formula is short by |
|---|---|---|---|---|---|
| 1200 mm | 7.18° | 165.64° | 194.36° | 3.518 m | 0.02 mm |
| 900 mm | 9.59° | 160.81° | 199.19° | 2.925 m | 0.06 mm |
| 600 mm | 14.48° | 151.04° | 208.96° | 2.337 m | 0.20 mm |
| 400 mm | 22.02° | 135.95° | 224.05° | 1.956 m | 0.69 mm |
| 360 mm | 24.62° | 130.75° | 229.25° | 1.883 m | 0.96 mm |

- The crossed belt at 400 mm: both wraps 302.1°, length 2.233 m. The short formula is 26.9 mm short. <!-- src: f05:L65, L67; ch:L155, L156 -->
- "Fit a 3.000 m belt": the shafts must be 938.20 mm apart. The short formula says 938.23 mm. <!-- src: f05:L71, L72 -->

<!-- completion: explored after three different centre distances, at least one of them 400 mm or less; no score. transfer: P005, P006, P103, P107, P108 -->

## 4. Solved problems

### Worked problem 1: A motor drives a machine with an open belt
<!-- block: F05-P001; kind worked; method M2, M3, M1 -->
**Problem.** A motor pulley of 200 mm diameter drives a machine pulley of 500 mm diameter by an open flat belt. The shafts are 1.2 m apart and the motor turns at 900 rev/min anticlockwise. (a) Find the belt-line angle and the angle of wrap on each pulley. (b) Find the exact belt length, and how far the short formula is from it. The belt is 5 mm thick: how long is its middle line, the line half way through its thickness? (c) How fast, and which way, does the machine pulley turn: for a thin belt with no slip, for the 5 mm belt, with 3 % slip, and with both?

**Given.**
- d₁ = 200 mm, d₂ = 500 mm, C = 1200 mm
- t = 5 mm, s = 3 %
- n₁ = 900 rev/min anticlockwise

**Find.** γ and the two wraps; L, the short formula's error and the middle-line length; the driven speed in four cases, its direction and the rim speed of the motor pulley.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `gamma` | Belt-line angle | ° | 7.18 | 2 | 0.05° + 0.2 % |
| `wrap1` | Wrap on the motor pulley | ° | 165.6 | 1 | 0.05° + 0.2 % |
| `wrap2` | Wrap on the machine pulley | ° | 194.4 | 1 | 0.05° + 0.2 % |
| `len` | Belt length, exact | m | 3.518 | 3 | 0.0005 m + 0.05 % |
| `mid` | Length of the middle line | m | 3.534 | 3 | 0.0005 m + 0.05 % |
| `n` | Speed, thin belt, no slip | rev/min | 360.0 | 1 | 0.05 rev/min + 0.2 % |
| `nt` | Speed, 5 mm belt | rev/min | 365.3 | 1 | 0.05 rev/min + 0.2 % |
| `ns` | Speed, 3 % slip | rev/min | 349.2 | 1 | 0.05 rev/min + 0.2 % |
| `nb` | Speed, belt and slip | rev/min | 354.4 | 1 | 0.05 rev/min + 0.2 % |
| `sense` | The machine turns | choice | The same way as the motor | - | exact |
| `v` | Rim speed of the motor pulley | m/s | 9.42 | 2 | 0.005 m/s + 0.2 % |

Options of `sense`: The same way as the motor / The opposite way to the motor.

**Solution.**
1. **Radii.** r = 100 mm (motor), R = 250 mm (machine).
2. **Belt-line angle.** Open belt: sin γ = (R − r)/C = 150/1200 = 0.125, so γ = **7.18°** (0.1253 rad).
3. **Wraps.** The motor pulley is the small one: π − 2γ = **165.6°** (2.89094 rad). The machine pulley: π + 2γ = **194.4°** (3.39225 rad). Together they make 360°.
4. **Length.** Each straight part is C cos γ = 1190.59 mm. The curves are 100 × 2.89094 = 289.09 mm and 250 × 3.39225 = 848.06 mm. L = 2 × 1190.59 + 289.09 + 848.06 = 3518.33 mm, that is **3.518 m**.
5. **Short formula.** 2C + π(R + r) + (R − r)²/C = 2400 + 1099.56 + 18.75 = 3518.31 mm. It is 0.02 mm short. (approximate, and good enough here)
6. **Middle line.** It runs half a thickness outside each pulley. The straight parts stay the same, and the two curves together gain π × t, because the wraps add to a full turn. π × 5 = 15.7 mm, so **3.534 m**.
7. **Speeds.** Thin belt: n₂ = 900 × 200/500 = **360.0 rev/min**. With thickness: 900 × 205/505 = 365.347, so **365.3 rev/min**. With slip: 360.0 × 0.97 = **349.2 rev/min**. With both: 365.347 × 0.97 = **354.4 rev/min**.
8. **Direction.** An open belt: **anticlockwise, the same way as the motor**.
9. **Rim speed of the motor pulley.** v = π × 0.200 × 900/60 = **9.42 m/s**. This would be the belt speed if the belt were thin.

**Meaning.** You would order a belt of about 3.518 m on the pulleys, and the machine would turn at about 354 rev/min, not 360. The thick belt and the slip pull the speed in opposite directions.

[Open this case in the lab](/#/lab/F05/experiment) <!-- activity A001, drive open (the lab's starting case) -->

<!-- figure: F05-FIG8 -->
**Figure 8 — The triangle for the open drive.** <!-- figure F05, learner Figure 8. Brief: Draw: the open side of Figure 2 alone, with C = 1200 mm, R − r = 150 mm and γ = 7.18° labelled. Scale/units: mm and degrees. Do not: no textbook figure, no copied drawing. --> **Text alternative:** "Open belt: a right-angled triangle with long side 1200 mm, short side 150 mm and an angle of 7.18° between the belt and the line of centres." <!-- src: f05:L7 to L15, L446 to L448; ch:L136 to L138, L143 -->

### Worked problem 2: The same drive with a crossed belt
<!-- block: F05-P002; kind worked; method M2, M3, M1 -->
**Problem.** A motor pulley of 200 mm diameter drives a machine pulley of 500 mm diameter by a **crossed** flat belt. The shafts are 1.2 m apart. The belt is 5 mm thick and slips 3 %. The motor turns at 900 rev/min anticlockwise. (a) Find the belt-line angle and the wraps. (b) Find the exact length, how far the short formula is from it, and how much it differs from the open belt on the same pulleys and shafts, which is 3518.332 mm long. (c) Which way does the machine pulley turn, and how fast with the 5 mm belt and 3 % slip?

**Given.**
- d₁ = 200 mm, d₂ = 500 mm, C = 1200 mm
- t = 5 mm, s = 3 %, n₁ = 900 rev/min anticlockwise

**Find.** γ and θ; L, the short formula's error and the extra length; the driven speed, its direction and ω₂/ω₁.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `gamma` | Belt-line angle | ° | 16.96 | 2 | 0.05° + 0.2 % |
| `wrap` | Wrap on each pulley | ° | 213.9 | 1 | 0.05° + 0.2 % |
| `len` | Belt length, exact | m | 3.602 | 3 | 0.0005 m + 0.05 % |
| `err` | Difference between the exact and short-formula lengths | mm | 0.74 | 2 | 0.05 mm + 2 % |
| `extra` | Difference from the open belt's length | mm | 84.1 | 1 | 0.05 mm + 2 % |
| `nb` | Speed, belt and slip | rev/min | 354.4 | 1 | 0.05 rev/min + 0.2 % |
| `sense` | The machine turns | choice | The opposite way to the motor | - | exact |
| `ratio` | ω₂/ω₁, with its sign | - | -0.3938 | 4 | 0.0005 + 0.2 % |

Options of `sense`: The same way as the motor / The opposite way to the motor.

**Solution.**
1. **Belt-line angle.** Crossed: sin γ = (R + r)/C = 350/1200 = 0.2917, so γ = **16.96°**.
2. **Wraps.** Both pulleys: π + 2γ = **213.9°** (3.73353 rad). On the small pulley that is 48.3° more than with the open belt.
3. **Length.** Each straight part is C cos γ = 1147.82 mm. The two curves together are 3.73353 × 350 = 1306.74 mm. L = 2 × 1147.82 + 1306.74 = 3602.38 mm, that is **3.602 m**.
4. **Compare.** The open belt is 3518.332 mm. 3602.384 − 3518.332 = 84.052 mm, so the crossed belt is **84.1 mm** longer.
5. **Short formula.** 2400 + 1099.56 + 102.08 = 3601.64 mm, **0.74 mm** short. (approximate)
6. **Speed.** 900 × 205/505 × 0.97 = **354.4 rev/min** with both. A crossed belt reverses the direction: **clockwise, the opposite way to the motor**.
7. **Signed ratio.** ω₂/ω₁ = −(205/505) × 0.97 = **−0.3938**.

**Meaning.** Crossing the belt reverses the machine and costs a little more belt. It also covers more of each pulley.

[Open this case in the lab](/#/lab/F05/experiment) <!-- activity A001, drive crossed -->

<!-- figure: F05-FIG9 -->
**Figure 9 — The triangle for the crossed drive.** <!-- figure F05, learner Figure 9. Brief: Draw: the crossed side of Figure 2 alone, with R + r = 350 mm and γ = 16.96° labelled. Scale/units: mm and degrees. Do not: no textbook figure, no copied drawing. --> **Text alternative:** "Crossed belt: a right-angled triangle with long side 1200 mm, short side 350 mm and an angle of 16.96° between the belt and the line of centres." <!-- src: f05:L17 to L26, L449 to L451; ch:L139 to L144 -->

### Practice problem 1: A faster motor, an open belt
<!-- block: F05-P003; kind practice; method M1, M2, M3 -->
**Problem.** An open belt joins pulleys of 150 mm (driver, 1440 rev/min) and 450 mm, with the shafts 900 mm apart. The belt is 6 mm thick and slips 2 %. Find the belt-line angle, both wraps, the exact length, the driven speed (thin and no slip; with thickness; with slip; with both), its direction and the rim speed of the driver (the belt speed if the belt were thin).

**Given.**
- d₁ = 150 mm, d₂ = 450 mm, C = 900 mm
- t = 6 mm, s = 2 %, n₁ = 1440 rev/min

**Find.** γ, the wraps θ₁ and θ₂, L, four speeds, the direction and v.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `gamma` | Belt-line angle | ° | 9.59 | 2 | 0.05° + 0.2 % |
| `wrap1` | Wrap on the driver | ° | 160.8 | 1 | 0.05° + 0.2 % |
| `wrap2` | Wrap on the driven pulley | ° | 199.2 | 1 | 0.05° + 0.2 % |
| `len` | Belt length, exact | m | 2.768 | 3 | 0.0005 m + 0.05 % |
| `n` | Speed, thin belt, no slip | rev/min | 480.0 | 1 | 0.05 rev/min + 0.2 % |
| `nt` | Speed with thickness | rev/min | 492.6 | 1 | 0.05 rev/min + 0.2 % |
| `ns` | Speed with slip | rev/min | 470.4 | 1 | 0.05 rev/min + 0.2 % |
| `nb` | Speed with both | rev/min | 482.8 | 1 | 0.05 rev/min + 0.2 % |
| `sense` | The driven pulley turns | choice | The same way as the driver | - | exact |
| `v` | Rim speed of the driver | m/s | 11.31 | 2 | 0.005 m/s + 0.2 % |

Options of `sense`: The same way as the driver / The opposite way to the driver.

**Hint 1.** Open belt: sin γ = (R − r)/C, with radii. The small pulley's wrap is 180° − 2γ.

**Hint 2.** Speed: n₂ = n₁ (d₁ + t)/(d₂ + t) × (1 − s), with s as a fraction. The rim speed of the driver is π d₁ n₁/60, with d₁ in metres.

**Feedback.**
- `gamma`: If 19.47°: "Use the radii, 75 mm and 225 mm, and for an open belt take their difference." Otherwise: "sin γ = (R − r)/C."
- `wrap1`: If 199.2°: "That is the large pulley's wrap. The driver is the small one." If 180.0°: "Half a turn is right only for equal pulleys." If 141.1°: "Use radii, not diameters, to find γ." Otherwise: "180° − 2γ."
- `wrap2`: If 160.8°: "That is the small pulley's wrap." If 218.9°: "Use radii, not diameters, to find γ." Otherwise: "180° + 2γ."
- `len`: If 2.717 m: "Add the extra 2γ(R − r): the large pulley's curve is longer than half its rim." If 3.710 m: "Use radii in π(R + r), not diameters." Otherwise: "Two straight parts C cos γ plus two curves."
- `n`: If 4320.0 rev/min: "The larger pulley turns slower: multiply by d₁/d₂." Otherwise: "n₁ d₁ = n₂ d₂."
- `nt`: If 499.2 rev/min: "Add the thickness to both diameters, not only the driver's." If 480.0 rev/min: "You left out the thickness." Otherwise: "(d₁ + t)/(d₂ + t)."
- `ns`: If 489.6 rev/min: "Slip makes the driven pulley slower: multiply by 0.98." Otherwise: "Take 2 % off the thin-belt speed."
- `nb`: If 502.5 rev/min: "Slip makes the driven pulley slower: multiply by 0.98, not 1.02." If 492.6 rev/min: "You left out the slip." If 470.4 rev/min: "You left out the thickness." Otherwise: "Use both."
- `sense`: If the opposite way: "An open belt runs round both pulleys the same way."
- `v`: If 33.93 m/s: "Use the driver's diameter with the driver's speed." If 11.76 m/s: "That is the speed of the middle of the 6 mm belt. This box asks for the rim speed of the driver, so use its own diameter, 150 mm." Otherwise: "v = π d₁ n₁/60, with d₁ in metres."

**Full solution.**
1. r = 75 mm, R = 225 mm. sin γ = 150/900 = 0.1667, so γ = **9.59°**.
2. Wraps: π − 2γ = **160.8°** and π + 2γ = **199.2°**.
3. Straight parts 0.88741 m each; curves 0.21050 m and 0.78221 m. L = 2 × 0.88741 + 0.21050 + 0.78221, that is **2.768 m**. The short formula is 0.06 mm short.
4. n₂ = 1440 × 150/450 = **480.0 rev/min**; with thickness 1440 × 156/456 = **492.6 rev/min**; with slip **470.4 rev/min**; with both **482.8 rev/min**.
5. Open belt: **the same way as the driver**.
6. Rim speed of the driver: v = π × 0.150 × 1440/60 = **11.31 m/s**.

**After a right answer.** A higher motor speed gives a higher rim speed and belt speed. The ratio depends only on the diameters, the thickness and the slip, not on the shaft distance. <!-- src: f05:L79 to L88, L456, L472 to L474; ch:L159 to L162 -->

### Practice problem 2: A slow crossed drive
<!-- block: F05-P004; kind practice; method M1, M2, M3 -->
**Problem.** A crossed belt joins pulleys of 300 mm (driver, 240 rev/min) and 600 mm, with the shafts 1.5 m apart. The belt is 8 mm thick and slips 4 %. Find the belt-line angle, the wrap, the exact length and the driven speed (thin and no slip; with thickness; with slip; with both) and its direction. Then find the wraps and the length of an open belt on the same pulleys, and the difference in length.

**Given.**
- d₁ = 300 mm, d₂ = 600 mm, C = 1500 mm
- t = 8 mm, s = 4 %, n₁ = 240 rev/min

**Find.** γ, the wrap θ, L and four speeds (crossed); the wraps θ₁ and θ₂ and L (open); the difference.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `gamma` | Belt-line angle | ° | 17.46 | 2 | 0.05° + 0.2 % |
| `wrap` | Wrap on each pulley | ° | 214.9 | 1 | 0.05° + 0.2 % |
| `len` | Crossed belt length | m | 4.550 | 3 | 0.0005 m + 0.05 % |
| `n` | Speed, thin belt, no slip | rev/min | 120.0 | 1 | 0.05 rev/min + 0.2 % |
| `nt` | Speed with thickness | rev/min | 121.6 | 1 | 0.05 rev/min + 0.2 % |
| `ns` | Speed with slip | rev/min | 115.2 | 1 | 0.05 rev/min + 0.2 % |
| `nb` | Speed with both | rev/min | 116.7 | 1 | 0.05 rev/min + 0.2 % |
| `sense` | The driven pulley turns | choice | The opposite way to the driver | - | exact |
| `o1` | Open belt: wrap on the driver | ° | 168.5 | 1 | 0.05° + 0.2 % |
| `o2` | Open belt: wrap on the driven pulley | ° | 191.5 | 1 | 0.05° + 0.2 % |
| `olen` | Open belt length | m | 4.429 | 3 | 0.0005 m + 0.05 % |
| `extra` | Difference between the two lengths | mm | 121.0 | 1 | 0.05 mm + 2 % |

Options of `sense`: The same way as the driver / The opposite way to the driver.

**Hint 1.** Crossed: sin γ = (R + r)/C, and both wraps are 180° + 2γ.

**Hint 2.** The open belt uses R − r instead. Its wraps are 180° − 2γ and 180° + 2γ.

**Feedback.**
- `gamma`: If 5.74°: "That is the open belt. A crossed belt uses R + r." If 36.87°: "Use radii, not diameters." Otherwise: "sin γ = (R + r)/C."
- `wrap`: If 145.1°: "A crossed belt covers more than half of each pulley: 180° + 2γ." If 191.5°: "That is the large pulley of the open belt." Otherwise: "180° + 2γ, with γ for a crossed belt."
- `len`: If 4.429 m: "That is the open belt." Otherwise: "2C cos γ + (π + 2γ)(R + r)."
- `n`: If 480.0 rev/min: "The larger pulley turns slower: multiply by d₁/d₂." Otherwise: "n₁ d₁ = n₂ d₂."
- `nt`: If 123.2 rev/min: "Add the thickness to both diameters." Otherwise: "(d₁ + t)/(d₂ + t)."
- `ns`: If 124.8 rev/min: "Slip makes the driven pulley slower: multiply by 0.96." Otherwise: "Take 4 % off."
- `nb`: If 126.4 rev/min: "Slip makes the driven pulley slower: multiply by 0.96, not 1.04." If 121.6 rev/min: "You left out the slip." If 115.2 rev/min: "You left out the thickness." Otherwise: "Use both."
- `o1`: If 191.5°: "That is the large pulley's wrap. The driver is the small one." Otherwise: "180° − 2γ, with sin γ = (R − r)/C."
- `o2`: If 168.5°: "That is the small pulley's wrap." Otherwise: "180° + 2γ."
- `olen`: If 4.550 m: "That is the crossed belt." Otherwise: "2C cos γ + π(R + r) + 2γ(R − r)."
- `extra`: Otherwise: "Subtract the open length from the crossed length before rounding."

**Full solution.**
1. r = 150 mm, R = 300 mm. Crossed: sin γ = 450/1500 = 0.3, so γ = **17.46°**.
2. Wrap on both: π + 2γ = **214.9°**.
3. L = 2C cos γ + (π + 2γ)(R + r) = 2.8618 + 1.6879 m, so **4.550 m**.
4. Speeds: 240 × 300/600 = **120.0 rev/min**; with thickness 240 × 308/608 = **121.6 rev/min**; with slip **115.2 rev/min**; with both **116.7 rev/min**.
5. Crossed: **the opposite way to the driver**.
6. Open: sin γ = 150/1500, wraps **168.5°** and **191.5°**, L = **4.429 m**.
7. The crossed belt is **121.0 mm** longer.

**After a right answer.** The crossed belt wraps the small pulley much more than the open one. Both pulleys are wrapped more than half way round. <!-- src: f05:L90 to L104, L453, L457, L475, L476; ch:L163 to L169 -->

### Worked problem 3: A stock belt of 3.200 m
<!-- block: F05-P005; kind worked; method M4 -->
**Problem.** The pulleys of 200 mm and 500 mm are to take a belt from stock that is 3.200 m long. (a) For an open belt, how far apart must the shafts be? Find it by the short formula, then correct it. What is the shortest belt that fits at all? (b) Do the same for a crossed belt.

**Given.**
- d₁ = 200 mm, d₂ = 500 mm
- L = 3.200 m

**Find.** The shortest belt, C by the short formula, C exact and the small pulley's wrap, for each belt.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `smin` | Shortest open belt | m | 1.865 | 3 | 0.0005 m + 0.05 % |
| `cs` | Open: centre distance, short formula | mm | 1039.40 | 2 | 0.05 mm + 0.01 % |
| `c` | Open: centre distance, exact | mm | 1039.38 | 2 | 0.05 mm + 0.01 % |
| `wrap` | Open: wrap on the small pulley | ° | 163.4 | 1 | 0.05° + 0.2 % |
| `xmin` | Shortest crossed belt | m | 2.199 | 3 | 0.0005 m + 0.05 % |
| `xcs` | Crossed: centre distance, short formula | mm | 988.24 | 2 | 0.05 mm + 0.01 % |
| `xc` | Crossed: centre distance, exact | mm | 987.52 | 2 | 0.05 mm + 0.01 % |
| `xwrap` | Crossed: wrap on each pulley | ° | 221.5 | 1 | 0.05° + 0.2 % |

**Solution.**
1. **Can it fit?** With the pulleys touching, C = R + r = 350 mm, and sin γ = (R − r)/C = 150/350, so γ = 25.377° (0.44291 rad). Each straight part is 350 × cos γ = 316.23 mm. The curves are π(R + r) = 1099.56 mm and 2γ(R − r) = 2 × 0.44291 × 150 = 132.87 mm. The shortest open belt is 2 × 316.23 + 1099.56 + 132.87 = 1864.89 mm, **1.865 m**. 3.200 m is longer, so it fits.
2. **Short formula.** b = L − π(R + r) = 3.200 − 1.09956 = 2.10044 m. Solve 2C² − bC + (R − r)² = 0: C = (b + √(b² − 8(R − r)²))/4 = **1039.40 mm**. (approximate)
3. **Check.** The exact length at 1039.40 mm is 3.200038 m, a little too long. There γ = 8.30° and 2 cos γ = 1.979.
4. **Correct.** Too long by 0.038 mm, so move the shafts in by 0.038/1.979 = 0.019 mm: C = **1039.38 mm**.
5. **Wrap** on the small pulley: **163.4°**.
6. **Crossed.** The shortest crossed belt is 2π(R + r) = **2.199 m**. The short formula, with (R + r)², gives **988.24 mm**.
7. **Check and correct.** The exact length at 988.24 mm is 3.20135 m, 1.35 mm too long. There 2 cos γ = 1.870, so move in by 0.72 mm: C = **987.52 mm**, with a wrap of **221.5°** on each pulley.

**Meaning.** The short formula is very close for the open belt and 0.72 mm out for the crossed one. The crossed belt needs the shafts closer.

<!-- figure: F05-FIG10. No lab link: the lab's only fitting case is a 3.000 m belt (SSOT 3.4). -->
**Figure 10 — The drive for a 3.200 m belt.** <!-- figure F05, learner Figure 10. Brief: Draw: the open drive with the shafts 1039.38 mm apart, with that distance marked and "L = 3.200 m" written along the belt. Scale/units: mm and m. Do not: no textbook figure, no copied drawing. --> **Text alternative:** "Open belt on pulleys of 200 mm and 500 mm with the shafts 1039.38 mm apart. The belt is 3.200 m long." <!-- src: f05:L106 to L117, L462, L463 -->

### Practice problem 3: A crossed belt from stock
<!-- block: F05-P006; kind practice; method M4 -->
**Problem.** A crossed belt 3.000 m long joins pulleys of 250 mm and 350 mm. Find the centre distance by the short formula and exactly. What is the shortest crossed belt for these pulleys?

**Given.**
- d₁ = 250 mm, d₂ = 350 mm, L = 3.000 m

**Find.** C (short formula), C (exact), the shortest belt.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `cs` | Centre distance, short formula | mm | 983.0 | 1 | 0.05 mm + 0.01 % |
| `c` | Centre distance, exact | mm | 982.6 | 1 | 0.05 mm + 0.01 % |
| `smin` | Shortest crossed belt | m | 1.885 | 3 | 0.0005 m + 0.05 % |

**Hint 1.** Short formula: 2C² − bC + (R + r)² = 0 with b = L − π(R + r). Take the larger root.

**Hint 2.** Check the exact length at that C, then add (L − L(C))/(2 cos γ).

**Feedback.**
- `cs`: If 1027.5 mm: "That is the formula for an open belt. A crossed belt has (R + r)²." If 982.6 mm: "That is the corrected value. This box asks for the short formula's answer." Otherwise: "C = (b + √(b² − 8(R + r)²))/4."
- `c`: If 983.0 mm: "That is the short formula's value. Work out the exact length there and correct it once." If 1027.5 mm: "That is for an open belt. A crossed belt uses R + r." Otherwise: "Correct the short-formula value once with the exact length."
- `smin`: If 1.551 m: "That is the shortest open belt. A crossed belt needs more." Otherwise: "With the pulleys touching, a crossed belt has no straight parts: 2π(R + r)."

**Full solution.**
1. R + r = 175 + 125 = 300 mm. b = 3.000 − 0.9425 = 2.0575 m.
2. Short formula: C = (b + √(b² − 0.72))/4 = **983.0 mm**.
3. The exact length there is 3.00073 m, 0.73 mm too long. γ = 17.77° and 2 cos γ = 1.905.
4. C = 983.0 − 0.73/1.905, that is **982.6 mm**.
5. Shortest crossed belt: 2π × 0.300 = **1.885 m**.

**After a right answer.** The short formula puts the shafts 0.38 mm too far apart. That small gap would leave the belt a little tight. <!-- src: f05:L119 to L125, L464, L477 -->

## 5. Assessment

<!-- block: F05-assessment.rules -->
<!-- the printed answer is always accepted -->
Two questions for each objective. Check your answer, ask for a hint, and try again as often as you like. A shaft speed is accepted within 0.05 rev/min plus 0.2 % of the answer, an angle within 0.05° plus 0.2 %, a belt length within 0.0005 m plus 0.05 %, a difference of lengths within 0.05 mm plus 2 %, and a centre distance within 0.05 mm plus 0.01 %. A choice, such as a direction, is marked on its own, apart from the numbers.

### Question 1: Speed of the driven pulley
<!-- block: F05-P101; kind item; lo LO1 -->
**Question.** A 120 mm motor pulley turning at 1450 rev/min drives a 360 mm pulley by an open belt (thin, no slip). How fast does the driven pulley turn, and which way?

**Given.**
- d₁ = 120 mm, d₂ = 360 mm, n₁ = 1450 rev/min

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `n` | Driven speed | rev/min | 483.3 | 1 | 0.05 rev/min + 0.2 % |
| `sense` | Direction | choice | The same way as the motor | - | exact |

Options of `sense`: The same way as the motor / The opposite way to the motor.

**Hint 1.** The rims move at the belt's speed: n₁ d₁ = n₂ d₂.

**Hint 2.** An open belt keeps the direction.

**Feedback.**
- `n`: If 4350.0 rev/min: "The larger pulley turns slower, not faster: multiply by d₁/d₂, which is less than 1." Otherwise: "n₂ = n₁ d₁/d₂."
- `sense`: If The opposite way to the motor: "Only a crossed belt reverses the direction."

**Short solution.** n₂ = 1450 × 120/360 = 483.3 rev/min, the same way as the motor. <!-- src: f05:L134 to L136 -->

### Question 2: A thick crossed belt that slips
<!-- block: F05-P102; kind item; lo LO1 -->
**Question.** A 250 mm pulley at 600 rev/min drives a 400 mm pulley by a crossed belt 6 mm thick, with 2 % slip. Find the driven speed and its direction.

**Given.**
- d₁ = 250 mm, d₂ = 400 mm, n₁ = 600 rev/min
- t = 6 mm, s = 2 %

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `n` | Driven speed | rev/min | 370.8 | 1 | 0.05 rev/min + 0.2 % |
| `sense` | Direction | choice | The opposite way to the driver | - | exact |

Options of `sense`: The same way as the driver / The opposite way to the driver.

**Hint 1.** Add the thickness to both diameters.

**Hint 2.** Then take 2 % off: multiply by 0.98.

**Feedback.**
- `n`: If 376.3 rev/min: "Add the thickness to both pulleys, not only the driver." If 385.9 rev/min: "Slip makes the driven pulley slower: multiply by 0.98, not 1.02." If 367.5 rev/min: "You left out the belt's thickness." If 378.3 rev/min: "You left out the slip." Otherwise: "n₂ = n₁ (d₁ + t)/(d₂ + t) × (1 − s)."
- `sense`: If The same way as the driver: "A crossed belt turns the two pulleys opposite ways."

**Short solution.** n₂ = 600 × 256/406 × 0.98 = 370.8 rev/min, the opposite way to the driver. <!-- src: f05:L142 to L147 -->

### Question 3: The smaller angle of wrap
<!-- block: F05-P103; kind item; lo LO2 -->
**Question.** An open belt joins pulleys of 180 mm and 540 mm diameter with the shafts 1.0 m apart. (a) On which pulley is the angle of wrap smaller? (b) What is that angle?

**Given.**
- d = 180 mm and 540 mm, C = 1000 mm

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `which` | (a) The smaller angle of wrap is on | choice | The 180 mm pulley | - | exact |
| `wrap` | (b) That angle of wrap | ° | 159.3 | 1 | 0.05° + 0.2 % |

Options of `which`: The 180 mm pulley / The 540 mm pulley / Both are the same.

**Hint 1.** sin γ = (R − r)/C, with radii.

**Hint 2.** On an open drive one wrap is 180° − 2γ and the other is 180° + 2γ.

**Feedback.**
- `which`: If The 540 mm pulley: "The belt covers more than half of the larger pulley." If Both are the same: "The two wraps are equal only when the pulleys are equal."
- `wrap`: If 137.8°: "Use the radii, 90 mm and 270 mm, not the diameters." If 200.7°: "That is the large pulley's wrap; the small one has 180° − 2γ." If 180.0°: "The belt covers half of each pulley only when the pulleys are equal." Otherwise: "180° − 2γ with sin γ = (R − r)/C."

**Short solution.** The smaller pulley, 180 mm, has the smaller wrap. sin γ = 180/1000, γ = 10.37°, wrap = 180° − 2γ = 159.3° (2.780 rad). <!-- src: f05:L149 to L153, L458 -->

### Question 4: Wrap on a crossed drive
<!-- block: F05-P104; kind item; lo LO2 -->
**Question.** A crossed belt joins pulleys of 160 mm and 400 mm diameter with the shafts 0.8 m apart. What angle of each pulley does the belt cover?

**Given.**
- d = 160 mm and 400 mm, C = 800 mm

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `wrap` | Wrap on each pulley | ° | 221.0 | 1 | 0.05° + 0.2 % |

**Hint 1.** Crossed: sin γ = (R + r)/C.

**Hint 2.** Both wraps are 180° + 2γ.

**Feedback.**
- `wrap`: If 162.7°: "For a crossed belt use R + r, not R − r." If 139.0°: "A crossed belt covers more than half of each pulley: 180° + 2γ." Otherwise: "180° + 2γ with sin γ = (R + r)/C."

**Short solution.** sin γ = 280/800 = 0.35, γ = 20.49°, wrap = 180° + 2γ = 221.0° (3.857 rad) on both. <!-- src: f05:L155 to L159, L459 -->

### Question 5: Length of an open belt
<!-- block: F05-P105; kind item; lo LO3 -->
**Question.** An open belt joins pulleys of 240 mm and 600 mm diameter with the shafts 1.5 m apart. Find the exact belt length.

**Given.**
- d = 240 mm and 600 mm, C = 1500 mm

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `len` | Belt length, exact | m | 4.341 | 3 | 0.0005 m + 0.05 % |

**Hint 1.** Two straight parts C cos γ, plus π(R + r), plus 2γ(R − r) with γ in radians.

**Hint 2.** sin γ = (R − r)/C.

**Feedback.**
- `len`: If 4.298 m: "Add the extra 2γ(R − r): the large pulley's curve is longer than half its rim." If 5.661 m: "Use radii in π(R + r), not diameters." Otherwise: "2C cos γ + π(R + r) + 2γ(R − r)."

**Short solution.** γ = 6.89°; L = 2.9783 + 1.3195 + 0.0433 = 4.341 m. The short formula also gives 4.341 m here (only 0.03 mm short), so its answer is accepted. <!-- src: f05:L161 to L165, L460 -->

### Question 6: A crossed belt with the shafts close
<!-- block: F05-P106; kind item; lo LO3 -->
**Question.** A crossed belt joins pulleys of 300 mm and 500 mm diameter with the shafts only 0.5 m apart. Find the exact length, and say by how many millimetres the short formula misses it.

**Given.**
- d = 300 mm and 500 mm, C = 500 mm

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `len` | Belt length, exact | m | 2.598 | 3 | 0.0005 m + 0.05 % |
| `err` | Difference between the exact and short-formula lengths | mm | 21.8 | 1 | 0.05 mm + 2 % |

**Hint 1.** sin γ = (R + r)/C, which is 0.8 here.

**Hint 2.** Short formula: 2C + π(R + r) + (R + r)²/C.

**Feedback.**
- `len`: If 2.577 m: "That is the short formula. With the shafts this close it is well short." Otherwise: "2C cos γ + (π + 2γ)(R + r)."
- `err`: If 321.8 mm: "For a crossed belt the last term of the short formula has (R + r)², not (R − r)²." If 21.0 mm: "Subtract first and round after." Otherwise: "Exact length minus short formula."

**Short solution.** γ = 53.13°; L = 600.00 + 1998.47 = 2598.47 mm, that is 2.598 m. The short formula gives 2576.64 mm, 21.8 mm short. <!-- src: f05:L167 to L176, L461, L469 -->

### Question 7: Shaft distance for a 3 m belt
<!-- block: F05-P107; kind item; lo LO4 -->
**Question.** An open belt 3.000 m long joins pulleys of 200 mm and 400 mm diameter. How far apart must the shafts be?

**Given.**
- d = 200 mm and 400 mm, L = 3.000 m

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `c` | Centre distance | mm | 1023.9 | 1 | 0.05 mm + 0.01 % |

**Hint 1.** Short formula: 2C² − bC + (R − r)² = 0 with b = L − π(R + r).

**Hint 2.** Take the larger root, then check the exact length.

**Feedback.**
- `c`: If 519.0 mm: "Use radii in π(R + r) and in (R − r)², not diameters." If 983.0 mm: "That has (R + r)², which is for a crossed belt." Otherwise: "Take the larger root of the short formula."

**Short solution.** b = 2.0575 m; C = (b + √(b² − 0.08))/4 = 1023.9 mm. The exact value differs by only 0.004 mm. <!-- src: f05:L179 to L183, L465, L478 -->

### Question 8: Can this belt be used?
<!-- block: F05-P108; kind item; lo LO4 -->
**Question.** Two pulleys of 200 mm and 300 mm diameter are to be joined by a crossed belt. (a) Can a 1.2 m belt be used? (b) How far apart must the shafts be for a 2.4 m belt?

**Given.**
- d = 200 mm and 300 mm; L = 1.2 m for (a), L = 2.4 m for (b)

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `use` | (a) Can the 1.2 m belt be used? | choice | No | - | exact |
| `c` | (b) Centre distance for 2.4 m | mm | 766.1 | 1 | 0.05 mm + 0.01 % |

Options of `use`: Yes / No.

**Hint 1.** With the pulleys touching, a crossed belt has no straight parts: L = 2π(R + r).

**Hint 2.** For (b), use the short formula with (R + r)², then correct it once.

**Feedback.**
- `use`: If Yes: "With the pulleys touching, a crossed belt already needs 1.571 m, so 1.2 m is too short. If the short formula gave you about 201 mm, you used (R − r)², which is for an open belt. With (R + r)², the equation for this belt has no real answer. 1.295 m is the shortest open belt; a crossed belt needs more."
- `c`: If 766.5 mm: "That is the short formula's value. Work out the exact length there and correct it once." If 805.7 mm: "That has (R − r)², which is for an open belt." Otherwise: "Find the short-formula value, then add (L − L(C))/(2 cos γ)."

**Short solution.** (a) No: a crossed belt needs more than 1.571 m. (b) Short formula 766.53 mm; corrected 766.14 mm, that is 766.1 mm. <!-- src: f05:L185 to L196, L466, L479 -->

## 6. Recap

<!-- block: F05-summary.ideas -->
**Take away.** Two tangent lines fix the belt: its length, its wrap and its direction. The small pulley of an open drive has the least wrap.

- The straight parts of a belt just touch the pulleys, at right angles to the radii.
- An open belt turns both pulleys the same way; a crossed belt turns them opposite ways.
- The belt moves at one speed, so the smaller pulley turns faster.
- Thickness changes the circle the belt runs on; slip makes the driven pulley slower.
- A belt too short to go round pulleys that do not touch cannot be fitted.

<!-- block: F05-summary.formulas -->
| Quantity | Formula | Condition |
|---|---|---|
| Belt-line angle | open sin γ = (R − r)/C; crossed sin γ = (R + r)/C | C more than R + r |
| Angle of wrap | open π − 2γ (small), π + 2γ (large); crossed π + 2γ (both) | γ in radians |
| Belt length, exact | open 2C cos γ + π(R + r) + 2γ(R − r); crossed 2C cos γ + (π + 2γ)(R + r) | thin, tight belt; γ in radians |
| Middle line of an open belt | L + π t | belt of thickness t |
| Shortest belt | the exact length with C = R + r (crossed: 2π(R + r)) | pulleys touching |
| Short formula, approximate | 2C + π(R + r) + (R ∓ r)²/C, minus open, plus crossed | never more than the exact length |
| Centre distance for a belt | larger root of 2C² − bC + (R ∓ r)² = 0, b = L − π(R + r); then add (L − L(C))/(2 cos γ) | L longer than with the pulleys touching |
| Driven speed | n₂ = n₁ (d₁ + t)/(d₂ + t) × (1 − s); open same way, crossed opposite way | s is a given total slip, as a fraction |
| Rim speed of the driver | v = π d₁ n₁/60, with d₁ in metres | the belt speed if the belt were thin |

<!-- block: F05-summary.mistakes -->
| Wrong idea | Right idea |
|---|---|
| The belt covers half of each pulley. | Only on an open drive with equal pulleys. |
| A crossed belt is as long as an open one. | It is longer. |
| Slip changes the direction or the sizes. | Slip only makes the driven pulley slower. |
| The larger pulley turns faster. | It turns slower: with a thin belt and no slip both rims move at the same speed. |
| The short formula is exact. | It is approximate. For a crossed belt with the shafts close it can be far short. |

<!-- block: F05-summary.limits -->
The belt here is thin, tight and straight between the pulleys, and it does not stretch. Belt sag, stretch and creep are left out. (Creep is a very small sliding, caused by the belt stretching a little more on one side than on the other.) A real crossed belt also rubs against itself where it crosses, so it suits shafts that are far apart and slow speeds. The slip is a number you are given, not a prediction. Nothing here says how much tension or power a belt can carry, or whether it will hold. That is the next topic.

<!-- a printable sheet holds the formula table and the take-away -->

<!-- block: F05-summary.recall -->
<!-- recall LO1 -->
1. A crossed belt drives a large pulley from a small one. Faster or slower, and which way? — Slower, and the opposite way.
<!-- recall LO2 -->
2. Which pulley of an open drive has the smaller angle of wrap? — The smaller pulley.
<!-- recall LO3 -->
3. Is the short length formula ever longer than the exact length? — No. It is equal or shorter.
<!-- recall LO4 -->
4. When can a belt not be fitted at all? — When it is not longer than the belt needed with the pulleys touching.

<!-- block: F05-summary.next -->
<!-- next: F06; back: G01 -->
- Next: **Belt tension and power**. Coming soon.
- Back: **Gear terminology and ratio**, for the velocity ratio and its sign.

<!-- block: F05-summary.glossary -->
**Words used here.**

| Plain words | Engineering term |
|---|---|
| the pulley that is driven by the motor, the first one | driving pulley, or driver |
| the pulley that the belt turns | driven pulley |
| distance between the shafts | centre distance |
| straight part of the belt | span |
| curved part of the belt on a pulley | arc of contact |
| how much of a pulley the belt covers | angle of wrap |
| angle between a straight part and the line of centres | belt-line angle |
| driven speed compared with driver speed | velocity ratio, or speed ratio |
| the driven pulley falling a little behind | slip |
| speed of a pulley's surface | rim speed |
| line half way through the belt's thickness | middle line |
