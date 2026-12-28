<!--
Front matter (not learner text)
topic: D08 Rotating mass balance: two planes
content version: D08-content-0.3 (audit repair)
date: 28 December 2026
SSOT revision: 0.7 (topics/D08-rotating-mass-balance-two-planes/SSOT.md)
status: draft
authority: On 24 December 2026 the owner, having been told that Phase B waited on their acceptance of the specifications, instructed "resume the task and finish fully". That is the go-ahead for Phase B only; it is not a scope review, a source check or a faculty approval.
T0 BLOCKED; not faculty-reviewed.
numbers: every number is taken from reference/d08_reference_output.txt or reference/d08_extra_output.txt, rounded as SSOT 2.5 and 3.6 say (3 significant figures for results, 4 or more in working steps, angles to one decimal); reference/check_content.py checks them.
markers: a line "block: ID kind: K" inside an HTML comment starts a block; a line "section: ID route: R" starts a route. Markers, and every part headed "For the author", are not learner text.
-->

<!-- section: D08-intro route: intro -->
<!-- block: D08-intro kind: overview -->
# Rotating mass balance: two planes

## Overview

**Why it matters.** A long fan rotor or a crankshaft carries its masses at different places along the shaft. Such a shaft is spun on a balancing machine that measures the force at each bearing. A shaft can stay wherever you put it on knife edges and still shake its bearings when it runs. In this topic you find out why, and how to stop it.

**The question.** The shaft does not roll on knife edges. Why does it still shake when it spins?

**Make a guess first.** You will balance this shaft with one mass in plane L and one in plane M. Which would you set first: the mass in L, the mass in M, or either one? Write your guess down. The third activity will test it.

**Before you start.** In *Rotating mass balance: one plane* you added m r as arrows and closed the polygon with one balance mass. Here the masses are spread along a shaft. You will also use two school ideas: the moment (turning effect) of a force about a point, and the way the two supports of a beam share a load.

**What you will be able to do.**

- Say whether a shaft is unbalanced, balanced at rest only, or fully balanced, from a table of m r and m r × arm (the arm is a distance along the shaft) or from two arrow polygons.
- Find two balance masses and their angles in two planes you are given, by numbers. You also practise finding them by drawing to scale.
- Find the force on each of the two bearings at a given speed, before and after balancing.
- Explain why a balance mass in one plane is not enough, and why the two planes must be at different places along the shaft.

**Time.** About 45 minutes.

**Start here.** Start the experiment. You can read the Concepts first if you prefer.

<!-- block: D08-FIG1 kind: figure -->
**Figure: the shaft of this topic.**

For the author (brief): an original drawing from the model, in two views side by side. Side view: the shaft horizontal, distance z increasing to the right; bearings A and B as triangles at 0 and 800 mm; planes L and M as dashed lines at 100 and 700 mm; three masses as dots on their planes, "1.2 kg" at 200 mm, "1.0 kg" at 400 mm, "0.8 kg" at 600 mm. End view, seen from the right-hand end: the same masses at 100 mm on the 0° line, 120 mm on the 120° line and 150 mm on the 250° line, a reference mark on the 0° line and a counter-clockwise arrow labelled "angles".

Text alternative: "A shaft on two bearings, 800 mm apart. Three masses sit along it: 1.2 kg at 200 mm from bearing A, 100 mm from the axis, at 0°; 1.0 kg at 400 mm, 120 mm from the axis, at 120°; 0.8 kg at 600 mm, 150 mm from the axis, at 250°. Balance masses may be fixed in plane L at 100 mm or plane M at 700 mm. Angles are measured counter-clockwise, seen from the right-hand end."

<!-- section: D08-concepts route: concepts -->
<!-- block: D08-words kind: concept -->
# Concepts

## Words and symbols

| Word or symbol | Meaning |
|---|---|
| m, r | a mass (kg) and the distance of its centre from the shaft axis (mm); their product m r is in kg·mm |
| angle, θ | where a mass is round the shaft, measured from the shaft's 0° line, counter-clockwise, seen from the right-hand end |
| z | the position of a mass along the shaft, measured from the point z = 0 (at bearing A, where there are bearings), positive to the right |
| reference plane | a plane across the shaft that you choose to measure from |
| arm | z of the mass minus z of the reference plane (mm); negative for a mass to the left of the plane |
| ω | the shaft speed in radians per second: ω = rev/min × π/30 |
| U | the total of the m r arrows, added head to tail (kg·mm) |
| U_z | the total of the m r × arm arrows about a reference plane (kg·mm²); the small z is only part of its name |
| couple | two equal, opposite forces along different lines, and their turning effect (N·m). The couple polygon and its couple arrows are named after it, but their sizes are m r × arm, in kg·mm² |
| L and M | the two planes that take the balance masses; L is nearer the left end |
| A and B | the two bearings that carry the shaft; A is the left one |
| force on a bearing | the force the turning masses put on that one bearing (N). The two bearing forces, added as arrows, make ω² times U: the force on the two bearings together of the one-plane topic |

You may see the product m r × arm written m r z elsewhere. The z there means the arm, not the position.

<!-- block: D08-C1 kind: concept -->
## 1. Balanced at rest, still shaking

Take a shaft on two bearings, A and B, 800 mm apart. It carries two equal masses, 1.0 kg each, both 100 mm from the axis, on opposite sides of the shaft. One is 200 mm from bearing A and the other 600 mm from it.

Each mass has m r = 100 kg·mm, and the two point opposite ways, so they add to nothing. On knife edges the shaft stays wherever you put it.

**Predict.** These two masses balance on knife edges. Will the bearings feel anything when the shaft spins?

Now spin it at 900 rev/min (ω = 94.25 rad/s). Each mass pulls outward with m r ω² = 0.100 kg·m × 94.25² = 888 N. The two pulls are equal and opposite, but they act 0.400 m apart along the shaft. Together they try to tip the shaft end over end, with a couple of 888 N × 0.400 m = 355 N·m. The bearings, 0.800 m apart, have to hold that couple, so each is pushed with 355 ÷ 0.800 = 444 N, one bearing one way and the other the opposite way. The push turns with the shaft, once every turn.

A pair of equal, opposite forces that act along different lines is called a **couple**.

**A common wrong idea.** "Balanced at rest means balanced when running." No: the knife-edge test only shows that the m r add to nothing. It cannot see where along the shaft each mass is.

<!-- block: D08-FIG2 kind: figure -->
**Figure: two pulls, two bearing forces.**

For the author (brief): a side view with the shaft turned a quarter turn (rotor angle 90°), so that the two masses lie above and below the axis. Shaft on bearings A (0 mm) and B (800 mm). Mass 1.0 kg above the axis at 200 mm, mass 1.0 kg below the axis at 600 mm, each at 100 mm, each with an outward arrow. At the bearings the force of the shaft on each, "444 N": upward at A, downward at B. No other numbers.

Text alternative: "Side view of a shaft with two equal masses on opposite sides, at 200 mm and 600 mm along it, turned so that the first is on top. Their outward pulls point opposite ways. The shaft pushes bearing A up and bearing B down, with 444 N each at 900 rev/min."

<!-- block: D08-C2 kind: concept -->
## 2. The arm, and the arrow m r × arm

**Predict.** A mass sits to the left of the plane you measure from. Will its arrow point the same way as the mass, or the opposite way?

How much a pull tips the shaft depends on where it acts. So pick a **reference plane** across the shaft and measure each mass from it. The **arm** of a mass is its z minus the z of the reference plane: positive for a mass to the right of the plane, negative for a mass to the left.

For each mass, multiply m r by the arm. Draw this product as an arrow:

- in the direction of the mass, if the arm is positive;
- turned right round (direction + 180°), if the arm is negative, with the size of the product as its length;
- no arrow at all, if the mass is in the reference plane.

Add these arrows head to tail. This is the **couple polygon**, and its total is written U_z. Leave ω² out until the end, as before: at a speed ω, the turning moment of the pulls about the reference plane has the size ω² times the size of U_z, in N·m, with U_z in kg·m². (Drawn as an arrow, that moment lies a quarter turn ahead of U_z. For balancing only the arrows matter.)

