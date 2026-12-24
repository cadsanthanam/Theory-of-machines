<!--
C03 Translating cam profiles: lesson manuscript. Draft for faculty review. It follows SSOT.md revision 0.3, sections 3.1 to 3.8.
Every number comes from reference/c03_reference_output.txt (c03) or chapters/CH04-cams/reference/ch04_reference_output.txt (ch04).

Comments like this one, and the block markers, are not learner text. Each block starts with <!-- block: ID kind: ... -->.
Inside a problem, "answer:" gives the value the check accepts, and "slip:" gives a wrong answer with its feedback.
"Figure brief" says what to draw; "Text alternative" is what a screen reader hears.
Conventions on every screen: the cam turns anticlockwise; stations are stepped off clockwise; displacement is measured
upward from the follower's lowest position; "right" and "left" are the side of the follower's line from the cam centre.
-->

# Translating cam profiles

<!-- block: C03-OV kind: overview -->

## Overview

**Question.** The follower must rise, wait, come back and wait. What shape of cam does that, and why does the same motion need three different cams for a knife edge, a roller and a flat face?

A cam that lifts a pusher on a packaging line is cut from a drawing of its outline. The motion decides most of that drawing. The tip of the follower decides the rest.

**Figure brief.** The preset cam with a roller follower beside its displacement diagram, one dot on both. Caption: "The follower rises 20 mm, waits, comes back and waits. This is the cam that does it for a roller of 10 mm."

**Text alternative.** A cam with a roller resting on top of it, next to a graph of the follower's height that climbs, stays level, falls and stays level.

**What you need already.** In *Cam and follower basics* you met the base circle, the prime circle and the pitch curve. In *Follower motion laws* you chose how the follower should move. Here you find the cam that makes it move that way. <!-- links: C01, C02 -->

**What you will be able to do.**
1. Draw the pitch curve of a follower that moves in a straight line, with its line through the cam centre or to one side.
2. Get the cam from the pitch curve for a knife edge, a roller and a flat face.
3. Find the pressure angle, say where it is largest, and what moving the follower's line does to it.
4. For a flat face, find how wide it must be and whether it can follow the cam at all.

**Primary action:** Start the experiment. Secondary link: Concepts.

---

## Scope and symbols

<!-- block: C03-SC kind: scope -->

The follower moves up and down on a straight line. The cam turns anticlockwise. The parts are perfect and always touch. Nothing here shows forces, springs, wear or how the cam is cut. A follower that swings on an arm is in *Oscillating roller cam*.
<!-- status: draft content, faculty review pending -->

| Symbol | Meaning | Unit |
|---|---|---|
| θ | Cam angle, from the start of the rise | degrees or rad |
| h | Lift: how far the follower travels | mm |
| s | Displacement above the lowest position | mm |
| s′ | Slope of the displacement: change of s per radian of cam turn | mm/rad |
| s″ | Change of s′ per radian | mm/rad² |
| Rb | Radius of the base circle | mm |
| Rr | Radius of the roller | mm |
| Rp | Radius of the prime circle, Rb + Rr for a roller, Rb for a knife edge | mm |
| e | How far the follower's line is from the cam centre, positive to the right | mm |
| d | Height of the trace point at zero lift: √(Rp² − e²) | mm |
| φ | Pressure angle | degrees |
| ρ | For a flat face, the radius of the cam outline at the touching point | mm |

---

## Concepts

<!-- block: C03-C1 kind: concept -->

### Hold the cam, carry the follower

**Gist.** To find the cam, stop it and take the follower round it the other way.

**Body.** Turning the cam anticlockwise under a fixed follower gives the same motion as keeping the cam still and carrying the follower round it clockwise. Every position of the follower is then drawn on one still cam. Each of these positions is called a station.

**Figure brief.** The still cam with four follower positions drawn round it, 90° apart, and an arrow showing the clockwise direction.

**Text alternative.** One cam outline with the follower drawn at four places round it.

**Check (unmarked).** The cam turns anticlockwise. Which way round do the stations go on the drawing?
- Options: clockwise. / anticlockwise. / it does not matter.
- Answer: clockwise.
- Replies:
  - clockwise: "Right. The follower is carried against the turning."
  - anticlockwise: "That is the way the cam turns. On the held cam the follower goes the other way."
  - does not matter: "It does. The other way round draws the mirror image of the cam."

<!-- block: C03-C2 kind: concept -->

### The pitch curve, in line

**Gist.** Step off the displacement along lines from the centre.

**Body.** Draw station lines every 30°, clockwise from the start line. On each one the roller's centre (the trace point) is at distance Rp + s from the cam centre. For the preset that is 40 mm while the follower waits at the bottom and 60 mm while it waits at the top. Join the twelve points: that curve is the pitch curve.

**Figure brief.** Twelve station lines, numbered every 30°, with the twelve points and the smooth curve through them.

**Text alternative.** A clock face of twelve lines with one point on each, joined into a closed curve that bulges where the follower is high.

**Check (unmarked).** At 60° the displacement is 10 mm. How far from the centre is the point?
- Options: 50 mm. / 40 mm. / 10 mm.
- Answer: 50 mm.
- Replies:
  - 50 mm: "Right: 40 mm of prime circle and 10 mm of lift."
  - 40 mm: "That is the prime circle. Add the displacement."
  - 10 mm: "That is only the lift. It is measured from the prime circle."

