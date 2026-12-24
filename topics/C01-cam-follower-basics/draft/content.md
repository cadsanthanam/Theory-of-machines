<!--
C01 Cam and follower basics: lesson manuscript

Draft for faculty review. It follows `SSOT.md` revision 0.3, sections 3.1 to 3.6, and uses no source outside this repository. Every number comes from `reference/c01_reference_output.txt` (c01) or `chapters/CH04-cams/reference/ch04_reference_output.txt` (ch04).

How to read this file:
- Each block starts with a marker line that begins "block: ID kind:". The marker is not learner text. The IDs are the SSOT's stable IDs.
- Inside a problem, `answer:` gives the value the check accepts, and `slip:` gives a wrong answer with its feedback.
- "Figure brief" says what to draw. "Text alternative" is what a screen reader hears.
- Conventions on every screen: the cam turns anticlockwise; the follower sits above the cam; a follower line to the right of the turning centre is positive. Lengths are shown in mm and angles in degrees.
-->

# Cam and follower basics

## Overview

<!-- block: C01-OV kind: overview -->

**Question.** The roller runs on the cam's edge. Is that edge the curve that decides how the follower moves?

A round disc is fixed to a shaft, but not through its own centre: the shaft passes through a point 10 mm from it. As the shaft turns, the disc pushes a small rod up and lets it down again, once every turn. Machines use this to drive a small pump. Shaped cams use the same idea to open the valves of an engine.

The rod that the cam pushes is the follower. In this topic you will learn three things:
- how to describe any follower in three words;
- how to name the circles and curves that a cam drawing shows;
- why a follower with a small wheel moves differently from one with a sharp point, even on the same cam.

**Guess first.** The same disc pushes three different followers: one with a sharp point, one with a small wheel, and one with a flat plate. After a quarter turn, which one has been pushed up the most? Write your guess down. The experiment will show you.

**Figure brief.** The preset cam:
- a disc of radius 40 mm, turning about a point O that is 10 mm from the disc centre C;
- a roller follower of radius 10 mm in a vertical guide above O;
- O marked with a fixed-pivot symbol and C with a small cross;
- the follower's guide drawn as two short parallel lines;
- caption: "A round disc, turned about a point 10 mm from its centre, pushes the follower up and lets it down once a turn."

**Text alternative.** A circular disc with its turning point a little above its centre. A rod with a small wheel at its lower end rests on top of the disc, held in a straight vertical guide.

**What you need already.** In *Links, joints and constrained motion* you met three kinds of joint:
- the turning pair;
- the sliding pair;
- the higher pair, where two parts touch along a line or at a point.

A cam and its follower are joined by a higher pair. <!-- link: M01 Concepts, "Contact and closure" -->

**What you will be able to do.**
1. Describe any follower in three words: how it moves, what touches the cam, and where its line lies.
2. Name the trace point, base circle, prime circle, pitch curve and cam profile on a drawing, and work out their radii for a round disc cam.
3. Explain why the follower's motion is set by the path of its trace point. Find the lift and the cam angle of the rise from one turn, with the follower in line and off to one side.

**Primary action:** Start the experiment. Secondary link: Concepts.

---

## Scope and symbols

<!-- block: C01-SC kind: scope -->

This topic treats the cam and follower as perfect, rigid parts that move in one plane and always touch. It says nothing about springs, forces, speeds or wear. The only cam here is a round disc turned about a point off its centre. Shaped cams come later, in *Translating cam profiles* and *Oscillating roller cam*.
<!-- status: draft content, faculty review pending -->

*The preset.* The experiment starts from one standard cam, called the preset here: a disc of radius 40 mm turned about a point 10 mm from its centre, with a roller follower of radius 10 mm on a line through the turning centre.

| Symbol | Meaning | Unit |
|---|---|---|
| O | Turning centre of the cam | — |
| C | Centre of the disc | — |
| R | Radius of the disc | mm |
| q | Distance from O to C ("how far off-centre the disc is turned") | mm |
| Rr | Radius of the roller | mm |
| e | Follower line: how far the follower's line misses O, plus to the right | mm |
| θ | Cam angle: how far the cam has turned anticlockwise from its starting position | degrees |
| Rb | Base circle radius | mm |
| Rp | Prime circle radius | mm |
| y | Height of the trace point above O | mm |
| s | Displacement: height of the trace point above its lowest position | mm |
| h | Lift: the largest displacement in one turn | mm |

---

## Concepts

<!-- block: C01-C1 kind: concept -->

### A cam and its follower

**Gist.** A cam is a part that turns. The follower rests on it, and the cam's shape pushes the follower along.

**Body.**
- The cam turns on its shaft in a turning pair with the frame.
- A follower that slides moves in a sliding pair with its guide. A follower that swings turns on a pin, which is another turning pair.
- The cam and the follower touch each other in a higher pair: along a line across the cam's width, which looks like a point in the drawing.
- Something must keep the follower pressed onto the cam, often a spring. In this lab we simply assume that they always touch.

**Figure brief.** The preset cam and roller follower, with the frame shaded. Three labels on leader lines:
- "turning pair" at O;
- "sliding pair" at the guide;
- "higher pair" at the point where the roller touches the disc.

**Text alternative.** The cam turns on a pin fixed to the frame. The follower slides in a guide fixed to the frame. The roller touches the disc at one point.

