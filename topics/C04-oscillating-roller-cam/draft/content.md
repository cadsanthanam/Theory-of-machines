<!--
C04 Oscillating roller cam: lesson manuscript. Draft for faculty review. It follows SSOT.md revision 0.3, sections 3.1 to 3.8.
Every number comes from reference/c04_reference_output.txt (c04) or chapters/CH04-cams/reference/ch04_reference_output.txt (ch04).

Comments like this one, and the block markers, are not learner text. Each block starts with <!-- block: ID kind: ... -->.
Inside a problem, "answer:" gives the value the check accepts, and "slip:" gives a wrong answer with its feedback.
"Figure brief" says what to draw; "Text alternative" is what a screen reader hears.
Conventions on every screen: the pivot is to the left of the cam, the roller above the line from the cam centre to the pivot,
lift turns the arm anticlockwise, and the cam turns anticlockwise unless a screen says it is reversed.
-->

# Oscillating roller cam

<!-- block: C04-OV kind: overview -->

## Overview

**Question.** The follower now swings on a pivot. Is the cam the same shape, and does it matter which way the cam turns?

A swinging arm on a cam rocks a gripper, a valve lever or a feeder finger through a set angle and back.

**Figure brief.** The preset follower (pivot on the left, arm, roller, cam) beside its swing diagram, one dot on both. Caption: "The arm swings up 15°, waits, swings back and waits. This is the cam that does it."

**Text alternative.** An arm pivoted on the left with a roller at its end resting on a cam, next to a graph of the arm's angle that climbs, stays level, falls and stays level.

**What you need already.** In *Cam and follower basics* you met the base circle, the prime circle and the pitch curve. In *Follower motion laws* you chose how a follower moves. Here the follower swings on a pivot instead of sliding. <!-- links: C01, C02 -->

**What you will be able to do.**
1. Find where the arm starts, where the roller's centre is after a given swing, how far it has travelled, and how fast the arm moves at a given cam speed.
2. Build the pitch curve by carrying the pivot round, get the roller cam, and say whether the roller can follow it.
3. Find the pressure angle of a swinging roller and compare the two directions of turning.
4. Choose a swing or a stroke angle that meets a stated arc travel and pressure angle limit.

**Primary action:** Start the experiment. Secondary link: Concepts.

---

## Scope and symbols

<!-- block: C04-SC kind: scope -->

The arm turns about a fixed pivot; its roller rests on the cam. The parts are perfect and always touch. Nothing here shows forces, springs or wear, or whether the arm itself clears the cam.
<!-- status: draft content, faculty review pending -->

The line from the cam centre to the pivot is called the line of centres. Every formula in this topic is for the layout drawn here: the pivot to the left of the cam centre, the roller above the line of centres, and the arm turning anticlockwise as it lifts. With the pivot on the other side, or the roller below that line, the signs change.

| Symbol | Meaning | Unit |
|---|---|---|
| θ | Cam angle from the start of the rise | degrees |
| c | Distance from the cam centre to the pivot | mm |
| L | Arm length, pivot to roller centre | mm |
| Rb | Base circle radius | mm |
| Rr | Roller radius | mm |
| Rp | Prime circle radius, Rb + Rr | mm |
| ψ₀ | Arm's angle above the line of centres at the start | degrees |
| λ | Swing from the start | degrees |
| Λ | Full swing | degrees |
| λ′ | Swing per radian of cam turn | rad/rad |
| ψ | Arm's angle now, ψ₀ + λ | degrees |
| r | Distance of the roller's centre from the cam centre | mm |
| φ | Pressure angle | degrees |

---

## Concepts

<!-- block: C04-C1 kind: concept -->

### A follower on a pivot

**Gist.** The arm turns about a pivot; the cam's shape makes it swing up and back.

**Body.** The pivot is a distance c from the cam centre and the arm is L long. When the follower is at its lowest, the roller's centre is on the prime circle. The arm then points ψ₀ above the line of centres:

cos ψ₀ = (c² + L² − Rp²) / (2cL).

On the preset, 40, 75 and 85 mm make a right triangle, so the arm starts square to the line from the cam centre to the roller's centre.

**Figure brief.** The layout with the triangle of cam centre, pivot and roller centre marked.

**Text alternative.** A triangle with corners at the cam centre, the pivot on the left and the roller's centre above, with a right angle at the roller.

**Check (unmarked).** Is the arm horizontal at the start?
- Options: no. / yes.
- Answer: no.
- Replies:
  - no: "Right. It is 28.1° above the line of centres."
  - yes: "The roller sits above the line of centres, so the arm points upward."

<!-- source: c04 L30 -->

<!-- block: C04-C2 kind: concept -->

### The swing, the arc and the distance

**Gist.** The roller's centre moves on an arc about the pivot.

**Body.** The swing follows the same laws as a sliding follower, measured in degrees. The roller's centre travels along an arc of length L × swing (swing in radians). Its distance from the cam centre grows a little less than the distance it travels. On the preset the full swing of 15° moves it 19.63 mm along its arc and 19.47 mm further from the cam centre.

