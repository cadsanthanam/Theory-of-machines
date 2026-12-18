# Chapter 2 SSOT: Kinematics, velocity and acceleration (K01 to K07)

Revision 0.1 | 18 December 2026 | Status: **draft, proposed for owner approval. It authorises no code, asset, dependency, release, pilot or topic start, and it changes nothing in the master until the owner adopts AM-K1 in a master revision** | Baseline: master revision 0.11 (16 December 2026); this branch is based on `development` at `86cbdc5`; Chapter 1 SSOT revision 0.22 is the pattern. No lecture notes or textbook were read for this file.

Companion: [MASTER_PLAN.md](MASTER_PLAN.md), draft 1.7, explains the reasoning, the outside reviews, the numbers and the build sequence. This file states the rules. [OUTSIDE_REVIEW_PROMPT.md](OUTSIDE_REVIEW_PROMPT.md) is the brief that collected the outside suggestions. The reference calculation is `reference/ch02_reference.py`.

## 0. Authority and how to read this file

**C0.1 Status.** The owner decided on 18 December 2026 that Chapter 2 is the Kinematics family K01 to K07 (KD-1), that its Plant visit is a bench of bare mechanisms with no whole machines (KD-2, KD-8), that the learning-friendliness rules of 3.6 are adopted (KD-12) and, on the decision card of 15:47 UTC ("Accept all six"), KD-3, KD-5, KD-6, KD-7, KD-8 and KD-13 (section 9). Those decisions settle what this file proposes; the file itself is not yet approved. Every gate of master Q1 to Q4 and `docs/STATUS.md` stays binding.

**C0.2 Authority.** Master P2, as amended by AM-01 (master revision 0.10), allows one optional chapter SSOT per topic family at `chapters/<ID>-<slug>/SSOT.md`. This file is that document for the Kinematics family. Precedence if approved: master, then this file, then the topic SSOT. A lower level may narrow a higher rule and may not contradict it. Where this file would contradict the master, the conflict is listed in section 8 and the master wins until amended.

**C0.3 Ownership split.** This file owns what is common to K01 to K07: the rules of section 3, the shared parts of section 4, the topic and station registers of sections 2 and 5, the quality bar of section 6, the evidence rules and the chapter sequencing. Topic SSOTs own their equations, model scope, exact content, tasks, problems, fixtures and tolerances. The registers allocate and constrain; they are not topic content. No scientific primitive is specified twice: each equation set has one owner (3.5, KM1).

**C0.4 Reading references.** The rule text in section 3 is mirrored word for word from section 4 of the companion plan at draft 1.7 (the same text, headings renumbered 4.n to 3.n). A reference in it to a decision or item (KD-n, FK-n), to a section of the plan ("13.4", "7.2", "section 8", "heading 8"), or to a clause of the Chapter 1 SSOT (N, X, V, PV) means the plan's or the Chapter 1 SSOT's own section. The decisions and faculty items are repeated in sections 7 and 9 of this file so that their numbers resolve here. From approval this file governs and the plan is amended to match; until then, if the two differ, the plan is the one to correct.

**C0.5 Evidence tags.**

| Tag | Meaning |
|---|---|
| `[Repo]` | Read directly in this repository at the baseline above |
| `[Derived]` | Computed with the reference script, which shares no code with the application, and cross-checked by a second method (differences 3.5e-9 for velocities and 6.9e-7 for accelerations, relative) |
| `[Run]` | Executed during this work and the result recorded |
| `[Memory]` | A teaching statement recalled by the author, with no source opened; needs faculty review |
| `[New]` | Proposed in this chapter's design work; in no source |

**C0.6 No fabricated content.** No learner-facing sentence in section 3 or in the plan's station tables may be released while it carries `[Memory]` or `[New]` without the source and faculty disposition required by master L4 and Q4. An agent may not invent a source, an approval, a typical machine dimension or a textbook name.

## 1. Scope

**C1.1 In scope.** Seven topics: K01 relative velocity (four-bar), K02 slider-crank velocity, K03 compound linkage velocity, K04 instantaneous centres, K05 four-bar acceleration, K06 slider-crank acceleration, K07 Coriolis acceleration. Each has the seven destinations of the Chapter 1 pattern (Overview, Concepts, Experiment, Plant visit, Solved problems, Assessment, Recap; KN1) and one Plant visit station on the strobe bench.

**C1.2 Out of scope.** Forces, loads, torques, power and anything that depends on mass (Dynamics, D family); gears, cams, friction and drives; any whole machine in the Plant visit (KD-2); a pin-jointed six-bar (plan finding G-07, faculty item FK-3); sound, photographs and narration.

**C1.3 Build state.** Nothing in this chapter is built. The repository holds seven starter topic SSOTs (K01 to K07), each marked draft, with a section 7 that points to the plan. No gate is lifted by this file.

## 2. Topic register

| No. | ID | Title | Prerequisites | Rig on the strobe bench | Declared speed | The one idea |
|---|---|---|---|---|---|---|
| 2.1 | K01 | Relative velocity: four-bar | M03 | Four-bar rig | 10 rad/s | A point on a turning link moves at right angles to the link; the three velocities close a triangle |
| 2.2 | K02 | Slider-crank velocity | M04, K01 | Slider-crank rig | 100 rad/s | The piston stops at both ends and is fastest just before the quarter turn |
| 2.3 | K03 | Compound linkage velocity | M05, K01, K02 | Crank and slotted lever rig | 30 rev/min | Speed is passed from link to link; at a sliding joint only the part across the slot is passed on |
| 2.4 | K04 | Instantaneous centres | M02, M03, K01 (build also waits on K02 for the slider-crank case) | Wheel on a track, then the slider-crank and four-bar rigs | wheel centre 1.00 m/s (10 rad/s); slider-crank 100 rad/s; four-bar 10 rad/s | At any instant a moving link turns about one point; one crossing point gives a speed ratio |
| 2.5 | K05 | Four-bar acceleration | M03, K01 | Four-bar rig (the same) | 10 rad/s | Acceleration has a part toward the pivot and a part along the path |
| 2.6 | K06 | Slider-crank acceleration | M04, K02 | Slider-crank rig (the same) | 100 rad/s | Greatest at the ends of the stroke, and not the same at the two ends |
| 2.7 | K07 | Coriolis acceleration | K03, K05 (KD-6; stated in the K07 topic SSOT, revision 0.2) | Slotted arm over a witness plate | arm 2 rad/s, block sliding 0.50 m/s | It appears only when a point slides along a turning link: 2 x angular speed x sliding speed, across the slot |

