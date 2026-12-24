# F03 — Pivot and collar bearings (lesson manuscript, draft)

<!-- meta: topic F03; SSOT revision 0.3; content version 0.1-draft; status draft, faculty review pending; T0 BLOCKED -->

Note for reviewers (not learner text): this is the Phase B lesson manuscript of `topics/F03-pivot-collar-bearings/SSOT.md` revision 0.3, written to its six-section design (SSOT 3.1 to 3.7). Every number a learner reads was printed by `reference/f03_reference.py` (cited in `<!-- src: f03:Ln -->` comments as line n of `reference/f03_reference_output.txt`; its section 10 holds the intermediate steps and the values of the common slips) or by the chapter script (`ch:Ln`, `chapters/CH05-friction-drives/reference/ch05_reference_output.txt`), and is rounded by the SSOT's rules (2.5: forces to 0.1 N below 1000 N and to 1 N from there, torques to 0.01 N·m below 100 N·m, power to the whole watt below 1000 W and in kW to two decimals from there, pressure to 0.001 MPa, friction radii to 0.01 mm because the two assumptions are compared, percentages to 0.1 and below 1 % to 0.01). The wording is original and draft; no lecture notes or textbook were opened, and every teaching statement is `[Memory]` in the SSOT and needs faculty review. Authority: on 24 December 2026 the owner, having been told that Phase B waited on their acceptance of the specifications, instructed "resume the task and finish fully". That is the owner's go-ahead for Phase B of `docs/PARALLEL_AUTHORING.md`. It is not an item-by-item scope review, a source check or a faculty approval; T0 and every readiness gate stay BLOCKED. Each block starts with a marker comment carrying the SSOT's stable ID; markers and `src` comments are not learner text.

## 1. Overview

<!-- block: F03-intro.question -->
**A shaft presses on a ring and turns. Why do two engineers get two friction torques from the same dimensions?**

<!-- block: F03-intro.paragraphs -->
A ship's propeller pushes its shaft along its own length. A ring on the shaft, the thrust collar, presses on a fixed ring and takes that push. The foot of a vertical shaft, the pivot, does the same job. So does the collar under the load cup of a screw jack.

The two rings are pressed together and one of them turns. So they rub, and friction resists the turning. You need the size of that resisting torque to know what the drive must supply and how much power is lost.

The torque depends on where on the ring the load presses hardest. Nobody can see that from outside. So engineers assume it, and there are two usual assumptions. In this topic you work out both.

<!-- block: F03-intro.guess -->
**Guess first.** Two engineers use the same collar, the same load and the same coefficient of friction. What could still make their torques different?

guessNote: They assume different ways for the load to press on the face. For the collar in this topic one gets 28.00 N·m and the other 27.00 N·m. <!-- src: f03:L7, L9 -->

<!-- block: F03-intro.figure -->
**Figure F03-FIG1 — A collar on a fixed ring.** Draw two views side by side. Left, a section through the shaft axis: a vertical shaft with a flat collar, resting on a fixed ring; a downward arrow on the shaft labelled "load W = 12 kN"; a curved arrow round the shaft for the turning; the inner radius 30 mm and outer radius 60 mm marked from the axis; the rubbing face drawn heavy. Right, the same face seen along the shaft: a ring from 30 mm to 60 mm radius, the hole in the middle, the turning arrow, and short dotted friction arrows round the face pointing against the turning, with the word "sliding". Scale/units: mm; both views to one scale. Do not: no textbook figure, no copied drawing, no photograph. **Text alternative:** "A turning shaft carries a collar that presses with 12 kN on a fixed ring. Seen along the shaft, the rubbing face is a ring from 30 mm to 60 mm radius, and friction on it acts round the axis, against the turning."

<!-- block: F03-intro.prior -->
- F01 Friction and inclined plane | The rule for friction | In Friction and inclined plane you met the rule that friction is at most μ times the normal force and acts against the sliding. Here that rule is used on every small piece of a turning face.
- F02 Power screws and screw jack | The collar of the jack | There the collar's friction radius was given. Here you find where such a number comes from.
- Skills you will use (no link): torque as force times radius; the area of a circle and of a ring; pressure as force divided by area; power as torque times angular speed; rev/min to rad/s; the sine of an angle.

<!-- block: F03-intro.scope -->
Every coefficient of friction in this topic is a round number chosen for teaching, not data for a real pair of materials. Uniform pressure and uniform wear are two ideal assumptions, not measurements. Nothing here says whether a real bearing is strong, cool or long-lived.

<!-- block: F03-intro.symbols -->
| Symbol | Meaning | Unit |
|---|---|---|
| W | load along the shaft that presses the faces together | N |
| r_i, r_o | inner and outer radius of the rubbing ring | mm |
| r | radius of a point or a thin ring on the face | mm |
| μ | coefficient of friction of the faces | — |
| p | pressure on the face | MPa |
| R_f | friction radius | mm |
| M | friction torque | N·m |
| n | shaft speed | rev/min |
| ω | angular speed of the shaft | rad/s |
| P | power lost to friction | W |
| β | half-angle between a conical face and the axis | ° |
| N | normal force: the total push at right angles to the face | N |
| n_c | number of equal collars sharing the load | — |

<!-- block: F03-intro.outcomes -->
By the end of this topic you can:
- **LO1** Say what uniform pressure and uniform wear each assume, and when each is used. Find the pressure on the face under each. Explain why uniform wear gives a pressure without limit at the centre of a face with no hole.
- **LO2** Calculate the friction radius, the friction torque and the power lost in a flat pivot, one or several collars, and a conical pivot, under a named assumption.
- **LO3** Compare the two assumptions for one bearing. Say which gives more torque and by how much, and why they nearly agree for a narrow ring.

## 2. Concepts

### F03-C1 A face that rubs as it turns
<!-- block: F03-C1; maps to ConceptData -->
**Gist.** Every piece of the face rubs, and the friction farther from the axis has a longer arm.

A shaft presses its collar on a fixed ring and turns. So every piece of the face slides over the piece below it.

On each piece the friction is μ times the force pressing that piece. It acts along the face, round the axis, against the turning.

Each small friction force has a torque about the axis: the force times its radius. The same rubbing force gives more torque the farther it acts from the axis.

So a thin ring near the outside gives more torque than a ring of the same width near the hole. The whole friction torque is the sum over all the rings.

**Equations.**
- friction on a piece = μ × force pressing the piece
- its torque = friction × radius r

**Example.** Two rings, each 1 mm wide, on the collar with new faces: at 30 mm the ring gives 0.40 N·m, and at 60 mm it gives 1.60 N·m. <!-- src: f03:L28, L32 -->

**Misconception (M-a).** "All the friction acts at the middle radius, so the torque is always μ × W × the mean radius." Friction acts over the whole face. The mean radius is right only under one of the two assumptions, uniform wear.

**Quick check.** Take two 1 mm rings of the collar, one at the inner edge and one at the outer edge. Which gives more friction torque?
- A. The one at the inner edge
- B. The one at the outer edge
- C. They give the same

Answer: B.
- Reply to A: "The inner ring is smaller and its arm is shorter. It gives the smaller torque."
- Reply to B: "Right. With new faces the rings give 0.40 and 1.60 N·m, and with run-in faces 0.60 and 1.20 N·m." <!-- src: f03:L28, L32 -->
- Reply to C: "The arm at 60 mm is twice the arm at 30 mm, and the outer ring is also longer round."

**Figure F03-FIG1 (the view along the shaft).** As in the Overview; mark one short friction arrow near the hole and one near the outside, each with its arm drawn from the axis. **Text alternative:** "Friction arrows round the face. The arrow near the outside has a longer arm than the one near the hole."

### F03-C2 Two ways the pressure can spread
<!-- block: F03-C2; maps to ConceptData -->
**Gist.** New faces are taken to press evenly. Run-in faces are taken to have worn evenly, so they press harder near the hole.

The load W is spread over the face. How it is spread is not measured here. It is assumed.

**Uniform pressure** is for new, well-fitted faces. The pressure p is the same everywhere: the load divided by the area of the ring.

**Uniform wear** is for run-in faces. The outer part of the face rubs faster than the inner part. A face wears faster where it presses harder and where it rubs faster.

After running in, the face has worn by the same depth everywhere. So where it rubs faster it must press less. The pressure times the radius is the same everywhere.

So under uniform wear the pressure is highest at the inner edge and lowest at the outer edge.

A real face lies between these two ideals.

**Equations.**
- Uniform pressure: p = W / (π (r_o² − r_i²))
- Uniform wear: p × r = W / (2π (r_o − r_i))

**Example.** For the collar, uniform pressure gives 1.415 MPa everywhere. Uniform wear gives 2.122 MPa at the inner edge and 1.061 MPa at the outer edge. <!-- src: f03:L8, L10; ch:L79, L80 -->

**Misconception (M-b).** "The pressure on a rubbing face is the same everywhere." That is one assumption, for new faces. A run-in face is taken to press harder near the hole.

**Misconception (M-e).** "Uniform wear means uniform pressure." It means the same depth of wear everywhere. The pressure then changes with the radius.

