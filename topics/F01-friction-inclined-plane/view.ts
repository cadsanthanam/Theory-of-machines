// F01 view: turns the model's SI results into the units, rounding, sentences and drawing geometry of the lesson screens.
// Every force, angle, state and acceleration comes from model.ts; this file only scales, places, rounds and words them.
// Rounding: forces to 0.1 N below 1000 N and to 1 N from 1000 N; angles to 0.1° in sentences and 0.01° in tables;
// accelerations, speeds and times to two decimals; coefficients to three.
import { DEG } from '../../src/shared/learning/authoring';
import type { Vec } from '../../src/shared/kinematics/arrows';
import type { Run } from '../../src/shared/scientific-run';
import { F01_DEFAULT_INPUT, query, solveBlock } from './model';
import type { BlockState, F01Data, F01Input, F01Sample, Quantity } from './model';

export { DEG };

/** A rounded number with a true minus sign, and never "−0.0". */
export function fig(x: number, decimals: number): string {
  const s = Math.abs(x).toFixed(decimals);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
/** A force in newtons without its unit. */
export const force = (x_N: number): string => fig(x_N, Math.abs(x_N) >= 999.95 ? 0 : 1);
export const newtons = (x_N: number): string => `${force(x_N)} N`;
/** An angle in degrees, one decimal, with its sign: for sentences. */
export const angle = (x_rad: number): string => `${fig(x_rad / DEG, 1)}°`;
/** An angle in degrees, two decimals: for tables. */
export const angleFine = (x_rad: number): string => `${fig(x_rad / DEG, 2)}°`;
export const two = (x: number): string => fig(x, 2);
/** A whole or half degree as it is set on a handle: "15°", "16.5°". */
export const handleDeg = (deg: number): string => `${Number(deg.toFixed(1))}°`;

export const upOrDown = (x: number): 'up the slope' | 'down the slope' => (x > 0 ? 'up the slope' : 'down the slope');

// The cases

/** The one crate of the lab. */
export const RIG = { massKg: 40, muStatic: 0.3, muKinetic: 0.25, gravityMPerS2: 9.81, runLengthM: 2 } as const;

/** A case in page units. `ropeDeg` is the angle of the push or pull above the ramp; without `mode` the force is `pushN`. */
export interface Case {
  readonly slopeDeg: number;
  readonly pushN?: number;
  readonly ropeDeg?: number;
  readonly mode?: 'start-up' | 'limit-down';
  readonly massKg?: number;
  readonly muStatic?: number;
  readonly muKinetic?: number;
  readonly runLengthM?: number;
}
export function inputOf(c: Case): F01Input {
  const { mode, pushN = 0, ropeDeg = 0 } = c;
  const base = {
    massKg: c.massKg ?? RIG.massKg, slopeRad: c.slopeDeg * DEG, muStatic: c.muStatic ?? RIG.muStatic,
    muKinetic: c.muKinetic ?? RIG.muKinetic, effortAngleRad: ropeDeg * DEG, gravityMPerS2: F01_DEFAULT_INPUT.gravityMPerS2, runLengthM: c.runLengthM ?? RIG.runLengthM,
  };
  return mode ? { ...base, effortMode: mode } : { ...base, effortMode: 'given', effortN: pushN };
}

/** The model's data for a case that has a state. Throws otherwise, so that a bad constant fails a test and never reaches a learner. */
export function dataOf(c: Case | F01Input): F01Data & { state: BlockState } {
  const r = solveBlock('effortMode' in c ? c : inputOf(c));
  if ((r.status !== 'valid' && r.status !== 'event-limited') || !r.data.state) throw new Error('F01 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as F01Data & { state: BlockState };
}
/** The model's always-present outputs (weight, friction angle, efforts), whether or not the case has a state. */
export function effortsOf(c: Case): F01Data {
  const r = solveBlock(inputOf(c));
  if (!r.data || r.data.weightN === undefined) throw new Error('F01 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as F01Data;
}
/** The value of an output that must exist. */
export function valueOf(q: Quantity): number {
  if (q.valueSI === null) throw new Error('F01 view: ' + q.reason);
  return q.valueSI;
}

// Words of a state

export type Family = 'held' | 'about to slip' | 'sliding';
export const FAMILIES: readonly Family[] = ['held', 'about to slip', 'sliding'];
export const familyOf = (state: BlockState): Family => (state === 'held' ? 'held' : state.startsWith('impending') ? 'about to slip' : 'sliding');
export const BADGES: Readonly<Record<Family, string>> = { held: 'Held', 'about to slip': 'About to slip', sliding: 'Sliding' };
export const CONTACT_LOST_BADGE = 'Contact lost';

export const CONTACT_LOST = 'The pull lifts the crate off the ramp.';
export const END_OF_RUN = `The crate has slid ${RIG.runLengthM} m and reached the end of its run. Press Reset this to start again.`;
export const PLAY_HELD = 'Nothing moves: the crate is held.';
export const NO_FRICTION_NEEDED = 'Held. No friction is needed: the forces balance on their own.';

/** The one sentence shown under the stage after each change. */
export function stateSentence(c: Case | F01Input): string {
  const r = solveBlock('effortMode' in c ? c : inputOf(c));
  if (r.diagnostics.some((d) => d.code === 'f01.contact-lost')) return CONTACT_LOST;
  const d = dataOf(c);
  const size = force(Math.abs(d.frictionN!)), way = upOrDown(d.frictionN!);
  switch (d.state) {
    case 'held':
      return d.frictionNeededNone ? NO_FRICTION_NEEDED : `Held. Friction ${size} N ${way}, of a possible ${force(d.frictionLimitN!)} N.`;
    case 'impending-up': return `About to slip up the slope. Friction ${size} N ${way}, at its limit.`;
    case 'impending-down': return `About to slip down the slope. Friction ${size} N ${way}, at its limit.`;
    default: {
      const going = d.state === 'sliding-up' ? 'up' : 'down';
      return d.frictionN === 0 ? `Sliding ${going} the slope. The ramp is smooth, so there is no friction.` : `Sliding ${going} the slope. Friction ${size} N ${way}.`;
    }
  }
}

/** The text alternative of the stage. */
export function stageText(c: Case): string {
  const d = dataOf(c), family = familyOf(d.state), moving = d.state.endsWith('up') ? 'up the slope' : 'down the slope';
  const applied = d.appliedForceN ?? 0;
  const effort = applied === 0 ? '' : c.mode || c.ropeDeg ? ` A rope pulls ${newtons(Math.abs(applied))} at ${angle((c.ropeDeg ?? 0) * DEG)} above the ramp.` : ` A push of ${newtons(Math.abs(applied))} ${upOrDown(applied)} along the ramp.`;
  const state = family === 'held' ? 'The crate is held.' : family === 'sliding' ? `The crate is sliding ${moving}.` : `The crate is about to slip ${moving}.`;
  const friction = d.frictionNeededNone ? 'no friction is needed' : d.frictionN === 0 ? 'no friction'
    : `friction ${newtons(Math.abs(d.frictionN!))} ${upOrDown(d.frictionN!)}` + (family === 'held' ? `, of a possible ${newtons(d.frictionLimitN!)}` : '');
  return `Ramp at ${angle(c.slopeDeg * DEG)}. ${state}${effort} Weight ${newtons(d.weightN)} down; the ramp pushes ${newtons(d.normalForceN!)} at right angles; ${friction}.`;
}

// Numbers beside the stage and the table of the runs tried (in More)

export function metrics(c: Case): readonly (readonly [string, string])[] {
  const d = dataOf(c);
  return [
    ['Normal force N', newtons(d.normalForceN!)],
    ['Friction needed (up the slope is positive)', newtons(d.frictionNeededN!)],
    ['Most friction available', newtons(d.frictionLimitN!)],
  ];
}

export const TABLE_HEADERS = ['Slope (°)', 'Push or pull (N)', 'Its angle above the ramp (°)', 'State', 'Normal force (N)', 'Friction needed, up the slope positive (N)', 'Limit (N)', 'Friction, up the slope positive (N)', 'Acceleration, up the slope positive (m/s²)'] as const;
export function tableRow(c: Case): readonly string[] {
  const d = dataOf(c);
  return [fig(c.slopeDeg, 2), force(d.appliedForceN ?? 0), fig(c.ropeDeg ?? 0, 2), BADGES[familyOf(d.state)], force(d.normalForceN!), force(d.frictionNeededN!), force(d.frictionLimitN!), force(d.frictionN!), two(d.accelerationMPerS2!)];
}

// The three activities of the Experiment

export type ActivityId = 'A001' | 'A002' | 'A003';
export interface Activity {
  readonly id: ActivityId;
  /** The label of the selector. */
  readonly title: string;
  readonly goal: string;
  readonly instruction: string;
  /** Offered before the first action; never marked. */
  readonly guess: { readonly question: string; readonly options: readonly string[] };
  readonly handle: { readonly label: string; readonly unit: string; readonly min: number; readonly max: number; readonly step: number; readonly start: number };
  readonly endOfRange: string;
  /** Whether a run can be played: a rope that only starts the crate has nothing to slide. */
  readonly play: boolean;
  /** The case that a handle value stands for. */
  readonly at: (value: number) => Case;
}
const A001_GUESS_DEG = 20, A002_SLOPE_DEG = 20, A002_GUESS_N = 200, A003_SLOPE_DEG = 20, A003_GUESS_DEG = 15;
export const ACTIVITIES: Readonly<Record<ActivityId, Activity>> = {
  A001: {
    id: 'A001', title: 'Tilt the ramp', goal: 'See when the crate stays as the ramp is tilted, and when friction has reached its limit.',
    instruction: 'Raise the end of the ramp and watch the friction arrow.',
    guess: { question: `At ${A001_GUESS_DEG}°, will the crate be held, about to slip, or will it slide?`, options: ['Held', 'About to slip', 'Slides'] },
    handle: { label: 'Slope of the ramp', unit: '°', min: 0, max: 30, step: 0.5, start: 15 },
    endOfRange: 'The ramp tilts from 0° to 30° on this rig.', play: true, at: (v) => ({ slopeDeg: v }),
  },
  A002: {
    id: 'A002', title: 'Push it up', goal: 'See how friction changes size and direction as you push harder.',
    instruction: 'Push along the ramp, a little harder each time.',
    guess: { question: `At a push of ${A002_GUESS_N} N, which way will friction act on the crate?`, options: ['Up the slope', 'Down the slope', 'No friction'] },
    handle: { label: 'Push along the ramp', unit: 'N', min: 0, max: 300, step: 10, start: 0 },
    endOfRange: 'The push goes up to 300 N on this rig.', play: true, at: (v) => ({ slopeDeg: A002_SLOPE_DEG, pushN: v }),
  },
  A003: {
    id: 'A003', title: 'Find the easiest pull', goal: 'Find the direction of pull that needs the least force.',
    instruction: 'Swing the rope and find the direction that needs the least force.',
    guess: { question: `Will a rope tilted a little upward, about ${A003_GUESS_DEG}°, need a smaller pull, a larger pull, or the same pull as a rope along the ramp?`, options: ['Smaller', 'Larger', 'The same'] },
    handle: { label: 'Angle of the rope above the ramp', unit: '°', min: 0, max: 50, step: 1, start: 0 },
    endOfRange: 'The rope swings from 0° to 50° on this rig.', play: false, at: (v) => ({ slopeDeg: A003_SLOPE_DEG, ropeDeg: v, mode: 'start-up' }),
  },
};

/** The friction angle of the crate on the rig, in radians. */
export const rigFrictionAngle = (): number => effortsOf({ slopeDeg: 0 }).frictionAngleRad;

/** The sentence of what was found, shown once `explored` is true. */
export function observation(id: ActivityId): string {
  const phi = angle(rigFrictionAngle());
  if (id === 'A001') return `Up to ${phi} friction grows only as much as it must. Beyond that it has reached its limit and the crate slides.`;
  if (id === 'A002') return `Friction first helps you hold the crate, then turns round and resists you. The crate starts up at ${newtons(valueOf(effortsOf({ slopeDeg: A002_SLOPE_DEG }).effortStartUpN))}.`;
  const d = effortsOf({ slopeDeg: A003_SLOPE_DEG }), below = Math.floor(rigFrictionAngle() / DEG);
  return `The least pull is ${newtons(valueOf(d.leastEffortStartUpN))}, with the rope ${phi} above the ramp, between the ${below}° and ${below + 1}° steps. That angle is the friction angle.`;
}

/** Whether the handle values tried so far show what the observation says. */
export function explored(id: ActivityId, tried: readonly number[]): boolean {
  const a = ACTIVITIES[id];
  if (id === 'A003') {
    const phi = rigFrictionAngle() / DEG;
    return tried.some((v) => v < phi) && tried.some((v) => v > phi);
  }
  const runs = tried.map((v) => dataOf(a.at(v)));
  if (id === 'A001') return runs.some((d) => d.state === 'held') && runs.some((d) => familyOf(d.state) === 'sliding');
  return runs.some((d) => d.state === 'held' && d.frictionN! > 0) && runs.some((d) => d.state === 'held' && d.frictionN! < 0) && runs.some((d) => d.state === 'sliding-up');
}

/** The least rope pull found so far and its angle: the hold mark of the third activity. */
export function holdMark(anglesDeg: readonly number[]): { readonly ropeDeg: number; readonly pullN: number; readonly text: string } | null {
  let best: { ropeDeg: number; pullN: number } | null = null;
  for (const ropeDeg of anglesDeg) {
    const pullN = dataOf(ACTIVITIES.A003.at(ropeDeg)).appliedForceN!;
    if (!best || pullN < best.pullN) best = { ropeDeg, pullN };
  }
  return best && { ...best, text: `Least so far: ${newtons(best.pullN)} at ${handleDeg(best.ropeDeg)}` };
}

/** The handle value each guess asks about. */
export const ASKED: Readonly<Record<ActivityId, number>> = { A001: A001_GUESS_DEG, A002: A002_GUESS_N, A003: A003_GUESS_DEG };

/**
 * Whether what answers the activity's guess may be shown: after a guess, or once the handle has been taken as far as the guess asks about,
 * or once what was tried completes the activity, which puts the finding on screen. The guess stays optional.
 */
export function revealed(id: ActivityId, guessed: boolean, tried: readonly number[]): boolean {
  return guessed || tried.some((v) => v >= ASKED[id]) || explored(id, tried);
}

/** The line under More while the answer waits. */
export const WAITING_LINES: Readonly<Record<ActivityId, string>> = {
  A001: `The friction angle appears after your guess, or once you have raised the ramp to ${A001_GUESS_DEG}°.`,
  A002: `The push at which friction is zero appears after your guess, or once you have pushed with ${A002_GUESS_N} N.`,
  A003: `The comparison of pulls appears after your guess, or once you have tilted the rope to ${A003_GUESS_DEG}°.`,
};

/** The lines of More, after the numbers. With `show` false, what answers the activity's guess is left out; the rules stay. */
export function moreLines(id: ActivityId, show = true): readonly string[] {
  const phi = angle(rigFrictionAngle());
  if (id === 'A001') {
    return [show ? `The rule tan φs = μs, so φs = ${phi} for μs = ${fig(RIG.muStatic, 2)}.` : 'The rule: tan φs = μs.', "While it is held, the ramp's total push leans by exactly the slope angle."];
  }
  if (id === 'A002') {
    const d = effortsOf({ slopeDeg: A002_SLOPE_DEG });
    // With no push the friction needed is the pull of the weight down the slope, so a push of that size needs none.
    const zero = Math.abs(dataOf({ slopeDeg: A002_SLOPE_DEG }).frictionNeededN!);
    return [
      'N = W cos α − F sin θ and F_need = W sin α − F cos θ.',
      'Three states: held, friction is what balance needs; about to slip, friction is μs N; sliding, friction is μk N against the sliding.',
      ...(show ? [`It just holds at ${newtons(valueOf(d.effortLimitDownN))}; friction is zero at ${newtons(zero)}.`] : []),
    ];
  }
  const normalAt = (ropeDeg: number) => newtons(dataOf(ACTIVITIES.A003.at(ropeDeg)).normalForceN!);
  return ['F = W sin(α + φs) / cos(θ − φs)', ...(show ? [`N falls as the rope tilts up: ${normalAt(0)} at 0°, ${normalAt(30)} at 30°.`, `The horizontal push for comparison: ${newtons(valueOf(effortsOf({ slopeDeg: A003_SLOPE_DEG }).horizontalStartUpN))}.`] : [])];
}

/** The settings of a run that the learner does not set: listed in More with m, μs, μk and g. */
export function hiddenSettings(id: ActivityId): readonly (readonly [string, string])[] {
  const force: Readonly<Record<ActivityId, string>> = { A001: 'none', A002: 'the size you set, along the ramp', A003: 'set by the lab to just start the crate up' };
  return [['Run length', `${RIG.runLengthM} m`], ['Push or pull', force[id]]];
}

/** For a released crate, its acceleration and the speed at the end of its run. Empty when nothing slides. */
export function slideLine(c: Case): string {
  const d = dataOf(c);
  if (familyOf(d.state) !== 'sliding' || d.timeToRunEndS === undefined) return '';
  return `Acceleration ${two(Math.abs(d.accelerationMPerS2!))} m/s² ${upOrDown(d.accelerationMPerS2!)}. After ${RIG.runLengthM} m, reached in ${two(d.timeToRunEndS)} s, the speed is ${two(Math.abs(d.speedAtRunEndMPerS!))} m/s.`;
}

// The released slide

/** The time at which a released crate reaches the end of its run, or null when nothing slides. */
export function slideEndS(c: Case): number | null {
  const d = dataOf(c);
  return familyOf(d.state) === 'sliding' ? d.queryEndS! : null;
}
/** Position and velocity along the ramp at time `timeS` after release, up the slope positive: the model's own query. */
export function motionAt(c: Case, timeS: number): F01Sample {
  const r = query({ result: solveBlock(inputOf(c)) } as Run<F01Input, F01Data>, timeS);
  if (r.status !== 'valid' || !r.data) throw new Error('F01 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as F01Sample;
}
/** The line under the stage while a crate slides. */
export function motionLine(c: Case, timeS: number): string {
  const s = motionAt(c, timeS);
  return `After ${two(s.timeS)} s: slid ${two(Math.abs(s.displacementM))} m ${upOrDown(s.velocityMPerS)}, moving at ${two(Math.abs(s.velocityMPerS))} m/s.`;
}

/** Playback of a sliding crate can be slowed by this factor, and the scrubber moves in these steps. */
export const PLAYBACK_SLOWDOWN = 4;
export const SCRUB_STEP_S = 0.01;
export const PLAYBACK_NOTE = `Slowed ${PLAYBACK_SLOWDOWN} times`;

// Stage geometry. Stage units are those of the SVG view box, with y downward.

export const STAGE = { width: 640, height: 600, foot: [60, 390] as Vec, rampLength: 520, rampM: 5, crateStartM: 2.5, crateSide: 52 } as const;
/** One force scale for all three activities: 400 N is 40 percent of the drawn ramp length. It never changes. */
export const UNITS_PER_N = (0.4 * STAGE.rampLength) / 400;
export const SCALE_BAR = { forceN: 100, length: 100 * UNITS_PER_N, label: '100 N' } as const;
export interface Arrow { readonly from: Vec; readonly to: Vec }
const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1]];
const times = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k];

/** Where everything is drawn when the crate has slid `slidM` up the ramp (negative: down it). */
export function scene(c: Case, slidM = 0) {
  const d = dataOf(c), a = c.slopeDeg * DEG, theta = (c.ropeDeg ?? 0) * DEG;
  const up: Vec = [Math.cos(a), -Math.sin(a)], out: Vec = [-Math.sin(a), -Math.cos(a)];
  const perM = STAGE.rampLength / STAGE.rampM;
  const centre = add(add(STAGE.foot, times(up, (STAGE.crateStartM + slidM) * perM)), times(out, STAGE.crateSide / 2));
  const arrow = (v: Vec): Arrow => ({ from: centre, to: add(centre, v) });
  const normal = times(out, d.normalForceN! * UNITS_PER_N), friction = times(up, d.frictionN! * UNITS_PER_N);
  const applied = d.appliedForceN ?? 0, effort = times(add(times(up, Math.cos(theta)), times(out, Math.sin(theta))), applied * UNITS_PER_N);
  // A push along the ramp ends at the lower face of the crate, so that a small push is not hidden inside it and its tail can be dragged.
  // A rope starts at the centre of the crate.
  const rope = c.mode !== undefined || theta !== 0, face = add(centre, times(up, -STAGE.crateSide / 2));
  return {
    foot: STAGE.foot,
    top: add(STAGE.foot, times(up, STAGE.rampLength)),
    ground: [STAGE.foot, add(STAGE.foot, [STAGE.rampLength, 0])] as const,
    slopeLabel: angle(a),
    massLabel: `${c.massKg ?? RIG.massKg} kg`,
    crate: { centre, side: STAGE.crateSide, turnDeg: -c.slopeDeg },
    weight: arrow([0, d.weightN * UNITS_PER_N]),
    normal: arrow(normal),
    /** Zero friction is drawn as a small ring marked "0", not as an arrow. */
    friction: d.frictionN === 0 ? null : arrow(friction),
    reaction: arrow(add(normal, friction)),
    effort: applied === 0 ? null : rope ? arrow(effort) : ({ from: add(face, times(effort, -1)), to: face } satisfies Arrow),
  };
}

// The figures of the written sections. Stage B draws them from these cases; the sentences are their text alternatives.

export const RAMP_FIGURE = { slopeDeg: 15 } as const;
export const ROPE_FIGURE = { slopeDeg: 20, pushN: 100, ropeDeg: 25 } as const;
/** The slope of the pictures that show the preset crate sliding or pushed. */
export const FIGURE_SLOPE_DEG = 20;
export const BAR_FIGURE_SLOPES = [10, 15, 20] as const;
export const TURN_FIGURE_PUSHES = [50, 200] as const;
export const LIFT_PULL_N = 400;

const barValues = () => BAR_FIGURE_SLOPES.map((slopeDeg) => {
  const d = dataOf({ slopeDeg });
  return { slopeDeg, needN: d.frictionNeededN!, limitN: d.frictionLimitN!, held: d.state === 'held' };
});
const phiSlopeDeg = (): number => rigFrictionAngle() / DEG;

export interface FigureText { readonly title: string; readonly alt: string; readonly labels?: readonly string[] }

export function figureTexts(): Readonly<Record<string, FigureText>> {
  const ramp = RAMP_FIGURE.slopeDeg, rope = dataOf(ROPE_FIGURE), bars = barValues(), phi = rigFrictionAngle();
  const [low, mid, high] = bars as [ReturnType<typeof barValues>[number], ReturnType<typeof barValues>[number], ReturnType<typeof barValues>[number]];
  const [soft, hard] = TURN_FIGURE_PUSHES.map((pushN) => dataOf({ slopeDeg: FIGURE_SLOPE_DEG, pushN })) as [F01Data, F01Data];
  const held = dataOf({ slopeDeg: ramp }), edge = dataOf({ slopeDeg: phiSlopeDeg() }), slide = dataOf({ slopeDeg: FIGURE_SLOPE_DEG });
  const three = dataOf({ slopeDeg: FIGURE_SLOPE_DEG, mode: 'start-up' }), best = valueOf(three.leastEffortStartUpN), flat = valueOf(three.horizontalStartUpN);
  return {
    loadingRamp: {
      title: 'The crate on the loading ramp',
      alt: `A ${RIG.massKg} kg crate rests on a ramp that rises to the right at ${ramp}°. Two small arrows at the crate show the positive directions: up the slope along the ramp, and away from the ramp at right angles to it.`,
      labels: [`${ramp}°`, `${RIG.massKg} kg`, '+ along the ramp', '+ away from the ramp'],
    },
    fourForces: {
      title: 'The crate alone, with its four forces',
      alt: `The crate drawn on its own on a ${ROPE_FIGURE.slopeDeg}° ramp, held. Four arrows: its weight, ${newtons(rope.weightN)}, straight down; the rope's pull, ${ROPE_FIGURE.pushN} N, at ${ROPE_FIGURE.ropeDeg}° above the ramp; the ramp's normal push, ${newtons(rope.normalForceN!)}, at right angles to the ramp; friction, ${newtons(rope.frictionN!)}, up the slope along the ramp.`,
      labels: [`W = ${newtons(rope.weightN)}`, `F = ${ROPE_FIGURE.pushN} N`, `N = ${newtons(rope.normalForceN!)}`, `F_f = ${newtons(rope.frictionN!)}`, `α = ${ROPE_FIGURE.slopeDeg}°`, `θ = ${ROPE_FIGURE.ropeDeg}°`, 'Held', '+ up the slope', '+ away from the ramp', SCALE_BAR.label],
    },
    neededAndAvailable: {
      title: 'Needed and available',
      alt: `Bar pairs for three slopes. At ${low.slopeDeg}° friction needs ${newtons(low.needN)} of a possible ${newtons(low.limitN)}: held. At ${mid.slopeDeg}° it needs ${newtons(mid.needN)} of ${newtons(mid.limitN)}: held. At ${high.slopeDeg}° it needs ${newtons(high.needN)} but only ${newtons(high.limitN)} is available: the crate slides.`,
      labels: [...bars.flatMap((b) => [`${b.slopeDeg}°`, b.held ? 'Held' : 'Slides', newtons(b.needN), newtons(b.limitN)]), 'friction needed', 'most available (μs N)', SCALE_BAR.label],
    },
    frictionTurnsRound: {
      title: 'Friction turns round',
      alt: `Two pictures of the crate on a ${FIGURE_SLOPE_DEG}° ramp. Pushed up with ${TURN_FIGURE_PUSHES[0]} N, it is held and friction is ${newtons(Math.abs(soft.frictionN!))} ${upOrDown(soft.frictionN!)}. Pushed up with ${TURN_FIGURE_PUSHES[1]} N, it is still held, but friction is ${newtons(Math.abs(hard.frictionN!))} ${upOrDown(hard.frictionN!)}.`,
      labels: [`${newtons(Math.abs(soft.frictionN!))} ${upOrDown(soft.frictionN!)}`, `${newtons(Math.abs(hard.frictionN!))} ${upOrDown(hard.frictionN!)}`, 'Held', SCALE_BAR.label],
    },
    stateBadges: {
      title: 'The four state badges',
      alt: `Four badges. Held: on a ${ramp}° ramp friction is ${newtons(held.frictionN!)} up the slope. About to slip: at ${angle(phi)} friction is ${newtons(edge.frictionN!)}, its limit. Sliding: on ${FIGURE_SLOPE_DEG}° friction is ${newtons(slide.frictionN!)} up the slope as the crate moves down. Contact lost: a pull of ${LIFT_PULL_N} N straight off the ${FIGURE_SLOPE_DEG}° ramp lifts the crate away.`,
      labels: ['Held', 'About to slip', 'Sliding', CONTACT_LOST_BADGE],
    },
    frictionAngleWedge: {
      title: 'The friction-angle wedge',
      alt: `The ramp's total push R and a wedge that leans ${angle(phi)} each side of the normal. On a ${ramp}° ramp R leans ${fig(held.reactionTiltRad! / DEG, 0)}°, inside the wedge: the crate is held. At ${angle(phi)} R lies on the edge of the wedge: the crate is about to slip.`,
      labels: ['φs', 'Held', 'About to slip', `${fig(held.reactionTiltRad! / DEG, 0)}°`, angle(phi)],
    },
    threeWays: {
      title: 'Three ways to start the crate up',
      alt: `The crate on a ${FIGURE_SLOPE_DEG}° ramp with three ways to start it up, drawn to one scale: ${newtons(three.appliedForceN!)} along the ramp, ${newtons(best)} with a rope ${angle(phi)} above the ramp, ${newtons(flat)} pushing horizontally.`,
      labels: [newtons(three.appliedForceN!), newtons(best), newtons(flat), SCALE_BAR.label],
    },
  };
}

/** The worked problem that opens the lab at its own case. */
export const LAB_LINK = { problemId: 'F01-P001', to: '/lab/F01/experiment', label: 'Open this case in the lab', activity: 'A002' as ActivityId, value: ACTIVITIES.A002.handle.start };
