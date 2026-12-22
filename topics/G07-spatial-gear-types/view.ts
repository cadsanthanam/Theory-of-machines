// G07 view: turns the model's SI results into millimetres, degrees and rev/min for the flat drawings, and into the sentences of the Experiment.
// Every gear quantity comes from model.ts; this file scales, places, rounds and words. Lengths of a drawing are in mm with y up.
import { parseNumber } from '../../src/shared/learning/grade';
import { DEG, RPM } from '../../src/shared/learning/authoring';
import type { Vec } from '../../src/shared/kinematics/arrows';
import type { Diagnostic, Outcome } from '../../src/shared/scientific-run';
import { classifyAxes, solveBevel, solveHelical, solveWorm } from './model';
import type { AxesData, BevelData, HelicalData, Vec3, WormData } from './model';

export type Box = 'helical' | 'bevel' | 'worm';
export interface Helical { readonly moduleMm: number; readonly z1: number; readonly z2: number; readonly distance: number; readonly rpm: number }
export interface Bevel { readonly z1: number; readonly z2: number; readonly sigma: number; readonly rpm: number }
export interface Worm { readonly starts: number; readonly z: number; readonly moduleMm: number; readonly q: number; readonly rpm: number }
export interface Cases { readonly helical: Helical; readonly bevel: Bevel; readonly worm: Worm }
export const START: Cases = { helical: { moduleMm: 3, z1: 22, z2: 55, distance: 120, rpm: 1100 }, bevel: { z1: 20, z2: 48, sigma: 90, rpm: 720 }, worm: { starts: 3, z: 54, moduleMm: 5, q: 10, rpm: 1440 } };
export const MODULES = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10] as const;
/** The counters run at this fraction of real speed. */
export const SLOW = 1 / 50;

