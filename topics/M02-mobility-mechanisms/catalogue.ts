// M02 SSOT §2.2; literal curated input inventory, not reference outputs.
// Source B06: 526e38f394035c724acbb8c70f8836ffe3b7ad82; SSOT blob 3c546450f24e88b9cfc09c0e21035929def18e29.
import {immutableJson} from '../../src/shared/scientific-run';
export type JointKind='R'|'P'|'H';
export interface PhysicalJoint {id:string;type:JointKind;members:number[]}
export interface Topology {n:number;ground:0;joints:PhysicalJoint[]}
export type Geometry = {kind:'triangle';A_m:[number,number];B_m:[number,number];C_m:[number,number];squaredLengths_m2:[number,number]}|{kind:'guides';guideNormalOffsets_m:[number,number];orientation_rad:number;guideAxis:[number,number]}|{kind:'opposed-guides';guideDirections:[number[],number[]];contactNormal:[number,number]};
export interface CaseDefinition extends Topology {id:string;name:string;assumptions:string;geometrySI?:Geometry}
export const cases=immutableJson([
  {
    "id": "M02-F01",
    "name": "Four-link loop",
    "n": 4,
    "ground": 0,
    "joints": [
      {
        "id": "J1",
        "type": "R",
        "members": [
          0,
          1
        ]
      },
      {
        "id": "J2",
        "type": "R",
        "members": [
          1,
          2
        ]
      },
      {
        "id": "J3",
        "type": "R",
        "members": [
          2,
          3
        ]
      },
      {
        "id": "J4",
        "type": "R",
        "members": [
          3,
          0
        ]
      }
    ],
    "assumptions": "Grounded closed chain, generic nominal case"
  },
  {
    "id": "M02-F02",
    "name": "Five-link loop",
    "n": 5,
    "ground": 0,
    "joints": [
      {
        "id": "J1",
        "type": "R",
        "members": [
          0,
          1
        ]
      },
      {
        "id": "J2",
        "type": "R",
        "members": [
          1,
          2
        ]
      },
      {
        "id": "J3",
        "type": "R",
        "members": [
          2,
          3
        ]
      },
      {
        "id": "J4",
        "type": "R",
        "members": [
          3,
          4
        ]
      },
      {
        "id": "J5",
        "type": "R",
        "members": [
          4,
          0
        ]
      }
    ],
    "assumptions": "Compare an added binary link and pin with F01"
  },
  {
    "id": "M02-F03",
    "name": "Shared pin with a free arm",
    "n": 4,
    "ground": 0,
    "joints": [
      {
        "id": "J1",
        "type": "R",
        "members": [
          0,
          1
        ]
      },
      {
        "id": "J2",
        "type": "R",
        "members": [
          0,
          2
        ]
      },
      {
        "id": "J3",
        "type": "R",
        "members": [
          1,
          2,
          3
        ]
      }
    ],
    "assumptions": "Two arms joined to ground at distinct locations; third body pivots at common pin"
  },
  {
    "id": "M02-F04",
    "name": "Slider linkage",
    "n": 4,
    "ground": 0,
    "joints": [
      {
        "id": "J1",
        "type": "R",
        "members": [
          0,
          1
        ]
      },
      {
        "id": "J2",
        "type": "R",
        "members": [
          1,
          2
        ]
      },
      {
        "id": "J3",
        "type": "R",
        "members": [
          2,
          3
        ]
      },
      {
        "id": "J4",
        "type": "P",
        "members": [
          0,
          3
        ]
      }
    ],
    "assumptions": "3 pins plus guide; ground includes pivot and rail"
  },
  {
    "id": "M02-F05",
    "name": "Triangular frame",
    "n": 3,
    "ground": 0,
    "joints": [
      {
        "id": "J1",
        "type": "R",
        "members": [
          0,
          1
        ]
      },
      {
        "id": "J2",
        "type": "R",
        "members": [
          1,
          2
        ]
      },
      {
        "id": "J3",
        "type": "R",
        "members": [
          2,
          0
        ]
      }
    ],
    "assumptions": "Geometric demonstration with pivots A=(0,0), B=(2,0), C=(1,1) m; moving side lengths sqrt(2) m; fixed base 2 m",
    "geometrySI": {
      "kind": "triangle",
      "A_m": [
        0,
        0
      ],
      "B_m": [
        2,
        0
      ],
      "C_m": [
        1,
        1
      ],
      "squaredLengths_m2": [
        2,
        2
      ]
    }
  },
  {
    "id": "M02-F06",
    "name": "Smooth disk on guide",
    "n": 2,
    "ground": 0,
    "joints": [
      {
        "id": "J1",
        "type": "H",
        "members": [
          0,
          1
        ]
      }
    ],
    "assumptions": "Maintained smooth contact; spin and tangential slide independent; no rolling-only assumption"
  },
  {
    "id": "M02-F07",
    "name": "Compatible double guide",
    "n": 2,
    "ground": 0,
    "joints": [
      {
        "id": "J1",
        "type": "P",
        "members": [
          0,
          1
        ]
      },
      {
        "id": "J2",
        "type": "P",
        "members": [
          0,
          1
        ]
      }
    ],
    "assumptions": "Two parallel compatible prismatic guides constrain same moving body; see §2.4",
    "geometrySI": {
      "kind": "guides",
      "guideNormalOffsets_m": [
        0,
        0
      ],
      "orientation_rad": 0,
      "guideAxis": [
        1,
        0
      ]
    }
  },
  {
    "id": "M02-F08",
    "name": "Open two-arm chain",
    "n": 3,
    "ground": 0,
    "joints": [
      {
        "id": "J1",
        "type": "R",
        "members": [
          0,
          1
        ]
      },
      {
        "id": "J2",
        "type": "R",
        "members": [
          1,
          2
        ]
      }
    ],
    "assumptions": "Grounded serial chain; no loop required"
  },
  {
    "id": "M02-F09",
    "name": "Six-body closed linkage",
    "n": 6,
    "ground": 0,
    "joints": [
      {
        "id": "J1",
        "type": "R",
        "members": [
          0,
          1
        ]
      },
      {
        "id": "J2",
        "type": "R",
        "members": [
          1,
          2,
          3
        ]
      },
      {
        "id": "J3",
        "type": "R",
        "members": [
          2,
          4
        ]
      },
      {
        "id": "J4",
        "type": "R",
        "members": [
          3,
          5
        ]
      },
      {
        "id": "J5",
        "type": "R",
        "members": [
          4,
          5
        ]
      },
      {
        "id": "J6",
        "type": "R",
        "members": [
          5,
          0
        ]
      }
    ],
    "assumptions": "One shared pin and five binary pins; unfamiliar incidence problem"
  },
  {
    "id": "M02-F10",
    "name": "Four bodies on one pin",
    "n": 4,
    "ground": 0,
    "joints": [
      {
        "id": "J1",
        "type": "R",
        "members": [
          0,
          1,
          2,
          3
        ]
      }
    ],
    "assumptions": "Ground and three freely pivoting arms at one center"
  },
  {
    "id": "M02-F11",
    "name": "Frame only",
    "n": 1,
    "ground": 0,
    "joints": [],
    "assumptions": "Zero moving-body freedoms, not a mechanism"
  },
  {
    "id": "M02-F12",
    "name": "Detached arm",
    "n": 3,
    "ground": 0,
    "joints": [
      {
        "id": "J1",
        "type": "R",
        "members": [
          0,
          1
        ]
      }
    ],
    "assumptions": "Body 2 has no path to ground; unsupported assembly for this topic"
  },
  {
    "id": "M02-F13",
    "name": "Pivoted smooth cam and translating follower",
    "n": 3,
    "ground": 0,
    "joints": [
      {
        "id": "J1",
        "type": "R",
        "members": [
          0,
          1
        ]
      },
      {
        "id": "J2",
        "type": "P",
        "members": [
          0,
          2
        ]
      },
      {
        "id": "J3",
        "type": "H",
        "members": [
          1,
          2
        ]
      }
    ],
    "assumptions": "Maintained smooth contact only, no cam profile/force solution"
  },
  {
    "id": "M02-F14",
    "name": "Straight-line locked triangle",
    "n": 3,
    "ground": 0,
    "joints": [
      {
        "id": "J1",
        "type": "R",
        "members": [
          0,
          1
        ]
      },
      {
        "id": "J2",
        "type": "R",
        "members": [
          1,
          2
        ]
      },
      {
        "id": "J3",
        "type": "R",
        "members": [
          2,
          0
        ]
      }
    ],
    "assumptions": "A=(0,0), B=(2,0), C=(1,0) m; both moving lengths 1 m; singular example",
    "geometrySI": {
      "kind": "triangle",
      "A_m": [
        0,
        0
      ],
      "B_m": [
        2,
        0
      ],
      "C_m": [
        1,
        0
      ],
      "squaredLengths_m2": [
        1,
        1
      ]
    }
  },
  {
    "id": "M02-F15",
    "name": "Incompatible double guide",
    "n": 2,
    "ground": 0,
    "joints": [
      {
        "id": "J1",
        "type": "P",
        "members": [
          0,
          1
        ]
      },
      {
        "id": "J2",
        "type": "P",
        "members": [
          0,
          1
        ]
      }
    ],
    "assumptions": "Illustrative incompatible constraints y=0 and y=0.01 m for same moving reference, theta=0; no assembly",
    "geometrySI": {
      "kind": "guides",
      "guideNormalOffsets_m": [
        0,
        0.01
      ],
      "orientation_rad": 0,
      "guideAxis": [
        1,
        0
      ]
    }
  },
  {
    "id": "M02-F16",
    "name": "Hinged arm and disk",
    "n": 3,
    "ground": 0,
    "joints": [
      {
        "id": "J1",
        "type": "R",
        "members": [
          0,
          1
        ]
      },
      {
        "id": "J2",
        "type": "R",
        "members": [
          1,
          2
        ]
      },
      {
        "id": "J3",
        "type": "H",
        "members": [
          0,
          2
        ]
      }
    ],
    "assumptions": "Disk pinned at arm tip and maintained smooth contact with ground guide; generic topology, not no-slip"
  },
  {
    "id": "M02-F17",
    "name": "Three-arm serial linkage",
    "n": 4,
    "ground": 0,
    "joints": [
      {
        "id": "J1",
        "type": "R",
        "members": [
          0,
          1
        ]
      },
      {
        "id": "J2",
        "type": "R",
        "members": [
          1,
          2
        ]
      },
      {
        "id": "J3",
        "type": "R",
        "members": [
          2,
          3
        ]
      }
    ],
    "assumptions": "Reserve assessment: open chain"
  },
  {
    "id": "M02-F18",
    "name": "Shared grounded pin and distal arm",
    "n": 4,
    "ground": 0,
    "joints": [
      {
        "id": "J1",
        "type": "R",
        "members": [
          0,
          1,
          2
        ]
      },
      {
        "id": "J2",
        "type": "R",
        "members": [
          2,
          3
        ]
      }
    ],
    "assumptions": "Reserve assessment: two physical pins, one ternary"
  },
  {
    "id": "M02-F19",
    "name": "Two guided blocks in smooth contact",
    "n": 3,
    "ground": 0,
    "joints": [
      {
        "id": "J1",
        "type": "P",
        "members": [
          0,
          1
        ]
      },
      {
        "id": "J2",
        "type": "P",
        "members": [
          0,
          2
        ]
      },
      {
        "id": "J3",
        "type": "H",
        "members": [
          1,
          2
        ]
      }
    ],
    "assumptions": "Reserve assessment: maintained normal constraint, both guide directions along +x; contact normal along +x at the opposed vertical faces (at least one guide must project nontrivially onto the normal); no friction",
    "geometrySI": {
      "kind": "opposed-guides",
      "guideDirections": [
        [
          1,
          0
        ],
        [
          1,
          0
        ]
      ],
      "contactNormal": [
        1,
        0
      ]
    }
  },
  {
    "id": "M02-F20",
    "name": "Detached pair",
    "n": 4,
    "ground": 0,
    "joints": [
      {
        "id": "J1",
        "type": "R",
        "members": [
          0,
          1
        ]
      },
      {
        "id": "J2",
        "type": "R",
        "members": [
          2,
          3
        ]
      }
    ],
    "assumptions": "Reserve assessment: two components, unsupported as a single grounded mechanism"
  },
  {
    "id": "M02-F21",
    "name": "Four moving bodies in an open chain",
    "n": 5,
    "ground": 0,
    "joints": [
      {
        "id": "J1",
        "type": "R",
        "members": [
          0,
          1
        ]
      },
      {
        "id": "J2",
        "type": "P",
        "members": [
          1,
          2
        ]
      },
      {
        "id": "J3",
        "type": "R",
        "members": [
          2,
          3
        ]
      },
      {
        "id": "J4",
        "type": "R",
        "members": [
          3,
          4
        ]
      }
    ],
    "assumptions": "Unseen practice: one P and three R locations"
  },
  {
    "id": "M02-F22",
    "name": "Common grounded four-body pin and distal arm",
    "n": 5,
    "ground": 0,
    "joints": [
      {
        "id": "J1",
        "type": "R",
        "members": [
          0,
          1,
          2,
          3
        ]
      },
      {
        "id": "J2",
        "type": "R",
        "members": [
          3,
          4
        ]
      }
    ],
    "assumptions": "Unseen practice: quaternary pin plus binary pin"
  },
  {
    "id": "M02-F23",
    "name": "Unequal straight-line locked triangle",
    "n": 3,
    "ground": 0,
    "joints": [
      {
        "id": "J1",
        "type": "R",
        "members": [
          0,
          1
        ]
      },
      {
        "id": "J2",
        "type": "R",
        "members": [
          1,
          2
        ]
      },
      {
        "id": "J3",
        "type": "R",
        "members": [
          2,
          0
        ]
      }
    ],
    "assumptions": "A=(0,0), B=(3,0), C=(1,0) m; moving lengths 1 and 2 m; unseen practice, singular",
    "geometrySI": {
      "kind": "triangle",
      "A_m": [
        0,
        0
      ],
      "B_m": [
        3,
        0
      ],
      "C_m": [
        1,
        0
      ],
      "squaredLengths_m2": [
        1,
        4
      ]
    }
  }
] satisfies CaseDefinition[]);
export const caseIds=Object.freeze(cases.map(c=>c.id));
export function findCase(id:unknown):CaseDefinition|undefined{return cases.find(c=>c.id===id);}
export const defaultCase='M02-F01';
export const jointNames:Readonly<Record<JointKind,string>>=Object.freeze({R:'Revolute pin',P:'Prismatic guide',H:'Maintained smooth planar contact'});
