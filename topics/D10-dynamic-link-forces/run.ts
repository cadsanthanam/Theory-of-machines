// D10 run adapter (master S2; topic SSOT 2.8 and 4.1). It calls the D10 model and repackages the answer; it solves nothing.
// The plane is a word, so the run takes the model's own parameter object, checked by the model's own rules.
import { defineStructuredSweptRun, wholeRangeWith } from '../../src/shared/plant/bench/runAdapter';
import type { SweepDomain } from '../../src/shared/plant/bench/runAdapter';
import type { Outcome } from '../../src/shared/scientific-run';
import { CONVENTION_ID, CURVE_INTERVALS, EXTREME_INTERVALS, MODEL_ID, d10Query, d10Run, validateD10Params } from './model';
import type { D10Params, D10Run } from './model';
import { metadata } from './topic';

/** The crank angles of the run, and beside them the model's own data for the whole turn. */
export type D10SweptData = SweepDomain & { readonly results: D10Run };

const crankAngle = { label: 'crank angle from the frame line', unitSI: 'rad', minSI: 0, maxSI: 2 * Math.PI } as const;

export const dynamicLinkForcesRun = defineStructuredSweptRun({
  topicId: metadata.id,
  modelId: MODEL_ID,
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    crankM: { label: 'crank length', unitSI: 'm' },
    couplerM: { label: 'coupler length', unitSI: 'm' },
    rockerM: { label: 'rocker length', unitSI: 'm' },
    frameM: { label: 'frame length', unitSI: 'm' },
    branch: { label: 'assembly, +1 open', unitSI: '1' },
    crankSpeedRadPerS: { label: 'steady crank speed, counter-clockwise positive', unitSI: 'rad/s' },
    crankMassKg: { label: 'crank mass', unitSI: 'kg' },
    couplerMassKg: { label: 'coupler mass', unitSI: 'kg' },
    couplerInertiaKgM2: { label: 'coupler moment of inertia about its mass centre', unitSI: 'kg·m²' },
    rockerMassKg: { label: 'rocker mass', unitSI: 'kg' },
    rockerInertiaKgM2: { label: 'rocker moment of inertia about its mass centre', unitSI: 'kg·m²' },
    plane: { label: 'plane of the linkage, horizontal or vertical', unitSI: '' },
    rockerLoadCoupleNm: { label: 'load couple on the rocker, counter-clockwise positive', unitSI: 'N·m' },
  },
  // Topic SSOT 2.8: closed form at each angle; the curve and the greatest values of the run are sampled.
  solver: {
    method: { label: 'method', unitSI: '', value: 'closed form, rocker first' },
    curveIntervals: { label: 'intervals of the torque curve over a turn', unitSI: '', value: CURVE_INTERVALS },
    extremeIntervals: { label: 'intervals of the grid for the greatest values and the mean', unitSI: '', value: EXTREME_INTERVALS },
  },
  coordinate: crankAngle,
  read: (raw) => validateD10Params(raw),
  solve: (p: D10Params): Outcome<D10SweptData> => {
    const r = d10Run(p);
    if (r.status !== 'valid' && r.status !== 'event-limited') return { status: r.status, diagnostics: r.diagnostics };
    // A turn that meets a bad angle ends at the last good one.
    const whole = r.status === 'valid', end = whole ? crankAngle.maxSI : r.data.turn.lastGoodAngleRad!;
    const range = wholeRangeWith({ ...crankAngle, maxSI: end }, whole, r.data).data as D10SweptData;
    const events = r.data.turn.rockerStopsRad.map((atSI) => ({ atSI, kind: 'rocker-stop' }));
    return { status: r.status, data: { ...range, events }, diagnostics: r.diagnostics };
  },
  at: (p: D10Params, theta) => d10Query({ params: p }, theta),
});
