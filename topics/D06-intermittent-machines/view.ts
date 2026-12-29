// D06 view: display units, rounding, labels, plot and drawing geometry. It computes no physics: every speed, energy, angle and time comes
// from model.ts (and, for the stored energy of the built curve, from D02's model). The press drawing is a picture of the flywheel angle only,
// with no claim about a real press's kinematics.
import { decimalsOf, niceStep } from '../../src/shared/charts/ticks';
import { DEG, RPM } from '../../src/shared/learning/authoring';
import { parseNumber } from '../../src/shared/learning/grade';
import type { Numeric, Outcome } from '../../src/shared/scientific-run';
import { d02Query, d02Run } from '../D02-turning-moment-energy/model';
import type { D02CurveRun, D02Query, PolylineCurve } from '../D02-turning-moment-energy/model';
import { inertiaFor } from '../D03-flywheel-sizing-speed/model';
import type { D03Query } from '../D03-flywheel-sizing-speed/model';
import { D06_PRESET, d06AtTime, d06During, d06Query, d06Run, d06Slowdown } from './model';
import type { D06Params, D06Run, PunchOperation } from './model';

export type Activity = 1 | 2 | 3;

/** The Experiment's controls in display units. The stroke and the flywheel turns per hole are fixed (SSOT 2.2). */
export interface Settings {
  readonly thicknessMm: number;
  readonly inertiaKgM2: number;
  readonly holeMm: number;
  readonly strengthMPa: number;
  readonly holesPerMinute: number;
  /** The rating of a steady-torque motor; null is the motor that is just big enough. */
  readonly motorW: number | null;
}
const PUNCH = D06_PRESET.operation as PunchOperation;
const TURNS_PER_HOLE = D06_PRESET.flywheelTurnsPerCycle!;
const BASE: Settings = { thicknessMm: 12, inertiaKgM2: 16, holeMm: 20, strengthMPa: 300, holesPerMinute: 30, motorW: null };
export const PRESETS: Readonly<Record<Activity, Settings>> = { 1: BASE, 2: BASE, 3: BASE };

export const paramsOf = (s: Settings): D06Params => ({
  operation: { kind: 'punch', holeDiameterM: s.holeMm / 1000, plateThicknessM: s.thicknessMm / 1000, shearStrengthPa: s.strengthMPa * 1e6, strokeM: PUNCH.strokeM },
  pulseShape: 'rectangle', cycleTimeS: 60 / s.holesPerMinute, flywheelTurnsPerCycle: TURNS_PER_HOLE,
  motor: s.motorW === null ? { kind: 'balanced' } : { kind: 'steady-torque', powerW: s.motorW },
  inertiaKgM2: s.inertiaKgM2, speed: { kind: 'from-rate' },
});

// ---- The stall case of the written pages and of the third activity: the speed stated before the punch.
export const STALL_SPEED_REV_MIN = 270;
/** The flywheel that keeps the preset press within 10 % in total at the stall case's speed. */
export const tenPercentInertia = (): number =>
  (inertiaFor(solved(D06_PRESET).flywheelEnergyJ, STALL_SPEED_REV_MIN * RPM, 0.1).data as { inertiaKgM2: number }).inertiaKgM2;
// The too-light flywheel of the stall case is stated as data: 0.15 of that one.
export const stallInertia = (): number => 0.15 * tenPercentInertia();
export const stallParams = (): D06Params => ({ ...D06_PRESET, inertiaKgM2: stallInertia(), speed: { kind: 'before-operation', speedRadS: STALL_SPEED_REV_MIN * RPM } });
export const WEAK_MOTOR_W = 500;
export const STRONG_MOTOR_W = 1000;

// ---- Solving, once per case.
let last: { key: string; run: Outcome<D06Run> } | null = null;
export function solve(p: D06Params): Outcome<D06Run> {
  const key = JSON.stringify(p);
  if (last?.key !== key) last = { key, run: d06Run(p) };
  return last.run;
}
/** A case that the model solves; anything else is a mistake of this page. */
export function solved(p: D06Params): D06Run {
  const r = solve(p);
  if (r.status !== 'valid' && r.status !== 'event-limited') throw new Error('D06 view: ' + (r.diagnostics[0]?.message ?? r.status));
  return r.data as D06Run;
}

