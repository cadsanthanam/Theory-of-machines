// F08 science: a chain drive on two sprockets. The pitch circle of a sprocket, the mean speed ratio from the tooth counts, the
// corner-to-corner (polygonal) action of the driving sprocket, and the chain length in whole links. SI in, SI out, angles counter-clockwise.
// Equations, states and input rules: topic SSOT section 2. No React, no drawing. The belt on the pitch circles belongs to F05 and is not here.
// Idealised: rigid links, every pin on a corner of the polygon, the tight strand parallel to the line of centres, driven ripple left out.
import type { Diagnostic, Model, Numeric, Outcome, Run, Snapshot } from '../../src/shared/scientific-run';

export const TOPIC_ID = 'F08';
export const MODEL_ID = 'f08-chain-drive';
export const MODEL_VERSION = '0.1.0';
export const SCHEMA_VERSION = 1;
export const CONVENTION_ID = 'F-xy-ccw-v1';

export const PITCH_MIN_M = 0.005;
export const PITCH_MAX_M = 0.1;
/** The range a tooth count may be given in. */
export const TEETH_MIN = 1;
export const TEETH_MAX = 150;
/** The fewest teeth the model solves. With fewer, a straight strand is no longer a fair picture (SSOT 2.6). */
export const MODEL_TEETH_MIN = 7;
export const DRIVER_SPEED_MAX_RAD_S = 400;
export const CENTRE_DISTANCE_MIN_M = 0.02;
export const CENTRE_DISTANCE_MAX_M = 10;
export const LINKS_MIN = 4;
export const LINKS_MAX = 4000;
export const RIPPLE_TARGET_MIN = 0.00022;
export const RIPPLE_TARGET_MAX = 0.099;
/** At every step to a whole number. It settles the ties that rounding would otherwise decide: a handover, an exact length (SSOT 2.2). */
export const WHOLE_STEP_BAND = 1e-9;
/** Relative. Pitch circles this close to touching count as touching. */
export const TOUCHING_BAND = 1e-12;
/** Pins of the straight strand returned by a query, beyond the carrying pin. */
export const STRAND_PIN_COUNT = 8;
/** Outputs that come from the short length formula. A page labels them as approximate. */
export const APPROXIMATE_OUTPUTS = ['pitchesShortFormula', 'centreDistanceForLinksM'] as const;
const TURN = 2 * Math.PI;

interface Drive {
  readonly pitchM: number;
  readonly driverTeeth: number;
  readonly drivenTeeth: number;
  /** Signed: counter-clockwise positive. */
  readonly driverSpeedRadS: number;
  /** Asks for the least driver tooth count whose ripple is below this share. */
  readonly rippleTargetShare?: number;
}
type Length =
  | { readonly lengthMode: 'none' }
  | { readonly lengthMode: 'given-centres'; readonly centreDistanceM: number }
  | { readonly lengthMode: 'given-links'; readonly links: number };
export type LengthMode = Length['lengthMode'];
export type Params = Drive & Length;

/** The Experiment preset of SSOT 2.2. */
export const PRESET: Params = { pitchM: 0.015875, driverTeeth: 17, drivenTeeth: 38, driverSpeedRadS: 10 * Math.PI, lengthMode: 'none' };

/** A quantity that has no value for these inputs, with the reason. It is never a zero. */
export type Withheld = Extract<Numeric, { valueSI: null }>;
const withheld = (status: Withheld['status'], unitSI: string, reason: string): Withheld => ({ valueSI: null, unitSI, status, reason });

/** The driving sprocket first, then the driven one. */
export type Pair = readonly [driver: number, driven: number];
/** x to the right, y up. */
export type Point = readonly [xM: number, yM: number];

