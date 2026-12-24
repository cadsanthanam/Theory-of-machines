// D01 run adapter (master S2; topic SSOT 2.7). It calls the D01 model and repackages the answer; it solves nothing.
// The gas load is not one number, so the run takes the model's own parameter object, checked by the model's own rules.
import { defineStructuredSweptRun, wholeRangeWith } from '../../src/shared/plant/bench/runAdapter';
import { CONVENTION_ID, MODEL_ID, d01ForcesAt, d01Run, validateD01Params } from './model';
import type { D01Params, D01RunData } from './model';
import type { SweepDomain } from '../../src/shared/plant/bench/runAdapter';
import type { Outcome } from '../../src/shared/scientific-run';

/** The crank angles of the run, and beside them the model's own data for the whole cycle. */
export type D01SweptData = SweepDomain & { readonly results: D01RunData };
import { metadata } from './topic';

const crankAngle = { label: 'crank angle from the extended stop', unitSI: 'rad', minSI: 0, maxSI: 4 * Math.PI } as const;

export const sliderCrankForcesRun = defineStructuredSweptRun({
  topicId: metadata.id,
  modelId: MODEL_ID,
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    crankRadiusM: { label: 'crank radius', unitSI: 'm' },
    rodLengthM: { label: 'rod length', unitSI: 'm' },
    reciprocatingMassKg: { label: 'mass moving with the piston', unitSI: 'kg' },
    crankSpeedRadS: { label: 'steady crank speed, counter-clockwise positive', unitSI: 'rad/s' },
    strokeElevationDeg: { label: 'direction of the line of stroke above the horizontal', unitSI: 'degree' },
    gasLoad: { label: 'gas load on the piston, positive toward the shaft', unitSI: 'N, Pa and m by its kind' },
  },
  // Topic SSOT 2.8 and 4.1: closed form at each angle; the curve and the extremes of the run are sampled and refined.
  solver: {
    method: { label: 'method', unitSI: '', value: 'closed form' },
    curveStepDeg: { label: 'step of the torque curve', unitSI: 'degree', value: 1 },
    extremaGrid: { label: 'grid for the greatest values over a turn', unitSI: '', value: 3600 },
    goldenMaxIter: { label: 'greatest number of refinement steps', unitSI: '', value: 200 },
  },
  coordinate: crankAngle,
  read: (raw) => validateD01Params(raw),
  solve: (p: D01Params): Outcome<D01SweptData> => {
    const r = d01Run(p);
    if (r.status !== 'valid') return { status: r.status === 'event-limited' ? 'infeasible' : r.status, diagnostics: r.diagnostics };
    // One turn, or two when the gas loads repeat only over two.
    const range = wholeRangeWith({ ...crankAngle, maxSI: r.data.cycleSpanRad }, true, r.data!);
    return { ...range, diagnostics: r.diagnostics };
  },
  at: (p: D01Params, theta) => d01ForcesAt(p, theta),
});