**More.** The swing is the program of *Follower motion laws* with the lift replaced by the full swing: the shape of the motion is the same.

**Figure brief.** The arc and the two distances side by side.

**Text alternative.** A curved path of the roller's centre, with its length along the path and its change of distance from the centre marked.

**Check (unmarked).** After the full 15° swing, how far has the roller's centre travelled?
- Options: 19.6 mm. / 15 mm. / 59.5 mm.
- Answer: 19.6 mm.
- Replies:
  - 19.6 mm: "Right: 75 mm × 15° in radians."
  - 15 mm: "15 is the swing in degrees, not a length."
  - 59.5 mm: "That is its distance from the cam centre at full swing."

<!-- source: c04 L29 -->

<!-- block: C04-C3 kind: concept -->

### Hold the cam, carry the pivot

**Gist.** Stop the cam and take the pivot round it the other way.

**Body.** The pivot moves on a circle of radius c about the cam centre, against the turning. At each station, strike the arm's arc from the pivot and turn the arm up by that station's swing. The end of the arm is a point of the pitch curve.

**Figure brief.** Three pivot stations on the pivot circle, each with its arc and its turned arm.

**Text alternative.** A large circle of pivot positions and three arms reaching in toward the cam.

**Check (unmarked).** Which way round do the pivot stations go?
- Options: against the cam's turning. / with the cam's turning.
- Answer: against the cam's turning.
- Replies:
  - against: "Right."
  - with: "That would be the cam moving, not the pivot."

<!-- block: C04-C4 kind: concept -->

### From pitch curve to cam

**Gist.** The cam touches every roller circle from inside.

**Body.** Draw a roller circle at every point of the pitch curve. The cam is the curve that touches them all from inside, along the line at right angles to the pitch curve. Where the pitch curve bends round more tightly than the roller, the cam would have to turn back on itself, and the roller cannot follow it. On the preset the tightest convex bend of the pitch curve has radius 36.16 mm, so the cam's there is 26.16 mm.

**Figure brief.** The cam inside the roller circles, and a looped stretch marked "cannot be followed".

**Text alternative.** A cam outline touching a ring of small circles; a second drawing shows an outline that crosses itself.

**Check (unmarked).** Is the cam 10 mm inside the pitch curve measured along the radius?
- Options: no. / yes.
- Answer: no.
- Replies:
  - no: "Right. It is measured along the line at right angles to the pitch curve."
  - yes: "Only where the pitch curve is a circle about the centre."

<!-- source: c04 L31 -->

<!-- block: C04-C5 kind: concept -->

### The pressure angle of a swinging roller

**Gist.** It is the angle between the push and the way the roller's centre can move.

**Body.** The roller's centre can only move at right angles to the arm. The pressure angle φ is the angle between that direction and the push of the cam.

- Cam turning anticlockwise: tan φ = (L − c cos ψ − Lλ′) / (c sin ψ).
- Cam turning clockwise: tan φ = (L − c cos ψ + Lλ′) / (c sin ψ).

On the preset rise the largest is 12.6°, on the quicker return 27.4°. Turn the cam the other way and they become 22.9° and 17.7°. While the follower waits the arm does not move, yet the push still leans unless the arm is square to the line from the cam centre to the roller's centre: 12.5° on the top wait here.

**Figure brief.** The push, the arm and the angle at a cam angle of 41°.

**Text alternative.** A roller touching a cam, the line at right angles to the arm and the line of the push, with the angle between them.

**Check (unmarked).** Does the direction of turning change the angle during a wait?
- Options: no. / yes.
- Answer: no.
- Replies:
  - no: "Right: with the arm still, only its position matters."
  - yes: "The direction only changes the sign of the Lλ′ term, which is zero in a wait."

<!-- source: c04 L27, L28, L36, L37, L154 -->

<!-- block: C04-C6 kind: concept -->

### Setting out a swing to a limit

**Gist.** A slower stroke or a smaller swing lowers the pressure angle.

**Body.** A larger swing or a quicker stroke makes the arm swing faster, which leans the push further. To keep the angle under a limit, try a longer stroke angle or a smaller swing and check the largest value. On the preset, a return of 90° gives 27.4°, 105° gives 24.8° and 120° gives 22.9°.

**Figure brief.** Three bars: the largest pressure angle against return angle.

**Text alternative.** Three bars falling from 27.4° to 22.9°.

**Check (unmarked).** Which return angle is the shortest that keeps the angle at or below 25°?
- Options: 105°. / 90°. / 120°.
- Answer: 105°.
- Replies:
  - 105°: "Right: 24.8°."
  - 90°: "90° gives 27.4°, above the limit."
  - 120°: "It meets the limit, but 105° already does."

<!-- source: c04 L88 to L90 -->

<!-- block: C04-C7 kind: concept -->

### What this lab leaves out

**Gist.** This is the shape and motion of perfect parts that always touch.

**Body.** Nothing here shows forces, springs, wear, whether the arm itself clears the cam, or how the cam is cut.

---

## Experiment

