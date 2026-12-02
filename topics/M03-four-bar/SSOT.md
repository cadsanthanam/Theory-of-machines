# M03 — Four-bar chain and inversions

Revision: 0.1 | Status: draft (content increment 1) | Master: v0.2, approval pending | Reviewer: pending

This is the first content increment, not a completed topic specification. The master and template are the GitHub versions imported in December 2026. Subsequent increments extend this file in place. No code or release is authorized by this draft.

## 1. Learning scope and sources

Family: Mechanisms. Prerequisites: M01 (links and joints), M02 (mobility). Learners should be able to identify a pin joint and distinguish a fixed link from moving links; until M01/M02 are available, provide a concise refresher here. Proposed core topic, subject to official syllabus confirmation. Estimated learning effort: 35–45 minutes (planning estimate).

Driving question: How can the same set of four rigid links produce continuous rotation or oscillating motion merely by changing which link is held fixed?

By the end, the learner should be able to:
- LO1: identify the four links, four revolute joints, input, output and frame; explain why the ordinary assembled mechanism requires one independent input.
- LO2: test whether the four lengths can form a nondegenerate closed chain, distinguish strict Grashof, non-Grashof and change-point cases, and classify ordinary strict-Grashof inversions.
- LO3: interpret the effect of changing the frame and input on full rotation, rocking, and assembly configuration; explain why a specific input angle can be unreachable.
- LO4: interpret transmission angle and coupler-point trajectory and use them to compare mechanism configurations.

Excluded from this topic: analytical angular velocities and accelerations (K01/K05), force and dynamic analysis, mechanism synthesis (M08), and collision/contact or strength analysis. A kinematic diagram is not proof of physical manufacturability.

### Source intake

| Source | Locator | Use and disposition |
|---|---|---|
| S1: supplied teaching notes, tom notes mlm vs 10.10.docx; SHA-256 ad3fe97fd102166b67148be17352c7974a603cc629395a76dcc2dd4251a094f5 | Rendered pp. 3–4: mobility and four-bar definitions; pp. 4–5: beam engine, locomotive coupling, Watt indicator mechanism; p. 8: transmission angle and toggle concepts; pp. 8–9: conceptual questions | Re-author explanations and diagrams. Verify terminology and examples; source answers are not automatically accepted. Original notes and images remain outside public Git. |
| S2: Four-bar chain and inversions · Theory of Machines Lab POC.html; SHA-256 2c10c10f1e8f8837380fc8327730e315dffbfb065bc947b39a5a77fd2807baa9 | Lines 39–69: learning sequence; 72–78: geometry/classification; 88–110: presets, controls and animation; 111–121: worked example, practice and assessment | Design reference only. Retain guided exploration and connected-order inversion examples; replace solver and state handling after review. Do not copy unqualified source code into production. |

The application examples above are factual source locators, not permission to reproduce figures. Rights for the supplied originals and final public licensing are pending. This increment contains newly authored explanations and simple mathematical examples; faculty approval of the content is pending.

### Initial source reconciliation

| Finding | Disposition for subsequent specification |
|---|---|
| Notes use the strict inequality; prototype includes equality in a general Grashof verdict and labels a change point separately. | Teach strict inequality and equality separately. Equality is a boundary, not a guarantee of unique continuous passage through the aligned configuration. |
| Prototype classification uses only the Grashof sum and assumes a shortest-link index. | Validate positive lengths and strict polygon closure first; treat degeneracy, equality, ties and singular poses explicitly. |
| Prototype always chooses one circle-intersection solution. | Support both labelled assembly branches where distinct; do not switch branches silently. |
| Prototype uses a fixed increment per rendered frame and reverses if the next pose cannot assemble. | Implement explicit feasible intervals and event handling; elapsed display time governs playback, not frame count; distinguish imposed oscillation from physical input motion. |
| Notes illustrate the locomotive coupling as a parallelogram. | Teach its equal-length geometry separately from ordinary strict-Grashof double-crank examples; do not classify it using a unique-shortest assumption. |
| Prototype practice can generate geometrically impossible lengths. | Future seeded practice must generate and independently validate admissible cases; invalid geometry is only used in deliberately labelled diagnostic tasks. |
| Prototype gives a transmission-angle design heuristic. | Explain its physical meaning and distinguish a design heuristic from a universal feasibility or safety criterion. |

## 2. Complete scientific model — initial foundations

Proposed model identity: M03 four-bar planar geometry, exact rigid-link geometry. Version and API to be fixed upon topic approval. Use metres and radians internally under master S1. Four positive rigid links are connected in cyclic order by ideal revolute joints. Ground is counted as a link. No joint clearance, elastic deformation, link collision, inertia, load or friction is modelled.