**Quick check.** Under uniform wear, is the pressure higher at the inner edge or at the outer edge?
- A. At the inner edge
- B. At the outer edge
- C. It is the same at both

Answer: A.
- Reply to A: "Right. p × r is fixed, so the smallest radius has the largest pressure: 2.122 MPa against 1.061 MPa." <!-- src: f03:L10 -->
- Reply to B: "The outer edge rubs fastest. To wear only as deep as the rest, it must press least."
- Reply to C: "Equal pressure is the other assumption, uniform pressure. Here p × r is equal, not p."

**Figure F03-FIG2 — The pressure strip.** Draw: a small graph beside the ring, with radius across from 0 to 60 mm and pressure up from 0 to 3 MPa. A flat line at 1.415 MPa from 30 mm to 60 mm, labelled "uniform pressure". A falling curve from 2.122 MPa at 30 mm through 1.592 MPa at 40 mm, 1.415 MPa at 45 mm and 1.273 MPa at 50 mm to 1.061 MPa at 60 mm, labelled "uniform wear". Draw the two lines differently (solid and dashed). Scale/units: mm and MPa. Do not: no textbook figure, no copied drawing; colour never the only cue. **Text alternative:** "Pressure against radius for the collar. Uniform pressure is a level line at 1.415 MPa. Uniform wear falls from 2.122 MPa at the inner edge to 1.061 MPa at the outer edge; the two cross at 45 mm." <!-- src: f03:L325, L326, L327, L328, L329 -->

### F03-C3 Add up the rings
<!-- block: F03-C3; maps to ConceptData -->
**Gist.** Cut the face into thin rings. Each carries a share of the load and gives a share of the torque.

Think of the face as many thin rings, one inside the next.

A thin ring at radius r has nearly the same pressure all round it. Its area is its length, 2π r, times its width.

The pressure times that area is the load the ring carries. μ times that load is its friction, and the friction times r is its torque.

Add the loads of all the rings and you must get back W. Add their torques and you get the friction torque of the bearing.

Under uniform wear every ring of the same width carries the same load. The outer rings are longer, but they press less.

**Equations.**
- load on a thin ring = p × 2π r × width
- torque of a thin ring = μ × load on the ring × r

**Example.** For rings 1 mm wide: <!-- src: f03:L28, L29, L31, L32 -->

| Radius | New faces: load | New faces: torque | Run-in faces: load | Run-in faces: torque |
|---|---|---|---|---|
| 30 mm | 266.7 N | 0.40 N·m | 400.0 N | 0.60 N·m |
| 40 mm | 355.6 N | 0.71 N·m | 400.0 N | 0.80 N·m |
| 50 mm | 444.4 N | 1.11 N·m | 400.0 N | 1.00 N·m |
| 60 mm | 533.3 N | 1.60 N·m | 400.0 N | 1.20 N·m |

**Misconception (M-a).** "You can put the whole load on the ring halfway across and be done." The rings do not all count equally. How they count depends on the pressure assumption.

**Quick check.** Under uniform wear every 1 mm ring carries the same load. Does every ring give the same torque?
- A. Yes
- B. No

Answer: B.
- Reply to A: "The loads are equal but the arms are not. Torque is friction times radius."
- Reply to B: "Right. Each ring carries 400 N, but it gives 0.60 N·m at 30 mm and 1.20 N·m at 60 mm." <!-- src: f03:L28, L32 -->

**Figure F03-FIG3 — One thin ring.** Draw: the face seen along the shaft, a ring from 30 mm to 60 mm radius, with one thin ring at 40 mm shaded and labelled "radius 40 mm, 1 mm wide". Beside it a small table: load on this ring, torque of this ring, for both assumptions (355.6 N and 0.71 N·m; 400.0 N and 0.80 N·m). Scale/units: mm, N, N·m. Do not: no textbook figure, no copied drawing; shade with a pattern. **Text alternative:** "A thin ring of the face at 40 mm radius. With new faces it carries 355.6 N and gives 0.71 N·m; with run-in faces it carries 400.0 N and gives 0.80 N·m." <!-- src: f03:L29 -->

### F03-C4 The friction radius
<!-- block: F03-C4; maps to ConceptData -->
**Gist.** The whole friction torque is μ × W × the friction radius.

All the rings together give one torque. There is one radius at which the force μ W would give that same torque. It is called the friction radius, R_f.

R_f depends on the assumption, because the assumption decides which rings carry the load.

Under uniform wear every millimetre of radius carries the same load. So R_f is the mean radius, halfway between the two edges.

Under uniform pressure the longer outer rings carry more. So R_f is farther out than the mean radius.

The friction torque resists the turning. The power lost is that torque times the angular speed. It all becomes heat at the face.

**Equations.**
- M = μ W R_f, for one pair of flat faces
- Uniform pressure: R_f = (2/3)(r_o³ − r_i³) / (r_o² − r_i²)
- Uniform wear: R_f = (r_o + r_i) / 2
- P = M ω, with ω = 2π n / 60

**Example.** For the collar R_f is 46.67 mm with new faces and 45.00 mm with run-in faces. The torques are 28.00 N·m and 27.00 N·m. At 240 rev/min the friction turns 704 W or 679 W into heat. <!-- src: f03:L7, L9; ch:L79, L80 -->

**Misconception (M-a).** "The friction torque is always μ × W × the mean radius." That is the uniform-wear result. With new faces it gives too little: 27.00 N·m instead of 28.00 N·m. <!-- src: f03:L7, L9 -->

**Quick check.** Compared with the mean radius, is the friction radius under uniform pressure larger or smaller?
- A. Larger
- B. Smaller
- C. Equal

Answer: A.
- Reply to A: "Right. The outer rings are longer and carry more load: 46.67 mm against 45.00 mm." <!-- src: f03:L7, L9 -->
- Reply to B: "Under uniform pressure the load goes with area, and there is more area far out."
- Reply to C: "It equals the mean radius under uniform wear, not under uniform pressure."

**Figure F03-FIG3 with the friction radii.** The same ring with two circles, at 45.00 mm labelled "uniform wear" and at 46.67 mm labelled "uniform pressure", one solid and one dashed. **Text alternative:** "The ring with its two friction radii: 45.00 mm under uniform wear and 46.67 mm under uniform pressure."

### F03-C5 Several collars, and the size of the face
<!-- block: F03-C5; maps to ConceptData -->
**Gist.** More collars lower the pressure. They do not change the total friction torque.

One collar may have to press too hard. Then a shaft can have several equal collars that share the load.

With two collars each carries half of the load. So each presses half as hard. Each gives half the torque, and the two together give the same torque as one.

This takes the load to be shared equally.

A wider face also lowers the pressure. The torque still follows the load, μ and the friction radius, not the area itself.

**Equations.**
- load on each of n_c collars = W / n_c
- total torque = μ W R_f, the same for any number of collars
- with an allowed pressure p (uniform pressure): n_c = W / (p × area of one collar), rounded up

**Example.** Put the 12 kN on two collars. Each carries 6000 N at 0.707 MPa with new faces, and gives 14.00 N·m. Together they give 28.00 N·m, as one collar did. <!-- src: f03:L330, L71 -->

**Misconception (M-c).** "More collars give more friction torque." They share one load; they do not add loads.

**Misconception (M-d).** "A larger bearing area means more friction." Area changes the pressure. Making a face wider can move the friction radius, but that is a change of radius, not of area as such.

**Quick check.** You double the number of collars that share the same load. What happens to the total friction torque?
- A. It doubles
- B. It halves
- C. It stays the same

Answer: C.
- Reply to A: "Each collar now carries only half of the load, so each gives only half the torque."
- Reply to B: "Each collar gives half, but there are twice as many of them."
- Reply to C: "Right. The pressure halves; the total torque does not change."

**Figure F03-FIG4 — Collars sharing the load.** Draw: a section through a shaft with two equal collars, each resting on its own fixed ring. The load arrow "12 kN" on the shaft; a small arrow at each collar labelled "6 kN". Scale/units: kN. Do not: no textbook figure, no copied drawing. **Text alternative:** "A shaft with two equal collars. The 12 kN load is shared, 6 kN on each." <!-- src: f03:L330 -->

### F03-C6 A solid face, and a cone
<!-- block: F03-C6; maps to ConceptData -->
**Gist.** With no hole, uniform wear gives no limit to the pressure at the centre. A cone multiplies the torque by 1 / sin β.

**A solid face** has r_i = 0. Under uniform wear p × r is still fixed, so the pressure grows without limit as r goes to 0.

The centre hardly moves, so it can only wear as much as the rest if it presses very hard. No real material does this. It shows where the assumption stops being real.

The load and the torque stay finite, because the very small area near the centre carries very little load.

**A conical face** is a ring that is tilted. Its half-angle β is the angle between the face and the axis. At β = 90° the face is flat.

The pressure acts at right angles to the face, so only part of it, the sine of β, holds the load. The faces must press with a total force N = W / sin β, more than W.

Friction grows with that force, so every torque is divided by sin β. The radii are still measured at right angles to the axis.

**Equations.**
- Solid face: R_f = 2 r_o / 3 (uniform pressure), R_f = r_o / 2 (uniform wear)
- Cone: N = W / sin β, and M = μ W R_f / sin β

