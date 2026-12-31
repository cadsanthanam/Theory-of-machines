// F07 view: turns the model's SI results into the units of the page, the geometry of the drawings as plain data and the sentences of
// the Experiment. Every force, tension, torque, heat rate and state comes from model.ts; this file scales, places, rounds and words.
// Four numbers on the screen are simple arithmetic on model values, not results of a solver (topic SSOT 5.5): a moment as a force times
// its arm, the net pull W - S, and the two percentages. The sense of a moment (clockwise or counter-clockwise) is read from the drawn
// layout and the model's friction role. No React and no SVG. Wording is draft.
import { DEG, RPM } from '../../src/shared/learning/authoring';
import { F07_PRESETS, query, solveBrake } from './model';
import type { BandInput, BlockInput, DrumSense, F07Data, F07Input, FrictionDirection, FrictionRole, RopeInput } from './model';
import { brakeRun } from './run';

export type Point = readonly [x: number, y: number];

// ---- Numbers ---------------------------------------------------------------------------------------------------------------------------

/** A rounded number with a true minus sign, and never "−0.0". A half goes up, although the machine may hold it a hair below. */
export function fig(x: number, decimals: number): string {
  const s = (Math.abs(x) * (1 + 1e-12)).toFixed(decimals);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
/** At most this many decimals, with no noughts on the end: 56.25, 112.5, 225. */
export const trimmed = (x: number, decimals: number): string => fig(x, decimals).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
export const mm = (m: number): number => m * 1000;
export const degrees = (rad: number): number => rad / DEG;
export const radians = (deg: number): number => deg * DEG;
export const rpmOf = (radPerS: number): number => radPerS / RPM;
export const speedOf = (revPerMin: number): number => revPerMin * RPM;
/** The number inside a model quantity that may be absent. Throws when it is, so that a bad constant fails a test. */
export function numberOf(value: unknown): number {
  if (typeof value !== 'number') throw new Error('F07 view: the model gives no number here');
  return value;
}

// Rounding of learner-facing numbers (topic SSOT 2.5). The band is chosen from the rounded number, so 999.96 N prints "1000 N".
const banded = (x: number, limit: number, below: number, above: number): string =>
  fig(x, Math.abs(Number(x.toFixed(below))) < limit ? below : above);
export const forceNumber = (newtons: number): string => banded(newtons, 1000, 1, 0);
export const torqueNumber = (newtonMetres: number): string => banded(newtonMetres, 100, 2, 1);
export const forceText = (newtons: number): string => `${forceNumber(newtons)} N`;
export const torqueText = (newtonMetres: number): string => `${torqueNumber(newtonMetres)} N·m`;
export const kilowatts = (watts: number): string => fig(watts / 1000, 2);
export const powerText = (watts: number): string => (Math.abs(Math.round(watts)) < 1000 ? `${fig(watts, 0)} W` : `${kilowatts(watts)} kW`);
export const lengthText = (metres: number): string => `${fig(mm(metres), 1)} mm`;
export const ratioText = (ratio: number): string => fig(ratio, 3);
export const coefficientText = (mu: number): string => fig(mu, 3);
export const angleText = (rad: number): string => `${trimmed(degrees(rad), 2)}°`;
export const speedText = (radPerS: number): string => `${fig(rpmOf(radPerS), 0)} rev/min`;
export const SENSE_WORDS: Readonly<Record<DrumSense, string>> = { ccw: 'counter-clockwise', cw: 'clockwise' };
export const reversed = (sense: DrumSense): DrumSense => (sense === 'ccw' ? 'cw' : 'ccw');

// ---- Cases -----------------------------------------------------------------------------------------------------------------------------

/** The model's data for a case the page can show. The self-gripping block is one: its run is 'unsupported' and still has data. */
export function dataOf(input: F07Input): F07Data {
  const r = solveBrake(input);
  if ((r.status !== 'valid' && r.status !== 'unsupported') || !r.data) throw new Error('F07 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as F07Data;
}

/** What the three activities start from, offer and draw (topic SSOT 2.3, 2.8, 3.3 and 4). */
export const EXPERIMENT = {
  faceStepsMm: [0, 40, 200, 400, 600, 700],
  startFaceMm: 40,
  startSense: { block: 'ccw', band: 'cw' },
  /** The marker moves round the band in this many equal steps, 2.25° each. */
  markerSteps: 100,
  weightsN: [200, 400, 600],
  startWeightN: 400,
  wantedTorqueNm: 150,
  /** One force scale in each of the first two activities, printed as a bar this long in the drawing. */
  forceScale: { block: { newtons: 200, lengthMm: 40 }, band: { newtons: 500, lengthMm: 60 } },
  /** The band is drawn this thick at this tension, and in proportion elsewhere. */
  bandWidth: { newtons: 2000, widthMm: 30 },
  tensionPlotMaxN: 2000,
  exportIntervals: 100,
} as const;
export const ACTIVITY_TITLES = ['Which way does friction push the lever?', 'Wrap a band', 'Measure the power'] as const;
export const scaleBarText = (brake: 'block' | 'band'): string => `${EXPERIMENT.forceScale[brake].newtons} N`;

/** The first activity's brake is worked by a given pull. */
export const blockCase = (faceMm: number = EXPERIMENT.startFaceMm, sense: DrumSense = EXPERIMENT.startSense.block) =>
  ({ ...F07_PRESETS.block, faceHeightM: faceMm / 1000, drumSense: sense }) as Extract<BlockInput, { effortMode: 'given-pull' }>;
export const bandCase = (sense: DrumSense = EXPERIMENT.startSense.band): BandInput => ({ ...F07_PRESETS.band, drumSense: sense });
export const ropeCase = (weightN: number = EXPERIMENT.startWeightN): RopeInput => ({ ...F07_PRESETS.rope, deadWeightN: weightN });

export const FACE_LIMIT_MESSAGE = `The rubbing face can be from ${EXPERIMENT.faceStepsMm[0]} to ${EXPERIMENT.faceStepsMm[5]} mm below the pivot on this rig.`;
export const WEIGHT_LIMIT_MESSAGE = `The weights on this rig are ${EXPERIMENT.weightsN[0]}, ${EXPERIMENT.weightsN[1]} and ${EXPERIMENT.weightsN[2]} N.`;

// ---- Words from the model's states ---------------------------------------------------------------------------------------------------

export const BADGES: Readonly<Record<FrictionRole, string>> = {
  helps: 'Friction helps the pull',
  opposes: 'Friction fights the pull',
  neutral: 'No help from friction',
  'self-locking': 'Grips by itself',
};
/** The friction arrows of a drum turning, and of a drum held still. */
export const frictionLabel = (input: F07Input): 'sliding' | 'holding' => (input.drumSpeedRadS === 0 ? 'holding' : 'sliding');
const PIVOT_WORDS: Readonly<Record<FrictionDirection, string>> = { 'toward-pivot': 'toward', 'away-from-pivot': 'away from', none: '' };

/**
 * The one sentence for the state of a case (topic SSOT 2.6). Where two states hold at once, the first of this list is said: the
 * brake grips by itself (or no force can do it), no friction, no pull, the drum held still, then the friction role or the tight end.
 */
export function stateSentence(input: F07Input): string {
  const r = solveBrake(input);
  if (r.status !== 'valid' || !r.data) return r.diagnostics[0]!.message;
  const d = r.data;
  if (input.device === 'rope') {
    const spring = input.ropeMode === 'grip' ? numberOf(d.springReadingN) : input.springReadingN;
    return `The rope takes ${forceText(input.deadWeightN - spring)} more on the weight side. At ${speedText(input.drumSpeedRadS)} the drum gives up ${powerText(numberOf(d.heatRateW))} to the rope, all of it as heat.`;
  }
  if (input.mu === 0) return `With no friction the ${input.device} only presses on the drum. There is no braking torque.`;
  if (input.effortMode === 'given-pull' && input.pullN === 0) return 'With no pull the brake is off: no braking torque.';
  const torque = torqueText(numberOf(d.brakingTorqueNm));
  if (input.drumSpeedRadS === 0) return `The drum is not turning. ${torque} is the most this brake can hold before the drum slips. No heat is made.`;
  if (input.device === 'band') {
    const tight = forceText(numberOf(d.tightTensionN));
    return d.tightEnd === 'pin'
      ? `The drum's surface runs in under the band at the pin end, so that end is tight: ${tight} against ${forceText(numberOf(d.slackTensionN))} at the lever. Braking torque ${torque}.`
      : `The drum's surface runs in under the band at the lever end, so the lever has to hold the tight end: ${tight}. Braking torque only ${torque}.`;
  }
  if (d.frictionRole === 'neutral')
    return `The rubbing face is level with the pivot, so friction neither helps nor fights the pull. The brake works the same both ways: ${torque}.`;
  const moves = `The drum's surface moves ${PIVOT_WORDS[d.frictionOnBlock!]} the pivot, so it drags the block that way and ${d.frictionRole === 'helps' ? 'presses it on harder' : 'eases it off'}.`;
  return `${moves} Braking torque ${torque} against the rotation.`;
}

const COUNT_WORDS = ['', '', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
/** "Eight" for a factor that is a small whole number, else the number to two decimals. */
const timesWord = (factor: number): string => {
  const whole = Math.round(factor);
  return Math.abs(factor - whole) < 1e-9 && COUNT_WORDS[whole] ? COUNT_WORDS[whole] : trimmed(factor, 2);
};
/**
 * The first activity's observation. `seenBoth` is whether the learner has had the drum both ways at this height; until then the
 * sentence for the start height speaks only of the case on screen.
 */
export function blockObservation(faceMm: number, sense: DrumSense, seenBoth: boolean): string {
  const input = blockCase(faceMm, sense), r = solveBrake(input);
  if (r.status !== 'valid' || !r.data) return r.diagnostics[0]!.message;
  const d = r.data, torque = torqueText(numberOf(d.brakingTorqueNm));
  if (faceMm === 0) return `Level with the pivot: ${torque} both ways.`;
  if (faceMm === EXPERIMENT.startFaceMm) {
    if (!seenBoth) return stateSentence(input);
    const of = (s: DrumSense) => torqueText(numberOf(dataOf(blockCase(faceMm, s)).brakingTorqueNm));
    return `With the top of the drum moving toward the pivot, the drum drags the block that way and presses it on harder: ${of('ccw')}. Moving away from the pivot, it eases it off a little: ${of('cw')}.`;
  }
  return d.frictionRole === 'helps'
    ? `${timesWord(numberOf(d.selfEnergisingFactor))} times the torque of a level face for the same pull: ${torque}.`
    : `Moving away from the pivot, the top of the drum drags the block that way and eases it off: ${torque}.`;
}
/** The second activity's observation, before and after the learner has had the drum both ways. */
export function bandObservation(sense: DrumSense, seenBoth: boolean): string {
  if (!seenBoth) return stateSentence(bandCase(sense));
  const of = (s: DrumSense) => torqueText(numberOf(dataOf(bandCase(s)).brakingTorqueNm));
  return `The band is tight where the drum runs in under it. With the slack end on the lever the brake gives ${of('cw')}; reversed, only ${of('ccw')}.`;
}
/**
 * The change named in the first activity's comparison: what the torque does with the drum the other way at this height. It is said
 * beside the two torques, so only once the learner has had both.
 */
export function blockChange(faceMm: number, sense: DrumSense): string {
  const torqueAt = (s: DrumSense) => dataOf(blockCase(faceMm, s)).brakingTorqueNm;
  const now = torqueAt(sense), before = torqueAt(reversed(sense));
  const lead = `With the drum ${SENSE_WORDS[sense]} instead of ${SENSE_WORDS[reversed(sense)]}`;
  if (now === undefined) return `${lead}, the brake grips by itself: there is no torque value, where it was ${torqueText(numberOf(before))}.`;
  if (before === undefined) return `${lead}, the brake no longer grips by itself: its torque is ${torqueText(now)}.`;
  if (torqueText(now) === torqueText(before)) return `${lead}, the braking torque is the same: ${torqueText(now)}.`;
  return `${lead}, the braking torque is ${now > before ? 'larger' : 'smaller'}: ${torqueText(now)} against ${torqueText(before)}.`;
}
export const markerSentence = (tensionN: number): string => `Here the band pulls with ${forceText(tensionN)}.`;
/** The third activity across the three weights. */
export function weightsObservation(): string {
  const [a, b, c] = weightRows();
  return `The spring balance always reads ${fig((100 * b!.springN) / b!.weightN, 2)} % of the weight on this rope: the grip sets the ratio. The power grows with the weight: ${kilowatts(a!.powerW)}, ${kilowatts(b!.powerW)} and ${kilowatts(c!.powerW)} kW.`;
}

// ---- When an activity counts as explored (topic SSOT 3.3; no score) -------------------------------------------------------------------

/** What the learner has had on the stage of the activity in hand. */
export interface Seen {
  /** The block brake's states as "face:sense". */
  readonly block: readonly string[];
  readonly band: readonly DrumSense[];
  /** The marker has been taken to the tight end; it starts at the slack end. */
  readonly tightEnd: boolean;
  readonly weights: readonly number[];
}
/**
 * A001: both directions at one face height, and the last height, 700 mm. A002: both directions, and the marker at both ends of the band.
 * A003: two weights.
 */
export function explored(id: 'A001' | 'A002' | 'A003', seen: Seen): boolean {
  if (id === 'A001') {
    const last = EXPERIMENT.faceStepsMm[EXPERIMENT.faceStepsMm.length - 1]!;
    return EXPERIMENT.faceStepsMm.some((mm) => seen.block.includes(`${mm}:ccw`) && seen.block.includes(`${mm}:cw`))
      && seen.block.some((s) => s.startsWith(`${last}:`));
  }
  if (id === 'A002') return seen.tightEnd && seen.band.includes('ccw') && seen.band.includes('cw');
  return new Set(seen.weights).size > 1;
}
export const EXPLORED_LINE = 'You have explored this activity.';

// ---- The tension round a band --------------------------------------------------------------------------------------------------------

export interface TensionPoint { readonly psiRad: number; readonly psiDeg: number; readonly tensionN: number; readonly frictionPerRadianNPerRad: number }
/** The model's answer `step` of `steps` equal steps round the wrap from the slack end. */
export function tensionAt(input: BandInput, step: number, steps: number = EXPERIMENT.markerSteps): TensionPoint {
  const psi = step >= steps ? input.wrapRad : (input.wrapRad * Math.max(0, step)) / steps;
  const q = query({ runId: '', input: brakeRun.snapshot(input), result: solveBrake(input) }, psi);
  if (q.status !== 'valid' || !q.data) throw new Error('F07 view: ' + (q.diagnostics[0]?.message ?? q.status));
  return { psiRad: psi, psiDeg: degrees(psi), tensionN: q.data.tensionN, frictionPerRadianNPerRad: q.data.frictionPerRadianNPerRad };
}
/** The whole wrap at the export points: the line of the plot and the table beside it show these same points. */
export const tensionSeries = (input: BandInput): TensionPoint[] =>
  Array.from({ length: EXPERIMENT.exportIntervals + 1 }, (_, i) => tensionAt(input, i, EXPERIMENT.exportIntervals));
export const PLOT_LABELS = {
  title: 'Tension round the band',
  x: 'angle round the band from the slack end, ψ (°)',
  y: 'tension (N)',
  tableHead: ['Angle from the slack end', 'Tension'],
} as const;

// ---- Metrics, More and the values in force -------------------------------------------------------------------------------------------

export type Row = readonly [label: string, value: string];
export const NO_VALUE = 'no value';

export function blockMetrics(faceMm: number, sense: DrumSense): readonly Row[] {
  const d = dataOf(blockCase(faceMm, sense));
  return [['Braking torque', d.brakingTorqueNm === undefined ? NO_VALUE : torqueText(d.brakingTorqueNm)]];
}
export function bandMetrics(sense: DrumSense): readonly Row[] {
  const d = dataOf(bandCase(sense));
  return [
    ['Braking torque', torqueText(numberOf(d.brakingTorqueNm))],
    [`Tight tension (${d.tightEnd} end)`, forceText(numberOf(d.tightTensionN))],
    [`Slack tension (${d.tightEnd === 'pin' ? 'lever' : 'pin'} end)`, forceText(numberOf(d.slackTensionN))],
  ];
}
/** The third activity: the two readings are shown on entry; the power only after More or a new weight. */
export function ropeMetrics(weightN: number): { readonly readings: readonly Row[]; readonly power: Row } {
  const d = dataOf(ropeCase(weightN));
  return {
    readings: [['Dead weight, W', `${weightN} N`], ['Spring balance, S', forceText(numberOf(d.springReadingN))]],
    power: ['Power', powerText(numberOf(d.heatRateW))],
  };
}

const moment = (newtonMetres: number): string => `${fig(newtonMetres, 2)} N·m`;
/**
 * The senses of the moments about the pivot in the drawn layouts (pivot at the left, pull downward at the right): the pull turns the
 * lever clockwise; the push on a block and the band's lever end turn it the other way. Friction on a block turns it the pull's way when
 * it helps and the other way when it fights (the model's friction role).
 */
export const PULL_SENSE: DrumSense = 'cw';
export const PUSH_SENSE: DrumSense = reversed(PULL_SENSE);
export const frictionSense = (role: FrictionRole): DrumSense | null => (role === 'neutral' ? null : role === 'opposes' ? PUSH_SENSE : PULL_SENSE);
const turned = (newtonMetres: number, sense: DrumSense | null): string => `${moment(newtonMetres)}${sense ? `, ${SENSE_WORDS[sense]}` : ''}`;
/** The balance of moments about the pivot as a sum of the three printed moments, or why there is none. */
function momentEquation(role: FrictionRole, push: number, friction: number, pull: number): string {
  if (role === 'neutral') return `N b = F a: ${moment(push)} = ${moment(pull)}`;
  const sign = role === 'opposes' ? '+' : '−';
  return `N b ${sign} μ N c = F a: ${fig(push, 2)} ${sign} ${fig(friction, 2)} = ${moment(pull)}`;
}
/**
 * The first activity's More: the three moments about the pivot with their senses and the equation they make, then what else the pull
 * does, each with the value for the drum turning the other way in brackets. The height at which the brake grips by itself is given only where friction helps: the other
 * way round no face below the pivot makes it grip.
 */
export function blockMore(faceMm: number, sense: DrumSense): readonly Row[] {
  const p = blockCase(faceMm, sense), d = dataOf(p), other = dataOf(blockCase(faceMm, reversed(sense)));
  const helping = d.frictionRole === 'helps' || d.frictionRole === 'self-locking';
  const gripAt = helping ? numberOf(d.selfLockHeightM) : 0;
  const height: readonly Row[] = gripAt > 0 ? [['Grips by itself with the face this far below the pivot', lengthText(gripAt)]] : [];
  const armWords = d.frictionRole === 'neutral' ? 'b' : helping ? 'b − μ c' : 'b + μ c';
  const armValue = `${fig(numberOf(d.leverArmOfNormalM), 3)} m`;
  const pullMoment = p.pullN * p.leverArmM;
  if (d.normalForceN === undefined) return [['Moment of the pull, F a', turned(pullMoment, PULL_SENSE)],
    ['Moment equation, F a = N (b − μ c)', 'b − μ c is not above zero, so no pull is needed'], [`Arm of N with friction, ${armWords}`, armValue], ...height];
  const pushMoment = d.normalForceN * p.blockArmM, rubMoment = numberOf(d.frictionForceN) * Math.abs(p.faceHeightM);
  const compared = other.normalForceN !== undefined;
  const reverse = (show: (data: F07Data) => string): string => (compared ? ` (${show(other)} reversed)` : '');
  const armReversed = compared && d.frictionRole !== 'neutral' ? ` (${helping ? 'b + μ c' : 'b − μ c'} reversed)` : '';
  const pivot = (x: F07Data) => forceText(numberOf(x.pivotForceSizeN)), bearing = (x: F07Data) => forceText(numberOf(x.bearingForceSizeN));
  return [
    ['Moment of the pull, F a', turned(pullMoment, PULL_SENSE)],
    ['Moment of the push, N b', turned(d.normalForceN * p.blockArmM, PUSH_SENSE)],
    [`Moment of friction, μ N c${d.frictionRole === 'helps' ? ', with the pull' : d.frictionRole === 'opposes' ? ', against the pull' : ''}`,
      turned(rubMoment, frictionSense(d.frictionRole!))],
    ['Moment equation', momentEquation(d.frictionRole!, pushMoment, rubMoment, pullMoment)],
    [`Arm of N with friction, ${armWords}${armReversed}`, armValue + reverse((x) => `${fig(numberOf(x.leverArmOfNormalM), 3)} m`)],
    ...height,
    ['Force of the pivot pin on the lever', pivot(d) + reverse(pivot)],
    ['Force of the bearing on the drum', bearing(d) + reverse(bearing)],
    ['Heat rate', powerText(numberOf(d.heatRateW)) + reverse((x) => powerText(numberOf(x.heatRateW)))],
  ];
}
export function bandMore(): readonly Row[] {
  const p = bandCase(), d = dataOf(p), other = dataOf(bandCase(reversed(p.drumSense)));
  const pull = (sense: DrumSense) =>
    forceText(numberOf(dataOf({ device: 'band', drumSense: sense, drumSpeedRadS: p.drumSpeedRadS, effortMode: 'given-torque', targetTorqueNm: EXPERIMENT.wantedTorqueNm,
      leverArmM: p.leverArmM, bandArmM: p.bandArmM, drumRadiusM: p.drumRadiusM, mu: p.mu, wrapRad: p.wrapRad }).pullN));
  return [
    ['Ratio of the tensions, e^(μθ)', `${ratioText(numberOf(d.tensionRatio))} with θ = ${fig(p.wrapRad, 3)} rad`],
    ['Lever balance', `F a = T b, with T the tension at the lever end`],
    ...(p.effortMode === 'given-pull' ? [['Moment of the pull, F a', turned(p.pullN * p.leverArmM, PULL_SENSE)] as Row] : []),
    ['Moment of the band’s lever end, T b', turned(numberOf(d.leverEndTensionN) * p.bandArmM, PUSH_SENSE)],
    [`Pull for ${EXPERIMENT.wantedTorqueNm} N·m, slack end on the lever`, pull('cw')],
    [`Pull for ${EXPERIMENT.wantedTorqueNm} N·m, tight end on the lever`, pull('ccw')],
    ['Heat rate, clockwise', powerText(numberOf(d.heatRateW))],
    ['Heat rate, counter-clockwise', powerText(numberOf(other.heatRateW))],
  ];
}
/** One row for each weight of the third activity. */
export function weightRows(): { readonly weightN: number; readonly springN: number; readonly netN: number; readonly torqueNm: number; readonly powerW: number }[] {
  return EXPERIMENT.weightsN.map((weightN) => {
    const d = dataOf(ropeCase(weightN)), springN = numberOf(d.springReadingN);
    return { weightN, springN, netN: weightN - springN, torqueNm: numberOf(d.brakingTorqueNm), powerW: numberOf(d.heatRateW) };
  });
}
export function ropeMore(weightN: number): readonly Row[] {
  const p = ropeCase(weightN), d = dataOf(p), power = numberOf(d.heatRateW), thin = numberOf(d.heatRateThinW);
  const readings = dataOf({ device: 'rope', drumSpeedRadS: p.drumSpeedRadS, ropeMode: 'readings', deadWeightN: weightN, springReadingN: numberOf(d.springReadingN),
    ropeTurns: p.ropeTurns!, drumDiameterM: p.drumDiameterM, ropeDiameterM: p.ropeDiameterM });
  return [
    ['Torque, M = (W − S)(D + d)/2', torqueText(numberOf(d.brakingTorqueNm))],
    ['Power, P = M ω', powerText(power)],
    ['Power leaving out the rope’s thickness (approximate)', `${powerText(thin)}, ${fig((100 * (power - thin)) / power, 1)} % low`],
    ['Grip of the rope, μ = ln(W/S)/θ', coefficientText(numberOf(readings.inferredMu))],
  ];
}
/** The values in force that the Experiment does not change, for More and the export record. */
export function valuesInForce(device: 'block' | 'band' | 'rope'): readonly Row[] {
  if (device === 'block') {
    const p = blockCase();
    return p.effortMode === 'given-pull'
      ? [['Pull, F', `${p.pullN} N`], ['Pivot to pull, a', `${trimmed(mm(p.leverArmM), 1)} mm`], ['Pivot to block, b', `${trimmed(mm(p.blockArmM), 1)} mm`],
        ['Drum radius, r', `${trimmed(mm(p.drumRadiusM), 1)} mm`], ['Coefficient of friction, μ', String(p.mu)], ['Drum speed', speedText(p.drumSpeedRadS)]]
      : [];
  }
  if (device === 'band') {
    const p = bandCase();
    return p.effortMode === 'given-pull'
      ? [['Pull, F', `${p.pullN} N`], ['Pivot to pull, a', `${trimmed(mm(p.leverArmM), 1)} mm`], ['Pivot to the band, b', `${trimmed(mm(p.bandArmM), 1)} mm`],
        ['Drum radius, r', `${trimmed(mm(p.drumRadiusM), 1)} mm`], ['Wrap, θ', angleText(p.wrapRad)], ['Coefficient of friction, μ', String(p.mu)],
        ['Drum speed', speedText(p.drumSpeedRadS)]]
      : [];
  }
  const p = ropeCase();
  return p.ropeMode === 'grip'
    ? [['Drum diameter, D', `${trimmed(p.drumDiameterM, 2)} m`], ['Rope diameter, d', `${trimmed(mm(p.ropeDiameterM), 1)} mm`], ['Turns of rope', trimmed(p.ropeTurns, 2)],
      ['Coefficient of friction of the rope', coefficientText(p.ropeMu)], ['Drum speed', speedText(p.drumSpeedRadS)]]
    : [];
}

// ---- Drawings, as data: millimetres, x to the right, y up ----------------------------------------------------------------------------

export interface Arrow { readonly key: 'pull' | 'normal' | 'frictionOnBlock' | 'frictionOnDrum' | 'pivot'; readonly fromMm: Point; readonly toMm: Point; readonly newtons: number; readonly label: string; readonly line: 'solid' | 'dashed' | 'dotted' }
export interface Box { readonly left: number; readonly right: number; readonly bottom: number; readonly top: number }
const boundsOf = (points: readonly Point[]): Box => {
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  return { left: Math.min(...xs), right: Math.max(...xs), bottom: Math.min(...ys), top: Math.max(...ys) };
};
export const unionOf = (boxes: readonly Box[]): Box => ({
  left: Math.min(...boxes.map((b) => b.left)), right: Math.max(...boxes.map((b) => b.right)),
  bottom: Math.min(...boxes.map((b) => b.bottom)), top: Math.max(...boxes.map((b) => b.top)),
});
/** The lever is drawn at least this far above the rubbing face, and is cranked upward when the face is at or above the pivot. */
const BLOCK_HEIGHT_MM = 30;

/**
 * The block brake: pivot at the origin, lever to the right, block on top of the drum, pull downward at the right end. `faceMm` is the
 * height of the pivot above the rubbing face. Force arrows are on the block brake's one scale and are absent when the model gives no
 * force. The pivot force is drawn only on the lever taken alone.
 */
export function blockLayout(input: BlockInput) {
  const d = dataOf(input), scale = EXPERIMENT.forceScale.block;
  const a = mm(input.leverArmM), b = mm(input.blockArmM), c = mm(input.faceHeightM), r = mm(input.drumRadiusM);
  const beam = c >= BLOCK_HEIGHT_MM ? 0 : BLOCK_HEIGHT_MM - c, face = 0 - c, contact: Point = [b, face];
  const lever: Point[] = beam === 0 ? [[0, 0], [a, 0]] : [[0, 0], [b / 2, beam], [a, beam]];
  const long = (newtons: number) => (newtons / scale.newtons) * scale.lengthMm;
  const arrow = (key: Arrow['key'], from: Point, dx: number, dy: number, newtons: number, label: string, line: Arrow['line']): Arrow =>
    ({ key, fromMm: from, toMm: [from[0] + dx, from[1] + dy], newtons, label, line });
  const arrows: Arrow[] = [], pivotArrow: Arrow[] = [];
  if (input.effortMode === 'given-pull') arrows.push(arrow('pull', [a, beam], 0, -long(input.pullN), input.pullN, 'F', 'solid'));
  if (d.normalForceN !== undefined) {
    const toward = d.frictionOnBlock === 'toward-pivot' ? -1 : 1, friction = numberOf(d.frictionForceN);
    arrows.push(
      arrow('normal', contact, 0, long(d.normalForceN), d.normalForceN, 'N', 'dashed'),
      // Drawn a little apart, so that it is clear which body each acts on.
      arrow('frictionOnBlock', [b, face + 6], toward * long(friction), 0, friction, 'friction on the block', 'dotted'),
      arrow('frictionOnDrum', [b, face - 6], -toward * long(friction), 0, friction, 'friction on the drum', 'dotted'),
    );
    const [rx, ry] = d.pivotForceN!;
    pivotArrow.push(arrow('pivot', [0, 0], long(rx), long(ry), numberOf(d.pivotForceSizeN), 'pin force', 'solid'));
  }
  const drum = { centreMm: [b, face - r] as Point, radiusMm: r, sense: input.drumSense };
  const bounds = boundsOf([...lever, [b - r, face - 2 * r], [b + r, face], ...arrows.flatMap((x) => [x.fromMm, x.toMm])]);
  return {
    pivotMm: [0, 0] as Point, leverMm: lever, pullPointMm: [a, beam] as Point, contactMm: contact, blockTopMm: beam, drum, arrows, pivotArrow,
    /** The three distances of the lever, each as a dimension line. */
    dimensions: [
      { key: 'a', fromMm: [0, 0] as Point, toMm: [a, 0] as Point, text: `a = ${trimmed(a, 1)} mm` },
      { key: 'b', fromMm: [0, 0] as Point, toMm: [b, 0] as Point, text: `b = ${trimmed(b, 1)} mm` },
      { key: 'c', fromMm: [b, 0] as Point, toMm: [b, face] as Point, text: `c = ${trimmed(Math.abs(c), 1)} mm` },
    ],
    scaleBarMm: scale.lengthMm, bounds,
  };
}
/** Which way the pivot pin pushes the lever, in words, from the signs of the model's components; empty when the model gives no force. */
export function pinWords(input: BlockInput): string {
  const f = dataOf(input).pivotForceN;
  if (!f) return '';
  const words = [f[1] > 0 ? 'up' : f[1] < 0 ? 'down' : '', f[0] > 0 ? 'to the right' : f[0] < 0 ? 'to the left' : ''].filter(Boolean);
  return words.join(' and ');
}
/** One frame that holds the first activity at every height and either way, so that the force scale never changes. */
export const blockFrame = (): Box =>
  unionOf(EXPERIMENT.faceStepsMm.flatMap((face) => (['ccw', 'cw'] as const).map((s) => blockLayout(blockCase(face, s)).bounds)));

/**
 * The band brake: pivot at the origin, lever to the right, the pin end of the band on the pivot, the lever end going straight down to
 * the lever at b, and the drum above, so that going from the pin end round the band to the lever end is clockwise. This layout needs a
 * wrap of more than half a turn; it throws otherwise.
 */
export function bandLayout(input: BandInput) {
  const d = dataOf(input), theta = input.wrapRad;
  const a = mm(input.leverArmM), b = mm(input.bandArmM), r = mm(input.drumRadiusM);
  const pinRun = (b - r + r * Math.cos(theta)) / Math.sin(theta);
  if (!(pinRun > 0)) throw new Error('F07 view: this band cannot be drawn in this layout');
  const centre: Point = [b - r, -(r * Math.sin(theta) + pinRun * Math.cos(theta))];
  const onDrum = (angle: number): Point => [centre[0] + r * Math.cos(angle), centre[1] + r * Math.sin(angle)];
  const attach: Point = [b, 0], leverEnd = onDrum(0), pinEnd = onDrum(theta);
  const width = (newtons: number) => (newtons / EXPERIMENT.bandWidth.newtons) * EXPERIMENT.bandWidth.widthMm;
  // ψ is counted from the slack end: the lever end when the pin end is tight, else the pin end.
  const angleAt = (psi: number) => (d.tightEnd === 'pin' ? psi : theta - psi);
  const wrap = tensionSeries(input).map((t) => ({ ...t, atMm: onDrum(angleAt(t.psiRad)), widthMm: width(t.tensionN) }));
  const scale = EXPERIMENT.forceScale.band;
  const arrows: Arrow[] = input.effortMode === 'given-pull'
    ? [{ key: 'pull', fromMm: [a, 0], toMm: [a, -(input.pullN / scale.newtons) * scale.lengthMm], newtons: input.pullN, label: 'F', line: 'solid' }]
    : [];
  const leverT = numberOf(d.leverEndTensionN), pinT = numberOf(d.tightEnd === 'pin' ? d.tightTensionN : d.slackTensionN);
  return {
    pivotMm: [0, 0] as Point, leverMm: [[0, 0], [a, 0]] as Point[], pullPointMm: [a, 0] as Point,
    drum: { centreMm: centre, radiusMm: r, sense: input.drumSense },
    pinRun: { fromMm: [0, 0] as Point, toMm: pinEnd, widthMm: width(pinT), label: d.tightEnd === 'pin' ? 'tight' : 'slack' },
    leverRun: { fromMm: attach, toMm: leverEnd, widthMm: width(leverT), label: d.tightEnd === 'lever' ? 'tight' : 'slack' },
    wrap, arrows,
    /** Where the marker stands at ψ from the slack end. */
    markerMm: (psiRad: number): Point => onDrum(angleAt(psiRad)),
    scaleBarMm: scale.lengthMm,
    bounds: boundsOf([[0, 0], [a, 0], [centre[0] - r, centre[1] - r], [centre[0] + r, centre[1] + r], pinEnd, ...arrows.map((x) => x.toMm)]),
  };
}

/**
 * The rope brake: a dead weight hanging on the right, the drum turning so as to lift it (counter-clockwise), and the far end of the
 * rope leaving the left side downward to a spring balance fixed to the floor.
 */
export function ropeLayout(weightN: number) {
  const p = ropeCase(weightN), d = dataOf(p);
  const drumR = mm(p.drumDiameterM) / 2, rope = mm(p.ropeDiameterM), radius = drumR + rope / 2, floor = -2 * drumR;
  return {
    drum: { centreMm: [0, 0] as Point, radiusMm: drumR, sense: 'ccw' as DrumSense },
    rope: { radiusMm: radius, widthMm: rope, turns: p.ropeTurns!, startRad: 0, sweepRad: 2 * Math.PI * p.ropeTurns! },
    weight: { fromMm: [radius, 0] as Point, toMm: [radius, -1.4 * drumR] as Point, label: `W = ${weightN} N` },
    balance: { fromMm: [-radius, 0] as Point, toMm: [-radius, floor] as Point, label: `S = ${forceText(numberOf(d.springReadingN))}` },
    floorMm: floor,
    labels: { drum: `D = ${trimmed(p.drumDiameterM, 2)} m`, rope: `d = ${trimmed(rope, 1)} mm`, radius: '(D + d)/2' },
    bounds: boundsOf([[-radius, floor], [radius, radius]]),
  };
}

/** The lever with its block taken alone, in words, with every force on it. */
export function leverText(input: BlockInput): string {
  const d = dataOf(input), pull = input.effortMode === 'given-pull' ? ` The pull F, ${input.pullN} N, acts down at the right end.` : '';
  const lead = `The lever with its block, taken alone.${pull}`;
  if (d.normalForceN === undefined) return `${lead} The brake grips by itself, so the model gives no other force.`;
  const friction = d.frictionOnBlock === 'none' ? '' : ` Friction on the block, ${forceText(numberOf(d.frictionForceN))}, acts ${PIVOT_WORDS[d.frictionOnBlock!]} the pivot.`;
  return `${lead} The drum pushes the block up with ${forceText(d.normalForceN)}.${friction} The pivot pin pushes the lever ${pinWords(input)} with ${forceText(numberOf(d.pivotForceSizeN))}.`;
}

/** The drawing in words, from the model: the text alternative of the Experiment's stage. */
export function stageText(input: F07Input): string {
  const d = dataOf(input);
  if (input.device === 'rope') {
    const spring = input.ropeMode === 'grip' ? numberOf(d.springReadingN) : input.springReadingN;
    return `Rope brake. The drum turns so as to lift the weight. Dead weight ${input.deadWeightN} N, spring balance ${forceText(spring)}.`;
  }
  const turning = `Drum turning ${SENSE_WORDS[input.drumSense]}.`;
  if (input.device === 'band')
    return `${turning} The band is tight at the ${d.tightEnd} end: ${forceText(numberOf(d.tightTensionN))} there, ${forceText(numberOf(d.slackTensionN))} at the ${d.tightEnd === 'pin' ? 'lever' : 'pin'} end. Braking torque ${torqueText(numberOf(d.brakingTorqueNm))} against the rotation.`;
  if (d.normalForceN === undefined) return `${turning} The brake grips by itself: no pull is needed, and no force or torque value is given.`;
  return `${turning} The drum drags the block ${PIVOT_WORDS[d.frictionOnBlock!]} the pivot. Normal force ${forceText(d.normalForceN)}; braking torque ${torqueText(numberOf(d.brakingTorqueNm))} against the rotation.`;
}
