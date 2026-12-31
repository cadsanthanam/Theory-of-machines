// D05 written sections: every number against draft/fixtures.json and tests/content-reference.json (both written by Python without the
// model), the choices, and the rules for questions.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import type { GearProblem } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import type { NumberField } from '../../../src/shared/learning/grade';
import file from '../draft/fixtures.json';
import extra from './content-reference.json';
import { items, solved, HINTS } from '../content';
import { ACTIVITIES, FIGURES, lesson } from '../lesson';
import { metadata } from '../topic';

const fx = (id: string) => file.fixtures.find((f) => f.id === `D05-${id}`)!;
// A figure of the reference holds one value; a list may hold one value list or a list of figures.
const val = (id: string, ...path: (string | number)[]) => {
  const at = path.reduce((o: unknown, k) => {
    const held = (o as { value?: unknown }).value;
    return typeof k === 'number' && Array.isArray(held) ? held[k] : (o as Record<string | number, unknown>)[k];
  }, fx(id).expected as unknown);
  return (typeof at === 'number' ? at : (at as { value: number }).value);
};
const all = [...solved, ...items];
const byId = (id: string) => all.find((p) => p.id === `D05-${id}`)!;
const DEG = 180 / Math.PI, RPM = 30 / Math.PI;

type Row = readonly [problem: string, field: string, fixture: string, path: readonly (string | number)[], factor?: number];
const works = (p: string, f: string): Row[] => [0, 1, 2, 3].map((k) => [p, `W${k + 1}`, f, ['strokeWorksJ', k]] as const);
const net = (p: string, f: string): Row => [p, 'Wnet', f, ['netWorkPerCycleJ']];
const tm = (p: string, f: string): Row => [p, 'Tm', f, ['meanTorqueNm']];
const band = (p: string, f: string): Row[] => [[p, 'N1', f, ['speedBandRadS', 0], RPM], [p, 'N2', f, ['speedBandRadS', 1], RPM]];
const angles = (p: string, f: string): Row[] => [[p, 'th_lo', f, ['lowestStoredEnergyAngleRad'], DEG], [p, 'th_hi', f, ['highestStoredEnergyAngleRad'], DEG]];
const ledger = (p: string, f: string): Row[] => [[p, 'dE', f, ['fluctuationJ']], [p, 'P', f, ['powerW']], [p, 'I', f, ['inertiaKgM2']], ...band(p, f)];
const rows: readonly Row[] = [
  ...works('P001', 'F2'), net('P001', 'F2'), ...works('P002', 'F9'), net('P002', 'F9'), tm('P002', 'F9'),
  net('P003', 'F1'), tm('P003', 'F1'), ...[0, 1, 2, 3].map((k): Row => ['P003', `T${k + 1}`, 'F1', ['strokePeakTorquesNm', k]]),
  net('P004', 'F10'), tm('P004', 'F10'), ['P004', 'T3', 'F10', ['strokePeakTorquesNm', 2]],
  ['P005', 'Pa', 'F1', ['powerW']], ['P005', 'Wb', 'F11', ['netWorkPerCycleJ']], ['P005', 'Tb', 'F11', ['meanTorqueNm']],
  ['P006', 'f', 'F12', ['cyclesPerSecond']], net('P006', 'F12'), tm('P006', 'F12'),
  net('P007', 'F3'), tm('P007', 'F3'), ['P007', 'P', 'F3', ['powerW']],
  net('P012', 'F5m'), tm('P012', 'F5m'), ['P012', 'P', 'F5m', ['powerW']], ['P012', 'supply', 'F5m', ['powerW'], -1],
  ...angles('P008', 'F1'), ['P008', 'dE', 'F1', ['fluctuationJ']], ['P008', 'I', 'F1', ['flywheelInertia4pctKgM2']], ...band('P008', 'F1'),
  ...angles('P009', 'F10'), ['P009', 'dE', 'F10', ['fluctuationJ']], ['P009', 'I', 'F13', ['inertiaKgM2']], ...band('P009', 'F13'),
  ...ledger('P010', 'F14'), ['P010', 'CE', 'F14', ['coefficientOfFluctuationOfEnergy']], ...ledger('P011', 'F15'),
  ...works('P102', 'F16'), net('P103', 'F17'), tm('P103', 'F17'), ['P106', 'Wnet', 'F19', ['netWorkPerCycleJ']], ['P106', 'Tm', 'F19', ['meanTorqueNm']],
  ['P107', 'th', 'F17', ['lowestStoredEnergyAngleRad'], DEG], ['P108', 'dE', 'F17', ['fluctuationJ']],
];

