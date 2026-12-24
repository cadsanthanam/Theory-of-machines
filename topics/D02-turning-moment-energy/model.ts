// D02 science: the work, mean torque and stored energy of a torque curve against crank angle, where it crosses the load, and the fluctuation
// of energy. SI in, SI out; torque counter-clockwise positive on the shaft, load torque positive when it opposes the turning.
// Equations, states and input rules: topic SSOT section 2. The slider-crank curve is D01's torque and D01's work between two angles; none of
// D01's physics is written again. No React, no drawing. D03 to D06 consume the exported functions.
import type { Diagnostic, Failure, Numeric, Outcome } from '../../src/shared/scientific-run';
import { d01ForcesAt, d01WorkBetween, validateD01Params } from '../D01-slider-crank-forces-torque/model';
import type { D01Forces, D01Params } from '../D01-slider-crank-forces-torque/model';

export const CONVENTION_ID = 'D-xy-ccw-v1';
export const MODEL_ID = 'd02-turning-moment-energy';
export const MODEL_VERSION = '0.1.0';
export const CYCLE_SPAN_MAX_RAD = 100 * Math.PI;
export const TORQUE_MAX_NM = 1e6;
export const HARMONIC_TERMS_MAX = 24;
/** Waves per turn. It keeps at least ten search cells to a wave. */
export const HARMONIC_ORDER_MAX = 360;
export const VERTICES_MAX = 200;
export const AREAS_MAX = 50;
export const PARTS_MAX = 12;
/** A ledger closes when what is left over is at most this much per area, mm². */
export const CLOSURE_PER_AREA_MM2 = 0.5;
export const BALANCE_REL_TOL = 1e-9;
/** Widest cell of the crossing search for curves that are not straight lines: 0.1°. */
export const CROSSING_CELL_RAD = Math.PI / 1800;

export interface HarmonicTerm { readonly order: number; readonly cosNm: number; readonly sinNm: number }
export interface HarmonicCurve { readonly kind: 'harmonic'; readonly cycleSpanRad: number; readonly meanTorqueNm: number; readonly harmonics: readonly HarmonicTerm[] }
/** Straight lines through [angle, torque] corners; a jump is two corners at one angle. */
export interface PolylineCurve { readonly kind: 'polyline'; readonly cycleSpanRad: number; readonly vertices: readonly (readonly [number, number])[] }
export interface EngineCurve { readonly kind: 'engine'; readonly engine: D01Params }
/** T(θ) = Σ T_i(θ − delay_i). */
export interface SumCurve { readonly kind: 'sum'; readonly cycleSpanRad: number; readonly parts: readonly { readonly curve: HarmonicCurve | PolylineCurve | EngineCurve; readonly delayRad: number }[] }
/** A printed diagram's signed areas between successive crossings, with its two scales. */
export interface AreasCurve {
  readonly kind: 'areas';
  readonly signedAreasMm2: readonly number[];
  readonly torqueScaleNmPerMm: number;
  readonly angleScaleRadPerMm: number;
  readonly meanTorqueNm?: number;
  readonly cycleSpanRad?: number;
}
export type TorqueCurve = HarmonicCurve | PolylineCurve | EngineCurve | SumCurve | AreasCurve;
export type LoadTorque = { readonly kind: 'mean' } | { readonly kind: 'constant'; readonly torqueNm: number } | { readonly kind: 'curve'; readonly curve: HarmonicCurve | PolylineCurve };
export interface D02Params { readonly curve: TorqueCurve; readonly load?: LoadTorque }

export type EnergyExtreme = { readonly status: 'valid'; readonly angleRad: number; readonly valueJ: number } | { readonly status: Failure; readonly reason: string };
export interface D02CurveRun {
  readonly kind: 'curve';
  readonly params: D02Params;
  readonly cycleSpanRad: number;
  readonly workPerCycleJ: number;
  readonly meanTorqueNm: number;
  /** E at the end of the cycle: the work in less the work taken by the load. */
  readonly netWorkPerCycleJ: number;
  readonly crossingsRad: readonly number[];
  /** `high` where the curve goes down through the load line, `low` where it goes up through it. */
  readonly crossingKinds: readonly ('high' | 'low')[];
  readonly energyAtCrossingsJ: readonly number[];
  readonly energyMax: EnergyExtreme;
  readonly energyMin: EnergyExtreme;
  readonly fluctuationOfEnergyJ: Numeric;
  readonly coefficientOfFluctuationOfEnergy: Numeric;
  /** 0, the cycle angle, every corner, every load step of an engine and every crossing, ascending: the stored energy is smooth between them. */
  readonly breakpointsRad: readonly number[];
}
export interface D02AreasRun {
  readonly kind: 'areas';
  readonly params: D02Params;
  /** 0, then the total after each area. */
  readonly runningTotalsMm2: readonly number[];
  readonly joulesPerMm2: number;
  readonly fluctuationMm2: number;
  readonly fluctuationOfEnergyJ: Numeric;
  /** The area after which the total is highest or lowest, counted from 0 at the start. */
  readonly highestAfterArea: number;
  readonly lowestAfterArea: number;
  readonly workPerCycleJ: Numeric;
  readonly meanTorqueNm: Numeric;
  readonly coefficientOfFluctuationOfEnergy: Numeric;
}
export type D02Run = D02CurveRun | D02AreasRun;
export interface D02Query { readonly torqueNm: Numeric; readonly loadTorqueNm: Numeric; readonly storedEnergyJ: Numeric }

