# D06 — Intermittent machines: lesson manuscript

Draft revision 0.3 for SSOT revision 0.3, 24 December 2026. Status: draft, written on the owner's instruction of 24 December 2026; no faculty review, no source check. Markers in HTML comments and lines starting with "Meta:" are not learner text.

<!-- block D06-overview kind=overview -->
## Overview
Meta: SSOT 1.3 and 3.1; [Memory] statements: the refresher, the one idea, the misconceptions; figure D06-FIG3

**Question.** This press must punch 30 holes a minute. How large a motor does it need, and how heavy must its flywheel be so that it does not slow down by more than 10 %?

A workshop press punches a hole in a steel plate once every 2 s. The punching needs a very large force for a small part of that time. Then nothing happens until the next hole.

A motor big enough to punch the hole by itself would stand almost idle most of the time. A small motor and a flywheel do the job better. The motor turns all the time. The flywheel stores its work and gives it out when the punch goes through.

Here is the one idea of this topic. In a press, the motor works all the time at a small steady power and stores its work in the flywheel. The flywheel does the punching.

The same idea works for any machine whose load comes in short pulses: a shearing machine, a riveter, a forging hammer or a stone crusher.

Three things to remember before you begin. Work is force times distance. Power is energy each second. A turning speed of 270 rev/min is 28.274 rad/s.

By the end you can:
- find the energy of one hole from the force and the distance;
- find the motor power from the energy and the time of one cycle;
- find how much energy the flywheel gives, and how heavy it must be;
- find the speed after the punch, and see when a motor or a flywheel is too small.

**Your guess.** During the punch, how much of the work comes from the motor? (a) Nearly all. (b) About half. (c) Very little. — **Note.** Write your guess down. The first experiment will show you why the answer is (c).

**Figure D06-FIG3: One cycle of the press.** Draw: a time line from 0 s to 2 s, with the first 0.12 s shaded and labelled "punching" and the rest labelled "motor refills the flywheel". Beside it, three bars on one scale: energy for one hole, energy from the motor during the punch, energy from the flywheel. Hide the two last bars until the first guess. **Text alternative:** A short shaded punching time at the start of the cycle, then a long time in which the flywheel is refilled; the bar from the motor is very small and the bar from the flywheel is nearly as long as the bar for the whole hole.

**Before you start.**
- Turning moment and energy: the work a torque does, and the swing of stored energy in a cycle.
- Flywheel sizing: the energy ½ I ω² of a flywheel, and the inertia for a stated change of speed.
- Work, power and the area of a circle.
<!-- /block -->

<!-- block D06-scope kind=scope -->
## Scope
Meta: SSOT 1.2 Excluded, 2.1 Assumptions

One operation happens in each cycle: a hole, a cut or a rivet. Three simple rules are used. The punch force falls in a straight line to zero as the punch goes through the plate. The ram moves at a steady speed, so the share of time spent punching is the plate thickness divided by twice the stroke. The motor gives a steady torque in the press, or a steady power in the riveter. A motor with more power than needed only refills the flywheel and then rests. The shaft is stiff, turns one way, and has no other friction.

Left out: the forces in the press linkage, the clutch, the brake and the frame, how an electric motor starts or slips, and the shear of real metals beyond one strength value. The crank drawn with the press shows its angle only. Draft content; faculty review pending.
<!-- /block -->

<!-- block D06-symbols kind=symbols -->
## Symbols
Meta: SSOT 2.1 Quantities and 2.5; FD-13

| Symbol | Meaning | Unit |
|---|---|---|
| d | Diameter of the hole | m |
| t | Thickness of the plate | m |
| τ | Shear strength of the plate | Pa |
| s | Stroke of the ram (one way) | m |
| F_max | Largest punch force | N |
| E | Energy of one operation | J |
| f | Share of the cycle taken by the operation | none |
| t_c | Time of one cycle | s |
| t_op | Time of the operation, when it is given in seconds | s |
| P | Motor power | W |
| T_m, T_p | Motor torque and punch torque on the flywheel shaft | N·m |
| G | Flywheel turns for each operation | none |
| ΔE | Energy the flywheel gives during the operation | J |
| I | Moment of inertia of the flywheel | kg·m² |
| ω | Speed of the flywheel | rad/s |
| ω₁, ω₂ | Speed before and after the operation | rad/s |
| ω_mid | Middle speed: half of the highest plus lowest | rad/s |
| C_s | Coefficient of fluctuation of speed: (ω_max − ω_min)/ω_mid | none |
| θ | Angle of the flywheel shaft in the cycle | degree for reading, rad in work |
<!-- /block -->

<!-- block D06-C1 kind=concept -->
### C1. The punch force
Meta: SSOT 3.2 C1; [Memory] statements: shear strength times sheared area (2.4.1); figure D06-FIG1

**In one line.** The largest force is the shear strength times the area that is sheared.

The punch cuts a round slug out of the plate. The metal is cut all round the edge of the hole, through the whole thickness.

The area cut is the edge of the hole, π d, times the thickness t. It is not the flat face of the hole. The metal gives way when the stress on this area reaches its shear strength τ.

**Equations.**
- sheared area = π d t
- F_max = τ π d t

**Example.** A hole of 20 mm in a plate of 12 mm, with τ = 300 MPa. The sheared area is 0.000753982 m², and the largest force is 226194.67 N.

**Quick check.** The hole is made twice as wide in the same plate. What happens to the largest force? Options: (a) It doubles. (b) It is four times as large. (c) It stays the same. Answer: (a). Replies: (a) Right. The edge of the hole is twice as long. (b) Not quite. The force follows the edge, π d, not the flat face. (c) Not quite. A wider hole has a longer edge to cut.

**Figure D06-FIG1: A punch through a plate.** Draw: a section of a punch pushing a slug through a plate, with the ring-shaped cut surface marked. Label d and t. **Text alternative:** A round punch goes down through a flat plate; the thin wall of the hole is the surface that is cut.
<!-- /block -->

<!-- block D06-C2 kind=concept -->
### C2. The energy of one hole
Meta: SSOT 3.2 C2; [Memory] statements: the straight-line fall of the force (assumption a); figure D06-FIG2

**In one line.** The energy of one hole is half the largest force times the thickness.

The force is largest at the start and falls to zero as the punch goes through the plate. We take it as a straight line. The work done is the area under that line, which is a triangle.

The force grows with t, and the distance is also t. So the energy grows with t squared. Twice the plate takes four times the energy, not twice.

**Equations.**
- E = ½ F_max t = ½ τ π d t²

**Example.** The same hole takes 1357.168 J in the 12 mm plate. In 8 mm plate it takes 603.186 J, and in 16 mm plate 2412.743 J.

**Quick check.** The plate is half as thick, and the hole is the same. What happens to the energy? Options: (a) It is halved. (b) It is a quarter. (c) It stays the same. Answer: (b). Replies: (a) Not quite. The force is halved and the distance is halved too. (b) Right. Half the force over half the distance is a quarter of the energy. (c) Not quite. Both the force and the distance have changed.