**Check (unmarked).** A round disc turns about a point off its centre. Will the follower move?
- Options: Yes, up and down once a turn. / No, a round disc is the same all the way round. / Only if the follower has a roller.
- Answer: the first option.
- Replies:
  - First option: "Right. The disc is round, but it does not turn about its own centre, so the top of the disc rises and falls."
  - Second option: "Not quite. The disc would look the same only if it turned about its own centre. Here its centre goes round O, so its top rises and falls."
  - Third option: "Every follower moves on this cam. The kind of tip changes how it moves, not whether it moves."

**Misconception addressed.** The cam pushes the follower up. Nothing in the cam pulls it back down. In this lab, contact is simply assumed.

<!-- block: C01-C2 kind: concept -->

### Three words for any follower

**Gist.** Every follower can be described by three separate answers.

**Body.**
1. **How it moves.** It slides in a straight guide (a translating follower), or it swings on a fixed pin (an oscillating follower).
2. **What touches the cam.** A sharp point (knife edge), a small wheel (roller), or a flat plate at right angles to the follower (flat face).
3. **Where its line lies**, for a sliding follower only. If the line it slides along passes through the cam's turning centre, it is *in line*. If the line misses the centre, it is *offset*: say by how many millimetres, and to which side.

The three answers are independent: changing one never changes the others. For a swinging follower the third answer is not used.

**Figure brief.** Two rows of small sketches:
- top row: a sliding follower with each of the three tips;
- bottom row: a swinging follower with each of the three tips;
- beside them, one sliding follower drawn twice, once in line (its line passing through O) and once offset (its line passing 6 mm to the left of O, with "6 mm" marked).

**Text alternative.** Six followers: three slide in a guide and three swing on a pin, each ending in a point, a small wheel or a flat plate. A last pair shows a sliding follower whose line passes through the turning centre, and the same follower moved 6 mm to the left.

**Quick check (unmarked, one tap).** A rod slides in a guide whose line passes 6 mm to the left of the cam's centre, and it ends in a small wheel. Describe it.

Answer shown on request: "Slides; roller; offset 6 mm to the left."

**Misconception addressed.** "Offset" describes the follower's line, not its tip.

<!-- block: C01-C3 kind: concept -->

### The trace point

**Gist.** To describe how a follower moves, follow one point on it: its trace point.

**Body.**
- Knife edge: the trace point is the tip.
- Roller: the trace point is the centre of the wheel. The centre is chosen because it always stays one roller radius away from the cam's edge, however the cam turns. The point of the wheel that touches the cam changes all the time.
- Flat face: the trace point is the point of the face that lies on the follower's line.

**Figure brief.** The three tips side by side on the same disc, each trace point drawn as a small ring with the label "trace point".

**Text alternative.** For the knife edge the ring is at the tip. For the roller it is at the wheel's centre. For the flat face it is where the follower's centre line meets the plate.

**Check (unmarked).** Which point of the roller always stays the same distance from the cam's edge?
- Options: The point touching the cam. / The centre of the roller. / The top of the roller.
- Answer: the second option.
- Replies:
  - First option: "The touching point is on the cam's edge, so its distance is zero, but it moves round the roller as the cam turns."
  - Second option: "Right. The centre is always one roller radius from the edge."
  - Third option: "The top of the roller is two radii from the cam only when it is straight above the touching point, so its distance changes."

**Misconception addressed.** The roller does not roll *on* the pitch curve. It touches the cam's edge, and its centre traces the pitch curve.

<!-- block: C01-C4 kind: concept -->

### Four curves

**Gist.** A cam drawing shows four curves. They are easy to mix up, so learn each by what it is.

**Body.**
- **Cam profile:** the cam's own edge, the curve the follower touches.
- **Base circle:** the smallest circle about the turning centre that fits inside the cam.
- **Pitch curve:** the path of the trace point around the cam, drawn as if the cam stood still and the follower went round it.
- **Prime circle:** the smallest circle about the turning centre that touches the pitch curve. The trace point sits on it when the follower is at its lowest, in line.

For a roller, the prime circle is one roller radius larger than the base circle:

**Equation.** Rp = Rb + Rr (roller); Rp = Rb (knife edge).

**Example.** On the preset, the base circle is 40 − 10 = 30 mm and the roller is 10 mm, so the prime circle is 30 + 10 = 40 mm.

**Figure brief.** The preset cam at θ = 0 with the four curves, each in its own line style and named on a leader line:
- cam profile: thick solid;
- base circle: thin solid;
- prime circle: short dashes;
- pitch curve: long dash and dot.

Colour is never the only cue.

**Text alternative.** The disc's edge is the thick outline. Inside it, touching it straight above O, is the base circle, 30 mm about O. Outside the disc, 10 mm larger all round and centred on the disc's centre, is the pitch curve, here a circle of 50 mm. The prime circle, 40 mm about O, touches the pitch curve straight above O, where the roller's centre sits when the cam is in its starting position.

**Check (unmarked).** Which of the four curves does the roller actually touch?
- Options: The pitch curve. / The cam profile. / The prime circle. / The base circle.
- Answer: the cam profile.
- Replies:
  - Pitch curve: "The roller's centre runs on the pitch curve. The wheel touches the cam's edge, one radius away."
  - Cam profile: "Right. The roller touches the cam's own edge."
  - Prime circle: "The prime circle touches the pitch curve only where the follower is at its lowest. The roller is not on it."
  - Base circle: "The base circle lies inside the cam, and nothing touches it."