export const SENTENCES = {
  takesMore: 'The load takes more work per cycle than the engine gives. The machine slows down every cycle, so there is no steady fluctuation.',
  givesMore: 'The engine gives more work per cycle than the load takes. The machine speeds up every cycle, so there is no steady fluctuation.',
  steady: 'The torque is steady. There is nothing for a flywheel to do.',
  zeroWork: 'Not defined: the work per cycle is zero, so the ratio has no value.',
  negativeWork: 'Not defined: this cycle gives no work to compare the swing with.',
  noMeanTorque: 'Not defined: the areas alone do not give the work per cycle. Give the mean torque and the cycle angle.',
  noCurve: 'Not available: a ledger of areas has no torque curve to read.',
} as const;

// ---------------------------------------------------------------------------------------------------------------------------------- Input rules
type Raw = Readonly<Record<string, unknown>>;
const isRecord = (v: unknown): v is Raw => v !== null && typeof v === 'object' && !Array.isArray(v);
const TWO_PI = 2 * Math.PI;
const SAME_ANGLE = 1e-9;

function faults() {
  const found = new Map<string, Diagnostic>();
  return {
    add(code: string, message: string, field: string) { const d = found.get(code); if (!d) found.set(code, { code, message, fields: [field] }); else if (!d.fields.includes(field)) d.fields.push(field); },
    list: () => [...found.values()],
  };
}
type Faults = ReturnType<typeof faults>;

const outOfRange = (bad: Faults, field: string, limit: string) => bad.add('D02.out-of-range', `This value is outside what the model accepts here: ${limit}.`, field);
function onlyKeys(bad: Faults, raw: Raw, allowed: readonly string[], at: string): void {
  for (const key of Object.keys(raw)) if (!allowed.includes(key)) bad.add('D02.unknown-field', 'This input is not one the model takes.', at + key);
}
function numberAt(bad: Faults, value: unknown, field: string): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  bad.add('D02.not-finite', 'This value is outside what the model accepts here: enter a number.', field);
  return null;
}
function torqueAt(bad: Faults, value: unknown, field: string): number | null {
  const t = numberAt(bad, value, field);
  if (t !== null && Math.abs(t) > TORQUE_MAX_NM) outOfRange(bad, field, 'a torque of at most 1 000 000 N·m either way');
  return t;
}
function listAt(bad: Faults, value: unknown, field: string): readonly unknown[] | null {
  if (Array.isArray(value)) return value;
  bad.add('D02.not-finite', 'This value is outside what the model accepts here: give a list.', field);
  return null;
}
/** The cycle angle, or null when nothing else about the curve can be judged. */
function spanAt(bad: Faults, value: unknown, field: string): number | null {
  const span = numberAt(bad, value, field);
  if (span === null) return null;
  if (span <= 0) { bad.add('D02.cycle-span-not-positive', 'The cycle has no length. Give the angle over which the curve repeats, such as 360° or 720°.', field); return null; }
  if (span > CYCLE_SPAN_MAX_RAD + SAME_ANGLE) outOfRange(bad, field, 'a cycle of at most 50 turns');
  return span;
}

/** Checks one curve and gives its cycle angle, or null where it has none to compare. */
function checkCurve(bad: Faults, raw: unknown, at: string, allowed: readonly string[]): number | null {
  if (!isRecord(raw) || typeof raw.kind !== 'string' || !['harmonic', 'polyline', 'engine', 'sum', 'areas'].includes(raw.kind)) {
    bad.add('D02.kind-unknown', 'Choose a kind of torque curve the model knows.', `${at}kind`);
    return null;
  }
  if (!allowed.includes(raw.kind)) {
    if (at.includes('parts')) bad.add('D02.part-kind-not-allowed', 'Only torque curves can be added together.', `${at}kind`);
    else bad.add('D02.kind-unknown', 'Choose a kind of torque curve the model knows.', `${at}kind`);
    return null;
  }
  if (raw.kind === 'harmonic') return checkHarmonic(bad, raw, at);
  if (raw.kind === 'polyline') return checkPolyline(bad, raw, at);
  if (raw.kind === 'engine') return checkEngine(bad, raw, at);
  if (raw.kind === 'sum') return checkSum(bad, raw, at);
  checkAreas(bad, raw, at);
  return null;
}

