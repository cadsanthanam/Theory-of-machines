// D05 view: the cases of the three activities, their sentences, and the data the drawings and plots need. Every work, torque, power and
// angle comes from model.ts; this file only picks, converts units, rounds and words.
import { CYCLE_SPAN_RAD, STROKE_NAMES, d05Flywheel, d05Query, d05Run, powerFromWork } from './model';
import type { D05Flywheel, D05Params, D05Run, StrokeName, StrokeShape } from './model';
import type { Outcome } from '../../src/shared/scientific-run';

export const radPerS = (rpm: number): number => (rpm * Math.PI) / 30;
export const rpmOf = (radS: number): number => (radS * 30) / Math.PI;
export const degOf = (rad: number): number => (rad * 180) / Math.PI;
/** A true minus sign. */
export const signed = (x: number, text: string): string => (x < 0 ? '−' : '') + text;
/** Four significant figures, for computed figures. */
export function fig4(x: number): string {
  if (x === 0) return '0';
  const r = Number(Math.abs(x).toPrecision(4)), digits = Math.max(0, 3 - Math.floor(Math.log10(r)));
  return signed(x, r.toFixed(digits));
}
/** Given works, powers and net works, to the nearest whole unit. */
export const whole = (x: number): string => signed(x, String(Math.round(Math.abs(x))));
export function dataOf<T>(r: Outcome<T>): T {
  if (r.status !== 'valid') throw new Error('D05 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as T;
}

export const PRESET_WORKS = [-30, -220, 1050, -50] as const;
export const PRESET_RPM = 1500;
export const BAND = 0.04;
/** The engine rig of the reading: the crank of the "steady load through the real crank" shape. */
export const CRANK_SHAPE: StrokeShape = { kind: 'steady-load-through-crank', crankRadiusM: 0.04, rodLengthM: 0.14 };
/** The Experiment's controls (topic SSOT 2.2). */
export const CONTROLS = {
  angleDeg: { min: 0, max: 720, step: 1, preset: 0 }, expansionJ: { min: 0, max: 2000, step: 50, preset: 1050 },
  compressionJ: { min: -500, max: 0, step: 10, preset: -220 }, rpm: { min: 600, max: 3000, step: 100, preset: PRESET_RPM },
} as const;

export const params = (works: readonly number[] = PRESET_WORKS, rpm: number = PRESET_RPM, shape: StrokeShape = { kind: 'triangle' }): D05Params =>
  ({ strokeWorksJ: [...works], shape, crankSpeedRadS: radPerS(rpm) });
export const runOf = (p: D05Params): D05Run => dataOf(d05Run(p));
export const withStroke = (works: readonly number[], k: number, value: number): number[] => works.map((w, i) => (i === k ? value : w));
export const flywheelOf = (run: D05Run, coefficient: number = BAND): D05Flywheel => dataOf(d05Flywheel(run, coefficient));

const LABELS: Record<StrokeName, string> = { suction: 'Suction', compression: 'Compression', expansion: 'Expansion', exhaust: 'Exhaust' };
export const strokeLabel = (name: StrokeName): string => LABELS[name];
export interface StrokeRow { name: StrokeName; label: string; fromDeg: number; toDeg: number; workJ: number; towardShaft: boolean; drives: boolean; peakNm: number; peakDeg: number }
export const strokeRows = (run: D05Run): StrokeRow[] => run.strokes.map((s, k) => ({
  name: s.name, label: LABELS[s.name], fromDeg: degOf(s.fromRad), toDeg: degOf(s.toRad), workJ: s.workJ, towardShaft: k % 2 === 0, drives: s.workJ > 0,
  peakNm: run.strokePeakTorquesNm[k]!, peakDeg: degOf(run.strokePeakAnglesRad[k]!),
}));

/** The torque and stored energy where the cursor is. */
export function cursorAt(run: D05Run, angleDeg: number) {
  return dataOf(d05Query(run, (angleDeg * Math.PI) / 180));
}
export const cursorSentence = (run: D05Run, angleDeg: number): string => {
  const at = cursorAt(run, angleDeg);
  return `At ${Math.round(angleDeg)}°, in ${at.strokeName}, the torque on the crank is ${fig4(at.torqueNm)} N·m.`;
};
/** The points of a plot over the whole cycle, at whole degrees. */
export function curve(run: D05Run, stepDeg = 2): { deg: number; torqueNm: number; energyJ: number }[] {
  const points = [];
  for (let deg = 0; deg <= degOf(CYCLE_SPAN_RAD) + 1e-9; deg += stepDeg) {
    const at = cursorAt(run, Math.min(deg, 720 - 1e-9));
    points.push({ deg, torqueNm: at.torqueNm, energyJ: at.storedEnergyJ });
  }
  return points;
}

// ── Activity 1 ───────────────────────────────────────────────────────────────────────────────────────────────────────
export const strokesVisited = (angles: readonly number[]): boolean => new Set(angles.map((a) => Math.min(3, Math.floor((a % 720) / 180)))).size === STROKE_NAMES.length;
export function strokeSentence(run: D05Run): string {
  const w = run.strokes.map((s) => s.workJ), back = [w[0]!, w[1]!, w[3]!].map((x) => whole(Math.abs(x))), peak = run.strokePeakTorquesNm[2]!;
  const how = run.meanTorqueNm < peak / 10 ? 'less than a tenth of' : 'against';
  return `Only the expansion stroke drives the crank: +${whole(w[2]!)} J. Suction, compression and exhaust take back ${back[0]}, ${back[1]} and ${back[2]} J. That leaves ${whole(run.netWorkPerCycleJ)} J per cycle, so the mean torque is ${whole(run.netWorkPerCycleJ)} ÷ 4π = ${fig4(run.meanTorqueNm)} N·m, ${how} the ${fig4(peak)} N·m peak.`;
}

// ── Activity 2 ───────────────────────────────────────────────────────────────────────────────────────────────────────
export const PREDICTION_RPM = PRESET_RPM;
/** The right power, and the one found by counting a cycle in every turn. */
export function powerChoices(run: D05Run): { right: number; everyTurn: number } {
  return { right: run.powerW, everyTurn: powerFromWork(run.netWorkPerCycleJ, 2 * run.params.crankSpeedRadS) };
}
export function powerSentence(rpm: number): string {
  const run = runOf(params(PRESET_WORKS, rpm)), { everyTurn } = powerChoices(run);
  const text = `At ${rpm} rev/min the engine makes ${whole(run.cyclesPerSecond * 60)} cycles a minute, ${fig4(run.cyclesPerSecond).replace(/\.?0+$/, '')} a second, because each cycle takes two turns. So the power is ${whole(run.netWorkPerCycleJ)} × ${fig4(run.cyclesPerSecond).replace(/\.?0+$/, '')} = ${whole(run.powerW)} W, not ${whole(everyTurn)} W.`;
  if (rpm !== PRESET_RPM) return text;
  return `${text} At ${2 * rpm} rev/min it is ${whole(runOf(params(PRESET_WORKS, 2 * rpm)).powerW)} W, with the same work per cycle and the same fluctuation of energy.`;
}

// ── Activity 3 ───────────────────────────────────────────────────────────────────────────────────────────────────────
const swing = (run: D05Run): number => run.energy.fluctuationOfEnergyJ.valueSI!;
export function extremes(run: D05Run) {
  const { energyMin: lo, energyMax: hi } = run.energy;
  if (!('angleRad' in lo) || !('angleRad' in hi)) return null;
  return { lowest: { deg: degOf(lo.angleRad), energyJ: lo.valueJ }, highest: { deg: degOf(hi.angleRad), energyJ: hi.valueJ }, swingJ: swing(run) };
}
export function energySentence(run: D05Run): string {
  const e = extremes(run);
  if (run.cycleState !== 'driving') return stateSentence(run)!;
  if (!e) return 'The stored energy does not change.';
  const start = e.lowest.deg >= 360 && e.lowest.deg < 390 ? ', just after the working stroke starts,' : '';
  const end = e.highest.deg > 510 && e.highest.deg <= 540 ? ', just before it ends' : '';
  return `The energy is lowest at ${e.lowest.deg.toFixed(1)}°${start} and highest at ${e.highest.deg.toFixed(1)}°${end}: a swing of ${fig4(swing(run))} J, ${fig4(run.coefficientOfFluctuationOfEnergy.valueSI!)} times the work per cycle.`;
}
export function changedSentence(k: 1 | 2, value: number): string {
  const run = runOf(params(withStroke(PRESET_WORKS, k, value)));
  if (run.cycleState !== 'driving') return stateSentence(run)!;
  const before = swing(runOf(params())), moved = swing(run) > before ? 'grows' : 'falls';
  return `With ${STROKE_NAMES[k]} at ${k === 2 ? '+' : ''}${whole(value)} J the work is ${whole(run.netWorkPerCycleJ)} J (${whole(run.powerW)} W) and the swing ${moved} to ${fig4(swing(run))} J.`;
}
export function flywheelSentence(run: D05Run): string {
  if (swing(run) === 0) return 'No flywheel is needed: the stored energy does not change.';
  return `To keep this engine within ${whole(BAND * 100)} % in total at ${whole(rpmOf(run.params.crankSpeedRadS))} rev/min the flywheel needs ${fig4(flywheelOf(run).inertiaKgM2)} kg·m².`;
}
/** The model's sentence for a cycle that does not pay, or null. */
export function stateSentence(run: D05Run): string | null {
  return d05Run(run.params).diagnostics.find((d) => d.code === 'D05.net-work-not-positive')?.message ?? null;
}
export const coefficientText = (run: D05Run): string =>
  run.coefficientOfFluctuationOfEnergy.status === 'valid' ? fig4(run.coefficientOfFluctuationOfEnergy.valueSI!) : run.coefficientOfFluctuationOfEnergy.reason!;
/** Activity 3 is explored once the curve is shown and one stroke has been changed. */
export const flywheelExplored = (shown: boolean, works: readonly number[]): boolean => shown && works.some((w, k) => w !== PRESET_WORKS[k]);

export function description(run: D05Run): string {
  const rows = strokeRows(run).map((r) => `${r.name} ${whole(r.workJ)} J`).join(', ');
  return `Torque on the crank over two turns. Stroke works: ${rows}. Net work ${whole(run.netWorkPerCycleJ)} J; mean torque ${fig4(run.meanTorqueNm)} N·m.`;
}
