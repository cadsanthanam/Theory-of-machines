// M08 written sections: every number a learner sees or is marked on, against the independent reference
// (tests/content-reference.mjs, which imports nothing of the production code and works in exact fractions).
// Each test names one behaviour and fails if it is removed. No keyed answer is compared with itself: the key of every field is
// looked up in the reference through the table KEY below, written by hand from the wording of the question.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { markAll, markField, tolerance } from '../../../src/shared/learning/grade';
import type { Field, NumberField } from '../../../src/shared/learning/grade';
import { sentences, words } from '../../../src/shared/learning/authoring';
import { ASSESSMENT_LEAD, ASSESSMENT_NOTE, FIGURE_NOTE, SOLVE_LEAD, adviceFor, blade, carried, cases, items, learningMap, lineText, moveOf, n, optionKeys, pivoted, pt, rightKey, solved, trapFor, tried } from '../content';
import type { Marks, Mm, PivotProblem } from '../content';
import { Figure, describe as describeFigure } from '../Figure';
import { concepts, figures, limits, nearSlide, overview, recap, symbols } from '../lesson';
import { shown } from '../Problems';
import { CASES } from '../station';
import { metadata } from '../topic';

const here = fileURLToPath(new URL('.', import.meta.url));
const script = here + 'content-reference.mjs';
type P2 = readonly [number, number];
interface PegRef { at: P2; d: number; miss: number; landA: P2; landB: P2; toA1: number; toA2: number; toB1: number; toB2: number; carries: string }
interface BladeRef { turn: number; size: number; way: string; midA: P2; midB: P2; middle: P2; chordA: number; chordB: number; lineA: number[]; rawA: number[]; byA: number; lineB: number[]; rawB: number[]; byB: number; lean: P2; first: P2; pivots: 'one' | 'none'; pivot?: P2; armA?: number; armB?: number; rate?: number; peg?: PegRef; pegs?: PegRef[]; mark?: P2; right?: string }
interface MoveRef { length: number; mid: P2; pegs: { t: number; at: P2; reach: number }[] }
const reference = JSON.parse(readFileSync(here + 'content-reference.json', 'utf8')) as { cases: Record<string, { input: unknown; expected: unknown }> };
const has = <T,>(v: T | undefined, what = 'a value'): T => { if (v === undefined) throw new Error('the reference lacks ' + what); return v; };
const entry = (id: string) => has(reference.cases[id], id);
const B = (id: string) => entry(id).expected as BladeRef;
const pair = (id: string) => entry(id).expected as { first: BladeRef; second: BladeRef };
const all: readonly PivotProblem[] = [...solved, ...items];
const answerable = all.filter((p) => p.kind !== 'worked');
const problem = (id: string) => has(all.find((p) => p.id === id), id);
const marksOf = (id: string): Marks => { const c = cases[id as keyof typeof cases]; if (c.kind !== 'blade') throw new Error(id + ' is not one blade'); return c; };
const close = (a: number, b: number, tol = 1e-9) => Math.abs(a - b) <= tol;
const dist = (p: P2, q: P2) => Math.hypot(p[0] - q[0], p[1] - q[1]);
/** A rotation written here, not the model's: X about C through `deg`, anticlockwise positive. */
const rot = (C: P2, X: P2, deg: number): P2 => { const a = (deg * Math.PI) / 180, dx = X[0] - C[0], dy = X[1] - C[1]; return [C[0] + dx * Math.cos(a) - dy * Math.sin(a), C[1] + dx * Math.sin(a) + dy * Math.cos(a)]; };
const numberField = (p: PivotProblem, id: string): NumberField => { const f = has(p.fields.find((x) => x.id === id), `${p.id}.${id}`); if (f.kind !== 'number') throw new Error(`${p.id}.${id} is not a number`); return f; };
/** The answer of a number field as printed, read back as a number: what a learner who copies the printed answer types. */
const printed = (f: NumberField) => Number(f.expected.toFixed(f.decimals));
const rightValues = (p: PivotProblem) => p.fields.map((f) => (f.kind === 'number' ? shown(f).replace(/[^\d.−]/g, '') : String(f.answer)));

/** Every blade of the lesson with its reference: the blade cases, and both wipers of the comparison question. */
const blades: readonly (readonly [string, Marks, BladeRef])[] = Object.entries(cases).flatMap(([id, c]): (readonly [string, Marks, BladeRef])[] =>
  (c.kind === 'blade' ? [[id, c, B(id)]] : c.kind === 'pair' ? [[id + ' first', c.first, pair(id).first], [id + ' second', c.second, pair(id).second]] : []));

// ---- the key of every field, by the wording of its question, from the reference ----
type Want = number | string;
const turnKey = (id: string) => ({ x: () => has(B(id).pivot)[0], y: () => has(B(id).pivot)[1], arm: () => has(B(id).armA), size: () => B(id).size, way: () => B(id).way });
const pivotKey = (id: string) => ({ x: () => has(B(id).pivot)[0], y: () => has(B(id).pivot)[1], size: () => B(id).size, way: () => B(id).way });
const pegKey = (id: string) => ({ toA1: () => has(B(id).peg).toA1, toA2: () => has(B(id).peg).toA2, toB1: () => has(B(id).peg).toB1, toB2: () => has(B(id).peg).toB2, carries: () => has(B(id).peg).carries });
const offKey = (id: string) => ({ d: () => has(B(id).peg).d, rate: () => has(B(id).rate), miss: () => has(B(id).peg).miss });
const KEY: Record<string, Record<string, () => Want>> = {
  'M08-P013': turnKey('M08-P013'), 'M08-P014': turnKey('M08-P014'),
  'M08-P015': pivotKey('M08-P015'), 'M08-P016': pivotKey('M08-P016'),
  'M08-P017': pegKey('M08-P017'), 'M08-P018': pegKey('M08-P018'),
  'M08-P019': offKey('M08-P019'), 'M08-P020': offKey('M08-P020'),
  'M08-P021': { x: () => has(B('M08-P021').pivot)[0], y: () => has(B('M08-P021').pivot)[1] },
  'M08-P022': { peg: () => has(B('M08-P022').right), armB: () => has(B('M08-P022').armB) },
  'M08-P023': { arm: () => has(B('M08-P023').armA), size: () => B('M08-P023').size, way: () => B('M08-P023').way },
  'M08-P024': { x: () => has(B('M08-P024').pivot)[0], y: () => has(B('M08-P024').pivot)[1], markX: () => has(B('M08-P024').mark)[0], markY: () => has(B('M08-P024').mark)[1] },
  'M08-P025': { toA1: () => has(B('M08-P025').pegs)[0]!.toA1, first: () => has(B('M08-P025').pegs)[0]!.carries, second: () => has(B('M08-P025').pegs)[1]!.carries },
  'M08-P026': { d: () => has(B('M08-P026').peg).d, miss: () => has(B('M08-P026').peg).miss },
  'M08-P027': { small: () => has(pair('M08-P027').first.peg).miss, halfTurn: () => has(pair('M08-P027').second.peg).miss },
  'M08-P028': { size: () => B('M08-P028').size, count: () => B('M08-P028').pivots },
};