// ---- Rounding.
const minus = (s: string) => s.replace(/^-/, '−');
export const fig = (x: number, places: number): string => minus((Math.abs(x) < 0.5 * 10 ** -places ? 0 : x).toFixed(places));
/** Four significant figures, without exponent. */
export function sig(x: number): string {
  if (x === 0 || !Number.isFinite(x)) return '0';
  const places = 3 - Math.floor(Math.log10(Math.abs(x)));
  const scale = 10 ** places;
  return minus((Math.round(x * scale) / scale).toFixed(Math.max(0, places)));
}
/** The decimal places that print a value to `digits` significant figures, without trailing zeros. */
export function decimalsFor(x: number, digits = 4): number {
  if (x === 0 || !Number.isFinite(x)) return 0;
  let places = Math.max(0, digits - 1 - Math.floor(Math.log10(Math.abs(x))));
  const shown = Number(x.toFixed(places));
  while (places > 0 && Number(shown.toFixed(places - 1)) === shown) places--;
  return places;
}
export const rpm = (radS: number): number => radS / RPM;
const numberOf = (n: Numeric): number | null => (n.status === 'valid' ? n.valueSI : null);
const need = (n: Numeric): number => {
  if (n.status !== 'valid') throw new Error('D06 view: ' + n.reason);
  return n.valueSI;
};

// ---- Readouts.
export interface Readout { readonly id: string; readonly label: string; readonly value: string; readonly unit: string; readonly reason?: string; /** The same quantity in a second unit, printed beside it. */ readonly also?: string }
const readout = (id: string, label: string, unit: string, n: Numeric | number | undefined, convert: (x: number) => number = (x) => x): Readout => {
  if (n === undefined) return { id, label, unit, value: '—' };
  if (typeof n === 'number') return { id, label, unit, value: sig(convert(n)) };
  return n.status === 'valid' ? { id, label, unit, value: sig(convert(n.valueSI)) } : { id, label, unit, value: '—', reason: n.reason };
};
/** A speed, in rev/min and rad/s side by side (topic SSOT 1.3). */
const speedReadout = (id: string, label: string, n: Numeric | undefined): Readout => {
  const r = readout(id, label, 'rev/min', n, rpm);
  return n?.status === 'valid' ? { ...r, also: `${sig(n.valueSI)} rad/s` } : r;
};
/** The four numbers under the plots. A motor too small has the first two only, and no flywheel share or speeds. */
export function readouts(p: D06Params): Readout[] {
  const d = solve(p).data;
  return [
    readout('energy', 'Energy of one hole', 'J', d?.energyPerOperationJ),
    readout('power', 'Motor power', 'W', d?.motorPowerW),
    readout('share', 'Flywheel’s share', 'J', d?.flywheelEnergyJ),
    speedReadout('before', 'Speed before the punch', d?.speedBeforeRadS),
    speedReadout('after', 'Speed after the punch', d?.speedAfterRadS),
  ];
}
export function moreReadouts(p: D06Params): Readout[] {
  const run = solve(p), d = run.data, flywheel = d?.flywheel ?? undefined;
  // What a motor too small is short by stands only in that state.
  const short = run.diagnostics.some((x) => x.code === 'D06.motor-too-small') ? [readout('short', 'Energy the motor is short each cycle', 'J', -d!.netEnergyPerCycleJ!)] : [];
  return [
    readout('force', 'Largest punch force', 'kN', d?.largestForceN, (x) => x / 1000),
    readout('duty', 'Share of the cycle spent punching', '', d?.dutyFraction),
    readout('cycle', 'Time for one cycle', 's', d?.cycleTimeS),
    readout('rate', 'Holes a minute', '', d?.operationsPerMinute),
    readout('punchTime', 'Time of the punch', 's', d?.operationTimeS),
    readout('fromMotor', 'From the motor during the punch', 'J', d?.motorEnergyDuringOperationJ),
    readout('refill', 'Time to refill the flywheel', 's', d?.rechargeTimeS),
    readout('idle', 'Time the motor runs light', 's', d?.idleTimeS),
    speedReadout('highest', 'Highest speed', flywheel?.speedMaxRadS),
    speedReadout('lowest', 'Lowest speed', flywheel?.speedMinRadS),
    readout('coefficient', 'Coefficient of fluctuation of speed Cₛ', '', flywheel?.coefficientOfFluctuationOfSpeed),
    readout('smallest', 'Inertia the flywheel must exceed', 'kg·m²', d?.smallestInertiaKgM2),
    readout('motorTorque', 'Motor torque while it works', 'N·m', d?.motorTorqueNm),
    readout('most', 'Most holes a minute with this motor', '', d?.fastestSteadyRatePerS, (x) => 60 * x),
    ...short,
  ];
}
/** The model's own sentences about the case: a stall, a motor too small or with power to spare, or an input it refuses. */
export const stateSentence = (p: D06Params): string => solve(p).diagnostics.map((x) => x.message).join(' ');

