// C05 view: display units, rounding, sentences, the pressure-angle plot and the drawing geometry of the Experiment. Every result (angles, radii,
// verdicts, searches) comes from the models; this file converts, rounds, words and lays out.
import { DEG, RPM } from '../../src/shared/learning/authoring';
import { parseNumber } from '../../src/shared/learning/grade';
import { query as motionAt, solve as solveMotion } from '../C02-follower-motion-laws/model';
import type { LawKey } from '../C02-follower-motion-laws/model';
import { prepare, pressurePeaks, toGround } from '../C03-translating-cam-profiles/model';
import type { Cam, CamInput, Follower, Vec } from '../C03-translating-cam-profiles/model';
import { judge, overLimit, pointedStrokeAngle, solve, strokeActedOn } from './model';
import type { Change, DesignData, DesignInput, LawRow, SearchResult } from './model';

/** The cam on the page, in the units of the controls. The wait at the bottom is what is left of the turn. */
export interface Settings {
  readonly tip: Extract<Follower, 'roller' | 'flat-face'>; readonly baseMm: number; readonly rollerMm: number; readonly offsetMm: number;
  readonly liftMm: number; readonly riseDeg: number; readonly topDeg: number; readonly returnDeg: number; readonly riseLaw: LawKey; readonly returnLaw: LawKey; readonly rpm: number; readonly limitDeg: number;
}
export const START: Settings = { tip: 'roller', baseMm: 30, rollerMm: 10, offsetMm: 0, liftMm: 20, riseDeg: 120, topDeg: 60, returnDeg: 60, riseLaw: 'simple-harmonic', returnLaw: 'simple-harmonic', rpm: 200, limitDeg: 30 };
/** The cam of the law comparison: the same, with a return of 90 degrees. */
export const CHAPTER: Settings = { ...START, returnDeg: 90 };
export const bottomDeg = (s: Settings): number => 360 - s.riseDeg - s.topDeg - s.returnDeg;

