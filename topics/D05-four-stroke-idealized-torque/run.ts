// D05 run adapter (master S2; topic SSOT 2). It calls the D05 model and repackages the answer; it solves nothing.
import { defineStructuredSweptRun } from '../../src/shared/plant/bench/runAdapter';
import { CONVENTION_ID, CYCLE_SPAN_RAD, MODEL_ID, NO_WORK_BAND, d05Query, d05Run, validateD05Params } from './model';
import type { D05Params, D05Query, D05Run } from './model';
import type { Outcome } from '../../src/shared/scientific-run';
import { metadata } from './topic';
import { PLOT_STEP_DEG } from './view';

const field = (label: string, unitSI: string) => ({ label, unitSI });

export const cycleRun = defineStructuredSweptRun<D05Params, D05Run, D05Query>({
  topicId: metadata.id, modelId: MODEL_ID, modelVersion: metadata.modelApiVersion, upstream: metadata.modelDependencies, conventionId: CONVENTION_ID,
  parameters: { strokeWorksJ: field('work of each stroke', 'J'), shape: field('shape of each stroke', ''), crankSpeedRadS: field('crank speed', 'rad/s'), cycleSpanRad: field('crank angle of one cycle', 'rad') },
  solver: {
    method: { label: 'method', unitSI: '', value: 'closed form and exact integration' },
    stateZeroRelTol: { label: 'share of the largest stroke work within which the net work is zero', unitSI: '1', value: NO_WORK_BAND },
    plotStepDeg: { label: 'step of the plotted curve', unitSI: 'degree', value: PLOT_STEP_DEG },
  },
  read: validateD05Params, solve: d05Run,
  coordinate: { label: 'crank angle', unitSI: 'rad', minSI: 0, maxSI: CYCLE_SPAN_RAD },
  at: (p: D05Params, angle: number): Outcome<D05Query> => {
    const run = d05Run(p);
    return run.status === 'valid' ? d05Query(run.data as D05Run, angle) : { status: run.status as 'invalid-input', diagnostics: run.diagnostics };
  },
});
