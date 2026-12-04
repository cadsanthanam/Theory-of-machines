# M07 — Special linkages

Revision 0.2.1-phase-a | Status: draft, T1 candidate; not approved | Master v0.9 approval 9d1650b89e953338ab0683c961940ea8b42be85e | Authoring baseline 553a49a2f4c7564d15c1b1cfc318a47d62aead02 | Date 2026-12-04 | Independent faculty/science reviewer: pending

This is the sole topic specification. The numerical evidence below is independent calculation evidence, not runtime qualification. Phase A only, under P2/P3, L1–L4, S1–S5, U1–U10, E1/E2 and Q3/Q4; no manifest, executable model, content extraction, asset file or production test is authorized. All named APIs and scope selections are proposals.

## 1. Learning scope and sources

Family: Mechanisms. Provisional enrichment E/R3; source intake is partial notes coverage plus original extension (not a syllabus decision). Prerequisites M02 nominal mobility and M03 four-bar assembly/coupler point; M01 pin and sliding pairs indirectly required. M02 is a starter and M03 v0.6 is an unapproved legacy/native-migration candidate; no released prerequisite or frozen model version asserted. Proposed dependency M07 → M03 position geometry only; M02 is a learning prerequisite, not a runtime API. Provide the refresher below, subject to approval. Estimated effort 55–65 min: intro 4, concepts 12, experiment 16, solve 16, assessment 10, summary 3; untimed.

Driving question: How can a linkage guide a point almost straight, guide it exactly straight, amplify a force, or steer wheels about one common turning centre? Application: a fixture that guides a tool and clamps a workpiece; a low-speed vehicle needs different inner/outer wheel angles. Transfer: choose the model and judge its limits before using a mechanism in a design.

| Objective | Learner demonstrates | Activities / assessment |
|---|---|---|
| LO1 | Compute signed deviation and sampled maximum path error of a selected Watt linkage; explain the stroke/accuracy trade-off | M07-A001 / M07-P009 |
| LO2 | Derive the inverse-point relation and distinguish ideal exact straight-line motion from approximate motion within its valid stroke | M07-A002 / M07-P010 |
| LO3 | Compute the ideal signed force ratio of a symmetric knee toggle and explain alignment as a singular limit, not unlimited usable force | M07-A003 / M07-P011 |
| LO4 | Compute the outer wheel angle and common turning centre for a specified inner angle and explain why equal angles are generally incorrect | M07-A004 / M07-P012 |

Chosen representative mechanisms: equal-rocker Watt midpoint linkage, Peaucellier–Lipkin eight-link planar inversor, symmetric two-link knee toggle with ideal slider, and ideal Ackermann steering target (not a solved steering trapezoid). Watt is the selected approximate straight-line case; Peaucellier is the selected exact case. Other approximate variants (Chebyshev/Roberts/Hoeken), Hart/Sarrus, Davis steering, physical Ackermann four-bar synthesis, over-centre locking, elasticity, dynamics, friction, tire slip/vehicle handling, load ratings, collision/clearances, optimization and full velocity/acceleration polygons are excluded pending separate scope; M08/K03/K05/D10 own respective later work. No assertion that all mechanisms called Watt or toggle obey these special formulas.

### Source reconciliation

Actual supplied original notes were accessible privately: SHA-256 recomputed from the original and matched the upstream M03 recorded hash. Reviewed rendered relevant pages (text, diagrams and worked solution), and searched all 74 rendered pages' text for Watt/straight-line/toggle/steering/Peaucellier/Hart/Chebyshev/Davis/Ackermann. The source identifier S1 denotes the supplied notes. Exact original filename/hash and page/problem locators and original answer reconciliation are retained in the private authoring context; the original, images and copied wording/answers are not placed on this public branch. Public citation/provenance detail awaits owner rights decision under L4. Text search cannot establish absence from every uncaptioned image; do not claim exhaustive source coverage of inaccessible or unindexed material.

| Source item | Review/disposition |
|---|---|
| S1-A: approximate Watt indicator path and figure | Retain concept, re-author a different dimensioned equal-rocker geometry and diagram; not the indicator's particular dimensions or an exact path. No numerical path error given to adopt. |
| S1-B: mechanical advantage and toggle definition | Retain ideal force-amplification concept; specify input/output directions and virtual work independently. |
| S1-C: compound crank-driven toggle velocity worked example and additional graphical exercises | Inspected geometry and worked values; independent closure and velocity check confirms approximate graphical results are not exact analytic fixtures; replace with new M07 knee-toggle problems. Full source velocity/acceleration disposition belongs to K03 and is not an approved answer here. Additional exercises lack reviewed answers; blocked for adoption. |
| S1-D: exact straight-line and steering | No dedicated coverage located in text search; independently authored extensions; do not attribute the new examples to the notes. |

Credible extension locators (bibliographic links only, not reproduced content): Cornell University Reuleaux Kinematic Mechanisms Collection, Watt lemniscoidal linkage, https://digital.library.cornell.edu/catalog/ss%3A372703 ; Peaucellier mechanism, https://digital.library.cornell.edu/catalog/ss%3A372718 ; Applied Mechanics, Jönköping University, Straight-line mechanisms §11.6, https://mechanics.ju.se/Mechanisms/StraightLine.html ; *Optimal Dimensional Synthesis of Ackermann and Watt-I Six-Bar Steering Mechanisms for Two-Axle Four-Wheeled Vehicles*, Machines 13(7), 589, https://doi.org/10.3390/machines13070589 . Search-index descriptions supported identification and Ackermann condition; direct page retrieval failed in authoring environment, so full external-source review remains BLOCKED. All equations and diagrams below are original derivations/coordinate descriptions, not transcriptions. Rights to source figures/text, final original-content license and formal syllabus are BLOCKED. No figure or restricted source is committed.

## 2. Scientific model

### 2.1 Common conventions and validation

Proposed four swept model IDs/version 0.1.0-draft each (schema 1): M07-watt-path, M07-peaucellier-path, M07-knee-toggle, M07-ideal-steering. Convention planar-ccw-x-right-y-up; steering uses top view with +x vehicle right, +y forward, +z up; left turn positive CCW from +y. Angles radians internally; display degrees; lengths m internally, mechanism lengths in mm display, steering in m. Exact means exact ideal mathematical position in the stated domain, not actual physical accuracy. Watt mechanism closure is exact but its straightness is approximate; Peaucellier closure/path exact in regular ideal geometry; toggle geometry exact, MA ideal quasi-static; steering exact ideal no-slip target, not a linkage implementation. All joints frictionless, rigid massless links for force model, no elastic/contact/collision/load prediction. All coordinates prescribed; no physical motor speed or time law. Display time only.

S2 strict records: no extra/missing keys, strings, nonfinite, out-of-grid inputs; modelId/versions/convention/schema validated, solverConfig exactly {sampleStepRad: pi/180} (binary64 0.017453292519943295). Angle degrees convert by pi/180; mm by 0.001; integer mm grid checked with 1e-9 mm representation tolerance, canonicalized only within this tolerance; steering grid 0.1 m checked in integer decimetres with 1e-9 grid tolerance. Cursor not a snapshot parameter, finite within listed closed requested interval, arbitrary precision SI query; entry step 0.1°, step/scrub 1°, exact event selection separate. Enum strictly validated. No silent rounding of physical edits. All formulas evaluated before display rounding. Run uses admitted S2/S3 identity; data includes effective inputs, intervals, events, derived constants and assumptions; query is exact independent coordinate not interpolation. Errors return appropriate S2 status and field diagnostics; invalid edit pauses and disables grading/current-run export; previous run labelled historical.

