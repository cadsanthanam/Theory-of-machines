// D11 science: the equilibrium speed of the Watt, Porter and Hartnell governors over the travel, the stability class, the rise and
// fall speeds with sleeve friction, where the sleeve goes at a new speed, and the Hartnell spring design. SI in, SI out; speeds in
// rad/s and never negative. Equations and input rules: topic SSOT section 2. Closed forms only. No React, no drawing.
// Frame D11-governor-rz-v1: r out from the spindle to a ball, z up along the spindle.
import type { Diagnostic, Numeric, Outcome } from '../../src/shared/scientific-run';

export const CONVENTION_ID = 'D11-governor-rz-v1';
export const MODEL_VERSION = '0.1.0';
export const STANDARD_GRAVITY = 9.80665;
export const RAD_S_PER_REV_MIN = Math.PI / 30;
/** A spring setting whose C ± F is within this share of (m_s g + S1 + F) is isochronous. */
export const CLASS_BAND = 1e-9;
/** A speed within this share of a balance speed counts as that speed. */
export const SPEED_BAND = 1e-9;
/** Equal intervals of the travel for the drawn curve and the export grid. */
export const GRID_INTERVALS = 50;

type Range = readonly [min: number, max: number];
export const LIMITS = {
  ballMassKg: [0.05, 50], sleeveMassKg: [0, 500], armLengthM: [0.05, 1], ballArmM: [0.01, 0.5], sleeveArmM: [0.01, 0.5],
  fulcrumRadiusM: [0.01, 0.5], springStiffnessNPerM: [0, 1e6], springForceLowN: [0, 1e5], radiusLowM: [0.005, 1],
  radiusHighM: [0.005, 1], sleeveFrictionN: [0, 2000], speedRadPerS: [0, 200],
} as const satisfies Record<string, Range>;

export interface WattInput {
  readonly governorType: 'watt';
  readonly ballMassKg: number;
  readonly armLengthM: number;
  readonly radiusLowM: number;
  readonly radiusHighM: number;
}
export interface PorterInput {
  readonly governorType: 'porter';
  readonly ballMassKg: number;
  readonly sleeveMassKg: number;
  readonly armLengthM: number;
  readonly radiusLowM: number;
  readonly radiusHighM: number;
  readonly sleeveFrictionN: number;
}
export interface HartnellInput {
  readonly governorType: 'hartnell';
  readonly ballMassKg: number;
  readonly sleeveMassKg: number;
  readonly ballArmM: number;
  readonly sleeveArmM: number;
  readonly fulcrumRadiusM: number;
  readonly springStiffnessNPerM: number;
  /** Spring force on the sleeve with the balls at radiusLowM. */
  readonly springForceLowN: number;
  readonly radiusLowM: number;
  readonly radiusHighM: number;
  readonly sleeveFrictionN: number;
}
export type GovernorInput = WattInput | PorterInput | HartnellInput;
export type SleeveResponseInput = GovernorInput & { readonly currentRadiusM: number; readonly speedRadPerS: number };
export interface DesignInput {
  readonly ballMassKg: number;
  readonly sleeveMassKg: number;
  readonly ballArmM: number;
  readonly sleeveArmM: number;
  readonly radiusLowM: number;
  readonly speedLowRadPerS: number;
  readonly radiusHighM: number;
  readonly speedHighRadPerS: number;
}