**Example.** With no hole the collar's torques are 24.00 N·m and 18.00 N·m. Make the ring from 30 mm to 60 mm a cone with β = 60°: N = 13 856 N, and 28.00 N·m becomes 32.33 N·m. <!-- src: f03:L13, L15, L49, L50; ch:L83, L84 -->

**Misconception (M-b).** "Even with no hole the pressure is the same everywhere." Under uniform wear it is far higher near the centre than at the edge.

**Quick check.** Tilt the ring into a cone, with the same load and radii. What happens to the friction torque?
- A. It goes up
- B. It goes down
- C. It stays the same

Answer: A.
- Reply to A: "Right. The faces press with W / sin β, which is more than W."
- Reply to B: "A tilted face holds only part of its push along the axis, so it must push harder, not less."
- Reply to C: "The radii are the same, but the force pressing the faces together is larger."

**Figure F03-FIG5 — A solid face.** Draw: the pressure strip from 0 to 60 mm radius, pressure up to 3 MPa. A level line at 1.061 MPa for uniform pressure. A curve for uniform wear that passes 0.531 MPa at 60 mm, rises towards the centre and leaves the top of the graph, labelled "no limit" with an arrow. Do not draw a peak at the centre. Scale/units: mm and MPa. Do not: no textbook figure, no copied drawing. **Text alternative:** "Pressure on a face with no hole. Uniform pressure is level at 1.061 MPa. Uniform wear is 0.531 MPa at the edge and rises without limit towards the centre." <!-- src: f03:L14, L16 -->

**Figure F03-FIG6 — A conical face in section.** Draw: a section through the axis of a truncated cone pivot in its matching seat, radii 30 mm and 60 mm from the axis, half-angle β = 60° marked between the face and the axis. An arrow for W = 12 kN down the shaft. Arrows for the normal force at right angles to the face, dashed, on both sides of the section, labelled "normal force, 13 856 N in all". One force scale bar "10 kN". Scale/units: N and mm. Do not: no textbook figure, no copied drawing. **Text alternative:** "A conical pivot with half-angle 60°. The load is 12 kN, and the faces press with 13 856 N in all, at right angles to the cone." <!-- src: f03:L49 -->

### F03-C7 Why two answers, and when they agree
<!-- block: F03-C7; maps to ConceptData -->
**Gist.** Uniform pressure never gives less torque than uniform wear. The two nearly agree for a narrow ring.

Uniform pressure puts more of the load far from the axis, where the arm is longest. So it gives more torque.

How much more depends only on the two radii, through k = r_i / r_o. It does not depend on the load, on μ, on the speed or on the cone angle.

In a narrow ring every part of the face is at almost the same radius. Where the load sits then hardly matters.

A face with no hole has the widest spread of radii, so the two answers are farthest apart there.

Always say which assumption you used.

**Equations.**
- torque ratio, uniform pressure to uniform wear = 4 (1 + k + k²) / (3 (1 + k)²), with k = r_i / r_o
- the ratio is 4/3 for a solid face and falls towards 1 as the ring narrows

**Example.** Uniform pressure gives 3.7 % more for the collar, 33.3 % more with no hole, and only 0.06 % more for a narrow ring from 55 mm to 60 mm. <!-- src: f03:L11, L17, L23; ch:L81, L85, L89 -->

**Misconception (M-a).** "The mean radius is right for every bearing." It is the uniform-wear radius. For a solid face with new faces the difference is a third.

**Quick check.** Which bearing gives the larger difference between the two answers?
- A. A wide ring
- B. A narrow ring

Answer: A.
- Reply to A: "Right. A wide ring has its face at many different radii, so where the load sits matters."
- Reply to B: "In a narrow ring the radii are nearly equal, so the two answers nearly meet."

**Figure F03-FIG2, three rings.** Three pressure strips side by side, each 0 to 60 mm radius: a solid face (level 1.061 MPa; uniform wear 0.531 MPa at the edge, "no limit" at the centre), the collar 30 to 60 mm (level 1.415 MPa; 2.122 to 1.061 MPa) and a narrow ring 55 to 60 mm (level 6.643 MPa; 6.945 to 6.366 MPa). Under each, its difference: 33.3 %, 3.7 %, 0.06 %. Use one pressure scale from 0 to 8 MPa for all three. **Text alternative:** "Three rings. The wider the spread of radii, the larger the gap between the two answers: 33.3 % with no hole, 3.7 % for the collar, 0.06 % for the narrow ring." <!-- src: f03:L8, L10, L14, L16, L17, L20, L22, L23 -->

## 3. Experiment

<!-- block: F03-experiment.entry -->
The lab opens on the collar seen along the shaft: a ring with its hole, the turning arrow on the shaft, no numbers, nothing moving. One instruction sentence is shown. Controls: at most five of the activity's choice or handle, Reset this, More, Next. There is no Play, because nothing changes with time. The activity is chosen with one selector: See the pressure, Where does the torque come from?, Change the hole. The pressure strip keeps one scale during an activity: 0 to 3 MPa in the first two, 0 to 8 MPa in the third. Friction is drawn as dotted arrows round the face with the word "sliding"; their length follows the torque per millimetre, on a separate torque strip with its own labelled scale. The load, and on a cone the normal force, is drawn to one force scale, shown as a bar marked "10 kN".

State sentences (filled from the model after each action):
- Both torques, ring with a hole: "Uniform pressure: {M_up} N·m. Uniform wear: {M_uw} N·m. Uniform pressure gives {percent} % more."
- Uniform pressure chosen: "New faces press evenly: {p} MPa everywhere. The friction acts at {R_f} mm."
- Uniform wear chosen, ring with a hole: "Run-in faces press hardest at the inner edge: {p_i} MPa there, {p_o} MPa at the outer edge. The friction acts at {R_f} mm."
- Uniform wear chosen, no hole: "With no hole, run-in faces would press without limit at the very centre. The load and the torque are still finite: {M_uw} N·m."
- Narrow ring (the hole at least nine tenths of the outer radius): "The ring is narrow: the two answers differ by only {percent} %."
- Cone (half-angle below 90°): "The cone presses its faces with {N} N, more than the {W} N load. Uniform pressure: {M_up} N·m. Uniform wear: {M_uw} N·m."
- Shaft at rest: "The shaft is not turning, so no power is lost. These torques are what it takes to start it turning."
- Smooth faces: "With no friction there is no friction torque under either assumption."
- Several collars: "{n_c} collars share the load: {p} MPa on each. The total friction torque is the same as with one collar."

The last three are not reached with the lab's controls. They are for saved or imported cases.

Messages for an imported case that cannot be used:
- "The ring has no width. Make the inner radius smaller than the outer radius."
- "The inner radius is larger than the outer radius. Swap them or choose new sizes."
- "The load must be more than zero."
- "A coefficient of friction cannot be negative."
- "Choose a {quantity} from {low} to {high} {unit}."
- "Enter a number for {quantity}." or "This file has a value the lab cannot use: {field}."

### F03-A001 See the pressure
<!-- block: F03-A001; maps to the activity of SSOT 3.3 -->
**Goal.** LO1.

**Starting state.** The collar (12 kN, radii 30 and 60 mm, μ = 0.05, 240 rev/min). No assumption chosen yet.

**Instruction (exact).** "Switch between new faces and run-in faces."

**Optional guess, before you start.** "Where do run-in faces press harder?" Options: Higher inside / Higher outside / The same. (Not marked.)

**What to do.**
1. Choose Uniform pressure (new faces). Look at the pressure strip.
2. Choose Uniform wear (run-in faces). Look again.
3. Compare the pressure at the inner edge and at the outer edge.

**What to observe.**
- Uniform pressure: "New faces press evenly: 1.415 MPa everywhere." The strip is a level line.
- Uniform wear: "Run-in faces press hardest at the inner edge, twice as hard there as at the outer edge: 2.122 MPa against 1.061 MPa." The strip is a falling curve.
<!-- src: f03:L8, L10, L26; ch:L79, L80 -->

**Observation sentences (exact)** are the two quoted above, each shown after its choice.

**More.**
- The strip with its values: 2.122 MPa at 30 mm, 1.592 MPa at 40 mm, 1.415 MPa at 45 mm, 1.273 MPa at 50 mm, 1.061 MPa at 60 mm. <!-- src: f03:L325, L326, L327, L328, L329 -->
- Under uniform wear, p × r is the same everywhere: 63 662 N/m. <!-- src: f03:L10 -->
- "Twice as hard" holds for this ring because 60 is twice 30. In general the inner pressure is r_o / r_i times the outer one. <!-- src: f03:L26 -->
- "Close the hole": with no hole, uniform pressure gives 1.061 MPa everywhere. Uniform wear gives 0.531 MPa at the edge, and the curve leaves the graph, labelled "no limit". <!-- src: f03:L14, L16; ch:L83, L84 -->

**Completion.** Explored once you have looked at both choices. No score.

**Transfer.** P101 and P102.

### F03-A002 Where does the torque come from?
<!-- block: F03-A002; maps to the activity of SSOT 3.3 -->
**Goal.** LO2.

**Starting state.** The collar, uniform pressure chosen, the thin ring at the inner edge.