### 2.2 Watt — W (M07-W01)

Original schematic M07-F01 (coordinate prescription): fixed O=(0,0), D=(g,0), equal rockers OA and DB length a, AB length b, tracer midpoint P. At centre A=(g/2,b/2), B=(g/2,-b/2), P0=(g/2,0). Draw ground dashed, pivots distinct, AB crosses ground in ideal planar projection; no collision claim. Show u=(-b,g)/(2a) tangent and n=(g,b)/(2a) normal, both unit vectors. Label signed perpendicular offset e, projected travel s and central reference line through P0 along u. Ground, input, coupler, output and tracer use U3 semantic roles. Original diagram can be reconstructed from these anchors, not copied from notes.

| Input key | Definition | Domain / step / default |
|---|---|---|
| rockerSI | a, equal rocker length | 0.080–0.120 m inclusive, 5 mm grid, default .100 m |
| shape | dimensionless enum W1 / W2 | W1: g=1.2a, b=1.6a; W2: g=1.6a, b=1.2a; default W1 |
| halfWindowRad | H, sweep half-width | 5, 10, 15, 20° enum, default 10° |
| q (cursor) | offset from centre angle | [-H,+H], initially 0; not parameter |

No editable branch: fixed M03 branch −1 and exact ground/input indices 1/2, couplerU=.5, couplerV=0. In both shapes g²+b²=4a²; all mapped lengths integer mm in M03 candidate domain. Set theta0=atan2(b,g), theta=theta0+q. The M03 owner closes |A|=a, |B-D|=a, |B-A|=b. At centre B=D-A, and cross(D-A,B-A)=-gb/2<0 confirms branch. Differentiate |B-A|²=b² at centre: vertical AB requires equal y rates. For unit input angular rate, A'=J(A), B'=psi' J(B-D)=-psi' J(A); since A_x=g/2 nonzero, psi'=-1 and P'=J(A)=a u. Thus line tangent at centre, not fitted from the sample. For every regular pose P=(A+B)/2; s=u·(P-P0), e=n·(P-P0). Equivalently e=(g(Px-g/2)+b Py)/(2a); e>0 normal direction n; perpendicular distance is |e|. P0 fixed even when stroke changes. Use sampled E=max|e|, S=max s-min s, normalized E/S (dimensionless) if S>0. No claim of continuous supremum or exact extremum. Unit-independent comparison uses E/S and reports both actual spans; no claim of same travel when spans differ.

M03 candidate adapter mapping lengths=[g,a,b,a], groundIndex=1,inputIndex=2,branch=-1,couplerU=.5,couplerV=0; consume O,D,A,B,P, closure residual, domain/event validity. No copied production circle intersection or second solver. M07 owns tangent projection, metrics, window restriction. M03 v0.6 scientific API described, but its model/version remains unapproved; final dependency edge locked only by coordinator after M03 approval. If mismatch or upstream event enters requested domain, stop affected mode (unsupported until SSOT revision), do not emulate M03. Independent reference used cosine-law triangle with phi=arg(D-A)-acos((d²+b²-a²)/(2db)), B=A+b(cos phi,sin phi); test-only derivation, not runtime alternative.

Analytic domain check: d/a = sqrt(1+(g/a)²-2(g/a)cos(theta)); theta in (0,pi), d increasing. At minimum theta0−20° and maximum theta0+20°, both shapes strictly satisfy |b-a|<d<b+a (ratios W1 0.655869–1.320425 within 0.6–2.6; W2 0.705484–1.345758 within 0.2–2.2; rounded for explanation only). Thus all allowed windows are regular and no wrap, branch switch or toggle. A failed owner query is not a valid pose. Out-of-window invalid-input; out-of-schema invalid-input; unexpected owner event unsupported; residual/nonfinite nonconverged. Branch alternative is excluded deliberately (central tangent proof not for it).

| Output | Units/display | Meaning |
|---|---|---|
| g,a,b,theta0,theta,q | mm integer / deg 2 dp | Effective geometry and angles |
| O,D,A,B,P,P0 | m pairs / mm 2 dp | Same owner geometry plus fixed tangent origin |
| u,n | dimensionless / 4 dp | Orthogonal unit basis |
| s,e,absError | m / mm 3 dp | Signed projected travel, signed normal error, magnitude |
| E,S,E/S | m / mm 3 dp, % 2 dp | Sampled maximum, sampled span, normalized error (NA if zero span) |
| closureResidual | m scientific notation | Owner max length residual |

### 2.3 Peaucellier–Lipkin — P (M07-E01)

M07-F02 original coordinate diagram: ground O=(0,0), C=(c,0); crank CP=c. Two long links OU,OV each l=.150 m; four rhombus edges UP,PV,VQ,QU each r=.090 m. P is driven vertex, Q traces; U,V are opposite rhombus vertices. Ground + crank + two long + four short links = 8. Revolute equivalents: O 2, C 1, P 2, Q 1, U 2, V 2 = 10; nominal M=3(8-1)-20=1 at regular independent constraints. Draw centre C and driver circle (through O), label Q line x=k/(2c). Rhombus geometry may overlap in projection; layers are illustrative.

| Input | Meaning | Range / step / default |
|---|---|---|
| crankSI | c, both OC and CP | .060–.130 m inclusive, 1 mm grid, .100 |
| q (cursor) | crank angle from +x, CCW | [-90°,90°], initially 0° where regular; fixed window |

l,r immutable effective values; k=l²-r²=.0144 m² >0; outer driven branch fixed, rho=|P|>sqrt(k)=.120 m. No editable mirror branch; U is +J(P/rho), V minus. P=C+c(cos q,sin q), rho=2c cos(q/2)>0 in requested window. Let v=P/rho and T=(U+V)/2. OU=OV and UP=VP imply O,P on perpendicular bisector of UV; in nondegenerate rhombus Q also lies there. Subtract |U|²=l² and |U-P|²=r²: 2 U·P=l²+rho²-r²; T=f v, f=(rho²+k)/(2rho). With P,Q symmetric about T, Q=2T-P=(k/rho)v=k P/rho². Hence OP·OQ=k (positive lengths) and Qx=k/(2c), Qy=k tan(q/2)/(2c). The latter follows rho²=2c Px, not a graphical fit. U=T+h J(v), V=T-h J(v), h=sqrt(l²-f²). Equivalent factored h²=((l+r)²-rho²)(rho²-(l-r)²)/(4rho²). Closure follows construction; Q is exact line only for the stated crank circle through O, not arbitrary drive circle. Signed error e=Qx-k/(2c), computed from actual admitted Q and independent target; projected travel s=Qy, S=max s-min s, E=max |e| over valid regular samples; both report coverage, not physical precision. No rounding e to zero internally. Ideal analytical e=0; numerical residual is numerical error, not experimental measurement.