export interface RunData {
  readonly pitchRadiusM: Pair;
  readonly pitchDiameterM: Pair;
  /** ω2/ω1, the mean: z1/z2, positive because both sprockets turn the same way. */
  readonly speedRatio: number;
  /** z2/z1. */
  readonly toothRatio: number;
  /** d2/d1, which is not quite the ratio of the teeth. */
  readonly pitchDiameterRatio: number;
  readonly drivenSpeedRadS: number;
  readonly chainSpeedMaxMPerS: number;
  readonly chainSpeedMinMPerS: number;
  readonly chainSpeedMeanMPerS: number;
  readonly rippleShare: number;
  readonly strandRiseM: number;
  readonly rippleRateHz: number;
  /** Absent when the driver is at rest. */
  readonly toothPeriodS?: number;
  /** These two are there only with a ripple target. */
  readonly leastDriverTeeth?: number;
  readonly leastTeethBound?: number;
  /** Only when the centre distance is given. */
  readonly pitchesShortFormula?: number | Withheld;
  /** The length quantities are there when a centre distance or a number of links is given. */
  readonly linksChosen?: number | Withheld;
  readonly chainLengthM?: number | Withheld;
  readonly centreDistanceForLinksM?: number | Withheld;
  readonly touchingCentreDistanceM?: number;
  readonly touchingPitches?: number;
  /** Pin centres of the driven sprocket from its own centre, one pin at the top: for drawing it still, not a claim about its phase. */
  readonly drivenPinOffsetsM: readonly Point[];
}

// ---- equations (SSOT 2.4) ----

/** Equation (1). The pitch is a straight chord of the pitch circle, not an arc. */
export const pitchRadiusM = (pitchM: number, teeth: number): number => pitchM / (2 * Math.sin(Math.PI / teeth));
const rippleShareOf = (teeth: number): number => 1 - Math.cos(Math.PI / teeth);
/** Equation (2) turned round: the teeth of a driven sprocket that turns `turnsSlower` times more slowly than the driver, z2 = z1 × ω1/ω2. */
export const drivenTeethFor = (driverTeeth: number, turnsSlower: number): number => driverTeeth * turnsSlower;
/** Equation (5): the smallest whole number above the bound π / arccos(1 − r). */
function leastTeeth(share: number): { leastDriverTeeth: number; leastTeethBound: number } {
  const bound = Math.PI / Math.acos(1 - share);
  return { leastDriverTeeth: Math.floor(bound + WHOLE_STEP_BAND) + 1, leastTeethBound: bound };
}
/** Equation (6), the short formula, in pitches. */
function shortFormulaPitches(p: number, z1: number, z2: number, centreDistanceM: number): number {
  return (z1 + z2) / 2 + (2 * centreDistanceM) / p + (((z2 - z1) / TURN) ** 2 * p) / centreDistanceM;
}
/** Equation (7), the larger root. Call it only for more links than the touching pitch circles need. */
function centreDistanceForLinks(p: number, z1: number, z2: number, links: number): number {
  const rest = links - (z1 + z2) / 2, b = ((z2 - z1) / TURN) ** 2;
  return (p / 4) * (rest + Math.sqrt(rest * rest - 8 * b));
}
/** Up to a whole number, then up again to an even one. */
function evenLinksFor(pitches: number): number {
  const whole = Math.ceil(pitches - WHOLE_STEP_BAND);
  return whole + (whole % 2);
}

// ---- input rules (SSOT 2.2, 2.6) ----

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
/** Collects faults: one diagnostic for each code and sentence, naming every field it applies to. */
function faults() {
  const found = new Map<string, Diagnostic>();
  return {
    add(code: string, message: string, field: string) {
      const key = `${code} ${message}`, known = found.get(key);
      if (known) known.fields.push(field); else found.set(key, note(code, message, field));
    },
    notValid(quantity: string, field: string) { this.add('f08.not-valid', `Enter a number for ${quantity}.`, field); },
    list: () => [...found.values()],
  };
}
type Faults = ReturnType<typeof faults>;
type Bag = Readonly<Record<string, unknown>>;
const isBag = (v: unknown): v is Bag => typeof v === 'object' && v !== null && !Array.isArray(v);

/** `shown` is the range in the words of the sentence, which may be in display units. */
interface Range { readonly quantity: string; readonly low: number; readonly high: number; readonly shown: string }
const PITCH: Range = { quantity: 'pitch', low: PITCH_MIN_M, high: PITCH_MAX_M, shown: '5 to 100 mm' };
const DRIVER_TEETH: Range = { quantity: 'number of teeth on the driver', low: TEETH_MIN, high: TEETH_MAX, shown: '1 to 150' };
const DRIVEN_TEETH: Range = { ...DRIVER_TEETH, quantity: 'number of teeth on the driven sprocket' };
const SPEED: Range = { quantity: 'driver speed', low: -DRIVER_SPEED_MAX_RAD_S, high: DRIVER_SPEED_MAX_RAD_S, shown: '-400 to 400 rad/s' };
const CENTRES: Range = { quantity: 'centre distance', low: CENTRE_DISTANCE_MIN_M, high: CENTRE_DISTANCE_MAX_M, shown: '20 to 10000 mm' };
const LINKS: Range = { quantity: 'number of links', low: LINKS_MIN, high: LINKS_MAX, shown: '4 to 4000' };
const TARGET: Range = { quantity: 'ripple figure', low: RIPPLE_TARGET_MIN, high: RIPPLE_TARGET_MAX, shown: '0.022 to 9.9 percent' };

