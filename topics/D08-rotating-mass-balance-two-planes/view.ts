// D08 view: turns the model's SI results into the units of the page, the geometry of the drawings as plain data and the sentences of the
// Experiment. It also marks a learner's drawing of the couple and force polygons (topic SSOT 3.7). Every force, couple and balance mass
// comes from model.ts; this file scales, places, rounds, words and compares. No React and no SVG.
import { DEG, RPM } from '../../src/shared/learning/authoring';
import { PRESET, onePlaneBalance, query, snapshotOf, solve } from './model';
import type { Params, QueryData, RunData, TrialMass } from './model';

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
export const kgmm2 = (kgM2: number): number => kgM2 * 1e6;
export const mm = (m: number): number => m * 1000;
export const degrees = (rad: number): number => rad / DEG;
export const radians = (deg: number): number => deg * DEG;
export const rpmOf = (radPerS: number): number => radPerS / RPM;
export const speedOf = (revPerMin: number): number => revPerMin * RPM;
/** A whole or decimal angle brought into 0 up to, but not including, 360. */
export const wrapDeg = (deg: number): number => ((deg % TURN_DEG) + TURN_DEG) % TURN_DEG;
/** The number inside a model quantity that may be withheld. Throws when it is, so that a bad constant fails a test. */
export function numberOf(value: unknown): number {
  if (typeof value !== 'number') throw new Error('D08 view: the model gives no number here');
  return value;
}