<!-- block: C04-EX kind: experiment-stage -->

**The stage.** On the left, the cam, pivot, arm and roller, true to shape with a scale bar. On the right, the swing diagram. One dot ties the two.

**Entry state.** Activity 1, paused, θ = 0: pivot 85 mm to the left of the cam centre, arm 75 mm, base circle 30 mm, roller 10 mm, swing 15°; rise 120° simple harmonic, dwell 60°, return 90° simple harmonic, dwell 90°.

**Controls.** Play/Pause (one turn in 6 s), Reset this, the activity's action, More, Next. Drag the cam to turn it; arrow keys 5°, Page Up and Page Down 30°, step buttons 1°.

**Figure brief.** Base circle thin solid, prime circle short dashes, pitch curve long dash and dot, cam thick solid, pivot circle thin dotted; the pivot as a ring, the arm as a thick line, the roller as a circle. A part of a cam that turns back is dotted in the warning colour and labelled "cannot be followed".

**Text alternative.** An arm pivoted to the left of the cam, with its roller resting on the cam, swings as the cam turns, beside a graph of the swing against the cam angle with a dot that moves with the cam. The base circle, prime circle, pitch curve and cam outline are drawn round the cam centre, each in its own line style, with the pivot's circle dotted. A part of a cam that cannot be followed is dotted and labelled. The table in More gives, every 30°, the swing, the arm's angle, the roller centre's distance, the pressure angle and the cam point.

<!-- block: C04-A001 kind: activity -->

### Watch the arm

**Instruction.** Turn the cam and watch the arm swing.

**Steps.**
1. Drag the cam or press Play.
2. Follow one full turn.

**What to observe.** "The arm starts 28.1° above the line of centres and swings 15° more, taking the roller's centre 19.6 mm along its arc and 19.5 mm further from the cam centre."

**Done when.** The cam has made one full turn.

**More.** The cosine rule; the station table; at 200 rev/min the arm's largest angular velocity is 4.11 rad/s on the rise and 5.48 rad/s on the return.

<!-- source: c04 L10, L29, L44, L46; leads to: C04-P101 -->

<!-- block: C04-A002 kind: activity -->

### Carry the pivot round

**Instruction.** Press Hold the cam, then step the pivot round its circle.

**Steps.**
1. Press Hold the cam.
2. Step through the twelve stations.
3. Press Show the cam. You may first place your own points with the construction tools.

**What to observe.** "Each dot is where the arm's end is at that station; the twelve dots are the pitch curve. The cam touches every roller circle from inside, so it is 10 mm inside the pitch curve, measured along the line at right angles to it."

**Done when.** All twelve stations have been visited.

**More.** A version of the preset with a 30° return, keeping the prime circle at 40 mm: a roller of 8 mm follows; 8.74 mm comes to a sharp point; 10 mm cannot be followed. "A roller of 10 mm cannot follow this cam. Between 180° and 181.7° the pitch curve bends round more tightly than the roller (8.74 mm against 10 mm), so the cam it needs turns back on itself."

<!-- source: c04 L102 to L114; leads to: C04-P103, C04-P104 -->

<!-- block: C04-A003 kind: activity -->

### Which way should it turn?

**Optional guess (unmarked).** Which direction will give the smaller angle on the return?

**Instruction.** Press Reverse the cam and compare the largest angles.

**Steps.**
1. Note the largest pressure angle on the rise and on the return.
2. Press Reverse the cam and turn it through both strokes again.

**What to observe.** "Anticlockwise the largest pressure angle is 12.6° on the rise and 27.4° on the return; clockwise it is 22.9° and 17.7°." During a wait: "The direction makes no difference here: 12.5° either way."

**Done when.** The cam has been turned through both strokes in each direction.

**More.** The pressure angle plot for both directions; return angles of 90°, 105° and 120°.

<!-- source: c04 L27, L28, L36, L37, L88 to L90; leads to: C04-P105, C04-P106, C04-P108 -->

---

## Solved problems

Stations are 30° apart and the cam turns anticlockwise unless a problem says otherwise. Worked problems show one step at a time. Practice problems start empty: check each answer, ask for hints one at a time, and see the solution only when you ask.

**Answer rule.** An answer is accepted within 1 percent of the value plus a small margin: 0.02 mm for a length and 0.2° for an angle, unless the question gives its own. A "largest" pressure angle, and any box marked size, takes no sign; other pressure angles take a sign, positive leaning away from the pivot. The value printed in the solution is always accepted.

<!-- block: C04-P001 kind: worked -->

### The whole construction

**Given.** Pivot 85 mm left of the cam centre, arm 75 mm, base 30 mm, roller 10 mm, swing 15°; rise 120° simple harmonic, dwell 60°, return 90° simple harmonic, dwell 90°.

**Find.** The layout at the start, the pitch curve and cam at the stations, and the pressure angle.

**Figure brief.** Cam centre, pivot circle of 85 mm, prime circle of 40 mm, the arm.

**Text alternative.** The cam centre with the pivot 85 mm to its left on the pivot circle, the prime circle of 40 mm round the cam centre, and the 75 mm arm reaching from the pivot to the roller's centre, which sits on the prime circle above the line of centres.

