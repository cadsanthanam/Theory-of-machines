// K03 run adapter (master S2; topic SSOT 2.1). It calls the K03 model and repackages the answer; it solves nothing.
import { defineSweptRun, millimetres, outcomeOf, wholeRange } from '../../src/shared/plant/bench/runAdapter';
import { velocitiesAt } from './model';
import type { Shaper } from './model';
import { metadata } from './topic';

export type ShaperVelocityInput = Readonly<{ centreDistanceM: number; crankM: number; leverM: number; rodM: number; omegaRadS: number }>;
const crankAngle = { label: 'crank angle', unitSI: 'rad', minSI: 0, maxSI: 2 * Math.PI } as const;
const shaper = (p: ShaperVelocityInput): Shaper => ({
  dMm: millimetres(p.centreDistanceM), rMm: millimetres(p.crankM), LMm: millimetres(p.leverM), rodMm: millimetres(p.rodM),
});

export const shaperVelocityRun = defineSweptRun({
  topicId: metadata.id,
  modelId: 'shaper-velocity',
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: 'K-xy-ccw-v1',
  parameters: {
    centreDistanceM: { label: 'distance from the lever pivot to the crank centre', unitSI: 'm', inMillimetres: true },
    crankM: { label: 'crank radius', unitSI: 'm', inMillimetres: true },
    leverM: { label: 'distance from the lever pivot to the rod pin', unitSI: 'm', inMillimetres: true },
    rodM: { label: 'rod length', unitSI: 'm', inMillimetres: true },
    omegaRadS: { label: 'crank speed, counter-clockwise', unitSI: 'rad/s' },
  },
  // Topic SSOT 2.1, Method: closed form; the greatest speeds from a grid, then golden section.
  solver: {
    method: { label: 'method', unitSI: '', value: 'closed form' },
    peakGrid: { label: 'crank positions per turn in the search for a greatest speed', unitSI: '1', value: 3600 },
    peakIterations: { label: 'golden-section refinement steps at most', unitSI: '1', value: 200 },
    peakTolerance: { label: 'width of the interval at which refinement stops', unitSI: 'rad', value: 1e-14 },
  },
  coordinate: crankAngle,
  // A reversed crank is refused as the model refuses it today (K03-F19 is open).
  refuse: (p: ShaperVelocityInput) => velocitiesAt(shaper(p), 0, p.omegaRadS).message ?? null,
  solve: () => wholeRange(crankAngle, true),
  at: (p, theta) => outcomeOf(velocitiesAt(shaper(p), theta, p.omegaRadS)),
});
