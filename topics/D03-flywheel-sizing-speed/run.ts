// D03 run adapter (master S2; topic SSOT 4.1). It calls the D03 model and repackages the answer; it solves nothing.
// A torque curve is not one number, so the run takes the model's own parameter object, checked by the model's own rules.
// The coordinate is the crank angle over one cycle. A flywheel that stops has a range only up to the angle of the stall.
import { defineStructuredSweptRun, wholeRangeWith } from '../../src/shared/plant/bench/runAdapter';
import type { SweepDomain } from '../../src/shared/plant/bench/runAdapter';
import type { Outcome } from '../../src/shared/scientific-run';
import { CYCLE_SPAN_MAX_RAD } from '../D02-turning-moment-energy/model';
import { CONVENTION_ID, LIMIT_REL_TOL, MODEL_ID, TIME_HALVINGS, d03Query, d03Run } from './model';
import type { D03Params, D03Query, D03Run } from './model';
import { metadata } from './topic';

export type D03SweptData = SweepDomain & { readonly results: D03Run };

const coordinate = { label: 'crank angle', unitSI: 'rad', minSI: 0, maxSI: CYCLE_SPAN_MAX_RAD } as const;

/** The last case asked about, so that checking it and reading many angles of it solve it once. */
let last: { key: string; run: Outcome<D03Run> } | null = null;
function solved(p: D03Params): Outcome<D03Run> {
  const key = JSON.stringify(p);
  if (last?.key !== key) last = { key, run: d03Run(p) };
  return last.run;
}

/** The angles the speed curve covers. A stall ends the range, which may run past the end of the cycle into the next one. */
function rangeOf(results: D03Run): SweepDomain {
  const curve = results.energyRun.kind === 'curve' ? results.energyRun : null;
  const base = { coordinate: coordinate.label, unitSI: coordinate.unitSI, intervals: [] as SweepDomain['intervals'], events: [] as SweepDomain['events'], periodic: false };
  if (!curve || !results.validIntervalRad) return base;
  const span = curve.cycleSpanRad, [from, to] = results.validIntervalRad;
  const piece = (minSI: number, maxSI: number) => ({ minSI, maxSI, includeMin: true, includeMax: true });
  if (to <= span) return { ...base, intervals: [piece(from, to)], events: [{ atSI: to, kind: 'stall' }] };
  return { ...base, intervals: [piece(0, to - span), piece(from, span)], events: [{ atSI: to - span, kind: 'stall' }] };
}

export const flywheelSpeedRun = defineStructuredSweptRun<D03Params, D03SweptData, D03Query>({
  topicId: metadata.id,
  modelId: MODEL_ID,
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    energy: { label: 'turning moment curve and load', unitSI: '' },
    inertiaKgM2: { label: 'flywheel inertia', unitSI: 'kg m^2' },
    speed: { label: 'given speed', unitSI: 'rad/s' },
  },
  solver: {
    timeHalvings: { label: 'halvings of a time integral towards a stall', unitSI: '1', value: TIME_HALVINGS },
    limitRelTol: { label: 'lightest flywheel tolerance, relative', unitSI: '1', value: LIMIT_REL_TOL },
    plotStepDeg: { label: 'plot step in degrees', unitSI: '1', value: 2 },
  },
  coordinate,
  read: (raw) => {
    const r = solved(raw as D03Params);
    return r.status === 'invalid-input' ? { ok: false, diagnostics: r.diagnostics } : { ok: true, value: raw as D03Params };
  },
  solve: (p): Outcome<D03SweptData> => {
    const r = solved(p);
    // A flywheel with no running speed, and a curve that does not balance, give no result at all.
    if (r.status !== 'valid' && r.status !== 'event-limited') return { status: r.status, diagnostics: r.diagnostics };
    const results = r.data as D03Run;
    if (r.status === 'event-limited') return { status: 'event-limited', data: { ...rangeOf(results), results }, diagnostics: r.diagnostics };
    if (results.energyRun.kind !== 'curve') return { status: 'valid', data: { ...rangeOf(results), results }, diagnostics: r.diagnostics };
    const range = wholeRangeWith({ ...coordinate, maxSI: results.energyRun.cycleSpanRad }, true, results);
    return { ...range, diagnostics: r.diagnostics };
  },
  at: (p, theta) => {
    const r = solved(p);
    if (r.status === 'valid' || r.status === 'event-limited') return d03Query(r.data as D03Run, theta);
    return { status: r.status, diagnostics: r.diagnostics };
  },
});
