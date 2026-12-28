// D01 written sections against draft/fixtures.json, which the Python reference writes without the model: the engines used,
// every answer and slip, every number printed in the text, and the rules for questions and feedback.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import type { GearProblem } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import type { NumberField } from '../../../src/shared/learning/grade';
import file from '../draft/fixtures.json';
import { CASES, HINTS, P008_RPM, TITLES, items, practice, worked } from '../content';
import type { CaseId } from '../content';
import { ACTIVITIES, FIGURES, lesson } from '../lesson';
import { metadata } from '../topic';

type Fixture = { id: string; inputs: Record<string, unknown>; expected: Record<string, { value: unknown }>; partB?: Record<string, number> };
const fixtures = file.fixtures as unknown as Fixture[], written = file.written as Record<string, { value: number }>;
const fixture = (id: string) => fixtures.find((c) => c.id === 'D01-' + id)!;
const value = (id: string, key: string): number => { const v = fixture(id).expected[key]?.value; if (typeof v !== 'number') throw new Error(`${id} has no ${key}`); return v; };
const slip = (key: string): number => { const v = written[key]?.value; if (typeof v !== 'number') throw new Error('no written number ' + key); return v; };

const all = [...worked, ...practice, ...items], byId = (id: string) => all.find((p) => p.id === 'D01-' + id)!;
const answers = (p: GearProblem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));
const DEG = Math.PI / 180, RPM = (2 * Math.PI) / 60;

