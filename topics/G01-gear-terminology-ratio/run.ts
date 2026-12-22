// G01 run adapter (master S2; topic SSOT 2.6). It calls the G01 model and repackages the answer; it solves nothing.
// A run's parameters are all numbers, so the kind of mesh is recorded as the sign of ω2/ω1: -1 external, +1 internal.
import { defineStaticRun } from '../../src/shared/plant/bench/runAdapter';
import { CONVENTION_ID, solvePair } from './model';
import type { Mesh, PairInput } from './model';
import { metadata } from './topic';

export type GearPairRunInput = Readonly<{ moduleM: number; teeth1: number; teeth2: number; meshSign: number; pressureAngleRad: number; omega1RadS: number; addendumCoefficient: number; dedendumCoefficient: number }>;
const meshOf = (sign: number) => (sign === -1 ? 'external' : sign === 1 ? 'internal' : 'unknown') as Mesh;
const inputOf = (p: GearPairRunInput): PairInput => ({ module_m: p.moduleM, z1: p.teeth1, z2: p.teeth2, mesh: meshOf(p.meshSign), pressureAngle_rad: p.pressureAngleRad, omega1_rad_s: p.omega1RadS, addendumCoefficient: p.addendumCoefficient, dedendumCoefficient: p.dedendumCoefficient });

export const gearPairRun = defineStaticRun({
  topicId: metadata.id,
  modelId: 'gear-pair',
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    moduleM: { label: 'module', unitSI: 'm' },
    teeth1: { label: 'teeth of the driver', unitSI: '1' },
    teeth2: { label: 'teeth of the driven gear', unitSI: '1' },
    meshSign: { label: 'kind of mesh: -1 external, +1 internal', unitSI: '1' },
    pressureAngleRad: { label: 'pressure angle', unitSI: 'rad' },
    omega1RadS: { label: 'driver speed, anticlockwise positive', unitSI: 'rad/s' },
    addendumCoefficient: { label: 'addendum as a multiple of the module', unitSI: '1' },
    dedendumCoefficient: { label: 'dedendum as a multiple of the module', unitSI: '1' },
  },
  solver: { method: { label: 'method', unitSI: '', value: 'closed form' } },
  refuse: (p: GearPairRunInput) => {
    const r = solvePair(inputOf(p));
    return r.status === 'invalid-input' ? r.diagnostics[0]!.message : null;
  },
  solve: (p) => solvePair(inputOf(p)),
});