/** A finite number inside its range, or a fault. A missing value is not a number either. `whole` is the refusal of a fraction. */
function readNumber(bad: Faults, value: unknown, range: Range, field: string, whole?: readonly [code: string, message: string]): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) { bad.notValid(range.quantity, field); return 0; }
  if (whole && !Number.isInteger(value)) bad.add(whole[0], whole[1], field);
  else if (value < range.low || value > range.high) bad.add('f08.out-of-range', `Choose a ${range.quantity} from ${range.shown}.`, field);
  return value + 0; // + 0 turns -0 into 0
}
const TEETH_WHOLE = ['f08.teeth-not-whole', 'A sprocket has a whole number of teeth.'] as const;
const LINKS_WHOLE = ['f08.links-not-whole', 'A chain has a whole number of links.'] as const;

const DRIVE_KEYS = ['pitchM', 'driverTeeth', 'drivenTeeth', 'driverSpeedRadS', 'lengthMode', 'rippleTargetShare'];
/** The one key that each length mode adds. A key of another mode is an unknown key. */
const MODE_KEY: Record<LengthMode, string | null> = { none: null, 'given-centres': 'centreDistanceM', 'given-links': 'links' };
const isLengthMode = (v: unknown): v is LengthMode => typeof v === 'string' && Object.hasOwn(MODE_KEY, v);

function readLength(bad: Faults, bag: Bag): Length {
  const mode = bag.lengthMode;
  if (!isLengthMode(mode)) { bad.notValid('length mode', 'lengthMode'); return { lengthMode: 'none' }; }
  if (mode === 'given-centres') return { lengthMode: mode, centreDistanceM: readNumber(bad, bag.centreDistanceM, CENTRES, 'centreDistanceM') };
  if (mode === 'given-links') return { lengthMode: mode, links: readNumber(bad, bag.links, LINKS, 'links', LINKS_WHOLE) };
  return { lengthMode: mode };
}

export type Validation = { ok: true; value: Params } | { ok: false; diagnostics: Diagnostic[] };

/** Strict: nothing is filled in, clamped or ignored. The value returned is a fresh copy. */
export function validate(rawSI: unknown): Validation {
  const bad = faults();
  if (!isBag(rawSI)) { bad.notValid('the case', 'parametersSI'); return { ok: false, diagnostics: bad.list() }; }
  const length = readLength(bad, rawSI);
  // With an unreadable mode, the mode's own keys cannot be judged: only the mode is reported.
  const modeKeys = isLengthMode(rawSI.lengthMode) ? [MODE_KEY[rawSI.lengthMode]] : Object.values(MODE_KEY);
  for (const key of Object.keys(rawSI)) if (!DRIVE_KEYS.includes(key) && !modeKeys.includes(key)) bad.notValid(key, key);
  const drive: Drive = {
    pitchM: readNumber(bad, rawSI.pitchM, PITCH, 'pitchM'),
    driverTeeth: readNumber(bad, rawSI.driverTeeth, DRIVER_TEETH, 'driverTeeth', TEETH_WHOLE),
    drivenTeeth: readNumber(bad, rawSI.drivenTeeth, DRIVEN_TEETH, 'drivenTeeth', TEETH_WHOLE),
    driverSpeedRadS: readNumber(bad, rawSI.driverSpeedRadS, SPEED, 'driverSpeedRadS'),
    ...(Object.hasOwn(rawSI, 'rippleTargetShare') ? { rippleTargetShare: readNumber(bad, rawSI.rippleTargetShare, TARGET, 'rippleTargetShare') } : {}),
  };
  const diagnostics = bad.list();
  return diagnostics.length ? { ok: false, diagnostics } : { ok: true, value: { ...drive, ...length } };
}

export function snapshotOf(parametersSI: Params): Snapshot<Params> {
  return { topicId: TOPIC_ID, modelId: MODEL_ID, modelVersion: MODEL_VERSION, schemaVersion: SCHEMA_VERSION, conventionId: CONVENTION_ID, parametersSI, solverConfig: {} };
}

