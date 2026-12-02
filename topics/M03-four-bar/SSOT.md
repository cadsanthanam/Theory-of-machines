# M03 — Four-bar chain and inversions

Revision: 0.2 | Status: draft (content increment 2) | Master: v0.2, approval pending | Reviewer: pending

This increment completes a proposed geometry contract and adds executed reference benchmarks; it is not a completed or approved topic specification. The master and template are the GitHub versions imported in December 2026. Subsequent increments extend this file in place. No code or release is authorized by this draft.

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

## 2. Scientific model — proposed complete geometry contract

### 2.1 Identity, scope and notation

Owner M03; modelId `M03-planar-four-bar-exact`, modelVersion `1.0.0-draft`, schemaVersion 1, conventionId `planar-ccw-x-right-y-up`. No upstream topic model dependency. "Exact" means ideal rigid planar position geometry, not infinite numerical precision, realistic contact, dynamic simulation or guaranteed physical manufacturability. Angles are in radians and lengths in metres internally, as required by S1. No force, speed, acceleration, compliance, collision, joint clearance or friction is calculated. Input angle is a prescribed geometric coordinate, not a prediction of time-dependent motion.

Connected links retain identities L1–L4 in the original cyclic order; joint J_i joins L_i to L_(i+1), with subscripts wrapping 4→1. Let f be the grounded link index, i the selected adjacent input link index, and e=+1 if i is the next link cyclically, otherwise e=−1. Define wrap(k)=1+((k−1) mod 4) with nonnegative remainder. Roles are ground L_f=g, input L_i=a, coupler L_wrap(f+2)=b, output L_wrap(f−e)=c. O is the common ground/input joint, D the common ground/output joint, A the input/coupler joint, B the output/coupler joint. O=(0,0), D=(g,0), +x from O toward D, +y upward. Changing input or ground redefines this drawing coordinate frame, not physical link lengths. Identity labels must follow the links. A role reversal is not a promise to preserve the previous physical pose.

```text
                A o-----------o B
                 /   coupler b \
          input a              output c
               /                 \
            O o===================o D
                   ground g
```

Diagram schematic only: actual joint positions come from the model; crossing, collinearity and coincidence are possible in ideal geometry.

### 2.2 Input schema and validation

All keys required, unknown keys rejected. Inputs are JSON-compatible; no numeric strings, NaN, infinities, array holes or implicit coercion. No solver settings editable by the learner. The draft model uses deliberately bounded discrete length and coupler-point settings to make equality and degeneracy classification exact on the supported lattice. These are proposed product bounds, not physical laws.

| Key | Unit / allowed values | Default and UI |
|---|---|---|
| lengthsSI | exactly four numbers, 0.010–0.300 m inclusive, integer mm grid | [0.055,0.025,0.060,0.040]; display mm, step 1 mm |
| groundIndex | integer 1–4 | 1; select |
| inputIndex | integer 1–4, cyclic neighbour of groundIndex only | 2; select |
| branch | integer +1 or −1 | +1; labelled Branch + / Branch − |
| couplerU | dimensionless, −1 to 2 inclusive, step 0.05 | 0.50 |
| couplerV | dimensionless, −1 to 1 inclusive, step 0.05 | 0.00 |
| cursor (not snapshot parameter) | θ in [0,2π], inclusive, finite; UI 0–360° | 60° initially; slider 1°, exact numeric entry 0.1°; event jumps use exact computed angles |

Slider and entry use the same parameter lattice. For lengths calculate integer k=round(1000 L); accept only if k is 10–300 and |1000 L−k|≤1e−9 mm. Canonicalize to k/1000 m before identity hashing (roundoff representation correction only). Coupler grid similarly accepts k=round(20 u) or round(20 v) if |20 value−k|≤1e−9 and bounds hold; canonical value k/20. Reject other inputs, do not silently round user-entered off-grid values. Cross-field checks apply after scalar validation. Invalid geometry is not a malformed input: lengths on the grid can still fail closure during solve.

Snapshot uses master S2 identity; solverConfig must equal `{"sampleStepRad": Math.PI/180}` (JSON numeric value, no executable expression). No cursor, playback rate, overlay or observation in run identity. Finer display grids are explicit sampling views of the same immutable run, with step recorded in export metadata.

