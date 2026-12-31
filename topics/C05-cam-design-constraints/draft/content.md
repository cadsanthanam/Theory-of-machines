<!--
C05 Cam design constraints: lesson manuscript. Draft for faculty review. It follows SSOT.md revision 0.3, sections 3.1 to 3.8.
Every number comes from reference/c05_reference_output.txt (c05) or chapters/CH04-cams/reference/ch04_reference_output.txt (ch04).

Comments like this one, and the block markers, are not learner text. Each block starts with <!-- block: ID kind: ... -->.
Inside a problem, "answer:" gives the value the check accepts, and "slip:" gives a wrong answer with its feedback.
"Figure brief" says what to draw; "Text alternative" is what a screen reader hears.
Conventions on every screen: the cam turns anticlockwise; a follower line to the right of the cam centre counts as positive offset;
a part of the pitch curve that bulges outward is convex.
-->

# Cam design constraints

<!-- block: C05-OV kind: overview -->

## Overview

**Question.** The return must now be done in 60° of cam turn instead of 90°. The drawing can still be made. Will the cam still work?

A cam that must give the same lift in less time pushes harder sideways on the follower and bends round more tightly at its tip.

**Figure brief.** A cam beside its pressure angle plot over one turn, the 30° line drawn and labelled "guide figure", the return's peak marked. Caption: "The quicker return pushes the follower sideways harder. Is 31.5° too much?"

**Text alternative.** A cam and a graph whose second hump reaches above a dashed line marked 30°.

**Predict first.** "If the cam will not work as it is, what would you change first?" Write your guess down. The experiment will show you.

**What you need already.** In the last three topics you drew cams and found their pressure angle. Here you judge a cam, and change it until it works. <!-- links: C02, C03, C04 -->

**What you will be able to do.**
1. Judge a cam against a largest pressure angle and bring it under by changing the base circle, the offset, a stroke angle or the roller.
2. Say when a roller or flat face cannot follow a cam.
3. Find the least base circle that meets both the angle and the undercut rule.
4. Compare motion laws and say what a smoother one costs.

**Primary action:** Start the experiment. Secondary link: Concepts.

---

## Scope and symbols

<!-- block: C05-SC kind: scope -->

The parts are perfect and always touch. Nothing here shows forces, springs, wear or how the cam is cut. The 30° figure for a sliding follower is a guide figure.

<!-- status: draft content, faculty review pending; the 30° guide figure waits for confirmation -->

| Symbol | Meaning | Unit |
|---|---|---|
| θ | Cam angle from the start of the rise | degrees |
| Rb, Rr, Rp | Base circle, roller and prime circle radius; Rp = Rb + Rr | mm |
| s, s′, s″ | Follower displacement and its first and second derivative with respect to cam angle; a radian is a pure number, so working lines give s″ in mm | mm, mm/rad, mm/rad² |
| d | Height of the roller’s centre at its lowest position | mm |
| r | Distance of the roller’s centre from the cam centre | mm |
| h | Lift | mm |
| β | Angle of the stroke | degrees |
| φ | Pressure angle | degrees |
| ρ | Radius of curvature of the pitch curve where it is convex | mm |
| κ | Curvature, 1/ρ | 1/mm |
| e | Offset of the follower line | mm |

---

## Concepts

<!-- block: C05-C1 kind: concept -->

### A limit on the push

**Gist.** The more the push leans, the harder it presses the follower sideways.

**Body.** The cam pushes the follower along the common normal, the line at right angles to both surfaces where they touch. The pressure angle is how far that push leans from the follower's path. Designers keep the largest value under a limit; this lab uses 30° for a sliding follower as a guide figure. On the first cam of this topic, the rise reaches 17.0° and the return 31.5°.

**Figure brief.** A pressure angle plot with the limit line.

**Text alternative.** A graph with two humps, the second above the line.

**Check (unmarked).** Which stroke is over the line?
- Options: the return. / the rise.
- Answer: the return.
- Replies:
  - the return: "Right: 31.5°."
  - the rise: "The rise reaches 17.0°."

<!-- source: c05 L24, L25 -->

<!-- block: C05-C2 kind: concept -->

### Five changes and their costs

**Gist.** Every change that helps costs something.

**Body.** A larger base circle, a follower line moved to one side, a longer stroke, a larger roller or another law each change the largest angle. The costs are a larger cam, a worse other stroke, less dwell, less cam left under the roller, or a larger peak acceleration. On the first cam, a base circle of 32.9 mm, or the line 1.70 mm to the left (the rise then 18.9°), or a return over 63.6° (bottom dwell 116.4°), or a roller of 12.9 mm each bring the return to 30°. With a swinging follower whose pivot stays where it is, a larger base circle can make the angle worse.

