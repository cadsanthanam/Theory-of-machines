# Chapter 3 master plan: Gears (G01 to G07)

**DRAFT 0.1** | 22 December 2026 | Proposal for owner and faculty review | Non-normative | T0/T1 academic authoring under [`docs/PARALLEL_AUTHORING.md`](../../docs/PARALLEL_AUTHORING.md) | Source review **BLOCKED** (the lecture notes are private and not in this repository)

This document plans the Gears family topic by topic: the one idea of each topic, the wrong idea it removes, objectives, activities, one Experiment worth building, the numbers that appear and how each was checked, and the order of a build. It changes no SSOT, gate, approval, code or existing file. Nothing in it authorises implementation: the master [`SSOT.md`](../../SSOT.md) and the gates in `docs/STATUS.md` prevail. Every topic stays `status: "draft"` and no topic becomes eligible for production by anything written here. Baseline read: local branch `integration/wave1-2026-12-22` at `2f8ea5d` (22 December 2026).

Every heading below is a draft. Where a section is a proposal the owner or faculty must decide, it says so.

## 0. How to read this plan (draft)

**0.1 What "Chapter 3" means here.** The repository defines one optional chapter document per topic family (master P2) and lists the families in the order Mechanisms, Kinematics, Gears, Cams, Friction and drives, Dynamics and vibrations (master U1; `src/shared/catalogue.ts`). Chapter 1 is Mechanisms (`chapters/CH01-mechanisms-machines`) and Chapter 2 is Kinematics (`chapters/CH02-kinematics`, owner decision KD-1 there). The Gears family, G01 to G07, is third in that order, so this plan takes it to be Chapter 3 and uses the folder `chapters/CH03-gears` `[Repo]`. **No file in the repository uses the words "Chapter 3", and the syllabus is not approved** (`TOPICS.md`: "Formal syllabus approval pending"). The chapter number and the folder name are therefore a proposal (owner question OG-1).

**0.2 Evidence tags.** Every fact carries one, as in the Chapter 2 plan.

| Tag | Meaning |
|---|---|
| `[Repo]` | Read in a file of this repository at the baseline commit. |
| `[Derived]` | Computed for this plan by [`reference/ch03_reference.py`](reference/ch03_reference.py), which shares no code with the application. Each quantity is found by two independent methods wherever the physics allows it (section 4.8). Output: [`reference/ch03_reference_output.txt`](reference/ch03_reference_output.txt); proposed fixtures: [`reference/fixtures.json`](reference/fixtures.json). |
| `[Run]` | Produced by a command run for this plan (appendix B). |
| `[Memory]` | Recalled from standard gear theory and from usual Theory of Machines teaching, without a book open. A **proposal that needs faculty review**. No edition or page is cited anywhere in this plan. |
| `[New]` | Proposed here. In no source. Blocked from learners until approved. |

**0.3 What was not available.** The private lecture notes (the "N" source of `TOPICS.md`) are not in the repository. No statement below claims to follow them. Which problems, figures, symbols and tooth system the notes use for G01 to G07 is a faculty item (section 7.1). No textbook was open. All theory is written in the author's own words from standard gear theory, and **every number is newly authored and computed by the reference script**; none is copied from a book or from notes.

**0.4 What this plan does not do.** It writes no lesson text for release, builds nothing, approves nothing, claims no syllabus coverage and no faculty approval. It does not edit the seven starter specifications: the changes each would need are listed in section 6. Sentences in quotation marks are draft `[New]` wording so that nothing is left to be invented later; faculty may change every sentence.

**0.5 Direction this plan works under.** Owner direction of 22 December 2026, relayed by the coordinating session: preview-only draft work on a development candidate; no approval, gate, eligibility or release status is lifted. The task given was documents and a standalone reference only: no runtime code, no `topic.ts`, no model, no component, no test, no change to an existing file.

## 1. The chapter in one page (draft)

**The chapter's question.** Chapters 1 and 2 asked how a linkage moves and how fast. Chapter 3 asks: **how do two shafts stay locked to an exact speed ratio, and how is that ratio chosen?**

| No. | ID | Title `[Repo]` | The learner's question `[New]` | The one idea `[New]` | The wrong idea it removes `[Memory]` |
|---|---|---|---|---|---|
| 3.1 | G01 | Gear terminology and ratio | One gear has 18 teeth and its partner 45. Which turns faster, which way, and how far apart are the shafts? | Two gears act like two cylinders rolling together without slip; the teeth only stop the slip. Speeds are in the inverse ratio of tooth counts | "The bigger gear turns faster" and "both turn the same way" |
| 3.2 | G02 | Involute and law of gearing | Why does a gear pair keep exactly the same ratio at every instant, even between teeth? | The line of push between two teeth must always pass through one fixed point, the pitch point. An involute does this because it is the path of the end of a taut string unwrapped from a circle | "Any smoothly curved tooth gives a steady ratio" |
| 3.3 | G03 | Contact path and sliding | How long does one pair of teeth stay in contact, and do the teeth roll or slide? | A pair touches only along a short stretch of the line of action. That stretch must be longer than the tooth spacing along the line, so the next pair arrives before this one leaves. Teeth roll only at the pitch point and slide everywhere else | "Gear teeth roll on each other without sliding" and "one pair always carries the drive" |
| 3.4 | G04 | Interference and minimum teeth | How few teeth can a pinion have before the teeth dig into each other? | The involute exists only outside the base circle. A tooth tip that reaches past the end of the line of action meets a part of the other flank that is not involute. The limit depends on the ratio, the pressure angle and the tooth height | "17 teeth is the minimum for every gear" |
| 3.5 | G05 | Simple, compound, reverted trains | Three shafts, four gears: how fast and which way does the last shaft turn? | A train's ratio is the product of its mesh ratios; gears on one shaft turn together; an idler changes the direction and never the size of the ratio | "A bigger idler slows the output" |
| 3.6 | G06 | Epicyclic trains | The ring is held and the sun is driven. How fast does the arm turn? | Every speed is the arm's speed plus what the ordinary train gives as seen from the arm. Hold the arm in your mind, work out the ordinary train, then add the arm's turn to everything | "The ratio is just the tooth ratio, whichever member is held" |
| 3.7 | G07 | Spatial gear types | Two shafts must be connected. Which kind of gear, and what ratio? | The way the two shafts lie decides the family: parallel, meeting, or crossing without meeting. The ratio is still a ratio of tooth counts; for a worm count its starts | "A worm drive's ratio depends on the worm's diameter" |

Display numbers 3.1 to 3.7 are labels `[New]`; stable IDs stay G01 to G07.

**One pair of gears runs through four topics.** The "chapter pair" `[New]` is an external spur pair with module 4 mm, 18 and 45 teeth, pressure angle 20°, full-depth teeth (addendum 1 module) and a driver speed of 750 rev/min. G01 reads its sizes and ratio, G02 watches one of its flanks being generated and meshing, G03 follows its contact point and G04 shrinks its pinion until it interferes. A learner meets one pair and four questions about it.

**Headline numbers the learner will discover** (all `[Derived]`; section 3 gives the cases):

- Chapter pair: pitch diameters 72 and 180 mm, centre distance 126 mm, the 45-tooth wheel turns at 300 rev/min the opposite way, and the teeth pass at 2.83 m/s.
- The same pinion inside a ring gear turns the ring the same way: 24 teeth inside 84 at 700 rev/min gives 200 rev/min the same way, with the shafts only 90 mm apart.
- Spread the chapter pair's shafts by 1.5 mm and the ratio does not change at all. The pressure angle rises from 20° to 21.78°.
- Each pair of teeth of the chapter pair is in contact along 19.28 mm of the line of action, and the teeth are 11.81 mm apart along that line, so the contact ratio is 1.63: two pairs share the work for 63 % of the time and one pair works alone for the rest.
- At 750 rev/min the teeth slide on each other at 1.13 m/s where contact begins, not at all at the pitch point, and at 0.99 m/s where it ends.
- Cut both addenda of the chapter pair to 2.29 mm and the contact ratio is exactly 1. Cut them to 2.00 mm and for 11.7 % of each tooth spacing no pair is touching.
- For a 5:2 ratio at 20° with full-depth teeth the pinion needs more than 14.64 teeth. Fifteen would do, but 15 teeth cannot make an exact 5:2 with a whole wheel, so the smallest real pair is 16 and 40. Against a rack the same pinion needs 18. At 25° it needs 10; at 14.5° it needs 27.
- A compound train 18 to 54, then 20 to 70 turns 1260 rev/min into 120 rev/min the same way. Adding an idler anywhere reverses it and leaves 120 unchanged.
- An epicyclic train with sun 24, planet 18 and ring 60: ring held, sun at 350 rev/min, the arm turns at 100 rev/min. Hold the arm instead and the ring turns at 140 rev/min backwards.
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
| GF-03 | The G03 starter gives one formula for the whole path of contact and says nothing of where it stops being true | Starter G03 section 2 | Section 3.3 splits approach and recess, says which gear's tip sets which, and gives the limit of each; the interference points are owned by G03 and used by G04 (section 4.2) |
| GF-04 | The G04 starter gives the rack rule only. A pair of finite gears has a smaller limit that depends on the ratio, and a whole-number wheel can raise it again | Starter G04 section 2; `[Derived]` table in 3.4 | Section 3.4 gives the pair formula, the rack formula as its limit, and the whole-pair result |
| GF-05 | Every starter says "Propose 2d-only". Since 15 December the owner's direction for Chapters 1 and 2 is two experiential surfaces, an Experiment and a Plant visit | Starter section 4; Chapter 1 and Chapter 2 documents | Section 4.6 proposes stations; this needs an owner decision (OG-2) and a chapter SSOT before it binds anything |
| GF-06 | Every starter's header cites "Master v0.9". The master is at revision 0.11 | Starter headers; master header | Section 6: update the header when each starter is next revised |
| GF-07 | Drawing a gear with real teeth in G01 needs the involute, which G02 owns, while G02 depends on G01 for the pitch geometry. A direct import either way would make a cycle, which master A3 forbids | Master A3; starters G01 and G02 section 2 | Section 4.4 proposes a display-only tooth outline in `src/shared`; owner question OG-3 |
| GF-08 | G06's starter lists "underdetermined/overdetermined" as boundaries but gives no input shape in which they can arise | Starter G06 section 2 | Section 4.5 proposes inputs as a list of conditions (a speed, or two members locked together), which makes "one condition too few" and "conditions that conflict" real, testable states |

## 3. Topic plans (draft)

Every topic uses the same nine headings. Numbers are `[Derived]` unless tagged otherwise; the fixture that holds each one is named. Symbols are those of section 4.1.

Common to all seven:

- **Sections.** The six of master L1. A Plant visit is added only if the owner approves stations for this chapter (OG-2).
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
| LO2 | Compute the signed speed ratio and the driven speed of an external and of an internal pair, and state the direction of each gear |
| LO3 | Compute the centre distance of an external and of an internal pair, and state the two conditions for two gears to mesh |
| LO4 | Choose whole tooth counts that give a required ratio at a required centre distance, or show that none exists |

