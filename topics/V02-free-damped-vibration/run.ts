// V02 run adapter (master S2; topic SSOT 2.8 and 4.1). It calls the V02 model and repackages the answer; it solves nothing.
import { defineSweptRun } from '../../src/shared/plant/bench/runAdapter';
import { CONVENTION_ID, MODEL_ID, MODEL_VERSION, TIME_MAX_S, makeSnapshot, query, solve, validate } from './model';
import { metadata } from './topic';

export type FreeDampedRunInput = Readonly<{ massKg: number; stiffnessNPerM: number; dampingNsPerM: number; x0M: number; v0MPerS: number; bandM: number }>;

export const freeDampedRun = defineSweptRun({
  topicId: metadata.id,
  modelId: MODEL_ID,
  modelVersion: MODEL_VERSION,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    massKg: { label: 'mass', unitSI: 'kg' },
    stiffnessNPerM: { label: 'spring stiffness', unitSI: 'N/m' },
    dampingNsPerM: { label: 'damping coefficient', unitSI: 'N·s/m' },
    x0M: { label: 'displacement at release, right positive', unitSI: 'm' },
    v0MPerS: { label: 'velocity at release, right positive', unitSI: 'm/s' },
    bandM: { label: 'half-width of the band for the settling time', unitSI: 'm' },
  },
  solver: {},
  coordinate: { label: 'time since release', unitSI: 's', minSI: 0, maxSI: TIME_MAX_S },
  refuse: (p: FreeDampedRunInput) => {
    const r = validate(p);
    return r.ok ? null : r.diagnostics[0]!.message;
  },
  solve: (p) => solve(makeSnapshot({ ...p })),
  at: (p, timeS) => query({ input: makeSnapshot({ ...p }) }, timeS),
});