For the three-mass shaft, taking plane L (at z = 100 mm) as the reference:

| Mass | m (kg) | r (mm) | angle | z (mm) | arm (mm) | m r (kg·mm) | m r × arm (kg·mm²) |
|---|---|---|---|---|---|---|---|
| 1 | 1.2 | 100 | 0° | 200 | 100 | 120 | 12000 |
| 2 | 1.0 | 120 | 120° | 400 | 300 | 120 | 36000 |
| 3 | 0.8 | 150 | 250° | 600 | 500 | 120 | 60000 |

All three have the same m r, but the third has five times the m r × arm of the first, because it is five times as far from the reference plane. Added as arrows, U_z = 36590 kg·mm² at 223.5°. At 900 rev/min that is a turning moment of 325 N·m about plane L.

<!-- block: D08-FIG3 kind: figure -->
**Figure: the table and the couple polygon.**

For the author (brief): the table above, and beside it the couple polygon about plane L at the printed scale "10 units = 10000 kg·mm²": arrows of 12, 36 and 60 units at 0°, 120° and 250°, head to tail, heads at (12, 0), (−6.0, 31.2) and (−26.5, −25.2) units. The total from the start to the last head is dashed, in the comparison colour, labelled "U_z = 36590 kg·mm² at 223.5°". Label "On the shaft".

Text alternative: "Couple polygon about plane L: an arrow of 12000 kg·mm² at 0°, then 36000 kg·mm² at 120°, then 60000 kg·mm² at 250°. The polygon does not close: the total is 36590 kg·mm² at 223.5°."

<!-- block: D08-C3 kind: concept -->
## 3. Static and dynamic balance

**Predict.** If the force polygon closes, must the couple polygon close too?

A shaft has two polygons: the **force polygon**, the arrows m r, whose total is U, and the **couple polygon**, the arrows m r × arm, whose total is U_z.

| Force polygon | Couple polygon | The shaft is | At the bearings |
|---|---|---|---|
| open | open or closed | **unbalanced**: it rolls on knife edges | a force that turns with the shaft |
| closed | open | **balanced at rest only** (static balance) | a couple: equal and opposite forces |
| closed | closed | **fully balanced** (dynamic balance) | nothing, at any speed |

When the force polygon is closed (U = 0), U_z comes out the same about every reference plane. It then belongs to the shaft itself: ω² U_z is the couple on the shaft, in N·m.

A shaft that is balanced at rest only cannot be put right with one balance mass. One more mass would add an arrow to the force polygon and open it again.

**Two common wrong ideas.** "One balance plane is enough if the masses are close together along the shaft." If they are at different places at all, closeness makes the couple small, not zero. "A couple can be cancelled by a single mass." It cannot: cancelling a couple needs balance masses in two different planes, with equal and opposite m r.

<!-- block: D08-FIG4 kind: figure -->
**Figure: three shafts, three pairs of polygons.**

For the author (brief): three small pairs, force polygon above couple polygon, each labelled "On the shaft". First: the three-mass shaft, both open. Second: the two-mass shaft of concept 1, force polygon closed (two arrows of 100 kg·mm back and forth), couple polygon about L open (10000 kg·mm² at 0°, then 50000 kg·mm² at 180°, leaving 40000 kg·mm²). Third: the three-mass shaft with its two balance masses, both closed.

Text alternative: "Three cases. First: neither polygon closes; the shaft is unbalanced. Second: the force polygon closes but the couple polygon does not; the shaft is balanced at rest only. Third: both close; the shaft is fully balanced."

<!-- block: D08-C4 kind: concept -->
## 4. Two planes: couple first, then force

**Predict.** If you take moments about plane L, which balance mass do you find first?

Choose two planes across the shaft for the balance masses: L, nearer the left end, and M. They must be at different places, but they need not be planes that hold any of the masses.

Take moments about plane L. The balance mass in L has no arm there, so it adds nothing to the couple polygon. That leaves one unknown.

1. Draw the couple polygon of the masses about L.
2. Close it with one more arrow, from the last head back to the start. That arrow is m r of the balance mass in M, times the distance from L to M. Divide by the distance to get m r for plane M.
3. Add that m r arrow to the force polygon.
4. Close the force polygon. The closing arrow is m r for plane L.
5. Divide each m r by the radius at which the balance mass goes.

For the three-mass shaft, with balance masses at 125 mm: the arrow that closes the couple polygon is 36590 kg·mm² at 43.5°. Divided by 600 mm it gives 60.98 kg·mm for plane M. The force polygon is then closed by 71.34 kg·mm at 207.7° in plane L. So the balance masses are **0.571 kg at 207.7° in L** and **0.488 kg at 43.5° in M**.

**A common wrong idea.** "The balance masses must go in the planes of the masses." They go in any two different planes you choose.

<!-- block: D08-FIG5 kind: figure -->
**Figure: the two polygons closed.**

For the author (brief): left, the couple polygon about L at "10 units = 10000 kg·mm²" (12, 36 and 60 units) with the closing arrow, 36.6 units at 43.5°, dashed, output colour, labelled "M balance × 600 mm". Right, the force polygon at "10 units = 20 kg·mm": 60 units at 0°, 60 at 120°, 60 at 250°, then the M balance arrow, 30.5 units at 43.5°, then the closing arrow, 35.7 units at 207.7°, labelled "L balance".

Text alternative: "First the couple polygon is closed by an arrow at 43.5°; this gives the balance mass for plane M. Then the force polygon, with that mass in it, is closed by an arrow at 207.7°; this gives the balance mass for plane L."

<!-- block: D08-C5 kind: concept -->
## 5. Any reference plane gives the same answer

**Predict.** If you take moments about M instead of L, will the balance masses change?

You may take moments about plane M instead. Now the balance mass in M has no arm, so you find the L mass first.

The couple polygon looks quite different. For the three-mass shaft all three masses are to the left of M, so every arm is negative and every arrow is turned round: 60000 kg·mm² at 180°, 36000 kg·mm² at 300° and 12000 kg·mm² at 70°. The total is 42800 kg·mm² (42803 before rounding) at 207.7°.

Take care with the last step. The L balance mass is also to the left of M, so it too has a negative arm: the arrow that closes the polygon (pointing to 27.7°) is that mass turned round. The mass itself goes at 207.7°, with m r = U_z ÷ 600 = 42803 ÷ 600 = 71.34 kg·mm. It is the same answer as before.

Another way to see it: each mass is shared between the two planes like a load on a beam. A mass between L and M is shared in two parts. A mass outside the planes puts more than its own m r on the nearer plane, and a pull the other way on the farther one. For planes 500 mm apart, a mass 100 mm beyond L puts 1.2 times its m r on plane L and 0.2 times the other way on plane M.

**A common wrong idea.** "The answer depends on which plane you take moments about." The couple polygon depends on it; the balance masses do not.

<!-- block: D08-FIG6 kind: figure -->
**Figure: two couple polygons, one answer.**

For the author (brief): side by side at "10 units = 10000 kg·mm²". Left, about L: 12, 36 and 60 units at 0°, 120° and 250°, closed by 36.6 units at 43.5° ("gives the M mass"). Right, about M: 60, 36 and 12 units at 180°, 300° and 70°, closed by 42.8 units at 27.7° ("the L mass, turned round"). Under both: "0.571 kg at 207.7° in L, 0.488 kg at 43.5° in M".

Text alternative: "Two couple polygons of the same shaft. About plane L: arrows of 12000 kg·mm² at 0°, 36000 at 120° and 60000 at 250°, closed by an arrow of 36590 at 43.5°. About plane M: arrows of 60000 kg·mm² at 180°, 36000 at 300° and 12000 at 70°, closed by an arrow of 42800 at 27.7°. The shapes differ, but both lead to the same two balance masses."

<!-- block: D08-C6 kind: concept -->
## 6. The force on each bearing