**4. Science.** For gear k with z_k teeth and module m: pitch radius r_k = m z_k / 2. Circular pitch p = π m. Base radius r_bk = r_k cos φ and base pitch p_b = p cos φ. Tip radius r_ak = r_k + k_a m and root radius r_fk = r_k − k_f m, with k_a = 1 and k_f = 1.25 proposed (section 4.1, GC9); for a ring gear the tip is inside the pitch circle, r_a = r − k_a m, and the root outside. At the pitch point the two pitch circles have the same velocity, so ω1 r1 = −ω2 r2 for an external pair (the pitch point lies between the two centres) and ω1 r1 = +ω2 r2 for an internal pair (both centres lie on the same side of the pitch point). Hence the signed speed ratio i21 = ω2 / ω1 = −z1/z2 (external) or +z1/z2 (internal). Centre distance a = m (z1 + z2)/2 (external) or m (z2 − z1)/2 (internal, gear 2 the ring). Pitch-line speed v = |ω1| r1. Two gears mesh only if their base pitches are equal, which for standard teeth means the same module and the same pressure angle. Dimensions: every length is module times a number; the ratio is a pure number. Domain: z a whole number of at least 3; m > 0; for an internal pair z2 > z1.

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

- **Shown.** Both gears in end view with the pitch circles drawn and the pitch point marked; one painted tooth on each gear and a turn counter beside each shaft; the centre distance as a dimension. Base, tip and root circles appear on request. Four figures: ratio, driven speed, centre distance, pitch-line speed.
- **The learner changes and predicts.** Before pressing Run: which gear turns faster and which way (unmarked guess). Then: doubling z2 halves the driven speed and moves the shafts apart; changing the module changes every size and no speed; switching to internal reverses the driven direction and pulls the shafts together.
- **Initial state.** The chapter pair, paused, pitch circles on, other circles off.
- **Invalid and limiting states.**

| State | What the model returns (section 4.5) | What the learner sees `[New]` |
|---|---|---|
| A typed tooth count that is not a whole number (20.5) | `invalid-input`, `z1-not-integer` (G01-I1) | "A gear has a whole number of teeth." Previous result kept and labelled previous |
| Zero or negative tooth count or module | `invalid-input` (G01-I2 to I5) | Field message with the allowed range |
| Internal pair whose ring is not larger than the pinion | `infeasible`, `ring-not-larger-than-pinion` (G01-I6, I7) | "The ring must have more teeth than the gear inside it." |
| Driver speed zero | `valid`, every speed zero (G01-F4) | The pair at rest; sizes still shown |
| Driver speed negative | `valid`, both directions reversed (G01-F3) | Arrows reverse |
| Design task with no whole-number answer | `infeasible`, `no-integer-tooth-pair` (G01-F6) | "No pair of whole tooth counts fits 125 mm with this module. Try 126 mm or another module." |
| Two gears of different module or pressure angle offered as a pair | `infeasible`, `module-mismatch` or `pressure-angle-mismatch` (G01-I8, I9) | "These two cannot mesh: their teeth are spaced differently." |

Not checked by this topic, and said so on screen: whether the teeth of an internal pair foul each other when the tooth counts are close. G01 is a pitch-circle model.

**7. Reference numbers.**

| Case | Result |
|---|---|
| Chapter pair, m 4 mm, 18/45, external, +750 rev/min (G01-F1) | i21 = −0.4; driven −300 rev/min; d 72 and 180 mm; a = 126 mm; v = 2.83 m/s; p = 12.566 mm; p_b = 11.809 mm; base radii 33.829 and 84.572 mm; tip radii 40 and 94 mm; root radii 31 and 85 mm |
| Internal, m 3 mm, 24 inside 84, +700 rev/min (G01-F2) | i21 = +0.2857; driven +200 rev/min; a = 90 mm; ring tip radius 123 mm, ring root radius 129.75 mm |
| Design: m 4 mm, a = 126 mm, ratio 2/5 (G01-F5) | z1 + z2 = 63, so 18 and 45; a search over every whole pair finds the same single answer |
| Design: m 4 mm, a = 125 mm, ratio 2/5 (G01-F6) | z1 + z2 would be 62.5: no answer |
| Module against diametral pitch | Module 4 mm is 6.35 teeth per inch of pitch diameter; module 2.5 mm is 10.16 |

**8. Solved problems and assessment shape.** Worked: the chapter pair (sizes, ratio, speed, centre distance); the internal pair. Practice: two new pairs to be generated by the script with the topic SSOT. Assessment: LO1 label four circles on an unlabelled drawing and compute one pitch; LO2 give speed and direction for an unseen pair, external then internal; LO3 centre distance, and "will these two mesh?" with one mismatched pair; LO4 choose teeth for a ratio and centre distance, one item with no answer.

**9. Left out and open.** Diametral pitch is a conversion only (GC5). Backlash, tooth thickness tolerance, strength and materials are out. Open: FG-1 (symbols), FG-2 (tooth system), FG-11 (how far internal gears go).

---

### 3.2 G02 Involute and law of gearing (draft)

**1. Identity.** Prerequisite G01. Owns the involute curve, the law of gearing and the behaviour of an involute pair on changed centres.

**2. The one idea and the wrong idea.** One idea: for the speed ratio to stay exactly constant while the teeth move across each other, the line along which one tooth pushes the other (the common normal at the point of contact) must always pass through one fixed point on the line of centres, the pitch point. An involute tooth does this without effort, because an involute is the path of the end of a taut string unwrapped from the base circle, and the string itself is the line of push. Commonest wrong idea `[Memory]`: any smoothly curved tooth gives a steady ratio. Others: contact happens only on the pitch circle; the ratio drifts if the shafts are a little too far apart.

**3. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Generate an involute from a base circle by the string construction, and compute the point, its radius and its string length for a given roll angle |
| LO2 | State the law of gearing, and mark the pitch point, the line of action and the pressure angle on a meshing pair |
| LO3 | Explain why an involute pair keeps a constant ratio as it turns and when the centre distance changes, and compute the new pressure angle on spread centres |

**4. Science.** Involute of a base circle of radius r_b, roll angle t ≥ 0 (radians), starting on the base circle at angle 0 and unwinding counter-clockwise: x = r_b (cos t + t sin t), y = r_b (sin t − t cos t). The same point by the string: stand at the tangent point r_b (cos t, sin t) and go back along the tangent by the unwrapped arc r_b t. Radius of the point r = r_b √(1 + t²). The pressure angle at that point, α, is the angle between the tangent to the curve and the radius to the point, with tan α = t and cos α = r_b / r. Polar angle of the point: inv α = tan α − α (the involute function). The normal to the involute at every point is tangent to the base circle, the string length r_b t is the radius of curvature there, and the arc length from the base circle is r_b t² / 2. Law of gearing: if the common normal at contact meets the line of centres at P, then |ω2/ω1| = O1P / O2P; the ratio is constant if and only if P is fixed. For two involutes the common normal is the common tangent to the two base circles, a fixed line, so P is fixed and O1P / O2P = r_b1 / r_b2 = z1 / z2. On a centre distance a′ different from the standard one the same two gears still mesh: cos φ′ = (r_b1 + r_b2)/a′ and the pitch point divides a′ as z1 : z2. Domain: r ≥ r_b; a′ > r_b1 + r_b2.

**5. Activity groups (three).**

| # | Group | What the learner does | Objective |
|---|---|---|---|
| 1 | Unwrap the string | Drag the string off the base circle and watch its end draw the tooth flank; read string length against unwrapped arc; then build six points of an involute with the construction tools | LO1 |
| 2 | Follow the push | Turn the pinion and watch the contact point travel along a fixed straight line; extend the common normal to the line of centres | LO2 |
| 3 | Spread the shafts | Move the wheel 1.5 mm away and predict what happens to the ratio | LO3 |

**6. The Experiment worth building: "The string and the flank".**

| Input | Symbol | SI unit inside | Shown as | Control range | Step | Start value |
|---|---|---|---|---|---|---|
| Roll angle (activity 1; a cursor, not a parameter) | t | rad | degrees | 0 to the tip circle (36.15° for the chapter pinion) | 0.5° | 0 |
| Pinion angle (activities 2 and 3; a cursor) | θ1 | rad | degrees | from one end of the line of action to the other | 0.5° | 0 (contact at the pitch point) |
| Extra centre distance | a′ − a | m | mm | 0 to +2.0 | 0.5 | 0 |
| Pair (in More) | m, z1, z2, φ | as G01 | as G01 | as G01 | as G01 | chapter pair |

- **Shown.** Activity 1: the base circle, the taut string, the growing curve, two figures (string length and unwrapped arc, always equal). Activities 2 and 3: one flank of each gear, the two base circles, the line of action, the contact point, the common normal carried on to the line of centres, and a ratio readout taken from the model at the cursor.
- **The learner changes and predicts.** Where will the normal cross the line of centres when the pinion has turned 6° further (the same place)? What happens to the ratio when the shafts are spread (nothing)? What happens to the pressure angle (it rises)?
- **Initial state.** Activity 1 opens with the string fully wound, paused. Activity 2 opens with the chapter pair touching at the pitch point, paused.
- **Invalid and limiting states.**

| State | What the model returns | What the learner sees `[New]` |
|---|---|---|
| Roll angle 0 | `valid`, the point is on the base circle, string length 0 (G02-F3, classification `cusp-on-base-circle`) | The curve starts here; the string has no length yet |
| A radius inside the base circle is asked for | `infeasible`, `below-base-circle` (G02-I1) | "There is no involute inside the base circle." |
| Centres closer than the sum of the base radii (118.40 mm for the chapter pair) | `infeasible`, `centres-inside-base-circles` (G02-I3) | Cannot be reached with the control; rejected on import |
| Cursor beyond either end of the line of action | query fails, `infeasible`, `outside-line-of-action` | The cursor stops at the end; "This flank has no involute beyond here." |
| Negative base radius | `invalid-input` (G02-I2) | Field message |

What this Experiment does not certify, and says so: it shows one flank of each gear in ideal contact. It does not check tip clearance, backlash, or whether real teeth of that size would fit (starter: "no physical contact certification").

**7. Reference numbers.**

| Case | Result |
|---|---|
| Chapter pinion, base radius 33.829 mm, point on the pitch circle (G02-F2) | Roll angle 0.36397 rad (20.854°); string 12.313 mm; point (35.996, 0.537) mm; inv 20° = 0.0149044 |
| Same flank at the tip circle, radius 40 mm (G02-F6) | Roll angle 0.63096 rad (36.152°); string 21.345 mm; pressure angle at the tip 32.25° |
| Same flank at roll angle 0.5 rad (G02-F1) | Point (37.797, 1.375) mm; radius 37.822 mm; arc length from the base circle 4.229 mm |
| Law of gearing, standard centres 126 mm (G02-F4) | At pinion angles −12°, −6°, 0°, +6°, +12° the normal meets the line of centres at 36.000 mm from the pinion centre every time, and the wheel's rate of turning is −0.400000000 of the pinion's |
| Centres spread to 127.5 mm (G02-F5) | Pressure angle 21.777°; pitch point 36.429 mm from the pinion centre; ratio still −0.400000000 at all five angles |
| Construction table, base circle 40 mm | Tangents at 15°, 30°, 45°, 60°, 75°, 90°: strings 10.472, 20.944, 31.416, 41.888, 52.360, 62.832 mm; point radii 41.348, 45.151, 50.862, 57.919, 65.890, 74.484 mm |
| Involute function | inv 14.5° = 0.0055448; inv 20° = 0.0149044; inv 25° = 0.0299753 |

