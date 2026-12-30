# GATE questions: scope, rights position and syllabus map

Working paper, not a specification. It approves nothing: no topic changes state, and no question is in the repository yet. Prepared 30 December 2026.

## 1. What the owner decided

| Date | Owner's words | Read as |
|---|---|---|
| 30 December 2026 | "i also planned to include GATE questions with answers. get me your plan" | A plan was asked for |
| 30 December 2026 | "Past papers" (asked where the questions should come from) | The questions are actual previous-year GATE questions, not new ones written in the exam's pattern |
| 30 December 2026 | "Start that way" (asked whether to start with an index, our own solutions and official links, without the question text) | Work starts on what needs no question text |

Not decided: the right to republish question text (section 2), where the questions sit in a lesson (section 6), which years are covered, and how many questions a topic carries.

## 2. Rights position

- GATE papers and answer keys are published by the organising institute of each year (an IIT or IISc). The archive page of IIT Kharagpur, which lists the papers of 2007 to 2022, carries a copyright line of that institute. No licence or permission to reuse was found on the pages read (section 7).
- Master L4 and the delivery rule ("no uncleared source in any ref") therefore apply. Until the owner records the right to republish, **no question text, option text or figure of a GATE paper enters any branch of this repository.**
- What is recorded without the text: where a question is (year, paper, session, question number), what kind it is, its marks, the official answer, and our own independently worked solution. A learner opens the question on the official site.
- No question is written from memory. A question enters the index only from the official paper, read at its official address.
- This is the project's working position, not legal advice. The owner's decision on rights replaces it.

## 3. Syllabus map

Source: the Mechanical Engineering (ME) syllabus of GATE 2027, organising institute IIT Madras, Section 2 "Applied Mechanics and Design", read on 30 December 2026 (section 7). The left column gives the syllabus items in short form. Topic ids are the catalogue's (`TOPICS.md`).

| Syllabus heading | Item | Topics here | Note |
|---|---|---|---|
| Engineering Mechanics | Friction applications: wedge | F01 | F01 treats the inclined plane; the wedge only as far as its SSOT goes |
| | Friction applications: screw jack | F02 | |
| | Friction applications: belt and pulley | F05, F06 | |
| | Friction applications: brakes | F07 | |
| | Friction applications: clutches | F04 | |
| | Friction applications: rolling resistance, vehicles | none | Gap |
| | Kinematics and dynamics of rigid bodies in plane motion | D10, in part | Mostly outside this course (general mechanics) |
| Theory of Machines | Displacement, velocity and acceleration analysis of plane mechanisms | M01 to M06, K01 to K07 | M07 and M08 only where a question is on analysis |
| | Dynamic analysis of linkages | D01, D10 | |
| | Cams | C01 to C05 | |
| | Gears and gear trains | G01 to G06 | G07 where a question is on gear types |
| | Flywheels | D02, D03, D04, D05, D06 | |
| | Governors | D11 | |
| | Balancing of rotating masses | D07, D08 | |
| | Balancing of reciprocating masses | D09 | |
| | Gyroscope | D12 | |
| Vibrations | Free vibration, one degree of freedom | V01 | |
| | Damping: its estimate and its effects | V02 | |
| | Forced vibration, resonance | V03 | |
| | Vibration isolation, transmissibility ratio | V04 | |
| | Two degrees of freedom | V05 | |
| | Critical speeds of shafts | none | Gap: no topic in the catalogue |
| | Control system, PID controller, transfer function | none | Outside the course scope (master P4) |
| Machine Design | Belt drives | F05, F06 | Design questions (belt selection, life) are outside these topics |
| | Brakes and clutches | F04, F07 | |
| | Sliding contact bearings | F03, in part | F03 covers pivot and collar friction only |
| | Gears | G01 to G04, in part | Tooth strength and wear are outside these topics |

Topics with no clear syllabus item, where few or no questions are expected: F08 (chain drives), M07, M08, G07.

A question is assigned to the one topic it mainly tests and names any other topic it leans on. (The first draft of this rule sent a two-topic question to the later topic in the catalogue; on the 2021 papers that put a gear train with one belt stage under belt geometry, so the rule was changed on 30 December 2026.)

## 4. The intake record

One record per question, following master L4. Kept as data in the topic folder once the pilot fixes the file name and schema.

