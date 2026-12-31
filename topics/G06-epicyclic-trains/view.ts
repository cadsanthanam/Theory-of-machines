// G06 view: turns the model's SI results into millimetres, rev/min and N m for the drawing, and into the sentences of the Experiment.
// Every speed, torque, tooth rule and verdict comes from model.ts, and the circles of a gear from G01's model. This file scales, places, rounds and words.
import type { StageGear } from '../../src/shared/gears/GearStage';
import { meshedDrawAngleRad } from '../../src/shared/gears/meshedAngle';
import { gearOutline } from '../../src/shared/gears/toothOutline';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { DEG, RPM } from '../../src/shared/learning/authoring';
import { parseNumber } from '../../src/shared/learning/grade';
import type { Outcome } from '../../src/shared/scientific-run';
import { ADDENDUM_DEFAULT, DEDENDUM_DEFAULT, baseRadius, centreDistance, pitchRadius, rootRadius, tipRadius } from '../G01-gear-terminology-ratio/model';
import { planetAssembly, ringTeethFor, rowThree, solveEpicyclic, solveTorques, sunDTeethFor } from './model';
import type { Condition, EpicyclicClass, RowOne, SimpleMember, SimpleTrainData, TorqueData, TorqueMember, TwoSunMember, TwoSunTrainData } from './model';

export interface Train { readonly sun: number; readonly planet: number; readonly ring: number; readonly moduleMm: number; readonly planets: number }
export interface Double { readonly a: number; readonly b: number; readonly c: number; readonly d: number; readonly moduleMm: number }
export type Cond<M extends string = SimpleMember> = { readonly kind: 'speed'; readonly member: M; readonly rpm: number } | { readonly kind: 'lock'; readonly member: M; readonly with: M };
/** The chapter train (Gears chapter plan, section 4.3). */
export const START: Train = { sun: 24, planet: 18, ring: 60, moduleMm: 2.5, planets: 3 };
export const DOUBLE: Double = { a: 40, b: 30, c: 25, d: 45, moduleMm: 2 };
export const SUN_TEETH = { min: 12, max: 60, step: 1 } as const;
export const PLANET_TEETH = { min: 12, max: 40, step: 1 } as const;
export const SPEED = { min: -2000, max: 2000, step: 10 } as const;
export const TORQUE = { min: -200, max: 200, step: 5 } as const;
export const MODULES = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10] as const;
export const COUNTS = [2, 3, 4, 5, 6] as const;
/** The animation runs at this fraction of real speed, so that the planets can be followed. */
export const SLOW = 1 / 20;