### Geometry and classification

Let the four link lengths in connected order be L1, L2, L3, L4. Sort their magnitudes only for the Grashof test, yielding shortest s, longest l, and remaining p and q. Preserve the original cyclic order for inversions.

A nondegenerate closed quadrilateral requires l < s + p + q. If l > s + p + q, it cannot assemble. Equality allows only collinear degenerate closure; exclude it from normal motion. These tests precede any Grashof classification. For admissible lengths:
- s + l < p + q: strict Grashof. The shortest link is unique; fixing it yields double-crank, fixing an adjacent link yields crank-rocker, and fixing the opposite link yields double-rocker with a rotating coupler.
- s + l > p + q: non-Grashof; all grounded inversions have rocking links rather than a continuously rotating frame-adjacent input.
- s + l = p + q: change-point family. Handle separately, including parallelogram and other tied-length cases.

For ordinary nondegenerate planar configurations the nominal mobility is 3(4 − 1) − 2(4) = 1. At singular poses this count alone does not determine an admissible instantaneous motion.

With the chosen ground endpoints O=(0,0), D=(g,0), input length a, coupler b, and output c, let θ be the input angle measured from +x, CCW positive. A=(a cos θ,a sin θ) is the input moving pivot. The moving output pivot B satisfies |B−A|=b and |B−D|=c. Define d=|D−A|. For d>0, a feasible pose requires |b−c| ≤ d ≤ b+c. The two intersections are:

u=(D−A)/d; v=(−u_y,u_x); h0=(b²−c²+d²)/(2d); h²=b²−h0²; B=A+h0 u ± sqrt(h²) v.

A negative h² outside justified rounding tolerance is infeasible. Tangency gives one intersection, not two. If d=0, unequal radii give no solution and equal radii give infinitely many intersections; do not arbitrarily select a pose. The sign above labels the circle-intersection branch, not a guarantee that a configuration is physically open/crossed for every pose. Branch continuation, feasible interval computation, singular events, numerical tolerances and parameter schema remain to be specified in increment 2.

For a valid nonzero coupler/output geometry, the included transmission angle μ at B is the angle between A−B and D−B, in [0,π]. Its cosine is (b²+c²−d²)/(2bc). Show both the included angle and, if needed, acute equivalent min(μ,π−μ) with distinct names. Do not claim actual torque or force without load analysis.

## 3. Teaching content — initial authored material

### Introduction

A windscreen wiper must sweep through a limited angle even while its motor rotates continuously. One way to obtain that motion is to connect four rigid links with pin joints and hold one link fixed. By changing the lengths or the fixed link, the same basic chain can behave in very different ways.

Before exploring the mechanism, remember that the frame is the link that does not move. Each pin allows two connected links to rotate relative to each other. In an ordinary four-bar mechanism, one input angle determines the remaining configuration once the assembly branch is chosen.

### Concepts

**Step 1 — Identify the mechanism.** Trace the four links in a closed loop, starting from the frame. The two links pinned to the frame are the input and output; the link joining their moving ends is the coupler. Input and output describe chosen roles, not permanent link identities.

**Step 2 — Can the chain close?** Imagine four rods on a table. If the longest rod exceeds the combined lengths of the other three, their free ends cannot meet. At equality the rods can only line up. Check closure before applying the rotation criterion.

**Step 3 — Does the chain permit full rotation?** Compare the shortest plus longest lengths against the remaining two. A strict Grashof chain permits relative full rotation; the choice of fixed link determines the grounded mechanism. Do not infer that any arbitrarily selected input can rotate continuously.

**Step 4 — Invert without changing lengths.** Keep the links in the same connected order, but ground a different one. Predict the new motion before running the simulation. The link-length inequality stays the same; the grounded motion changes.

| Frame in a strict Grashof chain | Motion |
|---|---|
| Shortest | Both frame-adjacent links can rotate fully (double-crank) |
| Adjacent to shortest | Shortest is a crank; other frame-adjacent link rocks (crank-rocker) |
| Opposite shortest | Both frame-adjacent links rock; shortest is rotating coupler (double-rocker) |

**Step 5 — Interpret the output.** A coupler curve records the locus of a selected point fixed on the coupler; it is not necessarily circular. Transmission angle measures the alignment of the coupler and output link. Near 90°, the geometry is generally favourable for transmitting a force directed along the coupler into output torque; near 0° or 180°, the moment arm tends toward zero. Actual force transmission depends on loading and other assumptions.

### Guided experiment M03-A001 (draft)

