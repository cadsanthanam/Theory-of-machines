// F05 science: a flat belt on two pulleys in one plane, open or crossed. The belt-line angle, the angles of wrap, the exact length and the
// short formula, the centre distance of a given belt, the velocity ratio with thickness and a stated slip, the sense, the belt speed and
// the point of the belt at a distance along it. Equations, domains, statuses and codes: topic SSOT section 2. SI in, SI out, angles in
// radians, anticlockwise positive, the driver at the origin and the driven pulley at (C, 0).
// The geometry is written once, in `shapeAt`; `beltGeometry` gives it without thickness, slip or speed, and `solve` uses `beltGeometry`.
// Closed forms, except one bounded bisection for the centre distance of a given belt length. No import from another topic, no drawing.
import type { Diagnostic, Failure, Model, Numeric, Outcome, Run, Snapshot } from '../../src/shared/scientific-run';

export const TOPIC_ID = 'F05';
export const MODEL_ID = 'f05-belt-drive';
export const MODEL_VERSION = '0.1.0';
export const SCHEMA_VERSION = 1;
export const CONVENTION_ID = 'F-xy-ccw-v1';

/** Inclusive ranges of the learner's inputs, SSOT 2.2. */
export const F05_LIMITS = {
  driverDiameterM: { min: 0.01, max: 3 },
  drivenDiameterM: { min: 0.01, max: 3 },
  centreDistanceM: { min: 0.01, max: 30 },
  beltLengthM: { min: 0.05, max: 100 },
  beltThicknessM: { min: 0, max: 0.05 },
  slip: { min: 0, max: 0.2 },
  driverSpeedRadPerS: { min: -2100, max: 2100 },
} as const;
/** Inclusive ranges of `beltGeometry`, SSOT 2.7: wider, for the pitch circles and chains of F08. */
export const BELT_GEOMETRY_LIMITS = {
  driverDiameterM: { min: 0.01, max: 5 },
  drivenDiameterM: { min: 0.01, max: 5 },
  centreDistanceM: { min: 0.01, max: 30 },
  beltLengthM: { min: 0.05, max: 500 },
} as const;
/** The pulleys touch when C - (R + r) is this fraction of C or less; a belt is too short when L - L_min is this fraction of L or less. */
export const TOUCHING_BAND = 1e-12;
/** A query this little (as a fraction of L) from a joint or an end of the belt counts as at it. */
export const JOINT_BAND = 1e-12;
/** The most halvings of the centre-distance bisection; it stops sooner, when the bracket no longer shrinks. */
export const MAX_HALVINGS = 200;

export type Drive = 'open' | 'crossed';
export type Given = 'centre-distance' | 'belt-length';
export type Pulley = 'driver' | 'driven' | 'equal';
export type DrivenSense = 'same' | 'opposite' | 'at-rest';
export type Piece = 'span-1' | 'arc-driver' | 'span-2' | 'arc-driven';
export type Point = readonly [xM: number, yM: number];
/** The start and end of span 1, then of span 2, in the running order of an anticlockwise driver. */
export type TangentPoints = readonly [Point, Point, Point, Point];
export type Quantity = Extract<Numeric, { status: 'valid' }> | (Extract<Numeric, { valueSI: null }> & { code: string });

export type BeltGeometryInput = {
  readonly drive: Drive;
  readonly driverDiameterM: number;
  readonly drivenDiameterM: number;
} & (
  | { readonly given: 'centre-distance'; readonly centreDistanceM: number }
  | { readonly given: 'belt-length'; readonly beltLengthM: number }
);
export interface BeltGeometry {
  readonly beltLineAngleRad: number;
  readonly wrapDriverRad: number;
  readonly wrapDrivenRad: number;
  /** Each of the two straight spans. */
  readonly spanLengthM: number;
  readonly arcDriverM: number;
  readonly arcDrivenM: number;
  /** On the pulley radii. With `belt-length`, the length given. */
  readonly beltLengthM: number;
  readonly centreDistanceM: number;
  readonly tangentPoints: TangentPoints;
  readonly centres: readonly [driver: Point, driven: Point];
  /** The next three are present with `belt-length` only. */
  readonly shortestBeltM?: number;
  /** From the short length formula: approximate. */
  readonly shortFormulaCentreDistanceM?: number;
  /** Short formula minus exact. */
  readonly shortFormulaCentreExcessM?: number;
}
export type BeltGeometryResult =
  | ({ readonly status: 'valid'; readonly code: null; readonly diagnostics: Diagnostic[] } & BeltGeometry)
  | {
      readonly status: 'invalid-input' | 'infeasible';
      readonly code: string;
      /** One entry, with the learner sentence and the fields. */
      readonly diagnostics: Diagnostic[];
      /** Present with `f05.belt-too-short`. */
      readonly shortestBeltM?: number;
    };

