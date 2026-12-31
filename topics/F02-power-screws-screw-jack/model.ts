// F02 science: a square-thread power screw and screw jack. The thread's geometry, the torques to raise and to lower the load, the
// collar's friction, the holding states, the efficiencies, the handle force and the work over one turn. Equations, domains, statuses
// and codes: topic SSOT section 2. SI in, SI out, angles in radians. Load up is positive; the lowering torque and force are signed
// in the lowering sense (negative: hold it back). One turn of the thread is F01's ramp: the push along its base and the state with no
// push come from F01's `perWeight` and are not written again here. No React, no drawing.
import type { Diagnostic, Failure, Model, Outcome, Run, Snapshot } from '../../src/shared/scientific-run';
import { ANGLE_TOLERANCE_RAD, MODEL_VERSION as F01_MODEL_VERSION, perWeight } from '../F01-friction-inclined-plane/model';
import type { NoPushState, Quantity } from '../F01-friction-inclined-plane/model';

export type { Quantity };

export const TOPIC_ID = 'F02';
export const MODEL_ID = 'f02-square-screw';
export const MODEL_VERSION = '0.1.0';
export const SCHEMA_VERSION = 1;
export const CONVENTION_ID = 'F-xy-ccw-v1';

/** Inclusive ranges of SSOT 2.2. starts is a whole number; pitchM is also below outsideDiameterM. */
export const F02_LIMITS = {
  loadN: { min: 1, max: 1_000_000 },
  outsideDiameterM: { min: 0.005, max: 0.2 },
  pitchM: { min: 0.0005, max: 0.05 },
  starts: { min: 1, max: 4 },
  muThread: { min: 0, max: 1 },
  collarMu: { min: 0, max: 1 },
  collarFrictionRadiusM: { min: 0.001, max: 0.2 },
  handleLengthM: { min: 0.05, max: 2 },
} as const;
/** The steepest thread the model takes: the end of F01's slope domain. */
export const LEAD_ANGLE_MAX_RAD = Math.PI / 3;
/** With a collar, the jack is on its holding edge within this number times W (d_m/2 + R_c), in N.m. */
export const JACK_TORQUE_BAND = 1e-12;
/** One turn of the handle: the query interval. */
export const TURN_RAD = 2 * Math.PI;

export type Operation = 'raise' | 'lower' | 'let-go';
export type CollarChoice = 'none' | 'given';
export interface F02Input {
  readonly loadN: number;
  readonly outsideDiameterM: number;
  readonly pitchM: number;
  readonly starts: number;
  readonly muThread: number;
  readonly collar: CollarChoice;
  /** Present, like the radius, when `collar` is `given` only. */
  readonly collarMu?: number;
  readonly collarFrictionRadiusM?: number;
  readonly handleLengthM: number;
  readonly operation: Operation;
}
/** The Experiment entry. */
export const F02_DEFAULT_INPUT: F02Input = Object.freeze({
  loadN: 8000, outsideDiameterM: 0.03, pitchM: 0.006, starts: 1, muThread: 0.15, collar: 'none', handleLengthM: 0.4, operation: 'let-go',
});

export type ThreadState = 'self-locking' | 'edge' | 'overhauling';
export type JackState = 'holds' | 'edge' | 'runs-back';

export interface F02Data {
  readonly meanDiameterM: number;
  readonly coreDiameterM: number;
  readonly leadM: number;
  readonly unwrappedBaseM: number;
  readonly unwrappedSlopeLengthM: number;
  readonly leadAngleRad: number;
  readonly frictionAngleRad: number;
  readonly threadState: ThreadState;
  /** On the unwrapped ramp, raising: the level push, the normal force and the friction force (a size). */
  readonly threadForceRaiseN: Quantity;
  readonly threadNormalRaiseN: Quantity;
  readonly threadFrictionRaiseN: Quantity;
  /** Lowering: the level push signed in the lowering sense, the normal force and the friction force (a size). */
  readonly threadForceLowerN: number;
  readonly threadNormalLowerN: number;
  readonly threadFrictionLowerN: number;
  readonly threadTorqueRaiseNm: Quantity;
  /** Signed in the lowering sense: negative, the load must be held back. */
  readonly threadTorqueLowerNm: number;
  readonly threadEfficiency: Quantity;
  /** The four collar quantities are omitted when `collar` is `none`. */
  readonly collarTorqueNm?: number;
  readonly totalTorqueRaiseNm?: Quantity;
  readonly totalTorqueLowerNm?: number;
  readonly overallEfficiency?: Quantity;
  readonly jackState: JackState;
  /** The whole torque (with the collar's, when there is one) over the handle length. */
  readonly handleForceRaiseN: Quantity;
  readonly handleForceLowerN: number;
  /** The torque of the run's operation, in its own sense; 0 for `let-go`. */
  readonly appliedTorqueNm: Quantity;
  readonly bestLeadAngleRad: Quantity;
  readonly bestEfficiency: Quantity;
  readonly efficiencyAtHoldingEdge: number;
  /** The lead that would put a thread of this mean diameter and coefficient on the edge of holding: tan(lead angle) = mu. */
  readonly leadOnHoldingEdgeM: number;
  /** The state of a thread at the best lead angle; omitted when mu = 0, which has no best angle. */
  readonly bestAngleThreadState?: ThreadState;
}
export interface F02Sample {
  readonly psiRad: number;
  /** Load up positive. */
  readonly loadTravelM: number;
  readonly workInJ: number;
  readonly workOnLoadJ: number;
  /** Work in less work on the load: it includes the collar's share and is never negative. */
  readonly frictionWorkJ: number;
  /** Omitted when there is no collar. */
  readonly collarWorkJ?: number;
}

