# M03 — Four-bar chain and inversions

Revision: 0.7 | Status: draft (shared template refinement; scientific/content review pending) | Master: revision 0.11 (16 December 2026) | Reviewer: pending

This revision consolidates the scientific and teaching contract after a focused closure review and adds independent high-precision reference evidence. It remains a review candidate, not an approved topic specification. The master and template are the GitHub versions imported in December 2026. Subsequent increments extend this file in place. No code or release is authorized by this draft. Revision 0.7 (22 December 2026) records the preview-only written sections (section 2C) and the station to Experiment hand-over (section 2B), and brings the stale status lines of section 6 up to date; it changes no scientific contract and lifts no gate.

## 1. Learning scope and sources

Family: Mechanisms. Prerequisites: M01 (links and joints), M02 (mobility). Learners should be able to identify a pin joint and distinguish a fixed link from moving links; until M01/M02 are available, provide a concise refresher here. Proposed core topic, subject to official syllabus confirmation. Estimated learning effort: 48–54 minutes (planning estimate, including optional numerical content; core path may be shorter).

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
| S1: supplied teaching notes, tom notes mlm vs 10.10.docx; SHA-256 ad3fe97fd102166b67148be17352c7974a603cc629395a76dcc2dd4251a094f5 | Rendered pp. 3–4: mobility and four-bar definitions; pp. 4–5: beam engine, locomotive coupling, Watt indicator mechanism; p. 8: transmission angle and toggle concepts; pp. 8–9: conceptual questions (p. 9 extracted text inspected; page image unavailable) | Re-author explanations and diagrams. Verify terminology and examples; source answers are not automatically accepted. Original notes and images remain outside public Git. |
| S2: Four-bar chain and inversions · Theory of Machines Lab POC.html; SHA-256 2c10c10f1e8f8837380fc8327730e315dffbfb065bc947b39a5a77fd2807baa9 | Lines 39–69: learning sequence; 72–78: geometry/classification; 88–110: presets, controls and animation; 111–121: worked example, practice and assessment | Design reference only. Retain guided exploration and connected-order inversion examples; replace solver and state handling after review. Do not copy unqualified source code into production. |

Closure review rechecked the original notes (rendered pp. 3–5 and 8; p. 9 extracted text) and prototype's M03 learning sections, definitions and calculations. Both source SHA-256 hashes were recomputed from the original local files and matched the recorded values. The application examples above are factual source locators, not permission to reproduce figures. Rights for the supplied originals and final public licensing are pending. This increment contains newly authored explanations and simple mathematical examples; faculty approval of the content is pending.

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
| cursor (not snapshot parameter) | θ in [0,2π], inclusive, finite; UI 0–360° | 60° initially; slider 1°, numeric entry 0.1°; event jumps use exact computed angles |

Slider and entry use the same parameter lattice. For lengths calculate integer k=round(1000 L); accept only if k is 10–300 and |1000 L−k|≤1e−9 mm. Canonicalize to k/1000 m before identity hashing (roundoff representation correction only). Coupler grid similarly accepts k=round(20 u) or round(20 v) if |20 value−k|≤1e−9 and bounds hold; canonical value k/20. Reject other inputs, do not silently round user-entered off-grid values. Cross-field checks apply after scalar validation. Invalid geometry is not a malformed input: lengths on the grid can still fail closure during solve.

Snapshot uses master S2 identity; solverConfig must contain exactly one key, sampleStepRad, with binary64 numeric value `0.017453292519943295` (π/180); no executable expression or extra key. No cursor, playback rate, overlay or observation in run identity. Finer display grids are explicit sampling views of the same immutable run, with step recorded in export metadata.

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

Polygon closure C>0 guarantees a positive-width range for these positive lengths. A zero-width candidate or lo>max/hi<min after valid C>0 indicates internal numerical/invariant failure, not a fabricated pose. Geometric candidate intervals include singular endpoints; query validity below decides whether each endpoint has a unique position. In particular a coincident-centre hole is not a valid pose. For S2, also expose queryValidIntervals with endpoint inclusion flags: subtract the closed 1e−10 rad circular neighbourhood of every event from the candidate set, then add each unique tangent angle as an isolated included point (both seam coordinates if applicable). For the d≤1e−12 m numerical guard use the analytic F distance rule to exclude the remaining regular angles meeting that threshold if any; the guard is effectively redundant on the supported integer-mm lattice (g≠a or b≠c implies positive distance of at least 1 mm for candidate poses; when both pairs equal, the angular guard excludes almost all such tiny distances). Retain both checks and their exact endpoint semantics. Use canonical event angles and identical membership comparisons for interval and query validity; never reclassify an endpoint from rounded distance. Represent each resulting interval with {startRad,endRad,startIncluded,endIncluded}; coincident events are never added. Query validity is checked by §2.6, not inferred from a sampled path. Events are represented by exact canonical computed angles, not detected by sampling.

Two independent flags per selected grounded input: fullAngularCoverage iff α=0 and β=π (candidate coverage including singular angles); uninterruptedRotation iff fullAngularCoverage and no events. Compute the same domain for the opposite adjacent input without changing the active run; expose its flags with its link identity. For change-point cases never present fullAngularCoverage as proof of uninterrupted rotation.

### 2.5 Position solution and assembly branch

Subtract the equations |B−A|²=b² and |B−D|²=c². Along the unit direction u=(D−A)/d, the projection of B−A is x=(b²−c²+d²)/(2d). Its perpendicular component has magnitude h=√(b²−x²). For numerical implementation use the equivalent factored expression, evaluated using stable squared-distance factors below

```text
h² = ((b+c−d)(b+c+d)(d−|b−c|)(d+|b−c|))/(4d²)
J(x,y)=(-y,x)
B=A+x u + branch h J(u)
```

This is derived by factoring 4b²d²−(b²−c²+d²)². **Increment 3 numerical repair:** the ordinary product of rounded distance differences can collapse a distinct near-event branch to h=0. Let r=min(θ,2π−θ) after exact seam normalization, min=|g−a|, max=g+a, lo=|b−c|, hi=b+c. Evaluate L=d²−lo² as min²−lo²+4ga sin²(r/2) if lo≤min, otherwise 4ga sin((r+α)/2)sin((r−α)/2). Evaluate H=hi²−d² as hi²−max²+4ga sin²((π−r)/2) if hi≥max, otherwise 4ga sin((β+r)/2)sin((β−r)/2). Use h=√(L H)/(2d), x=((b−c)(b+c)+d²)/(2d), without subtracting nearly equal rounded squared distances. Integer lattice differences may be computed in mm² then converted to SI; all factors must use consistent units. Use Δα=θ−α and Δβ=β−θ for θ≤π; for θ>π use Δα=(2π−α)−θ and Δβ=θ−(2π−β). In the corresponding sine difference factors replace r−α by Δα and β−r by Δβ. Use r for half-angle distance and dx, with sign of sinθ determined by original θ; endpoints exact. Compute A=(g−dx,−dy) except at exact 0/π/2π; do not combine A from one angle evaluation with displacement from another. The identities follow sin²x−sin²y=sin(x+y)sin(x−y). Edge checks in §5.3 demonstrate why this repair is necessary. Prefer stable d=hypot(g−a,2√(ga) sin(θ/2)) and dx=(g−a)+2a sin²(θ/2), dy=−a sinθ; evaluate with θ normalized from exact 2π to 0 for trigonometry, retaining the requested cursor in output. At θ=0 or π set A=(a,0) or (−a,0) exactly. For ordinary configurations branch + is B on the positive cross-product side of directed A→D, branch − the other side. These are geometric branch signs, not permanent open/crossed labels. The two solutions coincide at tangency; coincident centres with equal radii instead yield infinitely many solutions.

For d>0, φ=atan2(B_y−A_y,B_x−A_x) is coupler orientation; ψ=atan2(B_y,B_x−g) is output orientation; both relative to +x and CCW positive, wrap to [−π,π). No unwrapping across branch events or infeasible intervals. The selected point fixed to the coupler is P=A+couplerU(B−A)+couplerV J(B−A). u=0,v=0 selects A; u=1,v=0 selects B. Values outside the segment are ideal rigid extensions, not additional joints. The curve is the sequence of P positions over a specified branch and feasible angular segment, not an arbitrary ellipse.

Transmission angle at B is the included angle between A−B and D−B; compute with atan2(|cross(A−B,D−B)|, dot(A−B,D−B)), range [0,π]. Equivalently cosμ=(b²+c²−d²)/(2bc); use this for derivation and independent checks. Acute equivalent μa=min(μ,π−μ), separately labelled. At inner tangency μ=0; outer μ=π. Near 90° the moment arm of a force along the coupler is favourable, under that assumed force direction. An optional 40°–140° band for the included angle is a textbook design heuristic, not a safety certificate or proof of efficiency.

### 2.6 Events, validity and numerical resolution

All endpoint decisions use the analytic domain and integer lattice distance comparisons. For every t in {lo,hi} within [min,max], create event at F(t) and, if not 0 or π, at 2π−F(t); sort unique by angle. For lo=0 and min=0, the event is coincident-centres; otherwise lo gives inner-tangent. hi gives outer-tangent. Event 0 also applies at 2π. Event metadata: {thetaRad,kind}; kind is inner-tangent, outer-tangent or coincident. A tangent with all links aligned is also a change-point configuration; tangency at an ordinary rocker limit is an input-coordinate singularity, not necessarily a global mechanism singularity. Distinguish a domain-boundary event with feasible motion on one side from an internal event with feasible motion on both sides; at seam event 0 evaluate sides modulo 2π. Derivatives are never supplied at any event.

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

After coordinate validation, detect exact θ=0 or 2π with g=a and b≠c first; return M03_COINCIDENT_UNEQUAL (an infeasible query outside the candidate set). For all other angles reject outside-domain queries before proximity treatment; then check exact stored event identity. No epsilon widening of a physically unreachable angle. Event jumps set the exact stored event angle; a typed decimal near an event is not silently substituted. Near-event policy is a conservative numerical guard and not a physical angular exclusion. For a regular interior use the stable L,H factors of §2.5; any nonpositive factor after analytic domain/guard checks is a numerical failure, not a fabricated positive root. Exact tangencies use their separate formula. Clamp an independent cosine-law reference to [−1,1] only when excess is bounded by 64 Number.EPSILON; production atan2 needs no cosine clamp. No implicit branch crossing or arbitrary solution at coincidence.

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
| query.closureResidualM | max absolute of length residuals OA−a, AB−b, DB−c, OD−g | m; scientific notation, advanced |
| status, diagnostics | master Outcome and per-quantity validity; stable codes below | text |

