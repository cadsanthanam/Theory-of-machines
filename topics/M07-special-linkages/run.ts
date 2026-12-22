// M07 run adapter (master S2; topic SSOT 2B): the toggle clamp. It calls the M07 model and repackages the answer; it solves nothing.
// Watt's linkage and the steering condition (special.ts) only draw the figures and supply numbers of the reading text. They are not in the Experiment and have no run.
import { defineSweptRun, frozenCopy, outcomeOf } from '../../src/shared/plant/bench/runAdapter';
import type { SweepDomain } from '../../src/shared/plant/bench/runAdapter';
import type { Failure, Outcome } from '../../src/shared/scientific-run';
import { armPerHandle, H_MAX, H_MIN, toggleAt, validToggle } from './model';
import type { ToggleDims, TogglePose } from './model';
import { metadata } from './topic';

export type ToggleClampInput = Readonly<{
  handlePivotXM: number; handlePivotYM: number; handleCrankM: number; linkM: number;
  /** The link pin in the arm's own frame. */
  armPinXM: number; armPinYM: number;
  jawM: number;
}>;
/** The pose of the model, and beside it the turn of the arm for a small turn of the handle. `armPerHandle` is absent where the model has none. */
export type ToggleClampQuery = TogglePose & { readonly armPerHandle?: number };
/** The model accepts handle turns over one fixed range but does not say where in it a clamp of these sizes can be assembled. */
export type ToggleClampRunData = Pick<SweepDomain, 'coordinate' | 'unitSI'> & { readonly acceptedRange: { minSI: number; maxSI: number } };
const handleTurn = { label: 'handle turn from the toggle position, opening positive', unitSI: 'rad', minSI: H_MIN, maxSI: H_MAX } as const;
const dims = (p: ToggleClampInput): ToggleDims => ({ A: [p.handlePivotXM, p.handlePivotYM], a: p.handleCrankM, b: p.linkM, c: [p.armPinXM, p.armPinYM], jaw: p.jawM });
/** The run parameters of a clamp of the model. */
export const runInputOf = (d: ToggleDims): ToggleClampInput => ({
  handlePivotXM: d.A[0], handlePivotYM: d.A[1], handleCrankM: d.a, linkM: d.b, armPinXM: d.c[0], armPinYM: d.c[1], jawM: d.jaw,
});

const STATUS_OF: Readonly<Record<TogglePose['status'], 'valid' | Failure>> = { valid: 'valid', 'invalid-input': 'invalid-input', 'cannot-assemble': 'infeasible' };
function outcomeAt(d: ToggleDims, h: number): Outcome<ToggleClampQuery> {
  const pose = toggleAt(d, h), status = STATUS_OF[pose.status];
  if (status !== 'valid') return outcomeOf<{ status: Failure }>({ status }, { infeasible: 'The links cannot reach this handle position.' }) as Outcome<ToggleClampQuery>;
  const rate = armPerHandle(d, pose);
  return rate === null
    ? { status: 'valid', data: frozenCopy(pose), diagnostics: [{ code: 'arm-rate-undefined', message: 'The link and the arm are in one line, so the turn of the arm for a turn of the handle is not fixed here.', fields: ['armPerHandle'] }] }
    : { status: 'valid', data: frozenCopy({ ...pose, armPerHandle: rate }), diagnostics: [] };
}

export const toggleClampRun = defineSweptRun<ToggleClampInput, ToggleClampRunData, ToggleClampQuery>({
  topicId: metadata.id,
  modelId: 'toggle-clamp-position',
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: 'M07-xy-ccw-v1',
  parameters: {
    handlePivotXM: { label: 'handle pivot, x from the arm pivot', unitSI: 'm' },
    handlePivotYM: { label: 'handle pivot, y from the arm pivot', unitSI: 'm' },
    handleCrankM: { label: 'handle crank length', unitSI: 'm' },
    linkM: { label: 'link length', unitSI: 'm' },
    armPinXM: { label: 'link pin on the arm, along the arm', unitSI: 'm' },
    armPinYM: { label: 'link pin on the arm, across the arm', unitSI: 'm' },
    jawM: { label: 'distance from the arm pivot to the jaw', unitSI: 'm' },
  },
  solver: { method: { label: 'method', unitSI: '', value: 'closed form' } },
  coordinate: handleTurn,
  // The model says only that the sizes are not valid; the sentence is what `validToggle` checks.
  refuse: (p) => (validToggle(dims(p)) ? null : 'Every length must be positive, and the handle crank and the link must reach the arm pin in one straight line in the toggle position.'),
  solve: () => ({
    status: 'valid',
    data: { coordinate: handleTurn.label, unitSI: handleTurn.unitSI, acceptedRange: { minSI: H_MIN, maxSI: H_MAX } },
    diagnostics: [{ code: 'intervals-not-reported', message: 'This model does not give the part of the range in which the links can be assembled. Each handle position answers for itself.', fields: ['intervals', 'events', 'periodic'] }],
  }),
  at: (p, h) => outcomeAt(dims(p), h),
});