**Figure brief.** Four small plots, one for each change.

**Text alternative.** Four graphs, each with the return hump brought down to the limit line.

**Check (unmarked).** Moving the line to the left lowers the return. What does it do to the rise?
- Options: raises it. / lowers it.
- Answer: raises it.
- Replies:
  - raises it: "Right: from 17.0° to 18.9°."
  - lowers it: "One stroke gains and the other loses."

<!-- source: c05 L37, L38, L45, L61, L134 -->

<!-- block: C05-C3 kind: concept -->

### How tightly the pitch curve bends

**Gist.** At every point a curve has a best-fitting circle.

**Body.** The radius of that circle is the radius of curvature. Where the pitch curve bulges outward we call it convex. At the tip of an in-line cam, where the speed of the follower is zero and the follower is at its highest, ρ = r²/(r − s″), where r = Rp + h. On the first cam, ρ = 24.00 mm at the start of the return.

**More.** For a sliding follower, κ = [r(r − s″) + (s′ − e)(2s′ − e)] / [r² + (s′ − e)²]^(3/2), with r = d + s and d the height of the roller's centre at the lowest position.

**Figure brief.** The fitted circle touching the pitch curve at the tip.

**Text alternative.** A curve with a small circle fitted to its sharpest bend.

**Check (unmarked).** On the first cam of this topic, is the tightest bend on a dwell?
- Options: no. / yes.
- Answer: no.
- Replies:
  - no: "Right. On a dwell the radius is the distance from the centre, 40 mm or 60 mm here; at the start of the return it is only 24.00 mm."
  - yes: "On a dwell the pitch curve is a circle about the cam centre, 40 mm or 60 mm in radius here; the tip bends more tightly."

<!-- source: c05 L27, L74 -->

<!-- block: C05-C4 kind: concept -->

### When a roller cannot follow

**Gist.** The cam is the pitch curve moved in by the roller radius.

**Body.** Where the pitch curve's convex radius is less than the roller's, the cam would have to turn back on itself: it is undercut and cannot be cut. Where they are equal, it comes to a point. A larger roller on the same base circle raises the pitch curve's radius but leaves less for the cam. A flat face needs Rb + s + s″ to stay positive. On the first cam, 24.00 − 10 = 14.00 mm is left; a 30° return leaves −1.43 mm, so it is undercut; a flat face would need a base circle larger than 70 mm.

**Figure brief.** A cam outline with a looped stretch dotted and labelled "cannot be cut".

**Text alternative.** An outline that crosses itself at the tip.

**Check (unmarked).** With a 30 mm roller on the first cam, what is left for the cam?
- Options: 7.65 mm. / 14.00 mm. / 37.6 mm.
- Answer: 7.65 mm.
- Replies:
  - 7.65 mm: "Right."
  - 14.00 mm: "That is with a 10 mm roller."
  - 37.6 mm: "That is the pitch radius; take off the roller."

<!-- source: c05 L27, L70, L82, L84 -->

<!-- block: C05-C5 kind: concept -->

### The least base circle

**Gist.** Each rule needs a base circle of at least some size: take the larger.

**Body.** For a 30° return on the first cam: 35.21 mm for no undercutting and 84.40 mm to keep the angle at 30°. The pressure angle governs.

**More.** The lab tries every millimetre of base circle in a range and finds where the rule changes from failing to passing, then narrows it down.

**Figure brief.** Two bars on one base circle scale.

**Text alternative.** A short bar for undercutting and a long bar for the pressure angle.

**Check (unmarked).** Which rule needs the larger cam here?
- Options: the pressure angle. / undercutting.
- Answer: the pressure angle.
- Replies:
  - the pressure angle: "Right: 84.40 mm against 35.21 mm."
  - undercutting: "Undercutting needs only 35.21 mm."

<!-- source: c05 L109, L110 -->

<!-- block: C05-C6 kind: concept -->

### What a smoother law costs

**Gist.** No step in acceleration, but a higher peak.

**Body.** Simple harmonic motion has a step in acceleration where it meets a dwell, so its jerk is not finite there. Cycloidal and the 3-4-5 polynomial have no step, but their peak velocity and acceleration are higher, so the push leans more. On a 20 mm rise in 0.100 s: simple harmonic 9.87 m/s² and 17.0°; cycloidal 12.6 m/s² and 21.2°; 3-4-5 11.5 m/s² and 20.0°.

**Figure brief.** Acceleration plots of three laws.

**Text alternative.** Three acceleration graphs; one jumps at its ends and two start and end at zero.

