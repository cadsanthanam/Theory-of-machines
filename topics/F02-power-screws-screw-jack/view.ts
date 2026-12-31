// F02 view: turns the model's SI results into the units, rounding, sentences and drawing geometry of the lesson screens.
// Every torque, force, angle, efficiency, work and state comes from model.ts; this file only converts, places, rounds and words them.
// Rounding (topic SSOT 2.5): forces to 0.1 N below 1000 N and to 1 N from there; torques to 0.01 N·m below 100 N·m and to 0.1 N·m
// from there; efficiencies in percent to 0.1; angles to 0.1° in sentences and 0.01° in tables; millimetres to 0.1; work to 0.1 J.
import { DEG } from '../../src/shared/learning/authoring';
import type { Vec } from '../../src/shared/kinematics/arrows';
import type { Run } from '../../src/shared/scientific-run';
import { F02_DEFAULT_INPUT, TURN_RAD, query, solveScrew, threadEfficiencyAt } from './model';
import type { F02Data, F02Input, F02Sample, JackState, Operation, Quantity } from './model';

export { DEG, TURN_RAD };

/** A rounded number with a true minus sign, and never "−0.0". */
export function fig(x: number, decimals: number): string {
  const s = Math.abs(x).toFixed(decimals);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
const trim = (s: string): string => s.replace(/\.0$/, '');
/** A force in newtons without its unit. */
export const force = (x_N: number): string => fig(x_N, Math.abs(x_N) >= 999.95 ? 0 : 1);
/** A torque in N·m without its unit. */
export const torque = (m_Nm: number): string => fig(m_Nm, Math.abs(m_Nm) >= 99.995 ? 1 : 2);
/** An efficiency (a fraction in the model) as a percent without its sign. */
export const percent = (share: number): string => fig(100 * share, 1);
/** An angle in degrees, one decimal: for sentences. */
export const angle = (x_rad: number): string => `${fig(x_rad / DEG, 1)}°`;
/** An angle in degrees, two decimals: for tables. */
export const angleFine = (x_rad: number): string => `${fig(x_rad / DEG, 2)}°`;
/** A length in millimetres without its unit, with no ".0": "6", "84.8". */
export const mm = (x_m: number): string => trim(fig(1000 * x_m, 1));
/** A work in joules without its unit, with no ".0": "48", "151.4". */
export const joules = (x_J: number): string => trim(fig(x_J, 1));

// The cases

/** The one jack of the lab: the model's entry values, with the collar that can be added in More. */
export const RIG = {
  loadN: F02_DEFAULT_INPUT.loadN, outsideDiameterM: F02_DEFAULT_INPUT.outsideDiameterM, pitchM: F02_DEFAULT_INPUT.pitchM,
  muThread: F02_DEFAULT_INPUT.muThread, handleLengthM: F02_DEFAULT_INPUT.handleLengthM, collarMu: 0.12, collarFrictionRadiusM: 0.02,
} as const;

/** A case of the lab: the number of starts, whether the collar is on, and what the handle does (`let-go` without `operation`). */
export interface Case { readonly starts: number; readonly collar?: boolean; readonly operation?: Operation }
export function inputOf(c: Case): F02Input {
  const base = {
    loadN: RIG.loadN, outsideDiameterM: RIG.outsideDiameterM, pitchM: RIG.pitchM, starts: c.starts, muThread: RIG.muThread,
    handleLengthM: RIG.handleLengthM, operation: c.operation ?? ('let-go' as const),
  };
  return c.collar ? { ...base, collar: 'given', collarMu: RIG.collarMu, collarFrictionRadiusM: RIG.collarFrictionRadiusM } : { ...base, collar: 'none' };
}
const asInput = (c: Case | F02Input): F02Input => ('outsideDiameterM' in c ? c : inputOf(c));

/** The model's data for a case. Throws otherwise, so that a bad constant fails a test and never reaches a learner. */
export function dataOf(c: Case | F02Input): F02Data {
  const r = solveScrew(asInput(c));
  if (r.status !== 'valid' && !(r.status === 'singular' && r.data)) throw new Error('F02 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as F02Data;
}
/** The value of an output that must exist. */
export function valueOf(q: Quantity): number {
  if (q.valueSI === null) throw new Error('F02 view: ' + q.reason);
  return q.valueSI;
}
/** The model's query of a raise or lower case: the load's travel and the work at a handle angle. */
export function sampleOf(c: Case | F02Input, psiRad: number): F02Sample {
  const p = asInput(c), r = query({ input: { parametersSI: p }, result: solveScrew(p) } as Run<F02Input, F02Data>, psiRad);
  if (r.status !== 'valid') throw new Error('F02 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as F02Sample;
}

// Words of a state

export const BADGES: Readonly<Record<JackState, string>> = { holds: 'Holds its load', edge: 'On the edge', 'runs-back': 'Runs down' };
export const STARTS_WORDS = ['one start', 'two starts', 'three starts', 'four starts'] as const;
const startsWords = (n: number): string => STARTS_WORDS[n - 1]!;
export const ONE_TURN = 'One turn done. Press Reset this to start again.';
export const COLLAR_ADDS = 'The collar adds more friction.';
export const ON_THE_EDGE = "On the edge. The thread's slope equals the friction angle: the load is about to run down.";
export const COLLAR_EDGE = "On the edge. The collar's friction only just holds the load.";
export const COLLAR_RUNS = "The load runs down by itself, even with the collar's friction.";
export const NO_TORQUE = 'Lowering needs no torque: the load is on the edge of running down.';
export const NOT_ANIMATED = 'A load that runs down is shown with a downward arrow. It is not animated, because how fast it falls is not worked out here.';
export const ADD_COLLAR = "Add the collar's friction";

/** The torque to lower of the case (thread, or whole jack with its collar), signed in the lowering sense. */
export const lowerTorque = (d: F02Data): number => d.totalTorqueLowerNm ?? d.threadTorqueLowerNm;
/** The torque to raise of the case. */
export const raiseTorque = (d: F02Data): Quantity => d.totalTorqueRaiseNm ?? d.threadTorqueRaiseNm;
/** A lowering torque as a size with the direction of the hand. */
export const lowerWords = (m_Nm: number): string =>
  m_Nm > 0 ? `${torque(m_Nm)} N·m, turn it down` : m_Nm < 0 ? `${torque(-m_Nm)} N·m, hold it back` : `${torque(0)} N·m, no torque`;

/** The sentence after Let go (SSOT 2.6). */
export function letGoSentence(c: Case | F02Input): string {
  const p = asInput(c), d = dataOf(p), lam = angle(d.leadAngleRad), phi = angle(d.frictionAngleRad);
  const holds = `It holds. The thread's slope (${lam}) is gentler than the friction angle (${phi}), so friction stops the load running down.`;
  if (p.collar === 'none') {
    if (d.jackState === 'holds') return holds;
    return d.jackState === 'edge' ? ON_THE_EDGE : `The load runs down by itself. The thread's slope (${lam}) is steeper than the friction angle (${phi}).`;
  }
  if (d.jackState === 'holds') {
    return d.threadState === 'self-locking' ? `${holds} ${COLLAR_ADDS}`
      : `The thread alone would not hold the load, but the collar's friction does. Lowering needs ${torque(lowerTorque(d))} N·m.`;
  }
  return d.jackState === 'edge' ? COLLAR_EDGE : COLLAR_RUNS;
}

/** The sentence of a raise or lower case (SSOT 2.6); of a let-go case, the Let go sentence. */
export function stateSentence(c: Case | F02Input): string {
  const p = asInput(c);
  if (p.operation === 'let-go') return letGoSentence(p);
  const d = dataOf(p), alone = p.collar === 'none';
  if (p.operation === 'raise') {
    const m = raiseTorque(d);
    if (m.valueSI === null) return m.reason!;
    return alone ? `Raising needs ${torque(m.valueSI)} N·m at the thread.`
      : `Raising needs ${torque(m.valueSI)} N·m at the screw: ${force(valueOf(d.handleForceRaiseN))} N on the end of the ${mm(p.handleLengthM)} mm handle.`;
  }
  const m = lowerTorque(d);
  if (m > 0) return `Lowering still needs ${torque(m)} N·m, because friction holds the load. Turn the handle the lowering way.`;
  if (m === 0) return NO_TORQUE;
  return `The load drives the screw down. Hold the handle back with ${torque(-m)} N·m (${force(-d.handleForceLowerN)} N) to lower it slowly.`;
}

/**
 * The text alternative of the stage (SSOT 4). Before the learner has acted it does not say what the action will show: `ramp` false
 * leaves the slope out, and `released` false leaves out whether a jack with no torque on it holds.
 */
export function stageText(c: Case, shown: { readonly ramp?: boolean; readonly released?: boolean } = {}): string {
  const { ramp = true, released = true } = shown;
  const d = dataOf(c), slope = d.threadState === 'self-locking' ? 'gentler than' : d.threadState === 'edge' ? 'equal to' : 'steeper than';
  const op = c.operation ?? 'let-go', resting = op === 'let-go' && !released;
  const end = op === 'raise' ? 'Raising: the load moves up.' : op === 'lower' ? 'Lowering: the load moves down.' : resting ? 'At rest, carrying its load.'
    : `Let go: ${d.jackState === 'holds' ? 'it holds its load' : d.jackState === 'edge' ? 'it is on the edge' : 'the load runs down'}.`;
  const turn = !ramp ? 'One turn of the thread is picked out.'
    : `One turn of the thread is a ramp of ${angle(d.leadAngleRad)}${resting ? '' : `, ${slope} the friction angle of ${angle(d.frictionAngleRad)}`}.`;
  return `Screw jack, ${startsWords(c.starts)}. ${turn}${c.collar ? " The collar's friction is added." : ''} ${end}`;
}

// Numbers beside the stage and the tables (in More)

export function metrics(c: Case, show = true): readonly (readonly [string, string])[] {
  const d = dataOf(c);
  const angles: readonly (readonly [string, string])[] = [['Lead angle', angleFine(d.leadAngleRad)], ['Friction angle', angleFine(d.frictionAngleRad)]];
  // The two torques answer the guesses of the second and third activities.
  return show ? [...angles, ['Torque to raise', `${torque(valueOf(raiseTorque(d)))} N·m`], ['Torque to lower', lowerWords(lowerTorque(d))]] : angles;
}

export const STARTS_CHOICES = [1, 2, 3] as const;
export const STARTS_HEADERS = ['Starts', 'Lead angle', 'State', 'Thread efficiency'] as const;
/** The three cases of the third activity; with the collar the state is that of the whole jack. */
export const startsRows = (collar = false): readonly (readonly string[])[] => STARTS_CHOICES.map((starts) => {
  const d = dataOf({ starts, collar });
  return [String(starts), angleFine(d.leadAngleRad), BADGES[d.jackState], `${percent(valueOf(d.threadEfficiency))} %`];
});

/** The values that the lab keeps fixed, listed in More. */
export function rigLines(collar: boolean): readonly string[] {
  return [
    `Load ${fig(RIG.loadN, 0)} N`, `Outside diameter ${mm(RIG.outsideDiameterM)} mm`, `Pitch ${mm(RIG.pitchM)} mm`,
    `Coefficient of friction at the thread ${fig(RIG.muThread, 2)}`, `Handle ${mm(RIG.handleLengthM)} mm`,
    ...(collar ? [`Coefficient of friction at the collar ${fig(RIG.collarMu, 2)}`, `Friction radius of the collar ${mm(RIG.collarFrictionRadiusM)} mm`] : []),
  ];
}

// Efficiency against lead angle (SSOT 4, plot)

export const CURVE = { maxDeg: 60, stepDeg: 0.5 } as const;
export interface CurvePoint { readonly leadDeg: number; readonly share: number }
/** The curve of thread efficiency for one coefficient, from the model's `threadEfficiencyAt`. */
export function efficiencyCurve(mu: number = RIG.muThread): readonly CurvePoint[] {
  const count = Math.round(CURVE.maxDeg / CURVE.stepDeg);
  return Array.from({ length: count + 1 }, (_, i) => {
    const leadDeg = i * CURVE.stepDeg;
    return { leadDeg, share: valueOf(threadEfficiencyAt(leadDeg * DEG, mu)) };
  });
}
export const CURVE_HEADERS = ['Lead angle (°)', 'Thread efficiency (%)'] as const;
export const curveRows = (): readonly (readonly string[])[] => efficiencyCurve().map((p) => [fig(p.leadDeg, 1), percent(p.share)]);
/** The marks on the graph: the end of the holding region, the best point and the run's point, in degrees and as shares. */
export function curveMarks(c: Case) {
  const d = dataOf(c);
  return {
    holdingUpToDeg: d.frictionAngleRad / DEG,
    best: { leadDeg: valueOf(d.bestLeadAngleRad) / DEG, share: valueOf(d.bestEfficiency) },
    run: { leadDeg: d.leadAngleRad / DEG, share: valueOf(d.threadEfficiency) },
    edgeShare: d.efficiencyAtHoldingEdge,
  };
}
/** The lead angles whose points the text of More lists. */
export const CURVE_SAMPLES_DEG = [2, 4, 8, 20, 40, 50] as const;
export const curveSampleLine = (): string =>
  CURVE_SAMPLES_DEG.map((deg) => `${deg}°: ${percent(valueOf(threadEfficiencyAt(deg * DEG, RIG.muThread)))} %`).join('; ') + '.';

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
  /** The label of the action button, or null when the handle is the action. */
  readonly action: 'Unwrap' | 'Let go' | null;
  /** The choices of the number of starts, or null when there is no such choice. */
  readonly startsChoices: readonly number[] | null;
  readonly handle: { readonly label: string; readonly unit: string; readonly min: number; readonly max: number; readonly step: number; readonly start: number } | null;
  readonly play: boolean;
  /** The starting state: one start, without the collar. */
  readonly start: Case;
}
export const ACTIVITIES: Readonly<Record<ActivityId, Activity>> = {
  A001: {
    id: 'A001', title: 'Unwrap the thread', goal: 'See how one turn of a thread makes a ramp.',
    instruction: 'Press Unwrap and watch one turn of the thread.',
    guess: { question: 'If the screw had three starts, would the ramp be steeper, gentler or the same?', options: ['Steeper', 'Gentler', 'The same'] },
    action: 'Unwrap', startsChoices: STARTS_CHOICES, handle: null, play: false, start: { starts: 1 },
  },
  A002: {
    id: 'A002', title: 'Raise and lower', goal: 'Find what it takes to raise and to lower the load.',
    instruction: 'Turn the handle to raise the load. Then press Reset this and turn it the other way to lower it.',
    guess: { question: 'Will lowering take more torque than raising, less, or the same?', options: ['More', 'Less', 'The same'] },
    action: null, startsChoices: null, handle: { label: 'Turn of the handle', unit: '°', min: -360, max: 360, step: 10, start: 0 }, play: true, start: { starts: 1 },
  },
  A003: {
    id: 'A003', title: 'Will it run back?', goal: 'Find out whether a screw holds its load.',
    instruction: 'Choose one, two or three starts and let go of the handle.',
    guess: { question: 'With three starts, what will happen when you let go?', options: ['It holds', 'On the edge', 'It runs down'] },
    action: 'Let go', startsChoices: STARTS_CHOICES, handle: null, play: false, start: { starts: 1 },
  },
};

/** The sentence after Unwrap. `first` is true while only the single-start thread has been unwrapped. */
export function unwrapSentence(starts: number, first: boolean): string {
  const d = dataOf({ starts }), rise = mm(d.leadM), slope = angle(d.leadAngleRad);
  if (starts === 1) {
    return first ? `One turn of the thread is a ramp that rises ${rise} mm over a run of ${mm(d.unwrappedBaseM)} mm: a slope of ${slope}.`
      : `With one start the thread climbs ${rise} mm in one turn, the same as the pitch. The slope is ${slope}.`;
  }
  return `With ${starts} starts the thread climbs ${rise} mm in one turn: ${starts} times the pitch. The slope is ${slope}.`;
}
export const runStaysNote = (): string => `The run stays ${mm(dataOf({ starts: 1 }).unwrappedBaseM)} mm in every case. Only the rise changes.`;
export const LOWER_IS_LESS = 'Lowering takes less torque than raising, but it still takes torque.';
export function threeStartsSentence(): string {
  const d = dataOf({ starts: 3 });
  return `With three starts the slope (${angle(d.leadAngleRad)}) is steeper than the friction angle (${angle(d.frictionAngleRad)}). The thread no longer holds the load by itself.`;
}
export const CLOSE_TO_EDGE = 'It is close to the edge.';
/** How near the friction angle a holding thread's slope is before the lab says so: a display choice. */
export const CLOSE_TO_EDGE_RAD = 1 * DEG;
/** The remark after Let go about a thread that holds, but not by much; empty otherwise. With the collar the margin is another one. */
export function edgeRemark(c: Case): string {
  const d = dataOf(c);
  return !c.collar && d.threadState === 'self-locking' && d.frictionAngleRad - d.leadAngleRad <= CLOSE_TO_EDGE_RAD ? CLOSE_TO_EDGE : '';
}

/** Whether the cases tried so far show what the observation says (SSOT 3.3). */
export function explored(id: ActivityId, tried: readonly Case[]): boolean {
  if (id === 'A001') return new Set(tried.map((c) => c.starts)).size > 1;
  if (id === 'A002') return tried.some((c) => c.operation === 'raise') && tried.some((c) => c.operation === 'lower');
  const states = tried.map((c) => dataOf({ starts: c.starts }).threadState);
  return states.includes('self-locking') && states.includes('overhauling');
}
/**
 * Whether what answers the activity's guess may be shown: after a guess, or after the learner has done what the guess is about (seen the
 * slope with three starts or with two numbers of starts; raised and lowered; let go with three starts). The guess stays optional.
 */
export function revealed(id: ActivityId, guessed: boolean, tried: readonly Case[]): boolean {
  if (guessed) return true;
  if (id === 'A002') return explored(id, tried);
  return tried.some((c) => c.starts === 3) || explored(id, tried);
}

/** The line under More while the answer waits. */
export const WAITING_LINES: Readonly<Record<ActivityId, string>> = {
  A001: 'The lead and the length of the slope appear after your guess, or once you have unwrapped the thread with three starts.',
  A002: 'The torques, the push on the handle and the work over a turn appear after your guess, or once you have both raised and lowered the load.',
  A003: 'The torques, the graph of efficiency with its points and the table of states appear after your guess, or once you have let go with three starts.',
};

/** The "What you found" sentence for the cases tried, or an empty string while there is nothing to say yet. */
export function observation(id: ActivityId, tried: readonly Case[]): string {
  const last = tried[tried.length - 1];
  if (!last) return '';
  if (id === 'A001') return unwrapSentence(last.starts, tried.every((c) => c.starts === 1));
  if (id === 'A002') return explored(id, tried) ? LOWER_IS_LESS : '';
  return tried.some((c) => c.starts === 3) ? threeStartsSentence() : '';
}

// The lines of More

/** The work of one full turn of the handle, raising or lowering. */
export function workLine(operation: 'raise' | 'lower', c: Case = { starts: 1 }): string {
  const s = sampleOf({ ...c, operation }, TURN_RAD);
  return operation === 'raise'
    ? `Raising: ${joules(s.workInJ)} J in, ${joules(s.workOnLoadJ)} J to the load, ${joules(s.frictionWorkJ)} J to friction.`
    : `Lowering: ${joules(s.workInJ)} J in, ${joules(-s.workOnLoadJ)} J given by the load, ${joules(s.frictionWorkJ)} J to friction.`;
}
export function handleLine(c: Case = { starts: 1 }): string {
  const d = dataOf(c);
  return `The push on the ${mm(RIG.handleLengthM)} mm handle: ${force(valueOf(d.handleForceRaiseN))} N raising, ${force(Math.abs(d.handleForceLowerN))} N lowering.`;
}
export function collarLine(starts = 1): string {
  const d = dataOf({ starts, collar: true });
  return `With the collar: raising ${torque(valueOf(d.totalTorqueRaiseNm!))} N·m (${force(valueOf(d.handleForceRaiseN))} N on the handle), lowering ${torque(Math.abs(d.totalTorqueLowerNm!))} N·m (${force(Math.abs(d.handleForceLowerN))} N), overall efficiency ${percent(valueOf(d.overallEfficiency!))} %.`;
}
/** With `show` false, what answers the activity's guess is left out; the rule stays. */
export function moreLines(id: ActivityId, c: Case, show = true): readonly string[] {
  const d = dataOf(c);
  if (id === 'A001') {
    return [
      `tan λ = L / (π dₘ), with dₘ = dₒ − p/2 = ${mm(d.meanDiameterM)} mm.`,
      ...(show ? [
        `Pitch ${mm(RIG.pitchM)} mm, lead ${mm(d.leadM)} mm with ${startsWords(c.starts)}.`,
        `The sloping side of the ramp is ${fig(1000 * d.unwrappedSlopeLengthM, 1)} mm long with ${startsWords(c.starts)}.`,
      ] : []),
    ];
  }
  // The collar is named only while its friction is added, and the work over a turn then includes the collar's, as the line beside the handle does.
  // The collar's own line gives the push on the handle, so the thread-only push is left out then.
  if (id === 'A002') {
    const run: Case = { starts: 1, collar: c.collar ?? false };
    return show ? [workLine('raise', run), workLine('lower', run), c.collar ? collarLine() : handleLine()] : [];
  }
  return [curveSampleLine()];
}

/** Where the handle has got to in a raise or lower case: the load's travel and the work so far, from the model's query. */
export function travelLine(c: Case, psiDeg: number): string {
  const s = sampleOf(c, psiDeg * DEG), raising = c.operation === 'raise';
  return `Handle turned ${fig(psiDeg, 0)}°: the load has ${raising ? 'risen' : 'fallen'} ${mm(Math.abs(s.loadTravelM))} mm. Work put in ${joules(s.workInJ)} J; ${
    raising ? `the load gains ${joules(s.workOnLoadJ)} J` : `the load gives ${joules(-s.workOnLoadJ)} J`}; ${joules(s.frictionWorkJ)} J goes to friction.`;
}

// Playback and export (SSOT 2.8)

export const PLAY_SECONDS = 4;
export const PLAYBACK_NOTE = 'Not to time';
export const REDUCED_MOTION_STEP_DEG = 30;
export const SCRUB_STEP_DEG = 1;
export const EXPORT_INTERVALS = 100;

// Geometry of the side view. Stage units are those of the SVG view box, y downward. The screw and its thread are to scale; the
// handle and the beam are not.

export const JACK_STAGE = { width: 360, height: 480, centreX: 180, unitsPerMm: 6, nutTopY: 330, nutBottomY: 450, headTopY: 200, headHeight: 30, cupHeight: 24, loadHeight: 40, handleLength: 150 } as const;
/** One thread band of the side view: a parallelogram. `start` is the start it belongs to (0 first), `marked` is the highlighted turn. */
export interface Band { readonly points: readonly Vec[]; readonly start: number; readonly marked: boolean }

/**
 * The thread drawn rises to the right across the front, a right-hand thread, and the nut is fixed: the screw rises when it is turned
 * anticlockwise seen from above. On the side view that is a negative turn, so the front of the screw moves from left to right.
 */
export const RAISING_ON_SCREEN = -1;

export function jackScene(c: Case, psiDeg = 0) {
  const d = dataOf(c), u = JACK_STAGE.unitsPerMm, cx = JACK_STAGE.centreX;
  const travelM = c.operation && c.operation !== 'let-go' ? sampleOf(c, psiDeg * DEG).loadTravelM : 0;
  const rise = 1000 * travelM * u, outer = (1000 * RIG.outsideDiameterM * u) / 2, core = (1000 * d.coreDiameterM * u) / 2;
  const pitch = 1000 * RIG.pitchM * u, slant = (1000 * d.leadM * u) / 2, headTop = JACK_STAGE.headTopY - rise;
  const headBottom = headTop + JACK_STAGE.headHeight;
  // The thread stays where it is engaged with the fixed nut; only the head and the load move with the screw.
  const count = Math.ceil((JACK_STAGE.nutTopY - headBottom + slant) / pitch);
  const bands: Band[] = Array.from({ length: count }, (_, k) => {
    const y = JACK_STAGE.nutTopY - k * pitch;
    return { points: [[cx - outer, y], [cx + outer, y - slant], [cx + outer, y - slant - pitch / 2], [cx - outer, y - pitch / 2]] as Vec[], start: k % c.starts, marked: k === 1 };
  });
  // Lowering turns the handle the other way from raising.
  const turn = (c.operation === 'lower' ? -psiDeg : psiDeg) * RAISING_ON_SCREEN * DEG;
  return {
    core: { x: cx - core, y: headBottom, width: 2 * core, height: JACK_STAGE.nutTopY - headBottom },
    bands,
    clip: { top: headBottom, bottom: JACK_STAGE.nutTopY },
    nut: { x: cx - outer - 60, y: JACK_STAGE.nutTopY, width: 2 * outer + 120, height: JACK_STAGE.nutBottomY - JACK_STAGE.nutTopY },
    head: { x: cx - outer - 10, y: headTop, width: 2 * outer + 20, height: JACK_STAGE.headHeight },
    collar: { x: cx - outer - 2, y: headTop - 6, width: 2 * outer + 4, height: 6, shown: !!c.collar },
    cup: { x: cx - outer - 14, y: headTop - 6 - JACK_STAGE.cupHeight, width: 2 * outer + 28, height: JACK_STAGE.cupHeight },
    load: { x: 30, y: headTop - 6 - JACK_STAGE.cupHeight - JACK_STAGE.loadHeight, width: JACK_STAGE.width - 60, height: JACK_STAGE.loadHeight },
    handle: { from: [cx, headTop + JACK_STAGE.headHeight / 2] as Vec, to: [cx + JACK_STAGE.handleLength * Math.cos(turn), headTop + JACK_STAGE.headHeight / 2 + 0.25 * JACK_STAGE.handleLength * Math.sin(turn)] as Vec },
    travelM,
    runsDown: (c.operation ?? 'let-go') === 'let-go' && d.jackState === 'runs-back',
  };
}

// The curved arrow of the second activity (SSOT 3.3): the sense of the torque on the screw, round its axis just above the nut, with words.
// Only the front half of the turn is seen. It runs the way the thread needs (and the handle goes): left to right raising, right to left lowering.
export const TURN_ARC = { rx: 112, ry: 22, y: 296, fromDeg: 30, toDeg: 150, steps: 24, labelY: 354 } as const;
/** Null unless a torque acts the way the handle turns: with no operation, and when the load is held back or needs no torque to lower. */
export function torqueArrow(c: Case): { readonly points: readonly Vec[]; readonly words: string; readonly says: string } | null {
  const op = c.operation ?? 'let-go';
  if (op === 'let-go') return null;
  const d = dataOf(c), torqueNm = op === 'raise' ? raiseTorque(d).valueSI : lowerTorque(d);
  if (torqueNm === null || torqueNm <= 0) return null;
  const { rx, ry, y, fromDeg, toDeg, steps } = TURN_ARC;
  const points = Array.from({ length: steps + 1 }, (_, i): Vec => {
    const at = (fromDeg + ((toDeg - fromDeg) * i) / steps) * DEG;
    return [JACK_STAGE.centreX + rx * Math.cos(at), y + ry * Math.sin(at)];
  });
  return { points: op === 'raise' ? [...points].reverse() : points, words: `torque to ${op}`, says: `A curved arrow round the screw shows the torque to ${op}.` };
}

// Geometry of the unwrapped ramp: one turn drawn to true scale, rising to the right. Force arrows use one scale in all activities.

export const RAMP_STAGE = { width: 640, height: 460, foot: [80, 300] as Vec, baseLength: 480, blockSide: 40 } as const;
/** 8 kN is 40 % of the drawn base, in every activity; the scale never changes. */
export const UNITS_PER_N = (0.4 * RAMP_STAGE.baseLength) / 8000;
export const SCALE_BAR = { forceN: 2000, length: 2000 * UNITS_PER_N, label: '2 kN' } as const;
export interface Arrow { readonly from: Vec; readonly to: Vec }
const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1]];
const times = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k];

