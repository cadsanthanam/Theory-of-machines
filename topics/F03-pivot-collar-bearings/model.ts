// F03 science: a flat or conical ring of rubbing face under the two named pressure laws, uniform pressure and uniform wear. The
// friction radius, the friction torque, the power lost, the pressures, the sharing of the load by equal collars and the comparison of
// the two laws. Equations, domains, statuses and codes: topic SSOT section 2. SI in, SI out, angles in radians, sizes are radii.
// Every output is a size; the friction torque resists the turning. The friction law is F01's in words only: nothing is imported from
// it. Closed forms only: nothing is integrated, iterated or searched. No React, no drawing.
import type { Diagnostic, Failure, Model, Numeric, Outcome, Run, Snapshot } from '../../src/shared/scientific-run';

export const TOPIC_ID = 'F03';
export const MODEL_ID = 'f03-rubbing-face';
export const MODEL_VERSION = '0.1.0';
export const SCHEMA_VERSION = 1;
export const CONVENTION_ID = 'F-axial-v1';

/** Inclusive ranges of SSOT 2.2. innerRadiusM is also below outerRadiusM; collars is a whole number. */
export const F03_LIMITS = {
  loadN: { min: 1, max: 1_000_000 },
  innerRadiusM: { min: 0 },
  outerRadiusM: { min: 0.002, max: 0.5 },
  mu: { min: 0, max: 1 },
  speedRevPerMin: { min: 0, max: 10_000 },
  halfAngleRad: { min: Math.PI / 18, max: Math.PI / 2 },
  collars: { min: 1, max: 20 },
  allowedPressurePa: { min: 1000, max: 1e8 },
} as const;
/** A quotient of collars this little (as a fraction of itself) above a whole number is that whole number. */
export const COUNT_BAND = 1e-12;
/** The query takes a radius this little (as a fraction of the edge radius) outside the face as the edge: rounding only. */
export const EDGE_ROUNDING = 8 * Number.EPSILON;

export type Face = 'flat' | 'conical';
export type Assumption = 'uniformPressure' | 'uniformWear';
export type FaceState = 'ring' | 'solid-centre-pressure-unbounded';
/** The contract's Numeric; a quantity that is not valid also names its diagnostic code. */
export type Quantity = Extract<Numeric, { status: 'valid' }> | (Extract<Numeric, { valueSI: null }> & { code: string });
export interface ByAssumption<T = number> { readonly uniformPressure: T; readonly uniformWear: T }

export interface F03Input {
  readonly loadN: number;
  /** 0 for a solid face. */
  readonly innerRadiusM: number;
  readonly outerRadiusM: number;
  readonly mu: number;
  readonly speedRevPerMin: number;
  readonly face: Face;
  /** Between a conical face and the axis. Present when `face` is `conical` only. */
  readonly halfAngleRad?: number;
  /** Equal collars sharing the load of a thrust bearing; 1 for a cone. Not the pairs of faces of a clutch. */
  readonly collars: number;
  /** For sizing under uniform pressure; may be absent. */
  readonly allowedPressurePa?: number;
}
/** The Experiment preset. */
export const F03_DEFAULT_INPUT: F03Input = Object.freeze({
  loadN: 12000, innerRadiusM: 0.03, outerRadiusM: 0.06, mu: 0.05, speedRevPerMin: 240, face: 'flat', collars: 1,
});