**Predict.** After two-plane balancing at 900 rev/min, what happens at 1800 rev/min?

Each bearing carries part of every pull, just as the two supports of a beam share a load. A pull near bearing B goes mostly to B. With bearings A and B a distance apart, a pull at distance z from A puts the share z ÷ (that distance) on B and the rest on A.

Add the shared pulls as arrows at each bearing. All of them turn with the shaft, so each bearing feels a force of steady size that turns once every turn.

**How to find the forces.** Share each m r between the two bearings, add the shares at each bearing as arrows, then multiply by ω². For the three-mass shaft, with bearing A at z = 0 and bearing B at 800 mm:

| Mass | m r (kg·mm) | angle | share on B = z ÷ 800 | on B (kg·mm) | on A (kg·mm) |
|---|---|---|---|---|---|
| 1 | 120 | 0° | 0.250 | 30.0 | 90.0 |
| 2 | 120 | 120° | 0.500 | 60.0 | 60.0 |
| 3 | 120 | 250° | 0.750 | 90.0 | 30.0 |

- At B: x: 30.00 − 30.00 − 30.78 = −30.78; y: 0 + 51.96 − 84.57 = −32.61 kg·mm. The total is 44.84 kg·mm at 226.7°.
- At A: x: 90.00 − 30.00 − 10.26 = 49.74; y: 0 + 51.96 − 28.19 = 23.77 kg·mm. The total is 55.13 kg·mm at 25.5°.
- At 900 rev/min, ω = 94.25 rad/s. With m r in kg·m: at B, 94.25² × 0.04484 = 398 N; at A, 94.25² × 0.05513 = 490 N. Each force points the way its total points, and turns with the shaft.

So the three-mass shaft at 900 rev/min pushes bearing A with 490 N and bearing B with 398 N.

- If the bearings are in the balance planes, each bearing feels ω² times the m r of its own plane's balance mass.
- A shaft balanced at rest only pushes its two bearings with equal forces in opposite directions: the couple ω² U_z (with U_z in kg·m²) divided by the distance between the bearings.
- After balancing in two planes, both bearings feel nothing at any speed.

At 1800 rev/min the unbalanced shaft would push with 1960 N and 1590 N, four times as much. The balanced shaft would still push with nothing.

These are the forces of the shaft on its bearings caused by the masses turning. The steady weight of the rotor is not part of them.

<!-- block: D08-FIG8 kind: figure -->
**Figure: the force on each bearing.**

For the author (brief): a side view of the three-mass shaft on bearings A and B, with a small end view beside each bearing showing the force of the shaft on it at rotor angle 0: "490 N" toward 25.5° at A and "398 N" toward 226.7° at B. A second still of the same shaft after two-plane balancing, with no force arrows.

Text alternative: "At 900 rev/min the three-mass shaft pushes bearing A with 490 N toward 25.5° and bearing B with 398 N toward 226.7°, angles measured on the shaft; both forces turn with it. After two-plane balancing neither bearing is pushed."

<!-- block: D08-C7 kind: concept -->
## 7. Limits: why two planes, and a stiff shaft

**Predict.** What happens to the balance masses as the two planes come together?

Two balance masses in the same plane can only add a force there. They cannot make a couple, because there is no distance between them along the shaft. So the two planes must be apart.

The closer the planes, the heavier the masses must be to make the same couple. For the three-mass shaft, with the two planes placed evenly about the middle of the shaft and masses at 125 mm:

| Distance between the planes | Mass in L | Mass in M |
|---|---|---|
| 600 mm | 0.571 kg | 0.488 kg |
| 300 mm | 1.09 kg | 1.01 kg |
| 100 mm | 3.19 kg | 3.10 kg |
| 10 mm | 31.5 kg | 31.4 kg |

Halve the distance and the masses roughly double. So choose the planes as far apart as the machine allows.

All of this assumes a **stiff shaft** that does not bend. A long, thin shaft near its **whirling speed**, the speed at which it starts to bow out and whip round, bends, and two planes are then not enough.

**A common wrong idea.** "With heavy enough masses, one plane can cancel a couple." No: two masses in one plane have no distance between them along the shaft, so however heavy they are, they make no couple.

<!-- block: D08-FIG7 kind: figure -->
**Figure: closer planes, heavier masses.**

For the author (brief): three side views of the three-mass shaft with the planes 600, 100 and 10 mm apart, centred at 400 mm; the balance masses drawn as dots whose area grows with mass, labelled "0.571 kg" and "0.488 kg", "3.19 kg" and "3.10 kg", "31.5 kg" and "31.4 kg".

Text alternative: "With the balance planes 600 mm apart the masses are about half a kilogram. With them 100 mm apart they are about 3 kg. With them 10 mm apart they are about 31 kg."

<!-- section: D08-experiment route: experiment -->
<!-- block: D08-experiment kind: overview -->
# Experiment

For the author: one mode; an optional guess before Play or Release is never marked. The stage shows the machine drawing (side view with the end view beside it) and, below, one arrow diagram labelled "On the shaft". Controls: Play, Reset this, the activity's action or selector, More, Next. Force arrows are drawn at "10 units = 200 N". The shaft turns once every 4 s on screen at every speed, with the badge "Shown slowed: the real shaft turns at {N} rev/min." Every number below is a model value.

<!-- block: D08-A001 kind: activity -->
## Activity 1. Balanced at rest

**Starting state.** Paused. A shaft resting on two level knife edges, rotor angle 0, with two 1.0 kg masses at 100 mm: one at 0°, 200 mm along the shaft, and one at 180°, 600 mm along it. Its two bearings, which carry it once it is released from the knife edges, are 800 mm apart (A at 0, B at 800 mm). The speed is 900 rev/min. The arrow diagram shows the force polygon at "10 units = 20 kg·mm": two arrows of 50 units, there and back, closed.

**Your task.** Put the shaft on knife edges, then spin it.

**Guess first (optional).** When the shaft spins: the bearings will feel nothing / each bearing is pushed the same way / the bearings are pushed opposite ways.

**What to do.**

1. Press Release and watch the shaft on the knife edges.
2. The shaft is now carried on its two bearings. Press Play and watch the force at each bearing.

**What you see.**

- After Release: "The shaft stays where it is put."
- After Play: "Spinning at 900 rev/min, each bearing is pushed 444 N, in opposite directions."

**Remember.** A closed force polygon does not mean a quiet shaft.

For the author: the guess stands above the drawing. More gives what follows, with the couple polygon of the pair, only after a guess or after Play.

**More.** The couple polygon about plane L: an arrow of 10000 kg·mm² at 0° and one of 50000 kg·mm² at 180°, so U_z = 40000 kg·mm²; the couple, 355 N·m at 900 rev/min. At rotor angle 0, bearing A is pushed toward 0° and bearing B toward 180°. "The pulls cancel, but they are at different places along the shaft, so together they try to tip it end over end."

**Done when.** You have pressed Release and then Play. There is no score.

<!-- block: D08-A002 kind: activity -->
## Activity 2. One plane is not enough

**Starting state.** Paused, the three-mass shaft on its bearings, 900 rev/min. The observation reads "The bearings feel 490 N and 398 N." In place of the arrow diagram: "The couple polygon appears here once you make your guess, or balance in plane L and press Play." Then the diagram shows the couple polygon about plane L at "10 units = 10000 kg·mm²": arrows of 12, 36 and 60 units, open.

**Your task.** Balance the three-mass shaft in plane L only, as you did for one plane.

**Guess first (optional).** After balancing in plane L alone, the running shaft will be: quiet / still shaking.

**What to do.**

1. Press Balance in L. A mass of 0.167 kg appears at 125 mm, 155°, in plane L. This is the one-plane rule: it closes the force polygon.
2. Press Play.

**What you see.** After step 1, without a guess: "The mass is in plane L. Press Play to spin the shaft." No force on a bearing is drawn or written until you press Play or make your guess. Then: "The shaft no longer rolls on knife edges, but at 900 rev/min each bearing is still pushed 406 N, in opposite directions."

**Remember.** The one-plane rule removes the force, not the couple.