Fixed output shapes: roles={groundIndex,inputIndex,couplerIndex,outputIndex,gSI,aSI,bSI,cSI}; domain={alphaRad,betaRad,candidateIntervals,queryValidIntervals,events,seamAdjacent,fullAngularCoverage,uninterruptedRotation}; candidateIntervals are [startRad,endRad] pairs, queryValidIntervals use the inclusion flags in §2.4. Run also has oppositeInput={inputIndex,fullAngularCoverage,uninterruptedRotation}; classification, closureMarginSI and grashofMarginSI are run fields. Successful query has exactly thetaRad,branch,O,D,A,B,P,phiRad,psiRad,muRad,acuteMuRad,closureResidualM (points are two-number tuples). Failure uses diagnostics and may expose only explicitly valid partial context; invalid closure may return closureMarginSI and diagnostic category but not a Grashof inversion. Use master Numeric for scalar quantity validity in application selectors/export. Fixture JSON is a test-only flat representation and is not a runtime schema; adapt fields explicitly in production tests. Query uses the run parameters/roles and exact mathematical computation, no interpolation or render-owned equations. Valid tangent geometry and orientation can be inspected; singular derivatives remain out of scope. Diagnostic codes: M03_INPUT, M03_CLOSURE, M03_DEGENERATE, M03_ANGLE_UNREACHABLE, M03_COINCIDENT, M03_COINCIDENT_UNEQUAL, M03_INNER_TANGENT, M03_OUTER_TANGENT, M03_NEAR_EVENT, M03_NUMERICAL. For event-limited run diagnostics list the event types; for query show the applicable event. Fields identify the offending keys.

Numerical acceptance for ordinary and exact tangent positions: normalized closure residual ≤1e−9 of max(g,a,b,c); point comparison atol=1e−10 m plus rtol=1e−8 on each coordinate; angle comparison atol=1e−9 rad plus rtol=1e−8 using wrapped differences for φ/ψ, direct difference for μ/μa/domain endpoints; integer classification and status exact. For oracle comparisons near the declared guard, include targeted adversarial fixtures before approval; do not infer tested performance from interior samples. Undefined values use null/reason in export, not 0. Round only at display boundary.

### 2.8 Sampling, playback and recovery

For a plot or coupler trace build the union of the regular 1° grid over [0,2π], interval boundaries, event coordinates and one midpoint of each nonempty event-delimited segment. Sort and deduplicate exact identical values; regular-grid values within 1e−12 rad of an event are replaced by that exact event for sampling only (not manual query). Generate regular grid as integer index times degree step converted to radians, forcing first/last to 0 and 2π. A seam event at 0 is duplicated at 2π for rows; never replace final row by 0. Compute midpoints from candidate interval pieces split at events, excluding zero-width pieces. A render segment must contain only query-valid points and no event in its interior; tangent markers are separate even if an adjacent regular segment approaches them. Adaptive chord test uses exact midpoint query and distance to the finite chord; terminate on invalid query, splitting or omitting the invalid portion rather than drawing across it. Mark infeasible, underdetermined and singular samples with a gap; split paths at every event even when the event has a valid tangent point. The 0°/360° rows are both retained as labelled endpoints; connect through seam only if no event there and geometry is valid. Show the same branch throughout. No sampled value labelled as exact extreme; no interpolation for exact cursor. For refinement use 0.5° and 0.25° grids and compare common-query values; check that all events/segments remain represented. For curve rendering validate maximum midpoint-to-chord distance ≤0.5 CSS px at current view scale or subdivide recursively up to depth 8 and total 8192 vertices; if cap reached show sampling-resolution notice and do not claim exact smooth path. Export regular grid plus boundaries/events/midpoints, not view-dependent tessellation. This is a proposed test obligation; convergence and rendering have not yet been executed.

Default playback paused at 60°; display speed 30°/s, selectable 0.25×, 0.5×, 1×, 2×; these are visualization rates, no physical motor rpm. Direction + or −; move using elapsed monotonic display time, no per-frame fixed angle increment. Step forward/backward changes θ by +/−1° respectively (independent of playback direction) and pauses; land at exact next event if crossed. For arbitrary elapsed advance, compare signed periodic distance to first event before wrapping; never discard an event because a frame spans 360° or more. At a regular full-circle run use modulo reduction, preserving exact 360° on manual entry only. Stop at first encountered event before applying remainder, or wrap through 0/360 seam only when seam regular. At tangent display unique event pose; at coincidence display diagnostic without a fabricated pose. Do not automatically bounce, cross singularity, swap branches or skip infeasible intervals. At a domain-boundary tangent the only permitted departure direction is the side with regular poses; label Reverse into reachable range and set direction accordingly even after manual jump. At internal tangent events departure is not automatically inferred; use explicit regular angle/branch selection. At a domain-boundary tangent reached by Step the next step is permitted only into its regular side. At an internal change point, crossing requires explicit re-selection of a regular angle on desired branch; no claim of physically resolved continuation. At a coincidence use regular angle selection; no automatic continuation. Moving away from an event in permitted direction may begin at exact event; if the next frame falls inside near-event guard, retain event and wait for a regular coordinate, never render a fictitious sample. Manual scrubbing/entry can inspect infeasible angles with diagnostics and pauses. No drag-only operation.

On valid parameter commit retain previous numeric cursor if its query is valid or unique tangent; otherwise choose a feasible replacement using the following deterministic policy: consider exact unique tangent endpoints and the nearest points of regular intervals trimmed 1e−6 rad from any singular endpoint (or segment midpoint if narrower), plus regular seam. Choose smallest circular angular distance from prior cursor, tie smaller canonical θ, preserve branch parameter. For a near-event failure apply this rule too. For projection onto a regular segment, unwrap the prior angle by 0, +2π and −2π, clamp each to the trimmed segment, then choose by circular distance and smaller canonical θ; treat 2π as 0 only for tie-breaking (return 0 when seam equivalent). This search is finite. Preserve exact typed 360° when it is already a valid query. Announce if cursor was moved. A changed ground keeps link IDs; default input selection if old input is no longer adjacent: select shortest adjacent link when unique, else cyclic-next. For strict Grashof guided inversion preset always explicitly selects desired crank, even if previous input remains adjacent. Never silently change branch. Reset case restores the immutable entry baseline: selected named preset, guided step case, practice/assessment case or explicitly opened shared case, including its cursor. Ordinary Explore edits do not change that reset baseline. For guided A002 diagnostic cases reset returns R01, not an impossible pose. Default example explicitly exits task context (confirm unsaved work), restores R01 and 60° paused. Reset clears transient comparison and uncommitted inputs, not saved notebook evidence.

Maximum normal solve work: two domains (active and opposite input), each at most two candidate intervals and four unique event angles, no nonlinear iteration. Exact query constant work. Normal sampling bounded by 361 regular angles plus at most 4 events and ≤8 segment midpoints/boundaries (cap 400); refinement at 0.25° cap 1500, separate display tessellation cap above. No worker needed initially; verify performance under master Q2 before release.

### 2.9 Draft presets for learning and verification

All indices one-based, branch +, u=0.5,v=0 unless stated. All presets pause. These inputs are reference-derived proposals; actual visual acceptance remains a production test and faculty review.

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

## 3. Teaching content and experiment design

All text under the learner headings below is authored for direct use in the lesson, not for display as a specification or review report. Tables of task rules, fixture references and GUI behaviour are authoring contracts; expose only the corresponding student prompts and feedback. The six sections are independently navigable. English-first, no timed gate or prerequisite lock. Required refresher is embedded below; institutional approval of this substitution for M01/M02 is pending.

Runtime note (22 December 2026): sections 3.1 to 3.6 are the design source, not the text on screen. What the preview build shows is recorded in section 2C. The problems M03-P001 to M03-P006 and the tasks M03-A005 to M03-A008 below are not built, and none of their numbers is used at run time: M03-P001 is adapted from lecture-note lengths (chapter SSOT rights item OI-14), and plan item D.7 of `docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md` requires newly authored numbers. The built problems carry new identifiers, M03-P007 to M03-P022.

### 3.1 Introduction — from rotation to oscillation (4 minutes)

A motor in a windscreen-wiper system can turn continuously while the wiper arm moves back and forth. A four-bar linkage is one way to convert that rotation into oscillation. The same basic chain can also connect two rotating shafts, as in a coupling-rod arrangement. The lengths of its links and the link that is held fixed determine the motion.

**Think before you start:** If you keep all four link lengths unchanged but fix a different link, will the motion remain the same?

By the end of this lesson you will be able to identify the links and joints, decide whether a chain can close, predict its inversion, and interpret the motion and transmission angle using an interactive model.

**Before you begin.** A link is a body treated as rigid for the purpose of analysing motion. A pin (revolute) joint permits relative rotation between two links. An assemblage of connected links forms a chain; holding a link fixed creates a mechanism. For a typical planar four-bar with four pin joints, the mobility is 3(4−1)−2×4=1. The frame is included in the link count. One independent input determines the other positions once the assembly configuration is chosen, except at special singular positions. You do not need calculus for this lesson. You will use lengths, angles, simple arithmetic, Pythagoras and, in the advanced numerical section, the cosine rule.

Action: "Explore the concepts" opens Concepts. Optional "Try a mechanism" opens R01 paused. The first introductory graphic is the original anatomy drawing F01 below; do not auto-play animation.

### 3.2 Concepts — six short ideas (10 minutes)

#### 1. Identify the four links

![Four-bar linkage, labelled O, A, B and D, with the point P on the coupler.](assets/anatomy.svg)

O and D are the fixed pivots. OA is the input, AB the coupler, BD the output and DO the frame. A and B move; O and D do not. A crank can complete a revolution relative to the frame, while a rocker moves through a restricted range. The coupler connects the two moving pivots. A label such as Link 2 is a permanent identity; its role may change when we ground a different link.

**Check yourself:** Which link connects two moving pivots? AB, the coupler. Which two joints stay still? O and D. (Reveal only when requested.)

#### 2. Check that the chain can close

Imagine placing four rods end to end. The longest rod must be shorter than the sum of the other three to form a non-flat closed quadrilateral. If it is longer, their ends cannot meet. If it is exactly equal, they can only form a straight line.

Write the four lengths in increasing order: shortest s, longest l, and remaining p and q. First check C=s+p+q−l. A positive C allows a nondegenerate chain. For example, 20, 30, 40 and 100 mm cannot form a four-bar because 20+30+40=90 mm, less than 100 mm. Changing which link is fixed cannot solve this problem.

**Remember:** Check closure before trying to name an inversion.

#### 3. Apply the Grashof condition

For a chain that can close, compare s+l and p+q. If s+l<p+q, the chain is strict Grashof; it allows full relative rotation, depending on the choice of frame and input. If s+l>p+q, the chain is non-Grashof; the grounded input cannot turn continuously through a full revolution. Equality is a change-point case. At aligned positions the geometry may not tell us uniquely how motion should continue.