### 2.3 Chain assembly, classification and mobility

Let integer lengths in mm sorted be s≤p≤q≤l; preserve cyclic order separately. Define closure margin C=s+p+q−l and Grashof margin G=p+q−s−l, in mm, exact integer arithmetic. Reject C<0 as infeasible; C=0 is collinear-only degeneracy, excluded from normal lab model and returned as infeasible with distinct diagnostic. Only C>0 receives an inversion classification. Do not report a Grashof inversion for an unassemblable chain.

| Condition | Chain / grounded classification |
|---|---|
| G>0 | strict Grashof: shortest unique; if grounded shortest, double-crank; if grounded adjacent to shortest, crank-rocker; if grounded opposite shortest, double-rocker with rotating coupler |
| G<0 | non-Grashof; all grounded inversions have rocking frame-adjacent links; a continuous full input rotation is not possible |
| G=0 | change-point family, including equal-length and parallelogram cases; do not assign ordinary strict-Grashof inversion label |

Tied longest is permitted under strict Grashof. Tied shortest cannot occur when G>0: if s=p, then G=q−l≤0. In nominal planar assembled configurations with independent constraints, mobility = 3(4−1)−2×4=1. This count does not resolve singular or coincident geometry. The inversion label describes the chain and ground; it does not determine that the selected input can rotate. In a crank-rocker, the other grounded link may deliberately be selected as input to investigate limited rocking.

### 2.4 Exact feasible angular domain

Let A=(a cosθ,a sinθ). Squared distance d²=|D−A|²=g²+a²−2ga cosθ=(g−a)²+4ga sin²(θ/2). The circles centred at A and D have radii b and c. Their intersection exists iff |b−c|≤d≤b+c. Denote lo=|b−c|, hi=b+c, min=|g−a|, max=g+a. The distance increases monotonically on [0,π] and decreases symmetrically on [π,2π]. The interval is therefore obtained analytically, not by angle scanning.

Use integer mm for comparisons and squared distances in the endpoint formula; all squared integer values fit exactly in binary64 over the approved bounds. For a reachable distance t define

```text
F(t) = 2 asin(sqrt((t²−min²)/(4 g a)))
```

where g,a,t,min are in the same units. Return exact 0 for t=min, exact π for t=max. Only evaluate F inside [min,max]. For an admissible chain:
- α=0 if lo≤min, otherwise F(lo).
- β=π if hi≥max, otherwise F(hi).
- Candidate set: [α,β] ∪ [2π−β,2π−α].
- Merge touching intervals at π. If α=0 and β=π the result is [0,2π]. If α=0 and β<π, retain [0,β] and [2π−β,2π] and mark seam adjacency. If α>0 and β=π retain [α,2π−α]. Otherwise retain both disjoint closed intervals.

Polygon closure C>0 guarantees a positive-width range for these positive lengths. A zero-width candidate or lo>max/hi<min after valid C>0 indicates internal numerical/invariant failure, not a fabricated pose. Geometric candidate intervals include singular endpoints; query validity below decides whether each endpoint has a unique position. In particular a coincident-centre hole is not a valid pose. For S2, also expose queryValidIntervals with endpoint inclusion flags: subtract the closed 1e−10 rad circular neighbourhood of every event from the candidate set, then add each unique tangent angle as an isolated included point (both seam coordinates if applicable). For the d≤1e−12 m numerical guard use the same analytic F distance rule to exclude the remaining regular angles meeting that threshold; if the threshold is below min no extra exclusion is needed. Represent each resulting interval with {startRad,endRad,startIncluded,endIncluded}; coincident events are never added. Query validity is checked by §2.6, not inferred from a sampled path. Events are represented by exact canonical computed angles, not detected by sampling.

Two independent flags per selected grounded input: fullAngularCoverage iff α=0 and β=π (candidate coverage including singular angles); uninterruptedRotation iff fullAngularCoverage and no events. Compute the same domain for the opposite adjacent input without changing the active run; expose its flags with its link identity. For change-point cases never present fullAngularCoverage as proof of uninterrupted rotation.

