# F05 — Belt geometry and speed ratio (lesson manuscript, draft)

<!-- meta: topic F05; SSOT revision 0.3; content version 0.1-draft; status draft, faculty review pending; T0 BLOCKED -->

Note for reviewers (not learner text): this is the Phase B lesson manuscript of `topics/F05-belt-geometry-speed-ratio/SSOT.md` revision 0.3, written to its six-section design (SSOT 3.1 to 3.7). Every number a learner reads was printed by `reference/f05_reference.py` (cited in `<!-- src: f05:Ln -->` comments as line n of `reference/f05_reference_output.txt`; sections 10 and 11 of that output hold the intermediate steps and the values of the common slips) or by the chapter script (`ch:Ln`, `chapters/CH05-friction-drives/reference/ch05_reference_output.txt`), and is rounded by the SSOT's rules (2.5: the belt-line angle to 0.01°; wraps to 0.1° in sentences and 0.01° in tables; sizes to 0.1 mm, or 0.01 mm where two are compared or added; belt lengths to 0.001 m; a difference of two lengths to 0.01 mm below 10 mm and 0.1 mm from there; shaft speeds to 0.1 rev/min; belt speed to 0.01 m/s; the velocity ratio to three decimals, four in written answers). The wording is original and draft; no lecture notes or textbook were opened, and every teaching statement is `[Memory]` in the SSOT and needs faculty review. Authority: on 24 December 2026 the owner, having been told that Phase B waited on their acceptance of the specifications, instructed "resume the task and finish fully". That is the owner's go-ahead for Phase B of `docs/PARALLEL_AUTHORING.md`. It is not an item-by-item scope review, a source check or a faculty approval; T0 and every readiness gate stay BLOCKED. Each block starts with a marker comment carrying the SSOT's stable ID; markers and `src` comments are not learner text.

## 1. Overview

<!-- block: F05-intro.question -->
**Two shafts are 1.2 m apart. How long a belt do you order, how fast does the second shaft turn, and which way?**

<!-- block: F05-intro.paragraphs -->
An electric motor often drives a machine through a flat belt. One pulley sits on the motor shaft and one on the machine shaft. The belt runs round both.

Before you fit it you need three answers: how long the belt must be, how fast the machine will turn, and which way.

All three come from the shape of the belt. It has two straight parts and two curved parts. The straight parts just touch the pulleys.

You will also learn how much of each pulley the belt covers. That matters later, when the belt has to pull a load.

<!-- block: F05-intro.guess -->
**Guess first.** A flat belt joins a small pulley to a large one. Does it cover more than half of the small pulley, less than half, or exactly half?

guessNote: Less than half. In the drive you will study it covers 165.6° of the small pulley and 194.4° of the large one. <!-- src: f05:L8 -->

<!-- block: F05-intro.figure -->
**Figure F05-FIG1 — The drive.** Draw: two pulleys seen along their shafts, a small one of 200 mm diameter on the left, labelled "driver (motor)", and a large one of 500 mm diameter on the right, labelled "driven (machine)". An open flat belt round both. A dimension line between the two centres marked "1.2 m". A curved arrow on the driver labelled "900 rev/min anticlockwise". No arrow on the driven pulley. Scale/units: the two diameters and the centre distance to one scale. Do not: no textbook figure, no copied drawing, no photograph. **Text alternative:** "A small motor pulley and a large machine pulley, 1.2 m apart, joined by an open belt. The motor turns anticlockwise at 900 revolutions per minute."

<!-- block: F05-intro.prior -->
- G01 Gear terminology and ratio | Velocity ratio | There you wrote the velocity ratio as ω₂/ω₁, driven over driver, with a minus sign when the two shafts turn opposite ways. A belt does the same job as a pair of gears, but the shafts can be far apart. Here the same ratio is also called the speed ratio.
- Skills you will use (no link): a tangent is at right angles to the radius where it touches; arc length is radius times angle in radians; degrees to radians; Pythagoras' rule; rev/min to rad/s; rim speed is angular speed times radius.

<!-- block: F05-intro.scope -->
The pulley sizes, speeds, belt thickness and slip in this topic are round numbers chosen for teaching. The belt is taken as thin, tight and straight between the pulleys. The slip is a given percentage, not a prediction. Nothing here says how much a belt can pull or how long it lasts.

<!-- block: F05-intro.symbols -->
| Symbol | Meaning | Unit |
|---|---|---|
| d₁, d₂ | diameters of the driving and the driven pulley | mm |
| r, R | radius of the smaller and of the larger pulley | mm |
| C | centre distance: the distance between the two shaft centres | mm |
| γ | belt-line angle: the angle between a straight part of the belt and the line joining the centres | ° or rad |
| θ | angle of wrap: the angle of a pulley that the belt covers | ° or rad |
| L | length of the belt, measured on the pulley surfaces | m |
| t | belt thickness | mm |
| s | total slip between the two pulleys | % |
| ω₁, ω₂ | angular speeds of driver and driven pulley, anticlockwise positive | rad/s |
| n₁, n₂ | the same speeds | rev/min |
| ω₂/ω₁ | velocity ratio, or speed ratio: driven speed over driver speed, with its sign | — |
| v | belt speed | m/s |

<!-- block: F05-intro.outcomes -->
By the end of this topic you can:
- **LO1** Find the speed and the direction of the driven pulley for an open or a crossed belt, with and without belt thickness and a stated slip.
- **LO2** Find how much of each pulley an open or a crossed belt covers, and say which pulley has the smaller angle of wrap.
- **LO3** Calculate the exact belt length for an open and a crossed belt, and say how far the short formula is from it.
- **LO4** Find the centre distance for a belt of a given length, and recognise when no centre distance exists because the pulleys would touch.

## 2. Concepts

### F05-C1 Where the belt leaves the pulley
<!-- block: F05-C1; maps to ConceptData -->
**Gist.** A straight part of the belt just touches each pulley. So it is at right angles to the radius where it touches.

**Predict first.** Which belt leaves the pulleys at a steeper angle, open or crossed?

A belt is **open** when its straight parts do not cross. It is **crossed** when they cross between the pulleys.

Draw a line from the centre of the small pulley, parallel to one straight part. Together with the line of centres it makes a right-angled triangle.

