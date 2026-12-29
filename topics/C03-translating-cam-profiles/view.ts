// C03 view: turns the model's SI results into millimetres and degrees for the drawing and the sentences of the Experiment, and marks placed
// points. The cam, the pitch curve, the pressure angle and the verdicts all come from model.ts; this file converts, rounds, words and draws.
import { DEG, RPM } from '../../src/shared/learning/authoring';
import { parseNumber } from '../../src/shared/learning/grade';
import type { LawKey } from '../C02-follower-motion-laws/model';
import { prepare, query, solve, toCam, toGround, validate } from './model';
import type { Cam, CamData, CamInput, CamPosition, Follower, Vec } from './model';

/** The cam on the page, in the units of the controls. The wait at the bottom is what is left of the turn. */
export interface Settings {
  readonly tip: Follower; readonly baseMm: number; readonly rollerMm: number; readonly offsetMm: number;
  readonly liftMm: number; readonly riseDeg: number; readonly topDeg: number; readonly returnDeg: number; readonly riseLaw: LawKey; readonly returnLaw: LawKey; readonly rpm: number;
}
export const START: Settings = { tip: 'roller', baseMm: 30, rollerMm: 10, offsetMm: 0, liftMm: 20, riseDeg: 120, topDeg: 60, returnDeg: 90, riseLaw: 'simple-harmonic', returnLaw: 'simple-harmonic', rpm: 200 };
export const bottomDeg = (s: Settings): number => 360 - s.riseDeg - s.topDeg - s.returnDeg;
/** The three tips of the second activity. The knife edge and the roller share one pitch curve. */
export const TIP_CHOICES: readonly { readonly tip: Follower; readonly label: string; readonly baseMm: number }[] = [
  { tip: 'knife-edge', label: 'Knife edge', baseMm: 40 }, { tip: 'roller', label: 'Roller', baseMm: 30 }, { tip: 'flat-face', label: 'Flat face', baseMm: 30 },
];
export const FLAT_BASES = [30, 20, 15] as const;
export const LINE_CHOICES = [-5, 0, 5] as const;
export const lineText = (offsetMm: number): string => (offsetMm === 0 ? 'in line' : `${Math.abs(offsetMm)} mm to the ${offsetMm > 0 ? 'right' : 'left'}`);
export const withTip = (s: Settings, tip: Follower): Settings => ({ ...s, tip, baseMm: TIP_CHOICES.find((c) => c.tip === tip)!.baseMm });