export type StabilityClass = 'stable' | 'isochronous' | 'unstable';
export type SleeveState = 'held-by-friction' | 'in-balance' | 'rose' | 'fell' | 'at-upper-stop' | 'at-lower-stop' | 'unstable-balance' | 'neutral-balance';
export interface GovernorRun {
  readonly stabilityClass: StabilityClass;
  /** With friction only. */
  readonly riseClass?: StabilityClass;
  readonly fallClass?: StabilityClass;
  /** Porter and Hartnell. */
  readonly sleeveLiftM?: number;
  /** Frictionless balance speeds at the two ends of the travel. */
  readonly speedLow: number;
  readonly speedHigh: number;
  /** speedHigh − speedLow: negative when unstable, exactly 0 when isochronous. */
  readonly speedRange: number;
  /** Range over mean. Absent when unstable. */
  readonly sensitiveness?: number;
  /** Hartnell only: the spring force at radiusLowM that would make one speed, and that speed. */
  readonly isochronousSpringForceN?: number;
  readonly isochronousSpeed?: number;
  /** Why a quantity is absent. */
  readonly applicability: Readonly<Record<string, string>>;
}
export interface GovernorPoint {
  readonly radiusM: number;
  /** Watt and Porter: height of the upper pivot above the balls. */
  readonly heightM?: number;
  /** Hartnell: turn of the bell crank, positive when the balls are out. */
  readonly crankTurnRad?: number;
  /** Porter and Hartnell: sleeve lift from its lowest working position. */
  readonly liftM?: number;
  readonly springForceN?: number;
  readonly equilibriumSpeed: number;
  /** dω/dr of the frictionless curve, rad/s per metre. */
  readonly speedSlope: number;
  readonly controllingForceN: number;
  /** Watt and Porter, without friction: the pull in the upper arm, and (Porter) in the lower arm. */
  readonly upperArmTensionN?: number;
  readonly lowerArmTensionN?: number;
  /** With friction only. */
  readonly riseSpeed?: number;
  readonly fallSpeed?: Numeric;
  readonly deadBand?: Numeric;
  readonly deadBandShare?: Numeric;
}
export interface SleeveResponse {
  readonly newRadiusM: number;
  readonly liftM?: number;
  readonly state: SleeveState;
  /** With friction only: the thresholds at the new radius. */
  readonly riseSpeed?: number;
  readonly fallSpeed?: Numeric;
  /** The frictionless radius for this speed. Absent when it is outside the travel. */
  readonly equilibriumRadiusM?: Numeric;
}
export interface DesignData {
  readonly springForceLowN: number;
  readonly springForceHighN: number;
  readonly springStiffnessNPerM: number;
  readonly liftM: number;
  readonly isochronousSpringForceN: number;
  readonly designClass: StabilityClass;
}

// ── Equations. Each takes checked numbers; the solvers below do the checking. ─────────────────────────────────────────────

export const armHeight = (armLengthM: number, radiusM: number): number => Math.sqrt(armLengthM * armLengthM - radiusM * radiusM);
/** Watt: ω² = g/h. */
export const wattSpeed = (heightM: number, gravity = STANDARD_GRAVITY): number => Math.sqrt(gravity / heightM);
/** Porter with equal arms: ω² = (m g + m_s g + F_s)/(m h). */
export const porterSpeedSquared = (ballMassKg: number, sleeveMassKg: number, heightM: number, frictionN: number): number =>
  ((ballMassKg + sleeveMassKg) * STANDARD_GRAVITY + frictionN) / (ballMassKg * heightM);
/** Hartnell with the ball's weight neglected: ω² = (m_s g + S + F_s) b/(2 a m r). */
export const hartnellSpeedSquared = (p: Pick<HartnellInput, 'ballMassKg' | 'sleeveMassKg' | 'ballArmM' | 'sleeveArmM'>, radiusM: number, springForceN: number, frictionN: number): number =>
  ((p.sleeveMassKg * STANDARD_GRAVITY + springForceN + frictionN) * p.sleeveArmM) / (2 * p.ballArmM * p.ballMassKg * radiusM);

const springForce = (p: HartnellInput, radiusM: number) => p.springForceLowN + p.springStiffnessNPerM * (p.sleeveArmM / p.ballArmM) * (radiusM - p.radiusLowM);
/** C of SSOT 2.6 (8): ω² = (b/(2am)) [(C + F_s)/r + k b/a]. */
const springExcess = (p: HartnellInput) => p.sleeveMassKg * STANDARD_GRAVITY + p.springForceLowN - p.springStiffnessNPerM * (p.sleeveArmM / p.ballArmM) * p.radiusLowM;
const frictionOf = (p: GovernorInput) => (p.governorType === 'watt' ? 0 : p.sleeveFrictionN);

