# Chapter 3, Gears (G01 to G07): draft plan

**Draft 0.2. Not an approved chapter SSOT.** This folder holds a planning proposal and an independent reference calculation for the Gears family. It is T0/T1 academic authoring under [`docs/PARALLEL_AUTHORING.md`](../../docs/PARALLEL_AUTHORING.md). It authorises no code, changes no specification, lifts no gate and claims no syllabus coverage or faculty approval. The master [`SSOT.md`](../../SSOT.md) and `docs/STATUS.md` prevail. Every Gears topic stays `status: "draft"` with a starter specification only.

The folder name and the chapter number are a proposal. The repository lists the Gears family third (after Mechanisms and Kinematics), but no file calls it "Chapter 3" and the syllabus is not approved (plan section 0.1, owner question OG-1).

## What is here

| File | What it is |
|---|---|
| [`MASTER_PLAN.md`](MASTER_PLAN.md) | The draft chapter plan. For each of G01 to G07: the one idea, the commonest wrong idea, objectives, prerequisites, activity groups, one Experiment (inputs with units and ranges, what is shown, what the learner predicts, the start state, every invalid or limiting state) and the assessment shape. For the chapter: one sign and naming convention, a table giving every equation a single owner topic, a model API sketch per topic, shared rigs, a build order, the changes each starter specification would need, and the open questions for faculty and for the owner. Draft 0.2 adds the coordinating session's working decisions (section 9, provisional), a build contract that fixes export names, records, diagnostics and shared pieces for seven topic sessions (section 10), and the list of what an independent review found and where each point was fixed (section 11) |
| [`reference/ch03_reference.py`](reference/ch03_reference.py) | A standalone script, Python 3.11 standard library only, that computes every number in the plan. It shares no code with the application |
| [`reference/fixtures.json`](reference/fixtures.json) | 171 **proposed** fixtures written by the script: inputs in SI units, the status the model should return, a classification, diagnostic codes, expected outputs, and whether the fixture's second method is independent, a restated check, or absent. A proposal, not a test input, until a topic SSOT adopts it |
| [`reference/ch03_reference_output.txt`](reference/ch03_reference_output.txt) | The script's report in mm, degrees and rev/min. The plan's tables are taken from it |

There is no `SSOT.md` here. A chapter SSOT for Gears would be a separate document, written only if the owner asks for one (plan section 5, step CG-2).

## How to run the reference

From this folder:

```
py reference/ch03_reference.py --check
```

(`python3` on systems without the `py` launcher.)

| Command | What it does |
|---|---|
| `py reference/ch03_reference.py` | Prints the report. Writes nothing |
| `py reference/ch03_reference.py --write` | Recomputes everything and rewrites `fixtures.json` and `ch03_reference_output.txt` |
| `py reference/ch03_reference.py --check` | Recomputes everything, compares each fixture with `fixtures.json` (10⁻¹¹ relative), reproduces the report line for line, and exits 0 if all agree or 1 if anything differs |

Each quantity is computed by two methods that share no formula wherever the physics allows it, for example the contact ratio from the path-of-contact formula against a numerically solved contact of two involute flanks, minimum teeth from the closed form against a direct search over tooth counts, and epicyclic speeds from the tabular method against the rigid-body velocities of the planet. Where the second route is only the same relation written another way (train speeds in exact fractions, for example) it is called a restated check and counted apart: it catches a slip of arithmetic, not a wrong formula. If any check fails beyond its stated tolerance the script stops with an error in every mode. Plan section 4.8 lists the method pairs, which are independent, and the tolerances.

Last run, 22 December 2026 (Windows 11, Python 3.11.9): `--check` exited 0 twice; 171 fixtures; 690 two-method comparisons, all inside tolerance; 147 restated checks. Of the 171 fixtures, 121 have an independent second method, 15 a restated one only and 35 none (a validation rule applied to an input).

## What is BLOCKED

| Item | Why | Who can unblock it |
|---|---|---|
| Source review (T0) for every Gears topic | The lecture notes are private and are not in this repository. Nothing here was compared with them, and no textbook was opened. Statements about usual teaching are tagged `[Memory]` in the plan | Faculty, with the notes |
| Syllabus coverage | No approved syllabus exists in the repository | Owner and faculty |
| Faculty review of the theory, the conventions, the presets and every draft sentence | Not done; cannot be done by an agent | Faculty (plan section 7.1) |
| Any implementation of G01 to G07 | Master Q3 and Q4: one topic at a time, after its predecessors' gates, with an approved topic SSOT first | Owner |
| The starter specifications `topics/G0x-*/SSOT.md` | Deliberately not edited. The changes each would need are in plan section 6 | Whoever next revises each starter |
| Stations, the shared tooth outline, the status choices, the scope of G07, epicyclic torques | The coordinating session has taken working decisions on OG-1 to OG-10 (plan section 9). They are provisional and are not approvals | Owner, to ratify or change |

All numbers are newly authored for this plan and are true for the stated ideal models only (rigid involute teeth, no backlash, no friction). They are not measurements.
