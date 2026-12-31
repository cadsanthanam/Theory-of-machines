// G06 science: speeds of an epicyclic train by the three-row table, the two assembly rules for planets, and the torques of an ideal train (draft).
// SI in, SI out, anticlockwise positive, every speed absolute (against the frame). Equations and input rules: topic SSOT section 2. No React, no drawing.
// Row 1 of the table is G05's train value with the arm held. Pitch radius, centre distance and pitch-line speed are G01's. Neither is written again here.
import type { Diagnostic, Outcome } from '../../src/shared/scientific-run';
import { ADDENDUM_DEFAULT, Z_MAX, Z_MIN, centreDistance, pitchLineSpeed, pitchRadius } from '../G01-gear-terminology-ratio/model';
import { solveTrain } from '../G05-simple-compound-reverted-trains/model';
import type { TrainStage } from '../G05-simple-compound-reverted-trains/model';

export type SimpleMember = 'sun' | 'ring' | 'arm' | 'planet';
export type TwoSunMember = 'A' | 'D' | 'arm' | 'planets';
export type Condition<M extends string = SimpleMember | TwoSunMember> =
  | { readonly kind: 'speed'; readonly member: M; readonly omega_rad_s: number }
  | { readonly kind: 'lock'; readonly member: M; readonly with: M };
export interface SimpleTeeth { readonly zSun: number; readonly zPlanet: number; readonly zRing: number }
export interface SimpleTrainInput extends SimpleTeeth {
  readonly layout: 'sun-planet-ring';
  readonly module_m: number;
  readonly constraints: readonly Condition<SimpleMember>[];
  /** Changes no speed. With it the answer says whether this many equally spaced planets can be assembled. */
  readonly planetCount?: number;
}
/** Sun A meshes with planet B. Planet C is fixed to B on one pin and meshes with sun D. All teeth are outside. */
export interface TwoSunTrainInput {
  readonly layout: 'two-sun-compound-planet';
  readonly zA: number;
  readonly zB: number;
  readonly zC: number;
  readonly zD: number;
  readonly module_m: number;
  readonly constraints: readonly Condition<TwoSunMember>[];
}
export type EpicyclicInput = SimpleTrainInput | TwoSunTrainInput;
/** Read from the solution, never from how the conditions were worded. */
export type EpicyclicClass = 'at-rest' | 'locked' | 'arm-at-rest' | 'planetary' | 'differential';
export interface Assembly { readonly equallySpaced: boolean; readonly neighboursClear: boolean }
/** Row 1 of the table: the arm is held and the first gear makes +1 turn. */
export interface RowOne { readonly first: number; readonly planet: number; readonly last: number }
export interface LinePoint { readonly radius_m: number; readonly speed_m_s: number }
interface TableData {
  /** The multiplier of row 2 and the number added in row 3. y is the speed of the arm. */
  readonly tableX_rad_s: number;
  readonly tableY_rad_s: number;
  readonly classification: EpicyclicClass;
  readonly rowOne: RowOne;
}
export interface SimpleTrainData extends TableData {
  readonly omegaSun_rad_s: number;
  readonly omegaRing_rad_s: number;
  readonly omegaArm_rad_s: number;
  readonly omegaPlanet_rad_s: number;
  /** Signed speeds along one radius through a planet: the sun's mesh point, the planet's centre, the ring's mesh point. */
  readonly speedLine: readonly [LinePoint, LinePoint, LinePoint];
  readonly assembly?: Assembly;
}
export interface TwoSunTrainData extends TableData {
  readonly omegaA_rad_s: number;
  readonly omegaD_rad_s: number;
  readonly omegaArm_rad_s: number;
  readonly omegaPlanets_rad_s: number;
  /** Speed of D over speed of A as seen from the arm. */
  readonly armHeldTrainValue: number;
}
export interface AssemblyInput extends SimpleTeeth { readonly layout: 'sun-planet-ring'; readonly planetCounts: readonly number[] }
export interface AssemblyData { readonly assemblyByPlanetCount: Readonly<Record<string, Assembly>>; readonly mostPlanetsThatClear: number }
export type TorqueMember = 'sun' | 'ring' | 'arm';
export interface TorqueInput extends SimpleTrainInput { readonly torque: { readonly member: SimpleMember; readonly torque_N_m: number } }
/** Torques applied from outside to each member. Draft: whether torques belong to the course is an open faculty question. */
export interface TorqueData {
  readonly torqueSun_N_m: number;
  readonly torqueRing_N_m: number;
  readonly torqueArm_N_m: number;
  readonly heldMember: TorqueMember;
  readonly holdingTorque_N_m: number;
  readonly outputMember: TorqueMember;
  readonly outputTorque_N_m: number;
  readonly omegaSun_rad_s: number;
  readonly omegaRing_rad_s: number;
  readonly omegaArm_rad_s: number;
  /** Power that enters the train at each member: torque times speed. */
  readonly powerSun_W: number;
  readonly powerRing_W: number;
  readonly powerArm_W: number;
  readonly classification: EpicyclicClass;
}

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
/** Rounding of double precision only: far below any speed that was given, far above the last bits of a sum. */
const ROUND = 1e-12;
/** Conditions agree when they differ by less than this part of the largest given speed. */
const AGREE = 1e-9;

