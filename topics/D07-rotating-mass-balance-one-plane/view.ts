// D07 view: turns the model's SI results into the units of the page, the geometry of the drawings as plain data and the sentences of the
// Experiment. It also marks a learner's drawing of the m r polygon (topic SSOT 3.7). Every force and unbalance comes from model.ts;
// this file scales, places, rounds, words and compares. No React and no SVG.
import { DEG, RPM } from '../../src/shared/learning/authoring';
import { PRESET, correctionFor, forceAtSpeed, query, snapshotOf, solve, sumArrows, unbalanceFromForce } from './model';
import type { Params, PointMass, QueryData, RunData } from './model';

export type Point = readonly [number, number];
const TURN_DEG = 360;

// ---- Numbers ---------------------------------------------------------------------------------------------------------------------

/** A rounded number with a true minus sign, and never "−0.0". */
export function fig(x: number, decimals: number): string {
  const s = Math.abs(x).toFixed(decimals);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
/** `digits` significant figures without a power of ten: 67.08 prints 67.1, 1073.2 prints 1070. What is zero up to rounding prints 0. */
export function sig(x: number, digits = 3): string {
  if (Math.abs(x) < 1e-9) return '0';
  const rounded = Number(x.toPrecision(digits)), decimals = Math.max(0, digits - 1 - Math.floor(Math.log10(Math.abs(rounded))));
  return fig(rounded, decimals);
}
export const kgmm = (kgM: number): number => kgM * 1000;
export const mm = (m: number): number => m * 1000;
export const degrees = (rad: number): number => rad / DEG;
export const radians = (deg: number): number => deg * DEG;
export const rpmOf = (radPerS: number): number => radPerS / RPM;
export const speedOf = (revPerMin: number): number => revPerMin * RPM;
/** A whole or decimal angle brought into 0 up to, but not including, 360. */
export const wrapDeg = (deg: number): number => ((deg % TURN_DEG) + TURN_DEG) % TURN_DEG;
/** The number inside a model quantity that may be withheld. Throws when it is, so that a bad constant fails a test. */
export function numberOf(value: unknown): number {
  if (typeof value !== 'number') throw new Error('D07 view: the model gives no number here');
  return value;
}

/** The model's data for a case that is known to be valid. */
export function solved(params: Params): RunData {
  const r = solve(snapshotOf(params));
  if (r.status !== 'valid' || !r.data) throw new Error('D07 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
}
/** The model's answer at one rotor angle of a valid case. */
export function at(params: Params, phiRad: number): QueryData {
  const r = query({ runId: '', input: snapshotOf(params), result: solve(snapshotOf(params)) }, phiRad);
  if (r.status !== 'valid' || !r.data) throw new Error('D07 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
}

// ---- The Experiment: what is fixed, and the case on screen -------------------------------------------------------------------------

/** Scales, rates and starting values of the three activities (SSOT 2.8, 3.3 and 4). */
export const EXPERIMENT = {
  speedsRevPerMin: [600, 1200, 2400],
  startRevPerMin: 1200,
  balanceRadiusM: 0.16,
  balanceStartDeg: 0,
  /** One turn of the drawing on screen, at every speed. */
  displayTurnSeconds: 4,
  releaseDegPerSecond: 90,
  /** 10 drawing units stand for this force. */
  forceScale: { units: 10, newtons: 200 },
  /** 10 drawing units stand for this m r. */
  arrowScale: { units: 10, kgmm: 5 },
  /** The closed marker shows when the gap left on the arrow diagram is shorter than this. */
  closedBelowUnits: 0.5,
  /** Committed angles after which A002 counts as explored without the closed marker. */
  triesToExplore: 5,
  exportStepDeg: 5,
} as const;
export const FORCE_SCALE_TEXT = `${EXPERIMENT.forceScale.units} units = ${EXPERIMENT.forceScale.newtons} N`;
export const ARROW_SCALE_TEXT = `${EXPERIMENT.arrowScale.units} units = ${EXPERIMENT.arrowScale.kgmm} kg·mm`;
/** One drawing unit of the arrow diagram, in kg·m. */
export const ARROW_UNIT_KGM = EXPERIMENT.arrowScale.kgmm / EXPERIMENT.arrowScale.units / 1000;

/** The disc of the topic at a chosen speed. */
export const discAt = (revPerMin: number = EXPERIMENT.startRevPerMin): Params => ({ ...PRESET, speedRadPerS: speedOf(revPerMin) });
/** The balance mass of the exact size on its circle, as the model finds it for the disc of the topic. */
export const balanceMassKg = (): number => numberOf(solved(discAt()).correctionMass);
/** Activity 2: the disc with that balance mass at a whole number of degrees. */
export const withBalanceAt = (angleDeg: number, revPerMin: number = EXPERIMENT.startRevPerMin): Params =>
  ({ ...discAt(revPerMin), trialMass: { massKg: balanceMassKg(), radiusM: EXPERIMENT.balanceRadiusM, angleRad: radians(wrapDeg(angleDeg)) } });
/** Activity 3, "With balance mass": the balance mass at the exact angle, so that the disc stays where it is put. */
export const withExactBalance = (): Params =>
  ({ ...discAt(), trialMass: { massKg: balanceMassKg(), radiusM: EXPERIMENT.balanceRadiusM, angleRad: numberOf(solved(discAt()).correctionAngle) } });
/** The balance angle the arrow keys move to: 1 degree a press, 10 with Shift, wrapping round the rim. */
export const nudged = (angleDeg: number, direction: 1 | -1, shift: boolean): number => wrapDeg(angleDeg + direction * (shift ? 10 : 1));
/** The rotor angle of the drawing after `seconds` of play: from the clock, never added up frame by frame. */
export const playAngleRad = (seconds: number): number => radians(wrapDeg((TURN_DEG * seconds) / EXPERIMENT.displayTurnSeconds));

/** The gap left on the arrow diagram, in drawing units, and whether the closed marker shows. */
export function gapOf(run: RunData): { readonly units: number; readonly closed: boolean } {
  const units = (run.residual ?? run.unbalance) / ARROW_UNIT_KGM;
  return { units, closed: units < EXPERIMENT.closedBelowUnits };
}

// ---- Sentences -----------------------------------------------------------------------------------------------------------------------

export const massText = (kg: number): string => `${fig(kg, 2)} kg`;
export const balanceMassText = (kg: number): string => `${sig(kg)} kg`;
export const forceText = (newtons: number): string => `${sig(newtons)} N`;
export const unbalanceText = (run: RunData): string =>
  run.balanced ? '0 kg·mm' : `${sig(kgmm(run.unbalance))} kg·mm at ${fig(degrees(numberOf(run.unbalanceAngle)), 1)}°`;
export const forceLabel = (newtons: number): string => `${forceText(newtons)}, on the two bearings`;
export const slowedBadge = (revPerMin: number): string => `Shown slowed: the real disc turns at ${fig(revPerMin, 0)} rev/min.`;
export const RELEASE_BADGE = 'Shown slowly';

export const STATE_SENTENCES = {
  balanced: 'These masses already balance each other. No balance mass is needed, the bearings feel no force at any speed, and the disc stays where it is put on knife edges.',
  noAngle: 'Not defined: there is no unbalance to point anywhere.',
  closed: 'The bearings feel no force: the arrows close.',
  atRest: 'At rest the masses pull nothing outward. Spin the disc to feel the force.',
  onAxis: 'A mass on the axis adds no unbalance.',
  eitherWay: 'The heavy side is straight above the axis, so the disc could fall either way.',
} as const;
/** The boundary states of a case (SSOT 2.6) that need a sentence before any activity sentence. */
export function stateSentences(params: Params): string[] {
  const run = solved(params), said: string[] = [];
  if (run.balanced) said.push(STATE_SENTENCES.balanced);
  if (params.speedRadPerS === 0) said.push(STATE_SENTENCES.atRest);
  if (params.masses.some((m) => m.radiusM === 0)) said.push(STATE_SENTENCES.onAxis);
  return said;
}

/** Activity 1, after a run at one speed. `disc` gives the case at a speed: the disc of the topic unless a solved problem's case is open. */
export const speedSentence = (revPerMin: number, disc: (revPerMin: number) => Params = discAt): string =>
  `At ${fig(revPerMin, 0)} rev/min the two bearings together feel ${forceText(solved(disc(revPerMin)).rotatingForce)}, turning with the disc.`;
const SPEED_WORDS: readonly (readonly [number, string, string])[] = [
  [2, 'twice', 'four times'], [0.5, 'half', 'a quarter of'], [4, 'four times', 'sixteen times'], [0.25, 'a quarter of', 'a sixteenth of'],
];
/** Activity 1, after a run at a second speed. A repeated speed, or a ratio with no words, gets the one-speed sentence. */
export function secondSpeedSentence(previousRevPerMin: number, revPerMin: number, disc: (revPerMin: number) => Params = discAt): string {
  const words = SPEED_WORDS.find(([ratio]) => Math.abs(revPerMin / previousRevPerMin - ratio) < 1e-9);
  if (!words) return speedSentence(revPerMin, disc);
  return `At ${fig(revPerMin, 0)} rev/min the two bearings together feel ${forceText(solved(disc(revPerMin)).rotatingForce)}: ${words[1]} the speed gives ${words[2]} the force.`;
}

/** Activity 2, after each committed angle (and any case with a placed mass). */
export function residualSentence(params: Params): string {
  const run = solved(params);
  if (run.residual === undefined) throw new Error('D07 view: no placed mass');
  if (run.residualClosed) return STATE_SENTENCES.closed;
  const share = typeof run.residualShare === 'number' ? `: ${sig(100 * run.residualShare)} % of the shake is left.` : '.';
  return `The two bearings together still feel ${forceText(run.residualForce!)}${share}${gapOf(run).closed ? ' The arrows close.' : ''}`;
}

/** Activity 3, after Release at rotor angle `phiRad`. */
export function releaseSentence(params: Params, phiRad = 0): string {
  const q = at(params, phiRad);
  if (q.senseAtRelease === 'stays') return 'The disc stays where it is put.';
  if (q.senseAtRelease === 'either-way') return STATE_SENTENCES.eitherWay;
  const run = solved(params);
  // The heavy side of the disc as it stands, with any placed mass fitted, as an angle on the disc.
  const heavy = degrees(numberOf(params.trialMass ? run.residualAngle : run.unbalanceAngle));
  return `The disc turns ${q.senseAtRelease} by ${fig(Math.abs(degrees(numberOf(q.turnToRest))), 0)}° until its heavy side, the ${fig(heavy, 0)}° line, is at the bottom.`;
}
/** The weight moment at release, and the largest it can be, as the "More" list prints them. */
export function momentSentences(params: Params, phiRad = 0): readonly [string, string] {
  const q = at(params, phiRad), run = solved(params), sense = q.weightMoment < 0 ? ' clockwise' : q.weightMoment > 0 ? ' counter-clockwise' : '';
  return [`Turning moment at release: ${sig(Math.abs(q.weightMoment))} N·m${Math.abs(q.weightMoment) < 1e-9 ? '' : sense}.`, `Largest turning moment: ${sig(run.greatestWeightMoment)} N·m.`];
}

const PLACES: readonly (readonly [number, string])[] = [[0, 'on the right'], [90, 'at the top'], [180, 'on the left'], [270, 'at the bottom']];
const placeOf = (deg: number): string => PLACES.find(([a]) => Math.abs(wrapDeg(deg - a + 180) - 180) < 0.5)?.[1] ?? `at ${fig(wrapDeg(deg), 0)}°`;
/** The text alternative of the disc drawing at a rotor angle: where the heaviest mass is, and the push on the bearings. */
export function textAlternative(params: Params, phiRad: number): string {
  const q = at(params, phiRad), heaviest = params.masses.reduce((a, b) => (b.massKg > a.massKg ? b : a));
  const turned = fig(wrapDeg(degrees(q.phiRad)), 0), place = placeOf(degrees(heaviest.angleRad + q.phiRad));
  // With a placed mass fitted, the force and its direction are those of what is left.
  const force = params.trialMass ? q.residualForceOnBearings! : q.forceOnBearings;
  const angle = params.trialMass ? q.residualForceOnBearingsAngle : q.forceOnBearingsAngle, toward = typeof angle === 'number' ? degrees(angle) : null;
  const push = toward !== null && force > 1e-9 ? `The two bearings together are pushed ${forceText(force)} toward ${fig(toward, 0)}°.` : 'The bearings feel no force.';
  const placed = params.trialMass ? ` The ${balanceMassText(params.trialMass.massKg)} balance mass is ${placeOf(degrees(params.trialMass.angleRad + q.phiRad))}.` : '';
  return `Disc turned ${turned}°. The ${massText(heaviest.massKg)} mass is ${place}.${placed} ${push}`;
}
/** The text alternative of the disc on the knife edges: no force is shown there, only where the masses are. */
export function knifeAlternative(params: Params, phiRad: number): string {
  const all = [...params.masses, ...(params.trialMass ? [params.trialMass] : [])];
  const where = all.map((m, i) => `the ${i < params.masses.length ? massText(m.massKg) + ' mass' : balanceMassText(m.massKg) + ' balance mass'} ${placeOf(degrees(m.angleRad + phiRad))}`);
  return `Disc on knife edges, its 0° mark ${placeOf(degrees(phiRad))}: ${where.join(', ')}.`;
}
/** The heavy side of the disc as it stands, with any placed mass fitted, as an angle on the disc. Null when balanced. */
export function heavySideDeg(params: Params): number | null {
  const run = solved(params);
  if (params.trialMass) return run.residualClosed ? null : degrees(numberOf(run.residualAngle));
  return run.balanced ? null : degrees(numberOf(run.unbalanceAngle));
}
/**
 * Activity 3: the rotor angle `seconds` after Release, turning at the fixed display rate toward the rest position the model gives.
 * The turn and its sense are the model's; the timing is only for the screen. `done` once the disc is there.
 */
export function releaseAt(params: Params, seconds: number): { readonly phiRad: number; readonly done: boolean } {
  const turn = at(params, 0).turnToRest;
  if (typeof turn !== 'number' || turn === 0) return { phiRad: 0, done: true };
  const whole = Math.abs(degrees(turn)), gone = Math.min(whole, seconds * EXPERIMENT.releaseDegPerSecond);
  return { phiRad: radians(wrapDeg(Math.sign(turn) * gone)), done: gone >= whole };
}
/** The whole degree on the rim that a point of the disc drawing lies on (x right, y up). */
export const rimAngleDeg = (x: number, y: number): number => wrapDeg(Math.round(degrees(Math.atan2(y, x))));
/** The force against the speed for a force known at one speed, as points to draw. */
export function forceCurve(forceN: number, revPerMin: number, maxRevPerMin: number, steps = 100): readonly Point[] {
  const unbalance = numberOf(unbalanceFromForce(forceN, speedOf(revPerMin)));
  return Array.from({ length: steps + 1 }, (_, i) => [(maxRevPerMin * i) / steps, forceAtSpeed(unbalance, speedOf((maxRevPerMin * i) / steps))] as const);
}

// ---- Drawing geometry, as data -------------------------------------------------------------------------------------------------------

export interface DiscMass {
  readonly xMm: number;
  readonly yMm: number;
  /** The area of the dot grows with the mass. */
  readonly dotMm: number;
  readonly label: string;
}
/** A mass of 0.2 kg is drawn with this radius. */
const DOT_MM_AT_200_G = 12;
const dotOf = (kg: number): number => DOT_MM_AT_200_G * Math.sqrt(kg / 0.2);
/** The end view of the disc at a rotor angle. Positions are the model's; the force arrow is in drawing units at the printed scale. */
export function discDrawing(params: Params, phiRad: number) {
  const q = at(params, phiRad), far = Math.max(...[...params.masses, ...(params.trialMass ? [params.trialMass] : [])].map((m) => m.radiusM));
  const place = (m: PointMass, p: { xM: number; yM: number }, label: string): DiscMass => ({ xMm: mm(p.xM), yMm: mm(p.yM), dotMm: dotOf(m.massKg), label });
  const force = params.trialMass ? q.residualForceOnBearings! : q.forceOnBearings;
  const fx = params.trialMass ? q.residualForceOnBearingsX! : q.forceOnBearingsX, fy = params.trialMass ? q.residualForceOnBearingsY! : q.forceOnBearingsY;
  const perNewton = EXPERIMENT.forceScale.units / EXPERIMENT.forceScale.newtons;
  return {
    rimMm: Math.max(10, Math.ceil((mm(far) * 1.1) / 10) * 10),
    markRad: q.phiRad,
    masses: params.masses.map((m, i) => place(m, q.massPositions[i]!, massText(m.massKg))),
    balance: params.trialMass ? place(params.trialMass, q.trialMassPosition!, balanceMassText(params.trialMass.massKg)) : null,
    /** From the shaft centre: the force of the disc, with any placed mass, on its two bearings together. */
    force: force > 1e-9 ? { dx: fx * perNewton, dy: fy * perNewton, label: forceLabel(force) } : null,
  };
}

export interface DiagramArrow {
  readonly from: Point;
  readonly to: Point;
  readonly label: string;
}
/** The arrow diagram in the disc's own frame, head to tail in the order of the masses, in drawing units. It never turns and never rescales. */
export function phasorDrawing(params: Params, unitKgm: number = ARROW_UNIT_KGM) {
  const run = solved(params), u = unitKgm;
  let head: Point = [0, 0];
  const arrows: DiagramArrow[] = run.massRadius.map((mr, i) => {
    const from = head;
    head = [from[0] + run.massRadiusX[i]! / u, from[1] + run.massRadiusY[i]! / u];
    return { from, to: head, label: `${sig(kgmm(mr))} kg·mm` };
  });
  const gap = gapOf(run);
  return {
    title: 'On the disc',
    scale: unitKgm === ARROW_UNIT_KGM ? ARROW_SCALE_TEXT : `10 units = ${String(10000 * unitKgm)} kg·mm`,
    arrows,
    total: run.balanced ? null : { from: [0, 0] as Point, to: head, label: `total: ${unbalanceText(run)}` },
    balance: params.trialMass ? { from: head, to: [run.residualX! / u, run.residualY! / u] as Point, label: 'balance mass' } : null,
    gapUnits: gap.units,
    closedMarker: params.trialMass && gap.closed ? 'closed' : null,
  };
}

/** The mass table of "More": the accessible form of the arrow diagram. */
export function massTable(params: Params) {
  const run = solved(params);
  return {
    head: ['Mass (kg)', 'Radius (mm)', 'Angle (°)', 'm r (kg·mm)', 'x part (kg·mm)', 'y part (kg·mm)'],
    rows: params.masses.map((m, i) => [fig(m.massKg, 2), sig(mm(m.radiusM)), fig(degrees(m.angleRad), 0), sig(kgmm(run.massRadius[i]!)), sig(kgmm(run.massRadiusX[i]!)), sig(kgmm(run.massRadiusY[i]!))]),
    total: unbalanceText(run),
  };
}

// ---- Where labels stand ------------------------------------------------------------------------------------------------------------
// A learner's drawing can have any shape, so the labels of the drawing surface are placed for the lines that are there. Screen
// coordinates (y down) in drawing units; `u` is drawing units per screen pixel.

export interface LabelBox { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number }
export type Anchor = 'start' | 'middle' | 'end';
export interface Line { readonly from: Point; readonly to: Point }
/** The room a label takes from its anchor on the baseline: sized for the widest of the browsers, with a little to spare. */
export function labelRoom(x: number, y: number, text: string, u: number, px = 12, anchor: Anchor = 'middle'): LabelBox {
  const w = (text.length * 0.56 * px + 6) * u, x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
  return { x0, x1: x0 + w, y0: y - (px + 2) * u, y1: y + 5 * u };
}
const coverOf = (a: LabelBox, b: LabelBox): number => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
/** Whether a straight line runs through a box. */
export function crossesBox(line: Line, box: LabelBox): boolean {
  let first = 0, last = 1;
  for (const [at, step, low, high] of [[line.from[0], line.to[0] - line.from[0], box.x0, box.x1], [line.from[1], line.to[1] - line.from[1], box.y0, box.y1]] as const) {
    if (step === 0) { if (at <= low || at >= high) return false; continue; }
    const a = (low - at) / step, b = (high - at) / step;
    first = Math.max(first, Math.min(a, b));
    last = Math.min(last, Math.max(a, b));
  }
  return first < last;
}
/**
 * A place beside each of the first lines for its label, in the order of the texts: first at the middle, on the right of the way of travel,
 * then along the line, on the other side and farther off. The first place that covers no label and lies on no line is taken; failing
 * that, the one that covers least. Gives the baseline point of each label, middle anchored.
 */
export function placeBeside(lines: readonly Line[], texts: readonly string[], taken: readonly LabelBox[], u: number, half: number): Point[] {
  const used = [...taken];
  return texts.map((text, i) => {
    const line = lines[i]!, sx = line.to[0] - line.from[0], sy = line.to[1] - line.from[1], long = Math.hypot(sx, sy) || 1, nx = -sy / long, ny = sx / long;
    const room = labelRoom(0, 0, text, u), w = room.x1 - room.x0, h = room.y1 - room.y0, held = (v: number, size: number) => Math.max(size / 2 - half, Math.min(half - size / 2, v));
    let best: { at: Point; box: LabelBox; cost: number } | null = null;
    search: for (const farther of [0, 1, 2, 3, 4, 5]) {
      for (const t of [0.5, 0.35, 0.65, 0.2, 0.8, 1.05, -0.05]) {
        for (const side of [1, -1]) {
          const off = side * ((Math.abs(nx) * w + Math.abs(ny) * h) / 2 + (3 + 12 * farther) * u);
          const cx = held(line.from[0] + t * sx + off * nx, w), cy = held(line.from[1] + t * sy + off * ny, h);
          const at: Point = [cx, cy - (room.y0 + room.y1) / 2], box = labelRoom(at[0], at[1], text, u);
          // A covered label counts for more than any number of lines underneath.
          const cost = used.reduce((sum, other) => sum + coverOf(box, other) / (u * u), 0) * 100 + lines.filter((l) => crossesBox(l, box)).length;
          if (!best || cost < best.cost) best = { at, box, cost };
          if (cost === 0) break search;
        }
      }
    }
    used.push(best!.box);
    return best!.at;
  });
}
/** The fixed labels of the drawing surface, `half` units from its middle to its edge: the 0° direction, the sense of angles and the scale. */
export function surfaceLabels(half: number, u: number) {
  const angle = radians(55), radius = half - 14, scaleY = half - 8;
  return {
    zero: { x: half - 4, y: -5 * u }, angles: { x: radius * Math.cos(angle) + 4 * u, y: -radius * Math.sin(angle) },
    scale: { x: -half + 20, y: scaleY + 4 * u }, scaleY,
  };
}
/** The room the fixed labels and the scale bar take. */
export function surfaceRooms(half: number, u: number, scaleText: string): LabelBox[] {
  const at = surfaceLabels(half, u);
  return [
    labelRoom(at.zero.x, at.zero.y, '0°', u, 13, 'end'), labelRoom(at.angles.x, at.angles.y, 'angles', u, 12, 'start'),
    labelRoom(at.scale.x, at.scale.y, scaleText, u, 12, 'start'), { x0: -half + 6, x1: -half + 16, y0: at.scaleY - 4 * u, y1: at.scaleY + 4 * u },
  ];
}

// ---- The learner-built polygon (SSOT 3.7) ----------------------------------------------------------------------------------------------

export interface TargetArrow {
  readonly massKg: number;
  readonly radiusMm: number;
  readonly angleDeg: number;
  readonly lengthU: number;
}
export interface Construction {
  /** kg·mm for one drawing unit, and as the scale bar prints it. */
  readonly unitKgmm: number;
  readonly scaleText: string;
  readonly targets: readonly TargetArrow[];
  /** The heads of the arrows drawn in the listed order, in units. */
  readonly heads: readonly Point[];
  /** The exact unbalance, from the model. */
  readonly exactKgmm: number;
  readonly exactDeg: number;
}
const SURFACE = { halfWidthU: 120, gridU: 10, snapDeg: 1, snapU: 0.5, undoSteps: 30 } as const;
export const DRAWING_SURFACE = SURFACE;
/** How far the drawing surface reaches from its middle: it widens so that no end of the drawing is out of sight. */
export const surfaceHalf = (points: readonly Point[]): number =>
  Math.max(SURFACE.halfWidthU, ...points.map((p) => Math.ceil(Math.max(Math.abs(p[0]), Math.abs(p[1])) / SURFACE.gridU + 1) * SURFACE.gridU));
export function constructionOf(params: Params, unitKgmm: number): Construction {
  const run = solved(params);
  let head: Point = [0, 0];
  const targets = params.masses.map((m, i): TargetArrow => ({ massKg: m.massKg, radiusMm: mm(m.radiusM), angleDeg: degrees(m.angleRad), lengthU: kgmm(run.massRadius[i]!) / unitKgmm }));
  const heads = run.massRadius.map((_, i) => (head = [head[0] + kgmm(run.massRadiusX[i]!) / unitKgmm, head[1] + kgmm(run.massRadiusY[i]!) / unitKgmm]));
  return {
    unitKgmm, scaleText: `10 units = ${String(10 * unitKgmm)} kg·mm`, targets, heads,
    exactKgmm: kgmm(run.unbalance), exactDeg: degrees(numberOf(run.unbalanceAngle)),
  };
}

/** An item the learner drew, in drawing units. */
export interface Segment { readonly from: Point; readonly to: Point }
export const lengthOf = (s: Segment): number => Math.hypot(s.to[0] - s.from[0], s.to[1] - s.from[1]);
export const directionOf = (s: Segment): number => wrapDeg(degrees(Math.atan2(s.to[1] - s.from[1], s.to[0] - s.from[0])));
/** An arrow from a tail, of a length, at an angle: what the Arrow tool stores. */
export const segmentAt = (from: Point, lengthU: number, angleDeg: number): Segment =>
  ({ from, to: [from[0] + lengthU * Math.cos(radians(angleDeg)), from[1] + lengthU * Math.sin(radians(angleDeg))] });

const angleApart = (a: number, b: number): number => Math.abs(wrapDeg(a - b + 180) - 180);
const lengthRoom = (targetU: number): number => Math.max(0.01 * targetU, 0.5);
const ANGLE_ROOM_DEG = 1;
/** Two points that the tool should have made one: its snapping leaves only rounding. */
const JOINED_U = 0.05;
const apart = (a: Point, b: Point): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
const near = (slack: number) => slack + 1e-9;
/** Whether a drawn arrow is the target's within the room of SSOT 3.7. */
export const arrowFits = (s: Segment, t: TargetArrow): boolean =>
  Math.abs(lengthOf(s) - t.lengthU) <= near(lengthRoom(t.lengthU)) && angleApart(directionOf(s), t.angleDeg) <= near(ANGLE_ROOM_DEG);
const units = (u: number): string => fig(u, 1);
/** A given or a whole value without a trailing ".0". */
const plain = (s: string): string => s.replace(/\.0+$/, '');
const targetWords = (t: TargetArrow): string => `${plain(units(t.lengthU))} units at ${plain(sig(t.angleDeg))}°`;

/** The first hint rung: the arrow in plain words. `number` counts the masses from 1 in the order they are listed. */
export const arrowHint = (c: Construction, number: number): string => {
  const t = c.targets[number - 1]!;
  return `Arrow ${number} is the ${sig(t.massKg, 2)} kg mass: ${plain(sig(t.massKg * t.radiusMm))} kg·mm, so ${targetWords(t)}.`;
};

export interface DrawingFault {
  /** The number of the mass, from 1, whose arrow is missing or wrong; 0 for the closing side. */
  readonly arrow: number;
  readonly message: string;
}
/**
 * Marks the stored geometry, never pixels: each arrow matches one mass not yet matched, the first tail is at O and each later tail at the
 * head before, and the closing side joins O and the last head in the direction asked (from O for U, to O for the balance).
 * Gives the first fault, or null.
 */
export function markDrawing(c: Construction, arrows: readonly Segment[], closing: Segment | null, want: 'unbalance' | 'balance'): DrawingFault | null {
  const open = c.targets.map((_, i) => i), wrong: Segment[] = [];
  for (const drawn of arrows) {
    const hit = open.find((i) => arrowFits(drawn, c.targets[i]!));
    if (hit === undefined) wrong.push(drawn);
    else open.splice(open.indexOf(hit), 1);
  }
  if (arrows.length > 1 && arrows.every((a) => apart(a.from, [0, 0]) <= JOINED_U))
    return { arrow: 1, message: 'Put each arrow’s tail on the head of the one before.' };
  if (open.length) {
    const i = open[0]!, t = c.targets[i]!, drawn = wrong[0];
    if (!drawn) return { arrow: i + 1, message: arrowHint(c, i + 1) };
    const d = directionOf(drawn), mirrored = angleApart(d, -t.angleDeg) <= near(ANGLE_ROOM_DEG) && Math.abs(lengthOf(drawn) - t.lengthU) <= near(lengthRoom(t.lengthU));
    if (mirrored) return { arrow: i + 1, message: `${plain(sig(t.angleDeg))}° is measured counter-clockwise from the 0° line; ${fig(d, 0)}° is measured the other way.` };
    return { arrow: i + 1, message: `Arrow ${i + 1} should be ${targetWords(t)}; yours is ${units(lengthOf(drawn))} units at ${units(d)}°.` };
  }
  if (wrong.length) return { arrow: 0, message: 'There is one arrow too many: draw one arrow for each mass.' };
  let head: Point = [0, 0];
  for (const drawn of arrows) {
    if (apart(drawn.from, head) > JOINED_U) return { arrow: 0, message: 'Put each arrow’s tail on the head of the one before.' };
    head = drawn.to;
  }
  const [from, to]: [Point, Point] = want === 'unbalance' ? [[0, 0], head] : [head, [0, 0]];
  if (!closing || apart(closing.from, from) > JOINED_U || apart(closing.to, to) > JOINED_U)
    return { arrow: 0, message: want === 'unbalance' ? 'Draw the closing side from the start to the last head.' : 'Draw the closing side from the last head back to the start.' };
  return null;
}

/**
 * The reading rule of SSOT 3.7 as numbers for the answer fields: the closing side the learner drew, in kg·mm and degrees, with the
 * room each may be read with. It is only there once every arrow and the closing side (from the start to the last head) pass the
 * geometry marking; otherwise the first fault is given. With a balance radius it also gives the balance mass for that reading, by the
 * model's one-plane rule. The outer bound τ needs no test of its own: a reading that passes this rule lies inside it (SSOT 3.7).
 */
export type Reading =
  | { readonly fault: DrawingFault }
  | {
    readonly sizeKgmm: number; readonly sizeRoomKgmm: number; readonly angleDeg: number; readonly angleRoomDeg: number;
    readonly balance?: { readonly massKg: number; readonly massRoomKg: number; readonly angleDeg: number };
  };
export function readingOf(c: Construction, arrows: readonly Segment[], closing: Segment | null, balanceRadiusM?: number): Reading {
  const fault = arrows.length ? markDrawing(c, arrows, closing, 'unbalance') : { arrow: 1, message: 'Draw the polygon in the drawing kit first.' };
  if (fault || !closing) return { fault: fault ?? { arrow: 0, message: 'Draw the closing side from the start to the last head.' } };
  const side = lengthOf(closing), sizeKgmm = side * c.unitKgmm, sizeRoomKgmm = lengthRoom(side) * c.unitKgmm, angleDeg = directionOf(closing);
  const read = { sizeKgmm, sizeRoomKgmm, angleDeg, angleRoomDeg: ANGLE_ROOM_DEG };
  if (balanceRadiusM === undefined) return read;
  const balanceFor = (size: number) => correctionFor(sumArrows([{ weight: size / 1000, angle_rad: radians(angleDeg) }]), { kind: 'add', given: 'radius', radiusM: balanceRadiusM }).data;
  const found = balanceFor(sizeKgmm);
  return { ...read, balance: { massKg: numberOf(found.correctionMass), massRoomKg: numberOf(balanceFor(sizeRoomKgmm).correctionMass), angleDeg: degrees(numberOf(found.correctionAngle)) } };
}
/** After Check: what the drawing gives and what is exact. */
export const drawingSummary = (c: Construction, closing: Segment): string =>
  `Your polygon gives ${sig(lengthOf(closing) * c.unitKgmm)} kg·mm at ${units(directionOf(closing))}°. The exact unbalance is ${sig(c.exactKgmm)} kg·mm at ${units(c.exactDeg)}°.`;

/** Said under the drawing while the Arrow tool is chosen: a drag is coarse on a narrow screen (topic SSOT 5.5). */
export const DRAG_NOTE = 'Dragging places an arrow only roughly. To set it exactly, correct its direction and length in the list of drawn arrows below.';
