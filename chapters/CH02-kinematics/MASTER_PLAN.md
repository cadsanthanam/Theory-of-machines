# Chapter 2 master plan: Kinematics, velocity and acceleration (K01 to K07)

Draft 1.7 | 18 December 2026 | Proposal for owner and faculty review | Non-normative | Draft 1.1 recorded the owner's decision KD-1; draft 1.2 decision KD-2 (no whole machines); draft 1.3 a first replan from two outside reviews. Draft 1.4 follows the owner's direction of 18 December 2026, 15:09 UTC: the first review's design (the strobe bench) is the base, and the second review's ideas are taken where they are better (section 13). Rule 4.4, KV1, KV5, KV6, heading 8 of every topic and sections 1, 7, 8, 10, 11 and 13 are rewritten; no objective, Experiment activity or solved case is changed Draft 1.5 finishes the alignment that draft 1.4 left open (13.7): the four-bar tables of K01, K04 and K05 are regenerated in the open assembly, the slider-crank stroke ends carry the stop names of KV6, and five Experiment activities that repeated a station are re-cut to explain instead of find. Draft 1.6 answers the owner's request of 15:33 UTC for a more intuitive, less cluttered, visually richer design that a slow learner can follow: new rule 4.6 (KF1 to KF13), the seven outcome lines rewritten to the new sentence limits, quality rows Q13 to Q15, decision KD-12, record 13.8. Draft 1.7 records the owner's decision of 15:47 UTC ("Accept all six": KD-3, KD-5, KD-6, KD-7, KD-8, KD-13) and carries the first draft of the Chapter 2 chapter document, `SSOT.md`, which mirrors rule section 4 of this plan.

This document plans Chapter 2 topic by topic: what each topic teaches, what the learner does in the Experiment tab and in the Plant visit, which numbers appear, how each is checked, and the order of the build. It changes no SSOT, gate, approval or code. Nothing in it authorises implementation; the master `SSOT.md` and the gates in `docs/STATUS.md` prevail. Baseline read: `development` at `86cbdc5` (18 December 2026).

## 0. How to read this plan

**0.1 What "Chapter 2" means here.** The repository defines one chapter per topic family (master P2: "an optional chapter SSOT ... one per topic family") and lists the families in the order Mechanisms, Kinematics, Gears, Cams, Friction and drives, Dynamics and vibrations (`src/shared/catalogue.ts:5`). Chapter 1 is the Mechanisms family (M01 to M08). This plan therefore takes Chapter 2 to be the **Kinematics family, K01 to K07** `[Repo]`. No file in the repository uses the words "Chapter 2", and the syllabus is not approved (`TOPICS.md`: "Formal syllabus approval pending"), so this reading is the repository's own structure and not a syllabus fact. **The owner confirmed it on 18 December 2026 (decision KD-1): Chapter 2 is Kinematics, K01 to K07.** The syllabus itself is still not approved; if it later splits velocity and acceleration into two chapters, sections 6.1 to 6.4 and 6.5 to 6.7 separate cleanly.

**0.2 Evidence tags.** Every fact carries one.

| Tag | Meaning |
|---|---|
| `[Repo]` | Read in a file of this repository at the baseline commit. |
| `[Derived]` | Computed for this plan by `chapters/CH02-kinematics/reference/ch02_reference.py`, which shares no code with the application. Each rate is found by two methods (vector-loop equations and finite differences of position) that agree to 3.5 x 10⁻⁹ for velocities and 6.9 x 10⁻⁷ for accelerations, relative. Output: `reference/ch02_reference_output.txt`. |
| `[Run]` | Produced by a command run for this plan (appendix B). |
| `[Memory]` | Recalled from standard Theory of Machines teaching without a book open. A **proposal that needs faculty review**. No edition or page is cited anywhere in this plan. |
| `[New]` | Proposed here. In no source. Blocked from learners until approved (Chapter 1 SSOT C0.6). |

**0.3 What was not available.** The private lecture notes (the "N" source of `TOPICS.md`) are not in the repository or the project files. No statement below claims to follow them. Which problems, figures and notation the notes use for K01 to K07 is a faculty item (section 11). No textbook was open.

**0.4 What this plan does not do.** It writes no lesson text for release, builds nothing, and approves nothing. Wording shown in quotation marks is draft `[New]` wording so that nothing is left to be invented during the build; faculty may change every sentence.

**0.5 Owner directions of 18 December 2026.**

| Time (UTC) | Direction | Where it is carried out |
|---|---|---|
| 13:29 | No whole Chapter 1 machines in the Chapter 2 Plant visit, because the entire machine may dilute velocity and acceleration. A new experience on the basic mechanisms only: pedagogically the best available, technically accurate, best in class for interface and experience, simple, planned topic by topic. Get suggestions from other AI systems first | KD-2; prompt in [`OUTSIDE_REVIEW_PROMPT.md`](OUTSIDE_REVIEW_PROMPT.md) |
| 14:33, 14:35 | Two outside answers supplied (the first cut off inside K05) | Draft 1.3 |
| 15:09 | The first answer supplied in full, with the direction: **use the first answer as the better idea, and take the second answer's ideas wherever they are best** | This draft; section 13 says, item by item, which answer each part comes from |
| 15:33 | Check for enhancements and improvements in the visualisation and the lab visits: learning friendly, intuitive, easy for even a slow learner, less cluttered, visually rich | Rule 4.6; the seven outcome lines; Q13 to Q15; KD-12; record 13.8 |
| 15:41 | "i approve your sugegstions. proceed with doc level hardening." Read here as approval of the learning-friendliness rules (KD-12) and a go-ahead to harden the documents only; no build | KD-12 decided; this hardening pass (13.9) |
| 15:47 | Decision card "Accept my recommendations on the six open Chapter 2 decisions?": **Accept all six** (KD-3, KD-5, KD-6, KD-7, KD-8, KD-13) | Decisions recorded in 11.1; draft chapter SSOT `chapters/CH02-kinematics/SSOT.md` revision 0.1 (CK-1) |

What drafts 1.4 to 1.6 change, and what they leave alone.

| Part | State in draft 1.6 |
|---|---|
| Topics K01 to K07, objectives, wrong ideas, science (headings 1 to 6 of each topic in section 6) | Unchanged |
| Preset link lengths, declared speeds and every `[Derived]` number | Unchanged. They are properties of the mechanism (four-bar 30/60/70/80 mm, slider-crank 40/140 mm, crank and slotted lever 200/100/180/270 mm), not of the machine that was drawn around it. Where headings 5, 7 and 9 still say "engine" or "shaper", read the name of that mechanism's preset; "piston" is the slider and "tool" the ram. The four-bar presets of K01, K04 and K05 are now called the four-bar rig, and the slider-crank presets of K02, K04 and K06 the slider-crank rig. KD-7 (speeds) is still open |
| Four-bar angles in headings 5, 7 and 9 of K01, K04 and K05 | **Regenerated in the open assembly** in draft 1.5 (KV6). Where an angle had to change, the case was kept: the K01 and K05 Experiments start at 90°, the entry of station 2.1; the K04 ratio case is at 300°; K05-W1 is at the folded stop, 240°. K01-W1 keeps 30° and so has new answers |
| Experiment activities (heading 7), solved problems, assessment blueprint, recap | Five activities that repeated a station are re-cut in draft 1.5 (13.7): K02 activity 2, K04 activities 1 and 2, K06 activity 2, K07 activity 1. Solved problems change only where an angle changed (above). The stroke ends of K02 and K06 are named extended stop and folded stop |
| Rules KN, KC, KM | Unchanged |
| Rules KV | KV1 (visual language), KV5 (slow motion and mode badge), KV6 (assembly, zero, names of the stops) rewritten; KV4 and KV7 made exact (13.4) |
| Rule 4.4 (stations) | **Rewritten**: KS1 to KS10 |
| Rule 4.6 (learning-friendliness) | **New** in draft 1.6: KF1 to KF13. The Outcome line of each station table is rewritten to KF3 and has a Why? row; nothing else in the station tables changes in this draft |
| Plant visit (heading 8 of each topic) | **Rewritten** as a strobe bench station, one table per topic |
| Sections 1, 5, 7, 8, 10, 11 | **Rewritten** where they concern the stations. KD-4 falls away; KD-8 to KD-11 and FK-11 to FK-15 are new |

Earlier designs are in the history of this file: whole machines at commit `43cd88e`, the first merge of the two reviews at `1ed763b`.

## 1. The chapter in one page

**The chapter's question.** Chapter 1 asked "how does it move?". Chapter 2 asks "**how fast, and how quickly does that change?**" for the same mechanisms, now taken out of their machines.

**The one design decision that shapes everything (draft 1.4).** The Plant visit of this chapter is a **strobe bench**: one real machined mechanism on a dark bedplate with an etched millimetre scale, and nothing else, watched through flashes at equal times. Where the dots are wide apart the point is fast. Where they crowd it is slow. Where they turn back on themselves it has stopped and is accelerating. The bedplate itself is the measuring instrument: there are no dials, screens or wiring `[New; first review]`. Draft 1.6 adds a layer of learning-friendliness rules for a first-time or slow learner (KF1 to KF13, rule 4.6): short sentences, one caption at a time, a short learner-started lesson on reading the dots, named parts, a hint ladder, a slow replay and the same controls in the same place.

| Tab | The learner's job | What is on screen |
|---|---|---|
| Plant visit (strobe bench) | **See it happen and believe it.** Predict, run the rig once, and read the dots, one flag and one or two arrows | A bare machined rig in 3D; strobe dots; a peak-hold flag; in K07 a chalk trace. No velocity or acceleration diagram |
| Experiment | **Explain it and draw it.** Arrows on the schematic, the arrows collected into the diagram, then the learner's own construction | The 2D schematic; arrows at a fixed scale; the construction tools |

Chapter 1 used the Plant visit to recognise a mechanism inside a machine. Chapter 2 uses it to see something about motion that the eye misses. Both outside reviews reached this split independently (section 13).

| No. | ID | Title `[Repo]` | The learner's question `[New]` | Rig on the strobe bench | The one idea | The wrong idea it removes `[Memory]` |
|---|---|---|---|---|---|---|
| 2.1 | K01 | Relative velocity: four-bar | The crank turns at a steady speed. Does the rocker end move at that same steady speed? | Four-bar rig | A point on a turning link moves at right angles to the link; the three velocities close a triangle | "The far end moves at the crank's speed" |
| 2.2 | K02 | Slider-crank velocity | Where along the stroke does the slider move fastest, and can it ever beat the crank pin? | Slider-crank rig | The piston stops at both ends and is fastest just before the quarter turn | "Fastest at mid-stroke" and "never faster than the crank pin" |
| 2.3 | K03 | Compound linkage velocity | The crank turns at one steady speed. Does the ram come back faster than it goes out, and how many times faster? | Crank and slotted lever rig | Speed is passed from link to link; at a sliding joint only the part across the slot is passed on | "A steady crank gives the same ram speed both ways" |
| 2.4 | K04 | Instantaneous centres | About which point is a moving part turning at this exact instant, even if there is no pin there? | Wheel on a track, then the slider-crank and four-bar rigs | At any instant a moving link turns about one point; one crossing point gives a speed ratio | "A centre of rotation must be a real pin" |
| 2.5 | K05 | Four-bar acceleration | The rocker end stops for an instant. Is its acceleration zero there? | Four-bar rig (the same) | Acceleration has a part toward the pivot and a part along the path | "No speed means no acceleration"; "steady speed means no acceleration" |
| 2.6 | K06 | Slider-crank acceleration | Where along the stroke is the slider's acceleration greatest: at the fastest point, or at the stops? | Slider-crank rig (the same) | Greatest at the ends of the stroke, and not the same at the two ends | "Acceleration is greatest where speed is greatest" |
| 2.7 | K07 | Coriolis acceleration | When does the block get an extra acceleration across the arm, and which way does it point? | Slotted arm over a witness plate | It appears only when a point slides along a turning link: 2 x angular speed x sliding speed, across the slot | "It appears whenever something rotates" |

Display numbers 2.1 to 2.7 are labels `[New]`; stable IDs stay K01 to K07.

**Headline numbers the learner will discover** (all `[Derived]`; section 6 gives the cases. In the Experiment tables of section 6 the same linkages still carry their earlier preset names: beam engine = four-bar rig, engine = slider-crank rig, shaper = crank and slotted lever rig, section 0.5):

- Four-bar rig at 10 rad/s: the crank pin always moves at 0.30 m/s, the rocker end between 0 and 0.43 m/s. It stops twice a turn. Where it stops its acceleration is 5.28 m/s² at the extended stop and 1.52 m/s² at the folded stop.
- Slider-crank rig at 100 rad/s: the slider is fastest at 75° of crank turn, 4.16 m/s, a little faster than the crank pin (4.00 m/s). Its acceleration is 514 m/s² at the extended stop and 286 m/s² at the folded stop, and zero where it is fastest.
- Crank and slotted lever rig at 30 rev/min: the return takes half the time of the cut, but the ram's top speed on the return is three times its top speed on the cut (0.57 against 0.19 m/s).
- Wheel of radius 100 mm rolling at 10 rad/s: the point touching the track has no speed, the centre moves at 1.00 m/s and the top at 2.00 m/s. At that instant the wheel is turning about the point of contact, where there is no pin.
- Slotted arm at 2 rad/s with the block sliding at 0.50 m/s: an acceleration of 2.00 m/s² across the arm that is there only while the arm turns and the block slides together. On the crank and slotted lever the same part vanishes four times in every turn, and reversing the crank does not change it.

## 2. What exists today, and what is missing

### 2.1 Audit of the repository `[Repo]`

| Item | State at `86cbdc5` |
|---|---|
| Topic SSOTs | Seven starters, `topics/K01-*` to `topics/K07-*`, each 3.7 to 3.9 KB, revision 0.1-authoring, "draft (substantive T1 starter, incomplete)". Each has six short sections that mostly instruct a future author ("Derive 2 to 4 observable objectives ...") |
| Topic code | None. No `topic.ts`, model, lesson or test in any K folder; `assets/`, `reference/`, `tests/` hold a README each |
| Authoring prompts | `topics/K0x-*/draft/PROMPT.md`, one per topic, for the parallel-authoring protocol of 4 December 2026 |
| Chapter SSOT or plan | None for Kinematics. `chapters/` holds Chapter 1 only |
| Chapter 1 rules | Scoped to Chapter 1 ("This file governs Chapter 1 only", Chapter 1 SSOT CS8). They do not yet apply to K topics |
| Machines usable for K stations | Beam engine (M03), engine (M04), shaper (M05), toggle clamp (M07), each with a pure position model. The beam engine, engine and clamp have a hand-drag grip (phase 2, `src/shared/plant/TurnGrab.tsx`); the shaper has part picking and no crank grip |
| Shared parts for arrows or constructions | None. `src/shared/ui/` has `Button`, `Panel`, `Playback`, `Workspace` only |
| Master queue | Q3 orders the K topics K01, K02, K05, K06, then D01 to D03, then K04, K03, K07. Master W4: "K01 introduces graphical construction" |

### 2.2 Findings

| ID | Finding | Evidence | Consequence in this plan |
|---|---|---|---|
| G-01 | Every starter says "Propose 2d-only". The owner's direction since 15 December is two experiential tabs with a Plant visit | Starter section 4; Chapter 1 SSOT 9A | Section 4, rule KS1: Experiment `2d-only`, Plant visit `3d-primary` on a bare rig in the strobe bench |
| G-02 | The starters name no machine, preset, speed or learner sentence | All seven | Section 6 fixes each |
| G-03 | The seven candidate hand-checks in the starters (section 5 of each) are all correct. K01: ω3 = -2, ω4 = -2 rad/s, v_B = (0.2, 0) m/s. K02: -0.5 m/s, rod not turning. K03: (0.1, 0.6) m/s. K04: six centres, 0.30 m/s. K05: (-1.6, 0.3) m/s². K06: -6.6666667 m/s². K07: +1.2 j m/s² | `[Derived]` output blocks "K01 starter hand-check" and "Starter hand-checks of K02 to K07" | Kept as fixtures K01-F0 to K07-F0; each starter now records the run (section 7 of each) |
| G-04 | K07's starter lists prerequisites K02 and K05. The Coriolis part arises at the sliding block of the slotted lever, which is M05 and K03 | Starter K07 section 1; section 6.7 here | Prerequisites K03 and K05 (decided, KD-6) |
| G-05 | K07's driving task is "Predict direction for reversal of rotation". On a mechanism driven at constant speed, reversing the input reverses both the link's turning and the sliding, so the Coriolis part does not change | `[Derived]`: +0.3692 m/s² forward and reversed at 30°; -0.7591 both ways at 300° | The reversal task is set on a plain turning arm where turning and sliding are chosen separately (6.7, activity 1); the shaper shows the "no change" result as a what-if |
| G-06 | K02 and K06 name "rubbing speed" and "nonconstant input speed" with no values | Starters | Covered in Solved problems with new numbers (6.2, 6.5, 6.6); not in the Experiment |
| G-07 | K03's "six-bar/toggle/offset slider" names three mechanisms and builds none. Only the shaper drive exists as a model | Starter K03; `topics/M05-*/model.ts` | K03 is planned on the shaper drive. A pin-jointed six-bar is **not designed in this plan** and waits on faculty item FK-3 |
| G-08 | The M05 Experiment and station turn opposite ways (Chapter 1 audit A-13, open as P2-5) | `docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md:80` | Must be closed before K03 or K07, where direction is the lesson (section 8, dependency X-2) |
| G-09 | 35 of 48 written sections of M02 to M08 are "not written yet" (audit A-17) | Same audit, summary item 3 | Section 9: a K topic is not done until all six sections are written |
| G-10 | No Chapter 1 station shows a speed or an acceleration (PV14 held everywhere), so no existing sentence has to be withdrawn | Same audit, summary item 5 | None |

