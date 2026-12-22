// K04 run adapters (master S2; topic SSOT 2.1): the rolling wheel, the engine, the four-bar and the toggle clamp. They call the K04 model and
// repackage the answer; they solve nothing.
import { defineStaticRun, defineSweptRun, frozenCopy, millimetres, outcomeOf, rangeFromPositions, wholeRange } from '../../src/shared/plant/bench/runAdapter';
import type { Diagnostic, Failure, Outcome } from '../../src/shared/scientific-run';
import { runOf } from '../M03-four-bar/model';
import { CLAMP, CLAMP_IN_LINE, CLAMP_OPEN, clampCentres, engineCentres, fourBarCentres, SINGULAR_RELATIVE, wheelAt } from './model';
import type { CentreStatus } from './model';
import { metadata } from './topic';

const shared = { topicId: metadata.id, modelVersion: metadata.modelApiVersion, conventionId: 'K-xy-ccw-v1' } as const;
const from = (owner: string) => metadata.modelDependencies.filter((d) => d.topicId === owner);
const closedForm = { label: 'method', unitSI: '', value: 'closed form' } as const;
// The value `meet` holds in the K04 model: two lines closer to parallel than this have no crossing.
const parallelRelative = { label: 'relative cross product taken as parallel lines', unitSI: '1', value: 1e-9 } as const;
const crankAngle = { label: 'crank angle', unitSI: 'rad', minSI: 0, maxSI: 2 * Math.PI } as const;

/** What is so at the instant when a centre is at infinity; the diagnostics and the bench export say the same. */
export const ROD_NOT_TURNING = 'The two lines never cross: the rod is not turning at this instant.';
export const COUPLER_NOT_TURNING = 'The crank and the rocker are parallel: the coupler is not turning at this instant.';
export const SAME_SPEED = 'The coupler is parallel to the frame: the crank and the rocker turn at the same speed.';
/** `fields` names the centre first, then every other output the model leaves out with it. */
const atInfinity = (message: string, ...fields: string[]): Diagnostic => ({ code: 'centre-at-infinity', message, fields });
/**
 * Master S2 has no status for a centre at infinity. DRAFT reading, awaiting the owner (topic SSOT 6): it is a correct answer, so the
 * outcome is valid, the centre stays omitted as the model omits it, and a diagnostic names it. The model's own `status` is passed on
 * unchanged inside the data.
 */
function outcomeOfCentres<Q extends { readonly status: CentreStatus; readonly message?: string }>(
  output: Q, missing: Diagnostic[], sentences: Partial<Record<Failure, string>>,
): Outcome<Q> {
  if (output.status === 'valid' || output.status === 'at-infinity') return { status: 'valid', data: frozenCopy(output), diagnostics: missing };
  return outcomeOf(output as Q & { readonly status: Failure }, sentences);
}

export type WheelInput = Readonly<{ radiusM: number; centreSpeedMS: number }>;
export const wheelRun = defineStaticRun({
  ...shared,
  modelId: 'rolling-wheel-centre',
  // wheelAt calls no other topic's model.
  upstream: [],
  parameters: {
    radiusM: { label: 'wheel radius', unitSI: 'm' },
    centreSpeedMS: { label: 'speed of the wheel centre', unitSI: 'm/s' },
  },
  solver: { method: closedForm },
  // wheelAt answers for any positive numbers, so the ranges are those of topic SSOT 2.2.
  refuse: (p: WheelInput) =>
    !(p.radiusM >= 0.01 && p.radiusM <= 1)
      ? 'The wheel radius must be from 0.01 to 1 m.'
      : !(p.centreSpeedMS >= 0.1 && p.centreSpeedMS <= 10)
        ? 'The speed of the wheel centre must be from 0.1 to 10 m/s.'
        : null,
  solve: (p) => {
    const wheel = wheelAt(p.radiusM, p.centreSpeedMS);
    return wheel
      ? { status: 'valid', data: frozenCopy(wheel), diagnostics: [] }
      : { status: 'invalid-input', diagnostics: [{ code: 'invalid-input', message: 'The wheel needs a positive radius and speed.', fields: ['parametersSI'] }] };
  },
});

