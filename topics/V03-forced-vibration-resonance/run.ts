// V03 run adapter (master S2; topic SSOT 2.7 and 4.1). It calls the V03 model and repackages the answer; it solves nothing.
import { defineSweptRun } from '../../src/shared/plant/bench/runAdapter';
import { CONVENTION_ID, MODEL_ID, MODEL_VERSION, TIME_MAX_S, makeSnapshot, query, solve, validate } from './model';
import { metadata } from './topic';

export type ForcedRunInput = Readonly<{ massKg: number; stiffnessNPerM: number; dampingNsPerM: number; forceAmplitudeN: number; forcingRadPerS: number; x0M: number; v0MPerS: number }>;

export const forcedRun = defineSweptRun({
  topicId: metadata.id,
  modelId: MODEL_ID,
  modelVersion: MODEL_VERSION,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    massKg: { label: 'mass', unitSI: 'kg' },
    stiffnessNPerM: { label: 'spring stiffness', unitSI: 'N/m' },
    dampingNsPerM: { label: 'damping coefficient', unitSI: 'N·s/m' },
    forceAmplitudeN: { label: 'amplitude of the force', unitSI: 'N' },
    forcingRadPerS: { label: 'forcing speed', unitSI: 'rad/s' },
    x0M: { label: 'displacement at switch-on, right positive', unitSI: 'm' },
    v0MPerS: { label: 'velocity at switch-on, right positive', unitSI: 'm/s' },
  },
  solver: {},
  coordinate: { label: 'time since the force was switched on', unitSI: 's', minSI: 0, maxSI: TIME_MAX_S },
  refuse: (p: ForcedRunInput) => {
    const r = validate(p);
    return r.ok ? null : r.diagnostics[0]!.message;
  },
  solve: (p) => solve(makeSnapshot({ ...p })),
  at: (p, timeS) => query({ input: makeSnapshot({ ...p }) }, timeS),
});