/** What one pair of faces under the whole load gives a consumer: no speed, collars, sizing or run. */
export interface F03PairData {
  /** W / sin(half-angle); the load for a flat face. */
  readonly normalForceN: number;
  readonly frictionRadiusM: ByAssumption;
  /** Friction radius / sin(half-angle). */
  readonly effectiveRadiusM: ByAssumption;
  readonly frictionTorqueNm: ByAssumption;
  readonly pressurePa: { readonly uniformPressure: number };
  /** `singular` for a solid face. */
  readonly innerEdgePressurePa: { readonly uniformWear: Quantity };
  readonly outerEdgePressurePa: { readonly uniformWear: number };
  /** Uniform pressure's torque over uniform wear's; `unsupported` when there is no friction. */
  readonly torqueRatio: Quantity;
}
export interface F03Data extends F03PairData {
  readonly angularSpeedRadPerS: number;
  /** Per collar, seen along the axis. */
  readonly faceAreaM2: number;
  /** Per collar, along the face: the area above / sin(half-angle). */
  readonly faceSlantAreaM2: number;
  readonly faceWidthM: number;
  readonly powerLostW: ByAssumption;
  /** Uniform wear: pressure times radius on each collar. */
  readonly pressureTimesRadiusNPerM: { readonly uniformWear: number };
  /** 100 (torqueRatio - 1). */
  readonly percentMore: Quantity;
  readonly faceState: FaceState;
  /** The three sizing quantities are present when `allowedPressurePa` is given and the face is flat. */
  readonly oneCollarLoadN?: number;
  readonly collarsNeededQuotient?: number;
  readonly collarsNeeded?: number;
}
export interface F03Sample {
  readonly radiusM: number;
  /** Uniform wear is `singular` at the centre of a solid face. */
  readonly pressurePa: { readonly uniformPressure: number; readonly uniformWear: Quantity };
  /** The whole load's share per metre of radius, all collars together. */
  readonly loadPerRadiusNPerM: ByAssumption;
  /** The whole torque's share per metre of radius. */
  readonly torquePerRadiusN: ByAssumption;
  /** The load carried between the inner edge and this radius, all collars together: 0 at the inner edge, the whole load at the outer. */
  readonly loadInsideN: ByAssumption;
}

const CENTRE_PRESSURE = { code: 'f03.centre-pressure-unbounded', message: 'With no hole, run-in faces would press without limit at the very centre.' } as const;
const NO_FRICTION = { code: 'f03.no-friction', message: 'With no friction there is no friction torque under either assumption.' } as const;

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
const ok = (value: number, unitSI: string): Quantity => ({ valueSI: value + 0, unitSI, status: 'valid' }); // + 0 turns -0 into 0
const no = (status: Failure, r: { code: string; message: string }, unitSI: string): Quantity => ({ valueSI: null, unitSI, status, reason: r.message, code: r.code });
/** C / r, without limit at r = 0; also where r is so small that the quotient is no finite number. */
const wearPressure = (timesRadius: number, radiusM: number): Quantity => {
  const p = timesRadius / radiusM;
  return radiusM > 0 && Number.isFinite(p) ? ok(p, 'Pa') : no('singular', CENTRE_PRESSURE, 'Pa');
};

type NumberKey = keyof typeof F03_LIMITS;
const FIELDS = ['loadN', 'innerRadiusM', 'outerRadiusM', 'mu', 'speedRevPerMin', 'face', 'halfAngleRad', 'collars', 'allowedPressurePa'] as const;
/** Words for the sentences: the quantity, and its range as a learner reads it (display units). */
const WORDS: Record<NumberKey, readonly [quantity: string, range: string]> = {
  loadN: ['load', 'a load from 1 to 1000000 N'],
  innerRadiusM: ['inner radius', 'an inner radius from 0 mm to less than the outer radius'],
  outerRadiusM: ['outer radius', 'an outer radius from 2 to 500 mm'],
  mu: ['coefficient of friction', 'a coefficient of friction from 0 to 1'],
  speedRevPerMin: ['shaft speed', 'a shaft speed from 0 to 10000 rev/min'],
  halfAngleRad: ['half-angle', 'a half-angle from 10 to 90 degrees'],
  collars: ['number of collars', 'a number of collars from 1 to 20'],
  allowedPressurePa: ['allowed pressure', 'an allowed pressure from 0.001 to 100 MPa'],
};
const isRecord = (x: unknown): x is Record<string, unknown> => x !== null && typeof x === 'object' && !Array.isArray(x);