Display numbers 2.1 to 2.7 are labels; stable IDs stay K01 to K07 (KN3). Prerequisites are those of the plan's section 6, the starters' wording where they differ is noted in the row, and exact API edges still need review (master S-series). Build order is K01, K02, K05, K06, K04, K03, K07 (section 10).

## 3. Chapter rules

The text below is the rule text of the companion plan, section 4, unchanged except for the numbering (C0.4).

### 3.1 Structure

**KN1. Same structure as Chapter 1.** Chapter 1 SSOT clauses N1 to N8 (seven destinations, routes, labels, section bar, free movement, cross-links, chapter level, no placeholder tab), X1 to X10 (clutter budget, one vocabulary, one model, safe exploration, optional unmarked guess, progress, no scores, paused entry, equivalent input, wording), V1 to V8 (Experiment anatomy) and PV1 to PV15 (Plant visit, fallback ladder, asset rules, teaching loop) apply to K01 to K07, with only the changes listed in 4.2 to 4.5.

**KN2. Routes.** `#/lab/K0x/<section>` as today; Plant visit at `#/lab/K0x/experiment?sub=plant`; chapter page at `#/chapter/K` (the pattern of Chapter 1 SSOT amendment AM-17). The 52-topic and 312-route counts do not change.

**KN3. Order.** Display order K01 to K07. Build order follows master Q3 (section 8).

### 3.2 Vectors (new)

**KV1. Five arrow kinds, each told apart by its head, its line, a mark and a letter as well as its colour** (master U6: colour is never the only cue). The table is the first review's, adopted as the proposal.