describe('answers against the independent reference', () => {
  it.each(rows.map((r) => [r[0], r[1], r] as const))('%s %s', (_p, _f, [problem, field, fixture, path, factor]) => {
    const want = val(fixture, ...path) * (factor ?? 1), got = (byId(problem).fields.find((f) => f.id === field) as NumberField).expected;
    // The fixtures print angles to 0.0001° and peaks and energies to six decimals.
    // The two ledger powers are marked at the four figures the pages print (topic SSOT 3.6).
    const shown = field === 'P' && (fixture === 'F14' || fixture === 'F15') ? Number(want.toPrecision(4)) : want;
    expect(Math.abs(got - shown)).toBeLessThanOrEqual(2e-6 * Math.max(1, Math.abs(shown)));
  });
  it('has a reference for every number asked', () => {
    const listed = [...rows.map(([p, f]) => `D05-${p} ${f}`), 'D05-P108 I'];
    expect(listed.sort()).toEqual(all.flatMap((p) => p.fields.filter((f) => f.kind === 'number').map((f) => `${p.id} ${f.id}`)).sort());
    expect((byId('P108').fields.find((f) => f.id === 'I') as NumberField).expected).toBeCloseTo(extra.values.t8_inertia, 6);
  });
  it('chooses what the reference gives', () => {
    const picked = (p: string, f: string) => { const c = byId(p).fields.find((x) => x.id === f)!; return c.kind === 'choice' ? c.options[c.answer] : ''; };
    expect(['s1', 's2', 's3', 's4'].map((f) => picked('P101', f))).toEqual([0, 1, 2, 3].map((k) => (val('F1', 'strokePeakTorquesNm', k) > 0 ? '+' : '−')));
    expect(picked('P101', 'order')).toBe('suction, compression, expansion, exhaust');
    expect(picked('P007', 'run')).toBe(val('F3', 'powerW') > 0 ? 'yes' : 'no');
    expect(picked('P105', 'right')).toBe(`${val('F18', 'powerW')} W`);
    expect([picked('P105', 'error'), val('F18', 'slipPowerRevolutionsW')]).toEqual(['counted one cycle in every turn', 2 * val('F18', 'powerW')]);
    expect(picked('P104', 'why')).toMatch(/^B\. /);
  });
});

const strings = (v: unknown): string[] => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
const { topicId: _topic, overview: { prior, ...overview }, recap: { recall, ...recap }, ...rest } = lesson; void _topic;
const learner = [
  ...strings({ overview, recap, ...rest }), ...strings(FIGURES), ...strings(ACTIVITIES), ...prior.flatMap((p) => [p.label, p.text]), ...recall.flatMap((r) => [r.prompt, r.answer]),
  ...all.flatMap((p) => [p.prompt, p.hint ?? '', p.explanation, ...(p.given ?? []), ...(p.methods ?? []).flatMap((m) => m.steps), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])]), ...strings(p.advice), ...(HINTS[p.id] ?? [])]),
];