Try 30, 50, 70, 80 mm: 30+80=110 mm and 50+70=120 mm. It is strict Grashof. We have not yet said which link is fixed, so we cannot name the grounded inversion.

The Grashof margin G=p+q−s−l is a useful way to display the result: positive, zero or negative. Do not sort the actual link arrangement when you name an inversion: the order around the loop matters.

#### 4. Change the frame — inversion

For an ordinary strict-Grashof chain, the shortest link has a special role. Fix the shortest and both frame-adjacent links can turn fully; this is a double-crank (drag-link). Fix a link next to the shortest and the shortest becomes a crank; the other frame-adjacent link rocks. Fix the link opposite the shortest and both frame-adjacent links rock, while the shortest is the rotating coupler. This is a double-rocker.

| Frame relative to shortest | Name | Frame-adjacent motion | Example of use |
|---|---|---|---|
| Shortest | Double-crank | Both can turn fully | Rotary-motion transfer |
| Adjacent | Crank-rocker | Shortest can turn fully; other rocks | Wiper-type linkage |
| Opposite | Double-rocker | Both rock | Oscillating linkages |

A beam engine uses a rotating crank and an oscillating lever to drive a reciprocating piston through a connection beyond the four-bar itself. A locomotive coupling rod is often illustrated by a parallelogram of equal opposite lengths. It is a special equality case, not a strict-Grashof example with a unique shortest link. Our ideal position model stops at aligned events; it does not simulate the inertia or constraints that carry a real mechanism through such a configuration. In a Watt-type double-lever mechanism, a selected point on the coupler follows an approximately straight segment over a limited range, not an exact straight line over its entire path. The beam-engine, locomotive and Watt examples are applications, not additional simulated machine models in this topic.

**Predict:** If the crank-rocker output is chosen as the driven link, can it now turn continuously? No. Giving a link the role of input does not change its geometric motion limits. (Reveal after attempt.)

#### 5. One angle, two possible shapes

![Two valid branches of the same right-triangle four-bar.](assets/branches.svg)

At one input angle the point A is known. B must be at distance b from A and distance c from D. Imagine drawing two circles with those radii. Their intersections give the possible positions of B. There may be two points, one tangent point, no point, or, when both circles coincide, infinitely many points. We call the two ordinary solutions Branch + and Branch −. Both obey the same length constraints. Neither is intrinsically the correct one: the assembly must be specified. At a tangent the two points merge. Do not assume the mechanism can automatically pass through a change point.

![Reachable angular ranges of a non-Grashof four-bar.](assets/reachable-range.svg)

The input angle is measured counterclockwise from OD. With the non-Grashof example, some angles in the middle of the 0°–360° scale cannot be assembled. The two green parts join across 0°/360°; these are two displayed pieces of one periodic arc. A limitation of the chosen angle is not a change in the length of a link.

#### 6. Read the transmission angle and coupler path

The transmission angle μ is the included angle between BA and BD at B, from 0° to 180°. If a force acts along the coupler, a right angle gives the largest moment arm about D for that force; a nearly aligned configuration gives a small moment arm. This is a geometric observation, not a calculation of actual torque, efficiency or load capacity. Some preliminary design procedures use 40°–140° as a guideline, not a universal requirement.

Mark a point P on the coupler and move the mechanism. Its path is called a coupler curve. P may be a joint, a midpoint, or a point fixed to an extension of the coupler. Moving the marked point changes the curve without changing the mechanism's motion or transmission angle. This idea is useful when a machine must move a tool or tracing point along a particular path.

**Optional mathematics:** Draw triangle ADB. From the cosine rule, d²=g²+a²−2ga cosθ and cosμ=(b²+c²−d²)/(2bc). The triangle inequality |b−c|≤d≤b+c gives the reachable angle range. The exact model in §2 follows these same conditions for both assembly branches. The student is not required to derive the numerical solver.

**Figures:** F01 anatomy.svg (R01, V001); F02 branches.svg (R09 geometry, V006/V007, figure midpoint u=.5,v=0; OA overlaps OD at θ=0, as physically required); F03 reachable-range.svg (R05, V005/V018/V021). All three are original vector diagrams constructed from the reference geometry, not copied textbook images. Render each with its authored alt text, equal aspect ratio and a separate reflowable 16 CSS px HTML caption. F01 caption: Ground OD 55 mm; input OA 25 mm; coupler AB 60 mm; output DB 40 mm; θ=60°, Branch +, P midpoint. F02: O=(0,0), D=(50,0), A=(20,0), B=(50,±40) mm; OA overlaps OD; AB=50 mm, DB=40 mm in both. F03: reachable 0°–123.20° and 236.80°–360°; middle arc unreachable; boundaries are tangencies. Provide an accessible labelled enlarge-figure control with local scrolling/pan and close button, never page-wide overflow. Static SVG preview checked; full application reflow, zoom and screen-reader tests and rights review pending. No additional external imagery necessary.

### 3.3 Experiment — predict, observe, explain (12–15 minutes)

Guided activities are short and individually selectable; defaults always paused. Each loads the exact preset and task state (after asking before replacing an unsaved observation). A student records a prediction before revealing the expected result; the model can be explored without a forced prediction. Completion requires the prescribed observations (valid numeric evidence or explicitly designated diagnostic-only observations) and a submitted explanation choice, not merely playing an animation. An explanation is a selectable reason with optional private notes, not AI-graded prose. If using keyboard only, every action is possible via buttons, select inputs and typed values. A prediction may be incorrect without losing credit; feedback helps revise it.

| Activity / LO | Starting state and student prompt | Action and observed evidence | Completion rule / feedback and transfer |
|---|---|---|---|
| M03-A001 / LO1,2,3 | R01; "Can the same lengths make three different inversions? Predict the motion for each fixed link." | Identify O,D,A,B; load R01→R02→R03→R04 without changing lengths; record frame ID, type and active input uninterruptedRotation flag; R04 jump to its upper event and inspect. | Four observations matching exact preset identities and valid/event-limited geometry at their specified initial cursors, plus the exact R04 β event on [α,β]. Identify O,D as fixed, A,B as moving, AB as coupler and OA as input. Type sequence crank-rocker, double-crank, crank-rocker, double-rocker; selected inputs full/full/full/limited. Explanation: frame relative to shortest changes roles, not G. Hint: find Link 2 and its neighbours. Transfer: which grounded link would you select for rotary transfer? Link 2. |
| M03-A002 / LO2 | R01 paused at start; "Can these rods make a mechanism? Check closure before rotation." | For [100,20,30,40], [90,20,30,40], [50,20,40,30] predict and then apply exact length sets, ground 1/input 2, branch +, u=.5,v=0; last set cursor 90°. Record classification and C. | Respectively C=−10,0,+40 mm; infeasible, degenerate, change-point. Last G=0. Failed closures are explicit diagnostic observations, not graded successful scientific runs; the classification task grades the committed diagnostic category, not nonexistent numeric pose. Feedback: a flat chain is not normal motion. Transfer: increasing a long link can first change rotation class, then prevent assembly entirely. |
| M03-A003 / LO3 | R05 at 90°; "Will this input turn all the way? Predict what happens beyond the green arc." | Inspect θ=90° (valid), type 180° (unreachable), jump to exact upper event 123.20° (tangent); reverse into valid arc. Load R06 and inspect exact 180° change-point event; R08 at 0° optional enrichment. | Record R05 90° valid observation, 180° infeasible diagnostic, exact R05 upper event via event button, one regular pose after explicit reverse, and R06 180° event; explain that d exceeds b+c at 180° (100>90 mm), not that lengths changed. In R06 a unique aligned pose need not give unique continuation. Transfer: choose a different input or geometry rather than forcing impossible motion. |
| M03-A004 / LO4 | R01, angle 0°, u=.5,v=0; "At which of two positions is the moment arm of a force along the coupler larger?" | Record μ at 0° and 180° (26.3843° and 104.4775°). Compare acute equivalent (26.3843° versus 75.5225°). Set u=0,v=0 and see P coincide with A throughout; restore u=.5; compare curves at identical geometry/branch. | Correct choice 180° for larger geometric moment arm under same force and output length; correctly identify that P=A traces crank circle, whereas midpoint curve generally differs. Evidence from current model, not from pixel measurement. Feedback: changing P changes the path only; μ remains unchanged. Transfer: choose a tracing point for a tool path without confusing it with force analysis. |

A001 role identification uses four labelled fields (fixed pivots, moving pivots, coupler, input); A004 records angle comparison at exact 0° and 180°, then P=A and midpoint at a common 0° cursor with all other inputs unchanged. All captures require a committed state, never an incomplete edit. A guided prediction is stored per step before result reveal; incorrect prediction does not fail the activity. A002 may observe invalid run diagnostics; no invalid-run grading/export of fictitious computed values. A003 captures invalid query reason attached to the otherwise valid run. Store diagnostic observations as notes separate from valid numeric result records. No manual "mark complete" control that bypasses the checks.

**Explore:** Start R01 or select any of R01–R09. Adjust one link length at a time, frame, input, branch, or coupler point. Compare G and motion range. Use the plot to find a limiting angle, then inspect the mechanism. Suggested question: "What changes if you choose the rocker as input without changing any of the four lengths?" Compare R01 with V011 role choice; use a regular cursor after selecting Link 4. For a more direct test of G, change L3 from 60 to 70 to 75 mm while holding [55,25,_,40], frame 1, input 2; G=10,0,−5 mm respectively, closure remains positive. Label the corresponding strict, equality and non-Grashof states. Do not generalize that shortening any link always reduces output swing.

### 3.4 Solve — worked examples and independent practice (12–15 minutes)

All lengths in mm in the written examples. The lab performs SI calculations. Reveal "Next step" and "Show solution" only on explicit request; checking an incorrect answer initially returns targeted feedback, not the full answer. The advanced numerical cases are optional but present in Solve. No random generator initially: use this small fixed, independently derived bank to prevent infeasible or repetitive random questions. There is no graphical construction grading in M03; the diagram teaches the geometry and K01/K05 will own actual velocity/acceleration polygon construction. The following examples use no imported textbook figures.

#### M03-P001 — classify each inversion (worked; basic)

Adapted from S2 lines 111–115 and its connected lengths 55,25,60,40 mm; the strict/equality distinction and closure check are added here. Given L1=55, L2=25, L3=60, L4=40 mm in cyclic order. Find the classification when each link is fixed. Figure F01 (frame 1).

