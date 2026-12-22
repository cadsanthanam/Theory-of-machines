import { describe, expect, it } from 'vitest';
import stored from './content-reference.json';
import { items, solved } from '../content';
import { concepts, mistakes, overview, recap, symbols, think } from '../lesson';
import { sentences } from '../../../src/shared/learning/authoring';
import type { Problem } from '../../../src/shared/learning/types';

// What the learner reads, checked statement by statement against tests/content-reference.json (computed without the production model):
//   1. every number in every worked step and every explanation is the reference number;
//   2. every printed sum ("2 × 240 / 360 = 1.33") gives the printed result when it is worked from the printed numbers;
//   3. every formula ("cutting angle = 180° + 2α", "S = 2 L r / d", "The stroke is 2 × L × sin α") holds for a reference case.
// A slip such as "180° − 2α" for the cutting angle fails here (see the last test).
const REF = stored.cases as unknown as Record<string, Record<string, unknown>>;
const ref = (id: string, key: string): number => { const v = REF[id]?.[key]; if (typeof v !== 'number') throw new Error(`no reference number ${id}/${key}`); return v; };
const given = (id: string) => REF[id]!.given as Record<string, number>;
const all: readonly Problem[] = [...solved, ...items];
const byId = (id: string) => { const p = all.find((x) => x.id === id); if (!p) throw new Error('no problem ' + id); return p; };
const round = (v: number, digits: number) => Number(v.toFixed(digits));
const numbers = (s: string): number[] => (s.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
const SIN = (degrees: number) => Math.sin((degrees * Math.PI) / 180);

const reading: string[] = [
  overview.question, ...overview.story, overview.guess, ...concepts.flatMap((c) => [c.gist, ...c.body, c.formula, c.example ?? '']), ...symbols.flat(), ...mistakes.flat(), think.prompt, think.answer,
  ...recap.ideas, ...recap.table.flat(), recap.tableNote, ...recap.limits, ...recap.recall.flatMap((r) => [r.prompt, r.answer]), ...recap.glossary.flat(),
].filter(Boolean);
const problemText: string[] = all.flatMap((p) => [p.prompt, ...(p.given ?? []), p.hint ?? '', p.slip, p.explanation, ...(p.methods ?? []).flatMap((m) => m.steps), ...p.fields.flatMap((f) => (f.kind === 'choice' ? f.options : []))]).filter(Boolean);
const everything = [...reading, ...problemText];

// A small calculator for the formulas as they are printed: numbers, degrees, × / + −, brackets, sin of an angle in degrees,
// named quantities, and quantities written side by side ("2 L r / d", "2α", "d sin α").
type Values = Readonly<Record<string, number>>;
type Token = { readonly t: 'num'; readonly v: number } | { readonly t: 'op'; readonly v: string };
function tokens(source: string, values: Values): Token[] {
  const names = Object.keys(values).sort((a, b) => b.length - a.length), out: Token[] = [];
  let rest = source.trim();
  while (rest) {
    const number = /^\d+(?:\.\d+)?/.exec(rest);
    const name = names.find((x) => rest.startsWith(x) && !(x.length === 1 && /^[A-Za-z]/.test(rest.slice(1))));
    if (/^[\s°]/.test(rest)) rest = rest.slice(1);
    else if (number) { out.push({ t: 'num', v: Number(number[0]) }); rest = rest.slice(number[0].length); }
    else if (rest.startsWith('sin') && !/^[A-Za-z]/.test(rest.slice(3))) { out.push({ t: 'op', v: 'sin' }); rest = rest.slice(3); }
    else if ('×/+−()'.includes(rest[0]!)) { out.push({ t: 'op', v: rest[0]! }); rest = rest.slice(1); }
    else if (name) { out.push({ t: 'num', v: values[name]! }); rest = rest.slice(name.length); }
    else throw new Error(`cannot read "${rest}" in "${source}"`);
  }
  return out;
}
function evaluate(source: string, values: Values): number {
  const list = tokens(source, values);
  let at = 0;
  const peek = () => list[at], op = (v: string) => { const k = list[at]; return k?.t === 'op' && k.v === v; };
  const startsFactor = () => { const k = peek(); return !!k && (k.t === 'num' || k.v === '(' || k.v === 'sin'); };
  function factor(): number {
    const k = list[at++];
    if (!k) throw new Error(`"${source}" ends too soon`);
    if (k.t === 'num') return k.v;
    if (k.v === 'sin') return SIN(factor());
    if (k.v === '(') { const v = sum(); if (!op(')')) throw new Error(`no closing bracket in "${source}"`); at++; return v; }
    throw new Error(`unexpected ${k.v} in "${source}"`);
  }
  function product(): number {
    let v = factor();
    for (;;) {
      if (op('×')) { at++; v *= factor(); } else if (op('/')) { at++; v /= factor(); } else if (startsFactor()) v *= factor(); else return v;
    }
  }
  function sum(): number {
    let v = product();
    for (;;) { if (op('+')) { at++; v += product(); } else if (op('−')) { at++; v -= product(); } else return v; }
  }
  const v = sum();
  if (at !== list.length) throw new Error(`could not read all of "${source}"`);
  return v;
}
const same = (a: number, b: number) => Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(b));

