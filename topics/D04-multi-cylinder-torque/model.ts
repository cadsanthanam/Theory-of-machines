// D04 science: the combined torque of several like cylinders on one shaft, and the comparison of its energy swing on an equal basis.
// D04 owns the firing delays and the sum of shifted copies; D02 evaluates and integrates every curve, and D05 gives a four-stroke cylinder's
// curve. SI in, SI out; angles in radians; torque counter-clockwise positive. Equations, states and input rules: topic SSOT section 2.
import type { Diagnostic, Numeric, Outcome } from '../../src/shared/scientific-run';
import { d02Query, d02Run } from '../D02-turning-moment-energy/model';
import type { D02CurveRun, D02Query, D02Run, SumCurve, TorqueCurve } from '../D02-turning-moment-energy/model';
import { d05Run } from '../D05-four-stroke-idealized-torque/model';

export const CONVENTION_ID = 'D-xy-ccw-v1';
export const MODEL_ID = 'd04-multi-cylinder-torque';
export const MODEL_VERSION = '0.1.0';
export const CYLINDERS_MAX = 12;
export const EQUAL_BASIS_HELD = 'Same cycle, same work per cycle and the same curve shape; the size of each cylinder is not held equal.';
const SAME_ANGLE = 1e-9;

export type D04Firing =
  | { readonly kind: 'even' }
  | { readonly kind: 'delays'; readonly delaysRad: readonly number[] }
  | { readonly kind: 'order'; readonly order: readonly number[] };
export interface D04Params {
  /** 2π or 4π: the cycle all cylinders share. */
  readonly cycleSpanRad: number;
  /** One cylinder's curve, as its owner gives it. */
  readonly single: TorqueCurve;
  readonly cylinders: number;
  readonly firing: D04Firing;
}
export type FiringSet = 'even' | 'uneven' | 'coincident';
export interface D04Run {
  readonly params: D04Params;
  readonly cycleSpanRad: number;
  /** By cylinder: how far its whole cycle runs behind cylinder 1's cycle angle. */
  readonly firingDelaysRad: readonly number[];
  readonly firingSet: FiringSet;
  readonly torqueCurve: SumCurve;
  /** D02's run of one cylinder. */
  readonly single: D02CurveRun;
  /** D02's run of the combined curve, against a steady load equal to its mean. */
  readonly energy: D02CurveRun;
  readonly largestTorqueNm: number;
  readonly smallestTorqueNm: number;
  readonly equalBasis: {
    /** The swing of one cylinder of the same shape doing the same total work: the number of cylinders times one cylinder's. */
    readonly singleFluctuationJ: number;
    /** That swing divided by the combined swing. */
    readonly ratio: Numeric;
    readonly heldEqual: string;
  };
  readonly fluctuationAgainstOneCylinder: Numeric;
}
export type D04Query = D02Query & { readonly partsNm: readonly number[] };

// ── Input rules ───────────────────────────────────────────────────────────────────────────────────────────────────

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
const isRecord = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const OUTSIDE = 'This value is outside what the model accepts here';
const degrees = (rad: number) => `${Math.round((rad * 180) / Math.PI)}°`;
const mod = (angle: number, span: number) => ((angle % span) + span) % span;

/** Delays by cylinder for even spacing, taken in the given firing order. */
const spaced = (order: readonly number[], span: number): number[] => {
  const delays = new Array<number>(order.length).fill(0);
  order.forEach((cylinder, place) => { delays[cylinder - 1] = (place * span) / order.length; });
  return delays;
};
const firingOrderDefault = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