**Misconceptions addressed.** The base circle and the prime circle are different circles. They are one roller radius apart.

<!-- block: C01-C5 kind: concept -->

### The simplest cam: a disc turned off-centre

**Gist.** With the follower in line, one turn lifts every follower by twice the off-centre distance. But the three tips move differently on the way up.

**Body.**
- At θ = 0 the disc centre C is straight below O, so the top of the disc is at its lowest. After half a turn C is straight above O, and the top of the disc is 2q higher.
- So, with the follower in line, the lift is h = 2q. On the preset that is 2 × 10 = 20 mm.
- The lift is not the cam's largest radius. That radius is R + q = 50 mm, measured from O.
- On the way up the three tips differ. At a quarter turn on the preset:
  - the knife edge is up 8.73 mm;
  - the roller is up 8.99 mm;
  - the flat face is up 10.00 mm. <!-- source: ch04 L70 -->
- The roller moves exactly as a sharp point would if it ran on the pitch circle. A bigger roller moves more like a flat face.

**Equations (More).**
- Knife edge: y = −q cos θ + √(R² − (e − q sin θ)²). This holds while the follower's line is less than R − q from the turning centre; farther out, the follower would lose the cam for part of the turn.
- Roller: the same, with R replaced by R + Rr, in the formula and in the limit.
- Flat face: y = R − q cos θ.
- In line: s = q(1 − cos θ) − [Re − √(Re² − q² sin² θ)], where Re = R for a knife edge and R + Rr for a roller.

In line, the bracket is never negative, and it gets smaller as Re grows. So with the follower in line, at every angle knife edge ≤ roller ≤ flat face.

**Remark (More).** In line, the knife-edge formula has the same form as the piston position of a slider-crank with crank q and rod R. The flat-face formula is that of a Scotch yoke.

**Figure brief.** A displacement diagram:
- s from 0 to 25 mm against θ from 0° to 360°, ticks every 30°;
- three curves: knife edge solid, roller dashed, flat face dotted, each named at its right end;
- a vertical line at 90° with the three values marked.

**Text alternative.** Three hill-shaped curves start at 0, rise to 20 mm at 180° and fall back to 0 at 360°. The flat face is highest on the way up and down, the knife edge lowest; all three meet at 0°, 180° and 360°.

**Check (unmarked).** Which tip will be highest at a quarter turn?
- Options: knife edge, roller, flat face, all the same.
- Answer: the flat face.
- Replies:
  - Knife edge: "The knife edge is the lowest of the three at a quarter turn. It is only 8.73 mm up."
  - Roller: "The roller is between the other two, at 8.99 mm."
  - Flat face: "Right. The flat face is up 10.00 mm, half the lift already."
  - All the same: "They are the same only at the lowest and highest points, 0° and 180°."

**Misconceptions addressed.** The cam alone does not decide the motion: the tip matters too. And the lift is not the cam's largest radius.

<!-- block: C01-C6 kind: concept -->

### Lift, rise and moving the line

**Gist.** If the follower's line misses the turning centre, the lowest and highest points are no longer half a turn apart.

**Body.**
- The trace point of a knife edge or roller is always the same distance from C, and C is always q from O. So the trace point is nearest to O when O lies between C and the trace point, and farthest when C lies between O and the trace point.
- In line, these happen at 0° and 180°.
- Move a knife edge's line 10 mm to the right on the preset. It now lifts 20.71 mm, and the rise takes 187.9° of the turn. <!-- source: ch04 L83 -->
- A flat face on the same line still lifts 20.00 mm in 180°, because a flat plate rests on the top of the disc wherever its line is. <!-- source: ch04 L85 -->

**Equations (More).** Write Re = R for a knife edge and Re = R + Rr for a roller. They hold while the follower's line is less than Re − q from the turning centre.
- Lowest height: y_lo = √((Re − q)² − e²).
- Highest height: y_hi = √((Re + q)² − e²).
- Lift: h = y_hi − y_lo.
- Rise: β = 180° + asin(e/(Re − q)) − asin(e/(Re + q)).
- Return: 360° − β.

With an offset, the follower is not at its lowest at θ = 0, so the displacement is measured from the lowest point of the whole turn.

**Figure brief.** The preset with a knife edge on a line 10 mm to the right of O:
- the line drawn thin, with "10 mm" and an arrow to the right;
- the lowest and highest positions of the disc drawn faint;
- labels "lowest at 340.5°" and "highest at 168.5°".

**Text alternative.** The follower's line is 10 mm right of the turning centre. The follower is lowest when the cam has turned 340.5° and highest at 168.5°. That is more than half a turn of rising and less than half a turn of falling.

**Check (unmarked).** If the line moves to the left instead, does the rise take more or less than half a turn?
- Options: More. / Less. / Exactly half.
- Answer: less.
- Replies:
  - More: "To the right it takes more. Moving the line to the other side swaps the rise and the return."
  - Less: "Right. On the left it takes 172.1°, the return time it had on the right."
  - Exactly half: "That is true only in line."

**Misconception addressed.** Moving the line sideways changes the knife edge most, the roller less, and the flat face not at all.

<!-- block: C01-C7 kind: concept -->

### What this lab leaves out