**Check (unmarked).** Which law has no step and the smaller peak acceleration?
- Options: 3-4-5 polynomial. / cycloidal.
- Answer: 3-4-5 polynomial.
- Replies:
  - 3-4-5: "Right: 11.5 against 12.6 m/s²."
  - cycloidal: "Cycloidal peaks at 12.6 m/s²."

<!-- source: c05 L90 to L93 -->

<!-- block: C05-C7 kind: concept -->

### What this lab leaves out

**Gist.** The shape and motion of perfect parts that always touch.

**Body.** Nothing here shows forces, springs, wear or how the cam is cut.

---

## Experiment

<!-- block: C05-EX kind: experiment-stage -->

**The stage.** On the left the cam drawing, on the right the size of the pressure angle over one turn, with the limit line labelled "guide figure 30°". One dot ties the plot to the cam.

**Entry state.** Activity 1, paused, θ = 0: base circle 30 mm, roller 10 mm, in line, lift 20 mm; rise 120° simple harmonic, dwell 60°, return 60° simple harmonic, dwell 120°.

**Controls.** Play/Pause (one turn in 6 s), Reset this, the activity's action, More, Next. Drag the cam to turn it; arrow keys 5°.

**Figure brief.** The part of the plot over the line is drawn thicker and marked "over", not only in colour. An undercut stretch of the cam is dotted and labelled "cannot be cut"; a pointed tip is ringed.

**Text alternative.** A cam with its follower, and beside it a graph of the size of the pressure angle over one turn, with a dashed limit line at 30° labelled as a guide figure. A dot on the graph follows the cam. Parts of the graph above the line are drawn thicker and marked "over". An undercut stretch of the cam is dotted and labelled "cannot be cut", and a pointed tip is ringed. A table of the plot's values is available from More.

<!-- block: C05-A001 kind: activity -->

### Bring the angle under the line

**Instruction.** The return is over the 30° line. Choose one change and bring it under. (The screen names whichever stroke of the cam on the page is over.)

**Steps.**
1. Pick one: base circle, follower line, return angle or roller.
2. Move its slider and watch the plot.
3. Press Find the least to get the smallest change that works.

**What to observe.**
- Base circle: "A base circle of 32.9 mm brings the return to 30°; the cam is 2.9 mm larger in radius."
- Follower line: "1.70 mm to the left brings the return to 30°, and the rise goes up to 18.9°."
- Return angle: "A return over 63.6° gives 30°, leaving 116.4° of dwell."
- Roller: "A roller of 12.9 mm brings the return to 30°, and leaves 12.97 mm for the cam."

**Done when.** Both strokes are at or under the line.

**More.** The tables for each change, and the laws on the return. Uniform velocity is not offered with a roller.

<!-- source: c05 L37, L38, L45, L61; leads to: C05-P101, C05-P102 -->

<!-- block: C05-A002 kind: activity -->

### Find the cam that cannot be made

**Instruction.** Shorten the return and watch the tip of the cam.

**Steps.**
1. Move the return angle down from 60°, where it starts, toward 30°.
2. Then change the tip from a roller to a flat face.

**What to observe.**
- Roller: "At a return of 32.9° the cam's tip becomes a point; any shorter and the cam is undercut."
- Flat face: "With a flat face this 60° return already fails; the base circle must be larger than 70 mm."

**Done when.** You have passed the pointed value and tried the flat face.

**More.** The formula at the tip and its table; the least base circle for both rules on the 30° return.

<!-- source: c05 L71, L84, L73 to L76, L108 to L110; leads to: C05-P103 to C05-P106 -->

<!-- block: C05-A003 kind: activity -->

### What a smoother law costs

**Instruction.** Swap the law and compare the peaks.

**Steps.**
1. Start with simple harmonic motion on the rise.
2. Choose uniform acceleration, cycloidal and the 3-4-5 polynomial in turn.

**What to observe.** For cycloidal: "Cycloidal removes the step in acceleration, with a peak of 12.6 m/s² against 9.87 m/s², and the pressure angle on the rise becomes 21.2° against 17.0°."

**Done when.** Three laws have been chosen.

**More.** A table of the laws, jerk plots and the smallest pitch radius for each law.

<!-- source: c05 L90, L92; leads to: C05-P107, C05-P108 -->

---

## Solved problems

Cams turn anticlockwise; followers are in line unless a problem says otherwise; "base" is the base circle radius. Worked problems show one step at a time. Practice problems start empty: check each answer, ask for hints one at a time, and see the solution only when you ask.

**Answer rule.** An answer is accepted within 1 percent plus a small margin: 0.02 mm for a length, 0.2° for an angle and 0.02 m/s² for an acceleration. A whole-millimetre answer is marked exactly.