function checkTeeth(teeth: Readonly<Record<string, number>>): Diagnostic[] {
  const names = Object.keys(teeth), notWhole = names.filter((k) => !Number.isInteger(teeth[k])), outside = names.filter((k) => Number.isInteger(teeth[k]) && (teeth[k]! < Z_MIN || teeth[k]! > Z_MAX));
  return [...(notWhole.length ? [note('teeth-not-integer', 'A gear has a whole number of teeth.', ...notWhole)] : []), ...(outside.length ? [note('teeth-out-of-range', `Use from ${Z_MIN} to ${Z_MAX} teeth.`, ...outside)] : [])];
}
const checkModule = (m: number): Diagnostic[] => (Number.isFinite(m) && m > 0 ? [] : [note('module-not-positive', 'The module must be greater than 0.', 'module_m')]);
const goodCount = (n: number) => Number.isInteger(n) && n >= 2 && n <= Z_MAX;
const badCount = (field: string) => note('planet-count-out-of-range', `Use a whole number of planets, from 2 to ${Z_MAX}.`, field);
function checkConditions(conditions: readonly Condition[], members: readonly string[]): Diagnostic[] {
  const found = new Map<string, Diagnostic>();
  const add = (code: string, message: string, i: number, key: string) => { const d = found.get(code); if (d) d.fields.push(`constraints.${i}.${key}`); else found.set(code, note(code, message, `constraints.${i}.${key}`)); };
  conditions.forEach((c, i) => {
    if (c.kind !== 'speed' && c.kind !== 'lock') { add('condition-unknown', 'A condition gives one speed or locks two members together.', i, 'kind'); return; }
    if (!members.includes(c.member)) add('member-unknown', 'This train has no such member.', i, 'member');
    if (c.kind === 'speed') { if (!Number.isFinite(c.omega_rad_s)) add('speed-not-finite', 'Enter the speed as a number.', i, 'omega_rad_s'); }
    else if (!members.includes(c.with)) add('member-unknown', 'This train has no such member.', i, 'with');
    else if (c.member === c.with) add('lock-needs-two-members', 'Choose two different members to lock together.', i, 'with');
  });
  return [...found.values()];
}

/** The ring that shares its centre with the sun: the planet is as far from the ring's centre as from the sun's. On one module that is a rule about teeth, zs + 2 zp. */
export const ringTeethFor = (zSun: number, zPlanet: number): number => 2 * centreDistance(1, zSun, zPlanet, 'external') + zPlanet;
/** The second sun that shares its centre with the first, on one module: zA + zB - zC. */
export const sunDTeethFor = (zA: number, zB: number, zC: number): number => 2 * centreDistance(1, zA, zB, 'external') - zC;
function checkCentre({ zSun, zPlanet, zRing }: SimpleTeeth): Diagnostic[] {
  const needed = ringTeethFor(zSun, zPlanet);
  return zRing === needed ? [] : [note('ring-teeth-mismatch', `These three cannot share one centre: the ring needs ${needed} teeth.`, 'zSun', 'zPlanet', 'zRing')];
}
/** Two separate questions about equally spaced planets. Neither changes a speed. */
function assemblyOf({ zSun, zPlanet, zRing }: SimpleTeeth, count: number): Assembly {
  const between = 2 * centreDistance(1, zSun, zPlanet, 'external') * Math.sin(Math.PI / count); // from one planet centre to the next, in modules
  return { equallySpaced: (zSun + zRing) % count === 0, neighboursClear: between - 2 * (pitchRadius(1, zPlanet) + ADDENDUM_DEFAULT) > AGREE };
}

