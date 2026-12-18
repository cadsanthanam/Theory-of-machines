# Prompt for outside review: Chapter 2 (Kinematics) plant visit on basic mechanisms

Status: written on 18 December 2026 for the owner to give to other AI systems. It is a request for suggestions, not a specification. Everything between the two rules below is the prompt; copy it whole. It contains no personal name, no private notes and no figure that is not already in this public repository. The two public links in the last bullet of section 9 carry the repository account name; they are optional and can be deleted before sending.

---

## 1. Your role

Act as three people at once: an experienced Theory of Machines professor, an engineering-education specialist who designs for weak learners, and a senior interaction designer for educational software. Give independent advice. Disagree with this brief wherever you have a reason, and say so plainly.

## 2. Purpose

We are building a free, public virtual laboratory for undergraduate Theory of Machines. We need the best possible design for the hands-on part of **Chapter 2, Kinematics (velocity and acceleration of mechanisms)**, planned **topic by topic**. Your answer will be compared with answers from other AI systems and with our own plan, and the strongest ideas will be merged. No code is wanted. This is a pedagogy and interaction design exercise.

## 3. Who learns here, and what failed before

- Learners: undergraduate mechanical engineering students with weak fundamentals, studying alone, often on a phone or a low-cost laptop, often with English as a second language.
- An earlier version of the site was rejected by the owner for excessive information, cognitive overload, complicated controls and poor intuition. An earlier 3D prototype built from boxes and cylinders was rejected as amateurish.
- The objective is that students understand the engineering idea. Showing off software is a failure.

## 4. How a topic is structured (fixed, do not redesign)

Each topic has seven tabs: Overview, Concepts, **Experiment**, **Plant visit**, Solved problems, Assessment, Recap.

- **Experiment** is a clean 2D schematic on one screen: one mechanism, one thing to drag, one instruction sentence, one observation sentence, at most five buttons, at most three activities per topic. Numbers, equations and tables open only on request.
- **Plant visit** is an optional 3D station. In Chapter 1 (Mechanisms) each station shows a recognisable real machine (beam engine, engine, shaping machine, toggle clamp and so on) and follows one loop: a question on arrival, an optional unmarked guess from three options, one hands-on action, one outcome sentence computed by the model, the equation on request, and a "What did you learn" line.

## 5. The decision that defines this request

Our first plan for Chapter 2 reused the whole Chapter 1 machines and added velocity and acceleration arrows to them. **The owner rejected that**: showing the entire machine may dilute the core ideas of velocity and acceleration. The owner wants **a new experience built on the basic mechanisms only**, and wants it to be pedagogically the best available, technically accurate, best in class for interface and experience, and simple.

So the central design question is yours to answer, not to assume:

> The Experiment tab already shows the bare mechanism as a 2D schematic. What should a "Plant visit" on basic mechanisms be, so that it adds real learning value beyond the Experiment tab, stays simple, and still feels like meeting a real mechanical thing?

Directions already considered. Do not treat any as correct:

- A. A "test bay": bare demonstration rigs (real machined links, pins and a slide bar on a bedplate), one rig per mechanism, with measuring instruments.
- B. Whole machines with arrows. **Rejected by the owner.**
- C. No 3D at all for this chapter; a second, different 2D experience instead.

## 6. The seven topics

| ID | Title | Mechanism | The learner's question (draft) | The wrong idea to remove |
|---|---|---|---|---|
| K01 | Relative velocity: four-bar | Four-bar (crank-rocker) | The crank turns steadily. How fast is the far end going? | "The far end moves at the crank's speed" |
| K02 | Slider-crank velocity | In-line slider-crank | Where is the slider fastest? | "Fastest at mid-stroke"; "never faster than the crank pin" |
| K03 | Compound linkage velocity | Crank and slotted lever with ram (six links, one sliding block) | How much faster is the ram on the return? | "A steady crank gives the same ram speed both ways" |
| K04 | Instantaneous centres | Rolling wheel, slider-crank, four-bar | Why can one link stop while another still moves? | "A centre of rotation must be a real pin" |
| K05 | Four-bar acceleration | Four-bar | The rocker end stops for an instant. Is its acceleration zero? | "No speed means no acceleration" |
| K06 | Slider-crank acceleration | In-line slider-crank | Where is the slider's acceleration greatest? | "Greatest where the speed is greatest" |
| K07 | Coriolis acceleration | Block sliding on a turning arm; crank and slotted lever | When does the Coriolis part appear, and which way does it point? | "It appears whenever something rotates" |

Examination skill that must be served: drawing the velocity and acceleration diagrams to scale by hand, and using the standard formulas.

## 7. Numbers we have already verified

Computed independently by two methods that agree (vector-loop equations and finite differences), for ideal rigid links at a constant crank speed. Use them, check them, and tell us if any is wrong.

