<!--
Front matter (not learner text)
topic: F08 Chain drives
content version: F08-content-0.3
date: 29 December 2026
SSOT revision: 0.8 (topics/F08-chain-drives/SSOT.md)
status: draft
authority: On 24 December 2026 the owner, having been told that Phase B waited on their acceptance of the specifications, instructed "resume the task and finish fully". That is the go-ahead for Phase B only; it is not a scope review, a source check or a faculty approval.
T0 BLOCKED; not faculty-reviewed.
numbers: taken from reference/f08_reference_output.txt and reference/f08_extra_output.txt, rounded as SSOT 2.5 says; reference/check_content.py looks them up.
markers: a line "block: ID kind: K" inside an HTML comment starts a block; a line "section: ID route: R" starts a route. Markers, and every part that begins "For the author", are not learner text.
-->

<!-- section: F08-intro route: intro -->
# Chain drives

<!-- block: F08-intro kind: overview -->
## Overview

**Why it matters.** The chain of a bicycle or a motorcycle carries the drive from the pedals or the engine to the back wheel. In a factory, chains drive conveyors. A chain gives up friction altogether and grips with teeth, so it cannot slip.

**The question.** A chain cannot slip, so is the speed it delivers perfectly steady? Does the number of teeth on a sprocket make any difference?

**Before you start.**

- In *Gear terminology and ratio* you met the velocity ratio ω₂/ω₁, the speed ratio with its sign. A chain turns both sprockets the same way, so its ratio is positive, and you find it by counting teeth.
- You will also use these school skills: changing rev/min to rad/s (multiply by π/30); the speed of a point on a turning body = ω × radius; sine and cosine of an angle; finding an angle from its cosine (the cos⁻¹ key on a calculator); the part of a velocity along a given direction (velocity × the cosine of the angle between them); squares and square roots; rounding up to a whole number.

**What you will be able to do.**

- Find the pitch-circle diameter of a sprocket from the chain pitch and the number of teeth, and find the speed and the direction of the driven sprocket.
- Explain how the pin that carries a chain moves it as the sprocket turns, and calculate the speed of the chain and the movement of its straight part.
- Choose the number of teeth on a sprocket to meet a stated requirement, and find how many links a chain needs and how far apart the shafts must be.

**A note on the numbers.** The chains and speeds in this topic are round numbers chosen for teaching. Nothing here says how much a real chain can carry, how long it lasts or how loud it runs.

**Time.** About 45 minutes (an estimate).

**Start here.** Start the experiment. You can read the Concepts first if you prefer.

<!-- block: F08-FIG1 kind: figure -->
**Figure: a chain drive.**

For the author (brief): an original procedural drawing, seen along the shafts. A small driving sprocket on the left with 17 teeth and a larger driven sprocket on the right with 38 teeth, joined by a chain that wraps both on the outside. One curved arrow on each sprocket, both counter-clockwise, with the words "driver" and "driven". The top straight part of the chain labelled "straight part". No numbers.

Text alternative: "A chain drive. A small driving sprocket and a larger driven sprocket are joined by a chain. Both turn counter-clockwise. The straight parts of the chain between them are not drawn, and the teeth are a sketch."

<!-- section: F08-concepts route: concepts -->
# Concepts

<!-- block: F08-C1 kind: concept -->
## 1. Pitch and the pitch circle

A chain is a row of rigid links joined by pins. The **pitch** p is the straight distance from the centre of one pin to the centre of the next.

A **sprocket** is a toothed wheel that the chain sits on. A sprocket with z teeth has z gaps between them, and each gap takes one pin of the chain wrapped on it. Those pins sit at the corners of a polygon with z sides, and every side is one pitch long. The circle through the pin centres is called the **pitch circle**.

Each side of the polygon fills an angle of 360°/z at the centre. Split one side down the middle: half the side, p/2, is opposite half that angle, 180°/z, in a right-angled triangle whose long side is the radius R. So

**pitch-circle diameter d = p / sin(180°/z)**

For 17 teeth and a pitch of 15.875 mm, d = 86.4 mm.

**The letters we use.** The number 1 marks the driver and 2 the driven sprocket.

| Letter | Meaning | Unit |
|---|---|---|
| p | chain pitch, a straight distance | mm |
| z | number of teeth | no unit |
| R, d | pitch-circle radius and diameter | mm |
| C | distance between the two shaft centres | mm |
| n | shaft speed | rev/min |
| ω | shaft speed | rad/s |
| v | speed of the chain | m/s |
| K | number of pitches in the chain (its number of links) | no unit |

**A common wrong idea.** "The pitch is measured along the circle." In gears you met a circular pitch, measured along the arc. A chain's pitch is straight. For our sprocket, 17 pitches add up to 269.9 mm, but the pitch circle is 271.4 mm round.

**Quick check.** Is the circumference of the pitch circle more or less than 17 pitches?

<!-- block: F08-FIG2 kind: figure -->
**Figure: the pins on a sprocket.**

For the author (brief): original procedural drawing of one 17-tooth sprocket. The pins drawn as small circles at the corners of a 17-sided polygon; the pitch circle dashed through the pin centres; one side of the polygon marked "p" with a straight dimension line; a curved arc between the same two pins crossed out; one radius R and the half angle 180°/z shown in the triangle. The teeth are a sketch.

Text alternative: "A sprocket with 17 pins at the corners of a polygon. Each straight side of the polygon is one pitch p long, and one side is marked p. An arc over the same two pins is crossed out: the pitch is not measured along the circle. The pitch circle passes through all the pin centres. A right-angled triangle with half a side shows one radius R and the half angle 180°/z. The teeth are a sketch."

<!-- block: F08-C2 kind: concept -->
## 2. Count teeth for the speed ratio

Every tooth that passes takes one pitch of chain. In one turn the 17-tooth driver takes 17 pitches from the chain. The chain hands the same pitches to the 38-tooth sprocket, which needs 38 of them for one turn. So the driven sprocket makes 17/38 of a turn.

**ω₂/ω₁ = z₁/z₂**, and so **n₂ = n₁ × z₁/z₂**

The chain wraps both sprockets on the outside, so they turn the same way. When the driver makes 300 rev/min, the driven sprocket makes 134.2 rev/min, the same way round.

This is the average speed. It is exact over any whole number of teeth.

**A common wrong idea.** "The speed ratio is the ratio of the pitch-circle diameters." The diameters here are 86.4 mm and 192.2 mm. Their ratio, 2.225, is close to the ratio of the teeth, 2.235, but it is not the same. A sprocket's radius is not exactly in proportion to its number of teeth. Count teeth.

**Where else.** Counting teeth also gives the ratio of a pair of gears. A flat belt or a V-belt has no teeth to count, so its ratio comes from the pulley diameters.

**Quick check.** Would the two diameters give the same driven speed as the two tooth numbers?

<!-- block: F08-FIG3 kind: figure -->
**Figure: two sprockets, counted.**