**More** (after your guess, or after Play). The couple polygon is still open: U_z = 36590 kg·mm² at 223.5°, which at 900 rev/min is a couple of 325 N·m. The force polygon is shown too, now closed. "The new mass is in plane L, so it has no arm about L: it cannot change the couple polygon about L."

**Done when.** You have pressed Balance in L and then Play. There is no score.

<!-- block: D08-A003 kind: activity -->
## Activity 3. Two planes

**Starting state.** Paused, the three-mass shaft with a balance mass of the right size in each plane, both set at 0°: 0.571 kg in L and 0.488 kg in M, both at 125 mm. The plane selector lists L and M and neither is picked. In place of the arrow diagram: "The arrow diagram appears here once you pick the balance mass to turn, or make your guess." After a guess the selector reads M and the diagram shows the couple polygon about plane L. The observation reads "The bearings feel 1080 N and 403 N."

**Your task.** Turn the balance masses in planes L and M until both polygons close. After your guess, or after you have turned a mass once: "Turn the balance mass in plane M until the couple polygon closes, then the one in plane L until the force polygon closes."

**Guess first (optional).** To balance the shaft, set first: the L mass / the M mass / either one.

**What to do.**

1. Set the selector to M. Drag the M mass round its circle, or use the arrow keys (1° a press; Shift for 10°), until a ring marked "closed" appears on the couple polygon.
2. Set the selector to L. The diagram now shows the force polygon. Turn the L mass until the ring "closed" appears.
3. Press Play at any time.

**What you see.** After every change of angle: "The bearings feel {force at A} N and {force at B} N." For example, with M at 44° and L at 208°: "The bearings feel 2.33 N and 3.40 N, against 490 N and 398 N before. Both polygons close."

**Remember.** Two balance masses in two planes can quieten both bearings.

**More** (after your guess, or after you have turned a mass once). The exact balance is 0.571 kg at 207.7° in L and 0.488 kg at 43.5° in M. The angles are between whole degrees, so a few newtons are always left. The couple polygon shows "closed" with M at 43° or 44° (346 or 292 kg·mm² left). Both rings show together at three settings: L 208° with M 44° (2.33 N and 3.40 N), L 208° with M 43° (3.47 N and 4.88 N) and L 207° with M 43° (6.22 N and 3.55 N). Near the best setting, with M at 44°:

| Angle of the L mass | Force at A | Force at B |
|---|---|---|
| 205° | 26.7 N | 7.44 N |
| 206° | 17.0 N | 6.08 N |
| 207° | 7.35 N | 4.73 N |
| 208° | 2.33 N | 3.40 N |
| 209° | 12.0 N | 2.12 N |
| 210° | 21.7 N | 1.09 N |

**Done when.** The "closed" ring has appeared on both polygons, or you have tried ten angles. There is no score.

For the author: the handle moves in whole degrees, wrapping; a drag commits on release, a key press on key-up. While the selector is on M the diagram shows the couple polygon about L (the L mass has no arm and is not in it); on L it shows the force polygon of the masses and both balance masses. "Closed" shows when the gap is shorter than half a diagram unit (500 kg·mm² for the couple polygon at "10 units = 10000 kg·mm²", 1 kg·mm for the force polygon at "10 units = 20 kg·mm"). The observation adds "Both polygons close." when both rings show.

<!-- section: D08-solve route: solve -->
<!-- block: D08-solve kind: overview -->
# Solved problems

The methods of this topic, and where each is worked and practised:

- two balance masses from a table of m r and m r × arm, by parts: worked example 1, practice 1;
- two balance masses by drawing the couple polygon, then the force polygon: worked example 2, practice 2;
- masses outside the planes, and moments about another plane: worked example 3, practice 3;
- the force on each bearing: by sharing each pull in Concept 6, and with the bearings in the balance planes in worked examples 1, 3 and 4 and practice 1 and 4;
- telling whether a shaft is unbalanced, balanced at rest only, or fully balanced: worked example 4, practice 4.

In every problem z is the position of a mass along the shaft, measured from z = 0 (at bearing A, where there are bearings), positive to the right; a mass to the left of that point has a negative z. The arm of a mass is its z minus the z of the reference plane. Angles are measured counter-clockwise from the 0° line, seen from the right-hand end.

Working values are shown to about four figures but carried in full, so your last figure may differ by one.

How answers are checked: a number is accepted if it is within 0.5 % of the answer plus a small fixed amount; an angle within 0.5° either way. Type answers in the unit shown beside the box. Drawing readings are checked against your own drawing.

<!-- block: D08-P001 kind: worked -->
## Worked example 1. Four masses, by parts

**Given.** Four masses on a shaft:

| Mass | m (kg) | r (mm) | angle | z (mm) |
|---|---|---|---|---|
| 1 | 2.0 | 120 | 0° | 150 |
| 2 | 1.5 | 100 | 90° | 300 |
| 3 | 1.8 | 80 | 200° | 450 |
| 4 | 1.0 | 140 | 300° | 600 |

The balance planes are at the bearings: L at 0 and M at 750 mm. The balance masses go at 150 mm. Speed 600 rev/min.

**Find.** The two balance masses and their angles, and the force on each bearing before balancing.

**Diagram.** Side view with the four masses on their planes and the two bearings; end view with the four masses at their angles.

Text alternative: "Side view: a shaft on bearings at 0 and 750 mm, with masses 1 to 4 at 150, 300, 450 and 600 mm. End view: mass 1 at 0°, mass 2 at 90°, mass 3 at 200° and mass 4 at 300°."

**Principle.** Take moments about L. Close the couple polygon to get the M mass, then the force equation to get the L mass.

**Steps.**

1. Table about L, at z = 0, so each arm equals z: m r = 240, 150, 144, 140 kg·mm; m r × arm = 36000, 45000, 64800, 84000 kg·mm².
2. Parts of the couple polygon, (m r × arm) cos θ and (m r × arm) sin θ: x: 36000 + 0 − 60890 + 42000 = 17110 kg·mm²; y: 0 + 45000 − 22160 − 72750 = −49910 kg·mm². So U_z = 52760 kg·mm² at 288.9°.
3. The M mass closes the couple polygon: its m r = U_z ÷ 750 = 70.35 kg·mm, at 288.9° − 180° = 108.9°. Mass: 70.35 ÷ 150 = 0.469 kg.
4. Force parts, m r cos θ and m r sin θ: x: 240.00 + 0 − 135.32 + 70.00 = 174.7 kg·mm; y: 0 + 150.00 − 49.25 − 121.24 = −20.49 kg·mm. So U = 175.9 kg·mm at 353.3°.
5. The L mass closes the forces: L = −U − M, with one more figure. x: −174.68 + 22.81 = −151.87 kg·mm; y: 20.494 − 66.545 = −46.051 kg·mm. That is 158.7 kg·mm at 196.9°. Mass: 158.7 ÷ 150 = 1.06 kg.
6. The bearings are in the balance planes, so each feels ω² times its plane's balance m r. ω = 600 × π/30 = 62.83 rad/s. A: 62.83² × 0.1587 = 626.5 N. B: 62.83² × 0.07035 = 277.7 N. (m r in kg·m here.)

**Answer.** Balance masses **1.06 kg at 196.9° in L** (to the left, a little below) and **0.469 kg at 108.9° in M** (upward, a little left). Force on the bearings before balancing: **627 N at A** and **278 N at B**, each opposite to its plane's balance mass.

**What it means.** The balance masses sit in planes that hold none of the four masses. The L mass is more than twice the M mass.

**Try it in the lab.** Open this case in the Experiment: the four masses, the planes and 600 rev/min are loaded, and the third activity works on it.

<!-- block: D08-P002 kind: worked -->
## Worked example 2. Three masses, by drawing to scale

**Given.** 1.0 kg at 120 mm, 30°, at z = 150 mm; 1.5 kg at 100 mm, 150°, at 300 mm; 1.2 kg at 90 mm, 260°, at 450 mm. Planes L at 0 and M at 600 mm. The balance masses go at 100 mm. Scales: couple polygon 10 units = 10000 kg·mm²; force polygon 10 units = 20 kg·mm.