**Instruction (exact).** "Slide the thin ring from the inner edge to the outer edge."

**Optional guess.** "Which thin ring gives more torque?" Options: Higher inside / Higher outside / The same. (Not marked.)

**What to do.**
1. Drag the thin ring outwards, or use the arrow keys; each press moves it 1 mm.
2. Watch the load it carries and the torque it gives, per millimetre of width.
3. Choose Uniform wear and slide the ring again.
4. Note which of the two numbers stays the same under uniform wear.

**What to observe.**
- Uniform pressure: the ring's load grows from 266.7 N to 533.3 N per millimetre, and its torque from 0.40 to 1.60 N·m.
- Uniform wear: every millimetre carries 400.0 N, and its torque grows from 0.60 to 1.20 N·m.
<!-- src: f03:L28, L32 -->

**Observation sentence (exact),** after the ring has been in both halves of the face: "A ring near the outside gives more torque: it has a longer arm, and under uniform pressure more area. All the rings together act at the friction radius."

**More.**
- The table of the thin ring: <!-- src: f03:L28, L29, L30, L31, L32 -->

| Radius | New faces: load | New faces: torque | Run-in faces: load | Run-in faces: torque |
|---|---|---|---|---|
| 30 mm | 266.7 N | 0.40 N·m | 400.0 N | 0.60 N·m |
| 40 mm | 355.6 N | 0.71 N·m | 400.0 N | 0.80 N·m |
| 46.67 mm | 414.8 N | 0.97 N·m | 400.0 N | 0.93 N·m |
| 50 mm | 444.4 N | 1.11 N·m | 400.0 N | 1.00 N·m |
| 60 mm | 533.3 N | 1.60 N·m | 400.0 N | 1.20 N·m |

- Friction radii: 46.67 mm (uniform pressure) and 45.00 mm (uniform wear).
- Friction torques: 28.00 N·m and 27.00 N·m. Power lost: 704 W and 679 W.
<!-- src: f03:L7, L9 -->

**Completion.** Explored once the ring has been in the inner half and in the outer half. No score.

**Transfer.** P001, P003, P103 and P104.

### F03-A003 Change the hole
<!-- block: F03-A003; maps to the activity of SSOT 3.3 -->
**Goal.** LO3.

**Starting state.** The collar with its 30 mm hole. Both torques shown with their names.

**Instruction (exact).** "Make the hole larger, then close it."

**Optional guess.** "As the hole gets larger, will the two torques be closer or further apart?" Options: Closer / Further apart. (Not marked.)

**What to do.**
1. Raise the inner radius in steps of 5 mm, up to 55 mm. Watch the two torques and the percentage.
2. Lower it in steps to 0, so that there is no hole.
3. Look at the pressure strip when the hole is closed.

**What to observe.**
- At 55 mm: 34.52 N·m and 34.50 N·m. "The ring is narrow: the two answers differ by only 0.06 %."
- At 0 mm: 24.00 N·m and 18.00 N·m, 33.3 % apart. Under uniform wear the curve leaves the graph.
<!-- src: f03:L34, L45 -->

**Observation sentence (exact),** after both the largest and the smallest hole: "As the ring narrows, the two answers meet. With no hole they are a third apart."

**More.**
- The sweep, with the outer radius 60 mm: <!-- src: f03:L34, L35, L36, L37, L38, L39, L40, L41, L42, L43, L44, L45 -->

| Inner radius | Uniform pressure | Uniform wear | More by |
|---|---|---|---|
| 0 mm | 24.00 N·m | 18.00 N·m | 33.3 % |
| 5 mm | 24.15 N·m | 19.50 N·m | 23.9 % |
| 10 mm | 24.57 N·m | 21.00 N·m | 17.0 % |
| 15 mm | 25.20 N·m | 22.50 N·m | 12.0 % |
| 20 mm | 26.00 N·m | 24.00 N·m | 8.3 % |
| 25 mm | 26.94 N·m | 25.50 N·m | 5.7 % |
| 30 mm | 28.00 N·m | 27.00 N·m | 3.7 % |
| 35 mm | 29.16 N·m | 28.50 N·m | 2.3 % |
| 40 mm | 30.40 N·m | 30.00 N·m | 1.3 % |
| 45 mm | 31.71 N·m | 31.50 N·m | 0.68 % |
| 50 mm | 33.09 N·m | 33.00 N·m | 0.28 % |
| 55 mm | 34.52 N·m | 34.50 N·m | 0.06 % |

- The centre of a face with no hole: under uniform wear the pressure there has no limit. No highest value is drawn.
- "Make it a cone": the 30 to 60 mm ring as a cone. With half-angle 60°: 32.33 N·m (uniform pressure) and 31.18 N·m (uniform wear), faces pressed with 13 856 N. With 30°: 56.00 N·m and 54.00 N·m, pressed with 24 000 N. The difference stays 3.7 %. <!-- src: f03:L49, L50, L52, L54, L56, L57, L59 -->

**Completion.** Explored once you have set the hole to 0 and to 55 mm. No score.

**Transfer.** P105 and P106.

## 4. Solved problems

<!-- block: F03-solve.methods -->
Five methods are taught here. **M1 Pressure on the face** under each assumption (P001, P002 worked; P004, P005 practice). **M2 Friction radius, torque and power** of a flat face under a named assumption (P001, P002 worked; P004, P005, P007 practice). **M3 Several collars:** sharing the load and finding how many are needed (P001 worked; P004 practice). **M4 Conical pivot:** normal force and torque (P003 worked; P006 practice). **M5 Comparing the two assumptions** (P001, P002 worked; P005, P007 practice). Each result carries the name of its assumption.

### F03-P001 (worked) The thrust collar
<!-- block: F03-P001; kind worked; method M1, M2, M3, M5 -->
**Problem.** A thrust collar carries 12 kN on a ring from 30 mm to 60 mm radius; μ = 0.05; the shaft turns at 240 rev/min. (a) Find the pressure under each assumption. (b) Find the friction radius, the friction torque and the power lost under each. (c) If the pressure may not exceed 1.0 MPa under uniform pressure, how many such collars are needed? (d) Which answer would you use for a new bearing, and how far apart are the two?

**Given.**
- W = 12 000 N
- r_i = 30 mm, r_o = 60 mm
- μ = 0.05, n = 240 rev/min

**Find.** The pressures; R_f, M and P under each assumption; the number of collars and their pressure; the leading assumption for a new bearing and the difference.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `pup` | Pressure, uniform pressure | MPa | 1.415 | 3 | 0.0005 MPa + 0.5 % |
| `pin` | Uniform wear, inner edge | MPa | 2.122 | 3 | 0.0005 MPa + 0.5 % |
| `pout` | Uniform wear, outer edge | MPa | 1.061 | 3 | 0.0005 MPa + 0.5 % |
| `rfup` | Friction radius, uniform pressure | mm | 46.67 | 2 | 0.05 mm + 0.2 % |
| `rfuw` | Friction radius, uniform wear | mm | 45.00 | 2 | 0.05 mm + 0.2 % |
| `mup` | Torque, uniform pressure | N·m | 28.00 | 2 | 0.005 N·m + 1 % |
| `muw` | Torque, uniform wear | N·m | 27.00 | 2 | 0.005 N·m + 1 % |
| `powup` | Power lost, uniform pressure | W | 704 | 0 | 0.5 W + 1 % |
| `powuw` | Power lost, uniform wear | W | 679 | 0 | 0.5 W + 1 % |
| `nc` | Collars needed | - | 2 | 0 | exact |
| `pc` | Pressure on each collar | MPa | 0.707 | 3 | 0.0005 MPa + 0.5 % |
| `lead` | For a new bearing use | choice | Uniform pressure | - | exact |
| `pct` | Uniform pressure gives more by | % | 3.7 | 1 | 0.05 point + 0.5 % |

Options of `lead`: Uniform pressure / Uniform wear.

**Solution.**
1. **Area of the face.** π (60² − 30²) = 8482 mm². (exact)
2. **Pressure.** Uniform pressure: p = 12 000 / 8482 = **1.415 MPa** (N per mm² is MPa). Uniform wear: p × r = 12 000 / (2π × 0.030) = 63 662 N/m. So p is **2.122 MPa** at 30 mm and **1.061 MPa** at 60 mm.
3. **Friction radius.** Uniform pressure: R_f = (2/3)(60³ − 30³)/(60² − 30²) = (2/3) × 189 000 / 2700 = **46.67 mm**. Uniform wear: R_f = (60 + 30)/2 = **45.00 mm**.
4. **Torque.** M = μ W R_f. Uniform pressure: 0.05 × 12 000 × 0.04667 = **28.00 N·m**. Uniform wear: **27.00 N·m**. Both resist the turning.
5. **Power.** ω = 2π × 240/60 = 25.13 rad/s. P = M ω: **704 W** (uniform pressure) and **679 W** (uniform wear).
6. **Collars.** One collar may carry 1.0 MPa × 8482 mm² = 8482 N. 12 000 / 8482 = 1.41, so **2 collars**, each at **0.707 MPa**. The torque stays 28.00 N·m, because the collars share the load.
7. **Choice.** A new bearing has new faces: **uniform pressure**, the larger torque. It is **3.7 %** more than the uniform-wear torque.

