// F04 view: turns the model's SI results into the units, rounding, sentences and drawing geometry of the lesson screens.
// Every pair count, force, pressure, torque, power, state, speed, time and energy comes from a model (this topic's, and F03's query for
// the pressure along a face); this file only converts, places, rounds and words them. The one force it works out, the push at the
// pressure limit of the sizing figure, is scaled from the model's pressure (SSOT 5.5-F35).
// Rounding (topic SSOT 2.5): torques to 0.01 N·m below 100 N·m and to 0.1 N·m from there; forces to 0.1 N below 1000 N and to 1 N from
// there; power to the whole watt below 1000 W and in kW to two decimals from there; pressure in MPa to three decimals; sizes in mm to one
// decimal, two where two are compared; times to 0.001 s; angular speeds to 0.1 rad/s; energy to the whole joule; percentages to 0.1.
import type { Vec } from '../../src/shared/kinematics/arrows';
import type { Run } from '../../src/shared/scientific-run';
import { query as faceQuery, solveRubbingFace } from '../F03-pivot-collar-bearings/model';
import type { F03Data, F03Input } from '../F03-pivot-collar-bearings/model';
import { F04_DEFAULT_INPUT, QUERY_SPAN, leadingAssumption, query, solveClutch } from './model';
import type { Assumption, ClutchState, Driving, F04Data, F04Input, F04Sample, F04SlipCase, Quantity } from './model';

export const DEG = Math.PI / 180;

// Rounding. A true minus sign, never "−0", and no space between thousands (the lesson prints "33750 J").