<!-- source: c03 L12 to L23 -->

<!-- block: C03-C3 kind: concept -->

### The pitch curve, offset

**Gist.** The follower's line touches a small circle. Step off along that line, not along the radius.

**Body.** When the follower's line misses the centre by e, it always touches a circle of radius e about the centre, the offset circle. At each station draw the line that touches the offset circle. Find where it meets the prime circle. From there, step the displacement s further out along the same line. The distance d from the touching point of the offset circle to the prime circle is √(Rp² − e²).

**Figure brief.** The offset circle, the prime circle, one tangent line at a station, the meeting point with the prime circle and the step of s beyond it.

**Text alternative.** A small circle, a larger circle and a line touching the small one, with a short step marked outward along the line.

**Check (unmarked).** With an offset follower, is each step along the radius of the cam?
- Options: no. / yes.
- Answer: no.
- Replies:
  - no: "Right. It is along the follower's line, which touches the offset circle."
  - yes: "A radius goes through the centre. The follower's line misses it."

<!-- block: C03-C4 kind: concept -->

### From pitch curve to cam

**Gist.** The tip of the follower decides the cam.

**Body.**
- **Knife edge.** The tip is the trace point, so the cam is the pitch curve itself.
- **Roller.** Draw a roller circle at every point of the pitch curve. The cam is the curve that touches them all from inside. It touches each circle along the line at right angles to the pitch curve, so it is not the pitch curve moved straight in toward the centre.
- **Flat face.** Draw the face at every station. The cam is the curve that touches every face line.

**More.** The roller's touching point is one roller radius from the trace point, along the pitch curve's inward normal (the normal is the line at right angles to the curve there; inward means toward the cam). For a follower on a straight line, the normal at the trace point passes through a point that is s′ to the side of the cam centre, on the line through the centre at right angles to the follower's line. A knife edge on a base circle of 40 mm and a roller of 10 mm on a base circle of 30 mm share one pitch curve. For the preset at 30°, the cam is 9.62 mm inside the roller's centre, measured from the cam centre, not 10 mm.

**Figure brief.** The three cams for one motion, side by side, each with its follower.

**Text alternative.** Three cam outlines: the pointed tip follows the outer curve; the roller cam lies inside it; the flat face cam touches lines along its top.

**Check (unmarked).** Is the roller cam 10 mm inside the pitch curve measured along the radius?
- Options: no. / yes.
- Answer: no.
- Replies:
  - no: "Right. It is 10 mm away along the normal, which differs from the radius on the rise and return."
  - yes: "Only where the pitch curve is a circle about the centre, in the waits."

<!-- source: c03 L28, L34 -->

<!-- block: C03-C5 kind: concept -->

### The pressure angle

**Gist.** The angle between the cam's push and the way the follower can move.

**Body.** The cam pushes the follower along the line at right angles to the cam where they touch. The pressure angle φ is the angle between that push and the follower's line of travel. The larger it is, the more the cam pushes the follower sideways.

tan φ = (s′ − e)/(d + s). With the follower's line through the centre: tan φ = s′/(Rp + s).

Moving the line to the right lowers the angle on the rise and raises it on the return. Past a point, more offset stops helping the rise, because the push leans even while the follower waits.

**More.** The angle is counted positive when the push leans to the left. A flat face set at right angles to its line has a pressure angle of zero everywhere.

**Figure brief.** The preset cam at 52°, with the line of the push, the line of travel and the angle between them.

**Text alternative.** A roller on a cam, two lines through the touching point, and the small angle between them.

**Check (unmarked).** On the preset, which stroke has the larger pressure angle?
- Options: the return. / the rise. / they are equal.
- Answer: the return.
- Replies:
  - return: "Right. The return takes a smaller cam angle, so the slope s′ is larger."
  - rise: "The rise is slower, over 120°, so its slope is smaller."
  - equal: "They have the same lift but different cam angles."

<!-- source: c03 L58 to L62 -->

<!-- block: C03-C6 kind: concept -->

### The flat face

**Gist.** A flat face touches the cam to one side of its centre line.

**Body.** The touching point is s′, the slope of the displacement diagram, to the side of the cam centre. Measured from the follower's line it is s′ − e to the side; when the line passes through the cam centre (e = 0) that is just s′. On the rise it touches on one side and on the return on the other, so the face must be wide enough for both:

width = largest s′ − most negative s′.

The cam outline at the touching point has radius ρ = Rb + s + s″. If the base circle is too small, ρ becomes negative, the curve the face needs turns back on itself, and no flat face can follow it.

**Figure brief.** The face touching the cam at 60° (to the right) and at 225° (to the left); beside them a looped outline marked "cannot be followed".

**Text alternative.** A flat plate on a cam, touching it right of centre in one picture and left of centre in the other; a third picture shows a cam edge crossing over itself.

**Check (unmarked).** Does moving the follower's stem sideways change a flat face cam?
- Options: no. / yes.
- Answer: no.
- Replies:
  - no: "Right. The face line is the same, so the cam is the same. Only the stem's place on the face changes."
  - yes: "The face touches the same points on the cam wherever its stem is."

<!-- source: c03 L53, L54 -->

<!-- block: C03-C7 kind: concept -->

### What this lab leaves out

**Gist.** This is the shape of a perfect cam for a perfect follower that always touches it.

**Body.** Nothing here shows forces, springs, wear or how the cam is cut.

---

## Experiment

