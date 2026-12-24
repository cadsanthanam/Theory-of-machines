# F04 — Friction clutches (lesson manuscript, draft)

<!-- meta: topic F04; SSOT revision 0.3; content version 0.1-draft; status draft, faculty review pending; T0 BLOCKED -->

Note for reviewers (not learner text): this is the Phase B lesson manuscript of `topics/F04-friction-clutches/SSOT.md` revision 0.3, written to its six-section design (SSOT 3.1 to 3.7). Every number a learner reads was printed by `reference/f04_reference.py` (cited in `<!-- src: f04:Ln -->` comments as line n of `reference/f04_reference_output.txt`; its section 10 holds the intermediate steps and the values of the common slips) or by the chapter script (`ch:Ln`, `chapters/CH05-friction-drives/reference/ch05_reference_output.txt`), and is rounded by the SSOT's rules (2.5: torques to 0.01 N·m below 100 N·m and to 0.1 N·m from there, forces to 0.1 N below 1000 N and to 1 N from there, power to the whole watt below 1000 W and in kW to two decimals from there, pressure to 0.001 MPa, sizes to 0.1 mm, or 0.01 mm where two are compared, times to 0.001 s, angular speeds to 0.1 rad/s, energy to the whole joule). The wording is original and draft; no lecture notes or textbook were opened, and every teaching statement is `[Memory]` in the SSOT and needs faculty review. Authority: on 24 December 2026 the owner, having been told that Phase B waited on their acceptance of the specifications, instructed "resume the task and finish fully". That is the owner's go-ahead for Phase B of `docs/PARALLEL_AUTHORING.md`. It is not an item-by-item scope review, a source check or a faculty approval; T0 and every readiness gate stay BLOCKED. Each block starts with a marker comment carrying the SSOT's stable ID; markers and `src` comments are not learner text.

## 1. Overview

<!-- block: F04-intro.question -->
**The engine is spinning and the car is standing still. How does the clutch join them without a shock, how much torque can it carry, and where does the energy go while it slips?**

<!-- block: F04-intro.paragraphs -->
A car engine cannot start the wheels from a stop by being bolted to them. Something has to connect the spinning engine to the still gearbox gradually. That is the clutch.

A spring presses a flat disc between two metal faces. While the faces slide on each other, friction passes torque across and brings the two sides to the same speed. After that they turn together as one.

The same idea appears in the many-disc clutch of a motorcycle and in the cone clutch of a small machine drive.

You will count the faces that rub, find the torque they can carry, and follow the energy while the clutch slips.

<!-- block: F04-intro.guess -->
**Guess first.** While the clutch is let in, the faces slide on each other. Where does the energy go that the gearbox side does not get?

guessNote: It becomes heat at the rubbing faces. In the case you will study, three quarters of the starting energy does. <!-- src: f04:L61 -->

<!-- block: F04-intro.figure -->
**Figure F04-FIG1 — A single-plate clutch in section.** Draw: a section through the shaft axis. On the left a flywheel on the engine shaft. Against it a friction plate on the gearbox shaft. Behind the plate a pressure plate, pushed by coil springs that turn with the flywheel. A release bearing near the springs. Label "flywheel", "friction plate", "pressure plate", "spring", "release bearing", "gearbox shaft", "engine side", "gearbox side", and one arrow along the shaft labelled "spring force W". Draw the two rubbing faces heavy. Scale/units: none needed; keep the proportions of the preset rings, 80 mm and 120 mm. Do not: no textbook figure, no copied drawing, no photograph. **Text alternative:** "A single-plate clutch. Springs push a pressure plate, which squeezes a friction plate against the flywheel. The friction plate rubs on both of its sides."

<!-- block: F04-intro.prior -->
- F03 Pivot and collar bearings | The friction radius | There you found the friction torque of one pair of rubbing faces: μ times the load times the friction radius, under uniform pressure or uniform wear. A clutch is a set of such pairs, made to grip.
- F01 Friction and inclined plane | Holding, about to slip, sliding | There you met the three states of a rubbing surface. A clutch can hold, be on the point of slipping, or slip.
- Skills you will use (no link): torque as force times radius; power as torque times angular speed; rev/min to rad/s; the energy of a spinning rotor, ½ I ω²; angular momentum I ω; a steady torque gives a steady angular acceleration.

<!-- block: F04-intro.scope -->
Every coefficient of friction in this topic is a round number chosen for teaching, not data for a real lining. Uniform wear and uniform pressure are two ideal assumptions, not measurements. Nothing here says how hot a clutch gets or how long it lasts.

<!-- block: F04-intro.symbols -->
| Symbol | Meaning | Unit |
|---|---|---|
| W | spring force: the push along the shaft that presses the faces | N |
| n₁, n₂ | parts with a rubbing face on the engine side and on the gearbox side | — |
| n_p | pairs of rubbing faces | — |
| r_i, r_o | inner and outer radius of each rubbing ring | mm |
| R_f | friction radius | mm |
| μ | coefficient of friction of the faces | — |
| M | torque the clutch can carry | N·m |
| M_d | torque the engine asks the clutch to pass | N·m |
| p, p_max | pressure on a face; the largest pressure allowed | MPa |
| k | outer radius divided by inner radius | — |
| β | half-angle between a cone face and the shaft axis | ° |
| N | normal force: the push at right angles to a face | N |
| φ | friction angle, tan φ = μ | ° |
| n | shaft speed | rev/min |
| ω | angular speed | rad/s |
| P | power | W or kW |
| I | moment of inertia of a rotor | kg·m² |
| t | time since the clutch was let in | s |
| Q | heat made at the faces | J |

<!-- block: F04-intro.outcomes -->
By the end of this topic you can:
- **LO1** Count the pairs of rubbing faces in a single-plate or multi-plate clutch, and explain why every pair carries the whole spring force.
- **LO2** Find the torque a plate clutch can carry under a named assumption. Say whether it holds, is on the point of slipping or slips. Find the spring force for a wanted torque and the power at a speed. Size a clutch within a pressure limit.
- **LO3** Find the torque of a cone clutch and the normal force on its face, and explain the gain from the half-angle.
- **LO4** Find how long a clutch slips, the speed at which the two sides meet and the energy that becomes heat.

## 2. Concepts

### F04-C1 Count the pairs
<!-- block: F04-C1; maps to ConceptData -->
**Gist.** Faces rub wherever a part on the engine side touches a part on the gearbox side.

A clutch is a stack of discs along a shaft. Some turn with the engine. Some turn with the gearbox. They take turns along the stack.

A friction face pair is one place where an engine-side face touches a gearbox-side face. Only there can the two sides rub.

In a car clutch the friction plate sits between the flywheel and the pressure plate. So it rubs on both sides: two pairs of faces.

With n₁ parts on the engine side and n₂ on the gearbox side, the stack has one place fewer than it has parts.

**Equations.**
- n_p = n₁ + n₂ − 1, when the discs take turns

**Example.** A single-plate car clutch has the flywheel and the pressure plate (n₁ = 2) and one friction plate (n₂ = 1): n_p = 2 pairs. <!-- src: f04:L6 -->

**Misconception (M-b).** "A single plate has one rubbing face." It is gripped from both sides, so it gives two pairs of faces.

**Quick check.** A friction plate is gripped between two plates. How many pairs of faces rub?
- A. One
- B. Two
- C. Three

Answer: B.
- Reply to A: "The plate is squeezed from both sides. Each side rubs."
- Reply to B: "Right. One pair on each side of the plate."
- Reply to C: "The stack has three parts, so there are only two places where neighbours touch."

**Figure F04-FIG2 — The stack in section.** Draw: the preset stack along a shaft, flywheel, friction plate and pressure plate, with the two places where they touch numbered 1 and 2. Draw the engine-side parts and the gearbox-side parts with two different patterns and labels. Scale/units: none. Do not: no textbook figure, no copied drawing; colour never the only cue. **Text alternative:** "Three discs in a row: flywheel, friction plate, pressure plate. The two places where neighbours touch are numbered 1 and 2."

### F04-C2 Every pair feels the whole spring
<!-- block: F04-C2; maps to ConceptData -->
**Gist.** Each pair of faces is pressed with the full spring force.

Each disc slides freely along its shaft. So along the shaft, only its two neighbours push on it.

The disc does not move along the shaft. So the push on one side equals the push on the other.

Follow this from the spring to the other end of the stack. The same W passes through every pair.

The spring and the end stop turn with the discs they touch. So only the faces between discs rub.

**Equations.**
- force pressing each pair = W

**Example.** In the preset the spring gives 3200 N. Pair 1 is pressed with 3200 N and pair 2 is pressed with 3200 N. <!-- src: f04:L6 -->

