import type {DyadParameters,ModelId} from './model';
// Exact SI givens extracted from the pinned static fixtures, never expected outputs.
export const presets:Readonly<Record<string,{modelId:ModelId;parametersSI:DyadParameters}>>={
  "V002": {
    "modelId": "M08-dyad2-exact",
    "parametersSI": {
      "pointsSI": [
        [
          0,
          0
        ],
        [
          0.06,
          0
        ]
      ],
      "offsetSI": 0.04
    }
  },
  "V003-zero": {
    "modelId": "M08-dyad2-exact",
    "parametersSI": {
      "pointsSI": [
        [
          0,
          0
        ],
        [
          0.06,
          0
        ]
      ],
      "offsetSI": 0
    }
  },
  "V003-negative": {
    "modelId": "M08-dyad2-exact",
    "parametersSI": {
      "pointsSI": [
        [
          0,
          0
        ],
        [
          0.06,
          0
        ]
      ],
      "offsetSI": -0.04
    }
  },
  "V004": {
    "modelId": "M08-dyad3-exact",
    "parametersSI": {
      "pointsSI": [
        [
          0,
          0
        ],
        [
          0.06,
          0
        ],
        [
          0,
          0.08
        ]
      ]
    }
  },
  "V006": {
    "modelId": "M08-dyad3-exact",
    "parametersSI": {
      "pointsSI": [
        [
          0,
          0
        ],
        [
          0.06,
          0
        ],
        [
          0.12,
          0
        ]
      ]
    }
  },
  "V007": {
    "modelId": "M08-dyad3-exact",
    "parametersSI": {
      "pointsSI": [
        [
          0,
          0
        ],
        [
          0.06,
          0
        ],
        [
          0.06,
          0
        ]
      ]
    }
  },
  "V008": {
    "modelId": "M08-dyad3-exact",
    "parametersSI": {
      "pointsSI": [
        [
          0,
          0
        ],
        [
          0.06,
          0
        ],
        [
          0.12,
          0.000001
        ]
      ]
    }
  },
  "V005": {
    "modelId": "M08-dyad2-exact",
    "parametersSI": {
      "pointsSI": [
        [
          0,
          0
        ],
        [
          0,
          0.08
        ]
      ],
      "offsetSI": -0.03
    }
  },
  "V001": {
    "modelId": "M08-dyad3-exact",
    "parametersSI": {
      "pointsSI": [
        [
          0,
          0
        ],
        [
          2,
          0
        ],
        [
          0,
          2
        ]
      ]
    }
  },
  "V009-three": {
    "modelId": "M08-dyad3-exact",
    "parametersSI": {
      "pointsSI": [
        [
          0.01,
          0.02
        ],
        [
          0.07,
          0.02
        ],
        [
          0.01,
          0.1
        ]
      ]
    }
  },
  "V033-two": {
    "modelId": "M08-dyad2-exact",
    "parametersSI": {
      "pointsSI": [
        [
          0.02,
          0.01
        ],
        [
          0.1,
          0.01
        ]
      ],
      "offsetSI": -0.03
    }
  },
  "V038-primary": {
    "modelId": "M08-dyad3-exact",
    "parametersSI": {
      "pointsSI": [
        [
          0.02,
          0.01
        ],
        [
          0.1,
          0.01
        ],
        [
          0.02,
          -0.07
        ]
      ]
    }
  },
  "V033-collinear": {
    "modelId": "M08-dyad3-exact",
    "parametersSI": {
      "pointsSI": [
        [
          0.02,
          0.01
        ],
        [
          0.1,
          0.01
        ],
        [
          0.18,
          0.01
        ]
      ]
    }
  },
  "V044-P010-primary-duplicate": {
    "modelId": "M08-dyad3-exact",
    "parametersSI": {
      "pointsSI": [
        [
          0.02,
          0.01
        ],
        [
          0.1,
          0.01
        ],
        [
          0.02,
          0.01
        ]
      ]
    }
  },
  "V044-P010-primary-near": {
    "modelId": "M08-dyad3-exact",
    "parametersSI": {
      "pointsSI": [
        [
          0.02,
          0.01
        ],
        [
          0.1,
          0.01
        ],
        [
          0.18,
          0.010001
        ]
      ]
    }
  },
  "V048-two": {
    "modelId": "M08-dyad2-exact",
    "parametersSI": {
      "pointsSI": [
        [
          -0.015,
          0.005
        ],
        [
          -0.015,
          0.065
        ]
      ],
      "offsetSI": 0.04
    }
  },
  "V048-three": {
    "modelId": "M08-dyad3-exact",
    "parametersSI": {
      "pointsSI": [
        [
          -0.015,
          0.005
        ],
        [
          -0.015,
          0.065
        ],
        [
          0.045,
          0.005
        ]
      ]
    }
  },
  "V048-collinear": {
    "modelId": "M08-dyad3-exact",
    "parametersSI": {
      "pointsSI": [
        [
          -0.015,
          0.005
        ],
        [
          -0.015,
          0.065
        ],
        [
          -0.015,
          0.125
        ]
      ]
    }
  },
  "V048-duplicate": {
    "modelId": "M08-dyad3-exact",
    "parametersSI": {
      "pointsSI": [
        [
          -0.015,
          0.005
        ],
        [
          -0.015,
          0.065
        ],
        [
          -0.015,
          0.005
        ]
      ]
    }
  },
  "V048-near": {
    "modelId": "M08-dyad3-exact",
    "parametersSI": {
      "pointsSI": [
        [
          -0.015,
          0.005
        ],
        [
          -0.015,
          0.065
        ],
        [
          -0.014999,
          0.125
        ]
      ]
    }
  }
};
export const practicePresets=['V002','V005','V004','V001','V009-three'] as const;
