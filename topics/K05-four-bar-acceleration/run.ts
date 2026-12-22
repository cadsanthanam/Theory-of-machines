// K05 run adapter (master S2; topic SSOT 2.1). It calls the K05 model and repackages the answer; it solves nothing.
import { defineSweptRun, millimetres, outcomeOf, rangeFromPositions } from '../../src/shared/plant/bench/runAdapter';
import { SINGULAR_RELATIVE } from '../K01-relative-velocity-four-bar/model';
import { runOf, validateInput } from '../M03-four-bar/model';
import { accelerationsAt, accelerationsFromPose, rigInput } from './model';
import { metadata } from './topic';

export type FourBarAccelerationInput = Readonly<{
  crankM: number; couplerM: number; rockerM: number; frameM: number;
  /** +1 open assembly (B above the frame line), -1 crossed. */
  branch: number;
  omega2RadS: number;
  alpha2RadS2: number;
}>;
const lengths = (p: FourBarAccelerationInput) =>
  [millimetres(p.crankM), millimetres(p.couplerM), millimetres(p.rockerM), millimetres(p.frameM)] as const;
const branchOf = (p: FourBarAccelerationInput) => p.branch as 1 | -1;
// Any pose with links at right angles: it lets the model itself judge the crank's speed and acceleration, whatever the lengths.
const SQUARE = { O2: [0, 0], A: [0, 1], B: [1, 1], O4: [1, 0] } as const;
const crankAngle = { label: 'crank angle', unitSI: 'rad', minSI: 0, maxSI: 2 * Math.PI } as const;

export const fourBarAccelerationRun = defineSweptRun({
  topicId: metadata.id,
  modelId: 'four-bar-acceleration',
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: 'K-xy-ccw-v1',
  parameters: {
    crankM: { label: 'crank length', unitSI: 'm', inMillimetres: true },
    couplerM: { label: 'coupler length', unitSI: 'm', inMillimetres: true },
    rockerM: { label: 'rocker length', unitSI: 'm', inMillimetres: true },
    frameM: { label: 'frame length', unitSI: 'm', inMillimetres: true },
    branch: { label: 'assembly, +1 open or -1 crossed', unitSI: '1' },
    omega2RadS: { label: 'crank speed, counter-clockwise positive', unitSI: 'rad/s' },
    alpha2RadS2: { label: 'crank angular acceleration, counter-clockwise positive', unitSI: 'rad/s²' },
  },
  // Topic SSOT 2.1, Method: the velocity solve of K01, then one more with the same determinant.
  solver: {
    method: { label: 'method', unitSI: '', value: 'closed form, two 2 x 2 linear solves' },
    singularRelative: { label: 'relative determinant taken as singular', unitSI: '1', value: SINGULAR_RELATIVE },
  },
  coordinate: crankAngle,
  refuse: (p: FourBarAccelerationInput) =>
    validateInput(rigInput(lengths(p), branchOf(p))) ?? accelerationsFromPose(SQUARE, p.omega2RadS, p.alpha2RadS2).message ?? null,
  solve: (p) => rangeFromPositions(crankAngle, runOf(rigInput(lengths(p), branchOf(p)))),
  at: (p, theta) =>
    outcomeOf(accelerationsAt(lengths(p), theta, p.omega2RadS, p.alpha2RadS2, branchOf(p)), {
      singular: 'The coupler and the rocker are in one line, so their accelerations are not fixed here.',
      infeasible: 'The links cannot reach this crank angle.',
    }),
});