**Gist.** The drawings are exact for perfect, rigid parts that always touch.

**Body.** Nothing here shows springs, forces or wear. Nothing says whether the follower would jump off the cam at high speed. The cam's speed does not matter in this topic, so none is given.

---

## Experiment

<!-- block: C01-EX kind: experiment-stage -->

**The stage.** On the left, the cam and its follower. On the right, the displacement diagram (s against θ). One dot on the diagram moves with the cam.

**Entry state.** Activity 1, paused, cam at θ = 0, roller, in line.

**Controls.**
- Play/Pause. Play turns the cam anticlockwise, one turn in 8 s; this is for display only.
- Reset this.
- The activity's action.
- More.
- Next.

You can also drag the cam to turn it. The arrow keys move it 5° and Page Up and Page Down move it 30°. A move that passes the lowest or highest point stops on it.

**Figure brief.** The cam drawing at true scale with a scale bar, beside the displacement diagram (fixed range 0 to 25 mm). The rise and the return are shown as two labelled bands; "lowest" and "highest" are marked with dots.

**Text alternative.** A round disc turns about a point off its centre and a follower above it moves up and down. Beside it, a graph of the follower's height against the cam angle climbs from zero to the lift and falls back to zero once in each turn, with the rise and the return shaded as two labelled bands, dots at the lowest and highest positions and a dot that moves with the cam. The table in More gives the same heights as numbers, every 30° and at the lowest and highest points.

<!-- block: C01-A001 kind: activity -->

### Find the circles

**Instruction.** Turn the cam and watch the centre of the roller.

**Steps.**
1. Turn the cam one full turn, by dragging, with the keys or with Play.
2. Press **Show the circles**.

**What to observe.** The roller's centre stays on a circle that is 10 mm larger in radius than the disc and has the same centre: a circle of 50 mm about C. <!-- source: ch04 L64 -->

**Observation sentence (after both steps).** "The roller's centre stays on a circle {Rr} mm larger in radius than the disc, with the same centre: {R + Rr} mm." At the preset: 10 mm and 50 mm.

**Done when.** The cam has turned at least 360° and the button has been pressed. Then the four curves appear with their names.

**More.**
- Base circle 30.00 mm, prime circle 40.00 mm, pitch circle 50.00 mm, lift 20.00 mm. <!-- source: ch04 L63, L64 -->
- "Measured square to the circles, the gap is always 10 mm. Along a line from the turning centre it is between 10.00 and 10.26 mm." <!-- source: c01 L54 to L56 -->

<!-- leads to: C01-P104 -->

<!-- block: C01-A002 kind: activity -->

### Swap the follower

**Optional guess (unmarked).** Which follower will be highest at a quarter turn?

**Instruction.** Choose a follower and turn the cam a quarter turn.

**Steps.**
1. The tip choice (knife edge, roller, flat face) replaces the action button. The activity starts with the knife edge.
2. Turn the cam to 90°.
3. Choose another tip and turn to 90° again.

**What to observe.** The lift is the same for all three, but the way up is not.

**Observation sentence.** "Same cam, same {lift} mm lift, but at a quarter turn the flat face is up {s_flat} mm and the knife edge only {s_knife} mm." At the preset: 20, 10.00 and 8.73. <!-- source: ch04 L70 --> At other angles: "At {θ}° the flat face is up {s_flat} mm and the knife edge {s_knife} mm."

**Done when.** Two tips have each been taken to 90° or further.

**More.**
- The table of the three tips every 30°. <!-- source: ch04 L66 to L79 -->
- "The largest gap is 1.27 mm, between the flat face and the knife edge, at 90°." <!-- source: ch04 L80 -->

<!-- leads to: C01-P105 -->

<!-- block: C01-A003 kind: activity -->

### Move the follower off centre

**Optional guess (unmarked).** Will the flat face's lift change?

**Instruction.** Slide the follower's line 10 mm to the right and turn the cam once.

**Steps.**
1. The line choice (in line, 10 mm right, 10 mm left) replaces the action button. The tip starts as the knife edge; it can be changed in More.
2. Choose 10 mm right.
3. Turn the cam one full turn.

**What to observe.** The knife edge now rises a little more than 20 mm and takes longer to rise than to fall. A flat face does not change at all.

**Observation sentence.**
- Knife edge or roller: "The {tip} now lifts {lift} mm and takes {rise}° to rise." At the preset, knife edge, 10 mm right: 20.71 mm and 188°. <!-- source: ch04 L83 -->
- Flat face: "The flat face still lifts {lift} mm in 180°: moving its line does not change its motion." (20.00 mm) <!-- source: ch04 L85 -->

**Done when.** A line other than "in line" has been chosen and one full turn made.

**More.**
- The table of the three tips on both sides. <!-- source: c01 L40 to L45 -->
- "With the line 10 mm to the right, the flat face's touching point runs from 20 mm left of its line to the line itself." <!-- source: c01 L68 -->

<!-- leads to: C01-P106 -->

---

## Solved problems

All cams turn anticlockwise. Worked problems show one step at a time. Practice problems start empty: check each answer, ask for hints one at a time, and see the solution only when you ask. Answer rule for every calculated length: within 0.5 percent or 0.02 mm, whichever is larger. For an angle: within 0.5°. The value printed in the solution is always accepted.

<!-- block: C01-P001 kind: worked -->

