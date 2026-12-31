// M02 run adapter (master S2; topic SSOT 2A). It calls the M02 counting model and repackages the answer; it counts nothing.
// The drawn poses of the Experiment (mechanisms.ts) are not part of a run: their sizes are arbitrary drawing units, not SI quantities.
import { exact } from '../../src/shared/notebook-codec';
import { defineStructuredStaticRun, frozenCopy } from '../../src/shared/plant/bench/runAdapter';
import type { Diagnostic, Failure, Outcome } from '../../src/shared/scientific-run';
import { countMobility } from './model';
import type { GeometryClass, JointLocation, MobilityCase, MobilityCount, MobilityReject } from './model';
import { metadata } from './topic';

/** The topology alone. The id and the name of a case are labels, so they are not recorded. */
export type MobilityRunInput = Readonly<{ bodies: number; joints: readonly JointLocation[]; geometry: GeometryClass }>;
/** `components` is given only for a disconnected case: the separate groups of bodies, as the model lists them. */
export type MobilityRunData = MobilityCount & { readonly components?: readonly (readonly number[])[] };

const GEOMETRY: Readonly<Record<GeometryClass, true>> = {
  'not-assessed': true, 'regular-triangle': true, 'redundant-compatible': true, 'singular-locked': true, incompatible: true,
};
/** The contract's word for each refusal of the model; the model's own word stays in the diagnostic's code. */
export const STATUS_OF: Readonly<Record<MobilityReject['status'], Failure>> = {
  INVALID_CASE: 'invalid-input', DISCONNECTED_GRAPH: 'unsupported', INCOMPATIBLE_GUIDES: 'infeasible',
};
const caseOf = (p: MobilityRunInput): MobilityCase => ({ id: 'run', name: 'run', n: p.bodies, joints: p.joints, geometry: p.geometry });
/** The run parameters of a case of the model. */
export const runInputOf = (k: MobilityCase): MobilityRunInput => ({
  bodies: k.n, joints: k.joints.map(({ id, type, members }) => ({ id, type, members })), geometry: k.geometry ?? 'not-assessed',
});
const refused = (code: string, message: string, field: string): { ok: false; diagnostics: Diagnostic[] } => ({ ok: false, diagnostics: [{ code, message, fields: [field] }] });
const isJoint = (j: unknown) =>
  exact(j, ['id', 'type', 'members']) && typeof j.id === 'string' && typeof j.type === 'string' && Array.isArray(j.members) && j.members.every((m) => typeof m === 'number');

export const mobilityRun = defineStructuredStaticRun<MobilityRunInput, MobilityRunData>({
  topicId: metadata.id,
  modelId: 'planar-mobility-count',
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: 'planar-fixed-frame-v1',
  parameters: {
    bodies: { label: 'number of links, the frame included', unitSI: '1' },
    joints: { label: 'joints: name, kind (R pin, P guide, H smooth contact) and the links they join, the frame being link 0', unitSI: '' },
    geometry: { label: 'what is known about the special geometry', unitSI: '' },
  },
  solver: { method: { label: 'method', unitSI: '', value: 'exact integer count' } },
  read: (raw) => {
    if (!exact(raw, ['bodies', 'joints', 'geometry'])) return refused('input-names', 'An input is missing or is not known to this model.', 'parametersSI');
    if (typeof raw.bodies !== 'number') return refused('not-a-number', 'Every input must be a finite number.', 'bodies');
    if (!Array.isArray(raw.joints) || !raw.joints.every(isJoint)) return refused('joint-shape', 'Every joint needs a name, a kind and the numbers of the links it joins.', 'joints');
    if (typeof raw.geometry !== 'string' || !Object.hasOwn(GEOMETRY, raw.geometry)) return refused('geometry-class', 'This kind of special geometry is not known to this model.', 'geometry');
    const value = raw as unknown as MobilityRunInput, r = countMobility(caseOf(value));
    return !r.ok && STATUS_OF[r.status] === 'invalid-input' ? refused(r.status, r.reason, 'parametersSI') : { ok: true, value };
  },
  solve: (p): Outcome<MobilityRunData> => {
    const r = countMobility(caseOf(p));
    if (r.ok) return { status: 'valid', data: frozenCopy(r), diagnostics: [] };
    return {
      status: STATUS_OF[r.status],
      ...(r.components ? { data: { components: frozenCopy(r.components) } } : {}),
      diagnostics: [{ code: r.status, message: r.reason, fields: ['joints'] }],
    };
  },
});
