<!--
Front matter (not learner text)
topic: D07 Rotating mass balance: one plane
content version: D07-content-0.2
date: 24 December 2026
SSOT revision: 0.4 (topics/D07-rotating-mass-balance-one-plane/SSOT.md)
status: draft
authority: On 24 December 2026 the owner, having been told that Phase B waited on their acceptance of the specifications, instructed "resume the task and finish fully". That is the go-ahead for Phase B only; it is not a scope review, a source check or a faculty approval.
T0 BLOCKED; not faculty-reviewed.
numbers: every number is taken from reference/d07_reference_output.txt, rounded as SSOT 2.5 and 3.6 say (3 significant figures for results, 4 in working steps, angles to one decimal); reference/check_content.py checks them.
markers: a line "block: ID kind: K" inside an HTML comment starts a block; a line "section: ID route: R" starts a route. Markers, and every part headed "For the author", are not learner text.
-->

<!-- section: D07-intro route: intro -->
<!-- block: D07-intro kind: overview -->
# Rotating mass balance: one plane

## Overview

**Why it matters.** A fan or a car wheel that is fine at low speed can start to shake as it speeds up. At a tyre shop the wheel is spun on a machine, and a small clip-on weight is fixed to the rim. After that the wheel runs smoothly. (A wide car wheel usually gets a weight on each side, which needs two planes: that is the next topic. Here we treat one thin disc.) In this topic you find out where that weight must go, and how heavy it must be.

**The question.** Where, and how heavy, must the balance mass be?

**Before you start.** In *Links, joints and constrained motion* you saw a link that turns about a fixed pin. Here the link is a disc fixed to a shaft, turning in its bearings. You will also use three school skills: adding arrows (vectors) head to tail or by their x and y parts, finding an angle from its x and y parts, and changing rev/min to rad/s (multiply by π/30).

**What you will be able to do.**

- Find the shake of several masses fixed in one plane of a disc, its size and its direction, by adding arrows, both by numbers and by drawing to scale.
- Find the balance mass for a given radius (or the radius for a given mass), and the angle where it goes, and check that the arrows close.
- Find the force the spinning disc puts on its two bearings together, and say how it changes when the speed changes.
- Explain why a balanced disc rests in any position on level knife edges, and find how hard gravity turns a disc that is not balanced.

**Time.** About 45 minutes.

**Start here.** Start the experiment. You can read the Concepts first if you prefer.

<!-- block: D07-FIG1 kind: figure -->
**Figure: the disc of this topic.**

For the author (brief): an original end view drawn from the model. A disc on a shaft, seen from the shaft's end, with the fixed x axis to the right and the y axis up. A short reference mark on the rim at 0°, and a counter-clockwise arrow labelled "angles". Three masses as filled dots, area growing with mass: "0.20 kg" at 150 mm on the 0° line; "0.15 kg" at 120 mm on the 90° line; "0.10 kg" at 180 mm on the 210° line. Bearing housing and frame in the ground colour. No numbers other than the three mass labels.

Text alternative: "End view of a disc on its shaft. Three masses are fixed to the disc: 0.20 kg at 150 mm to the right of the centre (0°), 0.15 kg at 120 mm straight up (90°), and 0.10 kg at 180 mm down and to the left (210°). Angles are measured counter-clockwise from the reference mark."

<!-- section: D07-concepts route: concepts -->
<!-- block: D07-words kind: concept -->
# Concepts

## Words and symbols

- **0° mark:** a line marked on the disc. Angles on the disc are measured from it. In the drawings it points to the right at the start.
- **θ (theta):** the angle of a mass on the disc, measured from the 0° mark, counter-clockwise as you look at the end of the shaft, as in every drawing here. **Clockwise** and **counter-clockwise** always mean as seen from that same end.
- **m:** a mass, in kg. **r:** its distance from the axis of the shaft, in m or mm. **ω (omega):** how fast the disc turns, in rad/s.
- **m r:** the mass times its distance, in kg·mm (1 kg·m = 1000 kg·mm) or g·mm for small ones.
- **U:** the unbalance, all the m r of the disc added as arrows. It has a size and a direction. **|U|** means its size alone. **U_x** and **U_y** are its parts to the right and upward.
- **m_c** and **r_c:** the balance mass and its distance from the axis (c for correction).
- **Force on the bearings:** the force from the turning masses on the two bearings, both together, in N.
- **g:** the pull of gravity on each kilogram. Use 9.81 m/s² in your working. The experiment uses 9.80665, which gives the same answers to three figures.
- **N:** after a number it means newtons. In a formula, N₁ and N₂ are speeds in rev/min.

<!-- block: D07-C1 kind: concept -->
## 1. A mass off the axis pulls outward

**Predict first.** Move the mass twice as far from the axis. How much harder does it pull?

A mass fixed to a spinning disc is carried round a circle. Anything moving on a circle at a steady speed is accelerating toward the centre, by ω² r. So the disc must pull the mass inward with a force m r ω². The mass pulls back on the disc just as hard, outward, along the line from the axis through the mass. The disc passes that pull to its bearings.

The pull turns with the disc. The bearings are pushed one way, then the other, once every turn. That is the shake you feel.

- m is the mass in kg, r its distance from the axis in m, ω the speed in rad/s. The units come out as kg · m · (rad/s)² = N.
- Example: the 0.20 kg mass of our disc sits at 150 mm, so m r = 0.03 kg·m. At 1200 rev/min, ω = 125.7 rad/s, and the pull is 0.03 × 125.7² = **474 N**.

**A common wrong idea.** "Only the mass matters." The radius counts just as much: twice as far out pulls twice as hard. The same 0.20 kg mass at 300 mm pulls 947 N.

<!-- block: D07-FIG2 kind: figure -->
**Figure: one mass and its pull.**

For the author (brief): a still of the disc with only the 0.20 kg mass, at 150 mm on the 0° line. An arrow from the shaft centre outward through the mass, labelled "474 N at 1200 rev/min". A small curved arrow on the disc shows that the pull turns with it.

Text alternative: "One 0.20 kg mass at 150 mm from the axis. At 1200 rev/min it pulls the disc outward, along the line through the mass, with 474 N. The pull turns with the disc."

<!-- block: D07-C2 kind: concept -->
## 2. Several masses: add the pulls as arrows

**Predict first.** Will the total pull point toward the heaviest mass?

