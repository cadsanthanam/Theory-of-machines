// K01 run adapter (master S2; topic SSOT 2.1). It calls the K01 model and repackages the answer; it solves nothing.
import { defineSweptRun, millimetres, outcomeOf, rangeFromPositions } from '../../src/shared/plant/bench/runAdapter';
import { runOf, validateInput } from '../M03-four-bar/model';
import { rigInput, SINGULAR_RELATIVE, velocitiesAt, velocitiesFromPose } from './model';
import { metadata } from './topic';

export type FourBarVelocityInput = Readonly<{
  crankM: number; couplerM: number; rockerM: number; frameM: number;
  /** +1 open assembly (B above the frame line), -1 crossed. */
  branch: number;
  omega2RadS: number;
  /** Place of the point P on the coupler, as a fraction of AB from A. */
  couplerFraction: number;
}>;
const lengths = (p: FourBarVelocityInput) =>
  [millimetres(p.crankM), millimetres(p.couplerM), millimetres(p.rockerM), millimetres(p.frameM)] as const;
const branchOf = (p: FourBarVelocityInput) => p.branch as 1 | -1;
// Any pose with links at right angles: it lets the model itself judge the crank speed, whatever the lengths.
const SQUARE = { O2: [0, 0], A: [0, 1], B: [1, 1], O4: [1, 0] } as const;
const crankAngle = { label: 'crank angle', unitSI: 'rad', minSI: 0, maxSI: 2 * Math.PI } as const;

/** The bench hands this grid to the model's search; the model's own default is the same (tests/run.test.ts). */
export const PEAK_GRID = 3600;
export const fourBarVelocityRun = defineSweptRun({
  topicId: metadata.id,
  modelId: 'four-bar-velocity',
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
    couplerFraction: { label: 'place of the coupler point from A', unitSI: '1' },
  },
  // Topic SSOT 2.1, Method: one closed-form solve; greatest speeds from a grid, then golden section.
  solver: {
    method: { label: 'method', unitSI: '', value: 'closed form, 2 x 2 linear solve' },
    singularRelative: { label: 'relative determinant taken as singular', unitSI: '1', value: SINGULAR_RELATIVE },
    peakGrid: { label: 'crank positions per turn in the search for a greatest speed', unitSI: '1', value: PEAK_GRID },
    peakIterations: { label: 'golden-section refinement steps', unitSI: '1', value: 200 },
  },
  coordinate: crankAngle,
  refuse: (p: FourBarVelocityInput) =>
    validateInput({ ...rigInput(lengths(p), branchOf(p)), couplerU: p.couplerFraction }) ??
    velocitiesFromPose(SQUARE, p.omega2RadS).message ??
    null,
  solve: (p) => rangeFromPositions(crankAngle, runOf(rigInput(lengths(p), branchOf(p)))),
  at: (p, theta) =>
    outcomeOf(velocitiesAt(lengths(p), theta, p.omega2RadS, p.couplerFraction, branchOf(p)), {
      singular: 'The coupler and the rocker are in one line, so their speeds are not fixed here.',
      infeasible: 'The links cannot reach this crank angle.',
    }),
});
