# D12 Gyroscopic effects: lesson manuscript

<!-- manuscript: D12 | SSOT: topics/D12-gyroscopic-effects/SSOT.md revision 0.4 | Phase B draft, 24 December 2026 | not reviewed, not approved -->
<!-- Reader's note (not learner text). In answer tables the first column is the internal field key and is never rendered. Each block starts with a marker `<!-- block: ID | kind: ... -->` that carries the SSOT's stable ID; only the text between markers is for the learner. Kinds follow the app's lesson data: overview, concept (title, gist, body, equations, check), activity (start, instruction, guess, observation, more), worked, practice and item (prompt, given, answer fields with tolerance, steps or hints, slips with feedback, explanation), recap, figure brief. Every number is computed by reference/d12_reference.py (output reference/d12_reference_output.txt); none is copied from a source. Teaching statements are recalled and need faculty review (SSOT 1.4). Axes for the whole lesson: x forward, y to port (left), z up. -->

## Overview

<!-- block: D12-intro | kind: overview | figure: D12-FIG1 -->

**Ship words.** The **bow** is the front of a ship and the **stern** is the back. Facing the bow, **port** is on your left and **starboard** is on your right.

**Question.** A ship's turbine spins clockwise when you look at it from the stern. What does the turbine do to the ship in a turn, and why?

A ship's turbine spins thousands of times a minute. When the ship turns, the turbine pushes on its bearings, and the bow moves. The same thing happens to an aircraft with a heavy propeller, and to a bicycle wheel you hold by one end of its axle.

**Your guess (not marked).** A ship's turbine spins clockwise when you look at it from the stern. The ship turns to port. Will the bow rise, dip, swing sideways, or do nothing? Write your guess down. The Experiment will show you.

**Before you start.** In *Links, joints and constrained motion* you met the revolute pair: a shaft that can only turn in its bearings. Here the shaft spins fast, and the bearings are carried round with the ship.

You will also need:
- vectors with three components, and the right-hand rule for a cross product;
- angular speed: 1 rev/min = π/30 rad/s;
- the moment of a force about a point.

**What you will be able to do.**
1. Find the size of the gyroscopic couple, I ω Ω, and how fast a spinning wheel held level at one end turns round its stand.
2. Find which way the couple acts on the rotor and on its frame, and say what changes when you reverse the spin or the turn.
3. Say what a turning or pitching ship, or a turning or climbing aircraft, does because of its rotor.
4. Find the extra forces on the two bearings of the rotor, and the total load on each.

**Time.** About 50 minutes.

**What this lesson leaves out.** The spin axis is always along the turning axis or at right angles to it, never at a slant. Turns are steady, except that a pitching ship is looked at only at the moment it pitches fastest. The lesson gives the direction the vehicle is pushed, not how the vehicle then moves.

**Symbols.**

| Symbol | Meaning | Unit |
|---|---|---|
| x, y, z | Axes of the vehicle: x forward, y to port (left), z up | — |
| x̂, ŷ, ẑ | Arrows of length one along x, y and z | — |
| a | Radius of a plain disc | m |
| m | Mass of the rotor | kg |
| k | Radius of gyration of the rotor about its spin axis | m |
| I | Moment of inertia of the rotor about its spin axis, I = m k² | kg·m² |
| ω | Spin speed of the rotor | rad/s (rev/min beside it) |
| H | Angular momentum of the spin, H = I ω, along the spin arrow | N·m·s |
| Ω | Rate at which the spin axis is turned (precession) | rad/s |
| M | Gyroscopic couple | N·m |
| s | Distance between the two bearings | m |
| d | Distance from the pivot to the wheel's centre | m |
| g | Standard gravity, 9.80665 m/s² (9.81 is accepted) | m/s² |
| v, R | Speed of the vehicle and radius of its turn | m/s, m |

## Concepts

<!-- block: D12-C1 | kind: concept | objective: LO2 | figure: D12-FIG2 -->

### Spin as an arrow

**In one line.** A spinning rotor can be drawn as one arrow along its axis.

Curl the fingers of your right hand the way the rotor turns. Your thumb points along the arrow. This is the right-hand rule.

A turbine that turns clockwise when you look at it from the stern has its arrow pointing forward, along +x. If it turns the other way, the arrow points backward, along −x.

Always say where you are looking from. "Clockwise" alone does not fix the arrow: the same rotor looks anticlockwise from the bow.

**Check yourself.** The rotor turns anticlockwise seen from the stern. Which way does its arrow point?
- Forward (+x). *Reply:* Look again from behind the rotor. Anticlockwise from there gives a thumb pointing back at you.
- Backward (−x). *Reply:* Right. Anticlockwise seen from behind points the arrow toward you, backward.
- Up (+z). *Reply:* The arrow always lies along the spin axis. This rotor's axis runs fore and aft.

<!-- block: D12-C2 | kind: concept | objective: LO1 | figure: D12-FIG2 -->

### Angular momentum

**In one line.** A rotor's angular momentum is H = I ω, along its spin arrow.

I = m k², where k is the radius of gyration. A heavier rotor, a bigger one or a faster one has more H. The unit is kg·m² × rad/s, which is N·m·s.

For a plain disc of radius a, k = a/√2, so I = ½ m a².

**Equations.** I = m k². H = I ω, with ω in rad/s.

**Example.** The ship's turbine has I = 220.5 kg·m² and spins at 3600 rev/min, which is 377 rad/s. So H = 83 100 N·m·s, pointing forward.

**Check yourself.** You double the spin speed. What happens to H?
- It doubles. *Reply:* Right. H = I ω, so twice ω gives twice H.
- It stays the same. *Reply:* H depends on how fast the rotor spins, not only on its size.
- It goes up four times. *Reply:* The speed is not squared in H. Only the radius of gyration is squared, inside I.