**Meaning.** The same collar has two honest answers, 28.00 and 27.00 N·m. Each is exact for its own assumption, and neither is a measurement. The limit in (c) was set for new faces; after running in, the inner edge would press harder than the even value. <!-- src: f03:L6 to L11, L71, L334; ch:L78 to L81 -->

### F03-P002 (worked) A solid pivot under a shaft
<!-- block: F03-P002; kind worked; method M1, M2, M5 -->
**Problem.** A vertical shaft 100 mm across ends in a solid flat pivot. It carries 20 kN; μ = 0.06; the speed is 150 rev/min. Find, under each assumption, the friction radius, the friction torque and the power lost. What happens to the pressure at the centre under uniform wear?

**Given.**
- W = 20 000 N
- r_i = 0, r_o = 50 mm (half of 100 mm)
- μ = 0.06, n = 150 rev/min

**Find.** The pressures; R_f, M and P under each assumption; the centre pressure.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `pup` | Pressure, uniform pressure | MPa | 2.546 | 3 | 0.0005 MPa + 0.5 % |
| `rfup` | Friction radius, uniform pressure | mm | 33.33 | 2 | 0.05 mm + 0.2 % |
| `mup` | Torque, uniform pressure | N·m | 40.00 | 2 | 0.005 N·m + 1 % |
| `powup` | Power lost, uniform pressure | W | 628 | 0 | 0.5 W + 1 % |
| `rfuw` | Friction radius, uniform wear | mm | 25.00 | 2 | 0.05 mm + 0.2 % |
| `muw` | Torque, uniform wear | N·m | 30.00 | 2 | 0.005 N·m + 1 % |
| `powuw` | Power lost, uniform wear | W | 471 | 0 | 0.5 W + 1 % |
| `pout` | Uniform wear, outer edge | MPa | 1.273 | 3 | 0.0005 MPa + 0.5 % |
| `centre` | Uniform wear, at the centre | choice | No limit | - | exact |

Options of `centre`: No limit / Zero / The same as at the edge.

**Solution.**
1. The face is a full circle of radius 50 mm: area π × 50² = 7854 mm². (A diameter of 100 mm is a radius of 50 mm.)
2. **Uniform pressure.** p = 20 000 / 7854 = **2.546 MPa**. R_f = 2 r_o / 3 = **33.33 mm**. M = 0.06 × 20 000 × 0.03333 = **40.00 N·m**.
3. **Uniform wear.** R_f = r_o / 2 = **25.00 mm**. M = **30.00 N·m**.
4. p × r = 20 000 / (2π × 0.050) = 63 662 N/m. At the edge p = **1.273 MPa**. At the centre p has **no limit**.
5. **Power.** ω = 2π × 150/60 = 15.71 rad/s. **628 W** (uniform pressure) and **471 W** (uniform wear).

**Meaning.** The pressure has no limit at the centre, yet the load and the torque are finite, because almost no area is there. Uniform pressure gives 33.3 % more: the largest difference any face can show. <!-- src: f03:L73 to L78, L338; ch:L91 to L94 -->

**Figure.** F03-FIG5 drawn for this pivot: a level line at 2.546 MPa; uniform wear 1.273 MPa at 50 mm, leaving the graph towards the centre, labelled "no limit". **Text alternative:** "A solid pivot of 50 mm radius. Uniform pressure is 2.546 MPa everywhere. Uniform wear is 1.273 MPa at the edge and has no limit at the centre."

### F03-P003 (worked) A truncated conical pivot
<!-- block: F03-P003; kind worked; method M4 -->
**Problem.** A truncated conical pivot carries 15 kN. Its face runs from 25 mm to 50 mm radius at a half-angle of 60° to the axis; μ = 0.08; 200 rev/min. Find the normal force on the face, and the friction torque and power lost under each assumption. Compare with a flat collar of the same radii.

**Given.**
- W = 15 000 N
- r_i = 25 mm, r_o = 50 mm, β = 60°
- μ = 0.08, n = 200 rev/min

**Find.** N; M and P under each assumption; the torques of the flat collar.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `N` | Normal force on the face | N | 17321 | 0 | 0.5 N + 0.5 % |
| `rfup` | Friction radius, uniform pressure | mm | 38.89 | 2 | 0.05 mm + 0.2 % |
| `rfuw` | Friction radius, uniform wear | mm | 37.50 | 2 | 0.05 mm + 0.2 % |
| `mup` | Torque, uniform pressure | N·m | 53.89 | 2 | 0.005 N·m + 1 % |
| `muw` | Torque, uniform wear | N·m | 51.96 | 2 | 0.005 N·m + 1 % |
| `powup` | Power lost, uniform pressure | kW | 1.13 | 2 | 0.5 W + 1 % |
| `powuw` | Power lost, uniform wear | kW | 1.09 | 2 | 0.5 W + 1 % |
| `flatup` | Flat collar, uniform pressure | N·m | 46.67 | 2 | 0.005 N·m + 1 % |
| `flatuw` | Flat collar, uniform wear | N·m | 45.00 | 2 | 0.005 N·m + 1 % |

**Solution.**
1. **Normal force.** N = W / sin 60° = 15 000 / 0.8660 = **17 321 N**, more than the load.
2. **Friction radii,** as for a flat ring: uniform pressure (2/3)(50³ − 25³)/(50² − 25²) = **38.89 mm**; uniform wear (50 + 25)/2 = **37.50 mm**.
3. **Torque.** M = μ W R_f / sin β. Uniform pressure: 0.08 × 15 000 × 0.03889 / 0.8660 = **53.89 N·m**. Uniform wear: **51.96 N·m**.
4. **Power.** ω = 20.94 rad/s: **1.13 kW** and **1.09 kW**.
5. **Flat collar** of the same radii: **46.67 N·m** and **45.00 N·m**. The cone gives 1 / sin 60° = 1.155 times as much under either assumption. The difference between the assumptions, 3.7 %, does not change.

**Meaning.** The wedge shape raises the force between the faces, and friction rises with it. <!-- src: f03:L80 to L92, L340 -->

**Figure.** F03-FIG6 for this pivot: radii 25 mm and 50 mm, β = 60°, W = 15 kN, "normal force 17 321 N in all". **Text alternative:** "A truncated cone pivot with half-angle 60°, radii 25 mm and 50 mm. The load is 15 kN and the faces press with 17 321 N."

### F03-P004 (practice) A multi-collar thrust bearing
<!-- block: F03-P004; kind practice; method M1, M2, M3 -->
**Problem.** A thrust bearing carries 30 kN on collars of 40 mm inner and 70 mm outer radius; μ = 0.04; 120 rev/min. The pressure may not exceed 0.4 MPa under uniform pressure. How many collars are needed, and what is the pressure on each? Find the friction torque and power lost under each assumption, and the uniform-wear pressures at the edges.

**Given.**
- W = 30 000 N
- r_i = 40 mm, r_o = 70 mm, μ = 0.04, n = 120 rev/min
- allowed pressure 0.4 MPa (uniform pressure)

**Find.** The number of collars; the pressure on each; M and P under each assumption; the uniform-wear edge pressures.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `nc` | Collars needed | - | 8 | 0 | exact |
| `pc` | Pressure on each, uniform pressure | MPa | 0.362 | 3 | 0.0005 MPa + 0.5 % |
| `mup` | Total torque, uniform pressure | N·m | 67.64 | 2 | 0.005 N·m + 1 % |
| `powup` | Power lost, uniform pressure | W | 850 | 0 | 0.5 W + 1 % |
| `muw` | Total torque, uniform wear | N·m | 66.00 | 2 | 0.005 N·m + 1 % |
| `powuw` | Power lost, uniform wear | W | 829 | 0 | 0.5 W + 1 % |
| `pin` | Uniform wear, inner edge of each | MPa | 0.497 | 3 | 0.0005 MPa + 0.5 % |
| `pout` | Uniform wear, outer edge of each | MPa | 0.284 | 3 | 0.0005 MPa + 0.5 % |

**Hint 1.** One collar may carry the allowed pressure times its area. Round the number of collars up.

**Hint 2.** The collars share the load: the total torque is μ W R_f whatever the number of collars.

**Feedback.**
- `nc`: If 7: "7 collars would press at 0.413 MPa, above 0.4 MPa. Round up." Otherwise: "Divide the load by what one collar may carry, 0.4 MPa × its area, and round up."
- `pc`: If 2.894 MPa: "That is one collar carrying the whole load. Share it among the 8." If 0.413 MPa: "That is with 7 collars." Otherwise: "p = (W / number of collars) / area of one collar."
- `mup`: If 541.1 N·m: "The collars share the load. Do not multiply the torque by their number." If 8.45 N·m: "That is one collar. All 8 turn together: the total uses the whole load." If 66.00 N·m: "That is uniform wear." Otherwise: "M = μ W R_f, with R_f for uniform pressure."
- `powup`: If 8116 W: "Change rev/min to rad/s first." If 829 W: "That is uniform wear." Otherwise: "P = M ω, ω = 2π n / 60."
- `muw`: If 528.0 N·m: "The collars share the load. Do not multiply by their number." If 8.25 N·m: "That is one collar. Use the whole load for the total." If 67.64 N·m: "That is uniform pressure." Otherwise: "M = μ W (r_o + r_i)/2."
- `powuw`: If 7920 W: "Change rev/min to rad/s first." Otherwise: "P = M ω, ω = 2π n / 60."
- `pin`: If 3.979 MPa: "That is one collar carrying the whole load." If 0.284 MPa: "The inner edge presses harder, not less." Otherwise: "p × r = (W / 8) / (2π (r_o − r_i)); divide by the inner radius."
- `pout`: If 2.274 MPa: "That is one collar carrying the whole load." If 0.497 MPa: "The outer edge presses least." Otherwise: "p × r = (W / 8) / (2π (r_o − r_i)); divide by the outer radius."