/**
 * The unwrapped turn and the forces on it. A raise or lower case shows the thread's own forces: the level push, the normal force and
 * friction (the collar is not on the ramp). A let-go case has no push, and the model gives no normal force or friction for it, so
 * only the weight is drawn. The level push stops at the face of the block and friction is drawn just under the surface, so that the
 * short arrows are not hidden. `drawnSlopeRad` tilts the drawing more than the thread for a figure that says so; the sizes of the
 * forces stay those of the model.
 */
export function rampScene(c: Case, drawnSlopeRad?: number) {
  const d = dataOf(c), a = drawnSlopeRad ?? d.leadAngleRad;
  const up: Vec = [Math.cos(a), -Math.sin(a)], out: Vec = [-Math.sin(a), -Math.cos(a)];
  const foot = RAMP_STAGE.foot, end = add(foot, [RAMP_STAGE.baseLength, 0]), top = add(end, [0, -RAMP_STAGE.baseLength * Math.tan(a)]);
  const half = RAMP_STAGE.blockSide / 2;
  const centre = add(add(foot, times(up, RAMP_STAGE.baseLength / (2 * Math.cos(a)))), times(out, half));
  const arrow = (v: Vec): Arrow => ({ from: centre, to: add(centre, v) });
  const pushing = (x_N: number): Arrow => {
    const to = add(centre, [-Math.sign(x_N) * half, 0]);
    return { from: add(to, [-x_N * UNITS_PER_N, 0]), to };
  };
  const rubbing = (x_N: number): Arrow => {
    const from = add(centre, times(out, -(half + 7)));
    return { from, to: add(from, times(up, x_N * UNITS_PER_N)) };
  };
  const op = c.operation ?? 'let-go', raising = op === 'raise' && d.threadForceRaiseN.valueSI !== null;
  // Horizontal force on the block, positive towards up the ramp; friction along the ramp, positive up the slope.
  const thread = raising ? { push: d.threadForceRaiseN.valueSI!, normal: d.threadNormalRaiseN.valueSI!, friction: -d.threadFrictionRaiseN.valueSI! }
    : op === 'lower' ? { push: -d.threadForceLowerN, normal: d.threadNormalLowerN, friction: d.threadFrictionLowerN } : null;
  return {
    foot, end, top,
    block: { centre, side: RAMP_STAGE.blockSide, turnDeg: -a / DEG },
    labels: {
      base: `π × ${mm(d.meanDiameterM)} mm = ${fig(1000 * d.unwrappedBaseM, 1)} mm`,
      rise: `lead ${mm(d.leadM)} mm`,
      angle: `λ = ${angle(d.leadAngleRad)}`,
      slope: `${fig(1000 * d.unwrappedSlopeLengthM, 1)} mm`,
    },
    run: `run ${mm(d.unwrappedBaseM)} mm`,
    /** The line at the friction angle from the foot of the ramp. */
    frictionLine: { to: add(end, [0, -RAMP_STAGE.baseLength * Math.tan(d.frictionAngleRad)]), label: `friction angle ${angle(d.frictionAngleRad)}` },
    weight: arrow([0, RIG.loadN * UNITS_PER_N]),
    push: thread && thread.push !== 0 ? pushing(thread.push) : null,
    normal: thread ? arrow(times(out, thread.normal * UNITS_PER_N)) : null,
    friction: thread && thread.friction !== 0 ? rubbing(thread.friction) : null,
    badge: BADGES[d.jackState],
  };
}