### Circles and heights of a roller follower

**Given.**
- Disc radius R = 40 mm, turned about a point q = 10 mm from its centre.
- Roller radius Rr = 10 mm, in line.

**Find.**
- The base circle, the prime circle, the pitch curve and the lift.
- The roller's displacement at 60°, 90° and 120°.

**Figure brief.** The preset at θ = 0 with O, C and the four curves (as in the figure of the four curves).

**Text alternative.** The preset in its starting position: the disc's centre C is 10 mm straight below the turning centre O, and the roller sits straight above O. The base circle (30 mm) and the prime circle (40 mm) are centred on O; the disc's edge (40 mm) and the pitch curve (50 mm) are centred on C.

**Steps.**
1. **Base circle.** The nearest point of the disc to O is on the line from C through O, R − q from O. So Rb = 40 − 10 = 30 mm.
2. **Prime circle.** At its lowest, the roller's centre is one roller radius farther out. So Rp = Rb + Rr = 30 + 10 = 40 mm.
3. **Pitch curve.** The roller's centre is always R + Rr = 50 mm from the disc centre. Seen from the cam, it moves on a circle of radius 50 mm about C, and C is 10 mm from O.
4. **Lift.** In line, the follower is lowest at 0° and highest at 180°, where it is 2q higher. So h = 2 × 10 = 20 mm.
5. **Height at an angle.** After the cam turns θ anticlockwise, the disc centre is at (q sin θ, −q cos θ). The roller's centre is on the line x = 0 and 50 mm from C, so y = −q cos θ + √(50² − (q sin θ)²).
6. **At 60°.** q sin 60° = 8.660 mm and q cos 60° = 5 mm. So y = −5 + √(2500 − 75) = −5 + 49.2443 = 44.2443 mm, and s = 44.2443 − 40 = 4.24 mm.
7. **At 90°.** y = 0 + √(2500 − 100) = 48.9898 mm, so s = 8.99 mm.
8. **At 120°.** cos 120° = −0.5, so y = +5 + 49.2443 = 54.2443 mm, and s = 14.24 mm.
9. **What it means.** After a quarter turn the roller has risen less than half the lift (8.99 mm, not 10). It rises 4.24 mm in the first 60° and 10.00 mm in the next 60°: slowly at first, then faster.

**Results.**
- base circle: answer: 30 mm
- prime circle: answer: 40 mm
- pitch circle radius (about C): answer: 50 mm
- lift: answer: 20 mm
- s at 60°: answer: 4.24 mm
- s at 90°: answer: 8.99 mm
- s at 120°: answer: 14.24 mm

<!-- source: ch04 L87 to L90; c01 L14 to L18 -->

<!-- block: C01-P002 kind: worked -->

### Describing four followers

**Given.** Four followers, described in words:
- (i) A rod sliding in a guide that points at the cam's turning centre, ending in a small wheel.
- (ii) A lever on a fixed pin, with a small wheel at its end resting on the cam.
- (iii) A rod sliding in a guide whose line misses the turning centre by 8 mm on the right, ending in a sharp point.
- (iv) A rod sliding in a guide whose line passes 5 mm to the left of the turning centre, ending in a flat plate at right angles to the rod.

**Find.** The three words for each.

**Steps.**
1. Look at how the follower is held. A guide means it slides; a pin means it swings.
2. Look at its end: a point, a wheel or a plate.
3. For a sliding follower only, ask whether its line passes through the turning centre. If it does not, say by how much and on which side.

**Results.**

| | How it moves | What touches | Where its line lies |
|---|---|---|---|
| (i) | Slides | Roller | In line |
| (ii) | Swings | Roller | Not used for a swinging follower |
| (iii) | Slides | Knife edge | Offset 8 mm to the right |
| (iv) | Slides | Flat face | Offset 5 mm to the left |

**What it means.** In (iv), on a round disc cam the offset does not change how the flat face moves. It only changes where on the plate the disc touches.

<!-- block: C01-P003 kind: practice -->

### Circles and heights of three followers

**Given.**
- Disc radius 60 mm, turned about a point 15 mm from its centre.
- Roller radius 12 mm, in line.

**Find.**
- The base circle, the prime circle, the pitch circle and the lift.
- The knife edge's and the roller's displacements at 90°.
- The flat face's displacement at 120°.

**Fields.**
- Base circle radius: answer: 45 mm (0.5 % or 0.02 mm)
- Prime circle radius: answer: 57 mm
  - slip: 48 mm. "The prime circle is the base circle plus the roller radius: 45 + 12. It is not the disc radius less the roller."
- Pitch circle radius, about the disc centre: answer: 72 mm
- Lift: answer: 30 mm
  - slip: 75 mm. "75 mm is the cam's largest radius. The lift is the change in height, twice the off-centre distance."
  - slip: 45 mm. "45 mm is the base circle. The lift is twice the off-centre distance."
- Knife edge at 90°: answer: 13.09 mm
- Roller at 90°: answer: 13.42 mm
- Flat face at 120°: answer: 22.50 mm

**Hints, one at a time.**
1. "The base circle is the disc radius less the off-centre distance."
2. "At 90° the disc centre is level with the turning centre, 15 mm to the side."
3. "A flat face's height is R − q cos θ."

