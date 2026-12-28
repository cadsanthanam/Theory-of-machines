// V03 written sections: every number against draft/fixtures.json (written by the reference script, not by the model), the printed arithmetic,
// the answer rule, the slips and the language.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import type { GearProblem } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import type { NumberField } from '../../../src/shared/learning/grade';
import file from '../draft/fixtures.json';
import { HINTS, items, solved } from '../content';
import { lesson } from '../lesson';
import { metadata } from '../topic';

const all = [...solved, ...items], byId = (id: string) => all.find((p) => p.id === 'V03-' + id)!;
const fixture = (id: string) => file.fixtures.find((f) => f.id === 'V03-' + id)!;
const fixtureValue = (id: string, quantity: string): number => {
  const f = fixture(id), e = f.expected?.find((x) => x.quantity === quantity), given = (f.inputsSI as Record<string, unknown>)[quantity];
  if (e) return e.value;
  if (typeof given === 'number') return given;
  throw new Error(`no ${quantity} in V03-${id}`);
};

/** Problem, field, fixture, quantity, factor from SI to the unit of the field. */
const ANSWERS: readonly (readonly [string, string, string, string, number])[] = [
  ['P001', 'X', 'F19', 'steadyAmplitudeM', 1000], ['P001', 'lag', 'F19', 'lagDeg', 1],
  ['P002', 'Xn', 'F20', 'steadyAmplitudeM@wn', 1000], ['P002', 'lag', 'F20', 'lagDeg@wn', 1], ['P002', 'wp', 'F20', 'peakFrequencyRadPerS', 1], ['P002', 'Xp', 'F20', 'steadyAmplitudeM@peak', 1000],
  ['P002', 'wd', 'F45', 'P002 dampedFrequencyRadPerS', 1],
  ['P003', 'z', 'F21', 'dampingRatio', 1], ['P003', 'c', 'F21', 'dampingNsPerM', 1],
  ['P004', 'X', 'F22', 'steadyAmplitudeM', 1000], ['P004', 't', 'F22', 'startDiedAwayShortFormS', 1], ['P004', 'left', 'F22', 'startShareLeft@t=0.5', 100],
  ['P005', 'g', 'F23', 'growthPerSecondM@w=20', 1000], ['P005', 'x', 'F23', 'displacement@t=1,w=20', 1000], ['P005', 'beat', 'F23', 'beatPeriodS@w=18', 1], ['P005', 'big', 'F23', 'beatLargestM@w=18', 1000],
  ['P006', 'X', 'F24', 'steadyAmplitudeM', 1000], ['P006', 'lag', 'F24', 'lagDeg', 1],
  ['P007', 'wp', 'F25', 'peakFrequencyRadPerS', 1], ['P007', 'Xp', 'F25', 'peakAmplitudeM', 1000], ['P007', 'Xn', 'F25', 'steadyAmplitudeM@wn', 1000],
  ['P008', 'z', 'F26', 'dampingRatio', 1], ['P008', 'c', 'F26', 'dampingNsPerM', 1],
  ['P009', 't', 'F27', 'startDiedAwayShortFormS', 1],
  ['P010', 'g', 'F28', 'growthPerSecondM@w=30', 1000], ['P010', 'x', 'F28', 'displacement@t=0.5,w=30', 1000], ['P010', 'beat', 'F28', 'beatPeriodS@w=27', 1], ['P010', 'big', 'F28', 'beatLargestM@w=27', 1000],
  ['P101', 'X', 'F29', 'steadyAmplitudeM', 1000], ['P101', 'lag', 'F29', 'lagDeg', 1], ['P102', 'X', 'F30', 'steadyAmplitudeM', 1000], ['P102', 'lag', 'F30', 'lagDeg', 1],
  ['P104', 'mf0', 'F32', 'magnificationFactor@r=0.5', 1], ['P104', 'lag0', 'F32', 'lagDeg@r=0.5', 1], ['P104', 'mf1', 'F32', 'magnificationFactor@r=1', 1], ['P104', 'lag1', 'F32', 'lagDeg@r=1', 1],
  ['P104', 'mf2', 'F32', 'magnificationFactor@r=2', 1], ['P104', 'lag2', 'F32', 'lagDeg@r=2', 1],
  ['P105', 'w', 'F33', 'peakFrequencyRadPerS', 1], ['P105', 'X', 'F33', 'peakAmplitudeM', 1000],
  ['P107', 't', 'F35', 'startDiedAwayShortFormS', 1],
  ['P108', 'a', 'F36', 'steadyAmplitudeM', 1000], ['P108', 'b', 'F36', 'steadyAmplitudeM', 1000],
];
/** The times that may be estimated: the accepted interval of each (fixtures F35 and F45). */
const INTERVALS: readonly (readonly [string, string, string, string])[] = [
  ['P004', 'F45', 'P004 estimateAcceptedFromS', 'P004 estimateAcceptedToS'], ['P009', 'F46', 'P009 estimateAcceptedFromS', 'P009 estimateAcceptedToS'], ['P107', 'F35', 'estimateAcceptedFromS', 'estimateAcceptedToS'],
];