/** Everything that can be judged without looking at the single cylinder's curve. */
function checkFiring(raw: unknown): Diagnostic[] {
  if (!isRecord(raw)) return [note('D04.not-finite', `${OUTSIDE}: enter the cycle, the cylinders and the firing.`, 'parameters')];
  const found: Diagnostic[] = [];
  for (const key of Object.keys(raw)) if (!['cycleSpanRad', 'single', 'cylinders', 'firing'].includes(key)) found.push(note('D04.unknown-field', 'This input is not one the model takes.', key));

  const span = raw.cycleSpanRad;
  const declared = isNumber(span) && [2 * Math.PI, 4 * Math.PI].some((s) => Math.abs(span - s) <= SAME_ANGLE);
  if (!declared) found.push(note('D04.cycle-not-declared', 'Say whether these cylinders have a 360° or a 720° cycle.', 'cycleSpanRad'));

  const n = raw.cylinders;
  const counted = isNumber(n) && Number.isInteger(n) && n >= 1 && n <= CYLINDERS_MAX;
  if (!counted) found.push(note('D04.cylinder-count', 'Choose from 1 to 12 cylinders.', 'cylinders'));

  const firing = raw.firing;
  if (!isRecord(firing) || (firing.kind !== 'even' && firing.kind !== 'delays' && firing.kind !== 'order')) {
    found.push(note('D04.firing-unknown', 'Choose how the cylinders fire: evenly, by delays or in a firing order.', 'firing'));
    return found;
  }
  const keys = firing.kind === 'even' ? ['kind'] : ['kind', firing.kind === 'delays' ? 'delaysRad' : 'order'];
  for (const key of Object.keys(firing)) if (!keys.includes(key)) found.push(note('D04.unknown-field', 'This input is not one the model takes.', `firing.${key}`));
  if (!counted) return found;

  if (firing.kind === 'order') {
    const order = firing.order;
    if (!Array.isArray(order) || order.length !== n || !firingOrderDefault(n).every((cylinder) => order.includes(cylinder))) {
      found.push(note('D04.firing-order-not-a-permutation', 'The firing order must name every cylinder once.', 'firing.order'));
    }
  } else if (firing.kind === 'delays') {
    const delays = firing.delaysRad;
    if (!Array.isArray(delays) || delays.length !== n) found.push(note('D04.delay-count-mismatch', 'Give one firing delay for each cylinder.', 'firing.delaysRad'));
    else if (declared) delays.forEach((delay: unknown, i) => {
      const field = `firing.delaysRad.${i}`;
      if (!isNumber(delay)) found.push(note('D04.not-finite', `${OUTSIDE}: enter a number.`, field));
      else if (delay < 0 || delay >= span - SAME_ANGLE) {
        const other = span < 3 * Math.PI && delay >= span - SAME_ANGLE && delay < 4 * Math.PI - SAME_ANGLE;
        found.push(note('D04.delay-outside-cycle',
          `A firing delay must lie from 0 up to, but not including, the cycle angle (here ${degrees(span)}).${other ? ' This delay would fit a four-stroke cycle of 720°. Check which cycle these cylinders have.' : ''}`, field));
      }
    });
  }
  return found;
}

// ── The sum ───────────────────────────────────────────────────────────────────────────────────────────────────────

function firingSetOf(delays: readonly number[], span: number): FiringSet {
  const sorted = [...delays].sort((a, b) => a - b);
  const gaps = sorted.map((delay, i) => (i + 1 < sorted.length ? sorted[i + 1]! : sorted[0]! + span) - delay);
  if (delays.length > 1 && gaps.some((gap) => gap <= SAME_ANGLE)) return 'coincident';
  return gaps.every((gap) => Math.abs(gap - span / delays.length) <= SAME_ANGLE) ? 'even' : 'uneven';
}
/** The delays that would be even on a cycle half as long as the 720° one they are on. */
const spacedForHalfTheCycle = (delays: readonly number[], span: number) => span > 3 * Math.PI && delays.length > 1
  && [...delays].sort((a, b) => a - b).every((delay, i) => Math.abs(delay - (i * span) / (2 * delays.length)) <= SAME_ANGLE);

const torqueAt = (run: D02Run, angle: number) => (d02Query(run, angle) as { data: D02Query }).data.torqueNm.valueSI!;