## 3. Design principles for this chapter

The nine principles of the Chapter 1 master plan (section 3 there) carry over unchanged. Chapter 2 adds seven, each a design position to be tested with students, not evidence of learning.

1. **The arrow lives on the mechanism first.** A velocity is drawn at the point it belongs to, on the moving mechanism, before any separate diagram appears.
2. **The diagram is made from the mechanism's own arrows.** "Collect the arrows" slides the same arrows, without turning or stretching them, to one starting point. The learner sees the velocity triangle being made instead of being told it exists.
3. **One kind of arrow per screen on entry.** Velocity screens show no acceleration. Acceleration screens show velocity only on request.
4. **A fixed, printed scale.** An arrow's length is its size. The scale never changes silently, so "twice as long" always means "twice as fast".
5. **Extremes are found, not announced.** A mark keeps the largest value seen so far (the hold mark of the Experiment, the peak-hold flag of the station, KS2), so the learner discovers where the piston is fastest by looking for it.
6. **Draw it yourself before the exam asks you to.** The scaled construction is the examination skill `[Memory]`. Each graphical topic ends with the learner building the diagram step by step, unmarked in the Experiment and with feedback in Solved problems (master L3).
7. **The motion first, the arrow second.** On the strobe bench the learner first sees a record of the motion itself, dots stamped at equal times, and the arrow is read against it. An arrow that agrees with a record is believed; an arrow alone is taken for something the software made up `[New]`; both outside reviews argue this (section 13).

## 4. Proposed chapter rules

These become `chapters/CH02-kinematics/SSOT.md` if the owner approves (build item CK-1). Until then they are proposals.

### 4.1 Structure

**KN1. Same structure as Chapter 1.** Chapter 1 SSOT clauses N1 to N8 (seven destinations, routes, labels, section bar, free movement, cross-links, chapter level, no placeholder tab), X1 to X10 (clutter budget, one vocabulary, one model, safe exploration, optional unmarked guess, progress, no scores, paused entry, equivalent input, wording), V1 to V8 (Experiment anatomy) and PV1 to PV15 (Plant visit, fallback ladder, asset rules, teaching loop) apply to K01 to K07, with only the changes listed in 4.2 to 4.5.

**KN2. Routes.** `#/lab/K0x/<section>` as today; Plant visit at `#/lab/K0x/experiment?sub=plant`; chapter page at `#/chapter/K` (the pattern of Chapter 1 SSOT amendment AM-17). The 52-topic and 312-route counts do not change.

**KN3. Order.** Display order K01 to K07. Build order follows master Q3 (section 8).

### 4.2 Vectors (new)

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

### 4.3 Constructions (master L3 applied)

**KC1. Where.** Experiment activity 3 of K01 and K05, and activity 2 of K04 with the one tool it needs (unmarked, free retry). Solved problems of K01, K02, K03, K05, K06, K07 (guided, with feedback per step). Assessment (marked on geometry).

**KC2. Tools, and no others.** Draw a vector of known size and direction from a point. Draw a line through a point parallel to, or at right angles to, a chosen link. Mark the crossing of two lines. Measure a side. Undo and redo. Each tool has a keyboard and form equivalent: choose the start point, choose "parallel to" or "at right angles to" and the link from lists, type a length.

**KC3. One step at a time.** The construction offers the next step's tool only. A wrong choice of direction is not corrected silently: the line is drawn as chosen, the triangle fails to close or closes at the wrong point, and the comparison with the model shows by how much.

**KC4. Marking rule (Assessment only).** A direction is accepted within 2°. A length is accepted within 3 percent of the largest vector of the diagram. A measured answer is accepted within 5 percent; a calculated answer within 2 percent. Geometry is marked, never pixels.

### 4.4 Stations (changes to PV1 to PV15)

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

### 4.5 Models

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

### 4.6 Learning-friendliness rules (draft 1.6)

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

## 5. Shared parts to build once

| Part | Where | What it accepts | Used by | Notes |
|---|---|---|---|---|
| Arrow kit (2D) | `src/shared/vectors/` | Start point, vector, kind, scale. No physics | All seven Experiments, all Poster rungs | SVG. Includes the scale bar, the zero ring, the hold mark and Collect the arrows (KV2 to KV4) |
| Diagram view | `src/shared/vectors/` | A list of vectors with head-to-tail order | K01, K02, K03, K05, K06, K07 | Read-only polygon made by Collect the arrows |
| Construction kit | `src/shared/construction/` | Points, links, allowed tools, target geometry | K01, K02, K03, K05, K06, K07 | Master L3; KC1 to KC4. Master W4 already assigns this to K01 |
| Strobe bench kit | `src/shared/plant/bench/` | Link profiles and pin centres from the model; the marks of KS2 as point lists | All seven stations and their Poster rungs | The six part builders and the wheel (KS8); the front and tilt views (KS7); strobe dots, peak-hold flag, velocity pair, construction lines and Test Pin, chalk trace, zero ring (KS2), drawn as an SVG layer over the front view where possible so that 2D and 3D share one drawing. No new dependency: `three` and React Three Fiber as installed |
| Kinematic session | Topic-local stores first; extract only on real reuse (master A3) | Case, crank angle, declared speed | Each topic | Shares case and angle between Experiment and station (N6), as `engineSession` does today |

No new npm dependency is proposed anywhere in this plan.

## 6. Topic plans

Every topic below uses the same twelve headings so that nothing is specified in one topic and assumed in another. Sentences in quotation marks are draft `[New]`. Numbers are `[Derived]` unless tagged otherwise. Symbols: O2 crank shaft, A crank pin, B the next joint, ω angular velocity, α angular acceleration.

Common to all seven:

- **Sections.** Overview, Concepts, Experiment, Plant visit, Solved problems, Assessment, Recap (KN1).
- **Policy.** Experiment `2d-only`; Plant visit `3d-primary` with the Poster rung of KS5.
- **Controls in the Experiment.** Play, Reset this, one activity action, More, Next (V2: five at most).
- **Difficulty and time.** `intermediate`; 45 minutes estimated `[New]`, to be replaced by a measured figure from the student test (section 9).
- **Assessment size.** Two unseen items per objective, free retry, feedback per item, marking by KC4. The items themselves are **not written in this plan**; they are written with the topic SSOT (build slice a) from new parameter sets run through the reference script.

---

### 6.1 K01 Relative velocity: four-bar (2.1)

**1. Identity.** Prerequisite M03. Owns four-bar velocity (KM1). First topic to use the arrow kit and the construction kit.

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | State the direction (at right angles to the link) and size (ω x radius) of the velocity of a point on a link that turns about a fixed pivot |
| LO2 | Build the velocity triangle of a four-bar to scale from v_B = v_A + v_BA, with v_BA at right angles to AB, and read v_B, ω3 and ω4 from it |
| LO3 | Explain that doubling the crank speed doubles every velocity and leaves the triangle's shape unchanged |
| LO4 | Find the velocity of any point on the rod from the velocity image |

**3. Wrong ideas addressed `[Memory]`.** (a) The far end moves at the crank pin's speed. (b) The relative velocity of B about A lies along AB. (c) The velocity triangle is a picture of the mechanism. (d) All points of one link have the same velocity.

**4. Science.** Positions from M03. With r_BA = B - A, r_BO4 = B - O4 and k x (x, y) = (-y, x):

- v_A = ω2 k x r_AO2, size ω2 a.
- v_A + ω3 k x r_BA = ω4 k x r_BO4: two scalar equations, unknowns ω3, ω4.
- v_B = ω4 k x r_BO4; v_BA = ω3 k x r_BA; a point P on AB at fraction u from A has v_P = v_A + u v_BA (the velocity image).
- Status `singular` when r_BA is parallel to r_BO4 (KV9). Not reached by the two presets below `[Derived]`.

**5. Preset and reference numbers.** Four-bar rig: crank 30, coupler 60, rocker 70, frame 80 mm (30, 60, 70, 80 is the Chapter 1 source case of the beam engine, `topics/M03-four-bar/station.ts`), open assembly with B above the frame line (KV6), start at 90° (the entry position of station 2.1). Declared crank speed 10 rad/s counter-clockwise `[New]`.

| Crank angle | v_A (m/s) | v_B (m/s) | v_BA (m/s) | ω3 (rad/s) | ω4 (rad/s) |
|---|---|---|---|---|---|
| 0° | 0.30 | 0.42 | 0.36 | -6.00 | -6.00 |
| 30° | 0.30 | 0.19 | 0.38 | -6.37 | -2.66 |
| 60° | 0.30 | 0.10 | 0.24 | -4.08 | +1.40 |
| 90° (start) | 0.30 | 0.25 | 0.13 | -2.17 | +3.61 |
| 120° | 0.30 | 0.30 | 0.04 | -0.67 | +4.33 |
| 180° | 0.30 | 0.19 | 0.16 | +2.73 | +2.73 |
| 240° (folded stop) | 0.30 | 0.00 | 0.30 | +5.00 | 0.00 |
| 300° | 0.30 | 0.18 | 0.17 | +2.85 | -2.62 |

Over one turn: the rocker end stops at 48.19° (crank and coupler extended in one line) and 240.00° (folded in one line). Its greatest speed is 0.43 m/s at 354.52° one way and 0.30 m/s at 123.88° the other. The crank turns 191.81° while the rocker swings one way and 168.19° the other. With the 40 mm crank the greatest rocker-end speed is 0.70 m/s. Coupler midpoint at 90°: 0.27 m/s. At 20 rad/s and 90°: v_B = 0.5048 m/s, exactly twice 0.2524. All values regenerated in draft 1.5 from the reference script with `branch=+1` `[Derived]`.

**6. Overview and Concepts (blocks to write, in order).** Overview: the four-bar rig, the linkage of the Chapter 1 beam engine, one question ("The crank turns steadily. Does the rocker?"). Concepts: C1 speed of a point on a turning link, with ω = 2πN/60; C2 direction at right angles, and why (the link cannot stretch); C3 relative velocity in words, then v_B = v_A + v_BA; C4 the velocity triangle, side by side with the linkage; C5 reading ω3 and ω4 from the triangle; C6 velocity image; C7 what changes with speed and what does not.

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 | See the speed arrows | "Turn the blue crank and watch the two arrows." | Crank pin; Play | "Each arrow stays at right angles to its own link. Pin A always moves at 0.30 m/s. The rocker end B changes between 0 and 0.43 m/s." | Table of the five quantities; "Why at right angles?" |
| 2 | Collect the arrows | "Press Collect the arrows." | Crank pin; action button Collect the arrows | "The arrows close a triangle. The third side is how B moves as seen from A, and it is at right angles to the rod." | v_B = v_A + v_BA; Add a point on the rod (velocity image) |
| 3 | Build the triangle | "Draw the velocity of A, then the two lines that fix B." | Construction tools (KC2); action button Compare | "Your triangle gives v_B = {measured} m/s. The model gives {exact} m/s." | Steps as text; ω3 = v_BA / AB, ω4 = v_B / O4B |

**8. Plant visit: station 2.1, Strobe bench, four-bar rig.** Base: first review. From the second review: the arrows are true only in the front view; "Continue to Experiment" keeps the position.

| Element | Content |
|---|---|
| Rig | Four-bar 30 / 60 / 70 / 80 mm in the open assembly (KV6): crank on the front plane, coupler on the middle plane, rocker at the rear, on stepped pins; O2 and O4 bolted to the bedplate. A disc lettered A on the crank pin and one lettered B on the rocker end |
| On entry | The rig at rest with the crank at 90°, pin A highlighted, the badge "Crank: 10 rad/s, steady", and two faint arcs etched on the bedplate where A and B will travel. No arrows and no numbers |
| Question on arrival | "The crank turns at a steady speed. Does the rocker end move at that same steady speed?" |
| Guess (unmarked) | The same speed / Always slower / It stops, and it also goes faster |
| The one action | Press Run one turn, or drag the crank pin once round. Keys: the arrow keys step 5°, Space runs and pauses |
| What appears, in order | 1. Strobe dots every 0.02 s at A and at B. The dots at A are evenly spaced, 6.0 mm apart. The dots at B bunch at both ends of its arc and stretch to 8.4 mm near the bottom of the crank's sweep. 2. With them, one velocity arrow on A (constant length) and one on B (growing and shrinking), to the printed scale 10 mm = 0.10 m/s. 3. When the turn is complete: a dashed outline of the rig where B was fastest (crank at 355°), and a stop mark at each stop (crank at 48° and 240°) |
| Outcome line | "The crank pin moves at a steady 0.30 m/s, but the rocker end keeps changing speed and stops twice a turn." |
| Why? (on tap) | "At its fastest the rocker end moves at 0.43 m/s, quicker than the crank pin. It stops at 48° and 240° of crank turn, where crank and coupler lie in one straight line." |
| What-if cards | Double the crank speed: "The gaps between dots double. 0.60 m/s at the pin, 0.85 m/s at the rocker's fastest. The stops are at the same crank angles." Jump to a stop: "Crank and coupler are in one straight line. Pin A still moves at 0.30 m/s. The rocker end is still: for this instant the coupler is turning about B." Reverse the crank: "Every arrow turns round. The speeds are the same: 0.43 m/s at the fastest." |
| Connect | Continue to Experiment: the same linkage at the same crank angle, where the two arrows are slid to one start point and the side that joins their heads is found (KS9, KV4) |
| What did you learn (draft) | "The two ends of one rigid link need not move at the same speed. A steady crank gives an unsteady rocker: it stops where the crank and the coupler are in one line." |
| Different from the Experiment | The bench shows **that** and **where** the two speeds differ, with dots. It shows no triangle. The Experiment shows why |
| Cut first if it must be simpler | The Reverse card and the Tilt view. Keep Run, the two rows of dots and the two arrows |
| Numbers `[Derived]` | Gap at A 5.99 mm. Gaps at B, from 90°: 5.37, 5.82, 6.04, 6.03, 5.81, 5.40, 4.81, 4.09, 3.30, 2.50, 1.73, 1.02, 0.36, 0.25, 0.84, 1.46, 2.14, 2.93, 3.85, 4.95, 6.20, 7.43, 8.32, 8.38, 7.33, 5.35, 2.94, 0.59, 1.42, 3.02, 4.23 mm (31.4 flashes in a turn). Fastest 0.4265 m/s at 354.52°; on the other swing 0.3037 m/s at 123.88°. Stops at 48.19° (cos θ = 2/3) and 240.00°. B swings through 51.61°; the two swings take 0.335 s and 0.294 s. At 20 rad/s: 0.60 and 0.853 m/s. At the stops the coupler turns at 5.00 rad/s |

**9. Solved problems (new numbers; W worked, P practice).**

| ID | Given | Answers |
|---|---|---|
| K01-W1 | Four-bar rig, crank at 30°, 120 rev/min (12.57 rad/s) | v_A 0.38, v_B 0.23, v_BA 0.48 m/s; ω3 -8.01, ω4 -3.34 rad/s |
| K01-W2 | Crank 50, rod 120, rocker 100, frame 150 mm; 45°; 8 rad/s; B above the frame line | v_A 0.40, v_B 0.10, v_BA 0.35 m/s; ω3 -2.91, ω4 +0.98 rad/s |
| K01-P1 | 40, 110, 80, 120 mm; 70°; 12 rad/s; B above the frame line | v_A 0.48, v_B 0.37, v_BA 0.20 m/s; ω3 -1.84, ω4 +4.68 rad/s |
| K01-P2 | 60, 150, 90, 160 mm; 300°; 90 rev/min; B above the frame line | v_A 0.57, v_B 0.55, v_BA 0.04 m/s; ω3 +0.27, ω4 -6.09 rad/s |

