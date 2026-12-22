// M01 Plant station, "Assembly line" (station 1): the joints of the engine exhibit that station 4 shows too, as pure state and sentences (guess, test, explain, what did you learn).
// No React, no three.js and no clock, so the poster rung and the unit tests load none of the 3D code. The motion of each joint comes from the M04 slider-crank model
// (the same engine as station 4: crank 40 mm, rod 140 mm, in line); what each kind of joint allows, and its freedoms and restraints, come from the M01 joint model
// (model.ts: pose of a revolute or a prismatic pair). Kinematics only (chapter SSOT PV14). DRAFT: the choice of this engine for station 1, the three joints and the
// wording are proposals (OI-09, OI-10, OI-11), not faculty-approved. Not shown here: a bolted joint (it is in the 2D Experiment), the cam and spring
// follower, the windscreen wiper.
// The M04 model is the only thing this station takes from M04, and this file is the only one in M01 that reads it: the exhibit's drawing code is shared
// (src/shared/plant/engine/) and is given its poses from here.
import { queryAt, runOf } from '../M04-single-slider-crank-inversions/model';
import type { Pose as SliderPose, SliderCrankInput } from '../M04-single-slider-crank-inversions/model';
import type { EngineMotion, EnginePose } from '../../src/shared/plant/engine/engineView';
import type { SchematicProps } from '../../src/shared/plant/engine/EngineSchematic';
import { coordLabel, home, joints, pose as jointPose } from './model';
import type { Joint } from './model';

export const MM = 1000, DEG = Math.PI / 180;
/** The engine of this station is the one station 4 starts on: a 40 mm crank and a 140 mm rod, in line (chapter SSOT M01 and M04; r = 40 mm is `[Source]`). A test holds the two stations to the same lengths. */
export const CRANK_MM = 40, ENGINE_ROD_MM = 140;
export const START_DEG = 60;
/** That engine as the M04 model takes it: metres, the cylinder line through the crank pivot, the piston on the far side of the crank. */
const ENGINE_INPUT: SliderCrankInput = { r: CRANK_MM / MM, l: ENGINE_ROD_MM / MM, e: 0, branch: 1 };

export type JointId = 'crankpin' | 'pistonpin' | 'cylinder';
export interface JointInfo {
  readonly id: JointId;
  readonly name: string;
  /** The two parts the joint connects, as the learner reads them. */
  readonly parts: readonly [string, string];
  /** The kind of pair in the M01 joint model. */
  readonly pair: Joint;
  /** The kind of pair the two surfaces would make by themselves, where the rest of the engine takes a freedom away. */
  readonly alone?: Joint;
}
export const JOINTS: readonly JointInfo[] = [
  { id: 'crankpin', name: 'Crank pin', parts: ['crank', 'connecting rod'], pair: 'R' },
  { id: 'pistonpin', name: 'Piston pin', parts: ['connecting rod', 'piston'], pair: 'R' },
  { id: 'cylinder', name: 'Piston in its cylinder', parts: ['piston', 'frame'], pair: 'P', alone: 'C' },
];
/** A round piston in a round bore is a cylindrical pair by itself; the piston pin and the rod take the turning away (lesson.ts, "Lower pairs", says the same). */
export const CONDITION = 'The round bore alone would also let the piston turn. The piston pin and the connecting rod prevent that, so in the assembled engine the piston and cylinder behave as a sliding pair.';
export const START_JOINT: JointId = 'crankpin';
export const infoOf = (id: JointId): JointInfo => JOINTS.find(j => j.id === id)!;

export type Guess = 'turn' | 'slide' | 'both';
export const GUESSES: readonly Guess[] = ['turn', 'slide', 'both'];
export const guessLabel = (g: Guess): string => (g === 'turn' ? 'Only turn' : g === 'slide' ? 'Only slide' : 'Turn and slide');
/** What the M01 model says the pair allows: a revolute turns and does not slide, a prismatic slides and does not turn. */
export const allowedOf = (id: JointId): 'turn' | 'slide' => (jointsAllow(infoOf(id).pair).includes('gRad') ? 'turn' : 'slide');
const jointsAllow = (pair: Joint) => joints[pair].coords;