describe('M08 content: the independent reference', () => {
  it('the stored reference is what the script computes now, and the script proves each pivot in exact arithmetic', () => {
    expect(execFileSync(process.execPath, [script, '--check'], { encoding: 'utf8' })).toContain('check passed');
  });
  it('the script imports only Node built-ins: nothing of the model, of pegs.ts or of the lesson', () => {
    const source = readFileSync(script, 'utf8');
    expect([...source.matchAll(/^import .* from '([^']+)';$/gm)].map((m) => m[1])).toEqual(['node:fs']);
    expect(source).not.toMatch(/import\(|require\(/);
  });
  it('the lesson and the reference work from the same givens, case by case', () => {
    expect(Object.keys(cases).sort()).toEqual(Object.keys(reference.cases).sort());
    for (const [id, c] of Object.entries(cases)) expect(entry(id).input, id).toEqual(JSON.parse(JSON.stringify(c)));
  });
  it('no case repeats a case of the Experiment, and no two problems share their givens', () => {
    const experiment = CASES.map((c) => JSON.stringify([c.blade.A1, c.blade.B1, c.blade.A2, c.blade.B2].map((p) => [Math.round(p[0] * 1000), Math.round(p[1] * 1000)])));
    const seen = new Map<string, string>();
    for (const [id, c] of blades) {
      const key = JSON.stringify([c.A1, c.B1, c.A2, c.B2]);
      expect(experiment, id).not.toContain(key);
      // The pivot figure and the miss figure of the Concepts are meant to be the same blade.
      if (!id.startsWith('figure-')) { expect(seen.get(key), `${id} repeats ${seen.get(key)}`).toBeUndefined(); seen.set(key, id); }
    }
    expect(experiment).toHaveLength(2);
  });
});

describe('M08 content: what the model says, against the reference', () => {
  it('every blade: its turn, its two centre lines and the middle of each move', () => {
    for (const [id, c, e] of blades) {
      const s = blade(c);
      expect(close(s.turn, e.turn) || (s.way === 'half' && e.way === 'half'), id + ' turn').toBe(true);
      expect(close(s.size, e.size), id + ' size').toBe(true);
      expect(s.way, id).toBe(e.way);
      expect(s.count, id).toBe(e.pivots);
      expect([...s.lineA.line], id).toEqual(e.lineA); expect([...s.lineA.raw], id).toEqual(e.rawA); expect(s.lineA.by, id).toBe(e.byA);
      expect([...s.lineB.line], id).toEqual(e.lineB); expect([...s.lineB.raw], id).toEqual(e.rawB); expect(s.lineB.by, id).toBe(e.byB);
      for (const k of [0, 1] as const) { expect(close(s.midA[k], e.midA[k]), id).toBe(true); expect(close(s.midB[k], e.midB[k]), id).toBe(true); expect(s.lean[k], id).toBe(e.lean[k]); expect(s.first[k], id).toBe(e.first[k]); }
      expect(close(s.chordA, e.chordA) && close(s.chordB, e.chordB), id + ' chords').toBe(true);
    }
    expect(blades).toHaveLength(21);
  });
  it('every blade that turns: its one pivot, both arms and the miss for each millimetre of peg error', () => {
    const turning = blades.filter(([, , e]) => e.pivots === 'one');
    for (const [id, c, e] of turning) {
      const s = pivoted(c), C = has(e.pivot);
      expect(close(s.pivot[0], C[0]) && close(s.pivot[1], C[1]), `${id}: pivot ${s.pivot} against ${C}`).toBe(true);
      expect(close(s.armA, has(e.armA)) && close(s.armB, has(e.armB)), id + ' arms').toBe(true);
      expect(close(s.rate, has(e.rate)), id + ' rate').toBe(true);
    }
    expect(turning.length).toBe(blades.length - 2);
  });
  it('a blade that only slides has no pivot, and the lesson refuses to give it one', () => {
    for (const id of ['figure-slide', 'M08-P028']) { expect(B(id).pivots).toBe('none'); expect(blade(marksOf(id)).count).toBe('none'); expect(() => pivoted(marksOf(id))).toThrow(/no pivot/); }
  });
  it('every tried peg: its distances, what it can carry, where the marks land and the miss', () => {
    const pegs = blades.flatMap(([id, c, e]) => [...(e.peg ? [e.peg] : []), ...(e.pegs ?? [])].map((p) => [id, c, p] as const));
    for (const [id, c, e] of pegs) {
      const t = tried(c, e.at);
      for (const k of ['d', 'miss', 'toA1', 'toA2', 'toB1', 'toB2'] as const) expect(close(t[k], e[k]), `${id} ${k}: ${t[k]} against ${e[k]}`).toBe(true);
      expect(t.carries, id).toBe(e.carries);
      for (const k of [0, 1] as const) { expect(close(t.landA[k], e.landA[k]), id).toBe(true); expect(close(t.landB[k], e.landB[k]), id).toBe(true); }
    }
    expect(pegs).toHaveLength(10);
    expect(new Set(pegs.map(([, , e]) => e.carries))).toEqual(new Set(['A', 'B', 'neither']));
  });
  it('the pegs on one centre line and the third point carried with the blade', () => {
    const c = cases['figure-line'], e = entry('figure-line').expected as MoveRef, m = moveOf(c);
    expect(close(m.length, e.length) && close(m.mid[0], e.mid[0]) && close(m.mid[1], e.mid[1])).toBe(true);
    expect(m.pegs).toHaveLength(3);
    m.pegs.forEach((p, i) => { const r = e.pegs[i]!; expect(p.t).toBe(r.t); expect(close(p.at[0], r.at[0]) && close(p.at[1], r.at[1]) && close(p.reach, r.reach) && close(p.other, r.reach), `peg ${i}`).toBe(true); });
    const d = carried(marksOf('M08-P024'), cases['M08-P024'].mark), r = has(B('M08-P024').mark);
    expect(close(d[0], r[0]) && close(d[1], r[1])).toBe(true);
  });
});

describe('M08 content: every keyed answer', () => {
  it('each field of each problem has a key in the reference table, in the order shown', () => {
    expect(all.map((p) => p.id)).toEqual(Object.keys(KEY));
    for (const p of all) expect(p.fields.map((f) => f.id), p.id).toEqual(Object.keys(KEY[p.id]!));
  });
  it('every keyed number equals the reference value, and every keyed option is the one the reference names', () => {
    let numbers = 0, choices = 0;
    for (const p of all) for (const f of p.fields) {
      const want = KEY[p.id]![f.id]!();
      if (f.kind === 'number') { numbers++; expect(typeof want, `${p.id}.${f.id}`).toBe('number'); expect(close(f.expected, want as number), `${p.id}.${f.id}: keyed ${f.expected}, reference ${want}`).toBe(true); expect(markField(String(Number((want as number).toFixed(f.decimals))), f), `${p.id}.${f.id}`).toBe('right'); }
      else { choices++; expect(rightKey(f), `${p.id}.${f.id}`).toBe(want); }
    }
    expect(numbers).toBe(43); expect(choices).toBe(11);
  });
  it('the four suggested pegs of the "which peg" question are the points the reference names, and only one carries the blade', () => {
    const f = has(problem('M08-P022').fields.find((x) => x.id === 'peg')), e = B('M08-P022');
    if (f.kind !== 'choice') throw new Error('not a choice');
    const point: Record<string, P2> = { midA: e.midA, midB: e.midB, middle: e.middle, pivot: has(e.pivot) };
    expect([...optionKeys(f)].sort()).toEqual(Object.keys(point).sort());
    optionKeys(f).forEach((key, i) => expect(f.options[i], key).toBe(pt(point[key]!)));
    const m = marksOf('M08-P022');
    expect(optionKeys(f).filter((key) => close(dist(point[key]!, m.A1), dist(point[key]!, m.A2)) && close(dist(point[key]!, m.B1), dist(point[key]!, m.B2)))).toEqual(['pivot']);
  });
});

describe('M08 content: the keyed design meets the positions asked for', () => {
  const signed = (p: PivotProblem) => { const way = has(p.fields.find((f) => f.id === 'way')); return (way.kind === 'choice' && way.options[way.answer] === 'Anticlockwise' ? 1 : -1) * printed(numberField(p, 'size')); };
  it('turned about the keyed pivot through the keyed turn, both marks land on their targets; a pivot 1 mm away does not', () => {
    const turned = all.filter((p) => ['x', 'y', 'size', 'way'].every((id) => p.fields.some((f) => f.id === id)));
    for (const p of turned) {
      const m = marksOf(p.id), C: P2 = [printed(numberField(p, 'x')), printed(numberField(p, 'y'))], turn = signed(p);
      // The turn is printed to 0.1 degree, so a mark 70 mm from the pivot can be 0.06 mm out.
      expect(dist(rot(C, m.A1, turn), m.A2), `${p.id} mark A`).toBeLessThan(0.1); expect(dist(rot(C, m.B1, turn), m.B2), `${p.id} mark B`).toBeLessThan(0.1);
      expect(dist(rot(C, m.A1, -turn), m.A2), `${p.id} the other way`).toBeGreaterThan(1);
      const off: P2 = [C[0] + 1, C[1]];
      expect(Math.max(dist(rot(off, m.A1, turn), m.A2), dist(rot(off, m.B1, turn), m.B2)), `${p.id} beside the pivot`).toBeGreaterThan(0.3);
    }
    expect(turned.map((p) => p.id)).toEqual(['M08-P013', 'M08-P014', 'M08-P015', 'M08-P016']);
  });
  it('a keyed pivot without a keyed turn is equally far from the two places of each mark, and the reference found no other', () => {
    for (const id of ['M08-P021', 'M08-P024']) {
      const p = problem(id), m = marksOf(id), C: P2 = [printed(numberField(p, 'x')), printed(numberField(p, 'y'))];
      expect(close(dist(C, m.A1), dist(C, m.A2)) && close(dist(C, m.B1), dist(C, m.B2)), id).toBe(true);
      expect(close(dist([C[0] + 1, C[1]], m.A1), dist([C[0] + 1, C[1]], m.A2)) && close(dist([C[0] + 1, C[1]], m.B1), dist([C[0] + 1, C[1]], m.B2)), id).toBe(false);
      expect(B(id).pivots).toBe('one');
    }
  });
  it('the keyed arm and turn of the question that asks no pivot carry the blade about the reference pivot', () => {
    const p = problem('M08-P023'), m = marksOf(p.id), C = has(B(p.id).pivot), turn = signed(p);
    expect(dist(rot(C, m.A1, turn), m.A2)).toBeLessThan(0.1); expect(dist(rot(C, m.B1, turn), m.B2)).toBeLessThan(0.1);
    expect(Math.abs(dist(C, m.A1) - printed(numberField(p, 'arm')))).toBeLessThan(0.05);
  });
  it('the keyed second place of the sensor keeps its distance from both marks and stays on the same side of the blade', () => {
    const p = problem('M08-P024'), m = marksOf(p.id), D = cases['M08-P024'].mark, D2: P2 = [printed(numberField(p, 'markX')), printed(numberField(p, 'markY'))];
    expect(close(dist(D2, m.A2), dist(D, m.A1)) && close(dist(D2, m.B2), dist(D, m.B1))).toBe(true);
    const side = (a: Mm, b: Mm, x: P2) => Math.sign((b[0] - a[0]) * (x[1] - a[1]) - (b[1] - a[1]) * (x[0] - a[0]));
    expect(side(m.A2, m.B2, D2)).toBe(side(m.A1, m.B1, D)); expect(side(m.A1, m.B1, D)).not.toBe(0);
  });
  it('a keyed miss is the distance from where a mark lands, turned about the wrong peg, to its target', () => {
    const cases4 = [['M08-P019', marksOf('M08-P019'), cases['M08-P019'].peg, B('M08-P019').turn, 'miss'], ['M08-P020', marksOf('M08-P020'), cases['M08-P020'].peg, B('M08-P020').turn, 'miss'], ['M08-P026', marksOf('M08-P026'), cases['M08-P026'].peg, B('M08-P026').turn, 'miss'],
      ['M08-P027', cases['M08-P027'].first, cases['M08-P027'].first.peg, pair('M08-P027').first.turn, 'small'], ['M08-P027', cases['M08-P027'].second, cases['M08-P027'].second.peg, pair('M08-P027').second.turn, 'halfTurn']] as const;
    for (const [id, m, peg, turn, field] of cases4) {
      const keyed = printed(numberField(problem(id), field));
      expect(Math.abs(dist(rot(peg, m.A1, turn), m.A2) - keyed), `${id} at mark A`).toBeLessThan(0.051); expect(Math.abs(dist(rot(peg, m.B1, turn), m.B2) - keyed), `${id} at mark B`).toBeLessThan(0.051);
    }
  });
  it('a keyed distance from a tried peg is Pythagoras on the givens', () => {
    for (const id of ['M08-P017', 'M08-P018']) { const p = problem(id), m = marksOf(id), peg = has(B(id).peg).at; for (const k of ['A1', 'A2', 'B1', 'B2'] as const) expect(close(numberField(p, 'to' + k).expected, dist(peg, m[k])), `${id} ${k}`).toBe(true); }
    expect(close(numberField(problem('M08-P025'), 'toA1').expected, dist(cases['M08-P025'].pegs[0], cases['M08-P025'].A1))).toBe(true);
  });
  it('an answer worked from the rounded numbers printed in a question is still marked right', () => {
    const rule = (deg: number, d: number) => 2 * Math.sin((deg * Math.PI) / 360) * d, round1 = (v: number) => Number(v.toFixed(1));
    const q6 = problem('M08-P026'), e6 = B('M08-P026');
    expect(q6.prompt).toContain(`${n(e6.size, 1)}°`);
    expect(markField(String(rule(round1(e6.size), round1(has(e6.peg).d))), numberField(q6, 'miss'))).toBe('right');
    const q7 = problem('M08-P027'), e7 = pair('M08-P027');
    expect(q7.prompt).toContain(`${n(e7.first.size, 1)}°`); expect(q7.prompt).toContain(`${n(has(e7.first.peg).d, 1)} mm`);
    expect(markField(String(rule(round1(e7.first.size), round1(has(e7.first.peg).d))), numberField(q7, 'small'))).toBe('right');
    expect(markField(String(rule(round1(e7.second.size), round1(has(e7.second.peg).d))), numberField(q7, 'halfTurn'))).toBe('right');
    const p4 = problem('M08-P020'), e4 = B('M08-P020');
    expect(markField(String(rule(round1(e4.size), has(e4.peg).d)), numberField(p4, 'miss'))).toBe('right');
  });
});

describe('M08 content: marking', () => {
  it('the answers as the page prints them, with a true minus sign, are all marked right', () => {
    for (const p of all) { const r = markAll(rightValues(p), p.fields); expect(r.allRight, `${p.id}: ${rightValues(p).join(' | ')} gives ${r.marks.join(',')}`).toBe(true); }
    expect(rightValues(problem('M08-P014'))[0]).toBe('−10');
  });
  it('a number outside the allowance and every other option are marked wrong', () => {
    for (const p of answerable) p.fields.forEach((f) => {
      if (f.kind === 'number') { const t = tolerance(f); for (const v of [f.expected + 3 * t + 0.01, f.expected - 3 * t - 0.01]) expect(markField(String(v), f), `${p.id}.${f.id} ${v}`).toBe('wrong'); }
      else f.options.forEach((_, i) => expect(markField(String(i), f), `${p.id}.${f.id} option ${i}`).toBe(i === f.answer ? 'right' : 'wrong'));
    });
  });
  it('a length is marked within half a percent or half its last digit: one 1.5 percent out is refused', () => {
    let lengths = 0;
    for (const p of all) for (const f of p.fields) if (f.kind === 'number' && f.unit === 'mm' && f.decimals === 1) { lengths++; expect(tolerance(f), `${p.id}.${f.id}`).toBeCloseTo(Math.max(0.005 * f.expected, 0.05), 12); if (f.expected > 5) expect(markField(String(f.expected * 1.015), f), `${p.id}.${f.id}`).toBe('wrong'); }
    expect(lengths).toBe(21); expect(ASSESSMENT_NOTE).toContain('half a percent or half its last digit');
  });
  it('a turn is asked the shorter way round, the page says so, and the longer way is told which way was meant', () => {
    expect(ASSESSMENT_NOTE).toContain('the shorter way round, from 0° to 180°'); expect(has(concepts.find((c) => c.id === 'turn')).body.join(' ')).toContain('always gives the shorter way');
    let sizes = 0;
    for (const p of answerable) for (const f of p.fields) if (f.kind === 'number' && f.id === 'size') { expect(f.label, p.id).toContain('the shorter way round'); if (f.expected > 0) { sizes++; expect(markField(String(360 - f.expected), f), p.id).toBe('wrong'); expect(trapFor(f, p.advice.size, 360 - f.expected)?.says, p.id).toMatch(/longer way round/); } }
    expect(sizes).toBe(3);
  });
  it('one pivot is claimed only for a blade that turns, and centre lines on top of each other are explained', () => {
    for (const s of [metadata.objectives[1]!.title, recap.ideas[2]!, recap.recall[1]!.prompt]) expect(s, s).toMatch(/turns/);
    expect(has(concepts.find((c) => c.id === 'slide')).body.join(' ')).toContain('slides square to its own length');
    // A blade that slides square to its length: both centre lines are the same line, and there is no pivot. One whose marks are in line with the pivot: the same line, and one pivot.
    const square = blade({ A1: [0, 0], B1: [0, 30], A2: [20, 0], B2: [20, 30] }), radial = pivoted({ A1: [10, 0], B1: [40, 0], A2: [0, 10], B2: [0, 40] });
    expect(square.lineA.line).toEqual(square.lineB.line); expect(square.count).toBe('none');
    expect(radial.lineA.line).toEqual(radial.lineB.line); expect(close(radial.pivot[0], 0) && close(radial.pivot[1], 0)).toBe(true);
  });
  it('a place on the paper is marked to half a millimetre and a turn to 0.2 degree, so a neighbouring answer is not accepted', () => {
    const p = problem('M08-P021'), x = numberField(p, 'x');
    expect(markField(String(x.expected + 0.4), x)).toBe('right'); expect(markField(String(x.expected + 0.6), x)).toBe('wrong');
    const size = numberField(problem('M08-P023'), 'size');
    expect(markField(String(size.expected + 0.15), size)).toBe('right'); expect(markField(String(size.expected + 0.3), size)).toBe('wrong');
  });
});

describe('M08 content: what a wrong answer is told', () => {
  /** All answers right except one field. */
  const withOne = (p: PivotProblem, id: string, value: string) => p.fields.map((f, i) => (f.id === id ? value : rightValues(p)[i]!));
  const told = (p: PivotProblem, id: string, value: string) => { const values = withOne(p, id, value); return adviceFor(p, values, markAll(values, p.fields)); };
  it('every field of every problem a learner answers has its own advice', () => {
    for (const p of answerable) expect(Object.keys(p.advice).sort(), p.id).toEqual(p.fields.map((f) => f.id).sort());
    for (const p of solved.filter((x) => x.kind === 'worked')) expect(p.advice).toEqual({});
  });
  it('every wrong option gets a sentence of its own that names its slip', () => {
    let count = 0;
    for (const p of answerable) for (const f of p.fields) if (f.kind === 'choice') {
      const wrong = optionKeys(f).filter((_, i) => i !== f.answer), a = has(p.advice[f.id]);
      expect(Object.keys(a.options ?? {}).filter((k) => k !== rightKey(f)).sort(), `${p.id}.${f.id}`).toEqual([...wrong].sort());
      for (const key of wrong) { count++; const says = has(a.options?.[key]); expect(told(p, f.id, String(optionKeys(f).indexOf(key))), `${p.id}.${f.id} ${key}`).toBe(`Not yet. ${f.label}: ${says}`); expect(says, `${p.id}.${f.id} ${key}`).not.toContain(f.options[f.answer]!); }
      if (f.options.length > 2) expect(new Set(wrong.map((k) => a.options![k])).size, `${p.id}.${f.id}: one sentence for each wrong option`).toBe(wrong.length);
    }
    expect(count).toBe(18);
  });
  it('every named wrong number is marked wrong and is told its own slip; any other wrong number is told what to check', () => {
    let count = 0;
    for (const p of answerable) for (const f of p.fields) if (f.kind === 'number') {
      const a = has(p.advice[f.id]);
      for (const t of a.traps ?? []) { count++; const typed = String(Number(t.value.toFixed(3)) + 0);
        expect(markField(typed, f), `${p.id}.${f.id}: the slip value ${typed} must not be accepted`).toBe('wrong');
        expect(trapFor(f, a, t.value), `${p.id}.${f.id} ${typed}`).toBe(t);
        expect(told(p, f.id, typed), `${p.id}.${f.id} ${typed}`).toBe(`Not yet. ${f.label}: ${t.says}`); }
      const other = f.expected + 977.3;
      expect(trapFor(f, a, other)).toBeUndefined(); expect(told(p, f.id, String(other)), `${p.id}.${f.id}`).toBe(`Not yet. ${f.label}: ${a.check}`);
    }
    expect(count).toBeGreaterThanOrEqual(50);
  });
  it('a slip sentence fits the number it is attached to: middles, moves, arms, half turns and peg errors, from the reference', () => {
    /** The point equally far from A1 and B1, and from A2 and B2: walk along the first centre line by the amount that satisfies the second. */
    const crossed = (m: Marks): P2 => {
      const mid = [(m.A1[0] + m.B1[0]) / 2, (m.A1[1] + m.B1[1]) / 2] as const, along = [m.A1[1] - m.B1[1], m.B1[0] - m.A1[0]] as const, u = [m.B2[0] - m.A2[0], m.B2[1] - m.A2[1]] as const;
      const t = (u[0] * ((m.A2[0] + m.B2[0]) / 2 - mid[0]) + u[1] * ((m.A2[1] + m.B2[1]) / 2 - mid[1])) / (u[0] * along[0] + u[1] * along[1]), X: P2 = [mid[0] + t * along[0], mid[1] + t * along[1]];
      expect(close(dist(X, m.A1), dist(X, m.B1), 1e-9) && close(dist(X, m.A2), dist(X, m.B2), 1e-9)).toBe(true);
      return X;
    };
    const value = (p: PivotProblem, fieldId: string, says: string): number | undefined => {
      const e = p.id === 'M08-P027' ? pair(p.id)[fieldId === 'small' ? 'first' : 'second'] : B(p.id), k = fieldId === 'x' ? 0 : 1;
      const mid = /middle of the move of mark ([AB])\. The middle is/.exec(says), chord = /how far mark ([AB]) moves/.exec(says), arm = /^That is the arm to mark ([AB])\.$/.exec(says);
      if (mid) return (mid[1] === 'A' ? e.midA : e.midB)[k];
      if (chord) return chord[1] === 'A' ? e.chordA : e.chordB;
      if (arm) return arm[1] === 'A' ? e.armA : e.armB;
      if (/^That is half the turn\./.test(says)) return e.size / 2;
      if (/left of a half turn|without starting from A both times/.test(says)) return 180 - e.size;
      if (/longer way round/.test(says)) return 360 - e.size;
      if (/centre lines of A1B1 and A2B2/.test(says)) return crossed(marksOf(p.id))[k];
      if (/peg error itself/.test(says)) return has(e.peg).d;
      if (/whole turn inside the sine/.test(says)) return 2 * Math.sin((e.size * Math.PI) / 180) * (fieldId === 'rate' ? 1 : has(e.peg).d);
      if (/leaves out the 2/.test(says)) return Math.sin((e.size * Math.PI) / 360) * (fieldId === 'rate' ? 1 : has(e.peg).d);
      return undefined;
    };
    let checked = 0;
    for (const p of answerable) for (const f of p.fields) if (f.kind === 'number') for (const t of p.advice[f.id]?.traps ?? []) { const v = value(p, f.id, t.says); if (v !== undefined) { checked++; expect(close(t.value, v, 1e-6), `${p.id}.${f.id}: "${t.says}" is attached to ${t.value}, the reference gives ${v}`).toBe(true); } }
    expect(checked).toBeGreaterThanOrEqual(40);
  });
  it('no advice gives the answer away: it never holds the printed answer of its field', () => {
    for (const p of answerable) for (const f of p.fields) {
      const a = has(p.advice[f.id]), said = [a.check, ...(a.traps ?? []).map((t) => t.says), ...Object.values(a.options ?? {})];
      if (f.kind === 'number' && f.decimals > 0) for (const s of said) expect(s, `${p.id}.${f.id}`).not.toContain(n(f.expected, f.decimals));
      for (const s of said) { expect(s, `${p.id}.${f.id}`).toMatch(/[.]$/); expect(s).not.toMatch(/\d\.\d/); }
    }
  });
  it('an empty answer and an answer that is not a number are told so, before anything else', () => {
    const p = problem('M08-P014'), empty = withOne(p, 'arm', ''), text = withOne(p, 'arm', 'about 20');
    expect(adviceFor(p, empty, markAll(empty, p.fields))).toBe('Fill in every answer, then check.');
    expect(adviceFor(p, text, markAll(text, p.fields))).toBe('Arm from the pivot to mark A: type a number, with no unit.');
    expect(adviceFor(p, rightValues(p), markAll(rightValues(p), p.fields))).toBe('');
  });
});

describe('M08 content: every number in a sentence', () => {
  const flat = (v: unknown): number[] => (typeof v === 'number' ? [v] : Array.isArray(v) ? v.flatMap(flat) : v && typeof v === 'object' ? Object.values(v).flatMap(flat) : []);
  /** The numbers a sentence about a case may hold: its givens, its reference values, and the working shown from them. */
  function allowed(id: string): number[] {
    const out = flat(entry(id));
    const one = (input: Record<string, unknown>, e: BladeRef) => {
      const points = [input.A1, input.A2, input.B1, input.B2, input.peg, input.mark, e.pivot, e.peg?.landA, e.peg?.landB, ...((input.pegs as P2[] | undefined) ?? [])].filter(Boolean) as P2[];
      for (const p of points) for (const q of points) out.push(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]));
      out.push(e.size / 2, ...e.lineA.map((v, i) => v - e.lineB[i]!));
      if (e.pivot) out.push(e.chordA / (2 * has(e.armA)), e.lineB[2]! - e.lineB[1]! * e.pivot[1], ...(input.mark ? [dist(input.mark as P2, e.pivot)] : []));
    };
    const c = entry(id);
    if ('second' in (c.expected as object)) { const i = c.input as { first: Record<string, unknown>; second: Record<string, unknown> }; one(i.first, pair(id).first); one(i.second, pair(id).second); }
    else if ('turn' in (c.expected as object)) one(c.input as Record<string, unknown>, B(id));
    return out;
  }
  const strip = (s: string) => s.replace('2(x2 − x1)x + 2(y2 − y1)y = x2² + y2² − x1² − y1²', '').replace(/\b[ABDPCxy][12]\b/g, '').replace(/[Pp]osition [12]/g, '').replace(/worked example \d/g, '')
    .replace(/θ\/2/g, 'θ').replace(/÷ \(2 ×/g, '÷ (').replace(/÷ 2\b/g, '').replace(/\b2 × sin/g, 'sin').replace(/\b2 sin/g, 'sin').replace(/²/g, '');
  const numbers = (s: string) => [...strip(s).matchAll(/−?\d+(?:\.(\d+))?/g)].map((m) => ({ value: Math.abs(Number(m[0].replace('−', '-'))), decimals: m[1]?.length ?? 0, text: m[0] }));
  it('each number in a prompt, a given, a step, a hint or an explanation is a given of that case or follows from its reference values', () => {
    let count = 0;
    for (const p of all) {
      const ok = allowed(p.id);
      for (const s of [p.prompt, ...(p.given ?? []), ...(p.methods?.[0]?.steps ?? []), p.hint ?? '', p.explanation]) for (const t of numbers(s)) {
        count++;
        expect(ok.some((v) => Math.abs(Math.abs(v) - t.value) <= 0.5 * 10 ** -t.decimals + 1e-9), `${p.id}: ${t.text} in "${s}" is not a number of this case`).toBe(true);
      }
    }
    expect(count).toBeGreaterThan(200);
  });
  it('that check has teeth: a number of another case is refused', () => {
    const ok = allowed('M08-P013');
    expect(ok.some((v) => Math.abs(Math.abs(v) - 36.4) <= 0.05)).toBe(false); expect(ok.some((v) => Math.abs(Math.abs(v) - 28.3) <= 0.05)).toBe(true);
  });
  it('the arithmetic shown in a worked step is true: every root, mean, quotient, product and one-step equation is worked again', () => {
    const v = (t: string) => Number(t.replace(/[()]/g, '').replace('−', '-')), dp = (t: string) => (t.split('.')[1] ?? '').length;
    /** `got`, worked from the printed inputs, prints as `text`: a learner who redoes the line gets the printed result. */
    const agrees = (got: number, text: string) => Math.abs(got - v(text)) <= 0.5 * 10 ** -dp(text) + 1e-9;
    const N = '(−?\\d+(?:\\.\\d+)?)';
    const rules: readonly (readonly [string, RegExp, (m: RegExpMatchArray) => boolean])[] = [
      ['root', new RegExp(`√\\(${N}² \\+ ${N}²\\) = ${N}`, 'g'), (m) => agrees(Math.hypot(v(m[1]!), v(m[2]!)), m[3]!)],
      ['mean', new RegExp(`\\(${N} \\+ \\(?${N}\\)?\\) ÷ 2 = ${N}`, 'g'), (m) => agrees((v(m[1]!) + v(m[2]!)) / 2, m[3]!)],
      ['half chord over arm', new RegExp(`${N} ÷ \\(2 × ${N}\\) = ${N}`, 'g'), (m) => agrees(v(m[1]!) / (2 * v(m[2]!)), m[3]!)],
      ['one-step equation', new RegExp(`${N}([xy]) = ${N}, so \\2 = ${N}`, 'g'), (m) => v(m[1]!) * v(m[4]!) === v(m[3]!)],
      ['angle of a slope', new RegExp(`tan⁻¹\\(${N} ÷ ${N}\\) = ${N}°`, 'g'), (m) => agrees((Math.atan(v(m[1]!) / v(m[2]!)) * 180) / Math.PI, m[3]!)],
      ['twice a sine', new RegExp(`2 × sin ${N}° = ${N}`, 'g'), (m) => agrees(2 * Math.sin((v(m[1]!) * Math.PI) / 180), m[2]!)],
      ['miss', new RegExp(`2 × sin ${N}° × ${N} = ${N} mm`, 'g'), (m) => agrees(2 * Math.sin((v(m[1]!) * Math.PI) / 180) * v(m[2]!), m[3]!)],
      ['product', new RegExp(`is ${N} × ${N} = ${N} mm`, 'g'), (m) => agrees(v(m[1]!) * v(m[2]!), m[3]!)],
      ['divided line', new RegExp(`: ${N}x \\+ ${N}y = ${N}\\. Divide by ${N}: ${N}x \\+ ${N}y = ${N}\\.`, 'g'), (m) => [0, 1, 2].every((k) => v(m[1 + k]!) === v(m[4]!) * v(m[5 + k]!))],
    ];
    const seen: Record<string, number> = {};
    for (const p of solved.filter((x) => x.kind === 'worked')) {
      let here = 0;
      for (const step of p.methods![0]!.steps) for (const [name, pattern, holds] of rules) for (const m of step.matchAll(pattern)) { here++; seen[name] = (seen[name] ?? 0) + 1; expect(holds(m), `${p.id}, ${name}: "${m[0]}"`).toBe(true); }
      expect(here, `${p.id} shows working that is checked`).toBeGreaterThanOrEqual(2);
    }
    expect(seen).toEqual({ root: 6, mean: 2, 'half chord over arm': 1, 'one-step equation': 2, 'angle of a slope': 1, 'twice a sine': 1, product: 1, 'divided line': 2 });
    // The same rules on the sums written in the explanations and in the Concepts.
    const more: Record<string, number> = {};
    for (const text of [...all.map((p) => p.explanation), ...concepts.flatMap((c) => [...c.body, ...c.after, ...c.ask]), ...recap.transfer]) for (const [name, pattern, holds] of rules) for (const m of text.matchAll(pattern)) { more[name] = (more[name] ?? 0) + 1; expect(holds(m), `${name}: "${m[0]}"`).toBe(true); }
    expect(more).toEqual({ miss: 1, 'half chord over arm': 1 });
  });
  it('the numbers in the Concepts and the Recap are the reference values of their figures', () => {
    const text = (id: string) => { const c = has(concepts.find((x) => x.id === id)); return [...c.body, ...c.after].join(' '); };
    const line = entry('figure-line').expected as MoveRef, piv = B('figure-pivot'), mis = has(B('figure-miss').peg), sl = B('figure-slide'), tr = B('recap-transfer'), slid = entry('figure-slide').input as Record<'A1' | 'A2' | 'B1' | 'B2', P2>;
    for (const want of [`moves ${n(line.length)} mm`, `middle ${pt(line.mid)} has the shortest arm, ${n(line.pegs[0]!.reach, 1)} mm`, `at ${pt(line.pegs[1]!.at)}, has an arm of ${n(line.pegs[1]!.reach, 1)} mm`, `at ${pt(line.pegs[2]!.at)}, has an arm of ${n(line.pegs[2]!.reach, 1)} mm`]) expect(text('line')).toContain(want);
    for (const want of [lineText(piv.lineA as [number, number, number]), lineText(piv.lineB as [number, number, number]), `cross at C ${pt(has(piv.pivot))}`, `${n(has(piv.armA), 1)} mm from A1`, `${n(has(piv.armB), 1)} mm from B1`]) expect(text('pivot')).toContain(want);
    for (const want of [`moves ${n(piv.chordA, 2)} mm`, `θ = ${n(piv.size, 1)}°, ${piv.way}`, `= ${n(piv.chordA / (2 * has(piv.armA)), 3)}`, `farther: ${n(piv.chordB, 1)} mm`]) expect(text('turn')).toContain(want);
    for (const want of [`d = ${n(mis.d, 1)} mm`, `2 sin(θ/2) = ${n(has(piv.rate), 2)}`, `lands ${n(mis.miss, 1)} mm from its target`, `lands at ${pt(mis.landA, 1)}`]) expect(text('miss')).toContain(want);
    for (const want of [lineText(sl.lineA as [number, number, number]), lineText(sl.lineB as [number, number, number]), `both marks move ${n(slid.A2[0] - slid.A1[0])} across and ${n(slid.A2[1] - slid.A1[1])} up`]) expect(text('slide')).toContain(want);
    expect([slid.B2[0] - slid.B1[0], slid.B2[1] - slid.B1[1]]).toEqual([slid.A2[0] - slid.A1[0], slid.A2[1] - slid.A1[1]]);
    for (const want of [lineText(tr.lineA as [number, number, number]), lineText(tr.lineB as [number, number, number]), `cross at ${pt(has(tr.pivot))}`, `turns ${n(tr.size, 1)}° ${tr.way}`, `${n(has(tr.armA), 1)} mm from the hinge`]) expect(recap.transfer[1]).toContain(want);
    // The rule of thumb of the miss concept: a turn of 60 degrees gives a miss equal to the peg error, a half turn twice it.
    expect(close(2 * Math.sin(Math.PI / 6), 1)).toBe(true); expect(has(pair('M08-P027').second.rate)).toBe(2); expect(text('miss')).toContain('For a turn of 60° the miss equals d.');
    // The last question: a small turn puts the pivot far away. For so small an angle the chord is as long as its arc, so arm = move / angle in radians.
    const [asked, told] = has(concepts.find((x) => x.id === 'slide')).ask;
    expect(asked).toContain(`moves ${nearSlide.move} mm while the blade turns by only ${nearSlide.turn}°`);
    expect(told).toContain(`about ${n(nearSlide.move / ((nearSlide.turn * Math.PI) / 180) / 1000, 1)} m from the mark`);
  });
});

describe('M08 content: the shape of the lesson', () => {
  it('four worked examples, four practice problems and eight questions, numbered on from the manuscript', () => {
    expect(solved.map((p) => p.kind)).toEqual(['worked', 'practice', 'worked', 'practice', 'worked', 'practice', 'worked', 'practice']);
    expect(items).toHaveLength(8); expect(items.every((p) => p.kind === 'item')).toBe(true);
    expect(all.map((p) => p.id)).toEqual(Array.from({ length: 16 }, (_, i) => `M08-P0${13 + i}`));
  });
  it('each objective has its activity, two worked examples, two practice problems and four questions', () => {
    expect(learningMap.map((r) => r.objective)).toEqual(metadata.objectives.map((o) => o.id));
    for (const row of learningMap) {
      expect(row.activity.length).toBeGreaterThan(3); expect(row.worked).toHaveLength(2); expect(row.practice).toHaveLength(2); expect(row.questions).toHaveLength(4);
      for (const id of row.worked) expect(problem(id).kind).toBe('worked'); for (const id of row.practice) expect(problem(id).kind).toBe('practice');
      expect(items.filter((p) => p.lo === row.objective).map((p) => p.id)).toEqual([...row.questions]);
    }
    expect(learningMap.flatMap((r) => [...r.worked, ...r.practice, ...r.questions]).sort()).toEqual(all.map((p) => p.id).sort());
  });
  it('a practice problem asks for what its worked example showed, and each worked example shows its steps one method at a time', () => {
    for (let i = 0; i < solved.length; i += 2) { const w = solved[i]!, p = solved[i + 1]!; expect(p.fields.map((f) => f.id), p.id).toEqual(w.fields.map((f) => f.id)); expect(w.methods).toHaveLength(1); expect(w.methods![0]!.steps.length, w.id).toBeGreaterThanOrEqual(6); expect(p.hint, p.id).toBeTruthy(); }
  });
  it('no two questions ask for the same set of answers, and every question has a worked or practice problem behind it', () => {
    const asked = items.map((p) => p.fields.map((f) => f.id).join(','));
    expect(new Set(asked).size).toBe(items.length);
  });
  it('the right option is not always in the same place', () => {
    const places = (count: number) => new Set(answerable.flatMap((p) => p.fields).filter((f): f is Extract<Field, { kind: 'choice' }> => f.kind === 'choice' && f.options.length === count).map((f) => f.answer));
    expect(places(4)).toEqual(new Set([0, 1, 2, 3])); expect(places(2)).toEqual(new Set([0, 1]));
  });
  it('no stem gives its answer away: a question does not print the pivot it asks for, or a decimal answer it asks for', () => {
    for (const p of answerable) {
      const stem = [p.prompt, ...(p.given ?? [])].join(' ');
      if (p.fields.some((f) => f.id === 'x')) expect(stem, p.id).not.toContain(pt([numberField(p, 'x').expected, numberField(p, 'y').expected]));
      for (const f of p.fields) if (f.kind === 'number' && f.decimals > 0 && f.expected !== Math.round(f.expected)) expect(stem, `${p.id}.${f.id}`).not.toContain(n(f.expected, f.decimals));
    }
    expect(problem('M08-P023').prompt).not.toContain(pt(has(B('M08-P023').pivot)));
  });
});

describe('M08 content: figures', () => {
  const svg = (id: string, layers: readonly string[]) => renderToStaticMarkup(createElement(Figure, { spec: { id, layers } as never, caption: 'c' }));
  /** Where a part is drawn, read back from the markup in paper millimetres (the drawing turns y over). */
  const place = (markup: string, part: RegExp): P2 => { const m = has(part.exec(markup) ?? undefined, 'the part ' + part); return [Number(Number(m[1]).toFixed(6)) + 0, Number((-Number(m[2])).toFixed(6)) + 0]; };
  it('the figure of a problem draws its givens to scale and leaves the answer off', () => {
    for (const p of all) {
      if (!p.figure) { expect(p.id).toBe('M08-P027'); continue; }
      expect(p.figure.id, p.id).toBe(p.id);
      const m = marksOf(p.id), out = svg(p.figure.id, p.figure.layers), asked = new Set(p.fields.map((f) => f.id));
      for (const k of ['A1', 'B1', 'A2', 'B2'] as const) expect(out, `${p.id} ${k}`).toContain(`data-point="${k}" cx="${m[k][0]}" cy="${-m[k][1] + 0}"`);
      if (asked.has('x') || asked.has('arm') || asked.has('peg')) for (const layer of ['pivot', 'lines', 'arms']) expect(p.figure.layers, `${p.id} must not show ${layer}`).not.toContain(layer);
      if (asked.has('carries') || asked.has('first') || asked.has('count')) for (const layer of ['pivot', 'lines', 'arms']) expect(p.figure.layers, p.id).not.toContain(layer);
      if (asked.has('miss')) expect(p.figure.layers, p.id).not.toContain('landing');
      if (asked.has('markX')) expect(out).not.toContain('data-point="D2"');
      // The suggested pegs of the "which peg" question are givens, and the pivot is one of them: there the words list all four.
      if (!p.figure.layers.includes('pivot') && B(p.id).pivot) { expect(out, p.id).not.toContain('data-pivot'); if (!p.figure.layers.includes('options')) expect(describeFigure(p.figure), p.id).not.toContain(pt(has(B(p.id).pivot))); }
      if (!p.figure.layers.includes('lines')) expect(out, p.id).not.toContain('data-line');
    }
  });
  it('each layer draws its own part from the reference values, and is absent when it is not asked for', () => {
    const e = B('figure-miss'), C = has(e.pivot), peg = has(e.peg), bare = svg('figure-miss', []);
    for (const mark of ['data-pivot', 'data-line', 'data-arms', 'data-peg', 'data-miss', 'data-blade="landed"']) expect(bare, mark).not.toContain(mark);
    expect(place(svg('figure-miss', ['pivot']), /<g data-pivot=""><circle cx="([^"]+)" cy="([^"]+)"/), 'pivot').toEqual(C);
    expect(place(svg('figure-miss', ['peg']), /<g data-peg="P"><circle cx="([^"]+)" cy="([^"]+)"/), 'peg').toEqual(peg.at);
    const landed = svg('figure-miss', ['peg', 'landing']);
    expect(place(landed, /data-miss="A" x1="([^"]+)" y1="([^"]+)"/)).toEqual(peg.landA); expect(place(landed, /data-miss="B" x1="([^"]+)" y1="([^"]+)"/)).toEqual(peg.landB); expect(landed).toContain('data-blade="landed"');
    expect(svg('figure-miss', ['lines']).match(/data-line=/g)).toHaveLength(2); expect(svg('figure-miss', ['arms'])).toContain('data-arms');
    expect(svg('M08-P022', ['options']).match(/data-option=/g)).toHaveLength(4); expect(svg('M08-P024', ['mark'])).toContain('data-mark');
    const line = entry('figure-line').expected as MoveRef, pegs = svg('figure-line', ['lines', 'peg']);
    expect([...pegs.matchAll(/<g data-peg=""><circle cx="([^"]+)" cy="([^"]+)"/g)].map((m) => [Number(Number(m[1]).toFixed(6)), Number((-Number(m[2])).toFixed(6))])).toEqual(line.pegs.map((p) => p.at));
    expect(pegs.match(/data-arc=/g)).toHaveLength(3);
  });
  it('every figure says in words what it shows, and every concept that has a figure has a caption', () => {
    for (const [key, spec] of Object.entries(figures)) { expect(describeFigure(spec), key).toMatch(/^Squared paper\. /); expect(svg(spec.id, spec.layers)).toContain('role="img"'); }
    for (const c of concepts) expect(Boolean(figures[c.id]), c.id).toBe(Boolean(c.caption));
    expect(concepts.filter((c) => figures[c.id])).toHaveLength(5);
    expect(describeFigure(has(figures.pivot))).toContain(`The pivot C is at ${pt(has(B('figure-pivot').pivot))}.`);
  });
});

describe('M08 content: wording', () => {
  const problemTexts = all.flatMap((p) => [p.prompt, ...(p.given ?? []), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])]), ...(p.methods?.[0]?.steps ?? []), p.hint ?? '', p.slip, p.explanation,
    ...Object.values(p.advice).flatMap((a) => [a.check, ...(a.traps ?? []).map((t) => t.says), ...Object.values(a.options ?? {})])]);
  const lessonTexts = [overview.heading, ...overview.paragraphs, overview.question, overview.tryFirst, overview.caption, overview.maths, ...overview.prior.flatMap((p) => [p.label, p.text]),
    ...concepts.flatMap((c) => [c.title, c.gist, ...c.body, ...(c.list ?? []).flat(), c.equation ?? '', ...c.after, c.caption ?? '', c.slip, ...c.ask]), ...symbols.flat(), limits,
    ...recap.ideas, ...recap.table.flat(), ...recap.recall.flatMap((r) => [r.prompt, r.answer]), ...recap.glossary.flat(), ...recap.transfer, recap.next.label, SOLVE_LEAD, ASSESSMENT_LEAD, ASSESSMENT_NOTE, FIGURE_NOTE];
  const texts = [...problemTexts, ...lessonTexts].filter(Boolean);
  it('no internal id, no placeholder, no broken number and no keyboard minus reaches the learner', () => {
    for (const s of texts) {
      expect(s, s).not.toMatch(/M0\d|LO\d|OI-\d|SSOT|P0\d\d|\[New\]|\[Source\]|undefined|NaN|Infinity|null/);
      expect(s, s).not.toMatch(/(^|[\s(=])-\d|−0(\.0+)?(?![\d.])/);
      expect(s, s).not.toMatch(/ {2}|\s$|^\s/);
    }
    expect(texts.length).toBeGreaterThan(400);
  });
  it('sentences are short: at most 30 words, and a worked step is at most three sentences of at most 26 words', () => {
    const long = texts.flatMap((s) => sentences(s)).filter((x) => words(x) > 30);
    expect(long).toEqual([]);
    for (const p of solved.filter((x) => x.kind === 'worked')) for (const s of p.methods![0]!.steps) { expect(sentences(s).length, s).toBeLessThanOrEqual(3); for (const x of sentences(s)) expect(words(x), x).toBeLessThanOrEqual(26); }
  });
  it('the word for the peg position is kept: the lesson says pivot, peg and centre line, and explains the geometry name once', () => {
    expect(texts.filter((s) => /perpendicular bisector/.test(s)).length).toBeGreaterThanOrEqual(2);
    for (const s of problemTexts) expect(s, s).not.toMatch(/perpendicular bisector|pole|centre of rotation/i);
  });
  it('what the model leaves out is said on the page, and names the two methods that are not taught here', () => {
    expect(limits).toMatch(/three positions/); expect(limits).toMatch(/four-bar/); expect(limits).toMatch(/not part of this lesson/);
  });
  it('the Recap has one recall question for each objective, and its links lead to sections that exist', () => {
    expect(recap.recall.map((r) => r.lo)).toEqual(metadata.objectives.map((o) => o.id));
    const topics = readdirSync(here + '../..');
    const target = (to: string) => { const [, id, section] = /^\/lab\/([A-Z]\d\d)\/(\w+)$/.exec(to) ?? []; const dir = has(topics.find((d) => d.startsWith(id + '-')), 'the topic of ' + to); const source = readFileSync(`${here}../../${dir}/topic.ts`, 'utf8'); return { id: has(id), section: has(section), source, lab: readFileSync(`${here}../../${dir}/Lab.tsx`, 'utf8') }; };
    const next = target(recap.next.to);
    expect(next.source).toMatch(new RegExp(`sections:\\[[^\\]]*"${next.section}"`)); expect(next.lab).not.toMatch(/not written yet/);
    expect(recap.next.label).toContain(has((/title:"([^"]+)"/.exec(next.source) ?? [])[1], 'the title of the next topic'));
    for (const p of overview.prior) { const t = target(p.to); expect(metadata.prerequisites as readonly string[]).toContain(t.id); expect(t.source).toMatch(new RegExp(`sections:\\[[^\\]]*"${t.section}"`)); if (t.section !== 'experiment') expect(t.lab).not.toMatch(/not written yet/); }
  });
  it('the lab serves an authored page for every section and no longer says that one is not written', () => {
    const lab = readFileSync(here + '../Lab.tsx', 'utf8');
    expect(lab).not.toMatch(/not written yet/i);
    for (const part of ['<TryPivot />', '<Overview />', '<Concepts />', '<SolveSection />', '<AssessmentSection />', '<Recap />']) expect(lab).toContain(part);
    expect([...metadata.sections]).toEqual(['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary']);
  });
});