**Figure D06-FIG2: Force against travel.** Draw: a graph of force against punch travel, a straight line from F_max at zero travel to zero at travel t, with the triangle under it shaded and labelled "energy of one hole". **Text alternative:** A shaded right-angled triangle whose height is the largest force and whose base is the plate thickness.
<!-- /block -->

<!-- block D06-C3 kind=concept -->
### C3. The motor supplies the energy over the whole cycle
Meta: SSOT 3.2 C3; [Memory] statements: assumption (b), share of the cycle; assumption (d), a motor with power to spare; figure D06-FIG3

**In one line.** The motor only has to give the energy of one hole once in every cycle, so P = E / t_c.

The motor turns all the time. In each cycle it must put back exactly the energy that one hole takes. So its power is the energy divided by the time of the cycle.

That is far less than the power during the punch. The punch itself lasts only a small share of the cycle. With a steady ram speed, the share is f = t / (2s), because the ram goes down and up, a distance 2s, and punches over t of it.

During the punch the motor is still working, but only for a short time. It gives f E.

**Equations.**
- P = E / t_c
- f = t / (2s)
- energy from the motor during the punch = f E

**Example.** With the 12 mm plate, a 100 mm stroke and 30 holes a minute, t_c = 2 s and f = 0.06. The motor power is 678.584 W. During the punch the motor gives only 81.430 J. The punch itself uses energy at 11309.734 W.

**More.** A motor bigger than needed does not punch more holes by itself. It refills the flywheel early and then rests until the next hole.

**Quick check.** A machine takes 600 J once every 2 s. What motor power does it need? Options: (a) 300 W. (b) 1200 W. (c) 600 W. Answer: (a). Replies: (a) Right. 600 J every 2 s is 300 J each second. (b) Not quite. Divide by the time, do not multiply. (c) Not quite. The motor has 2 s to give the energy.

**Figure D06-FIG3.** As in the Overview: the time line of one cycle with the punch shaded, and the three energy bars. **Text alternative:** The motor's share during the punch is a very short bar.
<!-- /block -->

<!-- block D06-C4 kind=concept -->
### C4. The flywheel gives the rest
Meta: SSOT 3.2 C4; [Memory] statements: the flywheel relation of the flywheel topic (2.4.5); figure D06-FIG4

**In one line.** The flywheel gives ΔE = E (1 − f) during the punch, and the motor puts it back between holes.

During the punch the motor gives a small part. The flywheel must give all the rest, and it slows down while it does so. Between holes the motor speeds it up again.

So ΔE is the fluctuation of energy of this machine. Size the flywheel with the formula of the flywheel topic. ΔE is not the whole energy of a hole.

**Equations.**
- ΔE = E (1 − f)
- I = ΔE / (ω_mid² C_s)

**Example.** For the 12 mm plate, ΔE = 1275.738 J. At a middle speed of 270 rev/min, a change of 10 % in total needs I = 15.958 kg·m². The speed falls from 283.500 to 256.500 rev/min during the punch.

**Quick check.** A hole takes 1000 J and the punch takes 10 % of the cycle. How much does the flywheel give? Options: (a) 1000 J. (b) 900 J. (c) 100 J. Answer: (b). Replies: (a) Not quite. The motor works during the punch too. (b) Right. The motor gives 100 J and the flywheel the other 900 J. (c) Not quite. That is the motor's part.

**Figure D06-FIG4: The press on the flywheel shaft.** Draw: two plots on one axis of flywheel angle from 0° to 3240°, with a tick at every full turn. Upper: a steady motor torque of 24 N·m and a tall punch pulse of 400 N·m over the first 194.40°. Lower: the stored energy, falling fast during the pulse to −1275.738 J, then climbing slowly back to zero. Under them, the flywheel speed against time over 2 s. **Text alternative:** A short tall pulse of load, a sharp drop of stored energy and speed during it, and a long slow recovery.
<!-- /block -->

<!-- block D06-C5 kind=concept -->
### C5. Time and angle, and a machine that works in seconds
Meta: SSOT 3.2 C5; [Memory] statements: steady torque or power (assumption c); figures D06-FIG3, D06-FIG4

**In one line.** In this press the share of the time spent punching equals the share of the flywheel angle.

With a steady motor torque and a flat punch pulse, the flywheel loses speed and then gains it between the same two speeds. So the average speed is the same in both parts. A share of the angle is then the same share of the time.

Always measure both angles on the same shaft. The crank and the flywheel turn at different rates. In this press the punch covers 36° of the crank's 360° and 324° of the flywheel's 3240°. Both are one tenth. Dividing a crank angle by a flywheel angle is wrong.

A riveter is described in seconds instead. Its motor gives a steady power. Each rivet takes its energy in a stated time t_op. The motor gives P t_op during that time, and the flywheel gives the rest.

**Equations.**
- press: punch time / cycle time = punch angle / cycle angle
- riveter: ΔE = E − P t_op, and ½ I ω₂² = ½ I ω₁² − ΔE
- time to refill the flywheel: ΔE / P
- most operations each second: P / E

**Example.** In the press the punch lasts 0.120 s of the 2.000 s cycle, and covers 194.40° of 3240°.

**Quick check.** A punch covers 27° of a crank's turn, and the crank turns once in each cycle. What share of the cycle is that? Options: (a) 0.075. (b) 0.27. (c) 27. Answer: (a). Replies: (a) Right. 27 divided by 360 is 0.075. (b) Not quite. Divide by a full turn, 360°, not by 100. (c) Not quite. A share is less than 1.

**Figure D06-FIG3 and FIG4.** The time line and the plots, with the shaded punch having the same share of each. **Text alternative:** The shaded part takes the same fraction of the time line as of the angle axis.
<!-- /block -->

<!-- block D06-C6 kind=concept -->
### C6. When the press fails
Meta: SSOT 3.2 C6; [Memory] statements: stall condition (2.4.10); figure D06-FIG5

**In one line.** A motor too small slows the press a little at every hole; a flywheel too light stops it inside one hole.

A motor is too small when it gives less energy in a cycle than a hole takes. The flywheel is never fully refilled. It is slower before every new hole, until it stops. No flywheel cures this. A bigger flywheel only makes it take longer.

A flywheel is too light when it holds less energy than the punch takes from it. Then it stops part way through a hole, even with a good motor.

The most holes a minute is set by the motor, P / E. The flywheel only stores the energy.

**Equations.**
- motor: P t_c ≥ E
- flywheel, speed before the punch known: ½ I ω₁² > ΔE

**Example.** A 500 W motor gives 1000 J in each 2 s cycle, but a hole takes 1357.168 J: short by 357.168 J every time. It can keep up with at most 22.105 holes a minute. A flywheel of 2.393690 kg·m² at 270 rev/min stops at 145.800° of the punch's 194.40°.

**Quick check.** A motor gives 900 J in a cycle and each operation takes 1000 J. What happens? Options: (a) The machine runs, a little slower, for ever. (b) It slows at every operation until it stops. (c) Nothing, the flywheel makes up the difference. Answer: (b). Replies: (a) Not quite. The shortfall adds up cycle after cycle. (b) Right. The flywheel loses a little more each cycle. (c) Not quite. A flywheel stores energy but makes none.

