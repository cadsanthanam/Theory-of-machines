// C04 view: turns the model's SI results into millimetres and degrees for the drawing and the sentences of the Experiment, and marks placed
// points. The pitch curve, the cam, the pressure angle and the verdicts all come from model.ts; this file converts, rounds, words and draws.
import { DEG, RPM } from '../../src/shared/learning/authoring';
import { parseNumber } from '../../src/shared/learning/grade';
import type { LawKey } from '../C02-follower-motion-laws/model';
import { NOMINAL_LIFT_M, armPoint, prepare, query, solve, toCam, validate } from './model';
import type { Direction, SwingCam, SwingCamData, SwingCamInput, SwingPosition, Vec } from './model';

/** The follower and cam on the page, in the units of the controls. The wait at the bottom is what is left of the turn. */
export interface Settings {
  readonly pivotMm: number; readonly armMm: number; readonly baseMm: number; readonly rollerMm: number; readonly direction: Direction;
  readonly swingDeg: number; readonly riseDeg: number; readonly topDeg: number; readonly returnDeg: number; readonly riseLaw: LawKey; readonly returnLaw: LawKey; readonly rpm: number;
}
export const START: Settings = { pivotMm: 85, armMm: 75, baseMm: 30, rollerMm: 10, direction: 'counter-clockwise', swingDeg: 15, riseDeg: 120, topDeg: 60, returnDeg: 90, riseLaw: 'simple-harmonic', returnLaw: 'simple-harmonic', rpm: 200 };
export const bottomDeg = (s: Settings): number => 360 - s.riseDeg - s.topDeg - s.returnDeg;
export const reversed = (s: Settings): Settings => ({ ...s, direction: s.direction === 'clockwise' ? 'counter-clockwise' : 'clockwise' });
export const directionText = (d: Direction): string => (d === 'clockwise' ? 'clockwise' : 'anticlockwise');

