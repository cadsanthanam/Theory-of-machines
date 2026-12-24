<!--
Front matter (not learner text)
topic: D10 Dynamic link forces, lesson manuscript
draft revision 0.3 for SSOT revision 0.3, 24 December 2026; audit repair of 0.3 the same day
status: draft, written on the owner's instruction of 24 December 2026; no faculty review, no source check. Draft content; faculty review pending.
not learner text: every HTML comment (block markers, field keys, source lines) and every line starting with "Meta:".
digits: in the comment after a field line, digits is the number of significant figures shown (a port turns it into the app's decimals).
-->

# Dynamic link forces

<!-- block: D10-overview kind: overview -->
## Overview
Meta: SSOT 1.3 and 3.1; [Memory] statements: the idea of an inertia force, the wrong ideas; figure D10-FIG1

**Question.** How much harder must the pins work when the linkage runs fast?

A packaging machine rocks an arm back and forth with a four-bar linkage. When it runs fast, its pins wear quickly. Its motor also needs more torque than the load alone would ask for.

The reason is that the links never move steadily. The coupler and the rocker speed up, slow down and turn back. Something must push them to do it, and that push comes through the pins.

Here is the one idea of this topic. A moving link needs a force to speed up its mass centre, and a couple to change how fast it turns. At a given crank angle, both grow with the square of the crank speed.

You will meet one linkage all the way through. The crank is 30 mm, the coupler 60 mm, the rocker 70 mm and the frame 80 mm. The crank turns at a steady 100 rad/s.

Time: about 50 minutes.

By the end you can:
- find the inertia force and the inertia couple of each moving link;
- draw each link on its own and solve for the four pin forces and the driving torque;
- check the driving torque by a power balance;
- say how the forces change with speed, and how the torque changes over a turn.

**Your guess.** The crank turns at a steady speed and nothing loads the rocker. What torque does the crank need? (a) None, because the speed is steady. (b) A torque that is the same all the way round. (c) A torque that changes all the way round. — **Note.** Write your guess down. The third experiment will answer it.

**Figure 1: The linkage.** Draw: the linkage to scale, with the fixed pivots O2 and O4 80 mm apart on a level frame line. The crank O2A is 30 mm long and points straight up. The coupler AB is 60 mm and the rocker O4B is 70 mm, with B above the frame line. Label "crank", "coupler", "rocker", "100 rad/s", and an arrow for x to the right and y up. **Text alternative:** A level frame with two fixed pivots 80 mm apart, O2 on the left and O4 on the right. The 30 mm crank stands straight up at O2, labelled 100 rad/s. The 60 mm coupler goes right and up from A to B. The 70 mm rocker goes from B down to O4.

**Before you start.** In Four-bar acceleration you found how fast each link speeds up and turns faster. Here those accelerations tell us what forces the pins must give.
- Four-bar chain: which link is the crank, the coupler, the rocker and the frame.
- Relative velocity of the four-bar: the speeds of A and B and how fast each link turns.
- Four-bar acceleration: the accelerations of A and B and how fast the turning of each link changes.
- Newton's second law, the turning effect (moment) of a force, and a free-body diagram of a body at rest.
<!-- /block -->

<!-- block: D10-scope kind: scope -->
## Scope
Meta: SSOT 1.2 Excluded, 2.1 Assumptions

The links are stiff and the pins have no friction. The crank turns at a steady speed. Its own mass centre sits on its pivot, so the crank needs no inertia force. The coupler and the rocker are thin uniform bars, so each mass centre is at the middle. A load on the rocker, when there is one, is a steady couple that never changes. The linkage lies flat unless a case says it stands upright; then the weights act as well.

Left out: a slider-crank with a heavy connecting rod, a crank that speeds up or slows down, friction, force polygons drawn to scale, balancing of linkages, six-bar linkages and bending links. Also left out are the single offset force that can stand for a link's inertia force and inertia couple together, the two-point-mass model of a link, and the correction couple that goes with that model.
<!-- /block -->

<!-- block: D10-symbols kind: symbols -->
## Symbols
Meta: SSOT 2.1, 2.4 and 2.5

| Symbol | Meaning | Unit |
|---|---|---|
| O2, O4 | Fixed pivots of the crank and of the rocker | — |
| A, B | Pin between crank and coupler; pin between coupler and rocker | — |
| G3, G4 | Mass centres of the coupler and of the rocker | — |
| θ2 | Crank angle from the frame line, counter-clockwise | degree |
| ω2 | Crank speed, steady, counter-clockwise positive | rad/s |
| ω3, ω4 | Angular velocities of the coupler and the rocker | rad/s |
| α3, α4 | Angular accelerations of the coupler and the rocker | rad/s² |
| a_A, a_B | Accelerations of the pins A and B | m/s² |
| a_G3, a_G4 | Accelerations of the two mass centres | m/s² |
| m2, m3, m4 | Masses of crank, coupler and rocker | kg |
| I3, I4 | Moments of inertia of coupler and rocker about their mass centres | kg·m² |
| F_ij | Force of link i on link j. Link 1 is the frame, 2 the crank, 3 the coupler, 4 the rocker | N |
| T | Torque on the crank from its shaft, counter-clockwise positive | N·m |
| M4 | Load couple on the rocker, counter-clockwise positive | N·m |
| g | Gravity: an arrow of size 9.80665 m/s² that points straight down; zero when the linkage lies flat | m/s² |
| P3, P4 | Weight plus inertia force on the coupler, and on the rocker | N |
| C3, C4 | All couples on the coupler, and on the rocker | N·m |
| u, w | Arrows from O4 to B, and from A to B | m |

Directions: x to the right, y up, counter-clockwise positive. For two arrows p and q in the plane, p × q = p_x q_y − p_y q_x. A force F at a place r from a point turns about that point with the moment r × F.

Places are measured from O2. In a formula the letter of a point, such as A, G3 or O4, also stands for the arrow from O2 to that point. So A × F32 uses the arrow from O2 to A, and G4 − O4 is the arrow from O4 to G4. The problems give lengths in mm; change them to metres in every moment.
<!-- /block -->

<!-- block: D10-C1 kind: concept -->
### 1. The mass centres move with the pins
Meta: SSOT 3.2 C1; [Memory] statements: the acceleration of the middle point of a rigid link (2.3); figure D10-FIG2

**In one line.** The middle of a link accelerates halfway between its two ends.

The four-bar acceleration topic gave you the accelerations of A and B. It also gave how fast the turning of the coupler and of the rocker changes. Each link here has its mass centre G at its middle.

A point halfway along a stiff link has the average of the accelerations of its ends. For the coupler the ends are A and B. For the rocker one end, O4, is fixed, so its acceleration is zero.

**Equations.**
- a_G3 = (a_A + a_B) / 2
- a_G4 = a_B / 2

**Example.** At 100 rad/s with the crank at 90°, a_A = (0, −300) m/s² and a_B = (−126.4, −160.8) m/s². So a_G3 = (−63.22, −230.4) m/s², of size 238.9 m/s². And a_G4 = (−63.22, −80.41) m/s², of size 102.3 m/s².

**Quick check.** How does the acceleration of the middle of the rocker compare with that of its tip B? Options: (a) Half as large, same direction. (b) The same. (c) Twice as large. Answer: (a). Replies: (a) Right. O4 does not accelerate, so the middle has half of a_B. (b) Not quite. Points nearer the fixed pivot accelerate less. (c) Not quite. The tip is farthest from the pivot, so it accelerates most.

**Figure 2, part 1: The accelerations.** Draw: the linkage at 100 rad/s with the crank at 90°, with arrows for a_A and a_B at the pins and for a_G3 and a_G4 at the middles, all to one printed scale. **Text alternative:** At 100 rad/s with the crank at 90°: a_A is (0, −300) m/s², straight down from A, and a_B is (−126.4, −160.8) m/s², down and to the left from B. At the middle of the coupler a_G3 is (−63.22, −230.4) m/s², and at the middle of the rocker a_G4 is (−63.22, −80.41) m/s².
<!-- /block -->

<!-- block: D10-C2 kind: concept -->
### 2. Inertia force and inertia couple
Meta: SSOT 3.2 C2; [Memory] statements: d'Alembert's inertia force and couple (2.4.1); figure D10-FIG2

**In one line.** Add a force −m a_G at G and a couple −I α, and the moving link balances like a body at rest.

A mass centre that accelerates needs a net force m a_G. A link whose turning speed changes needs a net couple I α about its mass centre.

We can write these needs in another way. Draw an extra force on the link, the inertia force, equal to −m a_G. It acts at the mass centre and points against the acceleration. Draw an extra couple, the inertia couple, equal to −I α. It turns against α.

With these two added, all the forces on the link add up to zero, and so do all their moments. You can then use the rules you know from bodies at rest.

For a thin uniform bar of mass m and length L, I = m L² / 12 about the middle.

**Equations.**
- inertia force = −m a_G, acting at G
- inertia couple = −I α
- uniform bar: I = m L² / 12

**Example.** The coupler has 0.20 kg and I = 0.000060 kg·m². Its inertia force is (12.64, 46.08) N, of size 47.8 N. Its inertia couple is −0.186 N·m, which is clockwise. The rocker has 0.24 kg and I = 0.000098 kg·m². Its inertia force has size 24.5 N and its couple is −0.256 N·m.

**Quick check.** Where does the coupler's inertia force act? Options: (a) At pin A. (b) At pin B. (c) At the middle of the coupler. Answer: (c). Replies: (a) Not quite. The pin force acts at A. The inertia force belongs to the mass. (b) Not quite. The pin force acts at B. The inertia force belongs to the mass. (c) Right. It acts at the mass centre.

**Figure 2, part 2: The coupler with its inertia load.** Draw: the coupler alone, with a dashed arrow at its middle pointing up and right, labelled "inertia force", and a dashed curved arrow turning clockwise, labelled "inertia couple". Show a_G3 as a faint arrow pointing the opposite way. **Text alternative:** The coupler alone. The dashed inertia force at its middle is (12.64, 46.08) N, of size 47.8 N, up and to the right, opposite to a_G3 = (−63.22, −230.4) m/s². The dashed curved arrow is the inertia couple, 0.186 N·m clockwise, opposite to the angular acceleration.
<!-- /block -->

<!-- block: D10-C3 kind: concept -->
### 3. One free-body diagram for each link
Meta: SSOT 3.2 C3; [Memory] statements: action and reaction at a pin; figure D10-FIG3

**In one line.** Draw each link alone with every force on it, and give each pin one pair of equal and opposite forces.

Draw the crank, the coupler and the rocker apart. On each one put the pin forces at its two ends. Add its weight if the linkage stands upright. Add the load couple on the rocker. Add the inertia force and the inertia couple.

At a pin, two links push on each other. The force of link i on link j is F_ij. The force of link j on link i is F_ji, equal and opposite. So each pin gives one unknown force, not two.

The crank also has the torque T from its shaft. Count the unknowns: four pin forces with two parts each, and T. That makes nine. Three links with three balance equations each give nine equations.

**Equations.**
- F_ji = −F_ij at every pin
- on each link: sum of forces = 0, sum of moments = 0, with the inertia force and couple included

**Example.** At pin B the rocker pushes the coupler with F43. The coupler pushes the rocker with F34 = −F43.

**Quick check.** At pin B the rocker pushes the coupler up and to the right. Which way does the coupler push the rocker? Options: (a) Down and to the left. (b) Up and to the right. (c) It does not push back. Answer: (a). Replies: (a) Right. The two forces are equal and opposite. (b) Not quite. That would leave the pin with a net force. (c) Not quite. A pin always acts on both links.

**Figure 3: The three diagrams.** Draw: crank, coupler and rocker drawn apart, each with its pin forces as solid arrows, the inertia forces dashed at G3 and G4, the inertia couples as dashed curved arrows, and the torque T on the crank. At each pin draw the two arrows of the pair with equal length and opposite directions, with the same number on both. **Text alternative:** Three separate links at 100 rad/s with the crank at 90°. The pin forces have size 52.5 N at A, 18.1 N at B, 52.5 N at O2 and 22.7 N at O4. The dashed inertia forces are 47.8 N on the coupler and 24.5 N on the rocker, with clockwise inertia couples of 0.186 and 0.256 N·m. The crank has T = 0.913 N·m counter-clockwise. Every arrow at a pin on one link has an equal, opposite partner on the neighbouring link.
<!-- /block -->

<!-- block: D10-C4 kind: concept -->
### 4. Solve link by link, rocker first
Meta: SSOT 3.2 C4 and 2.4.3; [Memory] statements: the order of solution; figure D10-FIG4

**In one line.** Two moment equations give the force at B; the force sums then give everything else.

Start with the rocker. Take moments about O4. The unknown force at O4 has no moment there, so only F43 is unknown.

Go to the coupler. Take moments about A. The unknown force at A drops out, and again only F43 is unknown.

These are two equations for the two parts of F43. After that each force sum gives one more pin force. The crank's moment about O2 gives the driving torque.

**Equations.**
- P4 = weight + inertia force of the rocker; C4 = inertia couple + load couple
- rocker about O4: u × F43 = k1, with k1 = (G4 − O4) × P4 + C4
- coupler about A: w × F43 = k2, with k2 = −[(G3 − A) × P3 + C3]
- D = u × w; F43x = (k1 w_x − u_x k2) / D; F43y = (k1 w_y − u_y k2) / D
- F14 = F43 − P4; F32 = F43 + P3; F12 = −F32 − m2 g; T = −A × F32

**Example.** At 100 rad/s with the crank at 90° and no load, F43 has size 18.1 N. The driving torque is +0.913 N·m.

**More.** The two equations fail only when the coupler and the rocker lie in one straight line. Then D = 0 and the pin forces have no single value. Our linkage never gets there.

**Quick check.** Why start with the rocker and the coupler, not the crank? Options: (a) Their moment equations leave only the force at B unknown. (b) The crank has no forces on it. (c) The rocker is always the heaviest link. Answer: (a). Replies: (a) Right. Each moment centre removes one unknown force. (b) Not quite. The crank carries the force at A and the force at O2. (c) Not quite. The order does not depend on the masses.

**Figure 4: The order of solution.** Draw: the three diagrams of Figure 3 numbered 1 rocker about O4, 2 coupler about A, 3 force sums, 4 crank about O2. **Text alternative:** A numbered path: 1, the rocker, moments about O4; 2, the coupler, moments about A, which with step 1 gives the force at B; 3, force sums for the other pins; 4, the crank, moments about O2, which gives T.
<!-- /block -->

<!-- block: D10-C5 kind: concept -->
### 5. Check the torque by power
Meta: SSOT 3.2 C5 and 2.4.4, 2.4.5; [Memory] statements: frictionless pins do no net work; figure D10-FIG5

**In one line.** The power put in equals the rate at which the links gain kinetic energy.

A pin with no friction does no work overall. So the power from the crank shaft, plus the power from the load and from the weights, goes into the motion of the links. The torque power is T ω2. The load power is M4 ω4.

The links gain kinetic energy at the rate of m a_G · v_G plus I α ω, added over the coupler and the rocker. The crank adds nothing, because it turns steadily about its mass centre.

This gives T a second way. If the two answers disagree, one of them has a mistake.

When the linkage turns very slowly in a flat plane, the kinetic energy hardly changes. Then T ω2 + M4 ω4 = 0: the crank puts in what the load takes.

**Equations.**
- T ω2 + M4 ω4 + sum of m g · v_G = sum of (m a_G · v_G + I α ω)
- very slow, flat: T = −M4 ω4 / ω2

**Example.** In our linkage at 100 rad/s with the crank at 90°, the four terms add to 91.29 W. With no load and no weight, T = 91.29 / 100 = 0.913 N·m, as before.

**Quick check.** The links gain kinetic energy at 91.29 W while the crank turns at 100 rad/s, with no load and no weight. What is T? Options: (a) 0.913 N·m. (b) 9129 N·m. (c) 91.29 N·m. Answer: (a). Replies: (a) Right. Divide the power by the speed. (b) Not quite. Power is torque times speed, so divide, do not multiply. (c) Not quite. That is the power in watts, not the torque.

**Figure 5: Where the power goes.** Draw: one bar for T ω2 beside a stack of the four terms: coupler moving 58.33 W, coupler turning −4.030 W, rocker moving 27.74 W, rocker turning 9.248 W. **Text alternative:** The four terms are: coupler moving +58.33 W, coupler turning −4.030 W, rocker moving +27.74 W and rocker turning +9.248 W. Three terms add and one takes away, and the total, 91.29 W, is as tall as the bar for the crank's power.
<!-- /block -->

<!-- block: D10-C6 kind: concept -->
### 6. Speed counts twice
Meta: SSOT 3.2 C6 and 2.4.6; [Memory] statements: the square law at a fixed position; figure D10-FIG6

**In one line.** At the same crank angle, twice the speed needs four times the inertia forces.

At one crank angle every acceleration of the linkage grows with the square of the crank speed. So the inertia forces and couples do too. With no weight and no load, the pin forces and the torque follow them.

Weight does not grow with speed, and neither does a steady load. When these act too, only the inertia part grows with the square.

**Equations.**
- no weight, no load: forces and T grow as ω2²
- in general: answer = slow-turning part (weight and load) + inertia part

**Example.** With the crank at 90° and no load, the torque is 0.00913 N·m at 10 rad/s, 0.228 N·m at 50 rad/s and 0.913 N·m at 100 rad/s. The force at pin A is 0.525 N, 13.1 N and 52.5 N.

**More.** Stand the linkage upright at 10 rad/s, with the crank still at 90°. The weights then give −0.02337 N·m and the inertia only +0.00913 N·m. The weights matter 2.56 times as much. At 100 rad/s they matter only 0.0256 times as much.

**Quick check.** The crank runs ten times as fast, with no weight and no load. How many times the torque? Options: (a) 10. (b) 100. (c) 1000. Answer: (b). Replies: (a) Not quite. Accelerations grow with the square of the speed. (b) Right. Ten squared is a hundred. (c) Not quite. The square, not the cube.

**Figure 6: Torque against speed.** Draw: a graph of the torque at 90° against crank speed, a curve that bends upward through the points at 10, 50 and 100 rad/s. **Text alternative:** A curve through 0.00913 N·m at 10 rad/s, 0.228 N·m at 50 rad/s and 0.913 N·m at 100 rad/s. It is almost flat at low speed and climbs steeply at high speed.
<!-- /block -->

<!-- block: D10-C7 kind: concept -->
### 7. Over a turn the torque goes both ways
Meta: SSOT 3.2 C7 and 2.4.7; [Memory] statements: zero mean torque without friction; figure D10-FIG7

**In one line.** At a steady speed the crank pushes at some angles and holds back at others, and the average is zero.

The links gain kinetic energy in one part of the turn and give it back in another. While they gain it, the crank must push. While they give it back, the crank must hold back.

After one turn everything is where it started, with the same speeds. So the work put in over a whole turn is zero, when nothing is lost to friction. A steady couple on the rocker does not change this. It resists while the rocker swings one way and helps while it swings back.

**Equations.**
- average of T over one turn = 0 (steady speed, no friction, steady load couple)

**Example.** At 100 rad/s with no load, T reaches +1.81 N·m near 329° and −2.95 N·m near 15°. The rocker swings through 51.6°. With a 1.5 N·m couple on it, the load takes 1.351 J on one swing and gives it back on the other.

**More.** A real linkage has friction, so a real motor must give some torque on average.

**Quick check.** Over one whole turn at a steady speed, what does the crank do with energy? Options: (a) It puts energy in. (b) It takes energy out. (c) Neither: what goes in comes back. Answer: (c). Replies: (a) Not quite. The links end with the same speeds as they began. (b) Not quite. The links have not lost any energy either. (c) Right. The work over the turn is zero.

**Figure 7: One turn.** Draw: the torque T against crank angle from 0° to 360°, with the zero line bold. Shade the parts above zero and below zero with different patterns. Mark the two positions where the rocker stops, at 48.19° and 240°. **Text alternative:** At 100 rad/s with no load, a wavy curve that starts at −1.48 N·m at 0°, has its lowest value, −2.95 N·m, near 15° and its highest, +1.81 N·m, near 329°. The rocker stops are marked at 48.19° and 240°. The areas above and below zero are equal.
<!-- /block -->

<!-- block: D10-C8 kind: concept -->
### 8. The frame feels the shake
Meta: SSOT 3.2 C8 and 2.4.8; [Memory] statements: internal pin forces cancel; figure D10-FIG8

**In one line.** The force of the moving links on the frame is their weights plus their inertia forces.

Add up the forces on all three moving links. The pin forces at A and B come in equal and opposite pairs, so they cancel. What is left is the force at O2 and at O4, and these balance the weights and inertia forces.

So the frame feels the weights of the links plus the inertia forces of the coupler and the rocker. The inertia part changes all the time and shakes the machine. Balancing tries to make it small. The frame also feels a turning effect, from where these forces act and from the crank's shaft. That turning effect is left out here.

**Equations.**
- force on the frame = −(F12 + F14) = sum of m g − sum of m a_G

**Example.** At 100 rad/s with the crank at 90°, the crank pushes the frame at O2 with (30.43, 42.80) N. The rocker pushes it at O4 with (−2.616, 22.58) N. Together they give (27.81, 65.38) N.

**Quick check.** Do the forces at pin B add to the force on the frame? Options: (a) No. They act between two moving links and cancel. (b) Yes, both of them. (c) Only the one on the rocker. Answer: (a). Replies: (a) Right. A pair of equal and opposite forces adds to zero. (b) Not quite. Both act inside the linkage, and they cancel. (c) Not quite. Its partner on the coupler cancels it.

**Figure 8: The force on the frame.** Draw: the frame alone with the two forces at O2 and O4 and their sum drawn tip to tail. **Text alternative:** At 100 rad/s with the crank at 90°: an arrow of (30.43, 42.80) N at O2 and one of (−2.616, 22.58) N at O4. Their total, (27.81, 65.38) N, points up and a little to the right.
<!-- /block -->

<!-- block: D10-A001 kind: activity -->
### Activity 1. Slowly, with a load
Meta: preset: linkage 30, 60, 70, 80 mm, open assembly, flat, crank 90°, load couple M4 = −1.5 N·m on the rocker, paused, no force arrows; action: Turn slowly (crank speed set to the slow-turning limit); handle: the crank-angle cursor; SSOT 3.3

**Start.** The linkage is flat with the crank at 90°. A couple of 1.5 N·m turns the rocker clockwise.

**Predict (not marked).** Which pin carries the most force: O2, A, B, O4, or are they all the same?

**Do.** Choose Turn slowly. Then move the crank with the cursor.

**Look for.** The force at each pin and the torque the crank needs.

**What you should see.** At 90° every pin carries the same 21.7 N, and the crank needs 0.541 N·m.

**Why.** Turning slowly, the links need no force to speed them up, and lying flat their weights do nothing here. The coupler is pushed only at its two ends, so the two forces lie along it and are equal. The crank puts in just the power the load takes: T = 1.5 × 0.3606 = 0.541 N·m, where 0.3606 is ω4 / ω2.

**More.** Move the cursor to 48.19° or 240°. The rocker stops there, and the crank needs no torque, although the pins still carry the load: 25.2 N at 48.19° and 21.7 N at 240°. Over a turn the torque runs from −0.914 to +0.651 N·m. Stand the linkage upright: the weights alone ask for −0.0234 N·m, so with the load the crank needs 0.517 N·m at 90°, and the pins no longer carry equal forces.
<!-- /block -->

<!-- block: D10-A002 kind: activity -->
### Activity 2. Now fast
Meta: preset as A001 but no load, speed selector 10, 50, 100 rad/s with 100 selected but not run; handle: the speed selector; completion: two different speeds run; SSOT 3.3

**Start.** The same linkage, flat, crank at 90°, with no load.

**Predict (not marked).** At 100 rad/s, how many times the torque of 10 rad/s: 10, 100 or 1000?

**Do.** Run it at 10, then 50, then 100 rad/s.

**Look for.** The torque and the force at pin A at each speed.

**What you should see.** At 10 rad/s the crank needs 0.00913 N·m and pin A carries 0.525 N. At 50 rad/s the values are 0.228 N·m and 13.1 N. At 100 rad/s they are 0.913 N·m and 52.5 N. Ten times the speed gives a hundred times the torque.

**Why.** At the same crank angle every acceleration grows with the square of the speed, and here only the accelerations call for force.

**More.** The dashed arrows are the inertia forces at the middles of the coupler and the rocker. Put the 1.5 N·m load back: at 100 rad/s the torque is 1.454 N·m, which is 0.913 plus 0.541. With the load on, ten times the speed no longer gives a hundred times the torque. Stand the linkage upright at 10 rad/s with no load: the torque is −0.0142 N·m, so the crank holds back.
<!-- /block -->

<!-- block: D10-A003 kind: activity -->
### Activity 3. Round a turn
Meta: preset: flat, 100 rad/s, no load, crank 90°, torque axis empty until Play; handle: Play and the crank-angle cursor; SSOT 3.3

**Start.** The linkage is at 90°, flat, with no load.

**Predict (not marked).** Over one turn, does the crank put in energy, take it out, or neither?

**Do.** Press Play and watch one full turn. Then move the cursor along the curve.

**Look for.** Where the torque is above zero and where it is below.

**What you should see.** The crank has to push up to 1.81 N·m and hold back up to 2.95 N·m. Over a whole turn the two balance.

**Why.** The links gain kinetic energy and then give it back. After one turn they move just as they did at the start.

**More.** The turn takes 8 s on screen; at 100 rad/s the real turn takes 0.0628 s. The largest push is at 329.1° and the largest hold-back at 15.1°. The rocker stops at 48.19° and at 240°. Pin forces also rise and fall: the force at A reaches 166 N at 28.4°. The torque every 30° from 0° is, in N·m: −1.48, −1.80, 0.952, 0.913, 0.124, −0.610, −0.794, −0.410, −0.0217, 0.338, 0.991, 1.81.
<!-- /block -->

<!-- block: D10-P001 kind: worked -->
### Worked example 1. The linkage at speed
Meta: objectives LO1, LO2, LO3; fixture D10-F2; SSOT 3.4

**Problem.** The four-bar has crank 30 mm, coupler 60 mm, rocker 70 mm and frame 80 mm, and lies flat. The crank turns at a steady 100 rad/s counter-clockwise and is at 90°. Its mass centre is at O2. The coupler is a uniform bar of 0.20 kg and the rocker one of 0.24 kg. There is no load. Find the inertia force and couple of each link, the pin forces and the driving torque.

**Given.**
- A = (0, 30) mm, B = (49.96, 63.23) mm, O4 = (80, 0) mm
- G3 = (24.98, 46.61) mm, G4 = (64.98, 31.61) mm
- ω3 = −21.68 rad/s, ω4 = +36.06 rad/s
- α3 = +3098 rad/s², α4 = +2617 rad/s²
- a_A = (0, −300) m/s², a_B = (−126.4, −160.8) m/s²

**Find.**
- Size of the coupler's inertia force — **answer 47.8 N** · tolerance within 0.01 N + 1 % <!-- field: fi3; digits: 3; source: d10:L30 -->
- Coupler's inertia couple — **answer −0.186 N·m** · tolerance within 0.001 N·m + 1 % <!-- field: ci3; digits: 3; source: d10:L31 -->
- Size of the rocker's inertia force — **answer 24.5 N** · tolerance within 0.01 N + 1 % <!-- field: fi4; digits: 3; source: d10:L32 -->
- Rocker's inertia couple — **answer −0.256 N·m** · tolerance within 0.001 N·m + 1 % <!-- field: ci4; digits: 3; source: d10:L33 -->
- Size of F43 — **answer 18.1 N** · tolerance within 0.01 N + 2 % <!-- field: f43; digits: 3; source: d10:L38 -->
- Size of F12 — **answer 52.5 N** · tolerance within 0.01 N + 2 % <!-- field: f12; digits: 3; source: d10:L36 -->
- Size of F14 — **answer 22.7 N** · tolerance within 0.01 N + 2 % <!-- field: f14; digits: 3; source: d10:L39 -->
- Driving torque T — **answer 0.913 N·m** · tolerance within 0.001 N·m + 2 % <!-- field: torque; digits: 3; source: d10:L40 -->

**Note.** The steps keep more figures than they print. If you work from the printed numbers, the last figures can differ a little.

**Solution.**
1. Mass centres: a_G3 = (a_A + a_B) / 2 = (−63.22, −230.4) m/s².
2. The rocker's mass centre: a_G4 = a_B / 2 = (−63.22, −80.41) m/s².
3. Inertias: I3 = 0.20 × 0.060² / 12 = 0.000060 kg·m².
4. Rocker: I4 = 0.24 × 0.070² / 12 = 0.000098 kg·m².
5. Coupler inertia force P3 = −0.20 a_G3 = (12.64, 46.08) N, size 47.78 N.
6. Coupler inertia couple C3 = −I3 α3 = −0.1859 N·m, clockwise.
7. Rocker: P4 = −0.24 a_G4 = (15.17, 19.30) N, size 24.55 N.
8. Its couple C4 = −I4 α4 = −0.2565 N·m, clockwise.
9. Arrows: u = B − O4 = (−30.04, 63.23) mm, w = B − A = (49.96, 33.23) mm.
10. Rocker about O4: (G4 − O4) = (−15.02, 31.61) mm, so (G4 − O4) × P4 = −0.7695 N·m.
11. So k1 = −0.7695 − 0.2565 = −1.026 N·m.
12. Coupler about A: (G3 − A) = (24.98, 16.61) mm, so (G3 − A) × P3 = 0.9411 N·m.
13. So k2 = −(0.9411 − 0.1859) = −0.7552 N·m.
14. D = u × w = −0.0041569 m².
15. F43x = −0.073944 / −0.0041569 = 17.79 N and F43y = 0.013657 / −0.0041569 = −3.285 N.
16. So F43 has size 18.09 N.
17. Rocker forces: F14 = F43 − P4 = (2.616, −22.58) N, size 22.73 N.
18. Coupler forces: F32 = F43 + P3 = (30.43, 42.80) N, size 52.51 N.
19. Crank forces: F12 = −F32 = (−30.43, −42.80) N, size 52.51 N.
20. Crank moment: T = −A × F32 = +0.9129 N·m, counter-clockwise.

**Solution, another way.**
1. Power check: the velocities of the mass centres are v_G3 = (−2.640, −0.5416) m/s and v_G4 = (−1.140, −0.5416) m/s.
2. Coupler terms: 58.33 W for moving and −4.030 W for turning.
3. Rocker terms: 27.74 W for moving and 9.248 W for turning.
4. The four add to 91.29 W.
5. No load and no weight, so T = 91.29 / 100 = 0.9129 N·m.

**Check.** With no load at all the crank needs 0.913 N·m here, and pin A carries 52.5 N, only because the links are accelerating.
<!-- /block -->

<!-- block: D10-P002 kind: worked -->
### Worked example 2. Standing upright at low speed
Meta: objectives LO2, LO4; fixture D10-F8; SSOT 3.4

**Problem.** The lesson's linkage now stands upright and turns at a steady 10 rad/s, with the crank at 90°. The crank has 0.15 kg with its mass centre at O2. There is no load. Find the pin forces and the torque, and say whether the weights or the inertia matter more.

**Given.**
- m2 = 0.15 kg, m3 = 0.20 kg, m4 = 0.24 kg, g = 9.80665 m/s² downward
- the worked answers at 100 rad/s with the linkage flat

**Find.**
- Size of F12 — **answer 2.59 N** · tolerance within 0.01 N + 2 % <!-- field: f12; digits: 3; source: d10:L233 -->
- Size of F32 — **answer 1.17 N** · tolerance within 0.01 N + 2 % <!-- field: f32; digits: 3; source: d10:L234 -->
- Size of F43 — **answer 0.739 N** · tolerance within 0.01 N + 2 % <!-- field: f43; digits: 3; source: d10:L235 -->
- Size of F14 — **answer 2.70 N** · tolerance within 0.01 N + 2 % <!-- field: f14; digits: 3; source: d10:L236 -->
- Driving torque T — **answer −0.0142 N·m** · tolerance within 0.001 N·m + 2 % <!-- field: torque; digits: 3; source: d10:L237 -->
- Which matters more for the torque here? — choice: (a) the inertia of the links (b) the weights of the links ; **correct (b)** <!-- field: which -->

**Solution.**
1. Split the problem into a weight part and an inertia part, then add them.
2. The weights are 1.471 N for the crank, 1.961 N for the coupler and 2.354 N for the rocker.
3. Weight part, rocker about O4: k1 = 0.03535 N·m.
4. Coupler about A: k2 = 0.04899 N·m.
5. With D = −0.004157 m², F43 = (−0.7789, 0.4626) N.
6. Rocker: F14 = (−0.7789, 2.816) N.
7. Coupler: F32 = (−0.7789, −1.499) N.
8. Crank, with its weight: F12 = (0.7789, 2.970) N.
9. Crank moment: T = −0.02337 N·m.
10. The inertia part is the answer at 100 rad/s times (10 / 100)² = 0.01.
11. So it has F12 = (−0.3043, −0.4280) N and F43 = (0.1779, −0.03285) N.
12. It has F14 = (0.02616, −0.2258) N, F32 = (0.3043, 0.4280) N and T = 0.009129 N·m.
13. Add the parts: F12 = (0.4746, 2.542) N, size 2.586 N.
14. F32 = (−0.4746, −1.071) N, size 1.171 N.
15. F43 = (−0.6010, 0.4298) N, size 0.7389 N.
16. F14 = (−0.7528, 2.590) N, size 2.698 N.
17. T = −0.02337 + 0.009129 = −0.01424 N·m.
18. Compare: 0.02337 / 0.009129 = 2.56, so the weights matter more.

**Solution, another way.**
1. Power check: the links gain kinetic energy at 0.09129 W.
2. Gravity gives them 0.2337 W as they move down.
3. So T ω2 = 0.09129 − 0.2337 = −0.1424 W.
4. Then T = −0.1424 / 10 = −0.01424 N·m.

**Check.** The torque is negative: the falling links push the crank round, and its shaft holds it back. The two parts would be equal in size at 16.0 rad/s.
<!-- /block -->

<!-- block: D10-P003 kind: practice -->
### Practice 1. The crank at 180°
Meta: objectives LO1, LO2, LO3; fixture D10-F9; SSOT 3.4

**Problem.** The lesson's linkage lies flat and turns at 100 rad/s. The crank is at 180°. Find the pin forces and the driving torque.

**Given.**
- A = (−30, 0) mm, B = (19.09, 34.50) mm, O4 = (80, 0) mm
- G3 = (−5.455, 17.25) mm, G4 = (49.55, 17.25) mm
- ω3 = ω4 = +27.27 rad/s, α3 = +3502 rad/s², α4 = −2823 rad/s²
- a_G3 = (221.3, 73.13) m/s², a_G4 = (71.34, 73.13) m/s²
- v_G3 = (−0.4704, −2.331) m/s, v_G4 = (−0.4704, −0.8306) m/s
- m3 = 0.20 kg, I3 = 0.000060 kg·m²; m4 = 0.24 kg, I4 = 0.000098 kg·m²

**Find.**
- Size of F12 — **answer 61.4 N** · tolerance within 0.01 N + 2 % <!-- field: f12; digits: 3; source: d10:L313 -->
- Size of F43 — **answer 16.3 N** · tolerance within 0.01 N + 2 % <!-- field: f43; digits: 3; source: d10:L315 -->
- Size of F14 — **answer 8.24 N** · tolerance within 0.01 N + 2 % <!-- field: f14; digits: 3; source: d10:L316 -->
- Driving torque T — **answer −0.794 N·m** · tolerance within 0.001 N·m + 1 % <!-- field: torque; digits: 3; source: d10:L317 -->

**Hints.** 1. Start with the rocker about O4: the force at O4 drops out. After F43, use one force sum for each link, then T = −A × F32. 2. The rocker's inertia couple is counter-clockwise here, because α4 is clockwise.

**Feedback.** - Size of F12, otherwise: "F12 is opposite to F32, and F32 = F43 + the coupler's inertia force." <!-- field: f12 -->
- slip 55.0 N (size of F12): "You left out the inertia couples. Each link needs −I α in its moment equation." <!-- field: f12 -->
- Size of F43, otherwise: "Take moments about O4 for the rocker and about A for the coupler." <!-- field: f43 -->
- slip 12.0 N (size of F43): "You left out the inertia couples. Each link needs −I α in its moment equation." <!-- field: f43 -->
- Size of F14, otherwise: "F14 = F43 − the rocker's inertia force." <!-- field: f14 -->
- slip 14.4 N (size of F14): "You left out the inertia couples. Each link needs −I α in its moment equation." <!-- field: f14 -->
- Driving torque T, otherwise: "T = −A × F32, with A in metres." <!-- field: torque -->
- slip 0.794 N·m (driving torque): "Check the sign. The links are giving back energy, so the crank holds back." <!-- field: torque -->
- slip −0.775 N·m (driving torque): "You left out the inertia couples." <!-- field: torque -->

**Full solution.**
1. P3 = −0.20 a_G3 = (−44.27, −14.63) N and C3 = −0.2101 N·m.
2. P4 = −0.24 a_G4 = (−17.12, −17.55) N and C4 = +0.2766 N·m.
3. Arrows: u = (−60.91, 34.50) mm and w = (49.09, 34.50) mm.
4. Rocker: (G4 − O4) × P4 = 0.8298 N·m, so k1 = 1.106 N·m.
5. Coupler: (G3 − A) × P3 = 0.40456 N·m and C3 = −0.21012 N·m, so k2 = −(0.40456 − 0.21012) = −0.19444 N·m.
6. D = u × w = −0.003795 m².
7. F43 = (−11.19, −11.83) N, size 16.28 N.
8. F14 = F43 − P4 = (5.928, 5.725) N, size 8.241 N.
9. F32 = F43 + P3 = (−55.46, −26.45) N.
10. F12 = −F32 = (55.46, 26.45) N, size 61.45 N.
11. T = −A × F32 = −0.7936 N·m, so the crank holds back.
12. Check by power: the links lose kinetic energy at 79.36 W, so T = −0.7936 N·m.

**After a right answer.** At 180° the coupler and the rocker turn at the same rate. That is no special case for the forces. The torque is negative because the links are giving back kinetic energy.
<!-- /block -->

<!-- block: D10-P004 kind: practice -->
### Practice 2. A new linkage with a load
Meta: objectives LO1, LO2, LO3; fixture D10-F10; SSOT 3.4

**Problem.** A four-bar has crank 50 mm, coupler 120 mm, rocker 100 mm and frame 150 mm, and lies flat. The crank turns at a steady 40 rad/s and is at 45°; its mass centre is at O2. A couple of 3 N·m turns the rocker clockwise. Find the pin forces and the torque, and check the torque by power.

**Given.**
- A = (35.36, 35.36) mm, B = (137.0, 99.15) mm, O4 = (150, 0) mm
- G3 = (86.17, 67.25) mm, G4 = (143.5, 49.58) mm
- ω3 = −14.54 rad/s, ω4 = +4.907 rad/s, α3 = +521.7 rad/s², α4 = +1126 rad/s²
- a_G3 = (−83.96, −36.80) m/s², a_G4 = (−55.67, −8.517) m/s²
- v_G3 = (−0.9504, 0.6752) m/s, v_G4 = (−0.2432, −0.03191) m/s
- m3 = 0.40 kg, I3 = 0.00048 kg·m²; m4 = 0.30 kg, I4 = 0.00025 kg·m²

**Find.**
- Size of F12 — **answer 83.9 N** · tolerance within 0.01 N + 2 % <!-- field: f12; digits: 3; source: d10:L342 -->
- Size of F43 — **answer 47.8 N** · tolerance within 0.01 N + 2 % <!-- field: f43; digits: 3; source: d10:L344 -->
- Size of F14 — **answer 34.1 N** · tolerance within 0.01 N + 2 % <!-- field: f14; digits: 3; source: d10:L345 -->
- Driving torque T — **answer 0.964 N·m** · tolerance within 0.001 N·m + 2 % <!-- field: torque; digits: 3; source: d10:L346 -->

**Hints.** 1. Add the load couple to the rocker's inertia couple before you take moments; the load is clockwise, so it is −3 N·m. 2. In the power check the load takes power: M4 ω4 is negative.

**Feedback.** - Size of F12, otherwise: "F12 is opposite to F32, and F32 = F43 + the coupler's inertia force." <!-- field: f12 -->
- slip 50.9 N (size of F12): "The load couple on the rocker is missing." <!-- field: f12 -->
- slip 17.9 N (size of F12): "The load turns clockwise, so M4 = −3 N·m, not +3 N·m." <!-- field: f12 -->
- slip 79.8 N (size of F12): "The inertia couples are missing." <!-- field: f12 -->
- Size of F43, otherwise: "Rocker about O4 and coupler about A give two equations for F43." <!-- field: f43 -->
- slip 15.3 N (size of F43): "The load couple on the rocker is missing." <!-- field: f43 -->
- slip 19.0 N (size of F43): "The load turns clockwise, so M4 = −3 N·m, not +3 N·m." <!-- field: f43 -->
- slip 43.6 N (size of F43): "The inertia couples are missing." <!-- field: f43 -->
- Size of F14, otherwise: "F14 = F43 − the rocker's inertia force." <!-- field: f14 -->
- slip 11.5 N (size of F14): "The load couple on the rocker is missing." <!-- field: f14 -->
- slip 35.8 N (size of F14): "The load turns clockwise, so M4 = −3 N·m, not +3 N·m." <!-- field: f14 -->
- slip 29.6 N (size of F14): "The inertia couples are missing." <!-- field: f14 -->
- Driving torque T, otherwise: "T = −A × F32, and check it by power." <!-- field: torque -->
- slip 0.596 N·m (driving torque): "The load couple on the rocker is missing." <!-- field: torque -->
- slip 0.229 N·m (driving torque): "The load turns clockwise, so M4 = −3 N·m, not +3 N·m." <!-- field: torque -->
- slip 1.02 N·m (driving torque): "The inertia couples are missing." <!-- field: torque -->

**Full solution.**
1. P3 = −0.40 a_G3 = (33.58, 14.72) N and C3 = −0.2504 N·m.
2. P4 = −0.30 a_G4 = (16.70, 2.555) N, and its inertia couple is −0.2815 N·m.
3. With the load, C4 = −0.2815 − 3 = −3.282 N·m.
4. Arrows: u = (−13.01, 99.15) mm and w = (101.6, 63.80) mm.
5. Rocker: (G4 − O4) × P4 = −0.8446 N·m, so k1 = −4.126 N·m.
6. Coupler: (G3 − A) × P3 = −0.3231 N·m, so k2 = 0.5735 N·m.
7. D = u × w = −0.01091 m².
8. F43 = (37.77, 29.35) N, size 47.83 N.
9. F14 = F43 − P4 = (21.06, 26.79) N, size 34.08 N.
10. F32 = F43 + P3 = (71.35, 44.07) N.
11. F12 = −F32 = (−71.35, −44.07) N, size 83.86 N.
12. T = −A × F32 = +0.9645 N·m.
13. Power: kinetic energy rises at 23.86 W and the load power is −14.72 W.
14. So T = (23.86 + 14.72) / 40 = 0.9645 N·m.

**After a right answer.** Here the load (14.72 W) and the links' kinetic energy (23.86 W) both draw on the crank.
<!-- /block -->

<!-- block: D10-P005 kind: worked -->
### Worked example 3. Turned very slowly against a load
Meta: objectives LO2, LO3; fixture D10-F3; SSOT 3.4

**Problem.** The lesson's linkage lies flat with the crank at 90° and is turned very slowly. A couple of 1.5 N·m turns the rocker clockwise. Find the driving torque and the pin forces.

**Given.**
- M4 = −1.5 N·m
- ω3 / ω2 = −0.2168, ω4 / ω2 = +0.36055
- the coupler and rocker lines meet at B at an angle whose sine is 0.9897

**Find.**
- Driving torque T — **answer 0.541 N·m** · tolerance within 0.001 N·m + 2 % <!-- field: torque; digits: 3; source: d10:L71 -->
- Force carried by each pin — **answer 21.7 N** · tolerance within 0.01 N + 2 % <!-- field: pin; digits: 3; source: d10:L69 -->

**Solution.**
1. Turning very slowly there are no inertia forces or couples, and lying flat no weights act.
2. Power balance: T ω2 + M4 ω4 = 0.
3. So T = 1.5 × 0.36055 = +0.5408 N·m.

**Solution, another way.**
1. The coupler has forces only at A and B, so they lie along AB.
2. Rocker about O4: the force at B times its arm equals the load couple.
3. So the force is 1.5 / (0.070 × 0.9897) = 21.65 N.
4. It points from A to B: F43 = (18.03, 11.99) N.
5. Then F14 = F43, F32 = F43 and F12 = −F32, so every pin carries 21.65 N.
6. Crank moment: T = −A × F32 = 0.5408 N·m.

**Check.** Both ways give the same torque. The crank puts in exactly the power the load takes.
<!-- /block -->

<!-- block: D10-P006 kind: practice -->
### Practice 3. Half speed with the load
Meta: objective LO4; fixture D10-F11; SSOT 3.4

**Problem.** The lesson's linkage lies flat with the crank at 90°. It now turns at 50 rad/s, with a couple of 1.5 N·m clockwise on the rocker. Use only the worked answer at 100 rad/s and the slow-turning answer with the load to find T and the size of F43.

**Given.**
- at 100 rad/s with no load: T = 0.9129 N·m, F43 = (17.79, −3.285) N
- very slowly with the load: T = 0.5408 N·m, F43 = (18.03, 11.99) N

**Find.**
- Driving torque T — **answer 0.769 N·m** · tolerance within 0.001 N·m + 2 % <!-- field: torque; digits: 3; source: d10:L375 -->
- Size of F43 — **answer 25.1 N** · tolerance within 0.01 N + 2 % <!-- field: f43; digits: 3; source: d10:L373 -->

**Hints.** 1. Half the speed gives a quarter of the inertia forces; the load part does not change with speed. 2. Add force parts, x with x and y with y, not sizes.

**Feedback.** - Driving torque T, otherwise: "Take a quarter of the worked torque at 100 rad/s and add the slow-turning torque with the load." <!-- field: torque -->
- slip 0.997 N·m (driving torque): "You halved the inertia part. Half the speed gives a quarter." <!-- field: torque -->
- Size of F43, otherwise: "Add a quarter of the force at 100 rad/s to the slow-turning force with the load, part by part." <!-- field: f43 -->
- slip 26.2 N (size of F43): "You added the sizes. The two forces point different ways, so add their parts." <!-- field: f43 -->
- slip 28.8 N (size of F43): "You halved the inertia part. Half the speed gives a quarter." <!-- field: f43 -->

**Full solution.**
1. Speed ratio squared: (50 / 100)² = 0.25.
2. Inertia part: T = 0.25 × 0.9129 = 0.2282 N·m.
3. Inertia part: F43 = 0.25 × (17.79, −3.285) = (4.447, −0.8213) N.
4. Add the load part: T = 0.2282 + 0.5408 = 0.7691 N·m.
5. F43 = (4.4470 + 18.0277, −0.8213 + 11.9896) = (22.47, 11.17) N.
6. Its size is 25.10 N.

**After a right answer.** At 50 rad/s the load gives the bigger part of the torque. At 100 rad/s the inertia gives the bigger part.
<!-- /block -->

<!-- block: D10-P101 kind: item lo: LO1 -->
### Question 1. The inertia load of a rocker
Meta: objective LO1; fixture D10-F17; SSOT 3.5

**Problem.** A rocker is a uniform bar of 0.30 kg and 90 mm. Its mass centre has acceleration (−40, 25) m/s² and the rocker has angular acceleration −1500 rad/s². Find its inertia force, both parts, and its inertia couple.

**Given.**
- m = 0.30 kg, L = 90 mm
- a_G = (−40, 25) m/s²
- α = −1500 rad/s²

**Find.**
- Inertia force, x part — **answer 12.0 N** · tolerance within 0.01 N + 1 % <!-- field: fx; digits: 3; source: d10:L413 -->
- Inertia force, y part — **answer −7.50 N** · tolerance within 0.01 N + 1 % <!-- field: fy; digits: 3; source: d10:L413 -->
- Inertia couple — **answer 0.304 N·m** · tolerance within 0.001 N·m + 1 % <!-- field: couple; digits: 3; source: d10:L413 -->

**Hints.** 1. I = m L² / 12 for a uniform bar, with L in metres. 2. Both the force and the couple point against: −m a_G and −I α.

**Feedback.** - Inertia force, x part, otherwise: "Use −m a_G with m in kilograms." <!-- field: fx -->
- slip −12.0 N (x part): "The inertia force points against the acceleration: −m a_G." <!-- field: fx -->
- Inertia force, y part, otherwise: "Use −m a_G with m in kilograms." <!-- field: fy -->
- slip 7.50 N (y part): "The inertia force points against the acceleration: −m a_G." <!-- field: fy -->
- Inertia couple, otherwise: "Find I first, then use −I α." <!-- field: couple -->
- slip −0.304 N·m (inertia couple): "α is clockwise, so the inertia couple is counter-clockwise." <!-- field: couple -->
- slip 1.215 N·m (inertia couple): "That uses m L²/3, the inertia about one end. Use the mass centre: m L²/12." <!-- field: couple -->

**Full solution.**
1. I = 0.30 × 0.090² / 12 = 0.0002025 kg·m².
2. Fx = −0.30 × (−40) = 12.0 N.
3. Fy = −0.30 × 25 = −7.50 N.
4. Couple: −I α = −0.0002025 × (−1500) = +0.3038 N·m, counter-clockwise.

**After a right answer.** The force has size 14.15 N and acts at the middle of the bar.
<!-- /block -->

<!-- block: D10-P102 kind: item lo: LO1 -->
### Question 2. Where does it act?
Meta: objective LO1; fixture D10-F18; SSOT 3.5

**Problem.** A coupler is a uniform bar of 0.25 kg and 100 mm, from A to B. Its angular acceleration is +800 rad/s² and its mass centre has acceleration (5, −120) m/s². Find the inertia couple and the inertia force, and say where the force acts.

**Given.**
- m = 0.25 kg, L = 100 mm
- a_G = (5, −120) m/s², α = +800 rad/s²

**Find.**
- Inertia couple — **answer −0.167 N·m** · tolerance within 0.001 N·m + 1 % <!-- field: couple; digits: 3; source: d10:L414 -->
- Inertia force, x part — **answer −1.25 N** · tolerance within 0.01 N + 1 % <!-- field: fx; digits: 3; source: d10:L414 -->
- Inertia force, y part — **answer 30.0 N** · tolerance within 0.01 N + 1 % <!-- field: fy; digits: 3; source: d10:L414 -->
- Where the inertia force acts — choice: (a) at A (b) at the middle, 50 mm from A (c) at B ; **correct (b)** <!-- field: place -->

**Hints.** 1. The inertia force always acts at the mass centre. 2. The couple is −I α with I = m L² / 12.

**Feedback.** - Inertia couple, otherwise: "Find I = m L²/12 first, then use −I α." <!-- field: couple -->
- slip 0.167 N·m (inertia couple): "The inertia couple turns against α." <!-- field: couple -->
- Inertia force, x part, otherwise: "Use −m a_G." <!-- field: fx -->
- Inertia force, y part, otherwise: "Use −m a_G." <!-- field: fy -->
- Where the inertia force acts: (a) "The inertia force acts at the mass centre, the middle of a uniform bar, not at a pin." (c) "The inertia force acts at the mass centre, the middle of a uniform bar, not at a pin." <!-- field: place -->

**Full solution.**
1. I = 0.25 × 0.100² / 12 = 0.0002083 kg·m².
2. Couple: −I α = −0.0002083 × 800 = −0.1667 N·m, clockwise.
3. Force: −m a_G = (−1.25, 30.0) N.
4. It acts at the mass centre, the middle of the bar.

**After a right answer.** The force has size 30.03 N.
<!-- /block -->

<!-- block: D10-P103 kind: item lo: LO2 -->
### Question 3. A force at B and the torque
Meta: objective LO2; fixture D10-F19; SSOT 3.5

**Problem.** A four-bar has crank 40 mm, coupler 100 mm, rocker 90 mm and frame 110 mm, and lies flat. The crank is at 60° and turns at a steady 60 rad/s counter-clockwise; its mass centre is at O2. The coupler is a uniform bar of 0.30 kg, the rocker one of 0.25 kg; there is no load. Find the size of the force of the rocker on the coupler, and the driving torque.

**Given.**
- A = (20.00, 34.64) mm, B = (103.4, 89.76) mm, O4 = (110, 0) mm
- α3 = +1307 rad/s², α4 = +1840 rad/s²
- a_G3 = (−118.0, −76.77) m/s², a_G4 = (−81.98, −14.42) m/s²

**Find.**
- Size of F43 — **answer 18.1 N** · tolerance within 0.01 N + 2 % <!-- field: f43; digits: 3; source: d10:L434 -->
- Driving torque T — **answer 0.960 N·m** · tolerance within 0.001 N·m + 1 % <!-- field: torque; digits: 3; source: d10:L436 -->

**Hints.** 1. Rocker about O4 and coupler about A give two equations for the two parts of F43. 2. T = −A × F32, with F32 = F43 + the coupler's inertia force.

**Feedback.** - Size of F43, otherwise: "Take moments for the rocker about O4 and for the coupler about A." <!-- field: f43 -->
- slip 11.9 N (size of F43): "Each link also needs its inertia couple −I α in its moment equation." <!-- field: f43 -->
- Driving torque T, otherwise: "Find F32 = F43 + the coupler's inertia force, then T = −A × F32." <!-- field: torque -->
- slip −0.960 N·m (driving torque): "Check the sign of A × F32: T is counter-clockwise positive." <!-- field: torque -->
- slip 0.974 N·m (driving torque): "Each link also needs its inertia couple −I α in its moment equation." <!-- field: torque -->

**Full solution.**
1. I3 = 0.30 × 0.100² / 12 = 0.00025 kg·m²; I4 = 0.25 × 0.090² / 12 = 0.00016875 kg·m².
2. P3 = (35.39, 23.03) N and C3 = −0.3267 N·m.
3. P4 = (20.50, 3.605) N and C4 = −0.3106 N·m.
4. The mass centres give (G3 − A) = (41.72, 27.56) mm and (G4 − O4) = (−3.281, 44.88) mm.
5. Arrows: u = (−6.562, 89.76) mm and w = (83.44, 55.12) mm.
6. Rocker: k1 = −0.9317 − 0.3106 = −1.242 N·m.
7. Coupler: (G3 − A) × P3 = −0.01463 N·m, so k2 = 0.3413 N·m.
8. D = u × w = −0.007851 m².
9. F43 = (12.92, 12.62) N, size 18.06 N.
10. F32 = F43 + P3 = (48.31, 35.66) N.
11. T = −A × F32 = +0.9605 N·m.

**After a right answer.** The crank pushes here, with no load at all.
<!-- /block -->

<!-- block: D10-P104 kind: item lo: LO2 -->
### Question 4. An upright linkage
Meta: objective LO2; fixture D10-F20; SSOT 3.5

**Problem.** A four-bar has crank 45 mm, coupler 110 mm, rocker 85 mm and frame 120 mm, and stands upright. The crank is at 200°, turning at a steady 6 rad/s; it has 0.20 kg with its mass centre at O2. The coupler is a uniform bar of 0.35 kg, the rocker one of 0.28 kg; there is no load. Find the size of the force of the frame on the crank, and the torque.

**Given.**
- A = (−42.29, −15.39) mm, B = (48.75, 46.35) mm, O4 = (120, 0) mm
- α3 = +7.106 rad/s², α4 = −13.39 rad/s²
- a_G3 = (1.097, 0.7377) m/s², a_G4 = (0.3357, 0.4607) m/s²
- g = 9.80665 m/s² downward

**Find.**
- Size of F12 — **answer 6.24 N** · tolerance within 0.01 N + 2 % <!-- field: f12; digits: 3; source: d10:L460 -->
- Driving torque T — **answer −0.109 N·m** · tolerance within 0.001 N·m + 2 % <!-- field: torque; digits: 3; source: d10:L464 -->

**Hints.** 1. Upright, add each link's weight to its inertia force: P = m g − m a_G. 2. The frame also carries the crank's weight: F12 = −F32 − m2 g.

**Feedback.** - Size of F12, otherwise: "Add weight and inertia force for each link, and do not forget the crank's weight." <!-- field: f12 -->
- slip 4.58 N (size of F12): "That is the force at A. The frame at O2 also holds up the crank's own weight, 1.96 N." <!-- field: f12 -->
- Driving torque T, otherwise: "The weights are part of P3 and P4." <!-- field: torque -->
- slip −0.00542 N·m (driving torque): "The weights matter here: at 6 rad/s they give almost all of T." <!-- field: torque -->

**Full solution.**
1. The weights are 1.961 N, 3.432 N and 2.746 N for crank, coupler and rocker.
2. I3 = 0.000353 kg·m² and I4 = 0.000169 kg·m².
3. P3 = m g − m a_G = (−0.3839, −3.691) N.
4. P4 = (−0.09399, −2.875) N.
5. Couples: C3 = −0.002508 N·m and C4 = 0.002258 N·m.
6. Arrows: u = (−71.25, 46.35) mm and w = (91.04, 61.74) mm.
7. Rocker: k1 = 0.1069 N·m.
8. Coupler: k2 = 0.1586 N·m.
9. D = u × w = −0.008619 m².
10. F43 = (−2.440, 0.08773) N.
11. F32 = F43 + P3 = (−2.824, −3.603) N.
12. F12 = −F32 − m2 g = (2.824, 5.564) N, size 6.240 N.
13. T = −A × F32 = −0.1089 N·m, so the crank holds back.

**After a right answer.** At this low speed the weights do most of the work: alone they give −0.1035 N·m.
<!-- /block -->

<!-- block: D10-P105 kind: item lo: LO3 -->
### Question 5. The torque from a power balance
Meta: objective LO3; fixture D10-F21; SSOT 3.5; faculty note: leaving out both I α ω terms changes T by 0.03 % and is not detected

**Problem.** The linkage of the lesson lies flat and runs at a steady 100 rad/s. At crank 300° a couple of +1.0 N·m acts on the rocker. Find the driving torque by a power balance.

**Given.**
- coupler 0.20 kg, I3 = 0.000060 kg·m²; rocker 0.24 kg, I4 = 0.000098 kg·m²
- v_G3 = (1.744, 1.554) m/s, a_G3 = (5.516, 225.6) m/s², ω3 = +28.53 rad/s, α3 = −5245 rad/s²
- v_G4 = (0.4448, 0.8036) m/s, a_G4 = (80.52, 95.68) m/s², ω4 = −26.24 rad/s, α4 = −3506 rad/s²

**Find.**
- Driving torque T — **answer 1.25 N·m** · tolerance within 0.001 N·m + 2 % <!-- field: torque; digits: 3; source: d10:L493 -->

**Hints.** 1. T ω2 + M4 ω4 = sum of m a_G · v_G + I α ω. 2. Here M4 ω4 = 1.0 × (−26.24) W: the load takes power.

**Feedback.** - Driving torque T, otherwise: "Add m a_G · v_G and I α ω for both links, then take away M4 ω4 and divide by ω2." <!-- field: torque -->
- slip 0.729 N·m (driving torque): "The load term has the wrong sign: T = (rate of kinetic energy − M4 ω4) / ω2." <!-- field: torque -->
- slip 0.991 N·m (driving torque): "Include the load: it takes 26.24 W." <!-- field: torque -->

**Full solution.**
1. Coupler: m a_G · v_G = 72.02 W and I α ω = −8.978 W.
2. Rocker: m a_G · v_G = 27.05 W and I α ω = 9.016 W.
3. Rate of kinetic energy: 99.10 W.
4. Load power: M4 ω4 = −26.24 W.
5. T = (99.10 + 26.24) / 100 = 1.253 N·m.

**After a right answer.** The load is resisting here, because the rocker turns clockwise while the couple is counter-clockwise.
<!-- /block -->

<!-- block: D10-P106 kind: item lo: LO3 -->
### Question 6. A slow turn against a load
Meta: objective LO3; fixture D10-F22; SSOT 3.5

**Problem.** A four-bar of 50, 120, 100 and 150 mm has its crank at 45° and is turned very slowly in a flat plane. Its links are light. A couple of 4 N·m clockwise acts on the rocker. When the crank turns at 8 rad/s, the rocker turns at +0.9813 rad/s. What driving torque is needed?

**Given.**
- M4 = −4 N·m
- ω4 = +0.9813 rad/s when ω2 = 8 rad/s

**Find.**
- Driving torque T — **answer 0.491 N·m** · tolerance within 0.001 N·m + 1 % <!-- field: torque; digits: 3; source: d10:L518 -->

**Hints.** 1. Turning slowly, T ω2 + M4 ω4 = 0. 2. ω4 / ω2 = 0.9813 / 8.

**Feedback.** - Driving torque T, otherwise: "T = −M4 × ω4 / ω2." <!-- field: torque -->
- slip 32.6 N·m (driving torque): "Multiply by the speed ratio, do not divide." <!-- field: torque -->
- slip −0.491 N·m (driving torque): "The load is clockwise and the rocker turns counter-clockwise, so the crank must push: T is positive." <!-- field: torque -->

**Full solution.**
1. ω4 / ω2 = 0.9813 / 8 = 0.1226625.
2. T = −M4 × ω4 / ω2 = 4 × 0.1226625 = 0.49065 N·m.

**After a right answer.** Here the rocker turns about 8 times more slowly than the crank. So the crank torque is about 8 times smaller than the load.
<!-- /block -->

<!-- block: D10-P107 kind: item lo: LO4 -->
### Question 7. A faster crank
Meta: objective LO4; fixture D10-F23; SSOT 3.5

**Problem.** The linkage of the lesson lies flat with no load, crank at 90°. At 100 rad/s it needs T = 0.9129 N·m and has F43 of size 18.09 N. Without solving again, find both at 150 rad/s.

**Given.**
- at 100 rad/s: T = 0.9129 N·m, size of F43 = 18.09 N

**Find.**
- Driving torque T — **answer 2.05 N·m** · tolerance within 0.001 N·m + 1 % <!-- field: torque; digits: 3; source: d10:L524 -->
- Size of F43 — **answer 40.7 N** · tolerance within 0.01 N + 1 % <!-- field: f43; digits: 3; source: d10:L524 -->

**Hints.** 1. At a fixed angle, forces grow with the square of the speed. 2. (150 / 100)² = 2.25.

**Feedback.** - Driving torque T, otherwise: "Multiply by the square of the speed ratio." <!-- field: torque -->
- slip 1.37 N·m (driving torque): "Not 1.5 times: the square of 1.5 is 2.25." <!-- field: torque -->
- Size of F43, otherwise: "Multiply by the square of the speed ratio." <!-- field: f43 -->
- slip 27.1 N (size of F43): "Not 1.5 times: the square of 1.5 is 2.25." <!-- field: f43 -->

**Full solution.**
1. The speed ratio is 1.5, and its square is 2.25.
2. T = 2.25 × 0.9129 = 2.054 N·m.
3. F43 = 2.25 × 18.09 = 40.70 N.

**After a right answer.** The rule works only because there is no weight and no load.
<!-- /block -->

<!-- block: D10-P108 kind: item lo: LO4 -->
### Question 8. Over one turn
Meta: objective LO4; fixture D10-F24; SSOT 3.5

**Problem.** The linkage of the lesson runs at a steady 100 rad/s with a couple of 1.5 N·m clockwise on the rocker. (a) What is the average driving torque over one whole turn? (b) With no load, the torque curve shows −2.95 N·m at 15° and +1.81 N·m at 330°. At which of these angles does the crank hold back?

**Given.**
- flat linkage, steady speed, no friction

**Find.**
- Average torque over one turn — **answer 0 N·m** · tolerance within 0.01 N·m <!-- field: mean; digits: 1; source: d10:L132 -->
- Where the crank holds back — choice: (a) at 15° (b) at 330° ; **correct (a)** <!-- field: hold -->

**Hints.** 1. After a turn the linkage is back where it started, with the same kinetic energy and the same rocker angle. 2. A negative T means the shaft is being pushed round and holds back.

**Feedback.** - Average torque over one turn, otherwise: "Ask how much work the load does over one whole turn." <!-- field: mean -->
- slip 0.541 N·m (average torque): "A steady couple on the rocker resists on one swing and helps on the way back. Over a whole turn its work is zero." <!-- field: mean -->
- Where the crank holds back: (b) "At 330° the torque is positive, so the crank pushes." <!-- field: hold -->

**Full solution.**
1. After a turn the links have the same speeds and the rocker is at the same angle.
2. So the net work is zero and the average torque is 0 N·m.
3. At 15° the torque is negative, so there the crank holds back.

**After a right answer.** Friction would change this: a real motor must supply the losses.
<!-- /block -->

<!-- block: D10-recap kind: recap -->
## Recap
Meta: SSOT 3.7; [Memory] statements: all the formulas

**Ideas.**
- A moving link needs a force m a_G at its mass centre and a couple I α.
- Draw them reversed, as the inertia force and couple, and each link balances like a body at rest.
- Solve the rocker and the coupler first; the force at B unlocks the rest.
- The power put in equals the rate at which the links gain kinetic energy.
- At the same crank angle the inertia forces grow with the square of the speed, so a fast linkage works its pins far harder.
- At a steady speed the average torque over a turn is zero when nothing is lost.

**Formulas.**

| Quantity | Formula | Condition |
|---|---|---|
| Inertia force and couple | −m a_G at G; −I α | stiff link; a_G and α from the acceleration analysis |
| Mass-centre acceleration | a_G3 = (a_A + a_B)/2; a_G4 = a_B/2 | mass centre at mid-length |
| Uniform bar | I = m L²/12 | thin and uniform |
| Pin pairs | F_ji = −F_ij | every pin |
| Order of solution | rocker about O4, coupler about A, then F14, F32, F12; T = −A × F32 | crank mass centre at O2 |
| Power balance | T ω2 + M4 ω4 + sum of m g · v_G = sum of (m a_G · v_G + I α ω) | pins without friction; steady crank with its mass centre at O2 |
| Very slow turning | T = −M4 ω4/ω2 | flat linkage |
| Speed | forces and T grow as ω2² | same angle, no weight, no load |
| Over a turn | average T = 0 | steady speed, no friction, steady load couple |

**Mistakes to avoid.**
- "A linkage at steady speed needs no torque beyond the load." → It does: its links speed up and slow down.
- "The inertia force acts at the pin." → It acts at the mass centre.
- "The inertia couple can be left out." → A turning link needs −I α as well.
- "Twice the speed, twice the forces." → Four times the inertia forces.
- "The torque is the same at every crank angle." → It changes all round the turn and even changes sign.
- "Each pin has two separate forces to find." → The two are one pair, equal and opposite.

**Limits.** The links are stiff, the pins have no friction, the crank speed is steady and the load couple never changes. Real pins have friction, so a real motor must give some torque on average. Nothing here tells you about strength, wear or safety.

**Recall.**

| Prompt | Answer |
|---|---|
| Where does the inertia force act, and which way? | At the mass centre, against its acceleration. |
| Which two moment equations give the force at B? | The rocker about O4 and the coupler about A. |
| How can you check the driving torque? | By a power balance: power in equals the rate of kinetic energy. |
| At the same angle, twice the speed: what happens to the inertia forces? | They become four times as large. |

**Next topic.** Governors.
<!-- /block -->
