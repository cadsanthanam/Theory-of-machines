// V04 view: turns the model's SI results into rev/min, millimetres and newtons for the drawings, rounds them to three significant figures
// and words the sentences of the Experiment. Every quantity of the mounts comes from model.ts; this file scales, places, rounds and words.
import type { PlotArea, PlotPoint } from '../../src/shared/charts/LinePlot';
import type { Outcome } from '../../src/shared/scientific-run';
import { CROSSOVER_RATIO, PRESET_BASE, PRESET_DESIGN, PRESET_FORCE, evaluate, makeSnapshot, query, solve, transmissibilityCurve } from './model';
import type { BaseParameters, CurvePoint, DesignOutput, ForceParameters, IsolationOutput, IsolationParameters, IsolationQuery } from './model';

export const ok = <T>(r: Outcome<T>): T => {
  if (r.status !== 'valid') throw new Error('V04: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data;
};
export const toRad = (rpm: number): number => (rpm * 2 * Math.PI) / 60;
export const toRpm = (radPerS: number): number => (radPerS * 60) / (2 * Math.PI);

/** Three significant figures, with a true minus sign and never "−0". From 1000 upward the whole number is rounded to three figures. */
export function sig(x: number): string {
  if (!Number.isFinite(x) || Math.abs(x) < 1e-9) return '0';
  const digits = 2 - Math.floor(Math.log10(Math.abs(x)) + 1e-9), a = Math.abs(x);
  const s = digits >= 0 ? a.toFixed(digits) : String(Math.round(a / 10 ** -digits) * 10 ** -digits);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
/** A rounded number with a true minus sign. */
export function fig(x: number, decimals: number): string {
  const s = Math.abs(x).toFixed(decimals);
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s;
}
/** A force in a sentence or a table: three figures, and from 1000 N the nearest 10 N with "about". */
export const newtons = (x: number): string => (x >= 1000 ? `about ${Math.round(x / 10) * 10} N` : `${sig(x)} N`);

/** The machine of the Experiment: 100 kg on 40 kN/m and 400 N·s/m, shaken by 200 N, running at 600 rev/min. */
export const RIG: ForceParameters = PRESET_FORCE;
/** The instrument on a moving bench: 2 kg on 800 N/m and 16 N·s/m, the bench moving 2 mm. */
export const INSTRUMENT: BaseParameters = PRESET_BASE;
export const machine = (patch: Partial<ForceParameters> = {}): ForceParameters => ({ ...RIG, ...patch });
export const instrument = (patch: Partial<BaseParameters> = {}): BaseParameters => ({ ...INSTRUMENT, ...patch });
export const atRpm = (rpm: number, patch: Partial<ForceParameters> = {}): ForceParameters => machine({ ...patch, speedRadPerS: toRad(rpm) });

export const solved = (p: IsolationParameters): IsolationOutput => ok(solve(makeSnapshot({ ...p })));
export const at = (p: IsolationParameters, timeS: number): IsolationQuery => ok(query({ input: makeSnapshot({ ...p }) }, timeS));
export const periodOf = (p: IsolationParameters): number => (2 * Math.PI) / p.speedRadPerS;
/** The mounts and mass of a case, at rest: the natural frequency does not depend on the speed. */
export const naturalRpm = toRpm(solved(RIG).naturalFrequencyRadPerS);
export const crossoverRpm = CROSSOVER_RATIO * naturalRpm;
export const weightN = solved(RIG).weightN;

export const SPEED_MAX_RPM = 760, SPEED_STEP_RPM = 10, SWEPT_PAST_RPM = 600;
export const LIGHT_C = 400, HEAVY_C = 2000;
export const DAMPERS = [{ id: 'light', label: 'Light damper (400 N·s/m)', c: LIGHT_C }, { id: 'heavy', label: 'Heavy damper (2000 N·s/m)', c: HEAVY_C }] as const;
export const RUN_SPEEDS = [{ id: 'resonance', label: '191 rev/min (resonance)', speedRadPerS: solved(RIG).naturalFrequencyRadPerS }, { id: 'running', label: '600 rev/min', speedRadPerS: RIG.speedRadPerS }] as const;
export const MOUNTS = [
  { id: 'stiff', label: 'Stiff (160 kN/m)', name: 'stiff', k: 160_000 },
  { id: 'medium', label: 'Medium (40 kN/m)', name: 'medium', k: 40_000 },
  { id: 'soft', label: 'Soft (25 kN/m)', name: 'soft', k: 25_000 },
] as const;
export const TARGET_FLOOR_N = 20;
export const BENCH_SPEEDS = [10, 20, 50] as const;
export const RATES = [10, 40, 1] as const;
export type Rate = (typeof RATES)[number];
export const rateText = (r: Rate): string => (r === 1 ? 'Real speed' : `Slowed ${r} times`);

/** The curves of a rig against frequency ratio, on the model's grid. */
export function curvePoints(p: { massKg: number; stiffnessNPerM: number; dampingNsPerM: number }): readonly CurvePoint[] {
  return ok(transmissibilityCurve({ massKg: p.massKg, stiffnessNPerM: p.stiffnessNPerM, dampingNsPerM: p.dampingNsPerM })).points;
}
export const ratioLine = (points: readonly CurvePoint[], key: 'transmissibility' | 'stretchRatio' = 'transmissibility'): (PlotPoint | null)[] =>
  points.map((p) => (p[key] === null ? null : [p.ratio, p[key]!]));
/** The corner of a plot where the floor feels less than the shaking force: beyond the crossover and under 1. */
export const isolationArea = (from: number, to: number): PlotArea => ({ points: [[from, 0], [to, 0]], level: 1, below: 'Isolation: less than the shaking force' });

/** The learner's own points: the share for each speed visited, with gaps elsewhere, against the speed in rev/min. */
export function visitedCurve(visited: ReadonlySet<number>): (PlotPoint | null)[] {
  return Array.from({ length: SPEED_MAX_RPM / SPEED_STEP_RPM + 1 }, (_, i) => {
    const rpm = i * SPEED_STEP_RPM;
    return rpm > 0 && visited.has(rpm) ? [rpm, solved(atRpm(rpm)).transmissibility!] : null;
  });
}
/** The visited speed with the largest floor force; null before any. */
export function largestVisited(visited: ReadonlySet<number>): { rpm: number; forceN: number; share: number } | null {
  let best: { rpm: number; forceN: number; share: number } | null = null;
  for (const rpm of [...visited].sort((a, b) => a - b)) {
    if (rpm <= 0) continue;
    const s = solved(atRpm(rpm));
    if (!best || s.floorForceAmplitudeN! > best.forceN) best = { rpm, forceN: s.floorForceAmplitudeN!, share: s.transmissibility! };
  }
  return best;
}

export const NOT_RUNNING = 'The machine is not running yet: raise the speed.';
/** Under More in place of what would answer the guess, until the learner has guessed or tried it. */
export const MORE_WAITS = 'What is under More here appears once you have made your guess or tried it yourself.';
/** How far the weight squeezes the mounts against the isolation at 600 rev/min, for stiffnesses from stiff to very soft with the rig's damper: the three mounts lie on this line. */
export function sinkCurve(): PlotPoint[] {
  return Array.from({ length: 121 }, (_, i) => solved(machine({ stiffnessNPerM: 160_000 * (10_000 / 160_000) ** (i / 120) })))
    .filter((s) => s.isolationPercent !== undefined && s.staticDeflectionM <= 0.05).map((s) => [s.isolationPercent!, 1000 * s.staticDeflectionM]);
}
export const mountPoints = (): PlotPoint[] => MOUNTS.map((m): PlotPoint => { const s = solved(machine({ stiffnessNPerM: m.k })); return [s.isolationPercent!, 1000 * s.staticDeflectionM]; });
const percent = (s: IsolationOutput) => fig(s.isolationPercent!, 0);
/** The sentence of SSOT 2.5 for a shaken machine: what the floor feels, or that the mounts make it worse. */
export function floorSentence(p: ForceParameters): string {
  const s = solved(p);
  if (s.region === 'isolating') return `The floor feels ${newtons(s.floorForceAmplitudeN!)} of the machine's ${sig(p.forceAmplitudeN)} N shaking force: isolation of ${percent(s)} %.`;
  if (s.region === 'crossover') return s.notApplicable.isolationPercent!;
  return `The mounts make it worse: the floor feels ${newtons(s.floorForceAmplitudeN!)}, ${sig(s.transmissibility!)} times the shaking force.`;
}
/** The short sentence of the second activity. */
export function damperSentence(p: ForceParameters): string {
  const s = solved(p), force = newtons(s.floorForceAmplitudeN!);
  if (s.region === 'isolating') return `${force[0]!.toUpperCase() + force.slice(1)}, isolation of ${percent(s)} %.`;
  return `${force[0]!.toUpperCase() + force.slice(1)}, ${sig(s.transmissibility!)} times${p.dampingNsPerM === LIGHT_C ? ' the shaking force' : ''}.`;
}
const floorN = (c: number, speedRadPerS: number) => newtons(solved(machine({ dampingNsPerM: c, speedRadPerS })).floorForceAmplitudeN!);
export function compareSentence(): string {
  const [low, high] = RUN_SPEEDS.map((s) => s.speedRadPerS) as [number, number];
  return `The heavier damper cuts the force at ${fig(toRpm(low), 0)} rev/min from ${floorN(LIGHT_C, low)} to ${floorN(HEAVY_C, low)}, and raises it at ${fig(toRpm(high), 0)} rev/min from ${floorN(LIGHT_C, high)} to ${floorN(HEAVY_C, high)}.`;
}
export function mountSentence(k: number): string {
  const s = solved(machine({ stiffnessNPerM: k })), force = newtons(s.floorForceAmplitudeN!);
  if (k === MOUNTS[0].k) return `These mounts pass ${force}: the machine runs too close to their own frequency, ${fig(toRpm(s.naturalFrequencyRadPerS), 0)} rev/min.`;
  if (s.floorForceAmplitudeN! > TARGET_FLOOR_N) return `These mounts pass ${force}, not yet under ${TARGET_FLOOR_N} N.`;
  return `The soft mounts pass ${force}, and the weight of the machine squeezes them ${sig(1000 * s.staticDeflectionM)} mm.`;
}
export function benchSentence(w: number): string {
  const p = instrument({ speedRadPerS: w }), s = solved(p), x = sig(1000 * s.instrumentSwingM!), z = sig(1000 * s.mountStretchM!), y = sig(1000 * p.baseAmplitudeM).replace(/\.00$/, '');
  if (s.frequencyRatio < 1) return `Shaken slowly, the instrument moves ${x} mm, a little more than the bench, and the mounts stretch only ${z} mm.`;
  if (s.frequencyRatio < CROSSOVER_RATIO) return `At its natural frequency the instrument moves ${x} mm, ${sig(s.absoluteMotionRatio!)} times the bench, and the mounts stretch ${z} mm.`;
  return `The instrument moves only ${x} mm while the bench moves ${y} mm, but the mounts stretch ${z} mm.`;
}
/** Text for a reader who cannot see the machine: the speed, the two forces and where the machine is at this instant. */
export function machineText(p: ForceParameters, timeS: number): string {
  const q = at(p, timeS), mm = 1000 * q.displacement!;
  const way = (f: number) => (Math.abs(f) < 0.05 ? 'none' : `${sig(Math.abs(f))} N ${f > 0 ? 'upward' : 'downward'}`);
  return `Running at ${fig(toRpm(p.speedRadPerS), 0)} rev/min. Shaking force ${way(q.force!)}; force on the floor ${way(q.floorForce!)}; machine ${Math.abs(mm) < 0.0005 ? 'at its rest position' : `${sig(Math.abs(mm))} mm ${mm > 0 ? 'above' : 'below'} its rest position`}.`;
}
export const restText = 'The machine at rest on its mounts. No force is acting.';

export function peakSentence(): string {
  const s = solved(RIG);
  return `The true largest floor force is ${newtons(s.largestFloorForceAmplitudeN!)} at ${fig(toRpm(s.largestTransmissibilitySpeedRadPerS!), 0)} rev/min; resonance is at ${fig(naturalRpm, 0)} rev/min.`;
}
export const beginSentence = (): string => `Isolation begins above ${sig(crossoverRpm)} rev/min.`;
export function partsSentence(): string {
  const [a, b] = [LIGHT_C, HEAVY_C].map((c) => solved(machine({ dampingNsPerM: c })));
  return `At 600 rev/min the springs and the dampers pass ${sig(a!.springPartN!)} N and ${sig(a!.damperPartN!)} N with the light damper, and ${sig(b!.springPartN!)} N and ${sig(b!.damperPartN!)} N with the heavy one. The floor force lags the shaking force by ${fig(a!.floorForceLagDeg!, 1)}° (light) and ${fig(b!.floorForceLagDeg!, 1)}° (heavy).`;
}
/** The exact design with damping against the quick rule, for the design of worked example 3. */
export const designFor = (zeta: number): DesignOutput => ok(evaluate({ ...PRESET_DESIGN, designDampingRatio: zeta }));
export function quickRuleSentence(): string {
  return `For one tenth of the force the quick rule r = √(1 + 1/TR) gives r = ${sig(designFor(0).requiredRatio)}. With ζ = 0.05 the exact ratio is ${sig(designFor(0.05).requiredRatio)}: a little damping asks for slightly softer mounts.`;
}

/** One row of the speed table. */
export function speedRow(rpm: number): string[] {
  const s = solved(atRpm(rpm)), what = s.region === 'isolating' ? `isolation ${percent(s)} %` : s.region === 'crossover' ? 'no change' : s.transmissibility! < 1.01 ? 'make it very slightly worse' : 'make it worse';
  return [rpm === naturalRpm ? `${fig(rpm, 0)} (natural speed)` : rpm === crossoverRpm ? `${fig(rpm, 1)} (1.41 times natural)` : fig(rpm, 0), sig(s.frequencyRatio), sig(s.transmissibility!), newtons(s.floorForceAmplitudeN!), `${sig(1000 * s.machineSwingM!)} mm`, what];
}
export const speedColumns = ['Speed (rev/min)', 'r', 'TR', 'Floor force', 'Machine swing', 'What the mounts do'];
/** The values behind the logarithmic view, over its whole range: the table above stops short of four times the natural frequency. */
export const LOG_RATIOS: readonly number[] = [0.1, 0.2, 0.5, 1, CROSSOVER_RATIO, 2, 5, 10];
export const logColumns = (heavy: boolean): string[] => ['r', 'Speed (rev/min)', 'TR, light damper', ...(heavy ? ['TR, heavy damper'] : [])];
export const logRows = (heavy: boolean): string[][] => LOG_RATIOS.map((r) => {
  const rpm = r * naturalRpm, share = (c: number) => sig(solved(atRpm(rpm, { dampingNsPerM: c })).transmissibility!);
  return [r === CROSSOVER_RATIO ? '1.41 (√2)' : String(r), fig(rpm, 0), share(LIGHT_C), ...(heavy ? [share(HEAVY_C)] : [])];
});
export const TABLE_RPM: readonly number[] = [180, 190, naturalRpm, 200, 270, crossoverRpm, 280, 600, 760];
export function benchRow(w: number): string[] {
  const s = solved(instrument({ speedRadPerS: w }));
  return [`${w} rad/s (${sig(w / (2 * Math.PI))} Hz)`, sig(s.frequencyRatio).replace(/\.?0+$/, ''), sig(s.absoluteMotionRatio!), `${sig(1000 * s.instrumentSwingM!)} mm`, sig(s.stretchRatio!), `${sig(1000 * s.mountStretchM!)} mm`];
}
export const benchColumns = ['Bench speed', 'r', 'X/Y', 'Instrument moves', 'Z/Y', 'Mounts stretch'];
export function mountRow(m: (typeof MOUNTS)[number]): string[] {
  const s = solved(machine({ stiffnessNPerM: m.k }));
  return [m.label, `${sig(s.naturalFrequencyRadPerS)} (${fig(toRpm(s.naturalFrequencyRadPerS), 0)} rev/min)`, sig(s.dampingRatio), sig(s.frequencyRatio), sig(s.transmissibility!),
    newtons(s.floorForceAmplitudeN!), `${fig(s.isolationPercent!, 0)} %`, `${sig(1000 * s.staticDeflectionM)} mm`];
}
export const mountColumns = ['Mounts', 'ωn (rad/s)', 'ζ', 'r', 'TR', 'Floor force', 'Isolation', 'Squeezed by the weight'];

/** A worked example on the stage: the choices it offers and the case each choice makes. */
export interface LabCase {
  readonly of: string;
  readonly groups: readonly { readonly legend: string; readonly options: readonly string[] }[];
  readonly at: (picks: readonly number[]) => IsolationParameters;
  /** What the drawing assumes that the problem does not give. */
  readonly note?: string;
  readonly showSink?: boolean;
}
/** What is said once the case of a worked example has been watched. */
export function caseSentence(p: IsolationParameters): string {
  if (p.variant === 'base') return benchSentence(p.speedRadPerS);
  const s = solved(p);
  return `TR = ${sig(s.transmissibility!)}: the floor feels ${newtons(s.floorForceAmplitudeN!)} of the ${sig(p.forceAmplitudeN)} N shaking force, and the machine swings ${sig(1000 * s.machineSwingM!)} mm.`;
}

/** One cycle of a case at 200 equal steps, both ends included. */
export function cycle(p: IsolationParameters, n = 200): IsolationQuery[] {
  const end = periodOf(p);
  return Array.from({ length: n + 1 }, (_, i) => at(p, (end * i) / n));
}
export type Trace = 'force' | 'floorForce' | 'springForce' | 'damperForce' | 'displacement' | 'baseDisplacement' | 'stretch';
export const traceOf = (all: readonly IsolationQuery[], key: Trace): PlotPoint[] => {
  const scale = key === 'displacement' || key === 'baseDisplacement' || key === 'stretch' ? 1000 : 1;
  return all.map((q) => [q.timeS, scale * q[key]!]);
};
