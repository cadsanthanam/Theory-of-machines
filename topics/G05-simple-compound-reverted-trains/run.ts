// G05 run adapter (master S2; topic SSOT 2.6). It calls the G05 model and repackages the answer; it solves nothing.
// A run's parameters are all numbers and always the same ones, so a run has room for three stages. A stage that is not used holds zeros.
// The kind of mesh is recorded as the sign of ω2/ω1: -1 external, +1 internal. A yes-or-no input is 1 or 0.
import { defineStaticRun } from '../../src/shared/plant/bench/runAdapter';
import { CONVENTION_ID } from '../G01-gear-terminology-ratio/model';
import type { Mesh } from '../G01-gear-terminology-ratio/model';
import { solveTrain } from './model';
import type { TrainInput, TrainStage } from './model';
import { metadata } from './topic';

export const RUN_STAGES = 3;
const STAGES = [1, 2, 3] as const;
type StageKey = 'teethDriver' | 'teethDriven' | 'meshSign' | 'moduleM' | 'idler';
export type TrainRunInput = Readonly<Record<'stageCount' | 'reverted' | 'omegaInRadS' | `${StageKey}${(typeof STAGES)[number]}`, number>>;

const meshOf = (sign: number) => (sign === -1 ? 'external' : sign === 1 ? 'internal' : 'unknown') as Mesh;
const stageOf = (p: TrainRunInput, i: (typeof STAGES)[number]): TrainStage => ({ zDriver: p[`teethDriver${i}`], zDriven: p[`teethDriven${i}`], mesh: meshOf(p[`meshSign${i}`]), module_m: p[`moduleM${i}`], driverIsPreviousDriven: p[`idler${i}`] === 1 });
const inputOf = (p: TrainRunInput): TrainInput => ({ stages: STAGES.slice(0, p.stageCount).map((i) => stageOf(p, i)), omegaIn_rad_s: p.omegaInRadS, reverted: p.reverted === 1 });
/** The run parameters of a train of one to three stages. */
export function runInputOf(t: TrainInput): TrainRunInput {
  const stage = (i: number) => { const s = t.stages[i - 1]; return { [`teethDriver${i}`]: s?.zDriver ?? 0, [`teethDriven${i}`]: s?.zDriven ?? 0, [`meshSign${i}`]: s ? (s.mesh === 'external' ? -1 : 1) : 0, [`moduleM${i}`]: s?.module_m ?? 0, [`idler${i}`]: s?.driverIsPreviousDriven ? 1 : 0 }; };
  return { stageCount: t.stages.length, reverted: t.reverted ? 1 : 0, omegaInRadS: t.omegaIn_rad_s, ...stage(1), ...stage(2), ...stage(3) } as TrainRunInput;
}

const field = (label: string, unitSI = '1') => ({ label, unitSI });
const perStage = (i: number) => ({
  [`teethDriver${i}`]: field(`teeth of the driver of stage ${i}`), [`teethDriven${i}`]: field(`teeth of the driven gear of stage ${i}`),
  [`meshSign${i}`]: field(`kind of mesh of stage ${i}: -1 external, +1 internal`), [`moduleM${i}`]: field(`module of stage ${i}`, 'm'),
  [`idler${i}`]: field(`1 when the driver of stage ${i} is the gear that the stage before drove`),
});
const parameters = { stageCount: field('number of stages'), reverted: field('1 when the last shaft must line up with the first'), omegaInRadS: field('input speed, anticlockwise positive', 'rad/s'), ...perStage(1), ...perStage(2), ...perStage(3) } as Record<keyof TrainRunInput, { label: string; unitSI: string }>;

export const gearTrainRun = defineStaticRun<TrainRunInput, unknown>({
  topicId: metadata.id,
  modelId: 'gear-train',
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters,
  solver: { method: { label: 'method', unitSI: '', value: 'closed form' } },
  refuse: (p) => {
    if (!Number.isInteger(p.stageCount) || p.stageCount < 0 || p.stageCount > RUN_STAGES) return `A run holds from 1 to ${RUN_STAGES} stages.`;
    for (const x of [p.reverted, p.idler1, p.idler2, p.idler3]) if (x !== 0 && x !== 1) return 'A yes-or-no input must be 1 or 0.';
    for (const i of STAGES.slice(p.stageCount)) if ([p[`teethDriver${i}`], p[`teethDriven${i}`], p[`meshSign${i}`], p[`moduleM${i}`], p[`idler${i}`]].some((x) => x !== 0)) return 'A stage that is not used must hold zeros.';
    const r = solveTrain(inputOf(p));
    return r.status === 'invalid-input' ? r.diagnostics[0]!.message : null;
  },
  solve: (p) => solveTrain(inputOf(p)),
});