**Misconception (M-a).** "In a multi-plate clutch the spring force is shared between the plates." It is not shared. It goes through each pair in turn, so each pair feels all of it.

**Quick check.** Add a second plate to the stack. Does each pair now carry half the spring force?
- A. Yes
- B. No

Answer: B.
- Reply to A: "The force goes through the stack one disc after another. It does not split between them."
- Reply to B: "Right. Each pair still feels the whole spring force."

**Figure F04-FIG2, with forces.** The same stack with an arrow of the same length at each numbered pair, each labelled "3200 N", and the spring arrow labelled "W = 3200 N". One force scale. **Text alternative:** "The same stack. The spring force of 3200 N presses pair 1 and pair 2 equally."

### F04-C3 What the clutch can carry
<!-- block: F04-C3; maps to ConceptData -->
**Gist.** Each pair can carry μ × W × R_f. A clutch with n_p pairs carries n_p times that.

One pair of faces works like a thrust collar. Its friction torque is at most μ W R_f.

R_f is the friction radius you met for a collar. It depends on how the faces press.

With faces that are run in, lead with uniform wear: R_f is halfway between the edges. With new faces, lead with uniform pressure: R_f is a little farther out.

The torque a clutch can carry does not depend on its speed. This takes μ to be the same at every speed.

**Equations.**
- M = n_p μ W R_f, for flat faces
- Uniform wear: R_f = (r_o + r_i) / 2
- Uniform pressure: R_f = (2/3)(r_o³ − r_i³) / (r_o² − r_i²)

**Example.** The preset has rings from 80 mm to 120 mm, W = 3200 N, μ = 0.30 and two pairs. Run in (uniform wear) it carries 192.0 N·m. New (uniform pressure) it carries 194.6 N·m. <!-- src: ch:L111, L112; f04:L7, L9 -->

**Misconception (M-e).** "The torque a clutch can carry depends on its speed." With these faces it does not. The power it passes does grow with speed.

**Quick check.** Will the preset clutch carry more torque at 4000 rev/min than at 2000 rev/min?
- A. Yes, about twice as much
- B. No, the same
- C. No, half as much

Answer: B.
- Reply to A: "The torque is 192.0 N·m at both speeds. It is the power that doubles, from 40.21 kW to 80.42 kW."
- Reply to B: "Right: 192.0 N·m at both. The power it can pass is 40.21 kW and 80.42 kW."
- Reply to C: "Speed does not enter the torque formula. Only the pairs, μ, W and the radius do."
<!-- src: f04:L7, L252 -->

**Figure F04-FIG3 — The friction face.** Draw: the face seen along the shaft, a ring from 80 mm to 120 mm radius, with two circles marked, 100.00 mm labelled "uniform wear" (solid) and 101.33 mm labelled "uniform pressure" (dashed). Scale/units: mm. Do not: no textbook figure, no copied drawing. **Text alternative:** "A ring from 80 to 120 mm radius with its two friction radii, 100.00 mm and 101.33 mm." <!-- src: f04:L7, L9 -->

### F04-C4 Holds, on the point of slipping, or slips
<!-- block: F04-C4; maps to ConceptData -->
**Gist.** A clutch passes what it is asked for, up to what it can carry.

The engine asks for a torque M_d. The clutch can carry at most M.

If M_d is less than M, the clutch holds. Both sides turn together and the faces pass just M_d.

If M_d equals M, the clutch is on the point of slipping.

If M_d is more than M, the faces slide. Only M is passed on.

With the pedal down the faces are apart. The clutch is disengaged and passes nothing.

**Equations.**
- holds: M_d < M
- on the point of slipping: M_d = M
- slips: M_d > M
- spring force to hold M_d: W = M_d / (n_p μ R_f)
- power passed while holding: P = M_d ω, with ω = 2π n / 60

**Example.** The preset is asked for 250 N·m. It can carry only 192.0 N·m, so it slips. To hold 250 N·m it would need 4167 N of spring force. <!-- src: f04:L7, L8 -->

**Misconception.** "A clutch always passes its full torque." A clutch that holds passes only what is asked, which may be much less than it can carry.

**Quick check.** Which would make a slipping clutch hold?
- A. A stronger spring
- B. A faster engine
- C. A smaller ring

Answer: A.
- Reply to A: "Right. M grows in step with W."
- Reply to B: "Speed does not change the torque the clutch can carry."
- Reply to C: "A smaller ring has a smaller friction radius, so it carries less."

**Figure F04-FIG4 — Asked against possible.** Draw: two bars on one torque scale, "asked 250 N·m" and "can carry 192.0 N·m", with the state badge "Slips" in words. Scale/units: N·m. Do not: no textbook figure; colour never the only cue. **Text alternative:** "Two bars: 250 N·m asked, 192.0 N·m possible. The clutch slips." <!-- src: f04:L7, L8 -->

### F04-C5 Sizing a clutch
<!-- block: F04-C5; maps to ConceptData -->
**Gist.** The largest allowed pressure and the ratio of the radii fix the size for a wanted torque.

The faces cannot take any pressure you like. For run-in faces (uniform wear) the pressure is highest at the inner edge.

Set that inner-edge pressure equal to the largest allowed pressure, p_max. That fixes the spring force the faces can take.

Choose the ratio k = r_o / r_i. Then the wanted torque fixes r_i, and so the whole ring.

**Equations.**
- W = 2π p_max r_i (r_o − r_i), for uniform wear
- M = n_p μ π p_max r_i (r_o² − r_i²)
- with r_o = k r_i: M = n_p μ π p_max (k² − 1) r_i³

**Example.** For 120 N·m, two pairs, μ = 0.30, p_max = 0.1 MPa and k = 1.5: r_i = 79.9 mm and r_o = 119.8 mm. <!-- src: ch:L115, L116; f04:L50 -->

**Misconception.** "Twice the torque needs twice the radii." The torque grows with the cube of the size.

**Quick check.** To carry twice the torque at the same pressure and the same ratio k, how much larger must the radii be?
- A. Twice as large
- B. About 1.26 times as large
- C. The same

Answer: B.
- Reply to A: "Twice the radii would carry eight times the torque."
- Reply to B: "Right. M grows with r_i³, so r_i grows with the cube root of 2, about 1.26. For 240 N·m the radii are 100.6 mm and 150.9 mm."
- Reply to C: "The same ring cannot carry twice the torque at the same pressure."
<!-- src: f04:L254, L255 -->

**Figure F04-FIG3 with a pressure strip.** The ring of the sized clutch (80 mm to 120 mm, rounded) beside a small graph of pressure against radius for run-in faces, falling from 0.100 MPa at 80 mm to 0.067 MPa at 120 mm, with a dashed line at the allowed 0.1 MPa. Scale/units: mm, MPa. Do not: no textbook figure, no copied drawing. **Text alternative:** "The pressure is highest, 0.100 MPa, at the inner edge and falls to 0.067 MPa at the outer edge." <!-- src: f04:L53 -->

### F04-C6 A cone presses harder than its push
<!-- block: F04-C6; maps to ConceptData -->
**Gist.** Tilting the faces raises the normal force to W / sin β, so a cone carries more.

In a cone clutch the rubbing faces are tilted. The half-angle β is the angle between the face and the shaft.

The push W is along the shaft. The faces push back at right angles to themselves. Only the part N sin β of that force is along the shaft.

So the faces must press with N = W / sin β in all, which is more than W.

Friction grows with N, so the torque grows by 1 / sin β. A cone clutch has one pair of faces.

**Equations.**
- N = W / sin β
- M = μ W R_f / sin β
- the radii are measured at right angles to the shaft; for a mean radius R_m and face width b along the cone, r_i = R_m − (b/2) sin β and r_o = R_m + (b/2) sin β

**Example.** On the preset rings with one pair, a flat face carries 96.00 N·m. At β = 12.5° the gain is 4.62 and the cone carries 443.5 N·m (uniform wear). <!-- src: f04:L37, L42; ch:L124 -->

**Misconception (M-c).** "A cone clutch carries more because it has more area." The area does not set the torque. The wedge shape raises the normal force.

**Quick check.** Make the cone steeper, that is, make β smaller. Does the torque it can carry go up or down?
- A. Up
- B. Down
- C. It stays the same

Answer: A.
- Reply to A: "Right. sin β is smaller, so W / sin β is larger."
- Reply to B: "A smaller β gives a larger wedge gain, not a smaller one."
- Reply to C: "The push is the same, but the normal force it makes is not."

**Figure F04-FIG5 — A cone and a flat pair.** Draw: a section through a cone clutch with the push W along the shaft, the normal force N at right angles to the face, dashed, and the angle β marked between face and shaft. Beside it the same ring flat, with W alone. Scale/units: one force scale. Do not: no textbook figure, no copied drawing. **Text alternative:** "A cone clutch section. The push W along the shaft makes a larger normal force N at right angles to the tilted face."

