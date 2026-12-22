// G01 view: turns the model's SI results into millimetres, degrees and rev/min for the drawing, and into the sentences of the Experiment.
// Every gear quantity comes from model.ts; this file scales, places, rounds and words. Lengths are shown to 0.01 mm and speeds to 0.1 rev/min.
import { drivenDrawAngleRad, gearOutline } from '../../src/shared/gears/toothOutline';
import { parseNumber } from '../../src/shared/learning/grade';
import { DEG, RPM } from '../../src/shared/learning/authoring';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { selectPair, solvePair } from './model';
import type { Mesh, PairData } from './model';

export interface Settings { readonly moduleMm: number; readonly z1: number; readonly z2: number; readonly mesh: Mesh; readonly rpm: number; readonly phiDeg: number }
export const START: Settings = { moduleMm: 4, z1: 18, z2: 45, mesh: 'external', rpm: 750, phiDeg: 20 };
export const MODULES = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10] as const;
export const PRESSURE_ANGLES = [14.5, 20, 25] as const;
export const RANGE = { z1: { min: 12, max: 60, step: 1 }, z2: { min: 12, max: 120, step: 1 }, rpm: { min: -1500, max: 1500, step: 50 } } as const;
/** The animation runs at this fraction of real speed, so that the teeth can be followed. */
export const SLOW = 1 / 50;