**Figure D06-FIG5: Two failures.** Draw: left, the speed at the start of each hole falling step by step to zero; right, the speed curve inside one punch ending on the zero line, marked "stops here". **Text alternative:** On the left the speed goes down like a staircase over many holes; on the right it drops to zero part way through a single punch.
<!-- /block -->

<!-- block D06-A001 kind=activity -->
### A001. Who does the work?
Meta: Guided; preset: hole 20 mm, plate 12 mm, τ = 300 MPa, stroke 100 mm, 30 holes a minute, flywheel 9 turns a hole, I = 16 kg·m², motor just enough, paused at time 0; handle: the time cursor; SSOT 3.3

**Start.** The press is paused at the start of a cycle. The flywheel is 16 kg·m². The speed will fall from 283.465 to 256.535 rev/min while the punch goes through.

**Predict (not marked).** During the punch, how much of the work comes from the motor: nearly all, about half, or very little?

**Do.** Move the cursor through one cycle. Watch where the energy of the hole comes from.

**Look for.** The three bars: energy per hole, from the motor during the punch, from the flywheel. Then the time the punch takes.

**What you should see.** One hole takes 1357.168 J in 0.12 s. The motor gives only 81.430 J of it. The flywheel gives 1275.738 J, and the motor puts it back over the next 1.88 s.

**Why.** The motor works all the time, so over 0.12 s it can give only a small part. The flywheel gives the rest and slows down.

**More.** The motor's power is 678.584 W. The punch itself takes energy at 11309.734 W. Try a motor of 500 W: it gives less energy per cycle than one hole takes, and the flywheel slows down at every hole. With 16 kg·m², the press punches 17 holes and then stops. Try a motor of 1000 W: it gives the flywheel its speed back at 2198.612° of 3240°, then rests for 0.613 s. The whole cycle takes 1.970 s instead of 2 s, because the flywheel keeps its fastest speed while the motor rests.
<!-- /block -->

<!-- block D06-A002 kind=activity -->
### A002. A thicker plate
Meta: Guided; preset as A001; handle: the plate thickness; SSOT 3.3

**Start.** The same press, paused, with a 12 mm plate and a flywheel of 16 kg·m².

**Predict (not marked).** The plate is twice as thick. Twice the energy, or more?

**Do.** Set the plate to 8, then 12, 16 and 20 mm. Keep the flywheel at 16 kg·m².

**Look for.** The energy of one hole, the largest force, and the change of speed.

**What you should see.** The energy of one hole is 603.186, 1357.168, 2412.743 and 3769.911 J. Twice the plate, from 8 to 16 mm, takes four times the energy. With the same flywheel the speed swings more: C_s is 0.045271, 0.099737, 0.173538 and 0.265258. At 20 mm the speed runs from 305.810 down to 234.190 rev/min.

**Why.** The force grows with the thickness, and the punch travels further too. The energy grows with the thickness squared. A motor just big enough grows with it as well.

**More.** The largest force goes from 150.796 kN at 8 mm to 376.991 kN at 20 mm. The motor grows from 301.593 W to 1884.956 W.
<!-- /block -->

<!-- block D06-A003 kind=activity -->
### A003. A lighter flywheel
Meta: Guided; preset as A001; handle: the flywheel inertia; SSOT 3.3

**Start.** The press with a 12 mm plate. The flywheel is 16 kg·m², at a middle speed of 270 rev/min.

**Predict (not marked).** How light can the flywheel be before the press cannot punch at this speed?

**Do.** Make the flywheel lighter: 16, 8, 4, 2 and then 1 kg·m².

**Look for.** The highest and lowest speeds, and C_s.

**What you should see.** C_s is 0.099737, 0.199474, 0.398948, 0.797897 and 1.595794. With 1 kg·m² the speed goes from 485.432 down to 54.568 rev/min. Below 0.797897 kg·m² the flywheel cannot give the energy at this middle speed at all.

**Why.** The flywheel must give the same 1275.738 J every time. A lighter wheel can only do it with a much larger change of speed.

**More.** Now suppose the speed just before the punch is fixed at 270 rev/min. A flywheel of 2.393690 kg·m² then holds too little energy. It stops at 145.800° of flywheel angle, 75 % of the way through the punch.
<!-- /block -->

<!-- block D06-P001 kind=worked -->
### P001. The energy of one hole (worked example)
Meta: objective O1; fixture D06-F1; SSOT 3.4

**Problem.** A press punches a 20 mm hole in a 12 mm plate of shear strength 300 MPa. Find the largest punch force and the energy of one hole.

**Given.**
- d = 20 mm = 0.020 m
- t = 12 mm = 0.012 m
- τ = 300 MPa = 300000000 Pa

**Find.**
- field `force`: Largest punch force — **answer 226.195 kN** · digits 3 · tolerance within 0.05 kN + 0.5 % · source d06:L454
- field `energy`: Energy of one hole — **answer 1357.168 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d06:L24

**Solution.**
1. The sheared area is π d t = π × 0.020 × 0.012 = 0.000753982 m².
2. The largest force is F_max = τ × area = 226194.67 N, that is 226.195 kN.
3. The force falls to zero over 0.012 m, so the work is a triangle's area.
4. The energy is E = ½ × 226194.67 × 0.012 = 1357.168 J.

**Check.** Adding force times small distance over the travel gives the same 1357.168 J.
<!-- /block -->

<!-- block D06-P002 kind=practice -->
### P002. A new hole and plate (practice)
Meta: objective O1; fixture D06-F9; SSOT 3.4

**Problem.** A press punches a 25 mm hole in a 10 mm plate of shear strength 350 MPa. Find the largest punch force and the energy of one hole.

**Given.**
- d = 25 mm
- t = 10 mm
- τ = 350 MPa

**Find.**
- field `force`: Largest punch force — **answer 274.889 kN** · digits 3 · tolerance within 0.05 kN + 0.5 % · source d06:L457
- field `energy`: Energy of one hole — **answer 1374.447 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d06:L151

**Hints.** 1. Change millimetres to metres. 2. The area cut is π d t. 3. The energy is half the force times the thickness.

**Feedback.** - field `force`: otherwise: "Use F_max = τ π d t, with d and t in metres."
- slip 137.445 kN (field `force`): "You used the radius. The edge of the hole is π times the diameter."
- slip 171.806 kN (field `force`): "That is the flat face of the hole. The metal is cut round the edge, π d t."
- field `energy`: otherwise: "Use E = ½ F_max t."
- slip 2748.894 J (field `energy`): "The half is missing. The force falls to zero as the punch goes through."

**Full solution.**
1. The sheared area is π × 0.025 × 0.010 = 0.000785398 m².
2. The largest force is 350000000 × 0.000785398 = 274889.357 N, that is 274.889 kN.
3. The energy is ½ × 274889.357 × 0.010 = 1374.447 J.

**After a right answer.** This hole is wider but the plate is thinner, and the energy is about the same as the first one.
<!-- /block -->

<!-- block D06-P003 kind=worked -->
### P003. The motor of a shearing machine (worked example)
Meta: objective O2; fixture D06-F10; SSOT 3.4

