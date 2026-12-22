// G05 science: the train value and shaft speeds of gears in series, the idler rule, the reverted condition, the loop rule and a bounded
// tooth-count search. SI in, SI out, anticlockwise positive. Equations and input rules: topic SSOT section 2. No React, no drawing.
// ω2/ω1 of one pair and the centre distance belong to G01 and are imported, never written again. G06 imports this file, so its exported names are frozen.
import type { Diagnostic, Outcome } from '../../src/shared/scientific-run';
import { Z_MAX, Z_MIN, centreDistance, omega2OverOmega1 } from '../G01-gear-terminology-ratio/model';
import type { Mesh } from '../G01-gear-terminology-ratio/model';

/** One mesh. In an internal mesh the driven gear is the ring. */
export interface TrainStage {
  readonly zDriver: number;
  readonly zDriven: number;
  readonly mesh: Mesh;
  readonly module_m: number;
  /** True when this stage's driver is the very gear that the stage before drove (an idler), not a second gear on its shaft. */
  readonly driverIsPreviousDriven: boolean;
}
export interface TrainInput {
  readonly stages: readonly TrainStage[];
  readonly omegaIn_rad_s: number;
  /** Asks for the last shaft to lie on the axis of the first. The model never guesses this from equal centre distances. */
  readonly reverted: boolean;
}
export type TrainKind = 'single-pair' | 'simple' | 'compound';
export type TrainLayout = 'in-line' | 'reverted-coaxial';
export interface TrainData {
  /** ω_out/ω_in, signed: negative when the last shaft turns the opposite way to the first. */
  readonly trainValue: number;
  /** The first shaft, then the driven shaft of each stage: one more entry than there are stages. */
  readonly shaftSpeeds_rad_s: readonly number[];
  readonly omegaOut_rad_s: number;
  readonly centreDistances_m: readonly number[];
  readonly trainKind: TrainKind;
  /** Null unless the train has two stages without an idler. */
  readonly stagesShareCentreDistance: boolean | null;
  readonly classification: TrainLayout;
  /** G01's signed ω2/ω1 of each mesh. */
  readonly meshRatios: readonly number[];
  /** The product of the mesh ratios up to and including each stage. The last entry is the train value. */
  readonly runningProducts: readonly number[];
}
export interface LoopInput {
  /** Tooth counts. */
  readonly gears: readonly number[];
  /** Each external mesh as two positions in `gears`, in order round the loop: every mesh starts at the gear where the one before ended. */
  readonly meshes: readonly (readonly [number, number])[];
}
export interface LoopData { readonly loopProduct: number }
/** Teeth of the driver and driven gear of stage 1, then of stage 2. */
export type FourGears = readonly [z1: number, z2: number, z3: number, z4: number];
export interface DesignInput {
  readonly targetTrainValue: number;
  readonly minimumTeeth: number;
  readonly maximumTeeth: number;
  /** With true, both stages have one module and the same centre distance. */
  readonly reverted: boolean;
  /** Only 2 is supported. */
  readonly stages: number;
  readonly meshes: readonly Mesh[];
}
export interface DesignData {
  readonly numberOfSolutions: number;
  readonly smallestToothSumSolution: FourGears;
  /** Ordered by the tooth sum of the first stage, then by the four numbers. */
  readonly solutions: readonly FourGears[];
}
/** The most tooth counts from the lower to the upper limit that the search accepts: 100³ is a million candidates. */
export const DESIGN_MAX_COUNTS = 100;

const note = (code: string, message: string, ...fields: string[]): Diagnostic => ({ code, message, fields });
/** Collects faults: one diagnostic for each code, naming every field it applies to. */
function faults() {
  const found = new Map<string, Diagnostic>();
  return {
    add(code: string, message: string, field: string) { const d = found.get(code); if (d) d.fields.push(field); else found.set(code, note(code, message, field)); },
    list: () => [...found.values()],
  };
}
type Faults = ReturnType<typeof faults>;
function checkTeeth(bad: Faults, z: number, field: string): void {
  if (!Number.isInteger(z)) bad.add('teeth-not-integer', 'A gear has a whole number of teeth.', field);
  else if (z < Z_MIN || z > Z_MAX) bad.add('teeth-out-of-range', `Use from ${Z_MIN} to ${Z_MAX} teeth.`, field);
}
function checkMesh(bad: Faults, mesh: unknown, field: string): void {
  if (mesh !== 'external' && mesh !== 'internal') bad.add('mesh-unknown', 'The mesh must be external or internal.', field);
}
const same = (a: number, b: number) => Math.abs(a - b) <= 1e-12 * Math.max(Math.abs(a), Math.abs(b));

