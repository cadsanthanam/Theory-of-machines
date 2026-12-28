// F02 run adapter (master S2; topic SSOT 2.7 and 2.8). It calls the F02 model and repackages the answer; it solves nothing.
// The collar choice and the operation are words, so the input is not a flat list of numbers and the structured swept adapter is used.
// The coordinate is the handle angle turned from the start of the operation, over one turn; a let-go run has no motion and the model
// refuses its query. The upstream F01 model version is recorded with the solver settings, so the parameters go to `solveScrew`.
import { defineStructuredSweptRun } from '../../src/shared/plant/bench/runAdapter';
import type { Run } from '../../src/shared/scientific-run';
import { CONVENTION_ID, MODEL_ID, MODEL_VERSION, TURN_RAD, query, solveScrew, validate } from './model';
import type { F02Data, F02Input } from './model';
import { metadata } from './topic';

export type ScrewRunInput = F02Input;

export const screwRun = defineStructuredSweptRun({
  topicId: metadata.id,
  modelId: MODEL_ID,
  modelVersion: MODEL_VERSION,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    loadN: { label: 'load along the axis of the screw', unitSI: 'N' },
    outsideDiameterM: { label: 'outside diameter of the thread', unitSI: 'm' },
    pitchM: { label: 'pitch of the thread', unitSI: 'm' },
    starts: { label: 'number of starts', unitSI: '1' },
    muThread: { label: 'coefficient of friction at the thread', unitSI: '1' },
    collar: { label: 'collar friction: none or given', unitSI: '' },
    collarMu: { label: 'coefficient of friction at the collar', unitSI: '1' },
    collarFrictionRadiusM: { label: 'friction radius of the collar', unitSI: 'm' },
    handleLengthM: { label: 'length of the handle', unitSI: 'm' },
    operation: { label: 'what is done with the handle: raise, lower or let-go', unitSI: '' },
  },
  // No setting of its own: the adapter records the F01 model version, which the model's `solve` requires (SSOT 2.7).
  solver: {},
  read: validate,
  solve: (p: ScrewRunInput) => solveScrew(p),
  // `query` of the model reads the parameters and the result of a run, so the run is solved again from the recorded parameters.
  coordinate: { label: 'handle angle turned from the start', unitSI: 'rad', minSI: 0, maxSI: TURN_RAD, roundedBounds: true },
  at: (p, psiRad) => query({ input: { parametersSI: p }, result: solveScrew(p) } as Run<F02Input, F02Data>, psiRad),
});
