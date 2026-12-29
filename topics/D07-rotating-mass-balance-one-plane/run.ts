// D07 run adapter (master S2; topic SSOT 2.6 and 2.8). It calls the D07 model and repackages the answer; it solves nothing.
// The masses are a list and the balance is an object, so the run takes the model's own parameter object, checked by the model's own rules.
import { defineStructuredSweptRun } from '../../src/shared/plant/bench/runAdapter';
import type { Outcome } from '../../src/shared/scientific-run';
import { CONVENTION_ID, MODEL_ID, query, snapshotOf, solve, validate } from './model';
import type { Params, QueryData, RunData } from './model';
import { metadata } from './topic';

/** The rotor angle: one turn. The disc's pose and the force are closed forms at any angle of it (SSOT 2.8). */
export const ROTOR_ANGLE = { label: 'rotor angle from the 0 degree line, counter-clockwise', unitSI: 'rad', minSI: 0, maxSI: 2 * Math.PI } as const;

const solved = (p: Params): Outcome<RunData> => solve(snapshotOf(p));

export const onePlaneBalanceRun = defineStructuredSweptRun<Params, RunData, QueryData>({
  topicId: metadata.id,
  modelId: MODEL_ID,
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    masses: { label: 'masses on the disc: mass, radius and angle of each', unitSI: 'kg, m and rad' },
    speedRadPerS: { label: 'speed of the disc, counter-clockwise', unitSI: 'rad/s' },
    correction: { label: 'balance mass: add or remove, at a given radius or of a given mass', unitSI: 'm or kg by what is given' },
    trialMass: { label: 'mass placed by the learner, when there is one', unitSI: 'kg, m and rad' },
  },
  // The specification's solver configuration is empty (SSOT 2.2), so the model accepts this run's snapshot as it is.
  solver: {},
  coordinate: ROTOR_ANGLE,
  read: (raw) => validate(raw),
  solve: solved,
  // The model's query reads only the parameters and the result of a run, so both are rebuilt from the parameters here.
  at: (p, phiRad) => query({ runId: '', input: snapshotOf(p), result: solved(p) }, phiRad),
});
