// D04 run adapter (master S2; topic SSOT 2). It calls the D04 model and repackages the answer; it solves nothing.
import { defineStructuredSweptRun } from '../../src/shared/plant/bench/runAdapter';
import { CONVENTION_ID, MODEL_ID, d04Query, d04Run } from './model';
import type { D04Params, D04Query, D04Run } from './model';
import type { Outcome } from '../../src/shared/scientific-run';
import { metadata } from './topic';
import { PLOT_STEP_DEG } from './view';

const field = (label: string, unitSI: string) => ({ label, unitSI });

export const shaftRun = defineStructuredSweptRun<D04Params, D04Run, D04Query>({
  topicId: metadata.id, modelId: MODEL_ID, modelVersion: metadata.modelApiVersion, upstream: metadata.modelDependencies, conventionId: CONVENTION_ID,
  parameters: { cycleSpanRad: field('crank angle of one cycle', 'rad'), single: field('torque curve of one cylinder', ''), cylinders: field('number of cylinders', '1'), firing: field('how the cylinders fire', '') },
  solver: {
    method: { label: 'method', unitSI: '', value: 'closed form and exact integration' },
    plotStepDeg: { label: 'step of the plotted curve', unitSI: 'degree', value: PLOT_STEP_DEG },
  },
  // The model's own input rules. A request it cannot support is left for the run itself to report.
  read: (raw) => {
    const checked = d04Run(raw as D04Params);
    return checked.status === 'invalid-input' ? { ok: false, diagnostics: checked.diagnostics } : { ok: true, value: raw as D04Params };
  },
  solve: d04Run,
  // One cycle is 360° or 720°; the model reads any angle round its own cycle.
  coordinate: { label: 'crank angle', unitSI: 'rad', minSI: 0, maxSI: 4 * Math.PI },
  at: (p: D04Params, angle: number): Outcome<D04Query> => {
    const run = d04Run(p);
    return run.status === 'valid' ? d04Query(run.data as D04Run, angle) : { status: run.status as 'invalid-input', diagnostics: run.diagnostics };
  },
});
