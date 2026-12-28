// F03 run adapter (master S2; topic SSOT 2.6, 2.8). It calls the F03 model and repackages the answer; it solves nothing.
// The sweep coordinate is the radius on the face. Its range here is the widest the model allows; the model refuses a radius off the
// face of the case (`f03.radius-outside-face`).
import { defineStructuredSweptRun } from '../../src/shared/plant/bench/runAdapter';
import type { Run } from '../../src/shared/scientific-run';
import { CONVENTION_ID, F03_LIMITS, MODEL_ID, MODEL_VERSION, query, solveRubbingFace, validate } from './model';
import type { F03Data, F03Input } from './model';
import { metadata } from './topic';

export type FaceRunInput = F03Input;

export const faceRun = defineStructuredSweptRun({
  topicId: metadata.id,
  modelId: MODEL_ID,
  modelVersion: MODEL_VERSION,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    loadN: { label: 'load along the shaft', unitSI: 'N' },
    innerRadiusM: { label: 'inner radius', unitSI: 'm' },
    outerRadiusM: { label: 'outer radius', unitSI: 'm' },
    mu: { label: 'coefficient of friction', unitSI: '1' },
    speedRevPerMin: { label: 'shaft speed', unitSI: 'rev/min' },
    face: { label: 'face', unitSI: '' },
    halfAngleRad: { label: 'half-angle of a conical face', unitSI: 'rad' },
    collars: { label: 'number of collars', unitSI: '1' },
    allowedPressurePa: { label: 'allowed pressure', unitSI: 'Pa' },
  },
  solver: {},
  read: validate,
  solve: (p: FaceRunInput) => solveRubbingFace(p),
  coordinate: { label: 'radius on the face', unitSI: 'm', minSI: 0, maxSI: F03_LIMITS.outerRadiusM.max, roundedBounds: true },
  at: (p, radius) => query({ input: { parametersSI: p }, result: solveRubbingFace(p) } as Run<F03Input, F03Data>, radius),
});
