// M04 run adapter (master S2; topic SSOT 2A). It calls the M04 model and repackages the answer; it solves nothing.
import { defineSweptRun, frozenCopy, outcomeOf, wholeRangeWith } from '../../src/shared/plant/bench/runAdapter';
import type { SweepDomain } from '../../src/shared/plant/bench/runAdapter';
import type { Outcome } from '../../src/shared/scientific-run';
import { queryAt, runOf, validateInput } from './model';
import type { Pose, Run, SliderCrankInput } from './model';
import { metadata } from './topic';

export type SliderCrankPositionInput = Readonly<{
  crankM: number; rodM: number;
  /** Height of the guide line above the crank pivot; 0 for the engine of the Experiment. */
  offsetM: number;
  /** +1 the slider to the right of the crank pin, -1 to the left. */
  branch: number;
}>;
/** The model's own answer for the whole turn, with the reachable range where the model settles it (a full turn). */
export type SliderCrankRunData = Pick<SweepDomain, 'coordinate' | 'unitSI'> & Partial<SweepDomain> & { readonly results: Run };
const crankAngle = { label: 'crank angle', unitSI: 'rad', minSI: 0, maxSI: 2 * Math.PI } as const;
const modelInput = (p: SliderCrankPositionInput): SliderCrankInput => ({ r: p.crankM, l: p.rodM, e: p.offsetM, branch: p.branch as 1 | -1 });

const OUTSIDE = 'The inputs are outside the range of the model.';
const NO_POSITION = 'The rod cannot reach the guide line at this crank angle.';
function outcomeOfPose(q: Pose): Outcome<Pose> {
  // A tangent pose has one definite position, so it is not a failure; the two assemblies meet there (as an aligned pose of M03).
  if (q.status === 'tangent')
    return { status: 'event-limited', data: frozenCopy(q), diagnostics: [{ code: 'tangent', message: 'The rod is at right angles to the guide line, and the two assemblies meet here.', fields: [] }] };
  return outcomeOf(q as Pose & { readonly status: Exclude<Pose['status'], 'tangent'> }, { infeasible: NO_POSITION });
}

export const sliderCrankPositionRun = defineSweptRun<SliderCrankPositionInput, SliderCrankRunData, Pose>({
  topicId: metadata.id,
  modelId: 'slider-crank-position',
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: 'M04-xy-ccw-v1',
  parameters: {
    crankM: { label: 'crank radius', unitSI: 'm' },
    rodM: { label: 'rod length', unitSI: 'm' },
    offsetM: { label: 'height of the guide line above the crank pivot', unitSI: 'm' },
    branch: { label: 'assembly, +1 slider to the right of the crank pin or -1 to the left', unitSI: '1' },
  },
  solver: { method: { label: 'method', unitSI: '', value: 'closed form' } },
  coordinate: crankAngle,
  // The model says only that an input is not valid; it gives no reason.
  refuse: (p) => (validateInput(modelInput(p)) ? null : OUTSIDE),
  solve: (p) => {
    const results = runOf(modelInput(p));
    switch (results.classification) {
      case 'regular':
        return wholeRangeWith(crankAngle, true, results);
      // The model finds that the crank cannot turn fully but does not say where it stops, so no interval is stated here.
      case 'event-limited':
        return {
          status: 'event-limited',
          data: { coordinate: crankAngle.label, unitSI: crankAngle.unitSI, results },
          diagnostics: [{ code: 'intervals-not-reported', message: 'The crank may not turn fully. This model does not give the crank angles at which it stops.', fields: ['intervals', 'events', 'periodic'] }],
        };
      case 'infeasible':
        return { status: 'infeasible', diagnostics: [{ code: 'infeasible', message: 'The rod cannot reach the guide line at any crank angle.', fields: ['parametersSI'] }] };
      case 'invalid-input':
        return { status: 'invalid-input', diagnostics: [{ code: 'invalid-input', message: OUTSIDE, fields: ['parametersSI'] }] };
    }
  },
  at: (p, theta) => outcomeOfPose(queryAt(modelInput(p), theta)),
});
