# Chapter 3 master plan: Gears (G01 to G07)

**DRAFT 0.2** | 22 December 2026 | Proposal for owner and faculty review | Non-normative | T0/T1 academic authoring under [`docs/PARALLEL_AUTHORING.md`](../../docs/PARALLEL_AUTHORING.md) | Source review **BLOCKED** (the lecture notes are private and not in this repository)

This document plans the Gears family topic by topic: the one idea of each topic, the wrong idea it removes, objectives, activities, one Experiment worth building, the numbers that appear and how each was checked, and the order of a build. It changes no SSOT, gate, approval, code or existing file. Nothing in it authorises implementation: the master [`SSOT.md`](../../SSOT.md) and the gates in `docs/STATUS.md` prevail. Every topic stays `status: "draft"` and no topic becomes eligible for production by anything written here. Baseline read: local branch `integration/wave1-2026-12-22` at `2f8ea5d` (22 December 2026).

Every heading below is a draft. Where a section is a proposal the owner or faculty must decide, it says so.

**Draft 0.2** answers an independent review of draft 0.1: twelve errors and thirteen smaller points, every one checked against the reference script and found to be right (section 11 lists each and where it is fixed). It also records the coordinating session's working decisions (section 9; provisional, not an approval) and adds a build contract for seven topic sessions (section 10). The fixtures grew from 131 to 171.

## 0. How to read this plan (draft)

**0.1 What "Chapter 3" means here.** The repository defines one optional chapter document per topic family (master P2) and lists the families in the order Mechanisms, Kinematics, Gears, Cams, Friction and drives, Dynamics and vibrations (master U1; `src/shared/catalogue.ts`). Chapter 1 is Mechanisms (`chapters/CH01-mechanisms-machines`) and Chapter 2 is Kinematics (`chapters/CH02-kinematics`, owner decision KD-1 there). The Gears family, G01 to G07, is third in that order, so this plan takes it to be Chapter 3 and uses the folder `chapters/CH03-gears` `[Repo]`. **No file in the repository uses the words "Chapter 3", and the syllabus is not approved** (`TOPICS.md`: "Formal syllabus approval pending"). The chapter number and the folder name are therefore a proposal (owner question OG-1).

**0.2 Evidence tags.** Every fact carries one, as in the Chapter 2 plan.

| Tag | Meaning |
|---|---|
| `[Repo]` | Read in a file of this repository at the baseline commit. |
| `[Derived]` | Computed for this plan by [`reference/ch03_reference.py`](reference/ch03_reference.py), which shares no code with the application. Each quantity is found by two methods that share no formula wherever the physics allows it. Where the second route is only the same relation written another way, it is called a **restated check**, said so in the fixture, and counted apart (section 4.8). Output: [`reference/ch03_reference_output.txt`](reference/ch03_reference_output.txt); proposed fixtures: [`reference/fixtures.json`](reference/fixtures.json). |
| `[Run]` | Produced by a command run for this plan (appendix B). |
| `[Memory]` | Recalled from standard gear theory and from usual Theory of Machines teaching, without a book open. A **proposal that needs faculty review**. No edition or page is cited anywhere in this plan. |
| `[New]` | Proposed here. In no source. Blocked from learners until approved. |

**0.3 What was not available.** The private lecture notes (the "N" source of `TOPICS.md`) are not in the repository. No statement below claims to follow them. Which problems, figures, symbols and tooth system the notes use for G01 to G07 is a faculty item (section 7.1). No textbook was open. All theory is written in the author's own words from standard gear theory, and **every number is newly authored and computed by the reference script**; none is copied from a book or from notes.

**0.4 What this plan does not do.** It writes no lesson text for release, builds nothing, approves nothing, claims no syllabus coverage and no faculty approval. It does not edit the seven starter specifications: the changes each would need are listed in section 6. Sentences in quotation marks are draft `[New]` wording so that nothing is left to be invented later; faculty may change every sentence.

**0.5 Direction this plan works under.** Owner direction of 22 December 2026, relayed by the coordinating session: preview-only draft work on a development candidate; no approval, gate, eligibility or release status is lifted. The task given was documents and a standalone reference only: no runtime code, no `topic.ts`, no model, no component, no test, no change to an existing file. Draft 0.2 was asked for by the same coordinating session after the review; it stays inside the same limits.

## 1. The chapter in one page (draft)

**The chapter's question.** Chapters 1 and 2 asked how a linkage moves and how fast. Chapter 3 asks: **how do two shafts stay locked to an exact ratio of speeds, and how is that ratio chosen?**

| No. | ID | Title `[Repo]` | The learner's question `[New]` | The one idea `[New]` | The wrong idea it removes `[Memory]` |
|---|---|---|---|---|---|
| 3.1 | G01 | Gear terminology and ratio | One gear has 18 teeth and its partner 45. Which turns faster, which way, and how far apart are the shafts? | Two gears act like two cylinders rolling together without slip; the teeth only stop the slip. Speeds are in the inverse ratio of tooth counts | "The bigger gear turns faster" and "both turn the same way" |
| 3.2 | G02 | Involute and law of gearing | Why does a gear pair keep exactly the same ratio at every instant, even between teeth? | The line of push between two teeth must always pass through one fixed point, the pitch point. An involute does this because it is the path of the end of a taut string unwrapped from a circle | "Any smoothly curved tooth gives a steady ratio" |
| 3.3 | G03 | Contact path and sliding | How long does one pair of teeth stay in contact, and do the teeth roll or slide? | A pair touches only along a short stretch of the line of action. That stretch must be longer than the tooth spacing along the line, so the next pair arrives before this one leaves. Teeth roll only at the pitch point and slide everywhere else | "Gear teeth roll on each other without sliding" and "one pair always carries the drive" |
| 3.4 | G04 | Interference and minimum teeth | How few teeth can a pinion have before the teeth dig into each other? | The involute exists only outside the base circle. A tooth tip that reaches past the end of the line of action meets a part of the other flank that is not involute. Two separate questions follow: do these two gears interfere when they mesh (it depends on the pair), and was the gear undercut when it was cut (it depends on the cutter) | "17 teeth is the minimum" used as one answer to both questions |
| 3.5 | G05 | Simple, compound, reverted trains | Three shafts, four gears: how fast and which way does the last shaft turn? | A train's ratio is the product of its mesh ratios; gears on one shaft turn together; an idler changes the direction and never the size of the ratio | "A bigger idler slows the output" |
| 3.6 | G06 | Epicyclic trains | The ring is held and the sun is driven. How fast does the arm turn? | Every speed is the arm's speed plus what the ordinary train gives as seen from the arm. Hold the arm in your mind, work out the ordinary train, then add the arm's turn to everything | "The ratio is just the tooth ratio, whichever member is held" |
| 3.7 | G07 | Spatial gear types | Two shafts must be connected. Which kind of gear, and what ratio? | The way the two shafts lie decides the family: parallel, meeting, or crossing without meeting. The ratio is still a ratio of tooth counts; for a worm count its starts | "A worm drive's ratio depends on the worm's diameter" |

Display numbers 3.1 to 3.7 are labels `[New]`; stable IDs stay G01 to G07.

**One pair of gears runs through four topics.** The "chapter pair" `[New]` is an external spur pair with module 4 mm, 18 and 45 teeth, pressure angle 20°, full-depth teeth (addendum 1 module) and a driver speed of 750 rev/min. G01 reads its sizes and ratio, G02 watches one of its flanks being generated and meshing, G03 follows its contact point and G04 shrinks its pinion until it interferes. A learner meets one pair and four questions about it.

**Headline numbers the learner will discover** (all `[Derived]`; section 3 gives the cases):

- Chapter pair: pitch diameters 72 and 180 mm, centre distance 126 mm, the 45-tooth wheel turns at 300 rev/min the opposite way, and the teeth pass at 2.83 m/s.
- The same pinion inside a ring gear turns the ring the same way: 24 teeth inside 84 at 700 rev/min gives 200 rev/min the same way, with the shafts only 90 mm apart.
- Spread the chapter pair's shafts by 1.5 mm and ω2/ω1 does not change at all. The pressure angle rises from 20° to 21.78°. What does change is how long each pair of teeth stays engaged: 1.28 base pitches instead of 1.63. Spread them by 2.75 mm and one pair lets go at the instant the next arrives.
- Each pair of teeth of the chapter pair is in contact along 19.28 mm of the line of action, and the teeth are 11.81 mm apart along that line, so the contact ratio is 1.63: two pairs share the work for 63 % of the time and one pair works alone for the rest.
- A pair with many small teeth can do better than two: 40 and 80 teeth at 14.5° have a contact ratio of 2.16, so there are always two pairs in contact and for 16 % of the time three.
- At 750 rev/min the teeth slide on each other at 1.13 m/s where contact begins, not at all at the pitch point, and at 0.99 m/s where it ends.
- Cut both addenda of the chapter pair to 2.29 mm and the contact ratio is exactly 1. Cut them to 2.00 mm and for 11.7 % of each tooth spacing no pair is touching.
- For a 5:2 ratio at 20° with full-depth teeth the pinion needs more than 14.64 teeth to avoid interference in mesh. Fifteen would do, but 15 teeth cannot make an exact 5:2 with a whole wheel, so the smallest whole-number pair that avoids interference in mesh is 16 and 40. Against a rack the same pinion needs 18, and 18 is also the fewest teeth a rack-shaped cutter can cut at 20° without undercutting them, whatever gear the pinion later meshes with. At 25° the 5:2 pinion needs 10; at 14.5° it needs 27.
- A compound train 18 to 54, then 20 to 70 turns 1260 rev/min into 120 rev/min the same way. Adding an idler anywhere reverses it and leaves 120 unchanged.
- An epicyclic train with sun 24, planet 18 and ring 60: ring held, sun at 350 rev/min, the arm turns at 100 rev/min. Hold the arm instead and the ring turns at 140 rev/min backwards. With the ring held and 30 N m on the sun, the arm delivers 105 N m and the ring must be held with 75 N m.
- A 3-start worm on a 54-tooth wheel turns 1440 rev/min into 80 rev/min. The worm's diameter is not in that sum.

## 2. What exists today, and what is missing (draft)

### 2.1 Audit of the repository `[Repo]`

| Item | State at `2f8ea5d` |
|---|---|
| Topic specifications | Seven starters, `topics/G01-*` to `topics/G07-*`, each about 3.8 KB, "Revision 0.1-authoring", "draft (substantive T1 starter, incomplete)". Each has six short sections that mostly instruct a future author |
| Topic code | None. No `topic.ts`, model, lesson or test in any G folder; `assets/`, `reference/` and `tests/` hold a README each |
| Authoring prompts | `topics/G0x-*/draft/PROMPT.md`, one per topic |
| Chapter document for Gears | None before this folder |
| Catalogue | `TOPICS.md` rows G01 to G06 are tagged N/R2 (notes coverage, second priority group); G07 is E/R3 (extension, third group). The tags are "a provisional source classification, not a complete source audit" |
| Master queue | Master Q3 orders G01 to G06 directly after K07, and G07 much later, after M08 |
| Shared parts usable for gears | None specific. `src/shared/kinematics` holds the Chapter 2 rigs; `src/shared/construction` holds the construction kit; `src/shared/plant` the station shell. No gear outline exists anywhere |

### 2.2 Findings

| ID | Finding | Evidence | Consequence in this plan |
|---|---|---|---|
| GF-01 | The seven candidate hand-checks in the starters (section 5 of each) are all arithmetically correct | `[Derived]`: G01 gives -300 rev/min and 60 mm; G02 gives a radius of 56.569 mm (40 √2); G03 gives 1.5; G04 gives 17.097, so 18; G05 gives +100 rev/min; G06 gives 100 rev/min; G07 gives 50 rev/min | Kept as fixtures G01-F0 to G07-F0 (for G04 the fixture is `G04-R-20-1`) |
| GF-02 | The starters use two opposite ratio conventions. G01 writes the ratio as driven speed over driver speed ("external ratio -z1/z2"). G07 writes "worm ratio wheel teeth/starts", which is driver speed over driven speed | Starter G01 section 2; starter G07 section 2 | Section 4.1 fixes one signed quantity for the whole chapter and names the other one separately; faculty item FG-1 |
| GF-03 | The G03 starter gives one formula for the whole path of contact and says nothing of where it stops being true | Starter G03 section 2 | Section 3.3 splits approach and recess, says which gear's tip sets which, and gives the limit of each. The line of action and its two interference points are owned by G02 in their general form and imported by G03 and G04 (section 4.2) |
| GF-04 | The G04 starter gives the rack rule only. A pair of finite gears has a smaller limit that depends on the ratio, and a whole-number wheel can raise it again | Starter G04 section 2; `[Derived]` table in 3.4 | Section 3.4 gives the pair formula, the rack formula as its limit, and the whole-pair result |
| GF-05 | Every starter says "Propose 2d-only". Since 15 December the owner's direction for Chapters 1 and 2 is two experiential surfaces, an Experiment and a Plant visit | Starter section 4; Chapter 1 and Chapter 2 documents | Section 4.6 describes possible stations. Working decision (section 9): no stations in this pass; each topic gets a 2D Experiment rig |
| GF-06 | Every starter's header cites "Master v0.9". The master is at revision 0.11 | Starter headers; master header | Section 6: update the header when each starter is next revised |
| GF-07 | Drawing a gear with real teeth in G01 needs the involute, which G02 owns, while G02 depends on G01 for the pitch geometry. A direct import either way would make a cycle, which master A3 forbids | Master A3; starters G01 and G02 section 2 | Section 4.4 proposes a display-only tooth outline in `src/shared`; working decision (section 9): yes. Its file and props are in section 10 |
| GF-08 | G06's starter lists "underdetermined/overdetermined" as boundaries but gives no input shape in which they can arise | Starter G06 section 2 | Section 4.5 proposes inputs as a list of conditions (a speed, or two members locked together), which makes "one condition too few" and "conditions that conflict" real, testable states |

## 3. Topic plans (draft)

Every topic uses the same nine headings. Numbers are `[Derived]` unless tagged otherwise; the fixture that holds each one is named. Symbols are those of section 4.1.

Common to all seven:

- **Sections.** The six of master L1. No Plant visit in this pass (working decision on OG-2, section 9).
- **Assessment size.** Two unseen items per objective, free retry, feedback per item, no answer shown before an attempt (master L1). The items themselves are **not written in this plan**; they are written with each topic SSOT from new parameter sets run through the reference script.
- **Difficulty and time.** `intermediate`; 45 minutes estimated `[New]`, to be replaced by a measured figure if a student test is run.
- **Entry state of every Experiment.** Paused, valid, with a useful diagram (master U4).

---

### 3.1 G01 Gear terminology and ratio (draft)

**1. Identity.** Prerequisite M01 (starter). Needed skill, given as a short refresher inside the topic: the speed of a point on a turning body is angular speed times radius. Owns the pitch geometry of one spur pair and its signed ratio (section 4.2).

**2. The one idea and the wrong idea.** One idea: two meshing gears behave like two cylinders that roll on each other without slipping, and the teeth exist only to make slipping impossible. The cylinders are the pitch circles. Equal rim speeds give speeds in the inverse ratio of the diameters, and so of the tooth counts. Commonest wrong idea `[Memory]`: the bigger gear turns faster. Others: both gears turn the same way; the ratio depends on the size of the teeth; any two gears will mesh.

**3. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Point out the pitch circle, base circle, tip (addendum) circle, root (dedendum) circle and pitch point on a drawn pair, and compute pitch diameter, circular pitch and base pitch from module, tooth count and pressure angle |
| LO2 | Compute ω2/ω1 with its sign and the driven speed of an external and of an internal pair, and state the direction of each gear |
| LO3 | Compute the centre distance of an external and of an internal pair, and state the two conditions for two gears to mesh |
| LO4 | Choose whole tooth counts that give a required ratio at a required centre distance, or show that none exists |

**4. Science.** For gear k with z_k teeth and module m: pitch radius r_k = m z_k / 2. Circular pitch p = π m. Base radius r_bk = r_k cos φ and base pitch p_b = p cos φ. Tip radius r_ak = r_k + k_a m and root radius r_fk = r_k − k_f m, with k_a = 1 and k_f = 1.25 (section 4.1, GC9); for a ring gear the tip is inside the pitch circle, r_a = r − k_a m, and the root outside. At the pitch point the two pitch circles have the same velocity, so ω1 r1 = −ω2 r2 for an external pair (the pitch point lies between the two centres) and ω1 r1 = +ω2 r2 for an internal pair (both centres lie on the same side of the pitch point). Hence ω2/ω1 = −z1/z2 (external) or +z1/z2 (internal). Gear 1 is the driver and may be the larger gear: 45 teeth driving 18 gives ω2/ω1 = −2.5, a step up. The **gear ratio** G is a different quantity: teeth of the larger gear over teeth of the smaller, always 1 or more and never signed (2.5 for both 18 driving 45 and 45 driving 18). Centre distance a = m (z1 + z2)/2 (external) or m (z2 − z1)/2 (internal, gear 2 the ring). Pitch-line speed v = |ω1| r1. Dimensions: every length is module times a number; ω2/ω1 and G are pure numbers.

- **Domain** (outside it the model returns `invalid-input`): tooth counts whole, from 3 to 500; m above 0; the mesh either external or internal; the speed finite.
- **Feasibility conditions** (inside the domain; the model returns `infeasible`): for an internal pair the ring must have more teeth than the gear inside it; two gears mesh only if their base pitches are equal, which for standard teeth means the same module and the same pressure angle.
- **A ring gear with few teeth.** The tip circle of a full-depth ring lies inside its own base circle when the ring has fewer than 2 k_a / (1 − cos φ) teeth: fewer than 34 at 20°, 63 at 14.5°, 22 at 25°. No involute exists inside the base circle, so the part of such a tooth nearest the tip is not a working involute flank. Sizes and ω2/ω1 are still right (this is a pitch-circle model), so the status stays `valid` and the diagnostic `ring-tip-inside-base-circle` is added.

**5. Activity groups (three).**

| # | Group | What the learner does | Objective |
|---|---|---|---|
| 1 | Name it and size it | Switch the circles on one at a time and name each; change the module and a tooth count and watch which circles move | LO1 |
| 2 | Which way, how fast | Guess the driven speed and direction, then run; swap to an internal pair and guess again; count teeth past the pitch point on both gears | LO2, LO3 |
| 3 | Choose a pair | Given a ratio and a centre distance, pick the tooth counts; one case has no answer | LO4 |

**6. The Experiment worth building: "Two wheels, one ratio".**

| Input | Symbol | SI unit inside | Shown as | Control range | Step | Start value |
|---|---|---|---|---|---|---|
| Module | m | m | mm | 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10 mm `[Memory: usual preferred sizes; FG-2]` | list | 4 mm |
| Driver teeth | z1 | none | teeth | 12 to 60 | 1 | 18 |
| Driven teeth | z2 | none | teeth | 12 to 120 | 1 | 45 |
| Kind of mesh | none | none | External / Internal | two choices | none | External |
| Driver speed | n1 (ω1 inside) | rad/s | rev/min | −1500 to +1500 | 50 | +750 |
| Pressure angle (in More) | φ | rad | degrees | 14.5, 20, 25 | list | 20 |

- **Shown.** Both gears in end view with the pitch circles drawn and the pitch point marked; one painted tooth on each gear and a turn counter beside each shaft; the centre distance as a dimension. Base, tip and root circles appear on request. Five figures: ω2/ω1, gear ratio, driven speed, centre distance, pitch-line speed.
- **The learner changes and predicts.** Before pressing Run: which gear turns faster and which way (unmarked guess). Then: doubling z2 halves the driven speed and moves the shafts apart; changing the module changes every size and no speed; switching to internal reverses the driven direction and pulls the shafts together; making the driver the larger gear (45 driving 18) speeds the driven gear up and leaves the gear ratio at 2.5.
- **Initial state.** The chapter pair, paused, pitch circles on, other circles off.
- **Invalid and limiting states.**

| State | What the model returns (section 4.5) | What the learner sees `[New]` |
|---|---|---|
| A typed tooth count that is not a whole number (20.5) | `invalid-input`, `z1-not-integer` (G01-I1) | "A gear has a whole number of teeth." Previous result kept and labelled previous |
| Zero or negative tooth count or module | `invalid-input` (G01-I2 to I5) | Field message with the allowed range |
| Internal pair whose ring is not larger than the pinion | `infeasible`, `ring-not-larger-than-pinion` (G01-I6, I7) | "The ring must have more teeth than the gear inside it." |
| Driver speed zero | `valid`, every speed zero (G01-F4) | The pair at rest; sizes still shown |
| Driver speed negative | `valid`, both directions reversed (G01-F3) | Arrows reverse |
| Driver larger than driven (45 driving 18 at +300 rev/min) | `valid`; ω2/ω1 = −2.5, gear ratio 2.5, driven −750 rev/min (G01-F7) | A step-up pair; nothing is flagged |
| Ring gear whose tips lie inside its base circle (12 inside 30, 20°) | `valid` with the diagnostic `ring-tip-inside-base-circle` (G01-L1) | "This ring has so few teeth that the tips of its teeth are not involute. Sizes and speeds are right; the tooth shape drawn is only a sketch. At this pressure angle a ring needs at least 34 teeth." |
| Design task with no whole-number answer | `infeasible`, `no-integer-tooth-pair` (G01-F6) | "No pair of whole tooth counts fits 125 mm with this module. Try 126 mm or another module." |
| Two gears of different module or pressure angle offered as a pair | `infeasible`, `module-mismatch` or `pressure-angle-mismatch` (G01-I8, I9) | "These two cannot mesh: their teeth are spaced differently." |

Not checked by this topic, and said so on screen: whether the teeth of an internal pair foul each other when the tooth counts are close, and whether an internal pair has continuous contact. G01 is a pitch-circle model. The one tooth-shape fact it does report for a ring is the diagnostic above.

**7. Reference numbers.**