**Steps.**
1. Prime radius Rp = 40 mm. cos ψ₀ = (85² + 75² − 40²)/(2 × 85 × 75) = 0.8824, so ψ₀ = 28.07°. Check: 40² + 75² = 85², so the angle at the roller's centre is a right angle.
2. Station 60°: half way through the rise, so the swing is 7.50° and ψ = 35.57°. Distance from the cam centre: r² = 85² + 75² − 2 × 85 × 75 cos 35.57°, r = 49.79 mm.
3. Hold the cam: the pivot is carried 60° clockwise round its circle. From there the arm points 35.57° up from the line to the cam centre; its end is the pitch point. Stations: 40.00, 42.87, 49.79, 56.65, 59.47, 59.47, 59.47, 54.65, 44.91, 40.00, 40.00, 40.00 mm.
4. How fast it swings at 60°: λ′ = (π/2)(15/120) = 0.19635 rad per rad, so Lλ′ = 14.73 mm.
5. Pressure angle at 60°: L − c cos ψ = 5.86 mm, c sin ψ = 49.45 mm, tan φ = (5.86 − 14.73)/49.45, φ = −10.2°: the push leans toward the pivot.
6. In the top wait λ′ = 0 and ψ = 43.07°: tan φ = (75 − 62.09)/58.05, φ = 12.5°. It is not zero: only in the low wait, where the arm is square to the line from the cam centre to the roller's centre, is it zero.
7. Largest: 12.6° at 41.0° on the rise and 27.4° at 222.2° on the quicker return.
8. Full swing: ψ = 43.07°, r = 59.47 mm, a gain of 19.47 mm; the arc is 75 × 15° in radians = 19.63 mm.
9. The cam at 30°. The roller's centre is 42.87 mm from the cam centre, and φ there is 11.6° toward the pivot. At the roller's centre, the angle γ between the arm and the line to the cam centre follows from cos γ = (75² + 42.87² − 85²)/(2 × 75 × 42.87), so γ = 87.9°. The way the centre can move, square to the arm, is therefore 90° − 87.9° = 2.1° off the line outward from the cam centre, on the pivot side. The push leans a further 11.6° toward the pivot: 13.8° in all. The touching point is 10 mm back along the push, so its distance from the cam centre is √(42.87² + 10² − 2 × 42.87 × 10 × cos 13.8°) = 33.25 mm, keeping all the decimal places. It is not 42.87 − 10 = 32.87 mm along the radius.
10. The pitch curve's tightest convex radius is 36.16 mm, at the start of the return; the cam's is 26.16 mm, above zero, so the roller follows.

**Results.**
- ψ₀: answer: 28.07°
- distances at 30°, 60°, 90°: answer: 42.87 mm; answer: 49.79 mm; answer: 56.65 mm
- φ at 60° (with sign, positive leans away from the pivot): answer: −10.2°
- φ in the top wait (with sign): answer: 12.5°
- largest on the rise (size): answer: 12.6° at answer: 41.0°
- largest on the return (size): answer: 27.4° at answer: 222.2°
- gain in distance: answer: 19.47 mm; arc: answer: 19.63 mm
- cam distance at 30°: answer: 33.25 mm
- tightest pitch radius: answer: 36.16 mm; cam radius there: answer: 26.16 mm

<!-- source: c04 L9 to L34, L79 -->

<!-- block: C04-P002 kind: worked -->

### Rates at a cam speed

**Given.** A swinging roller follower: pivot 85 mm to the left of the cam centre, arm 75 mm, base circle 30 mm, roller 10 mm, swing 15°; rise 120° simple harmonic, dwell 60°, return 90° simple harmonic, dwell 90°; cam at 200 rev/min.

**Find.** The stroke times, the arm's largest angular velocity and acceleration, and the roller centre's speed along its arc.

**Steps.**
1. 200 rev/min = 20.94 rad/s. The rise takes 0.100 s, the return 0.075 s.
2. The largest swing slope is (π/2)(Λ/β) = 0.19635 rad per rad on the rise. Angular velocity 20.94 × 0.19635 = 4.11 rad/s. Largest angular acceleration 129 rad/s².
3. The roller's centre, along its arc: arm 0.075 m × 4.11 rad/s = 0.308 m/s, and 0.075 m × 129.2 rad/s² = 9.69 m/s².
4. Return: 5.48 rad/s, 230 rad/s², 0.411 m/s, 17.2 m/s².
5. At 60°: the swing is 7.50°, the angular velocity is at its largest, 4.11 rad/s, and the angular acceleration is zero.

**Results.**
- rise time: answer: 0.100 s; return time: answer: 0.075 s
- rise: angular velocity answer: 4.11 rad/s; acceleration answer: 129 rad/s²; centre speed answer: 0.308 m/s; centre acceleration answer: 9.69 m/s²
- return: angular velocity answer: 5.48 rad/s; acceleration answer: 230 rad/s²; centre speed answer: 0.411 m/s; centre acceleration answer: 17.2 m/s²