**Problem.** A shearing machine makes 24 cuts a minute. Each cut takes 2.5 kJ. Find the motor power.

**Given.**
- 24 cuts a minute
- E = 2.5 kJ = 2500 J

**Find.**
- field `power`: Motor power — **answer 1000 W** · digits 0 · tolerance within 0.5 W + 0.5 % · source d06:L155

**Solution.**
1. One cycle takes t_c = 60 / 24 = 2.5 s.
2. The motor gives the energy of one cut in each cycle: P = 2500 / 2.5 = 1000 W.
3. It works all through the cycle, so it does not need the power of the cut itself.

**Check.** 1000 W for 2.5 s is 2500 J, the energy of one cut.
<!-- /block -->

<!-- block D06-P004 kind=practice -->
### P004. The motor for the new press (practice)
Meta: objective O2; fixture D06-F11; SSOT 3.4

**Problem.** The press of the last practice problem, with 1374.447 J per hole, punches 20 holes a minute. Find the motor power.

**Given.**
- E = 1374.447 J
- 20 holes a minute

**Find.**
- field `power`: Motor power — **answer 458.149 W** · digits 3 · tolerance within 0.5 W + 0.5 % · source d06:L157

**Hints.** 1. Find the time of one cycle. 2. The motor gives the energy of one hole in each cycle. 3. Divide the energy by the time.

**Feedback.** - field `power`: otherwise: "Use P = E / t_c, with t_c in seconds."
- slip 27488.936 W (field `power`): "You multiplied by 20. First find the time of one cycle, 60/20 s."
- slip 68.722 W (field `power`): "You divided by the number of holes. Divide by the seconds in one cycle."

**Full solution.**
1. One cycle takes 60 / 20 = 3 s.
2. The motor power is 1374.447 / 3 = 458.149 W.

**After a right answer.** Fewer holes a minute need a smaller motor, because there is longer to store each hole's energy.
<!-- /block -->

<!-- block D06-P005 kind=worked -->
### P005. The flywheel of a press (worked example)
Meta: objective O3; fixture D06-F1; SSOT 3.4

**Problem.** The press of the first worked example has a stroke of 100 mm and makes 30 holes a minute. Its flywheel turns nine times for each hole, at a middle speed of 270 rev/min. Find the flywheel inertia so that the speed changes by no more than 10 % in total, and the speeds before and after the punch.

**Given.**
- E = 1357.168 J, t = 12 mm, s = 100 mm
- 30 holes a minute, 9 flywheel turns a hole
- ω_mid = 270 rev/min = 28.274334 rad/s
- C_s = 0.10

**Find.**
- field `share`: Share of the cycle spent punching — **answer 0.06** · digits 2 · tolerance within 0.0005 + 0.5 % · source d06:L25
- field `flywheel`: Energy the flywheel gives — **answer 1275.738 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d06:L30
- field `inertia`: Flywheel inertia — **answer 15.958 kg·m²** · digits 3 · tolerance within 0.005 kg·m² + 0.5 % · source d06:L36
- field `before`: Speed before the punch — **answer 283.500 rev/min** · digits 3 · tolerance within 0.05 rev/min + 0.5 % · source d06:L37
- field `after`: Speed after the punch — **answer 256.500 rev/min** · digits 3 · tolerance within 0.05 rev/min + 0.5 % · source d06:L37

**Solution.**
1. The share is f = t / (2s) = 12 / 200 = 0.06.
2. The motor power is 1357.168 / 2 = 678.584 W.
3. During the punch the motor gives f E = 81.430 J.
4. The flywheel gives ΔE = 1357.168 − 81.430 = 1275.738 J.
5. The square of the middle speed is 799.437956 rad²/s².
6. The inertia is I = 1275.738 / (799.437956 × 0.10) = 15.958 kg·m².
7. The speed falls from 29.688051 to 26.860617 rad/s, that is 283.500 to 256.500 rev/min.

**Check.** The two speeds average to 270 rev/min, and they differ by 27 rev/min, which is 10 % of 270.
<!-- /block -->

<!-- block D06-P006 kind=practice -->
### P006. Flywheel for the new press (practice)
Meta: objective O3; fixture D06-F12; SSOT 3.4

**Problem.** The press of P002, with 1374.447 J per hole, has a stroke of 80 mm and punches 20 holes a minute. Its flywheel turns fifteen times for each hole, at a middle speed of 300 rev/min. The speed may change by 8 % in total. Find the share of the cycle, the two energies, the inertia and the speeds.

**Given.**
- E = 1374.447 J, t = 10 mm, s = 80 mm
- 20 holes a minute, 15 flywheel turns a hole
- ω_mid = 300 rev/min
- 8 % in total

**Find.**
- field `share`: Share of the cycle — **answer 0.0625** · digits 4 · tolerance within 0.0005 + 0.5 % · source d06:L162
- field `motor`: Energy from the motor during the punch — **answer 85.903 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d06:L163
- field `flywheel`: Energy the flywheel gives — **answer 1288.544 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d06:L163
- field `inertia`: Flywheel inertia — **answer 16.320 kg·m²** · digits 3 · tolerance within 0.005 kg·m² + 0.5 % · source d06:L164
- field `before`: Speed before the punch — **answer 312.000 rev/min** · digits 3 · tolerance within 0.05 rev/min + 0.5 % · source d06:L165
- field `after`: Speed after the punch — **answer 288.000 rev/min** · digits 3 · tolerance within 0.05 rev/min + 0.5 % · source d06:L165

**Hints.** 1. The share is t / (2s). 2. The flywheel gives E (1 − f). 3. Use the flywheel formula with the speed in rad/s and C_s = 0.08.

**Feedback.** - field `share`: otherwise: "Use f = t / (2s)."
- slip 0.125 (field `share`): "The ram goes down and back up, so the travel is 2s."
- field `motor`: otherwise: "The motor gives f E during the punch."
- slip 171.806 J (field `motor`): "The share was t / s. It is t / (2s)."
- field `flywheel`: otherwise: "Take the motor's part from the energy of the hole."
- slip 1202.641 J (field `flywheel`): "The share was t / s. It is t / (2s)."
- field `inertia`: otherwise: "Use I = ΔE / (ω² C_s), with ω in rad/s and C_s = 0.08."
- slip 17.408 kg·m² (field `inertia`): "You gave the flywheel the whole energy of the hole. The motor gives part of it."
- slip 32.639 kg·m² (field `inertia`): "That uses 4 % as the whole change. The change is 8 % in total."
- slip 0.179 kg·m² (field `inertia`): "The speed went in as rev/min. Turn it into rad/s."
- field `before`: otherwise: "The speed before the punch is the middle speed plus half the change."
- slip 324 rev/min (field `before`): "8 % in total is 4 % each side, not 8 %."
- field `after`: otherwise: "The speed after the punch is the middle speed less half the change."
- slip 276 rev/min (field `after`): "8 % in total is 4 % each side, not 8 %."