<!-- block: C05-P001 kind: worked -->

### Is it over the limit, and what would fix it?

**Given.** Base 30, roller 10, in line, lift 20 mm; rise 120° simple harmonic, dwell 60°, return 60° simple harmonic, dwell 120°; limit 30°.

**Find.** The largest pressure angles and the changes that bring the return to the limit.

**Steps.**
1. Over one turn the angle is zero on the dwells, 13.9° at 30°, 16.7° at 60°, and on the quicker return −31.0° at 210° (the push leans to the right).
2. Largest: 17.0° at 52.3° on the rise and 31.5° at 213.8° on the return. The return is over 30°.
3. Base circle: 20, 30, 40, 50, 60 mm give 37.8°, 31.5°, 26.9°, 23.4°, 20.7° on the return. The least that gives 30.0° is 32.92 mm, so the cam is 2.9 mm larger in radius.
4. Offset: the line 1.70 mm to the left gives 30.0° on the return, and the rise goes from 17.0° to 18.9°. With the line 7.33 mm to the left both are 25.0°. To the right makes the return worse: 35.8° at 5 mm.
5. Longer return: over 63.64° gives 30.0°, and the bottom dwell shrinks to 116.36°.
6. Another law on the return: every law with no step in acceleration is worse: 3-4-5 36.1°, cycloidal 37.8°. Uniform acceleration gives 37.4°. Uniform velocity is not available with a roller.

**Results.**
- largest on the rise: answer: 17.0° at answer: 52.3°
- largest on the return: answer: 31.5° at answer: 213.8°
- least base circle: answer: 32.92 mm
- offset to the left: answer: 1.70 mm; rise then: answer: 18.9°
- least return angle: answer: 63.64°; bottom dwell: answer: 116.36°
- return with other laws: 3-4-5 answer: 36.1°; cycloidal answer: 37.8°; uniform acceleration answer: 37.4°

<!-- source: c05 L10 to L51 -->

<!-- block: C05-P002 kind: worked -->

### Undercut test and a flat face

**Given.** A cam with base 30, lift 20 mm; rise 120° simple harmonic, dwell 60°, return 60° simple harmonic, dwell 120°. It is used with a roller of radius 10 in line, then with a flat face.

**Find.** The tightest bend and what is left for the cam there, the return angle at which the cam comes to a point, the base circle a flat face needs and the least length of the face.

**Steps.**
1. The tightest convex radius is at the tip, where the return starts: s″ = −90 mm, r = 60 mm, ρ = 60²/(60 + 90) = 24.00 mm.
2. The cam there is 24.00 − 10 = 14.00 mm. Not undercut.
3. Quicker returns: 45° gives 16.36 mm (6.36 left), 35° gives 11.09 mm (1.09 left), 30° gives 8.57 mm, less than the roller: undercut. The cam comes to a point at a return of 32.86°.
4. A larger roller on base 30: 5, 10, 15, 20 and 30 mm leave 15.86, 14.00, 12.26, 10.62 and 7.65 mm for the cam.
5. Flat face: s + s″ is least at the start of the return, 20 − 90 = −70 mm, so Rb + s + s″ = −40 mm. The cam turns back from 180° to 200°; the base must exceed 70 mm. The touching point goes 15.00 mm right and 30.00 mm left, so the face is at least 45.00 mm.

**Results.**
- tip radius: answer: 24.00 mm; cam there: answer: 14.00 mm
- return at which the cam comes to a point: answer: 32.86°
- flat face: base must exceed answer: 70 mm; face at least answer: 45.00 mm

<!-- source: c05 L27, L63 to L84 -->

<!-- block: C05-P003 kind: practice -->

### Over the limit, and what base circle fixes it?

**Given.** A cycloidal rise of 25 mm over 100°, dwell 40°, cycloidal return over 120°, dwell 100°; base 28 mm, roller 9 mm, in line; limit 30°.

**Find.** Is it over the limit? What base circle brings it to 30°? Is it undercut?

**Fields.**
- largest on the rise: answer: 30.7° at answer: 44.8°
- largest on the return: answer: 26.4°
- least base circle: answer: 29.39 mm
- in whole millimetres: answer: 30 mm
  - slip: 29 mm. "29 mm leaves the rise just over 30°; round up."
  - slip: 38.39 mm or 39 mm. "That is the prime circle; take off the roller."
- tightest convex pitch radius: answer: 32.75 mm at answer: 73.1°
- undercut: answer: no, the cam has 23.75 mm left

**Hints.**
1. "Check both strokes; the shorter one with the same lift is usually worse."
2. "To find the base circle, use the Experiment: open More, change the cam to this one, then press Find the least."