export function fig(x: number, decimals: number): string {
  const s = Math.abs(x).toFixed(decimals);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
export const trim = (s: string): string => (s.includes('.') ? s.replace(/\.?0+$/, '') : s);
/** A force in newtons without its unit; "600", not "600.0". */
export const force = (x_N: number): string => fig(x_N, Math.abs(x_N) >= 999.95 ? 0 : 1).replace(/\.0$/, '');
/** A torque in N·m without its unit. */
export const torque = (m_Nm: number): string => fig(m_Nm, Math.abs(m_Nm) >= 99.995 ? 1 : 2);
/** A power with its unit. */
export const power = (p_W: number): string => (Math.abs(p_W) >= 999.5 ? `${fig(p_W / 1000, 2)} kW` : `${fig(p_W, 0)} W`);
/** A pressure in MPa without its unit. */
export const pressure = (p_Pa: number): string => fig(p_Pa / 1e6, 3);
/** A size in millimetres without its unit, to one decimal, and to two where two sizes are compared. */
export const mm = (x_m: number): string => fig(1000 * x_m, 1);
export const mmFine = (x_m: number): string => fig(1000 * x_m, 2);
/** A given size in millimetres without its unit, with no ".0": "80". */
export const size = (x_m: number): string => trim(fig(1000 * x_m, 2));
export const time = (t_s: number): string => fig(t_s, 3);
export const speed = (w_radPerS: number): string => fig(w_radPerS, 1);
export const energy = (e_J: number): string => fig(e_J, 0);
export const angle = (rad: number): string => trim(fig(rad / DEG, 1));
export const gain = (g: number): string => fig(g, 2);

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'] as const;
const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
/** A small whole number in words, for a sentence. */
export const inWords = (n: number): string => WORDS[n] ?? String(n);

// The cases

export const ASSUMPTIONS: readonly Assumption[] = ['uniformWear', 'uniformPressure'];
export const ASSUMPTION_NAMES: Readonly<Record<Assumption, string>> = { uniformWear: 'uniform wear', uniformPressure: 'uniform pressure' };
export const FACE_NAMES: Readonly<Record<Assumption, string>> = { uniformWear: 'run-in faces', uniformPressure: 'new faces' };

/** The clutch the topic follows, which is the lab's: the model's entry values. */
export const RIG = {
  discsDrivingSide: F04_DEFAULT_INPUT.discsDrivingSide, discsDrivenSide: F04_DEFAULT_INPUT.discsDrivenSide,
  springForceN: F04_DEFAULT_INPUT.springForceN, mu: F04_DEFAULT_INPUT.mu, innerRadiusM: F04_DEFAULT_INPUT.innerRadiusM,
  outerRadiusM: F04_DEFAULT_INPUT.outerRadiusM, demandedTorqueNm: F04_DEFAULT_INPUT.demandedTorqueNm!,
} as const;

/** The rig with some of its values changed. */
export const inputOf = (change: Partial<F04Input> = {}): F04Input => ({ ...F04_DEFAULT_INPUT, ...change });

/** One pair of the rig's rings as a cone, or flat at 90°, with no torque asked for. */
export function coneInput(halfAngleRad: number, change: Partial<F04Input> = {}): F04Input {
  const { demandedTorqueNm: _, ...base } = F04_DEFAULT_INPUT;
  void _;
  return { ...base, clutch: 'cone', discsDrivingSide: 1, discsDrivenSide: 1, halfAngleRad, ...change };
}

/** The push of the third activity: the faces then pass 120 N·m with run-in faces (SSOT 2.3). */
export const SLIP_FORCE_N = 2000;
export const SLIP_ROTORS: Omit<F04SlipCase, 'driving'> = {
  inertiaDrivingKgM2: 0.5, speedDrivingRadPerS: 150, inertiaDrivenKgM2: 1.5, speedDrivenRadPerS: 0, slipTorque: 'capacity',
};
export function slipInput(driving: Driving = 'free'): F04Input {
  const { demandedTorqueNm: _, ...base } = F04_DEFAULT_INPUT;
  void _;
  return { ...base, springForceN: SLIP_FORCE_N, slip: { ...SLIP_ROTORS, driving } };
}

/** The model's data for a case. Throws otherwise, so that a bad constant fails a test and never reaches a learner. */
export function dataOf(p: F04Input = F04_DEFAULT_INPUT): F04Data {
  const r = solveClutch(p);
  if (r.status !== 'valid') throw new Error('F04 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
}
/** The value of an output that must exist. */
export function valueOf(q: Quantity | undefined): number {
  if (!q || q.valueSI === null) throw new Error('F04 view: ' + (q?.reason ?? 'no value'));
  return q.valueSI;
}
export function stateOf(p: F04Input = F04_DEFAULT_INPUT): ClutchState {
  const s = dataOf(p).clutchState;
  if (s.status !== 'valid') throw new Error('F04 view: ' + s.reason);
  return s.value;
}
/** The model's query at a time after the clutch is let in. */
export function sampleOf(p: F04Input, tSI: number): F04Sample {
  const r = query({ input: { parametersSI: p }, result: solveClutch(p) } as Run<F04Input, F04Data>, tSI);
  if (r.status !== 'valid') throw new Error('F04 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
}

// State sentences (SSOT 2.6; the manuscript's Experiment block)

export const BADGES: Readonly<Record<ClutchState, string>> = {
  disengaged: 'Disengaged', 'engaged-no-slip': 'Holds', 'on-the-point-of-slipping': 'On the point of slipping', 'engaged-slipping': 'Slips',
};
export const DISENGAGED_SENTENCE = 'Disengaged: the pedal is down, the faces are apart, and nothing is passed on.';
export const SMOOTH_SENTENCE = 'With no friction the clutch can carry no torque, however hard the spring.';
export const EQUAL_SPEEDS_SENTENCE = 'Both sides already turn together: the clutch does not slip and no heat is made.';
export const NEVER_LOCKS_SENTENCE = 'With no friction torque the two sides would never meet.';

const withFaces = (a: Assumption): string => `with ${FACE_NAMES[a]} (${ASSUMPTION_NAMES[a]})`;
const otherOf = (a: Assumption): Assumption => (a === 'uniformWear' ? 'uniformPressure' : 'uniformWear');
const WOULD: Readonly<Record<ClutchState, string>> = {
  disengaged: 'be disengaged', 'engaged-no-slip': 'hold', 'on-the-point-of-slipping': 'be on the point of slipping', 'engaged-slipping': 'slip',
};

/** The sentences about a demand: the state for the leading assumption, and the other's when it differs. */
function demandSentences(p: F04Input, d: F04Data): string[] {
  const lead = leadingAssumption(p.faceCondition), state = stateOf(p), M = torque(d.capacityNm[lead]);
  const asked = p.demandedTorqueNm === undefined ? '' : torque(p.demandedTorqueNm).replace(/\.0+$/, '');
  if (state === 'disengaged') return [DISENGAGED_SENTENCE];
  const line = state === 'engaged-no-slip' ? `Holds. The engine asks for ${asked} N·m; ${withFaces(lead)} this clutch can carry ${M} N·m.`
    : state === 'on-the-point-of-slipping' ? `On the point of slipping: the engine asks for exactly what the clutch can carry, ${M} N·m (${ASSUMPTION_NAMES[lead]}).`
      : `Slips. The engine asks for ${asked} N·m, but this clutch can carry only ${M} N·m (${ASSUMPTION_NAMES[lead]}). It needs ${force(valueOf(d.springForceForDemandN![lead]))} N of spring force to hold.`;
  const other = d.clutchStateOtherAssumption;
  return other.status === 'valid' && other.value !== state ? [line, `${capital(withFaces(otherOf(lead)))} it would ${WOULD[other.value]}.`] : [line];
}
const releaseSentence = (d: F04Data): string =>
  `Its half-angle (${angle(d.halfAngleRad!)}°) is smaller than the friction angle (${angle(d.frictionAngleRad!)}°). Whether it lets go by itself is not worked out here.`;
function coneSentences(p: F04Input, d: F04Data): string[] {
  const line = `The cone presses its faces with ${force(d.normalForcePerPairN)} N, ${gain(d.coneGain)} times the ${force(p.springForceN)} N force along the shaft.`;
  return d.halfAngleRad! < d.frictionAngleRad! ? [line, releaseSentence(d)] : [line];
}
/** The second activity with the faces flat: the normal force is the push. */
export const flatSentence = (p: F04Input): string => `Flat faces: β = 90°, and the normal force is the push itself, ${force(dataOf(p).normalForcePerPairN)} N.`;
/** The sentences under the stage for a committed case that is not queried in time. */
export function stateSentences(p: F04Input = F04_DEFAULT_INPUT): readonly string[] {
  const d = dataOf(p);
  if (!p.engaged) return [DISENGAGED_SENTENCE];
  const lines: string[] = [];
  // Smooth faces carry nothing and no push would help, so that sentence stands in place of the ones about the demand.
  if (p.mu === 0) lines.push(SMOOTH_SENTENCE);
  else if (p.demandedTorqueNm !== undefined) lines.push(...demandSentences(p, d));
  if (p.clutch === 'cone') lines.push(...coneSentences(p, d));
  return lines;
}
/** The sentences of a slip run at a time: while the faces slide, and once the speeds have met. */
export function slipSentences(p: F04Input, tSI: number): readonly string[] {
  const d = dataOf(p), s = p.slip!;
  if (d.slipTimeS?.status !== 'valid') return [NEVER_LOCKS_SENTENCE];
  if (s.speedDrivingRadPerS === s.speedDrivenRadPerS) return [EQUAL_SPEEDS_SENTENCE];
  const q = sampleOf(p, tSI), held = s.driving === 'held';
  if (q.state === 'engaged-slipping') {
    const engine = `The engine holds ${speed(s.speedDrivingRadPerS)} rad/s.`, gearbox = `from ${speed(s.speedDrivenRadPerS)} rad/s. Heat so far: ${energy(q.heatSoFarJ)} J.`;
    return [held ? `Slipping. ${engine} The gearbox side speeds up ${gearbox}`
      : `Slipping. The engine side slows from ${speed(s.speedDrivingRadPerS)} rad/s, the gearbox side speeds up ${gearbox}`];
  }
  if (held) return [`The engine put in ${energy(valueOf(d.workByEngineJ))} J; the load gained ${energy(valueOf(d.energyToDrivenJ))} J and ${energy(valueOf(d.heatJ))} J became heat.`];
  return [`The speeds have met at ${speed(valueOf(d.commonSpeedRadPerS))} rad/s after ${time(valueOf(d.slipTimeS))} s. ${energy(valueOf(d.heatJ))} J, ${fig(100 * valueOf(d.heatFraction), 1)} % of the starting energy, became heat.`];
}

// Text alternative of the stage (SSOT 4) and the numbers beside it

export const ENTRY_TEXT = 'A clutch seen in section along its shaft: flywheel, friction plate and pressure plate, with springs and an arrow for the spring force. Nothing is turning and no values are shown yet.';

export function stageText(p: F04Input = F04_DEFAULT_INPUT): string {
  const d = dataOf(p), lead = leadingAssumption(p.faceCondition), cone = p.clutch === 'cone';
  const name = cone ? 'Cone clutch' : d.pairs === 2 ? 'Single-plate clutch' : 'Clutch';
  const pairs = `${inWords(d.pairs)} ${d.pairs === 1 ? 'pair' : 'pairs'} of rubbing faces`;
  const head = cone ? `${name}: ${pairs} at a half-angle of ${angle(p.halfAngleRad!)}°` : `${name}: ${pairs}`;
  if (!p.engaged) return `${head}. The pedal is down: the faces are apart and nothing is passed on.`;
  const pressed = cone ? `, pressed with ${force(d.normalForcePerPairN)} N` : `, ${d.pairs === 1 ? '' : 'each '}pressed with ${force(d.forcePerPairN)} N`;
  const carries = `${lead === 'uniformWear' ? 'Run in' : 'New'} (${ASSUMPTION_NAMES[lead]}) it can carry ${torque(d.capacityNm[lead])} N·m.`;
  const asked = p.demandedTorqueNm === undefined ? '' : ` The engine asks for ${trim(torque(p.demandedTorqueNm))} N·m: ${stateOf(p) === 'engaged-slipping' ? 'it slips' : stateOf(p) === 'engaged-no-slip' ? 'it holds' : 'it is on the point of slipping'}.`;
  return `${head}${pressed}. ${carries}${asked}`;
}
/** The compact strip: the state and both capacities with their names. */
export function metrics(p: F04Input = F04_DEFAULT_INPUT): readonly (readonly [string, string])[] {
  const d = dataOf(p), s = d.clutchState;
  const rows: (readonly [string, string])[] = ASSUMPTIONS.map((a) => [`${capital(ASSUMPTION_NAMES[a])} (${FACE_NAMES[a]})`, `${torque(d.capacityNm[a])} N·m`]);
  return s.status === 'valid' ? [['State', BADGES[s.value]], ...rows] : rows;
}

// The three activities of the Experiment (SSOT 3.3; the manuscript's Experiment blocks)

export type ActivityId = 'A001' | 'A002' | 'A003';
export interface Activity {
  readonly id: ActivityId;
  /** The label of the selector. */
  readonly title: string;
  readonly goal: string;
  readonly instruction: string;
  /** Offered before the first action; never marked. */
  readonly guess: { readonly question: string; readonly options: readonly string[] };
  readonly steps: readonly string[];
}
export const ACTIVITIES: Readonly<Record<ActivityId, Activity>> = {
  A001: {
    id: 'A001', title: 'Count the pairs', goal: 'Count the pairs of rubbing faces, and see what one more pair does.',
    instruction: 'Add a plate and count the pairs of faces that rub.',
    guess: { question: 'If you add a plate, can the clutch carry more, less or the same?', options: ['More torque', 'Less torque', 'The same'] },
    steps: [
      'Count the pairs of faces on the drawing.',
      'Press Add plate. Count again, and read the state sentence.',
      'Press Remove plate twice, so that only one pair is left.',
      'Press the pedal down, then let it up.',
    ],
  },
  A002: {
    id: 'A002', title: 'Flat or cone', goal: 'See how tilting the faces changes the normal force and the torque.',
    instruction: 'Tilt the faces closer to the shaft (make β smaller) and watch the normal force.',
    guess: { question: 'As the faces tilt closer to the shaft, is the normal force more, less or the same?', options: ['More force', 'Less force', 'The same'] },
    steps: [
      'Step the half-angle β down from 90°: 60°, 45°, 30°, 20°, 12.5°, 10°.',
      'Watch the push W and the normal force N.',
      'Read the torque under both assumptions.',
    ],
  },
  A003: {
    id: 'A003', title: 'Let the clutch slip', goal: 'Watch two speeds meet, and find where the lost energy goes.',
    instruction: 'Press Play and watch the two speeds meet.',
    guess: { question: 'Is the energy turned to heat more, less or the same as the energy still moving at the end?', options: ['More heat', 'Less heat', 'The same'] },
    steps: [
      'Press Play.',
      'Follow the two speed lines until they meet.',
      'Read the energy bar.',
      'Open More and choose “Let the engine hold its speed”. Play again.',
    ],
  },
};

/** Add plate and Remove plate move one step along these packs (engine side, gearbox side); the lab starts at the second. */
export const PACKS: readonly (readonly [engine: number, gearbox: number])[] = [[1, 1], [2, 1], [2, 2], [3, 2], [3, 3], [4, 3]];
export const PACK_START = 1;
export const packInput = (index: number, change: Partial<F04Input> = {}): F04Input => {
  const [discsDrivingSide, discsDrivenSide] = PACKS[index]!;
  return inputOf({ discsDrivingSide, discsDrivenSide, ...change });
};
/** The half-angle steps of the second activity, degrees; the lab starts flat. */
export const HALF_ANGLES_DEG = [90, 60, 45, 30, 20, 12.5, 10] as const;

/** What the learner has done: a number of pairs shown, a half-angle shown, or a run played to the meeting point. */
export interface Tried { readonly pack?: number; readonly halfAngleDeg?: number; readonly met?: boolean }

const pairsTried = (tried: readonly Tried[]) => [...new Set(tried.flatMap((t) => (t.pack === undefined ? [] : [t.pack])))];
/** Whether what was tried completes the activity (SSOT 3.3). */
export function explored(id: ActivityId, tried: readonly Tried[]): boolean {
  if (id === 'A001') {
    const states = pairsTried(tried).map((i) => stateOf(packInput(i)));
    return states.includes('engaged-slipping') && states.includes('engaged-no-slip');
  }
  if (id === 'A002') return new Set(tried.flatMap((t) => (t.halfAngleDeg === undefined || t.halfAngleDeg === 90 ? [] : [t.halfAngleDeg]))).size >= 2;
  return tried.some((t) => t.met === true);
}

/** The "What you found" sentence of an activity. */
export function foundSentence(id: ActivityId): string {
  if (id === 'A001') {
    const d = dataOf();
    return `Each pair of rubbing faces carries the full spring force. ${capital(inWords(d.pairs))} pairs: ${torque(d.capacityNm.uniformWear)} N·m (uniform wear).`;
  }
  if (id === 'A002') return `A cone presses its faces together harder than the force along the shaft that holds it engaged. At 12.5° the gain is ${gain(dataOf(coneInput(12.5 * DEG)).coneGain)}.`;
  const p = slipInput(), d = dataOf(p), share = valueOf(d.heatFraction);
  // "Three quarters" is true of these two rotors only.
  if (Math.abs(share - 0.75) > 1e-9) throw new Error('F04 view: the heat is not three quarters of the starting energy.');
  return `The speeds meet at ${speed(valueOf(d.commonSpeedRadPerS))} rad/s after ${time(valueOf(d.slipTimeS))} s. Three quarters of the starting energy became heat.`;
}
/** The "What you found" sentence for what was tried, or an empty string while there is nothing to say yet. The first activity says
 *  its sentence after two different numbers of pairs have been seen. */
export function observation(id: ActivityId, tried: readonly Tried[]): string {
  if (id === 'A001') return pairsTried(tried).length >= 2 ? foundSentence(id) : '';
  return explored(id, tried) ? foundSentence(id) : '';
}
/** The sentence after Add plate from the clutch of the topic. */
export function addedPlateSentence(): string {
  const p = packInput(PACK_START + 1), d = dataOf(p);
  if (stateOf(p) !== 'engaged-no-slip') throw new Error('F04 view: the clutch with one more plate does not hold.');
  return `${capital(inWords(d.pairs))} pairs of faces, each with the full spring force: ${torque(d.capacityNm.uniformWear)} N·m (uniform wear). Now it holds.`;
}
/** "What to observe" of each activity. */
export function observeLines(id: ActivityId): readonly string[] {
  if (id === 'A001') {
    const start = dataOf(), one = dataOf(packInput(0));
    return [
      `At the start: ${inWords(start.pairs)} pairs, ${torque(start.capacityNm.uniformWear)} N·m (uniform wear), and it ${WOULD[stateOf()]}s.`,
      `After Add plate: “${addedPlateSentence()}”`,
      `${capital(inWords(one.pairs))} pair: ${torque(one.capacityNm.uniformWear)} N·m (uniform wear), and it ${WOULD[stateOf(packInput(0))]}s.`,
      'Pedal down: disengaged; the clutch carries nothing.',
    ];
  }
  if (id === 'A002') {
    const at30 = dataOf(coneInput(30 * DEG)), at125 = dataOf(coneInput(12.5 * DEG));
    if (Math.abs(at30.coneGain - 2) > 1e-9) throw new Error('F04 view: the faces at 30° do not press with twice the force.');
    return [
      `At 30° the faces press with ${force(at30.normalForcePerPairN)} N, twice W.`,
      `At 12.5° they press with ${force(at125.normalForcePerPairN)} N.`,
    ];
  }
  const p = slipInput(), d = dataOf(p), a = sampleOf(p, 0.1), b = sampleOf(p, 0.25);
  return [
    `At 0.1 s the engine side turns at ${speed(a.speedDrivingRadPerS)} rad/s, the gearbox side at ${speed(a.speedDrivenRadPerS)} rad/s, and ${energy(a.heatSoFarJ)} J have become heat.`,
    `At 0.25 s: ${speed(b.speedDrivingRadPerS)} rad/s, ${speed(b.speedDrivenRadPerS)} rad/s, ${energy(b.heatSoFarJ)} J.`,
    `At ${time(valueOf(d.slipTimeS))} s the speeds meet at ${speed(valueOf(d.commonSpeedRadPerS))} rad/s.`,
  ];
}

// The tables and lines of More

export const PACK_HEADERS = ['Engine side + gearbox side', 'Pairs', 'Uniform wear', 'Uniform pressure', 'With 250 N·m asked (uniform wear)'] as const;
export const packRows = (): readonly (readonly string[])[] => PACKS.map(([engine, gearbox], i) => {
  const d = dataOf(packInput(i));
  return [`${engine} + ${gearbox}`, String(d.pairs), `${torque(d.capacityNm.uniformWear)} N·m`, `${torque(d.capacityNm.uniformPressure)} N·m`, `${WOULD[stateOf(packInput(i))]}s`];
});
export const CONE_HEADERS = ['β', 'Normal force', 'Gain', 'Uniform wear', 'Uniform pressure'] as const;
export const coneRows = (): readonly (readonly string[])[] => HALF_ANGLES_DEG.map((deg) => {
  const d = dataOf(coneInput(deg * DEG));
  return [deg === 90 ? '90° (flat)' : `${deg}°`, `${force(d.normalForcePerPairN)} N`, gain(d.coneGain), `${torque(d.capacityNm.uniformWear)} N·m`, `${torque(d.capacityNm.uniformPressure)} N·m`];
});

/** The values that an activity keeps fixed: the hidden effective values of More. */
export function rigLines(id: ActivityId): readonly string[] {
  const rings = `Rings from ${size(RIG.innerRadiusM)} to ${size(RIG.outerRadiusM)} mm`, mu = `Coefficient of friction ${fig(RIG.mu, 2)}`;
  if (id === 'A001') return [`Spring force ${force(RIG.springForceN)} N`, mu, rings, `The engine asks for ${trim(torque(RIG.demandedTorqueNm))} N·m`];
  if (id === 'A002') return [`Force along the shaft ${force(RIG.springForceN)} N`, mu, rings, 'One pair of faces'];
  const s = SLIP_ROTORS;
  return [
    `Spring force ${force(SLIP_FORCE_N)} N`, mu, rings,
    `Engine side ${trim(fig(s.inertiaDrivingKgM2, 2))} kg·m² at ${trim(speed(s.speedDrivingRadPerS))} rad/s`,
    `Gearbox side ${trim(fig(s.inertiaDrivenKgM2, 2))} kg·m² at rest`,
  ];
}
export function moreLines(id: ActivityId): readonly string[] {
  if (id === 'A001') {
    const d = dataOf(), fast = dataOf(inputOf({ speedRevPerMin: 2400 }));
    return [
      `M = nₚ μ W R_f, for flat faces. The same ${force(d.forcePerPairN)} N passes through every pair.`,
      `With ${inWords(d.pairs)} pairs, holding ${trim(torque(RIG.demandedTorqueNm))} N·m needs a spring force of ${force(valueOf(d.springForceForDemandN!.uniformWear))} N.`,
      `At 2400 rev/min this clutch could pass up to ${power(fast.powerAtCapacityW!.uniformWear)} (uniform wear).`,
    ];
  }
  if (id === 'A002') {
    const flat = dataOf(coneInput(90 * DEG, { clutch: 'cone' })), phi = flat.frictionAngleRad!;
    return [
      'N = W / sin β and M = μ W R_f / sin β.',
      `Below ${angle(phi)}° the half-angle is smaller than the friction angle. Whether such a cone lets go by itself is not worked out here.`,
      'The force needed to push a cone in is not worked out here either. This lab starts with the cone already engaged.',
    ];
  }
  const free = dataOf(slipInput()), heldCase = slipInput('held'), held = dataOf(heldCase), at1 = sampleOf(heldCase, 1);
  return [
    `The starting energy, ${energy(valueOf(free.kineticEnergyBeforeJ))} J, falls to ${energy(valueOf(free.kineticEnergyAfterJ))} J; ${energy(valueOf(free.heatJ))} J is heat.`,
    `“Let the engine hold its speed”: the slip lasts ${time(valueOf(held.slipTimeS))} s. The engine puts in ${energy(valueOf(held.workByEngineJ))} J, the load gains ${energy(valueOf(held.energyToDrivenJ))} J and ${energy(valueOf(held.heatJ))} J becomes heat. The two are equal because the load starts from rest and nothing else resists it. At 1 s the load turns at ${speed(at1.speedDrivenRadPerS)} rad/s and the heat so far is ${energy(at1.heatSoFarJ)} J.`,
    `The faces pass ${trim(torque(valueOf(free.slipTorqueNm)))} N·m while they slide. This is the torque that Worked example 2 sizes a clutch for.`,
  ];
}

// Geometry of the stage. Stage units are those of an SVG view box, y downward. The shaft lies along x.

export interface Arrow { readonly from: Vec; readonly to: Vec }
/** One force scale in each activity (SSOT 3.3): the scale bar stands for `forceN`. */
export const FORCE_SCALES = {
  A001: { forceN: 2000, length: 40, label: '2 kN' },
  A002: { forceN: 5000, length: 40, label: '5 kN' },
} as const;
export const CLUTCH_STAGE = { width: 480, height: 360, axisY: 180, firstX: 110, thickness: 18, gapApart: 8, unitsPerMm: 1.25, springLength: 30 } as const;

export interface Disc {
  readonly side: 'engine' | 'gearbox';
  readonly label: 'flywheel' | 'plate' | 'pressure plate' | 'friction plate';
  /** Left face and thickness along the shaft; the ring reaches from `inner` to `outer` above and below the axis. */
  readonly x: number;
  readonly width: number;
}
/** The pack in section: engine-side and gearbox-side discs taking turns, the flywheel first, the spring at the far end. */
export function clutchScene(p: F04Input = F04_DEFAULT_INPUT) {
  const d = dataOf(p), { thickness, gapApart, unitsPerMm, firstX, axisY, springLength } = CLUTCH_STAGE, u = 1000 * unitsPerMm;
  const count = p.discsDrivingSide + p.discsDrivenSide, gap = p.engaged ? 0 : gapApart;
  // With more engine-side discs the pack starts and ends with one; with more gearbox-side discs the order is reversed.
  const engineFirst = p.discsDrivingSide >= p.discsDrivenSide;
  const discs: Disc[] = Array.from({ length: count }, (_, i) => {
    const side = (i % 2 === 0) === engineFirst ? 'engine' : 'gearbox';
    const label = side === 'gearbox' ? 'friction plate' : i === 0 ? 'flywheel' : i === count - 1 ? 'pressure plate' : 'plate';
    return { side, label, x: firstX + i * (thickness + gap), width: thickness };
  });
  const inner = p.innerRadiusM * u, outer = p.outerRadiusM * u, mid = (inner + outer) / 2;
  const length = (d.forcePerPairN * FORCE_SCALES.A001.length) / FORCE_SCALES.A001.forceN;
  const end = discs[count - 1]!.x + thickness;
  return {
    axisY, inner, outer, discs,
    /** The places where neighbours of different sides touch, numbered from the flywheel. None is drawn while the faces are apart. */
    pairs: p.engaged ? discs.slice(1).map((disc, i) => ({ number: i + 1, x: disc.x })) : [],
    pairForces: p.engaged ? discs.slice(1).map((disc): Arrow => ({ from: [disc.x + length / 2, axisY - mid], to: [disc.x - length / 2, axisY - mid] })) : [],
    springs: { x: end, length: springLength, radius: mid },
    springForce: { from: [end + springLength + length, axisY] as Vec, to: [end + springLength, axisY] as Vec },
    labels: {
      inner: `${size(p.innerRadiusM)} mm`, outer: `${size(p.outerRadiusM)} mm`, force: 'spring force', sides: ['engine side', 'gearbox side'] as const,
      scale: FORCE_SCALES.A001.label,
    },
  };
}

export const CONE_STAGE = { width: 480, height: 360, axisY: 180, faceX: 80, unitsPerMm: 1 } as const;
/**
 * A section through the axis of the one pair of faces, at a half-angle β to the shaft (flat at 90°). The push W along the shaft ends on
 * the wide end of the inner part and drives it into the outer one, toward the narrow end. The total normal force of the outer part on
 * the inner one is drawn as two equal dashed arrows, one at the middle of each cut face, each half of it.
 */
export function coneScene(halfAngleRad: number = Math.PI / 2, change: Partial<F04Input> = {}) {
  const p = coneInput(halfAngleRad, change), d = dataOf(p), { axisY, faceX, unitsPerMm } = CONE_STAGE, u = 1000 * unitsPerMm;
  const inner = p.innerRadiusM * u, outer = p.outerRadiusM * u;
  const tipX = faceX + ((outer - inner) * Math.cos(halfAngleRad)) / Math.sin(halfAngleRad);
  const unitsPerN = FORCE_SCALES.A002.length / FORCE_SCALES.A002.forceN;
  const load = p.springForceN * unitsPerN, half = (d.normalForcePerPairN / 2) * unitsPerN;
  const sides = [1, -1] as const;
  const normal = (side: 1 | -1): Arrow => {
    const to: Vec = [(faceX + tipX) / 2, axisY - (side * (inner + outer)) / 2];
    return { from: [to[0] + half * Math.sin(halfAngleRad), to[1] - side * half * Math.cos(halfAngleRad)], to };
  };
  return {
    axisY, inner, outer,
    faces: sides.map((side) => ({ from: [faceX, axisY - side * outer] as Vec, to: [tipX, axisY - side * inner] as Vec })),
    load: { from: [faceX - load, axisY] as Vec, to: [faceX, axisY] as Vec },
    normals: halfAngleRad < Math.PI / 2 ? sides.map(normal) : [],
    labels: {
      load: `W = ${force(p.springForceN)} N`, angle: `β = ${angle(halfAngleRad)}°`,
      normal: `normal force, ${force(d.normalForcePerPairN)} N in all`, scale: FORCE_SCALES.A002.label,
    },
  };
}

// The slip: two speed lines against time, and the energy bar

/** The run is shown from the clutch let in to 1.5 slip times, in 3 s of screen time (SSOT 2.8, 4). */
export const PLAY_SCREEN_S = 3;
export const EXPORT_INTERVALS = 100;
export function slipSeries(driving: Driving = 'free', intervals: number = EXPORT_INTERVALS) {
  const p = slipInput(driving), d = dataOf(p), meetS = valueOf(d.slipTimeS), endS = QUERY_SPAN * meetS;
  return {
    meetS, endS, commonRadPerS: valueOf(d.commonSpeedRadPerS), topRadPerS: p.slip!.speedDrivingRadPerS,
    points: Array.from({ length: intervals + 1 }, (_, i) => sampleOf(p, (endS * i) / intervals)),
  };
}
/** Which way the friction torque acts on each side, in words, beside the curved arrows of the stage. */
export const TORQUE_DIRECTIONS = { engine: 'against the engine’s rotation', gearbox: 'with the gearbox shaft’s rotation' } as const;
export const SPEED_LINES = { engine: { label: 'engine side', style: 'solid' }, gearbox: { label: 'gearbox side', style: 'dashed' } } as const;
export const SPEED_AXES = { time: 'time (s)', speed: 'angular speed (rad/s)' } as const;
export const SLIP_HEADERS = ['Time', 'Engine side', 'Gearbox side', 'Heat so far'] as const;
export function slipRows(driving: Driving = 'free'): readonly (readonly string[])[] {
  const s = slipSeries(driving, 6);
  return s.points.map((q) => [`${time(q.timeS)} s`, `${speed(q.speedDrivingRadPerS)} rad/s`, `${speed(q.speedDrivenRadPerS)} rad/s`, `${energy(q.heatSoFarJ)} J`]);
}
export interface EnergyPart {
  readonly label: string;
  /** Length of the segment as a share of the whole bar. */
  readonly share: number;
  /** Null until the speeds meet: the number is printed only then. */
  readonly joules: number | null;
}
/**
 * The energy bar at a time. Every energy is the model's query at that time; the energy still moving (free) and the energy of the load
 * (held) are printed once the speeds have met.
 */
export function energyBar(driving: Driving, tSI: number): { readonly total: string; readonly parts: readonly EnergyPart[] } {
  const p = slipInput(driving), d = dataOf(p), q = sampleOf(p, tSI), met = q.state === 'engaged-no-slip';
  if (driving === 'free') {
    const before = valueOf(d.kineticEnergyBeforeJ), moving = q.kineticEnergySoFarJ!;
    return {
      total: `${energy(before)} J at the start`,
      parts: [{ label: 'still moving', share: moving / before, joules: met ? moving : null }, { label: 'heat', share: q.heatSoFarJ / before, joules: q.heatSoFarJ }],
    };
  }
  const work = q.workByEngineSoFarJ!, gained = q.energyToDrivenSoFarJ!, whole = valueOf(d.workByEngineJ);
  return {
    total: `engine’s work ${energy(work)} J`,
    parts: [{ label: 'load gained', share: gained / whole, joules: met ? gained : null }, { label: 'heat', share: q.heatSoFarJ / whole, joules: q.heatSoFarJ }],
  };
}

// The pressure along a run-in face (Figure of sizing): F03's query on the same ring and load

export function pressureCurve(innerRadiusM: number, outerRadiusM: number, loadN: number, intervals: number = 20) {
  const input: F03Input = { loadN, innerRadiusM, outerRadiusM, mu: RIG.mu, speedRevPerMin: 0, face: 'flat', collars: 1 };
  const run = { input: { parametersSI: input }, result: solveRubbingFace(input) } as Run<F03Input, F03Data>;
  return Array.from({ length: intervals + 1 }, (_, i) => {
    const r = faceQuery(run, innerRadiusM + ((outerRadiusM - innerRadiusM) * i) / intervals);
    if (r.status !== 'valid') throw new Error('F04 view: ' + (r.diagnostics[0]?.message ?? r.status));
    return { radiusMm: 1000 * r.data.radiusM, pressureMPa: valueOf(r.data.pressurePa.uniformWear) / 1e6 };
  });
}

// The figures of the written sections and of the worked problems. Stage B draws them from these cases; `alt` is their text alternative.

export interface FigureText { readonly title: string; readonly alt: string; readonly labels?: readonly string[] }

/** The push at which the inner edge of the rig's run-in ring reaches 0.1 MPa (the sizing figure): the pressure grows in step with the push. */
export const sizedLoad = (): number => (RIG.springForceN * 1e5) / valueOf(dataOf().innerEdgePressurePa.uniformWear);
export function figureTexts(): Readonly<Record<string, FigureText>> {
  const d = dataOf(), sized = dataOf(inputOf({ springForceN: sizedLoad() })), p = slipInput(), slip = dataOf(p);
  const inner = size(RIG.innerRadiusM), outer = size(RIG.outerRadiusM), W = force(d.forcePerPairN);
  const rfUw = mmFine(d.frictionRadiusM.uniformWear), rfUp = mmFine(d.frictionRadiusM.uniformPressure);
  const asked = trim(torque(RIG.demandedTorqueNm)), carried = torque(d.capacityNm.uniformWear);
  const pin = pressure(valueOf(sized.innerEdgePressurePa.uniformWear)), pout = pressure(sized.outerEdgePressurePa.uniformWear);
  const before = energy(valueOf(slip.kineticEnergyBeforeJ)), after = energy(valueOf(slip.kineticEnergyAfterJ)), heat = energy(valueOf(slip.heatJ));
  const w1 = trim(speed(p.slip!.speedDrivingRadPerS)), wc = speed(valueOf(slip.commonSpeedRadPerS)), ts = time(valueOf(slip.slipTimeS));
  return {
    section: {
      title: 'A single-plate clutch in section',
      alt: 'A single-plate clutch. Springs push a pressure plate, which squeezes a friction plate against the flywheel. The friction plate rubs on both of its sides.',
      labels: ['flywheel', 'friction plate', 'pressure plate', 'spring', 'release bearing', 'gearbox shaft', 'engine side', 'gearbox side', 'spring force W'],
    },
    stack: {
      title: 'The stack in section',
      alt: 'Three discs in a row: flywheel, friction plate, pressure plate. The two places where neighbours touch are numbered 1 and 2.',
      labels: ['flywheel', 'friction plate', 'pressure plate', 'engine side', 'gearbox side', '1', '2'],
    },
    sameForce: {
      title: 'The same force at every pair',
      alt: `The flywheel, friction plate and pressure plate in a row, with the spring pushing ${W} N along the shaft. An arrow of the same length, labelled ${W} N, presses pair 1 and pair 2.`,
      labels: [`W = ${W} N`, `${W} N`, '1', '2'],
    },
    frictionRadii: {
      title: 'The friction face and its two friction radii',
      alt: `The rubbing face seen along the shaft: a ring from ${inner} mm to ${outer} mm radius. A solid circle at ${rfUw} mm is the friction radius for uniform wear. A dashed circle just outside it, at ${rfUp} mm, is the friction radius for uniform pressure.`,
      labels: [`uniform wear, ${rfUw} mm`, `uniform pressure, ${rfUp} mm`, `${inner} mm`, `${outer} mm`],
    },
    askedCarried: {
      title: 'Torque asked and torque possible',
      alt: `Two bars on one torque scale: ${asked} N·m asked, and ${carried} N·m possible with run-in faces (uniform wear). A label reads ${BADGES[stateOf()]}.`,
      labels: [`asked ${asked} N·m`, `can carry ${carried} N·m`, BADGES[stateOf()]],
    },
    pressureFace: {
      title: 'Pressure across a run-in face',
      alt: `A ring from ${inner} to ${outer} mm radius beside a graph of pressure against radius. The pressure is highest, ${pin} MPa, at the inner edge, where it just meets the allowed 0.1 MPa, and falls to ${pout} MPa at the outer edge.`,
      labels: [`${inner} mm`, `${outer} mm`, 'radius', 'pressure', 'allowed 0.1 MPa'],
    },
    coneAndFlat: {
      title: 'A cone and a flat pair',
      alt: 'Two drawings to one force scale. First, a section through a cone clutch: the force W along the shaft, the angle β between the face and the shaft, and a dashed normal force N at right angles to the face, longer than W. Second, the same ring made flat, pressed by W alone.',
      labels: ['W', 'N', 'β'],
    },
    speedsMeet: {
      title: 'Two speeds meet',
      alt: `The engine side slows from ${w1} rad/s and the gearbox side speeds up from rest; they meet at ${wc} rad/s after ${ts} s. Of ${before} J, ${after} J stays and ${heat} J becomes heat.`,
      labels: [SPEED_LINES.engine.label, SPEED_LINES.gearbox.label, `still moving ${after} J`, `heat ${heat} J`],
    },
    p001: {
      title: 'The car clutch of this problem',
      alt: `A section through the clutch. A friction plate sits between the flywheel and the pressure plate. Springs push ${trim(fig(RIG.springForceN / 1000, 1))} kN along the shaft. The rubbing rings run from ${inner} mm to ${outer} mm radius.`,
      labels: ['flywheel', 'friction plate', 'pressure plate', `${trim(fig(RIG.springForceN / 1000, 1))} kN`, `${inner} mm`, `${outer} mm`],
    },
    p002: {
      title: 'The face to be sized',
      alt: 'The friction face, a ring whose outer radius is 1.5 times its inner radius. Both radii are unknown. The greatest pressure, 0.1 MPa, is at the inner edge.',
      labels: ['rᵢ = ?', 'rₒ = 1.5 rᵢ', 'greatest pressure 0.1 MPa'],
    },
    p003: {
      title: 'Two rotors joined by a slipping clutch',
      alt: 'Two rotors on one shaft line with a clutch between them. The engine side, 0.5 kg·m², turns at 150 rad/s. The gearbox side, 1.5 kg·m², is at rest. The clutch carries 120 N·m: it acts against the rotation on the engine side and with it on the gearbox side.',
      labels: ['0.5 kg·m², 150 rad/s', '1.5 kg·m², at rest', '120 N·m'],
    },
    p007: {
      title: 'The small cone clutch',
      alt: 'A section through a cone clutch. The face runs from 70 mm to 90 mm radius and makes 15° with the shaft. A force of 400 N acts along the shaft. The normal force on the face, at right angles to it, is unknown.',
      labels: ['70 mm', '90 mm', '15°', '400 N', 'N = ?'],
    },
  };
}

/** The worked problems that open the lab at a case. */
export const LAB_LINKS: readonly { readonly problemId: string; readonly to: string; readonly label: string; readonly activity: ActivityId; readonly note: string }[] = [
  { problemId: 'F04-P001', to: '/lab/F04/experiment', label: 'Open this case in the lab', activity: 'A001', note: '' },
  { problemId: 'F04-P003', to: '/lab/F04/experiment', label: 'Open this case in the lab', activity: 'A003', note: 'Part (b) is “Let the engine hold its speed” in More.' },
];