describe('numbers in the text', () => {
  // Every number of two or more digits a learner reads is a value of the reference, at the digits printed (or to four figures).
  const pool: number[] = [];
  const collect = (v: unknown): void => {
    if (typeof v === 'number') { const x = Math.abs(v); pool.push(x, x * 100, x * DEG, x * RPM); } else if (v && typeof v === 'object') Object.values(v).forEach(collect);
  };
  collect(file.fixtures); collect(extra.values);
  const found = (token: string) => {
    const digits = token.split('.')[1]?.length ?? 0, t = Number(token);
    return pool.some((p) => Math.abs(p - t) <= 0.5 * 10 ** -digits + 1e-9 * t || Number(p.toPrecision(4)) === t);
  };
  const tokens = (s: string) => [...s.matchAll(/(?<![\w./])\d+(?:\.\d+)?(?![\w])/g)].map((m) => m[0]);
  it('is in the reference', () => {
    expect(learner.flatMap((s) => tokens(s).filter((t) => t.replace('.', '').length > 1 && !found(t)).map((t) => `${t} in "${s.slice(0, 60)}"`))).toEqual([]);
  });
  it('would notice a wrong one', () => { expect(found('870.9')).toBe(true); expect(found('881.7')).toBe(false); });
});

describe('questions and feedback', () => {
  it('has a worked and a practice problem for every method and two questions for every objective', () => {
    expect([solved.filter((p) => p.kind === 'worked').length, solved.filter((p) => p.kind === 'practice').length]).toEqual([6, 6]);
    expect(items.map((p) => p.lo)).toEqual(metadata.objectives.flatMap((o) => [o.id, o.id]));
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
  });
  const answers = (p: GearProblem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));
  it.each(all.filter((p) => p.kind !== 'worked').map((p) => [p.id, p] as const))('%s: the printed answers are right, and every slip is wrong and is named by its own reply', (_, p) => {
    const good = answers(p);
    expect(markAll(good, p.fields).allRight).toBe(true);
    p.fields.forEach((f, i) => {
      const advice = p.advice![f.id]!;
      const reply = (v: string) => { const values = good.map((x, k) => (k === i ? v : x)), res = markAll(values, p.fields); expect(res.marks[i], `${f.id} ${v}`).toBe('wrong'); return adviceFor(p, values, res); };
      if (f.kind === 'choice') {
        if ('slips' in advice) throw new Error('A choice needs one reply per option');
        expect(f.answer).toBeGreaterThanOrEqual(0);
        expect(advice).toHaveLength(f.options.length);
        f.options.forEach((_o, k) => { if (k !== f.answer) { expect(advice[k]!.length).toBeGreaterThan(20); expect(reply(String(k))).toContain(advice[k]); } });
        return;
      }
      if (!('slips' in advice)) throw new Error('A number needs its slips');
      for (const s of advice.slips) expect(reply(String(s.value))).toContain(s.says);
      expect(reply(String(f.expected + 0.37 * Math.abs(f.expected) + 111.3))).toContain(advice.otherwise);
    });
  });
});

describe('hints', () => {
  it('gives every practice problem and question its hints, opened from the figure place of its card', () => {
    const asked = all.filter((p) => p.kind !== 'worked');
    expect(Object.keys(HINTS).sort()).toEqual(asked.map((p) => p.id).sort());
    for (const p of asked) { expect(HINTS[p.id]!.length).toBeGreaterThanOrEqual(2); expect([p.figure, p.hint]).toEqual(['hints-' + p.id, undefined]); }
  });
});

describe('language', () => {
  it('has no internal names', () => { for (const s of learner) expect(s).not.toMatch(/\bD0\d\b|\bLO\d|\bF\d\d?m?\b|fixture|infeasible|underdetermined|singular|unsupported|undefined|NaN/); });
  it('gives each concept check one reply per option, and only the right one says so', () => {
    for (const c of lesson.concepts) { const k = c.check!; expect(k.replies).toHaveLength(k.options.length); k.replies.forEach((r, i) => expect(r.startsWith('Right')).toBe(i === k.answer)); }
  });
  it('recalls every objective, links to the earlier lesson by title and ends the scope line as agreed', () => {
    expect(lesson.recap.recall.map((r) => r.objective)).toEqual(metadata.objectives.map((o) => o.id));
    expect(lesson.overview.prior.map((p) => p.label)).toEqual(['Turning moment and energy']);
    expect(lesson.scope.endsWith('Draft content, faculty review pending.')).toBe(true);
  });
});