/** A rounded number with a true minus sign, and never "−0.0". */
export function fig(x: number, decimals: number): string {
  const s = Math.abs(x).toFixed(decimals);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
const mm = (metres: number) => 1000 * metres, deg = (rad: number) => rad / DEG;
export const rpmOf = (omega_rad_s: number): number => omega_rad_s / RPM;
const textMm = (metres: number) => fig(mm(metres), 2) + ' mm', textDeg = (rad: number) => fig(deg(rad), 2) + '°', textRpm = (w: number) => fig(rpmOf(w), 1) + ' rev/min';

const solveH = (s: Helical) => solveHelical({ normalModule_m: s.moduleMm / 1000, z1: s.z1, z2: s.z2, centreDistance_m: s.distance / 1000, omega1_rad_s: s.rpm * RPM });
const solveB = (s: Bevel) => solveBevel({ shaftAngle_rad: s.sigma * DEG, z1: s.z1, z2: s.z2, omega1_rad_s: s.rpm * RPM });
const solveW = (s: Worm) => solveWorm({ wormStarts: s.starts, wheelTeeth: s.z, omegaWorm_rad_s: s.rpm * RPM, axialModule_m: s.moduleMm / 1000, wormPitchDiameter_m: (s.q * s.moduleMm) / 1000 });
/** The data of a case that is known to be valid. Throws otherwise, so a bad constant fails a test and never reaches a learner. */
function must<T>(r: Outcome<T>): T { if (r.status !== 'valid') throw new Error('G07 view: ' + (r.diagnostics[0]?.message ?? r.status)); return r.data; }
export const helicalOf = (s: Helical): HelicalData => must(solveH(s));
export const bevelOf = (s: Bevel): BevelData => must(solveB(s));
export const wormOf = (s: Worm): Required<WormData> => must(solveW(s)) as Required<WormData>;

// ---------------------------------------------------------------- the shaft layouts
/** Two shafts in space: x to the right, y away from the reader, z up, in mm. `from` and `to` say which part of each centre line carries the drawn shaft. */
export interface Shaft { readonly point: Vec3; readonly direction: Vec3; readonly from: number; readonly to: number }
export type Layout = readonly [Shaft, Shaft];
const along = (d: Vec3, angleDeg: number, tiltDeg: number): Vec3 => [d[0] * Math.cos(angleDeg * DEG), Math.sin(angleDeg * DEG) * Math.cos(tiltDeg * DEG), Math.sin(angleDeg * DEG) * Math.sin(tiltDeg * DEG)];
const X: Vec3 = [1, 0, 0], Y: Vec3 = [0, 1, 0], Z: Vec3 = [0, 0, 1];
export const LAYOUTS = {
  E1: [{ point: [0, 0, 0], direction: X, from: -150, to: 120 }, { point: [0, 90, 120], direction: X, from: -90, to: 170 }],
  E2: [{ point: [0, 0, 0], direction: X, from: -160, to: 160 }, { point: [0, 0, 140], direction: Y, from: -110, to: 110 }],
  E3: [{ point: [0, 0, 0], direction: X, from: 60, to: 210 }, { point: [0, 0, 0], direction: along(X, 60, 40), from: 60, to: 210 }],
  T1: [{ point: [0, 0, 0], direction: X, from: 50, to: 200 }, { point: [0, 0, 0], direction: along(X, 105, 50), from: 50, to: 190 }],
  T2: [{ point: [0, 0, 0], direction: Z, from: -120, to: 120 }, { point: [130, 0, 0], direction: Y, from: -100, to: 100 }],
  T3: [{ point: [0, 0, 0], direction: Z, from: -100, to: 100 }, { point: [60, 80, 250], direction: Z, from: -100, to: 100 }],
} as const satisfies Readonly<Record<string, Layout>>;
export type LayoutId = keyof typeof LAYOUTS;
export const axesOf = (l: Layout): AxesData => { const axis = ({ point: [x, y, z], direction }: Shaft) => ({ point_m: [x / 1000, y / 1000, z / 1000] as const, direction }); return must(classifyAxes({ axis1: axis(l[0]), axis2: axis(l[1]) })); };
const KINDS = ['parallel', 'intersecting', 'skew'] as const;
export const LIE_OPTIONS = ['They are parallel', 'Their centre lines meet at a point', 'They cross without meeting'] as const;
export const FAMILY_OPTIONS = ['Spur or helical gears', 'Bevel gears', 'Worm and wheel, or crossed helical gears'] as const;
/** The place of the right answer in both lists of options. */
export const kindOf = (l: Layout): number => KINDS.indexOf(axesOf(l).classification);
/** What a wrong choice overlooks. The same replies serve the Experiment and the questions. */
export const LIE_REPLIES: readonly string[] = ['parallel shafts point the same way in every view. Compare the two directions again.', 'if the centre lines met, the meeting point would show at the same distance across in both views. Compare the views.', 'shafts that cross point in different directions, and one passes clear of the other. Check both things in the two views.'];
export const FAMILY_REPLIES: readonly string[] = ['their pitch surfaces are cylinders that roll side by side. This works only when the shafts are parallel.', 'their pitch cones share one point. This works only when the two centre lines meet at that point.', 'these gears are for shafts that cross without meeting. Look at how these two shafts lie.'];
export interface Verdict { readonly right: boolean; readonly text: string }
export function checkFamily(l: Layout, lie: number | null, family: number | null): Verdict {
  if (lie === null || family === null) return { right: false, text: 'Answer both questions, then check.' };
  const k = kindOf(l), d = axesOf(l);
  if (lie !== k) return { right: false, text: `Not yet. Look at how the shafts lie: ${LIE_REPLIES[lie]}` };
  if (family !== k) return { right: false, text: `Not yet. You read the shafts correctly. About ${FAMILY_OPTIONS[family]!.toLowerCase()}: ${FAMILY_REPLIES[family]}` };
  const how = k === 0 ? `The shafts are parallel and ${textMm(d.shaftDistance_m)} apart, so two cylinders can roll on each other` : k === 1 ? `The centre lines meet at ${fig(deg(d.angleBetweenLines_rad), 0)}°, so two cones with a common point can roll on each other` : `The shafts cross at ${fig(deg(d.angleBetweenLines_rad), 0)}° and stay ${textMm(d.shaftDistance_m)} apart, so neither cylinders side by side nor cones with a common point fit`;
  return { right: true, text: `Right. ${how}. ${FAMILY_OPTIONS[k]} suit this layout.` };
}
export interface Drawn { readonly name: string; readonly a: Vec; readonly b: Vec; /** Ends of the centre line. */ readonly c: Vec; readonly d: Vec; readonly endOn: boolean }
/** The two shafts in one flat view: "top" looks down along z, "front" looks along y. */
export function project(l: Layout, view: 'top' | 'front'): readonly Drawn[] {
  const flat = ([x, y, z]: Vec3): Vec => [x, view === 'top' ? y : z];
  return l.map(({ point: p, direction: u, from, to }, i) => {
    const n = Math.hypot(...u), on = (t: number) => flat([p[0] + (u[0] * t) / n, p[1] + (u[1] * t) / n, p[2] + (u[2] * t) / n]), [ax, ay] = on(from), [bx, by] = on(to);
    return { name: String(i + 1), a: [ax, ay], b: [bx, by], c: on(Math.min(from, 0) - 25), d: on(to + 25), endOn: Math.hypot(bx - ax, by - ay) < 1e-6 };
  });
}

// ---------------------------------------------------------------- typed values
export type Texts = Readonly<Record<string, string>>;
export const textsOf = (s: object): Texts => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, String(v)]));
export interface Control { readonly key: string; readonly label: string; readonly unit?: string; readonly min: number; readonly max: number; readonly step: number }
const TEETH = { min: 12, max: 100, step: 1 }, SPEED = { key: 'rpm', label: 'Input speed', unit: 'rev/min', min: 0, max: 3000, step: 10 };
/** Centre distances of a helical pair from straight teeth to a helix angle of 45°, rounded inward to half a millimetre. */
export function distanceRange(s: Pick<Helical, 'moduleMm' | 'z1' | 'z2'>): { readonly min: number; readonly max: number; readonly least: number; readonly most: number } {
  const d = must(solveHelical({ normalModule_m: s.moduleMm / 1000, z1: s.z1, z2: s.z2, helixAngle_rad: 0 })), least = mm(d.smallestCentreDistance_m), most = mm(d.centreDistanceAt45Degrees_m);
  return { least, most, min: Math.ceil(least * 2 - 1e-9) / 2, max: Math.floor(most * 2 + 1e-9) / 2 };
}
/** The widest shaft angle of the control: a multiple of 5°, at most 120°, that keeps both cone angles below 90°. */
export function widestAngle(z1: number, z2: number): number {
  const limit = deg(must(solveBevel({ shaftAngle_rad: Math.PI / 2, z1, z2 })).largestShaftAngle_rad);
  return Math.min(120, 5 * (Math.ceil(limit / 5 - 1e-9) - 1));
}
export function controlsOf(box: Box, good: Cases): readonly Control[] {
  if (box === 'helical') return [{ key: 'z1', label: 'Teeth on the driver, z1', ...TEETH }, { key: 'z2', label: 'Teeth on the driven gear, z2', ...TEETH }, { key: 'distance', label: 'Centre distance, a', unit: 'mm', ...pick(distanceRange(good.helical)), step: 0.5 }, SPEED];
  if (box === 'bevel') return [{ key: 'z1', label: 'Teeth on the driver, z1', ...TEETH }, { key: 'z2', label: 'Teeth on the driven gear, z2', ...TEETH }, { key: 'sigma', label: 'Shaft angle, Σ', unit: 'degrees', min: 60, max: widestAngle(good.bevel.z1, good.bevel.z2), step: 5 }, SPEED];
  return [{ key: 'starts', label: 'Starts on the worm', min: 1, max: 6, step: 1 }, { key: 'z', label: 'Teeth on the wheel', min: 20, max: 100, step: 1 }, { key: 'moduleMm', label: 'Axial module', unit: 'mm', min: 2, max: 10, step: 1 }, { key: 'q', label: 'Pitch diameter of the worm, in modules', min: 8, max: 20, step: 1 }, { ...SPEED, label: 'Speed of the worm' }];
}
const pick = ({ min, max }: { min: number; max: number }) => ({ min, max });
/** One change that makes a refused set of values work: the button text and the value it types. */
export interface Fix { readonly key: string; readonly value: string; readonly text: string }
export interface Reading<S> { readonly settings: S | null; readonly errors: Readonly<Record<string, string>>; readonly message: string; readonly fix: Fix | null }
const COUNTS: Readonly<Record<string, readonly [string, string]>> = { z1: ['Enter the number of teeth.', 'teeth'], z2: ['Enter the number of teeth.', 'teeth'], z: ['Enter the number of teeth.', 'teeth'], starts: ['Enter the number of starts.', 'starts'] };
const ASK: Readonly<Record<string, readonly [string, string]>> = { distance: ['Enter the distance as a number.', 'mm'], sigma: ['Enter the angle as a number.', '°'], moduleMm: ['Enter the module as a number.', 'mm'], q: ['Enter a number.', 'modules'], rpm: ['Enter the speed as a number.', 'rev/min'], ...COUNTS };
/** Reads the typed values. Either there are settings the model accepts, or there are messages and the caller keeps the previous case. */
export function read<B extends Box>(box: B, texts: Texts, good: Cases): Reading<Cases[B]> {
  const v: Record<string, number> = {}, errors: Record<string, string> = {};
  for (const [key, text] of Object.entries(texts)) v[key] = parseNumber(text) ?? NaN;
  const s = v as unknown as Cases[B], r: Outcome<unknown> = box === 'helical' ? solveH(s as Helical) : box === 'bevel' ? solveB(s as Bevel) : solveW(s as Worm);
  const field: Readonly<Record<string, string>> = { wormStarts: 'starts', wheelTeeth: 'z' }, whole = r.diagnostics.filter((d: Diagnostic) => d.code.endsWith('-not-integer'));
  for (const d of whole) { const key = d.fields[0]!; errors[field[key] ?? key] = d.message; }
  for (const { key, min, max } of controlsOf(box, good)) {
    if (errors[key]) continue;
    const [ask, unit] = ASK[key]!, x = v[key]!;
    if (Number.isNaN(x)) errors[key] = ask;
    else if (key !== 'distance' && (x < min || (key === 'sigma' ? x > 120 : x > max))) errors[key] = `Use from ${min} to ${key === 'sigma' ? 120 : max}${unit === '°' ? '' : ' '}${unit}.`;
  }
  const refused = (message: string, fix: Fix | null = null): Reading<Cases[B]> => ({ settings: null, errors, message, fix });
  if (Object.keys(errors).length) return refused('');
  if (box === 'helical') {
    const now = s as Helical, { min, max, most } = distanceRange(now);
    if (r.status === 'valid' && now.distance <= most * (1 + 1e-12)) return { settings: s, errors, message: helicalOf(now).classification === 'spur-limit' ? 'At this centre distance the teeth are straight: this is a spur pair.' : '', fix: null };
    const same = must(solveHelical({ normalModule_m: now.moduleMm / 1000, z1: now.z1, z2: now.z2, helixAngle_rad: helicalOf(good.helical).helixAngle_rad })), near = Math.min(max, Math.max(min, Math.round(mm(same.centreDistance_m) * 2) / 2));
    return refused(r.status === 'valid' ? `At more than ${fig(Math.floor(most * 100 + 1e-7) / 100, 2)} mm the helix angle would be larger than 45°, which this page does not show.` : r.diagnostics[0]!.message, { key: 'distance', value: String(near), text: `Set the centre distance to ${near} mm` });
  }
  if (r.status !== 'valid') { const to = widestAngle((s as Bevel).z1, (s as Bevel).z2); return refused(r.diagnostics[0]!.message, box === 'bevel' ? { key: 'sigma', value: String(to), text: `Set the shaft angle to ${to}°` } : null); }
  const b = s as Bevel, mitre = box === 'bevel' && b.z1 === b.z2 && b.sigma === 90;
  return { settings: s, errors, message: mitre ? 'Equal bevel gears on shafts at 90° are called mitre gears. Both cone angles are 45°.' : '', fix: null };
}