The long side of the triangle is the centre distance C. The short side is R − r for an open belt. It is R + r for a crossed belt.

The angle γ of this triangle fixes everything else. Each straight part has the length of the third side, C cos γ.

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

**Figure F05-FIG2 — The triangle on the drive.** Draw: the preset drive twice, open and crossed, side by side. In each, the line of centres, the radius to each touching point, and the parallel line from the small pulley's centre, making a right-angled triangle. Label "C", "R − r" (open), "R + r" (crossed) and "γ", with the right angle marked. Scale/units: one length scale. Do not: no textbook figure, no copied drawing. **Text alternative:** "On each drive a right-angled triangle. Its long side is the centre distance. Its short side is the difference of the radii for the open belt and their sum for the crossed belt."

### F05-C2 How much of each pulley the belt covers
<!-- block: F05-C2; maps to ConceptData -->
**Gist.** An open belt covers less than half of the small pulley and more than half of the large one.

**Predict first.** Does the belt cover half of each pulley?

The **angle of wrap** is the angle of the pulley that the belt touches. Half a turn is 180°.

The straight parts are tilted by γ. So each curved part is shorter or longer than half a turn by 2γ.

On an open drive the small pulley loses 2γ and the large pulley gains it. The two wraps always add to 360°.

On a crossed drive both pulleys gain 2γ. Both wraps are equal and more than half a turn.

**Equations.** Angles in radians.
- open: small θ = π − 2γ, large θ = π + 2γ
- crossed: both θ = π + 2γ

**Example.** The open drive: the small pulley is wrapped 165.6° and the large one 194.4°. Crossed: each is wrapped 213.9°. <!-- src: f05:L8, L18; ch:L137, L140 -->

**Misconception (M-a).** "The belt covers half of each pulley." That is true only for an open belt on two equal pulleys.

**Quick check.** On the open drive, how much of the small pulley does the belt cover?
- A. Exactly half
- B. Less than half
- C. More than half

Answer: B.
- Reply to A: "Half is right only for equal pulleys. Here the straight parts are tilted."
- Reply to B: "Right: 165.6°, a little less than 180°."
- Reply to C: "That is the large pulley. It has 194.4°."
<!-- src: f05:L8 -->

**Figure F05-FIG3 — The wraps.** Draw: the preset open and crossed drives, with each angle of wrap as a shaded sector and its value beside it: 165.6° and 194.4° (open), 213.9° on both (crossed). Scale/units: angles in degrees. Do not: no textbook figure; shading with a pattern and a label, never colour alone. **Text alternative:** "Open belt: 165.6° of the small pulley and 194.4° of the large one are covered. Crossed belt: 213.9° of each." <!-- src: f05:L8, L18 -->

### F05-C3 How long the belt is
<!-- block: F05-C3; maps to ConceptData -->
**Gist.** Add the two straight parts and the two curved parts.

**Predict first.** Is a crossed belt longer, shorter or the same as an open one?

Each straight part is C cos γ long. Each curved part is the pulley's radius times its angle of wrap in radians.

Their sum is the **exact** length of a thin, tight belt.

There is also a **short formula**. It is only approximate. It is always a little short, except for equal pulleys on an open belt, where it is exact.

The short formula is good when the shafts are far apart compared with the pulleys. With the shafts close together, a crossed belt can be centimetres longer than it says.

**Equations.**
- open, exact: L = 2C cos γ + π(R + r) + 2γ(R − r)
- crossed, exact: L = 2C cos γ + (π + 2γ)(R + r)
- short formula, approximate: L ≈ 2C + π(R + r) + (R ∓ r)²/C, minus for open, plus for crossed

**Example.** The open drive: two straight parts of 1190.59 mm and curved parts of 289.09 mm and 848.06 mm make 3518.33 mm, so L = 3.518 m. The crossed belt is 84.1 mm longer. The short formula is 0.02 mm short for the open belt and 0.74 mm short for the crossed one. With the shafts only 400 mm apart it is 26.9 mm short for the crossed belt. <!-- src: f05:L9, L10, L20, L26, L67, L446; ch:L138, L141, L142, L156 -->

**Misconception (M-b).** "A crossed belt is the same length as an open one." It wraps more of each pulley and it is longer.

**Misconception (M-e).** "The short formula gives the exact length." It is approximate. Check it when the shafts are close.

**Quick check.** Same pulleys, same shafts. You change the open belt to a crossed one. What happens to the length needed?
- A. It grows
- B. It shrinks
- C. It stays the same

Answer: A.
- Reply to A: "Right. Here it grows from 3.518 m to 3.602 m."
- Reply to B: "A crossed belt covers more of both pulleys, so it needs more length."
- Reply to C: "The straight parts and the curved parts both change."
<!-- src: f05:L10, L20 -->

**Figure F05-FIG4 — The belt unrolled.** Draw: the four parts of the open belt laid end to end against a ruler marked in metres: straight part 1, the curve on the driver, straight part 2, the curve on the driven pulley. Number the parts 1 to 4 and give each a different pattern. Mark the end at 3.518 m. Scale/units: m. Do not: no textbook figure, no copied drawing. **Text alternative:** "The belt laid straight against a ruler: 1.191 m, 0.289 m, 1.191 m and 0.848 m, ending at 3.518 m." <!-- src: f05:L31 to L34 -->

### F05-C4 How fast the driven pulley turns
<!-- block: F05-C4; maps to ConceptData -->
**Gist.** The belt moves at one speed all round, and each pulley's rim moves with it.

**Predict first.** Which pulley turns faster, the large one or the small one?

Rim speed is angular speed times radius. Both rims have the belt's speed.

So the small pulley must turn faster than the large one.

A thick belt runs on a slightly bigger circle. Measure to the middle of the belt: use d + t for each diameter.

A real belt also slips a little. A **slip** of 3 % means the driven pulley turns 3 % slower. In this topic the slip is a given number.

**Equations.**
- thin belt, no slip: ω₂/ω₁ = d₁/d₂ (size)
- with thickness and slip: ω₂/ω₁ = (d₁ + t)/(d₂ + t) × (1 − s)
- belt speed: v = π d₁ n₁ / 60, taken at the driving pulley's surface

