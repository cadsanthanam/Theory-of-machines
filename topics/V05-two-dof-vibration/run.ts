// V05 run adapters (master S2; topic SSOT 2): the free motion, the steady motion under a force and the choice of an absorber. They call the
// V05 model and repackage its answers; they solve nothing.
import { defineStructuredStaticRun, defineStructuredSweptRun } from '../../src/shared/plant/bench/runAdapter';
import type { Diagnostic, Outcome } from '../../src/shared/scientific-run';
import { CONVENTION_ID, DESIGN_MODEL_ID, FORCED_MODEL_ID, MODEL_ID, TIME_MAX_S, evaluateDesign, evaluateForced, makeSnapshot, query, solve, validate } from './model';
import type { DesignOutput, DesignParameters, ForcedOutput, ForcedParameters, FreeOutput, FreeQuery, TranslationalParameters } from './model';
import { metadata } from './topic';

const field = (label: string, unitSI: string) => ({ label, unitSI });
const identity = { topicId: metadata.id, modelVersion: metadata.modelApiVersion, upstream: metadata.modelDependencies, conventionId: CONVENTION_ID };
// No setting of the topic's own: the adapter adds the versions of the upstream models.
const solver = {};
const masses = { mass1Kg: field('mass 1', 'kg'), mass2Kg: field('mass 2', 'kg'), springLeftNPerM: field('left spring stiffness', 'N/m'), springMiddleNPerM: field('middle spring stiffness', 'N/m'), springRightNPerM: field('right spring stiffness', 'N/m') };

/** The model's own input rules: what it calls invalid never becomes a run. */
const accept = <P>(evaluate: (raw: unknown) => Outcome<unknown>) => (raw: unknown): { ok: true; value: P } | { ok: false; diagnostics: Diagnostic[] } => {
  const checked = evaluate(raw);
  return checked.status === 'invalid-input' ? { ok: false, diagnostics: checked.diagnostics } : { ok: true, value: raw as P };
};

export const freeRun = defineStructuredSweptRun<TranslationalParameters, FreeOutput, FreeQuery>({
  ...identity, modelId: MODEL_ID, solver,
  parameters: { variant: field('kind of pair', ''), ...masses, x10M: field('starting displacement of mass 1', 'm'), x20M: field('starting displacement of mass 2', 'm') },
  read: (raw) => {
    const checked = validate(raw);
    if (!checked.ok) return { ok: false, diagnostics: [...checked.diagnostics] };
    return checked.value.variant === 'translational' ? { ok: true, value: checked.value } : { ok: false, diagnostics: [{ code: 'v05.not-valid', message: 'Choose translational.', fields: ['variant'] }] };
  },
  solve: (p: TranslationalParameters) => solve(makeSnapshot(p)),
  coordinate: { label: 'time', unitSI: 's', minSI: 0, maxSI: TIME_MAX_S },
  at: (p: TranslationalParameters, t: number) => query({ input: makeSnapshot(p) }, t),
});

export const forcedRun = defineStructuredStaticRun<ForcedParameters, ForcedOutput>({
  ...identity, modelId: FORCED_MODEL_ID, solver,
  parameters: { variant: field('kind of pair', ''), ...masses, forceAmplitudeN: field('force', 'N'), forcingRadPerS: field('forcing speed', 'rad/s') },
  read: accept<ForcedParameters>(evaluateForced),
  solve: (p: ForcedParameters) => evaluateForced(p),
});

export const designRun = defineStructuredStaticRun<DesignParameters, DesignOutput>({
  ...identity, modelId: DESIGN_MODEL_ID, solver,
  parameters: { machineMassKg: field('machine mass', 'kg'), machineStiffnessNPerM: field("machine's spring stiffness", 'N/m'), forceAmplitudeN: field('force', 'N'), forcingRadPerS: field('forcing speed', 'rad/s'), absorberMassKg: field("absorber's mass", 'kg'), absorberSwingM: field("absorber's swing", 'm') },
  read: accept<DesignParameters>(evaluateDesign),
  solve: (p: DesignParameters) => evaluateDesign(p),
});