// Three screws of one pitch with one, two and three starts, for the figure of the first idea. Side view, to one scale; half a turn shows.
export const SCREW_STAGE = { width: 256, height: 236, left: 34, unitsPerMm: 3, top: 20, bottom: 218 } as const;
export function screwScene(starts: number) {
  const u = SCREW_STAGE.unitsPerMm, d = dataOf({ starts }), pitch = 1000 * RIG.pitchM * u, lead = 1000 * d.leadM * u, slant = lead / 2;
  const x0 = SCREW_STAGE.left, x1 = x0 + 1000 * RIG.outsideDiameterM * u, { top, bottom } = SCREW_STAGE;
  const count = Math.ceil((bottom - top + slant) / pitch) + 1;
  const bands = Array.from({ length: count }, (_, k) => {
    const y = bottom - k * pitch;
    return { points: [[x0, y], [x1, y - slant], [x1, y - slant - pitch / 2], [x0, y - pitch / 2]] as Vec[], start: k % starts, k };
  });
  /** The height of the right-hand end of band `k`, where the dimensions are taken. */
  const crest = (k: number): number => bottom - k * pitch - slant;
  return {
    x0, x1, core: { x: x0 + pitch / 2, width: x1 - x0 - pitch }, bands,
    // One number beside each start, a pitch and more apart so that they can be told from each other.
    numbers: Array.from({ length: starts }, (_, i) => {
      const k = 8 - i * (starts + 1);
      return { text: String((k % starts) + 1), x: x0 - 8, y: bottom - k * pitch - pitch / 4 };
    }),
    pitch: { x: x1 + 12, from: crest(7), to: crest(8), label: `pitch ${mm(RIG.pitchM)} mm` },
    lead: { x: x1 + 12, from: crest(1), to: crest(1 + starts), label: `lead ${mm(d.leadM)} mm` },
  };
}

