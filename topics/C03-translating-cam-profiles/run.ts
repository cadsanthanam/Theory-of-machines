// C03 run adapter (master S2; topic SSOT 2.6 and 2.9). It calls the C03 translating-cam model and repackages the answer; it solves nothing.
// The motion program is a set of values of its own and the tip is a word, so the parameters are read by the model's own check and recorded as it returns them.
import { defineStructuredSweptRun } from '../../src/shared/plant/bench/runAdapter';
import { CONVENTION_ID, MODEL_ID, query, solve, validate } from './model';
import type { CamInput } from './model';
import { metadata } from './topic';

export const camRun = defineStructuredSweptRun({
  topicId: metadata.id,
  modelId: MODEL_ID,
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    program: { label: 'motion the follower must make', unitSI: '' },
    follower: { label: 'tip of the follower', unitSI: '' },
    baseRadius: { label: 'radius of the base circle', unitSI: 'm' },
    rollerRadius: { label: 'radius of the roller', unitSI: 'm' },
    offset: { label: 'distance of the follower line from the cam centre', unitSI: 'm' },
  },
  // The specification names no solver setting: only the versions of other topics' models are recorded.
  solver: {},
  coordinate: { label: 'cam angle from the start of the rise', unitSI: 'rad', minSI: 0, maxSI: 2 * Math.PI },
  read: validate,
  solve: (p: CamInput) => solve(p),
  at: (p, theta) => query(p, theta),
});