/** The class of the curve with a signed friction force: Watt and Porter curves always rise. */
function classOf(p: GovernorInput, signedFrictionN: number): StabilityClass {
  if (p.governorType !== 'hartnell') return 'stable';
  const excess = springExcess(p) + signedFrictionN, band = CLASS_BAND * (p.sleeveMassKg * STANDARD_GRAVITY + p.springForceLowN + p.sleeveFrictionN);
  return excess < -band ? 'stable' : excess > band ? 'unstable' : 'isochronous';
}
/** ω² on the curve with a signed friction force. Zero or less: no speed holds the sleeve there. */
function speedSquared(p: GovernorInput, radiusM: number, signedFrictionN: number): number {
  if (p.governorType === 'watt') return STANDARD_GRAVITY / armHeight(p.armLengthM, radiusM);
  if (p.governorType === 'porter') return porterSpeedSquared(p.ballMassKg, p.sleeveMassKg, armHeight(p.armLengthM, radiusM), signedFrictionN);
  // Within the class band the curve is flat: one speed at every radius.
  if (classOf(p, signedFrictionN) === 'isochronous') return (p.springStiffnessNPerM * p.sleeveArmM * p.sleeveArmM) / (2 * p.ballArmM * p.ballArmM * p.ballMassKg);
  return hartnellSpeedSquared(p, radiusM, springForce(p, radiusM), signedFrictionN);
}
/** The radius that balances at a speed (SSOT 2.6 (11)), or null when no radius does. */
function radiusFor(p: GovernorInput, speed: number, signedFrictionN: number): number | null {
  const w2 = speed * speed;
  if (p.governorType === 'hartnell') {
    const slope = (2 * p.ballArmM * p.ballMassKg * w2) / p.sleeveArmM - p.springStiffnessNPerM * (p.sleeveArmM / p.ballArmM);
    const radius = (springExcess(p) + signedFrictionN) / slope;
    return slope !== 0 && radius > 0 ? radius : null;
  }
  const height = p.governorType === 'watt' ? STANDARD_GRAVITY / w2
    : ((p.ballMassKg + p.sleeveMassKg) * STANDARD_GRAVITY + signedFrictionN) / (p.ballMassKg * w2);
  return height > 0 && height < p.armLengthM ? armHeight(p.armLengthM, height) : null;
}
function liftAt(p: GovernorInput, radiusM: number): number | undefined {
  if (p.governorType === 'porter') return 2 * (armHeight(p.armLengthM, p.radiusLowM) - armHeight(p.armLengthM, radiusM));
  if (p.governorType === 'hartnell') return (p.sleeveArmM / p.ballArmM) * (radiusM - p.radiusLowM);
  return undefined;
}

// ── Figures that follow from the equations, for the written pages and the drawings. ───────────────────────────────────────

/** The weight of a mass, m g. */
export const weightN = (massKg: number): number => massKg * STANDARD_GRAVITY;
/** The middle of two speeds: what a range or a dead band is compared with. */
export const meanSpeed = (first: number, second: number): number => (first + second) / 2;
/** The pull toward the spindle that a ball needs, m ω² r. */
export const ballPullN = (ballMassKg: number, speedRadPerS: number, radiusM: number): number => ballMassKg * speedRadPerS * speedRadPerS * radiusM;
/** Watt read backwards: the height of the pivot above the balls at a speed, h = g/ω². */
export const wattHeightM = (speedRadPerS: number): number => STANDARD_GRAVITY / (speedRadPerS * speedRadPerS);
/** How far the balls of a Watt governor rise between two speeds: the height falls by as much. */
export const wattRiseM = (fromRadPerS: number, toRadPerS: number): number => wattHeightM(fromRadPerS) - wattHeightM(toRadPerS);
/** The controlling force of a Hartnell setting without friction as a straight line in the radius, ½ (m_s g + S) b/a. It can be read at any
 *  radius, also outside the travel, where it shows the class of the setting and is no position the balls can take. */