// ---- The three bars: energy of one hole, what the motor gives during the punch, what the flywheel gives. One scale.
export interface Bar { readonly id: string; readonly label: string; readonly valueJ: number }
export function energyBars(p: D06Params): { readonly bars: readonly Bar[]; readonly maxJ: number } | null {
  const r = solve(p);
  if (r.status !== 'valid' && r.status !== 'event-limited') return null;
  const d = r.data as D06Run;
  return {
    maxJ: d.energyPerOperationJ,
    bars: [
      { id: 'hole', label: 'Energy of one hole', valueJ: d.energyPerOperationJ },
      { id: 'motor', label: 'From the motor during the punch', valueJ: d.motorEnergyDuringOperationJ },
      { id: 'flywheel', label: 'From the flywheel', valueJ: d.flywheelEnergyJ },
    ],
  };
}

// ---- The plot pair against flywheel angle: motor and punch torque above, stored energy below.
export interface Point { readonly deg: number; readonly value: number }
export interface Range { readonly min: number; readonly max: number }
export interface AnglePlot {
  readonly spanDeg: number;
  /** One tick at every full turn of the flywheel. */
  readonly ticksDeg: readonly number[];
  readonly punchDeg: readonly [number, number];
  readonly motor: readonly Point[];
  readonly punch: readonly Point[];
  readonly torqueRange: Range;
  readonly energy: readonly Point[];
  readonly energyRange: Range;
}
const rangeOf = (values: readonly number[]): Range => {
  const min = Math.min(0, ...values), max = Math.max(0, ...values), pad = (max - min || 1) * 0.08;
  return { min: min === 0 ? 0 : min - pad, max: max + pad };
};
const vertices = (c: PolylineCurve): Point[] => c.vertices.map(([angle, torque]) => ({ deg: angle / DEG, value: torque }));
/** The stored energy of the curve D06 builds; null where there is none to show (a motor too small). */
const storedRun = (d: D06Run): D02CurveRun | null => {
  if (d.flywheel?.energyRun.kind === 'curve') return d.flywheel.energyRun;
  return d.torqueCurve ? (d02Run(d.torqueCurve).data as D02CurveRun) : null;
};
/** A stored energy that is nothing but rounding, set against the energy of one operation. */
const settled = (joules: number, d: D06Run): number => (Math.abs(joules) <= 1e-9 * d.energyPerOperationJ ? 0 : joules);
/** The step of the plotted curves in degrees of flywheel angle (SSOT 2.8); the run record states it too. */
export const PLOT_STEP_DEG = 1;
/** Sample angles: the grid of the plot step, every corner of the two torque lines, and the end. */
function anglesOf(span: number, corners: readonly number[], end = span): number[] {
  const grid = Array.from({ length: Math.floor(span / (PLOT_STEP_DEG * DEG) + 1e-9) + 1 }, (_, i) => i * PLOT_STEP_DEG * DEG);
  const all = [...grid, ...corners, span, end];
  return [...new Set(all.filter((a) => a >= 0 && a <= end + 1e-12).map((a) => Math.min(a, end)))].sort((a, b) => a - b);
}
export function anglePlot(p: D06Params): AnglePlot | null {
  const d = solve(p).data as D06Run | undefined;
  if (!d?.torqueCurve) return null;
  const run = storedRun(d)!;
  const motorCurve = d.torqueCurve.curve as PolylineCurve, load = (d.torqueCurve.load as { curve: PolylineCurve }).curve;
  const span = need(d.cycleAngleRad!), punch = need(d.operationAngleRad!);
  const corners = [...motorCurve.vertices, ...load.vertices].map(([angle]) => angle);
  const energy = anglesOf(span, corners).map((angle) => ({ deg: angle / DEG, value: settled(need((d02Query(run, angle).data as D02Query).storedEnergyJ as Numeric), d) }));
  const motor = vertices(motorCurve), pulse = vertices(load);
  return {
    spanDeg: span / DEG, ticksDeg: Array.from({ length: Math.floor(span / (2 * Math.PI) + 1e-9) + 1 }, (_, i) => 360 * i), punchDeg: [0, punch / DEG],
    motor, punch: pulse, torqueRange: rangeOf([...motor, ...pulse].map((x) => x.value)), energy, energyRange: rangeOf(energy.map((x) => x.value)),
  };
}