function checkHarmonic(bad: Faults, raw: Raw, at: string): number | null {
  onlyKeys(bad, raw, ['kind', 'cycleSpanRad', 'meanTorqueNm', 'harmonics'], at);
  const span = spanAt(bad, raw.cycleSpanRad, `${at}cycleSpanRad`);
  torqueAt(bad, raw.meanTorqueNm, `${at}meanTorqueNm`);
  const terms = listAt(bad, raw.harmonics, `${at}harmonics`);
  if (terms && terms.length > HARMONIC_TERMS_MAX) outOfRange(bad, `${at}harmonics`, `at most ${HARMONIC_TERMS_MAX} terms`);
  terms?.forEach((term, i) => {
    const here = `${at}harmonics.${i}.`;
    if (!isRecord(term)) { bad.add('D02.not-finite', 'This value is outside what the model accepts here: give a term.', `${at}harmonics.${i}`); return; }
    onlyKeys(bad, term, ['order', 'cosNm', 'sinNm'], here);
    torqueAt(bad, term.cosNm, `${here}cosNm`);
    torqueAt(bad, term.sinNm, `${here}sinNm`);
    const order = numberAt(bad, term.order, `${here}order`);
    if (order === null || span === null) return;
    const waves = (order * span) / TWO_PI;
    if (!(order > 0) || Math.round(waves) < 1 || Math.abs(waves - Math.round(waves)) > 1e-9 * Math.max(1, waves)) bad.add('D02.harmonic-not-periodic', 'This term does not repeat over the cycle. Use whole numbers of waves per cycle.', `${here}order`);
    else if (order > HARMONIC_ORDER_MAX) outOfRange(bad, `${here}order`, `at most ${HARMONIC_ORDER_MAX} waves a turn`);
  });
  return span;
}

function checkPolyline(bad: Faults, raw: Raw, at: string): number | null {
  onlyKeys(bad, raw, ['kind', 'cycleSpanRad', 'vertices'], at);
  const span = spanAt(bad, raw.cycleSpanRad, `${at}cycleSpanRad`);
  const list = listAt(bad, raw.vertices, `${at}vertices`);
  if (!list || span === null) return span;
  if (list.length < 2) bad.add('D02.too-few-vertices', 'This value is outside what the model accepts here: give at least two corners.', `${at}vertices`);
  if (list.length > VERTICES_MAX) outOfRange(bad, `${at}vertices`, `at most ${VERTICES_MAX} corners`);
  const points: [number, number][] = [];
  list.forEach((point, i) => {
    if (!Array.isArray(point) || point.length !== 2) { bad.add('D02.not-finite', 'This value is outside what the model accepts here: give an angle and a torque.', `${at}vertices.${i}`); return; }
    const angle = numberAt(bad, point[0], `${at}vertices.${i}.0`), torque = torqueAt(bad, point[1], `${at}vertices.${i}.1`);
    if (angle !== null && torque !== null) points.push([angle, torque]);
  });
  if (points.length !== list.length || points.length < 2) return span;
  if (points.some(([angle], i) => i > 0 && angle < points[i - 1]![0])) { bad.add('D02.vertices-out-of-order', 'The angles must go up from one corner to the next. Check the order of the points.', `${at}vertices`); return span; }
  if (points.some(([angle], i) => i > 1 && angle - points[i - 2]![0] <= SAME_ANGLE)) outOfRange(bad, `${at}vertices`, 'at most two corners at one angle');
  const first = points[0]!, last = points[points.length - 1]!;
  if (Math.abs(first[0]) > SAME_ANGLE || Math.abs(last[0] - span) > SAME_ANGLE) bad.add('D02.curve-does-not-span-the-cycle', 'The curve must cover the whole cycle, from 0° to the end of the cycle.', `${at}vertices`);
  else if (Math.abs(last[1] - first[1]) > 1e-9 * Math.max(1, Math.abs(first[1]))) bad.add('D02.curve-not-periodic', 'The torque at the end of the cycle must equal the torque at the start. Add the jump as two points at one angle.', `${at}vertices`);
  return span;
}