export type EngineInput = Readonly<{ crankM: number; rodM: number; omegaRadS: number }>;
const engineAt = (p: EngineInput, theta: number) => engineCentres(millimetres(p.crankM), millimetres(p.rodM), theta, p.omegaRadS);
export const engineCentresRun = defineSweptRun({
  ...shared,
  modelId: 'slider-crank-centres',
  upstream: from('M04'),
  parameters: {
    crankM: { label: 'crank radius', unitSI: 'm', inMillimetres: true },
    rodM: { label: 'rod length', unitSI: 'm', inMillimetres: true },
    omegaRadS: { label: 'crank speed, anticlockwise positive', unitSI: 'rad/s' },
  },
  solver: { method: closedForm, parallelRelative },
  coordinate: crankAngle,
  // At crank angle 0 only the lengths or the speed can be refused.
  refuse: (p: EngineInput) => {
    const c = engineAt(p, 0);
    return c.status === 'invalid-input' ? (c.message ?? 'The inputs are outside the range of the model.') : null;
  },
  solve: () => wholeRange(crankAngle, true),
  at: (p, theta) => {
    const c = engineAt(p, theta);
    return outcomeOfCentres(
      c,
      c.I13 ? [] : [atInfinity(ROD_NOT_TURNING, 'I13', 'distA')],
      { infeasible: 'The rod cannot reach the stroke line at this crank angle.' },
    );
  },
});

export type FourBarCentresInput = Readonly<{ crankM: number; couplerM: number; rockerM: number; frameM: number; omega2RadS: number }>;
const lengths = (p: FourBarCentresInput) =>
  [millimetres(p.crankM), millimetres(p.couplerM), millimetres(p.rockerM), millimetres(p.frameM)] as const;
export const fourBarCentresRun = defineSweptRun({
  ...shared,
  modelId: 'four-bar-centres',
  upstream: from('M03'),
  parameters: {
    crankM: { label: 'crank length', unitSI: 'm', inMillimetres: true },
    couplerM: { label: 'coupler length', unitSI: 'm', inMillimetres: true },
    rockerM: { label: 'rocker length', unitSI: 'm', inMillimetres: true },
    frameM: { label: 'frame length', unitSI: 'm', inMillimetres: true },
    omega2RadS: { label: 'crank speed, anticlockwise positive', unitSI: 'rad/s' },
  },
  // The assembly is not a parameter: fourBarCentres always takes the open one.
  solver: {
    method: closedForm,
    assembly: { label: 'assembly', unitSI: '', value: 'open' },
    parallelRelative,
    singularRelative: { label: 'relative cross product taken as singular', unitSI: '1', value: SINGULAR_RELATIVE },
  },
  coordinate: crankAngle,
  refuse: (p: FourBarCentresInput) => {
    const c = fourBarCentres(lengths(p), 0, p.omega2RadS);
    return c.status === 'invalid-input' ? (c.message ?? 'The inputs are outside the range of the model.') : null;
  },
  // Where the links can be assembled is M03's answer, for the same mechanism fourBarCentres asks M03 about.
  solve: (p) =>
    rangeFromPositions(crankAngle, runOf({ lengthsMm: lengths(p), groundIndex: 4, inputIndex: 1, branch: 1, couplerU: 0.5, couplerV: 0 })),
  at: (p, theta) => {
    const c = fourBarCentres(lengths(p), theta, p.omega2RadS);
    return outcomeOfCentres(
      c,
      [
        ...(c.I13 ? [] : [atInfinity(COUPLER_NOT_TURNING, 'I13', 'omega3')]),
        ...(c.I24 === undefined ? [atInfinity(SAME_SPEED, 'I24', 'd12', 'd14')] : []),
      ],
      { infeasible: 'The links cannot reach this crank angle.' },
    );
  },
});

const handleAngle = { label: 'handle angle from the stop', unitSI: 'rad', minSI: CLAMP_IN_LINE, maxSI: CLAMP_OPEN } as const;
const metres = (label: string, value: number) => ({ label, unitSI: 'm', value });
/** One clamp only, so there is no input: its sizes are fixed for this model version and are recorded with the settings (topic SSOT 2.2). */
export const clampCentresRun = defineSweptRun({
  ...shared,
  modelId: 'toggle-clamp-centres',
  upstream: from('M07'),
  parameters: {},
  solver: {
    method: closedForm,
    parallelRelative,
    singularRelative: { label: 'relative cross product taken as singular', unitSI: '1', value: SINGULAR_RELATIVE },
    handlePivotX: metres('handle pivot, x from the arm pivot', CLAMP.A[0]),
    handlePivotY: metres('handle pivot, y from the arm pivot', CLAMP.A[1]),
    handleCrank: metres('handle crank length', CLAMP.a),
    link: metres('link length', CLAMP.b),
    armPinX: metres('link pin on the arm, along the arm', CLAMP.c[0]),
    armPinY: metres('link pin on the arm, across the arm', CLAMP.c[1]),
    jaw: metres('distance from the arm pivot to the jaw', CLAMP.jaw),
  },
  coordinate: handleAngle,
  refuse: () => null,
  solve: () => wholeRange(handleAngle, false),
  at: (_p, handle) => outcomeOfCentres(clampCentres(handle), [], { infeasible: 'The links cannot reach this handle angle.' }),
});