**8. Solved problems and assessment shape.** Worked: one involute point from the roll angle, and the same point from its radius; the pressure angle on spread centres. Practice: the same two methods on new numbers. Learner construction (master L3): build the involute of a 40 mm base circle from six tangents with the construction tools and compare each point with the table above; the marking tolerance is a faculty item (FG-13). Assessment: LO1 complete a part-built string construction and compute one point; LO2 on an unlabelled meshing pair mark the pitch point and the line of action, and choose the true statement of the law from four; LO3 predict ratio and pressure angle after a stated change of centre distance.

**9. Left out and open.** Tooth thickness at any radius, backlash from spread centres, cycloidal teeth and any non-involute profile are out. A side-by-side "wrong tooth shape" whose ratio wobbles would attack the main wrong idea directly, but it needs a second contact model and is **not planned**; it is offered as a faculty choice (FG-16). Open: FG-13.

---

### 3.3 G03 Contact path and sliding (draft)

**1. Identity.** Prerequisites G01 and G02. External spur pair on standard centres only. Owns the geometry of the line of action (including its two end points), the path and arc of contact, the contact ratio and the sliding speed.

**2. The one idea and the wrong idea.** One idea: a pair of teeth touches only along a short stretch of the line of action. It begins where the tip of the driven tooth meets the flank of the driver and ends where the tip of the driver leaves. That stretch must be longer than the distance between one tooth and the next along the line (the base pitch), so that a new pair takes over before the old one lets go. The teeth roll on each other only at the pitch point; everywhere else they also slide, faster the further from the pitch point. Commonest wrong idea `[Memory]`: gear teeth roll on each other without sliding. Others: one pair of teeth always carries the drive; a contact ratio of 1.6 means 1.6 teeth touch at once.

**3. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Compute the path of approach, the path of recess, the path of contact and the arc of contact of an external pair |
| LO2 | Compute the contact ratio and say for what share of the time two pairs are in contact |
| LO3 | Compute the sliding speed at a stated point of contact and locate the point of no sliding |
| LO4 | Predict how the contact ratio changes with tooth height, pressure angle and tooth count |

**4. Science.** Gear 1 drives. The line of action touches the base circles at N1 (pinion) and N2 (wheel), with P N1 = r1 sin φ and P N2 = r2 sin φ. Contact begins at K, where the wheel's tip circle cuts the line of action, and ends at L, where the pinion's tip circle cuts it.

- Path of approach K P = √(r_a2² − r_b2²) − r2 sin φ, set by the **driven** gear's tip. True only if K P ≤ r1 sin φ.
- Path of recess P L = √(r_a1² − r_b1²) − r1 sin φ, set by the **driver's** tip. True only if P L ≤ r2 sin φ.
- Path of contact g = K P + P L. Arc of contact (on the pitch circle) = g / cos φ. Angle turned by the pinion during contact = g / r_b1.
- Contact ratio ε = g / p_b, with p_b = π m cos φ. For 1 ≤ ε ≤ 2 two pairs are in contact for a share ε − 1 of the time and one pair for the share 2 − ε.
- Sliding speed at a contact point a distance s from P along the line of action: v_s = |ω1 − ω2| |s| with signed speeds, which for an external pair is (|ω1| + |ω2|) |s|. It is zero at P and largest at K and L.

If the wheel drives instead, the two roles swap: approach is then set by the pinion's tip. Dimensions: lengths throughout; ε is a pure number; v_s is rad/s times m. Domain: addenda > 0; pressure angle inside the model range; and the two limits above.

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
| Driver teeth | z1 | none | teeth | 12 to 60 | 1 | 18 |
| Driven teeth | z2 | none | teeth | 12 to 120 | 1 | 45 |
| Pressure angle | φ | rad | degrees | 14.5, 20, 25 | list | 20 |
| Addendum of both gears | k_a | none | modules (and mm) | 0.50 to 1.20 | 0.05 | 1.00 |
| Driver speed | n1 | rad/s | rev/min | −1500 to +1500 | 50 | +750 |
| Pinion angle (cursor) | θ1 | rad | degrees | first contact to last contact | 0.25° | pitch-point contact |

- **Shown.** The two base circles and tip circles; the line of action from N1 to N2 with K, P and L marked; the contact points of every pair now in contact as dots one base pitch apart; a counter "pairs in contact: 1 or 2"; a plot of sliding speed against position along the path (a V with its point at P); a strip showing one or two pairs against pinion angle.
- **The learner changes and predicts.** Where is the sliding zero (at the pitch point)? If the teeth are made 20 % shorter, does the contact ratio go up or down (down, 1.63 to 1.34)? With a 25° pressure angle (down, 1.46)?
- **Initial state.** The chapter pair, paused, with one pair touching at the pitch point.
- **Invalid and limiting states.**

| State | What the model returns | What the learner sees `[New]` |
|---|---|---|
| Contact ratio exactly 1 (chapter pair with both addenda 0.5736 module, 2.2945 mm) | `valid`, classification `limit`, `contact-ratio-at-limit` (G03-L1) | "One pair leaves at the instant the next arrives. There is no overlap." Reached by typing the value; the slider steps over it |
| Contact ratio below 1 (both addenda 0.5 module: 0.883) | `valid`, classification `discontinuous`, `contact-ratio-below-one` (G03-L2) | "For 11.7 % of each tooth spacing no pair of teeth is touching. This pair cannot drive steadily." The geometry is still shown |
| A tip reaches past the end of the line of action (12 and 30 teeth, full depth: the formula gives 9.763 mm against a limit of 8.208 mm) | `event-limited`, `interference-on-approach`; path of approach, path, arc and contact ratio are returned as not defined (G03-L3) | "Not defined: the wheel's tooth tip reaches past the end of the line of action." with a link to the Interference topic. No number is shown for the path |
| Pinion angle outside first to last contact | query fails, `infeasible`, `pair-not-in-contact` | The cursor stops at K and L |
| Driver speed zero | `valid`; path and contact ratio unchanged, sliding speed zero everywhere | The pair at rest |
| Addendum zero or negative; pressure angle outside 10° to 30° | `invalid-input` (G03-I1 to I3) | Field message |

**7. Reference numbers.**

| Case | Approach (mm) | Recess (mm) | Path (mm) | Arc (mm) | Contact ratio | Sliding at first / last contact (m/s) |
|---|---|---|---|---|---|---|
| Chapter pair, 750 rev/min (G03-F1) | 10.249 | 9.032 | 19.281 | 20.518 | 1.633 | 1.127 / 0.993 |
| m 6 mm, 21/56, 20°, 480 rev/min (G03-F2) | 15.709 | 13.897 | 29.606 | 31.506 | 1.671 | 1.086 / 0.960 |
| m 3 mm, 16/40, 20°, addendum 0.8 module, 1200 rev/min (G03-F3) | 6.216 | 5.515 | 11.731 | 12.484 | 1.325 | 1.094 / 0.970 |
| m 5 mm, 20/32, 25°, 600 rev/min (G03-F4) | 10.554 | 10.038 | 20.592 | 22.721 | 1.446 | 1.078 / 1.025 |

Chapter pair: limits of approach and recess 12.313 and 30.782 mm, so there is no interference; the pinion turns 32.66° while one pair is in contact; two pairs are in contact for 63.3 % of the time. Chapter pair, contact ratio against pressure angle and addendum: 20° gives 1.633 (full depth) and 1.344 (0.8 module); 25° gives 1.458 and 1.191; at 14.5° the same pair interferes at both tooth heights, so the formula does not apply. Sliding speed along the chapter pair's path: 1.127 m/s at first contact, 0.563 m/s half-way through approach, 0 at the pitch point, 0.497 m/s half-way through recess, 0.993 m/s at last contact.

**8. Solved problems and assessment shape.** Worked: G03-F1 (the chapter pair) in full, and its sliding speeds. Practice: G03-F2 and G03-F3; G03-F4 held for assessment variants. Assessment: LO1 path and arc for an unseen pair; LO2 contact ratio and "how many pairs, for how long"; LO3 sliding speed at a stated distance from the pitch point, and "where is it zero?"; LO4 a ranking item (which of three changes raises the contact ratio) with no calculation.

**9. Left out and open.** Internal pairs, spread centres, helical overlap, tooth loads, wear and efficiency are out. The words "roll" and "slide" are kinematic here: no friction force is shown. Open: FG-3 (which definition of contact ratio the notes use; the two common ones give the same number), FG-7 (name and form of the sliding formula), OG-4 (the two statuses above).

---

### 3.4 G04 Interference and minimum teeth (draft)

**1. Identity.** Prerequisites G01, G02, G03. Owns the interference condition, the largest addendum that avoids it, and the minimum tooth counts. Consumes G03's line-of-action geometry.

**2. The one idea and the wrong idea.** One idea: an involute exists only outside its base circle. If the tip of a tooth reaches past the point where the line of action touches the other gear's base circle (the interference point), it is trying to mesh with a part of the other flank that is not involute, and it digs in. A small pinion with a large wheel suffers first. So for each ratio, pressure angle and tooth height there is a smallest pinion. Commonest wrong idea `[Memory]`: 17 (or 18) teeth is the minimum for every gear. That number belongs to one case only: a 20° full-depth pinion against a rack.

**3. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Mark the two interference points of a pair and decide by calculation whether the pair interferes |
| LO2 | Compute the largest addendum that avoids interference |
| LO3 | Compute the minimum number of pinion teeth for a given ratio, pressure angle and tooth height, including against a rack, and round it correctly |
| LO4 | Choose a pair that neither interferes nor loses continuous contact, and name what to change when a pair fails |

**4. Science.** With O2 N1 the distance from the wheel centre to the pinion's interference point, the wheel tip clears it when r_a2 ≤ √(r_b2² + a² sin² φ), and the pinion tip clears N2 when r_a1 ≤ √(r_b1² + a² sin² φ). The allowed addendum falls as the gear gets larger, so with equal addenda the **wheel's** tip decides. Writing the addendum as k_a modules and G = z2 / z1 ≥ 1, the wheel condition becomes

z1 ≥ 2 k_a / ( √(G² + (1 + 2G) sin² φ) − G ).

As G grows without limit this tends to the rack rule z1 ≥ 2 k_a / sin² φ. The right-hand side is a real number: the pinion needs the next whole number above it, and the wheel must also be whole, which can push the pinion higher still. With both addenda at their own limits the path of contact is the whole line N1 N2 = a sin φ and the contact ratio is (z1 + z2) tan φ / (2π), the largest that pair can have. A gear cut by a rack-shaped cutter with fewer teeth than the rack rule allows has the lower part of its flank removed by the cutter (undercut) `[Memory]`; this topic states that fact and draws no undercut tooth. Dimensions: tooth counts are pure numbers; k_a is a length in modules. Domain: G ≥ 1; pressure angle inside the model range.

