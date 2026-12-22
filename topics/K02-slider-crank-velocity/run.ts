// K02 run adapter (master S2; topic SSOT 2.1). It calls the K02 model and repackages the answer; it solves nothing.
import { defineSweptRun, millimetres, outcomeOf, rangeFromPositions } from '../../src/shared/plant/bench/runAdapter';
import { reachOf, velocitiesAt } from './model';
import { metadata } from './topic';

export type SliderCrankVelocityInput = Readonly<{ crankM: number; rodM: number; omegaRadS: number }>;
const crankAngle = { label: 'crank angle from the extended stop', unitSI: 'rad', minSI: 0, maxSI: 2 * Math.PI } as const;
const at = (p: SliderCrankVelocityInput, theta: number) => velocitiesAt(millimetres(p.crankM), millimetres(p.rodM), theta, p.omegaRadS);

export const sliderCrankVelocityRun = defineSweptRun({
  topicId: metadata.id,
  modelId: 'slider-crank-velocity',
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: 'K-xy-ccw-v1',
  parameters: {
    crankM: { label: 'crank radius', unitSI: 'm', inMillimetres: true },
    rodM: { label: 'rod length', unitSI: 'm', inMillimetres: true },
    omegaRadS: { label: 'crank speed, counter-clockwise positive', unitSI: 'rad/s' },
  },
  // Topic SSOT 2.1, Method: closed form; the greatest speed from a grid, then golden section, then stationaryAngle.
  solver: {
    method: { label: 'method', unitSI: '', value: 'closed form' },
    peakGrid: { label: 'crank positions per turn in the search for a greatest speed', unitSI: '1', value: 3600 },
    peakIterations: { label: 'golden-section refinement steps at most', unitSI: '1', value: 200 },
    peakTolerance: { label: 'width of the interval at which refinement stops', unitSI: 'rad', value: 1e-14 },
    peakAngle: { label: 'angle of the greatest speed', unitSI: '', value: 'analytic stationary angle, when it lies in the best grid step' },
  },
  coordinate: crankAngle,
  // At crank angle 0 only the lengths or the speed can be refused.
  refuse: (p: SliderCrankVelocityInput) => {
    const v = at(p, 0);
    return v.status === 'invalid-input' ? (v.message ?? 'The inputs are outside the range of the model.') : null;
  },
  // A rod no longer than the crank gives an event-limited run; its angles then answer 'infeasible' or 'singular' (K02-F21, K02-F22).
  solve: (p) => rangeFromPositions(crankAngle, reachOf(millimetres(p.crankM), millimetres(p.rodM)) ?? { status: 'invalid-input' }),
  at: (p, theta) =>
    outcomeOf(at(p, theta), {
      singular: 'The rod is at right angles to the stroke, so the speeds are not fixed here.',
      infeasible: 'The rod cannot reach the stroke line at this crank angle.',
    }),
});