LO1–LO3. Use connected lengths 55, 25, 60, 40 mm. First fix link 1. Ask the learner to identify the shortest link and predict the inversion. Then ground link 2, link 3 and link 4 in sequence without altering the lengths. Record predicted and observed mechanism type. In strict-Grashof crank-rocker cases select the shortest frame-adjacent link as the driven input for a full-rotation demonstration. In double-rocker cases do not demand full rotation of a grounded rocker. Compare the classification with the observed range of each link. Explain why changing the frame changes the motion without changing the inequality. Final preset, valid cursor and exact observation criteria await the motion/GUI increment.

### Solve — M03-P001 (original worked example)

Given: cyclic lengths 55, 25, 60, 40 mm. Find whether the chain can close and the inversion when each link is fixed.

1. Closure: longest 60 mm, remaining sum 120 mm. Since 60 < 120, nondegenerate closure is possible.
2. Identify s=25 mm, l=60 mm, p=55 mm and q=40 mm. Then s+l=85 mm, p+q=95 mm. The strict Grashof condition is satisfied.
3. Ground link 1 (55 mm): adjacent to shortest, crank-rocker. Ground link 2 (25 mm): shortest, double-crank. Ground link 3 (60 mm): adjacent to shortest, crank-rocker. Ground link 4 (40 mm): opposite shortest, double-rocker.
4. In a crank-rocker, distinguish the crank from the rocker before selecting the driven link.

The numerical comparisons above follow directly by arithmetic; no independent production model or browser test has been run.

### Unseen practice — M03-P002 (draft)

Connected lengths are 40, 20, 60, 45 mm. Is the chain a strict Grashof chain? What happens if the 45 mm link is fixed? Reveal after an attempt: longest 60 < 105 mm, s+l=80 mm and p+q=85 mm. The chain is strict Grashof; 45 mm is opposite the 20 mm link, so it is a double-rocker inversion. Feedback distinguishes cyclic position from sorted length.

### Assessment and summary — initial scope

M03-A002 (LO2): distinguish an impossible chain (100,20,30,40 mm), a degenerate chain (90,20,30,40 mm), and an admissible change-point chain (50,20,40,30 mm). Ask for the closure and Grashof comparisons before revealing the category. M03-A003 (LO3) and M03-A004 (LO4) will use the final model states and independently reviewed assessment rules. An LO1 identification task, diagram assets, full hints, retry rules and summary remain pending.

## 4. Topic-specific GUI and interaction contract

Pending increment 2/3: precise parameter and preset schema, valid angles and branch selection, SVG geometry and coupler-point control, keyboard/text equivalent, playback events, angle/plot synchronization, comparison, invalid/recovery messages and evidence ownership. Follow master U1–U6. No unsupported control is to be presented as working.

## 5. Verification cases and source approval

Initial hand-calculated candidate fixtures (not executed tests):
| ID | Cyclic lengths (mm) | Expected classification |
|---|---|---|
| M03-V001 | 55,25,60,40 | Admissible strict Grashof; inversion results as P001 |
| M03-V002 | 100,20,30,40 | Infeasible: 100 > 90 |
| M03-V003 | 90,20,30,40 | Degenerate closure: 90 = 90 |
| M03-V004 | 50,20,40,30 | Admissible change-point: 70 = 70 |
| M03-V005 | 70,30,50,40 | Admissible non-Grashof: 100 > 90 |
| M03-V006 | 50,20,50,40; g=50,a=20,b=50,c=40; θ=0 | A=(20,0) mm, B=(50,±40) mm; included angle acos(0.8) ≈36.86989765° |

V006 follows from right-triangle geometry (30–40–50); both branches satisfy the stated lengths. Numerical tolerances, independent fixture generation, boundary and property tests, source approval and browser scenarios are pending. These examples are not a substitute for the master qualification gate.

## 6. Implementation and readiness

Proposed files only after approval: topic.ts, lesson.ts, model.ts, Lab.tsx, assets/ and tests/. No other normative topic specification is needed. M03 owns the four-bar position geometry; K01/K05 may consume its reviewed public model API, which is not yet defined.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | Increment 1 draft; remaining numerical contracts and review pending |
| Source/rights and faculty content review | BLOCKED | Source provenance recorded; rights and review pending |
| Scientific and content tests | BLOCKED | Not implemented/executed |
| Integrated browser/UX/accessibility | BLOCKED | No application |
| Performance/security/export | BLOCKED | Not tested |
| Candidate approval and release smoke | BLOCKED | Not deployed |

Next increment: complete the geometry, feasible-domain and numerical event specification; independently compute benchmark cases; then finish student activities and exact GUI contract within this same file.
