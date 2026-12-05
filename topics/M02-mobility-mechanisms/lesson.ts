// Explicit author-time role extraction from pinned B06 manuscript, not a runtime Markdown parser.
// Source blob b11a531a2b7a00412aa55c1c99e76b4bfa913885; SSOT §3; content 0.5.0-editorial-draft.
import {immutableJson} from '../../src/shared/scientific-run';
export type Block = {kind:'paragraph'|'heading'|'formula';text:string}|{kind:'figure';file:string;text:string}|{kind:'table';rows:string[][]}|{kind:'list';ordered:boolean;items:string[]};
export interface Choice {id:string;text:string}
export type Field = {key:string;label:string;kind:'integer'|'body'|'joint'|'bodies'|'joints'}|{key:string;label:string;kind:'reason';reason:string;options:Choice[]};
export interface Problem {id:string;caseId:string;kind:'worked-not-scored'|'practice'|'assessment';objective:string;title:string;question:string;figure:string;alt:string;fields:Field[];hints:Block[][];feedback:Block[];solution:Block[];reserve:boolean}
export interface Activity {id:string;objective:string;title:string;cases:string[];initial:string;instructions:Block[];observations:{caseId:string;fields:Field[];diagnostic:boolean}[];comparison?:Field}
export const objectives=immutableJson([{id:'LO1',title:'Identify rigid links and physical joint locations'},{id:'LO2',title:'Convert common pins to binary equivalents'},{id:'LO3',title:'Calculate signed nominal planar mobility'},{id:'LO4',title:'Interpret exceptional constraints and configurations'}]);
export const reading:{intro:Block[];concepts:{id:string;blocks:Block[]}[];summary:Block[];experiment:Block[];explore:Block[];worked:Block[];practice:Block[];assessment:Block[];reserve:Block[]}=immutableJson({
  "intro": [
    {
      "kind": "paragraph",
      "text": "A packaging machine has to pick up a carton, move it to a second station and return for the next carton. The designer can connect a transfer arm to a motor through a linkage. But adding a guide or a second joint changes the restrictions on the parts. Before choosing motors, ask: how many independent coordinates are needed to describe the linkage? Does another guide necessarily stop motion?"
    },
    {
      "kind": "figure",
      "file": "m02-f01.svg",
      "text": "A linkage with fixed supports on a hatched base and marked pin locations."
    },
    {
      "kind": "paragraph",
      "text": "Imagine moving each coloured part while keeping the hatched base fixed. A pin permits a change of angle between the connected parts; a sliding guide permits motion along its axis. If two pieces are bolted rigidly together, treat them as one part. The fixed supports may appear separated on a drawing, yet they belong to a single frame if rigidly connected."
    },
    {
      "kind": "paragraph",
      "text": "This lesson uses ideal rigid links moving in a plane. It does not calculate forces, speeds, collisions or actual motor control. It teaches a first step in mechanism analysis: identify the bodies and constraints before studying their lengths and motion."
    },
    {
      "kind": "paragraph",
      "text": "Before you begin: Recall the meaning of a rigid body, a turning pair and a sliding pair from Links, joints and constrained motion. The refresher below is sufficient to follow the explanations. Allow about 50 minutes for the core lesson; the advanced proofs and reserve questions are optional."
    },
    {
      "kind": "paragraph",
      "text": "By the end, you should be able to:"
    },
    {
      "kind": "list",
      "ordered": false,
      "items": [
        "Identify the fixed frame, separate rigid moving links and physical joint locations in an unfamiliar planar sketch.",
        "Convert a pin shared by several links into the correct number of binary revolute equivalents.",
        "Calculate signed nominal planar mobility and explain the assumptions needed to interpret it as local freedom.",
        "Distinguish redundant restrictions, incompatible restrictions, detached links and singular configurations, and explain why a count alone cannot always establish physical motion."
      ]
    },
    {
      "kind": "paragraph",
      "text": "Try the opening sketch: how many independent coordinates would you expect to specify its configuration, if the links fit and the restrictions are independent? Keep your prediction until the first investigation."
    }
  ],
  "concepts": [
    {
      "id": "concepts/bodies",
      "blocks": [
        {
          "kind": "heading",
          "text": "1. Start with the bodies, not the lines"
        },
        {
          "kind": "paragraph",
          "text": "A rigid body is an idealization: distances between its material points do not change as the body moves. A connecting rod, its rigidly attached fasteners and a permanently fixed extension are therefore one link. A pin between two independently moving links is a connection, not automatically a third link. A slider attached rigidly to its piston rod is one moving body. A frame can contain a number of bearing supports and guide rails, all fixed relative to each other; count that entire group once."
        },
        {
          "kind": "figure",
          "file": "m02-d00.svg",
          "text": "A rigid plate with a horizontal coordinate, a vertical coordinate and an orientation angle."
        },
        {
          "kind": "paragraph",
          "text": "Place a free plate on a flat table. You can describe its position by the horizontal and vertical coordinates, x and y, of a chosen point, and its orientation θ. In physical calculations x and y are measured in metres, θ in radians; positive rotation is counterclockwise when viewed from the positive z axis. A free planar rigid body has three independent coordinates. If you fix it to the table, all three are prescribed, leaving no free coordinate."
        },
        {
          "kind": "paragraph",
          "text": "A kinematic chain is a connected assembly of links and pairs. An articulated robot arm is an open chain; a linkage whose end returns to the frame is a closed chain. Both are valid chains. Once a link is fixed and feasible relative motion remains, the assembly can serve as a mechanism for transmitting or transforming motion. A machine also transmits energy to perform useful work; a structure is intended to carry loads without relative motion of its ideal members. Whether a structure is statically determinate is a separate question in force equilibrium."
        },
        {
          "kind": "paragraph",
          "text": "A link may have one joint location, as at the end of an open chain. A binary link has two incident locations, a ternary link has three, and a quaternary link has four. These terms describe the number of locations on a body, not the number of bodies sharing a single joint."
        },
        {
          "kind": "figure",
          "file": "m02-f02.svg",
          "text": "A closed chain of separate coloured links on a common hatched frame."
        },
        {
          "kind": "paragraph",
          "text": "When reading a new diagram, follow a rigid outline from joint to joint. A bent or triangular plate can still be one link. Trace through the joint only when moving to a different body. Mark each physical joint once; a crossing of lines does not imply a joint without a joint symbol. Use the hatched support as a clue to the frame. A small unpinned end of a bar is not another joint."
        }
      ]
    },
    {
      "id": "concepts/pairs",
      "blocks": [
        {
          "kind": "heading",
          "text": "2. What does a joint prevent?"
        },
        {
          "kind": "paragraph",
          "text": "Consider the relative movement of two free planar bodies. It has three possible coordinates. The type of joint determines which relative movements are allowed."
        },
        {
          "kind": "figure",
          "file": "m02-d03-pairs.svg",
          "text": "Turning pair and sliding pair, with the permitted directions of relative movement."
        },
        {
          "kind": "paragraph",
          "text": "In a revolute pair (R), the centres of the pin on the two bodies must coincide in both x and y. Relative rotation about the pin remains possible. Thus there are two scalar restrictions and one relative freedom."
        },
        {
          "kind": "paragraph",
          "text": "In a prismatic pair (P), the guide holds the relative orientation and prescribed transverse offset constant. Sliding along the guide remains possible. Again there are two scalar restrictions and one relative freedom. The offset may be zero in a convenient coordinate system; it need not be zero in every reference frame."
        },
        {
          "kind": "paragraph",
          "text": "Turning and sliding joints are lower pairs in the ideal contact classification, because the mating surfaces have surface contact. Higher pairs, such as smooth cams or disk contacts, have idealized point or line contact. Contact classification and the number of independent restrictions are not identical concepts."
        },
        {
          "kind": "figure",
          "file": "m02-f06.svg",
          "text": "A disk touching a fixed straight guide, with arrows for slip and spin."
        },
        {
          "kind": "paragraph",
          "text": "For the smooth disk held against a straight guide, the centre cannot move toward or away from the guide in the normal direction while contact is maintained. It can slide along the guide and spin. There is one normal restriction and two relative freedoms. Do not add a rolling-without-slip condition: it would be a different model. For a curved contact, translation and rotation can be coupled through the shape, even though the regular maintained normal condition supplies one scalar restriction. A spring or load may maintain contact in practice; the following count assumes contact is maintained and does not calculate the force."
        },
        {
          "kind": "table",
          "rows": [
            [
              "Ideal planar pair",
              "Relative freedom",
              "Nominal scalar restrictions"
            ],
            [
              "Revolute (R)",
              "1",
              "2"
            ],
            [
              "Prismatic (P)",
              "1",
              "2"
            ],
            [
              "Maintained smooth contact (H, in this lesson)",
              "2",
              "1"
            ]
          ]
        },
        {
          "kind": "heading",
          "text": "3. A shared pin is one location, not necessarily one binary pair"
        },
        {
          "kind": "figure",
          "file": "m02-d02-binary.svg",
          "text": "Two rigid members connected by a single pin."
        },
        {
          "kind": "paragraph",
          "text": "Two links on a pin give one binary revolute pair. Now consider a pin that connects three separate links. Each must have its centre at the same point, but counting all possible pairs of links would repeat an equality."
        },
        {
          "kind": "figure",
          "file": "m02-d02-ternary-solution.svg",
          "text": "A physical common pin and a separate equivalent connection diagram with a chosen reference member."
        },
        {
          "kind": "paragraph",
          "text": "Choose one of the links as a reference. Make the centre of the second link coincide with it, and then make the centre of the third link coincide with it. Each coincidence is two scalar equations, one for x and one for y. Once these hold, the centres of the second and third link already coincide. There is no new independent centre equality between them. The common pin is one physical location but gives two binary equivalents."
        },
        {
          "kind": "figure",
          "file": "m02-d02-quaternary-solution.svg",
          "text": "A fixed support and moving arms share a pin; the separate reference-member diagram shows the binary equivalents."
        },
        {
          "kind": "paragraph",
          "text": "For a common pin joining k distinct planar links, choose one reference member and connect it to every other member. There are k−1 binary equivalents. For two, three and four bodies the equivalent counts are 1, 2 and 3 respectively. A different reference member gives the same count. These equivalent connections are an accounting device, not additional physical pins. Two physically distinct guides joining the same bodies still have two nominal locations; their restrictions may repeat each other."
        }
      ]
    },
    {
      "id": "concepts/count",
      "blocks": [
        {
          "kind": "heading",
          "text": "4. Derive the planar mobility count"
        },
        {
          "kind": "paragraph",
          "text": "Let n be the total number of rigid links, including the frame. Each of the n−1 moving bodies begins with three planar coordinates. Before imposing joints, the number of available coordinates is 3(n−1)."
        },
        {
          "kind": "paragraph",
          "text": "Let j₁ be the number of equivalent binary one-freedom pairs: every binary revolute or prismatic pair contributes one; a common pin joining k bodies contributes k−1. Let j₂ be the number of maintained smooth binary contacts imposing one regular normal restriction. Then the nominal number of restrictions is"
        },
        {
          "kind": "formula",
          "text": "Cnom = 2j₁ + j₂"
        },
        {
          "kind": "paragraph",
          "text": "Subtracting the restrictions gives the signed planar Kutzbach count:"
        },
        {
          "kind": "formula",
          "text": "Mnom = 3(n − 1) − 2j₁ − j₂"
        },
        {
          "kind": "paragraph",
          "text": "All these quantities are dimensionless counts. This is the general form of the count used here; the one-mobility, one-freedom-pair-only Grübler specialization is obtained by setting Mnom=1 and j₂=0, giving"
        },
        {
          "kind": "formula",
          "text": "3n − 2j₁ − 4 = 0"
        },
        {
          "kind": "paragraph",
          "text": "It is not another rule that can prove a linkage fits together."
        },
        {
          "kind": "paragraph",
          "text": "Use this sequence on paper:"
        },
        {
          "kind": "list",
          "ordered": true,
          "items": [
            "Identify and count the frame and every rigid moving body.",
            "Mark physical revolute and prismatic locations and expand each common pin.",
            "Count the maintained smooth contacts separately.",
            "Substitute in the equation, preserve the sign, and state what assumptions are needed to interpret the result."
          ]
        },
        {
          "kind": "paragraph",
          "text": "For the four-link loop, n=4 and four binary pins give j₁=4, j₂=0. Three moving links begin with nine coordinates. Eight nominal restrictions leave Mnom=9−8=1. Under the independent-constraint and feasible-assembly conditions, one independent local configuration coordinate remains. This does not tell us which link is a suitable input or whether any link can make a complete revolution. The next lesson studies actual four-bar geometry."
        }
      ]
    },
    {
      "id": "concepts/limits",
      "blocks": [
        {
          "kind": "heading",
          "text": "5. When the subtraction is not enough"
        },
        {
          "kind": "paragraph",
          "text": "A count is a useful starting point, not a proof of the existence of motion. First ask whether the bodies are connected to the frame. Then ask whether the joints can be satisfied simultaneously, and whether their restrictions are independent."
        },
        {
          "kind": "paragraph",
          "text": "Repeated restrictions. Imagine a rigid block in two perfectly compatible parallel guides. One ideal guide fixes its transverse offset and orientation. If the second guide repeats both restrictions, it does not remove two more independent freedoms. The subtraction gives a negative nominal number, but the block can still slide."
        },
        {
          "kind": "paragraph",
          "text": "Conflicting restrictions. If one guide requires the same reference coordinate to be zero and the other requires it to be 10 mm, the two conditions cannot be satisfied together. This is not zero mobility; there is no assembly satisfying the assumptions."
        },
        {
          "kind": "paragraph",
          "text": "A detached part. Trace a path from each body through its physical joints to the frame. A separate body, or a pair of bodies joined only to each other, does not form part of the same grounded mechanism. The combined drawing is not a supported single-assembly count. Do not give the detached body an invented connection."
        },
        {
          "kind": "paragraph",
          "text": "A singular configuration. Place two rigid rods between fixed pivots and meet their free ends. If the sum of the rod lengths equals the pivot separation, the rods are straight. A first-order calculation can suggest a vertical velocity at their meeting point, but any nonzero finite sideways movement would require changing a rigid length. The first-order algebraic freedom and finite motion are different."
        },
        {
          "kind": "figure",
          "file": "m02-d04-tangent-solution.svg",
          "text": "Straight triangle with a dashed instantaneous direction, explicitly not finite displacement."
        },
        {
          "kind": "paragraph",
          "text": "A positive count equals local freedom only for a feasible assembly with independent restrictions at a regular configuration. A zero count is not proof about static determinacy, and a negative count is not negative physical freedom. Neither the number of motors nor the choice of input follows from the subtraction alone."
        },
        {
          "kind": "heading",
          "text": "Optional advanced explanation: why rank matters"
        },
        {
          "kind": "paragraph",
          "text": "Let q collect the 3(n−1) moving-body coordinates. Smooth bilateral constraints are written F(q)=0. Differentiation gives J(q) q̇=0, where J is the matrix of constraint differentials. At a feasible pose, the nullity"
        },
        {
          "kind": "formula",
          "text": "dI = 3(n − 1) − rank(J)"
        },
        {
          "kind": "paragraph",
          "text": "is the dimension of the linearized velocity space. If rank is constant in an open neighborhood of the pose (or a regular configuration manifold with the same tangent space has independently been established), this is also the local configuration dimension. At a singular pose a nonzero null direction need not be a realizable finite motion. If the counted constraints have full row rank at a feasible pose, Mnom gives that local dimension. In general,"
        },
        {
          "kind": "formula",
          "text": "dI − Mnom = Cnom − rank(J) ≥ 0"
        },
        {
          "kind": "paragraph",
          "text": "The right side counts differential redundancy; it is not a universal finite-mobility correction."
        },
        {
          "kind": "paragraph",
          "text": "For the compatible-guide case, q=(x,y,θ). The two ideal guides both impose y=0, θ=0. The derivative rows (0,1,0) and (0,0,1) are repeated. Rank is 2, leaving one local finite freedom, x. If one offset becomes 0.01 m instead, the equations y=0 and y=0.01 m have no common solution. The same nominal count cannot distinguish these two situations."
        },
        {
          "kind": "paragraph",
          "text": "For the triangle examples let A=(0,0), B=(d,0), C=(X,Y), with all positions in metres. Positive angular velocity is counterclockwise. The fixed pivots have zero translational velocity. Equal velocities at C imply"
        },
        {
          "kind": "formula",
          "text": "−YωA + YωB = 0; XωA + (d − X)ωB = 0"
        },
        {
          "kind": "paragraph",
          "text": "The determinant is −dY (m²). In the full six-rate system, four fixed-pivot rows plus these two rows give rank 6 if Y is nonzero and rank 5 for the specified straight triangles. A nonzero instantaneous direction at the straight pose does not by itself integrate into a motion."
        },
        {
          "kind": "paragraph",
          "text": "The exact finite test uses the moving lengths a and b:"
        },
        {
          "kind": "formula",
          "text": "X² + Y² = a²; (X − d)² + Y² = b²"
        },
        {
          "kind": "paragraph",
          "text": "Subtract to obtain X=(d²+a²−b²)/(2d), then Y²=a²−X². In the regular example d=2 m, a=b=√2 m: X=1 m, Y=±1 m. These are two discrete configurations, each locally immobile. In the straight equal-length example d=2 m, a=b=1 m: X=1 m, Y=0 only. The unequal straight example d=3 m, a=1 m, b=2 m similarly gives X=1 m, Y=0 only. In both straight cases the linearized nullity is one and the finite local freedom is zero. You need not compute matrices to answer the core questions."
        }
      ]
    }
  ],
  "summary": [
    {
      "kind": "paragraph",
      "text": "Use a simple counting routine whenever you meet a new planar linkage. Start with the frame and trace each rigid body. Mark physical joints before expanding shared pins. Keep one-freedom pairs separate from maintained smooth contacts. Calculate the signed count, then explain the conditions needed to interpret it."
    },
    {
      "kind": "table",
      "rows": [
        [
          "Quantity or rule",
          "Meaning"
        ],
        [
          "3(n−1)",
          "Available planar coordinates after fixing one of n links"
        ],
        [
          "j₁",
          "Equivalent one-freedom pairs: revolute and prismatic"
        ],
        [
          "j₂",
          "Maintained smooth contacts imposing one regular normal restriction each"
        ],
        [
          "k−1",
          "Binary revolute equivalents for one pin joining k distinct links"
        ],
        [
          "Cnom=2j₁+j₂",
          "Nominal scalar constraints"
        ],
        [
          "Mnom=3(n−1)−2j₁−j₂",
          "Signed nominal planar mobility"
        ],
        [
          "3n−2j₁−4=0",
          "Special case: one nominal freedom, j₂=0"
        ]
      ]
    },
    {
      "kind": "paragraph",
      "text": "If a member has no path to the frame, the combined sketch is not a single grounded assembly. If restrictions conflict, there is no feasible configuration. If they repeat, the actual freedom may exceed the nominal count. At a singular pose the linearized freedom may not extend to finite motion. Do not equate nominal zero with static determinacy, negative nominal count with negative physical freedom, or nominal one with a particular motor or full rotation."
    },
    {
      "kind": "paragraph",
      "text": "The next topic, Four-bar chain and inversions, examines how the actual lengths and choice of fixed link determine the possible motion of a four-bar. Check the course catalogue for availability. You should now be able to approach an unfamiliar sketch by asking: what are the bodies, where are the connections, and what do those connections really restrain?"
    }
  ],
  "experiment": [
    {
      "kind": "paragraph",
      "text": "The investigations use fixed ideal mechanism sketches rather than a time simulation. Start with the stated arrangement, make a prediction, inspect the result, and record what the comparison teaches you. A wrong prediction is a useful starting point: retain it, revise the observation after checking, and explain the correction. No physical speed, force or measured displacement is involved."
    }
  ],
  "explore": [
    {
      "kind": "heading",
      "text": "Explore independently"
    },
    {
      "kind": "paragraph",
      "text": "Choose one of the available study arrangements. Inspect the physical joint locations, switch to equivalent connections, and compare valid results side by side where useful. Compare the four-link loop and five-link loop, or the two triangle arrangements with the same topology but different geometry. Try the fixed-frame-only case. Explain why a zero count there does not describe a moving mechanism. An arrangement that cannot be assembled has no valid mobility result to save. The practice and assessment sketches are reserved for independent reasoning until you answer correctly or choose to study their solutions. You may study them at any time, knowing that opening the answer will make subsequent attempts assisted."
    },
    {
      "kind": "paragraph",
      "text": "Record a prediction, your observation and a one-sentence physical explanation. The goal is not to obtain a particular number of motions, but to justify the count and identify what the count cannot establish."
    }
  ],
  "worked": [
    {
      "kind": "heading",
      "text": "Worked examples"
    },
    {
      "kind": "paragraph",
      "text": "Read the question and sketch first. Then open each worked step in order. Notice how each solution starts from the bodies, passes through the joint inventory, and ends with a conditional physical interpretation. The counts are dimensionless."
    }
  ],
  "practice": [
    {
      "kind": "heading",
      "text": "Practice problems"
    },
    {
      "kind": "paragraph",
      "text": "Work these without the solution. Use a hint when needed, correct your answer and try again. Opening the arrangement in the experiment may expose the answer; choose to reveal only when you are ready."
    }
  ],
  "assessment": [
    {
      "kind": "paragraph",
      "text": "Answer one question at a time. Select bodies or joint locations in the sketch or its equivalent text list. Enter exact integer values and choose the relevant reason for each question. All requested parts must be correct. A hint helps with the method but does not show the answer. You may retry without penalty. If you reveal a solution before answering correctly, your subsequent work on that question is assisted. Use a different, previously unseen reserve question to demonstrate independent understanding. This is a self-study check, not a secure examination."
    }
  ],
  "reserve": [
    {
      "kind": "heading",
      "text": "Reserve questions"
    },
    {
      "kind": "paragraph",
      "text": "Use the corresponding question below when you have studied a primary solution without completing it independently. These are different sketches or reasoning examples addressing the same objectives."
    }
  ]
});
export const problems:readonly Problem[]=immutableJson([
  {
    "id": "M02-P001",
    "caseId": "M02-F01",
    "kind": "worked-not-scored",
    "objective": "LO1",
    "title": "Four-link loop",
    "question": "Count the links including ground and calculate nominal planar mobility. How many independent local configuration coordinates would this suggest in a regular feasible assembly?",
    "figure": "m02-f01.svg",
    "alt": "Hatched member K joins supports A and M. R connects A and C, V connects C and F, D connects F and M. Circles mark pins.",
    "fields": [],
    "hints": [
      [
        {
          "kind": "paragraph",
          "text": "Find the rigid frame first."
        }
      ],
      [
        {
          "kind": "paragraph",
          "text": "Count the binary turning locations, then subtract their restrictions."
        }
      ]
    ],
    "feedback": [
      {
        "kind": "paragraph",
        "text": "Start with the frame, then mark one physical pin at a time."
      }
    ],
    "solution": [
      {
        "kind": "paragraph",
        "text": "Solution — Four-link loop"
      },
      {
        "kind": "paragraph",
        "text": "1. The hatched base K is one link and the three moving bars are separate links: n=4. The four circles mark separate binary pins, so j₁=4 and j₂=0."
      },
      {
        "kind": "paragraph",
        "text": "2. Start with 3(4−1)=9 coordinates. The four pins impose 2×4=8 nominal restrictions."
      },
      {
        "kind": "paragraph",
        "text": "3. Mnom=9−8=1. The dimensionless result is one independent local configuration coordinate in a regular feasible assembly with independent constraints. It does not prove any particular bar can rotate completely."
      }
    ],
    "reserve": false
  },
  {
    "id": "M02-P002",
    "caseId": "M02-F03",
    "kind": "worked-not-scored",
    "objective": "LO2",
    "title": "Shared-pin linkage",
    "question": "Two ground-pivoted bars and a third arm share a pin. Find physical and equivalent joint counts and nominal mobility.",
    "figure": "m02-f03.svg",
    "alt": "Hatched K connects A and C. R joins A and F, V joins C and F, D extends from F to its unpinned end.",
    "fields": [],
    "hints": [
      [
        {
          "kind": "paragraph",
          "text": "Separate the physical pin locations from their equivalent pairs."
        }
      ],
      [
        {
          "kind": "paragraph",
          "text": "Choose a reference member at the common pin; the other pins each contribute one."
        }
      ]
    ],
    "feedback": [
      {
        "kind": "paragraph",
        "text": "Separate the common physical pin from the equivalent count."
      }
    ],
    "solution": [
      {
        "kind": "paragraph",
        "text": "Solution — Shared-pin linkage"
      },
      {
        "kind": "paragraph",
        "text": "1. K and the three moving arms are separate bodies, n=4. There are two ordinary binary pins and one common pin F; the physical count is 3."
      },
      {
        "kind": "paragraph",
        "text": "2. The shared pin joins three members, giving 3−1=2 equivalents. Hence j₁=1+1+2=4, j₂=0."
      },
      {
        "kind": "paragraph",
        "text": "3. Mnom=3(4−1)−2(4)=9−8=1. In a regular assembled triangle with the free arm attached at F, the free arm can pivot while a triangle side need not be a suitable input. The count is conditional."
      }
    ],
    "reserve": false
  },
  {
    "id": "M02-P003",
    "caseId": "M02-F06",
    "kind": "worked-not-scored",
    "objective": "LO3",
    "title": "Disk and guide",
    "question": "A disk is held in smooth contact with a straight guide. Find nominal mobility if sliding is permitted.",
    "figure": "m02-f06.svg",
    "alt": "Disk R touches hatched guide K at contact A. Arrows show tangential slide and spin in the maintained-contact idealization.",
    "fields": [],
    "hints": [
      [
        {
          "kind": "paragraph",
          "text": "Ask whether the disk may slip along the guide."
        }
      ],
      [
        {
          "kind": "paragraph",
          "text": "Count the one normal restriction, not an extra rolling condition."
        }
      ]
    ],
    "feedback": [
      {
        "kind": "paragraph",
        "text": "Ask whether the disk is constrained to roll without slipping."
      }
    ],
    "solution": [
      {
        "kind": "paragraph",
        "text": "Solution — Disk and guide"
      },
      {
        "kind": "paragraph",
        "text": "1. Count the fixed guide and disk as separate bodies, n=2. A maintained smooth contact is not a pin or a prismatic pair, so j₁=0, j₂=1."
      },
      {
        "kind": "paragraph",
        "text": "2. The disk starts with three coordinates. The maintained contact removes one nominal normal coordinate."
      },
      {
        "kind": "paragraph",
        "text": "3. Mnom=3(2−1)−1=2. The disk can translate along the straight guide and rotate about its centre; no rolling-without-slip condition was imposed."
      }
    ],
    "reserve": false
  },
  {
    "id": "M02-P004",
    "caseId": "M02-F07",
    "kind": "worked-not-scored",
    "objective": "LO4",
    "title": "Double guide",
    "question": "A block has two perfectly compatible parallel prismatic guides attached to the same frame. Compare the count with actual freedom.",
    "figure": "m02-f07.svg",
    "alt": "A rigid block R has two distinct prismatic guide stations A and C attached to hatched frame K. Both require the same reference offset and orientation.",
    "fields": [],
    "hints": [
      [
        {
          "kind": "paragraph",
          "text": "Write the conditions imposed by each guide."
        }
      ],
      [
        {
          "kind": "paragraph",
          "text": "If two conditions are identical, count their independent content, not just the number of equations."
        }
      ]
    ],
    "feedback": [
      {
        "kind": "paragraph",
        "text": "Write both sets of guide conditions and look for repeated equations."
      }
    ],
    "solution": [
      {
        "kind": "paragraph",
        "text": "Solution — Double guide"
      },
      {
        "kind": "paragraph",
        "text": "1. The block and the frame give n=2. Both physical guides are prismatic; j₁=2, j₂=0."
      },
      {
        "kind": "paragraph",
        "text": "2. The formal count is Mnom=3(2−1)−2(2)=−1. Each guide prescribes the same transverse coordinate and orientation, y=0 and θ=0."
      },
      {
        "kind": "paragraph",
        "text": "3. Only two independent restrictions remain. x is free, giving one actual finite local freedom. The negative nominal number is not negative physical motion."
      }
    ],
    "reserve": false
  },
  {
    "id": "M02-P005",
    "caseId": "M02-F21",
    "kind": "practice",
    "objective": "LO1",
    "title": "Open chain",
    "question": "Inspect the open-chain sketch. Find n, physical joint count, j₁, j₂ and nominal mobility. When would this count equal local mobility?",
    "figure": "m02-f21.svg",
    "alt": "Hatched K meets R at pin A. R houses a sliding member V at guide C; V meets D at F; D meets T at M.",
    "fields": [
      {
        "key": "n",
        "label": "Total rigid links, n",
        "kind": "integer"
      },
      {
        "key": "physicalJoints",
        "label": "Physical joint locations",
        "kind": "integer"
      },
      {
        "key": "j1",
        "label": "One-freedom pairs, j₁",
        "kind": "integer"
      },
      {
        "key": "j2",
        "label": "Two-freedom pairs, j₂",
        "kind": "integer"
      },
      {
        "key": "Mnom",
        "label": "Signed nominal mobility",
        "kind": "integer"
      },
      {
        "key": "reason",
        "label": "Choose the explanation",
        "kind": "reason",
        "reason": "feasible-regular-independent",
        "options": [
          {
            "id": "independent",
            "text": "The assembly is feasible and the counted restrictions are independent at the configuration."
          },
          {
            "id": "count-alone",
            "text": "The nominal count establishes physical mobility even if the links cannot be assembled."
          }
        ]
      }
    ],
    "hints": [
      [
        {
          "kind": "paragraph",
          "text": "Start with the fixed frame and trace the chain."
        }
      ],
      [
        {
          "kind": "paragraph",
          "text": "Count each turning or sliding connection once, then subtract nominal restrictions from three coordinates per moving link."
        }
      ]
    ],
    "feedback": [
      {
        "kind": "paragraph",
        "text": "Trace each rigid outline, including the fixed frame; classify the slider before counting restrictions."
      }
    ],
    "solution": [
      {
        "kind": "paragraph",
        "text": "Solution — Open chain"
      },
      {
        "kind": "list",
        "ordered": true,
        "items": [
          "The fixed frame and the moving bodies in the sketch give n=5. Mark four physical locations: three R and one P.",
          "Each is a binary one-freedom pair. Thus j₁=4, j₂=0 and the initial coordinate count is 3(5−1)=12.",
          "Mnom=12−8=4. Four nominal freedoms are consistent with an open chain of four moving bodies. This equals local mobility only for a feasible assembly with independent restrictions."
        ]
      }
    ],
    "reserve": false
  },
  {
    "id": "M02-P006",
    "caseId": "M02-F22",
    "kind": "practice",
    "objective": "LO2",
    "title": "Common-pin linkage",
    "question": "Inspect the common-pin linkage. Find physical joint count, binary-equivalent count at the shared pin, total j₁ and nominal mobility. Choose the correct common-pin rule.",
    "figure": "m02-f22.svg",
    "alt": "Hatched K, R, V and D meet at A. D meets T at C.",
    "fields": [
      {
        "key": "physicalJoints",
        "label": "Physical joint locations",
        "kind": "integer"
      },
      {
        "key": "commonEquivalent",
        "label": "Binary equivalents at the common pin",
        "kind": "integer"
      },
      {
        "key": "j1",
        "label": "One-freedom pairs, j₁",
        "kind": "integer"
      },
      {
        "key": "Mnom",
        "label": "Signed nominal mobility",
        "kind": "integer"
      },
      {
        "key": "reason",
        "label": "Choose the explanation",
        "kind": "reason",
        "reason": "common-pin-star",
        "options": [
          {
            "id": "all-pairs",
            "text": "Count every possible pair of members as an independent pair."
          },
          {
            "id": "star",
            "text": "Choose one reference member and count a binary equivalent for each other member."
          },
          {
            "id": "one-pin",
            "text": "One physical pin always counts as one binary pair."
          }
        ]
      }
    ],
    "hints": [
      [
        {
          "kind": "paragraph",
          "text": "Look at the common pin."
        }
      ],
      [
        {
          "kind": "paragraph",
          "text": "Choose a reference member; connect each other member to it once and count the distal pin separately."
        }
      ]
    ],
    "feedback": [
      {
        "kind": "paragraph",
        "text": "Identify the shared location, choose a reference member and count the other connections separately."
      }
    ],
    "solution": [
      {
        "kind": "paragraph",
        "text": "Solution — Common-pin linkage"
      },
      {
        "kind": "list",
        "ordered": true,
        "items": [
          "There are five bodies including ground and two distinct physical pin locations. At the common pin four members share the centre.",
          "The shared pin contributes 4−1=3 binary equivalents; the distal pin contributes one. Hence j₁=4 and j₂=0.",
          "Mnom=3(5−1)−2(4)=4. The count uses one reference member with one connection to each other member, not all pair combinations."
        ]
      }
    ],
    "reserve": false
  },
  {
    "id": "M02-P007",
    "caseId": "M02-F16",
    "kind": "practice",
    "objective": "LO3",
    "title": "Arm and disk",
    "question": "A pivoted arm carries a disk on a pin; the disk stays in smooth contact with a guide on the frame. Find n, j₁, j₂ and nominal mobility. Choose the contact assumption and the condition under which the nominal count equals local mobility.",
    "figure": "m02-f16.svg",
    "alt": "Hatched K supports arm R at pin A. R reaches the centre of disk V at pin C; disk V meets the guide at contact F.",
    "fields": [
      {
        "key": "n",
        "label": "Total rigid links, n",
        "kind": "integer"
      },
      {
        "key": "j1",
        "label": "One-freedom pairs, j₁",
        "kind": "integer"
      },
      {
        "key": "j2",
        "label": "Two-freedom pairs, j₂",
        "kind": "integer"
      },
      {
        "key": "Mnom",
        "label": "Signed nominal mobility",
        "kind": "integer"
      },
      {
        "key": "contactReason",
        "label": "Choose the contact assumption",
        "kind": "reason",
        "reason": "maintained-normal-only",
        "options": [
          {
            "id": "no-slip",
            "text": "The contact requires rolling without slip."
          },
          {
            "id": "normal-only",
            "text": "Maintained contact restrains normal relative motion only; no no-slip condition is imposed."
          }
        ]
      },
      {
        "key": "interpretation",
        "label": "When does the count equal local mobility?",
        "kind": "reason",
        "reason": "feasible-regular-independent",
        "options": [
          {
            "id": "independent",
            "text": "The assembly is feasible and the counted restrictions are independent at the configuration."
          },
          {
            "id": "count-alone",
            "text": "The nominal count establishes physical mobility even if the links cannot be assembled."
          }
        ]
      }
    ],
    "hints": [
      [
        {
          "kind": "paragraph",
          "text": "Count the disk separately from the arm."
        }
      ],
      [
        {
          "kind": "paragraph",
          "text": "Ask what the maintained contact, pin and guide prevent. Use the count before drawing a conclusion about motion."
        }
      ]
    ],
    "feedback": [
      {
        "kind": "paragraph",
        "text": "The disk is a separate rigid body. Distinguish its pin from the contact at the guide."
      }
    ],
    "solution": [
      {
        "kind": "paragraph",
        "text": "Solution — Arm and disk"
      },
      {
        "kind": "list",
        "ordered": true,
        "items": [
          "Identify the fixed frame, arm and disk: n=3. The frame-arm and arm-disk pins give j₁=2. The maintained disk-guide contact gives j₂=1.",
          "Available coordinates=3(3−1)=6; nominal restrictions=2(2)+1=5.",
          "Mnom=6−5=1. Contact is maintained normal-only, not rolling without slip. For a feasible configuration with independent constraints this equals local mobility; the unscaled sketch does not prove regularity at every possible pose."
        ]
      }
    ],
    "reserve": false
  },
  {
    "id": "M02-P008",
    "caseId": "M02-F23",
    "kind": "practice",
    "objective": "LO4",
    "title": "Two rods",
    "question": "Rigid bars of lengths 1 m and 2 m join fixed pivots 3 m apart and meet at C. Find nominal mobility. A first-order velocity calculation permits a direction at C. How many finite local freedoms exist, and why?",
    "figure": "m02-f23.svg",
    "alt": "Fixed pivots A=(0,0), B=(3,0), meeting pin C=(1,0) metres. Moving bars have lengths 1 and 2 metres.",
    "fields": [
      {
        "key": "Mnom",
        "label": "Signed nominal mobility",
        "kind": "integer"
      },
      {
        "key": "finiteDOF",
        "label": "Finite local freedoms",
        "kind": "integer"
      },
      {
        "key": "reason",
        "label": "Choose the explanation",
        "kind": "reason",
        "reason": "singular-tangent-not-finite",
        "options": [
          {
            "id": "singular",
            "text": "A first-order direction at an isolated feasible configuration does not establish finite movement."
          },
          {
            "id": "tangent-motion",
            "text": "A nonzero first-order direction always proves finite movement."
          }
        ]
      }
    ],
    "hints": [
      [
        {
          "kind": "paragraph",
          "text": "Draw a circle about each fixed pivot with radius equal to its bar length."
        }
      ],
      [
        {
          "kind": "paragraph",
          "text": "Compare the sum of the radii with the pivot spacing. Can their common point move to another position?"
        }
      ]
    ],
    "feedback": [
      {
        "kind": "paragraph",
        "text": "Use the fixed pivots as circle centres; distinguish first-order direction from finite displacement."
      }
    ],
    "solution": [
      {
        "kind": "paragraph",
        "text": "Solution — Two rods"
      },
      {
        "kind": "list",
        "ordered": true,
        "items": [
          "The two bars and fixed frame give n=3, with three binary pins: j₁=3, j₂=0. Mnom=3(3−1)−2(3)=0.",
          "The meeting point C=(X,Y) must be 1 m from A=(0,0) and 2 m from B=(3,0). Using metre-valued coordinates, X²+Y²=1 and (X−3)²+Y²=4. Subtract to get −6X+9=3, hence X=1 and Y=0.",
          "The two circles touch externally at a single point. Finite local freedom is 0. A linearized direction is not a finite displacement. The optional rank proof gives instantaneous nullity 1, but no rank calculation is required."
        ]
      },
      {
        "kind": "figure",
        "file": "m02-d04-circle-solution.svg",
        "text": "Exact circle-intersection explanation of the two rods."
      }
    ],
    "reserve": false
  },
  {
    "id": "M02-P009",
    "caseId": "M02-F08",
    "kind": "assessment",
    "objective": "LO1",
    "title": "Linkage question",
    "question": "Inspect the linkage sketch. Select the fixed frame and every physical joint. Count the bodies and physical joints, and decide whether a kinematic chain must contain a closed loop.",
    "figure": "m02-f08.svg",
    "alt": "Hatched K meets R at A; R meets V at C; V has an unpinned end.",
    "fields": [
      {
        "key": "ground",
        "label": "Fixed frame",
        "kind": "body"
      },
      {
        "key": "physicalJointSelection",
        "label": "Physical joint locations",
        "kind": "joints"
      },
      {
        "key": "n",
        "label": "Total rigid links, n",
        "kind": "integer"
      },
      {
        "key": "physicalJoints",
        "label": "Physical joint locations",
        "kind": "integer"
      },
      {
        "key": "reason",
        "label": "Choose the explanation",
        "kind": "reason",
        "reason": "open-chain-valid",
        "options": [
          {
            "id": "closed-only",
            "text": "A chain must return to the fixed frame."
          },
          {
            "id": "open-valid",
            "text": "A kinematic chain may be open or closed."
          }
        ]
      }
    ],
    "hints": [
      [
        {
          "kind": "paragraph",
          "text": "Trace each connection from the fixed support."
        }
      ],
      [
        {
          "kind": "paragraph",
          "text": "Count marked joint locations; must the last link return to the frame?"
        }
      ]
    ],
    "feedback": [
      {
        "kind": "paragraph",
        "text": "Trace the actual connections and include the fixed support once. Do not add a joint at an unpinned end."
      }
    ],
    "solution": [
      {
        "kind": "paragraph",
        "text": "Solution — Linkage question"
      },
      {
        "kind": "list",
        "ordered": true,
        "items": [
          "Select K, the hatched frame, and pins A and C. There are three bodies and two physical joint locations.",
          "The unpinned end is allowed: an open chain is a kinematic chain. A joint is a physical connection, not simply the end of a drawn bar.",
          "Answer: n=3, physical joints=2; ground K, pins A and C; a chain may be open or closed."
        ]
      }
    ],
    "reserve": false
  },
  {
    "id": "M02-P010",
    "caseId": "M02-F09",
    "kind": "assessment",
    "objective": "LO2",
    "title": "Linkage question",
    "question": "From the sketch, find n, physical joint count, j₁ and nominal mobility. Select the common pin, state its binary-equivalent count, and choose the rule.",
    "figure": "m02-f09.svg",
    "alt": "Hatched K joins A and S; R joins A and C; V joins C and F; D joins C and M; T joins F and P; rigid plate H joins M, P and S.",
    "fields": [
      {
        "key": "commonJoint",
        "label": "Common physical pin",
        "kind": "joint"
      },
      {
        "key": "commonEquivalent",
        "label": "Binary equivalents at the common pin",
        "kind": "integer"
      },
      {
        "key": "n",
        "label": "Total rigid links, n",
        "kind": "integer"
      },
      {
        "key": "physicalJoints",
        "label": "Physical joint locations",
        "kind": "integer"
      },
      {
        "key": "j1",
        "label": "One-freedom pairs, j₁",
        "kind": "integer"
      },
      {
        "key": "Mnom",
        "label": "Signed nominal mobility",
        "kind": "integer"
      },
      {
        "key": "reason",
        "label": "Choose the explanation",
        "kind": "reason",
        "reason": "common-pin-star",
        "options": [
          {
            "id": "all-pairs",
            "text": "Count every possible pair of members as an independent pair."
          },
          {
            "id": "star",
            "text": "Choose one reference member and count a binary equivalent for each other member."
          },
          {
            "id": "one-pin",
            "text": "One physical pin always counts as one binary pair."
          }
        ]
      }
    ],
    "hints": [
      [
        {
          "kind": "paragraph",
          "text": "Find a pin with more than two members."
        }
      ],
      [
        {
          "kind": "paragraph",
          "text": "Choose a reference member and count the connections to others, then the other pins."
        }
      ]
    ],
    "feedback": [
      {
        "kind": "paragraph",
        "text": "Count physical locations before expanding the shared pin. Check for repeated centre equalities."
      }
    ],
    "solution": [
      {
        "kind": "paragraph",
        "text": "Solution — Linkage question"
      },
      {
        "kind": "list",
        "ordered": true,
        "items": [
          "The fixed frame and five moving bodies give n=6. Six circles mark the physical pin locations. At C, three distinct bodies share the same pin.",
          "The shared pin contributes two binary equivalents, and the five other pins each contribute one. j₁=2+5=7, j₂=0.",
          "Mnom=3(6−1)−2(7)=15−14=1. The common pin is C. A chosen reference member gives one equivalent connection to every other member; the count alone does not establish geometry."
        ]
      }
    ],
    "reserve": false
  },
  {
    "id": "M02-P011",
    "caseId": "M02-F13",
    "kind": "assessment",
    "objective": "LO3",
    "title": "Cam and follower",
    "question": "A pivoted cam and a translating follower remain in smooth contact. List n, j₁, j₂ and calculate nominal mobility. Choose the contact assumption and the condition under which the nominal count equals local mobility.",
    "figure": "m02-f13.svg",
    "alt": "Hatched K supports cam R at pin A and follower V in horizontal guide C. Cam and follower meet at contact F; smooth contact is maintained.",
    "fields": [
      {
        "key": "n",
        "label": "Total rigid links, n",
        "kind": "integer"
      },
      {
        "key": "j1",
        "label": "One-freedom pairs, j₁",
        "kind": "integer"
      },
      {
        "key": "j2",
        "label": "Two-freedom pairs, j₂",
        "kind": "integer"
      },
      {
        "key": "Mnom",
        "label": "Signed nominal mobility",
        "kind": "integer"
      },
      {
        "key": "contactReason",
        "label": "Choose the contact assumption",
        "kind": "reason",
        "reason": "maintained-normal-only",
        "options": [
          {
            "id": "no-slip",
            "text": "The contact requires rolling without slip."
          },
          {
            "id": "normal-only",
            "text": "Maintained contact restrains normal relative motion only; no no-slip condition is imposed."
          }
        ]
      },
      {
        "key": "interpretation",
        "label": "When does the count equal local mobility?",
        "kind": "reason",
        "reason": "feasible-regular-independent",
        "options": [
          {
            "id": "independent",
            "text": "The assembly is feasible and the counted restrictions are independent at the configuration."
          },
          {
            "id": "count-alone",
            "text": "The nominal count establishes physical mobility even if the links cannot be assembled."
          }
        ]
      }
    ],
    "hints": [
      [
        {
          "kind": "paragraph",
          "text": "Separate turning, sliding and smooth-contact restrictions."
        }
      ],
      [
        {
          "kind": "paragraph",
          "text": "Recall the assumptions needed to interpret a count as local mobility."
        }
      ]
    ],
    "feedback": [
      {
        "kind": "paragraph",
        "text": "Distinguish the follower guide from the smooth contact; then review the conditions required by the count."
      }
    ],
    "solution": [
      {
        "kind": "paragraph",
        "text": "Solution — Cam and follower"
      },
      {
        "kind": "list",
        "ordered": true,
        "items": [
          "Count the frame, pivoted cam and translating follower: n=3. The pivot and slider are one-freedom pairs, j₁=2; the maintained contact gives j₂=1.",
          "Available coordinates=6, nominal restrictions=2(2)+1=5. Mnom=6−5=1.",
          "Only normal relative motion is restricted by maintained smooth contact. The count equals local mobility when the assembly exists and restrictions are independent; no cam profile or force calculation is implied."
        ]
      }
    ],
    "reserve": false
  },
  {
    "id": "M02-P012",
    "caseId": "M02-F12",
    "kind": "assessment",
    "objective": "LO4",
    "title": "Assembly question",
    "question": "Trace the connections in the sketch. Select the bodies reachable from the fixed frame and decide whether the whole drawing is one grounded mechanism. For three different hypothetical assemblies: (a) an added restriction repeats a previous one and the nominal count is negative — must motion cease? (b) two conditions require one position coordinate to equal 2 mm and 5 mm at once — does an assembly exist? (c) a velocity equation permits a direction at an isolated feasible pose — must finite motion exist?",
    "figure": "m02-f12.svg",
    "alt": "Hatched K and R meet at A. V is drawn elsewhere without a marked joint.",
    "fields": [
      {
        "key": "reachableBodies",
        "label": "Bodies reachable from the frame",
        "kind": "bodies"
      },
      {
        "key": "groundReason",
        "label": "Does the drawing form one grounded mechanism?",
        "kind": "reason",
        "reason": "disconnected-from-ground",
        "options": [
          {
            "id": "internal-joint",
            "text": "A joint between detached bodies makes them part of the grounded mechanism."
          },
          {
            "id": "ground-path",
            "text": "Every member of the supported grounded assembly must have a path through joints to the frame."
          }
        ]
      },
      {
        "key": "redundancyReason",
        "label": "What follows from repeated restrictions?",
        "kind": "reason",
        "reason": "repeated-constraints",
        "options": [
          {
            "id": "repeat",
            "text": "Repeated restrictions need not remove another independent freedom."
          },
          {
            "id": "every-independent",
            "text": "Every additional physical restriction necessarily removes another independent freedom."
          }
        ]
      },
      {
        "key": "feasibilityReason",
        "label": "Can the conflicting offsets be satisfied?",
        "kind": "reason",
        "reason": "incompatible-offsets",
        "options": [
          {
            "id": "count-proves-assembly",
            "text": "The count proves assembly, even when two fixed values conflict."
          },
          {
            "id": "conflict",
            "text": "One coordinate cannot satisfy two different fixed values simultaneously."
          }
        ]
      },
      {
        "key": "singularityReason",
        "label": "Does the instantaneous direction establish finite motion?",
        "kind": "reason",
        "reason": "singular-tangent-not-finite",
        "options": [
          {
            "id": "singular",
            "text": "A first-order direction at an isolated feasible configuration does not establish finite movement."
          },
          {
            "id": "tangent-motion",
            "text": "A nonzero first-order direction always proves finite movement."
          }
        ]
      }
    ],
    "hints": [
      [
        {
          "kind": "paragraph",
          "text": "Trace a route through joints from the frame."
        }
      ],
      [
        {
          "kind": "paragraph",
          "text": "For each separate example ask whether the restrictions can be satisfied, whether they repeat and whether a velocity direction establishes finite displacement."
        }
      ]
    ],
    "feedback": [
      {
        "kind": "paragraph",
        "text": "Follow joint paths from the frame. Test feasibility, repetition and finite motion as separate questions."
      }
    ],
    "solution": [
      {
        "kind": "paragraph",
        "text": "Solution — Assembly question"
      },
      {
        "kind": "list",
        "ordered": true,
        "items": [
          "Starting at K, pin A leads to R. V has no marked joint to the frame or R. Select K and R; the whole sketch cannot be counted as one supported grounded assembly.",
          "Repeated restrictions may leave a freedom, so a negative nominal count does not prove that motion ceases. Requiring 2 mm and 5 mm for the same coordinate gives a 3 mm discrepancy and no solution.",
          "A first-order direction at an isolated feasible pose cannot establish finite motion. The four reasons concern grounded connectivity, redundant restrictions, incompatible positions and singular finite immobility, separately. No nominal mobility value is reported for the combined detached assembly."
        ]
      }
    ],
    "reserve": false
  },
  {
    "id": "M02-P013",
    "caseId": "M02-F17",
    "kind": "assessment",
    "objective": "LO1",
    "title": "Linkage question",
    "question": "Inspect this different linkage sketch. Select the fixed frame and every physical joint. Count the bodies and physical joints. Does a chain need to form a loop?",
    "figure": "m02-f17.svg",
    "alt": "Hatched K meets R at A; R meets V at C; V meets D at F; D has an unpinned end.",
    "fields": [
      {
        "key": "ground",
        "label": "Fixed frame",
        "kind": "body"
      },
      {
        "key": "physicalJointSelection",
        "label": "Physical joint locations",
        "kind": "joints"
      },
      {
        "key": "n",
        "label": "Total rigid links, n",
        "kind": "integer"
      },
      {
        "key": "physicalJoints",
        "label": "Physical joint locations",
        "kind": "integer"
      },
      {
        "key": "reason",
        "label": "Choose the explanation",
        "kind": "reason",
        "reason": "open-chain-valid",
        "options": [
          {
            "id": "closed-only",
            "text": "A chain must return to the fixed frame."
          },
          {
            "id": "open-valid",
            "text": "A kinematic chain may be open or closed."
          }
        ]
      }
    ],
    "hints": [
      [
        {
          "kind": "paragraph",
          "text": "Trace each connection from the fixed support."
        }
      ],
      [
        {
          "kind": "paragraph",
          "text": "Count marked joint locations; must the last link return to the frame?"
        }
      ]
    ],
    "feedback": [
      {
        "kind": "paragraph",
        "text": "Trace each connection from the fixed support. A free end is not a closing joint."
      }
    ],
    "solution": [
      {
        "kind": "paragraph",
        "text": "Solution — Linkage question"
      },
      {
        "kind": "list",
        "ordered": true,
        "items": [
          "Select K and pins A, C and F. Count the frame plus the moving bars: n=4.",
          "The serial chain has three physical joints; no closing connection is required.",
          "Answer: ground K, marked pins A,C,F, n=4, physical joints=3; open chains are valid."
        ]
      }
    ],
    "reserve": true
  },
  {
    "id": "M02-P014",
    "caseId": "M02-F18",
    "kind": "assessment",
    "objective": "LO2",
    "title": "Linkage question",
    "question": "Inspect the shared-pin linkage sketch. Count physical joints, j₁ and nominal mobility. Select the common pin, state its binary-equivalent count, and choose the correct rule.",
    "figure": "m02-f18.svg",
    "alt": "Hatched K, R and V meet at A. V meets D at C.",
    "fields": [
      {
        "key": "commonJoint",
        "label": "Common physical pin",
        "kind": "joint"
      },
      {
        "key": "commonEquivalent",
        "label": "Binary equivalents at the common pin",
        "kind": "integer"
      },
      {
        "key": "physicalJoints",
        "label": "Physical joint locations",
        "kind": "integer"
      },
      {
        "key": "j1",
        "label": "One-freedom pairs, j₁",
        "kind": "integer"
      },
      {
        "key": "Mnom",
        "label": "Signed nominal mobility",
        "kind": "integer"
      },
      {
        "key": "reason",
        "label": "Choose the explanation",
        "kind": "reason",
        "reason": "common-pin-star",
        "options": [
          {
            "id": "all-pairs",
            "text": "Count every possible pair of members as an independent pair."
          },
          {
            "id": "star",
            "text": "Choose one reference member and count a binary equivalent for each other member."
          },
          {
            "id": "one-pin",
            "text": "One physical pin always counts as one binary pair."
          }
        ]
      }
    ],
    "hints": [
      [
        {
          "kind": "paragraph",
          "text": "Find a pin with more than two members."
        }
      ],
      [
        {
          "kind": "paragraph",
          "text": "Choose a reference member and count the connections to others, then the other pins."
        }
      ]
    ],
    "feedback": [
      {
        "kind": "paragraph",
        "text": "At the shared pin, include the fixed member when identifying the connected bodies."
      }
    ],
    "solution": [
      {
        "kind": "paragraph",
        "text": "Solution — Linkage question"
      },
      {
        "kind": "list",
        "ordered": true,
        "items": [
          "The shared pin is A and the distinct distal pin is C; there are two physical locations.",
          "A joins three members and contributes 3−1=2 equivalents; C is binary and contributes one. j₁=3, j₂=0. The frame plus moving bodies gives n=4.",
          "Mnom=3(4−1)−2(3)=9−6=3. The shared pin contributes two, not one or three. A reference member supplies one centre equality to each other member."
        ]
      }
    ],
    "reserve": true
  },
  {
    "id": "M02-P015",
    "caseId": "M02-F19",
    "kind": "assessment",
    "objective": "LO3",
    "title": "Guided blocks",
    "question": "Inspect the guided-block sketch. The facing surfaces remain in smooth contact. Count n, j₁, j₂ and nominal mobility. Choose the contact assumption and the condition under which the count equals local mobility.",
    "figure": "m02-f19.svg",
    "alt": "R and V slide on horizontal guides A and C on hatched K. Their opposed vertical faces meet at contact F. The contact normal is horizontal.",
    "fields": [
      {
        "key": "n",
        "label": "Total rigid links, n",
        "kind": "integer"
      },
      {
        "key": "j1",
        "label": "One-freedom pairs, j₁",
        "kind": "integer"
      },
      {
        "key": "j2",
        "label": "Two-freedom pairs, j₂",
        "kind": "integer"
      },
      {
        "key": "Mnom",
        "label": "Signed nominal mobility",
        "kind": "integer"
      },
      {
        "key": "contactReason",
        "label": "Choose the contact assumption",
        "kind": "reason",
        "reason": "maintained-normal-only",
        "options": [
          {
            "id": "no-slip",
            "text": "The contact requires rolling without slip."
          },
          {
            "id": "normal-only",
            "text": "Maintained contact restrains normal relative motion only; no no-slip condition is imposed."
          }
        ]
      },
      {
        "key": "interpretation",
        "label": "When does the count equal local mobility?",
        "kind": "reason",
        "reason": "feasible-regular-independent",
        "options": [
          {
            "id": "independent",
            "text": "The assembly is feasible and the counted restrictions are independent at the configuration."
          },
          {
            "id": "count-alone",
            "text": "The nominal count establishes physical mobility even if the links cannot be assembled."
          }
        ]
      }
    ],
    "hints": [
      [
        {
          "kind": "paragraph",
          "text": "Separate turning, sliding and smooth-contact restrictions."
        }
      ],
      [
        {
          "kind": "paragraph",
          "text": "Recall the assumptions needed to interpret a count as local mobility."
        }
      ]
    ],
    "feedback": [
      {
        "kind": "paragraph",
        "text": "Classify the slider guides separately from the maintained contact. The count is conditional."
      }
    ],
    "solution": [
      {
        "kind": "paragraph",
        "text": "Solution — Guided blocks"
      },
      {
        "kind": "list",
        "ordered": true,
        "items": [
          "The two blocks and their common frame give n=3. Each block has a prismatic guide, so j₁=2; their maintained smooth contact gives j₂=1.",
          "The two guide directions are horizontal and the contact normal is horizontal at the facing surfaces. The contact imposes one nominal normal restriction. Mnom=3(3−1)−2(2)−1=1.",
          "Choose the maintained-normal-only condition and feasible independent restrictions. This count alone does not establish motion for arbitrary guide directions."
        ]
      }
    ],
    "reserve": true
  },
  {
    "id": "M02-P016",
    "caseId": "M02-F20",
    "kind": "assessment",
    "objective": "LO4",
    "title": "Assembly question",
    "question": "Trace the connections in this different sketch. Select the bodies reachable from the fixed frame and decide whether the whole drawing is one grounded mechanism. In three other hypothetical cases: (a) two ideal guide restrictions repeat exactly — must both remove additional independent freedoms? (b) one coordinate is required to be both 1 mm and −1 mm — does a mobility count establish feasibility? (c) an isolated configuration has nonzero instantaneous nullity — is continuous motion established?",
    "figure": "m02-f20.svg",
    "alt": "Hatched K and R share pin A. V meets D at pin C elsewhere in the drawing.",
    "fields": [
      {
        "key": "reachableBodies",
        "label": "Bodies reachable from the frame",
        "kind": "bodies"
      },
      {
        "key": "groundReason",
        "label": "Does the drawing form one grounded mechanism?",
        "kind": "reason",
        "reason": "disconnected-from-ground",
        "options": [
          {
            "id": "internal-joint",
            "text": "A joint between detached bodies makes them part of the grounded mechanism."
          },
          {
            "id": "ground-path",
            "text": "Every member of the supported grounded assembly must have a path through joints to the frame."
          }
        ]
      },
      {
        "key": "redundancyReason",
        "label": "What follows from repeated restrictions?",
        "kind": "reason",
        "reason": "repeated-constraints",
        "options": [
          {
            "id": "repeat",
            "text": "Repeated restrictions need not remove another independent freedom."
          },
          {
            "id": "every-independent",
            "text": "Every additional physical restriction necessarily removes another independent freedom."
          }
        ]
      },
      {
        "key": "feasibilityReason",
        "label": "Can the conflicting offsets be satisfied?",
        "kind": "reason",
        "reason": "incompatible-offsets",
        "options": [
          {
            "id": "count-proves-assembly",
            "text": "The count proves assembly, even when two fixed values conflict."
          },
          {
            "id": "conflict",
            "text": "One coordinate cannot satisfy two different fixed values simultaneously."
          }
        ]
      },
      {
        "key": "singularityReason",
        "label": "Does the instantaneous direction establish finite motion?",
        "kind": "reason",
        "reason": "singular-tangent-not-finite",
        "options": [
          {
            "id": "singular",
            "text": "A first-order direction at an isolated feasible configuration does not establish finite movement."
          },
          {
            "id": "tangent-motion",
            "text": "A nonzero first-order direction always proves finite movement."
          }
        ]
      }
    ],
    "hints": [
      [
        {
          "kind": "paragraph",
          "text": "Trace a route through joints from the frame."
        }
      ],
      [
        {
          "kind": "paragraph",
          "text": "For each separate example ask whether the restrictions can be satisfied, whether they repeat and whether a velocity direction establishes finite displacement."
        }
      ]
    ],
    "feedback": [
      {
        "kind": "paragraph",
        "text": "An internal joint is not a connection to the frame. Distinguish conflicting and repeated conditions."
      }
    ],
    "solution": [
      {
        "kind": "paragraph",
        "text": "Solution — Assembly question"
      },
      {
        "kind": "list",
        "ordered": true,
        "items": [
          "Starting from K, pin A reaches R. The other two bodies V and D meet at C but have no joint path to the frame. Select K and R. The combined drawing is not one grounded mechanism.",
          "Two identical guide restrictions need not remove two independent freedoms. Requiring one coordinate to be both +1 mm and −1 mm is incompatible; the difference is 2 mm. A count cannot establish feasibility.",
          "A nonzero linearized nullity at an isolated feasible configuration does not establish continuous motion. Treat these four reasons separately; no valid combined assembly mobility is assigned."
        ]
      }
    ],
    "reserve": true
  }
] satisfies Problem[]);
export const activities:readonly Activity[]=immutableJson([
  {
    "id": "M02-A001",
    "objective": "LO1",
    "title": "Identify links and joints",
    "cases": [
      "M02-F01",
      "M02-F02"
    ],
    "initial": "M02-F01",
    "instructions": [
      {
        "kind": "heading",
        "text": "Investigation 1 — Identify links and joints"
      },
      {
        "kind": "paragraph",
        "text": "Start with the four-link loop."
      },
      {
        "kind": "figure",
        "file": "m02-f01.svg",
        "text": "Marked pin locations on a linkage with a common hatched support."
      },
      {
        "kind": "paragraph",
        "text": "Select the fixed frame, each separate moving body and every physical pin. Enter your predicted total link and physical-joint counts. Submit the prediction. Inspect the highlighted frame and marked connections, then correct the observation if necessary and save it. Change to the five-link loop and repeat the same procedure."
      },
      {
        "kind": "figure",
        "file": "m02-f02.svg",
        "text": "Second loop with marked physical pin locations."
      },
      {
        "kind": "paragraph",
        "text": "Compare the two observations. What changed? Did the fixed frame become more than one body? Choose the explanation that matches your comparison:"
      },
      {
        "kind": "list",
        "ordered": false,
        "items": [
          "The two fixed supports must be counted separately.",
          "The frame remains one body; a moving body and a pin have been added.",
          "Adding a pin alone creates an additional link."
        ]
      },
      {
        "kind": "paragraph",
        "text": "If your counts disagree, follow the outline of each body and mark each actual connection once. Apply the same reasoning to two bearing housings bolted to one machine bed."
      }
    ],
    "observations": [
      {
        "caseId": "M02-F01",
        "fields": [
          {
            "key": "ground",
            "label": "Fixed frame",
            "kind": "body"
          },
          {
            "key": "movingSelection",
            "label": "Separate moving bodies",
            "kind": "bodies"
          },
          {
            "key": "physicalJointSelection",
            "label": "Physical joint locations",
            "kind": "joints"
          },
          {
            "key": "n",
            "label": "Total rigid links, n",
            "kind": "integer"
          },
          {
            "key": "physicalJoints",
            "label": "Physical joint locations",
            "kind": "integer"
          }
        ],
        "diagnostic": false
      },
      {
        "caseId": "M02-F02",
        "fields": [
          {
            "key": "ground",
            "label": "Fixed frame",
            "kind": "body"
          },
          {
            "key": "movingSelection",
            "label": "Separate moving bodies",
            "kind": "bodies"
          },
          {
            "key": "physicalJointSelection",
            "label": "Physical joint locations",
            "kind": "joints"
          },
          {
            "key": "n",
            "label": "Total rigid links, n",
            "kind": "integer"
          },
          {
            "key": "physicalJoints",
            "label": "Physical joint locations",
            "kind": "integer"
          }
        ],
        "diagnostic": false
      }
    ],
    "comparison": {
      "key": "comparisonReason",
      "label": "What changed between the loops?",
      "kind": "reason",
      "reason": "ground-one-added",
      "options": [
        {
          "id": "separate",
          "text": "The two fixed supports must be counted separately."
        },
        {
          "id": "one-added",
          "text": "The frame remains one body; a moving body and a pin have been added."
        },
        {
          "id": "pin-body",
          "text": "Adding a pin alone creates an additional link."
        }
      ]
    }
  },
  {
    "id": "M02-A002",
    "objective": "LO2",
    "title": "Count a shared pin",
    "cases": [
      "M02-F03",
      "M02-F10"
    ],
    "initial": "M02-F03",
    "instructions": [
      {
        "kind": "heading",
        "text": "Investigation 2 — Count a shared pin"
      },
      {
        "kind": "paragraph",
        "text": "Start with the shared-pin linkage."
      },
      {
        "kind": "figure",
        "file": "m02-f03.svg",
        "text": "Linkage with marked pin positions and an arm extending from a joint."
      },
      {
        "kind": "paragraph",
        "text": "Select the common physical pin. Choose one of its connected members as your reference and select the equivalent binary connections to the other members. Predict the equivalent count at that pin and the total j₁ of the linkage. Submit before opening the equivalent-connections view. Compare your choice with the displayed star; another valid reference member is acceptable. Correct your observation if needed and save it."
      },
      {
        "kind": "figure",
        "file": "m02-f10.svg",
        "text": "Members meeting at a common marked pin on a fixed support."
      },
      {
        "kind": "paragraph",
        "text": "Repeat for the second common-pin arrangement. Explain why all possible pairwise connections at one location should not be counted as separate restrictions. Choose one reason:"
      },
      {
        "kind": "list",
        "ordered": false,
        "items": [
          "Every pair of members at the pin gives an independent centre equality.",
          "One common pin always gives exactly one binary equivalent.",
          "Choose one member and count a binary equivalent for each of the other members."
        ]
      },
      {
        "kind": "paragraph",
        "text": "Think of hinge leaves sharing the same axis: counting the leaves and counting the actual pin locations are different operations."
      }
    ],
    "observations": [
      {
        "caseId": "M02-F03",
        "fields": [
          {
            "key": "commonJoint",
            "label": "Common physical pin",
            "kind": "joint"
          },
          {
            "key": "commonEquivalent",
            "label": "Binary equivalents at the common pin",
            "kind": "integer"
          },
          {
            "key": "j1",
            "label": "One-freedom pairs, j₁",
            "kind": "integer"
          },
          {
            "key": "reason",
            "label": "Choose the explanation",
            "kind": "reason",
            "reason": "common-pin-star",
            "options": [
              {
                "id": "all-pairs",
                "text": "Count every possible pair of members as an independent pair."
              },
              {
                "id": "star",
                "text": "Choose one reference member and count a binary equivalent for each other member."
              },
              {
                "id": "one-pin",
                "text": "One physical pin always counts as one binary pair."
              }
            ]
          }
        ],
        "diagnostic": false
      },
      {
        "caseId": "M02-F10",
        "fields": [
          {
            "key": "commonJoint",
            "label": "Common physical pin",
            "kind": "joint"
          },
          {
            "key": "commonEquivalent",
            "label": "Binary equivalents at the common pin",
            "kind": "integer"
          },
          {
            "key": "j1",
            "label": "One-freedom pairs, j₁",
            "kind": "integer"
          },
          {
            "key": "reason",
            "label": "Choose the explanation",
            "kind": "reason",
            "reason": "common-pin-star",
            "options": [
              {
                "id": "all-pairs",
                "text": "Count every possible pair of members as an independent pair."
              },
              {
                "id": "star",
                "text": "Choose one reference member and count a binary equivalent for each other member."
              },
              {
                "id": "one-pin",
                "text": "One physical pin always counts as one binary pair."
              }
            ]
          }
        ],
        "diagnostic": false
      }
    ]
  },
  {
    "id": "M02-A003",
    "objective": "LO3",
    "title": "Count the restrictions",
    "cases": [
      "M02-F04",
      "M02-F06"
    ],
    "initial": "M02-F04",
    "instructions": [
      {
        "kind": "heading",
        "text": "Investigation 3 — Count the restrictions"
      },
      {
        "kind": "paragraph",
        "text": "Start with the slider linkage."
      },
      {
        "kind": "figure",
        "file": "m02-f04.svg",
        "text": "Pin-connected bars and a slider on a rail attached to the fixed frame."
      },
      {
        "kind": "paragraph",
        "text": "Count n, j₁ and j₂ and predict the signed nominal mobility. Submit the prediction, compare it with the ledger, and correct the separate observation. Save the observation. Now choose the disk on a smooth guide and repeat."
      },
      {
        "kind": "figure",
        "file": "m02-f06.svg",
        "text": "Disk on a straight guide with slip and spin directions."
      },
      {
        "kind": "paragraph",
        "text": "For each case choose the condition under which the count equals actual local mobility: a feasible assembly with independent restrictions, or a count alone regardless of whether the links fit. For the disk also choose whether maintained contact restrains only the normal relative motion or requires rolling without slip. Explain why a slider guide constrains orientation whereas a smooth contact does not impose an independent no-slip condition. If you counted a slider as a smooth contact, look at the guide: can the block rotate independently of it? Save both corrected observations."
      },
      {
        "kind": "paragraph",
        "text": "A cam and follower with maintained smooth contact uses the same normal-constraint idea. A wheel rolling without slip does not use the same assumptions."
      }
    ],
    "observations": [
      {
        "caseId": "M02-F04",
        "fields": [
          {
            "key": "n",
            "label": "Total rigid links, n",
            "kind": "integer"
          },
          {
            "key": "j1",
            "label": "One-freedom pairs, j₁",
            "kind": "integer"
          },
          {
            "key": "j2",
            "label": "Two-freedom pairs, j₂",
            "kind": "integer"
          },
          {
            "key": "Mnom",
            "label": "Signed nominal mobility",
            "kind": "integer"
          },
          {
            "key": "interpretation",
            "label": "When does the count equal local mobility?",
            "kind": "reason",
            "reason": "feasible-regular-independent",
            "options": [
              {
                "id": "independent",
                "text": "The assembly is feasible and the counted restrictions are independent at the configuration."
              },
              {
                "id": "count-alone",
                "text": "The nominal count establishes physical mobility even if the links cannot be assembled."
              }
            ]
          }
        ],
        "diagnostic": false
      },
      {
        "caseId": "M02-F06",
        "fields": [
          {
            "key": "n",
            "label": "Total rigid links, n",
            "kind": "integer"
          },
          {
            "key": "j1",
            "label": "One-freedom pairs, j₁",
            "kind": "integer"
          },
          {
            "key": "j2",
            "label": "Two-freedom pairs, j₂",
            "kind": "integer"
          },
          {
            "key": "Mnom",
            "label": "Signed nominal mobility",
            "kind": "integer"
          },
          {
            "key": "interpretation",
            "label": "When does the count equal local mobility?",
            "kind": "reason",
            "reason": "feasible-regular-independent",
            "options": [
              {
                "id": "independent",
                "text": "The assembly is feasible and the counted restrictions are independent at the configuration."
              },
              {
                "id": "count-alone",
                "text": "The nominal count establishes physical mobility even if the links cannot be assembled."
              }
            ]
          },
          {
            "key": "contactReason",
            "label": "Choose the contact assumption",
            "kind": "reason",
            "reason": "maintained-normal-only",
            "options": [
              {
                "id": "no-slip",
                "text": "The contact requires rolling without slip."
              },
              {
                "id": "normal-only",
                "text": "Maintained contact restrains normal relative motion only; no no-slip condition is imposed."
              }
            ]
          }
        ],
        "diagnostic": false
      }
    ]
  },
  {
    "id": "M02-A004",
    "objective": "LO4",
    "title": "When the count is insufficient",
    "cases": [
      "M02-F07",
      "M02-F05",
      "M02-F14",
      "M02-F15"
    ],
    "initial": "M02-F07",
    "instructions": [
      {
        "kind": "heading",
        "text": "Investigation 4 — When the count is insufficient"
      },
      {
        "kind": "paragraph",
        "text": "Begin with Guide arrangement A. Predict its signed nominal mobility and whether finite movement is possible before submitting."
      },
      {
        "kind": "figure",
        "file": "m02-f07.svg",
        "text": "Guide arrangement A with stated reference offset and orientation conditions."
      },
      {
        "kind": "paragraph",
        "text": "After submitting, record the nominal count, instantaneous freedom and finite local freedom. Choose whether repeated restrictions must each remove another independent freedom or may repeat a restriction already present. Save the corrected observation."
      },
      {
        "kind": "paragraph",
        "text": "Switch to Triangle A and then Triangle B. For each, predict the nominal count and whether the assembly has any finite movement. Only after submitting each prediction, view its explanation, record all three quantities and save the corrected observation."
      },
      {
        "kind": "figure",
        "file": "m02-f05.svg",
        "text": "Triangle A with its stated fixed pivots and lengths."
      },
      {
        "kind": "figure",
        "file": "m02-f14.svg",
        "text": "Triangle B with its stated fixed pivots and lengths."
      },
      {
        "kind": "paragraph",
        "text": "Compare the two observations. In the straight triangle choose whether a first-order direction at an isolated feasible configuration proves finite movement. Use the optional circle explanation if the distinction is difficult."
      },
      {
        "kind": "paragraph",
        "text": "Finally inspect Guide arrangement B."
      },
      {
        "kind": "figure",
        "file": "m02-f15.svg",
        "text": "Two required reference offsets and orientations on a common datum."
      },
      {
        "kind": "paragraph",
        "text": "Can the same coordinate satisfy both requirements? Select your prediction before seeing the diagnostic. If the requirements cannot be met, record that conclusion separately; there is no valid assembled result to save. The engineering conclusion should distinguish a repeated compatible restriction from a conflicting one, rather than assuming that every extra guide simply reduces mobility."
      }
    ],
    "observations": [
      {
        "caseId": "M02-F07",
        "fields": [
          {
            "key": "Mnom",
            "label": "Signed nominal mobility",
            "kind": "integer"
          },
          {
            "key": "instantaneousDOF",
            "label": "Instantaneous freedoms",
            "kind": "integer"
          },
          {
            "key": "finiteDOF",
            "label": "Finite local freedoms",
            "kind": "integer"
          },
          {
            "key": "reason",
            "label": "Choose the explanation",
            "kind": "reason",
            "reason": "repeated-constraints",
            "options": [
              {
                "id": "repeat",
                "text": "Repeated restrictions need not remove another independent freedom."
              },
              {
                "id": "every-independent",
                "text": "Every additional physical restriction necessarily removes another independent freedom."
              }
            ]
          }
        ],
        "diagnostic": false
      },
      {
        "caseId": "M02-F05",
        "fields": [
          {
            "key": "Mnom",
            "label": "Signed nominal mobility",
            "kind": "integer"
          },
          {
            "key": "instantaneousDOF",
            "label": "Instantaneous freedoms",
            "kind": "integer"
          },
          {
            "key": "finiteDOF",
            "label": "Finite local freedoms",
            "kind": "integer"
          }
        ],
        "diagnostic": false
      },
      {
        "caseId": "M02-F14",
        "fields": [
          {
            "key": "Mnom",
            "label": "Signed nominal mobility",
            "kind": "integer"
          },
          {
            "key": "instantaneousDOF",
            "label": "Instantaneous freedoms",
            "kind": "integer"
          },
          {
            "key": "finiteDOF",
            "label": "Finite local freedoms",
            "kind": "integer"
          },
          {
            "key": "reason",
            "label": "Choose the explanation",
            "kind": "reason",
            "reason": "singular-tangent-not-finite",
            "options": [
              {
                "id": "singular",
                "text": "A first-order direction at an isolated feasible configuration does not establish finite movement."
              },
              {
                "id": "tangent-motion",
                "text": "A nonzero first-order direction always proves finite movement."
              }
            ]
          }
        ],
        "diagnostic": false
      },
      {
        "caseId": "M02-F15",
        "fields": [
          {
            "key": "reason",
            "label": "Choose the explanation",
            "kind": "reason",
            "reason": "incompatible-offsets",
            "options": [
              {
                "id": "count-proves-assembly",
                "text": "The count proves assembly, even when two fixed values conflict."
              },
              {
                "id": "conflict",
                "text": "One coordinate cannot satisfy two different fixed values simultaneously."
              }
            ]
          }
        ],
        "diagnostic": true
      }
    ]
  }
] satisfies Activity[]);
export const guidedReveal:Readonly<Record<string,readonly Block[]>>=immutableJson({
  "M02-A001/observation": [
    {
      "kind": "paragraph",
      "text": "Compare your observations. The first loop has n=4 and four physical pins; the second has n=5 and five. The fixed frame remains one body. Both ground selections are K. Moving selections are R,V,D and R,V,D,T respectively. The marked joint sets are A,C,F,M and A,C,F,M,P. One moving body and one pin were added."
    }
  ],
  "M02-A002/observation": [
    {
      "kind": "paragraph",
      "text": "Compare your observations. In the first linkage the common pin is F and its three members contribute two equivalents; j₁=4. In the second the common pin is A and four members contribute three equivalents; j₁=3. Any chosen member is a valid anchor if exactly one edge connects it to each other member, with no extra edge. The two earlier predictions and corrected observations remain separate."
    },
    {
      "kind": "figure",
      "file": "m02-d02-ternary-solution.svg",
      "text": "Common pin with separate ternary equivalent connections."
    },
    {
      "kind": "figure",
      "file": "m02-d02-quaternary-solution.svg",
      "text": "Common pin with separate quaternary equivalent connections."
    }
  ],
  "M02-A003/observation": [
    {
      "kind": "paragraph",
      "text": "Compare your observations. Slider: n=4, j₁=4, j₂=0, Mnom=1. Disk: n=2, j₁=0, j₂=1, Mnom=2. A prismatic guide fixes relative orientation and normal offset; maintained smooth contact gives a single normal restriction, no no-slip condition. In both, use the count as actual local mobility only if the assembly is feasible and the counted constraints are independent."
    }
  ],
  "M02-A004/F07-observation": [
    {
      "kind": "paragraph",
      "text": "Guide arrangement A: nominal −1, instantaneous 1, finite local 1. The compatible guide restrictions repeat; x can vary locally."
    }
  ],
  "M02-A004/F05-observation": [
    {
      "kind": "paragraph",
      "text": "Triangle A: nominal 0, instantaneous 0, finite local 0. The two mirror configurations are discrete; no local continuous freedom exists in either."
    }
  ],
  "M02-A004/F14-observation": [
    {
      "kind": "paragraph",
      "text": "Triangle B: nominal 0, instantaneous 1, finite local 0. The first-order direction does not extend to finite movement."
    },
    {
      "kind": "figure",
      "file": "m02-d04-tangent-solution.svg",
      "text": "Dashed first-order direction only."
    }
  ],
  "M02-A004/F15-diagnostic": [
    {
      "kind": "paragraph",
      "text": "No assembly: the specified guides require incompatible offsets. A coordinate cannot be both 0 and 0.01 m. This diagnostic is an explanation, not a valid assembled result."
    }
  ],
  "M02-A004/transfer": [
    {
      "kind": "paragraph",
      "text": "The same nominal topology can have different constraint dependence or feasibility; the guide comparison shows repeated versus conflicting restrictions, and the triangle comparison shows the distinction between instantaneous and finite freedom."
    }
  ]
} satisfies Record<string,Block[]>);
export const reasonAnswers:Readonly<Record<string,string>>=immutableJson({"feasible-regular-independent":"independent","common-pin-star":"star","maintained-normal-only":"normal-only","open-chain-valid":"open-valid","disconnected-from-ground":"ground-path","repeated-constraints":"repeat","incompatible-offsets":"conflict","singular-tangent-not-finite":"singular","ground-one-added":"one-added"});
export const sourceSpans:Readonly<Record<string,readonly number[]>>=immutableJson({
  "intro/application": [
    7,
    23
  ],
  "concepts/bodies": [
    27,
    40
  ],
  "concepts/pairs": [
    43,
    75
  ],
  "concepts/count": [
    78,
    102
  ],
  "concepts/limits": [
    105,
    139
  ],
  "summary/reference": [
    467,
    481
  ],
  "experiment/guided": [
    143,
    143
  ],
  "experiment/explore": [
    212,
    215
  ],
  "solve/worked": [
    219,
    220
  ],
  "solve/practice": [
    259,
    260
  ],
  "assessment/questions": [
    321,
    321
  ],
  "assessment/reserve": [
    393,
    394
  ],
  "M02-P001/question": [
    223,
    229
  ],
  "M02-P001/hint-1": [
    486,
    486
  ],
  "M02-P001/hint-2": [
    489,
    489
  ],
  "M02-P001/feedback": [
    492,
    492
  ],
  "M02-P001/solution": [
    495,
    501
  ],
  "M02-P002/question": [
    232,
    238
  ],
  "M02-P002/hint-1": [
    504,
    504
  ],
  "M02-P002/hint-2": [
    507,
    507
  ],
  "M02-P002/feedback": [
    510,
    510
  ],
  "M02-P002/solution": [
    513,
    519
  ],
  "M02-P003/question": [
    241,
    247
  ],
  "M02-P003/hint-1": [
    522,
    522
  ],
  "M02-P003/hint-2": [
    525,
    525
  ],
  "M02-P003/feedback": [
    528,
    528
  ],
  "M02-P003/solution": [
    531,
    537
  ],
  "M02-P004/question": [
    250,
    256
  ],
  "M02-P004/hint-1": [
    540,
    540
  ],
  "M02-P004/hint-2": [
    543,
    543
  ],
  "M02-P004/feedback": [
    546,
    546
  ],
  "M02-P004/solution": [
    549,
    555
  ],
  "M02-P005/question": [
    263,
    273
  ],
  "M02-P005/hint-1": [
    558,
    558
  ],
  "M02-P005/hint-2": [
    561,
    561
  ],
  "M02-P005/feedback": [
    564,
    564
  ],
  "M02-P005/solution": [
    567,
    573
  ],
  "M02-P006/question": [
    276,
    287
  ],
  "M02-P006/hint-1": [
    576,
    576
  ],
  "M02-P006/hint-2": [
    579,
    579
  ],
  "M02-P006/feedback": [
    582,
    582
  ],
  "M02-P006/solution": [
    585,
    591
  ],
  "M02-P007/question": [
    290,
    304
  ],
  "M02-P007/hint-1": [
    594,
    594
  ],
  "M02-P007/hint-2": [
    597,
    597
  ],
  "M02-P007/feedback": [
    600,
    600
  ],
  "M02-P007/solution": [
    603,
    609
  ],
  "M02-P008/question": [
    307,
    317
  ],
  "M02-P008/hint-1": [
    612,
    612
  ],
  "M02-P008/hint-2": [
    615,
    615
  ],
  "M02-P008/feedback": [
    618,
    618
  ],
  "M02-P008/solution": [
    621,
    629
  ],
  "M02-P009/question": [
    324,
    334
  ],
  "M02-P009/hint-1": [
    632,
    632
  ],
  "M02-P009/hint-2": [
    635,
    635
  ],
  "M02-P009/feedback": [
    638,
    638
  ],
  "M02-P009/solution": [
    641,
    647
  ],
  "M02-P010/question": [
    337,
    348
  ],
  "M02-P010/hint-1": [
    650,
    650
  ],
  "M02-P010/hint-2": [
    653,
    653
  ],
  "M02-P010/feedback": [
    656,
    656
  ],
  "M02-P010/solution": [
    659,
    665
  ],
  "M02-P011/question": [
    351,
    365
  ],
  "M02-P011/hint-1": [
    668,
    668
  ],
  "M02-P011/hint-2": [
    671,
    671
  ],
  "M02-P011/feedback": [
    674,
    674
  ],
  "M02-P011/solution": [
    677,
    683
  ],
  "M02-P012/question": [
    368,
    390
  ],
  "M02-P012/hint-1": [
    686,
    686
  ],
  "M02-P012/hint-2": [
    689,
    689
  ],
  "M02-P012/feedback": [
    692,
    692
  ],
  "M02-P012/solution": [
    695,
    701
  ],
  "M02-P013/question": [
    397,
    407
  ],
  "M02-P013/hint-1": [
    704,
    704
  ],
  "M02-P013/hint-2": [
    707,
    707
  ],
  "M02-P013/feedback": [
    710,
    710
  ],
  "M02-P013/solution": [
    713,
    719
  ],
  "M02-P014/question": [
    410,
    421
  ],
  "M02-P014/hint-1": [
    722,
    722
  ],
  "M02-P014/hint-2": [
    725,
    725
  ],
  "M02-P014/feedback": [
    728,
    728
  ],
  "M02-P014/solution": [
    731,
    737
  ],
  "M02-P015/question": [
    424,
    438
  ],
  "M02-P015/hint-1": [
    740,
    740
  ],
  "M02-P015/hint-2": [
    743,
    743
  ],
  "M02-P015/feedback": [
    746,
    746
  ],
  "M02-P015/solution": [
    749,
    755
  ],
  "M02-P016/question": [
    441,
    463
  ],
  "M02-P016/hint-1": [
    758,
    758
  ],
  "M02-P016/hint-2": [
    761,
    761
  ],
  "M02-P016/feedback": [
    764,
    764
  ],
  "M02-P016/solution": [
    767,
    773
  ],
  "M02-A001": [
    146,
    159
  ],
  "M02-A002": [
    162,
    175
  ],
  "M02-A003": [
    178,
    188
  ],
  "M02-A004": [
    191,
    209
  ],
  "M02-A001/observation": [
    776,
    776
  ],
  "M02-A002/observation": [
    779,
    782
  ],
  "M02-A003/observation": [
    785,
    785
  ],
  "M02-A004/F07-observation": [
    788,
    788
  ],
  "M02-A004/F05-observation": [
    791,
    791
  ],
  "M02-A004/F14-observation": [
    794,
    794
  ],
  "M02-A004/F15-diagnostic": [
    797,
    797
  ],
  "M02-A004/transfer": [
    800,
    800
  ]
});
export const contentVersion='0.5.0-editorial-draft';
export const initialExplore=Object.freeze(['M02-F01','M02-F02','M02-F03','M02-F04','M02-F05','M02-F06','M02-F07','M02-F10','M02-F11','M02-F14','M02-F15']);
export const guidedNames:Readonly<Record<string,string>>=Object.freeze({'M02-F01':'Linkage A','M02-F02':'Linkage B','M02-F03':'Pin arrangement A','M02-F10':'Pin arrangement B','M02-F04':'Slider linkage','M02-F06':'Disk and guide','M02-F07':'Guide arrangement A','M02-F05':'Triangle A','M02-F14':'Triangle B','M02-F15':'Guide arrangement B'});
export const protectedCase=(id:string)=>problems.find(p=>p.caseId===id&&p.kind!=='worked-not-scored');

// Neutral pre-prediction instructions, derived from the corresponding SSOT §3 activity.
// The original detailed instructions and reveal blocks remain in the typed manuscript.
export const predictionPrompts:Readonly<Record<string,string>>=Object.freeze({
 'M02-A001':'Select the fixed frame, each separate moving body and each physical pin. Predict the link and physical-joint counts.',
 'M02-A002':'Select the common physical pin, choose a reference member and mark the connections to the other members. Predict the equivalent count at that pin and the total one-freedom pairs.',
 'M02-A003':'Count the bodies and classify the pairs. Predict the signed nominal mobility before checking the result.',
 'M02-A004':'For the guide and triangle arrangements, predict the signed nominal count and whether finite movement exists. For Guide arrangement B, predict whether both required conditions can be met.'
});