Each mass pulls along its own line, so the pulls do not simply add as numbers. Draw each pull as an arrow, the tail of each on the head of the one before. The arrow from the first tail to the last head is the total pull. The shape made by the arrows head to tail, with the arrow that closes it, is called the **polygon**.

You can also add the arrows by parts. Each arrow has an x part (its length × cos θ, where θ is the angle of its mass) and a y part (its length × sin θ). Add all the x parts, add all the y parts, and the two sums are the parts of the total.

Both ways give the same answer, and the order in which you add the arrows does not change it.

<!-- block: D07-FIG3 kind: figure -->
**Figure: the arrows of our disc, head to tail.**

For the author (brief): a polygon drawn at the printed scale "10 units = 5 kg·mm". Arrow 1, 60 units at 0° (the 0.20 kg mass, 30 kg·mm). From its head, arrow 2, 36 units at 90° (the 0.15 kg mass, 18 kg·mm). From its head, arrow 3, 36 units at 210° (the 0.10 kg mass, 18 kg·mm). Then, in the comparison colour and dashed, the arrow from the first tail to the last head, labelled "total: 17.0 kg·mm at 32.0°". Each arrow's length is its mass's m r: the pull at any one speed is that times ω², the same factor for all. The heads are at (60, 0), (60, 36) and (28.82, 18) units. Label "On the disc".

Text alternative: "Three arrows head to tail: 30 kg·mm at 0°, then 18 kg·mm at 90°, then 18 kg·mm at 210°. Each length stands for that mass's m r. The dashed arrow from the start to the last head is their total, 17.0 kg·mm at 32.0°."

<!-- block: D07-C3 kind: concept -->
## 3. m r measures the shake; the speed comes last

**Predict first.** Twice the speed: twice the force, or four times?

Every pull carries the same factor ω². So leave ω² out until the end. Add the values of m r as arrows. The total is called the **unbalance**, U. It is measured on the disc, in kg·mm (or kg·m).

For our disc the three values of m r are 30, 18 and 18 kg·mm. Added as arrows they give U = **17.0 kg·mm at 32.0°**.

The force on the two bearings together is then ω² times the size of U:

- at 600 rev/min, 67.1 N;
- at 1200 rev/min, 268 N;
- at 2400 rev/min, 1070 N.

Twice the speed gives four times the force, because the speed is squared. The unbalance itself does not change with speed, so a stiff disc like this one, balanced at one speed, is balanced at every speed.

The disc's steady weight also rests on the bearings, but it does not turn. This topic is about the part of the bearing force that turns with the disc.

**Two common wrong ideas.** "The force grows in proportion to the speed." No: it grows with the square of the speed. "A rotor balanced at one speed must be balanced again at another." Not for a stiff disc like this one: its balance depends on m r only, and the speed is not in it.

<!-- block: D07-C4 kind: concept -->
## 4. The closing arrow is the balance

**Predict first.** Where does the balance mass go: opposite the 0.20 kg mass, or somewhere else?

Add one more arrow that brings the polygon back to where it started. Then the total is zero, and nothing pulls on the bearings. That closing arrow is the **balance mass**. It is as long as U and points the opposite way:

  m_c r_c = |U|, at the angle of U plus 180°.

Only the product m_c r_c is fixed. For our disc |U| = 17.0 kg·mm, so 0.106 kg at 160 mm balances it, and so does 0.212 kg at 80 mm. Both go at 212.0°.

Drilling material out does the same job from the other side. Removing material of m r = |U| at the angle of U itself, on the heavy side, also closes the polygon.

**Two common wrong ideas.** "The balance goes opposite the heaviest mass." It goes opposite U, and the other masses pull too. Our heaviest mass is at 0°, so "opposite" would be 180°; the right angle is 212.0°. "A heavier balance mass is always better." A heavier mass in the same place over-corrects and leaves a shake the other way.

<!-- block: D07-FIG4 kind: figure -->
**Figure: the polygon closed by the balance.**

For the author (brief): the polygon of the previous figure at the same scale, with the balance arrow added from the last head back to the start, dashed, in the output colour, labelled "balance, 17.0 kg·mm at 212.0°" (34.0 units long). Beside it, a small end view showing two equal choices on the 212.0° line: "0.106 kg at 160 mm" and "0.212 kg at 80 mm".

Text alternative: "The three arrows and a fourth, dashed arrow from the last head back to the start: 17.0 kg·mm at 212.0°. The polygon is closed. Either 0.106 kg at 160 mm or 0.212 kg at 80 mm, both on the 212.0° line, gives that arrow."

<!-- block: D07-C5 kind: concept -->
## 5. Static balance: the knife-edge test

**Predict first.** If you let an unbalanced disc go on knife edges, where does it stop?

Rest the shaft on two level knife edges and let go. Gravity pulls each mass down. If the disc is not balanced, the pulls of gravity turn it until its heavy side, the direction of U, is at the bottom. The largest turning moment gravity can give it is g |U|, when the heavy side is level with the axis. Our disc: g |U| = 9.81 × 0.0170 = 0.167 N·m.

A balanced disc stays wherever you put it, because its masses have their centre on the axis. That is **static balance**. It is the same condition, U = 0, that makes the bearings of a stiff disc quiet at every speed, as long as all the masses are in one plane.

<!-- block: D07-FIG5 kind: figure -->
**Figure: the disc on knife edges.**

For the author (brief): side by side, two stills of the disc resting on two level knife edges, gravity arrow "g" pointing down. Left: at release, rotor angle 0, with a short downward weight arrow at each of the three masses, the dashed U arrow at 32.0°, and a curved arrow showing the clockwise turn. Right: at rest, after a clockwise turn of 122°, with the U arrow pointing straight down.

Text alternative: "Left: the disc on knife edges as it is released, its heavy side 32° above the right-hand horizontal. Gravity turns it clockwise. Right: it has turned 122° clockwise and rests with its heavy side straight down."

<!-- block: D07-C6 kind: concept -->
## 6. What one plane cannot do

Everything so far assumes that all the masses sit in one plane at right angles to the shaft. On a long shaft the masses sit at different places along it. Their pulls can add up to zero and still tip the shaft end over end, so it still shakes when it spins, and the knife-edge test cannot show it. Balancing in two planes is the next topic.

<!-- block: D07-FIG6 kind: figure -->
**Figure: balanced on knife edges, but not when it spins.**