### F04-C7 Where the energy goes while it slips
<!-- block: F04-C7; maps to ConceptData -->
**Gist.** While the faces slide, friction turns energy into heat.

Let the clutch in while the engine side turns faster than the gearbox side.

Friction slows the faster side and speeds up the slower side until they meet. The faces slide all that time.

If no other torque acts, angular momentum is kept. So the speed where they meet follows from I ω before and after.

The kinetic energy that is lost has become heat at the faces.

If the engine keeps its speed instead, the load is speeded up to meet it. From rest, the heat then equals the energy the load gains.

**Equations.**
- both sides free: ω_c = (I₁ω₁ + I₂ω₂) / (I₁ + I₂), and t = I₁I₂(ω₁ − ω₂) / ((I₁ + I₂) M)
- both free: Q = ½ (I₁I₂ / (I₁ + I₂)) (ω₁ − ω₂)²
- engine holds ω₁: t = I₂(ω₁ − ω₂) / M, and Q = ½ I₂ (ω₁ − ω₂)²

**Example.** A 0.5 kg·m² rotor at 150 rad/s meets a 1.5 kg·m² rotor at rest through 120 N·m. They meet at 37.5 rad/s after 0.469 s. Three quarters of the starting energy, 4219 J, becomes heat. <!-- src: ch:L127, L128; f04:L59 to L61 -->

**Misconception (M-d).** "No energy is lost if the clutch is let in smoothly." With no other torque, the heat is the same however small the friction torque is. A gentler clutch only takes longer.

**Quick check.** You let the clutch in gently, so the friction torque is half as large. Is less energy turned to heat?
- A. Yes, half as much
- B. No, the same
- C. None at all

Answer: B.
- Reply to A: "Half the torque acts for twice as long. The same speeds must still be joined."
- Reply to B: "Right. With 60 N·m in place of 120 N·m the slip lasts 0.938 s, not 0.469 s, and the heat is still 4219 J."
- Reply to C: "While two faces slide on each other with friction, heat is made."
<!-- src: f04:L60, L257 -->

**Figure F04-FIG6 — Two speeds meet.** Draw: speed against time. One line falls from 150 rad/s and one rises from 0, meeting at 37.5 rad/s at 0.469 s. Beside it an energy bar of 5625 J split into "still moving 1406 J" and "heat 4219 J". Scale/units: s, rad/s, J. Do not: no textbook figure; the two lines differ in style as well as colour. **Text alternative:** "The engine side slows from 150 rad/s and the gearbox side speeds up from rest; they meet at 37.5 rad/s after 0.469 s. Of 5625 J, 1406 J stays and 4219 J becomes heat." <!-- src: f04:L60, L61 -->

## 3. Experiment

<!-- block: F04-experiment.entry -->
The lab opens on the preset clutch seen in section: flywheel, friction plate and pressure plate, springs drawn, a force arrow for the spring with no number, nothing turning. One instruction sentence is shown. Controls: at most five of Play (where something moves), the activity's handle or action, Reset this, More, Next. The activity is chosen with one selector: Count the pairs, Flat or cone, Let the clutch slip. Forces are drawn to one scale in each activity, with a bar marked "2 kN" in the first and "5 kN" in the second. Friction torques are shown as numbers with curved arrows, and their direction in words: against the engine's rotation on the engine side, with the gearbox shaft's rotation on the gearbox side.

State sentences (filled from the model after each action):
- Disengaged: "Disengaged: the pedal is down, the faces are apart, and nothing is passed on."
- Holds: "Holds. The engine asks for {M_d} N·m; with run-in faces (uniform wear) this clutch can carry {M} N·m." With new faces: "with new faces (uniform pressure)".
- On the point of slipping: "On the point of slipping: the engine asks for exactly what the clutch can carry, {M} N·m."
- Slips: "Slips. The engine asks for {M_d} N·m, but this clutch can carry only {M} N·m (uniform wear). It needs {W_d} N of spring force to hold."
- The two assumptions differ in state: add "With new faces (uniform pressure) it would {hold / slip}."
- Cone: "The cone presses its faces with {N} N, {gain} times the {W} N push." With β smaller than the friction angle add: "Its half-angle ({β}°) is smaller than the friction angle ({φ}°). Whether it lets go by itself is not worked out here."
- Slipping: "Slipping. The engine side slows from {ω₁} rad/s, the gearbox side speeds up from {ω₂} rad/s. Heat so far: {Q} J." Held: "The engine holds {ω₁} rad/s."
- Speeds met: "The speeds have met at {ω_c} rad/s after {t} s. {Q} J, {percent} % of the starting energy, became heat." Held: "The engine put in {work} J; the load gained {gain} J and {Q} J became heat."
- Equal speeds: "Both sides already turn together: the clutch does not slip and no heat is made."
- Smooth faces: "With no friction the clutch can carry no torque, however hard the spring."
- Never meet: "With no friction torque the two sides would never meet."

The last three are not reached with the lab's controls. They are for saved or imported cases.

Messages for an imported case that cannot be used:
- "The ring has no width. Make the inner radius smaller than the outer radius."
- "The inner radius is larger than the outer radius."
- "The discs of the two shafts must take turns along the pack."
- "Here the engine side must turn at least as fast as the gearbox side."
- "The spring force must be more than zero."
- "A coefficient of friction cannot be negative."
- "Choose a {quantity} from {low} to {high} {unit}."
- "Enter a number for {quantity}." or "This file has a value the lab cannot use: {field}."
- "That time is not in this run."

### F04-A001 Count the pairs
<!-- block: F04-A001; maps to the activity of SSOT 3.3 -->
**Goal.** LO1, LO2.

**Starting state.** The preset clutch, one friction plate, engaged, the engine asking for 250 N·m.

**Instruction (exact).** "Add a plate and count the pairs of faces that rub."

**Optional guess, before you start.** "If you add a plate, can the clutch carry more, less or the same?" Options: More / Less / The same. (Not marked.)

**What to do.**
1. Count the pairs of faces on the drawing.
2. Press Add plate. Count again, and read the state sentence.
3. Press Remove plate twice, so that only one pair is left.
4. Press the pedal down, then let it up.

**What to observe.**
- The preset: two pairs, 192.0 N·m, and it slips.
- After Add plate: "Three pairs of faces, each with the full spring force: 288.0 N·m. Now it holds."
- One pair: 96.00 N·m, and it slips.
- Pedal down: disengaged; the clutch carries nothing.
<!-- src: f04:L29, L30, L31, L35 -->

**Observation sentence (exact),** after two different numbers of pairs have been seen: "Each pair of rubbing faces carries the full spring force. Two pairs: 192.0 N·m."

**More.**
- M = n_p μ W R_f. The same 3200 N passes through every pair.
- The table of the stacks, spring force 3200 N, μ = 0.30, rings 80 to 120 mm: <!-- src: f04:L29, L30, L31, L32, L33, L34 -->

| Engine side + gearbox side | Pairs | Uniform wear | Uniform pressure | With 250 N·m asked (uniform wear) |
|---|---|---|---|---|
| 1 + 1 | 1 | 96.00 N·m | 97.28 N·m | slips |
| 2 + 1 | 2 | 192.0 N·m | 194.6 N·m | slips |
| 2 + 2 | 3 | 288.0 N·m | 291.8 N·m | holds |
| 3 + 2 | 4 | 384.0 N·m | 389.1 N·m | holds |
| 3 + 3 | 5 | 480.0 N·m | 486.4 N·m | holds |
| 4 + 3 | 6 | 576.0 N·m | 583.7 N·m | holds |

- With two pairs, holding 250 N·m needs a spring force of 4167 N.
- At 2400 rev/min the preset could pass up to 48.25 kW (uniform wear).
<!-- src: f04:L7, L8 -->

**Completion.** Explored after two different numbers of pairs, one that slips and one that holds. No score.

**Transfer.** P001, P004 and P101 to P104.

### F04-A002 Flat or cone
<!-- block: F04-A002; maps to the activity of SSOT 3.3 -->
**Goal.** LO3.

**Starting state.** One pair of the preset rings (80 to 120 mm), W = 3200 N, μ = 0.30, flat (β = 90°).

**Instruction (exact).** "Make the faces steeper and watch the normal force."

**Optional guess.** "As the faces get steeper, is the normal force more, less or the same?" Options: More / Less / The same. (Not marked.)

**What to do.**
1. Step the half-angle β down from 90°: 60°, 45°, 30°, 20°, 12.5°, 10°.
2. Watch the push W and the normal force N.
3. Read the torque under both assumptions.

**What to observe.**
- At 30° the faces press with 6400 N, twice the push.
- At 12.5° they press with 14785 N.
<!-- src: f04:L40, L42 -->

