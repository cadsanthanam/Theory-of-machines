// M08 run adapters (master S2; topic SSOT 2B): the pivot of a blade with two set positions, and a trial of one peg. They call the M08 model and
// repackage the answer; they solve nothing. The peg functions of the written problems (pegs.ts) and `missFormula` are not used by the Experiment and have no run.
import { defineStaticRun, defineSweptRun, frozenCopy, wholeRangeWith } from '../../src/shared/plant/bench/runAdapter';
import type { SweepDomain } from '../../src/shared/plant/bench/runAdapter';
import { centreLine, landing, miss, offLine, pivotOf, turnAngle, validBlade } from './model';
import type { Blade, CentreLine, Pt } from './model';
import { metadata } from './topic';

export type BladeRunInput = Readonly<{ a1XM: number; a1YM: number; b1XM: number; b1YM: number; a2XM: number; a2YM: number; b2XM: number; b2YM: number }>;
export type PegRunInput = BladeRunInput & Readonly<{ pegXM: number; pegYM: number }>;
const blade = (p: BladeRunInput): Blade => ({ A1: [p.a1XM, p.a1YM], B1: [p.b1XM, p.b1YM], A2: [p.a2XM, p.a2YM], B2: [p.b2XM, p.b2YM] });
/** The run parameters of a blade of the model. */
export const runInputOf = (b: Blade): BladeRunInput => ({
  a1XM: b.A1[0], a1YM: b.A1[1], b1XM: b.B1[0], b1YM: b.B1[1], a2XM: b.A2[0], a2YM: b.A2[1], b2XM: b.B2[0], b2YM: b.B2[1],
});
const metres = (label: string) => ({ label, unitSI: 'm' }) as const;
const bladeFields = {
  a1XM: metres('mark A in position 1, x'), a1YM: metres('mark A in position 1, y'), b1XM: metres('mark B in position 1, x'), b1YM: metres('mark B in position 1, y'),
  a2XM: metres('mark A in position 2, x'), a2YM: metres('mark A in position 2, y'), b2XM: metres('mark B in position 2, x'), b2YM: metres('mark B in position 2, y'),
} as const;
const shared = {
  topicId: metadata.id,
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: 'M08-xy-ccw-v1',
  solver: { method: { label: 'method', unitSI: '', value: 'closed form' } },
} as const;
// The model says only that the blade is not valid; the sentence is what `validBlade` checks.
const refuse = (p: BladeRunInput) => (validBlade(blade(p)) ? null : 'The marks A and B must be the same distance apart in both positions, and each mark must move.');

/** `pivot` is absent when the blade only slides. */
export interface PivotRunData { readonly turnRad: number; readonly centreLineA: CentreLine; readonly centreLineB: CentreLine; readonly pivot?: Pt }
export const pivotRun = defineStaticRun<BladeRunInput, PivotRunData>({
  ...shared,
  modelId: 'two-position-pivot',
  parameters: bladeFields,
  refuse,
  solve: (p) => {
    const b = blade(p), pivot = pivotOf(b), data = { turnRad: turnAngle(b), centreLineA: centreLine(b.A1, b.A2), centreLineB: centreLine(b.B1, b.B2) };
    // "No pivot" is a correct answer, not a failed solve, so it is treated as K04 treats a centre at infinity: valid, left out and named.
    return pivot
      ? { status: 'valid', data: { ...data, pivot }, diagnostics: [] }
      : { status: 'valid', data, diagnostics: [{ code: 'no-pivot', message: 'The blade slides without turning, so no pivot can carry it from position 1 to position 2.', fields: ['pivot'] }] };
  },
});

const turnShare = { label: 'share of the full turn', unitSI: '1', minSI: 0, maxSI: 1 } as const;
/** After the full turn: how far each mark is from its place, and how far the peg is from each centre line (signed), in metres. */
export type PegRunData = SweepDomain & { readonly results: { readonly turnRad: number; readonly miss: { readonly A: number; readonly B: number }; readonly offLineA: number; readonly offLineB: number } };
export const pegRun = defineSweptRun<PegRunInput, PegRunData, { readonly A: Pt; readonly B: Pt }>({
  ...shared,
  modelId: 'two-position-peg-trial',
  parameters: { ...bladeFields, pegXM: metres('peg, x'), pegYM: metres('peg, y') },
  coordinate: turnShare,
  refuse,
  solve: (p) => {
    const b = blade(p), peg: Pt = [p.pegXM, p.pegYM];
    return wholeRangeWith(turnShare, false, { turnRad: turnAngle(b), miss: miss(b, peg), offLineA: offLine(centreLine(b.A1, b.A2), peg), offLineB: offLine(centreLine(b.B1, b.B2), peg) });
  },
  at: (p, share) => {
    const b = blade(p);
    return { status: 'valid', data: frozenCopy(landing(b, [p.pegXM, p.pegYM], turnAngle(b) * share)), diagnostics: [] };
  },
});