W1 teaches the rev/min conversion. Each is solved twice in the lesson: by construction and by the two equations.

**10. Assessment blueprint.** LO1: pick the correct arrow at a marked point from four; give its size. LO2: complete a part-built triangle; read ω4. LO3: predict a value after a speed change without recalculating. LO4: mark the rod point's velocity on a given triangle.

**11. Recap.** Take-away (draft): "Velocities of points on rigid links close a triangle whose sides are at right angles to the links." Read-the-arrows item for the chapter page: four arrows drawn at B, one correct.

**12. Tests and open items.** Model against K01 fixtures (table above, four problems, starter check K01-F0). Property tests: v_BA is at right angles to AB at 3600 positions; doubling ω2 doubles every output. Sentence tests: every number in a sentence equals the formatted model value. Open: FK-1 (declared speed), FK-2 (notation), FK-4 (problem set against the notes).

---

### 6.2 K02 Slider-crank velocity (2.2)

**1. Identity.** Prerequisites M04, K01. Owns slider-crank velocity (KM1).

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Build the velocity triangle of a slider-crank (pin velocity at right angles to the crank, piston velocity along the stroke, relative velocity at right angles to the rod) and read the piston speed and the rod's angular speed |
| LO2 | Say where the piston's speed is zero and where it is greatest, and why the greatest is neither at mid-stroke nor exactly at the quarter turn |
| LO3 | Calculate the piston speed from the formula for a given crank angle and speed in rev/min |
| LO4 | Calculate the rubbing speed at a pin from its radius and the relative angular speed of the two links it joins |

**3. Wrong ideas addressed `[Memory]`.** (a) The piston is fastest in the middle of its stroke. (b) The piston can never move faster than the crank pin. (c) The piston is fastest at the quarter turn. (d) The piston moves like the crank pin's shadow, the same going out as coming back.

**4. Science.** In-line slider-crank, crank r, rod l, n = l / r, crank angle θ from the extended stop (crank and rod in one line, slider farthest from the crank shaft; KV6), piston position x from the crank shaft.

- x = r cos θ + √(l² - r² sin² θ).
- Piston velocity (negative is toward the crank shaft): v = -r ω [sin θ + sin θ cos θ / √(n² - sin² θ)].
- Rod angular velocity: ω3 = -ω cos θ / √(n² - sin² θ).
- Short formula `[Memory]`: v ≈ -r ω (sin θ + sin 2θ / 2n). Its largest error over a turn is 0.40 percent of r ω for n = 3.5.
- Rubbing speed at a pin of radius ρ joining links i and j: ρ |ωi - ωj|.

The three closed forms agree with the loop solution to 7 x 10⁻¹⁶ over a turn `[Derived]`.

**5. Preset and reference numbers.** Slider-crank rig, the linkage of the Chapter 1 engine of station 4: crank 40, rod 140 mm (n = 3.5), in line, start at 60° (`topics/M04-*/station.ts`). Declared speed 100 rad/s `[New]` (about 955 rev/min).

| Crank angle | Piston position (mm) | Piston speed (m/s) | Rod ω3 (rad/s) |
|---|---|---|---|
| 0° (extended stop) | 180.0 | 0.00 | -28.57 |
| 30° | 173.2 | 2.50 | -25.00 |
| 45° | 165.4 | 3.41 | -20.63 |
| 60° (start) | 155.6 | 3.97 | -14.74 |
| 90° | 134.2 | 4.00 | 0.00 |
| 120° | 115.6 | 2.95 | +14.74 |
| 180° (folded stop) | 100.0 | 0.00 | +28.57 |

The crank pin moves at 4.00 m/s throughout. Greatest piston speed, and where:

| Crank | Greatest piston speed (m/s) | As a multiple of the pin's speed | Crank angle | Angle between crank and rod there | Piston's place in the stroke, from the extended stop |
|---|---|---|---|---|---|
| 30 mm | 3.07 | 1.02 | 78.40° | 89.48° | 45.1 % |
| 40 mm | 4.16 | 1.04 | 75.14° | 88.83° | 44.0 % |
| 50 mm | 5.31 | 1.06 | 72.26° | 87.85° | 43.1 % |

At the quarter turn the piston's speed equals the pin's speed exactly and the rod is not turning (ω3 = 0). At 200 rad/s with the 40 mm crank the greatest speed is 8.32 m/s at the same angle.

**6. Overview and Concepts.** Overview: the engine, one question ("Is the piston fastest in the middle?"). Concepts: C1 the three known directions; C2 the triangle; C3 the rod's angular speed and why it is zero at the quarter turn; C4 the formula and the short formula, and when the short one is good enough; C5 rev/min to rad/s; C6 rubbing speed at the crank pin and the piston pin.

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation | More |
|---|---|---|---|---|---|
| 1 | Watch the piston's speed | "Turn the crank and watch the piston's arrow." | Crank pin; Play | "The piston stops at both ends of its stroke. The crank pin never changes speed." | Table; Collect the arrows |
| 2 | Why faster than the pin | "Collect the arrows at the fastest point." | Crank pin, opening at 75°, the fastest point found in station 2.2 (KS9); action button Collect the arrows | "In the triangle the slider's side is longer than the pin's: 4.16 against 4.00 m/s. The rod is almost at right angles to the crank, so the rod's side is short and tips the slider's side past the pin's." | Piston speed = ω x OM, where M is the point where the rod's line meets the line through the crank shaft at right angles to the stroke; OM is longest, 41.6 mm, at 75°. The finding itself (where the fastest point is) belongs to station 2.2 |
| 3 | Build the triangle | "Draw the pin's velocity, then the two lines that fix the piston's." | Construction tools; Compare | "Your triangle gives {measured} m/s. The model gives {exact} m/s." | Steps as text |

**8. Plant visit: station 2.2, Strobe bench, slider-crank rail.** Base: first review. From the second review: the three places that look alike (fastest, mid-stroke, crank at 90°) are shown as three places; the flag settles on the model's maximum.

| Element | Content |
|---|---|
| Rig | Crank 40 mm, rod 140 mm, a bronze slider block on a ground rail with an etched millimetre scale; stroke 80 mm. Badge on entry: "Crank: 100 rad/s, steady". While Run plays the badge reads "Slow motion, 1/20 of real speed" (KV5); 955 rev/min is in More. |
| On entry | The rig at rest at the extended stop (crank at 0°, slider farthest from the crank), the crank pin highlighted, the badge "Crank: 100 rad/s, steady", a line etched on the rail at mid-stroke, and under the rail a speed bar with one fixed notch marked "Crank pin 4.00 m/s" (the one comparison value the question needs, KV8) |
| Question | "Where along the stroke does the slider move fastest, and can it ever beat the crank pin?" |
| Guess | At mid-stroke, slower than the pin / At mid-stroke, the same as the pin / Before mid-stroke, faster than the pin |
| The one action | Drag the crank pin, or press Run half turn, from the extended stop (0°) to the folded stop (180°) |
| What appears, in order | 1. Strobe ticks every 0.002 s beside the rail. The widest gap falls before the mid-stroke line. 2. A velocity arrow on the slider and the speed bar under the rail: the bar passes the 4.00 notch with the crank at 61°, reaches 4.16 at 75°, and is back at exactly 4.00 at 90°. 3. A red and white flag locks on the rail where the slider was fastest, 35 mm from the extended stop, short of the mid-stroke line at 40 mm. 4. Three small marks light in turn on the rail: fastest (75°), mid-stroke (82°), crank at 90° |
| Outcome line | "The slider is fastest before the middle of its stroke, at 4.16 m/s, a little faster than the crank pin's 4.00 m/s." |
| Why? (on tap) | "That happens with the crank at 75°. At 90° the rod stops turning for an instant, and the slider and the pin both move at 4.00 m/s." |
| What-if cards | Shorter rod, 100 mm: "Top speed 4.31 m/s, and earlier: crank at 71°. More rod slant, more overshoot." Longer rod, 280 mm: "Top speed 4.04 m/s with the crank at 82°. With a long rod the overshoot almost disappears." Snap to 90°: "The rod is moving without turning. Slider speed = crank pin speed = 4.00 m/s. The slider is 46 mm from the extended stop, already past mid-stroke." |
| Connect | Continue to Experiment: the same mechanism at 75° and at 90°, to build the triangle o, a, b and see why the side for the slider can be longer than the side for the pin |
| What did you learn (draft) | "The slider stops at both ends of its stroke and is fastest before mid-stroke, not at it. There it moves a little faster than the crank pin." |
| Different from the Experiment | The bench finds the place with ticks, a flag and one notch. The Experiment explains it with the triangle |
| Cut first if it must be simpler | The longer-rod card. Keep the shorter rod, which makes the overshoot larger, and Snap to 90° |
| Numbers `[Derived]` | Tick gaps from the extended stop: 1.02, 3.00, 4.79, 6.28, 7.39, 8.07, 8.30, 8.13, 7.62, 6.84, 5.87, 4.80, 3.67, 2.53, 1.38 mm; the widest lies between 30.6 and 38.9 mm of travel. Fastest at 75.14°, 35.18 mm of travel, 4.161 m/s, 4.0 percent above the pin. The slider is faster than the pin from 61.04° to 90°. Mid-stroke at 81.79° (cos θ = r / 2l), 4.127 m/s. At 90°: 45.84 mm, 4.000 m/s, rod not turning. Rod 100 mm: 70.73°, 4.314 m/s. Rod 280 mm: 82.03°, 4.041 m/s. On the screen at 1/20 a turn takes 1.26 s |

**9. Solved problems.**

| ID | Given | Answers |
|---|---|---|
| K02-W1 | Station engine, crank at 45°, 1200 rev/min (125.66 rad/s) | Pin 5.03 m/s; piston 4.29 m/s toward the crank shaft; ω3 25.92 rad/s clockwise |
| K02-W2 | Crank 60, rod 240 mm; 60°; 300 rev/min; crank pin 30 mm diameter, piston pin 20 mm diameter | Pin 1.88 m/s; piston 1.84 m/s; ω3 4.02 rad/s clockwise; rubbing speed 0.53 m/s at the crank pin (relative angular speed 35.44 rad/s) and 0.04 m/s at the piston pin |
| K02-P1 | Crank 50, rod 200 mm; 120°; 40 rad/s | Pin 2.00 m/s; piston 1.51 m/s toward the crank shaft; ω3 5.12 rad/s counter-clockwise |
| K02-P2 | Crank 75, rod 300 mm; 30°; 600 rev/min | Pin 4.71 m/s; piston 2.87 m/s; ω3 13.71 rad/s clockwise |

**10. Assessment blueprint.** LO1: complete the triangle, read ω3. LO2: mark on a crank circle where the piston is fastest; choose the reason. LO3: calculate from rev/min. LO4: one rubbing-speed calculation.

**11. Recap.** Take-away (draft): "The piston's speed is zero at both ends and greatest just before the quarter turn; there it is slightly more than the crank pin's speed." Read-the-arrows item: piston arrows at four crank positions, one impossible.

**12. Tests and open items.** Fixtures as tabled. Properties: piston speed zero at 0° and 180°; ω3 zero at 90° and 270°; closed form equals loop solution. Open: FK-1, FK-4, FK-5 (pin sizes for rubbing speed are new numbers).

---

### 6.3 K03 Compound linkage velocity (2.3)

**1. Identity.** Prerequisites M05, K01, K02. Owns slotted-lever velocity (KM1). Planned on the shaper drive only (finding G-07).

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Carry velocity through a six-link mechanism in the right order: start at the driven link, and move on only to a point whose velocity can be fixed by two known directions |
| LO2 | At a block sliding in a slot, split the pin's velocity into a part along the slot (sliding) and a part across it (which turns the slotted link) |
| LO3 | Find the ram's velocity at a given crank angle and compare the greatest cutting and return speeds |

**3. Wrong ideas addressed `[Memory]`.** (a) A steady crank gives the same ram speed in both strokes. (b) The block's sliding speed is the lever's speed. (c) The ratio of times is the ratio of top speeds.

**4. Science.** Frame of the M05 model: lever pivot O at the origin, crank centre C at (0, d), crank pin B = C + r (cos θ, sin θ), unit vector e from O to B, t = k x e.

- Pin velocity v_B = r ω (-sin θ, cos θ).
- Sliding speed along the slot: s = v_B · e. Across the slot: v_B · t. Lever angular velocity: ω_L = (v_B · t) / OB = ω r (r + d sin θ) / (d² + r² + 2 d r sin θ).
- Lever top P (distance L from O): v_P = L ω_L, at right angles to the lever.
- Rod and ram: v_R (along the guide) = v_P + ω_rod k x r_RP.
- At mid-cut (pin farthest from O) ω_L = ω r / (d + r); at mid-return ω_L = -ω r / (d - r).

The closed form for ω_L agrees with the loop solution to 7 x 10⁻¹⁶ `[Derived]`. OB is never zero because d > r, so no singular position exists.

**5. Preset and reference numbers.** Shaper of station 5: d 200, r 100, L 180, rod 270 mm, 30 rev/min (π rad/s), the Chapter 1 start case (`topics/M05-*/plantStore.ts:20`). Pin speed 0.31 m/s throughout. Negative ram velocity is the cutting direction of the M05 model.

| Crank angle (M05 frame) | Along the slot (m/s) | Across the slot (m/s) | Lever ω_L (rad/s) | Ram velocity (m/s) |
|---|---|---|---|---|
| 0° | +0.28 | +0.14 | +0.63 | -0.10 |
| 30° | +0.21 | +0.24 | +0.90 | -0.15 |
| 90° (mid-cut) | 0.00 | +0.31 | +1.05 | -0.19 |
| 150° | -0.21 | +0.24 | +0.90 | -0.15 |
| 210° (end of cut) | -0.31 | 0.00 | 0.00 | 0.00 |
| 270° (mid-return) | 0.00 | -0.31 | -3.14 | +0.57 |
| 330° (end of return) | +0.31 | 0.00 | 0.00 | 0.00 |

| Crank | Top cutting speed (m/s) | Top return speed (m/s) | Ratio of top speeds, (d + r)/(d - r) | Ratio of times | Mean cutting, mean return (m/s, three decimals) |
|---|---|---|---|---|---|
| 80 mm | 0.16 | 0.38 | 2.33 | 1.71 | 0.114, 0.195 |
| 100 mm | 0.19 | 0.57 | 3.00 | 2.00 | 0.135, 0.270 |
| 120 mm | 0.21 | 0.85 | 4.00 | 2.39 | 0.153, 0.366 |

In this model both top speeds fall exactly at mid-stroke (90° and 270°).

**6. Overview and Concepts.** Overview: the shaper; "The return is quicker. How much faster does the tool actually go?" Concepts: C1 the order of work through a chain of links; C2 the sliding block: along and across; C3 the same lever, a longer radius: from the pin to the lever top; C4 the rod and the ram; C5 mean speed against top speed.

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation | More |
|---|---|---|---|---|---|
| 1 | Split the pin's speed | "Turn the crank and watch the pin's arrow split in two." | Crank pin; Play | "Only the part across the slot turns the lever. Where the pin moves straight along the slot, the lever stops." | Table; ω_L = across-slot speed / OB |
| 2 | Pass it on | "Press Next link to follow the speed to the ram." | Crank pin; action button Next link (three presses: lever point, lever top, ram) | "The ram moves at {v} m/s." | The four relations of heading 4 |
| 3 | Cut and return | "Press Play and watch one full turn." | Play; two hold marks on the ram, one per stroke | "Top speed on the cut 0.19 m/s, on the return 0.57 m/s: three times as fast. The return takes half the time." | (d + r)/(d - r); time ratio from M05 |

**8. Plant visit: station 2.3, Strobe bench, crank and slotted lever.** Base: first review. From the second review: the crank's turn painted as two arcs, and the rule that "speed ratio" is never said without saying which.

