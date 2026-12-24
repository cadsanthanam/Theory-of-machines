// V01 run adapter (master S2; topic SSOT 2.8 and 4.1). It calls the V01 model and repackages the answer; it solves nothing.
// It wraps the mass on a spring, the only variant a screen of this topic runs. The disc on a shaft is reached through model.ts.
import { defineSweptRun } from '../../src/shared/plant/bench/runAdapter';
import { CONVENTION_ID, MODEL_ID, MODEL_VERSION, TIME_MAX_S, makeSnapshot, query, solve, validate } from './model';
import type { TranslationalParameters } from './model';
import { metadata } from './topic';

export type FreeVibrationRunInput = Readonly<{ massKg: number; stiffnessNPerM: number; x0M: number; v0MPerS: number }>;
const inputOf = (p: FreeVibrationRunInput): TranslationalParameters => ({ variant: 'translational', massKg: p.massKg, stiffnessNPerM: p.stiffnessNPerM, x0M: p.x0M, v0MPerS: p.v0MPerS });

export const freeVibrationRun = defineSweptRun({
  topicId: metadata.id,
  modelId: MODEL_ID,
  modelVersion: MODEL_VERSION,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    massKg: { label: 'mass', unitSI: 'kg' },
    stiffnessNPerM: { label: 'spring stiffness', unitSI: 'N/m' },
    x0M: { label: 'displacement at release, right positive', unitSI: 'm' },
    v0MPerS: { label: 'velocity at release, right positive', unitSI: 'm/s' },
  },
  solver: {},
  coordinate: { label: 'time since release', unitSI: 's', minSI: 0, maxSI: TIME_MAX_S },
  refuse: (p: FreeVibrationRunInput) => {
    const r = validate(inputOf(p));
    return r.ok ? null : r.diagnostics[0]!.message;
  },
  solve: (p) => solve(makeSnapshot(inputOf(p))),
  at: (p, timeS) => query({ input: makeSnapshot(inputOf(p)) }, timeS),
});
