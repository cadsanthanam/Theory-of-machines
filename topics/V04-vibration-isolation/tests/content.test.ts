// V04 written sections: every number against draft/fixtures.json (written by the reference script, not by the model), the printed arithmetic,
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
import { lesson } from '../lesson';
import { figures } from '../Figures';
import { MOUNTS, RIG, beginSentence, compareSentence, floorSentence, mountSentence, partsSentence, peakSentence, quickRuleSentence } from '../view';
import { metadata } from '../topic';

const all = [...solved, ...items], byId = (id: string) => all.find((p) => p.id === 'V04-' + id)!;
const fixture = (id: string) => file.fixtures.find((f) => f.id === 'V04-' + id)!;
const fixtureValue = (id: string, quantity: string): number => {
  const e = fixture(id).expected?.find((x) => x.quantity === quantity);
  if (!e) throw new Error(`no ${quantity} in V04-${id}`);
  return e.value;
};

/** Problem, field, fixture, quantity, factor from SI to the unit of the field. */
const ANSWERS: readonly (readonly [string, string, string, string, number])[] = [
  ['P001', 'F0', 'F20', 'shakingForceN', 1], ['P001', 'TR', 'F20', 'transmissibility', 1], ['P001', 'FT', 'F20', 'floorForceN', 1], ['P001', 'iso', 'F20', 'isolationPercent', 1], ['P001', 'X', 'F20', 'swingAmplitudeM', 1000],
  ['P002', 'a', 'F21', 'floorForceN(c=400,150)', 1], ['P002', 'b', 'F21', 'floorForceN(c=2000,150)', 1], ['P002', 'c', 'F21', 'floorForceN(c=400,crossover)', 1],
  ['P002', 'd', 'F21', 'floorForceN(c=400,600)', 1], ['P002', 'e', 'F21', 'floorForceN(c=2000,600)', 1],
  ['P003', 'k', 'F22', 'stiffnessNPerM(z=0)', 0.001], ['P003', 'd', 'F22', 'staticDeflectionM(z=0)', 1000], ['P003', 'TR', 'F22', 'transmissibility@check', 1],
  ['P004', 'X', 'F17', 'swingAmplitudeM', 1000], ['P004', 'Z', 'F17', 'stretchAmplitudeM', 1000], ['P004', 'F', 'F17', 'mountForceN', 1],
  ['P005', 'TR', 'F23', 'transmissibility', 1], ['P005', 'FT', 'F23', 'floorForceN', 1], ['P005', 'iso', 'F23', 'isolationPercent', 1],
  ['P006', 'TR', 'F24', 'transmissibility', 1], ['P006', 'FT', 'F24', 'floorForceN', 1],
  ['P007', 'k', 'F25', 'stiffnessNPerM(z=0)', 0.001], ['P007', 'd', 'F25', 'staticDeflectionM(z=0)', 1000], ['P007', 'iso', 'F25', 'isolationPercent(short-form stiffness,z=0.08)', 1],
  ['P008', 'X', 'F26', 'swingAmplitudeM', 1000], ['P008', 'Z', 'F26', 'stretchAmplitudeM', 1000],
  ['P101', 'TR', 'F27', 'transmissibility', 1], ['P101', 'FT', 'F27', 'floorForceN', 1], ['P101', 'iso', 'F27', 'isolationPercent', 1],
  ['P102', 'TR', 'F28', 'transmissibility', 1], ['P102', 'FT', 'F28', 'floorForceN', 1],
  ['P105', 'k', 'F31', 'stiffnessNPerM', 0.001], ['P105', 'd', 'F31', 'staticDeflectionM', 1000],
  ['P106', 'iso', 'F32', 'isolationPercent', 1],
  ['P107', 'X', 'F33', 'swingAmplitudeM', 1000], ['P107', 'Z', 'F33', 'stretchAmplitudeM', 1000],
  ['P108', 'X', 'F34', 'swingAmplitudeM', 1000], ['P108', 'Z', 'F34', 'stretchAmplitudeM', 1000],
];