**Full solution.**
1. The share is f = 10 / 160 = 0.0625.
2. The motor gives 0.0625 × 1374.447 = 85.903 J during the punch.
3. The flywheel gives 1374.447 − 85.903 = 1288.544 J.
4. The middle speed is 31.415927 rad/s, and its square is 986.960440 rad²/s².
5. The inertia is 1288.544 / (986.960440 × 0.08) = 16.320 kg·m².
6. The change is 8 % of 300, so the speeds are 312.000 and 288.000 rev/min.

**After a right answer.** The number of flywheel turns sets the angles, not the inertia. The inertia comes from the energy and the speed.
<!-- /block -->

<!-- block D06-P007 kind=worked -->
### P007. A flywheel for an allowed drop (worked example)
Meta: objective O3; fixture D06-F13; SSOT 3.4

**Problem.** The shearing machine of P003 takes 0.6 s for each cut. Its flywheel runs at 240 rev/min before a cut and must not fall below 216 rev/min. Find the inertia.

**Given.**
- E = 2500 J, P = 1000 W
- time of the cut 0.6 s
- ω₁ = 240 rev/min, ω₂ = 216 rev/min

**Find.**
- field `flywheel`: Energy the flywheel gives — **answer 1900 J** · digits 0 · tolerance within 0.5 J + 0.5 % · source d06:L169
- field `inertia`: Flywheel inertia — **answer 31.663 kg·m²** · digits 3 · tolerance within 0.005 kg·m² + 0.5 % · source d06:L170

**Solution.**
1. During the cut the motor gives 1000 × 0.6 = 600 J.
2. The flywheel gives 2500 − 600 = 1900 J.
3. The speeds are 25.132741 and 22.619467 rad/s.
4. Their squares are 631.654682 and 511.640292 rad²/s².
5. From ½ I (ω₁² − ω₂²) = ΔE, I = 2 × 1900 / 120.014390 = 31.663 kg·m².

**Check.** The middle speed is 228 rev/min and the change is 10 % in total, which gives the same inertia.
<!-- /block -->

<!-- block D06-P008 kind=practice -->
### P008. An allowed drop, new numbers (practice)
Meta: objective O3; fixture D06-F14; SSOT 3.4

**Problem.** A machine makes 30 cuts a minute. Each cut takes 3 kJ and lasts 0.4 s. Its flywheel runs at 300 rev/min before a cut and must not fall below 285 rev/min. Find the motor power, the energy from the flywheel and the inertia.

**Given.**
- 30 cuts a minute
- E = 3000 J, time of the cut 0.4 s
- ω₁ = 300 rev/min, ω₂ = 285 rev/min

**Find.**
- field `power`: Motor power — **answer 1500 W** · digits 0 · tolerance within 0.5 W + 0.5 % · source d06:L176
- field `flywheel`: Energy the flywheel gives — **answer 2400 J** · digits 0 · tolerance within 0.5 J + 0.5 % · source d06:L177
- field `inertia`: Flywheel inertia — **answer 49.881 kg·m²** · digits 3 · tolerance within 0.005 kg·m² + 0.5 % · source d06:L178

**Hints.** 1. The motor's energy during the cut is P × 0.4 s. 2. Change both speeds to rad/s. 3. Use I = 2 ΔE / (ω₁² − ω₂²).

**Feedback.** - field `power`: otherwise: "Use P = E / t_c. One cycle takes 60 / 30 s."
- slip 90000 W (field `power`): "You multiplied by 30. Divide by the time of one cycle."
- field `flywheel`: otherwise: "Take the motor's energy during the cut from E."
- slip 3000 J (field `flywheel`): "The motor keeps working during the cut."
- field `inertia`: otherwise: "Use I = 2 ΔE / (ω₁² − ω₂²), with speeds in rad/s."
- slip 62.351 kg·m² (field `inertia`): "You used the whole 3000 J. The motor gives 600 J of it."
- slip 0.547 kg·m² (field `inertia`): "The speeds went in as rev/min. Turn them into rad/s."

**Full solution.**
1. One cycle takes 2 s, so the motor power is 3000 / 2 = 1500 W.
2. During the cut the motor gives 1500 × 0.4 = 600 J.
3. The flywheel gives 3000 − 600 = 2400 J.
4. The speeds are 31.415927 and 29.845130 rad/s.
5. Their squares are 986.960440 and 890.731797 rad²/s².
6. The inertia is 2 × 2400 / 96.228643 = 49.881 kg·m².

**After a right answer.** A smaller allowed drop, with the same energy, would need a heavier flywheel.
<!-- /block -->

<!-- block D06-P009 kind=worked -->
### P009. A riveting machine (worked example)
Meta: objective O4; fixture D06-F5; SSOT 3.4

**Problem.** A riveting machine has a 2.2 kW motor. Each rivet takes 8 kJ in 0.8 s. Its flywheel of 30 kg·m² runs at 320 rev/min before a rivet. Find the speed after the rivet, the time to refill the flywheel and the most rivets an hour.

**Given.**
- P = 2200 W, E = 8000 J, t_op = 0.8 s
- I = 30 kg·m², ω₁ = 320 rev/min

**Find.**
- field `after`: Speed after the rivet — **answer 253.900 rev/min** · digits 3 · tolerance within 0.05 rev/min + 0.5 % · source d06:L103
- field `recharge`: Time to refill the flywheel — **answer 2.8364 s** · digits 4 · tolerance within 0.005 s + 0.5 % · source d06:L104
- field `rate`: Most rivets an hour — **answer 990** · digits 0 · tolerance within 0.5 + 0.5 % · source d06:L106

**Solution.**
1. During the rivet the motor gives 2200 × 0.8 = 1760 J.
2. The flywheel gives 8000 − 1760 = 6240 J.
3. The speed before is 33.510322 rad/s, and its square is 1122.941656 rad²/s².
4. The square after is 1122.941656 − 2 × 6240 / 30 = 706.941656 rad²/s².
5. The speed after is 26.588374 rad/s, that is 253.900 rev/min.
6. The motor puts back 6240 J in 6240 / 2200 = 2.8364 s.
7. The shortest cycle is 0.8 + 2.8364 = 3.6364 s, so at most 990 rivets an hour.

**Check.** The shortest cycle is also 8000 / 2200 s: the motor gives one rivet's energy in that time.
<!-- /block -->

<!-- block D06-P010 kind=practice -->
### P010. A smaller riveter (practice)
Meta: objective O4; fixture D06-F15; SSOT 3.4

**Problem.** A riveting machine has a 1.5 kW motor. Each rivet takes 5 kJ in 0.5 s. Its flywheel of 20 kg·m² runs at 300 rev/min before a rivet. Find the energy from the flywheel, the speed after, the time to refill and the most rivets an hour.

**Given.**
- P = 1500 W, E = 5000 J, t_op = 0.5 s
- I = 20 kg·m², ω₁ = 300 rev/min