**5. Activity groups (three).**

| # | Group | What the learner does | Objective |
|---|---|---|---|
| 1 | Find the interference point | Shrink the pinion one tooth at a time and watch the wheel's tip circle approach and then pass the end of the line of action | LO1, LO2 |
| 2 | How few teeth | Guess the smallest pinion for a 5:2 ratio, then find it; change the ratio, the pressure angle and the tooth height | LO3 |
| 3 | A pair that works | Choose a pair that clears interference and keeps a contact ratio above 1; repair a failing pair in two different ways | LO4 |

**6. The Experiment worth building: "How small can the pinion be?"**

| Input | Symbol | SI unit inside | Shown as | Control range | Step | Start value |
|---|---|---|---|---|---|---|
| Pinion teeth | z1 | none | teeth | 8 to 40 | 1 | 18 |
| Wheel teeth, or Rack | z2 | none | teeth | 8 to 150, or the choice Rack | 1 | 45 |
| Pressure angle | φ | rad | degrees | 14.5, 20, 25 | list | 20 |
| Addendum of both | k_a | none | modules | 0.50 to 1.20 | 0.05 | 1.00 |
| Module (changes no answer; shown to prove it) | m | m | mm | as G01 | list | 4 mm |

- **Shown.** The line of action with N1 and N2; the wheel's tip circle; the stretch of tip path beyond N1 coloured and hatched when it exists; two figures: "tip clears the interference point by ... mm" (or "passes it by ... mm") and the contact ratio, which shows "Not defined" while the pair interferes.
- **The learner changes and predicts.** The smallest pinion for 5:2 at 20° full depth (15 by the formula, 16 and 40 as a real pair). Whether a larger pressure angle helps (yes: 10 at 25°) and what it costs (contact ratio falls, 1.63 to 1.46 on the chapter pair). Whether a larger module helps (no).
- **Initial state.** The chapter pair, paused: clear by 0.92 mm.
- **Invalid and limiting states.**

| State | What the model returns | What the learner sees `[New]` |
|---|---|---|
| Interference just reached (14 and 35 teeth with the wheel addendum at 0.9565 module, 3.826 mm) | `valid`, classification `limit`, `interference-at-limit` (G04-L1) | "The tip passes exactly through the interference point. This is the largest addendum this pair allows." Reached by typing the value |
| Interference present (14 and 35 full depth: past by 0.174 mm; 12 and 30: past by 0.721 mm) | `valid`, classification `interference`, `wheel-tip-interference` (G04-L2, L3) | The coloured stretch, the distance, and "These teeth would dig in." |
| A ratio and pinion that need a fractional wheel (15 teeth at 5:2 needs 37.5) | `invalid-input`, `z2-not-integer` (G04-I1) | "15 teeth cannot make 5:2 with a whole wheel. The next pair is 16 and 40." |
| Pressure angle outside 10° to 30° | `invalid-input` (G04-I2) | Cannot be reached with the control; rejected on import |
| Contact ratio below 1 at the same time as no interference (short teeth) | `valid`, with G03's classification `discontinuous` passed through | Both figures shown; activity 3 names this as the second way to fail |

**7. Reference numbers.** Minimum pinion teeth with equal addenda on pinion and wheel. "Formula" is the real-number threshold, "Needs" the next whole number, "Whole pair" the smallest pair of whole tooth counts with exactly that ratio. Every "Needs" was also found by a direct search that tests the geometry one tooth count at a time (fixtures `G04-T-*` and `G04-R-*`).

| Ratio z2 : z1 | 20°, full depth: formula / needs / whole pair | 25°, full depth | 14.5°, full depth | 20°, addendum 0.8 module |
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

One pair in detail, module 4 mm, 14 and 35 teeth, 20° (G04-L1): largest wheel addendum 3.826 mm (0.9565 module); largest pinion addendum 14.61 mm (3.653 module), far more than any real tooth, which is why the wheel decides. With both at their limits the path is a sin φ = 33.518 mm and the contact ratio 2.838. Full-depth pairs of ratio 5:2, module 4 mm: 12 and 30 pass the interference point by 0.721 mm; 14 and 35 by 0.174 mm; 16 and 40 clear it by 0.372 mm; 18 and 45 clear it by 0.919 mm (G04-L2 to L5).

