// F04 run adapters (master S2; topic SSOT 2.6, 2.8, 4.1). They call the F04 model and repackage its answer; they solve nothing.
// Two records are kept apart: a clutch case (with its optional slip), queried by the time since the clutch was let in, and a sizing result.
// The clutch input holds words, a flag and a slip case, so it uses the structured swept adapter. Its coordinate has no useful upper
// bound of its own (a slip may be long), so the adapter takes any exact whole-number range and the model refuses a time past
// 1.5 slip times of the case (`f04.time-out-of-range`).
import { defineStaticRun, defineStructuredSweptRun } from '../../src/shared/plant/bench/runAdapter';
import type { Run } from '../../src/shared/scientific-run';
import { CONVENTION_ID, MODEL_ID, MODEL_VERSION, query, size, solveClutch, validate } from './model';
import type { F04Data, F04Input, F04SizeInput } from './model';
import { metadata } from './topic';

export type ClutchRunInput = F04Input;

export const clutchRun = defineStructuredSweptRun({
  topicId: metadata.id,
  modelId: MODEL_ID,
  modelVersion: MODEL_VERSION,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    clutch: { label: 'kind of clutch', unitSI: '' },
    discsDrivingSide: { label: 'discs on the engine side', unitSI: '1' },
    discsDrivenSide: { label: 'discs on the gearbox side', unitSI: '1' },
    springForceN: { label: 'spring force along the shaft', unitSI: 'N' },
    mu: { label: 'coefficient of friction', unitSI: '1' },
    innerRadiusM: { label: 'inner radius', unitSI: 'm' },
    outerRadiusM: { label: 'outer radius', unitSI: 'm' },
    halfAngleRad: { label: 'half-angle of a cone face', unitSI: 'rad' },
    faceCondition: { label: 'condition of the faces', unitSI: '' },
    engaged: { label: 'whether the clutch is let in', unitSI: '' },
    demandedTorqueNm: { label: 'torque asked of the clutch', unitSI: 'N·m' },
    speedRevPerMin: { label: 'shaft speed', unitSI: 'rev/min' },
    slip: { label: 'slip case', unitSI: '' },
  },
  solver: {},
  read: validate,
  solve: (p: ClutchRunInput) => solveClutch(p),
  coordinate: { label: 'time since the clutch was let in', unitSI: 's', minSI: 0, maxSI: Number.MAX_SAFE_INTEGER },
  at: (p, timeS) => query({ input: { parametersSI: p }, result: solveClutch(p) } as Run<F04Input, F04Data>, timeS),
});

export type SizeRunInput = Readonly<{ [K in keyof F04SizeInput]: number }>;

export const sizeRun = defineStaticRun({
  topicId: metadata.id,
  modelId: `${MODEL_ID}-sizing`,
  modelVersion: MODEL_VERSION,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    targetTorqueNm: { label: 'torque to be carried', unitSI: 'N·m' },
    pairs: { label: 'pairs of rubbing faces', unitSI: '1' },
    mu: { label: 'coefficient of friction', unitSI: '1' },
    pressureLimitPa: { label: 'largest allowed pressure', unitSI: 'Pa' },
    radiusRatio: { label: 'outer radius divided by inner radius', unitSI: '1' },
  },
  solver: { assumption: { label: 'pressure assumption', unitSI: '', value: 'uniform wear' } },
  refuse: (p: SizeRunInput) => {
    const r = size(p);
    return r.status === 'valid' ? null : r.diagnostics[0]!.message;
  },
  solve: (p) => size(p),
});