export const hartnellControllingLineN = (p: HartnellInput, radiusM: number): number => ((weightN(p.sleeveMassKg) + springForce(p, radiusM)) * p.sleeveArmM) / (2 * p.ballArmM);
/** How far the squares of the rising and falling speeds stand from the square of the balance speed. */
export const squaredSpeedShifts = (balanceRadPerS: number, riseRadPerS: number, fallRadPerS: number): { readonly above: number; readonly below: number } =>
  ({ above: riseRadPerS * riseRadPerS - balanceRadPerS * balanceRadPerS, below: balanceRadPerS * balanceRadPerS - fallRadPerS * fallRadPerS });

// ── Input rules ───────────────────────────────────────────────────────────────────────────────────────────────────────

const NAMES: Record<string, string> = {
  governorType: 'kind of governor', ballMassKg: 'mass of a ball', sleeveMassKg: 'mass of the sleeve', armLengthM: 'arm length',
  ballArmM: 'ball arm', sleeveArmM: 'sleeve arm', fulcrumRadiusM: 'fulcrum radius', springStiffnessNPerM: 'spring stiffness',
  springForceLowN: 'spring force', radiusLowM: 'inner stop', radiusHighM: 'outer stop', sleeveFrictionN: 'friction force',
  currentRadiusM: 'present radius', speedRadPerS: 'speed', speedLowRadPerS: 'speed at the smaller radius', speedHighRadPerS: 'speed at the larger radius',
};
const LENGTHS = new Set(['armLengthM', 'ballArmM', 'sleeveArmM', 'fulcrumRadiusM', 'radiusLowM', 'radiusHighM']);
const SPEEDS = new Set(['speedRadPerS', 'speedLowRadPerS', 'speedHighRadPerS']);
const UNITS: Record<string, string> = { ballMassKg: 'kg', sleeveMassKg: 'kg', springStiffnessNPerM: 'N/m', springForceLowN: 'N', sleeveFrictionN: 'N' };
const GOVERNOR_KEYS = {
  watt: ['ballMassKg', 'armLengthM', 'radiusLowM', 'radiusHighM'],
  porter: ['ballMassKg', 'sleeveMassKg', 'armLengthM', 'radiusLowM', 'radiusHighM', 'sleeveFrictionN'],
  hartnell: ['ballMassKg', 'sleeveMassKg', 'ballArmM', 'sleeveArmM', 'fulcrumRadiusM', 'springStiffnessNPerM', 'springForceLowN', 'radiusLowM', 'radiusHighM', 'sleeveFrictionN'],
} as const;
const DESIGN_KEYS = ['ballMassKg', 'sleeveMassKg', 'ballArmM', 'sleeveArmM', 'radiusLowM', 'speedLowRadPerS', 'radiusHighM', 'speedHighRadPerS'] as const;

/** Collects faults: one diagnostic for each code, naming every field it applies to. */
function faults() {
  const found = new Map<string, Diagnostic>();
  return {
    add(code: string, message: string, field: string) {
      const d = found.get(code);
      if (d) d.fields.push(field);
      else found.set(code, { code, message, fields: [field] });
    },
    list: () => [...found.values()],
  };
}
type Faults = ReturnType<typeof faults>;
const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
const record = (raw: unknown): Record<string, unknown> =>
  raw !== null && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};