/** Which fixture holds each problem's engine. */
const SOURCE: Readonly<Record<CaseId, string>> = { P001: 'F3', P002: 'F10', P003: 'F3', P004: 'F10', P005: 'F4', P006: 'F11', P007: 'F5a', P008: 'F12', P101: 'F13', P102: 'F14', P103: 'F15', P104: 'F16', P105: 'F17', P106: 'F18', P107: 'F19', P108: 'F20' };
/** Which fixture value each number field asks for: [fixture, key, tolerance: absolute part, relative part]. */
type Want = readonly [string, string, number, number];
const F = (id: string, key: string, rtol = 0.005): Want => [id, key, 0.5, rtol];
const T = (id: string, rtol = 0.005): Want => [id, 'crankTorqueNm', 0.05, rtol];
const WANT: Readonly<Record<string, Record<string, Want>>> = {
  P001: { inertiaForce: F('F3', 'inertiaForceAwayFromShaftN'), pistonEffort: F('F3', 'pistonEffortTowardShaftN', 0.002) },
  P002: { inertiaForce: F('F10', 'inertiaForceAwayFromShaftN'), pistonEffort: F('F10', 'pistonEffortTowardShaftN') },
  P003: { rodForce: F('F3', 'rodForceCompressionN'), sideThrust: F('F3', 'wallForceOnPistonYN'), crankPinEffort: F('F3', 'crankPinEffortN'), radialForce: F('F3', 'crankRadialForceTowardShaftN') },
  P004: { rodForce: F('F10', 'rodForceCompressionN'), sideThrust: F('F10', 'wallForceOnPistonYN'), crankPinEffort: F('F10', 'crankPinEffortN'), radialForce: F('F10', 'crankRadialForceTowardShaftN') },
  P005: { torque: T('F4'), torqueShort: ['F4', 'approxTwoHarmonic.crankTorqueNm', 0.05, 0.005] },
  P006: { torque: T('F11', 0.002) },
  P007: { reversalSpeed: ['F5a', 'reversalSpeedRadS', 0.05, 0.005], reversalRpm: ['F5a', 'reversalSpeedRevPerMin', 0, 0.005], reversalSpeed60: ['F5d', 'reversalSpeedRadS', 0.05, 0.005] },
  P008: { reversalSpeed: ['F12', 'at20deg.reversalSpeedRadS', 0.05, 0.005], reversalRpm: ['F12', 'at20deg.reversalSpeedRevPerMin', 0, 0.005], pistonEffort: F('F12', 'partB.pistonEffortTowardShaftN'), rodForce: F('F12', 'partB.rodForceCompressionN', 0.002) },
  P101: { inertiaForce: F('F13', 'inertiaForceAwayFromShaftN'), pistonEffort: F('F13', 'pistonEffortTowardShaftN') },
  P102: { pistonEffort: F('F14', 'pistonEffortTowardShaftN') },
  P103: { rodForce: F('F15', 'rodForceCompressionN'), sideThrust: F('F15', 'wallForceOnPistonYN') },
  P104: { crankPinEffort: F('F16', 'crankPinEffortN'), radialForce: F('F16', 'crankRadialForceTowardShaftN') },
  P105: { torque: T('F17'), torqueArm: ['F17', 'torqueArmM', 0, 0.005] },
  P106: { torque: T('F18') },
  P107: { reversalSpeed: ['F19', 'at0deg.reversalSpeedRadS', 0.05, 0.005], reversalRpm: ['F19', 'at0deg.reversalSpeedRevPerMin', 0, 0.005] },
  P108: { reversalSpeed: ['F20', 'at320deg.reversalSpeedRadS', 0.05, 0.005] },
};
/** The values the named slips must have. */
const SLIPS: Readonly<Record<string, readonly number[]>> = {
  'P002.inertiaForce': [-value('F10', 'inertiaForceAwayFromShaftN')], 'P002.pistonEffort': [slip('p002SlipInertiaTakenAwayN')],
  'P004.sideThrust': [slip('p004SlipSideThrustWithCrankAngleN')], 'P004.radialForce': [-value('F10', 'crankRadialForceTowardShaftN')],
  'P006.torque': [-value('F11', 'crankTorqueNm'), slip('p006SlipWithoutWeightNm')],
  'P008.reversalSpeed': [slip('p008SlipReversalCrankOnlyRadS')], 'P008.rodForce': [value('F12', 'partB.pistonEffortTowardShaftN')],
  'P101.inertiaForce': [slip('p101SlipInertiaForceN')], 'P101.pistonEffort': [slip('p101SlipPistonEffortN')],
  'P102.pistonEffort': [-value('F14', 'inertiaForceAwayFromShaftN')], 'P103.sideThrust': [slip('p103SlipSideThrustN')], 'P104.radialForce': [-value('F16', 'crankRadialForceTowardShaftN')],
  'P105.torque': [slip('p105SlipTorqueNm')], 'P105.torqueArm': [0.07],
  'P106.torque': [slip('p106SlipWithoutInertiaNm'), -value('F18', 'crankTorqueNm'), slip('p106SlipInertiaAddedNm')],
  'P107.reversalSpeed': [slip('p107SlipRadS')], 'P108.reversalSpeed': [slip('p108SlipExtendedStopRadS')],
};

describe('the problems use the engines of the reference', () => {
  it.each(Object.keys(CASES) as CaseId[])('%s', (id) => {
    const { params, angleDeg } = CASES[id], want = fixture(SOURCE[id]).inputs;
    const { crankAngleRad, gasLoad, ...numbers } = want as Record<string, unknown>, { gasLoad: load, ...mine } = params;
    for (const [key, v] of Object.entries(numbers)) {
      // P008 asks for two speeds: the engine is stored at rest and the second speed is named in the question.
      expect(mine[key as keyof typeof mine], key).toBeCloseTo(v as number, 10);
    }
    expect(load).toEqual(gasLoad);
    expect(angleDeg * DEG).toBeCloseTo(crankAngleRad as number, 10);
  });
  it('asks the second part of problem 4 at the speed of the reference', () => { expect(P008_RPM * RPM).toBeCloseTo(fixture('F12').partB!.crankSpeedRadS!, 10); });
});

