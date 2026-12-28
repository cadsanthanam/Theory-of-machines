// C02 run adapter (master S2; topic SSOT 2.6 and 2.9). It calls the C02 motion-program model and repackages the answer; it solves nothing.
// The two laws are words, not numbers, so the parameters are read by the model's own check and recorded as it returns them.
import { defineStructuredSweptRun } from '../../src/shared/plant/bench/runAdapter';
import { CONVENTION_ID, MODEL_ID, query, solve, validate } from './model';
import type { MotionInput } from './model';
import { metadata } from './topic';

export const motionRun = defineStructuredSweptRun({
  topicId: metadata.id,
  modelId: MODEL_ID,
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    lift: { label: 'lift of the follower', unitSI: 'm' },
    riseAngle: { label: 'cam angle of the rise', unitSI: 'rad' },
    topDwell: { label: 'cam angle of the wait at the top', unitSI: 'rad' },
    returnAngle: { label: 'cam angle of the return', unitSI: 'rad' },
    bottomDwell: { label: 'cam angle of the wait at the bottom', unitSI: 'rad' },
    riseLaw: { label: 'law of the rise', unitSI: '' },
    returnLaw: { label: 'law of the return', unitSI: '' },
    camSpeed: { label: 'speed of the cam', unitSI: 'rad/s' },
  },
  // The specification names no solver setting: only the versions of other topics' models are recorded.
  solver: {},
  coordinate: { label: 'cam angle from the start of the rise', unitSI: 'rad', minSI: 0, maxSI: 2 * Math.PI },
  read: validate,
  solve: (p: MotionInput) => solve(p),
  at: (p, theta) => query(p, theta),
});