1. Closure: 60<55+25+40=120 mm. C=60 mm. The chain can close.
2. Sort only for the test: s=25,l=60,p=40,q=55. s+l=85, p+q=95 mm. G=10 mm, strict Grashof.
3. Link 2 is shortest. Ground 1 → crank-rocker; ground 2 → double-crank; ground 3 → crank-rocker; ground 4 → double-rocker.
4. In the crank-rocker cases, select Link 2 as the crank. For frame 4, the shortest is the coupler; neither adjacent grounded link can turn fully.

Answer: strict Grashof, with inversions listed above. Open in lab R01–R04 via separate labelled buttons; V001/V008/V009/V010. Hints: find longest and add remaining lengths; then find shortest in the original order.

#### M03-P002 — unseen classification (practice; basic)

Connected lengths 40,20,60,45 mm; Link 4 fixed. Find C, G and type. No figure needed beyond labelled cyclic lengths. Correct: C=45 mm, G=5 mm, double-rocker because Link 4 is opposite shortest Link 2. Hints: sort for arithmetic only; trace neighbours in the cyclic order. Tolerance: exact integer mm and category. Feedback on incorrect G: compare shortest plus longest with the other two. Feedback on wrong type after correct G: find the two neighbours of the shortest. Lab case after attempt: ground 4, input 1, branch +, u=.5,v=0, cursor 90° (ordinary pose; see §5.3). This is a new case, not a claim of source problem verification.

#### M03-P003 — determine both assemblies and transmission angle (worked; intermediate)

Given g=50,a=20,b=50,c=40 mm, θ=0°, O=(0,0), D=(50,0). Find B on both branches and μ. F02 is the exact geometry; use V006/V007 and R09 for lab verification.

1. The crank lies along +x, so A=(20,0). AD=30 mm.
2. B is 50 mm from A and 40 mm from D. Check 30²+40²=50². Triangle ADB is right-angled at D.
3. Thus B=(50,40) mm or (50,−40) mm. These are distinct assembly configurations with the same input.
4. μ is angle ABD, not the angle at A or D. cosμ=(50²+40²−30²)/(2×50×40)=0.8. μ=36.87° in both branches.
5. If P is the midpoint, P=(35,20) mm or (35,−20) mm. An offset point changes P but not μ. R09 uses u=.5,v=.25 for its offset demonstration, so set v=0 for this midpoint problem. With the original R09 offset, branch + P=(25,27.5) mm and branch − P=(45,−12.5) mm.

Answer: B as above; μ=36.87°. Open in lab with R09 modified to v=0 and each branch selected explicitly. Learner hint: check the 30–40–50 triangle first.

#### M03-P004 — unseen position calculation (practice; intermediate)

Given g=60,a=20,b=c=50 mm, θ=0°, Branch +. Find B, included μ, and midpoint P. Draw O and D on a horizontal line, and A 20 mm to the right of O.

Solution after attempt: d=40 mm. Equal circles place B above the midpoint of AD. Bx=40 mm; By=√(50²−20²)=√2100=45.82575695 mm. Thus B=(40,45.83) mm. μ=acos((2500+2500−1600)/5000)=acos(0.68)=47.16°. P=(30,22.91) mm. Independent bearing reference recorded in edge-results.json. Enter coordinates within ±0.1 mm and μ within ±0.2°; the tolerance is for student rounding, not the solver. Hint 1: equal radii imply B lies on the perpendicular bisector of AD. Hint 2: use Pythagoras and the cosine rule. Incorrect negative y: branch + is above A→D. Wrong μ: use the angle at B. Lab case ground 1,input 2, lengths [60,20,50,50], branch +, u=.5,v=0, cursor 0°.

#### M03-P005 — find the input motion limit (worked; advanced)

Given g=70,a=30,b=50,c=40 mm, ground 1,input 2. Can the input rotate fully? Find its limiting angle in 0°–180°. Figure F03.

1. The distance AD changes from |70−30|=40 to 70+30=100 mm as θ increases from 0° to 180°.
2. B can exist only if 10≤AD≤90 mm. The lower bound is never violated, but the upper bound is exceeded near 180°.
3. At the positive limit AD=b+c=90 mm. Set 90²=70²+30²−2×70×30 cosθ. Hence cosθ=−23/42 and θ=123.20382253°.
4. By symmetry the reachable ranges are [0°,123.2038°] and [236.7962°,360°]. At each limiting pose the circles touch and μ=180°. The input cannot pass through the central unavailable arc.

Answer: upper limit 123.20°; no continuous full revolution. Open R05; jump to the exact event, not the rounded input. V005/V018/V021.

#### M03-P006 — unseen motion-limit calculation (practice; advanced)

Given g=80,a=40,b=50,c=40 mm. Find whether all angles are reachable and the positive limiting angle. Given/assumed: ideal planar geometry, ground 1/input 2, branch +. The distance ranges from 40 to 120 mm; allowed distance 10 to 90 mm. Set cosθ=(80²+40²−90²)/(2×80×40)=−1/64. θ=90.89528299°; second bound 269.10471701°. No full input revolution. Accept ±0.2° for the angle and exact no/full choice. Hints: maximum AD; tangent means AD=b+c; solve the cosine rule. Feedback: do not substitute crank length for centre distance. Open in lab at 60° after attempt. Reference in edge-results.json.

### 3.5 Assessment — check understanding, not memorization (8 minutes)

Assessment tasks use distinct cases and no preselected answers; answers are not shown in the diagram or live labels before the learner responds. Each task has its own Check, Hint and Try again; showing a solution does not count as an independent success until a later unrevealed attempt with the alternate case. No secure exam claim. Keep attempt status (unanswered, attempted, correct, solution viewed), hints used and optional private notes locally. A learner may retry without penalty. Report objective coverage separately rather than one opaque percentage. Numerical entry rejects missing/nonfinite values. All components required by a task must be correct for objective completion. No success on stale runs. A005 uses discrete selections, A006 exact integer margins, A007/A008 use exact case identity and cursor (manual integer angle or exact event). For capture pairs compare all input fields except the single explicitly changed field; require distinct run IDs, same cursor, and both queries regular. Assess A007 unreachable-angle answer as a diagnostic reasoning task separately from numeric capture. Revealed answers cannot produce independent objective credit until a not-yet-revealed alternate is answered; once both variants have been revealed retain learning progress but label subsequent passes practice only.

| ID / objective | Learner question | Answer rule and feedback |
|---|---|---|
| M03-A005 / LO1 | On a labelled four-bar diagram, select fixed pivots, coupler and link that rotates about D; enter ordinary mobility. | O,D; AB; DB; 1. Use a new geometry [60,25,65,45] mm, frame 1/input 2, θ=60°, branch +, u=.5,v=0; render only neutral strokes and joint labels O,A,B,D, no role colours, role names, dimensions, legend or P label. Accessible select list identifies the same lettered endpoints without giving roles. Hint: identify two stationary points. Feedback: frame counts among four links and four pin joints. Alternate after reveal: [45,20,55,40] mm, frame 2/input 3, θ=90°, branch +, u=.5,v=0; same neutral diagram and role questions, ask for input OA instead of DB. |
| M03-A006 / LO2 | Connected 45,25,55,40 mm. Build a strict-Grashof double-crank by selecting the correct fixed link and either legal input; report C and G. | C=55 mm, G=5 mm, ground 2, input 1 or 3; require committed lengths exactly and active valid query, correct classification and both input uninterrupted flags. Start with these lengths, ground 1/input 2, θ=90°, branch +, u=.5,v=0; learner selects ground 2 and either adjacent input. Grade at any regular cursor, branch either, u=.5,v=0. Feedback distinguishes wrong ground from wrong G. Hint: the shortest must be the fixed link. Alternate [60,20,55,45] mm: C=60, G=20, ground 2, adjacent input. |
| M03-A007 / LO3 | New geometry [85,35,55,40], frame 1/input 2: predict whether 120° is reachable, then show both branches at 60°. Start at 60°, branch +, u=.5,v=0. | 120° infeasible; two distinct valid branch positions at 60°, same dimensions and angle, equal μ. Require diagnostic observation plus two explicit valid immutable run records (branch difference only). Hint: compare AD to b+c (95 mm here; 100 mm for alternate); two circle intersections. Feedback: selection of branch changes position, not lengths. Alternate [90,40,60,40], frame 1/input 2: test 150° infeasible; branches at 60° valid; same start and point settings. |
| M03-A008 / LO4 | [65,25,55,50], frame 1/input 2, branch +, θ=0°, start u=.5,v=0. Set P=A, then midpoint; predict whether μ changes. At fixed output length, compare μ=30° with μ=90° for an assumed equal force along coupler. | Correct run evidence P=A at u=0,v=0 and midpoint at u=.5,v=0 with unchanged μ; 90° has larger moment arm. Hint: P is a marked point, not a joint; compare sin μ. Feedback: this is a geometric comparison, not actual torque. Alternate [75,35,55,45], frame 1/input 2, branch + at 90°, start u=.5,v=0; compare 150° versus 90°. |

Fresh alternate cases are fixed and deterministic; after both revealed, subsequent practice is labelled practice with solution previously seen, never claimed independently unseen. "Check my understanding" displays LO1–LO4 individually. Correct conceptual diagnostic answers are assessed as reasoning about invalid states, not as valid-run numerical results. The model-based build and comparison tasks only accept current or explicitly captured valid immutable runs with exact expected input identity. If a required observation becomes stale following an edit, retain it as historical evidence with its ID; require a new capture for a changed task. A005 may be completed without running the experiment.

### 3.6 Summary — carry these ideas forward (2 minutes)

A four-bar linkage uses four links and four pin joints. For ordinary configurations it has one degree of freedom. A chain must be able to close before its rotational behaviour is classified. Grashof classification uses lengths, but the inversion depends on which link is fixed. The actual motion range also depends on which adjacent link is driven. Two different assemblies can exist at one angle. At aligned or coincident configurations the model may stop or report that the pose is not uniquely determined. A coupler curve describes a marked point; transmission angle describes the alignment of the coupler and output link.

| Remember | Expression or condition |
|---|---|
| Closure | longest < sum of other three |
| Strict Grashof | s+l<p+q |
| Change point | s+l=p+q, after closure |
| Non-Grashof | s+l>p+q, after closure |
| Nominal mobility | 3(4−1)−2×4=1 |
| Reachability | abs(b−c)≤d≤b+c |
| Transmission angle | cosμ=(b²+c²−d²)/(2bc) |

This model assumes ideal planar rigid links and pin joints. It does not compute forces, material deformation, collisions or actual motor speed. Next: relative velocity of a four-bar, K01. If not yet published, show "Velocity analysis is not yet available" as text, not a dead link. Offer a print-friendly summary and a printable experiment record; do not show model review language to the learner.

### 3.7 Objective coverage and content disposition

