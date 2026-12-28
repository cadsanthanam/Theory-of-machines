// F08 run adapter (master S2; topic SSOT 2.6 to 2.8). It calls the F08 model and repackages the answer; it solves nothing.
// The inputs are words and numbers that differ with the length mode, so the run takes the model's own parameter object, checked by
// the model's own rules. F08 imports no other topic's model.
import { defineStructuredSweptRun } from '../../src/shared/plant/bench/runAdapter';
import type { Field } from '../../src/shared/plant/bench/runAdapter';
import type { Outcome, Run } from '../../src/shared/scientific-run';
import { CONVENTION_ID, MODEL_ID, query, snapshotOf, solve, validate } from './model';
import type { Params, QueryData, RunData } from './model';
import { metadata } from './topic';

/** The angle the driving sprocket has turned since a change of pin: one turn, both ends included. */
export const SPROCKET_ANGLE = { label: 'angle the driver has turned since a change of pin', unitSI: 'rad', minSI: 0, maxSI: 2 * Math.PI, roundedBounds: true } as const;

type Key<T> = T extends T ? keyof T : never;
const PARAMETERS: Record<Key<Params>, Field> = {
  pitchM: { label: 'chain pitch', unitSI: 'm' },
  driverTeeth: { label: 'teeth on the driver', unitSI: '1' },
  drivenTeeth: { label: 'teeth on the driven sprocket', unitSI: '1' },
  driverSpeedRadS: { label: 'driver speed, counter-clockwise positive', unitSI: 'rad/s' },
  lengthMode: { label: 'what is given for the length: none, centres or links', unitSI: '' },
  centreDistanceM: { label: 'distance between the shaft centres', unitSI: 'm' },
  links: { label: 'number of links', unitSI: '1' },
  rippleTargetShare: { label: 'ripple to stay below, as a share', unitSI: '1' },
};

const swept = defineStructuredSweptRun<Params, RunData, QueryData>({
  topicId: metadata.id,
  modelId: MODEL_ID,
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: PARAMETERS,
  // No setting: the model's solver configuration is the empty record, so the model accepts this run's snapshot as it is.
  solver: {},
  coordinate: SPROCKET_ANGLE,
  read: (raw) => validate(raw),
  solve: (p) => solve(snapshotOf(p)),
  // The model's query reads only the parameters and the result of a run, so both are rebuilt from the parameters here.
  at: (p, chiRad): Outcome<QueryData> => query({ runId: '', input: snapshotOf(p), result: solve(snapshotOf(p)) }, chiRad),
});

export const chainRun = {
  ...swept,
  model: {
    ...swept.model,
    /**
     * The shared adapter answers no query on an infeasible run. Here the driver turns all the same when only the chain length cannot
     * be had (topic SSOT 2.6), so such a run is asked as a turning one.
     */
    query(run: Run<Params, RunData>, chiRad: number): Outcome<QueryData> {
      if (run.result.status !== 'infeasible') return swept.model.query(run, chiRad);
      return swept.model.query({ ...run, result: { status: 'valid', data: run.result.data as RunData, diagnostics: [] } }, chiRad);
    },
  },
};