export function solveTrain(input: TrainInput): Outcome<TrainData> {
  const { stages, omegaIn_rad_s: wIn, reverted } = input;
  if (!stages.length) return { status: 'invalid-input', diagnostics: [note('no-stage', 'A train needs at least one pair of gears.', 'stages')] };
  const bad = faults(), at = (i: number, key: keyof TrainStage) => `stages.${i}.${key}`;
  stages.forEach((s, i) => {
    checkTeeth(bad, s.zDriver, at(i, 'zDriver')); checkTeeth(bad, s.zDriven, at(i, 'zDriven')); checkMesh(bad, s.mesh, at(i, 'mesh'));
    if (!(Number.isFinite(s.module_m) && s.module_m > 0)) bad.add('module-not-positive', 'The module must be greater than 0.', at(i, 'module_m'));
    if (!s.driverIsPreviousDriven) return;
    if (i === 0) bad.add('idler-without-previous-stage', 'The first gear of a train cannot be an idler.', at(i, 'driverIsPreviousDriven'));
    else if (s.zDriver !== stages[i - 1]!.zDriven) bad.add('idler-teeth-mismatch', 'An idler is one gear, so it has the same number of teeth in both of its meshes.', at(i, 'zDriver'));
  });
  if (!Number.isFinite(wIn)) bad.add('speed-not-finite', 'Enter the input speed as a number.', 'omegaIn_rad_s');
  if (bad.list().length) return { status: 'invalid-input', diagnostics: bad.list() };

  for (const [i, s] of stages.entries()) {
    if (s.mesh === 'internal' && s.zDriven <= s.zDriver) return { status: 'infeasible', diagnostics: [note('ring-not-larger-than-pinion', 'The ring must have more teeth than the gear inside it.', at(i, 'zDriver'), at(i, 'zDriven'))] };
    if (!s.driverIsPreviousDriven) continue;
    const before = stages[i - 1]!;
    if (!same(s.module_m, before.module_m)) return { status: 'infeasible', diagnostics: [note('module-mismatch', 'An idler is one gear, so both of its meshes need the same module.', at(i - 1, 'module_m'), at(i, 'module_m'))] };
    // A ring has its teeth inside. As a driver it would need teeth outside too, and that is a second gear on the same shaft.
    if (before.mesh === 'internal') return { status: 'infeasible', diagnostics: [note('idler-is-ring', 'The ring has teeth on its inside only, and the next mesh needs teeth on the outside. So the ring cannot be an idler here. Put a second gear on its shaft.', at(i, 'driverIsPreviousDriven'))] };
  }
  const idler = stages.some((s) => s.driverIsPreviousDriven), twoFixed = stages.length === 2 && !idler;
  if (reverted && !twoFixed) return { status: 'unsupported', diagnostics: [note('reverted-needs-two-stages-without-idler', 'A reverted train here has exactly two stages and no idler.', 'reverted', 'stages')] };
  const centreDistances_m = stages.map((s) => centreDistance(s.module_m, s.zDriver, s.zDriven, s.mesh)), share = twoFixed ? same(centreDistances_m[0]!, centreDistances_m[1]!) : null;
  if (reverted && !share) return { status: 'infeasible', data: { centreDistances_m }, diagnostics: [note('centre-distance-mismatch', 'The two stages do not have the same centre distance, so the last shaft cannot line up with the first.', 'stages', 'reverted')] };

  const meshRatios = stages.map((s) => omega2OverOmega1(s.zDriver, s.zDriven, s.mesh)), runningProducts: number[] = [], shaftSpeeds_rad_s = [wIn + 0]; // + 0 turns -0 into 0
  for (const r of meshRatios) {
    runningProducts.push((runningProducts.at(-1) ?? 1) * r);
    shaftSpeeds_rad_s.push(shaftSpeeds_rad_s.at(-1)! * r + 0);
  }
  return {
    status: 'valid', diagnostics: [],
    data: {
      trainValue: runningProducts.at(-1)!, shaftSpeeds_rad_s, omegaOut_rad_s: shaftSpeeds_rad_s.at(-1)!, centreDistances_m,
      trainKind: stages.length === 1 ? 'single-pair' : stages.slice(1).every((s) => s.driverIsPreviousDriven) ? 'simple' : 'compound',
      stagesShareCentreDistance: share, classification: reverted ? 'reverted-coaxial' : 'in-line', meshRatios, runningProducts,
    },
  };
}