| Case | Result |
|---|---|
| Chapter pair, m 4 mm, 18/45, external, +750 rev/min (G01-F1) | ω2/ω1 = −0.4; gear ratio 2.5; driven −300 rev/min; d 72 and 180 mm; a = 126 mm; v = 2.83 m/s; p = 12.566 mm; p_b = 11.809 mm; base radii 33.829 and 84.572 mm; tip radii 40 and 94 mm; root radii 31 and 85 mm |
| Internal, m 3 mm, 24 inside 84, +700 rev/min (G01-F2) | ω2/ω1 = +0.2857; gear ratio 3.5; driven +200 rev/min; a = 90 mm; ring tip radius 123 mm (outside its base radius 118.401 mm), ring root radius 129.75 mm |
| The chapter pair driven from the wheel: 45 driving 18, +300 rev/min (G01-F7) | ω2/ω1 = −2.5; gear ratio 2.5; driven −750 rev/min; a = 126 mm; v = 2.83 m/s |
| Internal, m 3 mm, 12 inside 30, +700 rev/min (G01-L1) | ω2/ω1 = +0.4; driven +280 rev/min; a = 27 mm; ring tip radius 42.000 mm is inside its base radius 42.286 mm: `ring-tip-inside-base-circle` |
| Design: m 4 mm, a = 126 mm, ratio 2/5 (G01-F5) | z1 + z2 = 63, so 18 and 45; a search over every whole pair finds the same single answer |
| Design: m 4 mm, a = 125 mm, ratio 2/5 (G01-F6) | z1 + z2 would be 62.5: no answer |
| Module against diametral pitch | Module 4 mm is 6.35 teeth per inch of pitch diameter; module 2.5 mm is 10.16 |

**8. Solved problems and assessment shape.** Worked: the chapter pair (sizes, ratio, speed, centre distance); the internal pair. Practice: two new pairs to be generated by the script with the topic SSOT. Assessment: LO1 label four circles on an unlabelled drawing and compute one pitch; LO2 give speed and direction for an unseen pair, external then internal; LO3 centre distance, and "will these two mesh?" with one mismatched pair; LO4 choose teeth for a ratio and centre distance, one item with no answer.

**9. Left out and open.** Diametral pitch is a conversion only (GC5). Backlash, tooth thickness tolerance, strength and materials are out. Open: FG-1 (symbols), FG-2 (tooth system), FG-11 (how far internal gears go).

---

### 3.2 G02 Involute and law of gearing (draft)

**1. Identity.** Prerequisite G01. Owns the involute curve, the law of gearing, and the **line of action of an external pair on any centre distance**: its direction for each sense of rotation, its two interference points, the two points where the tip circles cut it, and so the stretch along which real teeth touch. G03 and G04 import that geometry and do not restate it (section 4.2, GE-13).

**2. The one idea and the wrong idea.** One idea: for ω2/ω1 to stay exactly constant while the teeth move across each other, the line along which one tooth pushes the other (the common normal at the point of contact) must always pass through one fixed point on the line of centres, the pitch point. An involute tooth does this without effort, because an involute is the path of the end of a taut string unwrapped from the base circle, and the string itself is the line of push. Commonest wrong idea `[Memory]`: any smoothly curved tooth gives a steady ratio. Others: contact happens only on the pitch circle; the ratio drifts if the shafts are a little too far apart.

**3. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Generate an involute from a base circle by the string construction, and compute the point, its radius and its string length for a given roll angle |
| LO2 | State the law of gearing, and mark the pitch point, the line of action, the pressure angle and the stretch of the line that real teeth use on a meshing pair |
| LO3 | Explain why an involute pair keeps a constant ratio as it turns and when the centre distance changes, compute the new pressure angle on spread centres, and say what spreading the centres costs |

**4. Science.** Involute of a base circle of radius r_b, roll angle t ≥ 0 (radians), starting on the base circle at angle 0 and unwinding counter-clockwise: x = r_b (cos t + t sin t), y = r_b (sin t − t cos t). The same point by the string: stand at the tangent point r_b (cos t, sin t) and go back along the tangent by the unwrapped arc r_b t. Radius of the point r = r_b √(1 + t²). The pressure angle at that point, α, is the angle between the tangent to the curve and the radius to the point, with tan α = t and cos α = r_b / r. Polar angle of the point: inv α = tan α − α (the involute function). The normal to the involute at every point is tangent to the base circle, the string length r_b t is the radius of curvature there, and the arc length from the base circle is r_b t² / 2. Law of gearing: if the common normal at contact meets the line of centres at P, then |ω2/ω1| = O1P / O2P; the ratio is constant if and only if P is fixed. For two involutes the common normal is the common tangent to the two base circles, a fixed line, so P is fixed and O1P / O2P = r_b1 / r_b2 = z1 / z2.

**The line of action, in its general form.** Gear 1 (the driver) has its centre at the origin and gear 2 at (a′, 0), where a′ is the centre distance in use. The operating pressure angle is given by cos φ′ = (r_b1 + r_b2)/a′, and the pitch point divides a′ as z1 : z2. On the standard centre distance φ′ = φ.

- **Which flank drives, and where the line lies.** With the driver turning counter-clockwise its teeth move upward through the mesh and the flanks facing that way push. The line of action then runs from N1 (on the driver's base circle, below the line of centres) up through P to N2 (on the driven gear's base circle, above it); its direction is u = (sin φ′, cos φ′), and contact travels along +u. With the driver turning clockwise the other flanks push and the line of action is the mirror image in the line of centres, u = (sin φ′, −cos φ′). Every length and angle below is the same for both senses.
- **Interference points.** P N1 = r_b1 tan φ′ and P N2 = r_b2 tan φ′. On standard centres these are r1 sin φ and r2 sin φ.
- **Tip crossings.** Measuring s along the line from P, positive in the direction contact travels: the driven gear's tip circle cuts the line at s_K = −(√(r_a2² − r_b2²) − r_b2 tan φ′) and the driver's at s_L = √(r_a1² − r_b1²) − r_b1 tan φ′.
- **Where real teeth touch.** One pair of teeth is in contact from the later of K and N1 to the earlier of L and N2. The length of that stretch is the engaged length. A new pair arrives every base pitch p_b, so the teeth hand over without a gap only if the engaged length is at least p_b.
- **Position from angle.** When the driver has turned by θ in its own direction of rotation since the pair touched at the pitch point, contact is at s = r_b1 θ. The driven gear has turned (z1/z2) θ the other way.

**Spreading the centres.** The same two gears still mesh on a larger centre distance and ω2/ω1 does not change. Three things do change: the operating pressure angle rises; the engaged length falls, because both tip circles now cut the line of action nearer to P; and a gap opens between the flanks that are not driving (backlash), because the teeth were cut for the standard distance. For the chapter pair the engaged length falls from 1.633 base pitches on standard centres to 1.277 at +1.5 mm, reaches exactly 1 at +2.747 mm (0.687 module) and is below 1 beyond that: the teeth then no longer hand over, and the pair cannot drive steadily. This topic shows the driving flanks only and does not measure the backlash.

- **Domain** (`invalid-input` outside it): as G01, with the addendum of each gear above 0 and at most 1.5 modules; r_b above 0.
- **Feasibility conditions** (inside the domain): a radius asked for inside the base circle is `infeasible`; a centre distance at or below r_b1 + r_b2 is `infeasible`; a centre distance so large that the tip circles no longer reach a common stretch of the line is `infeasible` (`no-involute-contact`); a cursor position outside the engaged stretch is `infeasible` (`pair-not-in-contact`). A centre distance **below** the standard one is `unsupported`: teeth of standard thickness would jam, and a model of one driving flank cannot show that, so it makes no claim.

**5. Activity groups (three).**

| # | Group | What the learner does | Objective |
|---|---|---|---|
| 1 | Unwrap the string | Drag the string off the base circle and watch its end draw the tooth flank; read string length against unwrapped arc; then build six points of an involute with the construction tools | LO1 |
| 2 | Follow the push | Turn the pinion and watch the contact point travel along a fixed straight line; extend the common normal to the line of centres | LO2 |
| 3 | Spread the shafts | Move the wheel 1.5 mm away and predict what happens to the ratio, to the pressure angle and to the stretch of the line the teeth use | LO3 |

**6. The Experiment worth building: "The string and the flank".**

| Input | Symbol | SI unit inside | Shown as | Control range | Step | Start value |
|---|---|---|---|---|---|---|
| Roll angle (activity 1; a cursor, not a parameter) | t | rad | degrees | 0 to the tip circle (36.15° for the chapter pinion) | 0.5° | 0 |
| Turn from pitch-point contact (activities 2 and 3; a cursor) | θ | rad | degrees | from first contact to last contact of real teeth at the centre distance in use: −17.36° to +15.30° for the chapter pair on standard centres, −12.27° to +13.26° at +1.5 mm | 0.5° | 0 (contact at the pitch point) |
| Extra centre distance | a′ − a | m | modules and mm | 0 to 0.5 module (0 to +2.0 mm for the chapter pair) | 0.125 module (0.5 mm for the chapter pair) | 0 |
| Pair (in More) | m, z1, z2, φ | as G01 | as G01 | as G01 | as G01 | chapter pair |

- **Shown.** Activity 1: the base circle, the taut string, the growing curve, two figures (string length and unwrapped arc, always equal). Activities 2 and 3: one flank of each gear, the two base circles and the two tip circles, the whole line of action from N1 to N2 drawn thin and the stretch real teeth use drawn heavy, the contact point, the common normal carried on to the line of centres, a readout of ω2/ω1 taken from the model at the cursor, and "engaged length ÷ base pitch".
- **The learner changes and predicts.** Where will the normal cross the line of centres when the pinion has turned 6° further (the same place)? What happens to ω2/ω1 when the shafts are spread (nothing)? What happens to the pressure angle (it rises)? What happens to the stretch the teeth use (it shrinks: 1.63 base pitches to 1.28 at +1.5 mm)?

The cursor stops where real teeth stop touching. Draft 0.1 let it run to the ends of the line of action, which showed contact that the chapter pair's teeth never make. The spread is limited to half a module because a fixed 2 mm would be unsafe for small modules. Even so, of the 16 023 full-depth pairs the tooth-count and pressure-angle controls allow, 118 no longer hand over at the top of the control (the worst is 12 and 12 teeth at 25°, with 0.93 base pitch engaged); that state is defined below and is not hidden.
- **Initial state.** Activity 1 opens with the string fully wound, paused. Activity 2 opens with the chapter pair touching at the pitch point, paused.
- **Invalid and limiting states.**

| State | What the model returns | What the learner sees `[New]` |
|---|---|---|
| Roll angle 0 | `valid`, the point is on the base circle, string length 0 (G02-F3, classification `cusp-on-base-circle`) | The curve starts here; the string has no length yet |
| A radius inside the base circle is asked for | `infeasible`, `below-base-circle` (G02-I1) | "There is no involute inside the base circle." |
| Centres at or below the sum of the base radii (118.40 mm for the chapter pair) | `infeasible`, `centres-inside-base-circles` (G02-I3) | Cannot be reached with the control; rejected on import |
| Centres closer than the standard distance (125 mm for the chapter pair) | `unsupported`, `centres-closer-than-standard` (G02-I4) | Cannot be reached with the control; rejected on import with "Teeth of standard thickness would jam. This page does not model that." |
| Engaged length exactly one base pitch (chapter pair at +2.747 mm) | `valid`, classification `engagement-at-limit` (G02-L1) | "One pair lets go at the instant the next arrives." Reached only by typing the value |
| Engaged length below one base pitch (chapter pair at +3.0 mm: 0.946; any pair the control can take that far) | `valid`, classification `teeth-no-longer-engage` (G02-L2) | "The teeth no longer hand over: for part of each tooth spacing no pair is touching. This pair cannot drive steadily at this centre distance." The geometry is still drawn |
| Centres so far apart that the tips do not reach a common stretch of the line (chapter pair at +8.5 mm) | `infeasible`, `no-involute-contact` (G02-L3) | Cannot be reached with the control; rejected on import |
| Cursor beyond first or last contact (chapter pair, +25°; last contact is at +15.30°) | query fails, `infeasible`, `pair-not-in-contact` (G02-Q3) | The cursor stops at first and last contact; "These two teeth are not touching here." |
| Negative base radius | `invalid-input` (G02-I2) | Field message |

What this Experiment does not certify, and says so: it shows one driving flank of each gear in ideal contact. It does not check tip clearance or whether real teeth of that size would fit (starter: "no physical contact certification"). Spreading the centres opens backlash between the flanks that are not driving; the page says so in one sentence and does not measure it.

**7. Reference numbers.**

| Case | Result |
|---|---|
| Chapter pinion, base radius 33.829 mm, point on the pitch circle (G02-F2) | Roll angle 0.36397 rad (20.854°); string 12.313 mm; point (35.996, 0.537) mm; inv 20° = 0.0149044 |
| Same flank at the tip circle, radius 40 mm (G02-F6) | Roll angle 0.63096 rad (36.152°); string 21.345 mm; pressure angle at the tip 32.25° |
| Same flank at roll angle 0.5 rad (G02-F1) | Point (37.797, 1.375) mm; radius 37.822 mm; arc length from the base circle 4.229 mm |
| Law of gearing, standard centres 126 mm (G02-F4) | At turns of −12°, −6°, 0°, +6°, +12° from pitch-point contact the normal meets the line of centres at 36.000 mm from the pinion centre every time, and the wheel's rate of turning is −0.400000000 of the pinion's. P N1 = 12.313 mm and P N2 = 30.782 mm; the wheel's tip circle cuts the line 10.249 mm before P and the pinion's 9.032 mm after it; engaged length 19.281 mm = 1.633 base pitches |
| Centres spread to 127.5 mm (G02-F5) | Pressure angle 21.777°; pitch point 36.429 mm from the pinion centre; ω2/ω1 still −0.400000000 at all five turns. P N1 = 13.515 mm and P N2 = 33.786 mm; tip crossings 7.244 mm before P and 7.830 mm after; engaged length 15.075 mm = 1.277 base pitches |
| Engaged length ÷ base pitch against extra centre distance, chapter pair | +0: 1.633 (20.000°); +0.5 mm: 1.511 (20.613°); +1.0 mm: 1.392 (21.205°); +1.5 mm: 1.277 (21.777°); +2.0 mm: 1.164 (22.330°); exactly 1 at +2.747 mm (G02-L1); 0.946 at +3.0 mm (G02-L2) |
| One position, standard centres, turn +6° (G02-Q1) | Contact at (37.212, 3.329) mm, 3.543 mm along the line from P; the wheel has turned −2.400°; roll angles of the two flanks 0.46869 and 0.32208 rad |
| One position, centres 127.5 mm, turn −4° (G02-Q2) | Contact at (35.552, −2.193) mm, 2.362 mm before P; the wheel has turned +1.600° |
| Construction table, base circle 40 mm | Tangents at 15°, 30°, 45°, 60°, 75°, 90°: strings 10.472, 20.944, 31.416, 41.888, 52.360, 62.832 mm; point radii 41.348, 45.151, 50.862, 57.919, 65.890, 74.484 mm |
| Involute function | inv 14.5° = 0.0055448; inv 20° = 0.0149044; inv 25° = 0.0299753 |

**8. Solved problems and assessment shape.** Worked: one involute point from the roll angle, and the same point from its radius; the pressure angle and the engaged length on spread centres. Practice: the same methods on new numbers. Learner construction (master L3): build the involute of a 40 mm base circle from six tangents with the construction tools and compare each point with the table above; the marking tolerance is a faculty item (FG-13). Assessment: LO1 complete a part-built string construction and compute one point; LO2 on an unlabelled meshing pair mark the pitch point, the line of action and the stretch real teeth use, and choose the true statement of the law from four; LO3 predict ω2/ω1, the pressure angle and whether the teeth still hand over after a stated change of centre distance.

**9. Left out and open.** Tooth thickness at any radius, the size of the backlash that spread centres create, centres closer than standard, internal pairs, cycloidal teeth and any non-involute profile are out. A side-by-side "wrong tooth shape" whose ratio wobbles would attack the main wrong idea directly, but it needs a second contact model and is **not planned**; it is offered as a faculty choice (FG-16). Open: FG-13.

---

### 3.3 G03 Contact path and sliding (draft)

**1. Identity.** Prerequisites G01 and G02. External spur pair on standard centres only. Owns the path of approach, the path of recess, the path and arc of contact, the angles of approach and recess of each gear, the contact ratio, the count of pairs in contact and the sliding speed. It **imports** the line of action, its interference points and its tip crossings from G02 and does not restate them.

**2. The one idea and the wrong idea.** One idea: a pair of teeth touches only along a short stretch of the line of action. It begins where the tip of the driven tooth meets the flank of the driver and ends where the tip of the driver leaves. That stretch must be longer than the distance between one tooth and the next along the line (the base pitch), so that a new pair takes over before the old one lets go. The teeth roll on each other only at the pitch point; everywhere else they also slide, faster the further from the pitch point. Commonest wrong idea `[Memory]`: gear teeth roll on each other without sliding. Others: one pair of teeth always carries the drive; a contact ratio of 1.6 means 1.6 teeth touch at once.

**3. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Compute the path of approach, the path of recess, the path of contact and the arc of contact of an external pair |
| LO2 | Compute the contact ratio and say how many pairs of teeth are in contact and for what share of the time |
| LO3 | Compute the sliding speed at a stated point of contact and locate the point of no sliding |
| LO4 | Predict how the contact ratio changes with tooth height, pressure angle and tooth count |

**4. Science.** Gear 1 drives, and may be the larger gear. The line of action, the interference points N1 and N2 and the tip crossings K and L come from G02 at the standard centre distance, where r_b tan φ = r sin φ. Contact begins at K, where the **driven** gear's tip circle cuts the line of action, on the side the driver's teeth come from. It ends at L, where the **driver's** tip circle cuts it. With the driver turning counter-clockwise K is below the line of centres and L above it; with the driver turning clockwise the picture is mirrored and every number below is unchanged (G03-F6).

- Path of approach K P = √(r_a2² − r_b2²) − r2 sin φ, set by the **driven** gear's tip. It is a true involute contact only if K P ≤ P N1 = r1 sin φ. If it is longer, the driven gear's tip reaches past the driver's interference point: **interference on approach**.
- Path of recess P L = √(r_a1² − r_b1²) − r1 sin φ, set by the **driver's** tip. It is a true involute contact only if P L ≤ P N2 = r2 sin φ. If it is longer: **interference on recess**. This is the case that matters when a large gear drives a small one (60 teeth driving 12: the recess would be 10.537 mm against a limit of 8.208 mm). Both can happen at once (12 driving 12).
- Path of contact g = K P + P L. Arc of contact (on the pitch circle) = g / cos φ. Angle of approach of gear k = K P / r_bk and angle of recess = P L / r_bk; their sum is the angle that gear turns while one pair is in contact.
- Contact ratio ε = g / p_b, with p_b = π m cos φ. **How many pairs.** Let n be the whole part of ε. Then n + 1 pairs are in contact for a share ε − n of the time and n pairs for the rest. For ε = 1.63 that is 2 pairs for 63 % and 1 pair for 37 %; for ε = 2.16 it is 3 pairs for 16 % and 2 pairs for 84 %; for ε = 0.88 it is 1 pair for 88 % and no pair for 12 %. Draft 0.1 wrote "1 or 2 pairs", which is wrong above 2. The controls of this topic reach ε above 2: of 240 345 settings 22 458 are free of interference with ε above 2, the largest being 2.67 (60 and 120 teeth, 14.5°, addendum 1.2 module).
- Sliding speed at a contact point a distance s from P along the line of action: v_s = |ω1 − ω2| |s| with signed speeds, which for an external pair is (|ω1| + |ω2|) |s|. It is zero at P and largest at K and L.

Dimensions: lengths throughout; ε is a pure number; v_s is rad/s times m.

- **Domain** (`invalid-input` outside it): as G02, with the pressure angle from 10° to 30° and the driver speed finite.
- **Feasibility conditions** (inside the domain): interference on approach, on recess or on both is `event-limited`: the involute contact that does exist is reported with its valid interval, and every quantity that would need the missing part (the affected path, the path of contact, the arc, the contact ratio and the pair counts) is returned as "not defined" with the reason. A cursor position outside first to last contact is `infeasible`.
- **Two names for one event.** G03 measures how far a tip crossing lies past the interference point **along the line of action** (the overrun). G04 measures the same event **along a radius**: how far the tip circle is larger than the largest circle that clears. For 12 and 30 teeth at module 4 mm the first is 1.554 mm and the second 0.721 mm. They are different lengths and are never to be compared with each other.

**5. Activity groups (three).**

| # | Group | What the learner does | Objective |
|---|---|---|---|
| 1 | Follow one pair of teeth | Step the pinion from first contact to last and watch the contact point cross the pitch point; read approach and recess | LO1 |
| 2 | Count the pairs | Watch successive pairs follow one another one base pitch apart; shorten the teeth until the contact ratio reaches 1 and then falls below it | LO2, LO4 |
| 3 | Roll or slide | Read the sliding speed along the path; find where it is zero | LO3 |

**6. The Experiment worth building: "Follow the contact point".**

| Input | Symbol | SI unit inside | Shown as | Control range | Step | Start value |
|---|---|---|---|---|---|---|
| Module | m | m | mm | as G01 | list | 4 mm |
| Driver teeth (may be more than the driven teeth) | z1 | none | teeth | 12 to 60 | 1 | 18 |
| Driven teeth | z2 | none | teeth | 12 to 120 | 1 | 45 |
| Pressure angle | φ | rad | degrees | 14.5, 20, 25 | list | 20 |
| Addendum of both gears | k_a | none | modules (and mm) | 0.50 to 1.20 | 0.05 | 1.00 |
| Driver speed | n1 | rad/s | rev/min | −1500 to +1500 | 50 | +750 |
| Turn from pitch-point contact (cursor), measured in the driver's own direction of rotation | θ | rad | degrees | first contact to last contact (−17.36° to +15.30° for the chapter pair) | 0.25° | 0 (pitch-point contact) |

- **Shown.** The two base circles and tip circles; the line of action from N1 to N2 with K, P and L marked, drawn on the side that matches the sense of rotation; the contact points of every pair now in contact as dots one base pitch apart; a counter "pairs in contact" that shows the two numbers this pair alternates between (1 and 2 for the chapter pair, 2 and 3 for a pair with ε above 2); a plot of sliding speed against position along the path (a V with its point at P); a strip showing the number of pairs against the turn.
- **The learner changes and predicts.** Where is the sliding zero (at the pitch point)? If the teeth are made 20 % shorter, does the contact ratio go up or down (down, 1.63 to 1.34)? With a 25° pressure angle (down, 1.46)? Can more than two pairs ever touch at once (yes: 40 and 80 teeth at 14.5° give 2.16)? If the driver is reversed, does anything change but the side of the line (no)?
- **Initial state.** The chapter pair, paused, with one pair touching at the pitch point.
- **Invalid and limiting states.**