**Find.** The two balance masses, by drawing.

**Diagram.** The side and end views of the three masses, and the drawing area with a grid every 10 units, "0°" to the right and a counter-clockwise arrow for angles. You draw on this with the **drawing kit**: a squared page on the screen on which you place arrows head to tail, by length and angle, and measure between points. In this worked example it draws each step as it is shown.

Text alternative: "Masses of 1.0 kg at 150 mm, 1.5 kg at 300 mm and 1.2 kg at 450 mm along the shaft, at 30°, 150° and 260°; balance planes at 0 and 600 mm; beside them an empty squared drawing page."

**Principle.** Couple polygon about L first; its closing side gives the M mass. Then the force polygon with that mass in it; its closing side gives the L mass.

**Steps.**

1. Table about L: m r = 120, 150, 108 kg·mm; m r × arm = 18000, 45000, 48600 kg·mm². At 1000 kg·mm² per unit the couple arrows are 18.0, 45.0 and 48.6 units long.
2. From the start O, draw them head to tail at 30°, 150° and 260°. The heads are at (15.6, 9.0), (−23.4, 31.5) and (−31.8, −16.4) units.
3. Draw the closing side from the last head back to O. It measures 35.8 units at 27.2° (35.78 with one more figure), that is 35780 kg·mm². This is the M mass's m r times 600 mm, so m r = 59.6 kg·mm at 27.2°.
4. Force polygon: arrows of 60, 75 and 54 units at 30°, 150° and 260° (2 kg·mm per unit), then the M balance arrow, 29.8 units at 27.2°. The heads are at (52.0, 30.0), (−13.0, 67.5), (−22.4, 14.3) and (4.15, 27.96) units.
5. The closing side from the last head back to O is the L mass's m r: 28.26 units at 261.6°, so 56.52 kg·mm. Mass: 56.52 ÷ 100 = 0.565 kg.
6. Check by parts: U = 53.1 kg·mm at 147.4°, U_z = 35780 kg·mm² at 207.2°; the M mass's m r is 59.6 kg·mm, its mass 0.596 kg. The drawing agrees.

**Answer.** **0.565 kg at 261.6° in L** (almost straight down) and **0.596 kg at 27.2° in M** (up and to the right).

**What it means.** A careful drawing comes close to the exact answer. If every arrow is within 1° and within 1 % (or half a drawing unit) of its length, the M mass's m r comes out within about 4 kg·mm of the exact value and the L mass's within about 12 kg·mm. Reading the closing sides adds a little to this. The errors of the first polygon pass into the second, so draw the couple polygon with care. Working by parts gives the values exactly.

<!-- block: D08-P003 kind: worked -->
## Worked example 3. An overhung mass

**Given.** 1.0 kg at 100 mm, 0°, at z = −100 mm (beyond the left bearing); 1.5 kg at 120 mm, 150°, at 250 mm. Balance planes and bearings at 0 and 500 mm. The balance masses go at 100 mm. Speed 1000 rev/min.

**Find.** The balance masses and the force on each bearing before balancing.

**Diagram.** Side view with the first mass hanging outside the bearings, on the left; end view.

Text alternative: "Side view: bearings at 0 and 500 mm; mass 1 outside them, 100 mm to the left of bearing A; mass 2 at 250 mm. End view: mass 1 at 0° and mass 2 at 150°."

**Principle.** A mass on the other side of the reference plane has a negative arm: its couple arrow is turned round.

**Steps.**

1. Arms about L: −100 and 250 mm. m r = 100 and 180 kg·mm; m r × arm = −10000 and 45000 kg·mm². The first couple arrow points at 0° + 180° = 180°.
2. Couple parts: x: −10000 − 38970 = −48970; y: 0 + 22500 = 22500 kg·mm². U_z = 53890 kg·mm² at 155.3°.
3. M mass: m r = U_z ÷ 500 = 107.8 kg·mm at 335.3°; mass 107.8 ÷ 100 = 1.08 kg.
4. Force parts: x: 100.0 − 155.88 = −55.88; y: 0 + 90.00 = 90.00 kg·mm. U = 105.9 kg·mm at 121.8°.
5. L mass: L = −U − M. x: 55.88 − 97.94 = −42.06; y: −90.00 + 45.00 = −45.00 kg·mm. That is 61.6 kg·mm at 226.9°; mass 0.616 kg.
6. Bearings at the planes, ω = 104.7 rad/s: A: 104.7² × 0.06159 = 675 N; B: 104.7² × 0.1078 = 1182 N.
7. The same by moments about plane M. The arms from M are z − 500, that is −600 and −250 mm, so m r × arm = −60000 and −45000 kg·mm². Both arrows are turned round: 60000 at 180° and 45000 at 330°. x: −60000 + 38971 = −21029; y: 0 − 22500 = −22500 kg·mm². So U_z = 30797 kg·mm² at 226.9°. About M the M mass has no arm, so this gives the L mass: m r = 30797 ÷ 500 = 61.59 kg·mm at 226.9°, as in step 5. Then M = −U − L gives the M mass as before.

**Answer.** **0.616 kg at 226.9° in L** (down and to the left) and **1.08 kg at 335.3° in M** (down and to the right); forces on the bearings **675 N at A** and **1180 N at B**.

**What it means.** The overhung mass puts 1.2 times its m r on plane L and 0.2 times the other way on plane M.

**Try it in the lab.** Open this case in the Experiment: the two masses, the planes and 1000 rev/min are loaded.

<!-- block: D08-P004 kind: worked -->
## Worked example 4. Quiet on knife edges, not when running

**Given.** 0.6 kg at 125 mm, 40°, at z = 100 mm, and 0.5 kg at 150 mm, 220°, at 400 mm. Bearings and balance planes at 0 and 500 mm. The balance masses go at 100 mm. Speed 1500 rev/min.

**Find.** Is the shaft balanced at rest? Running? The force on each bearing, and the balance masses.

**Diagram.** Side and end views.

Text alternative: "Side view: bearings at 0 and 500 mm; 0.6 kg at 100 mm and 0.5 kg at 400 mm. End view: the two masses opposite each other, at 40° and 220°."

**Principle.** First the force polygon. If it closes, find the couple: the shaft sends it to the bearings as equal and opposite forces.

**Steps.**

1. m r = 75 and 75 kg·mm, at 40° and 220°: equal and opposite, so U = 0. The shaft stays where it is put on knife edges.
2. About L, the two m r × arm arrows are 7500 kg·mm² at 40° and 30000 kg·mm² at 220°. U_z = 22500 kg·mm² at 220°. The couple polygon does not close: balanced at rest only.
3. Since U = 0, U_z is the same about every plane, and so is the couple.
4. ω = 157.1 rad/s; couple = 157.1² × 0.0225 = 555 N·m. (U_z in kg·m² here.)
5. Each bearing: couple ÷ 0.5 m = 1110 N, in opposite directions: A toward 40°, B toward 220° on the rotor at rotor angle 0.
6. Balance: M mass m r = U_z ÷ 500 = 45 kg·mm at 40°; L mass the opposite, 45 kg·mm at 220°. At 100 mm: 0.45 kg each. One mass would not do: it would add to U, and the shaft would roll on the knife edges again.

**Answer.** Balanced at rest, **not** when running. **1110 N** at each bearing, opposite. Balance **0.450 kg at 220° in L** and **0.450 kg at 40° in M**.

**What it means.** The knife-edge test passed, yet each bearing is pushed with 1110 N, and the direction of that push goes round 25 times a second.

<!-- block: D08-P005 kind: practice -->
## Practice 1. Three masses, by parts

**Given.** 0.9 kg at 150 mm, 45°, at z = 100 mm; 1.2 kg at 110 mm, 160°, at 350 mm; 0.7 kg at 130 mm, 280°, at 500 mm. Balance planes and bearings at 0 and 600 mm. The balance masses go at 120 mm. Speed 750 rev/min.