// ---- The speed against time over one cycle.
export interface TimePoint { readonly s: number; readonly revMin: number }
export interface SpeedPlot {
  readonly endS: number;
  readonly punchS: readonly [number, number];
  readonly points: readonly TimePoint[];
  readonly bandRevMin: Range;
  /** Where a flywheel too light stops. */
  readonly stop: { readonly s: number; readonly label: string } | null;
}
export function speedPlot(p: D06Params): SpeedPlot | null {
  const d = solve(p).data as D06Run | undefined;
  if (!d?.flywheel) return null;
  const span = need(d.cycleAngleRad), punch = need(d.operationAngleRad);
  const stalled = numberOf(d.stallAngleRad);
  const end = stalled ?? span;
  const stopS = stalled === null ? null : need(d.stallTimeS);
  const endS = stopS ?? need(d.cycleTimeS);
  const corners = numberOf(d.motorStopsAtAngleRad);
  const points = anglesOf(span, corners === null ? [punch] : [punch, corners], end).map((angle) => {
    const q = d06Query(d, angle).data as D03Query;
    return { s: angle >= end ? endS : need(q.timeFromRefS), revMin: rpm(need(q.speedRadS)) };
  });
  const speeds = points.map((x) => x.revMin);
  return {
    endS, punchS: [0, stopS ?? need(d.operationTimeS)], points, bandRevMin: { min: Math.min(...speeds), max: Math.max(...speeds) },
    stop: stopS === null ? null : { s: stopS, label: 'stops here' },
  };
}