### 2.5 Position solution and assembly branch

Subtract the equations |B−A|²=b² and |B−D|²=c². Along the unit direction u=(D−A)/d, the projection of B−A is x=(b²−c²+d²)/(2d). Its perpendicular component has magnitude h=√(b²−x²). For numerical implementation use the equivalent factored expression

```text
h² = ((b+c−d)(b+c+d)(d−|b−c|)(d+|b−c|))/(4d²)
J(x,y)=(-y,x)
B=A+x u + branch h J(u)
```

This is derived by factoring 4b²d²−(b²−c²+d²)². Prefer stable d=hypot(g−a,2√(ga) sin(θ/2)) and dx=(g−a)+2a sin²(θ/2), dy=−a sinθ; evaluate with θ normalized from exact 2π to 0 for trigonometry, retaining the requested cursor in output. At θ=0 or π set A=(a,0) or (−a,0) exactly. For ordinary configurations branch + is B on the positive cross-product side of directed A→D, branch − the other side. These are geometric branch signs, not permanent open/crossed labels. The two solutions coincide at tangency; coincident centres with equal radii instead yield infinitely many solutions.

For d>0, φ=atan2(B_y−A_y,B_x−A_x) is coupler orientation; ψ=atan2(B_y,B_x−g) is output orientation; both relative to +x and CCW positive, wrap to [−π,π). No unwrapping across branch events or infeasible intervals. The selected point fixed to the coupler is P=A+couplerU(B−A)+couplerV J(B−A). u=0,v=0 selects A; u=1,v=0 selects B. Values outside the segment are ideal rigid extensions, not additional joints. The curve is the sequence of P positions over a specified branch and feasible angular segment, not an arbitrary ellipse.

Transmission angle at B is the included angle between A−B and D−B; compute with atan2(|cross(A−B,D−B)|, dot(A−B,D−B)), range [0,π]. Equivalently cosμ=(b²+c²−d²)/(2bc); use this for derivation and independent checks. Acute equivalent μa=min(μ,π−μ), separately labelled. At inner tangency μ=0; outer μ=π. Near 90° the moment arm of a force along the coupler is favourable, under that assumed force direction. An optional 40°–140° band for the included angle is a textbook design heuristic, not a safety certificate or proof of efficiency.

### 2.6 Events, validity and numerical resolution

All endpoint decisions use the analytic domain and integer lattice distance comparisons. For every t in {lo,hi} within [min,max], create event at F(t) and, if not 0 or π, at 2π−F(t); sort unique by angle. For lo=0 and min=0, the event is coincident-centres; otherwise lo gives inner-tangent. hi gives outer-tangent. Event 0 also applies at 2π. Event metadata: {thetaRad,kind}; kind is inner-tangent, outer-tangent or coincident. A tangent with all links aligned is also a change-point configuration; tangency at an ordinary rocker limit is an input-coordinate singularity, not necessarily a global mechanism singularity.

| Case | Run / query result and learner message |
|---|---|
| Wrong schema, range, grid, adjacent input or coordinate outside [0,2π] | invalid-input; "Check the highlighted input and its allowed range." |
| C<0 | infeasible run; "These four lengths cannot form a closed chain." |
| C=0 | infeasible run with degenerate-closure diagnostic; "The links can only lie on one straight line; normal motion is not defined." |
| Valid C>0 with one or more events | event-limited run, data includes all candidate intervals and event list, not just the first event |
| Valid C>0, no events | valid run |
| θ strictly outside candidate intervals | infeasible query; "The selected input angle is outside the mechanism’s reachable range." |
| Exact coincident event d=0,b=c | underdetermined query, no B/P/orientations/μ; "The two circle centres coincide. This input angle does not determine a unique mechanism position." |
| d=0,b≠c | infeasible query; "The circle centres coincide but their radii differ; the links cannot meet." |
| Exact inner/outer tangent, d>0 | event-limited query with finite unique position; set h=0 and x=b at outer or inner with b≥c, x=−b at inner with b<c; μ as above; "The links are aligned. This is a motion limit or change point; automatic playback stops here." |
| Non-event θ inside candidate interval but ≤1e−10 rad from an event (circular distance), or d≤1e−12 m | singular query, no fabricated unique pose; "Too close to a singular position for reliable numerical resolution. Inspect the exact event or move slightly away." |
| Ordinary interior | valid query with all finite position quantities |
| Invariant/residual violation or unexpected nonfinite result | nonconverged; "The geometry calculation failed its numerical check. Reset or choose another configuration." |