/**
 * One code is returned, in this order: not a usable value, load not positive, negative coefficient, outside its range, zero width,
 * radii reversed.
 */
export function validate(rawSI: unknown): { ok: true; value: F03Input } | { ok: false; diagnostics: Diagnostic[] } {
  const refuse = (d: Diagnostic) => ({ ok: false as const, diagnostics: [d] });
  if (!isRecord(rawSI)) return refuse(note('f03.not-valid', 'This file has a value the lab cannot use: parametersSI.', 'parametersSI'));
  const has = (k: string) => Object.hasOwn(rawSI, k), num = (k: string) => Number.isFinite(rawSI[k]), face = rawSI.face;
  /** Keys that are there but must not be: the sentence names the file, not a number to enter. */
  const forbidden = (k: string) => (k === 'halfAngleRad' && face === 'flat' && has(k))
    || (k === 'collars' && face === 'conical' && Number.isInteger(rawSI[k]) && (rawSI[k] as number) > 1);
  const bad: string[] = FIELDS.filter((k) => {
    if (forbidden(k)) return true;
    if (k === 'face') return face !== 'flat' && face !== 'conical';
    if (k === 'halfAngleRad') return face === 'conical' ? !has(k) || !num(k) : face !== 'flat' && has(k) && !num(k);
    if (k === 'collars') return !has(k) || !Number.isInteger(rawSI[k]);
    if (k === 'allowedPressurePa') return has(k) && !num(k);
    return !has(k) || !num(k);
  });
  bad.push(...Object.keys(rawSI).filter((k) => !(FIELDS as readonly string[]).includes(k)));
  const first = bad[0];
  if (first !== undefined) {
    const message = !Object.hasOwn(WORDS, first) || forbidden(first) ? `This file has a value the lab cannot use: ${first}.`
      : `Enter a number for ${WORDS[first as NumberKey][0]}.`;
    return refuse(note('f03.not-valid', message, ...bad));
  }
  const p = rawSI as unknown as F03Input;
  if (p.loadN <= 0) return refuse(note('f03.load-not-positive', 'The load must be more than zero.', 'loadN'));
  if (p.mu < 0) return refuse(note('f03.mu-negative', 'A coefficient of friction cannot be negative.', 'mu'));
  for (const key of Object.keys(F03_LIMITS) as NumberKey[]) {
    const x = p[key], limit: { min: number; max?: number } = F03_LIMITS[key];
    if (x === undefined || (x >= limit.min && x <= (limit.max ?? Infinity))) continue;
    return refuse(note('f03.out-of-range', `Choose ${WORDS[key][1]}.`, key));
  }
  if (p.innerRadiusM === p.outerRadiusM)
    return refuse(note('f03.zero-width', 'The ring has no width. Make the inner radius smaller than the outer radius.', 'innerRadiusM', 'outerRadiusM'));
  if (p.innerRadiusM > p.outerRadiusM)
    return refuse(note('f03.radii-reversed', 'The inner radius is larger than the outer radius. Swap them or choose new sizes.', 'innerRadiusM', 'outerRadiusM'));
  // A copy in the order of SSOT 2.2, with no -0.
  const value: F03Input = {
    loadN: p.loadN, innerRadiusM: p.innerRadiusM + 0, outerRadiusM: p.outerRadiusM, mu: p.mu + 0, speedRevPerMin: p.speedRevPerMin + 0, face: p.face,
    ...(p.face === 'conical' ? { halfAngleRad: p.halfAngleRad! } : {}),
    collars: p.collars,
    ...(p.allowedPressurePa === undefined ? {} : { allowedPressurePa: p.allowedPressurePa }),
  };
  return { ok: true, value };
}

/** sin of the half-angle; a flat face is at right angles to the axis. */
const sinOf = (p: F03Input) => (p.face === 'conical' ? Math.sin(p.halfAngleRad!) : 1);