For the author (brief): a side view of a long shaft between two bearings. Two equal masses on opposite sides of the shaft (one up, one down), at the same radius, in two planes some distance apart along the shaft. Two short arrows show their outward pulls, equal and opposite, which together tip the shaft end over end (a couple). No numbers.

Text alternative: "Side view of a shaft with two equal masses at the same radius, one pointing up near one end and one pointing down near the other end. Their pulls cancel as forces but still tip the shaft end over end."

<!-- section: D07-experiment route: experiment -->
<!-- block: D07-experiment kind: overview -->
# Experiment

For the author: one mode; an optional guess before Play or Release is never marked. The stage shows the end view of the disc and, beside it, one arrow diagram at the fixed scale "10 units = 5 kg·mm", labelled "On the disc". On entry the disc is paused at rotor angle 0 with the preset masses (0.20 kg at 150 mm, 0°; 0.15 kg at 120 mm, 90°; 0.10 kg at 180 mm, 210°) and the speed 1200 rev/min. The disc turns once every 4 s on screen at every speed, with the badge "Shown slowed: the real disc turns at {N} rev/min." Every number below is a model value.

<!-- block: D07-A001 kind: activity -->
## Activity 1. Spin it

**Starting state.** The disc of this topic with its three masses, paused, 0° mark pointing right, 1200 rev/min. The arrow diagram is empty. The force arrow is drawn at the scale "10 units = 200 N".

**Your task.** Run the disc and watch the force on the bearings.

**Guess first (optional).** If the speed doubles, the force on the bearings will be: twice as big / four times as big / the same.

**What to do.**

1. Press Play. Watch the force arrow at the shaft turn with the disc.
2. Choose another speed (600, 1200 or 2400 rev/min) and press Play again.

**What you see.** After one run: "At 1200 rev/min the two bearings together feel 268 N, turning with the disc." After a run at a second speed, for example 2400 rev/min: "At 2400 rev/min the two bearings together feel 1070 N: twice the speed gives four times the force." At 600 rev/min the force is 67.1 N, a quarter of the force at 1200 rev/min. The previous speed's force stays beside the new one.

**Remember.** The force goes with the square of the speed.

**More.** The unbalance, U = 17.0 kg·mm at 32.0°; the three m r arrows (30, 18 and 18 kg·mm) and U on the arrow diagram; the force at the three speeds: 67.1 N, 268 N, 1070 N (the 1070 N arrow is the longest of the activity, 53.7 units). "Why the square? Twice as fast, each mass is going twice as fast round its circle and turning twice as quickly, so it needs four times the pull."

**Done when.** You have run the disc at two different speeds. There is no score.

For the author: the sentence after the second run uses {k} from "twice", "half", "four times", "a quarter of" and {k²} from "four times", "a quarter of", "sixteen times", "a sixteenth of" (2400 against 600 rev/min gives sixteen times). The three forces are 67.1 N, 268 N and 1070 N to three figures.

<!-- block: D07-A002 kind: activity -->
## Activity 2. Place the balance mass

**Starting state.** The same disc, paused, at 1200 rev/min. A balance mass of the right size, 0.106 kg (0.10619 kg before rounding) on a 160 mm circle, sits at 0°, where it adds to the shake: the two bearings together feel 516 N, 192 % of the shake without it. The three m r arrows are drawn, and the balance mass's arrow is drawn from their last head.

**Your task.** Drag the balance mass round the rim until the bearings go quiet.

**Guess first (optional).** The balance mass should go: opposite the heaviest mass / somewhere else.

**What to do.** Drag the balance mass round its circle, or use the arrow keys (1° a press; Shift for 10°). It moves in whole degrees from 0° to 359°. Each time you let go, the new force is worked out and shown. Press Play at any time.

**What you see.** At each new angle: "The two bearings together still feel {F} N: {share} % of the shake is left." For example:

- at 180°, opposite the heaviest mass: "The two bearings together still feel 148 N: 55.1 % of the shake is left."
- at 210°: 9.29 N, 3.46 % left; at 211°: 4.61 N, 1.72 % left;
- at 212°: "The two bearings together still feel 0.0714 N: 0.0266 % of the shake is left. The arrows close." A ring marked "closed" appears on the arrow diagram;
- at 213°: 4.75 N, 1.77 % left; at 215°: 14.1 N, 5.26 % left.

The exact balance angle is 211.985°, between two whole degrees, so a tiny force is always left. At 212° it is about 0.07 N. That small figure depends on the unrounded balance mass, 0.10619 kg, so working with 0.106 kg will not give it. 212° is the only whole degree at which the gap left on the diagram is shorter than half a drawing unit (0.25 kg·mm on this diagram), so it is the only one that shows "closed".

**Remember.** The balance goes opposite the unbalance U, not opposite the heaviest mass.

**More.** The closed polygon at its fixed scale; the exact balance, 0.106 kg at 212.0° (211.985°); the force left at 210°, 211°, 213° and 215°. "Why not opposite the heaviest mass? The 0.15 kg and 0.10 kg masses pull too."

**Done when.** The "closed" ring has appeared once, or you have tried five angles. There is no score.

<!-- block: D07-A003 kind: activity -->
## Activity 3. Rest it on knife edges

**Starting state.** The same disc at rest on two level knife edges, its 0° mark pointing right. The selector reads "Without balance mass".

**Your task.** Set the disc on the knife edges and let it go.

**Guess first (optional).** The disc will: stop anywhere / stop with its heavy side down / stop with its heavy side up.

**What to do.**

1. Press Release and watch. The turn is shown slowly; only where it ends and which way it turns are calculated, not how fast it moves.
2. Change the selector to "With balance mass" and press Release again.

**What you see.**

- Without the balance mass: "The disc turns clockwise by 122° until its heavy side, the 32° line, is at the bottom." (Clockwise as you see it from the end of the shaft.)
- With the balance mass: "The disc stays where it is put."

**Remember.** A balanced disc has its masses' centre on the axis, so gravity cannot turn it.

**More.** The turning moment at release, 0.141 N·m clockwise; the largest it can be, 0.167 N·m, when the heavy side is level with the axis. "Static balance means the masses have their centre on the axis."

**Done when.** You have pressed Release once with each setting of the selector. "Why?" shows the knife-edge idea of the Concepts.

