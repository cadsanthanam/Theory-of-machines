// F01 run adapter (master S2; topic SSOT 2.7 and 2.8). It calls the F01 model and repackages the answer; it solves nothing.
// The effort mode is a word, so the input is not a flat list of numbers and the structured swept adapter is used.
// The coordinate is the time since release. Its range here is the longest any run answers (the query cap); the end time of one run is
// `queryEndS` of its data, and the model itself refuses a later time.
import { defineStructuredSweptRun } from '../../src/shared/plant/bench/runAdapter';
import type { Run } from '../../src/shared/scientific-run';
import { CONVENTION_ID, MODEL_ID, MODEL_VERSION, QUERY_CAP_S, query, solveBlock, validate } from './model';
import type { F01Data, F01Input } from './model';
import { metadata } from './topic';

export type BlockRunInput = F01Input;

export const blockRun = defineStructuredSweptRun({
  topicId: metadata.id,
  modelId: MODEL_ID,
  modelVersion: MODEL_VERSION,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    massKg: { label: 'mass of the block', unitSI: 'kg' },
    slopeRad: { label: 'slope of the ramp from the horizontal', unitSI: 'rad' },
    muStatic: { label: 'coefficient of friction at rest', unitSI: '1' },
    muKinetic: { label: 'coefficient of friction while sliding', unitSI: '1' },
    effortMode: { label: 'how the applied force is set: given, start-up or limit-down', unitSI: '' },
    effortN: { label: 'applied force along its line', unitSI: 'N' },
    effortAngleRad: { label: 'angle of the force above the ramp', unitSI: 'rad' },
    gravityMPerS2: { label: 'gravitational acceleration', unitSI: 'm/s²' },
    runLengthM: { label: 'distance the block may slide', unitSI: 'm' },
  },
  // The model takes the empty record as its solver settings (SSOT 2.2), and it has no upstream model.
  solver: {},
  read: validate,
  solve: (p: BlockRunInput) => solveBlock(p),
  // `query` of the model reads only the result of a run, so the run is solved again from the recorded parameters.
  coordinate: { label: 'time since release', unitSI: 's', minSI: 0, maxSI: QUERY_CAP_S, roundedBounds: true },
  at: (p, timeS) => query({ result: solveBlock(p) } as Run<F01Input, F01Data>, timeS),
});
