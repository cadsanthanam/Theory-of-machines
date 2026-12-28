// D09 run adapter (master S2; topic SSOT 2.5, 2.6 and 2.8). It calls the D09 model and repackages the answer; it solves nothing.
// The cylinders are a list and the counterweight an optional object, so the run takes the model's own parameter object, checked by the
// model's own rules. The models whose equations D09 consumes (D01, K06, D07 and D08) are recorded with their versions.
import { defineStructuredSweptRun } from '../../src/shared/plant/bench/runAdapter';
import type { Outcome } from '../../src/shared/scientific-run';
import { CONVENTION_ID, MODEL_ID, query, snapshotOf, solve, validate } from './model';
import type { Params, QueryData, RunData } from './model';
import { metadata } from './topic';

/** The crank angle of cylinder 1: one turn, both ends included; 2π returns the values at 0 (SSOT 2.8). */
export const CRANK_ANGLE = { label: 'crank angle of cylinder 1 from the outer end of the stroke, counter-clockwise', unitSI: 'rad', minSI: 0, maxSI: 2 * Math.PI } as const;

const solved = (p: Params): Outcome<RunData> => solve(snapshotOf(p));

export const reciprocatingBalanceRun = defineStructuredSweptRun<Params, RunData, QueryData>({
  topicId: metadata.id,
  modelId: MODEL_ID,
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    crankRadiusM: { label: 'crank radius', unitSI: 'm' },
    rodLengthM: { label: 'length of the connecting rod', unitSI: 'm' },
    reciprocatingMassKg: { label: 'mass that moves with the piston, in each cylinder', unitSI: 'kg' },
    crankSpeedRadS: { label: 'crank speed, counter-clockwise', unitSI: 'rad/s' },
    cylinders: { label: 'cylinders in order along the shaft: crank angle and distance from the middle of the engine of each', unitSI: 'rad and m' },
    counterweight: { label: 'share of the mass times crank radius carried opposite the crank, and the radius of the counterweight', unitSI: '1 and m' },
  },
  // The specification names no solver setting: only the versions of other topics' models are recorded.
  solver: {},
  coordinate: CRANK_ANGLE,
  read: (raw) => validate(raw),
  solve: solved,
  // The model's query reads only the parameters and the result of a run, so both are rebuilt from the parameters here.
  at: (p, thetaRad) => query({ runId: '', input: snapshotOf(p), result: solved(p) }, thetaRad),
});