export type F05Input = BeltGeometryInput & {
  readonly beltThicknessM: number;
  /** Total slip between the driver and the driven pulley, as a fraction. */
  readonly slip: number;
  readonly driverSpeedRadPerS: number;
};
/** The Experiment preset. */
export const F05_DEFAULT_INPUT: F05Input = Object.freeze({
  drive: 'open', driverDiameterM: 0.2, drivenDiameterM: 0.5, given: 'centre-distance', centreDistanceM: 1.2,
  beltThicknessM: 0.005, slip: 0.03, driverSpeedRadPerS: 30 * Math.PI, // 900 rev/min anticlockwise
});

export interface VelocityRatios {
  readonly thinNoSlip: number;
  readonly withThickness: number;
  readonly withSlip: number;
  readonly withBoth: number;
}
/** The one correction by hand of the short formula's centre distance Cs, as the worked problems print it (SSOT 2.4). */
export interface HandCorrection {
  /** b = L - pi (R + r). */
  readonly bM: number;
  /** 8 h^2 under the root, with h = R - r (open) or R + r (crossed). */
  readonly rootTermM2: number;
  /** The exact length, the belt-line angle and 2 cos(gamma) with the shafts Cs apart. */
  readonly beltLengthM: number;
  readonly beltLineAngleRad: number;
  readonly twiceCosine: number;
  /** That length minus the belt's. */
  readonly excessM: number;
  /** excess / (2 cos gamma): move the shafts in by this. */
  readonly moveM: number;
}
/** Outputs of SSOT 2.5. A quantity that does not apply is absent, never zero. */
export interface F05Data extends BeltGeometry {
  /** (R - r) / C (open) or (R + r) / C (crossed). */
  readonly sinBeltLineAngle: number;
  /** The next three are terms of the length formulas at C: pi (R + r), then 2 gamma times the short side, then the short side squared over C. */
  readonly halfRimsM: number;
  readonly extraArcM: number;
  readonly shortFormulaLastTermM: number;
  /** With `belt-length` only. */
  readonly handCorrection?: HandCorrection;
  readonly wrapSmallerRad: number;
  readonly smallerWrapPulley: Pulley;
  /** The short length formula at C: approximate. */
  readonly shortFormulaLengthM: number;
  /** Exact minus short. */
  readonly shortFormulaShortfallM: number;
  /** Of the belt's middle line. Absent for a crossed belt with C <= R + r + t, where that line does not fit. */
  readonly centreLineLengthM?: number;
  /** Signed, driven over driver: positive for an open belt, negative for a crossed one. */
  readonly velocityRatio: VelocityRatios;
  readonly drivenSpeedRadPerS: number;
  readonly drivenSense: DrivenSense;
  /** |omega1| d1 / 2: the driver's rim speed, the belt speed if the belt were thin. */
  readonly beltSpeedMPerS: number;
  readonly beltSpeedCentreLineMPerS: number;
}
export interface F05Sample {
  readonly piece: Piece;
  readonly pointM: Point;
  /** Unit vector the belt moves along there; reversed for a clockwise driver. */
  readonly runningDirection: Point;
  /** How far each pulley turns while the belt runs this distance, signed. */
  readonly driverTurnRad: number;
  readonly drivenTurnRad: number;
  /** `unsupported` when the driver is at rest. */
  readonly timeS: Quantity;
}