**Example.** The motor turns at 900 rev/min. Thin belt, no slip: the machine turns at 360.0 rev/min. With a 5 mm belt: 365.3 rev/min. With 3 % slip: 349.2 rev/min. With both: 354.4 rev/min. The belt moves at 9.42 m/s. <!-- src: f05:L14, L15; ch:L143 -->

**Misconception (M-d).** "The larger pulley turns faster." Its rim is longer, so it needs more time for one turn.

**Misconception (M-c).** "Slip changes the direction or the pulley sizes." Slip only makes the driven pulley slower.

**Quick check.** A 500 mm pulley at 360 rev/min drives a 200 mm pulley with a thin belt and no slip. The driven pulley turns:
- A. Slower than 360 rev/min
- B. At 900 rev/min
- C. At 360 rev/min

Answer: B.
- Reply to A: "The driven pulley is the small one here, so it turns faster."
- Reply to B: "Right. The ratio is 500/200, so 900 rev/min."
- Reply to C: "Equal rim speeds do not mean equal turning speeds."
<!-- src: f05:L225 -->

**Figure F05-FIG5 — One belt speed.** Draw: the preset open drive with one arrow along the belt at each rim, both the same length, labelled "9.42 m/s", and a scale bar marked "5 m/s". Curved arrows on the pulleys with "900 rev/min" and "360.0 rev/min" and their direction in words. Scale/units: m/s, rev/min. Do not: no textbook figure, no copied drawing. **Text alternative:** "Both rims move at 9.42 m/s. The small pulley turns at 900 rev/min and the large one at 360.0 rev/min." <!-- src: f05:L14, L15 -->

### F05-C5 Which way it turns
<!-- block: F05-C5; maps to ConceptData -->
**Gist.** An open belt turns both pulleys the same way. A crossed belt turns them opposite ways.

**Predict first.** The motor turns anticlockwise. Which way does the machine pulley turn with a crossed belt?

An open belt runs round both pulleys the same way. So both turn the same way.

A crossed belt runs round them opposite ways. So they turn opposite ways.

With the sign you used for gears, ω₂/ω₁ is positive for an open belt. It is like a small gear inside a ring. It is negative for a crossed belt, like two gears in mesh.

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

**Figure F05-FIG5, with directions.** The open and the crossed drive side by side, with a curved arrow on each pulley and the words "anticlockwise" or "clockwise" beside it. **Text alternative:** "Open belt: both pulleys anticlockwise. Crossed belt: motor anticlockwise, machine clockwise."

### F05-C6 Fitting a belt you can buy
<!-- block: F05-C6; maps to ConceptData -->
**Gist.** When you have the belt, you choose the centre distance to suit it.

**Predict first.** You move the shafts 10 mm further apart. How much longer must the belt be?

Belts come in set lengths. So you often know L and need C.

The short formula turns into an equation with C² and C. Its larger root is a close first value of C.

To make it exact, work out the true length at that C. Then correct C once. Moving the shafts apart by 1 mm uses 2 cos γ mm more belt.

If the belt is no longer than the one that fits with the pulleys touching, it cannot be used at all.

**Equations.**
- first value: 2C² − bC + (R ∓ r)² = 0, where b = L − π(R + r); take the larger root
- correction: C_new = C + (L − L(C)) / (2 cos γ)
- shortest crossed belt: 2π(R + r)

**Example.** A 3.000 m open belt on the 200 mm and 500 mm pulleys. The short formula gives C = 938.23 mm. The true length there is a little over 3.000 m. One correction gives C = 938.2 mm. <!-- src: f05:L71, L72, L73 -->

**Misconception.** "The short formula's centre distance is exact." It is never too small, and it is usually a little too large.

**Quick check.** For the preset open drive, you move the shafts 10 mm further apart. The belt must be longer by about:
- A. 10 mm
- B. 20 mm
- C. Nothing

Answer: B.
- Reply to A: "There are two straight parts, and each grows."
- Reply to B: "Right: 19.84 mm, close to 2 cos γ × 10 mm."
- Reply to C: "The straight parts grow, so the belt must grow too."
<!-- src: f05:L452 -->

**Figure F05-FIG4, with a sliding pulley.** The preset drive with the large pulley drawn twice, at 1.2 m and a little further out, and the two straight parts of each belt, with a small arrow labelled "shafts move apart" along the line of centres. **Text alternative:** "Moving the large pulley further out makes both straight parts longer."

## 3. Experiment

<!-- block: F05-experiment.entry -->
The lab opens on the open drive at rest: both pulleys and the belt drawn, no numbers, nothing moving. One instruction sentence is shown. Controls: at most five of Play (where something moves), the activity's handle or action, Reset this, More, Next. The activity is chosen with one selector: Open or crossed, Measure the belt, Move the shafts closer. The two straight parts of the belt are numbered in the order the belt runs. Each angle of wrap is a shaded sector with its value. The direction of each pulley is shown by a curved arrow and in words. In the crossed drive one straight part is drawn passing over the other; the twist of a real crossed belt is not shown. While the belt runs, the words "Slowed down" are shown.

State sentences (filled in after each action):
- Open: "Open belt: both pulleys turn the same way. The small pulley is wrapped {θ_small}°, the large one {θ_large}°. The belt is {L} m long."
- Crossed: "Crossed belt: the pulleys turn opposite ways. Both are wrapped {θ}°. The belt is {L} m long."
- Speed: "The driven pulley turns at {n₂} rev/min {anticlockwise / clockwise}, {the same way as / the opposite way to} the driver."
- At rest: "The driver is not turning, so nothing turns. The belt's shape and length are the same."
- Equal pulleys, open: "Equal pulleys: the two spans are parallel, each pulley is wrapped exactly half way round, and both turn at the same speed. Here the short formula is exact."
- Equal pulleys, crossed: "Equal pulleys: both turn at the same speed, opposite ways."
- Short formula (in More): "The short formula gives {L_s} m, {difference} mm short of the exact length."
- Centre distance found: "A {L} m belt fits with the shafts {C} mm apart. The short formula says {C_s} mm, {difference} mm too far."
- Pulleys would touch: "The pulleys would touch. Move the shafts apart: they must be more than {R + r} mm apart."
- Belt too short: "This belt is too short. Even with the pulleys touching, a {drive} belt needs more than {L_min} m."

