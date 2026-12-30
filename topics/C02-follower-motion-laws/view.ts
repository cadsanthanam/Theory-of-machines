// C02 view: turns the model's SI results into millimetres, degrees and rev/min for the diagram and the sentences of the Experiment.
// Every motion quantity comes from model.ts; this file converts, orders, rounds and words. Rates are shown to three significant figures.
import { DEG } from '../../src/shared/learning/authoring';
import { parseNumber } from '../../src/shared/learning/grade';
import chapterCam from './assets/chapter-cam.json';
import { camSpeedFromRpm, law, LAWS, prepare, query, SHAPE_FACTORS, solve } from './model';
import type { Join, LawKey, MotionData, MotionInput, MotionPosition, Program } from './model';

/** The motion on the page, in the units of the controls. The wait at the bottom is what is left of the turn. */
export interface Settings { readonly liftMm: number; readonly riseDeg: number; readonly topDeg: number; readonly returnDeg: number; readonly riseLaw: LawKey; readonly returnLaw: LawKey; readonly rpm: number }
export const START: Settings = { liftMm: 20, riseDeg: 120, topDeg: 60, returnDeg: 90, riseLaw: 'simple-harmonic', returnLaw: 'simple-harmonic', rpm: 200 };
export const bottomDeg = (s: Settings): number => 360 - s.riseDeg - s.topDeg - s.returnDeg;

/** The four laws of the experiment, in its order. The fifth is offered only where the program is changed. */
export const EXPERIMENT_LAWS = LAWS.slice(0, 4);
export const LAW_NAME: Record<LawKey, string> = { 'uniform-velocity': 'uniform velocity', 'simple-harmonic': 'simple harmonic', 'uniform-acceleration': 'uniform acceleration and retardation', cycloidal: 'cycloidal', 'polynomial-345': '3-4-5 polynomial' };
export const FIFTH_LAW_CHOICE = '3-4-5 polynomial (met again in Cam design constraints)';