For the author (brief): original procedural drawing of the drive with the teeth of both sprockets numbered (1 to 17 and 1 to 38), a counter-clockwise arrow on each, the chain on the teeth, and the distance C between the shaft centres marked.

Text alternative: "The driver with 17 teeth and the driven sprocket with 38 teeth. Both turn counter-clockwise. The distance between their centres is marked C. Each sprocket is then drawn again alone with its teeth numbered, the driver from 1 to 17 and the driven sprocket from 1 to 38."

One line for each numbered sprocket: "The driver with its teeth numbered from 1 to 17." and "The driven sprocket with its teeth numbered from 1 to 38."

<!-- block: F08-C3 kind: concept -->
## 3. The chain rides on corners

Look at the straight part of the chain that runs onto the driver. Textbooks call a straight part like this a **strand**. With the driver turning counter-clockwise, as drawn here, it is the top one. If the driver turns the other way, it is the bottom one. One pin on the sprocket carries it. We call it the carrying pin.

The carrying pin moves round the pitch circle at the speed ω R, at right angles to its radius. Now draw the radius that stands at right angles to the straight part of the chain. In our drawing it points straight up. The straight part runs sideways, so only the part of the pin's speed **along the chain** moves the chain:

**chain speed = ω R × cos(angle of the pin from that radius)**

- When the pin is on that radius (at the top, in our drawing), all of its speed goes along the chain: 1.357 m/s for our drive.
- Just before the next pin takes over, the pin is half a tooth past that radius (10.6°), and only 1.334 m/s goes along the chain.
- The next pin takes over half a tooth short of that radius, so the speed does not jump. Then the same thing happens again, once for every tooth.

This corner-to-corner jerk is called **polygonal action** (also chordal action).

As the pin passes that radius it moves out and then back, so the straight part of the chain moves up and down:

**rise and fall = R × (1 − cos(180°/z))**, which is 0.74 mm here.

We take the straight part of the chain to stay level while it rises and falls.

**A common wrong idea.** "The chain cannot slip, so its speed is perfectly steady." It cannot slip, and its speed still ripples, because it rides on a polygon.

**Where else.** A track or a step chain made of stiff pieces shows the same corner effect where it runs round its wheel.

**Quick check.** Where is the carrying pin when the chain moves fastest?

<!-- block: F08-FIG4 kind: figure -->
**Figure: the carrying pin at two places.**

For the author (brief): original procedural drawing of the top of the driver, twice. Left: the carrying pin at the top, its velocity arrow level, lying along the chain, labelled "1.357 m/s". Right: the pin half a tooth past the top, its velocity arrow tilted down at right angles to the radius, with the part along the chain drawn as a second arrow on the chain, labelled "1.334 m/s". Both arrows on one speed scale with a bar "1 m/s". Below, the chain speed against the driver's angle over three teeth, on an axis from 90 % to 100 % of the greatest speed, marked "The axis starts at 90 %".

Text alternative: "With the driver turning counter-clockwise, the carrying pin is first 10.6° before the top: its velocity is tilted, and only 1.334 m/s of it moves the chain. Half a tooth later it is at the top of the sprocket: it moves level, and the chain moves at 1.357 m/s."

<!-- block: F08-C4 kind: concept -->
## 4. More teeth, less ripple

The **ripple** in the chain's speed (its speed variation) is how much the speed changes, as a share of its greatest value:

**ripple = (greatest − least) / greatest = 1 − cos(180°/z)**

Only the number of teeth is in this formula. The pitch, the size and the speed are not.

| Teeth on the driver | Ripple |
|---|---|
| 9 | 6.03 % |
| 17 | 1.70 % |
| 25 | 0.79 % |

Doubling the teeth cuts the ripple to about a quarter: 15 teeth give 2.19 % and 30 teeth give 0.55 %.

**A common wrong idea.** "A big sprocket runs more smoothly because it is big." It is the number of teeth that counts. A 17-tooth sprocket for a 31.75 mm pitch is 172.8 mm across, twice the size of ours, and its ripple is the same 1.70 %.

**Where else.** A polygon with many sides is close to a circle. That is why a sprocket with many teeth behaves almost like a smooth wheel.

**Quick check.** If you keep the number of teeth and double the pitch, does the ripple change?

<!-- block: F08-FIG5 kind: figure -->
**Figure: three sprockets, three traces.**

For the author (brief): original procedural drawing of sprockets with 9, 17 and 25 teeth at the same pitch, side by side, each with its pin polygon and pitch circle. Below them, three speed traces on one axis from 90 % to 100 % of the greatest speed, each labelled with its tooth number.

Text alternative: "Sprockets of 9, 17 and 25 teeth at the same pitch, side by side. Under them, the speed of the chain over three teeth, for sprockets of 9, 17 and 25 teeth. It dips by 6.03 % with 9 teeth, 1.70 % with 17 and 0.79 % with 25."

The line for the drawing of the sprockets: "Sprockets of 9, 17 and 25 teeth at the same pitch, side by side, each with its polygon of pins and its pitch circle."

<!-- block: F08-C5 kind: concept -->
## 5. The mean speed, and how often it ripples

Over one whole turn the chain moves z pitches. So its **mean speed** is

**v mean = z × p × n / 60** (p in metres, n in rev/min)

For our drive: 17 × 0.015875 × 300/60 = 1.349 m/s. This is a little less than the greatest speed, 1.357 m/s, which is the speed of a pin on the pitch circle.

The speed ripples once for every tooth, so it ripples

**z × n / 60 times a second**

At 300 rev/min our 17 teeth give 85 ripples a second.

**A common wrong idea.** "The speed of the chain is ω R." That is only its greatest value. The mean is z p n / 60.

**Where else.** Anything that happens once per tooth repeats at this rate.

**Quick check.** How many ripples are there in one turn of the sprocket?

**Figure: the carrying pin and the speed over three teeth.** The two drawings of the carrying pin, and under them the speed trace, marked "The axis starts at 90 %".

Text alternative: "The carrying pin half a tooth before the top of the sprocket and then at the top, with the speed of the chain under them over three teeth. The speed dips once for every tooth, from 1.357 m/s to 1.334 m/s. The axis starts at 90 %."

<!-- block: F08-C6 kind: concept -->
## 6. A whole number of links

A chain is made of whole links, and usually an even number of them, so that inner and outer links take turns all the way round. To join an odd number you need one special cranked link.

First find how many pitches are needed to go round both sprockets with the shafts a distance C apart:

**K = (z₁ + z₂)/2 + 2C/p + ((z₂ − z₁)/(2π))² × p/C**

The three parts are:

- **(z₁ + z₂)/2** is the chain that lies round the sprockets, counted as half the teeth of each;
- **2C/p** is the two straight parts, each about as long as the distance between the shafts;
- **((z₂ − z₁)/(2π))² × p/C** is a small extra because the sprockets differ in size: the straight parts slope, and the chain goes more than half way round the large sprocket and less than half way round the small one. It is zero for equal sprockets and gets smaller as the shafts move apart.

