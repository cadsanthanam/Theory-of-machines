// C04 run adapter (master S2; topic SSOT 2.6 and 2.9). It calls the C04 swinging-roller-cam model and repackages the answer; it solves nothing.
// The swing program is a set of values of its own and the direction of turning is a word, so the parameters are read by the model's own
// check and recorded as it returns them.
import { defineStructuredSweptRun } from '../../src/shared/plant/bench/runAdapter';
import { CONVENTION_ID, query, solve, validate } from './model';
import type { SwingCamInput } from './model';
import { metadata } from './topic';

export const swingRun = defineStructuredSweptRun({
  topicId: metadata.id,
  modelId: 'swinging-roller-cam',
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    program: { label: 'swing the arm must make', unitSI: '' },
    pivotDistance: { label: 'distance of the pivot from the cam centre', unitSI: 'm' },
    armLength: { label: 'length of the arm', unitSI: 'm' },
    baseRadius: { label: 'radius of the base circle', unitSI: 'm' },
    rollerRadius: { label: 'radius of the roller', unitSI: 'm' },
    direction: { label: 'way the cam turns', unitSI: '' },
  },
  solver: { method: { label: 'method', unitSI: '', value: 'closed form and bisection' } },
  coordinate: { label: 'cam angle from the start of the rise', unitSI: 'rad', minSI: 0, maxSI: 2 * Math.PI },
  read: validate,
  solve: (p: SwingCamInput) => solve(p),
  at: (p, theta) => query(p, theta),
});