<!-- source: c04 L42 to L48 -->

<!-- block: C04-P003 kind: practice -->

### A new layout

**Given.** Pivot 120 mm left of the cam centre, arm 100 mm, base 35 mm, roller 12 mm, swing 20°; rise 150° cycloidal, dwell 30°, return 120° cycloidal, dwell 60°; 200 rev/min.

**Find.** The starting angle, the swing at 60°, 90° and 240°, the distance at full swing and the arc, the pressure angle in each wait, the largest pressure angles, and the largest angular velocity and acceleration.

**Fields.**
- prime radius: answer: 47 mm
- ψ₀: answer: 22.39°
- swing at 60°: answer: 6.13°; at 90°: answer: 13.87°; at 240°: answer: 10.00°
- distance at full swing: answer: 81.69 mm
- arc travel: answer: 34.91 mm
- gain in distance: answer: 34.69 mm
  - any other value: "Take the prime radius from the distance at full swing; the gain in distance from the centre is not the arc."
- φ in the low wait (with sign): answer: −13.5°
  - slip: 0. "The arm is not square to the line from the cam centre to the roller's centre here: 120² is not 100² + 47²."
- φ in the high wait (with sign): answer: 8.0°
- largest φ on the rise (size): answer: 27.6° at answer: 54.4°
- largest φ on the return (size): answer: 26.5° at answer: 238.1°
- rise: angular velocity answer: 5.59 rad/s; acceleration answer: 140 rad/s²
- return: angular velocity answer: 6.98 rad/s; acceleration answer: 219 rad/s²

**Hints, one at a time.**
1. "Prime radius = base + roller."
2. "Cycloidal: largest slope 2Λ/β, largest acceleration 2πΛ/β²."
3. "In a wait use tan φ = (L − c cos ψ)/(c sin ψ)."

**Solution.**
1. Rp = 47 mm; ψ₀ = 22.39°.
2. Swing 6.13°, 13.87° and 10.00°. Full swing ψ = 42.39°, distance 81.69 mm (gain 34.69 mm); arc 100 × 20° in radians = 34.91 mm.
3. Low wait: tan φ = (100 − 120 cos 22.39°)/(120 sin 22.39°), φ = −13.5° (toward the pivot); high wait 8.0°.
4. Largest 27.6° at 54.4° and 26.5° at 238.1°. The pitch curve's tightest convex radius is 47.00 mm, on the low wait; the cam's there is 35.00 mm.
5. Rates: rise 5.59 rad/s and 140 rad/s²; return 6.98 rad/s and 219 rad/s².

<!-- source: c04 L51 to L74 -->

<!-- block: C04-P004 kind: practice -->

### A swing from an arc length

**Given.** An arm of 90 mm swings about a pivot 110 mm from the cam centre; the prime circle is 45 mm. The roller's centre must travel 24 mm along its arc.

**Find.** The swing, the starting angle and the distance of the roller's centre at full swing.

**Fields.**
- swing: answer: 15.28°
  - slip: 0.27. "24/90 is in radians; turn it into degrees."
- ψ₀: answer: 23.37°
- distance at full swing: answer: 68.83 mm
  - any other value: "Add the swing to the starting angle and use the cosine rule; the roller's centre moves on an arc, so the arc is not added to the radius."

**Hints, one at a time.**
1. "Arc = arm × swing in radians."
2. "Then add the swing to the starting angle and use the cosine rule."

**Solution.** Swing 24/90 = 0.2667 rad = 15.28°; ψ₀ = 23.37°; at full swing 68.83 mm, a gain of 23.83 mm.

<!-- source: c04 L75 to L77 -->

<!-- block: C04-P005 kind: worked -->

### Turn the cam the other way

**Given.** A swinging roller follower: pivot 85 mm to the left of the cam centre, arm 75 mm, base circle 30 mm, roller 10 mm, swing 15°; rise 120° simple harmonic, dwell 60°, return 90° simple harmonic, dwell 90°. The cam is turned anticlockwise and then clockwise.

**Find.** The pressure angle at 60°, at 210° and in the top wait.

**Steps.**
1. For a clockwise cam the stations go anticlockwise and the sign of Lλ′ changes: tan φ = (L − c cos ψ + Lλ′)/(c sin ψ).
2. At 60° (rise, Lλ′ = 14.73 mm): anticlockwise (5.86 − 14.73)/49.45 gives −10.2°; clockwise (5.86 + 14.73)/49.45 gives +22.6°.
3. At 210° (return, Lλ′ = −17.00 mm, L − c cos ψ = 9.24, c sin ψ = 53.86): anticlockwise 26.0°, clockwise −8.2°.
4. In the top wait Lλ′ = 0: 12.5° either way.
5. Largest: anticlockwise 12.6° and 27.4°; clockwise 22.9° and 17.7°. With this layout an anticlockwise cam is kinder to the rise and a clockwise one to the return.