| Objective | Learning concepts | Guided activity | Independent assessment | Reference cases |
|---|---|---|---|---|
| LO1 | Intro, concept 1 | A001 role identification | A005 | V001, V008 |
| LO2 | Concepts 2–4; P001/P002 | A001/A002 | A006 | V001–V005,V008–V010,V017 |
| LO3 | Concepts 4–5; P005/P006 | A001/A003 | A007 | V004,V010–V016,V018–V023; edge results |
| LO4 | Concept 6; P003/P004 | A004 | A008 | V006/V007/V024; edge results |

S1 notes support the core terminology and classical mechanisms; S2 supports the six-section route and P001 original givens. The new derivations, teaching text, numeric practices, diagnostics and alternate cases are authored additions, not material asserted to occur in the teaching notes. P001 retains its source arithmetic and repairs the boundary treatment; P002–P006 are original worked/practice cases (P003/P005 based on independently checked fixtures). No source numerical problem outside the M03 scope has been silently converted to a fixture. Keep all permission-restricted original material outside public Git; final original-content license and faculty review pending.

## 4. Topic-specific GUI and interaction contract

Use master U1–U6, E1–E2. The following is the exact topic-specific arrangement; no separate GUI SSOT. Scientific controls and motion semantics are owned by §2, not this view. The diagram and controls implement that contract; static figures are original teaching illustrations only.

### 4.1 Six section layouts

| Route | Visible content in order | Primary action |
|---|---|---|
| intro | Title, application, F01, driving question, three-minute prerequisite refresher, four objectives, time | Explore concepts |
| concepts | Six numbered concept sections, diagrams F01–F03 beside text where width allows, prediction reveals, optional mathematics | Try in lab |
| experiment | Guided/Explore selector, selected activity and prediction, parameter/diagram workspace, metrics, plots, observations, details | Play or record observation, depending on activity |
| solve | Basic worked/practice pair P001–P002, intermediate P003–P004, advanced P005–P006; progress within a problem; lab case buttons | Next step / Check answer |
| assessment | Four independent cards A005–A008, objective status summary, context-specific build or observation panel linked to lab | Check / Try again |
| summary | Six takeaways, formula table, limits, next topic, print | Print summary |

Use the master U2 simulation-first workspace: key metrics above, flexible mechanism scene and synchronized primary transmission-angle plot adjacent at ≥1024 CSS px, essential parameter column on the right (270–320 px). Motion range, events and numerical details use the plot-side secondary slot; guided observations use the task slot. At narrow widths stack task, metrics, diagram, playback, parameters and plot/results. Playback follows the scene at every size. Use equal-aspect CSS-pixel mapping, stable full sampled motion-envelope fit, configurable display margin, Fit and Expand controls. Target scene height ≥245 CSS px on compact desktops and ≥240 CSS px on phones; test principal visualization, plot, key metrics, controls and playback against viewport at 1366×768 and 1920×1080. Labels shall not clip; rendered scene/plot engineering labels ≥12 CSS px, preferred 13–14. No nested full-screen canvas or mandatory page-level horizontal scroll. Undo and interactive role legend use master U4/U3 without changing evidence. The isolated preview's single prediction activity and concept-check objective summaries do not replace the complete §3 activities/assessment or production E1–E2.

### 4.2 Workspace controls and states

Default R01 paused, Guided A001 step 1. Guided activity step shows only task-critical controls: A001 frame/preset and input selection, A002 four lengths, A003 preset/cursor, A004 angle and point selection. Other effective inputs displayed in compact read-only case summary, with "Explore all parameters" opening Explore and preserving current case. Returning to a guided activity reloads its exact preset after confirmation if unsaved observations would be lost. Never hide the branch state. Explore controls: preset select (R01–R09), four paired length sliders/number fields, fixed link select, legal adjacent input select, branch +/− segmented buttons (also text-labelled), coupler u/v paired fields. Bounds/steps/default per §2.2; field labels "Link 1 length (mm)" etc., roles shown beside IDs. Frame selection commits one transaction including legal input replacement, never a transient invalid role. If changing lengths is physically infeasible, show diagnostic; do not silently revert.

Playback strip: Play/Pause, direction Reverse, Step backward and forward 1°, exact angle field and slider, rate select, event buttons for all candidate intervals (grouped by interval), Reset case. Play disabled while editing or invalid run/query, except exact tangent with allowed reverse direction chosen per §2.8. At event show reason and "Reverse into reachable range" when available; at internal change point use "Choose another angle"; coincidence uses "Choose a reachable angle". Scrub stops playback. Reset case restores its recorded baseline; separate "Default example" loads R01. Reset case uses the entry-baseline rule in §2.8, including practice, assessment and shared-case contexts. Direction/rate reset to CCW/1×. Every status uses explicit text, not color alone.

In Guided, "Record observation" captures requested task step only; show saved value and exact case summary. A002 invalid-run capture records diagnostic category, supplied lengths and the exact closure margin from the classification diagnostic only; A003 invalid-angle capture records run ID and requested angle/reason. Such observations are not scientific numeric exports. In Explore, "Save run" and export available only for valid or event-limited run with valid or unique tangent current query; disabled for active incomplete edit, invalid input, unreachable or underdetermined cursor. A full-run export can contain invalid rows from its defined sample domain once a valid current query is restored, with reason per E2.

### 4.3 Diagram and accessible interpretation

Use SVG equal-aspect mapping of mathematical SI x,y into screen x,−y. Compute scene extents from O,D and all valid sampled A,B,P positions for current run/branch, including optional curve point; pad physical bounds by 10% plus label margins (minimum 24 px). Preserve scale throughout playback and during cursor-only changes; recompute fit on run change, resize or explicit Fit. Zoom is display-only, never changes dimensions; Fit and Reset zoom available. If geometry invalid, show the diagnostic with no mechanism; fixed pivots may be shown only as labelled input context when validated roles/length are supplied by the model; no previous moving geometry as current. If query fails within valid run, show fixed ground and diagnostic, optionally input A as a labelled known position only if model supplies valid partial data. Do not draw an invented B.

Ground OD gray with fixed-pivot support hatching; input OA blue solid, coupler AB teal solid, output DB violet solid; joint circles, permanent Link IDs and role labels. Crossing in the drawing is not a joint unless the defined endpoint coincides. At coincident known joints use offset label callouts rather than displacing physical coordinates. P orange dot, dashed orange curve with gap/event segmentation as §2.8. Dimensions and input angle arc toggles (default on for lengths/θ; optional for others). Transmission angle arc centred at B between BA and BD, smaller included arc in [0,π]; label μ. If μ=0 or π use aligned annotation, not a misleading tiny arc. An optional "Show circles" overlay draws actual circles A radius b and D radius c for regular/tangent poses and known A at unreachable cursor; show both possible intersections as faint markers only when explicitly requested. Alternate branch markers must be computed via owner query and labelled "other branch", not treated as current evidence. Do not show marker at coincidence. Legend with role names, line styles and units; no color-only interpretation.

Nonvisual equivalent: live textual snapshot on demand, e.g. "Frame Link 1, input Link 2, coupler Link 3, output Link 4; angle 60 degrees, Branch plus; A and B coordinates ...; transmission angle ...; reachable range ...". A "Read current position" action updates this snapshot without speaking every frame. Tabular exact positions accessible below diagram. Keyboard navigation reaches every control, including event jumps and branch selection. Reduced-motion preference keeps paused and disables decorative transitions; learner can explicitly choose Play. No mandatory drag.

### 4.4 Results, plots and comparison

Three primary metrics: chain/inversion classification, selected input reachability ("Full revolution", "Full angular coverage with events", or "Limited arc"), included transmission angle μ (with units). Closure and G margins, role identities and both input flags are shown in "Why this result?" expandable explanation, using the exact arithmetic. Acute equivalent appears in details explicitly labelled. The angle-domain strip spans 0°–360° (green plus text/pattern for reachable, neutral hatched unreachable, marked tangency/coincidence events with accessible jump buttons). Candidate coverage differs from unique query validity; near-event guards described on event inspection, not exaggerated as a visible physical gap.

Two synchronized views: (1) plot μ (degrees) vs θ (degrees), axes fixed 0–180 and 0–360 respectively; optional acute equivalent dashed, optional 40–140 guideline only with "design guideline" label. (2) spatial coupler path in diagram (x,y mm, equal aspect), no second duplicate plot necessary. Exact cursor marker from owner query; if invalid, show vertical cursor and reason with no y-value. Hover is supplemental; keyboard range/angle field and table give identical query. Use §2.8 grid and split at events; never bridge infeasible or underdetermined portions. A tangent is a valid isolated point with distinct marker; do not join across event. Optional detailed table of sample angle, status, A/B/P coordinates, φ,ψ,μ,μa and residual; table pagination 50 rows, labelled local scroll, exact values in CSV. Orientation is principal wrapped angle, not an unwrapped revolution count. No output swing extrema or torque inferred from a coarse curve. If student needs a rocker range, display input domain from analytic result and other-input flags rather than approximate output extremes.

Compare: "Pin as A" saves immutable valid run plus cursor/coordinate convention. Change one parameter/branch or coupler point; "Compare with A" displays A and current B with explicit parameter difference, same units and θ-axis, no automatic rescaling mismatch. Scientific comparison requires same model/version/convention; for different frame/input roles show two independent diagrams with their own O/D origins and explicitly labelled "different reference frames", no overlaid spatial paths or point-coordinate subtraction. For same roles, same spatial scale and origin on both diagrams, union of extents. Curves keep gaps separately; cursor query applied to each run, invalid reason shown separately. A004/A008 compare u=0 vs u=.5; classification/μ equal but P curve differs. No pin of stale or failed run.

### 4.5 Evidence and export

Student observations keyed by activity/step, expected case, prediction, response, exact run ID (if any), cursor, diagnostic or valid outputs, own note, timestamp. A/B references immutable runs. Export under master E2: JSON full run, input, output roles, domain/events and validity, cursor, sampling step, convention/version and provenance; CSV sampled θ_rad, θ_deg, branch, status, reason, A_x_m,A_y_m,B_x_m,B_y_m,P_x_m,P_y_m,phi_rad,psi_rad,mu_rad,acuteMu_rad,closureResidual_m; valid/event-limited tangent rows finite, missing quantities empty with reason. Include exact event and 0/360 rows. Metadata companion records grid and model identity. Never export pixels, rounded display values or inferred speed. Invalid-run diagnostic-only task record remains an observation in notebook/print, not a successful run result. Export/print not graded. Printable lab record: objective, given dimensions/roles, prediction, diagram at selected valid query, comparison or observation table, explanation and model limitations. Accessible state announcements on capture, failed input and recovery; no excessive live-region updates.

### 4.6 Required browser acceptance scenarios (planned, not executed)