export function fig(x: number, decimals: number): string {
  const s = Math.abs(x).toFixed(decimals);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
export const plain = (x: number, decimals = 2): string => fig(x, decimals).replace(/\.0+$|(\.\d*?)0+$/, '$1');
export const mm = (metres: number): number => 1000 * metres;
export const wrapDeg = (deg: number): number => ((deg % 360) + 360) % 360;
export const lean = (angle: number): string => (angle > 1e-12 ? 'leaning away from the pivot' : angle < -1e-12 ? 'leaning toward the pivot' : 'along the way the roller’s centre can move');

export function inputOf(s: Settings): SwingCamInput {
  return {
    program: { swing: s.swingDeg * DEG, riseAngle: s.riseDeg * DEG, topDwell: s.topDeg * DEG, returnAngle: s.returnDeg * DEG, bottomDwell: bottomDeg(s) * DEG, riseLaw: s.riseLaw, returnLaw: s.returnLaw, camSpeed: s.rpm * RPM },
    pivotDistance: s.pivotMm / 1000, armLength: s.armMm / 1000, baseRadius: s.baseMm / 1000, rollerRadius: s.rollerMm / 1000, direction: s.direction,
  };
}
export function camOf(s: Settings): SwingCam {
  const made = prepare(inputOf(s));
  if (!made.ok) throw new Error('C04 view: ' + made.diagnostics[0]!.message);
  return made.cam;
}
/** A solve runs several searches, and a drawing asks for the same cam again and again, so each answer is kept. */
const kept = new Map<string, { readonly data: SwingCamData; readonly message: string }>();
export function solutionOf(s: Settings): { readonly data: SwingCamData; readonly message: string } {
  const input = inputOf(s), key = JSON.stringify(input), have = kept.get(key);
  if (have) return have;
  const r = solve(input);
  if (r.status !== 'valid') throw new Error('C04 view: ' + (r.diagnostics[0]?.message ?? r.status));
  const made = { data: r.data as SwingCamData, message: r.diagnostics[0]?.message ?? '' };
  if (kept.size > 200) kept.clear();
  kept.set(key, made);
  return made;
}
/** The follower at one cam angle, in degrees. 360° is the start again. */
export const pointAt = (s: Settings, thetaDeg: number) => camOf(s).at(wrapDeg(thetaDeg) * DEG);

/** Whether the cam has a part that turns back on itself, and whether this cam angle is on it: the model's verdict and query. */
export const turnsBack = (s: Settings): boolean => solutionOf(s).data.profileVerdict.turnBackIntervals.length > 0;
export function insideTurnBack(s: Settings, thetaDeg: number): boolean {
  const r = query(inputOf(s), wrapDeg(thetaDeg) * DEG);
  return r.status === 'valid' && (r.data as SwingPosition).insideTurnBack;
}

// Activities.
export type ActivityKey = 'watch' | 'carry' | 'reverse';
export interface Activity { readonly key: ActivityKey; readonly name: string; readonly instruction: string; readonly guess?: string }
export const ACTIVITIES: readonly Activity[] = [
  { key: 'watch', name: 'Watch the arm', instruction: 'Turn the cam and watch the arm swing.' },
  { key: 'carry', name: 'Carry the pivot round', instruction: 'Press Hold the cam, then step the pivot round its circle.' },
  { key: 'reverse', name: 'Which way should it turn?', instruction: 'Press Reverse the cam and compare the largest angles.', guess: 'Which direction will give the smaller angle on the return?' },
];
export const STATIONS = Array.from({ length: 12 }, (_, i) => 30 * i);
export const done = {
  /** `turnedDeg` is how far the cam has been turned in all. */
  watch: (turnedDeg: number): boolean => turnedDeg >= 360,
  carry: (visited: ReadonlySet<number>): boolean => STATIONS.every((a) => visited.has(a)),
  /** `turned` holds the directions in which the cam has been turned through both strokes. */
  reverse: (turned: ReadonlySet<Direction>): boolean => turned.size >= 2,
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
export function swingSentence(s: Settings): string {
  const { data } = solutionOf(s);
  return `The arm starts ${fig(data.startDirection / DEG, 1)}° above the line of centres and swings ${s.swingDeg}° more, taking the roller’s centre ${fig(mm(data.fullSwing.arcTravel), 1)} mm along its arc and ${fig(mm(data.fullSwing.radiusGain), 1)} mm further from the cam centre.`;
}
export function ratesSentence(s: Settings): string {
  const rates = solutionOf(s).data.rates, one = (stroke: 'rise' | 'return') => fig(rates.find((r) => r.stroke === stroke)!.angularVelocity, 2);
  return `At ${s.rpm} rev/min the arm’s largest angular velocity is ${one('rise')} rad/s on the rise and ${one('return')} rad/s on the return.`;
}
export const pitchSentence = (s: Settings): string =>
  `Each dot is where the arm’s end is at that station; the twelve dots are the pitch curve. The cam touches every roller circle from inside, so it is ${plain(s.rollerMm)} mm inside the pitch curve, measured along the line at right angles to it.`;
/** Whether the roller can follow: empty when it can, otherwise the model's own sentence with whole millimetres written without decimals. */
export function verdictSentence(s: Settings): string {
  return solutionOf(s).message.replace(/(\d+)\.00 mm/g, '$1 mm').replace(/(\d+)\.0°/g, '$1°');
}
export function peaksOf(s: Settings): { readonly rise: number; readonly fall: number; readonly riseAt: number; readonly fallAt: number } {
  const peaks = solutionOf(s).data.pressurePeaks, one = (stroke: 'rise' | 'return') => peaks.find((p) => p.stroke === stroke)!;
  return { rise: one('rise').size / DEG, fall: one('return').size / DEG, riseAt: one('rise').camAngle / DEG, fallAt: one('return').camAngle / DEG };
}
/** The largest angles in both directions of turning, anticlockwise first. */
export function directionSentence(s: Settings): string {
  const a = peaksOf({ ...s, direction: 'counter-clockwise' }), c = peaksOf({ ...s, direction: 'clockwise' }), d = (x: number) => fig(x, 1) + '°';
  return `Anticlockwise the largest pressure angle is ${d(a.rise)} on the rise and ${d(a.fall)} on the return; clockwise it is ${d(c.rise)} and ${d(c.fall)}.`;
}
/** The sentence during a wait; empty while the arm is moving. */
export function dwellSentence(s: Settings, thetaDeg: number): string {
  const p = pointAt(s, thetaDeg);
  if (Math.abs(p.swingSlope) > 1e-12 || Math.abs(p.swingSlope2) > 1e-9) return '';
  return `The direction makes no difference here: ${fig(Math.abs(p.pressureAngle) / DEG, 1)}° either way.`;
}
export function tiles(s: Settings, thetaDeg: number): readonly (readonly [string, string])[] {
  const p = pointAt(s, thetaDeg);
  return [
    ['Swing', `${fig(p.swing / DEG, 2)}°`], ['Arm above the line of centres', `${fig(p.armDirection / DEG, 2)}°`], ['Roller’s centre from the cam centre', `${fig(mm(p.radius), 2)} mm`],
    ['Pressure angle', `${fig(Math.abs(p.pressureAngle) / DEG, 1)}°, ${lean(p.pressureAngle)}`], ['Touching point from the cam centre', `${fig(mm(p.profileRadius), 2)} mm`],
  ];
}

// Drawing, in millimetres. Points are in the cam’s own axes; `ground` turns them to the fixed axes at a cam angle.
export type Point = readonly [number, number];
const toPoint = (v: Vec): Point => [mm(v[0]), mm(v[1])];
const delta = (s: Settings) => (s.direction === 'clockwise' ? -1 : 1);
export const ground = (p: Point, thetaDeg: number, s: Settings): Point => toCam(p, thetaDeg * DEG, -delta(s)) as Point;
export function circles(s: Settings): { readonly base: number; readonly prime: number; readonly pivot: number } {
  return { base: s.baseMm, prime: s.baseMm + s.rollerMm, pivot: s.pivotMm };
}
/** The pivot, the arm's end and the roller at one cam angle, in the fixed axes: what the stage draws over the turning cam. */
export function armAt(s: Settings, thetaDeg: number): { readonly pivot: Point; readonly centre: Point; readonly roller: number } {
  const p = pointAt(s, thetaDeg);
  return { pivot: [-s.pivotMm, 0], centre: armPoint([-s.pivotMm, 0], s.armMm, p.armDirection) as Point, roller: s.rollerMm };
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
/** The twelve pivot stations on the held cam, each with its arm's end. */
export function stations(s: Settings): readonly { readonly thetaDeg: number; readonly pivot: Point; readonly end: Point; readonly fromCentre: number }[] {
  const cam = camOf(s);
  return STATIONS.map((thetaDeg) => {
    const p = cam.at(thetaDeg * DEG);
    return { thetaDeg, pivot: toPoint(p.pivotStation), end: toPoint(p.pitchPoint), fromCentre: mm(p.radius) };
  });
}
export interface TableRow { readonly thetaDeg: number; readonly cells: readonly string[] }
/** Every 30 degrees: swing, arm direction, distance of the roller's centre, pressure angle and the cam point. */
export const tableRows = (s: Settings): readonly TableRow[] => STATIONS.map((thetaDeg) => {
  const p = pointAt(s, thetaDeg);
  return { thetaDeg, cells: [fig(p.swing / DEG, 2), fig(p.armDirection / DEG, 2), fig(mm(p.radius), 2), fig(p.pressureAngle / DEG, 1), fig(mm(p.profilePoint[0]), 2), fig(mm(p.profilePoint[1]), 2), fig(mm(p.profileRadius), 2)] };
});
export const swingCurve = (s: Settings, stepDeg = 2): readonly Point[] => {
  const cam = camOf(s);
  return Array.from({ length: Math.round(360 / stepDeg) + 1 }, (_, i) => [i * stepDeg, cam.at(wrapDeg(i * stepDeg) * DEG).swing / DEG] as const);
};
export const pressureCurve = (s: Settings, stepDeg = 2): readonly Point[] => {
  const cam = camOf(s);
  return Array.from({ length: Math.round(360 / stepDeg) + 1 }, (_, i) => [i * stepDeg, cam.at(wrapDeg(i * stepDeg) * DEG).pressureAngle / DEG] as const);
};

// Construction marking (topic SSOT 3.6): the direction from the cam centre within 2°, the distance within 3 percent of the arc travel.
export const MARKING = { distanceOfArc: 0.03, directionDeg: 2 } as const;
export interface Target { readonly distanceMm: number; readonly directionDeg: number; readonly bandMm: number }
/** Where a station's point belongs on the held cam; the direction is measured anticlockwise from the line to the pivot's starting place. */
export function stationTarget(s: Settings, thetaDeg: number): Target {
  const [x, y] = toPoint(pointAt(s, thetaDeg).pitchPoint);
  return { distanceMm: Math.hypot(x, y), directionDeg: wrapDeg(Math.atan2(y, x) / DEG - 180), bandMm: MARKING.distanceOfArc * s.armMm * s.swingDeg * DEG };
}
export type Placing = 'right' | 'mirrored' | 'prime-circle' | 'inside' | 'distance' | 'direction';
export function placingSays(placing: Placing, s: Settings): string {
  const says: Readonly<Record<Placing, string>> = {
    right: 'That is the point.',
    mirrored: s.direction === 'clockwise' ? 'The cam turns clockwise, so carry the pivot anticlockwise.' : 'The cam turns anticlockwise, so carry the pivot clockwise.',
    'prime-circle': 'Add the swing at that station.',
    inside: 'Turn the arm away from the cam centre, not toward it.',
    distance: 'Check the distance from the cam centre.',
    direction: 'Check which pivot station the arm’s arc was struck from.',
  };
  return says[placing];
}
export function markPoint(s: Settings, thetaDeg: number, placed: Point): Placing {
  const want = stationTarget(s, thetaDeg), distance = Math.hypot(...placed), direction = Math.atan2(placed[1], placed[0]) / DEG - 180;
  const sameDirection = (other: number) => Math.min(wrapDeg(direction - other), wrapDeg(other - direction)) <= MARKING.directionDeg + 1e-9;
  const sameDistance = (other: number) => Math.abs(distance - other) <= want.bandMm + 1e-9;
  if (sameDirection(want.directionDeg)) {
    if (sameDistance(want.distanceMm)) return 'right';
    const prime = s.baseMm + s.rollerMm;
    return sameDistance(prime) ? 'prime-circle' : distance < prime ? 'inside' : 'distance';
  }
  // The pivot carried round with the cam's turning instead of against it.
  const p = pointAt(s, thetaDeg), [x, y] = toPoint(toCam(p.rollerCentre, p.angle, -delta(s)));
  return sameDirection(wrapDeg(Math.atan2(y, x) / DEG - 180)) && sameDistance(Math.hypot(x, y)) ? 'mirrored' : 'direction';
}

// Typed values ("Change the follower"). The learner's fields are whole numbers in narrower ranges than the model's.
export type Texts = Readonly<{ swing: string; pivot: string; arm: string; base: string; roller: string; rise: string; top: string; back: string }>;
export const textsOf = (s: Settings): Texts => ({ swing: String(s.swingDeg), pivot: String(s.pivotMm), arm: String(s.armMm), base: String(s.baseMm), roller: String(s.rollerMm), rise: String(s.riseDeg), top: String(s.topDeg), back: String(s.returnDeg) });
export const RANGE = { swing: { min: 5, max: 30 }, pivot: { min: 60, max: 150 }, arm: { min: 40, max: 120 }, base: { min: 15, max: 50 }, roller: { min: 5, max: 20 }, rise: { min: 10, max: 340 }, top: { min: 0, max: 340 }, back: { min: 10, max: 340 } } as const;
const NAMES: Record<keyof Texts, readonly [quantity: string, unit: string]> = {
  swing: ['The swing', 'degrees'], pivot: ['The distance of the pivot', 'millimetres'], arm: ['The arm length', 'millimetres'], base: ['The base circle radius', 'millimetres'],
  roller: ['The roller radius', 'millimetres'], rise: ['The angle of the rise', 'degrees'], top: ['The wait at the top', 'degrees'], back: ['The angle of the return', 'degrees'],
};
export interface Reading { readonly settings: Settings | null; readonly errors: Partial<Record<keyof Texts, string>>; readonly message: string }
export function read(texts: Texts, choices: Pick<Settings, 'riseLaw' | 'returnLaw' | 'rpm' | 'direction'>): Reading {
  const errors: Partial<Record<keyof Texts, string>> = {}, v: Partial<Record<keyof Texts, number>> = {};
  for (const key of Object.keys(RANGE) as (keyof Texts)[]) {
    const x = parseNumber(texts[key]), { min, max } = RANGE[key], [quantity, unit] = NAMES[key];
    if (x === null) errors[key] = 'Enter a number.';
    else if (!Number.isInteger(x) || x < min || x > max) errors[key] = `${quantity} must be a whole number of ${unit} from ${min} to ${max}.`;
    else v[key] = x;
  }
  if (Object.keys(errors).length) return { settings: null, errors, message: '' };
  const settings: Settings = { ...choices, swingDeg: v.swing!, pivotMm: v.pivot!, armMm: v.arm!, baseMm: v.base!, rollerMm: v.roller!, riseDeg: v.rise!, topDeg: v.top!, returnDeg: v.back! };
  const message = refusalOf(settings);
  return message ? { settings: null, errors, message } : { settings, errors, message: '' };
}
/** Why a follower cannot be used; empty when it can. The rules that join two values are the model's, with its own sentences. */
export function refusalOf(s: Settings): string {
  if (bottomDeg(s) < 0) return 'There is no room left for the wait at the bottom. Make the other three parts shorter.';
  const checked = validate(inputOf(s));
  return checked.ok ? '' : checked.diagnostics[0]!.message;
}

// What the drawing needs beyond the curves.
const unit = ([x, y]: Point): Point => { const n = Math.hypot(x, y) || 1; return [x / n, y / n]; };
/** Where the roller touches, and the directions of the cam's push and of the way the roller's centre can move, in the fixed axes. */
export function pushAt(s: Settings, thetaDeg: number): { readonly contact: Point; readonly centre: Point; readonly push: Point; readonly travel: Point } {
  const { pivot, centre } = armAt(s, thetaDeg), contact = ground(toPoint(pointAt(s, thetaDeg).profilePoint), thetaDeg, s);
  return { contact, centre, push: unit([centre[0] - contact[0], centre[1] - contact[1]]), travel: unit([pivot[1] - centre[1], centre[0] - pivot[0]]) };
}
/** The pivot's own circle and everything inside it, with room for the arm's ring and the roller. */
export const reachOf = (s: Settings): number => Math.max(s.pivotMm, ...curves(s, 6).pitch.map(([x, y]) => Math.hypot(x, y)) ) + s.rollerMm + 6;
/** The plot's range for the pressure angle: forty degrees where that holds both directions, else the next ten above the largest size. */
export function pressureRange(s: Settings): number {
  const largest = Math.max(...(['clockwise', 'counter-clockwise'] as const).flatMap((direction) => pressureCurve({ ...s, direction }, 2).map((p) => Math.abs(p[1]))));
  return largest <= 40 ? 40 : Math.ceil(largest / 10) * 10;
}
/** A smooth closed curve through points taken in order round the centre, for the learner's own pitch curve. */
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
/** A point from its distance from the cam centre and its direction anticlockwise from the line to the pivot's starting place. */
export const fromStart = (distanceMm: number, directionDeg: number): Point => [-distanceMm * Math.cos(directionDeg * DEG), -distanceMm * Math.sin(directionDeg * DEG)];
/** What the drawing shows, in words. */
export function drawingText(s: Settings, thetaDeg: number): string {
  const p = pointAt(s, thetaDeg);
  return `A cam with a roller on a swinging arm, the cam turned ${plain(thetaDeg, 1)}° ${directionText(s.direction)}. Pivot ${s.pivotMm} mm from the cam centre, arm ${s.armMm} mm. The arm has swung ${fig(p.swing / DEG, 2)}° of ${s.swingDeg}°.`;
}

/** The four parts of the turn, named under the swing diagram. */
export function segments(s: Settings): readonly { readonly name: string; readonly from: number; readonly to: number }[] {
  const a = s.riseDeg, b = a + s.topDeg, c = b + s.returnDeg;
  return [{ name: 'Rise', from: 0, to: a }, { name: 'Wait at the top', from: a, to: b }, { name: 'Return', from: b, to: c }, { name: 'Wait at the bottom', from: c, to: 360 }].filter((x) => x.to > x.from);
}
/** Where the cam comes to a sharp point, on the cam turned to `thetaDeg`; null when it has none. */
export function sharpPoint(s: Settings, thetaDeg: number): Point | null {
  const v = solutionOf(s).data.profileVerdict;
  if (v.verdict !== 'sharp-point') return null;
  return ground(toPoint(pointAt(s, v.leastTravelRateAt / DEG).profilePoint), thetaDeg, s);
}
/** A drag let go within half a degree of a join ends on the join. */
export function snapped(s: Settings, thetaDeg: number): number {
  const join = camOf(s).joins.map((j) => j / DEG).find((j) => Math.abs(wrapDeg(thetaDeg - j + 180) - 180) <= 0.5);
  return join === undefined ? thetaDeg : Math.round(wrapDeg(join) * 1e9) / 1e9;
}
/** How much slower than the real cam the screen turns it. */
export const slowedText = (s: Settings): string => `Slowed down ${plain((s.rpm * SPEEDS.turnSeconds) / 60, 1)} times`;

export const RATE_HEADERS = ['Largest on the stroke', 'On the rise', 'On the return'] as const;
/** The arm’s angular velocity and acceleration and the speed of the roller’s centre along its arc, at the cam speed given. */
export function rateRows(s: Settings): readonly (readonly string[])[] {
  const rates = solutionOf(s).data.rates, one = (stroke: 'rise' | 'return') => rates.find((r) => r.stroke === stroke)!;
  const rise = one('rise'), fall = one('return');
  return [['Arm’s angular velocity (rad/s)', fig(rise.angularVelocity, 2), fig(fall.angularVelocity, 2)], ['Arm’s angular acceleration (rad/s²)', fig(rise.angularAcceleration, 1), fig(fall.angularAcceleration, 1)],
    ['Speed of the roller’s centre along its arc (m/s)', fig(rise.centreSpeed, 3), fig(fall.centreSpeed, 3)]];
}
/** Every value the calculation uses, the ones without a field of their own included. */
export function valueRows(s: Settings): readonly (readonly [string, string])[] {
  return [
    ['Pivot from the cam centre', `${plain(s.pivotMm)} mm`], ['Arm length', `${plain(s.armMm)} mm`], ['Base circle radius', `${plain(s.baseMm)} mm`], ['Roller radius', `${plain(s.rollerMm)} mm`],
    ['The cam turns', directionText(s.direction)], ['Swing', `${plain(s.swingDeg)}°`], ['Rise', `${s.riseDeg}°, ${s.riseLaw.replace(/-/g, ' ')}`], ['Wait at the top', `${s.topDeg}°`],
    ['Return', `${s.returnDeg}°, ${s.returnLaw.replace(/-/g, ' ')}`], ['Wait at the bottom', `${bottomDeg(s)}°`], ['Cam speed', `${plain(s.rpm)} rev/min`],
    ['Lift used to read the shape of the motion', `${plain(mm(NOMINAL_LIFT_M))} mm; its size has no effect on the swing`],
  ];
}

/** The learner’s own cam: the curve through their points, taken the roller’s radius straight in at right angles. `marks` are in station order. */
export function camFromPoints(s: Settings, marks: readonly Point[]): readonly Point[] {
  if (marks.length < 3) return [];
  const ring = throughPoints(marks, 16).slice(0, -1), m = ring.length;
  const out = ring.map((p, i) => {
    const a = ring[(i + m - 1) % m]!, b = ring[(i + 1) % m]!, dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    let nx = -dy / len, ny = dx / len;
    if (nx * p[0] + ny * p[1] > 0) { nx = -nx; ny = -ny; }
    return [p[0] + s.rollerMm * nx, p[1] + s.rollerMm * ny] as Point;
  });
  out.push(out[0]!);
  return out;
}
