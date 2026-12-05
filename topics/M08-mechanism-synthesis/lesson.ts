// Explicit role-separated extraction of pinned manuscript. Source spans are 1-based inclusive.
export type Block={kind:'paragraph'|'heading'|'math';text:string;source:readonly number[]}|{kind:'figure';file:string;alt:string;source:readonly number[]}|{kind:'list';items:readonly string[];ordered:boolean;source:readonly number[]}|{kind:'table';rows:readonly (readonly string[])[];source:readonly number[]};
export type Variant={id:string;question:readonly Block[];hints:readonly (readonly Block[])[];solution:readonly Block[]};
export type Problem={id:string;objectives:readonly string[];conditional:boolean;activity:string|null;fixtures:readonly string[];variants:readonly Variant[]};
export type Activity={id:string;objectives:readonly string[];conditional:boolean;body:readonly Block[];feedback:readonly Block[];fixtures:readonly string[]};
export const lesson: {sourceBlob:string;editorialVersion:string;sections:{intro:readonly Block[];concepts:readonly {body:readonly Block[];feedback:readonly Block[];conditional?:boolean}[];tools:readonly Block[];summary:readonly Block[]};activities:readonly Activity[];problems:readonly Problem[];assessmentActivities:readonly {id:string;problems:readonly string[]}[];assetCount:number} = {
  "sourceBlob": "23d6f3852c86b31f1f3655de9b62c0cf1a6f42dc",
  "editorialVersion": "0.4-b04-revised-draft",
  "sections": {
    "intro": [
      {
        "kind": "paragraph",
        "text": "Consider a packaging machine that must transfer a small label plate from a horizontal loading station to an inclined placement station. The designer knows where the plate must start and where it must finish, but does not yet know where to place the fixed pivots or how long the links should be.",
        "source": [
          10,
          10
        ]
      },
      {
        "kind": "paragraph",
        "text": "In mechanism analysis, the dimensions of a linkage are known and we determine its motion. In mechanism synthesis, we work in the opposite direction: prescribe the required motion, then find suitable geometry.",
        "source": [
          12,
          12
        ]
      },
      {
        "kind": "figure",
        "file": "F00-application.svg",
        "alt": "Two required plate poses, with their two labelled material points; the pivots have not been chosen.",
        "source": [
          14,
          14
        ]
      },
      {
        "kind": "paragraph",
        "text": "A pin on the plate must occupy two known positions. Where should we mount the fixed pivot of the link carrying that pin? Can we choose several different locations? What happens when a third required position is added?",
        "source": [
          16,
          16
        ]
      },
      {
        "kind": "heading",
        "text": "Before you begin",
        "source": [
          18,
          18
        ]
      },
      {
        "kind": "paragraph",
        "text": "Imagine a straight bar with a pin at each end. Hold one pin still and turn the bar. The other pin moves along a circle because the bar length cannot change. The stationary pin is the fixed pivot, the other is a moving joint, and the bar is the link.",
        "source": [
          20,
          20
        ]
      },
      {
        "kind": "paragraph",
        "text": "Three elementary geometrical ideas are sufficient for the first part of this lesson:",
        "source": [
          22,
          22
        ]
      },
      {
        "kind": "list",
        "ordered": false,
        "items": [
          "Find a midpoint by averaging the x-coordinates and the y-coordinates separately.",
          "A perpendicular line makes 90° with the original line. The perpendicular bisector passes through its midpoint.",
          "Find the distance between (x₁,y₁) and (x₂,y₂) by Pythagoras: √((x₂−x₁)²+(y₂−y₁)²). For example, the distance from (0,0) to (30,40) is √(30²+40²)=50 mm."
        ],
        "source": [
          24,
          26
        ]
      },
      {
        "kind": "paragraph",
        "text": "Use Cartesian coordinates: positive x to the right and positive y upwards. Positive rotation is counterclockwise (CCW); negative rotation is clockwise (CW). Unless otherwise specified, coordinates and lengths are in millimetres (mm). Divide millimetres by 1000 to obtain metres (m). A drawing scale represents coordinate distance; it need not measure the stated length with a ruler held against a screen.",
        "source": [
          28,
          28
        ]
      },
      {
        "kind": "paragraph",
        "text": "For the supplementary study, recall that a planar four-bar has four rigid links joined by four ideal pin joints, with one link fixed. The input link turns about one fixed pivot, the output link about another, and the coupler joins their moving ends.",
        "source": [
          30,
          30
        ]
      },
      {
        "kind": "heading",
        "text": "Learning outcomes",
        "source": [
          32,
          32
        ]
      },
      {
        "kind": "paragraph",
        "text": "By the end of the static part you should be able to:",
        "source": [
          34,
          34
        ]
      },
      {
        "kind": "list",
        "ordered": false,
        "items": [
          "Distinguish function, path and motion generation, and explain why two positions of a moving pin leave a family of possible fixed pivots.",
          "Construct and calculate fixed pivots for two positions with a selected offset and for three noncollinear positions, and diagnose repeated, collinear and nearly collinear data."
        ],
        "source": [
          36,
          37
        ]
      },
      {
        "kind": "paragraph",
        "text": "In the supplementary four-bar design study, you will also learn to:",
        "source": [
          39,
          39
        ]
      },
      {
        "kind": "list",
        "ordered": false,
        "items": [
          "Find the two fixed pivots and four link lengths for a prescribed pair of moving material points, and distinguish positional fit from continuous motion.",
          "Judge a candidate against a specified order, direction, mounting area and minimum acute transmission angle throughout its required motion."
        ],
        "source": [
          41,
          42
        ]
      },
      {
        "kind": "paragraph",
        "text": "Start with the two static constructions and their practice questions. The suggested time for the complete main lesson, including the supplementary study when available, is 55 minutes; allow additional time for drawing and checking your work.",
        "source": [
          44,
          44
        ]
      }
    ],
    "concepts": [
      {
        "body": [
          {
            "kind": "heading",
            "text": "Three kinds of synthesis",
            "source": [
              49,
              49
            ]
          },
          {
            "kind": "table",
            "rows": [
              [
                "Design requirement",
                "Name",
                "Example"
              ],
              [
                "Output angle or displacement as a function of the input",
                "Function generation",
                "Valve position for each shaft angle"
              ],
              [
                "Locus of a selected point",
                "Path generation",
                "Pen tip following a curved line"
              ],
              [
                "Position and orientation of a rigid body",
                "Motion generation",
                "A plate arriving at two prescribed poses"
              ]
            ],
            "source": [
              51,
              55
            ]
          },
          {
            "kind": "figure",
            "file": "F05-generation.svg",
            "alt": "Three schematic design requirements: input/output relation, point locus and labelled body poses.",
            "source": [
              57,
              57
            ]
          },
          {
            "kind": "paragraph",
            "text": "Knowing only the path of a marker does not determine the orientation of the body carrying it. For planar motion generation, label two distinct material points A and B on the body. Their separation remains constant, and the direction of A→B determines its orientation. Interchanging A and B reverses that direction by 180°. We prescribe only a finite number of poses in this lesson; we do not prescribe the exact path or time history between them.",
            "source": [
              59,
              59
            ]
          },
          {
            "kind": "paragraph",
            "text": "Think: classify (i) cam angle to follower displacement, (ii) a tracing point's route alone, (iii) gripper location and orientation.",
            "source": [
              61,
              61
            ]
          }
        ],
        "feedback": [
          {
            "kind": "paragraph",
            "text": "Function, path and motion generation respectively. Ask whether the requirement concerns an input-output relationship, a point's locus or the complete body pose.",
            "source": [
              67,
              67
            ]
          }
        ]
      },
      {
        "body": [
          {
            "kind": "heading",
            "text": "Two-position synthesis — a family of circles",
            "source": [
              73,
              73
            ]
          },
          {
            "kind": "paragraph",
            "text": "Let X₁ and X₂ be two distinct required locations of a moving pin. The unknown fixed pivot C must satisfy CX₁=CX₂, because both distances are the same rigid-link length.",
            "source": [
              75,
              75
            ]
          },
          {
            "kind": "figure",
            "file": "F02a-chord.svg",
            "alt": "Given points X1 and X2, with their chord. No centre is shown.",
            "source": [
              77,
              77
            ]
          },
          {
            "kind": "paragraph",
            "text": "Draw the segment X₁X₂ (the chord). To construct its perpendicular bisector with a compass, choose a radius greater than half the chord length. Draw arcs of this same radius about X₁ and X₂, intersecting on both sides of the chord. Join the two intersections. This line crosses the chord at its midpoint M and makes 90° with it. Every point C on this line is equidistant from X₁ and X₂: the right triangles CMX₁ and CMX₂ have equal legs (at C=M the equality is immediate). Conversely, equal distances to the two ends require C to lie on this bisector.",
            "source": [
              79,
              79
            ]
          },
          {
            "kind": "figure",
            "file": "F02b-bisector.svg",
            "alt": "The midpoint and perpendicular bisector; the normal points towards the left of the directed chord.",
            "source": [
              81,
              81
            ]
          },
          {
            "kind": "paragraph",
            "text": "Choose a signed distance t measured from M along the positive normal. When looking from X₁ towards X₂, the positive normal points to the left. A negative t selects the opposite side. This is a design choice, not an additional measured position.",
            "source": [
              83,
              83
            ]
          },
          {
            "kind": "paragraph",
            "text": "Let u=X₂−X₁=(uₓ,uᵧ) be the vector from the first point to the second, and let l=‖u‖=√(uₓ²+uᵧ²) be its length. Rotating u by 90° counterclockwise gives J(u)=(−uᵧ,uₓ). Divide by l to obtain a unit vector n of length one in the perpendicular direction. For l>0,",
            "source": [
              85,
              85
            ]
          },
          {
            "kind": "math",
            "text": "M = (X₁ + X₂)/2,   n = J(u)/l",
            "source": [
              87,
              87
            ]
          },
          {
            "kind": "math",
            "text": "C = M + tn,   r = √((l/2)² + t²)",
            "source": [
              89,
              89
            ]
          },
          {
            "kind": "paragraph",
            "text": "Here n is dimensionless, while l, t, r and the coordinates of C are lengths. The radius formula follows from the right triangle: CM has length |t| and MX₁ has length l/2. Hence r²=(l/2)²+t². In the example X₁=(0,0), X₂=(60,0), t=+40 mm, the midpoint is (30,0) and n=(0,1). The resulting centre is (30,40) and the radius is 50 mm.",
            "source": [
              91,
              91
            ]
          },
          {
            "kind": "figure",
            "file": "F02c-result.svg",
            "alt": "Completed two-position construction with midpoint, normal, signed 40 mm offset and circle of radius 50 mm.",
            "source": [
              93,
              93
            ]
          },
          {
            "kind": "paragraph",
            "text": "At t=0 the centre is at the midpoint and the radius is the smallest possible, l/2. Positive and negative offsets of equal magnitude give the same radius but different centres. Thus the two given positions do not determine a unique pivot.",
            "source": [
              95,
              95
            ]
          },
          {
            "kind": "paragraph",
            "text": "Predict: if the offset changes from +40 mm to −40 mm, will the circle still pass through both positions? What happens to its radius?",
            "source": [
              97,
              97
            ]
          },
          {
            "kind": "paragraph",
            "text": "Optional coordinate proof. The dot product of vectors p and q is pₓqₓ+pᵧqᵧ. For perpendicular nonzero vectors it is zero. From ‖C−X₁‖²=‖C−X₂‖², expand the second squared distance as ‖(C−X₁)−u‖². Cancellation gives 2u·(C−X₁)=u·u. Since M=X₁+u/2, this is u·(C−M)=0. This is the equation of the perpendicular bisector. Choosing t removes the remaining freedom.",
            "source": [
              109,
              109
            ]
          },
          {
            "kind": "paragraph",
            "text": "If X₁=X₂, there is no directed chord and no unique normal; every centre is equidistant from the repeated point. Do not divide by zero or invent a normal. The construction needs a second distinct location.",
            "source": [
              111,
              111
            ]
          }
        ],
        "feedback": [
          {
            "kind": "paragraph",
            "text": "Yes. The new centre is (30,−40), and the radius remains 50 mm. The two centres lie on opposite sides of the chord.",
            "source": [
              103,
              103
            ]
          },
          {
            "kind": "figure",
            "file": "F06-family.svg",
            "alt": "Three possible centres on the same perpendicular bisector, with radius circles.",
            "source": [
              104,
              104
            ]
          }
        ]
      },
      {
        "body": [
          {
            "kind": "heading",
            "text": "Three-position synthesis — a unique circle, if one exists",
            "source": [
              114,
              114
            ]
          },
          {
            "kind": "paragraph",
            "text": "A third required position X₃ adds a second equal-distance condition. Draw the chords X₁X₂ and X₁X₃. Construct their perpendicular bisectors independently. Their intersection, if unique, is equidistant from all three points and is the required centre.",
            "source": [
              116,
              116
            ]
          },
          {
            "kind": "figure",
            "file": "F03a-chords.svg",
            "alt": "Three required points and the two chords from X1; the centre and bisectors are not yet drawn.",
            "source": [
              118,
              118
            ]
          },
          {
            "kind": "paragraph",
            "text": "For X₁=(0,0), X₂=(60,0) and X₃=(0,80), the first chord has midpoint (30,0), so its perpendicular bisector is x=30. The second has midpoint (0,40), so its perpendicular bisector is y=40. Their intersection is C=(30,40). Set the compass to CX₁=50 mm and check that the circle passes through the other two points.",
            "source": [
              120,
              120
            ]
          },
          {
            "kind": "figure",
            "file": "F03b-result.svg",
            "alt": "Completed three-position circle construction, both chord midpoints and both perpendicular bisectors.",
            "source": [
              122,
              122
            ]
          },
          {
            "kind": "paragraph",
            "text": "The two bisectors happen to be at right angles in this example. In general they need only be nonparallel. Try using X₂X₃ instead of X₁X₃: its midpoint is (30,40) mm, and the chord itself is sloping. Its perpendicular bisector also passes through C. The method does not require a right-angled triangle.",
            "source": [
              124,
              124
            ]
          },
          {
            "kind": "paragraph",
            "text": "Optional coordinate method. Let u=X₂−X₁, v=X₃−X₁ and z=C−X₁. The same squared-distance subtraction gives",
            "source": [
              126,
              126
            ]
          },
          {
            "kind": "math",
            "text": "uₓzₓ + uᵧzᵧ = (uₓ² + uᵧ²)/2;   vₓzₓ + vᵧzᵧ = (vₓ² + vᵧ²)/2",
            "source": [
              128,
              129
            ]
          },
          {
            "kind": "paragraph",
            "text": "The determinant det=uₓvᵧ−uᵧvₓ tells us whether the chord directions are independent. Multiply the first equation by vᵧ, the second by uᵧ and subtract to eliminate zᵧ. Similarly, multiply the second equation by uₓ, the first by vₓ and subtract to eliminate zₓ. If det is nonzero, divide by det:",
            "source": [
              131,
              131
            ]
          },
          {
            "kind": "math",
            "text": "zₓ = (‖u‖²vᵧ − ‖v‖²uᵧ)/(2 det);   zᵧ = (uₓ‖v‖² − vₓ‖u‖²)/(2 det)",
            "source": [
              133,
              134
            ]
          },
          {
            "kind": "paragraph",
            "text": "Then C=X₁+z, r=‖z‖. The determinant has units mm² and each numerator mm³, so each component of z has units mm. The same equations work in metres if all inputs are consistently converted. For reliable calculation, use coordinate differences and scale both chords by their largest pairwise separation before solving; multiply the dimensionless result by that scale. Do not round intermediate values.",
            "source": [
              136,
              136
            ]
          },
          {
            "kind": "heading",
            "text": "When the construction fails",
            "source": [
              138,
              138
            ]
          },
          {
            "kind": "figure",
            "file": "F07-rank.svg",
            "alt": "Three distinct collinear points, two distinct points with one repeated, and nearly aligned points, shown as separate cases.",
            "source": [
              140,
              140
            ]
          },
          {
            "kind": "table",
            "rows": [
              [
                "Required locations",
                "What the geometry tells us"
              ],
              [
                "One distinct point",
                "No independent equal-distance equation; infinitely many choices, no unique bisector"
              ],
              [
                "Two distinct points",
                "One independent equation; a family of centres on one bisector"
              ],
              [
                "Three distinct collinear points",
                "Parallel, distinct bisectors; no finite circle"
              ],
              [
                "Three noncollinear points",
                "Two independent equations; one algebraic centre"
              ],
              [
                "Three nearly collinear points",
                "A unique algebraic centre can exist, but it may be extremely sensitive to small changes"
              ]
            ],
            "source": [
              142,
              148
            ]
          },
          {
            "kind": "paragraph",
            "text": "Rank tells us how many independent constraints we have. A single repeated location provides no constraint (rank 0). Two distinct locations give one independent equal-distance equation (rank 1), even if one is repeated. Two nonparallel bisectors give rank 2 and one intersection. Three distinct points on a line give parallel bisectors: their left-hand coefficients have rank 1, but including the right-hand constants gives augmented rank 2. The equations contradict each other. For example, (0,0), (60,0), (120,0) require x=30 and x=60 simultaneously. No finite circle satisfies both. The selected offset in the two-position construction is a separate design choice, not a second measured position.",
            "source": [
              150,
              150
            ]
          },
          {
            "kind": "paragraph",
            "text": "Advanced: sensitivity. The quantity q=|det|/(‖u‖‖v‖) is the absolute sine of the angle between the two chords. A small q means the bisectors intersect at a very shallow angle. The construction also becomes unreliable if one chord is extremely short. For a distinct two-point chord, the laboratory requires at least 1 mm of separation. For three distinct noncollinear points, all three pairwise separations must be at least 1 mm; q and the shortest-to-longest chord ratio must each be at least 0.001. Repeated and exactly collinear positions are classified first, before applying these numerical limits. These are numerical reliability limits, not definitions of mathematical collinearity. The supported static pivot coordinates are between −4 and +4 m per component, and radius is 1 mm to 4 m. Required coordinates are between −2 and +2 m per component. A centre outside these bounds is outside the laboratory's supported range, not a proof that a circle cannot exist.",
            "source": [
              152,
              152
            ]
          },
          {
            "kind": "paragraph",
            "text": "For (0,0), (60,0), (120,0.001) mm, the equations give x=30 and 120x+0.001y=(120²+0.001²)/2, so y≈3,600,000 mm = 3,600 m. The points are not collinear, yet the ideal pivot is extremely distant; q≈0.00000833 is below the reliability limit. This is an unreliable near-collinear construction, not an exactly impossible one. Increasing the spread of the required positions can help.",
            "source": [
              154,
              154
            ]
          }
        ],
        "feedback": []
      },
      {
        "body": [
          {
            "kind": "heading",
            "text": "Supplementary study — guide a rigid plate using two dyads",
            "source": [
              157,
              157
            ]
          },
          {
            "kind": "figure",
            "file": "F01-four-bar.svg",
            "alt": "Labelled four-bar topology with fixed pivots O and D, moving joints A and B and midpoint P.",
            "source": [
              159,
              159
            ]
          },
          {
            "kind": "paragraph",
            "text": "Suppose a rigid plate contains moving joints A and B. At every prescribed pose, check that AB has the same length. Construct a circle through the A positions to find O, and a separate circle through the B positions to find D. The two circles generally have different centres and radii.",
            "source": [
              161,
              161
            ]
          },
          {
            "kind": "paragraph",
            "text": "The links are ground OD, input OA, coupler AB and output DB. O and D stay fixed; A and B move. P is the midpoint of AB, not an additional joint. Apply the single-pivot construction independently to each moving joint. The four lengths are",
            "source": [
              163,
              163
            ]
          },
          {
            "kind": "math",
            "text": "g = ‖D − O‖, a = ‖A₁ − O‖, b = ‖B₁ − A₁‖, c = ‖B₁ − D‖",
            "source": [
              165,
              165
            ]
          },
          {
            "kind": "paragraph",
            "text": "For two poses, choose separate signed offsets t_A and t_B on the A-chord and B-chord bisectors, respectively. Three noncollinear positions of each joint determine its centre. This uniqueness depends on our choice of the material points on the plate; other choices can give other designs.",
            "source": [
              167,
              167
            ]
          },
          {
            "kind": "figure",
            "file": "R3-givens.svg",
            "alt": "Given three R plate poses with material points A and B marked.",
            "source": [
              169,
              169
            ]
          },
          {
            "kind": "paragraph",
            "text": "Matching the distances at the target poses is necessary, not sufficient. For the same input angle, two circle intersections may give two assembly shapes. Define the branch by the sign of (D−A)×(B−A), where the planar cross product is uₓvᵧ−uᵧvₓ. A positive sign puts B on the left of the directed A→D line. A negative sign puts it on the other side. At alignment the sign vanishes. A nearly aligned shape must not be assigned an arbitrary branch.",
            "source": [
              171,
              171
            ]
          },
          {
            "kind": "figure",
            "file": "F08-branch.svg",
            "alt": "Separate examples of the two target shapes in the branch-defect geometry.",
            "source": [
              173,
              173
            ]
          },
          {
            "kind": "paragraph",
            "text": "We must reconstruct both A and B at every target, choose one uniquely matching branch and establish that the same branch remains reachable throughout the prescribed interval. We measure the input angle θ counterclockwise from O→D to O→A, not from an arbitrary screen axis. For clockwise travel, follow decreasing θ; for counterclockwise travel, increasing θ. Add the positive angle travelled between successive targets in the selected direction. For example, going clockwise from 60° to 300° crosses 0° and travels 120°, not 240°. The angle wrapping at 0° is not itself a mechanical limit. The requested interval must nevertheless remain reachable and regular on the same assembly. No reversal or extra turn is permitted; changing the order can invalidate the design.",
            "source": [
              175,
              175
            ]
          },
          {
            "kind": "paragraph",
            "text": "Optional coordinate explanation. For g>0 let e=(D−O)/g and f=J(e). The local coordinates of a world point Y are ((Y−O)·e,(Y−O)·f). Recover the world point as O+x e+y f. This rotation and translation preserve distances and branch signs. The input angle follows from the atan2 of the local A coordinates. Keep all calculated link lengths at full precision.",
            "source": [
              177,
              177
            ]
          }
        ],
        "feedback": [],
        "conditional": true
      },
      {
        "body": [
          {
            "kind": "heading",
            "text": "Check the complete motion, not just the targets",
            "source": [
              180,
              180
            ]
          },
          {
            "kind": "paragraph",
            "text": "At B the included transmission angle μ is the angle between BA and BD. The acute equivalent μₐ=min(μ,180°−μ) is between 0° and 90°. A right angle gives a favourable geometric moment arm for a force along the coupler. An aligned pair is singular for the selected input coordinate; it may be a motion limit or change point. This angle alone does not determine torque, power or safety.",
            "source": [
              182,
              182
            ]
          },
          {
            "kind": "figure",
            "file": "F09-transmission.svg",
            "alt": "A labelled transmission-angle triangle, with d=AD and the angle at B.",
            "source": [
              184,
              184
            ]
          },
          {
            "kind": "paragraph",
            "text": "For positive link lengths, the circles about A and D of radii b and c must intersect. Their centre distance d=AD must satisfy |b−c|<d<b+c for two distinct intersections. At equality the circles touch and the links are aligned; outside this range no triangle exists. These strict inequalities establish geometric regularity only; very nearly aligned configurations also require numerical reliability checks. The cosine rule gives",
            "source": [
              186,
              186
            ]
          },
          {
            "kind": "math",
            "text": "d² = g² + a² − 2ga cos θ;   cos μ = (b² + c² − d²)/(2bc)",
            "source": [
              188,
              189
            ]
          },
          {
            "kind": "paragraph",
            "text": "As d increases in the regular range, the included angle increases. The acute angle increases up to 90° and then decreases. Therefore the smallest acute angle on a continuous regular interval must occur at the smallest or largest d. Check the start and finish and every interior θ=0° or 180° (including equivalent angles after a full turn). This is stronger than reading a minimum from a sampled curve.",
            "source": [
              191,
              191
            ]
          },
          {
            "kind": "paragraph",
            "text": "A square mounting region with half-width W, centred at the world origin, permits fixed pivots when each of |Oₓ|,|Oᵧ|,|Dₓ|,|Dᵧ|≤W. Calculate the mounting margin as W minus the largest absolute fixed-pivot coordinate, and the angle margin as the smallest acute angle minus the required minimum. Positive margins mean the ideal design is inside both limits. A negative margin indicates failure, except that a value extremely close to zero requires review rather than automatic acceptance. An unmistakable failure of either limit takes precedence over a borderline value of the other. A geometrically reachable candidate may fail the chosen design limit. A midpoint trace describes a sampled path, not collision clearance.",
            "source": [
              193,
              193
            ]
          },
          {
            "kind": "paragraph",
            "text": "The supplementary exercises use ideal mathematical reference geometry. Four-bar lengths are limited to 10–300 mm in this study; a nonzero length outside this range is unsupported, not necessarily physically impossible. Coincident fixed pivots or zero link lengths do not form the required four-bar chain. The continuous-motion experiment is unavailable until the forward four-bar model can verify every target and the entire ordered interval on one regular assembly. Do not mistake a drawing, an isolated reachable pose or a sampled curve for that verification. No physical thickness, interference, loads or speed are modelled.",
            "source": [
              195,
              195
            ]
          }
        ],
        "feedback": [],
        "conditional": true
      }
    ],
    "tools": [
      {
        "kind": "heading",
        "text": "Construction tools and keyboard alternatives",
        "source": [
          258,
          258
        ]
      },
      {
        "kind": "paragraph",
        "text": "For a checked construction, locate each midpoint to within 0.1 mm, make each perpendicular accurate to 0.2°, and keep the line within 0.1 mm of its midpoint. Your centre must lie within 0.1 mm of each required bisector, its coordinates and radius must agree within 0.1 mm, and the signed offset must agree within 0.1 mm when specified. The drawn circle must be centred within 0.1 mm of your selected centre and pass through each target within 0.1 mm radially. These tolerances refer to drawing coordinates, not screen pixels; use zoom or keyboard entry for precision.",
        "source": [
          260,
          260
        ]
      },
      {
        "kind": "paragraph",
        "text": "On paper, draw each chord and construct its perpendicular bisector by the equal-radius arc method above. In the drawing workspace, select the labelled endpoints before constructing the segment, midpoint and perpendicular. With keyboard entry, select the same endpoint labels and enter the midpoint or line equation. Intersect two independently constructed lines for a three-position solution. For two positions enter or measure the signed offset on the selected bisector. Draw the circle from your constructed centre through a required point. Correct errors with Undo/Redo in the workspace, or erase and redraw on paper. Zoom or use precise coordinate entry when necessary. In a three-position assessment you may use any two distinct, independent chord bisectors.",
        "source": [
          262,
          262
        ]
      },
      {
        "kind": "paragraph",
        "text": "A correct final number is not a substitute for the geometric construction. Check the bisector against its selected chord, the centre, the circle and its distances. For three positions, construct and check two independent bisectors. A diagnostic question does not require an impossible graphical construction.",
        "source": [
          264,
          264
        ]
      },
      {
        "kind": "heading",
        "text": "Try your own static construction",
        "source": [
          266,
          266
        ]
      },
      {
        "kind": "paragraph",
        "text": "Keep the two points from the first activity fixed and vary only the offset. Then reset and move just one required point. Compare the signed side, centre, radius and both measured distances. In the three-position case, move only the third point and note whether the centre remains reliable. Keep the coordinate scale unchanged for comparisons. If the construction becomes unreliable, explain why rather than reporting a centre from a failed calculation. Reset to the starting geometry before making a new comparison. Do not open assessment answer figures for this exploration.",
        "source": [
          268,
          268
        ]
      },
      {
        "kind": "heading",
        "text": "Supplementary four-bar investigation (conditional)",
        "source": [
          270,
          270
        ]
      },
      {
        "kind": "paragraph",
        "text": "The following investigations describe the intended learning tasks. Work through the given geometry on paper and compare it with the reference explanations after attempting the tasks. Interactive forward-motion checks are not yet available; these are paper-based design investigations with reference answers, not completed interactive experiments.",
        "source": [
          272,
          272
        ]
      }
    ],
    "summary": [
      {
        "kind": "paragraph",
        "text": "Mechanism synthesis starts with the required motion and seeks suitable geometry. A rotating pin remains at a constant distance from its fixed pivot.",
        "source": [
          904,
          904
        ]
      },
      {
        "kind": "table",
        "rows": [
          [
            "Idea",
            "Relation or condition"
          ],
          [
            "Two positions",
            "M=(X₁+X₂)/2; n=J(X₂−X₁)/‖X₂−X₁‖; C=M+tn"
          ],
          [
            "Radius",
            "r=√((l/2)²+t²)=‖X₁−C‖"
          ],
          [
            "Three positions",
            "2u·z=‖u‖²; 2v·z=‖v‖²; det≠0"
          ],
          [
            "Repeated positions",
            "Add no independent equal-distance constraint"
          ],
          [
            "Three distinct collinear positions",
            "No finite circle"
          ],
          [
            "Nearly collinear positions",
            "Sensitive; a numerical reliability limit is not mathematical impossibility"
          ],
          [
            "Supplementary guidance",
            "Two independently constructed pivots; g=OD, a=OA, b=AB, c=DB"
          ],
          [
            "Ordered movement",
            "Same uniquely fitting branch and entire certified regular interval"
          ],
          [
            "Transmission criterion",
            "μₐ=min(μ,180°−μ); check extrema of d=AD throughout the interval"
          ]
        ],
        "source": [
          906,
          916
        ]
      },
      {
        "kind": "paragraph",
        "text": "Do not confuse an angle bisector with a perpendicular bisector, or a single valid pose with a valid path. A chosen offset is a design decision, not a new position. Preserve full dimensions in calculation; round only reported answers. A selected kinematic design limit is not a guarantee of force transmission under real loads or of collision-free manufacture.",
        "source": [
          918,
          918
        ]
      },
      {
        "kind": "paragraph",
        "text": "For further study, compare approximate and exact point paths in special linkages. When an appropriate four-bar geometry has been verified, velocity analysis can determine how fast the links and the coupler points move.",
        "source": [
          920,
          920
        ]
      }
    ]
  },
  "activities": [
    {
      "id": "M08-A001",
      "objectives": [
        "LO1",
        "LO2"
      ],
      "conditional": false,
      "body": [
        {
          "kind": "heading",
          "text": "Activity 1 — A moving pin with two required positions",
          "source": [
            201,
            201
          ]
        },
        {
          "kind": "paragraph",
          "text": "Start with X₁=(0,0), X₂=(60,0) mm and offset +40 mm. This is guided practice using the geometry from Concepts; start your own drawing without opening its completed figure. Predict whether moving the centre along the perpendicular bisector preserves both required positions and whether the radius will change.",
          "source": [
            203,
            203
          ]
        },
        {
          "kind": "figure",
          "file": "F02a-chord.svg",
          "alt": "The two target points before any learner construction.",
          "source": [
            205,
            205
          ]
        },
        {
          "kind": "list",
          "ordered": true,
          "items": [
            "Select the two labelled points and draw their joining segment.",
            "Construct its midpoint. Draw a perpendicular through the midpoint.",
            "Select the positive normal and locate the point 40 mm along it. Draw a circle centred at your point, passing through X₁. Measure both distances.",
            "Check your construction. If a step is incorrect, revise it before revealing the completed construction.",
            "After the construction attempt, set t to +40, 0 and −40 mm, in turn. Record the centre and radius for each setting. Explain what remained constant and what changed.",
            "Classify a marker following a curve, an input-output angular relation, and a plate with required position and orientation."
          ],
          "source": [
            207,
            212
          ]
        },
        {
          "kind": "table",
          "rows": [
            [
              "Offset (mm)",
              "Centre (mm)",
              "Radius (mm)",
              "Both targets on circle?"
            ],
            [
              "+40",
              "",
              "",
              ""
            ],
            [
              "0",
              "",
              "",
              ""
            ],
            [
              "−40",
              "",
              "",
              ""
            ]
          ],
          "source": [
            214,
            218
          ]
        },
        {
          "kind": "paragraph",
          "text": "Can a path alone prescribe tool orientation? Explain.",
          "source": [
            220,
            220
          ]
        }
      ],
      "feedback": [
        {
          "kind": "paragraph",
          "text": "The three centres are (30,40), (30,0), (30,−40); radii 50,30,50 mm. Each circle passes through both targets. Offset selects a centre, while the two positions constrain it to the bisector. Classifications: path, function, motion. A path alone does not constrain orientation. Your record should contain your construction, all three matching observations and your classification with a reason. If distances differ, check the midpoint and perpendicular before changing the radius.",
          "source": [
            226,
            226
          ]
        }
      ],
      "fixtures": [
        "V002",
        "V003-zero",
        "V003-negative"
      ]
    },
    {
      "id": "M08-A002",
      "objectives": [
        "LO2"
      ],
      "conditional": false,
      "body": [
        {
          "kind": "heading",
          "text": "Activity 2 — Find a pivot from three positions",
          "source": [
            232,
            232
          ]
        },
        {
          "kind": "paragraph",
          "text": "Start with (0,0),(60,0),(0,80) mm. Predict whether one circle can pass through the three positions and whether its centre is unique.",
          "source": [
            234,
            234
          ]
        },
        {
          "kind": "figure",
          "file": "F03a-chords.svg",
          "alt": "Three given points and chords, without a solved centre.",
          "source": [
            236,
            236
          ]
        },
        {
          "kind": "paragraph",
          "text": "Construct X₁X₂ and X₁X₃ independently. Find each midpoint, erect its perpendicular and locate their intersection. Draw the circle and measure all three distances. Check your construction, then record the centre and radius.",
          "source": [
            238,
            238
          ]
        },
        {
          "kind": "paragraph",
          "text": "Keep the first two points fixed. Replace X₃ by (120,0), then (60,0), then (120,0.001) mm. Before each change, predict whether there is one reliable centre, a family of centres, no finite circle, or an unreliable near-collinear construction. Record the observation and explain why. Restore the original case. What change to the required positions could improve an unreliable construction?",
          "source": [
            240,
            240
          ]
        },
        {
          "kind": "table",
          "rows": [
            [
              "Third point (mm)",
              "Prediction",
              "Centre and radius, if reliable",
              "Explanation"
            ],
            [
              "(0,80)",
              "",
              "",
              ""
            ],
            [
              "(120,0)",
              "",
              "",
              ""
            ],
            [
              "(60,0)",
              "",
              "",
              ""
            ],
            [
              "(120,0.001)",
              "",
              "",
              ""
            ]
          ],
          "source": [
            242,
            247
          ]
        }
      ],
      "feedback": [
        {
          "kind": "paragraph",
          "text": "The starting centre is (30,40) mm, radius 50 mm. The replacements respectively give no finite circle, insufficient distinct points, and a nearly collinear construction too sensitive for reliable calculation. Record the reason instead of a centre or radius for a rejected case. Complete the original construction, record the three reasons and restore the starting positions. For collinearity explain the two distinct parallel bisectors; for repetition explain that one independent constraint is missing; for near alignment explain sensitivity rather than exact nonexistence. Increase geometric spread.",
          "source": [
            253,
            253
          ]
        }
      ],
      "fixtures": [
        "V004",
        "V006",
        "V007",
        "V008"
      ]
    },
    {
      "id": "M08-A003",
      "objectives": [
        "LO2",
        "LO3"
      ],
      "conditional": true,
      "body": [
        {
          "kind": "heading",
          "text": "Activity 3 — Choose pivots for three poses",
          "source": [
            275,
            275
          ]
        },
        {
          "kind": "paragraph",
          "text": "Use all three plate poses in Problem 7 below, CCW, W=150 mm, minimum 50°. Before constructing, predict whether fitting all three poses alone guarantees motion. Construct the A bisectors and centre O first; then independently construct the B bisectors and centre D. Connect O,A₁,B₁,D,O and calculate all four lengths. Compare with the first two poses and offsets in Problem 5. The eventual motion check must reproduce all three targets and the two-position comparison on one appropriate assembly. An unsuccessful design must not be treated as a moving mechanism.",
          "source": [
            277,
            277
          ]
        },
        {
          "kind": "paragraph",
          "text": "Next consider a branch-change example: A₁=(0,0), A₂=(60,0), B₁=(0,80), B₂=(60,80), t_A=−40 mm, t_B=+40 mm. Inspect the two given targets. Find the centres and lengths; compare the sides of A→D on which B lies. Does an exact distance fit guarantee one continuous assembly?",
          "source": [
            279,
            279
          ]
        },
        {
          "kind": "figure",
          "file": "BDEF-givens.svg",
          "alt": "Branch-defect target outlines without pivot answers.",
          "source": [
            281,
            281
          ]
        }
      ],
      "feedback": [
        {
          "kind": "paragraph",
          "text": "R gives O≈(0,0), D≈(120,0), [g,a,b,c]≈[120,30,100,80] mm, positive target branches; nominal R3 and R2 travels are 120° and 60°. For the branch-change example, O=(30,−40), D=(30,120), [160,50,80,50] mm. At pose 1, (D−A₁)×(B₁−A₁)=(30)(80)−(120)(0)=+2400 mm². At pose 2 the corresponding cross product is (−30)(80)−(120)(0)=−2400 mm². Both targets fit the lengths but belong to different branches. Alter the candidate pivots rather than force a branch jump. When the interactive study becomes available, retain both constructions, the observations at all three R3 poses and one R2 pose, and your explanation of why the branch-change example fails.",
          "source": [
            287,
            287
          ]
        },
        {
          "kind": "figure",
          "file": "F04-R3-result.svg",
          "alt": "Completed R3 construction with target overlays and fixed pivots.",
          "source": [
            288,
            288
          ]
        }
      ],
      "fixtures": [
        "V010",
        "V011",
        "V014"
      ]
    },
    {
      "id": "M08-A004",
      "objectives": [
        "LO4"
      ],
      "conditional": true,
      "body": [
        {
          "kind": "heading",
          "text": "Activity 4 — Check the design limits throughout the motion",
          "source": [
            294,
            294
          ]
        },
        {
          "kind": "paragraph",
          "text": "Use the three poses in Problem 7, W=150 mm, minimum acute angle 50°, CCW. Predict the effect of reducing W to 100 mm without changing the linkage. Restore W; predict the effect of increasing the angle requirement to 60°. Restore 50°. In a verified interactive experiment, record the exact interval minimum, the mounting margin and each verdict. Compare midpoint traces with 1°, 0.5° and 0.25° travel steps; explain why closer sampled envelopes do not prove an exact workspace bound.",
          "source": [
            296,
            296
          ]
        },
        {
          "kind": "paragraph",
          "text": "For a direction comparison, use these two target poses:",
          "source": [
            298,
            298
          ]
        },
        {
          "kind": "table",
          "rows": [
            [
              "Pose",
              "A (mm)",
              "B (mm)"
            ],
            [
              "1",
              "(15,25.980762113533)",
              "(63.162449680768,39.411266227209)"
            ],
            [
              "2",
              "(15,−25.980762113533)",
              "(35.215928697610,19.750148952103)"
            ]
          ],
          "source": [
            300,
            303
          ]
        },
        {
          "kind": "paragraph",
          "text": "Use t_A=−15 mm and t_B=36.1677772071786 mm; W=150 mm, minimum 50°. Compare CCW and CW. Keep CW and change the limit to 55°. Predict whether the two endpoint angles are sufficient to decide. Determine the minimum in the middle of the interval.",
          "source": [
            305,
            305
          ]
        }
      ],
      "feedback": [
        {
          "kind": "paragraph",
          "text": "R3 minimum acute angle 58.75156°; reducing W to 100 mm fails mounting by 20 mm; increasing minimum to 60° fails by 1.24844°. Restoring the original limits gives ideal reference margins +30 mm and +8.75156°. For the three-pose example, the sampled maximum y-coordinate of P is about 52.632363 mm at 1° spacing and 52.632989 mm at both 0.5° and 0.25° spacing. This agreement concerns the sampled points, not an exact workspace boundary. For the direction comparison, the nominal lengths are [70,30,50,40] mm. CCW from 60° to 300° travels 240° and reaches θ=180°, where d=100 mm exceeds b+c=90 mm. CW travels 120° through 0°, where d=40 mm; throughout this interval d stays between 40 and 60.827625 mm, inside (10,90) mm. With a 55° threshold, the two target acute angles are about 84.26°, but the interior value at 60° travel is 51.32°; the design fails. When the interactive study becomes available, retain the original interval check, the two failures, the restored case and your explanation of the difference between sampled and interval-wide quantities. Propose changing mounts or material-point choice, not hiding failure by changing the requirement.",
          "source": [
            311,
            311
          ]
        },
        {
          "kind": "figure",
          "file": "F10-interval.svg",
          "alt": "The nominal CW direction study, including the interior minimum witness; answer illustration.",
          "source": [
            312,
            312
          ]
        }
      ],
      "fixtures": [
        "V010",
        "V015",
        "V016",
        "V020",
        "V028",
        "V029",
        "V039-interior-minimum-fails"
      ]
    }
  ],
  "problems": [
    {
      "id": "M08-P001",
      "objectives": [
        "LO1",
        "LO2"
      ],
      "conditional": false,
      "activity": null,
      "fixtures": [
        "V002"
      ],
      "variants": [
        {
          "id": "primary",
          "question": [
            {
              "kind": "heading",
              "text": "Problem 1 — Two positions, worked example",
              "source": [
                321,
                321
              ]
            },
            {
              "kind": "paragraph",
              "text": "Given X₁=(0,0), X₂=(60,0) mm and t=+40 mm, find the fixed centre and link radius.",
              "source": [
                323,
                323
              ]
            },
            {
              "kind": "figure",
              "file": "F02a-chord.svg",
              "alt": "Given chord for the two-position example.",
              "source": [
                324,
                324
              ]
            }
          ],
          "hints": [
            [
              {
                "kind": "paragraph",
                "text": "Find the midpoint of the chord.",
                "source": [
                  330,
                  330
                ]
              }
            ],
            [
              {
                "kind": "paragraph",
                "text": "Rotate X₁→X₂ by 90° counterclockwise and normalize before applying t.",
                "source": [
                  338,
                  338
                ]
              }
            ]
          ],
          "solution": [
            {
              "kind": "paragraph",
              "text": "M=(30,0) mm, l=60 mm, n=(0,1). Then C=M+40n=(30,40) mm. By Pythagoras, r=√(30²+40²)=50 mm. Check CX₂=√((60−30)²+(0−40)²)=50 mm as well. Since r≥l/2, the answer is reasonable. Draw the circle to confirm both required positions.",
              "source": [
                347,
                347
              ]
            },
            {
              "kind": "figure",
              "file": "F02c-result.svg",
              "alt": "Completed worked construction.",
              "source": [
                348,
                348
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "M08-P002",
      "objectives": [
        "LO2"
      ],
      "conditional": false,
      "activity": null,
      "fixtures": [
        "V005"
      ],
      "variants": [
        {
          "id": "primary",
          "question": [
            {
              "kind": "heading",
              "text": "Problem 2 — Two positions, practice",
              "source": [
                354,
                354
              ]
            },
            {
              "kind": "paragraph",
              "text": "Given X₁=(0,0), X₂=(0,80) mm and t=−30 mm, construct the centre and find its coordinates, radius and side of the directed chord.",
              "source": [
                356,
                356
              ]
            },
            {
              "kind": "figure",
              "file": "P002-givens.svg",
              "alt": "Vertical chord, with no solved centre.",
              "source": [
                357,
                357
              ]
            }
          ],
          "hints": [
            [
              {
                "kind": "paragraph",
                "text": "Which way does the directed chord point? Identify its left-hand normal first.",
                "source": [
                  363,
                  363
                ]
              }
            ],
            [
              {
                "kind": "paragraph",
                "text": "Use M=(X₁+X₂)/2 and then apply the signed offset.",
                "source": [
                  371,
                  371
                ]
              }
            ]
          ],
          "solution": [
            {
              "kind": "paragraph",
              "text": "M=(0,40), l=80, n=(−1,0). C=(0,40)−30(−1,0)=(30,40) mm. r=√(40²+30²)=50 mm. Both distances are 50 mm, and the centre is to the right of the upward chord. If your x-coordinate is negative, you have used the positive normal instead of the negative offset.",
              "source": [
                379,
                379
              ]
            },
            {
              "kind": "figure",
              "file": "P002-answer.svg",
              "alt": "Completed vertical-chord construction.",
              "source": [
                380,
                380
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "M08-P003",
      "objectives": [
        "LO2"
      ],
      "conditional": false,
      "activity": null,
      "fixtures": [
        "V004",
        "V001"
      ],
      "variants": [
        {
          "id": "primary",
          "question": [
            {
              "kind": "heading",
              "text": "Problem 3 — Three positions, worked example",
              "source": [
                387,
                387
              ]
            },
            {
              "kind": "paragraph",
              "text": "Given X₁=(0,0), X₂=(60,0), X₃=(0,80) mm, construct the fixed pivot and find its radius.",
              "source": [
                389,
                389
              ]
            },
            {
              "kind": "figure",
              "file": "F03a-chords.svg",
              "alt": "Given three-point geometry.",
              "source": [
                390,
                390
              ]
            }
          ],
          "hints": [
            [
              {
                "kind": "paragraph",
                "text": "Use two different chords from X₁.",
                "source": [
                  396,
                  396
                ]
              }
            ],
            [
              {
                "kind": "paragraph",
                "text": "Find the equation of each perpendicular bisector.",
                "source": [
                  404,
                  404
                ]
              }
            ]
          ],
          "solution": [
            {
              "kind": "paragraph",
              "text": "First chord midpoint (30,0), bisector x=30. Second midpoint (0,40), bisector y=40. Their intersection is C=(30,40) mm; r=√(30²+40²)=50 mm. The third-point distance is √(30²+(40−80)²)=50 mm. Alternatively, with u=(60,0), v=(0,80), the equations are 60zₓ=1800 and 80zᵧ=3200, giving the same centre. The determinant is 4800 mm², nonzero, so the coefficient rank is 2.",
              "source": [
                412,
                412
              ]
            },
            {
              "kind": "figure",
              "file": "F03b-result.svg",
              "alt": "Completed construction.",
              "source": [
                413,
                413
              ]
            },
            {
              "kind": "paragraph",
              "text": "For an optional benchmark in metres, the points (0,0),(2,0),(0,2) have bisectors x=1 and y=1. Hence C=(1,1) m and r=√2 m≈1.4142135623730951 m.",
              "source": [
                414,
                414
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "M08-P004",
      "objectives": [
        "LO2"
      ],
      "conditional": false,
      "activity": null,
      "fixtures": [
        "V009-three"
      ],
      "variants": [
        {
          "id": "primary",
          "question": [
            {
              "kind": "heading",
              "text": "Problem 4 — Three positions, practice",
              "source": [
                420,
                420
              ]
            },
            {
              "kind": "paragraph",
              "text": "Given X₁=(10,20), X₂=(70,20), X₃=(10,100) mm, locate the fixed centre, calculate its radius and state the coefficient rank.",
              "source": [
                422,
                422
              ]
            },
            {
              "kind": "figure",
              "file": "P004-givens.svg",
              "alt": "Translated three-point givens.",
              "source": [
                423,
                423
              ]
            }
          ],
          "hints": [
            [
              {
                "kind": "paragraph",
                "text": "Work in the given world coordinates; do not treat X₁ as the origin without transforming back.",
                "source": [
                  429,
                  429
                ]
              }
            ],
            [
              {
                "kind": "paragraph",
                "text": "The two chords are horizontal and vertical, so their perpendicular bisectors have particularly simple equations.",
                "source": [
                  437,
                  437
                ]
              }
            ]
          ],
          "solution": [
            {
              "kind": "paragraph",
              "text": "The midpoints are (40,20) and (10,60). The equations x=40 and y=60 intersect at C=(40,60) mm. r=√(30²+40²)=50 mm; CX₂ and CX₃ are also 50 mm. Rank 2, unique. The relative triangle is unchanged from P003, but the centre is translated by (10,20).",
              "source": [
                445,
                445
              ]
            },
            {
              "kind": "figure",
              "file": "P004-answer.svg",
              "alt": "Translated construction answer.",
              "source": [
                446,
                446
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "M08-P005",
      "objectives": [
        "LO3",
        "LO4"
      ],
      "conditional": true,
      "activity": null,
      "fixtures": [
        "V011"
      ],
      "variants": [
        {
          "id": "primary",
          "question": [
            {
              "kind": "heading",
              "text": "Problem 5 — Two-position plate guidance, worked design study (supplementary)",
              "source": [
                453,
                453
              ]
            },
            {
              "kind": "paragraph",
              "text": "All lengths and coordinates are in mm. Given the following two poses, use t_A=25.980762113533 mm, t_B=−79.946234182599 mm, W=150 mm, minimum acute angle 50°, CCW:",
              "source": [
                455,
                455
              ]
            },
            {
              "kind": "table",
              "rows": [
                [
                  "Pose",
                  "A",
                  "B"
                ],
                [
                  "1",
                  "(30,0)",
                  "(95,75.993420767853)"
                ],
                [
                  "2",
                  "(15,25.980762113533)",
                  "(100.634735168146,77.620786636005)"
                ]
              ],
              "source": [
                457,
                460
              ]
            },
            {
              "kind": "paragraph",
              "text": "Find O,D, four link lengths, branch signs, ordered travel and minimum acute transmission angle. Decide whether the ideal reference candidate meets the limits.",
              "source": [
                462,
                462
              ]
            },
            {
              "kind": "figure",
              "file": "R2-givens.svg",
              "alt": "Two R target poses without solved pivots.",
              "source": [
                463,
                463
              ]
            }
          ],
          "hints": [
            [
              {
                "kind": "paragraph",
                "text": "Use A₁,A₂ for O and B₁,B₂ for D, not A and B from the same plate pose.",
                "source": [
                  469,
                  469
                ]
              }
            ],
            [
              {
                "kind": "paragraph",
                "text": "Calculate each midpoint and its own signed normal; then calculate distances and check the interval.",
                "source": [
                  477,
                  477
                ]
              }
            ]
          ],
          "solution": [
            {
              "kind": "paragraph",
              "text": "For A, midpoint (22.5,12.9903810567665); n_A≈(−0.8660254,−0.5). Substitution O=M_A+t_A n_A gives O≈(0,0). For B, midpoint (97.817367584073,76.807103701929), chord (5.634735168146,1.627365868152); n_B≈(−0.2774693848,0.9607344797). Substituting its negative offset gives D≈(120,0). Calculate a=OA₁≈30, b=A₁B₁≈100, c=DB₁≈80 and g=OD≈120 mm. Repeat the three moving-link distance checks at pose 2: they give the same respective lengths within numerical precision.",
              "source": [
                485,
                485
              ]
            },
            {
              "kind": "paragraph",
              "text": "At pose 1, (D−A₁)×(B₁−A₁)≈90×75.99342>0. At pose 2, the corresponding cross product is also positive. The nominal local input angles are θ₁=0° and θ₂=60°. In exact calculation retain the input angle near the 360° seam rather than rounding it to zero. The travel is 60°. The distance d increases from 90 to 108.1665383 mm, within (20,180) mm. At d=90, cos μ=(100²+80²−90²)/(2×100×80)=0.51875, μ≈58.75156°. At d=108.1665383 mm, the same cosine rule gives μ≈72.91740°, still acute. Compare 58.75156° and 72.91740°. The minimum is therefore 58.75156°, giving +8.75156° margin; mounting margin is 150−120=30 mm. Ideal reference limits are met. The forward-motion calculation must still verify every target, assembly branch and the regular interval before this candidate can be accepted.",
              "source": [
                487,
                487
              ]
            },
            {
              "kind": "figure",
              "file": "R2-answer.svg",
              "alt": "Reference solved two-position R geometry.",
              "source": [
                488,
                488
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "M08-P006",
      "objectives": [
        "LO3",
        "LO4"
      ],
      "conditional": true,
      "activity": null,
      "fixtures": [
        "V013"
      ],
      "variants": [
        {
          "id": "primary",
          "question": [
            {
              "kind": "heading",
              "text": "Problem 6 — Two-position plate guidance, practice (supplementary)",
              "source": [
                494,
                494
              ]
            },
            {
              "kind": "paragraph",
              "text": "Given the following two poses:",
              "source": [
                496,
                496
              ]
            },
            {
              "kind": "table",
              "rows": [
                [
                  "Pose",
                  "A",
                  "B"
                ],
                [
                  "1",
                  "(17.320508075689,10)",
                  "(85.695104454681,68.522769671384)"
                ],
                [
                  "2",
                  "(0,20)",
                  "(77.239257698017,66.196288490086)"
                ]
              ],
              "source": [
                498,
                501
              ]
            },
            {
              "kind": "paragraph",
              "text": "Offsets t_A=17.320508075689 mm and t_B=69.862518815422 mm, CCW, W=150 mm, minimum 50°. Find both centres, lengths, ordered travel, minimum acute angle and verdict.",
              "source": [
                503,
                503
              ]
            },
            {
              "kind": "figure",
              "file": "S2-givens.svg",
              "alt": "Two S target poses without solved pivots.",
              "source": [
                504,
                504
              ]
            }
          ],
          "hints": [
            [
              {
                "kind": "paragraph",
                "text": "Normalize each chord separately.",
                "source": [
                  510,
                  510
                ]
              }
            ],
            [
              {
                "kind": "paragraph",
                "text": "Determine the nominal local input angles, then compare d at the endpoints and any interior multiples of 180°.",
                "source": [
                  518,
                  518
                ]
              }
            ]
          ],
          "solution": [
            {
              "kind": "paragraph",
              "text": "M_A≈(8.660254,15), n_A≈(−0.5,−0.8660254); substitution gives O≈(0,0). M_B≈(81.467181,67.359529), n_B≈(0.26527556,−0.96417264); the positive B offset gives D≈(100,0). The lengths [g,a,b,c]≈[100,20,90,70] mm. Target sides positive; nominal θ=30°,90°, travel 60°. d runs from 83.2820412 to 101.9803903 mm, within (20,160). At d=83.2820412 mm, substitute in cos μ=(90²+70²−d²)/(2×90×70) to obtain μ≈61.23110°. At d=101.9803903 mm, μ≈78.09151°. Both are acute, so the minimum is 61.23110°. Mount margin 50 mm and angle margin 11.23110°. The ideal reference limits are met, subject to forward-motion verification. The sign of the B normal depends on the ordered chord, not on where B lies relative to the world origin.",
              "source": [
                526,
                526
              ]
            },
            {
              "kind": "figure",
              "file": "S2-answer.svg",
              "alt": "Reference solved two-position S geometry.",
              "source": [
                527,
                527
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "M08-P007",
      "objectives": [
        "LO3",
        "LO4"
      ],
      "conditional": true,
      "activity": null,
      "fixtures": [
        "V010"
      ],
      "variants": [
        {
          "id": "primary",
          "question": [
            {
              "kind": "heading",
              "text": "Problem 7 — Three-position plate guidance, worked design study (supplementary)",
              "source": [
                534,
                534
              ]
            },
            {
              "kind": "paragraph",
              "text": "Given the following three poses:",
              "source": [
                536,
                536
              ]
            },
            {
              "kind": "table",
              "rows": [
                [
                  "Pose",
                  "A (mm)",
                  "B (mm)"
                ],
                [
                  "1",
                  "(30,0)",
                  "(95,75.993420767853)"
                ],
                [
                  "2",
                  "(15,25.980762113533)",
                  "(100.634735168146,77.620786636005)"
                ],
                [
                  "3",
                  "(−15,25.980762113533)",
                  "(76.219218804104,66.957025007665)"
                ]
              ],
              "source": [
                538,
                542
              ]
            },
            {
              "kind": "paragraph",
              "text": "Use CCW, W=150 mm, minimum 50°. Construct both fixed pivots, calculate the lengths, check target sides and ordered interval and determine the minimum acute angle.",
              "source": [
                544,
                544
              ]
            },
            {
              "kind": "figure",
              "file": "R3-givens.svg",
              "alt": "Three R target poses.",
              "source": [
                545,
                545
              ]
            }
          ],
          "hints": [
            [
              {
                "kind": "paragraph",
                "text": "Write two equations for O from the A chords and two different equations for D from the B chords.",
                "source": [
                  551,
                  551
                ]
              }
            ],
            [
              {
                "kind": "paragraph",
                "text": "Solve in coordinates relative to the first point of each triple, then translate back.",
                "source": [
                  559,
                  559
                ]
              }
            ]
          ],
          "solution": [
            {
              "kind": "paragraph",
              "text": "For A, u≈(−15,25.9807621), v≈(−45,25.9807621) mm. Their half-squared lengths are 450 and 1350 mm². Subtract equations to obtain −30zₓ=900, so zₓ=−30 mm and zᵧ≈0. O=A₁+z≈(0,0).",
              "source": [
                567,
                567
              ]
            },
            {
              "kind": "paragraph",
              "text": "For B, u≈(5.6347352,1.6273659), v≈(−18.7807812,−9.0363958) mm. Solve",
              "source": [
                569,
                569
              ]
            },
            {
              "kind": "paragraph",
              "text": "5.6347352zₓ+1.6273659zᵧ≈17.19928004 and −18.7807812zₓ−9.0363958zᵧ≈217.18709533, with all quantities in consistent mm units and unrounded inputs. det≈−20.35449469 mm² is nonzero. z≈(25,−75.9934208), hence D=B₁+z≈(120,0). Distances yield [120,30,100,80] mm nominally. Strict Grashof: 30+120<80+100; with ground adjacent to shortest, the nominal inversion is a crank-rocker.",
              "source": [
                570,
                570
              ]
            },
            {
              "kind": "paragraph",
              "text": "All target sides are positive. Nominal angles 0°,60°,120°, travel 120°. d_min=90 mm, d_max≈137.477270849 mm, strictly inside (20,180) mm. At d_min, cos μ=(100²+80²−90²)/(2×100×80)=0.51875, giving μₐ≈58.75156°. At d_max, μ≈98.98930°, so μₐ≈81.01070°. The smaller value is 58.75156°; mounting margin 30 mm. The ideal reference candidate meets the selected geometric limits. This is a nominal geometry calculation, not a completed forward-motion check or manufacturing clearance.",
              "source": [
                572,
                572
              ]
            },
            {
              "kind": "figure",
              "file": "F04a-A-construction.svg",
              "alt": "Separate construction of the input pivot from A₁, A₂ and A₃.",
              "source": [
                573,
                573
              ]
            },
            {
              "kind": "figure",
              "file": "F04b-B-construction.svg",
              "alt": "Separate construction of the output pivot from B₁, B₂ and B₃.",
              "source": [
                575,
                575
              ]
            },
            {
              "kind": "figure",
              "file": "F04-R3-result.svg",
              "alt": "Reference completed R3 construction, with fixed pivots, plate poses and centre-distance geometry.",
              "source": [
                577,
                577
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "M08-P008",
      "objectives": [
        "LO3",
        "LO4"
      ],
      "conditional": true,
      "activity": null,
      "fixtures": [
        "V012"
      ],
      "variants": [
        {
          "id": "primary",
          "question": [
            {
              "kind": "heading",
              "text": "Problem 8 — Three-position plate guidance, practice (supplementary)",
              "source": [
                583,
                583
              ]
            },
            {
              "kind": "paragraph",
              "text": "Use the following three poses:",
              "source": [
                585,
                585
              ]
            },
            {
              "kind": "table",
              "rows": [
                [
                  "Pose",
                  "A (mm)",
                  "B (mm)"
                ],
                [
                  "1",
                  "(17.320508075689,10)",
                  "(85.695104454681,68.522769671384)"
                ],
                [
                  "2",
                  "(0,20)",
                  "(77.239257698017,66.196288490086)"
                ],
                [
                  "3",
                  "(−17.320508075689,10)",
                  "(59.412643589916,57.032153208877)"
                ]
              ],
              "source": [
                587,
                591
              ]
            },
            {
              "kind": "paragraph",
              "text": "CCW, W=150 mm, minimum 50°. Construct both pivots; determine lengths, branch, travel, minimum acute angle and verdict. Explain your interval check.",
              "source": [
                593,
                593
              ]
            },
            {
              "kind": "figure",
              "file": "S3-givens.svg",
              "alt": "Three S target poses without solved pivots.",
              "source": [
                594,
                594
              ]
            }
          ],
          "hints": [
            [
              {
                "kind": "paragraph",
                "text": "Form both chord equations from each first point; calculate the determinant before division.",
                "source": [
                  600,
                  600
                ]
              }
            ],
            [
              {
                "kind": "paragraph",
                "text": "Check the minimum and maximum d against the regular triangle range, not just the three target angles.",
                "source": [
                  608,
                  608
                ]
              }
            ]
          ],
          "solution": [
            {
              "kind": "paragraph",
              "text": "A chords u≈(−17.320508,10), v≈(−34.641016,0); half-squared lengths 200 and 600 mm². The second equation gives zₓ≈−17.320508; the first gives zᵧ≈−10. O≈(0,0). For B, u≈(−8.455847,−2.326481), v≈(−26.282461,−11.490616); half-squared lengths ≈38.45692953 and 411.40100790 mm². det≈36.01724135 mm². Solve to obtain z≈(14.30489555,−68.52276967), D≈(100,0). [g,a,b,c]≈[100,20,90,70] mm. Nominal angles 30°,90°,150°, all sides positive; travel 120°. The d interval is 83.2820412–117.7459197 mm, strictly within (20,160). At d=83.2820412 mm the cosine rule gives μ≈61.23110°. At d=117.7459197 mm it gives μ≈93.93240°, or μₐ≈86.06760°. Comparing the two acute values gives the minimum 61.23110°, angle margin 11.23110°, mounting margin 50 mm. The ideal reference satisfies both requirements, subject to forward verification. Strict Grashof: 20+100<70+90. Do not use rounded drawing coordinates in place of the givens.",
              "source": [
                616,
                616
              ]
            },
            {
              "kind": "figure",
              "file": "S3-answer.svg",
              "alt": "Reference completed S3 geometry.",
              "source": [
                617,
                617
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "M08-P009",
      "objectives": [
        "LO1"
      ],
      "conditional": false,
      "activity": "M08-A005",
      "fixtures": [
        "conceptual"
      ],
      "variants": [
        {
          "id": "primary",
          "question": [
            {
              "kind": "heading",
              "text": "Problem 9 — Identify the design problem",
              "source": [
                628,
                628
              ]
            },
            {
              "kind": "paragraph",
              "text": "Classify each requirement: a tray at specified pickup and delivery poses; brake-lever output angle for each input angle; a pen tip following an ellipse without specified orientation. Do two distinct positions of a chosen joint determine a unique fixed pivot? Explain.",
              "source": [
                630,
                630
              ]
            }
          ],
          "hints": [
            [
              {
                "kind": "paragraph",
                "text": "What is specified: input-output relation, point locus, or the whole body's pose?",
                "source": [
                  645,
                  645
                ]
              }
            ],
            [
              {
                "kind": "paragraph",
                "text": "What is the locus of points equidistant from two distinct locations?",
                "source": [
                  653,
                  653
                ]
              }
            ]
          ],
          "solution": [
            {
              "kind": "paragraph",
              "text": "Motion, function, path. Two distinct positions leave a family of pivots along the perpendicular bisector. Selecting an offset or giving a third independent position is necessary for a unique choice. Check all three classifications and your reason.",
              "source": [
                661,
                661
              ]
            }
          ]
        },
        {
          "id": "reserve",
          "question": [
            {
              "kind": "paragraph",
              "text": "Classify steering input angle to output angle; a sensor tip following a straight line; an upright part visiting specified locations and orientations. Do two distinct positions determine a unique pivot? Explain.",
              "source": [
                636,
                636
              ]
            }
          ],
          "hints": [
            [
              {
                "kind": "paragraph",
                "text": "What is specified: input-output relation, point locus, or the whole body's pose?",
                "source": [
                  645,
                  645
                ]
              }
            ],
            [
              {
                "kind": "paragraph",
                "text": "What is the locus of points equidistant from two distinct locations?",
                "source": [
                  653,
                  653
                ]
              }
            ]
          ],
          "solution": [
            {
              "kind": "paragraph",
              "text": "Function, path, motion. Two distinct positions leave a family of pivots along the perpendicular bisector. Selecting an offset or giving a third independent position is necessary for a unique choice. Check all three classifications and your reason.",
              "source": [
                670,
                670
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "M08-P010",
      "objectives": [
        "LO2"
      ],
      "conditional": false,
      "activity": "M08-A006",
      "fixtures": [
        "V033-two",
        "V038-primary",
        "V033-collinear",
        "V044-P010-primary-duplicate",
        "V044-P010-primary-near",
        "V048-two",
        "V048-three",
        "V048-collinear",
        "V048-duplicate",
        "V048-near"
      ],
      "variants": [
        {
          "id": "primary",
          "question": [
            {
              "kind": "heading",
              "text": "Problem 10 — Construct the pivot",
              "source": [
                677,
                677
              ]
            },
            {
              "kind": "paragraph",
              "text": "Two-position construction: X₁=(20,10), X₂=(100,10) mm, t=−30 mm. Construct the midpoint, perpendicular bisector, centre and circle; state centre and radius.",
              "source": [
                679,
                679
              ]
            },
            {
              "kind": "paragraph",
              "text": "Separately, construct the circle through (20,10),(100,10),(20,−70) mm, and give centre, radius and coefficient rank.",
              "source": [
                681,
                681
              ]
            },
            {
              "kind": "paragraph",
              "text": "For each replacement of the third point by (180,10), (20,10) or (180,10.001) mm, classify the result and explain why.",
              "source": [
                683,
                683
              ]
            },
            {
              "kind": "figure",
              "file": "P010a-two-givens.svg",
              "alt": "Primary assessment given two positions, no solved geometry.",
              "source": [
                684,
                684
              ]
            },
            {
              "kind": "figure",
              "file": "P010a-three-givens.svg",
              "alt": "Primary assessment given three positions, no solved geometry.",
              "source": [
                685,
                685
              ]
            }
          ],
          "hints": [
            [
              {
                "kind": "paragraph",
                "text": "Find the midpoint and identify the positive normal before applying the offset.",
                "source": [
                  702,
                  702
                ]
              }
            ],
            [
              {
                "kind": "paragraph",
                "text": "In the separate three-point problem, construct two independent chord bisectors.",
                "source": [
                  710,
                  710
                ]
              }
            ],
            [
              {
                "kind": "paragraph",
                "text": "Distinguish a repeated point, three exactly aligned points and three almost aligned points.",
                "source": [
                  718,
                  718
                ]
              }
            ]
          ],
          "solution": [
            {
              "kind": "paragraph",
              "text": "M=(60,10), n=(0,1), C=(60,−20), r=50 mm. Three-point bisectors x=60 and y=−30 give C=(60,−30), r=40√2≈56.56854 mm, rank 2. Replacing the third point by (180,10) gives rank 1 and inconsistent equations (no finite circle); by (20,10) gives rank 1 and insufficient distinct points; by (180,10.001) gives rank 2 but an unreliable nearly collinear construction. Check both independent constructions and all reasons. If the offset is reversed, draw the normal from the directed chord. If the same chord is used twice, choose another distinct chord.",
              "source": [
                726,
                726
              ]
            },
            {
              "kind": "figure",
              "file": "P010a-two-answer.svg",
              "alt": "Primary completed two-position answer.",
              "source": [
                728,
                728
              ]
            },
            {
              "kind": "figure",
              "file": "P010a-three-answer.svg",
              "alt": "Primary completed three-position answer.",
              "source": [
                730,
                730
              ]
            }
          ]
        },
        {
          "id": "reserve",
          "question": [
            {
              "kind": "paragraph",
              "text": "Two-position X₁=(−15,5), X₂=(−15,65) mm, t=+40 mm. Construct centre and radius. Independently construct the circle with third point (45,5) mm; find centre, radius and rank. Classify replacements (−15,125), (−15,5), (−14.999,125) mm with reasons.",
              "source": [
                691,
                691
              ]
            },
            {
              "kind": "figure",
              "file": "P010b-two-givens.svg",
              "alt": "Reserve two-position givens.",
              "source": [
                692,
                692
              ]
            },
            {
              "kind": "figure",
              "file": "P010b-three-givens.svg",
              "alt": "Reserve three-position givens.",
              "source": [
                693,
                693
              ]
            }
          ],
          "hints": [
            [
              {
                "kind": "paragraph",
                "text": "Find the midpoint and identify the positive normal before applying the offset.",
                "source": [
                  702,
                  702
                ]
              }
            ],
            [
              {
                "kind": "paragraph",
                "text": "In the separate three-point problem, construct two independent chord bisectors.",
                "source": [
                  710,
                  710
                ]
              }
            ],
            [
              {
                "kind": "paragraph",
                "text": "Distinguish a repeated point, three exactly aligned points and three almost aligned points.",
                "source": [
                  718,
                  718
                ]
              }
            ]
          ],
          "solution": [
            {
              "kind": "paragraph",
              "text": "M=(−15,35), n=(−1,0), C=(−55,35), r=50 mm. Triple bisectors y=35 and x=15 give C=(15,35), r=30√2≈42.42641 mm, rank 2. Replacing the third point by (−15,125) gives inconsistent collinear equations; by (−15,5) gives insufficient distinct points; by (−14.999,125) gives a nearly collinear unreliable construction. Their coefficient ranks are 1, 1 and 2 respectively. Check both separate constructions and reasons using the same accuracy criteria.",
              "source": [
                739,
                739
              ]
            },
            {
              "kind": "figure",
              "file": "P010b-two-answer.svg",
              "alt": "Reserve completed two-position answer.",
              "source": [
                741,
                741
              ]
            },
            {
              "kind": "figure",
              "file": "P010b-three-answer.svg",
              "alt": "Reserve completed three-position answer.",
              "source": [
                743,
                743
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "M08-P011",
      "objectives": [
        "LO3"
      ],
      "conditional": true,
      "activity": "M08-A007",
      "fixtures": [
        "V017-three",
        "V047-T-reordered",
        "V049",
        "V049-reordered"
      ],
      "variants": [
        {
          "id": "primary",
          "question": [
            {
              "kind": "heading",
              "text": "Problem 11 — Four-bar geometry and order (LO3, supplementary study)",
              "source": [
                750,
                750
              ]
            },
            {
              "kind": "paragraph",
              "text": "Use the three target poses below, CCW, W=150 mm, minimum 50°.",
              "source": [
                752,
                752
              ]
            },
            {
              "kind": "table",
              "rows": [
                [
                  "Pose",
                  "A (mm)",
                  "B (mm)"
                ],
                [
                  "1",
                  "(24.148145657227,6.470476127563)",
                  "(92.121432044351,72.837880308636)"
                ],
                [
                  "2",
                  "(6.470476127563,24.148145657227)",
                  "(88.606271721413,71.883992587655)"
                ],
                [
                  "3",
                  "(−17.677669529664,17.677669529664)",
                  "(66.734267069045,61.262356744964)"
                ]
              ],
              "source": [
                754,
                758
              ]
            },
            {
              "kind": "paragraph",
              "text": "Construct both fixed pivots and find the four lengths, branch and input travel. Explain whether matching target lengths proves continuous motion; check the ordered interval. If the order changes to 1,3,2 with the same direction, can it be visited within one turn?",
              "source": [
                760,
                760
              ]
            },
            {
              "kind": "figure",
              "file": "T3-givens.svg",
              "alt": "T3 target-only geometry.",
              "source": [
                761,
                761
              ]
            }
          ],
          "hints": [
            [
              {
                "kind": "paragraph",
                "text": "Follow each material point across the three poses; do not mix A and B.",
                "source": [
                  784,
                  784
                ]
              }
            ],
            [
              {
                "kind": "paragraph",
                "text": "Compute the local input angles and add the directed increments, taking care at the 0° seam.",
                "source": [
                  792,
                  792
                ]
              }
            ]
          ],
          "solution": [
            {
              "kind": "paragraph",
              "text": "O≈(0,0), D≈(110,0), lengths [110,25,95,75] mm, positive branch. Nominal θ=15°,75°,135°, travel 120°. Reordering requires 120°+300°=420°, outside one turn. For the nominal directed interval 15°–135°, d ranges from 86.09534 to 128.89564 mm. Both are strictly inside |95−75|=20 mm and 95+75=170 mm. The nominal interval is geometrically regular, but distance fit alone is insufficient: the forward calculation must confirm both material points at every target on one regular ordered branch. Check both independent constructions, labelled connections, lengths, branch, travel and reasoning. If you used the world x-axis, reconstruct the local frame along O→D.",
              "source": [
                800,
                800
              ]
            },
            {
              "kind": "figure",
              "file": "T3-answer.svg",
              "alt": "Primary solved reference construction.",
              "source": [
                802,
                802
              ]
            }
          ]
        },
        {
          "id": "reserve",
          "question": [
            {
              "kind": "paragraph",
              "text": "Use the following independent targets, CW, W=150 mm, minimum 50°. Answer the same questions.",
              "source": [
                767,
                767
              ]
            },
            {
              "kind": "table",
              "rows": [
                [
                  "Pose",
                  "A (mm)",
                  "B (mm)"
                ],
                [
                  "1",
                  "(−2.882476259680679,41.56296022294938)",
                  "(47.476859776351596,−40.46142501711189)"
                ],
                [
                  "2",
                  "(16.56296022294938,22.11752374031932)",
                  "(71.67974126109783,−56.788768454871295)"
                ],
                [
                  "3",
                  "(9.445436482630058,−4.445436482630057)",
                  "(86.92095012963189,−61.55591962831211)"
                ]
              ],
              "source": [
                769,
                773
              ]
            },
            {
              "kind": "figure",
              "file": "V049-givens.svg",
              "alt": "Reserve target-only geometry.",
              "source": [
                775,
                775
              ]
            },
            {
              "kind": "paragraph",
              "text": "Construct both fixed pivots and find the four lengths, branch and input travel. Explain whether matching target lengths proves continuous motion; check the ordered interval. If the order changes to 1,3,2 with the same direction, can it be visited within one turn?",
              "source": [
                760,
                760
              ]
            }
          ],
          "hints": [
            [
              {
                "kind": "paragraph",
                "text": "Follow each material point across the three poses; do not mix A and B.",
                "source": [
                  784,
                  784
                ]
              }
            ],
            [
              {
                "kind": "paragraph",
                "text": "Compute the local input angles and add the directed increments, taking care at the 0° seam.",
                "source": [
                  792,
                  792
                ]
              }
            ]
          ],
          "solution": [
            {
              "kind": "paragraph",
              "text": "O≈(−10,15), D≈(102.5,15), lengths [112.5,27.5,96.25,78.125] mm, negative branch. Nominal θ=75°,15°,315°, clockwise travel 120° through the seam. The reordered travel is 420°. For the correct clockwise interval, include θ=0° between 15° and 315°. With these nominal dimensions, d ranges from 85.00000 to 108.67869 mm, inside (18.125,174.375) mm. The nominal interval is geometrically regular, but distance fit alone is insufficient: the forward calculation must confirm every target and its regular ordered branch. Check both constructions, labelled connections, lengths, branch, travel and reasoning.",
              "source": [
                811,
                811
              ]
            },
            {
              "kind": "figure",
              "file": "V049-answer.svg",
              "alt": "Reserve solved reference construction.",
              "source": [
                813,
                813
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "M08-P012",
      "objectives": [
        "LO4"
      ],
      "conditional": true,
      "activity": "M08-A008",
      "fixtures": [
        "V031",
        "V031-zero",
        "V032",
        "V032-zero",
        "V050-primary",
        "V050-alternate"
      ],
      "variants": [
        {
          "id": "primary",
          "question": [
            {
              "kind": "heading",
              "text": "Problem 12 — Choose a design that meets the requirements (LO4, supplementary study)",
              "source": [
                820,
                820
              ]
            },
            {
              "kind": "paragraph",
              "text": "Given the two poses below, W=150 mm, minimum acute 50°, CCW:",
              "source": [
                822,
                822
              ]
            },
            {
              "kind": "table",
              "rows": [
                [
                  "Pose",
                  "A (mm)",
                  "B (mm)"
                ],
                [
                  "1",
                  "(32.88924172750679,11.970705016398405)",
                  "(99.50400710132428,64.76722984702762)"
                ],
                [
                  "2",
                  "(6.077686218342563,34.468271355427284)",
                  "(86.39845290560727,62.28147754906823)"
                ]
              ],
              "source": [
                824,
                827
              ]
            },
            {
              "kind": "paragraph",
              "text": "Predict which offset pair works: (0,0) or (30.31088913245535,64.6569127872966) mm. Compare both, or find another pair that meets the same requirements. Do not change targets, direction or limits. Begin at zero offsets with target outlines only. Explain why the rejected candidate fails.",
              "source": [
                829,
                829
              ]
            },
            {
              "kind": "paragraph",
              "text": "Separately, consider g/a/b/c=80/30/60/50 mm, CW θ=60°→300° through 0°, minimum55°. Do the two endpoint readings establish compliance? Calculate the interval minimum and verdict.",
              "source": [
                831,
                831
              ]
            },
            {
              "kind": "figure",
              "file": "V031-givens.svg",
              "alt": "Primary target-only plate poses.",
              "source": [
                832,
                832
              ]
            }
          ],
          "hints": [
            [
              {
                "kind": "paragraph",
                "text": "At zero offset the radius is half the chord length; compare both radii with the supported 10–300 mm four-bar range.",
                "source": [
                  855,
                  855
                ]
              }
            ],
            [
              {
                "kind": "paragraph",
                "text": "For the second pair, check both fixed pivots, all target fits, assembly, direction and full interval, then the two margins.",
                "source": [
                  863,
                  863
                ]
              }
            ],
            [
              {
                "kind": "paragraph",
                "text": "For the separate interval question, evaluate d at the interior 0° position as well as at both endpoints.",
                "source": [
                  871,
                  871
                ]
              }
            ]
          ],
          "solution": [
            {
              "kind": "paragraph",
              "text": "With t_A=t_B=0, the output radius is half the distance between B₁ and B₂: √((86.39845290560727−99.50400710132428)²+(62.28147754906823−64.76722984702762)²)/2≈6.669605 mm, below 10 mm. For the second pair, use C=M+tn separately for A and B. This gives O≈(0,0) mm and D≈(105,0) mm, with nominal lengths [105,35,85,65] mm, positive branch and input angles 20° to 80° (travel 60°). The nominal distance d ranges from 73.09760 to 104.75536 mm, strictly between 20 and 150 mm. The endpoint acute angles are 56.451255° and 87.529480°; the smaller exceeds 50°. The mounting margin is 150−105≈45 mm. In the separate interval problem, d is 70 mm at each endpoint and 50 mm at θ=0°. At the interior position, cos μ=(60²+50²−50²)/(2×60×50)=0.6, so μₐ≈53.13010°. At either endpoint, substitute d=70 mm to obtain μₐ≈78.46304°. The interval is geometrically regular but fails the 55° limit at travel 60°. Endpoint checks are insufficient.",
              "source": [
                879,
                879
              ]
            },
            {
              "kind": "paragraph",
              "text": "An alternative pair must preserve the required poses, direction and limits, satisfy both design margins and pass every forward-motion and regular-interval check when that calculation is available. No interactive completion is awarded for this reference study.",
              "source": [
                881,
                881
              ]
            },
            {
              "kind": "figure",
              "file": "V031-answer.svg",
              "alt": "Primary ideal reference candidate.",
              "source": [
                883,
                883
              ]
            }
          ]
        },
        {
          "id": "reserve",
          "question": [
            {
              "kind": "paragraph",
              "text": "Use these independent target poses with the W = 150 mm, minimum acute angle 50°, and CCW direction:",
              "source": [
                838,
                838
              ]
            },
            {
              "kind": "table",
              "rows": [
                [
                  "Pose",
                  "A (mm)",
                  "B (mm)"
                ],
                [
                  "1",
                  "(20.478801107224793,14.339410908776152)",
                  "(88.9411849052236,64.7170051813842)"
                ],
                [
                  "2",
                  "(−2.1788935686914543,24.904867452293637)",
                  "(74.45917314423298,61.6690719249236)"
                ]
              ],
              "source": [
                840,
                843
              ]
            },
            {
              "kind": "paragraph",
              "text": "Compare (0,0) with (21.650635094610966,64.5774369230823) mm. For the independent interval question use g/a/b/c=90/30/70/60 mm, CW input travel from 60° to 300° through 0°, and a 55° minimum acute-angle limit.",
              "source": [
                845,
                845
              ]
            },
            {
              "kind": "figure",
              "file": "V032-givens.svg",
              "alt": "Reserve target-only poses.",
              "source": [
                846,
                846
              ]
            }
          ],
          "hints": [
            [
              {
                "kind": "paragraph",
                "text": "At zero offset the radius is half the chord length; compare both radii with the supported 10–300 mm four-bar range.",
                "source": [
                  855,
                  855
                ]
              }
            ],
            [
              {
                "kind": "paragraph",
                "text": "For the second pair, check both fixed pivots, all target fits, assembly, direction and full interval, then the two margins.",
                "source": [
                  863,
                  863
                ]
              }
            ],
            [
              {
                "kind": "paragraph",
                "text": "For the separate interval question, evaluate d at the interior 0° position as well as at both endpoints.",
                "source": [
                  871,
                  871
                ]
              }
            ]
          ],
          "solution": [
            {
              "kind": "paragraph",
              "text": "At zero offsets, the output radius is half the B-chord length, approximately 7.399638 mm, below 10 mm. With the second pair, the separate bisector constructions give O≈(0,0) mm and D≈(95,0) mm, with nominal lengths [95,25,85,65] mm, positive branch and input angles 35° to 95° (travel 60°). The distance d ranges from 75.88826 to 100.31944 mm, inside (20,150) mm. The endpoint acute angles are 59.001201° and 82.794366°; the minimum exceeds 50°. The mounting margin is 150−95≈55 mm. For the separate interval problem, d≈79.37254 mm at each endpoint and 60 mm at θ=0°. The cosine rule gives endpoint μₐ≈74.81689° and interior μₐ≈54.31467°. This geometrically regular interval fails 55° at travel 60°; endpoint checks are insufficient.",
              "source": [
                892,
                892
              ]
            },
            {
              "kind": "paragraph",
              "text": "An alternative pair must preserve the required poses, direction and limits, satisfy both design margins and pass every forward-motion and regular-interval check when available. No interactive completion is awarded for this reference study.",
              "source": [
                894,
                894
              ]
            },
            {
              "kind": "figure",
              "file": "V032-answer.svg",
              "alt": "Reserve ideal reference candidate.",
              "source": [
                896,
                896
              ]
            }
          ]
        }
      ]
    }
  ],
  "assessmentActivities": [
    {
      "id": "M08-A005",
      "problems": [
        "M08-P009"
      ]
    },
    {
      "id": "M08-A006",
      "problems": [
        "M08-P010"
      ]
    },
    {
      "id": "M08-A007",
      "problems": [
        "M08-P011"
      ]
    },
    {
      "id": "M08-A008",
      "problems": [
        "M08-P012"
      ]
    }
  ],
  "assetCount": 44
};
export const figureUrls:Readonly<Record<string,string>>={
"BDEF-givens.svg":new URL('./assets/BDEF-givens.svg',import.meta.url).href,
"F00-application.svg":new URL('./assets/F00-application.svg',import.meta.url).href,
"F01-four-bar.svg":new URL('./assets/F01-four-bar.svg',import.meta.url).href,
"F02a-chord.svg":new URL('./assets/F02a-chord.svg',import.meta.url).href,
"F02b-bisector.svg":new URL('./assets/F02b-bisector.svg',import.meta.url).href,
"F02c-result.svg":new URL('./assets/F02c-result.svg',import.meta.url).href,
"F03a-chords.svg":new URL('./assets/F03a-chords.svg',import.meta.url).href,
"F03b-result.svg":new URL('./assets/F03b-result.svg',import.meta.url).href,
"F04-R3-result.svg":new URL('./assets/F04-R3-result.svg',import.meta.url).href,
"F04a-A-construction.svg":new URL('./assets/F04a-A-construction.svg',import.meta.url).href,
"F04b-B-construction.svg":new URL('./assets/F04b-B-construction.svg',import.meta.url).href,
"F05-generation.svg":new URL('./assets/F05-generation.svg',import.meta.url).href,
"F06-family.svg":new URL('./assets/F06-family.svg',import.meta.url).href,
"F07-rank.svg":new URL('./assets/F07-rank.svg',import.meta.url).href,
"F08-branch.svg":new URL('./assets/F08-branch.svg',import.meta.url).href,
"F09-transmission.svg":new URL('./assets/F09-transmission.svg',import.meta.url).href,
"F10-interval.svg":new URL('./assets/F10-interval.svg',import.meta.url).href,
"P002-answer.svg":new URL('./assets/P002-answer.svg',import.meta.url).href,
"P002-givens.svg":new URL('./assets/P002-givens.svg',import.meta.url).href,
"P004-answer.svg":new URL('./assets/P004-answer.svg',import.meta.url).href,
"P004-givens.svg":new URL('./assets/P004-givens.svg',import.meta.url).href,
"P010a-three-answer.svg":new URL('./assets/P010a-three-answer.svg',import.meta.url).href,
"P010a-three-givens.svg":new URL('./assets/P010a-three-givens.svg',import.meta.url).href,
"P010a-two-answer.svg":new URL('./assets/P010a-two-answer.svg',import.meta.url).href,
"P010a-two-givens.svg":new URL('./assets/P010a-two-givens.svg',import.meta.url).href,
"P010b-three-answer.svg":new URL('./assets/P010b-three-answer.svg',import.meta.url).href,
"P010b-three-givens.svg":new URL('./assets/P010b-three-givens.svg',import.meta.url).href,
"P010b-two-answer.svg":new URL('./assets/P010b-two-answer.svg',import.meta.url).href,
"P010b-two-givens.svg":new URL('./assets/P010b-two-givens.svg',import.meta.url).href,
"R2-answer.svg":new URL('./assets/R2-answer.svg',import.meta.url).href,
"R2-givens.svg":new URL('./assets/R2-givens.svg',import.meta.url).href,
"R3-givens.svg":new URL('./assets/R3-givens.svg',import.meta.url).href,
"S2-answer.svg":new URL('./assets/S2-answer.svg',import.meta.url).href,
"S2-givens.svg":new URL('./assets/S2-givens.svg',import.meta.url).href,
"S3-answer.svg":new URL('./assets/S3-answer.svg',import.meta.url).href,
"S3-givens.svg":new URL('./assets/S3-givens.svg',import.meta.url).href,
"T3-answer.svg":new URL('./assets/T3-answer.svg',import.meta.url).href,
"T3-givens.svg":new URL('./assets/T3-givens.svg',import.meta.url).href,
"V031-answer.svg":new URL('./assets/V031-answer.svg',import.meta.url).href,
"V031-givens.svg":new URL('./assets/V031-givens.svg',import.meta.url).href,
"V032-answer.svg":new URL('./assets/V032-answer.svg',import.meta.url).href,
"V032-givens.svg":new URL('./assets/V032-givens.svg',import.meta.url).href,
"V049-answer.svg":new URL('./assets/V049-answer.svg',import.meta.url).href,
"V049-givens.svg":new URL('./assets/V049-givens.svg',import.meta.url).href
};