function checkNumber(bad: Faults, key: string, value: unknown): void {
  const name = NAMES[key] ?? key;
  if (typeof value !== 'number' || !Number.isFinite(value)) return bad.add('d11.not-valid', `Enter a number for the ${name}.`, key);
  const [min, max]: Range = key.startsWith('speed') ? LIMITS.speedRadPerS : LIMITS[key as keyof typeof LIMITS];
  if (SPEEDS.has(key)) {
    if (value < 0) return bad.add('d11.rate-negative', 'Give the speed as a size.', key);
    // A design point needs a turning spindle.
    if (key !== 'speedRadPerS' && value === 0) return bad.add('d11.out-of-range', `Choose a ${name} above zero.`, key);
  } else if (LENGTHS.has(key) || key === 'ballMassKg') {
    if (value <= 0) return bad.add(key === 'ballMassKg' ? 'd11.mass-not-positive' : 'd11.length-not-positive', `The ${name} must be more than zero.`, key);
  } else if (value < 0) return bad.add('d11.value-negative', `The ${name} cannot be negative.`, key);
  if (value < min || value > max) {
    const unit = SPEEDS.has(key) ? 'rad/s' : LENGTHS.has(key) ? 'm' : (UNITS[key] ?? '');
    bad.add('d11.out-of-range', `Choose a ${name} from ${min} to ${max} ${unit}.`, key);
  }
}
function checkRecord(bad: Faults, raw: Record<string, unknown>, keys: readonly string[], others: readonly string[] = []): void {
  for (const key of Object.keys(raw)) if (!keys.includes(key) && !others.includes(key)) bad.add('d11.not-valid', 'This set of inputs has no such entry.', key);
  for (const key of keys) checkNumber(bad, key, raw[key]);
}
function checkOrder(bad: Faults, raw: Record<string, unknown>): void {
  const low = raw.radiusLowM, high = raw.radiusHighM;
  if (typeof low === 'number' && typeof high === 'number' && low >= high) bad.add('d11.travel-order', 'The inner stop must be closer to the spindle than the outer stop.', 'radiusLowM');
}
/** `speeds` are further numbers to check; `others` are keys that the caller checks itself. */
function governorFaults(raw: Record<string, unknown>, speeds: readonly string[] = [], others: readonly string[] = []): Diagnostic[] {
  const type = raw.governorType;
  if (type !== 'watt' && type !== 'porter' && type !== 'hartnell') return [note('d11.not-valid', 'Choose a Watt, Porter or Hartnell governor.', 'governorType')];
  const bad = faults();
  checkRecord(bad, raw, [...GOVERNOR_KEYS[type], ...speeds], ['governorType', ...others]);
  checkOrder(bad, raw);
  return bad.list();
}
export type Validation<T> = { ok: true; value: T } | { ok: false; diagnostics: Diagnostic[] };

export function validateGovernor(raw: unknown): Validation<GovernorInput> {
  const input = record(raw), diagnostics = governorFaults(input);
  return diagnostics.length ? { ok: false, diagnostics } : { ok: true, value: input as unknown as GovernorInput };
}
export function validateSleeveResponse(raw: unknown): Validation<SleeveResponseInput> {
  const input = record(raw), rest = governorFaults(input, ['speedRadPerS'], ['currentRadiusM']);
  // The present radius has no range of its own: it must lie on the travel.
  const { currentRadiusM: r, radiusLowM: low, radiusHighM: high } = input;
  if (typeof r !== 'number' || !Number.isFinite(r)) rest.push(note('d11.not-valid', 'Enter a number for the present radius.', 'currentRadiusM'));
  else if (typeof low === 'number' && typeof high === 'number' && low < high && (r < low || r > high)) {
    rest.push(note('d11.radius-outside-travel', `The balls must start between ${low * 1000} and ${high * 1000} mm.`, 'currentRadiusM'));
  }
  return rest.length ? { ok: false, diagnostics: rest } : { ok: true, value: input as unknown as SleeveResponseInput };
}
export function validateDesign(raw: unknown): Validation<DesignInput> {
  const input = record(raw), bad = faults();
  checkRecord(bad, input, DESIGN_KEYS);
  checkOrder(bad, input);
  return bad.list().length ? { ok: false, diagnostics: bad.list() } : { ok: true, value: input as unknown as DesignInput };
}

/** Both ends of the travel must be within reach of the arms. */
function reach(p: GovernorInput): Diagnostic | null {
  if (p.governorType === 'hartnell') {
    const out = [p.radiusLowM, p.radiusHighM].find((r) => Math.abs(r - p.fulcrumRadiusM) >= p.ballArmM);
    return out === undefined ? null : note('d11.crank-too-short', `The ball arm is ${p.ballArmM * 1000} mm long, so the balls cannot reach ${out * 1000} mm.`, 'ballArmM', 'radiusLowM', 'radiusHighM');
  }
  return p.radiusHighM < p.armLengthM ? null : note('d11.arm-too-short', `The arms are ${p.armLengthM * 1000} mm long, so the balls cannot reach ${p.radiusHighM * 1000} mm.`, 'armLengthM', 'radiusHighM');
}
const HOLDS = 'Friction at the sleeve is larger than the weight it carries: once the sleeve has risen it would stay up even with the engine stopped.';
const holdsNote = () => note('d11.friction-holds-sleeve', HOLDS, 'sleeveFrictionN');

