<!--
Front matter (not learner text)
topic: F07 Brakes and dynamometers
content version: F07-content-0.3
date: 29 December 2026
SSOT revision: 0.8 (topics/F07-brakes-dynamometers/SSOT.md)
status: draft
authority: On 24 December 2026 the owner, having been told that Phase B waited on their acceptance of the specifications, instructed "resume the task and finish fully". That is the go-ahead for Phase B only; it is not a scope review, a source check or a faculty approval.
T0 BLOCKED; not faculty-reviewed.
numbers: taken from reference/f07_reference_output.txt and reference/f07_extra_output.txt, rounded as SSOT 2.5 says; reference/check_content.py looks them up.
markers: a line "block: ID kind: K" inside an HTML comment starts a block; a line "section: ID route: R" starts a route. Markers, and every part that begins "For the author", are not learner text.
typesetting: in e^(μθ), e^(μψ) and e^x the part after ^ is to be typeset as a superscript (without the ^ and its brackets).
-->

<!-- section: F07-intro route: intro -->
# Brakes and dynamometers

<!-- block: F07-intro kind: overview -->
## Overview

**Why it matters.** A hoist lifts a load on a drum. When the motor stops, a brake must hold the drum, or the load comes down. In an engine test bed a rope is wrapped round the flywheel. The rope holds the flywheel back. Two readings on the rope, together with the speed of the engine, tell you how much power the engine is giving.

**The question.** Does it matter to a brake which way the drum turns?

**Guess first (optional).** Reverse the drum of a band brake and keep the same pull. Does the braking torque go up, go down or stay the same? Nothing is marked. The second activity of the experiment shows it.

A band brake is a belt wrapped part of the way round such a drum and pulled by a lever. In this topic you find out how hard it holds, and what that depends on.

**Before you start.**

- In *Friction and inclined plane* you met the rule that friction acts against the way a body slips over the other surface. Here the drum slips under the block or the band, and friction drags them the way the drum's surface moves.
- In *Belt tension and power* you met the ratio e^(μθ) between the two tensions of a belt round a pulley.
- You will also use these school skills: the moment of a force about a point (force × distance at right angles), with its sense; a lever in balance; torque = force × radius; power = torque × angular speed; changing rev/min to rad/s (multiply by π/30); the e^x key of a calculator and the ln key, which undoes it; radians from degrees.

**What you will be able to do.**

- Say which way friction acts on a brake block and on the drum, and find the braking torque, the force on the lever and the rate at which heat is made.
- Say when friction helps the lever, and find when a brake grips by itself.
- Find which end of a simple band brake is tight, and find the tensions, the braking torque and the pull on the lever.
- Find the torque and the power taken by a rope brake from its two readings and the speed, and say what the readings tell about the rope's grip.

**A note on the numbers.** Every coefficient of friction in this topic is a round number chosen for teaching, not data for a real lining. Nothing here says whether a real brake is strong enough, stays cool or is safe.

**Time.** About 45 minutes (an estimate).

**Start here.** Start the experiment. You can read the Concepts first if you prefer.

<!-- block: F07-FIG1 kind: figure -->
**Figure: a band brake on a hoist drum.**

For the author (brief): an original procedural drawing, seen along the drum's axis. A drum with a rope carrying a hanging load; a flexible band wrapped round part of the drum, one end on the pivot pin of a lever and the other on the lever a short way from the pin; a hand pull drawn as a downward arrow at the far end of the lever; one curved arrow on the drum showing the way it turns, with the words "drum turning". No numbers.

Text alternative: "A hoist drum with a band brake. The band wraps most of the way round the drum. One end of the band is fixed at the lever's pivot and the other is fixed to the lever. Pulling the far end of the lever down tightens the band on the drum."

<!-- section: F07-concepts route: concepts -->
# Concepts

<!-- block: F07-C1 kind: concept -->
## 1. What a brake does

A brake presses a lining (a facing of friction material, fixed to a block or a band) against a turning drum. The lining rubs on the drum, and friction on the drum acts against its turning. That friction, times the radius of the drum, is the braking torque.

**braking torque M = μ × N × r**

N is the push of the lining on the drum, at right angles to the surface, and r is the radius of the drum. The push N goes straight through the centre of the drum, so it does not turn the drum at all. Only the friction does.

**Where the energy goes.** The drum slides past the lining, and all the work done against friction becomes heat at the rubbing surfaces. The rate at which this happens is

**heat rate P = M × ω** (ω in rad/s).

A slipping clutch makes heat at its faces in the same way. We give only the rate of heat. We say nothing about how hot the brake gets.

**The letters we use.**

| Letter | Meaning | Unit |
|---|---|---|
| F | pull on the lever | N |
| N | push of the block on the drum, and of the drum back on the block | N |
| μ | coefficient of friction | no unit |
| a, b, c | distances on the lever (see the third idea; for a band, the sixth) | m or mm |
| r | radius of the drum | m or mm |
| M | torque | N·m |
| P | power or heat rate | W or kW |
| ω | angular speed | rad/s |
| T₁, T₂ | tension at the tight end and at the slack end of a band or rope | N |
| θ | angle of wrap (radians in formulas, degrees on drawings) | rad or degrees |
| ψ | angle round the band, measured from the slack end | rad or degrees |

**Quick check.** Where does the drum's energy go when the brake stops it?

<!-- block: F07-FIG2 kind: figure -->
**Figure: the block brake and the two friction forces.**

For the author (brief): original procedural drawing. A lever with its pivot at the left end, a block fixed under it, rubbing on the top of a drum, the pull F downward at the right end. One curved arrow on the drum, counter-clockwise. Two separate friction arrows, clearly labelled: "friction on the block" pointing toward the pivot, and "friction on the drum" pointing away from the pivot. Draw the two on a slightly pulled-apart view so that it is clear which body each acts on.

Text alternative: "Block brake with the pivot at the left end of the lever, the block under the lever on top of the drum, and the pull downward at the right end. The drum turns counter-clockwise, so the top of the drum moves toward the pivot. Friction on the block acts toward the pivot. Friction on the drum acts away from the pivot, against the turning."

<!-- block: F07-C2 kind: concept -->
## 2. Which way friction acts

In this topic we draw the block brake in one way: a lever with its pivot at the left end, a block fixed under the lever and resting on top of the drum, and the pull downward at the right end. What we say below about clockwise and counter-clockwise is true for this layout. For any other layout, go through the same three steps again.

Do this in order, every time.

1. **Which body?** Choose the block or the drum, and draw the forces on that body only.
2. **Which way does the surface move?** Look at the top of the drum, under the block. Turning counter-clockwise, it moves toward the pivot. Turning clockwise, it moves away from the pivot.
3. **Which way is the friction?** The drum drags the block the way its surface moves. The block drags the drum the other way, against its turning.

The friction on the block and the friction on the drum are a pair: the same size, opposite ways, on two different bodies.

**A common wrong idea.** "Friction on the block acts against the drum's turning." That is the friction on the drum. On the block, friction acts the way the drum's surface is going.

**Moving or held.** While the drum turns under the block, the block is sliding over it, and friction is the full μN. If the drum is held still and only trying to turn, friction is only as large as the load needs, and it can grow up to μN and no further. So the torque we calculate is also the largest load torque the brake can hold.

**Quick check.** The drum turns counter-clockwise. Which way does it drag the block?