export const arrive = 'Turn the crank and watch the joint.';
export const caveat = 'Ideal rigid parts and frictionless joints. Only the motion each joint allows is shown; no force, friction or wear is modelled. A draft: the engine and the three joints are proposals.';

// ---- what the shared engine exhibit draws at this station, all from the M04 model ----
/** The pose of the chain at a crank angle, in millimetres from the crank pivot: crank pin A, piston pin B, and B's distance along the cylinder. */
export function poseMm(deg: number): EnginePose {
  const q = queryAt(ENGINE_INPUT, deg * DEG) as SliderPose;
  return { a: [q.A![0] * MM, q.A![1] * MM], b: [q.B![0] * MM, q.B![1] * MM], x: q.x! * MM };
}
const ENGINE_RUN = runOf(ENGINE_INPUT);
/** The piston pin's distance from the crank pivot at the inner and the outer end of its travel, in whole millimetres. */
export const INNER_MM = Math.round(ENGINE_RUN.xMin! * MM), OUTER_MM = Math.round(ENGINE_RUN.xMax! * MM);
/** For the 3D scene: the rod and the live pose. This station never shows the stroke, so it passes no stroke gauge. */
export const MOTION: EngineMotion = { rodMm: ENGINE_ROD_MM, pose: (_crankMm, deg) => poseMm(deg) };
/** For the still-image view: the flat drawing of the same engine at a crank angle. */
export function schematicAt(deg: number): SchematicProps {
  const p = poseMm(deg);
  return { crankMm: CRANK_MM, rodMm: ENGINE_ROD_MM, a: p.a, b: p.b, xMin: ENGINE_RUN.xMin! * MM, xMax: ENGINE_RUN.xMax! * MM, strokeMm: Math.round(ENGINE_RUN.stroke! * MM) };
}

// ---- the motion of each joint, from the M04 model ----
const rodDeg = (deg: number): number => ((queryAt(ENGINE_INPUT, deg * DEG) as SliderPose).theta3 ?? 0) / DEG;
const sliderMm = (deg: number): number => ((queryAt(ENGINE_INPUT, deg * DEG) as SliderPose).x ?? 0) * MM;
/** How far the two parts of the joint have turned relative to each other, in degrees, since the crank stood at 0 degrees. */
export function turnOf(id: JointId, deg: number): number {
  if (id === 'crankpin') return deg - rodDeg(deg) + rodDeg(0);
  if (id === 'pistonpin') return rodDeg(deg) - rodDeg(0);
  return 0;
}
/** How far the two parts have slid relative to each other along the joint, in mm, since the crank stood at 0 degrees. */
export const slideOf = (id: JointId, deg: number): number => (id === 'cylinder' ? sliderMm(deg) - sliderMm(0) : 0);

/** The whole range of each motion over one turn of the crank: the largest minus the smallest value, sampled every degree. Worked out once. */
interface Range { readonly turn: number; readonly slide: number }
const ranges = new Map<JointId, Range>();
export function rangeOf(id: JointId): Range {
  let r = ranges.get(id);
  if (!r) {
    let tLo = Infinity, tHi = -Infinity, sLo = Infinity, sHi = -Infinity;
    for (let d = 0; d <= 360; d++) { const t = turnOf(id, d), s = slideOf(id, d); tLo = Math.min(tLo, t); tHi = Math.max(tHi, t); sLo = Math.min(sLo, s); sHi = Math.max(sHi, s); }
    r = { turn: tHi - tLo, slide: sHi - sLo }; ranges.set(id, r);
  }
  return r;
}