/** Largest and smallest torque: at every corner from each side, and inside the pieces that are not straight. */
function torqueRange(run: D02CurveRun, straight: boolean, step: number): { largest: number; smallest: number } {
  const edges = run.breakpointsRad, h = 1e-7;
  let largest = -Infinity, smallest = Infinity;
  const take = (value: number) => { if (value > largest) largest = value; if (value < smallest) smallest = value; };
  edges.forEach((edge) => {
    take(torqueAt(run, edge));
    // The value just before the corner, carried to the corner along its own line.
    if (edge > 0) take(2 * torqueAt(run, edge - h) - torqueAt(run, edge - 2 * h));
  });
  if (straight) return { largest, smallest };
  const span = run.cycleSpanRad, cells = Math.ceil(span / step), at = (i: number) => (i * span) / cells;
  const values = Array.from({ length: cells + 1 }, (_, i) => torqueAt(run, at(i)));
  for (const sign of [1, -1]) {
    for (let i = 0; i <= cells; i++) {
      const v = sign * values[i]!;
      if (v < sign * values[Math.max(0, i - 1)]! || v < sign * values[Math.min(cells, i + 1)]!) continue;
      take(values[i]!);
      let lo = at(Math.max(0, i - 1)), hi = at(Math.min(cells, i + 1));
      for (let k = 0; k < 50; k++) {
        const a = lo + (hi - lo) * 0.382, b = lo + (hi - lo) * 0.618;
        if (sign * torqueAt(run, a) < sign * torqueAt(run, b)) lo = a; else hi = b;
      }
      take(torqueAt(run, (lo + hi) / 2));
    }
  }
  return { largest, smallest };
}

/** The curve of one four-stroke cylinder, from the work of its four strokes, as the four-stroke topic builds it. */
export function d04FourStrokeCylinder(strokeWorksJ: readonly number[]): Outcome<{ curve: TorqueCurve }> {
  // The triangle shape does not depend on the speed.
  const run = d05Run({ strokeWorksJ, shape: { kind: 'triangle' }, crankSpeedRadS: 1 });
  if (run.status !== 'valid') return { status: run.status as 'invalid-input', diagnostics: run.diagnostics };
  return { status: 'valid', data: { curve: (run.data as { torqueCurve: TorqueCurve }).torqueCurve }, diagnostics: run.diagnostics };
}

export function d04Run(params: D04Params): Outcome<D04Run> {
  const found = checkFiring(params);
  if (found.length) return { status: 'invalid-input', diagnostics: found };
  const { cycleSpanRad, single, cylinders: n, firing } = params;
  const span = Math.round(cycleSpanRad / Math.PI) * Math.PI;

  const alone = d02Run({ curve: single });
  if (alone.status !== 'valid') return { status: alone.status as 'invalid-input', diagnostics: alone.diagnostics };
  const one = alone.data as D02Run;
  if (one.kind === 'curve' && Math.abs(one.cycleSpanRad - span) > SAME_ANGLE) {
    return { status: 'unsupported', diagnostics: [note('D04.mixed-cycle-basis', 'Cylinders on a 360° cycle and on a 720° cycle cannot be added on one axis.', 'single', 'cycleSpanRad')] };
  }

  const firingDelaysRad = firing.kind === 'delays' ? firing.delaysRad.map((d) => d + 0) : spaced(firing.kind === 'order' ? firing.order : firingOrderDefault(n), span);
  // D02 refuses a part that is itself a sum or a set of areas, with its own sentence.
  const torqueCurve: SumCurve = { kind: 'sum', cycleSpanRad: span, parts: firingDelaysRad.map((delayRad) => ({ curve: single as SumCurve['parts'][number]['curve'], delayRad })) };
  const together = d02Run({ curve: torqueCurve });
  if (together.status !== 'valid') return { status: together.status as 'invalid-input', diagnostics: together.diagnostics };
  const energy = together.data as D02CurveRun, oneRun = one as D02CurveRun;

  const firingSet = firingSetOf(firingDelaysRad, span);
  const diagnostics: Diagnostic[] = [];
  if (firingSet === 'coincident') diagnostics.push(note('D04.cylinders-coincide', 'The cylinders that fire together act on the shaft like one larger cylinder.', 'firing'));
  if (firingSet !== 'even') {
    diagnostics.push(note('D04.uneven-firing', spacedForHalfTheCycle(firingDelaysRad, span)
      ? 'These delays are spaced for a 360° cycle. On a 720° cycle they leave a long stretch without a working stroke.'
      : 'These cylinders do not fire at equal intervals. Look at the gaps between working strokes.', 'firing'));
  }
  diagnostics.push(...together.diagnostics.map((d) => (d.code === 'D02.no-fluctuation' && n > 1 ? { ...d, message: 'The cylinders cancel each other\'s rise and fall exactly.' } : d)));

  const singleSwing = oneRun.fluctuationOfEnergyJ.valueSI!, swing = energy.fluctuationOfEnergyJ.valueSI!;
  const equal = n * singleSwing, small = 1e-9 * Math.max(equal, 1);
  const quotient = (top: number, bottom: number, reason: string): Numeric =>
    bottom > small ? { valueSI: top / bottom, unitSI: '1', status: 'valid' } : { valueSI: null, unitSI: '1', status: 'singular', reason };

  const harmonicOrder = single.kind === 'harmonic' ? Math.max(1, ...single.harmonics.map((h) => Math.abs(h.order))) : 1;
  const range = torqueRange(energy, single.kind === 'polyline', Math.min(Math.PI / 360, Math.PI / (8 * harmonicOrder)));

  return {
    status: 'valid', diagnostics,
    data: {
      params, cycleSpanRad: span, firingDelaysRad, firingSet, torqueCurve, single: oneRun, energy,
      largestTorqueNm: range.largest + 0, smallestTorqueNm: range.smallest + 0,
      equalBasis: { singleFluctuationJ: equal, ratio: quotient(equal, swing, 'Not defined: the combined torque does not fluctuate.'), heldEqual: EQUAL_BASIS_HELD },
      fluctuationAgainstOneCylinder: quotient(swing, singleSwing, 'Not defined: one cylinder\'s torque does not fluctuate.'),
    },
  };
}