When the pulleys would touch, no belt is drawn and the pulleys stay drawn.

Messages for a saved or imported case that cannot be used:
- "A pulley size and the distance between the shafts must be more than zero."
- "Choose a {quantity} from {low} to {high} {unit}."
- "Enter a number for {quantity}." or "This file has a value the lab cannot use: {field}."
- "That point is not on this belt."

### F05-A001 Open or crossed
<!-- block: F05-A001; maps to the activity of SSOT 3.3 -->
**Goal.** LO1, LO2.

**Starting state.** The open drive at rest: pulleys of 200 mm (driver) and 500 mm, shafts 1.2 m apart, motor at 900 rev/min anticlockwise, belt 5 mm thick, slip 3 %.

**Instruction (exact).** "Switch the belt between open and crossed, then press Play."

**Optional guess, before you start.** "With a crossed belt, does the machine pulley turn the same way as the motor or the opposite way?" Options: The same way / The opposite way. (Not marked.)

**What to do.**
1. Press Play with the open belt. Follow the mark on the belt and watch both pulleys.
2. Press Crossed. Press Play again.
3. Compare the shaded wraps of the two drives.

**What to observe.**
- Open: both pulleys turn anticlockwise. The wraps are 165.6° and 194.4°.
- Crossed: the machine pulley turns clockwise. Both wraps are 213.9°.
- The large pulley turns more slowly than the small one in both.
<!-- src: f05:L8, L15, L18, L25 -->

**Observation sentence (exact),** after both have been played: "Open: both pulleys turn the same way, and the small one is wrapped 165.6°. Crossed: they turn opposite ways, and both are wrapped 213.9°." <!-- src: f05:L8, L18 -->

**More.**
- γ = 7.18° (open) and 16.96° (crossed). Open wraps π − 2γ and π + 2γ; crossed wraps π + 2γ.
- ω₂/ω₁: +0.400 open and −0.400 crossed, thin belt with no slip.
- The machine pulley's speed, the same way as the motor (open) or the opposite way (crossed): 360.0 rev/min thin and no slip, 365.3 with the belt's thickness, 349.2 with the slip, 354.4 with both.
- Belt speed 9.42 m/s.
<!-- src: f05:L7, L17, L13, L14, L24, L15 -->

**Completion.** Explored after Play has run with both the open and the crossed belt. No score.

**Transfer.** P001 to P004 and P101 to P104.

### F05-A002 Measure the belt
<!-- block: F05-A002; maps to the activity of SSOT 3.3 -->
**Goal.** LO3.

**Starting state.** The open drive at rest, as above.

**Instruction (exact).** "Press Unroll and read the belt against the ruler."

**Optional guess.** "Is the belt longer or shorter than two shaft distances plus half of each rim?" Options: Longer / Shorter / Exactly that. (Not marked.)

**What to do.**
1. Press Unroll.
2. Read the four parts in turn: straight part, curve, straight part, curve.
3. Read the end of the belt on the ruler.

**What to observe.**
- Straight parts of 1.191 m each.
- A curve of 0.289 m on the small pulley and of 0.848 m on the large one.
- The belt ends at 3.518 m.
<!-- src: f05:L31 to L34 -->

**Observation sentence (exact):** "Two straight spans of 1.191 m and two arcs make 3.518 m of belt." <!-- src: f05:L9, L31 -->

**More.**
- The exact formula, term by term: 2C cos γ = 2.3812 m, π(R + r) = 1.0996 m, 2γ(R − r) = 0.0376 m.
- The short formula (approximate) gives 3.518 m, 0.02 mm short of the exact length.
- The belt is 5 mm thick. Its middle line is π × 5 = 15.7 mm longer than the length on the pulleys: 3.534 m. Belt makers may quote either length, so check which one is meant.
<!-- src: f05:L10, L11, L448 -->

**Completion.** Explored after Unroll has finished once. No score.

**Transfer.** P001, P002, P105 and P106.

### F05-A003 Move the shafts closer
<!-- block: F05-A003; maps to the activity of SSOT 3.3 -->
**Goal.** LO2, LO3, LO4.

**Starting state.** The open drive at rest with the shafts 1200 mm apart.

**Instruction (exact).** "Slide the large pulley toward the small one."

**Optional guess.** "As the shafts come closer, does the belt cover more, less or the same of the small pulley?" Options: More / Less / The same. (Not marked.)

**What to do.**
1. Step the centre distance: 1200, 900, 600, 400, 360, 340 mm.
2. Watch the two shaded wraps and the belt length at each step.
3. At 340 mm, read what the lab says.
4. In More, look at the crossed belt at 400 mm, then choose "Fit a 3.000 m belt".

**What to observe.**
- The small pulley's wrap falls: 165.6° at 1200 mm, 151.0° at 600 mm, 136.0° at 400 mm.
- At 340 mm no belt is drawn: "The pulleys would touch. Move the shafts apart: they must be more than 350 mm apart."
<!-- src: f05:L8, L48, L53, L62 -->

**Observation sentence (exact):** "The closer the shafts, the less the belt wraps the small pulley. At 400 mm it wraps only 136.0°." <!-- src: f05:L53 -->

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
- "Fit a 3.000 m belt": the shafts must be 938.2 mm apart. The short formula says 938.23 mm. <!-- src: f05:L71, L72 -->

**Completion.** Explored after three different centre distances, at least one of them 400 mm or less. No score.

**Transfer.** P005, P006, P103, P107 and P108.

## 4. Solved problems

### F05-P001 (worked) A motor drives a machine with an open belt
<!-- block: F05-P001; kind worked; method M2, M3, M1 -->
**Problem.** A motor pulley of 200 mm diameter drives a machine pulley of 500 mm diameter by an open flat belt. The shafts are 1.2 m apart and the motor turns at 900 rev/min anticlockwise. (a) Find the belt-line angle and the angle of wrap on each pulley. (b) Find the exact belt length, and how far the short formula is from it. The belt is 5 mm thick: how long is its middle line? (c) How fast, and which way, does the machine pulley turn: for a thin belt with no slip, for the 5 mm belt, with 3 % slip, and with both?