function checkEngine(bad: Faults, raw: Raw, at: string): number | null {
  onlyKeys(bad, raw, ['kind', 'engine'], at);
  const checked = validateD01Params(raw.engine);
  if (!checked.ok) {
    for (const d of checked.diagnostics) for (const field of d.fields) bad.add(d.code, d.message, `${at}engine.${field}`);
    return null;
  }
  return checked.value.gasLoad.kind === 'per-half-turn' ? checked.value.gasLoad.towardShaftN.length * Math.PI : TWO_PI;
}

function checkSum(bad: Faults, raw: Raw, at: string): number | null {
  onlyKeys(bad, raw, ['kind', 'cycleSpanRad', 'parts'], at);
  const span = spanAt(bad, raw.cycleSpanRad, `${at}cycleSpanRad`);
  const parts = listAt(bad, raw.parts, `${at}parts`);
  if (!parts) return span;
  if (parts.length < 1 || parts.length > PARTS_MAX) outOfRange(bad, `${at}parts`, `from 1 to ${PARTS_MAX} curves`);
  parts.forEach((part, i) => {
    const here = `${at}parts.${i}.`;
    if (!isRecord(part)) { bad.add('D02.not-finite', 'This value is outside what the model accepts here: give a curve and its delay.', `${at}parts.${i}`); return; }
    onlyKeys(bad, part, ['curve', 'delayRad'], here);
    numberAt(bad, part.delayRad, `${here}delayRad`);
    const own = checkCurve(bad, part.curve, `${here}curve.`, ['harmonic', 'polyline', 'engine']);
    if (own !== null && span !== null && Math.abs(own - span) > SAME_ANGLE) bad.add('D02.part-span-differs', 'Every curve in the sum must repeat over the same cycle.', `${here}curve`);
  });
  return span;
}

function checkAreas(bad: Faults, raw: Raw, at: string): void {
  onlyKeys(bad, raw, ['kind', 'signedAreasMm2', 'torqueScaleNmPerMm', 'angleScaleRadPerMm', 'meanTorqueNm', 'cycleSpanRad'], at);
  const areas = listAt(bad, raw.signedAreasMm2, `${at}signedAreasMm2`);
  if (areas && (areas.length < 1 || areas.length > AREAS_MAX)) outOfRange(bad, `${at}signedAreasMm2`, `from 1 to ${AREAS_MAX} areas`);
  areas?.forEach((area, i) => numberAt(bad, area, `${at}signedAreasMm2.${i}`));
  for (const key of ['torqueScaleNmPerMm', 'angleScaleRadPerMm'] as const) {
    const scale = numberAt(bad, raw[key], at + key);
    if (scale !== null && !(scale > 0)) outOfRange(bad, at + key, 'a scale above zero');
  }
  if (raw.meanTorqueNm !== undefined) torqueAt(bad, raw.meanTorqueNm, `${at}meanTorqueNm`);
  if (raw.cycleSpanRad !== undefined) spanAt(bad, raw.cycleSpanRad, `${at}cycleSpanRad`);
}

/** The input rules of the model, apart from the ledger's closure, which is a result of adding it up. */
export function validateD02Params(raw: unknown): { ok: true; value: D02Params } | { ok: false; diagnostics: Diagnostic[] } {
  const bad = faults();
  if (!isRecord(raw)) return { ok: false, diagnostics: [{ code: 'D02.not-finite', message: 'This value is outside what the model accepts here: give a torque curve.', fields: ['parameters'] }] };
  onlyKeys(bad, raw, ['curve', 'load'], '');
  const span = checkCurve(bad, raw.curve, 'curve.', ['harmonic', 'polyline', 'engine', 'sum', 'areas']);
  const load = raw.load;
  if (load !== undefined) {
    if (isRecord(raw.curve) && raw.curve.kind === 'areas') bad.add('D02.unknown-field', 'This input is not one the model takes.', 'load');
    else if (!isRecord(load) || (load.kind !== 'mean' && load.kind !== 'constant' && load.kind !== 'curve')) bad.add('D02.kind-unknown', 'Choose a kind of load the model knows.', 'load.kind');
    else {
      onlyKeys(bad, load, load.kind === 'mean' ? ['kind'] : load.kind === 'constant' ? ['kind', 'torqueNm'] : ['kind', 'curve'], 'load.');
      if (load.kind === 'constant') torqueAt(bad, load.torqueNm, 'load.torqueNm');
      if (load.kind === 'curve') {
        const own = checkCurve(bad, load.curve, 'load.curve.', ['harmonic', 'polyline']);
        if (own !== null && span !== null && Math.abs(own - span) > SAME_ANGLE) bad.add('D02.load-span-differs', 'The load must repeat over the same cycle as the engine.', 'load.curve');
      }
    }
  }
  const diagnostics = bad.list();
  return diagnostics.length ? { ok: false, diagnostics } : { ok: true, value: raw as unknown as D02Params };
}