| Element | Content |
|---|---|
| Rig | A crank and slotted lever with a horizontal ram on a top rail. Pivots 200 mm apart, the lever pivot O4 below the crank centre O2. Crank 100 mm with a bronze block on its pin. The slotted bar is 340 mm long with its slot milled from 80 to 320 mm from O4, because the block travels from 100 to 300 mm from O4. The rod pin C is on a boss in the rear plane, 180 mm from O4, so the block passes it; rod 270 mm; ram guide 180 mm above O4 (KV6, FK-12). An etched ruler along the lever reads the block's distance from O4. A ring round the crank. 30 rev/min, shown in real time |
| On entry | The rig at rest with the ram at one end of its stroke (the lever touching the crank circle as a tangent; block 173 mm from O4 on the etched ruler), the badge "Crank: 30 rev/min, steady" |
| Question | "The crank turns at one steady speed. Does the ram come back faster than it goes out, and how many times faster?" |
| Guess | The same speed / Top speed 2 times / Top speed 3 times |
| The one action | Press Run one full cycle, or drag the crank pin once round |
| What appears, in order | 1. Forward stroke: solid ticks above the rail, close together, 16 gaps; the ruler shows the block far from O4, up to 300 mm. 2. Return stroke: hollow ticks below the rail, wide apart, 8 gaps over the same 180 mm; the block is close to O4, down to 100 mm. 3. The crank ring is painted as the crank goes, in the same two patterns: 240° and 120°. 4. Two markers at the middle of the rail: top forward speed 0.19 m/s, top return speed 0.57 m/s |
| Outcome line | "The return stroke takes half the time of the forward stroke, and its top speed is three times as great." |
| Why? (on tap) | "The forward stroke uses 240° of the crank's turn and the return 120°. Top speeds: 0.19 m/s forward, 0.57 m/s on the return. When the lever stands upright, the block is 300 mm from its pivot in the forward stroke and 100 mm in the return. That is one third as far, so the lever turns three times as fast." |
| What-if cards | Shorter crank, 60 mm: "Return 145°, forward 215°. Top speeds 0.13 and 0.24 m/s: 1.86 times. A shorter crank makes the quick return weaker." Compare the middles: switches between the middle of the forward stroke (block 300 mm from O4) and the middle of the return (100 mm). Lever only: hides the rod and the ram: "The lever alone already swings 3 times as fast on the way back: 3.14 against 1.05 rad/s." |
| Connect | Continue to Experiment: the same crank angle, where the pin's velocity is split into a part along the slot and a part across it |
| What did you learn (draft) | "A steady crank does not give a steady ram. The return uses a smaller part of the turn and is faster. There the crank pin passes close to the lever's pivot." |
| Different from the Experiment | The bench compares two whole strokes: time, top speed and the reason. It does not mention the two coincident points at the block; the Experiment does |
| Cut first if it must be simpler | The Lever only card |
| Never said | "Speed ratio" without saying which: the average speeds differ by 2 (0.135 and 0.270 m/s), the top speeds by 3. No "pushes", "leverage" or "moment arm" (KS4) |
| Numbers `[Derived]` | Flash every 1/12 s (15° of crank). The ram reverses with the crank at 210° and 330° (M05 convention). Forward 240°, 1.3333 s; return 120°, 0.6667 s; stroke 180.0 mm. Top speeds 0.1885 and 0.5655 m/s; lever 1.047 and 3.142 rad/s. Crank 60 mm: 214.92° and 145.08°, 1.194 s and 0.806 s, stroke 108.0 mm, top speeds 0.1305 and 0.2424 m/s |

**9. Solved problems.**

| ID | Given | Answers |
|---|---|---|
| K03-W1 | Station shaper, crank at 120°, 30 rev/min | Along the slot 0.11 m/s toward O; across 0.30 m/s; ω_L 1.01 rad/s; ram 0.18 m/s; ω_rod 0.12 rad/s |
| K03-W2 | d 240, r 90, L 300, rod 400 mm; 45°; 40 rev/min | Pin 0.38; along +0.21; across 0.32 m/s; ω_L 1.02 rad/s; ram 0.30 m/s |
| K03-P1 | d 260, r 110, L 280, rod 400 mm; 230°; 4 rad/s (new numbers, 22 December 2026) | Pin 0.44; along -0.39; across -0.21 m/s; ω_L -1.09 rad/s; ram 0.29 m/s |
| K03-P2 | d 160, r 60, L 220, rod 320 mm; 300°; 60 rev/min | Pin 0.38; along +0.27; across -0.26 m/s; ω_L -2.36 rad/s; ram 0.50 m/s |

All four sets lie inside the M05 model's stated domain (r/d between 0.01 and 0.8, rod between 1.1 and 3 times L, L at most 300 mm) `[Repo]`.

**10. Assessment blueprint.** LO1: put four construction steps in order. LO2: given the pin's arrow and the slot, mark the two parts. LO3: calculate ω_L at mid-cut and mid-return and the ratio.

**11. Recap.** Take-away (draft): "Work through a machine one joint at a time. A sliding joint passes on only the part of the velocity that is across the slot." Read-the-arrows item: four splits of one pin arrow, one correct.

**12. Tests and open items.** Fixtures as tabled. Properties: along² + across² = pin speed²; ω_L zero exactly at the two reversal angles the M05 run reports; ram velocity zero there. Open: FK-3 (is a pin-jointed six-bar required by the notes?), X-2 (one turning convention for M05).

---

### 6.4 K04 Instantaneous centres (2.4)

**1. Identity.** Prerequisites M02, M03, K01 (starter). Owns centre location and ratios (KM1). Uses one tool of the construction kit (a line through a point at right angles to an arrow) in activity 2, from draft 1.5; the bench (2.4) gives the meaning of the centre and the Experiment the method.

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Find the point of a moving link that has no velocity at this instant from the velocity directions of two of its points, and use speed = angular speed x distance from that point |
| LO2 | Count the centres of a mechanism, N = n (n - 1) / 2, and place those found by inspection: pins, a sliding pair (at infinity, at right angles to the slide), rolling contact |
| LO3 | Find the remaining centres of a four-bar and a slider-crank from the rule that the three centres of any three links lie on one line `[Memory]` |
| LO4 | Use the centre shared by two links to get their speed ratio: ω4 / ω2 = I12 I24 / I14 I24, and piston speed = ω2 x I12 I24 |

**3. Wrong ideas addressed `[Memory]`.** (a) A centre of rotation must be a real pin. (b) The centre is a fixed point. (c) The centre must lie inside the link. (d) A sliding block has no centre. (e) The centre has no acceleration (it has no velocity only).

**4. Science.** Centre I13 of the coupler: crossing of the lines through A and B at right angles to v_A and v_B. Centre I24: crossing of the coupler's line AB with the line of the fixed pivots. With s the position of I24 along the line from I14 toward I12 and s12 the position of I12: ω4 / ω2 = (s - s12) / s. The links turn opposite ways when I24 lies between the fixed pivots and the same way when it lies outside. For the slider-crank, I24 lies on the line through the crank shaft at right angles to the stroke, where the rod's line meets it, and the piston speed is ω2 times its distance from the crank shaft. When the two lines that define a centre are parallel the centre is at infinity and the link is not turning.

Each ratio from a centre agrees with the loop solution of K01 and K02 `[Derived]`.

**5. Presets and reference numbers.**

*Wheel (activity 1)* `[New]`: radius 100 mm, centre moving at 1.00 m/s, so 10 rad/s. Contact point 0.00, centre 1.00, rim point level with the centre 1.41, top 2.00 m/s.

*Slider-crank rig (activity 2)* at 100 rad/s:

| Crank angle | Rod's centre I13 (mm, from the crank shaft) | A to I13 (mm) | Rod speed from it (rad/s) | I24 above the crank shaft (mm) | Piston speed = 100 x that (m/s) |
|---|---|---|---|---|---|
| 30° | (173.2, 100.0) | 160.0 | 25.00 | 25.0 | 2.50 |
| 60° | (155.6, 269.6) | 271.3 | 14.74 | 39.7 | 3.97 |
| 90° | At infinity | - | 0.00 | 40.0 | 4.00 |

*Four-bar rig (activity 3)* at 300° and 10 rad/s, open assembly: I24 is 16.63 mm from the crank pivot and 63.37 mm from the rocker pivot, so ω4 = 10 x 16.63 / 63.37 = 2.62 rad/s, opposite in sense to the crank; I13 is at (-37.6, 65.1) mm and gives ω3 = 2.85 rad/s. At 60° I24 lies 13.02 mm outside the crank pivot, on the side away from the rocker pivot, and ω4 = 1.40 rad/s in the same sense as the crank.

*Toggle clamp (station)*, station 7 dimensions (`topics/M07-*/station.ts`: handle pivot A, arm pivot D, 85.38 mm apart; handle angle H, 5° = the three pins in line):

| Handle angle H | Crossing point to arm pivot D (mm) | Crossing point to handle pivot A (mm) | Arm speed / handle speed | Jaw movement per handle degree (mm) |
|---|---|---|---|---|
| 100° | 50.04 | 35.33 | 0.71 | 1.29 |
| 55° | 39.13 | 46.25 | 1.18 | 2.17 |
| 15° | 59.44 | 25.94 | 0.44 | 0.80 |
| 6° | 82.13 | 3.25 | 0.04 | 0.07 |
| 5° | 85.38 | 0.00 | 0.00 | 0.00 |

The ratios equal the M07 model's own `armPerHandle` to four decimals `[Run]`. The crossing point lies between the pivots throughout, so arm and handle turn opposite ways.

**6. Overview and Concepts.** Overview: the clamp; "The handle is still moving. Why has the jaw stopped?" Concepts: C1 a rolling wheel has one still point; C2 finding the still point from two velocity directions; C3 it moves, and it need not be on the link; C4 counting centres; C5 centres by inspection; C6 three centres in one line; C7 a speed ratio from one centre.

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation | More |
|---|---|---|---|---|---|
| 1 | Speed from the still point | "Roll the wheel. Then press Measure from the contact point." | Wheel; action button Measure from the contact point | "Every point of the wheel moves at the wheel's turning speed times its distance from the contact point: 10 rad/s x 0.141 m = 1.41 m/s at the rim point level with the centre, 10 rad/s x 0.200 m = 2.00 m/s at the top." | Values at any rim point the learner taps; that the contact point is still is the finding of station 2.4 |
| 2 | Construct the rod's still point | "Draw a line through each end of the rod at right angles to its velocity, and mark where they cross." | Construction tool "at right angles to" (KC2); action button Compare | "Your point gives the rod a turning speed of {measured} rad/s. The model gives {exact} rad/s." At the quarter turn: "Your two lines are parallel. They never cross: the rod is not turning at this instant." | I13, distances, ω3; link to K02 |
| 3 | Three centres in one line | "Press Extend the rod's line to the frame line." | Crank pin; action button Extend the rod's line | "Rocker turning speed / crank turning speed = 16.6 / 63.4 = 0.26." | All six centres listed; N = n (n - 1) / 2; the same rule on the engine gives the piston speed |

**8. Plant visit: station 2.4, Strobe bench, the turn centre.** Base: first review. From the second review: the centre a link turns about is kept apart from the crossing that gives a ratio between two links; not all centres are shown. Always in the flat front view, with no Tilt view (KS7).

| Element | Content |
|---|---|
| Rig on entry | A steel wheel on a straight track, rolling without slipping. Four target dots: P where the wheel touches the track, C at the centre, T at the top, S on the rim level with the centre. A brass Test Pin in a tray beside the track. The badge "Wheel centre: 1.00 m/s, steady". Wheel of this plan's preset: radius 100 mm (the review proposed 50 mm and 0.20 m/s; one wheel is kept for station and Experiment) |
| Question | "About which point is the wheel turning at this exact instant, even if there is no pin there?" |
| Guess | The hub / The point touching the track / It is not turning about any point |
| The one action | Drag the Test Pin onto the point you think is still for this instant, then press Nudge: the wheel rolls 5° |
| What appears, in order | 1. Short velocity arrows at the dots: P 0.00, C 1.00, S 1.41, T 2.00 m/s. 2. Two dotted lines at right angles to the arrows of T and S; they meet at P. 3. Arcs centred on the Test Pin are laid over the short traces of the dots: with the pin at P every trace lies on its arc; with the pin at the hub the arcs cut across the traces |
| Outcome line | "For this instant the whole wheel turns about the point that touches the track, and no pin holds it there." |
| Why? (on tap) | "That point is not moving. The top of the wheel moves twice as fast as the centre: 2.00 m/s against 1.00 m/s. Each point's speed is the wheel's turning speed times its distance from the contact point." |
| What-if cards | Slider-crank rig, crank at 60°: "Lines at right angles to the velocities of the rod's two ends meet in empty space, 270 mm above the slider. The rod is turning about that point, at 14.7 rad/s." Four-bar rig, crank at 300°: "The coupler's line meets the frame line 16.63 mm from the crank pivot and 63.37 mm from the rocker pivot. Rocker turning speed / crank turning speed = 16.63 / 63.37 = 0.26, and they turn opposite ways." Show the centre moving: steps the rig on in 30° steps and leaves a mark at each place the centre has been |
| Connect | Continue to Experiment: all six centres of a four-link mechanism and the rule that three of them lie on one line |
| What did you learn (draft) | "At each instant a moving part turns about one point. That point need not be a pin, need not be on the part, and it moves as the mechanism moves." |
| Kept apart | The first two cases find the point **one link turns about**. The four-bar card finds a different thing, the crossing that gives the **ratio of two links' turning speeds**; its sentence says "turning speed", never "speed", because the end speeds there are 0.18 and 0.30 m/s, a ratio of 0.61 |
| Different from the Experiment | The bench gives the meaning, by placing a pin and checking arcs. The Experiment gives the method for all the centres |
| Cut first if it must be simpler | Show the centre moving. Never the four-bar card: without a linkage the learner remembers a rule about wheels only (second review) |
| Numbers `[Derived]` | Wheel at 10 rad/s: 0, 1.00, 1.414, 2.00 m/s. The lines at right angles to the arrows of C and T are one and the same line, so a point off that line (S) is needed for a crossing; the review's wording is corrected in 13.4. Slider-crank at 60°: crossing at (155.65, 269.59) mm from the crank centre, rod 14.74 rad/s, slider 3.975 m/s. Four-bar at 300° (open assembly): crossing on the frame line at 16.63 mm, turning-speed ratio 0.2624, opposite senses; at 60° it lies 13.02 mm outside O2 and the ratio is 0.14 in the same sense |

**9. Solved problems.**

| ID | Given | Answers |
|---|---|---|
| K04-W1 | Slider-crank rig at 30°, 100 rad/s | I24 25.00 mm above the crank shaft: piston 2.50 m/s. I13 at (173.21, 100.00) mm, 160.00 mm from A: rod 25.00 rad/s |
| K04-W2 | Four-bar rig at 300°, 10 rad/s | I24 16.63 mm from O2, 63.37 mm from O4: ω4 = 2.62 rad/s, opposite to the crank |
| K04-P1 | Four-bar 50, 120, 100, 150 mm at 45°, 8 rad/s (K01-W2) | I24 20.97 mm from O2 on the far side from O4: ω4 = 0.98 rad/s, same sense as the crank |
| K04-P2 | Wheel of radius 0.3 m rolling at 2 m/s; and counting | 6.67 rad/s; top 4.0 m/s; rim point level with the centre 2.83 m/s; 6 centres for four links, 15 for six |

**10. Assessment blueprint.** LO1: place the still point given two arrows. LO2: count and place centres by inspection. LO3: find I24 on an unseen four-bar. LO4: one ratio, with the sense of turning.

**11. Recap.** Take-away (draft): "At each instant a moving link turns about one point. Find it, and every speed on the link follows from its distance to that point." Read-the-arrows item: four arrow sets on a rolling wheel, one correct.

**12. Tests and open items.** Fixtures as tabled. Properties: ratio from I24 equals K01's ω4 / ω2 at 3600 positions; the engine's I24 distance times ω equals K02's piston speed; the clamp ratio equals `armPerHandle`. Open: FK-6 (is K04 in the syllabus? `TOPICS.md` tags it E, extension), FK-2 (centre notation I12 or P12).

---

### 6.5 K05 Four-bar acceleration (2.5)

**1. Identity.** Prerequisites M03, K01. Owns four-bar acceleration (KM1).

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | State the two parts of the acceleration of a point on a turning link: toward the pivot, ω² r, and along the path, α r |
| LO2 | Show with a case that a point can have no speed and still accelerate, and can have steady speed and still accelerate |
| LO3 | Build the acceleration diagram of a four-bar: draw the known parts (a_A and the two parts toward a pivot, from the velocity results), then the two lines whose crossing fixes B; read α3 and α4 |
| LO4 | Explain that at a steady input speed every acceleration grows with the square of that speed |

**3. Wrong ideas addressed `[Memory]`.** (a) Steady speed means no acceleration. (b) No speed means no acceleration. (c) Acceleration points along the velocity. (d) The part toward the pivot exists only when the link is speeding up.

**4. Science.** With ω3, ω4 from K01:

- a_A = α2 k x r_AO2 - ω2² r_AO2.
- a_A + α3 k x r_BA - ω3² r_BA = α4 k x r_BO4 - ω4² r_BO4: two equations, unknowns α3, α4.
- Parts at B: toward the pivot ω4² c; along the path α4 c.
- Same determinant as K01, so the same `singular` status.