const AT_REST = { code: 'f05.at-rest', message: "The driver is not turning, so nothing turns. The belt's shape and length are the same." } as const;
const OFF_BELT = 'That point is not on this belt.';
const EQUAL_PULLEYS: Readonly<Record<Drive, string>> = {
  open: 'Equal pulleys: the two straight parts are parallel, each pulley is wrapped exactly half way round, and, with no slip, both turn at the same speed. Here the short formula is exact.',
  crossed: 'Equal pulleys: with no slip, both turn at the same speed, opposite ways.',
};

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
const ok = (value: number, unitSI: string): Quantity => ({ valueSI: value + 0, unitSI, status: 'valid' }); // + 0 turns -0 into 0
const point = (x: number, y: number): Point => [x + 0, y + 0];
const isRecord = (x: unknown): x is Record<string, unknown> => x !== null && typeof x === 'object' && !Array.isArray(x);

type SizedField = keyof typeof F05_LIMITS;
/** Words for the sentences: the quantity, and the factor and unit a learner reads its range in. */
const WORDS: Readonly<Record<SizedField, readonly [quantity: string, factor: number, unit: string]>> = {
  driverDiameterM: ['driver pulley diameter', 1000, 'mm'],
  drivenDiameterM: ['driven pulley diameter', 1000, 'mm'],
  centreDistanceM: ['distance between the shafts', 1000, 'mm'],
  beltLengthM: ['belt length', 1, 'm'],
  beltThicknessM: ['belt thickness', 1000, 'mm'],
  slip: ['slip', 100, '%'],
  driverSpeedRadPerS: ['driver speed', 1, 'rad/s'],
};
const SIZES: readonly string[] = ['driverDiameterM', 'drivenDiameterM', 'centreDistanceM', 'beltLengthM'];
const DRIVE_FIELDS = ['beltThicknessM', 'slip', 'driverSpeedRadPerS'] as const;
const CHOICES: Readonly<Record<string, readonly unknown[]>> = { drive: ['open', 'crossed'], given: ['centre-distance', 'belt-length'] };

/**
 * The checks of SSOT 2.2 on a geometry input, or, with `extra`, on a whole run input. One code is returned, in this order: not a usable
 * value, a size not positive, outside its range.
 */
function refusal(raw: unknown, limits: Readonly<Record<string, { min: number; max: number }>>, extra: readonly string[]): Diagnostic | undefined {
  const file = (field: string) => note('f05.not-valid', `This file has a value the lab cannot use: ${field}.`, field);
  if (!isRecord(raw)) return file('parametersSI');
  const bad: Diagnostic[] = [];
  const need = (k: string) => {
    if (!Object.hasOwn(raw, k) || !Number.isFinite(raw[k])) bad.push(note('f05.not-valid', `Enter a number for ${WORDS[k as SizedField][0]}.`, k));
  };
  for (const k of ['drive', 'driverDiameterM', 'drivenDiameterM', 'given']) {
    const choices = CHOICES[k];
    if (!choices) need(k);
    else if (!Object.hasOwn(raw, k) || !choices.includes(raw[k])) bad.push(file(k));
  }
  // Exactly the one of C and L that `given` names; with an unknown `given`, neither can be judged.
  if (raw.given === 'centre-distance' || raw.given === 'belt-length') {
    const [wanted, other] = raw.given === 'centre-distance' ? ['centreDistanceM', 'beltLengthM'] : ['beltLengthM', 'centreDistanceM'];
    need(wanted!);
    if (Object.hasOwn(raw, other!)) bad.push(file(other!));
  }
  extra.forEach(need);
  const known = ['drive', 'driverDiameterM', 'drivenDiameterM', 'given', 'centreDistanceM', 'beltLengthM', ...extra];
  for (const k of Object.keys(raw)) if (!known.includes(k)) bad.push(file(k));
  if (bad.length > 0) return bad[0];

  const present = Object.keys(limits).filter((k) => Object.hasOwn(raw, k));
  const flat = present.find((k) => SIZES.includes(k) && (raw[k] as number) <= 0);
  if (flat !== undefined) return note('f05.size-not-positive', 'A pulley size and the distance between the shafts must be more than zero.', flat);
  const out = present.find((k) => !((raw[k] as number) >= limits[k]!.min && (raw[k] as number) <= limits[k]!.max));
  if (out === undefined) return undefined;
  const [quantity, factor, unit] = WORDS[out as SizedField], { min, max } = limits[out]!;
  return note('f05.out-of-range', `Choose a ${quantity} from ${min * factor} to ${max * factor} ${unit}.`, out);
}