**Solution.**
1. Rb = 60 − 15 = 45 mm; Rp = 45 + 12 = 57 mm.
2. The pitch circle is 60 + 12 = 72 mm about the disc centre. The lift is 2 × 15 = 30 mm.
3. Knife edge at 90°: y = √(60² − 15²) = √3375 = 58.0948 mm, so s = 58.0948 − 45 = 13.09 mm.
4. Roller at 90°: y = √(72² − 15²) = √4959 = 70.4202 mm, so s = 70.4202 − 57 = 13.42 mm.
5. Flat face at 120°: s = q(1 − cos 120°) = 15 × 1.5 = 22.50 mm.

<!-- source: ch04 L91, L92; slips c01 L124 to L126 -->

<!-- block: C01-P004 kind: practice -->

### A knife edge on an offset line

**Given.**
- Disc radius 50 mm, turned about a point 12 mm from its centre.
- A knife-edge follower on a line 15 mm to the right of the turning centre.
- The cam turns anticlockwise.

**Find.**
- The base circle, the lowest and highest heights, the lift, and the rise and return angles.
- The lift a flat face would have on the same line.

**Fields.**
- Base circle radius: answer: 38.00 mm
- Lowest height above the turning centre: answer: 34.91 mm
- Highest height: answer: 60.16 mm
- Lift: answer: 25.24 mm
  - slip: 24 mm. "On a line off the centre the knife edge rises more than twice the off-centre distance."
- Rise angle: answer: 189.2° (within 0.5°)
  - slip: 180°. "That is true only in line. With an offset, the lowest and highest points are not half a turn apart."
- Return angle: answer: 170.8°
- Lift of a flat face on the same line: answer: 24.00 mm

**Hints, one at a time.**
1. "The tip is always 50 mm from the disc centre, and the disc centre is always 12 mm from the turning centre. How near and how far can the tip be from the turning centre?"
2. "On a line 15 mm to the side, height = √(distance² − 15²)."
3. "At the lowest, the turning centre lies between the tip and the disc centre."

**Solution.**
1. Rb = 50 − 12 = 38 mm. The tip is at least 38 mm and at most 62 mm from the turning centre.
2. Lowest: y = √(38² − 15²) = √1219 = 34.91 mm. Highest: y = √(62² − 15²) = √3619 = 60.16 mm.
3. Lift = 60.158 − 34.914 = 25.24 mm. In line it would be 24.00 mm.
4. The lowest point comes at θ = 360° − asin(15/38) = 360° − 23.250° = 336.750°. The highest comes at θ = 180° − asin(15/62) = 180° − 14.001° = 165.999°.
5. Rise = 165.999° − 336.750° + 360° = 189.249°, about 189.2°. Return = 360° − 189.2° = 170.8°.
6. A flat face lifts 2 × 12 = 24.00 mm on any line.

<!-- source: ch04 L93 to L95; c01 L73; slips c01 L127, L128 -->

<!-- block: C01-P005 kind: worked -->

### The preset with the line moved to the right

**Given.**
- The preset disc: R = 40 mm, q = 10 mm.
- The follower's line 10 mm to the right of the turning centre.
- First a knife edge, then a roller of radius 10 mm.

**Find.** The lowest and highest heights and their cam angles, the lift and the rise angle; and the flat face for comparison.

**Steps.**
1. **Knife edge.** The tip is always 40 mm from C, and C is 10 mm from O. So the tip is between 30 mm and 50 mm from O.
2. Lowest y = √(30² − 10²) = 28.28 mm. Highest y = √(50² − 10²) = 48.99 mm. Lift = 20.71 mm, more than 2q.
3. The lowest point comes at θ = 360° − asin(10/30) = 360° − 19.471° = 340.529°. The highest comes at θ = 180° − asin(10/50) = 180° − 11.537° = 168.463°.
4. Rise = 168.463° − 340.529° + 360° = 187.934°, about 187.9°. Return = 172.1°. The rise is slower than the return.
5. **Roller.** Now the trace point is 50 mm from C, so between 40 mm and 60 mm from O.
   - Lowest √(40² − 10²) = 38.73 mm; highest √(60² − 10²) = 59.16 mm; lift 20.43 mm.
   - The lowest point is at 345.522° and the highest at 170.406°. The rise is 184.883°, about 184.9°.
6. **Flat face.** It lifts 20.00 mm, lowest at 0° and highest at 180°, whatever the line.
7. **What it means.** The same offset changes the knife edge most, the roller less, and the flat face not at all. The roller acts like a knife edge on the larger pitch circle, so the offset is a smaller part of its distances.

**Results.**
- knife edge lowest: answer: 28.28 mm, at answer: 340.5°
- knife edge highest: answer: 48.99 mm, at answer: 168.5°
- knife edge lift: answer: 20.71 mm; rise answer: 187.9°; return answer: 172.1°
- roller lowest: answer: 38.73 mm, at answer: 345.5°
- roller highest: answer: 59.16 mm, at answer: 170.4°
- roller lift: answer: 20.43 mm; rise answer: 184.9°
- flat face lift: answer: 20.00 mm; rise answer: 180°

<!-- source: ch04 L83 to L85; c01 L40 to L42, L71, L72 -->

<!-- block: C01-P006 kind: practice -->

### Describing three followers

**Given.**
- (i) A lever on a fixed pin, ending in a sharp point that rests on the cam.
- (ii) A rod sliding in a guide whose line passes 6 mm to the left of the cam's turning centre, ending in a small wheel.
- (iii) A lever on a fixed pin, ending in a flat pad that rests on the cam.

