// D07 run adapter (master S2; topic SSOT 2.6 and 2.8). It calls the D07 model and repackages the answer; it solves nothing.
// The masses are a list and the balance is an object, so the run takes the model's own parameter object, checked by the model's own rules.
import { defineStructuredSweptRun } from '../../src/shared/plant/bench/runAdapter';
import type { Outcome } from '../../src/shared/scientific-run';
import { CONVENTION_ID, MODEL_ID, STANDARD_GRAVITY_M_S2, ZERO_FACTOR, query, snapshotOf, solve, validate } from './model';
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
  solver: {
    method: { label: 'method', unitSI: '', value: 'closed form' },
    standardGravity: { label: 'gravity of the knife-edge test', unitSI: 'm/s2', value: STANDARD_GRAVITY_M_S2 },
    zeroRule: { label: 'part of the sum of m r below which the unbalance counts as zero', unitSI: '1', value: ZERO_FACTOR },
  },
  coordinate: ROTOR_ANGLE,
  read: (raw) => validate(raw),
  solve: solved,
  // The model's query reads only the parameters and the result of a run, so both are rebuilt from the parameters here.
  at: (p, phiRad) => query({ runId: '', input: snapshotOf(p), result: solved(p) }, phiRad),
});