const valid = (valueSI: number, unitSI: string): Numeric => ({ valueSI, unitSI, status: 'valid' });
/** The speeds at which the sleeve starts to rise and to fall at one radius. */
function thresholds(p: GovernorInput, radiusM: number) {
  const friction = frictionOf(p);
  const riseSpeed = Math.sqrt(speedSquared(p, radiusM, friction)), down = speedSquared(p, radiusM, -friction);
  const fall: Numeric = down > 0 ? valid(Math.sqrt(down), 'rad/s') : { valueSI: null, unitSI: 'rad/s', status: 'infeasible', reason: HOLDS };
  return { riseSpeed, fallSpeed: fall };
}

// ── Solvers ───────────────────────────────────────────────────────────────────────────────────────────────────────

export function solveGovernor(input: GovernorInput): Outcome<GovernorRun> {
  const checked = validateGovernor(input);
  if (!checked.ok) return { status: 'invalid-input', diagnostics: checked.diagnostics };
  const p = checked.value, out = reach(p);
  if (out) return { status: 'infeasible', diagnostics: [out] };

  const friction = frictionOf(p), stabilityClass = classOf(p, 0), applicability: Record<string, string> = {};
  const speedLow = Math.sqrt(speedSquared(p, p.radiusLowM, 0)), speedHigh = Math.sqrt(speedSquared(p, p.radiusHighM, 0));
  const speedRange = stabilityClass === 'isochronous' ? 0 : speedHigh - speedLow;
  const lift = liftAt(p, p.radiusHighM);
  if (lift === undefined) applicability.sleeveLiftM = 'the Watt model has no sleeve';
  if (stabilityClass === 'unstable') applicability.sensitiveness = 'unstable: no working band';
  return {
    status: 'valid', diagnostics: [],
    data: {
      stabilityClass,
      ...(friction > 0 ? { riseClass: classOf(p, friction), fallClass: classOf(p, -friction) } : {}),
      ...(lift === undefined ? {} : { sleeveLiftM: lift }),
      speedLow, speedHigh, speedRange,
      ...(stabilityClass === 'unstable' ? {} : { sensitiveness: speedRange / meanSpeed(speedLow, speedHigh) }),
      ...(p.governorType === 'hartnell' ? {
        isochronousSpringForceN: p.springStiffnessNPerM * (p.sleeveArmM / p.ballArmM) * p.radiusLowM - p.sleeveMassKg * STANDARD_GRAVITY,
        isochronousSpeed: Math.sqrt((p.springStiffnessNPerM * p.sleeveArmM * p.sleeveArmM) / (2 * p.ballArmM * p.ballArmM * p.ballMassKg)),
      } : {}),
      applicability,
    },
  };
}