/** A rounded number with a true minus sign, and never "−0.0". */
export function fig(x: number, decimals: number): string {
  const s = Math.abs(x).toFixed(decimals);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
/** Like fig, but a small value keeps two significant figures, so that a member that turns slowly is never printed as 0.0. Below 1e-9 it is a rounding remainder. */
export function small(x: number, decimals: number): string {
  const a = Math.abs(x);
  return fig(x, a < 1e-9 || a >= 10 ** (1 - decimals) ? decimals : Math.max(decimals, 1 - Math.floor(Math.log10(a))));
}
/** Always with a sign, for speeds in a table. */
export const signed = (x: number, decimals = 1): string => { const s = small(x, decimals); return s.startsWith('−') || Number(s) === 0 ? s : '+' + s; };
export const way = (x: number): string => (x > 0 ? 'anticlockwise' : x < 0 ? 'clockwise' : 'at rest');
export const rpmOf = (omega: number): number => omega / RPM;

const conditions = <M extends string>(cs: readonly Cond<M>[]): Condition<M>[] => cs.map((c) => (c.kind === 'speed' ? { kind: 'speed', member: c.member, omega_rad_s: c.rpm * RPM } : c));
const simpleInput = (t: Train, cs: readonly Cond[]) => ({ layout: 'sun-planet-ring', zSun: t.sun, zPlanet: t.planet, zRing: t.ring, module_m: t.moduleMm / 1000, planetCount: t.planets, constraints: conditions(cs) }) as const;
export const solveTrain = (t: Train, cs: readonly Cond[]): Outcome<SimpleTrainData> => solveEpicyclic(simpleInput(t, cs));
export const solveDouble = (t: Double, cs: readonly Cond<TwoSunMember>[]): Outcome<TwoSunTrainData> => solveEpicyclic({ layout: 'two-sun-compound-planet', zA: t.a, zB: t.b, zC: t.c, zD: t.d, module_m: t.moduleMm / 1000, constraints: conditions(cs) });
export const torquesOf = (t: Train, held: TorqueMember, driven: TorqueMember, rpm: number, torque: number): Outcome<TorqueData> => solveTorques({ ...simpleInput(t, [{ kind: 'speed', member: held, rpm: 0 }, { kind: 'speed', member: driven, rpm }]), torque: { member: driven, torque_N_m: torque } });
/** For cases that are known to be right. Throws otherwise, so a bad constant fails a test and never reaches a learner. */
export function dataOf<T>(r: Outcome<T>): T { if (r.status !== 'valid') throw new Error('G06 view: ' + r.status + ' ' + (r.diagnostics[0]?.code ?? '')); return r.data; }
/** The most planets that can be equally spaced and still clear each other. */
export function bestCount(t: Pick<Train, 'sun' | 'planet' | 'ring'>): number {
  const ask = (planetCounts: number[]) => dataOf(planetAssembly({ layout: 'sun-planet-ring', zSun: t.sun, zPlanet: t.planet, zRing: t.ring, planetCounts })), most = ask([2]).mostPlanetsThatClear, by = ask(Array.from({ length: most - 1 }, (_, i) => i + 2)).assemblyByPlanetCount;
  return Math.max(...Object.keys(by).filter((n) => by[n]!.equallySpaced && by[n]!.neighboursClear).map(Number));
}

// What the learner has typed. The ring follows from the other two unless the learner sets it.
export interface TrainDraft { readonly sun: string; readonly planet: string; readonly ring: string | null; readonly moduleMm: number; readonly planets: number }
export const draftOf = (t: Train): TrainDraft => ({ sun: String(t.sun), planet: String(t.planet), ring: null, moduleMm: t.moduleMm, planets: t.planets });
export type Errors = Readonly<Record<string, string>>;
function teeth(text: string, key: string, range: { min: number; max: number }, errors: Record<string, string>): number {
  const z = parseNumber(text);
  if (z === null) errors[key] = 'Enter the number of teeth.';
  else if (!Number.isInteger(z)) errors[key] = 'A gear has a whole number of teeth.';
  else if (z < range.min || z > range.max) errors[key] = `Use from ${range.min} to ${range.max} teeth.`;
  return z ?? NaN;
}
/** Either there is a train to draw, or there is a message and the caller keeps the previous one. */
export function readTrain(d: TrainDraft): { readonly train: Train | null; readonly errors: Errors; readonly message: string } {
  const errors: Record<string, string> = {}, sun = teeth(d.sun, 'sun', SUN_TEETH, errors), planet = teeth(d.planet, 'planet', PLANET_TEETH, errors), ring = d.ring === null ? ringTeethFor(sun, planet) : teeth(d.ring, 'ring', { min: 24, max: 200 }, errors);
  if (Object.keys(errors).length) return { train: null, errors, message: '' };
  const r = planetAssembly({ layout: 'sun-planet-ring', zSun: sun, zPlanet: planet, zRing: ring, planetCounts: [d.planets] });
  return r.status === 'valid' ? { train: { sun, planet, ring, moduleMm: d.moduleMm, planets: d.planets }, errors, message: '' } : { train: null, errors, message: r.diagnostics[0]!.message };
}
export interface DoubleDraft { readonly a: string; readonly b: string; readonly c: string }
export const doubleDraftOf = (t: Double): DoubleDraft => ({ a: String(t.a), b: String(t.b), c: String(t.c) });
export function readDouble(d: DoubleDraft): { readonly train: Double | null; readonly errors: Errors; readonly message: string } {
  const errors: Record<string, string> = {}, a = teeth(d.a, 'a', SUN_TEETH, errors), b = teeth(d.b, 'b', PLANET_TEETH, errors), c = teeth(d.c, 'c', PLANET_TEETH, errors), z = sunDTeethFor(a, b, c);
  if (Object.keys(errors).length) return { train: null, errors, message: '' };
  return z >= SUN_TEETH.min ? { train: { a, b, c, d: z, moduleMm: DOUBLE.moduleMm }, errors, message: '' } : { train: null, errors, message: `Sun D would need ${fig(z, 0)} teeth. That is too few. Use a smaller planet C.` };
}
export function readNumber(text: string, range: { readonly min: number; readonly max: number }, what: 'speed' | 'torque'): { readonly value: number | null; readonly error?: string } {
  const v = parseNumber(text);
  if (v === null) return { value: null, error: `Enter the ${what} as a number.` };
  return v < range.min || v > range.max ? { value: null, error: `Use from ${fig(range.min, 0)} to ${range.max} ${what === 'speed' ? 'rev/min' : 'N m'}.` } : { value: v };
}

// The drawing. The common centre is at the origin and planet 1 starts at the top.
interface Part { readonly teeth: number; readonly pitchMm: number; readonly tipMm: number; readonly rootMm: number; readonly rimMm?: number; readonly outlineMm: readonly Vec[]; readonly rest: number }
const PRESSURE_ANGLE = 20 * DEG, TOP = Math.PI / 2;
function part(m: number, z: number, rest: number, ring = false): Part {
  const spec = { baseRadiusMm: baseRadius(m, z, PRESSURE_ANGLE), pitchRadiusMm: pitchRadius(m, z), tipRadiusMm: tipRadius(m, z, ADDENDUM_DEFAULT, ring), rootRadiusMm: rootRadius(m, z, DEDENDUM_DEFAULT, ring) };
  return { teeth: z, rest, pitchMm: spec.pitchRadiusMm, tipMm: spec.tipRadiusMm, rootMm: spec.rootRadiusMm, ...(ring ? { rimMm: spec.rootRadiusMm + 2.5 * m } : {}), outlineMm: gearOutline({ teeth: z, ring, ...spec }) };
}
/** Angles turned since the start. The planet's own turning is absolute, like every other. */
export interface Turned { readonly first: number; readonly planet: number; readonly last: number; readonly arm: number }
export const STILL: Turned = { first: 0, planet: 0, last: 0, arm: 0 };
export interface Speeds { readonly first: number; readonly planet: number; readonly last: number; readonly arm: number }
export const speedsOf = (d: SimpleTrainData | TwoSunTrainData): Speeds => ('omegaSun_rad_s' in d ? { first: d.omegaSun_rad_s, planet: d.omegaPlanet_rad_s, last: d.omegaRing_rad_s, arm: d.omegaArm_rad_s } : { first: d.omegaA_rad_s, planet: d.omegaPlanets_rad_s, last: d.omegaD_rad_s, arm: d.omegaArm_rad_s });
export const advance = (t: Turned, w: Speeds, seconds: number): Turned => ({ first: t.first + w.first * seconds, planet: t.planet + w.planet * seconds, last: t.last + w.last * seconds, arm: t.arm + w.arm * seconds });

export interface Layout {
  readonly kind: 'simple' | 'double';
  readonly armMm: number;
  /** Where each planet starts, anticlockwise from +x. */
  readonly places: readonly number[];
  readonly first: Part;
  /** Drawn at every place. A double planet has two. */
  readonly planets: readonly (readonly Part[])[];
  readonly last: Part;
  readonly reachMm: number;
  readonly needMm: number;
}
/** Planets that cannot be equally spaced are drawn at the nearest places where their teeth do fit. */
export function layoutOf(t: Train): Layout {
  const m = t.moduleMm, steps = t.sun + t.ring, places = Array.from({ length: t.planets }, (_, k) => TOP + (2 * Math.PI * Math.round((k * steps) / t.planets)) / steps);
  const planets = places.map((at) => [part(m, t.planet, meshedDrawAngleRad(0, t.sun, t.planet, 'external', at))]), last = part(m, t.ring, meshedDrawAngleRad(planets[0]![0]!.rest, t.planet, t.ring, 'internal', places[0]!), true);
  return { kind: 'simple', armMm: centreDistance(m, t.sun, t.planet, 'external'), places, first: part(m, t.sun, 0), planets, last, reachMm: last.rimMm!, needMm: 2 * last.rimMm! * 1.06 };
}
export function layoutDouble(t: Double): Layout {
  const m = t.moduleMm, armMm = centreDistance(m, t.a, t.b, 'external'), b = part(m, t.b, meshedDrawAngleRad(0, t.a, t.b, 'external', TOP)), c = part(m, t.c, TOP), first = part(m, t.a, 0), last = part(m, t.d, meshedDrawAngleRad(TOP, t.c, t.d, 'external', TOP + Math.PI));
  const reachMm = Math.max(armMm + b.tipMm, armMm + c.tipMm, first.tipMm, last.tipMm);
  return { kind: 'double', armMm, places: [TOP], first, planets: [[b, c]], last, reachMm, needMm: 2 * reachMm * 1.06 };
}
/** The gears of the end view from the back to the front, turned. With two suns the pair with the smaller sun is in front, so both suns can be seen. */
export function gearsAt(l: Layout, t: Turned): StageGear[] {
  const gear = (id: string, p: Part, centreMm: Vec, turned: number, paintedTooth: boolean): StageGear => ({ id, outlineMm: p.outlineMm, centreMm, angleRad: p.rest + turned, pitchMm: p.pitchMm, paintedTooth, ...(p.rimMm === undefined ? {} : { rimMm: p.rimMm }) });
  const first = gear('first', l.first, [0, 0], t.first, true), last = gear('last', l.last, [0, 0], t.last, true), centres = pins(l, t);
  if (l.kind === 'simple') return [last, first, ...l.planets.map(([p], k) => gear('planet-' + (k + 1), p!, centres[k]!, t.planet, k === 0))];
  const [b, c] = l.planets[0]! as [Part, Part], one = [first, gear('planet-B', b, centres[0]!, t.planet, true)], two = [last, gear('planet-C', c, centres[0]!, t.planet, true)];
  return l.first.teeth <= l.last.teeth ? [...two, ...one] : [...one, ...two];
}
/** Planets that would clear each other at equal steps can still overlap at the places where the picture puts them. */
export function drawnOverlap(l: Layout): boolean {
  const n = l.places.length, tip = l.planets[0]![0]!.tipMm;
  return l.places.some((a, i) => { const step = i + 1 < n ? l.places[i + 1]! - a : l.places[0]! + 2 * Math.PI - a; return 2 * l.armMm * Math.sin(step / 2) <= 2 * tip; });
}
/** What the picture does with planets that cannot be equally spaced. */
export const placesNote = (l: Layout): string => 'The picture puts them at the nearest places where the teeth fit.' + (drawnOverlap(l) ? ' Some of them overlap there.' : '');
export const pins = (l: Layout, t: Turned): Vec[] => l.places.map((a) => [l.armMm * Math.cos(a + t.arm), l.armMm * Math.sin(a + t.arm)]);
export const describe = (t: Train): string => `Epicyclic train in end view: a sun with ${t.sun} teeth in the middle, ${t.planets} planets with ${t.planet} teeth each on a turning arm, and a ring with ${t.ring} teeth round them.`;
export const describeDouble = (t: Double): string => `Epicyclic train with two suns in end view: sun A with ${t.a} teeth meshes with planet B, ${t.b} teeth. Planet C, ${t.c} teeth, is fixed to planet B on one pin and meshes with sun D, ${t.d} teeth. The arm carries the pin.`;

// Words.
export const NAME = { sun: 'sun', ring: 'ring', arm: 'arm', planet: 'planet', A: 'sun A', D: 'sun D', planets: 'double planet' } as const;
export type AnyMember = keyof typeof NAME;
/** With its article, for the middle of a sentence. */
export const the = (m: AnyMember): string => (m === 'A' || m === 'D' ? NAME[m] : 'the ' + NAME[m]);
export const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
export const omegaOf = (d: SimpleTrainData, m: SimpleMember): number => ({ sun: d.omegaSun_rad_s, ring: d.omegaRing_rad_s, arm: d.omegaArm_rad_s, planet: d.omegaPlanet_rad_s })[m];
export const MAIN = ['sun', 'ring', 'arm'] as const;
export const thirdOf = (a: TorqueMember, b: TorqueMember): TorqueMember => MAIN.find((m) => m !== a && m !== b)!;

export type Outcome3 = 'slower' | 'faster' | 'reversed';
export const RESULT: Record<Outcome3, string> = { slower: 'slower, the same way', faster: 'faster, the same way', reversed: 'the opposite way' };
/** What holding one member and driving another does to the third. Null when nothing turns. */
export function resultOf(d: SimpleTrainData, driven: TorqueMember, output: TorqueMember): { readonly kind: Outcome3; readonly ratio: number } | null {
  const w = omegaOf(d, driven);
  if (w === 0) return null;
  const ratio = omegaOf(d, output) / w;
  return { ratio, kind: ratio < 0 ? 'reversed' : Math.abs(ratio) < 1 ? 'slower' : 'faster' };
}
export function holdSentence(d: SimpleTrainData, held: TorqueMember, driven: TorqueMember, guess: Outcome3 | null): string {
  const output = thirdOf(held, driven), r = resultOf(d, driven, output), w = omegaOf(d, output);
  if (!r) return `Nothing turns, because the ${driven} is at rest and the ${held} is held.`;
  const size = r.kind === 'reversed' ? ` and ${Math.abs(r.ratio) < 1 ? 'slower' : 'faster'}` : '';
  return `The ${output} turns ${way(w)} at ${small(Math.abs(rpmOf(w)), 1)} rev/min. Compared with the ${driven}, it turns ${RESULT[r.kind]}${size}.${guess ? ` You guessed: ${RESULT[guess]}.` : ''}`;
}
/** One row of the learner's record of cases. */
export const recordRow = (d: SimpleTrainData, held: TorqueMember, driven: TorqueMember): readonly string[] => { const out = thirdOf(held, driven), r = resultOf(d, driven, out); return [cap(held), `${cap(driven)} ${signed(rpmOf(omegaOf(d, driven)))}`, `${cap(out)} ${signed(rpmOf(omegaOf(d, out)))}`, r ? fig(r.ratio, 4) : 'Not defined: nothing turns']; };
export function speedLineSentence(d: SimpleTrainData): string {
  const [s, c, r] = d.speedLine;
  if (d.classification === 'at-rest') return 'Every point is at rest.';
  if (c.speed_m_s === 0) return 'The arm is held, so the middle of the line is at zero. The two ends move opposite ways.';
  if (r.speed_m_s === 0) return 'The ring is at rest, so the ring end of the line is at zero. The planet rolls on the ring.';
  if (s.speed_m_s === 0) return 'The sun is at rest, so the sun end of the line is at zero. The planet rolls on the sun.';
  return 'The planet is one rigid body, so the three speeds lie on one straight line.';
}
const CLASS: Record<EpicyclicClass, string> = {
  'at-rest': 'The whole train is at rest.', locked: 'Nothing turns relative to anything else, so the whole train turns as one piece.', 'arm-at-rest': 'The arm is at rest, so this is an ordinary train and the planets do not travel.',
  planetary: 'One gear is at rest and the arm turns, so the planets roll round it.', differential: 'None of the three main members is at rest. Two inputs together decide the third speed.',
};
export const classSentence = (d: { readonly classification: EpicyclicClass }): string => CLASS[d.classification];
/** The one-line equation with the numbers of the case, for a check. */
export const oneLine = (t: Train, d: SimpleTrainData): string => `${t.sun} × (${signed(rpmOf(d.omegaSun_rad_s))}) + ${t.ring} × (${signed(rpmOf(d.omegaRing_rad_s))}) = ${t.sun + t.ring} × (${signed(rpmOf(d.omegaArm_rad_s))})`;

// The table. Row 1 is in turns, rows 2 and 3 are in rev/min.
export const headOf = (kind: Layout['kind']): readonly string[] => (kind === 'simple' ? ['Arm', 'Sun', 'Planet', 'Ring'] : ['Arm', 'Sun A', 'Planets B and C', 'Sun D']);
export const rowOneOf = (t: Train | Double): RowOne => {
  // Any two conditions do: row 1 depends on the teeth only.
  return 'sun' in t ? dataOf(solveTrain(t, [{ kind: 'speed', member: 'arm', rpm: 0 }, { kind: 'speed', member: 'sun', rpm: 1 }])).rowOne : dataOf(solveDouble(t, [{ kind: 'speed', member: 'arm', rpm: 0 }, { kind: 'speed', member: 'A', rpm: 1 }])).rowOne;
};
export const rowOneSums = (t: Train | Double): readonly string[] => ('sun' in t ? [`Planet: −${t.sun} / ${t.planet}`, `Ring: −${t.sun} / ${t.ring}`] : [`Planets B and C: −${t.a} / ${t.b}`, `Sun D: +${t.a} / ${t.b} × ${t.c} / ${t.d}`]);
export function tableRows(row: RowOne, xy: { readonly x: number; readonly y: number } | null): readonly (readonly string[])[] {
  const one = ['1. Arm held, first gear +1 turn (in turns)', '0', signed(row.first, 4), signed(row.planet, 4), signed(row.last, 4)];
  if (!xy) return [one];
  const two = rowThree(row, xy.x, 0), three = rowThree(row, xy.x, xy.y), cells = (r: typeof two) => [r.arm, r.first, r.planet, r.last].map((v) => signed(v));
  return [one, ['2. Row 1 times x (in rev/min)', ...cells(two)], ['3. Add y to every entry (in rev/min)', ...cells(three)]];
}
/** Judges the learner's x and y by what row 3 then says, and never tells the right values. It allows for x and y rounded to one decimal, and for nothing more. */
export function checkXY(row: RowOne, cs: readonly Cond<string>[], x: number, y: number): { readonly right: boolean; readonly text: string } {
  const three = rowThree(row, x, y), entry = (m: string) => (m === 'arm' ? three.arm : m === 'sun' || m === 'A' ? three.first : m === 'ring' || m === 'D' ? three.last : three.planet), name = (m: string) => the(m as AnyMember);
  for (const c of cs) {
    const got = entry(c.member), want = c.kind === 'speed' ? c.rpm : entry(c.with), share = (m: string) => (m === 'arm' ? 0 : m === 'sun' || m === 'A' ? row.first : m === 'ring' || m === 'D' ? row.last : row.planet);
    const room = c.kind === 'speed' ? 0.05 * (Math.abs(share(c.member)) + 1) : 0.05 * Math.abs(share(c.member) - share(c.with));
    if (Math.abs(got - want) <= room + 1e-9 * Math.max(1, Math.abs(want))) continue;
    return { right: false, text: c.kind === 'speed' ? `Not yet. With your x and y, row 3 gives ${name(c.member)} ${signed(got)} rev/min. The condition says ${signed(want)}.` : `Not yet. With your x, ${name(c.member)} and ${name(c.with)} turn at different speeds in row 3. But they are locked together.` };
  }
  return { right: true, text: 'Right. Row 3 agrees with both conditions, so it holds the speed of every member.' };
}

// Torques (draft activity).
export const torqueOf = (d: TorqueData, m: TorqueMember): number => ({ sun: d.torqueSun_N_m, ring: d.torqueRing_N_m, arm: d.torqueArm_N_m })[m];
const wOf = (d: TorqueData, m: TorqueMember): number => ({ sun: d.omegaSun_rad_s, ring: d.omegaRing_rad_s, arm: d.omegaArm_rad_s })[m];
const powerOf = (d: TorqueData, m: TorqueMember): number => ({ sun: d.powerSun_W, ring: d.powerRing_W, arm: d.powerArm_W })[m];
/** Power enters at the input and leaves at the output. A given torque that acts against the motion therefore makes its member the output. */
const roleOf = (d: TorqueData, m: TorqueMember): string => (m === d.heldMember ? ' (held)' : powerOf(d, m) > 0 ? ' (input)' : powerOf(d, m) < 0 ? ' (output)' : m === d.outputMember ? ' (output)' : ' (input)');
export const torqueRows = (d: TorqueData): readonly (readonly string[])[] => MAIN.map((m) => [cap(m) + roleOf(d, m), signed(torqueOf(d, m), 2), signed(rpmOf(wOf(d, m))), signed(powerOf(d, m))]);
export type TorqueGuess = 'larger' | 'smaller' | 'equal';
export const TORQUE_GUESS: Record<TorqueGuess, string> = { larger: 'Larger than the input torque', smaller: 'Smaller than the input torque', equal: 'Equal to the input torque' };
export function torqueSentence(d: TorqueData, driven: TorqueMember, guess: TorqueGuess | null): string {
  const out = d.outputMember, tin = torqueOf(d, driven), said = guess ? ` You guessed: ${TORQUE_GUESS[guess].toLowerCase()}.` : '';
  if (tin === 0) return 'Without an input torque, every torque is zero.';
  const size = Math.abs(d.outputTorque_N_m), k = size / Math.abs(tin), pace = Math.abs(wOf(d, driven) / wOf(d, out)), hold = ` The ${d.heldMember} must be held with ${small(Math.abs(d.holdingTorque_N_m), 2)} N m, ${way(d.holdingTorque_N_m)}.`;
  const why = k > 1 ? `${fig(k, 2)} times the input torque, because the ${out} turns ${fig(pace, 2)} times slower` : `only ${fig(k, 4)} of the input torque, because the ${out} turns ${fig(1 / pace, 2)} times faster`;
  return (powerOf(d, driven) > 0 ? `The ${out} delivers ${small(size, 2)} N m. This is ${why}.` : `This torque acts against the turning of the ${driven}, so the ${driven} takes power out. The ${out} must be driven with ${small(size, 2)} N m.`) + hold + said;
}
export const turnsText = (turned: number): string => { const s = fig(turned / (2 * Math.PI), 2); return s.startsWith('−') || Number(s) === 0 ? s : '+' + s; };
