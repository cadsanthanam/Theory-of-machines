# Chapter 3, Gears (G01 to G07): draft plan

**Draft. Not an approved chapter SSOT.** This folder holds a planning proposal and an independent reference calculation for the Gears family. It is T0/T1 academic authoring under [`docs/PARALLEL_AUTHORING.md`](../../docs/PARALLEL_AUTHORING.md). It authorises no code, changes no specification, lifts no gate and claims no syllabus coverage or faculty approval. The master [`SSOT.md`](../../SSOT.md) and `docs/STATUS.md` prevail. Every Gears topic stays `status: "draft"` with a starter specification only.

The folder name and the chapter number are a proposal. The repository lists the Gears family third (after Mechanisms and Kinematics), but no file calls it "Chapter 3" and the syllabus is not approved (plan section 0.1, owner question OG-1).

## What is here

| File | What it is |
|---|---|
| [`MASTER_PLAN.md`](MASTER_PLAN.md) | The draft chapter plan. For each of G01 to G07: the one idea, the commonest wrong idea, objectives, prerequisites, activity groups, one Experiment (inputs with units and ranges, what is shown, what the learner predicts, the start state, every invalid or limiting state) and the assessment shape. For the chapter: one sign and naming convention, a table giving every equation a single owner topic, a model API sketch per topic, shared rigs, a build order, the changes each starter specification would need, and the open questions for faculty and for the owner |
| [`reference/ch03_reference.py`](reference/ch03_reference.py) | A standalone script, Python 3.11 standard library only, that computes every number in the plan. It shares no code with the application |
| [`reference/fixtures.json`](reference/fixtures.json) | 131 **proposed** fixtures written by the script: inputs in SI units, the status the model should return, a classification, diagnostic codes and expected outputs. A proposal, not a test input, until a topic SSOT adopts it |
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

Each fixture is computed two independent ways wherever the physics allows it, for example the contact ratio from the path-of-contact formula against a numerically solved contact of two involute flanks, minimum teeth from the closed form against a direct search over tooth counts, and epicyclic speeds from the tabular method against the relative-velocity equation. If any two methods disagree beyond their stated tolerance the script stops with an error in every mode. Plan section 4.8 lists the method pairs and the tolerances.

Last run, 22 December 2026 (Windows 11, Python 3.11.9): `--check` exited 0 twice; 131 fixtures; 370 two-method comparisons, all inside tolerance.

## What is BLOCKED

| Item | Why | Who can unblock it |
|---|---|---|
| Source review (T0) for every Gears topic | The lecture notes are private and are not in this repository. Nothing here was compared with them, and no textbook was opened. Statements about usual teaching are tagged `[Memory]` in the plan | Faculty, with the notes |
| Syllabus coverage | No approved syllabus exists in the repository | Owner and faculty |
| Faculty review of the theory, the conventions, the presets and every draft sentence | Not done; cannot be done by an agent | Faculty (plan section 7.1) |
| Any implementation of G01 to G07 | Master Q3 and Q4: one topic at a time, after its predecessors' gates, with an approved topic SSOT first | Owner |
| The starter specifications `topics/G0x-*/SSOT.md` | Deliberately not edited. The changes each would need are in plan section 6 | Whoever next revises each starter |
| Stations, the shared tooth outline, two status choices, the scope of G07 | Owner decisions OG-2 to OG-5 | Owner |

All numbers are newly authored for this plan and are true for the stated ideal models only (rigid involute teeth, no backlash, no friction). They are not measurements.