**5. Preset and reference numbers.** K01 preset; crank at a steady 10 rad/s (α2 = 0). a_A = 3.00 m/s² toward the crank shaft throughout.

| Crank angle | a_B (m/s²) | Toward the pivot | Along the path | Relative part toward A | Relative part across the coupler | α3 (rad/s²) | α4 (rad/s²) |
|---|---|---|---|---|---|---|---|
| 0° | 2.87 | 2.52 | 1.37 | 2.16 | 3.72 | -62.1 | +19.6 |
| 48.19° (rocker end stopped, extended) | 5.28 | 0.000 | 5.28 | 1.50 | 2.77 | +46.1 | +75.5 |
| 60° | 4.21 | 0.137 | 4.21 | 0.998 | 2.57 | +42.8 | +60.2 |
| 90° (start) | 2.05 | 0.910 | 1.83 | 0.282 | 1.86 | +31.0 | +26.2 |
| 180° | 2.04 | 0.521 | 1.98 | 0.446 | 2.10 | +35.0 | -28.2 |
| 240° (rocker end stopped, folded) | 1.52 | 0.000 | 1.52 | 1.50 | 0.217 | +3.61 | -21.7 |
| 300° | 2.50 | 0.482 | 2.45 | 0.488 | 3.15 | -52.5 | -35.1 |

At 20 rad/s and 90°: a_B = 8.18 m/s², exactly four times 2.05. At 20 rad/s the two stopped-end values are 21.1 and 6.06 m/s². The two stopped-end values differ by a factor of 3.49. Regenerated in draft 1.5 in the open assembly `[Derived]`.

**6. Overview and Concepts.** Overview: the four-bar rig again; "The rocker end stops and comes back. What made it come back?" Concepts: C1 acceleration is change of velocity, and velocity has direction; C2 a steady circle: toward the centre, ω² r; C3 speeding up along the path: α r; C4 both at once; C5 the acceleration diagram, built in the same order as the velocity triangle; C6 reading α3 and α4; C7 the square law.

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation | More |
|---|---|---|---|---|---|
| 1 | A steady crank still accelerates | "Turn the crank. Then press Twice the speed." | Crank pin (crank and pin only on the stage); action button Twice the speed | "The pin's speed never changes, but its direction does. Its acceleration points to the centre: 3.00 m/s². At twice the speed it is four times as large: 12.0 m/s²." | ω² r; show the velocity arrow |
| 2 | Two parts at the rocker end | "Turn the crank and watch the two parts at B." | Crank pin; action button Show the sum | "Where the rocker end stops, the part toward the pivot vanishes. The part along the path does not: 5.28 m/s² at one end of the swing and 1.52 m/s² at the other." | Table of heading 5 |
| 3 | Build the acceleration diagram | "Draw the three known parts, then the two lines that fix B." | Construction tools; Compare | "Your diagram gives a_B = {measured} m/s². The model gives {exact} m/s²." | Steps as text; α3, α4 |

**8. Plant visit: station 2.5, Strobe bench, four-bar turnaround.** Base: first review. From the second review: the change of velocity is shown before the acceleration arrow; the crank pin card.

| Element | Content |
|---|---|
| Rig | The four-bar rig of 2.1, same dimensions and speed |
| On entry | The crank at 38°, just before the extended stop, with a stop mark on the crank circle at 48°, the badge "Crank: 10 rad/s, steady", and the acceleration scale printed on the bedplate: 10 mm = 1.0 m/s², separate from the velocity scale. No acceleration arrow yet |
| Question | "The rocker end stops completely at the end of its swing. Is its acceleration zero there?" |
| Guess | Yes, zero / Small, less than the crank pin's / Large, more than the crank pin's |
| The one action | Press Step across the stop, or drag the crank pin from 38° to 58° |
| What appears, in order | 1. The strobe dots on the rocker's arc close up to one point and set off back the other way; the velocity arrow on B shrinks to 0.00 m/s and turns round. 2. The velocity 5° before the stop and the velocity 5° after it are brought to one start point; the arrow from the first head to the second is the change of velocity. 3. At the stop, with the speed at 0, the acceleration arrow appears on B: double-headed, at right angles to the rocker, pointing back along the arc, 5.28 m/s². A small mark on pin A shows its 3.00 m/s² for comparison. 4. On request, Why it is not zero: along the straight line of crank and coupler, the crank pin's 3.00 m/s² and the coupler's 1.50 m/s² point the same way and add up |
| Outcome line | "At the stop the rocker end has no speed, yet it accelerates: 5.28 m/s², more than the pin's 3.00 m/s²." |
| Why? (on tap) | "The speed is zero but the velocity is turning round, and a velocity that is changing is an acceleration. Step 4 shows how the crank pin's 3.00 m/s² and the coupler's 1.50 m/s² add up along the line of crank and coupler." |
| What-if cards | The other stop, 240°: "Speed 0 again. Acceleration 1.52 m/s²: not zero, but smaller, because here the two parts along the line point opposite ways." Double the crank speed: "5.28 becomes 21.1 m/s²: four times, not twice." The crank pin: "Pin A never changes speed, 0.30 m/s, yet it has 3.00 m/s² toward the crank pivot: its velocity keeps turning." |
| Connect | Continue to Experiment: a position in mid-swing, where the rocker end has a part toward its pivot as well, and the diagram is built from the pole o' |
| What did you learn (draft) | "No speed does not mean no acceleration, and steady speed does not mean no acceleration. Acceleration is how fast the velocity is changing, in size or in direction." |
| Different from the Experiment | The bench starts at a stop, where the rocker end has a single part, so one arrow sits on B. The Experiment takes a general position with all its parts |
| Cut first if it must be simpler | The crank pin card. Never the dots closing up and the single arrow at the stop |
| Numbers `[Derived]` | Extended stop 48.19°: 0.0479 m/s at 43.19°, 0.0442 m/s at 53.19°, change 0.0921 m/s in 0.01745 s, quotient 5.275 ("about 5.3"), model 5.2827 m/s². Along the line 3.00 + 1.50 = 4.50; a_B = 4.50 / 0.8518 = 5.283 (sin of the angle between coupler and rocker, 8√5 / 21). Folded stop 240.00°: 0.0134 and 0.0131 m/s, change 0.0265 m/s, quotient 1.518, model 1.5155 m/s²; 3.00 - 1.50 = 1.50, divided by 0.9897. At 20 rad/s: 21.13 and 6.06 m/s². The part toward the rocker pivot is zero at both stops because the rocker is not turning |

**9. Solved problems.**

| ID | Given | Answers |
|---|---|---|
| K05-W1 | Four-bar rig at the folded stop, 240°, steady 10 rad/s | a_A 3.00; a_B 1.52 m/s², all of it along the path; α3 +3.61, α4 -21.7 rad/s² |
| K05-W2 | K01-W2 linkage and position, steady 8 rad/s | a_A 3.20; a_B 4.51 m/s² (toward pivot 0.0963, along path 4.50); α3 +20.9, α4 +45.0 rad/s² |
| K05-P1 | As W2, but the crank is also speeding up at 20 rad/s² | a_A 3.35; a_B 4.75 m/s²; α3 +13.6, α4 +47.5 rad/s² |
| K05-P2 | K01-P1 linkage and position, steady 12 rad/s | a_A 5.76; a_B 4.29 m/s² (toward pivot 1.75, along path 3.91); α3 +35.2, α4 +48.9 rad/s² |

Each K05 problem continues a K01 problem, so the learner reuses a velocity triangle already built.

**10. Assessment blueprint.** LO1: draw both parts at a point given ω and α. LO2: choose the true statement for a described instant. LO3: complete a part-built diagram. LO4: predict after a speed change.

**11. Recap.** Take-away (draft): "Acceleration has a part toward the pivot, set by the speed, and a part along the path, set by how the speed is changing." Read-the-arrows item: four n and t pairs at a stopped rocker end, one correct.

**12. Tests and open items.** Fixtures as tabled. Properties: at the two stop angles the part toward the pivot is zero; doubling ω2 multiplies every acceleration by four. Open: FK-1, FK-4.

---

### 6.6 K06 Slider-crank acceleration (2.6)

**1. Identity.** Prerequisites M04, K02. Owns slider-crank acceleration (KM1).

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Find the piston's acceleration at a crank angle from the acceleration diagram and from the formula |
| LO2 | Explain why the acceleration is greatest at the ends of the stroke and why the two ends differ: r ω² (1 + r/l) and r ω² (1 - r/l) |
| LO3 | Relate zero acceleration to greatest speed |
| LO4 | State how far the short formula is from the exact one for a given rod-to-crank ratio |

**3. Wrong ideas addressed `[Memory]`.** (a) Acceleration is greatest where speed is greatest. (b) The piston has no acceleration at a stop because it is at rest there. (c) The two ends of the stroke are alike. (d) The short formula is exact.

**4. Science.** Signs as K02 (negative is toward the crank shaft).

- Exact: a = -r ω² [cos θ + (n² cos 2θ + sin⁴ θ) / (n² - sin² θ)^(3/2)].
- Short `[Memory]`: a ≈ -r ω² (cos θ + cos 2θ / n).
- At the extended stop the size is r ω² (1 + 1/n), at the folded stop r ω² (1 - 1/n), both exact: the crank pin's r ω² plus or minus the rod's part toward A, ω3² l = r ω² / n.
- With the crank speeding up at α: a_A gains a part α r along its path and the same two equations are solved (problem K06-P2).

The exact form agrees with the loop solution to 7 x 10⁻¹⁶ `[Derived]`.

**5. Preset and reference numbers.** K02 preset, steady 100 rad/s; r ω² = 400 m/s².

| Crank angle | Piston acceleration, exact (m/s²) | Short formula (m/s²) | Direction |
|---|---|---|---|
| 0° (extended stop) | 514 | 514 | Toward the crank shaft |
| 30° | 406 | 404 | Toward the crank shaft |
| 60° | 143 | 143 | Toward the crank shaft |
| 75.14° (to two decimals; the zero is at 75.136°) | 0 | 3.33 | Exact value is zero here |
| 90° | 119 | 114 | Away from the crank shaft |
| 120° | 257 | 257 | Away from the crank shaft |
| 180° (folded stop) | 286 | 286 | Away from the crank shaft |

Zero at 75.14° and 284.86°, the positions of greatest piston speed. In units of standard gravity: 52.4 at the extended stop, 29.1 at the folded stop.

| Case | Extended stop (m/s²) | Folded stop (m/s²) |
|---|---|---|
| Crank 30 mm | 364 | 236 |
| Crank 40 mm | 514 | 286 |
| Crank 50 mm | 679 | 321 |
| Crank 40 mm at 200 rad/s | 2057 | 1143 |

| Rod (crank 40 mm) | n | Largest error of the short acceleration formula over a turn, as a share of r ω² |
|---|---|---|
| 100 mm | 2.5 | 3.64 % |
| 140 mm | 3.5 | 1.24 % |
| 200 mm | 5 | 0.41 % |

**6. Overview and Concepts.** Overview: the engine; "The piston stops at each end. Is that where nothing is happening?" Concepts: C1 the acceleration diagram of the slider-crank; C2 the formula; C3 the two stops and the rod's part toward the crank pin; C4 zero acceleration at greatest speed; C5 the short formula and its error; C6 a crank that is speeding up.

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation | More |
|---|---|---|---|---|---|
| 1 | The piston's acceleration through a turn | "Turn the crank and watch the piston's arrow." | Crank pin; Play | "The acceleration is largest where the piston stops, and zero where the piston is fastest, at 75°." | Table; show the velocity arrow |
| 2 | The two parts at each stop | "Press Extended stop, then Folded stop, and collect the arrows at each." | Two position buttons (one action control, two states); action button Collect the arrows | "At both stops the crank pin's acceleration is 400 m/s² toward the crank shaft, and the rod adds a part of 114 m/s² along its own line, toward the crank pin. At the extended stop the two point the same way; at the folded stop they point opposite ways." | r ω² (1 + r/l) and r ω² (1 - r/l) with numbers. That the two stops differ, 514 against 286 m/s², is the finding of station 2.6 |
| 3 | Short formula against exact | "Choose a rod length and turn the crank." | Rod 100, 140 or 200 mm; two arrows, exact and short | "With the 140 mm rod the short formula is out by about 1.24 % of r ω² at most. With the 100 mm rod, about 3.64 %." | Both formulas |

The acceleration diagram is built by the learner in Solved problems (KC1), not here, to keep three activities.

**8. Plant visit: station 2.6, Strobe bench, slider acceleration.** Base: first review. From the second review: the flag left in 2.2 is still on the rail; velocity and acceleration are on two separate bars, never two unlabelled arrows on one point; the short formula stays in the Experiment.

| Element | Content |
|---|---|
| Rig | The slider-crank rail of 2.2, same dimensions, speed and slow-motion badge. The two ends of the stroke are labelled Extended stop (0°) and Folded stop (180°) (KV6, FK-7). The red and white flag of 2.2 is still on the rail at the fastest point (KS9) |
| On entry | The rig at rest at the extended stop, crank pin highlighted, the badge "Crank: 100 rad/s, steady". On the slider block, a twin indicator: a velocity bar above and an acceleration bar below |
| Question | "Where along the stroke is the slider's acceleration greatest: at the fastest point, or at the stops?" |
| Guess | At the fastest point / At both stops, equally / At the extended stop |
| The one action | Press Run one full turn, or drag the crank pin from 0° to 180° |
| What appears, in order | 1. At the extended stop: velocity 0.00 m/s; the acceleration bar is at its longest, 514 m/s², toward the crank. 2. At the fastest point (75°): velocity at its longest, 4.16 m/s; the acceleration bar shrinks to 0 and changes direction, exactly at the flag. 3. At the folded stop: velocity 0.00 m/s; acceleration 286 m/s², visibly less than at the extended stop. 4. Left on the rail: a flag at each stop with its value, and a zero ring at the fastest point |
| Outcome line | "The slider's acceleration is greatest where it stops and zero where its speed is greatest: 514 and 286 m/s² at the two stops." |
| Why? (on tap) | "At the fastest point, with the crank at 75°, the speed is 4.16 m/s and the acceleration is zero: the speed is neither rising nor falling there. The two stops differ because the rod's slant adds to the crank pin's 400 m/s² at one stop and takes from it at the other." |
| What-if cards | Snap to the fastest point: "4.16 m/s on the upper bar, 0 m/s² on the lower." Longer rod, 280 mm: "457 and 343 m/s²: with a longer rod the two stops become more alike." Double the crank speed: "2057 m/s² at the extended stop: four times." |
| Connect | Continue to Experiment: the acceleration diagram o', a', b', and the short formula compared with the exact value |
| What did you learn (draft) | "The slider's acceleration is greatest at the ends of its stroke, where its speed is zero. It is not the same at the two ends. Where the speed is greatest the acceleration is zero." |
| Different from the Experiment | The bench sets velocity and acceleration side by side on one stroke. The diagram and the short formula are the Experiment's (activity 3 already compares the formula; the review's "overlay short formula" card is not repeated here) |
| Cut first if it must be simpler | The longer-rod card |
| Kept out of the sentence | The comparison with free fall (52 times) is in More only (KS4). "Zero acceleration at top speed" is said for this straight-line motion only; on a curved path a point at top speed still has the part toward the centre (second review) |
| Numbers `[Derived]` | 514.29 m/s² (r ω² (1 + 1/n)) and 285.71 m/s² (r ω² (1 - 1/n)); zero at 75.14° and 284.86°. Rod 280 mm: 457.14 and 342.86 m/s². At 200 rad/s: 2057.1 m/s². Short formula at 90°: 114.29 against the exact 119.26 m/s², a difference of 4.97 m/s², 1.243 percent of r ω² |

**9. Solved problems.**

| ID | Given | Answers |
|---|---|---|
| K06-W1 | Slider-crank rig at 45°, steady 100 rad/s | 285 m/s² toward the crank shaft (short formula 283); rod α3 1975 rad/s² |
| K06-W2 | K02-W2 engine and position, 300 rev/min | 22.2 m/s² toward the crank shaft (short formula 22.2); α3 215 rad/s² |
| K06-P1 | K02-P1 engine and position, steady 40 rad/s | 50.0 m/s² away from the crank shaft (short formula 50.0); α3 349 rad/s² |
| K06-P2 | As P1, but the crank is also speeding up at 200 rad/s² | 42.4 m/s² away from the crank shaft; α3 375 rad/s² |

**10. Assessment blueprint.** LO1: one diagram, one formula calculation. LO2: calculate the values at both stops for unseen r, l, N. LO3: choose where acceleration is zero on a speed sketch. LO4: decide from n whether the short formula is within a stated error.