1. Direct intro route and all six navigation links, back/forward, reload, mobile drawer, prerequisite refresher and no draft routes public.
2. Guided A001: R01–R04 exact case switch, role labels, fixed frame, both input flags, event jump; record observed type and explanation, then assess alternate case.
3. Invalid geometry A002: C<0 then C=0 then valid equality; no fake pose, diagnostic-only observation; correct input restores one valid run, previous result not current.
4. R05: 90° valid→180° invalid→exact upper event→Reverse; step and play at both directions, seam wrap with no event, stop at first event even on long display frame.
5. R06/R07/R08: exact change point, both branches, coincident-centre diagnostic, no auto crossing; typed near event versus exact event jump, numerical guard and recovery. Test reset for every preset.
6. R09 both branches; point P at A, midpoint and offset; exact diagram/table/plot consistency against fixtures, labels when joints align and viewport resizes. Confirm traces do not bridge holes or events.
7. P001–P006 reveal order, numeric/unit tolerance, wrong-answer feedback, open exact lab case; alternate assessment cases A005–A008 and build-run identity; incomplete/invalid edits cannot pass.
8. Compare same frame u changes and different frames; check units, union fit, invalid query labels; save/reload/import re-solve/CSV reparse, event rows and no stale export; notebook quota and unavailable storage.
9. Keyboard-only run and task, visible focus, native labels, 200% zoom/320 px reflow, reduced motion, actual screenshots across master browser/viewports, screen reader and axe; physical-device and performance tests per master Q1/Q2.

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

Browser, student, source rights, learning, accessibility and export gates remain blocked. The proposed objective mapping, authored solutions and browser scenarios are in §3–4; approvals and execution remain pending. Source notes and prototype remain reference-only; no permission-restricted originals in Git.

### 5.3 Increment 3: executed edge and content reference checks

Files [tests/edge-reference.mjs](tests/edge-reference.mjs) and [tests/edge-results.json](tests/edge-results.json) contain the exact executed test-only function and numerical outputs. Verified Git blobs `8ed1496ff9ea4e46fe5e72e84a84eec6c9547819` and `3baad9f9eb7acaf3a9288f3333dc1df111855e7b`. Executed in a JavaScript tool runtime on 2 December 2026, not in pinned production CI. Both branches checked at regular near-event poses, exact inner/outer tangencies and reflected events, infeasible exterior, near-event guard, seam, coincident equal/unequal circles, parallelogram and change-point. The edge formulation uses stable L,H factors as in §2.5; it is a candidate algorithm check and residual test, not independent high-precision expected coordinates for every near-singular pose.

| Check | Measured result |
|---|---:|
| Explicit edge queries | 60/60 expected status and finite-pose closure checks passed |
| Maximum closure residual among these edge queries | 2.1316282072803006e−17 m |
| Geometries used for 1°/0.5°/0.25° common-grid checks | 5 |
| Common-coordinate exact query comparisons | 5,426; identical within same executed runtime |
| Cancellation counterexample | θ=π−1e−9 rad; g,a,b,c=50,20,50,20 mm; naive d rounds to 70 mm, stable h=1.4285715467719585e−11 m |

The common-grid check included exact events and regular angles, not the full production midpoint/tessellation/plot contract. It checks shared coordinate values, not global curve convergence; endpoint markers, invalid gaps, view-scale midpoint/chord error and rendering remain production tests. Test-only oracle uses small reference tolerance; runtime event identity and all schemas still require production tests. The reference-derived P004, P006, A004 angle comparisons and R04/R05 limits are in edge-results.json. Run `node topics/M03-four-bar/tests/edge-reference.mjs --check` after toolchain lock. The Node wrapper has not yet run in CI. Additional executed spot checks: [tests/content-case-checks.json](tests/content-case-checks.json), blob `cbfcb0a7cb457b9f4526933f8083a69c03afd552`. Twelve authored cases checked for declared closure/Grashof margins, reachable/unreachable poses, and unrestricted input motion where claimed, including both adjacent input choices for the primary and alternate double-crank build assessment. All checks passed. Three original SVGs were fetched and checked for topic references, title/description and duplicate attributes during increment 3; subsequent static visual review is recorded in §5.4. Full application accessibility review remains unexecuted. The supplemental spot-check record is retained as evidence; production content validation must test every authored answer and task, not merely these twelve cases. Independent reviewer must check boundary algorithm and source/rights before approval.

### 5.4 Closure review: independent high-precision evidence (executed)

[high_precision.py](tests/high_precision.py) and [high-precision-results.json](tests/high-precision-results.json) were executed locally on Python 3.13.5 with mpmath 1.3.0, 80 decimal digits, then committed; Git blobs respectively `8d68bb9480e513398c3b6c8cff1e8ad62da1eeef` and `6d1498931244486de47920255ea78b42e16ff03c` match the executed local files. Candidate double-precision geometry uses the explicit reflected-event deltas; independent oracle uses triangle bearing and cosine law at high precision. 114 geometry sets (nine deliberate cases and 105 admissible seeded random sets), both branches and reflected angles, including 1e−9, 1e−8 and 1e−6 rad inside the candidate bounds: 4,104 comparisons passed §2.7 componentwise coordinate/angle and closure criteria. Maximum coordinate error 3.94177467393486e−12 m; maximum included-angle error 4.888834365033435e−11 rad; maximum closure residual 3.979039320256561e−16 m. This test does not execute the final TypeScript model, exact event dispatch, runtime validation, UI or full curve convergence.

Additional closure-review case checks (direct cosine-law feasibility, executed in tool runtime; not production tests):

| Case | AD (mm) | Permissible distance interval (mm) | Expected regular pose |
|---|---:|---|---|
| A005 | 52.201532545 | 20–110 | Yes |
| A005-alt | 58.523499554 | 5–85 | Yes |
| A007-valid | 73.993242935 | 15–95 | Yes |
| A007-invalid | 106.887791632 | 15–95 | No |
| A007-alt-valid | 78.102496759 | 20–100 | Yes |
| A007-alt-invalid | 126.235426514 | 20–100 | No |
| A008 | 40.000000000 | 5–105 | Yes |
| A008-alt | 82.764726786 | 10–100 | Yes |
| R06 | 53.851648071 | 10–70 | Yes |
| R07 | 53.851648071 | 30–70 | Yes |
| R08 | 45.922011884 | 0–80 | Yes |

All 11 expectations matched. Source hashes checked locally; p. 9 image unavailable. Static figure visual review executed: reconstructed all three SVGs and verified exact Git blob hashes (c0d3c243bf32164f13712d47e2d2e70ed441ac2f, 4eb8d56cc366c6747a44b0dd53a90cc1c02cec94, 2ab4c2b4277bb249ba85b5fd0e34c0f9b6254ce0). Rendered all three as images in an isolated local Chromium 144.0.7559.96 page with 1280 and 320 CSS px viewports; all loaded, at widths 393 and 278 CSS px respectively. Screenshots visually inspected: no clipping, geometry and labels consistent; embedded text becomes small at mobile width, so separate reflowable captions and enlarge controls are required in §3.2. Initial file-URL navigation was blocked; in-memory static page rendered successfully. This is figure-only evidence, not application browser/accessibility qualification. Source rights and independent faculty approval not inferred.

Closure repairs in v0.4: explicit snapshot numeric value; reflected factor algorithm; event side and stepping rules; output shape; seam samples and render gaps; reset baseline; guided task observation and diagnostic distinctions; unseen assessments and answer masking; application examples; table escaping. Earlier evidence files are preserved as historical reference for their original cases; revised A007/A008 use the new checks above, not the old case evidence.

## 6. Implementation and readiness

Existing test-only files: tests/reference.mjs, tests/fixtures.json, tests/edge-reference.mjs, tests/edge-results.json, tests/content-case-checks.json, tests/high_precision.py and tests/high-precision-results.json. Original candidate figures: assets/anatomy.svg, assets/branches.svg and assets/reachable-range.svg. Proposed production files only after approval: topic.ts, lesson.ts, model.ts, Lab.tsx; reuse approved figures. Do not build draft topic into production registry. As of 22 December 2026 these files exist as preview-only drafts (sections 2A to 2C); the production registry still holds no eligible topic. No other normative topic specification is needed. M03 owns the four-bar position geometry; K01/K05 may consume the proposed public model API in §2.7 after review and approval.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT and independent science review | BLOCKED | Draft revision 0.7; initial, edge and high-precision reference checks executed; independent faculty review and production validation pending |
| Source/rights and faculty content review | BLOCKED | Source provenance and original figure candidates recorded; the written sections built on 22 December 2026 use newly authored numbers only (section 2C); rights/licensing (chapter OI-14) and faculty review of every sentence and number pending |
| Scientific and content tests | BLOCKED | Model tests (24 fixtures, seam, station) and, from 22 December 2026, the written-section content test against an independent reference pass in local runs; no qualification run under master Q3/Q4 and no independent review of the tests |
| Integrated browser/UX/accessibility | BLOCKED | Preview build shows the Experiment, the plant station and the five written sections; component tests pass; the browser checks added on 22 December 2026 have not been run (no browsers installed where they were written); no accessibility or usability review |
| Performance/security/export | BLOCKED | Not tested; the written sections save and export nothing |
| Candidate approval and release smoke | BLOCKED | No candidate; status draft; not in the production registry |

Next permissible action (22 December 2026; the earlier "next task" naming master v0.2 and a first lockfile is superseded by the repository as it stands): faculty review of the draft written sections (section 2C) and of the open chapter items they touch (OI-02, OI-06, OI-11, OI-14); a run of the browser checks where browsers are installed; then the items listed as not done in sections 2A to 2C. No approval, gate or eligibility is lifted by this revision. No additional normative document.