<!-- block: C03-EX kind: experiment-stage -->

**The stage.** On the left, the cam and its follower, drawn true to shape with a scale bar. On the right, the displacement diagram. One dot ties the two.

**Entry state.** Activity 1, paused, θ = 0: the preset motion (lift 20 mm; rise 120° simple harmonic, dwell 60°, return 90° simple harmonic, dwell 90°), a roller of 10 mm on a base circle of 30 mm, the follower's line through the centre.

**Controls.** Play/Pause (one turn in 6 s), Reset this, the activity's action, More, Next. Drag the cam to turn it; arrow keys 5°, Page Up and Page Down 30°, step buttons 1°.

**Figure brief.** The four curves in four line styles with names: base circle thin solid, prime circle thin dashed, pitch curve dotted, cam thick solid. The offset circle thin dash-dot when the line misses the centre. A part of a cam that turns back is dotted in the warning colour and labelled "cannot be followed".

**Text alternative.** The cam turns with its follower above it. The base circle, the prime circle, the pitch curve and the cam outline are drawn round the cam centre, each in its own line style, with the small offset circle when the follower's line misses the centre. A part of the cam that cannot be followed is dotted and labelled. The table in More gives, every 30°, the displacement, the distance of the trace point from the centre, the pressure angle and the cam point.

<!-- block: C03-A001 kind: activity -->

### Carry the follower round

**Instruction.** Press Hold the cam, then step the follower round.

**Steps.**
1. Press Hold the cam. The cam stops and the follower is carried round clockwise.
2. Step through the twelve stations, 30° at a time.

**What to observe.** "The twelve dots are the pitch curve: 40 mm from the centre on the low dwell and 60 mm on the high one."

**Done when.** All twelve stations have been visited.

**More.** The station table, and the turning view and the held view side by side.

<!-- source: c03 L12 to L23; leads to: C03-P101 -->

<!-- block: C03-A002 kind: activity -->

### From pitch curve to cam

**Instruction.** Choose the follower's tip, then press Show the cam.

**Steps.**
1. Choose a knife edge (base circle 40 mm), a roller of 10 mm (base circle 30 mm) or a flat face (base circle 30 mm). The first two share one pitch curve.
2. Press Show the cam. You may first place your own points with the construction tools.

**What to observe.**
- Knife edge: "For a knife edge the cam is the pitch curve itself."
- Roller: "The cam touches every roller circle from inside, along the line at right angles to the pitch curve. At 30° it is 9.62 mm inside the roller's centre measured from the cam centre, not 10 mm."
- Flat face: "The cam touches the face up to 15.00 mm to one side and 20.00 mm to the other, so the face must be 35.00 mm wide."

**Done when.** The cam has been shown for two tips.

**More.** The flat face with a smaller base circle: 30, 20 or 15 mm. At 20 mm: "The cam comes to a sharp point at 180°. The follower can still follow it, but only just." At 15 mm: "A flat face cannot follow this cam. Between 180° and 197° the curve it needs turns back on itself, because the base circle is too small for this motion. The base circle must be larger than 20 mm."

<!-- source: c03 L28, L49, L198 to L207; leads to: C03-P103, C03-P107 -->

<!-- block: C03-A003 kind: activity -->

### Watch the pressure angle

**Optional guess (unmarked).** Which stroke will push the follower further sideways?

**Instruction.** Turn the cam and watch the angle between the push and the follower's travel.

**Steps.**
1. Turn the cam through the rise and the return.
2. Choose another position of the follower's line: 5 mm left, in line, 5 mm right.

**What to observe.**
- In line: "The angle reaches 17.0° on the rise and 22.2° on the quicker return."
- 5 mm right: "The rise drops to 11.5° and the return grows to 27.3°. Moving the line helps one stroke and hurts the other."
- 5 mm left: "The rise grows to 22.5° and the return drops to 17.0°."
- With the line off centre, in a wait: "Even at rest the push is off the follower's line: 7.2° in the low wait and 4.8° in the high wait."

**Done when.** The cam has been turned through both strokes for two follower lines.

**More.** The pressure angle plot, and the table for 10 mm on each side.

<!-- source: c03 L58 to L62; leads to: C03-P106 -->

---

## Solved problems

The cam turns anticlockwise and the stations are 30° apart. Each problem with a drawing can be done twice: with the construction tools and by calculation. Worked problems show one step at a time. Practice problems start empty: check each answer, ask for hints one at a time, and see the solution only when you ask.

**Answer rule.** An answer is accepted within 1 percent of the value plus a small margin: 0.02 mm for a length and 0.2° for a pressure angle. A cam angle within 0.5°. A "largest" pressure angle, and any box marked size, takes no sign. The value printed in the solution is always accepted.

<!-- block: C03-P001 kind: worked -->

### A roller cam in line

**Given.** Base circle 30 mm, roller 10 mm, lift 20 mm; rise 120° simple harmonic, dwell 60°, return 90° simple harmonic, dwell 90°; follower's line through the centre.

**Find.** The pitch curve and the cam at the stations, the pressure angle, and its largest value on each stroke (found by trying angles in the lab).

**Figure brief.** Base circle, prime circle, twelve station lines stepped clockwise from the start line.

**Text alternative.** A base circle of radius 30 mm and a prime circle of radius 40 mm about the cam centre, with twelve station lines every 30°, numbered clockwise from the start line, which points straight up.