**Find.**
- field `flywheel`: Energy the flywheel gives — **answer 4250 J** · digits 0 · tolerance within 0.5 J + 0.5 % · source d06:L182
- field `after`: Speed after the rivet — **answer 226.373 rev/min** · digits 3 · tolerance within 0.05 rev/min + 0.5 % · source d06:L183
- field `recharge`: Time to refill the flywheel — **answer 2.8333 s** · digits 4 · tolerance within 0.005 s + 0.5 % · source d06:L184
- field `rate`: Most rivets an hour — **answer 1080** · digits 0 · tolerance within 0.5 + 0.5 % · source d06:L185

**Hints.** 1. The motor gives P × t_op during the rivet. 2. The flywheel's energy gives the new speed. 3. The time to refill is the flywheel's energy divided by P.

**Feedback.** - field `flywheel`: otherwise: "Take the motor's energy during the rivet from E."
- slip 5000 J (field `flywheel`): "The motor keeps working during the rivet."
- field `after`: otherwise: "Use ω₂ = √(ω₁² − 2 ΔE / I), in rad/s."
- slip 210.726 rev/min (field `after`): "The whole 5 kJ was taken from the flywheel. The motor gives part of it."
- field `recharge`: otherwise: "The motor puts back ΔE at P."
- slip 3.333 s (field `recharge`): "You refilled the whole 5 kJ. Refill only what the flywheel gave."
- field `rate`: otherwise: "One rivet needs a cycle of at least E / P seconds."
- slip 1270.59 (field `rate`): "You counted only the refill time. The rivet itself takes time too."

**Full solution.**
1. During the rivet the motor gives 1500 × 0.5 = 750 J, so the flywheel gives 4250 J.
2. The speed before is 31.415927 rad/s, and its square is 986.960440 rad²/s².
3. The square after is 986.960440 − 2 × 4250 / 20 = 561.960440 rad²/s².
4. The speed after is 23.705705 rad/s, that is 226.373 rev/min.
5. The time to refill is 4250 / 1500 = 2.8333 s.
6. The cycle is at least 3.3333 s, so at most 3600 / 3.3333 = 1080 rivets an hour.

**After a right answer.** The motor's power, not the flywheel, sets the number of rivets an hour.
<!-- /block -->

<!-- block D06-P011 kind=worked -->
### P011. Too light, and too weak (worked example)
Meta: objective O4; fixtures D06-F3, D06-F4; SSOT 3.4

**Problem.** (a) The press of P005 gets a flywheel of 2.393690 kg·m² and enters the punch at 270 rev/min. Will it finish the hole? (b) The press of P005 gets a 500 W motor. Can it keep up with 30 holes a minute?

**Given.**
- E = 1357.168 J, energy the flywheel must give 1275.738 J
- punch torque 400 N·m and motor torque 24 N·m on the flywheel shaft
- punch angle 194.40°
- I = 2.393690 kg·m², ω = 28.274334 rad/s

**Find.**
- field `finishes`: (a) Does it finish the hole? — choice: (a) yes (b) no ; **correct (b)**
- field `held`: Energy the flywheel holds — **answer 956.803 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d06:L77
- field `stall`: Flywheel angle where it stops — **answer 145.800 °** · digits 3 · tolerance within 0.05° + 0.5 % · source d06:L79
- field `smallest`: Smallest inertia that gets through — **answer 3.192 kg·m²** · digits 3 · tolerance within 0.005 kg·m² + 0.5 % · source d06:L82
- field `keeps`: (b) Can the 500 W motor keep up? — choice: (a) yes (b) no ; **correct (b)**
- field `short`: Energy short in each cycle — **answer 357.168 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d06:L89

**Solution.**
1. The flywheel holds ½ × 2.393690 × 799.437956 = 956.803 J.
2. The punch takes 1275.738 J from it, so it cannot finish.
3. During the punch the net torque on the shaft is 24 − 400 = −376 N·m.
4. The energy runs out after 956.803 / 376 rad, that is 145.800° of flywheel angle.
5. It would need ½ I ω² ≥ 1275.738 J, so I ≥ 3.191587 kg·m².
6. With 500 W the motor gives 500 × 2 = 1000 J a cycle.
7. A hole takes 1357.168 J, so every cycle is short by 357.168 J.
8. It can keep up with at most 22.105 holes a minute.

**Check.** The press stops at 75 % of the punch's 194.40°.
<!-- /block -->

<!-- block D06-P012 kind=practice -->
### P012. Will this press get through? (practice)
Meta: objective O4; fixture D06-F16; SSOT 3.4

**Problem.** The press of P006 gets a flywheel of 1.631960 kg·m² and enters the punch at 300 rev/min. The punch covers 337.5° of flywheel angle. The punch torque is 233.333 N·m and the motor torque 14.583 N·m. Find the energy the flywheel holds, the angle where it stops and the smallest inertia that gets through.

**Given.**
- I = 1.631960 kg·m², ω = 300 rev/min
- energy the flywheel must give 1288.544 J
- punch torque 233.333 N·m, motor torque 14.583 N·m
- punch angle 337.5°

**Find.**
- field `held`: Energy the flywheel holds — **answer 805.340 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d06:L190
- field `stall`: Flywheel angle where it stops — **answer 210.938 °** · digits 3 · tolerance within 0.05° + 0.5 % · source d06:L192
- field `smallest`: Smallest inertia that gets through — **answer 2.611 kg·m²** · digits 3 · tolerance within 0.005 kg·m² + 0.5 % · source d06:L193

**Hints.** 1. The energy held is ½ I ω², with ω in rad/s. 2. The net torque taking energy out is the punch torque less the motor torque. 3. Angle in radians = energy divided by net torque.

**Feedback.** - field `held`: otherwise: "Use ½ I ω², with ω in rad/s."
- slip 1610.680 J (field `held`): "The half is missing."
- field `stall`: otherwise: "Divide the energy held by the net torque, then turn radians into degrees."
- slip 197.754 ° (field `stall`): "You divided by the punch torque alone. The motor helps: take its torque from the punch torque."
- field `smallest`: otherwise: "The flywheel must hold at least the energy it gives, ½ I ω² ≥ ΔE."
- slip 2.785 kg·m² (field `smallest`): "You used the whole energy of the hole. The motor gives part of it."

**Full solution.**
1. The speed is 31.415927 rad/s, so the flywheel holds 805.340 J.
2. The net torque is 233.333 − 14.583 = 218.750 N·m.
3. It stops after 805.340 / 218.750 = 3.681554 rad, that is 210.938°.
4. The smallest inertia is 2 × 1288.544 / 986.960440 = 2.611 kg·m².

**After a right answer.** It stops after 62.50 % of the punch, so the hole is left unfinished.
<!-- /block -->

<!-- block D06-P101 kind=item lo=O1 -->
### P101. The energy of one hole
Meta: objective O1; fixture D06-F17; SSOT 3.5

**Problem.** A 16 mm hole is punched in an 8 mm plate of shear strength 400 MPa. Find the energy of one hole.

**Given.**
- d = 16 mm, t = 8 mm
- τ = 400 MPa

**Find.**
- field `energy`: Energy of one hole — **answer 643.398 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d06:L196

**Hints.** 1. First find the largest force. 2. The area cut is π d t. 3. The force falls to zero as the punch goes through.