/** The model's data for a case that is known to be valid. */
export function solved(params: Params): RunData {
  const r = solve(snapshotOf(params));
  if (r.status !== 'valid' || !r.data) throw new Error('D08 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
}
/** The model's answer at one rotor angle of a valid case. */
export function at(params: Params, phiRad: number): QueryData {
  const r = query({ runId: '', input: snapshotOf(params), result: solve(snapshotOf(params)) }, phiRad);
  if (r.status !== 'valid' || !r.data) throw new Error('D08 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
}

// ---- The Experiment: what is fixed, and the cases on screen ----------------------------------------------------------------------

/** Scales, rates and starting values of the three activities (SSOT 2.8, 3.3 and 4). */
export const EXPERIMENT = {
  speedRevPerMin: 900,
  /** One turn of the drawing on screen, at every speed. */
  displayTurnSeconds: 4,
  /** 10 drawing units stand for this force, this m r and this m r × arm. */
  forceScale: { units: 10, newtons: 200 },
  forcePolygon: { units: 10, kgmm: 20 },
  couplePolygon: { units: 10, kgmm2: 10000 },
  /** The closed marker shows when the gap left on a polygon is shorter than this. */
  closedBelowUnits: 0.5,
  /** The angle at which both balance masses of the third activity start. */
  balanceStartDeg: 0,
  /** Committed angles after which the third activity counts as explored without both closed markers. */
  triesToExplore: 10,
  exportStepDeg: 5,
} as const;
export const FORCE_SCALE_TEXT = `${EXPERIMENT.forceScale.units} units = ${EXPERIMENT.forceScale.newtons} N`;
export const FORCE_POLYGON_SCALE_TEXT = `${EXPERIMENT.forcePolygon.units} units = ${EXPERIMENT.forcePolygon.kgmm} kg·mm`;
export const COUPLE_POLYGON_SCALE_TEXT = `${EXPERIMENT.couplePolygon.units} units = ${EXPERIMENT.couplePolygon.kgmm2} kg·mm²`;
/** One drawing unit of each polygon, in SI. */
export const FORCE_UNIT_KGM = EXPERIMENT.forcePolygon.kgmm / EXPERIMENT.forcePolygon.units / 1000;
export const COUPLE_UNIT_KGM2 = EXPERIMENT.couplePolygon.kgmm2 / EXPERIMENT.couplePolygon.units / 1e6;
/** The view of the couple arrow diagram always says whose frame it is drawn in. */
export const DIAGRAM_TITLE = 'On the shaft';

/** The shaft of the topic (the second and third activities). */
export const presetCase = (): Params => PRESET;
/** The first activity: two equal masses on opposite sides, at 200 and 600 mm along the shaft. */
export const pairCase = (): Params => ({
  ...PRESET,
  masses: [{ massKg: 1, radiusM: 0.1, angleRad: 0, axialM: 0.2 }, { massKg: 1, radiusM: 0.1, angleRad: Math.PI, axialM: 0.6 }],
});
/** The second activity after "Balance in L": the one-plane rule in plane L, as the model gives it. */
export function balancedInL(): Params {
  const l = onePlaneBalance(PRESET);
  if (!l) throw new Error('D08 view: no one-plane balance mass');
  return { ...PRESET, trial: { l } };
}
/** The two balance masses of the right size, as the model finds them: for the shaft of the topic, or for the case a solved problem opens. */
export function balanceMassesKg(base: Params = PRESET): { readonly l: number; readonly m: number } {
  const run = solved(base);
  return { l: numberOf(run.correctionMassL), m: numberOf(run.correctionMassM) };
}
const trialAt = (massKg: number, angleDeg: number): TrialMass => ({ massKg, angleRad: radians(wrapDeg(angleDeg)) });
/** The third activity: both balance masses of the right size, each at a whole number of degrees. */
export function withBalancesAt(lDeg: number, mDeg: number, base: Params = PRESET): Params {
  const size = balanceMassesKg(base);
  return { ...base, trial: { l: trialAt(size.l, lDeg), m: trialAt(size.m, mDeg) } };
}
/** Both balance masses at their exact angles. */
export function withExactBalance(): Params {
  const run = solved(PRESET), size = balanceMassesKg();
  return { ...PRESET, trial: { l: { massKg: size.l, angleRad: numberOf(run.correctionAngleL) }, m: { massKg: size.m, angleRad: numberOf(run.correctionAngleM) } } };
}
/** The angle the arrow keys move to: 1 degree a press, 10 with Shift, wrapping round the circle. */
export const nudged = (angleDeg: number, direction: 1 | -1, shift: boolean): number => wrapDeg(angleDeg + direction * (shift ? 10 : 1));
/** The rotor angle of the drawing after `seconds` of play: from the clock, never added up frame by frame. */
export const playAngleRad = (seconds: number): number => radians(wrapDeg((TURN_DEG * seconds) / EXPERIMENT.displayTurnSeconds));

/** The gap left on each polygon, in drawing units, and whether its closed marker shows. With trial masses it is the gap with them on. */
export function gapOf(run: RunData) {
  const coupleUnits = (run.residualCouple ?? run.couple) / COUPLE_UNIT_KGM2, forceUnits = (run.residualUnbalance ?? run.unbalance) / FORCE_UNIT_KGM;
  return { coupleUnits, forceUnits, coupleClosed: coupleUnits < EXPERIMENT.closedBelowUnits, forceClosed: forceUnits < EXPERIMENT.closedBelowUnits };
}

// ---- Words for quantities --------------------------------------------------------------------------------------------------------

/** A mass as a given: at least one decimal, and no more than it has. */
export const massText = (kg: number): string => `${Math.abs(kg * 10 - Math.round(kg * 10)) < 1e-9 ? fig(kg, 1) : String(kg)} kg`;
export const balanceMassText = (kg: number): string => `${sig(kg)} kg`;
export const forceText = (newtons: number): string => `${sig(newtons)} N`;
export const coupleMomentText = (newtonMetres: number): string => `${sig(newtonMetres)} N·m`;
/** m r × arm: four figures, as the lesson prints it. */
export const couplePhasorText = (kgM2: number): string => `${sig(kgmm2(kgM2), 4)} kg·mm²`;
export const angleText = (rad: number): string => `${fig(degrees(rad), 1)}°`;
export const slowedBadge = (revPerMin: number): string => `Shown slowed: the real shaft turns at ${fig(revPerMin, 0)} rev/min.`;
const revText = (radPerS: number): string => `${fig(rpmOf(radPerS), 0)} rev/min`;
/** The two bearing forces at rotor angle 0 as sizes in N, with any trial masses on the shaft. */
export function loadsOf(run: RunData): { readonly a: number; readonly b: number } {
  return { a: numberOf(run.residualBearingForceA ?? run.bearingForceA), b: numberOf(run.residualBearingForceB ?? run.bearingForceB) };
}

// ---- Sentences -------------------------------------------------------------------------------------------------------------------

export const STATE_SENTENCES = {
  fullyBalanced: 'These masses already balance each other, at rest and running: no balance masses are needed, and the bearings feel no force at any speed.',
  unbalanced: 'This shaft rolls on knife edges until its heavy side is at the bottom, and it shakes when it runs.',
  atRest: 'At rest the masses pull nothing outward. Spin the shaft to feel the forces.',
  zeroArm: 'This mass is in the reference plane, so it adds no couple arrow.',
  allInL: 'All the masses are in plane L: one balance mass in plane L is enough.',
  stays: 'The shaft stays where it is put.',
  closed: 'Both bearings feel no force: both polygons close.',
  pair: 'The pulls cancel, but they are at different places along the shaft, so together they try to tip it end over end.',
  noArmAboutL: 'The new mass is in plane L, so it has no arm about L: it cannot change the couple polygon about L.',
  wholeDegrees: 'The angles are between whole degrees, so a few newtons are always left.',
} as const;
/** Balanced at rest but not running, at the speed of the case. */
export function atRestOnlySentence(params: Params): string {
  const run = solved(params);
  if (run.balanceState !== 'balanced-at-rest-only') throw new Error('D08 view: not balanced at rest only');
  return `This shaft stays where it is put on knife edges, but it is not balanced when it runs. At ${revText(params.speedRadPerS)} the bearings are pushed ${forceText(numberOf(run.bearingForceA))} each, in opposite directions.`;
}
/** The boundary states of a case (SSOT 2.6) that need a sentence, in the order of the table there. */
export function stateSentences(params: Params): string[] {
  const run = solved(params), said: string[] = [];
  if (run.balanceState === 'fully-balanced') said.push(STATE_SENTENCES.fullyBalanced);
  else if (run.balanceState === 'balanced-at-rest-only') said.push(params.speedRadPerS === 0 ? STATE_SENTENCES.stays : atRestOnlySentence(params));
  else said.push(STATE_SENTENCES.unbalanced);
  if (run.balanceState !== 'fully-balanced') {
    if (params.masses.every((m) => m.axialM === params.planes.lM)) said.push(STATE_SENTENCES.allInL);
    else {
      if (run.correctionMassL === 0) said.push('No balance mass is needed in plane L.');
      if (run.correctionMassM === 0) said.push('No balance mass is needed in plane M.');
    }
  }
  if (params.speedRadPerS === 0) said.push(STATE_SENTENCES.atRest);
  return said;
}

/** The first activity, after Release on the knife edges. */
export const releaseSentence = (params: Params): string => (solved(params).forceBalanced ? STATE_SENTENCES.stays : STATE_SENTENCES.unbalanced);
/** The first activity, after Play. "Opposite directions" is said only when the forces balance, so that F_A = −F_B. */
export function spinSentence(params: Params): string {
  const run = solved(params);
  if (!run.forceBalanced || run.coupleBalanced) throw new Error('D08 view: the bearing forces are not an equal and opposite pair');
  return `Spinning at ${revText(params.speedRadPerS)}, each bearing is pushed ${forceText(numberOf(run.bearingForceA))}, in opposite directions.`;
}
/** The second activity before anything is done, and the "before" reading kept beside the third. */
export function feelSentence(params: Params): string {
  const { a, b } = loadsOf(solved(params));
  return `The bearings feel ${forceText(a)} and ${forceText(b)}.`;
}
/** The second activity, after "Balance in L" and Play. */
export function onePlaneSentence(params: Params = balancedInL()): string {
  const run = solved(params);
  if (!run.residualForceBalanced || run.residualCoupleBalanced) throw new Error('D08 view: the one-plane rule should close the force polygon only');
  return `The shaft no longer rolls on knife edges, but at ${revText(params.speedRadPerS)} each bearing is still pushed ${forceText(numberOf(run.residualBearingForceA))}, in opposite directions.`;
}
/** The second activity after "Balance in L", until the learner has guessed or spun the shaft: no force is given. */
export const spinToSee = (control: 'Play' | 'Run'): string => `The mass is in plane L. Press ${control} to spin the shaft.`;
/** The text alternative of the turning shaft while its forces are held back for the guess. */
export const withheldAlternative = (phiRad: number): string =>
  `Shaft turned ${fig(wrapDeg(degrees(phiRad)), 0)}°. The forces on the bearings show once you spin the shaft or make your guess.`;
/** Stands where the couple polygon of the second activity will be: its open gap would answer the guess. */
export const COUPLE_WAITS = 'The couple polygon appears here once you make your guess, or balance in plane L and press Play.';
/** The same, with reduced motion, where the control reads Run. */
export const COUPLE_WAITS_STILL = 'The couple polygon appears here once you make your guess, or balance in plane L and press Run.';
/** Stands where the diagram of the third activity will be while neither balance mass is picked: either polygon would favour a plane. */
export const DIAGRAM_WAITS = 'The arrow diagram appears here once you pick the balance mass to turn, or make your guess.';
/** The same for a solved problem's case, which offers no guess. */
export const DIAGRAM_WAITS_CASE = 'The arrow diagram appears here once you pick the balance mass to turn.';
/** The third activity, after each committed angle (and any case with trial masses). */
export function residualSentence(params: Params): string {
  const run = solved(params);
  if (run.residualForceBalanced === undefined) throw new Error('D08 view: no trial mass');
  if (run.residualForceBalanced && run.residualCoupleBalanced) return STATE_SENTENCES.closed;
  const gap = gapOf(run), { a, b } = loadsOf(run), now = `The bearings feel ${forceText(a)} and ${forceText(b)}`;
  if (!gap.coupleClosed || !gap.forceClosed) return `${now}.`;
  return `${now}, against ${forceText(numberOf(run.bearingForceA))} and ${forceText(numberOf(run.bearingForceB))} before. Both polygons close.`;
}

/** The first activity's "More": the couple polygon of the pair, the couple and the directions of the two forces at rotor angle 0. */
export function pairSentences(params: Params = pairCase()): readonly string[] {
  const run = solved(params), arrow = (i: number) => `${couplePhasorText(Math.abs(run.massRadiusArm[i]!))} at ${fig(degrees(params.masses[i]!.angleRad), 0)}°`;
  const towards = (angle: unknown) => `${fig(degrees(numberOf(angle)), 0)}°`;
  return [
    `The couple polygon about plane L: an arrow of ${arrow(0)} and one of ${arrow(1)}, so U_z = ${couplePhasorText(run.couple)}; the couple, ${coupleMomentText(run.coupleMoment)} at ${revText(params.speedRadPerS)}.`,
    `At rotor angle 0, bearing A is pushed toward ${towards(run.bearingForceAAngle)} and bearing B toward ${towards(run.bearingForceBAngle)}.`,
    STATE_SENTENCES.pair,
  ];
}
/** The second activity's "More": the couple polygon is still open. The couple left is read from the query (SSOT 5.5-F26). */
export function onePlaneSentences(params: Params = balancedInL()): readonly string[] {
  const run = solved(params), q = at(params, 0);
  return [
    `The couple polygon is still open: U_z = ${couplePhasorText(numberOf(run.residualCouple))} at ${angleText(numberOf(run.residualCoupleAngle))}, which at ${revText(params.speedRadPerS)} is a couple of ${coupleMomentText(numberOf(q.residualCoupleVector))}.`,
    STATE_SENTENCES.noArmAboutL,
  ];
}
/** The third activity's "More": the exact balance. */
export function exactBalanceSentence(): string {
  const run = solved(PRESET);
  const one = (mass: unknown, angle: unknown, plane: string) => `${balanceMassText(numberOf(mass))} at ${angleText(numberOf(angle))} in ${plane}`;
  return `The exact balance is ${one(run.correctionMassL, run.correctionAngleL, 'L')} and ${one(run.correctionMassM, run.correctionAngleM, 'M')}.`;
}
/** Every whole-degree setting at which both closed markers show: first the angles of M that close the couple polygon, then L for each. */
export function closedSettings(): readonly { readonly lDeg: number; readonly mDeg: number; readonly a: number; readonly b: number }[] {
  const every = Array.from({ length: TURN_DEG }, (_, i) => i);
  return every.filter((m) => gapOf(solved(withBalancesAt(0, m))).coupleClosed).flatMap((mDeg) => every.flatMap((lDeg) => {
    const run = solved(withBalancesAt(lDeg, mDeg));
    return gapOf(run).forceClosed ? [{ lDeg, mDeg, ...loadsOf(run) }] : [];
  }));
}
/** The table near the best setting: the angle of the L mass and the two forces, with M held. */
export const nearBest = (mDeg = 44, lDegs: readonly number[] = [205, 206, 207, 208, 209, 210]) =>
  lDegs.map((lDeg) => ({ lDeg, ...loadsOf(solved(withBalancesAt(lDeg, mDeg))) }));

/** The text alternative of the machine drawing at a rotor angle: the push on each bearing. */
export function textAlternative(params: Params, phiRad: number): string {
  const q = at(params, phiRad), turned = fig(wrapDeg(degrees(q.phiRad)), 0), trial = q.trialMassPositions !== undefined;
  const a = trial ? q.residualBearingForceA : q.bearingForceA, b = trial ? q.residualBearingForceB : q.bearingForceB;
  const aAngle = trial ? q.residualBearingForceAAngle : q.bearingForceAAngle, bAngle = trial ? q.residualBearingForceBAngle : q.bearingForceBAngle;
  if (typeof aAngle !== 'number' && typeof bAngle !== 'number') return `Shaft turned ${turned}°. The bearings feel no force.`;
  const push = (force: unknown, angle: unknown) => (typeof angle === 'number' ? `${forceText(numberOf(force))} toward ${fig(degrees(angle), 0)}°` : 'nothing');
  return `Shaft turned ${turned}°. Bearing A is pushed ${push(a, aAngle)}, bearing B ${push(b, bAngle)}.`;
}

/** The text alternative of the shaft on the knife edges: nothing turns it, and the bearings are not yet in use. */
export function knifeAlternative(params: Params): string {
  const masses = params.masses.map((m) => `${massText(m.massKg)} at ${fig(degrees(m.angleRad), 0)}°, ${fig(mm(m.axialM), 0)} mm along`);
  return `The shaft rests on two level knife edges and does not turn. Its masses: ${masses.join('; ')}.`;
}

// ---- Drawing geometry, as data ---------------------------------------------------------------------------------------------------

export interface DrawnMass {
  /** Position along the shaft, and across it in the end view (x to the right, y up, seen from the right-hand end). */
  readonly zMm: number;
  readonly xMm: number;
  readonly yMm: number;
  /** The area of the dot grows with the mass. */
  readonly dotMm: number;
  readonly label: string;
}
export interface BalanceDot extends DrawnMass { readonly plane: 'L' | 'M' }
/** A mass of 1 kg is drawn with this radius. */
const DOT_MM_AT_1_KG = 16;
const dotOf = (kg: number): number => DOT_MM_AT_1_KG * Math.sqrt(kg);

function drawn(params: Params, phiRad: number) {
  const q = at(params, phiRad);
  const masses: DrawnMass[] = params.masses.map((m, i) => {
    const p = q.massPositions[i]!;
    return { zMm: mm(p.zM), xMm: mm(p.xM), yMm: mm(p.yM), dotMm: dotOf(m.massKg), label: massText(m.massKg) };
  });
  const balance: BalanceDot[] = ([['L', 'l'], ['M', 'm']] as const).flatMap(([plane, key]) => {
    const t = params.trial?.[key], p = q.trialMassPositions?.[key];
    return t && p ? [{ plane, zMm: mm(p.zM), xMm: mm(p.xM), yMm: mm(p.yM), dotMm: dotOf(t.massKg), label: balanceMassText(t.massKg) }] : [];
  });
  const trial = q.trialMassPositions !== undefined, perNewton = EXPERIMENT.forceScale.units / EXPERIMENT.forceScale.newtons;
  /** The force of the shaft, with any trial masses on it, on each bearing, in drawing units at the printed scale. */
  const forces = (['A', 'B'] as const).flatMap((bearing) => {
    const x = numberOf(trial ? q[`residualBearingForce${bearing}X`] : q[`bearingForce${bearing}X`]);
    const y = numberOf(trial ? q[`residualBearingForce${bearing}Y`] : q[`bearingForce${bearing}Y`]);
    const size = numberOf(trial ? q[`residualBearingForce${bearing}`] : q[`bearingForce${bearing}`]);
    const zMm = mm(bearing === 'A' ? params.bearings.aM : params.bearings.bM);
    return size > 1e-9 ? [{ bearing, zMm, dx: x * perNewton, dy: y * perNewton, label: forceText(size) }] : [];
  });
  const radii = [...params.masses.map((m) => m.radiusM), ...(params.trial ? [params.correctionRadii.lM, params.correctionRadii.mM] : [])];
  return { q, masses, balance, forces, rimMm: Math.max(10, Math.ceil((mm(Math.max(...radii)) * 1.1) / 10) * 10) };
}

/**
 * The side view at a rotor angle: the shaft along z to the right, y up. The arrow at each bearing is the part of its force in the plane of
 * the drawing (up or down, `dy`); its label is the whole force.
 */
export function sideView(params: Params, phiRad: number) {
  const d = drawn(params, phiRad);
  const bearings = [{ name: 'A', zMm: mm(params.bearings.aM) }, { name: 'B', zMm: mm(params.bearings.bM) }] as const;
  const planes = [{ name: 'L', zMm: mm(params.planes.lM) }, { name: 'M', zMm: mm(params.planes.mM) }] as const;
  const zs = [...bearings, ...planes, ...d.masses].map((p) => p.zMm);
  return {
    zMinMm: Math.min(...zs), zMaxMm: Math.max(...zs), rimMm: d.rimMm, bearings, planes, masses: d.masses, balance: d.balance,
    forces: d.forces.map((f) => ({ bearing: f.bearing, zMm: f.zMm, dy: f.dy, label: f.label })),
  };
}
/** The end view from the right-hand end: every mass projected, labelled with its z, and both bearing forces in full from the axis. */
export function endView(params: Params, phiRad: number) {
  const d = drawn(params, phiRad);
  return {
    rimMm: d.rimMm,
    markRad: d.q.phiRad,
    masses: d.masses.map((m) => ({ ...m, label: `z = ${fig(m.zMm, 0)} mm` })),
    balance: d.balance.map((m) => ({ ...m, label: `${m.plane} balance` })),
    forces: d.forces.map((f) => ({ bearing: f.bearing, dx: f.dx, dy: f.dy, label: `${f.bearing}: ${f.label}` })),
  };
}

export interface DiagramArrow {
  readonly from: Point;
  readonly to: Point;
  readonly label: string;
}
const ORIGIN: Point = [0, 0];
/**
 * The couple polygon about the reference plane (plane L), in the shaft's own frame, head to tail in the order of the masses, in drawing
 * units. A mass in the reference plane draws no arrow. The balance mass in L has no arm there, so only the one in M appears
 * (about plane M, only the one in L).
 */
export function coupleDrawing(params: Params) {
  const run = solved(params), u = COUPLE_UNIT_KGM2;
  let head: Point = ORIGIN;
  const arrows: DiagramArrow[] = run.massRadiusArm.flatMap((value, i) => {
    if (Math.abs(value) < 1e-12) return [];
    const from = head;
    head = [from[0] + run.massRadiusArmX[i]! / u, from[1] + run.massRadiusArmY[i]! / u];
    return [{ from, to: head, label: couplePhasorText(Math.abs(value)) }];
  });
  const gap = gapOf(run);
  const armed = params.referenceM !== undefined && Math.abs(params.referenceM - params.planes.mM) < 1e-9 ? 'l' : 'm';
  return {
    title: DIAGRAM_TITLE,
    scale: COUPLE_POLYGON_SCALE_TEXT,
    arrows,
    total: run.coupleBalanced ? null : { from: ORIGIN, to: head, label: `U_z = ${couplePhasorText(run.couple)} at ${angleText(numberOf(run.coupleAngle))}` },
    balance: params.trial?.[armed] ? [{ from: head, to: [run.residualCoupleX! / u, run.residualCoupleY! / u] as Point, label: `${armed.toUpperCase()} balance` }] : [],
    gapUnits: gap.coupleUnits,
    closedMarker: params.trial && gap.coupleClosed ? 'closed' : null,
  };
}
/** The force polygon: the masses, then the balance arrow of plane M, then that of plane L, as the lesson closes it. */
export function forceDrawing(params: Params) {
  const run = solved(params), u = FORCE_UNIT_KGM;
  let head: Point = ORIGIN;
  const arrows: DiagramArrow[] = run.massRadius.map((value, i) => {
    const from = head;
    head = [from[0] + run.massRadiusX[i]! / u, from[1] + run.massRadiusY[i]! / u];
    return { from, to: head, label: `${sig(kgmm(value))} kg·mm` };
  });
  const total = run.forceBalanced ? null : { from: ORIGIN, to: head, label: `U = ${sig(kgmm(run.unbalance))} kg·mm at ${angleText(numberOf(run.unbalanceAngle))}` };
  const balance: DiagramArrow[] = [];
  let tip = head;
  if (params.trial?.m) {
    const withM = solved({ ...params, trial: { m: params.trial.m } });
    const to: Point = [withM.residualUnbalanceX! / u, withM.residualUnbalanceY! / u];
    balance.push({ from: tip, to, label: 'M balance' });
    tip = to;
  }
  if (params.trial?.l) balance.push({ from: tip, to: [run.residualUnbalanceX! / u, run.residualUnbalanceY! / u], label: 'L balance' });
  const gap = gapOf(run);
  return { title: DIAGRAM_TITLE, scale: FORCE_POLYGON_SCALE_TEXT, arrows, total, balance, gapUnits: gap.forceUnits, closedMarker: params.trial && gap.forceClosed ? 'closed' : null };
}

const TABLE_HEAD = ['Mass (kg)', 'Radius (mm)', 'Angle (°)', 'z (mm)', 'Arm (mm)', 'm r (kg·mm)', 'm r × arm (kg·mm²)'] as const;
/** The mass table of "More": the accessible form of both polygons. The arm is measured from the reference plane of the case. */
export function massTable(params: Params) {
  const run = solved(params);
  return {
    head: TABLE_HEAD,
    rows: params.masses.map((m, i) => [massText(m.massKg).replace(' kg', ''), sig(mm(m.radiusM)), fig(degrees(m.angleRad), 0), fig(mm(m.axialM), 0), fig(mm(run.arm[i]!), 0), sig(kgmm(run.massRadius[i]!)), sig(kgmm2(run.massRadiusArm[i]!), 4)]),
    unbalance: run.forceBalanced ? '0 kg·mm' : `${sig(kgmm(run.unbalance), 4)} kg·mm at ${angleText(numberOf(run.unbalanceAngle))}`,
    couple: run.coupleBalanced ? '0 kg·mm²' : `${couplePhasorText(run.couple)} at ${angleText(numberOf(run.coupleAngle))}`,
  };
}

// ---- Where labels stand ------------------------------------------------------------------------------------------------------------
// Masses turn and a learner's drawing can have any shape, so labels are placed for what is there. Screen coordinates (y down) in
// drawing units; `u` is drawing units per screen pixel.

export interface LabelBox { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number }
export type Anchor = 'start' | 'middle' | 'end';
export interface Line { readonly from: Point; readonly to: Point }
export interface Dot { readonly x: number; readonly y: number; readonly r: number }
/** The room a label takes from its anchor on the baseline: sized for the widest of the browsers (Firefox counts the rim round the letters
 *  into a label's box), with a little to spare. An M or a W is wider than the rest. */
export function labelRoom(x: number, y: number, text: string, u: number, px = 13, anchor: Anchor = 'middle'): LabelBox {
  const w = ((text.length + 0.6 * (text.match(/[MW]/g)?.length ?? 0)) * 0.6 * px + 6) * u, x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
  return { x0, x1: x0 + w, y0: y - (px + 3) * u, y1: y + 6 * u };
}
export const squareRoom = (x: number, y: number, r: number): LabelBox => ({ x0: x - r, x1: x + r, y0: y - r, y1: y + r });
export const coverOf = (a: LabelBox, b: LabelBox): number => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
const coveredBy = (box: LabelBox, taken: readonly LabelBox[]): number => taken.reduce((sum, other) => sum + coverOf(box, other), 0);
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
/** The first of the spots whose label covers nothing taken; failing that, the one that covers least. Its room is then taken too. */
export function firstClear(spots: readonly Point[], text: string, u: number, taken: LabelBox[], px = 13, anchor: Anchor = 'middle'): Point {
  let best: { at: Point; box: LabelBox; cost: number } | null = null;
  for (const at of spots) {
    const box = labelRoom(at[0], at[1], text, u, px, anchor), cost = coveredBy(box, taken);
    if (!best || cost < best.cost) best = { at, box, cost };
    if (cost === 0) break;
  }
  taken.push(best!.box);
  return best!.at;
}
/**
 * Where the label of each dot stands (baseline, middle anchored), inside `bounds`: above or below the dot, beside it, at a corner, and
 * failing those the nearest place anywhere that covers no dot and no other label.
 */
export function placeByDots(dots: readonly Dot[], texts: readonly string[], u: number, bounds: LabelBox, taken: LabelBox[], px = 13): Point[] {
  taken.push(...dots.map((d) => squareRoom(d.x, d.y, d.r)));
  return dots.map((d, i) => {
    const text = texts[i]!, width = labelRoom(0, 0, text, u, px).x1 - labelRoom(0, 0, text, u, px).x0;
    const left = bounds.x0 + width / 2, right = bounds.x1 - width / 2, top = bounds.y0 + (px + 3) * u, foot = bounds.y1 - 6 * u;
    const held = (x: number, y: number): Point => [Math.max(left, Math.min(right, x)), Math.max(top, Math.min(foot, y))];
    const above = d.y - d.r - 7 * u, below = d.y + d.r + (px + 4) * u, level = d.y + 4 * u, side = d.r + 2 * u + width / 2;
    const [near, far] = d.y <= 0 ? [above, below] : [below, above];
    const spots: Point[] = [held(d.x, near), held(d.x, far), held(d.x + side, level), held(d.x - side, level),
      ...[near, far].flatMap((y) => [held(d.x + side - 4 * u, y), held(d.x - side + 4 * u, y)])];
    const clear = spots.find((at) => coveredBy(labelRoom(at[0], at[1], text, u, px), taken) === 0);
    if (clear) { taken.push(labelRoom(clear[0], clear[1], text, u, px)); return clear; }
    const grid: Point[] = [];
    const count = (span: number) => Math.max(1, Math.ceil(span / (6 * u)));
    const across = count(right - left), down = count(foot - top);
    for (let a = 0; a <= across; a += 1) for (let b = 0; b <= down; b += 1) grid.push(held(left + ((right - left) * a) / across, top + ((foot - top) * b) / down));
    const far2 = (at: Point) => Math.hypot(at[0] - d.x, at[1] - level);
    return firstClear([...spots, ...grid.sort((a, b) => far2(a) - far2(b))], text, u, taken, px);
  });
}
/**
 * A place beside each of the first lines for its label, in the order of the texts: first at the middle, on the right of the way of travel,
 * then along the line, on the other side and farther off. The first place that covers no label and lies on no line is taken; failing
 * that, the one that covers least; and where every place beside the line covers a label (a short line in a crowded corner), the nearest
 * free place anywhere. Gives the baseline point of each label, middle anchored.
 */
export function placeBeside(lines: readonly Line[], texts: readonly string[], taken: readonly LabelBox[], u: number, bounds: LabelBox, px = 12): Point[] {
  const used = [...taken];
  return texts.map((text, i) => {
    const line = lines[i]!, sx = line.to[0] - line.from[0], sy = line.to[1] - line.from[1], long = Math.hypot(sx, sy) || 1, nx = -sy / long, ny = sx / long;
    const room = labelRoom(0, 0, text, u, px), w = room.x1 - room.x0, h = room.y1 - room.y0;
    const held = (v: number, size: number, low: number, high: number) => Math.max(low + size / 2, Math.min(high - size / 2, v));
    let best: { at: Point; box: LabelBox; cost: number } | null = null;
    search: for (const farther of [0, 1, 2, 3, 4, 5, 6, 7]) {
      for (const t of [0.5, 0.35, 0.65, 0.2, 0.8, 1.05, -0.05]) {
        for (const side of [1, -1]) {
          const off = side * ((Math.abs(nx) * w + Math.abs(ny) * h) / 2 + (3 + 12 * farther) * u);
          const cx = held(line.from[0] + t * sx + off * nx, w, bounds.x0, bounds.x1), cy = held(line.from[1] + t * sy + off * ny, h, bounds.y0, bounds.y1);
          const at: Point = [cx, cy - (room.y0 + room.y1) / 2], box = labelRoom(at[0], at[1], text, u, px);
          // A covered label counts for more than any number of lines underneath.
          const cost = (coveredBy(box, used) / (u * u)) * 100 + lines.filter((l) => crossesBox(l, box)).length;
          if (!best || cost < best.cost) best = { at, box, cost };
          if (cost === 0) break search;
        }
      }
    }
    if (coveredBy(best!.box, used) > 0) {
      const middle: Point = [(line.from[0] + line.to[0]) / 2, (line.from[1] + line.to[1]) / 2], free: { at: Point; box: LabelBox; away: number }[] = [];
      for (let cx = bounds.x0 + w / 2; cx <= bounds.x1 - w / 2; cx += 6 * u) for (let cy = bounds.y0 + h / 2; cy <= bounds.y1 - h / 2; cy += 6 * u) {
        const at: Point = [cx, cy - (room.y0 + room.y1) / 2], box = labelRoom(at[0], at[1], text, u, px);
        if (coveredBy(box, used) === 0) free.push({ at, box, away: Math.hypot(cx - middle[0], cy - middle[1]) });
      }
      const near = free.sort((a, b) => a.away - b.away)[0];
      if (near) best = { at: near.at, box: near.box, cost: 0 };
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

// ---- The learner-built polygons (SSOT 3.7) ---------------------------------------------------------------------------------------

export type Polygon = 'couple' | 'force';
export interface TargetArrow {
  /** The number of the mass, from 1, in the order listed; 0 for the balance arrow of plane M. */
  readonly number: number;
  readonly angleDeg: number;
  readonly lengthU: number;
}
export interface Reading { readonly size: number; readonly deg: number }
export interface Construction {
  /** kg·mm and kg·mm² for one drawing unit, and as the scale bars print them. */
  readonly unitKgmm: number;
  readonly unitKgmm2: number;
  readonly forceScaleText: string;
  readonly coupleScaleText: string;
  /** The distance from plane L to plane M, by which the closing side of the couple polygon is divided. */
  readonly gapMm: number;
  readonly rows: readonly { readonly massKg: number; readonly radiusMm: number; readonly angleDeg: number; readonly armMm: number; readonly mr: number; readonly mrArm: number }[];
  readonly couple: readonly TargetArrow[];
  readonly force: readonly TargetArrow[];
  /** The heads of the arrows drawn in the listed order, in units. */
  readonly coupleHeads: readonly Point[];
  readonly forceHeads: readonly Point[];
  /** Exact values from the model: U_z in kg·mm², the two balance m r in kg·mm. */
  readonly exact: { readonly couple: Reading; readonly balanceM: Reading; readonly balanceL: Reading };
  /** How far a reading may lie from the exact value, as a vector: U_z in kg·mm², each balance m r in kg·mm. */
  readonly bounds: { readonly couple: number; readonly balanceM: number; readonly balanceL: number };
}
/** The share of the perimeter of the closed polygon that bounds a reading (SSOT 3.7). */
const BOUND_SHARE = 0.025;
export const DRAWING_SURFACE = { halfWidthU: 120, gridU: 10, snapDeg: 1, snapU: 0.5, undoSteps: 30 } as const;

/** The two polygons of a case drawn about its reference plane (plane L of the lesson cases). */
export function constructionOf(params: Params, unitKgmm: number, unitKgmm2: number): Construction {
  const run = solved(params), gapMm = mm(params.planes.mM - params.planes.lM);
  const rows = params.masses.map((m, i) => ({ massKg: m.massKg, radiusMm: mm(m.radiusM), angleDeg: degrees(m.angleRad), armMm: mm(run.arm[i]!), mr: kgmm(run.massRadius[i]!), mrArm: kgmm2(run.massRadiusArm[i]!) }));
  const couple = rows.flatMap((r, i): TargetArrow[] => (Math.abs(r.mrArm) < 1e-9 ? [] : [{ number: i + 1, angleDeg: wrapDeg(r.angleDeg + (r.armMm < 0 ? 180 : 0)), lengthU: Math.abs(r.mrArm) / unitKgmm2 }]));
  const force = rows.map((r, i): TargetArrow => ({ number: i + 1, angleDeg: r.angleDeg, lengthU: r.mr / unitKgmm }));
  let head: Point = ORIGIN;
  const coupleHeads = couple.map((t) => (head = [head[0] + kgmm2(run.massRadiusArmX[t.number - 1]!) / unitKgmm2, head[1] + kgmm2(run.massRadiusArmY[t.number - 1]!) / unitKgmm2]));
  head = ORIGIN;
  const forceHeads = force.map((t) => (head = [head[0] + kgmm(run.massRadiusX[t.number - 1]!) / unitKgmm, head[1] + kgmm(run.massRadiusY[t.number - 1]!) / unitKgmm]));
  const exact = {
    couple: { size: kgmm2(run.couple), deg: degrees(numberOf(run.coupleAngle)) },
    balanceM: { size: kgmm(numberOf(run.correctionM)), deg: degrees(numberOf(run.correctionAngleM)) },
    balanceL: { size: kgmm(numberOf(run.correctionL)), deg: degrees(numberOf(run.correctionAngleL)) },
  };
  const armed = rows.reduce((sum, r) => sum + Math.abs(r.mrArm), 0), coupleBound = BOUND_SHARE * (armed + exact.couple.size);
  const boundM = coupleBound / gapMm, boundL = BOUND_SHARE * (kgmm(run.sumMassRadius) + exact.balanceM.size + exact.balanceL.size) + boundM;
  return {
    unitKgmm, unitKgmm2, forceScaleText: `10 units = ${String(10 * unitKgmm)} kg·mm`, coupleScaleText: `10 units = ${String(10 * unitKgmm2)} kg·mm²`,
    gapMm, rows, couple, force, coupleHeads, forceHeads, exact, bounds: { couple: coupleBound, balanceM: boundM, balanceL: boundL },
  };
}
/** The arrow of plane M in the force polygon, from the learner's own reading of m r (kg·mm) and its angle. */
export const balanceTarget = (c: Construction, sizeKgmm: number, angleDeg: number): TargetArrow => ({ number: 0, angleDeg, lengthU: sizeKgmm / c.unitKgmm });

/** The columns of the table the learner fills before drawing: the three worked out from the givens. */
export const TABLE_CELLS = [['arm', 'Arm (mm)', 0.5], ['mr', 'm r (kg·mm)', 0.05], ['mrArm', 'm r × arm (kg·mm²)', 5]] as const;
/**
 * The table step of SSOT 3.7: each typed cell by the answer rule of 3.6, and the sign of the arm exactly. `typed` holds one row of three
 * texts for each mass. Gives the first fault, or null.
 */
export function markTable(c: Construction, typed: readonly (readonly string[])[]): string | null {
  for (const [i, row] of c.rows.entries()) {
    for (const [k, [key, name, atol]] of TABLE_CELLS.entries()) {
      const text = (typed[i]?.[k] ?? '').trim().replace(/\u2212/g, '-').replace(',', '.'), value = Number(text), want = key === 'arm' ? row.armMm : row[key];
      const where = `Table, mass ${i + 1}, ${name}`;
      if (text === '') return `${where}: fill this cell.`;
      if (!Number.isFinite(value)) return `${where}: type a number only.`;
      if (key === 'arm' && Math.sign(value) !== Math.sign(row.armMm)) return `${where}: check the sign. It is the z of the mass minus the z of the reference plane.`;
      if (!derivedRight(value, want, atol)) return `${where}: check this value.`;
    }
  }
  return null;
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
/** Whether a drawn arrow is this target, within the geometry rule of SSOT 3.7. */
export const arrowFits = (s: Segment, t: TargetArrow): boolean =>
  Math.abs(lengthOf(s) - t.lengthU) <= near(lengthRoom(t.lengthU)) && angleApart(directionOf(s), t.angleDeg) <= near(ANGLE_ROOM_DEG);
const units = (u: number): string => fig(u, 1);
/** A given or a whole value without a trailing ".0". */
const plain = (s: string): string => s.replace(/\.0+$/, '');
const targetWords = (t: TargetArrow): string => `${plain(units(t.lengthU))} units at ${plain(fig(t.angleDeg, 1))}°`;
const nameOf = (polygon: Polygon, number: number): string =>
  number === 0 ? 'The M balance arrow' : `${polygon === 'couple' ? 'Couple' : 'Force'} arrow ${number}`;

/** The first hint rung: the arrow in plain words. */
export function arrowHint(c: Construction, polygon: Polygon, number: number): string {
  const target = (polygon === 'couple' ? c.couple : c.force).find((t) => t.number === number), row = c.rows[number - 1];
  if (!target || !row) throw new Error('D08 view: no such arrow');
  const head = `${nameOf(polygon, number)} is the ${massText(row.massKg)} mass:`;
  if (polygon === 'force') return `${head} ${plain(sig(row.mr))} kg·mm, so ${targetWords(target)}.`;
  const turned = row.armMm < 0 ? ', turned round' : '';
  return `${head} m r = ${plain(sig(row.mr))} kg·mm, arm ${fig(row.armMm, 0)} mm, so m r × arm = ${plain(sig(row.mrArm, 4))} kg·mm², ${targetWords(target)}${turned}.`;
}

export interface DrawingFault {
  /** The number of the mass, from 1, whose arrow is missing or wrong; 0 for the balance arrow, the closing side or the drawing as a whole. */
  readonly arrow: number;
  readonly message: string;
}
/**
 * Marks the stored geometry, never pixels: each arrow matches one target not yet matched, the first tail is at O and each later tail at the
 * head before, and the closing side joins O and the last head in the direction asked: 'total' from O (U_z), 'closing' back to O (a
 * balance). Null for `want` asks for no closing side. Gives the first fault, or null.
 */
export function markDrawing(c: Construction, polygon: Polygon, targets: readonly TargetArrow[], arrows: readonly Segment[], closing: Segment | null, want: 'total' | 'closing' | null): DrawingFault | null {
  const open = targets.map((_, i) => i), wrong: Segment[] = [];
  for (const drawnArrow of arrows) {
    const hit = open.find((i) => arrowFits(drawnArrow, targets[i]!));
    if (hit === undefined) wrong.push(drawnArrow);
    else open.splice(open.indexOf(hit), 1);
  }
  if (arrows.length > 1 && arrows.every((a) => apart(a.from, ORIGIN) <= JOINED_U))
    return { arrow: 0, message: 'Put each arrow’s tail on the head of the one before.' };
  if (open.length) {
    const t = targets[open[0]!]!, number = t.number, name = nameOf(polygon, number), drawnArrow = wrong[0];
    if (!drawnArrow) return { arrow: number, message: number ? arrowHint(c, polygon, number) : 'Add the M balance arrow to the force polygon before you close it.' };
    const d = directionOf(drawnArrow), long = Math.abs(lengthOf(drawnArrow) - t.lengthU) <= near(lengthRoom(t.lengthU)), row = c.rows[number - 1];
    if (polygon === 'couple' && row && long && angleApart(d, t.angleDeg + 180) <= near(ANGLE_ROOM_DEG)) return {
      arrow: number,
      message: row.armMm > 0 ? `Its arm is positive, so its arrow points along the mass, at ${plain(fig(t.angleDeg, 1))}°.` : `Its arm is negative, so its arrow is turned round, to ${plain(fig(t.angleDeg, 1))}°.`,
    };
    if (long && angleApart(d, -t.angleDeg) <= near(ANGLE_ROOM_DEG)) return { arrow: number, message: `${plain(fig(t.angleDeg, 1))}° is measured counter-clockwise from the 0° line; ${fig(d, 0)}° is measured the other way.` };
    return { arrow: number, message: `${name} should be ${targetWords(t)}; yours is ${units(lengthOf(drawnArrow))} units at ${units(d)}°.` };
  }
  if (wrong.length) return { arrow: 0, message: 'There is one arrow too many: draw one arrow for each mass that needs one.' };
  let head: Point = ORIGIN;
  for (const drawnArrow of arrows) {
    if (apart(drawnArrow.from, head) > JOINED_U) return { arrow: 0, message: 'Put each arrow’s tail on the head of the one before.' };
    head = drawnArrow.to;
  }
  if (want === null) return null;
  const [from, to]: [Point, Point] = want === 'total' ? [ORIGIN, head] : [head, ORIGIN];
  if (!closing || apart(closing.from, from) > JOINED_U || apart(closing.to, to) > JOINED_U)
    return { arrow: 0, message: want === 'total' ? 'Draw the side from the start to the last head.' : 'Draw the closing side from the last head back to the start.' };
  return null;
}

/** What the learner's side of the couple polygon reads: U_z in kg·mm², its direction, and its length in units. */
export const coupleReading = (c: Construction, side: Segment): Reading & { readonly units: number } =>
  ({ size: lengthOf(side) * c.unitKgmm2, deg: directionOf(side), units: lengthOf(side) });
/** The M balance arrow that such a reading gives: its m r is U_z over the distance from L to M, along U_z's closing side. */
export const balanceFromCouple = (c: Construction, couple: Reading): Reading => ({ size: couple.size / c.gapMm, deg: couple.deg });
/** What the learner's closing side of the force polygon reads: the L balance m r in kg·mm and its direction. */
export const forceReading = (c: Construction, side: Segment): Reading => ({ size: lengthOf(side) * c.unitKgmm, deg: directionOf(side) });
/** The mass in kg that an m r in kg·mm asks for at a radius in metres. */
export const massForRadius = (sizeKgmm: number, radiusM: number): number => sizeKgmm / radiusM / 1000;
/**
 * The primary reading rule of SSOT 3.7: a reading passes within ±1 % or ±0.5 units of the side the learner drew. Gives that room in the
 * value's own unit, where `perUnit` is the value of one drawing unit.
 */
export const readingRoom = (units: number, perUnit: number): number => lengthRoom(units) * perUnit;
/** The outer bound: a value, as a vector, within `bound` of the exact one. */
export function markBound(size: number, angleDeg: number, exact: Reading, bound: number): string | null {
  const miss = Math.hypot(size * Math.cos(radians(angleDeg)) - exact.size * Math.cos(radians(exact.deg)), size * Math.sin(radians(angleDeg)) - exact.size * Math.sin(radians(exact.deg)));
  return miss <= near(bound) ? null : 'Your reading is not close enough to the polygon of these masses. Check each arrow and measure the closing side again.';
}
/** A quantity worked out from the learner's own reading, checked by the answer rule of the lesson (SSOT 3.6): atol plus 0.5 %. */
export const derivedRight = (typed: number, fromOwnReading: number, atol: number): boolean => Math.abs(typed - fromOwnReading) <= atol + 0.005 * Math.abs(fromOwnReading) + 1e-12;

/** Said under the drawing while the Arrow tool is chosen: a drag is coarse on a narrow screen (topic SSOT 5.5). */
export const DRAG_NOTE = 'Dragging places an arrow only roughly. To set it exactly, correct its direction and length in the list of drawn arrows below.';
