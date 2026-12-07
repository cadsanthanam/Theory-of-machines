# K01 — Relative velocity: four-bar

Revision: 0.2-phase-A-draft | Status: draft, scope review requested; T0 BLOCKED | Master v0.9.1 blob 92fafb302df890c631cbe05f70ec4aeeccde919b | K0 baseline e80017572d79aa7cd6e55c9cc180c2998b7f9f22 | Reviewer: pending

Sole topic specification. Original supplementary academic proposal, not an approved syllabus, model contract, lesson or release. Q3a does not apply. No runtime work authorized. Phase B requires explicit scope acceptance.

## 1. Learning scope and sources

Family Kinematics; proposed core/R1, 40–50 min (planning estimate, pilot pending). Learning prerequisite M03 four-bar position and assembly, or approved equivalent refresher: a rigid link preserves distance; four revolute joints connect ground OD, input OA, coupler AB and output DB; one ordinary independent input determines a branch-specific pose. Read a Cartesian vector, convert mm to m and rpm to rad/s, and distinguish angular speed from angular velocity. M03 remains sole position owner. No claim of full syllabus coverage.

Application: a four-bar actuator moves an inspection head on a rigid coupler; given the same motor speed, why might the head move in an unexpected direction or the output arm momentarily stop? Transfer to an unfamiliar linkage with the same constraints, not memorized arrow directions.

| Objective | Observable performance | Guided activity / worked / unseen |
|---|---|---|
| LO1 | Determine absolute and relative velocity vectors and signed angular velocities at a specified regular pose | K01-A001 / K01-P001 / K01-P003 |
| LO2 | Construct a scaled velocity polygon from a known vector and two perpendicular constraints; measure and infer angular sense | K01-A002 / K01-P001 / K01-P004 |
| LO3 | Compute velocity of a fixed offset coupler point and predict sign reversal, zero drive and instantaneous output stop | K01-A003 / K01-P002 / K01-P005 |
| LO4 | Distinguish a regular dead point from a singular, nonunique or invalid configuration; justify why a result must be withheld | K01-A004 / K01-P002 / K01-P006 |

Exclude acceleration, instantaneous-centre method, sliding/compound linkages, force transmission, rubbing-speed assessment, and continuous-length models. Relative angular velocity between links may be explained as signed rate difference, not a new contact model. K05 may consume a future approved K01 derivative interface; K04/K03 require independent scope review. No reverse edges.

Source intake: original notes accessible; relevant printed and handwritten velocity constructions, mixed acceleration/velocity problems, assessment items and figures inspected privately. The coordinator's private ledger was not available for reconciliation. T0 remains BLOCKED: source coverage/rights and numerical discrepancy disposition require coordinator reconciliation; ambiguous figures and out-of-domain historical cases not adopted. All examples below are newly authored supplementary cases; no original notes text, figures, specific source locators or source numerical answers included. No assumed copyright licence. Supplemental academic references for independently authored rigid-body theory (bibliographic links only; no reproduced prose/figures): Jacob Moore, Mechanics Map, 2nd ed., §12.6 Relative Motion Analysis, https://eng.libretexts.org/Bookshelves/Mechanical_Engineering/Mechanics_Map_(Moore_2nd_Edition)/12%3A_Rigid_Body_Kinematics/12.06%3A_Relative_Motion_Analysis ; Peter Steeneken, Introductory Dynamics, §9.3 Velocities in a rigid body, https://eng.libretexts.org/Bookshelves/Mechanical_Engineering/Introductory_Dynamics%3A_2D_Kinematics_and_Kinetics_of_Point_Masses_and_Rigid_Bodies_(Steeneken)/03%3A_Rigid_Body_Dynamics/09%3A_Kinematics_of_Rigid_Bodies/9.03%3A_Velocities_in_a_rigid_body . Reviewer must confirm attribution, pedagogical fit and publication rights. The additional conditioning, offset-point and independent construction criteria are original proposals, not claimed source coverage.

## 2. Scientific model

### 2.1 Identity and dependency

Proposed model K01-planar-four-bar-velocity-exact, 0.1.0-draft, schemaVersion 1, convention planar-ccw-x-right-y-up; content 0.2.0-draft. Exact ideal instantaneous rigid-body derivatives, finite numerical precision. M03 candidate dependency at read-only P3B 66454d5b011fceafbea8fbb21c6372f9d06bf74d: model M03-planar-four-bar-exact 1.3.0-draft, model.ts blob f9fdd81fa8ad122f8f1da9c8f91553ed432b587f, domain.ts blob 0a24cdbd10031ffc6ac44de5081aa5d98fc5430b, owner SSOT blob fb01a8dbaa1ad427b377e02f3f9f25982b11f976. Observed public exports fourBarSnapshot, createFourBarRun, verifyFourBarRun, fourBarModel.query. Owner query provides thetaRad, branch, O,D,A,B,P, phiRad, psiRad, muRad, signedMuRad, acuteMuRad and closureResidualM; run data supplies roles, jointIndices and domain. No instantaneous derivatives currently supplied. Candidate only; approval, dependency installation and native integration blocked. No second pose solver, continuous adapter, source rescaling, cached historical pose used as current, or import of private M03 internals.

