// Typed, author-time extraction of B06 manuscript 3be15f618b01de52e81c72b9617ab0f3315d004b.
// Prompts, hints and answer blocks are distinct; never render reveal blocks on entry.
export type Block={kind:'heading'|'paragraph';text:string}|{kind:'math';tex:string}|{kind:'figure';alt:string;file:string}|{kind:'table';rows:string[][]}|{kind:'list';ordered:boolean;items:string[]};
export type LessonRoute='intro'|'concepts'|'experiment'|'solve'|'assessment'|'summary';
export type Entry={id:string;route:LessonRoute;kind:'worked'|'practice'|'assessment'|'activity';objective:string|null;revealId:string;heading:string;prompt:Block[];hints:{id:string;blocks:Block[]}[];reveal:Block[]};
export const sectionBlocks:Record<LessonRoute,Block[]>={
  "intro": [
    {
      "kind": "paragraph",
      "text": "A reciprocating air compressor converts the rotation of a shaft into the back-and-forth motion of a piston. The piston cannot follow the crank pin around its circle: the cylinder constrains it to a straight line. A connecting rod accommodates the difference between the two motions. The same principle is used in reciprocating engines, piston pumps and many mechanical actuators."
    },
    {
      "kind": "figure",
      "alt": "A conventional centered piston mechanism. The crank OA, rod AB, slider and guide are labelled.",
      "file": "f01-frame.svg"
    },
    {
      "kind": "paragraph",
      "text": "Imagine unbolting the frame and holding the crank instead. Which member would now turn? Can the piston still move relative to the cylinder even if its path is no longer a straight line when seen from the floor? Changing which member is held gives an **inversion** of the kinematic chain. We will examine four ways of doing this without changing the connections between the links."
    },
    {
      "kind": "heading",
      "text": "What you will learn"
    },
    {
      "kind": "paragraph",
      "text": "By the end of the lesson, you should be able to:"
    },
    {
      "kind": "list",
      "ordered": false,
      "items": [
        "Identify the stationary member and the three pin joints and one sliding pair in each inversion. Explain the difference between motion relative to the guide and motion seen by a stationary observer.",
        "Calculate signed piston coordinates for centered and offset arrangements, select the assembly root and find the regular dead centres and stroke.",
        "Find positions in the rotary, oscillating-cylinder and pump arrangements, and predict whether the guide turns fully or swings.",
        "Recognize when the links cannot fit together, when the two roots meet and when the guide direction is not determined."
      ]
    },
    {
      "kind": "paragraph",
      "text": "Allow about 90 minutes for the main lesson. Return to the remaining practice exercises whenever you need more confidence."
    },
    {
      "kind": "heading",
      "text": "Before you begin"
    },
    {
      "kind": "paragraph",
      "text": "A **link** is a rigid body, which may consist of several rigidly attached parts. A piston and its rigidly attached piston rod form one link. A **revolute pair** permits relative turning about a pin; a **prismatic pair** permits relative translation along a guide without relative turning. Holding a pin in place is not necessarily the same as holding an entire link."
    },
    {
      "kind": "paragraph",
      "text": "Recall the right-triangle relation $a^2+b^2=c^2$. For a directed line of length $r$ making angle $q$ counterclockwise from the positive horizontal axis, the horizontal and vertical components are $r\\cos q$ and $r\\sin q$. Use the same length unit throughout a calculation. One metre is 1000 mm, and an angle of 180° is π radians. Negative coordinates indicate direction, not negative physical lengths."
    }
  ],
  "concepts": [
    {
      "kind": "heading",
      "text": "1. The chain stays the same"
    },
    {
      "kind": "paragraph",
      "text": "A single-slider crank chain has four links connected in a closed loop. The three revolute pairs and the one prismatic pair give the name **RRRP chain**. Follow the connections in the following drawing, starting at the crank centre O."
    },
    {
      "kind": "figure",
      "alt": "Neutral joint graph showing L1–L4, the three revolute pairs and the common prismatic pair.",
      "file": "f01-chain.svg"
    },
    {
      "kind": "table",
      "rows": [
        [
          "Link",
          "Persistent identity"
        ],
        [
          "L1",
          "Prismatic member containing crank pivot O; guide/frame in the conventional engine"
        ],
        [
          "L2",
          "Rigid crank OA of length r"
        ],
        [
          "L3",
          "Rigid connecting member AB of length l"
        ],
        [
          "L4",
          "Other prismatic member, carrying the pin B"
        ]
      ]
    },
    {
      "kind": "paragraph",
      "text": "At O the pair is R12, between L1 and L2. At A it is R23, between L2 and L3. At B it is R34, between L3 and L4. P41 is the sliding pair between L4 and L1. These labels identify connections, not universal textbook numbering or permanent names for machine parts."
    },
    {
      "kind": "paragraph",
      "text": "There are three moving planar bodies when one of the four links is fixed. Each free planar rigid body has three possible motions: two translations and a rotation. Each ideal pin or sliding pair imposes two scalar constraints. The ordinary mobility count is therefore"
    },
    {
      "kind": "math",
      "tex": "M=3(4-1)-2(4)=1."
    },
    {
      "kind": "paragraph",
      "text": "One independent position coordinate is normally sufficient. The count assumes that the constraints are independent and a configuration can actually be assembled. It is not proof that a mechanism can complete a regular full turn."
    },
    {
      "kind": "heading",
      "text": "2. Four choices of ground"
    },
    {
      "kind": "paragraph",
      "text": "The next four drawings show the same centered relative configuration with $r=50$ mm and $l=150$ mm. The axes in each drawing belong to the stationary observer for that particular arrangement. Hatching identifies the whole held member; the joint circles are not ground symbols. The narrow rail and body outlines illustrate the prismatic connection, not the dimensions of a real cylinder."
    },
    {
      "kind": "figure",
      "alt": "Frame fixed: O and the horizontal guide are held; A and B are joined by the connecting rod.",
      "file": "f01-frame.svg"
    },
    {
      "kind": "paragraph",
      "text": "**Frame fixed (L1).** O is stationary and the guide direction is fixed. The crank OA turns, AB changes orientation and the piston member L4 translates along the guide. The usual reciprocating engine and compressor use this arrangement."
    },
    {
      "kind": "figure",
      "alt": "Crank fixed: O and A are held; L1 turns about O with the slider moving along its axis.",
      "file": "f01-crank.svg"
    },
    {
      "kind": "paragraph",
      "text": "**Crank fixed (L2).** Both O and A are stationary. The guide member L1 turns about O and L4 slides relative to it. The pin B moves in the plane; it does not translate along a stationary straight line. This is the single-cylinder kinematic idealization of a rotary engine such as the Gnome arrangement."
    },
    {
      "kind": "figure",
      "alt": "Rod fixed: A and B are held; O turns around A, and L1 and L4 share the moving guide direction.",
      "file": "f01-rod.svg"
    },
    {
      "kind": "paragraph",
      "text": "**Rod fixed (L3).** A and B are stationary. O moves around A. A cylinder carried by L4 can turn about B while L1 slides relative to it. When the radius OA is smaller than AB, the guide swings to and fro. This is an oscillating-cylinder arrangement. L3 retains its link identity even though it is now a fixed support rather than a moving connecting rod."
    },
    {
      "kind": "figure",
      "alt": "Slider fixed: B and L4 are held; O moves on a horizontal line with L1.",
      "file": "f01-slider.svg"
    },
    {
      "kind": "paragraph",
      "text": "**Slider fixed (L4).** B and the orientation of L4 are stationary; L1 slides along the guide, carrying O with it. In the pendulum-pump or Bull-engine idealization L4 represents the cylinder housing, and L1 the translating piston-rod member. The crank pivot is not fixed to the floor."
    },
    {
      "kind": "paragraph",
      "text": "The four arrangements are the same chain, not four different sets of connections. In the last two examples the physical cylinder can belong to L4 rather than L1. Use the link connections to identify it. The relative slide coordinate along the common axis is unchanged when the same configuration is viewed from another rigid-body frame; the world coordinates and input angles generally change."
    },
    {
      "kind": "paragraph",
      "text": "Think of a mark painted on each prismatic member. In the rod-fixed arrangement the mark on L4 turns around the stationary B. In the slider-fixed arrangement it stays fixed. Merely checking whether B moves cannot distinguish the two mechanisms."
    },
    {
      "kind": "heading",
      "text": "3. Centered slider-crank: calculate a signed position"
    },
    {
      "kind": "figure",
      "alt": "Centered construction showing O, crank pin A, slider B, projection triangle and angle q.",
      "file": "f02-centered.svg"
    },
    {
      "kind": "paragraph",
      "text": "Use O as the origin and choose +x to the right and +y upward. Let:"
    },
    {
      "kind": "table",
      "rows": [
        [
          "Symbol",
          "Meaning",
          "Unit"
        ],
        [
          "r",
          "length OA",
          "mm or m"
        ],
        [
          "l",
          "length AB",
          "same as r"
        ],
        [
          "q",
          "crank angle from +x, counterclockwise positive",
          "degrees for entry; rad in scientific records"
        ],
        [
          "e",
          "signed guide height above O",
          "same as r"
        ],
        [
          "x (or s in this frame)",
          "signed position of B measured from the guide origin F",
          "same as r"
        ],
        [
          "h",
          "signed vertical difference from A to B",
          "same as r"
        ],
        [
          "p",
          "signed horizontal projection of AB",
          "same as r"
        ],
        [
          "b",
          "assembly-root choice, +1 or −1",
          "dimensionless"
        ]
      ]
    },
    {
      "kind": "paragraph",
      "text": "For the centered mechanism, the guide passes through O, so $e=0$ and F coincides with O. The crank pin is at"
    },
    {
      "kind": "math",
      "tex": "A=(r\\cos q, r\\sin q)."
    },
    {
      "kind": "paragraph",
      "text": "The slider pin lies at $B=(x,0)$. The connecting rod must have length $l$, whatever its orientation. Its horizontal and vertical components are $p=x-r\\cos q$ and $h=-r\\sin q$. Applying Pythagoras to the projection triangle,"
    },
    {
      "kind": "math",
      "tex": "p^2+h^2=l^2,\n\\qquad p=b\\sqrt{l^2-r^2\\sin^2q}."
    },
    {
      "kind": "paragraph",
      "text": "Adding the crank pin's horizontal coordinate gives"
    },
    {
      "kind": "math",
      "tex": "\\boxed{x=r\\cos q+b\\sqrt{l^2-r^2\\sin^2q}}."
    },
    {
      "kind": "paragraph",
      "text": "The square root is the magnitude of the rod's projection, not the rod length. If B lies to the right of A, choose $b=+1$; if it lies to the left, choose $b=-1$. A negative root changes the sign of the projection, not the crank length. In particular, a positive root does not guarantee that B is to the right of O."
    },
    {
      "kind": "paragraph",
      "text": "For a 50 mm crank and a 150 mm rod at 90°, the crank pin is 50 mm above O. The horizontal projection magnitude is $\\sqrt{150^2-50^2}=141.42$ mm. Since the crank pin has zero horizontal coordinate, the two slider coordinates are +141.42 mm and −141.42 mm."
    },
    {
      "kind": "paragraph",
      "text": "The rod direction from A to B is"
    },
    {
      "kind": "math",
      "tex": "\\theta_3=\\operatorname{atan2}(h,p)."
    },
    {
      "kind": "paragraph",
      "text": "Here atan2 uses both signed components to choose the correct quadrant. Ordinary inverse tangent of $h/p$ can lose the quadrant and cannot be used when $p=0$. A directed angle of +180° denotes the negative horizontal direction."
    },
    {
      "kind": "heading",
      "text": "4. Raising the guide: offset slider-crank"
    },
    {
      "kind": "figure",
      "alt": "Offset construction with F above O, crank circle, rod circle, two roots B plus and B minus, and the signed projection triangle.",
      "file": "f02-offset-roots.svg"
    },
    {
      "kind": "paragraph",
      "text": "Suppose the guide is raised by a signed distance $e$ from O. Now $F=(0,e)$ and $B=(x,e)$. A negative offset puts the guide below O. The crank pin coordinates are unchanged, but the vertical separation is now $h=e-r\\sin q$. The rod constraint becomes"
    },
    {
      "kind": "math",
      "tex": "(x-r\\cos q)^2+(e-r\\sin q)^2=l^2."
    },
    {
      "kind": "paragraph",
      "text": "Define the discriminant $D=l^2-h^2$, with units of length squared. Then"
    },
    {
      "kind": "math",
      "tex": "p=b\\sqrt D,\\qquad\n\\boxed{x=r\\cos q+b\\sqrt{l^2-(e-r\\sin q)^2}},\n\\qquad \\theta_3=\\operatorname{atan2}(h,p)."
    },
    {
      "kind": "paragraph",
      "text": "The two solutions are the intersections of the rod circle centred at A with the horizontal guide. The crank circle locates A; it is not the rod circle. F is a coordinate origin, not another pin joint. You can reproduce the geometry on paper by drawing the crank circle, marking A at the chosen angle, drawing the horizontal guide through F and intersecting it with a circle of radius l centred at A. Use equal horizontal and vertical scales. This construction explains the formula; it is not a calibrated ruler measurement exercise."
    },
    {
      "kind": "paragraph",
      "text": "At 90° and 270° the crank has the same horizontal coordinate, zero, but its vertical coordinate changes sign. When $e\\ne0$, the two vertical separations generally differ in magnitude. This is why the offset mechanism does not have the same quadrature symmetry as the centered one."
    },
    {
      "kind": "heading",
      "text": "5. Stroke and regular dead centres"
    },
    {
      "kind": "paragraph",
      "text": "The position $x$ is measured from F. **Stroke** is the distance between the two extreme positions, $S=x_{\\max}-x_{\\min}$, not the coordinate measured from the origin."
    },
    {
      "kind": "figure",
      "alt": "Centered dead centres with the outer and inner collinear arrangements shown separately.",
      "file": "f04-centered-stroke.svg"
    },
    {
      "kind": "paragraph",
      "text": "In the regular centered positive-root arrangement with $l>r$, at 0° the crank and rod point in the same direction, and $x=l+r$. At 180° the crank points left while the rod points right, and $x=l-r$. The piston changes its direction of travel at each regular dead centre. The crank does not need to stop."
    },
    {
      "kind": "math",
      "tex": "S=(l+r)-(l-r)=2r."
    },
    {
      "kind": "paragraph",
      "text": "For the negative root, the extreme positions are $-(l+r)$ and $-(l-r)$. Their difference is also $2r$."
    },
    {
      "kind": "figure",
      "alt": "Offset dead centres showing the collinear outer and inner configurations and the two horizontal distances.",
      "file": "f04-offset-stroke.svg"
    },
    {
      "kind": "paragraph",
      "text": "With offset, the dead-centre angles are generally not 0° and 180°. First consider a regular full cycle, $l>r+\\vert e\\vert$. The maximum possible perpendicular separation is $r+\\vert e\\vert$, smaller than the rod length, so both roots remain distinct throughout the turn. At the extreme positive-side positions the crank and connecting rod are collinear. The triangle inequality gives $l-r\\le \\vert OB\\vert \\le l+r$. The two limits are attained by collinearity, and $OB^2=x^2+e^2$. Thus"
    },
    {
      "kind": "math",
      "tex": "x_{\\min}=\\sqrt{(l-r)^2-e^2},\\quad\nx_{\\max}=\\sqrt{(l+r)^2-e^2},\\quad\nS=x_{\\max}-x_{\\min}."
    },
    {
      "kind": "paragraph",
      "text": "For the negative branch the signed minimum is $-x_{\\max}$ and the signed maximum is $-x_{\\min}$, using the positive magnitudes just calculated. The stroke is unchanged. The complete regular stroke formulas are not used for an event-limited cycle."
    },
    {
      "kind": "paragraph",
      "text": "**Optional: locating the offset dead-centre angles.** On the positive branch the outer crank is along OB, so $q_o=\\operatorname{atan2}(e,x_{\\max})$. At the inner extreme OA is opposite OB, so $q_i=\\operatorname{atan2}(-e,-x_{\\min})$. Express both in 0°–360°. For the negative branch reflect in the vertical axis: change each angle to $180°-q$, adding or subtracting 360° as needed. This changes x to −x without changing e. The outer position becomes the signed minimum."
    },
    {
      "kind": "heading",
      "text": "6. Calculate in the other ground frames"
    },
    {
      "kind": "paragraph",
      "text": "Use the axes and angle definition of the selected arrangement, rather than treating all four input angles as the angle of OA."
    },
    {
      "kind": "paragraph",
      "text": "**Crank fixed.** O=(0,0), A=(r,0). The input q describes the direction of the guide, not the fixed crank. Define $u=(\\cos q,\\sin q)$ and the perpendicular unit vector $Ju=(-\\sin q,\\cos q)$. Write $B=su$."
    },
    {
      "kind": "figure",
      "alt": "Crank-fixed geometry showing fixed OA and the rotated guide axis.",
      "file": "f03-crank-projection.svg"
    },
    {
      "kind": "paragraph",
      "text": "The projections of A on u and Ju are $r\\cos q$ and $-r\\sin q$. Thus the squared distance AB is"
    },
    {
      "kind": "math",
      "tex": "(s-r\\cos q)^2+r^2\\sin^2q=l^2."
    },
    {
      "kind": "paragraph",
      "text": "So $s=r\\cos q+b\\sqrt{l^2-r^2\\sin^2q}$, but the stationary observer sees $B=(s\\cos q,s\\sin q)$. The common guide/slider orientation is q reduced to the principal angle; the crank orientation is zero. The rod's direction is obtained by resolving AB in the local guide basis, then adding q: $\\theta_3=q+\\operatorname{atan2}(r\\sin q,p)$, expressed as a principal angle. For $l>r$ the relative stroke is $2r$. This is not the length of the curved path followed by B in the floor frame."
    },
    {
      "kind": "paragraph",
      "text": "**Rod fixed.** Set $A=(0,0)$, $B=(l,0)$ and let q measure A→O from +x. Therefore $O=(r\\cos q,r\\sin q)$. Here the guide direction is from O to B; the supported coordinate s is nonnegative."
    },
    {
      "kind": "figure",
      "alt": "Rod-fixed geometry showing the stationary AB and the directed guide from O to B.",
      "file": "f03-rod-projection.svg"
    },
    {
      "kind": "paragraph",
      "text": "The vector from O to B is $v=(l-r\\cos q,-r\\sin q)$. Its length is the relative coordinate:"
    },
    {
      "kind": "math",
      "tex": "s=\\sqrt{(l-r\\cos q)^2+r^2\\sin^2q}\n =\\sqrt{l^2+r^2-2lr\\cos q}."
    },
    {
      "kind": "paragraph",
      "text": "The guide orientation is $\\alpha=\\operatorname{atan2}(-r\\sin q,l-r\\cos q)$. OA points opposite A→O, so its direction is $q+180°$, expressed in the principal interval. AB is fixed horizontally. If $r\\ne l$, the distance OB varies between $\\vert l-r\\vert$ and $l+r$, giving relative stroke $2\\min(l,r)$."
    },
    {
      "kind": "paragraph",
      "text": "When B is outside the circle of O ($r<l$), the guide swings. Draw a tangent from B to the circle: OA is perpendicular to OB at the extreme guide direction. The right triangle gives $\\sin \\vert \\alpha_{\\max}\\vert =r/l$, so total swing is $2\\sin^{-1}(r/l)$. When B lies inside the circle ($r>l$), the guide turns once as O goes around A. It then has no finite back-and-forth swing angle."
    },
    {
      "kind": "paragraph",
      "text": "**Slider fixed.** Set B=(0,0) and keep the guide horizontal. If the signed relative coordinate is s, the moving pivot is $O=(-s,0)$. The crank pin is $A=(-s+r\\cos q,r\\sin q)$."
    },
    {
      "kind": "figure",
      "alt": "Pump calculation showing the moving O, fixed B and horizontal common prismatic direction.",
      "file": "f03-slider-projection.svg"
    },
    {
      "kind": "paragraph",
      "text": "Apply the distance constraint AB:"
    },
    {
      "kind": "math",
      "tex": "(s-r\\cos q)^2+r^2\\sin^2q=l^2."
    },
    {
      "kind": "paragraph",
      "text": "The scalar solution is the centered expression again, with $O_x=-s$. At 90° in the 50 mm/150 mm example, s is 141.42 mm on the positive root, yet O is at −141.42 mm in the floor frame. B does not move in that frame. The rod direction is $\\operatorname{atan2}(-r\\sin q,p)$; the two prismatic members keep the same horizontal orientation. For $l>r$, L1 travels a distance $2r$ between extremes."
    },
    {
      "kind": "paragraph",
      "text": "**Optional: the same shape in four ground frames.** Start with a centered positive-side configuration at crank angle θ and rod direction β. To hold L2, rotate every point around O by −θ; to hold L4, translate every point by −B; to hold L3, translate by −A and rotate by −β. Distances and joint connections are unchanged. The input angles become $-\\theta$, $\\theta$ and $\\theta+180°-\\beta$, respectively, reduced to one turn. They are not equal input phases or equal input speeds."
    },
    {
      "kind": "heading",
      "text": "7. When can the links fit together?"
    },
    {
      "kind": "figure",
      "alt": "Three rod-circle and guide intersections: two solutions, one tangent, and no intersection.",
      "file": "f04-feasibility.svg"
    },
    {
      "kind": "paragraph",
      "text": "The guide and rod circle give a direct test:"
    },
    {
      "kind": "table",
      "rows": [
        [
          "Condition",
          "What it means"
        ],
        [
          "$D>0$",
          "Two distinct assembly roots"
        ],
        [
          "$D=0$",
          "The roots meet at a tangent. Position exists; a continuation is not determined by the root meeting alone."
        ],
        [
          "$D<0$",
          "The rod cannot reach the guide at that angle. No assembled pose."
        ]
      ]
    },
    {
      "kind": "paragraph",
      "text": "A regular dead centre has a valid position with $D>0$ and a stroke reversal. It is not the same as a tangent meeting of two roots. A mechanism may assemble over only part of a turn; do not report a full regular stroke just because some positions can be drawn. If $\\vert e\\vert >r+l$, no angle assembles. At $\\vert e\\vert =r+l$ a single isolated tangent configuration is possible in ideal exact geometry."
    },
    {
      "kind": "figure",
      "alt": "Rod-fixed coincidence: O and B coincide; no unique line from O to B exists.",
      "file": "f04-coincidence.svg"
    },
    {
      "kind": "paragraph",
      "text": "In the rod-fixed arrangement, if $r=l$ and $q=0°$ (or 360°), O and B coincide. The separation is zero, but infinitely many directions pass through one point. No unique guide direction exists. This is different from a tangent of a rod circle and a prescribed guide. In a centered frame-fixed arrangement with equal lengths the guide direction remains prescribed even if the signed position is zero."
    },
    {
      "kind": "paragraph",
      "text": "**Check your understanding.** Is the piston coordinate always the stroke? Can B be stationary while the cylinder turns? Does zero slider position necessarily mean there is no assembly? Use the drawings to justify your answers."
    },
    {
      "kind": "paragraph",
      "text": "The models here have rigid links, ideal bilateral joints and unrestricted guide travel. The drawings do not predict clearances, collisions, friction, forces or whether a physical machine can be built with a particular assembly. The proposed laboratory range is crank lengths 20–120 mm, rod lengths 40–300 mm and frame offsets −80 to +80 mm; the three other arrangements use centered geometry. Finer dimension entries are allowed. Larger problems in subsequent courses are not silently scaled into these limits."
    }
  ],
  "experiment": [
    {
      "kind": "paragraph",
      "text": "Keep each starting position paused while recording observations. Use the stated dimensions and the displayed angle or the named event control. The values are calculated from an ideal mechanism, not measured from a real machine or with a ruler. Record your prediction first; a wrong prediction is an opportunity to revise your explanation. You may use Explore separately to change the parameters within the stated range after completing the investigation."
    }
  ],
  "solve": [
    {
      "kind": "paragraph",
      "text": "For each problem sketch the relevant ground frame, write the given dimensions and angle, and identify the unknown. Use mm consistently in hand calculations and degrees in the angle field. Enter signed coordinates, not just magnitudes. Round the final answer to two decimal places, but retain full precision during calculation. The worked steps and practice hints are available separately; check your own answer before revealing a full solution."
    },
    {
      "kind": "heading",
      "text": "Worked examples and practice"
    }
  ],
  "assessment": [
    {
      "kind": "paragraph",
      "text": "Attempt each question without viewing its solution. You may request a hint, check your response, correct it and try again. Use the stated coordinate frame. For numerical responses use the requested units and keep the sign. A revealed answer or exact-case exploration is useful practice but is not an independent answer. This is a self-study assessment, not a secure examination."
    }
  ],
  "summary": [
    {
      "kind": "paragraph",
      "text": "Three revolute pairs and one prismatic pair connect the same four rigid bodies in every inversion. Ground selection changes the stationary observer and the absolute motion. It does not change link lengths or joint incidences. Always identify the fixed member and angle definition before calculating."
    },
    {
      "kind": "table",
      "rows": [
        [
          "Ground",
          "Position relation",
          "Regular-cycle condition"
        ],
        [
          "L1, frame",
          "$x=r\\cos q+b\\sqrt{l^2-(e-r\\sin q)^2}$",
          "$l>r+\\vert e\\vert$"
        ],
        [
          "L2, crank",
          "$s=r\\cos q+b\\sqrt{l^2-r^2\\sin^2q}$, $B=su$",
          "$l>r$"
        ],
        [
          "L3, rod",
          "$s=\\sqrt{l^2+r^2-2lr\\cos q}$, guide along OB",
          "$r\\ne l$"
        ],
        [
          "L4, slider",
          "$s=r\\cos q+b\\sqrt{l^2-r^2\\sin^2q}$, $O=(-s,0)$",
          "$l>r$"
        ]
      ]
    },
    {
      "kind": "paragraph",
      "text": "The centered regular stroke is $2r$; the regular offset stroke is the difference of the two collinear horizontal extremes. The rod-fixed regular stroke is $2\\min(l,r)$; when $r<l$ its total guide swing is $2\\sin^{-1}(r/l)$."
    },
    {
      "kind": "paragraph",
      "text": "Remember: the root sign is the sign of the rod projection, not necessarily the sign of the position. A stationary pin does not make every attached body stationary. A regular dead centre reverses the piston travel; a tangent joins assembly roots; an infeasible angle has no assembled pose. Coincident O and B in the rod-fixed arrangement leave the guide direction undetermined."
    },
    {
      "kind": "paragraph",
      "text": "These are ideal position models. Subsequent quick-return mechanisms add links to control tool travel and cutting/return motion. Velocity, acceleration and forces require additional analysis, not a different position convention. Use the correct signed geometry as the starting point."
    },
    {
      "kind": "paragraph",
      "text": "---"
    },
    {
      "kind": "paragraph",
      "text": "# Separate hint, solution and feedback bank"
    }
  ]
};
export const entries:Entry[]=[
  {
    "id": "M04-A001",
    "route": "experiment",
    "kind": "activity",
    "objective": "LO1",
    "revealId": "M04-A001-observation",
    "heading": "Which link is held?",
    "prompt": [
      {
        "kind": "paragraph",
        "text": "Start with a centered chain, OA=50 mm and AB=150 mm, positive root, at a 60° crank angle. Use the neutral chain drawing without hatching."
      },
      {
        "kind": "figure",
        "alt": "Neutral four-link chain with persistent link and joint labels.",
        "file": "f01-chain.svg"
      },
      {
        "kind": "paragraph",
        "text": "**Predict.** Which link would you hold to obtain (i) a stationary cylinder with a fixed crank pivot, (ii) a rotary cylinder around a held crank, (iii) a cylinder swinging around a stationary pin, or (iv) a pump with a fixed cylinder and translating crank pivot?"
      },
      {
        "kind": "paragraph",
        "text": "**Investigate.** Submit your prediction. Select the same-configuration comparison. Record the frame-fixed position at 60°, then the crank-fixed, rod-fixed and slider-fixed comparison presets. The displayed angles for the comparison are approximately 300°, 256.78° and 60°, respectively; select the supplied presets rather than typing rounded angles. Keep the dimensions and root unchanged. Record all four paused positions."
      },
      {
        "kind": "paragraph",
        "text": "In each capture list the stationary body, the stationary pin or pins, the directions of L1 and L4, and s. Trace the pairs at O, A and B and the sliding pair. Compare the four records. Does the chain change? Does the numerical angle necessarily stay the same? Does relative travel change when the shape is unchanged?"
      },
      {
        "kind": "paragraph",
        "text": "**Explain and transfer.** Choose the reason that accounts for your comparison: (a) the same q always means the same pose; (b) a rigid change of observer preserves joint connections and relative travel but changes coordinates; (c) the link lengths change. Then explain why holding a pin on the cylinder is not always equivalent to holding the cylinder. If you are unsure, trace a painted mark on L4 and compare its orientation."
      }
    ],
    "hints": [],
    "reveal": [
      {
        "kind": "heading",
        "text": "Which link is held? — compare your observations"
      },
      {
        "kind": "paragraph",
        "text": "For the same shape the fixed members are L1, L2, L3 and L4 in the stated order. R12 at O, R23 at A, R34 at B and P41 do not change. The relative coordinate is 168.61 mm in all four."
      },
      {
        "kind": "table",
        "rows": [
          [
            "Frame",
            "Input angle (display)",
            "Fixed pins",
            "O (mm)",
            "A (mm)",
            "B (mm)"
          ],
          [
            "Frame",
            "60°",
            "O",
            "(0,0)",
            "(25,43.30)",
            "(168.61,0)"
          ],
          [
            "Crank",
            "300°",
            "O,A",
            "(0,0)",
            "(50,0)",
            "(84.31,−146.02)"
          ],
          [
            "Rod",
            "256.78°",
            "A,B",
            "(−11.44,−48.67)",
            "(0,0)",
            "(150,0)"
          ],
          [
            "Slider",
            "60°",
            "B",
            "(−168.61,0)",
            "(−143.61,43.30)",
            "(0,0)"
          ]
        ]
      },
      {
        "kind": "paragraph",
        "text": "The correct reason is a rigid change of observer preserving the relative geometry. If you chose equal q, compare how the angle is measured in each drawing. A stationary B does not prevent L4 from rotating about B. Completion requires the four prescribed paused captures, all joint and ground identifications, and the relative-travel explanation; prediction itself is not graded."
      }
    ]
  },
  {
    "id": "M04-A002",
    "route": "experiment",
    "kind": "activity",
    "objective": "LO2",
    "revealId": "M04-A002-observation",
    "heading": "What does offset change?",
    "prompt": [
      {
        "kind": "paragraph",
        "text": "Use the frame-fixed positive-root arrangement, r=50 mm, l=150 mm, e=0, q=0°. Predict the stroke and whether positions at 90° and 270° will match."
      },
      {
        "kind": "paragraph",
        "text": "Record the signed positions at 0°, 180°, 90° and 270°. Find the stroke from the two regular dead-centre positions. Before changing the guide, predict whether raising it by 30 mm will change the stroke and the equality of the quadrature positions."
      },
      {
        "kind": "paragraph",
        "text": "Change only the offset to +30 mm; leave the two lengths and root unchanged. Record the positions at 90° and 270°, then select and record the two dead-centre events. Do not assume that a sampled maximum is the exact extreme."
      },
      {
        "kind": "paragraph",
        "text": "Use this observation table:"
      },
      {
        "kind": "table",
        "rows": [
          [
            "Guide height",
            "q",
            "Signed position (mm)",
            "Observation"
          ],
          [
            "0 mm",
            "0°, 180°, 90°, 270°",
            "record each",
            "compare extrema and quadratures"
          ],
          [
            "+30 mm",
            "90°, 270°, outer and inner events",
            "record each",
            "compare extrema and quadratures"
          ]
        ]
      },
      {
        "kind": "paragraph",
        "text": "**Explain.** Which quantity in the projection triangle changed? Why are the offset extrema collinear configurations rather than necessarily quadratures? Choose between the explanation using the changing vertical separation h and the explanation that the rod length has changed. If your stroke seems negative, subtract the smaller signed coordinate from the larger one. Transfer: would measuring only at 0° and 180° always give the correct stroke after raising a guide?"
      }
    ],
    "hints": [],
    "reveal": [
      {
        "kind": "heading",
        "text": "Offset — compare your observations"
      },
      {
        "kind": "paragraph",
        "text": "Centered: x(0°)=200.00 mm, x(180°)=100.00 mm, x(90°)=x(270°)=141.42 mm. S=100.00 mm. Offset: x(90°)=148.66 mm, x(270°)=126.89 mm. The outer event at about 8.63° gives 197.74 mm, and the inner event at about 197.46° gives 95.39 mm. The difference using unrounded values is 102.34 mm. The two quadrature positions differ because h=e−r sin q changes in magnitude; the extremes follow collinearity. Completion requires all eight prescribed captures, signed observations and both reasons. If you used the quadratures as extremes, select the labelled dead-centre events and compare."
      }
    ]
  },
  {
    "id": "M04-A003",
    "route": "experiment",
    "kind": "activity",
    "objective": "LO3",
    "revealId": "M04-A003-observation",
    "heading": "Relative travel and absolute motion",
    "prompt": [
      {
        "kind": "paragraph",
        "text": "Use r=50 mm, l=150 mm, centered geometry and the positive root. Begin with the crank-fixed arrangement at 90°. Predict which body turns, which slides relative to another body, and which pins stay in place. Record the position at 90° and at 180°. Repeat at the same numerical angles in the rod-fixed and slider-fixed arrangements."
      },
      {
        "kind": "paragraph",
        "text": "For each record note O, A, B, the common guide direction and s. Use the labelled body markers, not just the positions of pins. These are comparisons of two positions *within each* arrangement; they are not the same relative configuration across different ground frames."
      },
      {
        "kind": "paragraph",
        "text": "**Explain.** Does stationary B imply zero relative sliding? In the rod-fixed case does the mark on L4 turn about B or remain fixed? In the slider-fixed case which body translates and where is its crank pivot? Choose the explanation based on relative travel and a stationary observer, rather than the explanation that a fixed pin means no sliding. Transfer: compare the motion of the cylinder in a rotary engine and in a pump."
      }
    ],
    "hints": [],
    "reveal": [
      {
        "kind": "heading",
        "text": "Relative and absolute motion — compare your observations"
      },
      {
        "kind": "table",
        "rows": [
          [
            "Ground",
            "q",
            "O (mm)",
            "A (mm)",
            "B (mm)",
            "s (mm)",
            "Guide angle"
          ],
          [
            "Crank",
            "90°",
            "(0,0)",
            "(50,0)",
            "(0,141.42)",
            "141.42",
            "90°"
          ],
          [
            "Crank",
            "180°",
            "(0,0)",
            "(50,0)",
            "(−100,0)",
            "100.00",
            "180°"
          ],
          [
            "Rod",
            "90°",
            "(0,50)",
            "(0,0)",
            "(150,0)",
            "158.11",
            "−18.43°"
          ],
          [
            "Rod",
            "180°",
            "(−50,0)",
            "(0,0)",
            "(150,0)",
            "200.00",
            "0°"
          ],
          [
            "Slider",
            "90°",
            "(−141.42,0)",
            "(−141.42,50)",
            "(0,0)",
            "141.42",
            "0°"
          ],
          [
            "Slider",
            "180°",
            "(−100,0)",
            "(−150,0)",
            "(0,0)",
            "100.00",
            "0°"
          ]
        ]
      },
      {
        "kind": "paragraph",
        "text": "B is fixed in the rod and slider cases, but relative travel changes. L4 turns about B in the rod case and remains fixed in the slider case. L1 translates in the slider case. Completion requires six exact captures and the named relative/world-frame and body-marker explanations. If you judged motion from B alone, compare the orientation of the cylinder."
      }
    ]
  },
  {
    "id": "M04-A004",
    "route": "experiment",
    "kind": "activity",
    "objective": "LO4",
    "revealId": "M04-A004-observation",
    "heading": "When the rod cannot reach",
    "prompt": [
      {
        "kind": "paragraph",
        "text": "Choose a centered frame-fixed chain with r=100 mm, l=60 mm and the positive root at 0°. Predict whether it will assemble at 90°. Select the first “Roots meet” event, displayed near 36.87°, using its event control. Record the tangent observation. Then select 90°; record the diagnostic rather than an assembled position if the rod cannot reach. Select 180° and record the valid position. Change explicitly to the negative root at 180° and record its position. Compare the sign of p with the sign of x."
      },
      {
        "kind": "paragraph",
        "text": "Finally select the rod-fixed arrangement with r=l=60 mm at 0°. Record what can and cannot be determined. Do not assign a direction to a zero-length vector."
      },
      {
        "kind": "paragraph",
        "text": "**Explain.** Choose the correct interpretation of each condition: a tangent has a valid position but the roots coincide; an infeasible angle has no assembly; coincident anchors in the rod-fixed geometry do not determine an orientation. Reject the claim that every zero coordinate is a stopped or impossible mechanism. If uncertain, draw the rod circle and guide. Transfer: explain the difference between a regular stroke reversal and a branch meeting."
      }
    ],
    "hints": [],
    "reveal": [
      {
        "kind": "heading",
        "text": "Reach and root meetings — compare your observations"
      },
      {
        "kind": "paragraph",
        "text": "The first branch meeting has $\\sin q=60/100$, q≈36.87°, x≈80.00 mm and p=0. At 90° the 60 mm rod cannot reach the guide 100 mm away vertically. At 180° the positive root gives p=+60 mm, x=−40 mm, and the negative root gives p=−60 mm, x=−160 mm. Both are valid positions in an event-limited geometry. In the final rod-fixed case O=B, s=0 and the guide direction is not determined. Completion requires the first event, the infeasible diagnostic, both branch captures and the rod diagnostic, plus the three correct classifications. Diagnostics are observations, not valid numerical poses."
      }
    ]
  },
  {
    "id": "M04-P001",
    "route": "solve",
    "kind": "worked",
    "objective": null,
    "revealId": "M04-P001-solution",
    "heading": "",
    "prompt": [
      {
        "kind": "paragraph",
        "text": "**1. Identify the chain.** In a centered piston-cylinder mechanism with a 50 mm crank, 150 mm rod and crank at 0°, which body is held? Identify the pairs at O, A and B and the sliding pair; state the ordinary mobility."
      }
    ],
    "hints": [],
    "reveal": [
      {
        "kind": "heading",
        "text": "Identify the chain — worked steps"
      },
      {
        "kind": "list",
        "ordered": true,
        "items": [
          "The cylinder/frame and its crank bearing belong to L1. Holding them fixes O and the guide direction.",
          "O joins L1/L2 (R12), A joins L2/L3 (R23), B joins L3/L4 (R34); the guide joins L4/L1 (P41).",
          "The ordinary count is $3(4-1)-2(4)=1$. This is a mobility count for independent constraints, not a guarantee of a full turn. Check: four links and four pairs form one closed chain."
        ]
      }
    ]
  },
  {
    "id": "M04-P002",
    "route": "solve",
    "kind": "practice",
    "objective": null,
    "revealId": "M04-P002-solution",
    "heading": "",
    "prompt": [
      {
        "kind": "paragraph",
        "text": "**2. Pump identification.** A pump has a 50 mm crank and a 150 mm connecting member. Its slider member is held. At a crank angle of 60°, identify the fixed body and the member that translates. Which joints remain in the chain?"
      }
    ],
    "hints": [
      {
        "id": "M04-P002-h1",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint 1.** Find the entire member whose position and orientation cannot change."
          }
        ]
      },
      {
        "id": "M04-P002-h2",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint 2.** Put B at the origin and follow the prismatic pair."
          }
        ]
      },
      {
        "id": "M04-P002-h3",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint 3.** L1 carries the moving O; decide whether its axis can turn."
          }
        ]
      }
    ],
    "reveal": [
      {
        "kind": "paragraph",
        "text": "L4 is held with B stationary. L1 translates relative to L4; its crank pivot moves. R12/R23/R34 and P41 are unchanged. If you answered L3 because B is fixed, remember that L3 can rotate about B."
      }
    ]
  },
  {
    "id": "M04-P003",
    "route": "solve",
    "kind": "worked",
    "objective": null,
    "revealId": "M04-P003-solution",
    "heading": "",
    "prompt": [
      {
        "kind": "paragraph",
        "text": "**3. Centered stroke.** A centered engine has a 50 mm crank and a 150 mm rod. For the positive root, find the piston coordinates at 0° and 180°, and the full stroke."
      }
    ],
    "hints": [],
    "reveal": [
      {
        "kind": "heading",
        "text": "Centered stroke — worked steps"
      },
      {
        "kind": "figure",
        "alt": "Outer and inner centered positions, dimensions and collinear links.",
        "file": "f04-centered-stroke.svg"
      },
      {
        "kind": "paragraph",
        "text": "Given r=50 mm, l=150 mm, e=0, positive root. Find x at the two stated angles and S. Since $h=0$ at both, $p=+150$ mm. At 0°, $x=50+150=200$ mm. At 180°, $x=-50+150=100$ mm. Therefore S=200−100=100 mm. Check: the difference equals 2r and both rod lengths are 150 mm."
      }
    ]
  },
  {
    "id": "M04-P004",
    "route": "solve",
    "kind": "practice",
    "objective": null,
    "revealId": "M04-P004-solution",
    "heading": "",
    "prompt": [
      {
        "kind": "paragraph",
        "text": "**4. Position at quadrature.** A centered engine has a 30 mm crank and a 100 mm rod. Find the positive-root piston coordinate at 90° and the full stroke."
      }
    ],
    "hints": [
      {
        "id": "M04-P004-h1",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint 1.** At 90°, the crank has no horizontal projection."
          }
        ]
      },
      {
        "id": "M04-P004-h2",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint 2.** Use the centered right triangle and then the regular stroke."
          }
        ]
      },
      {
        "id": "M04-P004-h3",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint 3.** Substitute $p=+\\sqrt{100^2-30^2}$ mm."
          }
        ]
      }
    ],
    "reveal": [
      {
        "kind": "paragraph",
        "text": "$h=-30$ mm and $x=0+\\sqrt{10000-900}=95.39392014$ mm. As 100>30, the regular stroke is 60 mm. Check: the projection is less than the rod length. If you entered 100 mm, you used the hypotenuse rather than its horizontal component."
      }
    ]
  },
  {
    "id": "M04-P005",
    "route": "solve",
    "kind": "worked",
    "objective": null,
    "revealId": "M04-P005-solution",
    "heading": "",
    "prompt": [
      {
        "kind": "paragraph",
        "text": "**5. Offset engine.** The crank is 40 mm, the rod 120 mm, and the guide is 30 mm above the crank centre. Find the positive-root x at 90° and the full stroke."
      }
    ],
    "hints": [],
    "reveal": [
      {
        "kind": "heading",
        "text": "Offset engine — worked steps"
      },
      {
        "kind": "figure",
        "alt": "40 mm crank at 90 degrees, 120 mm rod and 30 mm offset, with projection triangle.",
        "file": "p005-offset.svg"
      },
      {
        "kind": "paragraph",
        "text": "Given r=40 mm, l=120 mm, e=+30 mm, q=90°, b=+1. The crank pin is A=(0,40) mm. The vertical difference h=30−40=−10 mm. Then $p=\\sqrt{120^2-10^2}=119.58260743$ mm, so $x=119.58$ mm. Because 120>40+30, use regular extrema. $x_o=\\sqrt{160^2-30^2}=157.16233646$ mm and $x_i=\\sqrt{80^2-30^2}=74.16198487$ mm. Subtract unrounded values: S=83.00035158 mm, or 83.00 mm. Check: x lies between the extremes and AB has length 120 mm."
      }
    ]
  },
  {
    "id": "M04-P006",
    "route": "solve",
    "kind": "practice",
    "objective": null,
    "revealId": "M04-P006-solution",
    "heading": "",
    "prompt": [
      {
        "kind": "paragraph",
        "text": "**6. Both roots of an offset mechanism.** A compressor has a 30 mm crank, 100 mm rod and a guide 20 mm above O. Find x at 30° for each root and the full stroke."
      }
    ],
    "hints": [
      {
        "id": "M04-P006-h1",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint 1.** Locate A at 30°; F is 20 mm above O."
          }
        ]
      },
      {
        "id": "M04-P006-h2",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint 2.** Change only the sign of the projection for the second root."
          }
        ]
      },
      {
        "id": "M04-P006-h3",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint 3.** Substitute $h=20-30\\sin30°=5$ mm and use $\\vert OB\\vert =130,70$ mm at extrema."
          }
        ]
      }
    ],
    "reveal": [
      {
        "kind": "paragraph",
        "text": "A=(25.98076211,15) mm. $p=\\pm\\sqrt{100^2-5^2}$. Thus $x_+=125.85568389$ mm, $x_-=-73.89415966$ mm. The positive-side extremes are $\\sqrt{130^2-20^2}$ and $\\sqrt{70^2-20^2}$ mm, giving S=61.37028646 mm for either branch. Check: both roots have identical squared rod length; the difference between roots at a single angle is not the full stroke."
      }
    ]
  },
  {
    "id": "M04-P007",
    "route": "solve",
    "kind": "worked",
    "objective": null,
    "revealId": "M04-P007-solution",
    "heading": "",
    "prompt": [
      {
        "kind": "paragraph",
        "text": "**7. Rotary arrangement.** Hold a 50 mm crank with its pin A on +x. A 150 mm rod connects A to B. The guide angle is 90°. For the positive root find s and the coordinates of B in the stationary frame."
      }
    ],
    "hints": [],
    "reveal": [
      {
        "kind": "heading",
        "text": "Rotary arrangement — worked steps"
      },
      {
        "kind": "figure",
        "alt": "Crank held along +x, guide vertical, right triangle from A to B.",
        "file": "f03-crank-projection.svg"
      },
      {
        "kind": "paragraph",
        "text": "Given r=50 mm, l=150 mm, q=90°. The guide direction is u=(0,1) and the fixed A=(50,0) mm. Its projection onto u is zero, and the perpendicular distance to the guide is 50 mm. Hence $s=\\sqrt{150^2-50^2}=141.42135624$ mm. $B=su=(0,141.42135624)$ mm. Check: AB squared is $50^2+141.42135624^2$, approximately $150^2$. Do not report B as (s,0)."
      }
    ]
  },
  {
    "id": "M04-P008",
    "route": "solve",
    "kind": "practice",
    "objective": null,
    "revealId": "M04-P008-solution",
    "heading": "",
    "prompt": [
      {
        "kind": "paragraph",
        "text": "**8. Rotary arrangement at another angle.** A held crank is 40 mm long and its connecting rod is 100 mm. At guide angle 120°, find s and B for the positive root."
      }
    ],
    "hints": [
      {
        "id": "M04-P008-h1",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint 1.** Hold O and A fixed; q is the guide angle."
          }
        ]
      },
      {
        "id": "M04-P008-h2",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint 2.** Project A onto u and its perpendicular."
          }
        ]
      },
      {
        "id": "M04-P008-h3",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint 3.** Use $40\\cos120°=-20$ mm, then $B=(s\\cos120°,s\\sin120°)$."
          }
        ]
      }
    ],
    "reveal": [
      {
        "kind": "paragraph",
        "text": "$s=-20+\\sqrt{100^2-40^2\\sin^2120°}=73.80831520$ mm. $B=(-36.90415760,63.91987597)$ mm. Check: B lies on the ray at 120°, in quadrant II; AB is 100 mm. If B is in quadrant I, restore the sign of cosine."
      }
    ]
  },
  {
    "id": "M04-P009",
    "route": "solve",
    "kind": "worked",
    "objective": null,
    "revealId": "M04-P009-solution",
    "heading": "",
    "prompt": [
      {
        "kind": "paragraph",
        "text": "**9. Oscillating cylinder.** Hold AB=150 mm, with OA=50 mm and A→O at 90° to AB. Calculate OB, the directed guide angle from O to B and the full relative stroke."
      }
    ],
    "hints": [],
    "reveal": [
      {
        "kind": "heading",
        "text": "Oscillating cylinder — worked steps"
      },
      {
        "kind": "figure",
        "alt": "Rod AB horizontal and held, O 50 mm above A, and OB directed down to B.",
        "file": "f03-rod-projection.svg"
      },
      {
        "kind": "paragraph",
        "text": "Given A=(0,0), B=(150,0) mm, O=(0,50) mm. Then $v=(150,-50)$ mm, $s=\\sqrt{150^2+50^2}=158.11388301$ mm. $\\alpha=\\operatorname{atan2}(-50,150)=-18.43494882°$. Because r<l, the guide swings. The extrema are 100 and 200 mm, giving S=100 mm. Check: the guide slopes down to the right and its angle is negative."
      }
    ]
  },
  {
    "id": "M04-P010",
    "route": "solve",
    "kind": "practice",
    "objective": null,
    "revealId": "M04-P010-solution",
    "heading": "",
    "prompt": [
      {
        "kind": "paragraph",
        "text": "**10. Oscillating-cylinder practice.** With AB=120 mm fixed, OA=30 mm and A→O at 60° from +x, find OB and the guide direction."
      }
    ],
    "hints": [
      {
        "id": "M04-P010-h1",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint 1.** A, not O, is the ground origin here."
          }
        ]
      },
      {
        "id": "M04-P010-h2",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint 2.** Calculate O and subtract it from B."
          }
        ]
      },
      {
        "id": "M04-P010-h3",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint 3.** Use $v=(120-30\\cos60°,-30\\sin60°)$ mm."
          }
        ]
      }
    ],
    "reveal": [
      {
        "kind": "paragraph",
        "text": "O=(15,25.98076211) mm; $v=(105,-25.98076211)$ mm. OB=108.16653826 mm; $\\alpha=-13.89788625°$. The regular relative stroke, if checked, is 60 mm. Check: OB is between 90 and 150 mm."
      }
    ]
  },
  {
    "id": "M04-P020",
    "route": "solve",
    "kind": "worked",
    "objective": null,
    "revealId": "M04-P020-solution",
    "heading": "",
    "prompt": [
      {
        "kind": "paragraph",
        "text": "**Pump calculation.** B is fixed, the crank is 50 mm, the rod is 150 mm and the crank angle is 90°. Find s, O, A and the stroke for the positive root."
      }
    ],
    "hints": [],
    "reveal": [
      {
        "kind": "heading",
        "text": "Pump — worked steps"
      },
      {
        "kind": "figure",
        "alt": "Fixed slider B at origin, moving O to the left and vertical crank at 90 degrees.",
        "file": "f03-slider-projection.svg"
      },
      {
        "kind": "paragraph",
        "text": "Given B=(0,0), r=50 mm, l=150 mm, q=90°, positive root. The crank pin is directly above O, so $s=\\sqrt{150^2-50^2}=141.42135624$ mm. Thus O=(−141.42135624,0) mm, A=(−141.42135624,50) mm and B=(0,0). The relative stroke is 100 mm, also the distance moved by O between extremes. Check: the signs of O and s are opposite."
      }
    ]
  },
  {
    "id": "M04-P021",
    "route": "solve",
    "kind": "practice",
    "objective": null,
    "revealId": "M04-P021-solution",
    "heading": "",
    "prompt": [
      {
        "kind": "paragraph",
        "text": "**Pump practice.** Repeat for a 30 mm crank and 90 mm rod at 90°, positive root. Find s, O, A and stroke."
      }
    ],
    "hints": [
      {
        "id": "M04-P021-h1",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint 1.** B remains at the origin."
          }
        ]
      },
      {
        "id": "M04-P021-h2",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint 2.** Obtain the centered s first, then negate it for O."
          }
        ]
      },
      {
        "id": "M04-P021-h3",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint 3.** Substitute $\\sqrt{90^2-30^2}$ mm and add the crank vector to O."
          }
        ]
      }
    ],
    "reveal": [
      {
        "kind": "paragraph",
        "text": "s=84.85281374 mm, O=(−84.85281374,0) mm, A=(−84.85281374,30) mm; stroke=60 mm. Check: OA=30 mm and AB=90 mm. A positive s does not put the moving pivot to the right of B."
      }
    ]
  },
  {
    "id": "M04-P017",
    "route": "solve",
    "kind": "worked",
    "objective": null,
    "revealId": "M04-P017-solution",
    "heading": "",
    "prompt": [
      {
        "kind": "paragraph",
        "text": "**Checking assembly.** A centered mechanism has a 100 mm crank and 60 mm rod. Can it assemble at 90°? Determine the first angle at which the roots meet and the slider coordinate there. Use the event button to inspect that configuration."
      }
    ],
    "hints": [],
    "reveal": [
      {
        "kind": "heading",
        "text": "Checking assembly — worked steps"
      },
      {
        "kind": "paragraph",
        "text": "At 90° the vertical separation is 100 mm. D=60²−100²=−6400 mm², so no real intersection exists. At the first tangent $\\sin q=60/100$, q≈36.8699°. D=0 by the event geometry; $x=100\\cos q=80$ mm. Both roots meet, but a full regular turn is unavailable. Check the circle and guide: the radius is perpendicular to the guide at the contact. Use the event rather than the rounded angle for an exact tangent observation."
      }
    ]
  },
  {
    "id": "M04-P018",
    "route": "solve",
    "kind": "practice",
    "objective": null,
    "revealId": "M04-P018-solution",
    "heading": "",
    "prompt": [
      {
        "kind": "paragraph",
        "text": "**Coincident anchors.** In a rod-fixed mechanism AB=OA=60 mm, with A→O at 0°. Which distance and direction can be determined? Is a regular full cycle available?"
      }
    ],
    "hints": [
      {
        "id": "M04-P018-h1",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint 1.** Draw A at the origin, then place O and B."
          }
        ]
      },
      {
        "id": "M04-P018-h2",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint 2.** Find the vector B−O."
          }
        ]
      },
      {
        "id": "M04-P018-h3",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint 3.** Can a zero vector determine a direction?"
          }
        ]
      }
    ],
    "reveal": [
      {
        "kind": "paragraph",
        "text": "O=B=(60,0) mm, s=0. A→O and AB have known directions, but the common guide direction from O to B is not determined. There is no regular full-cycle stroke for this equality case. If you entered 0° for the guide, you chose a direction not imposed by the two anchors."
      }
    ]
  },
  {
    "id": "M04-P011",
    "route": "assessment",
    "kind": "assessment",
    "objective": "LO1",
    "revealId": "M04-P011-solution",
    "heading": "",
    "prompt": [
      {
        "kind": "heading",
        "text": "Identify the grounded member"
      },
      {
        "kind": "figure",
        "alt": "Four neutral diagrams with labelled links and stationary markers, in a different order from the examples. The markers identify the given stationary pins and directions; no ground labels are supplied.",
        "file": "p011-neutral.svg"
      },
      {
        "kind": "paragraph",
        "text": "The sketches show the same centered relative configuration with crank 40 mm and rod 120 mm. Read the stationary markers in each panel. Identify the grounded body in each, the three pairs at O, A and B, and the sliding pair. In which panels is B stationary? Can relative travel still change there?"
      }
    ],
    "hints": [
      {
        "id": "M04-P011-h1",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint.** Identify the full link with two stationary markers, or the pin and stationary guide direction."
          }
        ]
      }
    ],
    "reveal": [
      {
        "kind": "paragraph",
        "text": "Panels 1–4: L2, L4, L3, L1. R12/R23/R34 at O/A/B respectively, P41 throughout. B is stationary in panels 2 and 3; relative sliding can change in both. Credit requires all four grounds, all four pair identifications and the stationary-pin/relative-motion explanation. If you chose L4 in panel 3, follow the two fixed pins of AB instead."
      }
    ]
  },
  {
    "id": "M04-P012",
    "route": "assessment",
    "kind": "assessment",
    "objective": "LO2",
    "revealId": "M04-P012-solution",
    "heading": "",
    "prompt": [
      {
        "kind": "heading",
        "text": "Signed dead centres"
      },
      {
        "kind": "paragraph",
        "text": "A centered mechanism with a 60 mm crank and 180 mm rod is assembled on the negative root. Find both signed piston positions at 0° and 180°, the stroke, and classify the two positions as regular dead centres or root meetings."
      }
    ],
    "hints": [
      {
        "id": "M04-P012-h1",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint.** Use the negative projection root at both angles, then subtract the signed extrema."
          }
        ]
      }
    ],
    "reveal": [
      {
        "kind": "paragraph",
        "text": "At 0° x=60−180=−120 mm. At 180° x=−60−180=−240 mm. S=120 mm. Both are regular dead centres (D=180² mm² at each), not branch meetings. Require both coordinates, stroke and both classifications. If you used +180, you changed assembly; if the stroke is negative, reverse the subtraction of the extremes."
      }
    ]
  },
  {
    "id": "M04-P013",
    "route": "assessment",
    "kind": "assessment",
    "objective": "LO2",
    "revealId": "M04-P013-solution",
    "heading": "",
    "prompt": [
      {
        "kind": "heading",
        "text": "Offset extrema"
      },
      {
        "kind": "paragraph",
        "text": "A 40 mm crank and 120 mm rod drive a slider 30 mm above O on the negative root. Find x at 90°, the minimum and maximum signed x, their crank angles measured counterclockwise from +x, and the full stroke."
      }
    ],
    "hints": [
      {
        "id": "M04-P013-h1",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint.** Compute the two positive horizontal magnitudes at collinearity, then reflect the coordinates and angles across the vertical axis."
          }
        ]
      }
    ],
    "reveal": [
      {
        "kind": "paragraph",
        "text": "At 90°, $x=-\\sqrt{120^2-10^2}=-119.58260743$ mm. Positive magnitudes at the outer and inner extremes are 157.16233646 and 74.16198487 mm. Negative-branch minimum x=−157.16233646 mm at 169.19307713°, maximum x=−74.16198487 mm at 337.97568716°. S=83.00035158 mm. Require x, both signed extrema, both corresponding angles and S. If the angles are 0° and 180°, remember the offset; if the offset is reflected, note reflection in y leaves its height unchanged."
      }
    ]
  },
  {
    "id": "M04-P014",
    "route": "assessment",
    "kind": "assessment",
    "objective": "LO3",
    "revealId": "M04-P014-solution",
    "heading": "",
    "prompt": [
      {
        "kind": "heading",
        "text": "Held connecting member"
      },
      {
        "kind": "paragraph",
        "text": "Hold AB=150 mm; OA=50 mm and A→O is at 180°. Find OB, identify the fixed pins and state whether the cylinder swings or turns fully."
      }
    ],
    "hints": [
      {
        "id": "M04-P014-h1",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint.** O lies on the negative x-axis; form B−O."
          }
        ]
      }
    ],
    "reveal": [
      {
        "kind": "paragraph",
        "text": "O=(−50,0) mm, B=(150,0) mm, hence OB=200 mm. A and B are fixed on L3. The guide oscillates because r<l. Require distance, both fixed pins and swing classification. If you gave 100 mm, you used the inner rather than outer position."
      }
    ]
  },
  {
    "id": "M04-P015",
    "route": "assessment",
    "kind": "assessment",
    "objective": "LO3",
    "revealId": "M04-P015-solution",
    "heading": "",
    "prompt": [
      {
        "kind": "heading",
        "text": "Moving crank pivot"
      },
      {
        "kind": "paragraph",
        "text": "In a pump with B fixed, the crank is 40 mm and the connecting member is 110 mm. At crank angle 60° on the positive root, identify the stationary and translating bodies and find the coordinates of O."
      }
    ],
    "hints": [
      {
        "id": "M04-P015-h1",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint.** Use B as origin and calculate the signed relative s before finding O."
          }
        ]
      }
    ],
    "reveal": [
      {
        "kind": "paragraph",
        "text": "$s=40\\cos60°+\\sqrt{110^2-40^2\\sin^260°}=124.40306509$ mm. O=(−124.40306509,0) mm. L4 is fixed; L1 translates. Require both body identifications and both O components. If O is positive, distinguish the coordinate of B relative to O from that of O relative to B."
      }
    ]
  },
  {
    "id": "M04-P016",
    "route": "assessment",
    "kind": "assessment",
    "objective": "LO3",
    "revealId": "M04-P016-solution",
    "heading": "",
    "prompt": [
      {
        "kind": "heading",
        "text": "Rotating and oscillating guides"
      },
      {
        "kind": "paragraph",
        "text": "(a) With AB=60 mm fixed, OA=100 mm and A→O at 90°, does the guide swing or turn fully? Find OB."
      },
      {
        "kind": "paragraph",
        "text": "(b) A rotary arrangement has a 40 mm held crank and a 120 mm rod. The guide angle is 150°. Find s and B on the positive root."
      }
    ],
    "hints": [
      {
        "id": "M04-P016-h1",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint.** For (a) locate B relative to O's circle. For (b) project fixed A onto the rotating guide and resolve B in fixed x and y."
          }
        ]
      }
    ],
    "reveal": [
      {
        "kind": "paragraph",
        "text": "(a) r>l, so the guide turns fully. O=(0,100) mm and B=(60,0) mm; OB=$\\sqrt{60^2+100^2}=116.61903790$ mm. (b) $s=40\\cos150°+\\sqrt{120^2-40^2\\sin^2150°}=83.68057951$ mm. B=(−72.46950766,41.84028976) mm. Require both parts, the rotation classification, s/OB and both B coordinates. If you treated the guide angle as the crank angle, identify the held OA first."
      }
    ]
  },
  {
    "id": "M04-P019",
    "route": "assessment",
    "kind": "assessment",
    "objective": "LO4",
    "revealId": "M04-P019-solution",
    "heading": "",
    "prompt": [
      {
        "kind": "heading",
        "text": "Classify unusual configurations"
      },
      {
        "kind": "paragraph",
        "text": "For each frame-fixed case, decide whether the rod reaches the guide, whether roots meet and whether a regular full turn is possible. For the rod-fixed case, decide whether the anchors determine the guide direction and whether a regular full turn is possible."
      },
      {
        "kind": "paragraph",
        "text": "(a) Crank 31.25 mm, rod 46.875 mm, guide 78.125 mm above O, q=90°."
      },
      {
        "kind": "paragraph",
        "text": "(b) Same lengths, guide 79 mm above O, q=90°."
      },
      {
        "kind": "paragraph",
        "text": "(c) Rod fixed, AB=OA=62.5 mm, A→O at 0°."
      },
      {
        "kind": "paragraph",
        "text": "(d) Crank 93.75 mm, rod 46.875 mm, guide 46.875 mm above O, q=0° and 270°. Use the positive root for the frame-fixed cases. Distinguish a partial feasible turn from an isolated pose and from a mechanism that never assembles."
      }
    ],
    "hints": [
      {
        "id": "M04-P019-h1",
        "blocks": [
          {
            "kind": "paragraph",
            "text": "**Hint.** Compare l with the perpendicular separation at each specified angle, then compare l with the smallest and largest separations over a turn. In (c), compare O and B directly."
          }
        ]
      }
    ],
    "reveal": [
      {
        "kind": "paragraph",
        "text": "(a) At 90° h=78.125−31.25=46.875 mm=l; roots meet at x=0. The minimum separation already equals l, so this is an isolated tangent, not a full regular cycle. (b) Even the minimum separation 79−31.25=47.75 mm exceeds 46.875 mm. No angle assembles; no roots meet and no regular cycle. (c) O=B=(62.5,0) mm. OB=0; the common guide direction is not determined and no regular cycle exists. (d) At 0° h=46.875 mm=l, hence roots meet at x=93.75 mm. At 270° h=140.625 mm, greater than l; no assembly. Some angles assemble, including 90° (another touch); no regular full cycle. Require all four classifications with the stated reasons and both angle diagnoses in (d). If you chose no assembly for (a), recall a tangent circle still meets the line. If you chose a direction for (c), remember coincident anchors do not determine an axis."
      }
    ]
  }
];
export const sourceAssetFiles=["f01-frame.svg","f01-chain.svg","f01-crank.svg","f01-rod.svg","f01-slider.svg","f02-centered.svg","f02-offset-roots.svg","f04-centered-stroke.svg","f04-offset-stroke.svg","f03-crank-projection.svg","f03-rod-projection.svg","f03-slider-projection.svg","f04-feasibility.svg","f04-coincidence.svg","p005-offset.svg","p011-neutral.svg"] as const;