This is a close estimate, not an exact length. Then round K **up** to the next even whole number, and move the shafts apart to suit. The second formula is the first one turned round: put the number of links you have chosen in place of K and solve for C. It is a quadratic in C, and the larger root is the one wanted.

**C = (p/4) × [(K − A) + √((K − A)² − 8B)]**, with A = (z₁ + z₂)/2 and B = ((z₂ − z₁)/(2π))²

**Why round up?** Then the shafts never end up closer together than you wanted. Some books take the nearest even number instead. For our drive that would give 90 links, with the shafts 493.2 mm apart, closer than you asked. This topic always rounds up.

For shafts 500 mm apart our drive needs 90.85 pitches. So use 92 links and set the shafts 509.2 mm apart. In a real drive one shaft can be moved a little to take up the chain, so 509.2 mm is where it should come to, not something to measure to a tenth of a millimetre.

**A chain can also be too short.** The two pitch circles cannot overlap, so the shafts can never be closer than the two pitch radii added together, R₁ + R₂. Put C = R₁ + R₂ into the formula for K: a chain must have more pitches than that. For our drive R₁ + R₂ = 139.3 mm, which gives 46.32 pitches, so a chain of 46 links will not go round. Real teeth stand out beyond the pitch circle, so a real drive needs even more room.

**A common wrong idea.** "A chain can be any length." It comes in whole pitches, and normally in pairs of pitches.

**Where else.** A toothed belt also comes only in whole numbers of teeth.

**Quick check.** Why not use 91 links?

<!-- block: F08-FIG6 kind: figure -->
**Figure: the whole chain.**

For the author (brief): original procedural drawing of the drive with all 92 links round both sprockets, the two shaft centres marked and the dimension "509.2 mm" between them.

Text alternative: "A chain of 92 links goes round the 17-tooth driver and the 38-tooth driven sprocket, whose shaft centres are 509.2 mm apart. The links on the sprockets are drawn; the straight parts between them are not."

<!-- section: F08-experiment route: experiment -->
# Experiment

For the author: one mode; an optional guess is never marked. The activity is chosen with one selector. On entry: the 17-tooth driver with a few links of chain leaving it along a straight part, at rest, no numbers, nothing moving, one instruction sentence. Play is offered in activities 1 and 2 only, slowed 100 times, with the words "Shown 100 times slower"; the numbers shown are always those of the real speed. With reduced motion the Play button reads "Step a whole tooth". The guess sits above the drawing and is optional: what answers it appears once the learner has guessed or done what the guess is about, and never on entry. Every number below is a model value.

<!-- block: F08-A001 kind: activity -->
## Activity 1. A chain on a polygon

**Starting state.** A driver with 17 teeth, chain pitch 15.875 mm, turning at 300 rev/min counter-clockwise. It is shown at rest, at the instant a new pin has just taken over the chain. The carrying pin has a ring round it. A height gauge beside the chain is magnified 20 times.

**Your task.** Turn the sprocket slowly and watch the straight part of the chain.

**Guess first (optional).** While the sprocket turns steadily, the speed of the chain will: stay the same / change a little / change a lot.

**What to do.** (Under More.)

1. Press Step once. Read the chain speed and note where the height gauge stands.
2. Press Step four more times, to the middle of the tooth. Each step turns the sprocket by one tenth of a tooth (2.12°). Look at both again.
3. Press Step five more times, to the end of one tooth.
4. Press Play and watch the gauge and the speed graph.

With reduced motion the last step names the button "Step a whole tooth".

**Beside the drawing.** After a turn: the chain speed now, where the carrying pin is, how far the chain has moved and the pin's height. After a guess or one whole tooth: also the greatest speed, the least speed and the ripple.

**What you see.**

| Teeth turned | Carrying pin | Chain has moved | Chain speed | Pin height above the centre |
|---|---|---|---|---|
| 0 | 10.6° before the top | 0 mm | 1.334 m/s | 42.46 mm |
| half | at the top | 7.94 mm | 1.357 m/s | 43.20 mm |
| one | a new pin, 10.6° before the top | 15.875 mm | 1.334 m/s | 42.46 mm |

"The chain rides on the corners of a polygon. Its straight part rises and falls 0.74 mm and its speed changes between 1.334 and 1.357 m/s, 85 times a second."

**Remember.** Only the part of the pin's speed along the chain moves the chain.

**Before a guess or a turn.** More gives the chain pitch, 15.875 mm, and the driver speed, 300 rev/min, counter-clockwise, and then only: "The results of this drive appear here after your guess, or once you have turned the sprocket."

**More.** Always: the chain pitch and the driver speed, the steps of "What to do", and "The teeth are drawn as a sketch. Their shape is not part of this model." After a guess or a turn: v = ω R × cos(angle of the pin from the top). The mean speed is z p n / 60 = 1.349 m/s. One tooth takes 0.0118 s at the real speed, and 1.18 s on this screen. Equations: "pitch-circle radius R = p / (2 sin(180°/z))", "chain speed v = ω R × cos(angle of the pin from the top)" and "chain moved = (whole teeth passed) × p + R × (sin(angle of the pin past the top) + sin(180°/z))". A graph of the chain speed against the driver's angle over three teeth, as a share of the greatest speed, on an axis that starts at 90 %, with the same points in a table.

**Done when.** One whole tooth has passed and the speed trace shows a whole ripple. There is no score. The page then says "You have explored this activity." and marks the activity's button.

For the author: controls: Play/Pause, Step, Reset this, More, Next. With the drawing in focus, the right arrow key does the same as Step. Text alternative of the stage, from the model, for example at three quarters of a tooth: "Driver turning counter-clockwise. The carrying pin is 5.3° past the top. The chain moves at 1.351 m/s, between 1.334 and 1.357 m/s."

<!-- block: F08-A002 kind: activity -->
## Activity 2. Choose the number of teeth

**Starting state.** The same chain pitch, 15.875 mm, and the same speed, 300 rev/min. The driver has 17 teeth and is at rest.

**Your task.** Choose 9, 17 or 25 teeth and compare.

**Guess first (optional).** With 9 teeth instead of 17, the ripple will be: smaller / about the same / larger.

**What to do.** (Under More.)

1. With 17 teeth, press Play and let one whole tooth pass.
2. Choose 9 teeth and do the same. The trace with 17 teeth stays on the graph for comparison.
3. Choose 25 teeth and do the same.

**Beside the drawing.** After a turn: the chain speed now, where the carrying pin is, how far the chain has moved and the pin's height. With the comparison (a guess, or 9 teeth and one other): also the greatest speed, the least speed and the ripple.

**When the number of teeth is changed** and an earlier trace is kept, the change is named, for example "Compared with 17 teeth, you now have 9." and, with the comparison, "The ripple was 1.70 % and is now 6.03 %."