describe('every marked number comes from the fixtures', () => {
  it.each(ANSWERS)('%s %s', (p, field, f, quantity, factor) => {
    const got = byId(p).fields.find((x) => x.id === field) as NumberField, want = fixtureValue(f, quantity) * factor;
    expect(Math.abs(got.expected - want)).toBeLessThanOrEqual(1e-8 * Math.max(1, Math.abs(want)));
  });
  it('lists every number field', () => {
    const listed = new Set(ANSWERS.map(([p, f]) => `V03-${p} ${f}`));
    expect(all.flatMap((p) => p.fields.filter((f) => f.kind === 'number' && !listed.has(`${p.id} ${f.id}`)).map((f) => `${p.id} ${f.id}`))).toEqual([]);
  });
  it('the choices are those the fixtures give', () => {
    const picked = (p: string, f: string) => { const field = byId(p).fields.find((x) => x.id === f)!; if (field.kind !== 'choice') throw new Error(p); return field.options[field.answer]; };
    for (const [hz, r] of [[3, '0.25'], [12, '1'], [36, '3']] as const) {
      const factor = fixtureValue('F31', `magnificationFactor@r=${r}`), lag = fixtureValue('F31', `lagDeg@r=${r}`);
      expect(picked('P103', 'size' + hz)).toBe(factor > 2 ? 'Far larger' : factor < 0.5 ? 'Much smaller' : 'About the same');
      expect(picked('P103', 'phase' + hz)).toBe(lag < 45 ? 'Nearly in step' : lag > 135 ? 'Nearly opposite' : 'A quarter cycle behind');
    }
    expect((fixture('F34').expectedState as { peak: string }).peak).toBe('not applicable');
    expect(picked('P106', 'where')).toMatch(/^There is no peak/);
  });
  it.each(INTERVALS)('%s accepts the whole interval from the exact time to the estimate, and no more', (p, f, from, to) => {
    const field = byId(p).fields.find((x) => x.id === 't')!, i = byId(p).fields.indexOf(field);
    const mark = (v: number) => markAll(byId(p).fields.map((x, k) => (k === i ? String(v) : x.kind === 'choice' ? String(x.answer) : String(x.expected))), byId(p).fields).marks[i];
    const lo = fixtureValue(f, from), hi = fixtureValue(f, to);
    for (let step = 0; step <= 20; step++) expect(mark(lo + 1e-7 + ((hi - lo - 2e-7) * step) / 20), `${step}`).toBe('right');
    expect([mark(lo - 0.001), mark(hi + 0.001)]).toEqual(['wrong', 'wrong']);
  });
});

/** Every value a fixture holds, inputs and queries included, in the units a learner meets. */
const pool = (() => {
  const out: number[] = [];
  const add = (v: unknown): void => {
    if (typeof v === 'number') out.push(v);
    else if (v && typeof v === 'object') Object.values(v).forEach(add);
  };
  file.fixtures.forEach((f) => { add(f.inputsSI); add((f as { queriesSI?: unknown }).queriesSI); add(f.expectedState); f.expected?.forEach((e) => add(e.value)); });
  return [1, 1000, 0.001, 100].flatMap((k) => out.map((v) => Math.abs(v * k)));
})();
/** Numbers that are not results: rounded constants and figures of a sentence that no calculation gives. */
const PLAIN: Readonly<Record<string, string>> = {};
const printed = (text: string) => [...text.matchAll(/(?<![\p{L}\d.^])\d+(?:\.\d+)?/gu)].map((m) => m[0]);
const known = (n: string) => {
  const digits = n.split('.')[1]?.length ?? 0, v = Number(n), tol = 0.5 * 10 ** -digits + 1e-9;
  return (digits === 0 && v <= 36) || n in PLAIN || pool.some((p) => Math.abs(p - v) <= tol);
};
const strings = (v: unknown): string[] => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
// The topic and objective codes of the data are keys, not learner text.
const { topicId: _t, ...rest } = lesson; void _t;
const written = { ...rest, recap: { ...rest.recap, recall: rest.recap.recall.map(({ prompt, answer }) => ({ prompt, answer })) } };
const problemText = (p: GearProblem) => [p.prompt, p.explanation, ...(p.given ?? []), ...strings(p.methods), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])]), ...strings(p.advice)];
const texts: readonly (readonly [string, string])[] = [
  ...strings(written).filter((s) => !s.startsWith('/lab/')).map((s) => ['lesson', s] as const),
  ...all.flatMap((p) => problemText(p).map((s) => [p.id, s] as const)),
  ...Object.entries(HINTS).flatMap(([id, lines]) => lines.map((s) => [id, s] as const)),
];