Ground O=(0,0), D=(g,0); x right, y up, z out; CCW positive. Link role numbers 2=input, 3=coupler, 4=output (not necessarily permanent M03 indices); use actual owner roles/jointIndices. theta=angle OA, phi=angle AB, psi=angle DB. Branch is sign of cross(D−A,B−A), not a universal open/crossed label. Crossing of segments is not a joint. Assume rigid planar links, ideal pin joints, stationary ground, prescribed signed instantaneous input angular rate; no contact, collision, clearance, elastic or inertial effects. No requirement that input rate stays constant in real operation; any animation assumes locally prescribed constant input only, not dynamic prediction.

### 2.2 Inputs, controls and defaults

All keys validated strictly before hashing; no extra keys, nonfinite values, coercion or implicit rounding. Proposed K01 parametersSI contains the complete canonical M03 parameters (nested ownerParametersSI) plus omega2RadPerS. Owner snapshot reconstructed via fourBarSnapshot and verified; version/solver identity part of K01 snapshot solverConfig. Owner run ID derived, not arbitrary learner input. Defaults deliberately original teaching fixture F01+, not M03 default.

| Key / control | Unit, admissible range and step | Default |
|---|---|---|
| ownerParametersSI.lengthsSI | connected cyclic L1–L4, 10–300 mm integer inclusive; SI m, owner canonical representation halo only | [0.160,0.050,0.130,0.090] |
| groundIndex | 1–4 integer select | 1 |
| inputIndex | adjacent cyclic index only, 1–4 integer select | 2 |
| branch | +1 or −1 exactly | +1 |
| couplerU | −1..2, 0.05 step, dimensionless | 0.40 |
| couplerV | −1..1, 0.05 step, dimensionless | 0.20 |
| omega2RadPerS | −100..100 rad/s inclusive, 0.1 step; zero permitted, explicit signed exact input and CW/CCW label; rpm conversion informative (N=60 omega/2pi), not additional independently editable input | +4 |
| cursor theta | owner [0,2pi] inclusive, exact radians; degree slider 1°, numeric 0.1°; exact owner events selectable, no snap from typed near angle | 60° |
| geometry drawing scale | display-only Fit or zoom/pan; equal aspect, mm labels | Fit |
| velocity scale s | 0.0001..10 m/s per drawing mm, positive finite; selectable decade/2/5 steps, exact decimal within range; display-only construction identity, changing scale after construction requires explicit rescale with same physical coordinates or reset | 0.005 |
| layer | space dimensions, construction lines, vectors, point P, advanced residuals | dimensions and P visible; answers hidden until requested |
| sweep sample | 1° default; 0.5° refinement optional; query exact cursor regardless grid | 1° |
| play rate | 0.25,0.5,1,2 display multiplier if connected intervals approved | 1, paused; disabled with reason pending certified derivative intervals |

For K01 omega grid canonicalize k=round(10 omega) only if |10 omega−k|≤1e−9 and k within ±1000; normalize −0. Candidate cross-field bounds inherit strict M03 lattice validation/closure and adjacent driver. Owner input edits are atomic; selecting a different ground invalidates incompatible input selection until explicit adjacent choice, no silent role substitution. Guided mode locks lengths/roles; exposes branch, input angle and rate when appropriate; offset task exposes u,v,rate only. Explore exposes all supported parameters. Cursor not in snapshot. Display scale never changes physics. Proposed solverConfig exact owner modelId/version/schema/solverConfig, conditioning policy ID and base sample step; reject unsupported configurations, no editable numerical tolerance.

### 2.3 Signed derivation

Define J(x,y)=(-y,x), cross(p,q)=p_x q_y−p_y q_x, dot(p,q)=p_x q_x+p_y q_y. Let p=A−O, r=B−A, q=B−D, lengths a=|p|, b=|r|, c=|q| in metres. For a rotating rigid displacement x(t) of fixed length, x·xdot=0, hence xdot=omega Jx (differentiate x=L(cos angle,sin angle)). Ground velocities zero. Differentiating loop p+r−q−(D−O)=0 gives:

```text
vA=omega2 Jp
vB=vA+omega3 Jr=omega4 Jq
[ -r_y   q_y ] [omega3] = [-vA_x]
[  r_x  -q_x ] [omega4]   [-vA_y]
Delta = -cross(r,q)
omega3 = -dot(vA,q)/cross(r,q)
omega4 = -dot(vA,r)/cross(r,q)
vBA = omega3 Jr
vB = omega4 Jq
```

Cramer's rule gives the dot-product numerators above (not cross products): det(−vA,−Jq)=dot(vA,q), det(Jr,−vA)=dot(vA,r). The determinant has m² units and each numerator m²/s, so rates rad/s. Equivalent implementation solves the column-normalized system [Jr/b, −Jq/c] times [b omega3, c omega4] = −vA, then divides by positive b,c. A negative signed result means CW; do not infer it from speed or arrow location alone. From a vector diagram recover omega3=cross(r,vB−vA)/b², omega4=cross(q,vB)/c². Relative angular rates between links are omega3−omega2 and omega4−omega3, if displayed as derived signed quantities; not absolute rates.

