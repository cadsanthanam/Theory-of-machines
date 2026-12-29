// D06 run adapter (master S2; topic SSOT 4.1). It calls the D06 model and repackages the answer; it solves nothing.
// A press case is not one number, so the run takes the model's own parameter object, checked by the model's own rules.
// The coordinate is the flywheel angle over one cycle. A timed operation has no flywheel angle and is not a case of this run.
// A flywheel that stops has a range only up to the angle of the stall. A motor too small keeps the energy and power figures.
import { defineStructuredSweptRun } from '../../src/shared/plant/bench/runAdapter';
import type { SweepDomain } from '../../src/shared/plant/bench/runAdapter';
import type { Outcome } from '../../src/shared/scientific-run';
import { CYCLE_SPAN_MAX_RAD } from '../D02-turning-moment-energy/model';
import type { D03Query } from '../D03-flywheel-sizing-speed/model';
import { CONVENTION_ID, MODEL_ID, SENTENCES, SPARE_REL_TOL, d06Query, d06Run } from './model';
import type { D06Params, D06Run } from './model';
import { metadata } from './topic';

export type D06SweptData = SweepDomain & { readonly results: D06Run };

const coordinate = { label: 'flywheel angle', unitSI: 'rad', minSI: 0, maxSI: CYCLE_SPAN_MAX_RAD } as const;

/** The last case asked about, so that checking it and reading many angles of it solve it once. */
let last: { key: string; run: Outcome<D06Run> } | null = null;
function solved(p: D06Params): Outcome<D06Run> {
  const key = JSON.stringify(p);
  if (last?.key !== key) last = { key, run: d06Run(p) };
  return last.run;
}

/** The angles the speed curve covers: none without a flywheel, the whole cycle, or up to the stall. */
function rangeOf(results: Partial<D06Run>): SweepDomain {
  const base = { coordinate: coordinate.label, unitSI: coordinate.unitSI, intervals: [] as SweepDomain['intervals'], events: [] as SweepDomain['events'], periodic: false };
  const span = results.cycleAngleRad;
  if (!results.flywheel || span?.status !== 'valid') return base;
  const stall = results.stallAngleRad;
  const end = stall?.status === 'valid' ? stall.valueSI : span.valueSI;
  return {
    ...base, periodic: stall?.status !== 'valid',
    intervals: [{ minSI: 0, maxSI: end, includeMin: true, includeMax: true }],
    events: stall?.status === 'valid' ? [{ atSI: end, kind: 'stall' }] : [],
  };
}

export const pressRun = defineStructuredSweptRun<D06Params, D06SweptData, D03Query>({
  topicId: metadata.id,
  modelId: MODEL_ID,
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    operation: { label: 'the punch, or the energy of an operation and its share', unitSI: '' },
    pulseShape: { label: 'shape of the torque pulse', unitSI: '' },
    cycleTimeS: { label: 'time for one cycle', unitSI: 's' },
    flywheelTurnsPerCycle: { label: 'flywheel turns for one operation', unitSI: '1' },
    motor: { label: 'motor', unitSI: '' },
    inertiaKgM2: { label: 'flywheel inertia', unitSI: 'kg m^2' },
    speed: { label: 'given speed', unitSI: 'rad/s' },
  },
  solver: {
    spareRelTol: { label: 'just-enough motor tolerance, relative', unitSI: '1', value: SPARE_REL_TOL },
    // The step of the samples SSOT 4.1 records. The screen draws its curves more coarsely (5.5-F38).
    plotStepDeg: { label: 'step of the exported samples', unitSI: 'degree', value: 1 },
  },
  coordinate,
  read: (raw) => {
    const p = raw as D06Params, r = solved(p);
    if (r.status === 'invalid-input') return { ok: false, diagnostics: r.diagnostics };
    if (p.operation.kind === 'timed') return { ok: false, diagnostics: [{ code: 'D06.mixed-schedule', message: SENTENCES.noAngle, fields: ['operation.kind'] }] };
    return { ok: true, value: p };
  },
  solve: (p): Outcome<D06SweptData> => {
    const r = solved(p);
    if (r.status === 'valid' || r.status === 'event-limited') return { status: r.status, data: { ...rangeOf(r.data), results: r.data }, diagnostics: r.diagnostics };
    // A motor too small keeps the energy and power figures; a refusal with nothing to keep gives no result.
    if (!r.data) return { status: r.status, diagnostics: r.diagnostics };
    return { status: r.status, data: { ...rangeOf(r.data), results: r.data as D06Run }, diagnostics: r.diagnostics };
  },
  at: (p, theta) => d06Query(solved(p).data as D06Run, theta),
});