interface Table<M extends string> { readonly x: number; readonly y: number; readonly speed: Readonly<Record<M, number>>; readonly redundant: boolean }
type Solved<M extends string> = { readonly status: 'valid'; readonly table: Table<M> } | { readonly status: 'infeasible' | 'underdetermined'; readonly why: Diagnostic };
/**
 * Every condition is one line a x + b y = c, because row 3 of the table is (row 1) x + y. All conditions are judged together.
 * Two lines that cross fix x and y; every other line must go through the same point.
 */
function solveTable<M extends string>(row: Readonly<Record<M, number>>, conditions: readonly Condition<M>[]): Solved<M> {
  const lines = conditions.map((c) => (c.kind === 'speed' ? { a: row[c.member], b: 1, c: c.omega_rad_s } : { a: row[c.member] - row[c.with], b: 0, c: 0 }));
  const scale = Math.max(0, ...lines.map((l) => Math.abs(l.c))), conflict: Solved<M> = { status: 'infeasible', why: note('conditions-conflict', 'These conditions contradict each other. No motion of the train fits all of them.', 'constraints') };
  let best = { det: 0, i: 0, j: 0 };
  lines.forEach((p, i) => lines.slice(i + 1).forEach((q, k) => { const det = p.a * q.b - q.a * p.b; if (Math.abs(det) > Math.abs(best.det)) best = { det, i, j: i + 1 + k }; }));
  if (Math.abs(best.det) <= AGREE) {
    // No two lines cross. Speeds that ask the same thing must be equal; locks alone ask for nothing that fixes a speed.
    const speeds = lines.filter((l) => l.b === 1);
    if (speeds.some((l) => Math.abs(l.c - speeds[0]!.c) > AGREE * scale)) return conflict;
    return { status: 'underdetermined', why: note('needs-two-conditions', 'This train has two freedoms. Hold one member or give one more speed.', 'constraints') };
  }
  const p = lines[best.i]!, q = lines[best.j]!, clean = (v: number) => (Math.abs(v) <= ROUND * scale ? 0 : v);
  const x = clean((p.c * q.b - q.c * p.b) / best.det), given = p.b === 1 ? p : q, y = clean(given.c - given.a * x); // two locks never cross, so one of the lines is a speed
  if (lines.some((l) => Math.abs(l.a * x + l.b * y - l.c) > AGREE * scale)) return conflict;
  const speed = Object.fromEntries(Object.entries<number>(row).map(([k, r]) => [k, clean(r * x + y)])) as Record<M, number>;
  for (const c of conditions) if (c.kind === 'speed') speed[c.member] = c.omega_rad_s + 0; // a given speed comes back exactly; + 0 turns -0 into 0
  return { status: 'valid', table: { x, y, speed, redundant: lines.length > 2 } };
}
function classify(first: number, last: number, arm: number, x: number): EpicyclicClass {
  if (first === 0 && last === 0 && arm === 0) return 'at-rest';
  if (x === 0) return 'locked';
  if (arm === 0) return 'arm-at-rest';
  return first === 0 || last === 0 ? 'planetary' : 'differential';
}
const REDUNDANT = note('redundant-condition', 'One condition only repeats what the others already say.', 'constraints');
const LOCKED = note('locked-train', 'Nothing turns relative to anything else, so the whole train turns as one piece.', 'constraints');
const UNIT = note('unit-train-value', 'These two suns always turn together, so this train cannot change speed.', 'zA', 'zB', 'zC', 'zD');

/** The entries of row 3 for any x and y. With the right x and y they are the speeds of the train. */
export const rowThree = (row: RowOne, x: number, y: number): RowOne & { readonly arm: number } => ({ arm: y, first: row.first * x + y, planet: row.planet * x + y, last: row.last * x + y });

export function solveEpicyclic(input: SimpleTrainInput): Outcome<SimpleTrainData>;
export function solveEpicyclic(input: TwoSunTrainInput): Outcome<TwoSunTrainData>;
export function solveEpicyclic(input: EpicyclicInput): Outcome<SimpleTrainData> | Outcome<TwoSunTrainData>;
export function solveEpicyclic(input: EpicyclicInput): Outcome<SimpleTrainData> | Outcome<TwoSunTrainData> {
  if (input.layout === 'sun-planet-ring') return solveSimple(input);
  if (input.layout === 'two-sun-compound-planet') return solveTwoSun(input);
  return { status: 'invalid-input', diagnostics: [note('layout-unknown', 'Choose one of the two layouts.', 'layout')] };
}

