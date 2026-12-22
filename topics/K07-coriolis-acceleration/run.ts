// K07 run adapters (master S2; topic SSOT 2.1): the shaper drive and the plain turning arm. They call the K07 model and
// repackage the answer; they solve nothing.
import { defineSweptRun, frozenCopy, millimetres, outcomeOf, wholeRange } from '../../src/shared/plant/bench/runAdapter';
import { accelerationsAt, armAccel } from './model';
import type { Shaper } from './model';
import { metadata } from './topic';

export type ShaperAccelerationInput = Readonly<{ centreDistanceM: number; crankM: number; leverM: number; rodM: number; omegaRadS: number }>;
const crankAngle = { label: 'crank angle', unitSI: 'rad', minSI: 0, maxSI: 2 * Math.PI } as const;
const shaper = (p: ShaperAccelerationInput): Shaper => ({
  dMm: millimetres(p.centreDistanceM), rMm: millimetres(p.crankM), LMm: millimetres(p.leverM), rodMm: millimetres(p.rodM),
});
export const shaperAccelerationRun = defineSweptRun({
  topicId: metadata.id,
  modelId: 'shaper-acceleration',
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: 'K-xy-ccw-v1',
  parameters: {
    centreDistanceM: { label: 'distance from the lever pivot to the crank centre', unitSI: 'm', inMillimetres: true },
    crankM: { label: 'crank radius', unitSI: 'm', inMillimetres: true },
    leverM: { label: 'distance from the lever pivot to the rod pin', unitSI: 'm', inMillimetres: true },
    rodM: { label: 'rod length', unitSI: 'm', inMillimetres: true },
    omegaRadS: { label: 'crank speed, counter-clockwise positive', unitSI: 'rad/s' },
  },
  solver: { method: { label: 'method', unitSI: '', value: 'closed form' } },
  coordinate: crankAngle,
  refuse: (p: ShaperAccelerationInput) => accelerationsAt(shaper(p), 0, p.omegaRadS).message ?? null,
  solve: () => wholeRange(crankAngle, true),
  at: (p, theta) => outcomeOf(accelerationsAt(shaper(p), theta, p.omegaRadS)),
});

export type ArmInput = Readonly<{ omegaRadS: number; slideMS: number }>;
// armAccel answers for any numbers, so the ranges are those of topic SSOT 2.2.
const ARM_OMEGA = 100, ARM_SLIDE = 10;
const blockDistance = { label: 'distance of the block from the pivot', unitSI: 'm', minSI: 0.05, maxSI: 1, roundedBounds: true } as const;
export const armRun = defineSweptRun({
  topicId: metadata.id,
  modelId: 'turning-arm-acceleration',
  modelVersion: metadata.modelApiVersion,
  // armAccel calls no other topic's model.
  upstream: [],
  conventionId: 'K-xy-ccw-v1',
  parameters: {
    omegaRadS: { label: 'arm speed, counter-clockwise positive', unitSI: 'rad/s' },
    slideMS: { label: 'sliding speed of the block, outward positive', unitSI: 'm/s' },
  },
  solver: { method: { label: 'method', unitSI: '', value: 'closed form' } },
  coordinate: blockDistance,
  refuse: (p: ArmInput) =>
    Math.abs(p.omegaRadS) > ARM_OMEGA
      ? 'The arm speed must be at most 100 rad/s in size.'
      : Math.abs(p.slideMS) > ARM_SLIDE
        ? 'The sliding speed must be at most 10 m/s in size.'
        : null,
  solve: () => wholeRange(blockDistance, false),
  at: (p, rho) => ({ status: 'valid', data: frozenCopy(armAccel({ omega: p.omegaRadS, rho, s: p.slideMS })), diagnostics: [] }),
});