<!-- block: F07-C3 kind: concept -->
## 3. The lever's balance

The lever turns about its pivot O, and it is not moving, so the moments about O add to zero.

- The pull F is at a distance a from the pivot. It turns the lever one way (clockwise in our drawing).
- The drum's push N on the block is at a distance b from the pivot. It turns the lever the other way.
- Friction on the block acts along the rubbing face, which is a distance c below the pivot. So its line does not pass through the pivot, and it turns the lever too.

The block here is short, so we treat it as touching the drum at one point: the push N and the friction both act at that point. For a long block this is only approximate.

With the drum counter-clockwise, friction turns the lever the same way as the pull: **friction helps**. With the drum clockwise, friction turns it the other way: **friction fights the pull**.

**friction helps: F a = N (b − μ c)**

**friction fights: F a = N (b + μ c)**

**The brake of this topic.** F = 180 N, a = 600 mm, b = 240 mm, c = 40 mm, r = 160 mm, μ = 0.35. The pull's moment is F a = 108 N·m.

- Counter-clockwise: N = 477.9 N. The push gives 114.69 N·m one way and friction gives 6.69 N·m the other way, the pull's way. 114.69 − 6.69 = 108.00.
- Clockwise: N = 425.2 N, because now friction works against the pull.

At 300 rev/min, turning counter-clockwise, this brake turns 841 W into heat.

If the face were level with the pivot (c = 0), friction would have no moment, and the way the drum turns would not matter.

**A common wrong idea.** "A brake works equally well in both directions." It does so only when the line of friction passes through the pivot.

**Where else.** The same balance of moments works for any lever with a sliding contact: write every force, its distance and the way it turns the lever.

**Quick check.** If the rubbing face were level with the pivot, would the direction of rotation matter?

<!-- block: F07-FIG3 kind: figure -->
**Figure: the lever alone, with its forces.**

For the author (brief): original procedural drawing of the lever only: the pivot O with its pin force, the pull F downward at distance a, the push N upward at the block at distance b, and the friction on the block along the rubbing face, c below the pivot. Label a, b and c with dimension lines. A second small drawing with c made much larger, with the badge "Grips by itself".

Text alternative: "The lever alone, with the pivot at its left end. Pull F acts downward at 600 mm from the pivot. The drum pushes the block upward at 240 mm from the pivot. Friction acts along the rubbing face, 40 mm below the pivot, toward the pivot when the drum turns counter-clockwise. The pivot pin holds the lever too: here it pushes it down and to the right. In the second drawing the face is far below the pivot, and the brake grips by itself."

<!-- block: F07-C4 kind: concept -->
## 4. Helping, and gripping by itself

When friction helps, it presses the block harder on the drum. A harder press gives more friction, which presses harder still. The brake is then called **self-energising**: friction helps the pull.

For the same pull, the lower the rubbing face is below the pivot, the more friction helps, on the helping side.

| Face below the pivot, c | Torque, drum counter-clockwise | Compared with a level face |
|---|---|---|
| 0 mm | 25.20 N·m | the same |
| 40 mm | 26.76 N·m | a little more |
| 400 mm | 60.48 N·m | 2.4 times |
| 600 mm | 201.6 N·m | 8 times |

Look again at F a = N (b − μ c). As μ c comes close to b, the bracket becomes small and N becomes very large. When **μ c reaches b**, no pull is needed at all: friction alone presses the block on. The brake **grips by itself** (the books call this **self-locking**). You would have to lift the lever to let go. For our brake this happens at c = b/μ = 685.7 mm.

A brake can grip by itself only on the helping side. Turned the other way, it simply gets weaker.

**A common wrong idea.** "A brake that helps itself is always better." A brake that helps itself too much can jam. A small change of lining can do it.

**Quick check.** Is more help from friction always better?

<!-- block: F07-C5 kind: concept -->
## 5. A band round the drum

A band brake is the belt of *Belt tension and power*, but now the band stays still and the drum turns under it. While the drum turns, it slides under the band all the time, so the band is always at the limit of its friction. Then the tensions at its two ends are in the ratio

**T₁ / T₂ = e^(μθ)** (θ in radians).

T₁ is the tension at the tight end (the side that pulls harder) and T₂ at the slack end. (In the belt topic this held at the point of slipping. It also holds while the band slips steadily, as it does here.)

In a **simple** band brake, the kind in this topic, one end of the band is fixed at the lever's pivot and the other end is fixed to the lever a short way from the pivot. (In a differential band brake neither end is at the pivot. It can behave differently, and it is not covered here.)

**Which end is tight?** The drum drags the band the way its surface moves. The band is tight at the end where the drum's surface **runs in** under it, because the fixing at that end has to hold against the drag.

In our brake, going from the fixing on the pivot pin, round the band, to the fixing on the lever is clockwise round the drum. So:

- drum clockwise: the surface runs in at the **pin end**. The pin end is tight, the lever end slack.
- drum counter-clockwise: the surface runs in at the **lever end**. The lever end is tight.

Each bit of wrap multiplies the tension. With μ = 0.25 over 225° the tight end carries 2.669 times the tension of the slack end. Along the band, at an angle ψ from the slack end, the tension is T₂ e^(μψ).

The braking torque is the difference of the two end tensions times the radius:

**M = (T₁ − T₂) r**

Here r is the radius of the drum. The band is thin, and we leave its thickness out of the radius: its tensions act at r.

**A common wrong idea.** "The tight side of a band is the side fixed to the lever." It is the side where the drum runs in under the band, wherever that is.

**Where else.** A rope wound a few times round a post lets one person hold a large pull, for the same reason.

**Quick check.** Which end of the band is tight: the one on the lever, or the one where the drum runs in?

<!-- block: F07-FIG4 kind: figure -->
**Figure: the band brake, both ways.**

For the author (brief): original procedural drawing, two copies side by side. A drum, a band over 225° of it, one end on the pivot pin, the other on the lever 100 mm from the pin, the pull at 500 mm. The band's line thickness follows its tension from the model; the ends carry the words "tight" and "slack". Left: drum clockwise, pin end tight, values 1601 N and 600.0 N. Right: drum counter-clockwise, lever end tight, values 600.0 N and 224.8 N.

Text alternative: "Band brake with a pull of 120 N. Drum clockwise: the pin end of the band is tight with 1601 N, the lever end slack with 600.0 N. Drum counter-clockwise: the lever end is tight with 600.0 N, the pin end slack with 224.8 N."

<!-- block: F07-C6 kind: concept -->
## 6. Why the band cares about direction

The pull F on the lever holds only the **lever end** of the band. The other end pulls straight through the pivot pin, so it has no moment about the pivot.

**F a = (tension at the lever end) × b**

Here b is the distance from the pivot to the line of the band at its lever end, measured at right angles to that line.

**The band brake of this topic.** F = 120 N, a = 500 mm, b = 100 mm, drum radius r = 200 mm, wrap 225°, μ = 0.25. So the lever end of the band always carries 600.0 N.

- Drum clockwise: the lever end is slack. So T₂ = 600.0 N, the tight end has 2.669 times as much, 1601 N, and the braking torque is **200.3 N·m**.
- Drum counter-clockwise: the lever end is tight. So T₁ = 600.0 N, T₂ is only 224.8 N, and the braking torque is **75.04 N·m**.