**11. Recap.** Take-away (draft): "The piston's acceleration is greatest where it stops and zero where it is fastest; it is larger at the extended stop than at the folded stop." Read-the-arrows item: four acceleration arrows at the extended stop, one correct in direction and relative size.

**12. Tests and open items.** Fixtures as tabled. Properties: the values at the two stops equal r ω² (1 ± r/l); the zero of acceleration coincides with the peak of K02's speed to 10⁻⁶ rad. Open: FK-1, FK-4, FK-7 (the names "extended stop" and "folded stop" against the notes' terms for the dead centres).

---

### 6.7 K07 Coriolis acceleration (2.7)

**1. Identity.** Prerequisites K03 and K05 (finding G-04; decided, KD-6). Owns slotted-lever acceleration and the plain turning arm (KM1).

**2. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Say when a Coriolis part exists (a point sliding along a link that is turning) and when it is zero |
| LO2 | Give its size, 2 ω v, and its direction: the sliding velocity turned through a quarter turn in the sense of ω `[Memory]` |
| LO3 | Write the acceleration of a sliding point as five parts (the slotted link's point: toward the pivot and along its path; the slide's own acceleration along the slot; the Coriolis part across the slot) and complete the acceleration diagram of the crank and slotted lever |

**3. Wrong ideas addressed `[Memory]`.** (a) It appears whenever something rotates. (b) It is a force. (c) It acts along the slot. (d) The 2 has no reason. (e) Reversing a machine reverses it.

**4. Science.** Frame as K03, with ρ = OB.

- Pin acceleration at steady crank speed: a_B = -r ω² (cos θ, sin θ), size r ω².
- a_B = (ρ'' - ρ ω_L²) e + (ρ α_L + 2 ρ' ω_L) t, where ρ' is the sliding speed s of K03.
- Coriolis part: 2 s ω_L along t. Slide acceleration: ρ'' = a_B · e + ρ ω_L². Lever angular acceleration: α_L = (a_B · t - 2 s ω_L) / ρ.
- The ram's acceleration follows from the lever top and the rod as in K03.
- Plain turning arm (activity 1): a block at radius ρ sliding at s on an arm turning at ω has Coriolis part 2 ω s and a part ω² ρ toward the pivot.

The five parts add up to a_B with a residual below 10⁻¹⁵ m/s² at every tabled position `[Derived]`.

**5. Presets and reference numbers.**

*Turning arm* `[New]`: arm at 2 rad/s counter-clockwise, block 0.3 m out, sliding outward at 0.5 m/s. Coriolis part 2 x 2 x 0.5 = 2.00 m/s²; part toward the pivot 1.20 m/s².

*Shaper*, K03 preset, 30 rev/min; pin acceleration 0.987 m/s² throughout. The sign of the Coriolis part is along t.

| Crank angle | Sliding speed (m/s) | Lever ω_L (rad/s) | Coriolis part (m/s²) | Lever point, toward O | Lever point, along its path | Slide acceleration | Lever α_L (rad/s²) | Ram acceleration (m/s²) |
|---|---|---|---|---|---|---|---|---|
| 0° | +0.28 | +0.63 | +0.353 | 0.0883 | +0.530 | -0.353 | +2.37 | -0.414 |
| 30° | +0.21 | +0.90 | +0.369 | 0.213 | +0.277 | -0.533 | +1.05 | -0.239 |
| 90° (mid-cut) | 0.00 | +1.05 | 0.000 | 0.329 | 0.000 | -0.658 | 0.00 | 0.000 |
| 150° | -0.21 | +0.90 | -0.369 | 0.213 | -0.277 | -0.533 | -1.05 | +0.212 |
| 210° (end of cut) | -0.31 | 0.00 | 0.000 | 0.000 | -0.987 | 0.000 | -5.70 | +0.934 |
| 270° (mid-return) | 0.00 | -3.14 | 0.000 | 0.987 | 0.000 | +1.97 | 0.00 | 0.000 |
| 330° (end of return) | +0.31 | 0.00 | 0.000 | 0.000 | +0.987 | 0.000 | +5.70 | -0.842 |

Over one turn the Coriolis part is zero at 90°, 210°, 270° and 330°. Its extremes are 0.391 m/s² (at 16.20° and 163.80°, on the cutting side) and 0.862 m/s² (at 248.65° and 291.35°, on the return side). At 60 rev/min the larger extreme is 3.45 m/s². With the motor reversed, at the same crank position, the sliding speed and the lever's angular speed both change sign and the Coriolis part, the ram's acceleration and every other acceleration are unchanged (checked at 30° and 300°).

**6. Overview and Concepts.** Overview: the shaper's sliding block; "The block slides along a lever that is swinging. Does that add anything?" Concepts: C1 two motions at once: carried round and sliding along; C2 the Coriolis part, size and direction rule; C3 where the 2 comes from, in two steps; C4 when it is zero; C5 the five-part sum; C6 the acceleration diagram of the crank and slotted lever.

**7. Experiment.**

| # | Activity | Instruction | Handle and action | Observation | More |
|---|---|---|---|---|---|
| 1 | Which way does it point? | "Point the Coriolis arrow on the block, then press Check. Four cases." | Arrow head on the block (drag to point it); action button Check, which then moves to the next case: slide outward or inward, arm turning either way | "Turn the slide arrow a quarter turn the way the arm is turning: that is its direction. The size is 2 x 2 x 0.5 = 2.00 m/s² in all four cases." | The four cases side by side. Whether the part exists at all is the question of station 2.7 |
| 2 | Where the 2 comes from | "Press Next reason." | Action button Next reason (two presses) | "One ω v because the slide arrow is being turned with the arm. One more ω v because, further out, the arm carries the block faster. Together 2 ω v." | The two terms in symbols |
| 3 | Find it in the shaper | "Turn the crank and watch the Coriolis arrow at the block." | Crank pin; action button Show all five parts | "The Coriolis part is zero four times in a turn: twice where the lever stops, twice where the block stops sliding." | Table of heading 5; the five parts closing on the pin's acceleration |

**8. Plant visit: station 2.7, Strobe bench, slotted arm over a witness plate.** Base: first review. From the second review: the comparison of turning alone, sliding alone and both; the Coriolis part is never shown as if it were the whole acceleration; the name comes after the first observation.

| Element | Content |
|---|---|
| Rig | One slotted arm 350 mm long on a fixed pivot, turning steadily counter-clockwise at 2 rad/s. A bronze block slides outward along the slot at 0.50 m/s, from 50 mm to 300 mm from the pivot, in 0.50 s, while the arm turns 57.3°. Under the block a chalk stylus marks a dark plate that does not turn (the witness plate). Shown in slow motion, 1/5 |
| On entry | The arm at rest at 0° (pointing right), the block at 50 mm, the badges "Arm: 2.0 rad/s, counter-clockwise" and "Slide: 0.50 m/s, outward". Only this rig is in view |
| Question | "When does the block get an extra acceleration across the arm, and which way does it point?" |
| Guess | Whenever the arm turns / Only when the arm turns and the block slides / It points along the arm |
| The one action | Press Run sweep, or move the time slider from 0 to 0.50 s |
| What appears, in order | 1. The chalk leaves a spiral on the plate, with a dot every 0.05 s; the dots get further apart as the block moves out. 2. An arrow appears on the block at right angles to the arm, on the side the arm is turning toward: double-headed, ring at its start, square corner mark, 2.00 m/s². Beside it, smaller and dashed, the part toward the pivot. 3. On request, the rule: the slide arrow is turned a quarter turn the way the arm spins and lands on the new arrow |
| Outcome line | "The extra acceleration, 2.00 m/s², appears only when the arm turns and the block slides at the same time." |
| Why? (on tap) | "It points across the arm, at right angles to it: turn the slide arrow a quarter turn the way the arm spins and it lands on the new arrow. Its size is 2 x 2.00 rad/s x 0.50 m/s = 2.00 m/s². It is called the Coriolis acceleration." |
| What-if cards | Lock the block: "The arm still turns. The chalk draws a circle. The arrow across the arm drops to 0.00 m/s². Only the part toward the pivot is left." Stop the arm: "The block still slides. The chalk draws a straight line with even dots. No acceleration at all." Slide inward: "Still 2.00 m/s², but turned to the other side of the arm." |
| Connect | Continue to Experiment: the same rule on the crank and slotted lever, where the part is zero four times in a turn and reaches 0.86 m/s², and reversing the crank leaves it unchanged |
| What did you learn (draft) | "A Coriolis acceleration appears only when a point slides along a link that is turning. No sliding, or no turning, and it is gone. Its size is 2 x the link's angular speed x the sliding speed, and it acts across the slot." |
| Different from the Experiment | The bench settles **when** it exists and which way it points on the plainest possible rig. The Experiment puts it into the full diagram of the slotted lever. The review's third card (switch to the slotted lever rig) is moved to the Experiment, as the review itself suggests if the station must be simpler; this keeps one mechanism in view |
| Cut first if it must be simpler | The rule on request. Never the two cards Lock the block and Stop the arm (second review) |
| Never said | That the curve of the chalk trace is the Coriolis acceleration: a locked block draws a curve too. That the arrow across the arm is the block's whole acceleration |
| Numbers `[Derived]` | Coriolis part 2 ω v = 2 x 2 x 0.50 = 2.00 m/s² throughout. Part toward the pivot ω² r from 0.20 m/s² at 50 mm to 1.20 m/s² at 300 mm, so the Coriolis arrow is always the longer. Dot gaps on the spiral: 25.7, 26.5, 27.4, 28.5, 29.8, 31.2, 32.8, 34.5, 36.2, 38.1 mm; the block's speed grows from 0.51 to 0.78 m/s. Locked at 50 mm: gaps of 5.0 mm on a circle. Arm stopped: gaps of 25.0 mm on a straight line. Crank and slotted lever at 30 rev/min: zero at 90°, 210°, 270°, 330° (M05 convention), largest 0.8618 m/s² |

**9. Solved problems.**

| ID | Given | Answers |
|---|---|---|
| K07-W1 | Station shaper at 30°, 30 rev/min | Coriolis 0.369 m/s²; lever point 0.213 toward O and 0.277 along its path; slide acceleration 0.533 toward O; α_L +1.05 rad/s²; ram 0.239 m/s² |
| K07-W2 | K03-W2 machine and position | Coriolis 0.420 m/s²; α_L +1.43 rad/s²; ram 0.497 m/s² |
| K07-P1 | K03-P1 machine and position | Coriolis 0.849 m/s²; α_L -12.7 rad/s²; ram 3.44 m/s² |
| K07-P2 | Arm turning clockwise at 3 rad/s; block 0.25 m out moving inward at 0.4 m/s | Coriolis 2.40 m/s²; part toward the pivot 2.25 m/s²; direction by the rule of LO2 |

**10. Assessment blueprint.** LO1: sort six described situations into "Coriolis part present" and "absent". LO2: size and direction for an unseen arm case. LO3: complete a part-built diagram for the slotted lever.

**11. Recap.** Take-away (draft): "Sliding along a turning link adds a part 2 ω v across the slot. No sliding, or no turning, and it is gone." Read-the-arrows item: four Coriolis arrows for one arm case, one correct.

**12. Tests and open items.** Fixtures as tabled. Properties: five-part closure at 3600 positions; Coriolis zero exactly at the M05 reversal angles and at 90° and 270°; invariance under reversal of ω. Open: FK-1, FK-4, FK-8 (direction-rule wording), X-2.

## 7. Chapter level

**7.1 Chapter page `#/chapter/K`** (Chapter 1 SSOT 5A pattern, three parts, no new content of its own):

| Part | Content |
|---|---|
| Chapter map | The seven take-away sentences of heading 11, one per topic, each opening its topic |
| Strobe bench | The seven stations, one Next control |
| Read the arrows | One item per topic (heading 11): four candidate arrows on a rig, one correct, unmarked, free retry |

**7.2 Order of the bench walk** (decision KD-10). Topic IDs and the display order K01 to K07 do not change (KN3). The walk on the chapter page, and the "Start here" hint, follow the first review's order: **2.2, 2.1, 2.3, 2.4, 2.6, 2.5, 2.7**. A slider moves on a straight rail, so its velocity has one direction and its acceleration has no part toward a centre; a rocker end moves on an arc and has both. Meeting the straight-line case first lowers the load on a weak learner `[first review's opinion; untested]`. The reuse of KS9 still holds in this order (2.2 before 2.6, 2.1 before 2.5). The second review would keep 2.1 to 2.7; if the owner or faculty prefer that, only the walk's Next order changes. A topic's own Plant visit tab opens its one station directly.

**7.3 Plant map.** The map at `#/plant` gains a second row, "Strobe bench: the mechanism alone", listing 2.1 to 2.7 with honest availability (CS6). Station numbers 1 to 8 are not renumbered.

**7.4 Transfer budget.** A rig is built in code (KS8) and requests no casting, texture or room file, so a K station's added transfer is its code and, at most, the studio environment already shipped. That size is **not measured**; each station's pull request must print it, and the 2 MiB cap and the 30 frames per second floor are checked on the reference devices (X-4), not assumed. The first review's figure of "under 250 KiB per station" is its opinion and is not used. `scripts/verify-dist.mjs` needs K01 to K07 added to `STATION_ASSETS`.

## 8. Build sequence

No effort estimates in time are given; none can be supported. Size: S one file group, M a topic slice, L a shared kit.

**8.1 Dependencies on Chapter 1 work.**

| ID | Needed from Chapter 1 | Why | State |
|---|---|---|---|
| X-1 | The shared drag parts `TurnGrab` and `SlideGrab` (`src/shared/plant/TurnGrab.tsx`, `PlaneGrab.tsx`; phase 2, `86cbdc5`) | The one action of each station | Done `[Repo]`; the rigs reuse them. No Chapter 1 scene is touched |
| X-2 | One turning convention for M05 in both tabs (audit A-13, P2-5) | K03 and K07 teach direction, and consume the M05 model | Done as a draft on 20 December 2026 (`723e02d`): both M05 tabs turn counter-clockwise; faculty review open |
| X-3 | Compressed delivery and cache rule (P1-1, P1-2) | No longer needed by this chapter: the rigs load no binary file | Falls away |
| X-4 | Reference devices (OI-12) | Frame rate and legibility of the marks on a phone | Open; cannot be measured in a container |
| X-5 | Station 5 on the PV15 loop (P2-5) | No longer needed: no K station uses the shaper scene | Falls away |

**8.2 Pull requests.** Each row is one reviewable pull request into `development`, preview build only, merged before the next starts. Topic slices: **a** topic SSOT to the template plus fixtures; **b** model and tests; **c** Experiment; **d** the five written sections; **e** station, Poster rung first and then the 3D rig (KS5).

| # | Pull request | Size | Waits on | Verification |
|---|---|---|---|---|
| CK-0 | This plan and the reference run | S | - | Reference script run; numbers cross-checked |
| CK-1 | Chapter SSOT `chapters/CH02-kinematics/SSOT.md` from section 4; status pointer | S | Owner decisions KD-3, KD-5, KD-6, KD-7 (all decided 15:47 UTC) | **Draft revision 0.1 written in draft 1.7**; stays a draft until the owner approves it and master AM-K1 is adopted. Document review |
| CK-2 | Arrow kit and diagram view (section 5) | L | CK-1 | Unit: arrow length and direction against input to 0.5° and 1 px; Collect the arrows preserves each vector; reduced motion; contrast in both themes |
| CK-3 | Construction kit | L | CK-1 | Unit: KC4 marking on synthetic constructions; keyboard route end to end; axe |
| CK-4 | Strobe bench kit (section 5): six part builders, the two views, the marks | L | CK-2 | Unit: dot positions equal the model's at t = k Δt; peak-hold flag equals the model's maximum after a full sweep; velocity pair symmetric. Harness test as `tests/plant/`: the front view is true to scale within 1 px; arrows hidden in Tilt view; the Poster rung shows the same marks. Size of the kit and of the lighting printed |
| CK-5 to CK-9 | K01 slices a to e | M each | CK-2, CK-3 (c), CK-4 (e), FK-1, FK-2 | a: review. b: fixtures at 10⁻⁹. c: X1 count test, sentence tests. d: no "not written yet". e: e2e drag to outcome, guess, cases, learned line, a11y sweep |
| CK-10 to CK-14 | K02 slices a to e | M each | K01 | As K01 |
| CK-15 to CK-19 | K05 slices a to e | M each | K01 | As K01 |
| CK-20 to CK-24 | K06 slices a to e | M each | K02 | As K01 |
| CK-25 to CK-29 | K04 slices a to e | M each | K01, K02, CK-3 (c) | As K01 |
| CK-30 to CK-34 | K03 slices a to e | M each | K01, K02, X-2 | As K01 |
| CK-35 to CK-39 | K07 slices a to e | M each | K03, K05, X-2 | As K01 |
| CK-40 | Chapter page `#/chapter/K`, plant map second row, bench walk order (KD-10) | M | All stations | e2e walk of seven stations; honest availability |
| CK-41 | Chapter acceptance record | S | X-4, student test | Section 9 checklist filled with evidence |

