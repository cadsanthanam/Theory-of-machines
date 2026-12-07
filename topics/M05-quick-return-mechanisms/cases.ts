// Pinned independent case inputs only; no scientific output or runtime oracle is imported.
import type {Mode,Parameters} from './model';
export interface CaseSpec {id:string;mode:Mode;parameters:Parameters}
export const caseSpecs:readonly CaseSpec[]=[
  {
    "id": "F-C1",
    "mode": "M05-CSL",
    "parameters": {
      "d": 0.3,
      "r": 0.12,
      "L": 0.2,
      "rodLength": 0.3,
      "omega": 6.283185307179586
    }
  },
  {
    "id": "F-C2",
    "mode": "M05-CSL",
    "parameters": {
      "d": 0.2,
      "r": 0.1,
      "L": 0.18,
      "rodLength": 0.27,
      "omega": 3.141592653589793
    }
  },
  {
    "id": "F-C3",
    "mode": "M05-CSL",
    "parameters": {
      "d": 0.25,
      "r": 0.15,
      "L": 0.2,
      "rodLength": 0.3,
      "omega": 6.283185307179586
    }
  },
  {
    "id": "F-C4",
    "mode": "M05-CSL",
    "parameters": {
      "d": 0.25,
      "r": 0.10847093477938953,
      "L": 0.16,
      "rodLength": 0.24,
      "omega": 6.283185307179586
    }
  },
  {
    "id": "F-C5",
    "mode": "M05-CSL",
    "parameters": {
      "d": 0.24,
      "r": 0.14963755244609603,
      "L": 0.15,
      "rodLength": 0.25,
      "omega": 9.42477796076938
    }
  },
  {
    "id": "F-C0",
    "mode": "M05-CSL",
    "parameters": {
      "d": 0.2,
      "r": 0,
      "L": 0.18,
      "rodLength": 0.27,
      "omega": 3.141592653589793
    }
  },
  {
    "id": "F-C8",
    "mode": "M05-CSL",
    "parameters": {
      "d": 0.2,
      "r": 0.16,
      "L": 0.18,
      "rodLength": 0.198,
      "omega": 12.566370614359172
    }
  },
  {
    "id": "F-W1",
    "mode": "M05-WH",
    "parameters": {
      "d": 0.05,
      "r": 0.075,
      "L": 0.06,
      "rodLength": 0.15,
      "omega": 6.283185307179586
    }
  },
  {
    "id": "F-W2",
    "mode": "M05-WH",
    "parameters": {
      "d": 0.04,
      "r": 0.08,
      "L": 0.05,
      "rodLength": 0.12,
      "omega": 3.141592653589793
    }
  },
  {
    "id": "F-W3",
    "mode": "M05-WH",
    "parameters": {
      "d": 0.06,
      "r": 0.1,
      "L": 0.07,
      "rodLength": 0.16,
      "omega": 6.283185307179586
    }
  },
  {
    "id": "F-W4",
    "mode": "M05-WH",
    "parameters": {
      "d": 0.04338837391175582,
      "r": 0.1,
      "L": 0.08,
      "rodLength": 0.15,
      "omega": 6.283185307179586
    }
  },
  {
    "id": "F-W5",
    "mode": "M05-WH",
    "parameters": {
      "d": 0.07481877622304801,
      "r": 0.12,
      "L": 0.08,
      "rodLength": 0.18,
      "omega": 9.42477796076938
    }
  },
  {
    "id": "F-W0",
    "mode": "M05-WH",
    "parameters": {
      "d": 0,
      "r": 0.1,
      "L": 0.08,
      "rodLength": 0.15,
      "omega": 6.283185307179586
    }
  },
  {
    "id": "F-W8",
    "mode": "M05-WH",
    "parameters": {
      "d": 0.08,
      "r": 0.1,
      "L": 0.08,
      "rodLength": 0.088,
      "omega": 12.566370614359172
    }
  },
  {
    "id": "F-C1R",
    "mode": "M05-CSL",
    "parameters": {
      "d": 0.3,
      "r": 0.15,
      "L": 0.2,
      "rodLength": 0.3,
      "omega": 6.283185307179586
    }
  },
  {
    "id": "F-C1N",
    "mode": "M05-CSL",
    "parameters": {
      "d": 0.3,
      "r": 0.12,
      "L": 0.2,
      "rodLength": 0.3,
      "omega": 12.566370614359172
    }
  },
  {
    "id": "F-C4typed",
    "mode": "M05-CSL",
    "parameters": {
      "d": 0.25,
      "r": 0.108471,
      "L": 0.16,
      "rodLength": 0.24,
      "omega": 6.283185307179586
    }
  },
  {
    "id": "F-W4typed",
    "mode": "M05-WH",
    "parameters": {
      "d": 0.043388,
      "r": 0.1,
      "L": 0.08,
      "rodLength": 0.15,
      "omega": 6.283185307179586
    }
  },
  {
    "id": "F-C5typed",
    "mode": "M05-CSL",
    "parameters": {
      "d": 0.24,
      "r": 0.149638,
      "L": 0.15,
      "rodLength": 0.25,
      "omega": 9.42477796076938
    }
  },
  {
    "id": "F-W5typed",
    "mode": "M05-WH",
    "parameters": {
      "d": 0.074819,
      "r": 0.12,
      "L": 0.08,
      "rodLength": 0.18,
      "omega": 9.42477796076938
    }
  },
  {
    "id": "F-Cscale",
    "mode": "M05-CSL",
    "parameters": {
      "d": 0.45,
      "r": 0.18,
      "L": 0.3,
      "rodLength": 0.45,
      "omega": 6.283185307179586
    }
  },
  {
    "id": "F-Wscale",
    "mode": "M05-WH",
    "parameters": {
      "d": 0.075,
      "r": 0.1125,
      "L": 0.09,
      "rodLength": 0.225,
      "omega": 6.283185307179586
    }
  },
  {
    "id": "F-A003Cstart",
    "mode": "M05-CSL",
    "parameters": {
      "d": 0.2,
      "r": 0.12,
      "L": 0.18,
      "rodLength": 0.27,
      "omega": 3.141592653589793
    }
  },
  {
    "id": "F-A003Wstart",
    "mode": "M05-WH",
    "parameters": {
      "d": 0.05,
      "r": 0.08,
      "L": 0.05,
      "rodLength": 0.12,
      "omega": 3.141592653589793
    }
  },
  {
    "id": "F-Clower",
    "mode": "M05-CSL",
    "parameters": {
      "d": 0.5,
      "r": 0.005,
      "L": 0.02,
      "rodLength": 0.022,
      "omega": 1.0471975511965976
    }
  },
  {
    "id": "F-Wnearzero",
    "mode": "M05-WH",
    "parameters": {
      "d": 1e-9,
      "r": 0.5,
      "L": 0.3,
      "rodLength": 0.33,
      "omega": 1.0471975511965976
    }
  },
  {
    "id": "F-Csmall",
    "mode": "M05-CSL",
    "parameters": {
      "d": 0.02,
      "r": 0.016,
      "L": 0.02,
      "rodLength": 0.022,
      "omega": 12.566370614359172
    }
  },
  {
    "id": "F-Wlarge",
    "mode": "M05-WH",
    "parameters": {
      "d": 0.4,
      "r": 0.5,
      "L": 0.3,
      "rodLength": 0.33,
      "omega": 12.566370614359172
    }
  },
  {
    "id": "F-A008C",
    "mode": "M05-CSL",
    "parameters": {
      "d": 0.2,
      "r": 0.05,
      "L": 0.16,
      "rodLength": 0.24,
      "omega": 7.853981633974483
    }
  },
  {
    "id": "F-A008W",
    "mode": "M05-WH",
    "parameters": {
      "d": 0.025,
      "r": 0.1,
      "L": 0.05,
      "rodLength": 0.1,
      "omega": 7.853981633974483
    }
  },
  {
    "id": "F-P009outsideC",
    "mode": "M05-CSL",
    "parameters": {
      "d": 0.24,
      "r": 0.150136,
      "L": 0.15,
      "rodLength": 0.25,
      "omega": 9.42477796076938
    }
  },
  {
    "id": "F-P009insideC",
    "mode": "M05-CSL",
    "parameters": {
      "d": 0.24,
      "r": 0.150112,
      "L": 0.15,
      "rodLength": 0.25,
      "omega": 9.42477796076938
    }
  },
  {
    "id": "F-P009outsideW",
    "mode": "M05-WH",
    "parameters": {
      "d": 0.075068,
      "r": 0.12,
      "L": 0.08,
      "rodLength": 0.18,
      "omega": 9.42477796076938
    }
  },
  {
    "id": "F-A003outside",
    "mode": "M05-CSL",
    "parameters": {
      "d": 0.2,
      "r": 0.100626,
      "L": 0.18,
      "rodLength": 0.27,
      "omega": 3.141592653589793
    }
  },
  {
    "id": "F-Wtiny",
    "mode": "M05-WH",
    "parameters": {
      "d": 1e-12,
      "r": 0.1,
      "L": 0.08,
      "rodLength": 0.15,
      "omega": 6.283185307179586
    }
  }
];
export function getCase(id:string):CaseSpec{const c=caseSpecs.find(x=>x.id===id);if(!c)throw Error('Unknown geometry case.');return c;}
export const modeName=(mode:Mode)=>mode==='M05-CSL'?'Crank and slotted lever':'Whitworth';