Regular interval condition .120<rho<.240 m. The ordinary circle intersection also exists for l-r<=rho<=l+r, but we deliberately exclude P=Q and the alternate driven-inner branch rho<sqrt(k). For c=.060 no regular outer-branch interval; return infeasible run (M07_P_NO_REGULAR), not a zero stroke. For other c, derive half-angle limits:
- outer endpoint A=0 if 2c<.240; if 2c=.240, q=0 is upper tangent event; if 2c>.240, A=2 acos(.240/(2c)), exclude |q|<A.
- inner endpoint B=min(pi/2, 2 acos(.120/(2c))); equality rho=.120 is collapsed P=Q event excluded from regular intervals but admitted as isolated event-limited pose. Include requested ±90° as regular endpoints only if regular; any exact degenerate endpoint is a separately classified event. If A>=B there is no nonempty regular interval. Compute exact threshold comparisons on mm integer grid, no epsilon extension.
- For A>0 valid regular sides (-B,-A) and (A,B) with regular requested endpoints included when applicable; upper tangent points ±A have h=0 and are underdetermined for Q; no admitted full pose. For A=0 and 2c<.240, merge through zero. For 2c=.240 split at 0, show underdetermined tangent diagnostic. At collapse P=Q with U≠V, the circles centred at U,V for Q are tangent (their centre distance is 2r); Q=P is the unique pose on the selected U,V branch, but the constraint Jacobian loses rank. Mark event-limited, render the coincident P/Q and distinct U,V, exclude from regular path metrics; no continuation or derivatives inferred. At upper tangent U=V, both constraints on Q become the same circle, so infinitely many Q positions satisfy them: underdetermined, withhold current moving geometry and path outputs. The algebraic inverse gives only the regular-branch limiting Q, not a unique assembly; do not display it as a current pose. For non-event within 1e-10 rad of any event, singular resolution guard; keep exact events selectable; no interpolation through guards. Use factored h²; evaluate differences near event with angle differences and cos identities (cos²(q/2)-cos²(qe/2)=-sin((q+qe)/2)sin((q-qe)/2)); never clamp meaningful negative factors. Test exact event and nearest regular query before locking. For outside geometric/selected-branch domain return infeasible (distinguish geometric no assembly vs unsupported inner branch: latter unsupported), before numerical guard. Unexpected nonpositive regular radicand or nonfinite residual nonconverged. Valid regular run no events, event-limited run if events or gaps exist. Finite event marker may be exported with status but not counted as a regular sampled error value.

| Output | Units/display |
|---|---|
| O,C,P,U,V,Q,T, rho,f,h,l,r,c | m coordinates/lengths, mm 2 dp |
| q | rad / degrees 2 dp |
| k, OP·OQ | m² / mm² 2 dp |
| xRef,s,e,E,S,absError | m / mm 3 dp; E/S dimensionless / % 2 dp |
| closureResidual, inversionResidual | m, m²; max six cell-length errors plus CP/OC, absolute difference of rho·norm(Q) and k; scientific notation |
| intervals/events/coverage | requested, regular intervals flags, exact events and reasons; no data for invalid pose |

### 2.4 Symmetric knee toggle — T (M07-T01)

M07-F03: O=(0,0), knee B=(ell cos q,ell sin q), slider C=(x,0). OB=BC=ell; slider moves along +x; two pin-connected bars, frame and slider, R at O/B/C and P between slider and ground; nominal mobility 1. Input force is signed vertical force F_y at B; output delivered axial force F_x on slider toward +x, resisting load acts −F_x. Knee horizontal displacement does no work for vertical force; do not draw a fixed vertical guide on B. No actuator geometry implied. Label q from +x at O, y knee height, x slider position; arrows for force signs and straight alignment.

| Input | Meaning | Domain/default |
|---|---|---|
| linkSI | ell each equal bar | .050–.150 m inclusive, 5 mm grid, .100 |
| q (cursor) | signed knee angle | [-60°,60°], initial +30° |

Closure: x=ell cos q+sqrt(ell²-y²)=2ell cos q, y=ell sin q; choose slider to right of B, cos q positive; exclude folded left assembly. x'=−2ell sin q, y'=ell cos q (m/rad). In frictionless quasi-static virtual work F_y dy=F_x dx, so signed F_x/F_y=dy/dx=−cos q/(2 sin q), magnitude MA=|cot q|/2. For q>0, downward input F_y<0 gives positive axial force. For q<0, upward input gives positive output. As q tends to 0, dx/dq→0 but dy/dq nonzero, ratio diverges; at q=0 x=2ell and y=0 valid geometry, signed and magnitude force ratios undefined (singular); do not display infinity as a numeric output, claim actual force or lock. Real compliance, strength and friction limit force; no force simulation. Negative branch is mirror geometry, not automatic traversal. Run event-limited at exact q=0; split both regular sides, exact position at 0, no ratio. Nonzero |q|≤1e-10 rad: valid geometry, ratio singular (numerical guard). Query out of range invalid-input. No division by zero, no cap pretending a force. No singular derivative of x/y here: only inverse force ratio.

Outputs x,y,O,B,C (m, mm 2 dp), q rad deg 2 dp, xPrime,yPrime m/rad (mm/rad 3 dp), signedRatio, MA dimensionless (3 dp), closureResidual max length/guide error m, status/diagnostics. xPrime=0 at alignment exact. No actual load or torque output. Virtual-work residual test F_y yPrime−F_x xPrime=0 for arbitrary unit signed input on regular samples; unit N used only for reference check, not measured force.

### 2.5 Ideal steering — S (M07-S01)

M07-F04: top view rear axle at y=0, front at y=L, wheels at x=±t/2; positive left turn inner front x=−t/2, outer x=+t/2. Turning centre I=(−R,0), R measured from rear axle midpoint; left/right mirror. Front wheel heading vector (-sin δ,cos δ) for left turn; wheel axle direction (cos δ,sin δ). The line along each axle, not wheel heading, passes through I. Draw rear wheel rolling lines parallel +y, normals along rear axle, front normals dashed, I and L,t dimensions. Right turn reflect x and use heading (+sin δ,cos δ); signed angle negative. No mechanical linkage dimensions or actual tire contact inferred.

| Input | Meaning | Domain/default |
|---|---|---|
| trackSI | t, equal front/rear wheel-centre separation | .8–2.0 m inclusive, .1 m grid, 1.5 |
| wheelbaseSI | L | 2.0–4.0 m inclusive, .1 m grid, 3.0 |
| turnSide | left/right enum | left |
| deltaI (cursor) | inner magnitude | [0°,60°], initial 45° |

For left turn right triangles give tan δ_i=L/(R−t/2), tan δ_o=L/(R+t/2). Therefore cot δ_o−cot δ_i=t/L; solve δ_o=atan2(L sin δ_i,L cos δ_i+t sin δ_i), stable even at zero. R=t/2+L cot δ_i (only δ_i>0). I mirrored for right. Signed left/right angles ±δ_i, ±δ_o assigned by inner side. For δ_i>0, R>t/2, 0<δ_o<δ_i; inner and outer front turning radii hypot(R∓t/2,L), rear radii R∓t/2, m. Bounded residual rS=sin δ_i cos δ_o−cos δ_i sin δ_o−(t/L)sin δ_i sin δ_o; dimensionless; zero both at straight (cross-multiplied relation, not cot defined there). Equal-angle comparison (not a simulated steering linkage): if both front angles set to δ_i>0, left-side two rear-axis intercepts −(t/2+L cot δ_i) and +(t/2)−L cot δ_i differ by t; show mismatch t and no common centre. Right mirrors. At δ_i=0 both zero, straight translation; finite I/R/radii/cot residual and finite-intercept difference not defined (normal lines parallel rear axle, centre at infinity conceptually); rS valid zero, heading valid, no fake enormous circle. δ_i>0 but ≤1e-10 rad: valid heading/outer, finite-centre quantities conservatively singular; label distant centre not resolved; no plot line across missing radius; normal display defaults not near guard. Unsupported reverse steering, tire slip, rear steer and arbitrary trapezoid. No other cross-field constraints beyond given positive domains.

Outputs signed front left/right angles, inner/outer magnitudes and difference rad / deg 2 dp; wheel positions m / m 3 dp; I, R, four radii, equal-angle intercepts and gap m / 3 dp; rS dimensionless scientific notation. Undefined quantities null/status/reason; no angle division at zero. Run valid with zero boundary (not a linkage singularity); zero and numerical guard per-quantity applicability; for small nonzero outer evaluated directly. No infinite coordinates in renderer or export.