export function fig(x: number, decimals: number): string {
  const s = Math.abs(x).toFixed(decimals);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
export const plain = (x: number, decimals = 2): string => fig(x, decimals).replace(/\.0+$|(\.\d*?)0+$/, '$1');
export const mm = (metres: number): number => 1000 * metres;
export const wrapDeg = (deg: number): number => ((deg % 360) + 360) % 360;
const lean = (angle: number) => (angle > 1e-12 ? 'leaning left' : angle < -1e-12 ? 'leaning right' : 'along the follower’s line');

export function inputOf(s: Settings): CamInput {
  return {
    program: {
      lift: s.liftMm / 1000, riseAngle: s.riseDeg * DEG, topDwell: s.topDeg * DEG, returnAngle: s.returnDeg * DEG, bottomDwell: bottomDeg(s) * DEG,
      riseLaw: s.riseLaw, returnLaw: s.returnLaw, camSpeed: s.rpm * RPM,
    },
    follower: s.tip, baseRadius: s.baseMm / 1000, offset: s.offsetMm / 1000, ...(s.tip === 'roller' ? { rollerRadius: s.rollerMm / 1000 } : {}),
  };
}
export function camOf(s: Settings): Cam {
  const made = prepare(inputOf(s));
  if (!made.ok) throw new Error('C03 view: ' + made.diagnostics[0]!.message);
  return made.cam;
}
/** A solve runs several searches, and a drawing asks for the same cam again and again, so each answer is kept. */
const kept = new Map<string, { readonly data: CamData; readonly message: string }>();
export function solutionOf(s: Settings): { readonly data: CamData; readonly message: string } {
  const input = inputOf(s), key = JSON.stringify(input), have = kept.get(key);
  if (have) return have;
  const r = solve(input);
  if (r.status !== 'valid') throw new Error('C03 view: ' + (r.diagnostics[0]?.message ?? r.status));
  const made = { data: r.data as CamData, message: r.diagnostics[0]?.message ?? '' };
  if (kept.size > 200) kept.clear();
  kept.set(key, made);
  return made;
}
/** The cam at one cam angle, in degrees. 360° is the start again. */
export const pointAt = (s: Settings, thetaDeg: number) => camOf(s).at(wrapDeg(thetaDeg) * DEG);

// Activities.
export type ActivityKey = 'hold' | 'profile' | 'angle';
export interface Activity { readonly key: ActivityKey; readonly name: string; readonly instruction: string; readonly guess?: string }
export const ACTIVITIES: readonly Activity[] = [
  { key: 'hold', name: 'Carry the follower round', instruction: 'Press Hold the cam, then step the follower round.' },
  { key: 'profile', name: 'From pitch curve to cam', instruction: 'Choose the follower’s tip, then press Show the cam.' },
  { key: 'angle', name: 'Watch the pressure angle', instruction: 'Turn the cam and watch the angle between the push and the follower’s travel.', guess: 'Which stroke will push the follower further sideways?' },
];
export const STATIONS = Array.from({ length: 12 }, (_, i) => 30 * i);
export const done = {
  /** `visited` holds the station angles the held follower has been stepped to. */
  hold: (visited: ReadonlySet<number>): boolean => STATIONS.every((a) => visited.has(a)),
  profile: (shown: ReadonlySet<Follower>): boolean => shown.size >= 2,
  /** `turned` holds the follower lines for which the cam has been turned through both strokes. */
  angle: (turned: ReadonlySet<number>): boolean => turned.size >= 2,
};
export const SPEEDS = { turnSeconds: 6, arrowDeg: 5, pageDeg: 30, stepDeg: 1 } as const;
/** A key, step or play move from one cam angle: it stops on a join that it would pass. */
export function stepTo(s: Settings, fromDeg: number, byDeg: number): number {
  const joins = camOf(s).joins.map((j) => j / DEG);
  let best = Math.abs(byDeg);
  for (const j of joins) {
    const ahead = wrapDeg(byDeg >= 0 ? j - fromDeg : fromDeg - j);
    if (ahead > 1e-6 && ahead < best - 1e-9) best = ahead;
  }
  const to = wrapDeg(fromDeg + Math.sign(byDeg) * best), on = joins.find((j) => Math.abs(j - to) < 1e-6);
  return Math.round((on ?? to) * 1e9) / 1e9;
}

// The sentences of the activities.
/** The distances of the trace point from the centre in the two waits, from the model's own positions. */
export function pitchSentence(s: Settings): string {
  const cam = camOf(s);
  return `The twelve dots are the pitch curve: ${plain(mm(cam.at(0).pitchRadius))} mm from the centre on the low dwell and ${plain(mm(cam.at(s.riseDeg * DEG).pitchRadius))} mm on the high one.`;
}
/** Whether the cam has a part that turns back on itself, and whether this cam angle is on it: the model's verdict and query. */
export const turnsBack = (s: Settings): boolean => solutionOf(s).data.profileVerdict.turnBackIntervals.length > 0;
export function insideTurnBack(s: Settings, thetaDeg: number): boolean {
  const r = query(inputOf(s), wrapDeg(thetaDeg) * DEG);
  return r.status === 'valid' && (r.data as CamPosition).insideTurnBack;
}
/** What Show the cam says for the tip chosen. A cam that comes to a point or turns back gives the model's own sentence. */
export function profileSentence(s: Settings): string {
  const { data, message } = solutionOf(s);
  // The model's sentence, with its cam angles to the nearest degree.
  if (message) return message.replace(/\d+\.\d°/g, (a) => `${Math.round(parseFloat(a))}°`);
  if (s.tip === 'knife-edge') return 'For a knife edge the cam is the pitch curve itself.';
  if (s.tip === 'roller') {
    const p = pointAt(s, 30);
    return `The cam touches every roller circle from inside, along the line at right angles to the pitch curve. At 30° it is ${fig(mm(p.pitchRadius - p.profileRadius), 2)} mm inside the roller’s centre measured from the cam centre, not ${s.rollerMm} mm.`;
  }
  const face = data.flatFace!;
  return `The cam touches the face up to ${fig(mm(face.furthestRight.offset), 2)} mm to one side and ${fig(mm(Math.abs(face.furthestLeft.offset)), 2)} mm to the other, so the face must be ${fig(mm(face.faceWidth), 2)} mm wide.`;
}
export function peaksOf(s: Settings): { readonly rise: number; readonly fall: number; readonly riseAt: number; readonly fallAt: number } {
  const peaks = solutionOf(s).data.pressurePeaks!, one = (stroke: 'rise' | 'return') => peaks.find((p) => p.stroke === stroke)!;
  return { rise: one('rise').size / DEG, fall: one('return').size / DEG, riseAt: one('rise').camAngle / DEG, fallAt: one('return').camAngle / DEG };
}
/** The largest angles for the follower line chosen, compared with a line through the centre. */
export function angleSentence(s: Settings): string {
  // A flat face set at right angles to its line has no pressure angle to report.
  if (s.tip === 'flat-face') return '';
  const now = peaksOf(s), d = (x: number) => fig(x, 1) + '°';
  if (s.offsetMm === 0) return `The angle reaches ${d(now.rise)} on the rise and ${d(now.fall)} on the ${s.returnDeg < s.riseDeg ? 'quicker ' : ''}return.`;
  const line = peaksOf({ ...s, offsetMm: 0 }), moves = (a: number, b: number) => (a < b ? 'drops' : 'grows'), rise = moves(now.rise, line.rise), fall = moves(now.fall, line.fall);
  return `The rise ${rise} to ${d(now.rise)} and the return ${fall} to ${d(now.fall)}.` + (rise === fall ? '' : ' Moving the line helps one stroke and hurts the other.');
}
export function dwellSentence(s: Settings): string {
  if (s.offsetMm === 0 || s.tip === 'flat-face') return '';
  const dwell = solutionOf(s).data.dwellPressureAngles!;
  return `Even at rest the push is off the follower’s line: ${fig(Math.abs(dwell.low) / DEG, 1)}° in the low wait and ${fig(Math.abs(dwell.high) / DEG, 1)}° in the high wait.`;
}
/** The pressure angle plot, in words. */
export function pressureText(s: Settings): string {
  if (s.tip === 'flat-face') return 'The pressure angle against the cam angle: zero all the way round, as for any flat face set at right angles to its line.';
  const p = peaksOf(s);
  return `The pressure angle against the cam angle. Its largest size is ${fig(p.rise, 1)}° on the rise, at a cam angle of ${fig(p.riseAt, 0)}°, and ${fig(p.fall, 1)}° on the return, at ${fig(p.fallAt, 0)}°.`;
}
/** The sentence where a knife edge’s pressure angle jumps; empty elsewhere. */
export function jumpSentence(s: Settings, thetaDeg: number): string {
  if (s.tip !== 'knife-edge') return '';
  const cam = camOf(s), theta = wrapDeg(thetaDeg) * DEG;
  if (!cam.joins.some((j) => Math.abs(j - theta) <= 1e-9)) return '';
  const before = cam.at(theta, 'before').pressureAngle / DEG, after = cam.at(theta, 'after').pressureAngle / DEG;
  return Math.abs(after - before) < 1e-9 ? '' : `The pressure angle jumps from ${fig(before, 1)}° to ${fig(after, 1)}° here, because the follower’s speed changes suddenly.`;
}
export function tiles(s: Settings, thetaDeg: number): readonly (readonly [string, string])[] {
  const p = pointAt(s, thetaDeg);
  return [
    ['Displacement', `${fig(mm(p.s), 2)} mm`], ['Trace point from the cam centre', `${fig(mm(p.pitchRadius), 2)} mm`],
    ...(s.tip === 'flat-face' ? [['Touching point from the follower’s line', `${fig(mm(p.contactOffset!), 2)} mm`] as const]
      : [['Pressure angle', `${fig(Math.abs(p.pressureAngle) / DEG, 1)}°, ${lean(p.pressureAngle)}`] as const]),
    ['Touching point from the cam centre', `${fig(mm(p.profileRadius), 2)} mm`],
  ];
}

// Drawing, in millimetres. Points are in the cam’s own axes; `ground` turns them to the fixed axes at a cam angle.
export type Point = readonly [number, number];
const toPoint = (v: Vec): Point => [mm(v[0]), mm(v[1])];
export const ground = (p: Point, thetaDeg: number): Point => toGround(p, thetaDeg * DEG) as Point;
export function circles(s: Settings): { readonly base: number; readonly prime: number; readonly offset: number } {
  return { base: s.baseMm, prime: mm(camOf(s).primeRadius), offset: Math.abs(s.offsetMm) };
}
export interface CurvePiece { readonly points: readonly Point[]; readonly cannotBeFollowed: boolean }
/** The pitch curve and the cam, a point every so many degrees, the cam cut into pieces where it turns back on itself. */
export function curves(s: Settings, stepDeg = 1): { readonly pitch: readonly Point[]; readonly cam: readonly CurvePiece[] } {
  const cam = camOf(s), back = solutionOf(s).data.profileVerdict.turnBackIntervals.map(([a, b]) => [a / DEG, b / DEG] as const);
  const angles = [...Array.from({ length: Math.round(360 / stepDeg) + 1 }, (_, i) => i * stepDeg), ...back.flat()].sort((a, b) => a - b);
  const pieces: { points: Point[]; cannotBeFollowed: boolean }[] = [];
  const inside = (a: number, b: number) => back.some(([x, y]) => (a + b) / 2 > x && (a + b) / 2 < y);
  for (let i = 1; i < angles.length; i++) {
    const a = angles[i - 1]!, b = angles[i]!, hidden = inside(a, b), last = pieces.at(-1);
    const to = toPoint(cam.at(b * DEG, b === 360 ? 'before' : 'after').profilePoint);
    if (last && last.cannotBeFollowed === hidden) last.points.push(to);
    else pieces.push({ points: [toPoint(cam.at(a * DEG, 'after').profilePoint), to], cannotBeFollowed: hidden });
  }
  return { pitch: angles.map((a) => toPoint(cam.at(wrapDeg(a) * DEG).pitchPoint)), cam: pieces };
}
/** The twelve positions of the carried follower on the held cam: the trace point, the direction of its line and where the line touches the offset circle. */
export function stations(s: Settings): readonly { readonly thetaDeg: number; readonly trace: Point; readonly along: Point; readonly touches: Point; readonly fromCentre: number }[] {
  const cam = camOf(s);
  return STATIONS.map((thetaDeg) => {
    const theta = thetaDeg * DEG, p = cam.at(theta);
    return { thetaDeg, trace: toPoint(p.pitchPoint), along: toCam([0, 1], theta) as Point, touches: toPoint(toCam([s.offsetMm / 1000, 0], theta)), fromCentre: mm(p.pitchRadius) };
  });
}
export interface TableRow { readonly thetaDeg: number; readonly cells: readonly string[] }
/** Every 30 degrees: displacement, trace point distance, pressure angle and the cam point. */
export const tableRows = (s: Settings): readonly TableRow[] => STATIONS.map((thetaDeg) => {
  const p = pointAt(s, thetaDeg);
  return { thetaDeg, cells: [fig(mm(p.s), 2), fig(mm(p.pitchRadius), 2), fig(p.pressureAngle / DEG, 1), fig(mm(p.profilePoint[0]), 2), fig(mm(p.profilePoint[1]), 2), fig(mm(p.profileRadius), 2)] };
});
export const displacementCurve = (s: Settings, stepDeg = 2): readonly Point[] => {
  const cam = camOf(s);
  return Array.from({ length: Math.round(360 / stepDeg) + 1 }, (_, i) => [i * stepDeg, mm(cam.at(wrapDeg(i * stepDeg) * DEG).s)] as const);
};

// Construction marking (topic SSOT 3.6): geometry is marked, never pixels.
export const MARKING = { distanceOfLift: 0.03, directionDeg: 2 } as const;
export interface Target { readonly distanceMm: number; readonly directionDeg: number }
/** Where a station’s point belongs on the held cam: its distance from the centre and its direction, measured clockwise from the start line. */
export function stationTarget(s: Settings, thetaDeg: number): Target {
  const [x, y] = toPoint(pointAt(s, thetaDeg).pitchPoint);
  return { distanceMm: Math.hypot(x, y), directionDeg: wrapDeg(Math.atan2(x, y) / DEG) };
}
export type Placing = 'right' | 'distance' | 'direction';
export function markPoint(s: Settings, thetaDeg: number, placed: Point): Placing {
  const want = stationTarget(s, thetaDeg), distance = Math.hypot(...placed), direction = wrapDeg(Math.atan2(placed[0], placed[1]) / DEG);
  if (Math.min(wrapDeg(direction - want.directionDeg), wrapDeg(want.directionDeg - direction)) > MARKING.directionDeg + 1e-9) return 'direction';
  return Math.abs(distance - want.distanceMm) <= MARKING.distanceOfLift * s.liftMm + 1e-9 ? 'right' : 'distance';
}

// Typed values ("Change the cam"). The learner's fields are whole numbers in narrower ranges than the model's.
export type Texts = Readonly<{ base: string; roller: string; offset: string; lift: string; rise: string; top: string; back: string }>;
export const textsOf = (s: Settings): Texts => ({ base: String(s.baseMm), roller: String(s.rollerMm), offset: String(s.offsetMm), lift: String(s.liftMm), rise: String(s.riseDeg), top: String(s.topDeg), back: String(s.returnDeg) });
export const RANGE = { base: { min: 10, max: 60 }, roller: { min: 2, max: 20 }, offset: { min: -15, max: 15 }, lift: { min: 5, max: 50 }, rise: { min: 10, max: 340 }, top: { min: 0, max: 340 }, back: { min: 10, max: 340 } } as const;
const SAYS: Record<keyof Texts, string> = {
  base: 'The base circle radius must be a whole number of millimetres from 10 to 60.', roller: 'The roller radius must be a whole number of millimetres from 2 to 20.',
  offset: 'The follower’s line can be at most 15 mm to either side of the cam centre.', lift: 'The lift must be a whole number of millimetres from 5 to 50.',
  rise: 'The angle of the rise must be a whole number of degrees from 10 to 340.', top: 'The wait at the top must be a whole number of degrees.',
  back: 'The angle of the return must be a whole number of degrees from 10 to 340.',
};
export interface Reading { readonly settings: Settings | null; readonly errors: Partial<Record<keyof Texts, string>>; readonly message: string }
export function read(texts: Texts, choices: Pick<Settings, 'tip' | 'riseLaw' | 'returnLaw' | 'rpm'>, keep: Settings = START): Reading {
  const errors: Partial<Record<keyof Texts, string>> = {}, v: Partial<Record<keyof Texts, number>> = {};
  for (const key of Object.keys(RANGE) as (keyof Texts)[]) {
    // A roller size that is not shown, because the tip is not a roller, keeps the value it had.
    if (key === 'roller' && choices.tip !== 'roller') { v.roller = keep.rollerMm; continue; }
    const x = parseNumber(texts[key]), { min, max } = RANGE[key];
    if (x === null) errors[key] = 'Enter a number.';
    else if (key === 'top' && x < 0) errors[key] = 'The wait at the top cannot be less than 0°.';
    else if (!Number.isInteger(x) || x < min || x > max) errors[key] = SAYS[key];
    else v[key] = x;
  }
  if (Object.keys(errors).length) return { settings: null, errors, message: '' };
  const settings: Settings = { ...choices, baseMm: v.base!, rollerMm: v.roller!, offsetMm: v.offset!, liftMm: v.lift!, riseDeg: v.rise!, topDeg: v.top!, returnDeg: v.back! };
  if (bottomDeg(settings) < 0) return { settings: null, errors, message: 'There is no room left for the wait at the bottom. Make the other three parts shorter.' };
  // The rules that join two values are the model's, with its own sentences.
  const checked = validate(inputOf(settings));
  return checked.ok ? { settings, errors, message: '' } : { settings: null, errors, message: checked.diagnostics[0]!.message };
}

// What the drawing needs beyond the curves.
/** The direction of the cam’s push at the touching point, in the fixed axes (x right, y up). A positive pressure angle leans left. */
export function pushDirection(s: Settings, thetaDeg: number): Point {
  const phi = pointAt(s, thetaDeg).pressureAngle;
  return [-Math.sin(phi), Math.cos(phi)];
}
/** The follower at one cam angle, in the fixed axes: its trace point, and for a flat face the point where the cam touches it. */
export function followerAt(s: Settings, thetaDeg: number): { readonly trace: Point; readonly contact: Point } {
  const p = pointAt(s, thetaDeg);
  const trace = toPoint(p.tracePoint);
  return { trace, contact: ground(toPoint(p.profilePoint), thetaDeg) };
}
/** How far the flat face reaches to each side of the follower’s line, in millimetres, with a little margin. */
export function faceReach(s: Settings): { readonly left: number; readonly right: number } {
  if (s.tip !== 'flat-face') return { left: 0, right: 0 };
  const face = solutionOf(s).data.flatFace!;
  return { left: Math.abs(mm(face.furthestLeft.offset)) + 3, right: Math.abs(mm(face.furthestRight.offset)) + 3 };
}
/** The pressure angle in degrees against the cam angle, with null where it jumps. */
export function pressurePoints(s: Settings, stepDeg = 1): readonly (Point | null)[] {
  const cam = camOf(s), joins = cam.joins.map((j) => j / DEG), out: (Point | null)[] = [];
  joins.forEach((from, i) => {
    const to = i + 1 === joins.length ? 360 : joins[i + 1]!;
    const angle = (deg: number, side: 'before' | 'after') => cam.at(wrapDeg(deg) * DEG, side).pressureAngle / DEG;
    const piece: Point[] = [[from, angle(from, 'after')]];
    for (let a = Math.floor(from / stepDeg + 1e-9) * stepDeg + stepDeg; a < to - 1e-6; a += stepDeg) piece.push([a, angle(a, 'after')]);
    piece.push([to, angle(to, 'before')]);
    const last = out.at(-1);
    if (last && Math.abs(last[1] - piece[0]![1]) > 1e-6) out.push(null);
    out.push(...piece);
  });
  return out;
}
/** The plot’s range for the pressure angle: fixed for the three follower lines of the preset, else the next ten degrees above the largest size. */
export function pressureRange(s: Settings): number {
  const largest = Math.max(0, ...pressurePoints(s, 2).flatMap((p) => (p ? [Math.abs(p[1])] : [])));
  return largest <= 40 ? 40 : Math.ceil(largest / 10) * 10;
}
/** A smooth closed curve through points taken in order round the centre, for the learner’s own pitch curve. */
export function throughPoints(points: readonly Point[], perSpan = 8): readonly Point[] {
  const n = points.length;
  if (n < 3) return points;
  const out: Point[] = [];
  for (let i = 0; i < n; i++) {
    const p0 = points[(i + n - 1) % n]!, p1 = points[i]!, p2 = points[(i + 1) % n]!, p3 = points[(i + 2) % n]!;
    for (let k = 0; k < perSpan; k++) {
      const u = k / perSpan, u2 = u * u, u3 = u2 * u;
      const at = (j: 0 | 1) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u2 + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * u3);
      out.push([at(0), at(1)]);
    }
  }
  out.push(out[0]!);
  return out;
}
/** A point given by its distance from the centre and its direction clockwise from the start line, in millimetres. */
export const fromPolar = (distanceMm: number, directionDeg: number): Point => [distanceMm * Math.sin(directionDeg * DEG), distanceMm * Math.cos(directionDeg * DEG)];
/** What the drawing shows, in words. */
export function drawingText(s: Settings, thetaDeg: number): string {
  const p = pointAt(s, thetaDeg);
  const tip = TIP_CHOICES.find((c) => c.tip === s.tip)!.label.toLowerCase();
  return `A cam with a ${tip} follower, the cam turned ${plain(thetaDeg, 1)}°. Base circle ${s.baseMm} mm, follower line ${s.offsetMm ? lineText(s.offsetMm) : 'through the centre'}. The follower has risen ${fig(mm(p.s), 2)} mm of ${s.liftMm} mm.${turnsBack(s) ? ' The dotted part of the cam cannot be followed.' : ''}`;
}