Forty-two pull requests, as before. The shared aids of 4.6 (KF1, KF2, KF5 to KF9, KF12) are parts of the bench kit and are built in CK-4; KF13 belongs to the construction kit, CK-3; the sentence limits are tested in each station's slices c and e (Q13). Both kits grow and are not estimated; CK-4 is now size L, and each slice e now builds a rig instead of an overlay, which is more work per station than drafts 1.0 to 1.2 assumed and is not estimated. The topic order K01, K02, K05, K06, K04, K03, K07 is master Q3's order for the K topics. The second review advises building 2.5, 2.2 and 2.7 first as prototypes; 2.5 needs the rig and the model of K01, so the order here already gives 2.1, 2.2, 2.5 as the first three, and the five-student test (KD-5) is the point at which the strobe bench idea is kept or changed. Both reviews name the same three stations for that test: 2.2, 2.5 and 2.7. Master Q3 places D01 to D03 between K06 and K04; whether Chapter 2 is finished first is decision KD-3.

**8.3 What can start without faculty.** CK-1 to CK-4 contain no learner science. Slices b (models) can be built and tested against the reference run. Slices a, c, d and e carry learner wording and numbers and stay "draft" on screen until the faculty items close, as the Chapter 1 stations do.

## 9. Quality bar: when a topic and a station are done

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

## 10. Risks

| Risk | Guard |
|---|---|
| The Plant visit and the Experiment become two copies of one screen | Different jobs (section 1); a station shows dots and at most two arrows, never the diagram (KS2); "Different from the Experiment" row in every station table |
| Seven tabs for each of seven topics tire a learner studying alone | The station is labelled optional, about 2 minutes (KS3); the walk on the chapter page is one Next control |
| A code-built rig looks like boxes and cylinders again | One kit of six parts with chamfers, bushings and stepped pins (KS8); one rig is shown to the owner before the other four are modelled (KD-9) |
| Dragging on the stage fights with scrolling on a phone | KS10: locked camera, stage at most half the screen, drag only on the handle, large buttons below |
| The learner scrubs to the answer before predicting | The peak-hold flag is locked until the guess has been shown (KS2) |
| A sampled value is shown as an exact result | Peak-hold and velocity pair rules (KS2): "seen so far", "about", and the model's value |
| A tilted view falsifies lengths | Front view for every measurement; arrows hidden in Tilt view (KS7); harness test in CK-4 |
| The learner thinks the arrow follows the hand | Mode badge and slow-motion factor always on screen (KV5) |
| The triangle is taught as a recipe, or with the relative velocity in the wrong place | Collect the arrows first, construction second; head-to-tail rule of KV4 |
| Turning-speed ratio read as a ratio of end speeds | 2.4 names it "turning speed" and gives both ratios (13.4) |
| Acceleration read as force | KS4, Q8 |
| Words too hard for a second-language reader | Plain words on entry, examination terms in the outcome and More (KS10) |
| A difference too small to see on a phone (4.16 against 4.00 m/s) | The flag, the notch on the speed bar and the mid-stroke line carry it, not the eye (2.2) |
| Two correct solutions appear to disagree; names of the dead centres reversed | Assembly, zero and stop names stated (KV6); FK-7, FK-11 |
| Small Coriolis values (below 1 m/s²) look negligible beside 514 m/s² | Scales are per station (KV2); on the slotted arm the Coriolis part (2.00) is larger than the part toward the pivot (0.20 to 1.20) throughout `[Derived]` |
| The learning aids become the clutter | One caption at a time, older marks fade, hints only on request (KF4, KF5); counted in Q14 and Q15 |
| A slow learner is never tested with the design | KD-5 asks for at least two students who find the subject hard; the aids are cut or kept by what they do |
| Scope grows to more rigs or a pin-jointed six-bar | Five rigs for seven topics (KS1); G-07 |
| K topics start before Chapter 1 gates | Section 0; nothing here authorises a start |

## 11. Decisions and open items

### 11.1 Owner decisions, with a recommendation each

| ID | Decision | Recommendation |
|---|---|---|
| KD-1 | Is Chapter 2 the Kinematics family, K01 to K07? | **Decided: yes** (owner, 18 December 2026, decision card in the project thread). It was the recommendation: it is how the repository is already organised |
| KD-2 | Second visit to the same four machines, with no new machine? | **Decided: no** (owner, 18 December 2026, 13:29 UTC). No whole machines; a new experience on the basic mechanisms only (section 0.5). The recommendation here was yes and is withdrawn |
| KD-3 | Finish K01 to K07 before D01 to D03, or keep master Q3's interleaving? | **Decided: finish K01 to K07 first** (owner, 18 December 2026, 15:47 UTC, decision card "Accept all six"). Needs a one-line queue amendment in the master, proposed as AM-K1 in the chapter SSOT; it is not applied to the master. Recommendation was: finish the chapter first |
| KD-4 | Second-visit order by machine (7.2) or by topic number? | Falls away with KD-2. Replaced by KD-10 |
| KD-5 | A five-student test per topic as part of "done" (Q11)? | **Decided: yes** (owner, 18 December 2026, 15:47 UTC, decision card "Accept all six"). At least two of the five students find the subject hard |
| KD-6 | K07 prerequisites K03 and K05, replacing K02 and K05? | **Decided: yes** (owner, 18 December 2026, 15:47 UTC, decision card "Accept all six"). K07 has prerequisites K03 and K05. K07 topic SSOT revision 0.2 (slice a) states K03 and K05 |
| KD-7 | Declared speeds 10 rad/s (four-bar), 100 rad/s (slider-crank), 30 rev/min (crank and slotted lever)? | **Decided: yes** (owner, 18 December 2026, 15:47 UTC, decision card "Accept all six"). The declared speeds stay drafts, pending faculty item FK-1 |
| KD-8 | Is the strobe bench of draft 1.4 (section 1, rule 4.4, heading 8 of each topic) the Plant visit of Chapter 2? | **Decided: yes** (owner, 18 December 2026, 15:47 UTC, decision card "Accept all six"). It was the owner's direction (basic mechanisms only; the first review as the base), and both reviews reached the same split of the two tabs. From 15:41 to 15:47 UTC it was a working assumption |
| KD-9 | Build each station in 2D first (the Poster rung), and model one rig for the owner's eye before the other four? | **Decided: yes** (owner, 18 December 2026, 16:16 UTC, "make appropriate decisions for chapter 2 open decisions ... make decisions yourself and close"; closed on the recommendation). The learning is settled before any part is modelled, and the look is judged once, early |
| KD-10 | Bench walk in the first review's order (2.2, 2.1, 2.3, 2.4, 2.6, 2.5, 2.7), topic IDs and display order unchanged? | **Decided: yes** (owner, 18 December 2026, 16:16 UTC, "make appropriate decisions for chapter 2 open decisions ... make decisions yourself and close"; closed on the recommendation), as a hint and a walk order only (7.2); the five-student test can overturn it |
| KD-11 | Should a K topic offer the strobe bench **before** the Experiment (the first review's question)? | **Decided: not now** (owner, 18 December 2026, 16:16 UTC, "make appropriate decisions for chapter 2 open decisions ... make decisions yourself and close"; closed on the recommendation). The tab order is a Chapter 1 rule (N1); changing it for one chapter is a navigation change of its own. Ask the five students which they opened first |
| KD-12 | Adopt the learning-friendliness rules KF1 to KF13 (4.6) as part of the strobe bench design? | **Decided: yes** (owner, 18 December 2026, 15:41 UTC, "i approve your suggestions"). They add shared-kit work to CK-4 and CK-3, which is the cost; each can still be cut on its own if the five-student test shows it does not help |
| KD-13 | Read X1 (the Chapter 1 clutter budget) as limits on the **entry state** only, as its own words say ("testable entry-state defaults"), so that aids appearing after the action (Replay, Hint, Continue, Clear marks) do not count against the five controls? The Hint link is treated as part of the instruction line | **Decided: yes** (owner, 18 December 2026, 15:47 UTC, decision card "Accept all six"). Q2 tests the entry state and Q15 the aids |

### 11.2 Faculty items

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

## 12. Honest limits

- No lecture notes and no textbook were read for this plan. Every statement about usual teaching is `[Memory]`.
- The numbers are correct for the stated ideal models. They are not measurements of any real engine, shaper or clamp.
- The 28 solved and practice cases are new. They are not taken from any book, and they have not been compared with the notes.
- Assessment items are specified by type and count, not written.
- Nothing was built, so no claim is made about frame rate, code size, legibility of the dots on a phone, whether a code-built rig looks real enough, or whether students learn more this way.
- The strobe bench is the first outside review's design with parts of the second, merged here at the owner's direction. Neither review ran anything with students; the learning research the first cites and the textbooks both name were not opened or checked. The first review's opening lines (its Part A, before the interaction designer's paragraph) did not reach this plan in the full file; they are known only from the earlier, differently worded paste.
- The design positions of section 3 and the learning-friendliness rules of 4.6 are untested with students. The sentence limits (one outcome sentence, 25 words, two quantities), the 15-second hint delay, the quarter-speed replay and the minimum sizes of KF12 are proposals, not measured values.

## 13. Outside review record (18 December 2026)

**13.1 What was received.** Two answers to `OUTSIDE_REVIEW_PROMPT.md`, supplied by the owner in the project chat. Neither system is named here because the owner did not name them. The **first review** arrived twice: at 14:33 UTC as pasted text that stopped inside K05, and at 15:09 UTC as a text file that is complete from the interaction designer's paragraph of its Part A to the end of its Part D. The two texts are not word for word the same (the file calls the concept the "Kinematics strobe bench", sizes the slotted lever at 360 mm and the wheel at 50 mm; the paste said "strobe bench", 100 / 50 mm pivots and crank, and the same wheel). **The file is the one used here.** The **second review** is complete. Both are suggestions: nothing in them is a source, and every number below was recomputed with `reference/ch02_reference.py`.

**13.2 What comes from where.** The owner's direction: the first review is the base; the second is taken where it is better.

| Part of the plan | From the first review (base) | From the second review | Added or changed here, and why |
|---|---|---|---|
| Concept (section 1, KS1) | A machined rig on a dark bedplate with an etched scale, watched through equal-time flashes; the bedplate is the instrument; no dials or wiring | The split of jobs: the station gives evidence, the Experiment the explanation | Name kept: "strobe bench" |
| Camera (KS7) | Locked camera, no orbit; one Tilt view toggle; 2.4 always flat | Measure only in a view square to the motion | Front view is the default and arrows hide in Tilt view. The review made the tilted view the default; 12° off axis costs up to 2.2 percent of a length, and 2.2 teaches a 4.0 percent difference |
| Parts (KS8) | One kit of six machined parts; stepped pins and staggered planes; one small studio environment | Mechanically correct profiles before decoration | Whether the lighting can be generated in code is left to CK-4 |
| Marks (KS2) | Strobe dots at equal times; peak-hold flag; guess before the flag unlocks; chalk trace | "Seen so far" against the model's maximum; the velocity pair | Slotted lever flashes every 1/12 s instead of 0.05 s, for whole counts |
| Visual language (KV1) | The whole table: heads, lines, marks, letters, colours; the 8 px rule | Never two unlabelled arrows of different quantities on one point | Colours accepted only after the contrast check |
| Slow motion and modes (KV5) | The 1/20 badge at 100 rad/s; the mode badge | "Move the crank to choose its position" | Factors for the other rigs are new |
| Convention (KV6) | Open assembly with B above the frame line; extended and folded stop | State assembly and zero everywhere | All tables regenerated in the open assembly in draft 1.5; a comparison rule with Chapter 1's mirror assembly stays in KV6 |
| 2.1 | Question, entry, action, dots and arrows, outcome, three cards, cuts | Carry the position into the Experiment | Wording: "the coupler is turning about B" for the review's "without pushing it" |
| 2.2 | Rail, badge, mid-stroke line, notch, flag, outcome, three cards | Fastest, mid-stroke and 90° as three marks | The bar passes the notch at 61°, not at 75° (13.5) |
| 2.3 | Ticks above and below the rail, lever ruler, top-speed markers, outcome, three cards | The two arcs of the crank's turn; average against top speed | The review's own alternative layout is used (rod pin on a rear boss at 180 mm), because its preferred 360 mm lever is outside the M05 model (FK-12) |
| 2.4 | Flat view, wheel, Test Pin, nudge, arc check, three cards, cut | Keep the four-bar; keep the two kinds of centre apart | The plan's wheel (100 mm, 1.00 m/s); a rim point level with the centre is added, because the lines from the centre and the top do not cross (13.4) |
| 2.5 | Entry at 38°, step across the stop, single arrow at the stop, the 3.00 + 1.50 reason, two of the cards | The change of velocity before the arrow; the crank pin card | The review's mid-swing card is left to the Experiment, as the review suggests |
| 2.6 | Twin bars on the slider, flags at the stops, outcome, two of the cards, stop names | The flag of 2.2 kept; straight-line qualifier; short formula left to the Experiment | "Double the crank speed" replaces the short-formula card |
| 2.7 | Slotted arm, witness plate, chalk spiral, the arrow and its rule, outcome, Lock the block, Slide inward | Stop the arm (sliding alone); the part toward the pivot always shown; the name after the observation | The slotted lever card moves to the Experiment, as the review suggests |
| Bench walk (7.2) | 2.2 first, then 2.1; 2.6 before 2.5 | Keep K01 to K07 | IDs and display order fixed; the walk order is decision KD-10 |
| Phone rules (KS10), risks | All five risks | Its risk table | Merged in section 10 |
| Build (KS5, 8.2) | One shared kit first | 2D before 3D; 2.5, 2.2, 2.7 as the first test | KD-9 |

**13.3 Where the two reviews disagree, and the choice.**

| Point | First review | Second review | Choice |
|---|---|---|---|
| Default view | Tilted 12° with slight perspective | Aligned for any measurement | Front view default, Tilt as a toggle (KS7) |
| Arrows on the bench | Velocity arrows from the start of the run | Dots first, arrows on request | First review: dots and arrows together, in the front view |
| Slotted lever | 360 mm lever (or a rear boss at 180 mm) | Keep 180 mm as the output-pin radius, lengthen the slot | The same thing as the first review's alternative; adopted |
| K03 lead idea | Time and top speed together | Time first, top speed later | First review's single outcome line, with the second's rule on the word "ratio" |
| K04 cases | Slider-crank and four-bar ratio, and the moving centre | Four-bar only, no ratio | First review's three cards, with the "Kept apart" row |
| K06 short formula | A card on the bench | In the Experiment | Second review: the Experiment already has it (activity 3) |
| K07 | Chalk spiral; slotted lever as third card | Turn, slide, both; slotted lever in the Experiment | Both: the spiral run, then Lock the block and Stop the arm |
| Order | 2.2 before 2.1, 2.6 before 2.5 | Topic order | First review, as a walk order (KD-10) |
| Numbers in the outcome line | Always | Words first, numbers after a tap | First review; KV8 allows two numbers after the action |
| Colours | A named palette with values | A different set | First review's (KV1) |

**13.4 Corrections to this plan and to the prompt that the reviews brought out.** Each was checked before it was accepted.

| Item | Was | Now | Check |
|---|---|---|---|
| Collect the arrows (KV4; prompt item 2) | "each arrow to a common start point" | Point velocities to the pole; the relative velocity joins their heads | Both reviews. Experiment activity 2 of K01 already described it this way; the rule and the prompt were loose |
| Short-formula error (K06 activity 3) | "never more than 1.24 %" | "about 1.24 % at most" | 1 / √(n² - 1) - 1 / n = 1.2428 % at 90° for n = 3.5 `[Derived]`; likewise 3.6436 % for n = 2.5 and 0.4124 % for n = 5 |
| Four-bar assembly | Mirror assembly, not stated | Open assembly stated as the convention (KV6) | Both sets of angles reproduced: 48.19° and 240.00°, and 311.81° and 120.00° `[Derived]`. The M03 model accepts either `[Repo]` |
| Names of the dead centres (prompt, section 7) | "outer" for 514 m/s², "inner" for 286 | "Extended stop", "folded stop"; textbook names withheld | The first review says the prompt had them reversed against the textbooks. Not verified: no textbook was opened (FK-7) |
| "Rocker speed / crank speed = 0.26" (prompt) | Ambiguous | Turning-speed ratio 0.26; end-speed ratio 0.61 | Both reviews; 2.4 "Kept apart" |
| K04 question (prompt) | "Why can one link stop while another still moves?" | "About which point is a moving part turning at this instant?" | Both reviews: the old question describes a dead centre, which is K01 and K05 |
| K07 entry (prompt) | Two mechanisms | The slotted arm only | First review: one mechanism in view (X1) |
| "Lever 180" (prompt) | Read as the lever's length | Rod-pin radius; slot to 320 mm | The preset is valid as kinematics; a single bar 180 mm long could not hold the block, which travels 100 to 300 mm |
| Ram guide height and rod side (prompt) | Missing | KV6 | The M05 model fixes both `[Repo]` |
| Slow motion not declared | "Play is slowed for viewing" | The factor is printed (KV5) | 100 rad/s at 30 frames per second is 191° per frame `[Derived]` |
| Wheel construction (first review, K04) | Lines at right angles to the arrows of the centre and the top "meet at" the contact point | A rim point off that line is used | Those two lines are the same vertical line; they do not fix a point `[Derived]` |
| Peak-hold flag | "largest value seen so far" | Seen so far while part way; the model's maximum after a full sweep | Second review |