<!-- block: D12-C3 | kind: concept | objective: LO1, LO2 | figure: D12-FIG3 | corrects: M-a, M-b -->

### Turning the axis needs a couple

**In one line.** To turn a spinning rotor's axis, you must apply a couple about a third axis, at right angles to both the spin and the turn.

Look at the ship from above while it turns to port. H points along the ship. A moment later the ship has turned a little, so H points a little to port. The tip of the H arrow has moved sideways, to port.

A change of angular momentum needs a couple, just as a change of momentum needs a force. The couple on the rotor points the way the tip of H moves. In vectors:

**Equations.** M = Ω × H, in that order. Its size is I ω Ω when the spin and the turn are at right angles.

So the couple is not about the spin axis, and it is not about the turning axis. It is about the third axis.

**Check yourself.** The ship turns about the vertical. The couple on the rotor is about which axis?
- The vertical (z). *Reply:* That is the axis of the turn. The couple is at right angles to the turn.
- The shaft (x). *Reply:* That is the spin axis. The couple is at right angles to the spin too.
- The side-to-side axis (y). *Reply:* Right. ẑ × x̂ = ŷ: the couple is about the side-to-side axis.

<!-- block: D12-C4 | kind: concept | objective: LO2 | figure: D12-FIG4 | corrects: M-c -->

### On the rotor and on the frame

**In one line.** The bearings push the rotor with Ω × H. The rotor pushes back on the bearings, and so on the ship, with the opposite couple, −Ω × H.

This lesson calls the couple on the rotor the **active** couple and the couple on the frame the **reactive** couple. Some books use the words a little differently, so always say which body a couple acts on.

The ship feels the reactive couple. That is the one that decides what the bow does. Never draw both couples on the same body.

**Equations.** Active, on the rotor: M = Ω × H. Reactive, on the frame: −Ω × H.

**Check yourself.** Which couple decides what the ship does?
- The couple on the rotor. *Reply:* That couple acts on the rotor, not on the ship. The ship is pushed by the rotor.
- The couple on the frame. *Reply:* Right. The rotor pushes the frame with −Ω × H, and the frame is fixed to the ship.

<!-- block: D12-C5 | kind: concept | objective: LO1 | figure: D12-FIG5 | corrects: M-d -->

### The wheel that does not fall

**In one line.** A spinning wheel held level by one end of its axle does not fall. Its axle swings round the stand instead.

The weight of the wheel acts at its centre, a distance d from the pivot. It makes a couple m g d about a horizontal axis. Without spin, that couple tips the wheel down.

With spin, the couple turns H instead. The axle swings round the stand at a steady rate:

**Equations.** Ω = m g d / (I ω). One turn round the stand takes T = 2π / Ω.

Spin the wheel faster and H is larger, so the same weight couple turns it more slowly. Twice the spin gives half the turning.

**Example.** A 1.2 kg disc with I = 0.00216 kg·m², its centre 0.1 m from the pivot, spins at 3000 rev/min. The weight couple is 1.18 N·m. The axle goes round the stand at 16.6 rev/min, once every 3.62 s.

**Check yourself.** You spin the wheel twice as fast. Does it go round the stand faster or slower?
- Faster. *Reply:* More spin means more H. The same weight couple then turns H more slowly.
- Slower. *Reply:* Right. Ω = m g d / (I ω): twice ω gives half Ω.
- At the same rate. *Reply:* The rate depends on ω. Look at where ω sits in the formula.

<!-- block: D12-C6 | kind: concept | objective: LO3 | figure: D12-FIG1 | corrects: M-e -->

### Ships: turning, pitching, rolling

**In one line.** Turning makes the bow rise or fall. Pitching makes the bow swing sideways. Rolling makes nothing.

Take a ship whose turbine spins clockwise seen from the stern, so H points forward.
- **Turning** is a turn about the vertical. The couple is about the side-to-side axis, so the bow rises or falls. Turning to port, the bow rises. Turning to starboard, it falls.
- **Pitching** is a turn about the side-to-side axis. The couple is about the vertical, so the bow swings sideways. As the bow rises, it swings to starboard. As it falls, it swings to port.
- **Rolling** is a turn about the ship's own length, which is the spin axis. The spin axis keeps its direction, so there is no couple.

Reverse the spin, or reverse the manoeuvre, and the effect reverses. Reverse both, and it is back as before.

**Check yourself.** The ship rolls. Which way will the rotor push the bow?
- Up. *Reply:* Rolling turns the rotor about its own axis. Its arrow does not change direction.
- Sideways. *Reply:* Rolling turns the rotor about its own axis. Its arrow does not change direction.
- Nowhere: there is no gyroscopic couple. *Reply:* Right. The spin axis keeps its direction, so H does not change.

<!-- block: D12-C7 | kind: concept | objective: LO3 | figure: D12-FIG1 -->

### Aircraft

**In one line.** An aircraft's engine and propeller are a rotor along the aircraft's length, so the same rule applies.

Use the same axes: x toward the nose, y to the left wing, z up. With a propeller that turns clockwise seen from the cockpit, H points forward.
- Turning right, the nose drops.
- Turning left, the nose rises.
- Pulling the nose up, the nose swings to the right.

**Check yourself.** The aircraft turns left instead of right. Does the nose rise or drop?
- Rise. *Reply:* Right. Reversing the turn reverses the effect.
- Drop. *Reply:* That is the right turn. Reversing the turn reverses the effect.

<!-- block: D12-C8 | kind: concept | objective: LO4 | figure: D12-FIG6 | corrects: M-f -->

### Forces on the bearings

**In one line.** The couple on the rotor comes from its two bearings pushing opposite ways.