**Observation sentence (exact):** "A cone presses its faces together harder than the push that closes it. At 12.5° the gain is 4.62." <!-- src: f04:L42 -->

**More.**
- N = W / sin β and M = μ W R_f / sin β. <!-- src: f04:L37, L38, L39, L40, L41, L42, L43 -->

| β | Normal force | Gain | Uniform wear | Uniform pressure |
|---|---|---|---|---|
| 90° (flat) | 3200 N | 1.00 | 96.00 N·m | 97.28 N·m |
| 60° | 3695 N | 1.15 | 110.9 N·m | 112.3 N·m |
| 45° | 4525 N | 1.41 | 135.8 N·m | 137.6 N·m |
| 30° | 6400 N | 2.00 | 192.0 N·m | 194.6 N·m |
| 20° | 9356 N | 2.92 | 280.7 N·m | 284.4 N·m |
| 12.5° | 14785 N | 4.62 | 443.5 N·m | 449.5 N·m |
| 10° | 18428 N | 5.76 | 552.8 N·m | 560.2 N·m |

- Below 16.7° the half-angle is smaller than the friction angle. Whether such a cone lets go by itself is not worked out here.
- The force needed to push a cone in is not worked out here either. This lab starts with the cone already engaged.
<!-- src: f04:L42 -->

**Completion.** Explored after two half-angles other than 90°. No score.

**Transfer.** P005, P007, P105 and P106.

### F04-A003 Let the clutch slip
<!-- block: F04-A003; maps to the activity of SSOT 3.3 -->
**Goal.** LO4.

**Starting state.** The preset rings, two pairs, pushed with 2000 N, so the faces can pass 120 N·m (uniform wear). The engine side (0.5 kg·m²) turns at 150 rad/s and the gearbox side (1.5 kg·m²) is at rest. Time 0, paused. <!-- src: f04:L256, L59 -->

**Instruction (exact).** "Press Play and watch the two speeds meet."

**Optional guess.** "Is the energy turned to heat more, less or the same as the energy still moving at the end?" Options: More / Less / The same. (Not marked.)

**What to do.**
1. Press Play.
2. Follow the two speed lines until they meet.
3. Read the energy bar.
4. Open More and choose "Let the engine hold its speed". Play again.

**What to observe.**
- At 0.1 s the engine side turns at 126.0 rad/s, the gearbox side at 8.0 rad/s, and 1608 J have become heat.
- At 0.25 s: 90.0 rad/s, 20.0 rad/s, 3300 J.
- At 0.469 s the speeds meet at 37.5 rad/s.
<!-- src: f04:L161, L162, L163, L164 -->

**Observation sentence (exact),** at the meeting point: "The speeds meet at 37.5 rad/s after 0.469 s. Three quarters of the starting energy became heat." <!-- src: f04:L60, L61 -->

**More.**
- The starting energy, 5625 J, falls to 1406 J; 4219 J is heat. <!-- src: f04:L61 -->
- "Let the engine hold its speed": the slip lasts 1.875 s. The engine puts in 33750 J, the load gains 16875 J and 16875 J becomes heat. At 1 s the load turns at 80.0 rad/s and the heat so far is 13200 J. <!-- src: f04:L63, L169, L170 -->
- The faces pass 120 N·m while they slide. This is the torque that P002 sizes a clutch for. <!-- src: f04:L54, L256 -->

**Completion.** Explored after Play reaches the meeting point once. No score.

**Transfer.** P003, P006, P107 and P108.

## 4. Solved problems

### F04-P001 (worked) A car's single-plate clutch
<!-- block: F04-P001; kind worked; method M1, M2, M3 -->
**Problem.** A car's clutch has a friction plate gripped between the flywheel and the pressure plate. The rubbing rings run from 80 mm to 120 mm radius; the springs give 3.2 kN; μ = 0.30; the engine turns at 2400 rev/min. (a) How many pairs of faces rub, and what force does each carry? (b) Find the torque the clutch can carry and the power at 2400 rev/min, with run-in faces (uniform wear) and with new faces (uniform pressure). (c) The engine asks for 250 N·m. Does the clutch hold? What spring force would it need?

**Given.**
- W = 3200 N
- r_i = 80 mm, r_o = 120 mm
- μ = 0.30, n = 2400 rev/min, M_d = 250 N·m

**Find.** n_p and the force on each pair; M and P under each assumption; the state and the spring force needed.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `pairs` | Pairs of rubbing faces | - | 2 | 0 | exact |
| `force` | Force on each pair | N | 3200 | 0 | 0.05 N + 1 % |
| `muw` | Torque, uniform wear | N·m | 192.0 | 1 | 0.005 N·m + 1 % |
| `mup` | Torque, uniform pressure | N·m | 194.6 | 1 | 0.005 N·m + 1 % |
| `powuw` | Power, uniform wear | kW | 48.25 | 2 | 0.5 W + 1 % |
| `powup` | Power, uniform pressure | kW | 48.90 | 2 | 0.5 W + 1 % |
| `state` | At 250 N·m | choice | Slips | - | exact |
| `wneed` | Spring force to hold 250 N·m, run in | N | 4167 | 0 | 0.05 N + 1 % |

Options of `state`: Holds / On the point of slipping / Slips.

**Solution.**
1. **Count.** Engine side: flywheel and pressure plate, n₁ = 2. Gearbox side: one plate, n₂ = 1. n_p = 2 + 1 − 1 = **2** pairs. Each pair carries the whole **3200 N**. (exact)
2. **Friction radius.** Uniform wear: (120 + 80)/2 = 100.00 mm. Uniform pressure: (2/3)(1216000)/(8000) = 101.33 mm, where 1216000 = 120³ − 80³ and 8000 = 120² − 80².
3. **Capacity.** M = n_p μ W R_f. Uniform wear: 2 × 0.30 × 3200 × 0.100 = **192.0 N·m**. Uniform pressure: 2 × 0.30 × 3200 × 0.10133 = **194.6 N·m**.
4. **Power.** ω = 2π × 2400/60 = 251.3 rad/s. P = M ω: **48.25 kW** (uniform wear) and **48.90 kW** (uniform pressure). The torque is the same at any speed; the power grows with speed.
5. **State.** 250 N·m is more than 192.0 N·m, so the run-in clutch **slips**. A new one, 194.6 N·m, would slip too.
6. **Spring force.** W = M_d / (n_p μ R_f) = 250/(2 × 0.30 × 0.100) = **4167 N** (run in).

**Meaning.** This clutch is too weak for 250 N·m. A stiffer spring, or one more pair of faces, would let it hold. Under uniform wear the pressure is 0.159 MPa at the inner edge and 0.106 MPa at the outer edge; under uniform pressure it is 0.127 MPa everywhere. <!-- src: f04:L6 to L11, L261; ch:L110 to L113 -->

### F04-P002 (worked) Size a clutch for 120 N·m
<!-- block: F04-P002; kind worked; method M4, M3 -->
**Problem.** Size a single-plate clutch (two pairs) to carry 120 N·m with μ = 0.30. The pressure may not exceed 0.1 MPa (run in, uniform wear), and the outer radius is to be 1.5 times the inner. (a) Find the radii and the spring force. (b) Round the radii to 80 mm and 120 mm and set the spring at the pressure limit. What can the clutch carry, and does it hold 120 N·m?

**Given.**
- M = 120 N·m, n_p = 2, μ = 0.30
- p_max = 0.1 MPa, k = r_o / r_i = 1.5

**Find.** r_i, r_o and W; then M and the state with the rounded radii.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `ri` | Inner radius | mm | 79.9 | 1 | 0.05 mm + 0.2 % |
| `ro` | Outer radius | mm | 119.8 | 1 | 0.05 mm + 0.2 % |
| `w` | Spring force | N | 2004 | 0 | 0.05 N + 1 % |
| `wr` | Spring force, rounded radii | N | 2011 | 0 | 0.05 N + 1 % |
| `mr` | Torque it can carry, rounded radii | N·m | 120.6 | 1 | 0.005 N·m + 1 % |
| `state` | At 120 N·m | choice | Holds | - | exact |

Options of `state`: Holds / On the point of slipping / Slips.

**Solution.**
1. **Where the pressure is highest.** Run in, it is at the inner edge. So W = 2π p_max r_i (r_o − r_i).
2. **Torque.** M = n_p μ W (r_o + r_i)/2 = n_p μ π p_max r_i (r_o² − r_i²). With r_o = 1.5 r_i this is n_p μ π p_max (1.5² − 1) r_i³.
3. **Inner radius.** r_i³ = 120 / (2 × 0.30 × π × 100000 × 1.25) = 120 / 235619 = 0.0005093 m³. So r_i = **79.9 mm** and r_o = **119.8 mm**.
4. **Spring force.** W = 2π × 100000 × 0.07986 × 0.03993 = **2004 N**.
5. **Rounded.** W = 2π × 100000 × 0.080 × 0.040 = **2011 N**. M = 2 × 0.30 × 2010.6 × 0.100 = **120.6 N·m**. That is more than 120 N·m, so it **holds**.

