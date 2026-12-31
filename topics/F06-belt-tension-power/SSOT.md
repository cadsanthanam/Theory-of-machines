# F06 — Belt tension and power

Revision 0.3 | 24 December 2026 | Status: **draft (the Phase A specification of `docs/PARALLEL_AUTHORING.md`, written to the topic template from the chapter plan draft 1.0 and reconciled with its neighbours, with the Phase B lesson manuscript and fixture data drafted; not reviewed, not approved, authorises no code)** | Master: root `SSOT.md` revision 0.11 (16 December 2026) at baseline commit `9c3debe`; no chapter SSOT exists for this family, the chapter plan `chapters/CH05-friction-drives/MASTER_PLAN.md` (draft 1.0, non-normative) is the companion | Upstream drafts read: `topics/F01-friction-inclined-plane/SSOT.md` and `topics/F05-belt-geometry-speed-ratio/SSOT.md`, both revision 0.3 drafts on this branch, not approved | Downstream drafts read: `topics/F07-brakes-dynamometers/SSOT.md` and `topics/F08-chain-drives/SSOT.md`, both revision 0.3 drafts on branch `claude/phase-b-balancing` (read with `git show`), not approved; F08 asks nothing of F06 | Reviewer: pending

Sole topic SSOT for F06. It replaces the starter (revision 0.1-authoring). Master clauses are referred to by ID and not copied. Chapter plan rules (FN, FS, FL, FR, FB, FE, FM, FA) are proposals of a non-normative plan; this file applies them as working decisions (section 7), not as approved rules. F01's and F05's drafts are cited by their section numbers; nothing in them is approved, so every use of them here is a candidate edge (2.7). Every number in this file is `[Derived]`: it was computed by `chapters/CH05-friction-drives/reference/ch05_reference.py` (output cited as **ch:L*n***, line *n* of `ch05_reference_output.txt`) or by the topic-local script `reference/f06_reference.py` (output cited as **f06:L*n***, line *n* of `reference/f06_reference_output.txt`). Neither shares code with the application, and the topic-local script shares no code with the chapter script or with any other topic's script. No lecture notes or textbook were opened; every teaching statement and formula is `[Memory]` (recalled, checked numerically, **needs faculty review**, FF-3). Sentences in quotation marks are draft `[New]` learner wording. Where this file and the chapter plan differ, this file is the topic authority and the difference is listed in 5.5.

## 1. Learning scope and sources

### 1.1 Identity, prerequisites and dependencies

| Item | Content |
|---|---|
| Topic | F06 Belt tension and power; family Friction and drives (master A3). Chapter number and name wait on FD-1; no display number is used here. Last topic of the friction part of the family (F01 to F06) |
| Prerequisites | **F01** (as in the starter): a learning prerequisite and a candidate concept edge for the friction law at a dry contact and its three states, below the limit, at the point of slipping, sliding (F01 2.7 item 1). **F05** (as in the starter): a candidate model edge for the angle of wrap on each pulley and the belt speed (F05 2.7). Neither edge is approved; no API is frozen |
| Required prior skills (not edges) | Resolving forces along and across a direction; small angles (sin x ≈ x for small x); the exponential function and natural logarithm on a calculator; degrees to radians; power = force × speed |
| Model ownership | F06 owns model `f06-belt-tension` (section 2.7): the limiting tension ratio e^(μθ) of a perfectly flexible belt, band or rope on a pulley or drum, derived here from F01's friction law on a short piece of belt; the V-belt's effective coefficient μ / sin β; the centrifugal tension m v²; the tight and slack sides and the pulley that slips first; power; the power at a tension limit, the speed of greatest power and the speed at which no power can be sent; the initial tension and the load at which a belt slips; the feasible budget of initial tension for a load; the tension round the wrap. F07 proposes to consume the ratio (2.7) |
| Duration | About 45 minutes: an unmeasured planning figure `[New]`, the manifest's `estimatedMinutes`, to be replaced by a measured one; wave 2 shows "About 45 minutes (an estimate)" in the Overview. The title bar shows no duration, because none is approved (master U2) (5.5-F28) |
| Difficulty | intermediate (P001, P003, P101, P102 introductory to intermediate; P002, P004 to P006 and the other items intermediate), pending faculty (FF-4) |
| Status in the syllabus | Catalogue N/R2 (`TOPICS.md`), provisional; the syllabus is not approved. The plan scopes flat and V-belts on the drive of F05, with one μ on both pulleys; rope drives, creep and a μ that differs between the pulleys are out (FF-1) |
| Subsection IDs | Six canonical sections. Concepts blocks `c1` to `c6` (F06-C1 to F06-C6); Experiment activities F06-A001 to F06-A003; worked and practice problems F06-P001 to F06-P006; assessment items F06-P101 to F06-P108; figures F06-FIG1 to F06-FIG10; fixtures F06-F0 to F06-F38 |

### 1.2 Objectives

LO1 to LO4 are the plan's (6.6 heading 2). LO3 is widened by this file to the catalogue's driving task, "Determine feasible power and tension budget" (`TOPICS.md`): the range of initial tension at which a load holds within the tension limit (5.5-F6).

| ID | The learner can | Learning content | Activity | Solved problems | Assessment | Fixtures |
|---|---|---|---|---|---|---|
| LO1 | Explain why the tension ratio grows with the angle of wrap, use (T_1 − T_c)/(T_2 − T_c) = e^(μθ) at the point of slipping only, say which pulley slips first, and say whether a given pair of tensions is below the limit, at it, or impossible | C1, C2, C3 | A001 | P001 (worked); P003 (practice) | P101, P102 | F0, F1, F5, F6, F7, F18, F19, F23, F24, F26, F27, F31, F35 |
| LO2 | Calculate the power a belt can carry from its tension limit, speed, wrap and mass per metre, and the number of belts a load needs | C3, C4 | A001, A003 | P001, P002 (worked); P003, P004 (practice) | P103, P104 | F1, F2, F4, F8, F9, F11, F20, F21, F25, F28, F29 |
| LO3 | Use the initial tension to decide whether a belt slips at a given load, find the range of initial tension at which a load holds within the tension limit, and find the belt speed that gives the most power and the speed at which none can be sent | C4, C5 | A002, A003 | P002, P005 (worked); P004, P006 (practice) | P105, P106 | F2, F3, F10, F12 to F15, F22, F30, F32, F33, F36, F37, F38 |
| LO4 | Compare a V-belt with a flat belt using the effective coefficient μ / sin β | C6 | A001 (More) | P002 (worked); P004 (practice) | P107, P108 | F4, F9, F16, F17 |

The manifest's titles, which the Overview lists, are these four in the manuscript's plain words; LO3's says "see how the speed of the belt changes the power" so that it does not answer the opening guess (5.5-F40). The objectives themselves are unchanged.

Excluded content, and why (all pending FF-1): rope drives with several grooves, creep and the arc over which the belt creeps below the limit (plan 6.6 heading 10; 2.4, WD-3); a μ that differs between the two pulleys (5.5-F12); the belt's bending stiffness, its stretch under load other than in the initial-tension relation, and its strength, heat and life (FE2, FE3); toothed (timing) belts; the brake band and the rope dynamometer (F07, which consumes the ratio from here); chains (F08). They are excluded because the chapter plan places them out of scope or in another topic; none is designed here.

### 1.3 Application, question, misconceptions, scaffolds, transfer