**13.5 Numbers in the two answers, checked.** All `[Derived]` here.

| Claim | Checked value | Result |
|---|---|---|
| First: four-bar stops 48.19° and 240.00°; fastest 0.43 m/s near 355°; 0.85 m/s at 20 rad/s | 48.19°, 240.00°, 0.4265 m/s at 354.52°, 0.853 | Agree |
| First: 5.28 m/s² (4.50 / 0.8518) and 1.52 m/s² (1.50 / 0.9897); 21.13 at twice the speed | 5.2827, 1.5155, 21.131 | Agree |
| First: four-bar at 300°, crossing 16.63 and 63.37 mm, ratio 0.26; at 60°, -13.02 mm, ratio 0.14 | 16.63, 63.37, 0.2624; -13.02, 0.1400 | Agree |
| First: slider fastest 4.16 m/s at 75.14°; rod 100 mm, 4.31 at 70.7°; rod 280 mm, 4.04 at 82.0° | 4.161 at 75.14°; 4.314 at 70.73°; 4.041 at 82.03° | Agree |
| First: the slider "crosses past the 4.00 notch at 75.14°" | It first reaches 4.00 m/s at 61.04° and peaks at 75.14° | Wording slip; 2.2 uses 61° |
| First: 514 and 286 m/s²; rod 280 mm, 457 and 343; short formula out by 4.97 m/s² at 90° | 514.29, 285.71; 457.14, 342.86; 4.97 | Agree |
| First: slotted lever times 1.33 and 0.67 s; crank 60 mm, 145.1° and 214.9°, ratio 1.86 | 1.3333, 0.6667; 145.08°, 214.92°, 1.857 | Agree |
| First: 360 mm lever, guide at 336 mm: 0.38 and 1.13 m/s, ratio 3 | 0.3775 and 1.1316 m/s, ratio 2.998; the tops fall at 85.0° and 270.7°, a little off the middles | Agree to the digits given |
| First: Coriolis 2.00 m/s²; part toward the pivot 0.20 to 1.20; 0.50 s and 57.3°; slotted lever 0.86, zero four times | 2.00; 0.20 to 1.20; 0.50 s, 57.30°; 0.8618 | Agree |
| First: 955 rev/min; 191° per frame at 30 frames per second | 954.9; 190.99° | Agree |
| Second: its table D1 (18 values) | 17 reproduced to the digits given; the acceleration at the second stop is 5.28271 m/s² here against its 5.28268 | Agree to five figures |
| Second: mid-stroke at 81.79°; travel 35.18, 40.00, 45.84 mm | 81.787°; 35.18, 40.00, 45.84 | Agree |
| Second: Coriolis part zero at 0°, 120°, 180°, 240° | 90°, 210°, 270°, 330° in the M05 convention, which is turned 90° from the one it used | Agree |

**13.6 Not adopted, and why.**

| Item | From | Reason |
|---|---|---|
| "Under 250 KiB per station and 30 frames per second" | First | An opinion; nothing was measured (7.4) |
| The chalk spiral as a way to "see the sideways acceleration" | First | The trace is kept; the claim is not. A locked block also draws a curve, so the curve does not single out the Coriolis part (KS2, 2.7) |
| "Pushes", "pulls", "lever-arm ratio" | First | Force words (KS4). The distances 100 and 300 mm are kept |
| 360 mm slotted lever as the preset | First | Outside the M05 model; offered to faculty (FK-12) |
| Wheel of 50 mm at 0.20 m/s | First | The plan's wheel is kept so that station and Experiment show one wheel; the teaching is the same (0, v, 2v) |
| Plant visit before the Experiment in the tab order | First (as a question) | A Chapter 1 navigation rule; decision KD-11 |
| Words first, numbers after a tap | Second | The owner's base is the first review; KV8 already limits the numbers |
| A printable true-scale sheet for pencil work | Both | Worth doing, but it is a Solved problems item (slice d), not part of a station |
| The learning research cited by the first review; the textbooks named by both | Both | Not opened or checked here; they carry no weight in this plan |

**13.7 Overlap and regeneration, done in draft 1.5.** The Experiment activities were written when the station was a whole machine. With the bench doing the finding, five of them repeated a station; each is re-cut so that the Experiment keeps to its own job (arrows, diagram, construction).

| Item | Repeated or conflicted with | Done in draft 1.5 |
|---|---|---|
| K02 activity 2, Find the fastest point | Station 2.2 | Now "Why faster than the pin": opens at the fastest point found on the bench and collects the arrows there |
| K04 activity 1, The still point of a rolling wheel | Station 2.4, entry | Now "Speed from the still point": keeps the arrows and the rule speed = turning speed x distance from the contact point |
| K04 activity 2, Find the rod's still point | Station 2.4, second card | Now "Construct the rod's still point" with one construction tool (KC1, KC2); K04 slice c waits on CK-3 |
| K06 activity 2, The two ends are not alike | Station 2.6 | Now "The two parts at each stop": the crank pin's 400 m/s² and the rod's 114 m/s², the same way at one stop and opposite at the other |
| K07 activity 1, Slide on a turning arm | Station 2.7 | Now "Which way does it point?": the four cases of direction as a pointing exercise |
| Four-bar tables in headings 5, 7 and 9 of K01, K04, K05, and the reference output | The convention of KV6 | Regenerated with `branch=+1`; the reference output is regenerated; positions at the eight tabled angles equal the M03 model's `queryAt` with `branch: 1` `[Run]` |
| "Outer end" and "crank end" in K02 and K06 | The stop names of KV6 | Replaced with "extended stop" and "folded stop" |

Also open: the K04 Overview and its solved cases still use the toggle linkage of Chapter 1 as their example. It is a bare linkage there, not a machine view, so the owner's direction does not forbid it, but the station no longer leads to it (FK-13).

**13.8 Learning-friendliness review (owner request of 15:33 UTC).** The seven station tables of draft 1.5 were read as a first-time, slow learner would meet them, and counted with a small script over the table text (words split on spaces; quantities as KF3 defines them; the figures counted before were figures with units, so multiplier words such as "half" made the true counts slightly higher).

| Station | Quantities in the outcome line, before and after | Longest outcome sentence, words, before and after | Outcome line, words, before and after | Words in "What appears", steps |
|---|---|---|---|---|
| 2.1 | 3 and 2 | 24 and 21 | 33 and 21 | 101, 3 |
| 2.2 | 5 and 2 | 23 and 22 | 38 and 22 | 100, 4 |
| 2.3 | 8 and 2 | 19 and 20 | 50 and 20 | 88, 4 |
| 2.4 | 3 and 0 | 15 and 20 | 40 and 20 | 73, 3 |
| 2.5 | 3 and 2 | 31 and 20 | 31 and 20 | 139, 4 |
| 2.6 | 2 and 2 | 30 and 23 | 30 and 23 | 84, 4 |
| 2.7 | 3 and 1 | 19 and 19 | 42 and 19 | 90, 3 |

Findings: six of the seven outcome lines broke the limit of two quantities that the plan itself set (KV8), and all but two ran to two or three sentences against X1's one (the second pass of 13.9 brought them to one sentence each); two outcome sentences ran to 30 words or more; each station asks the learner to take in 73 to 139 words of "what appears" in three or four steps. No number in the outcome lines changed: the numbers that left the outcome line are in the Why? rows, and each was taken from the station's own tables or from section 5 of its topic. In the rewrite, 2.3's "3 times closer" became "one third as far" (100 mm against 300 mm), which is what the numbers say. Two learned lines (2.3, 2.6) were split; the 2.6 one had run to 26 words.

**Considered and not adopted.**

| Idea | Reason |
|---|---|
| Speed shown as a colour ramp along the trace | A second code for what the dots already say; colour would carry meaning that must not rest on colour (master U6); more clutter, not less |
| Ghost images of the whole link at every flash | Clear on the slider-crank, a thicket on the four-bar; the dots at the marked points say the same |
| A live graph of speed against crank angle | Reading a graph is a second skill; it belongs to a Solved problems or Experiment item if faculty want it |
| Photographs of real machines | Uncleared figures are barred (AGENTS rule 5), and the whole-machine view was ruled out (KD-2) |
| Narration and sound | The owner deferred sound earlier in the project; a script and a voice would also need review |
| Points, badges or streaks | Nothing in a K station is marked; they would turn a look into a test |
| A "check yourself" question after the learned line | A fourth interaction in a two-minute station; the what-if cards already let the learner test a guess |

**13.9 Hardening pass (owner go-ahead of 15:41 UTC; documents only).** The plan was checked against itself, against the Chapter 1 clutter budget it inherits (KN1), and against the reference run.

| Check | Result | Fix |
|---|---|---|
| Every rule, decision, item and quality id used is defined (114 ids); every section reference resolves | Pass | None |
| Dot-gap lists recomputed from the reference script: 2.1 (31 gaps at B, 5.99 mm at A), 2.2 (15 tick gaps, widest between 30.6 and 38.9 mm of travel), 2.7 (10 spiral gaps; the block's speed 0.51 to 0.78 m/s; one-decimal values round correctly) | Agree | None |
| 2.5 velocity pairs, quotients and stop accelerations (5.275 against 5.2827; 1.518 against 1.5155; 21.13 and 6.06 at 20 rad/s; sin 0.8518 and 0.9897) | Agree | None |
| 2.3 reversals at 210° and 330°, forward 240° and return 120°, top speeds 0.1885 and 0.5655 m/s, crank 60 mm: 0.1305 and 0.2424 m/s | Agree (the angles to the 0.05° of the scan grid) | None |
| Draft 1.6's aids against X1: outcome text one sentence | Failed: outcome lines had two or three sentences, and the plan had no recorded exception | Outcome lines are one sentence of at most 25 words (KF3, Q13) |
| Aids against X1: no tour, pop-up or movement on entry | Failed: KF1 opened with a demonstration | KF1 is learner-started, offered in the first caption and in More |
| Aids against X1: five persistent controls on entry, Next and More counted | Failed: the strip plus Names, Tilt, lesson and Next exceeded five | KF12 fixes the five; everything else appears after the action or sits in More; KD-13 asks the owner to confirm the entry-state reading |
| Aids against X1: one instruction sentence | Failed: KF7's extra sentence | KF7 uses the dot label "Guess (not marked)" |
| Numbers on entry against X1 | Failed: station 2.2 showed four figures on entry; four stations did not state the declared speed that KV5 requires | KV8 allows two figures on entry (declared speed and one reference value); the entry rows of 2.2 to 2.6 are corrected |
| Contradictions between rules | KS10 (examination terms in the outcome line) against KF11 (only after FK-15); KF4 "Next continues" against the station's Next | KS10 points to KF11; the same Run button reads Go on |
| Force words in learner sentences (KS4) | None; the words occur only in the rules that forbid them | None |

Left as it is, and said so: the colour values of KV1, the learning-design advice behind 4.6, every `[Memory]` statement and every draft sentence stay unverified until faculty review (FK-9, FK-13, FK-16); no sentence-limit or size value is measured.

**13.10 Slice a of K01 to K07 (owner word "go", 18 December 2026, 15:55 UTC; documents only).** The seven topic SSOTs were rewritten to the topic template, revision 0.2 (`topics/K0n-*/SSOT.md`; the starters' sections 1 to 6 are replaced, their hand-checks kept as fixtures K0n-F0). Each file maps every objective to its task, its two unseen items and its fixtures, gives the derivation, the input tables against the real domains of the owner models (M03, M04 and M05 were read in the repository), and the fixtures with expected values computed by `ch02_reference.py`. Totals: 141 fixtures, 52 unseen items (eight for each topic with four objectives, six for K03 and K07, which have three), 24 findings. The plan's sections 6.1 to 6.7 are copied into the files' sections 1 to 5 as their starting text; from now on each topic SSOT is the authority for its topic and this plan is not edited in step with it.

| Finding | Where | Action |
|---|---|---|
| The zero of the piston's acceleration is at 75.1356°, not 75.139° (bisection of the exact formula, and the speed peak of K02 agree to 1e-8 rad); the short formula there is 3.33 m/s² at 75.14° as the table says | K06 table above, K06-F4, K06-F19 | Plan corrected in this draft |
| The ratio of the ram's top speeds equals (d + r)/(d - r) for the cases computed (K03-F8 to K03-F10 and item K03-T6), because the greatest speeds fall at 90° and 270° where the rod is not turning; not proved for every geometry | K03 | Recorded as a finding |
| K07's prerequisites K03 and K05 are now stated in the K07 file (KD-6) | K07 section 1 | Done |
| LO3 of K01 and the calculation objectives of K02, K04 and K06 have no Experiment task of their own and are carried by Concepts, Solve and the station | K01, K02, K04, K06 findings | Slice c decides whether a More row is added |
| "What made it come back?" invites a force answer (KS4) | K05 | Slice c to consider "What turned it round?" |
| The toggle clamp has presets and fixtures but no Experiment task or item | K04 | Scope question for faculty (FK-6) |

Not verified in slice a: the derivations (checked by two methods, but read by no reviewer), every `[Memory]` statement, the item wordings, the input bounds marked `[New]` (they are test bounds, not syllabus limits), and the claim that the three M07 ratios equal `armPerHandle` (taken from the earlier run, plan 6.4).

## Appendix A. Files read

`AGENTS.md`; `SSOT.md` (P1 to P3, A3, L1 to L3, U1, U2, U7, S3, S5, E1, Q3); `TOPICS.md`; `topics/TOPIC_TEMPLATE.md`; `docs/PARALLEL_AUTHORING.md`; `docs/STATUS.md` (head and last entry); `docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md` (summary, Parts B and C, phase tables); `chapters/CH01-mechanisms-machines/MASTER_PLAN.md` (whole); `chapters/CH01-mechanisms-machines/SSOT.md` (sections 0 to 5A, outline of the rest); the seven K starters and `draft/PROMPT.md` of K01; `src/shared/catalogue.ts`; `topics/M03-four-bar/model.ts` and `station.ts`; `topics/M04-*/model.ts` and `station.ts`; `topics/M05-*/model.ts` and `plantStore.ts`; `topics/M07-*/model.ts` and `station.ts`; `topics/M01-links-joints/Plant.tsx` (imports); `scripts/verify-dist.mjs` (station assets). Not read: the remaining sections of the master, the M06 and M08 topics, any test file other than `topics/M03-four-bar/tests/station.test.ts` lines 22 to 42.

## Appendix B. Reproducing the numbers

```
cd chapters/CH02-kinematics/reference
python3 ch02_reference.py > ch02_reference_output.txt
```

Python standard library only. The last line of the output reports the largest disagreement between the two methods. `[Run]` on 18 December 2026: velocity level 3.52 x 10⁻⁹, acceleration level 6.93 x 10⁻⁷ (the size expected of the finite-difference step, not of the closed forms).

`[Run]` Positions were also compared with the application's own models (`queryAt` of M03 and M04, `cslRun` and `cslPose` of M05, `toggleAt` and `armPerHandle` of M07) at 16 poses by loading the TypeScript files under Node 22 with type stripping: every coordinate agreed to the three decimals printed, the M05 run reported reversals at 210° and 330° and a time ratio of 2, and `armPerHandle` returned -0.6678, -1.1820, -0.4363 and -0.0396 at handle angles 105°, 55°, 15° and 6°, as the reference does. That comparison was made in the mirror assembly (`branch: -1`). After the switch to the open assembly in draft 1.5 the four-bar positions were compared again at 0°, 30°, 60°, 90°, 120°, 180°, 240° and 300° with `branch: 1`: every coordinate agreed to three decimals `[Run]`. Both comparisons are one-off checks, not repository tests.