// ------------------------------------------------------------------------------------------------------------------------- Curves and integrals
interface Compiled {
  readonly span: number;
  /** Angles of the cycle at which one smooth formula ends and another begins. */
  readonly corners: readonly number[];
  /** The corners worth listing: corners of straight lines and steps of an engine's load. */
  readonly breaks: readonly number[];
  readonly straight: boolean;
  /** The smooth formula that holds around `mid`, so that both sides of a jump can be read. */
  branch(mid: number): (angle: number) => number;
  /** ∫T dθ from 0 to any angle. */
  integral(angle: number): number;
  readonly work: number;
}

const mod = (value: number, span: number) => { const rest = value % span; return rest < 0 ? rest + span : rest; };

const constant = (span: number, torque: number): Compiled => ({ span, corners: [], breaks: [], straight: true, branch: () => () => torque, integral: (angle) => torque * angle, work: torque * span });

function harmonic(curve: HarmonicCurve): Compiled {
  const { cycleSpanRad: span, meanTorqueNm: mean, harmonics } = curve;
  const value = (angle: number) => harmonics.reduce((sum, h) => sum + h.cosNm * Math.cos(h.order * angle) + h.sinNm * Math.sin(h.order * angle), mean);
  const integral = (angle: number) => harmonics.reduce((sum, h) => sum + (h.cosNm / h.order) * Math.sin(h.order * angle) + (h.sinNm / h.order) * (1 - Math.cos(h.order * angle)), mean * angle);
  return { span, corners: [], breaks: [], straight: harmonics.every((h) => h.cosNm === 0 && h.sinNm === 0), branch: () => value, integral, work: mean * span };
}

function polyline(curve: PolylineCurve): Compiled {
  const { cycleSpanRad: span, vertices } = curve;
  // The segments with a length; a jump is the gap between two of them.
  const segments: { from: number; to: number; y0: number; y1: number; before: number }[] = [];
  let work = 0;
  for (let i = 1; i < vertices.length; i++) {
    const [from, y0] = vertices[i - 1]!, [to, y1] = vertices[i]!;
    if (to - from <= SAME_ANGLE) continue;
    segments.push({ from, to, y0, y1, before: work });
    work += ((y0 + y1) * (to - from)) / 2;
  }
  const segmentAt = (angle: number) => { let i = 0; while (i + 1 < segments.length && angle >= segments[i + 1]!.from) i++; return segments[i]!; };
  const line = (s: (typeof segments)[number], angle: number) => s.y0 + ((s.y1 - s.y0) * (angle - s.from)) / (s.to - s.from);
  const corners = vertices.map(([angle]) => angle);
  return {
    span, corners, breaks: corners, straight: true, work,
    branch: (mid) => { const turns = Math.floor(mid / span), segment = segmentAt(mid - turns * span); return (angle) => line(segment, angle - turns * span); },
    integral: (angle) => {
      const turns = Math.floor(angle / span), rest = angle - turns * span, s = segmentAt(rest), u = rest - s.from;
      return turns * work + s.before + s.y0 * u + ((s.y1 - s.y0) * u * u) / (2 * (s.to - s.from));
    },
  };
}

const d01At = (engine: D01Params, angle: number) => (d01ForcesAt(engine, angle) as { data: D01Forces }).data;
const d01Work = (engine: D01Params, to: number) => (d01WorkBetween(engine, 0, to) as { data: { workJ: number } }).data.workJ;

function engineCurve(engine: D01Params): Compiled {
  const span = d01At(engine, 0).cycleSpanRad, halves = Math.round(span / Math.PI);
  const loads = Array.from({ length: halves }, (_, i) => d01At(engine, (i + 0.5) * Math.PI).gasLoadTowardShaftN);
  const stops = Array.from({ length: halves + 1 }, (_, i) => (i === halves ? span : i * Math.PI));
  return {
    span, corners: stops, straight: false, work: d01Work(engine, span),
    breaks: stops.filter((_, i) => loads[i % halves] !== loads[(i + halves - 1) % halves]),
    // The torque is zero at every stop, so it is continuous there whatever the load does.
    branch: () => (angle) => d01At(engine, angle).crankTorqueNm,
    integral: (angle) => d01Work(engine, angle),
  };
}