**Full solution.**
1. Area of one collar: π (70² − 40²) = 10 367 mm². One collar may carry 0.4 × 10 367 = 4147 N.
2. 30 000 / 4147 = 7.23, so **8 collars**, each carrying 3750 N at **0.362 MPa**.
3. Uniform pressure: R_f = 56.36 mm; M = 0.04 × 30 000 × 0.05636 = **67.64 N·m**. ω = 12.57 rad/s; P = **850 W**.
4. Uniform wear: R_f = 55.00 mm; M = **66.00 N·m**; P = **829 W**.
5. Uniform wear on one of the 8 collars: **0.497 MPa** at the inner edge and **0.284 MPa** at the outer edge.

**After a right answer.** The number of collars changes the pressures and no torque. Notice that after running in, the inner edge presses harder than the even value the collars were counted with. <!-- src: f03:L95 to L106, L343, L344; ch:L95 to L99 -->

### F03-P005 (practice) A collar bearing
<!-- block: F03-P005; kind practice; method M1, M2, M5 -->
**Problem.** A collar carries 9 kN on a ring from 45 mm to 75 mm radius; μ = 0.05; 300 rev/min. Find, under each assumption, the pressure, the friction radius, the friction torque and the power lost. How much more does uniform pressure give?

**Given.**
- W = 9000 N
- r_i = 45 mm, r_o = 75 mm, μ = 0.05, n = 300 rev/min

**Find.** Pressures, R_f, M, P under each assumption; the percentage difference.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `pup` | Pressure, uniform pressure | MPa | 0.796 | 3 | 0.0005 MPa + 0.5 % |
| `pin` | Uniform wear, inner edge | MPa | 1.061 | 3 | 0.0005 MPa + 0.5 % |
| `pout` | Uniform wear, outer edge | MPa | 0.637 | 3 | 0.0005 MPa + 0.5 % |
| `rfup` | Friction radius, uniform pressure | mm | 61.25 | 2 | 0.05 mm + 0.2 % |
| `rfuw` | Friction radius, uniform wear | mm | 60.00 | 2 | 0.05 mm + 0.2 % |
| `mup` | Torque, uniform pressure | N·m | 27.56 | 2 | 0.005 N·m + 1 % |
| `muw` | Torque, uniform wear | N·m | 27.00 | 2 | 0.005 N·m + 1 % |
| `powup` | Power lost, uniform pressure | W | 866 | 0 | 0.5 W + 1 % |
| `powuw` | Power lost, uniform wear | W | 848 | 0 | 0.5 W + 1 % |
| `pct` | Uniform pressure gives more by | % | 2.1 | 1 | 0.05 point + 0.5 % |

**Hint 1.** Uniform pressure: p = W / area. Uniform wear: p × r = W / (2π (r_o − r_i)).

**Hint 2.** M = μ W R_f and P = M ω, with ω in rad/s.

**Feedback.**
- `pup`: If 0.509 MPa: "Take away the area of the hole." If 0.199 MPa: "The sizes given are radii, not diameters." Otherwise: "p = W / (π (r_o² − r_i²))."
- `pin`: If 0.637 MPa: "That is the outer edge. Under uniform wear the inner edge presses hardest." If 0.796 MPa: "That is uniform pressure." Otherwise: "p × r = W / (2π (r_o − r_i)); divide by the inner radius."
- `pout`: If 1.061 MPa: "That is the inner edge." If 0.796 MPa: "That is uniform pressure." Otherwise: "Divide p × r by the outer radius."
- `rfup`: If 60.00 mm: "That is the mean radius, the uniform-wear value." Otherwise: "R_f = (2/3)(r_o³ − r_i³)/(r_o² − r_i²)."
- `rfuw`: If 61.25 mm: "That is uniform pressure." Otherwise: "R_f = (r_o + r_i)/2."
- `mup`: If 27.00 N·m: "That is uniform wear." If 33.75 N·m: "That puts all the friction at the outer edge. Use the friction radius." Otherwise: "M = μ W R_f."
- `muw`: If 27.56 N·m: "That is uniform pressure." If 33.75 N·m: "That puts all the friction at the outer edge." Otherwise: "M = μ W (r_o + r_i)/2."
- `powup`: If 8269 W: "Change rev/min to rad/s first." If 848 W: "That is uniform wear." Otherwise: "P = M ω, ω = 2π n / 60."
- `powuw`: If 8100 W: "Change rev/min to rad/s first." If 866 W: "That is uniform pressure." Otherwise: "P = M ω, ω = 2π n / 60."
- `pct`: If 2.0 %: "Compare with the uniform-wear torque: divide the difference by the smaller torque." Otherwise: "100 × (uniform pressure torque − uniform wear torque) / uniform wear torque."

**Full solution.**
1. Area: π (75² − 45²) = 11 310 mm². Uniform pressure p = 9000 / 11 310 = **0.796 MPa**.
2. Uniform wear: p × r = 9000 / (2π × 0.030) = 47 746 N/m, so **1.061 MPa** at 45 mm and **0.637 MPa** at 75 mm.
3. R_f: **61.25 mm** (uniform pressure) and **60.00 mm** (uniform wear).
4. M: **27.56 N·m** and **27.00 N·m**.
5. ω = 31.42 rad/s: **866 W** and **848 W**.
6. Uniform pressure gives **2.1 %** more.

**After a right answer.** This ring is narrower, for its size, than the preset collar, so the two answers are closer. <!-- src: f03:L108 to L113, L346, L347; ch:L100 to L103 -->

### F03-P006 (practice) A solid conical pivot
<!-- block: F03-P006; kind practice; method M4 -->
**Problem.** A solid conical pivot of 40 mm outer radius and half-angle 45° carries 8 kN; μ = 0.10; 120 rev/min. Find the normal force, the friction torque and the power lost under each assumption.

**Given.**
- W = 8000 N
- r_i = 0, r_o = 40 mm, β = 45°
- μ = 0.10, n = 120 rev/min

**Find.** N; M and P under each assumption.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `N` | Normal force on the face | N | 11314 | 0 | 0.5 N + 0.5 % |
| `mup` | Torque, uniform pressure | N·m | 30.17 | 2 | 0.005 N·m + 1 % |
| `powup` | Power lost, uniform pressure | W | 379 | 0 | 0.5 W + 1 % |
| `muw` | Torque, uniform wear | N·m | 22.63 | 2 | 0.005 N·m + 1 % |
| `powuw` | Power lost, uniform wear | W | 284 | 0 | 0.5 W + 1 % |

**Hint 1.** The cone presses its faces with W / sin β.

**Hint 2.** Find the friction radius as for a flat face, then divide the torque by sin β.

**Feedback.**
- `N`: If 8000 N: "That is the load. The tilted faces press with more than the load." If 5657 N: "Divide by sin β, do not multiply." Otherwise: "N = W / sin β."
- `mup`: If 21.33 N·m: "That is a flat pivot. Divide by sin 45°." If 15.08 N·m: "Divide by sin β, do not multiply." If 22.63 N·m: "That is uniform wear." Otherwise: "M = μ W R_f / sin β, with R_f = 2 r_o / 3."
- `powup`: If 268 W: "That uses the flat pivot's torque." Otherwise: "P = M ω, ω = 2π n / 60."
- `muw`: If 16.00 N·m: "That is a flat pivot. Divide by sin 45°." If 11.31 N·m: "Divide by sin β, do not multiply." If 30.17 N·m: "That is uniform pressure." Otherwise: "M = μ W R_f / sin β, with R_f = r_o / 2."
- `powuw`: If 201 W: "That uses the flat pivot's torque." Otherwise: "P = M ω, ω = 2π n / 60."

**Full solution.**
1. N = 8000 / sin 45° = 8000 / 0.7071 = **11 314 N**.
2. Uniform pressure: R_f = 2 × 40 / 3 = 26.67 mm; M = 0.10 × 8000 × 0.02667 / 0.7071 = **30.17 N·m**.
3. Uniform wear: R_f = 40 / 2 = 20.00 mm; M = **22.63 N·m**.
4. ω = 12.57 rad/s: **379 W** and **284 W**.

**After a right answer.** A solid cone under uniform wear has the same pressure without limit at its tip as a solid flat face. <!-- src: f03:L115 to L121, L349, L350 -->