**Given.**
- d₁ = 200 mm, d₂ = 500 mm, C = 1200 mm
- t = 5 mm, s = 3 %
- n₁ = 900 rev/min anticlockwise

**Find.** γ and the two wraps; L, the short formula's error and the middle-line length; the driven speed in four cases, its direction and the belt speed.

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
| `v` | Belt speed | m/s | 9.42 | 2 | 0.005 m/s + 0.2 % |

Options of `sense`: The same way as the motor / The opposite way.

**Solution.**
1. **Radii.** r = 100 mm (motor), R = 250 mm (machine).
2. **Belt-line angle.** Open belt: sin γ = (R − r)/C = 150/1200 = 0.125, so γ = **7.18°** (0.1253 rad). (exact)
3. **Wraps.** The motor pulley is the small one: π − 2γ = **165.6°** (2.891 rad). The machine pulley: π + 2γ = **194.4°** (3.392 rad). Together they make 360°.
4. **Length.** Each straight part is C cos γ = 1190.59 mm. The curves are 100 × 2.891 = 289.09 mm and 250 × 3.392 = 848.06 mm. L = 2 × 1190.59 + 289.09 + 848.06 = 3518.33 mm, that is **3.518 m**. (exact)
5. **Short formula.** 2C + π(R + r) + (R − r)²/C = 2400 + 1099.56 + 18.75 = 3518.31 mm. It is 0.02 mm short. (approximate, and good enough here)
6. **Middle line.** For an open belt it is π × t longer: π × 5 = 15.7 mm, so **3.534 m**.
7. **Speeds.** Thin belt: n₂ = 900 × 200/500 = **360.0 rev/min**. With thickness: 900 × 205/505 = **365.3 rev/min**. With slip: 360.0 × 0.97 = **349.2 rev/min**. With both: 365.3 × 0.97 = **354.4 rev/min**.
8. **Direction.** An open belt: **anticlockwise, the same way as the motor**.
9. **Belt speed.** v = π × 0.200 × 900/60 = **9.42 m/s**.

**Meaning.** You would order a belt of about 3.518 m on the pulleys, and the machine would turn at about 354 rev/min, not 360. The thick belt and the slip pull the speed in opposite directions.

**Figure brief.** F05-FIG2, open side only, with C = 1200 mm, R − r = 150 mm and γ = 7.18° labelled. <!-- src: f05:L7 to L15, L446 to L448; ch:L136 to L138, L143 -->

### F05-P002 (worked) The same drive with a crossed belt
<!-- block: F05-P002; kind worked; method M2, M3, M1 -->
**Problem.** Take the pulleys and shafts of P001, with a crossed belt. (a) Find the belt-line angle and the wraps. (b) Find the exact length, how far the short formula is from it, and how much longer than the open belt it is. (c) Which way does the machine pulley turn, and how fast with the 5 mm belt and 3 % slip?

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
| `err` | The short formula is short by | mm | 0.74 | 2 | 0.05 mm + 2 % |
| `extra` | Longer than the open belt by | mm | 84.1 | 1 | 0.05 mm + 2 % |
| `nb` | Speed, belt and slip | rev/min | 354.4 | 1 | 0.05 rev/min + 0.2 % |
| `sense` | The machine turns | choice | The opposite way to the motor | - | exact |
| `ratio` | ω₂/ω₁, with its sign | - | -0.3938 | 4 | 0.0005 + 0.2 % |

Options of `sense`: The same way as the motor / The opposite way to the motor.

**Solution.**
1. **Belt-line angle.** Crossed: sin γ = (R + r)/C = 350/1200 = 0.2917, so γ = **16.96°**.
2. **Wraps.** Both pulleys: π + 2γ = **213.9°** (3.734 rad). On the small pulley that is 48.3° more than with the open belt.
3. **Length.** Each straight part is C cos γ = 1147.82 mm. The two curves together are 3.734 × 350 = 1306.74 mm. L = 2 × 1147.82 + 1306.74 = 3602.38 mm, that is **3.602 m**. (exact)
4. **Compare.** The open belt was 3518.33 mm. The crossed belt is **84.1 mm** longer.
5. **Short formula.** 2400 + 1099.56 + 102.08 = 3601.64 mm, **0.74 mm** short. (approximate)
6. **Speed.** The sizes are as in P001: **354.4 rev/min** with both. A crossed belt reverses the direction: **clockwise, the opposite way to the motor**.
7. **Signed ratio.** ω₂/ω₁ = −(205/505) × 0.97 = **−0.3938**.

**Meaning.** Crossing the belt reverses the machine and costs a little more belt. It also covers more of each pulley.

**Figure brief.** F05-FIG2, crossed side only, with R + r = 350 mm and γ = 16.96° labelled. <!-- src: f05:L17 to L26, L449 to L451; ch:L139 to L144 -->

### F05-P003 (practice) A faster motor, an open belt
<!-- block: F05-P003; kind practice; method M1, M2, M3 -->
**Problem.** An open belt joins pulleys of 150 mm (driver, 1440 rev/min) and 450 mm, with the shafts 900 mm apart. The belt is 6 mm thick and slips 2 %. Find the belt-line angle, both wraps, the exact length, the driven speed (thin and no slip; with thickness; with slip; with both), its direction and the belt speed.

**Given.**
- d₁ = 150 mm, d₂ = 450 mm, C = 900 mm
- t = 6 mm, s = 2 %, n₁ = 1440 rev/min

**Find.** γ, θ₁, θ₂, L, four speeds, the direction and v.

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
| `v` | Belt speed | m/s | 11.31 | 2 | 0.005 m/s + 0.2 % |

Options of `sense`: The same way as the driver / The opposite way.

**Hint 1.** Open belt: sin γ = (R − r)/C, with radii. The small pulley's wrap is π − 2γ.

**Hint 2.** Speed: n₂ = n₁ (d₁ + t)/(d₂ + t) × (1 − s). Use the belt speed π d₁ n₁/60.

