# Open questions, 22 December 2026

One list of the questions that the draft topics leave open, for the owner and for faculty. Nothing here is answered. "What the draft does now" is provisional: it was decided under the owner's standing delegation of 22 December 2026 so that draft work could go on. All topics stay drafts, and none is in the production build.

Where a row points to a card, answer on the card. The [README](README.md) says how an answer is recorded. Line numbers are those of commit `fff0290`, except in the topic files M02 to M08, where they are those of `cbf12c1`. Reviews named without a link were made by an assistant and are kept outside the repository; they are not faculty reviews.

## For the owner

Questions on scope, records and release. The first six concern the gear topics.

| Topic | Question | What the draft does now | Evidence |
|---|---|---|---|
| G01, G02, G03, G05, G06, G07 | May these gear topics be shown in the review build? | They are shown there as drafts and are not in the production build. G04 is being written and needs the same answer. | [G01 SSOT line 196](../../topics/G01-gear-terminology-ratio/SSOT.md#L196), [G02 SSOT line 198](../../topics/G02-involute-law-of-gearing/SSOT.md#L198), [G03 SSOT line 176](../../topics/G03-contact-path-sliding/SSOT.md#L176), [G05 SSOT line 187](../../topics/G05-simple-compound-reverted-trains/SSOT.md#L187), [G06 SSOT line 182](../../topics/G06-epicyclic-trains/SSOT.md#L182), [G07 SSOT line 186](../../topics/G07-spatial-gear-types/SSOT.md#L186) |
| Gears chapter | May the chapter go on without Plant visit stations? | No gear topic has a station. | [Gears plan line 1023](../../chapters/CH03-gears/MASTER_PLAN.md#L1023) (OG-2) |
| Gears chapter | Is a demonstration of sizes only enough for G07? | G07 shows sizes, in flat drawings, and gives no turning direction for bevel or worm wheels. | [Gears plan line 1026](../../chapters/CH03-gears/MASTER_PLAN.md#L1026) (OG-5) |
| Gears chapter | Is the present order of building right, or should gear trains come first? | The topics are built in the order of the plan. | [Gears plan line 1027](../../chapters/CH03-gears/MASTER_PLAN.md#L1027) (OG-6) |
| Gears chapter | Will five students try each gear topic? | No trial has been held. | [Gears plan line 1030](../../chapters/CH03-gears/MASTER_PLAN.md#L1030) (OG-9) |
| G06 | May torques stay in the topic before faculty answer? | They are the third activity, marked as a draft. | [Gears plan line 1031](../../chapters/CH03-gears/MASTER_PLAN.md#L1031) (OG-10), [PA-21](PROPOSED-AMENDMENTS.md#pa-21) |
| Platform | Which skipped browser tests may the release check accept? | A proposed list is in the check. A skip that is not on it makes the check fail. | [OW-24](OWNER-decisions.md#ow-24), [the check](../../scripts/verify-test-reports.mjs) |
| Platform | Should the security policy now block, and not only report? | It only reports, and two reports are known. | [OW-06](OWNER-decisions.md#ow-06), [PA-24](PROPOSED-AMENDMENTS.md#pa-24) |
| Platform | Which licence, if any? | No licence: all rights reserved. | [OW-01](OWNER-decisions.md#ow-01) |
| Platform | Which phones and which laptop are the reference devices? | Two working profiles are used. No real device has been measured. | [OW-07](OWNER-decisions.md#ow-07) |
| M01, M06 | Are flat drawings enough for these two Experiments? | Both Experiments are flat; the 3D machines are in the Plant visit. | [OW-09](OWNER-decisions.md#ow-09), [PA-14](PROPOSED-AMENDMENTS.md#pa-14) |
| M01 | May M01 read the M04 model for its engine, and how is that declared? | It reads the model without declaring it, because a declaration would close a circle of dependencies. | [OW-11](OWNER-decisions.md#ow-11), [PA-15](PROPOSED-AMENDMENTS.md#pa-15) |
| M01 | May the notebook show the model version to a learner? | It appears when the learner opens "View record details". The master allows it only in technical exports. | [M01 notebook record](../../topics/M01-links-joints/evidence.ts), [Master SSOT line 208](../../SSOT.md#L208) |
| M03 | Which version number does the M03 model carry? | Links and run records say `1.0.0-draft`; the manifest says `0.1.0`. | [PA-22](PROPOSED-AMENDMENTS.md#pa-22) |
| M03 | What exactly must a link to a case contain (questions (a) to (g))? | The narrowest reading of the master is built. | [M03 SSOT line 561](../../topics/M03-four-bar/SSOT.md#L561), [OW-17](OWNER-decisions.md#ow-17) |
| K06 | Is the K06 model version still 0.1.0? | It was left at 0.1.0. | [OW-21](OWNER-decisions.md#ow-21), [K06 SSOT](../../topics/K06-slider-crank-acceleration/SSOT.md) |
| M02, M04 to M08 | Are the names given to the models and sign conventions in the run records right? | The records use names chosen while they were written, for example `M04-xy-ccw-v1` and `planar-fixed-frame-v1`. | [OW-14](OWNER-decisions.md#ow-14), [M02 run record](../../topics/M02-mobility-mechanisms/run.ts), [M04 run record](../../topics/M04-single-slider-crank-inversions/run.ts), [M08 run record](../../topics/M08-mechanism-synthesis/run.ts) |
| M02 | Is a set of links in separate groups "unsupported"? | Yes; the record names the groups. | [M02 SSOT line 29](../../topics/M02-mobility-mechanisms/SSOT.md#L29) |
| M08 | Is a blade that only slides, with no pivot, a valid result? | Yes; the pivot is left out of the record. | [M08 SSOT line 65](../../topics/M08-mechanism-synthesis/SSOT.md#L65) |
| K04 | Is a centre at infinity a valid result? | Yes; the record marks the centre as "at infinity". | [K04 SSOT line 314](../../topics/K04-instantaneous-centres/SSOT.md#L314) |
| K02, K04 | Should a rod too short to pass 90° get the same status in both topics, very close to the limit? | Within 10⁻¹⁰ of the limit K02 says "singular" and K04 says "infeasible". | [OW-20](OWNER-decisions.md#ow-20), [K02 SSOT](../../topics/K02-slider-crank-velocity/SSOT.md), [K04 SSOT](../../topics/K04-instantaneous-centres/SSOT.md) |
| M03, K01, K04, K05 | Which status has a four-bar with four equal links when all lie in one line? | M03 says "underdetermined"; K01, K04 and K05 say "singular". | [OW-20](OWNER-decisions.md#ow-20), [M03 model](../../topics/M03-four-bar/model.ts), [K01 model](../../topics/K01-relative-velocity-four-bar/model.ts) |
| M04, M07 | Must a run that stops at a limit list the intervals in which it is valid? | It lists none and says so. | [PA-23](PROPOSED-AMENDMENTS.md#pa-23) |
| Private notes | Is it enough that the notes' name, hash and dimensions leave the current files? | They were removed from the plans and records. Three lines of the Chapter 1 SSOT and the Git history still hold them. | [OW-04](OWNER-decisions.md#ow-04), [PA-03](PROPOSED-AMENDMENTS.md#pa-03), [PA-07](PROPOSED-AMENDMENTS.md#pa-07) |
| Private notes | Who checks the notes against the topics, and may exact problems be used? | Nobody has checked. The problems have new numbers. | [OW-08](OWNER-decisions.md#ow-08), [OW-05](OWNER-decisions.md#ow-05) |
| Records | What happens to pull requests 65, 66, 90 and 91 and to the old branches? | They are untouched, and 90 and 91 are recorded as not confirmed. | [OW-02](OWNER-decisions.md#ow-02), [OW-03](OWNER-decisions.md#ow-03) |
| Chapters 1 and 2 | Are the two chapter specifications approved? | Both are drafts. | [OW-12](OWNER-decisions.md#ow-12), [OW-13](OWNER-decisions.md#ow-13) |
| Stations | Who confirms the look of the stations and the rights in the pictures? | The look is used in the review build. The rights line is recorded as not verified. | [OW-30](OWNER-decisions.md#ow-30) |
| Release | When is the design frozen, and where will the lab be hosted? | There is no freeze and no production host. | [OW-31](OWNER-decisions.md#ow-31) |
| Chapter 6 | Which labels and which scope do the Chapter 5 and 6 plans use? | Two chapters use the same labels for different questions. | [PA-28](PROPOSED-AMENDMENTS.md#pa-28) |

## For faculty: Chapter 1, mechanisms and machines

These are the questions that the draft lessons raised or that they now depend on. The [Chapter 1 pack](CH01-faculty-decisions.md) has the rest.

| Topic | Question | What the draft does now | Evidence |
|---|---|---|---|
| M02, M03 | Which engineering names should students learn for the two rules? | "Kutzbach criterion" and "Grashof's rule" are given once, after the plain words. | [C1-01](CH01-faculty-decisions.md#c1-01) |
| M04, M07 | What are the ends of the stroke and the clamp's in-line pose called? | M04 gives "top" and "bottom dead centre" once; M07 says "toggle position". | [C1-02](CH01-faculty-decisions.md#c1-02), [PA-17](PROPOSED-AMENDMENTS.md#pa-17) |
| M03, M04, M06 | Which fixed link gives which machine? | A working list is written down and waits for a check against figures. | [C1-03](CH01-faculty-decisions.md#c1-03), [C1-05](CH01-faculty-decisions.md#c1-05) |
| M07 | What does the letter c mean in the steering condition? | c is the distance between the steering pivots. | [C1-07](CH01-faculty-decisions.md#c1-07) |
| M07, M08 | Which source do these two topics follow? | Only the toggle clamp and the two-position pivot are taught. | [C1-06](CH01-faculty-decisions.md#c1-06) |
| M03 | Are the M03 link lengths right, with the change point 40, 60, 60, 80 mm? | They are used as teaching values. | [C1-11](CH01-faculty-decisions.md#c1-11) |
| M07, M08 | Are the clamp dimensions and the second M08 case good teaching values? | They are used and are called no real product. | [C1-13](CH01-faculty-decisions.md#c1-13) |
| All stations | Are the "What did you learn" lines right? | Eight lines are shown as drafts; the one for station 5 is new. | [C1-14](CH01-faculty-decisions.md#c1-14), [M05 SSOT line 33](../../topics/M05-quick-return-mechanisms/SSOT.md#L33) |
| M02 | May the count of freedoms in space and in the plane stand side by side? | One bridging sentence joins them. | [C1-16](CH01-faculty-decisions.md#c1-16) |
| M03 | What is a loop called in which no link can turn fully? | "Triple-rocker", once, after "all links rock". | [C1-17](CH01-faculty-decisions.md#c1-17) |
| M03 | How should Play pass a pose in which all links lie in one line? | It stops there. The learner may then choose the other way to go on. | [C1-28](CH01-faculty-decisions.md#c1-28) |
| M03 | At that pose, is a sudden change of the output speed good teaching? | With 80 mm fixed and the 40 mm link driven, the output rate per unit of input goes from 0.81 to −0.14 if the learner takes the other way. On the smooth way it stays 0.81. | [C1-28](CH01-faculty-decisions.md#c1-28), [M03 SSOT line 592](../../topics/M03-four-bar/SSOT.md#L592) |
| M04 | Is a piston compressor a good example? | It is used, with the word "piston". | [C1-19](CH01-faculty-decisions.md#c1-19) |
| M04 | Is the crank angle measured from the right position? | It starts at the extended position, also in K02 and K06. | [C1-20](CH01-faculty-decisions.md#c1-20) |
| M04 | May the Experiment give the stroke before both ends are reached? | The sentence under the drawing gives it after the first move. | [PA-25](PROPOSED-AMENDMENTS.md#pa-25) |
| M04 | Are the part names of the lesson the right ones? | The key says "Piston (the slider)" and "Cylinder (the fixed guide)". | [C1-21](CH01-faculty-decisions.md#c1-21) |
| M05 | Is the ratio cutting time ÷ return time, and is it called "time ratio"? | Yes, in M05 and K03. | [C1-22](CH01-faculty-decisions.md#c1-22) |
| M05 | May the ram pin pass beside the slot? | The proportions stay, and one sentence explains it. | [C1-23](CH01-faculty-decisions.md#c1-23) |
| M06 | Are the draft wording, the fourth part of the Scotch yoke and the offsets right? | The part is a small "sliding piece"; the offsets are teaching values. | [C1-25](CH01-faculty-decisions.md#c1-25), [C1-12](CH01-faculty-decisions.md#c1-12), [M06 SSOT](../../topics/M06-double-slider-inversions/SSOT.md) |
| M07 | Is the handle angle measured from the right line, and how close must an answer for the turn of an arm be? | The problems count back from the in-line position, and the Experiment counts from its stop, 5° past it. Angles are accepted within 0.5°. | [M07 SSOT line 68](../../topics/M07-special-linkages/SSOT.md#L68), [C1-34](CH01-faculty-decisions.md#c1-34) |
| M08 | Is 0.2° the right margin for the turn of the blade? | 0.2° is used, which is narrower than the chapter rule. | [M08 SSOT](../../topics/M08-mechanism-synthesis/SSOT.md), [C1-34](CH01-faculty-decisions.md#c1-34) |
| All topics | How close must a typed answer be? | Angles 0.5°, lengths 0.5 percent, times and ratios 2 percent. | [C1-34](CH01-faculty-decisions.md#c1-34) |
| M01 | Who checks the science and the 34 keyed answers? | No teacher has checked them. | [M01 SSOT line 51](../../topics/M01-links-joints/SSOT.md#L51) |
| M01 | Are the fixed joint and "Name the parts" right for this course? | Both are built; the cam contact is left out. | [C1-31](CH01-faculty-decisions.md#c1-31), [PA-15](PROPOSED-AMENDMENTS.md#pa-15) |

## For faculty: Chapter 2, kinematics

The [Chapter 2 pack](CH02-faculty-decisions.md) has the rest.

| Topic | Question | What the draft does now | Evidence |
|---|---|---|---|
| K02, K06 | Which names of the two dead centres should students learn? | Only "extended stop" and "folded stop" are used. | [C2-02](CH02-faculty-decisions.md#c2-02), [PA-17](PROPOSED-AMENDMENTS.md#pa-17) |
| All topics | Which book's letters and terms are examined? | The present letters stay. | [C2-01](CH02-faculty-decisions.md#c2-01) |
| K04 | Is K04 in the syllabus? | It is an extension topic. | [C2-04](CH02-faculty-decisions.md#c2-04) |
| K06 | Is it right to say that the acceleration is greatest at the extended stop only? | The lesson says so for this rig. | [PA-13](PROPOSED-AMENDMENTS.md#pa-13) |
| K01 | Should the velocity image of a point beside the rod line be taught? | Only points on the line are taught. | [K01 SSOT line 285](../../topics/K01-relative-velocity-four-bar/SSOT.md#L285) |
| K02, K06 | Should Klein's construction be taught? | It is not built. | [K02 SSOT line 298](../../topics/K02-slider-crank-velocity/SSOT.md#L298), [K06 SSOT line 335](../../topics/K06-slider-crank-acceleration/SSOT.md#L335) |
| K03, K04 | Should the speed of any point of the rod be found from its instantaneous centre? | It is not built. | [K03 SSOT line 292](../../topics/K03-compound-linkage-velocity/SSOT.md#L292), [K04 SSOT line 288](../../topics/K04-instantaneous-centres/SSOT.md#L288) |
| K03, K04 | Should the two points that lie together at the block be named "coincident points" before K07? | It is not built as a lesson step. | [K03 SSOT line 292](../../topics/K03-compound-linkage-velocity/SSOT.md#L292), [K04 SSOT line 288](../../topics/K04-instantaneous-centres/SSOT.md#L288) |
| K05 | Should the acceleration image be taught? | It is not built. | [K05 SSOT line 299](../../topics/K05-four-bar-acceleration/SSOT.md#L299) |
| K03 | What should the "cut" label say when the motor turns the other way? | The stroke to the left is called "cut" in either direction, so the two greatest speeds change places. | [K03 SSOT line 298](../../topics/K03-compound-linkage-velocity/SSOT.md#L298) |
| K04 | Should the lesson have a list of all six centres, and a point on the rim that can be tapped? | Neither is built. | [K04 SSOT line 133](../../topics/K04-instantaneous-centres/SSOT.md#L133) and [line 135](../../topics/K04-instantaneous-centres/SSOT.md#L135) |
| K07 | Is the new opening question good, "When is there a Coriolis part?" | It is a draft. | [C2-14](CH02-faculty-decisions.md#c2-14) |
| K07 | Is a worked example with a plain turning arm needed? | A practice problem uses the plain arm, and no worked example shows one. | K05 to K07 development review, 22 December 2026 |

## For faculty: Chapter 3, gears

There is no decision pack for this chapter yet. The labels FG are those of the Gears plan.

| Topic | Question | What the draft does now | Evidence |
|---|---|---|---|
| All topics | Which symbols do the notes use for teeth, speed and pressure angle? | The ratio is always written in full as ω2/ω1. | [Gears plan line 966](../../chapters/CH03-gears/MASTER_PLAN.md#L966) (FG-1) |
| G01 to G04 | Which tooth system is the standard, and is 14.5° taught? | 20° full depth; 14.5° is an option. | [Gears plan line 967](../../chapters/CH03-gears/MASTER_PLAN.md#L967) (FG-2) |
| G03 | How do the notes define the contact ratio, and what do they call the arc? | Path of contact over base pitch. | [Gears plan line 968](../../chapters/CH03-gears/MASTER_PLAN.md#L968) (FG-3) |
| G04 | Which form of the minimum-teeth formula do the notes use? | The plan has a working form; the topic is being written. | [Gears plan line 969](../../chapters/CH03-gears/MASTER_PLAN.md#L969) (FG-4) |
| G04 | Is more than a sentence on undercut wanted, and is profile shift wanted? | The plan leaves profile shift out. | [Gears plan line 970](../../chapters/CH03-gears/MASTER_PLAN.md#L970) (FG-5) |
| G06 | Are torques in the syllabus, which method comes first, and is the bevel differential taught? | The table comes first. Torques are a draft activity. | [Gears plan line 971](../../chapters/CH03-gears/MASTER_PLAN.md#L971) (FG-6) |
| G06 | Which torques count as positive? | Torques applied from outside, anticlockwise positive. | [G06 SSOT line 182](../../topics/G06-epicyclic-trains/SSOT.md#L182) |
| G03 | What is the name and form of the sliding-speed result? | A working form is used. | [Gears plan line 972](../../chapters/CH03-gears/MASTER_PLAN.md#L972) (FG-7) |
| G07 | Is this topic in the syllabus, and how deep? | Sizes only, for helical, bevel and worm gears. | [Gears plan line 973](../../chapters/CH03-gears/MASTER_PLAN.md#L973) (FG-8) |
| G07 | Should students learn which way a bevel or worm wheel turns? | Two rules are written in the topic file and are on no page. | [G07 SSOT line 186](../../topics/G07-spatial-gear-types/SSOT.md#L186) |
| G07 | Where should students practise the "say why" part of the first objective? | No question marks it. | G07 development review, 22 December 2026 |
| All topics | Do the numbers fit the problems in the notes, as far as rights allow? | All numbers are new. | [Gears plan line 974](../../chapters/CH03-gears/MASTER_PLAN.md#L974) (FG-9) |
| All topics | Are the statements written from memory, and all draft sentences, right? | They are marked as drafts. | [Gears plan line 975](../../chapters/CH03-gears/MASTER_PLAN.md#L975) (FG-10) |
| G01, G03, G04 | How far should internal gears go? | Ratio and centre distance only. | [Gears plan line 976](../../chapters/CH03-gears/MASTER_PLAN.md#L976) (FG-11) |
| G03, G04 | Are the words "interference point", "limit" and "clear" right? | They are used as drafts. | [Gears plan line 977](../../chapters/CH03-gears/MASTER_PLAN.md#L977) (FG-12) |
| G02 | Is drawing an involute examined, and how exact must it be? | The construction is taught; 0.2 mm is accepted. | [Gears plan line 978](../../chapters/CH03-gears/MASTER_PLAN.md#L978) (FG-13) |
| All topics | How should answers be rounded? | 0.5 percentage points for the shares in G03; 0.5 percent for other calculated values. | [Gears plan line 979](../../chapters/CH03-gears/MASTER_PLAN.md#L979) (FG-14) |
| All topics | Are the "wrong ideas" those that you see in scripts? | They were written without scripts. | [Gears plan line 980](../../chapters/CH03-gears/MASTER_PLAN.md#L980) (FG-15) |
| G02 | Should students see a tooth shape that is not an involute? | It is not built. | [Gears plan line 981](../../chapters/CH03-gears/MASTER_PLAN.md#L981) (FG-16) |
| G05 | Should a pinion, a ring and a second pinion inside it be taught as an idler train? | The model has no input for it and refuses a ring as an idler. | [G05 SSOT line 189](../../topics/G05-simple-compound-reverted-trains/SSOT.md#L189) (FQ-G05-1), [PA-18](PROPOSED-AMENDMENTS.md#pa-18) |
| G03 | Is a solved problem needed for the fourth objective? | There is none. | G03 development review, 22 December 2026 |

## For faculty: Chapters 5 and 6

Only plans exist for these chapters. The rows are questions on which the plans disagree; each plan has its own full list.

| Topic | Question | What the draft does now | Evidence |
|---|---|---|---|
| Chapters 5 and 6 | Which value of g does the course use? | 9.81 m/s² in Chapter 5, 9.80665 m/s² in Chapter 6. | [PA-26](PROPOSED-AMENDMENTS.md#pa-26) |
| Chapter 6 | Is the moment of inertia written I or J? | The Dynamics plan writes I and the Vibrations plan writes J. | [PA-27](PROPOSED-AMENDMENTS.md#pa-27) |
| Chapter 6 | Which names of the dead centres does Dynamics use? | It follows Chapter 2 until the answer is given. | [PA-17](PROPOSED-AMENDMENTS.md#pa-17) |
