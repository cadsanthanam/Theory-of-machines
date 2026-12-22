# Decision pack for the owner

Prepared 22 December 2026 against commit `2f8ea5d`. This is a working paper, not a specification. It approves nothing and closes nothing: every topic stays a draft and no topic is available in the production build. How to record an answer is in the [README](README.md).

**How to use it.** Each card asks one question and can be answered on its own. The proposals were written by an AI agent from the repository alone. File and line references were checked at `2f8ea5d`. Three other sessions are working on related points today (the run contract, the station export and the shared engine drawing); their results are not in this pack, and cards [OW-11](#ow-11), [OW-14](#ow-14) and [OW-15](#ow-15) say so.

**Answer first.** [OW-01](#ow-01) to [OW-05](#ow-05) concern what is public today. [OW-09](#ow-09), [OW-12](#ow-12) and [OW-13](#ow-13) hold the gates of both chapters. Teaching questions are in the packs for [Chapter 1](CH01-faculty-decisions.md) and [Chapter 2](CH02-faculty-decisions.md). They include the wording questions raised by M02 to M06: [C1-01](CH01-faculty-decisions.md#c1-01), [C1-02](CH01-faculty-decisions.md#c1-02), [C1-16](CH01-faculty-decisions.md#c1-16) to [C1-27](CH01-faculty-decisions.md#c1-27) and [C1-34](CH01-faculty-decisions.md#c1-34).

## All cards on one page

| Card | Question in short | Repository id | Proposal | Blocks |
|---|---|---|---|---|
| | **1. What is public today: rights, records and branches** | | | |
| [OW-01](#ow-01) | Which licence, if any | D2; OI-14 (licence) | No recommendation | Any release, reuse by others, and the rights line in every asset record |
| [OW-02](#ow-02) | Pull requests 65, 66, 90 and 91 | Audit line 427; STATUS lines 16 and 24 | Confirm 90 and 91; then decide 65 and 66 | The record of the review site, the chapter summary page, the walk (plan phase 3) and the remaining part of findings A-01 and A-15 |
| [OW-03](#ow-03) | Old remote branches | STATUS line 54; Branch inventory, "Open" | Delete the merged ones, keep a list | Nothing directly; it lowers the risk of a wrong merge |
| [OW-04](#ow-04) | The private notes' name, hash and two problems' dimensions | OI-14; SR-01; M02 rights question | Remove them from the current files | Rights clearance under OI-14 |
| [OW-05](#ow-05) | Rights to problems taken from the notes | OI-14 (rights), P4 | New numbers until written permission exists | Any exact problem from the notes, and part of [C1-10](CH01-faculty-decisions.md#c1-10) and [C2-05](CH02-faculty-decisions.md#c2-05) |
| [OW-06](#ow-06) | A content security policy for the review site | OI-13; D2; STATUS "Live review preview" | Measure, then switch it on | Production hosting under D2; closing OI-13 |
| | **2. Gates of the two chapters** | | | |
| [OW-07](#ow-07) | Reference devices | OI-12, D9, X-4, Q12; audit decision 8 | Name two phones and one laptop | The station gates of both chapters, OI-12, X-4, Q12 and the thresholds of rule PV9 |
| [OW-08](#ow-08) | Who checks the private notes against the topics | OI-01, D12 | Owner, one topic at a time | Every claim that rests on the notes |
| [OW-09](#ow-09) | The M01 gate | OI-10; M01 Q4 checklist; U7; STATUS "M01 F05" | Fix the view policy, then list what M01 needs | The release queue of all topics (master Q3 and Q4) |
| [OW-10](#ow-10) | Who owns the model for the cam contact and for shared examples | OI-09, OI-15; P4-7 | Topic-owned simple drawing | The contact activity of M01 |
| [OW-11](#ow-11) | The M01 station is built from the M04 station | Boundary list, groups 3 and 4; Q3; A3 | Make the engine a shared exhibit | The boundary rule A3 without exceptions; the M01 gate |
| [OW-12](#ow-12) | Chapter 2: approval, order and the missed early trial | AM-K1, F18, C10.2, CK-41, Q11 | Record the exception, adopt the order | Chapter 2 acceptance (CK-41) |
| [OW-13](#ow-13) | Chapter 1: approval of the chapter specification | C0.1, OI-17, D12 | Approve the common rules now, topic parts later | Chapter adoption; the wording of every "draft" note that points to it |
| | **3. Platform contracts** | | | |
| [OW-14](#ow-14) | Common run record (S2) for all models | S2; STATUS line 48 | Adopt it topic by topic, Chapter 2 first | S2 conformance, and with it full exports ([OW-15](#ow-15)) and saved evidence |
| [OW-15](#ow-15) | What a station's saved file must contain | E2 | Add the inputs first | E2 conformance for stations |
| [OW-16](#ow-16) | Play in a hidden browser tab | U4; chapter change log 0.16 | Amend the master to match | U4 conformance of stations 1 to 8 |
| [OW-17](#ow-17) | One form for links that open a given case | U1; M03 questions (a) to (g) | Keep both, by purpose | Share links in all topics; the U1 wording |
| [OW-18](#ow-18) | K04 calculates two velocities that K02 owns | KM1, P2; K04 `engineVelocities` | Accept it as a method of its own | KM1 conformance of K04 |
| [OW-19](#ow-19) | The error limit of 10⁻¹⁵ in one K07 test | K07-F16 | Raise the limit to 10⁻¹⁴ | Nothing today |
| [OW-20](#ow-20) | Where a topic file and its model disagree | K02-F21, F22; K03-F19; K06-F20; K07-F5; K04-F8 to F12 | Correct the files, except one case | Agreement between files and tests in K02, K03, K04, K06 and K07 |
| [OW-21](#ow-21) | When does a model's version number change? | K04 `modelApiVersion`; P3 | Raise K04 to 0.2.0 and write the rule | Nothing today; it matters for saved results |
| [OW-22](#ow-22) | Word limits for problems, questions and hints | KF3, Q13; content tests of K01 to K07 | Write one limit | Nothing today; the tests have no rule behind them |
| | **4. Checks, browsers and hosting** | | | |
| [OW-23](#ow-23) | Scroll and focus when only the case or the tab part changes | `ScaffoldShell`, U1 | Reset when the view changes | Nothing; a small accessibility fault remains |
| [OW-24](#ow-24) | Browser tests that pass without checking anything in production mode | `verify-test-reports.mjs`; Q4 | Leave them out of production runs, or mark them | A meaningful production gate (master Q4) |
| [OW-25](#ow-25) | Two failures in WebKit (the engine of Safari) | Two WebKit failures | Fix the first, find the cause of the second | The three-browser gate |
| [OW-26](#ow-26) | View without 3D: live drawing or still pictures | PV9; C-07; audit decision 9 | Drawing is enough, reword PV9 | PV9 conformance of all stations |
| [OW-27](#ow-27) | Let browsers keep files that never change | C-04, P1-2; audit decision 4 | Yes | Plan item P1-2 |
| | **5. Records, look and order of work** | | | |
| [OW-28](#ow-28) | Who is named as the author of commits | Commit authorship | One rule from now on | Nothing; the record stays mixed |
| [OW-29](#ow-29) | The status line about Python | STATUS line 39 | Correct it at the next status update | Nothing |
| [OW-30](#ow-30) | Look of the stations, and rights in the rendered pictures | OI-11, PV12; plant plans | Approve the look; confirm the Blender question | The rights line of all station assets; station sign-off ([C1-33](CH01-faculty-decisions.md#c1-33)) |
| [OW-31](#ow-31) | Design freeze and the final host | UI-06H; D1 | Freeze after the student trial | The production release; the visual gate of M01 |
| [OW-32](#ow-32) | Sentences that no longer describe the code | AGENTS item 7; several stale lines | One housekeeping change | Nothing; it avoids mistakes |
| [OW-33](#ow-33) | Order of the large pieces of work | Audit decisions 6, 7 and 10; N7 | Lessons first, then the walk | The plan for phases 3 to 6 |
| [OW-34](#ow-34) | How the 2 MiB limit of a station is counted | AM-10, Q2 | Confirm the method | AM-10 and the meaning of the build check |
| [OW-35](#ow-35) | The line "Checked drawings 0/0" | M04 and M06 `reading.css` | Hide it in the shared page | Nothing |
| [OW-36](#ow-36) | The later "industrial experience" proposal | Deferred gamification proposal, G0 | Leave it deferred | Nothing in the present work |

## 1. What is public today: rights, records and branches

<a id="ow-01"></a>

### OW-01 · Which licence, if any

Repository id: D2; OI-14 (licence)

**Question.** Under which licence, if any, may others use the code and the teaching content?

- **Why it matters.** The repository is public but has no licence file. Colleges and students cannot tell what they may do with it.
- **Where it lives.** [Master SSOT line 294](../../SSOT.md#L294), [STATUS line 52](../../docs/STATUS.md#L52), [Chapter 1 SSOT line 490](../../chapters/CH01-mechanisms-machines/SSOT.md#L490); [package.json](../../package.json).
- **What the lab does today.** There is no licence file and no licence field in the package file. The master names MIT for code and CC BY 4.0 for content as candidates only.

| Option | What would change |
|---|---|
| A. MIT for code, CC BY 4.0 for content | Two licence files, a licence field (the owner's edit), the Licences page. Third-party notices stay separate |
| B. No licence for now, stated openly | One sentence in the README and on the Licences page: all rights reserved for the present |
| C. Another licence | As A with your text |

**No recommendation.** A licence is a legal act of the rights holder, and an institution may hold part of the rights. If more time is needed, B at least removes the doubt. Settle [OW-04](#ow-04) and [OW-05](#ow-05) before A.

**Blocked until answered.** Any release, reuse by others, and the rights line in every asset record.

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-02"></a>

### OW-02 · Pull requests 65, 66, 90 and 91

Repository id: Audit line 427; STATUS lines 16 and 24

**Question.** Did you authorise pull requests 90 and 91, and what should happen to the open drafts 65 and 66?

- **Why it matters.** Number 90 put the present build on the review site. The project rules require the owner's word for that, and none is recorded.
- **Where it lives.** [STATUS line 16](../../docs/STATUS.md#L16), [STATUS line 24](../../docs/STATUS.md#L24); [Chapter 1 audit line 303](../../docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md#L303), [Chapter 1 audit line 427](../../docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md#L427).
- **What the lab does today.** 90 (development to main) and 91 (into development) are merged. 65 (chapter summary page) and 66 (single-window walk) are open. Some corrections and the walk wait for them.

Their content could not be read for this pack: the branches are not in this copy and no GitHub tool is installed here. Their number and state are quoted from the status file.

| Option | What would change |
|---|---|
| A. Confirm 90 and 91; have 65 and 66 brought up to date and reviewed one after the other | STATUS gets one line. Two review sessions follow; 65 first, because 66 depends on it |
| B. Confirm 90 and 91; close 65 and 66 and build again from the present code | The ideas stay in the plan documents. Work is repeated |
| C. Do not confirm | State what should be reverted. The review site then needs a new promotion |

**Proposal (not a decision).** Option A. The audit names 65 as the step before the walk. Whether 65 still merges cleanly was not tested.

**Blocked until answered.** The record of the review site, the chapter summary page, the walk (plan phase 3) and the remaining part of findings A-01 and A-15.

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-03"></a>

### OW-03 · Old remote branches

Repository id: STATUS line 54; Branch inventory, "Open"

**Question.** May merged and superseded remote branches be deleted, and should any of the old runtime drafts be ported?

- **Why it matters.** 128 branches make it easy to start from the wrong one. One of them would remove most of the project if merged.
- **Where it lives.** [STATUS line 54](../../docs/STATUS.md#L54), [Branch inventory line 35](../../docs/BRANCH_INVENTORY.md#L35), [Branch inventory line 36](../../docs/BRANCH_INVENTORY.md#L36).
- **What the lab does today.** 72 of the 128 remote branches are not merged into development (counted again for this pack). The branch learner-interface-polish holds only six files and must not be merged. Nothing is deleted.

| Option | What would change |
|---|---|
| A. Delete the merged branches; tag the unmerged ones you want to keep; delete the rest later | Repository housekeeping by the owner. The inventory gets the list of names and commits first |
| B. Keep all, protect against mistakes | One warning line in the inventory for learner-interface-polish |
| C. Delete everything but development and main | Old drafts and evidence would be lost unless tagged first |

**Proposal (not a decision).** Option A. A list of names and commit ids makes every deletion reversible for some time. On porting: the lessons of M02 to M06 were written again from the specifications, so there is little reason to port the old runtime drafts.

**Blocked until answered.** Nothing directly; it lowers the risk of a wrong merge.

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-04"></a>

### OW-04 · The private notes' name, hash and two problems' dimensions

Repository id: OI-14; SR-01; M02 rights question

**Question.** May the public files keep the file name and hash of the private lecture notes and the given dimensions of two of their problems?

- **Why it matters.** The project rule is that private notes stay private. A file name can identify the author or the course.
- **Where it lives.** [STATUS line 51](../../docs/STATUS.md#L51), [Chapter 1 SSOT line 458](../../chapters/CH01-mechanisms-machines/SSOT.md#L458), [Chapter 1 SSOT line 301](../../chapters/CH01-mechanisms-machines/SSOT.md#L301), [M03 SSOT line 25](../../topics/M03-four-bar/SSOT.md#L25), [audit and migration record, line 61](../../AUDIT_AND_MIGRATION.md#L61), [archived SSOT, lines 36 and 42](../../archive/SSOT-v0.1-reference-only.md#L36); case table question: [M02 SSOT line 57](../../topics/M02-mobility-mechanisms/SSOT.md#L57).
- **What the lab does today.** Name and hash stand in four files. The dimensions stand in the Chapter 1 specification and in the Chapter 1 plan ([Chapter 1 plan line 200](../../chapters/CH01-mechanisms-machines/MASTER_PLAN.md#L200)). For M02, a session asked whether the table of counting cases comes from a source that needs clearance; it found no answer in the repository.

| Option | What would change |
|---|---|
| A. Replace the name and hash by "private source 1" and keep the pair in a private record | Content: four files, one of them in the archive. Tests: none. The old text stays in the Git history |
| B. As A, and also clean the Git history | All commit ids change, and every recorded commit reference becomes wrong. Not reversible in practice |
| C. Keep them; the owner of the notes agrees | Record the consent |

**Proposal (not a decision).** Option A. It stops further spread with little work. The dimensions are plain numbers, but their use as a teaching case is a rights question for [OW-05](#ow-05). Please answer the M02 question at the same time.

**Blocked until answered.** Rights clearance under OI-14.

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-05"></a>

### OW-05 · Rights to problems taken from the notes

Repository id: OI-14 (rights), P4

**Question.** May problems from the lecture notes be used, and who can give written permission?

- **Why it matters.** The chapter file notes that the problems resemble standard textbook examples. The notes' author may not hold the rights.
- **Where it lives.** [Chapter 1 SSOT line 490](../../chapters/CH01-mechanisms-machines/SSOT.md#L490), [Chapter 2 SSOT line 251](../../chapters/CH02-kinematics/SSOT.md#L251).
- **What the lab does today.** The topic files say that all problems use newly chosen numbers. One exception was found on a second check: the first practice problem of K03 and of K07 uses the same pivot distance and crank length as one problem of the notes, as the Chapter 1 files state it. Whether that is chance is not known.

| Option | What would change |
|---|---|
| A. Continue with new numbers only | Nothing changes. [C2-05](CH02-faculty-decisions.md#c2-05) is answered by naming problem types |
| B. Ask for written permission for named problems | A record of the permission, kept privately, with a public line that it exists |

**Proposal (not a decision).** Option A. It teaches the same method and avoids a long clearance.

**Blocked until answered.** Any exact problem from the notes, and part of [C1-10](CH01-faculty-decisions.md#c1-10) and [C2-05](CH02-faculty-decisions.md#c2-05).

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-06"></a>

### OW-06 · A content security policy for the review site

Repository id: OI-13; D2; STATUS "Live review preview"

**Question.** Should the review site send a content security policy, and may a session measure what the 3D stage needs?

- **Why it matters.** This policy tells the browser which scripts it may run. The master asks for it, and the review site is public.
- **Where it lives.** [Master SSOT line 294](../../SSOT.md#L294), [Chapter 1 SSOT line 489](../../chapters/CH01-mechanisms-machines/SSOT.md#L489), [STATUS line 149](../../docs/STATUS.md#L149); [scripts/verify-dist.mjs line 22](../../scripts/verify-dist.mjs#L22).
- **What the lab does today.** The preview build sends five other security headers (no indexing, no type sniffing, no referrer, restricted permissions, no framing) but no such policy. Only the old static M03 page has one in its own header file.

| Option | What would change |
|---|---|
| A. Measure in report-only mode, then enforce | Code: one header line and its build test. Tests: the stations in three browsers with the policy on |
| B. Leave it until a production host is chosen | Nothing changes; D2 stays unmet on the review site |

**Proposal (not a decision).** Option A. The site loads nothing from outside, so a strict policy is likely to fit. The 3D stage and the KaTeX styles are the two points to measure; no result is claimed here. OI-13 (compressed 3D files under the policy) is not needed at present, because the files are shipped with gzip.

**Blocked until answered.** Production hosting under D2; closing OI-13.

**Decision / by / date:** ______________________ / ______________ / __________

## 2. Gates of the two chapters

<a id="ow-07"></a>

### OW-07 · Reference devices

Repository id: OI-12, D9, X-4, Q12; audit decision 8

**Question.** Which two phones and which laptop are the devices on which speed and legibility are measured?

- **Why it matters.** Without named devices nobody can say that the lab works for the students. The cheapest phone in the class decides.
- **Where it lives.** [Chapter 1 SSOT line 488](../../chapters/CH01-mechanisms-machines/SSOT.md#L488), [Chapter 1 audit line 423](../../docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md#L423), [Chapter 1 plan line 270](../../chapters/CH01-mechanisms-machines/MASTER_PLAN.md#L270), [Chapter 2 plan line 953](../../chapters/CH02-kinematics/MASTER_PLAN.md#L953), [Chapter 2 review record line 99](../../chapters/CH02-kinematics/REVIEW.md#L99).
- **What the lab does today.** No device is named and nothing has been measured on a real device. A frame-time reading is available under More on the stations.

| Option | What would change |
|---|---|
| A. Name two phones and one laptop, one phone being the cheapest your students use | The names go into the chapter files. You or a student open two stations on each and send the reading |
| B. One phone and one laptop | Less work; the result says less about older phones |
| C. Decide later | Both chapter gates stay blocked |

**Proposal (not a decision).** Option A. Example of the form: "Model ____, year ____, browser ____".

**Blocked until answered.** The station gates of both chapters, OI-12, X-4, Q12 and the thresholds of rule PV9.

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-08"></a>

### OW-08 · Who checks the private notes against the topics

Repository id: OI-01, D12

**Question.** Who will check figures and wording of the private notes for the topics that rely on them?

- **Why it matters.** Several facts rest on the reading of a figure. A misread figure gives a wrong mechanism.
- **Where it lives.** [Chapter 1 SSOT line 477](../../chapters/CH01-mechanisms-machines/SSOT.md#L477).
- **What the lab does today.** The notes are accessible to the owner only through the private-source rules. Their figures have not been reviewed. The item lists two unclear wordings in the source.

| Option | What would change |
|---|---|
| A. The owner checks, topic by topic, starting with M03 to M05 | The result is written as "checked, date, name", without quoting. It feeds [C1-03](CH01-faculty-decisions.md#c1-03), [C1-05](CH01-faculty-decisions.md#c1-05) and [C1-10](CH01-faculty-decisions.md#c1-10) |
| B. A faculty member with access checks | The same, with that person's name |
| C. Drop the notes as a source | Each claim needs another source or is marked as new |

**Proposal (not a decision).** Option A or B, whichever is sooner. The agent may not decide this and did not open the notes.

**Blocked until answered.** Every claim that rests on the notes.

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-09"></a>

### OW-09 · The M01 gate

Repository id: OI-10; M01 Q4 checklist; U7; STATUS "M01 F05"

**Question.** Is M01 finished as a 2D topic once its remaining checks have passed, and what exactly must pass?

- **Why it matters.** The master rule says that no later topic is built for release before M01 has passed its gate. All others wait behind it.
- **Where it lives.** [M01 SSOT line 34](../../topics/M01-links-joints/SSOT.md#L34), [M01 SSOT line 39](../../topics/M01-links-joints/SSOT.md#L39), [M01 SSOT line 53](../../topics/M01-links-joints/SSOT.md#L53); [Chapter 1 SSOT line 486](../../chapters/CH01-mechanisms-machines/SSOT.md#L486); [Branch inventory line 30](../../docs/BRANCH_INVENTORY.md#L30).
- **What the lab does today.** M01 is in preview as a draft. Its policy (2D only) is a recommendation, not a decision. Eight rows of its checklist are marked blocked or not applicable. An old branch with a native 3D version exists and must not be merged.

| Option | What would change |
|---|---|
| A. Approve 2D only for the Experiment, and ask for one list of the checks still missing | The M01 file records the policy. A session runs the checks that can be run and returns the rest |
| B. Ask for a 3D "Try a joint" view first | Code: two files may be ported from the old branch after a check. Tests: new. The gate moves back |
| C. Pass M01 without the open activities | They become deferred items under [C1-31](CH01-faculty-decisions.md#c1-31) |

**Proposal (not a decision).** Option A. The flat drawing can be turned and shows all six joints, and the 3D machine is in the Plant visit.

**Blocked until answered.** The release queue of all topics (master Q3 and Q4).

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-10"></a>

### OW-10 · Who owns the model for the cam contact and for shared examples

Repository id: OI-09, OI-15; P4-7

**Question.** If M01 shows a cam and follower, which topic owns the calculation?

- **Why it matters.** Two topics that calculate the same thing can give different answers.
- **Where it lives.** [Chapter 1 SSOT line 485](../../chapters/CH01-mechanisms-machines/SSOT.md#L485), [Chapter 1 SSOT line 491](../../chapters/CH01-mechanisms-machines/SSOT.md#L491), [Chapter 1 audit line 356](../../docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md#L356).
- **What the lab does today.** Nothing is built. The cam family (C01) does not exist yet.

| Option | What would change |
|---|---|
| A. M01 shows a static, labelled comparison with no calculation | Content and one drawing in M01. No model edge |
| B. Build the cam model of C01 early | The master's build order changes; this is a large step |
| C. Leave the cam out of M01 | Follows [C1-31](CH01-faculty-decisions.md#c1-31), option B |

**Proposal (not a decision).** Option A, or C if faculty choose to leave it out. Both keep one owner per calculation.

**Blocked until answered.** The contact activity of M01.

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-11"></a>

### OW-11 · The M01 station is built from the M04 station

Repository id: Boundary list, groups 3 and 4; Q3; A3

**Question.** Should station 1 keep using the engine of station 4, and if so, in which form?

- **Why it matters.** A change to the M04 engine can break M01 without anyone noticing. The rule is that topics do not reach into each other.
- **Where it lives.** [scripts/topic-boundary-baseline.txt line 55](../../scripts/topic-boundary-baseline.txt#L55), [scripts/topic-boundary-baseline.txt line 57](../../scripts/topic-boundary-baseline.txt#L57); [STATUS line 47](../../docs/STATUS.md#L47); [Master SSOT line 314](../../SSOT.md#L314).
- **What the lab does today.** The list of exceptions holds 25 lines. Fourteen say that M01 uses M04's scene, view, station data and pictures, and one says that it uses the M04 model without declaring it. Ten more say that stations use the application shell. The numbers printed in the list's own headings (11, 7, 3, 14) are partly out of date.

A separate session is moving the engine into the shared folder today, as a draft. Its result is not in this commit.

| Option | What would change |
|---|---|
| A. Accept a shared engine exhibit, and M01's declared use of the M04 model | Code: the engine's drawing code and pictures move to a shared folder. The M01 file and manifest declare the edge. Tests: the list shrinks by 15 lines |
| B. Give M01 a machine of its own | Assets and code: a new station. Later: a clearer first station about joints |
| C. Leave it as an exception | Nothing changes; the list stays |

**Proposal (not a decision).** Option A now. It keeps what students see and removes the hidden link. B may be better teaching later: see [C1-32](CH01-faculty-decisions.md#c1-32).

**Blocked until answered.** The boundary rule A3 without exceptions; the M01 gate.

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-12"></a>

### OW-12 · Chapter 2: approval, order and the missed early trial

Repository id: AM-K1, F18, C10.2, CK-41, Q11

**Question.** Will you approve the Chapter 2 specification, adopt the order "K01 to K07 before D01", and record that all seven topics were built before the first student trial?

- **Why it matters.** The chapter's own rules asked for a trial of K01 first. This was not done, and later evidence cannot show that it was.
- **Where it lives.** [Chapter 2 SSOT line 275](../../chapters/CH02-kinematics/SSOT.md#L275), [Chapter 2 SSOT line 299](../../chapters/CH02-kinematics/SSOT.md#L299), [Chapter 2 review record line 45](../../chapters/CH02-kinematics/REVIEW.md#L45), [Chapter 2 review record line 50](../../chapters/CH02-kinematics/REVIEW.md#L50), [STATUS line 50](../../docs/STATUS.md#L50).
- **What the lab does today.** The file is a draft. The build was allowed by the owner's go-ahead of 18 December. The order change is decided (KD-3) but not written into the master.

| Option | What would change |
|---|---|
| A. Record the exception, adopt AM-K1 in the next master revision, approve the chapter file after the faculty cards | Content: one master line, one record. The trial starts with K01 and K02 ([C2-18](CH02-faculty-decisions.md#c2-18)) |
| B. Record the exception and AM-K1 only | The approval of the file stays open |
| C. Stop work on K02 to K07 until K01 has been tried | No code is removed; the topics stay in preview |

**Proposal (not a decision).** Option A. The build cannot be undone usefully, but the record should say plainly what happened.

**Blocked until answered.** Chapter 2 acceptance (CK-41).

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-13"></a>

### OW-13 · Chapter 1: approval of the chapter specification

Repository id: C0.1, OI-17, D12

**Question.** When will you approve the Chapter 1 specification, and at which commit is the baseline checked again?

- **Why it matters.** Until then its rules are approved in principle only, and each topic refers to a draft.
- **Where it lives.** [Chapter 1 SSOT line 9](../../chapters/CH01-mechanisms-machines/SSOT.md#L9), [Chapter 1 SSOT line 493](../../chapters/CH01-mechanisms-machines/SSOT.md#L493), [Chapter 1 plan line 273](../../chapters/CH01-mechanisms-machines/MASTER_PLAN.md#L273).
- **What the lab does today.** Status: draft, chapter rules approved in principle on 15 December 2026. The master adopted the needed changes in revision 0.10.

| Option | What would change |
|---|---|
| A. Approve after groups 1 and 2 of the Chapter 1 pack are answered | Content: the status line, and the stale lines listed in [OW-32](#ow-32). An engineer checks the baseline at that commit |
| B. Approve the rules now and leave the topic parts as drafts | Content: the status line names the approved sections |

**Proposal (not a decision).** Option B. Sections 1 to 5A have been in use since 15 December, and approving them now gives the sessions a firm basis. The topic parts wait for faculty either way.

**Blocked until answered.** Chapter adoption; the wording of every "draft" note that points to it.

**Decision / by / date:** ______________________ / ______________ / __________

## 3. Platform contracts

Each card names a place where the code and the master differ.

<a id="ow-14"></a>

### OW-14 · Common run record (S2) for all models

Repository id: S2; STATUS line 48

**Question.** Must every model use the common run record of master S2 before release, and in which order are they changed?

- **Why it matters.** The run record says exactly which inputs gave a result. Without it a saved result cannot be repeated with certainty.
- **Where it lives.** [Master SSOT line 244](../../SSOT.md#L244), [STATUS line 48](../../docs/STATUS.md#L48); [M01 run.ts](../../topics/M01-links-joints/run.ts).
- **What the lab does today.** Only M01 creates such records. The other 14 of the 15 models in preview do not. The status file names six of them, so its list is not complete. M03 uses only the shared text form (`canonicalJson`) for its link.

A separate session is working on this for Chapter 2 today. Its result is not in this commit.

| Option | What would change |
|---|---|
| A. Adopt it in all topics before any release; order K01 to K07, then M02 to M08 | Code: an adapter for each model. Tests: identity and refusal cases. Learners see no difference |
| B. Require it only where a result can be saved or exported | Fewer adapters. S2 must be reworded in the master |
| C. Drop the requirement for draft topics | A master sentence says when it applies |

**Proposal (not a decision).** Option A, one topic per change. The adapters can wrap the present functions, so no equation has to change.

**Blocked until answered.** S2 conformance, and with it full exports ([OW-15](#ow-15)) and saved evidence.

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-15"></a>

### OW-15 · What a station's saved file must contain

Repository id: E2

**Question.** Must the CSV and JSON files saved from a Chapter 2 station contain the input values, the solver settings and a run id, as master E2 says?

- **Why it matters.** A student who opens the file later cannot see from which lengths and speed the numbers came, except in a display label.
- **Where it lives.** [Master SSOT line 286](../../SSOT.md#L286); [src/shared/plant/bench/Bench.tsx line 100](../../src/shared/plant/bench/Bench.tsx#L100).
- **What the lab does today.** State at `2f8ea5d`: the files hold versions, units, conventions, every drawn arrow in full precision, and reasons for missing values. Not held: input values in SI units, solver settings, a run id, and results that the screen shows only as text. The file itself writes these as missing, with a reason.

A separate session is working on this today. Its result is not in this commit.

| Option | What would change |
|---|---|
| A. Add input values and text results now, run id with S2 | Code: the station contract gets two fields; seven station files fill them. Tests: export checks |
| B. Wait for [OW-14](#ow-14) and do all of it at once | The files stay incomplete, and say so |
| C. Accept the files as they are | E2 is reworded for stations |

**Proposal (not a decision).** Option A. The inputs are known in each topic file, and they are what a reader needs most.

**Blocked until answered.** E2 conformance for stations.

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-16"></a>

### OW-16 · Play in a hidden browser tab

Repository id: U4; chapter change log 0.16

**Question.** Should the stations' Play button keep its present behaviour when the page is reported as hidden, although master U4 says that a hidden tab pauses?

- **Why it matters.** Two rules conflict. Your request of 17 December changed the stations; the master was not changed.
- **Where it lives.** [Master SSOT line 174](../../SSOT.md#L174), [Chapter 1 SSOT line 592](../../chapters/CH01-mechanisms-machines/SSOT.md#L592); [src/shared/plant/usePlayClock.ts line 7](../../src/shared/plant/usePlayClock.ts#L7).
- **What the lab does today.** The Chapter 1 stations do not look at the hidden flag, because some embedded views report "hidden" while they are on screen. Browsers stop drawing in a hidden tab, so the motion waits there anyway. The Chapter 2 stations and most Experiments do pause.

| Option | What would change |
|---|---|
| A. Amend U4: "a hidden tab shows no motion and causes no jump on return" | Content: one master sentence. No code. The late-frame limit of 250 ms already prevents a jump |
| B. Follow U4 in the stations as well | Code: the shared clock pauses. The fault you reported on 17 December may return in embedded views |
| C. Leave both | The conflict stays recorded |

**Proposal (not a decision).** Option A. It keeps the aim of the rule (no lost or skipped motion) and your fix. Whether every browser stops drawing in a hidden tab was not measured here.

**Blocked until answered.** U4 conformance of stations 1 to 8.

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-17"></a>

### OW-17 · One form for links that open a given case

Repository id: U1; M03 questions (a) to (g)

**Question.** The master describes one form of case link. Two forms are in use. Should both stay?

- **Why it matters.** A link that a student shares must open the same case for someone else, or refuse clearly.
- **Where it lives.** [Master SSOT line 96](../../SSOT.md#L96), [M03 SSOT line 558](../../topics/M03-four-bar/SSOT.md#L558), [M03 SSOT line 559](../../topics/M03-four-bar/SSOT.md#L559); [src/shared/learning/Board.tsx line 350](../../src/shared/learning/Board.tsx#L350).
- **What the lab does today.** M03 writes the full case into the link, checks it and refuses a wrong one. The problem board, used by the other topics, writes only the problem's short id. M03 also lists seven open details, (a) to (g), about the full form, for example the version field and the length limit of 2048 characters.

| Option | What would change |
|---|---|
| A. Full form for sharing a case; short id only inside a topic for its own problems | Content: one master sentence that allows both, and answers (a) to (g). Code: the board may rename its parameter to avoid confusion. Tests: small |
| B. Full form everywhere | Code: the board and every topic that uses it. Tests: many |
| C. Short ids everywhere | Code: M03 loses its check. Cases that are not in a list cannot be shared |

**Proposal (not a decision).** Option A, and accept the narrow readings M03 took for (a) to (g) until a second topic needs the full form.

**Blocked until answered.** Share links in all topics; the U1 wording.

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-18"></a>

### OW-18 · K04 calculates two velocities that K02 owns

Repository id: KM1, P2; K04 `engineVelocities`

**Question.** May K04 calculate the crank-pin and piston velocities from its own turning centres, although K02 owns the slider-crank velocities?

- **Why it matters.** The rule "one owner per equation" keeps two topics from giving different answers.
- **Where it lives.** [Chapter 2 SSOT line 159](../../chapters/CH02-kinematics/SSOT.md#L159), [Chapter 2 SSOT line 152](../../chapters/CH02-kinematics/SSOT.md#L152), [Master SSOT line 9](../../SSOT.md#L9); [K04 model.ts line 77](../../topics/K04-instantaneous-centres/model.ts#L77), [tests/scaffold/kinematics-centre-velocities.test.ts line 1](../../tests/scaffold/kinematics-centre-velocities.test.ts#L1).
- **What the lab does today.** K04 had used the K01 and K02 models in its lesson code, which the chapter rule allows in tests only. It was changed to its own function, based on the centre method, and tests compare it with independent values. One small threshold is also held in both K01 and K04 and tied together by a test.

Run for this pack at 3600 crank positions (40 mm, 140 mm, 100 rad/s): the largest difference between K04 and K02 is 1.8 × 10⁻¹⁵ m/s, which is rounding.

| Option | What would change |
|---|---|
| A. Accept: the centre method is K04's own content | Content: one clause in KM1. No code |
| B. K04 may read K02's result | Content: KM1 and the K04 manifest declare the edge. Code: the function goes. K04 then depends on K02 in every build |
| C. Undo it, and leave the velocities out of K04 | Content: K04 loses its comparison |

**Proposal (not a decision).** Option A. Finding a velocity from a centre is what K04 teaches, and the check against K02 stays in the tests, as KM1 says.

**Blocked until answered.** KM1 conformance of K04.

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-19"></a>

### OW-19 · The error limit of 10⁻¹⁵ in one K07 test

Repository id: K07-F16

**Question.** Should the closing-error limit in fixture K07-F16 be raised?

- **Why it matters.** The limit is so near to the computer's own rounding that a harmless change of order could fail the test.
- **Where it lives.** [K07 SSOT line 244](../../topics/K07-coriolis-acceleration/SSOT.md#L244); [K07 tests/model.test.ts line 56](../../topics/K07-coriolis-acceleration/tests/model.test.ts#L56).
- **What the lab does today.** The specification says "below 1e-15 m/s²", and the test uses it.

Run for this pack: the largest error at 3600 positions is 7.0 × 10⁻¹⁶ m/s², at a crank angle of 69.7°. The limit is only 1.4 times that. The acceleration itself is about 1 m/s².

| Option | What would change |
|---|---|
| A. Raise it to 10⁻¹⁴ | Content: one line of the K07 file. Tests: one number. It remains far below any printed digit |
| B. State it relative to the pin acceleration | The same, but it also suits other speeds |
| C. Leave it | A later change may fail for no real reason |

**Proposal (not a decision).** Option A. A limit about fourteen times the observed error still finds any real mistake.

**Blocked until answered.** Nothing today.

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-20"></a>

### OW-20 · Where a topic file and its model disagree

Repository id: K02-F21, F22; K03-F19; K06-F20; K07-F5; K04-F8 to F12

**Question.** For five kinds of test case the specification and the model give different answers. Which one is right?

- **Why it matters.** The specification rules. Today the tests record the model's answer and say "open for the owner".
- **Where it lives.** [K02 SSOT line 258](../../topics/K02-slider-crank-velocity/SSOT.md#L258), [K02 SSOT line 259](../../topics/K02-slider-crank-velocity/SSOT.md#L259), [K03 SSOT line 253](../../topics/K03-compound-linkage-velocity/SSOT.md#L253), [K06 SSOT line 263](../../topics/K06-slider-crank-acceleration/SSOT.md#L263), [K07 SSOT line 233](../../topics/K07-coriolis-acceleration/SSOT.md#L233), [K04 SSOT line 240](../../topics/K04-instantaneous-centres/SSOT.md#L240). Tests: [K02 tests/model.test.ts line 97](../../topics/K02-slider-crank-velocity/tests/model.test.ts#L97), [K03 tests/precision.test.ts line 8](../../topics/K03-compound-linkage-velocity/tests/precision.test.ts#L8), [K06 tests/model.test.ts line 112](../../topics/K06-slider-crank-acceleration/tests/model.test.ts#L112), [K07 tests/model.test.ts line 42](../../topics/K07-coriolis-acceleration/tests/model.test.ts#L42), [K04 tests/model.test.ts line 101](../../topics/K04-instantaneous-centres/tests/model.test.ts#L101).
- **What the lab does today.** All cases lie outside what a learner can choose, except K07-F5.

| Case | File says | Model says | Checked for this pack |
|---|---|---|---|
| K02-F21, K06-F20: rod 50, crank 60 mm, at 90° | infeasible | invalid input | l² − r² is −1100 mm²: no position exists |
| K02-F22: the same at 56.44° | singular | invalid input | the rod stands at right angles to the stroke line |
| K03-F19: motor reversed | every sign changes | invalid input | the file's numbers are right (for example ram +0.151 m/s) |
| K07-F5: Coriolis part at 150° | 0.369 | −0.369 | −0.369; the sign is missing in the file |
| K04-F8 to F12: toggle clamp | five results | no clamp in K04 | see [C2-04](CH02-faculty-decisions.md#c2-04) |

| Option | What would change |
|---|---|
| A. Correct the files: invalid input for the first three rows, −0.369 for K07-F5, the clamp as [C2-04](CH02-faculty-decisions.md#c2-04) decides | Content: five lines. Tests: "open" notes removed |
| B. Change the models to give the statuses in the files | Code: K02 and K03 accept more input and then refuse it with another reason. Tests: new. Learners see nothing |
| C. K07-F5 now, the others later | Content: one sign |

**Proposal (not a decision).** Option A. The models refuse these inputs early, with a clear sentence. K03 could also be widened to a reversed motor if [C1-24](CH01-faculty-decisions.md#c1-24) brings a Reverse control.

**Blocked until answered.** Agreement between files and tests in K02, K03, K04, K06 and K07.

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-21"></a>

### OW-21 · When does a model's version number change?

Repository id: K04 `modelApiVersion`; P3

**Question.** K04's model gained new functions but its version is still 0.1.0. Should it change?

- **Why it matters.** Saved files name the version. If it never changes, two different models look the same.
- **Where it lives.** [K04 topic.ts](../../topics/K04-instantaneous-centres/topic.ts), [K04 model.ts line 77](../../topics/K04-instantaneous-centres/model.ts#L77), [Master SSOT line 11](../../SSOT.md#L11).
- **What the lab does today.** All 15 topics in preview say 0.1.0. The K04 change added functions and did not change results.

| Option | What would change |
|---|---|
| A. K04 to 0.2.0; rule: a new or changed public function raises the middle number | Code: one field; the generated catalogue. Content: one sentence in the master or in the topic template. Tests: those that pin the version |
| B. Change versions only when results change | The rule is written down; K04 stays at 0.1.0 |
| C. No version changes before the first release | The rule is written down; preview files are not kept as evidence |

**Proposal (not a decision).** Option A. It costs one line per change. Option C is acceptable if exports from the preview are never used as evidence.

**Blocked until answered.** Nothing today; it matters for saved results.

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-22"></a>

### OW-22 · Word limits for problems, questions and hints

Repository id: KF3, Q13; content tests of K01 to K07

**Question.** Should the specification set a word limit for solved steps, question prompts and error hints?

- **Why it matters.** Short sentences help weak readers. Today only station sentences have a written limit.
- **Where it lives.** [Chapter 2 SSOT line 178](../../chapters/CH02-kinematics/SSOT.md#L178); [K01 tests/content.test.ts](../../topics/K01-relative-velocity-four-bar/tests/content.test.ts), [K03 tests/content.test.ts](../../topics/K03-compound-linkage-velocity/tests/content.test.ts).
- **What the lab does today.** The tests use the longest text found in each topic as its limit: 25 words in K01, 30 in K02, K04, K05 and K06, and 40 in K03 and K07 for prompts and hints; 20 to 26 for solved steps. The tests say that no rule sets these.

| Option | What would change |
|---|---|
| A. One rule: at most 25 words per sentence, any number of short sentences | Content: the chapter rule, and the longest texts in K03 and K07. Tests: one shared limit |
| B. Write today's limits into the topic files | Content: seven lines. No text changes |
| C. No limit | The tests lose these checks |

**Proposal (not a decision).** Option A. A limit per sentence helps the reader more than a limit per question, because a problem has to state its data.

**Blocked until answered.** Nothing today; the tests have no rule behind them.

**Decision / by / date:** ______________________ / ______________ / __________

## 4. Checks, browsers and hosting

<a id="ow-23"></a>

### OW-23 · Scroll and focus when only the case or the tab part changes

Repository id: `ScaffoldShell`, U1

**Question.** When a student goes from the Experiment to the Plant visit, should the page start at the top, as with every other tab?

- **Why it matters.** On a phone the student may land in the middle of the new view. Someone using a screen reader is not told that the view changed.
- **Where it lives.** [src/app/ScaffoldShell.tsx line 31](../../src/app/ScaffoldShell.tsx#L31).
- **What the lab does today.** Scroll and focus are reset only when the path changes. The Plant visit and a given case differ only in the part after "?", so nothing is reset.

| Option | What would change |
|---|---|
| A. Reset when the visible tab changes, not when only the case changes | Code: one line. Tests: one browser test |
| B. Reset on every change | The same, but the page also jumps when a case opens from a problem |
| C. Leave it | Nothing changes |

**Proposal (not a decision).** Option A. A new tab is a new view; a new case is the same view with other numbers.

**Blocked until answered.** Nothing; a small accessibility fault remains.

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-24"></a>

### OW-24 · Browser tests that pass without checking anything in production mode

Repository id: `verify-test-reports.mjs`; Q4

**Question.** Many browser tests end at once in the production build and count as passed. Should they be shown as skipped, and is the list of allowed skips approved?

- **Why it matters.** A green result looks stronger than it is. The release gate cannot see the difference.
- **Where it lives.** [scripts/verify-test-reports.mjs line 6](../../scripts/verify-test-reports.mjs#L6), [scripts/verify-test-reports.mjs line 52](../../scripts/verify-test-reports.mjs#L52); [Master SSOT line 316](../../SSOT.md#L316); [STATUS line 46](../../docs/STATUS.md#L46).
- **What the lab does today.** The script in the repository says about 126 such tests in 23 files. Counted exactly for this pack: of 310 tests written in 51 browser test files, 134 in 26 files can return early because of the build mode. Ten of them check something first, so **124 tests in 25 files check nothing in production mode**. Some are written once and run for several topics, so they give 152 of the 373 results of one browser. There are 47 marked skips, all covered by the proposed list.

**How it was counted.** A script read every `*.spec.ts` file under `tests` and `topics` with the TypeScript parser. It counted each call of `test(…)` whose own body holds an `if` that returns, without looking into nested functions, and all 134 conditions found were read: each one tests the build mode, eight of them through a helper named `open`. A test was set apart when an `expect` runs before the return, also inside the helper. The numbers of results come from `playwright test --list` at `2f8ea5d`; no browser test was run.

| Option | What would change |
|---|---|
| A. Turn the early returns into marked skips, and approve the list after that | Tests: 124 small edits in 25 test files. The list grows. No product code |
| B. Do not run preview-only tests in production mode at all | Test configuration: two groups of tests. The numbers become smaller and honest |
| C. Accept it as it is | The note in the script stays |

**Proposal (not a decision).** Option B if the configuration allows it cleanly, otherwise A. Both make the count true. Approve the list of allowed skips only after this is done.

**Blocked until answered.** A meaningful production gate (master Q4).

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-25"></a>

### OW-25 · Two failures in WebKit (the engine of Safari)

Repository id: Two WebKit failures

**Question.** Must the two faults seen in WebKit be fixed before the next review?

- **Why it matters.** iPhone and iPad use this engine. Many students have no other browser.
- **Where it lives.** The test for the first: [tests/scaffold/e2e/modern-design.spec.ts line 73](../../tests/scaffold/e2e/modern-design.spec.ts#L73). No record of the runs was found in the repository at `2f8ea5d`; [STATUS line 46](../../docs/STATUS.md#L46).
- **What the lab does today.** As reported to this session, not run again here: (1) after Escape in the search box, the focus does not return to "Search topics"; (2) dragging the crank pin sometimes fails on K05 and K06.

| Option | What would change |
|---|---|
| A. Fix (1), and examine (2) with repeated runs | Code: likely one place for the focus. For (2) the cause is unknown: it may be the test or the product |
| B. Make both known failures in the gate's list | Tests: two rows with the reason. The faults stay |
| C. Leave WebKit out for now | The rule that asks for three browsers must change |

**Proposal (not a decision).** Option A. The first touches keyboard users on every page. For the second, a real iPhone would settle quickly whether students are affected.

**Blocked until answered.** The three-browser gate.

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-26"></a>

### OW-26 · View without 3D: live drawing or still pictures

Repository id: PV9; C-07; audit decision 9

**Question.** On a device without 3D, is the live flat drawing enough, or are pictures of the machine wanted as well?

- **Why it matters.** Some school computers and old phones cannot show the 3D machine.
- **Where it lives.** [Chapter 1 audit line 424](../../docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md#L424), [Chapter 1 audit line 213](../../docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md#L213), [Chapter 1 SSOT line 170](../../chapters/CH01-mechanisms-machines/SSOT.md#L170).
- **What the lab does today.** The stations show the live flat drawing with all controls. The rule asks for still images with an overlay.

| Option | What would change |
|---|---|
| A. The drawing is enough | Content: PV9 is reworded. No code |
| B. Add one still picture per station | Assets: eight pictures from the existing rooms. Code: small |

**Proposal (not a decision).** Option A. The drawing can be operated; a picture cannot.

**Blocked until answered.** PV9 conformance of all stations.

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-27"></a>

### OW-27 · Let browsers keep files that never change

Repository id: C-04, P1-2; audit decision 4

**Question.** May the review site tell browsers to keep files whose names change with their content?

- **Why it matters.** At present each visit asks the server again for every file. On a slow connection the student waits.
- **Where it lives.** [Chapter 1 audit line 210](../../docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md#L210), [Chapter 1 audit line 322](../../docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md#L322), [Chapter 1 audit line 419](../../docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md#L419).
- **What the lab does today.** No such rule is set. The host's default is to ask again each time, as the audit measured on 18 December; it was not measured again here.

| Option | What would change |
|---|---|
| A. Yes, for the folder "assets" only | Code: one line in the build script. Tests: one. This is a change to hosting, so your word is needed |
| B. No | Nothing changes |

**Proposal (not a decision).** Option A. A changed file gets a new name, so an old copy can never be shown by mistake.

**Blocked until answered.** Plan item P1-2.

**Decision / by / date:** ______________________ / ______________ / __________

## 5. Records, look and order of work

<a id="ow-28"></a>

### OW-28 · Who is named as the author of commits

Repository id: Commit authorship

**Question.** Should commits made by agents carry your name, or the agent's?

- **Why it matters.** The history is the record of who did what. It matters for authorship and for any licence.
- **Where it lives.** The Git history up to `2f8ea5d`; no rule was found in [AGENTS.md](../../AGENTS.md).
- **What the lab does today.** Since 21 December 2026, 126 commits name the owner and 21 name "Claude" as the author; the second group comes from two branches. Earlier Chapter 2 commits are mixed as well.

| Option | What would change |
|---|---|
| A. The owner is the author, with a line "Co-Authored-By" for the agent | Content: one sentence in the contributor rules. Old commits stay |
| B. The agent is the author | The same sentence, the other way. A separate identity must be set for each session |
| C. Rewrite the 21 commits | Commit ids change and recorded references break |

**Proposal (not a decision).** Option A, for new commits only. It matches the larger group and still shows the agent's part.

**Blocked until answered.** Nothing; the record stays mixed.

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-29"></a>

### OW-29 · The status line about Python

Repository id: STATUS line 39

**Question.** May the line "Python is not installed on this machine" be corrected?

- **Why it matters.** It says that the independent reference scripts cannot be run, which is no longer the case here.
- **Where it lives.** [STATUS line 39](../../docs/STATUS.md#L39).
- **What the lab does today.** Python 3.11.9 answers on this machine, and independent calculations for these packs ran with it. The reference scripts themselves were not run for this pack.

| Option | What would change |
|---|---|
| A. Correct the line after the reference scripts have been run once | Content: one line with the real results |
| B. Correct the line now | Content: one line, "installed; scripts not yet run" |

**Proposal (not a decision).** Option A. A result is worth more than a statement that it could be obtained.

**Blocked until answered.** Nothing.

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-30"></a>

### OW-30 · Look of the stations, and rights in the rendered pictures

Repository id: OI-11, PV12; plant plans

**Question.** Do you approve the rendered workshop look, and may pictures made with Blender be published as original work of this project?

- **Why it matters.** The look is the most visible part of the lab, and every picture needs a clear rights line.
- **Where it lives.** [STATUS line 91](../../docs/STATUS.md#L91), [M05 SSOT line 45](../../topics/M05-quick-return-mechanisms/SSOT.md#L45), [Plant enhancement plan line 115](../../docs/PLANT_ENHANCEMENT_PLAN.md#L115), [Plant grand plan line 74](../../docs/PLANT_GRAND_PLAN.md#L74).
- **What the lab does today.** All stations use the look, in preview only. The plan notes that the licence position of Blender's output was not verified.

| Option | What would change |
|---|---|
| A. Approve the look, and have the Blender terms read from the official source | Content: one line in each asset record with the source and date |
| B. Approve the look only | The rights line stays open |
| C. Change the look | Assets: up to eight rooms again |

**Proposal (not a decision).** Option A. The scripts that make the pictures are in the repository, so the origin is clear. The licence terms were not checked for this pack.

**Blocked until answered.** The rights line of all station assets; station sign-off ([C1-33](CH01-faculty-decisions.md#c1-33)).

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-31"></a>

### OW-31 · Design freeze and the final host

Repository id: UI-06H; D1

**Question.** When is the visual design v2.1 frozen, and which host will serve the final version?

- **Why it matters.** Each visual change after the freeze means new screenshots and checks.
- **Where it lives.** [STATUS line 81](../../docs/STATUS.md#L81), [STATUS line 68](../../docs/STATUS.md#L68), [Master SSOT line 290](../../SSOT.md#L290), [Chapter 1 SSOT line 546](../../chapters/CH01-mechanisms-machines/SSOT.md#L546).
- **What the lab does today.** Parts UI-06A to G are approved. The final visual review is open. The review site runs on Cloudflare; the production host is a proposal in the master.

| Option | What would change |
|---|---|
| A. Freeze after the first student trial; keep the present host as a candidate | Nothing now |
| B. Freeze now | The record is dated. Later findings from students need an exception |

**Proposal (not a decision).** Option A. The first trial is likely to change labels and spacing, and D2 must be met first ([OW-06](#ow-06)).

**Blocked until answered.** The production release; the visual gate of M01.

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-32"></a>

### OW-32 · Sentences that no longer describe the code

Repository id: AGENTS item 7; several stale lines

**Question.** May one session correct the sentences below, without changing any rule?

- **Why it matters.** A new contributor who trusts an old line starts with a wrong picture.
- **Where it lives.** [Chapter 1 SSOT line 276](../../chapters/CH01-mechanisms-machines/SSOT.md#L276), [Chapter 1 SSOT line 322](../../chapters/CH01-mechanisms-machines/SSOT.md#L322), [Chapter 1 SSOT line 340](../../chapters/CH01-mechanisms-machines/SSOT.md#L340), [Chapter 2 plan line 951](../../chapters/CH02-kinematics/MASTER_PLAN.md#L951), [STATUS line 48](../../docs/STATUS.md#L48), [STATUS line 49](../../docs/STATUS.md#L49).
- **What the lab does today.** Found while writing these packs: the M03 station does share its case with the Experiment; the M05 direction was made the same in both tabs; the Oldham circle has two different tags; the S2 list names six models where it should name fourteen; seven K files call KD-9 open although it was decided; the K04 station sentences differ from its file; some headings in the boundary list have old counts; the chapter file still words the adopted amendments as proposals. The status file lists more.

| Option | What would change |
|---|---|
| A. Yes, in one reviewed change | Content: about fifteen lines in six or seven files. No rule changes |
| B. Yes, each with the next change of its topic | Slower, no separate review |

**Proposal (not a decision).** Option A, after [C1-24](CH01-faculty-decisions.md#c1-24) and [C1-26](CH01-faculty-decisions.md#c1-26) are answered, because two of the lines depend on them.

**Blocked until answered.** Nothing; it avoids mistakes.

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-33"></a>

### OW-33 · Order of the large pieces of work

Repository id: Audit decisions 6, 7 and 10; N7

**Question.** After the lessons, what comes next: the single-window walk, the missing mechanisms, or the shaper station's new loop?

- **Why it matters.** Each takes many sessions. The order decides what the first students see.
- **Where it lives.** [Chapter 1 audit line 422](../../docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md#L422), [Chapter 1 audit line 421](../../docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md#L421), [Chapter 1 audit line 425](../../docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md#L425); [Chapter 1 SSOT line 325](../../chapters/CH01-mechanisms-machines/SSOT.md#L325).
- **What the lab does today.** Lessons for M02 to M06 are written; M07 and M08 are in work. Station 5 still has no guess and no learned line. The visit is entered from several places, at your request, until the chapter page exists; this departs from rule N7. Sound and panoramas are not started.

| Option | What would change |
|---|---|
| A. Finish the lessons, then station 5, then the walk, then missing mechanisms as faculty cards are answered | Sound and panoramas wait |
| B. The walk first | Needs pull requests 65 and 66 ([OW-02](#ow-02)) |
| C. Missing mechanisms first | Each needs its faculty card: [C1-03](CH01-faculty-decisions.md#c1-03), [C1-05](CH01-faculty-decisions.md#c1-05), [C1-06](CH01-faculty-decisions.md#c1-06), [C1-10](CH01-faculty-decisions.md#c1-10) |

**Proposal (not a decision).** Option A. Lessons help every student, on any device. Station 5 is small and makes the eight stations alike.

**Blocked until answered.** The plan for phases 3 to 6.

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-34"></a>

### OW-34 · How the 2 MiB limit of a station is counted

Repository id: AM-10, Q2

**Question.** Do you confirm that the 2 MiB limit applies to opening one station, not to all eight together?

- **Why it matters.** The limit protects students with slow or costly connections.
- **Where it lives.** [Chapter 1 SSOT line 511](../../chapters/CH01-mechanisms-machines/SSOT.md#L511), [STATUS line 93](../../docs/STATUS.md#L93).
- **What the lab does today.** This is how the build check counts since 17 December: all lazy code in full, plus the pictures of the largest station. It is marked as waiting for your confirmation.

| Option | What would change |
|---|---|
| A. Confirm | Content: one word in the chapter file |
| B. Limit the whole visit | Assets: a strong reduction, or fewer stations. A student who walks through all eight loads them one by one |

**Proposal (not a decision).** Option A, and let the walk (plan phase 3) report the total for all stations.

**Blocked until answered.** AM-10 and the meaning of the build check.

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-35"></a>

### OW-35 · The line "Checked drawings 0/0"

Repository id: M04 and M06 `reading.css`

**Question.** May the shared assessment page leave out the line about checked drawings when a topic has none?

- **Why it matters.** "0/0" looks like a fault to a student.
- **Where it lives.** [src/shared/learning/Learning.tsx line 110](../../src/shared/learning/Learning.tsx#L110); [M06 SSOT line 72](../../topics/M06-double-slider-inversions/SSOT.md#L72); [M04 reading.css line 36](../../topics/M04-single-slider-crank-inversions/reading.css#L36).
- **What the lab does today.** M04 and M06 hide the line with a style rule of their own. Other topics without a drawing board and with this page may need the same.

| Option | What would change |
|---|---|
| A. Leave it out in the shared page when the count is zero | Code: one condition. Tests: one. Two style rules go |
| B. Keep the local rules | Nothing changes; each new topic must remember it |

**Proposal (not a decision).** Option A. One small change replaces a copy in every topic.

**Blocked until answered.** Nothing.

**Decision / by / date:** ______________________ / ______________ / __________

<a id="ow-36"></a>

### OW-36 · The later "industrial experience" proposal

Repository id: Deferred gamification proposal, G0

**Question.** Does the deferred gamification proposal stay asleep until the whole base course is released?

- **Why it matters.** It is named here only so that nobody starts it by mistake.
- **Where it lives.** [STATUS line 134](../../docs/STATUS.md#L134); [proposal](../DEFERRED_EXPERIENTIAL_LEARNING_SSOT_PROPOSAL.md).
- **What the lab does today.** It is a draft without authority. Its first gate is blocked until the base is complete and you activate it.

| Option | What would change |
|---|---|
| A. Leave it deferred | Nothing changes |
| B. Activate a part of it | The master has to be revised first |

**Proposal (not a decision).** Option A.

**Blocked until answered.** Nothing in the present work.

**Decision / by / date:** ______________________ / ______________ / __________

## Cross-check: open items in the repository and their cards

### The seventeen questions collected for the owner on 22 December 2026

| No. | Question | Card |
|---|---|---|
| 1 | K04 velocities and KM1 | [OW-18](#ow-18) |
| 2 | K04 model version | [OW-21](#ow-21) |
| 3 | Commit authorship | [OW-28](#ow-28) |
| 4 | Faculty wording questions from M02 to M06 | [C1-01](CH01-faculty-decisions.md#c1-01), [C1-02](CH01-faculty-decisions.md#c1-02), [C1-16](CH01-faculty-decisions.md#c1-16) to [C1-27](CH01-faculty-decisions.md#c1-27), [C1-34](CH01-faculty-decisions.md#c1-34) |
| 5 | K07-F16 limit | [OW-19](#ow-19) |
| 6 | Word limits | [OW-22](#ow-22) |
| 7 | Tests with early returns | [OW-24](#ow-24) |
| 8 | Case links, master U1 | [OW-17](#ow-17) |
| 9 | Station export (E2) and hidden page (U4) | [OW-15](#ow-15), [OW-16](#ow-16) |
| 10 | Scroll and focus | [OW-23](#ow-23) |
| 11 | M01 station built from M04 | [OW-11](#ow-11) |
| 12 | Private notes' name, hash and dimensions | [OW-04](#ow-04) |
| 13 | Licence; content security policy | [OW-01](#ow-01), [OW-06](#ow-06) |
| 14 | Pull requests and branches | [OW-02](#ow-02), [OW-03](#ow-03) |
| 15 | Run record S2 | [OW-14](#ow-14) |
| 16 | WebKit failures | [OW-25](#ow-25) |
| 17 | Python line in STATUS | [OW-29](#ow-29) |

### Chapter and platform items that need the owner

| Id | Card |
|---|---|
| OI-01 | [OW-08](#ow-08) |
| OI-09, OI-15 | [OW-10](#ow-10); teaching side [C1-31](CH01-faculty-decisions.md#c1-31) |
| OI-10 | [OW-09](#ow-09) |
| OI-11 | [OW-30](#ow-30); [C1-32](CH01-faculty-decisions.md#c1-32), [C1-33](CH01-faculty-decisions.md#c1-33) |
| OI-12, D9, X-4, Q12 | [OW-07](#ow-07) |
| OI-13 | [OW-06](#ow-06) |
| OI-14 | [OW-01](#ow-01), [OW-04](#ow-04), [OW-05](#ow-05); syllabus [C1-08](CH01-faculty-decisions.md#c1-08) |
| OI-16, OI-18 | [C1-08](CH01-faculty-decisions.md#c1-08), [C1-35](CH01-faculty-decisions.md#c1-35) |
| OI-17, D12 | [OW-13](#ow-13) |
| AM-10 | [OW-34](#ow-34) |
| AM-K1, F18, C10.2, CK-41 | [OW-12](#ow-12) |
| M01 checklist, U7 policy, F05 | [OW-09](#ow-09) |
| M03 questions (a) to (g) | [OW-17](#ow-17) |
| M02 case table | [OW-04](#ow-04) |
| M06 "Checked drawings 0/0" | [OW-35](#ow-35) |
| Boundary list, groups 1, 3 and 4 | [OW-11](#ow-11). Group 1 (application shell) is an engineering task without a question of its own |
| K02-F21, K02-F22, K03-F19, K06-F20, K07-F5, K04-F8 to F12 | [OW-20](#ow-20) |
| C-04; C-07 | [OW-27](#ow-27); [OW-26](#ow-26) |
| C-06 (plain room away from the start view) | Building task P6-1; order in [OW-33](#ow-33) |
| UI-06H; D1; D2 | [OW-31](#ow-31); [OW-31](#ow-31); [OW-01](#ow-01), [OW-06](#ow-06) |
| S3, E1 (saved evidence) | Follow [OW-14](#ow-14); no separate question asked |
| STATUS: tested candidate id to be cited as `6ee819b` | Correction already written at [STATUS line 26](../../docs/STATUS.md#L26) |
| STATUS: commit `c4b5230` on local development | Contained in the history of `2f8ea5d`; whether to open a pull request is decided with the integration branch |
| G0 (deferred proposal) | [OW-36](#ow-36) |

### Owner decisions of the Chapter 1 audit, section D.12

| No. | Card or state |
|---|---|
| 1, 2, 3, 5 | Done; see below |
| 4 | [OW-27](#ow-27) |
| 6 | Direction done as a draft ([C1-24](CH01-faculty-decisions.md#c1-24)); new loop for station 5 in [OW-33](#ow-33) |
| 7 | [OW-33](#ow-33) |
| 8 | [OW-07](#ow-07) |
| 9 | [OW-26](#ow-26) |
| 10 | [OW-33](#ow-33) |

## Items found already closed or answered

"Closed" is reported here from the evidence named. This pack closes nothing itself.

| Id | State found at `2f8ea5d` | Evidence |
|---|---|---|
| Audit decisions 1 and 2 | Phase 0 carried out on the owner's word of 18 December 2026 | [Chapter 1 audit line 303](../../docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md#L303) |
| Audit decision 3 | The recommendation was followed: gzip files with an uncompressed fallback | [Chapter 1 audit line 321](../../docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md#L321) |
| Audit decision 5 | Dragging works on stations 2, 3, 4, 7 and 8, and on station 1 through the shared engine. Station 6 was left out for a stated reason; station 5 waits for its new loop | [Chapter 1 audit line 331](../../docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md#L331) |
| Section 9A, decisions 0 to 10 | Recorded on 15 December 2026, several of them in principle | [Chapter 1 SSOT line 522](../../chapters/CH01-mechanisms-machines/SSOT.md#L522) |
| KD-1 to KD-13 | Recorded on 18 December 2026; KD-4 fell away | [Chapter 2 SSOT line 279](../../chapters/CH02-kinematics/SSOT.md#L279), [Chapter 2 SSOT line 265](../../chapters/CH02-kinematics/SSOT.md#L265) |
| Authorisation of pull requests 86 and 87 | Recorded | [STATUS line 418](../../docs/STATUS.md#L418), [STATUS line 426](../../docs/STATUS.md#L426) |
| Form of the M03 link | The master's full form was chosen on 22 December 2026; the details are in [OW-17](#ow-17) | [M03 SSOT line 553](../../topics/M03-four-bar/SSOT.md#L553) |
| STATUS: `__pycache__/` is not ignored | It is in the ignore file now; the status line is out of date | [.gitignore line 16](../../.gitignore#L16) |
| Test report gate with old counts | Rewritten since the status line was written; the policy is still [OW-24](#ow-24) | [STATUS line 46](../../docs/STATUS.md#L46), [scripts/verify-test-reports.mjs line 52](../../scripts/verify-test-reports.mjs#L52) |