The bearings are a distance s apart, with the rotor midway. To make a couple M, each bearing pushes with a force M / s, one one way and the other the opposite way.

Each bearing already carries half the rotor's weight. The gyroscopic forces add to that on one bearing and take from it on the other. So one bearing is pressed harder and the other less.

When the ship pitches, the couple is about the vertical. Then the bearing forces are sideways, not up and down.

**Equations.** Gyroscopic force on each bearing: M / s. Weight on each bearing: m g / 2.

**Check yourself.** The turbine spins clockwise seen from the stern. The ship turns to port. Does the front bearing carry more or less than before?
- More. *Reply:* Turning to port, the bow rises: the rotor lifts on its front bearing.
- Less. *Reply:* Right. The rotor lifts on the front bearing and presses harder on the back one.
- The same. *Reply:* The couple needs one bearing to push down and the other up, so the loads change.

## Experiment

<!-- block: D12-A001 | kind: activity | objective: LO1, LO2 | fixtures: D12-F1, D12-F2, D12-F3, D12-F4, D12-F5 -->

### Activity 1: The wheel that does not fall

**Start.** A wheel is held level on a stand, its axle along x. It spins at 3000 rev/min but has not been let go. You see it from above and from the side.

**Do this.** Spin the wheel, hold it out on the stand and let it go. Then let it go again at another spin.

**Your guess (not marked).** Before the second release: will the wheel go round faster, slower or at the same rate?

**What to look for.** Does the axle drop? Which way does it go round? How long does one turn take?

**What you will read.** After one release at 3000 rev/min: "It does not fall. It goes round the stand once every 3.62 s, anticlockwise seen from above: 16.6 rev/min." At 1500 rev/min the numbers are 1.81 s and 33.1 rev/min; at 6000 rev/min, 7.25 s and 8.28 rev/min. After a second release: "More spin, slower turning: twice the spin, half the turning."

**More.**
- The formula with the numbers: Ω = m g d / (I ω), with m g d = 1.18 N·m and I = 0.00216 kg·m².
- The three arrows H, the weight couple and Ω, in both views and in a table.
- *Spin it the other way:* "Now it goes round clockwise seen from above."
- *No spin:* "Without spin, nothing holds the wheel up: it falls off the stand."
- A note: "A real wheel let go like this dips a little and nods as it goes round: about 15° at 1500 rev/min, 4° at 3000 and 1° at 6000. The drawing shows the steady turning only."

<!-- block: D12-A002 | kind: activity | objective: LO3, LO2, LO4 | fixtures: D12-F6, D12-F7, D12-F10, D12-F13, D12-F15, D12-F16 -->

### Activity 2: Turn the ship

**Start.** The ship goes straight ahead. Its turbine spins clockwise seen from the stern at 3600 rev/min, between two bearings. You see the ship from above and from the starboard side. The stage says: "Going straight, the rotor's axis is not turned, so there is no gyroscopic couple."

**Do this.** Turn the ship to port, then to starboard, and watch the bow.

**Your guess (not marked).** Before the first turn: will the bow go up, go down, swing to port, swing to starboard, or do nothing?

**What to look for.** Which way the bow is pushed in each turn. How the loads on the two bearings change.

**What you will read.**
- Turn to port: "Turning to port, the rotor pushes the bow up."
- Turn to starboard: "Turning to starboard, the rotor pushes the bow down."
- In More, Bow rising: "As the bow rises, the rotor swings the bow to starboard."
- In More, Bow falling: "As the bow falls, the rotor swings the bow to port."
- In More, Rolling: "Rolling turns the rotor about its own axis. Its axis keeps its direction, so there is no gyroscopic couple."

**More.**
- The couple: 4160 N·m on the rotor about +y (port), and 4160 N·m on the ship about −y.
- The bearings: "Going straight, each bearing carries 8830 N. Turning to port, the front bearing carries 6060 N and the back one 11 600 N." Turning to starboard the two numbers swap.
- Pitching: "1660 N on each bearing, sideways: the rotor pushes the front bearing to starboard and the back one to port."
- The table of H, Ω and the two couples, with their components.

<!-- block: D12-A003 | kind: activity | objective: LO2, LO3 | fixtures: D12-F6, D12-F7, D12-F8, D12-F9 -->

### Activity 3: Reverse the spin

**Start.** The ship turns to port with its turbine as built. The bow is pushed up.

**Do this.** Make the rotor spin the other way, then turn to port again.

**Your guess (not marked).** With the spin reversed, will the bow be pushed up or down?

**What to look for.** What reversing one arrow does to the couple, and what reversing both does.

**What you will read.**
- Spin reversed, turn to port: "Now the bow goes down. Reversing the spin reverses the couple."
- Once you have also reversed the turn: "Reversing either the spin or the turn reverses the effect."
- Spin reversed and turn to starboard: "Reverse both, and the bow rises again."

**More.** The rule M = Ω × H in the table, with the signs of H and Ω changing. A small table of the four cases fills in as you try them.

## Solved problems

<!-- block: D12-P001 | kind: worked | objective: LO1, LO2, LO3, LO4 | method: M1, M2, M4 | fixture: D12-F6 | lab: D12-A002 turn to port -->

### Worked problem 1: A ship's turbine in a turn

**Problem.** A ship turns to port. Find the gyroscopic couple on its turbine, which way it acts on the turbine and on the ship, what the bow does, and the loads on the two bearings.

**Given.**
- Rotor mass 1800 kg; radius of gyration 0.35 m.
- Speed 3600 rev/min, clockwise seen from the stern.
- The ship turns to port at 12 m/s on a circle of 240 m radius.
- Bearings 1.5 m apart, the rotor midway.