### 2.6 Algorithms, sampling, tolerances and states

All point queries constant work (W delegates approved owner); no root iterations except bounded display refinement. Run sample grid anchored at lower requested endpoint integer degree grid (include both ends and 0), refinement 0.5° and 0.25°, union exact event/guard boundaries and one midpoint per regular interval; event replacement only sampling when within 1e-12 rad, never exact typed cursor. Maximum regular grid 721 for P at quarter-degree; cap 750 sample rows per mode, no wrap or interpolation across event, invalid gap or mode. If guard boundary itself fails, label missing and keep adjacent regular samples. E/S use regular samples only; label grid and coverage, report max common-coordinate difference between grids and E/S differences, do not promise continuum extremum. For each default and assessed Watt window compare 1°,0.5°,0.25° values; require common-query agreement, E and S difference ≤1e-5 m and label sampled resolution; if not, show sampling-resolution notice and refine once to 0.125° (cap 1500); if still not converged do not grade sampled maximum, use point queries. For P line proof not from sampling; record observed numerical errors on regular intervals and span coverage; do not equate missing pose to zero error. For plots near toggle 0 and steering 0 use gaps and exact query, no capped scientific value. Adaptive path polyline midpoint-chord ≤0.5 CSS px or depth 8/8192 vertices; notice when limit reached; export uses fixed science grid not adaptive screen vertices. No worker proposed until measured; Q2 100 ms simple edits, 250 ms sweep p95 pending actual test.

Acceptance: per scalar |actual−reference|≤atol+1e-8|reference|. Length/coordinate/error/span atol 1e-10 m; angles 1e-9 rad, squared length 1e-12 m², dimensionless ratio and normalized E/S 1e-9, derivatives 1e-10 m/rad. Normalized length residual ≤1e-9 using largest effective mechanism length (or L,t for steering anchors), inversion residual/k ≤1e-9, |rS|≤1e-9, normalized virtual-work residual ≤1e-9 with max(|F_y yPrime|,|F_x xPrime|,ell*1 N) as scale. P e ≤1e-10 m ordinary; near guard verify adversarial points independently before approval, no blanket waiver. Exact statuses/events/branch/enums required, no NaN/Infinity serialization. Learner numeric tolerance separate: mm coordinate/path error ±0.02 mm (3 dp display), spans ±0.1 mm, ratios ±0.02, degrees ±0.05°, steering m ±0.01 m, signed values must have correct sign outside tolerance, conceptual reasoning rubric below. Exact e=0 accepted within 0.02 mm as learning tolerance, not production tolerance. No graphical construction objective or pixel grading (L3 NA; numerical coordinate diagrams only).

| Diagnostic | Outcome and learner text |
|---|---|
| M07_INPUT | invalid-input: “Check the highlighted value and its allowed range.” |
| M07_W_OWNER | unsupported: “This four-bar configuration is not supported by the approved geometry model.” |
| M07_P_NO_REGULAR | infeasible: “No regular outer-branch motion exists for these lengths. Increase the crank radius.” |
| M07_P_GAP | infeasible: “The cell cannot close at this crank angle. Move into a reachable interval.” |
| M07_P_INNER | unsupported: “This is the other inverse-cell branch; choose an angle in the indicated outer-branch range.” |
| M07_P_COLLAPSE | event-limited: “The tracing and driven points coincide. This is a singular position; motion stops here.” |
| M07_P_TANGENT | underdetermined: “The two side joints coincide. The tracing point is not uniquely determined; move into a regular interval.” |
| M07_NEAR_EVENT | singular: “Too close to alignment for a reliable calculation. Inspect the exact limit or move away.” |
| M07_T_ALIGNED | event-limited geometry, singular ratios: “The bars are straight. The ideal force ratio is not defined here.” |
| M07_S_STRAIGHT | valid headings, no finite centre: “Both wheels point straight ahead. There is no finite turning centre.” |
| M07_S_DISTANT | singular centre quantities: “The turning centre is too distant to resolve reliably; the steering angles remain valid.” |
| M07_NUMERICAL | nonconverged: “The geometry check failed. Reset the case or choose another setting.” |

## 3. Teaching content and experiment design

Content below is the versioned in-place lesson candidate 0.2.1-phase-a, not an additional SSOT or runtime block. Technical IDs and review evidence are not learner-facing. Six canonical routes; natural explanations, free navigation, no forced animation.

### 3.1 Introduction (intro)

A tool guide in a small machine must follow a nearly straight path. A clamp must exert a large force over a short distance. When a vehicle turns, the inside wheel travels around a smaller circle than the outside wheel. Each task depends on geometry rather than a complex motor. Can you decide which linkage meets a specified motion or force requirement?

Refresher: a link is a rigid body; a revolute joint permits relative rotation, a prismatic joint permits sliding. A four-bar has a fixed frame and three moving links. One independent angle generally fixes the pose only after choosing an assembly branch. Count independent constraints, not just drawing intersections. Distances stay constant; a marked point on the coupler can move in a curved path. A tangent is the local direction of a curve, not a guarantee that the curve remains straight. Use millimetres to describe the mechanism, convert lengths consistently, and use radians in derivatives. Positive rotation is counterclockwise. See the four objectives above and M02/M03 prerequisite links with honest unavailable-state refresher.

### 3.2 Concepts (concepts)

Stable blocks W01,E01,T01,S01 refer to the original F01–F04 coordinate diagrams and derivations in §2. Show F01 first. The midpoint is on the tangent at its centre position and initially travels along it. Project the displacement along the tangent to measure travel, then perpendicular to it to measure deviation. A negative error means the point lies on the opposite side of the chosen line; compare magnitudes when judging straightness. Predict: will doubling the permitted angle necessarily double the error? No: the curve bends away nonlinearly; even equal angle offsets need not give equal errors because input-angle parametrization is not symmetric.

F02: two opposite vertices of the rhombus lie on the same line from O. Their distances multiply to a constant. When the driven point follows a circle through O, inversion maps the circle to a straight line. Only the regular segment is usable. Predict what happens when two joints meet; algebraic line position does not imply a unique, usable mechanism. Watt has fewer links and may be good enough over a short stroke; Peaucellier gives zero ideal transverse deviation but needs additional links and valid assembly.

F03: imagine pushing down at the knee to extend the clamp. A small knee motion produces a much smaller slider motion near alignment. With ideal virtual work, less output displacement gives more output force for a given input force. The force ratio depends on *where and in which direction* the force is applied, not just link count. At the aligned pose an inverse force ratio cannot be calculated; this is not proof of a self-locking or infinitely strong clamp.

F04: wheels roll along their headings; the normal to each heading should intersect the rear axle at the same point during ideal low-speed turning. The inner wheel must rotate farther because its radius is smaller. In straight travel both angles are zero. Equal steering angles at a nonzero turn have different centre intercepts; real steering linkages approximate the target and real tires may slip. The model specifies wheel orientations, not actual rack/tie rod motion. Show formulas from §2 with symbol/unit table, progressive reveal of projections, inversion and virtual work, and right-triangle explanation; no auto-disclosed prediction answer.

### 3.3 Experiment (experiment)

All presets complete (mode plus §2 defaults unless overrides below), paused. Each prediction recorded before checking, no grade for prediction. Student can retry with exact preset reset, then Explore full allowed inputs. Observations saved only from matching admitted run and exact paused cursor; free text explanation separate from computed results. No mandatory construction.