So going from the strong way (drum clockwise) to the weak way (drum counter-clockwise) divides the torque by e^(μθ), here 2.669. Going back multiplies it by the same number. That is the answer to the question at the start.

A simple band brake **never grips by itself**: the lever end always needs some pull, because F a = T b cannot be zero while the band is tight.

**A common wrong idea.** "A brake works equally well in both directions." The band brake shows it most clearly.

**Where else.** A hoist brake must hold the load, and the load tries to turn the drum one way only. So the designer chooses the way round that makes the pull small for that direction.

**Quick check.** Reverse the drum. Does the braking torque go up or down?

<!-- block: F07-C7 kind: concept -->
## 7. Measuring power with a rope

A rope brake is a **dynamometer**, a device for measuring the torque of a machine. A rope is wrapped round a drum on the machine's shaft; often the flywheel itself serves as this drum. One end carries a dead weight W. The other is held by a spring balance, which reads S. The drum turns so that it tries to lift the dead weight, so the weight side is the tight side and the spring balance side is slack.

The rope is at rest, held by W and S. The drum drags it with a torque

**M = (W − S) (D + d) / 2**

where D is the drum diameter and d the rope diameter. The tensions act along the middle of the rope, so the radius is (D + d)/2, not D/2. (In the band brake the band is thin, and there we left its thickness out of the radius.) The power the engine gives to the rope is

**P = M ω**

and all of it becomes heat. Because the rope brake takes up all the power it measures, it is called an **absorption** dynamometer. Transmission dynamometers, which pass the power on while they measure it, are not covered here.

If you know how many turns the rope makes, the two readings also tell you the grip, because the rope is slipping on the drum: W / S = e^(μθ), with θ = 2π × the number of turns. Take natural logarithms of both sides (the ln key, which undoes e^x): ln(W/S) = μθ, so **μ = ln(W/S) / θ**.

**A common wrong idea.** "A dynamometer measures power." It measures two forces and a speed. The power is worked out from them.

**Quick check.** With the same two readings, would a thicker rope mean more power or less?

<!-- block: F07-FIG5 kind: figure -->
**Figure: the rope brake.**

For the author (brief): original procedural drawing. A flywheel of diameter D with a rope of diameter d wound one and a half turns round it; on one side a hanging dead weight labelled "W = 400 N"; the other end leaves the far side of the drum downward and is held from below by a spring balance fixed to the floor, labelled "S = 35 N"; a curved arrow on the drum in the sense that tries to lift the weight; dimension lines for D = 1.2 m and d = 20 mm; the radius to the rope's middle marked (D + d)/2.

Text alternative: "Rope brake. A rope is wound one and a half turns round a flywheel 1.2 m across. One end hangs down and carries a 400 N dead weight. The other end leaves the far side of the flywheel and is held from below by a spring balance fixed to the floor, reading 35 N. The flywheel turns so as to lift the weight. The rope is 20 mm thick, so the radius to the middle of the rope is 0.61 m."

<!-- section: F07-experiment route: experiment -->
# Experiment

For the author: one mode; the guess of an activity is optional and never marked; what answers it (numbers, sentences, the state badge, the sizes of the force arrows, the marker and More's numbers; in activity 3 only the table of the three weights) appears after a guess or after the action the guess is about (reversing the drum; hanging another weight), never on entry; there is no Play, because every device is in balance while the drum turns steadily (the drum's turning is shown by a curved arrow). The activity is chosen with one selector. On entry: the block brake at rest with the turning arrow, lever and block drawn, no numbers. Friction arrows are labelled "sliding". Pull, push and friction arrows share one force scale per activity, printed as a bar ("200 N" in activity 1, "500 N" in activity 2). Every number below is a model value.

<!-- block: F07-A001 kind: activity -->
## Activity 1. Which way does friction push the lever?

**Starting state.** The block brake of this topic: pull 180 N at 600 mm, block at 240 mm, face 40 mm below the pivot, drum radius 160 mm, μ = 0.35, drum counter-clockwise at 300 rev/min. The pivot is at the left end of the lever, the block is on top of the drum and the pull acts downward at the right end.

**Your task.** Reverse the drum and watch the friction arrow on the block. Then lower the block's face below the pivot.

**Guess first.** With the drum reversed, the braking torque will be: larger / smaller / the same.

**What to do.**

1. Read the torque with the drum counter-clockwise.
2. Press **Reverse the drum** and read it again.
3. Set the face height to 0 mm and reverse the drum both ways.
4. With the drum counter-clockwise, set the face height to 200, 400, 600 and then 700 mm below the pivot.

**What you see.**

- At 40 mm: "With the top of the drum moving toward the pivot, the drum drags the block that way and presses it on harder: 26.76 N·m. Moving away from the pivot, it eases it off a little: 23.81 N·m."
- At 0 mm: "Level with the pivot: 25.20 N·m both ways."
- At 600 mm, counter-clockwise: "Eight times the torque of a level face for the same pull: 201.6 N·m."
- At 700 mm, counter-clockwise: "Friction now presses the block on by itself. No pull is needed, and you would have to lift the lever to let go. A brake like this can jam." The badge reads **Grips by itself** and the torque shows "no value".
- Once you have had both directions, the change is named beside the two torques. At 40 mm: "With the drum clockwise instead of counter-clockwise, the braking torque is smaller: 23.81 N·m against 26.76 N·m." At 0 mm: "With the drum clockwise instead of counter-clockwise, the braking torque is the same: 25.20 N·m."

| Face height | Counter-clockwise: N, torque | Clockwise: N, torque |
|---|---|---|
| 0 mm | 450.0 N, 25.20 N·m | 450.0 N, 25.20 N·m |
| 40 mm | 477.9 N, 26.76 N·m | 425.2 N, 23.81 N·m |
| 200 mm | 635.3 N, 35.58 N·m | 348.4 N, 19.51 N·m |
| 400 mm | 1080 N, 60.48 N·m | 284.2 N, 15.92 N·m |
| 600 mm | 3600 N, 201.6 N·m | 240.0 N, 13.44 N·m |
| 700 mm | grips by itself | 222.7 N, 12.47 N·m |

**Remember.** First find which way the drum's surface moves. That tells you whether friction helps the lever or fights it.

**More.** The lever with its block, drawn alone: the pull F, the push N, friction on the block and the force of the pivot pin. Below it, the moments about the pivot, each with its sense. At 40 mm, counter-clockwise: the pull gives 108 N·m clockwise, the push N gives 114.69 N·m counter-clockwise and friction 6.69 N·m clockwise, so N b − μ N c = F a: 114.69 − 6.69 = 108.00 N·m. The arm b − μ c is 0.226 m (b + μ c = 0.254 m reversed). Where friction helps, the brake grips by itself at c = 685.7 mm. The pivot pin holds the lever with 341.6 N (286.8 N reversed), and the drum's bearing holds the drum with 506.3 N (450.5 N reversed). Heat rate: 841 W (748 W reversed).

**Done when.** You have seen both directions at one face height, and the 700 mm height. The activity is then ticked, with the line "You have explored this activity." There is no score.

For the author: the face height is changed in the steps 0, 40, 200, 400, 600, 700 mm only; at the ends the handle says "The rubbing face can be from 0 to 700 mm below the pivot on this rig." The previous direction's torque stays beside the new one. Controls: Reverse the drum, face height, Reset this, More, Next. The three distances of the lever are marked a, b and c on the drawing, with letters only.

