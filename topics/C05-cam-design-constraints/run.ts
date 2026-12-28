// C05 run adapter (master S2; topic SSOT 2.6 and 2.9). It calls the C05 design model and repackages the answer; it solves nothing.
// The cam to be judged is a set of values of its own, so the parameters are read by the model's own check and recorded as it returns them.
import { defineStructuredSweptRun } from '../../src/shared/plant/bench/runAdapter';
import { CONVENTION_ID, MODEL_ID, query, solve, validate } from './model';
import type { DesignInput } from './model';
import { metadata } from './topic';

export const designRun = defineStructuredSweptRun({
  topicId: metadata.id,
  modelId: MODEL_ID,
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    camModel: { label: 'which kind of follower', unitSI: '' },
    cam: { label: 'the cam to be judged', unitSI: '' },
    limit: { label: 'largest pressure angle allowed', unitSI: 'rad' },
    change: { label: 'what to change', unitSI: '' },
    searchFrom: { label: 'start of the search range', unitSI: '' },
    searchTo: { label: 'end of the search range', unitSI: '' },
  },
  // The specification names no solver setting: only the versions of other topics' models are recorded.
  solver: {},
  coordinate: { label: 'cam angle from the start of the rise', unitSI: 'rad', minSI: 0, maxSI: 2 * Math.PI },
  read: validate,
  solve: (p: DesignInput) => solve(p),
  at: (p, theta) => query(p, theta),
});