**Meaning.** The rounded ring, with the spring at the limit, has a small margin above 120 N·m. A spring force of 2000 N gives exactly 120 N·m on these rings. <!-- src: f04:L49 to L54, L263, L264; ch:L115 to L117 -->

### F04-P003 (worked) Two rotors and a slipping clutch
<!-- block: F04-P003; kind worked; method M6, M7 -->
**Problem.** The engine's side of a clutch (0.5 kg·m², turning at 150 rad/s) is joined by a clutch carrying 120 N·m to a gearbox side at rest (1.5 kg·m²). (a) With no other torque, when and at what speed do the sides meet, and how much energy becomes heat? (b) If the engine holds 150 rad/s instead, how long does the clutch slip, and where does the engine's work go?

**Given.**
- I₁ = 0.5 kg·m², ω₁ = 150 rad/s
- I₂ = 1.5 kg·m², ω₂ = 0, M = 120 N·m

**Find.** ω_c, t and Q for free sides; t, the engine's work, the load's gain and Q when the engine holds its speed.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `wc` | Speed where they meet | rad/s | 37.5 | 1 | 0.05 rad/s + 0.2 % |
| `t` | Slip time | s | 0.469 | 3 | 0.0005 s + 0.5 % |
| `q` | Heat | J | 4219 | 0 | 0.5 J + 1 % |
| `frac` | Share of the starting energy | % | 75.0 | 1 | 0.05 point + 0.5 % |
| `th` | Slip time, engine held | s | 1.875 | 3 | 0.0005 s + 0.5 % |
| `work` | Engine's work, held | J | 33750 | 0 | 0.5 J + 1 % |
| `gain` | Energy given to the load, held | J | 16875 | 0 | 0.5 J + 1 % |
| `qh` | Heat, engine held | J | 16875 | 0 | 0.5 J + 1 % |

**Solution.**
1. **Momentum is kept** with no outside torque: ω_c = (0.5 × 150 + 1.5 × 0)/(0.5 + 1.5) = 75/2 = **37.5 rad/s**.
2. **Time.** The gearbox side speeds up at 120/1.5 = 80 rad/s². (The engine side slows at 240 rad/s².) So t = 37.5/80 = **0.469 s**.
3. **Energy.** Before: ½ × 0.5 × 150² = 5625 J. After: ½ × 2.0 × 37.5² = 1406 J. Heat: **4219 J**, which is **75.0 %** of the start.
4. **Engine held.** The load must reach 150 rad/s at 80 rad/s²: t = **1.875 s**.
5. **Energy when held.** The engine puts in M ω₁ t = 120 × 150 × 1.875 = **33750 J**. The load gains ½ × 1.5 × 150² = **16875 J**. The other **16875 J** is heat: half the work put in.

**Meaning.** A clutch that joins a still load to a running engine always wastes energy as heat. From rest with the engine held, the heat is as much as the energy the load gets. <!-- src: f04:L59 to L63, L259, L266; ch:L126 to L129 -->

### F04-P004 (practice) A motorcycle's multi-plate clutch
<!-- block: F04-P004; kind practice; method M1, M2, M3 -->
**Problem.** A motorcycle clutch has three discs on the engine side and two on the gearbox side, taking turns. The rings run from 60 mm to 90 mm radius; μ = 0.10; the spring gives 1.5 kN. (a) How many pairs rub? Find the torque it can carry with run-in and with new faces, and the greatest pressure run in. (b) What spring force would let it carry 60 N·m run in, and what is the greatest pressure then?

**Given.**
- n₁ = 3, n₂ = 2
- r_i = 60 mm, r_o = 90 mm, μ = 0.10, W = 1500 N

**Find.** n_p; M under each assumption; the greatest pressure run in; W for 60 N·m and the greatest pressure with it.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `pairs` | Pairs of rubbing faces | - | 4 | 0 | exact |
| `muw` | Torque, uniform wear | N·m | 45.00 | 2 | 0.005 N·m + 1 % |
| `mup` | Torque, uniform pressure | N·m | 45.60 | 2 | 0.005 N·m + 1 % |
| `pin` | Greatest pressure, run in | MPa | 0.133 | 3 | 0.0005 MPa + 0.5 % |
| `w60` | Spring force for 60 N·m | N | 2000 | 0 | 0.05 N + 1 % |
| `p60` | Greatest pressure then | MPa | 0.177 | 3 | 0.0005 MPa + 0.5 % |

**Hint 1.** Pairs = n₁ + n₂ − 1, and each pair carries the whole spring force.

**Hint 2.** M = n_p μ W R_f. The spring force for a wanted torque is W = M / (n_p μ R_f). Run in, the greatest pressure is W / (2π r_i (r_o − r_i)).

**Feedback.**
- `pairs`: If 5: "Five is the number of discs. Count the places where neighbours touch." Otherwise: "n₁ + n₂ − 1."
- `muw`: If 11.25 N·m: "The spring force is not shared. Every pair carries all 1500 N." If 56.25 N·m: "Use 4 pairs, not 5 discs." Otherwise: "M = n_p μ W R_f with R_f = 75 mm."
- `mup`: If 45.00 N·m: "That is the uniform-wear torque. New faces use the uniform-pressure friction radius." Otherwise: "R_f = (2/3)(r_o³ − r_i³)/(r_o² − r_i²) = 76 mm."
- `pin`: If 0.088 MPa: "That is the outer edge. Run in, the pressure is highest at the inner edge." If 0.106 MPa: "That is the even pressure of new faces." Otherwise: "p = W / (2π r_i (r_o − r_i))."
- `w60`: If 8000 N: "You used one pair. There are four." Otherwise: "W = M / (n_p μ R_f)."
- `p60`: If 0.133 MPa: "That is with the 1.5 kN spring. Use the new spring force." Otherwise: "The inner-edge pressure grows in step with W."

**Full solution.**
1. n_p = 3 + 2 − 1 = **4**.
2. Run in: R_f = (90 + 60)/2 = 75 mm. M = 4 × 0.10 × 1500 × 0.075 = **45.00 N·m**.
3. New: R_f = 76 mm. M = 4 × 0.10 × 1500 × 0.076 = **45.60 N·m**.
4. Greatest pressure run in: 1500/(2π × 0.060 × 0.030) = **0.133 MPa**, at the inner edge.
5. For 60 N·m: W = 60/(4 × 0.10 × 0.075) = **2000 N**. The inner-edge pressure is then **0.177 MPa**.

**After a right answer.** Four pairs let a light spring carry a useful torque. To raise the torque, the designer can raise the spring force, but the pressure rises with it. <!-- src: f04:L65 to L70, L267 to L269; ch:L118 to L120 -->

### F04-P005 (practice) A cone clutch from its mean radius
<!-- block: F04-P005; kind practice; method M5 -->
**Problem.** A cone clutch has a half-angle of 12.5°, a mean radius of 100 mm and a face 50 mm wide along the cone. A push of 600 N engages it; μ = 0.25. Find the end radii, the normal force on the face, the torque it can carry with run-in and with new faces, the torque of a flat pair with the same push and mean radius (run in), and how many times more the cone carries.

**Given.**
- β = 12.5°, R_m = 100 mm, b = 50 mm
- W = 600 N, μ = 0.25

**Find.** r_i, r_o; N; M under each assumption; the flat pair's M; the gain.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `ri` | Inner radius | mm | 94.59 | 2 | 0.05 mm + 0.2 % |
| `ro` | Outer radius | mm | 105.41 | 2 | 0.05 mm + 0.2 % |
| `norm` | Normal force | N | 2772 | 0 | 0.05 N + 1 % |
| `muw` | Torque, uniform wear | N·m | 69.30 | 2 | 0.005 N·m + 1 % |
| `mup` | Torque, uniform pressure | N·m | 69.37 | 2 | 0.005 N·m + 1 % |
| `flat` | Flat pair, uniform wear | N·m | 15.00 | 2 | 0.005 N·m + 1 % |
| `gain` | Cone torque divided by flat torque | - | 4.62 | 2 | 0.005 + 0.5 % |

**Hint 1.** The face rises (b/2) sin β on each side of the mean radius.

**Hint 2.** The cone presses with W / sin β. Its torque is a flat pair's torque divided by sin β.

