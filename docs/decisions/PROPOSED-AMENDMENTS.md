# Proposed amendments

Exact wording for clauses of the master and chapter specifications that the [working decisions](WORKING-DECISIONS.md) would change. **Nothing here is in force, and no specification was edited.** An entry takes effect only when the owner adopts it in a revision of the file concerned, with a line in its change log; the master needs a master revision (P3).

An amendment is proposed only where the present wording is wrong, out of date or impossible to meet. Where the code can be brought to the present wording, that is the plan instead; see "No amendment proposed". Line numbers are those of commit `2f8ea5d`.

| Entry | Clause | Specification | Card |
|---|---|---|---|
| [PA-01](#pa-01) | View without 3D (rule PV9, Poster row) | [Chapter 1 SSOT line 170](../../chapters/CH01-mechanisms-machines/SSOT.md#L170) | [OW-26](OWNER-decisions.md#ow-26) |
| [PA-02](#pa-02) | Station 3 and the Experiment share a case | [Chapter 1 SSOT line 276](../../chapters/CH01-mechanisms-machines/SSOT.md#L276) | [OW-32](OWNER-decisions.md#ow-32) |
| [PA-03](#pa-03) | Dimensions of two problems in the private notes | [Chapter 1 SSOT line 301](../../chapters/CH01-mechanisms-machines/SSOT.md#L301) | [OW-04](OWNER-decisions.md#ow-04), [OW-05](OWNER-decisions.md#ow-05) |
| [PA-04](#pa-04) | Turning direction of the shaper | [Chapter 1 SSOT line 322](../../chapters/CH01-mechanisms-machines/SSOT.md#L322) | [C1-24](CH01-faculty-decisions.md#c1-24) |
| [PA-05](#pa-05) | Evidence tag of the Oldham circle | [Chapter 1 SSOT line 340](../../chapters/CH01-mechanisms-machines/SSOT.md#L340) | [C1-26](CH01-faculty-decisions.md#c1-26) |
| [PA-06](#pa-06) | Steering: the meaning of c | [Chapter 1 SSOT line 346](../../chapters/CH01-mechanisms-machines/SSOT.md#L346) | [C1-07](CH01-faculty-decisions.md#c1-07) |
| [PA-07](#pa-07) | Name and hash of the private notes | [Chapter 1 SSOT line 458](../../chapters/CH01-mechanisms-machines/SSOT.md#L458) | [OW-04](OWNER-decisions.md#ow-04) |
| [PA-08](#pa-08) | How the 2 MiB limit is counted (row AM-10) | [Chapter 1 SSOT line 511](../../chapters/CH01-mechanisms-machines/SSOT.md#L511) | [OW-34](OWNER-decisions.md#ow-34) |
| [PA-09](#pa-09) | Sentence limit for all learner text (rule KF3) | [Chapter 2 SSOT line 178](../../chapters/CH02-kinematics/SSOT.md#L178) | [OW-22](OWNER-decisions.md#ow-22) |
| [PA-10](#pa-10) | Order of the topics (master Q3), adopting AM-K1 | [Master SSOT line 314](../../SSOT.md#L314) | [OW-12](OWNER-decisions.md#ow-12) |
| [PA-11](#pa-11) | When a model version changes (master P3) | [Master SSOT line 11](../../SSOT.md#L11) | [OW-21](OWNER-decisions.md#ow-21) |
| [PA-12](#pa-12) | State of the adopted amendments (section 9) | [Chapter 1 SSOT line 498](../../chapters/CH01-mechanisms-machines/SSOT.md#L498) | [OW-32](OWNER-decisions.md#ow-32), [OW-13](OWNER-decisions.md#ow-13) |

<a id="pa-01"></a>

### PA-01 · View without 3D (rule PV9, Poster row)

- **Where.** [Chapter 1 SSOT line 170](../../chapters/CH01-mechanisms-machines/SSOT.md#L170)
- **From card.** [OW-26](OWNER-decisions.md#ow-26)
- **Present wording.** 

  > Still images of the machine with the X-ray overlay, the live schematic, the same what-if cards and outcomes

- **Proposed wording.**

  > The live flat drawing of the same machine in its front view, with the same handle, labels, what-if cards and outcomes. No still picture is required

- **Why.** The present wording cannot be met without a contradiction. A still picture shows one pose, while the drawing beside it moves, so two different poses of one machine would stand side by side; rule X3 allows one state only. Chapter 2 already uses this wording in effect ([Chapter 2 SSOT line 138](../../chapters/CH02-kinematics/SSOT.md#L138)).

<a id="pa-02"></a>

### PA-02 · Station 3 and the Experiment share a case

- **Where.** [Chapter 1 SSOT line 276](../../chapters/CH01-mechanisms-machines/SSOT.md#L276)
- **From card.** [OW-32](OWNER-decisions.md#ow-32)
- **Present wording.** 

  > The station's crank is not shared with the 2D Experiment (its length sets and fixed links differ); stated in More.

- **Proposed wording.**

  > The station can open its present case in the 2D Experiment through the share link of master U1. The Experiment keeps its own opening case.

- **Why.** The line describes an earlier state. The link exists and is tested ([M03 tests/case-envelope.test.ts line 35](../../topics/M03-four-bar/tests/case-envelope.test.ts#L35)).

<a id="pa-03"></a>

### PA-03 · Dimensions of two problems in the private notes

- **Where.** [Chapter 1 SSOT line 301](../../chapters/CH01-mechanisms-machines/SSOT.md#L301)
- **From card.** [OW-04](OWNER-decisions.md#ow-04), [OW-05](OWNER-decisions.md#ow-05)
- **Present wording.** Not quoted, for privacy.
- **Proposed wording.**

  > (1) Replace the sentence that begins "SR-01 Problem 1 has" and ends "separate from the 200 mm preset." by: "Private source 1 holds a problem of this kind; its numbers are not repeated here." (2) Replace the text from "SR-01 Problem 2 gives" up to and including "`[Checked]`, subject to the figure review in OI-05" by: "Private source 1 holds a Whitworth problem; its numbers and result are not repeated here, and its figure is still to be reviewed (OI-05)". The teaching preset and its three ratios stay. (3) In line 311, delete the bracket after "problem numbers"; it repeats the lengths of the first problem.

- **Why.** Privacy and rights: the conservative choice until written permission exists. The present text is not quoted here for the same reason.

<a id="pa-04"></a>

### PA-04 · Turning direction of the shaper

- **Where.** [Chapter 1 SSOT line 322](../../chapters/CH01-mechanisms-machines/SSOT.md#L322)
- **From card.** [C1-24](CH01-faculty-decisions.md#c1-24)
- **Present wording.** 

  > The station drives the crank clockwise so the cutting stroke is forward; the 2D Experiment keeps counter-clockwise. Open: reconcile.

- **Proposed wording.**

  > The station and the 2D Experiment both turn the crank counter-clockwise, and the cutting stroke goes to the left (draft of 20 December 2026). Faculty confirmation is open.

- **Why.** The line describes an earlier state.

<a id="pa-05"></a>

### PA-05 · Evidence tag of the Oldham circle

- **Where.** [Chapter 1 SSOT line 340](../../chapters/CH01-mechanisms-machines/SSOT.md#L340)
- **From card.** [C1-26](CH01-faculty-decisions.md#c1-26)
- **Present wording.** 

  > The circle diameter equal to the offset stays `[No source]` `[Verify]`.

- **Proposed wording.**

  > The circle diameter equal to the offset is `[Checked]` (see the "Open" line above); a citable source is still `[No source]`.

- **Why.** Two lines of the same section give the same fact different tags; line 334 is the later one.

<a id="pa-06"></a>

### PA-06 · Steering: the meaning of c

- **Where.** [Chapter 1 SSOT line 346](../../chapters/CH01-mechanisms-machines/SSOT.md#L346)
- **From card.** [C1-07](CH01-faculty-decisions.md#c1-07)
- **Present wording.** 

  > Steering (wheelbase 2.5 m, track 1.5 m, inner 45°, outer 32.0° `[Source]` `[Checked]`)

- **Proposed wording.**

  > Steering (wheelbase 2.5 m, distance between the steering pivots 1.5 m, inner 45°, outer 32.0° `[Checked]`)

- **Why.** In cot(outer) − cot(inner) = c/b the wheel lines pass through the steering pivots, so the word "track" is wrong unless the pivots lie at the wheel centres. In line 350, replace the last sentence by: "Steering: c is the distance between the steering pivots (working convention of 22 December 2026, for faculty review)."

<a id="pa-07"></a>

### PA-07 · Name and hash of the private notes

- **Where.** [Chapter 1 SSOT line 458](../../chapters/CH01-mechanisms-machines/SSOT.md#L458)
- **From card.** [OW-04](OWNER-decisions.md#ow-04)
- **Present wording.** Not quoted, for privacy.
- **Proposed wording.**

  > | SR-01 | Private source 1 (lecture notes) | Private attachment; name and hash are kept in the owner's private record | (the last cell stays, without its first sentence, which compares the hash) |

- **Why.** Privacy. The present text is not quoted here.

<a id="pa-08"></a>

### PA-08 · How the 2 MiB limit is counted (row AM-10)

- **Where.** [Chapter 1 SSOT line 511](../../chapters/CH01-mechanisms-machines/SSOT.md#L511)
- **From card.** [OW-34](OWNER-decisions.md#ow-34)
- **Present wording.** 

  > None yet Measurement, for owner confirmation (17 December 2026)

- **Proposed wording.**

  > None. Measurement (working decision of 22 December 2026, owner confirmation open)

- **Why.** Only the state words change; the method and the limit stay.

<a id="pa-09"></a>

### PA-09 · Sentence limit for all learner text (rule KF3)

- **Where.** [Chapter 2 SSOT line 178](../../chapters/CH02-kinematics/SSOT.md#L178)
- **From card.** [OW-22](OWNER-decisions.md#ow-22)
- **Present wording.** 

  > No learner sentence on a station (question, outcome, Why?, learned line) is longer than 25 words.

- **Proposed wording.**

  > No learner sentence of the chapter is longer than 25 words, on a station (question, outcome, Why?, learned line) or in a lesson (prompt, hint, feedback, worked step). A prompt may have several sentences.

- **Why.** The rule covers stations only, so the tests of the seven topics invented limits between 20 and 40 words. This is new scope, not a correction. A count of the lesson files found one sentence above the limit, in K07, with 26 words.

<a id="pa-10"></a>

### PA-10 · Order of the topics (master Q3), adopting AM-K1

- **Where.** [Master SSOT line 314](../../SSOT.md#L314)
- **From card.** [OW-12](OWNER-decisions.md#ow-12)
- **Present wording.** 

  > K01 → K02 → K05 → K06 → D01 → D02 → D03 → K04 → K03 → K07 → G01

- **Proposed wording.**

  > K01 → K02 → K05 → K06 → K04 → K03 → K07 → D01 → D02 → D03 → G01

- **Why.** The owner decided this order on 18 December 2026 (KD-3), and the wording is the one of [Chapter 2 SSOT line 275](../../chapters/CH02-kinematics/SSOT.md#L275). It needs a master revision. It does not approve Chapter 2 and does not record the exception for the missed early trial; both stay with the owner ([OW-12](OWNER-decisions.md#ow-12)).

<a id="pa-11"></a>

### PA-11 · When a model version changes (master P3)

- **Where.** [Master SSOT line 11](../../SSOT.md#L11)
- **From card.** [OW-21](OWNER-decisions.md#ow-21)
- **Present wording.** 

  > Approved changes that alter model behaviour require version changes and regression tests.

- **Proposed wording.**

  > Changes that alter model behaviour require version changes and regression tests. Before the first release, the middle number of a model version rises when a public function is added or changed, or when a status or a result changes for any input; the last number rises for a change that no caller can see.

- **Why.** The clause asks for a change of version but does not say which number, and it speaks of approved changes only. All 15 preview topics therefore stayed at 0.1.0 although one gained public functions. If the owner prefers to leave the master alone, the same rule in the topic template ([WP-18](WORKING-DECISIONS.md#wp-18)) is enough.

<a id="pa-12"></a>

### PA-12 · State of the adopted amendments (section 9)

- **Where.** [Chapter 1 SSOT line 498](../../chapters/CH01-mechanisms-machines/SSOT.md#L498)
- **From card.** [OW-32](OWNER-decisions.md#ow-32), [OW-13](OWNER-decisions.md#ow-13)
- **Present wording.** 

  > Nothing here is in force until the owner merges master revision 0.10, which adopts

- **Proposed wording.**

  > Master revision 0.10 of 15 December 2026 adopted these amendments. It adopts

- **Why.** Master revision 0.11 is in the repository and contains revision 0.10, so the condition has passed. The heading of the section can stay. In line 3, replace "master revision 0.10, proposed in the pull request that carries this revision, adopts the amendments when the owner merges it" by "master revision 0.10 adopted the amendments". The status word "draft" stays.

## No amendment proposed

| Clause | Card | Why no amendment |
|---|---|---|
| U4, a hidden tab pauses animation | [OW-16](OWNER-decisions.md#ow-16) | The station clock can pause on the change from visible to hidden and still run in a view that reports "hidden" from the start ([WP-02](WORKING-DECISIONS.md#wp-02)). |
| U1, share links | [OW-17](OWNER-decisions.md#ow-17) | The problem board can use a parameter name of its own ([WP-01](WORKING-DECISIONS.md#wp-01)). |
| S2 and E2, run record and export | [OW-14](OWNER-decisions.md#ow-14), [OW-15](OWNER-decisions.md#ow-15) | Adapters can meet both; nothing has to be reworded. |
| KM1, what K04 may read | [OW-18](OWNER-decisions.md#ow-18), [C2-04](CH02-faculty-decisions.md#c2-04) | K04 calculates its velocities from centres, which it owns. The row already names the M07 poses that the clamp needs. |
| KC4, limits for drawings and answers | [C2-12](CH02-faculty-decisions.md#c2-12) | The code meets it. |
| N7, one entry to the chapter | [OW-33](OWNER-decisions.md#ow-33) | Line 325 already records the departure and says when it ends. |
| D2, security policy | [OW-06](OWNER-decisions.md#ow-06) | The wording can be met; it has to be measured first. |
| Line 592, change log of Chapter 1 | [OW-16](OWNER-decisions.md#ow-16) | It is dated history. When [WP-02](WORKING-DECISIONS.md#wp-02) is done, the next entry of the log says what changed. |