**Solution.** Rise 30.7° at 44.8° and return 26.4°: the rise is over. Least base 29.39 mm (prime 38.39 mm), so 30 mm; with 30 mm the return is 25.4°. Tightest convex pitch radius 32.75 mm at 73.1°, cam 23.75 mm: not undercut.

<!-- source: c05 L100 to L105 -->

<!-- block: C05-P004 kind: practice -->

### Compare three laws

**Given.** Lift 18 mm in 80° of cam turn at 25 rad/s. Compare simple harmonic, cycloidal and the 3-4-5 polynomial.

**Fields.**
- stroke time: answer: 0.0559 s
- simple harmonic: peak velocity answer: 0.506 m/s; acceleration answer: 28.5 m/s²; jerk answer: 1600 m/s³
- cycloidal: peak velocity answer: 0.645 m/s; acceleration answer: 36.3 m/s²; jerk answer: 4080 m/s³
- 3-4-5: peak velocity answer: 0.604 m/s; acceleration answer: 33.3 m/s²; jerk answer: 6200 m/s³
- which has a step in acceleration at the ends: answer: simple harmonic only

**Hints.**
1. "Stroke time T = β/ω, β in radians."
2. "Peaks: SHM (π/2, π²/2, π³/2) × h/T, h/T², h/T³; cycloidal (2, 2π, 4π²); 3-4-5 (15/8, 10/√3, 60)."

**Solution.** T = 0.0559 s. SHM 0.506 m/s, 28.5 m/s², 1600 m/s³, with a step of 28.5 m/s² at each end; cycloidal 0.645, 36.3, 4080, no step; 3-4-5 0.604, 33.3, 6200, no step.

<!-- source: c05 L94 to L97 -->

<!-- block: C05-P005 kind: worked -->

### The least base circle for both rules

**Given.** In line, base 30, roller 10, lift 20 mm; rise 120° simple harmonic, dwell 60°, return 30° simple harmonic, dwell 150°; limit 30°.

**Find.** Is the cam on base 30 undercut? What is the least base circle that avoids undercutting, and the least that also meets the limit?

**Steps.**
1. On base 30: the tightest convex pitch radius is 8.57 mm, less than the 10 mm roller, so it is undercut. The return also reaches 50.8°.
2. No undercutting by the tip formula: s″ = −360 mm at the tip. The pointed cam has ρ = Rr, so r² = Rr(r − s″): r² − 10r − 3600 = 0, r = 65.21 mm. The prime circle is 65.21 − 20 = 45.21 mm, the base 35.21 mm.
3. The lab's search agrees: 35.21 mm, a point at 180°. Base 35 is still undercut; 36 is not.
4. The 30° limit needs a base of 84.40 mm. The larger governs: 85 mm whole.
5. Cost: a cam more than twice the radius. A longer return would be cheaper.

**Results.**
- base 30: tip radius answer: 8.57 mm; return angle answer: 50.8°
- least base for no undercutting: answer: 35.21 mm
- least base for 30°: answer: 84.40 mm
- whole-millimetre base: answer: 85 mm

<!-- source: c05 L106 to L116 -->

<!-- block: C05-P006 kind: practice -->

### Where is the tightest bend?

**Given.** In line, base 28, roller 9, lift 25 mm; rise 100° cycloidal, dwell 40°, return 50° cycloidal, dwell 170°; limit 30°. Is it undercut? What base circle meets both rules?

**Fields.**
- base 28: largest on the return: answer: 49.9°
- tightest convex pitch radius: answer: 15.92 mm at answer: 150.3°
- least base for no undercutting: answer: 8.75 mm
- least base for 30°: answer: 78.38 mm
- whole millimetres: answer: 79 mm

**Feedback.** If you used the tip formula at the tip: "Here s″ is zero at the tip, so the formula gives ρ = r there; the tightest bend is at 150.3°."

**Hints.**
1. "The cycloidal s″ is zero at the start of the return, so the tip formula gives ρ = r there: look elsewhere for the tightest bend."
2. "Run both searches and take the larger."

**Solution.** Base 28: return 49.9°, tightest convex pitch radius 15.92 mm at 150.3°: not undercut. No undercutting needs only 8.75 mm; 30° needs 78.38 mm, so 79 mm whole (rise 16.0°, return 29.8°).

<!-- source: c05 L119 to L126 -->

<!-- block: C05-P007 kind: worked -->

### A swinging follower

**Given.** A swinging roller follower: pivot 85 mm to the left of the cam centre, roller above the line from the cam centre to the pivot, arm 75 mm, base circle 30 mm, roller 10 mm, swing 15°; the cam turns anticlockwise. Rise 120° simple harmonic, dwell 60°, return 60° simple harmonic, dwell 120°. The limit chosen for this problem is 30°.