describe('every printed number is one the fixtures hold', () => {
  it('finds each of them, to the decimals printed', () => {
    const lost = texts.flatMap(([where, s]) => printed(s).filter((n) => !known(n)).map((n) => `${where}: ${n} in "${s}"`));
    expect(lost).toEqual([]);
  });
  it('looks at many numbers, and would not accept a wrong one', () => {
    expect(texts.reduce((n, [, s]) => n + printed(s).length, 0)).toBeGreaterThan(400);
    expect([known('19.8'), known('19.83'), known('17.23')]).toEqual([true, false, false]);
  });
});

/** The arithmetic of a side of an "=" sign, or null when it is not plain arithmetic. */
function value(side: string): number | null {
  const sup: Record<string, string> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };
  const js = side.replace(/ × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, e: string) => ' * 1e' + [...e].map((c) => sup[c]).join('')).replace(/([²³⁴])/g, (c) => '**' + sup[c])
    .replace(/½/g, '0.5').replace(/(\d+(?:\.\d+)?)\s*π/g, '($1*π)').replace(/π/g, 'Math.PI').replace(/√(\d+(?:\.\d+)?)/g, 'Math.sqrt($1)').replace(/√/g, 'Math.sqrt').replace(/×/g, '*').replace(/−/g, '-');
  try { const v = new Function('return (' + js + ')')() as unknown; return typeof v === 'number' && Number.isFinite(v) ? v : null; } catch { return null; }
}
const RUN = /[\d.π×/+−()√²³⁴½⁰¹⁵⁶⁷⁸⁹⁻ ]+/.source;
const balance = (s: string) => { let t = s.trim().replace(/[.\s]+$/, ''); const depth = () => [...t].reduce((n, c) => n + (c === '(' ? 1 : c === ')' ? -1 : 0), 0); while (depth() > 0 && t.startsWith('(')) t = t.slice(1).trim(); while (depth() < 0 && t.endsWith(')')) t = t.slice(0, -1).trim(); return t; };
/** Every pair of neighbouring sides of a chain of "=" that are both plain arithmetic, the left one with something to work out. */
function sums(text: string): { shown: string; left: number; right: number; digits: number }[] {
  const parts = text.split(' = ');
  return parts.slice(1).flatMap((part, i) => {
    const found = new RegExp(`(?:^|(?<![\\p{L}\\d]))(${RUN})$`, 'u').exec(parts[i]!);
    // An exponent (e^(…)) or the argument of a logarithm is not a sum of its own.
    if (found && /(\^|ln)\s*\(*$/.test(parts[i]!.slice(0, found.index))) return [];
    const l = balance(found?.[1] ?? ''), r = balance(new RegExp(`^[+]?(${RUN})`, 'u').exec(part)?.[1] ?? '');
    if (!/^[\d√(½π−]/.test(l) || !/[×/+−√²³⁴]/.test(l.slice(1)) && !l.startsWith('√')) return [];
    const left = value(l), right = value(r);
    // Lengths are divided in metres and printed in millimetres.
    const metres = /^[+]?[\d.−]+ mm/.test(part) && left !== null && right !== null && Math.abs(left * 1000 - right) < Math.abs(left - right);
    return left === null || right === null ? [] : [{ shown: `${l} = ${r}`, left: metres ? left * 1000 : left, right, digits: /^−?\d+\.(\d+)$/.exec(r)?.[1]?.length ?? (/^−?\d+$/.test(r) ? 0 : 3) }];
  });
}
describe('printed arithmetic can be repeated from the printed figures', () => {
  const worked = texts.flatMap(([where, s]) => sums(s).map((x) => [where, x.shown, x] as const));
  it.each(worked)('%s: %s', (_, __, s) => { expect(Math.abs(s.left - s.right)).toBeLessThanOrEqual(Math.max(0.5 * 10 ** -s.digits, 0.006 * Math.abs(s.right)) + 1e-9); });
  it('the check sees the sums, and would see a wrong one', () => {
    expect(worked.length).toBeGreaterThan(10);
    const [bad] = sums('ωn = √(4000/10) = 30.0 rad/s'); expect(Math.abs(bad!.left - bad!.right)).toBeGreaterThan(5);
  });
});

const answers = (p: GearProblem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));
describe('marking and feedback', () => {
  it('has five worked examples, five practice problems, and two questions for every objective', () => {
    expect(solved.map((p) => p.id)).toEqual(['V03-P001', 'V03-P006', 'V03-P002', 'V03-P007', 'V03-P003', 'V03-P008', 'V03-P004', 'V03-P009', 'V03-P005', 'V03-P010']);
    expect(solved.filter((p) => p.kind === 'worked')).toHaveLength(5);
    expect(items.map((p) => p.lo)).toEqual(metadata.objectives.flatMap((o) => [o.id, o.id]));
  });
  it('gives two hints for each practice problem and question', () => {
    const asked = all.filter((p) => p.kind !== 'worked');
    expect(Object.keys(HINTS).sort()).toEqual(asked.map((p) => p.id).sort());
    for (const p of asked) expect(p.figure).toBe('hints-' + p.id);
  });
  const asked = all.filter((p) => p.kind !== 'worked');
  it.each(asked.map((p) => [p.id, p] as const))('%s: the printed answers are right, and every slip is wrong and is named by its own reply', (_, p) => {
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
      for (const s of advice.slips) expect(reply(String(s.value)), s.says).toContain(s.says);
      expect(reply(String(f.expected * 1.37 + 11.3))).toContain(advice.otherwise);
      const shown = f.expected.toFixed(f.decimals); // no reply gives the answer away
      for (const says of [advice.otherwise, ...advice.slips.map((s) => s.says)]) expect(printed(says), says).not.toContain(shown);
    });
  });
  it('accepts an answer within the stated tolerance and no further', () => {
    for (const p of all) for (const [i, f] of p.fields.entries()) {
      if (f.kind !== 'number' || f.also) continue; // the estimates have their own test above
      const tol = f.abs!, mark = (v: number) => markAll(p.fields.map((x, k) => (k === i ? String(v) : x.kind === 'choice' ? String(x.answer) : String(x.expected))), p.fields).marks[i];
      expect(tol, `${p.id} ${f.id}`).toBeGreaterThan(0);
      expect(mark(f.expected + 0.99 * tol), `${p.id} ${f.id}`).toBe('right');
      expect(mark(f.expected + 1.05 * tol + 1e-9), `${p.id} ${f.id}`).toBe('wrong');
    }
  });
  it('prints each given in the unit the statement uses', () => {
    const quantities = (s: string) => [...s.matchAll(/(?<![\p{L}\d.])(\d+(?:\.\d+)?)\s?(kg·m²|N·m\/rad|rad\/s|m\/s|N\/m|rev\/min|GPa|MPa|Pa|kN|mm|kg|Hz|J|N|m|s|°)(?![\p{L}·²/])/gu)].map((m) => `${m[1]} ${m[2]}`);
    for (const p of all) for (const given of p.given ?? []) for (const q of quantities(given)) expect(quantities(p.prompt), `${p.id}: ${given}`).toContain(q);
  });
  it('signed answers say which direction is positive', () => {
    for (const p of all) for (const f of p.fields) if (f.kind === 'number' && f.expected < 0) expect(f.label, `${p.id} ${f.id}`).toContain('positive');
    for (const p of all) for (const f of p.fields) if (/Position/.test(f.label)) expect(f.label).toContain('positive');
  });
});

describe('language', () => {
  const learner = texts.map(([, s]) => s);
  it('has no internal names and no broken values', () => { for (const s of learner) expect(s).not.toMatch(/fixture|infeasible|invalid|undefined|NaN|Infinity|\bV0\d|\bLO\d|\bM0\d|SSOT/); });
  it('says the content is a draft', () => { expect(lesson.scope).toContain('Draft content, faculty review pending.'); });
  it('each quick check has one reply per option, and only the right one says so', () => {
    for (const c of lesson.concepts) { const k = c.check!; expect(k.replies).toHaveLength(k.options.length); k.replies.forEach((r, i) => expect(r.startsWith('Right.'), r).toBe(i === k.answer)); }
    expect(lesson.concepts).toHaveLength(8);
  });
  it('recalls every objective', () => { expect(lesson.recap.recall.map((r) => r.objective)).toEqual(metadata.objectives.map((o) => o.id)); });
});