<!-- section: D07-solve route: solve -->
<!-- block: D07-solve kind: overview -->
# Solved problems

Five methods are taught here, each with a worked problem and a practice problem:

- adding m r by parts (a table of x and y parts);
- adding m r by drawing the polygon to scale;
- choosing the balance: add or remove, radius given or mass given;
- the force on the bearings, and the force at a new speed from the square of the speed ratio;
- the turning moment on knife edges, g |U| (inside the third worked problem and the third practice problem).

How answers are checked: a number is accepted if it is within 0.5 % of the answer plus a small fixed amount; an angle within 0.5° either way. Type answers in the unit shown beside the box.

Working values are shown to four figures but carried in full, so your last figure may differ by one.

<!-- block: D07-P001 kind: worked -->
## Worked problem 1. Four masses, by parts

**Given.** Four masses are fixed in one plane of a disc:

- 1.2 kg at 100 mm, at 30°
- 0.8 kg at 140 mm, at 100°
- 1.5 kg at 90 mm, at 200°
- 0.6 kg at 120 mm, at 300°

The balance mass is to go at 150 mm. The disc turns at 450 rev/min.

**Find.** The unbalance (size and angle), the force on the two bearings together, and the balance mass and its angle.

**Diagram.** The end view of the disc with the four masses at their angles, each labelled with its mass and radius.

Text alternative: "End view of a disc with four masses: 1.2 kg at 100 mm on the 30° line (up and to the right); 0.8 kg at 140 mm at 100° (nearly straight up, a little left); 1.5 kg at 90 mm at 200° (left, a little down); 0.6 kg at 120 mm at 300° (down and to the right)."

**Principle.** Add m r as arrows, by their x and y parts. The force is ω² |U|. The balance is m_c r_c = |U|, opposite U.

**Steps.**

1. Work out m r for each mass: 1.2 × 100 = 120, 0.8 × 140 = 112, 1.5 × 90 = 135, 0.6 × 120 = 72 kg·mm.
2. The x parts, m r cos θ: 103.9230, −19.4486, −126.8585 and 36.0000 kg·mm. Their sum is U_x = −6.384 kg·mm.
3. The y parts, m r sin θ: 60.0000, 110.2985, −46.1727 and −62.3538 kg·mm. Their sum is U_y = 61.77 kg·mm.
4. Size: |U| = √(6.384² + 61.77²) = 62.10 kg·mm.
5. Angle: a calculator gives tan⁻¹(61.77 / −6.384) = −84.10°. But U_x is negative and U_y positive, so U points up and to the left, in the second quarter. Add 180°: −84.10° + 180° = 95.90°.
6. Speed: ω = 450 × π/30 = 47.12 rad/s. Force on the bearings = ω² |U| = 47.12² × 0.06210 = 137.9 N. (|U| must be in kg·m here: 62.10 kg·mm = 0.06210 kg·m.)
7. Balance: m_c = |U| / r_c = 62.10 / 150 = 0.4140 kg, at 95.90° + 180° = 275.90°.
8. Check that the arrows close. The balance arrow is 0.4140 × 150 = 62.10 kg·mm at 275.90°. Its parts are 62.10 × cos 275.90° = 6.38 and 62.10 × sin 275.90° = −61.77 kg·mm. Added to U_x and U_y: −6.38 + 6.38 = 0 and 61.77 − 61.77 = 0. Nothing is left over.

**Answer.** U = **62.1 kg·mm at 95.9°**; force on the bearings **138 N**; balance mass **0.414 kg at 275.9°**, at 150 mm.

**What it means.** The balance goes almost straight down on the disc. It does not go opposite the heaviest mass, the 1.5 kg at 200°, which would be 20°.

**Try it in the lab.** Open this case in the Experiment to watch the disc with these four masses turn at 450 rev/min. Then choose another speed and watch how the force changes.

<!-- block: D07-P002 kind: worked -->
## Worked problem 2. Three masses, by drawing to scale

**Given.** Three masses in one plane: 1.5 kg at 80 mm, at 20°; 1.0 kg at 90 mm, at 75°; 0.8 kg at 100 mm, at 160°. The balance mass is to go at 120 mm. Scale: 10 units = 20 kg·mm.

**Find.** The unbalance and the balance mass, by drawing the polygon to scale.

**Diagram.** The end view of the three masses beside the **drawing kit**. The drawing kit is a drawing area with a grid every 10 units, the "0°" direction to the right, a counter-clockwise arrow for angles, and three tools: **Arrow** (draws an arrow from the end of the last one), **Closing side** (joins two points you choose) and **Measure** (reads a length and a direction). Here it draws each step as it is shown.

Text alternative: "End view of three masses: 1.5 kg at 80 mm at 20°, 1.0 kg at 90 mm at 75°, 0.8 kg at 100 mm at 160°. Beside it a grid. When all the steps are shown it holds three arrows head to tail, 60 units at 20°, 45 units at 75° and 40 units at 160°, ending at (30.4, 77.7), and a dashed closing side from the start to that point, 83.4 units at 68.6°."

**Principle.** Draw each m r as an arrow, head to tail, at the printed scale. The side from the start to the last head is U. The balance is the same side drawn the other way.

**Steps.**

1. m r: 1.5 × 80 = 120, 1.0 × 90 = 90, 0.8 × 100 = 80 kg·mm. At 2 kg·mm per unit the arrows are 60, 45 and 40 units long.
2. From the start O, draw arrow 1: 60 units at 20°. Its head is at (56.4, 20.5) units.
3. From that head, draw arrow 2: 45 units at 75°. Its head is at (68.0, 64.0).
4. From there, draw arrow 3: 40 units at 160°. Its head is at (30.4, 77.7).
5. Draw the closing side from O to the last head. Measure it: 83.4 units at 68.6°. So U = 83.4 × 2 = 166.8 kg·mm at 68.6°.
6. The balance is the closing side drawn from the last head back to O: 166.8 kg·mm at 68.6° + 180° = 248.6°. At 120 mm, m_c = 166.8 / 120 = 1.39 kg.
7. Check by parts. x parts: 112.763 + 23.294 − 75.175 = 60.88 kg·mm. y parts: 41.042 + 86.933 + 27.362 = 155.3 kg·mm. Size 166.8 kg·mm, angle 68.60°. The drawing agrees.

**Answer.** U = **167 kg·mm at 68.6°**; balance mass **1.39 kg at 248.6°**, at 120 mm.