function sumCurve(curve: SumCurve): Compiled {
  const span = curve.cycleSpanRad;
  const parts = curve.parts.map((part) => ({ of: compile(part.curve), delay: mod(part.delayRad, span) }));
  const shifted = (pick: (c: Compiled) => readonly number[]) => parts.flatMap(({ of, delay }) => pick(of).map((angle) => mod(angle + delay, span)));
  const atZero = parts.map(({ of, delay }) => of.integral(-delay));
  const integral = (angle: number) => parts.reduce((sum, { of, delay }, i) => sum + of.integral(angle - delay) - atZero[i]!, 0);
  return {
    span, corners: shifted((c) => c.corners), breaks: shifted((c) => c.breaks), straight: parts.every(({ of }) => of.straight), integral, work: parts.reduce((sum, { of }) => sum + of.work, 0),
    branch: (mid) => { const each = parts.map(({ of, delay }) => ({ f: of.branch(mid - delay), delay })); return (angle) => each.reduce((sum, { f, delay }) => sum + f(angle - delay), 0); },
  };
}

function compile(curve: Exclude<TorqueCurve, AreasCurve>): Compiled {
  switch (curve.kind) {
    case 'harmonic': return harmonic(curve);
    case 'polyline': return polyline(curve);
    case 'engine': return engineCurve(curve.engine);
    case 'sum': return sumCurve(curve);
  }
}

/** Ascending, with angles closer than 1e-9 rad listed once. */
function merged(angles: readonly number[]): number[] {
  const sorted = [...angles].sort((a, b) => a - b);
  return sorted.filter((angle, i) => i === 0 || angle - sorted[i - 1]! > SAME_ANGLE);
}

interface Solved { readonly engine: Compiled; readonly load: Compiled; readonly edges: readonly number[] }
function solve(params: D02Params): Solved {
  const engine = compile(params.curve as Exclude<TorqueCurve, AreasCurve>), span = engine.span, asked = params.load ?? { kind: 'mean' };
  const load = asked.kind === 'curve' ? compile(asked.curve) : constant(span, asked.kind === 'constant' ? asked.torqueNm : engine.work / span);
  const inside = [...engine.corners, ...load.corners].filter((angle) => angle > SAME_ANGLE && angle < span - SAME_ANGLE);
  return { engine, load, edges: [0, ...merged(inside), span] };
}

// ------------------------------------------------------------------------------------------------------------------------------------ Crossings
const GOLDEN = (Math.sqrt(5) - 1) / 2;
function bisect(f: (x: number) => number, a: number, b: number, signAtA: number): number {
  for (let i = 0; i < 100 && b - a > 1e-12; i++) {
    const mid = (a + b) / 2;
    if (Math.sign(f(mid)) === signAtA) a = mid; else b = mid;
  }
  return (a + b) / 2;
}

interface Point { readonly angle: number; readonly value: number; readonly piece: number }
/**
 * Where the net torque changes sign. Straight pieces are solved exactly from their ends. Other pieces are read on cells of at most 0.1°, and
 * every dip towards zero between samples of one sign is searched, so that two crossings inside one cell are both found.
 */
function crossings({ engine, load, edges }: Solved): { angle: number; kind: 'high' | 'low' }[] {
  const span = engine.span, straight = engine.straight && load.straight;
  const pieces = edges.slice(1).map((to, i) => {
    const from = edges[i]!, mid = (from + to) / 2, t = engine.branch(mid), l = load.branch(mid);
    return { from, to, t, l, net: (angle: number) => t(angle) - l(angle) };
  });
  const points: Point[] = [];
  let largest = 0;
  pieces.forEach((piece, index) => {
    const cells = straight ? 1 : Math.max(1, Math.ceil((piece.to - piece.from) / CROSSING_CELL_RAD - 1e-6));
    for (let i = 0; i <= cells; i++) {
      const angle = i === cells ? piece.to : piece.from + ((piece.to - piece.from) * i) / cells;
      const torque = piece.t(angle), resisting = piece.l(angle);
      points.push({ angle, value: torque - resisting, piece: index });
      largest = Math.max(largest, Math.abs(torque), Math.abs(resisting));
    }
  });
  const zero = 1e-12 * largest;
  const sign = (value: number) => (Math.abs(value) <= zero ? 0 : Math.sign(value));

  // Dips that the samples step over: a pair of extra points around each, on the other side of the load line.
  if (!straight) {
    const extra: { after: number; point: Point }[] = [];
    points.forEach((p, i) => {
      const s = sign(p.value);
      if (s === 0) return;
      const before = points[i - 1]?.piece === p.piece ? points[i - 1]! : null, after = points[i + 1]?.piece === p.piece ? points[i + 1]! : null;
      const size = (q: Point | null) => (q ? s * q.value : Infinity);
      // A sample that is the closest to the line among its neighbours, and close enough for a smooth curve to have passed it in between.
      if (!(size(before) >= s * p.value && size(after) >= s * p.value)) return;
      const rise = Math.max(before ? size(before) - s * p.value : 0, after ? size(after) - s * p.value : 0);
      if (!(rise > 0) || s * p.value > rise) return;
      const piece = pieces[p.piece]!;
      let a = (before ?? p).angle, b = (after ?? p).angle;
      for (let k = 0; k < 60 && b - a > 1e-12; k++) {
        const c = b - GOLDEN * (b - a), d = a + GOLDEN * (b - a);
        if (s * piece.net(c) < s * piece.net(d)) b = d; else a = c;
      }
      const angle = (a + b) / 2, value = piece.net(angle);
      if (sign(value) === -s) extra.push({ after: angle < p.angle ? i - 1 : i, point: { angle, value, piece: p.piece } });
    });
    for (let k = extra.length - 1; k >= 0; k--) points.splice(extra[k]!.after + 1, 0, extra[k]!.point);
  }

  const start = points.findIndex((p) => sign(p.value) !== 0);
  if (start < 0) return [];
  const found: { angle: number; kind: 'high' | 'low' }[] = [];
  let last = points[start]!, touched: number | null = null;
  // Once round the cycle from the first point that is off the line, back to that point.
  for (let step = 1; step <= points.length; step++) {
    const next = points[(start + step) % points.length]!, s = sign(next.value);
    if (s === 0) { touched ??= next.angle; continue; }
    if (s !== sign(last.value)) {
      let angle: number;
      if (touched !== null) angle = touched;
      else if (next.piece === last.piece && next.angle > last.angle) {
        const piece = pieces[last.piece]!;
        angle = straight ? last.angle + ((next.angle - last.angle) * last.value) / (last.value - next.value) : bisect(piece.net, last.angle, next.angle, Math.sign(last.value));
      } else angle = next.angle; // a jump across the line
      found.push({ angle: angle >= span - SAME_ANGLE ? 0 : angle, kind: s < 0 ? 'high' : 'low' });
    }
    last = next;
    touched = null;
  }
  return found.sort((a, b) => a.angle - b.angle);
}

