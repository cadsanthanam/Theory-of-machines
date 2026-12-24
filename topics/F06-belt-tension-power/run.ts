// F06 run adapter (master S2; topic SSOT 2.6, 2.8, 4.1). It calls the F06 model and repackages its answer; it solves nothing.
// A case holds words (the section of the belt and the way the tensions are given) and only the keys that go with that way, so it
// uses the structured swept adapter. The query is the angle round the governing pulley from the slack end. The adapter takes any
// exact whole-number range, so that the model alone refuses a point off the arc (`f06.angle-out-of-range`).
// Where the wraps and the belt speed come from an F05 run, whatever supplies them records that run as upstream (SSOT 4.1); the
// preset holds F05's preset values as numbers, so nothing is recorded here.
import { defineStructuredSweptRun } from '../../src/shared/plant/bench/runAdapter';
import type { Run } from '../../src/shared/scientific-run';
import { CONVENTION_ID, MODEL_ID, MODEL_VERSION, query, solveBeltTension, validate } from './model';
import type { F06Data, F06Input } from './model';
import { metadata } from './topic';

export type BeltTensionRunInput = F06Input;

export const beltTensionRun = defineStructuredSweptRun({
  topicId: metadata.id,
  modelId: MODEL_ID,
  modelVersion: MODEL_VERSION,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    section: { label: 'kind of belt section', unitSI: '' },
    grooveAngleRad: { label: 'angle of the V groove', unitSI: 'rad' },
    frictionCoefficient: { label: 'coefficient of friction', unitSI: '1' },
    wrapDriverRad: { label: 'angle of wrap on the driving pulley', unitSI: 'rad' },
    wrapDrivenRad: { label: 'angle of wrap on the driven pulley', unitSI: 'rad' },
    beltMassPerMetre: { label: 'mass of the belt per metre', unitSI: 'kg/m' },
    beltSpeedMPerS: { label: 'belt speed', unitSI: 'm/s' },
    given: { label: 'way the tensions are given', unitSI: '' },
    tensionLimitN: { label: 'greatest tension allowed', unitSI: 'N' },
    initialTensionN: { label: 'initial tension', unitSI: 'N' },
    loadPowerW: { label: 'power of the load', unitSI: 'W' },
    tightTensionN: { label: 'tension on the tight side', unitSI: 'N' },
    slackTensionN: { label: 'tension on the slack side', unitSI: 'N' },
  },
  solver: {},
  read: validate,
  solve: (p: BeltTensionRunInput) => solveBeltTension(p),
  coordinate: {
    label: 'angle round the wrap from the slack end', unitSI: 'rad', minSI: -Number.MAX_SAFE_INTEGER, maxSI: Number.MAX_SAFE_INTEGER,
  },
  at: (p, psiRad) => query({ input: { parametersSI: p }, result: solveBeltTension(p) } as Run<F06Input, F06Data>, psiRad),
});