**What you see.**

"With 9 teeth the speed ripples by 6.03 %. With 17 it is 1.70 %, and with 25 it is 0.79 %."

| | 9 teeth | 17 teeth | 25 teeth |
|---|---|---|---|
| Pitch-circle diameter | 46.4 mm | 86.4 mm | 126.7 mm |
| Greatest chain speed | 0.729 m/s | 1.357 m/s | 1.990 m/s |
| Least chain speed | 0.685 m/s | 1.334 m/s | 1.974 m/s |
| Ripple | 6.03 % | 1.70 % | 0.79 % |
| Rise and fall | 1.40 mm | 0.74 mm | 0.50 mm |
| Ripples a second | 45 | 85 | 125 |

**Remember.** The graph shows each speed as a share of its own greatest value, so that you compare ripple with ripple.

**Before a guess, or 9 teeth and one other.** More gives the chain pitch and the driver speed, and then only: "The comparison and the tables appear after your guess, or once you have played 9 teeth and one other number." The same sentence stands in place of the comparison if 17 and 25 teeth alone have been played.

**More.** The mean speeds are 0.714, 1.349 and 1.984 m/s. They rise with the number of teeth because each turn carries more pitches. The ripple is 1 − cos(180°/z):

| Teeth | 7 | 9 | 11 | 13 | 15 | 17 | 19 | 21 | 23 | 25 | 30 | 40 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Ripple (%) | 9.90 | 6.03 | 4.05 | 2.91 | 2.19 | 1.70 | 1.36 | 1.12 | 0.93 | 0.79 | 0.55 | 0.31 |

"The ripple, 1 − cos(180°/z), is close to π²/(2z²), so twice the teeth give about a quarter of the ripple." "The mean speed rises with the number of teeth, because each turn carries more pitches." Equations: "pitch-circle radius R = p / (2 sin(180°/z))", "ripple = 1 − cos(180°/z)" and "least teeth: z greater than 180° divided by the angle whose cosine is 1 − limit". The steps of "What to do" and the sentence about the teeth are there from the start.

**Done when.** You have played, or stepped through one tooth of, two different tooth numbers. There is no score. The page then says "You have explored this activity."

For the author: controls: teeth (9, 17, 25), Play/Pause, Reset this, More, Next. At the ends of the choice: "The sprockets on this rig have 9, 17 or 25 teeth." With reduced motion Step takes the place of Play.

<!-- block: F08-A003 kind: activity -->
## Activity 3. Count teeth, not diameters

**Starting state.** Two sprockets for a 15.875 mm chain, the driver at 300 rev/min counter-clockwise, shown still. The tooth numbers are not given, and the distance between the shafts is not yet chosen. The page says: "The driver turns at 300 rev/min counter-clockwise, and the chain pitch is 15.875 mm."

**Your task.** Count the teeth on both sprockets and find the driven speed. Then choose how far apart the shafts are.

**Guess first (optional).** To set the shafts 100 mm further apart, the chain will need about: 6 more links / 12 more links / 25 more links.

**What to do.** (Under More.)

1. Tap the driver, or press “Count the driver”, to count its teeth. Do the same for the driven sprocket.
2. Work out the driven speed from the two counts, and check it against the one shown.
3. Choose 400, 500 or 600 mm between the shafts.

**Beside the drawing.** The driver teeth and the driven teeth once counted, the driven speed once both are counted, and the number of links once a distance is chosen.

**What you see.**

- After both counts: "17 teeth drive 38, so the driven sprocket makes 134.2 rev/min, turning the same way."
- After choosing 500 mm: "For centres of about 500 mm the chain needs 90.85 pitches. Round up to 92 links, an even number, and move the shafts apart to 509.2 mm."

| Shafts wanted apart | Pitches needed | Links used | Shafts set apart |
|---|---|---|---|
| 400 mm | 78.34 | 80 | 413.3 mm |
| 500 mm | 90.85 | 92 | 509.2 mm |
| 600 mm | 103.39 | 104 | 604.9 mm |

**Remember.** Count teeth for the speed. Count whole links for the length. A real drive has one shaft that can be moved, to suit the chain.

**Before a guess, or two distances.** More gives the chain pitch and the driver speed, and then only: "The results appear here after your guess, or once you have tried two distances between the shafts."

**More.** The pitch-circle diameters are 86.4 and 192.2 mm. Their ratio is 2.225, not 2.235; using the diameters would give 134.8 rev/min, which is wrong. The chain lengths are 1270.0, 1460.5 and 1651.0 mm. The driven speed from the teeth, 134.2 rev/min, stands beside the one from the diameters. With the pitch circles touching the shafts would be 139.3 mm apart and the chain would need 46.32 pitches. "The distances here use the pitch circles only. Real teeth stand out beyond them, so a real drive needs more room." Equations: "pitch-circle diameter d = p / sin(180°/z)", "driven speed n₂ = n₁ × z₁/z₂", "pitches K = (z₁ + z₂)/2 + 2C/p + ((z₂ − z₁)/(2π))² × p/C" and "distance C = (p/4) × [(K − A) + √((K − A)² − 8B)], with A = (z₁ + z₂)/2 and B = ((z₂ − z₁)/(2π))²".

**Done when.** You have counted both sprockets and chosen one distance. There is no score. The page then says "You have explored this activity."

For the author: controls: tap a sprocket (the count is shown and announced to a screen reader), distance (400, 500, 600 mm), Reset this, More, Next. No Play: the picture is still. At the ends of the choice: "The shafts on this rig can be 400, 500 or 600 mm apart." The straight parts of the chain between the sprockets are drawn only if the proposed link to the belt geometry topic is approved; that link would also add to More: "Treated as a belt on the pitch circles, the drive would need 90.92 pitches for 500 mm, and 92 pitches would fit at 508.7 mm. This is a comparison of two simple models, not a correction." Without it, the chain is drawn on the teeth only and the number of links is given in words.

<!-- section: F08-solve route: solve -->
# Solved problems

Four methods are taught here, each with a worked example and at least one practice problem:

- the pitch circle, and the speed ratio from the tooth numbers;
- the greatest, least and mean chain speed, the ripple, and the rise and fall;
- the number of links and the distance between the shafts;
- the least number of teeth that keeps the ripple below a limit.

How answers are checked: each number has a small allowance. Numbers of teeth and links must be exact. A direction or a choice is checked on its own. Type answers in the unit shown beside the box. Keep at least five figures in a sine while you work, and round only your final answer.

<!-- block: F08-P001 kind: worked -->
## Worked example 1. One drive, from teeth to chain speed

**Given.** Chain pitch p = 15.875 mm. Driver z₁ = 17 teeth, driven sprocket z₂ = 38 teeth. The driver turns at 300 rev/min counter-clockwise.

