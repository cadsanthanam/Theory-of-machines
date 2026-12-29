// D10 display layer: units, rounding, labels, sentences and drawing geometry for the screens. It computes no result of its
// own: forces, couples, weights, power terms, the torque over a turn and its greatest values all come from model.ts.
// Drawing frame: millimetres, the crank's fixed pivot at the origin, x toward the rocker's pivot, y up.
import { SENTENCES, d10Query, d10Run, slenderBarInertiaKgM2 } from './model';
import type { D10Params, D10Query, D10Turn, PinName, Vec } from './model';

export const DEG = Math.PI / 180;

// ---- The linkage and the states of the three activities (topic SSOT 3.3).
export const LINKS_MM = { crank: 30, coupler: 60, rocker: 70, frame: 80 } as const;
/** The load couple of the activities, clockwise on the rocker. */
export const LOAD_NM = -1.5;
/** 0 stands for turning very slowly, the limit with no inertia forces. */
export type Speed = 0 | 10 | 50 | 100;
export const RUN_SPEEDS: readonly Speed[] = [10, 50, 100];
export type Activity = 1 | 2 | 3;
export interface Settings { readonly speedRadS: number; readonly load: boolean; readonly plane: 'horizontal' | 'vertical'; readonly thetaDeg: number }
export const PRESETS: Readonly<Record<Activity, Settings>> = {
  // Activity 1 names no speed: its one action turns the crank very slowly.
  1: { speedRadS: 0, load: true, plane: 'horizontal', thetaDeg: 90 },
  2: { speedRadS: 100, load: false, plane: 'horizontal', thetaDeg: 90 },
  3: { speedRadS: 100, load: false, plane: 'horizontal', thetaDeg: 90 },
};
export const SLOW_SPEED = 0;

/** The cases a solved problem opens in the Experiment (topic SSOT 3.4), by the key in the address (?case=P001). */
export interface LabCase extends Settings { readonly activity: Activity; readonly speedRadS: Speed; readonly from: string }
export const LAB_CASES = {
  P001: { activity: 2, speedRadS: 100, load: false, plane: 'horizontal', thetaDeg: 90, from: 'Worked example 1' },
  P002: { activity: 2, speedRadS: 10, load: false, plane: 'vertical', thetaDeg: 90, from: 'Worked example 2' },
  P005: { activity: 1, speedRadS: 0, load: true, plane: 'horizontal', thetaDeg: 90, from: 'Worked example 3' },
  P006: { activity: 2, speedRadS: 50, load: true, plane: 'horizontal', thetaDeg: 90, from: 'Practice 3' },
} as const satisfies Readonly<Record<string, LabCase>>;
export type LabCaseId = keyof typeof LAB_CASES;
export const labCaseOf = (asked: string | null): LabCaseId | null => (Object.keys(LAB_CASES) as LabCaseId[]).find((id) => id === asked) ?? null;
/** How the case stood when it was opened. It stays true after the learner has changed something. */
export function labCaseWords(id: LabCaseId): string {
  const c = LAB_CASES[id];
  const pace = c.speedRadS === 0 ? 'turned very slowly' : `turning at ${c.speedRadS} rad/s`;
  return `Opened from ${c.from}. At the start the linkage ${c.plane === 'vertical' ? 'stood upright' : 'lay flat'}, ${pace}, with the crank at ${c.thetaDeg}° and ${c.load ? `a load of ${Math.abs(LOAD_NM)} N·m on the rocker` : 'no load'}.`;
}