// The four parts of the turn, named under the displacement diagram.
export function segments(s: Settings): readonly { readonly name: string; readonly from: number; readonly to: number }[] {
  const a = s.riseDeg, b = a + s.topDeg, c = b + s.returnDeg;
  return [{ name: 'Rise', from: 0, to: a }, { name: 'Wait at the top', from: a, to: b }, { name: 'Return', from: b, to: c }, { name: 'Wait at the bottom', from: c, to: 360 }].filter((x) => x.to > x.from);
}
/** Where the cam comes to a sharp point, on the cam turned to `thetaDeg`; null when it has none. */
export function sharpPoint(s: Settings, thetaDeg: number): Point | null {
  const v = solutionOf(s).data.profileVerdict;
  if (v.verdict !== 'sharp-point') return null;
  return ground(toPoint(pointAt(s, v.leastTravelRateAt / DEG).profilePoint), thetaDeg);
}
/** The two ends of every jump of the pressure angle, from the plot’s own points. */
export const jumpEnds = (points: readonly (Point | null)[]): readonly Point[] => points.flatMap((p, i) => (p && (points[i - 1] === null || points[i + 1] === null) ? [p] : []));

/** The pressure angles with the follower’s line 10 mm each side of the centre, where the cam is large enough for that. */
export const SIDE_MM = [-10, 10] as const;
export const SIDE_HEADERS = ['The follower’s line', 'Largest on the rise', 'Largest on the return', 'Low wait', 'High wait'] as const;
export function sideRows(s: Settings): readonly (readonly string[])[] {
  const prime = mm(camOf(s).primeRadius);
  return SIDE_MM.filter((e) => Math.abs(e) < prime).map((offsetMm) => {
    const cam = { ...s, offsetMm }, p = peaksOf(cam), w = solutionOf(cam).data.dwellPressureAngles;
    // Size and side in words, as everywhere else on the page.
    const deg = (x: number | undefined) => (x === undefined ? '' : `${fig(Math.abs(x) / DEG, 1)}°, ${lean(x)}`);
    return [lineText(offsetMm), fig(p.rise, 1) + '°', fig(p.fall, 1) + '°', deg(w?.low), deg(w?.high)];
  });
}

