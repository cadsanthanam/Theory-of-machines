// D02 run adapter (master S2; topic SSOT 4.1). It calls the D02 model and repackages the answer; it solves nothing.
// A torque curve is not one number, so the run takes the model's own parameter object, checked by the model's own rules.
// The coordinate is the crank angle over one cycle of the curve; a ledger of areas has no curve, so it has no range.
import { defineStructuredSweptRun, wholeRangeWith } from '../../src/shared/plant/bench/runAdapter';
import type { SweepDomain } from '../../src/shared/plant/bench/runAdapter';
import type { Outcome } from '../../src/shared/scientific-run';
import { BALANCE_REL_TOL, CONVENTION_ID, CROSSING_CELL_RAD, CYCLE_SPAN_MAX_RAD, MODEL_ID, d02Query, d02Run, validateD02Params } from './model';
import type { D02Params, D02Query, D02Run } from './model';
import { metadata } from './topic';

export type D02SweptData = SweepDomain & { readonly results: D02Run };

const coordinate = { label: 'crank angle', unitSI: 'rad', minSI: 0, maxSI: CYCLE_SPAN_MAX_RAD } as const;

/** The last case asked about, so that reading many angles of one curve solves it once. */
let last: { key: string; run: Outcome<D02Run> } | null = null;
function solved(p: D02Params): Outcome<D02Run> {
  const key = JSON.stringify(p);
  if (last?.key !== key) last = { key, run: d02Run(p) };
  return last.run;
}

export const turningMomentRun = defineStructuredSweptRun<D02Params, D02SweptData, D02Query>({
  topicId: metadata.id,
  modelId: MODEL_ID,
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    curve: { label: 'engine torque curve', unitSI: '' },
    load: { label: 'load torque', unitSI: 'N m' },
  },
  solver: {
    crossingCellsPerTurn: { label: 'crossing search cells per turn', unitSI: '1', value: Math.round((2 * Math.PI) / CROSSING_CELL_RAD) },
    rootTolRad: { label: 'crossing tolerance', unitSI: 'rad', value: 1e-9 },
    balanceRelTol: { label: 'balance tolerance, relative', unitSI: '1', value: BALANCE_REL_TOL },
    plotStepDeg: { label: 'plot step in degrees', unitSI: '1', value: 1 },
  },
  coordinate,
  read: (raw) => validateD02Params(raw),
  solve: (p): Outcome<D02SweptData> => {
    const r = d02Run(p);
    if (r.status !== 'valid') return { status: r.status === 'event-limited' ? 'infeasible' : r.status, diagnostics: r.diagnostics };
    const results = r.data as D02Run;
    if (results.kind === 'areas') return { status: 'valid', data: { coordinate: coordinate.label, unitSI: coordinate.unitSI, intervals: [], events: [], periodic: false, results }, diagnostics: r.diagnostics };
    const range = wholeRangeWith({ ...coordinate, maxSI: results.cycleSpanRad }, true, results);
    return { ...range, diagnostics: r.diagnostics };
  },
  at: (p, theta) => {
    const r = solved(p);
    if (r.status === 'valid') return d02Query(r.data as D02Run, theta);
    return { status: r.status === 'event-limited' ? 'infeasible' : r.status, diagnostics: r.diagnostics };
  },
});
