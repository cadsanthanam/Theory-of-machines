// M02 SSOT §2.2; literal curated input inventory, not reference outputs.
// Source B06: 526e38f394035c724acbb8c70f8836ffe3b7ad82; SSOT blob 3c546450f24e88b9cfc09c0e21035929def18e29.
import {immutableJson} from '../../src/shared/scientific-run';
export type JointKind='R'|'P'|'H';
export interface PhysicalJoint {id:string;type:JointKind;members:number[]}
export interface Topology {n:number;ground:0;joints:PhysicalJoint[]}
export interface CaseDefinition extends Topology {id:string;name:string}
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
  },
  {
    "id": "M02-F11",
    "name": "Frame only",
    "n": 1,
    "ground": 0,
    "joints": []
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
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
    ]
  }
] satisfies CaseDefinition[]);
export const caseIds=Object.freeze(cases.map(c=>c.id));
export function findCase(id:unknown):CaseDefinition|undefined{return cases.find(c=>c.id===id);}
export const defaultCase='M02-F01';
export const jointNames:Readonly<Record<JointKind,string>>=Object.freeze({R:'Revolute pin',P:'Prismatic guide',H:'Maintained smooth planar contact'});
