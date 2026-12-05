// Structured original academic blocks extracted from pinned B06 manuscript 56184725ace237037d37c98a94d4c8d121412880.
// No runtime Markdown parsing or import of draft/fixtures. IDs and block roles are internal.
export type Block =
 | {kind:'heading'|'paragraph';text:string}
 | {kind:'figure';file:string;alt:string}
 | {kind:'math';latex:string}
 | {kind:'table';rows:readonly (readonly string[])[]}
 | {kind:'list';ordered:boolean;items:readonly string[]};
export type Objective='LO1'|'LO2'|'LO3';
export interface Problem {id:string;objective:Objective;kind:'worked'|'practice'|'assessment';question:string;hints:readonly string[];solutions:readonly string[];cases:readonly string[]}
export interface Activity {id:string;objective:Objective;question:string;hints:readonly string[];feedback:string;cases:readonly string[]}
export const contentVersion='0.1.0-editorial-draft';
export const sourceBlob='56184725ace237037d37c98a94d4c8d121412880';
export const blocks:Readonly<Record<string,readonly Block[]>>={
  "M05-I01": [
    {
      "kind": "heading",
      "text": "Why should a cutting tool return quickly?"
    },
    {
      "kind": "paragraph",
      "text": "In a conventional mechanical shaper, a single-point tool moves across a stationary workpiece and removes a thin layer of material. At the end of the cut, the tool must travel back before the next cut can begin. Both movements cover the same distance, but only one is the working stroke. Spending less time on the idle return can reduce the cycle time for a specified cutting duration. The crank can rotate at constant speed even though the tool takes unequal times to move in the two directions."
    },
    {
      "kind": "figure",
      "file": "shaper-cycle.svg",
      "alt": "Illustrative cutting and idle return along the same horizontal path"
    },
    {
      "kind": "paragraph",
      "text": "Suppose the tool travels 100 mm during cutting and 100 mm during return. Could it complete the return in half the cutting time without changing the motor speed during a revolution? The answer lies in the arrangement of the mechanism, not in making the return path shorter. This lesson examines two arrangements that produce this effect."
    },
    {
      "kind": "paragraph",
      "text": "Allow about 50 minutes for the main lesson, including three investigations and a short self-check; spend additional time on practice or the optional proof if needed."
    },
    {
      "kind": "heading",
      "text": "Before you begin"
    },
    {
      "kind": "paragraph",
      "text": "A rigid link has a fixed distance between any two points on it. A revolute pair permits rotation about a pin, whereas a prismatic pair permits sliding along a straight guide. A crank completes full turns; a rocker swings through a limited angle. A ram is the translating member carrying the tool. Reciprocating motion means repeated movement back and forth. The stroke is the distance between the ram's two extreme positions, not its distance from the drawing origin."
    },
    {
      "kind": "paragraph",
      "text": "Recall that one complete turn is 360° or 2π radians. If a shaft makes N revolutions in one minute, the time for one revolution is 60/N seconds. At 60 rpm this is one second; at 30 rpm it is two seconds. At uniform speed, one quarter of a revolution takes one quarter of that time. We will use this idea even when a ram stroke occupies more or less than half a revolution."
    },
    {
      "kind": "heading",
      "text": "By the end of this lesson, you should be able to"
    },
    {
      "kind": "list",
      "ordered": false,
      "items": [
        "Identify the crank, sliding block, slot, fixed pivots, connecting rod and ram, and explain why one slotted member rocks while the other turns continuously.",
        "Determine the actual ram stroke, cutting and return driver angles, durations and time ratio from specified dimensions and uniform speed.",
        "Select dimensions for a specified quick-return ratio in both mechanisms and explain why equal ratios need not give equal strokes."
      ]
    }
  ],
  "M05-C01": [
    {
      "kind": "heading",
      "text": "1. Follow the motion through the links"
    },
    {
      "kind": "paragraph",
      "text": "We will call the fixed slot pivot O and the crank centre C. The driving crank CB has radius r. Its pin B carries a block which can slide along the slotted member about O. As B travels around the crank circle, the line OB changes direction and the distance OB changes. A different pin P, attached to the slotted member at a **fixed** distance OP = L, connects to the rod PR of length ℓ. R is the ram pin. It cannot leave the horizontal ram guide."
    },
    {
      "kind": "paragraph",
      "text": "The two fixed centres and guide belong to the frame. Counting the frame, crank, block, slotted member, rod and ram gives six links. There are five pin joints and two sliding pairs. For the ordinary planar configuration the nominal mobility is 3(6−1)−2(7)=1: the single crank input determines the motion of the rest. This count alone is not proof that every exceptional configuration can assemble."
    },
    {
      "kind": "paragraph",
      "text": "Use the same coordinates in all calculations: O is the origin; positive x is rightwards and positive y upwards. The crank angle θ is measured counterclockwise from the horizontal ray pointing right at C, not from O. At θ=0 the driver points right. In our arrangement the cutting stroke is towards negative x and the return is towards positive x. Other machines may use the opposite physical direction. Here the direction convention stays the same throughout."
    },
    {
      "kind": "table",
      "rows": [
        [
          "Symbol",
          "Meaning",
          "Typical problem unit"
        ],
        [
          "d",
          "Fixed distance OC",
          "mm"
        ],
        [
          "r",
          "Driver radius CB",
          "mm"
        ],
        [
          "L",
          "Fixed output-arm length OP",
          "mm"
        ],
        [
          "ℓ",
          "Connecting rod length PR",
          "mm"
        ],
        [
          "h",
          "Height of ram guide above O",
          "mm"
        ],
        [
          "θ",
          "Driver angle measured from +x at C",
          "degrees or radians"
        ],
        [
          "N, ω",
          "Uniform shaft speed",
          "rpm, rad/s"
        ],
        [
          "x, S",
          "Ram coordinate and stroke",
          "mm"
        ],
        [
          "T_c, T_r, Q",
          "Cutting time, return time, cutting/return ratio",
          "s, s, dimensionless"
        ]
      ]
    },
    {
      "kind": "paragraph",
      "text": "Lengths can be calculated consistently in millimetres or metres; use metres for speeds in m/s. Angles in trigonometric calculations must use the appropriate calculator mode."
    }
  ],
  "M05-C02": [
    {
      "kind": "heading",
      "text": "2. Crank and slotted lever: the pivot is outside the circle"
    },
    {
      "kind": "figure",
      "file": "csl-c1.svg",
      "alt": "Crank and slotted lever at the rightward driver position; dimensions and reference axes"
    },
    {
      "kind": "paragraph",
      "text": "In this arrangement C is above O and d exceeds r. Imagine moving a straightedge from O until it just touches each side of the crank circle. The block cannot swing the slot beyond those two lines. The slot moves to one tangent, reverses its angular motion and swings to the other. The crank, meanwhile, turns continuously."
    },
    {
      "kind": "paragraph",
      "text": "P lies on the same ray from O as B, at fixed radius L. For this lesson the ram guide is at height h=L; the ram lies to the right of P. These choices matter: an offset guide or a different assembly can change the position of the ram extrema."
    },
    {
      "kind": "heading",
      "text": "Find the limiting angles"
    },
    {
      "kind": "figure",
      "file": "csl-extrema.svg",
      "alt": "Dimensionally scaled tangent construction and the two ram endpoints for the nominal slotted-lever case"
    },
    {
      "kind": "paragraph",
      "text": "At a tangent B_e, the radius CB_e is perpendicular to OB_e. The right triangle OCB_e has hypotenuse d and opposite side r for the angle α between the tangent and the vertical OC."
    },
    {
      "kind": "math",
      "latex": "\\sin\\alpha=\\frac r d,\\qquad \\alpha=\\sin^{-1}(r/d)."
    },
    {
      "kind": "paragraph",
      "text": "The two tangent configurations have driver angles 360°−α (right endpoint, maximum x) and 180°+α (left endpoint, minimum x). Starting at the right endpoint, the counterclockwise driver crosses 360°, passes through zero and reaches the left endpoint. Consequently,"
    },
    {
      "kind": "math",
      "latex": "\\Delta\\theta_c=180^\\circ+2\\alpha,\\qquad \\Delta\\theta_r=180^\\circ-2\\alpha."
    },
    {
      "kind": "paragraph",
      "text": "Notice that α describes the limiting swing of the slotted arm, while the two stroke angles are angles turned by the driver."
    },
    {
      "kind": "heading",
      "text": "Find the actual ram stroke"
    },
    {
      "kind": "paragraph",
      "text": "At either tangent, P has horizontal coordinate ±L sin α and vertical coordinate L cos α. The vertical distance between P and the ram guide is the same at both endpoints: g=L(1−cos α). The connecting rod has the same horizontal projection H=√(ℓ²−g²) in both cases. Thus"
    },
    {
      "kind": "math",
      "latex": "x_{\\min}=H-L\\sin\\alpha,\\qquad x_{\\max}=H+L\\sin\\alpha,"
    },
    {
      "kind": "math",
      "latex": "S=x_{\\max}-x_{\\min}=2L\\sin\\alpha=\\frac{2Lr}{d}."
    },
    {
      "kind": "paragraph",
      "text": "The rod projection cancels when subtracting the endpoints. This does not mean the rod length is unimportant: it must reach the guide at every crank angle. The formula holds for the particular geometry and dimension range studied here."
    },
    {
      "kind": "heading",
      "text": "Drawing the limiting positions"
    },
    {
      "kind": "paragraph",
      "text": "Use the scaled construction as a guide after trying the following on paper. Choose a convenient drawing scale and state it; do not measure a printout without a calibrated scale. Mark O and C with separation d, and draw the crank circle of radius r centred at C. Draw the circle with OC as its diameter. Its two intersections with the crank circle are the tangent points because an angle subtended by a diameter is a right angle. Draw the rays OB_e. Mark each P_e at distance L on the appropriate ray. Draw the horizontal guide y=L and intersect it with a circle of radius ℓ centred at each P_e. Choose the intersection to the right of P_e. Subtract the two ram coordinates to obtain the stroke. Compare with the analytical value. This is an explanatory construction, not a separate graded graphical method."
    },
    {
      "kind": "heading",
      "text": "Optional: why are these the actual ram extrema?"
    },
    {
      "kind": "paragraph",
      "text": "For any θ, B=(r cos θ, d+r sin θ). Let ρ=OB and let u=(B−O)/ρ be the unit vector towards the block. P=Lu, so the connecting rod and guide give"
    },
    {
      "kind": "math",
      "latex": "x=P_x+\\sqrt{\\ell^2-(h-P_y)^2}."
    },
    {
      "kind": "paragraph",
      "text": "The positive root selects the right-hand rod assembly. Write φ for the signed slot angle from the vertical towards the right. Then P=(L sin φ,L cos φ), with −α≤φ≤α. Differentiating x with respect to φ gives"
    },
    {
      "kind": "math",
      "latex": "\\frac{dx}{d\\phi}=L\\cos\\phi-\\frac{L^2(1-\\cos\\phi)\\sin\\phi}{\\sqrt{\\ell^2-L^2(1-\\cos\\phi)^2}}."
    },
    {
      "kind": "paragraph",
      "text": "For φ<0 the second contribution is positive. For φ≥0, comparing the two terms and squaring their nonnegative sides gives the sufficient condition ℓ cos φ>L(1−cos φ). In our range r/d≤0.8, cos φ≥0.6 and ℓ≥1.1L, so this inequality holds. Therefore x increases strictly with φ, and the two limiting slot angles really are the two ram endpoints. The derivative of slot bearing with respect to θ is (r²+dr sin θ)/ρ²; it vanishes precisely at the two tangencies for r>0. An ordinary reversal is not a loss of the rod assembly."
    }
  ],
  "M05-C03": [
    {
      "kind": "heading",
      "text": "3. Whitworth: the pivot is inside the circle"
    },
    {
      "kind": "figure",
      "file": "whitworth-w1.svg",
      "alt": "Whitworth geometry with B and P on opposite sides of O, and a horizontal guide through O"
    },
    {
      "kind": "paragraph",
      "text": "Now C lies below O and r exceeds d. O is inside the crank circle. As B completes a revolution about C, the line from O to B turns through a full revolution as well. The slotted member rotates rather than oscillates. The connecting rod attaches to P on the opposite side of O from B. OP remains L, but BP changes because the block slides. Do not use BP as the fixed arm length. The guide in this arrangement passes through O, so h=0."
    },
    {
      "kind": "figure",
      "file": "whitworth-extrema.svg",
      "alt": "Dimensionally scaled horizontal-arm construction and ram endpoints for the nominal Whitworth case"
    },
    {
      "kind": "paragraph",
      "text": "At the ram endpoints, OP is horizontal. Since B is on the opposite ray, B also lies on the horizontal line through O. The vertical component of CB must therefore equal d, giving"
    },
    {
      "kind": "math",
      "latex": "\\sin\\delta=\\frac d r,\\qquad \\delta=\\sin^{-1}(d/r)."
    },
    {
      "kind": "paragraph",
      "text": "When B is to the left, P is to the right and the ram is at its maximum x; θ_max=180°−δ. When B is to the right, P is to the left and the ram is at its minimum x; θ_min=δ. The driver again crosses 360° during cutting, so"
    },
    {
      "kind": "math",
      "latex": "\\Delta\\theta_c=180^\\circ+2\\delta,\\qquad \\Delta\\theta_r=180^\\circ-2\\delta."
    },
    {
      "kind": "paragraph",
      "text": "At the extremes the rod is horizontal. Therefore x_min=ℓ−L and x_max=ℓ+L:"
    },
    {
      "kind": "math",
      "latex": "S=2L."
    },
    {
      "kind": "paragraph",
      "text": "Changing d at fixed r changes the timing ratio but not the stroke of this particular Whitworth arrangement. The fixed output-arm length determines the stroke."
    },
    {
      "kind": "heading",
      "text": "Drawing the limiting positions"
    },
    {
      "kind": "paragraph",
      "text": "Draw the crank circle with centre C a distance d below O. Draw the horizontal line through O; its two intersections with the crank circle locate B at the limiting configurations. On the opposite ray from each B, mark P at distance L. From each P measure ℓ to the right along the guide to locate R. The difference between the two ram coordinates is the stroke. Unlike the earlier tangent construction, no tangents from O to the crank circle exist because O lies inside it. Use the illustrated construction for comparison after attempting the drawing."
    },
    {
      "kind": "heading",
      "text": "Optional: why does the slot turn fully, and why is the stroke 2L?"
    },
    {
      "kind": "paragraph",
      "text": "Here B=(r cos θ,−d+r sin θ). With u=(B−O)/ρ, P=−Lu and x=P_x+√(ℓ²−P_y²). For slot bearing β, dβ/dθ=(r²−dr sin θ)/ρ²>0 because r>d. The driver circle encloses O, so its bearing completes a positive revolution. Since P_x²+P_y²=L²,"
    },
    {
      "kind": "paragraph",
      "text": "$$x=P_x+\\sqrt{\\ell^2-L^2+P_x^2},\\qquad \\frac{dx}{dP_x}=1+\\frac{P_x}{\\sqrt{\\ell^2-L^2+P_x^2}}>0$$"
    },
    {
      "kind": "paragraph",
      "text": "when ℓ>L. As the arm rotates once, P_x passes between −L and +L. The two horizontal arm positions give the actual extrema. The formula is not a universal stroke rule for all Whitworth layouts."
    }
  ],
  "M05-C04": [
    {
      "kind": "heading",
      "text": "4. Turn angles into times"
    },
    {
      "kind": "figure",
      "file": "csl-timing.svg",
      "alt": "The nominal slotted-lever driver circle with the longer cutting and shorter return arcs"
    },
    {
      "kind": "figure",
      "file": "whitworth-timing.svg",
      "alt": "The nominal Whitworth driver circle with the corresponding cutting and return arcs"
    },
    {
      "kind": "paragraph",
      "text": "At uniform N rpm, one driver revolution takes T=60/N seconds. Divide each stroke angle by 360° to find its fraction of the cycle. With angles in degrees,"
    },
    {
      "kind": "paragraph",
      "text": "$$T_c=\\frac{\\Delta\\theta_c}{360^\\circ}\\frac{60}{N},\\quad T_r=\\frac{\\Delta\\theta_r}{360^\\circ}\\frac{60}{N},\\quad Q=\\frac{T_c}{T_r}=\\frac{\\Delta\\theta_c}{\\Delta\\theta_r}.$$"
    },
    {
      "kind": "paragraph",
      "text": "Equivalently, with radians and ω=2πN/60, the time is Δθ/ω. If a denotes α for the rocking arrangement or δ for Whitworth, the radian expression is Q=(π+2a)/(π−2a). Both times together must equal one revolution period."
    },
    {
      "kind": "paragraph",
      "text": "The tool covers S in each direction. Its mean cutting velocity is −S/T_c and its mean return velocity is +S/T_r. The negative sign denotes motion to the left, not a negative speed. Their speed magnitudes are S/T_c and S/T_r. The ratio of return to cutting mean speed is Q. The instantaneous ram velocity is not constant; the ram slows to a stop at each reversal."
    }
  ],
  "M05-C04-prediction": [
    {
      "kind": "paragraph",
      "text": "**Think before checking.** If the motor turns twice as fast with exactly the same dimensions, does Q change? If the two travels are both 100 mm, why can the return take less time?"
    }
  ],
  "M05-C04-reveal": [
    {
      "kind": "paragraph",
      "text": "**Explanation.** Doubling N halves both times, so their ratio stays unchanged. The same distance in less time requires a larger mean speed, not a shorter stroke."
    }
  ],
  "M05-C04-extension": [
    {
      "kind": "heading",
      "text": "5. Choose a dimension rather than calculate a ratio"
    },
    {
      "kind": "paragraph",
      "text": "A specified ratio Q can be converted back to an angle. From Q(π−2a)=π+2a,"
    },
    {
      "kind": "math",
      "latex": "a=\\frac{\\pi}{2}\\frac{Q-1}{Q+1},\\qquad k=\\sin a."
    },
    {
      "kind": "paragraph",
      "text": "In degrees the first factor is 90°. In the slotted-lever arrangement set r=dk; in Whitworth set d=rk. For example, Q=2 gives a=30° and k=0.5. The resulting dimension must fit the selected mechanism and its allowable rod and guide geometry."
    },
    {
      "kind": "heading",
      "text": "6. Check the limitations before interpreting a result"
    },
    {
      "kind": "paragraph",
      "text": "For the rocking arrangement, d must exceed r; the nonzero ratio r/d is restricted to 0.01–0.8 in this lesson. For Whitworth, r must exceed d and 0≤d/r≤0.8. Both use a rod length between 1.1L and 3L, with additional individual dimension limits in the experiment. These conservative ranges allow a regular full cycle and a well-defined right-hand rod assembly. They are not universal machine-design limits."
    },
    {
      "kind": "paragraph",
      "text": "If r=0 in the rocking arrangement, the crank pin stays at C and the ram does not move. The driver phase clock still has a nominal period, but there are no separate stroke times or ratio. If d=0 in Whitworth, O and C coincide while r remains nonzero: the ram still travels 2L and each stroke takes half a revolution, so Q=1. If r=d>0, B meets O at one crank angle and the slot direction is undefined. If the connecting rod is too short to reach the guide, a full cycle cannot be drawn. At exact rod-guide tangency the two possible rod assemblies meet; this is different from an ordinary ram reversal."
    },
    {
      "kind": "paragraph",
      "text": "All links here are rigid, joints ideal and the driver speed positive and uniform. The diagrams describe joint-centre geometry, not component thickness or clearance. They do not predict cutting force, wear, friction, stress, energy consumption or collision. With variable driver speed the angle ratio alone cannot determine the ratio of times."
    }
  ],
  "M05-E01": [
    {
      "kind": "paragraph",
      "text": "Each investigation begins with a stationary drawing at the rightward driver position. Record your prediction first. Then use the angle control, event buttons or playback to examine the mechanism. Pause before recording a position. The angle, elapsed time, diagram and table refer to the same driver position. The slider controls physical dimensions; playback rate only changes how fast you watch the drawing."
    }
  ],
  "M05-A001-question": [
    {
      "kind": "heading",
      "text": "Investigation 1 — Which slotted member turns all the way around?"
    },
    {
      "kind": "paragraph",
      "text": "**Starting dimensions.** Use the crank-and-slotted-lever case d=300, r=120, L=200, ℓ=300 mm at N=60 rpm; guide height 200 mm. Then use Whitworth d=50, r=75, L=60, ℓ=150 mm at N=60 rpm; guide through O."
    },
    {
      "kind": "list",
      "ordered": true,
      "items": [
        "Before moving either mechanism, locate O, C, B, P and R. Predict whether the slot rocks or rotates fully. Record your reasoning from the position of O relative to the crank circle.",
        "In the slotted-lever case, go to each ram endpoint and record both positions. Observe the slot direction between the endpoints. You may watch a cycle or use the exact angle control.",
        "In Whitworth, record the paused positions at 0°, 90°, 180°, 270° and 360° using the angle buttons. Watch how the direction OB changes. Compare the first and last poses and their elapsed times.",
        "Identify which member is the crank, which block slides, which point remains at fixed distance L from O and which member translates. Explain how the circular path of B determines the direction of the slot."
      ]
    },
    {
      "kind": "paragraph",
      "text": "Record a labelled observation for each mechanism. Include the two slotted-lever endpoint captures and the five Whitworth captures. A table of coordinates is just as useful as animation if you cannot use the drawing."
    }
  ],
  "M05-A001-hint-1": [
    {
      "kind": "paragraph",
      "text": "Look at whether O is inside or outside the path traced by B."
    }
  ],
  "M05-A001-hint-2": [
    {
      "kind": "paragraph",
      "text": "In the first mechanism, find the two tangents. In the second, follow the direction OB around the four quadrants."
    }
  ],
  "M05-A001-hint-3": [
    {
      "kind": "paragraph",
      "text": "Compare the two fixed distances: 120<300 and 75>50. Now decide which arrangement can turn continuously."
    }
  ],
  "M05-A001-feedback": [
    {
      "kind": "paragraph",
      "text": "The rocking case has O outside the circle and two limiting tangent directions. Whitworth has O inside the circle and its slot turns once per driver revolution. B is the sliding block; P is the rod pin at fixed radius L. The frame fixes O, C and the guide, while R translates. At 360° the pose equals the 0° pose but one second has elapsed. If your labels are incorrect, follow the crank from C to B and the connecting rod from P to R again. Try identifying an unfamiliar internal-pivot mechanism by the same reasoning."
    }
  ],
  "M05-A002-question": [
    {
      "kind": "heading",
      "text": "Investigation 2 — Same distance, different time"
    },
    {
      "kind": "paragraph",
      "text": "**Starting case:** crank and slotted lever d=300, r=120, L=200, ℓ=300 mm, 60 rpm, guide height 200 mm. Predict which stroke is shorter in time and whether its travel is shorter."
    },
    {
      "kind": "paragraph",
      "text": "At the maximum ram position record x_max, driver angle θ_max and elapsed time t_max. At the minimum record x_min, θ_min and t_min. The cut starts at the maximum position and passes through the end of the driver cycle before reaching the minimum. Therefore calculate S=x_max−x_min, cutting angle =360°−θ_max+θ_min, return angle =θ_max−θ_min, cutting time =T−t_max+t_min, and return time =t_max−t_min. Convert S to metres to compute each mean speed and indicate the direction separately."
    },
    {
      "kind": "paragraph",
      "text": "Repeat the endpoint measurement for each row, changing only the indicated quantities. Record both endpoint captures for every row."
    },
    {
      "kind": "table",
      "rows": [
        [
          "Case",
          "Setting",
          "Prediction to record before changing it"
        ],
        [
          "Original rocking case",
          "300/120/200/300 mm, 60 rpm",
          "Which travel takes longer?"
        ],
        [
          "Larger crank",
          "Change r alone to 150 mm",
          "Does stroke or ratio increase?"
        ],
        [
          "Faster driver",
          "Reset; change N alone to 120 rpm",
          "Which of stroke, ratio and duration changes?"
        ],
        [
          "Whitworth comparison",
          "d=50, r=75, L=60, ℓ=150 mm, 60 rpm, h=0",
          "Will both mechanisms have the same travel and timing?"
        ]
      ]
    },
    {
      "kind": "paragraph",
      "text": "Use the same table for all four observations."
    },
    {
      "kind": "table",
      "rows": [
        [
          "Observation",
          "Your readings or calculation"
        ],
        [
          "x_min, x_max (mm)",
          ""
        ],
        [
          "θ_min, θ_max (°)",
          ""
        ],
        [
          "t_min, t_max, T (s)",
          ""
        ],
        [
          "S (mm), Δθ_c, Δθ_r (°)",
          ""
        ],
        [
          "T_c, T_r (s), Q",
          ""
        ],
        [
          "Mean cutting and return speed magnitudes (m/s); directions",
          ""
        ]
      ]
    },
    {
      "kind": "paragraph",
      "text": "Explain the effect of changing only radius, then only speed. Compare the two mechanisms. In each individual case, is the cutting distance equal to the return distance? If they are equal, what causes the difference in time?"
    }
  ],
  "M05-A002-hint-1": [
    {
      "kind": "paragraph",
      "text": "The cut crosses the cycle boundary. Subtracting t_max from t_min without adding T would give a negative time."
    }
  ],
  "M05-A002-hint-2": [
    {
      "kind": "paragraph",
      "text": "Use the two actual ram endpoint coordinates. Do not measure the slot length as stroke."
    }
  ],
  "M05-A002-hint-3": [
    {
      "kind": "paragraph",
      "text": "For the original rocking case k=.4. Find α first, then apply the timing and stroke formulas to check your observations."
    }
  ],
  "M05-A002-feedback": [
    {
      "kind": "paragraph",
      "text": "Check your results against these approximate values; use your actual admitted readings for the answer check."
    },
    {
      "kind": "table",
      "rows": [
        [
          "Case",
          "S (mm)",
          "Cutting / return angles (°)",
          "Cutting / return time (s)",
          "Q",
          "Mean cutting / return speed (m/s)"
        ],
        [
          "Original",
          "160",
          "227.156 / 132.844",
          "0.63099 / 0.36901",
          "1.709953",
          "0.253570 / 0.433592"
        ],
        [
          "Larger crank",
          "200",
          "240 / 120",
          "0.66667 / 0.33333",
          "2",
          "0.300000 / 0.600000"
        ],
        [
          "Faster driver",
          "160",
          "227.156 / 132.844",
          "0.31549 / 0.18451",
          "1.709953",
          "0.507140 / 0.867185"
        ],
        [
          "Whitworth",
          "120",
          "263.621 / 96.379",
          "0.73228 / 0.26772",
          "2.735239",
          "0.163872 / 0.448229"
        ]
      ]
    },
    {
      "kind": "paragraph",
      "text": "The cutting direction is leftwards and return rightwards. Within each case the distances are equal. Increasing the rocking crank radius increases its stroke and ratio in this range. Doubling the driver speed halves both stroke times but changes neither the stroke nor Q. The two mechanisms have different fixed output arms and geometry, so they need not have the same travel. If you obtained the reciprocal of Q, check that cutting time is the numerator. If the angle magnitudes do not add to 360°, review which path crosses zero."
    },
    {
      "kind": "figure",
      "file": "csl-radius-change.svg",
      "alt": "Larger crank case after the comparison"
    },
    {
      "kind": "figure",
      "file": "csl-speed-change.svg",
      "alt": "Speed-only change: identical geometry at the same driver angle"
    }
  ],
  "M05-A003-question": [
    {
      "kind": "heading",
      "text": "Investigation 3 — Design a quicker return"
    },
    {
      "kind": "paragraph",
      "text": "A shaper is to spend twice as long cutting as returning. Use N=30 rpm for both arrangements. Your target is Q=2 within ±0.01."
    },
    {
      "kind": "paragraph",
      "text": "For the crank-and-slotted-lever case, start with d=200, r=120, L=180, ℓ=270 mm, guide height 180 mm. Change only r."
    },
    {
      "kind": "figure",
      "file": "csl-design-start.svg",
      "alt": "Initial rocking geometry for the design investigation"
    },
    {
      "kind": "paragraph",
      "text": "For Whitworth, start with d=50, r=80, L=50, ℓ=120 mm, guide through O. Change only d."
    },
    {
      "kind": "figure",
      "file": "whitworth-design-start.svg",
      "alt": "Initial Whitworth geometry for the design investigation"
    },
    {
      "kind": "paragraph",
      "text": "Predict which dimension you need to change and in which direction. Use the inverse relation or try admissible settings. Record the final chosen dimension and actual calculated Q for each model. In each paused case, capture both ram endpoints; calculate travel and both durations. Explain why the two strokes are different even when the ratios are nearly equal. Keep the two saved designs available for comparison."
    }
  ],
  "M05-A003-hint-1": [
    {
      "kind": "paragraph",
      "text": "Write the target ratio as (180°+2a)/(180°−2a)."
    }
  ],
  "M05-A003-hint-2": [
    {
      "kind": "paragraph",
      "text": "Solve for a before using the sine function. Which length is in the numerator in each mechanism?"
    }
  ],
  "M05-A003-hint-3": [
    {
      "kind": "paragraph",
      "text": "For a ratio of 2 the half-angle is 30°. Multiply the known denominator dimension by sin 30°."
    }
  ],
  "M05-A003-feedback": [
    {
      "kind": "paragraph",
      "text": "The ideal dimensions are r=100 mm for the first arrangement and d=40 mm for Whitworth. Both give 240° of cutting and 120° of return, or 1.33333 s and 0.66667 s. Their strokes are 180 mm and 100 mm. Your admissible design may be slightly different from these exact targets; compare the stroke and times with your own selected dimensions. The check uses the actual ratio, not its rounded display. If one design fails, correct that design without discarding your other valid observation."
    }
  ],
  "M05-E01-explore": [
    {
      "kind": "heading",
      "text": "Try your own dimensions"
    },
    {
      "kind": "figure",
      "file": "csl-zero.svg",
      "alt": "Zero-radius rocking-slot limit: the ram is stationary"
    },
    {
      "kind": "figure",
      "file": "whitworth-coaxial.svg",
      "alt": "Coaxial Whitworth limit: nonzero stroke with equal times"
    },
    {
      "kind": "paragraph",
      "text": "In free exploration, choose the mechanism and change d, r, L, ℓ or driver speed within the indicated ranges. Change one dimension at a time to see its effect. Pause at the two endpoints, then compare the exact values with the formulas. To investigate an invalid geometry, try bringing the crank radius and centre separation together. The drawing should report that the block meets the fixed pivot; no valid full-cycle pose is available. Restore a valid dimension and try again. A too-short rod cannot reach the guide; a rod tangent to the guide is a limiting assembly rather than an ordinary reversal. If the rocking crank radius is zero, examine its stationary ram and phase clock. In Whitworth set d=0 and predict the ratio and stroke before checking. Do not record invalid geometry as a valid numerical observation."
    }
  ],
  "M05-S01": [],
  "M05-P001-question": [
    {
      "kind": "heading",
      "text": "Worked example 1 — Rocking slot"
    },
    {
      "kind": "paragraph",
      "text": "A crank-and-slotted-lever mechanism has OC=300 mm, CB=120 mm, OP=200 mm and PR=300 mm. The horizontal ram guide is 200 mm above O. The driver turns uniformly at 60 rpm. Determine the two ram endpoint coordinates, stroke, driver angles, durations and quick-return ratio."
    },
    {
      "kind": "figure",
      "file": "csl-c1.svg",
      "alt": "Given geometry at driver angle zero"
    }
  ],
  "M05-P001-solution-step-1": [
    {
      "kind": "paragraph",
      "text": "**Step 1 — locate the tangents.** Since 120<300, the slot pivot lies outside the circle. sin α=120/300=0.4, so α=23.57817848°."
    }
  ],
  "M05-P001-solution-step-2": [
    {
      "kind": "paragraph",
      "text": "**Step 2 — calculate the endpoint coordinates.** The rod pin has x=±200(0.4)=±80 mm at the tangents, and y=200 cos α=183.3030278 mm. The guide is at y=200 mm, so g=16.6969722 mm. The horizontal rod projection is √(300²−16.6969722²)=299.5349915 mm. Hence x_min=219.5349915 mm and x_max=379.5349915 mm. Their difference is **160 mm**."
    }
  ],
  "M05-P001-solution-step-3": [
    {
      "kind": "paragraph",
      "text": "**Step 3 — calculate the angles and times.** Δθ_c=180°+2α=227.15635696°; Δθ_r=132.84364304°. At 60 rpm, T=1 s. Thus T_c=227.15635696/360=0.6309898804 s; T_r=0.3690101196 s."
    }
  ],
  "M05-P001-solution-step-4": [
    {
      "kind": "paragraph",
      "text": "**Step 4 — interpret.** Q=0.6309898804/0.3690101196=**1.709952782**. The angles add to 360°, the times add to one second and the endpoints differ by 160 mm. Both travels are 160 mm, but the leftward cut takes longer. Open this exact case in the experiment to compare the coordinates."
    }
  ],
  "M05-P002-question": [
    {
      "kind": "heading",
      "text": "Practice 1 — Rocking slot with a larger radius ratio"
    },
    {
      "kind": "paragraph",
      "text": "Given OC=250 mm, CB=150 mm, OP=200 mm, PR=300 mm, N=60 rpm and guide height 200 mm, find the stroke, cutting and return driver angles, durations and Q."
    },
    {
      "kind": "figure",
      "file": "csl-c3.svg",
      "alt": "Specified rocking geometry, shown at driver angle zero"
    }
  ],
  "M05-P002-hint-1": [
    {
      "kind": "paragraph",
      "text": "Sketch the tangent triangle from the external pivot."
    }
  ],
  "M05-P002-hint-2": [
    {
      "kind": "paragraph",
      "text": "Find α from sin α=r/d, then calculate the two driver intervals."
    }
  ],
  "M05-P002-hint-3": [
    {
      "kind": "paragraph",
      "text": "Here r/d=0.6. Use 2L sin α for the stroke and 60/N for the revolution period."
    }
  ],
  "M05-P002-solution": [
    {
      "kind": "paragraph",
      "text": "α=sin⁻¹(0.6)=36.86989765°. The limiting pin coordinates are ±120 mm and y=160 mm. The gap to the guide is 40 mm, giving H=√(300²−40²)=297.32137495 mm. Thus x_min=177.32137495 mm and x_max=417.32137495 mm; **S=240 mm**. The cutting and return angles are 253.73979529° and 106.26020471°. Their durations are 0.7048327647 s and 0.2951672353 s. **Q=2.387909905**. The times total one second and the 240 mm distance is unchanged between strokes. Compared with example 1, both the ratio and travel have increased. Open the exact case after checking your solution."
    }
  ],
  "M05-P003-question": [
    {
      "kind": "heading",
      "text": "Worked example 2 — Rotating slot"
    },
    {
      "kind": "paragraph",
      "text": "In a Whitworth arrangement, OC=50 mm, CB=75 mm, fixed OP=60 mm and PR=150 mm. The horizontal ram guide passes through O, and the driver runs at 60 rpm. Find the endpoint positions, stroke, driver angles, durations and Q."
    },
    {
      "kind": "figure",
      "file": "whitworth-w1.svg",
      "alt": "Fully dimensioned Whitworth geometry, with the sliding block opposite the fixed output-arm pin"
    }
  ],
  "M05-P003-solution-step-1": [
    {
      "kind": "paragraph",
      "text": "**Step 1 — locate the horizontal configurations.** O lies inside the crank circle. At the ram endpoints B and P lie on the horizontal line through O. sin δ=50/75, so δ=41.81031490°. θ_max=138.18968510° and θ_min=41.81031490°."
    }
  ],
  "M05-P003-solution-step-2": [
    {
      "kind": "paragraph",
      "text": "**Step 2 — find the stroke.** At each endpoint the rod is horizontal. The ram coordinates are 150−60=90 mm and 150+60=210 mm. **S=120 mm**. The distance from the sliding block B to P is not the fixed OP length."
    }
  ],
  "M05-P003-solution-step-3": [
    {
      "kind": "paragraph",
      "text": "**Step 3 — compute driver angles and times.** Cutting crosses the end of the cycle: 360−138.18968510+41.81031490=263.62062979°. Return is 96.37937021°. Since the period is one second, T_c=0.7322795272 s and T_r=0.2677204728 s."
    }
  ],
  "M05-P003-solution-step-4": [
    {
      "kind": "paragraph",
      "text": "**Step 4 — compare.** Q=**2.735239183**. The two angles sum to 360°, the times sum to one second, and the endpoints differ by twice OP. No tangent from O is needed. Open this exact geometry in the experiment."
    }
  ],
  "M05-P004-question": [
    {
      "kind": "heading",
      "text": "Practice 2 — Whitworth with a different fixed arm"
    },
    {
      "kind": "paragraph",
      "text": "Given OC=60 mm, CB=100 mm, OP=70 mm and PR=160 mm, driver speed 60 rpm and the guide through O, find both ram endpoints, stroke, stroke angles and times."
    },
    {
      "kind": "figure",
      "file": "whitworth-w3.svg",
      "alt": "Given Whitworth geometry at driver angle zero"
    }
  ],
  "M05-P004-hint-1": [
    {
      "kind": "paragraph",
      "text": "Find where the crank circle crosses the guide through O."
    }
  ],
  "M05-P004-hint-2": [
    {
      "kind": "paragraph",
      "text": "Use sin δ=d/r and note that P is opposite B."
    }
  ],
  "M05-P004-hint-3": [
    {
      "kind": "paragraph",
      "text": "δ=sin⁻¹(0.6); the horizontal ram endpoints are ℓ−L and ℓ+L."
    }
  ],
  "M05-P004-solution": [
    {
      "kind": "paragraph",
      "text": "δ=36.86989765°. The two end coordinates are 160−70=90 mm and 160+70=230 mm, so **S=140 mm**. The driver angles are 253.73979529° and 106.26020471°, and the times are 0.7048327647 s and 0.2951672353 s. Q=2.387909905. These are the same angles and times as practice 1 because the geometry ratios are equal, but the travel is 140 mm rather than 240 mm. Open the exact case after checking your answer."
    }
  ],
  "M05-P005-question": [
    {
      "kind": "heading",
      "text": "Worked example 3 — Design for a time ratio of two"
    },
    {
      "kind": "paragraph",
      "text": "At 30 rpm design both arrangements for Q=2. The rocking slot has d=200, L=180 and ℓ=270 mm, guide height 180 mm; find r. Whitworth has r=80, L=50 and ℓ=120 mm, guide through O; find d. Compare stroke and both durations. Refer to the labelled geometry in Concepts; the unknown dimension is not to be read from a drawing."
    }
  ],
  "M05-P005-solution-step-1": [
    {
      "kind": "paragraph",
      "text": "**Step 1 — reverse the time-ratio equation.** Q(180°−2a)=180°+2a, hence a=90°(Q−1)/(Q+1)=30° and k=sin 30°=0.5."
    }
  ],
  "M05-P005-solution-step-2": [
    {
      "kind": "paragraph",
      "text": "**Step 2 — select the missing dimensions.** Rocking: r=200(0.5)=100 mm. Whitworth: d=80(0.5)=40 mm. Both satisfy the stated geometry ratio and rod range."
    },
    {
      "kind": "figure",
      "file": "csl-c2.svg",
      "alt": "Exact rocking-slot design after solving"
    },
    {
      "kind": "figure",
      "file": "whitworth-w2.svg",
      "alt": "Exact Whitworth design after solving"
    }
  ],
  "M05-P005-solution-step-3": [
    {
      "kind": "paragraph",
      "text": "**Step 3 — calculate times and stroke.** The angles are 240° and 120°; T=60/30=2 s. T_c=4/3 s and T_r=2/3 s. Rocking S=2(180)(0.5)=180 mm; Whitworth S=2(50)=100 mm."
    }
  ],
  "M05-P005-solution-step-4": [
    {
      "kind": "paragraph",
      "text": "**Step 4 — check.** The time ratio is two and the times total two seconds. With the same driver speed, the different strokes imply different mean ram speeds. Open each exact case separately in the experiment."
    }
  ],
  "M05-P006-question": [
    {
      "kind": "heading",
      "text": "Practice 3 — Design for Q=1.8"
    },
    {
      "kind": "paragraph",
      "text": "Both drivers turn at 60 rpm. The rocking case has d=250, L=160 and ℓ=240 mm, guide height 160 mm; determine r. Whitworth has r=100, L=80 and ℓ=150 mm, guide through O; determine d. Find both stroke durations and the actual stroke for each arrangement. Sketch and label the unknown dimension using the arrangements in Concepts. Use the dimensions given here, not the example dimensions in those diagrams."
    }
  ],
  "M05-P006-hint-1": [
    {
      "kind": "paragraph",
      "text": "Isolate a in the ratio equation."
    }
  ],
  "M05-P006-hint-2": [
    {
      "kind": "paragraph",
      "text": "Use a=90°(Q−1)/(Q+1); calculate the dimensionless sine."
    }
  ],
  "M05-P006-hint-3": [
    {
      "kind": "paragraph",
      "text": "The angle is 180/7 degrees. Apply the appropriate geometry ratio for each case."
    }
  ],
  "M05-P006-solution": [
    {
      "kind": "paragraph",
      "text": "a=25.714285714°, k=0.433883739118. The required dimensions are r=250k=**108.470934779 mm** and d=100k=**43.388373912 mm**. Both angles are 231.428571429° for cutting and 128.571428571° for return. The times are 0.642857142857 s and 0.357142857143 s; their sum is one second. Rocking travel is 2(160)k=138.842796518 mm; Whitworth travel is 160 mm. The exact calculated lengths are not generally decimal millimetres. If you enter 108.471 mm and 43.388 mm, the resulting ratios are approximately 1.800000723 and 1.799989643 respectively. Both are close to the target; the slightly different values are not an error in the mechanism. Keep unrounded values through the calculation."
    },
    {
      "kind": "figure",
      "file": "csl-c4.svg",
      "alt": "Exact-design rocking geometry; dimensions shown approximately"
    },
    {
      "kind": "figure",
      "file": "whitworth-w4.svg",
      "alt": "Exact-design Whitworth geometry; dimensions shown approximately"
    }
  ],
  "M05-AS01": [
    {
      "kind": "paragraph",
      "text": "Answer independently before asking for a hint or solution. Include units and the sign or direction of motion where required. You can try again after feedback. If you use the experiment for the design task, pause and record each submitted configuration. A solution you reveal is useful for practice but does not demonstrate independent mastery."
    }
  ],
  "M05-P007-question": [
    {
      "kind": "heading",
      "text": "Question 1 — Identify and explain"
    },
    {
      "kind": "paragraph",
      "text": "Two arrangements have fixed-centre separations and driver radii of 200 and 160 mm, and 80 and 100 mm respectively. The drawings show the actual joint locations at one driver angle."
    },
    {
      "kind": "figure",
      "file": "assessment-p007-first.svg",
      "alt": "First unidentified arrangement, driver angle zero"
    },
    {
      "kind": "figure",
      "file": "assessment-p007-second.svg",
      "alt": "Second unidentified arrangement, driver angle zero"
    },
    {
      "kind": "paragraph",
      "text": "**Text alternative to the drawings.** Coordinates (x,y) in mm at θ=0°: first, O=(0,0), C=(0,200), B=(160,200), P=(112.445,140.556), R=(306.477,180); second, O=(0,0), C=(0,−80), B=(100,−80), P=(−62.470,49.976), R=(9.963,0). In each drawing the circle is centred at C, the short segment CB joins its centre to B, the shaded strip passes through O, B and P, the segment PR joins P and R, and R is on a horizontal guide. O and C are fixed. The coordinates are rounded for reading."
    },
    {
      "kind": "paragraph",
      "text": "For each drawing identify the crank, crank centre, fixed slot pivot, sliding block, slotted member, fixed-radius rod pin, connecting rod and ram. Is the fixed slot pivot inside or outside the driver circle? Does the slot rock or rotate fully? Explain why the configurations giving the ram extrema are different."
    }
  ],
  "M05-P007-hint-1": [
    {
      "kind": "paragraph",
      "text": "Compare the fixed-centre distance with the crank radius. Trace the line from the fixed slot pivot to the sliding block."
    }
  ],
  "M05-P007-answer": [
    {
      "kind": "paragraph",
      "text": "The first is the crank-and-slotted-lever arrangement: O is outside, r<d, the slot rocks, and actual ram endpoints are at the two tangent configurations for this guide arrangement. The second is Whitworth: O is inside, r>d, the slot rotates fully, and ram endpoints occur with OP horizontal. C is the fixed crank centre, CB the driver, B the sliding block, O the fixed slot pivot, OP the slotted member's fixed-radius arm, P the connecting-rod attachment, PR the rod and R the ram pin. B slides while OP remains fixed. If you confused the two, locate O relative to the circle first and then inspect the opposite/same ray relation."
    }
  ],
  "M05-P008-question": [
    {
      "kind": "heading",
      "text": "Question 2 — Calculate timing and actual travel"
    },
    {
      "kind": "paragraph",
      "text": "(a) A reciprocating mechanism has a specified stroke of 110 mm and the uniform driver turns at 40 rpm. The driver turns through 220° during cutting and 140° during return. Check that the two driver angles total one revolution. Calculate Q, both stroke times and both mean velocity magnitudes and signed directions (cutting left, return right)."
    },
    {
      "kind": "paragraph",
      "text": "(b) Consider a rocking arrangement with d=200, r=50, L=160, ℓ=240 mm, h=160 mm, and Whitworth with d=25, r=100, L=50, ℓ=100 mm, h=0. Both turn at 75 rpm. For each find the actual stroke, cutting/return driver angles, times, Q and the direction of each stroke."
    },
    {
      "kind": "figure",
      "file": "assessment-p008-csl.svg",
      "alt": "Given rocking geometry, driver angle zero"
    },
    {
      "kind": "figure",
      "file": "assessment-p008-whitworth.svg",
      "alt": "Given Whitworth geometry, driver angle zero"
    }
  ],
  "M05-P008-hint-1": [
    {
      "kind": "paragraph",
      "text": "In part (a) determine the revolution period. Use the fraction of 360° for each duration, and convert stroke to metres for velocity."
    }
  ],
  "M05-P008-hint-2": [
    {
      "kind": "paragraph",
      "text": "In part (b) use the tangent triangle for the external pivot and horizontal arm for the internal pivot; then compare their geometry ratios."
    }
  ],
  "M05-P008-answer": [
    {
      "kind": "paragraph",
      "text": "(a) T=60/40=1.5 s. Q=220/140=11/7=1.57142857143. T_c=(220/360)(1.5)=11/12=0.916666666667 s and T_r=7/12=0.583333333333 s. Mean cutting velocity is −0.110/(11/12)=−0.120 m/s and mean return velocity is +0.110/(7/12)=+0.188571428571 m/s. The angles add to 220°+140°=360°, and the times add to 1.5 s."
    },
    {
      "kind": "paragraph",
      "text": "(b) Both controlling ratios are 0.25, so a=sin⁻¹(0.25)=14.477512186°. Cutting angle=208.955024372° and return=151.044975628°. T=60/75=0.8 s. T_c=0.464344498604 s, T_r=0.335655501396 s and Q=1.38339606136. Rocking stroke=2(160)(0.25)=80 mm. Whitworth stroke=2(50)=100 mm. In both, cutting is towards negative x and return towards positive x. Equal Q does not make the two strokes equal. If your times are reversed, start at the rightmost ram position and follow the driver across zero."
    }
  ],
  "M05-P009-question": [
    {
      "kind": "heading",
      "text": "Question 3 — Select two working designs"
    },
    {
      "kind": "paragraph",
      "text": "A uniform 90 rpm driver must give Q=2.5±0.01. For a rocking arrangement d=240, L=150, ℓ=250 mm and h=150 mm. Select r. For Whitworth r=120, L=80, ℓ=180 mm and h=0. Select d. Set each chosen dimension in the experiment, pause and record the actual result. Calculate the stroke of each design and explain why they differ. Use the diagrams in Concepts only to identify the arrangement; their example dimensions do not apply here. The missing dimension is yours to determine."
    }
  ],
  "M05-P009-hint-1": [
    {
      "kind": "paragraph",
      "text": "Rearrange the ratio to find the limiting half-angle."
    }
  ],
  "M05-P009-hint-2": [
    {
      "kind": "paragraph",
      "text": "Use r/d for rocking and d/r for the rotating slot. Check that both dimensions are admissible."
    }
  ],
  "M05-P009-answer": [
    {
      "kind": "paragraph",
      "text": "For the ideal target, a=90°(2.5−1)/(2.5+1)=38.571428571°, k=0.623489801859. Hence r=149.637552446 mm and d=74.818776223 mm. Ideal cutting and return angles are 257.142857143° and 102.857142857°. The period is 2/3 s, giving T_c=0.476190476190 s and T_r=0.190476190476 s. The ideal rocking stroke is 2(150)k=187.046940558 mm, while Whitworth has S=160 mm. The first depends on L and r/d; the second depends only on L for the selected arrangement. A slightly different valid dimension can satisfy the target tolerance; use the actual submitted geometry to find your stroke. If the displayed ratio is near the tolerance boundary, check the full calculated value instead of rounding."
    },
    {
      "kind": "figure",
      "file": "csl-c5.svg",
      "alt": "Ideal rocking design, shown only after solution reveal"
    },
    {
      "kind": "figure",
      "file": "whitworth-w5.svg",
      "alt": "Ideal Whitworth design, shown only after solution reveal"
    }
  ],
  "M05-SU01": [
    {
      "kind": "paragraph",
      "text": "A uniformly rotating crank can produce unequal stroke durations because the ram reaches its two endpoints at driver angles that do not divide the circle equally. Each stroke covers the same distance; the shorter time gives the higher mean speed."
    },
    {
      "kind": "table",
      "rows": [
        [
          "",
          "Crank and slotted lever",
          "Whitworth"
        ],
        [
          "Pivot location",
          "Outside circle, r<d",
          "Inside circle, r>d"
        ],
        [
          "Slot movement",
          "Rocking",
          "Continuous rotation"
        ],
        [
          "Half-angle a",
          "α=sin⁻¹(r/d)",
          "δ=sin⁻¹(d/r)"
        ],
        [
          "Actual endpoints",
          "Slot tangencies",
          "Horizontal OP"
        ],
        [
          "Ram guide",
          "h=L",
          "h=0"
        ],
        [
          "Stroke",
          "2Lr/d",
          "2L"
        ]
      ]
    },
    {
      "kind": "paragraph",
      "text": "For nonzero travel and uniform speed:"
    },
    {
      "kind": "list",
      "ordered": false,
      "items": [
        "Δθ_c=180°+2a; Δθ_r=180°−2a (use π±2a in radians).",
        "T=60/N; each time is its driver-angle fraction of T.",
        "Q=T_c/T_r; mean cutting velocity = −S/T_c; mean return velocity = +S/T_r.",
        "For a target Q, a=90°(Q−1)/(Q+1), k=sin a. Choose r=dk for rocking or d=rk for Whitworth."
      ]
    },
    {
      "kind": "paragraph",
      "text": "Always measure the driver angle at C, use fixed OP rather than the changing distance from the crank pin, and subtract actual endpoint coordinates to determine the stroke. The same Q can accompany different strokes. Changing uniform speed changes seconds but not Q. A zero-radius rocking crank has no separate stroke times; a coaxial Whitworth has equal times and nonzero stroke. The geometry-specific formulas require the declared guides, rod assembly and admitted dimension range."
    },
    {
      "kind": "paragraph",
      "text": "**Glossary.** Crank: rotating input link. Rocker: oscillating link. Slot: straight path allowing relative sliding. Sliding block: component on the driver pin moving along the slot. Ram: translating tool-carrying member. Stroke: distance between endpoints. Reversal: regular change of direction at an endpoint. Quick-return ratio: cutting duration divided by return duration."
    },
    {
      "kind": "paragraph",
      "text": "**Apply the idea.** A designer needs a reciprocating feeder to spend more time on its working movement than its idle return. Which dimensions could be changed without changing travel in the selected Whitworth layout? First decide which motion carries out useful work; then select geometry and driver speed separately. The same reasoning about fixed members and relative sliding will help you understand double-slider inversions."
    }
  ]
};
export const problems:readonly Problem[]=[
  {
    "id": "M05-P001",
    "objective": "LO2",
    "kind": "worked",
    "question": "M05-P001-question",
    "hints": [],
    "solutions": [
      "M05-P001-solution-step-1",
      "M05-P001-solution-step-2",
      "M05-P001-solution-step-3",
      "M05-P001-solution-step-4"
    ],
    "cases": [
      "F-C1"
    ]
  },
  {
    "id": "M05-P002",
    "objective": "LO2",
    "kind": "practice",
    "question": "M05-P002-question",
    "hints": [
      "M05-P002-hint-1",
      "M05-P002-hint-2",
      "M05-P002-hint-3"
    ],
    "solutions": [
      "M05-P002-solution"
    ],
    "cases": [
      "F-C3"
    ]
  },
  {
    "id": "M05-P003",
    "objective": "LO2",
    "kind": "worked",
    "question": "M05-P003-question",
    "hints": [],
    "solutions": [
      "M05-P003-solution-step-1",
      "M05-P003-solution-step-2",
      "M05-P003-solution-step-3",
      "M05-P003-solution-step-4"
    ],
    "cases": [
      "F-W1"
    ]
  },
  {
    "id": "M05-P004",
    "objective": "LO2",
    "kind": "practice",
    "question": "M05-P004-question",
    "hints": [
      "M05-P004-hint-1",
      "M05-P004-hint-2",
      "M05-P004-hint-3"
    ],
    "solutions": [
      "M05-P004-solution"
    ],
    "cases": [
      "F-W3"
    ]
  },
  {
    "id": "M05-P005",
    "objective": "LO3",
    "kind": "worked",
    "question": "M05-P005-question",
    "hints": [],
    "solutions": [
      "M05-P005-solution-step-1",
      "M05-P005-solution-step-2",
      "M05-P005-solution-step-3",
      "M05-P005-solution-step-4"
    ],
    "cases": [
      "F-C2",
      "F-W2"
    ]
  },
  {
    "id": "M05-P006",
    "objective": "LO3",
    "kind": "practice",
    "question": "M05-P006-question",
    "hints": [
      "M05-P006-hint-1",
      "M05-P006-hint-2",
      "M05-P006-hint-3"
    ],
    "solutions": [
      "M05-P006-solution"
    ],
    "cases": [
      "F-C4",
      "F-W4",
      "F-C4typed",
      "F-W4typed"
    ]
  },
  {
    "id": "M05-P007",
    "objective": "LO1",
    "kind": "assessment",
    "question": "M05-P007-question",
    "hints": [
      "M05-P007-hint-1"
    ],
    "solutions": [
      "M05-P007-answer"
    ],
    "cases": [
      "F-C8",
      "F-W8"
    ]
  },
  {
    "id": "M05-P008",
    "objective": "LO2",
    "kind": "assessment",
    "question": "M05-P008-question",
    "hints": [
      "M05-P008-hint-1",
      "M05-P008-hint-2"
    ],
    "solutions": [
      "M05-P008-answer"
    ],
    "cases": [
      "F-T1",
      "F-A008C",
      "F-A008W"
    ]
  },
  {
    "id": "M05-P009",
    "objective": "LO3",
    "kind": "assessment",
    "question": "M05-P009-question",
    "hints": [
      "M05-P009-hint-1",
      "M05-P009-hint-2"
    ],
    "solutions": [
      "M05-P009-answer"
    ],
    "cases": [
      "F-C5",
      "F-W5",
      "F-C5typed",
      "F-W5typed",
      "F-P009outsideC",
      "F-P009outsideW",
      "F-P009insideC"
    ]
  }
];
export const activities:readonly Activity[]=[
  {
    "id": "M05-A001",
    "objective": "LO1",
    "question": "M05-A001-question",
    "hints": [
      "M05-A001-hint-1",
      "M05-A001-hint-2",
      "M05-A001-hint-3"
    ],
    "feedback": "M05-A001-feedback",
    "cases": [
      "F-C1",
      "F-W1"
    ]
  },
  {
    "id": "M05-A002",
    "objective": "LO2",
    "question": "M05-A002-question",
    "hints": [
      "M05-A002-hint-1",
      "M05-A002-hint-2",
      "M05-A002-hint-3"
    ],
    "feedback": "M05-A002-feedback",
    "cases": [
      "F-C1",
      "F-C1R",
      "F-C1N",
      "F-W1"
    ]
  },
  {
    "id": "M05-A003",
    "objective": "LO3",
    "question": "M05-A003-question",
    "hints": [
      "M05-A003-hint-1",
      "M05-A003-hint-2",
      "M05-A003-hint-3"
    ],
    "feedback": "M05-A003-feedback",
    "cases": [
      "F-A003Cstart",
      "F-A003Wstart",
      "F-C2",
      "F-W2"
    ]
  }
];
export const figureUrls:Readonly<Record<string,string>>={
 'shaper-cycle.svg':new URL('./assets/shaper-cycle.svg',import.meta.url).href,
 'csl-c1.svg':new URL('./assets/csl-c1.svg',import.meta.url).href,
 'csl-extrema.svg':new URL('./assets/csl-extrema.svg',import.meta.url).href,
 'whitworth-w1.svg':new URL('./assets/whitworth-w1.svg',import.meta.url).href,
 'whitworth-extrema.svg':new URL('./assets/whitworth-extrema.svg',import.meta.url).href,
 'csl-timing.svg':new URL('./assets/csl-timing.svg',import.meta.url).href,
 'whitworth-timing.svg':new URL('./assets/whitworth-timing.svg',import.meta.url).href,
 'csl-radius-change.svg':new URL('./assets/csl-radius-change.svg',import.meta.url).href,
 'csl-speed-change.svg':new URL('./assets/csl-speed-change.svg',import.meta.url).href,
 'csl-design-start.svg':new URL('./assets/csl-design-start.svg',import.meta.url).href,
 'whitworth-design-start.svg':new URL('./assets/whitworth-design-start.svg',import.meta.url).href,
 'csl-zero.svg':new URL('./assets/csl-zero.svg',import.meta.url).href,
 'whitworth-coaxial.svg':new URL('./assets/whitworth-coaxial.svg',import.meta.url).href,
 'csl-c3.svg':new URL('./assets/csl-c3.svg',import.meta.url).href,
 'whitworth-w3.svg':new URL('./assets/whitworth-w3.svg',import.meta.url).href,
 'csl-c2.svg':new URL('./assets/csl-c2.svg',import.meta.url).href,
 'whitworth-w2.svg':new URL('./assets/whitworth-w2.svg',import.meta.url).href,
 'csl-c4.svg':new URL('./assets/csl-c4.svg',import.meta.url).href,
 'whitworth-w4.svg':new URL('./assets/whitworth-w4.svg',import.meta.url).href,
 'assessment-p007-first.svg':new URL('./assets/assessment-p007-first.svg',import.meta.url).href,
 'assessment-p007-second.svg':new URL('./assets/assessment-p007-second.svg',import.meta.url).href,
 'assessment-p008-csl.svg':new URL('./assets/assessment-p008-csl.svg',import.meta.url).href,
 'assessment-p008-whitworth.svg':new URL('./assets/assessment-p008-whitworth.svg',import.meta.url).href,
 'csl-c5.svg':new URL('./assets/csl-c5.svg',import.meta.url).href,
 'whitworth-w5.svg':new URL('./assets/whitworth-w5.svg',import.meta.url).href
};
export const introBlocks=['M05-I01'];
export const conceptBlocks=['M05-C01','M05-C02','M05-C03','M05-C04'];
export const summaryBlocks=['M05-SU01'];
