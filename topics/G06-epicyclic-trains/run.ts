// G06 run adapter (master S2; topic SSOT 2.6). It calls the G06 model and repackages the answer; it solves nothing.
// A run's parameters are all numbers and always the same ones. Members, layouts and kinds are recorded as the codes below; 0 means "not used".
// With a torque member the run holds the torques of the ideal train; without one it holds the speeds.
import { defineStaticRun } from '../../src/shared/plant/bench/runAdapter';
import type { Outcome } from '../../src/shared/scientific-run';
import { CONVENTION_ID } from '../G01-gear-terminology-ratio/model';
import { solveEpicyclic, solveTorques } from './model';
import type { Condition, EpicyclicInput, SimpleTrainInput, TorqueInput } from './model';
import { metadata } from './topic';

export const RUN_CONDITIONS = 3;
const SLOTS = [1, 2, 3] as const;
type Slot = (typeof SLOTS)[number];
type SlotKey = 'conditionKind' | 'conditionMember' | 'conditionWith' | 'conditionOmegaRadS';
export type EpicyclicRunInput = Readonly<Record<'layout' | 'teeth1' | 'teeth2' | 'teeth3' | 'teeth4' | 'moduleM' | 'planetCount' | 'torqueMember' | 'torqueNm' | `${SlotKey}${Slot}`, number>>;

/** Code k is entry k - 1. The first gear, the last gear, the arm, the planet. */
const MEMBERS = { 1: ['sun', 'ring', 'arm', 'planet'], 2: ['A', 'D', 'arm', 'planets'] } as const;
const memberOf = (p: EpicyclicRunInput, code: number) => MEMBERS[p.layout === 2 ? 2 : 1][code - 1] ?? 'unknown';
const conditionsOf = (p: EpicyclicRunInput) => SLOTS.filter((i) => p[`conditionKind${i}`] !== 0).map((i) => {
  const member = memberOf(p, p[`conditionMember${i}`]);
  return (p[`conditionKind${i}`] === 1 ? { kind: 'speed', member, omega_rad_s: p[`conditionOmegaRadS${i}`] } : { kind: 'lock', member, with: memberOf(p, p[`conditionWith${i}`]) }) as Condition;
});
function solve(p: EpicyclicRunInput): Outcome<unknown> {
  const rest = { module_m: p.moduleM, constraints: conditionsOf(p) };
  if (p.layout === 2) return solveEpicyclic({ layout: 'two-sun-compound-planet', zA: p.teeth1, zB: p.teeth2, zC: p.teeth3, zD: p.teeth4, ...rest } as EpicyclicInput);
  const train = { layout: 'sun-planet-ring', zSun: p.teeth1, zPlanet: p.teeth2, zRing: p.teeth3, ...rest, ...(p.planetCount === 0 ? {} : { planetCount: p.planetCount }) } as SimpleTrainInput;
  return p.torqueMember === 0 ? solveEpicyclic(train) : solveTorques({ ...train, torque: { member: memberOf(p, p.torqueMember), torque_N_m: p.torqueNm } } as TorqueInput);
}
/** The run parameters of a train with at most three conditions. */
export function runInputOf(t: EpicyclicInput | TorqueInput): EpicyclicRunInput {
  const simple = t.layout === 'sun-planet-ring', names: readonly string[] = MEMBERS[simple ? 1 : 2], code = (m: string) => names.indexOf(m) + 1, torque = 'torque' in t ? t.torque : null;
  const slot = (i: Slot) => { const c = (t.constraints as readonly Condition[])[i - 1]; return { [`conditionKind${i}`]: !c ? 0 : c.kind === 'speed' ? 1 : 2, [`conditionMember${i}`]: c ? code(c.member) : 0, [`conditionWith${i}`]: c?.kind === 'lock' ? code(c.with) : 0, [`conditionOmegaRadS${i}`]: c?.kind === 'speed' ? c.omega_rad_s : 0 }; };
  return { layout: simple ? 1 : 2, ...(simple ? { teeth1: t.zSun, teeth2: t.zPlanet, teeth3: t.zRing, teeth4: 0 } : { teeth1: t.zA, teeth2: t.zB, teeth3: t.zC, teeth4: t.zD }), moduleM: t.module_m,
    planetCount: (simple ? t.planetCount : undefined) ?? 0, torqueMember: torque ? code(torque.member) : 0, torqueNm: torque?.torque_N_m ?? 0, ...slot(1), ...slot(2), ...slot(3) } as EpicyclicRunInput;
}

const field = (label: string, unitSI = '1') => ({ label, unitSI }), WHO = '1 sun or sun A, 2 ring or sun D, 3 arm, 4 planet';
const slotFields = (i: Slot) => ({
  [`conditionKind${i}`]: field(`kind of condition ${i}: 0 not used, 1 a speed, 2 two members locked together`), [`conditionMember${i}`]: field(`member of condition ${i}: ${WHO}`),
  [`conditionWith${i}`]: field(`second member of condition ${i} when it is a lock`), [`conditionOmegaRadS${i}`]: field(`speed of condition ${i}, anticlockwise positive`, 'rad/s'),
});
const parameters = {
  layout: field('layout: 1 sun, planet, ring; 2 two suns and a double planet'), teeth1: field('teeth of the sun, or of sun A'), teeth2: field('teeth of the planet, or of planet B'), teeth3: field('teeth of the ring, or of planet C'), teeth4: field('teeth of sun D; 0 for layout 1'),
  moduleM: field('module', 'm'), planetCount: field('number of planets; 0 when not asked'), torqueMember: field(`member with the given torque: 0 none, ${WHO}`), torqueNm: field('given torque from outside, anticlockwise positive', 'N·m'), ...slotFields(1), ...slotFields(2), ...slotFields(3),
} as Record<keyof EpicyclicRunInput, { label: string; unitSI: string }>;

/** A field that a run does not use must hold 0, so that one train has one run identity. */
function unusedFilled(p: EpicyclicRunInput): boolean {
  const slots = SLOTS.flatMap((i) => (p[`conditionKind${i}`] === 0 ? [p[`conditionMember${i}`], p[`conditionWith${i}`], p[`conditionOmegaRadS${i}`]] : [p[`conditionKind${i}`] === 1 ? p[`conditionWith${i}`] : p[`conditionOmegaRadS${i}`]]));
  return [...slots, ...(p.layout === 1 ? [p.teeth4] : [p.planetCount, p.torqueMember]), ...(p.torqueMember === 0 ? [p.torqueNm] : [])].some((x) => x !== 0);
}
export const epicyclicRun = defineStaticRun<EpicyclicRunInput, unknown>({
  topicId: metadata.id,
  modelId: 'epicyclic',
  modelVersion: metadata.modelApiVersion,
  upstream: metadata.modelDependencies,
  conventionId: CONVENTION_ID,
  parameters,
  solver: { method: { label: 'method', unitSI: '', value: 'closed form' } },
  refuse: (p) => {
    if (p.layout !== 1 && p.layout !== 2) return 'The layout must be 1 or 2.';
    if (SLOTS.some((i) => ![0, 1, 2].includes(p[`conditionKind${i}`]))) return 'The kind of a condition must be 0, 1 or 2.';
    if (SLOTS.some((i) => i > 1 && p[`conditionKind${i}`] !== 0 && p[`conditionKind${(i - 1) as Slot}`] === 0)) return 'Fill the conditions in order.';
    if (unusedFilled(p)) return 'A field that is not used must hold 0.';
    const r = solve(p);
    return r.status === 'invalid-input' ? r.diagnostics[0]!.message : null;
  },
  solve,
});