function solveSimple(input: SimpleTrainInput): Outcome<SimpleTrainData> {
  const { zSun, zPlanet, zRing, module_m: m, constraints, planetCount: count } = input;
  const bad = [...checkTeeth({ zSun, zPlanet, zRing }), ...checkModule(m), ...checkConditions(constraints, ['sun', 'ring', 'arm', 'planet']), ...(count === undefined || goodCount(count) ? [] : [badCount('planetCount')])];
  if (bad.length) return { status: 'invalid-input', diagnostics: bad };
  const apart = checkCentre(input);
  if (apart.length) return { status: 'infeasible', diagnostics: apart };
  // With the arm held the planet is an idler between sun and ring.
  const held = solveTrain({ omegaIn_rad_s: 1, reverted: false, stages: [
    { zDriver: zSun, zDriven: zPlanet, mesh: 'external', module_m: m, driverIsPreviousDriven: false }, { zDriver: zPlanet, zDriven: zRing, mesh: 'internal', module_m: m, driverIsPreviousDriven: true }] });
  if (held.status !== 'valid') return { status: 'infeasible', diagnostics: held.diagnostics };
  const [first, planet, last] = held.data.shaftSpeeds_rad_s as [number, number, number], solved = solveTable({ sun: first, planet, ring: last, arm: 0 }, constraints);
  if (solved.status !== 'valid') return { status: solved.status, diagnostics: [solved.why] };
  const { x, y, speed, redundant } = solved.table, classification = classify(speed.sun, speed.ring, speed.arm, x), assembly = count === undefined ? undefined : assemblyOf(input, count);
  const point = (radius_m: number, omega: number): LinePoint => ({ radius_m, speed_m_s: Math.sign(omega) * pitchLineSpeed(omega, radius_m) + 0 });
  const diagnostics = [...(redundant ? [REDUNDANT] : []), ...(classification === 'locked' ? [LOCKED] : []),
    ...(assembly && !assembly.equallySpaced ? [note('planets-not-equally-spaced', `This train cannot hold ${count} equally spaced planets: ${zSun} + ${zRing} = ${zSun + zRing}, and ${zSun + zRing} / ${count} is not a whole number. Speeds are not affected.`, 'planetCount')] : []),
    ...(assembly && !assembly.neighboursClear ? [note('planets-overlap', `${count} planets of this size do not fit round the sun: neighbours would overlap. Speeds are not affected.`, 'planetCount', 'zPlanet')] : [])];
  return { status: 'valid', diagnostics, data: {
    omegaSun_rad_s: speed.sun, omegaRing_rad_s: speed.ring, omegaArm_rad_s: speed.arm, omegaPlanet_rad_s: speed.planet, tableX_rad_s: x, tableY_rad_s: y, classification, rowOne: { first, planet, last },
    speedLine: [point(pitchRadius(m, zSun), speed.sun), point(centreDistance(m, zSun, zPlanet, 'external'), speed.arm), point(pitchRadius(m, zRing), speed.ring)], ...(assembly ? { assembly } : {}) } };
}

function solveTwoSun(input: TwoSunTrainInput): Outcome<TwoSunTrainData> {
  const { zA, zB, zC, zD, module_m: m, constraints } = input;
  const bad = [...checkTeeth({ zA, zB, zC, zD }), ...checkModule(m), ...checkConditions(constraints, ['A', 'D', 'arm', 'planets'])];
  if (bad.length) return { status: 'invalid-input', diagnostics: bad };
  // With the arm held this is a reverted compound train, so G05 also judges whether the two suns share a centre.
  const pair = (zDriver: number, zDriven: number): TrainStage => ({ zDriver, zDriven, mesh: 'external', module_m: m, driverIsPreviousDriven: false });
  const held = solveTrain({ omegaIn_rad_s: 1, reverted: true, stages: [pair(zA, zB), pair(zC, zD)] });
  if (held.status !== 'valid') return { status: 'infeasible', diagnostics: [note('centre-distance-mismatch', `These two suns cannot share one centre: sun D needs ${sunDTeethFor(zA, zB, zC)} teeth.`, 'zA', 'zB', 'zC', 'zD')] };
  const [first, planet] = held.data.shaftSpeeds_rad_s as [number, number, number], unit = zA * zC === zB * zD, last = unit ? 1 : held.data.trainValue, extra = unit ? [UNIT] : []; // whole numbers decide the special case, not a rounded quotient
  const solved = solveTable({ A: first, planets: planet, D: last, arm: 0 }, constraints);
  if (solved.status !== 'valid') return { status: solved.status, data: { armHeldTrainValue: last }, diagnostics: [solved.why, ...extra] };
  const { x, y, speed, redundant } = solved.table, classification = classify(speed.A, speed.D, speed.arm, x);
  return { status: 'valid', diagnostics: [...(redundant ? [REDUNDANT] : []), ...(classification === 'locked' ? [LOCKED] : []), ...extra], data: {
    omegaA_rad_s: speed.A, omegaD_rad_s: speed.D, omegaArm_rad_s: speed.arm, omegaPlanets_rad_s: speed.planets, tableX_rad_s: x, tableY_rad_s: y, armHeldTrainValue: last, classification, rowOne: { first, planet, last } } };
}