## 2A. Experiment and runtime model (development, preview only; owner allowed preview-only M02 to M06 builds on 16 December 2026, 10:04Z)
Status: draft; not faculty-approved; rights and source dispositions stay open. This section implements the chapter SSOT M03 Experiment ("Turn the crank", "Fix a different link", "Change a length") and the position model of section 2 only. The other five sections were placeholders until 22 December 2026 and are now recorded in section 2C. The earlier static demonstration stays reachable from the Experiment's More and from the draft pages (it is byte-pinned in `tests/scaffold/e2e/scaffold.spec.ts`).
- Model (`model.ts`): exact analytic domain (alpha, beta, intervals), events (inner-tangent, outer-tangent, coincident), classification by closure margin C and Grashof margin G on the integer-mm lattice, run and query statuses (valid, event-limited, infeasible, underdetermined, singular, invalid-input) and the stable L and H factors of section 2.5. Deviations from the section: the opposite adjacent input's flags are not exposed; "exact stored event" is matched within 8 ulp; sampling and export metadata are not implemented.
- Reference: all 24 fixtures of `tests/fixtures.json` (independent cosine-law and bearing reference) pass for classification, run status, roles, domain, events and, where present, query status, A, B, P and transmission angle (tolerance 1e-12 m, 1e-9 rad). A seeded property test checks that every valid pose keeps all four link lengths for 200 random chains, every ground and input choice and both branches.
- Lengths: the chapter SSOT gives 30, 60, 70 and 80 mm (Grashof) and 40, 50, 60 and 80 mm (not Grashof) from the notes; the cyclic order of the four links is not fixed by the notes. The Experiment uses the listed order as L1 to L4 (a proposal, chapter SSOT OI-02): fixed link 30 mm gives a double-crank, 60 mm and 80 mm crank-rockers, 70 mm a double-rocker. Change-point lengths (40, 60, 60, 80) are not offered yet.
- Screen (`TryFourBar.tsx`): one instruction, the stage (link lengths beside each bar, reachable arc of the input in green), one handle (input angle, 0 to 360), one observation sentence per classification after the first action, then five controls: fixed link, Play or Pause, Reset, More, Next. The input is the shortest link when it touches the fixed link, otherwise the next link round. An unreachable handle value is refused and named; Play stops at a motion limit and the next Play runs the other way. More holds "Change the lengths", the shortest-plus-longest rule with the numbers, the chain classification and the transmission angle.
- Update (22 December 2026, audit A-19): the case the Experiment opens on is named by the address, not held in memory (`experimentCase.ts`, `openingFor`). An address whose `case` value fails any check opens the plain case and shows one sentence saying so. The plain Experiment address opens on the 60 mm link, as before; the station hand-over is in section 2B. The learner's own length set and fixed link are the Experiment's own state and start again each time it is opened, as before this change.
- Not done: branch choice (one assembly only, `branch` 1; chapter plan item P2-6 is open), coupler point and path, the change-point and parallelogram cases, the 4-activity guided flow of section 3.3, saved observations. Figures, solved problems, assessment and recap: see section 2C.

## 2B. Plant station, Beam engine house (17 December 2026, development, preview only, DRAFT; owner "go", station 3 is row E of the grand plan)
Status: draft; not faculty-approved; source and rights dispositions stay open. Chapter SSOT M03 "Pilot Plant station decisions" and PV15 are the rules; this section records what is built.
- Learning goal (draft wording): find out whether a crank on a four-bar turns all the way round, and see why. Take-away `[New]`: link lengths decide which links can turn fully.
- Mapping (`station.ts`, proposal, OI-02): lengths [crank, rod 60, beam 70, frame 80] mm, `groundIndex` 4, `inputIndex` 1, branch -1 (the rod pin is below the frame line, so the engine stands with the crank shaft below and to the right of the beam pivot). Roles in the model: g 80, a crank, b 60, c 70.
- Cranks: 30 mm (start, `[Source]` lengths, 30 + 80 < 60 + 70 `[Checked]`, crank-rocker), 40 mm (proposal, crank-rocker), 60 mm (proposal, non-Grashof: no link turns fully). The model gives the classifications; the beam swing of a turning crank is sampled from `queryAt` (30 mm: 52 degrees, 40 mm: 70 degrees) and a unit test checks it against the law-of-cosines closed form. The 60 mm crank can reach a single arc of 272 degrees; its limits come from `domainOf`, kept 0.01 degrees inside the exact tangent angle where the model has no pose. The 50 mm borderline is not offered.
- Test rule: a turning crank is tested when it has stood in every 30 degree position of the circle (a turn of up to 90 degrees counts every position on the way, a bigger jump only where it lands); a crank that cannot turn fully is tested when it has stood in every position it can reach and run up against both limits. The progress line shows only the positions seen and the stops reached, so it does not say which kind the crank is before the test.
- Motion: `turnTo` moves the crank the short way and, for a crank that cannot turn fully, never across the gap: a request beyond a limit stops at the limit and records it. Play stops at a limit and the next Play goes the other way, as in the 2D Experiment.
- Scene: a Blender-rendered engine house (same building, windows and sun as the other stations, its own camera), a baked static engine (bedplate, samson post with the pivot housing, round crank housing plate with a bolted rim and the shaft bearing), and live code-built crank arm with hand knob, connecting rod, and beam with a counterweight on its short arm. Teaching model, 10 times life size. Scripts in `assets/src/`, hashes in `assets/PROVENANCE.md`.
- The station keeps its own session (`plantStore.ts`). Until 22 December 2026 the 2D Experiment was not wired to it.
- Update (22 December 2026, audit A-19, chapter SSOT N6): the station's "Open the 2D experiment" link opens the Experiment on the station's own linkage, the 30, 60, 70, 80 mm set with the 80 mm frame fixed and the 30 mm crank as input, instead of the Experiment's opening case (60 mm link fixed). The link goes to the Experiment route with the case in master U1's share-case envelope: `/#/lab/M03/experiment?case=<base64url of UTF-8 JSON>`. Owner decision of 22 December 2026, replacing the decision of the same day to use the plain id `?case=beam-engine` (which itself replaced the draft `?sub=beam-engine`): U1 gives cases the `case` parameter on the Experiment route and defines its value as a base64url UTF-8 versioned JSON parameter envelope, validated and size-capped under E1. This adds no route. `sub` is not read by the Experiment: `sub=plant` is still the Plant visit, and `sub=beam-engine` changes nothing. Because the case is in the address, a reload, a bookmark and a new tab opened from the link show the same case, nothing runs in the old tab, and every other way into the Experiment (section bar, links from the written sections, the plain address) opens the plain case.
  - Envelope as implemented (`experimentCase.ts`: `encodeCase`, `decodeCase`, `stationExperimentPath`; no shared codec for case links exists in `src/shared`, and the only shared piece used is master S2's `canonicalJson`). The JSON is the master S2 snapshot with this topic's input schema from sections 2.1 and 2.2: `topicId` `M03`, `modelId`, `modelVersion`, `schemaVersion` 1, `conventionId`, `parametersSI` (`lengthsSI` in metres on the whole-millimetre grid, `groundIndex`, `inputIndex`, `branch`, `couplerU`, `couplerV`) and `solverConfig` with the one key `sampleStepRad`. Parameters are SI values, not ids. It carries no cursor, notes, scores or personal data. The station's envelope is 424 characters.
  - Validation, every check required, in this order: at most 2048 characters (E1); unpadded base64url in its one spelling; UTF-8; JSON; canonical JSON (sorted keys, no spaces, no repeated key, no byte-order mark); exactly the snapshot's keys at each level with the right kind of value; this topic, model and convention; this schema and model version (no migration); lengths on the grid and every value in the model's range (section 2.2, `validateInput`); the exact solver step; and finally the input must be a case this Experiment can show.
  - Scope (deliberate choice): the envelope is a real share link for any case of the Experiment, not only the station's. The Experiment has eight cases (two length sets, four fixed links), each with the input link, branch +1 and coupler point the Experiment itself uses. A valid model input that is not one of the eight (other lengths, the other branch, the other input link, another coupler point) is refused, because the Experiment could show only part of it. The Experiment has no control that writes a share link; only the station's link produces one.
  - Refusal (master U1, "Invalid payload offers the default valid case with explicit diagnostic; do not silently apply partial inputs"): no `case` opens the plain case with no message. Any payload that fails a check, the earlier plain id `beam-engine` and an empty value included, opens the plain case with the 60 mm link fixed and shows one sentence that the link asked for a case the Experiment does not have. Nothing from a refused payload is applied.
  - Other use of the same parameter: the shared problem board (`src/shared/learning/Board.tsx`) puts a plain problem id in `case` on a topic's Experiment route and looks it up among that topic's problems. M03 does not use that board. A problem id is refused here as an invalid payload, and an envelope always begins `eyJ` and is hundreds of characters long, so the board's exact match can never take it for a problem id (tested).
  - Questions for the master owner (each is a detail master leaves open; the narrowest reading was taken): (a) master names no schema for the envelope; the S2 snapshot was used because it is the only versioned parameter record master defines. Should the envelope be the snapshot, and should it include `solverConfig`? (b) Is the version field the snapshot's `schemaVersion` and `modelVersion`, or should the envelope have a version of its own? (c) Is the 2048-character cap counted on the `case` value alone (as here) or on the whole query? (d) Padding and spelling: only unpadded base64url and only canonical JSON are accepted here; should padded or differently ordered payloads be accepted? (e) "Oversized cases use JSON" (E1) is not implemented; no M03 case comes near the cap. (f) U1 asks for an "explicit diagnostic"; one plain sentence is shown, without the reason. Is that enough? (g) The shared problem board passes plain problem ids in `?case=`, which U1's wording does not cover.
  - The case is found from the station's constants (`stationCase`), not typed twice. The Experiment has no 40 mm or 60 mm crank, and it draws the other assembly (`branch` 1, a mirror image of the engine, which uses `branch` -1); the station says both in its status list rather than substituting geometry silently. The crank angle is not handed over, and the two views share no state. Tested in `tests/case-envelope.test.ts` (round trip of all eight cases against a hand-written snapshot, and every class of invalid payload with the check that refuses it) and in `tests/handover.test.tsx` by rendering the real station page and following its link in a route harness (the application-shell test lives outside the topic, in `tests/scaffold`); the browser checks in `tests/e2e/plant.spec.ts` have not been run. The sentence in the chapter SSOT that the station "is not shared with the 2D Experiment" predates this and is for the chapter owner to update.
- Update (18 December 2026, owner: "proceed with identified enhancements"; `docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md` plan item P2-2): the learner can take hold of the crank pin on the engine (the yellow knob under the pin letter A) and turn the crank by hand, with the shared drag of station 4 (`src/shared/plant/drag.ts`, `TurnGrab.tsx`). The pointer's angle about the crank shaft is turned back by `BEAM.rho` and passed to the same `turnTo` as the slider and Play, so the 60 mm crank stops at its limit under the hand and the stop is recorded, and the scene still solves nothing (X3). Target at least 44 px; a grab pauses Play; while Look around is on the drag moves the camera. The slider and the keys remain the equal route (X9). One hint, "Drag pin A to turn the crank", shows until the first drag.
- Update (18 December 2026, plan item P2-3, ghosts on request): with "Show the rule" on, a faint crank arm, rod and beam stand at two end poses, and an amber arc at the beam's end shows the path of the rod pin B over the beam's whole swing (`beamView.ts` `ghostPoses`, `swingArc`; `station.ts` `endPoses`, `endsLine`). For a crank that turns fully (30 and 40 mm) the two poses are the ends of the beam's swing, where crank and rod are in one line (stretched out, and folded over each other): the crank angles are closed-form from the triangle O, B, D and the model's own branch picks the side; a unit test checks that the model's pose there is in line and that the beam stands at the ends of its sampled range. For the 60 mm crank the two poses are the model's exact limits (its domain events), where rod and beam are in one line. There the beam's swing does not end at both stops: one end of the arc is a stop, the other is the pose with crank and rod in line, so the sentence for this crank names the stops and the arc separately. The ghost is unlit, see-through and takes no pointer; where a live part stands in the same place the live part is what shows. Nothing is added to the stage on entry (X1), the scene solves nothing (X3: every ghost pose is the model's pose at that angle, through the same view function as the live parts), and the wording is about positions only (PV14). Draft `[New]` wording, not faculty-reviewed.
- Update (18 December 2026, plan item P2-4, tap a part to name it, chapter SSOT PV6): a tap on a part of the 3D machine names it in one line under the stage; a tap on nothing lets go. The tap is matched against each part's reach on the stage for the pose and camera on show, a target at least 44 px across (`src/shared/plant/picking.ts` `pickPart`; the reach is in `beamView.ts`), so a thin link can be tapped along its whole length. A drag (of a part, of the camera, of the page) is never a tap. A press on a label chip does the same. The keyboard and screen reader route is the "Name a part" list inside More (X9), so the controls on screen stay as few as before (X1). The line is display only: naming a part changes no model value, record or outcome. The sentences are draft `[New]` wording (this topic's Concepts section was not written then, and its 22 December 2026 draft does not define the engine parts, so PV6's "Concepts wording" has no approved text to quote); they are listed here for faculty review: **Crank OA.** The crank turns about the crank shaft O. It is the link you turn. **Rod AB.** The rod joins the crank pin A to the beam pin B. It carries the crank’s motion to the beam. **Beam DB.** The beam rocks about its fixed pivot D. It is the link that is driven. **Frame (fixed).** The frame does not move. It carries the crank shaft O and the beam pivot D.
- Not claimed: faculty review, the link mapping and the 40 and 60 mm cranks (OI-02, OI-06), a reference engine (OI-11), real-device frame rate (OI-12), screen-reader and Firefox or WebKit checks, rendered-output rights beyond the repository's own statement, "Fix a different link", the locomotive coupling rod and Watt's indicator, the change-point pause, force, steam or speed (PV14).