**Answers.**

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| I | Moment of inertia | kg·m² | 220.5 | 1 % |
| H | Angular momentum | N·m·s | 83127 | 1 % |
| Om | Turn rate | rad/s | 0.05 | 1 % |
| M | Size of the couple | N·m | 4156 | 1 % |
| axisRotor | Axis of the couple on the rotor | choice | +y | exact |
| axisShip | Axis of the couple on the ship | choice | −y | exact |
| bow | What the bow does | choice | rises | exact |
| F | Gyroscopic force on each bearing | N | 2771 | 1 % |
| front | Downward load on the front bearing | N | 6055 | 1 % |
| back | Downward load on the back bearing | N | 11597 | 1 % |

**Solution.**
1. Use x forward, y to port, z up. Clockwise seen from the stern: by the right-hand rule the spin arrow points forward, along +x.
2. I = m k² = 1800 × 0.35² = 220.5 kg·m².
3. ω = 3600 × π/30 = 376.991 rad/s. H = I ω = 220.5 × 376.991 = 83 127 N·m·s, along +x.
4. Ω = v / R = 12 / 240 = 0.05 rad/s. A turn to port is anticlockwise seen from above, so Ω is about +z.
5. Couple on the rotor: M = Ω × H = 0.05 × 83 127 (ẑ × x̂) = 4156 N·m along +y.
6. Couple on the ship: 4156 N·m about −y. A turn about −y carries the bow upward: the bow rises and the stern dips.
7. Gyroscopic force on each bearing: M / s = 4156 / 1.5 = 2771 N. For a couple about +y the front bearing pushes the rotor down and the back bearing pushes it up. So the rotor lifts on the front bearing and presses harder on the back one.
8. Weight 1800 × 9.80665 = 17 652 N, so 8826 N on each bearing. Downward load: front 8826 − 2771 = 6055 N; back 8826 + 2771 = 11 597 N.

**What it means.** The rotor lifts at the front, as the bow does. This answer leaves out a sideways force: about 1080 N is needed to carry the rotor's centre round the turn, 540 N on each bearing, toward port.

<!-- block: D12-P002 | kind: worked | objective: LO1, LO2, LO3 | method: M1, M2 | fixture: D12-F17 -->

### Worked problem 2: An aircraft turning right

**Problem.** Find the gyroscopic couple on an aircraft's engine and propeller in a right turn, and what it does to the aircraft.

**Given.**
- Engine and propeller together: mass 40 kg, radius of gyration 0.25 m.
- 2400 rev/min, clockwise seen from the cockpit.
- The aircraft turns right at 60 m/s on a 150 m radius.
- The aircraft is taken as turning flat. The bank of a real turn is left out.
- Axes: x toward the nose, y to the left wing, z up.

**Answers.**

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| I | Moment of inertia | kg·m² | 2.5 | 1 % |
| H | Angular momentum | N·m·s | 628.3 | 1 % |
| Om | Turn rate | rad/s | 0.4 | 1 % |
| M | Size of the couple | N·m | 251.3 | 1 % |
| axisRotor | Axis of the couple on the rotor | choice | −y | exact |
| nose | What the nose does | choice | drops | exact |

**Solution.**
1. Clockwise seen from the cockpit, looking forward: the spin arrow points forward, +x.
2. I = 40 × 0.25² = 2.5 kg·m². ω = 2400 × π/30 = 251.33 rad/s. H = 2.5 × 251.33 = 628.3 N·m·s along +x.
3. Ω = 60 / 150 = 0.4 rad/s. A right turn is clockwise seen from above, so Ω is about −z.
4. M = Ω × H = 0.4 × 628.3 ((−ẑ) × x̂) = 251.3 N·m along −y, on the rotor.
5. On the aircraft: 251.3 N·m about +y. A turn about +y carries the nose downward: the nose drops.

**What it means.** In this turn the pilot must hold the nose up a little.

<!-- block: D12-P003 | kind: worked | objective: LO1 | method: M3 | fixture: D12-F19 -->

### Worked problem 3: A wheel on a string

**Problem.** A bicycle wheel's axle is held level by a string tied near one end. Find how fast, and which way, the axle swings round the string, and how long one turn takes.

**Given.**
- Wheel mass 2.2 kg; radius of gyration 0.30 m.
- Spin 240 rev/min. Seen from the string end, looking along the axle at the wheel, it turns clockwise.
- The string is tied 0.18 m from the wheel's centre.

**Answers.**

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| I | Moment of inertia | kg·m² | 0.198 | 1 % |
| H | Angular momentum | N·m·s | 4.976 | 1 % |
| Mw | Weight couple | N·m | 3.883 | 1 % |
| Om | Rate of turning round the string | rad/s | 0.780 | 1 % |
| N | The same rate | rev/min | 7.45 | 1 % |
| sense | Sense, seen from above | choice | anticlockwise | exact |
| T | Time of one turn | s | 8.05 | 1 % |

**Solution.**
1. Put x along the axle from the string to the wheel, z up. Clockwise seen looking along +x: the spin arrow points along +x, away from the string.
2. I = 2.2 × 0.30² = 0.198 kg·m². ω = 240 × π/30 = 25.13 rad/s. H = 0.198 × 25.13 = 4.976 N·m·s along +x.
3. The weight acts at the centre, 0.18 m out. Its couple about the knot: m g d = 2.2 × 9.80665 × 0.18 = 3.883 N·m, about +y. It would tip the wheel down.
4. For steady turning, Ω × H must equal this couple. With H along +x, ẑ × x̂ = ŷ, so Ω is about +z: anticlockwise seen from above.
5. Ω = m g d / (I ω) = 3.883 / 4.976 = 0.7803 rad/s, which is 0.7803 × 30/π = 7.45 rev/min.
6. One turn: 2π / 0.7803 = 8.05 s.

**What it means.** The weight does not pull the wheel down. It swings the axle round. A real wheel let go like this dips about 3° and nods as it goes round.