// ---------------------------------------------------------------- figures and sentences
type Rows = readonly (readonly [string, string])[];
export interface Shown { readonly figures: Rows; readonly sizes: Rows; readonly run: string; /** Size of ω2/ω1. */ readonly ratio: number }
const REST = 'The input is at rest, so the output is at rest too.';
export function shown(box: Box, c: Cases): Shown {
  if (box === 'helical') {
    const s = c.helical, d = helicalOf(s), out = textRpm(Math.abs(d.omega2_rad_s!));
    return { ratio: Math.abs(d.omega2OverOmega1),
      figures: [['ω2/ω1 (driven over driver)', fig(d.omega2OverOmega1, 4)], ['Output speed', out + (s.rpm ? ', the opposite way' : '')], ['Helix angle, β', textDeg(d.helixAngle_rad)]],
      sizes: [['Transverse module, mt', fig(mm(d.transverseModule_m), 3) + ' mm'], ['Pitch diameter of the driver, d1', textMm(d.pitchDiameter1_m)], ['Pitch diameter of the driven gear, d2', textMm(d.pitchDiameter2_m)], ['Axial pitch', typeof d.axialPitch_m === 'number' ? textMm(d.axialPitch_m) : 'Not defined. ' + d.axialPitch_m.reason], ['Smallest centre distance (straight teeth)', textMm(d.smallestCentreDistance_m)]],
      run: s.rpm ? `The driver turns at ${fig(s.rpm, 1)} rev/min. The driven gear turns the opposite way at ${out}.` : REST };
  }
  if (box === 'bevel') {
    const s = c.bevel, d = bevelOf(s), out = textRpm(d.omega2Magnitude_rad_s!);
    return { ratio: d.omega2OverOmega1Magnitude,
      figures: [['Size of ω2/ω1 (driven over driver)', fig(d.omega2OverOmega1Magnitude, 4)], ['Output speed', out], ['Pitch cone angles, γ1 and γ2', `${textDeg(d.pitchConeAngle1_rad)} and ${textDeg(d.pitchConeAngle2_rad)}`]],
      sizes: [['Shaft angle, Σ', fig(s.sigma, 2) + '°'], s.z1 === s.z2 ? ['Shaft angle at which a gear would become flat', 'None below 180°'] : ['The larger gear becomes flat at a shaft angle of', textDeg(d.largestShaftAngle_rad)]],
      run: s.rpm ? `The driver turns at ${fig(s.rpm, 1)} rev/min. The driven gear turns at ${out}.` : REST };
  }
  const s = c.worm, d = wormOf(s), out = textRpm(d.omegaWheelMagnitude_rad_s);
  return { ratio: d.omegaWheelOverOmegaWormMagnitude,
    figures: [['Size of ω2/ω1 (wheel over worm)', fig(d.omegaWheelOverOmegaWormMagnitude, 4)], ['Output speed', out], ['Lead angle, λ', textDeg(d.leadAngle_rad)]],
    sizes: [['Axial pitch', textMm(d.axialPitch_m)], ['Lead', textMm(d.lead_m)], ['Pitch diameter of the worm', fig(s.q * s.moduleMm, 2) + ' mm'], ['Pitch diameter of the wheel', textMm(d.wheelPitchDiameter_m)], ['Centre distance', textMm(d.centreDistance_m)]],
    run: s.rpm ? `The worm turns at ${fig(s.rpm, 1)} rev/min. The wheel turns at ${out}.` : REST };
}
export type Guess = 'rises' | 'falls' | 'stays';
export const GUESSES: readonly (readonly [Guess, string])[] = [['rises', 'It rises'], ['falls', 'It falls'], ['stays', 'It stays the same']];
/** The change that each guess is about, and the control that makes it. */
export const TRY: Readonly<Record<Box, { readonly key: string; readonly ask: string; readonly then: string }>> = {
  helical: { key: 'distance', ask: 'My guess: you move the shafts farther apart. What happens to the output speed?', then: 'Now move the shafts apart with the centre distance. Each new distance is a new pair of gears with the same tooth counts, cut to fit.' },
  bevel: { key: 'sigma', ask: 'My guess: you open the angle between the shafts. What happens to the output speed?', then: 'Now open the shaft angle. Each new angle is a new pair of cones with the same tooth counts.' },
  worm: { key: 'q', ask: 'My guess: you make the worm twice as thick. What happens to the output speed?', then: 'Now make the worm thicker, from 10 to 20 modules. Each new worm gets a wheel cut to fit it, with the same number of teeth.' },
};
const GUESSED: Record<Guess, string> = { rises: 'rise', falls: 'fall', stays: 'stay the same' };
/** What a change of one input did, in words, with the guess when it was about this input. */
export function changeSentence(box: Box, from: Cases, to: Cases, guess: Guess | null): string {
  const a = from[box] as unknown as Record<string, number>, b = to[box] as unknown as Record<string, number>, changed = Object.keys(b).filter((k) => a[k] !== b[k]), key = changed[0];
  if (!key || key === 'rpm') return '';
  const was = shown(box, from), is = shown(box, to);
  // After a refused entry the learner may have changed more than one value. A reason for one change would then be false.
  if (changed.length > 1) return `More than one value changed. The size of ω2/ω1 ${is.ratio === was.ratio ? `is still ${fig(is.ratio, 4)}, because the ratio of the counts is the same` : `changed from ${fig(was.ratio, 4)} to ${fig(is.ratio, 4)}, because the counts changed`}.`;
  const angle = `from ${was.figures[2]![1]} to ${is.figures[2]![1]}`, opening = guess && key === TRY[box].key ? `You guessed that the output speed would ${GUESSED[guess]}. It stayed the same. ` : '';
  if (key === 'distance') return `${opening}The helix angle changed ${angle}, and both pitch circles changed size in the same proportion. The tooth counts are the same, so ω2/ω1 is the same.`;
  if (key === 'sigma') return `${opening}The two cone angles changed ${angle}. The tooth counts are the same, so ω2/ω1 is the same.`;
  if (key === 'q') return `${opening}The lead angle changed ${angle}, because the same lead now goes round a worm of another thickness. The starts and the wheel teeth are the same, so ω2/ω1 is the same.`;
  if (key === 'moduleMm') return 'The sizes changed with the module. ω2/ω1 did not change, because it depends on counts only.';
  if (key === 'starts') return `Each turn of the worm now moves ${b.starts} ${b.starts === 1 ? 'tooth' : 'teeth'} of the wheel. The size of ω2/ω1 is ${b.starts}/${b.z} = ${fig(is.ratio, 4)}.`;
  return `The size of ω2/ω1 changed from ${fig(was.ratio, 4)} to ${fig(is.ratio, 4)}, because the number of teeth changed.`;
}
export const turnsText = (turns: number): string => fig(turns, 2) + ' turns';