export function validate(rawSI: unknown): { ok: true; value: F05Input } | { ok: false; diagnostics: Diagnostic[] } {
  const d = refusal(rawSI, F05_LIMITS, DRIVE_FIELDS);
  if (d) return { ok: false, diagnostics: [d] };
  const p = rawSI as F05Input;
  // A copy in the order of SSOT 2.2, with no -0.
  const value: F05Input = {
    drive: p.drive, driverDiameterM: p.driverDiameterM, drivenDiameterM: p.drivenDiameterM,
    ...(p.given === 'centre-distance'
      ? { given: p.given, centreDistanceM: p.centreDistanceM }
      : { given: p.given, beltLengthM: p.beltLengthM }),
    beltThicknessM: p.beltThicknessM + 0, slip: p.slip + 0, driverSpeedRadPerS: p.driverSpeedRadPerS + 0,
  };
  return { ok: true, value };
}

/** Equations (1) to (3) of SSOT 2.4 at a centre distance, for r1 on the driver and r2 on the driven pulley. Needs C >= the short side. */
function shapeAt(drive: Drive, r1: number, r2: number, c: number) {
  const open = drive === 'open';
  /** The short side of the triangle: R - r, or R + r. */
  const h = open ? Math.abs(r2 - r1) : r1 + r2;
  const span = Math.sqrt((c - h) * (c + h));
  const gamma = Math.atan2(h, span); // asin(h / C), well conditioned up to 90 degrees
  /** The belt leaves the driver's upper side at the angle pi/2 + g from the line of centres; g is signed. */
  const g = open ? Math.sign(r2 - r1) * gamma : -gamma;
  return { h, span, gamma, g, wrapDriver: Math.PI - 2 * g, wrapDriven: open ? Math.PI + 2 * g : Math.PI - 2 * g, length: 2 * span + Math.PI * (r1 + r2) + 2 * gamma * h };
}

/** Bisection on the exact length, which grows with C, on the bracket [R + r, (L - pi (R + r)) / 2] of SSOT 2.4. */
function centreDistanceFor(drive: Drive, r1: number, r2: number, length: number): number {
  let low = r1 + r2, high = (length - Math.PI * (r1 + r2)) / 2;
  for (let i = 0; i < MAX_HALVINGS; i++) {
    const middle = low + (high - low) / 2;
    if (middle <= low || middle >= high) break;
    if (shapeAt(drive, r1, r2, middle).length < length) low = middle;
    else high = middle;
  }
  return low + (high - low) / 2;
}

/** The larger root of 2 C^2 - b C + h^2 = 0, with b = L - pi (R + r): NaN when there is no real root. */
const largerRoot = (b: number, h: number): number => (b + Math.sqrt(b * b - 8 * h * h)) / 4;

/**
 * The short length formula turned round, for a belt of the given length: approximate. It answers also for a belt too short to fit,
 * which `beltGeometry` refuses, because a learner can still work the formula through. Null when it has no real root.
 */
export function shortFormulaCentreDistance(drive: Drive, driverDiameterM: number, drivenDiameterM: number, beltLengthM: number): number | null {
  const r1 = driverDiameterM / 2, r2 = drivenDiameterM / 2, h = drive === 'open' ? Math.abs(r2 - r1) : r1 + r2;
  const root = largerRoot(beltLengthM - Math.PI * (r1 + r2), h);
  return Number.isFinite(root) ? root : null;
}

/**
 * The geometry of an open or a crossed belt on two circles, without thickness, slip or speed (SSOT 2.7). Give exactly the one of
 * `centreDistanceM` and `beltLengthM` that `given` names, and no other key.
 */