Owner point P=A+u r+v Jr, where u,v dimensionless fixed coupler coordinates (local perpendicular distance v b). Differentiate at fixed u,v:
```text
vP=vA+omega3 J(P−A)
   =vA+u(vB−vA)+v J(vB−vA)
```
The second term alone only works when v=0. For pure translation omega3=0 all coupler points have equal velocity; a fixed point at A or B reproduces that joint's velocity. Changing u,v selects a different material point, not a sliding point during a run. Speed=norm(vector); direction=atan2(y,x), principal [−pi,pi), not defined for zero. Rotation rate signs are independent of which branch is selected.

Checks: vector closure Rv=|vA+omega3 Jr−omega4 Jq|; three length rates E2=dot(p,vA)/a, E3=dot(r,vB−vA)/b, E4=dot(q,vB)/c (m/s). Check both representations of vB and both formulas for vP. For regular admitted poses require all finite, actual M03 closure residual ≤1e−9 max(g,a,b,c), branch and supplied P consistent; no position repair. Let V=max(1e−9 m/s, |vA|,|vBA|,|vB|,|vP|); require Rv and each absolute E ≤1e−12 m/s +1e−9 V. Failure nonconverged; residual small does not prove accurate forward solution near singularity.

### 2.4 Conditioning and events

Use chi=|cross(r,q)|/(bc), dimensionless, C=|dot(r,q)|/(bc). Column-normalized matrix singular values sqrt(1+C), sqrt(1−C); kappa2=(1+C)/chi (stable evaluation, infinity at chi=0). A proposed deliberately conservative derivative guard chi>0.02 implies kappa<100; reject chi≤0.02 including equality. This is an educational numerical policy, not a mechanical safety limit. Verify the owner geometry, finite values and normalized identity chi²+C²≈1 (absolute 1e−8), cross sign matches owner branch. At guard ambiguity (within 1e−9 of 0.02) withhold derivative as unsupported until a certified predicate is accepted; no guard relaxation to match source examples. Independent high-precision boundary tests needed before approval. Conditioning does not depend on drive magnitude: zero input cannot resolve an underdetermined mechanism. At regular output dead point OA parallel AB, dot(vA,r)=0 and omega4=0 from the numerator, but determinant can be nonzero. At regular instant of pure coupler translation, omega3=0. Neither is an event merely because a rate vanishes.

| Dispatch after complete validation | Result / learner text |
|---|---|
| missing, malformed, wrong lattice/roles/version/cursor | invalid-input; Check the highlighted input and allowed range. |
| owner infeasible | infeasible; These links cannot meet at this angle. |
| owner coincident equal-radius event | underdetermined; This angle does not determine a unique position or velocity. |
| exact owner tangent, unique pose | show owner pose only, K01 singular; Links are aligned. This input does not determine unique angular rates. |
| owner near event singular | singular; Too close to an aligned configuration for reliable velocities. |
| owner unsupported or nonconverged | propagate; No reliable current result; choose another angle or reset. |
| valid owner pose but derivative guard rejected | singular with derivative-only diagnostic (or unsupported in uncertainty band); Velocity calculation is too sensitive here. Move away from alignment. |
| regular chi admitted | valid; solve once; zero drive produces exact zero vectors/rates, directions N/A; regular dead point stays valid |
| residual/nonfinite/inconsistent owner provenance | nonconverged or invalid-input as appropriate; Calculation failed its check; reset or change the input. |

Mathematically a rank-one tangent system can be inconsistent for a prescribed drive or have infinitely many solutions if compatible; never choose minimum-norm rates, zero or a one-sided limit. A finite tangent position is not a derivative certificate. No implicit branch switching or interpolation over gaps. Known ground/input quantities can be labelled partial context, never a complete successful derivative. Exact zero (e.g. prescribed zero drive) distinct from small numerical result: keep full SI values, classify direction as not resolvable for |v|≤1e−12+1e−9 V, display near zero rather than falsely exact zero unless established analytically.

### 2.5 Outputs and sampling

| Output | Definition, units and display |
|---|---|
| owner query/roles/domain | exact supplied pose and provenance; geometry mm 2 decimals, angles degrees 2 decimals; actual full precision in exact accessible data/export |
| vA,vBA,vB,vP, vO,vD | signed x,y m/s, speeds m/s (4 decimals default), directions degrees (1 decimal or N/A), ground zero |
| omega2,omega3,omega4 | signed rad/s (4 decimals), absolute speed and CW/CCW/stationary text; relative rates optional advanced as defined |
| chi, kappa2, Delta | dimensionless chi/kappa and signed m² determinant; 4 significant digits, not defined when pose unavailable |
| Rv,E2,E3,E4, point residual | m/s, full precision in details, scientific notation; all per-quantity S2 validity |
| status/diagnostics, owner event and cursor | typed outcome, exact owner angle/branch and source run identity, no numeric fabricated on failure |

