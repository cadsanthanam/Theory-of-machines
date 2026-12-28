// F07 run adapter (master S2; topic SSOT 2.6 to 2.8). It calls the F07 model and repackages the answer; it solves nothing.
// The inputs are words and numbers that differ with the device, so the run takes the model's own parameter object, checked by the
// model's own rules. The tension ratio comes from the belt topic's model, whose version is recorded.
import { defineStructuredSweptRun } from '../../src/shared/plant/bench/runAdapter';
import type { Field } from '../../src/shared/plant/bench/runAdapter';
import { CONVENTION_ID, MODEL_ID, query, solveBrake, validate } from './model';
import type { F07Data, F07Input, F07Sample } from './model';
import { metadata } from './topic';

/**
 * The angle round a band or a rope from its slack end. The end of this range is ten turns, the longest wrap the model takes; the
 * model itself refuses an angle beyond the wrap of the run.
 */
export const WRAP_ANGLE = { label: 'angle round the wrap from the slack end', unitSI: 'rad', minSI: 0, maxSI: 20 * Math.PI, roundedBounds: true } as const;

type Key<T> = T extends T ? keyof T : never;
const PARAMETERS: Record<Key<F07Input>, Field> = {
  device: { label: 'device: block, band or rope', unitSI: '' },
  drumSense: { label: 'way the drum turns: ccw or cw', unitSI: '' },
  drumSpeedRadS: { label: 'drum speed', unitSI: 'rad/s' },
  effortMode: { label: 'what is given: the pull or the torque', unitSI: '' },
  pullN: { label: 'pull on the lever', unitSI: 'N' },
  targetTorqueNm: { label: 'braking torque wanted', unitSI: 'N·m' },
  leverArmM: { label: 'distance from the pivot to the pull', unitSI: 'm' },
  blockArmM: { label: 'distance from the pivot to the block', unitSI: 'm' },
  faceHeightM: { label: 'height of the pivot above the rubbing face', unitSI: 'm' },
  bandArmM: { label: 'distance from the pivot to the line of the band', unitSI: 'm' },
  drumRadiusM: { label: 'radius of the drum', unitSI: 'm' },
  mu: { label: 'coefficient of friction', unitSI: '1' },
  wrapRad: { label: 'angle of wrap', unitSI: 'rad' },
  ropeMode: { label: 'what is given for the rope: two readings or the grip', unitSI: '' },
  deadWeightN: { label: 'dead weight', unitSI: 'N' },
  springReadingN: { label: 'spring balance reading', unitSI: 'N' },
  ropeTurns: { label: 'turns of rope', unitSI: '1' },
  ropeMu: { label: 'coefficient of friction of the rope', unitSI: '1' },
  drumDiameterM: { label: 'diameter of the drum', unitSI: 'm' },
  ropeDiameterM: { label: 'diameter of the rope', unitSI: 'm' },
};

export const brakeRun = defineStructuredSweptRun<F07Input, F07Data, F07Sample>({
  topicId: metadata.id,
  modelId: MODEL_ID,
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: PARAMETERS,
  // The specification's solver configuration is empty (SSOT 2.2); the shared adapter adds the belt model's version to it.
  solver: {},
  coordinate: WRAP_ANGLE,
  read: (raw) => validate(raw),
  solve: solveBrake,
  // The model's query reads only the parameters and the result of a run, so both are rebuilt from the parameters here.
  at: (p, psiRad): ReturnType<typeof query> => query({ runId: '', input: brakeRun.snapshot(p), result: solveBrake(p) }, psiRad),
});