After coordinate validation, detect exact θ=0 or 2π with g=a and b≠c first; return M03_COINCIDENT_UNEQUAL (an infeasible query outside the candidate set). For all other angles reject outside-domain queries before proximity treatment; then check exact stored event identity. No epsilon widening of a physically unreachable angle. Event jumps set the exact stored event angle; a typed decimal near an event is not silently substituted. Near-event policy is a conservative numerical guard and not a physical angular exclusion. For a regular interior use factored h²; any negative factor or h² after analytic checks is a numerical failure, not a fabricated positive root. Exact tangencies use their separate formula. Clamp an independent cosine-law reference to [−1,1] only when excess is bounded by 64 Number.EPSILON; production atan2 needs no cosine clamp. No implicit branch crossing or arbitrary solution at coincidence.

Use master S2 Outcome. Valid/event-limited run contains roles, classification and domain, not an implied valid current pose; cursor is a separate query. Invalid/infeasible runs may expose labelled classification diagnostics only, never current geometry. Failure query may show requested cursor/diagnostic and fixed ground as context, not prior B as current. When near singularity, keep previous pose only as explicitly historical if desired under master U4.

### 2.7 Output and API contract

Proposed public model export `fourBarModel` implementing master `Model<FourBarParameters,FourBarRunData,FourBarQuery>` with kind swept. It validates raw input, solves canonical Snapshot, and queries exact cursor. Consumers K01/K05 import this public model and typed geometry through the owner API; no private duplication. This contract is draft until approved; no production TypeScript has been written.

| Output | Type/meaning | Units and default display |
|---|---|---|
| roles | one-based ground/input/coupler/output link IDs; g,a,b,c | SI m; mm integers |
| closureMarginSI, grashofMarginSI | signed exact lattice margins converted to m; Grashof margin suppressed as classification for invalid geometry | m; mm integer |
| classification | double-crank / crank-rocker / double-rocker / non-Grashof / change-point; infeasible/degenerate only as diagnostic classification | text |
| domain | alpha, beta, sorted candidate intervals, queryValidIntervals, sorted events, seam adjacency and both input coverage/uninterrupted flags with link IDs | rad; degrees 2 decimals |
| query.thetaRad, query.branch | requested cursor and branch | rad / integer; deg 1 decimal, exact event label |
| query.O,D,A,B,P | Cartesian pairs, A input joint, B output joint, P marked point | m; mm 2 decimals |
| query.phiRad, psiRad | principal coupler/output angles | rad; deg 2 decimals |
| query.muRad, acuteMuRad | included and acute-equivalent transmission angles | rad; deg 2 decimals |
| query.closureResidualM | max absolute of |OA|−a, |AB|−b, |DB|−c, |OD|−g | m; scientific notation, advanced |
| status, diagnostics | master Outcome and per-quantity validity; stable codes below | text |

Use master Numeric for scalar quantity validity in application selectors/export. Fixture JSON is a test-only flat representation and is not a runtime schema; adapt fields explicitly in production tests. Query uses the run parameters/roles and exact mathematical computation, no interpolation or render-owned equations. Valid tangent geometry and orientation can be inspected; singular derivatives remain out of scope. Diagnostic codes: M03_INPUT, M03_CLOSURE, M03_DEGENERATE, M03_ANGLE_UNREACHABLE, M03_COINCIDENT, M03_COINCIDENT_UNEQUAL, M03_INNER_TANGENT, M03_OUTER_TANGENT, M03_NEAR_EVENT, M03_NUMERICAL. For event-limited run diagnostics list the event types; for query show the applicable event. Fields identify the offending keys.