const CANNOT_RAISE = { code: 'f02.cannot-raise', message: 'This thread cannot raise the load, however hard you turn: its slope and its friction angle add up to a right angle or more.' } as const;
const NO_BEST_ANGLE = { code: 'f02.no-best-angle', message: 'With no friction, every lead angle is 100 % efficient.' } as const;

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
const ok = (value: number, unitSI: string): Quantity => ({ valueSI: value + 0, unitSI, status: 'valid' }); // + 0 turns -0 into 0
const no = (status: Failure, r: { code: string; message: string }, unitSI: string): Quantity => ({ valueSI: null, unitSI, status, reason: r.message, code: r.code });

type NumberKey = keyof typeof F02_LIMITS;
const FIELDS = ['loadN', 'outsideDiameterM', 'pitchM', 'starts', 'muThread', 'collar', 'collarMu', 'collarFrictionRadiusM', 'handleLengthM', 'operation'] as const;
/** Words for the sentences: the quantity, and its range as a learner reads it (display units). */
const WORDS: Record<NumberKey, readonly [quantity: string, range: string]> = {
  loadN: ['load', 'a load from 1 to 1000000 N'],
  outsideDiameterM: ['outside diameter', 'an outside diameter from 5 to 200 mm'],
  pitchM: ['pitch', 'a pitch from 0.5 to 50 mm'],
  starts: ['number of starts', ''],
  muThread: ['coefficient of friction at the thread', 'a coefficient of friction at the thread from 0 to 1'],
  collarMu: ['coefficient of friction at the collar', 'a coefficient of friction at the collar from 0 to 1'],
  collarFrictionRadiusM: ['collar friction radius', 'a collar friction radius from 1 to 200 mm'],
  handleLengthM: ['handle length', 'a handle length from 50 to 2000 mm'],
};
const STARTS_SENTENCE = 'Choose 1, 2, 3 or 4 starts.';
const isRecord = (x: unknown): x is Record<string, unknown> => x !== null && typeof x === 'object' && !Array.isArray(x);

/** d_m, d_c, L and the lead angle of one turn unwrapped at the mean diameter (SSOT 2.4, equation (1)). */
function geometry(p: Pick<F02Input, 'outsideDiameterM' | 'pitchM' | 'starts'>) {
  const meanDiameterM = p.outsideDiameterM - p.pitchM / 2, leadM = p.starts * p.pitchM, unwrappedBaseM = Math.PI * meanDiameterM;
  return { meanDiameterM, coreDiameterM: p.outsideDiameterM - p.pitchM, leadM, unwrappedBaseM, unwrappedSlopeLengthM: Math.hypot(leadM, unwrappedBaseM), leadAngleRad: Math.atan(leadM / unwrappedBaseM) };
}

/**
 * One code is returned, in this order: not a usable value, load not positive, negative coefficient, outside its range, pitch not
 * below the outside diameter, thread too steep.
 */