**Find.** (a) Both pitch-circle diameters. (b) The driven speed and its direction. (c) The greatest, least and mean chain speed, the ripple, and the rise and fall of the straight part. (d) How many times a second the speed ripples.

**Diagram.** The two sprockets, with a turning arrow on the driver.

For the author: this drawing is F08-FIG7.

**Principle.** d = p / sin(180°/z). Count teeth for the speed. The chain speed is the part of the carrying pin's speed along the chain.

**Steps.**

1. (a) Driver: 180°/17 = 10.588°, and sin 10.588° = 0.18375. So d₁ = 15.875 / 0.18375 = **86.4 mm**.
2. Driven: 180°/38 = 4.737°, and sin 4.737° = 0.08258. So d₂ = 15.875 / 0.08258 = **192.2 mm**.
3. (b) ω₂/ω₁ = +17/38 = 0.447. So n₂ = 300 × 17/38 = **134.2 rev/min**, counter-clockwise, the same way as the driver.
4. (c) ω₁ = 300 × π/30 = 31.42 rad/s, and R₁ = 43.20 mm.
5. Greatest speed, pin at the top: 31.42 × 0.04320 = **1.357 m/s**.
6. Least speed, at a change of pin: 1.357 × cos 10.588° = **1.334 m/s**.
7. Mean speed: 17 × 0.015875 m × 300/60 = **1.349 m/s**.
8. Ripple: 1 − cos 10.588° = **1.70 %**.
9. Rise and fall: 43.20 × (1 − cos 10.588°) = **0.74 mm**.
10. (d) There is one ripple for every tooth: 17 × 300/60 = **85 a second**.

**Answers.** d₁ = **86.4 mm**, d₂ = **192.2 mm**; **134.2 rev/min**, counter-clockwise; chain speed **1.357**, **1.334** and **1.349 m/s** (greatest, least, mean); ripple **1.70 %**; rise and fall **0.74 mm**; **85** ripples a second.

**What it means.** The chain cannot slip, yet its speed ripples 85 times a second, because it rides on the corners of a polygon. If you had used the diameters for the speed you would have got 134.8 rev/min, which is wrong.

**Try it in the lab.** Activity 1 has this drive.

<!-- block: F08-FIG7 kind: figure -->
**Figure: the drive of Worked example 1.**

For the author (brief): original procedural drawing of the 17-tooth driver and the 38-tooth driven sprocket joined by a chain, a counter-clockwise arrow on each, the pitch 15.875 mm and the driver speed 300 rev/min written as given, and the carrying pin at the top of the driver with a level velocity arrow. No answer is written on it.

Text alternative: "A 17-tooth driver turning counter-clockwise at 300 rev/min drives a 38-tooth sprocket by a chain of 15.875 mm pitch. The pitch and the driver speed are written on the drawing, and the pin at the top of the driver, which carries the chain, has a level arrow for its velocity."

Written on the drawing: "Chain pitch p = 15.875 mm" and "Driver 300 rev/min".

<!-- block: F08-P002 kind: worked -->
## Worked example 2. How long is the chain?

**Given.** A chain of 15.875 mm pitch joins a 17-tooth driver and a 38-tooth driven sprocket (the drive of Worked example 1). The shafts are to be about 500 mm apart.

**Find.** How many links the chain needs, how long it is, and how far apart the shafts must be set.

**Diagram.** The two sprockets with the chain round both and the distance C between the centres.

For the author: this drawing is F08-FIG8.

**Principle.** Find the pitches by the length formula, round up to an even whole number, then solve for the distance.

**Steps.**

1. (z₁ + z₂)/2 = 27.5 and 2C/p = 2 × 500/15.875 = 62.992.
2. ((38 − 17)/(2π))² = 11.17, and p/C = 0.03175. Their product is 0.355.
3. K = 27.5 + 62.992 + 0.355 = **90.85 pitches**.
4. Round up to an even whole number: **92 links**.
5. Length: 92 × 15.875 = **1460.5 mm**.
6. Distance for 92 links: A = 27.5, so K − A = 64.5; 8B = 89.37; √(64.5² − 89.37) = 63.80.
7. C = (15.875/4) × (64.5 + 63.80) = **509.2 mm**.

**Answers.** **92 links**, **1460.5 mm** of chain, shafts **509.2 mm** apart.

**What it means.** The shafts move 9.2 mm further apart than you first wanted. The length formula is a close estimate: treating the chain as a belt on the two pitch circles would give 508.7 mm. A real drive has one shaft that can be moved, so the chain is set by adjusting it.

**Try it in the lab.** Activity 3 has this drive.

<!-- block: F08-FIG8 kind: figure -->
**Figure: the drive of Worked example 2.**

For the author (brief): original procedural drawing of the 17-tooth driver and the 38-tooth driven sprocket with the chain round both, and the distance between the shaft centres marked with the letter C only. No answer is written on it.

Text alternative: "A chain goes round a 17-tooth driver and a 38-tooth driven sprocket. The distance between the shaft centres, C, is to be found."

<!-- block: F08-P003 kind: practice -->
## Practice 2. A drive turning clockwise

**Given.** Chain pitch 19.05 mm. A 21-tooth driver and a 57-tooth driven sprocket. The driver turns at 480 rev/min clockwise. The shafts are to be about 760 mm apart.

**Find.** Both pitch-circle diameters; the driven speed and its direction; the greatest, least and mean chain speed; the ripple; the number of links; the distance between the shafts that suits them; and whether a chain of 60 links could go round these sprockets.

**Your answers.**

- Driver pitch-circle diameter: ______ mm
- Driven pitch-circle diameter: ______ mm
- Driven speed: ______ rev/min
- The driven sprocket turns: counter-clockwise / clockwise
- Greatest chain speed: ______ m/s
- Least chain speed: ______ m/s
- Mean chain speed: ______ m/s
- Ripple: ______ %
- Number of links: ______
- Distance between the shafts: ______ mm
- Could a chain of 60 links go round these sprockets? yes / no

**Hint 1.** d = p / sin(180°/z). Count teeth for the speed.

**Hint 2.** Round the pitches up to an even whole number, then solve for the distance. For the last part, find the pitches needed when C = R₁ + R₂.

**Solution.**

1. d₁ = 19.05 / sin 8.571° = 19.05 / 0.14904 = **127.8 mm**.
2. d₂ = 19.05 / sin 3.158° = 19.05 / 0.05509 = **345.8 mm**.
3. n₂ = 480 × 21/57 = **176.8 rev/min**, **clockwise**, the same way as the driver.
4. ω₁ = 480 × π/30 = 50.265 rad/s and R₁ = 63.908 mm. Greatest speed 50.265 × 0.063908 = **3.212 m/s**. (With the driver turning clockwise the chain runs onto it along the bottom; the speeds are found in the same way.)
5. Least speed 3.212 × cos 8.571° = **3.176 m/s**. Mean speed 21 × 0.01905 × 480/60 = **3.200 m/s**.
6. Ripple 1 − cos 8.571° = **1.12 %**.
7. K = 39 + 79.79 + 32.83 × 0.02507 = 119.61 pitches, so **120 links**, 2286.0 mm of chain.
8. K − A = 81 and 8B = 262.6, so C = (19.05/4) × (81 + √(81² − 262.6)) = **763.7 mm**.
9. With the pitch circles touching, C = R₁ + R₂ = 63.908 + 172.906 = 236.8 mm, and K = 39 + 24.86 + 2.64 = 66.50 pitches. 60 links are fewer, so a chain of 60 links will **not** go round.