// ---- The cursor in time, and the press drawing at the flywheel angle reached.
/** The furthest the cursor goes: one cycle, or the stop. */
export function cursorMaxS(p: D06Params): number {
  const d = solve(p).data as D06Run | undefined;
  return d?.flywheel ? (numberOf(d.stallTimeS) ?? need(d.cycleTimeS)) : 0;
}
export interface PressPose {
  readonly flywheelDeg: number;
  readonly crankDeg: number;
  /** The punch nose below the top of the plate; negative above it. */
  readonly ramBelowPlateMm: number;
  readonly punching: boolean;
  readonly holeMm: number;
  readonly thicknessMm: number;
}
/** The ram moves at a steady speed, down and up once for each turn of the crank, and meets the plate at the start of the cycle. */
export function pressPose(p: D06Params, flywheelRad: number): PressPose {
  const op = p.operation as PunchOperation, turns = p.flywheelTurnsPerCycle!;
  const stroke = op.strokeM * 1000, thickness = op.plateThicknessM * 1000, clearance = (stroke - thickness) / 2;
  const crankDeg = ((((flywheelRad / DEG) / turns) % 360) + 360) % 360;
  const travel = (2 * stroke * crankDeg) / 360;
  const down = stroke - clearance;
  const ram = travel <= down ? travel : travel <= down + stroke ? down - (travel - down) : travel - 2 * stroke;
  const punchRad = need((solved(p)).operationAngleRad);
  return { flywheelDeg: flywheelRad / DEG, crankDeg, ramBelowPlateMm: ram, punching: flywheelRad <= punchRad + 1e-9, holeMm: op.holeDiameterM * 1000, thicknessMm: thickness };
}
export interface Reading {
  readonly timeS: number;
  readonly flywheelDeg: number;
  readonly speedRevMin: number;
  readonly speedRadS: number;
  readonly torqueNm: number;
  readonly storedEnergyJ: number;
  readonly pose: PressPose;
}
/** The readings at one time of the cycle; null where the case has no flywheel to read. */
export function reading(p: D06Params, timeS: number): Reading | null {
  const d = solve(p).data as D06Run | undefined;
  if (!d?.flywheel) return null;
  const q = d06AtTime(d, Math.min(Math.max(timeS, 0), cursorMaxS(p)));
  if (q.status !== 'valid') return null;
  const { angleRad, speedRadS } = q.data;
  const stored = d02Query(storedRun(d)!, angleRad).data as D02Query;
  return {
    timeS, flywheelDeg: angleRad / DEG, speedRevMin: rpm(need(speedRadS)), speedRadS: need(speedRadS), torqueNm: need(stored.loadTorqueNm as Numeric), storedEnergyJ: settled(need(stored.storedEnergyJ as Numeric), d),
    pose: pressPose(p, angleRad),
  };
}
export const cursorRows = (p: D06Params, timeS: number): Readout[] => {
  const r = reading(p, timeS);
  if (!r) return [];
  return [
    { id: 'time', label: 'Time', unit: 's', value: fig(r.timeS, 2) },
    { id: 'angle', label: 'Flywheel angle', unit: '°', value: fig(r.flywheelDeg, 1) },
    { id: 'speed', label: 'Speed', unit: 'rev/min', value: sig(r.speedRevMin), also: `${sig(r.speedRadS)} rad/s` },
    { id: 'torque', label: 'Punch torque', unit: 'N·m', value: sig(r.torqueNm) },
    { id: 'energy', label: 'Stored energy', unit: 'J', value: sig(r.storedEnergyJ) },
    { id: 'crank', label: 'Crank angle', unit: '°', value: fig(r.pose.crankDeg, 1) },
    // One turn of the flywheel in nine of them: which one the machine is in.
    { id: 'turn', label: 'Flywheel turn', unit: '', value: `${Math.min(p.flywheelTurnsPerCycle!, Math.floor(r.flywheelDeg / 360 + 1e-9) + 1)} of ${p.flywheelTurnsPerCycle!}` },
  ];
};

// ---- The table of More, one row at the start and end of the punch and at every full turn.
export const TABLE_HEAD = ['Time (s)', 'Flywheel angle (°)', 'Punch torque (N·m)', 'Stored energy (J)', 'Speed (rev/min)'] as const;
export function tableRows(p: D06Params): readonly (readonly string[])[] {
  const d = solve(p).data as D06Run | undefined;
  if (!d?.flywheel) return [];
  const span = need(d.cycleAngleRad), punch = need(d.operationAngleRad), end = numberOf(d.stallAngleRad) ?? span;
  const run = storedRun(d)!;
  const turns = Array.from({ length: p.flywheelTurnsPerCycle! + 1 }, (_, i) => 2 * Math.PI * i);
  const angles = [...new Set([...turns, punch, end])].filter((a) => a <= end + 1e-9).sort((a, b) => a - b);
  return angles.map((angle) => {
    const at = Math.min(angle, end);
    const q = d06Query(d, at).data as D03Query, e = d02Query(run, at).data as D02Query;
    const t = at >= end ? (numberOf(d.stallTimeS) ?? need(d.cycleTimeS)) : need(q.timeFromRefS);
    return [fig(t, 3), fig(at / DEG, 1), sig(need(e.loadTorqueNm as Numeric)), sig(settled(need(e.storedEnergyJ as Numeric), d)), sig(rpm(need(q.speedRadS)))];
  });
}
/** The speed at the start of each hole with a motor too small, hole by hole until the press stops. */
export function slowdownRows(p: D06Params): { readonly holes: number; readonly rows: readonly (readonly [string, string])[] } | null {
  const r = d06Slowdown(p);
  if (r.status !== 'valid' || r.data.holes === null) return null;
  return { holes: r.data.holes, rows: r.data.startSpeedsRadS.map((w, i) => [String(i + 1), sig(rpm(w))] as const) };
}