// ---- state ----
const BINS = 12; // the turn of the crank in 30 degree positions: the test is a full turn
export interface JointRecord {
  /** The learner's optional guess; null when none was made. Never marked right or wrong in colour or score. */
  readonly guess: Guess | null;
  /** Bit mask of the 30 degree crank positions the joint has been watched in. */
  readonly seen: number;
}
export interface StationSnapshot {
  readonly joint: JointId;
  /** The crank angle in degrees, 0 to 360. */
  readonly deg: number;
  readonly records: Readonly<Record<JointId, JointRecord>>;
  /** Show the joint type: the pair's name, freedoms and restraints from the M01 model. Display only. */
  readonly rule: boolean;
}
const wrap = (d: number) => ((d % 360) + 360) % 360;
const bit = (deg: number) => 1 << (Math.floor(wrap(deg) / 30) % BINS);
const blank: JointRecord = { guess: null, seen: bit(START_DEG) };
export const startSnapshot: StationSnapshot = { joint: START_JOINT, deg: START_DEG, records: { crankpin: blank, pistonpin: blank, cylinder: blank }, rule: false };

const FULL = (1 << BINS) - 1;
export const isTested = (rec: JointRecord): boolean => (rec.seen & FULL) === FULL;
export const testedCount = (s: StationSnapshot): number => JOINTS.filter(j => isTested(s.records[j.id])).length;
export const allTested = (s: StationSnapshot): boolean => testedCount(s) === JOINTS.length;
export const positionsSeen = (rec: JointRecord): number => { let c = 0; for (let x = rec.seen; x; x >>= 1) c += x & 1; return c; };

// ---- state changes: each returns a patch for the store ----
export const chooseJoint = (s: StationSnapshot, joint: JointId): Partial<StationSnapshot> => (joint === s.joint ? {} : { joint });
/** An optional guess, allowed until the joint is tested. Choosing it again clears it. */
export function setGuess(s: StationSnapshot, guess: Guess): Partial<StationSnapshot> {
  const rec = s.records[s.joint];
  if (isTested(rec)) return {};
  return { records: { ...s.records, [s.joint]: { ...rec, guess: rec.guess === guess ? null : guess } } };
}
/** Turn the crank to an angle, the short way. A turn of up to a quarter circle is one continuous motion (every position on the way was passed); a bigger jump counts only where it lands. */
export function turnTo(s: StationSnapshot, degrees: number): Partial<StationSnapshot> {
  const rec = s.records[s.joint], delta = ((wrap(degrees) - s.deg + 540) % 360) - 180, deg = wrap(s.deg + delta);
  let seen = rec.seen | bit(deg);
  if (Math.abs(delta) <= 90) { const n = Math.ceil(Math.abs(delta) / 5); for (let i = 1; i < n; i++) seen |= bit(s.deg + (delta * i) / n); }
  if (Math.abs(deg - s.deg) < 1e-9 && seen === rec.seen) return {};
  return { deg, records: seen === rec.seen ? s.records : { ...s.records, [s.joint]: { ...rec, seen } } };
}
export const toggleRule = (s: StationSnapshot): Partial<StationSnapshot> => ({ rule: !s.rule });

