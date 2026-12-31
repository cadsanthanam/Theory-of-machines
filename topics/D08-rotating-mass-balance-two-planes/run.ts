// D08 run adapter (master S2; topic SSOT 2.6 and 2.8). It calls the D08 model and repackages the answer; it solves nothing.
// The masses are a list and the planes, radii, bearings and balance masses are objects, so the run takes the model's own parameter object,
// checked by the model's own rules. The arrow sum and the zero rule come from the one-plane topic's model, whose version is recorded.
import { defineStructuredSweptRun } from '../../src/shared/plant/bench/runAdapter';
import type { Outcome } from '../../src/shared/scientific-run';
import { CONVENTION_ID, MODEL_ID, query, snapshotOf, solve, validate } from './model';
import type { Params, QueryData, RunData } from './model';
import { metadata } from './topic';

/** The rotor angle: one turn. The shaft's pose and the forces are closed forms at any angle of it (SSOT 2.8). */
export const ROTOR_ANGLE = { label: 'rotor angle from the 0 degree line, counter-clockwise seen from the right-hand end', unitSI: 'rad', minSI: 0, maxSI: 2 * Math.PI } as const;

const solved = (p: Params): Outcome<RunData> => solve(snapshotOf(p));

export const twoPlaneBalanceRun = defineStructuredSweptRun<Params, RunData, QueryData>({
  topicId: metadata.id,
  modelId: MODEL_ID,
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    masses: { label: 'masses on the shaft: mass, radius, angle and position along the shaft of each', unitSI: 'kg, m and rad' },
    planes: { label: 'positions of the balance planes L and M along the shaft', unitSI: 'm' },
    correctionRadii: { label: 'radius of the balance mass in each plane', unitSI: 'm' },
    bearings: { label: 'positions of the bearings A and B along the shaft', unitSI: 'm' },
    speedRadPerS: { label: 'speed of the shaft, counter-clockwise seen from the right-hand end', unitSI: 'rad/s' },
    referenceM: { label: 'plane about which the couple is shown, when it is not plane L', unitSI: 'm' },
    trial: { label: 'balance masses placed by the learner in planes L and M, when there are any', unitSI: 'kg and rad' },
  },
  // No setting of its own (SSOT 2.2); the shared adapter adds the one-plane model's version, which the model expects.
  solver: {},
  coordinate: ROTOR_ANGLE,
  read: (raw) => validate(raw),
  solve: solved,
  // The model's query reads only the parameters and the result of a run, so both are rebuilt from the parameters here.
  at: (p, phiRad) => query({ runId: '', input: snapshotOf(p), result: solved(p) }, phiRad),
});
