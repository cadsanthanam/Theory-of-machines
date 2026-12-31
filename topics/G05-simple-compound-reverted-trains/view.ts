// G05 view: turns the model's SI results into millimetres and rev/min for the drawing, and into the sentences of the Experiment.
// Every speed, ratio, centre distance and verdict comes from model.ts, and the circles of a gear from G01's model. This file scales, places, rounds and words.
import { meshedDrawAngleRad } from '../../src/shared/gears/meshedAngle';
import { gearOutline } from '../../src/shared/gears/toothOutline';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { DEG, RPM } from '../../src/shared/learning/authoring';
import { parseNumber } from '../../src/shared/learning/grade';
import { ADDENDUM_DEFAULT, DEDENDUM_DEFAULT, baseRadius, pitchRadius, rootRadius, tipRadius } from '../G01-gear-terminology-ratio/model';
import type { Mesh } from '../G01-gear-terminology-ratio/model';
import { designTrain, solveTrain } from './model';
import type { TrainData, TrainInput } from './model';

export interface StageSetting {
  readonly driver: number;
  readonly driven: number;
  readonly mesh: Mesh;
  readonly moduleMm: number;
  /** The driver of this stage is the driven gear of the stage before. */
  readonly idler: boolean;
}
export interface Settings { readonly stages: readonly StageSetting[]; readonly rpm: number; readonly reverted: boolean }
export const stage = (driver: number, driven: number, moduleMm: number, more: Partial<StageSetting> = {}): StageSetting => ({ driver, driven, moduleMm, mesh: 'external', idler: false, ...more });

/** The chapter train (Gears chapter plan, section 4.3). */
export const START: Settings = { stages: [stage(18, 54, 3), stage(20, 70, 4)], rpm: 1260, reverted: false };
/** Activity 2: a plain pair, and the same pair with idlers between. */
export const PAIR = { first: 20, last: 50, moduleMm: 3, rpm: 900 } as const;
export const IDLERS_START = [35] as const;
export const withIdlers = (first: number, last: number, idlers: readonly number[], rpm: number): Settings => {
  const teeth = [first, ...idlers, last];
  return { rpm, reverted: false, stages: teeth.slice(1).map((z, i) => stage(teeth[i]!, z, PAIR.moduleMm, { idler: i > 0 })) };
};
export const MODULES = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10] as const;
export const TEETH = { min: 12, max: 100, step: 1 } as const;
export const SPEED = { min: -3000, max: 3000, step: 10 } as const;
/** The animation runs at this fraction of real speed, so that the shafts can be followed. */
export const SLOW = 1 / 100;