/** A rounded number with a true minus sign, and never "−0.0". */
export function fig(x: number, decimals: number): string {
  const s = Math.abs(x).toFixed(decimals);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
/** Without noughts after the decimal point. */
export const plain = (x: number, decimals = 2): string => fig(x, decimals).replace(/\.0+$|(\.\d*?)0+$/, '$1');
/** So many significant figures, written out in full: 0.200, 9.87, 12.6, 790, 5760. */
export function sig(x: number, digits: number): string {
  const rounded = Number(Math.abs(x).toPrecision(digits));
  if (rounded < 1e-9) return '0';
  return (x < 0 ? '−' : '') + rounded.toFixed(Math.max(0, digits - 1 - Math.floor(Math.log10(rounded) + 1e-9)));
}
export const sig3 = (x: number): string => sig(x, 3);
export const wrapDeg = (deg: number): number => ((deg % 360) + 360) % 360;

export const inputOf = (s: Settings): MotionInput => ({
  lift: s.liftMm / 1000, riseAngle: s.riseDeg * DEG, topDwell: s.topDeg * DEG, returnAngle: s.returnDeg * DEG, bottomDwell: bottomDeg(s) * DEG,
  riseLaw: s.riseLaw, returnLaw: s.returnLaw, camSpeed: camSpeedFromRpm(s.rpm),
});
/** The model's answers for settings known to be valid. Throws otherwise, so a bad constant fails a test and never reaches a learner. */
export function motionOf(s: Settings): MotionData {
  const r = solve(inputOf(s));
  if (r.status !== 'valid' && r.status !== 'event-limited') throw new Error('C02 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as MotionData;
}
export function programOf(s: Settings): Program {
  const r = prepare(inputOf(s));
  if (!r.ok) throw new Error('C02 view: ' + r.diagnostics[0]!.message);
  return r.program;
}
export function positionAt(s: Settings, thetaDeg: number): MotionPosition {
  const theta = thetaDeg === 360 ? 2 * Math.PI : wrapDeg(thetaDeg) * DEG, r = query(inputOf(s), theta);
  if (r.status !== 'valid' && r.status !== 'event-limited') throw new Error('C02 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as MotionPosition;
}
export const joinDeg = (j: Join): number => wrapDeg(j.angle / DEG);
const joinNear = (d: MotionData, thetaDeg: number, within = 1e-6) => d.joins.find((j) => Math.min(wrapDeg(joinDeg(j) - thetaDeg), wrapDeg(thetaDeg - joinDeg(j))) <= within);

// Typed values ("Change the program"). The learner's fields are narrower than the model's domain, so the sentences are the learner's.
export type Texts = Readonly<{ lift: string; rise: string; top: string; back: string; rpm: string }>;
export const textsOf = (s: Settings): Texts => ({ lift: String(s.liftMm), rise: String(s.riseDeg), top: String(s.topDeg), back: String(s.returnDeg), rpm: String(s.rpm) });
export const RANGE = { lift: { min: 5, max: 50 }, rise: { min: 10, max: 340 }, top: { min: 0, max: 340 }, back: { min: 10, max: 340 }, rpm: { min: 10, max: 1000 } } as const;
const SAYS: Record<keyof Texts, string> = {
  lift: 'The lift must be a whole number of millimetres from 5 to 50.', rise: 'The angle of the rise must be a whole number of degrees from 10 to 340.',
  top: 'The wait at the top must be a whole number of degrees.', back: 'The angle of the return must be a whole number of degrees from 10 to 340.',
  rpm: 'The cam speed must be a whole number of rev/min from 10 to 1000.',
};
export interface Reading { readonly settings: Settings | null; readonly errors: Partial<Record<keyof Texts, string>>; readonly message: string }
/** The cam speed may be typed in rev/min or in rad/s (SSOT section 4). It is held in rev/min. */
export type SpeedUnit = 'rev/min' | 'rad/s';
/** The text of the speed field in one unit. */
export const speedText = (rpm: number, unit: SpeedUnit): string => (unit === 'rad/s' ? fig(camSpeedFromRpm(rpm), 1) : plain(rpm, 1));
/** The same speed said in the other unit, for the line under the field. */
export const otherSpeed = (rpm: number, unit: SpeedUnit): string => (unit === 'rad/s' ? `${plain(rpm, 1)} rev/min` : `${fig(camSpeedFromRpm(rpm), 2)} rad/s`);
// The same span of speeds as the whole rev/min from 10 to 1000, written to one decimal of a rad/s.
const RAD_S = { min: 1.1, max: 104.7 } as const;
const SAYS_RAD_S = `The cam speed must be from ${RAD_S.min} to ${RAD_S.max} rad/s, to one decimal place.`;
export function read(texts: Texts, laws: Pick<Settings, 'riseLaw' | 'returnLaw'> & { readonly rpm?: number }, unit: SpeedUnit = 'rev/min'): Reading {
  const errors: Partial<Record<keyof Texts, string>> = {}, v: Partial<Record<keyof Texts, number>> = {};
  for (const key of Object.keys(RANGE) as (keyof Texts)[]) {
    const x = parseNumber(texts[key]), { min, max } = RANGE[key];
    // A speed field that still shows the present speed keeps it exactly, so that rounding never changes the motion.
    if (key === 'rpm' && laws.rpm !== undefined && texts.rpm === speedText(laws.rpm, unit)) v.rpm = laws.rpm;
    else if (key === 'rpm' && unit === 'rad/s') {
      if (x === null) errors.rpm = 'Enter a number.';
      else if (x < RAD_S.min || x > RAD_S.max || Math.abs(10 * x - Math.round(10 * x)) > 1e-9) errors.rpm = SAYS_RAD_S;
      else v.rpm = x / camSpeedFromRpm(1);
    } else if (x === null) errors[key] = 'Enter a number.';
    else if (key === 'top' && x < 0) errors[key] = 'The wait at the top cannot be less than 0°.';
    else if (!Number.isInteger(x) || x < min || x > max) errors[key] = SAYS[key];
    else v[key] = x;
  }
  if (Object.keys(errors).length) return { settings: null, errors, message: '' };
  const settings: Settings = { liftMm: v.lift!, riseDeg: v.rise!, topDeg: v.top!, returnDeg: v.back!, rpm: v.rpm!, riseLaw: laws.riseLaw, returnLaw: laws.returnLaw };
  if (bottomDeg(settings) < 0) return { settings: null, errors, message: 'There is no room left for the wait at the bottom. Make the other three parts shorter.' };
  return { settings, errors, message: '' };
}

// Activities.
export type ActivityKey = 'read' | 'laws' | 'jumps';
export interface Activity { readonly key: ActivityKey; readonly name: string; readonly instruction: string; readonly startDeg: number; readonly quantity: Quantity; readonly guess?: string }
export type Quantity = 's' | 'v' | 'a' | 'j';
export const ACTIVITIES: readonly Activity[] = [
  { key: 'read', name: 'Read the diagram', instruction: 'Turn the cam and follow the dot along the diagram.', startDeg: 0, quantity: 's' },
  { key: 'laws', name: 'Same lift, four laws', instruction: 'Choose a law for the rise, then press Show velocity.', startDeg: 0, quantity: 's', guess: 'Which law will need the least acceleration?' },
  { key: 'jumps', name: 'Find the jumps', instruction: 'Step the cam through the start of the rise and watch the acceleration.', startDeg: 350, quantity: 'a', guess: 'Will the cycloidal law jump?' },
];
export const NEXT_QUANTITY: Record<'s' | 'v' | 'a', { readonly to: 's' | 'v' | 'a'; readonly label: string }> = { s: { to: 'v', label: 'Show velocity' }, v: { to: 'a', label: 'Show acceleration' }, a: { to: 's', label: 'Show displacement' } };
export const done = {
  read: (turnedDeg: number): boolean => turnedDeg >= 360 - 1e-9,
  /** `shown` holds the laws whose velocity or acceleration has been on the screen. */
  laws: (shown: ReadonlySet<LawKey>): boolean => shown.size >= 3,
  /** `stepped` holds the laws for which the cursor has been stepped onto the start of the rise. */
  jumps: (stepped: ReadonlySet<LawKey>): boolean => stepped.size >= 2,
};
export const SPEEDS = { turnSeconds: 6, arrowDeg: 5, pageDeg: 30, stepDeg: 1, snapDeg: 0.5 } as const;
/** How much slower than the real cam the screen runs. */
export const slowedText = (s: Settings): string => `Slowed down ${plain(SPEEDS.turnSeconds / motionOf(s).turnTime, 1)} times`;
/** A key, step or play move from one cam angle: it stops on a join that it would pass. */
export function stepTo(s: Settings, fromDeg: number, byDeg: number): number {
  let best = Math.abs(byDeg);
  for (const j of motionOf(s).joins) {
    const ahead = wrapDeg(byDeg >= 0 ? joinDeg(j) - fromDeg : fromDeg - joinDeg(j));
    if (ahead > 1e-6 && ahead < best - 1e-9) best = ahead;
  }
  const to = wrapDeg(fromDeg + Math.sign(byDeg) * best), on = joinNear(motionOf(s), to);
  return on ? joinDeg(on) : to;
}
export function snap(s: Settings, deg: number): number {
  const on = joinNear(motionOf(s), deg, SPEEDS.snapDeg);
  return on ? joinDeg(on) : wrapDeg(deg);
}

// The sentences of the activities.
const SEGMENT_NAME = { rise: 'Rise', topDwell: 'Dwell', return: 'Return', bottomDwell: 'Dwell' } as const;
export const segmentBands = (s: Settings) => motionOf(s).segments.map((g) => ({ name: SEGMENT_NAME[g.kind], fromDeg: g.start / DEG, toDeg: g.end / DEG }));
const stroke = (s: Settings, which: 'rise' | 'return') => motionOf(s).strokePeaks.find((p) => p.stroke === which)!;
export function readSentence(s: Settings): string {
  const d = motionOf(s), angle = (kind: string) => d.segments.find((g) => g.kind === kind)?.beta;
  const top = angle('topDwell'), bottom = angle('bottomDwell'), deg = (x: number) => plain(x / DEG, 1) + '°';
  return `The follower rises ${s.liftMm} mm in the first ${deg(angle('rise')!)}, ${top === undefined ? 'comes' : `waits for ${deg(top)}, comes`} back in ${deg(angle('return')!)}${bottom === undefined ? '' : ` and waits again for ${deg(bottom)}`}.`;
}
export function timesSentence(s: Settings): string {
  const d = motionOf(s), time = (kind: string) => d.segments.find((g) => g.kind === kind)?.duration;
  const top = time('topDwell'), bottom = time('bottomDwell'), sec = (x: number) => sig3(x) + ' s';
  const parts = [`the rise takes ${sec(time('rise')!)}`, ...(top === undefined ? [] : [`the wait ${sec(top)}`]), `the return ${sec(time('return')!)}`, ...(bottom === undefined ? [] : [`the last wait ${sec(bottom)}`])];
  return `At ${plain(s.rpm, 1)} rev/min ${parts.join(', ').replace(/, ([^,]*)$/, ' and $1')}; one turn takes ${sec(d.turnTime)}.`;
}
/** The line under the program's fields: the wait left over, and the cam speed in the other unit. */
export const bottomSentence = (s: Settings): string => `Wait at the bottom: ${bottomDeg(s)}° (what is left of the turn). Cam speed ${sig3(inputOf(s).camSpeed)} rad/s.`;
/** The cam angles where the parts of the turn end, with the time of each. */
export function partTimes(s: Settings): { readonly angles: readonly string[]; readonly seconds: readonly string[] } {
  const d = motionOf(s), ends = [0, s.riseDeg, s.riseDeg + s.topDeg, s.riseDeg + s.topDeg + s.returnDeg];
  return { angles: [...ends, 360].map((a) => plain(a) + '°'), seconds: [...ends.map((a) => (a === 0 ? '0' : sig3(positionAt(s, a).time))), sig3(d.turnTime)] };
}
const acceleratesAtOnce = (j: Join) => j.class === 'velocity-step' || j.class === 'acceleration-step';
/** What choosing a law for the rise shows. The words about "the four" hold for the four laws of the experiment on one rise. What happens
    where the rise meets its neighbours is read from the joins, because it depends on the waits and on the return. */
export function lawSentence(s: Settings): string {
  const d = motionOf(s), rise = stroke(s, 'rise'), first = d.joins.find((j) => joinDeg(j) === 0)!;
  const ends = d.joins.filter((j) => joinDeg(j) === 0 || Math.abs(joinDeg(j) - s.riseDeg) < 1e-6).filter(acceleratesAtOnce);
  const jumpsSomewhere = ends.length === 0 ? '' : ends.length === 2 ? 'at both ends of the rise' : joinDeg(ends[0]!) === 0 ? 'as the rise starts' : 'as the rise ends';
  switch (s.riseLaw) {
    case 'uniform-velocity': return `The smallest peak speed of the four, ${sig3(rise.velocity)} m/s, but the velocity jumps at both ends of the rise, so the acceleration there is not a finite number.`;
    case 'simple-harmonic': return first.class === 'acceleration-step'
      ? `A peak speed of ${sig3(rise.velocity)} m/s, and the acceleration jumps straight to ${sig3(first.after.a)} m/s² as the rise starts.`
      : `A peak speed of ${sig3(rise.velocity)} m/s. The acceleration does not jump as the rise starts here, because the return before it ends at the same ${sig3(first.after.a)} m/s².`;
    case 'uniform-acceleration': return `The lowest peak acceleration of the four, ${sig3(rise.acceleration)} m/s², but it flips from plus to minus half way up.`;
    case 'cycloidal': return jumpsSomewhere
      ? `No jump in velocity or acceleration inside the rise, and the largest peak acceleration of the four, ${sig3(rise.acceleration)} m/s². Here the acceleration still jumps ${jumpsSomewhere}, because the neighbouring return starts or ends with a value that is not zero.`
      : `No jump in velocity or acceleration anywhere on the rise, and it pays for that with the largest peak acceleration of the four, ${sig3(rise.acceleration)} m/s².`;
    case 'polynomial-345': return `A peak speed of ${sig3(rise.velocity)} m/s and a peak acceleration of ${sig3(rise.acceleration)} m/s², ${jumpsSomewhere ? `and the acceleration jumps ${jumpsSomewhere}` : 'with no jump in velocity or acceleration on the rise'}.`;
  }
}
/** What happens at the start of the rise, where the third activity stops. */
export function jumpSentence(s: Settings): string {
  const j = motionOf(s).joins.find((x) => joinDeg(x) === 0)!;
  const change = (from: number, to: number) => `from ${sig3(from)} to ${sig3(to)}`;
  if (j.class === 'velocity-step') return `The velocity goes ${change(j.before.v, j.after.v)} m/s in no time at all, so the acceleration here is not a finite number.`;
  if (j.class === 'acceleration-step') return `The acceleration goes ${change(j.before.a, j.after.a)} m/s² in no time at all, so the jerk here is not a finite number.`;
  if (j.class === 'jerk-step') return `Velocity and acceleration both carry on smoothly, so neither jumps. Only the jerk jumps, by ${sig3(j.steps.j)} m/s³, and it is still a number.`;
  return 'The motion joins smoothly here.';
}
/** The sentence for the cursor: at a join, what happens there; in a wait, where the follower rests. Empty on a stroke. */
export function stateSentence(s: Settings, thetaDeg: number): string {
  const p = positionAt(s, thetaDeg), at = p.atJoin;
  if (at?.class === 'velocity-step') return `The velocity jumps from ${sig3(at.before.v)} to ${sig3(at.after.v)} m/s here. The acceleration is not a finite number at this instant.`;
  if (at?.class === 'acceleration-step') return `The acceleration jumps from ${sig3(at.before.a)} to ${sig3(at.after.a)} m/s² here. The jerk is not a finite number at this instant.`;
  if (at?.class === 'jerk-step') return `Velocity and acceleration carry on smoothly here. The jerk jumps by ${sig3(at.steps.j)} m/s³, and it is still a finite number.`;
  if (at?.class === 'smooth') return 'The motion joins smoothly here.';
  return p.segment === 'topDwell' || p.segment === 'bottomDwell' ? `The follower is at rest, ${fig(1000 * p.displacement.valueSI!, 2)} mm above its lowest position.` : '';
}
export function tile(s: Settings, thetaDeg: number, q: Quantity): { readonly text: string; readonly value: number | null } {
  const p = positionAt(s, thetaDeg);
  const n = q === 's' ? p.displacement : q === 'v' ? p.velocity : q === 'a' ? p.acceleration : p.jerk;
  if (n.status !== 'valid') return { text: `Not defined here: the ${n.reason.includes('velocity') ? 'velocity' : 'acceleration'} jumps`, value: null };
  const value = shown(q, n.valueSI);
  return { text: (q === 's' ? fig(value, 2) : sig3(value)) + ' ' + UNIT[q], value };
}

// The motion diagram: one quantity at a time against the cam angle. No line is drawn across a join.
export const UNIT: Record<Quantity, string> = { s: 'mm', v: 'm/s', a: 'm/s²', j: 'm/s³' };
export const QUANTITY_NAME: Record<Quantity, string> = { s: 'Displacement', v: 'Velocity', a: 'Acceleration', j: 'Jerk' };
/** Metres to millimetres for the displacement; the rates stay in SI. */
const shown = (q: Quantity, valueSI: number): number => (q === 's' ? 1000 * valueSI : valueSI);
const sideValue = (s: Settings, j: Join, side: 'before' | 'after', q: Quantity): number =>
  shown(q, q === 's' ? positionAt(s, joinDeg(j)).displacement.valueSI! : j[side][q]);
const inside = (s: Settings, thetaDeg: number, q: Quantity): number => tile(s, thetaDeg, q).value!;
export function curve(s: Settings, q: Quantity, stepDeg = 1): readonly (readonly (readonly [deg: number, value: number])[])[] {
  const joins = motionOf(s).joins;
  return joins.map((j, i) => {
    const next = joins[(i + 1) % joins.length]!, from = joinDeg(j), to = i + 1 === joins.length ? 360 : joinDeg(next);
    const angles: number[] = [];
    for (let a = Math.floor(from / stepDeg + 1e-9) * stepDeg + stepDeg; a < to - 1e-6; a += stepDeg) angles.push(a);
    return [[from, sideValue(s, j, 'after', q)] as const, ...angles.map((a) => [a, inside(s, a, q)] as const), [to, sideValue(s, next, 'before', q)] as const];
  });
}
/** The jumps of one quantity: two end values, or a value that is not finite. */
export function jumps(s: Settings, q: Quantity): readonly { readonly deg: number; readonly from: number; readonly to: number; readonly notFinite: boolean }[] {
  if (q === 's') return [];
  return motionOf(s).joins.flatMap((j) => {
    const notFinite = (q === 'a' && j.class === 'velocity-step') || (q === 'j' && (j.class === 'velocity-step' || j.class === 'acceleration-step'));
    const jumpsHere = notFinite || (q === 'v' && j.class === 'velocity-step') || (q === 'a' && j.class === 'acceleration-step') || (q === 'j' && j.class === 'jerk-step');
    return jumpsHere ? [{ deg: joinDeg(j), from: shown(q, j.before[q]), to: shown(q, j.after[q]), notFinite }] : [];
  });
}
/** Where each stroke reaches its largest value; nothing for a value held over the whole stroke. */
export function peaks(s: Settings, q: 'v' | 'a' | 'j'): readonly { readonly deg: number; readonly size: number }[] {
  const at = { v: ['velocity', 'velocityAt'], a: ['acceleration', 'accelerationAt'], j: ['jerk', 'jerkAt'] } as const;
  return motionOf(s).strokePeaks.flatMap((p) => {
    const [size, where] = at[q], w = p[where];
    return w === 'every' ? [] : w.map((theta) => ({ deg: theta / DEG, size: p[size] }));
  });
}
export const FIXED_RANGE: Record<Quantity, readonly [number, number]> = { s: [0, 25], v: [-0.5, 0.5], a: [-20, 20], j: [-1000, 1000] };
/** 1, 2 or 5 times a power of ten, at least as large as the value. */
export function roundUp(x: number): number {
  const power = 10 ** Math.floor(Math.log10(x));
  return [1, 2, 5, 10].map((k) => k * power).find((v) => v >= x * (1 - 1e-9))!;
}
export function range(s: Settings, q: Quantity, typed: boolean): readonly [number, number] {
  if (!typed) return FIXED_RANGE[q];
  if (q === 's') return [0, roundUp(s.liftMm)];
  const largest = Math.max(...curve(s, q, 1).flatMap((piece) => piece.map((p) => Math.abs(p[1]))));
  const top = largest < 1e-12 ? 1 : roundUp(largest);
  return [-top, top];
}

// The table of the program: every 30 degrees, every join twice (before and after) and every angle of a largest value.
export interface TableRow { readonly thetaDeg: number; readonly time: string; readonly side: '' | 'before' | 'after'; readonly cells: readonly string[] }
export function tableRows(s: Settings): readonly TableRow[] {
  const d = motionOf(s);
  const angles = [...Array.from({ length: 12 }, (_, i) => 30 * i), ...d.joins.map(joinDeg), ...(['v', 'a', 'j'] as const).flatMap((q) => peaks(s, q).map((p) => p.deg))];
  const unique = angles.map(wrapDeg).sort((a, b) => a - b).filter((a, i, all) => i === 0 || a - all[i - 1]! > 1e-6);
  return unique.flatMap((thetaDeg): TableRow[] => {
    const p = positionAt(s, thetaDeg), time = sig3(p.time), join = joinNear(d, thetaDeg);
    const cells = (values: readonly number[]) => [fig(values[0]!, 2), ...values.slice(1).map(sig3)];
    if (!join) return [{ thetaDeg, time, side: '' as const, cells: cells((['s', 'v', 'a', 'j'] as const).map((q) => tile(s, thetaDeg, q).value!)) }];
    return (['before', 'after'] as const).map((side) => ({ thetaDeg, time, side, cells: cells((['s', 'v', 'a', 'j'] as const).map((q) => sideValue(s, join, side, q))) }));
  });
}

// The follower beside the diagram. The cam that gives the motion belongs to the next topic, so only the follower is drawn here.
export const CAM_NOTE = 'cam shape: see Translating cam profiles';
export const followerHeightMm = (s: Settings, thetaDeg: number): number => 1000 * positionAt(s, thetaDeg).displacement.valueSI!;

/** One quantity as a single list for the plot, with null where the line must break. */
export const plotPoints = (s: Settings, q: Quantity, stepDeg = 1): readonly (readonly [number, number] | null)[] => curve(s, q, stepDeg).flatMap((piece) => [...piece, null]);
/** The finite jumps as upright pieces joining the two values, for the plot. A jump at 0° is drawn at the left edge. */
export const jumpLines = (s: Settings, q: Quantity): readonly (readonly [number, number] | null)[] =>
  jumps(s, q).filter((j) => !j.notFinite).flatMap((j) => [[j.deg, j.from] as const, [j.deg, j.to] as const, null]);
/** Points to mark: at each finite jump the value on the side that starts there, and where a stroke reaches its largest value. */
export function marks(s: Settings, q: Quantity): readonly (readonly [number, number])[] {
  const ends = jumps(s, q).filter((j) => !j.notFinite).map((j) => [j.deg, j.to] as const);
  const tops = q === 's' ? [] : peaks(s, q).flatMap((p) => { const v = tile(s, p.deg, q).value; return v === null ? [] : [[p.deg, v] as const]; });
  return [...ends, ...tops];
}
const CLASS_WORDS: Record<Join['class'], string> = { 'velocity-step': 'the velocity jumps', 'acceleration-step': 'the acceleration jumps', 'jerk-step': 'only the jerk jumps', smooth: 'smooth' };
export const joinRows = (s: Settings): readonly (readonly [string, string])[] => motionOf(s).joins.map((j) => [plain(joinDeg(j), 1) + '°', CLASS_WORDS[j.class]] as const);
/** The largest values on the rise for each of the four laws of the experiment, as text. A rate that is not finite at the ends says so. */
export function lawRows(s: Settings): readonly (readonly string[])[] {
  return EXPERIMENT_LAWS.map((riseLaw) => {
    const d = motionOf({ ...s, riseLaw }), p = d.strokePeaks.find((x) => x.stroke === 'rise')!;
    // Where on the rise a join of one of these classes lies, in words; empty when there is none.
    const where = (classes: readonly Join['class'][]): string => {
      const on = (deg: number) => d.joins.some((j) => Math.abs(joinDeg(j) - deg) < 1e-6 && classes.includes(j.class));
      const start = on(0), end = on(s.riseDeg), middle = riseLaw === 'uniform-acceleration' && on(s.riseDeg / 2);
      const places = [...(start && end ? ['at the ends'] : start ? ['at the start'] : end ? ['at the end'] : []), ...(middle ? ['half way'] : [])];
      return places.length ? `, not finite ${places.join(' and ')}` : '';
    };
    return [LAW_NAME[riseLaw], sig3(p.velocity), sig3(p.acceleration) + where(['velocity-step']), sig3(p.jerk) + where(['velocity-step', 'acceleration-step'])];
  });
}
/** The parts of a list of plot points that lie on the rise. */
export const onRise = <P extends readonly [number, number] | null>(s: Settings, points: readonly P[]): P[] => points.filter((p) => p === null || p[0] <= s.riseDeg);
/** The dial and follower beside the diagram, said in words. */
export const followerText = (s: Settings, thetaDeg: number, cam = false): string => `Cam turned ${plain(thetaDeg, 1)}°. The follower is ${fig(followerHeightMm(s, thetaDeg), 2)} mm above its lowest position, out of a lift of ${s.liftMm} mm. ${cam ? 'Its roller rests on a fixed drawing of the chapter’s cam, turned to that angle.' : 'The cam’s shape is not drawn here.'}`;

// The chapter's cam, a fixed drawing made from another topic's reference values (assets/README.md). Nothing here computes a profile.
export const CAM = { baseMm: chapterCam.baseMm, rollerMm: chapterCam.rollerMm, primeMm: chapterCam.baseMm + chapterCam.rollerMm } as const;
/** Whether the motion on the page is the one the fixed cam gives. The cam speed does not change a cam's shape. */
export function showsCam(s: Settings): boolean {
  const p = chapterCam.program;
  return s.liftMm === p.liftMm && s.riseDeg === p.riseDeg && s.topDeg === p.topDeg && s.returnDeg === p.returnDeg && s.riseLaw === p.riseLaw && s.returnLaw === p.returnLaw;
}
/** The cam's outline turned anticlockwise through a cam angle, in millimetres from the turning centre, y upward. */
export function camOutline(thetaDeg: number): readonly (readonly [number, number])[] {
  const c = Math.cos(thetaDeg * DEG), n = Math.sin(thetaDeg * DEG);
  return chapterCam.outlineMm.map(([x, y]) => [c * x! - n * y!, n * x! + c * y!] as const);
}

// The values behind activity 2's More: each law's numbers, its curve without units, and the four rises together.
export const FACTOR_HEADERS = ['Law', 'Largest f′', 'Largest f″'] as const;
export const factorRows = (): readonly (readonly string[])[] => EXPERIMENT_LAWS.map((l) => {
  const [first, second] = SHAPE_FACTORS[l];
  // Uniform velocity has no acceleration between its ends, and none that is finite at them.
  return [LAW_NAME[l], plain(first.value), l === 'uniform-velocity' ? '0 between the ends, not finite at them' : plain(second.value)];
});
/** f against u for one law: the fraction of the lift against the fraction of the stroke angle. */
export const unitCurve = (l: LawKey): readonly (readonly [number, number])[] => Array.from({ length: 51 }, (_, i) => [i / 50, law(l, i / 50)[0]] as const);
/** The rise of the program on the page with one law, in millimetres against the cam angle. */
export const riseCurve = (s: Settings, riseLaw: LawKey): readonly (readonly [number, number])[] =>
  Array.from({ length: Math.floor(s.riseDeg / 2) + 1 }, (_, i) => [2 * i, followerHeightMm({ ...s, riseLaw }, 2 * i)] as const);
