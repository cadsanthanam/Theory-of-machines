// G02 run adapter (master S2; topic SSOT 2.6). It calls the G02 model and repackages the answer; it solves nothing.
// The involute functions have no run of their own: they are pure functions that the pair and the drawing use.
import { defineSweptRun } from '../../src/shared/plant/bench/runAdapter';
import { CONVENTION_ID } from '../G01-gear-terminology-ratio/model';
import { queryMesh, solveMesh } from './model';
import type { MeshInput } from './model';
import { metadata } from './topic';

export type InvoluteMeshRunInput = Readonly<{ moduleM: number; teeth1: number; teeth2: number; cutterPressureAngleRad: number; addendumCoefficient1: number; addendumCoefficient2: number; centreDistanceM: number }>;
const inputOf = (p: InvoluteMeshRunInput): MeshInput => ({ module_m: p.moduleM, z1: p.teeth1, z2: p.teeth2, cutterPressureAngle_rad: p.cutterPressureAngleRad, addendumCoefficient1: p.addendumCoefficient1, addendumCoefficient2: p.addendumCoefficient2, centreDistance_m: p.centreDistanceM });

export const involuteMeshRun = defineSweptRun({
  topicId: metadata.id,
  modelId: 'involute-mesh',
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    moduleM: { label: 'module', unitSI: 'm' },
    teeth1: { label: 'teeth of the driver', unitSI: '1' },
    teeth2: { label: 'teeth of the driven gear', unitSI: '1' },
    cutterPressureAngleRad: { label: 'pressure angle of the cutter', unitSI: 'rad' },
    addendumCoefficient1: { label: 'addendum of the driver as a multiple of the module', unitSI: '1' },
    addendumCoefficient2: { label: 'addendum of the driven gear as a multiple of the module', unitSI: '1' },
    centreDistanceM: { label: 'centre distance in use', unitSI: 'm' },
  },
  solver: { method: { label: 'method', unitSI: '', value: 'closed form' } },
  // One turn either way holds every contact interval of the model's domain; the interval of a run is its validTurnInterval_rad.
  coordinate: { label: 'turn of the driver from pitch-point contact', unitSI: 'rad', minSI: -2 * Math.PI, maxSI: 2 * Math.PI },
  refuse: (p: InvoluteMeshRunInput) => {
    const r = solveMesh(inputOf(p));
    return r.status === 'invalid-input' ? r.diagnostics[0]!.message : null;
  },
  solve: (p) => solveMesh(inputOf(p)),
  at: (p, turn) => queryMesh(inputOf(p), turn),
});