/** A rounded number with a true minus sign, and never "−0.0". */
export function fig(x: number, decimals: number): string {
  const s = Math.abs(x).toFixed(decimals);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
/** Four significant figures: train values can be small. */
export const ratio = (x: number): string => fig(x, x === 0 ? 3 : Math.max(0, 3 - Math.floor(Math.log10(Math.abs(x)) + 1e-12)));
export const way = (x: number): string => (x > 0 ? 'anticlockwise' : x < 0 ? 'clockwise' : 'at rest');
export const rpmOf = (omega_rad_s: number): number => omega_rad_s / RPM;
const mm = (x: number): string => fig(x, 2) + ' mm';
/** A speed in rev/min to one decimal. Below 1 rev/min two significant figures, so that a slow shaft that turns is never printed as 0.0. */
export const speedFig = (rpm: number): string => { const size = Math.abs(rpm); return fig(rpm, size > 0 && size < 1 ? 1 - Math.floor(Math.log10(size)) : 1); };
const rpmText = (omega: number): string => speedFig(rpmOf(omega)) + ' rev/min';

export const inputOf = (s: Settings): TrainInput => ({ omegaIn_rad_s: s.rpm * RPM, reverted: s.reverted, stages: s.stages.map((g) => ({ zDriver: g.driver, zDriven: g.driven, mesh: g.mesh, module_m: g.moduleMm / 1000, driverIsPreviousDriven: g.idler })) });
/** A train that can be drawn. `data` is null when the two stages of a reverted train do not line up: then no speed is defined. */
export interface Solved { readonly settings: Settings; readonly data: TrainData | null; readonly centresMm: readonly number[]; readonly message: string }
export function solve(s: Settings): Solved | { readonly message: string } {
  const r = solveTrain(inputOf(s)), message = r.diagnostics[0]?.message ?? '';
  if (r.status === 'valid') return { settings: s, data: r.data, centresMm: r.data.centreDistances_m.map((a) => a * 1000), message };
  if (r.diagnostics[0]?.code === 'centre-distance-mismatch') return { settings: s, data: null, centresMm: r.data!.centreDistances_m!.map((a) => a * 1000), message };
  return { message };
}
/** For settings that are known to be right. Throws otherwise, so a bad constant fails a test and never reaches a learner. */
export function solvedOf(s: Settings): Solved {
  const r = solve(s);
  if (!('settings' in r)) throw new Error('G05 view: ' + r.message);
  return r;
}
export function dataOf(s: Settings): TrainData {
  const { data, message } = solvedOf(s);
  if (!data) throw new Error('G05 view: ' + message);
  return data;
}

// What the learner has typed or chosen. An idler is one gear, so its stage repeats the tooth count and the module of the stage before.
export interface StageDraft { readonly driver: string; readonly driven: string; readonly mesh: Mesh; readonly moduleMm: number; readonly idler: boolean }
export interface Draft { readonly stages: readonly StageDraft[]; readonly rpm: string; readonly reverted: boolean }
export const draftOf = (s: Settings): Draft => ({ rpm: String(s.rpm), reverted: s.reverted, stages: s.stages.map((g) => ({ ...g, driver: String(g.driver), driven: String(g.driven) })) });
/** Makes a draft consistent: idlers repeat the gear before them, and only two stages without an idler can be reverted. */
export function tidy(d: Draft): Draft {
  const stages: StageDraft[] = [];
  d.stages.forEach((g, i) => { const before = stages[i - 1]; stages.push(!before ? { ...g, idler: false } : g.idler ? { ...g, driver: before.driven, moduleMm: before.moduleMm } : g); });
  return { ...d, stages, reverted: d.reverted && canRevert(stages) };
}
export const canRevert = (stages: readonly { readonly idler: boolean }[]): boolean => stages.length === 2 && !stages[1]!.idler;
const ADDED = draftOf({ ...START, stages: [stage(20, 60, 4)] }).stages[0]!;
export const setStageCount = (d: Draft, n: number): Draft => tidy({ ...d, stages: Array.from({ length: n }, (_, i) => d.stages[i] ?? ADDED) });
export const setStage = (d: Draft, i: number, patch: Partial<StageDraft>): Draft => tidy({ ...d, stages: d.stages.map((g, k) => (k === i ? { ...g, ...patch } : g)) });

export type Errors = Readonly<Record<string, string>>;
export interface Reading { readonly solved: Solved | null; readonly errors: Errors; readonly message: string }
/** Reads the typed values. Either there is a train to draw, or there is a message and the caller keeps the previous one. Error keys: "0.driver", "rpm". */
export function read(d: Draft): Reading {
  const errors: Record<string, string> = {}, rpm = parseNumber(d.rpm);
  const teeth = (text: string, key: string): number => {
    const z = parseNumber(text);
    if (z === null) errors[key] = 'Enter the number of teeth.';
    else if (!Number.isInteger(z)) errors[key] = 'A gear has a whole number of teeth.';
    else if (z < TEETH.min || z > TEETH.max) errors[key] = `Use from ${TEETH.min} to ${TEETH.max} teeth.`;
    return z ?? NaN;
  };
  const stages = d.stages.map((g, i): StageSetting => ({ ...g, driver: g.idler ? (parseNumber(g.driver) ?? NaN) : teeth(g.driver, `${i}.driver`), driven: teeth(g.driven, `${i}.driven`) }));
  if (rpm === null) errors.rpm = 'Enter the speed as a number.';
  else if (rpm < SPEED.min || rpm > SPEED.max) errors.rpm = 'Use from −3000 to 3000 rev/min.';
  if (Object.keys(errors).length) return { solved: null, errors, message: '' };
  const r = solve({ stages, rpm: rpm!, reverted: d.reverted });
  return 'settings' in r ? { solved: r, errors, message: r.message } : { solved: null, errors, message: r.message };
}

// The drawing. Shaft 1 is at the origin. The shafts lie on one line; in a reverted train the second stage goes back towards shaft 1.
export interface DrawnGear {
  readonly id: string; readonly shaft: number; readonly plane: number; readonly teeth: number; readonly stage: number; readonly alsoStage?: number;
  readonly pitchMm: number; readonly tipMm: number; readonly rootMm: number; readonly rimMm?: number; readonly outlineMm: readonly Vec[]; readonly xMm: number;
}
export const PRESSURE_ANGLE = 20 * DEG;
/** Parts of the stage height, as fractions of its width: the end view, then the side view below it. */
export const PART = { end: 0.48, side: 0.32 } as const;
export function layout({ settings, centresMm }: Solved) {
  const shaftX = [0], rest = [0], planes: number[] = [], gears: DrawnGear[] = [];
  settings.stages.forEach((g, i) => {
    const dir = settings.reverted && i === 1 ? -1 : 1, ring = g.mesh === 'internal';
    shaftX.push(shaftX[i]! + dir * centresMm[i]!);
    // The pitch point lies towards an external driven gear, and on the far side of the pinion from the centre of a ring.
    rest.push(meshedDrawAngleRad(rest[i]!, g.driver, g.driven, g.mesh, (dir > 0) !== ring ? 0 : Math.PI));
    planes.push(i === 0 ? 0 : planes[i - 1]! + (g.idler ? 0 : 1));
    const gear = (teeth: number, shaft: number, isRing: boolean): DrawnGear => {
      const m = g.moduleMm, spec = { baseRadiusMm: baseRadius(m, teeth, PRESSURE_ANGLE), pitchRadiusMm: pitchRadius(m, teeth), tipRadiusMm: tipRadius(m, teeth, ADDENDUM_DEFAULT, isRing), rootRadiusMm: rootRadius(m, teeth, DEDENDUM_DEFAULT, isRing) };
      return { id: `${i + 1}-${isRing ? 'ring' : shaft === i ? 'driver' : 'driven'}`, shaft, plane: planes[i]!, stage: i, teeth, xMm: shaftX[shaft]!, pitchMm: spec.pitchRadiusMm, tipMm: spec.tipRadiusMm, rootMm: spec.rootRadiusMm,
        ...(isRing ? { rimMm: spec.rootRadiusMm + 2.5 * m } : {}), outlineMm: gearOutline({ teeth, ring: isRing, ...spec }) };
    };
    if (g.idler) gears[gears.length - 1] = { ...gears.at(-1)!, alsoStage: i }; else gears.push(gear(g.driver, i, false));
    gears.push(gear(g.driven, i + 1, ring));
  });
  const reach = (g: DrawnGear) => g.rimMm ?? g.tipMm, left = Math.min(...gears.map((g) => g.xMm - reach(g))), right = Math.max(...gears.map((g) => g.xMm + reach(g))), radius = Math.max(...gears.map(reach));
  return { gears, shaftX, restAngles: rest, planeCount: planes.at(-1)! + 1, left, right, radius, reverted: settings.reverted, needMm: Math.max((right - left) * 1.06, (2 * radius * 1.06) / PART.end) };
}
export type Layout = ReturnType<typeof layout>;
/** The gears from the back of the end view to the front. The view is from the output end, so later stages are in front; a ring is behind its pinion. */
export const backToFront = (at: Layout): DrawnGear[] => [...at.gears].sort((a, b) => a.plane - b.plane || Number(b.rimMm !== undefined) - Number(a.rimMm !== undefined));
/** Keeps the scale while the picture fits and is not tiny, so that a bigger gear looks bigger. */
export const nextFrame = (current: number, need: number): number => (need <= current && need >= 0.6 * current ? current : need * 1.12);
/** Shafts whose names would touch share one label, for example "1, 3" for a reverted train. */
export function labelGroups(xs: readonly number[], shafts: readonly number[], apart: number): { text: string; x: number }[] {
  const out: { names: number[]; x: number }[] = [];
  for (const k of [...shafts].sort((a, b) => xs[a]! - xs[b]!)) { const last = out.at(-1); if (last && xs[k]! - last.x < apart) last.names.push(k + 1); else out.push({ names: [k + 1], x: xs[k]! }); }
  return out.map(({ names, x }) => ({ text: names.sort((a, b) => a - b).join(', '), x }));
}
/** What the picture shows, for a reader who cannot see it. */
export function describe({ settings: s, centresMm }: Solved): string {
  const meshes = s.stages.map((g, i) => `stage ${i + 1}, ${g.idler ? `the ${g.driver}-tooth idler` : `${g.driver} teeth`} driving ${g.mesh === 'internal' ? `a ring with ${g.driven} teeth` : `${g.driven} teeth`}, shafts ${mm(centresMm[i]!)} apart`);
  return `Gear train${s.reverted ? ' in reverted layout' : ''}: ${meshes.join('; ')}.`;
}

/** One row of the table for each mesh. Speeds in rev/min: the unit is in the heading. */
export const meshRows = (s: Settings, d: TrainData): readonly { mesh: string; ratio: string; product: string; shaft: string; speed: string }[] =>
  s.stages.map((g, i) => ({ mesh: `${g.driver} → ${g.driven}${g.mesh === 'internal' ? ' (ring)' : ''}`, ratio: ratio(d.meshRatios[i]!), product: ratio(d.runningProducts[i]!), shaft: String(i + 2), speed: speedFig(rpmOf(d.shaftSpeeds_rad_s[i + 1]!)) }));
const KIND: Record<TrainData['trainKind'], string> = { 'single-pair': 'one pair of gears', simple: 'simple: every gear between the ends is an idler', compound: 'compound: at least one shaft carries two gears' };
export const NOT_DEFINED = 'Not defined: the shafts do not line up';
export function trainFigures({ settings, data, centresMm }: Solved): readonly (readonly [string, string])[] {
  return [
    ['Train value, ω_out/ω_in', data ? ratio(data.trainValue) : NOT_DEFINED], ['Speed of the last shaft (anticlockwise positive)', data ? rpmText(data.omegaOut_rad_s) : NOT_DEFINED],
    ...centresMm.map((a, i) => [`Centre distance of stage ${i + 1}`, mm(a)] as const), ...(data ? [['Kind of train', KIND[data.trainKind]] as const] : []),
    ...(settings.reverted && data ? [['Layout', 'reverted: the last shaft is in line with the first'] as const] : []),
  ];
}

export type Speeder = 'faster' | 'slower' | 'equal';
export type Direction = 'same way' | 'opposite way';
const PACE: Record<Speeder, string> = { faster: 'faster than', slower: 'slower than', equal: 'as fast as' };
export const paceOf = (r: number): Speeder => (Math.abs(r) > 1 ? 'faster' : Math.abs(r) < 1 ? 'slower' : 'equal');
export const directionOf = (r: number): Direction => (r < 0 ? 'opposite way' : 'same way');
export interface Guess { readonly pace: Speeder | null; readonly way: Direction | null }
/** What the mesh between shaft i + 1 and shaft i + 2 does, then the learner's guess beside it. Not marked. */
export function shaftSentence(s: Settings, d: TrainData, i: number, guess: Guess): string {
  const w = d.shaftSpeeds_rad_s[i + 1]!, r = d.meshRatios[i]!;
  if (s.rpm === 0) return `Shaft ${i + 2} is at rest, because the input is at rest. The ratio of the mesh is still ${ratio(r)}.`;
  const told = `Shaft ${i + 2} turns ${way(w)} at ${speedFig(Math.abs(rpmOf(w)))} rev/min. It is ${PACE[paceOf(r)]} shaft ${i + 1} and turns the ${directionOf(r)}.`;
  return guess.pace && guess.way ? `${told} You guessed: ${PACE[guess.pace]} shaft ${i + 1}, the ${guess.way}.` : told;
}
/** The last shaft with and without the idlers. */
export function idlerSentence(plain: TrainData, now: TrainData, count: number): string {
  if (count === 0) return 'There is no idler now. Add one and compare.';
  const size = speedFig(Math.abs(rpmOf(now.omegaOut_rad_s))), turned = Math.sign(plain.trainValue) !== Math.sign(now.trainValue);
  const those = count === 1 ? 'the idler' : 'the two idlers';
  return now.omegaOut_rad_s === 0 ? 'Every gear is at rest, because the input is at rest.'
    : `The last gear turns at ${size} rev/min with and without ${those}. ${turned ? 'Its direction is reversed.' : 'Its direction is the same again, because it was reversed twice.'}`;
}
export const IDLER_GUESSES = ['Only its speed', 'Only its direction', 'Its speed and its direction', 'Nothing'] as const;
export const turnsText = (turned: number): string => fig(Math.abs(turned) / (2 * Math.PI), 2);

// Design tasks. The verdict comes from the model: from the train itself, and from the search over all tooth counts.
interface TaskBase { readonly text: string; readonly start: Settings; readonly min: number; readonly max: number }
export type Task = (TaskBase & { readonly kind: 'line-up' }) | (TaskBase & { readonly kind: 'value'; readonly one: number });
export const TASKS: readonly Task[] = [
  { kind: 'line-up', min: 12, max: 100, start: { stages: [stage(20, 60, 3), stage(18, 72, 3)], rpm: 960, reverted: true },
    text: 'The last shaft must be in line with the first, but now it is not. All gears have module 3 mm. Change only the last gear, z4, until the shafts line up.' },
  { kind: 'value', one: 8, min: 18, max: 90, start: { stages: [stage(18, 54, 2.5), stage(18, 54, 2.5)], rpm: 960, reverted: true },
    text: 'Make a reverted train with train value +1/8. All gears have module 2.5 mm. Use from 18 to 90 teeth on every gear.' },
  { kind: 'value', one: 31, min: 12, max: 60, start: { stages: [stage(18, 54, 2.5), stage(20, 60, 2.5)], rpm: 960, reverted: false },
    text: 'Make a two-stage train with train value +1/31. The last shaft may be anywhere. Use from 12 to 60 teeth on every gear.' },
];
export const searchOf = (t: Extract<Task, { kind: 'value' }>) => designTrain({ targetTrainValue: 1 / t.one, minimumTeeth: t.min, maximumTeeth: t.max, reverted: t.start.reverted, stages: 2, meshes: ['external', 'external'] });
export interface Verdict { readonly right: boolean; readonly text: string }
export function checkTrain(t: Task, { settings, data, centresMm }: Solved): Verdict {
  const [a1, a2] = centresMm as [number, number], teeth = settings.stages.flatMap((g) => [g.driver, g.driven]), apart = `Stage 1 needs ${mm(a1)} between its shafts and stage 2 needs ${mm(a2)}.`;
  if (t.kind === 'line-up') return data ? { right: true, text: `Right. Both stages need ${mm(a1)}, so the last shaft is in line with the first.` } : { right: false, text: `Not yet. ${apart}` };
  const outside = teeth.filter((z) => z < t.min || z > t.max), value = data?.trainValue ?? null, valueOk = value !== null && Math.abs(value - 1 / t.one) < 1e-12;
  if (data && valueOk && !outside.length) {
    const found = searchOf(t), n = found.data?.numberOfSolutions ?? 0;
    return { right: true, text: `Right. ${teeth[0]}/${teeth[1]} × ${teeth[2]}/${teeth[3]} = 1/${t.one}, and both stages need ${mm(a1)}. Your train is one of ${n} answers within these limits.` };
  }
  // A near miss can round to the same four figures as the target.
  const missed = (v: number) => (ratio(v) === ratio(1 / t.one) ? `The train value is ${fig(v, 6)}. That is close to 1/${t.one}, but not equal to it.` : `The train value is ${ratio(v)}, not ${ratio(1 / t.one)}.`);
  const why = [...(outside.length ? [`${outside.join(' and ')} teeth: outside the limits of ${t.min} to ${t.max}.`] : []), ...(data ? [valueOk ? 'The train value is right.' : missed(data.trainValue)] : [apart])];
  return { right: false, text: `Not yet. ${why.join(' ')}` };
}
export function checkNone(t: Task): Verdict {
  if (t.kind === 'line-up' || searchOf(t).status === 'valid') return { right: false, text: 'Not yet. An answer does exist. Make both stages need the same distance first, then compare the train value.' };
  return { right: true, text: `Right. No whole tooth counts from ${t.min} to ${t.max} give 1/${t.one}. The smallest value of two stages is ${t.min}/${t.max} × ${t.min}/${t.max} = 1/${(t.max / t.min) ** 2}, and 1/${t.one} is smaller still.` };
}