**Feedback.**
- `ri`: If 75 mm: "The 50 mm runs along the tilted face. Only (b/2) sin β is measured from the mean radius." Otherwise: "r_i = R_m − (b/2) sin β."
- `ro`: If 125 mm: "The 50 mm runs along the tilted face. Only (b/2) sin β is measured from the mean radius." Otherwise: "r_o = R_m + (b/2) sin β."
- `norm`: If 129.9 N: "Divide by sin β, do not multiply." Otherwise: "N = W / sin β."
- `muw`: If 15.00 N·m: "That is the flat pair. Divide by sin β." If 3.25 N·m: "Divide by sin β, do not multiply." If 15.36 N·m: "Use sin β, the angle from the shaft, not cos β." Otherwise: "M = μ W R_f / sin β, with R_f = 100 mm."
- `mup`: If 15.01 N·m: "That is the flat pair. Divide by sin β." Otherwise: "Use the uniform-pressure friction radius, then divide by sin β."
- `flat`: If 69.30 N·m: "That is the cone. A flat pair has no sin β." Otherwise: "M = μ W R_f with R_f = 100 mm."
- `gain`: If 0.22: "That is sin β. The gain is 1 / sin β." Otherwise: "Divide the cone's torque by the flat pair's."

**Full solution.**
1. sin 12.5° = 0.21644. (b/2) sin β = 25 × 0.21644 = 5.41 mm. So r_i = **94.59 mm** and r_o = **105.41 mm**.
2. N = 600 / 0.21644 = **2772 N**.
3. Run in: R_f = 100.00 mm. M = μ W R_f / sin β = 0.25 × 600 × 0.100 / 0.21644 = **69.30 N·m**.
4. New: R_f = 100.10 mm, so M = **69.37 N·m**.
5. Flat pair, run in: 0.25 × 600 × 0.100 = **15.00 N·m**.
6. Gain: 69.30 / 15.00 = **4.62**.

**After a right answer.** The half-angle, 12.5°, is smaller than the friction angle, 14.0°. Whether this cone lets go by itself is not worked out here. The two assumptions nearly agree because the ring is narrow. <!-- src: f04:L72 to L78, L271 to L273; ch:L121 to L125 -->

### F04-P006 (practice) Rotors that are already turning
<!-- block: F04-P006; kind practice; method M6, M7 -->
**Problem.** A 0.8 kg·m² rotor at 120 rad/s is joined to a 2.4 kg·m² rotor at 30 rad/s, turning the same way, by a clutch carrying 90 N·m. (a) With no other torque, find the common speed, the slip time and the heat. (b) If the first rotor is held at 120 rad/s by its engine, find the slip time, the engine's work, the energy given to the second rotor and the heat.

**Given.**
- I₁ = 0.8 kg·m², ω₁ = 120 rad/s
- I₂ = 2.4 kg·m², ω₂ = 30 rad/s, M = 90 N·m

**Find.** ω_c, t, Q; then t, work, gain and Q with the first rotor held.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `wc` | Common speed | rad/s | 52.5 | 1 | 0.05 rad/s + 0.2 % |
| `t` | Slip time | s | 0.600 | 3 | 0.0005 s + 0.5 % |
| `q` | Heat | J | 2430 | 0 | 0.5 J + 1 % |
| `th` | Slip time, held | s | 2.400 | 3 | 0.0005 s + 0.5 % |
| `work` | Engine's work, held | J | 25920 | 0 | 0.5 J + 1 % |
| `gain` | Energy given to the second rotor | J | 16200 | 0 | 0.5 J + 1 % |
| `qh` | Heat, held | J | 9720 | 0 | 0.5 J + 1 % |

**Hint 1.** With no other torque, momentum before equals momentum after, and the heat is the kinetic energy lost.

**Hint 2.** With the engine held, only the second rotor speeds up, at M / I₂, from 30 rad/s to 120 rad/s.

**Feedback.**
- `wc`: If 75.0 rad/s: "That is the plain average. Weigh each speed by its moment of inertia." Otherwise: "ω_c = (I₁ω₁ + I₂ω₂)/(I₁ + I₂)."
- `t`: If 0.400 s: "That used the plain average speed. Use the common speed." Otherwise: "t = (ω_c − ω₂) / (M/I₂)."
- `q`: If 9720 J: "That is the held case. Here the first rotor slows down." Otherwise: "Heat = kinetic energy before minus after."
- `th`: If 3.200 s: "The second rotor already turns at 30 rad/s." If 0.600 s: "That is the free case." Otherwise: "t = I₂(ω₁ − ω₂)/M."
- `work`: If 16200 J: "That is what the second rotor gains. The engine also feeds the heat." Otherwise: "Work = M ω₁ t."
- `gain`: If 17280 J: "Subtract the energy the rotor already had." Otherwise: "Gain = ½ I₂ (ω₁² − ω₂²)."
- `qh`: If 8640 J: "The second rotor already had energy before the slip." If 2430 J: "That is the free case." Otherwise: "Heat = engine's work minus the rotor's gain."

**Full solution.**
1. Momentum: (0.8 × 120 + 2.4 × 30)/3.2 = 168/3.2 = **52.5 rad/s**.
2. The second rotor speeds up at 90/2.4 = 37.5 rad/s². t = (52.5 − 30)/37.5 = **0.600 s**.
3. Kinetic energy falls from 6840 J to 4410 J. Heat **2430 J**.
4. Held: t = 2.4 × (120 − 30)/90 = **2.400 s**.
5. Engine work 90 × 120 × 2.4 = **25920 J**. Rotor gain ½ × 2.4 × (120² − 30²) = **16200 J**. Heat **9720 J**.

**After a right answer.** Holding the engine at speed makes the slip four times as long and the heat four times as large here, because the load must be brought all the way up to 120 rad/s. <!-- src: f04:L80 to L84, L275 to L277; ch:L130, L131 -->

### F04-P007 (worked) A small cone clutch
<!-- block: F04-P007; kind worked; method M5, M3 -->
**Problem.** A small cone clutch has its face from 70 mm to 90 mm radius at a half-angle of 15°. A push of 400 N engages it; μ = 0.30; the speed is 1500 rev/min. (a) Find the normal force on the face and the torque it can carry with run-in and new faces. (b) The drive asks for 40 N·m. Does it hold? What push would it need (run in)? (c) How much would a flat pair of the same rings carry?

**Given.**
- β = 15°, r_i = 70 mm, r_o = 90 mm
- W = 400 N, μ = 0.30, n = 1500 rev/min, M_d = 40 N·m

**Find.** N; M under each assumption; the power; the state and the push needed; the flat pair's torque.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `norm` | Normal force | N | 1545 | 0 | 0.05 N + 1 % |
| `muw` | Torque, uniform wear | N·m | 37.09 | 2 | 0.005 N·m + 1 % |
| `mup` | Torque, uniform pressure | N·m | 37.28 | 2 | 0.005 N·m + 1 % |
| `pow` | Power at 1500 rev/min, uniform wear | kW | 5.83 | 2 | 0.5 W + 1 % |
| `state` | At 40 N·m | choice | Slips | - | exact |
| `wneed` | Push needed, run in | N | 431.4 | 1 | 0.05 N + 1 % |
| `flat` | Flat pair, uniform wear | N·m | 9.60 | 2 | 0.005 N·m + 1 % |

Options of `state`: Holds / On the point of slipping / Slips.

**Solution.**
1. **Normal force.** N = W / sin 15° = 400/0.25882 = **1545 N**, 3.86 times the push.
2. **Friction radius.** Run in: (90 + 70)/2 = 80 mm. New: 80.42 mm.
3. **Torque.** μ W R_f / sin β. Run in: 0.30 × 400 × 0.080 / 0.25882 = **37.09 N·m**. New: **37.28 N·m**.
4. **Power.** ω = 2π × 1500/60 = 157.1 rad/s. At the capacity, run in: **5.83 kW**.
5. **State.** 40 N·m is more than 37.09 N·m: it **slips**. New faces would slip too.
6. **Push needed.** W = 40 × 0.25882/(0.30 × 0.080) = **431.4 N**.
7. **Flat pair.** 0.30 × 400 × 0.080 = **9.60 N·m**. The cone carries 3.86 times as much with the same push.

**Meaning.** The half-angle, 15°, is smaller than the friction angle, 16.7°. Whether this cone lets go by itself is not worked out here. <!-- src: f04:L86 to L96, L279, L280 -->

### F04-P008 (practice) Size a clutch for 300 N·m
<!-- block: F04-P008; kind practice; method M4 -->
**Problem.** Size a single-plate clutch (two pairs) for 300 N·m with μ = 0.35. The greatest pressure is 0.15 MPa (run in), and the outer radius is 1.4 times the inner. Find the radii and the spring force.

**Given.**
- M = 300 N·m, n_p = 2, μ = 0.35
- p_max = 0.15 MPa, k = 1.4