// ---- Controls.
export interface Control { readonly label: string; readonly unit: string; readonly min: number; readonly max: number; readonly step: number; readonly explore: boolean }
export type ControlKey = 'timeS' | 'thicknessMm' | 'inertiaKgM2' | 'holeMm' | 'strengthMPa' | 'holesPerMinute' | 'motorW';
export const CONTROLS: Readonly<Record<ControlKey, Control>> = {
  timeS: { label: 'Time in the cycle', unit: 's', min: 0, max: 2, step: 0.01, explore: false },
  thicknessMm: { label: 'Plate thickness', unit: 'mm', min: 4, max: 20, step: 1, explore: false },
  inertiaKgM2: { label: 'Flywheel inertia', unit: 'kg·m²', min: 1, max: 40, step: 1, explore: false },
  holeMm: { label: 'Hole diameter', unit: 'mm', min: 10, max: 30, step: 1, explore: true },
  strengthMPa: { label: 'Shear strength of the plate', unit: 'MPa', min: 100, max: 400, step: 10, explore: true },
  holesPerMinute: { label: 'Holes a minute', unit: '', min: 10, max: 60, step: 5, explore: true },
  motorW: { label: 'Motor power (empty: just big enough)', unit: 'W', min: 100, max: 3000, step: 50, explore: true },
};
export const EXPLORE_KEYS = (Object.keys(CONTROLS) as ControlKey[]).filter((k) => CONTROLS[k].explore);
export type SettingKey = Exclude<ControlKey, 'timeS'>;
const SETTING_KEYS = (Object.keys(CONTROLS) as ControlKey[]).filter((k): k is SettingKey => k !== 'timeS');
export const textsOf = (s: Settings): Record<SettingKey, string> =>
  Object.fromEntries(SETTING_KEYS.map((k) => [k, s[k] === null ? '' : String(s[k])])) as Record<SettingKey, string>;
export interface Entry { readonly settings: Settings | null; readonly errors: Readonly<Partial<Record<SettingKey, string>>> }
export function read(texts: Readonly<Record<SettingKey, string>>, kept: Settings): Entry {
  const errors: Partial<Record<SettingKey, string>> = {};
  const next: Record<string, number | null> = { ...kept };
  for (const key of SETTING_KEYS) {
    const text = texts[key].trim(), { min, max } = CONTROLS[key];
    if (key === 'motorW' && text === '') { next[key] = null; continue; }
    const x = parseNumber(text);
    if (x === null) errors[key] = 'Enter a number.';
    else if (x < min || x > max) errors[key] = `Enter a value from ${min} to ${max}.`;
    else next[key] = x;
  }
  return Object.keys(errors).length ? { settings: null, errors } : { settings: next as unknown as Settings, errors };
}

/** What a press with a motor too small does before it stops, in words for any count of holes. */
export const holesWords = (holes: number): string => (holes === 0 ? 'stops in the first hole' : `punches ${holes} ${holes === 1 ? 'hole' : 'holes'} and stops in the next one`);