export function beltGeometry(input: BeltGeometryInput): BeltGeometryResult {
  const bad = refusal(input, BELT_GEOMETRY_LIMITS, []);
  if (bad) return { status: 'invalid-input', code: bad.code, diagnostics: [bad] };
  const { drive } = input, r1 = input.driverDiameterM / 2, r2 = input.drivenDiameterM / 2, sum = r1 + r2;
  let c: number, length: number | undefined;
  let found: Pick<BeltGeometry, 'shortestBeltM' | 'shortFormulaCentreDistanceM' | 'shortFormulaCentreExcessM'> = {};
  if (input.given === 'centre-distance') {
    c = input.centreDistanceM;
    if (c - sum <= TOUCHING_BAND * c) {
      const d = note('f05.pulleys-overlap', `The pulleys would touch. Move the shafts apart: they must be more than ${Number((sum * 1000).toFixed(1))} mm apart.`, 'centreDistanceM');
      return { status: 'infeasible', code: d.code, diagnostics: [d] };
    }
  } else {
    length = input.beltLengthM;
    const shortestBeltM = shapeAt(drive, r1, r2, sum).length;
    if (length - shortestBeltM <= TOUCHING_BAND * length) {
      const d = note('f05.belt-too-short', `This belt is too short. Even with the pulleys touching, ${drive === 'open' ? 'an open' : 'a crossed'} belt needs more than ${shortestBeltM.toFixed(3)} m.`, 'beltLengthM');
      return { status: 'infeasible', code: d.code, diagnostics: [d], shortestBeltM };
    }
    c = centreDistanceFor(drive, r1, r2, length);
    // The short formula turned round: approximate.
    const root = largerRoot(length - Math.PI * sum, shapeAt(drive, r1, r2, c).h);
    found = { shortestBeltM, shortFormulaCentreDistanceM: root, shortFormulaCentreExcessM: root - c };
  }
  const s = shapeAt(drive, r1, r2, c), sin = Math.sin(s.g), cos = Math.cos(s.g), side = drive === 'open' ? 1 : -1;
  return {
    status: 'valid', code: null, diagnostics: [],
    beltLineAngleRad: s.gamma,
    wrapDriverRad: s.wrapDriver,
    wrapDrivenRad: s.wrapDriven,
    spanLengthM: s.span,
    arcDriverM: r1 * s.wrapDriver,
    arcDrivenM: r2 * s.wrapDriven,
    beltLengthM: length ?? s.length,
    centreDistanceM: c,
    tangentPoints: [
      point(c - side * r2 * sin, side * r2 * cos),
      point(-r1 * sin, r1 * cos),
      point(-r1 * sin, -r1 * cos),
      point(c - side * r2 * sin, -side * r2 * cos),
    ],
    centres: [point(0, 0), point(c, 0)],
    ...found,
  };
}

/** The geometry of a valid `beltGeometry` result, without its status, code and diagnostics. */
const fieldsOf = (result: BeltGeometry): BeltGeometry =>
  Object.fromEntries(Object.entries(result).filter(([k]) => k !== 'status' && k !== 'code' && k !== 'diagnostics')) as unknown as BeltGeometry;