// ---- solve ----

/** The outputs that depend on the sprockets and the driver alone. They stay valid when the length cannot be had. */
function motion(p: Params): RunData {
  const { pitchM, driverTeeth: z1, drivenTeeth: z2 } = p;
  const r1 = pitchRadiusM(pitchM, z1), r2 = pitchRadiusM(pitchM, z2), w = Math.abs(p.driverSpeedRadS), share = rippleShareOf(z1);
  return {
    pitchRadiusM: [r1, r2], pitchDiameterM: [2 * r1, 2 * r2],
    speedRatio: z1 / z2, toothRatio: z2 / z1, pitchDiameterRatio: r2 / r1,
    drivenSpeedRadS: (z1 / z2) * p.driverSpeedRadS + 0,
    chainSpeedMaxMPerS: w * r1,
    chainSpeedMinMPerS: w * r1 * Math.cos(Math.PI / z1),
    chainSpeedMeanMPerS: (z1 * pitchM * w) / TURN,
    rippleShare: share, strandRiseM: r1 * share,
    rippleRateHz: (z1 * w) / TURN,
    ...(w > 0 ? { toothPeriodS: TURN / (z1 * w) } : {}),
    ...(p.rippleTargetShare === undefined ? {} : leastTeeth(p.rippleTargetShare)),
    drivenPinOffsetsM: Array.from({ length: z2 }, (_, j): Point => {
      const beta = Math.PI / 2 + (TURN * j) / z2;
      return [r2 * Math.cos(beta), r2 * Math.sin(beta)];
    }),
  };
}

/** The length quantities, all empty, with the reason. The touching figures stay: they say why. */
const noLength = (reason: string) => ({
  linksChosen: withheld('infeasible', '1', reason),
  chainLengthM: withheld('infeasible', 'm', reason),
  centreDistanceForLinksM: withheld('infeasible', 'm', reason),
});

function solveDrive(p: Params): Outcome<RunData> {
  const small = (['driverTeeth', 'drivenTeeth'] as const).filter((key) => p[key] < MODEL_TEETH_MIN);
  if (small.length) {
    return { status: 'unsupported', diagnostics: [note('f08.too-few-teeth', 'This lab works with sprockets of 7 teeth or more. With fewer, the chain swings up and down so much that a straight strand is no longer a fair picture.', ...small)] };
  }
  const data = motion(p);
  if (p.lengthMode === 'none') return { status: 'valid', data, diagnostics: [] };

  const { pitchM, driverTeeth: z1, drivenTeeth: z2 } = p;
  const touchingCentreDistanceM = data.pitchRadiusM[0] + data.pitchRadiusM[1];
  const touchingPitches = shortFormulaPitches(pitchM, z1, z2, touchingCentreDistanceM);
  const touching = { touchingCentreDistanceM, touchingPitches };
  const lengthFor = (links: number) => ({ linksChosen: links, chainLengthM: links * pitchM, centreDistanceForLinksM: centreDistanceForLinks(pitchM, z1, z2, links) });

  if (p.lengthMode === 'given-centres') {
    if (p.centreDistanceM <= touchingCentreDistanceM * (1 + TOUCHING_BAND)) {
      const message = 'The sprockets would touch. Move the shafts apart.';
      return {
        status: 'infeasible', data: { ...data, pitchesShortFormula: withheld('infeasible', '1', message), ...noLength(message), ...touching },
        diagnostics: [note('f08.sprockets-overlap', message, 'centreDistanceM')],
      };
    }
    const pitches = shortFormulaPitches(pitchM, z1, z2, p.centreDistanceM);
    return { status: 'valid', data: { ...data, pitchesShortFormula: pitches, ...lengthFor(evenLinksFor(pitches)), ...touching }, diagnostics: [] };
  }

  if (p.links <= touchingPitches) {
    const message = `${p.links} links will not go round both sprockets. Even with the sprockets touching, the chain needs more than ${touchingPitches.toFixed(2)} pitches.`;
    return { status: 'infeasible', data: { ...data, ...noLength(message), ...touching }, diagnostics: [note('f08.chain-too-short', message, 'links')] };
  }
  const odd = p.links % 2 ? [note('f08.odd-links', 'An odd number of links needs one special cranked link. Most chains have an even number.', 'links')] : [];
  return { status: 'valid', data: { ...data, ...lengthFor(p.links), ...touching }, diagnostics: odd };
}