Numerical acceptance for ordinary and exact tangent positions: normalized closure residual ≤1e−9 of max(g,a,b,c); point comparison atol=1e−10 m plus rtol=1e−8 on each coordinate; angle comparison atol=1e−9 rad plus rtol=1e−8 using wrapped differences for φ/ψ, direct difference for μ/μa/domain endpoints; integer classification and status exact. For oracle comparisons near the declared guard, include targeted adversarial fixtures before approval; do not infer tested performance from interior samples. Undefined values use null/reason in export, not 0. Round only at display boundary.

### 2.8 Sampling, playback and recovery

For a plot or coupler trace build the union of the regular 1° grid over [0,2π], interval boundaries, event coordinates and one midpoint of each nonempty event-delimited segment. Sort and deduplicate exact identical values; regular-grid values within 1e−12 rad of an event are replaced by that exact event for sampling only (not manual query). Mark infeasible, underdetermined and singular samples with a gap; split paths at every event even when the event has a valid tangent point. The 0°/360° rows are both retained as labelled endpoints; connect through seam only if no event there and geometry is valid. Show the same branch throughout. No sampled value labelled as exact extreme; no interpolation for exact cursor. For refinement use 0.5° and 0.25° grids and compare common-query values; check that all events/segments remain represented. For curve rendering validate maximum midpoint-to-chord distance ≤0.5 CSS px at current view scale or subdivide recursively up to depth 8 and total 8192 vertices; if cap reached show sampling-resolution notice and do not claim exact smooth path. Export regular grid plus boundaries/events/midpoints, not view-dependent tessellation. This is a proposed test obligation; convergence and rendering have not yet been executed.

Default playback paused at 60°; display speed 30°/s, selectable 0.25×, 0.5×, 1×, 2×; these are visualization rates, no physical motor rpm. Direction + or −; move using elapsed monotonic display time, no per-frame fixed angle increment. Step 1° in selected direction, land at exact next event if crossed. Stop at first encountered event before applying remainder, or wrap through 0/360 seam only when seam regular. At tangent display unique event pose; at coincidence display diagnostic without a fabricated pose. Do not automatically bounce, cross singularity, swap branches or skip infeasible intervals. At a tangent user explicitly chooses Reverse into the previously valid segment, or selects another feasible angle/branch while paused. At an internal change point, crossing requires explicit re-selection of a regular angle on desired branch; no claim of physically resolved continuation. At a coincidence use regular angle selection; no automatic continuation. Moving away from an event in permitted direction may begin at exact event; if the next frame falls inside near-event guard, retain event and wait for a regular coordinate, never render a fictitious sample. Manual scrubbing/entry can inspect infeasible angles with diagnostics and pauses. No drag-only operation.

On valid parameter commit retain previous numeric cursor if its query is valid or unique tangent; otherwise choose a feasible replacement using the following deterministic policy: consider exact unique tangent endpoints and the nearest points of regular intervals trimmed 1e−6 rad from any singular endpoint (or segment midpoint if narrower), plus regular seam. Choose smallest circular angular distance from prior cursor, tie smaller canonical θ, preserve branch parameter. For a near-event failure apply this rule too. Announce if cursor was moved. A changed ground keeps link IDs; default input selection if old input is no longer adjacent: select shortest adjacent link when unique, else cyclic-next. For strict Grashof guided inversion preset always explicitly selects desired crank, even if previous input remains adjacent. Never silently change branch. Reset restores all default physical parameters and 60° paused.

Maximum normal solve work: two domains (active and opposite input), each at most two candidate intervals and four unique event angles, no nonlinear iteration. Exact query constant work. Normal sampling bounded by 361 regular angles plus at most 4 events and ≤8 segment midpoints/boundaries (cap 400); refinement at 0.25° cap 1500, separate display tessellation cap above. No worker needed initially; verify performance under master Q2 before release.

### 2.9 Draft presets for learning and verification

All indices one-based, branch +, u=0.5,v=0 unless stated. All presets pause. These inputs are reference-derived proposals; actual visual acceptance remains increment 3 and production tests.

