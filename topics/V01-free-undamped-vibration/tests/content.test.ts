// V01 written sections: every number against draft/fixtures.json (written by the reference script, not by the model), the printed arithmetic,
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
import { HINTS, items, solved } from '../content';
import { figures } from '../Figures';
import { energySentence, pushSentence, rateOfRigSentence, ratiosSentence, releaseSentence, sharesSentence, whatIfSentence } from '../view';
import { lesson } from '../lesson';
import { metadata } from '../topic';

const all = [...solved, ...items], byId = (id: string) => all.find((p) => p.id === 'V01-' + id)!;
const fixtureValue = (id: string, quantity: string) => {
  const e = file.fixtures.find((f) => f.id === 'V01-' + id)?.expected?.find((x) => x.quantity === quantity);
  if (!e) throw new Error(`no ${quantity} in V01-${id}`);
  return e.value;
};
const DEG = 180 / Math.PI;

/** Problem, field, fixture, quantity, factor from SI to the unit of the field. */
const ANSWERS: readonly (readonly [string, string, string, string, number])[] = [
  ['P001', 'wn', 'F16', 'naturalFrequencyRadPerS', 1], ['P001', 'fn', 'F16', 'naturalFrequencyHz', 1], ['P001', 'tn', 'F16', 'naturalPeriodS', 1], ['P001', 'amp', 'F16', 'amplitude', 1000], ['P001', 'x', 'F16', 'displacement@t=0.05', 1000],
  ['P001', 'v', 'F16', 'velocity@t=0.05', 1], ['P001', 'vmax', 'F16', 'greatestSpeed', 1], ['P001', 'e', 'F16', 'totalEnergyJ', 1], ['P001', 'v8', 'F16', 'speedAtX=0.008', 1],
  ['P005', 'wn', 'F21', 'naturalFrequencyRadPerS', 1], ['P005', 'fn', 'F21', 'naturalFrequencyHz', 1], ['P005', 'tn', 'F21', 'naturalPeriodS', 1], ['P005', 'amp', 'F21', 'amplitude', 1000], ['P005', 'x', 'F21', 'displacement@t=0.1', 1000],
  ['P005', 'v', 'F21', 'velocity@t=0.1', 1], ['P005', 'e', 'F21', 'totalEnergyJ', 1], ['P005', 'v15', 'F20', 'speedAtX=0.015', 1],
  ['P002', 'wn', 'F17', 'naturalFrequencyRadPerS', 1], ['P002', 'fn', 'F17', 'naturalFrequencyHz', 1], ['P002', 'tn', 'F17', 'naturalPeriodS', 1], ['P002', 'k', 'F17', 'stiffnessNPerM', 0.001],
  ['P007', 'wn', 'F23', 'naturalFrequencyRadPerS', 1], ['P007', 'fn', 'F23', 'naturalFrequencyHz', 1], ['P007', 'n', 'F23', 'revPerMinOneTurnPerSwing', 1],
  ['P003', 'kt', 'F18', 'torsionalStiffnessNmPerRad', 1], ['P003', 'wn', 'F18', 'naturalFrequencyRadPerS', 1], ['P003', 'fn', 'F18', 'naturalFrequencyHz', 1], ['P003', 'tn', 'F18', 'naturalPeriodS', 1], ['P003', 'om', 'F18', 'greatestAngularSpeed', 1],
  ['P003', 'th1', 'F18', 'angle@t=0.005', DEG], ['P003', 'th2', 'F18', 'angle@t=0.01', DEG],
  ['P006', 'kt', 'F22', 'torsionalStiffnessNmPerRad', 1], ['P006', 'wn', 'F22', 'naturalFrequencyRadPerS', 1], ['P006', 'fn', 'F22', 'naturalFrequencyHz', 1], ['P006', 'tn', 'F22', 'naturalPeriodS', 1], ['P006', 'om', 'F22', 'greatestAngularSpeed', 1], ['P006', 'th', 'F22', 'angle@t=0.01', DEG],
  ['P004', 'b', 'F19', 'periodWithMassTimes1.5', 1], ['P008', 'fn', 'F23', 'P008 newFrequencyHz', 1], ['P008', 'tn', 'F23', 'P008 newPeriodS', 1], ['P008', 'm', 'F23', 'P008 massFactorToRestore', 1],
  ['P101', 'fn', 'F24', 'naturalFrequencyHz', 1], ['P101', 'tn', 'F24', 'naturalPeriodS', 1], ['P102', 'fn', 'F25', 'naturalFrequencyHz', 1], ['P102', 'k', 'F25', 'stiffnessNPerM', 1],
  ['P103', 'amp', 'F26', 'amplitude', 1000], ['P103', 'x', 'F26', 'displacement@t=0.08', 1000], ['P104', 'x', 'F27', 'displacement@t=0.03', 1000], ['P104', 't', 'F27', 'firstLeftmostTimeS', 1],
  ['P105', 'tn', 'F28', 'newPeriodS', 1], ['P107', 'v', 'F30', 'speedAtX=0.012', 1], ['P108', 'x', 'F31', 'equalSharePositionM', 1000], ['P108', 'e', 'F31', 'eachShareJ', 1],
];