<!-- block: F07-A002 kind: activity -->
## Activity 2. Wrap a band

**Starting state.** The band brake of this topic: pull 120 N at 500 mm, lever end of the band 100 mm from the pivot, drum radius 200 mm, wrap 225°, μ = 0.25, drum clockwise at 300 rev/min. The marker sits at the slack end of the band.

**Your task.** Reverse the drum and see which end of the band goes tight. Then move the marker round the band.

**Guess first.** The tight end will be: the lever end / the pin end.

**What to do.**

1. Read the torque and the two tensions.
2. Move the marker, by dragging or with the arrow keys (2.25° a press), from the slack end to the tight end and read the tension on the way.
3. Press **Reverse the drum** and do the same again.

**What you see.**

- "The band is tight where the drum runs in under it. With the slack end on the lever the brake gives 200.3 N·m; reversed, only 75.04 N·m."
- Drum clockwise, at the marker: "Here the band pulls with 600.0 N" at the slack end; 766.9 N at 56.25° from the slack end; 980.2 N at 112.5°; 1253 N at 168.75°; "Here the band pulls with 1601 N" at the tight end.
- Drum counter-clockwise: the slack end is now the pin end, with 224.8 N, and the tight end on the lever has 600.0 N.

**Remember.** The pull holds only the lever end. Which end that is, tight or slack, depends on the way the drum turns.

**More.** The ratio 2.669 = e^(μθ), with θ = 3.927 rad. The lever balance F a = T b: the pull's moment about the pivot, 60 N·m clockwise, against the moment of the band's lever end, 60 N·m counter-clockwise. A graph of the tension round the band against ψ, from 0 to 225°, on a fixed scale from 0 to 2000 N, with the same points in a table (one for each step of the marker). For a braking torque of 150 N·m you would need a pull of 89.9 N with the slack end on the lever, and 239.9 N with the tight end on it. Heat rate: 6.29 kW clockwise, 2.36 kW counter-clockwise.

**Done when.** You have seen both directions and taken the marker to both ends. The activity is then ticked, with the line "You have explored this activity." There is no score.

For the author: controls: Reverse the drum, the marker, Reset this, More, Next. A new direction puts the marker back at the slack end. The band's thickness is drawn from the model's tension, with the words "tight" and "slack". After the first reversal both torques are shown side by side.

<!-- block: F07-A003 kind: activity -->
## Activity 3. Measure the power

**Starting state.** A rope brake on a flywheel 1.2 m across, with a rope 20 mm thick wound one and a half turns, at 250 rev/min. A 400 N weight hangs on one end. The other end is held from below, on the far side of the flywheel, by a spring balance fixed to the floor, which reads 35 N.

**Your task.** Hang the weight, read the spring balance, and work out the power.

**Guess first.** With a heavier weight the spring balance will read: more / less / the same.

**What to do.**

1. From the two readings and the speed, work out the torque and the power yourself. Then press **More** to see them and check yours.
2. Choose 200 N, then 600 N, and read the spring balance each time.

**What you see.**

- At 400 N, once you have opened **More** or changed the weight: "The rope takes 365.0 N more on the weight side. At 250 rev/min the drum gives up 5.83 kW to the rope, all of it as heat."
- "The spring balance always reads 8.75 % of the weight on this rope: the grip sets the ratio. The power grows with the weight: 2.91, 5.83 and 8.74 kW."

| Weight W | Spring balance S | W − S | Torque | Power |
|---|---|---|---|---|
| 200 N | 17.5 N | 182.5 N | 111.3 N·m | 2.91 kW |
| 400 N | 35.0 N | 365.0 N | 222.7 N·m | 5.83 kW |
| 600 N | 52.5 N | 547.5 N | 334.0 N·m | 8.74 kW |

**Remember.** The rope brake gives two forces and a speed. You work out the power.

**More.** At 400 N, M = (W − S)(D + d)/2 = 222.7 N·m and P = M ω = 5.83 kW. If you leave out the rope's thickness you get 5.73 kW at 400 N, 1.6 % too low. The grip of this rope: μ = ln(W/S)/θ = 0.258.

**Done when.** You have looked at two weights. The activity is then ticked, with the line "You have explored this activity." There is no score.

For the author: the weights are 200, 400 and 600 N only; at the ends: "The weights on this rig are 200, 400 and 600 N." The spring balance reading for each weight comes from the rope's grip (coefficient fixed so that 400 N reads 35 N). Controls: weight, Reset this, More, Next. The two readings, 400 N and 35 N, are shown on entry, because the task is to compute from them. The torque, the power and the observation sentence are not shown on entry; they appear with More or with a new weight.

<!-- section: F07-solve route: solve -->
# Solved problems

Five methods are taught here, each with a worked example and at least one practice problem:

- the block brake: which way friction acts, moments about the pivot, braking torque, both directions;
- when a block brake grips by itself;
- the band brake: the tight end, the tensions, the torque and the pull;
- the rope brake: torque, power, and the coefficient of friction from two readings;
- the rate at which heat is made.

How answers are checked: each number has a small allowance (about 1 % for forces, torques and powers). A direction or a yes/no is checked on its own. Type answers in the unit shown beside the box.

<!-- block: F07-FIG6 kind: figure -->
**Figure: the block brake as drawn in the problems.**

For the author (brief): original procedural drawing used by the block brake problems and questions: pivot O at the left end of the lever, the block under the lever at distance b, the pull F downward at distance a at the right end, the drum below the block with radius r and its curved turning arrow, the height c between pivot and rubbing face dimensioned. All values from the problem. One variant with a cranked lever whose pivot lies below the rubbing face (used in Question 4), bent so that it clears the drum.

Text alternative: "Block brake: the pivot at the left end of the lever, the block under the lever on top of the drum, the pull downward at the right end. The arrow on the drum shows the way it turns. Marked are a (pivot to pull), b (pivot to block), c (the height between the pivot and the rubbing face) and the drum radius r. In the version for Question 4 the lever is cranked: it is bent so that its pivot end is lower than the rubbing face, clear of the drum, and c is the height from the pivot up to the face."

<!-- block: F07-P001 kind: worked -->
## Worked problem 1. A block brake, both directions

**Given.** Pull F = 180 N at a = 600 mm from the pivot. The block is b = 240 mm from the pivot. Its rubbing face is c = 40 mm below the pivot. Drum radius r = 160 mm. μ = 0.35. The pivot is at the left end of the lever, the block is on top of the drum and the pull acts downward at the right end.

**Find.** (a) The normal force and the braking torque with the drum turning counter-clockwise. (b) The same with the drum turning clockwise. (c) How far below the pivot would the face have to be for the brake to grip by itself? (d) The rate at which heat is made at 300 rev/min, both ways.

<!-- figure: F07-FIG6, with the values of this problem -->
**Diagram.** The block brake drawing, with the drum's arrow. Text alternative: "The pivot is at the left end of the lever. The block, 240 mm from the pivot, rests on top of a drum of radius 160 mm, and its rubbing face is 40 mm below the pivot. A pull of 180 N acts downward 600 mm from the pivot. The drum's arrow is counter-clockwise for part (a) and clockwise for part (b)."