**Results.**
- at 60° (with sign): anticlockwise answer: −10.2°; clockwise answer: 22.6°
- at 210° (with sign): anticlockwise answer: 26.0°; clockwise answer: −8.2°
- top wait (with sign): answer: 12.5°

<!-- source: c04 L78 to L81 -->

<!-- block: C04-P006 kind: practice -->

### Which direction keeps both below the limit?

**Given.** A swinging roller follower: pivot 120 mm to the left of the cam centre, arm 100 mm, base circle 35 mm, roller 12 mm, swing 20°; rise 150° cycloidal, dwell 30°, return 120° cycloidal, dwell 60°. The cam turns clockwise.

**Find.** The largest pressure angle on each stroke, and which direction keeps both strokes below 30°.

**Fields.**
- largest on the rise (size): answer: 21.7° at answer: 80.4°
- largest on the return (size): answer: 32.0° at answer: 254.8°
- direction that keeps both below 30°: answer: anticlockwise
  - slip: clockwise. "Clockwise the return reaches 32.0°."

**Hints.**
1. "Clockwise: + Lλ′ in the top line."
2. "Compare with 27.6° and 26.5°."

**Solution.** Clockwise 21.7° at 80.4° and 32.0° at 254.8°; anticlockwise keeps both below 30°.

<!-- source: c04 L82 to L84 -->

<!-- block: C04-P007 kind: worked -->

### The shortest return for a limit

**Given.** A swinging roller follower: pivot 85 mm to the left of the cam centre, arm 75 mm, base circle 30 mm, roller 10 mm, swing 15°; the cam turns anticlockwise. Rise 120° simple harmonic, dwell 60°; the return (simple harmonic) must keep the pressure angle at or below 25°. Try returns of 90°, 105° and 120°.

**Steps.**
1. Return 90°: 27.4°, too large.
2. A slower return swings the arm more slowly, so Lλ′ is smaller. Return 105°: 24.8°, meets the limit. Return 120°: 22.9°.
3. The shortest that meets the limit is 105°; the bottom wait becomes 360 − 120 − 60 − 105 = 75°. The rise is unchanged at 12.6°.

**Results.**
- largest (size) at 90°: answer: 27.4°; at 105°: answer: 24.8°; at 120°: answer: 22.9°
- shortest return: answer: 105°
- bottom wait: answer: 75°

<!-- source: c04 L86 to L90 -->

<!-- block: C04-P008 kind: practice -->

### The shortest rise for a limit

**Given.** A swinging roller follower: pivot 120 mm to the left of the cam centre, arm 100 mm, base circle 35 mm, roller 12 mm, swing 20°; the cam turns anticlockwise. Cycloidal rise, top wait 30°, cycloidal return of 120°, then a wait for the rest of the turn. Both strokes must keep the pressure angle at or below 27°. Try rises of 150°, 165° and 180°.

**Fields.**
- rise 150°, largest (size): answer: 27.6°
- rise 165°, largest (size): answer: 26.0°
- rise 180°, largest (size): answer: 24.6°
- return, largest (size): answer: 26.5°
- shortest rise: answer: 165°
  - slip: 150. "Its rise reaches 27.6°."
  - slip: 180. "That meets it, but 165° is the shortest that does."
- bottom wait: answer: 45°

**Hints.**
1. "Only the rise changes; check its largest value each time."
2. "Check the return too."

**Solution.** 27.6° (no), 26.0° (yes), 24.6° (yes); the return stays at 26.5°. A rise of 165° and a bottom wait of 45°.

<!-- source: c04 L91 to L94 -->

---

## Assessment

One question at a time. You can retry as often as you like and ask for two hints per question. No answer is shown before you try. The answer rule is the same as for the solved problems. For a point you place, the check is on its place: within 2° of the right direction and within 3 percent of the arc travel of the right distance.

<!-- block: C04-P101 kind: item lo: LO1 -->

### Start and full swing

**Question.** A swinging roller follower: pivot 100 mm to the left of the cam centre, roller above the line of centres, arm 80 mm, base circle 32 mm, roller 10 mm. The arm swings 18°.
(a) At what angle above the line of centres does the arm start? (b) How far is the roller's centre from the cam centre at full swing?

**Fields.**
- (a): answer: 23.83°
  - slip: 16.05. "Use the prime circle, 42 mm, not the base circle."
  - slip: 50.31. "That is the angle at the cam centre; the arm's angle is at the pivot."
- (b): answer: 66.92 mm
  - slip: 34.40. "Add the swing to the starting angle, not to zero."
  - slip: 60.00. "The swing is an angle, not a length."

**Hints.**
1. "The roller starts on the prime circle, 42 mm."
2. "Cosine rule for the start; then add 18° and use it again."

<!-- source: c04 L117 to L119 -->

<!-- block: C04-P102 kind: item lo: LO1 -->

### A swing from an arc

**Question.** Arm 60 mm, pivot 100 mm from the cam centre, prime circle 45 mm. The roller's centre must travel 14 mm along its arc.
(a) How large a swing? (b) How far is the roller's centre from the cam centre at full swing?