**Fields** (one choice per descriptor):
- (i): moves: answer: swings; touches: answer: knife edge; line: answer: not used
- (ii): moves: answer: slides; touches: answer: roller; line: answer: offset 6 mm to the left
  - slip: "in line". "In line means the line passes through the turning centre. This one misses it by 6 mm."
- (iii): moves: answer: swings; touches: answer: flat face; line: answer: not used

**Hint.** "First decide: guide or pin?"

**Solution.** A pin means the follower swings, so (i) and (iii) swing and the line is not used for them. A guide means it slides, so (ii) slides; its line misses the centre by 6 mm on the left, so it is offset 6 mm to the left. The ends are a sharp point (knife edge), a small wheel (roller) and a flat pad (flat face).

---

## Assessment

One question at a time. You can retry as often as you like, and you can ask for hints, two per question. No answer is shown before you try.

**Answer rule.**
- A calculated length is accepted within 0.5 percent or 0.02 mm of the answer, whichever is larger.
- An angle is accepted within 0.5°.
- The printed value is always accepted.

These rules are tighter than 2 percent because, in this topic, the answer for the wrong follower is often within 2 percent of the right one.

<!-- block: C01-P101 kind: item lo: LO1 -->

### Name the follower

**Question.** Which of these is a sliding follower with a knife edge whose line is offset to the right?
- (A) A lever on a fixed pin, ending in a sharp point.
- (B) A rod in a guide whose line passes through the cam's centre, ending in a sharp point.
- (C) A rod in a guide whose line passes 7 mm to the right of the cam's centre, ending in a sharp point.
- (D) A rod in a guide whose line passes 7 mm to the right of the cam's centre, ending in a small wheel.

**Field.** One choice: answer: (C)

**Hints.**
1. "Check the three words one at a time: guide or pin, end, line."
2. "Only one sliding follower with a sharp point misses the centre."

**Feedback.**
- slip: (A). "A lever on a pin swings; it does not slide."
- slip: (B). "Its line passes through the centre, so it is in line."
- slip: (D). "A small wheel is a roller, not a knife edge."

<!-- block: C01-P102 kind: item lo: LO1 -->

### Move the guide

**Question.** A sliding roller follower is in line. Its guide is moved 5 mm to the left; the rod, its wheel and its direction are unchanged. Which description changes?
- (A) How it moves.
- (B) What touches the cam.
- (C) Where its line lies.
- (D) None.

**Field.** One choice: answer: (C). It becomes "offset 5 mm to the left"; it still slides and still has a roller.

**Hints.**
1. "Which of the three words is about the line of the guide?"
2. "Moving the guide sideways does not change what is at the end of the rod."

**Feedback.**
- slip: (A) or (B). "The three descriptions are separate. Moving the guide changes only the line."
- slip: (D). "In line means the line passes through the turning centre. It now misses it by 5 mm."

<!-- block: C01-P103 kind: item lo: LO2 -->

### Circles and lift

**Question.** A disc of radius 45 mm turns about a point 12 mm from its centre. A roller of radius 8 mm rests on it, in line. Give the base circle radius, the prime circle radius, the radius of the pitch curve and the lift.

**Fields.**
- Base circle radius: answer: 33.00 mm
  - slip: 45 mm. "The base circle is about the turning centre, not the disc centre."
- Prime circle radius: answer: 41.00 mm
  - slip: 33 mm. "That is the base circle. The roller's centre is 8 mm farther out."
- Radius of the pitch curve (a circle about the disc centre): answer: 53.00 mm
- Lift: answer: 24.00 mm
  - slip: 57 mm. "57 mm is the cam's largest radius. The lift is the change in height, 2 × 12."

**Hints.**
1. "Base circle: the disc's nearest point to the turning centre."
2. "The roller adds its radius to the base circle. The lift is twice the off-centre distance."

<!-- source: c01 L76 to L78; slips c01 L129 to L131 -->

<!-- block: C01-P104 kind: item lo: LO2 -->

### Name the curves

**Question.** The drawing shows a disc cam with a roller and four curves, A to D:
- A, the disc's edge;
- B, a circle about the disc's centre that the roller's centre runs on;
- C, the smallest circle about the turning centre inside the disc;
- D, a circle about the turning centre through the roller's lowest centre position.

Which is the pitch curve? Curve B has radius 62 mm, the disc centre is 9 mm from the turning centre and the roller radius is 14 mm. Give the disc radius, the base circle radius and the prime circle radius.

**Figure brief.** A disc cam with a roller at its lowest position and the four curves in the line styles of the four-curves figure, labelled only A, B, C and D. No names are shown.

**Text alternative.** Four curves are drawn: A is the disc's outline; B is a larger circle around the disc's centre; C is a small circle around the turning centre inside the disc; D is a circle around the turning centre through the roller's centre.

**Fields.**
- The pitch curve: answer: B
  - slip: A. "That is the cam's edge, which the roller touches. Its centre runs 14 mm outside it."
  - slip: C. "That is the base circle."
  - slip: D. "That is the prime circle. It touches the pitch curve only where the follower is at its lowest."
- Disc radius: answer: 48.00 mm
  - slip: 76 mm. "Subtract the roller radius; do not add it."