**Steps.**
1. Prime circle radius Rp = 30 + 10 = 40 mm. In line, d = Rp = 40 mm.
2. At 30°, the rise is a quarter done: s = 2.93 mm and s′ = 10.61 mm/rad.
3. Hold the cam. The station line is 30° clockwise from the start line. The trace point is 40 + 2.93 = 42.93 mm along it: (21.46, 37.18) mm in the cam's axes (axes drawn on the cam, which lie along the fixed ones, x to the right and y up, at the start).
4. Do every station the same way. Distances from the centre: 40.00, 42.93, 50.00, 57.07, 60.00, 60.00, 60.00, 55.00, 45.00, 40.00, 40.00, 40.00 mm.
5. Pressure angle at 30°: tan φ = 10.61/42.93, so φ = 13.9°, the push leaning left. At 60°: tan φ = 15.00/50.00, φ = 16.7°.
6. The touching point at 30°, first in the fixed axes. The trace point is straight above the centre at (0, 42.93) mm. The normal passes through (s′, 0) = (10.61, 0), which is 44.22 mm away, so the unit step along the normal is (0.240, −0.971). The touching point is 10 mm along it: (0, 42.93) + 10 × (0.240, −0.971) = (2.40, 33.22) mm. To draw it on the held cam, which has turned 30° anticlockwise, turn the point 30° clockwise: (18.69, 27.57) mm in the cam's axes. Either way it is 33.31 mm from the centre.
7. A check on a tempting shortcut: 42.93 − 10 = 32.93 mm along the radius is not on the cam. The cam is 9.62 mm inside the trace point measured from the centre.
8. Trying more angles, the largest pressure angle is 17.0° at 52.3° on the rise and 22.2° at 230.8° on the return.
9. A knife edge on the same base circle (Rp = 30 mm) has its pitch curve as the cam; its angles grow to 21.2° and 27.3°, because the trace point is closer to the centre.

**Results.**
- distances from the centre at 0°, 30°, 60°, 90°: answer: 40.00 mm; answer: 42.93 mm; answer: 50.00 mm; answer: 57.07 mm
- cam distance at 30°: answer: 33.31 mm
- pressure angle at 30°: answer: 13.9°
- pressure angle at 60°: answer: 16.7°
- largest on the rise (size): answer: 17.0° at answer: 52.3°
- largest on the return (size): answer: 22.2° at answer: 230.8°

<!-- source: c03 L10 to L33 -->

<!-- block: C03-P002 kind: worked -->

### A flat face cam

**Given.** The same motion, a flat face, base circle 30 mm.

**Find.** Where the face touches, the least width of face, and the radius of the cam outline.

**Steps.**
1. The face is Rb + s above the centre and touches the cam s′ to the right of the follower's line, because here the line passes through the cam centre (off centre it would be s′ − e).
2. On the rise s′ is 0, 10.61, 15.00 and 10.61 mm/rad at 0°, 30°, 60° and 90°: the touching point moves up to 15.00 mm to the right. On the return s′ = −17.32 mm/rad at 210° and 240°, and −20.00 at 225°: up to 20.00 mm to the left.
3. Width at least 15.00 + 20.00 = 35.00 mm.
4. Radius ρ = Rb + s + s″: at 0° 30 + 0 + 22.50 = 52.50 mm; at 60° 30 + 10 + 0 = 40.00 mm; just after 180° 30 + 20 − 40 = 10.00 mm; at 210° 25.00 mm; at 240° 55.00 mm.
5. The least is 10.00 mm, above zero: the face can follow. With a base circle of 20 mm the cam would come to a point; any smaller and the face could not follow.

**Results.**
- furthest right: answer: 15.00 mm
- furthest left: answer: 20.00 mm
- least width: answer: 35.00 mm
- ρ at 0°: answer: 52.50 mm; at 60°: answer: 40.00 mm
- least ρ: answer: 10.00 mm

<!-- source: c03 L35 to L52 -->

<!-- block: C03-P003 kind: practice -->

### An offset roller

**Given.** Base circle 25 mm, roller 8 mm, follower's line 8 mm to the right; lift 30 mm; rise 150° uniform acceleration and retardation, dwell 30°, return 120° simple harmonic, dwell 60°.

**Find.** The prime radius and start height; the pressure angle at 60°, at 240°, and in each wait; and the largest on each stroke (found by trying angles in the lab).

**Fields.**
- prime radius: answer: 33.00 mm
- start height d: answer: 32.02 mm
- φ at 60°: answer: 13.9°
- φ at 240° (with sign, positive leans left): answer: −33.0°
  - slip: 17.1. "On the return s′ is negative, so s′ − e is −30.5, not −14.5."
- φ on the low dwell: answer: −14.0°
  - slip: 0. "With the line off centre the push leans even at rest."
- φ on the high dwell: answer: −7.4°
- largest on the rise (size): answer: 17.6° at answer: 75°
- largest on the return (size): answer: 34.9° at answer: 256.6°

**Hints, one at a time.**
1. "d = √(Rp² − e²)."
2. "Step off along the line that touches the 8 mm circle."
3. "tan φ = (s′ − e)/(d + s)."