**Fields.**
- (a): answer: 13.37°
  - slip: 0.23. "14/60 is in radians; turn it into degrees."
  - slip: 17.83. "Divide by the arm, not the prime radius."
- (b): answer: 55.41 mm
  - slip: 59.00. "The roller's centre moves on an arc, not straight out."
  - slip: 43.88. "Add the swing to the starting angle."

**Hints.**
1. "Arc = arm × swing in radians."
2. "The start is at 15.29°; add the swing and use the cosine rule."

<!-- source: c04 L120 to L123 -->

<!-- block: C04-P103 kind: item lo: LO2 construction -->

### Place two points

**Question.** Pivot 90 mm to the left of the cam centre, roller above the line of centres, arm 70 mm, base circle 28 mm, roller 10 mm. The arm swings 16° with simple harmonic motion over 120°, waits 30°, comes back with simple harmonic motion over 120° and waits 90°. The cam turns anticlockwise. Ten station points are drawn. Place the points for the stations at 60° and 240°.

**Figure brief.** The start line, the pivot circle with its twelve stations and ten placed points, with the stations at 60° and 240° left empty.

**Text alternative.** A part-built pitch curve with the start line, the pivot circle, twelve pivot stations and ten placed points.

**Fields.**
- at 60°: answer: 47.49 mm from the cam centre
- at 240°: answer: 40.73 mm from the cam centre

**Feedback.**
- A mirrored point: "The cam turns anticlockwise, so carry the pivot clockwise."
- A point on the prime circle: "Add the swing at that station."
- A point inside the prime circle: "Turn the arm away from the cam centre, not toward it."

**Hints.**
1. "Carry the pivot round against the turning, then strike the arm's arc from it."
2. "Turn the arm up from where its arc meets the prime circle by the swing at that station: 8° at 60°."

<!-- source: c04 L124 to L126 -->

<!-- block: C04-P104 kind: item lo: LO2 -->

### The cam and the roller

**Question.** A swinging roller follower: pivot 85 mm to the left of the cam centre, roller above the line of centres, arm 75 mm, roller 10 mm. The cam turns anticlockwise. At a cam angle of 30° the roller's centre is 42.87 mm from the cam centre, and the push leans 11.6° toward the pivot from the way the roller's centre can move.
(a) How far from the cam centre does the cam touch the roller (answer within 0.1 mm)? (b) Another cam's pitch curve has a tightest convex radius of 8.74 mm. Can a roller of 10 mm follow it: yes, no or only just?

**Fields.**
- (a): answer: 33.25 mm
  - slip: 32.87. "That is 10 mm straight in along the radius."
  - slip: 33.05. "That leans the push away from the pivot; it leans toward it."
- (b): answer: no, the cam would turn back on itself
  - slip: only just. "That is when the two are equal; 10 mm is larger than 8.74 mm."

**Hints.**
1. "The roller touches the cam along the line of the push, not along the radius. First find the angle between the way the centre can move and the line from the cam centre."
2. "A roller can follow only where the pitch curve's convex radius is larger than the roller."

<!-- source: c04 L127 to L129, L102 to L104 -->

<!-- block: C04-P105 kind: item lo: LO3 -->

### Pressure angle, rise and return

**Question.** A swinging roller follower: pivot 100 mm to the left of the cam centre, roller above the line of centres, arm 80 mm, base circle 32 mm, roller 10 mm, swing 18°. It moves on rise 120° simple harmonic, dwell 60°, return 90° simple harmonic, dwell 90°; the cam turns anticlockwise. Find the size of the pressure angle at (a) 60° and (b) 210°.

**Fields.**
- (a): answer: 22.9°
  - slip: 67.1. "That is measured from the arm; measure from the line at right angles to it."
  - slip: 4.6. "Use the swing slope per radian, not per degree."
  - slip: 15.3. "That is for a cam turning clockwise."
- (b): answer: 20.1°
  - slip: 69.9. "That is measured from the arm; measure from the line at right angles to it."
  - slip: 0.8. "Use the swing slope per radian, not per degree."
  - slip: 19.3. "That is for a cam turning clockwise."

**Hints.**
1. "λ′ is the swing's slope in radians per radian; at 60° it is at its largest, (π/2)(Λ/β)."
2. "tan φ = (L − c cos ψ − Lλ′)/(c sin ψ)."

<!-- source: c04 L130 to L132 -->

<!-- block: C04-P106 kind: item lo: LO3 -->

### Direction and dwell

**Question.** A swinging roller follower: pivot 100 mm to the left of the cam centre, roller above the line of centres, arm 80 mm, base circle 32 mm, roller 10 mm, swing 18°. It moves on rise 120° simple harmonic, dwell 60°, return 90° simple harmonic, dwell 90°.
(a) Which way should the cam turn to give the smaller largest pressure angle on the rise? (b) What is the size of the pressure angle in the top wait?

**Fields.**
- (a): answer: clockwise
  - slip: anticlockwise. "Anticlockwise the rise reaches 27.4°; clockwise 15.9°."
