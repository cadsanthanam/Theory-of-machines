// K06 run adapter (master S2; topic SSOT 2.1). It calls the K06 model and repackages the answer; it solves nothing.
import { defineSweptRun, millimetres, outcomeOf, rangeFromPositions } from '../../src/shared/plant/bench/runAdapter';
import { reachOf } from '../K02-slider-crank-velocity/model';
import { accelerationsAt } from './model';
import { metadata } from './topic';

export type SliderCrankAccelerationInput = Readonly<{ crankM: number; rodM: number; omegaRadS: number; alphaRadS2: number }>;
const crankAngle = { label: 'crank angle from the extended stop', unitSI: 'rad', minSI: 0, maxSI: 2 * Math.PI } as const;
const at = (p: SliderCrankAccelerationInput, theta: number) =>
  accelerationsAt(millimetres(p.crankM), millimetres(p.rodM), theta, p.omegaRadS, p.alphaRadS2);

export const sliderCrankAccelerationRun = defineSweptRun({
  topicId: metadata.id,
  modelId: 'slider-crank-acceleration',
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: 'K-xy-ccw-v1',
  parameters: {
    crankM: { label: 'crank radius', unitSI: 'm', inMillimetres: true },
    rodM: { label: 'rod length', unitSI: 'm', inMillimetres: true },
    omegaRadS: { label: 'crank speed, counter-clockwise positive', unitSI: 'rad/s' },
    alphaRadS2: { label: 'crank angular acceleration, counter-clockwise positive', unitSI: 'rad/s²' },
  },
  // Topic SSOT 2.1, Method: closed form. The short formula is a separate, approximate function and is not part of this run.
  solver: { method: { label: 'method', unitSI: '', value: 'closed form' } },
  coordinate: crankAngle,
  // At crank angle 0 only the lengths or the crank's motion can be refused.
  refuse: (p: SliderCrankAccelerationInput) => {
    const a = at(p, 0);
    return a.status === 'invalid-input' ? (a.message ?? 'The inputs are outside the range of the model.') : null;
  },
  // The reachable angles are K02's. A rod no longer than the crank gives an event-limited run (K06-F20 is 'infeasible' at 90 degrees).
  solve: (p) => rangeFromPositions(crankAngle, reachOf(millimetres(p.crankM), millimetres(p.rodM)) ?? { status: 'invalid-input' }),
  at: (p, theta) =>
    outcomeOf(at(p, theta), {
      singular: 'The rod is at right angles to the stroke, so the accelerations are not fixed here.',
      infeasible: 'The rod cannot reach the stroke line at this crank angle.',
    }),
});
