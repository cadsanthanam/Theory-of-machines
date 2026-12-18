# TOMM — Topic backlog (planning only)

Revision 0.4 | 52 entries carried forward from v0.1 §3 plus M09 (Chapter summary, owner request 18 December 2026, draft); seed for metadata-only navigation scaffold under A3/Q4. No topic is approved or implemented by this list. R1/R2/R3 are priority groups, not batch release gates. N=notes coverage identified, P=prototype, E=extension or missing content; this is a provisional source classification, not a complete source audit. Formal syllabus approval pending. Topics may be added or reprioritized without duplicating the runtime registry.

| ID / title | Source / priority | Interaction and outputs (candidate) | Learner task (candidate) |
|---|---|---|---|
| M01 Links, joints and constrained motion | N/R1 | Identify ground, joints and relative DOF; manipulate joint constraints; classify pairs | Explain why a motion is constrained |
| M02 Mobility and mechanisms | N/R1 | Count links/joints, multiple-joint equivalence, nominal planar mobility, exceptional cases | Compute mobility from unfamiliar diagram |
| M03 Four-bar chain and inversions | N+P/R1 | Link lengths, frame/input/branch, valid angle range, coupler locus, transmission angle | Build a feasible crank-rocker and justify classification |
| M04 Single-slider crank inversions | N/R1 | Frame choice, piston/oscillating cylinder/pump/rotary configurations; stroke | Identify grounded link and trace relative motion |
| M05 Quick-return mechanisms | N/R1 | Crank-slotted lever and Whitworth distinct geometries; travel, cutting/return angles/time ratio | Achieve a specified return ratio and compare both |
| M06 Double-slider inversions | N(partial)+E/R2 | Elliptical trammel, Scotch yoke, Oldham coupling; trajectories and constraints | Predict locus and explain motion conversion |
| M07 Special linkages | E/R3 | Watt, approximate/exact straight-line linkages, toggle and steering geometry | Compare path error and mechanical advantage |
| M08 Mechanism synthesis | E/R3 | Two/three-position guided synthesis, candidate feasibility, workspace | Meet motion specification without singularity |
| M09 Chapter summary: mechanisms at work | New/summary | Chapter map, full plant walk through stations 1 to 8, match the machine to its idea; summarises M01 to M08 tab by tab, no content of its own | Recall each topic's key idea and match each machine to it |
| K01 Relative velocity: four-bar | N/R1 | Scaled space and velocity polygons, analytic vectors, angular velocities | Construct missing vector and calculate output speed |
| K02 Slider-crank velocity | N/R1 | Position, velocity, rod angular speed, rubbing speed, point velocity | Solve source-style piston and pin problem |
| K03 Compound linkage velocity | N/R2 | Six-bar/toggle/offset slider, vector constraints | Construct full polygon with correct direction |
| K04 Instantaneous centres | E/R2 | Kennedy theorem, IC diagram, velocities, infinite centre | Locate centres and cross-check vector method |
| K05 Four-bar acceleration | N/R1 | Normal/tangential vectors, acceleration polygon, angular accelerations | Separate radial and tangential components |
| K06 Slider-crank acceleration | N/R1 | Exact vs approximate motion, constant/nonconstant input speed | Explain acceleration sign and approximation error |
| K07 Coriolis acceleration | N/R2 | Rotating slot, relative sliding, vector direction, 2ω×v | Predict direction for reversal of rotation |
| G01 Gear terminology and ratio | N/R2 | Pitch/base/addendum circles, tooth counts, external/internal mesh, rpm | Select driver/driven sizes for ratio |
| G02 Involute and law of gearing | N/R2 | Generate involute, conjugate mesh, pitch point and common normal | Demonstrate constant signed speed ratio |
| G03 Contact path and sliding | N/R2 | Approach/recess, arc, contact ratio, sliding, multiple tooth pairs | Calculate contact ratio and zero-sliding location |
| G04 Interference and minimum teeth | N/R2 | Pressure angle, teeth, addendum, interference bounds, idealized undercut note | Choose a feasible pair with continuous contact |
| G05 Simple, compound, reverted trains | N/R2 | Shaft topology, signed rpm, integer tooth counts, center constraints | Design target train ratio within tooth limits |
| G06 Epicyclic trains | N/R2 | Sun/ring/carrier, compound variants, tabular method, fixed member | Solve output speed with a specified input and reaction member |
| G07 Spatial gear types | E/R3 | Helical, bevel, worm ratio demonstrations and assumptions | Select appropriate gear family for axes |
| C01 Cam/follower basics | N/R2 | Translating/oscillating, knife-edge/roller/flat, offset, trace point | Distinguish pitch curve and physical profile |
| C02 Follower motion laws | N+E/R2 | Uniform velocity, SHM, uniform acceleration/deceleration, cycloidal; S/V/A/J | Compare peak acceleration and discontinuities |
| C03 Translating cam profiles | N/R2 | Rise/dwell/return, knife/roller/flat envelopes, eccentricity, pressure angle | Construct profile from displacement law |
| C04 Oscillating roller cam | N/R2 | Pivot/arm geometry, angular displacement, roller envelope | Design a prescribed oscillation sequence |
| C05 Cam design constraints | E/R3 | Curvature/undercut, pressure angle, jerk and smoother motion laws | Modify design to reduce peak pressure angle |
| F01 Friction and inclined plane | N/R2 | Force vector, static limit, slipping regime, force angle | Predict impending direction and required effort |
| F02 Power screws and screw jack | N/R2 | Lead, thread friction, torque raise/lower, collar, efficiency, self-locking | Determine whether load back-drives ideal screw |
| F03 Pivot and collar bearings | N/R2 | Uniform pressure/wear assumptions, effective friction radius, torque and power | Compare bearing torque between assumptions |
| F04 Friction clutches | N/R2 | Disc/cone, active faces, pressure/wear, torque, slip energy | Size a clutch for target torque |
| F05 Belt geometry and speed ratio | N/R2 | Open/crossed geometry, wrap, length, slip, direction | Estimate belt length and output speed |
| F06 Belt tension and power | N/R2 | Flat/V-belt, friction, centrifugal tension, initial tension, power limit | Determine feasible power and tension budget |
| F07 Brakes and dynamometers | E/R3 | Block/band braking, self-energizing condition, ideal torque/power measurement | Explain force direction and calculate torque |
| F08 Chain drives | E/R3 | Sprocket geometry, ideal ratio, polygonal motion | Compare speed variation with tooth count |
| D01 Slider-crank forces and torque | N+P/R1 | Gas/inertia/gravity, thrusts, crank effort, torque, reversal speed | Reproduce an independently verified source case |
| D02 Turning moment and energy | N+P/R1 | Torque input segments/harmonics, mean, signed work, cumulative energy | Identify energy extrema and calculate fluctuation |
| D03 Flywheel sizing and speed | N+P/R1 | Inertia, speed extrema, exact/linearized models, stall eligibility | Select inertia for allowable speed fluctuation |
| D04 Multi-cylinder torque | N+P/R2 | Explicit cycle, phase/firing offsets, component and combined curves | Compare single- and multi-cylinder ripple at equal basis |
| D05 Four-stroke idealized torque | N+P/R2 | 720° torque/work strokes, energy and speed | Explain cycle work and power relation |
| D06 Intermittent machines | N/R2 | Punch/rivet/press torque or work pulses, recharge and inertia | Size flywheel from specified duty cycle |
| D07 Rotating mass balance: one plane | N/R2 | Mass-radius phasor polygon, resultant, correction | Balance residual with correction mass and angle |
| D08 Rotating mass balance: two planes | N/R2 | Axial position, force/couple polygons, two correction planes | Achieve force and couple balance |
| D09 Reciprocating mass balance | N/R2 | Primary/secondary force and couple, crank phases, partial balancing | Compare residual harmonics before/after correction |
| D10 Dynamic link forces | E/R3 | Free-body diagrams, inertia force/couple, known masses and joint reactions | Verify Newton–Euler balance |
| D11 Governors | E/R3 | Watt/Porter/Proell or spring-loaded type, equilibrium speed, sensitivity and stability | Distinguish mean-speed regulation from flywheel smoothing |
| D12 Gyroscopic effects | E/R3 | Rotor angular momentum and precession vector, reaction couple | Predict couple direction using right-hand rule |
| V01 Free undamped vibration | N/R2 | Mass/spring or torsional equivalent, initial conditions, response and energy | Calculate natural frequency and test parameter changes |
| V02 Free damped vibration | N/R2 | Underdamped/critical/overdamped, log decrement, decay | Estimate damping from peaks and identify regime |
| V03 Forced vibration and resonance | E/R2 | Harmonic excitation, amplitude/phase response, frequency sweep | Predict resonance shift and transient vs steady response |
| V04 Vibration isolation | E/R3 | Force/base excitation, transmissibility and isolation | Select stiffness/damping for a specified frequency band |
| V05 Two-DOF vibration | E/R3 | Coupled masses, modal frequencies and shapes, absorber | Identify modes and antiresonance |

**Counts:** 53: the 52 original entries (12 first-priority, 29 core-completion candidates, 11 enrichment candidates) plus M09, the Chapter 1 summary (owner request of 18 December 2026; it carries no priority group). Scaffold every entry, then complete M01, M02, M03 in order (retain M03 as existing pilot); K01 and D01 validate graphical and advanced numerical workflows; no public topic may have unavailable required prerequisites unless equivalent refresher is included and approved. D/V share the Dynamics & vibrations family. Exact dependencies and required/core status are set in individual topic SSOTs.