**Answers.** **127.8 mm**, **345.8 mm**; **176.8 rev/min** clockwise; **3.212**, **3.176**, **3.200 m/s**; ripple **1.12 %**; **120 links**; **763.7 mm**; 60 links: **no**.

For the author (marking): diameters in mm, atol 0.06 mm, rtol 0; shaft speed atol 0.05 rev/min, rtol 0.002; chain speeds atol 0.0005 m/s, rtol 0.001; ripple atol 0.005 percentage points, rtol 0.002; links exact (120); distance atol 0.05 mm, rtol 0.002; direction and yes or no marked on their own. Slips: 127.3 mm or 345.6 mm: "The pitch is a straight distance, not an arc round the circle. Use d = p / sin(180°/z)." "Yes" for 60: "Find the pitches needed with the two pitch circles just touching, and compare that with 60." counter-clockwise: "A chain turns both sprockets the same way as each other." 119 links: "Round up, and to an even number." A greatest speed typed as the mean: "The mean is z p n / 60, not ω R."

<!-- block: F08-P004 kind: practice -->
## Practice 1. Same ratio, different teeth

**Given.** Chain pitch 12.7 mm. The driver turns at 600 rev/min, and the speed is to be reduced 3 to 1. Compare drive A, 11 teeth driving 33, with drive B, 25 teeth driving 75.

**Find.** For each: the pitch-circle diameter of the driver; the greatest, least and mean chain speed; the ripple; the rise and fall; how many times a second the speed ripples; and the driven speed. Which drive runs more smoothly?

**Your answers.**

| Box | Drive A | Drive B | Unit |
|---|---|---|---|
| Driver pitch-circle diameter | ______ | ______ | mm |
| Greatest chain speed | ______ | ______ | m/s |
| Least chain speed | ______ | ______ | m/s |
| Mean chain speed | ______ | ______ | m/s |
| Ripple | ______ | ______ | % |
| Rise and fall | ______ | ______ | mm |
| Ripples a second | ______ | ______ | |
| Driven speed | ______ | ______ | rev/min |

Which drive runs more smoothly? drive A / drive B / both the same

**Hint 1.** Both drives have the same ratio, so they give the same driven speed.

**Hint 2.** The ripple depends on the driver's teeth only.

**Solution.**

1. Drive A: d = 12.7 / sin 16.36° = 12.7 / 0.28173 = **45.1 mm**, so R = 22.54 mm. Drive B: d = 12.7 / sin 7.2° = 12.7 / 0.12533 = **101.3 mm**, so R = 50.66 mm.
2. ω = 600 × π/30 = 62.83 rad/s, and there are 10 turns a second.
3. Drive A: greatest **1.416 m/s**, least **1.359 m/s**, mean 11 × 0.0127 × 10 = **1.397 m/s**.
4. Drive B: greatest **3.183 m/s**, least **3.158 m/s**, mean 25 × 0.0127 × 10 = **3.175 m/s**.
5. Ripple: A **4.05 %**, B **0.79 %**. Rise and fall: A **0.91 mm**, B **0.40 mm**.
6. There is one ripple for every tooth: A 11 × 10 = **110** a second, B 25 × 10 = **250** a second.
7. Driven speed: 600/3 = **200.0 rev/min** for both, the same way as the driver.

**Answers.** A: **45.1 mm**; **1.416**, **1.359**, **1.397 m/s**; **4.05 %**; **0.91 mm**; **110** a second. B: **101.3 mm**; **3.183**, **3.158**, **3.175 m/s**; **0.79 %**; **0.40 mm**; **250** a second. Both **200.0 rev/min**. Drive B runs more smoothly: about a fifth of the ripple, although its chain moves more than twice as fast.

For the author (marking): diameter atol 0.06 mm, rtol 0; chain speeds atol 0.0005 m/s, rtol 0.001; ripple atol 0.005 percentage points, rtol 0.002; rise and fall atol 0.005 mm, rtol 0.002; ripples a second atol 0.05 per second, rtol 0.002; driven speed atol 0.05 rev/min, rtol 0.002; the choice marked on its own. Slips: "Drive A, because it is slower": "Smoothness here means a small ripple. Compare the ripples, not the speeds."

<!-- block: F08-P005 kind: worked -->
## Worked example 3. How many teeth for a smooth enough drive?

**Given.** The speed of a conveyor's drive chain must ripple by less than 2 %. The chain pitch is 12.7 mm and the driver turns at 200 rev/min. The conveyor shaft must turn 2.5 times slower than the driver.

**Find.** (a) The least number of teeth on the driver. (b) Its pitch-circle diameter and the greatest, least and mean chain speed. (c) The teeth and the speed of the conveyor sprocket.

**Diagram.** The two sprockets, with a turning arrow on the driver.

For the author: this drawing is F08-FIG9.

**Principle.** The ripple is 1 − cos(180°/z). Turn the condition round to find z.

**Steps.**

1. (a) 1 − cos(180°/z) < 0.02 means cos(180°/z) > 0.98.
2. So 180°/z must be less than 11.48°, and z must be greater than 180/11.48 = 15.68.
3. A sprocket has a whole number of teeth: **16 teeth**. Check: 15 teeth ripple by 2.19 %, which is too much; 16 teeth ripple by 1.92 %.
4. (b) d = 12.7 / sin 11.25° = **65.1 mm**.
5. ω = 200 × π/30 = 20.94 rad/s. Greatest **0.682 m/s**, least **0.669 m/s**, mean 16 × 0.0127 × 200/60 = **0.677 m/s**.
6. (c) Conveyor sprocket: 16 × 2.5 = **40 teeth**, turning at 200 × 16/40 = **80.0 rev/min**, the same way.

**Answers.** **16 teeth**; **65.1 mm**; **0.682**, **0.669**, **0.677 m/s**; **40 teeth**, **80.0 rev/min**.

**What it means.** A limit on the ripple is a limit on the number of teeth of the driving sprocket. Changing the pitch or the speed would not have helped.

<!-- block: F08-FIG9 kind: figure -->
**Figure: the drive of Worked example 3.**

For the author (brief): original procedural drawing of a small driving sprocket and a larger conveyor sprocket joined by a chain, turning the same way, the driver marked 200 rev/min and the pitch 12.7 mm. The teeth are a sketch that cannot be counted; the tooth numbers are labelled z₁ = ? and z₂ = ? until the answers are revealed.