export function queryGovernor(input: GovernorInput, radiusM: number): Outcome<GovernorPoint> {
  const checked = validateGovernor(input);
  if (!checked.ok) return { status: 'invalid-input', diagnostics: checked.diagnostics };
  const p = checked.value, out = reach(p);
  if (out) return { status: 'infeasible', diagnostics: [out] };
  if (!Number.isFinite(radiusM)) return { status: 'invalid-input', diagnostics: [note('d11.not-valid', 'Enter a number for the radius.', 'radiusM')] };
  if (radiusM < p.radiusLowM || radiusM > p.radiusHighM) {
    return { status: 'unsupported', diagnostics: [note('d11.radius-out-of-range', `The balls only move between ${p.radiusLowM * 1000} and ${p.radiusHighM * 1000} mm.`, 'radiusM')] };
  }

  const friction = frictionOf(p), w2 = speedSquared(p, radiusM, 0), equilibriumSpeed = Math.sqrt(w2), lift = liftAt(p, radiusM);
  const diagnostics: Diagnostic[] = [];
  let geometry: Partial<GovernorPoint>;
  if (p.governorType === 'hartnell') {
    const slope = classOf(p, 0) === 'isochronous' ? 0 : (-(p.sleeveArmM / (2 * p.ballArmM * p.ballMassKg)) * springExcess(p)) / (radiusM * radiusM * 2 * equilibriumSpeed);
    geometry = { crankTurnRad: Math.asin((radiusM - p.fulcrumRadiusM) / p.ballArmM), springForceN: springForce(p, radiusM), speedSlope: slope };
  } else {
    const h = armHeight(p.armLengthM, radiusM), perHeight = p.armLengthM / h;
    const lower = p.governorType === 'porter' ? (p.sleeveMassKg * STANDARD_GRAVITY * perHeight) / 2 : 0;
    geometry = {
      heightM: h, speedSlope: (equilibriumSpeed * radiusM) / (2 * h * h),
      upperArmTensionN: p.ballMassKg * STANDARD_GRAVITY * perHeight + lower,
      ...(p.governorType === 'porter' ? { lowerArmTensionN: lower } : {}),
    };
  }
  let band: Partial<GovernorPoint> = {};
  if (friction > 0) {
    const { riseSpeed, fallSpeed } = thresholds(p, radiusM);
    if (fallSpeed.status === 'valid') {
      const width = riseSpeed - fallSpeed.valueSI;
      band = { riseSpeed, fallSpeed, deadBand: valid(width, 'rad/s'), deadBandShare: valid(width / meanSpeed(riseSpeed, fallSpeed.valueSI), '1') };
    } else {
      diagnostics.push(holdsNote());
      band = { riseSpeed, fallSpeed, deadBand: { ...fallSpeed }, deadBandShare: { ...fallSpeed, unitSI: '1' } };
    }
  }
  return {
    status: 'valid', diagnostics,
    data: {
      radiusM, equilibriumSpeed, controllingForceN: p.ballMassKg * w2 * radiusM,
      ...(lift === undefined ? {} : { liftM: lift }),
      ...(geometry as { speedSlope: number }), ...band,
    },
  };
}

/** Where the sleeve comes to rest at a new steady speed (SSOT 2.6 (12)). It does not model the motion. */
export function solveSleeveResponse(input: SleeveResponseInput): Outcome<SleeveResponse> {
  const checked = validateSleeveResponse(input);
  if (!checked.ok) return { status: 'invalid-input', diagnostics: checked.diagnostics };
  const p = checked.value, out = reach(p);
  if (out) return { status: 'infeasible', diagnostics: [out] };

  const { currentRadiusM: r0, speedRadPerS: speed, radiusLowM: low, radiusHighM: high } = p, friction = frictionOf(p);
  const here = thresholds(p, r0), fallAt = here.fallSpeed.valueSI ?? 0;
  let newRadiusM = r0, state: SleeveState;
  if (speed > here.riseSpeed * (1 + SPEED_BAND)) {
    const r = classOf(p, friction) === 'stable' ? radiusFor(p, speed, friction) : null;
    if (r === null || r > high) [newRadiusM, state] = [high, 'at-upper-stop'];
    else [newRadiusM, state] = [r, 'rose'];
  } else if (speed < fallAt * (1 - SPEED_BAND)) {
    const r = classOf(p, -friction) === 'stable' ? radiusFor(p, speed, -friction) : null;
    if (r === null || r < low) [newRadiusM, state] = [low, 'at-lower-stop'];
    else [newRadiusM, state] = [r, 'fell'];
  } else {
    const kind = classOf(p, 0);
    state = friction > 0 ? 'held-by-friction' : kind === 'stable' ? 'in-balance' : kind === 'unstable' ? 'unstable-balance' : 'neutral-balance';
  }

  const diagnostics: Diagnostic[] = [], lift = liftAt(p, newRadiusM);
  let thresholdsThere: Partial<SleeveResponse> = {};
  if (friction > 0) {
    thresholdsThere = thresholds(p, newRadiusM);
    if (thresholdsThere.fallSpeed?.status !== 'valid') diagnostics.push(holdsNote());
  }
  let equilibrium: Numeric | undefined;
  if (classOf(p, 0) === 'isochronous') {
    const one = Math.sqrt(speedSquared(p, r0, 0));
    if (Math.abs(speed - one) <= SPEED_BAND * one) equilibrium = { valueSI: null, unitSI: 'm', status: 'underdetermined', reason: 'any radius balances at this speed' };
  } else {
    const r = radiusFor(p, speed, 0);
    // A radius that misses a stop by rounding alone is that stop.
    if (r !== null && r >= low * (1 - SPEED_BAND) && r <= high * (1 + SPEED_BAND)) equilibrium = valid(Math.min(high, Math.max(low, r)), 'm');
  }
  return {
    status: 'valid', diagnostics,
    data: {
      newRadiusM, state,
      ...(lift === undefined ? {} : { liftM: lift }),
      ...thresholdsThere,
      ...(equilibrium ? { equilibriumRadiusM: equilibrium } : {}),
    },
  };
}