/** The work the shaft receives in each half turn of the cycle: the change of the stored energy over it, and the work of the mean torque. */
export function d04HalfTurnWorksJ(run: D04Run): number[] {
  const stored = (angle: number) => (d04Query(run, angle) as { data: D04Query }).data.storedEnergyJ.valueSI!;
  return Array.from({ length: Math.round(run.cycleSpanRad / Math.PI) }, (_, k) => stored((k + 1) * Math.PI) - stored(k * Math.PI) + run.energy.meanTorqueNm * Math.PI);
}

/** One arrangement's fluctuation of energy beside another's: how much more it is, and how many times it. */
export function d04SwingComparison(run: D04Run, against: D04Run): { readonly extraJ: number; readonly times: Numeric } {
  const mine = run.energy.fluctuationOfEnergyJ.valueSI!, theirs = against.energy.fluctuationOfEnergyJ.valueSI!;
  const times: Numeric = theirs > 1e-9 * Math.max(mine, 1) ? { valueSI: mine / theirs, unitSI: '1', status: 'valid' } : { valueSI: null, unitSI: '1', status: 'singular', reason: 'Not defined: the other torque does not fluctuate.' };
  return { extraJ: mine - theirs, times };
}

type Harmonic = Extract<TorqueCurve, { kind: 'harmonic' }>;
/** The sum of n evenly spaced copies of a curve given by waves: n times the mean, and n times each wave that repeats a multiple of n times. */
export function d04EvenSumOfWaves(single: Harmonic, cylinders: number): Harmonic {
  return { ...single, meanTorqueNm: cylinders * single.meanTorqueNm,
    harmonics: single.harmonics.filter((h) => h.order % cylinders === 0).map((h) => ({ order: h.order, cosNm: cylinders * h.cosNm, sinNm: cylinders * h.sinNm })) };
}

/** The torque and stored energy of the shaft, and each cylinder's torque, at one crank angle. */
export function d04Query(run: D04Run, crankAngleRad: number): Outcome<D04Query> {
  if (!Number.isFinite(crankAngleRad)) return { status: 'invalid-input', diagnostics: [note('D04.not-finite', `${OUTSIDE}: enter a number.`, 'crankAngleRad')] };
  const span = run.cycleSpanRad, angle = mod(crankAngleRad, span);
  const at = d02Query(run.energy, angle);
  if (at.status !== 'valid') return { status: at.status as 'invalid-input', diagnostics: at.diagnostics };
  return { status: 'valid', diagnostics: [], data: { ...(at.data as D02Query), partsNm: run.firingDelaysRad.map((delay) => torqueAt(run.single, mod(angle - delay, span))) } };
}