describe('answers and tolerances', () => {
  it('has an expected value for every number field', () => {
    expect(Object.fromEntries(all.map((p) => [p.id.slice(4), p.fields.filter((f) => f.kind === 'number').map((f) => f.id)]))).toEqual(Object.fromEntries(Object.entries(WANT).map(([id, w]) => [id, Object.keys(w)])));
  });
  it.each(Object.entries(WANT).flatMap(([p, fields]) => Object.entries(fields).map(([f, w]) => [p, f, w] as const)))('%s %s', (p, f, [fx, key, atol, rtol]) => {
    const field = byId(p).fields.find((x) => x.id === f) as NumberField;
    // The second part of a two-speed case is stored beside the first one.
    const want = value(fx, key);
    expect(field.expected).toBeCloseTo(want, 8);
    expect(field.abs).toBeCloseTo(atol + rtol * Math.abs(want), 8);
    expect(Number(field.expected.toFixed(field.decimals))).not.toBe(0);
    expect(Math.abs(Number(field.expected.toFixed(field.decimals)) - want)).toBeLessThanOrEqual(field.abs!);
  });
  it('every named slip has the value of the reference', () => {
    const found = Object.fromEntries([...practice, ...items].flatMap((p) => Object.entries(p.advice!).flatMap(([f, a]) => ('slips' in a && a.slips.length ? [[`${p.id.slice(4)}.${f}`, a.slips.map((s) => s.value)] as const] : []))));
    expect(Object.keys(found).sort()).toEqual(Object.keys(SLIPS).sort());
    for (const [key, want] of Object.entries(SLIPS)) { expect(found[key], key).toHaveLength(want.length); want.forEach((w, i) => expect(found[key]![i], key).toBeCloseTo(w, 7)); }
  });
  it('takes or refuses the short-form answers as the manuscript says', () => {
    const mark = (p: string, f: string, v: number) => { const q = byId(p); return markAll(q.fields.map((x, i) => (x.id === f ? v.toFixed(2) : answers(q)[i]!)), q.fields).marks[q.fields.findIndex((x) => x.id === f)]; };
    expect(mark('P006', 'torque', value('F11', 'approxTwoHarmonic.crankTorqueNm'))).toBe('right');
    expect(mark('P006', 'torque', -31)).toBe('wrong');
    expect(mark('P102', 'pistonEffort', value('F14', 'approxTwoHarmonic.pistonEffortTowardShaftN'))).toBe('wrong');
    expect(mark('P106', 'torque', value('F18', 'approxTwoHarmonic.crankTorqueNm'))).toBe('wrong');
    expect(mark('P105', 'torque', 145.12)).toBe('right');
    expect(mark('P108', 'reversalSpeed', 165.7)).toBe('right');
    expect(mark('P008', 'rodForce', -777.5)).toBe('wrong');
  });
});