**Find.** Is each stroke within the limit, and is the cam undercut? Which of these changes meets the limit: a base circle of 35 mm, or a longer return?

**Steps.**
1. Rise 12.6°, return 35.5° at 210.0°: over the limit.
2. Tightest convex pitch radius 24.27 mm, more than the roller: not undercut.
3. A larger base circle with the pivot and arm kept makes it worse: base 35 gives 35.7°, because the arm no longer starts square to the line from the cam centre to the roller's centre. With the pivot moved to 90 mm as well: 31.1°.
4. Longer returns: 75° gives 30.8°, 80° gives 29.5°. The 80° return meets the limit; the bottom dwell falls from 120° to 100°.

**Results.**
- rise: answer: 12.6°; return: answer: 35.5°
- tightest pitch radius: answer: 24.27 mm
- base 35 and pivot 90: answer: 31.1°
- return of 75°: answer: 30.8°; return of 80°: answer: 29.5°

<!-- source: c05 L127 to L134, L143 -->

<!-- block: C05-P008 kind: practice -->

### A larger roller

**Given.** In line, lift 20 mm; rise 120° simple harmonic, dwell 60°, return 60° simple harmonic, dwell 120°. The base circle stays at 30 mm. What roller brings the return to 30°, and what is left for the cam?

**Fields.**
- with a 5 mm roller, return angle: answer: 34.4°; cam left: answer: 15.86 mm
- with a 20 mm roller, return angle: answer: 26.9°; cam left: answer: 10.62 mm
- least roller: answer: 12.92 mm
- in whole millimetres: answer: 13 mm
  - slip: 12 mm. "12 mm still gives 30.5°."
- cam left with 13 mm: answer: 12.94 mm

**Hints.**
1. "A larger roller enlarges the prime circle."
2. "Check the cam's radius left: pitch radius less roller."

**Solution.** Least roller 12.92 mm, so 13 mm: return 29.96°, cam radius left 12.94 mm against 14.00 mm with the 10 mm roller. Rollers of 5, 10, 15, 20 and 30 mm give 34.4°, 31.5°, 29.0°, 26.9° and 23.4° and leave 15.86, 14.00, 12.26, 10.62 and 7.65 mm.

<!-- source: c05 L52 to L61 -->

<!-- block: C05-P009 kind: worked -->

### Laws compared on one rise

**Given.** A 20 mm rise over 120° of cam turn in 0.100 s (cam at 200 rev/min); base 30, roller 10, in line. Only the rise is compared.

**Find.** For each law, the peaks of velocity, acceleration and jerk, the pressure angle and the tightest pitch radius on the rise.

**Steps.**
1. Peaks are a coefficient × h/T, h/T² and h/T³.
2. Simple harmonic: 0.314 m/s, 9.87 m/s², 310 m/s³, and a step of 9.87 m/s² where it meets each dwell, so its jerk is not finite there.
3. Uniform acceleration: the smallest peak acceleration, 8.00 m/s², but a step of 8.00 m/s² at each end and 16.0 m/s² at mid-stroke. Its jerk is zero between those joins and not finite at them.
4. Cycloidal and 3-4-5 have no step. Their price: peak velocity 0.400 and 0.375 m/s, acceleration 12.6 and 11.5 m/s², and on the rise 21.2° and 20.0° against 17.0°. The tightest pitch radius on the rise is 43.64 mm with simple harmonic motion, 37.02 mm with uniform acceleration, 38.86 mm with cycloidal and 40.00 mm with 3-4-5 (there the tightest point is the start, on the prime circle).

**Results.**
- simple harmonic: answer: 0.314 m/s; answer: 9.87 m/s²; answer: 310 m/s³; pressure angle answer: 17.0°; tightest radius answer: 43.64 mm
- uniform acceleration: acceleration answer: 8.00 m/s²; pressure angle answer: 20.9°; tightest radius answer: 37.02 mm
- cycloidal: acceleration answer: 12.6 m/s²; jerk answer: 790 m/s³; pressure angle answer: 21.2°; radius answer: 38.86 mm
- 3-4-5: acceleration answer: 11.5 m/s²; jerk answer: 1200 m/s³; pressure angle answer: 20.0°; radius answer: 40.00 mm

<!-- source: c05 L90 to L93, L247 to L250 -->

<!-- block: C05-P010 kind: practice -->

### Will a flat face follow this cam?

**Given.** A flat-faced follower on a 30 mm base circle: lift 12 mm, simple harmonic rise over 90°, dwell 30°, simple harmonic return over 60°, dwell 180°.