<!-- block: D12-P004 | kind: practice | objective: LO2, LO3, LO4 | method: M2, M4 | fixture: D12-F15 | lab: D12-A002 bow rising -->

### Practice problem 1: The ship pitches

**Problem.** The ship of Worked problem 1 pitches. At the moment the bow is rising fastest, it is pitching at 0.03 rad/s. Find the gyroscopic couple, what it does to the ship, and the extra force on each bearing with its direction.

**Given.**
- H = 83 127 N·m·s along +x (from Worked problem 1).
- Bow rising at 0.03 rad/s.
- Bearings 1.5 m apart, the rotor midway; 8826 N of weight on each.

**Answers.**

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| M | Size of the couple | N·m | 2494 | 1 % |
| axisRotor | Axis of the couple on the rotor | choice | +z | exact |
| bow | What the bow does | choice | swings to starboard | exact |
| F | Gyroscopic force on each bearing | N | 1663 | 1 % |
| frontWay | Which way the rotor pushes the front bearing | choice | to starboard | exact |

**Hints.**
1. The bow rising is a turn about which axis? Use the right-hand rule on the bow going up.
2. Then work out M = Ω × H with H along +x.

**If your answer is …**

| Slip | Feedback |
|---|---|
| The bow rises or falls | Pitching turns the axis about the side-to-side axis. The couple is then about the vertical, so the bow swings sideways. |
| The bow swings to port | Check the order. The rotor's couple is Ω × H, about +z. The ship feels the opposite, about −z: a swing to starboard. |
| Forces up and down | The couple is about the vertical, so the bearing forces are sideways. |

**Full solution.**
1. The bow rising carries +x upward, which is a turn about −y. So Ω = 0.03 rad/s about −y.
2. M = Ω × H = 0.03 × 83 127 ((−ŷ) × x̂) = 2494 N·m along +z, on the rotor.
3. On the ship: 2494 N·m about −z, which is a turn to starboard. The bow swings to starboard.
4. Gyroscopic force on each bearing: 2494 / 1.5 = 1663 N.
5. To give the rotor a couple about +z, the front bearing pushes it toward port. So the rotor pushes the front bearing to starboard and the back one to port, each with 1663 N, sideways. The weight, 8826 N on each bearing, does not change.

<!-- block: D12-P005 | kind: practice | objective: LO1, LO2, LO4 | method: M1, M2, M4 | fixture: D12-F18 -->

### Practice problem 2: A disc on a turntable

**Problem.** A disc spins on a level axle in two bearings. The frame stands on a turntable. Find the gyroscopic couple and its direction on the disc, the force each bearing must add, and the total vertical force between the axle and each bearing.

**Given.**
- A uniform disc of 5 kg and radius 150 mm, at 1500 rev/min.
- Looking along the axle from the back bearing to the front bearing, the disc turns clockwise.
- Bearings 300 mm apart, the disc midway.
- The turntable turns at 30 rev/min, anticlockwise seen from above.
- Axes: x along the axle from the back bearing to the front bearing, z up, y level at right angles to the axle (x, y, z right-handed).

**Answers.**

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| I | Moment of inertia | kg·m² | 0.05625 | 1 % |
| H | Angular momentum | N·m·s | 8.836 | 1 % |
| Om | Turntable speed | rad/s | 3.142 | 1 % |
| M | Size of the couple | N·m | 27.76 | 1 % |
| axisDisc | Axis of the couple on the disc | choice | +y | exact |
| F | Gyroscopic force on each bearing | N | 92.53 | 1 % |
| share | Half the weight | N | 24.52 | 1 % |
| front | Net vertical push of the axle on the front bearing (up positive) | N | 68.01 | 1 % |
| back | Net vertical push of the axle on the back bearing (up positive) | N | -117.04 | 1 % |

**Hints.**
1. For a uniform disc I = ½ m a², where a is its radius. The spin arrow points from the back bearing to the front one.
2. Work out M = Ω × H. Then the force on each bearing is M / s, and each bearing also carries half the weight.

**If your answer is …**

| Slip | Feedback |
|---|---|
| A downward load of 117.04 N at the front and an upward push at the back | The front and back are swapped. The couple on the disc is about +y, so the front bearing pushes the disc down and the disc lifts on that bearing. |
| I twice the answer | A uniform disc has I = ½ m a², not m a². |
| M far too large | Change the turntable speed to rad/s first: 30 rev/min is 3.142 rad/s. |

**Full solution.**
1. I = ½ × 5 × 0.15² = 0.05625 kg·m². ω = 1500 × π/30 = 157.08 rad/s. H = 0.05625 × 157.08 = 8.836 N·m·s along +x, toward the front bearing.
2. Ω = 30 × π/30 = 3.142 rad/s, about +z.
3. M = Ω × H = 3.142 × 8.836 = 27.76 N·m about +y, on the disc. On the frame it is about −y: it tries to lift the front end.
4. Gyroscopic force on each bearing: 27.76 / 0.300 = 92.53 N. The disc pushes the front bearing up and the back bearing down.
5. Half the weight: 5 × 9.80665 / 2 = 24.52 N.
6. Front: 92.53 − 24.52 = 68.01 N upward on the bearing. The front bearing must hold the axle down. Back, keeping more decimals: 92.528 + 24.5166 = 117.04 N downward.

**What it means.** Here the gyroscopic force is larger than the weight on the bearing. An open bearing would let the axle lift out.

<!-- block: D12-P006 | kind: practice | objective: LO1 | method: M3 | fixture: D12-F20 -->

### Practice problem 3: A toy gyroscope

**Problem.** A toy gyroscope rests with one end of its axle on a pivot and its axle level. It goes round the pivot at 0.5 rev/s, clockwise seen from above. Find its spin speed in rev/min, and which way it spins seen from the outer end of the axle, looking toward the pivot.