// ---- Every number printed in a text must be a number of the reference case it speaks of, to the printed places.
const poolOf = (ids: readonly string[], keys: readonly RegExp[] = [], more: readonly number[] = []): number[] => {
  const raw: number[] = [...more];
  const walk = (x: unknown) => { if (typeof x === 'number') raw.push(x); else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
  for (const id of ids) { const c = fixture(id); walk(c.inputs); walk(c.partB); Object.values(c.expected).forEach((e) => walk(e.value)); }
  for (const [key, w] of Object.entries(written)) if (keys.some((k) => k.test(key))) raw.push(w.value);
  // The same quantity in the units of the page: degrees, the mirror angle, millimetres, megapascals, rev/min.
  return raw.flatMap((v) => [v, v / DEG, 360 - v / DEG, v * 1000, v / 1e6, v / RPM]);
};
/** Constants of the formulas and the plain angles and counts that a question names. */
const CONSTANTS = [0, 0.81, 0.9, 1, 1.1, 1.21, 2, 3, 4, 9.80665, 45, 60, 90, 135, 180, 270, 360];
function strangers(text: string, pool: readonly number[]): string[] {
  return [...text.matchAll(/(?<![\w.])(−)?(\d+(?:\.(\d+))?)/g)].filter((m) => {
    const n = Number(m[2]), places = m[3]?.length ?? 0, room = 0.5 * 10 ** -places + 1e-9;
    // A minus written against a factor that is then multiplied is the sign of the formula, as in F = −m × a.
    const signed = !!m[1] && !text.startsWith(' ×', m.index! + m[0].length);
    if (!signed && CONSTANTS.includes(n)) return false;
    return !pool.some((v) => (signed ? Math.abs(v + n) <= room : Math.abs(Math.abs(v) - n) <= room));
  }).map((m) => m[0]);
}
const strings = (x: unknown, skip = /^(id|kind|lo|to|figure|topicId|objective)$/): string[] =>
  typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.entries(x).filter(([k]) => !skip.test(k)).flatMap(([, v]) => strings(v, skip)) : [];
/** A problem's words: prompt, given, labels, options, steps, explanation, feedback and hints. Accepted values are checked above. */
const words = (p: GearProblem) => [p.prompt, ...(p.given ?? []), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])]), ...strings(p.methods), p.explanation, ...strings(p.hint),
  ...strings(HINTS[p.id]), ...Object.values(p.advice ?? {}).flatMap((a) => ('slips' in a ? [a.otherwise, ...a.slips.map((s) => s.says)] : [...a])), TITLES[p.id]!];

const PROBLEM_POOLS: Readonly<Record<string, number[]>> = {
  P001: poolOf(['F3']), P002: poolOf(['F10'], [/^p002/], [77]), P003: poolOf(['F3'], [/^p003/]), P004: poolOf(['F10'], [/^p004/]),
  P005: poolOf(['F4'], [/^p005/], [6, 120]), P006: poolOf(['F11'], [/^p006/], [-value('F11', 'dxDthetaM')]), // the torque arm is −dx/dθ
   P007: poolOf(['F5a', 'F5d', 'F5e', 'F1-000', 'F1-060'], [/^rig/], [120]),
  P008: poolOf(['F12'], [/^p008/]), P101: poolOf(['F13'], [/^p101/]), P102: poolOf(['F14']), P103: poolOf(['F15'], [/^p103/]), P104: poolOf(['F16'], [/^p104/]),
  P105: poolOf(['F17'], [/^p105/]), P106: poolOf(['F18'], [/^p106/]), P107: poolOf(['F19'], [/^p107/]), P108: poolOf(['F20'], [/^p108/], [40, 100, 75, 285]),
};
const RIG_POOL = poolOf(['F1-000', 'F1-030', 'F1-060', 'F1-090', 'F1-120', 'F1-180', 'F2', 'F5a', 'F5d', 'F9', 'F22', 'F23', 'F24', 'F25', 'F26'], [/^rig/], [
  30, 120,
  // The second half turn of the torque arm mirrors the first.
  -value('F23', 'longestTorqueArmM'),
]);

describe('every printed number is a number of the reference', () => {
  it.each(all.map((p) => [p.id, p] as const))('%s', (id, p) => { for (const text of words(p)) expect(strangers(text, PROBLEM_POOLS[id.slice(4)]!), text).toEqual([]); });
  it('the Overview, Concepts and Recap', () => { for (const text of strings(lesson)) expect(strangers(text, RIG_POOL), text).toEqual([]); });
  it('the figure captions', () => {
    // 1000 and 2000 are the force scales of two drawings, in newtons for each grid square.
    const pools: Readonly<Record<string, number[]>> = { 'upright-stroke': PROBLEM_POOLS.P001!, 'four-forces': [...PROBLEM_POOLS.P003!, 1000], 'double-arm': [...PROBLEM_POOLS.P005!, 100, 300, 2000] };
    for (const [key, f] of Object.entries(FIGURES)) for (const text of [f.title, f.text, f.note ?? '']) expect(strangers(text, pools[key] ?? RIG_POOL), `${key}: ${text}`).toEqual([]);
  });
  it('the words of the activities', () => { for (const text of strings(ACTIVITIES)) expect(strangers(text, [...RIG_POOL, 75, 200]), text).toEqual([]); });
  it('the check would see a wrong figure', () => {
    expect(strangers('F_P = 4453 + 14.71 − 650.7 = 3818 N', PROBLEM_POOLS.P001!)).toEqual(['3818']);
    expect(strangers('a = +433.8 m/s², so −433.9', PROBLEM_POOLS.P001!)).toEqual(['−433.9']);
  });
});