- (b): answer: 4.7°
  - slip: 0. "The arm is still, but the push leans unless the arm is square to the line from the cam centre to the roller's centre."
  - slip: 15.9. "That is the low wait; in the top wait ψ = ψ₀ + 18°."

**Hints.**
1. "Compare the rise with + Lλ′ and with − Lλ′."
2. "In a wait λ′ = 0: tan φ = (L − c cos ψ)/(c sin ψ)."

<!-- source: c04 L133 to L136 -->

<!-- block: C04-P107 kind: item lo: LO4 -->

### Choose a swing

**Question.** An arm of 80 mm: the roller's centre must travel at least 20 mm along its arc.
(a) Which of these swings does it: 14° or 16°? (b) With that swing, on a follower with its pivot 100 mm to the left of the cam centre, roller above the line of centres, arm 80 mm, base circle 32 mm and roller 10 mm, what is the pressure angle in the top wait (size)?

**Fields.**
- (a): answer: 16°
  - slip: 14°. "80 × 14° in radians is 19.55 mm, just short."
- (b): answer: 2.9°
  - slip: 0.9. "That is for 14°; use the swing you chose."
  - slip: 0. "The push leans in a wait too."

**Hints.**
1. "Arc = 80 × swing in radians."
2. "Top wait: ψ = 23.83° + 16°."

<!-- source: c04 L137 to L140 -->

<!-- block: C04-P108 kind: item lo: LO4 -->

### Choose a return angle

**Question.** A swinging roller follower: pivot 85 mm to the left of the cam centre, roller above the line of centres, arm 75 mm, base circle 30 mm, roller 10 mm, swing 20°; the cam turns anticlockwise. Rise 120° simple harmonic, dwell 60°, return simple harmonic, then a wait for the rest of the turn. The pressure angle must stay at or below 30° on the return.
(a) Return of 90° or 120°? (b) The largest pressure angle on that return (size).

**Fields.**
- (a): answer: 120°
  - slip: 90°. "A 90° return reaches 33.2°."
- (b): answer: 28.1°
  - slip: 33.2. "That is the 90° return."
  - slip: 16.1. "That is the rise."

**Hints.**
1. "A slower return lowers Lλ′."
2. "To find it, use the Experiment: open More, change the follower to this one and read the cam angles near 230°."

<!-- source: c04 L141 to L144 -->

---

## Construction guide

<!-- block: C04-K1 kind: construction-step -->

**1. The circles.** Draw the base circle, the prime circle and the pivot circle.

<!-- block: C04-K2 kind: construction-step -->

**2. The pivot stations.** Draw the line from the cam centre through the pivot and eleven more at 30° steps clockwise from it (anticlockwise if the cam is reversed). Mark where each crosses the pivot circle.

<!-- block: C04-K3 kind: construction-step -->

**3. The arm at zero swing.** At each pivot station draw the arm's arc and mark where it meets the prime circle.

<!-- block: C04-K4 kind: construction-step -->

**4. Add the swing.** Turn that point about its pivot station by the station's swing, away from the cam centre. This is a point of the pitch curve. Then "Draw the pitch curve" joins your points.

<!-- block: C04-K5 kind: construction-step -->

**5. The roller.** Draw a roller circle at each point.

<!-- block: C04-K6 kind: construction-step -->

**6. The cam.** "Draw the cam": the curve touching your circles from inside, labelled "drawn from your circles". Ask to see the model's cam to compare.

---

## Recap

<!-- block: C04-RC kind: recap -->

**Layout.** cos ψ₀ = (c² + L² − Rp²)/(2cL); the roller's centre moves on an arc about the pivot; arc = L × swing; its distance from the cam centre follows from the cosine rule.

**Inversion.** Hold the cam; carry the pivot round against the turning; strike the arm's arc; turn the arm up by the swing.

**Cam.** The curve touching every roller circle from inside, along the normal; it can be made only where the pitch curve's convex radius is larger than the roller.

**Pressure angle.** Measured from the line at right angles to the arm; tan φ = (L − c cos ψ ∓ Lλ′)/(c sin ψ), minus for an anticlockwise cam, plus for clockwise; not zero in a wait unless the arm is square to the line from the cam centre to the roller's centre.

**Setting out.** A slower stroke or a smaller swing lowers the pressure angle; check the largest value of each stroke.

**Take-away.** A swinging follower needs its own cam, and its own choice of which way the cam turns.

**Limits of this lab.** Perfect parts, always in contact; the arm's own shape is not checked against the cam; no forces, springs or wear.

**Mistakes to leave behind.**
- A swinging follower is not a sliding follower with a hinge: its cam is different.
- The roller's centre moves on an arc, not along a radius.
- The pressure angle is measured from the line at right angles to the arm, not from the arm.
- The direction of turning matters.
- In a wait the pressure angle need not be zero.
- The roller cam is not the pitch curve moved in along the radius.
- Not every swing can be cut as a cam for every roller.

**Glossary, plain word first.** Wait (dwell); angle the arm turns (swing); line from the cam centre to the pivot (line of centres); angle of the push (pressure angle).

**Next.** *Cam design constraints.* <!-- shown with its real status -->