| ID/objective | Learner task, starting case and actions | Evidence, criterion, feedback/transfer |
|---|---|---|
| M07-A001 / LO1 | W1,a=100,H=10°,q=0. Predict if the midpoint is exactly straight. Trace to +10°, then −10°, record signed error and E,S. Change H to 20° with same lengths; compare sampled E,S and E/S. | Capture two immutable runs and q=+10° point. Expect central error zero, +10° negative, larger window E increases (0.53549 to 8.62392 mm). Correct explanation: same linkage, larger sweep samples more curvature; cannot infer exact straightness from centre. Hint: read perpendicular, not horizontal difference. Transfer: choose H=10° rather than 20° for 1 mm sampled tolerance. |
| M07-A002 / LO2 | P c=100,q=0. Predict whether Q stays on line. Step −60°,0,+60°, record Qx,Qy. Change c=90 and inspect q=45°. Compare previous Watt result with P line deviation and span; explicitly different spans. Inspect c=120,q=0 and recover by c=100. | Regular Qx 72 mm at ±60°, Qy ±41.569 mm; c=90 yields 80 mm at 45°. Explain inversion constant, not fitted path; upper tangent shows underdetermined query, not usable continuous motion. Hint: multiply OP and OQ then use circle equation. Transfer: tolerance vs added joints and stroke. |
| M07-A003 / LO3 | T ell=100,q=30°. Predict force ratio approaching alignment. Query +10°, +5°, then 0° using event button; explicitly select −15° to inspect mirror. | x grows toward 200 mm; MA .8660,2.8356,5.7150 then undefined. Signed ratio negative on positive side, positive on negative. Require explanation using small output displacement and real limitations. Hint: compare dx/dq with dy/dq; no valid force ratio at zero. Transfer: choose a finite working angle for clamp, not exact alignment. |
| M07-A004 / LO4 | S t=1.5,L=3,left,45°. Predict inner versus outer. Record both, R; toggle equal-angle comparison; vary t to 1.2 at fixed L and angle, inspect right turn and zero. | Benchmark outer 33.6901°, R 3.75 m; equal-angle intercepts separated by t; narrower track gives outer closer to inner. Right mirrors sign/location, straight no finite centre. Explain common normal intersection. Hint: use R−t/2 for inner. Transfer: compare vehicles of different track/wheelbase; do not prescribe unsafe real steering settings. |

Checks require all stated captures/case identity and correct numerical values within §2.6 (qualitative A004 change direction, mirror/zero). Feedback on incomplete evidence names missing capture. Explanation self-check rubric accepts physically equivalent reasoning, does not auto-grade arbitrary prose via AI. No automatic pass on visiting or playing. Optional A/B W versus P comparison uses columns E,S,E/S and assumptions; different q coordinates are not superimposed, use separate aligned-by-projected-travel axes with common physical scale only when meaningful, not normalized angle overlay across different mechanisms.

### 3.4 Solve (solve)

Eight original problems, fixed independently checked cases, no generated random variants (generation NA: curated unseen cases sufficient); all use §2 signs, SI conversions and exact preset links, correct answer rules per §2.6. Worked basic/intermediate cases expose givens and question first, hints 1 principle, 2 substitution, 3 full solution explicitly. Practice starts blank; same hint order, check/retry, reveal never independent mastery. Answers below are authoring/teacher keys.

**M07-P001 (worked, W, intermediate).** Equal rockers 100 mm, W1 (ground 120, coupler 160), H=10°, q=+10°. Find signed deviation and travel. Sketch F01. theta0=atan2(160,120)=53.130102°, theta=63.130102°; close four-bar on negative branch, P=(47.259284,9.230107) mm. P0=(60,0), u=(-.8,.6), n=(.6,.8). Dot products give s=15.730637 mm, e=−0.260344 mm. The point is below the chosen tangent on its negative-normal side; nonzero despite straight-looking trace. Hint 1: midpoint, not endpoint; hint 2: subtract P0 and project. Preset W default with q=10°.

**M07-P002 (unseen, W, intermediate).** W2 a=100 mm, H=15°, q=+15°. Given g=160,b=120, find s,e; then sampled maximum and span at 1° grid. Answer: theta0=36.869898°, close negative branch P=(65.297109,18.766316) mm, P0=(80,0), u=(-.6,.8), n=(.8,.6). s=23.834787 mm, e=−0.502524 mm. Sweep q=−15…+15°, E=.884412 mm, S=52.653829 mm. Hint: compute error relative to central tangent, sweep endpoints included. Preset W2,a=.100,H=15,q=15. A solution reveal reports sampled not exact maximum.

**M07-P003 (worked, P, basic/intermediate).** l=150,r=90,c=100 mm; at q=60° find Q. k=22500−8100=14400 mm²; P=(150,86.602540) mm, rho²=30000 mm²; Q=(14400/30000)P=(72,41.569219) mm. rho=173.205 mm is within regular outer branch. Qx reference=14400/200=72 mm, error 0 ideal. Hint: constant distance product, not equal OP/OQ. Preset P,c=.100,q=60.

**M07-P004 (unseen, P, intermediate).** c=90 mm, q=45°, same cell; find line location and Qy. k=14400 mm², x=14400/180=80 mm, y=80 tan22.5°=33.137085 mm. rho=180 cos22.5°≈166.30 mm in regular branch. Ideal error 0. Hint: invert circle and use half-angle, then check valid domain. Preset P,c=.090,q=45.

**M07-P005 (worked, T, basic/intermediate).** ell=100 mm, q=10°; find x,y, signed ratio and MA for vertical knee input. x=200 cos10°=196.961551 mm, y=100 sin10°=17.364818 mm, dx/dq=−200 sin10°, dy/dq=100 cos10°. Ratio=−.5 cot10°=−2.835641, MA=2.835641; downward force gives extension. At zero x=200 mm but ratio undefined. Preset T,ell=.100,q=10.

**M07-P006 (unseen, T, intermediate).** ell=120 mm,q=20°; find slider position, knee height and signed/magnitude ratio. x=240 cos20°=225.526229 mm, y=120 sin20°=41.042417 mm, signed ratio=−1.373739, MA=1.373739. Explain why changing equal lengths alone cannot change MA at same q: ell cancels. Preset T,ell=.120,q=20. Hint: derive ratio of derivatives before substitution.

**M07-P007 (worked, S, basic/intermediate).** t=1.5 m,L=3 m, left, δ_i=45°. Find δ_o and R. R=3 cot45°+.75=3.75 m; cotδ_o=1+.5=1.5; δ_o=atan(1/1.5)=33.690068°; inner left +45°, outer right +33.690068°. Centre (−3.75,0) m. Hint: outer radius along rear axis is R+t/2. Preset S default.

**M07-P008 (unseen, S, intermediate).** t=1.2,L=2.4 m, right, inner 30°. R=.6+2.4 cot30°=4.756922 m, cotδ_o=√3+.5, δ_o=24.133261°, inner right −30°, outer left −24.133261°; centre (+4.756922,0). Hint: magnitudes from triangles first, assign signs last. Preset S,t=1.2,L=2.4,right,q=30.

### 3.5 Assessment (assessment)

Unseen fixed cases distinct from worked/practice; one question per objective. Exact lab link opens same case with answer fields blank, no automatic answer readout in assessment itself. Learner can inspect lab as formative support; explicit solution reveal marks assisted, not independent mastery. Submit/check only on valid paused matching run for requested manipulations. Allow retry without penalty, no initial disclosure. Each correct numeric field and conceptual selection required; objective completion only on unassisted correct response. Provide first hint as principle, second as equation; feedback below. No free text autoscoring, use reason options (correct rationale vs plausible misconceptions) and separate reflection.