### F03-P007 (practice) The collar of the screw jack
<!-- block: F03-P007; kind practice; method M2, M5 -->
**Problem.** Suppose the collar of the screw jack in Power screws and screw jack rubs on a ring from 15 mm to 25 mm radius under the 8000 N load, with μ = 0.12. Find its friction radius and friction torque under each assumption. That topic gave the friction radius as 20 mm and named no assumption: which assumption gives 20 mm for this ring?

**Given.**
- W = 8000 N
- r_i = 15 mm, r_o = 25 mm, μ = 0.12

**Find.** R_f and M under each assumption; the assumption that matches 20 mm.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `rfuw` | Friction radius, uniform wear | mm | 20.00 | 2 | 0.05 mm + 0.2 % |
| `muw` | Torque, uniform wear | N·m | 19.20 | 2 | 0.005 N·m + 1 % |
| `rfup` | Friction radius, uniform pressure | mm | 20.42 | 2 | 0.05 mm + 0.2 % |
| `mup` | Torque, uniform pressure | N·m | 19.60 | 2 | 0.005 N·m + 1 % |
| `match` | 20 mm matches | choice | Uniform wear | - | exact |
| `pct` | Uniform pressure gives more by | % | 2.1 | 1 | 0.05 point + 0.5 % |

Options of `match`: Uniform wear / Uniform pressure.

**Hint 1.** The friction radius under uniform wear is the mean radius.

**Hint 2.** Under uniform pressure use (2/3)(r_o³ − r_i³)/(r_o² − r_i²).

**Feedback.**
- `rfuw`: If 20.42 mm: "That is uniform pressure." Otherwise: "R_f = (r_o + r_i)/2."
- `muw`: If 19.60 N·m: "That is uniform pressure." Otherwise: "M = μ W R_f."
- `rfup`: If 20.00 mm: "That is the mean radius, the uniform-wear value." Otherwise: "R_f = (2/3)(r_o³ − r_i³)/(r_o² − r_i²)."
- `mup`: If 19.20 N·m: "That is uniform wear." Otherwise: "M = μ W R_f."
- `match`: If Uniform pressure: "Uniform pressure gives 20.42 mm for this ring, not 20 mm."
- `pct`: If 2.0 %: "Divide the difference by the smaller torque, the uniform-wear one." Otherwise: "100 × (difference of the torques) / uniform wear torque."

**Full solution.**
1. μ W = 0.12 × 8000 = 960 N.
2. Uniform wear: R_f = (25 + 15)/2 = **20.00 mm**; M = 960 × 0.020 = **19.20 N·m**.
3. Uniform pressure: R_f = (2/3)(25³ − 15³)/(25² − 15²) = (2/3) × 12 250 / 400 = **20.42 mm**; M = **19.60 N·m**.
4. 20 mm matches **uniform wear**. Uniform pressure gives **2.1 %** more.

**After a right answer.** The jack's 19.20 N·m is the uniform-wear torque of this ring. The jack topic did not need the assumption, because it was given the radius. <!-- src: f03:L124 to L128, L352, L353 -->

## 5. Assessment

<!-- block: F03-assessment.rules -->
Two questions for each objective, one at a time. Check your answer, ask for a hint, and try again as often as you like. A torque is accepted within 0.005 N·m plus 1 % of the answer, a power within 0.5 W plus 1 %, a pressure within 0.0005 MPa plus 0.5 %, a force within 0.5 N plus 0.5 %, a length within 0.05 mm plus 0.2 %, and a percentage difference within 0.05 of a point (0.005 below 1 %) plus 0.5 % of it. A number of collars must be exact. The printed answer is always accepted. A choice is marked on its own, apart from the numbers.

### F03-P101 (LO1)
<!-- block: F03-P101; kind item; lo LO1 -->
**Question.** A collar carries 16 kN on a ring from 40 mm to 80 mm radius. Find the pressure if the faces are new (uniform pressure), and the pressures at the inner and outer edges once they have run in (uniform wear).

**Given.**
- W = 16 000 N, r_i = 40 mm, r_o = 80 mm

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `pup` | New faces | MPa | 1.061 | 3 | 0.0005 MPa + 0.5 % |
| `pin` | Run in, inner edge | MPa | 1.592 | 3 | 0.0005 MPa + 0.5 % |
| `pout` | Run in, outer edge | MPa | 0.796 | 3 | 0.0005 MPa + 0.5 % |

**Hint 1.** New faces: load divided by the area of the ring.

**Hint 2.** Run in: p × r = W / (2π (r_o − r_i)). Then divide by each radius.

**Feedback.**
- `pup`: If 0.265 MPa: "That uses twice the radii in the area. The sizes given are radii." Otherwise: "p = W / (π (r_o² − r_i²))."
- `pin`: If 0.796 MPa: "Under uniform wear the pressure is highest at the inner edge, where the face rubs slowest." If 1.061 MPa: "Uniform wear does not mean uniform pressure: p × r is what stays the same." Otherwise: "Divide p × r by the inner radius."
- `pout`: If 1.592 MPa: "That is the inner edge. The outer edge presses least." If 1.061 MPa: "Uniform wear does not mean uniform pressure: p × r is what stays the same." Otherwise: "Divide p × r by the outer radius."

**Short solution.** New: 16 000 / (π (80² − 40²)) = 1.061 MPa. Run in: p × r = 63 662 N/m, so 1.592 MPa at 40 mm and 0.796 MPa at 80 mm. <!-- src: f03:L134, L136, L138, L355 -->

### F03-P102 (LO1)
<!-- block: F03-P102; kind item; lo LO1 -->
**Question.** A solid flat pivot of 50 mm radius carries 10 kN and has run in (uniform wear). What is the pressure at the centre, at 10 mm radius and at the edge? How much of the load is carried inside 10 mm?

**Given.**
- W = 10 000 N, r_o = 50 mm, no hole

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `centre` | At the centre | choice | No limit | - | exact |
| `p10` | At 10 mm | MPa | 3.183 | 3 | 0.0005 MPa + 0.5 % |
| `pedge` | At the edge | MPa | 0.637 | 3 | 0.0005 MPa + 0.5 % |
| `load` | Load inside 10 mm | N | 2000 | 0 | 0.5 N + 0.5 % |

Options of `centre`: No limit / Zero / The same as at the edge.

**Hint 1.** p × r = W / (2π r_o).

**Hint 2.** Under uniform wear the load is spread evenly along the radius.

**Feedback.**
- `centre`: If Zero: "p = (p × r)/r. As r gets smaller, p gets larger, not smaller." If The same as at the edge: "That would be uniform pressure. Here p × r is what stays the same."
- `p10`: If 1.273 MPa: "That is uniform pressure. A run-in face has uniform wear." If 6.366 MPa: "Keep the 2 in p × r = W / (2π r_o)." Otherwise: "p = W / (2π r_o r)."
- `pedge`: If 1.273 MPa: "That is uniform pressure." Otherwise: "Divide p × r by 50 mm."
- `load`: If 400 N: "That is the share under uniform pressure, which goes with area. Under uniform wear each millimetre of radius carries the same load." If 10000 N: "That is the whole load. Only the inner 10 mm of the 50 mm radius is asked." Otherwise: "10 mm is one fifth of the radius."

**Short solution.** The centre has no limit. p × r = 10 000 / (2π × 0.050), so 3.183 MPa at 10 mm and 0.637 MPa at 50 mm. Each millimetre carries 200 N, so 2000 N lies inside 10 mm. <!-- src: f03:L140, L141, L356, L357 -->

### F03-P103 (LO2)
<!-- block: F03-P103; kind item; lo LO2 -->
**Question.** A collar of 35 mm inner and 65 mm outer radius carries 18 kN; μ = 0.06; 360 rev/min. It has run in. Find the friction torque and the power lost.

**Given.**
- W = 18 000 N, r_i = 35 mm, r_o = 65 mm, μ = 0.06, n = 360 rev/min

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `M` | Friction torque | N·m | 54.00 | 2 | 0.005 N·m + 1 % |
| `P` | Power lost | kW | 2.04 | 2 | 0.5 W + 1 % |

**Hint 1.** Run in: the friction radius is (r_o + r_i)/2.

**Hint 2.** P = M ω, with ω = 2π × 360/60.

**Feedback.**
- `M`: If 55.62 N·m: "That is uniform pressure. A run-in collar is uniform wear." If 108.0 N·m: "The sizes given are radii. Do not double them." Otherwise: "M = μ W (r_o + r_i)/2."
- `P`: If 19.44 kW: "Change rev/min to rad/s first." If 2.10 kW: "That is uniform pressure." If 4.07 kW: "The sizes given are radii. Do not double them." Otherwise: "P = M ω, ω = 2π n / 60."

**Short solution.** R_f = 50.00 mm, M = 0.06 × 18 000 × 0.050 = 54.00 N·m; ω = 37.70 rad/s; P = 2.04 kW. <!-- src: f03:L143, L146, L149, L359 -->

### F03-P104 (LO2)
<!-- block: F03-P104; kind item; lo LO2 -->
**Question.** A truncated conical pivot has a face from 30 mm to 60 mm radius at a half-angle of 75° to the axis. It carries 10 kN; μ = 0.07; 180 rev/min; the faces are new. Find the friction torque and the power lost.