**Given.**
- Rotor mass 0.15 kg; radius of gyration 25 mm.
- The rotor's centre is 40 mm from the pivot.
- It goes round at 0.5 rev/s, clockwise seen from above.
- Axes: x along the axle from the pivot to the rotor, z up, y level at right angles to the axle (x, y, z right-handed).

**Answers.**

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| I | Moment of inertia | kg·m² | 0.00009375 | 1 % |
| Om | Rate of going round | rad/s | 3.142 | 1 % |
| Mw | Weight couple | N·m | 0.05884 | 1 % |
| w | Spin speed | rad/s | 199.8 | 1 % |
| N | Spin speed | rev/min | 1908 | 1 % |
| sense | Spin seen from the outer end, looking toward the pivot | choice | clockwise | exact |

**Hints.**
1. Change 0.5 rev/s to rad/s first. Clockwise seen from above is about −z.
2. Use ω = m g d / (I Ω). For the direction, Ω × H must point the same way as the weight couple, about +y.

**If your answer is …**

| Slip | Feedback |
|---|---|
| About 11 987 rev/min | 0.5 rev/s was used as if it were rad/s. Multiply by 2π first. |
| Anticlockwise | Find the arrow first: Ω × H about +y needs H toward the pivot. Then look along it from the outer end. |

**Full solution.**
1. I = 0.15 × 0.025² = 0.00009375 kg·m².
2. Ω = 0.5 × 2π = 3.142 rad/s, about −z.
3. The weight couple: m g d = 0.15 × 9.80665 × 0.040 = 0.05884 N·m, about +y.
4. ω = m g d / (I Ω) = 0.05884 / (0.00009375 × 3.142) = 199.8 rad/s, which is 199.8 × 30/π = 1908 rev/min.
5. Direction: (−ẑ) × (−x̂) = +ŷ, so H must point toward the pivot (−x). Seen from the outer end, looking toward the pivot, the arrow points away from you, so the rotor turns clockwise.

## Assessment

<!-- assessment note (not learner text): two unseen items per objective; one at a time; Check, two hints on request, free retry; a number is right when |answer − expected| ≤ atol + 0.01 × |expected| (SSOT 3.6: atol 0.001 N·m for couples, 0.01 N for forces, 0.001 rev/min for precession in rev/min, 0.0001 rad/s in rad/s); directions are chosen, never typed, and must match exactly. Axes are printed with every item: x forward, y to port, z up. -->

<!-- block: D12-P101 | kind: item | objective: LO1 | fixture: D12-F21 -->

**Question.** A ship's generator rotor of 600 kg has a radius of gyration of 0.25 m and runs at 1500 rev/min. The ship turns at a steady 0.02 rad/s. Find the size of the gyroscopic couple.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| M | Size of the couple | N·m | 117.8 | 1 % + 0.001 N·m |

**Hints.** (1) I = m k², and ω in rad/s. (2) M = I ω Ω.

| Slip | Feedback |
|---|---|
| 1125 | Change rev/min to rad/s first: multiply by π/30. |
| 471.2 | The radius of gyration is squared: I = m k². |

**After a right answer.** I = 37.5 kg·m², ω = 157.1 rad/s, so M = 37.5 × 157.1 × 0.02 = 117.8 N·m.

<!-- block: D12-P102 | kind: item | objective: LO1 | fixture: D12-F22 -->

**Question.** A wheel of 2.5 kg with a radius of gyration of 0.12 m spins at 1200 rev/min. Its axle is level, one end on a pivot, with the wheel's centre 0.15 m from the pivot. How fast does it go round the pivot, in rev/min? How fast if it spins at 600 rev/min instead?

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| N1200 | Rate round the pivot at 1200 rev/min | rev/min | 7.76 | 1 % + 0.001 rev/min |
| N600 | Rate round the pivot at 600 rev/min | rev/min | 15.53 | 1 % + 0.001 rev/min |

**Hints.** (1) The weight couple is m g d. (2) Ω = m g d / (I ω): less spin, faster turning.

| Slip | Feedback |
|---|---|
| 0.813 | That is in rad/s. Multiply by 30/π for rev/min. |
| 3.881 for 600 rev/min | Less spin means less H, so the weight turns it faster: half the spin, twice the turning. |
| 1.230 | You have Ω upside down. Ω = m g d / (I ω). |

**After a right answer.** m g d = 3.677 N·m and H = 4.524 N·m·s, so Ω = 0.8129 rad/s = 7.76 rev/min. Half the spin doubles it.

<!-- block: D12-P103 | kind: item | objective: LO2 | fixture: D12-F23 -->

**Question.** A rotor's angular momentum is 40 N·m·s along +x. Its frame turns it at 0.5 rad/s about +y. Give the size of the couple on the rotor and its axis, and the axis of the couple on the frame.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| M | Size of the couple | N·m | 20 | 1 % + 0.001 N·m |
| axisRotor | Axis of the couple on the rotor | choice | −z | exact |
| axisFrame | Axis of the couple on the frame | choice | +z | exact |

**Hints.** (1) M = Ω × H, in that order. (2) ŷ × x̂ = −ẑ.

| Slip | Feedback |
|---|---|
| +z on the rotor | That is the frame's couple. The rotor's couple is Ω × H, not H × Ω. |
| Any x or y axis | The couple is at right angles to both H and Ω, so it can only be about z. |

**After a right answer.** M = 0.5 × 40 (ŷ × x̂) = 20 N·m about −z on the rotor, so +z on the frame.

<!-- block: D12-P104 | kind: item | objective: LO2 | fixture: D12-F23 -->