**Feedback.** - field `energy`: otherwise: "Use E = ½ τ π d t², with lengths in metres."
- slip 1286.796 J (field `energy`): "The force falls to zero as the punch goes through. Use half the largest force."
- slip 321.699 J (field `energy`): "You used the radius. The edge of the hole is π times the diameter."

**Full solution.**
1. The sheared area is π × 0.016 × 0.008 = 0.000402124 m².
2. The largest force is 400000000 × 0.000402124 = 160849.544 N.
3. The energy is ½ × 160849.544 × 0.008 = 643.398 J.

**After a right answer.** A thin plate and a small hole need little energy.
<!-- /block -->

<!-- block D06-P102 kind=item lo=O2 -->
### P102. Motor power
Meta: objective O2; fixture D06-F18; SSOT 3.5

**Problem.** Each hole takes 1.2 kJ. The press makes 45 holes a minute. Find the motor power.

**Given.**
- E = 1200 J
- 45 holes a minute

**Find.**
- field `power`: Motor power — **answer 900 W** · digits 0 · tolerance within 0.5 W + 0.5 % · source d06:L198

**Hints.** 1. How many seconds are there for each hole? 2. The motor gives one hole's energy in each cycle. 3. Divide energy by time.

**Feedback.** - field `power`: otherwise: "Use P = E / t_c."
- slip 54000 W (field `power`): "45 holes a minute is one hole every 60/45 s."
- slip 26.667 W (field `power`): "You divided by 45. Divide by the seconds in one cycle."

**Full solution.**
1. One cycle takes 60 / 45 = 1.333333 s.
2. The motor power is 1200 / 1.333333 = 900 W.

**After a right answer.** At 45 holes a minute the motor has less time for each hole, so it must be bigger.
<!-- /block -->

<!-- block D06-P103 kind=item lo=O2 -->
### P103. Who supplies the energy?
Meta: objective O2; fixture D06-F19; SSOT 3.5

**Problem.** A hole takes 1800 J. The punching takes 8 % of the cycle. How much energy comes from the motor during the punch, and how much from the flywheel?

**Given.**
- E = 1800 J
- f = 0.08

**Find.**
- field `motor`: From the motor during the punch — **answer 144 J** · digits 0 · tolerance within 0.5 J + 0.5 % · source d06:L474
- field `flywheel`: From the flywheel — **answer 1656 J** · digits 0 · tolerance within 0.5 J + 0.5 % · source d06:L200

**Hints.** 1. The motor works all the time. 2. During the punch it gives its share of the energy. 3. The flywheel gives the rest.

**Feedback.** - field `motor`: otherwise: "The motor gives f E during the punch."
- slip 0 J (field `motor`): "The motor keeps working during the punch."
- field `flywheel`: otherwise: "Take the motor's part from 1800 J."
- slip 1800 J (field `flywheel`): "The motor keeps working during the punch."

**Full solution.**
1. The motor gives 0.08 × 1800 = 144 J.
2. The flywheel gives 1800 − 144 = 1656 J.

**After a right answer.** Most of the work of each hole comes from the flywheel.
<!-- /block -->

<!-- block D06-P104 kind=item lo=O3 -->
### P104. Size the flywheel
Meta: objective O3; fixture D06-F20; SSOT 3.5

**Problem.** For the press of the last question, the flywheel gives 1656 J. Size it for a change of 5 % in total about a middle speed of 250 rev/min.

**Given.**
- ΔE = 1656 J
- ω_mid = 250 rev/min
- 5 % in total

**Find.**
- field `inertia`: Flywheel inertia — **answer 48.323 kg·m²** · digits 3 · tolerance within 0.005 kg·m² + 0.5 % · source d06:L201

**Hints.** 1. Turn the speed into rad/s. 2. "5 % in total" means C_s = 0.05. 3. Use the flywheel formula with ΔE.

**Feedback.** - field `inertia`: otherwise: "Use I = ΔE / (ω² C_s)."
- slip 52.525 kg·m² (field `inertia`): "The motor gives some of the energy during the punch. Use the flywheel's share."
- slip 96.646 kg·m² (field `inertia`): "That uses 2.5 % as the whole change. The change is 5 % in total."

**Full solution.**
1. The speed is 26.179939 rad/s, and its square is 685.389195 rad²/s².
2. The product of that square and 0.05 is 34.269460 rad²/s².
3. The inertia is 1656 / 34.269460 = 48.323 kg·m².

**After a right answer.** A smaller allowed change needs a much heavier flywheel.
<!-- /block -->

<!-- block D06-P105 kind=item lo=O1 -->
### P105. A thicker plate
Meta: objective O1; fixture D06-F21; SSOT 3.5

**Problem.** The plate goes from 10 mm to 15 mm. The hole stays the same. By what factor does the energy of a hole change?

**Given.**
- old t = 10 mm, new t = 15 mm
- same hole, same plate metal

**Find.**
- field `factor`: Energy of the new hole divided by the old — **answer 2.25** · digits 2 · tolerance within 0.0005 + 0.5 % · source d06:L203

**Hints.** 1. What happens to the force? 2. What happens to the distance? 3. Multiply the two changes.

**Feedback.** - field `factor`: otherwise: "The energy grows with the thickness squared."
- slip 1.5 (field `factor`): "Both the force and the distance grow with the thickness."
- slip 3.375 (field `factor`): "The energy grows with the square of the thickness, not the cube."

**Full solution.**
1. The thickness grows by 15 / 10 = 1.5.
2. The force and the distance both grow by 1.5, so the energy grows by 1.5 × 1.5 = 2.25.

**After a right answer.** A small step in thickness is a big step in energy.
<!-- /block -->

<!-- block D06-P106 kind=item lo=O4 -->
### P106. Speed after the operation
Meta: objective O4; fixture D06-F22; SSOT 3.5

**Problem.** A machine has a 1.8 kW motor. Each operation takes 6 kJ in 0.6 s. The flywheel of 25 kg·m² runs at 280 rev/min before it. Find the speed after the operation.

**Given.**
- P = 1800 W, E = 6000 J, t_op = 0.6 s
- I = 25 kg·m², ω₁ = 280 rev/min

**Find.**
- field `after`: Speed after the operation — **answer 206.175 rev/min** · digits 3 · tolerance within 0.05 rev/min + 0.5 % · source d06:L205

**Hints.** 1. How much does the motor give during the operation? 2. The flywheel gives the rest. 3. Use the energy of the flywheel to find the new speed.

**Feedback.** - field `after`: otherwise: "Use ω₂ = √(ω₁² − 2 ΔE / I), in rad/s."
- slip 186.089 rev/min (field `after`): "The motor keeps working during the operation: the flywheel gives 6000 − 1800 × 0.6 J."

**Full solution.**
1. The motor gives 1800 × 0.6 = 1080 J, so the flywheel gives 4920 J.
2. The speed before is 29.321531 rad/s, and its square is 859.752206 rad²/s².
3. The square after is 859.752206 − 2 × 4920 / 25 = 466.152206 rad²/s².
4. The speed after is 21.590558 rad/s, that is 206.175 rev/min.

**After a right answer.** The flywheel has lost about a quarter of its speed, and the motor must now restore it.
<!-- /block -->