// ------------------------------------------------------------------------------------------------------------------------------------------ Run
const valid = (valueSI: number, unitSI: string): Numeric => ({ valueSI, unitSI, status: 'valid' });
const failed = (status: Failure, unitSI: string, reason: string): Numeric => ({ valueSI: null, unitSI, status, reason });
const note = (code: string, message: string): Diagnostic => ({ code, message, fields: [] });

function coefficient(fluctuationJ: number, workJ: number): Numeric {
  if (Math.abs(workJ) <= BALANCE_REL_TOL * Math.max(Math.abs(workJ), 1)) return failed('singular', '1', SENTENCES.zeroWork);
  return workJ < 0 ? failed('unsupported', '1', SENTENCES.negativeWork) : valid(fluctuationJ / workJ, '1');
}

/** The largest value, the first of equals: a later one must be larger beyond rounding. */
function firstLargest(values: readonly number[], tolerance: number): number {
  let at = 0;
  for (let i = 1; i < values.length; i++) if (values[i]! > values[at]! + tolerance) at = i;
  return at;
}

function areasRun(params: D02Params, curve: AreasCurve): Outcome<D02Run> {
  const totals = curve.signedAreasMm2.reduce<number[]>((list, area) => [...list, list[list.length - 1]! + area], [0]);
  const left = totals[totals.length - 1]!;
  if (Math.abs(left) > CLOSURE_PER_AREA_MM2 * curve.signedAreasMm2.length) {
    return { status: 'invalid-input', data: { kind: 'areas', runningTotalsMm2: totals }, diagnostics: [{ code: 'D02.areas-do-not-close', message: 'These areas do not add up to zero. Check the last area, or the mean line.', fields: ['curve.signedAreasMm2'] }] };
  }
  const scale = curve.torqueScaleNmPerMm * curve.angleScaleRadPerMm, tolerance = 1e-9 * Math.max(...totals.map(Math.abs));
  const high = firstLargest(totals, tolerance), low = firstLargest(totals.map((t) => -t), tolerance), swing = totals[high]! - totals[low]!;
  const work = curve.meanTorqueNm !== undefined && curve.cycleSpanRad !== undefined ? curve.meanTorqueNm * curve.cycleSpanRad : null;
  const unknown = (unit: string) => failed('unsupported', unit, SENTENCES.noMeanTorque);
  const data: D02AreasRun = {
    kind: 'areas', params, runningTotalsMm2: totals, joulesPerMm2: scale, fluctuationMm2: swing,
    fluctuationOfEnergyJ: valid(swing * scale, 'J'), highestAfterArea: high, lowestAfterArea: low,
    workPerCycleJ: work === null ? unknown('J') : valid(work, 'J'),
    meanTorqueNm: work === null ? unknown('N m') : valid(curve.meanTorqueNm!, 'N m'),
    coefficientOfFluctuationOfEnergy: work === null ? unknown('1') : coefficient(swing * scale, work),
  };
  return { status: 'valid', data, diagnostics: [] };
}