**What it means.** A careful drawing gives the answer to a few per cent. If every arrow is within 1° and within 1 % (or half a drawing unit) of its length, the closing side ends within about 6 kg·mm of the exact U: about 3 % in size or 2° in angle. Reading the closing side adds a little to this. Working by parts gives it exactly.

<!-- block: D07-P003 kind: worked -->
## Worked problem 3. Add or remove?

**Given.** A rotor is found to have 2400 g·mm of unbalance at 75°. It can be balanced by drilling material out at 90 mm, or by adding a mass at 120 mm. A ready-made 30 g mass is also to hand. It runs at 3000 rev/min.

**Find.** The material to remove and where; the mass to add and where; where the 30 g mass would have to sit; the force on the two bearings together at 3000 rev/min before balancing; the largest turning moment gravity gives it on level knife edges; and where it comes to rest on them.

**Diagram.** The end view with the arrow U at 75°, the 90 mm and 120 mm circles, and two marks: one on the 75° line (drill here) and one on the 255° line (add here).

Text alternative: "End view of a rotor. An arrow U points at 75°, nearly straight up and a little to the right. On the same line, a mark on the 90 mm circle says drill here. Opposite, at 255°, a mark on the 120 mm circle says add here."

**Principle.** Removing material takes an arrow away, so it is done on the heavy side, at the angle of U. Adding puts an arrow in, so it goes opposite U. Either way m r = |U|.

**Steps.**

1. |U| = 2400 g·mm = 0.0024 kg·m, at 75°.
2. Remove: the material comes out on the heavy side, at 75°. m = 2400 / 90 = 26.7 g, at 90 mm.
3. Add: the mass goes opposite U, at 75° + 180° = 255°. m = 2400 / 120 = 20.0 g, at 120 mm.
4. The 30 g mass instead: only m r is fixed, so it goes at r = |U| / m = 2400 / 30 = 80 mm, at 255°.
5. Speed: ω = 3000 × π/30 = 314.2 rad/s. Force before balancing = ω² |U| = 314.2² × 0.0024 = 236.9 N.
6. Knife edges: the largest moment is g |U| = 9.81 × 0.0024 = 0.0235 N·m, when the heavy side is level with the axis.
7. Where it rests: let it go with its 0° mark pointing right, so the heavy side is at 75°. It comes to rest with the heavy side straight down, at 270°. The heavy side starts a little to the right of the top, so it falls to the right: clockwise, through 75° + 90° = 165°.

**Answer.** Remove **26.7 g at 75°** (90 mm), or add **20.0 g at 255°** (120 mm); the 30 g mass goes at **80 mm, 255°**; force before balancing **237 N**; largest moment on knife edges **0.0235 N·m**; it rests with the heavy side down after turning **165° clockwise**.

**What it means.** Removing on the heavy side and adding on the light side are the same correction. The radius only sets how much mass it takes.

<!-- block: D07-P004 kind: worked -->
## Worked problem 4. A new speed, without finding U

**Given.** A fan pushes on its two bearings together with 45 N at 900 rev/min.

**Find.** The force at 1800 rev/min and at 600 rev/min, and the speed at which the force reaches 125 N.

**Diagram.** A graph of the force against the speed: a curve that rises ever more steeply, with four points marked.

Text alternative: "Graph of force against speed. The curve passes through 20 N at 600 rev/min, 45 N at 900 rev/min, 125 N at 1500 rev/min and 180 N at 1800 rev/min, rising more steeply as the speed grows."

**Principle.** The force is ω² |U|, and |U| does not change. So the force goes with the square of the speed: F₂ / F₁ = (N₂ / N₁)².

**Steps.**

1. 1800 rev/min is twice 900. Force = 45 × 2² = 180 N.
2. 600 rev/min is 2/3 of 900. Force = 45 × (2/3)² = 20.0 N.
3. For 125 N: (N / 900)² = 125 / 45 = 25/9, so N / 900 = 5/3 and N = 1500 rev/min.
4. Check: at 900 rev/min, ω = 900 × π/30 = 94.25 rad/s, so |U| = 45 / 94.25² = 0.005066 kg·m = 5.07 kg·mm. At 1500 rev/min, ω = 157.1 rad/s, and 0.005066 × 157.1² = 125 N.

**Answer.** **180 N** at 1800 rev/min; **20.0 N** at 600 rev/min; **1500 rev/min** for 125 N.

**What it means.** You never needed the masses. Once you know the force at one speed, the square of the speed ratio gives it at any other.

<!-- block: D07-P005 kind: practice -->
## Practice problem 1. Three masses, by parts

**Given.** 0.5 kg at 200 mm, at 0°; 0.7 kg at 150 mm, at 135°; 0.4 kg at 250 mm, at 250°. The balance mass goes at 180 mm. Speed 900 rev/min.

**Find.** The unbalance (size in kg·mm and angle in degrees), the force on the two bearings together (N), and the balance mass (kg) and its angle (degrees).

**Hints.**

1. Make a table: m r, then m r cos θ and m r sin θ for each mass.
2. Both sums come out negative. Which quarter is the angle in?

**Full solution.** m r: 100, 105 and 100 kg·mm. x parts: 100.000, −74.246, −34.202; sum U_x = −8.448 kg·mm. y parts: 0, 74.246, −93.969; sum U_y = −19.723 kg·mm. |U| = 21.46 kg·mm. A calculator gives tan⁻¹(−19.723 / −8.448) = 66.81°; both parts are negative, so U is in the third quarter: 66.81° + 180° = 246.81°. ω = 900 × π/30 = 94.25 rad/s; force = 94.25² × 0.02146 = 190.6 N. Balance: 21.46 / 180 = 0.1192 kg, at 246.81° − 180° = 66.81°.

**Answers.** U = 21.5 kg·mm at 246.8°; force 191 N; balance 0.119 kg at 66.8°.

**If your answer is wrong.**

- Angle 66.8° for U: "That is the calculator's angle. Both parts are negative, so add 180°."
- A force of about 191000 N: "Change kg·mm to kg·m before multiplying by ω²."

For the author: fields and marking (rules of SSOT 3.6). |U| expected 21.4563 kg·mm, atol 0.05 kg·mm, rtol 0.005; angle of U 246.812°, atol 0.5°; force 190.588 N, atol 0.05 N, rtol 0.005; mass 0.119201 kg, atol 0.0005 kg, rtol 0.005; balance angle 66.8125°, atol 0.5°. Opens its exact case in the Experiment.