- **Four-bar**: crank 30, coupler 60, rocker 70, frame 80 mm, crank 10 rad/s. Crank pin 0.30 m/s throughout. Rocker end between 0 and 0.43 m/s; it stops at crank angles 120.00° and 311.81° (crank and coupler in one line). Acceleration of the rocker end where it stops: 1.52 m/s² and 5.28 m/s². Crank pin acceleration 3.00 m/s².
- **Slider-crank**: crank 40, rod 140 mm, crank 100 rad/s. Slider fastest at 75.14° of crank angle from the outer dead centre: 4.16 m/s, against 4.00 m/s for the crank pin. At 90° the slider speed equals the pin speed exactly and the rod is not turning. Slider acceleration 514 m/s² at the outer dead centre and 286 m/s² at the inner one, zero at 75.14°. The short formula r ω² (cos θ + cos 2θ / n) is within 1.24 percent of r ω² of the exact value for n = 3.5.
- **Crank and slotted lever**: pivot distance 200, crank 100, lever 180, rod 270 mm, 30 rev/min. Return takes half the time of the cut. Top ram speed 0.19 m/s on the cut and 0.57 m/s on the return, a ratio of 3 = (d + r)/(d - r). The Coriolis part at the sliding block is zero four times per turn (twice where the lever stops, twice where the block stops sliding) and reaches 0.86 m/s². Reversing the crank at the same position leaves the Coriolis part unchanged, because the lever's turning and the sliding both reverse.
- **Plain turning arm**: arm 2 rad/s, block sliding at 0.5 m/s: Coriolis part 2 x 2 x 0.5 = 2.00 m/s², at right angles to the arm.
- **Four-bar, centres**: at crank 60° the coupler's line meets the frame line 16.63 mm from the crank pivot and 63.37 mm from the rocker pivot, so rocker speed / crank speed = 16.63 / 63.37 = 0.26.

## 8. Design ideas in our current plan (criticise them)

1. The arrow lives on the mechanism first, at the point it describes.
2. "Collect the arrows": the same arrows slide, without turning or stretching, to one start point and become the velocity triangle, so the learner sees the diagram being made.
3. One kind of arrow on entry. A fixed, printed scale, so twice as long always means twice as fast.
4. A "hold mark" keeps the longest arrow seen so far, so the learner finds the fastest point by looking for it.
5. Arrows always show the value at a declared constant crank speed for the present position, however fast the learner drags.
6. The learner builds each diagram step by step with a small set of tools (a known vector, a line parallel or at right angles to a link, a crossing point, a measurement).

## 9. Hard constraints

- Kinematics only. Ideal rigid links, constant input speed. No forces, loads, friction, stress or power may be stated or implied.
- Entry screen limits: one mechanism in view, one highlighted thing to act on, one instruction sentence, at most three what-if choices, at most five controls, nothing moving until the learner acts, no pop-ups or tours.
- Every drag has a button and keyboard equivalent. Touch targets at least 44 px. Colour is never the only cue. Reduced-motion users get cuts instead of animations.
- Must be complete without 3D (a 2D fallback asks the same question and reaches the same outcome).
- Static website. React, TypeScript, SVG for 2D, three.js with React Three Fiber for 3D. No new libraries, no physics engine, no server. At most 2 MiB extra download per station and 30 frames per second on modest phones.
- No marks, timers, points or leaderboards in the Experiment or the Plant visit. Marking lives in Assessment.
- 3D parts must have real part shapes (no box standing in for a complex part) and are built by us in code or free tools. No purchased or restricted models.
- Optional reading, if you can browse: the live preview at https://tomm-virtual-lab.cadsanthanam.workers.dev and the repository at https://github.com/cadsanthanam/Theory-of-machines (Chapter 2 plan in `chapters/CH02-kinematics/MASTER_PLAN.md`).

## 10. What to deliver

**Part A. The concept (one page).** Your answer to the central question of section 5. Say what the Plant visit on basic mechanisms is, why it teaches better than the alternatives, and what it deliberately leaves out. If you think the Plant visit should not exist for this chapter, say so and defend it.

**Part B. Topic-wise plan.** For each of K01 to K07, under exactly these headings:

1. The single question the learner answers.
2. What is on screen: the mechanism, its links and joints, and what is drawn. Give dimensions only if you derive or justify them.
3. The one hands-on action.
4. What appears as a result (arrows, diagram, marks) and in what order.
5. The outcome sentence, in plain words, with any number it contains.
6. Up to three what-if choices and what each shows.
7. The wrong idea it removes, and how the screen makes the wrong idea visibly fail.
8. How it differs from, and connects to, the 2D Experiment tab of the same topic.
9. The 2D fallback.
10. A text sketch of the screen.
11. What you would cut if it had to be simpler.

**Part C. Across the chapter.** The visual language for velocity, the two parts of acceleration, and the Coriolis part. The order of the visit. How the hand-drawn diagram skill is built. What one thing a student should remember a year later.

**Part D. Review of this brief.** Technical errors in sections 6 to 8. Risks. The five recommendations you would rank highest, in order. Questions we should have asked.

## 11. Rules for your answer

- No guesswork. Tag every factual or numerical claim as one of: **[Derived]** (show the working), **[Standard]** (established textbook knowledge; name a source only if you are certain of it, and never invent an edition, page or quotation), **[Opinion]** (your design judgement).
- Do not invent machine dimensions, student data or research findings. If you cite research on learning, say how sure you are.
- Prefer one strong idea per topic to several weak ones. Simpler is better when learning is equal.
- Write for a reader who will act on your answer without asking you anything further.

---

Used on 18 December 2026. Two answers came back; they were compared claim by claim with the reference calculation in `reference/ch02_reference.py`, and the plan was rewritten from the result (`MASTER_PLAN.md` draft 1.7, section 13). Section 13.4 lists the places where this prompt was loose (collect the arrows, the 0.26 ratio, the meaning of "lever 180", angles given without the assembly, the names of the two dead centres, the K04 question, two mechanisms on the K07 entry screen, and the missing ram guide height); correct them before the prompt is used again.