export function solve(input: Snapshot<Params>): Outcome<RunData> {
  const { topicId, modelId, modelVersion, schemaVersion, conventionId, solverConfig } = input;
  const expected = snapshotOf(input.parametersSI);
  const same = topicId === expected.topicId && modelId === expected.modelId && modelVersion === expected.modelVersion && schemaVersion === expected.schemaVersion && conventionId === expected.conventionId;
  if (!same || !isBag(solverConfig) || Object.keys(solverConfig).length) {
    return { status: 'unsupported', diagnostics: [note('f08.unsupported-snapshot', 'This saved case was made for a model, version or setting that this page does not have.', same ? 'solverConfig' : 'modelId')] };
  }
  const checked = validate(input.parametersSI);
  return checked.ok ? solveDrive(checked.value) : { status: 'invalid-input', diagnostics: checked.diagnostics };
}

// ---- query ----

export interface QueryData {
  readonly chiRad: number;
  /** The carrying pin's angle from the radius at right angles to the strand, in the direction of motion: −π/z1 up to +π/z1. */
  readonly psiRad: number;
  /** Whole teeth turned since χ = 0. */
  readonly teethTurned: number;
  readonly strandDisplacementM: number;
  readonly chainSpeedMPerS: number;
  /** A size: how far the carrying pin is from the line of centres towards the strand. */
  readonly carryingPinHeightM: number;
  /** The place in pinPositionsM of the driver's pin that carries the straight part of the chain. */
  readonly carryingPinIndex: number;
  /** The z1 pins of the driver, from its centre, then the next STRAND_PIN_COUNT pins of the strand towards the driven sprocket. */
  readonly pinPositionsM: readonly Point[];
}

/** The closed forms at the driver's turned angle χ, from 0 to 2π. It needs a drive only, so it also answers when the length cannot be had. */
export function query(run: Run<Params, RunData>, chiRad: number): Outcome<QueryData> {
  const { status } = run.result;
  if (status === 'invalid-input' || status === 'unsupported') return { status: 'unsupported', diagnostics: [note('f08.no-drive', 'There is no drive to turn for this case.', 'chiRad')] };
  if (!Number.isFinite(chiRad)) return { status: 'invalid-input', diagnostics: [note('f08.not-valid', 'Enter a number for sprocket angle.', 'chiRad')] };
  if (chiRad < 0 || chiRad > TURN) return { status: 'unsupported', diagnostics: [note('f08.angle-outside-turn', 'That angle is outside one turn of the sprocket.', 'chiRad')] };

  const { pitchM, driverTeeth: z1, driverSpeedRadS } = run.input.parametersSI;
  const chi = chiRad + 0, half = Math.PI / z1, r = pitchRadiusM(pitchM, z1);
  // The band hands the strand to the new pin when rounding leaves a whole number of teeth just short.
  const teethTurned = Math.floor((chi * z1) / TURN + WHOLE_STEP_BAND);
  const psi = chi - (TURN * teethTurned) / z1 - half;
  const height = r * Math.cos(psi);
  // A clockwise driver is the mirror image in the line of centres. A driver at rest is drawn as the counter-clockwise one.
  const side = driverSpeedRadS < 0 ? -1 : 1;
  const point = (x: number, y: number): Point => [x, side * y + 0];
  const sprocket = Array.from({ length: z1 }, (_, j) => {
    const beta = Math.PI / 2 - half + chi + (TURN * j) / z1;
    return point(r * Math.cos(beta), r * Math.sin(beta));
  });
  const carrierX = -r * Math.sin(psi);
  const strand = Array.from({ length: STRAND_PIN_COUNT }, (_, m) => point(carrierX + (m + 1) * pitchM, height));
  const data: QueryData = {
    chiRad: chi, psiRad: psi, teethTurned,
    strandDisplacementM: teethTurned * pitchM + r * (Math.sin(psi) + Math.sin(half)),
    chainSpeedMPerS: Math.abs(driverSpeedRadS) * r * Math.cos(psi),
    carryingPinHeightM: height,
    // each tooth turned hands the strand to the pin one place back
    carryingPinIndex: (z1 - (teethTurned % z1)) % z1,
    pinPositionsM: [...sprocket, ...strand],
  };
  return { status: 'valid', data, diagnostics: [] };
}

export const model: Model<Params, RunData, QueryData> = { kind: 'swept', validate, solve, query };