// The figures of the written sections. Stage B draws them from these cases; the sentences are their text alternatives.

export interface FigureText { readonly title: string; readonly alt: string; readonly labels?: readonly string[] }

export function figureTexts(): Readonly<Record<string, FigureText>> {
  const [one, two, three] = STARTS_CHOICES.map((starts) => dataOf({ starts })) as [F02Data, F02Data, F02Data];
  const collared = dataOf({ starts: 1, collar: true });
  const lam = [one, two, three].map((d) => angle(d.leadAngleRad)), phi = angle(one.frictionAngleRad);
  const loadKN = fig(RIG.loadN / 1000, 0), pitch = mm(RIG.pitchM), lead = [one, two, three].map((d) => mm(d.leadM));
  const run = fig(1000 * one.unwrappedBaseM, 1), slopeSide = fig(1000 * one.unwrappedSlopeLengthM, 1);
  const up = { push: force(valueOf(one.threadForceRaiseN)), normal: force(valueOf(one.threadNormalRaiseN)), friction: force(valueOf(one.threadFrictionRaiseN)) };
  const down = { push: force(Math.abs(one.threadForceLowerN)), normal: force(one.threadNormalLowerN), friction: force(one.threadFrictionLowerN) };
  const bestShare = percent(valueOf(one.bestEfficiency)), bestLead = angle(valueOf(one.bestLeadAngleRad)), edge = percent(one.efficiencyAtHoldingEdge);
  return {
    screwJack: {
      title: 'The screw jack',
      alt: `A screw jack under a beam carrying a load of ${loadKN} kN. A vertical square-threaded screw turns in a fixed nut. A load cup sits on the screw head with a ring, the collar, between them. A handle turns the screw. One turn of the thread is picked out.`,
      labels: [`load ${loadKN} kN`, 'handle', 'nut (fixed)', 'screw', 'collar'],
    },
    threeStarts: {
      title: 'One, two and three starts',
      alt: `Three screws with the same ${pitch} mm pitch. With one start the lead is ${lead[0]} mm, with two starts ${lead[1]} mm and with three starts ${lead[2]} mm.`,
      labels: [`pitch ${pitch} mm`, ...lead.map((l) => `lead ${l} mm`), '1', '2', '3'],
    },
    oneTurnFlat: {
      title: 'One turn laid flat',
      alt: `One turn of the thread unrolled into a ramp that rises ${lead[0]} mm over a run of ${run} mm, a slope of ${lam[0]}.`,
      labels: [`π × ${mm(one.meanDiameterM)} mm = ${run} mm`, `lead ${lead[0]} mm`, `λ = ${lam[0]}`, `${slopeSide} mm`],
    },
    forcesRaising: {
      title: 'Forces on the unwrapped thread',
      alt: `The loaded thread as a block on the unwrapped ramp. Raising: weight ${fig(RIG.loadN, 0)} N down, a level push of ${up.push} N up the ramp, normal force ${up.normal} N, friction ${up.friction} N down the slope. Lowering: the level push is ${down.push} N the other way, normal force ${down.normal} N, friction ${down.friction} N up the slope.`,
      labels: [`W = ${fig(RIG.loadN, 0)} N`, `${up.push} N`, `N = ${up.normal} N`, `friction ${up.friction} N`, 'slope drawn steeper than it is', SCALE_BAR.label],
    },
    forcesLowering: {
      title: 'The forces when lowering',
      alt: `Lowering the jack: a level push of ${down.push} N the lowering way, normal force ${down.normal} N, friction ${down.friction} N up the slope.`,
      labels: [`W = ${fig(RIG.loadN, 0)} N`, `${down.push} N`, `N = ${down.normal} N`, `friction ${down.friction} N`, 'slope drawn steeper than it is', SCALE_BAR.label],
    },
    threeRamps: {
      title: 'Three ramps and the friction angle',
      alt: `Three ramps with slopes of ${lam[0]}, ${lam[1]} and ${lam[2]} beside the friction angle of ${phi}. The first two are flatter than the friction angle and hold their load. The third is steeper and lets the load run down.`,
      labels: [`friction angle ${phi}`, ...lam, BADGES[one.jackState], BADGES[two.jackState], BADGES[three.jackState]],
    },
    collar: {
      title: 'The collar',
      alt: `The screw head turns under a load cup that does not turn. Friction on the ring between them, the collar, gives a torque of ${torque(collared.collarTorqueNm!)} N·m against the turning.`,
      labels: ['R_c', 'thread friction', 'collar friction', `M_c = ${torque(collared.collarTorqueNm!)} N·m`],
    },
    efficiencyGraph: {
      title: 'Efficiency against lead angle',
      alt: `Efficiency rises from zero as the lead angle grows, reaches ${bestShare} % near ${bestLead} and then falls. Only lead angles up to ${phi} hold the load, and there the efficiency stays below ${edge} %.`,
      labels: ['holds its load', `${bestShare} %`, bestLead, ...[one, two, three].map((d) => `${percent(valueOf(d.threadEfficiency))} %`), `${edge} %`],
    },
  };
}

/** The worked problems that open the lab at their own case. */
export const LAB_LINKS: readonly { readonly problemId: string; readonly to: string; readonly label: string; readonly activity: ActivityId; readonly starts: number; readonly collar: boolean }[] = [
  { problemId: 'F02-P001', to: '/lab/F02/experiment', label: 'Open this case in the lab', activity: 'A002', starts: 1, collar: false },
  { problemId: 'F02-P002', to: '/lab/F02/experiment', label: 'Open this case in the lab', activity: 'A003', starts: 3, collar: true },
  { problemId: 'F02-P003', to: '/lab/F02/experiment', label: 'Open this case in the lab', activity: 'A003', starts: 1, collar: false },
];