// The learner’s own construction: a cam drawn from the points they placed (SSOT 3.7, steps K5 and K6). This is geometry of what they
// marked, not the model’s cam, which is shown only when they ask to compare.
export interface Placed { readonly thetaDeg: number; readonly point: Point }
const along = (deg: number): Point => [Math.sin(deg * DEG), Math.cos(deg * DEG)];
/** The face of a flat follower through a placed point, at right angles to its station line. */
export function faceThrough(p: Placed, halfMm: number): readonly [Point, Point] {
  const [x, y] = along(p.thetaDeg), [px, py] = p.point;
  return [[px - y * halfMm, py + x * halfMm], [px + y * halfMm, py - x * halfMm]];
}
/** The curve through the points (knife edge), inside the roller circles about them, or touching the faces through them. `marks` are in station order. */
export function camFromPoints(s: Settings, marks: readonly Placed[]): readonly Point[] {
  const n = marks.length;
  if (n < 3) return [];
  if (s.tip === 'flat-face') {
    // Each face is the line x·u = h. The curve they touch is h u + h′ u′, with h carried smoothly from station to station.
    const h = marks.map((m) => { const [x, y] = along(m.thetaDeg); return x * m.point[0] + y * m.point[1]; });
    const t = (i: number) => (marks[((i % n) + n) % n]!.thetaDeg + 360 * Math.floor(i / n)) * DEG, at = (i: number) => h[((i % n) + n) % n]!;
    const slope = (i: number) => (at(i + 1) - at(i - 1)) / (t(i + 1) - t(i - 1));
    const out: Point[] = [];
    for (let i = 0; i < n; i++) {
      const span = t(i + 1) - t(i);
      for (let k = 0; k < 12; k++) {
        const u = k / 12, u2 = u * u, u3 = u2 * u, a = t(i) + u * span;
        const value = (2 * u3 - 3 * u2 + 1) * at(i) + (u3 - 2 * u2 + u) * span * slope(i) + (3 * u2 - 2 * u3) * at(i + 1) + (u3 - u2) * span * slope(i + 1);
        const rate = ((6 * u2 - 6 * u) * at(i) + (6 * u - 6 * u2) * at(i + 1)) / span + (3 * u2 - 4 * u + 1) * slope(i) + (3 * u2 - 2 * u) * slope(i + 1);
        out.push([value * Math.sin(a) + rate * Math.cos(a), value * Math.cos(a) - rate * Math.sin(a)]);
      }
    }
    out.push(out[0]!);
    return out;
  }
  const curve = throughPoints(marks.map((m) => m.point), 16);
  if (s.tip !== 'roller') return curve;
  // The roller’s radius straight in from the curve, at right angles to it.
  const ring = curve.slice(0, -1), m = ring.length;
  const out = ring.map((p, i) => {
    const a = ring[(i + m - 1) % m]!, b = ring[(i + 1) % m]!, dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    let nx = -dy / len, ny = dx / len;
    if (nx * p[0] + ny * p[1] > 0) { nx = -nx; ny = -ny; }
    return [p[0] + s.rollerMm * nx, p[1] + s.rollerMm * ny] as Point;
  });
  out.push(out[0]!);
  return out;
}