// ---- sentences, all from the models ----
export function question(id: JointId): string {
  const j = infoOf(id);
  return `${j.name}: it joins the ${j.parts[0]} and the ${j.parts[1]}. How can they move relative to each other${j.alone ? ' in the assembled engine' : ''}?`;
}
export const foundText = (rec: JointRecord): string => `Positions seen: ${positionsSeen(rec)} of ${BINS}`;
/** Live readout: how far the parts of the chosen joint have turned and slid relative to each other since the crank stood at 0 degrees. */
export const readout = (id: JointId, deg: number): string => `Turned ${Math.round(turnOf(id, deg))}° · Slid ${Math.abs(slideOf(id, deg)).toFixed(1)} mm`;
/** The pair as the M01 model describes it: its name, the motion it allows, its freedoms and its restraints. */
export function pairOf(id: JointId): { name: string; motion: string; freedoms: number; restraints: number } {
  const pair = infoOf(id).pair, p = jointPose(home(pair));
  return { name: joints[pair].name, motion: joints[pair].coords.map(k => coordLabel[k].toLowerCase()).join(' and '), freedoms: p.f, restraints: p.c };
}
export function headline(id: JointId): string {
  const j = infoOf(id), r = rangeOf(id);
  return allowedOf(id) === 'turn'
    ? `The ${j.name.toLowerCase()} only turned: the ${j.parts[0]} and the ${j.parts[1]} turned through ${Math.round(r.turn)}° relative to each other, and nothing slid.`
    : `The ${j.name.toLowerCase()} only slid: the ${j.parts[0]} travelled ${Math.round(r.slide)} mm along the cylinder, and did not turn.`;
}
/** The condition under which the joint is the pair the station names, with the freedoms the surfaces alone would leave. Empty where the joint needs no condition. */
export function conditionOf(id: JointId): string {
  const alone = infoOf(id).alone;
  return alone ? `${CONDITION} By themselves the round piston and bore are a ${joints[alone].name.toLowerCase()} pair with ${jointPose(home(alone)).f} freedoms.` : '';
}
export function modelLine(id: JointId): string {
  const p = pairOf(id);
  if (infoOf(id).alone) return `In the assembled engine it behaves as a ${p.name.toLowerCase()} (sliding) pair: ${p.freedoms} freedom (${p.motion}) and ${p.restraints} restraints. ${conditionOf(id)}`;
  return `The joint model calls this a ${p.name.toLowerCase()} pair: ${p.freedoms} freedom (${p.motion}) and ${p.restraints} restraints.`;
}
/** Whether the guess matched, in plain words. Empty when no guess was made. Neutral in tone: a miss is information, not a failure. */
export function guessLine(id: JointId, rec: JointRecord): string {
  if (rec.guess === null) return '';
  const allowed = allowedOf(id);
  if (infoOf(id).alone && rec.guess === 'both') return `You guessed ${guessLabel(rec.guess).toLowerCase()}: the bore alone would allow that, but here the pin and the rod leave only sliding.`;
  return rec.guess === allowed ? `You guessed ${guessLabel(rec.guess).toLowerCase()}: that matches.` : `You guessed ${guessLabel(rec.guess).toLowerCase()}; it allows only ${allowed === 'turn' ? 'turning' : 'sliding'}. Show the joint type explains why.`;
}
/** The outcome line after the test. Empty before the test is done. */
export function outcome(s: StationSnapshot): string {
  const rec = s.records[s.joint];
  if (!isTested(rec)) return '';
  return [headline(s.joint), modelLine(s.joint), guessLine(s.joint, rec)].filter(Boolean).join(' ');
}
/** The arithmetic behind the joint type, for the equation on request. */
export function equation(id: JointId): string {
  const p = pairOf(id);
  return `restraints = 6 − freedoms = 6 − ${p.freedoms} = ${p.restraints}: a ${p.name.toLowerCase()} pair leaves only ${p.motion}${infoOf(id).alone ? ' (in the assembled engine)' : ''}`;
}
/** What did you learn: shown when all three joints are tested. Draft wording of the chapter's M01 take-away `[New]`, limited to what this station shows. */
export function learned(s: StationSnapshot): string {
  if (!allTested(s)) return '';
  const parts = JOINTS.map(j => (allowedOf(j.id) === 'turn' ? `${j.name.toLowerCase()}: only turns (${Math.round(rangeOf(j.id).turn)}°)` : `${j.name.toLowerCase()}: only slides (${Math.round(rangeOf(j.id).slide)} mm)`)).join('; ');
  return `You found: ${parts}. In this engine each of these three joints allows exactly one motion. ${CONDITION} A joint is defined by the motion it allows, so look at the whole machine and not only at the two surfaces.`;
}
export const progressText = (s: StationSnapshot): string => `Joints tested: ${testedCount(s)} of ${JOINTS.length}`;