- Base circle radius: answer: 39.00 mm
- Prime circle radius: answer: 53.00 mm

**Hints.**
1. "The pitch curve is the path of the trace point. For a roller, that is its centre."
2. "The disc's edge is one roller radius inside the pitch curve."

<!-- source: c01 L79; slip c01 L132 -->

<!-- block: C01-P105 kind: item lo: LO3 -->

### Which tip is higher?

**Question.** A disc of radius 35 mm turns about a point 8 mm from its centre. With the follower in line, which is higher at 60° of cam turn, a knife edge or a flat face? Then give both displacements, and the displacement of a roller of radius 6 mm.

**Fields.**
- Which is higher (not marked on its own): answer: the flat face
- Knife edge at 60°: answer: 3.31 mm
  - slip: 4.00 mm. "That is the flat face's value. A sharp point on a circle rises less at middle angles."
  - slip: 30.31 mm. "That is the height above the turning centre. Subtract the lowest height, 27 mm."
- Flat face at 60°: answer: 4.00 mm
- Roller at 60°: answer: 3.41 mm
  - slip: 3.31 mm. "The roller moves like a point on the 41 mm pitch circle, not on the 35 mm disc."

**Hints.**
1. "Flat face: s = q(1 − cos θ). Knife edge: the tip stays 35 mm from the disc centre."
2. "At 60° the disc centre is at (8 sin 60°, −8 cos 60°) = (6.93, −4.00) mm."

<!-- source: c01 L80; slips c01 L133 to L135 -->

<!-- block: C01-P106 kind: item lo: LO3 -->

### A roller on an offset line

**Question.** The case opens in the lab:
- a disc of radius 55 mm, turned about a point 10 mm from its centre;
- a roller of radius 8 mm on a line 12 mm to the right of the turning centre;
- the cam turns anticlockwise.

Give the lift and the cam angle of the rise. What would a flat face on the same line give? You may read the values from the displacement diagram instead of calculating.

**Fields.**
- Roller lift: answer: 20.38 mm
  - slip: 20.00 mm. "That is true in line or for a flat face. On a line off the centre, the roller rises a little more."
  - slip: 20.51 mm. "That is the knife edge's value. The roller uses 55 + 8 = 63 mm."
- Rise angle: answer: 183.6° (within 0.5°)
  - slip: 180°. "With the line to the right and the cam turning anticlockwise, the rise takes longer than half a turn."
- Flat face lift: answer: 20.00 mm
- Flat face rise: answer: 180°

**Hints.**
1. "The roller's centre is always 63 mm from the disc centre. How near and how far from the turning centre can it be?"
2. "Lowest y = √(53² − 12²), highest y = √(73² − 12²); rise = 180° + asin(12/53) − asin(12/73)."

<!-- source: c01 L82 to L84; slips c01 L136 to L138 -->

---

## Recap

<!-- block: C01-RC kind: recap -->

**Three words for a follower.** It slides or swings. It ends in a knife edge, a roller or a flat face. A sliding follower is either in line or offset by so many millimetres to a named side.

**Trace point.** The tip of a knife edge; the centre of a roller; for a flat face, the point of the face on the follower's line.

**Four curves.**
- Cam profile: the cam's edge.
- Base circle: the smallest circle about the turning centre inside the cam.
- Pitch curve: the path of the trace point around the cam.
- Prime circle: the smallest circle about the turning centre that touches the pitch curve.

**Formulas for the round disc cam.**
- Rb = R − q. Rp = Rb + Rr for a roller, and Rp = Rb for a knife edge.
- The pitch circle has radius R + Rr about the disc centre.
- In line, the lift is 2q for every tip.
- Knife edge: y = −q cos θ + √(R² − (e − q sin θ)²). The roller uses R + Rr. The flat face has y = R − q cos θ.
- With an offset: y_lo = √((Re − q)² − e²), y_hi = √((Re + q)² − e²), and the rise is 180° + asin(e/(Re − q)) − asin(e/(Re + q)). These hold while the follower's line is less than Re − q from the turning centre.

**Take-away.** The follower moves as its trace point moves around the cam. For a roller, that path is the pitch curve, not the cam's edge.

**Limits of this lab.** Perfect, rigid parts in one plane that always touch. No springs, forces, speeds or wear.

**Misconceptions corrected.**
- The roller touches the cam's edge; its centre runs on the pitch curve.
- The base circle and the prime circle are one roller radius apart.
- The tip changes the motion, not just the cam.
- With the follower in line the lift is 2q, not the cam's largest radius.
- Nothing in the cam pulls the follower back; contact is assumed.
- Moving the line changes the knife edge most and the flat face not at all.

**Looking ahead.** A flat face on this disc cam, in line, moves exactly as simple harmonic motion, one of the motion laws of the next topic, would move it. *Follower motion laws* starts from the motion you want and leaves the cam's shape for later. <!-- link shown with its real status -->

**Glossary, plain word first.**
- follower: the part the cam pushes;
- trace point: the point you follow;
- base circle: the smallest circle about the turning centre that fits inside the cam;
- prime circle: the smallest circle about the turning centre that touches the pitch curve;
- pitch curve: the trace point's path;
- cam profile: the cam's edge;
- lift: how far it rises;
- rise and return: the parts of the turn spent going up and coming down;
- in line and offset: whether the follower's line passes through the turning centre.