Text alternative: "A chain joins a small driving sprocket, turning at 200 rev/min, to a larger conveyor sprocket that turns the same way, more slowly. The chain pitch, 12.7 mm, and the driver speed are written on the drawing. The two tooth numbers are the unknowns."

Written on the drawing: "Chain pitch p = 12.7 mm", "Driver 200 rev/min", "z₁ = ?" and "z₂ = ?".

<!-- block: F08-P006 kind: practice -->
## Practice 3. Teeth or size?

**Given.** (a) The ripple must be less than 0.5 %. (b) Sprocket A has 32 teeth for a 25.4 mm chain. Sprocket B has 16 teeth for a 50.8 mm chain. Each sprocket is used as the driver of its own drive.

**Find.** (a) The least number of teeth. (b) Both pitch-circle diameters and both ripples. Which sprocket runs more smoothly?

**Your answers.**

- (a) Least number of teeth: ______ teeth
- (b) Sprocket A, pitch-circle diameter: ______ mm
- (b) Sprocket B, pitch-circle diameter: ______ mm
- (b) Sprocket A, ripple: ______ %
- (b) Sprocket B, ripple: ______ %
- Which sprocket runs more smoothly? sprocket A / sprocket B / both the same

**Hint 1.** z must be greater than 180° divided by the angle whose cosine is 1 − 0.005.

**Hint 2.** The ripple depends on the number of teeth, not on the size.

**Solution.**

1. (a) The angle whose cosine is 0.995 is 5.732°. So z > 180/5.732 = 31.40, and the least is **32 teeth**. With 31 teeth the ripple would be 0.51 %.
2. (b) A: d = 25.4 / sin 5.625° = **259.1 mm**. B: d = 50.8 / sin 11.25° = **260.4 mm**.
3. Ripple: A **0.48 %**, B **1.92 %**.

**Answers.** **32 teeth**. **259.1 mm** and **260.4 mm**; **0.48 %** and **1.92 %**. A runs more smoothly. The two sprockets are almost the same size, but A has a quarter of the ripple because it has twice the teeth.

For the author (marking): teeth exact (32); diameters atol 0.06 mm, rtol 0; ripples atol 0.005 percentage points, rtol 0.002; the choice marked on its own. Slips: 258.7 mm: "The pitch is a straight distance, not an arc round the circle. Use d = p / sin(180°/z)." 31: "31 teeth ripple by 0.51 %, still above 0.5 %. The ripple must be below the limit." "They are equally smooth, being the same size": "Size does not set the ripple. Put each number of teeth into 1 − cos(180°/z)."

<!-- section: F08-assessment route: assessment -->
# Assessment

For the author: one question at a time with a question list; Check, a hint on request (two steps), free retry, and after a correct answer the short solution line. No item uses the case set in the lab. Every item that names a direction of rotation draws it with a curved arrow. The printed answer is always accepted.

<!-- block: F08-P101 kind: item -->
## Question 1

A chain of 12.7 mm pitch runs on a 19-tooth driver and a 47-tooth driven sprocket. The driver turns at 720 rev/min counter-clockwise. Find both pitch-circle diameters and the driven speed. Which way does the driven sprocket turn?

- Driver pitch-circle diameter: ______ mm
- Driven pitch-circle diameter: ______ mm
- Driven speed: ______ rev/min
- The driven sprocket turns: counter-clockwise / clockwise

**Hint 1.** d = p / sin(180°/z).

**Hint 2.** Count teeth for the speed.

For the author (marking): driver diameter 77.2 mm and driven diameter 190.1 mm, atol 0.06 mm, rtol 0; driven speed 291.1 rev/min, atol 0.05 rev/min, rtol 0.002; direction: counter-clockwise, marked on its own. Slips: 292.2 rev/min: "You used the ratio of the pitch diameters. Count teeth: 720 × 19/47." 1781.1 rev/min: "The driven sprocket has more teeth, so it turns more slowly." 76.8 mm or 190.0 mm: "The pitch is a straight distance, not an arc round the circle. Use d = p / sin(180°/z)." Clockwise: "A chain turns both sprockets the same way."

**Short solution.** d₁ = 12.7 / sin(180°/19) = 77.2 mm, d₂ = 12.7 / sin(180°/47) = 190.1 mm; n₂ = 720 × 19/47 = 291.1 rev/min, counter-clockwise.

<!-- block: F08-P102 kind: item -->
## Question 2

A 15-tooth driver for a 15.875 mm chain turns at 900 rev/min. The driven sprocket must turn at 300 rev/min. How many teeth does it need, and what is its pitch-circle diameter?

- Teeth on the driven sprocket: ______ teeth
- Its pitch-circle diameter: ______ mm

**Hint 1.** The slower sprocket needs more teeth: z₂ = z₁ × n₁/n₂.

**Hint 2.** d = p / sin(180°/z).

For the author (marking): 45 teeth, exact; diameter 227.6 mm, atol 0.06 mm, rtol 0. Slips: 229.1 mm: "That is three times the driver's 76.4 mm. Pitch diameters are not in the ratio of the teeth. Use d = p / sin(180°/45)." 227.4 mm: "The pitch is a straight distance, not an arc round the circle. Use d = p / sin(180°/45)." 5 teeth: "The slower sprocket needs more teeth, not fewer."

**Short solution.** z₂ = 15 × 900/300 = 45; d₂ = 15.875 / sin(180°/45) = 227.6 mm.

<!-- block: F08-P103 kind: item -->
## Question 3

A 13-tooth driver for a 19.05 mm chain turns at 400 rev/min. Find the greatest, least and mean speed of the chain.

- Greatest chain speed: ______ m/s
- Least chain speed: ______ m/s
- Mean chain speed: ______ m/s

**Hint 1.** Greatest: ω R. Least: ω R cos(180°/z).

**Hint 2.** Mean: teeth × pitch × turns per second.

For the author (marking): greatest 1.667 m/s, least 1.619 m/s, mean 1.651 m/s, atol 0.0005 m/s, rtol 0.001. Slips: 1.667 for the mean: "That is the speed of a pin on the pitch circle, which is the greatest chain speed. The mean is z p n / 60." 1.619 for the greatest, or 1.667 for the least: "The chain is fastest when the pin's velocity points straight along the chain. The cosine factor belongs to the least speed."

**Short solution.** R = 39.80 mm and ω = 41.89 rad/s: greatest 1.667 m/s; least 1.667 × cos(180°/13) = 1.619 m/s; mean 13 × 0.01905 × 400/60 = 1.651 m/s.

<!-- block: F08-P104 kind: item -->
## Question 4

The sprocket turns at a steady speed and the chain cannot slip. Why does the speed of the chain still ripple? Choose one.

- (A) The pin carrying the chain moves on a circle, so its speed along the chain changes.
- (B) The chain slips a little on each tooth and then catches up with the sprocket.
- (C) The links stretch a little and spring back each time a tooth takes the load.
- (D) The sprocket itself speeds up and slows down a little once for every tooth.