/** Both laws on one ring of valid input: SSOT 2.4, equations (1) to (3). The pressures are those on each of `collars` collars. */
function ring(p: F03Input) {
  const { loadN: w, innerRadiusM: ri, outerRadiusM: ro, mu, collars } = p, sin = sinOf(p);
  const sum = ro + ri, width = ro - ri;
  /** Seen along the axis, as factors, so that a narrow ring keeps its digits. */
  const areaM2 = Math.PI * width * sum;
  // The factored form of (2/3)(ro^3 - ri^3)/(ro^2 - ri^2), for the same reason.
  const radius: ByAssumption = { uniformPressure: (2 * (ro * ro + ro * ri + ri * ri)) / (3 * sum), uniformWear: sum / 2 };
  const torque = (r: number) => (mu * w * r) / sin;
  const timesRadius = w / (collars * 2 * Math.PI * width);
  /** Equation (3) less 1, which is ((ro - ri)/(ro + ri))^2 / 3: never negative, with no difference of near equals. */
  const excess = (width / sum) ** 2 / 3;
  const pair: F03PairData = {
    normalForceN: w / sin,
    frictionRadiusM: radius,
    effectiveRadiusM: { uniformPressure: radius.uniformPressure / sin, uniformWear: radius.uniformWear / sin },
    frictionTorqueNm: { uniformPressure: torque(radius.uniformPressure), uniformWear: torque(radius.uniformWear) },
    pressurePa: { uniformPressure: w / (collars * areaM2) },
    innerEdgePressurePa: { uniformWear: wearPressure(timesRadius, ri) },
    outerEdgePressurePa: { uniformWear: timesRadius / ro },
    torqueRatio: mu === 0 ? no('unsupported', NO_FRICTION, '1') : ok(1 + excess, '1'),
  };
  return { pair, areaM2, sin, width, timesRadius, excess };
}

/**
 * One pair of faces pressed by the whole load, for a consumer (SSOT 2.7): the domains and codes of `solve`, without speed, collars
 * or sizing. `halfAngleRad` is given for a conical face only.
 */
export function onePair(loadN: number, innerRadiusM: number, outerRadiusM: number, mu: number, face: Face, halfAngleRad?: number): Outcome<F03PairData> {
  const checked = validate({ loadN, innerRadiusM, outerRadiusM, mu, speedRevPerMin: 0, face, ...(halfAngleRad === undefined ? {} : { halfAngleRad }), collars: 1 });
  if (!checked.ok) return { status: 'invalid-input', diagnostics: checked.diagnostics };
  return { status: 'valid', data: ring(checked.value).pair, diagnostics: [] };
}

/** `solve` without the snapshot around the parameters, in the order of SSOT 2.6. */
export function solveRubbingFace(input: F03Input): Outcome<F03Data> {
  const checked = validate(input);
  if (!checked.ok) return { status: 'invalid-input', diagnostics: checked.diagnostics };
  const p = checked.value, { pair, areaM2, sin, width, timesRadius, excess } = ring(p);
  const angularSpeedRadPerS = (2 * Math.PI * p.speedRevPerMin) / 60;

  let sizing: Pick<F03Data, 'oneCollarLoadN' | 'collarsNeededQuotient' | 'collarsNeeded'> = {};
  if (p.allowedPressurePa !== undefined && p.face === 'flat') {
    const oneCollarLoadN = p.allowedPressurePa * areaM2, quotient = p.loadN / oneCollarLoadN;
    sizing = { oneCollarLoadN, collarsNeededQuotient: quotient, collarsNeeded: Math.ceil(quotient * (1 - COUNT_BAND)) };
  }

  const data: F03Data = {
    angularSpeedRadPerS,
    faceAreaM2: areaM2,
    faceSlantAreaM2: areaM2 / sin,
    faceWidthM: width / sin,
    ...pair,
    powerLostW: { uniformPressure: pair.frictionTorqueNm.uniformPressure * angularSpeedRadPerS, uniformWear: pair.frictionTorqueNm.uniformWear * angularSpeedRadPerS },
    pressureTimesRadiusNPerM: { uniformWear: timesRadius },
    percentMore: p.mu === 0 ? no('unsupported', NO_FRICTION, '%') : ok(100 * excess, '%'),
    faceState: p.innerRadiusM === 0 ? 'solid-centre-pressure-unbounded' : 'ring',
    ...sizing,
  };
  return { status: 'valid', data, diagnostics: [] };
}