// ---- What each activity shows after its first action, and what More adds (the manuscript's words).
const listed = (items: readonly string[]) => `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
export const THICKNESS_STEPS_MM = [8, 12, 16, 20] as const;
export const INERTIA_STEPS_KGM2 = [16, 8, 4, 2, 1] as const;
const at = (change: Partial<Settings>): D06Run => solved(paramsOf({ ...BASE, ...change }));
const coefficient = (d: D06Run) => sig(need(d.flywheel!.coefficientOfFluctuationOfSpeed));
export function observation(activity: Activity): string {
  const preset = at({});
  if (activity === 1) {
    return `One hole takes ${sig(preset.energyPerOperationJ)} J in ${fig(need(preset.operationTimeS), 2)} s. The motor gives only ${sig(preset.motorEnergyDuringOperationJ)} J of it. The flywheel gives ${sig(preset.flywheelEnergyJ)} J, and the motor puts it back over the next ${fig(need(preset.rechargeTimeS), 2)} s.`;
  }
  if (activity === 2) {
    const runs = THICKNESS_STEPS_MM.map((thicknessMm) => at({ thicknessMm }));
    const thick = runs[runs.length - 1]!.flywheel!;
    return `The energy of one hole is ${listed(runs.map((d) => sig(d.energyPerOperationJ)))} J. Twice the plate, from 8 to 16 mm, takes four times the energy. With the same flywheel the speed swings more: Cₛ is ${listed(runs.map(coefficient))}. At 20 mm the speed runs from ${fig(rpm(need(thick.speedMaxRadS)), 1)} down to ${fig(rpm(need(thick.speedMinRadS)), 1)} rev/min.`;
  }
  const runs = INERTIA_STEPS_KGM2.map((inertiaKgM2) => at({ inertiaKgM2 }));
  const lightest = runs[runs.length - 1]!.flywheel!;
  return `Cₛ is ${listed(runs.map(coefficient))}. With ${INERTIA_STEPS_KGM2[INERTIA_STEPS_KGM2.length - 1]} kg·m² the speed goes from ${fig(rpm(need(lightest.speedMaxRadS)), 1)} down to ${sig(rpm(need(lightest.speedMinRadS)))} rev/min. Below ${sig(need(preset.smallestInertiaKgM2))} kg·m² the flywheel cannot give the energy at this middle speed at all.`;
}
export function moreObservation(activity: Activity): string {
  const preset = at({});
  if (activity === 1) {
    const weak = slowdownRows(paramsOf({ ...BASE, motorW: WEAK_MOTOR_W }))!, strong = at({ motorW: STRONG_MOTOR_W });
    return `The motor’s power, ${sig(preset.motorPowerW)} W, is its average over one cycle. While the punch lasts, it takes energy at ${sig(need(d06During(preset).operationPowerW) / 1000)} kW on average. `
      + `In Explore, try a motor of ${WEAK_MOTOR_W} W with a steady torque: it gives less energy per cycle than one hole takes, and the flywheel slows down at every hole. Starting at ${fig(rpm(need(preset.speedBeforeRadS)), 1)} rev/min with ${BASE.inertiaKgM2} kg·m², the press punches ${weak.holes} holes and then stops. `
      + `Try a motor of ${STRONG_MOTOR_W} W, again with a steady torque: it gives the flywheel its speed back at ${fig(need(strong.motorStopsAtAngleRad) / DEG, 0)}° of ${fig(need(strong.cycleAngleRad) / DEG, 0)}°, then runs light for ${fig(need(strong.idleTimeS), 3)} s. The whole cycle takes ${fig(need(strong.cycleTimeS), 3)} s instead of ${fig(need(preset.cycleTimeS), 0)} s, because the flywheel keeps its fastest speed while the motor runs light.`;
  }
  if (activity === 2) {
    const thin = at({ thicknessMm: THICKNESS_STEPS_MM[0] }), thick = at({ thicknessMm: THICKNESS_STEPS_MM[THICKNESS_STEPS_MM.length - 1]! });
    return `The largest force goes from ${fig(need(thin.largestForceN) / 1000, 1)} kN at 8 mm to ${fig(need(thick.largestForceN) / 1000, 1)} kN at 20 mm. The motor grows from ${sig(thin.motorPowerW)} W to ${sig(thick.motorPowerW)} W.`;
  }
  const stall = solved(stallParams());
  return `Now suppose the motor is just big enough and the speed just before the punch is fixed at ${STALL_SPEED_REV_MIN} rev/min. A flywheel of ${sig(stallInertia())} kg·m² then holds too little energy. With the flat pulse it stops at ${fig(need(stall.stallAngleRad) / DEG, 1)}° of flywheel angle, ${fig(100 * need(d06During(stall).stallShare), 0)} % of the way through the punch.`;
}

// ---- Plot axes. A guided activity holds them while its control moves, so that two values can be compared by eye.
/** A round range around the values, with a margin; never below `floor`. Layout only. */
export function roundRange(low: number, high: number, floor = -Infinity): Range {
  const pad = (high - low || Math.abs(high) || 1) * 0.12;
  const step = niceStep(high - low + 2 * pad, 4), places = decimalsOf(step);
  const snap = (k: number) => Number((k * step).toFixed(places));
  return { min: Math.max(floor, snap(Math.floor((low - pad) / step))), max: snap(Math.ceil((high + pad) / step)) };
}
export interface Axes { readonly torque?: Range; readonly energy?: Range; readonly speed?: Range }
/** The settings whose curves reach furthest in an activity: the thickest plate of the second, the lightest flywheel of the third. */
const widest: Readonly<Record<Activity, Partial<Settings>>> = { 1: {}, 2: { thicknessMm: CONTROLS.thicknessMm.max }, 3: { inertiaKgM2: CONTROLS.inertiaKgM2.min } };
export function axesOf(activity: Activity): Axes {
  const p = paramsOf({ ...PRESETS[activity], ...widest[activity] });
  const angle = anglePlot(p)!, speed = speedPlot(p)!.bandRevMin;
  return { torque: angle.torqueRange, energy: angle.energyRange, speed: activity === 3 ? { min: 0, max: roundRange(speed.min, speed.max).max } : roundRange(speed.min, speed.max, 0) };
}

// ---- A motor too small, drawn: the speed at the start of each hole, level until the next, and the hole in which the press stops.
export interface SlowdownPlot {
  /** The holes punched before the one in which the press stops. */
  readonly holes: number;
  readonly steps: readonly (readonly [hole: number, revMin: number])[];
  readonly starts: readonly (readonly [hole: number, revMin: number])[];
  /** The list of speeds stops before the press does. */
  readonly cut: boolean;
}
export function slowdownPlot(p: D06Params): SlowdownPlot | null {
  const r = d06Slowdown(p);
  if (r.status !== 'valid' || r.data.holes === null) return null;
  const starts = r.data.startSpeedsRadS.map((w, i) => [i + 1, rpm(w)] as const);
  return {
    holes: r.data.holes, starts, cut: starts.length < r.data.holes + 1,
    steps: starts.flatMap(([hole, v], i) => (i + 1 < starts.length ? [[hole, v], [hole + 1, v]] as const : [[hole, v]] as const)),
  };
}

// ---- A kept run beside the present one.
const LABELS: Readonly<Record<SettingKey, string>> = {
  thicknessMm: 'Plate thickness', inertiaKgM2: 'Flywheel inertia', holeMm: 'Hole diameter', strengthMPa: 'Shear strength', holesPerMinute: 'Holes a minute', motorW: 'Motor power',
};
const entryText = (key: SettingKey, v: number | null) => (v === null ? 'just big enough' : `${v}${CONTROLS[key].unit ? ' ' + CONTROLS[key].unit : ''}`);
export function changedInputs(kept: Settings, now: Settings): string {
  const changes = SETTING_KEYS.filter((k) => kept[k] !== now[k]).map((k) => `${LABELS[k]}: ${entryText(k, kept[k])} → ${entryText(k, now[k])}`);
  return changes.length ? `Changed: ${changes.join('; ')}.` : 'No input has changed.';
}
const COMPARED = ['energy', 'power', 'share', 'before', 'after', 'force', 'highest', 'lowest', 'coefficient'] as const;
export function compareRows(kept: D06Params, now: D06Params): readonly (readonly [string, string, string])[] {
  const all = (p: D06Params) => [...readouts(p), ...moreReadouts(p)];
  const a = all(kept), b = all(now);
  const written = (r: Readout) => (r.unit && r.value !== '—' ? `${r.value} ${r.unit}` : r.value);
  return COMPARED.map((id) => {
    const x = a.find((r) => r.id === id)!, y = b.find((r) => r.id === id)!;
    return [x.label, written(x), written(y)] as const;
  });
}

// ---- Play: one cycle of the machine, slowed.
export const SECONDS_PER_CYCLE = 8;
export const PLAY_BADGE = 'Slowed';
/** Seconds of the machine for one second of watching: the asked cycle shown in SECONDS_PER_CYCLE. */
export const playRate = (s: Settings): number => 60 / s.holesPerMinute / SECONDS_PER_CYCLE;
/** A case whose speed against time can be drawn: it runs, or runs and stops. */
export const drawable = (p: D06Params): boolean => { const { status } = solve(p); return status === 'valid' || status === 'event-limited'; };