export function validate(rawSI: unknown): { ok: true; value: F02Input } | { ok: false; diagnostics: Diagnostic[] } {
  const refuse = (d: Diagnostic) => ({ ok: false as const, diagnostics: [d] });
  if (!isRecord(rawSI)) return refuse(note('f02.not-valid', 'This file has a value the lab cannot use: parametersSI.', 'parametersSI'));
  const has = (k: string) => Object.hasOwn(rawSI, k), num = (k: string) => Number.isFinite(rawSI[k]), collar = rawSI.collar;
  const bad: string[] = FIELDS.filter((k) => {
    if (k === 'collar') return collar !== 'none' && collar !== 'given';
    if (k === 'operation') return rawSI.operation !== 'raise' && rawSI.operation !== 'lower' && rawSI.operation !== 'let-go';
    if (k === 'collarMu' || k === 'collarFrictionRadiusM') {
      if (collar === 'none') return has(k);
      return collar === 'given' ? !has(k) || !num(k) : has(k) && !num(k);
    }
    if (k === 'starts') return !has(k) || !Number.isInteger(rawSI[k]);
    return !has(k) || !num(k);
  });
  bad.push(...Object.keys(rawSI).filter((k) => !(FIELDS as readonly string[]).includes(k)));
  const first = bad[0];
  if (first !== undefined) {
    const unusable = !Object.hasOwn(WORDS, first) || (collar === 'none' && (first === 'collarMu' || first === 'collarFrictionRadiusM'));
    const message = unusable ? `This file has a value the lab cannot use: ${first}.`
      : first === 'starts' ? STARTS_SENTENCE : `Enter a number for ${WORDS[first as NumberKey][0]}.`;
    return refuse(note('f02.not-valid', message, ...bad));
  }
  const p = rawSI as unknown as F02Input;
  if (p.loadN <= 0) return refuse(note('f02.load-not-positive', 'The load must be more than zero.', 'loadN'));
  const negative = (['muThread', 'collarMu'] as const).filter((k) => (p[k] ?? 0) < 0);
  if (negative.length) return refuse(note('f02.mu-negative', 'A coefficient of friction cannot be negative.', ...negative));
  for (const key of Object.keys(F02_LIMITS) as NumberKey[]) {
    const x = p[key];
    if (x === undefined || (x >= F02_LIMITS[key].min && x <= F02_LIMITS[key].max)) continue;
    return refuse(note('f02.out-of-range', key === 'starts' ? STARTS_SENTENCE : `Choose ${WORDS[key][1]}.`, key));
  }
  if (p.pitchM >= p.outsideDiameterM) return refuse(note('f02.pitch-too-large', 'The pitch must be smaller than the outside diameter.', 'pitchM', 'outsideDiameterM'));
  if (geometry(p).leadAngleRad > LEAD_ANGLE_MAX_RAD)
    return refuse(note('f02.lead-angle-too-steep', 'This thread is steeper than 60°. Choose a smaller pitch or fewer starts.', 'pitchM', 'starts', 'outsideDiameterM'));
  // A copy in the order of SSOT 2.2, with no -0.
  const value: F02Input = {
    loadN: p.loadN, outsideDiameterM: p.outsideDiameterM, pitchM: p.pitchM, starts: p.starts, muThread: p.muThread + 0, collar: p.collar,
    ...(p.collar === 'given' ? { collarMu: p.collarMu! + 0, collarFrictionRadiusM: p.collarFrictionRadiusM! } : {}),
    handleLengthM: p.handleLengthM, operation: p.operation,
  };
  return { ok: true, value };
}

/**
 * Thread efficiency against lead angle, equation (5): tan(lead) / tan(lead + friction angle). For the curve of the lesson, which
 * runs past the leads the model solves. `singular` when the two angles reach a right angle (the thread cannot raise the load);
 * 1 for a smooth thread at every angle.
 */
export function threadEfficiencyAt(leadAngleRad: number, mu: number): Quantity {
  const bad = (code: string, message: string) => no('invalid-input', { code, message }, '1');
  if (!Number.isFinite(leadAngleRad) || !Number.isFinite(mu)) return bad('f02.not-valid', 'Enter a number for the lead angle and for the coefficient of friction.');
  if (mu < 0) return bad('f02.mu-negative', 'A coefficient of friction cannot be negative.');
  if (mu > F02_LIMITS.muThread.max) return bad('f02.out-of-range', `Choose ${WORDS.muThread[1]}.`);
  if (leadAngleRad < 0 || leadAngleRad >= Math.PI / 2) return bad('f02.out-of-range', 'Choose a lead angle from 0 to below 90 degrees.');
  const phi = Math.atan(mu);
  if (leadAngleRad + phi >= Math.PI / 2 - ANGLE_TOLERANCE_RAD) return no('singular', CANNOT_RAISE, '1');
  return ok(mu === 0 ? 1 : Math.tan(leadAngleRad) / Math.tan(leadAngleRad + phi), '1');
}