// ---------------------------------------------------------------- drawings
/** The part of the line through p with direction u that lies inside a rectangle, or null. */
export function clip(p: Vec, u: Vec, x0: number, y0: number, x1: number, y1: number): readonly [Vec, Vec] | null {
  let lo = -Infinity, hi = Infinity;
  for (const [at, step, a, b] of [[p[0], u[0], x0, x1], [p[1], u[1], y0, y1]] as const) {
    if (Math.abs(step) < 1e-12) { if (at < a || at > b) return null; continue; }
    const s = (a - at) / step, t = (b - at) / step; lo = Math.max(lo, Math.min(s, t)); hi = Math.min(hi, Math.max(s, t));
  }
  return hi - lo > 1e-9 ? [[p[0] + u[0] * lo, p[1] + u[1] * lo], [p[0] + u[0] * hi, p[1] + u[1] * hi]] : null;
}
/** A helical pair: both pitch circles seen along the shafts, and a strip of each pitch cylinder unrolled flat with its tooth lines. */
export function drawHelical(s: Helical) {
  const d = helicalOf(s), beta = d.helixAngle_rad, r1 = mm(d.pitchDiameter1_m) / 2, r2 = mm(d.pitchDiameter2_m) / 2, grow = mm(d.centreDistanceAt45Degrees_m) / s.distance;
  const pitch = Math.PI * mm(d.transverseModule_m), normalPitch = Math.PI * s.moduleMm, width = 3 * Math.SQRT2 * normalPitch, height = 12 * s.moduleMm;
  // Unrolled from outside with the shaft upright, a right-hand tooth line rises to the right. The driver is drawn right-handed, so the driven gear is left-handed.
  const lines = (hand: 1 | -1) => Array.from({ length: 41 }, (_, k) => clip([width / 2 + (k - 20) * pitch, height / 2], [hand * Math.sin(beta), Math.cos(beta)], 0, 0, width, height)).filter((l) => l !== null);
  return { r1, r2, distance: s.distance, frame: { left: -r1 * grow, right: (s.distance + r2) * grow, radius: Math.max(r1, r2) * grow }, strip: { width, height, beta, pitch, normalPitch, driver: lines(1), driven: lines(-1) } };
}
/** Length of the common edge of the two cones in the drawing. A bevel pair has no module here, so only its angles and proportions are true. */
export const CONE = 100;
/** A bevel pair cut by the plane that holds both shafts. Shaft 1 points to the right and the cones meet at the origin. */
export function drawBevel(s: Bevel) {
  const d = bevelOf(s), g1 = d.pitchConeAngle1_rad, g2 = d.pitchConeAngle2_rad, sigma = s.sigma * DEG, at = (angle: number, r = CONE): Vec => [r * Math.cos(angle), r * Math.sin(angle)];
  return { g1, g2, sigma, at, cone1: [at(0, 0), at(g1), at(-g1)] as const, cone2: [at(0, 0), at(g1), at(sigma + g2)] as const, r1: CONE * Math.sin(g1), r2: CONE * Math.sin(g2) };
}
/** A worm and wheel: the view along the wheel's shaft, and one turn of the worm's pitch cylinder unrolled flat. The worm is drawn right-handed. */
export function drawWorm(s: Worm) {
  const d = wormOf(s), wheel = mm(d.wheelPitchDiameter_m) / 2, r = (s.q * s.moduleMm) / 2, a = mm(d.centreDistance_m), pitch = mm(d.axialPitch_m), lead = mm(d.lead_m), length = 8 * pitch, round = 2 * Math.PI * r;
  // The near half of one thread line: seen from the side, a helix is a cosine curve that moves half a lead along the worm.
  const thread = (k: number): readonly Vec[] => Array.from({ length: 41 }, (_, i): Vec => { const t = (Math.PI * i) / 40; return [k * pitch + lead * (t / (2 * Math.PI) - 0.25), a + r * Math.cos(t)]; }).filter(([x]) => Math.abs(x) <= length / 2);
  const reach = Math.ceil(length / 2 / pitch + s.starts), all = Array.from({ length: 2 * reach + 1 }, (_, i) => i - reach);
  return {
    wheel, r, a, length, lead, round, leadAngle: d.leadAngle_rad, tallest: wheel + 20 * s.moduleMm, // the frame leaves room for the thickest worm
    threads: all.map((k) => ({ first: ((k % s.starts) + s.starts) % s.starts === 0, points: thread(k) })).filter((t) => t.points.length > 1),
    unrolled: all.map((k) => ({ first: k % s.starts === 0, line: clip([0, k * pitch], [round, lead], 0, 0, round, lead) })).flatMap((t) => (t.line ? [{ first: t.first, line: t.line }] : [])),
    widest: 20 * s.moduleMm * Math.PI,
  };
}
