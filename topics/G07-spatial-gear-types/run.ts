// G07 run adapters (master S2; topic SSOT 2.6): one static run for each kind of pair. They call the G07 model and repackage the answer; they solve nothing.
// Every parameter of a run is a number. The choice of a kind of gear from the shaft layout is a teaching task and is not recorded as a run.
import { defineStaticRun } from '../../src/shared/plant/bench/runAdapter';
import type { Diagnostic, Outcome } from '../../src/shared/scientific-run';
import { CONVENTION_ID, solveBevel, solveHelical, solveWorm } from './model';
import type { BevelInput, HelicalInput, WormInput } from './model';
import { metadata } from './topic';

const common = { topicId: metadata.id, modelVersion: metadata.modelApiVersion, upstream: metadata.modelDependencies, conventionId: CONVENTION_ID, solver: { method: { label: 'method', unitSI: '', value: 'closed form' } } } as const;
const reason = (r: Outcome<unknown>): string | null => (r.status === 'invalid-input' ? (r.diagnostics[0] as Diagnostic).message : null);
const teeth = { teeth1: { label: 'teeth of the driver', unitSI: '1' }, teeth2: { label: 'teeth of the driven gear', unitSI: '1' } } as const;

export type HelicalRunInput = Readonly<{ normalModuleM: number; teeth1: number; teeth2: number; centreDistanceM: number; omega1RadS: number }>;
const helical = (p: HelicalRunInput): HelicalInput => ({ normalModule_m: p.normalModuleM, z1: p.teeth1, z2: p.teeth2, centreDistance_m: p.centreDistanceM, omega1_rad_s: p.omega1RadS });
export const helicalRun = defineStaticRun({
  ...common, modelId: 'spatial-pairs-helical',
  parameters: { normalModuleM: { label: 'normal module', unitSI: 'm' }, ...teeth, centreDistanceM: { label: 'centre distance', unitSI: 'm' }, omega1RadS: { label: 'driver speed, anticlockwise positive', unitSI: 'rad/s' } },
  refuse: (p: HelicalRunInput) => reason(solveHelical(helical(p))),
  solve: (p) => solveHelical(helical(p)),
});

export type BevelRunInput = Readonly<{ shaftAngleRad: number; teeth1: number; teeth2: number; omega1RadS: number }>;
const bevel = (p: BevelRunInput): BevelInput => ({ shaftAngle_rad: p.shaftAngleRad, z1: p.teeth1, z2: p.teeth2, omega1_rad_s: p.omega1RadS });
export const bevelRun = defineStaticRun({
  ...common, modelId: 'spatial-pairs-bevel',
  parameters: { shaftAngleRad: { label: 'shaft angle', unitSI: 'rad' }, ...teeth, omega1RadS: { label: 'driver speed; only its size is used', unitSI: 'rad/s' } },
  refuse: (p: BevelRunInput) => reason(solveBevel(bevel(p))),
  solve: (p) => solveBevel(bevel(p)),
});

export type WormRunInput = Readonly<{ wormStarts: number; wheelTeeth: number; axialModuleM: number; wormPitchDiameterM: number; omegaWormRadS: number }>;
const worm = (p: WormRunInput): WormInput => ({ wormStarts: p.wormStarts, wheelTeeth: p.wheelTeeth, axialModule_m: p.axialModuleM, wormPitchDiameter_m: p.wormPitchDiameterM, omegaWorm_rad_s: p.omegaWormRadS });
export const wormRun = defineStaticRun({
  ...common, modelId: 'spatial-pairs-worm',
  parameters: { wormStarts: { label: 'starts of the worm', unitSI: '1' }, wheelTeeth: { label: 'teeth of the wheel', unitSI: '1' }, axialModuleM: { label: 'axial module', unitSI: 'm' }, wormPitchDiameterM: { label: 'pitch diameter of the worm', unitSI: 'm' }, omegaWormRadS: { label: 'worm speed; only its size is used', unitSI: 'rad/s' } },
  refuse: (p: WormRunInput) => reason(solveWorm(worm(p))),
  solve: (p) => solveWorm(worm(p)),
});