**Find.** r_i, r_o, W.

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `ri` | Inner radius | mm | 98.2 | 1 | 0.05 mm + 0.2 % |
| `ro` | Outer radius | mm | 137.5 | 1 | 0.05 mm + 0.2 % |
| `w` | Spring force | N | 3636 | 0 | 0.05 N + 1 % |

**Hint 1.** M = n_p μ π p_max (k² − 1) r_i³, with k = r_o / r_i.

**Hint 2.** Then W = 2π p_max r_i (r_o − r_i).

**Feedback.**
- `ri`: If 123.7 mm: "You used one pair of faces. A single plate has two." Otherwise: "r_i³ = M / (n_p μ π p_max (k² − 1)), in metres and pascals."
- `ro`: If 173.2 mm: "You used one pair of faces. A single plate has two." Otherwise: "r_o = 1.4 r_i."
- `w`: If 4364 N: "That is the force for an even pressure. Run in, only the inner edge reaches the limit." If 5772 N: "You used one pair of faces." Otherwise: "W = 2π p_max r_i (r_o − r_i)."

**Full solution.**
1. k² − 1 = 1.4² − 1 = 0.96.
2. r_i³ = 300 / (2 × 0.35 × π × 150000 × 0.96) = 300 / 316673 = 0.00094735 m³. So r_i = **98.2 mm**.
3. r_o = 1.4 × r_i = **137.5 mm**.
4. W = 2π × 150000 × 0.098213 × 0.039285 = **3636 N**.

**After a right answer.** A higher torque, a larger ring and a bigger spring go together, as long as the faces stay at the same pressure. <!-- src: f04:L98, L99, L282, L283 -->

## 5. Assessment

<!-- block: F04-assessment.rules -->
Two questions for each objective, one at a time. Check your answer, ask for a hint, and try again as often as you like. A torque is accepted within 0.005 N·m plus 1 % of the answer, a force within 0.05 N plus 1 %, a power within 0.5 W plus 1 %, a pressure within 0.0005 MPa plus 0.5 %, a length within 0.05 mm plus 0.2 %, a speed within 0.05 rad/s plus 0.2 %, a time within 0.0005 s plus 0.5 %, and an energy within 0.5 J plus 1 %. A number of pairs must be exact. The printed answer is always accepted. A choice is marked on its own, apart from the numbers.

### F04-P101 (LO1)
<!-- block: F04-P101; kind item; lo LO1 -->
**Question.** A clutch pack has four discs on the engine shaft and three on the gearbox shaft, taking turns. The spring pushes with 2 kN. How many pairs of faces rub, and what force presses each pair?

**Given.**
- n₁ = 4, n₂ = 3, W = 2000 N

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `pairs` | Pairs of rubbing faces | - | 6 | 0 | exact |
| `force` | Force on each pair | N | 2000 | 0 | 0.05 N + 1 % |

**Hint 1.** Pairs = n₁ + n₂ − 1.

**Hint 2.** Take one disc on its own: what pushes on its two sides?

**Feedback.**
- `pairs`: If 7: "Count the places where faces of the two shafts touch, not the discs." Otherwise: "n₁ + n₂ − 1."
- `force`: If 333.3 N: "The force is not shared. Each disc passes the whole push on to the next, so every pair carries 2 kN." Otherwise: "The spring force passes through every pair."

**Short solution.** 4 + 3 − 1 = 6 pairs, each pressed with 2000 N. <!-- src: f04:L103 -->

### F04-P102 (LO1)
<!-- block: F04-P102; kind item; lo LO1 -->
**Question.** Two discs on each shaft take turns in a pack. The spring gives 1.5 kN, μ = 0.25 and the friction radius is 60 mm. How many pairs rub, and what torque can the clutch carry?

**Given.**
- n₁ = n₂ = 2, W = 1500 N, μ = 0.25, R_f = 60 mm

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `pairs` | Pairs of rubbing faces | - | 3 | 0 | exact |
| `m` | Torque it can carry | N·m | 67.50 | 2 | 0.005 N·m + 1 % |

**Hint 1.** Here n₁ = n₂ = 2.

**Hint 2.** M = n_p μ W R_f.

**Feedback.**
- `pairs`: If 4: "Two and two make three meeting places, not four." Otherwise: "n₁ + n₂ − 1."
- `m`: If 90.00 N·m: "Two and two make three meeting places, not four." If 22.50 N·m: "Each pair carries the whole spring force, so multiply by the number of pairs." Otherwise: "M = n_p μ W R_f."

**Short solution.** 3 pairs; 3 × 0.25 × 1500 × 0.060 = 67.50 N·m. <!-- src: f04:L105 -->

### F04-P103 (LO2)
<!-- block: F04-P103; kind item; lo LO2 -->
**Question.** A run-in single-plate clutch has rings from 100 mm to 150 mm radius, 4 kN of spring force and μ = 0.28. The engine gives 250 N·m at 3000 rev/min. What torque can the clutch carry, does it hold, and what power does it pass?

**Given.**
- r_i = 100 mm, r_o = 150 mm, W = 4000 N, μ = 0.28
- M_d = 250 N·m, n = 3000 rev/min

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `m` | Torque it can carry | N·m | 280.0 | 1 | 0.005 N·m + 1 % |
| `state` | With the engine's torque | choice | Holds | - | exact |
| `pow` | Power passed | kW | 78.54 | 2 | 0.5 W + 1 % |

Options of `state`: Holds / On the point of slipping / Slips.

**Hint 1.** Run in means uniform wear, so the friction radius is (r_o + r_i)/2. A single plate gives two pairs.

**Hint 2.** While it holds, the clutch passes the engine's torque: P = M_d ω.

**Feedback.**
- `m`: If 140.0 N·m: "A single plate has two pairs of faces." Otherwise: "M = n_p μ W R_f, with two pairs."
- `state`: If Slips: "Compare 250 N·m with what the clutch can carry, 280.0 N·m." Otherwise: "The engine asks for less than the clutch can carry."
- `pow`: If 87.96 kW: "That is the most it could pass. It passes what the engine gives, 250 N·m." If 750 kW: "Change rev/min to rad/s with 2π/60 before you multiply." Otherwise: "P = M_d ω."

**Short solution.** R_f = 125 mm; M = 2 × 0.28 × 4000 × 0.125 = 280.0 N·m, which is more than 250, so it holds; ω = 314.2 rad/s; P = 250 × 314.2 = 78.54 kW. <!-- src: f04:L107 to L109, L113, L285 -->

### F04-P104 (LO2)
<!-- block: F04-P104; kind item; lo LO2 -->
**Question.** A new single-plate clutch has rings from 90 mm to 140 mm radius and μ = 0.32. What spring force lets it carry 300 N·m?

**Given.**
- r_i = 90 mm, r_o = 140 mm, μ = 0.32, M = 300 N·m

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `w` | Spring force | N | 4013 | 0 | 0.05 N + 1 % |

**Hint 1.** New faces: use the uniform-pressure friction radius.

**Hint 2.** W = M / (n_p μ R_f), with two pairs.

**Feedback.**
- `w`: If 4076 N: "That is for run-in faces (uniform wear). New faces press evenly: use uniform pressure." If 8026 N: "A single plate has two pairs of faces." Otherwise: "Find R_f for uniform pressure, then W = M / (2 μ R_f)."

**Short solution.** R_f = 116.81 mm; W = 300 / (2 × 0.32 × 0.11681) = 4013 N. <!-- src: f04:L117 to L121 -->

### F04-P105 (LO3)
<!-- block: F04-P105; kind item; lo LO3 -->
**Question.** A new cone clutch has its face from 110 mm to 130 mm radius at a half-angle of 20°. It is pushed in with 500 N; μ = 0.30. Find the normal force on the face and the torque it can carry.

**Given.**
- r_i = 110 mm, r_o = 130 mm, β = 20°, W = 500 N, μ = 0.30

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `norm` | Normal force | N | 1462 | 0 | 0.05 N + 1 % |
| `m` | Torque it can carry | N·m | 52.75 | 2 | 0.005 N·m + 1 % |

**Hint 1.** Normal force = W / sin β.

**Hint 2.** Torque = μ W R_f / sin β, with the uniform-pressure friction radius.

**Feedback.**
- `norm`: If 171.0 N: "Divide by sin β, do not multiply." If 532.1 N: "Use sin β, the angle from the shaft, not cos β." Otherwise: "N = W / sin β."
- `m`: If 18.04 N·m: "That is a flat pair. The cone presses harder than its push: divide by sin β." If 6.17 N·m: "Divide by sin β, do not multiply." If 19.20 N·m: "Use sin β, the angle from the shaft, not cos β." Otherwise: "M = μ W R_f / sin β."

