# Intermittent machines: lesson manuscript

<!-- D06. Draft revision 0.3 for SSOT revision 0.3, 24 December 2026, with the audit repair of that revision. Status: draft, written on the owner's instruction of 24 December 2026; no faculty review, no source check. Draft content; faculty review pending.
Not learner text: HTML comments and lines starting with "Meta:". Each block opens with a comment in the form "block: ID kind: ..." and closes with the comment "/block".
In the comment after a numeric field, "digits" is the number of significant figures of the shown answer (a port turns it into the app's decimals); an exact value is written without trailing zeros. A check of a shown number against the reference output is made at the precision shown; the fixtures keep full precision. The field key and the reference line of each field are in the same comment. -->

<!-- block: D06-overview kind: overview figure: D06-FIG3 -->
## Overview
Meta: SSOT 1.3 and 3.1; [Memory] statements: the refresher, the one idea, the misconceptions; figure D06-FIG3

**Question.** This press must punch 30 holes a minute. How large a motor does it need, and how heavy must its flywheel be so that it does not slow down by more than 10 %?

A workshop press punches a hole in a steel plate once every 2 s. The punching needs a very large force for a small part of that time. Then nothing happens until the next hole.

A motor big enough to punch the hole by itself would stand almost idle most of the time. A press uses a smaller motor and a flywheel instead. How can a small motor drive a press that needs such a large force?

The same question comes up for any machine whose load comes in short pulses: a shearing machine, a riveter, a forging hammer or a stone crusher.

Three things to remember before you begin. Work is force times distance. Power is energy each second. A turning speed of 270 rev/min is 28.27 rad/s.

Time: about 45 minutes.

By the end you can:
- find the energy of one hole from the force and the distance;
- find the motor power from the energy and the time of one cycle;
- find how much energy the flywheel gives, and how heavy it must be;
- find the speed after the punch, and see when a motor or a flywheel is too small.

**Your guess.** During the punch, how much of the work comes from the motor? (a) Nearly all. (b) About half. (c) Very little. — **Note.** Write your guess down. The first experiment will test it.

**Figure 1: One cycle of the press.** Draw: a time line from 0 s to 2 s, with the first 0.12 s shaded and labelled "punching" and the rest labelled "motor refills the flywheel". Beside it, three bars on one scale: energy for one hole, energy from the motor during the punch, energy from the flywheel. Hide the two last bars until the first guess, which is made in the Experiment: on the Overview they stay hidden and say so. **Text alternative:** A time line of one cycle of 2 s. The first 0.12 s is shaded and labelled "punching"; the other 1.88 s is the motor refilling the flywheel. One bar shows the energy for one hole, 1357 J.

**Before you start.**
- Turning moment and energy: the work a torque does, and the swing of stored energy in a cycle.
- Flywheel sizing: the energy ½ I ω² of a flywheel, and the inertia for a stated change of speed.
- Work, power and the area of a circle.
<!-- /block -->

<!-- block: D06-scope kind: scope -->
## Scope
Meta: SSOT 1.2 Excluded, 2.1 Assumptions

One operation happens in each cycle: a hole, a cut or a rivet. Four simple rules are used. The punch force falls in a straight line to zero as the punch goes through the plate. The ram moves at a steady speed, so the share of time spent punching is the plate thickness divided by twice the stroke. The motor gives a steady torque in the press, or a steady power in the riveter. On the flywheel shaft the load of the punch is drawn as a flat pulse: a steady torque for the whole punch, with the same energy as the falling force. A motor with more power than needed only refills the flywheel and then runs light. The shaft is stiff, turns one way, and has no other friction.

Take care with the flat pulse. It changes the flywheel's share of the energy very little, by about 0.1 %. It changes a great deal where a too-light flywheel stops: with a force that falls, it stops much earlier in the punch.

Left out: the forces in the press linkage, the clutch, the brake and the frame, how an electric motor starts or slips, and the shear of real metals beyond one strength value. The crank drawn with the press shows its angle only.
<!-- /block -->

<!-- block: D06-symbols kind: symbols -->
## Symbols
Meta: SSOT 2.1 Quantities and 2.5; FD-13

| Symbol | Meaning | Unit |
|---|---|---|
| d | Diameter of the hole | m |
| t | Thickness of the plate | m |
| τ | Shear strength of the plate | Pa |
| s | Stroke of the ram (one way) | m |
| Fₘₐₓ | Largest punch force | N |
| E | Energy of one operation | J |
| f | Share of the cycle taken by the operation | none |
| t_c | Time of one cycle | s |
| tₒₚ | Time of the operation, when it is given in seconds | s |
| P | Motor power: the average over one cycle | W |
| Tₘ, Tₚ | Motor torque and punch torque on the flywheel shaft | N·m |
| G | Flywheel turns for each operation | none |
| ΔE | Energy the flywheel gives during the operation | J |
| I | Moment of inertia of the flywheel | kg·m² |
| ω | Speed of the flywheel | rad/s |
| ω₁, ω₂ | Speed before and after the operation | rad/s |
| ω_mid | Middle speed: half of the highest plus lowest | rad/s |
| Cₛ | Coefficient of fluctuation of speed: (ωₘₐₓ − ωₘᵢₙ)/ω_mid | none |
| θ | Angle of the flywheel shaft in the cycle | degree for reading, rad in work |
<!-- /block -->

<!-- block: D06-C1 kind: concept figure: D06-FIG1 -->
### The punch force
Meta: SSOT 3.2 C1; [Memory] statements: shear strength times sheared area (2.4.1); figure D06-FIG1

**In one line.** The largest force is the shear strength times the area that is sheared.

The punch cuts a round slug out of the plate. The metal is cut all round the edge of the hole, through the whole thickness.

The area cut is the edge of the hole, π d, times the thickness t. It is not the flat face of the hole. The metal gives way when the stress on this area reaches its shear strength τ.

**Equations.**
- sheared area = π d t
- Fₘₐₓ = τ π d t

**Example.** A hole of 20 mm in a plate of 12 mm, with τ = 300 MPa. The sheared area is 0.0007540 m², and the largest force is 226.2 kN.

**Quick check.** The hole is made twice as wide in the same plate. What happens to the largest force? Options: (a) It doubles. (b) It is four times as large. (c) It stays the same. Answer: (a). Replies: (a) Right. The edge of the hole is twice as long. (b) Not quite. The force follows the edge, π d, not the flat face. (c) Not quite. A wider hole has a longer edge to cut.

**Figure 2: A punch through a plate.** Draw: a section of a punch pushing a slug through a plate, with the ring-shaped cut surface marked. Label d and t. **Text alternative:** A round punch 20 mm across goes down through a flat plate 12 mm thick. The surface that is cut is the thin wall of the hole, 754.0 mm² in area, not the flat face of the hole.
<!-- /block -->

<!-- block: D06-C2 kind: concept figure: D06-FIG2 -->
### The energy of one hole
Meta: SSOT 3.2 C2; [Memory] statements: the straight-line fall of the force (assumption a); figure D06-FIG2

**In one line.** The energy of one hole is half the largest force times the thickness.

The force is largest at the start and falls to zero as the punch goes through the plate. We take it as a straight line. The work done is the area under that line, which is a triangle.

The force grows with t, and the distance is also t. So the energy grows with t squared. Twice the plate takes four times the energy, not twice.

**Equations.**
- E = ½ Fₘₐₓ t = ½ τ π d t²

**Example.** The same hole takes 1357 J in the 12 mm plate. In 8 mm plate it takes 603.2 J, and in 16 mm plate 2413 J.

**Quick check.** The plate is half as thick, and the hole is the same. What happens to the energy? Options: (a) It is halved. (b) It is a quarter. (c) It stays the same. Answer: (b). Replies: (a) Not quite. The force is halved and the distance is halved too. (b) Right. Half the force over half the distance is a quarter of the energy. (c) Not quite. Both the force and the distance have changed.

**Figure 3: Force against travel.** Draw: a graph of force against punch travel, a straight line from Fₘₐₓ at zero travel to zero at travel t, with the triangle under it shaded and labelled "energy of one hole". **Text alternative:** A straight line falls from 226.2 kN at the start of the travel to zero at 12 mm. The shaded right-angled triangle under it has an area of 1357 J, the energy of one hole.
<!-- /block -->

<!-- block: D06-C3 kind: concept figure: D06-FIG3 -->
### The motor supplies the energy over the whole cycle
Meta: SSOT 3.2 C3; [Memory] statements: assumption (b), share of the cycle; assumption (d), a motor with power to spare; figure D06-FIG3

**In one line.** The motor only has to give the energy of one hole once in every cycle, so P = E / t_c.

The motor turns all the time. In each cycle it must put back exactly the energy that one hole takes. So its power is the energy divided by the time of the cycle. Motor power here means the average over one cycle.

That is far less than the power during the punch. The punch itself lasts only a small share of the cycle. With a steady ram speed, the share is f = t / (2s), because the ram goes down and up, a distance 2s, and punches over t of it.

During the punch the motor is still working, but only for a short time. A motor just big enough, giving a steady torque, gives f E in that time.

**Equations.**
- P = E / t_c
- f = t / (2s)
- energy from the motor during the punch = f E (motor just big enough, steady torque)

**Example.** With the 12 mm plate, a 100 mm stroke and 30 holes a minute, t_c = 2 s and f = 0.06. The motor power is 678.6 W. During the punch the motor gives only 81.43 J. While it lasts, the punch uses energy at 11.31 kW on average.

**More.** A motor bigger than needed does not make the press much faster. It refills the flywheel early and then runs light until the next hole. The holes a minute still follow the speed of the flywheel.

**Quick check.** A machine takes 600 J once every 2 s. What motor power does it need? Options: (a) 300 W. (b) 1200 W. (c) 600 W. Answer: (a). Replies: (a) Right. 600 J every 2 s is 300 J each second. (b) Not quite. Divide by the time, do not multiply. (c) Not quite. The motor has 2 s to give the energy.

**Figure 1 again: One cycle of the press.** The time line of one cycle with the punch shaded, and the three energy bars. **Text alternative:** The punch fills 0.12 s of the time line of 2 s. The three bars read 1357 J for one hole, 81.43 J from the motor during the punch and 1276 J from the flywheel.
<!-- /block -->

<!-- block: D06-C4 kind: concept figure: D06-FIG4 -->
### The flywheel gives the rest
Meta: SSOT 3.2 C4; [Memory] statements: the flywheel relation of the flywheel topic (2.4.5); figure D06-FIG4

**In one line.** With a motor just big enough, the flywheel gives ΔE = E (1 − f) during the punch, and the motor puts it back between holes.

During the punch the motor gives a small part. The flywheel must give all the rest, and it slows down while it does so. Between holes the motor speeds it up again.

So ΔE is the fluctuation of energy of this machine. Size the flywheel with the formula of the flywheel topic. ΔE is not the whole energy of a hole.

Here is the one idea of this topic. In a press, the motor works all the time at a small steady power and stores its work in the flywheel. The flywheel does the punching.

**Equations.**
- ΔE = E (1 − f) (motor just big enough, steady torque)
- I = ΔE / (ω_mid² Cₛ)

**Example.** For the 12 mm plate, ΔE = 1276 J. At a middle speed of 270 rev/min, a change of 10 % in total needs I = 15.96 kg·m². The speed falls from 283.5 to 256.5 rev/min during the punch.

**Quick check.** A press has a motor just big enough, with a steady torque. A hole takes 1000 J and the punch takes 10 % of the cycle. How much does the flywheel give? Options: (a) 1000 J. (b) 900 J. (c) 100 J. Answer: (b). Replies: (a) Not quite. The motor works during the punch too. (b) Right. The motor gives 100 J and the flywheel the other 900 J. (c) Not quite. That is the motor's part.

**Figure 4: The press on the flywheel shaft.** Draw: two plots on one axis of flywheel angle from 0° to 3240°, with a tick at every full turn. Upper: a steady motor torque of 24 N·m and a tall flat punch pulse of 400 N·m over the first 194.4°. Lower: the stored energy, falling fast during the pulse to −1276 J, then climbing slowly back to zero. Under them, the flywheel speed against time over 2 s. **Text alternative:** The load is a short flat pulse of 400 N·m over the first 194.4° of 3240°; the motor gives a steady 24 N·m. The stored energy drops by 1276 J during the pulse and climbs slowly back to zero. The speed falls from 283.5 to 256.5 rev/min in 0.12 s and recovers over the other 1.88 s.
<!-- /block -->

<!-- block: D06-C5 kind: concept figure: D06-FIG3, D06-FIG4 -->
### Time and angle, and a machine that works in seconds
Meta: SSOT 3.2 C5; [Memory] statements: steady torque or power (assumption c); figures D06-FIG3, D06-FIG4

**In one line.** In this press the share of the time spent punching equals the share of the flywheel angle.

With a motor just big enough, giving a steady torque, and a flat punch pulse, the flywheel loses speed and then gains it between the same two speeds. So the average speed is the same in both parts. A share of the angle is then the same share of the time.

Always measure both angles on the same shaft. The crank and the flywheel turn at different rates. In this press the punch covers 194.4° of the flywheel's 3240°. The flywheel turns nine times for each turn of the crank, so that is 21.6° of the crank's 360°. Both are a share of 0.06. Dividing a crank angle by a flywheel angle is wrong.

A riveter is described in seconds instead. Its motor gives a steady power. Each rivet takes its energy in a stated time tₒₚ. The motor gives P tₒₚ during that time, and the flywheel gives the rest.

**Equations.**
- press: punch time / cycle time = punch angle / cycle angle
- riveter: ΔE = E − P tₒₚ, and ½ I ω₂² = ½ I ω₁² − ΔE
- time to refill the flywheel: ΔE / P (motor that gives a steady power)
- most operations each second: P / E (motor that keeps giving P at a lower speed)

**Example.** In the press the punch lasts 0.12 s of the 2 s cycle, and covers 194.4° of 3240°.

**Quick check.** A punch covers 27° of a crank's turn, and the crank turns once in each cycle. What share of the cycle is that? Options: (a) 0.075. (b) 0.27. (c) 27. Answer: (a). Replies: (a) Right. 27 divided by 360 is 0.075. (b) Not quite. Divide by a full turn, 360°, not by 100. (c) Not quite. A share is less than 1.

**Figures 1 and 4 again.** The time line and the plots, with the shaded punch having the same share of each. **Text alternative:** The shaded punch takes 0.12 s of the time line of 2 s and 194.4° of the angle axis of 3240°: a share of 0.06 on each.
<!-- /block -->

<!-- block: D06-C6 kind: concept figure: D06-FIG5 -->
### When the press fails
Meta: SSOT 3.2 C6; [Memory] statements: stall condition (2.4.10); figure D06-FIG5

**In one line.** A motor too small slows the press a little at every hole; a flywheel too light stops it inside one hole.

A motor is too small when it gives less energy in a cycle than a hole takes. The flywheel is never fully refilled. With a motor that gives a steady torque, as in this press, it is slower before every new hole, until it stops. No flywheel cures this. A bigger flywheel only makes it take longer.

A flywheel is too light when it holds less energy than the punch takes from it. Then it stops part way through a hole, even with a good motor.

A motor that keeps giving its power at a lower speed would instead let the press run on more slowly. Its power then sets the most holes a minute, P / E. The flywheel only stores the energy.

**Equations.**
- motor: P t_c ≥ E
- flywheel, speed before the punch known: ½ I ω₁² > ΔE

**Example.** A 500 W motor gives 1000 J in each 2 s cycle, but a hole takes 1357.2 J: short by 357.2 J every time. If it keeps giving 500 W at a lower speed, the press can keep up with at most 22.10 holes a minute. Now take the motor that is just big enough, with its steady torque, and a flywheel of only 2.394 kg·m². If it is at 270 rev/min when the punch starts, it stops after 145.8° of the punch's 194.4°.

**Quick check.** A motor with a steady torque gives 900 J in a cycle and each operation takes 1000 J. What happens? Options: (a) The machine runs, a little slower, for ever. (b) It slows at every operation until it stops. (c) Nothing, the flywheel makes up the difference. Answer: (b). Replies: (a) Not quite. The shortfall adds up cycle after cycle. (b) Right. The flywheel loses a little more each cycle. (c) Not quite. A flywheel stores energy but makes none.

**Figure 5: Two failures.** Draw: left, the speed at the start of each hole falling step by step to zero; right, the speed curve inside one punch ending on the zero line, marked "stops here". **Text alternative:** On the left, with a 500 W motor of steady torque and a flywheel of 16 kg·m², the speed at the start of each hole steps down from 283.5 rev/min like a staircase: the press punches 17 holes and stops in the next one. On the right, a flywheel of 2.394 kg·m² that starts a punch at 270 rev/min drops to zero speed after 145.8° of the punch's 194.4°.
<!-- /block -->

<!-- block: D06-A001 kind: activity -->
### Who does the work?
Meta: Guided; preset: hole 20 mm, plate 12 mm, τ = 300 MPa, stroke 100 mm, 30 holes a minute, flywheel 9 turns a hole, I = 16 kg·m², motor just enough, paused at time 0; handle: the time cursor; SSOT 3.3

**Start.** The press is paused at the start of a cycle. The flywheel is 16 kg·m². The speed will fall from 283.5 to 256.5 rev/min while the punch goes through.

**Predict (not marked).** During the punch, how much of the work comes from the motor: nearly all, about half, or very little?

**Do.** Move the cursor through one cycle. Watch where the energy of the hole comes from.

**Look for.** The three bars: energy per hole, from the motor during the punch, from the flywheel. Then the time the punch takes.

**What you should see.** One hole takes 1357 J in 0.12 s. The motor gives only 81.43 J of it. The flywheel gives 1276 J, and the motor puts it back over the next 1.88 s.

**Why.** The motor works all the time, so over 0.12 s it can give only a small part. The flywheel gives the rest and slows down.

**More.** The motor's power, 678.6 W, is its average over one cycle. While the punch lasts, it takes energy at 11.31 kW on average. In Explore, try a motor of 500 W with a steady torque: it gives less energy per cycle than one hole takes, and the flywheel slows down at every hole. Starting at 283.5 rev/min with 16 kg·m², the press punches 17 holes and then stops. Try a motor of 1000 W, again with a steady torque: it gives the flywheel its speed back at 2199° of 3240°, then runs light for 0.613 s. The whole cycle takes 1.970 s instead of 2 s, because the flywheel keeps its fastest speed while the motor runs light.
<!-- /block -->

<!-- block: D06-A002 kind: activity -->
### A thicker plate
Meta: Guided; preset as A001; handle: the plate thickness; SSOT 3.3

**Start.** The same press, paused, with a 12 mm plate and a flywheel of 16 kg·m².

**Predict (not marked).** The plate is twice as thick. Twice the energy, or more? Choices: about the same; twice as much; more than twice as much.

**Do.** Set the plate to 8, then 12, 16 and 20 mm. Keep the flywheel at 16 kg·m².

**Look for.** The energy of one hole, the largest force, and the change of speed.

**What you should see.** The energy of one hole is 603.2, 1357, 2413 and 3770 J. Twice the plate, from 8 to 16 mm, takes four times the energy. With the same flywheel the speed swings more: Cₛ is 0.04527, 0.09974, 0.1735 and 0.2653. At 20 mm the speed runs from 305.8 down to 234.2 rev/min.

**Why.** The force grows with the thickness, and the punch travels further too. The energy grows with the thickness squared. A motor just big enough grows with it as well.

**More.** The largest force goes from 150.8 kN at 8 mm to 377.0 kN at 20 mm. The motor grows from 301.6 W to 1885 W.
<!-- /block -->

<!-- block: D06-A003 kind: activity -->
### A lighter flywheel
Meta: Guided; preset as A001; handle: the flywheel inertia; SSOT 3.3

**Start.** The press with a 12 mm plate. The flywheel is 16 kg·m², at a middle speed of 270 rev/min.

**Predict (not marked).** How light can the flywheel be before the press cannot punch at this speed? Choices: about 8 kg·m²; about 2 kg·m²; less than 1 kg·m².

**Do.** Make the flywheel lighter: 16, 8, 4, 2 and then 1 kg·m².

**Look for.** The highest and lowest speeds, and Cₛ.

**What you should see.** Cₛ is 0.09974, 0.1995, 0.3989, 0.7979 and 1.596. With 1 kg·m² the speed goes from 485.4 down to 54.57 rev/min. Below 0.7979 kg·m² the flywheel cannot give the energy at this middle speed at all.

**Why.** The flywheel must give the same 1276 J every time. A lighter wheel can only do it with a much larger change of speed.

**More.** Now suppose the motor is just big enough and the speed just before the punch is fixed at 270 rev/min. A flywheel of 2.394 kg·m² then holds too little energy. With the flat pulse it stops at 145.8° of flywheel angle, 75 % of the way through the punch.
<!-- /block -->

<!-- block: D06-P001 kind: worked -->
### The energy of one hole (worked example)
Meta: objective O1; fixture D06-F1; SSOT 3.4

**Problem.** A press punches a 20 mm hole in a 12 mm plate of shear strength 300 MPa. Find the largest punch force and the energy of one hole.

**Given.**
- d = 20 mm = 0.020 m
- t = 12 mm = 0.012 m
- τ = 300 MPa = 3 × 10⁸ Pa

**Find.**
- Largest punch force — **answer 226.2 kN** · tolerance within 0.05 kN + 0.5 % <!-- field: force; digits: 4; source: d06:L454 -->
- Energy of one hole — **answer 1357 J** · tolerance within 0.5 J + 0.5 % <!-- field: energy; digits: 4; source: d06:L24 -->

**Solution.**
1. The sheared area is π d t = π × 0.020 × 0.012 = 0.0007540 m².
2. The largest force is Fₘₐₓ = τ × area = 3 × 10⁸ × 0.0007540 N, that is 226.2 kN.
3. The force falls to zero over 0.012 m, so the work is a triangle's area.
4. The energy is E = ½ × 226.2 kN × 0.012 m = 1.357 kJ = 1357 J.

**Check.** Adding force times small distance over the travel gives the same 1357 J.
<!-- /block -->

<!-- block: D06-P002 kind: practice -->
### A new hole and plate (practice)
Meta: objective O1; fixture D06-F9; SSOT 3.4

**Problem.** A press punches a 25 mm hole in a 10 mm plate of shear strength 350 MPa. Find the largest punch force and the energy of one hole.

**Given.**
- d = 25 mm
- t = 10 mm
- τ = 350 MPa

**Find.**
- Largest punch force — **answer 274.9 kN** · tolerance within 0.05 kN + 0.5 % <!-- field: force; digits: 4; source: d06:L457 -->
- Energy of one hole — **answer 1374 J** · tolerance within 0.5 J + 0.5 % <!-- field: energy; digits: 4; source: d06:L151 -->

**Hints.** 1. Change millimetres to metres. 2. The area cut is π d t. 3. The energy is half the force times the thickness.

**Feedback.** - Largest punch force, otherwise: "Use Fₘₐₓ = τ π d t, with d and t in metres." <!-- field: force -->
- slip 137.4 kN: "You used the radius. The edge of the hole is π times the diameter." <!-- field: force -->
- slip 171.8 kN: "That is the flat face of the hole. The metal is cut round the edge, π d t." <!-- field: force -->
- Energy of one hole, otherwise: "Use E = ½ Fₘₐₓ t." <!-- field: energy -->
- slip 2749 J: "The half is missing. The force falls to zero as the punch goes through." <!-- field: energy -->

**Full solution.**
1. The sheared area is π × 0.025 × 0.010 = 0.0007854 m².
2. The largest force is 3.5 × 10⁸ × 0.0007854 N, that is 274.89 kN.
3. The energy is ½ × 274.89 kN × 0.010 m = 1.374 kJ = 1374 J.

**After a right answer.** This hole is wider but the plate is thinner than in the worked example, and the energy is about the same.
<!-- /block -->

<!-- block: D06-P003 kind: worked -->
### The motor of a shearing machine (worked example)
Meta: objective O2; fixture D06-F10; SSOT 3.4

**Problem.** A shearing machine makes 24 cuts a minute. Each cut takes 2.5 kJ. Find the motor power.

**Given.**
- 24 cuts a minute
- E = 2.5 kJ = 2500 J

**Find.**
- Motor power — **answer 1000 W** · tolerance within 0.5 W + 0.5 % <!-- field: power; digits: 4; source: d06:L155 -->

**Solution.**
1. One cycle takes t_c = 60 / 24 = 2.5 s.
2. The motor gives the energy of one cut in each cycle: P = 2500 / 2.5 = 1000 W.
3. It works all through the cycle, so it does not need the power of the cut itself.

**Check.** 1000 W for 2.5 s is 2500 J, the energy of one cut.
<!-- /block -->

<!-- block: D06-P004 kind: practice -->
### The motor for the new press (practice)
Meta: objective O2; fixture D06-F11; SSOT 3.4

**Problem.** A press needs 1374.4 J for each hole and punches 20 holes a minute. Find the motor power.

**Given.**
- E = 1374.4 J
- 20 holes a minute

**Find.**
- Motor power — **answer 458.1 W** · tolerance within 0.5 W + 0.5 % <!-- field: power; digits: 4; source: d06:L157 -->

**Hints.** 1. Find the time of one cycle. 2. The motor gives the energy of one hole in each cycle. 3. Divide the energy by the time.

**Feedback.** - Motor power, otherwise: "Use P = E / t_c, with t_c in seconds." <!-- field: power -->
- slip 27490 W: "You multiplied by 20. First find the time of one cycle, 60/20 s." <!-- field: power -->
- slip 68.72 W: "You divided by the number of holes. Divide by the seconds in one cycle." <!-- field: power -->

**Full solution.**
1. One cycle takes 60 / 20 = 3 s.
2. The motor power is 1374.4 / 3 = 458.1 W.

**After a right answer.** Fewer holes a minute need a smaller motor, because there is longer to store each hole's energy.
<!-- /block -->

<!-- block: D06-P005 kind: worked -->
### The flywheel of a press (worked example)
Meta: objective O3; fixture D06-F1; SSOT 3.4

**Problem.** A press punches a 20 mm hole in a 12 mm plate, and each hole takes 1357.2 J. Its stroke is 100 mm and it makes 30 holes a minute. The motor is just big enough and gives a steady torque. The flywheel turns nine times for each hole, at a middle speed of 270 rev/min. Find the flywheel inertia so that the speed changes by no more than 10 % in total, and the speeds before and after the punch.

**Given.**
- E = 1357.2 J, t = 12 mm, s = 100 mm
- 30 holes a minute, 9 flywheel turns a hole
- ω_mid = 270 rev/min = 28.274 rad/s
- Cₛ = 0.10

**Find.**
- Share of the cycle spent punching — **answer 0.06** · tolerance within 0.0005 + 0.5 % <!-- field: share; digits: 4; source: d06:L25 -->
- Energy the flywheel gives — **answer 1276 J** · tolerance within 0.5 J + 0.5 % <!-- field: flywheel; digits: 4; source: d06:L30 -->
- Flywheel inertia — **answer 15.96 kg·m²** · tolerance within 0.005 kg·m² + 0.5 % <!-- field: inertia; digits: 4; source: d06:L36 -->
- Speed before the punch — **answer 283.5 rev/min** · tolerance within 0.05 rev/min + 0.5 % <!-- field: before; digits: 4; source: d06:L37 -->
- Speed after the punch — **answer 256.5 rev/min** · tolerance within 0.05 rev/min + 0.5 % <!-- field: after; digits: 4; source: d06:L37 -->

**Solution.**
1. The share is f = t / (2s) = 12 / 200 = 0.06.
2. The motor power is 1357.2 / 2 = 678.6 W.
3. During the punch the motor gives f E = 81.43 J.
4. The flywheel gives ΔE = 1357.2 − 81.43 = 1276 J.
5. The square of the middle speed is 799.44 rad²/s².
6. The inertia is I = 1276 / (799.44 × 0.10) = 15.96 kg·m².
7. The two speeds lie half the change above and below the middle speed: ω₁ = ω_mid (1 + Cₛ / 2) and ω₂ = ω_mid (1 − Cₛ / 2).
8. So ω₁ = 28.274 × 1.05 = 29.69 rad/s and ω₂ = 28.274 × 0.95 = 26.86 rad/s, that is 283.5 and 256.5 rev/min.

**Check.** The two speeds average to 270 rev/min, and they differ by 27 rev/min, which is 10 % of 270.
<!-- /block -->

<!-- block: D06-P006 kind: practice -->
### Flywheel for the new press (practice)
Meta: objective O3; fixture D06-F12; SSOT 3.4

**Problem.** A press punches a 25 mm hole in a 10 mm plate, and each hole takes 1374.4 J. Its stroke is 80 mm and it punches 20 holes a minute. The motor is just big enough and gives a steady torque. The flywheel turns fifteen times for each hole, at a middle speed of 300 rev/min. The speed may change by 8 % in total. Find the share of the cycle, the two energies, the inertia and the speeds.

**Given.**
- E = 1374.4 J, t = 10 mm, s = 80 mm
- 20 holes a minute, 15 flywheel turns a hole
- ω_mid = 300 rev/min
- 8 % in total

**Find.**
- Share of the cycle — **answer 0.0625** · tolerance within 0.0005 + 0.5 % <!-- field: share; digits: 4; source: d06:L162 -->
- Energy from the motor during the punch — **answer 85.90 J** · tolerance within 0.5 J + 0.5 % <!-- field: motor; digits: 4; source: d06:L163 -->
- Energy the flywheel gives — **answer 1289 J** · tolerance within 0.5 J + 0.5 % <!-- field: flywheel; digits: 4; source: d06:L163 -->
- Flywheel inertia — **answer 16.32 kg·m²** · tolerance within 0.005 kg·m² + 0.5 % <!-- field: inertia; digits: 4; source: d06:L164 -->
- Speed before the punch — **answer 312 rev/min** · tolerance within 0.05 rev/min + 0.5 % <!-- field: before; digits: 4; source: d06:L165 -->
- Speed after the punch — **answer 288 rev/min** · tolerance within 0.05 rev/min + 0.5 % <!-- field: after; digits: 4; source: d06:L165 -->

**Hints.** 1. The share is t / (2s). 2. The flywheel gives E (1 − f). 3. Use the flywheel formula with the speed in rad/s and Cₛ = 0.08.

**Feedback.** - Share of the cycle, otherwise: "Use f = t / (2s)." <!-- field: share -->
- slip 0.125: "The ram goes down and back up, so the travel is 2s." <!-- field: share -->
- Energy from the motor during the punch, otherwise: "A motor just big enough, with a steady torque, gives f E during the punch." <!-- field: motor -->
- slip 171.8 J: "The share was t / s. It is t / (2s)." <!-- field: motor -->
- Energy the flywheel gives, otherwise: "Take the motor's part from the energy of the hole." <!-- field: flywheel -->
- slip 1203 J: "The share was t / s. It is t / (2s)." <!-- field: flywheel -->
- Flywheel inertia, otherwise: "Use I = ΔE / (ω² Cₛ), with ω in rad/s and Cₛ = 0.08." <!-- field: inertia -->
- slip 17.41 kg·m²: "You gave the flywheel the whole energy of the hole. The motor gives part of it." <!-- field: inertia -->
- slip 32.64 kg·m²: "That uses 4 % as the whole change. The change is 8 % in total." <!-- field: inertia -->
- slip 0.1790 kg·m²: "The speed went in as rev/min. Turn it into rad/s." <!-- field: inertia -->
- Speed before the punch, otherwise: "The speed before the punch is the middle speed plus half the change." <!-- field: before -->
- slip 324 rev/min: "8 % in total is 4 % each side, not 8 %." <!-- field: before -->
- Speed after the punch, otherwise: "The speed after the punch is the middle speed less half the change." <!-- field: after -->
- slip 276 rev/min: "8 % in total is 4 % each side, not 8 %." <!-- field: after -->

**Full solution.**
1. The share is f = 10 / 160 = 0.0625.
2. The motor gives 0.0625 × 1374.4 = 85.90 J during the punch.
3. The flywheel gives 1374.4 − 85.90 = 1288.5 J, or 1289 J to four figures.
4. The middle speed is 31.416 rad/s, and its square is 986.96 rad²/s².
5. The inertia is 1288.5 / (986.96 × 0.08) = 16.32 kg·m².
6. The change is 8 % of 300, so the speeds are 312 and 288 rev/min.

**After a right answer.** The number of flywheel turns sets the angles, not the inertia. The inertia comes from the energy and the speed.
<!-- /block -->

<!-- block: D06-P007 kind: worked -->
### A flywheel for an allowed drop (worked example)
Meta: objective O3; fixture D06-F13; SSOT 3.4

**Problem.** A shearing machine has a 1000 W motor, just big enough for it. Each cut takes 2.5 kJ and lasts 0.6 s. Its flywheel runs at 240 rev/min before a cut and must not fall below 216 rev/min. Find the inertia.

**Given.**
- E = 2500 J, P = 1000 W
- time of the cut 0.6 s
- ω₁ = 240 rev/min, ω₂ = 216 rev/min

**Find.**
- Energy the flywheel gives — **answer 1900 J** · tolerance within 0.5 J + 0.5 % <!-- field: flywheel; digits: 4; source: d06:L169 -->
- Flywheel inertia — **answer 31.66 kg·m²** · tolerance within 0.005 kg·m² + 0.5 % <!-- field: inertia; digits: 4; source: d06:L170 -->

**Solution.**
1. During the cut the motor gives 1000 × 0.6 = 600 J.
2. The flywheel gives 2500 − 600 = 1900 J.
3. The speeds are 25.133 and 22.619 rad/s.
4. Their squares are 631.65 and 511.64 rad²/s².
5. From ½ I (ω₁² − ω₂²) = ΔE, I = 2 × 1900 / 120.01 = 31.66 kg·m².

**Check.** The middle speed is 228 rev/min and the change is 24 rev/min, so Cₛ = 24 / 228, which is 10.53 %. The flywheel formula with that Cₛ gives the same inertia.
<!-- /block -->

<!-- block: D06-P008 kind: practice -->
### An allowed drop, new numbers (practice)
Meta: objective O3; fixture D06-F14; SSOT 3.4

**Problem.** A machine makes 30 cuts a minute. Each cut takes 3 kJ and lasts 0.4 s. Its flywheel runs at 300 rev/min before a cut and must not fall below 285 rev/min. Find the motor power, the energy from the flywheel and the inertia.

**Given.**
- 30 cuts a minute
- E = 3000 J, time of the cut 0.4 s
- ω₁ = 300 rev/min, ω₂ = 285 rev/min

**Find.**
- Motor power — **answer 1500 W** · tolerance within 0.5 W + 0.5 % <!-- field: power; digits: 4; source: d06:L176 -->
- Energy the flywheel gives — **answer 2400 J** · tolerance within 0.5 J + 0.5 % <!-- field: flywheel; digits: 4; source: d06:L177 -->
- Flywheel inertia — **answer 49.88 kg·m²** · tolerance within 0.005 kg·m² + 0.5 % <!-- field: inertia; digits: 4; source: d06:L178 -->

**Hints.** 1. The motor's energy during the cut is P × 0.4 s. 2. Change both speeds to rad/s. 3. Use I = 2 ΔE / (ω₁² − ω₂²).

**Feedback.** - Motor power, otherwise: "Use P = E / t_c. One cycle takes 60 / 30 s." <!-- field: power -->
- slip 90000 W: "You multiplied by 30. Divide by the time of one cycle." <!-- field: power -->
- Energy the flywheel gives, otherwise: "Take the motor's energy during the cut from E." <!-- field: flywheel -->
- slip 3000 J: "The motor keeps working during the cut." <!-- field: flywheel -->
- Flywheel inertia, otherwise: "Use I = 2 ΔE / (ω₁² − ω₂²), with speeds in rad/s." <!-- field: inertia -->
- slip 62.35 kg·m²: "You used the whole 3000 J. The motor gives 600 J of it." <!-- field: inertia -->
- slip 0.5470 kg·m²: "The speeds went in as rev/min. Turn them into rad/s." <!-- field: inertia -->

**Full solution.**
1. One cycle takes 2 s, so the motor power is 3000 / 2 = 1500 W.
2. During the cut the motor gives 1500 × 0.4 = 600 J.
3. The flywheel gives 3000 − 600 = 2400 J.
4. The speeds are 31.416 and 29.845 rad/s.
5. Their squares are 986.96 and 890.73 rad²/s².
6. The inertia is 2 × 2400 / 96.23 = 49.88 kg·m².

**After a right answer.** A smaller allowed drop, with the same energy, would need a heavier flywheel.
<!-- /block -->

<!-- block: D06-P009 kind: worked -->
### A riveting machine (worked example)
Meta: objective O4; fixture D06-F5; SSOT 3.4

**Problem.** A riveting machine has a 2.2 kW motor. Each rivet takes 8 kJ in 0.8 s. Its flywheel of 30 kg·m² runs at 320 rev/min before a rivet. Find the speed after the rivet, the time to refill the flywheel and the most rivets an hour.

**Given.**
- P = 2200 W, E = 8000 J, tₒₚ = 0.8 s
- I = 30 kg·m², ω₁ = 320 rev/min

**Find.**
- Speed after the rivet — **answer 253.9 rev/min** · tolerance within 0.05 rev/min + 0.5 % <!-- field: after; digits: 4; source: d06:L103 -->
- Time to refill the flywheel — **answer 2.836 s** · tolerance within 0.005 s + 0.5 % <!-- field: recharge; digits: 4; source: d06:L104 -->
- Most rivets an hour — **answer 990** · tolerance within 0.5 + 0.5 % <!-- field: rate; digits: 4; source: d06:L106 -->

**Solution.**
1. During the rivet the motor gives 2200 × 0.8 = 1760 J.
2. The flywheel gives 8000 − 1760 = 6240 J.
3. The speed before is 33.510 rad/s, and its square is 1122.9 rad²/s².
4. The square after is 1122.9 − 2 × 6240 / 30 = 706.9 rad²/s².
5. The speed after is 26.588 rad/s, that is 253.9 rev/min.
6. The motor puts back 6240 J in 6240 / 2200 = 2.836 s.
7. The shortest cycle is 0.8 + 2.836 = 3.636 s, so at most 990 rivets an hour.

**Check.** The shortest cycle is also 8000 / 2200 s: the motor gives one rivet's energy in that time.
<!-- /block -->

<!-- block: D06-P010 kind: practice -->
### A smaller riveter (practice)
Meta: objective O4; fixture D06-F15; SSOT 3.4

**Problem.** A riveting machine has a 1.5 kW motor. Each rivet takes 5 kJ in 0.5 s. Its flywheel of 20 kg·m² runs at 300 rev/min before a rivet. Find the energy from the flywheel, the speed after, the time to refill and the most rivets an hour.

**Given.**
- P = 1500 W, E = 5000 J, tₒₚ = 0.5 s
- I = 20 kg·m², ω₁ = 300 rev/min

**Find.**
- Energy the flywheel gives — **answer 4250 J** · tolerance within 0.5 J + 0.5 % <!-- field: flywheel; digits: 4; source: d06:L182 -->
- Speed after the rivet — **answer 226.4 rev/min** · tolerance within 0.05 rev/min + 0.5 % <!-- field: after; digits: 4; source: d06:L183 -->
- Time to refill the flywheel — **answer 2.833 s** · tolerance within 0.005 s + 0.5 % <!-- field: recharge; digits: 4; source: d06:L184 -->
- Most rivets an hour — **answer 1080** · tolerance within 0.5 + 0.5 % <!-- field: rate; digits: 4; source: d06:L185 -->

**Hints.** 1. The motor gives P × tₒₚ during the rivet. 2. The flywheel's energy gives the new speed. 3. The time to refill is the flywheel's energy divided by P.

**Feedback.** - Energy the flywheel gives, otherwise: "Take the motor's energy during the rivet from E." <!-- field: flywheel -->
- slip 5000 J: "The motor keeps working during the rivet." <!-- field: flywheel -->
- Speed after the rivet, otherwise: "Use ω₂ = √(ω₁² − 2 ΔE / I), in rad/s." <!-- field: after -->
- slip 210.7 rev/min: "The whole 5 kJ was taken from the flywheel. The motor gives part of it." <!-- field: after -->
- Time to refill the flywheel, otherwise: "The motor puts back ΔE at P." <!-- field: recharge -->
- slip 3.333 s: "You refilled the whole 5 kJ. Refill only what the flywheel gave." <!-- field: recharge -->
- Most rivets an hour, otherwise: "One rivet needs a cycle of at least E / P seconds." <!-- field: rate -->
- slip 1271: "You counted only the refill time. The rivet itself takes time too." <!-- field: rate -->

**Full solution.**
1. During the rivet the motor gives 1500 × 0.5 = 750 J, so the flywheel gives 4250 J.
2. The speed before is 31.416 rad/s, and its square is 986.96 rad²/s².
3. The square after is 986.96 − 2 × 4250 / 20 = 561.96 rad²/s².
4. The speed after is 23.706 rad/s, that is 226.4 rev/min.
5. The time to refill is 4250 / 1500 = 2.833 s.
6. The cycle is at least 3.333 s, so at most 3600 / 3.333 = 1080 rivets an hour.

**After a right answer.** The motor's power, not the flywheel, sets the number of rivets an hour.
<!-- /block -->

<!-- block: D06-P011 kind: worked -->
### Too light, and too weak (worked example)
Meta: objective O4; fixtures D06-F3, D06-F4; SSOT 3.4

**Problem.** A press needs 1357.2 J for each hole and makes 30 holes a minute. Its flywheel turns nine times for each hole. (a) The motor is just big enough, with a steady torque of 24 N·m, and the punch load is a flat pulse of 400 N·m over 194.4° of flywheel angle. The flywheel is only 2.3937 kg·m² and is at 270 rev/min when the punch starts. Will it finish the hole? (b) The same press gets a 500 W motor instead, with a steady torque. Can it keep up with 30 holes a minute?

**Given.**
- E = 1357.2 J, energy the flywheel must give 1275.7 J
- punch torque 400 N·m and motor torque 24 N·m on the flywheel shaft
- punch angle 194.4°
- I = 2.3937 kg·m², ω = 28.274 rad/s

**Find.**
- (a) Does it finish the hole? — choice: (a) yes (b) no ; **correct (b)** <!-- field: finishes -->
- Energy the flywheel holds — **answer 956.8 J** · tolerance within 0.5 J + 0.5 % <!-- field: held; digits: 4; source: d06:L77 -->
- Flywheel angle where it stops — **answer 145.8°** · tolerance within 0.05° + 0.5 % <!-- field: stall; digits: 4; source: d06:L79 -->
- Smallest inertia that gets through — **answer 3.192 kg·m²** · tolerance within 0.005 kg·m² + 0.5 % <!-- field: smallest; digits: 4; source: d06:L82 -->
- (b) Can the 500 W motor keep up? — choice: (a) yes (b) no ; **correct (b)** <!-- field: keeps -->
- Energy short in each cycle — **answer 357.2 J** · tolerance within 0.5 J + 0.5 % <!-- field: short; digits: 4; source: d06:L89 -->

**Solution.**
1. The flywheel holds ½ × 2.3937 × 799.44 = 956.8 J.
2. It gets through only if ½ I ω₁² > ΔE. Here ΔE is 1275.7 J, so it cannot finish.
3. During the punch the net braking torque on the shaft is 400 − 24 = 376 N·m.
4. The energy runs out after 956.8 / 376 rad, that is 145.8° of flywheel angle.
5. From ½ I ω₁² > ΔE, the inertia must be more than 2 × 1275.7 / 799.44 = 3.192 kg·m².
6. With 500 W the motor gives 500 × 2 = 1000 J a cycle.
7. A hole takes 1357.2 J, so every cycle is short by 357.2 J.
8. With a steady torque the press slows at every hole until it stops. A motor that kept giving 500 W at a lower speed could keep up with at most 22.10 holes a minute.

**Check.** The press stops at 75 % of the punch's 194.4°.
<!-- /block -->

<!-- block: D06-P012 kind: practice -->
### Will this press get through? (practice)
Meta: objective O4; fixture D06-F16; SSOT 3.4

**Problem.** A press has a flywheel of 1.63196 kg·m², which is at 300 rev/min when a punch starts. The punch load is a flat pulse of 233.33 N·m over 337.5° of flywheel angle. The motor, just big enough for the press, gives a steady torque of 14.58 N·m. The punch takes 1288.5 J from the flywheel. Find the energy the flywheel holds, the angle where it stops and the smallest inertia that gets through.

**Given.**
- I = 1.63196 kg·m², ω = 300 rev/min
- energy the flywheel must give 1288.5 J
- punch torque 233.33 N·m, motor torque 14.58 N·m
- punch angle 337.5°

**Find.**
- Energy the flywheel holds — **answer 805.3 J** · tolerance within 0.5 J + 0.5 % <!-- field: held; digits: 4; source: d06:L190 -->
- Flywheel angle where it stops — **answer 210.9°** · tolerance within 0.05° + 0.5 % <!-- field: stall; digits: 4; source: d06:L192 -->
- Smallest inertia that gets through — **answer 2.611 kg·m²** · tolerance within 0.005 kg·m² + 0.5 % <!-- field: smallest; digits: 4; source: d06:L193 -->

**Hints.** 1. The energy held is ½ I ω², with ω in rad/s. 2. The net torque taking energy out is the punch torque less the motor torque. 3. Angle in radians = energy divided by net torque.

**Feedback.** - Energy the flywheel holds, otherwise: "Use ½ I ω², with ω in rad/s." <!-- field: held -->
- slip 1611 J: "The half is missing." <!-- field: held -->
- Flywheel angle where it stops, otherwise: "Divide the energy held by the net torque, then turn radians into degrees." <!-- field: stall -->
- slip 197.8°: "You divided by the punch torque alone. The motor helps: take its torque from the punch torque." <!-- field: stall -->
- Smallest inertia that gets through, otherwise: "It gets through only if ½ I ω₁² > ΔE." <!-- field: smallest -->
- slip 2.785 kg·m²: "You used the whole energy of the hole. The motor gives part of it." <!-- field: smallest -->

**Full solution.**
1. The speed is 31.416 rad/s, so the flywheel holds ½ × 1.63196 × 986.96 = 805.3 J.
2. The net braking torque is 233.33 − 14.58 = 218.75 N·m.
3. It stops after 805.34 / 218.75 = 3.682 rad, that is 210.9°.
4. From ½ I ω₁² > ΔE, the inertia must be more than 2 × 1288.5 / 986.96 = 2.611 kg·m².

**After a right answer.** It stops after 62.50 % of the punch, so the hole is left unfinished.
<!-- /block -->

<!-- block: D06-P101 kind: item lo: O1 -->
### The energy of one hole
Meta: objective O1; fixture D06-F17; SSOT 3.5

**Problem.** A 16 mm hole is punched in an 8 mm plate of shear strength 400 MPa. Find the energy of one hole.

**Given.**
- d = 16 mm, t = 8 mm
- τ = 400 MPa

**Find.**
- Energy of one hole — **answer 643.4 J** · tolerance within 0.5 J + 0.5 % <!-- field: energy; digits: 4; source: d06:L196 -->

**Hints.** 1. First find the largest force. 2. The area cut is π d t. 3. The force falls to zero as the punch goes through.

**Feedback.** - Energy of one hole, otherwise: "Use E = ½ τ π d t², with lengths in metres." <!-- field: energy -->
- slip 1287 J: "The force falls to zero as the punch goes through. Use half the largest force." <!-- field: energy -->
- slip 321.7 J: "You used the radius. The edge of the hole is π times the diameter." <!-- field: energy -->

**Full solution.**
1. The sheared area is π × 0.016 × 0.008 = 0.0004021 m².
2. The largest force is 4 × 10⁸ × 0.00040212 N, that is 160.85 kN.
3. The energy is ½ × 160.85 kN × 0.008 m = 0.6434 kJ = 643.4 J.

**After a right answer.** A thin plate and a small hole need little energy.
<!-- /block -->

<!-- block: D06-P102 kind: item lo: O2 -->
### Motor power
Meta: objective O2; fixture D06-F18; SSOT 3.5

**Problem.** Each hole takes 1.2 kJ. The press makes 45 holes a minute. Find the motor power.

**Given.**
- E = 1200 J
- 45 holes a minute

**Find.**
- Motor power — **answer 900 W** · tolerance within 0.5 W + 0.5 % <!-- field: power; digits: 4; source: d06:L198 -->

**Hints.** 1. How many seconds are there for each hole? 2. The motor gives one hole's energy in each cycle. 3. Divide energy by time.

**Feedback.** - Motor power, otherwise: "Use P = E / t_c." <!-- field: power -->
- slip 54000 W: "45 holes a minute is one hole every 60/45 s." <!-- field: power -->
- slip 26.67 W: "You divided by 45. Divide by the seconds in one cycle." <!-- field: power -->

**Full solution.**
1. One cycle takes 60 / 45 s, a little over 1.333 s.
2. The motor power is 1200 × 45 / 60 = 900 W.

**After a right answer.** At 45 holes a minute the motor has less time for each hole, so it must be bigger.
<!-- /block -->

<!-- block: D06-P103 kind: item lo: O2 -->
### Who supplies the energy?
Meta: objective O2; fixture D06-F19; SSOT 3.5

**Problem.** A hole takes 1800 J. The punching takes 8 % of the cycle. The motor is just big enough and gives a steady torque. How much energy comes from the motor during the punch, and how much from the flywheel?

**Given.**
- E = 1800 J
- f = 0.08

**Find.**
- From the motor during the punch — **answer 144 J** · tolerance within 0.5 J + 0.5 % <!-- field: motor; digits: 4; source: d06:L474 -->
- From the flywheel — **answer 1656 J** · tolerance within 0.5 J + 0.5 % <!-- field: flywheel; digits: 4; source: d06:L200 -->

**Hints.** 1. The motor works all the time. 2. During the punch it gives its share of the energy. 3. The flywheel gives the rest.

**Feedback.** - From the motor during the punch, otherwise: "A motor just big enough, with a steady torque, gives f E during the punch." <!-- field: motor -->
- slip 0 J: "The motor keeps working during the punch." <!-- field: motor -->
- From the flywheel, otherwise: "Take the motor's part from 1800 J." <!-- field: flywheel -->
- slip 1800 J: "The motor keeps working during the punch." <!-- field: flywheel -->

**Full solution.**
1. The motor, just big enough and with a steady torque, gives 0.08 × 1800 = 144 J.
2. The flywheel gives 1800 − 144 = 1656 J.

**After a right answer.** Most of the work of each hole comes from the flywheel.
<!-- /block -->

<!-- block: D06-P104 kind: item lo: O3 -->
### Size the flywheel
Meta: objective O3; fixture D06-F20; SSOT 3.5

**Problem.** A hole takes 2350 J, and the motor gives 190 J of it during the punch. Size the flywheel for a change of 6 % in total about a middle speed of 220 rev/min.

**Given.**
- E = 2350 J, from the motor during the punch 190 J
- ω_mid = 220 rev/min
- 6 % in total

**Find.**
- Flywheel inertia — **answer 67.83 kg·m²** · tolerance within 0.005 kg·m² + 0.5 % <!-- field: inertia; digits: 4; source: d06:L567 -->

**Hints.** 1. Turn the speed into rad/s. 2. "6 % in total" means Cₛ = 0.06. 3. Use the flywheel formula with the flywheel's share of the energy.

**Feedback.** - Flywheel inertia, otherwise: "Use I = ΔE / (ω² Cₛ)." <!-- field: inertia -->
- slip 73.79 kg·m²: "The motor gives some of the energy during the punch. Use the flywheel's share." <!-- field: inertia -->
- slip 135.7 kg·m²: "That uses 3 % as the whole change. The change is 6 % in total." <!-- field: inertia -->

**Full solution.**
1. The flywheel gives 2350 − 190 = 2160 J.
2. The speed is 23.038 rad/s, and its square is 530.77 rad²/s².
3. The product of that square and 0.06 is 31.846 rad²/s².
4. The inertia is 2160 / 31.846 = 67.83 kg·m².

**After a right answer.** A smaller allowed change needs a much heavier flywheel.
<!-- /block -->

<!-- block: D06-P105 kind: item lo: O1 -->
### A thicker plate
Meta: objective O1; fixture D06-F21; SSOT 3.5

**Problem.** The plate goes from 10 mm to 15 mm. The hole stays the same. By what factor does the energy of a hole change?

**Given.**
- old t = 10 mm, new t = 15 mm
- same hole, same plate metal

**Find.**
- Energy of the new hole divided by the old — **answer 2.25** · tolerance within 0.0005 + 0.5 % <!-- field: factor; digits: 4; source: d06:L203 -->

**Hints.** 1. What happens to the force? 2. What happens to the distance? 3. Multiply the two changes.

**Feedback.** - Energy of the new hole divided by the old, otherwise: "The energy grows with the thickness squared." <!-- field: factor -->
- slip 1.5: "Both the force and the distance grow with the thickness." <!-- field: factor -->
- slip 3.375: "The energy grows with the square of the thickness, not the cube." <!-- field: factor -->

**Full solution.**
1. The thickness grows by 15 / 10 = 1.5.
2. The force and the distance both grow by 1.5, so the energy grows by 1.5 × 1.5 = 2.25.

**After a right answer.** A small step in thickness is a big step in energy.
<!-- /block -->

<!-- block: D06-P106 kind: item lo: O4 -->
### Speed after the operation
Meta: objective O4; fixture D06-F22; SSOT 3.5

**Problem.** A machine has a 1.8 kW motor. Each operation takes 6 kJ in 0.6 s. The flywheel of 25 kg·m² runs at 280 rev/min before it. Find the speed after the operation and the time to refill the flywheel.

**Given.**
- P = 1800 W, E = 6000 J, tₒₚ = 0.6 s
- I = 25 kg·m², ω₁ = 280 rev/min

**Find.**
- Speed after the operation — **answer 206.2 rev/min** · tolerance within 0.05 rev/min + 0.5 % <!-- field: after; digits: 4; source: d06:L205 -->
- Time to refill the flywheel — **answer 2.733 s** · tolerance within 0.005 s + 0.5 % <!-- field: recharge; digits: 4; source: d06:L512 -->

**Hints.** 1. How much does the motor give during the operation? 2. The flywheel gives the rest. 3. Use the energy of the flywheel to find the new speed. 4. The motor puts that energy back at its power P.

**Feedback.** - Speed after the operation, otherwise: "Use ω₂ = √(ω₁² − 2 ΔE / I), in rad/s." <!-- field: after -->
- slip 186.1 rev/min: "The motor keeps working during the operation: the flywheel gives 6000 − 1800 × 0.6 J." <!-- field: after -->
- Time to refill the flywheel, otherwise: "The motor puts back what the flywheel gave, at P." <!-- field: recharge -->
- slip 3.333 s: "You refilled the whole 6 kJ. Refill only what the flywheel gave." <!-- field: recharge -->

**Full solution.**
1. The motor gives 1800 × 0.6 = 1080 J, so the flywheel gives 4920 J.
2. The speed before is 29.322 rad/s, and its square is 859.75 rad²/s².
3. The square after is 859.75 − 2 × 4920 / 25 = 466.15 rad²/s².
4. The speed after is 21.591 rad/s, that is 206.2 rev/min.
5. The motor puts back 4920 J in 4920 / 1800 = 2.733 s.

**After a right answer.** The flywheel has lost about a quarter of its speed, and the motor must now restore it.
<!-- /block -->

<!-- block: D06-P107 kind: item lo: O4 -->
### Will it get through?
Meta: objective O4; fixture D06-F23; SSOT 3.5

**Problem.** Part 1. A press has a flywheel of 3.5 kg·m², which is at 230 rev/min when a punch starts. The punch load is a flat pulse of 500 N·m over 172.8° of flywheel angle, the motor gives a steady torque of 20 N·m, and the punch takes 1447.6 J from the flywheel. Will it finish the hole? Give the energy the flywheel holds, the angle where it stops and the smallest inertia that gets through.

Part 2. Another press has a motor of 400 W and punches one hole every 3 s. Each hole takes 1400 J. How much energy is it short in each cycle?

**Given.**
- Part 1: I = 3.5 kg·m², ω = 24.086 rad/s
- energy the flywheel must give 1447.6 J
- punch torque 500 N·m, motor torque 20 N·m, punch angle 172.8°
- Part 2: motor 400 W, one hole every 3 s, E = 1400 J

**Find.**
- Will it finish the hole? — choice: (a) yes, because it is spinning (b) no, because it holds less than the punch takes from it ; **correct (b)** <!-- field: finishes -->
- Energy the flywheel holds — **answer 1015 J** · tolerance within 0.5 J + 0.5 % <!-- field: held; digits: 4; source: d06:L579 -->
- Flywheel angle where it stops — **answer 121.2°** · tolerance within 0.05° + 0.5 % <!-- field: stall; digits: 4; source: d06:L580 -->
- Smallest inertia that gets through — **answer 4.991 kg·m²** · tolerance within 0.005 kg·m² + 0.5 % <!-- field: smallest; digits: 4; source: d06:L582 -->
- Part 2: energy short in each cycle — **answer 200 J** · tolerance within 0.5 J + 0.5 % <!-- field: short; digits: 4; source: d06:L516 -->

**Hints.** 1. Find ½ I ω². 2. Compare it with the energy the punch takes from the flywheel. 3. The net torque is the punch torque less the motor torque. 4. For part 2, find what the motor gives in one cycle.

**Feedback.** - Will it finish the hole? (a) "Compare the energy it holds with the energy the punch takes from it." <!-- field: finishes -->
- Energy the flywheel holds, otherwise: "Use ½ I ω²." <!-- field: held -->
- Flywheel angle where it stops, otherwise: "Divide the energy held by the net braking torque, punch less motor, then turn radians into degrees." <!-- field: stall -->
- slip 116.3°: "You divided by the punch torque alone. The motor helps during the punch." <!-- field: stall -->
- Smallest inertia that gets through, otherwise: "It gets through only if ½ I ω₁² > ΔE." <!-- field: smallest -->
- slip 5.199 kg·m²: "You used the whole energy of the hole. The motor gives part of it." <!-- field: smallest -->
- Part 2: energy short in each cycle, otherwise: "The motor gives P t_c in one cycle. The shortfall is E less that." <!-- field: short -->
- slip 1000 J: "You left out the time. In 3 s a 400 W motor gives 1200 J." <!-- field: short -->

**Full solution.**
1. The flywheel holds ½ × 3.5 × 580.11 = 1015 J.
2. The punch takes 1447.6 J from it, which is more, so it stops.
3. The net braking torque is 500 − 20 = 480 N·m. It stops after 1015.2 / 480 = 2.115 rad, that is 121.2° of the 172.8°.
4. From ½ I ω₁² > ΔE, the inertia must be more than 2 × 1447.6 / 580.11 = 4.991 kg·m².
5. In part 2 the motor gives 400 × 3 = 1200 J a cycle, so it is short by 1400 − 1200 = 200 J.

**After a right answer.** The first press stops about 70 % of the way through the punch, so it needs a much heavier flywheel. The second needs a bigger motor, because no flywheel makes up its shortfall.
<!-- /block -->

<!-- block: D06-P108 kind: item lo: O3 -->
### Spot the error
Meta: objective O3; fixture D06-F24; SSOT 3.5

**Problem.** A press punches every 2.5 s with a motor just big enough, giving a steady torque. The punching takes 0.25 s. A hole takes 2 kJ. The flywheel turns 9 times a cycle. A solution says: "The punch covers 36° of the crank, and the cycle is 3240° of the flywheel, so the motor gives 2000 × 36/3240 = 22.2 J during the punch." Find the error and the right value.

**Given.**
- t_c = 2.5 s, punching 0.25 s
- E = 2000 J
- 9 flywheel turns a cycle

**Find.**
- What is wrong? — choice: (a) the crank angle and the flywheel angle are on different shafts (b) the motor gives nothing during the punch (c) the energy of the hole should be halved ; **correct (a)** <!-- field: error -->
- Energy from the motor during the punch — **answer 200 J** · tolerance within 0.5 J + 0.5 % <!-- field: motor; digits: 4; source: d06:L211 -->

**Hints.** 1. How long is the punch compared with the cycle? 2. The crank turns once per cycle. 3. Put both angles on the same shaft, or use the times.

**Feedback.** - What is wrong? (b) "The motor keeps working all the time." (c) "The energy of the hole is given as 2 kJ. Do not change it." <!-- field: error -->
- Energy from the motor during the punch, otherwise: "A motor just big enough, with a steady torque, gives its share of the energy: f E with f = 0.25 / 2.5." <!-- field: motor -->
- slip 22.22 J: "Measure both angles on the same shaft, or use the times." <!-- field: motor -->
- slip 1800 J: "That is the flywheel's part. The question asks for the motor's." <!-- field: motor -->

**Full solution.**
1. The share of the cycle is 0.25 / 2.5 = 0.1.
2. On the crank it is 36 / 360 = 0.1, and on the flywheel 324 / 3240 = 0.1.
3. The motor gives 0.1 × 2000 = 200 J during the punch.

**After a right answer.** The times and the angles on one shaft always give the same share here.
<!-- /block -->

<!-- block: D06-recap kind: recap -->
## Recap
Meta: SSOT 3.7; [Memory] statements: the take-away, the common mistakes, the governor contrast

**Ideas.**
- The motor of a press supplies the energy of one hole over the whole cycle.
- The flywheel stores it and gives it out during the hole.
- Size the motor from the energy per cycle, and the flywheel from its share of the energy.
- A motor too small, giving a steady torque, slows the press at every hole; a flywheel too light stops it inside a hole.
- A flywheel smooths the speed inside one cycle. A governor keeps the middle speed nearly the same when the load changes for good, by changing the energy supplied.

**Formulas.**

| Quantity | Formula | Condition |
|---|---|---|
| Largest punch force | Fₘₐₓ = τ π d t | Shear all round the hole |
| Energy of one hole | E = ½ Fₘₐₓ t | Force falls in a straight line to zero |
| Share of the cycle | f = t / (2s) | Steady ram speed |
| Motor power | P = E / t_c | Motor just big enough; P is the average over one cycle |
| Flywheel's share | ΔE = E − f E (press) or E − P tₒₚ (riveter) | f E: motor just big enough, steady torque. P tₒₚ: motor of steady power |
| Flywheel size | I = ΔE / (ω_mid² Cₛ) = 2 ΔE / (ω₁² − ω₂²) | ω in rad/s |
| Time to refill; most operations each second | ΔE / P; P / E | Motor that keeps giving P |
| Gets through the operation | ½ I ω₁² > ΔE | Speed known just before a flat pulse |

**Mistakes.**
- "The motor must be strong enough to punch the hole." → The flywheel gives almost all of it.
- "Twice the plate, twice the energy." → Four times the energy.
- "A bigger flywheel lets the press punch more holes a minute." → The motor's power limits the rate; a flywheel only stores energy.
- "The flywheel is sized for the whole energy of a hole." → Only for its own share.
- "A crank angle over a flywheel angle gives the share." → Use angles on one shaft, or the times.

**Limits.** The force falls in a straight line and the ram speed is steady. On the flywheel shaft the load is drawn as a flat pulse. With the falling force instead, the flywheel's share is only about 0.1 % more, but the too-light flywheel of the worked example stops at about 94° of flywheel angle instead of 146°. A real crank drives the ram unevenly. With a very long connecting rod and a crank radius of half the stroke, a punch at the bottom of the stroke, where a press works, would take a share of 0.113 instead of 0.06, and the flywheel's share would be 5.6 % less. Only a punch at mid-stroke, where the ram is fastest, would take as little as 0.038, with a flywheel share 2.3 % more. The motor gives a steady torque or power, the machine is stiff, and there is no friction.

**Recall.**

| Prompt | Answer |
|---|---|
| <!-- lo: O1 --> Why does twice the plate take four times the energy? | The force and the distance both double. |
| <!-- lo: O2 --> Why can a press use a motor far smaller than the power of the punch? | It has the whole cycle to give the energy, and the flywheel stores it. |
| <!-- lo: O3 --> Which energy sizes the flywheel? | Its own share: the energy of the hole less what the motor gives during the punch. |
| <!-- lo: O4 --> What sets the most holes a minute a press can make? | The motor's power divided by the energy of one hole. |

Next: this is the last topic on engines and flywheels. The next topic is Rotating mass balance: one plane.
<!-- /block -->