**Given.**
- W = 10 000 N, r_i = 30 mm, r_o = 60 mm, β = 75°, μ = 0.07, n = 180 rev/min

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `M` | Friction torque | N·m | 33.82 | 2 | 0.005 N·m + 1 % |
| `P` | Power lost | W | 637 | 0 | 0.5 W + 1 % |

**Hint 1.** New faces: use the uniform-pressure friction radius.

**Hint 2.** A cone presses with W / sin β, so divide the torque by sin 75°.

**Feedback.**
- `M`: If 32.67 N·m: "Check two things: a cone presses harder than the load, so divide by sin β; and new faces mean uniform pressure." If 31.55 N·m: "Divide by sin β, do not multiply." If 126.2 N·m: "Use sin β, the angle from the axis, not cos β." Otherwise: "M = μ W R_f / sin β, with R_f for uniform pressure."
- `P`: If 615 W: "Check two things: new faces mean uniform pressure, and a cone divides the torque by sin β." If 6087 W: "Change rev/min to rad/s first." Otherwise: "P = M ω, ω = 2π n / 60."

**Short solution.** R_f = 46.67 mm; M = 0.07 × 10 000 × 0.04667 / sin 75° = 33.82 N·m; ω = 18.85 rad/s; P = 637 W. <!-- src: f03:L153, L155, L158, L360, L361; 32.67 (flat) and 32.61 (uniform wear) share one sentence -->

### F03-P105 (LO3)
<!-- block: F03-P105; kind item; lo LO3 -->
**Question.** Three bearings each carry 12 kN with μ = 0.05 and have an outer radius of 60 mm. Their inner radii are 0, 30 mm and 50 mm. Without calculating, order them from the largest to the smallest difference between the uniform-pressure and the uniform-wear torques. Then find the difference in percent for each.

**Given.**
- W = 12 000 N, μ = 0.05, r_o = 60 mm; r_i = 0, 30, 50 mm

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `order` | Largest difference first | choice | 0, then 30 mm, then 50 mm | - | exact |
| `d0` | No hole | % | 33.3 | 1 | 0.05 point + 0.5 % |
| `d30` | 30 mm hole | % | 3.7 | 1 | 0.05 point + 0.5 % |
| `d50` | 50 mm hole | % | 0.28 | 2 | 0.005 point + 0.5 % |

Options of `order`: 0, then 30 mm, then 50 mm / 50 mm, then 30 mm, then 0 / 30 mm, then 0, then 50 mm.

**Hint 1.** The two assumptions agree when every part of the face is at nearly the same radius.

**Hint 2.** The torque ratio is 4 (1 + k + k²) / (3 (1 + k)²), with k = r_i / r_o.

**Feedback.**
- `order`: If 50 mm, then 30 mm, then 0: "A narrow ring has all its face at nearly one radius, so the two answers meet. A solid face differs most." If 30 mm, then 0, then 50 mm: "The wider the spread of radii, the larger the difference. No hole gives the widest spread."
- `d0`: If 25.0 %: "Divide the difference by the smaller torque, the uniform-wear one." Otherwise: "With no hole the ratio is 4/3."
- `d30`: If 3.6 %: "Divide by the uniform-wear torque." Otherwise: "Use k = 0.5 in the ratio."
- `d50`: Otherwise: "Use k = 50/60 in the ratio, then subtract 1 and multiply by 100."

**Short solution.** 33.3 % with no hole, 3.7 % with the 30 mm hole and 0.28 % with the 50 mm hole. <!-- src: f03:L160, L161, L162, L363, L364, L365 -->

### F03-P106 (LO3)
<!-- block: F03-P106; kind item; lo LO3 -->
**Question.** A collar from 20 mm to 100 mm radius carries 5 kN with μ = 0.1. It has worn for a long time. Which assumption fits, what is the friction torque, and what would the other assumption give? Where is the pressure highest, and how large is it there?

**Given.**
- W = 5000 N, r_i = 20 mm, r_o = 100 mm, μ = 0.1

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `which` | The assumption that fits | choice | Uniform wear | - | exact |
| `M` | Friction torque | N·m | 30.00 | 2 | 0.005 N·m + 1 % |
| `Mother` | With the other assumption | N·m | 34.44 | 2 | 0.005 N·m + 1 % |
| `where` | The pressure is highest | choice | At the inner edge | - | exact |
| `pmax` | Highest pressure | MPa | 0.497 | 3 | 0.0005 MPa + 0.5 % |

Options of `which`: Uniform wear / Uniform pressure. Options of `where`: At the inner edge / At the outer edge / The same everywhere.

**Hint 1.** After long wear the worn depth is the same everywhere.

**Hint 2.** Under uniform wear R_f = (r_o + r_i)/2 and p × r is the same everywhere.

**Feedback.**
- `which`: If Uniform pressure: "Uniform pressure fits new faces. A face that has worn for long fits uniform wear."
- `M`: If 34.44 N·m: "That is uniform pressure, which fits new faces. A worn face has uniform wear." Otherwise: "M = μ W (r_o + r_i)/2."
- `Mother`: If 30.00 N·m: "That is uniform wear. Give the uniform-pressure torque here." Otherwise: "Use R_f = (2/3)(r_o³ − r_i³)/(r_o² − r_i²)."
- `where`: If At the outer edge: "Under uniform wear p × r is constant, so p is largest at the smallest radius." If The same everywhere: "That is uniform pressure."
- `pmax`: If 0.099 MPa: "That is the outer edge, where the pressure is lowest." If 0.166 MPa: "That is the uniform-pressure value." Otherwise: "p × r = W / (2π (r_o − r_i)); divide by the inner radius."

**Short solution.** Uniform wear: 30.00 N·m, highest at the inner edge, 0.497 MPa. Uniform pressure would give 34.44 N·m, 14.8 % more. <!-- src: f03:L165 to L169, L366 -->

## 6. Recap

<!-- block: F03-summary.ideas -->
**Take-away.** Friction torque is μ times the load times the friction radius. Say which assumption gave the radius.

Key ideas:
- Every piece of a turning face rubs; friction farther from the axis has a longer arm.
- Uniform pressure is for new faces; uniform wear is for run-in faces. A real face lies between them.
- The friction radius gathers the whole face into one number.
- Several collars share the load: less pressure, the same torque.
- A cone presses its faces with more than the load, so it gives more torque.
- The two assumptions nearly agree for a narrow ring and differ most for a solid face.

<!-- block: F03-summary.formulas -->
| Quantity | Formula | Condition |
|---|---|---|
| Pressure, uniform pressure | p = W / (π (r_o² − r_i²)) | new faces; the same everywhere |
| Pressure, uniform wear | p × r = W / (2π (r_o − r_i)) | run-in faces; highest at the inner edge; no limit at the centre of a solid face |
| Friction radius, uniform pressure | R_f = (2/3)(r_o³ − r_i³)/(r_o² − r_i²) | 2 r_o / 3 for a solid face |
| Friction radius, uniform wear | R_f = (r_o + r_i)/2 | r_o / 2 for a solid face |
| Friction torque | M = μ W R_f | one pair of flat faces |
| Cone of half-angle β | M = μ W R_f / sin β; normal force W / sin β | either assumption |
| Power lost | P = M ω, ω = 2π n / 60 | the shaft turning |
| Several equal collars | each carries W / n_c; total torque unchanged | the load shared equally |

Uniform pressure gives the larger torque: 4/3 of the uniform-wear torque for a solid face, nearly the same for a narrow ring.

<!-- block: F03-summary.mistakes -->
| Wrong idea | Right idea |
|---|---|
| The torque is always μ × W × the mean radius (M-a) | That is uniform wear; uniform pressure uses a larger radius |
| The pressure is the same everywhere (M-b) | Only if you assume uniform pressure |
| More collars give more friction torque (M-c) | They share the load; the total torque is unchanged |
| A larger bearing area means more friction (M-d) | Area changes the pressure; the torque follows the load, μ and the friction radius |
| Uniform wear means uniform pressure (M-e) | It means the same depth of wear; p × r is what stays the same |

<!-- block: F03-summary.limits -->
The two pressure laws are ideals, and a real face lies between them. One coefficient of friction is used everywhere on the face, at rest and turning. There is no oil film, no heating and no rate of wear. Nothing is said about strength or life. The coefficients are teaching values.

<!-- block: F03-summary.recall -->
- **LO1.** Which assumption gives a pressure without limit at the centre of a face with no hole? Answer: uniform wear, because p × r is fixed while r goes to 0.
- **LO2.** The collar carries 12 kN, μ = 0.05 and the friction radius is 45.00 mm. What is the friction torque? Answer: 0.05 × 12 000 × 0.045 = 27.00 N·m. <!-- src: f03:L9 -->
- **LO3.** For which face do the two assumptions differ most, and by how much? Answer: a solid face; uniform pressure gives 33.3 % more. <!-- src: f03:L17 -->

<!-- block: F03-summary.next -->
- Next: **Friction clutches** (F04). A clutch is a set of these faces, chosen to grip instead of to slip. Status: the lesson is not yet available.
- Back: **Power screws and screw jack** (F02), where the collar's friction radius was given, and **Friction and inclined plane** (F01), for the friction rule.
- Printable sheet: the formula table and the take-away above.