<!-- block: D07-P006 kind: practice -->
## Practice problem 2. Three masses, by drawing to scale

**Given.** 1.2 kg at 70 mm, at 300°; 0.9 kg at 100 mm, at 10°; 0.6 kg at 150 mm, at 100°. Scale: 10 units = 15 kg·mm. The balance mass goes at 100 mm.

**Find.** Build the polygon with the drawing kit (see worked problem 2) and find the unbalance (kg·mm and degrees) and the balance mass (kg and degrees).

**Hints.**

1. Arrow lengths: m r divided by 1.5 kg·mm per unit.
2. The balance is the closing side drawn from the last head back to the start.

**Full solution.** m r: 84, 90 and 90 kg·mm, so the arrows are 56, 60 and 60 units. Draw them head to tail: the heads are at (28.0, −48.5), (87.1, −38.1) and (76.7, 21.0) units. The closing side from the start to the last head measures 79.5 units at 15.3°, so U = 79.5 × 1.5 = 119 kg·mm at 15.3°. The balance: 119.2 / 100 = 1.19 kg at 15.3° + 180° = 195.3°. Check by parts: x = 42.0 + 88.63 − 15.63 = 115.0; y = −72.75 + 15.63 + 88.63 = 31.51 kg·mm.

**Answers.** U = 119 kg·mm at 15.3°; balance 1.19 kg at 195.3°.

For the author: construction marking (SSOT 3.7). Each arrow: direction within ±1° of θ, length within ±1 % or ±0.5 units of m r / 1.5, whichever is larger, tail on the previous head. Closing side from O to the last head. The reading must match the learner's own closing side (±1 % or ±0.5 units, ±1°) and lie within 9.58 kg·mm of the exact U, 119.244 kg·mm at 15.3247° (about 8 % or 4.6°). Balance mass 1.19244 kg, atol 0.0005 kg, rtol 0.005; angle 195.325°, atol 0.5°. Not marked step by step; Check shows the first arrow that is off.

<!-- block: D07-P007 kind: practice -->
## Practice problem 3. The mass is given, find the radius

**Given.** Two masses in one plane: 3 kg at 120 mm, at 40°, and 2 kg at 150 mm, at 160°.

**Find.**

- (a) A single 2.5 kg mass is to balance them. Find its radius (mm) and its angle (degrees).
- (b) If the balance must sit at 100 mm instead, what mass is needed (kg)?
- (c) Before balancing, the rotor is put on level knife edges. What is the largest turning moment gravity gives it (N·m)?

**Hints.**

1. Only m r is fixed: r = |U| / m.
2. On knife edges the largest moment is g |U|, with |U| in kg·m.

**Full solution.** m r: 360 and 300 kg·mm. x parts 275.776 and −281.908, so U_x = −6.132 kg·mm; y parts 231.404 and 102.606, so U_y = 334.0 kg·mm. |U| = 334.1 kg·mm at 91.05° (U_x negative, U_y positive: second quarter). (a) r = 334.1 / 2.5 = 133.6 mm, at 91.05° + 180° = 271.05°. (b) m = 334.1 / 100 = 3.34 kg. (c) g |U| = 9.81 × 0.3341 = 3.28 N·m.

**Answers.** (a) 134 mm at 271.1°; (b) 3.34 kg; (c) 3.28 N·m.

**If your answer is wrong.** Radius 835 mm: "You multiplied |U| by the mass. Divide instead: r = |U| / m."

For the author: marking (SSOT 3.6). Radius 133.626 mm, atol 0.5 mm, rtol 0.005; angle 271.052°, atol 0.5°; mass 3.34066 kg, atol 0.0005 kg, rtol 0.005; moment 3.276 N·m, atol 0.0005 N·m, rtol 0.005 (g = 9.81 is accepted).

<!-- block: D07-P008 kind: practice -->
## Practice problem 4. A grinding wheel

**Given.** A grinding wheel has 850 g·mm of unbalance. Its heavy side is at 130°.

**Find.**

- (a) The force on its two bearings together at 3000 rev/min (N).
- (b) The force if the speed is raised by 20 % (N).
- (c) The highest speed at which the force stays at or below 50 N (rev/min).
- (d) To balance the wheel by drilling at 100 mm from the axis: the mass of material to take out (g) and the angle where it comes out (degrees).

**Hints.**

1. Turn 850 g·mm into kg·m, and rev/min into rad/s, first.
2. 1.2 times the speed: how many times the force? For (d): taking material away is done on the heavy side.

**Full solution.** |U| = 850 g·mm = 0.00085 kg·m. ω = 3000 × π/30 = 314.2 rad/s. Force = 314.2² × 0.00085 = 83.9 N. At 20 % more speed, 3600 rev/min, the force is 1.2² = 1.44 times as much: 120.8 N. For 50 N: ω² = 50 / 0.00085, so ω = 242.54 rad/s, which is 242.54 × 30/π = 2316 rev/min. Drilling: m = |U| / r = 850 / 100 = 8.5 g, taken out on the heavy side, at 130°.

**Answers.** (a) 83.9 N; (b) 121 N; (c) 2316 rev/min; (d) 8.5 g at 130°.

**If your answer is wrong.**

- 100.7 N for (b): "The force goes with the square of the speed: 1.2² = 1.44, not 1.2."
- 310° for (d): "That is where a mass would be added. Material is taken out on the heavy side, at 130°."

For the author: marking (SSOT 3.6). 83.8916 N and 120.804 N, atol 0.05 N, rtol 0.005; 2316.04 rev/min, atol 0.5 rev/min, rtol 0.005; drilled mass 8.5 g, atol 0.5 g, rtol 0.005; angle 130°, atol 0.5°.

<!-- section: D07-assessment route: assessment -->
<!-- block: D07-assessment kind: overview -->
# Assessment

Eight questions, two for each thing you set out to learn. Answer one at a time. Ask for a hint when you need one; you can try again as often as you like. After a correct answer a short solution appears.

<!-- block: D07-P101 kind: item -->
## Question 1. The unbalance of three masses

Three masses are fixed in one plane of a disc: 0.6 kg at 110 mm on the 25° line, 0.45 kg at 140 mm at 150°, and 0.8 kg at 75 mm at 290°. Find the size and the angle of the unbalance.