| Field | Content |
|---|---|
| Source | Year, organising institute, paper code (ME), session where there were two, question number |
| Official address | The address of the paper and of the final answer key on the organising institute's site, and the date read |
| Kind and marks | Single choice, multiple select or numerical answer; 1 or 2 marks |
| Topic and objective | Topic id and the objective of that topic's SSOT it tests |
| Givens | The quantities of the question as data with units (not the question's wording) |
| Official answer | The option letter or the numerical range of the final key, and whether the key was revised or marks were given to all |
| Our answer | Computed by the topic's model and, separately, by the topic's reference script |
| Discrepancy and disposition | Any difference between ours and the official answer, and what was done about it |
| Solution | Our own worked solution, written for this site |
| Rights | "text not held" until the owner records the right to republish |

Rules for the record:

- The official answer is copied from the final key, never inferred from our own calculation.
- Our answer is a fixture: the model's value is compared in a test with the reference script's value.
- Where ours and the official answer differ, the record says so and the question is not shown as checked until the difference is explained.
- A question whose figure is needed to state its givens is recorded with the givens only; the figure is not redrawn from the paper.

## 5. Order of work

1. Finish the wave 3 round of the 30 lessons (in progress).
2. Intake for two pilot topics, from the official papers: D03 (flywheels: numerical questions) and V02 (damping: mixed kinds). The choice is a working one and can change.
3. The owner's decisions of section 6, then the pilot's screens.
4. Family by family, with the same independent audit and three-browser checks as the lessons.

## 6. Open for the owner

- **Rights.** Whether question text may be republished, and on what basis. Until then the index, the official answers and our solutions are all that is published.
- **Placement.** Proposal: a labelled group inside the existing Assessment section, so that no route changes (master L1 and U1). It needs a multiple-select question kind on the shared Assessment page, which the 22 preview topics also use, so it is shared work that needs approval.
- **Years.** Proposal: the years the official archive holds (2007 to 2022) and the later papers on their organising institutes' sites.
- **Gaps.** Whether critical speeds of shafts and rolling resistance get a topic, or are left out.
- **Wording on the site.** A line that the site is not connected with the examination or its organisers.

## 7. Pages read

| Page | Address | Read | What was taken |
|---|---|---|---|
| ME syllabus, GATE 2027 (IIT Madras) | `https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/ME_GATE2027_Syllabus.pdf` | 30 December 2026, pages 1 and 2 on screen | Section 2 items, in short form |
| Old question papers (IIT Kharagpur, GATE 2022 site) | `https://gate.iitkgp.ac.in/old_question_papers.html` | 30 December 2026 | Years listed: 2007 to 2022; the site's copyright line |
| GATE 2027 home (IIT Madras) | `https://gate2027.iitm.ac.in/` | 30 December 2026 | No copyright or reuse statement found on the home page |

Not read: the ME syllabus of GATE 2026 (IIT Guwahati); any question paper or answer key; the terms pages of any organising institute's site, if they exist.

## 8. Official papers found

The IIT Kharagpur archive serves each paper at `https://gate.iitkgp.ac.in/documents/gatepapers/<year>/<file>`. Its listing for Mechanical Engineering, read on 30 December 2026 (sizes from the server's headers; no file was opened or copied):

| Year | Files | Size |
|---|---|---|
| 2007 to 2013 | `me_2007.pdf`, `me_2008.pdf`, `me_2009.pdf`, `me_2010.pdf`, `me_2011.pdf`, `me_2012.pdf`, `me_2013.pdf` | 3.03, 3.24, 2.12, 0.16, 0.98, 0.37, 0.41 MB |
| 2014 to 2016 | `me_2014.pdf`, `me_2015.pdf`, `me_2016.pdf` (one file a year, though these years had more than one session) | 4.89, 14.48, 3.46 MB |
| 2017 | `me1_2017.pdf`, `me2_2017.pdf` | 7.19, 7.25 MB |
| 2018 | `me1_2018.pdf`, `me2_2018.pdf` | 1.06, 0.80 MB |
| 2019 | `me1_2019.pdf`, `me2_2019.pdf` | 2.90, 2.77 MB |
| 2020 | `me1_2020.pdf`, `me_2020.pdf` (the second is listed as the next session) | 2.36, 2.49 MB |
| 2021 | `me1_2021.pdf`, `me2_2021.pdf` | 8.03, 7.64 MB |
| 2022 | `me1_2022.pdf`, `me2_2022.pdf` | 1.65, 1.86 MB |

22 files, 79.2 MB in all.

Not found yet: the final answer keys of any year (they are not in this archive), and the papers of 2023 to 2026 on their organising institutes' sites.

Where the files are kept: `private-reference/gate/me/`, which the repository ignores, so that no paper enters a commit (master A2: permission-restricted originals stay in ignored local folders). On the owner's word ("Download them", 30 December 2026) the 22 files were downloaded there on this machine; each arrived with status 200 and is a PDF. They exist only on this machine and are not in any branch.

How readable they are (text taken out with `pdftotext`, kept in the same ignored folder):

| Papers | State |
|---|---|
| 2012, 2013, 2014, 2016, 2018 (both), 2022 (both) | A full text layer; figures only on the page |
| 2017 (both), 2020 (both) | Headers as text, every question a picture |
| 2015 | Text layer present but garbled |
| 2007 to 2011, 2019 (both), 2021 (both) | Scans with no text at all |

So 14 of the 22 have to be read as page images.

## 9. What reading the papers has shown so far

Indexing began on 30 December 2026. The index is kept beside the papers in the ignored folder (`private-reference/gate/index/`, one file a paper) and is not in any branch. It holds no sentence of any paper: location, kind, marks, topic, the givens and option values as data, and the key the file prints. No record has yet been checked against its paper by a second reader, so the figures below are the indexers' own.

- **Copyright is asserted on the question pages.** Both 2021 papers print "Copyright © GATE 2021" at the foot of each question page. This is evidence for the rights position in section 2, not a change to it.
- **Most files print an answer key** (found in 2012, 2014, 2016, 2017, 2018, 2019, 2021 and 2022; not in 2013). Section 8 said the archive held no keys: that was wrong. No key page seen says whether it is the provisional or the final key, so a printed key is recorded as "key printed in the file" and not as the official final answer until that is settled.
- **The extracted text cannot be trusted for keys or symbols.** In 2017 and 2018 the key column is shifted against the question numbers, and minus signs, Greek letters and root signs are dropped. Keys and option values are taken from the page.
- **The 2013 file is one paper in four booklet orders**, though it labels them sessions 1 to 4. Each question is indexed once.
- **A past question is not always a sound one.** A 2017 session 2 question gives a radius of gyration about the point of suspension smaller than the distance to the centre of mass; another does not state the number of friction faces of a clutch; the wording of a 2013 flywheel question can be read two ways. Each is flagged for the discrepancy field of the intake record.
- **About nine questions a paper** fall in this course, and about one in five of those sits in the gaps of section 3 (rigid-body dynamics that is not a mechanism, gear tooth force, bearing life, shaft design).


## 10. The index, after two readings

All 22 papers have been read twice (the method and its limits are at the head of [GATE_INDEX.md](GATE_INDEX.md), which lists the locations: year, paper, question number, kind, marks, the key the file prints, and the state of the second reading). 238 questions are listed, 200 with a topic and 38 at the edge of the course.

What is in the repository is only that list. The fuller record of each question (its givens and option values as data, a description of its figure, notes) stays in the ignored folder with the papers until the rights question of section 2 is settled, because together those fields come close to restating the question.

Rulings made while reading, by the coordinating agent and open to the owner's correction:

- Particle and point-mass questions (impact of masses, a particle on a cord, two weights on a pulley) are outside the course and are not listed.
- Listed with no topic: rigid-body dynamics of a body that is not a mechanism, gear tooth forces and strength, bearings, shaft design from belt tensions.
- A session is named as the paper names itself.

Still to do before any question can be used: find the final answer keys (and any key at all for 2007 to 2011 and 2013); work each question by this course's model and by a separate script, and compare with the key; settle the four flagged questions and the one not confirmed; find the papers of 2023 to 2026.

## 11. Pilot: the flywheel and damped-vibration questions worked without the key

The 22 questions listed under D03 (9) and V02 (13) were worked on 30 December 2026 by two AI solvers that did not see each other's work, the papers or the printed key. Each had only the private record of each question (what is asked, the givens, the option values, the figure described) and had to compute every answer in code, one in Python and one in JavaScript.

| | Result |
|---|---|
| Questions worked by both | 22 |
| The two solvers agree | 22 |
| Questions with a key printed in the file | 19 |
| Both answers inside the printed key | 19 |
| No key in the file (2007 Q.51, 2007 Q.53, 2009 Q.39) | 3; the two solvers agree with each other |

What this shows and what it does not:

- The private records of these 22 questions are complete enough to answer from, with one exception: a 2015 question comparing flywheel shapes (session 3 Q.12) gives no dimensions, so both solvers answered from the description of the sketches. Its record needs a fuller account of the figure.
- For these 19 questions the key printed in the file is consistent with an independent calculation. This is not a check that the key is the final one.
- The solvers are language models of one family and these are well-known questions, so agreement between them is weaker evidence than two people working apart. The course's own model code (`topics/D03-*/model.ts`, `topics/V02-*/model.ts`) has not yet been run on these questions; that is the check the intake record asks for.
- Conventions both solvers needed, to be stated wherever a solution is written: the coefficient of fluctuation of speed is the range over the mean, so "within ±0.5% of the mean" is 0.01; a resisting torque not otherwise given equals the mean torque; small oscillations.
- One record's wording was wrong and one was loose: the speed graph of 2014 session 4 Q.38 was called piecewise linear (under a constant torque it is the square of the speed that is linear in the angle), and "about half each" in 2014 session 2 Q.33 had to be read as exactly half.

The answers and scripts are kept with the records in the ignored folder.