<!-- block D06-P107 kind=item lo=O4 -->
### P107. Will it get through?
Meta: objective O4; fixture D06-F23; SSOT 3.5

**Problem.** The press of P005 gets a flywheel of 3 kg·m² and enters the punch at 270 rev/min. The punch torque is 400 N·m, the motor torque 24 N·m, and the flywheel must give 1275.738 J. Will it finish the hole? Give the energy it holds, the angle where it stops and the smallest inertia that gets through.

**Given.**
- I = 3 kg·m², ω = 28.274334 rad/s
- energy the flywheel must give 1275.738 J
- punch torque 400 N·m, motor torque 24 N·m, punch angle 194.40°

**Find.**
- field `finishes`: Will it finish the hole? — choice: (a) yes, because it is spinning (b) no, because it holds less than the punch takes from it ; **correct (b)**
- field `held`: Energy the flywheel holds — **answer 1199.157 J** · digits 3 · tolerance within 0.5 J + 0.5 % · source d06:L207
- field `stall`: Flywheel angle where it stops — **answer 182.730 °** · digits 3 · tolerance within 0.05° + 0.5 % · source d06:L208
- field `smallest`: Smallest inertia that gets through — **answer 3.192 kg·m²** · digits 3 · tolerance within 0.005 kg·m² + 0.5 % · source d06:L209

**Hints.** 1. Find ½ I ω². 2. Compare it with the energy the punch takes from the flywheel. 3. The net torque is the punch torque less the motor torque.

**Feedback.** - field `finishes`: (a) "Compare the energy it holds with the energy the punch takes from it."
- field `held`: otherwise: "Use ½ I ω²."
- field `stall`: otherwise: "Divide the energy held by the net torque of 376 N·m, then turn radians into degrees."
- slip 171.767 ° (field `stall`): "You divided by the punch torque alone. The motor helps during the punch."
- field `smallest`: otherwise: "The flywheel must hold at least the energy it gives."
- slip 3.395 kg·m² (field `smallest`): "You used the whole energy of the hole. The motor gives part of it."

**Full solution.**
1. The flywheel holds ½ × 3 × 799.437956 = 1199.157 J.
2. The punch takes 1275.738 J from it, which is more, so it stops.
3. It stops after 1199.157 / 376 rad, that is 182.730° of the 194.40°.
4. The smallest inertia is 2 × 1275.738 / 799.437956 = 3.192 kg·m².

**After a right answer.** It nearly got through. A slightly heavier flywheel would be enough from this speed.
<!-- /block -->

<!-- block D06-P108 kind=item lo=O3 -->
### P108. Spot the error
Meta: objective O3; fixture D06-F24; SSOT 3.5

**Problem.** A press punches every 2.5 s, and the punching takes 0.25 s. A hole takes 2 kJ. The flywheel turns 9 times a cycle. A solution says: "The punch covers 36° of the crank, and the cycle is 3240° of the flywheel, so the motor gives 2000 × 36/3240 = 22.2 J during the punch." Find the error and the right value.

**Given.**
- t_c = 2.5 s, punching 0.25 s
- E = 2000 J
- 9 flywheel turns a cycle

**Find.**
- field `error`: What is wrong? — choice: (a) the crank angle and the flywheel angle are on different shafts (b) the motor gives nothing during the punch (c) the energy of the hole should be halved ; **correct (a)**
- field `motor`: Energy from the motor during the punch — **answer 200 J** · digits 0 · tolerance within 0.5 J + 0.5 % · source d06:L211

**Hints.** 1. How long is the punch compared with the cycle? 2. The crank turns once per cycle. 3. Put both angles on the same shaft, or use the times.

**Feedback.** - field `error`: (b) "The motor keeps working all the time." (c) "The energy of the hole is given as 2 kJ. Do not change it."
- field `motor`: otherwise: "The motor gives its share of the energy: f E with f = 0.25 / 2.5."
- slip 22.222 J (field `motor`): "Measure both angles on the same shaft, or use the times."
- slip 1800 J (field `motor`): "That is the flywheel's part. The question asks for the motor's."

**Full solution.**
1. The share of the cycle is 0.25 / 2.5 = 0.1.
2. On the crank it is 36 / 360 = 0.1, and on the flywheel 324 / 3240 = 0.1.
3. The motor gives 0.1 × 2000 = 200 J during the punch.

**After a right answer.** The times and the angles on one shaft always give the same share here.
<!-- /block -->

<!-- block D06-recap kind=recap -->
## Recap
Meta: SSOT 3.7; [Memory] statements: the take-away, the common mistakes, the governor contrast

**Ideas.**
- The motor of a press supplies the energy of one hole over the whole cycle.
- The flywheel stores it and gives it out during the hole.
- Size the motor from the energy per cycle, and the flywheel from its share of the energy.
- A motor too small slows the press at every hole; a flywheel too light stops it inside a hole.
- A flywheel smooths the speed inside one cycle. A governor changes the middle speed when the load changes for good.

**Formulas.**

| Quantity | Formula | Condition |
|---|---|---|
| Largest punch force | F_max = τ π d t | Shear all round the hole |
| Energy of one hole | E = ½ F_max t | Force falls in a straight line to zero |
| Share of the cycle | f = t / (2s) | Steady ram speed |
| Motor power | P = E / t_c | Just enough motor |
| Flywheel's share | ΔE = E − f E (or E − P t_op) | Motor works during the operation |
| Flywheel size | I = ΔE / (ω_mid² C_s) = 2 ΔE / (ω₁² − ω₂²) | ω in rad/s |
| Time to refill; most operations each second | ΔE / P; P / E | Steady-power motor |
| Gets through the operation | ½ I ω₁² > ΔE | Speed known just before a flat pulse |

**Mistakes.**
- "The motor must be strong enough to punch the hole." → The flywheel gives almost all of it.
- "Twice the plate, twice the energy." → Four times the energy.
- "A bigger flywheel lets the press punch more holes a minute." → The motor sets the rate.
- "The flywheel is sized for the whole energy of a hole." → Only for its own share.
- "A crank angle over a flywheel angle gives the share." → Use angles on one shaft, or the times.

**Limits.** The force falls in a straight line and the ram speed is steady. A real crank drives the ram unevenly: with a very long connecting rod and a crank radius of half the stroke, the share could be 0.113 or 0.038 instead of 0.06. The flywheel's share would then be 5.6 per cent less or 2.3 per cent more. The motor gives a steady torque or power, the machine is stiff, and there is no friction.

**Recall.**

| Objective | Prompt | Answer |
|---|---|---|
| O1 | Why does twice the plate take four times the energy? | The force and the distance both double. |
| O2 | Why can a press use a motor far smaller than the power of the punch? | It has the whole cycle to give the energy, and the flywheel stores it. |
| O3 | Which energy sizes the flywheel? | Its own share: the energy of the hole less what the motor gives during the punch. |
| O4 | What sets the most holes a minute a press can make? | The motor's power divided by the energy of one hole. |

Next: this is the last topic on engines and flywheels. The next topic is the balancing of rotating masses.
<!-- /block -->