describe('questions and feedback', () => {
  it('has four worked examples with a practice problem each, and two questions for every objective', () => {
    expect(worked.map((p) => p.id.slice(4))).toEqual(['P001', 'P003', 'P005', 'P007']);
    expect(practice.map((p) => p.id.slice(4))).toEqual(['P002', 'P004', 'P006', 'P008']);
    expect(items.map((p) => p.lo)).toEqual(metadata.objectives.flatMap((o) => [o.id, o.id]));
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
    expect(Object.keys(TITLES).sort()).toEqual(all.map((p) => p.id).sort());
    for (const p of worked) { expect(p.methods![0]!.steps.at(-1)).toMatch(/^Check\./); expect(FIGURES).toHaveProperty(p.figure!); }
    for (const p of [...practice, ...items]) expect(p.methods![0]!.steps.length).toBeGreaterThan(2);
    // The page offers the hints one at a time from HINTS, so no card carries them behind its own hint button.
    for (const p of [...practice, ...items]) expect([p.figure, p.hint]).toEqual(['hints-' + p.id, undefined]);
    expect(Object.keys(HINTS).sort()).toEqual([...practice, ...items].map((p) => p.id).sort());
  });
  it.each([...practice, ...items].map((p) => [p.id, p] as const))('%s: the printed answers are right, and every slip is wrong and is named by its own reply', (_, p) => {
    const good = answers(p);
    expect(markAll(good, p.fields).allRight).toBe(true);
    p.fields.forEach((f, i) => {
      const advice = p.advice![f.id]!, reply = (v: string) => { const values = good.map((x, k) => (k === i ? v : x)), res = markAll(values, p.fields); expect(res.marks[i], `${f.id} ${v}`).toBe('wrong'); return adviceFor(p, values, res); };
      if (f.kind === 'choice') {
        if ('slips' in advice) throw new Error('A choice needs one reply per option');
        expect(advice).toHaveLength(f.options.length);
        f.options.forEach((_o, k) => { if (k !== f.answer) { expect(advice[k]!.length).toBeGreaterThan(20); expect(reply(String(k))).toContain(advice[k]); } });
        return;
      }
      if (!('slips' in advice)) throw new Error('A number needs its slips');
      for (const s of advice.slips) { const said = reply(String(s.value)); expect(said).toContain(s.says); expect(said).not.toContain(good[i]); }
      const other = reply(String(f.expected * 1.7 + 13));
      expect(other).toContain(advice.otherwise);
      expect(other).not.toContain(good[i]);
    });
  });
  it('each concept check has one reply for each option, and only the right one says so', () => {
    for (const c of lesson.concepts) {
      expect(c.check!.replies).toHaveLength(c.check!.options.length);
      c.check!.replies.forEach((r, k) => expect(r.startsWith('Right.'), r).toBe(k === c.check!.answer));
      if (c.figure) expect(FIGURES).toHaveProperty(c.figure);
    }
    expect(FIGURES).toHaveProperty(lesson.overview.figure);
  });
  it('asks for recall of every objective and ends the scope line with the draft notice', () => {
    expect(lesson.recap.recall.map((r) => r.objective)).toEqual(metadata.objectives.map((o) => o.id));
    expect(lesson.scope.endsWith('Draft content, faculty review pending.')).toBe(true);
    expect(lesson.topicId).toBe(metadata.id);
  });
});