**Short solution.** N = 500 / sin 20° = 1462 N; R_f = 120.28 mm; M = 0.30 × 1461.9 × 0.12028 = 52.75 N·m. <!-- src: f04:L124 to L128, L286 -->

### F04-P106 (LO3)
<!-- block: F04-P106; kind item; lo LO3 -->
**Question.** A cone clutch of half-angle 15° is held in with 300 N. A flat single pair with the same rings and μ is to carry the same torque. What push does the flat pair need, and why does the cone need less?

**Given.**
- β = 15°, W = 300 N (cone)

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `flatw` | Push for the flat pair | N | 1159 | 0 | 0.05 N + 1 % |
| `why` | Why the cone needs less | choice | Its faces press with W / sin β, more than its push | - | exact |

Options of `why`: Its faces press with W / sin β, more than its push / It has a larger rubbing area / It has two pairs of rubbing faces.

**Hint 1.** The cone's torque is a flat pair's divided by sin β.

**Hint 2.** So the flat pair needs a push of W / sin β.

**Feedback.**
- `flatw`: If 77.6 N: "The flat pair needs more push, not less: divide by sin β." Otherwise: "Flat push = W / sin β."
- `why`: If It has a larger rubbing area: "The area does not set the torque; the wedge raises the normal force." If It has two pairs of rubbing faces: "A cone clutch has one pair." Otherwise: "Think about the force at right angles to the face."

**Short solution.** 300 / sin 15° = 1159 N, which is 3.86 times the cone's push. The cone's faces press with W / sin β. <!-- src: f04:L130 -->

### F04-P107 (LO4)
<!-- block: F04-P107; kind item; lo LO4 -->
**Question.** A 0.4 kg·m² rotor at 200 rad/s is joined to a 1.2 kg·m² rotor at 40 rad/s by a clutch carrying 100 N·m, with no other torque. Find the common speed, the slip time and the heat.

**Given.**
- I₁ = 0.4 kg·m², ω₁ = 200 rad/s
- I₂ = 1.2 kg·m², ω₂ = 40 rad/s, M = 100 N·m

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `wc` | Common speed | rad/s | 80.0 | 1 | 0.05 rad/s + 0.2 % |
| `t` | Slip time | s | 0.480 | 3 | 0.0005 s + 0.5 % |
| `q` | Heat | J | 3840 | 0 | 0.5 J + 1 % |

**Hint 1.** Momentum: (I₁ω₁ + I₂ω₂)/(I₁ + I₂).

**Hint 2.** Heat = kinetic energy before minus after.

**Feedback.**
- `wc`: If 120.0 rad/s: "The common speed is not the mean of the speeds; it is weighted by the inertias." Otherwise: "Keep the total momentum the same."
- `t`: If 0.320 s: "That used the mean of the speeds. Use the common speed." Otherwise: "Time = change of speed of one rotor ÷ (M / I of that rotor)."
- `q`: If 6720 J: "Part of the faster rotor's lost energy goes to the slower one. The heat is the total kinetic energy lost." Otherwise: "Kinetic energy before minus after, both rotors."

**Short solution.** ω_c = 128/1.6 = 80.0 rad/s; t = 0.4 × (200 − 80)/100 = 0.480 s; kinetic energy falls from 8960 J to 5120 J, so 3840 J is heat. <!-- src: f04:L132 to L135, L287 -->

### F04-P108 (LO4)
<!-- block: F04-P108; kind item; lo LO4 -->
**Question.** An engine holds its side at 150 rad/s while a clutch carrying 150 N·m speeds up a 2 kg·m² load from rest. How long does it slip, how much work does the engine do, and how much energy becomes heat?

**Given.**
- ω₁ = 150 rad/s (held), I₂ = 2 kg·m², ω₂ = 0, M = 150 N·m

**Answer fields.**

| Field | Label | Unit | Expected | Decimals | Tolerance |
|---|---|---|---|---|---|
| `t` | Slip time | s | 2.000 | 3 | 0.0005 s + 0.5 % |
| `work` | Engine's work | J | 45000 | 0 | 0.5 J + 1 % |
| `q` | Heat | J | 22500 | 0 | 0.5 J + 1 % |

**Hint 1.** Only the load speeds up, at M / I₂.

**Hint 2.** Engine work = M ω₁ t; heat = work minus the energy the load gains.

**Feedback.**
- `t`: Otherwise: "The load speeds up at M / I₂ until it reaches 150 rad/s."
- `work`: If 22500 J: "That is what the load gains. The engine also feeds the heat." Otherwise: "Work = M ω₁ t."
- `q`: If 0 J: "The engine keeps its speed, but the faces still slide for 2 s: half its work becomes heat." If 45000 J: "Half of the work goes into the load's motion." Otherwise: "Heat = engine's work minus the load's gain."

**Short solution.** The load speeds up at 75 rad/s², so t = 2.000 s; work = 150 × 150 × 2 = 45000 J; the load gains 22500 J, and 22500 J is heat. <!-- src: f04:L138, L288 -->

## 6. Recap

<!-- block: F04-summary.ideas -->
**Take-away.** A clutch carries n_p × μ × W × the friction radius. While it slips, the missing energy is heat.

Key ideas:
- Faces rub wherever an engine-side part touches a gearbox-side part: n₁ + n₂ − 1 pairs.
- Every pair carries the whole spring force.
- The clutch holds while the engine asks for less than it can carry.
- The pressure limit and the ratio of the radii fix the size for a torque.
- A cone presses its faces with W / sin β, so it carries more.
- A slipping clutch turns energy into heat, however gently it is let in.

<!-- block: F04-summary.formulas -->
| Quantity | Formula | Condition |
|---|---|---|
| Pairs | n_p = n₁ + n₂ − 1 | discs taking turns; a single plate gives 2 |
| Force on each pair | W, the whole spring force | discs free to slide on their shafts |
| Capacity | M = n_p μ W R_f | R_f: uniform wear (r_o + r_i)/2; uniform pressure (2/3)(r_o³ − r_i³)/(r_o² − r_i²) |
| State | holds if M_d < M; on the point of slipping if equal; slips if more | clutch engaged |
| Spring force for a torque | W = M / (n_p μ R_f) | — |
| Power | P = M ω, ω = 2π n / 60 | while it holds |
| Sizing | M = n_p μ π p_max r_i (r_o² − r_i²) | uniform wear; p_max at the inner edge |
| Cone | M = μ W R_f / sin β; normal force W / sin β | engaged cone; one pair |
| Slip, both free | ω_c = (I₁ω₁ + I₂ω₂)/(I₁ + I₂); t = I₁I₂(ω₁ − ω₂)/((I₁ + I₂)M); heat ½ (I₁I₂/(I₁ + I₂))(ω₁ − ω₂)² | no other torque |
| Slip, engine held | t = I₂(ω₁ − ω₂)/M; heat ½ I₂(ω₁ − ω₂)² | engine keeps ω₁ |

This table and the take-away make the printable sheet.

<!-- block: F04-summary.mistakes -->
| Wrong idea | Right idea |
|---|---|
| The spring force is shared between the plates (M-a) | Every pair carries the whole force |
| A single plate has one rubbing face (M-b) | It is gripped on both sides: two pairs |
| A cone carries more because it has more area (M-c) | The wedge raises the normal force to W / sin β |
| No energy is lost if the clutch is let in smoothly (M-d) | A gentle slip takes longer, but the heat is the same |
| The torque depends on the speed (M-e) | The capacity does not; the power does |

<!-- block: F04-summary.limits -->
The two pressure laws are ideals, and a real face lies between them. One coefficient of friction is used, at rest and sliding and at every speed. The cone is taken as already engaged; the force to push it in and whether it lets go are not worked out. The friction torque is constant while the clutch slips. Nothing is said about temperature, wear or lining life. The coefficients are teaching values.

<!-- block: F04-summary.recall -->
- **LO1.** A pack has four discs on one shaft and three on the other. How many pairs rub? Answer: 6. <!-- src: f04:L103 -->
- **LO2.** The preset (two pairs, 3200 N, μ = 0.30, friction radius 100 mm) is asked for 250 N·m. What does it do? Answer: it can carry 192.0 N·m, so it slips. <!-- src: f04:L7, L8 -->
- **LO3.** What is the gain of a cone of half-angle 30° over a flat pair? Answer: 1 / sin 30° = 2. <!-- src: f04:L40 -->
- **LO4.** A load starts from rest and the engine holds its speed. How does the heat compare with the energy the load gains? Answer: they are equal. <!-- src: f04:L63 -->

<!-- block: F04-summary.next -->
- Next: **Belt geometry and speed ratio** (F05). Status: the lesson is not yet available.
- Back: **Pivot and collar bearings** (F03), where the friction radius comes from, and **Friction and inclined plane** (F01), for the friction states.