| ID | Unseen prompt and complete teacher answer | Feedback / hint |
|---|---|---|
| M07-P009 / LO1 | W2,a=80,H=10°,q=10°. Calculate signed e and s, decide whether exact; compare E to 0.20 mm sampled tolerance. P=(56.033849,10.402999) mm; P0=(64,0), n=(.8,.6), u=(-.6,.8). e=−.131122 mm,s=13.102090 mm; E=.192910 mm, S=28.010872 mm. Meets sampled 0.20 mm criterion, not exact, no continuous guarantee. Numerical tolerance for threshold decision uses fixed reference, not rounded entry; accept only correct reasoning. | “The midpoint can look straight but its normal displacement is nonzero. Compare the maximum sampled magnitude, not just this pose.” |
| M07-P010 / LO2 | P,c=110,q=−30°. Find Qx,Qy, decide if line exact on regular branch and explain. k=14400 mm², Qx=65.454545 mm, Qy=−17.538493 mm; rho=220 cos15° regular. OP·OQ=k and driver circle through O; exact ideal line. Reject reasoning “the drawing is straight”. | “Use the inverse product and circle through the fixed pivot; exactness does not extend through collapse.” |
| M07-P011 / LO3 | T,ell=80,q=−15°. x=160 cos15°=154.548132 mm, y=−20.705524 mm, signed ratio=+1.866025 and MA same; upward input extends slider. At q=0 force ratio undefined; reject “infinite safe clamping force”. | “The sign changes below the axis. Which input force gives positive virtual work for extension?” |
| M07-P012 / LO4 | S,t=1.6,L=2.8,left,40°. cotδ_o=cot40°+1.6/2.8, outer=29.560016°, R=.8+2.8 cot40°=4.136910 m, I=(−4.136910,0); equal nonzero angles imply distinct intercepts. | “The inner triangle uses R−t/2. Both normals must meet at one rear-axis point.” |

### 3.6 Summary (summary)

| Idea | Formula / condition | Judgment |
|---|---|---|
| Watt | e=n·(P−P0), E=max sampled magnitude of e | Shorter stroke can reduce error; tangent is local |
| Peaucellier | OP·OQ=l²−r², Qx=k/(2c) | Exact ideal line on regular branch only |
| Toggle | x=2ell cos q, signed ratio=−cot q/2 | More force amplification as aligned, undefined at q=0 |
| Steering | cotδ_o−cotδ_i=t/L for nonzero turn | Inner angle larger; straight has no finite turning centre |

Glossary: coupler curve, tangent, normal deviation, inverse point, rhombus, virtual work, toggle alignment, instantaneous turning centre. Takeaway: decide required error over a stroke, usable geometry and force direction before selecting a mechanism; ideal kinematics does not establish strength, collision avoidance or real steering performance. Next M08 mechanism synthesis (planned unless eligible), where geometry is chosen to meet a motion requirement.

## 4. GUI and interaction contract

Proposed 2d-only under U7. Optional 2d-primary with extruded links/wheels could show hardware layering but adds no evidence for planar closure, signed path error, virtual work or top-view steering; risks confusing projection with collision/real tire behavior. No 3D asset, dependency, camera/mesh, WebGL request or control; 3D-only qualification NA, 2D accessibility and devices binding. Original figures F01–F04 as coordinate recipes only in Phase A; Phase B may make cleared vector assets.

Desktop simulation-first U2: task/mode selector, 2–4 metrics, equal-aspect diagram + relevant error/ratio/angle plot, adjacent playback, inspector then detailed table and observation. Intro application/figure/outcomes; Concepts four ordered blocks and glossary; Solve two-step case selection/diagram and reveal; Assessment navigator and one question; Summary condition table/print. Mobile DOM order task, metrics, scene, playback, essential controls, plot/table, advanced details, observation. Shared focus mode, labelled expansion, rail, theme and controls U1–U10, no new shell. Fit stable motion envelope (all valid samples plus fixed ground and dimensions); steering I can be far away: vehicle-centred view uses labelled off-screen arrow/distance and optional fit-all (display only) with exact table; no huge scaling that hides wheels, no invented centre at zero. Keep physical equal aspect; plot error magnification separately labelled, never distort geometry. Minimum labels 12 CSS px, contrast/theme rules, keyboard/numeric alternative, non-colour line styles and text description. Each diagram reports actual admitted coordinates, mechanism identities, directions, path error/validity; invalid pose hides affected moving anchors, not stale geometry. No separate visual physics.

| Mode | Controls / essential guided inputs | Metrics and plots (same q/cursor) |
|---|---|---|
| W | rocker slider/number 80–120 mm step 5; shape select W1/W2; H select 5/10/15/20°, q slider/exact; guided H and q; other settings Explore; M03 branch fixed in metadata | e mm, s mm, sampled E mm, span S mm; locus in x/y and tangent, error e versus q (deg), accessible table q,s,e,Px,Py, status. Zero line dashed. |
| P | crank slider/number 60–130 mm step 1; q; fixed l,r read-only; show exact event jumps where present | Qx,Qy,xRef mm, error mm; plot Qy and Qx separately vs q, e plot with numerical-scale note, interval gaps. Table q,P,Q,U,V,e,rho,status. |
| T | link slider/number 50–150 mm step 5; q; alignment button | x,y mm and signed ratio/MA; displacement vs q, MA vs q with gap at 0, signed ratio table and derivative details; plot range finite and zoomable (no data clipping presented as cap), label excluded out-of-view values. |
| S | track .8–2 and wheelbase 2–4 step .1 m, turn side select, δ_i; guided track/angle and side, L Explore; equal-angle display toggle only | δ_i,δ_o,difference deg, R m or not defined; δ_i and δ_o vs input, separately R vs input with gap at 0/guard; table signed wheel angles, I, radii, intercepts, status; comparison does not change run. |

All control labels, limits and effect from §2; parameter edit recomputes run, cursor change exact query only, layer/zoom/side-by-side visual preference display-only except turnSide which is snapshot input. Hide inapplicable controls on mode switch; no retained wrong mode inputs in snapshot. Fit, reset view, layer toggles for trace/reference/normal or forces/turn normals as applicable; accessible checkboxes, keyboard step and exact entry, textual joint table. No graphical construction palette because no construction learning objective; no drag-only controls. Compare immutable A/B compatible runs with clear changed parameter; W/P summary compares projected spans separately; toggle no false finite infinity; steering plot normal headings even when radius unavailable.

Playback starts paused at default cursor (W0,P0,T30,S45). Rate 20°/display s, .25/.5/1/2×, direction explicit; elapsed monotonic display time, no physical rpm. Step ±1° pauses, stops at first exact event or endpoint, event button exact; if a non-event advance falls within a guard, retain last admitted regular pose explicitly labelled as previous until the next proposed advance reaches the exact event or moves back into the regular interval. No loop/bounce/automatic branch crossing. At T alignment and P collapse stop with finite event-limited pose; P upper tangent stops with underdetermined diagnostic and no current moving geometry; depart only via explicit regular-coordinate selection (or reverse into regular side at boundary); no extrapolation from invalid. At zero S normal boundary, play away permitted. Endpoints stop, reverse explicit. Invalid scrub displays requested coordinate and status, pauses. Valid parameter commit keeps exact cursor when regular or unique event, else choose nearest regular candidate in intervals trimmed 1e-6 rad from excluded/singular endpoints (midpoint if shorter); tie smaller q, announce moved; for T ratio guard nearest ±1e-6; preserve branch, never silently change shape. For no regular domain return invalid current run rather than old pose. Reset restores current entry preset and cursor, clears transient compare/drafts but not saved evidence; mode change pauses and starts that mode's default, confirm unsaved capture. U4 30-case undo, exact previous committed case/cursor, section/tab hidden pause, no late response admission.