**Find.** The balance masses and their angles, and the force on each bearing before balancing.

**Hints.**

1. Fill the table: m r, arm and m r × arm, then the x and y parts of each.
2. Find the M mass from the couple polygon first, then add its m r to the force sum.

**Full solution.** m r = 135, 132, 91 kg·mm; m r × arm = 13500, 46200, 45500 kg·mm². Couple polygon: x = 9546 − 43414 + 7901 = −25967; y = 9546 + 15800 − 44810 = −19460 kg·mm²: U_z = 32450 kg·mm² at 216.9°. M mass: 32450 ÷ 600 = 54.08 kg·mm at 36.9°; 54.08 ÷ 120 = 0.451 kg. Force: x = 95.46 − 124.04 + 15.80 = −12.78; y = 95.46 + 45.15 − 89.62 = 50.99 kg·mm: U = 52.57 kg·mm at 104.1°. L mass: −U − M = 88.83 kg·mm at 249.9°; 0.740 kg. Bearings, at ω = 78.54 rad/s: 548 N at A and 334 N at B.

**Answers.** **0.740 kg at 249.9° in L**; **0.451 kg at 36.9° in M**; **548 N** at A and **334 N** at B.

**If your answer is wrong.**

- M mass 0.541 kg and L mass 0.817 kg: "Divide U_z by the distance from L to M, 600 mm, not by the z of the last mass, 500 mm."
- L mass 0.438 kg at 284.1°: "Put the M balance arrow into the force sum before you close it."

**Try it in the lab.** After a correct answer, or after you show the solution, you can open this case in the Experiment.

For the author: fields and marking (rules of SSOT 3.6). L mass 0.740208 kg and M mass 0.450700 kg, atol 0.0005 kg, rtol 0.005; angles 249.918° and 36.8506°, atol 0.5°; bearing forces 547.917 N and 333.617 N, atol 0.05 N, rtol 0.005. The lab link appears only after a correct answer or an explicit reveal.

<!-- block: D08-P006 kind: practice -->
## Practice 2. Three masses, by drawing to scale

**Given.** 0.8 kg at 150 mm, 70°, at z = 100 mm; 1.1 kg at 100 mm, 190°, at 350 mm; 0.9 kg at 120 mm, 310°, at 550 mm. Planes L at 0 and M at 700 mm. The balance masses go at 120 mm. Scales: couple polygon 10 units = 10000 kg·mm²; force polygon 10 units = 20 kg·mm.

**Find.** Build both polygons with the drawing kit and find the two balance masses and their angles.

**Hints.**

1. Couple arrow lengths: m r × arm divided by 1000 kg·mm² per unit.
2. Divide the closing side of the couple polygon by 700 mm before you draw the M arrow in the force polygon.

**Full solution.** m r = 120, 110, 108 kg·mm; m r × arm = 12000, 38500, 59400 kg·mm². Couple arrows 12.0, 38.5 and 59.4 units at 70°, 190° and 310°, heads at (4.1, 11.3), (−33.8, 4.6) and (4.4, −40.9) units. The closing side back to O measures 41.1 units at 96.1° (41.145 with one more figure): 41145 kg·mm², and ÷ 700 = 58.78 kg·mm. Force arrows 60, 55 and 54 units at 70°, 190° and 310°, then the M arrow, 29.4 units at 96.1°; heads at (20.5, 56.4), (−33.6, 46.8), (1.1, 5.5) and (−2.1, 34.7) units. The closing side back to O measures 34.75 units at 273.4°: 69.50 kg·mm. Masses: 69.50 ÷ 120 = 0.579 kg in L, and 58.78 ÷ 120 = 0.490 kg in M.

**Answers.** **0.579 kg at 273.4° in L** (almost straight down); **0.490 kg at 96.1° in M** (almost straight up).

**If your answer is wrong.** The drawing kit names the first arrow that is off, with its correct length and direction and yours.

For the author: construction marking (SSOT 3.7). Each arrow: direction within ±1°, length within ±1 % or ±0.5 units, whichever is larger; the couple arrow length is m r × arm ÷ 1000, the force arrow length m r ÷ 2; the M arrow in the force polygon is checked against the learner's own couple reading. Each reading must match the learner's own closing side within ±1 % or ±0.5 units in size and ±1° in angle. Outer bounds: the M mass's m r within 5.39 kg·mm of 58.7786 kg·mm at 96.0979°, the L mass's within 17.0 kg·mm of 69.4966 kg·mm at 273.390°, as vectors. Masses and m r are checked against the learner's own readings by the rule of SSOT 3.6. Exact masses 0.579138 kg (L) and 0.489821 kg (M).

<!-- block: D08-P007 kind: practice -->
## Practice 3. Take moments about plane M

**Given.** 1.2 kg at 100 mm, 20°, at z = 150 mm; 0.8 kg at 150 mm, 110°, at 400 mm; 0.6 kg at 120 mm, 240°, at 700 mm. Planes L at 50 and M at 550 mm. The balance masses go at 100 mm.

**Find.** Both balance masses and their angles, taking moments about plane M.

**Hints.**

1. About M the arms are −400, −150 and +150 mm: the first two couple arrows are turned round.
2. About M the M mass has no arm, so the couple polygon gives the L mass: its m r = U_z divided by the distance from L to M, along U_z.

**Full solution.** m r = 120, 120, 72 kg·mm; m r × arm about M = −48000, −18000, 10800 kg·mm². Couple polygon: x = −45110 + 6156 − 5400 = −44350; y = −16420 − 16910 − 9353 = −42680 kg·mm²: U_z = 61550 kg·mm² at 223.9°. L mass: 61550 ÷ 500 = 123.1 kg·mm at 223.9°; 123.1 ÷ 100 = 1.23 kg. Force: U = 98.2 kg·mm at 68.7°. M mass: −U − L = 53.3 kg·mm at 353.5°; 0.533 kg. Moments about L give the same two masses, although U_z about L, 26660 kg·mm² at 173.5°, is not U_z about M.

**Answers.** **1.23 kg at 223.9° in L**; **0.533 kg at 353.5° in M**.

**If your answer is wrong.**

- L mass at 43.9°: "About M the L mass has a negative arm, so it points along U_z, not along the closing side of the couple polygon."
- L mass about 0.517 kg: "The arm is z minus 550 mm, the distance from plane M. You have used z itself."

For the author: marking. L mass 1.23106 kg and M mass 0.533251 kg, atol 0.0005 kg, rtol 0.005; angles 223.904° and 353.450°, atol 0.5°.

<!-- block: D08-P008 kind: practice -->
## Practice 4. Three equal masses

**Given.** Three 0.5 kg masses at 100 mm, at 0°, 120° and 240°, at z = 100, 300 and 500 mm. Balance planes and bearings at 0 and 600 mm. The balance masses go at 100 mm. Speed 1200 rev/min.

**Find.**

- (a) Is the shaft balanced at rest? Yes / No
- (b) Is it balanced when running? Yes / No
- (c) The force on each bearing (N), and whether the two are in the same or opposite directions.
- (d) The balance masses and their angles. Why would one mass not do? Choose one:
  1. One mass would add to U, so the force polygon, now closed, would open again.
  2. One mass would have to be too heavy to fit.
  3. One mass cannot be set at the angle that is needed.

**Hints.**

1. Three equal m r 120° apart: the force polygon is a closed triangle.
2. A shaft balanced at rest sends a pure couple: equal and opposite forces at the bearings.

**Full solution.** (a) m r = 50 kg·mm each, 120° apart, so U = 0: yes. (b) m r × arm about L = 5000, 15000, 25000 kg·mm²: U_z = 17320 kg·mm² at 210°, not zero: no. (c) ω = 125.66 rad/s; couple = 125.66² × 0.017321 = 273.51 N·m; each bearing 273.51 ÷ 0.600 = 455.9 N, in opposite directions. (d) The M mass: m r = 17320 ÷ 600 = 28.87 kg·mm at 30°; the L mass the opposite, at 210°. At 100 mm: 0.289 kg each. One mass would add to U and open the force polygon again (choice 1).