**Find.** Does the cam turn back on itself? What base circle does the face need, and how long must it be?

**Fields.**
- least Rb + s + s″ with base 30: answer: −12 mm
- base circle the face needs (it must exceed): answer: 42 mm
  - slip: 54 mm. "That is s″ alone; add the lift already reached."
  - slip: 12 mm. "That is the end of the rise; the start of the return is lower."
- least length of the face: answer: 30 mm

**Hints.**
1. "A flat face needs Rb + s + s″ to stay positive; look where s is large and s″ most negative."
2. "s″ = −h π²/(2β²) at the start of the return; at the end of the rise the same formula uses the rise angle."

**Solution.** At the end of the rise s + s″ = 12 − 24 = −12 mm; at the start of the return s + s″ = 12 − 54 = −42 mm, the lower of the two. Adding the base circle, the least Rb + s + s″ is 30 − 42 = −12 mm (the same figure as at the end of the rise, by chance, but a different quantity). It is below zero, so the cam turns back from 120° to 133.8°. The base circle must exceed 42 mm. The touching point goes 12 mm right and 18 mm left, so the face must be at least 30 mm long.

<!-- source: c05 L236 to L244 -->

---

## Assessment

One question at a time. You can retry as often as you like and ask for two hints per question. No answer is shown before you try. The answer rule is the same as for the solved problems.

<!-- block: C05-P101 kind: item lo: LO1 -->

### Which change brings it under the limit?

**Question.** In line, base 12 mm, roller 8 mm; lift 16 mm, simple harmonic rise over 90°, dwell 30°, simple harmonic return over 120°, dwell 120°; limit 30°.
(a) What is the largest pressure angle? (b) Which change meets the limit: the line 4 mm to the right, a rise over 100° (the last wait becomes 110°), or a cycloidal rise? (c) What is the largest pressure angle after it?

**Fields.**
- (a): answer: 30.8°
  - slip: 29.7. "That is at mid-rise; the largest is a little before it."
  - slip: 38.7. "Add the lift reached to the prime radius."
- (b): answer: a rise over 100°
  - slip: the line 4 mm to the right. "The return becomes 31.6°."
  - slip: a cycloidal rise. "Cycloidal rises faster in its middle: 37.0°."
- (c): answer: 28.2°
  - slip: 24.1. "That is the return."

**Hints.**
1. "Check both strokes."
2. "Moving the line helps the rise and hurts the return."

<!-- source: c05 L146 to L152 -->

<!-- block: C05-P102 kind: item lo: LO1 -->

### Move the line

**Question.** In line, base 30 mm, roller 10 mm, lift 20 mm; rise 120° simple harmonic, dwell 60°, return 60° simple harmonic, dwell 120°. (a) To which side should the follower line move to lower the return? (b) With it 3 mm to that side, what is the largest angle on the return and on the rise?

**Fields.**
- (a): answer: left
  - slip: right. "That raises the return."
- (b) return: answer: 28.9°
  - slip: 34.1. "That is 3 mm to the right."
  - slip: 31.5. "That is in line."
- (b) rise: answer: 20.3°
  - slip: 13.7. "That is 3 mm to the right."
  - slip: 17.0. "That is in line."

**Hints.**
1. "On a return s′ is negative."
2. "tan φ = (s′ − e)/(d + s)."

<!-- source: c05 L153 to L155 -->

<!-- block: C05-P103 kind: item lo: LO2 -->

### The radius at the tip

**Question.** In line, base 25 mm, roller 12 mm, lift 18 mm; a simple harmonic return over 50° starts straight after the top dwell. (a) What is the radius of the pitch curve at the tip? (b) What radius is left for the cam there?

**Fields.**
- (a): answer: 17.62 mm
  - slip: −49.1. "Subtract s″: it is negative."
  - slip: 8.91. "r is the prime radius plus the lift, 55 mm."
  - slip: 55. "That is r itself."
- (b): answer: 5.62 mm
  - slip: 17.62. "Take off the roller."

**Hints.**
1. "s″ = −h π²/(2β²) at the start of the return."
2. "ρ = r²/(r − s″), r = Rp + h."

<!-- source: c05 L156 to L159 -->

<!-- block: C05-P104 kind: item lo: LO2 -->

### The base circle a flat face needs

**Question.** A flat face, base 25 mm; lift 15 mm, simple harmonic rise over 100°, dwell 20°, simple harmonic return over 70°, dwell 170°. What is the least base circle the flat face needs?