/** `solve` without the snapshot around the parameters, in the order of SSOT 2.6. */
export function solveBeltDrive(input: F05Input): Outcome<F05Data> {
  const checked = validate(input);
  if (!checked.ok) return { status: 'invalid-input', diagnostics: checked.diagnostics };
  const p = checked.value, { drive, driverDiameterM: d1, drivenDiameterM: d2, beltThicknessM: t, slip, driverSpeedRadPerS: w1 } = p;
  const geometry = beltGeometry(p.given === 'centre-distance'
    ? { drive, driverDiameterM: d1, drivenDiameterM: d2, given: p.given, centreDistanceM: p.centreDistanceM }
    : { drive, driverDiameterM: d1, drivenDiameterM: d2, given: p.given, beltLengthM: p.beltLengthM });
  if (geometry.status !== 'valid') {
    // With the centre distance given, the pulleys can still be drawn where they are; a belt too short has no centre distance.
    const data: Partial<F05Data> = geometry.shortestBeltM !== undefined
      ? { shortestBeltM: geometry.shortestBeltM }
      : p.given === 'centre-distance' ? { centreDistanceM: p.centreDistanceM, centres: [point(0, 0), point(p.centreDistanceM, 0)] } : {};
    return { status: geometry.status, data, diagnostics: geometry.diagnostics };
  }
  const g = fieldsOf(geometry);
  const r1 = d1 / 2, r2 = d2 / 2, c = g.centreDistanceM;
  const shape = shapeAt(drive, r1, r2, c);
  const shortFormulaLengthM = 2 * c + Math.PI * (r1 + r2) + (shape.h * shape.h) / c;
  // The middle line runs on radii r + t/2; a crossed one needs room for those circles too.
  const c1 = (d1 + t) / 2, c2 = (d2 + t) / 2, short = drive === 'open' ? Math.abs(c2 - c1) : c1 + c2;
  const centreLine = c - short > TOUCHING_BAND * c ? shapeAt(drive, c1, c2, c).length : undefined;

  const halfRimsM = Math.PI * (r1 + r2), cs = g.shortFormulaCentreDistanceM;
  let handCorrection: HandCorrection | undefined;
  if (cs !== undefined) {
    const at = shapeAt(drive, r1, r2, cs), excessM = at.length - g.beltLengthM, twiceCosine = 2 * Math.cos(at.gamma);
    handCorrection = {
      bM: g.beltLengthM - halfRimsM, rootTermM2: 8 * shape.h * shape.h, beltLengthM: at.length, beltLineAngleRad: at.gamma, twiceCosine,
      excessM, moveM: excessM / twiceCosine,
    };
  }

  const sign = drive === 'open' ? 1 : -1;
  const velocityRatio: VelocityRatios = {
    thinNoSlip: sign * (d1 / d2),
    withThickness: sign * ((d1 + t) / (d2 + t)),
    withSlip: sign * (d1 / d2) * (1 - slip),
    withBoth: sign * ((d1 + t) / (d2 + t)) * (1 - slip),
  };
  const data: F05Data = {
    ...g,
    sinBeltLineAngle: shape.h / c,
    halfRimsM,
    extraArcM: 2 * shape.gamma * shape.h,
    shortFormulaLastTermM: (shape.h * shape.h) / c,
    ...(handCorrection === undefined ? {} : { handCorrection }),
    wrapSmallerRad: Math.min(g.wrapDriverRad, g.wrapDrivenRad),
    smallerWrapPulley: g.wrapDriverRad === g.wrapDrivenRad ? 'equal' : g.wrapDriverRad < g.wrapDrivenRad ? 'driver' : 'driven',
    shortFormulaLengthM,
    shortFormulaShortfallM: g.beltLengthM - shortFormulaLengthM,
    ...(centreLine === undefined ? {} : { centreLineLengthM: centreLine }),
    velocityRatio,
    drivenSpeedRadPerS: velocityRatio.withBoth * w1 + 0,
    drivenSense: w1 === 0 ? 'at-rest' : drive === 'open' ? 'same' : 'opposite',
    beltSpeedMPerS: Math.abs(w1) * r1,
    beltSpeedCentreLineMPerS: Math.abs(w1) * c1,
  };
  return { status: 'valid', data, diagnostics: d1 === d2 ? [note('f05.equal-pulleys', EQUAL_PULLEYS[drive])] : [] };
}

const SNAPSHOT_KEYS = ['conventionId', 'modelId', 'modelVersion', 'parametersSI', 'schemaVersion', 'solverConfig', 'topicId'];

export function solve(input: Snapshot<F05Input>): Outcome<F05Data> {
  const supported = isRecord(input) && Object.keys(input).sort().join() === SNAPSHOT_KEYS.join()
    && input.topicId === TOPIC_ID && input.modelId === MODEL_ID && input.modelVersion === MODEL_VERSION && input.schemaVersion === SCHEMA_VERSION
    && input.conventionId === CONVENTION_ID && isRecord(input.solverConfig) && Object.keys(input.solverConfig).length === 0;
  if (!supported) return { status: 'unsupported', diagnostics: [note('f05.unsupported-snapshot', 'This is not a run of this model.', 'input')] };
  return solveBeltDrive(input.parametersSI);
}