**Hint 1.** Look at the pin that carries the chain.

**Hint 2.** Which part of its velocity moves the chain?

For the author (marking): (A), exact. Slips: (B): "A chain cannot slip: each tooth holds a pin." (C): "The links are rigid in this model, and the speed still ripples." (D): "The sprocket turns steadily. The chain's speed ripples all the same."

**Short solution.** (A): the chain moves with the part of the carrying pin's velocity that lies along it.

<!-- block: F08-P105 kind: item -->
## Question 5

The speed of a chain must ripple by less than 1.5 %. What is the least number of teeth on the driver?

- Least number of teeth: ______ teeth

**Hint 1.** 1 − cos(180°/z) < 0.015.

**Hint 2.** z must be greater than 180° divided by the angle whose cosine is 0.985.

For the author (marking): 19, exact. Slips: 18: "18 teeth give 1.52 %, just above 1.5 %. The ripple must be below the limit."

**Short solution.** z must be greater than 180° divided by the angle whose cosine is 0.985, which is 18.12, so 19 teeth.

<!-- block: F08-P106 kind: item -->
## Question 6

A chain of 12.7 mm pitch joins a 15-tooth sprocket and a 45-tooth sprocket, with the shafts about 450 mm apart. How many links should the chain have, how long is it, and how far apart must the shafts then be?

- Number of links: ______ links
- Chain length: ______ mm
- Distance between the shafts: ______ mm

**Hint 1.** K = (z₁ + z₂)/2 + 2C/p + ((z₂ − z₁)/(2π))² × p/C.

**Hint 2.** Round up to an even whole number, then solve for the distance.

For the author (marking): 102 links, exact; chain length 1295.4 mm, atol 0.05 mm, rtol 0.002; distance 453.1 mm, atol 0.05 mm, rtol 0.002. Slips: 101: "Round the pitches up, not down, and finish on an even number of links."

**Short solution.** K = 101.51, so 102 links; length 102 × 12.7 = 1295.4 mm; C = 453.1 mm.

<!-- block: F08-P107 kind: item -->
## Question 7

An 11-tooth driver for a 25.4 mm chain turns at 150 rev/min. By how much does the straight part of the chain rise and fall, and how many times a second does its speed ripple?

- Rise and fall: ______ mm
- Ripples: ______ a second

**Hint 1.** Rise and fall: R × (1 − cos(180°/z)).

**Hint 2.** There is one ripple for every tooth.

For the author (marking): rise and fall 1.83 mm, atol 0.005 mm, rtol 0.002; 27.5 ripples a second, atol 0.05 per second, rtol 0.002. Slips: 2.5: "That is the number of turns a second. Each turn has 11 teeth, and each tooth gives one ripple." 1.03 mm: "You used the pitch in place of the pitch-circle radius."

**Short solution.** R = 45.08 mm, so rise and fall = 45.08 × (1 − cos(180°/11)) = 1.83 mm; 11 × 150/60 = 27.5 times a second.

<!-- block: F08-P108 kind: item -->
## Question 8

A chain of 15.875 mm pitch joins a 19-tooth sprocket and a 57-tooth sprocket. (a) The chain has 110 links. How far apart must the shafts be? (b) Could a chain of 64 links be used on these sprockets?

- (a) Distance between the shafts: ______ mm
- (b) Could a chain of 64 links be used? yes / no

**Hint 1.** C = (p/4) × [(K − A) + √((K − A)² − 8B)].

**Hint 2.** Work out the pitches needed when the two pitch circles just touch.

For the author (marking): distance 563.3 mm, atol 0.05 mm, rtol 0.002; (b) no, marked on its own. Slips: "Yes" for 64: "Find the pitches needed with the two pitch circles just touching, and compare that with 64."

**Short solution.** (a) A = 38, K − A = 72, C = 563.3 mm. (b) No: with the pitch circles touching, 192.3 mm apart, the length formula already asks for 65.25 pitches.

<!-- section: F08-summary route: summary -->
# Recap

<!-- block: F08-summary kind: recap -->
## What to take away

A chain cannot slip, but it rides on a polygon. Count teeth for the ratio, and use more teeth for a smoother drive.

**Formula sheet.** Subscript 1 is the driver and 2 the driven sprocket.

| Quantity | Formula | Condition |
|---|---|---|
| Pitch-circle diameter | d = p / sin(180°/z) | p is the straight distance from pin to pin |
| Speed ratio | ω₂/ω₁ = +z₁/z₂, so n₂ = n₁ z₁/z₂ | average over whole teeth; both turn the same way |
| Greatest and least chain speed | ω₁ R₁ and ω₁ R₁ cos(180°/z₁) | driver at a steady speed; straight part running onto the driver kept level; greatest when the carrying pin is on the radius at right angles to that part |
| Mean chain speed | z₁ p n₁/60 | n₁ in rev/min |
| Ripple | 1 − cos(180°/z₁) of the greatest speed | depends on the teeth only |
| Ripples a second | z₁ n₁/60 | n₁ in rev/min |
| Rise and fall | R₁ (1 − cos(180°/z₁)) | straight part running onto the driver (top or bottom, by the direction of turning) kept level |
| Least teeth for a ripple below a limit | the next whole number above 180° divided by the angle whose cosine is 1 − limit | limit as a fraction |
| Pitches in the chain | K = (z₁ + z₂)/2 + 2C/p + ((z₂ − z₁)/(2π))² p/C | a close estimate; round up to an even whole number, so the shafts end up no closer than wanted |
| Distance for K links | C = (p/4)[(K − A) + √((K − A)² − 8B)] | A = (z₁ + z₂)/2, B = ((z₂ − z₁)/(2π))² |
| Chain too short | the links must be more than K worked out with C = R₁ + R₂ | pitch circles only; real teeth need more room |

**What this topic leaves out.** The links and sprockets are treated as perfectly rigid. The straight part of the chain is kept level. The driven sprocket has a small ripple of its own, which depends on the length of the straight part and on how the two sprockets are set; only its average speed is given here. The length formula is an estimate. Nothing here is about loads, wear, noise or life. The chains and speeds are teaching values.

**Wrong ideas to leave behind.**

- "No slip means a perfectly steady speed." The chain rides on corners, so its speed ripples.
- "The speed ratio is the ratio of the pitch diameters." Count teeth.
- "The pitch is measured along the circle." It is a straight distance between pins.
- "A chain may have any length." It has a whole number of links, usually even.
- "A big sprocket runs smoothly because it is big." The number of teeth sets the ripple.

**Next topic.** Slider-crank forces and torque.

**Look back.** *Gear terminology and ratio*, where the speed ratio and its sign come from. *Belt geometry and speed ratio*, the belt that a chain replaces.

**Print.** This formula sheet and the take-away make a one-page sheet.