One exact point query per cursor using the owner API, then fixed-work 2×2 derivative and checks. No iterations in regular derivative. Swept result proposes owner regular intervals intersected with derivative-safe components; use analytical relation cos(mu)=(b²+c²−d²)/(2bc), chi²=1−cos²(mu); for guard t=0.02 obtain allowed d² strictly between b²+c²±2bc sqrt(1−t²), then use d² monotonic over half-turn to derive bounds, reflect, intersect owner intervals, and exclude the uncertainty band using outward bounds and exact represented endpoints. This is a candidate algorithm, not a certified interval implementation. Coordinator must approve public owner-domain access and certified comparisons before continuous playback or connecting plot segments; if unavailable use discrete exact queries only, no claimed connected interval or autoplay. Candidate root isolation ≤64 bisections per monotone half-interval endpoint with directed/enclosed comparisons and fail unsupported if not resolved; no guessed boundary or widening. Preserve exact M03 event angles separately as markers; derivative threshold crossings are numerical guard boundaries, not physical events. Include 0 and 2pi where admissible and separately identify seam equivalence. Never infer connectedness from grid samples. At most 721 uniform samples (0.5°), plus ≤32 unique certified event/interval markers per run (otherwise unsupported); query each exactly and store status. 1° vs 0.5° at shared coordinates must agree at stated S4 tolerances; grid adds detail, not new physics. No interpolation for numeric reading/assessment; no line across any uncertified interval. Plots: omega3 and omega4 vs theta (rad/s), optionally speeds |vB|,|vP| vs theta (m/s) separate axes, branch fixed. Exact cursor readout independent of plotted grid. Sample gaps have reason. No time axis unless constant-rate interval accepted; physical t increment theta/omega2 only within connected regular branch, zero drive pauses, negative rate reverses cursor. Step ±1° or exact typed coordinate; at boundary stop, no bounce. After parameter edit choose closest certified regular coordinate on same branch (tie lower theta); if intervals not certified leave requested cursor and show invalid rather than silently seek. Query failure blocks current construction and grade/export. Reset to F01+ paused. A/B immutable compare only same convention/roles and compatible cursor/units; report changed parameters explicitly.

## 3. Six canonical sections

### Introduction (intro)
A small inspection head is fixed to a four-bar coupler. Its motor turns steadily, but the head need not move steadily. Predict whether its speed can equal the crank-pin speed and whether an output arm can stop while the motor is still turning. Identify fixed O,D and moving A,B; revisit vector components, radians and signed rotation. Outcomes LO1–LO4 above. Start at the paused regular teaching case.

### Concepts (concepts)
C01 Ground and moving points: the velocity pole represents every stationary point; configuration lengths in mm are not velocity lengths. C02 Relative motion: the relative velocity of two points on one rigid link is perpendicular to the joining segment; the absolute velocity of B is not generally perpendicular to AB. C03 Two constraints: draw the line from a perpendicular to AB and the line through the pole perpendicular to DB; both are unoriented infinite lines until intersected. C04 Signed rates: use cross products or transfer the relative vector to its actual joint; CW is negative. C05 Coupler point: rotate the relative velocity through the same right-angle mapping as the local offset; an off-axis point is not linear interpolation alone. C06 Boundaries: distinguish a zero result, an unreachable pose and a rank-deficient pair of construction lines. Predict the effect of changing omega2 sign while holding pose fixed. Diagrams K01-D01 (original schematic O,A,B,D,P with labeled p,r,q and u,v), D02 (velocity pole o=d; a,b,p, two dashed constraint lines and arrowheads), D03 (regular stop vs parallel-line event). Figures specified here, original assets only after Phase B approval. Accessible descriptions include vector endpoints, labels and perpendicular relationships.

### Experiment (experiment)
All guided tasks use the exact F fixtures below; no invented measured data. Prediction before comparison, observation explicitly saved, explanation required, retry permitted.

| ID | Student task and starting state | Actions, evidence, feedback and transfer |
|---|---|---|
| K01-A001 LO1 | F01+, predict signs and direction of vB. | Calculate vA, solve signed system; compare with actual result after check. Record components and rates at 60°. If sign wrong revisit J and the directed vector DB. Transfer to F01−. |
| K01-A002 LO2 | F04+ at scale 0.005, predict which directions are known. | Construct in §4 sequence, measure arrows, infer rates; compare only on request. Save geometry/scale and signed result; pass only geometric criteria, retry offending step. Transfer to F01−, using 0.002 scale to resolve smaller relative arrow. |
| K01-A003 LO3 | F01+, u=.4,v=.2; predict offset point motion under reversal. | Construct/compute vP; change v to zero or choose A/B endpoints, then reverse drive. Record two immutable captures and explain same pose, reversed vectors. Compare F05 with nonzero input and stopped output; distinguish true zero from unknown. |
| K01-A004 LO4 | F05 regular stopped output versus F06 exact tangent, F07 coincidence and F09 near event. | Predict validity before selecting each preset, inspect diagnostics/conditioning, explain zero numerator vs determinant. Record valid and invalid observations separately; no invented rates. Retry by choosing a regular angle. Transfer to inner tangent. |