describe('every marked number comes from the fixtures', () => {
  it.each(ANSWERS)('%s %s', (p, field, fixture, quantity, factor) => {
    const f = byId(p).fields.find((x) => x.id === field) as NumberField, want = fixtureValue(fixture, quantity) * factor;
    expect(Math.abs(f.expected - want)).toBeLessThanOrEqual(1e-8 * Math.max(1, Math.abs(want)));
  });
  it('no number field is left unchecked except the two that repeat a given figure', () => {
    const listed = new Set(ANSWERS.map(([p, f]) => `V01-${p} ${f}`));
    const rest = all.flatMap((p) => p.fields.filter((f) => f.kind === 'number' && !listed.has(`${p.id} ${f.id}`)).map((f) => [p.id, f.id, (f as NumberField).expected]));
    expect(rest).toEqual([['V01-P004', 'a', 0.4], ['V01-P004', 'c', 1.5]]); // the period given in the question, and the mass factor given in it
  });
  it('the two answers that repeat a figure of their question are model outputs and equal the fixture inputs', () => {
    const given = file.fixtures.find((f) => f.id === 'V01-F19')!.inputsSI as { periodS: number; massFactor: number };
    const expected = (id: string) => (byId('P004').fields.find((x) => x.id === id) as NumberField).expected;
    expect(expected('a')).toBeCloseTo(given.periodS, 12);
    expect(expected('c')).toBeCloseTo(given.massFactor, 12);
    expect(fixtureValue('F19', 'periodWithMassAndStiffnessTimes1.5')).toBeCloseTo(given.periodS, 12);
  });
  it('the changes that keep the time of one swing are those of the fixture', () => {
    const state = file.fixtures.find((f) => f.id === 'V01-F29')!.expectedState as { correctChoices: string[] };
    const same = byId('P106').fields.filter((f) => f.kind === 'choice' && f.answer === 0).map((f) => f.id);
    expect(same).toEqual(state.correctChoices);
  });
});