/** A rounded number with a true minus sign, and never "−0.0". */
export function fig(x: number, decimals: number): string {
  const s = Math.abs(x).toFixed(decimals);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
export const way = (x: number): string => (x > 0 ? 'anticlockwise' : x < 0 ? 'clockwise' : 'at rest');
export const rpmOf = (omega_rad_s: number): number => omega_rad_s / RPM;

export const inputOf = (s: Settings) => ({ module_m: s.moduleMm / 1000, z1: s.z1, z2: s.z2, mesh: s.mesh, pressureAngle_rad: s.phiDeg * DEG, omega1_rad_s: s.rpm * RPM });
/** The model's data for settings that are known to be valid. Throws otherwise, so a bad constant fails a test and never reaches a learner. */
export function pairOf(s: Settings): PairData {
  const r = solvePair(inputOf(s));
  if (r.status !== 'valid') throw new Error('G01 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
}

export type Texts = Readonly<{ z1: string; z2: string; rpm: string }>;
export const textsOf = (s: Settings): Texts => ({ z1: String(s.z1), z2: String(s.z2), rpm: String(s.rpm) });
export interface Reading { readonly settings: Settings | null; readonly errors: Partial<Record<keyof Texts, string>>; readonly message: string }
/** Reads the typed values. Either there are settings the model accepts, or there is a message and the caller keeps the previous pair. */
export function read(texts: Texts, rest: Omit<Settings, keyof Texts>): Reading {
  const errors: Partial<Record<keyof Texts, string>> = {}, z1 = parseNumber(texts.z1), z2 = parseNumber(texts.z2), rpm = parseNumber(texts.rpm);
  const r = solvePair(inputOf({ ...rest, z1: z1 ?? NaN, z2: z2 ?? NaN, rpm: rpm ?? NaN }));
  for (const key of ['z1', 'z2'] as const) {
    const z = key === 'z1' ? z1 : z2, { min, max } = RANGE[key], said = r.diagnostics.find((d) => d.code === `${key}-not-finite` || d.code === `${key}-not-integer`);
    if (said) errors[key] = said.message;
    else if (z! < min || z! > max) errors[key] = `Use from ${min} to ${max} teeth.`;
  }
  if (rpm === null) errors.rpm = 'Enter the speed as a number.';
  else if (rpm < RANGE.rpm.min || rpm > RANGE.rpm.max) errors.rpm = 'Use from −1500 to 1500 rev/min.';
  if (Object.keys(errors).length) return { settings: null, errors, message: '' };
  if (r.status !== 'valid') return { settings: null, errors, message: r.diagnostics[0]!.message };
  return { settings: { ...rest, z1: z1!, z2: z2!, rpm: rpm! }, errors, message: r.diagnostics[0]?.message ?? '' };
}

// The drawing. Gear 1 is at the origin and the pitch point is on +x, so an external gear 2 is on the right and a ring's centre is on the left.
export const RATIO = 0.6; // height of the stage over its width
export function layout(s: Settings, d: PairData) {
  const mm = (x: number) => x * 1000, ring = s.mesh === 'internal', a = mm(d.centreDistance_m);
  const one = { pitchMm: mm(d.pitchRadius1_m), baseMm: mm(d.baseRadius1_m), tipMm: mm(d.tipRadius1_m), rootMm: mm(d.rootRadius1_m) }, two = { pitchMm: mm(d.pitchRadius2_m), baseMm: mm(d.baseRadius2_m), tipMm: mm(d.tipRadius2_m), rootMm: mm(d.rootRadius2_m) };
  const outline = (z: number, c: typeof one, isRing: boolean) => gearOutline({ teeth: z, baseRadiusMm: c.baseMm, pitchRadiusMm: c.pitchMm, tipRadiusMm: c.tipMm, rootRadiusMm: c.rootMm, ring: isRing });
  const rimMm = two.rootMm + 2.5 * s.moduleMm, reach = ring ? rimMm : two.tipMm, c2: Vec = [ring ? -a : a, 0];
  const left = Math.min(-one.tipMm, c2[0] - reach), right = Math.max(one.tipMm, c2[0] + reach), radius = Math.max(one.tipMm, reach);
  return {
    gear1: { ...one, outlineMm: outline(s.z1, one, false), centreMm: [0, 0] as Vec },
    gear2: { ...two, outlineMm: outline(s.z2, two, ring), centreMm: c2, ...(ring ? { rimMm } : {}) },
    pitchPointMm: [one.pitchMm, 0] as Vec, left, right, radius,
    /** Stage width that just holds the picture, with room below for the centre distance. */
    needMm: Math.max((right - left) * 1.08, (2 * radius) / (RATIO - 0.16)),
  };
}
export type Layout = ReturnType<typeof layout>;
/** Keeps the scale while the picture fits and is not tiny, so that a bigger gear looks bigger. Otherwise it changes the scale. */
export const nextFrame = (current: number, need: number): number => (need <= current && need >= 0.45 * current ? current : need * 1.3);
/** A round length for the scale bar, between about a tenth and a quarter of the stage. */
export function scaleBarMm(width: number): number {
  const target = width / 5, power = 10 ** Math.floor(Math.log10(target));
  return [5, 2, 1].map((k) => k * power).find((x) => x <= target)!;
}
/** Drawing angles of the two gears after they have turned by these amounts. The turning of gear 2 comes from the model's speed. */
export const drawAngles = (s: Settings, turned1: number, turned2: number) => [turned1, drivenDrawAngleRad(0, s.z1, s.z2, s.mesh) + turned2] as const;

export const sizeFigures = (s: Settings, d: PairData): readonly (readonly [string, string])[] => [
  ['Pitch diameter of the driver, d1', fig(2000 * d.pitchRadius1_m, 2) + ' mm'],
  ['Pitch diameter of the driven gear, d2', fig(2000 * d.pitchRadius2_m, 2) + ' mm'],
  ['Circular pitch, p', fig(1000 * d.circularPitch_m, 2) + ' mm'],
  [`Base pitch, pb, at ${s.phiDeg}°`, fig(1000 * d.basePitch_m, 2) + ' mm'],
  ['Centre distance, a', fig(1000 * d.centreDistance_m, 2) + ' mm'],
];
export const speedFigures = (d: PairData): readonly (readonly [string, string])[] => [
  ['ω2/ω1 (driven over driver)', fig(d.omega2OverOmega1, 3)],
  ['Gear ratio (larger over smaller)', fig(d.gearRatio, 3)],
  ['Driven speed (anticlockwise positive)', fig(rpmOf(d.omega2_rad_s), 1) + ' rev/min'],
  ['Centre distance', fig(1000 * d.centreDistance_m, 2) + ' mm'],
  ['Pitch-line speed', fig(d.pitchLineSpeed_m_s, 2) + ' m/s'],
];

/** Teeth for each inch of pitch diameter: a conversion of the module, shown only as extra information. */
export const diametralPitch = (moduleMm: number): number => 25.4 / moduleMm;

export const CIRCLES = [
  { key: 'pitchCircles', name: 'Pitch circles', says: 'The pitch circles touch at P, the pitch point. The gears move like two cylinders of these sizes that roll without slipping.' },
  { key: 'baseCircles', name: 'Base circles', says: 'The curve of a tooth side begins at the base circle, which is always inside the pitch circle. On a gear with many teeth the base circle lies below the bottoms of the spaces, so only the outer part of the curve is used.' },
  { key: 'tipCircles', name: 'Tip circles', says: 'The tip circle runs along the tops of the teeth. It is also called the addendum circle.' },
  { key: 'rootCircles', name: 'Root circles', says: 'The root circle runs along the bottoms of the spaces. It is also called the dedendum circle.' },
] as const;
export type CircleKey = (typeof CIRCLES)[number]['key'];
/** On a ring the teeth point inward, so tip and root swap sides. */
export const RING_NOTE = 'The teeth of the ring point inward, so its tip circle is inside its pitch circle and its root circle is outside.';
export const PICTURE_NOTE = 'This picture does not check whether teeth foul each other, or whether some teeth are always in contact. It is a model of the two pitch circles.';

export type Speeder = 'driver' | 'driven' | 'same';
export type Direction = 'same way' | 'opposite way';
export const faster = (d: PairData): Speeder => { const e = Math.abs(d.omega2OverOmega1); return e > 1 ? 'driven' : e < 1 ? 'driver' : 'same'; };
export const direction = (d: PairData): Direction => (d.omega2OverOmega1 < 0 ? 'opposite way' : 'same way');
const FASTER: Record<Speeder, string> = { driver: 'the driver turns faster', driven: 'the driven gear turns faster', same: 'both turn equally fast' };
/** What the run shows, in words. */
export function runSentence(s: Settings, d: PairData): string {
  if (s.rpm === 0) return 'The driver is at rest, so the driven gear is at rest too. The sizes stay the same.';
  return `The driver turns ${way(s.rpm)} at ${fig(Math.abs(s.rpm), 1)} rev/min. The driven gear turns ${way(d.omega2_rad_s)} at ${fig(Math.abs(rpmOf(d.omega2_rad_s)), 1)} rev/min.`;
}
export const guessSentence = (d: PairData, g: { faster: Speeder | null; way: Direction | null }): string =>
  !g.faster || !g.way || d.omega2_rad_s === 0 ? '' // at rest the run shows neither answer
    : `You guessed that ${FASTER[g.faster]} and the driven gear turns the ${g.way}. The run shows that ${FASTER[faster(d)]} and the driven gear turns the ${direction(d)}.`;
/** Whole teeth of a gear that have passed the pitch point after it has turned by this angle. */
export const teethPassed = (turned: number, z: number): number => Math.floor((Math.abs(turned) / (2 * Math.PI)) * z + 1e-9);
export const turnsText = (turned: number): string => fig(Math.abs(turned) / (2 * Math.PI), 2) + ' turns';

/** What a change of the inputs did, in one sentence. */
export function changeSentence(from: Settings, to: Settings): string {
  // Several inputs differ when a wrong entry was on the page while another input was changed.
  if ((['moduleMm', 'phiDeg', 'mesh', 'z1', 'z2'] as const).filter((k) => from[k] !== to[k]).length > 1) return 'More than one input has changed since the last picture, so compare the new sizes with care.';
  if (from.moduleMm !== to.moduleMm) return 'Every circle and the centre distance changed in the same proportion as the module. ω2/ω1 did not change: the tooth counts are the same.';
  if (from.phiDeg !== to.phiDeg) return 'The base circles, the base pitch and the slope of the tooth sides changed. The pitch circles and ω2/ω1 stayed the same.';
  if (from.mesh !== to.mesh) return to.mesh === 'internal' ? 'Gear 2 is now a ring with its teeth inside. The shafts are closer together.' : 'Both gears now have their teeth outside. The shafts are farther apart.';
  if (from.z1 !== to.z1 || from.z2 !== to.z2) return `The ${from.z1 !== to.z1 ? 'driver' : 'driven gear'} changed size, because the teeth stayed the same size and their number changed. The centre distance changed too.`;
  return '';
}

/** Design tasks. The module, the centre distance and the size of ω2/ω1 are given; the learner picks the tooth counts. All are external pairs. */
export const TASKS = [
  { moduleMm: 3, distanceMm: 120, driver: 1, driven: 3 },
  { moduleMm: 5, distanceMm: 150, driver: 2, driven: 3 },
  { moduleMm: 4, distanceMm: 125, driver: 2, driven: 5 },
] as const;
export type Task = (typeof TASKS)[number];
export const taskText = (t: Task): string => `Module ${t.moduleMm} mm, external pair. The shafts must be ${t.distanceMm} mm apart, and the driven gear must turn ${t.driver} revolution${t.driver === 1 ? '' : 's'} for every ${t.driven} of the driver.`;
export const answerOf = (t: Task) => selectPair({ module_m: t.moduleMm / 1000, centreDistance_m: t.distanceMm / 1000, targetOmega2OverOmega1Magnitude: t.driver / t.driven, mesh: 'external' });
export interface Verdict { readonly right: boolean; readonly text: string }
export function checkChoice(t: Task, s: Settings): Verdict {
  const d = pairOf(s), a = 1000 * d.centreDistance_m, found = answerOf(t), sizeOk = Math.abs(a - t.distanceMm) < 1e-6;
  if (found.status === 'valid' && found.data.z1 === s.z1 && found.data.z2 === s.z2) return { right: true, text: `Right. ${s.z1} and ${s.z2} teeth give ${fig(a, 2)} mm, and ω2/ω1 = −${s.z1}/${s.z2} = ${fig(d.omega2OverOmega1, 3)}.` };
  const ratioOk = Math.abs(Math.abs(d.omega2OverOmega1) - t.driver / t.driven) < 1e-9;
  const why = [sizeOk ? `The centre distance is right.` : `The shafts are ${fig(a, 2)} mm apart, not ${t.distanceMm} mm.`, ratioOk ? 'The ratio is right.' : `The driven gear turns ${fig(Math.abs(d.omega2OverOmega1), 3)} of a revolution for one of the driver, not ${fig(t.driver / t.driven, 3)}.`];
  return { right: false, text: `Not yet. ${why.join(' ')}` };
}
/** The nearest centre distance, in whole millimetres, that has an answer with the task's module and ratio. */
export function nearestDistance(t: Task): number {
  for (let k = 0; k < 500; k++) for (const mm of [t.distanceMm + k, t.distanceMm - k]) if (mm > 0 && answerOf({ ...t, distanceMm: mm } as unknown as Task).status === 'valid') return mm;
  throw new Error('G01 view: no centre distance found');
}
export function checkNone(t: Task): Verdict {
  if (answerOf(t).status === 'valid') return { right: false, text: 'Not yet. A pair does exist. First find the sum z1 + z2 from the centre distance, then share it in the given ratio.' };
  return { right: true, text: `Right. No pair of whole tooth counts fits ${t.distanceMm} mm with this module. Try ${nearestDistance(t)} mm or another module.` };
}
