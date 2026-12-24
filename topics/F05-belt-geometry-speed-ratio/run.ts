// F05 run adapter (master S2; topic SSOT 2.6, 2.8, 4.1). It calls the F05 model and repackages its answer; it solves nothing.
// The input holds two words and exactly one of the centre distance and the belt length, so it uses the structured swept adapter.
// The coordinate is the distance along the belt. The end of the belt depends on the case, so the adapter takes any exact whole-number
// range and the model alone refuses a distance off the belt (`f05.position-out-of-range`), within its own band at the two ends.
import { defineStructuredSweptRun } from '../../src/shared/plant/bench/runAdapter';
import type { Run } from '../../src/shared/scientific-run';
import { CONVENTION_ID, MODEL_ID, MODEL_VERSION, query, solveBeltDrive, validate } from './model';
import type { F05Data, F05Input } from './model';
import { metadata } from './topic';

export type BeltRunInput = F05Input;

/** Units for the export headers. A case holds the centre distance or the belt length, whichever `given` names, never both. */
const PARAMETERS = {
  drive: { label: 'open or crossed belt', unitSI: '' },
  driverDiameterM: { label: 'driver pulley diameter', unitSI: 'm' },
  drivenDiameterM: { label: 'driven pulley diameter', unitSI: 'm' },
  given: { label: 'which of the two is given', unitSI: '' },
  centreDistanceM: { label: 'distance between the shafts', unitSI: 'm' },
  beltLengthM: { label: 'belt length on the pulley radii', unitSI: 'm' },
  beltThicknessM: { label: 'belt thickness', unitSI: 'm' },
  slip: { label: 'total slip', unitSI: '1' },
  driverSpeedRadPerS: { label: 'driver speed, anticlockwise positive', unitSI: 'rad/s' },
};

export const beltRun = defineStructuredSweptRun({
  topicId: metadata.id,
  modelId: MODEL_ID,
  modelVersion: MODEL_VERSION,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: PARAMETERS,
  solver: {},
  read: validate,
  solve: (p: BeltRunInput) => solveBeltDrive(p),
  coordinate: { label: 'distance along the belt', unitSI: 'm', minSI: -Number.MAX_SAFE_INTEGER, maxSI: Number.MAX_SAFE_INTEGER },
  at: (p, lSI) => query({ input: { parametersSI: p }, result: solveBeltDrive(p) } as Run<F05Input, F05Data>, lSI),
});