/** Which numbers of equally spaced planets can be put in mesh, and which clear their neighbours. */
export function planetAssembly(input: AssemblyInput): Outcome<AssemblyData> {
  const { zSun, zPlanet, zRing, planetCounts } = input, wrong = planetCounts.findIndex((n) => !goodCount(n));
  const bad = [...checkTeeth({ zSun, zPlanet, zRing }), ...(wrong >= 0 ? [badCount(`planetCounts.${wrong}`)] : [])];
  if (bad.length) return { status: 'invalid-input', diagnostics: bad };
  const apart = checkCentre(input);
  if (apart.length) return { status: 'infeasible', diagnostics: apart };
  let most = 2; // two planets face each other across a sun of at least 3 teeth, so they always clear
  while (assemblyOf(input, most + 1).neighboursClear) most++; // ends: the room between neighbours falls to zero as the count grows
  return { status: 'valid', diagnostics: [], data: { assemblyByPlanetCount: Object.fromEntries(planetCounts.map((n) => [String(n), assemblyOf(input, n)])), mostPlanetsThatClear: most } };
}

/** Draft. Ideal train, steady speed, one member held: the powers sum to zero and give the output torque; the torques sum to zero and give the holding torque. */
export function solveTorques(input: TorqueInput): Outcome<TorqueData> {
  const { torque, ...train } = input, members = ['sun', 'ring', 'arm'] as const, bad: Diagnostic[] = [];
  if (!Number.isFinite(torque.torque_N_m)) bad.push(note('torque-not-finite', 'Enter the torque as a number.', 'torque.torque_N_m'));
  if (![...members, 'planet'].includes(torque.member)) bad.push(note('member-unknown', 'This train has no such member.', 'torque.member'));
  const speeds = solveEpicyclic(train as SimpleTrainInput);
  if (speeds.status === 'invalid-input' || bad.length) return { status: 'invalid-input', diagnostics: [...(speeds.status === 'invalid-input' ? speeds.diagnostics : []), ...bad] };
  if (speeds.status === 'infeasible' || speeds.status === 'underdetermined') return { status: speeds.status, diagnostics: speeds.diagnostics };
  if (speeds.status !== 'valid') throw new Error('G06 model: unexpected status ' + speeds.status);
  const d = speeds.data, w: Record<TorqueMember, number> = { sun: d.omegaSun_rad_s, ring: d.omegaRing_rad_s, arm: d.omegaArm_rad_s };
  const atRest = members.filter((k) => w[k] === 0), held = atRest[0], input_ = members.find((k) => k === torque.member), output = members.find((k) => k !== held && k !== input_);
  if (atRest.length !== 1 || !held || !input_ || input_ === held || !output) return { status: 'unsupported', diagnostics: [note('torque-needs-one-held-member', 'Torques are found here only when one of sun, ring and arm is held and the torque acts on one of the other two.', 'constraints', 'torque')] };
  const T: Record<TorqueMember, number> = { sun: 0, ring: 0, arm: 0 };
  T[input_] = torque.torque_N_m + 0;
  T[output] = (-T[input_] * w[input_]) / w[output] + 0;
  T[held] = -(T[input_] + T[output]) + 0;
  return { status: 'valid', diagnostics: speeds.diagnostics, data: {
    torqueSun_N_m: T.sun, torqueRing_N_m: T.ring, torqueArm_N_m: T.arm, heldMember: held, holdingTorque_N_m: T[held], outputMember: output, outputTorque_N_m: T[output],
    omegaSun_rad_s: w.sun, omegaRing_rad_s: w.ring, omegaArm_rad_s: w.arm, powerSun_W: T.sun * w.sun + 0, powerRing_W: T.ring * w.ring + 0, powerArm_W: T.arm * w.arm + 0, classification: d.classification } };
}
