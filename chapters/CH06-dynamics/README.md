# Chapter 6 (Dynamics), D01 to D06: draft plan and reference

**Draft. A proposal for owner and faculty review. This is not an approved chapter SSOT** and it is not implementation authority (master P2, P3). It was written on 22 December 2026 as preview-only academic drafting under [`docs/PARALLEL_AUTHORING.md`](../../docs/PARALLEL_AUTHORING.md). It lifts no approval, gate, eligibility or release status, and every topic stays `status: "draft"`.

The folder name and the chapter number are themselves proposals (plan section 0.1, decision DD-1).

## What is here

| File | What it is |
|---|---|
| [`MASTER_PLAN.md`](MASTER_PLAN.md) | The draft plan for the first six Dynamics topics: D01 slider-crank forces and torque, D02 turning moment and energy, D03 flywheel sizing and speed, D04 multi-cylinder torque, D05 four-stroke idealised torque, D06 intermittent machines. One sign convention, one owner per equation, a plan and a model API sketch per topic, the build order, the changes each starter would need, and the open questions |
| [`reference/ch06_reference.py`](reference/ch06_reference.py) | A standalone script that computes every number in the plan. Python 3.11, standard library only. It shares no code with the application |
| [`reference/fixtures.json`](reference/fixtures.json) | 71 **proposed** fixtures written by the script: inputs in SI units, expected outputs, the status and diagnostics the model should return, and the two methods that were compared for each number |
| [`reference/ch06_reference_output.txt`](reference/ch06_reference_output.txt) | The script's full report, as run |

**Scope: D01 to D06 only.** D07 to D12 and V01 to V05 belong to the same family and are not planned here. Section 9 of the plan lists what is handed over to them.

Nothing else was added and no existing file was changed: no topic SSOT, no `topic.ts`, no model, component or test.

## How to run the reference

```
cd chapters/CH06-dynamics/reference
py ch06_reference.py            # print the report
py ch06_reference.py --check    # recompute everything and compare with fixtures.json
py ch06_reference.py --write    # rewrite fixtures.json and ch06_reference_output.txt
```

Use `python3` in place of `py` outside Windows. `--check` prints one PASS or FAIL line and exits with 0 or 1. It fails if any recomputed value differs from `fixtures.json` by more than 10⁻⁹ (absolute plus relative), or if any pair of methods disagrees by more than its stated tolerance.

Last run, 22 December 2026, twice: `PASS 71 fixtures recomputed and equal to fixtures.json; 176 two-method agreements within tolerance`.

## How the numbers are checked

Where the physics allows, each number is computed two independent ways and the script compares them:

| Topic | First method | Second method |
|---|---|---|
| D01 | Forces from a vector balance on piston, rod and crank | Torque from virtual work and from a numerical ratio of piston travel to crank travel; forces from the angle form; acceleration from a second difference of position |
| D02 | Stored energy from closed-form integrals and exact segments | Simpson's rule on two grids; crossings in closed form against bisection |
| D03 | Speeds from the energy balance | Fourth-order time stepping of the equation of motion; the stall angle both ways |
| D05 | Stroke works added | Area of the torque curve; a hand form for one working triangle |
| D04 | Exact sum of shifted curves | Quadrature of the summed curve; cancelled harmonics written out directly |
| D06 | Energy bookkeeping | The integrated torque pulse; time stepping through punch and recharge |

Limiting and invalid cases are fixtures too, each with the status the model should return: a rod not longer than the crank, a crank at rest, the speed at which the piston effort reverses (and an angle where no such speed exists), a torque that never leaves its mean, a load the engine never reaches, a flywheel too light to finish the cycle, a motor too small for the duty.

## What is BLOCKED or not done

| Item | State |
|---|---|
| Review against the lecture notes and the private prototype (master L4) | **BLOCKED.** Neither is in the repository. No syllabus coverage is claimed |
| Faculty approval of any convention, equation, number or sentence | **Not obtained.** None is claimed |
| Independent science review of the script and fixtures (master Q4, T1) | **Not done.** The script is one author's work |
| Topic SSOTs for D01 to D06 | **Not written.** The six starters are unchanged; plan section 10 lists what each would need |
| A chapter SSOT for this family | **Not written.** Owner decision DD-11 |
| Any runtime code, test or browser work | **Not started and not authorised** |
| Textbook names, symbols and problem types | Tagged `[Memory]` in the plan: recalled, not checked against any book, and proposals until faculty review them |

The one comparison made with the application is a one-off recorded in appendix B of the plan: the script's slider-crank kinematics agree with the existing position, velocity and acceleration models to rounding. It is not a repository test.