/** One pass over the cycle: work, crossings, stored energy and the fluctuation. */
export function d02Run(params: D02Params): Outcome<D02Run> {
  const checked = validateD02Params(params);
  if (!checked.ok) return { status: 'invalid-input', diagnostics: checked.diagnostics };
  const p = checked.value;
  if (p.curve.kind === 'areas') return areasRun(p, p.curve);
  const solved = solve(p), { engine, load } = solved, span = engine.span, asked = p.load ?? { kind: 'mean' };
  const work = engine.work, net = asked.kind === 'mean' ? 0 : work - load.work + 0;
  const balanced = Math.abs(net) <= BALANCE_REL_TOL * Math.max(Math.abs(work), 1);
  const found = crossings(solved), energy = (angle: number) => engine.integral(angle) - load.integral(angle) + 0;
  const atCrossings = found.map((c) => energy(c.angle));

  let energyMax: EnergyExtreme, energyMin: EnergyExtreme, swing: Numeric, ratio: Numeric;
  const diagnostics: Diagnostic[] = [];
  if (!balanced) {
    const reason = net < 0 ? SENTENCES.takesMore : SENTENCES.givesMore;
    diagnostics.push(note('D02.cycle-does-not-balance', reason));
    energyMax = energyMin = { status: 'infeasible', reason };
    swing = failed('infeasible', 'J', reason);
    ratio = failed('infeasible', '1', reason);
  } else {
    if (found.length === 0) diagnostics.push(note('D02.no-fluctuation', SENTENCES.steady));
    const angles = [0, ...found.map((c) => c.angle)], values = [0, ...atCrossings];
    const tolerance = 1e-9 * Math.max(...values.map(Math.abs));
    const high = firstLargest(values, tolerance), low = firstLargest(values.map((v) => -v), tolerance);
    energyMax = { status: 'valid', angleRad: angles[high]!, valueJ: values[high]! };
    energyMin = { status: 'valid', angleRad: angles[low]!, valueJ: values[low]! };
    const fluctuation = values[high]! - values[low]!;
    swing = valid(fluctuation, 'J');
    ratio = coefficient(fluctuation, work);
  }
  const corners = [...engine.breaks, ...load.breaks].filter((angle) => angle >= 0 && angle <= span);
  const data: D02CurveRun = {
    kind: 'curve', params: p, cycleSpanRad: span, workPerCycleJ: work, meanTorqueNm: work / span, netWorkPerCycleJ: net,
    crossingsRad: found.map((c) => c.angle), crossingKinds: found.map((c) => c.kind), energyAtCrossingsJ: atCrossings,
    energyMax, energyMin, fluctuationOfEnergyJ: swing, coefficientOfFluctuationOfEnergy: ratio,
    breakpointsRad: merged([0, span, ...corners, ...found.map((c) => c.angle)]),
  };
  return { status: 'valid', data, diagnostics };
}

const compiled = new WeakMap<D02Params, Solved>();
/** T, the load and the stored energy at one angle. Angles from 0 to the cycle angle are taken as given, others are reduced into it. */
export function d02Query(run: D02Run, crankAngleRad: number): Outcome<D02Query> {
  if (!Number.isFinite(crankAngleRad)) return { status: 'invalid-input', diagnostics: [{ code: 'D02.not-finite', message: 'This value is outside what the model accepts here: enter a number.', fields: ['crankAngleRad'] }] };
  if (run.kind === 'areas') return { status: 'unsupported', diagnostics: [note('D02.no-curve', SENTENCES.noCurve)] };
  let solved = compiled.get(run.params);
  if (!solved) {
    const checked = validateD02Params(run.params);
    if (!checked.ok) return { status: 'invalid-input', diagnostics: checked.diagnostics };
    solved = solve(run.params);
    compiled.set(run.params, solved);
  }
  const { engine, load, edges } = solved, span = engine.span;
  const angle = crankAngleRad >= 0 && crankAngleRad <= span ? crankAngleRad : mod(crankAngleRad, span);
  // The piece that begins at or before the angle: at a jump, the value just after it.
  let i = 0;
  while (i + 2 < edges.length && angle >= edges[i + 1]! - SAME_ANGLE) i++;
  const mid = (edges[i]! + edges[i + 1]!) / 2;
  const data: D02Query = {
    torqueNm: valid(engine.branch(mid)(angle), 'N m'),
    loadTorqueNm: valid(load.branch(mid)(angle), 'N m'),
    storedEnergyJ: valid(engine.integral(angle) - load.integral(angle) + 0, 'J'),
  };
  return { status: 'valid', data, diagnostics: [] };
}
