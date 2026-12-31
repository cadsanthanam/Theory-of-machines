// G04 run adapter (master S2; topic SSOT 2.6). It calls the G04 model and repackages the answer; it solves nothing.
import { defineStaticRun } from '../../src/shared/plant/bench/runAdapter';
import { CONVENTION_ID } from '../G01-gear-terminology-ratio/model';
import { checkPair } from './model';
import type { PairCheckInput } from './model';
import { metadata } from './topic';

export type InterferenceRunInput = Readonly<{ moduleM: number; teeth1: number; teeth2: number; pressureAngleRad: number; addendumCoefficient1: number; addendumCoefficient2: number }>;
const inputOf = (p: InterferenceRunInput): PairCheckInput => ({ module_m: p.moduleM, z1: p.teeth1, z2: p.teeth2, pressureAngle_rad: p.pressureAngleRad, addendumCoefficient1: p.addendumCoefficient1, addendumCoefficient2: p.addendumCoefficient2 });

export const interferenceRun = defineStaticRun({
  topicId: metadata.id,
  modelId: 'interference',
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    moduleM: { label: 'module', unitSI: 'm' },
    teeth1: { label: 'teeth of gear 1', unitSI: '1' },
    teeth2: { label: 'teeth of gear 2', unitSI: '1' },
    pressureAngleRad: { label: 'pressure angle', unitSI: 'rad' },
    addendumCoefficient1: { label: 'addendum of gear 1 as a multiple of the module', unitSI: '1' },
    addendumCoefficient2: { label: 'addendum of gear 2 as a multiple of the module', unitSI: '1' },
  },
  solver: { method: { label: 'method', unitSI: '', value: 'closed form' } },
  refuse: (p: InterferenceRunInput) => {
    const r = checkPair(inputOf(p));
    return r.status === 'invalid-input' ? r.diagnostics[0]!.message : null;
  },
  solve: (p) => checkPair(inputOf(p)),
});