**Feedback.**
- `gamma`: If 19.47°: "Use the radii, 75 mm and 225 mm, and for an open belt take their difference." Otherwise: "sin γ = (R − r)/C."
- `wrap1`: If 199.2°: "That is the large pulley's wrap. The driver is the small one." If 180.0°: "Half a turn is right only for equal pulleys." If 141.1°: "Use radii, not diameters, to find γ." Otherwise: "π − 2γ."
- `wrap2`: If 160.8°: "That is the small pulley's wrap." If 218.9°: "Use radii, not diameters, to find γ." Otherwise: "π + 2γ."
- `len`: If 2.717 m: "Add the extra 2γ(R − r): the large pulley's curve is longer than half its rim." If 3.710 m: "Use radii in π(R + r), not diameters." Otherwise: "Two straight parts C cos γ plus two curves."
- `n`: If 4320.0 rev/min: "The larger pulley turns slower: multiply by d₁/d₂." Otherwise: "n₁ d₁ = n₂ d₂."
- `nt`: If 499.2 rev/min: "Add the thickness to both diameters, not only the driver's." If 480.0 rev/min: "You left out the thickness." Otherwise: "(d₁ + t)/(d₂ + t)."
- `ns`: If 489.6 rev/min: "Slip makes the driven pulley slower: multiply by 0.98." Otherwise: "Take 2 % off the thin-belt speed."
- `nb`: If 502.5 rev/min: "Slip makes the driven pulley slower: multiply by 0.98, not 1.02." If 492.6 rev/min: "You left out the slip." If 470.4 rev/min: "You left out the thickness." Otherwise: "Use both."
- `v`: If 33.93 m/s: "Use the driver's diameter with the driver's speed." If 11.76 m/s: "That is the speed of the belt's middle line. Here the belt speed is taken at the pulley surface." Otherwise: "v = π d₁ n₁/60."

**Full solution.**
1. r = 75 mm, R = 225 mm. sin γ = 150/900 = 0.1667, so γ = **9.59°**.
2. Wraps: π − 2γ = **160.8°** and π + 2γ = **199.2°**.
3. Straight parts 0.8874 m each; curves 0.2105 m and 0.7822 m. L = **2.768 m**. The short formula is 0.06 mm short.
4. n₂ = 1440 × 150/450 = **480.0 rev/min**; with thickness 1440 × 156/456 = **492.6 rev/min**; with slip **470.4 rev/min**; with both **482.8 rev/min**.
5. Open belt: **the same way as the driver**.
6. v = π × 0.150 × 1440/60 = **11.31 m/s**.

**After a right answer.** A higher motor speed gives a higher belt speed. The ratio depends only on the diameters, the thickness and the slip, not on the shaft distance. <!-- src: f05:L79 to L88, L456, L472 to L474; ch:L159 to L162 -->

### F05-P004 (practice) A slow crossed drive
<!-- block: F05-P004; kind practice; method M1, M2, M3 -->
**Problem.** A crossed belt joins pulleys of 300 mm (driver, 240 rev/min) and 600 mm, with the shafts 1.5 m apart. The belt is 8 mm thick and slips 4 %. Find the belt-line angle, the wrap, the exact length and the driven speed (thin and no slip; with thickness; with slip; with both) and its direction. Then find the wraps and the length of an open belt on the same pulleys, and the difference in length.

**Given.**
- d₁ = 300 mm, d₂ = 600 mm, C = 1500 mm
- t = 8 mm, s = 4 %, n₁ = 240 rev/min

**Find.** γ, θ, L and four speeds (crossed); θ₁, θ₂ and L (open); the difference.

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
| `extra` | Crossed longer than open by | mm | 121.0 | 1 | 0.05 mm + 2 % |

Options of `sense`: The same way as the driver / The opposite way to the driver.

**Hint 1.** Crossed: sin γ = (R + r)/C, and both wraps are π + 2γ.

**Hint 2.** The open belt uses R − r instead. Its wraps are π − 2γ and π + 2γ.

**Feedback.**
- `gamma`: If 5.74°: "That is the open belt. A crossed belt uses R + r." If 36.87°: "Use radii, not diameters." Otherwise: "sin γ = (R + r)/C."
- `wrap`: If 145.1°: "A crossed belt covers more than half of each pulley: π + 2γ." If 191.5°: "That is the large pulley of the open belt." Otherwise: "π + 2γ, with γ for a crossed belt."
- `len`: If 4.429 m: "That is the open belt." Otherwise: "2C cos γ + (π + 2γ)(R + r)."
- `n`: If 480.0 rev/min: "The larger pulley turns slower: multiply by d₁/d₂." Otherwise: "n₁ d₁ = n₂ d₂."
- `nt`: If 123.2 rev/min: "Add the thickness to both diameters." Otherwise: "(d₁ + t)/(d₂ + t)."
- `ns`: If 124.8 rev/min: "Slip makes the driven pulley slower: multiply by 0.96." Otherwise: "Take 4 % off."
- `nb`: If 126.4 rev/min: "Slip makes the driven pulley slower: multiply by 0.96, not 1.04." If 121.6 rev/min: "You left out the slip." If 115.2 rev/min: "You left out the thickness." Otherwise: "Use both."
- `o1`: If 191.5°: "That is the large pulley's wrap. The driver is the small one." Otherwise: "π − 2γ, with sin γ = (R − r)/C."
- `o2`: If 168.5°: "That is the small pulley's wrap." Otherwise: "π + 2γ."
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

### F05-P005 (worked) A stock belt of 3.200 m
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
| `cs` | Open: centre distance, short formula | mm | 1039.40 | 2 | 0.05 mm + 0.1 % |
| `c` | Open: centre distance, exact | mm | 1039.38 | 2 | 0.05 mm + 0.1 % |
| `wrap` | Open: wrap on the small pulley | ° | 163.4 | 1 | 0.05° + 0.2 % |
| `xmin` | Shortest crossed belt | m | 2.199 | 3 | 0.0005 m + 0.05 % |
| `xcs` | Crossed: centre distance, short formula | mm | 988.24 | 2 | 0.05 mm + 0.1 % |
| `xc` | Crossed: centre distance, exact | mm | 987.52 | 2 | 0.05 mm + 0.1 % |
| `xwrap` | Crossed: wrap on each pulley | ° | 221.5 | 1 | 0.05° + 0.2 % |

