// C01 run adapter (master S2; topic SSOT 2.6). It calls the C01 disc-cam model and repackages the answer; it solves nothing.
// The tip of the follower is a word, not a number, so the parameters are read by the model's own check and recorded as it returns them.
// The word sorting of followers (classifyFollower) has no cam and no position, so it has no run.
import { defineStructuredSweptRun } from '../../src/shared/plant/bench/runAdapter';
import { CONVENTION_ID, MODEL_ID, query, solve, validate } from './model';
import type { DiscCamInput } from './model';
import { metadata } from './topic';

export const discCamRun = defineStructuredSweptRun({
  topicId: metadata.id,
  modelId: MODEL_ID,
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters: {
    tip: { label: 'end of the follower: knife edge, roller or flat face', unitSI: '' },
    R: { label: 'radius of the disc', unitSI: 'm' },
    q: { label: 'turning centre from the disc centre', unitSI: 'm' },
    e: { label: 'follower line from the turning centre, to the right positive', unitSI: 'm' },
    Rr: { label: 'radius of the roller', unitSI: 'm' },
  },
  // The specification names no solver setting: only the versions of other topics' models are recorded.
  solver: {},
  coordinate: { label: 'cam angle, anticlockwise from the starting position', unitSI: 'rad', minSI: 0, maxSI: 2 * Math.PI, roundedBounds: true },
  read: validate,
  solve: (p: DiscCamInput) => solve(p),
  at: (p, theta) => query(p, theta),
});