**Free body.** The lever with its block taken alone, drawn twice; the arrows show directions only. Text alternative: "The lever with its block taken alone, drawn twice; the arrows show directions only. In both, the pull F acts down at the right end and the drum pushes the block up with N. (a) Drum counter-clockwise: friction on the block acts toward the pivot and the pivot pin pushes the lever down and to the right. (b) Drum clockwise: friction on the block acts away from the pivot and the pin pushes the lever down and to the left."

**Principle.** Find which way the drum's surface moves, then which way friction acts on the block. Then take moments about the pivot. Then M = μ N r and P = M ω.

**Steps.**

1. (a) The forces on the block: the body is the block. The top of the drum moves toward the pivot, so the block slips over the drum away from the pivot. Friction on the block acts toward the pivot. Friction on the drum acts away from the pivot, against its turning.
2. Moments about the pivot, counter-clockwise positive: −180 × 0.600 + N × 0.240 − 0.35 N × 0.040 = 0. So N (0.240 − 0.014) = 108, and N = 108 / 0.226 = **477.9 N**.
3. Friction's moment is clockwise, the same way as the pull's. Friction helps.
4. M = 0.35 × 477.9 × 0.160 = **26.76 N·m**, against the rotation.
5. (b) Clockwise, friction on the block acts away from the pivot and fights the pull: N = 108 / 0.254 = **425.2 N**, and M = 0.35 × 425.2 × 0.160 = **23.81 N·m**.
6. (c) The brake grips by itself when 0.240 − 0.35 c is zero or less: c = 0.240 / 0.35 = 0.6857 m = **685.7 mm**, and only with the drum counter-clockwise.
7. (d) ω = 300 × π/30 = 31.42 rad/s. Heat rate: 26.76 × 31.42 = **841 W** counter-clockwise and 23.81 × 31.42 = **748 W** clockwise.

**Answers.** Counter-clockwise: N = **477.9 N**, M = **26.76 N·m**, **841 W**. Clockwise: N = **425.2 N**, M = **23.81 N·m**, **748 W**. Grips by itself at **685.7 mm**, drum counter-clockwise only.

**What it means.** The counter-clockwise drum gets 1.124 times the torque of the clockwise one. The direction matters only because c is not zero: with the face level with the pivot both ways give 25.20 N·m.

**Try it in the lab.** Activity 1 has this brake.

<!-- block: F07-P002 kind: worked -->
## Worked problem 2. A band brake, both directions

**Given.** A simple band brake. One end of the band is on the pivot pin, the other on the lever b = 100 mm from the pivot. Pull F = 120 N at a = 500 mm. Drum radius r = 200 mm. Wrap 225°. μ = 0.25. Going from the pin end, round the band, to the lever end is clockwise round the drum.

**Find.** (a) With the drum turning clockwise: which end is tight, the two tensions and the braking torque. (b) The same with the drum reversed. (c) The pull that gives 150 N·m each way. (d) The heat rates at 300 rev/min.

<!-- figure: F07-FIG4, one copy, with the values of this problem and without the tensions or the words tight and slack -->
**Diagram.** The band brake, the pin end and lever end labelled, with the drum's arrow. Text alternative: "A band lies over 225° of a drum of radius 200 mm. One end of the band is on the lever's pivot pin, the other on the lever 100 mm from the pin. A pull of 120 N acts downward on the lever 500 mm from the pivot. Going from the pin end, round the band, to the lever end is clockwise. The drum's arrow is clockwise for part (a) and counter-clockwise for part (b)."

**Free body.** The lever of the band brake taken alone; the arrows show directions only. Text alternative: "The lever taken alone; the arrows show directions only. The pull F acts down at the far end. The band pulls the lever up with the tension T at its lever end, at the distance b from the pivot O. The pin end of the band pulls on the pivot pin itself: that pull and the force of the pin pass through O, so neither has a moment about it."

**Principle.** The tight end is where the drum's surface runs in under the band. T₁/T₂ = e^(μθ). The lever holds only the lever end: F a = (lever-end tension) × b. M = (T₁ − T₂) r.

**Steps.**

1. Ratio: θ = 225° = 3.927 rad, so e^(μθ) = e^(0.25 × 3.927) = 2.669 (carry 2.66912 into the next steps).
2. (a) Clockwise, the surface runs in at the pin end. So the pin end is tight and the lever end slack.
3. Lever: 120 × 0.500 = T₂ × 0.100, so T₂ = **600.0 N**. Then T₁ = 2.66912 × 600.0 = **1601 N** (keep an extra figure while working: 1601.47 N).
4. M = (1601.47 − 600.00) × 0.200 = **200.3 N·m**.
5. (b) Reversed, the lever end is tight: T₁ = **600.0 N**, T₂ = 600.0 / 2.66912 = **224.8 N**, M = (600.0 − 224.8) × 0.200 = **75.04 N·m**.
6. (c) For 150 N·m, T₁ − T₂ = M / r = 750 N. Then T₂ = 750 / (2.66912 − 1) = 449.3 N and T₁ = 1199 N. Slack end on the lever: F = 449.3 × 0.100 / 0.500 = **89.9 N**. Tight end on the lever: F = 1199.3 × 0.100 / 0.500 = **239.9 N**.
7. (d) M × ω: 200.29 × 31.416 = 6292 W = **6.29 kW** clockwise, and 75.04 × 31.416 = 2357 W = **2.36 kW** counter-clockwise.

**Answers.** Clockwise: pin end tight, T₁ = **1601 N**, T₂ = **600.0 N**, M = **200.3 N·m**. Reversed: lever end tight, T₁ = **600.0 N**, T₂ = **224.8 N**, M = **75.04 N·m**. For 150 N·m: **89.9 N** or **239.9 N**. Heat: **6.29 kW** or **2.36 kW**.

**What it means.** Reversing the drum from clockwise to counter-clockwise divides the torque by 2.669, the tension ratio. To get the same torque counter-clockwise you need 2.669 times the pull.

**Try it in the lab.** Activity 2 has this brake.

<!-- block: F07-P003 kind: worked -->
## Worked problem 3. A rope brake dynamometer

**Given.** Dead weight W = 400 N, spring balance reading S = 35 N, drum 1.2 m across, rope 20 mm thick, 250 rev/min.

**Find.** The torque and the power absorbed. How much would leaving out the rope's thickness change the answer? The rope makes one and a half turns: what is μ between rope and drum?

<!-- figure: F07-FIG5 -->
**Diagram.** The rope brake with W, S, D and d. Text alternative: "A rope 20 mm thick is wound one and a half turns round a flywheel 1.2 m across. A 400 N dead weight hangs on one end. The other end, on the far side, is held from below by a spring balance reading 35 N. The flywheel turns so as to lift the weight."

**Free body.** The rope taken alone; the arrows show directions only. Text alternative: "The rope taken alone; the arrows show directions only. The dead weight pulls one end down with W and the spring balance pulls the other down with S. The drum, turning counter-clockwise, drags the rope the same way round by friction. The drum also pushes outward on the rope; that push passes through the centre and has no moment about it."

**Principle.** M = (W − S)(D + d)/2, P = M ω, and W/S = e^(μθ) for a rope that is slipping.

**Steps.**

