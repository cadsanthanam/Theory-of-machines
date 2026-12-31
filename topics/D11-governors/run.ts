// D11 run adapters (master S2; topic SSOT 2.6). They call the D11 models and repackage the answers; they solve nothing.
// One adapter for each model the Experiment commits a case to: the Porter governor, its sleeve with friction, and the Hartnell governor.
import { defineStructuredStaticRun } from '../../src/shared/plant/bench/runAdapter';
import type { Diagnostic } from '../../src/shared/scientific-run';
import { CONVENTION_ID, solveGovernor, solveSleeveResponse, validateGovernor, validateSleeveResponse } from './model';
import type { HartnellInput, PorterInput, SleeveResponseInput, Validation } from './model';
import { metadata } from './topic';

export type PorterSleeveInput = PorterInput & Readonly<{ currentRadiusM: number; speedRadPerS: number }>;

const field = (label: string, unitSI: string) => ({ label, unitSI });
const COMMON = { governorType: field('kind of governor', ''), ballMassKg: field('mass of a ball', 'kg'), sleeveMassKg: field('mass of the sleeve and what it carries', 'kg'), radiusLowM: field('balls at the inner stop', 'm'), radiusHighM: field('balls at the outer stop', 'm'), sleeveFrictionN: field('friction force at the sleeve', 'N') };
const PORTER = { ...COMMON, armLengthM: field('length of each arm', 'm') };
const SLEEVE = { ...PORTER, currentRadiusM: field('balls before the speed changes', 'm'), speedRadPerS: field('new spindle speed', 'rad/s') };
const HARTNELL = { ...COMMON, ballArmM: field('ball arm of the bell crank', 'm'), sleeveArmM: field('sleeve arm of the bell crank', 'm'), fulcrumRadiusM: field('distance of the fulcrum from the spindle', 'm'), springStiffnessNPerM: field('spring stiffness', 'N/m'), springForceLowN: field('spring force at the inner stop', 'N') };

/** An adapter for one kind of governor: another kind is another model's case and is refused. */
function only<T extends { governorType: string }>(type: T['governorType'], read: (raw: unknown) => Validation<unknown>) {
  return (raw: unknown): { ok: true; value: T } | { ok: false; diagnostics: Diagnostic[] } => {
    const r = read(raw);
    if (!r.ok) return r;
    const value = r.value as T;
    return value.governorType === type ? { ok: true, value } : { ok: false, diagnostics: [{ code: 'other-governor', message: 'This case is for another kind of governor.', fields: ['governorType'] }] };
  };
}
const shared = { topicId: metadata.id, modelVersion: metadata.modelApiVersion, upstream: metadata.modelDependencies, conventionId: CONVENTION_ID, solver: { method: { label: 'method', unitSI: '', value: 'closed form' } } };

export const porterRun = defineStructuredStaticRun({ ...shared, modelId: 'd11-governor', parameters: PORTER, read: only<PorterInput>('porter', validateGovernor), solve: (p) => solveGovernor(p) });
export const hartnellRun = defineStructuredStaticRun({ ...shared, modelId: 'd11-governor', parameters: HARTNELL, read: only<HartnellInput>('hartnell', validateGovernor), solve: (p) => solveGovernor(p) });
export const sleeveRun = defineStructuredStaticRun({ ...shared, modelId: 'd11-sleeve-response', parameters: SLEEVE, read: only<PorterSleeveInput>('porter', validateSleeveResponse), solve: (p) => solveSleeveResponse(p as SleeveResponseInput) });