| Point | s (mm) | s″ (mm) |
|---|---|---|
| Start of the rise | 0 | 24.30 |
| Middle of the rise | 7.5 | 0 |
| End of the rise | 15 | −24.30 |
| Start of the return | 15 | −49.59 |
| Middle of the return | 7.5 | 0 |
| End of the return | 0 | 49.59 |

**Fields.**
- answer: 34.59 mm
  - slip: 49.59. "Use s + s″, not s″ alone."
  - slip: 9.30. "That is the end of the rise; the start of the return is lower."
  - slip: 59.59. "That is the answer plus the base."

**Hints.**
1. "Add s and s″ in each row."
2. "The base must exceed minus the least value."

<!-- source: c05 L160 to L168 -->

<!-- block: C05-P105 kind: item lo: LO3 -->

### The least base circle for the limit

**Question.** A cam in line, roller 8 mm; lift 16 mm, simple harmonic rise over 90°, dwell 30°, simple harmonic return over 120°, dwell 120°. What is the least base circle, in whole millimetres, that keeps the pressure angle at or below 30°? Use Find the least in the Experiment.

**Fields.**
- answer: 13 mm
  - slip: 12 mm. "Rounded down: 12 mm is over the limit."
  - slip: 21 mm. "That is the prime circle."

**Hints.**
1. "In the Experiment, open More, change the cam to this one and press Find the least."
2. "Round up."

<!-- source: c05 L169 to L171 -->

<!-- block: C05-P106 kind: item lo: LO3 -->

### The least base circle without undercutting

**Question.** In line, roller 12 mm, lift 20 mm; a simple harmonic return over 40° starts straight after the top dwell. By the formula at the tip, what is the least base circle that is not undercut?

**Fields.**
- answer: 23.66 mm
  - slip: 35.66. "That is the prime circle."
  - slip: 55.66. "That is r."
  - slip: 43.66. "Take off the lift too."

**Hints.**
1. "The cam comes to a point when ρ = Rr: r² = Rr (r − s″)."
2. "Base = r − h − Rr."

<!-- source: c05 L172 to L174 -->

<!-- block: C05-P107 kind: item lo: LO4 -->

### No step in acceleration

**Question.** Which laws have no step in acceleration at the ends of a stroke: uniform velocity, simple harmonic, uniform acceleration, cycloidal, 3-4-5 polynomial? Choose all that apply.

**Fields.**
- answer: cycloidal and 3-4-5 polynomial
  - slip: uniform velocity. "Its velocity jumps; its acceleration is not finite there."
  - slip: simple harmonic. "Its acceleration starts at its peak."
  - slip: uniform acceleration. "Its acceleration is steady, but it jumps where the stroke meets the dwell."

**Hints.**
1. "Look at the acceleration where the stroke meets the dwell."
2. "Uniform velocity's velocity jumps there, so its acceleration is not finite."

<!-- source: c05 L175 to L181 -->

<!-- block: C05-P108 kind: item lo: LO4 -->

### Two peak accelerations

**Question.** Lift 15 mm in 90° of cam turn at 30 rad/s. What is the peak acceleration with simple harmonic motion, and with cycloidal motion?

**Fields.**
- simple harmonic: answer: 27.0 m/s²
  - slip: 0.0082. "Use the angle in radians."
- cycloidal: answer: 34.4 m/s²
  - slip: 1.80. "2πh/T is not an acceleration; divide by T squared."

**Hints.**
1. "T = β/ω, β in radians."
2. "Simple harmonic π²/2 × h/T², cycloidal 2π × h/T²."

<!-- source: c05 L182 to L184 -->

---

## Recap

<!-- block: C05-RC kind: recap -->

**The three numbers.** The largest pressure angle of each stroke; the smallest radius left for the cam; the steps in acceleration.

**Changes.** Base circle (larger cam); offset (helps one stroke, hurts the other); longer stroke (less dwell); larger roller (less cam left); smoother law (higher peaks).

**Undercutting.** Pitch curve's convex radius less than the roller: undercut; equal: pointed. At the tip of an in-line cam, ρ = r²/(r − s″), with r = Rp + h. A flat face needs Rb + s + s″ > 0.

**Least base circle.** Find it for each rule and take the larger; round up to a whole millimetre.

**Take-away.** A cam that can be drawn is not always a cam that can work.

**Limits of this lab.** Perfect parts, always in contact; the 30° figure is a guide; one change at a time.

**Mistakes to leave behind.**
- Not every displacement diagram can be made into a cam.
- A bigger roller is not always safer.
- A smoother law is not better in every way.
- An offset lowers one stroke and raises the other.
- A flat face has no pressure angle but it still has a limit.
- A larger base circle does not always lower the angle of a swinging follower.
- The tightest bend is not always at the tip.

**Next.** This ends the cam topics.
