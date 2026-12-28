// V04 run adapter (master S2; topic SSOT 2.7 and 4.1). It calls the V04 model and repackages the answer; it solves nothing.
// The model's input is a force case or a moving-support case, so the structured adapter is used with the model's own strict check.
import { defineStructuredSweptRun } from '../../src/shared/plant/bench/runAdapter';
import { CONVENTION_ID, LIMITS, MODEL_ID, MODEL_VERSION, makeSnapshot, query, solve, validate } from './model';
import type { IsolationParameters } from './model';
import { metadata } from './topic';

export type IsolationRunInput = Readonly<{ variant: 'force' | 'base'; massKg: number; stiffnessNPerM: number; dampingNsPerM: number; speedRadPerS: number; forceAmplitudeN?: number; baseAmplitudeM?: number }>;

/** The longest cycle the model takes: that of its slowest speed. A time past one cycle of the case is refused by the model. */
const CYCLE_MAX_S = (2 * Math.PI) / LIMITS.speedRadPerS[0];

export const isolationRun = defineStructuredSweptRun({
  topicId: metadata.id,
  modelId: MODEL_ID,
  modelVersion: MODEL_VERSION,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    variant: { label: 'shaking force or moving support', unitSI: '' },
    massKg: { label: 'mass', unitSI: 'kg' },
    stiffnessNPerM: { label: 'total mount stiffness', unitSI: 'N/m' },
    dampingNsPerM: { label: 'total mount damping coefficient', unitSI: 'N·s/m' },
    speedRadPerS: { label: 'running speed or support frequency', unitSI: 'rad/s' },
    forceAmplitudeN: { label: 'amplitude of the shaking force', unitSI: 'N' },
    baseAmplitudeM: { label: 'amplitude of the support motion', unitSI: 'm' },
  },
  solver: {},
  coordinate: { label: 'time within one steady cycle', unitSI: 's', minSI: 0, maxSI: CYCLE_MAX_S },
  read: (raw: unknown) => {
    const r = validate(raw);
    return r.ok ? { ok: true as const, value: r.value as IsolationRunInput } : r;
  },
  solve: (p: IsolationRunInput) => solve(makeSnapshot({ ...p } as IsolationParameters)),
  at: (p: IsolationRunInput, timeS: number) => query({ input: makeSnapshot({ ...p } as IsolationParameters) }, timeS),
});