- Size of the unbalance: ______ kg·mm
- Its angle: ______ ° (counter-clockwise from the 0° line)

**Hints.**

1. m r first, then the x parts and the y parts.
2. Both sums are positive, so the angle is between 0° and 90°.

**Feedback on common slips.**

- 189 kg·mm: "Add the m r values as arrows, with their directions, not as plain numbers."
- An angle near 327°: "Multiply each mass by its radius first: a mass far out counts for more."
- 186.7°: "Check the quarter: x and y are both positive."

**Short solution (after a correct answer).** m r 66, 63 and 60 kg·mm; x parts 59.816 − 54.560 + 20.521 = 25.78; y parts 27.893 + 31.500 − 56.382 = 3.011 kg·mm; |U| = 26.0 kg·mm at 6.7°.

For the author: marking. Size expected 25.9532 kg·mm; accepted when |answer − 25.9532| ≤ 0.05 + 0.005 × 25.9532 (atol 0.05 kg·mm, rtol 0.005). Angle expected 6.66281°; accepted within 0.5° on the circle (no rtol). The printed answer 26.0 kg·mm at 6.7° is accepted. Slip values: 189 kg·mm (m r added as numbers); 327.4° (masses alone, 0.5075 kg); 186.7° (quarter).

<!-- block: D07-P102 kind: item -->
## Question 2. Build the polygon

Draw the polygon of m r arrows, head to tail, to the scale 10 units = 10 kg·mm for these masses: 1.0 kg at 80 mm, 40°; 1.2 kg at 60 mm, 130°; 0.5 kg at 140 mm, 215°. Measure the closing side and give the unbalance, its size and its angle.

- Your drawing (drawing kit)
- Size of the unbalance: ______ kg·mm
- Its angle: ______ °

**Hints** (at the first step that is off).

1. In words, for example: "Arrow 2 is the 1.2 kg mass: 72 kg·mm, so 72 units at 130°."
2. The arrow and the tool you need are highlighted.
3. The correct arrow is drawn faintly for you to copy.

**Feedback on common slips.**

- Per arrow: "Arrow {k} should be {L} units at {θ}°; yours is {L′} units at {θ′}°."
- Arrow 3 drawn at 145°: "215° is measured counter-clockwise from the 0° line; 145° is measured the other way." (That slip moves the closing point by 80.3 kg·mm.)
- All arrows starting at the start point: "Put each arrow's tail on the head of the one before."

**Short solution (after a correct answer).** Arrows 80, 72 and 70 units at 40°, 130° and 215°, head to tail; heads at (61.28, 51.42), (15.0, 106.6) and (−42.34, 66.43) units. The closing side from the start to the last head measures 78.8 units at 122.5°: U = 78.8 kg·mm at 122.5°.

For the author: marking (SSOT 3.7). Geometry: each arrow matches one mass, direction within ±1° of θ, length within ±1 % or ±0.5 units of m r / 1, whichever is larger, tail on the previous head (the tool ensures it); the closing side joins the start to the last head, in that direction. Reading: matches the learner's own closing side within ±1 % or ±0.5 units in size and ±1° in angle, and lies, as a vector, within 7.52 kg·mm of the exact U, 78.7728 kg·mm at 122.511° (under 10 % in size, about 5.5° in angle). Marked on stored geometry, never on pixels.

<!-- block: D07-P103 kind: item -->
## Question 3. Where does the balance go?

A disc carries 2.5 kg at 90 mm at 70° and 1.8 kg at 110 mm at 200°. A balance mass is to go at 140 mm. Find its mass and its angle.

- Balance mass: ______ kg
- Its angle: ______ °

**Hints.**

1. Find U by its parts first.
2. m_c = |U| / r_c, at the angle of U plus 180°.

**Feedback on common slips.**

- 127.2°: "That is the direction of the unbalance itself; the balance goes opposite, 180° round."
- 250°: "Opposite the heavier mass is not opposite the unbalance: the 1.8 kg mass pulls too."
- 0.0253 kg: "Divide m r by the radius: 180.4 kg·mm ÷ 140 mm."

**Short solution (after a correct answer).** m r 225 and 198 kg·mm; U_x = 76.955 − 186.059 = −109.1, U_y = 211.431 − 67.720 = 143.7 kg·mm; |U| = 180.4 kg·mm at 127.2°. Balance 180.4 / 140 = 1.29 kg at 127.2° + 180° = 307.2°.

For the author: marking. Mass expected 1.28882 kg; atol 0.0005 kg, rtol 0.005. Angle expected 307.206°; within 0.5° on the circle. The printed answer 1.29 kg at 307.2° is accepted; 127.2°, 250° and 0.0253 kg are rejected.

<!-- block: D07-P104 kind: item -->
## Question 4. Which placements balance?

A disc carries 0.4 kg at 150 mm at 0° and 0.3 kg at 200 mm at 90°. Choose every placement that balances it.

- (a) 0.566 kg at 150 mm, 225°
- (b) 0.566 kg at 150 mm, 45°
- (c) 0.700 kg at 150 mm, 225°
- (d) 0.566 kg at 150 mm, 180°
- (e) 0.283 kg at 300 mm, 225°

**Hints.**

1. Find U: it is 84.9 kg·mm at 45°.
2. What m r must the balance have, and at what angle?

**Feedback on common slips.**

- Choosing (b): "That doubles the shake: the balance goes opposite U, at 225°."
- Choosing (c): "0.7 kg is the two masses added as numbers; the balance needs m r = 84.9 kg·mm."
- Choosing (d): "180° is opposite the heavier mass only; three quarters of the shake is left."
- Missing (e): "0.283 kg at 300 mm has the same m r as 0.566 kg at 150 mm, so it balances too."

**Short solution (after a correct answer).** m r 60 and 60 kg·mm, so U = 84.9 kg·mm at 45°. The balance needs m r = 84.9 kg·mm at 225°: (a) gives 0.566 × 150 = 84.9 and (e) gives 0.283 × 300 = 84.9, both at 225°. (b) leaves 200 % of the shake, (c) 23.7 %, (d) 76.6 %.

For the author: marking. Exactly the set {a, e}. With the options printed to three figures, (a) and (e) each leave 0.0556 % of the unbalance, which counts as balanced for this choice.