**Solution.**
1. Rp = 33 mm, d = √(33² − 8²) = 32.02 mm.
2. At 60°, u = 60/150 = 0.4, in the first half of the rise: s = 2u²h = 9.60 mm and s′ = 4uh/β = 18.33 mm/rad, with β = 2.618 rad. tan φ = (18.33 − 8)/(32.02 + 9.60), φ = 13.9°.
3. At 240°, half way down the return, u = (240 − 180)/120 = 0.5: s = h(1 + cos πu)/2 = 15.00 mm and s′ = −(πh/(2β)) sin πu = −22.50 mm/rad, with β = 2.094 rad. tan φ = (−22.50 − 8)/47.02, φ = −33.0° (leans right).
4. Low dwell: tan φ = −8/32.02, φ = −14.0°. High dwell: tan φ = −8/62.02, φ = −7.4°.
5. Largest: 17.6° at 75° on the rise, half way, where s″ changes sign; 34.9° at 256.6° on the return, both found by trying angles in the lab.
6. The return angle is above 30°. *Cam design constraints* takes that up.

<!-- source: c03 L84 to L101 -->

<!-- block: C03-P004 kind: practice -->

### A knife edge and a sudden change of speed

**Given.** Knife edge in line, base circle 20 mm; lift 25 mm; rise 90° uniform velocity, dwell 90°, return 120° simple harmonic, dwell 60°.

**Find.** The cam's distance from the centre at the stations; the pressure angle at 0°, 30°, 60° and just before 90°; and the largest pressure angle on the return with its cam angle (found by trying angles in the lab).

**Fields.**
- distance at 30°: answer: 28.33 mm
- distance at 60°: answer: 36.67 mm
- φ just after 0°: answer: 38.5°
- φ at 30°: answer: 29.3°
- φ at 60°: answer: 23.5°
- φ just before 90°: answer: 19.5°
  - slip: 38.5. "Just before 90° the follower is 45 mm from the centre, so the angle is smaller."
- largest on the return (size): answer: 32.0° at answer: 255.1°

**Hints, one at a time.**
1. "For a knife edge Rp = Rb."
2. "On the rise s′ = h/β everywhere."
3. "At 0° and 90° the speed changes suddenly: give the value on each side."

**Solution.**
1. Distances from the centre are 20 + s.
2. s′ = 25/(π/2) = 15.92 mm/rad on the rise.
3. φ: at 0° it jumps from 0° (waiting) to tan φ = 15.92/20, 38.5°; at 30°, 15.92/28.33, 29.3°; at 60°, 23.5°; just before 90°, 15.92/45, 19.5°, then 0°.
4. Largest on the return 32.0° at 255.1°, found by trying angles in the lab.

<!-- source: c03 L102 to L119 -->

<!-- block: C03-P005 kind: worked -->

### Moving the follower's line

**Given.** The preset motion, roller 10 mm on a base circle of 30 mm, follower's line 5 mm to the right.

**Find.** The trace point at 60° and the pressure angles.

**Steps.**
1. Rp = 40 mm, d = √(40² − 5²) = 39.69 mm.
2. Draw the offset circle, radius 5 mm. At the station for 60° the follower's line touches it at (2.50, −4.33) mm.
3. Along that line the prime circle is 39.69 mm on. Step off s = 10.00 mm beyond it: 49.69 mm along the line, 49.94 mm from the centre.
4. Pressure angle at 60°: tan φ = (15.00 − 5)/(39.69 + 10.00), φ = 11.4°. The offset has lowered it from 16.7°.
5. On the low dwell: tan φ = −5/39.69, φ = −7.2°: the push leans right even at rest.
6. Largest values: 11.5° on the rise and 27.3° on the return, against 17.0° and 22.2° in line. Moving the line 10 mm right helps the rise less than 5 mm does, 14.5° at its very start, and the return grows to 32.5°. These largest values are found by trying angles in the lab.

**Results.**
- d: answer: 39.69 mm
- trace point from the centre at 60°: answer: 49.94 mm
- φ at 60°: answer: 11.4°
- φ on the low dwell: answer: −7.2°
- largest on the rise (size): answer: 11.5°; on the return (size): answer: 27.3°

<!-- source: c03 L57 to L81 -->

<!-- block: C03-P006 kind: practice -->

### Width of a flat face

**Given.** Flat face on a stem whose line passes through the cam centre, base circle 35 mm; lift 16 mm; rise 100° cycloidal, dwell 50°, return 110° simple harmonic, dwell 100°.

**Find.** How far the touching point moves to each side, the least width, and whether the face can follow.

**Fields.**
- furthest right: answer: 18.33 mm
- furthest left: answer: 13.09 mm
- least width: answer: 31.43 mm
  - slip: 36.67. "The face must reach 18.33 mm one way and 13.09 mm the other, not 18.33 mm both ways."
- least ρ: answer: 16.44 mm
- can it follow: answer: yes

**Hints, one at a time.**
1. "The line passes through the cam centre, so the touching point is s′ from it."
2. "Cycloidal: largest s′ = 2h/β. Simple harmonic: (π/2)h/β."
3. "Check that Rb + s + s″ stays above zero."

**Solution.**
1. Right: 2 × 16/1.745 = 18.33 mm, at 50°.
2. Left: (π/2) × 16/1.920 = 13.09 mm, at 205°.
3. Width 31.43 mm.
4. The least Rb + s + s″ is 16.44 mm at 73.7°: the face follows.

<!-- source: c03 L120 to L137 -->

<!-- block: C03-P007 kind: worked -->

### Can a flat face follow?