**Answers.** (a) yes; (b) no; (c) **456 N** each, opposite; (d) **0.289 kg at 210° in L** and **0.289 kg at 30° in M**, choice 1.

**If your answer is wrong.**

- (a) no: "Draw the three m r arrows head to tail, and see where the last head lands."
- (b) yes: "Running needs the couple polygon to close as well. Work out m r × arm for each mass and add the arrows."
- (c) another force: "Work out the couple first, then divide it by the distance between the bearings."
- (c) in the same direction: "The two bearing forces, added as arrows, make ω² times U. Work out U, then think what that says about their directions."
- (d) choice 2 or 3: "Think what any one mass, of any size at any angle, does to U."

**Try it in the lab.** After a correct answer, or after you show the solution, you can open this case in the Experiment.

For the author: marking. (a) and (b) exact choices; (c) 455.858 N each, atol 0.05 N, rtol 0.005, and exact choice "opposite"; (d) masses 0.288675 kg, atol 0.0005 kg, rtol 0.005; angles 210° (L) and 30° (M), atol 0.5°; the reason for two masses, exact choice 1. The lab link appears only after a correct answer or an explicit reveal.

<!-- section: D08-assessment route: assessment -->
<!-- block: D08-assessment kind: overview -->
# Assessment

Eight questions, two for each thing you set out to learn. Ask for a hint when you need one; you can try again as often as you like. After a correct answer a short solution appears.

<!-- block: D08-P101 kind: item -->
## Question 1. Three shafts

Classify each shaft as unbalanced, balanced at rest only, or fully balanced.

- Shaft P: 0.4 kg at 150 mm, 60°, and 0.6 kg at 100 mm, 240°, both at z = 200 mm.
- Shaft Q: 0.5 kg at 120 mm, 0°, at z = 100 mm, and 0.3 kg at 200 mm, 180°, at 400 mm.
- Shaft R: 0.5 kg at 100 mm, 0°, and 0.5 kg at 140 mm, 180°, both at z = 300 mm.

For each: unbalanced / balanced at rest only / fully balanced.

**Hints.**

1. Compare the m r first: does the force polygon close?
2. If it does, are the two masses in the same plane?

**Feedback on common slips.**

- Q as fully balanced: "Fully balanced needs the couple to vanish too. Look where the two masses are along the shaft."
- R as balanced: "Equal masses are not enough: work out m r for each of the two."
- P as balanced at rest only: "Look where the two masses are along the shaft, and work out the arm between them."

**Short solution (after a correct answer).** P: m r 60 and 60 kg·mm, opposite and in one plane: fully balanced. Q: m r 60 and 60 kg·mm, opposite but 300 mm apart: balanced at rest only, with U_z = 18000 kg·mm². R: m r 50 and 70 kg·mm: unbalanced, U = 20 kg·mm at 180°.

For the author: marking. Exact choice per shaft: P fully balanced, Q balanced at rest only, R unbalanced. No tolerance.

<!-- block: D08-P102 kind: item -->
## Question 2. Build both polygons

Three masses: 0.9 kg at 100 mm, 30°, at z = 100 mm; 0.6 kg at 150 mm, 150°, at 250 mm; 0.75 kg at 120 mm, 270°, at 500 mm. Build the force polygon at 10 units = 15 kg·mm and the couple polygon about the plane at z = 0 at 10 units = 5000 kg·mm².

- Your two drawings (drawing kit)
- Does the force polygon close? Yes / No
- Does the couple polygon close? Yes / No
- U_z, from the start to the last head: size ______ kg·mm², angle ______ °
- The shaft is: unbalanced / balanced at rest only / fully balanced

**Hints** (at the first step that is off).

1. In words, for example: "Couple arrow 2 is the 0.6 kg mass: m r = 90 kg·mm, arm 250 mm, so m r × arm = 22500 kg·mm², 45 units at 150°."
2. The arrow and the tool you need are highlighted.
3. The correct arrow is drawn faintly for you to copy.

**Feedback on common slips.**

- Per arrow: "Couple arrow {k} should be {L} units at {θ}°; yours is {L′} units at {θ′}°."
- Couple arrow 3 drawn at 90°: "Its arm is positive, so its arrow points along the mass, at 270°."
- The couple polygon closes: "Draw the couple arrows head to tail, and see whether the last head comes back to the start."
- "Unbalanced": "A shaft is unbalanced only if its force polygon does not close. Look at yours."
- "Fully balanced": "Fully balanced needs both polygons to close. Look at your couple polygon."

**Short solution (after a correct answer).** Force arrows 60, 60 and 60 units at 30°, 150° and 270°: they close. Couple arrows 18, 45 and 90 units, heads at (15.6, 9.0), (−23.4, 31.5) and (−23.4, −58.5) units: from the start to the last head is 63.0 units at 248.2°, so U_z = 31500 kg·mm². Balanced at rest only.

For the author: marking (SSOT 3.7). Geometry: each arrow matches one mass, direction within ±1°, length within ±1 % or ±0.5 units (force m r ÷ 1.5, couple m r × arm ÷ 500), tail on the previous head. Reading: matches the learner's own couple total within ±1 % or ±0.5 units and ±1°, and lies, as a vector, within 2700 kg·mm² of the exact U_z, 31500 kg·mm² at 248.213° (about 8.57 % or 4.91°). The slip of couple arrow 3 drawn at 90° moves the closing point by 90000 kg·mm². Choices exact: force closes yes, couple closes no, balanced at rest only. Marked on stored geometry, never on pixels.

<!-- block: D08-P103 kind: item -->
## Question 3. Two balance masses

Masses: 1.4 kg at 90 mm, 15°, at z = 120 mm; 0.9 kg at 130 mm, 135°, at 380 mm; 1.1 kg at 110 mm, 245°, at 520 mm. The balance planes are L at 50 mm and M at 650 mm; both balance masses go at 120 mm. Find them.

- Mass in L: ______ kg at ______ °
- Mass in M: ______ kg at ______ °

**Hints.**

1. Measure the arms from plane L: 70, 330 and 470 mm.
2. M mass: m r = −U_z ÷ 600 mm. Then L mass: m r = −U − (M mass m r).

**Feedback on common slips.**

- M mass about 0.674 kg: "Measure the arms from plane L, not from z = 0."
- L mass about 0.112 kg: "Add the M balance arrow to the force polygon before you close it."
- An angle 180° out: "The balance arrow closes the polygon: it points back to the start."

**Short solution (after a correct answer).** m r 126, 117 and 121 kg·mm. U_z about L = 48120 kg·mm² at 207.2°, so M: 80.20 kg·mm at 27.2°, 0.668 kg. U = 13.42 kg·mm at 155.0°, so L: 72.74 kg·mm at 215.5°, 0.606 kg.

For the author: marking. L 0.606200 kg at 215.532°; M 0.668309 kg at 27.1502°; atol 0.0005 kg, rtol 0.005; angles within 0.5° on the circle. The printed answers (0.606 kg at 215.5°, 0.668 kg at 27.2°) are accepted.

<!-- block: D08-P104 kind: item -->
## Question 4. A mass beyond plane M

0.8 kg at 120 mm, 70°, sits at z = 700 mm, beyond plane M, which is at 600 mm; 1.2 kg at 100 mm, 200°, sits at 250 mm. Plane L is at 0. Both balance masses go at 100 mm. Taking moments about plane M, find both.

- Mass in L: ______ kg at ______ °
- Mass in M: ______ kg at ______ °

**Hints.**

1. About M the arms are +100 mm and −350 mm.
2. About M the couple polygon gives the L mass: its m r = U_z ÷ 600 mm, along U_z.

**Feedback on common slips.**

- 0.610 kg at 188.4° in L: "The 1.2 kg mass is on the L side of plane M: its arm is −350 mm and its couple arrow points the other way."
- Moments about L giving a different answer: "Check the arithmetic: any reference plane gives the same balance masses."