<!-- block: D07-P105 kind: item -->
## Question 5. A new speed

A rotor pushes on its two bearings together with 96 N at 1500 rev/min. Without finding its unbalance, find the force at 2250 rev/min and at 750 rev/min.

- Force at 2250 rev/min: ______ N
- Force at 750 rev/min: ______ N

**Hints.**

1. The unbalance does not change; the force goes with ω².
2. 2250 is 1.5 times 1500.

**Feedback on common slips.**

- 144 N or 48 N: "The force grows with the square of the speed: 1.5 times the speed gives 2.25 times the force."

**Short solution (after a correct answer).** 96 × 1.5² = 216 N; 96 × 0.5² = 24.0 N.

For the author: marking. 216 N and 24.0 N; atol 0.05 N, rtol 0.005 each.

<!-- block: D07-P106 kind: item -->
## Question 6. How fast may it run?

A rotor has an unbalance of 18 kg·mm. Its two bearings together may carry at most 200 N from it. What is the highest speed it may run at, in rev/min?

- Highest speed: ______ rev/min

**Hints.**

1. 200 = ω² × 0.018, with |U| in kg·m.
2. Then rev/min = ω × 30/π.

**Feedback on common slips.**

- 105: "That is ω in rad/s; multiply by 30/π for rev/min."
- About 106000: "The force is ω² |U|: take a square root."
- 31.8: "Change 18 kg·mm to 0.018 kg·m first."

**Short solution (after a correct answer).** ω² = 200 / 0.018 = 11111.1, so ω = 105.41 rad/s, and 105.41 × 30/π = 1006.6 rev/min, about 1007 rev/min.

For the author: marking. Expected 1006.58 rev/min; atol 0.5 rev/min, rtol 0.005 (so 1010 is accepted). Slip values 105.4, 106100 and 31.83 are rejected.

<!-- block: D07-P107 kind: item -->
## Question 7. Two discs on knife edges

Disc A carries 0.3 kg at 100 mm on its 0° line and 0.2 kg at 150 mm on its 180° line. Disc B carries 0.3 kg at 100 mm at 0° and 0.2 kg at 100 mm at 180°. Each is set on level knife edges with its 0° line pointing right, and let go. You look at them from the end of the shaft.

- Which disc stays where it is put? Disc A / Disc B
- For the other disc, which line ends at the bottom? The 0° line / the 180° line
- Which way does it turn? Clockwise / counter-clockwise

**Hints.**

1. Compare the m r of the two masses on each disc, not the masses.
2. An unbalanced disc comes to rest with U pointing down.

**Feedback on common slips.**

- Choosing disc B to stay: "The masses of disc B are at the same radius, so the heavier one wins: U = 10 kg·mm at 0°."
- Choosing disc A to turn: "On disc A the lighter mass is further out: 0.2 × 150 = 0.3 × 100, so the pulls cancel."

**Short solution (after a correct answer).** Disc A: m r 30 and 30 kg·mm, opposite each other, so U = 0 and it stays. Disc B: m r 30 and 20 kg·mm, so U = 10 kg·mm on its 0° line. That line starts level on the right; gravity turns the disc clockwise a quarter turn, 90°, until the 0° line, with the 0.3 kg mass, is at the bottom.

For the author: marking. Exact on all three choices: disc A; the 0° line; clockwise. (Model check: disc A |U| 3.67 × 10⁻¹⁸ kg·m, balanced; disc B rests at rotor angle 270°; moment at release −0.0981 N·m.)

<!-- block: D07-P108 kind: item -->
## Question 8. The turning moment on knife edges

A disc has an unbalance of 12 kg·mm. It is set on level knife edges with its heavy side level with the axis, on the right.

- Size of the turning moment gravity gives it: ______ N·m
- Which way does it start to turn? Clockwise / counter-clockwise
- Size of the moment after the right balance mass is fitted: ______ N·m

**Hints.**

1. Moment = g × |U| when the heavy side is level with the axis.
2. |U| in kg·m: 0.012.

**Feedback on common slips.**

- 117.7: "Change kg·mm to kg·m: 12 kg·mm = 0.012 kg·m."
- 0.012: "Multiply by g to turn m r into a moment."
- Counter-clockwise: "The heavy side is on the right and falls, so the disc turns clockwise."

**Short solution (after a correct answer).** 9.81 × 0.012 = 0.118 N·m, clockwise. Once balanced, U = 0, so the moment is 0.

For the author: marking. Size of the moment expected 0.1176798 N·m; atol 0.0005 N·m, rtol 0.005 (g = 9.81 gives 0.11772, accepted); sense exact (clockwise); after balancing expected 0, accepted within atol 0.0005 N·m.

<!-- section: D07-summary route: summary -->
<!-- block: D07-summary kind: recap -->
# Recap

## Recap

**The one idea.** Add up every m r as an arrow. The balance mass closes the arrows, and then a stiff disc is quiet at every speed.

**Formulas and when they hold.**

| Quantity | Formula | Holds when |
|---|---|---|
| Unbalance | U = Σ m r, added as arrows: U_x = Σ m r cos θ, U_y = Σ m r sin θ | all the masses are in one plane |
| Its size and angle | \|U\| = √(U_x² + U_y²); the angle from U_x and U_y, in the right quarter | — |
| Balance | m_c r_c = \|U\|, at the angle of U + 180°; or remove m r = \|U\| at the angle of U | any radius |
| Force on the two bearings together | F = ω² \|U\|, turning with the disc | ω in rad/s, \|U\| in kg·m |
| Knife edges | largest moment g \|U\|; rests with U pointing down; a balanced disc stays anywhere | level knife edges |

**Limits of this model.** A rigid disc, point masses, all in one plane, constant speed. A long shaft can pass the knife-edge test and still shake when it spins. Nothing here tells you how much unbalance is safe for a bearing.

**Wrong ideas put right.**

- The balance goes opposite U, not opposite the heaviest mass.
- A heavier balance mass in the same place over-corrects; only the right m r balances.
- The radius matters as much as the mass: it is m r that counts.
- The force goes with the square of the speed, not the speed.
- A stiff disc balanced at one speed is balanced at every speed.

**Next.** *Rotating mass balance: two planes* adds a second plane along the shaft, and uses the same arrow rule for the tipping effect, called a couple.

For the author: the formula table and the one idea above make the printable sheet.
