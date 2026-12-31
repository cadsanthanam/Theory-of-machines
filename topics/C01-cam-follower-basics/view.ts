// C01 view: turns the model's SI results into millimetres and degrees for the drawing, the diagram and the sentences of the Experiment.
// Every cam quantity comes from model.ts; this file converts, places, rounds and words. Lengths are shown to 0.01 mm and angles to 0.1 degree.
import type { PlotArea } from '../../src/shared/charts/LinePlot';
import { DEG } from '../../src/shared/learning/authoring';
import { parseNumber } from '../../src/shared/learning/grade';
import { LIMITS, query, solve, validate } from './model';
import type { DiscCamData, DiscCamInput, DiscCamPosition, Tip, Vec } from './model';

/** The case on the page, in whole millimetres as the controls hold it. */
export interface Settings { readonly tip: Tip; readonly discMm: number; readonly offCentreMm: number; readonly lineMm: number; readonly rollerMm: number }
export const START: Settings = { tip: 'roller', discMm: 40, offCentreMm: 10, lineMm: 0, rollerMm: 10 };
export const TIPS = ['knife', 'roller', 'flat'] as const;
export const TIP_NAME: Record<Tip, string> = { knife: 'knife edge', roller: 'roller', flat: 'flat face' };
/** Play turns the cam once in this many seconds. It is a display rate: the topic has no cam speed. */
export const PLAY_SECONDS_PER_TURN = 8;
export const KEY_STEP_DEG = { arrow: 5, page: 30 } as const;
/** A drag released this close to the lowest or highest position stops on it. */
export const SNAP_DEG = 0.5;

