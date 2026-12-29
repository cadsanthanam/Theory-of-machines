// F08 view: turns the model's SI results into the units of the page, the geometry of the drawings as plain data and the sentences of
// the Experiment. Every radius, speed, ripple, length and state comes from model.ts; this file scales, places, rounds and words.
// What is simple arithmetic on model values, and not a result of a solver: a speed as a share of the greatest, a percentage, the
// height above the lowest point on the magnified gauge and the angle of one tooth. No React and no SVG. Wording is draft.
// The straight parts of the chain between the two sprockets are not placed: that needs the belt geometry link, which is not approved.
import { DEG, RPM } from '../../src/shared/learning/authoring';
import { MODEL_TEETH_MIN, PRESET, query, snapshotOf, solve, TOUCHING_BAND, WHOLE_STEP_BAND } from './model';
import type { Params, Point, QueryData, RunData } from './model';

export type { Point };
export type Sense = 'ccw' | 'cw';

// ---- Numbers ---------------------------------------------------------------------------------------------------------------------------

/** A rounded number with a true minus sign, and never "−0.0". A half goes up, although the machine may hold it a hair below. */
export function fig(x: number, decimals: number): string {
  const s = (Math.abs(x) * (1 + 1e-12)).toFixed(decimals);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
/** At most this many decimals, with no noughts on the end: 85, 27.5, 15.875. */
export const trimmed = (x: number, decimals: number): string => fig(x, decimals).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
export const mm = (m: number): number => m * 1000;
export const degrees = (rad: number): number => rad / DEG;
export const rpmOf = (radPerS: number): number => radPerS / RPM;
export const speedOf = (revPerMin: number): number => revPerMin * RPM;
/** The number inside a model quantity that may be absent. Throws when it is, so that a bad constant fails a test. */
export function numberOf(value: unknown): number {
  if (typeof value !== 'number') throw new Error('F08 view: the model gives no number here');
  return value;
}

// Rounding of learner-facing numbers (topic SSOT 2.5).
export const pitchText = (metres: number): string => `${trimmed(mm(metres), 3)} mm`;
export const lengthNumber = (metres: number): string => fig(mm(metres), 1);
/** A rise and fall is below 10 mm on the sprockets of the lesson and is printed to 0.01 mm. */
export const riseNumber = (metres: number): string => fig(mm(metres), mm(metres) < 10 ? 2 : 1);
export const speedNumber = (metresPerS: number): string => fig(metresPerS, 3);
export const rpmNumber = (radPerS: number): string => fig(Math.abs(rpmOf(radPerS)), 1);
export const percentNumber = (share: number): string => fig(100 * share, 2);
export const ratioText = (ratio: number): string => fig(ratio, 3);
export const pitchesText = (pitches: number): string => fig(pitches, 2);
export const rateText = (perSecond: number): string => trimmed(perSecond, 1);
export const SENSE_WORDS: Readonly<Record<Sense, string>> = { ccw: 'counter-clockwise', cw: 'clockwise' };
export const senseOf = (p: Params): Sense => (p.driverSpeedRadS < 0 ? 'cw' : 'ccw');

// ---- Cases -----------------------------------------------------------------------------------------------------------------------------

/** What the three activities start from, offer and draw (topic SSOT 2.3, 2.8, 3.3 and 4). */
export const EXPERIMENT = {
  pitchM: PRESET.pitchM,
  driverTeeth: PRESET.driverTeeth,
  drivenTeeth: PRESET.drivenTeeth,
  rpm: 300,
  teethChoices: [9, 17, 25],
  centreChoicesMm: [400, 500, 600],
  /** Play runs this many times slower than the real speed; the numbers shown are those of the real speed. */
  slowdown: 100,
  stepsPerTooth: 10,
  gaugeMagnification: 20,
  /** One speed scale for both arrows: this speed is drawn this long. */
  speedScale: { metresPerS: 1, lengthMm: 40 },
  plotTeeth: 3,
  plotPointsPerTooth: 20,
  plotShareAxis: [0.9, 1],
  rippleTableTeeth: [7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 30, 40],
  exportIntervals: 100,
} as const;

export interface DriveCase { readonly pitchMm?: number; readonly z1?: number; readonly z2?: number; readonly rpm?: number; readonly sense?: Sense }
/** A drive with no length question, from page units. The default is the preset of the Experiment. */
export function driveCase(g: DriveCase = {}): Params {
  const { pitchMm = mm(EXPERIMENT.pitchM), z1 = EXPERIMENT.driverTeeth, z2 = EXPERIMENT.drivenTeeth, rpm = EXPERIMENT.rpm, sense = 'ccw' } = g;
  return { pitchM: pitchMm / 1000, driverTeeth: z1, drivenTeeth: z2, driverSpeedRadS: (sense === 'cw' ? -1 : 1) * speedOf(rpm), lengthMode: 'none' };
}
export const centresCase = (centreMm: number, g: DriveCase = {}): Params => ({ ...driveCase(g), lengthMode: 'given-centres', centreDistanceM: centreMm / 1000 });
export const linksCase = (links: number, g: DriveCase = {}): Params => ({ ...driveCase(g), lengthMode: 'given-links', links });

/** The model's data for a case. A run whose chain length cannot be had still has its speeds. */
export function dataOf(p: Params): RunData {
  const r = solve(snapshotOf(p));
  if ((r.status !== 'valid' && r.status !== 'infeasible') || !r.data) throw new Error('F08 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as RunData;
}
/** The model's answer at an angle of the driver. */
export function poseOf(p: Params, chiRad: number): QueryData {
  const r = query({ runId: '', input: snapshotOf(p), result: solve(snapshotOf(p)) }, chiRad);
  if (r.status !== 'valid' || !r.data) throw new Error('F08 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as QueryData;
}
export const toothRad = (teeth: number): number => (2 * Math.PI) / teeth;
export const stepRad = (teeth: number): number => toothRad(teeth) / EXPERIMENT.stepsPerTooth;

// ---- Words of the activities ------------------------------------------------------------------------------------------------------------

export const ACTIVITY_TITLES = ['A chain on a polygon', 'Choose the number of teeth', 'Count teeth, not diameters'] as const;
export const INSTRUCTIONS = [
  'Turn the sprocket slowly and watch the straight part of the chain.',
  'Choose 9, 17 or 25 teeth and compare.',
  'Count the teeth on both sprockets and find the driven speed. Then choose how far apart the shafts are.',
] as const;
export const GUESSES = [
  { task: 'While the sprocket turns steadily, the speed of the chain will:', options: ['stay the same', 'change a little', 'change a lot'] },
  { task: 'With 9 teeth instead of 17, the ripple will be:', options: ['smaller', 'about the same', 'larger'] },
  { task: 'To set the shafts 100 mm further apart, the chain will need about:', options: ['6 more links', '12 more links', '25 more links'] },
] as const;
export const REMEMBER = [
  'Only the part of the pin’s speed along the chain moves the chain.',
  'The graph shows each speed as a share of its own greatest value, so that you compare ripple with ripple.',
  'Count teeth for the speed. Count whole links for the length. A real drive has one shaft that can be moved, to suit the chain.',
] as const;
/** Said where results will stand, until the learner has guessed or done what the guess is about: one line for each activity. */
export const WAITING_WORDS = [
  'The results of this drive appear here after your guess, or once you have turned the sprocket.',
  'The comparison and the tables appear after your guess, or once you have played 9 teeth and one other number.',
  'The results appear here after your guess, or once you have tried two distances between the shafts.',
] as const;
export const TURN_KEYS_WORDS = 'The sprocket. The right arrow key turns it by one tenth of a tooth.';
export const SLOWED_WORDS = `Shown ${EXPERIMENT.slowdown} times slower`;
export const PLOT_AXIS_WORDS = `The axis starts at ${trimmed(100 * EXPERIMENT.plotShareAxis[0], 0)} %`;
export const TEETH_LIMIT_MESSAGE = `The sprockets on this rig have ${EXPERIMENT.teethChoices[0]}, ${EXPERIMENT.teethChoices[1]} or ${EXPERIMENT.teethChoices[2]} teeth.`;
export const CENTRES_LIMIT_MESSAGE = `The shafts on this rig can be ${EXPERIMENT.centreChoicesMm[0]}, ${EXPERIMENT.centreChoicesMm[1]} or ${EXPERIMENT.centreChoicesMm[2]} mm apart.`;
/** Said once an activity counts as explored (topic SSOT 3.3; no score). */
export const EXPLORED_LINE = 'You have explored this activity.';
/**
 * The steps of each activity, for More. `run` is the name on the button that turns the sprocket by itself, which differs when the device
 * asks for less motion.
 */
export function stepsFor(activity: number, run: string): readonly string[] {
  const [a, b, c] = EXPERIMENT.teethChoices;
  if (activity === 0) return [
    'Press Step once. Read the chain speed and note where the height gauge stands.',
    `Press Step four more times, to the middle of the tooth. Each step turns the sprocket by one tenth of a tooth (${fig(degrees(stepRad(EXPERIMENT.driverTeeth)), 2)}°). Look at both again.`,
    'Press Step five more times, to the end of one tooth.',
    `Press ${run} and watch the gauge and the speed graph.`,
  ];
  if (activity === 1) return [
    `With ${b} teeth, press ${run} and let one whole tooth pass.`,
    `Choose ${a} teeth and do the same. The trace with ${b} teeth stays on the graph for comparison.`,
    `Choose ${c} teeth and do the same.`,
  ];
  return [
    'Tap the driver, or press “Count the driver”, to count its teeth. Do the same for the driven sprocket.',
    'Work out the driven speed from the two counts, and check it against the one shown.',
    `Choose ${EXPERIMENT.centreChoicesMm[0]}, ${EXPERIMENT.centreChoicesMm[1]} or ${EXPERIMENT.centreChoicesMm[2]} mm between the shafts.`,
  ];
}
/** The equations behind each activity, for More (topic SSOT 2.4 and 4), in words for the two angles. */
export const EQUATIONS: readonly (readonly string[])[] = [
  ['pitch-circle radius R = p / (2 sin(180°/z))', 'chain speed v = ω R × cos(angle of the pin from the top)', 'chain moved = (whole teeth passed) × p + R × (sin(angle of the pin past the top) + sin(180°/z))'],
  ['pitch-circle radius R = p / (2 sin(180°/z))', 'ripple = 1 − cos(180°/z)', 'least teeth: z greater than 180° divided by the angle whose cosine is 1 − limit'],
  ['pitch-circle diameter d = p / sin(180°/z)', 'driven speed n₂ = n₁ × z₁/z₂', 'pitches K = (z₁ + z₂)/2 + 2C/p + ((z₂ − z₁)/(2π))² × p/C', 'distance C = (p/4) × [(K − A) + √((K − A)² − 8B)], with A = (z₁ + z₂)/2 and B = ((z₂ − z₁)/(2π))²'],
];
export const TOOTH_FORM_NOTE = 'The teeth are drawn as a sketch. Their shape is not part of this model.';
export const RIPPLE_NOTE = 'The ripple, 1 − cos(180°/z), is close to π²/(2z²), so twice the teeth give about a quarter of the ripple.';
export const MEAN_NOTE = 'The mean speed rises with the number of teeth, because each turn carries more pitches.';
export const ROOM_NOTE = 'The distances here use the pitch circles only. Real teeth stand out beyond them, so a real drive needs more room.';

// ---- Sentences from the model's states ----------------------------------------------------------------------------------------------

/** What the drive does: turning, or at rest (topic SSOT 2.6). */
export function motionSentence(p: Params): string {
  const d = dataOf(p);
  if (p.driverSpeedRadS === 0) return `The sprocket is not turning, so the chain is still. Its pitch circle is ${lengthNumber(d.pitchDiameterM[0])} mm across.`;
  return `The chain rides on the corners of a polygon. Its straight part rises and falls ${riseNumber(d.strandRiseM)} mm and its speed changes between ${speedNumber(d.chainSpeedMinMPerS)} and ${speedNumber(d.chainSpeedMaxMPerS)} m/s, ${rateText(d.rippleRateHz)} times a second.`;
}
export function compareSentence(): string {
  const [a, b, c] = EXPERIMENT.teethChoices.map((z1) => percentNumber(dataOf(driveCase({ z1 })).rippleShare));
  const [x, y, z] = EXPERIMENT.teethChoices;
  return `With ${x} teeth the speed ripples by ${a} %. With ${y} it is ${b} %, and with ${z} it is ${c} %.`;
}
export function countedSentence(p: Params = driveCase()): string {
  return `${p.driverTeeth} teeth drive ${p.drivenTeeth}, so the driven sprocket makes ${rpmNumber(dataOf(p).drivenSpeedRadS)} rev/min, turning the same way.`;
}
/** The chain for a wanted centre distance or a number of links; the model's own sentence when there is none, and its note on odd links. */
export function lengthSentence(p: Params): string {
  if (p.lengthMode === 'none') throw new Error('F08 view: this case has no length');
  const r = solve(snapshotOf(p));
  if (r.status !== 'valid') return r.diagnostics[0]?.message ?? r.status;
  const d = r.data as RunData, links = numberOf(d.linksChosen), apart = lengthNumber(numberOf(d.centreDistanceForLinksM));
  if (p.lengthMode === 'given-links') return [`${links} links: set the shafts ${apart} mm apart.`, ...r.diagnostics.map((x) => x.message)].join(' ');
  return `For centres of about ${trimmed(mm(p.centreDistanceM), 1)} mm the chain needs ${pitchesText(numberOf(d.pitchesShortFormula))} pitches. Round up to ${links} links, an even number, and move the shafts apart to ${apart} mm.`;
}

/** Where the carrying pin stands, from the radius at right angles to the straight part: the top when turning counter-clockwise. */
export function pinWords(psiRad: number, sense: Sense): string {
  const place = sense === 'ccw' ? 'the top' : 'the bottom', size = fig(Math.abs(degrees(psiRad)), 1);
  if (Number(size) === 0) return `at ${place}`;
  return `${size}° ${psiRad < 0 ? 'before' : 'past'} ${place}`;
}
/** The text alternative of the stage, from the model. */
export function stageText(p: Params, chiRad: number): string {
  const d = dataOf(p), q = poseOf(p, chiRad), sense = senseOf(p);
  if (p.driverSpeedRadS === 0) return `Driver at rest. The carrying pin is ${pinWords(q.psiRad, sense)}. The chain is still.`;
  return `Driver turning ${SENSE_WORDS[sense]}. The carrying pin is ${pinWords(q.psiRad, sense)}. The chain moves at ${speedNumber(q.chainSpeedMPerS)} m/s, between ${speedNumber(d.chainSpeedMinMPerS)} and ${speedNumber(d.chainSpeedMaxMPerS)} m/s.`;
}

// ---- Readouts, tables and More --------------------------------------------------------------------------------------------------------

export type Row = readonly [label: string, value: string];
export function readout(p: Params, chiRad: number): readonly Row[] {
  const q = poseOf(p, chiRad), pitches = q.strandDisplacementM / p.pitchM;
  // a whole number of pitches is written in full (15.875 mm), any other distance to two decimals
  const moved = trimmed(mm(q.strandDisplacementM), Math.abs(pitches - Math.round(pitches)) < 1e-9 ? 3 : 2);
  return [['Carrying pin', pinWords(q.psiRad, senseOf(p))], ['Chain has moved', `${moved} mm`],
    ['Chain speed', `${speedNumber(q.chainSpeedMPerS)} m/s`], ['Pin height above the centre', `${fig(mm(q.carryingPinHeightM), 2)} mm`]];
}
/**
 * The strip beside the stage in the first two activities (topic SSOT 4): the chain speed now, its greatest and least and the ripple,
 * then where the pin stands. `moved`: the sprocket has been turned. `extremes`: the greatest, the least and the ripple may be said.
 */
export function stripRows(p: Params, chiRad: number, moved: boolean, extremes: boolean): readonly Row[] {
  const d = dataOf(p), [pin, along, speed, height] = readout(p, chiRad) as readonly [Row, Row, Row, Row];
  return [
    ...(moved ? [['Chain speed now', speed[1]] as Row] : []),
    ...(extremes ? [['Greatest speed', `${speedNumber(d.chainSpeedMaxMPerS)} m/s`], ['Least speed', `${speedNumber(d.chainSpeedMinMPerS)} m/s`], ['Ripple', `${percentNumber(d.rippleShare)} %`]] as Row[] : []),
    ...(moved ? [pin, along, height] : []),
  ];
}
/** The strip of the third activity: what has been counted, the driven speed from the two counts, and the links for the distance chosen. */
export function countRows(counted: { readonly driver: boolean; readonly driven: boolean }, centreMm: number | null, p: Params = driveCase()): readonly Row[] {
  return [
    ...(counted.driver ? [['Driver teeth', String(p.driverTeeth)] as Row] : []),
    ...(counted.driven ? [['Driven teeth', String(p.drivenTeeth)] as Row] : []),
    ...(counted.driver && counted.driven ? [['Driven speed', `${rpmNumber(dataOf(p).drivenSpeedRadS)} rev/min`] as Row] : []),
    ...(centreMm === null ? [] : [['Links', String(numberOf(dataOf(centresCase(centreMm)).linksChosen))] as Row]),
  ];
}
/** Names the change from the number of teeth whose trace is kept to the one on the stage; the ripples only when they may be said. */
export function changeSentence(from: number, to: number, values: boolean): string {
  const ripple = (z1: number) => percentNumber(dataOf(driveCase({ z1 })).rippleShare);
  const change = `Compared with ${from} teeth, you now have ${to}.`;
  return values ? `${change} The ripple was ${ripple(from)} % and is now ${ripple(to)} %.` : change;
}

/** The pin at a handover, half a tooth later and a whole tooth later. */
export function toothTable(p: Params = driveCase()) {
  return (['0', 'half', 'one'] as const).map((turned, i) => {
    const q = poseOf(p, (i * toothRad(p.driverTeeth)) / 2), [[, pin], [, moved], [, speed], [, height]] = readout(p, q.chiRad) as readonly [Row, Row, Row, Row];
    return { turned, pin: i === 2 ? `a new pin, ${pin}` : pin, moved, speed, height };
  });
}
/** The comparison of the second activity, one column for each number of teeth. */
export function compareTable() {
  return EXPERIMENT.teethChoices.map((z1) => {
    const d = dataOf(driveCase({ z1 }));
    return {
      teeth: z1, diameter: `${lengthNumber(d.pitchDiameterM[0])} mm`, greatest: `${speedNumber(d.chainSpeedMaxMPerS)} m/s`,
      least: `${speedNumber(d.chainSpeedMinMPerS)} m/s`, mean: `${speedNumber(d.chainSpeedMeanMPerS)} m/s`,
      ripple: `${percentNumber(d.rippleShare)} %`, rise: `${riseNumber(d.strandRiseM)} mm`, rate: rateText(d.rippleRateHz),
    };
  });
}
export const rippleTable = (): readonly (readonly [teeth: number, percent: string])[] =>
  EXPERIMENT.rippleTableTeeth.map((z1) => [z1, percentNumber(dataOf(driveCase({ z1 })).rippleShare)] as const);
export function polygonMore(p: Params = driveCase()): readonly Row[] {
  const d = dataOf(p), tooth = d.toothPeriodS;
  return [
    ['Chain speed at any angle', 'v = ω R × cos(angle of the pin from the top)'],
    ['Mean chain speed, z p n / 60', `${speedNumber(d.chainSpeedMeanMPerS)} m/s`],
    ...(tooth === undefined ? [] : [['One tooth at the real speed', `${fig(tooth, 4)} s`], ['One tooth on this screen', `${fig(tooth * EXPERIMENT.slowdown, 2)} s`]] as Row[]),
  ];
}
/** The table of the third activity, one row for each distance the rig offers. */
export function centresTable() {
  return EXPERIMENT.centreChoicesMm.map((wanted) => {
    const d = dataOf(centresCase(wanted));
    return {
      wanted: `${wanted} mm`, pitches: pitchesText(numberOf(d.pitchesShortFormula)), links: String(numberOf(d.linksChosen)),
      apart: `${lengthNumber(numberOf(d.centreDistanceForLinksM))} mm`,
    };
  });
}
export function countMore(): readonly Row[] {
  const d = dataOf(driveCase()), touching = dataOf(centresCase(EXPERIMENT.centreChoicesMm[1]));
  return [
    ['Pitch-circle diameters', `${lengthNumber(d.pitchDiameterM[0])} and ${lengthNumber(d.pitchDiameterM[1])} mm`],
    ['Ratio of the diameters', ratioText(d.pitchDiameterRatio)], ['Ratio of the teeth', ratioText(d.toothRatio)],
    ['Driven speed from the teeth', `${rpmNumber(d.drivenSpeedRadS)} rev/min`],
    ['Driven speed from the diameters, which is wrong', `${fig(EXPERIMENT.rpm / d.pitchDiameterRatio, 1)} rev/min`],
    ...EXPERIMENT.centreChoicesMm.map((c): Row => [`Chain length for about ${c} mm`, `${lengthNumber(numberOf(dataOf(centresCase(c)).chainLengthM))} mm`]),
    ['Shafts apart with the pitch circles touching', `${lengthNumber(numberOf(touching.touchingCentreDistanceM))} mm`],
    ['Pitches needed when they touch', pitchesText(numberOf(touching.touchingPitches))],
  ];
}

// ---- Traces ---------------------------------------------------------------------------------------------------------------------------

export interface TracePoint { readonly chiRad: number; readonly angleDeg: number; readonly speedMPerS: number; readonly share: number }
const tracePoint = (p: Params, greatest: number, chiRad: number): TracePoint => {
  const q = poseOf(p, chiRad);
  return { chiRad, angleDeg: degrees(chiRad), speedMPerS: q.chainSpeedMPerS, share: greatest === 0 ? 1 : q.chainSpeedMPerS / greatest };
};
/** Chain speed against the driver's angle over three teeth, as a share of the greatest speed. The table alternative has the same points. */
export function speedTrace(p: Params): readonly TracePoint[] {
  const greatest = dataOf(p).chainSpeedMaxMPerS, n = EXPERIMENT.plotTeeth * EXPERIMENT.plotPointsPerTooth;
  const span = EXPERIMENT.plotTeeth * toothRad(p.driverTeeth);
  return Array.from({ length: n + 1 }, (_, i) => tracePoint(p, greatest, (span * i) / n));
}
/** A given speed is written as it was chosen (300 rev/min), not to the decimal of a result. */
const givenSpeed = (p: Params): string => `${trimmed(Math.abs(rpmOf(p.driverSpeedRadS)), 1)} rev/min`;
/** The drive the activities start from, as far as it is given: the pitch and the driver's speed. */
export function givenRows(p: Params = driveCase()): readonly Row[] {
  return [['Chain pitch', pitchText(p.pitchM)], ['Driver speed', `${givenSpeed(p)}, ${SENSE_WORDS[senseOf(p)]}`]];
}
export function startSentence(p: Params = driveCase()): string {
  return `The driver turns at ${givenSpeed(p)} ${SENSE_WORDS[senseOf(p)]}, and the chain pitch is ${pitchText(p.pitchM)}.`;
}
/** How many teeth of the plot the sprocket has been turned through; every tooth of the plot once the whole trace may be shown. */
export const traceUpTo = (trace: readonly TracePoint[], teethTurned: number): readonly TracePoint[] =>
  trace.filter((_, i) => i / EXPERIMENT.plotPointsPerTooth <= teethTurned + 1e-9);
const lowest = (trace: readonly TracePoint[]): string => percentNumber(Math.min(...trace.map((t) => t.share)));
export interface TraceOf { readonly teeth: number; readonly points: readonly TracePoint[] }
/** The text alternative of the speed plot. The dip of the present trace is said only once the whole of it is drawn. */
export function traceSummary(now: TraceOf, whole: boolean, earlier: TraceOf | null): string {
  const first = whole
    ? `Chain speed over three teeth, as a share of its greatest value. With ${now.teeth} teeth it dips to ${lowest(now.points)} %.`
    : `Chain speed as a share of its greatest value, with ${now.teeth} teeth, as far as the sprocket has been turned.`;
  return earlier ? `${first} The earlier trace, with ${earlier.teeth} teeth, dips to ${lowest(earlier.points)} %.` : first;
}
/** The points of the speed plot as a table: a cell is empty where a trace has not been drawn yet. */
export function traceTable(now: TraceOf, earlier: TraceOf | null) {
  const all = earlier ? [now, earlier] : [now], length = Math.max(...all.map((t) => t.points.length));
  return {
    caption: 'The points of the speed graph',
    columns: ['Teeth turned', ...all.flatMap((t) => [`Speed, ${t.teeth} teeth`, `Share, ${t.teeth} teeth`])],
    rows: Array.from({ length }, (_, i) => [trimmed(i / EXPERIMENT.plotPointsPerTooth, 2),
      ...all.flatMap((t) => { const q = t.points[i]; return q ? [`${speedNumber(q.speedMPerS)} m/s`, `${percentNumber(q.share)} %`] : ['', '']; })]),
  };
}

// ---- Export (topic SSOT 4.1): the two CSV tables in SI at full precision, for the shared `csv`. A quantity without a value is an empty cell. --

export type Cell = string | number;
export const RUN_COLUMNS = ['row', 'run_id', 'pitch_m', 'driver_teeth', 'driven_teeth', 'driver_speed_rad_s', 'length_mode', 'centre_distance_m', 'links', 'ripple_target_share',
  'pitch_radius_driver_m', 'pitch_radius_driven_m', 'speed_ratio', 'driven_speed_rad_s', 'chain_speed_max_m_s', 'chain_speed_min_m_s', 'chain_speed_mean_m_s', 'ripple_share',
  'strand_rise_m', 'ripple_rate_hz', 'least_driver_teeth', 'pitches_short_formula', 'links_chosen', 'chain_length_m', 'centre_distance_for_links_m', 'status', 'reason'] as const;
export const QUERY_COLUMNS = ['row', 'chi_rad', 'psi_rad', 'teeth_turned', 'strand_displacement_m', 'chain_speed_m_s', 'carrying_pin_height_m', 'status', 'reason'] as const;
const value = (x: unknown): Cell => (typeof x === 'number' ? x : '');

/** One committed run, in the order of RUN_COLUMNS. */
export function runRow(row: number, runId: string, p: Params): Cell[] {
  const r = solve(snapshotOf(p)), d: Partial<RunData> = r.data ?? {};
  return [row, runId, p.pitchM, p.driverTeeth, p.drivenTeeth, p.driverSpeedRadS, p.lengthMode,
    p.lengthMode === 'given-centres' ? p.centreDistanceM : '', p.lengthMode === 'given-links' ? p.links : '', value(p.rippleTargetShare),
    value(d.pitchRadiusM?.[0]), value(d.pitchRadiusM?.[1]), value(d.speedRatio), value(d.drivenSpeedRadS), value(d.chainSpeedMaxMPerS), value(d.chainSpeedMinMPerS),
    value(d.chainSpeedMeanMPerS), value(d.rippleShare), value(d.strandRiseM), value(d.rippleRateHz), value(d.leastDriverTeeth), value(d.pitchesShortFormula),
    value(d.linksChosen), value(d.chainLengthM), value(d.centreDistanceForLinksM), r.status, r.status === 'valid' ? '' : r.diagnostics.map((x) => x.message).join(' ')];
}
/**
 * The rows of QUERY_COLUMNS: equal intervals over one tooth, both ends included (topic SSOT 2.8), then the row at the cursor.
 * A run that answers no query has its status and reason in place of the numbers.
 */
export function exportRows(p: Params, cursorRad: number): Cell[][] {
  const run = { runId: '', input: snapshotOf(p), result: solve(snapshotOf(p)) }, n = EXPERIMENT.exportIntervals;
  const at = (row: Cell, chiRad: number): Cell[] => {
    const r = query(run, chiRad), q: Partial<QueryData> = r.data ?? {};
    return [row, chiRad, value(q.psiRad), value(q.teethTurned), value(q.strandDisplacementM), value(q.chainSpeedMPerS), value(q.carryingPinHeightM),
      r.status, r.diagnostics.map((x) => x.message).join(' ')];
  };
  return [...Array.from({ length: n + 1 }, (_, i) => at(i, (toothRad(p.driverTeeth) * i) / n)), at('cursor', cursorRad)];
}
/** The sampling entry of the JSON record. */
export const samplingOf = (p: Params) => ({ coordinate: 'chi', unit: 'rad', start: 0, end: toothRad(p.driverTeeth), intervals: EXPERIMENT.exportIntervals, endpointsIncluded: true });
/** The assumptions of the JSON record. */
export const EXPORT_ASSUMPTIONS: readonly string[] = [
  'rigid links and sprockets', 'pins on the polygon corners', 'strand parallel to the line of centres', 'driver at a steady speed',
  'no slack, stretch, wear or backlash', 'two sprockets, the chain round both on the outside', 'driven ripple not modelled', 'length by the short formula',
  `model’s lowest tooth count ${MODEL_TEETH_MIN}`, `rounding band ${WHOLE_STEP_BAND}`, `touching band ${TOUCHING_BAND}`,
];

// ---- Drawings, as data: millimetres, x to the right, y up ----------------------------------------------------------------------------

export interface Arrow { readonly key: 'pin' | 'along'; readonly fromMm: Point; readonly toMm: Point; readonly metresPerS: number; readonly label: string }
const toMm = ([x, y]: Point): Point => [mm(x), mm(y)];

/**
 * A sprocket's teeth as a sketch (topic SSOT 4): one closed outline with a seat under each pin of the model and a tooth between two
 * neighbouring seats. The depths are shares of the pitch chosen for drawing; tooth form is not modelled. `middlesRad` is where each
 * tooth stands, counted counter-clockwise from the one at or just past the top.
 */
export const TOOTH_SKETCH = { rootPitches: 0.18, tipPitches: 0.32 } as const;
export function toothSketch(centreMm: Point, radiusMm: number, pinsMm: readonly Point[], pitchMm: number): { readonly outlineMm: readonly Point[]; readonly middlesRad: readonly number[] } {
  const step = (2 * Math.PI) / pinsMm.length, angles = pinsMm.map(([x, y]) => Math.atan2(y - centreMm[1], x - centreMm[0])).sort((a, b) => a - b);
  const on = (a: number, r: number): Point => [centreMm[0] + r * Math.cos(a), centreMm[1] + r * Math.sin(a)];
  const root = radiusMm - TOOTH_SKETCH.rootPitches * pitchMm, tip = radiusMm + TOOTH_SKETCH.tipPitches * pitchMm;
  const fromTop = (a: number): number => (((a - Math.PI / 2) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  return {
    outlineMm: angles.flatMap((a) => [on(a - 0.1 * step, root), on(a + 0.1 * step, root), on(a + 0.36 * step, tip), on(a + 0.64 * step, tip)]),
    middlesRad: angles.map((a) => a + step / 2).sort((a, b) => fromTop(a) - fromTop(b)),
  };
}

/**
 * The driving sprocket at an angle, its centre at the origin: the pins of the sprocket, the pins of the straight part that runs to the
 * driven sprocket on the right, the carrying pin, its velocity and the part of it along the chain, and the magnified height gauge.
 */
export function sprocketLayout(p: Params, chiRad: number) {
  const d = dataOf(p), q = poseOf(p, chiRad), z = p.driverTeeth, sense = senseOf(p), side = sense === 'cw' ? -1 : 1;
  const pins = q.pinPositionsM.slice(0, z).map(toMm);
  const carrierIndex = q.carryingPinIndex, carrier = pins[carrierIndex]!;
  const long = (v: number): number => (v / EXPERIMENT.speedScale.metresPerS) * EXPERIMENT.speedScale.lengthMm;
  const turning = p.driverSpeedRadS !== 0, full = long(d.chainSpeedMaxMPerS);
  // the pin moves at right angles to its radius, so the top moves left when the driver turns counter-clockwise
  const arrows: Arrow[] = !turning ? [] : [
    { key: 'pin', fromMm: carrier, toMm: [carrier[0] - full * Math.cos(q.psiRad), carrier[1] - side * full * Math.sin(q.psiRad)], metresPerS: d.chainSpeedMaxMPerS, label: `${speedNumber(d.chainSpeedMaxMPerS)} m/s` },
    { key: 'along', fromMm: carrier, toMm: [carrier[0] - long(q.chainSpeedMPerS), carrier[1]], metresPerS: q.chainSpeedMPerS, label: `${speedNumber(q.chainSpeedMPerS)} m/s` },
  ];
  // the lowest height of the pin is the one at a change of pin, one rise below the top of the pitch circle
  const lowest = d.pitchRadiusM[0] - d.strandRiseM;
  return {
    centreMm: [0, 0] as Point, pitchRadiusMm: mm(d.pitchRadiusM[0]), teeth: z, sense,
    teethMm: toothSketch([0, 0], mm(d.pitchRadiusM[0]), pins, mm(p.pitchM)).outlineMm,
    pinsMm: pins, strandMm: q.pinPositionsM.slice(z).map(toMm), carrierIndex, carrierMm: carrier, arrows,
    gauge: { magnification: EXPERIMENT.gaugeMagnification, heightMm: mm(q.carryingPinHeightM - lowest) * EXPERIMENT.gaugeMagnification, fullMm: mm(d.strandRiseM) * EXPERIMENT.gaugeMagnification },
    scaleBar: { lengthMm: EXPERIMENT.speedScale.lengthMm, label: `${EXPERIMENT.speedScale.metresPerS} m/s` },
  };
}

/**
 * The two sprockets, the driver at the origin and the driven one to its right, each with its pins and the pins the chain lies on. With
 * no centre distance chosen (or none that can be had) the driven sprocket is placed for the middle choice and no distance is written.
 * The straight parts of the chain are not placed; the pins the chain lies on are drawn as the half of each sprocket away from the
 * other one, which is a sketch and not a length of wrap.
 */
export function driveLayout(p: Params, chiRad = 0) {
  const d = dataOf(p), still = poseOf(p, chiRad), sense = senseOf(p);
  const given = p.lengthMode !== 'none' && typeof d.centreDistanceForLinksM === 'number';
  const { pitchM, driverTeeth, drivenTeeth, driverSpeedRadS } = p;
  const middle: Params = { pitchM, driverTeeth, drivenTeeth, driverSpeedRadS, lengthMode: 'given-centres', centreDistanceM: EXPERIMENT.centreChoicesMm[1] / 1000 };
  const apart = mm(numberOf(given ? d.centreDistanceForLinksM : dataOf(middle).centreDistanceForLinksM));
  const driver = still.pinPositionsM.slice(0, p.driverTeeth).map(toMm);
  const driven = d.drivenPinOffsetsM.map(toMm).map(([x, y]): Point => [x + apart, y]);
  const teeth = (centre: Point, radius: number, pins: readonly Point[]) => toothSketch(centre, radius, pins, mm(p.pitchM)).outlineMm;
  return {
    driver: {
      centreMm: [0, 0] as Point, pitchRadiusMm: mm(d.pitchRadiusM[0]), teeth: p.driverTeeth, pinsMm: driver, chainPinsMm: driver.filter(([x]) => x <= 1e-6), sense,
      teethMm: teeth([0, 0], mm(d.pitchRadiusM[0]), driver), carrierMm: driver[still.carryingPinIndex]!,
    },
    driven: {
      centreMm: [apart, 0] as Point, pitchRadiusMm: mm(d.pitchRadiusM[1]), teeth: p.drivenTeeth, pinsMm: driven, chainPinsMm: driven.filter(([x]) => x >= apart - 1e-6), sense,
      teethMm: teeth([apart, 0], mm(d.pitchRadiusM[1]), driven),
    },
    centres: { distanceMm: apart, label: given ? `${fig(apart, 1)} mm` : 'C' },
  };
}
/** The text alternative of the third activity's still drawing: the tooth numbers only once that sprocket has been counted. */
export function countStageText(counted: { readonly driver: boolean; readonly driven: boolean }, p: Params = driveCase()): string {
  const driver = counted.driver ? `The driver has ${p.driverTeeth} teeth.` : 'The teeth of the driver are not counted yet.';
  const driven = counted.driven ? `The driven sprocket has ${p.drivenTeeth} teeth.` : 'The teeth of the driven sprocket are not counted yet.';
  return `Two sprockets for one chain, both turning ${SENSE_WORDS[senseOf(p)]}, shown still. ${driver} ${driven}`;
}

/**
 * The sprocket of the first idea, with the pitch marked on one side of the polygon, the arc between the same two pins (which is not the
 * pitch) set outside, and the right-angled triangle of half a side: its radius R and its angle 180°/z. All from the model's pins.
 */
export function pitchLayout(p: Params = driveCase()) {
  const s = sprocketLayout(p, 0), pitch = mm(p.pitchM), R = s.pitchRadiusMm;
  const order = [...s.pinsMm].sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));
  // the side whose middle points down and to the left, away from the lettering of the others
  const want = (-5 * Math.PI) / 6;
  const sides = order.map((a, i) => [a, order[(i + 1) % order.length]!] as const);
  const bearing = ([a, b]: readonly [Point, Point]) => Math.atan2(a[1] + b[1], a[0] + b[0]);
  const off = (side: readonly [Point, Point]) => Math.abs(Math.atan2(Math.sin(bearing(side) - want), Math.cos(bearing(side) - want)));
  const side = sides.reduce((best, x) => (off(x) < off(best) ? x : best));
  const [from, to] = side, mid = bearing(side), half = Math.PI / s.teeth;
  const middle: Point = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
  const on = (a: number, r: number): Point => [r * Math.cos(a), r * Math.sin(a)];
  const inward = (q: Point, by: number): Point => [q[0] - by * pitch * Math.cos(mid), q[1] - by * pitch * Math.sin(mid)];
  const arcR = R + 0.8 * pitch;
  return {
    ...s, sideMm: side, middleMm: middle, halfAngleRad: half,
    pitchMark: { lineMm: [inward(from, 0.45), inward(to, 0.45)] as const, labelMm: inward(from, 1.1) },
    arcMm: Array.from({ length: 9 }, (_, i) => on(mid - half + (2 * half * i) / 8, arcR)), crossMm: on(mid, arcR),
    radiusLabelMm: on(mid + half + 0.2, 0.55 * R),
    angleMm: Array.from({ length: 5 }, (_, i) => on(mid + (half * i) / 4, 0.42 * R)), angleLabelMm: on(mid - 3.6 * half, 0.45 * R),
  };
}

/** The three sprockets of the second activity, side by side at one pitch and one scale, their centres in a row. */
export function threeLayout(gapMm = 16) {
  let left = 0;
  return EXPERIMENT.teethChoices.map((z1) => {
    const p = driveCase({ z1 }), s = sprocketLayout(p, toothRad(z1) / 2), x = left + s.pitchRadiusMm;
    left = x + s.pitchRadiusMm + gapMm;
    const shift = ([a, b]: Point): Point => [a + x, b];
    return { teeth: z1, centreMm: [x, 0] as Point, pitchRadiusMm: s.pitchRadiusMm, pinsMm: s.pinsMm.map(shift), teethMm: s.teethMm.map(shift) };
  });
}

/** One sprocket alone with its teeth numbered, from the drive of the preset. */
export function numberedLayout(which: 'driver' | 'driven', p: Params = driveCase()) {
  const d = dataOf(p), z = which === 'driver' ? p.driverTeeth : p.drivenTeeth, R = mm(d.pitchRadiusM[which === 'driver' ? 0 : 1]);
  const pins = which === 'driver' ? poseOf(p, 0).pinPositionsM.slice(0, z).map(toMm) : d.drivenPinOffsetsM.map(toMm);
  const sketch = toothSketch([0, 0], R, pins, mm(p.pitchM));
  return { teeth: z, centreMm: [0, 0] as Point, pitchRadiusMm: R, pinsMm: pins, teethMm: sketch.outlineMm, numbers: sketch.middlesRad.map((angleRad, i) => ({ n: i + 1, angleRad })) };
}
