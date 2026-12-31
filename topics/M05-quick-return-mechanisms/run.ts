// M05 run adapter (master S2; topic SSOT 2A). It calls the M05 model and repackages the answer; it solves nothing.
// The model covers the crank and slotted lever only. `crankRadiusForRatio` is a design aid of the written problems, not of the Experiment, and is not part of a run.
import { defineSweptRun, frozenCopy, wholeRangeWith } from '../../src/shared/plant/bench/runAdapter';
import type { SweepDomain } from '../../src/shared/plant/bench/runAdapter';
import { cslPose, cslRun, validateCsl } from './model';
import type { CslParams, CslPose, CslRun } from './model';
import { metadata } from './topic';

export type ShaperPositionInput = Readonly<{ centreDistanceM: number; crankM: number; leverM: number; rodM: number; omegaRadS: number }>;
export type ShaperRunData = SweepDomain & { readonly results: CslRun };
const crankAngle = { label: 'crank angle', unitSI: 'rad', minSI: 0, maxSI: 2 * Math.PI } as const;
const modelInput = (p: ShaperPositionInput): CslParams => ({ d: p.centreDistanceM, r: p.crankM, L: p.leverM, rodLength: p.rodM, omega: p.omegaRadS });

export const shaperPositionRun = defineSweptRun<ShaperPositionInput, ShaperRunData, CslPose>({
  topicId: metadata.id,
  modelId: 'shaper-position',
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: 'M05-xy-ccw-v1',
  parameters: {
    centreDistanceM: { label: 'distance from the lever pivot to the crank centre', unitSI: 'm' },
    crankM: { label: 'crank radius', unitSI: 'm' },
    leverM: { label: 'distance from the lever pivot to the rod pin', unitSI: 'm' },
    rodM: { label: 'rod length', unitSI: 'm' },
    omegaRadS: { label: 'crank speed, anticlockwise', unitSI: 'rad/s' },
  },
  solver: { method: { label: 'method', unitSI: '', value: 'closed form' } },
  coordinate: crankAngle,
  refuse: (p) => {
    const v = validateCsl(modelInput(p));
    return v.ok ? null : v.reason;
  },
  // Every input the model accepts has a pose at every crank angle: the crank is shorter than the centre distance and the rod longer than the lever.
  solve: (p) => wholeRangeWith(crankAngle, true, cslRun(modelInput(p))),
  at: (p, theta) => ({ status: 'valid', data: frozenCopy(cslPose(cslRun(modelInput(p)), theta)), diagnostics: [] }),
});