/** A rounded number with a true minus sign, and never "−0.0". */
export function fig(x: number, decimals: number): string {
  const s = Math.abs(x).toFixed(decimals);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
/** As fig, without noughts after the decimal point: 20 and not 20.00. */
export const plain = (x: number, decimals = 2): string => fig(x, decimals).replace(/\.0+$|(\.\d*?)0+$/, '$1');
export const toMm = (metres: number): number => 1000 * metres;
export const toDeg = (rad: number): number => rad / DEG;
export const mmText = (metres: number): string => fig(toMm(metres), 2) + ' mm';
export const degText = (rad: number, decimals = 1): string => fig(toDeg(rad), decimals) + '°';
/** A cam angle brought into one turn, 0 up to but not including 360. */
export const wrapDeg = (deg: number): number => ((deg % 360) + 360) % 360;

export const inputOf = (s: Settings): DiscCamInput => ({
  tip: s.tip, R: s.discMm / 1000, q: s.offCentreMm / 1000, e: s.lineMm / 1000,
  ...(s.tip === 'roller' ? { Rr: s.rollerMm / 1000 } : {}),
});
/** The model's data for settings known to be valid. Throws otherwise, so a bad constant fails a test and never reaches a learner. */
export function discOf(s: Settings): DiscCamData {
  const r = solve(inputOf(s));
  if (r.status !== 'valid') throw new Error('C01 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as DiscCamData;
}
export function positionAt(s: Settings, thetaDeg: number): DiscCamPosition {
  const r = query(inputOf(s), thetaDeg * DEG);
  if (r.status !== 'valid') throw new Error('C01 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as DiscCamPosition;
}
/** The follower's height above its lowest position, in millimetres. */
export const liftAt = (s: Settings, thetaDeg: number): number => toMm(positionAt(s, thetaDeg).displacement);

// Typed sizes ("Change the sizes"). The model checks them; its sentences are shown under the field they belong to.
export type Texts = Readonly<{ disc: string; offCentre: string; roller: string; line: string }>;
export const textsOf = (s: Settings): Texts => ({ disc: String(s.discMm), offCentre: String(s.offCentreMm), roller: String(s.rollerMm), line: String(s.lineMm) });
export const RANGE = {
  disc: { min: toMm(LIMITS.R.min), max: toMm(LIMITS.R.max) }, offCentre: { min: toMm(LIMITS.q.min), max: toMm(LIMITS.q.max) },
  roller: { min: toMm(LIMITS.Rr.min), max: toMm(LIMITS.Rr.max) }, line: { min: toMm(LIMITS.e.min), max: toMm(LIMITS.e.max) },
} as const;
const FIELD = { R: 'disc', q: 'offCentre', Rr: 'roller', e: 'line' } as const;
export interface Reading { readonly settings: Settings | null; readonly errors: Partial<Record<keyof Texts, string>>; readonly message: string }
/** Reads the typed sizes. Either there are settings the model accepts, or there are messages and the caller keeps the previous cam. */
export function read(texts: Texts, tip: Tip): Reading {
  const value = (t: string) => { const v = parseNumber(t); return v === null ? NaN : v / 1000; };
  const raw = { tip, R: value(texts.disc), q: value(texts.offCentre), e: value(texts.line), ...(tip === 'roller' ? { Rr: value(texts.roller) } : {}) };
  const checked = validate(raw);
  if (!checked.ok) {
    const errors: Partial<Record<keyof Texts, string>> = {};
    let message = '';
    for (const d of checked.diagnostics) {
      // A rule that joins two sizes is said once for the whole case; a rule of one size goes under its field.
      const key = d.fields.length === 1 ? FIELD[d.fields[0] as keyof typeof FIELD] : undefined;
      if (key && d.code !== 'line-misses') errors[key] = d.message; else message = d.message;
    }
    return { settings: null, errors, message };
  }
  const v = checked.value;
  // Without a roller the roller field is hidden; keep its last value if it is one the model accepts, so that the roller can be chosen again.
  const kept = parseNumber(texts.roller), usable = kept !== null && Number.isInteger(kept) && kept >= RANGE.roller.min && kept <= RANGE.roller.max;
  const rollerMm = v.Rr !== undefined ? Math.round(toMm(v.Rr)) : usable ? kept : START.rollerMm;
  return { settings: { tip, discMm: Math.round(toMm(v.R)), offCentreMm: Math.round(toMm(v.q)), lineMm: Math.round(toMm(v.e)), rollerMm }, errors: {}, message: '' };
}

// The three activities of the Experiment.
export type ActivityKey = 'circles' | 'swap' | 'line';
export interface Activity {
  readonly key: ActivityKey; readonly name: string; readonly instruction: string; readonly start: Settings;
  /** Asked before the activity; never marked. */
  readonly guess?: string;
}
export const ACTIVITIES: readonly Activity[] = [
  { key: 'circles', name: 'Find the circles', instruction: 'Turn the cam and watch the centre of the roller.', start: START },
  { key: 'swap', name: 'Swap the follower', instruction: 'Choose a follower and turn the cam a quarter turn.', start: { ...START, tip: 'knife' }, guess: 'Which follower will be highest at a quarter turn?' },
  { key: 'line', name: 'Move the follower off centre', instruction: 'Slide the follower’s line 10 mm to the right and turn the cam once.', start: { ...START, tip: 'knife' }, guess: 'Will the flat face’s lift change?' },
];
export const LINE_CHOICES = [{ mm: 0, text: 'in line' }, { mm: 10, text: '10 mm right' }, { mm: -10, text: '10 mm left' }] as const;
/** What counts as done. Turning is the whole angle the cam has been turned through, in either direction. */
export const done = {
  circles: (turnedDeg: number, pressed: boolean): boolean => pressed && turnedDeg >= 360 - 1e-9,
  /** `taken` holds the tips that have been at a cam angle of 90 degrees or further. */
  swap: (taken: ReadonlySet<Tip>): boolean => taken.size >= 2,
  line: (lineMm: number, turnedDeg: number): boolean => lineMm !== 0 && turnedDeg >= 360 - 1e-9,
};
export const reachedQuarter = (thetaDeg: number): boolean => wrapDeg(thetaDeg) >= 90 - 1e-9;

/** The lowest and highest positions, as cam angles in degrees. Empty when the follower does not move. */
export const eventAngles = (d: DiscCamData): readonly { readonly kind: 'lowest' | 'highest'; readonly deg: number }[] =>
  d.events.map((e) => ({ kind: e.kind, deg: wrapDeg(toDeg(e.theta_rad)) }));
/** A key step from one cam angle by `stepDeg`: it stops on the lowest or highest position that it would pass. */
export function stepTo(d: DiscCamData, fromDeg: number, stepDeg: number): number {
  let best = Math.abs(stepDeg);
  for (const { deg } of eventAngles(d)) {
    const ahead = wrapDeg(stepDeg >= 0 ? deg - fromDeg : fromDeg - deg);
    if (ahead > 1e-9 && ahead < best) best = ahead;
  }
  return wrapDeg(fromDeg + Math.sign(stepDeg) * best);
}
/** Where a released drag settles. */
export function snap(d: DiscCamData, deg: number): number {
  const at = wrapDeg(deg), near = eventAngles(d).find((e) => Math.min(wrapDeg(e.deg - at), wrapDeg(at - e.deg)) <= SNAP_DEG);
  return near ? near.deg : at;
}
export const stateSentence = (kind: 'lowest' | 'highest', d: DiscCamData): string => (kind === 'lowest' ? 'The follower is at its lowest point.' : `The follower is at its highest point, ${fig(toMm(d.lift), 2)} mm above its lowest.`);
/** The lowest and highest heights of the follower on the drawing, and the cam angles at which it has them. */
export function extremeSentence(s: Settings): string {
  const d = discOf(s);
  if (d.lowestAngle === undefined || d.highestAngle === undefined) return NO_LIFT;
  return `The ${TIP_NAME[s.tip]} is lowest, ${mmText(d.lowestHeight)} above the turning centre, at ${degText(d.lowestAngle)}, and highest, ${mmText(d.highestHeight)}, at ${degText(d.highestAngle)}.`;
}
export const NO_LIFT = 'This disc turns about its own centre, so the follower does not move.';

// The sentence under the stage after each activity.
export function circlesSentence(s: Settings): string {
  const d = discOf(s);
  if (s.tip !== 'roller' || !d.pitchCurve) return '';
  return `The roller’s centre stays on a circle ${s.rollerMm} mm larger in radius than the disc, with the same centre: ${plain(toMm(d.pitchCurve.radius))} mm.`;
}
export function swapSentence(s: Settings, thetaDeg: number): string {
  const d = discOf(s);
  if (d.lowestAngle === undefined) return NO_LIFT;
  // With the line off centre the three lifts differ, so only the chosen follower is spoken of.
  if (s.lineMm !== 0) return `At ${plain(wrapDeg(thetaDeg), 1)}° the ${TIP_NAME[s.tip]} is up ${fig(liftAt(s, thetaDeg), 2)} mm.`;
  const flat = fig(liftAt({ ...s, tip: 'flat' }, thetaDeg), 2), knife = fig(liftAt({ ...s, tip: 'knife' }, thetaDeg), 2);
  if (Math.abs(wrapDeg(thetaDeg) - 90) < 1e-6) return `Same cam, same ${plain(toMm(d.lift))} mm lift, but at a quarter turn the flat face is up ${flat} mm and the knife edge only ${knife} mm.`;
  return `At ${plain(wrapDeg(thetaDeg), 1)}° the flat face is up ${flat} mm and the knife edge ${knife} mm.`;
}
export function lineSentence(s: Settings): string {
  if (s.lineMm === 0) return '';
  const d = discOf(s);
  if (d.riseAngle === undefined) return NO_LIFT;
  if (s.tip === 'flat') return `The flat face still lifts ${fig(toMm(d.lift), 2)} mm in ${plain(toDeg(d.riseAngle), 0)}°: moving its line does not change its motion.`;
  return `The ${TIP_NAME[s.tip]} now lifts ${fig(toMm(d.lift), 2)} mm and takes ${plain(toDeg(d.riseAngle), 0)}° to rise.`;
}

// Numbers shown in More.
export function circleFigures(s: Settings): readonly (readonly [string, string])[] {
  const d = discOf(s);
  return [
    ['Base circle radius', mmText(d.baseRadius)],
    ...(d.primeRadius === undefined ? [] : [['Prime circle radius', mmText(d.primeRadius)] as const]),
    ...(d.pitchCurve === undefined ? [] : [['Pitch circle radius, about the disc centre', mmText(d.pitchCurve.radius)] as const]),
    ['Lift', mmText(d.lift)],
  ];
}
export function gapSentence(s: Settings): string {
  const g = discOf(s).pitchGap;
  return g ? `Measured square to the circles, the gap is always ${plain(toMm(g.squareToCircles))} mm. Along a line from the turning centre it is between ${fig(toMm(g.smallestAlongRay), 2)} and ${fig(toMm(g.largestAlongRay), 2)} mm.` : '';
}
/** Where on a flat face the disc touches, over one turn. */
export function touchSentence(s: Settings): string {
  const range = discOf({ ...s, tip: 'flat' }).faceTouchRange!;
  const where = (metres: number) => (Math.abs(toMm(metres)) < 1e-9 ? 'the line itself' : `${plain(Math.abs(toMm(metres)))} mm ${metres < 0 ? 'left' : 'right'} of its line`);
  return `With the line ${s.lineMm === 0 ? 'through the turning centre' : `${Math.abs(s.lineMm)} mm to the ${s.lineMm > 0 ? 'right' : 'left'}`}, the flat face’s touching point runs from ${where(range[0])} to ${where(range[1])}.`;
}
/** The largest gap between a flat face and a knife edge in line, as the model gives it. Empty off centre or for a cam that does not move. */
export function tipGapSentence(s: Settings): string {
  const g = discOf(s).flatKnifeGap;
  return g ? `The largest gap between the flat face and the knife edge is ${fig(toMm(g.gap), 2)} mm, at ${g.theta_rad.map((a) => degText(a, 0)).join(' and again at ')}.` : '';
}
/** The rise, the return and the lift of the follower on the drawing. */
export function riseSentence(s: Settings): string {
  const d = discOf(s);
  if (d.riseAngle === undefined || d.returnAngle === undefined) return NO_LIFT;
  return `The ${TIP_NAME[s.tip]} lifts ${mmText(d.lift)}: it takes ${degText(d.riseAngle)} to rise and ${degText(d.returnAngle)} to return.`;
}
/** Each follower with its line 10 mm to either side of the turning centre, on the disc of `s`. A case the model refuses has no values. */
export const SIDE_HEADERS = ['Follower and line', 'Lift (mm)', 'Lowest at', 'Highest at', 'Rise'] as const;
export function sideRows(s: Settings, tips: readonly Tip[] = TIPS): readonly (readonly string[])[] {
  return tips.flatMap((tip) => LINE_CHOICES.filter((c) => c.mm !== 0).map((c) => {
    const name = `${TIP_NAME[tip].charAt(0).toUpperCase()}${TIP_NAME[tip].slice(1)}, ${c.text}`;
    const r = solve(inputOf({ ...s, tip, lineMm: c.mm })), d = r.status === 'valid' ? r.data : undefined;
    if (d?.lowestAngle === undefined || d.highestAngle === undefined || d.riseAngle === undefined || d.lift === undefined) return [name, '—', '—', '—', '—'];
    return [name, fig(toMm(d.lift), 2), degText(d.lowestAngle), degText(d.highestAngle), degText(d.riseAngle)];
  }));
}
/** Heights of the three followers every 30 degrees and at the lowest and highest positions of the chosen one. A follower that would lose the cam has no value. */
export interface TableRow { readonly thetaDeg: number; readonly note: '' | 'lowest' | 'highest'; readonly values: readonly (number | null)[] }
export function tableRows(s: Settings, tips: readonly Tip[] = TIPS): readonly TableRow[] {
  const possible = tips.map((tip) => solve(inputOf({ ...s, tip })).status === 'valid');
  const events = eventAngles(discOf(s));
  const angles = [...Array.from({ length: 13 }, (_, i) => 30 * i), ...events.map((e) => e.deg).filter((deg) => Math.abs(deg / 30 - Math.round(deg / 30)) > 1e-6)].sort((a, b) => a - b);
  return angles.map((thetaDeg) => ({
    thetaDeg,
    note: events.find((e) => Math.min(wrapDeg(e.deg - thetaDeg), wrapDeg(thetaDeg - e.deg)) < 1e-6)?.kind ?? '',
    values: tips.map((tip, i) => (possible[i] ? liftAt({ ...s, tip }, thetaDeg) : null)),
  }));
}

// The displacement diagram (s against the cam angle). The points are model queries; the shared plot draws them.
export const curve = (s: Settings, stepDeg = 1): readonly (readonly [deg: number, mm: number])[] =>
  Array.from({ length: Math.round(360 / stepDeg) + 1 }, (_, i) => [i * stepDeg, liftAt(s, i * stepDeg)] as const);
/** The top of the diagram: fixed at 25 mm for the activities, and the next 5 mm above the lift for typed sizes. */
export const diagramTop = (s: Settings, typed: boolean): number => (typed ? Math.max(5, 5 * Math.ceil(toMm(discOf(s).lift) / 5 - 1e-9)) : 25);
/** The rise and the return as stretches of the diagram. A stretch that crosses 0° is drawn in two parts. */
export function bands(d: DiscCamData): readonly { readonly kind: 'rise' | 'return'; readonly fromDeg: number; readonly toDeg: number }[] {
  const [low, high] = [d.lowestAngle, d.highestAngle];
  if (low === undefined || high === undefined) return [];
  const span = (kind: 'rise' | 'return', from: number, to: number) => {
    const a = wrapDeg(toDeg(from)), b = wrapDeg(toDeg(to));
    return a < b ? [{ kind, fromDeg: a, toDeg: b }] : [{ kind, fromDeg: a, toDeg: 360 }, ...(b > 1e-9 ? [{ kind, fromDeg: 0, toDeg: b }] : [])];
  };
  return [...span('rise', low, high), ...span('return', high, low)];
}

/** The rise and the return as shaded stretches of the shared plot, from the floor to the top of the diagram, each named once. */
export function bandAreas(d: DiscCamData, top: number): PlotArea[] {
  const named = new Set<string>();
  return bands(d).map(({ kind, fromDeg, toDeg: end }): PlotArea => {
    const first = !named.has(kind);
    named.add(kind);
    // The plot fills the two sides of a level in two colours: the rise is drawn up from 0, the return down from the top.
    const level = kind === 'rise' ? 0 : top, edge = kind === 'rise' ? top : 0;
    return { points: [[fromDeg, edge], [end, edge]] as const, level, ...(first ? (kind === 'rise' ? { above: 'rise' } : { below: 'return' }) : {}) };
  });
}

// The cam drawing, in millimetres with the turning centre at the origin and y upward.
export const CURVES = [
  { key: 'profile', name: 'Cam profile', line: 'thick', says: 'The cam’s own edge, the curve the follower touches.' },
  { key: 'base', name: 'Base circle', line: 'thin', says: 'The smallest circle about the turning centre that fits inside the cam.' },
  { key: 'prime', name: 'Prime circle', line: 'short-dash', says: 'The smallest circle about the turning centre that touches the pitch curve.' },
  { key: 'pitch', name: 'Pitch curve', line: 'dash-dot', says: 'The path of the trace point around the cam, drawn as if the cam stood still and the follower went round it.' },
] as const;
export type CurveKey = (typeof CURVES)[number]['key'];

export interface Drawing {
  /** The disc's edge, which is the cam profile. */
  readonly profile: { readonly centreMm: Vec; readonly radiusMm: number };
  readonly base: { readonly centreMm: Vec; readonly radiusMm: number };
  readonly prime?: { readonly centreMm: Vec; readonly radiusMm: number };
  readonly pitch?: { readonly centreMm: Vec; readonly radiusMm: number };
  readonly traceMm: Vec;
  readonly contactMm: Vec;
  readonly rollerMm?: number;
  /** Flat face: the two ends of the drawn face. Its length is a drawing choice; the model assumes the face is wide enough. */
  readonly faceMm?: readonly [Vec, Vec];
  /** The line the follower slides along. */
  readonly lineXMm: number;
  /** The guide's lower and upper ends, above the highest the follower reaches. */
  readonly guideMm: readonly [number, number];
  /** The top of the follower's rod: the rod keeps one length as it moves. */
  readonly rodTopMm: number;
  /** A mark on the rim of the disc that turns with it, for the hand to hold. */
  readonly handleMm: Vec;
}
const rod = 14; // drawing choice: the clear length between the highest trace point and the guide
export function drawing(s: Settings, thetaDeg: number): Drawing {
  const d = discOf(s), p = positionAt(s, thetaDeg);
  const mm = (v: Vec): Vec => [toMm(v[0]), toMm(v[1])];
  const centre = mm(p.discCentre), trace = mm(p.tracePoint), origin: Vec = [0, 0];
  const bottom = toMm(d.highestHeight) + (s.tip === 'roller' ? s.rollerMm : 0) + rod / 2;
  const half = s.offCentreMm + Math.abs(s.lineMm) + 6;
  return {
    profile: { centreMm: centre, radiusMm: s.discMm },
    base: { centreMm: origin, radiusMm: toMm(d.baseRadius) },
    ...(d.primeRadius === undefined ? {} : { prime: { centreMm: origin, radiusMm: toMm(d.primeRadius) } }),
    ...(d.pitchCurve === undefined ? {} : { pitch: { centreMm: centre, radiusMm: toMm(d.pitchCurve.radius) } }),
    traceMm: trace, contactMm: mm(p.contactPoint), lineXMm: s.lineMm,
    ...(s.tip === 'roller' ? { rollerMm: s.rollerMm } : {}),
    ...(s.tip === 'flat' ? { faceMm: [[s.lineMm - half, trace[1]], [s.lineMm + half, trace[1]]] as const } : {}),
    guideMm: [bottom, bottom + rod],
    rodTopMm: bottom + rod + 2 + toMm(p.displacement),
    handleMm: [centre[0] + s.discMm * Math.cos(thetaDeg * DEG), centre[1] + s.discMm * Math.sin(thetaDeg * DEG)],
  };
}
/** A box that holds the drawing at every cam angle, so that the scale stays the same while the cam turns. */
export function frame(s: Settings): { readonly left: number; readonly right: number; readonly bottom: number; readonly top: number } {
  // The pitch curve of a roller reaches one roller radius beyond the disc, so it is inside the box too.
  const swept = s.discMm + s.offCentreMm + (s.tip === 'roller' ? s.rollerMm : 0), top = drawing(s, 0).guideMm[1] + toMm(discOf(s).lift) + 6, half = s.offCentreMm + Math.abs(s.lineMm) + 6;
  const side = Math.max(swept, s.tip === 'flat' ? Math.abs(s.lineMm) + half : Math.abs(s.lineMm) + s.rollerMm) + 6;
  return { left: -side, right: side, bottom: -swept - 6, top };
}
/** The followers this cam and line can carry without losing contact. */
export const possibleTips = (s: Settings): readonly Tip[] => TIPS.filter((tip) => solve(inputOf({ ...s, tip })).status === 'valid');
/** Why these settings cannot be drawn, in the model's words; empty when they can. */
export function why(s: Settings): string {
  const r = solve(inputOf(s));
  return r.status === 'valid' ? '' : (r.diagnostics[0]?.message ?? r.status);
}
/** A round length for the scale bar, about a quarter of the stage's width or less. */
export function scaleBarMm(widthMm: number): number {
  const target = widthMm / 4, power = 10 ** Math.floor(Math.log10(target));
  return [5, 2, 1].map((k) => k * power).find((x) => x <= target)!;
}
/** The side and size of an offset line, for the label beside the follower. */
export function lineLabelText(s: Settings): string {
  const label = discOf(s).lineLabel;
  return label.kind === 'in-line' ? 'in line' : `${plain(toMm(label.size_m))} mm to the ${label.side}`;
}

/** What a reader who cannot see the drawing is told about it. */
export function stageText(s: Settings, thetaDeg: number): string {
  const line = discOf(s).lineLabel;
  const where = line.kind === 'in-line' ? 'in line' : `offset ${plain(toMm(line.size_m))} mm to the ${line.side}`;
  return `Disc cam turned ${plain(thetaDeg, 1)}°. The ${TIP_NAME[s.tip]} follower, ${where}, is ${fig(liftAt(s, thetaDeg), 2)} mm above its lowest position.`;
}