export function fig(x: number, decimals: number): string {
  const s = Math.abs(x).toFixed(decimals);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
export const plain = (x: number, decimals = 2): string => fig(x, decimals).replace(/\.0+$|(\.\d*?)0+$/, '$1');
export const mm = (metres: number): number => 1000 * metres;
export const wrapDeg = (deg: number): number => ((deg % 360) + 360) % 360;
export const lawName: Record<LawKey, string> = { 'uniform-velocity': 'uniform velocity', 'simple-harmonic': 'simple harmonic', 'uniform-acceleration': 'uniform acceleration', cycloidal: 'cycloidal', 'polynomial-345': '3-4-5 polynomial' };

export function inputOf(s: Settings): CamInput {
  return {
    program: {
      lift: s.liftMm / 1000, riseAngle: s.riseDeg * DEG, topDwell: s.topDeg * DEG, returnAngle: s.returnDeg * DEG, bottomDwell: bottomDeg(s) * DEG,
      riseLaw: s.riseLaw, returnLaw: s.returnLaw, camSpeed: s.rpm * RPM,
    },
    follower: s.tip, baseRadius: s.baseMm / 1000, offset: s.tip === 'roller' ? s.offsetMm / 1000 : 0, ...(s.tip === 'roller' ? { rollerRadius: s.rollerMm / 1000 } : {}),
  };
}
export function camOf(s: Settings): Cam {
  const made = prepare(inputOf(s));
  if (!made.ok) throw new Error('C05 view: ' + made.diagnostics[0]!.message);
  return made.cam;
}
export const designOf = (s: Settings, change: Change): DesignInput => ({ camModel: 'c03-translating-cam', cam: inputOf(s), limit: s.limitDeg * DEG, change });

/** A search runs many cams, so each answer is kept. */
type Answer = { readonly data: DesignData; readonly messages: readonly { readonly code: string; readonly message: string; readonly field: string }[] };
const kept = new Map<string, Answer>(), keptJudged = new Map<string, Answer>();
/** The searches the written pages print are never dropped: a card must not have to run one again while it draws. */
const pinned = new Map<string, Answer>();
export const isKept = (s: Settings, change: Change): boolean => pinned.has(JSON.stringify(designOf(s, change)));
export function keep(s: Settings, change: Change): void { pinned.set(JSON.stringify(designOf(s, change)), solutionOf(s, change)); }
function answered(store: Map<string, Answer>, of: typeof solve, s: Settings, change: Change): Answer {
  const key = JSON.stringify(designOf(s, change));
  const have = (of === solve ? pinned.get(key) : undefined) ?? store.get(key);
  if (have) return have;
  const r = of(designOf(s, change));
  if (r.status !== 'valid') throw new Error('C05 view: ' + (r.diagnostics[0]?.message ?? r.status));
  const made = { data: r.data as DesignData, messages: r.diagnostics.map((d) => ({ code: d.code, message: d.message, field: d.fields[0] ?? '' })) };
  if (store.size > 200) store.clear();
  store.set(key, made);
  return made;
}
export const solutionOf = (s: Settings, change: Change): Answer => answered(kept, solve, s, change);
/** The limit check, the curvature and the judgement of a cam, without the law comparison or a search. */
export const judged = (s: Settings): Answer => answered(keptJudged, judge, s, 'law');
/** The cam at one cam angle, in degrees. 360° is the start again. */
export const pointAt = (s: Settings, thetaDeg: number) => camOf(s).at(wrapDeg(thetaDeg) * DEG);

/** The largest pressure angle of each stroke, as sizes in degrees, and where. A flat face has none. */
export function peaksOf(s: Settings): { readonly rise: number; readonly riseAt: number; readonly fall: number; readonly fallAt: number } {
  if (s.tip === 'flat-face') return { rise: 0, riseAt: 0, fall: 0, fallAt: 0 };
  const rows = pressurePeaks(camOf(s)), one = (stroke: 'rise' | 'return') => rows.find((r) => r.stroke === stroke)!;
  return { rise: one('rise').size / DEG, riseAt: one('rise').camAngle / DEG, fall: one('return').size / DEG, fallAt: one('return').camAngle / DEG };
}
/** Both strokes at or under the limit, as the model judges them. A flat face has no pressure angle to judge. */
export const meetsLimit = (s: Settings): boolean => judged(s).data.limitCheck.every((r) => r.meets);

// Activities.
export type ActivityKey = 'change' | 'undercut' | 'laws';
export interface Activity { readonly key: ActivityKey; readonly name: string; readonly instruction: string }
export const ACTIVITIES: readonly Activity[] = [
  { key: 'change', name: 'Bring the angle under the line', instruction: 'The return is over the 30° line. Choose one change and bring it under.' },
  { key: 'undercut', name: 'Find the cam that cannot be made', instruction: 'Shorten the return and watch the tip of the cam.' },
  { key: 'laws', name: 'What a smoother law costs', instruction: 'Swap the law and compare the peaks.' },
];
export type ChangeKey = Exclude<Change, 'law'>;
export interface ChangeChoice { readonly key: ChangeKey; readonly label: string; readonly field: 'baseMm' | 'offsetMm' | 'returnDeg' | 'riseDeg' | 'rollerMm'; readonly min: number; readonly max: number; readonly unit: 'mm' | '°' }
export const CHANGE_CHOICES: readonly ChangeChoice[] = [
  { key: 'base-radius', label: 'Base circle', field: 'baseMm', min: 20, max: 60, unit: 'mm' },
  { key: 'offset', label: 'Follower line', field: 'offsetMm', min: -15, max: 15, unit: 'mm' },
  { key: 'stroke-angle', label: 'Return angle', field: 'returnDeg', min: 30, max: 120, unit: '°' },
  { key: 'roller-radius', label: 'Roller', field: 'rollerMm', min: 5, max: 30, unit: 'mm' },
];
export const LAW_CHOICES: readonly LawKey[] = ['simple-harmonic', 'uniform-acceleration', 'cycloidal', 'polynomial-345'];
export const RETURN_RANGE = { min: 30, max: 90 } as const;
export const SPEEDS = { turnSeconds: 6, arrowDeg: 5, pageDeg: 30, stepDeg: 1 } as const;
export const lineText = (offsetMm: number): string => (offsetMm === 0 ? 'in line' : `${plain(Math.abs(offsetMm))} mm to the ${offsetMm > 0 ? 'right' : 'left'}`);

export const done = {
  /** A change that brings both strokes under the line, or a press of "Find the least". */
  change: (s: Settings, found: boolean): boolean => found || meetsLimit(s),
  /** The shortest return tried and whether the flat face has been shown. */
  undercut: (shortestReturnDeg: number, flatShown: boolean): boolean => flatShown && shortestReturnDeg < (pointedReturnDeg(START) ?? 0),
  laws: (chosen: ReadonlySet<LawKey>): boolean => chosen.size >= 3,
};

/** The return angle below which the cam is undercut, in degrees, or null if no shorter return does that. */
export function pointedReturnDeg(s: Settings): number | null {
  const found = pointedStrokeAngle(inputOf(s), 'return');
  return found === null ? null : found / DEG;
}

export interface Found { readonly state: SearchResult['state']; readonly value: number | null; readonly whole: number | null; readonly sentence: string }
/** "Find the least" for one change: the value in the control's units, the whole unit and the model's sentence. */
export function findLeast(s: Settings, change: ChangeKey): Found {
  const { data, messages } = solutionOf(s, change), search = data.search!.forLimit!;
  const scale = change === 'stroke-angle' ? 1 / DEG : 1000;
  return {
    state: search.state, value: search.value === null ? null : search.value * scale, whole: search.leastWhole ?? null,
    sentence: messages.find((m) => m.field === 'search.forLimit')?.message ?? '',
  };
}

const lim = (s: Settings) => `${s.limitDeg}°`;
/** What the first activity asks of the cam on the page. */
export function changeInstruction(s: Settings): string {
  const over = judged(s).data.limitCheck.filter((r) => !r.meets).map((r) => r.stroke);
  if (!over.length) return `No stroke is over the ${lim(s)} line. Try a change and see what it does.`;
  if (over.length > 1) return `Both strokes are over the ${lim(s)} line. Choose one change and bring them under.`;
  return `The ${over[0]} is over the ${lim(s)} line. Choose one change and bring it under.`;
}
/** The stroke the search's answer is about: the one the model searched on, or the larger of the two at the value found. */
function strokeOfAnswer(s: Settings, change: ChangeKey): 'rise' | 'return' {
  const { search, costs } = solutionOf(s, change).data;
  return search?.stroke ?? (costs && costs.rise > costs.return ? 'rise' : 'return');
}
/** The observation of the first activity, at the value that brings the larger stroke to the limit. */
export function changeSentence(s: Settings, change: ChangeKey): string {
  const found = findLeast(s, change), { costs, search } = solutionOf(s, change).data;
  // A cam already within the limit, or one that must grow to avoid undercutting, gets the model's own sentence.
  if (found.state !== 'found' || !costs || meetsLimit(s) || search?.combined?.governs === 'undercut') return found.sentence;
  const v = found.value!, stroke = strokeOfAnswer(s, change);
  if (change === 'base-radius') return `A base circle of ${fig(v, 1)} mm brings the ${stroke} to ${lim(s)}; the cam is ${fig(mm(costs.sizeChange!), 1)} mm larger in radius.`;
  if (change === 'offset') {
    const other = stroke === 'rise' ? 'return' : 'rise', after = (other === 'rise' ? costs.rise : costs.return) / DEG, before = peaksOf(s)[other === 'rise' ? 'rise' : 'fall'];
    return `${fig(Math.abs(v), 2)} mm to the ${v < 0 ? 'left' : 'right'} brings the ${stroke} to ${lim(s)}, and the ${other} goes ${after > before ? 'up' : 'down'} to ${fig(after, 1)}°.`;
  }
  if (change === 'stroke-angle') return `A ${stroke} over ${fig(v, 1)}° gives ${lim(s)}, leaving ${fig(costs.bottomDwell! / DEG, 1)}° of dwell.`;
  return `A roller of ${fig(v, 1)} mm brings the ${stroke} to ${lim(s)}, and leaves ${fig(mm(costs.camRadiusThere!), 2)} mm for the cam.`;
}
/** The rule that "Find the least" works to, named for the screen. */
export function ruleSentence(s: Settings, change: ChangeKey): string {
  const stroke = solutionOf(s, change).data.search?.stroke;
  return `The rule: the pressure angle on ${stroke ? `the ${stroke}` : 'both strokes'} at or below ${lim(s)}.`;
}

/** The second activity: where the tip becomes a point, and what a flat face needs. */
export function undercutSentence(s: Settings): string {
  const { curvature } = judged(s).data;
  if (s.tip === 'flat-face') {
    const limit = fig(mm(curvature.flatFace!.baseRadiusMustExceed), 0);
    return curvature.verdict === 'turns-back'
      ? `With a flat face this ${s.returnDeg}° return already fails; the base circle must be larger than ${limit} mm.`
      : `A flat face can follow this cam: the base circle of ${s.baseMm} mm is larger than ${limit} mm.`;
  }
  const pointed = pointedReturnDeg({ ...s, returnDeg: Math.max(s.returnDeg, START.returnDeg) });
  return pointed === null ? '' : `At a return of ${fig(pointed, 1)}° the cam’s tip becomes a point; any shorter and the cam is undercut.`;
}

const lawRow = (s: Settings, law: LawKey): LawRow => solutionOf(s, 'law').data.laws!.find((r) => r.law === law)!;
/** The rise of one law: speed, acceleration, jerk, step in acceleration, pressure angle and pitch radius, in the units of the page. */
export function lawValues(s: Settings, law: LawKey) {
  const row = lawRow(s, law);
  if (row.refused) return null;
  const rise = row.strokes!.find((x) => x.stroke === 'rise')!, step = row.stepsInAcceleration!.find((x) => x.angle === 0)!.step;
  const middle = row.stepsInAcceleration!.find((x) => Math.abs(x.angle - (s.riseDeg / 2) * DEG) < 1e-9);
  return {
    velocity: rise.velocity, acceleration: rise.acceleration, jerk: rise.jerk!, step: Math.abs(step), midStep: middle ? Math.abs(middle.step) : 0, pressureAngle: rise.pressureAngle! / DEG,
    radius: rise.leastPitchCurveRadius === undefined ? null : mm(rise.leastPitchCurveRadius),
  };
}
export function lawSentence(s: Settings, law: LawKey): string {
  const v = lawValues(s, law)!, base = lawValues(s, 'simple-harmonic')!;
  const name = lawName[law].replace(/^./, (c) => c.toUpperCase()), does = v.step < 1e-9 ? 'removes' : 'keeps';
  if (law === 'simple-harmonic') return `Simple harmonic is the law the others are compared with: it has a step in acceleration, a peak of ${fig(base.acceleration, 2)} m/s² and ${fig(base.pressureAngle, 1)}° of pressure angle on the rise.`;
  return `${name} ${does} the step in acceleration, with a peak of ${fig(v.acceleration, v.acceleration < 10 ? 2 : 1)} m/s² against ${fig(base.acceleration, 2)} m/s², and the pressure angle on the rise becomes ${fig(v.pressureAngle, 1)}° against ${fig(base.pressureAngle, 1)}°.`;
}

/** The model's verdict sentences for the cam on the page. */
export const verdictSentences = (s: Settings): readonly string[] => judged(s).messages.map((m) => m.message);

export interface PlotPiece { readonly over: boolean; readonly points: readonly Vec[] }
/** The size of the pressure angle over one turn, cut into the parts at or under the line and over it. */
export function pressureCurve(s: Settings): PlotPiece[] {
  const cam = camOf(s), angles = [...new Set([...Array.from({ length: 361 }, (_, i) => i), ...cam.joins.map((j) => j / DEG)])].sort((a, b) => a - b);
  const samples = angles.map((d) => {
    const phi = s.tip === 'flat-face' ? 0 : cam.at((d % 360) * DEG).pressureAngle;
    return { p: [d, Math.abs(phi) / DEG] as Vec, over: overLimit(phi, s.limitDeg * DEG) };
  });
  const out: { over: boolean; points: Vec[] }[] = [];
  samples.forEach(({ p, over }) => {
    const last = out.at(-1);
    if (last && last.over === over) last.points.push(p);
    else out.push({ over, points: last ? [last.points.at(-1)!, p] : [p] });
  });
  return out;
}

export interface Piece { readonly points: readonly Vec[]; readonly cannotBeCut: boolean }
export interface Curves { readonly pitch: readonly Vec[]; readonly cam: readonly Piece[]; readonly baseMm: number; readonly primeMm: number; readonly pointedAt: Vec | null }
/** The curves of the drawing in millimetres, in the cam's own axes. */
export function curves(s: Settings): Curves {
  const cam = camOf(s), { curvature } = judged(s).data;
  const inside = (t: number) => curvature.turnBackIntervals.some(([a, b]) => t >= a - 1e-12 && t <= b + 1e-12);
  const edges = curvature.turnBackIntervals.flat();
  const angles = [...new Set([...Array.from({ length: 361 }, (_, i) => i * DEG), ...cam.joins, ...edges])].sort((a, b) => a - b);
  const samples = angles.map((t) => ({ t, p: cam.at(t) }));
  const scaled = (v: Vec): Vec => [mm(v[0]), mm(v[1])];
  const pieces: { points: Vec[]; cannotBeCut: boolean }[] = [];
  samples.forEach(({ t, p }, i) => {
    const bad = inside((t + (samples[i + 1]?.t ?? t)) / 2), point = scaled(p.profilePoint), last = pieces.at(-1);
    if (last && last.cannotBeCut === bad) last.points.push(point);
    else { last?.points.push(point); pieces.push({ points: [point], cannotBeCut: bad }); }
  });
  const pointed = curvature.verdict === 'sharp-point' ? scaled(cam.at(curvature.leastTravelRateAt).profilePoint) : null;
  return { pitch: samples.map(({ p }) => scaled(p.pitchPoint)), cam: pieces, baseMm: s.baseMm, primeMm: mm(cam.primeRadius), pointedAt: pointed };
}
/** A point of the cam's own axes, in millimetres, as it stands on the ground when the cam has turned through the angle. */
export const onGround = (p: Vec, thetaDeg: number): Vec => toGround(p, thetaDeg * DEG);
/** The roller's centre (or the point where a flat face meets the line of travel) on the ground, in millimetres. */
export function followerAt(s: Settings, thetaDeg: number): Vec {
  const t = pointAt(s, thetaDeg).tracePoint;
  return [mm(t[0]), mm(t[1])];
}

export const STATIONS = Array.from({ length: 12 }, (_, i) => 30 * i);
export const TABLE_HEADS = ['Cam angle', 'Displacement, mm', 'Pressure angle, degrees', 'Lean', 'Pitch curve radius, mm'] as const;
const leanWords = (angle: number) => (angle > 1e-12 ? 'to the left' : angle < -1e-12 ? 'to the right' : 'none');
export function tableRows(s: Settings): { readonly thetaDeg: number; readonly cells: readonly string[] }[] {
  return STATIONS.map((thetaDeg) => {
    const p = pointAt(s, thetaDeg);
    return { thetaDeg, cells: [`${thetaDeg}°`, fig(mm(p.s), 2), fig(Math.abs(p.pressureAngle) / DEG, 1), leanWords(p.pressureAngle), p.pitchCurveRadius === null ? 'not convex' : fig(mm(p.pitchCurveRadius), 2)] };
  });
}

// "Change the cam".
export type Texts = Record<'base' | 'roller' | 'offset' | 'lift' | 'rise' | 'top' | 'back' | 'limit', string>;
export const textsOf = (s: Settings): Texts => ({ base: String(s.baseMm), roller: String(s.rollerMm), offset: String(s.offsetMm), lift: String(s.liftMm), rise: String(s.riseDeg), top: String(s.topDeg), back: String(s.returnDeg), limit: String(s.limitDeg) });
export const RANGE: Record<keyof Texts, { readonly min: number; readonly max: number; readonly quantity: string; readonly unit: 'millimetres' | 'degrees' }> = {
  base: { min: 15, max: 100, quantity: 'The base circle radius', unit: 'millimetres' },
  roller: { min: 5, max: 30, quantity: 'The roller radius', unit: 'millimetres' },
  offset: { min: -15, max: 15, quantity: 'The position of the follower line', unit: 'millimetres' },
  lift: { min: 5, max: 40, quantity: 'The lift', unit: 'millimetres' },
  rise: { min: 30, max: 180, quantity: 'The rise angle', unit: 'degrees' },
  top: { min: 0, max: 180, quantity: 'The wait at the top', unit: 'degrees' },
  back: { min: 30, max: 180, quantity: 'The return angle', unit: 'degrees' },
  limit: { min: 20, max: 45, quantity: 'The limit', unit: 'degrees' },
};
export interface Read { readonly settings: Settings | null; readonly errors: Partial<Record<keyof Texts, string>>; readonly message: string }
export function read(texts: Texts, from: Settings): Read {
  const errors: Partial<Record<keyof Texts, string>> = {}, values = {} as Record<keyof Texts, number>;
  for (const key of Object.keys(RANGE) as (keyof Texts)[]) {
    const r = RANGE[key], n = parseNumber(texts[key]);
    if (n === null) errors[key] = 'Enter a number.';
    // A value the cam on the page already has is kept, also where it lies outside the range offered (a problem's cam).
    else if (texts[key] !== textsOf(from)[key] && (!Number.isInteger(n) || n < r.min || n > r.max)) errors[key] = `${r.quantity} must be a whole number of ${r.unit} from ${fig(r.min, 0)} to ${r.max}.`;
    else values[key] = n;
  }
  if (Object.keys(errors).length) return { settings: null, errors, message: '' };
  const s: Settings = { ...from, baseMm: values.base, rollerMm: values.roller, offsetMm: values.offset, liftMm: values.lift, riseDeg: values.rise, topDeg: values.top, returnDeg: values.back, limitDeg: values.limit };
  const why = refusalOf(s);
  return why ? { settings: null, errors, message: why } : { settings: s, errors, message: '' };
}
/** The motion model’s own words for a cam it refuses; null for a cam it accepts. */
export function refusalOf(s: Settings): string | null {
  const made = prepare(inputOf(s));
  return made.ok ? null : made.diagnostics[0]!.message;
}

// The screens' own views of the same results.
export type Point = readonly [number, number];
/** The cam-angle axis of every plot over one turn. */
export const DEG_AXIS = { name: 'Cam angle', unit: 'degrees', min: 0, max: 360, step: 90 } as const;

/** The circle that fits the pitch curve where it bends most tightly, in millimetres and the cam's own axes. Null where the model gives none. */
export function fittedCircle(s: Settings): { readonly at: Point; readonly centre: Point; readonly radius: number; readonly thetaDeg: number } | null {
  const least = judged(s).data.curvature.leastPitchCurveRadius;
  if (!least) return null;
  const cam = camOf(s), t = least.camAngle, h = 1e-5, wrap = (a: number) => (a + 2 * Math.PI) % (2 * Math.PI);
  const p = cam.at(t).pitchPoint, a = cam.at(wrap(t - h)).pitchPoint, b = cam.at(wrap(t + h)).pitchPoint;
  let n: Point = [-(b[1] - a[1]), b[0] - a[0]];
  const size = Math.hypot(n[0], n[1]);
  n = [n[0] / size, n[1] / size];
  if (n[0] * p[0] + n[1] * p[1] > 0) n = [-n[0], -n[1]]; // where the curve bulges outward, its circle lies toward the cam centre
  const radius = mm(least.radius);
  return { at: [mm(p[0]), mm(p[1])], centre: [mm(p[0]) + n[0] * radius, mm(p[1]) + n[1] * radius], radius, thetaDeg: t / DEG };
}

/** How far the acceleration plot runs: the rise and the wait after it. */
export const accelerationEnd = (s: Settings): number => s.riseDeg + s.topDeg;
/** The largest acceleration of the rise, m/s², as the motion topic states it. */
export function accelerationPeak(s: Settings): number {
  const run = solveMotion(inputOf(s).program);
  if (run.status !== 'valid' && run.status !== 'event-limited') throw new Error('C05 view: the program is refused');
  return run.data.strokePeaks.find((p) => p.stroke === 'rise')!.acceleration;
}
/** The acceleration at every 10 degrees of the same stretch and on both sides of a step, for the values under the plot. */
export function accelerationRows(s: Settings): string[][] {
  const { program } = inputOf(s), end = accelerationEnd(s);
  const joins = camOf(s).joins.map((j) => Math.round((j / DEG) * 1e9) / 1e9).filter((d) => d > 0 && d < end);
  const angles = [...new Set([...Array.from({ length: Math.floor(end / 10) + 1 }, (_, i) => 10 * i), ...joins, end])].sort((a, b) => a - b);
  return angles.flatMap((d) => {
    const r = motionAt(program, d * DEG);
    if (r.status !== 'valid' && r.status !== 'event-limited') throw new Error('C05 view: the program gives no position');
    const { atJoin, acceleration } = r.data, at = `${plain(d, 1)}°`;
    if (atJoin && d > 0 && d < end && Math.abs(atJoin.steps.a) > 1e-9) return [[`${at}, just before`, fig(atJoin.before.a, 2)], [`${at}, just after`, fig(atJoin.after.a, 2)]];
    return [[at, fig((atJoin && d === end ? atJoin.before.a : acceleration.valueSI) ?? 0, 2)]];
  });
}
/** The acceleration over the rise and the wait at the top, asked of the motion topic, broken where two pieces meet so that a step is not drawn as a slope. */
export function accelerationPieces(s: Settings): (Point | null)[] {
  const { program } = inputOf(s), end = accelerationEnd(s);
  const at = (d: number) => {
    const r = motionAt(program, d * DEG);
    if (r.status !== 'valid' && r.status !== 'event-limited') throw new Error('C05 view: the program gives no position');
    return r.data;
  };
  const edges = [...new Set([0, ...camOf(s).joins.map((j) => Math.round((j / DEG) * 1e9) / 1e9).filter((d) => d > 0 && d < end), end])].sort((a, b) => a - b);
  return edges.slice(0, -1).flatMap((from, i) => {
    const to = edges[i + 1]!, count = Math.max(2, Math.ceil(to - from));
    const piece = Array.from({ length: count + 1 }, (_, k): Point => {
      const d = from + ((to - from) * k) / count, now = at(d);
      return [d, (k === count && now.atJoin ? now.atJoin.before.a : now.acceleration.valueSI) ?? 0];
    });
    return i ? [null, ...piece] : piece;
  });
}

/** The displacement over one turn, millimetres against degrees. */
export function displacementCurve(s: Settings): Point[] {
  const cam = camOf(s);
  return Array.from({ length: 361 }, (_, d): Point => [d, mm(cam.at((d % 360) * DEG).s)]);
}

/** What a search did, in one sentence: how many values it tried and how often the rule changed. */
export function searchTrail(s: Settings, change: ChangeKey): string {
  const found = solutionOf(s, change).data.search?.forLimit;
  if (!found || found.state !== 'found') return '';
  const show = (x: number) => (change === 'stroke-angle' ? `${plain(x / DEG, 1)}°` : `${change === 'offset' && x < 0 ? '−' : ''}${plain(Math.abs(mm(x)), 1)} mm`);
  return `The lab tried ${found.gridPoints} values from ${show(found.from)} to ${show(found.to)}, found where the cam goes from over the limit to within it, and then narrowed that step down.`;
}

export const SWEEP_HEADS = ['Largest on the rise (°)', 'Largest on the return (°)', 'Radius left for the cam (mm)'] as const;
/** The fixed table of one change: the value tried and what the cam does with it. */
export function sweepRows(s: Settings, change: ChangeKey): readonly (readonly string[])[] {
  return (solutionOf(s, change).data.sweep ?? []).map((row) => {
    const value = change === 'stroke-angle' ? `${plain(row.value / DEG, 1)}°` : `${row.value < 0 ? '−' : ''}${plain(Math.abs(mm(row.value)), 1)} mm`;
    if (row.refused || row.rise === undefined || row.return === undefined) return [value, 'cannot be drawn', 'cannot be drawn', 'cannot be drawn'];
    const left = row.camRadiusThere === undefined ? '' : mm(row.camRadiusThere);
    return [value, fig(row.rise / DEG, 1), fig(row.return / DEG, 1), left === '' ? 'no figure' : left < 0 ? 'none: cannot be cut' : fig(left, 2)];
  });
}

/** Sizes of the drawing in millimetres: the furthest point of the pitch curve and the reach of a flat face either side of the cam centre. */
export function extents(s: Settings) {
  const cam = camOf(s), face = judged(s).data.curvature.flatFace;
  return {
    reach: Math.max(mm(cam.primeRadius) + s.liftMm, ...curves(s).pitch.map(([x, y]) => Math.hypot(x, y))),
    start: mm(cam.startHeight), faceLeft: face ? mm(face.faceLeft) : 0, faceRight: face ? mm(face.faceRight) : 0,
  };
}

export function drawingText(s: Settings, thetaDeg: number): string {
  const tip = s.tip === 'roller' ? `a roller of ${plain(s.rollerMm)} mm, its line ${lineText(s.offsetMm)}` : 'a flat face';
  const bad = curves(s).cam.some((p) => p.cannotBeCut);
  return `Cam on a base circle of ${plain(s.baseMm)} mm with ${tip}, at ${plain(thetaDeg, 0)}°: lift ${plain(s.liftMm)} mm, rise ${plain(s.riseDeg)}°, return ${plain(s.returnDeg)}°.${bad ? ' The ringed part of the cam cannot be cut.' : ''}`;
}

export function tiles(s: Settings): readonly (readonly [string, string])[] {
  const { curvature } = judged(s).data;
  if (s.tip === 'flat-face') return [['Least Rb + s + s″', `${fig(mm(curvature.flatFace!.leastRadius), 2)} mm`], ['Least length of the face', `${fig(mm(curvature.flatFace!.faceWidth), 2)} mm`]];
  const p = peaksOf(s), least = curvature.leastPitchCurveRadius;
  return [
    ['Largest on the rise', `${fig(p.rise, 1)}° at ${fig(p.riseAt, 1)}°`], ['Largest on the return', `${fig(p.fall, 1)}° at ${fig(p.fallAt, 1)}°`],
    ['Tightest bend of the pitch curve', least ? `${fig(mm(least.radius), 2)} mm` : 'no figure'],
    ['Radius left for the cam there', least ? (least.camRadiusThere < 0 ? 'none' : `${fig(mm(least.camRadiusThere), 2)} mm`) : 'no figure'],
  ];
}

/** The change offered for this cam. A longer stroke acts on the stroke that pushes harder, as the model's search does. */
export function choiceFor(s: Settings, key: ChangeKey): ChangeChoice {
  const choice = CHANGE_CHOICES.find((c) => c.key === key)!;
  return key === 'stroke-angle' && strokeActedOn(pressurePeaks(camOf(s))) === 'rise' ? { ...choice, label: 'Rise angle', field: 'riseDeg' } : choice;
}
/** The values of one change's fixed table, in the units of the controls, in the table's order. */
export function sweepValues(s: Settings, change: ChangeKey): readonly number[] {
  return (solutionOf(s, change).data.sweep ?? []).map((row) => Math.round((change === 'stroke-angle' ? row.value / DEG : mm(row.value)) * 1e6) / 1e6);
}

/** The parts of one turn, named under the pressure-angle plot. A wait of no length is left out. */
export function segments(s: Settings): readonly { readonly name: string; readonly from: number; readonly to: number }[] {
  const top = s.riseDeg + s.topDeg, back = top + s.returnDeg;
  return [{ name: 'Rise', from: 0, to: s.riseDeg }, { name: 'Wait at the top', from: s.riseDeg, to: top }, { name: 'Return', from: top, to: back }, { name: 'Wait at the bottom', from: back, to: 360 }].filter((x) => x.to > x.from);
}

/** The jerk over the rise and the wait at the top, asked of the motion topic. It is broken where two pieces meet, since it need not be finite there. */
export function jerkPieces(s: Settings): (Point | null)[] {
  const { program } = inputOf(s), end = accelerationEnd(s);
  const at = (d: number) => {
    const r = motionAt(program, d * DEG);
    if (r.status !== 'valid' && r.status !== 'event-limited') throw new Error('C05 view: the program gives no position');
    return r.data;
  };
  const edges = [...new Set([0, ...camOf(s).joins.map((j) => Math.round((j / DEG) * 1e9) / 1e9).filter((d) => d > 0 && d < end), end])].sort((a, b) => a - b);
  return edges.slice(0, -1).flatMap((from, i) => {
    const to = edges[i + 1]!, count = Math.max(2, Math.ceil(to - from));
    const piece = Array.from({ length: count + 1 }, (_, k): Point => {
      const d = from + ((to - from) * k) / count, now = at(d), side = k === 0 ? now.atJoin?.after : k === count ? now.atJoin?.before : undefined;
      return [d, side ? side.j : now.jerk.valueSI ?? 0];
    });
    return i ? [null, ...piece] : piece;
  });
}

/** Every value the cam on the page is drawn and judged with. */
export function valueRows(s: Settings): readonly (readonly [string, string])[] {
  const roller = s.tip === 'roller';
  return [
    ['Base circle radius', `${plain(s.baseMm)} mm`],
    ['Follower’s end', roller ? `roller of radius ${plain(s.rollerMm)} mm` : 'flat face'],
    ...(roller ? [['Follower line', lineText(s.offsetMm)] as const] : []),
    ['Lift', `${plain(s.liftMm)} mm`],
    ['Rise', `${plain(s.riseDeg)}°, ${lawName[s.riseLaw]}`],
    ['Wait at the top', `${plain(s.topDeg)}°`],
    ['Return', `${plain(s.returnDeg)}°, ${lawName[s.returnLaw]}`],
    ['Wait at the bottom', `${plain(bottomDeg(s))}°`],
    ['Cam speed', `${s.rpm} rev/min`],
    ['Limit on the pressure angle', `${s.limitDeg}°`],
  ];
}
/** The range and number of values that "Find the least" tries for one change. Empty where no search runs. */
export function searchRange(s: Settings, change: ChangeKey): string {
  const search = solutionOf(s, change).data.search, found = search?.forLimit;
  if (!found) return '';
  const show = (x: number) => (change === 'stroke-angle' ? `${plain(x / DEG, 1)}°` : `${change === 'offset' && x < 0 ? '−' : ''}${plain(Math.abs(mm(x)), 1)} mm`);
  // The follower line is searched from the centre toward one side only.
  const toward = change === 'offset' ? ` to the ${search!.side! < 0 ? 'left' : 'right'}` : '';
  return `${found.gridPoints} values from ${show(found.from)} to ${show(found.to)}${toward}`;
}