/** The quantities of one reference case under the names the text uses. */
function quantities(id: string): Values {
  const g = given(id);
  return {
    α: ref(id, 'alphaDeg'), r: g.r ?? ref(id, 'crankRadiusMm'), d: g.d!, L: g.L!, N: g.rpm!, T: ref(id, 'turnS'), S: ref(id, 'strokeMm'), Q: ref(id, 'ratio'),
    'cutting angle': ref(id, 'cutAngleDeg'), 'return angle': ref(id, 'returnAngleDeg'), 'cutting time': ref(id, 'cutTimeS'), 'return time': ref(id, 'returnTimeS'),
    'time ratio': ref(id, 'ratio'), stroke: ref(id, 'strokeMm'), 'average speed': ref(id, 'meanCutMmPerS'), time: ref(id, 'cutTimeS'),
  };
}
// One piece of a printed formula, and a run of them. A run never ends in a space, so "a = b = c" is read as three sides.
const PIECE = String.raw`(?:(?:cutting|return) (?:angle|time)|time(?![A-Za-z])|sin(?![A-Za-z])|[αrdLNQTS](?![A-Za-z])|\d+(?:\.\d+)?|[°×/+−()])`;
const RUN = `${PIECE}(?:\\s*${PIECE})*`;
const symbolic = (expression: string) => /[αrdLNQTS]|angle|time/.test(expression);
/** Every formula statement found in the text that does not hold for the given quantities. Returns the checked count as well. */
function wrongStatements(lines: readonly string[], values: Values): { checked: number; wrong: string[] } {
  const wrong: string[] = [];
  let checked = 0;
  const check = (what: string, value: number, expected: number) => { checked++; if (!same(value, expected)) wrong.push(`${what}: ${value} against ${expected}`); };
  for (const line of lines) {
    // "sin α = r / d", "r = d × sin α", "S = 2 L r / d", "T = 60 / N", "cutting angle = 180° + 2α", "time ratio = cutting time / return time = (…) / (…)".
    const equation = new RegExp(String.raw`(?<![A-Za-zα])(sin α|cutting angle|return angle|time ratio|average speed|[αrSTQ])((?:\s=\s${RUN})+)`, 'g');
    for (const m of line.matchAll(equation)) {
      const sides = m[2]!.split(' = ').map((x) => x.trim()).filter((x) => x && symbolic(x));
      for (const side of sides) check(`${m[1]} = ${side} in "${line}"`, evaluate(side, values), evaluate(m[1]!, values));
    }
    // "The cutting angle is 180° + 2α", "The stroke is 2 × L × sin α", "The cutting time is T × cutting angle / 360°".
    const named = new RegExp(String.raw`(cutting angle|return angle|cutting time|return time|stroke) is (${RUN})`, 'gi');
    for (const m of line.matchAll(named)) if (symbolic(m[2]!)) check(`${m[1]} is ${m[2]!.trim()} in "${line}"`, evaluate(m[2]!.trim(), values), values[m[1]!.toLowerCase()]!);
    for (const m of line.matchAll(new RegExp(String.raw`P moves (${RUN}) sideways`, 'g'))) check(`P moves ${m[1]} in "${line}"`, evaluate(m[1]!, values), values.stroke!);
    for (const m of line.matchAll(new RegExp(String.raw`one turn takes (?:T = )?(${RUN})`, 'gi'))) if (symbolic(m[1]!)) check(`one turn takes ${m[1]!.trim()} in "${line}"`, evaluate(m[1]!.trim(), values), values.T!);
    // "turns through 180° + 2α … while the tool cuts", "180° − 2α on the return and 180° + 2α on the cut".
    for (const clause of sentences(line).flatMap((x) => x.split(/ and | {2}· {2}/))) {
      const plus = clause.includes('180° + 2α'), minus = clause.includes('180° − 2α'), cut = /\bcut(s|ting)?\b/i.test(clause), back = /\breturn(s|ing)?\b/i.test(clause);
      if (plus !== minus && cut !== back) check(`${plus ? '180° + 2α' : '180° − 2α'} with ${cut ? 'the cut' : 'the return'} in "${clause}"`, evaluate(plus ? '180° + 2α' : '180° − 2α', values), values[cut ? 'cutting angle' : 'return angle']!);
    }
  }
  return { checked, wrong };
}