| Preset ID | lengths mm | Ground / input | Cursor | Intended observation |
|---|---|---|---|---|
| M03-R01 | 55,25,60,40 | 1 / 2 | 60° | strict Grashof crank-rocker (default) |
| M03-R02 | same | 2 / 3 | 90° | double-crank |
| M03-R03 | same | 3 / 2 | 60° | crank-rocker, reversed cyclic order |
| M03-R04 | same | 4 / 1 | 90° | double-rocker |
| M03-R05 | 70,30,50,40 | 1 / 2 | 90° | non-Grashof, bounded arc through seam |
| M03-R06 | 50,20,40,30 | 1 / 2 | 90° | change-point at 180° |
| M03-R07 | 50,20,50,20 | 1 / 2 | 90° | parallelogram family, events 0°/180°; inspect both branches |
| M03-R08 | 60,60,40,40 | 1 / 2 | 45° | coincident-centre event at 0°; no unique pose there |
| M03-R09 | 50,20,50,40 | 1 / 2 | 0° | right-triangle verification; u=.5,v=.25 |

Source example of locomotive coupling is a special equal-length case; no promise of unrestricted movement through its collinear pose under this model's conservative event policy.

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

LO1–LO3. Use connected lengths 55, 25, 60, 40 mm. First fix link 1. Ask the learner to identify the shortest link and predict the inversion. Then ground link 2, link 3 and link 4 in sequence without altering the lengths. Record predicted and observed mechanism type. In strict-Grashof crank-rocker cases select the shortest frame-adjacent link as the driven input for a full-rotation demonstration. In double-rocker cases do not demand full rotation of a grounded rocker. Compare the classification with the observed range of each link. Explain why changing the frame changes the motion without changing the inequality. Presets R01–R04 in §2.9 set each role and a valid starting cursor; exact observation and grading criteria await increment 3.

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

Scientific controls, preset defaults, event messages, valid angles, branch selection, sampling, playback and recovery are specified in §2 and shall not be duplicated here. Increment 3 will complete SVG presentation, labelled geometry and plot/table layout, progressive disclosure, keyboard and nonvisual equivalents, exact comparison and assessment interactions, and evidence/export field selection. Follow master U1–U6 and E1–E2. No unsupported control is to be presented as working.

## 5. Verification cases and source approval

### 5.1 Executed independent reference evidence (increment 2)

Reference computation is test-only: [reference.mjs](tests/reference.mjs) uses the law of cosines for angular domain endpoints and bearing plus triangle angle for B, independently of the proposed perpendicular circle-intersection formulation. Transmission angle checked by dot/cross atan2 versus cosine law. It uses millimetres internally for the reference calculation and exports SI. [fixtures.json](tests/fixtures.json) contains all effective inputs, cursor, branch, classification, statuses, domain/events and available numeric geometry for 24 cases. Its test-only schema is version 1; it is not the runtime contract. Oracle and fixture blobs verified after commit: `61c9d10dda3393804530b7a9f576767099de7341` and `4e8c955a32593e8cfe8e8b6ebad8e81fd9cb1468`. Reference generation was executed in a JavaScript tool runtime on 2 December 2026; the standalone Node CLI wrapper was authored from the executed function but has not yet been run in a pinned project toolchain.

| Case IDs | Coverage |
|---|---|
| V001–V004 | crank-rocker, impossible polygon, degenerate polygon, change-point outer tangent |
| V005–V007 | non-Grashof, analytic 30–40–50 right triangle, reflected branch, off-axis coupler point |
| V008–V011 | double-crank, reverse cyclic input, double-rocker, deliberately unreachable rocker input |
| V012–V014 | coincident equal radii, coincident unequal radii, inaccessible outer distance |
| V015–V016 | equal-length parallelogram family, inner/outer exact tangencies |
| V017–V018 | out-of-range input, unreachable non-Grashof pose |
| V019–V020 | inner tangency on either side of A (b<c and b>c) |
| V021–V022 | independently calculated outer/inner event angles |
| V023–V024 | 0/360 seam periodicity, P=A identity |