/** The point of the belt lSI metres along it from the start of span 1, and how far each pulley turns while the belt runs that far. */
export function query(run: Run<F05Input, F05Data>, lSI: number): Outcome<F05Sample> {
  const { result } = run;
  const refuse = (status: Failure, code: string, message: string): Outcome<F05Sample> => ({ status, diagnostics: [note(code, message, 'lSI')] });
  if (result.status === 'infeasible') return refuse('unsupported', 'f05.no-belt', OFF_BELT);
  if (result.status !== 'valid' && result.status !== 'event-limited') return { status: result.status, diagnostics: result.diagnostics };
  if (!Number.isFinite(lSI)) return refuse('invalid-input', 'f05.not-valid', 'Enter a number for the distance along the belt.');
  const { drive, driverDiameterM: d1, drivenDiameterM: d2, driverSpeedRadPerS: w1 } = run.input.parametersSI;
  const { spanLengthM: span, arcDriverM, beltLengthM: length, centreDistanceM: c, beltLineAngleRad: gamma, tangentPoints, velocityRatio } = result.data;
  const band = JOINT_BAND * length;
  if (lSI < -band || lSI > length + band) return refuse('unsupported', 'f05.position-out-of-range', OFF_BELT);

  const l = lSI <= band ? 0 : lSI >= length - band ? length : lSI;
  const r1 = d1 / 2, r2 = d2 / 2, side = drive === 'open' ? 1 : -1;
  const g = drive === 'open' ? Math.sign(r2 - r1) * gamma : -gamma, sin = Math.sin(g), cos = Math.cos(g);
  const joint1 = span, joint2 = joint1 + arcDriverM, joint3 = joint2 + span;

  let piece: Piece, x: number, y: number, ux: number, uy: number;
  if (l <= joint1 + band) {
    piece = 'span-1'; ux = -cos; uy = -sin;
    x = tangentPoints[0][0] + ux * l; y = tangentPoints[0][1] + uy * l;
  } else if (l <= joint2 + band) {
    // anticlockwise round the far side of the driver, from the angle pi/2 + g
    const angle = Math.PI / 2 + g + (l - joint1) / r1;
    piece = 'arc-driver'; x = r1 * Math.cos(angle); y = r1 * Math.sin(angle); ux = -Math.sin(angle); uy = Math.cos(angle);
  } else if (l <= joint3 + band) {
    piece = 'span-2'; ux = cos; uy = -sin;
    x = tangentPoints[2][0] + ux * (l - joint2); y = tangentPoints[2][1] + uy * (l - joint2);
  } else {
    // round the driven pulley: the same way as the driver for an open belt, the other way for a crossed one
    const angle = Math.atan2(-side * cos, -side * sin) + (side * (l - joint3)) / r2;
    piece = 'arc-driven'; x = c + r2 * Math.cos(angle); y = r2 * Math.sin(angle); ux = -side * Math.sin(angle); uy = side * Math.cos(angle);
  }
  const way = w1 < 0 ? -1 : 1;
  const driverTurnRad = Math.sign(w1) * (l / r1) + 0;
  return {
    status: 'valid', diagnostics: [],
    data: {
      piece,
      pointM: point(x, y),
      runningDirection: point(way * ux, way * uy),
      driverTurnRad,
      drivenTurnRad: velocityRatio.withBoth * driverTurnRad + 0,
      timeS: w1 === 0 ? { valueSI: null, unitSI: 's', status: 'unsupported', reason: AT_REST.message, code: AT_REST.code } : ok(driverTurnRad / w1, 's'),
    },
  };
}

/** The master S2 contract of this model. */
export const model: Extract<Model<F05Input, F05Data, F05Sample>, { kind: 'swept' }> = { kind: 'swept', validate, solve, query };