**Given.** Flat face, base circle 20 mm; lift 25 mm; rise 90° simple harmonic, dwell 30°, return 90° simple harmonic, dwell 150°.

**Find.** Whether the face can follow, and the smallest base circle that works.

**Steps.**
1. On the rise s″ = 50 cos πu mm/rad², where u is the part of the rise done. So s + s″ = 12.5 + 37.5 cos πu.
2. At the end of the rise (u = 1) it is −25 mm, and ρ = 20 − 25 = −5 mm.
3. It is below zero from where 12.5 + 37.5 cos πu = −20, u = 0.834: from 75.0° to 90°. The return mirrors it: 120° to 135.0°.
4. "A flat face cannot follow this cam. Between 75° and 90°, and between 120° and 135°, the curve it needs turns back on itself." A face resting on that drawn curve is held off the intended motion from 53.1° to 94.8°, and again from 115.2° to 156.9°, by as much as 0.25 mm, at 64.2° and at 145.8°. (From 53.1° to 90° it rests on the point of the curve that it was drawn to touch at 90°, 45 mm from the centre, so it is held off by 45 sin θ − (20 + 25 sin² θ).)
5. The base circle must be larger than 25 mm. With 26 mm the least radius is 1.00 mm and the face follows.

**Results.**
- least s + s″: answer: −25.00 mm
- ρ at the end of the rise: answer: −5 mm
- turns back from: answer: 75.0° to answer: 90°
- base circle must exceed: answer: 25 mm

<!-- source: c03 L138 to L163 -->

<!-- block: C03-P008 kind: practice -->

### A sharp motion on a flat face

**Given.** Flat face, base circle 25 mm; lift 12 mm; rise 60° uniform acceleration and retardation, dwell 60°, return 120° simple harmonic, dwell 120°.

**Find.** Can a flat face follow? If not, where does the cam turn back, and how large must the base circle be?

**Fields.**
- s″ in the second half of the rise: answer: −43.77 mm/rad²
- ρ just after 30°: answer: −12.77 mm
- turns back from: answer: 30° to answer: 60°
  - slip: "only at 60°". "It is negative from the middle of the rise, where s″ changes sign."
- base circle must exceed: answer: 37.77 mm

**Hints, one at a time.**
1. "For this law s″ = ±4h/β², the same size all the way."
2. "In the second half of the rise s″ is negative."
3. "Check just after 30° and just before 60°."

**Solution.**
1. s″ = 4 × 12/(π/3)² = 43.77 mm/rad² in size.
2. Second half: ρ = 25 + s − 43.77. Just after 30° it is 25 + 6 − 43.77 = −12.77 mm; just before 60° it is 25 + 12 − 43.77 = −6.77 mm.
3. It is negative all through, so the cam turns back from 30° to 60°. The base circle must exceed 43.77 − 6 = 37.77 mm.

<!-- source: c03 L164 to L195 -->

<!-- block: C03-P009 kind: practice -->

### Finding the touching point

**Given.** Roller follower on a line through the cam centre: base circle 35 mm, roller 10 mm. When the cam has turned 40°, the follower is 8.00 mm up and s′ = 20.00 mm/rad.

**Find.** The point where the cam touches the roller: its place in the fixed axes (x to the right, y up, from the cam centre), its distance from the centre, and its place in the cam's axes.

**Fields.**
- height of the trace point above the centre: answer: 53.00 mm
- touching point, fixed axes, x: answer: 3.53 mm
- touching point, fixed axes, y: answer: 43.64 mm
- distance from the cam centre: answer: 43.79 mm
- slip: 43.00. "That is 10 mm straight down the follower's line; the roller touches the cam along the normal."
- touching point, cam's axes, x: answer: 30.76 mm
- slip: 3.53. "That is in the fixed axes. The cam has turned 40°, so turn the point 40° clockwise."
- touching point, cam's axes, y: answer: 31.16 mm

**Hints, one at a time.**
1. "The normal at the trace point passes through the point s′ to the side of the cam centre."
2. "Step 10 mm from the trace point along the normal, then turn the point back through the cam angle."

**Solution.**
1. The trace point is at (0, 35 + 10 + 8) = (0, 53) mm.
2. The normal passes through (20, 0). That point is √(20² + 53²) = 56.65 mm away, so the unit step along the normal is (0.353, −0.936).
3. Touching point: (0, 53) + 10 × (0.353, −0.936) = (3.53, 43.64) mm, which is 43.79 mm from the centre.
4. In the cam's axes, turn it 40° clockwise: x = 3.53 cos 40° + 43.64 sin 40° = 30.76 mm, y = −3.53 sin 40° + 43.64 cos 40° = 31.16 mm.

<!-- source: c03 L442 to L445 -->

---

## Assessment

One question at a time. You can retry as often as you like and ask for two hints per question. No answer is shown before you try. The answer rule is the same as for the solved problems. For a point you place, the check is on its place: within 3 percent of the lift of the right distance from the centre, and within 2° of the right direction.

<!-- block: C03-P101 kind: item lo: LO1 construction -->

### Place three points

**Question.** A roller follower moves on a line through the cam centre: base circle 25 mm, roller 10 mm. It rises 24 mm with simple harmonic motion over 120°, waits 60°, comes back over 120° with simple harmonic motion and waits 60°. The cam turns anticlockwise. Nine station points are drawn. Place the points for the stations at 60°, 210° and 270°.