**Solution.**
1. **Can it fit?** With the pulleys touching, C = R + r = 350 mm and the open belt is **1.865 m**. 3.200 m is longer, so it fits.
2. **Short formula.** b = L − π(R + r) = 3.200 − 1.0996 = 2.1004 m. Solve 2C² − bC + (R − r)² = 0: C = (b + √(b² − 8(R − r)²))/4 = **1039.40 mm**. (approximate)
3. **Check.** The exact length at 1039.40 mm is 3.20004 m, a little too long. There γ = 8.30° and 2 cos γ = 1.979.
4. **Correct.** Too long by 0.038 mm, so move the shafts in by 0.038/1.979 = 0.019 mm: C = **1039.38 mm**. (exact)
5. **Wrap** on the small pulley: **163.4°**.
6. **Crossed.** The shortest crossed belt is 2π(R + r) = **2.199 m**. The short formula, with (R + r)², gives **988.24 mm**.
7. **Check and correct.** The exact length at 988.24 mm is 3.20135 m, 1.35 mm too long. There 2 cos γ = 1.870, so move in by 0.72 mm: C = **987.52 mm**, with a wrap of **221.5°** on each pulley.

**Meaning.** The short formula is very close for the open belt and 0.72 mm out for the crossed one. The crossed belt needs the shafts closer.

**Figure brief.** The preset drive drawn at C = 1039.38 mm, with the dimension marked and "L = 3.200 m" written along the belt. <!-- src: f05:L106 to L117, L462, L463 -->

### F05-P006 (practice) A crossed belt from stock
<!-- block: F05-P006; kind practice; method M4 -->
**Problem.** A crossed belt 3.000 m long joins pulleys of 250 mm and 350 mm. Find the centre distance by the short formula and exactly. What is the shortest crossed belt for these pulleys?

**Given.**
- d₁ = 250 mm, d₂ = 350 mm, L = 3.000 m

**Find.** C (short formula), C (exact), the shortest belt.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `cs` | Centre distance, short formula | mm | 983.0 | 1 | 0.05 mm + 0.1 % |
| `c` | Centre distance, exact | mm | 982.6 | 1 | 0.05 mm + 0.1 % |
| `smin` | Shortest crossed belt | m | 1.885 | 3 | 0.0005 m + 0.05 % |

**Hint 1.** Short formula: 2C² − bC + (R + r)² = 0 with b = L − π(R + r). Take the larger root.

**Hint 2.** Check the exact length at that C, then add (L − L(C))/(2 cos γ).

**Feedback.**
- `cs`: If 1027.5 mm: "That is the formula for an open belt. A crossed belt has (R + r)²." Otherwise: "C = (b + √(b² − 8(R + r)²))/4."
- `c`: If 1027.5 mm: "That is for an open belt. A crossed belt uses R + r." Otherwise: "Correct the short-formula value once with the exact length."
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
Two questions for each objective, one at a time. Check your answer, ask for a hint, and try again as often as you like. A shaft speed is accepted within 0.05 rev/min plus 0.2 % of the answer, an angle within 0.05° plus 0.2 %, a belt length within 0.0005 m plus 0.05 %, a difference of lengths within 0.05 mm plus 2 %, and a centre distance within 0.05 mm plus 0.1 %. The printed answer is always accepted. A choice, such as a direction, is marked on its own, apart from the numbers.

### F05-P101 (LO1)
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

### F05-P102 (LO1)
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

### F05-P103 (LO2)
<!-- block: F05-P103; kind item; lo LO2 -->
**Question.** An open belt joins pulleys of 180 mm and 540 mm diameter with the shafts 1.0 m apart. What angle of the small pulley does the belt cover?

**Given.**
- d = 180 mm and 540 mm, C = 1000 mm

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `wrap` | Wrap on the small pulley | ° | 159.3 | 1 | 0.05° + 0.2 % |

**Hint 1.** sin γ = (R − r)/C, with radii.

**Hint 2.** The small pulley's wrap is π − 2γ.

**Feedback.**
- `wrap`: If 137.8°: "Use the radii, 90 mm and 270 mm, not the diameters." If 200.7°: "That is the large pulley's wrap; the small one has π − 2γ." If 180.0°: "The belt covers half of each pulley only when the pulleys are equal." Otherwise: "π − 2γ with sin γ = (R − r)/C."

**Short solution.** sin γ = 180/1000, γ = 10.37°, wrap = 180° − 2γ = 159.3° (2.780 rad). <!-- src: f05:L149 to L153, L458 -->

### F05-P104 (LO2)
<!-- block: F05-P104; kind item; lo LO2 -->
**Question.** A crossed belt joins pulleys of 160 mm and 400 mm diameter with the shafts 0.8 m apart. What angle of each pulley does the belt cover?

**Given.**
- d = 160 mm and 400 mm, C = 800 mm

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `wrap` | Wrap on each pulley | ° | 221.0 | 1 | 0.05° + 0.2 % |

**Hint 1.** Crossed: sin γ = (R + r)/C.

**Hint 2.** Both wraps are π + 2γ.

**Feedback.**
- `wrap`: If 162.7°: "For a crossed belt use R + r, not R − r." If 139.0°: "A crossed belt covers more than half of each pulley: π + 2γ." Otherwise: "π + 2γ with sin γ = (R + r)/C."

**Short solution.** sin γ = 280/800 = 0.35, γ = 20.49°, wrap = 180° + 2γ = 221.0° (3.857 rad) on both. <!-- src: f05:L155 to L159, L459 -->

### F05-P105 (LO3)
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

### F05-P106 (LO3)
<!-- block: F05-P106; kind item; lo LO3 -->
**Question.** A crossed belt joins pulleys of 300 mm and 500 mm diameter with the shafts only 0.5 m apart. Find the exact length, and say by how many millimetres the short formula misses it.

**Given.**
- d = 300 mm and 500 mm, C = 500 mm

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `len` | Belt length, exact | m | 2.598 | 3 | 0.0005 m + 0.05 % |
| `err` | The short formula is short by | mm | 21.8 | 1 | 0.05 mm + 2 % |

**Hint 1.** sin γ = (R + r)/C, which is 0.8 here.

**Hint 2.** Short formula: 2C + π(R + r) + (R + r)²/C.