All 24 fixture classifications/statuses matched their explicitly declared expected categories. Seven additional hand-value assertions check coordinates, angle, branch reflection, periodicity and P=A. Earlier attempted reference runs exposed two mistaken test expectations (unreachable inner-tangent case and strict-Grashof classification for equal longest lengths); corrected cases/expectations before committing; no failed draft evidence was promoted as passing.

| Executed reference check | Result |
|---|---:|
| Seeded length sets attempted | 300 |
| Admissible sets | 265 |
| Ground/input domain comparisons (all four ground choices, both adjacent inputs) | 2,120 |
| Interior pose comparisons (three regular interior angles per domain, both branches) | 12,720 |
| Maximum reference closure residual | 8.86402062860725e−16 m |
| Maximum candidate-vs-reference point difference (B Euclidean distance) | 1.5706862181847792e−15 m |
| Maximum transmission-angle difference | 7.704947790898586e−14 rad |

Thresholds exercised in this calculation: domain endpoints 1e−12 rad absolute; interior B Euclidean difference ≤1e−9 m; reference closure ≤1e−9 of longest length; included transmission angle ≤1e−8 rad. This is comparison of two formulations in a test-only runtime, not production solver validation. It does not exercise the proposed factorized near-boundary algorithm, runtime schemas, singular guard, rendering or exports. Fixture V006: g=50,a=20,b=50,c=40 mm, θ=0, A=(20,0), B=(50,40) mm on branch +; μ=acos(0.8)=36.86989765°. V007 B=(50,−40) mm. For V005, β≈123.204° (use fixture exact radians); feasible range crosses the periodic seam, not a full circle. Fixture values, not rounded prose, are authoritative for testing after review.

Regeneration/check command after Node is available: `node topics/M03-four-bar/tests/reference.mjs --check`. No installed dependencies needed. Without --check prints the JSON. Run in pinned CI later; use numerical comparison, not byte-for-byte floating output across runtimes. Independent faculty science review remains required.

### 5.2 Required additional production qualification (not executed)

Before topic approval/production qualification, independently verify near-boundary cases on both sides of each event, exact 0/π/2π, coincident limit, almost tangent factorized solver, rejected lattice/adjacency/branch inputs, malformed JSON, near-event guard and invalid versus singular status, all margins, both role domains, orientation signs and coupler point identities. Test every preset, exact event jump, cyclic relabelling, reversed input orientation, reflection, uniform scaling of lengths where both sets lie on grid, residuals for all links, candidate intervals and event list. Compare run identity for equivalent canonical inputs, distinct changed branch/settings and cursor independence. Execute grid refinement 1°/0.5°/0.25° as §2.8 and verify endpoint inclusion, no line through holes/events, bounded tessellation, no stale query. Oracle's small roundoff tolerance for reference tangencies is not production domain logic; test exact and near-event semantics directly against §2.6. Test deterministic seeded generation only if introduced in increment 3.

Browser, student, source rights, learning, accessibility and export gates remain blocked. Increment 3 will complete the objective→activity→assessment→fixture mapping, approved student-facing problem solutions and precise browser scenarios under master Q1. Source notes and prototype remain reference-only; no permission-restricted originals in Git.

## 6. Implementation and readiness

Existing test-only files: tests/reference.mjs and tests/fixtures.json. Proposed production files only after approval: topic.ts, lesson.ts, model.ts, Lab.tsx and cleared assets/. No other normative topic specification is needed. M03 owns the four-bar position geometry; K01/K05 may consume the proposed public model API in §2.7 after review and approval.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | Increment 2 geometry contract and executed reference comparisons; independent faculty review and adversarial tests pending |
| Source/rights and faculty content review | BLOCKED | Source provenance recorded; rights and review pending |
| Scientific and content tests | BLOCKED | Reference checks executed; production scientific/content tests not implemented/executed |
| Integrated browser/UX/accessibility | BLOCKED | No application |
| Performance/security/export | BLOCKED | Not tested |
| Candidate approval and release smoke | BLOCKED | Not deployed |

Next increment 3: finish student-facing learning content, original diagrams, guided and exploratory activities, worked and unseen problems, objective-aligned assessment, exact GUI and evidence contract within this same SSOT. Resolve remaining numerical edge checks and review gates before approving production implementation.