### Solve (solve)
P001 worked analytic and graphical (F04+): given 200/100/75/125 mm in ground/input/coupler/output order, theta=0°, branch +, omega2=2, u=.4,v=.2. Owner geometry A=(.1,0), B=(.1,.075), D=(.2,0) m. Compute vA=(0,.2). First component −.075 omega3+.075 omega4=0; second 0 omega3+.1 omega4=−.2; hence both −2 rad/s, CW. vBA=(.15,0), vB=(.15,.2), speed .25. On velocity paper choose 1 mm=.005 m/s; a=(0,40), line through a horizontal (perpendicular to AB); line through pole perpendicular to DB has direction (0.075,0.1). Intersection b=(30,40) mm. Measure ob=50 mm and ab=30 mm, verify 0.25 and 0.15 m/s; infer CW from cross products. Explain why ob is not perpendicular to AB. Hint order: pole and known arrow; identify normals; component equation; final reveal. Exact case link F04+ (no runtime link until implementation).

P002 worked point and regular stop (F05): g/a/b/c=75/40/60/125 mm, theta=90°, branch +, omega2=3, u=.4,v=.2. A=(0,.04), B=(0,.1), D=(.075,0), P=(−.012,.064) m. vA=(−.12,0); r vertical, q=(-.075,.1); equation gives omega3=−2 and omega4=0. vB=(0,0), vBA=(.12,0). vP=vA+(.048,.024)=(−.072,.024) m/s. chi=.6, kappa=3, so a regular stop, not a singularity. At scale .005, a=(−24,0), b=pole, p=(−14.4,4.8) drawing mm. Zero vector has no direction. Compare F06: parallel constraint lines cannot determine a unique intersection. Hints: fixed point coordinates, J transformation, numerator versus denominator. Exact F05 link planned.

P003 unseen analytic F01+ (given lengths/pose from owner, omega2=4): solve signed rates and vB independently; answer in §5. P004 unseen construction F01− with scale .002 and same omega; construct a,b and signed rates; key coordinates a=(−86.6025404,50), b=(−65.9591408,63.8437573) drawing mm; answer rates in §5. P005 unseen offset/reversal F01− with u=.4,v=.2 then reverse omega: find vP at both signs; answer first (−.162227864,.119332366) then opposite. P006 unseen diagnostic: F06 and F05 with omega2=0 separately; answer F06 remains singular, F05 all rates zero and valid; justify determinant vs numerator. No generated problems in this phase: fixed validated set avoids unsupported random poses; seeded generator not authorized. Worked and practice cases original, analytical answers independent; graphical acceptance uses §4, not rounded printed source tolerances. Unseen means not exposed in learner UI before attempt; public source inspectable, no secure examination claim.

### Assessment (assessment)
One item at a time, answer fields initially empty, no precomputed target arrow/metric/scale-dependent fit, no solution in help/alt text/CSV before reveal. P003 requires both signed rates and both vB components, P004 actual construction plus signed rates, P005 both vP components for both signs and explanation, P006 status and determinant explanation. Numeric self-study tolerance: component max(0.001 m/s, 0.5% of absolute target), angular max(0.02 rad/s,0.5% of absolute target); signed sense required except true zero, independent of strict runtime tolerance. Reasoning accepted when both ground constraints and rank/zero distinction stated; reject 'motor stops therefore singular'. First feedback identifies incorrect type (unit, relative/absolute, orientation, missing constraint, sign, rank) without target value. Hint 1 principle, hint 2 equation or constraint labels, hint 3 guided next operation; solution reveal requires explicit action and marks attempt assisted, not independent mastery. Retry with blank geometry/answer and new attempt ID; preserve history, do not award independent credit on same previously revealed case for this content version. Independent assessment of LO remains possible through a different reviewed unseen case (additional variant approval required before runtime). No grade from an invalid/stale numerical attempt. P006 is a conceptual status task, not grading nonexistent velocities.

### Summary (summary)
vA=omega2 Jp; vB=vA+omega3 Jr=omega4 Jq; vP=vA+omega3 J(P−A). Velocity magnitude=angular speed×radius only for relative motion around the relevant reference point. Perpendicular constraints determine a regular intersection; signs follow cross products, not picture orientation. Zero input or zero output rate can be valid; alignment/underdetermined pose must not be assigned false zeros. Ideal rigid plane only. Next: four-bar acceleration K05 after approved velocity prerequisite; slider-crank velocity K02 transfers constraints to a slider direction.

## 4. GUI, construction and evidence

Proposed U7 2d-only: planar geometry and vector polygon require faithful equal-aspect 2D, 3D adds no target skill. No 3D assets/dependencies. Common U1–U10 shell, construction-first workspace. Desktop: task, two panels side-by-side (space and velocity sheet), labelled toolbar/measurements, paused cursor and essential inspector; below, exact quantities/optional plot, observation and assumptions. Mobile: task, known quantities, space sketch, velocity sheet, controls, result table and observation in DOM order; fit and local zoom, no page horizontal scroll; 44px targets, native numeric fields, no compulsory dragging. Role labels and distinct patterns supplement colour. Space plot uses owner geometry only, separate mm scale and exact coordinates; velocity sheet logical drawing mm with +y up, screen inversion only. SVG no pixel-based scoring; print scale only calibrated, otherwise label drawing coordinates. Text equivalent includes joint roles, coordinate table, constraint origin and orientation, vector directions and actual learner endpoints; keyboard tool sequence Enter/Tab, arrow/numeric coordinates, explicit confirm/cancel; announce committed actions only.

