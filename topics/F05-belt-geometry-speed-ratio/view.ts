// F05 view: turns the model's SI results into the units, rounding, sentences and drawing geometry of the lesson screens.
// Every angle of wrap, length, centre distance, ratio, speed and point of the belt comes from model.ts; this file only converts,
// places, rounds and words them.
// Rounding (topic SSOT 2.5): the belt-line angle to 0.01°; wraps to 0.1° in sentences and 0.01° in tables; sizes to 0.1 mm, or 0.01 mm
// where two are compared or added; belt lengths to 0.001 m; a difference of two lengths to 0.01 mm below 10 mm and 0.1 mm from there;
// shaft speeds to 0.1 rev/min; belt speed to 0.01 m/s; the velocity ratio to three decimals.
import type { Vec } from '../../src/shared/kinematics/arrows';
import type { Run } from '../../src/shared/scientific-run';
import { F05_DEFAULT_INPUT, query, solveBeltDrive } from './model';
import type { Drive, F05Data, F05Input, F05Sample, Point } from './model';

export const DEG = Math.PI / 180;

// Rounding. A true minus sign, never "−0", and no space between thousands (the lesson prints "3518.33 mm").

export function fig(x: number, decimals: number): string {
  const s = Math.abs(x).toFixed(decimals);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
export const trim = (s: string): string => (s.includes('.') ? s.replace(/\.?0+$/, '') : s);
/** An angle in degrees, without its sign °: one decimal in sentences, two in tables and for the belt-line angle. */
export const wrapDeg = (rad: number): string => fig(rad / DEG, 1);
export const fineDeg = (rad: number): string => fig(rad / DEG, 2);
/** A given size in millimetres without its unit, with no ".0": "200". */
export const size = (x_m: number): string => trim(fig(1000 * x_m, 2));
export const mm = (x_m: number): string => fig(1000 * x_m, 1);
export const mmFine = (x_m: number): string => fig(1000 * x_m, 2);
/** A belt length in metres without its unit. */
export const metres = (x_m: number): string => fig(x_m, 3);
/** A difference of two lengths in millimetres without its unit. */
export const diff = (x_m: number): string => fig(1000 * x_m, Math.abs(1000 * x_m) >= 9.995 ? 1 : 2);
/** A shaft speed in rev/min as a size, without its unit. */
export const rpm = (w_radPerS: number): string => fig(Math.abs(w_radPerS) * 30 / Math.PI, 1);
export const beltSpeed = (v_mPerS: number): string => fig(v_mPerS, 2);
export const ratio = (r: number): string => fig(r, 3);
/** A signed ratio with its plus or minus written. */
export const signedRatio = (r: number, decimals = 3): string => (r > 0 ? '+' : '') + fig(r, decimals);

export const turnWord = (w_radPerS: number): 'anticlockwise' | 'clockwise' => (w_radPerS < 0 ? 'clockwise' : 'anticlockwise');
/** "the same way as" or "the opposite way to". */
export const wayWords = (drive: Drive): string => (drive === 'open' ? 'the same way as' : 'the opposite way to');

// The cases

/** A drive as the problems give it: millimetres, metres, percent and rev/min. Exactly one of `cMm` and `lengthM`. */
export interface DriveCase {
  readonly drive: Drive;
  readonly d1Mm: number;
  readonly d2Mm: number;
  readonly cMm?: number;
  readonly lengthM?: number;
  readonly tMm?: number;
  readonly slipPercent?: number;
  readonly revPerMin?: number;
}
/** The drive the topic follows, which is the lab's: the model's entry values. */
export const PRESET = {
  drive: 'open', d1Mm: 1000 * F05_DEFAULT_INPUT.driverDiameterM, d2Mm: 1000 * F05_DEFAULT_INPUT.drivenDiameterM, cMm: 1200,
  tMm: 1000 * F05_DEFAULT_INPUT.beltThicknessM, slipPercent: 100 * F05_DEFAULT_INPUT.slip, revPerMin: 900,
} as const satisfies DriveCase;

/** The model's input for a case; a thickness, slip or speed left out is 0, 0 and the lab's 900 rev/min. */
export function inputFor(c: DriveCase): F05Input {
  const rest = {
    drive: c.drive, driverDiameterM: c.d1Mm / 1000, drivenDiameterM: c.d2Mm / 1000, beltThicknessM: (c.tMm ?? 0) / 1000,
    slip: (c.slipPercent ?? 0) / 100, driverSpeedRadPerS: ((c.revPerMin ?? 900) * Math.PI) / 30,
  };
  return c.lengthM === undefined
    ? { ...rest, given: 'centre-distance', centreDistanceM: c.cMm! / 1000 }
    : { ...rest, given: 'belt-length', beltLengthM: c.lengthM };
}

/** The model's data for a case. Throws otherwise, so that a bad constant fails a test and never reaches a learner. */
export function dataOf(p: F05Input = F05_DEFAULT_INPUT): F05Data {
  const r = solveBeltDrive(p);
  if (r.status !== 'valid') throw new Error('F05 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
}
/** The model's query at a distance along the belt. */
export function sampleOf(p: F05Input, lSI: number): F05Sample {
  const r = query({ input: { parametersSI: p }, result: solveBeltDrive(p) } as Run<F05Input, F05Data>, lSI);
  if (r.status !== 'valid') throw new Error('F05 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
}
/** The driven speed in rad/s, signed, in the four cases of SSOT 2.4, each from a run of the model. */
export function drivenSpeeds(p: F05Input = F05_DEFAULT_INPUT) {
  const of = (beltThicknessM: number, slip: number) => dataOf({ ...p, beltThicknessM, slip }).drivenSpeedRadPerS;
  return { thin: of(0, 0), thick: of(p.beltThicknessM, 0), slipping: of(0, p.slip), both: of(p.beltThicknessM, p.slip) };
}

// State sentences (SSOT 2.6; the manuscript's Experiment block). The sentences of refusals and of equal pulleys are the model's own.

export const SLOWED_DOWN = 'Slowed down';
export const AT_REST_SENTENCE = 'The driver is not turning, so nothing turns. The belt’s shape and length are the same.';

export function driveSentence(p: F05Input = F05_DEFAULT_INPUT): string {
  const d = dataOf(p), L = metres(d.beltLengthM);
  return p.drive === 'open'
    ? `Open belt: both pulleys turn the same way. The small pulley is wrapped ${wrapDeg(d.wrapSmallerRad)}°, the large one ${wrapDeg(Math.max(d.wrapDriverRad, d.wrapDrivenRad))}°. The belt is ${L} m long.`
    : `Crossed belt: the pulleys turn opposite ways. Both are wrapped ${wrapDeg(d.wrapDriverRad)}°. The belt is ${L} m long.`;
}
export function speedSentence(p: F05Input = F05_DEFAULT_INPUT): string {
  const w = dataOf(p).drivenSpeedRadPerS;
  return `The driven pulley turns at ${rpm(w)} rev/min ${turnWord(w)}, ${wayWords(p.drive)} the driver.`;
}
export function shortFormulaSentence(p: F05Input = F05_DEFAULT_INPUT): string {
  const d = dataOf(p);
  return `The short formula gives ${metres(d.shortFormulaLengthM)} m, ${diff(d.shortFormulaShortfallM)} mm short of the exact length.`;
}
export function fitSentence(p: F05Input): string {
  const d = dataOf(p);
  if (d.shortFormulaCentreDistanceM === undefined) throw new Error('F05 view: this case is not a belt of a given length.');
  return `A ${metres(d.beltLengthM)} m belt fits with the shafts ${mmFine(d.centreDistanceM)} mm apart. The short formula says ${mmFine(d.shortFormulaCentreDistanceM)} mm, ${diff(d.shortFormulaCentreExcessM!)} mm too far.`;
}
/** The sentences under the stage for a committed case. A refused case gives the model's one sentence. */
export function stateSentences(p: F05Input = F05_DEFAULT_INPUT): readonly string[] {
  const r = solveBeltDrive(p);
  if (r.status !== 'valid') return r.diagnostics.map((d) => d.message);
  if (p.driverSpeedRadPerS === 0) return [AT_REST_SENTENCE];
  const equal = r.diagnostics.map((d) => d.message);
  const lines = equal.length > 0 ? equal : [driveSentence(p)];
  return [...lines, speedSentence(p), ...(p.given === 'belt-length' ? [fitSentence(p)] : [])];
}

// Text alternative of the stage (SSOT 4) and the numbers beside it

export const ENTRY_TEXT = 'The open drive at rest: a small motor pulley and a large machine pulley joined by a flat belt. Nothing is moving and no values are shown yet.';

export function stageText(p: F05Input = F05_DEFAULT_INPUT): string {
  const r = solveBeltDrive(p);
  const pulleys = `pulleys of ${size(p.driverDiameterM)} and ${size(p.drivenDiameterM)} mm`;
  if (r.status !== 'valid') {
    const where = p.given === 'centre-distance' ? `Pulleys of ${size(p.driverDiameterM)} and ${size(p.drivenDiameterM)} mm, shafts ${size(p.centreDistanceM)} mm apart, with no belt.` : `No belt is drawn on ${pulleys}.`;
    return `${where} ${r.diagnostics[0]!.message}`;
  }
  const d = r.data as F05Data, drive = p.drive === 'open' ? 'Open' : 'Crossed';
  const wraps = d.smallerWrapPulley === 'equal'
    ? `Each pulley is wrapped ${wrapDeg(d.wrapDriverRad)}°.`
    : `The small pulley is wrapped ${wrapDeg(d.wrapSmallerRad)}°, the large one ${wrapDeg(Math.max(d.wrapDriverRad, d.wrapDrivenRad))}°.`;
  const turns = p.driverSpeedRadPerS === 0 ? 'Nothing turns.' : `The driven pulley turns at ${rpm(d.drivenSpeedRadPerS)} rev/min ${wayWords(p.drive)} the motor.`;
  return `${drive} belt on ${pulleys}, shafts ${mmFine(d.centreDistanceM).replace(/\.00$/, '')} mm apart. ${wraps} The belt is ${metres(d.beltLengthM)} m long. ${turns}`;
}
/** The compact strip: the wraps, the length, and the driven speed with its sense. Empty while there is no belt. */
export function metrics(p: F05Input = F05_DEFAULT_INPUT): readonly (readonly [string, string])[] {
  const r = solveBeltDrive(p);
  if (r.status !== 'valid') return [];
  const d = r.data as F05Data;
  return [
    ['Wrap on the driver', `${wrapDeg(d.wrapDriverRad)}°`], ['Wrap on the driven pulley', `${wrapDeg(d.wrapDrivenRad)}°`],
    ['Belt length', `${metres(d.beltLengthM)} m`],
    ['Driven speed', p.driverSpeedRadPerS === 0 ? 'at rest' : `${rpm(d.drivenSpeedRadPerS)} rev/min ${turnWord(d.drivenSpeedRadPerS)}`],
  ];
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
    id: 'A001', title: 'Open or crossed', goal: 'See how crossing the belt changes the wraps and the direction.',
    instruction: 'Switch the belt between open and crossed, then press Play.',
    guess: { question: 'With a crossed belt, does the machine pulley turn the same way as the motor or the opposite way?', options: ['The same way as the motor', 'The opposite way to the motor'] },
    steps: ['Press Play with the open belt. Follow the mark on the belt and watch both pulleys.', 'Press Crossed. Press Play again.', 'Compare the shaded wraps of the two drives.'],
  },
  A002: {
    id: 'A002', title: 'Measure the belt', goal: 'Measure the four parts of the belt.',
    instruction: 'Press Unroll and read the belt against the ruler.',
    guess: { question: 'Is the belt longer or shorter than two shaft distances plus half of each rim?', options: ['Longer', 'Shorter', 'Exactly that'] },
    steps: ['Press Unroll.', 'Read the four parts in turn: straight part, curve, straight part, curve.', 'Read the end of the belt on the ruler.'],
  },
  A003: {
    id: 'A003', title: 'Move the shafts closer', goal: 'See what closer shafts do to the wraps and the length, and fit a belt of a set length.',
    instruction: 'Slide the large pulley toward the small one.',
    guess: { question: 'As the shafts come closer, does the belt cover more, less or the same of the small pulley?', options: ['More', 'Less', 'The same'] },
    steps: ['Step the centre distance: 1200, 900, 600, 400, 360, 340 mm.', 'Watch the two shaded wraps and the belt length at each step.', 'At 340 mm, read what the lab says.', 'In More, look at the crossed belt at 400 mm, then choose “Fit a 3.000 m belt”.'],
  },
};

/** The centre distances of the third activity, mm; the lab starts at the first. At the last no belt fits. */
export const CENTRE_STEPS_MM = [1200, 900, 600, 400, 360, 340] as const;
/** The two cases of More in the third activity. */
export const CROSSED_CLOSE_MM = 400;
export const FIT_LENGTH_M = 3;
export const stepInput = (cMm: number, drive: Drive = 'open'): F05Input => inputFor({ ...PRESET, drive, cMm });
export function fitInput(): F05Input {
  const { cMm: _, ...base } = PRESET;
  void _;
  return inputFor({ ...base, lengthM: FIT_LENGTH_M });
}

/** What the learner has done: a drive put on the pulleys or played, the belt unrolled to the end, or a centre distance shown. */
export interface Tried { readonly shown?: Drive; readonly played?: Drive; readonly unrolled?: boolean; readonly centreMm?: number }

/** Whether what was tried completes the activity (SSOT 3.3). */
export function explored(id: ActivityId, tried: readonly Tried[]): boolean {
  if (id === 'A001') return tried.some((t) => t.played === 'open') && tried.some((t) => t.played === 'crossed');
  if (id === 'A002') return tried.some((t) => t.unrolled === true);
  const seen = new Set(tried.flatMap((t) => (t.centreMm === undefined ? [] : [t.centreMm])));
  return seen.size >= 3 && [...seen].some((c) => c <= CROSSED_CLOSE_MM);
}

/**
 * Whether what answers the activity's guess may be shown: after a guess, or after the learner has done what the guess is about.
 * For the first activity that is putting the crossed belt on; for the other two, completing them.
 */
export function revealed(id: ActivityId, guessed: boolean, tried: readonly Tried[]): boolean {
  if (guessed) return true;
  return id === 'A001' ? tried.some((t) => t.shown === 'crossed' || t.played === 'crossed') : explored(id, tried);
}
/** The line under More while the answers wait. */
export const WAITING_LINES: Readonly<Record<ActivityId, string>> = {
  A001: 'What to observe, the numbers and the two drawings appear after your guess, or once you have chosen Crossed.',
  A002: 'What to observe and the numbers appear after your guess, or once you have unrolled the belt.',
  A003: `What to observe, the numbers and the table appear after your guess, or once you have tried three shaft distances, one of them ${CROSSED_CLOSE_MM} mm or closer.`,
};

/** The "What you found" sentence of an activity. */
export function foundSentence(id: ActivityId): string {
  if (id === 'A001') {
    const open = dataOf(), crossed = dataOf(stepInput(PRESET.cMm, 'crossed'));
    return `Open: both pulleys turn the same way, and the small one is wrapped ${wrapDeg(open.wrapSmallerRad)}°. Crossed: they turn opposite ways, and both are wrapped ${wrapDeg(crossed.wrapDriverRad)}°.`;
  }
  if (id === 'A002') {
    const d = dataOf();
    return `Two straight parts of ${metres(d.spanLengthM)} m and two curved parts make ${metres(d.beltLengthM)} m of belt.`;
  }
  return `The closer the shafts, the less the open belt wraps the small pulley. At ${CROSSED_CLOSE_MM} mm it wraps only ${wrapDeg(dataOf(stepInput(CROSSED_CLOSE_MM)).wrapSmallerRad)}°.`;
}
/** The "What you found" sentence for what was tried, or an empty string while there is nothing to say yet. */
export const observation = (id: ActivityId, tried: readonly Tried[]): string => (explored(id, tried) ? foundSentence(id) : '');

/** "What to observe" of each activity. */
export function observeLines(id: ActivityId): readonly string[] {
  if (id === 'A001') {
    const open = dataOf(), crossed = dataOf(stepInput(PRESET.cMm, 'crossed'));
    return [
      `Open: both pulleys turn ${turnWord(open.drivenSpeedRadPerS)}. The wraps are ${wrapDeg(open.wrapDriverRad)}° and ${wrapDeg(open.wrapDrivenRad)}°.`,
      `Crossed: the machine pulley turns ${turnWord(crossed.drivenSpeedRadPerS)}. Both wraps are ${wrapDeg(crossed.wrapDriverRad)}°.`,
      'The large pulley turns more slowly than the small one in both.',
    ];
  }
  if (id === 'A002') {
    const d = dataOf();
    return [
      `Straight parts of ${mmFine(d.spanLengthM)} mm each.`,
      `A curve of ${mmFine(d.arcDriverM)} mm on the small pulley and of ${mmFine(d.arcDrivenM)} mm on the large one.`,
      `The belt ends at ${mmFine(d.beltLengthM)} mm, that is ${metres(d.beltLengthM)} m.`,
    ];
  }
  const at = (c: number) => `${wrapDeg(dataOf(stepInput(c)).wrapSmallerRad)}° at ${c} mm`;
  const none = CENTRE_STEPS_MM[CENTRE_STEPS_MM.length - 1]!;
  return [
    `The small pulley’s wrap falls: ${at(1200)}, ${at(600)}, ${at(400)}.`,
    `At ${none} mm no belt is drawn: “${stateSentences(stepInput(none))[0]}”`,
  ];
}

// The tables and lines of More

export const STEP_HEADERS = ['Shaft distance', 'γ', 'Small wrap', 'Large wrap', 'Belt length', 'Short formula is short by'] as const;
/** The open belt at each step where one fits. */
export function stepRows(): readonly (readonly string[])[] {
  return CENTRE_STEPS_MM.flatMap((c) => {
    const r = solveBeltDrive(stepInput(c));
    if (r.status !== 'valid') return [];
    const d = r.data as F05Data;
    return [[`${c} mm`, `${fineDeg(d.beltLineAngleRad)}°`, `${fineDeg(d.wrapSmallerRad)}°`, `${fineDeg(Math.max(d.wrapDriverRad, d.wrapDrivenRad))}°`, `${metres(d.beltLengthM)} m`, `${diff(d.shortFormulaShortfallM)} mm`]];
  });
}

/** The values that an activity keeps fixed: the hidden effective values of More. */
export function rigLines(id: ActivityId): readonly string[] {
  const p = F05_DEFAULT_INPUT;
  return [
    `Driver pulley ${size(p.driverDiameterM)} mm, driven pulley ${size(p.drivenDiameterM)} mm`,
    ...(id === 'A003' ? [] : [`Shafts ${PRESET.cMm} mm apart`]),
    `Belt ${size(p.beltThicknessM)} mm thick`, `Slip ${PRESET.slipPercent} %`, `Motor at ${PRESET.revPerMin} rev/min anticlockwise`,
  ];
}
export function moreLines(id: ActivityId): readonly string[] {
  if (id === 'A001') {
    const open = dataOf(), crossed = dataOf(stepInput(PRESET.cMm, 'crossed')), s = drivenSpeeds();
    return [
      `γ = ${fineDeg(open.beltLineAngleRad)}° (open) and ${fineDeg(crossed.beltLineAngleRad)}° (crossed). Open wraps 180° − 2γ and 180° + 2γ; crossed wraps 180° + 2γ.`,
      `ω₂/ω₁: ${signedRatio(open.velocityRatio.thinNoSlip)} open and ${signedRatio(crossed.velocityRatio.thinNoSlip)} crossed, thin belt with no slip.`,
      `The machine pulley’s speed, the same way as the motor (open) or the opposite way (crossed): ${rpm(s.thin)} rev/min thin and no slip, ${rpm(s.thick)} with the belt’s thickness, ${rpm(s.slipping)} with the slip, ${rpm(s.both)} with both.`,
      `Rim speed of the motor pulley ${beltSpeed(open.beltSpeedMPerS)} m/s (the belt speed if the belt were thin).`,
    ];
  }
  if (id === 'A002') {
    const d = dataOf(), p = F05_DEFAULT_INPUT;
    return [
      `The exact formula, term by term: 2C cos γ = ${fig(2 * d.spanLengthM, 4)} m, π(R + r) = ${fig(d.halfRimsM, 4)} m, 2γ(R − r) = ${fig(d.extraArcM, 4)} m.`,
      `The short formula (approximate) gives ${metres(d.shortFormulaLengthM)} m, ${diff(d.shortFormulaShortfallM)} mm short of the exact length.`,
      `The belt is ${size(p.beltThicknessM)} mm thick. Its middle line is π × ${size(p.beltThicknessM)} = ${mm(d.centreLineLengthM! - d.beltLengthM)} mm longer than the length on the pulleys: ${metres(d.centreLineLengthM!)} m. Belt makers may quote either length, so check which one is meant.`,
    ];
  }
  const x = dataOf(stepInput(CROSSED_CLOSE_MM, 'crossed')), fit = dataOf(fitInput());
  return [
    `The crossed belt at ${CROSSED_CLOSE_MM} mm: both wraps ${wrapDeg(x.wrapDriverRad)}°, length ${metres(x.beltLengthM)} m. The short formula is ${diff(x.shortFormulaShortfallM)} mm short.`,
    `“Fit a ${metres(fit.beltLengthM)} m belt”: the shafts must be ${mmFine(fit.centreDistanceM)} mm apart. The short formula says ${mmFine(fit.shortFormulaCentreDistanceM!)} mm.`,
  ];
}

// Geometry of the stage. Stage units are those of an SVG view box, y downward; the driver's centre is at (originX, originY).

export const DRIVE_STAGE = { width: 520, height: 220, originX: 50, originY: 110, unitsPerMm: 0.3 } as const;
/** The belt-speed arrows (SSOT 3.3): the scale bar stands for `speedMPerS`. */
export const SPEED_SCALE = { speedMPerS: 5, length: 40, label: '5 m/s' } as const;

export const toStage = ([x, y]: Point): Vec => [DRIVE_STAGE.originX + 1000 * DRIVE_STAGE.unitsPerMm * x, DRIVE_STAGE.originY - 1000 * DRIVE_STAGE.unitsPerMm * y];
const radiusUnits = (diameterM: number): number => 500 * DRIVE_STAGE.unitsPerMm * diameterM;

export interface Arc {
  readonly pulley: 'driver' | 'driven';
  readonly centre: Vec;
  readonly radius: number;
  /** In the model's frame (anticlockwise positive, y up): where the belt meets the pulley, and the signed turn to where it leaves. */
  readonly startRad: number;
  readonly sweepRad: number;
}
export interface Span { readonly number: 1 | 2; readonly from: Vec; readonly to: Vec }

/** Pulleys, belt, wraps and labels. With no belt (the pulleys would touch) `belt` is null and the pulleys stay drawn (FM3). */
export function driveScene(p: F05Input = F05_DEFAULT_INPUT) {
  const r = solveBeltDrive(p);
  const d = r.status === 'valid' ? (r.data as F05Data) : null;
  const centres = r.status === 'valid' || r.status === 'infeasible' ? r.data?.centres : undefined;
  if (!centres) return null;
  const [c1, c2] = centres;
  const pulley = (which: 'driver' | 'driven', centre: Point, diameterM: number) => ({
    which, centre: toStage(centre), radius: radiusUnits(diameterM), label: which === 'driver' ? 'driver (motor)' : 'driven (machine)',
  });
  const pulleys = [pulley('driver', c1, p.driverDiameterM), pulley('driven', c2, p.drivenDiameterM)] as const;
  if (!d) return { pulleys, belt: null, arrows: [], senses: [], gamma: null, scale: null };

  const [a, b, c, e] = d.tangentPoints;
  const side = p.drive === 'open' ? 1 : -1;
  const angleAt = (point: Point, centre: Point) => Math.atan2(point[1] - centre[1], point[0] - centre[0]);
  const arcs: readonly Arc[] = [
    { pulley: 'driver', centre: pulleys[0].centre, radius: pulleys[0].radius, startRad: angleAt(b, c1), sweepRad: d.wrapDriverRad },
    { pulley: 'driven', centre: pulleys[1].centre, radius: pulleys[1].radius, startRad: angleAt(e, c2), sweepRad: side * d.wrapDrivenRad },
  ];
  const spans: readonly Span[] = [{ number: 1, from: toStage(a), to: toStage(b) }, { number: 2, from: toStage(c), to: toStage(e) }];
  const belt = {
    spans, arcs,
    /** A crossed belt: span 2 is drawn passing over span 1. The twist of a real belt is not shown. */
    over: p.drive === 'crossed' ? (2 as const) : null,
    wraps: arcs.map((arc) => ({ ...arc, label: `${wrapDeg(arc.pulley === 'driver' ? d.wrapDriverRad : d.wrapDrivenRad)}°` })),
  };
  // A thin belt's speed, drawn on the far side of each rim in the direction the rim moves there.
  const length = (d.beltSpeedMPerS * SPEED_SCALE.length) / SPEED_SCALE.speedMPerS;
  const way = Math.sign(p.driverSpeedRadPerS);
  const rim = (at: Vec, clockwise: number) => ({ from: at, to: [at[0], at[1] + clockwise * length] as Vec, label: `${beltSpeed(d.beltSpeedMPerS)} m/s` });
  const arrows = way === 0 ? [] : [
    rim([pulleys[0].centre[0] - pulleys[0].radius, pulleys[0].centre[1]], way),
    rim([pulleys[1].centre[0] + pulleys[1].radius, pulleys[1].centre[1]], -way * side),
  ];
  const senses = way === 0 ? [] : [
    { pulley: 'driver' as const, words: turnWord(p.driverSpeedRadPerS) },
    { pulley: 'driven' as const, words: turnWord(d.drivenSpeedRadPerS) },
  ];
  return {
    pulleys, belt, arrows, senses,
    gamma: { label: `γ = ${fineDeg(d.beltLineAngleRad)}°` },
    scale: { length: SPEED_SCALE.length, label: SPEED_SCALE.label },
  };
}

// The belt laid out straight (second activity)

export const UNROLL_SCREEN_S = 2;
export const PIECE_NAMES = ['straight part 1', 'curve on the driver', 'straight part 2', 'curve on the driven pulley'] as const;
export function unrolled(p: F05Input = F05_DEFAULT_INPUT) {
  const d = dataOf(p), lengths = [d.spanLengthM, d.arcDriverM, d.spanLengthM, d.arcDrivenM];
  return {
    pieces: lengths.map((lengthM, i) => ({
      number: i + 1, name: PIECE_NAMES[i]!, lengthM, startM: lengths.slice(0, i).reduce((x, y) => x + y, 0), label: `${mmFine(lengthM)} mm`,
    })),
    totalM: d.beltLengthM,
    totalLabel: `${mmFine(d.beltLengthM)} mm`,
  };
}

// Marks on the belt (SSOT 2.8 and 4)

/**
 * The four joints of the belt, where a straight part meets a curve: the touching point on the stage and the unit vector from the pulley's
 * centre to it. Empty while there is no belt.
 */
export function jointMarks(p: F05Input = F05_DEFAULT_INPUT): readonly { readonly at: Vec; readonly out: Vec }[] {
  const r = solveBeltDrive(p);
  if (r.status !== 'valid') return [];
  const d = r.data as F05Data, [c1, c2] = d.centres;
  // In running order an anticlockwise driver takes span 1 from the driven pulley to the driver, then span 2 back.
  const centreOf = [c2, c1, c1, c2];
  return d.tangentPoints.map((point, i) => {
    const at = toStage(point), c = toStage(centreOf[i]!), n = Math.hypot(at[0] - c[0], at[1] - c[1]);
    return { at, out: [(at[0] - c[0]) / n, (at[1] - c[1]) / n] as Vec };
  });
}
/**
 * The belt-line angle where straight part 1 leaves the driver: the point, and the angle on the stage (clockwise from +x, as an SVG
 * measures it) of that straight part towards the other pulley. Null while there is no belt or the straight part is level.
 */
export function gammaCorner(p: F05Input = F05_DEFAULT_INPUT): { readonly at: Vec; readonly rad: number; readonly reach: number } | null {
  const r = solveBeltDrive(p);
  if (r.status !== 'valid') return null;
  const d = r.data as F05Data, at = toStage(d.tangentPoints[1]), to = toStage(d.tangentPoints[0]);
  if (d.beltLineAngleRad < 1e-9) return null;
  return { at, rad: Math.atan2(to[1] - at[1], to[0] - at[0]), reach: to[0] - at[0] };
}

/** What is wrong with a typed distance along the belt, in the model's words; an empty string when the model takes it. */
export function positionError(p: F05Input, lSI: number): string {
  const r = query({ input: { parametersSI: p }, result: solveBeltDrive(p) } as Run<F05Input, F05Data>, lSI);
  return r.status === 'valid' ? '' : (r.diagnostics[0]?.message ?? '');
}

// Play, the scrubber and the export grid (SSOT 2.8, 4)

export const PLAY_SCREEN_S = 6;
export const EXPORT_INTERVALS = 100;
/** The point of the belt at a distance along it, on the stage, with the pulleys' turns. */
export function markAt(p: F05Input, lSI: number) {
  const q = sampleOf(p, lSI);
  return { at: toStage(q.pointM), piece: q.piece, driverTurnRad: q.driverTurnRad, drivenTurnRad: q.drivenTurnRad };
}
/** One belt length in `PLAY_SCREEN_S` seconds of screen time, again and again. */
export const playDistance = (p: F05Input, screenS: number): number => ((screenS % PLAY_SCREEN_S) / PLAY_SCREEN_S) * dataOf(p).beltLengthM;
/** The four joints, where Play steps to when motion is reduced. */
export function joints(p: F05Input = F05_DEFAULT_INPUT): readonly number[] {
  const u = unrolled(p);
  return [...u.pieces.slice(1).map((piece) => piece.startM), u.totalM];
}
export function beltPath(p: F05Input = F05_DEFAULT_INPUT, intervals: number = EXPORT_INTERVALS) {
  const L = dataOf(p).beltLengthM;
  return Array.from({ length: intervals + 1 }, (_, i) => {
    const lSI = (L * i) / intervals;
    return { lSI, ...sampleOf(p, lSI) };
  });
}

// The figures of the written sections and of the worked problems. Stage B draws them from these cases; `alt` is their text alternative.

export interface FigureText { readonly title: string; readonly alt: string; readonly labels?: readonly string[] }

/** The belt of the third worked problem, m. */
export const STOCK_LENGTH_M = 3.2;

export function figureTexts(): Readonly<Record<string, FigureText>> {
  const open = dataOf(), crossed = dataOf(stepInput(PRESET.cMm, 'crossed'));
  const thin = dataOf({ ...F05_DEFAULT_INPUT, beltThicknessM: 0, slip: 0 });
  const stock = dataOf(inputFor({ drive: 'open', d1Mm: PRESET.d1Mm, d2Mm: PRESET.d2Mm, lengthM: STOCK_LENGTH_M }));
  const d1 = PRESET.d1Mm, d2 = PRESET.d2Mm, C = PRESET.cMm;
  const rSum = (d1 + d2) / 2, rDiff = (d2 - d1) / 2;
  const apart = `${trim(fig(C / 1000, 1))} m`, motor = `${PRESET.revPerMin} rev/min anticlockwise`;
  const wrapOpen = [`${wrapDeg(open.wrapDriverRad)}°`, `${wrapDeg(open.wrapDrivenRad)}°`], wrapCrossed = `${wrapDeg(crossed.wrapDriverRad)}°`;
  const pieces = unrolled().pieces.map((piece) => piece.label);
  const gammaOpen = `${fineDeg(open.beltLineAngleRad)}°`, gammaCrossed = `${fineDeg(crossed.beltLineAngleRad)}°`;
  const n2 = rpm(thin.drivenSpeedRadPerS), v = `${beltSpeed(thin.beltSpeedMPerS)} m/s`;
  return {
    drive: {
      title: 'The drive',
      alt: `A small motor pulley and a large machine pulley, ${apart} apart, joined by an open belt. The motor turns anticlockwise at ${PRESET.revPerMin} revolutions per minute.`,
      labels: ['driver (motor)', 'driven (machine)', `${d1} mm`, `${d2} mm`, apart, motor],
    },
    triangle: {
      title: 'The triangle on the drive',
      alt: 'On each drive a right-angled triangle. Its long side is the centre distance. Its short side is the difference of the radii for the open belt and their sum for the crossed belt.',
      labels: ['C', 'R − r', 'R + r', 'γ'],
    },
    wraps: {
      title: 'The wraps',
      alt: `Open belt: ${wrapOpen[0]} of the small pulley and ${wrapOpen[1]} of the large one are covered. Crossed belt: ${wrapCrossed} of each.`,
      labels: [...wrapOpen, wrapCrossed],
    },
    unrolled: {
      title: 'The belt unrolled',
      alt: `The belt laid straight against a ruler: parts of ${pieces[0]}, ${pieces[1]}, ${pieces[2]} and ${pieces[3]}, ending at ${mmFine(open.beltLengthM)} mm, that is ${metres(open.beltLengthM)} m.`,
      labels: ['1', '2', '3', '4', `${mmFine(open.beltLengthM)} mm`],
    },
    oneSpeed: {
      title: 'One belt speed',
      alt: `With a thin belt and no slip, both rims move at ${v}. The small pulley turns at ${PRESET.revPerMin} rev/min and the large one at ${n2} rev/min.`,
      labels: [v, SPEED_SCALE.label, `${PRESET.revPerMin} rev/min`, `${n2} rev/min`, 'anticlockwise'],
    },
    directions: {
      title: 'Which way they turn',
      alt: 'Open belt: both pulleys anticlockwise. Crossed belt: motor anticlockwise, machine clockwise.',
      labels: ['anticlockwise', 'clockwise'],
    },
    moveApart: {
      title: 'Moving the shafts apart',
      alt: 'Moving the large pulley further out makes both straight parts longer.',
      labels: ['shafts move apart'],
    },
    p001: {
      title: 'The triangle for the open drive',
      alt: `Open belt: a right-angled triangle with long side ${C} mm, short side ${rDiff} mm and an angle of ${gammaOpen} between the belt and the line of centres.`,
      labels: [`C = ${C} mm`, `R − r = ${rDiff} mm`, `γ = ${gammaOpen}`],
    },
    p002: {
      title: 'The triangle for the crossed drive',
      alt: `Crossed belt: a right-angled triangle with long side ${C} mm, short side ${rSum} mm and an angle of ${gammaCrossed} between the belt and the line of centres.`,
      labels: [`C = ${C} mm`, `R + r = ${rSum} mm`, `γ = ${gammaCrossed}`],
    },
    p005: {
      title: `The drive for a ${metres(STOCK_LENGTH_M)} m belt`,
      alt: `Open belt on pulleys of ${d1} mm and ${d2} mm with the shafts ${mmFine(stock.centreDistanceM)} mm apart. The belt is ${metres(stock.beltLengthM)} m long.`,
      labels: [`${mmFine(stock.centreDistanceM)} mm`, `L = ${metres(stock.beltLengthM)} m`],
    },
  };
}

/** The worked problems that open the lab at a case. `drive` is the belt to choose there. */
export const LAB_LINKS: readonly { readonly problemId: string; readonly to: string; readonly label: string; readonly activity: ActivityId; readonly drive: Drive }[] = [
  { problemId: 'F05-P001', to: '/lab/F05/experiment', label: 'Open this case in the lab', activity: 'A001', drive: 'open' },
  { problemId: 'F05-P002', to: '/lab/F05/experiment', label: 'Open this case in the lab', activity: 'A001', drive: 'crossed' },
];
