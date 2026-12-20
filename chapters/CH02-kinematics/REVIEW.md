# Chapter 2 review record

**20 December 2026 · Local repair candidate · CK-41 open**

The applicable documents are the [master 0.11](../../SSOT.md), [chapter draft 0.1](SSOT.md), [plan 1.7](MASTER_PLAN.md) and the seven topic drafts 0.2 with dated corrections. Their existing approval status is unchanged. This review covers the 19 findings. The 17 technical or record corrections support further review. F17 and F18 still block academic closure.

## Candidate and evidence

| Target | Exact identity | Interpretation |
|---|---|---|
| [Development at audit](https://github.com/cadsanthanam/Theory-of-machines/commit/5274908b7a742e5f1998d0a178effd6d06c1fb07) | `5274908b7a742e5f1998d0a178effd6d06c1fb07` | Parent of the isolated repair |
| [Main at audit](https://github.com/cadsanthanam/Theory-of-machines/commit/03037e918c9b24068dfd67d60c1e4e78444b7ae0) | `03037e918c9b24068dfd67d60c1e4e78444b7ae0` | Same source tree as development |
| Public build observed | `9ac186fd8c61bd4b7e91d44303263b0631ace6c71828a913bbee52e5d75a4664` | Preview mode on main. No deployment in this review |
| Tested local code | `264641e7cc1fcdfdf06458e96f67235e3b564f14` | Tree `2f3a24560cfffc0096a5a85c5a2507fc53fa67c3` before this documentation record |
| Local preview build | `33a41afc39e239f768e94f444f8c70306e5d8de7db1f0fca7e88b5d257aa58e9` | 15 eligible topics, including K01–K07 |
| Local production build | `5a8236e74657c8ac4d7ee6d91bedcecb8741f6b9e466009223fc2a19928ad87b` | Zero eligible topics under the existing release rules |

Local checks passed in each mode, including lint, type checking, 1,215 tests in 99 files and distribution verification. The preview checks also exercised 52 assessment items, 19 construction workflows, 28 station cases, 294 route, theme and width combinations and 21 software-rendered context-loss trials. No remote CI run or release was requested by this review. Keep the separate execution reports with this revision.

Independent calculations checked 206 numerical keys, 153 board vectors and 50,034 model comparisons. The 41,040 natural-scale comparisons overlap the model sweep. The choice review covers 59 fields and uses mechanical reasoning and model signs. It does not constitute faculty approval. The chapter reference output reproduced byte for byte. From the repository root, regenerate the shaper expectations in memory and compare them with the two checked-in files using `python chapters/CH02-kinematics/reference/shaper_fixtures.py --check`.

The new permanent checks are in [mechanics and feedback](../../tests/scaffold/kinematics-corrections.test.ts), [geometry and scale](../../tests/scaffold/kinematics-vectors.test.tsx), [browser interactions](../../tests/scaffold/e2e/kinematics-repairs.spec.ts) and the K03 and K07 precision tests. Use the tested code identity for reproduction. A subsequent documentation commit updates the review, status and topic records only.

## Findings and disposition

| ID | Scope | Change or required decision | Verification or limit |
|---|---|---|---|
| F01 | K06 | Signed velocity replaces absolute speed in T6. With θ in radians, a = ω dv/dθ. Both interior extrema have zero acceleration and neither end stop does. | K06-T6 key and feedback, signed derivative and two-stop checks. |
| F02 | K01 | P2 compares vA and vB from a common pole. The arrows differ by 3.70° and the relative speed is 0.03991 m/s. | Independent vectors and K01-P2 explanation test. |
| F03 | All | A board item earns one credit for the correct answer set together with checked geometry. The two subtotals remain visible. An edit, undo or restart removes credit until both are correct. | All 19 boards tested with absent, rejected, accepted, undone, redone and reset work. K01-T8 also covers navigation and number edits. |
| F04 | K01, K02, K06 | T2 offers a four-arrow figure, T8 a marked triangle. K02-T3 and K06-T5 accept either symmetric angle by circle or keyboard. | Pointer and typed midpoint tests, radio key 210°, two circle tests. |
| F05 | K07 | The sign of ram acceleration means left or right. Velocity determines stroke. The pilot question isolates the Coriolis component. | 120° cutting with rightward acceleration. At 210° zero Coriolis and a nonzero path term. |
| F06 | K03, K04 | Each linkage has its own prediction. A shorter crank permits an estimate of about twice for 1.86. Lever-only mode asks about the lever. A switch clears the prediction. | All 28 outcomes replayed, including the slider, four-bar and lever alone. |
| F07 | K02, K06 | T4 explains the axial contribution of the inclined rod. The inward peak precedes 90°. K06-W2 retains the 300 rev/min of K02-W2. | The key and both sets of givens agree with the model cases. |
| F08 | K03 | Use rod pin P at OP = L throughout. T6 provides the signed velocity trace for its actual geometry and an accessible angle slider. | At 90° and 270° the readings are −0.21542 and +0.50265 m/s. Peak ratio and time ratio differ. |
| F09 | K04 | Rank loss takes precedence over the parallel-lines limit. A change point provides no unique ratio. | 40/100/60/120 mm at 180° is singular. A true parallelogram at 90° retains ratio one. |
| F10 | K04 | Centre counts require exact integers. Rightward wheel functions reject nonpositive dimensions or speeds and nonfinite input. | Fractional counts 10.09 and 15.09 rejected. Contact point speed zero. Rolling regressions at 360 and 1280 px. |
| F11 | K02, K03, K06, K07 | K03 and K07 now have independent full-precision reference cases. The inline stationary angle and shaper zeros are analytic. Approximation error uses a separate cached 3,600-position search and bounded golden-section refinement. | 36 reference cases and one reverse-input rejection. Reproduce fixtures using the command below. |
| F12 | K05, K06 | Use the rendered CSS length for the 8 px cutoff. Show a labelled value for short vectors and retain the acceleration double head. The K05 inset and moving arrow share the same maximum, printed as 0.198 m/s. | 320 px to 1366 px and back. The 3 m/s² and 286 m/s² chips return after resizing. |
| F13 | All | Reserve space above the stage, compensate for SVG scaling and group the four K04 pin positions as one selection. The five primary controls stay together. | Seven identical strip offsets within each width. Entry labels measure at least 16 CSS px. Physical readability and the treatment of the pin group remain for FK-13 and Q12. |
| F14 | K02, K05, K06 | Analytical stops and peaks show zero without erasing nearby motion. K05 distinguishes the present time from the saved reversal. | Checked the end position, stationary point, chip and saved result in software rendering. |
| F15 | All | The second aid identifies the current vector and entry controls and marks its starting point. K01 replays each solved geometry independently of a prior bench. Other case links identify the separate standard preset. | W2 opens at 45° and 8 rad/s with 50/120/100/150 mm. Tested fresh and after a bench visit. |
| F16 | All | Feedback starts with the failed field. Both general and drawing hints are withheld in assessment. Guided practice keeps its aids. | Different messages for an rpm conversion and a direction mistake. No hint controls on 52 initial items. |
| F17 | Faculty | Record a decision for FK-1 through FK-16, including toggle coverage, K04 placement, the shaper pin, terminology, depth, and rights. | Open. A private comparison covers the 28 cases. Authorship, publication rights and syllabus decisions require independent review. |
| F18 | Acceptance | Record a sequence exception and collect learner, physical device, manual accessibility and approval evidence. | Open. The planned early pilot cannot be inferred from a later review. See the protocol below. |
| F19 | Review | Identify both audited refs and the tested candidate, distinguish preview from production, and date historical scope statements in all seven topic drafts. | The checked identities, modes, test counts and remaining gates appear in this record and the status log. |

### Sequence exception awaiting disposition

The earlier build grouped capabilities across topics and did not follow the planned 42-merge sequence. No dated K01 pilot evidence at the prescribed point has been established. Record an owner decision on this deviation and the proposed compensating review, starting with K01. Retain the actual dates and outcomes. Record independent approvals, the applicable Chapter 1 prerequisites and the manual checks below before CK-41 can close. The topical design decision to require both parts on every attached assessment board, including the K01-T5 scaling check, remains subject to FK-10.

## Historical baseline · 19 December 2026

The following branch and test counts describe the earlier review only. The candidate record above supersedes that implementation status.

This record accompanies [the chapter rules](SSOT.md), [the build plan](MASTER_PLAN.md) and [the master](../../SSOT.md). It records a candidate under master 0.11, chapter draft 0.1, plan 1.7 and the seven topic drafts at 0.2. The linked specifications retain their existing status. This candidate carries no approval, pilot clearance or production eligibility.

- The branch starts at [development 9b73651](https://github.com/cadsanthanam/Theory-of-machines/commit/9b736511329c5856cc5563e38a09ace2bbb7a2a3).
- [The implementation under review](https://github.com/cadsanthanam/Theory-of-machines/commit/97c736c6493c710d5010eb508e4c4550f5b2674a) has Git tree `328f5e7d4dd85aa64aa2ab5d1cb768a7b411936f`. Local checks used this source tree, with locally generated Git commit identities. A build embeds the commit identity. Rebuild after checkout to obtain a matching build ID.
- The change extends the existing seven models, experiments, problem sets and assessments. It keeps the session answer fix, Chapter 1 scenes, historical M03 files, lockfile, CI configuration and Worker settings. The production catalogue has no eligible lessons. A production build fails verification if the preview chapter loader or its station chunks leak into it.
- The review branch groups work by shared capability to avoid changes to active development. It does not reproduce the plan's 42 sequential merges or certify the historical K01-first student test and single-rig review. Review K01 and the slider-crank rendering first. Record a disposition for the sequencing exception before integration. No later test can establish that a review took place earlier.

## Current review walkthrough

Open `#/chapter/K`. The display order is K01 through K07. The guided walk follows K02 → K01 → K03 → K04 → K06 → K05 → K07. A direct example is `#/lab/K02/experiment?sub=plant`. The station is optional. The six lesson sections remain in their original order.

| Topic | Rig and observation | Concept groups | Worked + practice | Assessment items | Items with drawing |
|---|---|---:|---:|---:|---:|
| [K01](../../topics/K01-relative-velocity-four-bar/SSOT.md) | Four-bar. Compare the crank pin with the rocker end. | 7 | 2 + 2 | 8 | 4 |
| [K02](../../topics/K02-slider-crank-velocity/SSOT.md) | Slider-crank. Locate the speed peak relative to mid-stroke. | 6 | 2 + 2 | 8 | 4 |
| [K03](../../topics/K03-compound-linkage-velocity/SSOT.md) | Slotted lever. Compare the time and peak speed of the two strokes. | 5 | 2 + 2 | 6 | 2 |
| [K04](../../topics/K04-instantaneous-centres/SSOT.md) | Rolling wheel. Place the test pin and compare arcs with traces. | 7 | 2 + 2 | 8 | 3 |
| [K05](../../topics/K05-four-bar-acceleration/SSOT.md) | Four-bar. Compare two velocities on either side of a reversal. | 7 | 2 + 2 | 8 | 2 |
| [K06](../../topics/K06-slider-crank-acceleration/SSOT.md) | Slider-crank. Compare acceleration at the two stops. | 6 | 2 + 2 | 8 | 2 |
| [K07](../../topics/K07-coriolis-acceleration/SSOT.md) | Slotted arm. Stop either motion, then reverse sliding. | 6 | 2 + 2 | 6 | 2 |
| **Total** | **7 stations, 5 rig designs, 21 what-if cases** | **44** | **28** | **52** | **19** |

### Review points

- Overview records a prediction. Concepts introduces the relationships. Recap recalls the prediction and offers an unmarked diagram question. The chapter map also offers these seven questions.
- Select **Draw this case** on any of the 28 worked or practice problems or the 19 graphical assessment items. Drag or type a length and direction. The pole and scale are explicit. A wrong vector stays visible. Geometry is checked in model units at 2° and 3% of the longest vector. Numeric marking retains 5% for measurements and 2% for calculated values. Counts for correct answer sets and checked drawings are separate. Every item with a board requires both for one completion credit. Exact counts do not have a percentage allowance. The drawing hint ladder is absent from assessment. A wrong vector must be corrected before the board advances.
- An experiment link reopens the selected problem with its drawing. **Continue to Experiment** from a station carries its case and position. A different standard experiment preset is identified separately. Answers, marks, drawings and observations are held in page memory. Reloading clears them. Station CSV and JSON downloads are local learner actions.
- The geometry uses the topic models. The flat drawing and Three.js front view use the same projection. **More** offers a fixed 12° tilt for inspecting depth except on K04. Measurement overlays are hidden in tilt. Shadows can be disabled. The flat view retains the question, controls and finding. Neither orbit nor zoom belongs to these measurement stations under KS7.
- The direction convention is the chapter's positive counter-clockwise convention. K03 uses the M05 position API. Reconcile the Chapter 1 shaper's turning convention separately under A-13/X-2. The K station makes no changes to that scene.

## Historical check record · 19 December 2026

| Rule | Local evidence | Remaining decision or check |
|---|---|---|
| Q1 | The browser opens 42 lesson sections, checks the concept sequence and counts the problems. | Faculty approval of the content remains open. |
| Q2, Q15 | Checks cover one rig, a five-button strip, the delayed hint, optional dot aid, replay, range input, glossary and the seven-station walk. | Check legibility, control position, discovery and reach on the reference devices. |
| Q3, Q4 | Model and content suites check the independent fixtures and expected answers. The reference script reproduced its checked-in output byte for byte. The two signed rocker peaks also match the printed values. | A faculty reviewer must check the meaning of the written claims and every case. The independent calculation checks numerical agreement only. |
| Q5 | In-plane SVG tests check the sense, direction, scale, zero and short-arrow handling at sampled positions across all cases. Tilt hides measurements. | Verify final optical alignment on the reference hardware. |
| Q6, Q7 | Keyboard and reduced-motion checks complete all seven stations without WebGL. Automated accessibility checks cover light and dark at 1366, 390 and 320 CSS pixels, touch targets and horizontal overflow. | Manual screen-reader, zoom and real touch checks remain. |
| Q8, Q13 | Tests check restricted terminology, word limits and outcome quantities in the four cases of every station. | FK-9, FK-13 and FK-16 cover the teaching language. |
| Q9 | The verifier reports 625,656 bytes gzip and a conservative served size of 626,885 bytes per K station, below 2 MiB. The production build has seven files and zero lazy lesson bytes. | Re-measure after any delivery or dependency change. |
| Q10 | Checks for lint and types, builds and 1,165 unit tests passed in each mode. In production, Chromium passed 163 applicable tests and skipped 191 preview-only tests. In preview, all 115 Chapter 2 browser checks passed, including the chapter walk, the 21 alternate cases and the saved-answer regression. | No GitHub Actions run was requested. Retain the matching pipeline run at integration. |
| Q11 | **Blocked.** No student observations have been supplied. | Conduct the protocol below for all seven topics. |
| Q12 | **Blocked.** Headless Chromium and software WebGL can exercise the controls. | Record real-device performance with marks and with shadows on and off. |
| Q14 | The browser counts the kinds of marks at each pause and checks that Clear marks removes them. A separate software WebGL run reached all seven outcomes, verified the mark limits, hid measurements while tilted and retained each result after forced WebGL context loss. The K02 download check read 101 samples in each format. | Confirm marks remain distinguishable at 320 px and with magnification. |

### Reproduction

Use the toolchain pinned by the repository and a clean `npm ci`. Set `TOMM_BUILD_MODE` to `preview` and then `production`, using separate working directories or rebuilding after switching. Run `npm run check`, `npm test`, `npm run build` and `./node_modules/.bin/playwright test --project=chromium --trace off` for each. Keep the generated build identity and reports with the commit under test. The local browser checks used a Chromium executable override and SwiftShader. These runs cannot establish physical GPU performance or Firefox and WebKit compatibility.

To repeat the independent checks, compare the standard output of `python chapters/CH02-kinematics/reference/ch02_reference.py` with the file `chapters/CH02-kinematics/reference/ch02_reference_output.txt`. Run the M03 reference and edge reference scripts with `--check`. The recomputation leaves the fixtures untouched.

## Student observation sheet · Q11

Begin with K01. Use five individual sessions per topic, including at least two learners who find the subject difficult. Follow institutional participation and privacy requirements. Keep identifiable records outside the public repository. The same students may return for other topics. Record the topic and device for every session.

1. Before opening the topic, ask the question in the table below. Record the answer in the learner's own words.
2. Ask the learner to think aloud while using Experiment and then the station, alone. Do not explain the controls. Note the first hesitation, any help requested and whether the learner reaches the finding.
3. Repeat the same question with the screen hidden. Ask what the learner observed that supports the answer. Record the answer before comparing it with the evidence column.
4. Keep a de-identified record of the session code, topic, prior confidence, device, pre-answer, post-answer, observed evidence, independent completion, assistance and suggested change. Record misconceptions even if the final answer happens to be correct.

| Topic | Before and after | Evidence to listen for |
|---|---|---|
| K01 | If the crank speed stays constant, what happens to the rocker end's speed? | It varies and reaches zero at the reversals. |
| K02 | Where is the piston fastest, and can it beat the crank pin? | On the inward stroke the peak precedes mid-stroke. The slider exceeds the pin speed. |
| K03 | How do cutting and return compare? | Equal stroke length, different crank sweeps. At the preset the return takes half the time and the peak speed is about triple. |
| K04 | Which point of the rolling wheel is momentarily at rest relative to the road? | The point of contact under no slip. The next instant has a different material point in contact. |
| K05 | When the rocker stops to turn back, what can you say about its acceleration? | The inward part vanishes and the tangential part can remain. |
| K06 | At the fastest position and the two stops, how does the piston acceleration compare? | It vanishes at the interior speed peak and is largest in magnitude at the extended stop for this preset. |
| K07 | How could you make the Coriolis component vanish or reverse it? | Stop either motion, or reverse just one to reverse this component. Angular acceleration can still contribute across the slot. |

## Reference devices and release decisions

Record exact model, OS, browser, viewport, pixel ratio, build ID, network and CPU conditions. Test a mid-range Android device and desktop Chromium. Check marks at 320 CSS pixels. With the marks on, measure the ordinary playback median over ten seconds of active motion with contact shadows on, then off. Exclude the instructional pauses. Use browser performance traces for the acceptance measurement. The short segment reading in **More → Display and timing** is diagnostic only. Compare against master Q2, including at least 30 fps median and at most 100 ms p95 for 30 simple edits. Record cold-load measurements, failures, observed labels and any GPU fallback.

Keep FK-1 through FK-16 open until an independent reviewer records each disposition. In particular, resolve the declared values and assemblies, notation, rubbing pin dimensions, K03 scope and rig, K04 syllabus status, Coriolis wording and depth, graphical tolerances, source mapping and rights. This change adds no lecture-note file or student records. Record master/AM-K1, chapter and topic approvals and the existing Chapter 1 prerequisites before declaring closure. The next action is independent review of the pinned candidate. Promotion needs a separate decision.