const SNAPSHOT_KEYS = ['conventionId', 'modelId', 'modelVersion', 'parametersSI', 'schemaVersion', 'solverConfig', 'topicId'];

export function solve(input: Snapshot<F03Input>): Outcome<F03Data> {
  const supported = isRecord(input) && Object.keys(input).sort().join() === SNAPSHOT_KEYS.join()
    && input.topicId === TOPIC_ID && input.modelId === MODEL_ID && input.modelVersion === MODEL_VERSION && input.schemaVersion === SCHEMA_VERSION
    && input.conventionId === CONVENTION_ID && isRecord(input.solverConfig) && Object.keys(input.solverConfig).length === 0;
  if (!supported) return { status: 'unsupported', diagnostics: [note('f03.unsupported-snapshot', 'This is not a run of this model.', 'input')] };
  return solveRubbingFace(input.parametersSI);
}

/** The pressures, the load and the torque per unit radius at radius r on the face, and the load carried inside r. Closed forms. */
export function query(run: Run<F03Input, F03Data>, rSI: number): Outcome<F03Sample> {
  const { result } = run;
  if (result.status !== 'valid' && result.status !== 'event-limited') return { status: result.status, diagnostics: result.diagnostics };
  const refuse = (status: Failure, code: string, message: string): Outcome<F03Sample> => ({ status, diagnostics: [note(code, message, 'rSI')] });
  if (!Number.isFinite(rSI)) return refuse('invalid-input', 'f03.not-valid', 'Enter a number for the radius.');
  const p = run.input.parametersSI, { loadN: w, innerRadiusM: ri, outerRadiusM: ro, mu, collars } = p;
  // The last point of a grid ri + i (ro - ri) / 100 may miss the outer edge by rounding.
  if (rSI < ri * (1 - EDGE_ROUNDING) || rSI > ro * (1 + EDGE_ROUNDING)) return refuse('unsupported', 'f03.radius-outside-face', 'That radius is not on the face.');
  const r = Math.min(Math.max(rSI, ri), ro) + 0;
  const { pair, sin, width, timesRadius } = ring(p);
  const pressure = pair.pressurePa.uniformPressure;
  // Uniform wear: (C / r) 2 pi r on each collar is the same at every radius, the centre included.
  const load: ByAssumption = { uniformPressure: collars * pressure * 2 * Math.PI * r, uniformWear: w / width };
  // Uniform pressure shares the load by area, (r^2 - ri^2) / (ro^2 - ri^2); uniform wear by radius.
  const across = (r - ri) / width;
  const inside: ByAssumption = { uniformPressure: w * across * ((r + ri) / (ro + ri)), uniformWear: w * across };
  return {
    status: 'valid', diagnostics: [],
    data: {
      radiusM: r,
      pressurePa: { uniformPressure: pressure, uniformWear: wearPressure(timesRadius, r) },
      loadPerRadiusNPerM: load,
      torquePerRadiusN: { uniformPressure: (mu * load.uniformPressure * r) / sin, uniformWear: (mu * load.uniformWear * r) / sin },
      loadInsideN: inside,
    },
  };
}

/** The master S2 contract of this model. */
export const model: Extract<Model<F03Input, F03Data, F03Sample>, { kind: 'swept' }> = { kind: 'swept', validate, solve, query };