| State | What the model returns | What the learner sees `[New]` |
|---|---|---|
| Contact ratio exactly 1 (chapter pair with both addenda 0.5736 module, 2.2945 mm) | `valid`, classification `limit`, `contact-ratio-at-limit` (G03-L1) | "One pair leaves at the instant the next arrives. There is no overlap." Reached by typing the value; the slider steps over it |
| Contact ratio below 1 (both addenda 0.5 module: 0.883) | `valid`, classification `discontinuous`, `contact-ratio-below-one` (G03-L2) | "For 11.7 % of each tooth spacing no pair of teeth is touching. This pair cannot drive steadily." The geometry is still shown |
| Contact ratio above 2 (module 2 mm, 40 and 80 teeth, 14.5°: 2.160) | `valid`, classification `continuous`; pairs in contact 2 or 3, 3 pairs for 16.0 % of the time (G03-F5) | The counter alternates between 2 and 3 |
| Interference on approach (12 driving 30, full depth: the formula would give 9.763 mm against a limit of 8.208 mm, past it by 1.554 mm along the line) | `event-limited`, classification `interference`, `interference-on-approach`. Returned: both limits, the path of recess (8.386 mm), the overrun, the event, and the interval of true involute contact (turn −20.85° to +21.31°). Withheld with status and reason: path of approach, path of contact, arc, contact ratio, angle of action, pair counts (G03-L3) | "Not defined: the driven gear's tooth tip reaches past the end of the line of action." with a link to the Interference topic. No number is shown for the path |
| Interference on recess (60 driving 12: 10.537 mm against 8.208 mm, past it by 2.329 mm) | `event-limited`, `interference-on-recess`; the path of approach (8.386 mm) is returned and the path of recess withheld (G03-L4) | "Not defined: the driver's tooth tip reaches past the end of the line of action." |
| Interference at both ends (12 driving 12: 8.386 mm against 8.208 mm at each end) | `event-limited`, both diagnostics together (G03-L5) | Both sentences |
| Turn outside first to last contact (chapter pair, +20°) | query fails, `infeasible`, `pair-not-in-contact` (G03-Q5) | The cursor stops at K and L |
| Driver speed zero | `valid`; path and contact ratio unchanged, sliding speed zero everywhere (G03-F7) | The pair at rest |
| Driver speed negative (chapter pair at −750 rev/min) | `valid`; every length, angle and sliding speed as for +750; the line of action is the mirror image, direction (+0.342, −0.940) (G03-F6) | The line of action and the contact dots move to the other side of the line of centres |
| Addendum zero or negative; pressure angle outside 10° to 30° | `invalid-input` (G03-I1 to I3) | Field message |

**7. Reference numbers.**

| Case | Approach (mm) | Recess (mm) | Path (mm) | Arc (mm) | Contact ratio | Sliding at first / last contact (m/s) |
|---|---|---|---|---|---|---|
| Chapter pair, 750 rev/min (G03-F1) | 10.249 | 9.032 | 19.281 | 20.518 | 1.633 | 1.127 / 0.993 |
| m 6 mm, 21/56, 20°, 480 rev/min (G03-F2) | 15.709 | 13.897 | 29.606 | 31.506 | 1.671 | 1.086 / 0.960 |
| m 3 mm, 16/40, 20°, addendum 0.8 module, 1200 rev/min (G03-F3) | 6.216 | 5.515 | 11.731 | 12.484 | 1.325 | 1.094 / 0.970 |
| m 5 mm, 20/32, 25°, 600 rev/min (G03-F4) | 10.554 | 10.038 | 20.592 | 22.721 | 1.446 | 1.078 / 1.025 |
| m 2 mm, 40/80, 14.5°, 900 rev/min (G03-F5) | 6.899 | 6.242 | 13.142 | 13.574 | 2.160 | 0.975 / 0.882 |

Chapter pair: limits of approach and recess 12.313 and 30.782 mm, so there is no interference. Angles of approach, recess and action: pinion 17.36°, 15.30° and 32.66°; wheel 6.94°, 6.12° and 13.06°. Two pairs are in contact for 63.3 % of the time. Chapter pair, contact ratio against pressure angle and addendum: 20° gives 1.633 (full depth) and 1.344 (0.8 module); 25° gives 1.458 and 1.191; at 14.5° the same pair interferes on approach at both tooth heights, so the contact ratio is not defined. Sliding speed along the chapter pair's path: 1.127 m/s at first contact, 0.563 m/s half-way through approach, 0 at the pitch point, 0.497 m/s half-way through recess, 0.993 m/s at last contact.