const THREAD_STATE: Record<NoPushState, ThreadState> = { held: 'self-locking', 'impending-down': 'edge', 'sliding-down': 'overhauling' };
const JACK_OF_THREAD: Record<ThreadState, JackState> = { 'self-locking': 'holds', edge: 'edge', overhauling: 'runs-back' };

/** `solve` without the snapshot around the parameters, in the order of SSOT 2.6. */
export function solveScrew(input: F02Input): Outcome<F02Data> {
  const checked = validate(input);
  if (!checked.ok) return { status: 'invalid-input', diagnostics: checked.diagnostics };
  const { loadN: w, muThread: mu, collar, collarMu, collarFrictionRadiusM, handleLengthM, operation } = checked.value;
  const shape = geometry(checked.value), { meanDiameterM, leadM, leadAngleRad } = shape, radius = meanDiameterM / 2;

  // One turn is F01's ramp at slope = lead angle, pushed level (effort angle -slope).
  const ramp = perWeight(leadAngleRad, mu, -leadAngleRad);
  if (ramp.status !== 'valid') return { status: ramp.status as Failure, diagnostics: ramp.diagnostics };
  const { horizontalStartUpPerWeight: up, normalAtStartUpPerWeight: upNormal, horizontalLimitDownPerWeight: down, normalAtLimitDownPerWeight: downNormal, noPushState } = ramp.data;
  if (down.status !== 'valid' || downNormal.status !== 'valid') throw new Error('F01 gives these for every level push.');
  /** A quantity that needs the raising push: singular when no push can raise the load. */
  const raising = (q: Quantity, f: (perUnit: number) => number, unitSI: string): Quantity => (q.status === 'valid' ? ok(f(q.valueSI), unitSI) : no('singular', CANNOT_RAISE, unitSI));

  const threadState = THREAD_STATE[noPushState];
  const forceLower = threadState === 'edge' ? 0 : 0 - w * down.valueSI; // inside F01's band the difference from 0 is rounding
  const torqueRaise = raising(up, (t) => radius * w * t, 'N.m'), torqueLower = radius * forceLower + 0;
  const efficiency = threadEfficiencyAt(leadAngleRad, mu);

  let jackState = JACK_OF_THREAD[threadState], wholeRaise = torqueRaise, wholeLower = torqueLower;
  let collarData: Pick<F02Data, 'collarTorqueNm' | 'totalTorqueRaiseNm' | 'totalTorqueLowerNm' | 'overallEfficiency'> = {};
  if (collar === 'given') {
    const collarTorque = collarMu! * w * collarFrictionRadiusM!, sum = torqueLower + collarTorque;
    const total = Math.abs(sum) <= JACK_TORQUE_BAND * w * (radius + collarFrictionRadiusM!) ? 0 : sum;
    jackState = total > 0 ? 'holds' : total < 0 ? 'runs-back' : 'edge';
    wholeRaise = raising(torqueRaise, (t) => t + collarTorque, 'N.m');
    wholeLower = total;
    collarData = { collarTorqueNm: collarTorque, totalTorqueRaiseNm: wholeRaise, totalTorqueLowerNm: total, overallEfficiency: raising(wholeRaise, (t) => (w * leadM) / (TURN_RAD * t), '1') };
  }

  const phi = Math.atan(mu);
  // The best lead angle is below 45 degrees, so it is inside F01's slope domain: the state there is F01's no-push state again.
  let atBest: Pick<F02Data, 'bestAngleThreadState'> = {};
  if (mu !== 0) {
    const bestRamp = perWeight(Math.PI / 4 - phi / 2, mu, phi / 2 - Math.PI / 4);
    if (bestRamp.status !== 'valid') throw new Error('F01 gives a state on every ramp up to 45 degrees.');
    atBest = { bestAngleThreadState: THREAD_STATE[bestRamp.data.noPushState] };
  }
  const data: F02Data = {
    ...shape, frictionAngleRad: phi, threadState,
    threadForceRaiseN: raising(up, (t) => w * t, 'N'),
    threadNormalRaiseN: raising(upNormal, (n) => w * n, 'N'),
    threadFrictionRaiseN: raising(upNormal, (n) => mu * w * n, 'N'),
    threadForceLowerN: forceLower, threadNormalLowerN: w * downNormal.valueSI, threadFrictionLowerN: mu * w * downNormal.valueSI,
    threadTorqueRaiseNm: torqueRaise, threadTorqueLowerNm: torqueLower, threadEfficiency: efficiency,
    ...collarData, jackState,
    handleForceRaiseN: raising(wholeRaise, (t) => t / handleLengthM, 'N'),
    handleForceLowerN: wholeLower / handleLengthM + 0,
    appliedTorqueNm: operation === 'raise' ? wholeRaise : ok(operation === 'lower' ? wholeLower : 0, 'N.m'),
    bestLeadAngleRad: mu === 0 ? no('unsupported', NO_BEST_ANGLE, 'rad') : ok(Math.PI / 4 - phi / 2, 'rad'),
    bestEfficiency: mu === 0 ? no('unsupported', NO_BEST_ANGLE, '1') : ok((1 - Math.sin(phi)) / (1 + Math.sin(phi)), '1'),
    efficiencyAtHoldingEdge: (1 - mu * mu) / 2,
    leadOnHoldingEdgeM: shape.unwrappedBaseM * mu + 0,
    ...atBest,
  };
  if (operation === 'raise' && wholeRaise.status !== 'valid')
    return { status: 'singular', data, diagnostics: [note(CANNOT_RAISE.code, CANNOT_RAISE.message, 'pitchM', 'starts', 'outsideDiameterM', 'muThread')] };
  return { status: 'valid', data, diagnostics: [] };
}