const M = 0.001;
export const paramsOf = (s: Pick<Settings, 'speedRadS' | 'load' | 'plane'>): D10Params => ({
  crankM: LINKS_MM.crank * M, couplerM: LINKS_MM.coupler * M, rockerM: LINKS_MM.rocker * M, frameM: LINKS_MM.frame * M, branch: 1,
  crankSpeedRadPerS: s.speedRadS, crankMassKg: 0.15,
  couplerMassKg: 0.2, couplerInertiaKgM2: slenderBarInertiaKgM2(0.2, LINKS_MM.coupler * M),
  rockerMassKg: 0.24, rockerInertiaKgM2: slenderBarInertiaKgM2(0.24, LINKS_MM.rocker * M),
  plane: s.plane, rockerLoadCoupleNm: s.load ? LOAD_NM : 0,
});
export function queryOf(params: D10Params, thetaRad: number): D10Query {
  const q = d10Query({ params }, thetaRad);
  if (q.status !== 'valid') throw new Error('D10 view: ' + (q.diagnostics[0]?.message ?? q.status));
  return q.data as D10Query;
}
export const solvedAt = (s: Settings): D10Query => queryOf(paramsOf(s), s.thetaDeg * DEG);
export function turnOf(params: D10Params): D10Turn {
  const r = d10Run(params);
  if (r.status !== 'valid' && r.status !== 'event-limited') throw new Error('D10 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data.turn;
}

// ---- Numbers.
/** A rounded number with a true minus sign, and never "−0.0". */
export function fig(x: number, decimals: number): string {
  const s = Math.abs(x).toFixed(decimals);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
/** Decimals that show `digits` significant figures of x; none are taken off a large whole number. */
export function decimalsFor(x: number, digits = 3): number {
  if (Math.abs(x) < 1e-9) return 0;
  return Math.max(0, digits - 1 - Math.floor(Math.log10(Math.abs(x)) + 1e-12));
}
/** Three significant figures, as the lesson prints its answers; a value that is zero up to rounding prints as 0. */
export const sig = (x: number, digits = 3): string => (Math.abs(x) < 1e-9 ? '0' : fig(x, decimalsFor(x, digits)));
/** An angle in degrees to at most one decimal place. */
export const degrees = (deg: number): string => fig(deg, Math.abs(deg - Math.round(deg)) < 0.005 ? 0 : 1);
export type Sense = 'clockwise' | 'counter-clockwise' | 'none';
export const senseOf = (x: number): Sense => (Math.abs(x) < 1e-9 ? 'none' : x > 0 ? 'counter-clockwise' : 'clockwise');

// ---- The linkage.
export type PointName = 'O2' | 'A' | 'B' | 'O4' | 'G3' | 'G4';
/** Point names as a learner reads them. */
export const POINT_LABEL: Readonly<Record<PointName, string>> = { O2: 'O₂', A: 'A', B: 'B', O4: 'O₄', G3: 'G₃', G4: 'G₄' };
const mm = ([x, y]: Vec): Vec => [1000 * x + 0, 1000 * y + 0];
export function poseOf(q: D10Query, frameMm: number = LINKS_MM.frame): Readonly<Record<PointName, Vec>> {
  return { O2: [0, 0], A: mm(q.A), B: mm(q.B), O4: [frameMm, 0], G3: mm(q.G3), G4: mm(q.G4) };
}
export const LINKS: readonly { readonly name: 'frame' | 'crank' | 'coupler' | 'rocker'; readonly from: PointName; readonly to: PointName }[] = [
  { name: 'frame', from: 'O2', to: 'O4' }, { name: 'crank', from: 'O2', to: 'A' }, { name: 'coupler', from: 'A', to: 'B' }, { name: 'rocker', from: 'O4', to: 'B' },
];
export type Box = Readonly<{ x: number; y: number; width: number; height: number }>;
/** For each activity, a frame that holds the linkage at every crank angle with every arrow the activity can draw. y is up; a screen flips it. */
export const STAGES: Readonly<Record<Activity, Box>> = {
  1: { x: -44, y: -46, width: 158, height: 152 },
  2: { x: -72, y: -92, width: 192, height: 228 },
  3: { x: -54, y: -56, width: 160, height: 156 },
};

// ---- Arrows and couples.
export const SQUARE_MM = 10;
/** Newtons for each grid square, by activity. Activity 2 plays a whole turn at 100 rad/s, where a pin force passes 150 N: hence 20 N there. */
export const N_PER_SQUARE: Readonly<Record<Activity, number>> = { 1: 10, 2: 20, 3: 50 };
export const scaleNote = (activity: Activity): string => `Force scale: ${N_PER_SQUARE[activity]} N per grid square.`;
/** An arrow shorter than this on the screen is drawn as a ring with its value. */
export const MIN_ARROW_PX = 2;
export interface Arrow {
  readonly key: string;
  /** What it is and the body it acts on. */
  readonly name: string;
  readonly atMm: Vec;
  /** The drawn vector in millimetres, to the force scale. */
  readonly vecMm: Vec;
  /** Size of the quantity in its own unit. */
  readonly size: number;
  readonly label: string;
  readonly dashed: boolean;
}
export interface Couple {
  readonly key: string;
  readonly name: string;
  readonly atMm: Vec;
  readonly valueNm: number;
  readonly sense: Sense;
  readonly label: string;
  readonly dashed: boolean;
}
const arrow = (key: string, name: string, atMm: Vec, value: Vec, perSquare: number, unit: string, dashed = false): Arrow => {
  const k = SQUARE_MM / perSquare, size = Math.hypot(value[0], value[1]);
  return { key, name, atMm, vecMm: [k * value[0] + 0, k * value[1] + 0], size, label: `${name}: ${sig(size)} ${unit}`, dashed };
};
const couple = (key: string, name: string, atMm: Vec, valueNm: number, dashed = false): Couple => {
  const sense = senseOf(valueNm);
  return { key, name, atMm, valueNm, sense, label: `${name}: ${sig(Math.abs(valueNm))} N·m${sense === 'none' ? '' : ' ' + sense}`, dashed };
};
const reversed = ([x, y]: Vec): Vec => [-x + 0, -y + 0];

/** The pin forces on the linkage, one of each pair: the force on the link named. */
export function pinArrows(q: D10Query, nPerSquare: number): readonly Arrow[] {
  const at = poseOf(q);
  return [
    arrow('F12', 'Frame on crank at O₂', at.O2, q.F12.vectorN, nPerSquare, 'N'),
    arrow('F32', 'Coupler on crank at A', at.A, q.F32.vectorN, nPerSquare, 'N'),
    arrow('F43', 'Rocker on coupler at B', at.B, q.F43.vectorN, nPerSquare, 'N'),
    arrow('F14', 'Frame on rocker at O₄', at.O4, q.F14.vectorN, nPerSquare, 'N'),
  ];
}
export function inertiaArrows(q: D10Query, nPerSquare: number): readonly Arrow[] {
  const at = poseOf(q);
  return [
    arrow('inertia3', 'Inertia force of the coupler', at.G3, q.inertiaForce3.vectorN, nPerSquare, 'N', true),
    arrow('inertia4', 'Inertia force of the rocker', at.G4, q.inertiaForce4.vectorN, nPerSquare, 'N', true),
  ];
}
/** The torque of the shaft on the crank and, when there is one, the load couple on the rocker. */
export function appliedCouples(q: D10Query, params: D10Params): readonly Couple[] {
  const at = poseOf(q);
  return [couple('T', 'Torque on the crank', at.O2, q.torqueNm), ...(params.rockerLoadCoupleNm === 0 ? [] : [couple('M4', 'Load on the rocker', at.O4, params.rockerLoadCoupleNm)])];
}

/** Figure 2, part 1: the accelerations, to one printed scale. */
export const ACCELERATION_PER_SQUARE = 100;
export const ACCELERATION_SCALE_NOTE = `Acceleration scale: ${ACCELERATION_PER_SQUARE} m/s² per grid square.`;
export function accelerationArrows(q: D10Query): readonly Arrow[] {
  const at = poseOf(q), one = (key: string, name: string, p: Vec, a: Vec) => arrow(key, name, p, a, ACCELERATION_PER_SQUARE, 'm/s²');
  return [one('aA', 'a_A', at.A, q.aA), one('aB', 'a_B', at.B, q.aB), one('aG3', 'a_G₃', at.G3, q.aG3), one('aG4', 'a_G₄', at.G4, q.aG4)];
}

// ---- One free-body diagram for each link (Figures 2 part 2, 3 and 4).
export interface FreeBody {
  readonly key: 'crank' | 'coupler' | 'rocker';
  readonly title: string;
  /** The order of solution: the rocker about O₄ first, then the coupler about A, then the crank. */
  readonly step: 1 | 2 | 4;
  readonly momentsAbout: PointName;
  readonly points: readonly PointName[];
  readonly forces: readonly Arrow[];
  readonly couples: readonly Couple[];
}
/** A force of nothing is left out of a diagram; a couple of nothing too. */
export function freeBodies(q: D10Query, params: D10Params, nPerSquare: number): readonly FreeBody[] {
  const at = poseOf(q), force = (key: string, name: string, p: Vec, value: Vec, dashed = false) => arrow(key, name, p, value, nPerSquare, 'N', dashed);
  const there = (list: readonly Arrow[]) => list.filter((a) => a.size > 1e-9), turning = (list: readonly Couple[]) => list.filter((c) => c.sense !== 'none');
  return [
    { key: 'crank', title: 'Crank', step: 4, momentsAbout: 'O2', points: ['O2', 'A'],
      forces: there([force('F12', 'Frame on crank', at.O2, q.F12.vectorN), force('F32', 'Coupler on crank', at.A, q.F32.vectorN), force('weight2', 'Weight of the crank', at.O2, q.weights.crank)]),
      couples: turning([couple('T', 'Torque T', at.O2, q.torqueNm)]) },
    { key: 'coupler', title: 'Coupler', step: 2, momentsAbout: 'A', points: ['A', 'G3', 'B'],
      forces: there([force('F23', 'Crank on coupler', at.A, q.F23.vectorN), force('F43', 'Rocker on coupler', at.B, q.F43.vectorN),
        force('weight3', 'Weight of the coupler', at.G3, q.weights.coupler), force('inertia3', 'Inertia force', at.G3, q.inertiaForce3.vectorN, true)]),
      couples: turning([couple('C3', 'Inertia couple', at.G3, q.inertiaCouple3Nm, true)]) },
    { key: 'rocker', title: 'Rocker', step: 1, momentsAbout: 'O4', points: ['O4', 'G4', 'B'],
      forces: there([force('F14', 'Frame on rocker', at.O4, q.F14.vectorN), force('F34', 'Coupler on rocker', at.B, q.F34.vectorN),
        force('weight4', 'Weight of the rocker', at.G4, q.weights.rocker), force('inertia4', 'Inertia force', at.G4, q.inertiaForce4.vectorN, true)]),
      couples: turning([couple('C4', 'Inertia couple', at.G4, q.inertiaCouple4Nm, true), couple('M4', 'Load couple', at.O4, params.rockerLoadCoupleNm)]) },
  ];
}

/** Figure 8: the two forces of the moving links on the frame, and their sum drawn tip to tail from the first. */
export function frameArrows(q: D10Query, nPerSquare: number): readonly Arrow[] {
  const at = poseOf(q);
  return [
    arrow('F21', 'Crank on frame at O₂', at.O2, reversed(q.F12.vectorN), nPerSquare, 'N'),
    arrow('F41', 'Rocker on frame at O₄', at.O4, reversed(q.F14.vectorN), nPerSquare, 'N'),
    arrow('sum', 'Total force on the frame', at.O2, q.frameForce.vectorN, nPerSquare, 'N'),
  ];
}

/** Figure 5: the crank's power beside the four parts of the rate of kinetic energy. */
export function powerBars(q: D10Query): { readonly crank: { readonly label: string; readonly watts: number }; readonly parts: readonly { readonly label: string; readonly watts: number }[] } {
  const t = q.powerTermsW;
  return {
    crank: { label: 'Power of the crank shaft', watts: q.torquePowerW },
    parts: [
      { label: 'Coupler moving', watts: t.couplerMoving }, { label: 'Coupler turning', watts: t.couplerTurning },
      { label: 'Rocker moving', watts: t.rockerMoving }, { label: 'Rocker turning', watts: t.rockerTurning },
    ],
  };
}

/** Figure 6: the torque at one crank angle against the crank speed. */
export const speedCurve = (thetaDeg: number, speedsRadS: readonly number[] = Array.from({ length: 21 }, (_, i) => 5 * i)): readonly (readonly [number, number])[] =>
  speedsRadS.map((w) => [w, queryOf(paramsOf({ speedRadS: w, load: false, plane: 'horizontal' }), thetaDeg * DEG).torqueNm]);

// ---- The torque over a turn (activity 3, Figure 7).
export interface TorquePlot {
  readonly title: string;
  readonly xLabel: string;
  readonly yLabel: string;
  /** [crank angle in degrees, torque in N·m]. */
  readonly points: readonly (readonly [number, number])[];
  readonly xTicks: readonly number[];
  readonly yTicks: readonly number[];
  readonly yMin: number;
  readonly yMax: number;
  /** Where the rocker stops, in degrees. */
  readonly stops: readonly number[];
  readonly stopLabel: string;
  /** Runs of the curve above and below the zero line, for two different shadings. */
  readonly bands: readonly { readonly from: number; readonly to: number; readonly above: boolean }[];
}
export const TORQUE_AXIS = { min: -4, max: 3 } as const;
export function torquePlot(turn: D10Turn): TorquePlot {
  const points = turn.curve.map((c) => [Math.round((c.angleRad / DEG) * 10) / 10, c.torqueNm] as const);
  const bands: { from: number; to: number; above: boolean }[] = [];
  for (const [deg, t] of points) {
    const above = t >= 0, last = bands[bands.length - 1];
    if (last && last.above === above) last.to = deg;
    else bands.push({ from: last ? last.to : deg, to: deg, above });
  }
  // The axis stays fixed, and widens only if a curve would leave it.
  const values = points.map((p) => p[1]), yMin = Math.min(TORQUE_AXIS.min, Math.floor(Math.min(...values))), yMax = Math.max(TORQUE_AXIS.max, Math.ceil(Math.max(...values)));
  return {
    title: 'Driving torque against crank angle', xLabel: 'Crank angle (degrees)', yLabel: 'Torque T (N·m)', points,
    xTicks: Array.from({ length: 13 }, (_, i) => 30 * i), yTicks: Array.from({ length: yMax - yMin + 1 }, (_, i) => yMin + i), yMin, yMax,
    stops: turn.rockerStopsRad.map((a) => a / DEG), stopLabel: 'rocker stops', bands,
  };
}

export const TABLE_HEAD = ['Crank angle (degrees)', 'Torque (N·m)', 'Force at O₂ (N)', 'Force at A (N)', 'Force at B (N)', 'Force at O₄ (N)'] as const;
export const tableRows = (params: D10Params, stepDeg = 30): readonly (readonly string[])[] =>
  Array.from({ length: Math.floor(360 / stepDeg) + 1 }, (_, i) => {
    const q = queryOf(params, i * stepDeg * DEG), pins: readonly PinName[] = ['F12', 'F32', 'F43', 'F14'];
    return [String(i * stepDeg), sig(q.torqueNm), ...pins.map((p) => sig(q[p].sizeN))];
  });

export const SPEED_PIN_HEAD = ['Speed (rad/s)', 'Force at O₂ (N)', 'Force at A (N)', 'Force at B (N)', 'Force at O₄ (N)'] as const;
/** The four pin forces at each of the three speeds, for the case and crank angle on the stage. */
export const speedPinRows = (s: Settings): readonly (readonly string[])[] =>
  RUN_SPEEDS.map((speedRadS) => {
    const q = solvedAt({ ...s, speedRadS }), pins: readonly PinName[] = ['F12', 'F32', 'F43', 'F14'];
    return [String(speedRadS), ...pins.map((p) => sig(q[p].sizeN))];
  });

/** The values of topic SSOT 2.2 the model is using now, which its section 4 lists in More. */
export function inputRows(p: D10Params): readonly (readonly [string, string])[] {
  const mm = (m: number) => fig(m / M, 0), w = p.crankSpeedRadPerS, couple = p.rockerLoadCoupleNm;
  const body = (kg: number, inertia: number) => `${fig(kg, 2)} kg, ${sig(inertia)} kg·m²`;
  return [
    ['Crank, coupler, rocker, frame', `${[p.crankM, p.couplerM, p.rockerM, p.frameM].map(mm).join(', ')} mm`],
    ['Assembly', 'open'],
    ['Crank speed ω₂', `${w} rad/s (${sig((w * 30) / Math.PI)} rev/min)`],
    ['Crank mass m₂, at O₂', `${fig(p.crankMassKg, 2)} kg`],
    ['Coupler mass m₃ and inertia I₃ about G₃', body(p.couplerMassKg, p.couplerInertiaKgM2)],
    ['Rocker mass m₄ and inertia I₄ about G₄', body(p.rockerMassKg, p.rockerInertiaKgM2)],
    ['Plane', p.plane === 'vertical' ? 'vertical: the weights act' : 'horizontal: the weights do not act'],
    ['Load couple M₄ on the rocker', couple === 0 ? 'none' : `${fig(Math.abs(couple), 1)} N·m ${senseOf(couple)}`],
  ];
}

// ---- Sentences and readouts.
const act = (torqueNm: number, pushes = 'needs'): string => `${torqueNm < -1e-9 ? 'holds back with' : pushes} ${sig(Math.abs(torqueNm))} N·m`;

/** Activity 1: the crank turned very slowly. */
export function slowObservation(s: Pick<Settings, 'plane' | 'load' | 'thetaDeg'>): string {
  const q = queryOf(paramsOf({ ...s, speedRadS: SLOW_SPEED }), s.thetaDeg * DEG), flat = s.plane === 'horizontal';
  const stopped = Math.abs(q.omega4OverOmega2) <= 1e-9;
  const first = !flat ? `At ${degrees(s.thetaDeg)}°, the crank ${act(q.torqueNm)}.`
    : s.thetaDeg === 90 && s.load ? `Every pin carries the same ${sig(q.F32.sizeN)} N, and the crank ${act(q.torqueNm)}.`
      : `At ${degrees(s.thetaDeg)}°, every pin carries ${sig(q.F32.sizeN)} N, and the crank ${act(q.torqueNm)}.`;
  return stopped ? `${first} ${SENTENCES.stop}${flat && s.load ? ' ' + SENTENCES.slowStop : ''}` : first;
}

export interface SpeedRun { readonly speedRadS: number; readonly torqueNm: number; readonly pinAN: number }
export function speedRun(s: Settings, speedRadS: number): SpeedRun {
  const q = solvedAt({ ...s, speedRadS });
  return { speedRadS, torqueNm: q.torqueNm, pinAN: q.F32.sizeN };
}
const COUNT: Readonly<Record<number, readonly [string, string]>> = { 10: ['Ten times', 'a hundred times'] };
/** Activity 2: one run, or the two latest runs of different speeds compared. */
export function speedObservation(s: Settings, latest: number, earlier?: number): string {
  const now = speedRun(s, latest);
  const where = s.thetaDeg === 90 ? '' : `With the crank at ${degrees(s.thetaDeg)}°: `;
  if (earlier === undefined || earlier === latest) return `${where}${where ? 'at' : 'At'} ${latest} rad/s the crank ${act(now.torqueNm)}, and the pin at A carries ${sig(now.pinAN)} N.`;
  const [low, high] = [speedRun(s, Math.min(latest, earlier)), speedRun(s, Math.max(latest, earlier))];
  const values = `${sig(low.torqueNm)} N·m at ${low.speedRadS} rad/s`, then = `${sig(high.torqueNm)} N·m at ${high.speedRadS} rad/s`;
  // Only the inertia part grows with the square of the speed, so the ratio is said only with no load and no weight.
  if (s.load || s.plane === 'vertical') return `${where}${values}; ${then}.`;
  const k = high.speedRadS / low.speedRadS, words = COUNT[k];
  const said = words ? `${words[0]} the speed, ${words[1]} the torque: ${values}, ${then}.` : `${k} times the speed, ${k * k} times the torque: ${values}, ${then}.`;
  return where ? where + said : said;
}

/** Activity 3, after the turn has played. */
export function turnObservation(turn: D10Turn): string {
  return `The crank has to push up to ${sig(turn.greatest!.torqueNm)} N·m and hold back up to ${sig(Math.abs(turn.least!.torqueNm))} N·m. Over a whole turn the two balance.`;
}
export function cursorObservation(s: Settings): string {
  return `At ${degrees(s.thetaDeg)}°, the crank ${act(solvedAt(s).torqueNm, 'pushes with')}.`;
}

/** The part of the curve that Play has drawn: from `startDeg` on by `turnedDeg`, past 360° round to 0°. Null elsewhere breaks the line. */
export function drawnCurve(points: TorquePlot['points'], startDeg: number, turnedDeg: number): readonly (readonly [number, number] | null)[] {
  if (turnedDeg >= 360) return points;
  return points.map((p) => (((p[0] - startDeg + 720) % 360) <= turnedDeg + 1e-9 ? p : null));
}

export const SECONDS_PER_TURN = 8;
export const PLAY_DEG_PER_SECOND = 360 / SECONDS_PER_TURN;
export const playbackLabel = (speedRadS: number): string =>
  `Slowed: one turn takes ${SECONDS_PER_TURN} s here. At ${speedRadS} rad/s the real turn takes ${sig((2 * Math.PI) / speedRadS)} s.`;
export const CURSOR_STEP_DEG = 1, CURSOR_FINE_STEP_DEG = 0.1;

/** The text alternative of the drawing. */
export function stateSentence(s: Settings): string {
  const q = solvedAt(s), sense = senseOf(q.torqueNm);
  return `Crank at ${degrees(s.thetaDeg)}°. Pin A carries ${sig(q.F32.sizeN)} N; the crank needs ${sig(Math.abs(q.torqueNm))} N·m${sense === 'none' ? '' : ' ' + sense}.`;
}