Notebook E1/E2: explicit save after prediction + matching paused admitted case; immutable runId, distinct observation/attempt IDs with cursor and model/content/schema versions. Save task/preset, input snapshot including fixed effective lengths and branch mapping, actual model query with validity, grid/window, reference line convention and comparison record IDs, learner prediction/observation/explanation separate. JSON full-precision SI including actual commit/build and UTC timestamp, solver config, assumptions, status, runId; CSV mode-specific tables above with units, explicit q, validity/reason per missing quantity and companion metadata JSON, preserve events and invalid gaps; no DOM-derived results, spreadsheet injection protection, validated reparse/re-solve. Current invalid edit blocks grade/export; valid event-limited run export permitted with null/reasons, no false success; storage failures visible, no lost previous run. Print objective/diagram/inputs/results/assumptions/conclusion; no certified grade. Reuse shared E1 import/backup/quotas and privacy; no public source images or external runtime fetch.

## 5. Verification cases and source approval

### 5.1 Executed independent reference calculations

Actual execution 2026-12-04 in isolated local Python with mpmath 60 decimal digits; no production solver, no CI. Watt computed cosine-law triangle angle from D−A then constructed B independently (not M03 factored height); Peaucellier computed perpendicular bisector via circle intersection, reflected P across T for Q (not production inverse-point formula), checked six distances and straight-line residual; toggle independently solved x=2 sqrt(ell²−y²), differentiated w.r.t. y; steering used rear-centre triangles then cross-multiplied angle residual. Reproduction recipe: set 60-digit precision, degrees*pi/180, lengths decimal strings in m; evaluate the above methods for table rows, for each W sweep integer multiples of 1/.5/.25 degree over closed window; compare E,S and common coordinates, retain branch minus; no runtime model dependency. All numbers below independently computed, rounded for specification to sufficient digits; reference tolerance in §2.6 applies. Exact zeros are analytic, numerical reference may have tiny residual. No executable file in public branch in Phase A.

| Fixture / all effective inputs (other fixed constants §2) | Query | Independent expected (SI unless degrees specified) | Expected runtime status |
|---|---|---|---|
| W-F01 a=.100,W1,H=10 | q=0 | P=(.060,0), s=e=0 | valid |
| W-F02 same | q=10 | P=(.0472592836546176,.009230106688183593), s=.01573063708921607,e=−.000260344456682564 | valid |
| W-F03 a=.100,W1,H=20 | q=20 | s=.02882614240606418,e=−.001621142317465932 | valid |
| W-F04 same | q=−20 | s=−.04917055880578135,e=.00862392382942275 | valid |
| W-F05 a=.100,W2,H=15 | q=15 | s=.02383478740075952,e=−.000502523792265732 | valid |
| W-F06 a=.080,W2,H=10 | q=10 | s=.01310208962448422,e=−.0001311217023474582 | valid |
| W-F07 a=.120,W1,H=15 | q=15 | s=.02706509212694655,e=−.000925023373000506 | valid |
| P-F01 c=.100 | q=0 | Q=(.072,0), e=0 | valid |
| P-F02 c=.100 | q=60 | Q=(.072,.04156921938165306), e=0 | valid |
| P-F03 c=.100 | q=−60 | Q=(.072,−.04156921938165306), e=0 | valid |
| P-F04 c=.090 | q=45 | Q=(.080,.0331370849898476), e=0 | valid |
| P-F05 c=.110 | q=−30 | Q=(.06545454545454545,−.01753849259549167), e=0 | valid |
| P-F06 c=.120 | q=0 | U=V=(.150,0), h=0; branch limit Q=(.060,0) only, actual Q not uniquely constrained | underdetermined |
| P-F07 c=.100 | q=±90 | Q=(.072,±.072), S=.144 over full window, e=0 | valid |
| P-F08 c=.080 | abs(q)=82.81924421854172° exact analytic event | rho=.120, P=Q=(.09,.079372539331937718) for positive event; U=(.030470595501046712,.146872539331937718), V=(.149529404498953288,.011872539331937718); negative event reflected with U/V relabelled | event-limited |
| P-F09 c=.130 | abs(q)=45.23972989608085° exact analytic event | rho=.240, U=V=(.138461538461538462,.0576923076923076923) for positive event; Q not uniquely constrained; branch limit Q=(.055384615384615385,.023076923076923077) not a current pose; abs(q) below event geometric gap | underdetermined at event / infeasible at q=0 |
| T-F01 ell=.100 | q=30 | x=.1732050807568877,y=.050,ratio=−.8660254037844386 | valid |
| T-F02 same | q=10 | x=.1969615506024416,y=.01736481776669303,ratio=−2.835640909808855 | valid |
| T-F03 same | q=5 | x=.1992389396183491,y=.008715574274765817,ratio=−5.715026151380672 | valid |
| T-F04 same | q=0 | x=.200,y=0, ratio null | event-limited |
| T-F05 ell=.120 | q=20 | x=.225526228988618,y=.04104241719908025,ratio=−1.373738709727311 | valid |
| T-F06 ell=.080 | q=−15 | x=.1545481322062509,y=−.02070552360820166,ratio=+1.866025403784439 | valid |
| T-F07 ell=.100 | q=60 | x=.100,y=.08660254037844386,ratio=−.2886751345948129 | valid |
| S-F01 t=1.5,L=3,left | 45° | outer 33.69006752597979°, R=3.75 | valid |
| S-F02 t=1.2,L=2.4,right | 30° | outer 24.13326121045605°, R=4.756921938165306, I positive x | valid |
| S-F03 t=1.6,L=2.8,left | 40° | outer 29.56001603538291°, R=4.136910059263788 | valid |
| S-F04 t=2,L=2,left | 60° | outer 32.3736591270387°, R=2.154700538379252 | valid |
| S-F05 t=1.5,L=3,left | 1° | outer .9913497125361977°, R=172.6198848922783 | valid |

W sampled refinements actually executed: grids 1°, .5°, .25° gave identical displayed values below (all include endpoints; not a proof of global maximum).

| a,shape,H | E (m) | S (m) |
|---|---|---|
| .100,W1,10° | .000535492964800328 | .03571938196810728 |
| .100,W1,20° | .00862392382942275 | .07799670121184553 |
| .100,W2,15° | .0008844122036316137 | .05265382893579639 |
| .120,W1,15° | .002879836088539504 | .06639897771553842 |
| .080,W2,10° | .0001929104555613063 | .02801087211785029 |

Actual independent lattice check W: 18 geometry combinations ×41 integer offsets −20…20 =738 positions, maximum length residual 3.8894e−62 m at 60-digit precision; P: 21 crank radii 90–110 mm ×181 integer angles =3801 regular positions, max six cell-length residual 7.7788e−62 m. These are high-precision oracle arithmetic checks, not binary64 or physical-device accuracy. Steering five nonzero reference residuals ≤3.89e−62 dimensionless. Toggle independent calculations include mirror and alignment. Analytic derivations establish steering zero and equal-angle intercept difference; no runtime status verified. Source graphical velocity example privately cross-checked using actual figure dimensions, branch and relative-velocity equations; retain only approximate conceptual relevance, not an M07 numeric fixture. No original source answer copied.

### 5.2 Pending qualification fixtures and properties