Construction sequence (actual learner action, not automatic solved diagram):
1. Place/confirm common pole o=d at (0,0) logical mm. Select scale s; enter signed known vector endpoint a=vA/s using ruler or numerical coordinates. Verify magnitude, orientation and arrow from pole.
2. Through learner a choose line perpendicular to r=AB (either orientation); through pole choose line perpendicular to q=DB. Tool may constrain to exact perpendicular only on explicit learner selection of correct link and anchor; no automatic selection, rays not forced before direction known.
3. Choose intersection of the two learner lines and mark b. Draw directed ab and ob. Measure each, multiply drawing length by s, determine CW/CCW via signed cross product and enter rates. No hidden snap to analytic b. Explicit intersection snap uses only learner-defined lines; nearly parallel learner lines give retry feedback, not solver output.
4. For P, select u,v and construct a+u(b−a)+v J(b−a) in drawing units by numeric/vector operations on learner geometry; draw op. Compare only after explicit check/reveal. Undo/redo (max 100 actions per attempt, then ask to reset), reset drawing (new attempt on confirmation), zoom/pan, keyboard numeric anchor and line angle; scale change preserves physical coordinates through explicit rescale or resets with confirmation, log action. Save actual geometry and measured values, not reference overlay.

Scoring proposal: e=1 logical drawing mm, epsilon=s e m/s. Coordinate endpoint errors for a,b,p ≤epsilon each, independent of zoom. Relative vector error ≤2epsilon (endpoint difference), absolute magnitude error ≤epsilon, relative magnitude error ≤2epsilon; closure of learner triangle ≤2epsilon. Anchor errors ≤epsilon, unoriented perpendicularity angle ≤2° (tool angular resolution 1° plus 1° placement allowance), endpoint-to-own-line distance ≤epsilon. For nonzero arrow of exact length L in physical units, require arrow direction error ≤asin(min(1,E/L)) with E=epsilon for absolute, 2epsilon for relative, and cap at 12°; if E/L>sin(12°), require finer scale before assessing direction, not an automatically easy pass. For near-zero mathematically/numerically unresolved direction no angle score; endpoint within epsilon of its anchor and entered zero within stated measurement tolerance, distinguish from undefined. Signed angular rates derived from projected learner vector: error ≤2epsilon/b or epsilon/c respectively plus 0.01 rad/s rounding; sense correct for resolvable nonzero rate, request finer scale if interval spans zero, zero direction N/A. For offset, learner p must meet endpoint tolerance and construction relation from own a,b within (1+2|u|+2|v|)epsilon; require correct offset sign. Exact checked result never modified by learner construction. F04+ scale .005 gives endpoint 0.005 m/s, relative 0.010 m/s, rates tolerances .143333 and .05 rad/s respectively; F01− uses .002: relative direction tolerance asin(.004/.0497111)=4.62°. Future calibration with real learners and accessibility devices required. If scale makes vectors exceed sheet or too short, offer explicit zoom or change scale; no hidden target-based fit during assessment. Use fixed initial logical sheet ±200 mm, pan/expand as needed; no physical clipping. Invalid or stale case freezes previous drawing as historical; restore exact case or start new attempt, do not remap it automatically. Hint/reveal state per item; undo never clears reveal history.

S1/S2/S3: canonical K01 snapshot contains model/schema/convention, canonical owner parameters, omega2, approved solver config including pinned owner version; K01 runId SHA-256 canonical JSON per master. Retain owner snapshot, owner runId, owner code identity, owner roles/domain/query provenance; create/verify via owner API; K01 exact derivative query at cursor with branch and status. Reconstruct verified owner run on import, never trust deserialized run directly. On commit increment request identity, reject late responses; no independent clock. Current result/diagram/assessment/export use same immutable run and exact cursor; display controls not physical inputs. K01 outcome stores owner status separately, not conflated with derivative status. Construction is independent learner evidence, not scientific run data. Separate versioned attempt ID, observation ID, timestamps, task/problem/LO/content versions, runId, owner runId, cursor, branch, scale, actual logical geometry, ordered tool/undo/redo actions, measured rates, submitted answers, hints/reveal chronology, feedback and grading rule version; preserve old attempts on new cursor/parameter change. Capture both runs separately in compare. Save transactional E1, quota 10 MiB, import 5 MiB, case link 2048 encoded chars; no PII, fabricated mastery or imported trusted score. Invalid diagnostic observation is allowed as explicitly labelled conceptual evidence, not a valid velocity run. Export JSON with full SI, all statuses/reasons, exact cursor, grid, code/owner provenance, UTC/app identity, separate observation/attempt; CSV exact coordinate and vectors/rates/residuals with unit headers, status/reason and companion metadata, no DOM reads, proper quoting/injection protection. Print assumptions, actual diagram, learner geometry, results and explanation, not grade certificate. Before reveal in unanswered assessment withhold reference exports and reference selector views; normal explicit lab observation export allowed outside protected assessment context but does not confer mastery. On re-import strict schema/size/version, revalidate and re-solve both owner and K01, compare identity and outputs, re-evaluate applicable learner geometry under matching content/rules; unsupported old version read-only/ungraded; never restore imported progress as independent mastery. Storage failure visible; continue without persistence, export only genuine local data. Reset/undo/navigation/reduced motion per U4/U6. Prior result labelled Previous case while editing; disable current grade and scientific export; invalid fields explain allowed input. Pause on navigation, hidden tab, invalid or event.

