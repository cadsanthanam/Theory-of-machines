// V02 written sections: every number against draft/fixtures.json (written by the reference script, not by the model), the printed arithmetic,
// the answer rule, the slips and the language.
import { createElement, isValidElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import type { GearProblem } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import type { NumberField } from '../../../src/shared/learning/grade';
import file from '../draft/fixtures.json';
import { HINTS, items, solved, traceTable } from '../content';
import { lesson } from '../lesson';
import { figures } from '../Figures';
import { DAMPERS, RIG, compareSentence, damperSentence, justUnderSentence, shortFormSentence, topsListSentence, topsSentence } from '../view';
import type { Damper } from '../view';
import { metadata } from '../topic';

const all = [...solved, ...items], byId = (id: string) => all.find((p) => p.id === 'V02-' + id)!;
const fixture = (id: string) => file.fixtures.find((f) => f.id === 'V02-' + id)!;
const fixtureValue = (id: string, quantity: string): number => {
  const f = fixture(id), e = f.expected?.find((x) => x.quantity === quantity), stated = (f.expectedState as Record<string, unknown> | undefined)?.[quantity];
  if (e) return e.value;
  if (typeof stated === 'number') return stated;
  throw new Error(`no ${quantity} in V02-${id}`);
};

/** Problem, field, fixture, quantity, factor from SI to the unit of the field. */
const ANSWERS: readonly (readonly [string, string, string, string, number])[] = [
  ['P001', 'cc', 'F14', 'criticalDampingNsPerM', 1], ['P001', 'z', 'F14', 'dampingRatio', 1], ['P001', 'wd', 'F14', 'dampedFrequencyRadPerS', 1], ['P001', 'td', 'F14', 'dampedPeriodS', 1], ['P001', 'd', 'F14', 'logDecrement', 1],
  ['P001', 'x1', 'F14', 'displacement@t=Td', 1000], ['P001', 'x2', 'F14', 'displacement@t=2Td', 1000], ['P001', 'x', 'F14', 'displacement@t=0.1', 1000],
  ['P002', 'd', 'F15', 'logDecrement', 1], ['P002', 'z', 'F15', 'dampingRatio', 1], ['P002', 'k', 'F15', 'stiffnessNPerM', 1], ['P002', 'c', 'F15', 'dampingNsPerM', 1],
  ['P003', 'z', 'F16', 'dampingRatio', 1], ['P003', 'd', 'F16', 'logDecrement', 1], ['P003', 'h', 'F16', 'topHeight[4]', 1000], ['P003', 't', 'F16', 'topTime[4]', 1], ['P003', 'n', 'F39', 'P003 wholeCycles', 1],
  ['P004', 'a2', 'F17', 'displacement@t=0.2(c=160)', 1000], ['P004', 'a5', 'F17', 'displacement@t=0.5(c=160)', 1000], ['P004', 'at', 'F17', 'bandTimeS(c=160)', 1],
  ['P004', 'b2', 'F17', 'displacement@t=0.2(c=400)', 1000], ['P004', 'b5', 'F17', 'displacement@t=0.5(c=400)', 1000], ['P004', 'bt', 'F17', 'bandTimeS(c=400)', 1],
  ['P004', 'ct', 'F17', 'crossingTimeS(thrown)', 1], ['P004', 'past', 'F17', 'furthestPointDisplacement(thrown)', -1000],
  ['P005', 'z', 'F18', 'dampingRatio', 1], ['P005', 'wd', 'F18', 'dampedFrequencyRadPerS', 1], ['P005', 'td', 'F18', 'dampedPeriodS', 1], ['P005', 'd', 'F18', 'logDecrement', 1], ['P005', 'n', 'F40', 'P005 wholeCycles', 1],
  ['P006', 'd', 'F19', 'logDecrement', 1], ['P006', 'z', 'F19', 'dampingRatio', 1], ['P006', 'c', 'F19', 'dampingNsPerM', 1], ['P006', 'td', 'F19', 'dampedPeriodS', 1],
  ['P007', 'a', 'F20', 'displacement@t=0.5(c=8)', 1000], ['P007', 'b', 'F20', 'displacement@t=0.5(c=20)', 1000], ['P007', 'c', 'F20', 'displacement@t=0.5(c=52)', 1000],
  ['P101', 'z', 'F22', 'dampingRatio', 1], ['P101', 'td', 'F22', 'dampedPeriodS', 1], ['P102', 'cc', 'F23', 'criticalDampingNsPerM', 1], ['P102', 'td', 'F23', 'dampedPeriodS', 1],
  ['P103', 'z', 'F24', 'dampingRatio', 1], ['P104', 'z', 'F25', 'dampingRatio', 1], ['P104', 'c', 'F25', 'dampingNsPerM', 1],
  ['P105', 'h', 'F26', 'topHeight[3]', 1000], ['P105', 't', 'F26', 'topTime[3]', 1], ['P106', 'n', 'F27', 'wholeCycles', 1], ['P106', 'z', 'F27', 'dampingRatio', 1],
];

describe('every marked number comes from the fixtures', () => {
  it.each(ANSWERS)('%s %s', (p, field, f, quantity, factor) => {
    const got = byId(p).fields.find((x) => x.id === field) as NumberField, want = fixtureValue(f, quantity) * factor;
    expect(Math.abs(got.expected - want)).toBeLessThanOrEqual(1e-8 * Math.max(1, Math.abs(want)));
  });
  it('lists every number field', () => {
    const listed = new Set(ANSWERS.map(([p, f]) => `V02-${p} ${f}`));
    expect(all.flatMap((p) => p.fields.filter((f) => f.kind === 'number' && !listed.has(`${p.id} ${f.id}`)).map((f) => `${p.id} ${f.id}`))).toEqual([]);
  });
  it('the choices are those the fixtures give', () => {
    const picked = (p: string, f: string) => { const field = byId(p).fields.find((x) => x.id === f)!; if (field.kind !== 'choice') throw new Error(p); return field.options[field.answer]; };
    // Under-damped when the fixture gives a damped period, over-damped when it gives two roots; critical at c = cc.
    expect([picked('P001', 'kind'), picked('P004', 'ka'), picked('P004', 'kb'), picked('P101', 'kind')]).toEqual(['Under-damped', 'Critically damped', 'Over-damped', 'Under-damped']);
    expect([picked('P007', 'ka'), picked('P007', 'kb'), picked('P007', 'kc'), picked('P004', 'cross')]).toEqual(['Under-damped', 'Critically damped', 'Over-damped', 'Yes']);
    const times = [8, 20, 52].map((c) => fixtureValue('F20', `bandTimeS(c=${c})`));
    expect(picked('P007', 'soon')).toBe(['8 N·s/m', '20 N·s/m', '52 N·s/m'][times.indexOf(Math.min(...times))]);
    expect(picked('P107', 'trace')).toBe('Trace ' + (fixture('F28').expectedState as { criticalTrace: string }).criticalTrace.charAt(0));
    expect(picked('P108', 'which')).toBe(fixtureValue('F29', 'bandTimeS(c=40)') < fixtureValue('F29', 'bandTimeS(c=160)') ? 'Damper P' : 'Damper Q');
  });
  it('the table of question 7 is that of the fixture', () => {
    const rows = traceTable();
    for (const [column, c] of [250, 50, 100].entries()) for (const [row, t] of [0.1, 0.2, 0.3, 0.4].entries()) {
      const shown = Number(rows[row]![column + 1]!.replace('−', '-')), want = 1000 * fixtureValue('F28', `displacement@t=${t}(c=${c})`);
      expect(Math.abs(shown - want)).toBeLessThanOrEqual(0.006 * Math.abs(want) + 5e-5);
    }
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
const PLAIN: Readonly<Record<string, string>> = {
  '45': 'minutes', '50': 'per cent, a mass or a damper of the lesson',
};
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
/** What a learner reads or hears on the drawings: their text alternatives, their labels and their captions. */
const drawn = Object.values(figures).flatMap((figure) => {
  const html = isValidElement(figure) ? renderToStaticMarkup(createElement(MemoryRouter, null, figure)) : '';
  return [...html.matchAll(/aria-label="([^"]*)"|<figcaption>([^<]*)<\/figcaption>|<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1] ?? m[2] ?? m[3]!);
});
/** The sentences of the Experiment that carry numbers. The one about the short form has a test of its own below. */
const spoken = [topsSentence(), topsListSentence(RIG), compareSentence(), justUnderSentence(), ...(Object.keys(DAMPERS) as Damper[]).map(damperSentence)];
const texts: readonly (readonly [string, string])[] = [
  ...drawn.map((s) => ['drawing', s] as const),
  ...spoken.map((s) => ['experiment', s] as const),
  ...strings(written).filter((s) => !s.startsWith('/lab/')).map((s) => ['lesson', s] as const),
  ...all.flatMap((p) => problemText(p).map((s) => [p.id, s] as const)),
  ...traceTable().flat().map((s) => ['P107 table', s] as const),
  ...Object.entries(HINTS).flatMap(([id, lines]) => lines.map((s) => [id, s] as const)),
];

describe('every printed number is one the fixtures hold', () => {
  it('finds each of them, to the decimals printed', () => {
    const lost = texts.flatMap(([where, s]) => printed(s).filter((n) => !known(n)).map((n) => `${where}: ${n} in "${s}"`));
    expect(lost).toEqual([]);
  });
  it('looks at many numbers, and would not accept a wrong one', () => {
    expect(texts.reduce((n, [, s]) => n + printed(s).length, 0)).toBeGreaterThan(400);
    expect([known('0.316'), known('0.3163'), known('17.23')]).toEqual([true, false, false]);
  });
});

/** The parts and slips the text file works out, each compared with the fixture of the same name: [fixture, quantity, problem, decimals, factor to the printed unit]. */
const PARTS: readonly (readonly [string, string, string, number, number])[] = [
  ['F39', 'P001 oneLessZetaSquared', 'P001', 2, 1], ['F39', 'P001 sqrtOneLessZetaSquared', 'P001', 4, 1], ['F39', 'P001 twoPiZeta', 'P001', 3, 1], ['F39', 'P001 topRatio', 'P001', 2, 1],
  ['F39', 'P001 decay@t=0.1', 'P001', 4, 1], ['F39', 'P001 wdt@t=0.1', 'P001', 3, 1], ['F39', 'P001 cos', 'P001', 4, 1], ['F39', 'P001 sin', 'P001', 4, 1], ['F39', 'P001 sineCoefficient', 'P001', 3, 1000],
  ['F39', 'P002 root', 'P002', 4, 1], ['F39', 'P003 nextTopFraction', 'P003', 3, 1], ['F39', 'P003 ln5OverDelta', 'P003', 2, 1], ['F39', 'P003 wholeCycles', 'P003', 0, 1],
  ['F39', 'P004 ratio@0.4', 'P004', 4, 1], ['F39', 'P004 ratio@0.5', 'P004', 4, 1], ['F39', 'P004 ratio@0.47', 'P004', 4, 1], ['F39', 'P004 ratio@0.474', 'P004', 4, 1],
  ['F39', 'P004 rootOfZetaSquaredLessOne', 'P004', 3, 1], ['F39', 'P004 C1', 'P004', 1, 1000], ['F39', 'P004 C2', 'P004', 1, 1000], ['F39', 'P004 C1OverBand', 'P004', 2, 1],
  ['F40', 'P005 topRatio', 'P005', 2, 1], ['F40', 'P005 topAfter2CyclesAsFraction', 'P005', 3, 1], ['F40', 'P005 ln10OverDelta', 'P005', 2, 1], ['F40', 'P005 wholeCycles', 'P005', 0, 1],
  ['F40', 'P007 wd(c=8)', 'P007', 2, 1], ['F40', 'P007 zeta(c=52)', 'P007', 2, 1], ['F40', 'P007 C1(c=52)', 'P007', 1, 1000], ['F40', 'P007 criticalWnT', 'P007', 3, 1],
  ['F40', 'P007 halfSwing1', 'P007', 1, 1000], ['F40', 'P007 halfSwing2', 'P007', 1, 1000], ['F40', 'P007 halfSwing3', 'P007', 1, 1000],
  ['F40', 'P007 halfPeriod1', 'P007', 3, 1], ['F40', 'P007 halfPeriod2', 'P007', 2, 1], ['F40', 'P007 halfPeriod3', 'P007', 2, 1],
  ['F40', 'P101 criticalDamping', 'P101', 0, 1], ['F40', 'P101 sqrtKM', 'P101', 0, 1], ['F40', 'P105 logDecrement', 'P105', 4, 1],
  ['F40', 'P108 halfPeriod(P)', 'P108', 3, 1], ['F40', 'P108 C1(Q)', 'P108', 1, 1000], ['F40', 'P108 slowRoot(Q)', 'P108', 2, 1],
];
describe('the arithmetic of the text file against the fixtures, by name', () => {
  it.each(PARTS)('%s %s', (id, quantity, problem, decimals, factor) => {
    expect(problemText(byId(problem)).join(' ')).toContain(Math.abs(fixtureValue(id, quantity) * factor).toFixed(decimals));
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
    return left === null || right === null ? [] : [{ shown: `${l} = ${r}`, left, right, digits: /^−?\d+\.(\d+)$/.exec(r)?.[1]?.length ?? (/^−?\d+$/.test(r) ? 0 : 3) }];
  });
}
it('says how high the short form reads, from the fixture for that damping ratio', () => {
  // F6 gives how far 2πζ lies below δ; read the other way round, this is how far δ/2π lies above ζ.
  const below = fixtureValue('F6', 'shortFormErrorPercent(z=0.16)');
  expect(shortFormSentence()).toContain(`${(below / (1 - below / 100)).toFixed(2)} % high`);
});

it('reads the drawings too', () => expect(drawn.length).toBeGreaterThan(20));

describe('printed arithmetic can be repeated from the printed figures', () => {
  const worked = texts.flatMap(([where, s]) => sums(s).map((x) => [where, x.shown, x] as const));
  it.each(worked)('%s: %s', (_, __, s) => { expect(Math.abs(s.left - s.right)).toBeLessThanOrEqual(Math.max(0.5 * 10 ** -s.digits, 1e-7 * Math.abs(s.right)) + 1e-9); });
  it('the check sees the sums, and would see a wrong one', () => {
    expect(worked.length).toBeGreaterThan(10);
    const [bad] = sums('ωn = √(1000/2.5) = 30.0 rad/s'); expect(Math.abs(bad!.left - bad!.right)).toBeGreaterThan(5);
  });
});

const answers = (p: GearProblem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));
describe('marking and feedback', () => {
  it('has four worked examples, three practice problems, and two questions for every objective', () => {
    expect(solved.map((p) => p.id)).toEqual(['V02-P001', 'V02-P005', 'V02-P002', 'V02-P006', 'V02-P004', 'V02-P007', 'V02-P003']);
    expect(solved.map((p) => p.kind)).toEqual(['worked', 'practice', 'worked', 'practice', 'worked', 'practice', 'worked']);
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
      if (f.kind !== 'number') continue;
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
    for (const p of all) for (const f of p.fields) if (/Position|Velocity/.test(f.label)) expect(f.label).toContain('positive');
  });
});

describe('language', () => {
  const learner = texts.map(([, s]) => s);
  it('has no internal names and no broken values', () => { for (const s of learner) expect(s).not.toMatch(/fixture|infeasible|invalid|undefined|NaN|Infinity|\bV0\d|\bLO\d|\bM0\d|SSOT/); });
  it('says the content is a draft', () => { expect(lesson.scope).toContain('Draft content, faculty review pending.'); });
  it('each quick check has one reply per option, and only the right one says so', () => {
    for (const c of lesson.concepts) { const k = c.check!; expect(k.replies).toHaveLength(k.options.length); k.replies.forEach((r, i) => expect(r.startsWith('Right.'), r).toBe(i === k.answer)); }
    expect(lesson.concepts).toHaveLength(7);
  });
  it('recalls every objective', () => { expect(lesson.recap.recall.map((r) => r.objective)).toEqual(metadata.objectives.map((o) => o.id)); });
});