Expected values/statuses derived from equations, not executed production tests:
- W reject off-grid a=.101, H=12°, shape unknown, q=21° with H20; compare W-F01/02/03 closure and tangent at centre, owner adapter branch, scale all lengths by 1.2 at fixed shape and q gives 1.2s,1.2e and unchanged E/S; verify exact analytic envelope endpoints, all lattice combinations and quarter-degree common queries. Compare independent reference at random continuous offsets, no hidden branch.
- P c=.060 no regular run, c=.059 invalid; c=.080,q=90 unsupported inner branch, q=0 valid; c=.130,q=0 infeasible, exact event via formula not rounded degree, regular q=60 and both sides; c=.120,q=0 upper tangent underdetermined, q=±1e−11 guard, ±1e−6 regular; c=.080 at collapse event and one-sided near-event guard. Check all integer c 60–130 and analytic interval classification, positivity, exact reflection, |U−P| etc, zero ideal line residual and grid convergence. P-F08/09 event angles and limiting anchors recomputed independently at 60 digits; status is theoretical requirement, no production claim. Exact event/guard numerical stability adversarial test BLOCKED.
- T q=0 ratio singular, ±1e−11 guard, ±1e−6 regular and opposite signs, ±60 ends; ell=.049 invalid; q=61 invalid. Scale lengths only: ratio unchanged, x,y scale. Virtual-work residual and independent finite-difference derivatives on regular domain; near-zero conditioning and missing-ratio CSV reparse. No actual force or energy simulation.
- S δ_i=0 exact angles zero, finite centre/radii undefined, rS zero; δ_i=−1 invalid; t=.7,L=0 invalid; δ_i=1e−11 rad guard centre only; mirror left/right same magnitudes and reflected I; at fixed t/L ratio unchanged if dimensions scale; equal-angle gap t at nonzero; check normals intersect I and monotonic outer<inner across full positive domain, no offscreen overflow. All mode schemas reject missing/unknown keys, NaN, infinities, unsupported versions and malformed cursor.

### 5.3 Traceability, browser and source gates

| Objective | Concept/figure | Activity | Worked/practice | Independent assessment | Fixtures |
|---|---|---|---|---|---|
| LO1 | W01/F01 | A001 | P001/P002 | P009 | W-F01…07, refinement table |
| LO2 | E01/F02 | A002 | P003/P004 | P010 | P-F01…09 |
| LO3 | T01/F03 | A003 | P005/P006 | P011 | T-F01…07 |
| LO4 | S01/F04 | A004 | P007/P008 | P012 | S-F01…05 |

Browser obligations (not executed): first guided entry all four modes valid/paused; exact case link and back preserving answer; input invalid edit/recovery, no stale grading/export; W trace/diagram/table cursor match including signed error; P gap/collapse/tangent and recovery; toggle ratio null at event, no connecting across singularity; steering straight and distant centre with text alternative; A/B capture identity and visible assumptions; keyboard-only select/step/entry/reveal/save, reduced motion, screen reader; mobile 320/390 and master desktop widths/zoom both themes, plot/table overflow and focus; save/reload/export/reparse including undefined values, actual grid/version and distinct captures, import revalidation; no answers leaked in initial assessment, no score for visiting. Full U10/Q1/Q2/D2 and shared cumulative tests apply, not repeated here. Source rights and full external reading remain BLOCKED; private source locator/answer review must be supplied to independent reviewer under permission; source-specific numeric reproduction not required for selected original examples. No approved syllabus or faculty signoff.

## 6. Implementation and readiness

Phase A changes only this SSOT on isolated content/m07. Phase B only after explicit scope acceptance: draft/content.md (versioned exact blocks extracted without second normative contract), optional pure-data draft/fixtures.json, original cleared figures in assets and permitted reference locators. No runtime TS/JS, executable tests, shared files or registry in either editorial phase. Later T2 after Q3/Q4 predecessor gates: topic.ts, lesson.ts, model.ts (M07 derived path/error, inverse cell, toggle, ideal steering) with approved M03 model import only for Watt; Lab.tsx, Figures.tsx if justified, topic assets/reference and tests (independent oracle and fixtures). Proposed model interfaces S2 validate/solve/query, no version lock or API approved. Shared controls/workspace/plots/evidence use approved contracts; no shared contract change proposed. If M03 does not expose compatible pure geometry, coordinator approves upstream change before M07 integration; never duplicate solver. No independent reviewer approval inferred from author calculation.

| Gate | Status | Evidence / blocker |
|---|---|---|
| Topic SSOT / independent science review | BLOCKED | Phase A candidate authored; independent 60-digit calculation evidence recorded; owner scope and independent faculty/science review pending; adversarial numerical edge checks and dependency approval outstanding |
| Source/rights and faculty content review | BLOCKED | Relevant supplied material inspected privately; exact source locator/hashes not public; full external retrieval unavailable, rights/syllabus/reviewer and extension selection pending |
| Scientific and content tests | BLOCKED | No production implementation or test execution; reference computations only; all required additional fixtures and analytic/edge tests pending |
| Integrated browser/UX/accessibility | BLOCKED | No runtime or browser test; U10/Q1 pending |
| Performance/security/export | BLOCKED | No measured device, export, host, lock or security qualification; final original content license not approved |
| Candidate approval/release smoke | BLOCKED | No manifest, release artifact, approval, CI, evaluation/public smoke, deployment or rollback target for M07 |
| Optional 3D-specific tests | NA proposed | 2d-only pending owner policy acceptance; 2D/device gates remain binding |
| Learner graphical construction scoring | NA proposed | No graphical construction objective; numerical exact query and diagram accessibility required |

Master approval reference above; exact topic commit is the branch commit containing this file (record externally, not self-referential). No approved topic/model/content/lock version, reviewer, release CI, checksum or URL. M01 F05 and predecessor topic sequencing remain binding. Do not merge, publish, dispatch Actions or begin Phase B/T2 from this authoring checkpoint. Coordinator must approve scope, source handling, dependency edges, geometry bounds, numerical tolerances, content and 2D policy before further work.

## Central academic review hardening (4 December 2026)

This review increment is a draft, not an approval or a new production gate. Original author branch and reference evidence remain intact; central numerical spot-checks and their limitations are recorded in [review ledger](../../docs/MECHANISMS_REVIEW.md). Only accepted topic/model versions may be used in future T2. Reference calculations performed by an author or central AI are not independent faculty signoff. Any observation of an invalid or unsupported case records diagnostic status only, not a valid scientific pose or earned numerical credit. During Phase B keep a concise learner-facing path with advanced proof and edge cases optional, preserve exact problem IDs/keys, use only original cleared diagrams, and keep answer overlays unavailable until explicit reveal. Owner review, independent scientific/faculty reviewer, rights/syllabus disposition and applicable Q4 gates remain BLOCKED.
**M07 — boundaries, identifiers and dependency.** The four assessment problem IDs are now M07-P009–P012 (formerly draft Q001–Q004 respectively); all learner objective and traceability references must use the new P IDs. These are preapproval corrections with no runtime records to migrate. Watt calls only the approved M03 owner with the declared branch and lattice lengths; recompute its window regularity against the accepted owner API. Sampled E/S is not a certified continuous supremum; preserve sample count and exact endpoint inclusion in evidence. Peaucellier upper tangent U=V gives a nonunique Q (do not display the regular-limit Q as current), whereas P=Q has an isolated pose with singular constraint Jacobian; these require different status/availability. Toggle alignment has valid geometry but undefined force ratio; no physical load claim. Ackermann target is ideal geometry, not a solved physical steering trapezoid. Retain per-mode distinct fixtures, exact event queries and adversarial near-event checks. All four models are proposed scope, not an approved enrichment syllabus.