**8. Solved problems and assessment shape.** Worked: the 14 and 35 pair (does it interfere, largest addendum, contact ratio at the limit); minimum teeth for 5:2 with the rounding argument. Practice: one pair check and one minimum-teeth case on new numbers. Assessment: LO1 "does this pair interfere, and by how much?"; LO2 largest addendum; LO3 minimum teeth for an unseen ratio and for a rack, marked on the whole number; LO4 choose a feasible pair from five offered, two failing by interference and one by contact ratio (the catalogue's learner task).

**9. Left out and open.** Profile shift (the usual industrial remedy), the shape and depth of an undercut tooth, internal-pair interference and cutter geometry are out; remedies are named in words only (more teeth, larger pressure angle, shorter teeth). Open: FG-4 (which form of the formula the notes teach), FG-5 (whether undercut or profile shift is wanted), FG-12 (wording).

---

### 3.5 G05 Simple, compound and reverted trains (draft)

**1. Identity.** Prerequisite G01. Owns the composition of mesh ratios along a train, the reverted condition and the tooth-count search. Consumes G01's pair ratio and centre distance.

**2. The one idea and the wrong idea.** One idea: the ratio of a whole train is the product of the ratios of its meshes; two gears fixed to one shaft turn together; a gear that both receives and passes on the drive (an idler) changes the direction of what follows and never the size of the ratio, because its own tooth count cancels. Commonest wrong idea `[Memory]`: a bigger idler slows the output. Others: the ratios of a compound train add; any four gears make a reverted train.

**3. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Compute the signed train value and every shaft speed of a simple and of a compound train |
| LO2 | Explain what an idler does and does not change |
| LO3 | State and test the condition for a reverted train, with one module and with two |
| LO4 | Choose whole tooth counts within given limits for a required train value, or show that none exists |

**4. Science.** For meshes j = 1 … n in series, with driver and driven tooth counts z_Dj and z_Nj and mesh sign s_j (−1 external, +1 internal): train value e = ω_out / ω_in = Π s_j z_Dj / z_Nj. In a simple train every intermediate gear is both a driven and a driver, so it cancels: e = (±1) z_first / z_last, with the sign (−1) raised to the number of external meshes. In a compound train at least one shaft carries two gears of different size and nothing cancels. A reverted train brings the output back onto the axis of the input: its two stages must have the same centre distance, m_1 (z1 + z2) = m_2 (z3 + z4), which with one module is z1 + z2 = z3 + z4. Gears that mesh in a closed loop can turn only if the product of signed ratios round the loop is +1. Dimensions: e is a pure number. Domain: whole tooth counts; at least one stage.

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
| Idler in a stage | none | none | On / Off, and its teeth 12 to 100 | 1 | none | Off |
| Input speed | n_in | rad/s | rev/min | −3000 to +3000 | 10 | +1260 |
| Layout | none | none | In line / Reverted | two choices | none | In line |

- **Shown.** The train in side view (shafts as lines, gears as discs) and in end view; a speed and a direction arrow on every shaft; a table with one row per mesh: ratio, running product, shaft speed; in Reverted layout, the two centre distances side by side.
- **The learner changes and predicts.** The output speed and direction before running. What an idler of 35 teeth does to a 20 to 50 pair, and then one of 28 teeth (nothing to the size; each reverses the direction). Which tooth counts bring the output shaft back in line.
- **Initial state.** The compound train 18 to 54, then 20 to 70, at +1260 rev/min, paused: shafts at +1260, −420, +120 rev/min.
- **Invalid and limiting states.**

| State | What the model returns | What the learner sees `[New]` |
|---|---|---|
| Reverted layout whose stages have different centre distances (20 to 60, then 18 to 72, module 3 mm: 120 against 135 mm) | `infeasible`, `centre-distance-mismatch` (G05-L1) | "The two stages do not have the same centre distance, so the last shaft cannot line up with the first." Speeds are still shown for the in-line layout |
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

Design searches (each run two independent ways that return the same set): reverted, one module, train value 1/10, every gear between 18 and 90 teeth: 12 solutions, the smallest by tooth sum being 18 to 63, then 21 to 60 (sum 81) (G05-D1). Train value 1/12, 18 to 100 teeth: 10 solutions, the smallest 18 to 81, then 27 to 72 (sum 99) (G05-D2). Train value 1/31, two stages, 12 to 60 teeth: none, because one driven gear would need 31 teeth and the other at least 144 (G05-D3).

**8. Solved problems and assessment shape.** Worked: G05-F3 shaft by shaft; G05-F4 with the reverted check; the 1/10 design. Practice: G05-F5 and G05-F6; the 1/12 design. Assessment: LO1 speed and direction of the last shaft of an unseen train; LO2 "an idler of 40 teeth is replaced by one of 60: what changes?"; LO3 "can these four gears make a reverted train?"; LO4 design to a ratio within limits (the catalogue's learner task), one item with no answer.

**9. Left out and open.** Sliding-mesh and synchromesh gearboxes, the choice of the number of stages for strength or size, and ratios that are met only approximately are out. Open: FG-9 (numbers), OG-6 (whether G05 and G06 may be built before G02 to G04).

---

### 3.6 G06 Epicyclic trains (draft)

**1. Identity.** Prerequisites G01 and G05. Owns the arm-relative constraint, the tabular method, and the two layouts below. Consumes G05's train value for the arm-held row.

**2. The one idea and the wrong idea.** One idea: in an epicyclic train the arm carries the planet gears bodily round the centre, so every member's speed is the arm's speed plus the speed the ordinary train would give it as seen from the arm. Hold the arm in your mind, work out the ordinary train, then add the arm's turn to everything. Because of that extra turn the train has two freedoms: two conditions are needed before any speed is fixed. Commonest wrong idea `[Memory]`: the ratio is just the tooth ratio, whichever member is held. Others: one input is enough; the planet's tooth count changes the relation between sun, ring and arm (in the simple train it does not: the planet is an idler as seen from the arm).

**3. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Fill the three-row table for a sun, planet and ring train and find any member's speed from two conditions |
| LO2 | Predict, for each choice of held member, whether the output is slower, faster or reversed |
| LO3 | Solve a train with a compound planet by the same table |
| LO4 | State the tooth condition for sun, planet and ring to share one centre, and recognise a locked train and a train with one condition too few |

**4. Science.** Take the simple train: sun s, planet p, ring r, arm c, all on one module. Seen from the arm the train is ordinary, sun to planet (external) to ring (internal), so (ω_r − ω_c)/(ω_s − ω_c) = −z_s / z_r and (ω_p − ω_c)/(ω_s − ω_c) = −z_s / z_p. The first rearranges to z_s ω_s + z_r ω_r = (z_s + z_r) ω_c. The tabular method writes the same thing in three rows (section 4.1, GC8): row 1, arm held and the sun given +1 turn; row 2, row 1 multiplied by x; row 3, y added to every entry. Two conditions fix x and y. Two members locked together force x = 0, so everything turns at y: the train is locked and turns as one piece. Sun, planet and ring share one centre only if z_r = z_s + 2 z_p. N equally spaced planets can be assembled only if (z_s + z_r)/N is a whole number. Compound planet with two suns (sun A meshes planet B; planet C, on the same pin as B, meshes sun D): row 1 is A +1, B and C −z_A/z_B, D +z_A z_C/(z_B z_D), and the two suns share a centre only if z_A + z_B = z_C + z_D on one module. Dimensions: every row of the table is in turns or in rev/min; tooth counts are pure numbers. Domain: whole tooth counts; exactly two independent conditions.

**5. Activity groups (three).**

| # | Group | What the learner does | Objective |
|---|---|---|---|
| 1 | Hold one, drive one | Hold the ring and drive the sun; then hold the sun; then hold the arm; guess slower, faster or reversed each time | LO1, LO2 |
| 2 | Fill the table | Build the three rows for the case on screen and read every speed from row 3; then drive two members at once | LO1 |
| 3 | Other trains, and trains that do not work | A compound planet; a locked train; one condition too few; tooth counts that do not fit | LO3, LO4 |

**6. The Experiment worth building: "Hold one, drive one".**

| Input | Symbol | SI unit inside | Shown as | Control range | Step | Start value |
|---|---|---|---|---|---|---|
| Sun teeth | z_s | none | teeth | 12 to 60 | 1 | 24 |
| Planet teeth | z_p | none | teeth | 12 to 40 | 1 | 18 |
| Ring teeth | z_r | none | teeth | set by the other two (z_s + 2 z_p); typed freely only in More | none | 60 |
| Module | m | m | mm | as G01 | list | 2.5 mm |
| First condition | none | rad/s | "Hold" a member, or a member and a speed in rev/min | sun, ring or arm; −2000 to +2000 | 10 | ring held |
| Second condition | none | rad/s | a member and a speed, or "Lock" two members together | as above | 10 | sun +350 rev/min |
| Number of planets (drawing only) | N | none | planets | 2 to 6 | 1 | 3 |

- **Shown.** The train in end view with a painted mark on the sun, a planet, the ring and the arm, and a turn counter for each; the three-row table, filled from the model; and one straight "speed line": along a radius through a planet, the speeds of the sun's mesh point, the planet's centre and the ring's mesh point are three points on one straight line, because the planet is one rigid body. Holding a member pins one end of that line to zero.
- **The learner changes and predicts.** Ring held, sun at 350 rev/min: how fast is the arm (100)? Which member must be held for the output to reverse (the arm)? What happens if sun and ring are locked together (everything turns as one)?
- **Initial state.** Sun 24, planet 18, ring 60, ring held, sun at +350 rev/min, paused: arm +100 rev/min, planet −233.33 rev/min.
- **Invalid and limiting states.**

| State | What the model returns | What the learner sees `[New]` |
|---|---|---|
| Locked train: sun locked to ring, arm at 120 rev/min | `valid`, classification `locked`, `locked-train`; every member 120 rev/min (G06-F5) | "Two members are locked together, so nothing can turn relative to anything else. The whole train turns as one piece." |
| Only one condition given | `underdetermined`, `needs-two-conditions` (G06-L1, L2) | "This train has two freedoms. Hold one member or give one more speed." No speeds shown |
| Three conditions that disagree (ring held, sun 350, arm 90) | `invalid-input`, `conditions-conflict` (G06-L3) | Cannot be reached with the controls; rejected on import |
| Arm held | `valid`, classification `arm-held` (G06-F3) | "With the arm held this is an ordinary train: the planet is an idler." |
| Speeds that leave the arm at rest (sun +350, ring −140) | `valid`, arm 0 (G06-F6) | The same picture as arm held |
| Everything held | `valid`, all zero (G06-F7) | The train at rest |
| Ring teeth not equal to sun plus twice planet (24, 18, 62) | `infeasible`, `ring-teeth-mismatch` (G06-L4) | "These three cannot share one centre: the ring needs 60 teeth." |
| A number of planets that cannot be spaced equally (5 with sun 24 and ring 60) | `valid` speeds, with a proposed diagnostic `planets-not-equally-spaced` (the rule is checked in G06-P1) | "Five planets cannot be spaced equally in this train. Speeds are not affected." |
| A tooth count that is not whole | `invalid-input` (G06-L5) | Field message |

**7. Reference numbers.** Sun 24, planet 18, ring 60; row 1 of the table is arm 0, sun +1, planet −4/3, ring −2/5. Speeds in rev/min.

| Case | x, y | Sun | Ring | Arm | Planet |
|---|---|---|---|---|---|
| Ring held, sun driven (G06-F1) | 250, 100 | +350 | 0 | +100 | −233.33 |
| Sun held, arm driven (G06-F2) | −100, 100 | 0 | +140 | +100 | +233.33 |
| Arm held, sun driven (G06-F3) | 350, 0 | +350 | −140 | 0 | −466.67 |
| Sun and ring both driven (G06-F4) | 300, 50 | +350 | −70 | +50 | −350 |
| Sun locked to ring, arm driven (G06-F5) | 0, 120 | +120 | +120 | +120 | +120 |

Speed line for G06-F1: sun mesh point (radius 30 mm) 1.0996 m/s, planet centre (52.5 mm) 0.5498 m/s, ring mesh point (75 mm) 0. Planets: 2, 3, 4 and 6 fit; 5 does not. Second train for practice, sun 30, planet 21, ring 72: sun held and ring at +255 gives arm +180 (G06-F9); ring held and arm at +150 gives sun +510 (G06-F10); sun −240 and arm +60 give ring +185 (G06-F11). Compound planet, sun A 40 held, planets B 30 and C 25, sun D 45, arm +270 rev/min: D turns at +70 rev/min and the planet pair at +630 rev/min; arm-held train value 20/27 (G06-F8).

**8. Solved problems and assessment shape.** Worked: G06-F1 by the table, then the same answer in one line from the arm-relative equation; G06-F4; G06-F8. Practice: G06-F9 to F11. Assessment: LO1 find one speed from two conditions on an unseen train (the catalogue's learner task); LO2 a matching item (held member against slower, faster, reversed); LO3 one compound-planet case; LO4 "will these tooth counts assemble?" and "why can this train not be solved yet?".

**9. Left out and open.** Torques are **not in the proposed core**. One ideal case is in the reference so that faculty can decide with a number in hand: ring held, +30 N m on the sun at +350 rev/min needs −105 N m on the arm and +75 N m to hold the ring (G06-X1, found from the power balance and again from the tooth forces on a planet). Bevel-gear differentials, multi-stage automatic gearboxes and efficiency are out. Open: FG-6 (torques, differential, which method is primary), OG-10.

---

### 3.7 G07 Spatial gear types (draft, demonstration level)

**1. Identity.** Prerequisite G01. Catalogue tag E/R3: an extension in the third priority group `[Repo]`. Planned accordingly as a **demonstration**: the learner chooses and compares, computes one ratio and one angle for each family, and designs nothing. It is placed last and can be dropped without touching G01 to G06.

**2. The one idea and the wrong idea.** One idea: how the two shafts lie decides the family of gear. Parallel shafts take spur or helical gears; shafts that meet take bevel gears; shafts that cross without meeting take a worm and wheel (or crossed helical gears). In every family the ratio is still a ratio of tooth counts; a worm counts as a gear with as many teeth as it has starts. Commonest wrong idea `[Memory]`: a worm drive's ratio depends on the worm's diameter. Others: a helix angle changes the ratio; bevel gears are only for right angles.

**3. Objectives.**

| ID | The learner can |
|---|---|
| LO1 | Choose the gear family from the way two shafts lie, and say why |
| LO2 | Compute the size of the speed ratio of a helical, a bevel and a worm pair |
| LO3 | Compute one geometric quantity for each: the helix angle that fits a centre distance; the two pitch cone angles; the lead and lead angle of a worm |

**4. Science.** Helical pair on parallel shafts, normal module m_n and helix angle β: transverse module m_t = m_n / cos β, pitch diameter d = m_t z, centre distance a = m_n (z1 + z2)/(2 cos β); the two gears have opposite hands; the signed ratio is that of a spur pair. Bevel pair with shaft angle Σ: tan γ1 = sin Σ / (z2/z1 + cos Σ) and γ2 = Σ − γ1, which for Σ = 90° is tan γ1 = z1/z2; size of the ratio z1/z2. Worm with z_w starts and axial module m_x driving a wheel of z teeth: |ω_wheel / ω_worm| = z_w / z; axial pitch π m_x; lead L = z_w π m_x; lead angle tan λ = L / (π d_worm); wheel pitch diameter m_x z. Dimensions: angles in radians inside; lengths in metres; ratios pure numbers. Domain: 0 ≤ β < 45° for the control; 0 < Σ < 180°; whole starts of at least 1.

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
| Helical | Centre distance a | m | mm | 115.5 to 160 | 0.5 | 120 |
| Bevel | Teeth z1, z2 | none | teeth | 12 to 100 | 1 | 20, 48 |
| Bevel | Shaft angle Σ | rad | degrees | 60 to 120 | 5 | 90 |
| Worm | Starts z_w | none | starts | 1 to 6 | 1 | 3 |
| Worm | Wheel teeth z | none | teeth | 20 to 100 | 1 | 54 |
| Worm | Axial module, worm pitch diameter | m | mm | 2 to 10; 20 to 100 | 1; 5 | 5; 50 |
| All | Input speed (size) | rad/s | rev/min | 0 to 3000 | 10 | 1100, 720, 1440 |

- **Shown.** Two flat views of the chosen pair (along each shaft), the two shaft axes drawn as centre lines with the angle or the distance between them, and three figures: ratio, output speed (size), and the case's angle.
- **The learner changes and predicts.** Doubling the worm's diameter (the ratio does not change; the lead angle falls). Changing the helix angle through the centre distance (the ratio does not change). Changing the shaft angle of the bevel pair (the ratio does not change; the cone angles do).
- **Initial state.** The helical case, paused.
- **Invalid and limiting states.**

| State | What the model returns | What the learner sees `[New]` |
|---|---|---|
| Helix angle zero (centre distance 115.5 mm) | `valid`, classification `spur-limit` (G07-L1) | "At this centre distance the teeth are straight: this is a spur pair." |
| A centre distance below the spur value (110 mm) | `infeasible`, `centre-distance-too-small` (G07-I1) | "These gears cannot be brought closer than 115.5 mm." |
| Equal bevel gears at 90° | `valid`, both cone angles 45° (G07-F4) | Named: mitre gears |
| Shaft angle 0° or 180° | `invalid-input`, `shaft-angle-out-of-range` (G07-I2) | Cannot be reached with the control |
| Starts not a whole number, or zero | `invalid-input` (G07-I3, I4) | Field message |
| Wheel asked to drive the worm | `unsupported`, `wheel-driving-worm-not-modelled` (G07-I5) | Not offered. Text in More: "Whether a worm can be driven from the wheel depends on friction, which this page does not model." |
| Input speed zero | `valid`, output zero | The pair at rest |

**7. Reference numbers.**

| Case | Result |
|---|---|
| Helical, m_n 3 mm, 22 and 55 teeth, a = 120 mm (G07-F1) | β = 15.74°; m_t = 3.1169 mm; d = 68.571 and 171.429 mm; axial pitch 34.742 mm; 1100 rev/min gives 440 rev/min the opposite way |
| Bevel, Σ = 90°, 20 and 48 teeth (G07-F2) | Cone angles 22.62° and 67.38°; 720 rev/min gives 300 rev/min |
| Bevel, Σ = 75°, 20 and 48 teeth (G07-F3) | Cone angles 19.97° and 55.03°; the same 300 rev/min |
| Worm, 3 starts, 54 teeth, m_x 5 mm, worm diameter 50 mm (G07-F5) | 1440 rev/min gives 80 rev/min; axial pitch 15.708 mm; lead 47.124 mm; lead angle 16.70°; wheel diameter 270 mm; centre distance 160 mm |
| Which family (G07-A1 to A4) | Side by side: parallel. Meeting at 90° or at 75°: intersecting. Crossing 160 mm apart: skew |

**8. Solved problems and assessment shape.** Worked: one short case per family (the three above). Practice: one per family on new numbers. Assessment: LO1 choose the family for three unseen shaft layouts (the catalogue's learner task); LO2 one ratio item per family; LO3 one angle item per family. No design item.

**9. Open.** FG-8 (is G07 in the syllabus at all, and to what depth), OG-5 (scope and 3D policy).

## 4. Chapter level (draft)

### 4.1 One sign and naming convention for the whole chapter

Each row says what the chapter would use. Where textbooks differ in a real way both are stated and one is proposed. All are proposals for faculty (FG-1, FG-2).

| ID | Matter | Proposed for every G topic | The other common choice `[Memory]` | Why this one |
|---|---|---|---|---|
| GC1 | Frame and sense | Master S1: x right, y up, counter-clockwise positive, SI inside. Convention ID `G-xy-ccw-v1` | none | Master rule |
| GC2 | Symbols | z teeth; m module; d, r pitch diameter and radius; φ pressure angle; a centre distance; n speed in rev/min; ω speed in rad/s; p circular pitch; p_b base pitch; r_b, r_a, r_f base, tip and root radii; ε contact ratio; e train value | T for teeth and N for rev/min; α for the pressure angle; C for centre distance | z, m and a avoid the clash of N (teeth in some books, speed in others). Faculty should replace these with the notes' symbols if they differ |
| GC3 | The signed speed ratio | **One signed quantity: driven over driver.** For a pair i21 = ω2/ω1; for a train e = ω_out/ω_in (called the train value). Negative means opposite sense | "Speed ratio" or "velocity ratio" as driver over driven, a number of 1 or more for a reduction, with the direction stated in words | It is the starter G01's own form (GF-02), it multiplies along a train, and it is the row-1 entry of the epicyclic table. The reciprocal, when a book asks for it, is named separately: **gear ratio G = z2/z1 = teeth of the larger over teeth of the smaller**, unsigned, used for sizes and in G04 only |
| GC4 | External against internal mesh | External: sign −, a = m (z1 + z2)/2. Internal: sign +, a = m (z2 − z1)/2, gear 2 the ring, its tip circle inside its pitch circle | none | Geometry |
| GC5 | Module against diametral pitch | Module, in mm on screen. Diametral pitch (teeth per inch of pitch diameter, 25.4 divided by the module in mm) appears once, in G01's More, as a conversion | Diametral pitch as the primary size | The catalogue and starters use module; SI is the master's unit system |
| GC6 | Where the pressure angle is measured | **At the pitch point**, between the line of action and the common tangent to the two pitch circles. Three different angles are kept apart by name: the **pressure angle φ** of the tooth system (the cutter's); the **operating pressure angle φ′** of a pair on changed centres; the **pressure angle at a point α** of an involute at radius r, cos α = r_b/r | Using one symbol and the bare words "pressure angle" for all three | They are equal only for a point on the pitch circle of a pair on standard centres; mixing them is a known source of wrong answers `[Memory]` |
| GC7 | Driver, approach and recess | Gear 1 is the driver. Approach is contact before the pitch point, recess after it. The path of approach is set by the **driven** gear's tip, the path of recess by the driver's | The pinion always called the driver | A wheel can drive a pinion; the rule in terms of driver and driven stays true |
| GC8 | The tabular method for epicyclic trains | Columns: arm, first gear, planet(s), last gear. Row 1: arm held, first gear +1 turn, every other entry from the ordinary train. Row 2: row 1 times x. Row 3: add y to every entry. Counter-clockwise positive, viewed from one stated side. The one-line arm-relative equation is shown as the same statement | The arm-relative (algebraic) equation as the main method, with the table as an aid | The catalogue names the tabular method; the reference solves every case both ways and they agree exactly |
| GC9 | Tooth proportions | Full depth: addendum 1 module, dedendum 1.25 module (clearance 0.25 module). Stub: addendum 0.8 module. Pressure angle 20° unless stated | Dedendum 1.157 module; 14.5° as the standard angle; the composite (part cycloidal) 14.5° system | 20° full depth is the common modern form. The composite system is not an involute and is out. The 14.5° involute is kept as a choice because it makes interference visible (27 teeth for 5:2) |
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
| GE-05 | **Signed ratio of one pair**, i21 = −z1/z2 external, +z1/z2 internal | G01 | G02 (the value its law must give), G03, G05, G07 (helical pair) |
| GE-06 | Centre distance, external and internal | G01 | G02, G03, G04, G05, G06 |
| GE-07 | Pitch-line speed v = ω r | G01 | G03, G06 (speed line) |
| GE-08 | Meshing condition: equal base pitch (same module and pressure angle) | G01 | every topic's validation |
| GE-09 | Involute point from roll angle; from radius | G02 | Display in G03 and G04 through the tooth outline (4.4) |
| GE-10 | Pressure angle at a point, cos α = r_b/r; involute function inv α = tan α − α | G02 | none |
| GE-11 | Law of gearing: common normal through the pitch point; O1P/O2P = \|ω2/ω1\| | G02 | G03 (as a stated fact) |
| GE-12 | Operating pressure angle and pitch point on changed centres | G02 | none |
| GE-13 | Line of action: interference points, P N1 = r1 sin φ, P N2 = r2 sin φ | G03 | G04 |
| GE-14 | Path of approach and of recess | G03 | G04 |
| GE-15 | Arc of contact, angle of action, contact ratio and its classification | G03 | G04 (feasible-pair task) |
| GE-16 | Sliding speed v_s = \|ω1 − ω2\| \|s\| | G03 | none |
| GE-17 | Largest tip radius without interference, √(r_b² + a² sin² φ) | G04 | none |
| GE-18 | Minimum pinion teeth for a pair, and the whole-pair search | G04 | none |
| GE-19 | Minimum pinion teeth against a rack, 2 k_a / sin² φ | G04 | none |
| GE-20 | Largest possible contact ratio of a pair, (z1 + z2) tan φ / 2π | G04 | none |
| GE-21 | Train value as the product of signed mesh ratios; shaft-by-shaft speeds | G05 | G06 (row 1 of the table) |
| GE-22 | Same-shaft rule and idler rule; loop rule | G05 | G06 |
| GE-23 | Reverted condition m_1 (z1 + z2) = m_2 (z3 + z4) | G05 | G06 (two-sun compound planet) |
| GE-24 | Arm-relative constraint and the three-row table | G06 | none |
| GE-25 | Simple train: z_s ω_s + z_r ω_r = (z_s + z_r) ω_c; planet speed | G06 | none |
| GE-26 | Sun, planet and ring on one centre: z_r = z_s + 2 z_p; equally spaced planets | G06 | none |
| GE-27 | Helical pair: transverse module, diameter, centre distance, axial pitch | G07 | none |
| GE-28 | Bevel pitch cone angles | G07 | none |
| GE-29 | Worm: ratio from starts, lead, lead angle | G07 | none |
| GE-30 | Which family from the two shaft axes | G07 | none |

The example the brief asks about: the ratio of a simple pair (GE-05) is defined once, in G01. G05 multiplies G01's ratios and G06 takes its row 1 from G05; neither states −z1/z2 again.

### 4.3 Shared presets `[New]`

| Preset | Values | Used by |
|---|---|---|
| Chapter pair | External, module 4 mm, 18 and 45 teeth, 20°, addendum 1 module, driver +750 rev/min | G01, G02, G03, G04 (start state of each Experiment) |
| Chapter train | 18 to 54 (module 3 mm), then 20 to 70 (module 4 mm), input +1260 rev/min | G05 |
| Chapter epicyclic train | Sun 24, planet 18, ring 60, module 2.5 mm | G06 |

### 4.4 Model dependencies and the tooth outline

Learning prerequisites and model dependencies are different things. The model graph is: G01 has none; G02 consumes G01; G03 consumes G01 (and states G02's law); G04 consumes G03 and G01; G05 consumes G01; G06 consumes G05; G07 consumes G01. It is acyclic (master A3).

**The tooth outline (finding GF-07).** A believable gear drawing needs involute flanks from G01 onward, but the involute is G02's science and G02 depends on G01. Three ways out, for the owner (OG-3):

| Option | What it means | Cost |
|---|---|---|
| A (proposed) | A display-only tooth outline in `src/shared`: a pure geometry function from numbers (base, tip and root radii, tooth count, tooth thickness angle) to a list of points. G02 owns the teaching and the tested science; a G02 test proves the shared outline's flank is G02's involute to a stated tolerance | A master-governed shared primitive (master P2: cross-topic primitives belong in `src/shared` and are governed by the master). Needs the owner's word |
| B | G01 draws pitch discs with simple tick marks for teeth, labelled as a sketch; real teeth first appear in G02 | No shared part; G01 cannot show base, tip and root circles against real teeth, which weakens LO1 |
| C | G01 owns the outline and G02 consumes it | Puts G02's curve in G01, against the starter's ownership |

### 4.5 Model API sketch, statuses and validation rules

Vocabulary of master S1 to S5. `P` inputs, `O` outputs, `Q` query result, all SI. Names are sketches, not frozen edges (the authoring protocol says candidate API edges are not frozen).

| Topic | Model ID (proposed) | Kind | Inputs `P` | Outputs `O` (and query `Q`) |
|---|---|---|---|---|
| G01 | `gear-pair` 0.1, exact | static | `module_m`, `z1`, `z2`, `mesh`, `pressureAngle_rad`, `addendumCoefficient`, `dedendumCoefficient`, `omega1_rad_s` | Pitch, base, tip and root radii; `centreDistance_m`; `signedSpeedRatio21`; `gearRatio`; `omega2_rad_s`; `circularPitch_m`; `basePitch_m`; `pitchLineSpeed_m_s`. Helpers: `canMesh(gearA, gearB)` returns a classification; `selectPair(module, centreDistance, ratio)` is a bounded search (at most 500 candidates) |
| G02 | `involute-mesh` 0.1, exact | swept, coordinate θ1 (pinion angle from pitch-point contact) | `z1`, `z2`, `module_m`, `cutterPressureAngle_rad`, `centreDistance_m` | `operatingPressureAngle_rad`; pitch point; base radii; ends of the line of action; valid interval of θ1, ends included. `Q`: contact point, direction of the common normal, wheel angle, roll angle of each flank. Pure functions `involutePoint(rb, t)` and `involuteAtRadius(rb, r)` |
| G03 | `contact-path` 0.1, exact | swept, coordinate θ1 | `module_m`, `z1`, `z2`, `pressureAngle_rad`, `addendumCoefficient1`, `addendumCoefficient2`, `omega1_rad_s` | Paths of approach and recess, their limits, path, arc, angle of action, `basePitch_m`, `contactRatio`, `continuity`, share of the cycle with two pairs, sliding speeds at first and last contact; valid interval. `Q`: position s along the line, contact point, sliding speed, number of pairs in contact |
| G04 | `interference` 0.1, exact | static | `z1`, `z2` or `mate: 'rack'`, `pressureAngle_rad`, `addendumCoefficient1`, `addendumCoefficient2`, `module_m` | `wheelTipExcess_m`, `pinionTipExcess_m`, classification `clear`, `limit` or `interference`, largest addenda, `thresholdTeeth`, `minimumPinionTeeth`, `smallestWholePair`, largest contact ratio |
| G05 | `gear-train` 0.1, exact | static | `stages[]` of `zDriver`, `zDriven`, `mesh`, `module_m`; `omegaIn_rad_s`; `reverted` | Every shaft speed, `trainValue`, `centreDistances_m[]`, reverted check. Helper `designTrain(target, zMin, zMax, reverted)`: an exhaustive search bounded at 10⁶ candidate triples, which may need a worker (master Q2); to be measured, not assumed |
| G06 | `epicyclic` 0.1, exact | static | `layout` (`sun-planet-ring` or `two-sun-compound-planet`), tooth counts, `module_m`, `constraints[]` each `{kind: 'speed', member, omega_rad_s}` or `{kind: 'lock', member, with}`, `planetCount` | Speed of every member, the table's x and y, classification `planetary`, `arm-held`, `two-inputs`, `locked` or `compound-planet` |
| G07 | `spatial-pairs` 0.1, illustrative | static | One of three small records (helical, bevel, worm) or two shaft axes | Ratio size, output speed size, the case's geometry; classification `parallel`, `intersecting` or `skew` |

No model iterates: every output is a closed form or a bounded whole-number search. No renderer, sentence or marking rule computes a gear quantity (master S3).

**Statuses and diagnostics.** The status column uses only the values of master S2. Each row is exercised by at least one fixture in `reference/fixtures.json`.

| Condition | Status | Diagnostic code | Fixture |
|---|---|---|---|
| A tooth count that is not a whole number | `invalid-input` | `z1-not-integer`, `z2-not-integer`, `teeth-not-integer`, `starts-not-integer` | G01-I1, G04-I1, G05-I1, G06-L5, G07-I3 |
| A tooth count, module or addendum that is zero or negative | `invalid-input` | `z1-out-of-range`, `module-not-positive`, `addendum-not-positive`, `starts-out-of-range` | G01-I2 to I5, G03-I1, I2, G05-I2, G07-I4 |
| Pressure angle outside 10° to 30°; shaft angle not between 0° and 180° | `invalid-input` | `pressure-angle-out-of-range`, `shaft-angle-out-of-range` | G03-I3, G04-I2, G07-I2 |
| Zero input speed | `valid`, zeros | none | G01-F4, G05-F7, G06-F7 |
| Negative input speed | `valid`, senses reversed | none | G01-F3 |
| Internal pair, ring not larger than pinion | `infeasible` | `ring-not-larger-than-pinion` | G01-I6, I7 |
| Different module or pressure angle | `infeasible` | `module-mismatch`, `pressure-angle-mismatch` | G01-I8, I9 |
| No whole tooth counts meet the request | `infeasible` | `no-integer-tooth-pair`, `no-integer-solution` | G01-F6, G05-D3 |
| Radius inside the base circle; centres inside the base circles | `infeasible` | `below-base-circle`, `centres-inside-base-circles` | G02-I1, I3 |
| Contact ratio exactly 1 (within 10⁻⁹) | `valid`, classification `limit` | `contact-ratio-at-limit` | G03-L1 |
| Contact ratio below 1 | `valid`, classification `discontinuous` | `contact-ratio-below-one` | G03-L2 |
| Tooth tip beyond the interference point, asked of G03 | `event-limited`; the affected quantities are `unsupported` with a reason | `interference-on-approach` | G03-L3 |
| The same pair, asked of G04 | `valid`, classification `interference` | `wheel-tip-interference` | G04-L2, L3 |
| Interference just reached (excess within 10⁻⁹ module) | `valid`, classification `limit` | `interference-at-limit` | G04-L1 |
| Reverted stages with different centre distances | `infeasible` | `centre-distance-mismatch` | G05-L1 |
| A closed loop of gears that cannot turn | `infeasible` | `locked-loop` | G05-L2 |
| Epicyclic train with two members locked together | `valid`, classification `locked` | `locked-train` | G06-F5 |
| Epicyclic train with fewer than two independent conditions | `underdetermined` | `needs-two-conditions` | G06-L1, L2 |
| Epicyclic conditions that contradict one another | `invalid-input` | `conditions-conflict` | G06-L3 |
| Sun, planet and ring that cannot share a centre | `infeasible` | `ring-teeth-mismatch` | G06-L4 |
| Helical centre distance below the spur value | `infeasible` | `centre-distance-too-small` | G07-I1 |
| Wheel driving the worm | `unsupported` | `wheel-driving-worm-not-modelled` | G07-I5 |

Two of these rows are real choices about master S2 and are put to the owner (OG-4): a contact ratio below 1 is returned as `valid` with a classification, because the geometry is true and only the drive is unusable; and interference is returned by G03 as `event-limited` with the affected numbers withheld, because the involute path really does end at an event.

**Proposed model domains** (wider than the control ranges, so that an imported case can be judged): tooth counts whole and from 3 to 500; module above 0 and at most 0.1 m; pressure angle 10° to 30° inclusive; addendum coefficient above 0 and at most 1.5; speeds any finite value. Nothing is clamped (master S1).

**Tolerances (master S4).** Model against fixtures: |actual − expected| ≤ atol + rtol |expected| with rtol 10⁻⁹ and atol 10⁻¹² times the natural scale (the module for lengths, the driver speed for speeds, 1 for ratios and angles). Whole-number outputs (tooth counts, numbers of solutions, classifications) must be equal. The band inside which a classification is `limit` is 10⁻⁹ relative. Graphical marking tolerance for the involute construction is not proposed here (FG-13).

### 4.6 Which topics could share one rig or one station

The Chapter 2 pattern is one bare mechanism per station, built in code, with whole machines kept out (owner decision KD-2 there). Whether Chapter 3 has stations at all, and in what style, is the owner's decision (OG-2). If it does, four rigs would serve the seven topics, in the form of the station table of [`docs/PLANT_GRAND_PLAN.md`](../../docs/PLANT_GRAND_PLAN.md):

| Rig `[New]` | Topics | Teaches, and the wrong idea it removes | The one hands-on change | New assets | Blockers |
|---|---|---|---|---|---|
| Mesh bench: the chapter pair on a bedplate, the wheel on a slide | G01, G02, G03, G04 | G01: which way and how fast ("the bigger gear turns faster"). G02: the line of push never moves ("any curve will do"). G03: where one pair hands over to the next ("teeth only roll"). G04: the tip that reaches too far ("17 teeth always") | G01: swap the wheel for a ring gear. G02: slide the wheel 1.5 mm out. G03: shorten the teeth. G04: swap in a 12-tooth pinion | Gears built in code from the tooth outline (4.4); no file | OG-2, OG-3; faculty wording |
| Change-gear board: three shafts and a rack of loose gears | G05 | The idler changes direction only ("a bigger idler slows it") | Drop an idler into the train | Reuses the gear builder | OG-2 |
| Planetary rig: sun, three planets, ring and arm, with a brake band on each member | G06 | Holding a different member gives a different ratio ("it is just the tooth ratio") | Move the brake from the ring to the arm | Reuses the gear builder; ring gear and arm are new shapes | OG-2 |
| Three shaft layouts: a helical pair, a bevel pair and a worm on one bench | G07 | The shafts decide the family ("the worm's size sets the ratio") | Swap a 1-start worm for a 3-start worm | Helical, bevel and worm shapes: the only truly spatial geometry of the chapter and its largest modelling cost | OG-2, OG-5; FG-8 |

The first rig is the efficient one: a learner who has met the chapter pair once recognises it in three later topics, as Chapter 2 reuses its four-bar and slider-crank rigs.

**Visualisation policy (master U7), proposed.** Experiment `2d-only` for all seven topics: every objective of G01 to G06 lives in one plane, and G07's Experiment uses two flat views. A Plant visit, if approved, would be `3d-primary` with a complete flat fallback built first, as in Chapter 2. G07 is the one topic where depth carries the objective, so if only one station were ever built for this chapter, the argument for it is strongest there; that is a judgement for the owner, not a finding.

### 4.7 Fit with the master's learning rules

| Master rule | How this plan meets it |
|---|---|
| L1: two to four objectives per topic, each mapped to an activity and an assessment | Tables 3 and 5 of each topic; three objectives for G02 and G07, four for the rest |
| L2: one worked and one unseen practice case for each distinct numerical method | Heading 8 of each topic names them; the cases exist as fixtures |
| L3: real learner construction where the objective is graphical | G02's involute from six tangents. No other G objective is graphical `[New; FG-13]` |
| L4: source intake | **BLOCKED** for every topic: no notes available |
| U7: one policy per surface | 4.6 |
| S1 to S5 | 4.1 (GC1), 4.5 |

### 4.8 How the numbers were checked

The reference script computes every fixture two independent ways where the physics allows, and stops with an error if any pair disagrees beyond its class.

| What | Way A | Way B (independent of A) | Class |
|---|---|---|---|
| Ratio and centre distance of a pair | Tooth counts and pitch radii | Equal velocity of the pitch point on both gears, with the centres placed in the plane; and equal tooth-passing rate in exact fractions | closed |
| An involute point | Parametric form | The unwrapped-string construction; and the polar form with the involute function | closed |
| Involute properties | Closed forms | Finite-difference tangent at right angles to the string; arc length by quadrature | fd |
| Law of gearing | Pitch point and ratio from base radii | A Newton solution of two involute flanks in contact (the two points coincide and the tangents are parallel), with the wheel angle differentiated numerically and the common normal intersected with the line of centres | contact |
| Path of contact, arc, contact ratio, sliding | Closed forms | The same numerical contact followed from the wheel's tip circle to the pinion's; sliding from the velocities of the two coincident points; and a sampled count of pairs in contact over one mesh cycle | contact; count |
| Minimum teeth | Closed form | A direct search over tooth counts, with the interference point found as the foot of a perpendicular; and the pair formula at a ratio of ten million against the rack formula | exact; fd |
| Largest addendum | Closed form | Bisection on the same geometry | closed |
| Train speeds | Product of signed ratios in exact fractions | Shaft by shaft from pitch radii and equal pitch-point velocity | closed |
| Reverted condition | Tooth sums | Centre distances from radii | exact |
| Tooth-count design | Enumerate three gears, take the fourth from the tooth sum, test the ratio | Enumerate three gears, take the fourth from the ratio, test the tooth sum | exact |
| Epicyclic speeds | The tabular method in exact fractions | The arm-relative (Willis) equation; and the velocities of the planet's two mesh points and its centre | closed |
| Epicyclic torques (extension) | Torques and powers sum to zero | Tooth forces from a free-body balance of the planet | closed |
| Bevel cone angles | Closed form | Direction of the relative angular velocity of the two shafts; and bisection on the ratio of pitch radii | closed |
| Worm speed | Starts over teeth | Axial advance of the thread, one lead per turn, against the wheel's pitch-line travel | closed |
| Helix angle | Closed form | Bisection on the centre distance | closed |
| Shaft layout | Cross product and scalar triple product | Closest approach of the two lines | exact |

`[Run]` 22 December 2026: 131 fixtures; 370 two-method comparisons (180 closed, 73 contact, 10 fd, 9 count, 98 exact), every one inside its class. Largest disagreements: closed 1.5 × 10⁻¹⁵ (limit 10⁻¹²); contact 2.2 × 10⁻¹² (limit 10⁻⁹); fd 4.3 × 10⁻⁸ (limit 10⁻⁶); count 2.2 × 10⁻⁶ (limit 10⁻⁴). Cases without a second method (a validation rule applied to an invalid input) are marked as such in the fixture's `methods`.

## 5. Build order (draft)

No effort estimate in time is given; none can be supported. Nothing here authorises a start: master Q3 places G01 after K07, and no later production topic may be implemented before its predecessor completes master Q4.

| Step | What | Depends on | Check |
|---|---|---|---|
| CG-0 | This plan, the reference script and the proposed fixtures | none | `--check` exits 0 `[Run]` |
| CG-1 | Owner and faculty decisions of section 7 | CG-0 | Recorded in the repository by the owner |
| CG-2 | Chapter SSOT for Gears, if the owner wants one, cut from section 4 | CG-1 (OG-1, OG-2, OG-7) | Document review |
| CG-3 | Tooth outline and 2D gear drawing | OG-3 | Unit: the outline's flank equals G02's involute; tip and root radii as G01's |
| CG-4 | G01: (a) topic SSOT to the template with fixtures cut from `fixtures.json`; (b) model and tests; (c) Experiment; (d) written sections; (e) station if approved | CG-1; CG-3 for (c) | Fixtures at 10⁻⁹; every state of 3.1 heading 6 reached in a test |
| CG-5 | G02, slices a to e | G01; CG-3; the construction kit of `src/shared/construction` for the involute task | As G01 |
| CG-6 | G03, slices a to e | G01, G02 | As G01, plus the classification band |
| CG-7 | G04, slices a to e | G03 | As G01; whole-number answers equal |
| CG-8 | G05, slices a to e | G01 only | As G01; search time measured |
| CG-9 | G06, slices a to e | G05 | As G01 |
| CG-10 | G07, slices a to e | G01; master queue position (after M08); FG-8 | As G01; a spatial reference check for rotation sense before any direction is shown |
| CG-11 | Chapter page and acceptance record, if the chapter follows the Chapter 2 pattern | all | As Chapter 2 |

**What the dependencies allow.** G05 needs only G01, and G06 only G05. If faculty teach trains before tooth action, G05 and G06 can be built straight after G01 without touching G02 to G04 (OG-6). G02, G03 and G04 are a strict chain. G07 stands alone and is last.

**What can start without faculty.** CG-3 and every slice (b) contain no learner wording and can be tested against the reference. Slices (a), (c), (d) and (e) carry learner wording and numbers and stay draft on screen until the faculty items close.

## 6. Changes each starter specification would need (draft)

The starters are not edited by this plan. These are the changes each would need when it is next revised; none is made here.

| Starter | Section | Change | Why |
|---|---|---|---|
| All seven | Header | Replace "Master v0.9" by the current master revision and commit | GF-06 |
| All seven | 4 | Replace "Propose 2d-only" by the policy per surface once the owner has decided on stations | GF-05, OG-2 |
| All seven | 5 | Record that the hand-check was recomputed (fixture named in GF-01) and point to the fixture set | GF-01 |
| G01 | 2 | Name the signed ratio i21 = ω2/ω1 and the separate unsigned gear ratio; write the internal centre distance in full; add the meshing condition; add tip and root radii of a ring gear | GC3, GC4; 3.1 |
| G01 | 2 | Say that G01 is a pitch-circle model and does not check tooth fouling of internal pairs | 3.1 heading 6 |
| G02 | 2 | Call the parameter the roll angle; add the pressure angle at a point, the involute function and the operating pressure angle; say that one flank pair is modelled | GC6; 3.2 |
| G02 | 3 | Add the learner construction (involute from six tangents) under master L3 | 3.2 heading 8 |
| G03 | 2 | Split the path into approach and recess; say which gear's tip sets which; add the two limits and the statuses; add the sliding-speed formula | GF-03; 3.3 |
| G03 | 5 | Replace the quotient 12/8 by a full case (G03-F1) | The starter's check exercises no geometry |
| G04 | 2 | Add the pair formula with the ratio, keep the rack formula as its limit, add the whole-pair rule, and name the symbol for the addendum coefficient | GF-04; 3.4 |
| G05 | 2 | Write the reverted condition for two modules; define the locked loop; define the design search and its bound | 3.5 |
| G06 | 2 | Add the planet speed, the condition for a common centre, the planet-spacing rule, the input shape (two conditions, each a speed or a lock) and the table layout | GF-08; 3.6 |
| G06 | 1 | Say whether torques are in scope | FG-6 |
| G07 | 2 | Restate the worm ratio as wheel speed over worm speed = starts over teeth, to match the chapter's convention; give the bevel cone-angle formula in place of "derive bevel pitch cone"; list what is left out | GF-02; 3.7 |
| G07 | 1 | Say that the topic is a demonstration and what that excludes | Catalogue tag E/R3 |

## 7. Open questions (draft)

### 7.1 For faculty

| ID | Question | Blocks |
|---|---|---|
| FG-1 | Symbols and the definition of "speed ratio" used in the notes: z or T, n or N, φ or α; driven over driver (proposed) or driver over driven | Every formula shown to learners |
| FG-2 | Tooth system: 20° full depth with dedendum 1.25 module as the default? Is 14.5° taught? Is the composite system mentioned? Which modules? | Presets; 3.3 and 3.4 tables |
| FG-3 | Contact ratio defined as path over base pitch or arc over circular pitch (the same number)? The notes' name for the arc of contact | G03 wording |
| FG-4 | The form of the minimum-teeth formula in the notes (in pinion teeth or wheel teeth; one addendum fraction or two) and whether the pinion-tip condition is taught | G04 Concepts and solved problems |
| FG-5 | Is undercut wanted beyond a sentence? Is profile shift wanted at all? | G04 scope |
| FG-6 | Epicyclic trains: are input, output and holding torques in the syllabus (G06-X1)? Is the bevel differential? How many compound layouts? Is the table or the equation the primary method? | G06 scope |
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
- Assessment items are specified by type and count, not written. Lesson text is not written.
- Nothing was built, so nothing is claimed about frame rate, code size, the cost of code-built gears, how readable a 45-tooth gear is on a phone, or whether students learn more this way.
- G07's direction of rotation and the question of driving a worm backwards are left out, not answered.
- The control ranges, the model domains, the rounding rule, the 45-minute estimate and the classification bands are proposals, not measured or approved values.
- The design positions of this plan (one pair through four topics; the speed line for epicyclic trains; the string as the way into the involute) are untested with students.

## Appendix A. Files read

`AGENTS.md`; master `SSOT.md` (P1 to P4, A1 to A3, L1 to L4, the headings of U1 to U10 with U1 and U7 in part, S1 to S5, E1, E2, Q1 to Q4, section 9); `TOPICS.md`; `topics/TOPIC_TEMPLATE.md`; `docs/PARALLEL_AUTHORING.md`; `docs/STATUS.md` (top entry); `docs/REPOSITORY_MAP.md`; `docs/PLANT_GRAND_PLAN.md` (sections 1 to 3); the seven G starters in full; `chapters/CH02-kinematics/MASTER_PLAN.md` (sections 0 to 4.1, 4.4 to 6.1, 7 to 12, appendices), `SSOT.md` (section 0), `REVIEW.md` (head), `reference/ch02_reference.py` (head) and `reference/shaper_fixtures.py`; `chapters/CH01-mechanisms-machines/MASTER_PLAN.md` (headings); `src/shared/catalogue.ts` (head). Not read: the rest of the master's section 4, `docs/LOCAL_DEVELOPMENT.md`, the Chapter 1 SSOT, the starters' `draft/PROMPT.md` files, any application source other than the one named, any test.

## Appendix B. Reproducing the numbers

```
cd chapters/CH03-gears/reference
py ch03_reference.py --check
```

Python 3.11 standard library only (`python3` on other systems). `--check` recomputes every fixture, compares it with `fixtures.json` to 10⁻¹¹ relative, reproduces `ch03_reference_output.txt` line for line, and exits 0 or 1. `--write` regenerates both files; with no argument the report is printed and nothing is written. `[Run]` 22 December 2026, Windows 11, Python 3.11.9: `--check` exited 0 on two consecutive runs.

## Appendix C. Proposed fixtures by topic

| Topic | Fixtures | Of which limiting or invalid | Identifiers |
|---|---|---|---|
| G01 | 16 | 10 | F0 to F6, I1 to I9 |
| G02 | 10 | 4 | F0 to F6, I1 to I3 |
| G03 | 11 | 6 | F0 to F4, L1 to L3, I1 to I3 |
| G04 | 43 | 5 | 32 pair cases `G04-T-*`, 4 rack cases `G04-R-*`, L1 to L5, I1, I2 |
| G05 | 16 | 6 | F0 to F7, L1, L2, D1 to D3, I1 to I3 |
| G06 | 19 | 6 | F0 to F11, L1 to L5, P1, X1 (extension) |
| G07 | 16 | 6 | A1 to A4, F0 to F5, L1, I1 to I5 |
| Total | 131 | 43 | Expected statuses: 96 `valid`, 19 `invalid-input`, 12 `infeasible`, 2 `underdetermined`, 1 `event-limited`, 1 `unsupported` |

The fixture file is a proposal. It becomes a test input only when a topic SSOT adopts it under master Q4 (T1), and it was not derived from any production model, because none exists.