**Short solution (after a correct answer).** m r 96 and 120 kg·mm; m r × arm about M = 9600 and −42000 kg·mm²; U_z = 48728.9 kg·mm² at 28.7°. L: 81.21 kg·mm at 28.7°, 0.812 kg. U = 93.84 kg·mm at 148.4°, so M: 88.57 kg·mm at 275.6°, 0.886 kg.

For the author: marking. L 0.812148 kg at 28.6801°; M 0.885708 kg at 275.623°; atol 0.0005 kg, rtol 0.005; angles within 0.5°.

<!-- block: D08-P105 kind: item -->
## Question 5. The force on each bearing

A shaft carries 0.6 kg at 150 mm, 0°, at z = 150 mm, and 0.9 kg at 100 mm, 100°, at 500 mm, on bearings at 0 and 600 mm. It runs at 1500 rev/min. Find the force on each bearing.

- Bearing A (at 0): ______ N
- Bearing B (at 600 mm): ______ N
- After the shaft is balanced in two planes, each bearing feels, at the same speed: nothing / half as much / the same as before

**Hints.**

1. Share each pull like a load on a beam: B takes z ÷ 600 of it, A the rest.
2. ω = 157.1 rad/s; m r in kg·m.

**Feedback on common slips.**

- Swapped values: "The mass at 500 mm is near bearing B, so B takes most of its pull."
- 1430 N each: "The pulls are not shared equally: it depends where each mass is."
- Half as much, or the same, after balancing: "Balancing in two planes closes both polygons. Think what two closed polygons send to the bearings."

**Short solution (after a correct answer).** m r 90 and 90 kg·mm. Shares on B: 0.250 and 0.833. Added as arrows, B carries an m r of 74.47 kg·mm and A 66.56 kg·mm. Times 157.1²: **1640 N at A, 1840 N at B**. After two-plane balancing each bearing feels **nothing**.

For the author: marking. A 1642.19 N and B 1837.38 N; atol 0.05 N, rtol 0.005 (so 1640 and 1840 are accepted). After balancing: exact choice "nothing".

<!-- block: D08-P106 kind: item -->
## Question 6. Two masses and two bearings

Two 0.25 kg masses at 160 mm, one at 0° at z = 100 mm and one at 180° at 500 mm, are on a shaft with bearings at 0 and 600 mm. Find the force on each bearing at 1800 rev/min, and say how the two forces are directed.

- Force on each bearing: ______ N
- The two forces are: in the same direction / in opposite directions

**Hints.**

1. The m r cancel: only a couple is left, with U_z = m r × 400 mm.
2. Each bearing force = couple ÷ 0.6 m, where the couple is ω² U_z with U_z in kg·m².

**Feedback on common slips.**

- About 86400 N: "Change rev/min to rad/s first."
- 1421 N: "The couple arm is the distance between the masses, 400 mm; the bearing span is 600 mm."
- Same direction: "The two bearing forces, added as arrows, make ω² times U. Work out U, then think what that says about their directions."

**Short solution (after a correct answer).** m r = 40 kg·mm each; U_z = 40 × 400 = 16000 kg·mm². ω = 188.5 rad/s; couple 568 N·m; ÷ 0.6 m = **947 N** at each bearing, in opposite directions.

For the author: marking. 947.482 N, atol 0.05 N, rtol 0.005; direction choice exact.

<!-- block: D08-P107 kind: item -->
## Question 7. Balanced in one plane

A shaft carries 1.0 kg at 100 mm, 0°, at z = 200 mm and 0.8 kg at 125 mm, 90°, at 500 mm. A worker balances it with one mass in plane L at z = 100 mm, using the one-plane rule, so that the force polygon closes: 1.414 kg at 100 mm, 225°. The bearings are at 0 and 700 mm; the speed is 1000 rev/min.

- Does the shaft now roll on knife edges? Yes / No
- Couple that is left: ______ N·m
- Force on each bearing: ______ N, in the same direction / in opposite directions

**Hints.**

1. After the one-plane rule U = 0, so U_z, and with it the couple, is the same about every plane.
2. Take it about L, where the new mass has no arm.

**Feedback on common slips.**

- 0 N·m: "The force polygon closes, but the masses are at different places along the shaft: a couple remains."
- Bearings the same direction: "The two bearing forces, added as arrows, make ω² times U. Work out U, then think what that says about their directions."

**Short solution (after a correct answer).** U = 0, so it does not roll. About L: m r × arm = 10000 kg·mm² at 0° and 40000 kg·mm² at 90°, U_z = 41230 kg·mm². ω = 104.7 rad/s; couple **452 N·m**; ÷ 0.7 m = **646 N** at each bearing, in opposite directions.

For the author: marking. Choice "No" exact; couple 452.149 N·m, atol 0.05 N·m, rtol 0.005; each bearing 645.927 N, atol 0.05 N, rtol 0.005; "opposite directions" exact.

<!-- block: D08-P108 kind: item -->
## Question 8. Planes close together

A shaft carries 0.5 kg at 100 mm, 0°, at z = 200 mm and 0.5 kg at 100 mm, 180°, at 400 mm. With balance planes at 0 and 600 mm, each balance mass at 100 mm is 0.167 kg.

- What is each balance mass if the planes are moved to 250 and 350 mm? ______ kg
- Can the two planes both be at 300 mm?
  - (a) No: two masses in one plane can only add a force there; they cannot make a couple.
  - (b) Yes, with large enough masses.

**Hints.**

1. U_z, 10000 kg·mm², must now be made over 100 mm instead of 600 mm.
2. What arm does a pair of masses in one plane have?

**Feedback on common slips.**

- 0.167 kg: "The closer the planes, the larger the masses must be to make the same couple."
- Choosing (b): "Think what arm the two balance masses would have between them if both stood in one plane."

**Short solution (after a correct answer).** m r = 10000 ÷ 100 = 100 kg·mm in each plane: **1.00 kg**, six times as much. At 300 mm, no: answer (a).

For the author: marking. Mass 1.00000 kg, atol 0.0005 kg, rtol 0.005; choice exact (a).

<!-- section: D08-summary route: summary -->
<!-- block: D08-summary kind: recap -->
# Recap

## Recap

**The one idea.** Balancing the forces stops the rolling. Balancing the couples too stops the shaking. That takes masses in two planes.

**Formulas and when they hold.**

| Quantity | Formula | Holds when |
|---|---|---|
| Unbalance | U = Σ m r, added as arrows | — |
| Couple-polygon total about a plane | U_z = Σ m r × arm, added as arrows; arm = z of the mass − z of the plane; a negative arm turns an arrow round | — |
| Balanced at rest | U = 0 | what the knife-edge test checks |
| Fully balanced | U = 0 and U_z = 0 | — |
| Two balance masses, moments about L | M mass: m r = −U_z ÷ (distance L to M); L mass: m r = −U − (M mass m r); each mass = m r ÷ its radius | the planes are at different places; any reference plane gives the same answer |
| Bearing forces | B: ω² times the total of each m r shared by (z − z_A) ÷ (z_B − z_A), as arrows; A: ω² times the total of the remaining shares | stiff shaft, two simple bearings |
| Balanced at rest only | each bearing ω² U_z ÷ (z_B − z_A), in opposite directions (U_z in kg·m², z in m) | U = 0 |

**Limits of this model.** A stiff shaft that does not bend, point masses, and two simple bearings (supports that hold the shaft sideways but let it tilt). A long, flexible rotor near its whirling speed, the speed at which it starts to bow out and whip round, needs more than two planes. Nothing here says how much unbalance is safe for a bearing.

**Wrong ideas put right.**

- A shaft balanced at rest need not be balanced when running.
- One balance plane is not enough for masses at different places along the shaft, however close together they are.
- The balance masses need not go in the planes of the masses.
- The balance masses do not depend on which plane you take moments about.
- A couple cannot be cancelled by a single mass.

**Next.** *Reciprocating mass balance* asks what happens when the moving mass goes back and forth instead of round.

**Print.** The formula table and the one idea above make the printable sheet.