**Figure brief.** The start line, the base and prime circles, the twelve station lines and nine placed points, with the stations at 60°, 210° and 270° left empty.

**Text alternative.** A part-built pitch curve: the start line, the base and prime circles, twelve station lines numbered clockwise, nine placed points.

**Fields.**
- at 60°: answer: 47.00 mm from the centre
- at 210°: answer: 55.49 mm from the centre
- at 270°: answer: 38.51 mm from the centre

**Feedback.**
- A point on the anticlockwise side: "The cam turns anticlockwise, so you carry the follower round clockwise."
- A point 10 mm too close: "Measure from the prime circle, 35 mm, not the base circle."
- A point at the next station's height: "Read the displacement at this station's angle."

**Hints.**
1. "Step the stations off clockwise, against the turning."
2. "The distance from the centre is the prime radius plus the displacement at that station."

<!-- source: c03 L222 to L225 -->

<!-- block: C03-P102 kind: item lo: LO1 -->

### A station with an offset

**Question.** A roller follower is 8 mm to the right of the cam centre: base circle 30 mm, roller 10 mm. At 60° the displacement is 10.00 mm.
(a) How high above the cam centre is the roller's centre? (b) How far is it from the cam centre?

**Fields.**
- (a): answer: 49.19 mm
  - slip: 50.00. "That ignores the offset: the follower's line meets the prime circle lower down."
- (b): answer: 49.84 mm
  - slip: 50.64. "Start from √(40² − 8²) = 39.19, not 40."

**Hints.**
1. "With an offset the start height is √(Rp² − e²), not Rp."
2. "Then add s, and use Pythagoras with e."

<!-- source: c03 L226 to L228 -->

<!-- block: C03-P103 kind: item lo: LO2 choose -->

### Which curve is the cam?

**Question.** Four curves are drawn for one motion (roller, base circle 25 mm, roller 12 mm, lift 18 mm; rise 90° simple harmonic, wait 60°, return 90° simple harmonic, wait 120°): (A) the path of the roller's centre; (B) a curve that touches every roller circle from inside; (C) curve A moved 12 mm straight in toward the centre at every point; (D) a circle of 25 mm.
(a) Which is the cam for this roller? (b) Which would be the cam for a knife edge whose tip follows curve A?

**Figure brief.** The four curves of the question drawn round one centre, labelled only A to D, each in its own line style.

**Text alternative.** Four closed curves round one centre, labelled A to D; A is outermost, D a plain circle.

**Fields.**
- (a): answer: B
  - slip: C. "Moving straight in toward the centre is not along the normal; on the rise and return the two differ."
  - slip: D. "That is the base circle; the cam only meets it in the low wait."
- (b): answer: A
  - slip: B. "A knife edge's tip is the trace point itself, so it follows curve A."

**Hints.**
1. "The roller touches the cam along the line at right angles to the path, not along the radius."
2. "A knife edge's tip is the trace point itself."

<!-- source: c03 L229 to L231 -->

<!-- block: C03-P104 kind: item lo: LO2 -->

### Where the roller touches

**Question.** Roller follower on a line through the centre: base circle 28 mm, roller 12 mm. At 45° the follower is 9.00 mm up and s′ = 18.00 mm/rad.
(a) How far from the cam centre is the point where the cam touches the roller? (b) Is that point on the station line?

**Fields.**
- (a): answer: 37.96 mm
  - slip: 37.00. "That is 12 mm straight in along the radius; the touching point is along the normal."
- (b): answer: no
  - slip: yes. "The normal leans by the pressure angle, so the touching point is 6.3° off the station line."

**Hints.**
1. "The normal at the roller's centre leans by the pressure angle, here tan φ = 18/49."
2. "Move 12 mm along the normal, then measure from the centre."

<!-- source: c03 L232 to L234 -->

<!-- block: C03-P105 kind: item lo: LO3 -->

### Pressure angle, in line

**Question.** Roller follower on a line through the centre: base circle 22 mm, roller 8 mm. Cycloidal rise of 15 mm over 100°. Find the pressure angle at (a) 50° and (b) 25°.

**Fields.**
- (a): answer: 24.6°
  - slip: 30.2 (or 29.8, with the displacement left out; the two are too close to tell apart). "The distance is the prime radius, 30 mm, plus the displacement, 7.5 mm: not the base circle, and not the prime radius alone."
  - slip: 0.5. "Put the stroke angle in radians before dividing."
- (b): answer: 15.3°

**Hints.**
1. "s′ = (h/β)(1 − cos 2πu), with β in radians."
2. "tan φ = s′/(Rp + s), Rp = 30 mm."

<!-- source: c03 L235 to L239 -->

<!-- block: C03-P106 kind: item lo: LO3 -->

### Pressure angle, offset

**Question.** Roller follower: base circle 22 mm, roller 8 mm. It rises 15 mm with cycloidal motion over 100°, waits 40°, comes back with simple harmonic motion over 120° and waits 100°. The follower's line is 6 mm to the right of the cam centre.
(a) The size of the pressure angle at 200°, half way down. (b) The size of the pressure angle in the low wait. (c) Compared with a line through the cam centre, this line makes the return's pressure angle: larger, smaller or no different?

**Fields.**
- (a): answer: 25.1°
  - slip: 16.7. "That is the value with the line through the centre; the offset changes it."
  - slip: 8.1. "s′ − e is −17.25, not −5.25."