**Question.** A rotor spins about +x and is turned about +z, so the couple on it is about +y. Which way is the couple on the rotor when (a) only the spin is reversed, (b) only the turn is reversed, (c) both are reversed?

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| a | Spin reversed | choice | −y | exact |
| b | Turn reversed | choice | −y | exact |
| c | Both reversed | choice | +y | exact |

Marked part by part.

**Hints.** (1) Reversing H or Ω changes the sign of Ω × H. (2) Two reversals make two sign changes.

| Slip | Feedback |
|---|---|
| (c) −y | Each reversal flips the couple once. Two flips bring it back to +y. |
| (a) or (b) +y | Reversing one arrow in Ω × H reverses the product. |

**After a right answer.** One reversal flips the couple; two reversals cancel.

<!-- block: D12-P105 | kind: item | objective: LO3 | fixture: D12-F24 -->

**Question.** A ship's turbine spins anticlockwise when seen from the stern. The ship turns to starboard. What does the turbine make the bow do?

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| bow | What the bow does: rise, fall, swing to port, swing to starboard, nothing | choice | rise | exact |

**Hints.** (1) Anticlockwise from the stern: the spin arrow points backward, −x. To starboard: about −z. (2) Find Ω × H; the ship feels the opposite.

| Slip | Feedback |
|---|---|
| Fall | Two things are reversed from the usual ship, the spin and the turn, so the effect is the usual one: the bow rises. |
| Swing to either side | A turn about the vertical gives a couple about the side-to-side axis, so the bow rises or falls. |

**After a right answer.** (−ẑ) × (−x̂) = +ŷ on the rotor, so −y on the ship: the bow rises.

<!-- block: D12-P106 | kind: item | objective: LO3 | fixture: D12-F24 -->

**Question.** An aircraft's propeller turns clockwise when seen from the pilot's seat. The pilot pulls the nose up. What does the propeller make the nose do?

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| nose | What the nose does: rise, drop, swing left, swing right, nothing | choice | swing right | exact |

**Hints.** (1) The nose rising is a turn about −y. (2) Ω × H is then about +z; the aircraft feels −z.

| Slip | Feedback |
|---|---|
| Rise or drop | Pitching turns the axis about the side-to-side axis, so the couple is about the vertical: the nose swings sideways. |
| Swing left | Check the order. The rotor's couple is Ω × H, about +z. The aircraft feels the opposite, about −z: a swing to the right. |

**After a right answer.** (−ŷ) × x̂ = +ẑ on the propeller, so −z on the aircraft: the nose swings right.

<!-- block: D12-P107 | kind: item | objective: LO4 | fixture: D12-F25 -->

**Question.** A ship's rotor of 250 kg, radius of gyration 0.20 m, runs at 3000 rev/min clockwise when seen from the stern, in two bearings 0.8 m apart with the rotor midway. The ship turns to port at 0.04 rad/s. Find the downward load on the front bearing and on the back bearing.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| front | Downward load on the front bearing | N | 1068.8 | 1 % + 0.01 N |
| back | Downward load on the back bearing | N | 1382.9 | 1 % + 0.01 N |

**Hints.** (1) First find M = I ω Ω and the force M / s. (2) Turning to port the bow rises: the rotor lifts on the front bearing.

| Slip | Feedback |
|---|---|
| 1382.9 front and 1068.8 back | The front and back are swapped. Turning to port, the couple on the rotor is about +y, so the front bearing pushes it down and it lifts on that bearing. |
| 911.7 front and 1540.0 back | The two forces are s apart, so each is M / s, not M / (s/2). |

**After a right answer.** M = 125.7 N·m, M / s = 157.1 N, half the weight 1225.8 N: front 1225.8 − 157.1, back 1225.8 + 157.1.

<!-- block: D12-P108 | kind: item | objective: LO4 | fixture: D12-F26 -->

**Question.** A pump rotor of 24 kg, radius of gyration 0.25 m, runs at 6000 rev/min clockwise when seen from the stern, in bearings 0.5 m apart. At the moment the boat's bow is rising fastest, at 0.1 rad/s, find the extra force on each bearing and say which way the rotor pushes the front bearing.

| Key (not shown) | Quantity | Unit | Answer | Accepted |
|---|---|---|---|---|
| F | Extra force on each bearing | N | 188.5 | 1 % + 0.01 N |
| frontWay | Which way the rotor pushes the front bearing: up, down, to port, to starboard | choice | to starboard | exact |

**Hints.** (1) The bow rising is a turn about −y, so the couple on the rotor is about +z. (2) To make a couple about +z the front bearing pushes the rotor toward port.

| Slip | Feedback |
|---|---|
| Up or down | Pitching makes the couple about the vertical, so the bearing forces are sideways, not up and down. |
| To port | That is the push of the bearing on the rotor. The rotor pushes the bearing the opposite way. |

**After a right answer.** I = 1.5 kg·m², H = 942.5 N·m·s, M = 94.25 N·m about +z, and 94.25 / 0.5 = 188.5 N on each bearing, sideways.

## Recap

<!-- block: D12-recap | kind: recap -->

**Take-away.** Turning a spinning rotor's axis takes a couple about a third axis, at right angles to both. The rotor pushes its frame the other way.

**Formulas and when they hold.**

| Quantity | Formula | When |
|---|---|---|
| Spin and angular momentum | H = I ω along the spin arrow (right-hand rule); I = m k² | ω in rad/s |
| Couple on the rotor (active) | M = Ω × H; size I ω Ω | spin axis at right angles to a steady turn |
| Couple on the frame (reactive) | −Ω × H | this is the one the vehicle feels |
| Turn rate | Ω = v / R | a steady circle |
| Wheel held level at one end | Ω = m g d / (I ω) | steady turning; wheel spun fast |
| Bearing forces | M / s on each, opposite ways, plus half the weight on each | rotor midway between its bearings |

