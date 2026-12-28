// V01 run adapter (master S2; topic SSOT 2.8 and 4.1). It calls the V01 model and repackages the answer; it solves nothing.
// It wraps the mass on a spring, the only variant a screen of this topic runs. The disc on a shaft is reached through model.ts.
import { defineStructuredSweptRun } from '../../src/shared/plant/bench/runAdapter';
import { CONVENTION_ID, MODEL_ID, MODEL_VERSION, TIME_MAX_S, makeSnapshot, query, solve, validate } from './model';
import type { FreeOutput, FreeQuery, TranslationalParameters } from './model';
import { metadata } from './topic';

/** What a screen hands over. The record of the run also names the variant, as the model needs it. */
export type FreeVibrationRunInput = Readonly<{ massKg: number; stiffnessNPerM: number; x0M: number; v0MPerS: number; variant?: 'translational' }>;
const full = (p: FreeVibrationRunInput): TranslationalParameters => ({ ...p, variant: 'translational' });

export const freeVibrationRun = defineStructuredSweptRun<FreeVibrationRunInput, FreeOutput, FreeQuery>({
  topicId: metadata.id,
  modelId: MODEL_ID,
  modelVersion: MODEL_VERSION,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    variant: { label: 'kind of system', unitSI: '' },
    massKg: { label: 'mass', unitSI: 'kg' },
    stiffnessNPerM: { label: 'spring stiffness', unitSI: 'N/m' },
    x0M: { label: 'displacement at release, right positive', unitSI: 'm' },
    v0MPerS: { label: 'velocity at release, right positive', unitSI: 'm/s' },
  },
  solver: {},
  coordinate: { label: 'time since release', unitSI: 's', minSI: 0, maxSI: TIME_MAX_S },
  read: (raw) => {
    const checked = validate(typeof raw === 'object' && raw !== null && !Array.isArray(raw) ? { variant: 'translational', ...raw } : raw);
    if (!checked.ok) return { ok: false, diagnostics: [...checked.diagnostics] };
    return checked.value.variant === 'translational' ? { ok: true, value: checked.value } : { ok: false, diagnostics: [{ code: 'v01.not-valid', message: 'Choose translational.', fields: ['variant'] }] };
  },
  solve: (p) => solve(makeSnapshot(full(p))),
  at: (p, timeS) => query({ input: makeSnapshot(full(p)) }, timeS),
});