describe('M05 worked steps and explanations carry the reference numbers', () => {
  const r1 = (id: string, key: string) => round(ref(id, key), 1), r2 = (id: string, key: string) => round(ref(id, key), 2), r0 = (id: string, key: string) => round(ref(id, key), 0);
  it('M05-P011: every step of both methods', () => {
    const id = 'M05-P011', g = given(id), [calc, drawing] = byId(id).methods!;
    const alpha = r1(id, 'alphaDeg'), cut = r1(id, 'cutAngleDeg'), back = r1(id, 'returnAngleDeg'), turn = r2(id, 'turnS');
    expect(calc!.steps.map(numbers)).toEqual([
      [g.r, g.d, round(g.r! / g.d!, 3), alpha],
      [180, 2, 180, 2, alpha, cut],
      [180, 2, back, cut, back, 360],
      [60, g.rpm, turn],
      [turn, cut, 360, r2(id, 'cutTimeS'), turn, back, 360, r2(id, 'returnTimeS')],
      [cut, back, r2(id, 'ratio'), r2(id, 'ratio')],
      [2, 2, g.L, g.r, g.d, r1(id, 'strokeMm')],
      [r1(id, 'strokeMm'), round(ref(id, 'cutTimeS'), 3), r0(id, 'meanCutMmPerS'), r1(id, 'strokeMm'), round(ref(id, 'returnTimeS'), 3), r0(id, 'meanReturnMmPerS')],
    ]);
    // By drawing, 1 mm on paper for every 2 mm on the machine: each length is given on the machine and then on paper.
    expect(drawing!.steps.map(numbers)).toEqual([
      [1, 2], [g.d, g.d! / 2, g.d! / 2], [g.r, g.r! / 2], [], [],
      [r0(id, 'returnAngleDeg')], [360, r0(id, 'returnAngleDeg'), r0(id, 'cutAngleDeg')], [r0(id, 'cutAngleDeg'), r0(id, 'returnAngleDeg'), r2(id, 'ratio')],
    ]);
    expect(drawing!.steps[1]).toContain('on the machine, so 100 mm on paper'); expect(drawing!.steps[2]).toContain('on the machine, so 50 mm on paper');
    for (const step of drawing!.steps) if (/\d mm/.test(step) && !step.includes('scale')) expect(step, step).toMatch(/on paper/);
  });
  it('M05-P013: every step of both methods', () => {
    const id = 'M05-P013', g = given(id), [calc, shareOut] = byId(id).methods!;
    const alpha = r1(id, 'alphaDeg'), cut = r1(id, 'cutAngleDeg'), back = r1(id, 'returnAngleDeg'), turn = r2(id, 'turnS'), sin = round(SIN(ref(id, 'alphaDeg')), 3), radius = r1(id, 'crankRadiusMm');
    expect(calc!.steps.map(numbers)).toEqual([
      [90, 1, 1, 90, round(g.Q! - 1, 2), round(g.Q! + 1, 2), alpha],
      [g.d, sin, radius],
      [180, 2, alpha, cut, back, r2(id, 'ratio')],
      [60, g.rpm, turn, turn, cut, 360, r2(id, 'cutTimeS'), r2(id, 'returnTimeS')],
      [2, 2, g.L, sin, r1(id, 'strokeMm')],
    ]);
    expect(shareOut!.steps.map(numbers)).toEqual([[g.Q, g.Q, 1], [360, g.Q, 1, back, 360, back, cut], [180, 2, cut, 180, 2, alpha], [g.d, sin, radius]]);
  });
  it('practice problems and questions: every number in each explanation', () => {
    const why = (id: string) => numbers(byId(id).explanation);
    const shown = (id: string) => { const m = /α = (\d+(?:\.\d+)?)°/.exec(byId(id).explanation); if (!m) throw new Error(id + ' does not print α'); return Number(m[1]); };
    for (const id of ['M05-P012', 'M05-P018']) {
      const g = given(id);
      expect(why(id).slice(0, 4)).toEqual([round(g.r! / g.d!, 2), shown(id), r1(id, 'cutAngleDeg'), r1(id, 'returnAngleDeg')]);
    }
    expect(why('M05-P018')[4]).toBe(r2('M05-P018', 'ratio'));
    for (const id of ['M05-P014', 'M05-P020']) expect(why(id)).toEqual([shown(id), r1(id, 'cutAngleDeg'), r1(id, 'returnAngleDeg'), r1(id, 'crankRadiusMm')]);
    // The α that is printed is the reference α, and a learner who uses it reaches the printed angles (to the last digit).
    for (const id of ['M05-P012', 'M05-P014', 'M05-P018', 'M05-P020']) {
      expect(Math.abs(shown(id) - ref(id, 'alphaDeg')), id).toBeLessThanOrEqual(0.05);
      expect((180 + 2 * shown(id)).toFixed(1), id).toBe(ref(id, 'cutAngleDeg').toFixed(1)); expect((180 - 2 * shown(id)).toFixed(1), id).toBe(ref(id, 'returnAngleDeg').toFixed(1));
    }
    const g15 = given('M05-P015'), g16 = given('M05-P016'), g17 = given('M05-P017'), pair = REF['M05-P019']!.given as unknown as Record<'A' | 'B', Record<string, number>>;
    expect(why('M05-P015')).toEqual([g15.cutTimeS, g15.returnTimeS, r2('M05-P015', 'turnS'), g15.cutTimeS, r2('M05-P015', 'turnS'), r0('M05-P015', 'cutAngleDeg'), r0('M05-P015', 'returnAngleDeg')]);
    expect(why('M05-P016')).toEqual([360, g16.cutAngleDeg, r1('M05-P016', 'returnAngleDeg'), r2('M05-P016', 'turnS'), r2('M05-P016', 'cutTimeS'), r2('M05-P016', 'returnTimeS')]);
    const after = 60 / g17.rpmAfter!, before = 60 / g17.rpmBefore!;
    expect(why('M05-P017')).toEqual([g17.cutTimeBeforeS, g17.returnTimeBeforeS, r2('M05-P017', 'ratioAfter'), after, before, g17.cutTimeBeforeS, after, before, r2('M05-P017', 'cutTimeAfterS')]);
    expect(why('M05-P019')).toEqual([pair.A.r, pair.A.d, round(pair.A.r! / pair.A.d!, 3), pair.B.r, pair.B.d, round(pair.B.r! / pair.B.d!, 3), r2('M05-P019', 'ratioA'), r0('M05-P019', 'strokeAMm')]);
  });
});

