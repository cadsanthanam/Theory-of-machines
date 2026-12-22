// M03 run adapter (master S2; topic SSOT 2.1, 2.2, 2.6). It calls the M03 model and repackages the answer; it solves nothing.
// The input is the snapshot of topic SSOT 2.2, the same one that a case link carries (experimentCase.ts), so a link and a run of one case have one identity.
import { exact } from '../../src/shared/notebook-codec';
import { defineStructuredSweptRun, frozenCopy, outcomeOf, rangeFromPositions } from '../../src/shared/plant/bench/runAdapter';
import type { SweepDomain } from '../../src/shared/plant/bench/runAdapter';
import type { Diagnostic, Failure, Outcome } from '../../src/shared/scientific-run';
import { CASE_IDENTITY, SAMPLE_STEP_RAD } from './experimentCase';
import { queryAt, runOf, validateInput } from './model';
import type { FourBarInput, Query, QueryStatus, Run } from './model';

export type FourBarRunInput = Readonly<{
  /** Links L1 to L4 in cyclic order, in metres on the whole-millimetre grid. */
  lengthsSI: readonly number[];
  groundIndex: number; inputIndex: number;
  /** +1 or -1: pin B to the left or to the right of the line from A to D. */
  branch: number;
  couplerU: number; couplerV: number;
}>;
/** The reachable range, and beside it the model's own answer for the whole linkage (its lengths and margins are in millimetres, as named there). */
export type FourBarRunData = SweepDomain & { readonly results: Run };
const KEYS = ['lengthsSI', 'groundIndex', 'inputIndex', 'branch', 'couplerU', 'couplerV'] as const;
const inputAngle = { label: 'input angle', unitSI: 'rad', minSI: 0, maxSI: 2 * Math.PI } as const;

/** Topic SSOT 2.2: a value within 1e-9 of a grid step is that step; any other value is passed on as it is, for the model to refuse. */
const onGrid = (steps: number): number => (Math.abs(steps - Math.round(steps)) <= 1e-9 ? Math.round(steps) : steps);
/** The model's input for the parameters of a run. */
const modelInput = (p: FourBarRunInput): FourBarInput => ({
  lengthsMm: p.lengthsSI.map((l) => onGrid(l * 1000)) as unknown as FourBarInput['lengthsMm'],
  groundIndex: p.groundIndex, inputIndex: p.inputIndex, branch: p.branch as 1 | -1, couplerU: onGrid(p.couplerU * 20) / 20, couplerV: onGrid(p.couplerV * 20) / 20,
});
/** The run parameters of an input of the model. */
export const runInputOf = (x: FourBarInput): FourBarRunInput => ({
  lengthsSI: x.lengthsMm.map((l) => l / 1000), groundIndex: x.groundIndex, inputIndex: x.inputIndex, branch: x.branch, couplerU: x.couplerU, couplerV: x.couplerV,
});
const refused = (code: string, message: string, fields: string[]): { ok: false; diagnostics: Diagnostic[] } => ({ ok: false, diagnostics: [{ code, message, fields }] });

// The sentences of topic SSOT 2.6; the model itself gives a status only.
const LINED_UP = 'The links are aligned. This is a motion limit or change point.';
const SENTENCES: Partial<Record<Failure, string>> = {
  infeasible: 'The selected input angle is outside the mechanism’s reachable range.',
  underdetermined: 'The two circle centres coincide. This input angle does not determine a unique mechanism position.',
  singular: 'Too close to a singular position for reliable numerical resolution. Inspect the exact event or move slightly away.',
};
const outcomeOfQuery = (q: Query): Outcome<Query> =>
  q.status === 'event-limited'
    ? { status: 'event-limited', data: frozenCopy(q), diagnostics: [{ code: 'links-in-line', message: LINED_UP, fields: [] }] }
    : outcomeOf(q as Query & { readonly status: Exclude<QueryStatus, 'event-limited'> }, SENTENCES);

export const fourBarPositionRun = defineStructuredSweptRun<FourBarRunInput, FourBarRunData, Query>({
  topicId: CASE_IDENTITY.topicId,
  modelId: CASE_IDENTITY.modelId,
  modelVersion: CASE_IDENTITY.modelVersion,
  // M03 calls no other topic's model (topic SSOT 2.1).
  upstream: [],
  conventionId: CASE_IDENTITY.conventionId,
  parameters: {
    lengthsSI: { label: 'the four link lengths in cyclic order', unitSI: 'm' },
    groundIndex: { label: 'number of the fixed link', unitSI: '1' },
    inputIndex: { label: 'number of the input link', unitSI: '1' },
    branch: { label: 'assembly, +1 or -1', unitSI: '1' },
    couplerU: { label: 'place of the coupler point along AB, as a fraction of AB', unitSI: '1' },
    couplerV: { label: 'place of the coupler point across AB, as a fraction of AB', unitSI: '1' },
  },
  // Topic SSOT 2.2: exactly this one key with this value.
  solver: { sampleStepRad: { label: 'step of the display grid', unitSI: 'rad', value: SAMPLE_STEP_RAD } },
  coordinate: inputAngle,
  read: (raw) => {
    if (!exact(raw, KEYS)) return refused('input-names', 'An input is missing or is not known to this model.', ['parametersSI']);
    const lengths = raw.lengthsSI, wrong = KEYS.filter((k) => k !== 'lengthsSI' && typeof raw[k] !== 'number');
    if (!Array.isArray(lengths) || !lengths.every((l) => typeof l === 'number')) wrong.unshift('lengthsSI');
    if (wrong.length) return refused('not-a-number', 'Every input must be a finite number.', wrong);
    const x = modelInput(raw as unknown as FourBarRunInput), reason = validateInput(x);
    return reason === null ? { ok: true, value: runInputOf(x) } : refused('outside-model-range', reason, ['parametersSI']);
  },
  solve: (p) => {
    const results = runOf(modelInput(p)), range = rangeFromPositions(inputAngle, results);
    // Topic SSOT 2.6: lengths that cannot close, or close only on one straight line, give the class as a diagnostic and no numbers.
    if (range.status !== 'valid' && range.status !== 'event-limited') return { status: range.status, diagnostics: range.diagnostics.map((d) => ({ ...d, code: results.classification, fields: ['lengthsSI'] })) };
    return { ...range, data: { ...range.data, results } };
  },
  at: (p, theta) => outcomeOfQuery(queryAt(modelInput(p), theta)),
});