/** The spring forces and stiffness that make a Hartnell governor balance at two stated points (SSOT 2.6 (9)). */
export function designHartnell(input: DesignInput): Outcome<DesignData> {
  const checked = validateDesign(input);
  if (!checked.ok) return { status: 'invalid-input', diagnostics: checked.diagnostics };
  const p = checked.value, leverage = p.sleeveArmM / p.ballArmM, weight = p.sleeveMassKg * STANDARD_GRAVITY;
  const force = (radius: number, speed: number) => (2 * p.ballArmM * p.ballMassKg * speed * speed * radius) / p.sleeveArmM - weight;
  const springForceLowN = force(p.radiusLowM, p.speedLowRadPerS), springForceHighN = force(p.radiusHighM, p.speedHighRadPerS);
  const liftM = leverage * (p.radiusHighM - p.radiusLowM), springStiffnessNPerM = (springForceHighN - springForceLowN) / liftM;
  const forces = { springForceLowN, springForceHighN, springStiffnessNPerM };
  const fields = ['speedLowRadPerS', 'speedHighRadPerS'];
  if (springForceHighN < springForceLowN) {
    return { status: 'infeasible', data: forces, diagnostics: [note('d11.design-stiffness-negative', 'A spring cannot do this: its force would have to fall as it is squeezed. Choose a higher speed at the larger radius.', ...fields)] };
  }
  if (springForceLowN < 0 || springForceHighN < 0) {
    return { status: 'infeasible', data: forces, diagnostics: [note('d11.design-spring-pulls', "At these speeds the sleeve's weight alone is too much: the spring would have to pull the sleeve up.", ...fields)] };
  }
  const isochronousSpringForceN = springStiffnessNPerM * leverage * p.radiusLowM - weight;
  const excess = springForceLowN - isochronousSpringForceN, band = CLASS_BAND * (weight + springForceLowN);
  const designClass: StabilityClass = excess < -band ? 'stable' : excess > band ? 'unstable' : 'isochronous';
  return { status: 'valid', diagnostics: [], data: { ...forces, liftM, isochronousSpringForceN, designClass } };
}

/** Radius that puts the sleeve at a given lift above its lowest working position. Porter and Hartnell. */
export function radiusAtLift(p: PorterInput | HartnellInput, liftM: number): number {
  const radius = p.governorType === 'hartnell' ? p.radiusLowM + liftM * (p.ballArmM / p.sleeveArmM)
    : armHeight(p.armLengthM, armHeight(p.armLengthM, p.radiusLowM) - liftM / 2);
  // No lift and full lift are the two stops themselves, not radii one rounding error outside the travel.
  return [p.radiusLowM, p.radiusHighM].find((stop) => Math.abs(radius - stop) <= 1e-12) ?? radius;
}

/** The radii of the drawn curve and the export: equal intervals of the travel, both ends exact. */
export function travelGrid(p: GovernorInput, intervals = GRID_INTERVALS): number[] {
  const step = (p.radiusHighM - p.radiusLowM) / intervals;
  return Array.from({ length: intervals + 1 }, (_, i) => (i === intervals ? p.radiusHighM : p.radiusLowM + i * step));
}