- (b): answer: 11.5°
  - slip: 0. "With an offset the push leans even at rest."
  - slip: 7.6. "In the low wait the follower is d from the centre, not Rp + h."
- (c): answer: larger
  - slip: smaller. "On the return s′ is negative, so moving right makes s′ − e larger in size."

**Hints.**
1. "s′ = −11.25 mm/rad at 200°, and d = √(30² − 6²)."
2. "tan φ = (s′ − e)/(d + s)."

<!-- source: c03 L240 to L247 -->

<!-- block: C03-P107 kind: item lo: LO4 -->

### How wide must the face be?

**Question.** Flat-face follower on a stem whose line passes through the cam centre, base circle 55 mm. It rises 22 mm with simple harmonic motion over 110°, waits 50°, comes back with cycloidal motion over 80° and waits 120°.
(a) At most, how far right of the stem does the face touch the cam on the rise? (b) How far left on the return? (c) The least width of face.

**Fields.**
- (a): answer: 18.00 mm
  - slip: 22.92. "That uses the cycloidal factor; the rise is simple harmonic."
- (b): answer: 31.51 mm
  - slip: 24.75. "That uses the simple harmonic factor; the return is cycloidal: 2h/β."
- (c): answer: 49.51 mm
  - slip: 63.03. "That is twice the larger side; the face reaches each side once, so add (a) and (b)."
  - slip: 31.51. "The face must also reach the other side: add (a)."

**Hints.**
1. "The touching point is s′ from the stem; find the largest s′ of each stroke."
2. "Simple harmonic: (π/2)h/β; cycloidal: 2h/β."

<!-- source: c03 L248 to L255 -->

<!-- block: C03-P108 kind: item lo: LO4 -->

### Can this face follow?

**Question.** Flat-face follower, base circle 25 mm. It rises 18 mm (simple harmonic, 120°), waits 30°, returns with simple harmonic motion over 60° and waits 150°. Just after the return starts, s″ = −81.0 mm/rad².
(a) What is Rb + s + s″ there? (b) Can a flat face follow this cam?

**Fields.**
- (a): answer: −38.0 mm
  - slip: −56.0. "Add the displacement, 18 mm."
  - slip: 124.0. "s″ is negative here: the follower starts to come down."
  - slip: 43.0. "That is just before the return starts, in the wait."
- (b): answer: no, the curve turns back on itself from 150° to 170.6°

**Hints.**
1. "Just after 150° the follower is still 18 mm up."
2. "If Rb + s + s″ is below zero anywhere, the face cannot follow."

<!-- source: c03 L259 to L263 -->

---

## Construction guide

<!-- block: C03-K1 kind: construction-step -->

**1. The circles.** Draw the base circle. Draw the prime circle for a roller. Draw the offset circle if the follower's line misses the centre.

<!-- block: C03-K2 kind: construction-step -->

**2. The station lines.** Draw twelve lines clockwise from the start line, 30° apart. In line, they go through the centre. Offset, each one touches the offset circle.

<!-- block: C03-K3 kind: construction-step -->

**3. The points.** On each line, step off the displacement from the prime circle. With an offset, step along the follower's line from where it meets the prime circle. Mark the point.

<!-- block: C03-K4 kind: construction-step -->

**4. The pitch curve.** The application joins your points by a smooth curve, labelled "drawn through your points".

<!-- block: C03-K5 kind: construction-step -->

**5. The follower's tip.** Roller: draw a roller circle at each point. Flat face: draw a face line through each point at right angles to its station line.

<!-- block: C03-K6 kind: construction-step -->

**6. The cam.** The application draws the curve through your points (knife edge), or the curve touching your circles or lines from inside (roller, flat face), labelled "drawn from your circles". Ask to see the model's cam to compare.

---

## Recap

<!-- block: C03-RC kind: recap -->

**Inversion.** Hold the cam still; carry the follower round clockwise; stations every 30°.

**Pitch curve.** In line: Rp + s along each station line. Offset: d = √(Rp² − e²) to the prime circle along the line touching the offset circle, then s.

**Cams.** Knife edge: the pitch curve. Roller: the curve touching every roller circle, along the normal. Flat face: the curve touching every face line.

**Pressure angle.** tan φ = (s′ − e)/(d + s); in line tan φ = s′/(Rp + s); flat face 0. An offset to the right lowers it on the rise and raises it on the return; past a point more offset stops helping.

**Flat face.** It touches s′ from the centre line; width ≥ largest s′ − most negative s′; it can follow only if Rb + s + s″ stays above zero.

**Take-away.** The motion fixes the pitch curve. The follower's tip fixes the cam. And some motions cannot be followed at all by some followers.

**Limits of this lab.** Perfect parts, always in contact; one direction of rotation; no forces, springs or wear.

**Mistakes to leave behind.**
- The roller cam is not the pitch curve moved in along the radius.
- On the held cam the stations go against the turning.
- The pressure angle depends on the follower's line, not on the cam alone.
- A flat face does not always touch on its centre line.
- Moving the follower's line is not always an improvement.
- Not every motion can be cut as a cam for every follower.
- With an offset, step along the follower's line, not along a radius.

**Glossary, plain word first.** Wait (dwell); path of the follower's point on the still cam (pitch curve); circle through the lowest point of the pitch curve (prime circle); angle of the push (pressure angle); how far the line misses the centre (offset).

**Next.** *Oscillating roller cam* and *Cam design constraints*. <!-- shown with their real status -->