**Directions for a ship whose turbine spins clockwise seen from the stern.**

| Manoeuvre | The bow |
|---|---|
| Turn to port | rises |
| Turn to starboard | falls |
| Bow rising | swings to starboard |
| Bow falling | swings to port |
| Rolling | nothing |

Reverse the spin or the manoeuvre and the effect reverses.

**Mistakes to avoid.**
- The couple is not about the spin axis.
- The couple is not about the turning axis either.
- The frame feels the opposite couple to the rotor.
- Faster spin makes a wheel on a stand go round more slowly, not faster.
- Rolling gives no couple.
- When a ship pitches, the bearing forces are sideways.

**Limits.** Steady turns only, and pitching only at its fastest moment. The spin axis is along the turn or across it, never at a slant. The lesson gives the push on the vehicle, not the vehicle's motion. The force that carries the rotor round the turn is left out.

**On the page.** The directions are also a table headed "Which way the bow goes": "A ship whose turbine spins clockwise seen from the stern", with the columns "Manoeuvre" and "The bow", and under it "Reverse the spin or the manoeuvre and the effect reverses."

**Link from worked problem 1.** "Turn this ship to port in the Experiment". The Experiment opens at the start of the second activity, the ship going straight, and offers "Back to the solved problems".

**Labels of the hand in the first figure.** "thumb", "fingers follow the spin", "H, +x".

**Recall.** (1) Why does turning a ship to port lift the bow when the turbine spins clockwise seen from the stern? (2) Why does a faster wheel go round its stand more slowly?

**Next.** Free undamped vibration (not yet available).

## Figure briefs

<!-- Figure briefs are for the illustrator (not learner text), except each "Text alternative", which is learner text. All figures are original drawings made from the model; no figure is copied. -->

<!-- block: D12-FIG1 | kind: figure-brief | used in: D12-intro, D12-C6, D12-C7 -->
**Draw.** A ship in two views: from above (bow to the right) and from the starboard side (bow to the right). The turbine lies along the ship between two bearings. A curved arrow in the top view shows a turn to port. Small panels show the three manoeuvres: turning, pitching, rolling. An aircraft in the same two views for C7.
**Label.** "x forward", "y to port", "z up" on both views; "bow", "stern", "front bearing", "back bearing"; "turn to port".
**Text alternative.** A ship seen from above and from the side. Its turbine runs along its length between two bearings. The axes are x forward, y to port and z up. A curved arrow shows the ship turning to port. Three small panels show the three motions: turning (about the vertical), pitching (the bow moving up and down, about the side-to-side axis) and rolling (about the ship's own length). An aircraft is drawn in the same two views, with x toward the nose, y to the left wing and z up.

<!-- block: D12-FIG2 | kind: figure-brief | used in: D12-C1, D12-C2 -->
**Draw.** A rotor with a right hand curled round its axis, the thumb along the axis; the spin arrow along +x. Beside it, the same rotor turning the other way with the arrow along −x. Part 2: the arrow H drawn along the spin arrow.
**Label.** "clockwise seen from the stern", "spin arrow +x", "anticlockwise seen from the stern", "spin arrow −x", "H = I ω".
**Text alternative.** A right hand curls round a spinning rotor. The fingers follow the spin and the thumb points along the axis. For a rotor turning clockwise seen from behind, the thumb points forward. Turning the other way, it points back.

<!-- block: D12-FIG3 | kind: figure-brief | used in: D12-C3 -->
**Draw.** Top view. H at one instant along +x, and a moment later turned slightly toward +y. The small change of H drawn at the tip, pointing to +y. The turn Ω drawn as ⊙ (toward the viewer, +z).
**Label.** "H now", "H a moment later", "change of H", "Ω about +z (out of the page)", "couple on the rotor M along +y".
**Text alternative.** Seen from above, the arrow H points forward. As the ship turns to port, the arrow swings a little toward port. Its tip moves toward port, and that is the direction of the couple on the rotor.

<!-- block: D12-FIG4 | kind: figure-brief | used in: D12-C4 -->
**Draw.** Two separate free-body pictures side by side, never one picture: the rotor alone with the couple Ω × H; the hull alone with the couple −Ω × H.
**Label.** "On the rotor: Ω × H (active)", "On the ship: −Ω × H (reactive)".
**Text alternative.** Two separate pictures. The first shows the rotor with the couple its bearings put on it. The second shows the ship's hull with the equal and opposite couple that the rotor puts on it.

<!-- block: D12-FIG5 | kind: figure-brief | used in: D12-C5, D12-A001 -->
**Draw.** The wheel on its stand, from above and from the side. The axle is level; H along the axle; the weight at the wheel's centre; the weight couple about +y; Ω about +z as a curved arrow round the stand. The preset values printed: 1.18 N·m and 16.6 rev/min.
**Label.** "pivot", "d = 100 mm", "weight m g", "weight couple m g d", "H", "Ω".
**Text alternative.** A spinning wheel is held by one end of its level axle on a stand. Its weight acts at its centre, 100 mm from the pivot. Instead of falling, the axle swings round the stand, anticlockwise seen from above.

<!-- block: D12-FIG6 | kind: figure-brief | used in: D12-C8 -->
**Draw.** The rotor between its two bearings. Side view for a turn: the two gyroscopic forces, up at one bearing and down at the other, and the weight shares. Top view for pitching: the two forces sideways.
**Label.** "s", "M / s", "M / s", "m g / 2", "m g / 2", "front", "back".
**Text alternative.** A rotor sits midway between two bearings a distance s apart. Each bearing carries half the weight. The gyroscopic couple adds an extra force M / s at each bearing, one up and one down when the ship turns, and sideways when the ship pitches.