Positions (the model's `query`): chapter pair half-way through approach, turn −8.679°: contact at (34.247, −4.815) mm, sliding 0.5635 m/s, 2 pairs in contact, wheel turned +3.472° (G03-Q1). Half-way through recess, turn +7.649°: contact at (37.545, +4.244) mm, sliding 0.4966 m/s, 2 pairs (G03-Q2). The same position with the driver turning clockwise: contact at (37.545, −4.244) mm, driver angle −7.649°, wheel +3.060° (G03-Q4). The 40/80 pair at pitch-point contact: 3 pairs in contact (G03-Q3).

**8. Solved problems and assessment shape.** Worked: G03-F1 (the chapter pair) in full, with its angles and sliding speeds. Practice: G03-F2 and G03-F3; G03-F4 held for assessment variants; G03-F5 as the "more than two pairs" case. Assessment: LO1 path and arc for an unseen pair; LO2 contact ratio and "how many pairs, for how long", one item with ε above 2; LO3 sliding speed at a stated distance from the pitch point, and "where is it zero?"; LO4 a ranking item (which of three changes raises the contact ratio) with no calculation.

**9. Left out and open.** Internal pairs, spread centres (G02 shows what spreading does to the engaged length), helical overlap, tooth loads, wear and efficiency are out. The words "roll" and "slide" are kinematic here: no friction force is shown. Open: FG-3 (which definition of contact ratio the notes use; the two common ones give the same number), FG-7 (name and form of the sliding formula), OG-4 (the statuses above; working decision in section 9).

---

### 3.4 G04 Interference and minimum teeth (draft)

**1. Identity.** Prerequisites G01, G02, G03. Owns the interference condition as a limit on the tip circle, the largest addendum that avoids interference, and the minimum tooth counts. Imports the line of action and its interference points from G02 and the contact ratio from G03.

**2. The one idea and the wrong idea.** One idea: an involute exists only outside its base circle. If the tip of a tooth reaches past the point where the line of action touches the other gear's base circle (the interference point), it is trying to mesh with a part of the other flank that is not involute, and it digs in. A small pinion with a large wheel suffers first. So for each ratio, pressure angle and tooth height there is a smallest pinion. **Two questions are kept apart**, because one number is often given for both:

- **Do these two gears interfere when they mesh?** That depends on the pair: both tooth counts, the pressure angle and the tooth height. The answer for a 20° full-depth pinion ranges from 13 teeth (against an equal gear) to 18 (against a rack).
- **Was the gear undercut when it was made?** That depends on the cutter, not on the mate. A gear cut by a rack-shaped cutter or a hob is, while it is being cut, a pinion meshing with a rack. If it has fewer teeth than the rack limit (18 at 20° full depth, since the limit is 17.1), the cutter removes the lower part of its flank, whatever gear it will later mesh with `[Memory]`.

Commonest wrong idea `[Memory]`: "17 teeth is the minimum" given as one answer to both questions. It is the rack limit, rounded down. It is the right number for the second question with a rack-shaped cutter, and the wrong one for the first question whenever the mate is not a rack. Draft 0.1 said the number "belongs to one case only", which over-corrected: the rack limit matters to every gear cut that way.

**3. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Mark the two interference points of a pair, say which tooth tip can reach each, and decide by calculation whether the pair interferes |
| LO2 | Compute the largest addendum that avoids interference |
| LO3 | Compute the minimum number of pinion teeth for a given gear ratio, pressure angle and tooth height, including against a rack, round it correctly, and say which of the two questions above each number answers |
| LO4 | Choose a pair that neither interferes nor loses continuous contact, and name what to change when a pair fails |

**4. Science.** In this topic the **pinion** is the gear with fewer teeth and the **wheel** the other (gear 1 is the pinion when the two are equal). Which of them drives does not matter to interference, so this topic has no speed. Each gear's tip circle clears the other gear's interference point when its tip radius is at most √(r_b² + a² sin² φ), with r_b its own base radius: for the wheel, r_a,wheel ≤ √(r_b,wheel² + a² sin² φ), which protects the pinion's flank; for the pinion, r_a,pinion ≤ √(r_b,pinion² + a² sin² φ), which protects the wheel's flank. The amount by which a tip radius exceeds its limit is the **radial excess of the tip circle** (negative when clear). The allowed addendum falls as the gear gets larger, so with equal addenda the **wheel's** tip decides, and the pinion's tip interferes only when the two gears are equal (12 and 12: both) or the pinion's addendum is the larger (13 and 14 with addenda 1.2 and 0.8 module). Both diagnostics can be present together. Writing the addendum as k_a modules and the gear ratio G = teeth of the larger gear over teeth of the smaller (so G ≥ 1 always, whichever gear drives), the wheel condition becomes

z_pinion ≥ 2 k_a / ( √(G² + (1 + 2G) sin² φ) − G ).

The formula must be given G as larger over smaller. Given a number below 1 the model returns `invalid-input` and does not guess.

As G grows without limit this tends to the rack rule z_pinion ≥ 2 k_a / sin² φ, which is also the undercut limit of a rack-shaped cutter. The right-hand side is a real number: the pinion needs the next whole number above it, and the wheel must also be whole, which can push the pinion higher still. With both addenda at their own limits the path of contact is the whole line N1 N2 = a sin φ and the contact ratio is (z1 + z2) tan φ / (2π), the largest that pair can have. This topic states the undercut fact and draws no undercut tooth. Dimensions: tooth counts are pure numbers; k_a is a length in modules.

- **Domain** (`invalid-input` outside it): as G03 without the speed; the gear ratio given to the minimum-teeth formula at least 1, or the word rack.
- **Feasibility conditions** (inside the domain): a gear ratio and a pinion tooth count that together need a wheel with a fraction of a tooth are `infeasible` (`wheel-teeth-not-whole`); the model returns the wheel teeth that would be needed and the next whole pair that also clears interference.
- Interference itself is a `valid` result here, with the classification `interference`: saying whether a pair interferes, and by how much, is this topic's job.

**5. Activity groups (three).**

| # | Group | What the learner does | Objective |
|---|---|---|---|
| 1 | Find the interference point | Shrink the pinion one tooth at a time and watch the wheel's tip circle approach and then pass the end of the line of action; then make the two gears equal and see both tips do it | LO1, LO2 |
| 2 | How few teeth | Guess the smallest pinion for a 5:2 ratio, then find it; change the ratio, the pressure angle and the tooth height | LO3 |
| 3 | A pair that works | Choose a pair that clears interference and keeps a contact ratio above 1; repair a failing pair in two different ways | LO4 |

**6. The Experiment worth building: "How small can the pinion be?"**

| Input | Symbol | SI unit inside | Shown as | Control range | Step | Start value |
|---|---|---|---|---|---|---|
| How the pair is set | none | none | "Ratio and pinion teeth" or "Two tooth counts" | two choices | none | Ratio and pinion teeth |
| Gear ratio (first mode) | G | none | 1, 3:2, 2, 5:2, 3, 4, 5, 10, or Rack | list | none | 5:2 |
| Pinion teeth | z_pinion | none | teeth | 8 to 40 | 1 | 18 |
| Wheel teeth | z_wheel | none | teeth | first mode: shown, equal to G times the pinion teeth (45), and "not a whole number" when it is not; second mode: 8 to 150, and either gear may be the larger | 1 | 45 |
| Pressure angle | φ | rad | degrees | 14.5, 20, 25 | list | 20 |
| Addendum of both gears (each gear separately in More) | k_a | none | modules | 0.50 to 1.20 | 0.05 | 1.00 |
| Module (changes no answer; shown to prove it) | m | m | mm | as G01 | list | 4 mm |

- **Shown.** The line of action with N1 and N2; both tip circles; the stretch of a tip's path beyond an interference point coloured and hatched when it exists, at either end; three figures: "the wheel's tip circle clears its limit by ... mm" (or "is too large by ... mm"), the same for the pinion's tip circle, and the contact ratio from G03, which shows "Not defined" while the pair interferes. In the first mode a fourth figure shows the minimum pinion teeth for the chosen ratio.
- **The learner changes and predicts.** The smallest pinion for 5:2 at 20° full depth (15 by the formula; 16 and 40 as the smallest whole-number pair that avoids interference in mesh). Whether a larger pressure angle helps (yes: 10 at 25°) and what it costs (contact ratio falls, 1.63 to 1.46 on the chapter pair). Whether a larger module helps (no). Whether it matters which gear drives (not to interference: 60 driving 12 and 12 driving 60 give the same answer here).
- **Initial state.** The chapter pair (ratio 5:2, pinion 18), paused: the wheel's tip circle clears its limit by 0.92 mm.
- **Invalid and limiting states.**

| State | What the model returns | What the learner sees `[New]` |
|---|---|---|
| Interference just reached (14 and 35 teeth with the wheel addendum at 0.9565 module, 3.826 mm) | `valid`, classification `limit`, `interference-at-limit` (G04-L1) | "The tip passes exactly through the interference point. This is the largest addendum this pair allows." Reached by typing the value |
| Interference by the wheel's tip (14 and 35 full depth: too large by 0.174 mm; 12 and 30: by 0.721 mm) | `valid`, classification `interference`, `wheel-tip-interference` (G04-L3, L2) | The coloured stretch, the distance, and "These teeth would dig in." |
| The larger gear listed first (60 and 12, full depth) | `valid`, classification `interference`, `wheel-tip-interference`; the pinion is gear 2; too large by 0.951 mm (G04-L6) | The same picture as 12 and 60 |
| Both tips interfere (12 and 12, full depth: each too large by 0.105 mm) | `valid`, classification `interference`, `wheel-tip-interference` and `pinion-tip-interference` together (G04-L7) | Both stretches coloured; "Both tips reach too far." |
| Only the pinion's tip interferes (13 and 14 with addenda 1.2 and 0.8 module: too large by 0.173 mm) | `valid`, classification `interference`, `pinion-tip-interference` (G04-L8) | Reached in More, where the two addenda are set separately |
| A gear ratio and pinion that need a fractional wheel (15 teeth at 5:2 needs 37.5) | `infeasible`, `wheel-teeth-not-whole`; returns the 37.5 and the next whole pair, 16 and 40 (G04-I1) | "15 teeth cannot make 5:2 with a whole wheel. The next pair that works is 16 and 40." Reached with the ratio and pinion controls |
| A gear ratio below 1 given to the minimum-teeth formula (0.4) | `invalid-input`, `gear-ratio-below-one` (G04-I3) | Cannot be reached with the list; rejected on import |
| Pressure angle outside 10° to 30° | `invalid-input` (G04-I2) | Cannot be reached with the control; rejected on import |
| Contact ratio below 1 at the same time as no interference (short teeth) | `valid`, with G03's classification `discontinuous` passed through | Both figures shown; activity 3 names this as the second way to fail |

**7. Reference numbers.** Minimum pinion teeth to avoid interference in mesh, with equal addenda on pinion and wheel. "Formula" is the real-number threshold, "Needs" the next whole number, "Whole pair" the smallest pair of whole tooth counts with exactly that ratio that avoids interference in mesh. Every "Needs" was also found by a direct search that tests the geometry one tooth count at a time (fixtures `G04-T-*` and `G04-R-*`). The Rack row is also the fewest teeth a rack-shaped cutter can cut without undercut.

| Gear ratio (wheel : pinion) | 20°, full depth: formula / needs / whole pair | 25°, full depth | 14.5°, full depth | 20°, addendum 0.8 module |
|---|---|---|---|---|
| 1 | 12.32 / 13 / 13 and 13 | 8.36 / 9 / 9 and 9 | 22.23 / 23 / 23 and 23 | 9.86 / 10 / 10 and 10 |
| 3 : 2 | 13.46 / 14 / 14 and 21 | 9.02 / 10 / 10 and 15 | 24.58 / 25 / 26 and 39 | 10.77 / 11 / 12 and 18 |
| 2 | 14.16 / 15 / 15 and 30 | 9.43 / 10 / 10 and 20 | 26.01 / 27 / 27 and 54 | 11.33 / 12 / 12 and 24 |
| 5 : 2 | 14.64 / 15 / 16 and 40 | 9.72 / 10 / 10 and 25 | 26.98 / 27 / 28 and 70 | 11.71 / 12 / 12 and 30 |
| 3 | 14.98 / 15 / 15 and 45 | 9.92 / 10 / 10 and 30 | 27.67 / 28 / 28 and 84 | 11.98 / 12 / 12 and 36 |
| 4 | 15.44 / 16 / 16 and 64 | 10.20 / 11 / 11 and 44 | 28.61 / 29 / 29 and 116 | 12.35 / 13 / 13 and 52 |
| 5 | 15.74 / 16 / 16 and 80 | 10.38 / 11 / 11 and 55 | 29.20 / 30 / 30 and 150 | 12.59 / 13 / 13 and 65 |
| 10 | 16.38 / 17 / 17 and 170 | 10.76 / 11 / 11 and 110 | 30.48 / 31 / 31 and 310 | 13.11 / 14 / 14 and 140 |
| Rack | 17.10 / 18 | 11.20 / 12 | 31.90 / 32 | 13.68 / 14 |

One pair in detail, module 4 mm, 14 and 35 teeth, 20° (G04-L1): largest wheel addendum 3.826 mm (0.9565 module); largest pinion addendum 14.61 mm (3.653 module), far more than any real tooth, which is why the wheel decides. With both at their limits the path is a sin φ = 33.518 mm and the contact ratio 2.838.

Full-depth pairs, module 4 mm, 20°. The first figure is this topic's measure (radial); the second, where there is one, is G03's measure of the same event (along the line of action).

| Pair | Wheel's tip circle against its limit | Pinion's tip circle against its limit | G03's overrun |
|---|---|---|---|
| 12 and 30 (G04-L2) | too large by 0.721 mm | clear by 8.524 mm | 1.554 mm on approach |
| 14 and 35 (G04-L3) | too large by 0.174 mm | clear by 10.612 mm | 0.382 mm on approach |
| 16 and 40 (G04-L4) | clear by 0.372 mm | clear by 12.699 mm | none |
| 18 and 45 (G04-L5) | clear by 0.919 mm | clear by 14.786 mm | none |
| 60 and 12 (G04-L6; the 60-tooth gear drives in G03) | too large by 0.951 mm | clear by 26.169 mm | 2.329 mm on recess |
| 12 and 12 (G04-L7) | too large by 0.105 mm | too large by 0.105 mm | 0.178 mm at each end |
| 13 and 14, addenda 1.2 and 0.8 module (G04-L8) | clear by 0.946 mm | too large by 0.173 mm | 0.285 mm on recess |

**8. Solved problems and assessment shape.** Worked: the 14 and 35 pair (does it interfere, largest addendum, contact ratio at the limit); minimum teeth for 5:2 with the rounding argument and the two questions. Practice: one pair check and one minimum-teeth case on new numbers. Assessment: LO1 "does this pair interfere, which tip, and by how much?"; LO2 largest addendum; LO3 minimum teeth for an unseen gear ratio and for a rack, marked on the whole number, with one item that asks which question the number answers; LO4 choose a feasible pair from five offered, two failing by interference and one by contact ratio (the catalogue's learner task).

**9. Left out and open.** Profile shift (the usual industrial remedy), the shape and depth of an undercut tooth, cutters other than a rack shape (a pinion-shaped cutter has its own limit), internal-pair interference and cutter geometry are out; remedies are named in words only (more teeth, larger pressure angle, shorter teeth). Open: FG-4 (which form of the formula the notes teach), FG-5 (whether undercut or profile shift is wanted), FG-12 (wording).

---

### 3.5 G05 Simple, compound and reverted trains (draft)

**1. Identity.** Prerequisite G01. Owns the composition of mesh ratios along a train, the idler rule, the reverted condition and the tooth-count search. Imports G01's ω2/ω1 of one pair and G01's centre distance.

**2. The one idea and the wrong idea.** One idea: the ratio of a whole train is the product of the ratios of its meshes; two gears fixed to one shaft turn together; a gear that both receives and passes on the drive (an idler) changes the direction of what follows and never the size of the ratio, because its own tooth count cancels. Commonest wrong idea `[Memory]`: a bigger idler slows the output. Others: the ratios of a compound train add; any four gears make a reverted train.

**3. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Compute the signed train value and every shaft speed of a simple and of a compound train |
| LO2 | Explain what an idler does and does not change |
| LO3 | State and test the condition for a reverted train, with one module and with two |
| LO4 | Choose whole tooth counts within given limits for a required train value, or show that none exists |

**4. Science.** A **stage** is one mesh. For stages j = 1 … n in series, with driver and driven tooth counts z_Dj and z_Nj and mesh sign s_j (−1 external, +1 internal): train value e = ω_out / ω_in = Π s_j z_Dj / z_Nj. Between two stages there is either a shaft that carries two gears (the driven gear of one stage and the driver of the next turn together) or an **idler**: one gear that is the driven gear of one stage and the driver of the next. The input says which, with a flag on the later stage. An idler is one gear, so it has one tooth count and one module in both of its meshes. In a simple train every joint is an idler and every intermediate gear cancels: e = (±1) z_first / z_last, with the sign (−1) raised to the number of external meshes. In a compound train at least one shaft carries two gears of different size and nothing cancels.

**Reverted trains.** A reverted train brings the output back onto the axis of the input, so its two stages must have the same centre distance: **a_1 = a_2**, where each a is G01's centre distance for that stage's kind of mesh, m (z_D + z_N)/2 for an external mesh and m (z_ring − z_pinion)/2 for an internal one. Only when both meshes are external does this read m_1 (z1 + z2) = m_2 (z3 + z4), and only with one module does it become z1 + z2 = z3 + z4. Draft 0.1 gave the external form as if it were general; it is wrong for an internal mesh (20 to 40, then 20 inside a ring of 80, one module of 3 mm: a tooth sum of 60 and a tooth difference of 60, both centre distances 90 mm; G05-F9). "Reverted" is something the input asks for. The model does not guess it from equal centre distances: 20 to 40, then 15 to 45 on one module has equal centre distances and is still an ordinary in-line compound train unless reverted is asked (G05-F0). The reverted layout is defined for exactly two stages with no idler; asked of anything else it is `unsupported`.

Gears that mesh in a closed loop can turn only if the product of signed ratios round the loop is +1. Dimensions: e is a pure number.

- **Domain** (`invalid-input` outside it): at least one stage; tooth counts whole, from 3 to 500; module above 0; an idler flag only on a stage after the first, and only when that stage's driver has the tooth count of the gear the stage before drove; the input speed finite.
- **Feasibility conditions** (inside the domain, `infeasible`): an internal stage needs a ring larger than its pinion; an idler's two meshes need one module; a reverted train needs equal centre distances; a loop needs a product of +1; a design search needs at least one whole-number answer.

**5. Activity groups (three).**

| # | Group | What the learner does | Objective |
|---|---|---|---|
| 1 | Shaft by shaft | Step through a train one mesh at a time, guessing each shaft's speed and direction | LO1 |
| 2 | Add an idler | Insert an idler, change its size, and watch what changes | LO2 |
| 3 | Design to a ratio | Bring the output back in line with the input (reverted) and hit a required ratio within tooth limits | LO3, LO4 |

**6. The Experiment worth building: "Build the train".**

| Input | Symbol | SI unit inside | Shown as | Control range | Step | Start value |
|---|---|---|---|---|---|---|
| Number of stages | n | none | stages | 1 to 3 | 1 | 2 |
| Teeth of each driver and driven gear | z | none | teeth | 12 to 100 | 1 | 18 to 54, then 20 to 70 |
| Module of each stage | m_j | m | mm | as G01 | list | 3 mm, 4 mm |
| Kind of each mesh | none | none | External / Internal | two choices | none | External |
| Joint between two stages | none | none | "Two gears on one shaft" or "One idler gear" | two choices | none | Two gears on one shaft |
| Idler teeth (when the joint is an idler; it sets the driven gear of one stage and the driver of the next, on one module) | z | none | teeth | 12 to 100 | 1 | 35 |
| Input speed | n_in | rad/s | rev/min | −3000 to +3000 | 10 | +1260 |
| Layout | none | none | In line / Reverted (Reverted is offered only with two stages and no idler) | two choices | none | In line |

- **Shown.** The train in side view (shafts as lines, gears as discs) and in end view; a speed and a direction arrow on every shaft; a table with one row per mesh: ratio, running product, shaft speed; in Reverted layout, the two centre distances side by side.
- **The learner changes and predicts.** The output speed and direction before running. What an idler of 35 teeth does to a 20 to 50 pair, and then one of 28 teeth (nothing to the size; each reverses the direction). Which tooth counts bring the output shaft back in line.
- **Initial state.** The compound train 18 to 54, then 20 to 70, at +1260 rev/min, paused: shafts at +1260, −420, +120 rev/min.
- **Invalid and limiting states.**

| State | What the model returns | What the learner sees `[New]` |
|---|---|---|
| Reverted layout whose stages have different centre distances (20 to 60, then 18 to 72, module 3 mm: 120 against 135 mm) | `infeasible`, `centre-distance-mismatch`; the two centre distances are returned (G05-L1) | "The two stages do not have the same centre distance, so the last shaft cannot line up with the first." Switching the layout to In line gives the speeds: +960, −320, +80 rev/min (G05-F8) |
| Reverted asked of a train that is not two stages without an idler | `unsupported`, `reverted-needs-two-stages-without-idler` (G05-L3) | Cannot be reached with the controls; rejected on import |
| An idler flag on a stage whose driver is not the gear the stage before drove | `invalid-input`, `idler-teeth-mismatch` (G05-I4) | Cannot be reached with the controls (one field sets both); rejected on import |
| An idler given a different module from the gear that drives it | `infeasible`, `module-mismatch` (G05-I5) | Cannot be reached with the controls; rejected on import |
| Three external gears each meshing with the other two | `infeasible`, `locked-loop` (G05-L2) | "Round this loop the direction comes back reversed. These three gears cannot turn." Offered as a question, not as a state the controls can reach |
| A required train value that no tooth counts in range can give (1/31 with two stages, 12 to 60 teeth) | `infeasible`, `no-integer-solution` (G05-D3) | "No whole tooth counts between 12 and 60 give exactly 1/31. Widen the range or accept a nearby ratio." |
| A tooth count that is not whole, zero, or a train with no stage | `invalid-input` (G05-I1 to I3) | Field message |
| Input speed zero | `valid`, every shaft at rest (G05-F7) | The train at rest |

**7. Reference numbers.**

| Case | Shaft speeds in order (rev/min) | Train value |
|---|---|---|
| Simple, 20, 35, 50 in line, +900 (G05-F1) | +900, −514.29, +360 | +2/5 |
| The same with a second idler of 28 teeth (G05-F2) | +900, −514.29, +642.86, −360 | −2/5 |
| Compound, 18 to 54 (m 3), then 20 to 70 (m 4), +1260 (G05-F3) | +1260, −420, +120 | +2/21; centre distances 108 and 180 mm |
| Reverted, one module 2.5 mm, 30 to 75, then 21 to 84, +1500 (G05-F4) | +1500, −600, +150 | +1/10; both centre distances 131.25 mm |
| Reverted, two modules, 21 to 63 at 4 mm, then 14 to 42 at 6 mm, +1350 (G05-F5) | +1350, −450, +150 | +1/9; tooth sums 84 and 56 differ, both centre distances 168 mm |
| Compound with an internal last mesh, 20 to 50, then 16 into a ring of 80, +1000 (G05-F6) | +1000, −400, −80 | −2/25 |
| Starter hand-check, 20 to 40, then 15 to 45, module 2 mm, +600, in line (G05-F0) | +600, −300, +100 | +1/6; centre distances 60 and 60 mm, equal, and still an in-line train because reverted was not asked |
| The gears of the failing reverted case as an in-line train, +960 (G05-F8) | +960, −320, +80 | +1/12; centre distances 120 and 135 mm |
| Reverted with an internal second mesh, module 3 mm, 20 to 40, then 20 inside a ring of 80, +1000 (G05-F9) | +1000, −500, −125 | −1/8; both centre distances 90 mm |

Design searches. Each was enumerated twice (once taking the fourth gear from the tooth sum, once from the ratio); the two enumerations return the same set, but they are the same two conditions in a different order, so this is a restated check and not an independent one. Every solution found was also passed back through the train model and came out as a valid reverted train of the target value. Reverted, one module, both meshes external, train value 1/10, every gear between 18 and 90 teeth: 12 solutions, the smallest by tooth sum being 18 to 63, then 21 to 60 (sum 81) (G05-D1). Train value 1/12, 18 to 100 teeth: 10 solutions, the smallest 18 to 81, then 27 to 72 (sum 99) (G05-D2). Train value 1/31, two stages, 12 to 60 teeth: none, shown two independent ways: an exhaustive search finds nothing, and one driven gear would need 31 teeth and the other at least 144 (G05-D3).

**8. Solved problems and assessment shape.** Worked: G05-F3 shaft by shaft; G05-F4 with the reverted check; the 1/10 design. Practice: G05-F5 and G05-F6; the 1/12 design. Assessment: LO1 speed and direction of the last shaft of an unseen train; LO2 "an idler of 40 teeth is replaced by one of 60: what changes?"; LO3 "can these four gears make a reverted train?"; LO4 design to a ratio within limits (the catalogue's learner task), one item with no answer.

**9. Left out and open.** Sliding-mesh and synchromesh gearboxes, the choice of the number of stages for strength or size, ratios that are met only approximately, and reverted trains of more than two stages or with idlers are out. Open: FG-9 (numbers), OG-6 (the build order; working decision in section 9).

---

### 3.6 G06 Epicyclic trains (draft)

**1. Identity.** Prerequisites G01 and G05. Owns the arm-relative constraint, the tabular method, the two layouts below, the two assembly rules for planets, and (as a draft third activity) the torques of an ideal train. Imports G05's train value for the arm-held row, and G01's centre distance (for the common-centre rule) and pitch-line speed (for the speed line).

**2. The one idea and the wrong idea.** One idea: in an epicyclic train the arm carries the planet gears bodily round the centre, so every member's speed is the arm's speed plus the speed the ordinary train would give it as seen from the arm. Hold the arm in your mind, work out the ordinary train, then add the arm's turn to everything. Because of that extra turn the train has two freedoms: two conditions are needed before any speed is fixed. Commonest wrong idea `[Memory]`: the ratio is just the tooth ratio, whichever member is held. Others: one input is enough; the planet's tooth count changes the relation between sun, ring and arm (in the simple train it does not: the planet is an idler as seen from the arm).

**3. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Check that sun, planet and ring can share one centre, fill the three-row table and find any member's speed from two conditions |
| LO2 | Predict, for each choice of held member, whether the output is slower, faster or reversed |
| LO3 | Solve a train with a compound planet by the same table, and recognise a locked train, a train with one condition too few, and conditions that contradict each other |
| LO4 | Draft, under the working decision on OG-10: for an ideal train with one member held, find the torque on the output member and the torque needed to hold the fixed member, from the balance of torques and the balance of power |

**4. Science.** Take the simple train: sun s, planet p, ring r, arm c, all on one module. Seen from the arm the train is ordinary, sun to planet (external) to ring (internal), so (ω_r − ω_c)/(ω_s − ω_c) = −z_s / z_r and (ω_p − ω_c)/(ω_s − ω_c) = −z_s / z_p. The **tabular method comes first** and writes this in three rows (section 4.1, GC8): row 1, arm held and the sun given +1 turn; row 2, row 1 multiplied by x; row 3, y added to every entry. The **relative-speed equation** is then given as the table's summary in one line: z_s ω_s + z_r ω_r = (z_s + z_r) ω_c.

**Conditions.** The train has two freedoms, so two independent conditions fix x and y. A condition is a speed given to a member, or two members locked together. The model looks at all the conditions together, not at the first two: a condition repeated and then a different one is solvable (sun 350 twice and ring held gives arm 100; the repeat is reported as `redundant-condition`); one member given two different speeds is a contradiction (`infeasible`); three conditions that disagree are a contradiction (`infeasible`); fewer than two independent conditions are `underdetermined`. The controls do not offer the same member twice. Two members locked together force x = 0, so everything turns at y: the train is locked and turns as one piece.

**Classification.** It describes the solution, not how the conditions were worded: `at-rest` (every member at rest), `locked` (all turn at one speed), `arm-at-rest`, `planetary` (the sun or the ring at rest, the arm turning), `differential` (none of the three at rest). Holding the arm and driving the sun, and driving sun and ring so that the arm stands still, are the same state and get the same classification.

**Assembly.** Sun, planet and ring share one centre only if their centre distances agree (G01), which on one module is z_r = z_s + 2 z_p. N equally spaced planets need two more things, and neither changes any speed: they can all be put in mesh only if (z_s + z_r)/N is a whole number; and neighbouring planets clear each other only if (z_s + z_p) sin(π/N) > z_p + 2 k_a (for full depth, z_p + 2). Draft 0.1 had only the first rule: sun 24, planet 21, ring 66 with six planets passes it ((24 + 66)/6 = 15) and the planets overlap.

**Compound planet with two suns** (sun A meshes planet B; planet C, on the same pin as B, meshes sun D): row 1 is A +1, B and C −z_A/z_B, D +z_A z_C/(z_B z_D), and the two suns share a centre only if z_A + z_B = z_C + z_D on one module. The last entry of row 1 is the train value seen from the arm. If it is exactly 1, which means z_A z_C = z_B z_D, the two suns always turn together whatever the arm does: holding A holds D, and giving speeds to A and D leaves the arm free. On one module this happens only when C = B and D = A (from z_A z_C = z_B z_D and z_A + z_B = z_C + z_D it follows that z_C (z_A + z_B) = z_B (z_A + z_B)). The model reports `unit-train-value`.

**Torques (draft third activity).** For an ideal train (no friction, steady speed) the three torques applied from outside to sun, ring and arm sum to zero, and so do the three powers. With one member held, that member does no work, so the torque on the output follows from the power balance and the holding torque from the torque balance. The result is always T_s : T_r : T_c = z_s : z_r : −(z_s + z_r), whichever member is held. Dimensions: every row of the table is in turns or in rev/min; tooth counts are pure numbers; torque in N m.

- **Domain** (`invalid-input` outside it): tooth counts whole, at least 3; a lock names two different members; speeds finite.
- **Feasibility conditions** (inside the domain): tooth counts that cannot share one centre are `infeasible`; conditions that contradict each other are `infeasible`; fewer than two independent conditions are `underdetermined`.

**5. Activity groups (three).**

| # | Group | What the learner does | Objective |
|---|---|---|---|
| 1 | Hold one, drive one | Hold the ring and drive the sun; then hold the sun; then hold the arm; guess slower, faster or reversed each time; try tooth counts that do not fit and a number of planets that cannot be assembled | LO1, LO2 |
| 2 | Fill the table | Build the three rows for the case on screen and read every speed from row 3; drive two members at once; lock two members; give one condition too few; then a compound planet | LO1, LO3 |
| 3 | Torques (draft) | With one member held and a torque on the input, guess whether the output torque is larger or smaller, then read the output torque and the torque that holds the fixed member | LO4 |

**6. The Experiment worth building: "Hold one, drive one".**

| Input | Symbol | SI unit inside | Shown as | Control range | Step | Start value |
|---|---|---|---|---|---|---|
| Sun teeth | z_s | none | teeth | 12 to 60 | 1 | 24 |
| Planet teeth | z_p | none | teeth | 12 to 40 | 1 | 18 |
| Ring teeth | z_r | none | teeth | set by the other two (z_s + 2 z_p); typed freely only in More | none | 60 |
| Module | m | m | mm | as G01 | list | 2.5 mm |
| First condition | none | rad/s | "Hold" a member, or a member and a speed in rev/min | sun, ring or arm; −2000 to +2000 | 10 | ring held |
| Second condition (a different member from the first; the same member is not offered twice) | none | rad/s | a member and a speed, or "Lock" two members together | as above | 10 | sun +350 rev/min |
| Number of planets (changes no speed; checked for assembly) | N | none | planets | 2 to 6 | 1 | 3 |
| Input torque (activity 3) | T | N m | N m | −200 to +200, on the driven member | 5 | +30 |

- **Shown.** The train in end view with a painted mark on the sun, a planet, the ring and the arm, and a turn counter for each; the three-row table, filled from the model; and one straight "speed line": along a radius through a planet, the speeds of the sun's mesh point, the planet's centre and the ring's mesh point are three points on one straight line, because the planet is one rigid body. Holding the sun or the ring pins an **end** of that line to zero; holding the arm pins its **middle** (the planet's centre), so the two ends move opposite ways. In activity 3, a torque arrow on each of sun, ring and arm.
- **The learner changes and predicts.** Ring held, sun at 350 rev/min: how fast is the arm (100)? Which member must be held for the output to reverse (the arm)? What happens if sun and ring are locked together (everything turns as one)? With the ring held and 30 N m on the sun, is the torque on the arm larger or smaller (larger: 105 N m, because the arm turns 3.5 times slower)?
- **Initial state.** Sun 24, planet 18, ring 60, ring held, sun at +350 rev/min, paused: arm +100 rev/min, planet −233.33 rev/min.
- **Invalid and limiting states.**

| State | What the model returns | What the learner sees `[New]` |
|---|---|---|
| Locked train: sun locked to ring, arm at 120 rev/min | `valid`, classification `locked`, `locked-train`; every member 120 rev/min (G06-F5) | "Two members are locked together, so nothing can turn relative to anything else. The whole train turns as one piece." |
| Only one condition given | `underdetermined`, `needs-two-conditions` (G06-L1, L2) | "This train has two freedoms. Hold one member or give one more speed." No speeds shown |
| Three conditions that disagree (ring held, sun 350, arm 90; the arm must be 100) | `infeasible`, `conditions-conflict` (G06-L3). Each speed is allowed on its own; it is the combination that cannot be | Cannot be reached with the controls; rejected on import |
| One member given two different speeds (sun 350 and sun 0) | `infeasible`, `conditions-conflict` (G06-L7) | Cannot be reached with the controls; rejected on import |
| A condition given twice, then a different one (sun 350 twice, ring held) | `valid`, arm 100, with the diagnostic `redundant-condition` (G06-L6) | Cannot be reached with the controls; accepted on import |
| Arm held | `valid`, classification `arm-at-rest` (G06-F3) | "With the arm held this is an ordinary train: the planet is an idler." |
| Speeds that leave the arm at rest (sun +350, ring −140) | `valid`, classification `arm-at-rest`, the same as above (G06-F6) | The same picture as arm held |
| Everything held | `valid`, classification `at-rest`, all zero (G06-F7) | The train at rest |
| Ring teeth not equal to sun plus twice planet (24, 18, 62) | `infeasible`, `ring-teeth-mismatch` (G06-L4) | "These three cannot share one centre: the ring needs 60 teeth." |
| A number of planets that cannot be spaced equally (5 with sun 24 and ring 60) | `valid`; speeds as for any other number of planets; diagnostic `planets-not-equally-spaced` (G06-P2) | "Five planets cannot be spaced equally in this train. Speeds are not affected." |
| Planets that would overlap (sun 24, planet 21, ring 66, six planets: neighbouring tip circles overlap by 1.25 mm at module 2.5 mm) | `valid`; speeds sun +350, ring 0, arm +93.33, planet −200 rev/min; diagnostic `planets-overlap` (G06-P3) | "Six planets of this size do not fit round the sun: neighbours would overlap. Speeds are not affected." |
| Two-sun train whose suns are equal (A 40, B 30, C 30, D 40), A held, arm +270 rev/min | `valid`, D at rest too, planets +630 rev/min, diagnostic `unit-train-value` (G06-L8). With A and D both given 100 rev/min: `underdetermined` (G06-L9) | "These two suns always turn together, so this train cannot change speed." |
| A tooth count that is not whole | `invalid-input` (G06-L5) | Field message |

**7. Reference numbers.** Sun 24, planet 18, ring 60; row 1 of the table is arm 0, sun +1, planet −4/3, ring −2/5. Speeds in rev/min.

| Case | x, y | Sun | Ring | Arm | Planet |
|---|---|---|---|---|---|
| Ring held, sun driven (G06-F1) | 250, 100 | +350 | 0 | +100 | −233.33 |
| Sun held, arm driven (G06-F2) | −100, 100 | 0 | +140 | +100 | +233.33 |
| Arm held, sun driven (G06-F3) | 350, 0 | +350 | −140 | 0 | −466.67 |
| Sun and ring both driven (G06-F4) | 300, 50 | +350 | −70 | +50 | −350 |
| Sun locked to ring, arm driven (G06-F5) | 0, 120 | +120 | +120 | +120 | +120 |

Speed line for G06-F1 (ring held): sun mesh point (radius 30 mm) 1.0996 m/s, planet centre (52.5 mm) 0.5498 m/s, ring mesh point (75 mm) 0. For G06-F3 (arm held): +1.0996, 0 and −1.0996 m/s. Planets in the chapter train: 2, 3, 4 and 6 can be put in mesh and 5 cannot; neighbouring tip circles are apart by 55.0, 40.9, 24.2, 11.7 and 2.5 mm for 2 to 6 planets at module 2.5 mm, so six is the most that fit (G06-P1). Second train for practice, sun 30, planet 21, ring 72: sun held and ring at +255 gives arm +180 (G06-F9); ring held and arm at +150 gives sun +510 (G06-F10); sun −240 and arm +60 give ring +185 (G06-F11). Compound planet, sun A 40 held, planets B 30 and C 25, sun D 45, arm +270 rev/min: D turns at +70 rev/min and the planet pair at +630 rev/min; arm-held train value 20/27 (G06-F8).

Torques of the chapter train (draft; torque applied from outside to each member, counter-clockwise positive; each case found from the balance of torque and power and again from the tooth forces on a planet):

| Case | Sun (N m) | Ring (N m) | Arm (N m) | Reading |
|---|---|---|---|---|
| Ring held, +30 N m on the sun at +350 rev/min (G06-X1) | +30 | +75 | −105 | The arm delivers 105 N m at +100 rev/min; the ring is held with +75 N m |
| Sun held, +40 N m on the arm at +100 rev/min (G06-X2) | −11.43 | −28.57 | +40 | The ring delivers 28.57 N m at +140 rev/min; the sun is held with −11.43 N m |
| Arm held, +30 N m on the sun at +350 rev/min (G06-X3) | +30 | +75 | −105 | The ring delivers 75 N m at −140 rev/min; the arm is held with −105 N m |

**8. Solved problems and assessment shape.** Worked: G06-F1 by the table, then the same answer in one line from the relative-speed equation; G06-F4; G06-F8; G06-X1. Practice: G06-F9 to F11; G06-X2. Assessment: LO1 find one speed from two conditions on an unseen train (the catalogue's learner task), and "will these tooth counts and this number of planets assemble?"; LO2 a matching item (held member against slower, faster, reversed); LO3 one compound-planet case and "why can this train not be solved yet?"; LO4 (draft) output and holding torque for one unseen case.

**9. Left out and open.** Torques are in as a **draft third activity** by the working decision on OG-10 (section 9): the holding torque on the fixed member from torque balance and power balance, for an ideal train with one member held. Whether the notes teach it, and with which sign convention, is still FG-6. Efficiency, friction, the torque split between several planets, bevel-gear differentials and multi-stage automatic gearboxes are out. Open: FG-6 (torques, differential, which method is primary), OG-10.

---

### 3.7 G07 Spatial gear types (draft, demonstration level)

**1. Identity.** Prerequisite G01. Catalogue tag E/R3: an extension in the third priority group `[Repo]`. Planned accordingly as a **demonstration**: the learner chooses and compares, computes one ratio and one angle for each family, and designs nothing. It is placed last and can be dropped without touching G01 to G06.

**2. The one idea and the wrong idea.** One idea: how the two shafts lie decides the family of gear. Parallel shafts take spur or helical gears; shafts that meet take bevel gears; shafts that cross without meeting take a worm and wheel (or crossed helical gears). In every family the ratio is still a ratio of tooth counts; a worm counts as a gear with as many teeth as it has starts. Commonest wrong idea `[Memory]`: a worm drive's ratio depends on the worm's diameter. Others: a helix angle changes the ratio; bevel gears are only for right angles.

**3. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Choose the gear family from the way two shafts lie, and say why |
| LO2 | Compute the size of ω2/ω1 for a helical and a bevel pair, and of wheel speed over worm speed for a worm pair |
| LO3 | Compute one geometric quantity for each: the helix angle that fits a centre distance; the two pitch cone angles; the lead and lead angle of a worm |

**4. Science.** Helical pair on parallel shafts, normal module m_n and helix angle β: transverse module m_t = m_n / cos β, pitch diameter d = m_t z, centre distance a = m_n (z1 + z2)/(2 cos β); the two gears have opposite hands; ω2/ω1 is that of a spur pair. The control's helix angle runs from 0 to 45°, so the centre distance a pair can be given runs from the spur value m_n (z1 + z2)/2 to that value divided by cos 45°. Bevel pair with shaft angle Σ: γ1 = atan2(sin Σ, z2/z1 + cos Σ) and γ2 = atan2(sin Σ, z1/z2 + cos Σ), with γ1 + γ2 = Σ; for Σ = 90° this is tan γ1 = z1/z2. The two-argument form is required: for a wide shaft angle the second argument goes negative, and a one-argument arctangent would then return a wrong, negative angle. The larger gear's cone angle reaches 90° (a crown gear) when cos Σ = −z_small/z_large, and beyond that it would be an internal bevel gear, which this demonstration does not model. The size of a bevel pair's ratio is |ω2/ω1| = z1/z2. Worm with z_w starts and axial module m_x driving a wheel of z teeth: |ω_wheel / ω_worm| = z_w / z; axial pitch π m_x; lead L = z_w π m_x; lead angle tan λ = L / (π d_worm); wheel pitch diameter m_x z. The worm's pitch diameter is set as a number of axial modules, q = d_worm / m_x, from 8 to 20 `[Memory: the usual range]`, so that tan λ = z_w / q. Dimensions: angles in radians inside; lengths in metres; ratios pure numbers.

- **Domain** (`invalid-input` outside it): tooth counts whole, at least 3; whole starts of at least 1; 0 < Σ < 180°.
- **Feasibility conditions** (inside the domain): a helical centre distance below the spur value is `infeasible`; a shaft angle at which either cone angle would reach 90° is `unsupported` (`crown-or-internal-bevel-not-modelled`); the wheel driving the worm is `unsupported`.

**What is deliberately left out**, because this is a demonstration: the direction of rotation of a worm wheel and of crossed gears (it depends on the hand and needs a spatial reference check that this plan has not made: the fixtures give sizes only); whether a worm can be driven backwards (no friction is modelled, so no claim is made, as the starter requires); efficiency; tooth forces and end thrust; the equivalent spur gear and minimum teeth of helical and bevel gears; spiral bevel and hypoid gears; crossed helical gears beyond naming them; face width; contact ratio of helical teeth.

**5. Activity groups (two).**

| # | Group | What the learner does | Objective |
|---|---|---|---|
| 1 | Which family | Three pairs of shafts are shown; the learner picks the family for each and says why | LO1 |
| 2 | One ratio, one angle | For each family, change the tooth counts (or starts) and one angle and read the ratio and the geometric quantity | LO2, LO3 |

**6. The Experiment worth building: "Three gearboxes".** One selector with three small cases; only the inputs of the chosen case are shown.

| Case | Input | SI unit inside | Shown as | Control range | Step | Start value |
|---|---|---|---|---|---|---|
| Helical | Teeth z1, z2 | none | teeth | 12 to 100 | 1 | 22, 55 |
| Helical | Normal module m_n | m | mm | as G01 | list | 3 mm |
| Helical | Centre distance a | m | mm | from the spur value m_n (z1 + z2)/2 to that value divided by cos 45°, rounded inward to the step: 115.5 to 163.0 mm for the start pair (the exact upper end is 163.34 mm) | 0.5 | 120 |
| Bevel | Teeth z1, z2 | none | teeth | 12 to 100 | 1 | 20, 48 |
| Bevel | Shaft angle Σ | rad | degrees | 60 up to the largest step that keeps both cone angles below 90°: 110 for the start pair (its limit is 114.62°), 120 at most | 5 | 90 |
| Worm | Starts z_w | none | starts | 1 to 6 | 1 | 3 |
| Worm | Wheel teeth z | none | teeth | 20 to 100 | 1 | 54 |
| Worm | Axial module m_x; worm pitch diameter as q axial modules | m | mm; modules | 2 to 10 mm; q from 8 to 20 (40 to 100 mm at 5 mm) | 1 mm; 1 | 5 mm; q = 10 (50 mm) |
| All | Input speed (size) | rad/s | rev/min | 0 to 3000 | 10 | 1100, 720, 1440 |

- **Shown.** Two flat views of the chosen pair (along each shaft), the two shaft axes drawn as centre lines with the angle or the distance between them, and three figures: ratio, output speed (size), and the case's angle.
- **The learner changes and predicts.** Doubling the worm's diameter (the ratio does not change; the lead angle falls from 16.70° at q = 10 to 8.53° at q = 20). Changing the helix angle through the centre distance (the ratio does not change). Changing the shaft angle of the bevel pair (the ratio does not change; the cone angles do).
- **Initial state.** The helical case, paused.
- **Invalid and limiting states.**

| State | What the model returns | What the learner sees `[New]` |
|---|---|---|
| Helix angle zero (centre distance 115.5 mm) | `valid`, classification `spur-limit` (G07-L1) | "At this centre distance the teeth are straight: this is a spur pair." |
| A centre distance below the spur value (110 mm) | `infeasible`, `centre-distance-too-small` (G07-I1) | "These gears cannot be brought closer than 115.5 mm." |
| Equal bevel gears at 90° | `valid`, both cone angles 45° (G07-F4) | Named: mitre gears |
| A bevel shaft angle so wide that the larger gear would be an internal gear (20 and 48 teeth at 115°: its cone angle would be 90.38°) | `unsupported`, `crown-or-internal-bevel-not-modelled`; the largest shaft angle for the pair is returned (114.62°) (G07-L2) | Cannot be reached with the control, which stops at 110° for this pair; rejected on import with "At this angle the larger gear would have to be an internal bevel gear, which this page does not show." |
| The larger bevel gear drives, shaft angle above 90° (48 driving 20 at 100°) | `valid`; cone angles 76.14° and 23.86° (G07-F6) | Shown as any other pair |
| Shaft angle 0° or 180° | `invalid-input`, `shaft-angle-out-of-range` (G07-I2) | Cannot be reached with the control |
| Starts not a whole number, or zero | `invalid-input` (G07-I3, I4) | Field message |
| Wheel asked to drive the worm | `unsupported`, `wheel-driving-worm-not-modelled` (G07-I5) | Not offered. Text in More: "Whether a worm can be driven from the wheel depends on friction, which this page does not model." |
| Input speed zero | `valid`, output zero | The pair at rest |

**7. Reference numbers.**

| Case | Result |
|---|---|
| Helical, m_n 3 mm, 22 and 55 teeth, a = 120 mm (G07-F1) | β = 15.74°; m_t = 3.1169 mm; d = 68.571 and 171.429 mm; axial pitch 34.742 mm; 1100 rev/min gives 440 rev/min the opposite way |
| Bevel, Σ = 90°, 20 and 48 teeth (G07-F2) | Cone angles 22.62° and 67.38°; 720 rev/min gives 300 rev/min; both cone angles stay below 90° for shaft angles below 114.62° |
| Bevel, Σ = 75°, 20 and 48 teeth (G07-F3) | Cone angles 19.97° and 55.03°; the same 300 rev/min |
| Bevel, Σ = 110°, 20 and 48 teeth, the top of the control (G07-F7) | Cone angles 24.54° and 85.46° |
| Bevel, Σ = 100°, 48 driving 20 (G07-F6) | Cone angles 76.14° and 23.86°; 300 rev/min gives 720 rev/min |
| Worm, 3 starts, 54 teeth, m_x 5 mm, worm diameter 50 mm, q = 10 (G07-F5) | 1440 rev/min gives 80 rev/min; axial pitch 15.708 mm; lead 47.124 mm; lead angle 16.70°; wheel diameter 270 mm; centre distance 160 mm. At q = 8 the lead angle would be 20.56° and at q = 20 it would be 8.53°, with the same 80 rev/min |
| Which family (G07-A1 to A5) | Side by side 120 mm apart: parallel. Meeting at 90° or at 75° (distance 0): intersecting. Crossing 160 mm apart: skew. Parallel shafts given by two points that are not opposite each other: parallel, 150 mm apart. The distance is checked as well as the family |

**8. Solved problems and assessment shape.** Worked: one short case per family (the three above). Practice: one per family on new numbers. Assessment: LO1 choose the family for three unseen shaft layouts (the catalogue's learner task); LO2 one ratio item per family; LO3 one angle item per family. No design item.

**9. Open.** FG-8 (is G07 in the syllabus at all, and to what depth), OG-5 (scope and 3D policy; working decision in section 9: demonstration level, sizes only).

## 4. Chapter level (draft)

### 4.1 One sign and naming convention for the whole chapter

Each row says what the chapter would use. Where textbooks differ in a real way both are stated and one is proposed. All are proposals for faculty (FG-1, FG-2).

| ID | Matter | Proposed for every G topic | The other common choice `[Memory]` | Why this one |
|---|---|---|---|---|
| GC1 | Frame and sense | Master S1: x right, y up, counter-clockwise positive, SI inside. Convention ID `G-xy-ccw-v1` | none | Master rule |
| GC2 | Symbols | z teeth; m module; d, r pitch diameter and radius; φ pressure angle; a centre distance; n speed in rev/min; ω speed in rad/s; p circular pitch; p_b base pitch; r_b, r_a, r_f base, tip and root radii; ε contact ratio; e train value | T for teeth and N for rev/min; α for the pressure angle; C for centre distance | z, m and a avoid the clash of N (teeth in some books, speed in others). Faculty should replace these with the notes' symbols if they differ |
| GC3 | Comparing two speeds | **Always written in full: ω2/ω1**, driven over driver, signed; negative means opposite sense. For a train, ω_out/ω_in, called the train value. The bare words "speed ratio" and a bare letter i are not used anywhere on screen or in the model (working convention, section 9). A separate, unsigned quantity is the **gear ratio G = teeth of the larger gear over teeth of the smaller**, always 1 or more, whichever gear drives; it is used for sizes and in G04's minimum-teeth formula | "Speed ratio" or "velocity ratio" as driver over driven, a number of 1 or more for a reduction, with the direction stated in words | ω2/ω1 is the starter G01's own form (GF-02), it multiplies along a train, and it is the row-1 entry of the epicyclic table. Writing it in full removes the question of which way up a "speed ratio" is. Draft 0.1 defined the gear ratio as larger over smaller in this row and computed z2/z1 in the script; both now say larger over smaller |
| GC4 | External against internal mesh | External: sign −, a = m (z1 + z2)/2. Internal: sign +, a = m (z2 − z1)/2, gear 2 the ring, its tip circle inside its pitch circle | none | Geometry |
| GC5 | Module against diametral pitch | Module, in mm on screen. Diametral pitch (teeth per inch of pitch diameter, 25.4 divided by the module in mm) appears once, in G01's More, as a conversion | Diametral pitch as the primary size | The catalogue and starters use module; SI is the master's unit system |
| GC6 | Where the pressure angle is measured | **At the pitch point**, between the line of action and the common tangent to the two pitch circles. Three different angles are kept apart by name: the **pressure angle φ** of the tooth system (the cutter's); the **operating pressure angle φ′** of a pair on changed centres; the **pressure angle at a point α** of an involute at radius r, cos α = r_b/r | Using one symbol and the bare words "pressure angle" for all three | They are equal only for a point on the pitch circle of a pair on standard centres; mixing them is a known source of wrong answers `[Memory]` |
| GC7 | Driver, pinion and wheel; approach and recess; which flank drives | Gear 1 is the driver, gear 2 the driven gear, and either may be the larger. "Pinion" means the gear with fewer teeth and "wheel" the other (gear 1 is the pinion when they are equal). Approach is contact before the pitch point, recess after it. The path of approach is set by the **driven** gear's tip, the path of recess by the driver's. Driver at the origin, driven gear on the +x axis: with the driver counter-clockwise the line of action runs from below the line of centres to above it, direction (sin φ, cos φ), and contact starts below; with the driver clockwise the other flanks drive on the mirror-image line, direction (sin φ, −cos φ) | The pinion always called the driver | A wheel can drive a pinion; the rule in terms of driver and driven stays true |
| GC8 | The tabular method for epicyclic trains | **The table first**, then the relative-speed equation as its one-line summary (working convention, section 9). Columns: arm, first gear, planet(s), last gear. Row 1: arm held, first gear +1 turn, every other entry from the ordinary train. Row 2: row 1 times x. Row 3: add y to every entry. Counter-clockwise positive, viewed from one stated side | The relative-speed (algebraic) equation as the main method, with the table as an aid | The catalogue names the tabular method; the reference solves every case by the table and again from the rigid-body velocities of the planet, and they agree |
| GC9 | Tooth proportions | Metric module. Default 20° full depth: addendum 1 module, dedendum 1.25 module (clearance 0.25 module). 14.5° is offered as an option. Stub: addendum 0.8 module (working convention, section 9) | Dedendum 1.157 module; 14.5° as the standard angle; the composite (part cycloidal) 14.5° system | 20° full depth is the common modern form. The composite system is not an involute and is out. The 14.5° involute is kept as a choice because it makes interference visible (27 teeth for 5:2) and gives contact ratios above 2 |
| GC10 | Rounding | Lengths to 0.01 mm and speeds to 0.1 rev/min in sentences; three or four significant figures in tables; a minimum tooth count is always rounded **up**, and the whole-wheel check follows | none | States the one place where rounding to nearest is wrong |
| GC11 | Statuses and words | Model statuses are those of master S2. Learner words: "Not defined" with a reason, never a zero | none | Master U5 |

### 4.2 Equation ownership (master P2: one owner per equation)

No equation below is defined in two topics. A topic that reuses one calls the owner's public model API.

| ID | Equation or rule | Owner | Reused by |
|---|---|---|---|
| GE-01 | Pitch radius r = m z / 2; pitch diameter d = m z | G01 | G02, G03, G04, G05, G06, G07 (helical, with m_t) |
| GE-02 | Circular pitch p = π m; diametral pitch conversion | G01 | G07 (axial pitch of a worm) |
| GE-03 | Base radius r_b = r cos φ; base pitch p_b = p cos φ | G01 | G02, G03, G04 |
| GE-04 | Tip and root radii from addendum and dedendum, external and ring | G01 | G03, G04 |
| GE-05 | **ω2/ω1 of one pair**: −z1/z2 external, +z1/z2 internal; and the unsigned gear ratio, larger over smaller | G01 | G02 (the value its law must give), G03, G05, G07 (helical pair) |
| GE-06 | Centre distance, external and internal | G01 | G02, G03, G04, G05, G06 |
| GE-07 | Pitch-line speed v = ω r | G01 | G03, G06 (speed line) |
| GE-08 | Meshing condition: equal base pitch (same module and pressure angle) | G01 | every topic's validation |
| GE-09 | Involute point from roll angle; from radius | G02 | Display in G03 and G04 through the tooth outline (4.4) |
| GE-10 | Pressure angle at a point, cos α = r_b/r; involute function inv α = tan α − α | G02 | none |
| GE-11 | Law of gearing: common normal through the pitch point; O1P/O2P = \|ω2/ω1\| | G02 | G03 (as a stated fact) |
| GE-12 | Operating pressure angle and pitch point on changed centres | G02 | G03 and G04 (at standard centres, through GE-13) |
| GE-13 | **Line of action of an external pair on any centre distance**: direction for each sense of rotation; interference points P N = r_b tan φ′ (r sin φ on standard centres); tip crossings; first and last contact of real teeth; engaged length; position from angle | **G02** | G03, G04 |
| GE-14 | Path of approach and of recess as named quantities, with their limits taken from GE-13; interference on approach and on recess as events | G03 | G04 |
| GE-15 | Arc of contact, angles of approach and recess, contact ratio and its classification; pairs in contact (n and n + 1, with n the whole part of the contact ratio) | G03 | G04 (feasible-pair task) |
| GE-16 | Sliding speed v_s = \|ω1 − ω2\| \|s\| | G03 | none |
| GE-17 | Largest tip radius without interference, √(r_b² + a² sin² φ), for the wheel and for the pinion; the radial excess of a tip circle | G04 | none |
| GE-18 | Minimum pinion teeth for a pair, with G taken as larger over smaller, and the whole-pair search | G04 | none |
| GE-19 | Minimum pinion teeth against a rack, 2 k_a / sin² φ | G04 | none |
| GE-20 | Largest possible contact ratio of a pair, (z1 + z2) tan φ / 2π | G04 | none |
| GE-21 | Train value as the product of signed mesh ratios; shaft-by-shaft speeds | G05 | G06 (row 1 of the table) |
| GE-22 | Same-shaft rule and idler rule; loop rule | G05 | G06 |
| GE-23 | Reverted condition a_1 = a_2, each centre distance from GE-06 for its kind of mesh (m_1 (z1 + z2) = m_2 (z3 + z4) only when both meshes are external) | G05 | G06 (two-sun compound planet) |
| GE-24 | Arm-relative constraint and the three-row table | G06 | none |
| GE-25 | Simple train: z_s ω_s + z_r ω_r = (z_s + z_r) ω_c; planet speed | G06 | none |
| GE-26 | Sun, planet and ring on one centre: z_r = z_s + 2 z_p (from GE-06); equally spaced planets: (z_s + z_r)/N whole, and neighbours clear when (z_s + z_p) sin(π/N) > z_p + 2 k_a | G06 | none |
| GE-27 | Helical pair: transverse module, diameter, centre distance, axial pitch | G07 | none |
| GE-28 | Bevel pair: size of the ratio \|ω2/ω1\| = z1/z2; pitch cone angles by atan2; the shaft angle at which a cone angle reaches 90° | G07 | none |
| GE-29 | Worm: ratio from starts, lead, lead angle | G07 | none |
| GE-30 | Which family from the two shaft axes | G07 | none |
| GE-31 | Torques of an ideal epicyclic train: T_s : T_r : T_c = z_s : z_r : −(z_s + z_r); output and holding torque with one member held (draft) | G06 | none |

The example the brief asks about: ω2/ω1 of a simple pair (GE-05) is defined once, in G01. G05 multiplies G01's values and G06 takes its row 1 from G05; neither states −z1/z2 again. The second example is the line of action: draft 0.1 had G02 output its ends while GE-13 gave them to G03. They now have one owner, G02, in the general form that holds on any centre distance; G03 and G04 import them at the standard centre distance. G06 uses two of G01's equations and says so: GE-06 for the common-centre rule and GE-07 for the speed line.

### 4.3 Shared presets `[New]`

| Preset | Values | Used by |
|---|---|---|
| Chapter pair | External, module 4 mm, 18 and 45 teeth, 20°, addendum 1 module, driver +750 rev/min | G01, G02, G03, G04 (start state of each Experiment) |
| Chapter train | 18 to 54 (module 3 mm), then 20 to 70 (module 4 mm), input +1260 rev/min | G05 |
| Chapter epicyclic train | Sun 24, planet 18, ring 60, module 2.5 mm | G06 |

### 4.4 Model dependencies and the tooth outline

Learning prerequisites and model dependencies are different things. The model graph is: G01 imports nothing; G02 imports G01; G03 imports G02 and G01; G04 imports G03, G02 and G01; G05 imports G01; G06 imports G05 and G01; G07 imports G01. It is acyclic (master A3). The exact exports each import uses are in section 10.

**The tooth outline (finding GF-07).** A believable gear drawing needs involute flanks from G01 onward, but the involute is G02's science and G02 depends on G01. Three ways out were put to the owner (OG-3). Working decision (section 9): option A. Its file, functions and props are fixed in section 10.2.

| Option | What it means | Cost |
|---|---|---|
| A (proposed) | A display-only tooth outline in `src/shared`: a pure geometry function from numbers (base, tip and root radii, tooth count, tooth thickness angle) to a list of points. G02 owns the teaching and the tested science; a G02 test proves the shared outline's flank is G02's involute to a stated tolerance | A master-governed shared primitive (master P2: cross-topic primitives belong in `src/shared` and are governed by the master). Needs the owner's word |
| B | G01 draws pitch discs with simple tick marks for teeth, labelled as a sketch; real teeth first appear in G02 | No shared part; G01 cannot show base, tip and root circles against real teeth, which weakens LO1 |
| C | G01 owns the outline and G02 consumes it | Puts G02's curve in G01, against the starter's ownership |

### 4.5 Model API sketch, statuses and validation rules

Vocabulary of master S1 to S5. `P` inputs, `O` outputs, `Q` query result, all SI. This table is the overview. **Section 10 is the contract**: exact export names, records, statuses, diagnostics and fixtures for each topic.

| Topic | Model ID (proposed) | Kind | Inputs `P` | Outputs `O` (and query `Q`) |
|---|---|---|---|---|
| G01 | `gear-pair` 0.1, exact | static | `module_m`, `z1`, `z2`, `mesh`, `pressureAngle_rad`, `addendumCoefficient`, `dedendumCoefficient`, `omega1_rad_s` | Pitch, base, tip and root radii; `centreDistance_m`; `omega2OverOmega1`; `gearRatio` (larger over smaller); `omega2_rad_s`; `circularPitch_m`; `basePitch_m`; `pitchLineSpeed_m_s`; for a ring, whether its tips clear its base circle. Helpers: `canMesh`; `selectPair` is a bounded search (at most 500 candidates) |
| G02 | `involute-mesh` 0.1, exact | swept, coordinate θ (turn from pitch-point contact) | `z1`, `z2`, `module_m`, `cutterPressureAngle_rad`, `addendumCoefficient1`, `addendumCoefficient2`, `centreDistance_m` | `operatingPressureAngle_rad`; pitch point; direction of the line of action; both interference-point distances; both tip crossings; first and last contact of real teeth and what limits each; `engagedLength_m`; `basePitch_m`; classification `engaged`, `engagement-at-limit` or `teeth-no-longer-engage`; valid interval of θ, ends included. `Q`: position along the line, contact point, direction of the common normal, driver and driven angles, roll angle of each flank. Pure functions `involutePoint` and `involuteAtRadius` |
| G03 | `contact-path` 0.1, exact | swept, coordinate θ | `module_m`, `z1`, `z2`, `pressureAngle_rad`, `addendumCoefficient1`, `addendumCoefficient2`, `omega1_rad_s` | Paths of approach and recess, their limits, path, arc, angles of approach, recess and action of each gear, `basePitch_m`, `contactRatio`, classification, least and most pairs in contact and the share of the cycle at the most, sliding speeds at first and last contact, driving sense and direction of the line of action; valid interval. `Q`: position s along the line, contact point, sliding speed, number of pairs in contact, driver and driven angles |
| G04 | `interference` 0.1, exact | static | Pair check: `module_m`, `z1`, `z2`, `pressureAngle_rad`, `addendumCoefficient1`, `addendumCoefficient2`. Minimum teeth: `gearRatio` (1 or more, or `'rack'`), `pressureAngle_rad`, `addendumCoefficient` | `pinionIsGear`, `wheelTipExcess_m`, `pinionTipExcess_m`, classification `clear`, `limit` or `interference`, largest tip radii and addenda, largest contact ratio; `thresholdTeeth`, `minimumPinionTeeth`, `smallestWholePair` |
| G05 | `gear-train` 0.1, exact | static | `stages[]` of `zDriver`, `zDriven`, `mesh`, `module_m`, `driverIsPreviousDriven`; `omegaIn_rad_s`; `reverted` | Every shaft speed, `trainValue`, `centreDistances_m[]`, `trainKind`, `stagesShareCentreDistance`, classification `in-line` or `reverted-coaxial`. Helper `designTrain`: an exhaustive search bounded at 10⁶ candidate triples, which may need a worker (master Q2); to be measured, not assumed |
| G06 | `epicyclic` 0.1, exact | static | `layout` (`sun-planet-ring` or `two-sun-compound-planet`), tooth counts, `module_m`, `constraints[]` each `{kind: 'speed', member, omega_rad_s}` or `{kind: 'lock', member, with}`, optional `planetCount`, optional `torque` | Speed of every member, the table's x and y, classification `at-rest`, `locked`, `arm-at-rest`, `planetary` or `differential` (read from the solution); `assembly`; torques on sun, ring and arm and the holding torque (draft) |
| G07 | `spatial-pairs` 0.1, illustrative | static | One of three small records (helical, bevel, worm) or two shaft axes | Size of the ratio, output speed size, the case's geometry, the distance between the shafts; classification `parallel`, `intersecting`, `skew` or `spur-limit` |

No model iterates: every output is a closed form or a bounded whole-number search (G06 solves two linear equations in x and y exactly). No renderer, sentence or marking rule computes a gear quantity (master S3).

**Statuses and diagnostics.** The status column uses only the values of master S2. Each row is exercised by at least one fixture in `reference/fixtures.json`. A condition on one input alone (its type, sign or range) is a **domain** rule and gives `invalid-input`. A condition that each input passes alone but the combination fails is a **feasibility** rule and gives `infeasible`, `event-limited`, `underdetermined` or `unsupported`. Draft 0.1 called some feasibility rules "domain limits"; the topic sections now list the two kinds apart.

| Condition | Status | Diagnostic code | Fixture |
|---|---|---|---|
| A tooth count that is not a whole number | `invalid-input` | `z1-not-integer`, `teeth-not-integer`, `starts-not-integer` | G01-I1, G05-I1, G06-L5, G07-I3 |
| A tooth count, module or addendum that is zero or negative | `invalid-input` | `z1-out-of-range`, `teeth-out-of-range`, `module-not-positive`, `addendum-not-positive`, `starts-out-of-range` | G01-I2 to I5, G03-I1, I2, G05-I2, G07-I4 |
| Pressure angle outside 10° to 30°; shaft angle not between 0° and 180° | `invalid-input` | `pressure-angle-out-of-range`, `shaft-angle-out-of-range` | G03-I3, G04-I2, G07-I2 |
| A gear ratio below 1 given to the minimum-teeth formula | `invalid-input` | `gear-ratio-below-one` | G04-I3 |
| A train with no stage; an idler flag that does not match the gear before it | `invalid-input` | `no-stage`, `idler-teeth-mismatch` | G05-I3, I4 |
| Zero input speed | `valid`, zeros | none | G01-F4, G03-F7, G05-F7, G06-F7 |
| Negative input speed | `valid`, senses reversed; in G03 the line of action mirrored | none | G01-F3, G03-F6 |
| Driver larger than driven | `valid` | none | G01-F7, G03-L4, G04-L6, G07-F6 |
| Ring gear whose tips lie inside its base circle | `valid` | `ring-tip-inside-base-circle` | G01-L1 |
| Internal pair, ring not larger than pinion | `infeasible` | `ring-not-larger-than-pinion` | G01-I6, I7 |
| Different module or pressure angle; an idler on two modules | `infeasible` | `module-mismatch`, `pressure-angle-mismatch` | G01-I8, I9, G05-I5 |
| No whole tooth counts meet the request | `infeasible` | `no-integer-tooth-pair`, `no-integer-solution`, `wheel-teeth-not-whole` | G01-F6, G05-D3, G04-I1 |
| Radius inside the base circle; centres inside the base circles | `infeasible` | `below-base-circle`, `centres-inside-base-circles` | G02-I1, I3 |
| Centres closer than the standard distance | `unsupported` | `centres-closer-than-standard` | G02-I4 |
| Engaged length exactly one base pitch on spread centres (within 10⁻⁹) | `valid`, classification `engagement-at-limit` | `engagement-at-limit` | G02-L1 |
| Engaged length below one base pitch on spread centres | `valid`, classification `teeth-no-longer-engage` | `teeth-no-longer-engage` | G02-L2 |
| Centres so far apart that the teeth do not reach | `infeasible` | `no-involute-contact` | G02-L3 |
| A cursor position where this pair of teeth is not touching | `infeasible` (query) | `pair-not-in-contact` | G02-Q3, G03-Q5 |
| Contact ratio exactly 1 (within 10⁻⁹) | `valid`, classification `limit` | `contact-ratio-at-limit` | G03-L1 |
| Contact ratio below 1 | `valid`, classification `discontinuous` | `contact-ratio-below-one` | G03-L2 |
| Contact ratio above 2 | `valid`, classification `continuous`; pairs 2 or 3 | none | G03-F5, Q3 |
| Tooth tip beyond an interference point, asked of G03 | `event-limited`, classification `interference`; the affected quantities are withheld as `unsupported` with the reason | `interference-on-approach`, `interference-on-recess`, or both | G03-L3, L4, L5 |
| The same pairs, asked of G04 | `valid`, classification `interference` | `wheel-tip-interference`, `pinion-tip-interference`, or both | G04-L2, L3, L6, L7, L8 |
| Interference just reached (excess within 10⁻⁹ module) | `valid`, classification `limit` | `interference-at-limit` | G04-L1 |
| Reverted stages with different centre distances | `infeasible` | `centre-distance-mismatch` | G05-L1 |
| Reverted asked of a train that is not two stages without an idler | `unsupported` | `reverted-needs-two-stages-without-idler` | G05-L3 |
| A closed loop of gears that cannot turn | `infeasible` | `locked-loop` | G05-L2 |
| Epicyclic train with two members locked together | `valid`, classification `locked` | `locked-train` | G06-F5 |
| Epicyclic train with fewer than two independent conditions | `underdetermined` | `needs-two-conditions` | G06-L1, L2, L9 |
| Epicyclic conditions that contradict one another | `infeasible` | `conditions-conflict` | G06-L3, L7 |
| An epicyclic condition given more than once, consistently | `valid` | `redundant-condition` | G06-L6 |
| Two-sun train whose arm-held train value is 1 | `valid` or `underdetermined` | `unit-train-value` | G06-L8, L9 |
| Sun, planet and ring that cannot share a centre | `infeasible` | `ring-teeth-mismatch` | G06-L4 |
| Planets that cannot be equally spaced, or that overlap | `valid`; speeds unaffected | `planets-not-equally-spaced`, `planets-overlap` | G06-P2, P3 |
| Helical centre distance below the spur value | `infeasible` | `centre-distance-too-small` | G07-I1 |
| Bevel shaft angle at which a cone angle would reach 90° | `unsupported` | `crown-or-internal-bevel-not-modelled` | G07-L2 |
| Wheel driving the worm | `unsupported` | `wheel-driving-worm-not-modelled` | G07-I5 |

Three of these rows are real choices about master S2 (OG-4; working decision in section 9: as proposed): a contact ratio below 1, and an engaged length below one base pitch on spread centres, are returned as `valid` with a classification, because the geometry is true and only the drive is unusable; and interference is returned by G03 as `event-limited` with the affected numbers withheld, because the involute path really does end at an event.

**Proposed model domains** (wider than the control ranges, so that an imported case can be judged): tooth counts whole and from 3 to 500; module above 0; pressure angle 10° to 30° inclusive; addendum coefficient above 0 and at most 1.5; speeds any finite value. Nothing is clamped (master S1). Outside a domain the status is `invalid-input`; the feasibility conditions of each topic apply inside it.

**Tolerances (master S4).** Model against fixtures: |actual − expected| ≤ atol + rtol |expected| with rtol 10⁻⁹ and atol 10⁻¹² times the natural scale (the module for lengths, the driver speed for speeds, 1 for ratios and angles). Whole-number outputs (tooth counts, numbers of solutions, classifications) must be equal. The band inside which a classification is `limit` is 10⁻⁹ relative. Graphical marking tolerance for the involute construction is not proposed here (FG-13).

### 4.6 Which topics could share one rig or one station

**Working decision (section 9): no Plant stations in this pass. Each topic gets a 2D Experiment rig; stations are deferred.** The table below is kept as the material for that later decision and binds nothing now. The first row's rig is also the shared 2D mesh bench of section 10.2, which G01 to G04 do use in this pass.

The Chapter 2 pattern is one bare mechanism per station, built in code, with whole machines kept out (owner decision KD-2 there). If Chapter 3 later has stations, four rigs would serve the seven topics, in the form of the station table of [`docs/PLANT_GRAND_PLAN.md`](../../docs/PLANT_GRAND_PLAN.md):

| Rig `[New]` | Topics | Teaches, and the wrong idea it removes | The one hands-on change | New assets | Blockers |
|---|---|---|---|---|---|
| Mesh bench: the chapter pair on a bedplate, the wheel on a slide | G01, G02, G03, G04 | G01: which way and how fast ("the bigger gear turns faster"). G02: the line of push never moves ("any curve will do"). G03: where one pair hands over to the next ("teeth only roll"). G04: the tip that reaches too far ("17 teeth" as one answer to two questions) | G01: swap the wheel for a ring gear. G02: slide the wheel 1.5 mm out. G03: shorten the teeth. G04: swap in a 12-tooth pinion | Gears built in code from the tooth outline (4.4); no file | Deferred; faculty wording |
| Change-gear board: three shafts and a rack of loose gears | G05 | The idler changes direction only ("a bigger idler slows it") | Drop an idler into the train | Reuses the gear builder | OG-2 |
| Planetary rig: sun, three planets, ring and arm, with a brake band on each member | G06 | Holding a different member gives a different ratio ("it is just the tooth ratio") | Move the brake from the ring to the arm | Reuses the gear builder; ring gear and arm are new shapes | OG-2 |
| Three shaft layouts: a helical pair, a bevel pair and a worm on one bench | G07 | The shafts decide the family ("the worm's size sets the ratio") | Swap a 1-start worm for a 3-start worm | Helical, bevel and worm shapes: the only truly spatial geometry of the chapter and its largest modelling cost | OG-2, OG-5; FG-8 |

The first rig is the efficient one: a learner who has met the chapter pair once recognises it in three later topics, as Chapter 2 reuses its four-bar and slider-crank rigs.

**Visualisation policy (master U7), proposed.** Experiment `2d-only` for all seven topics: every objective of G01 to G06 lives in one plane, and G07's Experiment uses two flat views. No Plant visit in this pass. If stations are taken up later they would be `3d-primary` with a complete flat fallback built first, as in Chapter 2; G07 is the one topic where depth carries the objective, so the argument for a station is strongest there. That is a judgement for the owner, not a finding.

### 4.7 Fit with the master's learning rules

| Master rule | How this plan meets it |
|---|---|
| L1: two to four objectives per topic, each mapped to an activity and an assessment | Tables 3 and 5 of each topic; three objectives for G02 and G07, four for the rest (G06's fourth is the draft torque objective) |
| L2: one worked and one unseen practice case for each distinct numerical method | Heading 8 of each topic names them; the cases exist as fixtures |
| L3: real learner construction where the objective is graphical | G02's involute from six tangents. No other G objective is graphical `[New; FG-13]` |
| L4: source intake | **BLOCKED** for every topic: no notes available |
| U7: one policy per surface | 4.6 |
| S1 to S5 | 4.1 (GC1), 4.5 |

### 4.8 How the numbers were checked

The reference script computes each quantity by two methods that share no formula wherever the physics allows it, and stops with an error if any pair disagrees beyond its class. Draft 0.1 claimed "two independent ways" for some checks where the second way was the same formula rearranged. Those are now called **restated checks**: they still stop the script if they fail, but they are counted apart and each fixture says which kind it has (`secondMethod`: `independent`, `restated` or `none`). A restated check catches a slip of arithmetic; it cannot catch a wrong formula.

| What | Way A | Way B | Kind and class |
|---|---|---|---|
| ω2/ω1 and centre distance of a pair | Tooth counts and pitch radii | Equal velocity of the pitch point on both gears, with the centres placed in the plane. (Equal tooth-passing rate in exact fractions, and the diametral pitch, are restated checks) | independent; closed |
| An involute point | Parametric form | The unwrapped-string construction; and the polar form with the involute function | independent; closed |
| Involute properties | Closed forms | Finite-difference tangent at right angles to the string; arc length by quadrature | independent; fd |
| Law of gearing; a position on the line of action | Pitch point and ratio from base radii; contact at P + r_b1 θ along the line | A Newton solution of two involute flanks in contact (the two points coincide and the tangents are parallel), with the wheel angle differentiated numerically and the common normal intersected with the line of centres | independent; contact |
| Interference points and tip crossings | r_b tan φ′ and the closed-form crossings | Feet of perpendiculars from the two centres; the tip circles intersected with the line of action as vectors; the traced contact from one tip circle to the other | independent; closed and contact |
| Path of contact, arc, angles, contact ratio, sliding, for either sense of rotation | Closed forms on G02's line of action | The same numerical contact followed from the driven gear's tip circle to the driver's (mirrored for a clockwise driver); sliding from the velocities of the two coincident points | independent; contact |
| Pairs in contact, also above 2 | Whole part of the contact ratio and its fraction | A sampled count of pairs in contact over one mesh cycle: average, least, most and the share at the most | independent; count |
| Interference in G03, more than the verdict | Tip crossing against r_b tan φ, with the overrun | Tip circles intersected with the line of action as vectors, against the feet of the perpendiculars: the limits, the overrun and the interval of true contact are all compared | independent; closed |
| Minimum teeth | Closed form | A direct search over tooth counts, with the interference point found as the foot of a perpendicular; and the pair formula at a ratio of ten million against the rack formula | independent; exact and fd |
| Largest addendum; tip excess of a pair | Closed form √(r_b² + a² sin² φ) | Bisection on the foot-of-perpendicular geometry; for each pair the size of the excess (not only its sign) against the distance from the gear's centre to the foot of the perpendicular; and G03's verdict on the same pair | independent; closed |
| Train speeds | Product of signed ratios | The same product in exact fractions, and shaft by shaft from pitch radii and equal pitch-point velocity | **restated**; closed |
| Reverted condition | Centre distances from radii, each by its kind of mesh | Twice the centre distances in exact fractions from tooth counts | **restated**; exact |
| Tooth-count design | Enumerate three gears, take the fourth from the tooth sum, test the ratio | Enumerate three gears, take the fourth from the ratio, test the tooth sum; every solution passed back through the train model | **restated**; exact. The search with no answer (1/31) is independent: an exhaustive search against a prime-factor argument |
| Epicyclic speeds and their status | The tabular method in exact fractions, with the status from the rank of all the conditions | The planet as one rigid body: the velocities at its two mesh points, written in radii and solved with the conditions as a linear system in the four speeds, with its own rank test. For two given speeds, the relative-speed equation in closed form as a third route. (Draft 0.1 checked the locked case by the relative-speed equation given the answer; that is gone) | independent; closed and exact |
| Planet spacing and clearance | (z_s + z_r)/N whole; (z_s + z_p) sin(π/N) > z_p + 2 | Clearance: the distance between two neighbouring planet centres from coordinates (independent). Spacing: the sun's movement in whole teeth (restated) | independent and **restated**; exact |
| Epicyclic torques (draft) | Torques and powers sum to zero | Tooth forces from a free-body balance of the planet | independent; closed |
| Bevel cone angles | atan2 form | Direction of the relative angular velocity of the two shafts; and bisection on the ratio of pitch radii. (The crown-gear limit is a restated check) | independent; closed |
| Worm speed | Starts over teeth | Axial advance of the thread, one lead per turn, against the wheel's pitch-line travel | closed |
| Helix angle | Closed form | Bisection on the centre distance. (Diameters and axial pitch from the transverse pitch are restated checks) | independent; closed |
| Shaft layout **and the distance between the shafts** | Cross product and scalar triple product; for parallel shafts \|w × d1\| / \|d1\| | Closest approach of the two lines from a linear solve; for parallel shafts the part of w at right angles to them | independent; exact and closed. Draft 0.1 compared only the family and returned 0 for parallel shafts 0.12 m apart |

`[Run]` 22 December 2026: 171 fixtures; 690 two-method comparisons (241 closed, 230 contact, 10 fd, 17 count, 192 exact), every one inside its class; 147 restated checks, counted apart. By fixture: 121 have an independent second method, 15 a restated one only, 35 none (a validation rule applied to an input). Largest disagreements: closed 3.9 × 10⁻¹⁵ (limit 10⁻¹²); contact 1.6 × 10⁻¹² (limit 10⁻⁹); fd 4.3 × 10⁻⁸ (limit 10⁻⁶); count 2.3 × 10⁻⁶ (limit 10⁻⁴).

## 5. Build order (draft)

No effort estimate in time is given; none can be supported. Nothing here authorises a start: master Q3 places G01 after K07, and no later production topic may be implemented before its predecessor completes master Q4. Working decision (section 9, OG-6): build in the order of this table. What each step must export, and which shared pieces must exist first, is in section 10.

| Step | What | Depends on | Check |
|---|---|---|---|
| CG-0 | This plan, the reference script and the proposed fixtures | none | `--check` exits 0 `[Run]` |
| CG-1 | Owner and faculty decisions of section 7 | CG-0 | Recorded in the repository by the owner |
| CG-2 | Chapter SSOT for Gears, if the owner wants one, cut from section 4 | CG-1 (OG-1, OG-2, OG-7) | Document review |
| CG-3 | Shared display pieces of section 10.2: tooth outline, gear drawing, mesh bench | OG-3 (working decision: yes) | Unit: the outline's flank equals G02's involute; tip and root radii as G01's; two meshing outlines do not overlap |
| CG-4 | G01: (a) topic SSOT to the template with fixtures cut from `fixtures.json`; (b) model and tests; (c) Experiment; (d) written sections; (e) station if approved | CG-1; CG-3 for (c) | Fixtures at 10⁻⁹; every state of 3.1 heading 6 reached in a test |
| CG-5 | G02, slices a to e | G01; CG-3; the construction kit of `src/shared/construction` for the involute task | As G01 |
| CG-6 | G03, slices a to e | G01, G02 | As G01, plus the classification band |
| CG-7 | G04, slices a to e | G03 | As G01; whole-number answers equal |
| CG-8 | G05, slices a to e | G01 only | As G01; search time measured |
| CG-9 | G06, slices a to e | G05 | As G01 |
| CG-10 | G07, slices a to e | G01; master queue position (after M08); FG-8 | As G01; a spatial reference check for rotation sense before any direction is shown |
| CG-11 | Chapter page and acceptance record, if the chapter follows the Chapter 2 pattern | all | As Chapter 2 |

**What the dependencies allow.** G05 needs only G01, and G06 needs G05 and G01. G02, G03 and G04 are a strict chain. G07 needs only G01 and is last. If several sessions build at once, section 10.4 says what each can do before the model it imports has landed.

**What can start without faculty.** CG-3 and every slice (b) contain no learner wording and can be tested against the reference. Slices (a), (c), (d) and (e) carry learner wording and numbers and stay draft on screen until the faculty items close.

## 6. Changes each starter specification would need (draft)

The starters are not edited by this plan. These are the changes each would need when it is next revised; none is made here.

| Starter | Section | Change | Why |
|---|---|---|---|
| All seven | Header | Replace "Master v0.9" by the current master revision and commit | GF-06 |
| All seven | 4 | Replace "Propose 2d-only" by the policy per surface once the owner has decided on stations | GF-05, OG-2 |
| All seven | 5 | Record that the hand-check was recomputed (fixture named in GF-01) and point to the fixture set | GF-01 |
| G01 | 2 | Write the ratio in full as ω2/ω1 and name the separate unsigned gear ratio (larger over smaller); write the internal centre distance in full; add the meshing condition; add tip and root radii of a ring gear and the small-ring diagnostic | GC3, GC4; 3.1 |
| G01 | 2 | Say that G01 is a pitch-circle model and does not check tooth fouling of internal pairs | 3.1 heading 6 |
| G02 | 2 | Call the parameter the roll angle; add the pressure angle at a point, the involute function and the operating pressure angle; give G02 the line of action in its general form (interference points, tip crossings, engaged length, both senses of rotation); say that one driving flank pair is modelled and that spread centres create backlash | GC6; 3.2 |
| G02 | 3 | Add the learner construction (involute from six tangents) under master L3 | 3.2 heading 8 |
| G03 | 2 | Split the path into approach and recess; say which gear's tip sets which; import the limits from G02; add interference on recess; give the pair count for any contact ratio; add the angles of approach and recess and the sliding-speed formula | GF-03; 3.3 |
| G03 | 5 | Replace the quotient 12/8 by a full case (G03-F1) | The starter's check exercises no geometry |
| G04 | 2 | Add the pair formula with the gear ratio as larger over smaller, keep the rack formula as its limit and as the undercut limit of a rack-shaped cutter, add the pinion-tip condition and the whole-pair rule, and name the symbol for the addendum coefficient | GF-04; 3.4 |
| G05 | 2 | Write the reverted condition as equal centre distances, with the external two-module form as a special case; flag idlers; define the locked loop; define the design search and its bound | 3.5 |
| G06 | 2 | Add the planet speed, the condition for a common centre, the two planet rules (spacing and clearance), the input shape (conditions, each a speed or a lock, judged together), the classification read from the solution, and the table layout | GF-08; 3.6 |
| G06 | 1 | Say that torques are a draft third activity (working decision on OG-10) until FG-6 is answered | FG-6 |
| G07 | 2 | Restate the worm ratio as wheel speed over worm speed = starts over teeth; give the bevel cone angles in the atan2 form and the shaft-angle limit in place of "derive bevel pitch cone"; list what is left out | GF-02; 3.7 |
| G07 | 1 | Say that the topic is a demonstration and what that excludes | Catalogue tag E/R3 |

## 7. Open questions (draft)

### 7.1 For faculty

| ID | Question | Blocks |
|---|---|---|
| FG-1 | Symbols used in the notes: z or T, n or N, φ or α. Working convention (section 9): the ratio is always written in full as ω2/ω1; is that acceptable, or do the notes use a named "speed ratio" that must appear? | Every formula shown to learners |
| FG-2 | Tooth system: 20° full depth with dedendum 1.25 module as the default? Is 14.5° taught? Is the composite system mentioned? Which modules? | Presets; 3.3 and 3.4 tables |
| FG-3 | Contact ratio defined as path over base pitch or arc over circular pitch (the same number)? The notes' name for the arc of contact | G03 wording |
| FG-4 | The form of the minimum-teeth formula in the notes (in pinion teeth or wheel teeth; one addendum fraction or two) and whether the pinion-tip condition is taught | G04 Concepts and solved problems |
| FG-5 | Is undercut wanted beyond a sentence? Is profile shift wanted at all? | G04 scope |
| FG-6 | Epicyclic trains: are input, output and holding torques in the syllabus (G06-X1 to X3; included as a draft third activity by a working decision)? With which sign convention? Is the bevel differential? How many compound layouts? Working convention: the table first, then the relative-speed equation as its summary | G06 scope |
| FG-7 | Name and form of the sliding-speed result | G03 wording |
| FG-8 | Is G07 in the syllabus, and to what depth for helical, bevel and worm gears? | Whether G07 is built at all |
| FG-9 | Every preset and every solved or practice case, compared with the notes' problems, subject to rights | All learner numbers |
| FG-10 | Every `[Memory]` statement and every draft sentence in this plan | Release of any G topic |
| FG-11 | How far internal gears go: ratio and centre distance only (proposed), or contact and interference too | G01, G03, G04 scope |
| FG-12 | The words "interference point", "limit", "clear" and the learner sentences for each state | G03, G04 |
| FG-13 | Is drawing an involute examined? If so the marking tolerance for the six-tangent construction | G02 solved problems and assessment |
| FG-14 | Rounding in examination answers (GC10) | Assessment |
| FG-15 | The "wrong ideas" of section 1: are these the ones the faculty see in scripts? | Concepts, misconception items |
| FG-16 | Should G02 include a tooth shape that is not an involute, to show the ratio wobbling? It needs a second contact model | G02 scope |

### 7.2 For the owner

The coordinating session has taken working decisions on these ten questions. They are recorded in section 9 and are provisional until the owner ratifies them; the recommendations below are those of draft 0.1 and are kept for the record.

| ID | Question | Recommendation |
|---|---|---|
| OG-1 | Is Chapter 3 the Gears family, G01 to G07, in `chapters/CH03-gears`? | Yes: it is the repository's own family order |
| OG-2 | Does Chapter 3 have Plant visit stations, and are they bare rigs (4.6) as in Chapter 2? | Decide after seeing one flat mesh-bench mock-up; the plan stands without stations |
| OG-3 | Tooth outline as a display-only shared primitive (option A of 4.4)? It needs the master's governance | Option A |
| OG-4 | Agree the two status choices of 4.5: contact ratio below 1 as `valid` with a classification; interference in G03 as `event-limited` with the numbers withheld | As proposed; the alternative is `infeasible` for both, which hides true geometry from the learner |
| OG-5 | G07 at demonstration level, sizes only, with direction of rotation left out until a spatial check exists? | Yes |
| OG-6 | May G05 and G06 be built before G02 to G04 if faculty prefer that order? It changes the master Q3 queue | Ask faculty first (FG-9); the dependencies allow it |
| OG-7 | Should a chapter SSOT be drafted from section 4? | Only after OG-1 to OG-4 |
| OG-8 | Should `fixtures.json` be cut into each topic's `tests/` at slice (a), and should `--check` run in the repository's checks? | Yes to both, at the first G topic slice, not now |
| OG-9 | A five-student test per topic, as Chapter 2 decided (KD-5 there)? | Yes, for the same reason |
| OG-10 | G06 torques: keep out of the core until FG-6 is answered? | Yes |

## 8. Honest limits (draft)

- **Source review is BLOCKED.** No lecture notes and no textbook were read. Every statement about usual teaching is `[Memory]`. No syllabus coverage is claimed and no faculty has approved anything here.
- The numbers are correct for the stated ideal models (rigid, perfectly cut involute teeth, no backlash, no friction, no deflection). They are not measurements of any real gear.
- Every case is new. None is taken from a book, and none has been compared with the notes.
- Two methods agreeing shows the arithmetic is consistent. It does not show that the convention, the tooth system or the scope is the one the course wants: that is what section 7.1 asks.
- Not every check is independent. 15 fixtures have only a restated check and 35 have none; section 4.8 says which. An independent review found twelve errors in draft 0.1 although its script passed, eleven of them in what the plan said or left undefined and one in a fixture. The same can be true of this draft.
- The working decisions of section 9 are not approvals. The epicyclic torque activity and the 2D-only scope in particular may be reversed by the owner or by faculty.
- The build contract of section 10 fixes names so that sessions can work at once. No code was written or run against it; a name may prove awkward once it is.
- Assessment items are specified by type and count, not written. Lesson text is not written.
- Nothing was built, so nothing is claimed about frame rate, code size, the cost of code-built gears, how readable a 45-tooth gear is on a phone, or whether students learn more this way.
- G07's direction of rotation and the question of driving a worm backwards are left out, not answered. Internal bevel gears and crown gears are returned as unsupported, not modelled.
- Backlash is named, not computed. Centres closer than standard are returned as unsupported.
- The control ranges, the model domains, the rounding rule, the 45-minute estimate and the classification bands are proposals, not measured or approved values.
- The design positions of this plan (one pair through four topics; the speed line for epicyclic trains; the string as the way into the involute) are untested with students.

## 9. Working decisions recorded on 22 December 2026 (provisional)

These were taken by the coordinating session under the owner's standing delegation of 22 December 2026 and passed to this plan. They are **provisional until the owner and the faculty ratify them**. This section records them as given. It claims no approval, lifts no gate, and changes no status: every G topic stays `status: "draft"`.

| Question | Working decision | What it changes in this plan |
|---|---|---|
| OG-1 | Yes: Chapter 3 is the Gears family, in `chapters/CH03-gears` | 0.1 |
| OG-2 | No Plant stations in this pass. Each topic gets a 2D Experiment rig; stations are deferred | 3 (common), 4.6 |
| OG-3 | Yes: a display-only shared tooth outline in `src/shared` | 4.4, 10.2 |
| OG-4 | As proposed: a contact ratio below 1 is `valid` with a classification; interference in G03 is `event-limited` with the affected numbers withheld | 3.3, 4.5 |
| OG-5 | Yes: G07 at demonstration level, sizes only | 3.7 |
| OG-6 | Build in this plan's order | 5 |
| OG-7 | Not now: no chapter SSOT is drafted from section 4 | 5 (CG-2 waits) |
| OG-8 | Yes: each topic session cuts its own fixtures into its own tests | 10.1 |
| OG-9 | Held for the owner (a five-student test per topic) | none |
| OG-10 | Changed from the recommendation: epicyclic torques are included in G06 as its third activity (the holding torque on the fixed member, from torque balance and power balance), marked a draft | 3.6, GE-31, fixtures G06-X1 to X3 |

Faculty working conventions, to be used until the faculty say otherwise:

| Convention | Where it is applied |
|---|---|
| Always write ω2/ω1 in full; never a bare "speed ratio" or a bare letter i | GC3; every topic; the output keys `omega2OverOmega1`, `omega2OverOmega1Magnitude` and `omegaWheelOverOmegaWormMagnitude` |
| Metric module; 20° full-depth teeth (addendum 1 module, dedendum 1.25 module) as the default, with 14.5° as an option | GC9; the start value and list of every pressure-angle control |
| The minimum-teeth formula in its general form, with the addendum factor | 3.4 heading 4; GE-18, GE-19 |
| The tabular method first, then the relative-speed equation as its summary | GC8; 3.6 heading 4 and heading 8 |
| G07 at demonstration level | 3.7 |

## 10. Build contract (draft)

This section fixes names, so that seven topic sessions working at the same time agree without talking to each other. It is written from the repository's own pattern for a topic (`topics/K01-relative-velocity-four-bar`) `[Repo]` and from the fixtures `[Derived]`. It authorises nothing: master Q3 and Q4 and the gates in `docs/STATUS.md` still decide what may be built and when. No code was written or run against it.

### 10.1 Rules for every G topic

1. **Folder and files.** `topics/<folder>/` with `model.ts`, `view.ts`, `topic.ts`, `Rig.tsx`, `Lab.tsx`, `content.ts`, `lesson.ts`, `tests/model.test.ts`, `tests/reference.json` and `reference/make_reference_json.py`. The folders are `G01-gear-terminology-ratio`, `G02-involute-law-of-gearing`, `G03-contact-path-sliding`, `G04-interference-minimum-teeth`, `G05-simple-compound-reverted-trains`, `G06-epicyclic-trains` and `G07-spatial-gear-types`.
2. **`model.ts` is science only.** Plain exported functions and constants; no React, no DOM, no drawing. SI in, SI out, counter-clockwise positive, convention `G-xy-ccw-v1`. `view.ts` turns the model's SI numbers into millimetres and degrees for the rig; `Rig.tsx` draws and computes no gear quantity.
3. **Result shape.** Every solver returns `Outcome<T>` from `src/shared/scientific-run.ts`: `{status, data, diagnostics}`. `status` is one of master S2's values. Each entry of `diagnostics` is `{code, message, fields}`: `code` is one of the codes listed for the topic below, `message` is plain English, `fields` names the input keys at fault.
4. **Records are the fixtures' records.** A function's input record has the keys of the `inputs` objects of its fixtures; a key that some of its fixtures omit is optional, as the tables below say. Its `data` has every key of the fixture's `expected.outputs`, with the same names, plus `classification` when the fixture's `expected.classification` is not null. The model may return more keys than a fixture lists; it must return every key a fixture lists. Units are in the key: `_m`, `_rad`, `_rad_s`, `_m_s`, `_N_m`; a key without a suffix is a pure number, a whole number, a word or a true/false value. For a query fixture, `inputs.query.turnFromPitchPoint_rad` is the function's second argument.
5. **Withheld quantities.** A quantity that is not defined is not a zero. It is the failure form of `Numeric` in `src/shared/scientific-run.ts`: `{valueSI: null, unitSI, status, reason}`, exactly as the G03 interference fixtures hold it.
6. **Fixtures (working decision OG-8).** `reference/make_reference_json.py` reads `chapters/CH03-gears/reference/fixtures.json`, keeps the fixtures whose `topic` is its own, and writes `tests/reference.json` with `source`, `tolerance` (`relative` 10⁻⁹, `floor` 10⁻¹²) and `cases`. No expected number is typed by hand. `tests/model.test.ts` loops over every case: `status` equal; `classification` equal; diagnostic codes equal as a set; every number within the tolerance times its natural scale (the module for lengths, the driver speed for speeds, 1 for ratios and angles); whole numbers, words, true/false values and withheld quantities equal.
7. **Imports.** A model imports another topic's science only from that topic's `model.ts`, by relative path, and only the exports named below. It never restates an owner's formula (master P2). Nothing under `src/shared` imports a topic (master A3).
8. **Words.** ω2/ω1 is written in full on screen and in code (`omega2OverOmega1`). "Pinion" is the gear with fewer teeth. No internal identifier (a fixture name, an equation number, a status word) appears in learner text.

### 10.2 Shared pieces

All three are display only. None computes a speed, a ratio, a contact point or a status. They live in a new folder `src/shared/gears/` beside `src/shared/kinematics/`, and follow `FourBarRig.tsx`: positions come from the caller in millimetres with y up, and nothing is solved in the file.

| File | Export | Arguments or props | Returns or draws |
|---|---|---|---|
| `src/shared/gears/toothOutline.ts` | `flankPoints(baseRadiusMm, fromRadiusMm, toRadiusMm, count)` | four numbers; `fromRadiusMm` is not below `baseRadiusMm` | `count` points `[x, y]` in mm on the involute of that base circle, starting at angle 0 on the base circle and unwinding counter-clockwise. This is the one function a G02 test compares with G02's `involutePoint` |
| | `gearOutline(spec)` | `spec: {teeth, baseRadiusMm, pitchRadiusMm, tipRadiusMm, rootRadiusMm, ring?: boolean, pointsPerFlank?: number}`. Tooth thickness on the pitch circle is half the circular pitch (no backlash) | One closed list of points `[x, y]` in mm, gear centre at the origin, the centre line of tooth 0 on the +x axis. Below the base circle the flank is a straight radial line to the root circle; that part is a sketch, not an involute. For `ring: true` the teeth point inward |
| | `drivenDrawAngleRad(driverAngleRad, z1, z2, mesh)` | the driver's drawing angle, both tooth counts, `'external'` or `'internal'` | The angle at which to draw gear 2's outline so that its teeth sit in gear 1's spaces on the standard centre distance. A drawing aid only: the speed of gear 2 always comes from the model |
| `src/shared/gears/GearOutline.tsx` | `GearOutline` | `{outlineMm, centreMm, angleRad, u, paintedTooth?: boolean, highlight?: boolean, circles?: {pitchMm?, baseMm?, tipMm?, rootMm?}, label?: string}`; `u` is stage units per screen pixel, as in `FourBarRig` | One gear: its outline turned by `angleRad` about `centreMm`, a centre mark, tooth 0 painted when asked, and any of the four circles |
| `src/shared/gears/MeshBench.tsx` | `MeshBench` | `{gear1, gear2, u, show, lineOfAction?, contactPointsMm?, children?}` with `gear1` and `gear2` each `{outlineMm, centreMm, angleRad, pitchMm, baseMm, tipMm, rootMm}`; `show: {pitchCircles, baseCircles, tipCircles, rootCircles, pitchPoint, lineOfAction}` (all true/false); `lineOfAction: {n1Mm, n2Mm, firstContactMm?, lastContactMm?}`; `contactPointsMm` a list of points; `children` for a topic's own overlays | The 2D rig shared by G01, G02, G03 and G04: two gears on the line of centres, the pitch point, the chosen circles, the line of action from N1 to N2 drawn thin with the stretch from first to last contact drawn heavy, and a dot at each contact point. Every position is passed in |

**What must exist before the topics start.** For the `Rig.tsx` and `Lab.tsx` of G01 to G04: all three files. For G05 and G06: `toothOutline.ts` and `GearOutline.tsx`. For G07: none (it draws its own flat views). For every topic's `model.ts` and `tests/`: none of them. One more thing must land first for six of the seven models: **G01's `model.ts`**, because G02 to G07 all import it (10.4).

**Checks on the shared pieces** (for whoever builds them): the points of `flankPoints` equal G02's `involutePoint` to 10⁻⁹ mm (a test in G02's folder, since `src/shared` may not import a topic); the outline's tip and root radii are the ones passed in; for the chapter pair and for 24 teeth inside a ring of 84, the two outlines drawn with `drivenDrawAngleRad` do not overlap at 24 driver angles over one tooth pitch.

### 10.3 Contract by topic

In the tables, "codes" are diagnostic codes. Input codes shared by G02, G03 and G04 for an external spur pair are `module-not-positive`, `z1-not-finite`, `z1-not-integer`, `z1-out-of-range` (and the same with `z2`), `pressure-angle-out-of-range`, `addendum-not-positive`, `addendum-out-of-range`; they all give `invalid-input`.

Eight codes are named below and have **no fixture yet**, so a topic session must write its own test for each and say so: `z1-not-finite` (and `z2`), `mesh-unknown`, `addendum-out-of-range`, `gear-ratio-not-finite`, `idler-without-previous-stage`, `speed-not-finite`, `lock-needs-two-members` and `torque-needs-one-held-member`. The same holds for `pairForRatio` when the wheel comes out whole. Every other code, classification and key in this section is exercised by at least one fixture.

**G01** `topics/G01-gear-terminology-ratio/model.ts`. Imports no topic. Statuses: `valid`, `invalid-input`, `infeasible`. No classification.

Exported constants, which the other six import from here: `CONVENTION_ID = 'G-xy-ccw-v1'`, `Z_MIN = 3`, `Z_MAX = 500`, `PRESSURE_ANGLE_MIN_RAD` (10°), `PRESSURE_ANGLE_MAX_RAD` (30°), `ADDENDUM_MAX = 1.5`, `ADDENDUM_DEFAULT = 1`, `DEDENDUM_DEFAULT = 1.25`.

| Export | Input record | `data` | Codes | Fixtures |
|---|---|---|---|---|
| `solvePair(input)` | `module_m`, `z1`, `z2`, `mesh` (`'external'` or `'internal'`; gear 2 is the ring), `pressureAngle_rad`, `omega1_rad_s`, optional `addendumCoefficient` and `dedendumCoefficient` | `pitchRadius1_m`, `pitchRadius2_m`, `baseRadius1_m`, `baseRadius2_m`, `tipRadius1_m`, `tipRadius2_m`, `rootRadius1_m`, `rootRadius2_m`, `centreDistance_m`, `circularPitch_m`, `basePitch_m`, `omega2OverOmega1`, `gearRatio`, `omega2_rad_s`, `pitchLineSpeed_m_s`; for an internal pair also `ringTipClearOfBaseCircle` and `smallestRingTeethWithTipsOutsideBaseCircle` | `module-not-positive`, `z1-not-finite`, `z1-not-integer`, `z1-out-of-range` (and `z2`), `mesh-unknown`, `ring-not-larger-than-pinion`, `ring-tip-inside-base-circle` (with `valid`) | G01-F0 to F4, F7, L1, I1 to I7 |
| `canMesh(input)` | `moduleA_m`, `moduleB_m`, `pressureAngleA_rad`, `pressureAngleB_rad` | `basePitchA_m`, `basePitchB_m` | `module-mismatch`, `pressure-angle-mismatch` | G01-I8, I9 |
| `selectPair(input)` | `module_m`, `centreDistance_m`, `targetOmega2OverOmega1Magnitude`, `mesh` | `z1`, `z2` | `no-integer-tooth-pair` | G01-F5, F6 |
| Helpers for other models: `pitchRadius(module_m, z)`, `baseRadius(module_m, z, pressureAngle_rad)`, `tipRadius(module_m, z, addendumCoefficient, ring)`, `rootRadius(module_m, z, dedendumCoefficient, ring)`, `basePitch(module_m, pressureAngle_rad)`, `centreDistance(module_m, z1, z2, mesh)`, `omega2OverOmega1(z1, z2, mesh)`, `pitchLineSpeed(omega_rad_s, radius_m)` | numbers | a number each | none | through `solvePair`'s fixtures |

**G02** `topics/G02-involute-law-of-gearing/model.ts`. Imports from G01: the constants, `pitchRadius`, `baseRadius`, `tipRadius`, `basePitch`, `centreDistance`, `omega2OverOmega1`. Statuses: `valid`, `invalid-input`, `infeasible`, `unsupported`. Frame: gear 1 at the origin, gear 2 at (`centreDistance_m`, 0). `solveMesh` describes the driver turning counter-clockwise; G03 mirrors it for a clockwise driver.

| Export | Input record | `data` | Classification and codes | Fixtures |
|---|---|---|---|---|
| `involutePoint(input)` | `baseRadius_m`, `rollAngle_rad` | `x_m`, `y_m`, `radius_m`, `pressureAngleAtPoint_rad`, `polarAngle_rad`, `stringLength_m`, `arcLengthFromBase_m` | `cusp-on-base-circle` at roll angle 0; `base-radius-not-positive` | G02-F0 to F3 |
| `involuteAtRadius(input)` | `baseRadius_m`, `radius_m` | `rollAngle_rad`, `x_m`, `y_m`, `pressureAngleAtPoint_rad`, `stringLength_m` | `below-base-circle` (`infeasible`), `base-radius-not-positive` | G02-F6, I1, I2 |
| `involuteFunction(angle_rad)` | a number | a number, tan α − α | none | the three values in 3.2 |
| `solveMesh(input)` | `module_m`, `z1`, `z2`, `cutterPressureAngle_rad`, `addendumCoefficient1`, `addendumCoefficient2`, `centreDistance_m` | `centres` (`'standard'` or `'spread'`), `operatingPressureAngle_rad`, `pitchPointX_m`, `omega2OverOmega1`, `operatingPitchRadius1_m`, `operatingPitchRadius2_m`, `lineOfActionDirection` (`[x, y]`), `interferencePoint1Distance_m` (P N1), `interferencePoint2Distance_m` (P N2), `drivenTipCrossing_m` (negative: before P), `driverTipCrossing_m`, `basePitch_m`, `contactStart_m`, `contactEnd_m`, `contactStartLimitedBy` (`'driven-tip-circle'` or `'driver-base-circle'`), `contactEndLimitedBy` (`'driver-tip-circle'` or `'driven-base-circle'`), `engagedLength_m`, `validTurnInterval_rad` (`[start, end]`) | `engaged`, `engagement-at-limit`, `teeth-no-longer-engage`; the input codes; `centres-inside-base-circles` (with `sumOfBaseRadii_m`), `centres-closer-than-standard` (`unsupported`, with `standardCentreDistance_m`), `no-involute-contact` | G02-F4, F5, L1 to L3, I3, I4 |
| `standardMesh(input)` | as `solveMesh` without `centreDistance_m`; it uses G01's centre distance | as `solveMesh` | as `solveMesh` | the export G03 and G04 import (GE-13); covered by G02-F4 |
| `queryMesh(input, turnFromPitchPoint_rad)` | as `solveMesh`, and the turn | `positionAlongLine_m`, `contactPoint_m`, `commonNormalDirection`, `driverAngle_rad`, `drivenAngle_rad`, `rollAngle1_rad`, `rollAngle2_rad` | `pair-not-in-contact` (`infeasible`) | G02-Q1 to Q3 |

**G03** `topics/G03-contact-path-sliding/model.ts`. Imports from G02: `standardMesh`, `queryMesh`. From G01: the constants and `omega2OverOmega1`. Statuses: `valid`, `event-limited`, `invalid-input`, `infeasible` (query only).

| Export | Input record | `data` | Classification and codes | Fixtures |
|---|---|---|---|---|
| `solveContact(input)` | `module_m`, `z1`, `z2`, `pressureAngle_rad`, `addendumCoefficient1`, `addendumCoefficient2`, `omega1_rad_s` | `approachLimit_m`, `recessLimit_m`, `basePitch_m`, `omega2_rad_s`, `drivingSense` (+1 counter-clockwise or at rest, −1 clockwise), `lineOfActionDirection`, `pathOfApproach_m`, `pathOfRecess_m`, `pathOfContact_m`, `arcOfContact_m`, `angleOfApproach1_rad`, `angleOfRecess1_rad`, `angleOfAction1_rad`, the same three for gear 2, `contactRatio`, `pairsInContactMinimum`, `pairsInContactMaximum`, `shareOfCycleAtMaximum`, `slidingSpeedAtFirstContact_m_s`, `slidingSpeedAtLastContact_m_s`, `slidingSpeedAtPitchPoint_m_s`, `validTurnInterval_rad`. When `event-limited`: the limits, the unaffected path, `approachOverrun_m` and/or `recessOverrun_m`, `events` (each `{type: 'interference-point-reached', end, positionAlongLine_m, turnFromPitchPoint_rad}`), `validTurnInterval_rad`, and the withheld quantities in the form of rule 5 | `continuous`, `limit`, `discontinuous`, `interference`; the input codes; `contact-ratio-at-limit`, `contact-ratio-below-one`, `interference-on-approach`, `interference-on-recess` | G03-F1 to F7, L1 to L5, I1 to I3 |
| `queryContact(input, turnFromPitchPoint_rad)` | as `solveContact`, and the turn, measured in the driver's own direction of rotation | `positionAlongLine_m`, `contactPoint_m`, `slidingSpeed_m_s`, `pairsInContact`, `driverAngle_rad`, `drivenAngle_rad` | `pair-not-in-contact` (`infeasible`) | G03-Q1 to Q5 |
| `contactRatioFromPath(input)` | `pathOfContact_m`, `basePitch_m` | `contactRatio`, `slidingSpeedAtPitchPoint_m_s` (always 0) | `continuous`, `limit` or `discontinuous` | G03-F0 |

**G04** `topics/G04-interference-minimum-teeth/model.ts`. Imports from G02: `standardMesh` (the interference points). From G03: `solveContact` (the contact ratio shown beside the verdict). From G01: the constants, `pitchRadius`, `baseRadius`, `centreDistance`. Statuses: `valid`, `invalid-input`, `infeasible`.

| Export | Input record | `data` | Classification and codes | Fixtures |
|---|---|---|---|---|
| `checkPair(input)` | `module_m`, `z1`, `z2`, `pressureAngle_rad`, `addendumCoefficient1`, `addendumCoefficient2` | `pinionIsGear` (1 or 2), `wheelTipExcess_m`, `pinionTipExcess_m` (both negative when clear), `largestWheelTipRadius_m`, `largestPinionTipRadius_m`, `largestWheelAddendum_m`, `largestPinionAddendum_m`, `largestContactRatio` | `clear`, `limit`, `interference`; the input codes; `wheel-tip-interference`, `pinion-tip-interference`, `interference-at-limit` | G04-L1 to L8, I2 |
| `minimumPinionTeeth(input)` | `pressureAngle_rad`, `addendumCoefficient`, `gearRatio` (a number of 1 or more, or `'rack'`) | `thresholdTeeth`, `minimumPinionTeeth`, and for a number `smallestWholePair` (`[pinion, wheel]`) | `pressure-angle-out-of-range`, `addendum-not-positive`, `gear-ratio-not-finite`, `gear-ratio-below-one` | the 32 `G04-T-*`, the 4 `G04-R-*`, G04-I3 |
| `pairForRatio(input)` | `pinionTeeth`, `gearRatio`, `pressureAngle_rad`, `addendumCoefficient` | when the wheel is whole: `wheelTeeth`; when it is not: `wheelTeethRequired`, `nextWholePair` | `wheel-teeth-not-whole` (`infeasible`) | G04-I1 |

**G05** `topics/G05-simple-compound-reverted-trains/model.ts`. Imports from G01: the constants, `omega2OverOmega1`, `centreDistance`. Statuses: `valid`, `invalid-input`, `infeasible`, `unsupported`.

| Export | Input record | `data` | Classification and codes | Fixtures |
|---|---|---|---|---|
| `solveTrain(input)` | `stages` (a list; each `{zDriver, zDriven, mesh, module_m, driverIsPreviousDriven}`), `omegaIn_rad_s`, `reverted` (true or false) | `trainValue`, `shaftSpeeds_rad_s` (one more entry than there are stages), `omegaOut_rad_s`, `centreDistances_m`, `trainKind` (`'single-pair'`, `'simple'` or `'compound'`), `stagesShareCentreDistance` (true or false for two stages without an idler, otherwise null) | `in-line`, `reverted-coaxial`; `no-stage`, `teeth-not-integer`, `teeth-out-of-range`, `mesh-unknown`, `module-not-positive`, `idler-without-previous-stage`, `idler-teeth-mismatch`, `speed-not-finite` (all `invalid-input`); `ring-not-larger-than-pinion`, `module-mismatch`, `centre-distance-mismatch` (all `infeasible`); `reverted-needs-two-stages-without-idler` (`unsupported`) | G05-F0 to F9, L1, L3, I1 to I5 |
| `loopCanTurn(input)` | `gears` (tooth counts), `meshes` (pairs of positions in `gears`; all external) | `loopProduct` | `locked-loop` (`infeasible`) | G05-L2 |
| `designTrain(input)` | `targetTrainValue`, `minimumTeeth`, `maximumTeeth`, `reverted`, `stages` (2), `meshes` | `numberOfSolutions`, `smallestToothSumSolution`, `solutions` (each `[z1, z2, z3, z4]`, ordered by the tooth sum of the first stage and then by the four numbers) | `no-integer-solution` (`infeasible`) | G05-D1 to D3 |

`designTrain` compares z1 z3 / (z2 z4) with the target to 10⁻¹²; two different fractions of tooth counts up to 100 differ by at least 10⁻⁸, so the test is exact in effect.

**G06** `topics/G06-epicyclic-trains/model.ts`. Imports from G05: `solveTrain` (row 1 of the table is its arm-held train). From G01: the constants, `pitchRadius`, `centreDistance`, `pitchLineSpeed`. Statuses: `valid`, `invalid-input`, `infeasible`, `underdetermined`. A condition is `{kind: 'speed', member, omega_rad_s}` or `{kind: 'lock', member, with}`; members are `'sun'`, `'ring'`, `'arm'`, `'planet'`, or for the second layout `'A'`, `'D'`, `'arm'`, `'planets'`.

| Export | Input record | `data` | Classification and codes | Fixtures |
|---|---|---|---|---|
| `solveEpicyclic(input)`, layout `'sun-planet-ring'` | `layout`, `zSun`, `zPlanet`, `zRing`, `module_m`, `constraints`, optional `planetCount` | `omegaSun_rad_s`, `omegaRing_rad_s`, `omegaArm_rad_s`, `omegaPlanet_rad_s`, `tableX_rad_s`, `tableY_rad_s`; with `planetCount`, `assembly` (`{equallySpaced, neighboursClear}`) | `at-rest`, `locked`, `arm-at-rest`, `planetary`, `differential`, tested in that order; `teeth-not-integer`, `teeth-out-of-range`, `lock-needs-two-members` (`invalid-input`); `ring-teeth-mismatch`, `conditions-conflict` (`infeasible`); `needs-two-conditions` (`underdetermined`); with `valid`: `redundant-condition`, `locked-train`, `planets-not-equally-spaced`, `planets-overlap` | G06-F0 to F7, F9 to F11, L1 to L7, P2, P3 |
| `solveEpicyclic(input)`, layout `'two-sun-compound-planet'` | `layout`, `zA`, `zB`, `zC`, `zD`, `module_m`, `constraints` | `omegaA_rad_s`, `omegaD_rad_s`, `omegaArm_rad_s`, `omegaPlanets_rad_s`, `tableX_rad_s`, `tableY_rad_s`, `armHeldTrainValue` | as above, and `unit-train-value` | G06-F8, L8, L9 |
| `planetAssembly(input)` | `layout`, `zSun`, `zPlanet`, `zRing`, `planetCounts` (a list) | `assemblyByPlanetCount` (for each count `{equallySpaced, neighboursClear}`), `mostPlanetsThatClear` | none | G06-P1 |
| `solveTorques(input)` (draft) | as `solveEpicyclic` for `'sun-planet-ring'`, and `torque` (`{member, torque_N_m}`) | `torqueSun_N_m`, `torqueRing_N_m`, `torqueArm_N_m`, `heldMember`, `holdingTorque_N_m`, `omegaSun_rad_s`, `omegaRing_rad_s`, `omegaArm_rad_s` | as `solveEpicyclic`. Defined when exactly one of sun, ring and arm is at rest and the torque is on one of the other two; anything else is `unsupported` with `torque-needs-one-held-member` (a rule with no fixture yet) | G06-X1 to X3 |

**G07** `topics/G07-spatial-gear-types/model.ts`. Imports from G01: the constants, `centreDistance`, `omega2OverOmega1`. Statuses: `valid`, `invalid-input`, `infeasible`, `unsupported`. Speeds are optional inputs; without one the speed outputs are left out. Only sizes are returned for bevel and worm pairs.

| Export | Input record | `data` | Classification and codes | Fixtures |
|---|---|---|---|---|
| `classifyAxes(input)` | `axis1`, `axis2`, each `{point_m: [x, y, z], direction: [x, y, z]}` | `shaftDistance_m` | `parallel`, `intersecting`, `skew` | G07-A1 to A5 |
| `solveHelical(input)` | `normalModule_m`, `z1`, `z2`, exactly one of `centreDistance_m` and `helixAngle_rad`, optional `omega1_rad_s` | given the centre distance: `helixAngle_rad`, `transverseModule_m`, `pitchDiameter1_m`, `pitchDiameter2_m`, `axialPitch_m`, `omega2OverOmega1`, `omega2_rad_s`, `smallestCentreDistance_m`, `centreDistanceAt45Degrees_m`; given the helix angle: `centreDistance_m`, `transverseModule_m` | `parallel`, `spur-limit`; `teeth-not-integer`, `teeth-out-of-range`; `centre-distance-too-small` (`infeasible`, with `smallestCentreDistance_m`) | G07-F1, L1, I1 |
| `solveBevel(input)` | `shaftAngle_rad`, `z1`, `z2`, optional `omega1_rad_s` | `omega2OverOmega1Magnitude`, `largestShaftAngle_rad`, `pitchConeAngle1_rad`, `pitchConeAngle2_rad`, `omega2Magnitude_rad_s` | `intersecting`; `teeth-not-integer`, `teeth-out-of-range`, `shaft-angle-out-of-range`; `crown-or-internal-bevel-not-modelled` (`unsupported`) | G07-F2 to F4, F6, F7, L2, I2 |
| `solveWorm(input)` | `wormStarts`, `wheelTeeth`, optional `omegaWorm_rad_s`, optional `axialModule_m` with `wormPitchDiameter_m`, optional `driver` (`'worm'` unless given) | `omegaWheelOverOmegaWormMagnitude`, `omegaWheelMagnitude_rad_s`; with the geometry also `axialPitch_m`, `lead_m`, `wheelPitchDiameter_m`, `leadAngle_rad`, `centreDistance_m`, `diameterQuotient` | `skew`; `starts-not-integer`, `starts-out-of-range`; `wheel-driving-worm-not-modelled` (`unsupported`) | G07-F0, F5, I3 to I5 |

### 10.4 Seven sessions at once

| Topic | Its model imports | It can write and test alone | It can test only once this has landed in its branch |
|---|---|---|---|
| G01 | nothing | everything | nothing |
| G02 | G01 | `involutePoint`, `involuteAtRadius`, `involuteFunction` | `solveMesh`, `queryMesh` need G01's helpers |
| G03 | G02, G01 | `contactRatioFromPath` | everything else needs G02's `standardMesh` and `queryMesh` |
| G04 | G03, G02, G01 | nothing of substance | everything needs G02's `standardMesh` |
| G05 | G01 | `loopCanTurn`, `designTrain` | `solveTrain` needs G01's `omega2OverOmega1` and `centreDistance` |
| G06 | G05, G01 | `planetAssembly` | `solveEpicyclic` and `solveTorques` need G05's `solveTrain` |
| G07 | G01 | `classifyAxes`, `solveBevel`, `solveWorm` | `solveHelical` needs G01's `centreDistance` |

A session whose owner model has not landed writes against the names in 10.3 and leaves the importing tests failing or pending. It does not copy the owner's formula into its own file to make a test pass: that would give the equation two owners (master P2). If the sessions can be staggered, the order that removes every wait is: the shared pieces and G01's model; then G02, G05 and G07; then G03 and G06; then G04. Each topic's `Rig.tsx` can be built as soon as the shared pieces of 10.2 exist, because a rig only draws what its `view.ts` passes in.

## 11. What changed in draft 0.2 (draft)

An independent review recomputed 82 fixtures of draft 0.1, agreed with 81, and reported twelve errors (A) and thirteen smaller points (B). Each was checked against this plan's own numbers before anything was changed. None could be shown wrong.

| Item | What was wrong | Checked with | Fixed in |
|---|---|---|---|
| A1 | The shaft-layout fixture returned a distance of 0 for parallel shafts 0.12 m apart; only the family was compared | The second method returned no distance for parallel shafts | Script (both methods now give the distance; a fifth case added); 3.7; G07-A1 to A5 |
| A2 | Two fixtures with the same inputs and equal centre distances were classified differently; one lacked the input speed | 60 mm and 60 mm in G05-F0 | `reverted` is now an input of every G05 fixture; 3.5; G05-F0, F8, L1 |
| A3 | "1 or 2 pairs" breaks above a contact ratio of 2, which the controls reach | 2.160 at 40/80, 14.5°; up to 2.672 | 3.3 heading 4; G03-F5, Q3 |
| A4 | Interference at the driver's tip was undefined | 60 driving 12: recess 10.537 mm against 8.208 mm; 12/12 fails at both ends | 3.3, 3.4; G03-L4, L5; G04-L6, L7, L8 |
| A5 | The gear ratio had two definitions | The script computed z2/z1 | GC3; larger over smaller everywhere; G01-F7 |
| A6 | G02 output the ends of the line of action that GE-13 gave to G03 | 4.2 against 4.5 of draft 0.1 | GE-13 moved to G02 in general form; 3.2, 3.3, 4.2, 4.4 |
| A7 | G02 showed contact that real teeth do not make, and a fixed 2 mm spread was unsafe for small modules | Engaged length 1.277 base pitches at +1.5 mm; 1 at 0.687 module | 3.2 (cursor from first to last contact; spread in modules; the "teeth no longer hand over" state); G02-L1 to L3, Q1 to Q3 |
| A8 | The reverted condition was wrong for internal meshes | 20 to 40, then 20 inside 80: both 90 mm | 3.5; GE-23; G05-F9, L3 |
| A9 | The epicyclic solver judged only the first two conditions | Both of the reviewer's cases reproduced | Rank of all conditions; 3.6; G06-L3, L6, L7, L8, L9 |
| A10 | Planets could overlap | 24/21/66 with six planets: overlap 1.25 mm at module 2.5 mm | 3.6; GE-26; G06-P1, P3 |
| A11 | The bevel default became an internal bevel inside the slider's range | Cone angle 90.38° at 115° | atan2 form; control stops at 110°; `unsupported` beyond the limit; G07-F6, F7, L2 |
| A12 | The "17 teeth" wrong idea was over-corrected | Reasoning: a rack-shaped cutter is a rack whatever the mate | 1, 3.4 heading 2; "smallest whole-number pair that avoids interference in mesh" |
| B1 | Handedness not stated | Derived and traced for both senses | 3.2, 3.3, GC7; G03-F6, Q4 |
| B2 | Fixtures missing for what the models must return | n/a | Shaft speeds in every G05 fixture; G02-Q1 to Q3; G03-Q1 to Q5; G03-F6; G06-P2 |
| B3 | G03's interference case lacked the interval, the event and the withheld values | n/a | G03-L3 to L5 |
| B4 | Conflicting epicyclic conditions were `invalid-input` | Each speed is in its domain | `infeasible`; G06-L3 |
| B5 | Feasibility conditions were called domain limits | n/a | Heading 4 of every topic; 4.5 |
| B6 | G06's classification described the wording, not the solution | Arm held and arm at rest by two speeds got different labels | 3.6; 4.5 |
| B7 | Two measures of "past the interference point" were unnamed | 1.554 mm along the line against 0.721 mm radial | 3.3, 3.4 heading 7 |
| B8 | G04 had no ratio control, and its 37.5-tooth case could not be reached | n/a | 3.4 heading 6; G04-I1 is now `infeasible` and reachable |
| B9 | G07 ranges were not derived | 115.5 to 163.34 mm; q from 8 to 20 | 3.7 heading 6 |
| B10 | A small ring's tip can lie inside its base circle | Fewer than 34 teeth at 20° | 3.1; G01-L1 |
| B11 | "Holding a member pins one end of the speed line" | Holding the arm pins the middle | 3.6 heading 6 |
| B12 | Idlers in G05 had no flag and no module rule | n/a | 3.5; G05-I4, I5 |
| B13 | Ownership gaps: a bevel ratio; G06's use of GE-06 and GE-07 | n/a | GE-28; 4.2, 4.4 |
| Script | "Two methods" claimed where the second was the same formula rearranged; signs but not sizes compared in G04; only the contact ratio compared in one G03 case | n/a | Restated checks named and counted apart (4.8); sizes compared in G04-L2 to L8; path, arc, angles, pair counts and sliding compared in G03-L2 |
| Added | One sentence that spreading the centres creates backlash; angles of approach and recess for each gear | n/a | 3.2; 3.3 |

One point of naming differs from the review's wording and is deliberate. The review asked for `pinion-tip-interference` for 60 driving 12. In G04 "pinion" is the smaller gear, whichever drives, so that pair has `wheel-tip-interference` there (it is the 60-tooth gear's tip that reaches too far) and `interference-on-recess` in G03, where the gears are named by which one drives. `pinion-tip-interference` exists and has a fixture (13 and 14 teeth with unequal addenda) and appears together with the wheel's for 12 and 12.

## Appendix A. Files read

`AGENTS.md`; master `SSOT.md` (P1 to P4, A1 to A3, L1 to L4, the headings of U1 to U10 with U1 and U7 in part, S1 to S5, E1, E2, Q1 to Q4, section 9); `TOPICS.md`; `topics/TOPIC_TEMPLATE.md`; `docs/PARALLEL_AUTHORING.md`; `docs/STATUS.md` (top entry); `docs/REPOSITORY_MAP.md`; `docs/PLANT_GRAND_PLAN.md` (sections 1 to 3); the seven G starters in full; `chapters/CH02-kinematics/MASTER_PLAN.md` (sections 0 to 4.1, 4.4 to 6.1, 7 to 12, appendices), `SSOT.md` (section 0), `REVIEW.md` (head), `reference/ch02_reference.py` (head) and `reference/shaper_fixtures.py`; `chapters/CH01-mechanisms-machines/MASTER_PLAN.md` (headings); `src/shared/catalogue.ts` (head). Not read: the rest of the master's section 4, `docs/LOCAL_DEVELOPMENT.md`, the Chapter 1 SSOT, the starters' `draft/PROMPT.md` files, any test other than the one named below.

For draft 0.2, for the build contract: `src/shared/scientific-run.ts`; `src/shared/kinematics/FourBarRig.tsx` (head); `topics/K01-relative-velocity-four-bar/model.ts` (head), `topic.ts`, `tests/model.test.ts`, `tests/reference.json` (head) and `reference/make_reference_json.py` (head); the folder listings of `topics/` and `src/shared/`. Also the independent reviewer's recomputation script and its output, which are outside the repository.

## Appendix B. Reproducing the numbers

```
cd chapters/CH03-gears/reference
py ch03_reference.py --check
```

Python 3.11 standard library only (`python3` on other systems). `--check` recomputes every fixture, compares it with `fixtures.json` to 10⁻¹¹ relative, reproduces `ch03_reference_output.txt` line for line, and exits 0 or 1. `--write` regenerates both files; with no argument the report is printed and nothing is written. `[Run]` 22 December 2026, Windows 11, Python 3.11.9: `--check` exited 0 on two consecutive runs after the last change to the script.

## Appendix C. Proposed fixtures by topic

| Topic | Fixtures | Of which limiting, invalid or at rest | Identifiers |
|---|---|---|---|
| G01 | 18 | 12 | F0 to F7, L1, I1 to I9 |
| G02 | 17 | 8 | F0 to F6, L1 to L3, Q1 to Q3, I1 to I4 |
| G03 | 21 | 9 | F0 to F7, L1 to L5, Q1 to Q5, I1 to I3 |
| G04 | 47 | 9 | 32 pair cases `G04-T-*`, 4 rack cases `G04-R-*`, L1 to L8, I1 to I3 |
| G05 | 21 | 10 | F0 to F9, L1 to L3, D1 to D3, I1 to I5 |
| G06 | 27 | 13 | F0 to F11, L1 to L9, P1 to P3, X1 to X3 (draft torques) |
| G07 | 20 | 8 | A1 to A5, F0 to F7, L1, L2, I1 to I5 |
| Total | 171 | 69 | Expected statuses: 123 `valid`, 19 `invalid-input`, 19 `infeasible`, 3 `underdetermined`, 3 `event-limited`, 4 `unsupported` |

The fixture file is a proposal. It becomes a test input only when a topic SSOT adopts it under master Q4 (T1), and it was not derived from any production model, because none exists.