/** Every value a fixture holds, inputs and queries included, in the units a learner meets. */
const pool = (() => {
  const out: number[] = [];
  const add = (v: unknown): void => {
    if (typeof v === 'number') out.push(v);
    else if (v && typeof v === 'object') Object.values(v).forEach(add);
  };
  file.fixtures.forEach((f) => { add(f.inputsSI); add((f as { queriesSI?: unknown }).queriesSI); f.expected?.forEach((e) => add(e.value)); });
  add(file.gravityMPerS2);
  return [1, 1000, 0.001, DEG, 1e8, 1e9].flatMap((k) => out.map((v) => Math.abs(v * k)));
})();
/** Numbers that are not results: rounded constants and figures of a sentence that no calculation gives. */
const PLAIN: Readonly<Record<string, string>> = {
  '143': '2.5 rad in degrees', '9.81': 'the other common value of g', '40.44': 'P002 worked with g = 9.81', '40.43': 'P002 to two decimals', '600': 'about ten swings a second, in rev/min',
  '80': 'G of steel in GPa', '158': 'P101 ωn to three figures', '0.71': '1/√2 to two figures', '0.707': '1/√2 to three figures', '150': 'thousand, in prose', '45': 'minutes, and a wrong answer of a quick check', '900': 'k/m of P001', '180': 'degrees in half a turn',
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
/** The sentences of the Experiment that carry numbers. */
const spoken = [rateOfRigSentence(), ratiosSentence(), sharesSentence(), releaseSentence([20, 30]), whatIfSentence('built'), whatIfSentence('mass'), whatIfSentence('stiffness'), energySentence(), pushSentence()];
const texts: readonly (readonly [string, string])[] = [
  ...drawn.map((s) => ['drawing', s] as const),
  ...spoken.map((s) => ['experiment', s] as const),
  ...strings(written).filter((s) => !s.startsWith('/lab/')).map((s) => ['lesson', s] as const),
  ...all.flatMap((p) => problemText(p).map((s) => [p.id, s] as const)),
  ...Object.entries(HINTS).flatMap(([id, lines]) => lines.map((s) => [id, s] as const)),
];

describe('every printed number is one the fixtures hold', () => {
  it('finds each of them, to the decimals printed', () => {
    const lost = texts.flatMap(([where, s]) => printed(s).filter((n) => !known(n)).map((n) => `${where}: ${n} in "${s}"`));
    expect(lost).toEqual([]);
  });
  it('reads the drawings too', () => { expect(drawn.length).toBeGreaterThan(30); expect(drawn.join(' ')).toContain('24.5 mm'); });
  it('looks at many numbers, and would not accept a wrong one', () => {
    expect(texts.reduce((n, [, s]) => n + printed(s).length, 0)).toBeGreaterThan(500);
    expect([known('0.314'), known('0.3147'), known('17.23')]).toEqual([true, false, false]);
  });
});

/** The parts and slips the text file works out, each compared with the fixture of the same name (topic SSOT 5.5-F33). */
const PARTS: readonly (readonly [quantity: string, problem: string, decimals: number])[] = [
  ['P001 cos', 'P001', 4], ['P001 sin', 'P001', 4], ['P005 cos', 'P005', 4], ['P005 sin', 'P005', 4],
  ['P003 wn t at 0.005 s', 'P003', 3], ['P003 cos at 0.005 s', 'P003', 3], ['P003 wn t at 0.010 s', 'P003', 3], ['P003 cos at 0.010 s', 'P003', 3], ['P006 wn t', 'P006', 3], ['P006 cos', 'P006', 3],
  ['P001 -x0 wn sin', 'P001', 3], ['P001 v0 cos', 'P001', 3], ['P005 -x0 wn sin', 'P005', 3], ['P005 v0 cos', 'P005', 3], ['P001 spring energy at start', 'P001', 3], ['P001 motion energy at start', 'P001', 3],
  ['P001 8 cos', 'P001', 3], ['P001 -15 sin', 'P001', 2], ['P005 -7 cos', 'P005', 2], ['P005 24 sin', 'P005', 2], ['P103 5 cos', 'P103', 2], ['P103 12 sin', 'P103', 2],
  ['P001 sum of squares', 'P001', 0], ['P005 sum of squares', 'P005', 0],
];
describe('the arithmetic of the text file against the fixtures, by name', () => {
  it.each(PARTS)('%s', (quantity, problem, decimals) => {
    expect(problemText(byId(problem)).join(' ')).toContain(Math.abs(fixtureValue('F35', quantity)).toFixed(decimals));
  });
  it('gives each named slip', () => {
    const slips = (p: string, field: string) => (byId(p).advice![field] as { slips: readonly { value: number; says: string }[] }).slips;
    const concept = (id: string) => JSON.stringify(lesson.concepts.find((x) => x.id === id));
    const slip = (name: string) => fixtureValue('F36', name);
    expect(slips('P005', 'amp').map((x) => x.value)).toContainEqual(expect.closeTo(slip('P005 slip, X as a sum'), 9));
    expect(slips('P105', 'tn').map((x) => x.value)).toEqual([expect.closeTo(slip('P105 slip, mass factor'), 9), expect.closeTo(slip('P105 slip, divided'), 9)]);
    expect(problemText(byId('P004')).join(' ')).toContain(slip('P004 slip, period times 1.5').toFixed(2));
    expect(slips('P108', 'x')[0]!.says).toContain(slip('P108 spring share at half amplitude').toFixed(3));
    expect(concept('pull')).toContain(`${slip('C1 force at 30 mm')} N`);
    expect(concept('pull')).toContain(`${slip('C1 one and a half times')} N`);
    expect(concept('period')).toContain(`${slip('C2 one third').toFixed(3)} s`);
    expect(concept('period')).toContain(`${slip('C2 divided by 2 pi too').toFixed(4)} s`);
    expect(concept('hanging')).toContain(`${slip('C6 factor for millimetres').toFixed(0)} times`);
    expect(concept('energy')).toContain(slip('C5 equal share position').toFixed(3));
    expect(concept('disc')).toContain(`${slip('C7 thicker shaft factor')} times`);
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
    const l = balance(new RegExp(`(?:^|(?<![\\p{L}\\d]))(${RUN})$`, 'u').exec(parts[i]!)?.[1] ?? ''), r = balance(new RegExp(`^[+]?(${RUN})`, 'u').exec(part)?.[1] ?? '');
    if (!/^[\d√(½π−]/.test(l) || !/[×/+−√²³⁴]/.test(l.slice(1)) && !l.startsWith('√')) return [];
    const left = value(l), right = value(r);
    return left === null || right === null ? [] : [{ shown: `${l} = ${r}`, left, right, digits: /^−?\d+\.(\d+)$/.exec(r)?.[1]?.length ?? (/^−?\d+$/.test(r) ? 0 : 3) }];
  });
}
describe('printed arithmetic can be repeated from the printed figures', () => {
  const worked = texts.flatMap(([where, s]) => sums(s).map((x) => [where, x.shown, x] as const));
  it.each(worked)('%s: %s', (_, __, s) => { expect(Math.abs(s.left - s.right)).toBeLessThanOrEqual(Math.max(0.5 * 10 ** -s.digits, 0.006 * Math.abs(s.right)) + 1e-9); });
  it('the check sees the sums, and would see a wrong one', () => {
    expect(worked.length).toBeGreaterThan(30);
    const [bad] = sums('ωn = √(1000/2.5) = 30.0 rad/s'); expect(Math.abs(bad!.left - bad!.right)).toBeGreaterThan(5);
  });
});

const answers = (p: GearProblem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));
describe('marking and feedback', () => {
  it('has four worked examples with a practice problem each, and two questions for every objective', () => {
    expect(solved.map((p) => p.id)).toEqual(['V01-P001', 'V01-P005', 'V01-P002', 'V01-P007', 'V01-P003', 'V01-P006', 'V01-P004', 'V01-P008']);
    expect(solved.map((p) => p.kind)).toEqual(['worked', 'practice', 'worked', 'practice', 'worked', 'practice', 'worked', 'practice']);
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
    for (const p of all) for (const f of p.fields) if (/Position|Velocity|Angle at/.test(f.label)) expect(f.label).toContain('positive');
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