## 5. Verification and private source disposition

Independent off-repository calculation actually executed in Python mpmath 60 decimal digits on 7 Dec 2026. Independent circle intersection for offline fixture only, then solve two *length-rate* equations r·vB=r·vA and q·vB=0, recover rates by cross products, compute P velocity; cross-check five-point central difference of B and P using same geometric branch with angle step 1e−12 rad multiplied by signed input rate. No production solver called. For listed regular references residual norms below 1e−59 m/s, derivative difference below 1e−46 m/s for nominal cases; near-tangent high-precision diagnostic below 2e−42 m/s (not an admitted result). These are reference arithmetic results, not binary64 production accuracy. Values below rounded for text; retain full effective inputs and method for reproducibility. Proposed strict runtime component tolerance atol 1e−10 m/s, rtol 1e−8; angular 1e−9 rad/s +1e−8 relative; positions 1e−10 m +1e−8 relative; chi/kappa 1e−9 +1e−8 relative. Apply near guard qualification separately; if strict tolerance fails, investigate and narrow supported domain, do not widen silently. Residuals §2.3. Graphical and assessment tolerances separate §3–4.

All F cases except F00 are proposed M03 lattice inputs; connected order [g,a,b,c], groundIndex=1,inputIndex=2, u=.4,v=.2 unless specified, theta in degrees converted to exact radians (seam/tangent events via owner), omega rad/s, positions m, velocities m/s. Rows sharing F01 use identical geometry unless explicitly changed; vBA=vB−vA, vO=vD=0, speed/direction computed from listed vectors, P=A+u r+v Jr. F00 original starter static only, no live case link. F01+ regular uncrossed, F01− crosses ground/coupler at this pose; these labels describe pose not permanent branch meaning.

| Fixture | Inputs g/a/b/c (mm); theta; omega; branch | Expected vA; vB; vP; omega3,omega4; chi; status |
|---|---|---|
| F00 | 200/100/100sqrt(2)/100; 0; 2; +; supplied A=(.1,0), B=(.2,.1) | (0,.2); (.2,0); (.12,.16); −2,−2; .7071067812; static valid, M03 off-grid rejected |
| F01+ | 160/50/130/90;60;4;+ | (−.17320508075689,.1); (−.12843595090443,−.019192675275984); (−.13145889376071,.061276755860098); −.97940837192943,1.4429116768815; .97782970097029; valid |
| F01− | same, branch − | same vA; (−.13191828164637,.12768751451264); (−.16222786401521,.11933236562716); .38239344655629,−2.0399266022546; same chi; valid |
| F02 | F01+, omega −4 | all F01+ velocities/rates negated; same geometry, chi; valid |
| F03 | F01+, omega 0 | all velocity components and rates zero; direction N/A; valid |
| F04+ | 200/100/75/125;0;2;+ | (0,.2); (.15,.2); (.06,.23); −2,−2; .8; valid |
| F04− | F04+, branch − | (0,.2); (−.15,.2); (−.06,.17); −2,−2; .8; valid |
| F05 | 75/40/60/125;90;3;+ | (−.12,0); (0,0); (−.072,.024); −2,0; .6; valid regular stop |
| F06 | 150/50/100/100;180;3;+ | exact outer tangent; no K01 derivative; singular (owner event-limited pose) |
| F07 | 100/100/100/100;0;3;+ | coincident; underdetermined; no derivative |
| F08 | 200/50/30/40;0;3;+ | chain impossible; infeasible |
| F09 | F06, theta=179.999999° | chi=1.5114994701952e−8, kappa=1.3231893490123e8; derivative rejected singular despite finite high-precision static solution |
| F10 | 300/10/300/100;60;100;+ | (−.86602540378444,.5); (−.68701695626238,−.062851558182358); (−.68185171313914,.31066106623147); −1.9687726036306,6.8988594460097; .97661404863948; valid boundary |
| F11 | 150/50/150/50;0;3;+ | inner tangent singular, no derivative |
| F12 | F01+, theta=300°, branch −, omega −4, v=−.2 | reflect every F01+ vector across x axis, negate all rates; valid |
| F13 | F01+, omega 8 | exactly twice all velocities/rates, same chi; valid |
| F14a/b | F01+, u=v=0 / u=1,v=0 | vP=vA / vP=vB, other outputs same; valid |
| F15 | F01+, permanent inputIndex=4 (role order g/a/b/c=160/90/130/50) | (−.3117691453624,.18); (−.33486346998305,.080237030599153); (−.30105428133049,.13547594731553); −.78770124293904,6.8868432422542; .99997041376351; valid |
| F16 planned | F01 with length 50.5 mm, or inputIndex=3, branch=0, nonfinite rate, rate 100.1, off-grid rate 4.05, cursor outside range, bad version/unknown keys, each individually | invalid-input; no scientific result; native validation not executed |
| F17 planned | F06 exact event with zero drive; F05 zero drive; F06 near event within owner guard; F01 seam 0 vs 360 if regular | singular; valid zeros; owner singular; exact seam parity; runtime not executed |
| F18 planned | guard threshold both sides and equality, physical outside vs numerical inside, uncertainty band, owner endpoint adjacent binary64, both branch signs; fine grid refinement | explicit status per §2.4; certified predicates and runtime evidence pending |