1. Net pull on the rope: 400 − 35 = 365 N. It acts at the middle of the rope: (1.2 + 0.02)/2 = 0.610 m. So M = 365 × 0.610 = **222.7 N·m**.
2. ω = 250 × π/30 = 26.18 rad/s. P = 222.65 × 26.18 = 5829 W = **5.83 kW**, all turned into heat.
3. Check another way: one turn of the drum does 365 × π × 1.22 = 1399 J of work, and there are 4.167 turns a second.
4. Without the rope's thickness: 365 × 0.600 × 26.18 = 5733 W = **5.73 kW**, which is 1.6 % low.
5. θ = 1.5 × 2π = 9.425 rad. μ = ln(400/35) / 9.425 = ln(11.43) / 9.425 = **0.258**.

**Answers.** M = **222.7 N·m**, P = **5.83 kW** (**5.73 kW** without the rope's thickness), μ = **0.258**.

**What it means.** The dynamometer gave two forces and a speed. The power came from a calculation. Leaving out the thickness of the rope makes a small but real error.

**Try it in the lab.** Activity 3 has this rope brake.

<!-- block: F07-P004 kind: practice -->
## Practice problem 1. The pull for a wanted torque

**Given.** A block brake must give 60 N·m. Drum radius 150 mm; μ = 0.30; the pull is at 750 mm, the block at 300 mm, the face 50 mm below the pivot. The pivot is at the left end of the lever, the block is on top of the drum and the pull acts downward at the right end.

**Find.** The normal force, and the pull needed with the drum counter-clockwise and with it clockwise.

- Normal force: ______ N
- Pull, drum counter-clockwise: ______ N
- Pull, drum clockwise: ______ N

**Hints.**

1. Start from the torque: N = M / (μ r).
2. Then take moments about the pivot: F a = N (b − μ c) when friction helps, and N (b + μ c) when it fights.

**Full solution.** N = 60 / (0.30 × 0.150) = 1333.3 N. Counter-clockwise, friction helps: F = 1333.3 × (0.300 − 0.015) / 0.750 = 506.7 N. Clockwise, friction fights: F = 1333.3 × (0.300 + 0.015) / 0.750 = 560.0 N.

**Answers.** N = **1333 N**; pull **506.7 N** counter-clockwise, **560.0 N** clockwise.

**If your answer is wrong.**

- The two pulls swapped: "Friction helps with the drum counter-clockwise, so that way needs the smaller pull."

For the author: fields and marking (SSOT 3.6; every expected value and atol, here and below, is in the unit printed beside the box). N expected 1333.33333 N; pull counter-clockwise 506.666667 N; clockwise 560 N; each atol 0.05 N, rtol 0.01.

<!-- block: F07-P005 kind: practice -->
## Practice problem 2. A band brake for a wanted torque

**Given.** A simple band brake must give 400 N·m. Drum radius 250 mm; wrap 270°; μ = 0.30; pull at 800 mm; the band's lever end 120 mm from the pivot.

**Find.** The two tensions, and the pull when the drum's surface runs in under the band at the pin end, and when it runs in at the lever end.

- Tight tension: ______ N
- Slack tension: ______ N
- Pull, drum running in at the pin end: ______ N
- Pull, drum running in at the lever end: ______ N

**Hints.**

1. T₁ − T₂ = M / r and T₁/T₂ = e^(μθ), with θ in radians.
2. The lever holds whichever end is fixed to it.

**Full solution.** θ = 270° = 4.712 rad, so e^(μθ) = 4.111. T₁ − T₂ = 400 / 0.250 = 1600 N. So T₂ = 1600 / (4.1112 − 1) = 514.3 N and T₁ = 2114 N. Running in at the pin end, the lever holds the slack end: F = 514.27 × 0.120 / 0.800 = 77.1 N. Running in at the lever end, it holds the tight end: F = 2114.27 × 0.120 / 0.800 = 317.1 N.

**Answers.** T₁ = **2114 N**, T₂ = **514.3 N**; pull **77.1 N** or **317.1 N**.

**If your answer is wrong.**

- The two pulls swapped: "The drum running in at the pin end makes the pin end tight, so the lever holds the slack end."

For the author: fields and marking. T₁ expected 2114.26984 N, T₂ 514.26984 N, pulls 77.14048 N and 317.14048 N; each atol 0.05 N, rtol 0.01. The ratio 4.111 is shown in the solution.

<!-- block: F07-P006 kind: practice -->
## Practice problem 3. A rope brake

**Given.** Dead weight 650 N, spring balance 48 N, drum 1.5 m, rope 25 mm thick, 180 rev/min. The rope makes one turn.

**Find.** The torque; the power absorbed, with and without the rope's thickness; and μ.

- Torque: ______ N·m
- Power: ______ kW
- Power leaving out the rope's thickness: ______ kW
- μ: ______

**Hints.**

1. The radius to the middle of the rope is (D + d)/2.
2. P = M ω, and μ = ln(W/S)/θ with θ in radians.

**Full solution.** W − S = 602 N; (D + d)/2 = 0.7625 m; M = 602 × 0.7625 = 459.0 N·m. ω = 180 × π/30 = 18.8496 rad/s; P = 459.025 × 18.8496 = 8652 W = 8.65 kW. Without the thickness: 602 × 0.750 × 18.8496 = 8511 W = 8.51 kW. μ = ln(650/48) / (2π) = 0.415.

**Answers.** M = **459.0 N·m**; P = **8.65 kW** (**8.51 kW** without the thickness); μ = **0.415**.

**If your answer is wrong.**

- Power too high by about twice: "Use the radius, not the diameter."
- μ about 6 times too large: "θ is in radians: one turn is 2π."

For the author: fields and marking. M expected 459.025 N·m (atol 0.005 N·m, rtol 0.01); P 8.652417 kW and 8.510574 kW (atol 0.0005 kW, rtol 0.01); μ 0.414721 (atol 0.0005, rtol 0.005).

<!-- block: F07-P007 kind: practice -->
## Practice problem 4. Close to gripping by itself

**Given.** A block brake: pull 100 N at 700 mm, block at 250 mm, face 80 mm below the pivot, drum radius 150 mm, μ = 0.40. The pivot is at the left end of the lever, the block is on top of the drum and the pull acts downward at the right end.

**Find.** (a) N and the torque both ways. (b) How far below the pivot would the face have to be for the brake to grip by itself? What μ would make it grip by itself with the face at 80 mm? (c) The face is lowered to 600 mm below the pivot. Find the torque with the drum counter-clockwise, and compare it with a face level with the pivot. What happens if a new lining raises μ to 0.42?

- (a) Counter-clockwise: normal force ______ N, torque ______ N·m
- (a) Clockwise: normal force ______ N, torque ______ N·m
- (b) Height: ______ mm; μ: ______
- (c) Torque: ______ N·m; how many times the torque with a level face: ______
- (c) With μ = 0.42: still needs a pull / grips by itself

**Hints.**

1. The brake grips by itself when b − μ c reaches zero.
2. Near that point a tiny pull gives a huge N.

**Full solution.** (a) F a = 100 × 0.700 = 70 N·m. Counter-clockwise, friction helps: N = 70 / 0.218 = 321.1 N, M = 0.40 × 321.1 × 0.150 = 19.27 N·m. Clockwise: N = 70 / 0.282 = 248.2 N, M = 14.89 N·m. (b) The brake grips by itself when b − μ c reaches zero. With μ = 0.40 that needs c = b/μ = 250 / 0.40 = 625 mm. With the face where it is, 80 mm below the pivot, it would need μ = b/c = 250/80 = 3.125, far above any coefficient used in this topic. (c) b − μ c = 0.250 − 0.240 = 0.010 m, so N = 7000 N and M = 420.0 N·m. With the face level with the pivot, N = 280.0 N and M = 16.80 N·m, so the face at 600 mm gives 25 times as much torque. With μ = 0.42, b − μ c = −0.002 m: the brake grips by itself.

**Answers.** (a) **321.1 N**, **19.27 N·m**; **248.2 N**, **14.89 N·m**. (b) **625 mm**; μ = **3.125**. (c) **420.0 N·m**, **25** times the torque with a level face; with μ = 0.42 it grips by itself.

**What it means.** So close to the limit, a small change of lining turns a strong brake into one that jams.

**If your answer is wrong.**

- A torque instead of "grips by itself" for μ = 0.42: "Work out b − μ c first. It is now below zero."

For the author: fields and marking. N 321.10092 N and 248.22695 N (atol 0.05 N, rtol 0.01); torques 19.26606, 14.89362 and 420 N·m (atol 0.005 N·m, rtol 0.01); height 625 mm (atol 0.05 mm, rtol 0.002); μ 3.125 (atol 0.0005, rtol 0.005); factor 25 (atol 0.0005, rtol 0.002); choice "grips by itself".

<!-- section: F07-assessment route: assessment -->
# Assessment

Eight questions, two for each thing you set out to learn. Ask for a hint when you need one; you can try again as often as you like. After a correct answer a short solution appears.

<!-- block: F07-P101 kind: item -->
## Question 1. Friction, torque and heat

A block brake: pull 200 N at 800 mm from the pivot, block at 300 mm, face 60 mm below the pivot, drum radius 200 mm, μ = 0.30. The pivot is at the left end of the lever, the block is on top of the drum and the pull acts downward at the right end. The drum turns **clockwise** at 400 rev/min.

- Friction on the block acts: toward the pivot / away from the pivot
- Friction on the drum acts: toward the pivot / away from the pivot
- Normal force: ______ N
- Braking torque: ______ N·m
- Heat rate: ______ kW

**Hints.**

1. Turning clockwise, the top of the drum moves away from the pivot.
2. Here friction fights the pull: F a = N (b + μ c).

**Feedback on common slips.**

- Block: "toward the pivot": "That is the friction on the drum. On the block, friction acts the way the drum's surface moves."
- 34.04 N·m or 567.4 N: "You took friction as helping. Clockwise, the drum drags the block away from the pivot, which eases it off."

**Short solution (after a correct answer).** Friction on the block acts away from the pivot, and on the drum toward the pivot, against its turning. N = 160 / (0.300 + 0.018) = 503.1 N; M = 0.30 × 503.1 × 0.200 = 30.19 N·m; heat rate, keeping more figures, 30.1887 × 41.888 = 1264.5 W = 1.26 kW.

For the author: marking (SSOT 3.6). N 503.14465 N (atol 0.05 N, rtol 0.01); M 30.188679 N·m (atol 0.005 N·m, rtol 0.01); heat rate 1.26454 kW (atol 0.0005 kW, rtol 0.01); the two directions marked on their own. Printed answers 503.1, 30.19 and 1.26 kW are accepted. Slip values 567.4 N, 34.04 N·m.

<!-- block: F07-P102 kind: item -->
## Question 2. The pull for a torque

A block brake must give 45 N·m. Drum radius 180 mm, μ = 0.35, pull at 600 mm, block at 250 mm, face 50 mm below the pivot. The pivot is at the left end of the lever, the block is on top of the drum and the pull acts downward at the right end.

- Pull with the drum counter-clockwise: ______ N
- Pull with the drum clockwise: ______ N

**Hints.**

1. First N = M / (μ r).
2. Counter-clockwise, friction helps: F a = N (b − μ c).

**Feedback on common slips.**

- 318.5 N for counter-clockwise: "That is the clockwise pull. Counter-clockwise, friction helps, so less pull is needed."
- 297.6 N: "You left out friction's moment about the pivot."

**Short solution (after a correct answer).** N = 45 / (0.35 × 0.180) = 714.3 N. Counter-clockwise F = 714.3 × (0.250 − 0.0175) / 0.600 = 276.8 N; clockwise F = 714.3 × (0.250 + 0.0175) / 0.600 = 318.5 N.

For the author: marking. Pulls 276.78571 N and 318.45238 N, each atol 0.05 N, rtol 0.01. Slip values 318.5 N (swapped), 297.6 N (face taken as level).

<!-- block: F07-P103 kind: item -->
## Question 3. How much does friction help?

A block brake: pull 80 N at 500 mm, block at 150 mm, face 100 mm below the pivot, drum radius 100 mm, μ = 0.40. The pivot is at the left end of the lever, the block is on top of the drum and the pull acts downward at the right end.

- With the drum turning which way does friction help? counter-clockwise / clockwise
- How many times larger is N that way than the other way? ______
- How far below the pivot would the face have to be for the brake to grip by itself? ______ mm
- A new lining has μ = 0.60. Does the brake grip by itself now? yes / no
- With the new lining, what is the braking torque with the drum turning the helping way? ______ N·m

**Hints.**

1. Friction helps when it turns the lever the same way as the pull.
2. The brake grips by itself when b − μ c is zero or less.

**Feedback on common slips.**

- "clockwise": "Clockwise, the top of the drum moves away from the pivot, and friction works against the pull."
- "yes": "b − μ c = 0.15 − 0.06 = 0.09 m, still above zero, so a pull is still needed."

**Short solution (after a correct answer).** Counter-clockwise. N = 40 / 0.11 = 363.6 N that way and 40 / 0.19 = 210.5 N the other way: 1.727 times. It grips by itself at c = b/μ = 375 mm. With μ = 0.60 it does not yet (it would at μ = 1.5), and the torque is 26.67 N·m.

For the author: marking. Ratio 1.7272727 (atol 0.0005, rtol 0.002); height 375 mm (atol 0.05 mm, rtol 0.002); torque 26.666667 N·m (atol 0.005 N·m, rtol 0.01); the two choices marked on their own. The level-face comparison (1.364) is not the question and is rejected.

<!-- block: F07-P104 kind: item -->
## Question 4. The pivot below the face

The lever of a block brake is cranked so that the pivot is 80 mm **below** the rubbing face. The pivot is still at the left end of the lever, with the block on top of the drum and the pull downward at the right end. Pull 120 N at 600 mm, block at 200 mm, drum radius 150 mm, μ = 0.30.

- With the drum turning which way does friction help now? counter-clockwise / clockwise
- Braking torque, drum clockwise: ______ N·m
- Braking torque, drum counter-clockwise: ______ N·m
- How far below the face would the pivot have to be for the brake to grip by itself? ______ mm

**Hints.**

1. Friction's line is now above the pivot, so its moment has changed sense.
2. F a = N (b − μ c) when friction helps and N (b + μ c) when it fights, with c the 80 mm between pivot and face.

**Feedback on common slips.**

- 18.41 N·m given for counter-clockwise: "With the pivot below the face, the helping direction is clockwise."

**Short solution (after a correct answer).** Clockwise helps. N = 72 / (0.200 − 0.024) = 409.1 N and M = 18.41 N·m clockwise; N = 72 / (0.200 + 0.024) = 321.4 N and M = 14.46 N·m counter-clockwise. It grips by itself when the pivot is b/μ = 666.7 mm below the face.

For the author: marking. Torques 18.409091 N·m and 14.464286 N·m (atol 0.005 N·m, rtol 0.01); distance 666.66667 mm (atol 0.05 mm, rtol 0.002); the choice on its own.

<!-- block: F07-P105 kind: item -->
## Question 5. Which end is tight?

A simple band brake: pull 150 N at 600 mm, the band's lever end 120 mm from the pivot, drum radius 250 mm, wrap 240°, μ = 0.30. The drum's surface runs in under the band at the pin end.

- Which end is tight? the pin end / the lever end
- Tight tension: ______ N
- Slack tension: ______ N
- Braking torque: ______ N·m

**Hints.**

1. The lever holds the slack end here: T₂ = F a / b.
2. T₁ = T₂ e^(μθ), with θ in radians.

**Feedback on common slips.**

- "the lever end", or 134.1 N·m: "The lever end is slack here: the band is tight where the drum runs in under it, at the pin end."
- A tension with many digits: "Change 240° to radians first."

**Short solution (after a correct answer).** T₂ = 150 × 600 / 120 = 750.0 N. θ = 4.189 rad, e^(μθ) = 3.5136, T₁ = 3.5136 × 750.0 = 2635 N. M = (2635.2 − 750.0) × 0.250 = 471.3 N·m.

For the author: marking. T₁ 2635.1892 N and T₂ 750 N (atol 0.05 N, rtol 0.01); M 471.2973 N·m (atol 0.005 N·m, rtol 0.01); the choice on its own. Slip value 134.1 N·m.

<!-- block: F07-P106 kind: item -->
## Question 6. The pull each way

A simple band brake must give 300 N·m. Drum radius 300 mm, wrap 210°, μ = 0.25, pull at 900 mm, the band's lever end 100 mm from the pivot.

- Pull when the slack end is on the lever: ______ N
- Pull when the tight end is on the lever: ______ N

**Hints.**

1. T₁ − T₂ = M / r = 1000 N, and T₁/T₂ = 2.500.
2. The lever holds the end that is fixed to it.

**Feedback on common slips.**

- 185.2 N for the slack end (or the two swapped): "With the slack end on the lever it holds T₂, so it needs the smaller pull."

**Short solution (after a correct answer).** θ = 3.665 rad, e^(μθ) = 2.500. T₂ = 1000 / 1.5000 = 666.7 N, T₁ = 1666.7 N. Slack end on the lever: 666.7 × 100 / 900 = 74.1 N. Tight end on the lever: 1666.7 × 100 / 900 = 185.2 N.

For the author: marking. Pulls 74.0732 N and 185.1843 N, each atol 0.05 N, rtol 0.01; the printed 74.1 and 185.2 are accepted.

<!-- block: F07-P107 kind: item -->
## Question 7. Torque and power from a rope brake

A rope brake: dead weight 500 N, spring balance 60 N, drum 900 mm, rope 18 mm thick, 300 rev/min.

- Torque: ______ N·m
- Power absorbed: ______ kW

**Hints.**

1. The radius to the middle of the rope is (D + d)/2.
2. P = M ω, with ω = 2π × the speed in rev/min ÷ 60.

**Feedback on common slips.**

- 6.22 kW: "Include the rope's thickness: its tension acts along its middle."
- 7.21 kW: "Use W − S, not W."
- 12.69 kW: "Use the radius, not the diameter."

**Short solution (after a correct answer).** M = (500 − 60) × (0.900 + 0.018)/2 = 440 × 0.459 = 201.96 N·m, or 202.0 N·m to one decimal. ω = 31.416 rad/s. P = 201.96 × 31.416 = 6345 W = 6.34 kW.

For the author: marking. M 201.96 N·m (atol 0.005 N·m, rtol 0.01); P 6.34476 kW (atol 0.0005 kW, rtol 0.01). Slip values 6.22, 7.21 and 12.69 kW.

<!-- block: F07-P108 kind: item -->
## Question 8. What does the dynamometer measure?

A rope brake reads 300 N on the dead weight and 40 N on the spring balance. The rope makes two turns. Drum 500 mm, rope 10 mm thick, 600 rev/min.

- μ between rope and drum: ______
- Power absorbed: ______ kW
- Does the dynamometer measure that power directly? yes / no

**Hints.**

1. W/S = e^(μθ), with θ = 2 × 2π.
2. P = (W − S)(D + d)/2 × ω.

**Feedback on common slips.**

- 1.007 for μ: "θ must be in radians: two turns are 4π."
- 0.321 for μ: "Two turns, not one."
- "yes": "It measures two forces and a speed. The power is calculated from them."

**Short solution (after a correct answer).** θ = 12.566 rad; μ = ln(7.5)/12.566 = 0.160. M = 260 × 0.255 = 66.3 N·m; ω = 62.83 rad/s; P = 4.17 kW. It does not measure the power directly: it measures two forces and the speed, and the power is worked out.

For the author: marking. μ 0.160341 (atol 0.0005, rtol 0.005); P 4.16575 kW (atol 0.0005 kW, rtol 0.01); the choice on its own. Slip values 1.007 and 0.321.

<!-- section: F07-summary route: summary -->
# Recap

<!-- block: F07-summary kind: recap -->
## Recap

**The one idea.** Find which way the drum's surface moves. Friction drags the block or the band that way. Whether that helps the lever or fights it decides how hard you must pull.

**Formulas and when they hold.**

| Quantity | Formula | Holds when |
|---|---|---|
| Block brake, lever balance | F a = N (b − μ c) when friction helps; F a = N (b + μ c) when it fights | a short block, treated as touching the drum at one point, with one push N; c is the distance between the pivot and the rubbing face |
| Block brake, braking torque | M = μ N r | against the rotation |
| Grips by itself | b ≤ μ c, on the helping side | of the brakes here, only the block brake |
| Simple band brake | T₁/T₂ = e^(μθ); M = (T₁ − T₂) r; F a = (tension at the lever end) × b | one end of the band at the pivot; while the drum turns under the band, or at the point of slipping; tight where the drum runs in; θ in radians; never grips by itself (a differential band brake, not covered here, can) |
| Rope brake | M = (W − S)(D + d)/2 | the two readings are given; the rope's tension acts along its middle |
| Grip of the rope | W/S = e^(μθ) | the rope slipping on the turning drum |
| Heat rate | P = M ω | all the power becomes heat; nothing is said about temperature |

**What this leaves out.** One coefficient of friction, the same at rest and sliding. A short block that touches the drum at one point. A band and a rope with no mass and no stiffness. The thickness of the band, which is left out of the radius. The weight of the lever and the band. Temperature, wear, strength and safety. The coefficients of friction are round numbers for teaching.

**Wrong ideas, put right.**

- "A brake works equally well both ways." Only if friction has no moment about the pivot.
- "Friction on the block acts against the drum's turning." That is the friction on the drum. On the block it acts the way the drum's surface goes.
- "A brake that helps itself is always better." Too much help, and it jams.
- "The tight side of a band is the side on the lever." It is the side where the drum runs in under the band.
- "A dynamometer measures power." It measures forces and a speed; you work out the power.

**Where next.** *Chain drives*: a chain gives up friction altogether and grips with teeth. To see where the ratio e^(μθ) comes from, go back to *Belt tension and power*. Heat at a rubbing face appears again in *Friction clutches*.

For the author: links by title with their true publication status; the formula table and the one idea make the printable sheet.