| Kind | Letter | Head and line | Where it starts; mark | Colour proposed | Used in |
|---|---|---|---|---|---|
| Velocity | v | One solid head, solid thick line | At the point (from the pole o in a diagram) | Blue `#0072B2` | K01 to K04; K05 to K07 beside the acceleration |
| Acceleration, whole | a | Double head, solid thick line | At the point (from the pole o') | Vermilion `#D55E00` | K05 to K07 |
| Acceleration toward the pivot (normal) | a_n | Double head, long dashes | Along the link, toward the pivot | Bluish green `#009E73` | K05 to K07 |
| Acceleration along the path (tangential) | a_t | Double head, dotted | At right angles to the link; a square corner mark | Orange `#E69F00` | K05 to K07 |
| Coriolis part | a_c | Double head with a ring at its start, solid | At right angles to the slot; a square corner mark and a turn-and-slide badge | Reddish purple `#CC79A7` | K07 |
| Strobe dots and the peak-hold flag | none | Dots; a flag or a dashed outline for a held position | Stamped on the bedplate or rail | Pale slate | All stations |

The sliding velocity and sliding acceleration of K03 and K07 use the velocity and tangential patterns with the letter s. The five colours are the review's choice of a palette made for colour-blind readers `[the hex values are as the review gave them and were not checked against a source]`; they become design tokens under master U3 and are accepted only if they pass the contrast check in both themes and on the dark bedplate. **Small arrows:** if an arrow would be shorter than 8 px on the screen it is replaced by a small chip with its value; the scale is never changed to make it visible.

**KV2. Fixed scale.** Each activity and each station has one velocity scale and one acceleration scale, chosen so that the longest arrow over the full cycle of every case offered there is 30 percent of the shorter side of the stage. The scale is printed as a bar with its value (for example "0.1 m/s"). It does not change when the learner picks a what-if; that is how "twice the speed" visibly doubles every arrow.

**KV3. Position.** An arrow starts at the point it describes and moves with it. A zero vector is drawn as a ring at the point with the text "0", never as nothing.

**KV4. Collect the arrows.** The move from mechanism to diagram is a pure translation, 600 ms, replaced by a cut under reduced motion. Lengths and directions do not change during it. Two placements are used and are never mixed up (13.4): the velocities of points measured from the frame (v_A, v_B) go to **one start point**, the pole o; a relative velocity (v_BA) is **not** taken to the pole: it is the side that joins the head of v_A to the head of v_B, so that o-a, a-b, o-b reads v_B = v_A + v_BA head to tail. The same holds for acceleration diagrams. The diagram's sides keep the colours and letters of the arrows they came from.

**KV5. Declared speed.** Every preset states one constant input speed. Arrows show the velocity and acceleration the point has **at that speed in the present position**. They do not depend on how fast the learner drags the crank, and Play is slowed for viewing; the text beside the scale bar says so ("Shown for a crank speed of 10 rad/s"). This keeps Chapter 1 rule V5 (a manual drag is not a timing measurement). **Two modes, always named on screen** (first review): while the learner drags or steps, a badge reads "Stopped view at a steady 10 rad/s" (with the rig's own speed); while Run plays, it reads the slow-motion factor. Factors: slider-crank 1/20 (at 100 rad/s a 30 frames per second screen would otherwise advance 191° of crank per frame `[Derived]`), four-bar 1/5 and slotted arm 1/5 `[New]`, crank and slotted lever real time (one turn in 2 s). The instruction line says once: "Move the crank to choose its position. The running speed stays fixed."

**KV6. Sign convention `K-xy-ccw-v1`.** x to the right, y up, angles and angular rates counter-clockwise positive, SI units in the model. Learner sentences give sizes with direction in words ("toward the crank shaft", "clockwise"), not signed numbers. Signed values appear only in More and in Solved problems. **Assembly and zero of each preset** (both reviews asked for this; the first asked for the textbook assembly).

- *Four-bar, chapter convention from draft 1.4, all tables from draft 1.5:* crank pivot O2 at the origin, rocker pivot O4 at (80, 0) mm, the **open assembly with B above the frame line**, crank angle from the line O2 to O4, counter-clockwise. This is the figure a student draws on paper `[Memory]`. The M03 model takes the assembly as an input (`branch: 1 | -1`, `topics/M03-four-bar/model.ts` `[Repo]`), so no model change is needed. In it the rocker end stops at 48.19° (crank and coupler extended) and 240.00° (folded) and is fastest at 354.52° `[Derived]`.
- *The Chapter 1 beam engine* (station 3 and its model input, `branch: -1` in `topics/M03-four-bar/station.ts` `[Repo]`) shows the same linkage in the mirror assembly, B below the frame line. Every table of this plan is in the open assembly from draft 1.5 (reference script, `branch=+1`). To compare with Chapter 1 or with drafts 1.0 to 1.4 of this plan: the crank angle there is **360° minus** the angle here; every size is the same; the signs of ω3 and ω4 are the same; the signs of α3 and α4 are reversed `[Derived at 30°, 140° and 300°]`. So the mirror stops 120.00° and 311.81° are the open 240.00° and 48.19°.
- *Slider-crank:* crank angle from the position with crank and rod in one line and the slider farthest from the crank, counter-clockwise. The two ends of the stroke are named for what is seen: **extended stop** (0°) and **folded stop** (180°). The first review states that the textbooks used in India name the extended stop the inner dead centre and the folded stop the outer dead centre, the opposite of the wording in this plan's prompt; no textbook was opened here, so the textbook names are not printed anywhere until faculty confirm them (FK-7).
- *Crank and slotted lever* (M05 convention `[Repo]`): lever pivot O at the origin, crank centre at (0, 200) mm, crank angle from +x counter-clockwise, L = 180 mm is the distance from the lever pivot to the rod pin and **not** the length of the lever, the ram pin moves on the horizontal line 180 mm above O, and the rod lies to the right.

**KV7. Rounding.** Speeds in m/s to two decimals. Accelerations in m/s² to three significant figures below 1000 and to the whole number from 1000 up. Angular speeds in rad/s to two decimals. Angular accelerations in rad/s² to three significant figures. Angles to whole degrees in sentences and one decimal in More. Ratios to two decimals. The before-and-after velocity pair of KS2 shows its two speeds, their change and the time to three significant figures, because they are small by design. Every displayed number is formatted from the model's value at display time; no sentence contains a typed-in result.

**KV8. Numbers on entry and in the outcome line (the X1 exception).** X1 allows "an explicitly justified essential value" and says an entry state shows no numbers by default. Justified here, and no more: (1) **on entry** at most two figures with units: the declared input speed of the rig (KV5, which says it must be on screen), and where the station's question compares with a reference, that one reference value (2.2: the crank pin's 4.00 m/s). Etched scales and printed scale values belong to the bedplate and are not counted. The slow-motion factor shows while Run plays, not on entry. (2) **In the outcome line** at most two quantities, counted as KF3 says. Everything else (tables, equations, other points) stays in More or behind Why?. Draft 1.5's seven outcome lines did not meet this and are rewritten in draft 1.6.

**KV9. Singular positions.** Where the rate equations have no unique solution (the 2 x 2 system's determinant is zero), no arrow is invented: the model returns `singular`, the arrows of the affected link are hidden, and one sentence says why. None of the presets in section 6 reaches such a position `[Derived]`; the rule covers later cases.

### 3.3 Constructions (master L3 applied)

**KC1. Where.** Experiment activity 3 of K01 and K05, and activity 2 of K04 with the one tool it needs (unmarked, free retry). Solved problems of K01, K02, K03, K05, K06, K07 (guided, with feedback per step). Assessment (marked on geometry).

**KC2. Tools, and no others.** Draw a vector of known size and direction from a point. Draw a line through a point parallel to, or at right angles to, a chosen link. Mark the crossing of two lines. Measure a side. Undo and redo. Each tool has a keyboard and form equivalent: choose the start point, choose "parallel to" or "at right angles to" and the link from lists, type a length.

**KC3. One step at a time.** The construction offers the next step's tool only. A wrong choice of direction is not corrected silently: the line is drawn as chosen, the triangle fails to close or closes at the wrong point, and the comparison with the model shows by how much.

**KC4. Marking rule (Assessment only).** A direction is accepted within 2°. A length is accepted within 3 percent of the largest vector of the diagram. A measured answer is accepted within 5 percent; a calculated answer within 2 percent. Geometry is marked, never pixels.

### 3.4 Stations (changes to PV1 to PV15)

**KS1. Strobe bench: one bare rig per mechanism** (owner decisions KD-2 and 15:09 UTC; first review). A K station shows one basic mechanism alone on a dark bedplate with an etched millimetre scale: its links, pins, slide and frame, and nothing that belongs to a machine (no casing, flywheel, tool, motor housing or room) and nothing that looks like an instrument (no dial, screen, cabinet or wiring). Five rigs serve the seven topics, so a rig met once is recognised when it returns:

| Rig | Dimensions | Used by |
|---|---|---|
| Four-bar | 30 / 60 / 70 / 80 mm, open assembly (KV6) | 2.1, 2.5, 2.4 (third card) |
| Slider-crank | crank 40, rod 140 mm | 2.2, 2.6, 2.4 (second card) |
| Crank and slotted lever | 200 / 100 / 180 / 270 mm; slotted bar 340 mm with the slot from 80 to 320 mm; rod pin on a boss in the rear plane (FK-12) | 2.3 |
| Wheel on a track | radius 100 mm | 2.4 (entry) |
| Slotted arm over a witness plate | arm 350 mm; block from 50 to 300 mm | 2.7 |

**KS2. The marks.** Built in code, stamped on the bedplate or rail. Each station has one main mark.

| Mark | What it is | Truth rule |
|---|---|---|
| Strobe dots | A dot left at a chosen point at equal times: every 0.02 s on the four-bar, 0.002 s on the slider-crank, 1/12 s on the slotted lever, 0.05 s on the slotted arm | Positions are the model's at t = k Δt at the declared speed, never taken from the frame clock or the learner's hand (KV5). All marked points of a rig use the same instants. At twice the speed the gaps double. The slotted lever uses 1/12 s (15° of crank) instead of the review's 0.05 s so that the two strokes show whole counts, 16 gaps and 8 `[Derived]` |
| Peak-hold flag | A flag on the rail, or a dashed outline of the rig, at the place where a quantity was largest | It is locked until the learner has seen the guess (first review: no scrubbing to the answer first). Part way through it shows the largest value **seen so far** and says so; when the sweep is complete it moves to the model's maximum (KM2). A value sampled from frames is never printed as the exact result (second review) |
| Velocity pair | The velocity of one point shortly before and shortly after a stop, brought to one start point, with the arrow from the first head to the second: the change of velocity (second review) | The two instants are 5° of crank each side of the stop. The sentence gives the change and the time to three significant figures, their quotient to two with the word "about", and then the model's own value. The quotient is never passed off as the exact value |
| Construction lines and the Test Pin (2.4) | Dotted lines at right angles to two velocity arrows, extended to their crossing; a brass pin the learner places; arcs centred on the pin laid over the short traces of the marked points | If the two lines are parallel the crossing is infinitely far away: a marker at the edge of the stage and one sentence say so |
| Chalk trace (2.7) | The path of the block on the fixed plate, with its strobe dots | It is the model's path. It is never said to "show" the Coriolis part: a locked block traces a curve too (13.6) |
| Zero ring | A ring with "0" where a quantity is zero (KV3) | From the model's roots, not from a threshold on screen |

The marks are annotations, not parts of the rig, so R3 (real part shapes) does not apply to them. At most one kind of arrow is on the rig when the action starts (KV1), and a second appears only as a result.

**KS3. Loop.** PV15 without change (its learner-facing form, the aids around it and the sentence limits are KF1 to KF8, KF12 and KF3 in 4.6): one question on arrival, an optional unmarked guess from three options, one hands-on action, one outcome line from the model, a reason with the equation on request, and a "What did you learn" line after the station's cases. The learner must be able to finish the visit without opening an equation. The station is labelled "Optional, about 2 minutes" on its tab (first review: seven tabs for each of seven topics tire a learner who studies alone).

**KS4. Truthfulness (PV14 extended).** The stations of this chapter show speeds and accelerations of an ideal rigid model at a declared constant input speed. They state no force, load, stress, power, wear or comfort, and use no word that implies one ("leverage", "push", "pull", "whip"). An acceleration may be compared with standard gravity (9.80665 m/s²) as a size only, and only in More.

**KS5. Without 3D, and 2D first.** The Poster rung is the same rig drawn flat in its front view, with the same dots, flag, arrows, question, guess, cases and outcome. Every station is complete there. It is built and tested **before** the 3D rig of the same station (second review; decision KD-9), so the learning is settled before any part is modelled.

**KS6. Cases.** At most three what-if cards per station (X1). A card either jumps the rig to a named position or changes one thing.

**KS7. Locked camera, two fixed views.** There is no orbit and no zoom on a K station, and no "Look around" (a change to the Chapter 1 stations' PV rule, for this chapter only). **Front view** is the default: square to the plane of motion, so that every length, arrow and dot gap is true to the printed scale. **Tilt view** is one toggle to a fixed view 12° off the axis with slight perspective, to see the stacked planes of the links and how they clear each other; while it is on, arrows and the scale bar are hidden. Station 2.4 has no Tilt view (first review: a tilted view puts line crossings in the wrong place). The first review makes the tilted view the default; the front view is the default here because a view 12° off axis shortens a length lying across the tilt by 2.2 percent before perspective is added `[Derived: 1 - cos 12°]`, and the lesson of 2.2 is a difference of 4.0 percent (second review: measure only in an aligned view).

**KS8. One kit of machined parts** (first review; R3 applied to a rig). Every rig is assembled from the same six parts, built in code from profiles (the method of `topics/M05-quick-return-mechanisms/geometry.ts` `[Repo]`: bevelled extrusions and lathed pins): a bevelled link with bossed ends; a stepped pin with its retaining clip; a milled slotted bar; a bronze slider block; a guide rail; the bedplate with its etched scale. Station 2.4 adds a spoked wheel and a track. Links that cross lie on separate planes on stepped pins, so no part passes through another. Edges are chamfered and bushings are a second metal, because flat extrusions read as the boxes and cylinders that were rejected. Lighting is one small studio environment; whether it can be generated in code or must be the existing studio file is settled, with its size, in CK-4. A rig adds no casting, texture or room file. Marked points carry a disc with a letter.

**KS9. Carry the position over.** "Continue to Experiment" opens the Experiment of the same topic with the same linkage at the same crank angle. A station that reuses a rig opens with the earlier station's finding still marked: 2.5 opens just before the stop found in 2.1, and 2.6 keeps the peak-hold flag of 2.2 (second review).

**KS10. On a phone** (first review). The stage is at most half the height of the screen. Run and the two step buttons are at least 44 px and sit directly under the stage. Only the highlighted handle takes a drag; a touch anywhere else on the stage scrolls the page. The entry screen uses plain words ("rod slant", "turn centre", "the same spot on both links"); examination terms appear beside the plain word only after FK-15 (KF11).

### 3.5 Models

**KM1. One owner per equation set** (master P2, A3).

| Owner | Owns | Consumes (public API only) |
|---|---|---|
| K01 | Four-bar velocities: ω3, ω4, point velocities, velocity image | M03 `queryAt` |
| K02 | Slider-crank velocities: piston velocity, rod angular velocity, rubbing speeds | M04 `queryAt` |
| K03 | Slotted-lever velocities: sliding and across-slot parts, lever and rod angular velocity, ram velocity | M05 `cslRun`, `cslPose` |
| K04 | Centres: location by inspection and by the three-centres rule, ratios | M03, M04, M07 poses; K01 and K02 for cross-checks in tests only |
| K05 | Four-bar accelerations | K01 |
| K06 | Slider-crank accelerations, exact and short formula | K02 |
| K07 | Slotted-lever accelerations including the Coriolis part; the plain turning arm | K03 |

The graph is acyclic. No K model recomputes a position: each calls the M model and differentiates in closed form. No renderer, sentence or marking rule computes a rate.

**KM2. Closed form only.** Every rate is the solution of a 2 x 2 linear system or an explicit formula. No numerical differentiation, root search or time stepping runs in the application. Peak values over a turn are found on a fixed grid of 3600 crank positions followed by a golden-section refinement, bounded at 200 iterations, computed once per case and cached.

**KM3. Fixtures.** Each topic's `tests/reference.json` is cut from `reference/ch02_reference_output.txt`, which was produced without the application's code (master: "never derive fixtures from eventual production model"). Model tests compare against it at 1 x 10⁻⁹ relative to the natural scale (r ω for velocities, r ω² for accelerations).

### 3.6 Learning-friendliness rules (draft 1.6)

X1 (the Chapter 1 clutter budget) is read here as limits on the entry state only ("testable entry-state defaults"); every aid below either appears after the action, sits in More, or is static text, so that the entry state keeps one mechanism, one handle, one instruction sentence, five controls, no tour, no pop-up and nothing moving. Owner request, 18 December 2026, 15:33 UTC: enhancements to the visualisation and the lab visits so that they are intuitive and easy even for a slow learner, less cluttered and visually rich. The plan's seven station tables were read the way a first-time, slow learner would meet them, and the counts in 13.8 were taken. They show that the tables of draft 1.5 broke the plan's own number rule and carried more text than one screen can take. The rules below answer each finding. All are `[New]` proposals; the general advice behind them (less text, one thing at a time, words next to the thing they describe) is recalled from learning-design guidance and no source was opened here `[Memory]`. None is tested with students. They apply equally to the 2D Poster rung (KS5), where KF9 is replaced by flat shading.

| Rule | The problem it fixes | What it says |
|---|---|---|
| **KF1. Read the dots, on request, and in the first caption.** | All seven stations rest on reading the gaps between dots as speed, and nothing teaches it. X1 allows no tour, pop-up tip or movement on entry, so the lesson cannot open by itself | The first time dots appear in the chapter (after the action at station 2.1), the caption reads "Each dot is where the point was at one flash. Wide gaps: fast. Close gaps: slow." and carries a "Show me" link. The learner starts the demonstration: a ball on a rail leaves a dot at equal times. Even gaps: steady. Widening gaps: speeding up. Crowding gaps: slowing. One dot on another: stopped. "How to read the dots" is also in More on every station. It uses the kit's own dot mark and adds no file |
| **KF2. Name the parts on sight.** | The questions say crank, coupler, rocker, slider, frame and slot; a newcomer may not know which part is which | Each rig shows its part names as small labels with leader lines until the first action, and a Names button keeps them available. The names are those of Chapter 1 |
| **KF3. Words first, numbers second, short sentences.** | Six of the seven outcome lines of draft 1.5 carried three to eight quantities against the limit of two (KV8), ran to two or three sentences against X1's one, and the longest sentence had 31 words | The outcome line is **one sentence** (X1) of at most 25 words with at most two quantities (a figure with a unit, or a multiplier word such as half, twice, three times; "zero" and "no" are not counted). A **Why?** tap opens the reasons and the other numbers. No learner sentence on a station (question, outcome, Why?, learned line) is longer than 25 words. Enforced by a string test (Q13). The seven outcome lines are rewritten in this draft and each has a Why? row |
| **KF4. One caption at a time, beside what it describes.** | The "What appears" rows run to 73 to 139 words per station, with several marks to take in at once | Each step is one short caption with a leader line to its mark, shown alone. Run pauses by itself at each of at most three key moments, and the same button, now reading Go on, continues. Five kinds of mark are counted: dots and ticks, arrows, position marks (flags, outlines, stop marks, zero rings), bars, and lines (construction lines, chalk, painted arcs). At most one new kind appears per step; only the newest kind and the one before it are at full strength, older kinds fade to 40 percent and return on a tap; a Clear marks button removes them all. The rows of the seven tables are the content of the steps; their grouping into captions is done in each station's slice e |
| **KF5. Look here, and a short hint ladder.** | After a run a slow learner may not see which gap, arrow or flag is the point | After the action a ring marks the one place the question is about (a static ring under reduced motion). If nothing has been done for 15 seconds a Hint button appears: hint 1 says where to look; hint 2 pulses the handle and says what to do. Nothing is marked and nothing is lost by asking |
| **KF6. Replay slowly.** | The key moment goes by once, in a run of two seconds or less | After the first run a Replay at quarter speed and a time slider appear; the marks build up as the slider moves. Under reduced motion the replay moves in steps |
| **KF7. Say where we are.** | A learner may not know what to do next or whether it counts | Four labelled dots under the stage, the loop of KS3 in plain words: Guess (not marked), Try, Look, Remember, with the current one lit. The label "not marked" replaces any extra sentence on entry (X1 allows one instruction) |
| **KF8. The same picture means the same thing, and words carry the picture.** | Colour alone is not a cue (master U6) and a caption that says "the flag" does not point at a flag | Each kind of mark keeps its colour and shape on every station and in the Experiment (KV1). A word in a caption that names a mark carries that mark's small picture inline (the flag, the dots, the speed arrow) |
| **KF9. Richness without files.** | Flat code-built shapes read as boxes (risk in section 10) and the three planes of links are invisible in the front view | Soft contact shadows on the bedplate; the three planes of links tinted a little, the front plane lightest, so their order reads in the front view; steel against bronze for pins and blocks; highlights on the bevels. All generated in code; no texture or model file is added. The shadows are the first thing cut if the frame floor fails: CK-4 prints the frame time with and without them |
| **KF10. One everyday line.** | A rig with nothing around it can feel abstract | One sentence in More, "Where it is used", names a Chapter 1 machine that uses the mechanism, with a link to its station: 2.1 and 2.5 the beam engine, 2.2 and 2.6 the engine, 2.3 and 2.7 the shaper, 2.4 a wheel rolling on a road. No photographs: the repository bars uncleared figures (AGENTS rule 5). Code-drawn icons only. The whole machines stay out of the Plant visit itself (KD-2) |
| **KF11. Plain words, defined on tap.** | Terms such as extended stop, coupler, flash or Coriolis are new, and a second-language reader may stop at them | Each new term is underlined at first use and opens a one-sentence plain definition with a small picture. A chapter glossary in More lists them. An examination term appears beside the plain word only after FK-15 names the textbook |
| **KF12. The same controls in the same place.** | A learner who hunts for the buttons is not reading the picture. X1 limits persistent controls on entry to five, with Next and More counted | On entry one control strip under the stage on every station and device: Run/Pause, Step back, Step forward, Reset, More (five), each at least 44 px and never moving between stations. Everything else comes **after the action** or sits **in More**: Continue to Experiment (Next) with the outcome line; Replay, the time slider and Clear marks after the first run (KF4, KF6); the Hint link inside the instruction line after 15 seconds (KF5); Names, Tilt view and How to read the dots in More. Proposed minimum sizes, not measured: text 16 px, dots 8 px across, arrow lines 3 px, letter discs 20 px. They are checked on the reference devices (X-4) and with the students (KD-5) |
| **KF13. A hint ladder for the constructions (KC3).** | The construction is the hardest step of the chapter for a slow learner | In the Experiment and in Solved problems each construction step has three hints on request: say the step in plain words; highlight the tool and the link to use; show the correct line faint. Using them costs nothing in the Experiment. Assessment offers none |

## 4. Shared parts to build once

| Part | Where | What it accepts | Used by | Notes |
|---|---|---|---|---|
| Arrow kit (2D) | `src/shared/vectors/` | Start point, vector, kind, scale. No physics | All seven Experiments, all Poster rungs | SVG. Includes the scale bar, the zero ring, the hold mark and Collect the arrows (KV2 to KV4) |
| Diagram view | `src/shared/vectors/` | A list of vectors with head-to-tail order | K01, K02, K03, K05, K06, K07 | Read-only polygon made by Collect the arrows |
| Construction kit | `src/shared/construction/` | Points, links, allowed tools, target geometry | K01, K02, K03, K05, K06, K07 | Master L3; KC1 to KC4. Master W4 already assigns this to K01 |
| Strobe bench kit | `src/shared/plant/bench/` | Link profiles and pin centres from the model; the marks of KS2 as point lists | All seven stations and their Poster rungs | The six part builders and the wheel (KS8); the front and tilt views (KS7); strobe dots, peak-hold flag, velocity pair, construction lines and Test Pin, chalk trace, zero ring (KS2), drawn as an SVG layer over the front view where possible so that 2D and 3D share one drawing. No new dependency: `three` and React Three Fiber as installed |
| Kinematic session | Topic-local stores first; extract only on real reuse (master A3) | Case, crank angle, declared speed | Each topic | Shares case and angle between Experiment and station (N6), as `engineSession` does today |

No new npm dependency is proposed anywhere in this plan.

## 5. Station register

One station per topic on the strobe bench (KS1). The learner-facing text of each station (entry state, steps, outcome line, Why?, cases, learned line, numbers) is in the plan, heading 8 of each topic, and moves into the topic SSOT in build slice a. The register fixes only what the rules of section 3 need to be tested.

| Station | The learner's question | Main mark | The one action |
|---|---|---|---|
| 2.1 (K01) | The crank turns at a steady speed. Does the rocker end move at that same steady speed? | Strobe dots at A and B, one arrow on each | Run one turn, or drag the crank pin once round |
| 2.2 (K02) | Where along the stroke does the slider move fastest, and can it ever beat the crank pin? | Strobe ticks, the peak-hold flag, one arrow | Run a half turn, or drag the crank pin from the extended to the folded stop |
| 2.3 (K03) | The crank turns at one steady speed. Does the ram come back faster than it goes out, and how many times faster? | Solid and hollow ticks on the rail, the painted crank ring, two top-speed markers | Run one full cycle, or drag the crank pin once round |
| 2.4 (K04) | About which point is a moving part turning at this exact instant, even if there is no pin there? | Four target dots, two dotted lines, the Test Pin with its arcs | Drag the Test Pin onto the point thought to be still, then Nudge |
| 2.5 (K05) | The rocker end stops for an instant. Is its acceleration zero there? | Dots closing up at the stop, the velocity pair, one acceleration arrow | Step across the stop, or drag the crank pin from 38° to 58° |
| 2.6 (K06) | Where along the stroke is the slider's acceleration greatest: at the fastest point, or at the stops? | Twin velocity and acceleration bars, flags at the stops, a zero ring | Run one full turn, or drag the crank pin from 0° to 180° |
| 2.7 (K07) | When does the block get an extra acceleration across the arm, and which way does it point? | The chalk spiral with dots, one Coriolis arrow | Run the sweep, or move the time slider from 0 to 0.50 s |

Every station: the Poster rung is built first (KS5); entry state per X1 and KV8; outcome line one sentence of at most 25 words with at most two quantities (KF3); at most three what-if cards (KS6).

## 6. Quality bar: when a topic and a station are done

A K topic is done only when every line holds, with the evidence recorded in the pull request.

A K topic is done only when every line holds, with the evidence recorded in the pull request.

| # | Check | How it is shown |
|---|---|---|
| Q1 | All six sections are written; no "not written yet" | e2e visits each section |
| Q2 | Entry state meets X1: one mechanism, one highlighted handle, one instruction sentence, the five controls of KF12, at most two figures with units (KV8), no tour or pop-up, nothing moving | Automated count test, as M01's |
| Q3 | Every sentence is true for every case it can appear in | Unit test enumerates cases and compares each number with the model; the lesson of Chapter 1 audit A-01 |
| Q4 | Every model output matches the independent fixtures | 10⁻⁹ relative (KM3) |
| Q5 | Arrows are faithful: direction within 0.5°, length within 1 px of the printed scale, fixed scale across what-ifs | Unit and e2e |
| Q6 | Every drag has a button or keyboard route; targets at least 44 px; outcome and learned lines are `role="status"`; axe clean in both themes at three widths | Accessibility sweep extended to all seven stations |
| Q7 | Complete without 3D: the Poster rung asks the same question and reaches the same outcome | e2e with WebGL disabled |
| Q8 | No force, load or power wording (KS4) | String test over the topic's sentences |
| Q9 | Station transfer and station code size printed; within 2 MiB | `verify-dist` |
| Q10 | Both build modes pass unit tests; Chromium e2e in preview | Pipeline run id |
| Q11 | Five students, alone, think aloud through Experiment then station; each answers the topic's question before and after | **Not something a build can show.** Owner decision KD-5; protocol in the chapter SSOT |
| Q12 | Frame rate on the reference devices with the marks on, and with the shadows of KF9 on and off; the marks legible at 320 px width | X-4 |
| Q13 | Reading limits (KF3): outcome line one sentence of at most 25 words with at most two quantities; no question, outcome, Why? or learned sentence over 25 words | Unit test over every station sentence in every case it can appear in |
| Q14 | Marks (KF4): at most one new kind of mark per step; at most two kinds at full strength at any moment; Clear marks removes all | e2e count test per station, on the Poster rung and the 3D rung |
| Q15 | Aids present (KF1, KF2, KF5 to KF7, KF12): the dot lesson is offered in the first caption and from More, and never starts by itself; labels show until the first action; the Hint button appears after 15 s; Replay and the slider exist after the first run; the four step dots show; the control strip is in the same place at three widths | e2e, with a position comparison across the seven stations |

## 7. Open items

**Faculty items** (no lecture notes or textbook were read; every `[Memory]` statement waits on them):

| ID | Item | Blocks |
|---|---|---|
| FK-1 | Approve or replace the declared speeds and the choice of round values in rad/s | All learner numbers |
| FK-2 | Notation: link numbering, ω and α symbols, centre names (I12 or P12), "velocity image", letters for diagram points (o, a, b and o', a', b') | Concepts, Solved problems |
| FK-3 | Does K03 need a pin-jointed six-bar (toggle or four-bar with slider) from the notes, in addition to the shaper drive? If yes, supply the mechanism and dimensions | K03 scope |
| FK-4 | Compare the 28 solved and practice cases with the notes' problems; say which notes problems must appear, subject to rights (Chapter 1 OI-14) | Solved problems |
| FK-5 | Pin diameters for the rubbing-speed problem (30 and 20 mm are new) | K02-W2 |
| FK-6 | Is K04 (tagged E, extension) in the syllabus? | K04 |
| FK-7 | Names of the two ends of the slider's stroke. The stations say "extended stop" and "folded stop". The first review states that the textbooks used in India call the extended stop (slider farthest from the crank, 514 m/s²) the inner dead centre and the folded stop the outer dead centre; this plan's prompt had them the other way round. Not checked here | K02, K06; any use of the textbook names |
| FK-8 | Wording of the Coriolis direction rule | K07 |
| FK-9 | Every `[Memory]` statement and every draft sentence in section 6 | Release of any K topic |
| FK-10 | Graphical marking tolerances of KC4 (2°, 3 %, 5 %, 2 %) | Assessment |
| FK-11 | Confirm the four-bar convention adopted in KV6: open assembly, B above the frame line, stops at 48.19° and 240.00° | Every four-bar angle shown to learners; regeneration of the K01, K04 and K05 tables |
| FK-12 | Layout of the crank and slotted lever rig. Adopted: 200 / 100 / 180 / 270 mm with a 340 mm slotted bar and the rod pin on a rear boss at 180 mm, which keeps every number of K03 and K07 (0.19 and 0.57 m/s). The first review prefers a 360 mm lever with the rod pin at its top and the ram guide at 336 mm: top speeds 0.38 and 1.13 m/s `[Derived]`, the same times, ratio and Coriolis part. That needs a change to the M05 model, which allows L up to 300 mm and fixes the guide at height L `[Repo]`, and new K03 tables | Rig 2.3, K03 numbers |
| FK-13 | The questions of the seven stations (section 1) and every draft sentence of the station tables | Release of any K station |
| FK-14 | Whether "where the 2 comes from" (K07 Experiment activity 2) is taught at this level | K07 Concepts |
| FK-15 | Which textbook's notation and terms the students are examined on (letters of the diagram points, pole o and o', names of the dead centres). The first review asks this first; the second names two textbooks. None was opened here | Notation everywhere; with FK-2 and FK-7 |
| FK-16 | The plain-word definitions (KF11), the part names (KF2), the "Where it is used" sentences (KF10) and the wording of the dot lesson (KF1) | Release of any K station |

**Owner decisions of 18 December 2026, 16:16 UTC (delegated to the assistant, closed on the plan's recommendations):** KD-9 yes (build each station in 2D first and model one rig for review before the other four), KD-10 yes (bench walk order 2.2, 2.1, 2.3, 2.4, 2.6, 2.5, 2.7 as a hint and walk order only; display order unchanged), KD-11 not now (the tab order stays). No owner decision is open in this file; the faculty items FK-1 to FK-16 are open and gate publishing, not building.

**Not verified:** the colour values of KV1, the learning-design advice behind 3.6, the textbook names and terms, every size and frame-rate figure (none was measured), the five-student results (none exist).

## 8. Proposed amendments to the master

Nothing here is in force. The owner adopts an amendment by merging a master revision that contains it.

| ID | Master clause | Today | Proposed | Kind |
|---|---|---|---|---|
| AM-K1 | Q3 build order; `docs/STATUS.md` queue | `... M05 → M06 → K01 → K02 → K05 → K06 → D01 → D02 → D03 → K04 → K03 → K07 → G01 ...` (as in master revision 0.11 with AM-11) | `... M05 → M06 → K01 → K02 → K05 → K06 → K04 → K03 → K07 → D01 → D02 → D03 → G01 ...`: finish the Kinematics family before D01 to D03 (owner decision KD-3). The relative order of the K topics and of everything after D03 is unchanged. `[Repo]` check: the starters of D01, D02 and D03 list prerequisites M04, K02, K06; D01; D02, and none list K03, K04 or K07, so the move breaks no listed prerequisite | Conflict (order) |

Relied on without amendment: AM-01 (chapter SSOT), AM-03 (section labels), AM-04 (one exploration mode), AM-05 and AM-06 (Plant visit as a seventh destination, `sub=plant`), AM-07 and AM-09 (a policy per surface; the manifest declares surfaces), AM-17 (chapter page at `#/chapter/K`). Reading X1 as a limit on the entry state only (KD-13) is the reading of X1's own words ("testable entry-state defaults") and needs no amendment.

## 9. Owner decisions recorded

| ID | Decision | Date and form |
|---|---|---|
| KD-1 | Chapter 2 is the Kinematics family, K01 to K07 | 18 December 2026, decision card "Yes, Kinematics K01 to K07" |
| KD-2 | No whole machines in the Chapter 2 Plant visit; a new experience on basic mechanisms only | 18 December 2026, 13:29 UTC, in words |
| KD-3 | Finish K01 to K07 before D01 to D03 (queue amendment AM-K1, not applied to the master) | 18 December 2026, 15:47 UTC, decision card "Accept all six" |
| KD-5 | A five-student test per topic as part of "done" (Q11), starting with K01 before the other six are built; at least two of the five find the subject hard | same card |
| KD-6 | K07 has prerequisites K03 and K05 (stated in the K07 topic SSOT, revision 0.2) | same card |
| KD-7 | Declared speeds 10 rad/s (four-bar), 100 rad/s (slider-crank), 30 rev/min (crank and slotted lever), as drafts pending FK-1 | same card |
| KD-8 | The strobe bench is the Plant visit of Chapter 2 (first outside review as the base, the second where better) | same card; direction of 15:09 UTC |
| KD-12 | The learning-friendliness rules KF1 to KF13 (3.6) are adopted | 18 December 2026, 15:41 UTC, "i approve your sugegstions" |
| KD-13 | X1 is read as limits on the entry state only; aids that appear after the action do not count against its five controls | 18 December 2026, 15:47 UTC, same card |

KD-4 fell away with KD-2.

## 10. Sequencing and gates

**C10.1 Build order.** K01, K02, K05, K06, K04, K03, K07, each as one topic vertical slice under master Q3 and Q4 (one topic at a time), after the chapter's own shared parts: arrow kit and diagram view (CK-2), construction kit (CK-3), strobe bench kit (CK-4). The 42-item pull request sequence, with sizes and what each waits on, is in the plan, section 8.2.

**C10.2 Waits.** No implementation of any K topic starts before: this file is approved; AM-K1 is adopted; the owner gives an explicit go-ahead for Chapter 2 (given 18 December 2026, 16:16 UTC: "proceed with chapter 2 build"; the first code is K01 slice b); the assistant reads that go-ahead, with the delegated decisions, as covering the build of K01, K02, K05, K06 and K04 on this draft SSOT, not as approval of this file or of AM-K1 (not needed before K04, because master Q3 already places K01, K02, K05 and K06 before D01), and not as release; the Chapter 1 gate recorded in `docs/STATUS.md` permits it; the M05 turning convention (Chapter 1 audit A-13) is closed for K03 and K07; reference devices exist for the frame-rate and legibility checks (X-4).

**C10.3 Student evidence.** The first five-student test (Q11) is on K01 before K02 to K07 are built.

## 11. Change log

| Revision | Date | Change |
|---|---|---|
| 0.1 | 18 December 2026 | First draft. Mirrors the rules of plan draft 1.7, section 4 (strobe bench, vectors, constructions, learning-friendliness); registers; quality bar; open items; one proposed master amendment (AM-K1); owner decisions of 18 December 2026 |
| 0.1 (later, same day) | 18 December 2026 | Slice a of K01 to K07 written (topic SSOTs revision 0.2); the K07 prerequisites are stated there; the rules, shared parts and quality bar of this file are unchanged |