describe('every marked number comes from the fixtures', () => {
  it.each(ANSWERS)('%s %s', (p, field, f, quantity, factor) => {
    const got = byId(p).fields.find((x) => x.id === field) as NumberField, want = fixtureValue(f, quantity) * factor;
    expect(Math.abs(got.expected - want)).toBeLessThanOrEqual(1e-8 * Math.max(1, Math.abs(want)));
  });
  it('lists every number field', () => {
    const listed = new Set(ANSWERS.map(([p, f]) => `V04-${p} ${f}`));
    expect(all.flatMap((p) => p.fields.filter((f) => f.kind === 'number' && !listed.has(`${p.id} ${f.id}`)).map((f) => `${p.id} ${f.id}`))).toEqual([]);
  });
  it('the choices are those the fixtures give', () => {
    const picked = (p: string, f: string) => { const field = byId(p).fields.find((x) => x.id === f)!; if (field.kind !== 'choice') throw new Error(p); return field.options[field.answer]; };
    expect((fixture('F24').expectedState as { region: string }).region).toBe('below-crossover');
    expect(picked('P006', 'help')).toBe('make it worse');
    const helps = (fixture('F29').expectedState as { mountsHelpAtRevPerMin: number[] }).mountsHelpAtRevPerMin;
    for (const rpm of [180, 300, 420, 900]) expect(picked('P103', 's' + rpm)).toBe(helps.includes(rpm) ? 'reduce the force' : 'make it worse');
    for (const [field, r] of [['three', '3'], ['one', '1']] as const) {
      const light = fixtureValue('F30', `transmissibility(z=0.05,r=${r})`), heavy = fixtureValue('F30', `transmissibility(z=0.3,r=${r})`);
      expect(picked('P104', field)).toBe(light < heavy ? 'ζ = 0.05' : 'ζ = 0.3');
    }
    expect(fixtureValue('F33', 'stretchAmplitudeM')).toBeGreaterThan(fixtureValue('F33', 'swingAmplitudeM'));
    expect(picked('P107', 'gap')).toMatch(/^Z,/);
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
const PLAIN: Readonly<Record<string, string>> = { '382': 'the natural speed of the stiff mounts in rev/min, tested by name below' };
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
const spoken = [floorSentence(RIG), compareSentence(), partsSentence(), quickRuleSentence(), peakSentence(), beginSentence(), ...MOUNTS.map((m) => mountSentence(m.k))];
const texts: readonly (readonly [string, string])[] = [
  ...drawn.map((s) => ['drawing', s] as const),
  ...spoken.map((s) => ['experiment', s] as const),
  ...strings(written).filter((s) => !s.startsWith('/lab/')).map((s) => ['lesson', s] as const),
  ...all.flatMap((p) => problemText(p).map((s) => [p.id, s] as const)),
  ...Object.entries(HINTS).flatMap(([id, lines]) => lines.map((s) => [id, s] as const)),
];

it('gives the natural speed of the stiff mounts, √(160 000/100) rad/s, in revolutions', () => {
  expect(mountSentence(MOUNTS[0].k)).toContain(`${Math.round((Math.sqrt(160_000 / 100) * 60) / (2 * Math.PI))} rev/min`);
});

it('reads the drawings too', () => expect(drawn.length).toBeGreaterThan(20));

describe('every printed number is one the fixtures hold', () => {
  it('finds each of them, to the decimals printed', () => {
    const lost = texts.flatMap(([where, s]) => printed(s).filter((n) => !known(n)).map((n) => `${where}: ${n} in "${s}"`));
    expect(lost).toEqual([]);
  });
  it('looks at many numbers, and would not accept a wrong one', () => {
    expect(texts.reduce((n, [, s]) => n + printed(s).length, 0)).toBeGreaterThan(400);
    expect([known('26.6'), known('26.93'), known('57.43')]).toEqual([true, false, false]);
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
    // Stiffnesses are multiplied in N/m and printed in kN/m.
    const kilo = /^[+]?[\d.−]+ kN/.test(part) && left !== null;
    return left === null || right === null ? [] : [{ shown: `${l} = ${r}`, left: metres ? left * 1000 : kilo ? left / 1000 : left, right, digits: /^−?\d+\.(\d+)$/.exec(r)?.[1]?.length ?? (/^−?\d+$/.test(r) ? 0 : 3) }];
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
  it('has four worked examples, four practice problems, and two questions for every objective', () => {
    expect(solved.map((p) => p.id)).toEqual(['V04-P001', 'V04-P005', 'V04-P002', 'V04-P006', 'V04-P003', 'V04-P007', 'V04-P004', 'V04-P008']);
    expect(solved.filter((p) => p.kind === 'worked')).toHaveLength(4);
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
    const quantities = (s: string) => [...s.matchAll(/(?<![\p{L}\d.])(\d+(?:\.\d+)?)\s?(kN\/m|N·s\/m|kg·m|N\/m|rad\/s|rev\/min|mm|kg|Hz|N|m|%)(?![\p{L}·²/])/gu)].map((m) => `${m[1]} ${m[2]}`);
    for (const p of all) for (const given of p.given ?? []) for (const q of quantities(given)) expect(quantities(p.prompt), `${p.id}: ${given}`).toContain(q);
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