F01+ pose A=(.025,.043301270189222), B=(.14669864858432,.089011651206551), P=(.064537383230264,.085925152313018); F01− B=(.097405829027617,−.064668151050421), P=(.075556215858975,.014594667498888). F04+ P=(.085,.03), F04− P=(.115,−.03), B=(.1,−.075). F00 P=(.12,.06); starter confirmed but 141.421... mm coupler is not lattice. F01+ kappa=1.2368224325786; F04 kappa=2; F05 kappa=3. Independent length-rate calculation includes zero, reversal, reflection, alternate driver, two point endpoints and 2× speed; F06/F07/F08/F11 classified by exact lengths. P006 zero-drive extension follows homogeneous full-rank equations; runtime checks planned. No source problem converted by rescaling or rounding. Static source-style cases outside owner domain remain private for rights disposition and are not executable fixtures.

Graphical planned checks: exact F04+ construction, perturb a,b,p within/outside 1 drawing mm, rotate each constraint by 1° and 3°, reverse arrows despite correct magnitude, wrong anchor, parallel learner lines, small relative vector at coarse scale, zero output pole F05, undo/reveal persistence, zoom independence; F01− graphical key §3. Require actual user geometry, not reference overlay. No browser or scoring test executed.

| LO | Activity / worked / unseen | Fixture and later acceptance |
|---|---|---|
| 1 | A001/P001/P003 | F00,F01±,F04±,F10,F15; signed solver and units |
| 2 | A002/P001/P004 | F04+,F01−,F05; actual graphical grading, keyboard equivalent |
| 3 | A003/P002/P005 | F01±,F02,F03,F05,F12–F14; offset, reversal and zero |
| 4 | A004/P002/P006 | F05–F09,F11,F16–F18; event and invalid statuses |

Future T3 browser: first paused F01+, guided task, actual keyboard-only construction and assessment, mobile 320–390 and desktop U2 sizes, invalid edit then recovery, branch change with stale geometry, no answer leakage via help/export/alt text/scale, exact cursor/plot/table/export identity, share/re-import tampered owner/run/score, save failure and migration, reveal/undo, zero/singular state, accessible diagnostics, both themes, reduced motion, actual browsers/devices per master. Q2 budgets and security applicable; no 3D tests (NA because 2d-only proposed), no acceleration qualification. Private source discrepancy review provisional: printed/graphically measured rates may differ through rounding; missing dimensions cannot be inferred from an uncalibrated figure; partial velocity calculations within compound/acceleration topics handed to their respective owners, not claimed K01 scope. Source-specific details withheld from public branch. Coordinator ledger and publication clearance still required.

## 6. Implementation and readiness

Phase A modifies only this SSOT. After explicit scope acceptance Phase B may author own draft/content.md, optional pure-data draft/fixtures.json, original cleared assets, permissible references, versioned content block links in this SSOT. No code. Later T2 proposed topic.ts, lesson.ts, model.ts (derivative owner), Lab.tsx, original Figures/assets, tests (independent fixtures/oracle, construction/lesson/browser), using approved owner API and shared S2/E1/E2. No duplicate normative documents. Requests to coordinator: approve exact M03 candidate edge and versioned derivative owner/query contract; approve signed rate bounds, derivative guard and certified interval approach (or explicitly constrain to discrete query); common construction tools, scale and evidence extensions; approve U7 2d-only, original learning set and source dispositions. Future K05 must consume K01 not rederive the same velocity; dependency remains proposed. Source intake/rights and T1 scope/faculty/science approval remain separate.

| Gate | Status | Evidence / blocker |
|---|---|---|
| K0 baseline and master identity | PASS | exact ref/parent and blob checked; existing content/k01 at baseline, no open PR found; explicit independent agent lease not externally observable |
| T0 original source/rights | BLOCKED | notes inspected, coordinator private ledger not recovered, unresolved ambiguities/rights |
| independent original reference arithmetic | PASS (limited) | executed independent length-rate and differentiation references above, not native test |
| T1 sole SSOT scope/faculty/science | BLOCKED | draft, coordinator/faculty approval and guard qualification pending |
| T2 scientific/content implementation and tests | BLOCKED | Q3/Q4 predecessor gates, no code |
| T3 browser/UX/device/accessibility | BLOCKED | not executed |
| T3 performance/security/evidence/export | BLOCKED | not executed |
| T4 release | BLOCKED | no CI dispatch, merge, deployment or release |

No approved model/content version, build, CI artifact, production URL, rollback target or release smoke; not applicable at this phase and not fabricated. Stop at Phase A for explicit coordinator decision.