const SNAPSHOT_KEYS = ['conventionId', 'modelId', 'modelVersion', 'parametersSI', 'schemaVersion', 'solverConfig', 'topicId'];
/** The model has no solver setting of its own. A run records the version of the upstream F01 model, and nothing else. */
const isSolverConfig = (c: unknown): boolean => isRecord(c) && Object.keys(c).join() === 'modelF01' && c.modelF01 === F01_MODEL_VERSION;

export function solve(input: Snapshot<F02Input>): Outcome<F02Data> {
  const supported = isRecord(input) && Object.keys(input).sort().join() === SNAPSHOT_KEYS.join()
    && input.topicId === TOPIC_ID && input.modelId === MODEL_ID && input.modelVersion === MODEL_VERSION && input.schemaVersion === SCHEMA_VERSION
    && input.conventionId === CONVENTION_ID && isSolverConfig(input.solverConfig);
  if (!supported) return { status: 'unsupported', diagnostics: [note('f02.unsupported-snapshot', 'This is not a run of this model.', 'input')] };
  return solveScrew(input.parametersSI);
}

/** The load's travel and the work when the handle has been turned through psi in the run's sense. A closed form: nothing is stepped. */
export function query(run: Run<F02Input, F02Data>, psiSI: number): Outcome<F02Sample> {
  const { result } = run;
  if (result.status !== 'valid' && result.status !== 'event-limited') return { status: result.status, diagnostics: result.diagnostics };
  const refuse = (status: Failure, code: string, message: string): Outcome<F02Sample> => ({ status, diagnostics: [note(code, message, 'psiSI')] });
  const { operation, loadN } = run.input.parametersSI, { leadM, appliedTorqueNm, collarTorqueNm } = result.data;
  if (operation === 'let-go') return refuse('unsupported', 'f02.no-handle-motion', 'Nothing is turning.');
  if (!Number.isFinite(psiSI)) return refuse('invalid-input', 'f02.not-valid', 'Enter a number for the handle angle.');
  // The end of the turn may be missed by rounding (i * (turn / 100) need not be the turn at i = 100).
  if (psiSI < 0 || psiSI > TURN_RAD * (1 + 8 * Number.EPSILON)) return refuse('unsupported', 'f02.angle-out-of-range', 'The handle angle must be from 0° to 360°.');
  if (appliedTorqueNm.status !== 'valid') return refuse(appliedTorqueNm.status, appliedTorqueNm.code, appliedTorqueNm.reason);
  const psi = Math.min(psiSI, TURN_RAD) + 0;
  const loadTravelM = ((operation === 'raise' ? leadM : -leadM) * psi) / TURN_RAD + 0;
  const workInJ = appliedTorqueNm.valueSI * psi + 0, workOnLoadJ = loadN * loadTravelM + 0;
  const lost = workInJ - workOnLoadJ;
  // A smooth screw loses nothing: a difference of rounding size is 0, not a small negative work.
  const frictionWorkJ = Math.abs(lost) <= 1e-12 * (Math.abs(workInJ) + Math.abs(workOnLoadJ)) ? 0 : lost;
  return {
    status: 'valid', diagnostics: [],
    data: { psiRad: psi, loadTravelM, workInJ, workOnLoadJ, frictionWorkJ, ...(collarTorqueNm === undefined ? {} : { collarWorkJ: collarTorqueNm * psi + 0 }) },
  };
}

/** The master S2 contract of this model. */
export const model: Extract<Model<F02Input, F02Data, F02Sample>, { kind: 'swept' }> = { kind: 'swept', validate, solve, query };