**Feedback.**
- `len`: If 2.577 m: "That is the short formula. With the shafts this close it is 21.8 mm short." Otherwise: "2C cos γ + (π + 2γ)(R + r)."
- `err`: If 321.8 mm: "For a crossed belt the last term of the short formula has (R + r)², not (R − r)²." If 21.0 mm: "Subtract first and round after." Otherwise: "Exact length minus short formula."

**Short solution.** γ = 53.13°; L = 600.00 + 1998.47 = 2598.47 mm, that is 2.598 m. The short formula gives 2576.64 mm, 21.8 mm short. <!-- src: f05:L167 to L176, L461, L469 -->

### F05-P107 (LO4)
<!-- block: F05-P107; kind item; lo LO4 -->
**Question.** An open belt 3.000 m long joins pulleys of 200 mm and 400 mm diameter. How far apart must the shafts be?

**Given.**
- d = 200 mm and 400 mm, L = 3.000 m

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `c` | Centre distance | mm | 1023.9 | 1 | 0.05 mm + 0.1 % |

**Hint 1.** Short formula: 2C² − bC + (R − r)² = 0 with b = L − π(R + r).

**Hint 2.** Take the larger root, then check the exact length.

**Feedback.**
- `c`: If 519.0 mm: "Use radii in π(R + r) and in (R − r)², not diameters." If 983.0 mm: "That has (R + r)², which is for a crossed belt." Otherwise: "Take the larger root of the short formula."

**Short solution.** b = 2.0575 m; C = (b + √(b² − 0.08))/4 = 1023.9 mm. The exact value differs by only 0.004 mm. <!-- src: f05:L179 to L183, L465, L478 -->

### F05-P108 (LO4)
<!-- block: F05-P108; kind item; lo LO4 -->
**Question.** Two pulleys of 200 mm and 300 mm diameter are to be joined by a crossed belt. (a) Can a 1.2 m belt be used? (b) How far apart must the shafts be for a 2.4 m belt?

**Given.**
- d = 200 mm and 300 mm; L = 1.2 m for (a), L = 2.4 m for (b)

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `use` | (a) Can the 1.2 m belt be used? | choice | No | - | exact |
| `c` | (b) Centre distance for 2.4 m | mm | 766.1 | 1 | 0.05 mm + 0.1 % |

Options of `use`: Yes / No.

**Hint 1.** With the pulleys touching, a crossed belt has no straight parts: L = 2π(R + r).

**Hint 2.** For (b), use the short formula with (R + r)², then correct it once.

**Feedback.**
- `use`: If Yes: "With the pulleys touching, a crossed belt already needs 1.571 m, so 1.2 m is too short. The short formula can seem to give about 201 mm, but that is less than R + r = 250 mm, and the pulleys would overlap. 1.295 m is the shortest open belt; a crossed belt needs more."
- `c`: If 805.7 mm: "That has (R − r)², which is for an open belt." Otherwise: "Find the short-formula value, then add (L − L(C))/(2 cos γ)."

**Short solution.** (a) No: a crossed belt needs more than 1.571 m. (b) Short formula 766.53 mm; corrected 766.1 mm. The short formula's answer is also accepted here: it is only 0.4 mm out. <!-- src: f05:L185 to L196, L466, L479 -->

## 6. Recap

<!-- block: F05-summary.ideas -->
**Take away.** Two tangent lines fix the belt: its length, its wrap and its direction. The small pulley of an open drive has the least wrap.

- The straight parts of a belt just touch the pulleys, at right angles to the radii.
- An open belt turns both pulleys the same way; a crossed belt turns them opposite ways.
- The belt has one speed, so the small pulley turns faster.
- Thickness changes the circle the belt runs on; slip makes the driven pulley slower.
- A belt too short to go round pulleys that do not touch cannot be fitted.

<!-- block: F05-summary.formulas -->
| Quantity | Formula | Condition |
|---|---|---|
| Belt-line angle | open sin γ = (R − r)/C; crossed sin γ = (R + r)/C | C more than R + r |
| Angle of wrap | open π − 2γ (small), π + 2γ (large); crossed π + 2γ (both) | γ in radians |
| Belt length, exact | open 2C cos γ + π(R + r) + 2γ(R − r); crossed 2C cos γ + (π + 2γ)(R + r) | thin, tight belt |
| Short formula, approximate | 2C + π(R + r) + (R ∓ r)²/C, minus open, plus crossed | never more than the exact length |
| Centre distance for a belt | larger root of 2C² − bC + (R ∓ r)² = 0, b = L − π(R + r); then add (L − L(C))/(2 cos γ) | L longer than with the pulleys touching |
| Driven speed | n₂ = n₁ (d₁ + t)/(d₂ + t) × (1 − s); open same way, crossed opposite way | s is a given total slip |
| Belt speed | v = π d₁ n₁/60 | at the driving pulley's surface |

<!-- block: F05-summary.mistakes -->
| Wrong idea | Right idea |
|---|---|
| The belt covers half of each pulley. | Only on an open drive with equal pulleys. |
| A crossed belt is as long as an open one. | It is longer. |
| Slip changes the direction or the sizes. | Slip only makes the driven pulley slower. |
| The larger pulley turns faster. | It turns slower: the rims share the belt's speed. |
| The short formula is exact. | It is approximate, and poor when the shafts are close. |

<!-- block: F05-summary.limits -->
The belt here is thin, tight and straight between the pulleys, and it does not stretch. Belt sag, stretch and creep are left out. The slip is a number you are given, not a prediction. Nothing here says how much tension or power a belt can carry, or whether it will hold. That is the next topic. A printable sheet holds the formula table and the take-away.

<!-- block: F05-summary.recall -->
1. (LO1) A crossed belt drives a large pulley from a small one. Faster or slower, and which way? — Slower, and the opposite way.
2. (LO2) Which pulley of an open drive has the smaller angle of wrap? — The smaller pulley.
3. (LO3) Is the short length formula ever longer than the exact length? — No. It is equal or shorter.
4. (LO4) When can a belt not be fitted at all? — When it is not longer than the belt needed with the pulleys touching.

<!-- block: F05-summary.next -->
- Next: **Belt tension and power** (F06). Status: the lesson is not yet available.
- Back: **Gear terminology and ratio** (G01), for the velocity ratio and its sign.