/** Gears that mesh in a closed ring of external meshes can turn only when the signed ratios round the ring multiply to +1. */
export function loopCanTurn(input: LoopInput): Outcome<LoopData> {
  const { gears, meshes } = input, bad = faults();
  gears.forEach((z, i) => checkTeeth(bad, z, `gears.${i}`));
  const starts = meshes.map(([a]) => a), closed = meshes.length >= 3 && new Set(starts).size === starts.length && meshes.every(([a, b], i) => gears[a] !== undefined && b === starts[(i + 1) % meshes.length]);
  if (!closed) bad.add('loop-not-closed', 'Give at least three meshes in order round the loop, each starting at the gear where the one before ended.', 'meshes');
  if (bad.list().length) return { status: 'invalid-input', diagnostics: bad.list() };
  const loopProduct = meshes.reduce((p, [a, b]) => p * omega2OverOmega1(gears[a]!, gears[b]!, 'external'), 1), data: LoopData = { loopProduct };
  return Math.abs(loopProduct - 1) < 1e-9 ? { status: 'valid', data, diagnostics: [] }
    : { status: 'infeasible', data, diagnostics: [note('locked-loop', 'Round this loop the direction comes back reversed. These gears cannot turn.', 'meshes')] };
}

/** Every two-stage train of whole tooth counts within the limits that has exactly the target value. An exhaustive, bounded search. */
export function designTrain(input: DesignInput): Outcome<DesignData> {
  const { targetTrainValue: target, minimumTeeth: lo, maximumTeeth: hi, reverted, stages, meshes } = input, bad = faults();
  if (!Number.isFinite(target)) bad.add('target-not-finite', 'Enter the train value as a number.', 'targetTrainValue');
  else if (target === 0) bad.add('target-is-zero', 'A train value of 0 would mean that the last shaft never turns.', 'targetTrainValue');
  checkTeeth(bad, lo, 'minimumTeeth'); checkTeeth(bad, hi, 'maximumTeeth');
  if (lo > hi) bad.add('tooth-limits-reversed', 'The smallest tooth count must not be above the largest.', 'minimumTeeth');
  meshes.forEach((m, i) => checkMesh(bad, m, `meshes.${i}`));
  if (bad.list().length) return { status: 'invalid-input', diagnostics: bad.list() };
  const [first, second] = meshes;
  if (stages !== 2 || meshes.length !== 2 || !first || !second) return { status: 'unsupported', diagnostics: [note('design-needs-two-stages', 'The search covers trains of two stages.', 'stages', 'meshes')] };
  if (hi - lo + 1 > DESIGN_MAX_COUNTS) return { status: 'unsupported', diagnostics: [note('search-too-large', `The search covers at most ${DESIGN_MAX_COUNTS} different tooth counts. Bring the two limits closer together.`, 'minimumTeeth', 'maximumTeeth')] };

  // z1, z2 and z3 are tried in full. z4 follows from the target; the train value and the centre distances are then checked with G01's equations.
  const solutions: FourGears[] = [];
  for (let z1 = lo; z1 <= hi; z1++) for (let z2 = lo; z2 <= hi; z2++) {
    if (first === 'internal' && z2 <= z1) continue;
    const e1 = omega2OverOmega1(z1, z2, first), a1 = centreDistance(1, z1, z2, first);
    for (let z3 = lo; z3 <= hi; z3++) {
      const z4 = Math.round(Math.abs((e1 * z3) / target));
      if (z4 < lo || z4 > hi || (second === 'internal' && z4 <= z3)) continue;
      if (Math.abs(e1 * omega2OverOmega1(z3, z4, second) - target) > 1e-12 || (reverted && centreDistance(1, z3, z4, second) !== a1)) continue;
      solutions.push([z1, z2, z3, z4]);
    }
  }
  solutions.sort((a, b) => a[0] + a[1] - b[0] - b[1] || a[0] - b[0] || a[1] - b[1] || a[2] - b[2] || a[3] - b[3]);
  const smallest = solutions[0];
  return smallest ? { status: 'valid', data: { numberOfSolutions: solutions.length, smallestToothSumSolution: smallest, solutions }, diagnostics: [] }
    : { status: 'infeasible', data: { numberOfSolutions: 0 }, diagnostics: [note('no-integer-solution', `No whole tooth counts from ${lo} to ${hi} give exactly this train value. Widen the limits or accept a value close to it.`, 'targetTrainValue', 'minimumTeeth', 'maximumTeeth')] };
}