| Item | Content |
|---|---|
| Application | The flat-belt drive of F05 (motor pulley 200 mm, machine pulley 500 mm, shafts 1.2 m apart, belt at 9.42 m/s), now loaded; the V-belt of a machine tool (plan 6.6 heading 3) |
| Driving question | "The motor is strong enough and the belt is whole, yet it squeals and the machine slows. How much power can this belt carry before it slips, and what changes that limit?" (plan 6.6 heading 3); catalogue task "Determine feasible power and tension budget" |
| Teaching values | One Overview sentence (plan R1, FL4): "The coefficients of friction, belt masses, speeds and tension limits in this topic are round numbers chosen for teaching. The tension limit is a given number, not the strength of a real belt." (FF-5, FE2, FE3) |
| Weak-learner scaffolds | One drive met throughout (F05's, wrap on the small pulley 165.6°, belt speed 9.42 m/s, μ 0.30, 0.35 kg/m, tension limit 900 N); the tight span drawn thicker than the slack span and labelled "tight" (FB1); the tension shown as the belt's thickness round the wrap; one short piece of belt drawn large with its three forces before any formula; the words "gripping tension" for T − T_c used every time (FB3); the state always in words ("holds", "on the point of slipping", "slips") and never by colour alone (U6); the ratio shown beside its limit as two bars; hint ladders of two rungs; plain word first, engineering term second (Chapter 1 X10 as working decision FD-2) |
| Transfer goal | The band of a band brake (F07) is the same short piece of belt with the drum turning under it: the ratio e^(μθ) and the tension round the wrap come from here (plan 7.4). The same idea explains a rope wrapped round a bollard or a capstan: each turn multiplies the grip `[Memory]`. A chain (F08) gives up friction and grips with teeth |

Likely misconceptions (plan 6.6 heading 4) `[Memory]`, each corrected where named:

| Tag | Wrong idea | Corrected in |
|---|---|---|
| M-a | The tight side is always e^(μθ) times the slack side | C2, A002, P005, P101, P105 feedback |
| M-b | A faster belt always carries more power | C5, A003, P002, P106 feedback |
| M-c | Tightening a belt raises its power without limit | C4, A002, P005, P006 |
| M-d | The larger pulley decides when the belt slips | C3, P001, P102 feedback |
| M-e | Centrifugal tension pulls the belt off the pulley but does not load the belt | C4, A003, P001, P103 feedback |

### 1.4 Source map and rights

| Source ID | Original file hash | Locator | Rights | Review | Answer disposition |
|---|---|---|---|---|---|
| none | none | none | n/a | **BLOCKED** | No source opened. Every numerical answer in this file is new and `[Derived]`: classification **replaced** (no source answer exists to retain or correct) |

Source intake (T0) is BLOCKED: the private lecture notes are not in the repository and no textbook was available (plan 0.4, 12). Nothing restricted is in public Git (AGENTS.md rule 5). If the notes contain different problems, notation or answers, rows are added to 5.4 and the numbers are re-run through `reference/f06_reference.py` (FF-4). The starter's hand-check (μ 0.3, wrap π, slack-side gripping tension 100 N, 10 m/s: tight about 256.633 N, power about 1566.33 W) is kept as fixture F06-F0, recomputed and correct (ch:L202; f06:L130 to L132).

## 2. Complete scientific model

### 2.1 Model specification

| Item | Specification |
|---|---|
| Identity | Model `f06-belt-tension`, version 0.1.0 (draft), owner F06. Candidate dependencies: F01's friction law (concept edge) and F05's angles of wrap and belt speed (2.7); no function is frozen. Kind `swept` (master S2): `solve` computes the tensions, the state, the power, the best and no-power speeds and the power curve of one case; `query(ψ)` gives the tension at the angle ψ round the wrap of the governing pulley, measured from the slack end |
| Geometry | Convention `F-xy-ccw-v1` (FS1). One pulley in its plane, the governing pulley of the drive (2.4 Which pulley slips first). The belt touches it over the angle of wrap θ. ψ runs round the arc from the slack end (ψ = 0, where the belt leaves a driving pulley) to the tight end (ψ = θ, where the belt runs onto it); (on a driven pulley the slack end is where the belt runs onto it); on the F05 drive the tight span is the one that runs onto the driver: F05's span 1 when the driver turns anticlockwise, its span 2 when it turns clockwise (F05 2.4 The path, 2.7; FR6). The model takes no sense of rotation: no tension depends on it (WD-8). Figures F06-FIG1, F06-FIG2 |
| Assumptions | `Idealised` (FE2): a perfectly flexible belt with no bending stiffness, of mass m per metre, running at one speed v round the pulley; one coefficient of friction μ, the same on both pulleys, the same at the point of slipping and while slipping, and the same all round the wrap (5.5-F3); dry (Coulomb) friction from F01; a V-belt touches only the two flanks of its groove; the tension limit T_max is a given number, not a strength (FE2, FE3); the **initial-tension relation** T_0 = (T_1 + T_2)/2 is **approximate**: it assumes a belt that keeps its length and stretches in proportion to its tension (FE2, FF-11). Every number is a property of that model with teaching values, not a design (FE3) |
| Inputs | Table 2.2 |
| Equations | Derivation 2.4; final expressions 2.5. One approximate relation, the initial tension, labelled approximate everywhere (FE1); the belt with its mass left out is offered only as a comparison, labelled as such |
| Outputs | Table 2.5, with per-quantity validity |
| Method | Closed form for every quantity (FM2), including the speed of greatest power, √(T_max/(3m)), so no search runs in the model (5.5-F4, WD-5). The power curve is the closed form evaluated on a fixed grid. `query(ψ)` is a closed form |
| Boundary | 2.6: no grip (zero μ or zero wrap); a belt too slack to grip at its speed; a belt whose own mass uses up the tension limit; a belt at rest; a tension pair at, below or beyond the limit; a load at exactly the slip power |
| Sampling | 2.8: query coordinate ψ in radians from 0 to θ, endpoints included; power curve on 100 intervals from 0 to √(T_max/m) |
| Verification | Independent references `ch05_reference.py` and `reference/f06_reference.py` (route A closed forms; route B an exact force balance on short belt elements marched round the wrap from the slack side with Richardson extrapolation, the slack side and the power at a limit by bisection on it, the best speed by golden-section search on its power, the no-power speed by bisection, and the initial-tension and least-tension cases by Gaussian elimination of a two-by-two system; route C a fourth-order Runge-Kutta march of dT/dψ = μ_e (T − m v²), with the slip power by bisection on it; largest disagreements in 5.2). Fixtures 5.1 |

### 2.2 Inputs of the model

All values SI inside the model (master S1). The model rejects missing, non-finite, unknown and out-of-domain values (master S2). Bounds marked `[New]` are proposals of this file, chosen to contain every case of the lesson and F07's rope with room to spare; they are test bounds, not physical limits.

| Key | Symbol | Meaning | SI unit (display) | Allowed range, inclusive | Default (the Experiment preset) |
|---|---|---|---|---|---|
| `section` | — | `flat` or `v-belt` | — | the two values | `flat` |
| `grooveAngleRad` | 2β | included angle of the V groove; present with `v-belt` only | rad (degrees) | 20° ≤ 2β ≤ 90° `[New]` | (none in the preset; 40° in A001 More) |
| `frictionCoefficient` | μ | coefficient of friction between belt and pulley | — | 0 ≤ μ ≤ 1 `[New]` | 0.30 |
| `wrapDriverRad` | θ₁ | angle of wrap on the driving pulley (F05's `wrapDriverRad`, or a problem's stated wrap) | rad (degrees) | 0 ≤ θ₁ ≤ 20π `[New]` (ten turns; F07 revision 0.3 uses at most six) | 2.89093699125366 (165.6°, F05 preset) |
| `wrapDrivenRad` | θ₂ | angle of wrap on the driven pulley; optional: absent when a problem gives one wrap only | rad (degrees) | 0 ≤ θ₂ ≤ 20π `[New]` | 3.39224831592592 (194.4°, F05 preset) |
| `beltMassPerMetre` | m | mass of the belt per metre of length | kg/m | 0 ≤ m ≤ 5 `[New]` | 0.35 |
| `beltSpeedMPerS` | v | belt speed (F05's `beltSpeedMPerS`, thin-belt basis) | m/s | 0 ≤ v ≤ 100 `[New]` | 9.42477796076938 |
| `given` | — | what fixes the tensions: `tension-limit`, `initial-tension`, `tension-pair` or `power-required` (WD-1) | — | the four values | `tension-limit` |
| `tensionLimitN` | T_max | the greatest tension allowed in the belt; required with `tension-limit`, optional with `initial-tension` and `power-required` | N | 1 ≤ T_max ≤ 100 000 `[New]` | 900 |
| `initialTensionN` | T_0 | the tension in both spans before the drive is loaded; with `initial-tension` only | N | 0 ≤ T_0 ≤ 100 000 `[New]` | (A002: 648.055935041954 or 400) |
| `loadPowerW` | P | the power the load takes; with `initial-tension` and `power-required` | W (W or kW) | 0 ≤ P ≤ 2 000 000 `[New]` | (A002: 0 to 5000 by steps) |
| `tightTensionN`, `slackTensionN` | T_1, T_2 | the two tensions in the belt; with `tension-pair` only | N | 0 < T ≤ 100 000 `[New]` | (none in the preset) |

**Cross-field constraints:** the keys present must match `given` (`f06.not-valid`); `grooveAngleRad` present exactly when `section` is `v-belt`; with `tension-pair`, T_1 ≥ T_2 (FB1), else `invalid-input` `f06.tight-below-slack`. Solver configuration: the empty record `{}` for version 0.1.0; any other value is `unsupported`. Constants of model version 0.1.0, recorded in the export assumptions, not inputs: the state band 1 × 10⁻⁹ (relative, on the ratio of the gripping tensions, on T_c against T_max, on T_0 against T_c and on T_1 against T_max), and the power-curve grid of 2.8.

### 2.3 Inputs of the Experiment presets

The Experiment uses only these committed cases of 2.2 (all with `flat`, μ = 0.30, F05's wraps 2.89093699125366 and 3.39224831592592 rad, m = 0.35 kg/m, unless the row says otherwise):

| Activity | Varied by the learner | Fixed |
|---|---|---|
| A001 | the marker (a query of ψ, not a parameter); in More, `v-belt` with 2β = 40° | `tension-limit`, T_max = 900 N, v = 9.42477796076938 m/s |
| A002 | load P = 0, 1000, 2000, 2500, 3000, 3500, 4000, 4500, 5000 W by steps; initial tension T_0 648.055935041954 or 400 N (two settings) | `initial-tension`, T_max = 900 N, v = 9.42477796076938 m/s |
| A003 | belt speed v = 5, 9.42477796076938, 15, 20, 25, 29, 30, 35, 40, 45, 50, 55 m/s by steps | `tension-limit`, T_max = 900 N |

### 2.4 Derivation `[Memory]` (SI)

**The short piece of belt (consumes F01's friction law, 2.7).** Take a piece of belt on the rim that covers a small angle dψ. Three things act on it: the tension T at its slack end and T + dT at its tight end, each along the belt; the push of the rim on it, dN, outwards from the centre; and the friction of the rim on it, along the rim. The piece moves round a circle at speed v, so the forces on it must supply the inward force its mass needs, (m r dψ) v²/r = m v² dψ. Across the belt (inwards), the two tensions each lean in by dψ/2:

  (2T + dT) sin(dψ/2) − dN = m v² dψ, so dN = (T − m v²) dψ = (T − T_c) dψ.  (1)

The rim pushes on the belt with the **gripping tension** T − T_c, not with the whole tension: part of the tension is used to carry the belt's own mass round the curve (M-e). T_c = m v² is the **centrifugal tension** (FB3). Along the belt, the difference of the end tensions is what friction supplies. By F01's law friction can be anything up to μ dN; **at the point of slipping** it is μ dN (F01 2.7 item 1; FB2):

  dT = μ dN = μ (T − T_c) dψ, so d(T − T_c)/(T − T_c) = μ dψ.  (2)

**The limiting ratio.** Integrating (2) over the whole wrap, from the slack side T_2 at ψ = 0 to the tight side T_1 at ψ = θ:

  (T_1 − T_c)/(T_2 − T_c) = e^(μθ), θ in radians, at the point of slipping.  (3)

Every small piece of wrap multiplies the gripping tension by the same factor, so the grip grows by multiplying, not adding: half the wrap gives the square root of the ratio. Below the point of slipping friction supplies less than its limit, and the ratio is smaller, set by the load (FB2; M-a). The same equation holds while a belt or band **slips steadily** over its rim, because friction is then at μ dN everywhere (a band on a turning drum, F07; 5.5-F3). The equals sign of (3) is never shown without "at the point of slipping" or, for a rim that is slipping, "or while it slips steadily" (FB2 widened), and the ratio compared is always that of the **gripping** tensions: for the preset at its limit the whole tensions are in the ratio 2.272, the gripping tensions in the ratio 2.380 (f06:L8; ch:L175).

**The tension round the wrap.** At the point of slipping, at the angle ψ from the slack end:

  T(ψ) = T_c + (T_2 − T_c) e^(μψ).  (4)

With no centrifugal tension (a still band, F07) this is T_2 e^(μψ). Below the limit the whole wrap is not needed (2.5 `wrapNeededRad`); how the tension then changes round the arc depends on creep, which this topic leaves out (WD-3).

**V-belt (FB5).** A V-belt in a groove of included angle 2β touches only the two flanks. Each flank pushes on it with dN_f at right angles to the flank; together they push outwards with 2 dN_f sin β, which takes the place of dN in (1); friction acts on both flanks, 2μ dN_f = μ dN / sin β. So (2) to (4) keep their form with μ replaced by the **effective coefficient**

  μ_e = μ / sin β.  (5)

For a 40° groove (β = 20°) μ_e is nearly three times μ (0.877 for μ = 0.30; f06:L14; ch:L186, L190). A flat belt is the case μ_e = μ. Below, μ_e stands for either.

**Which pulley slips first (FB4).** Both pulleys carry the same two tensions, and with the same μ the ratio each can hold is e^(μ_e θ) with its own wrap. The pulley with the smaller wrap reaches its limit first, so it **governs**: F06 takes θ = the smaller of θ₁ and θ₂ (F05's `wrapSmallerRad`). On an open drive that is the small pulley (preset: 165.6° holds a ratio of 2.380, the large pulley's 194.4° would hold 2.767, f06:L18, L19); on a crossed drive both wraps are equal (213.9°, ratio 3.065, f06:L20, L21). The larger pulley does not decide (M-d).

**The tight side.** Friction from the driving rim drags the belt along with the rim (F01's FR1), so on the driver the tight side is where the rim runs in under the belt, the span that runs onto it; on the driven pulley it is the span that runs off (FR6). On F05's drive this is F05's span 1 when the driver turns anticlockwise and its span 2 when the driver turns clockwise (F05 2.4 The path, 2.7).

**Rim pull and power.** The rim pull is T_1 − T_2 (the centrifugal parts cancel), and the power is

  P = (T_1 − T_2) v.  (6)

**The power at a tension limit.** With the tight side at the limit, T_1 = T_max, and the belt at the point of slipping, (3) gives T_2 = T_c + (T_max − T_c)/e^(μθ), so

  P = (T_max − m v²)(1 − e^(−μθ)) v.  (7)

For the preset: slack side 396.1 N, rim pull 503.9 N, **4.75 kW** (f06:L8; ch:L176). With the belt's mass left out the same formula gives 4.92 kW, 3.6 % too high (f06:L9; ch:L177): the error is T_c/(T_max − T_c) whatever the section, which is why the V-belt shows the same 3.6 % (f06:L17; ch:L189). A belt with T_c ≥ T_max carries nothing: its own mass already uses up the tension it may carry.

**The speed of most power and of no power.** (7) is zero at v = 0 and at v_0 = √(T_max/m), and in between it has one greatest value. Setting dP/dv = 0 gives T_max − 3 m v² = 0:

  v_best = √(T_max/(3m)), where T_c = T_max/3;  v_0 = √(T_max/m).  (8)

Both are **exact for the model** (FE2). For the preset, **10.19 kW at 29.28 m/s** and no power at **50.71 m/s** (f06:L10; ch:L178). Faster than v_best the belt carries less (M-b). A massless belt (m = 0) has no best speed: its power grows with v (f06:L136).

**Initial tension (approximate, FE2, FF-11).** Before it is loaded the belt is set up with the same tension T_0 in both spans. Under load the tight span stretches and the slack span shortens; if the belt keeps its length and stretches in proportion to its tension, the tight side gains what the slack side loses:

  T_0 = (T_1 + T_2)/2, with T_1 and T_2 the whole tensions (FB3).  (9)

This is **approximate**. Some treatments write it with the gripping tensions instead, T_0 = (T_1 + T_2)/2 − T_c; the two differ by T_c (648.1 N against 617.0 N for the preset, f06:L143) and change the slip powers by a few per cent (5.5-F5).

**When does a belt slip at a given initial tension?** With (9), T_1 = T_0 + (T_1 − T_2)/2 and T_2 = T_0 − (T_1 − T_2)/2. Putting these into (3) at the point of slipping gives the rim pull and the **slip power**:

  (T_1 − T_2) = 2 (T_0 − T_c)(e^(μθ) − 1)/(e^(μθ) + 1);  P_s = that pull × v.  (10)

A load below P_s holds; at P_s the belt is on the point of slipping; above P_s it slips (F01's three states). For the preset at T_0 = 648.1 N, P_s = 4.75 kW, the power at the limit; slackened to 500 N, 3.61 kW; to 400 N, 2.84 kW (f06:L58 to L60; ch:L183 to L185). A belt with T_0 ≤ T_c has no grip at that speed at all.

**The least tensions for a power, and the feasible budget.** A load P at speed v needs the rim pull P/v. The belt holds it with the least tensions when it is just at the point of slipping:

  T_2 = T_c + (P/v)/(e^(μθ) − 1), T_1 = T_2 + P/v, T_0 = (T_1 + T_2)/2.  (11)

That T_0 is the **least initial tension** for the load (for P > 0; with no load it is T_c itself, at which the belt has no grip, so the range is then open at that end). Tightening the belt further keeps it holding (the ratio falls) but raises T_1 = T_0 + P/(2v), which must stay within T_max. So a load holds within the limit for every initial tension from the least value of (11) to T_max − P/(2v), and for no other (WD-1). The range shrinks as the load grows and closes at the power of (7): for the preset, 3 kW holds from 420.8 N to 740.8 N of initial tension; 4.75 kW only at 648.1 N; 5 kW at none (f06:L26 to L28). This is the catalogue's "feasible power and tension budget". The number of belts for a load is the load divided by the power of one belt at its limit, rounded **up** (plan 6.6 heading 8).

**The wrap a load needs.** For tensions below the limit, the least wrap that would just hold them is

  θ_needed = ln((T_1 − T_c)/(T_2 − T_c))/μ_e.  (12)

For the preset at 3 kW and T_0 = 648.1 N it is 100.8° of the 165.6° available (f06:L44, L89).

**A pair of tensions.** Given T_1 and T_2 at a speed, the gripping ratio (T_1 − T_c)/(T_2 − T_c) below e^(μθ) means the belt holds; equal means on the point of slipping; above means the pair is **impossible** on that wrap: the belt would slip before those tensions could arise. If T_2 ≤ T_c the pair is impossible for any T_1 > T_2.

**Exact and approximate** (FE1, FE2): (1) to (8), (10) to (12) given (9) are **exact for the model**; (9) is **approximate**; the model is **idealised** (2.1 Assumptions). The power with the mass left out is a comparison, never a result.

### 2.5 Equations and outputs

Rounding of learner-facing numbers follows FM4 (forces in N to one decimal below 1000 N and to the whole newton from 1000 N; power in W to the whole watt below 1000 W and in kW to two decimals from 1000 W; angles to 0.1° in sentences and two decimals in tables; belt speed in m/s to two decimals; tension ratios to three decimals). Proposals of this file `[New]`, not FM4 rules (5.5-F9): the effective coefficient to three decimals; percentages to one decimal (as FM4 does for efficiencies); the number of belts needed, before rounding up, to three decimals.

| Output | Definition | Unit (display) | Validity |
|---|---|---|---|
| `effectiveCoefficient` μ_e | (5); μ for `flat` | — | valid |
| `governingWrapRad` θ, `governingPulley` | the smaller of θ₁ and θ₂; `driver`, `driven`, `equal` or `driver-only` (θ₂ absent) | rad (degrees); — | valid |
| `limitingRatio` | e^(μ_e θ), (3) | — | valid |
| `centrifugalTensionN` T_c | m v² | N | valid |
| `tightTensionN` T_1, `slackTensionN` T_2 | `tension-limit`: T_max and (7)'s slack side; `initial-tension`: from (9) for the load (the tensions the load would need, shown as such when the state is `slipping`); `tension-pair`: the inputs; `power-required`: (11) | N | valid; absent in `no-grip` and with `f06.slack-below-centrifugal` |
| `grippingRatio` | (T_1 − T_c)/(T_2 − T_c) | — | valid when T_2 > T_c |
| `slipState` | `holding`, `on-the-point-of-slipping`, `slipping` or `no-grip` (2.6) | — | valid |
| `rimPullN`, `powerW` | T_1 − T_2; (6) | N; W | valid; absent where the tensions are absent. With `initial-tension` in `slipping`, like the tensions, what the load would need (5.5-F29) |
| `initialTensionN` T_0 | (9) | N | valid; labelled approximate |
| `powerAtLimitW` | (7) at the case's speed | W | present when T_max is given and T_c is below it by more than the state band |
| `powerMassIgnoredW`, `massErrorPercent` | (7) with m = 0; its excess over (7) | W; % | present with `tension-limit` when the belt can carry power (T_c below T_max beyond the band and μθ > 0); otherwise absent; labelled "belt's mass left out" |
| `slipPowerW` | (10) for the case's T_0 | W | `initial-tension`; 0 in `no-grip` |
| `leastInitialTensionN`, `mostInitialTensionN` | (11)'s T_0; T_max − P/(2v) | N | `power-required` with T_max; `budgetFeasible` false only when the least exceeds the most beyond the state band of 2.2 (that is, the tight side at the least setting is above T_max by more than 1 × 10⁻⁹ of it); at the power at the limit the two are equal within the band and the range is feasible, with one setting |
| `beltsNeeded`, `beltsNeededExact` | P over `powerAtLimitW`, rounded up; before rounding | —; — | `power-required` with T_max, when `powerAtLimitW` is present and above zero; rounded up after taking off the state band (1 × 10⁻⁹ of it), and at most 1 while `budgetFeasible` is true (5.5-F30) |
| `wrapNeededRad` | (12) | rad (degrees) | valid when `slipState` is `holding` or `on-the-point-of-slipping` and P > 0; θ itself at the point of slipping |
| `bestSpeedMPerS`, `bestPowerW`, `noPowerSpeedMPerS` | (8); (7) at v_best | m/s; W; m/s | present when T_max is given and m > 0; diagnostic `f06.massless-belt` when m = 0 |
| `speedState` | `below-best`, `at-best`, `above-best`, `no-power-speed` (2.6) | — | present with `bestSpeedMPerS`; `at-best` when T_c is T_max/3 within the state band |
| `powerCurve` | (7) at the 101 speeds of 2.8 | (m/s, W) pairs | present with `bestSpeedMPerS` |
| `tightWithinLimit` | T_1 ≤ T_max (band of 2.2) | yes or no | `initial-tension` with T_max, when `slipState` is `holding` or `on-the-point-of-slipping` |
| query `tensionN`, `grippingTensionN` at ψ | (4); (4) − T_c | N | when `slipState` is `on-the-point-of-slipping`, 0 ≤ ψ ≤ θ |

No signed value is shown to the learner: tensions, pulls and powers are sizes, with the tight and slack sides named in words and by line thickness (FB1, FS4).

### 2.6 Invalid, boundary and event states (exact sentences, draft `[New]`)

**Order of evaluation in `solve`.** (i) Validate 2.2. (ii) μ_e, the governing wrap, the limiting ratio, T_c. (iii) By `given`: the tensions and their state (below). (iv) Power, rim pull, initial tension, the wrap needed. (v) With T_max and m > 0: the power at the limit, the best and no-power speeds and the power curve; with `power-required` and T_max: the budget and the number of belts. There is no branch other than `given` and `section`, no event and no iteration.

**The state of the tensions** (the band of 2.2 applies to every comparison; F01's three states, FR3):

| `given` | holding | on-the-point-of-slipping | slipping | no-grip |
|---|---|---|---|---|
| `tension-limit` | — | always (the tight side at T_max, the slack side from (3)) | — | — |
| `initial-tension` | P < P_s and T_0 > T_c | P = P_s and T_0 > T_c | P > P_s and T_0 > T_c, including a load so large that T_0 − P/(2v) ≤ T_c | T_0 ≤ T_c (or μθ = 0 and P > 0) |
| `tension-pair` | gripping ratio < e^(μθ) | equal | gripping ratio > e^(μθ), or T_2 ≤ T_c with T_1 > T_2 | T_2 ≤ T_c with T_1 = T_2 |
| `power-required` | — | always (the least tensions) | — | — |

**State sentences** (FS4; the state in words and by the ratio bar against its limit, never by colour alone, U6):

| State | Condition | Run status | Learner sentence |
|---|---|---|---|
| At the limit | `tension-limit`, valid | `valid` | "With the tight side at {T_max} N the belt is on the point of slipping. The slack side is {T_2} N and the belt carries {P}." |
| Holds | `holding` | `valid` | "The belt holds. The gripping tensions are in the ratio {ratio}; this wrap allows up to {limit}." |
| On the point of slipping | `on-the-point-of-slipping`, other `given` | `valid` | "The belt is on the point of slipping: the ratio {ratio} has reached its limit." |
| Slips | `slipping`, `initial-tension` | `valid` | "The belt slips. At this initial tension it can carry only {P_s}." |
| Slack side used up | `slipping`, `initial-tension`, T_0 − P/(2v) ≤ T_c | `valid`, diagnostic `f06.slack-below-centrifugal`; `tightTensionN`, `slackTensionN` and `grippingRatio` absent (no tensions can carry this load) | The sentence of Slips |
| Holds over the limit | `tightWithinLimit` is no | `valid` | "The belt holds, but its tight side carries {T_1} N, more than the {T_max} N allowed." |
| Impossible pair | `slipping`, `tension-pair` | `valid` | "These tensions cannot happen on this wrap: they need a ratio of {ratio}, more than the {limit} the wrap allows. The belt would slip first." |
| No grip | `no-grip` | `valid` | "At {v} m/s the belt's own mass takes {T_c} N of tension, more than the {T_0} N it was set to. It cannot grip at all." (μθ = 0: "With no friction or no wrap the belt cannot grip.") |
| Most power | `speedState` `at-best` | `valid` | "This is the best speed: the belt carries the most, {P}, when a third of the tension limit goes into carrying its own mass." |
| Faster than best | `above-best` | `valid` | "Faster than {v_best} m/s the belt carries less: its own mass uses up more of the tension." |
| No power | `no-power-speed` (T_c = T_max within the band) | `valid` | "At {v_0} m/s the belt's own mass takes all {T_max} N. It can carry nothing." |
| Budget | `power-required` with T_max, feasible | `valid` | "A {P} load holds for any initial tension from {T_0 least} N to {T_0 most} N." |
| No budget | `budgetFeasible` false | `valid` | "No initial tension works: below {T_0 least} N the belt slips, and above {T_0 most} N its tight side passes {T_max} N. Use {n} belts." |
| Mass left out | shown in More with `tension-limit` when `massErrorPercent` is present | `valid` | "With the belt's mass left out you would get {P₀}, {e} % too much." |

**Infeasible and unsupported states:**

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| Over the limit from its own mass | T_c > T_max (beyond the band), with `tension-limit` | `infeasible`, `f06.centrifugal-over-limit` | "At {v} m/s the belt's own mass would need {T_c} N, more than the {T_max} N allowed. Run it slower." |
| No grip for a required power | `power-required` with μθ = 0 and P > 0 | `infeasible`, `f06.no-grip` | "With no friction or no wrap no tension can carry a load." |
| At rest with a load | v = 0 and P > 0, with `initial-tension` or `power-required` | `unsupported`, `f06.at-rest` | "A belt that is not moving carries no power. Give it a speed." |
| Query below or beyond the limit | `query(ψ)` when `slipState` is not `on-the-point-of-slipping` | query `unsupported`, `f06.below-limit` or `f06.slipping` | Not reachable by a learner (A001 uses the limit case) |
| Query outside the wrap | ψ < 0 or ψ > θ | query `unsupported`, `f06.angle-out-of-range` | "That point is not on the belt's arc." |
| Not a run of this model | a snapshot with another topic, model, version, schema, convention or solver configuration, or an extra key | `unsupported`, `f06.unsupported-snapshot` | "This is not a run of this model." |
| Massless belt | m = 0 with T_max given | diagnostic `f06.massless-belt` on the run | "With no belt mass there is no best speed: the power rises with the speed." |

**Further rules (runtime wave 1; 5.5-F30, F31).** A query with ψ not finite is `invalid-input` `f06.not-valid`. A query of a run that is not valid returns the run's status and diagnostics. A query in `no-grip` or `slipping` is `f06.slipping`, and in `holding` `f06.below-limit`, both with "The tension round the wrap is given only when the belt is on the point of slipping." `f06.at-rest` is checked before `f06.no-grip`; it also stands for a speed so small that P/v is not a finite number, and `f06.no-grip` for a grip so slight that the least tensions are not. A mass so small that the speeds of (8) are not finite numbers gives no best or no-power speed, and no diagnostic. With `power-required` and P = 0 the state is still `on-the-point-of-slipping`, with T_1 = T_2 = T_c and no gripping ratio. An `infeasible` or `unsupported` run carries the effective coefficient, the governing pulley and wrap, the limiting ratio, T_c and, with T_max and a belt with mass, the best and no-power speeds, `speedState` and the power curve; no tensions, pull or power.

**Invalid inputs:**

| State | Condition | Status and code | Learner sentence |
|---|---|---|---|
| Outside the range | any value outside 2.2 | `invalid-input`, `f06.out-of-range`, with the field | "Choose a {quantity} from {low} to {high} {unit}." |
| Tight below slack | `tension-pair` with T_1 < T_2 | `invalid-input`, `f06.tight-below-slack` | "The tight side is the larger tension. Swap the two values." |
| Not a number, missing or unknown key | non-finite, absent or extra key; keys that do not match `given` or `section`; an unknown `given` or `section` | `invalid-input`, `f06.not-valid` | "Enter a number for {quantity}." (an imported file: "This file has a value the lab cannot use: {field}.") |

With an invalid input the previous run is labelled "Previous result" and grading and export of the current case are disabled (master U4, S3). An infeasible run is a run: it is exported with its status and reason, and the stage keeps the pulley drawn with the belt shown slack.

### 2.7 What F06 owns, what it offers, and what it consumes (candidate, not frozen)

F06 owns exactly these equations (master P2; plan FM1 "traction/tension/power; consume wrap"; FD-5 (a)):

1. The balance of a short piece of flexible belt, band or rope on a rim, (1) and (2), and the limiting ratio (3) with θ in radians, for any θ ≥ 0, one turn or several; the tension round the wrap (4).
2. The V-belt's effective coefficient (5).
3. The centrifugal tension T_c = m v², and the gripping tension T − T_c (FB3).
4. Which pulley governs (FB4) and which span is tight (FR6), on a drive F05 describes.
5. Rim pull and power (6); the power at a tension limit (7); the best and no-power speeds (8); the power with the mass left out as a comparison.

**The ratio entry (candidate, not frozen; offered to F07 in revision 0.3).** `wrapRatio({ frictionCoefficient, wrapRad })` returns `limitingRatio` = e^(μθ) with `status` and `code` (`f06.out-of-range`, `f06.not-valid`), and is the function `solve` itself uses for (3), with μ_e for its coefficient (one owner, one equation, master P2). It takes exactly those two keys and returns `status`, `code` (null when valid), `diagnostics` (empty when valid; otherwise one entry naming the field) and, when valid, `limitingRatio`; a refusal is `invalid-input`. Domain `[New]`: 0 ≤ coefficient ≤ 6 (to hold μ_e of the narrowest groove of 2.2) and 0 ≤ θ ≤ 20π. The tension at ψ from the slack end is T_2 times `wrapRatio` at ψ, plus nothing when m v² = 0. F07's band and rope need no other call (fixture F35).
6. The initial-tension relation (9), labelled approximate; the slip power (10); the least tensions and the budget of initial tension (11); the number of belts; the wrap needed (12); the state of a load or of a pair of tensions.

What F06 offers downstream (candidate edges, each to be approved at the start of the consumer's cycle, master Q3):

| To | What | From F06 | Note |
|---|---|---|---|
| F07 (draft revision 0.3 on `claude/phase-b-balancing`; its 2.7 and FD-5 (a)) | The limiting ratio T_1/T_2 = e^(μθ), θ in radians, for any θ > 0 including several turns of a rope (f06:L147; its band and rope cases, f06:L285 to L287), with **no centrifugal tension** (m = 0 or v = 0: a still band); the tension at ψ from the slack end, T_2 e^(μψ) (4); the same relation while the band **slips steadily** on a turning drum, with the one μ of the model (5.5-F3); the entry `wrapRatio` | items 1, 3 | Everything F07's 2.7 asks for is here. F07 revision 0.3 checked F06 revision 0.2, whose wrap domain was 12π, and so limits its rope to six turns (its WD-7, 5.5-F23); this file's domain is ten (5.5-F27). F06 does not own the band brake's lever, its senses, the rope dynamometer or the coefficient inferred from two rope readings (F07). The words "at the point of slipping" (FB2) become "at the point of slipping, or while it slips steadily" for a band on a turning drum (5.5-F3). F07's findings 5.5-F10 (owner F06, not F05) and 5.5-F22 (F06 had no specification) are answered by this file |
| F08 (draft revision 0.3 on `claude/phase-b-balancing`, searched for F06) | Nothing. F08 names F06 only in its transfer goal, as a drive that grips by friction | — | No edge |
| Any belt topic of a later chapter | The power at a limit and the number of belts | item 5 | None proposed |

F06 consumes (candidate edges, FM1):

| From | What | F06 uses it for | Gap found (5.5) |
|---|---|---|---|
| F01 (draft revision 0.3) | Item 1 of F01 2.7, as a concept: friction at a dry contact supplies what balance needs up to μN, equals μN at the point of slipping, and acts against the way the body slips or is about to slip (FR1); the three named states (FR3). F01's own table names F06 as taking item 1 as a concept and not the ratio | (2), the tight side, the state of a load (2.6) | F01 has μ_s and μ_k and, since its revision 0.3, says that a consumer's one μ is the special case μ_s = μ_k = μ, which F06 takes (5.5-F3). F06 imports no F01 function: the law enters as one step of the derivation |
| F05 (draft revision 0.3) | `wrapDriverRad`, `wrapDrivenRad`, `wrapSmallerRad` and `smallerWrapPulley`; `beltSpeedMPerS` (thin-belt basis, the driver's surface speed: F05 takes its whole given slip at the driven pulley, so F06 does not apply it again); the drive kind; the running order of the spans (span 1 runs onto an anticlockwise driver, span 2 onto a clockwise one) (F05 2.4, 2.5, 2.7) | θ₁, θ₂, v in 2.2; the governing pulley; the tight span | F05 offers the belt speed on the thin-belt basis and also on the belt's centre line: for its 5 mm belt T_c is 32.7 N instead of 31.1 N and the power 4.86 kW instead of 4.75 kW (f06:L7, L8, L24; 5.5-F13). F05 confirms this use (its 5.5-F20) and leaves FB4 to F06, as here. F06 does not use F05's `beltGeometry`, which is F08's |

F06 does **not** own: the friction law (F01); the wraps, lengths and speed ratio (F05); brakes, the rope dynamometer and the band's lever (F07); chains (F08); creep, belt strength, heat and life (out of scope).

Candidate public API (logical names under master S2; nothing frozen): `validate(rawSI)`, `solve(snapshot)`, `query(run, ψSI)` and the ratio entry `wrapRatio` above. Snapshot: topicId `F06`, modelId `f06-belt-tension`, modelVersion `0.1.0`, schemaVersion 1, conventionId `F-xy-ccw-v1`, solverConfig `{}`.

### 2.8 Sampling, cursor and query policy

| Item | Policy |
|---|---|
| Query coordinate | Angle ψ round the governing pulley's arc from the slack end, in radians, [0, θ], endpoints included (f06:L156 to L162). Every displayed or exported tension round the wrap is an exact closed-form query |
| Runs off the limit | Below the limit and when slipping, every query is `unsupported` (2.6); the wrap view then shows the two spans' tensions and the wrap needed as a shaded arc from the slack end, labelled "wrap the load needs" |
| Power curve | 100 equal intervals of speed from 0 to v_0 = √(T_max/m), both ends included (preset: steps of 0.507 m/s, f06:L74), computed by `solve`; the best speed is marked from `bestSpeedMPerS`, not read off the grid |
| Display | The wrap view draws the belt's thickness in proportion to the query's tension (plan section 5, shared with F07); the A003 plot draws `powerCurve` and the current case's point; nothing is interpolated or computed by the renderer (master U7) |
| Cursor | The marker of A001 is the cursor, not a parameter (master S3); it moves by drag or by steps of 1/100 of θ, with exact entry in More. A new committed case resets it to the slack end |
| Export grid | 100 equal intervals of ψ from 0 to θ, both ends included (preset: 0.0289 rad, f06:L163), plus the cursor row; the power curve as its own table |
| Convergence | No numerical method runs in the model. In the reference, the element march and the Runge-Kutta march agree with the closed form to 2.6 × 10⁻¹⁰ and 7.4 × 10⁻¹⁴ (5.2) |

## 3. Teaching content and experiment design

### 3.1 Overview (route `intro`)

- **Application and question.** The loaded belt drive of F05 and the driving question (1.3). Figure F06-FIG1 (original, procedural): the F05 drive, the tight span drawn thicker and labelled "tight", the slack span labelled "slack", the motor pulley labelled "driver".
- **Prerequisite refresher.** Three sentences and two links: "On a ramp, friction holds a crate up to μ times the push between the surfaces, and no more; at that limit the crate is on the point of slipping. In Belt geometry you found how much of each pulley the belt covers: 165.6° of the small one. Here those two ideas meet."
- **Outcomes.** The four objectives of 1.2 in learner words. **Effort.** "About 45 minutes (an estimate)", a planning figure `[New]`, until a measured one exists (1.1).
- **Teaching values.** The sentences of 1.3.
- **Primary action.** Start experiment; secondary link: Concepts.

### 3.2 Concepts (route `concepts`), in dependency order

Each block: key statement (draft `[New]` wording of `[Memory]` content), figure, misconception corrected, prediction prompt. Every figure is a still of the Experiment or a drawing in the same style (original, procedural, no textbook figure). Numbers are the preset's.

| ID | Block | Key statement | Figure | Misconception | Prediction prompt (optional, unmarked) |
|---|---|---|---|---|---|
| F06-C1 | A short piece of belt | "Look at a tiny piece of belt on the rim. Its two ends are pulled by the belt on either side, a little harder at the tight end. The rim pushes it outwards, and friction from the rim makes up the difference between the two pulls. At most, friction is μ times the push." (2.4 (1), (2)) | F06-FIG2: one piece drawn large, with T, T + dT, the rim's push and friction; the three do not cancel, the difference turning the moving piece (f06:L297) | — | "Which end of the piece is pulled harder?" |
| F06-C1 (tight side) | Which side is tight | "The driving pulley drags the belt round with it, so the straight part running onto the driver is the tight side and the part running off it is slack. Reverse the motor and the two swap." (2.4 The tight side; FR6) | F06-FIG1 | Reversing the motor does not move the tight side | Quick check: "The motor on the left turns clockwise. Which straight part is tight?" (the lower one) |
| F06-C2 | Wrap multiplies grip | "Each bit of wrap lets the gripping tension grow by the same factor, so the factors multiply. At the point of slipping the gripping tensions are in the ratio e^(μθ), with θ in radians. Over the preset's 165.6° with μ = 0.30 the gripping tension can grow 2.380 times, and no more. Below that point the ratio is smaller, and the load sets it. The same ratio holds while a band slips steadily on a turning drum. A pair of tensions is judged by its gripping ratio against this limiting ratio: below it the belt holds, equal it is on the point of slipping, above it the pair is impossible." (f06:L7, L32 to L38, L292, L293; ch:L175) | F06-FIG3: the belt's thickness growing round the wrap, with the tension at 0°, 90° and 165.6° | M-a | "Double the wrap: does the ratio double?" |
| F06-C3 | Which pulley slips first | "Both pulleys carry the same two tensions. The one with less wrap can hold the smaller ratio, so it slips first. With the same friction on both, on an open drive that is the small pulley: 165.6° holds 2.380; the large pulley's 194.4° could hold 2.767." (f06:L18, L19) | F06-FIG6: the drive with both wraps shaded and their limits | M-d | "Which pulley will the belt slip on first?" |
| F06-C4 | The belt's own mass and the initial tension | "A moving belt needs some tension just to carry itself round the pulley: T_c = m v², 31.1 N for the preset. That part does not press on the rim, so only T − T_c grips. The belt is set up with a tension T_0 in both spans; the load takes from the slack side what it adds to the tight side, roughly, so T_0 = (T_1 + T_2)/2 (approximate). At the limit the preset has 900.0 N and 396.1 N, a rim pull of 503.9 N, and carries 4.75 kW. Leave out the belt's mass and you would wrongly get 4.92 kW. A load holds from the least tension that grips, T_c + (P/(2v))(e^(μθ) + 1)/(e^(μθ) − 1), up to T_max − P/(2v): 420.8 N to 740.8 N for 3 kW." (f06:L7 to L9, L26, L294; ch:L175 to L177) | F06-FIG4: the two tensions as bars, each split into T_c and the gripping part | M-c, M-e | "Does a heavier belt grip better or worse at speed?" |
| F06-C5 | Too fast is worse | "The power is (T_max − m v²)(1 − e^(−μθ)) v. Speed helps, but the belt's mass takes more of the tension the faster it goes. The preset carries the most, 10.19 kW, at 29.28 m/s, where a third of the 900 N goes into carrying the belt; at 50.71 m/s it carries nothing. This is with the tight side kept at its limit at every speed, which means re-tensioning: T_0 is 648.1 N at 9.42 m/s and 726.0 N at 29.28 m/s." (f06:L10, L296; ch:L178) | F06-FIG5: power against speed with the peak and the zero marked | M-b | "Does a belt always carry more if it runs faster?" |
| F06-C6 | A V-belt grips harder | "A V-belt is wedged into its groove and pushes on both sides. The same pull presses it on the pulley harder, so it behaves as if μ were μ / sin β, where 2β is the groove angle. With a 40° groove μ = 0.30 becomes 0.877, and the same wrap allows a ratio of 12.626 instead of 2.380. The same belt limit then gives 7.54 kW instead of 4.75 kW." (f06:L7, L8, L14 to L16; ch:L186 to L188) | F06-FIG7: the V-belt in its groove with the two flank pushes | — | "Why does a V-belt drive need less initial tension?" |

### 3.3 Experiment (route `experiment`)

One mode with an optional, unmarked guess (Chapter 1 SSOT X5, adopted as working decision FD-2). Controls: at most five of Play (where something moves), the activity's handle or action, Reset this, More, Next (X1, V2); the activity choice is one selector (A001 Follow the tension, A002 Load the belt, A003 Run it faster) and is outside the five-control count, as in F01 to F05. Entry (FA4; plan 6.6 heading 7): the small pulley with the belt wrapped on it, the tight and slack spans labelled, no numbers, one instruction sentence; justified value on entry: none. No Plant visit (FN2, FD-3). Policy `2d-only` (4).

| # | Activity | Instruction | Handle and action (controls) | Observation (from the model) | More |
|---|---|---|---|---|---|
| 1 (F06-A001) | Follow the tension round the pulley | "Move the marker along the belt from the slack side to the tight side." | The marker on the wrapped belt (drag or steps); Reset this; More. Next is in the activity selector row | "Each bit of wrap multiplies the grip. Over 165.6° the gripping tension can grow 2.38 times, and no more." (the plan's sentence with "gripping" added, 5.5-F18; f06:L32 to L38) The tension at the marker is printed: 396.1 N at 0°, 615.8 N at 90°, 900.0 N at 165.6° | The short piece of belt and its forces; e^(μθ) and (4); the tension table at 30° steps (f06:L32 to L38); the V-belt with a 40° groove: ratio 12.626, slack side 99.9 N, 7.54 kW (f06:L14 to L16) |
| 2 (F06-A002) | Load the belt | "Raise the load until the belt slips. Then slacken the belt and try again." | Load by steps (0 to 5000 W); initial tension, two settings (648.1 N and 400 N); Reset this; More; Next | "At 648.1 N of initial tension the belt slips at 4.75 kW. Slackened to 400 N it slips at 2.84 kW." (plan; f06:L58, L60; ch:L183, L185) Each step: the state sentence of 2.6 | Tight and slack tensions as the load rises (f06:L40 to L57); the ratio bar against its limit (1.695 of 2.380 at 3 kW, f06:L44; ch:L182); the wrap the load needs (100.8° at 3 kW); the budget at 3 kW, 420.8 N to 740.8 N (f06:L26) |
| 3 (F06-A003) | Run it faster | "Raise the belt speed and find where the belt carries the most power." | Belt speed by steps (5 to 55 m/s); a hold mark keeps the greatest power found; Reset this; More; Next | "With its tight side kept at 900 N, the belt carries most, 10.19 kW, at 29.28 m/s. Faster than that, its own mass uses up the tension." The starting state says that the initial tension is set again at every speed, 648.1 N at 9.42 m/s and 726.0 N at the best speed (f06:L296) (plan, with the speed to FM4's two decimals; f06:L10, L67; ch:L178) At 55 m/s: the over-the-limit sentence of 2.6 | The power curve (f06:L62 to L74); T_c = T_max/3 = 300.0 N at the peak; no power at 50.71 m/s; the best speed exactly, 29.28 m/s, from (8) |

Task contract:

| ID | Objective | Starting state | Meaningful action and completion (X6) | Feedback | Transfer |
|---|---|---|---|---|---|
| F06-A001 | LO1, LO2 | Preset at its limit, marker at the slack end (the entry) | Explored after the marker has reached the tight end once; no score (X7) | The tension at the marker; the observation sentence | P001, P003, P101, P102 |
| F06-A002 | LO3 | Preset, T_0 = 648.1 N, load 0 W | Explored after the belt has slipped at both settings | The state sentence at each step; the observation sentence | P005, P006, P105 |
| F06-A003 | LO2, LO3 | Preset at 9.42 m/s | Explored after a speed beyond the best has been tried and the hold mark set | The observation sentence; the over-the-limit sentence at 55 m/s | P002, P004, P106 |

Arrows and marks (FA1 to FA3): in F06-FIG2 and in A001's More, the three forces on the short piece are drawn at one scale with a bar marked "10 N" `[New]`; the rim's push is a normal force N and friction a friction arrow in FA2's styles. Tension is shown by the belt's thickness, proportional to T, with a key bar drawn at the thickness that stands for 500 N `[New]` (a printed "N per mm" would hold at one rendered size only), and the tight span labelled (FB1). Colours are U3 tokens, never the only cue. The guess, where offered, is a choice before the action ("more", "less", "the same"; "the small pulley", "the large pulley"), never marked (X5).

### 3.4 Solved problems (route `solve`)

Distinct numerical methods taught, each with at least one worked and one unseen practice case (master L2):

| Method | Worked | Practice |
|---|---|---|
| M1 The limiting ratio, the governing pulley, the tensions and power at a limit, and the least tensions for a power | P001 | P003 |
| M2 The best and no-power speeds; the number of belts | P002 (a), (c) | P004 (b), (c) |
| M3 The initial tension: holds or slips, the slip power and the budget | P005 | P006 |
| M4 The V-belt's effective coefficient | P002 (b) | P004 (a) |

Mapping to the chapter plan's case names: P001 = plan F06-W1, P002 = F06-W2, P003 = F06-P1, P004 = F06-P2. P005 and P006 are new in this file; P001 adds the governing pulley and the mass left out, P004 adds the no-power speed. All are `[New]` cases: source disposition **replaced**, no source. Each worked case shows given and unknown, the pulley drawn with its tight and slack sides, the principle, substitutions with units, the result with its label (exact or approximate) and its meaning, revealed step by step. Each practice case has an empty first answer, Check, a two-rung hint, retry and the full solution on request (master U8); a revealed solution does not count as mastery. P001 opens A001, P002 opens A003, P005 opens A002; the others have no lab link (FD-2). The manuscript gives each of the three the line "Open this case in the lab" (`/#/lab/F06/experiment`, with the preset named in a comment). Answers are checked with the rule of 3.6.

**F06-P001 (worked; M1).** The belt drive of Belt geometry (pulleys 200 and 500 mm, shafts 1.2 m apart, belt at 9.42 m/s) uses a flat belt of 0.35 kg/m with μ = 0.30 on both pulleys. The belt may carry at most 900 N. (a) Which pulley slips first? (b) Find the centrifugal tension and the slack-side tension when the tight side is at its limit. (c) What power can the belt carry, and what initial tension goes with it? (d) What would you get with the belt's mass left out?
1. Wraps from Belt geometry: small pulley 165.6° = 2.891 rad, large 194.4° = 3.392 rad. Limits e^(0.30 × 2.891) = **2.380** (2.3804) and e^(0.30 × 3.392) = 2.767: the **small pulley** slips first, so it governs.
2. T_c = m v² = 0.35 × 9.42² = **31.1 N**.
3. At the point of slipping (T_1 − T_c)/(T_2 − T_c) = 2.380: T_2 = 31.1 + (900 − 31.1)/2.3804 = **396.1 N**. (The whole tensions are in the ratio 2.272: compare gripping tensions, not whole ones.)
4. Rim pull 900.0 − 396.1 = 503.9 N; P = 503.9 × 9.42 = **4.75 kW**. Initial tension (900.000 + 396.112)/2 = 648.056, that is **648.1 N** (approximate).
5. Mass left out: T_2 = 900/2.3804 = 378.1 N, P = (900 − 378.1) × 9.42 = 4.92 kW, **3.6 % too high**.
(ch:L174 to L177; f06:L6 to L9, L18, L19.)

**F06-P002 (worked; M2, M4).** The same belt, restated in full for the learner. (a) At what speed does it carry the most power, how much, and at what speed can it carry nothing? (b) A V-belt of the same mass and limit runs in a 40° groove on the same wrap at 9.42 m/s. Find its effective coefficient, its ratio, its slack side and its power. (c) A machine needs 20 kW at 9.42 m/s: how many flat belts, and how many V-belts? The belts run side by side and share the load equally.
1. dP/dv = 0 gives T_max = 3 m v²: v = √(900/(3 × 0.35)) = **29.28 m/s**; there T_c = 300.0 N, a third of the limit. P = (900 − 300)(1 − 1/2.380) × 29.28 = **10.19 kW** (exact for the model).
2. No power when m v² = T_max: v = √(900/0.35) = **50.71 m/s**.
3. V-belt: β = 20°, μ_e = 0.30/sin 20° = 0.87714, that is **0.877**; ratio e^(0.87714 × 2.89094) = **12.626**.
4. T_2 = 31.1 + 868.9/12.626 = **99.9 N**; rim pull 900.0 − 99.9 = 800.1 N; P = 800.1 × 9.42 = **7.54 kW**, 1.59 times the flat belt's.
5. Belts: 20/4.749 = 4.211, so **5** flat belts; 20/7.541 = 2.652, so **3** V-belts.
(ch:L178, L186 to L188, L190; f06:L10, L14 to L16, L262.)

**F06-P003 (practice; M1).** A flat belt must carry 7.5 kW at 15 m/s; μ = 0.25; wrap 160°; 0.5 kg per metre. Find the limiting ratio, the centrifugal tension, and the least tight-side, slack-side and initial tensions that will carry the load.
Hints: (1) "Rim pull = P/v. At the least tensions the belt is just on the point of slipping." (2) "T_2 − T_c = rim pull/(e^(μθ) − 1)."
Solution: ratio e^(0.25 × 2.792527) = 2.00999, that is **2.010**; T_c **112.5 N**; rim pull 500.0 N; slack side 112.5 + 500.0/1.00999 = **607.6 N**; tight side 607.6 + 500.0 = 1107.6, that is **1108 N**; initial tension (1107.6 + 607.6)/2 = **857.6 N** (approximate) (ch:L192 to L194; f06:L79, L80).

**F06-P004 (practice; M4, M2).** V-belts in grooves of 38°, μ = 0.28, wrap 150°, 0.40 kg/m, 20 m/s, each belt limited to 1.2 kN. (a) Find the effective coefficient, the ratio, the centrifugal tension, the slack side and the power one belt can carry. (b) How many belts are needed for 40 kW? (c) At what speed would one belt carry the most power, how much, and at what speed none?
Hints: (1) "μ_e = μ/sin β with β half the groove angle." (2) "Number of belts = load ÷ one belt's power, rounded up."
Solution: (a) μ_e 0.860035, that is **0.860**; ratio **9.503**; T_c **160.0 N**; slack side **269.4 N**; **18.61 kW** per belt (21.47 kW with the mass left out, 15.4 % too high). (b) 40/18.61 = 2.149: **3 belts**. (c) **31.62 m/s**, **22.64 kW**; none at **54.77 m/s** (ch:L195 to L200; f06:L82 to L87).

**F06-P005 (worked, new; M3).** The preset belt (P001; restated in full for the learner, with μ = 0.30) is set up with an initial tension of 648.1 N and drives a 3 kW load. (a) Does it hold, and how much of the wrap does it need? (b) The belt stretches in service and its initial tension falls to 400 N. Does it still hold 3 kW? At what load does it slip? (c) What range of initial tension carries 3 kW without the tight side passing 900 N?
1. Rim pull 3000/9.425 = 318.3 N (the speed is 9.425 m/s). With (9): T_1 = 648.056 + 159.155 = 807.211, so **807.2 N**, T_2 = 648.056 − 159.155 = 488.901, so **488.9 N**.
2. Gripping ratio (807.211 − 31.089)/(488.901 − 31.089) = **1.695**, below the limit **2.380**: the belt **holds**. The least wrap that would hold this is ln(1.6953)/0.30 = 1.7595 rad = **100.8°** of the 165.6° available.
3. At 400 N: T_1 = 559.2 N, T_2 = 240.8 N, gripping ratio **2.518**, above 2.380: the belt **slips**. By (10) it slips at 2 × (400 − 31.089) × 1.3804/3.3804 × 9.425 = **2.84 kW**.
4. Least initial tension for 3 kW, by (11): T_2 = 31.089 + 318.310/1.3804 = 261.68, T_1 = 261.68 + 318.31 = 579.99, T_0 = (579.99 + 261.68)/2 = **420.8 N**; most, 900 − 159.2 = **740.8 N**. So 3 kW holds for any initial tension from 420.8 N to 740.8 N: the preset's 648.1 N is inside, 400 N is not.
(ch:L182, L185; f06:L26, L44, L53, L60, L89, L90.)

**F06-P006 (practice, new; M3, M2).** A flat belt with μ = 0.35 and a wrap of 170° runs at 12 m/s; it has a mass of 0.25 kg per metre and may carry 800 N. It is set up with 500 N of initial tension and drives 2.5 kW. (a) Find the tight and slack sides; does it hold? (b) At what load would it slip at this initial tension? (c) At what speed could it carry the most power at its limit, and how much? (d) Over what range of initial tension does it carry 2.5 kW without passing 800 N?
Hints: (1) "T_1 and T_2 are T_0 ± (rim pull)/2. Compare (T_1 − T_c)/(T_2 − T_c) with e^(μθ)." (2) "Slip power = 2(T_0 − T_c)(e^(μθ) − 1)/(e^(μθ) + 1) × v. For (d), the least setting is at the point of slipping; the most puts the tight side at 800 N."
Solution: (a) T_1 **604.2 N**, T_2 **395.8 N**; gripping ratio **1.579** below the limit **2.825**: holds (it needs 74.8° of wrap). (b) **5.31 kW** (tight 721.4 N, within 800 N). (c) **32.66 m/s**, **11.25 kW**; none at 56.57 m/s. (d) Least 36.0 + 104.167 × 3.82489/1.82489 = **254.3 N**; most 800 − 104.2 = **695.8 N** (slips 218.3 N with T_c left out, 591.7 N with the whole rim pull taken) (f06:L93 to L96, L298).

**Learner text.** The exact learner wording of 3.1 to 3.7, with the content block IDs `F06-intro.*`, `F06-C1` to `F06-C6`, `F06-experiment.entry`, `F06-A001` to `F06-A003`, `F06-P001` to `F06-P006`, `F06-assessment.rules`, `F06-P101` to `F06-P108` and `F06-summary.*`, is in `draft/content.md` (content version 0.1-draft, against this revision). This file stays the authority for the science, the states and the tolerances.

### 3.5 Assessment (route `assessment`)

Two unseen items per objective, not shown in Solved problems; one at a time with a question navigator; Check, a two-rung hint on request, free retry, feedback for the common slip; no initial disclosure; after a correct answer the short solution line appears (master L1, U8). The items are fixed (no seeded generator in this revision; rotation of parameter sets is left to faculty, FF-15). No item depends on the current Experiment case. Answers are computed by `reference/f06_reference.py`; item wording is draft `[New]`.

| ID | LO | Learner wording (given and ask) | Accepted answer (rule 3.6) | Hints | Feedback on the common slip |
|---|---|---|---|---|---|
| F06-P101 | LO1 | "A flat belt (μ = 0.30, wrap 160°, 0.2 kg/m) runs at 10 m/s. For each pair of tensions say whether the belt holds, is on the point of slipping, or the pair is impossible: (a) 600 N and 300 N; (b) 650 N and 290 N." | (a) holds (gripping ratio 2.071, limit 2.311); (b) impossible (2.333 above 2.311) (f06:L99 to L101) | (1) "T_c = m v² = 20 N. Compare (T_1 − T_c)/(T_2 − T_c), not T_1/T_2." (2) "The limit is e^(μθ) with θ in radians." | If (b) "holds": "650/290 = 2.241 is the ratio of the whole tensions. The gripping tensions, 630 N and 270 N, are in the ratio 2.333, more than the 2.311 the wrap allows." (f06:L102) |
| F06-P102 | LO1 | "An open drive: the belt wraps 158° of the small pulley and 202° of the large one, μ = 0.25 on both. Which pulley slips first, and what is the largest ratio of gripping tensions the drive can hold?" | The small pulley; 1.993 (f06:L104) | (1) "Each pulley can hold e^(μθ) with its own wrap." (2) "The one with the smaller limit slips first." | If "the large pulley" or 2.414: "The large pulley could hold 2.414, but the small one slips first at 1.993." If about 1.4 × 10¹⁷: "Put the wrap in radians: 158° = 2.758 rad." (f06:L104, L105, L246) |
| F06-P103 | LO2 | "A flat belt (μ = 0.25, wrap 170°, 0.4 kg/m) runs at 15 m/s and may carry at most 1000 N. What power can it carry?" | 7.15 kW (f06:L108) | (1) "T_c = m v². At the limit T_2 = T_c + (T_max − T_c)/e^(μθ)." (2) "P = (T_1 − T_2) v." | If 7.86 kW: "You left out the belt's mass: T_c = 90 N does not grip. That answer is 9.9 % too high." If 13.65 kW (all of T_max − T_c taken as rim pull): "The slack side grips with some tension too: find T_2 from the ratio first." (f06:L107, L109, L274) |
| F06-P104 | LO2 | "One flat belt (μ = 0.30, wrap 165°, 0.3 kg/m, 12 m/s) may carry at most 1500 N. (a) What power can one belt carry? (b) How many such belts, side by side and sharing the load equally, are needed for 12 kW?" | (a) 10.11 kW; (b) 2 belts (f06:L110, L112) | (1) "Find one belt's power at its limit first." (2) "Belts = 12 kW ÷ one belt's power, rounded up." | If (a) 10.41 kW: "Include the centrifugal tension m v²: that part of the tension does not grip." If (b) 1: "1.187 belts means one is not enough: round up." (f06:L113) |
| F06-P105 | LO3 | "A flat belt (μ = 0.30, wrap 160°, 0.3 kg/m, 10 m/s) is set up with 450 N of initial tension. (a) Does it hold a 3 kW load? (b) At what load does it slip? (c) The belt may carry at most 700 N. Over what range of initial tension does it carry 3 kW?" | (a) holds (tight 600 N, slack 300 N, gripping ratio 2.111, limit 2.311); (b) 3.33 kW; (c) 408.8 N to 550.0 N (f06:L114, L115, L299) | (1) "T_1 = T_0 + P/(2v), T_2 = T_0 − P/(2v)." (2) "Slip power = 2(T_0 − T_c)(e^(μθ) − 1)/(e^(μθ) + 1) × v." | If (b) 3.56 kW: "Take T_c = m v² off the initial tension: only T_0 − T_c grips." If (c) 378.8 N: "Add T_c: only the tension above T_c grips." If 400.0 N: "Only half the rim pull is added to T_0 on the tight side." (f06:L116, L300) |
| F06-P106 | LO3 | "A flat belt (μ = 0.30, wrap 170°, 0.5 kg/m) may carry at most 1200 N. At what speed does it carry the most power, and how much?" | 28.28 m/s; 13.34 kW (f06:L117) | (1) "The most power comes when T_c = T_max/3." (2) "v = √(T_max/(3m))." | If 34.64 m/s: "At the best speed T_c is a third of the limit, not a half." If 48.99 m/s: "That is the speed at which the belt carries nothing." (f06:L117, L118) |
| F06-P107 | LO4 | "A V-belt runs in a groove of 40°, μ = 0.25, wrap 150°. Find its effective coefficient and its limiting ratio. How many times is that the limiting ratio of a flat belt with the same μ and wrap?" | 0.731; 6.778 against 1.924, 3.522 times (f06:L120) | (1) "β is half the groove angle: 20°." (2) "μ_e = μ/sin β; ratio e^(μ_e θ)." | If 0.389: "Use half the groove angle: sin 20°, not sin 40°." If 0.266: "Divide by sin β, not cos β." (f06:L121) |
| F06-P108 | LO4 | "V-belts in 36° grooves (μ = 0.30, wrap 160°, 0.25 kg/m, 18 m/s) may each carry 700 N. How much power can one belt carry, and how many are needed for 25 kW?" | 10.40 kW per belt; 3 belts (2.404) (f06:L124, L126) | (1) "μ_e = 0.30/sin 18°." (2) "One belt at its limit, then round the number of belts up." | If 2 belts: "2.404 belts: two are not enough. Round up." If 11.76 kW: "Include T_c = 81 N." (f06:L123, L125, L127) |

### 3.6 Answer rule and tolerances (Solved problems and Assessment)

A numerical answer is accepted when |answer − expected| ≤ atol + rtol·|expected| (master S4 form), with the answer entered in the unit printed beside the field. Proposed values `[New]`, pending FF-15:

| Quantity | atol | rtol | Accepts | Rejects (examples) |
|---|---|---|---|---|
| tension or force | 0.5 N | 0.002 | 396.1 N; 396 N | 378.1 N for 396.1 N (P001 with the mass left out) |
| power | 5 W (0.005 kW in a box that asks for kW) | 0.005 | 7.15 kW; 7.149 kW; 7.13 kW | 7.86 kW (P103); 10.41 kW (P104); 3.56 kW (P105); 11.76 kW (P108) |
| ratio | 0.002 | 0.002 | 2.311; 2.31 | 2.241 for 2.333 (P101) |
| effective coefficient | 0.002 | 0.002 | 0.731; 0.73 | 0.389, 0.266 (P107) |
| speed | 0.02 m/s | 0.002 | 28.28 m/s; 28.3 m/s | 34.64, 48.99 m/s (P106) |
| angle | 0.1° | 0.002 | 100.8°; 101° | — |
| number of belts | 0 | 0 | 2; 3 | 1 (P104); 2 (P108) |

A state ("holds", "on the point of slipping", "impossible", "slips") and a choice of pulley (P102) are marked separately from any number, as a choice. The printed answer value is always accepted. These learner tolerances are separate from the model tolerance of 5.1. A slip that falls inside the tolerance is not used for feedback; in P101 the slip (comparing whole tensions) changes the answer only in (b), and the item is built so that it does (5.5-F10).

### 3.7 Recap (route `summary`)

- **Take-away** (plan 6.6 heading 9, draft): "Wrap multiplies grip: the ratio of the gripping tensions can reach the limiting ratio e^(μθ) and no further. That limit, not the motor, decides what the belt can carry."
- **Formula and condition sheet.**

| Quantity | Formula | Condition |
|---|---|---|
| Limiting ratio | (T_1 − T_c)/(T_2 − T_c) = e^(μθ) | at the point of slipping only, or while slipping steadily; θ in rad; with the same μ on both pulleys the smaller wrap governs |
| Centrifugal tension | T_c = m v² | m in kg/m |
| V-belt | μ → μ / sin β | 2β the groove angle |
| Power | P = (T_1 − T_2) v | any load |
| Power at a limit | P = (T_max − m v²)(1 − e^(−μθ)) v | tight side at T_max |
| Best and no-power speeds | v = √(T_max/(3m)); v = √(T_max/m) | tight side kept at T_max at every speed; exact for the model |
| Initial tension | T_0 = (T_1 + T_2)/2 | approximate: a belt that keeps its length |
| Slip power at T_0 | 2(T_0 − T_c)(e^(μθ) − 1)/(e^(μθ) + 1) × v | below it the belt holds |
| Budget for a load | T_0 from T_c + (P/(2v))(e^(μθ) + 1)/(e^(μθ) − 1) up to T_max − P/(2v) | none when the least is more than the most |
| Tight side | the straight part running onto the driver | reversing the motor swaps the two |

- **Limitations** (FE2, FE3): a perfectly flexible belt, one μ everywhere, the tension limit a given number; the initial tension relation is approximate; nothing about creep, belt strength, heat or life.
- **Misconceptions corrected:** M-a to M-e, one line each.
- **Glossary** (master L1, U8): the topic's terms, plain words first: angle of wrap, tight side, slack side, rim pull, centrifugal tension, gripping tension, initial tension, limiting ratio, slip, slip power, effective coefficient.
- **Next topic:** Brakes and dynamometers (F07), which uses the ratio of this topic for its band brake, linked by title with its true status (not labelled available); Chain drives (F08). Back link: Belt geometry and speed ratio.
- **Printable sheet:** the formula table and the take-away.

## 4. Topic-specific GUI and interaction contract

The common shell and tokens apply (U1 to U7); only differences and content-specific details follow.

| Item | Specification |
|---|---|
| Layout and priority | Experiment, workspace pattern simulation-first (U2): the stage is the governing pulley in its plane with the wrapped belt and the two spans; in A003 a plot of power against speed under it; instruction above, the state sentence and observation below in a fixed place; controls directly under the stage. Desktop: stage left, a compact metrics strip (tight and slack tensions; the ratio bar against its limit; power) right. Mobile: stage, instruction, sentence, observation, controls, More. Advanced (More): numbers, equations, the short piece of belt, the V-belt, the tension table, the budget |
| Parameter schema | No numeric input in the Experiment. A001: the marker; in More, the V-belt choice; A002: load by steps and the two initial-tension settings; A003: speed by steps; each commit is one case; hidden effective values (μ, wraps, m, T_max) are listed in More and exported |
| Diagram | The pulley with its centre, the belt round the wrap drawn with a thickness in proportion to the query's tension, the tight span thicker and labelled "tight", the slack span labelled "slack" (FB1), the marker with its tension, the wrap the load needs as a shaded arc below the limit, the short piece in More with its three forces; all values from model outputs only; the renderer computes nothing (master U7, A3). Text alternative from the model, for example: "The belt wraps 165.6° of the small pulley. Its tight side carries 900.0 N and its slack side 396.1 N. It is on the point of slipping and carries 4.75 kW." |
| Visualization policy (U7) | `2d-only`: one pulley in its plane and one plot (plan 6.6 heading 10). A V-belt's section is a flat drawing in More. No 3D dependency or asset |
| Plot | A003: power (kW, 0 to 12) against belt speed (m/s, 0 to 55), from `powerCurve`; the current case is a point, the hold mark a horizontal line at the greatest power found; the peak and the zero marked from `bestSpeedMPerS` and `noPowerSpeedMPerS`; axis labels with units; a table alternative of the same points |
| Playback | No time-varying motion is modelled; the belt may be drawn moving slowly as decoration in the sense of rotation, paused under reduced motion and when hidden (U4). Nothing in the model depends on it |
| Construction | Not applicable: no graphical construction method is taught in F06 (L3) |
| Compare, feedback, saved observation | A002 keeps the two initial-tension settings side by side in More with the changed value named (U5); A003 keeps the hold mark. The learner may save an observation with the run and cursor to the notebook (E1); it is stored apart from computed values |
| Invalid and recovery | The sentences of 2.6; Reset this restores the activity's starting state; at 55 m/s in A003 the belt is drawn slack with the over-the-limit sentence and no power; an invalid draft cannot occur in the Experiment (no free entry); it can occur in an imported file, which is rejected with its sentence |

### 4.1 Evidence and export contract (master E1, E2)

**JSON run backup** (one record per saved run): `topicId` "F06"; `modelId`; `modelVersion`; `schemaVersion`; `contentVersion`; `conventionId` "F-xy-ccw-v1"; `parametersSI` (every key of 2.2 present for the run, including hidden effective values); `solverConfig` `{}`; `assumptions` (the list of 2.1 row Assumptions, with "perfectly flexible belt", "one μ on both pulleys, at the point of slipping and while slipping", "tension limit given", "initial tension (T_1 + T_2)/2 approximate", "state band 1e-9"); `upstream` (F05's run identity when the wraps and speed came from an F05 run, else none; F01 as a concept edge, no run); `runId` (SHA-256 of the canonical snapshot, master S2); `status` and `diagnostics`; `outputs` (every quantity of 2.5, each a Numeric with its status and, where not valid, its reason; omitted quantities absent, not zero); `sampling` (coordinate "ψ", unit "rad", start 0, end θ, intervals 100, endpoints included, step; absent when the query is unsupported); `powerCurve` (as in 2.5, where present); `cursor` (ψ and the query outputs at it); `observation` (learner text, if any, separate from outputs); `appRelease`, `appCommit`, `savedAtUTC`.

**CSV**, three tables, each with the JSON record as its metadata companion. (1) The runs of an activity, one row per committed run in commit order: `row,run_id,section,groove_angle_rad,friction_coefficient,effective_coefficient,wrap_driver_rad,wrap_driven_rad,governing_wrap_rad,governing_pulley,belt_mass_per_metre_kg_per_m,belt_speed_m_per_s,given,tension_limit_n,initial_tension_n,load_power_w,limiting_ratio,centrifugal_tension_n,tight_tension_n,slack_tension_n,gripping_ratio,slip_state,tight_within_limit,rim_pull_n,power_w,slip_power_w,power_at_limit_w,best_speed_m_per_s,no_power_speed_m_per_s,status,reason`. (2) The tension round the wrap at the export grid plus the cursor row marked in `row`: `row,psi_rad,tension_n,gripping_tension_n,status,reason`. (3) The power curve: `row,belt_speed_m_per_s,power_w,status,reason`. Full numeric precision (shortest round-trip form); UTF-8; RFC 4180 quoting; text cells beginning with =, +, - or @ are prefixed with an apostrophe (spreadsheet-injection protection); numeric cells are never prefixed. A quantity that is not valid has an empty cell and its status and reason in the row's `status` and `reason`. Values come from the model, never from the page.

**Print record:** objective, inputs, the pulley drawn with its tight and slack sides, the learner's observation, results with their labels (exact, approximate), the state in words, assumptions, conclusion (the observation sentence of the activity).

**Import:** re-validate and re-solve under the current model; reject unsupported versions, out-of-domain values and imported results or scores (E1). No grade is exported (X7).

## 5. Verification cases and source approval

### 5.1 Fixtures

Expected values come from the independent scripts named in the header, never from the application (master S4). Full-precision values are in f06 output; the chapter output prints three to five decimals and is cited where it holds the number (finding 5.5-F2). **Model tolerance** (master S4 form): |actual − expected| ≤ atol + rtol·|expected| with rtol = 1 × 10⁻⁹ and atol = 1 × 10⁻⁹ N for tensions, 1 × 10⁻⁹ W for powers, 1 × 10⁻¹² for ratios and coefficients, 1 × 10⁻⁹ for percentages, zero for a number of belts, 1 × 10⁻¹² rad for angles and 1 × 10⁻¹² m/s for speeds; states, pulleys, statuses and codes must match exactly. In `draft/fixtures.json` every expected number carries these as its own `atol` and `rtol`. Inputs are SI; the radians of every angle used are printed at f06:L241 to L251. Unless stated: `flat`, μ = 0.3, θ₁ = 2.89093699125366, θ₂ = 3.39224831592592, m = 0.35, v = 9.42477796076938 (F05's preset), T_max = 900.

| ID | Inputs (SI) and query | Expected outputs or status | Source lines | Purpose |
|---|---|---|---|---|
| F06-F0 | Starter hand-check: μ = 0.3, θ₁ = π = 3.14159265358979 (θ₂ absent), m = 0, v = 10; `power-required`, P = 1566.33239520814; and `tension-limit`, T_max = 256.633239520814 | least T_2 100, T_1 256.633239520814; at the limit T_2 100, power 1566.33239520814. With m = 0.35 and `tension-limit`, T_max = 291.633239520814: T_c 35, T_2 135, power 1566.33239520814 (unchanged) | ch:L202; f06:L130 to L132 | Starter check kept; executed 22 December 2026, correct |
| F06-F1 | Preset, `tension-limit` | μ_e 0.3; governing `driver`, θ 2.89093699125366; ratio 2.38042988988863; T_c 31.0892538634315; T_2 396.111870083908; total ratio 2.27208540811805; rim pull 503.888129916092; power 4749.03374152649; T_0 648.055935041954; mass left out 4918.95213216993 (3.57795711488933 %); state `on-the-point-of-slipping` | ch:L174 to L177; f06:L6 to L9 | Ordinary nominal case |
| F06-F2 | F1, speeds | best speed 29.277002188456, T_c there 300, best power 10186.7773746961; no-power speed 50.709255283711; `speedState` `below-best` | ch:L178; f06:L10 | Best and no-power speeds |
| F06-F3 | A003: F1 with v = 5, 15, 20, 25, 29, 30, 35, 40, 45, 50 | power 2584.2141887674, 7143.73936333877, 8814.59874766102, 9876.55492901986, 10185.4138298754, 10177.3821066744, 9564.85447988382, 7886.74624790723, 4990.8316100038, 724.88476543265; `above-best` from 30 m/s | ch:L179 to L181; f06:L62 to L72 | Activity A003 |
| F06-F4 | F1 with `v-belt`, 2β = 40° (0.698131700797732 rad); then `power-required`, P = 20 000, for this V-belt and for F1's flat belt | μ_e 0.877141320048926; ratio 12.6260266249929; T_2 99.9082712743868; rim pull 800.091728725613; power 7540.68689148703; T_0 499.954135637193; mass left out 7810.48943463252 (3.57795711488937 %); belts 2.65227827223257 → 3 (V), 4.21138300726652 → 5 (flat) | ch:L186 to L190; f06:L14 to L17, L262 | V-belt, A001 More; P002 (c) |
| F06-F5 | F1 with the wraps swapped (θ₁ = 3.39224831592592, θ₂ = 2.89093699125366) | governing `driven`, θ 2.89093699125366; outputs as F1 | f06:L18, L19 | FB4: the smaller wrap governs whichever pulley has it |
| F06-F6 | F1 with θ₂ absent, θ₁ = 3.39224831592592 | governing `driver-only`; ratio 2.76675317793243 | f06:L18 | One wrap given |
| F06-F7 | F1 with θ₁ = θ₂ = 3.73353026030766 (F05's crossed preset) | governing `equal`; ratio 3.06503527438112; T_2 314.580525040405; power 5517.44856540437; T_0 607.290262520203 | f06:L20 to L23 | Crossed drive |
| F06-F8 | P003: μ = 0.25, θ₁ = 2.79252680319093 (160°), m = 0.5, v = 15, `power-required`, P = 7500 | ratio 2.00999392724994; T_c 112.5; T_2 607.55248151484; T_1 1107.55248151484; T_0 857.55248151484 | ch:L192 to L194; f06:L79, L80 | Practice, least tensions |
| F06-F9 | P004: `v-belt`, 2β = 38° (0.663225115757845 rad), μ = 0.28, θ₁ = 2.61799387799149 (150°), m = 0.4, v = 20, T_max = 1200; then `power-required`, P = 40 000 | μ_e 0.860034976292028; ratio 9.50260814771099; T_c 160; T_2 269.443637350291; power 18611.1272529942; T_0 734.721818675145; mass left out 21474.3775996087 (15.3846153846154 %); belts 2.14925186724328 → 3; best speed 31.6227766016838, 22635.9815164209 W; no-power speed 54.7722557505166 | ch:L195 to L200; f06:L82 to L87 | Practice V-belt, number of belts |
| F06-F10 | A002: F1 with `initial-tension`, T_0 = 648.055935041954, P = 0, 1000, 2000, 2500, 3000, 3500, 4000, 4500, 5000 | T_1 at 3000: 807.210878133849, T_2 488.900991950058, gripping ratio 1.69528555015678; states `holding` up to 4500 (ratio 2.2623521227798), `slipping` at 5000 (2.50839847037032); slip power 4749.03374152648; wrap needed at 3000: 1.75950397604257 | ch:L182, L183; f06:L40 to L48, L58 | Activity A002, first setting |
| F06-F11 | A002: as F10 with T_0 = 400 | `holding` up to 2500 (ratio 2.12263590688011), `slipping` from 3000 (2.51752600673459); slip power 2839.65023470584 (T_1 550.648123835165, T_2 249.351876164835) | ch:L185; f06:L49 to L57, L60 | Activity A002, second setting |
| F06-F12 | F10 with T_0 = 500 | slip power 3609.38932863146; T_1 691.484051064945, T_2 308.515948935055 | ch:L184; f06:L59 | Plan's 500 N case |
| F06-F13 | Budget: F1 with `power-required`, P = 3000, 4749.03374152649 and 5000 | least T_0 420.831703438159, most 740.845056908105, feasible; 648.055935041954 both, feasible; least 680.660003154644 above most 634.741761513508, `budgetFeasible` false | f06:L26 to L28 | The catalogue's budget |
| F06-F14 | F7's wraps with `initial-tension`, T_0 = 400 (not a part of P005) | slip power 3532.52777494864 (T_1 587.406418997497, T_2 212.593581002503) | f06:L91 | Crossed drive, slackened |
| F06-F15 | P006: μ = 0.35, θ₁ = 2.96705972839036 (170°), m = 0.25, v = 12, T_max = 800, `initial-tension`, T_0 = 500, P = 2500; and `power-required`, P = 2500 | T_1 604.166666666667, T_2 395.833333333333; gripping ratio 1.57897174617879, limit 2.82489417843751, `holding`; wrap needed 1.30506811892313; slip power 5313.09380678912; budget 254.32853741783 to 695.833333333333; best speed 32.659863237109, 11252.4888651098 W; no-power speed 56.5685424949238 | f06:L93 to L96 | Practice, new |
| F06-F16 | P107: `v-belt`, 2β = 40°, μ = 0.25, θ₁ = 2.61799387799149 | μ_e 0.730951100040772; ratio 6.77761659180873; flat ratio 1.92417724176077 | f06:L120, L121 | Assessment answer |
| F06-F17 | P108: `v-belt`, 2β = 36° (0.628318530717959 rad), μ = 0.3, θ₁ = 2.79252680319093, m = 0.25, v = 18, T_max = 700; then `power-required`, P = 25 000 | μ_e 0.970820393249937; ratio 15.0449437190591; T_c 81; T_2 122.14339086665; power 10401.4189644003; belts 2.40351822050093 → 3 | f06:L122 to L127 | Assessment answer |
| F06-F18 | P101: μ = 0.3, θ₁ = 2.79252680319093, m = 0.2, v = 10, `tension-pair` (600, 300) and (650, 290) | limit 2.3111795940139; (a) gripping ratio 2.07142857142857, `holding`, power 3000; (b) 2.33333333333333, `slipping` (impossible), total ratio 2.24137931034483 | f06:L99 to L102 | Assessment answer; the whole-tension slip |
| F06-F19 | P102: μ = 0.25, θ₁ = 2.75762021815104 (158°), θ₂ = 3.52556508902855 (202°) | governing `driver`; ratio 1.9925297340115; the other pulley's limit 2.41425625869109 | f06:L103 to L105 | Assessment answer |
| F06-F20 | P103: μ = 0.25, θ₁ = 2.96705972839036, m = 0.4, v = 15, T_max = 1000 | ratio 2.09963796468387; T_c 90; T_2 523.408051914803; power 7148.87922127795; mass left out 7855.91123217358 | f06:L106 to L109 | Assessment answer |
| F06-F21 | P104: μ = 0.3, θ₁ = 2.87979326579064 (165°), m = 0.3, v = 12, T_max = 1500, `power-required`, P = 12 000 | power at the limit 10113.1238605578; belts 1.18657698308246 → 2; least tight side 1771.80534895453 | f06:L110 to L113 | Assessment answer |
| F06-F22 | P105: μ = 0.3, θ₁ = 2.79252680319093, m = 0.3, v = 10, `initial-tension`, T_0 = 450, P = 3000 | T_1 600, T_2 300, gripping ratio 2.11111111111111, `holding`; slip power 3326.27943516812 | f06:L114 to L116 | Assessment answer |
| F06-F23 | F1 with `initial-tension`, T_0 = 648.055935041954, P = 4749.03374152649 | `on-the-point-of-slipping`; gripping ratio 2.38042988988863; wrap needed 2.89093699125366 | f06:L133 | Exactly at the slip power |
| F06-F24 | F1 with `tension-pair` (900, 396.111870083908) | `on-the-point-of-slipping`; power 4749.03374152649 | f06:L146 | Pair at the limit |
| F06-F25 | F1 with v = 50.709255283711 | `speedState` `no-power-speed`; power 0 within the tolerance (3.34315396881695e-12 printed); T_c 900; `massErrorPercent` absent | f06:L138 | No power, inside the band |
| F06-F26 | F1 with μ = 0; then with θ₁ = 0 (θ₂ absent) | ratio 1; power at the limit 0; `power-required` with P > 0: `infeasible` `f06.no-grip` | f06:L134, L135 | No grip |
| F06-F27 | F1 with m = 0 | T_c 0; power 4918.95213216993; no best speed, diagnostic `f06.massless-belt` | f06:L136 | Massless belt |
| F06-F28 | F1 with v = 55 | `infeasible`, `f06.centrifugal-over-limit`; T_c 1058.75 | f06:L73 | Over the limit from its own mass |
| F06-F29 | F1 with v = 0; then `initial-tension`, T_0 = 500, P = 100, v = 0 | power 0; best speed as F2; the second `unsupported` `f06.at-rest` | f06:L137 | Belt at rest |
| F06-F30 | F1 with `initial-tension`, T_0 = 40, P = 100; then T_0 = 30, P = 0 | `slipping`, slip power 68.5894965736342; `no-grip` (T_c 31.0892538634315 above 30) | f06:L139 to L141 | Too slack; no grip |
| F06-F31 | Several turns: μ = 0.25, θ₁ = 18.8495559215388 (6π), m = 0 | ratio 111.317778489856 | f06:L147 | Large wrap, F07's edge |
| F06-F32 | Queries of F1 at ψ = 0, 0.5, 1, 1.5, 2, 2.5, θ; at 30° steps | tension 396.111870083908, 455.185028758645, 523.818247333076, 603.558670861505, 696.203825446491, 803.842138466181, 900; at 90°: 615.847327261251 | f06:L32 to L38, L156 to L162 | Query and A001 |
| F06-F33 | Properties over a grid (μ 0.05 to 0.6, wrap 30° to 340°, m 0.1 to 1, v 1 and 10, T_max 500 and 3000; 240 cases) | the ratio rises with wrap (least step 0.000513391158908139 for 0.01 rad); a V-belt ratio exceeds the flat ratio (least factor 1.0265256436279); the best speed beats its neighbours at ±1 % (least margin 0.0166241879533686 W); the slip power at the limit's T_0 equals the power at the limit (2.88657986402541e-15); the pair (T_max, slack at the limit) is `on-the-point-of-slipping` in 240 of 240 | f06:L148 to L153 | Property tests |
| F06-F34 | Invalid: F1 with, one at a time, μ = −0.1; m = 6; v = 120; θ₁ = NaN; `tension-pair` (300, 600); `v-belt` with no `grooveAngleRad`; an extra key; queries ψ = −0.01 and θ + 0.01 | `f06.out-of-range` (three, with the field); `f06.not-valid` (three); `f06.tight-below-slack`; query `unsupported` `f06.angle-out-of-range` (two) | by rule (2.2, 2.6) | Single-field and cross-field domains |
| F06-F35 | The entry `wrapRatio` on F07's band and first rope and on the ten-turn edge of the wrap domain: (0.25, 3.92699081698724); (0.258479987089234, 9.42477796076938); (0.25, 62.8318530717959, ten turns); then coefficient 7 and wrap 70 rad | ratios 2.66911699504154, 11.4285714285714, 6635623.99934113; `f06.out-of-range` (two) | f06:L285 to L287; rule (2.7) | F07's band and rope; the domain edge |
| F06-F36 | F1 with `initial-tension` and T_max = 900: T_0 = 648.055935041954, P = 3000; T_0 = 850, P = 3000; and T_0 = 400, P = 10 000 | `holding`, within the limit; `holding`, T_1 1009.1549430919, not within; `slipping`, slip power 2839.65023470584, diagnostic `f06.slack-below-centrifugal`, no T_1 or T_2 | f06:L281 to L283 | Over the limit while holding; slack side used up |
| F06-F37 | P105 (c): μ = 0.3, θ₁ = 2.79252680319093, m = 0.3, v = 10, T_max = 700, `power-required`, P = 3000 | least T_0 408.801608391123, most 550, `budgetFeasible` true | f06:L299 | The range of initial tension, assessed |
| F06-F38 | P106: μ = 0.3, θ₁ = 2.96705972839036 (170°), m = 0.5, T_max = 1200, `tension-limit`, v = 28.2842712474619 | best speed 28.2842712474619, 13336.4336813994 W; no-power speed 48.9897948556636; `speedState` `at-best` | f06:L117 | Assessment answer |

Coverage of the template's categories: ordinary source-style cases F8, F9, F15 to F22 (new numbers, no source); independently derived nominal F0 to F4, F10, F13, F32, F37, F38; limit and zero F23 to F27, F29; invalid cross-field and single-field F34; infeasible F26, F28; unsupported F29, F34 (queries); singular: none (the model has no singular state; T_c = T_max is a named valid state, F25, and beyond it infeasible, F28); branch `flat` or `v-belt` F1, F4, and the four `given` modes F1, F10, F18, F8; event: none; boundaries on both sides F10 with F23 (4500 W, the slip power, 5000 W), F25 with F28; symmetry and property F5, F33; the offered entry F35; over the limit and past the slack side F36; exact and approximate agreement F1, F4 (mass left out), F13 (budget closing at the limit power); grid convergence: the element march of route B uses Richardson extrapolation (5.2); search convergence 5.2.

### 5.2 Reference execution, properties and browser scenarios

**Executed** (22 December 2026, and again for revision 0.3 on 24 December 2026; Windows 11, Python 3.11.9, `py -3.11 -B`): the chapter script (ch output, as committed by the plan; not re-run here) and `reference/f06_reference.py`, exit 0 in about 11 s, output byte-identical on a second run. Revision 0.3 appended section 10 (f06:L253 to L288) and renamed one case tag (f06:L88, L91, L177); every other line is unchanged. Section 10 also holds the ratio at ten turns by the element march (1 part in 10⁶ from the closed form, as expected of its element length) and by the Runge-Kutta march (2 parts in 10⁹) (f06:L287). `reference/make_fixtures.py` wrote `draft/fixtures.json` (37 fixtures), byte-identical on a second run. The audit repair of 24 December 2026 appended section 11 (f06:L289 onwards; lines 1 to 288 unchanged) and added F37 and F38: 39 fixtures, the output and the fixtures byte-identical on a second run. Largest disagreement between routes, per quantity (f06:L166 to L179): the limiting ratio, closed form against the belt elements, 2.6 × 10⁻¹⁰ (three turns), against the Runge-Kutta march, 7.4 × 10⁻¹⁴; the slack side at a limit, against bisection on the elements, 5.2 × 10⁻¹³, and the power, 4.1 × 10⁻¹³; the best speed, against a golden-section search on route B's power, 5.4 × 10⁻⁷ (a search on a flat maximum finds the speed only to about the square root of the rounding error; the power there agrees to 9.2 × 10⁻¹³); the no-power speed, 4.6 × 10⁻¹³; the least initial tension, against bisection on the slip power, 2.2 × 10⁻¹⁶; the tension round the wrap, 2.8 × 10⁻¹⁵; the wrap needed, against an element march to the tight side, 1.5 × 10⁻¹¹; the slip power, against the two-by-two solve, 8.3 × 10⁻¹⁶, and against bisection on the Runge-Kutta march, 4.2 × 10⁻¹³; the least tensions, 1.5 × 10⁻¹⁶; the starter's tight side, 4.9 × 10⁻¹³. Section 8 of f06 output confirms that 57 of 57 cited chapter values print the same digits as this script (f06:L182 to L239), and section 9 lists the SI inputs of the fixtures (f06:L241 to L251). The effective coefficient (5) and the initial-tension relation (9) are single-method quantities (a quotient and an assumed relation, as the plan says); (5) is checked inside route B, whose V-belt elements balance the two flank forces separately.

**Executed for runtime wave 2 stage A** (24 December 2026, `py -3.11 -B`): `reference/f06_reference.py` and `reference/make_fixtures.py`, each byte-identical on a second run. Section 12 was appended to the reference output (lines 1 to 301 unchanged). The `fixtures` array of `draft/fixtures.json` is unchanged; a `lesson` block of 102 values was added beside it.

**Property tests** (written in `tests/model.test.ts` in runtime wave 1 and run locally on 24 December 2026; not a qualification): the ratio is 1 at zero wrap or zero μ and rises with wrap; a V-belt's ratio exceeds a flat belt's on the same wrap; the smaller wrap always governs; power is zero at v = 0 and at √(T_max/m) and greatest at √(T_max/(3m)); the power at a limit never exceeds the power with the mass left out; a tension pair below the limit is never reported as slipping (plan 6.6 heading 10); the slip power at the limit's own T_0 equals the power at the limit; the budget's least T_0 equals the most T_0 exactly at the power at the limit; the number of belts times one belt's power is never less than the load; the query tension is T_2 at ψ = 0 and T_1 at ψ = θ and rises with ψ.

**Sentence tests:** every number in a state or observation sentence equals the model value formatted by FM4 and 2.5; the equals sign of the ratio never appears without "at the point of slipping" (FB2); the initial-tension value never appears without "approximate" in Solved problems and More (FE1); no sentence claims a belt strength, a life or that a drive is safe (FE3).

**Browser scenarios** (shared tests referenced, not reprinted, master Q1): entry state (no numbers, X1 counts); A001 marker from slack to tight end, the V-belt in More; A002 every load step at both settings, the slip sentence; A003 every speed step including 55 m/s (belt slack, sentence shown), the hold mark and the plot's table alternative; keyboard-only route; mobile route at 320 and 390 px; reduced motion; save, reload and export reparse (JSON and the three CSV tables); a Solved problem with hint, retry and reveal; an Assessment item answered wrong (slip feedback) and right.

### 5.3 Objective → activity → assessment → fixture traceability

| Objective | Content | Activity | Solved | Assessment | Fixtures |
|---|---|---|---|---|---|
| LO1 | C1, C2, C3 | A001 | P001; P003 | P101, P102 | F0, F1, F5, F6, F7, F18, F19, F23, F24, F26, F27, F31, F35 |
| LO2 | C3, C4 | A001, A003 | P001, P002; P003, P004 | P103, P104 | F1, F2, F4, F8, F9, F11, F20, F21, F25, F28, F29 |
| LO3 | C4, C5 | A002, A003 | P002, P005; P004, P006 | P105, P106 | F2, F3, F10, F12 to F15, F22, F30, F32, F33, F36, F37, F38 |
| LO4 | C6 | A001 (More) | P002; P004 | P107, P108 | F4, F9, F16, F17 |

F32 (queries) serves the Experiment's wrap view for all objectives; F34 is the domain of every objective.

### 5.4 Source answer discrepancies and rights

None recorded: no source was opened (1.4). If the notes give a different answer, notation or method for any problem of 3.4 or 3.5, a row is added here with the source ID, the discrepancy and the disposition (retained, corrected, replaced or blocked) before any release.

### 5.5 Findings

Findings against the chapter plan (`chapters/CH05-friction-drives/MASTER_PLAN.md`, draft 1.0), its reference script, the upstream F01 and F05 drafts and the sibling drafts. None of them is edited here; each is for its owner's next draft or for faculty. F08 (revision 0.3) asks nothing of F06: its one mention is a transfer goal, so nothing is adopted from it.

| ID | Finding | Reference | Disposition in this file |
|---|---|---|---|
| 5.5-F1 | The plan names cases W1, W2, P1 and P2; master L4 reserves `<topicId>-Pnnn` for problems, so "F06-P1" and "F06-P001" could be read as one ID | plan 6.6 heading 8; master L4 | F06-P001 to F06-P006 and F06-P101 to F06-P108, with a mapping (3.4) |
| 5.5-F2 | The chapter output prints three to five decimals, too few for a 1e−9 relative fixture tolerance | plan appendix B | `reference/f06_reference.py` prints full precision and checks 57 cited chapter values at their printed digits (f06:L182 to L239) |
| 5.5-F3 | **For the plan's owner and F07's:** FB2 allows the equals sign of e^(μθ) only "at the point of slipping". A band or rope on a turning drum slips all the time, and the ratio holds whenever it does (F07's 5.5-F5). FB2 also says nothing about which μ: F01 separates μ_s and μ_k, while F07's draft and this file use one μ for both | FB2; F01 2.7 item 1; F07 2.7, 5.5-F5, 5.5-F15 | One μ (2.1 Assumptions, WD-2). **Adopted in revision 0.3** from F07's 5.5-F5: 2.4, C2, the recap and the offer to F07 (2.7) word the relation "at the point of slipping, or while it slips steadily". F01 (revision 0.3, 5.5-F21) keeps its two coefficients and calls one μ the case μ_s = μ_k. For FF-1, FF-2 and the plan: the FB2 wording and whether a separate μ_s is wanted |
| 5.5-F4 | **FM2 names "the best belt speed" as the one search the application may run.** It has a closed form, √(T_max/(3m)), which the plan itself calls exact (FE2 row) and checks against a search (6.6 heading 5) | FM2; FE2; plan 6.6 heading 5 | No search in the model (WD-5); the search is a reference check only (5.2). For the plan: drop the belt speed from FM2's list |
| 5.5-F5 | **For faculty (FF-11):** the plan's T_0 = (T_1 + T_2)/2 uses the whole tensions (FB3). Some treatments write it with the gripping tensions, T_0 = (T_1 + T_2)/2 − T_c, as if the belt's own mass added tension at speed `[Memory]`. For the preset the two give 648.1 N and 617.0 N for the initial tension at the limit, and at 400 N of initial tension slip powers of 2.84 kW and 3.08 kW (f06:L142 to L145) | FE2; FF-11; FB3 | The plan's form, labelled approximate (2.4 (9), WD-6); both readings printed by the script; faculty choose |
| 5.5-F6 | The catalogue's driving task is "Determine feasible power and tension budget" (`TOPICS.md`); the plan has no objective, output or case for a budget, only the power at a limit and the slip power at two initial tensions | `TOPICS.md` F06 row; plan 6.6 headings 2, 8 | LO3 widened; the range of initial tension at which a load holds within the limit (2.4 (11)), the `power-required` mode (WD-1), P005 (c), P006, F13, F15 |
| 5.5-F7 | FB4 holds only with the same μ on both pulleys. With different μ (a lagged pulley) the pulley with the smaller μθ slips first `[Memory]`; the plan's wrong idea (d) and its correction assume one μ | FB4; plan 6.6 heading 4 | One μ (WD-4); a μ per pulley out of scope (1.2); for FF-1 |
| 5.5-F8 | FL1 gives no symbol for the belt's mass per metre m, the tension limit T_max, the effective coefficient, the angle round the wrap or the slip power; the plan uses m and T_max without listing them; F07's draft uses ψ for the angle round the wrap | plan FL1, 6.6 heading 5; F07 2.1 | m, T_max, μ_e, ψ (as F07), P_s; for FF-2 |
| 5.5-F9 | FM4 has no rounding for the effective coefficient, for a percentage error or for the unrounded number of belts | plan FM4 | Proposed here (2.5) as `[New]`: three decimals, one decimal, three decimals |
| 5.5-F10 | The plan's assessment blueprint asks LO1 to judge a pair of tensions. With the plan's style of numbers, comparing the whole tensions with e^(μθ) often gives the same verdict as comparing the gripping tensions, so the item would not detect the slip | plan 6.6 heading 9 | P101 (b) is chosen so that the whole tensions look safe (2.241) and the gripping tensions are not (2.333) (f06:L101, L102) |
| 5.5-F11 | **About F07:** F07's 2.7 asks for e^(μθ) for any θ including several turns, with no centrifugal tension, while slipping continuously, and the tension T_2 e^(μψ). All four are in this file's model (m = 0 or v = 0 gives no T_c). Revision 0.2 stopped the wrap at 12π (six turns) while F07's rope goes to ten turns (F07 2.2 `ropeTurns`): raised to 20π. F07's 5.5-F10 (owner F06, not F05) and 5.5-F22 (no F06 specification) are answered | F07 2.2, 2.7, 5.5-F5, 5.5-F10, 5.5-F22 | **Adopted:** offer in 2.7 with the entry `wrapRatio`; F35 holds F07's band and rope ratios (2.669 and 11.43, as F07 has them) |
| 5.5-F12 | The plan's activity 2 gives the load as a handle without steps; A002's steps (0 to 5000 W) and the 4.75 kW slip power fall between 4500 and 5000 W, so the learner sees the slip as a step and reads the exact slip power in the sentence | plan 6.6 heading 7 | Steps of 2.3; the slip power is an output |
| 5.5-F13 | **About F05:** F05 offers the belt speed on the thin-belt basis and on the belt's centre line. With F05's 5 mm belt the centre-line speed gives T_c 32.7 N and 4.86 kW instead of 31.1 N and 4.75 kW (f06:L7, L8, L24), larger than the rounding of the plan's table | F05 2.5, 5.5-F8; f06:L24 | F06 takes the thin-belt speed, as the plan does, confirmed by F05 revision 0.3 (its 5.5-F20); for faculty with F05's 5.5-F8 (which radius the notes use) |
| 5.5-F18 | **About the plan:** its A001 observation and take-away say "the tension" and "the tension ratio" can grow 2.38 times. The tension read at the marker grows from 396.1 N to 900.0 N, only 2.272 times; 2.380 is the ratio of the **gripping** tensions (FB3) | plan 6.6 headings 7, 9; f06:L8 | **Corrected** in C2, A001 and the take-away; for the plan's owner |
| 5.5-F19 | **F05 (revision 0.3, 5.5-F20):** revision 0.2 named the tight span for an anticlockwise driver only, and output it as a fixed `span-1` | F05 2.4, 2.7 | **Adopted:** 2.1, 2.4 and 2.7 give both cases; the `tightSpan` output is dropped (WD-8) |
| 5.5-F14 | The starter's hand-check says "slack effective 100 N". With FB3's words this is the slack side's gripping tension; with no belt mass given, T_1 = 256.633 N is also a gripping tension. The power is the same whatever m is (f06:L131, L132) | starter; FB3; O-09 | F0 records both readings (5.1) |

Topic-level findings (not about the plan):

| ID | Finding | Disposition |
|---|---|---|
| 5.5-F15 | The plan's "Checked two ways" for e^(μθ) uses 200 000 elements (7.2 × 10⁻¹¹); this file's element march is exact for each element and extrapolated, so it agrees more closely at far fewer elements (5.2). Neither shows that the model is the one the course wants (plan R14) | Recorded; nothing to change |
| 5.5-F16 | Master L1 asks the Introduction for an estimated effort; none exists | No duration shown (1.1, 3.1); for the owner (superseded by 5.5-F28) |
| 5.5-F17 | The load and speed steps, the force and thickness scales (10 N, 500 N per mm) and the plot's axis ranges are unmeasured proposals | Kept as `[New]` |
| 5.5-F20 | Found on re-reading revision 0.2: with no power (the no-power speed, or μθ = 0) the percentage error of the mass left out divides by zero (F25 prints a power of 3.3e-12 W) | **Corrected:** absent then (2.5, 2.6) |
| 5.5-F21 | With an initial tension and a tension limit, a belt that holds with its tight side over the limit was reported only as "holds" (T_0 = 850 N and 3 kW on the preset: 1009 N against 900 N) | **Corrected:** `tightWithinLimit` and its sentence (WD-9, F36) |
| 5.5-F22 | A load can ask for a slack side at or below T_c while T_0 is above T_c; revision 0.2 would report such tensions, even negative ones, and its script called the case "no grip", against its own 2.6 | **Corrected:** `slipping`, diagnostic, no tensions (WD-10, F36); no committed output changed by it |
| 5.5-F23 | Method M2 includes the number of belts, which had a practice case (P004) and an item (P104) but no worked case (master L2) | **Corrected:** P002 (c) |
| 5.5-F24 | `beltsNeeded` was listed as present whenever T_max was given, but the power at the limit is absent when T_c ≥ T_max; and F14 was labelled P005 (c), which is a different case | **Corrected** (2.5, 5.1) |
| 5.5-F25 | **Independent audit (24 December 2026):** the manuscript did not teach the tight-side rule this topic owns, the judging of a pair of tensions (assessed in P101) or, outside one worked case, the range of initial tension; some working did not reproduce from its printed figures; identifiers and authoring notes stood in learner text; P106 had no fixture | **Corrected** in the manuscript and here (3.2 to 3.5, 3.7), P006 (d), P105 (c), F37, F38 |
| 5.5-F26 | "The belt carries most at 29.28 m/s" holds only with the tight side kept at its limit at every speed, that is, re-tensioned (648.1 N at 9.42 m/s, 726.0 N at 29.28 m/s; f06:L296) | **Corrected:** said in C5, A003 and the recap |
| 5.5-F27 | **About F07 (revision 0.3, `claude/phase-b-balancing`):** it checked F06 revision 0.2. It says F06 takes at most six turns (its 2.7 (ii), 5.5-F23) and offers no function of wrap and μ alone (2.7 (iv), 5.5-F24); this revision takes ten and offers `wrapRatio`. It also asks, if offered, for an inverse giving μ from two tensions (5.5-F25) | Nothing to change in F07's numbers. No inverse is offered: F07 keeps its rearrangement. For F07's next revision |
| 5.5-F28 | The manifest needs a positive whole number of minutes and master L1 asks the Introduction for an estimated effort | **Coordinator's decision, 24 December 2026, provisional and for the owner:** `estimatedMinutes` is 45, unmeasured and marked `[New]` (1.1, 3.1); wave 2 words it "About 45 minutes (an estimate)". It reverses, provisionally, the earlier "no estimate" position (5.5-F16 and the change log); master U2's "do not invent duration" concerns the approved duration of the title bar, not this estimate |
| 5.5-F29 | **Runtime wave 1:** 2.6 removes the tensions and the gripping ratio when a load uses up the slack side, and 2.5 in `no-grip`, but neither says what becomes of the rim pull and the power, which are made from them. In `slipping` with an initial tension the tensions, pull and power are the load's needs, not what the belt carries | Absent with the tensions; `initialTensionN` and `slipPowerW` stay (2.5). **For wave 2:** in `slipping` label these as needed values and quote `slipPowerW` |
| 5.5-F30 | **Runtime wave 1:** the SSOT was silent on: rounding the number of belts at a whole number (at the power at the limit the quotient comes out as 1.0000000000000002); "at best" for a speed; a query in `no-grip`; a load of zero with `power-required`; speeds or tensions that are not finite numbers; what a run that is not valid carries | Decided in 2.5 and 2.6 ("Further rules"). `massErrorPercent` is present (0) at rest, as the wording of 2.5 has it |
| 5.5-F31 | **Runtime wave 1:** no code or sentence for a snapshot of another model, for the massless-belt diagnostic, or for a query below the limit. A pair with T_2 ≤ T_c is impossible but has no gripping ratio, so the "Impossible pair" sentence cannot be filled for it | Codes and sentences in 2.6 `[New]`. **For wave 2:** a sentence without a ratio for T_2 ≤ T_c |
| 5.5-F32 | **Runtime wave 1:** `reference/f06_reference.py` judges a state with a band of 1 × 10⁻¹² and takes 1 × 10⁻¹² off before rounding the belts up; 2.2 says 1 × 10⁻⁹. No fixture lies between them | Model follows 2.2; script, output and fixtures unchanged |
| 5.5-F33 | **Runtime wave 1:** at a very large limiting ratio (above about 10⁷, which needs a V-belt or several turns) a load or pair given in double precision cannot fix the state to 1 × 10⁻⁹, so a case meant to be exactly at the limit may read `holding` or `slipping`. The limit and least-tension modes are not affected | Recorded; the band of 2.2 is unchanged. **For wave 2:** do not build such a case |
| 5.5-F34 | **Runtime wave 1:** 2.7 offers F05's wraps and speed as inputs of 2.2; section 6 said "through its approved API" | `model.ts` takes them as numbers and imports no other model; `modelDependencies` is empty. The preset holds F05's preset values. Whatever supplies them from an F05 run in wave 2 records `upstream` (4.1) |

Findings of runtime wave 2 stage A (24 December 2026), from writing `run.ts`, `view.ts`, `content.ts`, `lesson.ts` and their tests. No model equation, fixture or earlier expected value changed, and no number of the manuscript needed correction.

| ID | Finding | Reference | Disposition |
|---|---|---|---|
| 5.5-F35 | The figures of the short piece and of the V-groove show forces that no model entry gave | 2.4, 3.7, 4 | `pieceForces` and `flankPushN` added to `model.ts` (no existing export changed) and tested against section 12 of the reference output |
| 5.5-F36 | Presentation points this file leaves open or does not fit: the first idea has two quick checks and the shared concept shape holds one; the order of the practice problems beside the worked ones; the "Predict first" lines and the word list have no field in the shared lesson shape | 3.2, 3.4, 3.7 | **Provisional, for the owner:** "Which side is tight" is a concept of its own, as 3.2 lists it; practice in the order P003, P004, P006, so that each follows the worked problem it is paired with (P001, P002, P005); word list and next and back links are exported beside the lesson; the outcomes are the manifest's objective titles, which the shared Overview lists (5.5-F40); the "Predict first" lines are not printed (5.5-F44) |
| 5.5-F37 | Sentences that the manuscript does not have: a belt at rest with no initial tension; a given pair whose slack side is not above T_c, which has no gripping ratio to quote (5.5-F31). The model's sentence for a belt over its limit from its own mass prints more figures than the manuscript's | 2.6, 5.5-F31 | **Provisional, for the owner:** "With no initial tension the belt cannot grip."; "These tensions cannot happen: the slack side is not above the … N that carries the belt round the curve. The belt would slip first."; the over-limit sentence is the view's, in the manuscript's form |
| 5.5-F38 | Limits of the shared screens: question cards show no hint; the solved page heads its cards "Worked example", while the manuscript says "Worked problem"; the shared advice shows the first slip of the list within the margin of the answer | 3.4, 3.5 | All content is written in full and the hints are also kept apart in `hints`. Each slip value of this topic, typed as printed, is marked wrong and shows its own sentence. For stage B and the shared screens |
| 5.5-F39 | **Screens (stage B), choices this file leaves open or that differ from it:** the first activity starts with the flat belt and offers the V-belt under More; the third activity has no Play, since nothing changes with time, and its speed starts at the drive's own; the power plot is the shared line plot, with the hold mark as a level line; the short piece and the groove are drawn under More of the first activity and beside their ideas in Concepts. Not built: saving an observation, the JSON and CSV export and the print record | 3.3, 4 | **Provisional, for the owner.** The export and notebook stay open for every new topic |
| 5.5-F40 | **Screen audit, 28 December 2026:** the Overview's list of objectives answered the opening guess, and the lesson repeated the study time that the shared page prints | 1.2, 3.1 | **Corrected:** the manifest's titles are the manuscript's outcomes, LO3's ending "and see how the speed of the belt changes the power"; the lesson's "About 45 minutes (an estimate)." is removed, and the shared page prints "About 45 minutes for the topic" |
| 5.5-F41 | The Experiment showed what answers each activity's guess before the guess or the action: the third activity drew the whole curve with its peak and zero on entry, and More listed the observations and numbers | 3.3, 4 (Plot) | **Departs from 4, provisional, for the owner:** the guess stays optional and now stands above the drawing. What to observe, "What you found", the numbers and the table, and in the third activity the curve, its peak and zero, the sentence about the best speed and the initial tension there, appear after a guess, or once the learner has done what the guess is about (the marker at the tight end; a slip at both settings; the power seen to fall as the speed went up). Until then the graph marks only the speeds tried |
| 5.5-F42 | A slipping belt's tensions were labelled as the belt's; the pulley drew an arc without a tension as a thin belt; the marker's equal steps pass 90°, which the figure and the observation quote | 2.6, 3.3, 5.5-F29 | **Corrected:** "Tight side needed", "Slack side needed", "Gripping ratio needed" and "needs" on the drawing; the arc without a tension is a dashed line with a sentence under it; a button puts the marker at 90°. The wraps figure prints "holds 2.380" and "holds 2.767" |
| 5.5-F43 | Some replies of the feedback in 3.4 and 3.5 print the marked answer, or give it away; the note beside the assessment promised one question at a time | 3.4, 3.5 | **Departs from the quoted replies, provisional, for the owner:** the replies of P004, P006, P101, P102, P104, P105 and P108 now name the next step and stop before the value; P103's no longer says by how much the typed value is too high; "one at a time" is removed (all eight are listed) |
| 5.5-F44 | The "Predict first" lines of 3.2 stood after the key statement that answers them, and most repeat the quick check | 3.2 | **Provisional, for the owner:** not printed, and removed from the manuscript; the shared concept shape has no place above the key statement |
| 5.5-F45 | Numbers worked out in presentation files | 2.5 | `tightGrippingTensionN`, `slackGrippingTensionN` and `halfRimPullN` added to the model's result, tested against the reference (no existing output changed). Still in `content.ts` and `lesson.ts`, for the owner: the wrong values of the common slips (θ in degrees, μ/cos β, the whole groove angle, T_c at half the limit, all of T_max − T_c taken as rim pull, belts rounded down, ratios inverted) and quotients of model results (the ratio of whole tensions, the V-belt's power over the flat belt's, and the marked "times" of P107). Each is compared with the reference's fixtures |
| 5.5-F46 | Products printed in kilowatts that come out in watts, from figures too short to repeat them; symbols with raw underscores | 3.4, 3.5 | **Corrected:** "… = 4749 W = 4.75 kW", with operands that repeat it, on the screens and in the manuscript; subscripts are Unicode (T₁, T₂, T₀, Tₘₐₓ, Pₛ, μₑ). T_c keeps its underscore: Unicode has no subscript c |
| 5.5-F47 | Specified and not built: the marker's exact entry under More; the third activity's starting-state sentence is under More only | 2.8, 3.3 | **Built (29 December 2026):** under More of the first activity the marker's angle can be typed, 0 to the wrap, with the model's sentences for a value off the arc or no number; a value that prints as the whole wrap (165.6) is the tight end. The third activity's starting state stands under its instruction, reworded as where the learner starts ("You start at …"), with 726.0 N still shown only with the rest of what answers the guess The box rests on reading section 4's "no free entry" as no free entry of a parameter (2.8 asks for exact entry): the typed angle moves only the marker. Provisional, for the owner, as F05's 5.5-F43 |
| 5.5-F48 | `draft/PROMPT.md` still speaks of another chat and of an earlier version; section 6 and the manuscript's header quote the owner's instruction | 6 | For the owner; not changed |
| 5.5-F49 | **Measured, 29 December 2026:** the first activity drew the belt's thickness round the whole wrap on entry, and its guess asks whether the tension half way round is half way between the ends. Radial width of the arc on entry, in CSS pixels, at the slack end / half the wrap / the tight end (Chromium): 7.3 / 10.9 / 16.5 at 320 px; 9.0 / 13.5 / 20.5 at 390 px; 13.2 / 19.8 / 29.9 at 1366 px. The half-way width is 39 % of the way from the thin end to the thick one (1.0 to 1.8 px short of half), and the taper showed in the screenshots: the answer could be read | 3.3, 4 | **Corrected:** until the guess, or until the marker has been to the tight end, the arc is as thick as its tension only as far as the marker has been; the rest is a dashed line, with a sentence under the drawing. The straight parts keep their thickness (the entry of 3.2: the tight side drawn thicker) |
| 5.5-F50 | Specified and missing, not recorded: no mark on an activity that has been explored | 3.3 | **Built:** a tick on the activity's button, read as "(explored)", by the three conditions of 3.3; it stays while the lab is open and is not saved |
| 5.5-F51 | Specified and missing, not recorded: the solved and practice cards had no "Find." line; the worked examples 2 and 5 had no drawing of the pulley with its tight and slack sides | 3.4 | **Built:** the manuscript's six "Find." lines; a pulley drawing, without values, before the graph of P002 and the range line of P005 (the latter shades the wrap needed, as its text alternative says). The solution of P002 (a) now says "(exact for the model)" |
| 5.5-F52 | Specified and missing, not recorded: the second and third activities did not list the values they keep the same; the initial tension was shown without "approximate" in More and in the solved problems | 4, 5.2, FE1 | **Built:** a "Kept the same" line under More (μ, both wraps, mass per metre, tension limit, and for the second activity the speed); "(approximate)" beside the computed initial tension in More, the third activity's start, the worked solution of P005 and the answer labels of P005 and P006. The model's state sentences of 2.6, the question texts that give an initial tension as data and the Assessment are unchanged |
| 5.5-F53 | The marker was placed from the drawing's outer box, which includes its 1 px border, and a drag could start a text selection | 2.8 | **Corrected:** pointer positions are read from the content box, and the press's default is prevented. It is the only pointer mapping of this topic |
| 5.5-F54 | Choosing the flat or the V-belt left the marker where it was; the tension table had two columns headed "State", and broke its pairs of tensions into three lines on a narrow screen | 2.8, 3.3 | **Corrected:** a change of belt puts the marker at the slack end; the two headings name their initial tension; on narrow screens a pair breaks only after its stroke. On a wide screen the third activity's graph stands beside the drawing, not under it (4): left so, for the owner |

## 6. Implementation and readiness

Later T2 files, only after scope approval, F01's and F05's approval and the master Q3/Q4 queue (F06 follows F05): `topic.ts` (2d-only, one surface, no Plant visit), `lesson.ts` (content of section 3, referencing `draft/content.md` blocks once Phase B is accepted), `model.ts` (section 2; takes F05's wraps and speed as input values and imports no other model, 5.5-F34), `Lab.tsx`, original assets F06-FIG1 to F06-FIG10 in `assets/`, `tests/reference.json` cut from the two reference outputs, `tests/model.test.ts`, content, sentence and browser tests. Shared parts likely needed (chapter plan section 5, none built, none approved): the wrap view with tension shown as thickness (shared with F07), the F05 pulley-and-belt drawing, a ratio bar against its limit, a power-against-speed plot. None changes a master contract as far as this file can tell; each needs its own review. No dependency is added. Runtime wave 1 (24 December 2026) has written `model.ts`, `tests/model.test.ts`, a draft manifest `topic.ts` and a placeholder `Lab.tsx`, preview-only and in no build. Runtime wave 2 stage A (24 December 2026) added draft, preview-only `run.ts`, `view.ts`, `content.ts`, `lesson.ts` and their tests. Stage B (28 December 2026) added `Lab.tsx` and the screens (`TryTension.tsx`, `Rig.tsx`, `Figures.tsx`, `PowerPlot.tsx`), their unit and browser tests; the screen audit repair of the same day is 5.5-F40 to F48, and the repair of 29 December 2026 is 5.5-F47 and F49 to F54. F06 is in no build. AGENTS.md item 4 (one topic vertical slice at a time) is unaffected: this is document work under `docs/PARALLEL_AUTHORING.md`.

**Phase B (drafted).** On 24 December 2026 the owner, having been told that Phase B waited on their acceptance of the specifications, instructed "resume the task and finish fully". That is the owner's go-ahead for Phase B of `docs/PARALLEL_AUTHORING.md`. It is not an item-by-item scope review, a source check or a faculty approval; T0 and every readiness gate stay BLOCKED. Under it, `draft/content.md` (the lesson manuscript) and `draft/fixtures.json` (the fixtures of 5.1, written by `reference/make_fixtures.py`) are drafted against this revision.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | This file and `draft/` are drafts, unreviewed. The numbers were computed by two independent scripts with several routes each (5.2); no independent reviewer has read the derivation |
| Source/rights and faculty content review | BLOCKED | No source opened (1.4; T0); the manuscript is unreviewed; FF-1, FF-2, FF-3, FF-4, FF-5, FF-11, FF-15; every `[Memory]` statement |
| Upstream edges | BLOCKED | The F01 concept edge and the F05 model edge are not approved; both drafts are unreviewed (2.7) |
| Scientific and content tests | BLOCKED | The draft model, run adapter, view, content, lesson and screens and their tests exist and pass locally (after the repair of 29 December 2026: 309 of 309 topic unit tests, all 39 fixtures); no independent review of the tests; nothing is qualified |
| Integrated browser/UX/accessibility | BLOCKED | Local only, on a temporary preview admission that is not committed: 16 topic browser tests in each of Chromium, Firefox and WebKit, and in Chromium the accessibility sweep and the identifier sweep, pass. No manual accessibility or faculty review, not admitted to any build |
| Performance/security/export | BLOCKED | Not executed; the export is not built (5.5-F39) |
| Candidate approval and release smoke | BLOCKED | Not deployed; no approval of this file, of the chapter plan or of its decisions FD-1 to FD-13 |

Record of this revision: baseline `9c3debe` (branch `integration/wave1-2026-12-22`), branch `claude/content-f06`, cut from `claude/content-f05` at `9cef9f0` (the F05 draft, itself cut from the F04, F03, F02 and F01 drafts; no F01 to F05 file is changed on this branch), master revision 0.11. Revision 0.3 and the Phase B drafts were made on branch `claude/phase-b-friction` (cut from `integration/wave1-2026-12-22`, where every Phase A specification is merged), from commit `c33640a`; only files of this topic changed. The audit repair of 24 December 2026 was made on the same branch, only in this topic. No reviewer, lock, CI run, artifact or URL exists for topic F06.

## 7. Working decisions awaiting the owner

The chapter plan's owner decisions FD-1 to FD-13 are undecided. On the owner's direction of 22 December 2026 this file proceeds on the plan's recommendation for each one it relies on, to be ratified afterwards. Each line says where the decision is used, so that reversing it is a local edit.

| Decision | Recommendation relied on | Where used here | To reverse |
|---|---|---|---|
| FD-1 Chapter number and name | Directory `chapters/CH05-friction-drives/` as proposed | Header and 5.5 cite the plan by that path; no chapter number is shown to learners | Change the path in the header, 1.4, 5.5 and the reference script's chapter path |
| FD-2 Structure | Chapter 1 and 2 structure: one mode, optional unmarked guess, X1 entry budget, five controls, anatomy V1 to V8, wording rule X10 | 3.3 (whole), 4 Layout, 1.3 scaffolds; lab links only for P001, P002, P005 | Rewrite 3.3 for Guided and Explore modes (master L1, L2 default), add an Explore panel to 4, and give every problem a lab link |
| FD-3 Plant visit | None for now | 3.3, 4 policy row, 6 | Add a station section to 3 and 4 and a second surface policy |
| FD-4 Frames, signs, symbols and words | FS1, FS4, FL1 symbols (T_1, T_2, T_c, T_0, θ, β, v, P), FR1, FR3, FR6, FB1 to FB5, FE1 to FE3, FA1 to FA4, FM3, FM4 rounding | 2.1, 2.4 to 2.6, every answer of 3.4 and 3.5 | Change the symbols and words in 2 to 3 and re-run the script |
| FD-5 The edges of F07 | (a) F06 is the owner of the tension ratio and F07 consumes it | 1.1, 2.7 (offer to F07), F31, 5.5-F11 | F07 would restate e^(μθ) (two owners, master P2); drop the F07 row of 2.7 |
| FD-9 Base branch and sessions | Topic branch cut from the branch the plan sits on; this branch is cut from the F05 branch (`claude/content-f05` at `9cef9f0`), which is cut from the F04, F03, F02 and F01 branches and from `integration/wave1-2026-12-22` | Header record, 6 | Rebase this branch's commits on the accepted base |
| FD-10 Chapter SSOT first | **Not followed**: the plan recommends writing the chapter SSOT (FW-1) before the topic SSOTs; the owner's direction of 22 December 2026 asked for the topic specifications in parallel now | Rules are cited by the plan's IDs as proposals | When FW-1 is written, replace each plan rule ID by its chapter SSOT clause and check that no rule changed |
| FD-13 Records outside the topic | Status entries about this family say "topic F06" | Section 6 record and the hand-over note | Not a decision this file can take; `docs/` is not edited here |

FD-6, FD-7, FD-8, FD-11 and FD-12 are not used by F06 (F06 uses no collar, no G01 edge and no g).

Working decisions of this file where the plan has no recommendation, or where it differs (each needs the owner, and the upstream owner where named):

| ID | Decision taken here | Where used | To reverse |
|---|---|---|---|
| WD-1 | Four ways to fix the tensions (`given`): a tension limit, an initial tension with a load, a pair of tensions, a required power; the last gives the least tensions, the number of belts and the budget of initial tension (5.5-F6) | 2.2, 2.4 to 2.6, 4.1, P003 to P006, P101, P104, F8, F9, F13, F15, F18, F21 | Keep `tension-limit` and `initial-tension` only; P003, P101 and P104 become calculations without a model run, and the budget leaves the model |
| WD-2 | One μ, the same at the point of slipping and while slipping (5.5-F3); the offer to F07 words the relation for a steadily slipping band | 2.1, 2.7 | Add a kinetic coefficient for the `slipping` state and for F07 |
| WD-3 | The tension round the wrap is queried only at the point of slipping; below it the model gives the wrap the load needs (12) and leaves the creep distribution out | 2.4, 2.5, 2.8, A001, A002 More | Add a creep model (out of the plan's scope, FF-1) and query below the limit |
| WD-4 | The governing wrap is the smaller of the two given wraps, with one μ on both pulleys (FB4; 5.5-F7); one wrap may be given alone | 2.2, 2.4, 2.5, F5, F6, F7, F19 | Require both wraps, or add a μ per pulley and govern by the smaller μθ |
| WD-5 | The best speed is the closed form √(T_max/(3m)); no search runs in the model (5.5-F4) | 2.1 Method, 2.5, A003 | Run FM2's grid-and-refinement search and report its result beside the closed form |
| WD-6 | The initial-tension relation is the plan's, with the whole tensions (FB3), labelled approximate (5.5-F5) | 2.4 (9) to (11), 2.5, C4, A002, P001, P005, P006, P105, F10 to F15, F22, F23, F30 | Use (T_1 + T_2)/2 − T_c and re-run the script; the A002 settings and P005 change |
| WD-7 | Named states for the belt too slack to grip (`no-grip`), for the speed at which no power can be sent (`no-power-speed`, valid with power 0) and for a belt over its limit from its own mass (`infeasible`) | 2.5, 2.6, F25, F28, F30 | Fold `no-grip` into `slipping` and treat T_c = T_max as infeasible |
| WD-8 | No input for the sense of rotation and no output for the tight span: the rule "the span that runs onto the driver" is applied by the view from F05's sense | 2.1, 2.4, 2.7 | Add a sense input and a `tightSpan` output of span 1 or span 2 |
| WD-9 | A tight side over the limit while holding is a valid state with its own sentence, not a failure | 2.5, 2.6, 4.1, F36 | Make it `infeasible` with a code |
| WD-10 | A load whose slack side would be at or below T_c is `slipping` with a diagnostic and no tensions | 2.6, F36 | Report the tensions as needed values, however small |
| WD-11 | F07 gets a pure entry `wrapRatio` and a wrap domain of ten turns | 2.2, 2.7, F35 | F07 calls `solve` with m = 0, and its rope is limited to six turns |
| WD-12 | The number of belts gets its worked case as P002 (c); the relation of (3) is also stated for steady slipping | 2.4, 3.2, 3.4, 3.7, F4 | Drop P002 (c); return to FB2's wording |

Other proposals of this file that await faculty or the owner: model domain bounds (2.2), the state band (2.2), the rounding of the effective coefficient, percentages and the number of belts (2.5), marking tolerances (3.6, FF-15), the assessment items and wording (3.5), the new cases P005 and P006 and the parts added to P001 and P004, the Experiment steps, scales and plot ranges (5.5-F17).

## Change log

**Revision 0.1-authoring:** starter. **Revision 0.2 (22 December 2026):** rewritten to the topic template against master revision 0.11, from the chapter plan draft 1.0 section 6.6, with F01's draft as the source of the friction law, F05's draft as the source of the wraps and belt speed and the pattern of this file, and F07's draft (branch `claude/content-f07`) for what F07 needs, on the owner's direction of 22 December 2026 ("Documents only", Phase A). Replaced: sections 1 to 6 of the starter. Kept: the starter's scope ("traction/tension/power; consume wrap", prerequisites F01 and F05, flat and V-belts, centrifugal and initial tension, power limit), its core equations (e^(μθ) on the gripping tensions, T_c = m v², P = (T_1 − T_2) v), its boundary (equality only at the point of slipping) and its hand-check as fixture F06-F0, executed and correct. New: four objectives with mapping (LO3 widened to the budget); the derivation of the ratio from a short piece of belt with F01's law; the V-belt; the governing pulley from F05's wraps; the tight side; power at a limit, best and no-power speeds; the initial tension, the slip power, the least tensions, the budget of initial tension, the number of belts and the wrap needed; the four ways to fix the tensions; input, output and state tables with ranges and sentences; ownership, offers (F07) and consumption (F01, F05) with the gaps; sampling policy; six-section design; three activities with task contracts; six worked and practice cases (two new) with stepwise solutions; eight assessment items with answer rules, tolerances, hints and feedback; export contract; 35 fixtures; findings; working decisions. Added `reference/f06_reference.py` and its output. No owner decision was taken; FD-1 to FD-13 remain open.

**Revision 0.3 (24 December 2026), draft:** reconciled with the other specifications now on the branch. From F05 (0.3): the thin-belt speed confirmed, the slip taken at the driven pulley, the tight span for a clockwise driver (2.1, 2.4, 2.7, WD-8). From F01 (0.3): one μ is μ_s = μ_k = μ. From F07 (0.2): the ratio also holds while slipping steadily; ten turns of rope (the wrap domain was six); the candidate entry `wrapRatio` (2.7, F35). F08 asks nothing. Corrected: "the tension can grow 2.38 times" (it is the gripping tension); the mass-left-out percentage at zero power; an over-limit belt reported only as holding; a slack side at or below T_c under a large load; the belts output when no power is possible; F14's label; no worked case for the number of belts (P002 (c)). Appended section 10 to the reference output (lines 1 to 251 keep their numbers). Phase B drafted on the owner's instruction of 24 December 2026: `draft/content.md`, `draft/fixtures.json`, `reference/make_fixtures.py`. 37 fixtures. Status stays draft; T0 and every gate BLOCKED.

**Audit repair, 24 December 2026 (revision stays 0.3, draft):** after an independent audit (5.5-F25, F26). Manuscript: identifiers, tags and authoring notes moved into comments, descriptive headings, figures numbered with their own briefs and text alternatives (new F06-FIG6 to F06-FIG10), glossary, lab links, working that reproduces from the printed figures, the tight-side rule, the pair of tensions and the range of initial tension taught, "same friction on both pulleys", loads in kW. Specification: 2.5 `budgetFeasible` at the limit, 3.2 to 3.7 to match (P006 (d), P105 (c), P107 wording, key bar in place of a printed thickness scale, "multiplies" for "adds", one name "slip power"), F37 and F38, per-value tolerances in the fixtures, statements about F07 and F08 brought to their revision 0.3 (5.5-F27). Section 11 appended to the reference output; no earlier line moved. No printed answer of an existing case changed. No time estimate was added: none is approved (5.5-F16).

**Revision 0.3, runtime wave 1, 24 December 2026:** `model.ts` and fixture tests as a draft, preview-only; no approval. `estimatedMinutes` 45 as a planning figure (5.5-F28). Findings 5.5-F28 to 5.5-F34; 1.1, 2.5, 2.6, 2.7, 3.1, 5.2 and section 6 corrected accordingly; no fixture, reference script or revision number changed. Status still draft; T0 and every gate BLOCKED.

**Revision 0.3, runtime wave 2 stage A, 24 December 2026:** run, view, content and lesson drafts, preview-only; no approval. Findings 5.5-F35 to 5.5-F38; section 12 of the reference output and the `lesson` block of the fixtures added; two force entries added to `model.ts`; 5.2 and section 6 brought up to date. Status still draft; T0 and every gate BLOCKED.

**Revision 0.3, runtime wave 2 stage B, 28 December 2026:** screens (`Lab.tsx`, the Experiment, the figures and the graph) and their tests, preview-only; no approval; findings 5.5-F39. The Overview was then changed so as not to answer its guess.

**Screen audit repair, 28 December 2026 (revision stays 0.3, draft):** 5.5-F40 to F48; three outputs added to the model; screens, replies, manuscript and tests changed to match. No fixture, reference script or printed answer changed. Status stays draft; T0 and every gate BLOCKED.

**Repair, 29 December 2026 (revision stays 0.3, draft):** 5.5-F47 built and F49 to F54: the belt's thickness round the wrap waits for the guess or the marker; the marker's typed angle; the third activity's starting state on screen; the explored mark; the "Find." lines and two pulley drawings; the "Kept the same" lines and "(approximate)"; pointer positions from the content box. No model equation, fixture, reference script or expected value changed. Status stays draft; T0 and every gate BLOCKED.

**Audit of wave 3, 29 December 2026 (revision unchanged; draft):** 5.5-F47 now records the reading of section 4 that allows the exact-entry box. No change to the screen, the model or a marked answer.