describe('M05 printed sums and formulas hold', () => {
  it('every printed sum gives its printed result when worked from the printed numbers', () => {
    const operand = String.raw`\(?\d+(?:\.\d+)?°?\)?`;
    const sum = new RegExp(String.raw`(${operand}(?:\s*[×/+−]\s*${operand})+)\s*=\s*(\d+(?:\.\d+)?)`, 'g');
    let checked = 0;
    for (const line of everything) for (const m of line.matchAll(sum)) {
      // A sum must not be the tail of a longer product that starts with a letter ("L × 2 × 3 = …").
      expect(/[×/+−]\s*$/.test(line.slice(0, m.index)), `sum cut short in "${line}"`).toBe(false);
      const digits = (m[2]!.split('.')[1] ?? '').length;
      expect(round(evaluate(m[1]!, {}), digits), `${m[0]} in "${line}"`).toBe(Number(m[2]));
      checked++;
    }
    expect(checked, String(checked)).toBeGreaterThanOrEqual(30);
  });
  it('every formula statement in the reading text and the problems holds for a reference case', () => {
    // A forward case and a design case with no round angle, so a wrong formula cannot pass by chance.
    for (const id of ['M05-P012', 'M05-P018']) {
      const found = wrongStatements(everything, quantities(id));
      expect(found.wrong, id).toEqual([]);
      expect(found.checked, String(found.checked)).toBeGreaterThanOrEqual(50);
    }
  });
  it('the formula table of the Recap gives the reference value in every row', () => {
    const id = 'M05-P012', v = quantities(id);
    const expected: Record<string, number> = { 'Cutting angle of the crank': v['cutting angle']!, 'Return angle of the crank': v['return angle']!, 'Cutting time': v['cutting time']!, 'Return time': v['return time']!, 'Time ratio': v['time ratio']! };
    let bare = 0;
    for (const [quantity, formula] of recap.table) {
      if (formula.includes('=')) continue; // checked as a statement above
      expect(same(evaluate(formula, v), expected[quantity]!), `${quantity}: ${formula}`).toBe(true); bare++;
    }
    expect(bare).toBe(5);
    expect(wrongStatements(recap.table.map((row) => row[1]), v)).toEqual({ checked: 5, wrong: [] });
  });
  it('a wrong sign, a formula turned upside down or a missing factor is caught', () => {
    const v = quantities('M05-P012');
    for (const slip of [
      'The cutting angle is 180° − 2α.', 'cutting angle = 180° − 2α   ·   return angle = 180° + 2α', 'The crank turns through 180° − 2α along it while the tool cuts.',
      'Start with sin α = d / r.', 'The crank radius is r = d / sin α.', 'S = L r / d', 'The stroke is 2 × L × r × d.', 'At N rev/min one turn takes T = N / 60 seconds.',
      'α = 90° × (Q + 1) / (Q − 1)', 'The return time is T × cutting angle / 360°.', 'time ratio = return time / cutting time',
      'time ratio = cutting time / return time = (180° − 2α) / (180° + 2α)', 'Between them P moves L × sin α sideways.',
    ]) expect(wrongStatements([slip], v).wrong.length, slip).toBeGreaterThan(0);
    expect(() => evaluate('2 × L ×', v)).toThrow();
  });
});