## 2C. Written sections: Overview, Concepts, Solved problems, Assessment, Recap (22 December 2026, development, preview only, DRAFT; plan item D.7)
Status: draft; not faculty-approved; no sentence or number here has been reviewed by a teacher; rights and source dispositions stay open. Sections 3.1 to 3.6 were the design source; the 4 December manuscript on the review branch was read for structure only and no problem of it is used. This section records what is built.
- Files: words in `lesson.ts`, numbers in `content.ts`, pages in `Written.tsx`, drawings in `Figure.tsx`, styles in `lesson.css`. The JavaScript of the written pages (`Written.tsx`, `content.ts`, `lesson.ts`, `Figure.tsx`) loads on demand from `Lab.tsx`; in the preview build of commit `b0ec474` it was one chunk of 47.96 kB (14.70 kB gzip). The stylesheet `lesson.css`, which now also holds the written pages' styles, still loads with the Experiment, and the Experiment now also imports `experimentCase.ts` and, through it, `station.ts`. The Experiment route's download was not measured before and after, so no claim is made that it is unchanged. The pages are topic-local: the shared Chapter 2 reading and problem pages assume a strobe bench and a drawing board and were not changed. Marking uses the shared `src/shared/learning/grade.ts` unchanged.
- Outcomes (four, each mapped to a manifest objective; the manifest `topic.ts` is unchanged): 1 name the four links and find where they stand at one input angle (LO1); 2 test four lengths for closing and for a link that turns fully (LO2); 3 say what the linkage becomes when a different link is fixed (LO2); 4 find how far a rocking output swings and where it stops (LO1). Each outcome has one Experiment activity, one worked example, one practice problem and two assessment questions; a unit test checks this map.
- Overview: the idea, one question to carry ("Keep the same four bars, but hold a different one still. Will the same bars still turn all the way round?"), the outcomes, the time and what to know first, with links to M01 and M02. The embedded refresher of section 3 is not built. The Overview names the beam engine of the plant visit once, as the exhibit the learner can open; it gives no table of inversions and machines (chapter OI-02 stays open).
- Concepts: six ideas, each with a one-line gist, a full explanation on request and one self-check: four links and four pins; one input sets every position (two assemblies shown, one used); can the four links close; can a link turn all the way round; fix a different link; where the motion stops. The borderline case (shortest + longest equal to the other two) is named and stated as not covered. The names double-crank, crank-rocker and double-rocker are used only for loops in which a link can turn fully; for a loop in which none can, the lesson says what the links do (both links on the fixed link only rock, whichever link is fixed) and gives the case no name.
- Solved problems: four worked examples (M03-P007 to M03-P010), steps shown one at a time, each beside a practice problem on the same outcome (M03-P011 to M03-P014) with a hint, marking with a reason, and the full solution after an attempt.
- Assessment: eight questions (M03-P015 to M03-P022), two per outcome, any order, unlimited tries, a count of questions right in this visit per outcome. The question on show is kept with the drafts while the page is open, so a visit to the Experiment returns to the same question (master U8). No steps or answers are shown before a check; no hint or wrong-answer feedback states a keyed choice of any of the eight; a figure never colours the links by role or draws fixed-pivot supports where the role or the fixed link is the question. Question 6 (a loop in which no link can turn fully) asks for the two sums, what the two links on the fixed link do, and whether fixing another link would help; it asks for no name. Nothing is saved, scored or exported; no notebook evidence. Answers typed in Solved problems and Assessment are kept while the page is open (master U8: "preserve answers within active session") and are gone after a reload.
- Recap: the six ideas, a table of the tests and formulas, common slips, what the lesson does not cover, four recall prompts, print, and the next topic.
- Numbers: every length set is newly authored for this revision (whole millimetres, 20 to 140 mm). A unit test checks that no set, and no scaled copy of one, equals an earlier set on record in the repository: the two sets the chapter SSOT attributes to the notes, the Experiment and station sets, every set of `tests/fixtures.json`, and the sets of sections 2.9 and 3 of this file (hand-listed in the reference). The lecture notes themselves are not in the repository, so no test can compare with them; that comparison stays with the rights review (OI-14). Cases: poses for 100, 40, 90, 70 mm at 60 degrees (A to D 87.2 mm, angle at B 64.6 degrees), 120, 50, 100, 80 mm at 90 degrees (130.0 mm, 91.8 degrees) and 110, 45, 95, 75 mm at 120 degrees (138.1 mm, 108.1 degrees); length tests for 35, 95, 75, 90 mm, 50, 120, 65, 90 mm, 25, 60, 45, 140 mm and 55, 130, 85, 105 mm; fixed-link cases for the loops 40, 100, 80, 90 mm, 70, 110, 45, 95 mm, 60, 35, 80, 70 mm and 65, 40, 100, 50 mm; swings of 70.6, 77.5 and 61.6 degrees and the end distances 135 and 65 mm. Tolerances: 0.5 mm and 0.5 degrees, for learner rounding.
- Science ownership (master S3): the position science is the model's. From `model.ts` (`runOf`, `queryAt`, `roles`) come the closing and turning margins, every classification, whether a driven link turns fully, the reachable arc of the output (so the end angles and the swing), the pose points A and B and the angle at B; `Figure.tsx` draws those points and solves nothing. `content.ts` is not free of arithmetic and this file no longer says so: it sorts the given lengths and adds them for the sums shown in steps, recovers the four sums from the model's two margins and the total length, adds and subtracts the coupler and input lengths for the two end distances O to B, takes the distance A to D from the model's point A, squares it and takes the cosine of model angles for the intermediate lines of a step, finds a link's neighbours by its place in the loop, and uses one `atan2` to turn a model point into an input angle for a drawing. Each sentence that names a case in a worked step is checked against the model's classification before it is printed, and all of these numbers are compared with the independent reference in the content test. All figures and problems use one assembly, `branch` 1, as the Experiment does; the other assembly is drawn once, faint, in Concepts.
- Evidence: `tests/content.test.ts` compares the answers and step numbers with `tests/content-reference.mjs`, which imports nothing from the topic (sorting and adding for the length tests, the place of the fixed link in the loop for the cases, the cosine rule in plain triangles for poses and swings) and is itself pinned by nine hand calculations (`node topics/M03-four-bar/tests/content-reference.mjs --check`). Because sorting and adding is the same textbook rule the model encodes, the turning and fixed-link verdicts are also checked with no length rule: each link pinned to the fixed link is swept through a whole turn and the loop is tested for closure at every step. The swing is checked a third way by sampling the model over the whole turn. The test also checks that the lengths, the loop order, the fixed link and the choices shown in every problem are the case that was checked; marking of every field; that printed end angles subtract to the printed swing; that no hint or feedback gives away a keyed answer; the objective map; wording (no internal identifier, no placeholder, no machine named beyond the one built exhibit, sentence length); and that the Experiment keeps one assembly. `tests/written.test.tsx` renders the five sections and exercises steps, hints, marking, the count, kept drafts, the answer-group semantics and the supports on figures. Accessibility: each answer choice is a full-row target of at least 44 px; a one-off local axe-core run on the five sections in jsdom reported no violation (colour contrast is not checked there); the browser accessibility sweep and the browser checks in `tests/e2e/fourbar.spec.ts` have not been run. `tests/fixtures.json` and `preview/` are byte-unchanged.
- Shared edit: `M03` was added to `writtenSolve` in `src/app/plant-visit.ts`, so the station's Next now opens Solved problems; this topic's expectation in the two scaffold tests was changed to match.
- Questions for faculty (open; nothing here is decided): (1) Naming. A loop in which no link can turn fully is called a double-rocker in some widely used textbooks and a triple-rocker in others, while this lesson's table uses double-rocker only for the link opposite the shortest fixed in a loop where a link can turn fully. Which name, if any, should the course teach for the first case, and should the Experiment's own wording follow? Until that is decided the lesson names nothing there and no question depends on it. (2) The Overview describes the plant visit's beam engine as a crank that goes all the way round and a beam that only rocks. That is crank-rocker behaviour described without the name, and it rests on the station's link mapping, which is itself an open proposal (chapter OI-02, OI-11). Should the sentence stay, change or go?
- Not done: faculty review of every sentence, number and tolerance; rights review (OI-14); the M01 and M02 refresher; the guided activities and diagnostic feedback rules of sections 3.3 and 3.5; "open this case in the Experiment" links from a problem; the coupler point and path, the transmission-angle limits and the second assembly as problem content; the change-point and parallelogram cases; the application examples of section 3.6; notebook evidence and saved progress; equations typeset with KaTeX (plain text is used); a run of the browser checks; screen-reader, Firefox and WebKit checks; a usability check with students.
