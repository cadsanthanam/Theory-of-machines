import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import reference from './content-reference.json';
import { ASSESSMENT_NOTE, advise, armRadius, cases, clampAt, clamps, inLine, items, learningMap, rightKey, solved, trapsOf, whyOf, windowOf } from '../content';
import type { ClampKey } from '../content';
import { STEER, WATT, concepts, figureNote, figures, limits, others, overview, parts, recap, steerNumbers, symbols, wattNumbers } from '../lesson';
import { ClampFigure, SteerFigure, WattFigure } from '../Figures';
import { steerFor, wattAt, wattPivots } from '../special';
import { metadata } from '../topic';
import { DIMS, OVER } from '../station';
import { markAll, tolerance } from '../../../src/shared/learning/grade';
import type { ChoiceField, NumberField } from '../../../src/shared/learning/grade';
import { sentences, words } from '../../../src/shared/learning/authoring';
import type { Problem } from '../../../src/shared/learning/types';

// The right-hand side of every comparison is tests/content-reference.json, written by tests/content-reference.mjs, which uses
// no production code: it finds each position by a numerical search and each rate by measured differences. Lengths are in millimetres.
/* eslint-disable @typescript-eslint/no-explicit-any */
type Ref = any;
const ref = reference.cases as unknown as Record<string, { input: Ref; expected: Ref }>;
const DEG = Math.PI / 180, TOL = 1e-6;
const all: readonly Problem[] = [...solved, ...items];
const byId = (id: string) => all.find((p) => p.id === id)!;
const numbersOf = (p: Problem) => p.fields.filter((x): x is NumberField => x.kind === 'number');
const choicesOf = (p: Problem) => p.fields.filter((x): x is ChoiceField => x.kind === 'choice');
const stem = (p: Problem) => [p.prompt, ...(p.given ?? [])].join(' | ');
const texts = (p: Problem) => [p.prompt, ...(p.given ?? []), ...(p.methods ?? []).flatMap((m) => m.steps), p.hint ?? '', p.slip, p.explanation, ...p.fields.flatMap((x) => [x.label, ...(x.kind === 'choice' ? x.options : [])])].filter(Boolean);
const lessonTexts: string[] = [overview.heading, ...overview.paragraphs, overview.question, overview.tryFirst, overview.caption, overview.maths, ...overview.prior.flatMap((p) => [p.label, p.text]),
  parts.heading, parts.text, parts.angle, ...parts.list.flat(), ...symbols.flat(), limits, figureNote,
  ...concepts.flatMap((c) => [c.title, c.gist, ...c.body, c.equation, ...c.after, c.caption, c.slip, ...c.ask]),
  others.heading, others.note, others.watt.title, ...others.watt.text, others.watt.caption, others.steering.title, ...others.steering.text, others.steering.caption,
  ...recap.ideas, ...recap.table.flat(), ...recap.recall.flatMap((r) => [r.prompt, r.answer]), ...recap.glossary.flat(), ...recap.transfer, recap.next.label];
const nums = (s: string): string[] => s.match(/\d+(?:\.\d+)?/g) ?? [];
/** The printed answers of a problem, with some fields replaced by a learner's value. */
const answer = (p: Problem, over: Record<string, number | string> = {}) => p.fields.map((x) => (x.id in over ? String(over[x.id]) : x.kind === 'number' ? x.expected.toFixed(x.decimals) : String(x.answer)));
const r2 = (v: number) => Number(v.toFixed(2));
const clampOf = (id: string) => (clamps as Record<string, { A: readonly number[]; a: number; b: number; c: readonly number[]; jaw: number }>)[ref[id]!.input.clamp]!;
const radiusOf = (id: string) => Math.hypot(clampOf(id).c[0]!, clampOf(id).c[1]!);

// ---- what the reference says each field must be. Choices are given as the key of the right option. ----
const moreOf = (e: Ref) => (e.windows[0].travel > e.windows[1].travel ? 'first' : 'second');
const arc2 = (e: Ref) => ({ turn1: e.windows[0].turn, travel1: e.windows[0].travel, turn2: e.windows[1].turn, travel2: e.windows[1].travel, more: moreOf(e) });
const rate1 = (e: Ref) => ({ n: e.at[0].n, perDeg: e.at[0].perDeg, about: e.at[0].about });
const PLACES = ['open', 'mid', 'near'];
const best = (e: Ref): number => e.at.reduce((b: number, x: Ref, i: number) => (x.perDeg > e.at[b].perDeg ? i : b), 0);
const keyed: Record<string, (e: Ref) => Record<string, number | string>> = {
  'M07-P013': arc2, 'M07-P014': arc2, 'M07-P015': rate1, 'M07-P016': rate1,
  'M07-P017': (e) => ({ line: e.line, AC: e.AC, short: e.short, swing: e.swing }),
  // "square": the link kept its length (so it did not get shorter) and the angle at B is within 10° of a straight line (so B moves nearly square to the link).
  'M07-P018': (e) => ({ line: e.line, AC: e.AC, short: e.short, swing: e.swing, why: Math.abs(e.BC - clampOf('M07-P018').b) < 1e-6 && e.beta > 170 ? 'square' : 'none' }),
  'M07-P019': (e) => ({ DB: e.DB, atD: e.atD, turn: e.turn, s: e.s }),
  'M07-P020': (e) => ({ DB: e.DB, atD: e.atD, turn: e.turn, s: e.s, where: e.s > 1e-6 ? 'back' : 'same' }),
  'M07-P021': (e) => ({ turn: e.windows[0].turn, travel: e.windows[0].travel }),
  'M07-P022': (e) => ({ n: e.at[0].n, perDeg: e.at[0].perDeg }),
  'M07-P023': (e) => ({ most: PLACES[best(e)]!, perDeg: e.at[best(e)].perDeg }),
  'M07-P024': (e) => ({ travel: e.travel, arm: Math.abs(e.turnFar - e.turn) < 1e-9 ? 'same' : e.turnFar > e.turn ? 'more' : 'less', travelFar: e.travelFar }),
  'M07-P025': (e) => ({ line: e.line, AC: e.AC, short: e.short }),
  'M07-P026': (e) => ({ points: e.inLine, beta: e.beta, arm: e.perDeg === 0 ? 'stops' : 'fastest', further: e.pastS > 1e-6 ? 'back' : 'still' }),
  'M07-P027': (e) => ({ far: e.at[0].perDeg, near: e.at[1].perDeg, limit: e.at[1].perDeg < e.at[0].perDeg ? 'zero' : 'steady' }),
  'M07-P028': (e) => ({ DB: e.DB, atD: e.atD, turn: e.turn }),
};
// ---- the wrong value each named slip gives, worked out again from the reference and the givens ----
const arcSlips = (id: string, w: Ref) => ({ degrees: clampOf(id).jaw * w.turn, reading: clampOf(id).jaw * w.t1 * DEG });
const rateSlips = (id: string, x: Ref) => ({
  n: { swapped: (clampOf(id).a * Math.sin(x.zeta * DEG)) / (radiusOf(id) * Math.sin(x.beta * DEG)), 'no-sines': clampOf(id).a / radiusOf(id) },
  perDeg: { 'per-radian': clampOf(id).jaw * x.n, 'no-radius': x.n * DEG },
});
/** The two angle slips carried on to the jaw movement. */
const jawSlips = (id: string, x: Ref) => Object.fromEntries(Object.entries(rateSlips(id, x).n).map(([k, v]) => [k, clampOf(id).jaw * v * DEG]));
const lineSlips = (id: string, e: Ref) => ({ line: { folded: clampOf(id).b - clampOf(id).a }, AC: { plus: e.plus, 'in-line': e.line } });
const slips: Record<string, (e: Ref, input: Ref) => Record<string, Record<string, number>>> = {
  'M07-P014': (e, c) => ({ turn1: { handle: c.windows[0][0] - c.windows[0][1] }, travel1: arcSlips('M07-P014', e.windows[0]), turn2: { handle: c.windows[1][0] - c.windows[1][1] }, travel2: arcSlips('M07-P014', e.windows[1]) }),
  'M07-P016': (e) => rateSlips('M07-P016', e.at[0]),
  'M07-P018': (e, c) => ({ ...lineSlips('M07-P018', e), swing: { degrees: clampOf('M07-P018').a * c.h } }),
  'M07-P020': (e) => ({ DB: { 'in-line': e.inLineDB }, atD: { direction: e.dirDC }, turn: { before: e.before, 'no-DB': e.dead - e.atD }, s: { 'pin-C': radiusOf('M07-P020') * e.turn * DEG } }),
  'M07-P021': (e, c) => ({ turn: { handle: c.windows[0][0] - c.windows[0][1] }, travel: arcSlips('M07-P021', e.windows[0]) }),
  'M07-P022': (e) => rateSlips('M07-P022', e.at[0]),
  'M07-P023': (e) => ({ perDeg: { ...jawSlips('M07-P023', e.at[best(e)]), ...Object.fromEntries(e.at.map((x: Ref, i: number) => [PLACES[i]!, x.perDeg] as const).filter((_: unknown, i: number) => i !== best(e))) } }),
  'M07-P024': (e, c) => ({ travel: { ...arcSlips('M07-P024', e), handle: clampOf('M07-P024').jaw * (c.window[0] - c.window[1]) * DEG }, travelFar: { unchanged: e.travel } }),
  'M07-P025': (e) => lineSlips('M07-P025', e),
  'M07-P026': () => ({ beta: { folded: 0, square: 90 } }),
  'M07-P027': (e) => ({ far: { 'per-radian': clampOf('M07-P027').jaw * e.at[0].n, ...jawSlips('M07-P027', e.at[0]) }, near: { 'per-radian': clampOf('M07-P027').jaw * e.at[1].n, ...jawSlips('M07-P027', e.at[1]) } }),
  'M07-P028': (e) => ({ DB: { 'in-line': e.inLineDB }, atD: { direction: e.dirDC }, turn: { 'no-DB': e.dead - e.atD } }),
};

describe('M07 content reference', () => {
  it('the stored reference is what the dependency-free script computes now', () => {
    const out = execFileSync(process.execPath, [fileURLToPath(new URL('./content-reference.mjs', import.meta.url)), '--check'], { encoding: 'utf8' });
    expect(out).toContain('check passed');
  }, 60000);
  it('the script uses no production code, and its toggle route is a search, not the closed form of the model', () => {
    const source = readFileSync(new URL('./content-reference.mjs', import.meta.url), 'utf8');
    expect([...source.matchAll(/^import .* from '([^']+)';$/gm)].map((m) => m[1])).toEqual(['node:fs']);
    expect(source).not.toMatch(/import\(|require\(/);
    const body = (name: string) => source.slice(source.indexOf(`function ${name}(`), source.indexOf('\n}\n', source.indexOf(`function ${name}(`)));
    expect(body('pose')).toContain('rootOf('); expect(body('pose')).not.toMatch(/Math\.acos/);
    expect(body('rate')).toMatch(/pose\(d, h \+ e\).*pose\(d, h - e\)/); expect(body('rate')).not.toMatch(/Math\.sin/);
    expect(body('watt')).toContain('rootOf('); expect(body('watt')).not.toMatch(/Math\.sqrt/);
    expect(body('steering')).not.toMatch(/Math\.tan\(/);
  });
  it('the reference and the lesson state the same clamps and the same givens for the same cases', () => {
    expect(reference.clamps).toEqual(clamps);
    expect(Object.keys(ref)).toEqual(Object.keys(cases));
    for (const [id, c] of Object.entries(cases)) expect(ref[id]!.input, id).toEqual(c);
    expect(reference.watt.input).toEqual(WATT); expect(reference.steering.input).toEqual(STEER);
  });
  it('the clamp called "bench" is the clamp of the Experiment, and no problem uses it', () => {
    expect(clamps.bench).toEqual({ A: [DIMS.A[0] * 1000, DIMS.A[1] * 1000].map((v) => Number(v.toFixed(6))), a: Number((DIMS.a * 1000).toFixed(6)), b: Number((DIMS.b * 1000).toFixed(6)), c: [DIMS.c[0] * 1000, DIMS.c[1] * 1000].map((v) => Number(v.toFixed(6))), jaw: Number((DIMS.jaw * 1000).toFixed(6)) });
    for (const p of all) { expect(cases[p.id as keyof typeof cases].clamp, p.id).not.toBe('bench'); }
    const sizes = Object.entries(clamps).map(([, c]) => JSON.stringify(c));
    expect(new Set(sizes).size).toBe(sizes.length);
  });
});

describe('M07 model positions against the independent search', () => {
  it('every position the lesson uses agrees: arm turn, jaw distance, both angles, the rate and the distances', () => {
    let positions = 0;
    const same = (key: ClampKey, h: number, e: Record<string, number>, what: string) => {
      const p = clampAt(key, h) as unknown as Record<string, number>; positions++;
      for (const [k, v] of Object.entries(e)) expect(Math.abs(p[k]! - v), `${what} ${k}`).toBeLessThan(TOL);
    };
    for (const [id, { input: c, expected: e }] of Object.entries(ref)) {
      if (c.kind === 'arc') c.windows.forEach(([from, to]: [number, number], i: number) => { same(c.clamp, from, { turn: e.windows[i].t1 }, id); same(c.clamp, to, { turn: e.windows[i].t2 }, id); });
      if (c.kind === 'rate') c.at.forEach((h: number, i: number) => same(c.clamp, h, { beta: e.at[i].beta, zeta: e.at[i].zeta, n: e.at[i].n, perDeg: e.at[i].perDeg }, id));
      if (c.kind === 'line') same(c.clamp, c.h, { AC: e.AC, beta: e.beta, swing: e.swing, BC: e.BC }, id);
      if (c.kind === 'close') same(c.clamp, c.h, { Bx: e.Bx, By: e.By, DB: e.DB, dirDB: e.dirDB, atD: e.atD, dirDC: e.dirDC, turn: e.turn, s: e.s }, id);
      if (c.kind === 'pad') { same(c.clamp, c.window[0], { turn: e.t1 }, id); same(c.clamp, c.window[1], { turn: e.t2 }, id); expect(Math.abs(windowOf(c.clamp, c.window[0], c.window[1], c.far).travel - e.travelFar), id).toBeLessThan(TOL); }
      if (c.kind === 'dead') { same(c.clamp, 0, { beta: e.beta, perDeg: e.perDeg, turn: 0, s: 0 }, id); same(c.clamp, -c.past, { turn: e.pastTurn, s: e.pastS }, id); expect(inLine(c.clamp, 0).filter((k) => !k.includes('J')).join(','), id).toBe(e.inLine); }
    }
    expect(positions).toBeGreaterThan(40);
  });
  it('the rate formula of the lesson, n = a sin β ÷ (r sin ζ), gives the measured rate at every rate position', () => {
    for (const [id, { input: c, expected: e }] of Object.entries(ref)) if (c.kind === 'rate') for (const x of e.at) {
      expect(Math.abs((clampOf(id).a * Math.sin(x.beta * DEG)) / (radiusOf(id) * Math.sin(x.zeta * DEG)) - x.n), id).toBeLessThan(TOL);
      // A rate is for a small turn: the estimate for the small turn is close to the travel measured over it, and not equal to it.
      expect(Math.abs(x.about - x.actual), id).toBeLessThan(0.02 * x.actual + 0.005);
    }
  });
  it('a position where the model leaves the branch the clamp is built in is refused, not printed', () => {
    // model.ts keeps the root nearer the toggle-position arm angle. For clamp T that is the mirror-image assembly from 68° to 79° of handle,
    // which the search of the reference does not follow. The lesson must never print such a position.
    expect(() => clampAt('T', 70)).toThrow(/built branch/);
    expect(() => clampAt('T', 60)).not.toThrow();
    for (const key of ['bench', 'P', 'Q', 'S', 'U'] as const) for (let h = -10; h <= 110; h += 5) expect(() => clampAt(key, h), `${key} at ${h}`).not.toThrow();
    for (const [id, { input: c }] of Object.entries(ref)) if (c.clamp === 'T') for (const h of [...(c.at ?? []), ...(c.window ?? []), ...(c.h === undefined ? [] : [c.h])]) expect(h, id).toBeLessThan(68);
  });
  it('the reading models agree with the reference: Watt by search, steering by cutting two lines', () => {
    const w = reference.watt.expected, s = reference.steering.expected;
    expect(Math.abs(wattAt(WATT, WATT.near)!.along - w.up)).toBeLessThan(TOL); expect(Math.abs(wattAt(WATT, -WATT.near)!.along - w.down)).toBeLessThan(TOL);
    expect(Math.abs(wattNumbers.travel - w.travel)).toBeLessThan(TOL); expect(Math.abs(wattNumbers.stray - w.stray)).toBeLessThan(TOL); expect(Math.abs(wattNumbers.far - w.far)).toBeLessThan(TOL);
    expect(Math.abs(steerNumbers.outer - s.outer)).toBeLessThan(TOL); expect(Math.abs(steerNumbers.centre - s.centre)).toBeLessThan(TOL);
    // What the text says about them: nearly straight in the near range, clearly off at the far angle, and the outer wheel steers less.
    expect(w.stray).toBeLessThan(0.05); expect(w.far).toBeGreaterThan(10 * w.stray); expect(s.outer).toBeLessThan(STEER.inner);
  });
  it('the reading models keep their rigid lengths and refuse what cannot be built', () => {
    const { Q } = wattPivots(WATT);
    for (let q = -20; q <= 20; q += 5) { const p = wattAt(WATT, q)!; expect(Math.hypot(p.A[0] - p.B[0], p.A[1] - p.B[1])).toBeCloseTo(WATT.link, 9); expect(Math.hypot(p.B[0] - Q[0], p.B[1] - Q[1])).toBeCloseTo(WATT.bar, 9); expect(Math.hypot(p.A[0], p.A[1])).toBeCloseTo(WATT.bar, 9); }
    expect(wattAt(WATT, 0)).toMatchObject({ along: 0, stray: 0 });
    expect(wattAt(WATT, 40)).toBeNull(); expect(wattAt({ bar: 0, link: 50 }, 0)).toBeNull(); expect(wattAt(WATT, Number.NaN)).toBeNull();
    expect(steerFor(1.2, 2.7, 0)).toBeNull(); expect(steerFor(1.2, 2.7, 90)).toBeNull(); expect(steerFor(0, 2.7, 35)).toBeNull(); expect(steerFor(1.2, Number.NaN, 35)).toBeNull();
  });
});

describe('M07 solved problems and assessment against the independent reference', () => {
  it('there are four worked examples, four practice problems and eight questions, with new numbers', () => {
    expect(solved.map((p) => p.kind)).toEqual(['worked', 'practice', 'worked', 'practice', 'worked', 'practice', 'worked', 'practice']);
    expect(items.every((p) => p.kind === 'item')).toBe(true); expect(items).toHaveLength(8);
    expect(all.map((p) => p.id)).toEqual(Array.from({ length: 16 }, (_, i) => `M07-P0${13 + i}`));
    expect(Object.keys(keyed)).toEqual(all.map((p) => p.id));
  });
  it('every marked answer is the value the reference gives, and no field is left unchecked', () => {
    let checked = 0;
    for (const p of all) {
      const want = keyed[p.id]!(ref[p.id]!.expected);
      expect(p.fields.map((x) => x.id), p.id).toEqual(Object.keys(want));
      for (const x of p.fields) {
        const w = want[x.id]!; checked++;
        if (x.kind === 'number') { expect(typeof w, `${p.id} ${x.id}`).toBe('number'); expect(Math.abs(x.expected - (w as number)), `${p.id} ${x.id}`).toBeLessThan(TOL); }
        else expect(rightKey(x), `${p.id} ${x.id}`).toBe(w);
      }
    }
    expect(checked).toBe(all.reduce((n, p) => n + p.fields.length, 0)); expect(checked).toBeGreaterThan(50);
  });
  it('the printed answers are marked right, and an answer three allowances away is marked wrong', () => {
    for (const p of all) {
      expect(markAll(answer(p), p.fields).allRight, p.id).toBe(true);
      for (const x of numbersOf(p)) for (const sign of [1, -1]) expect(markAll(answer(p, { [x.id]: (x.expected + sign * 3 * tolerance(x)).toFixed(4) }), p.fields).allRight, `${p.id} ${x.id}`).toBe(false);
      for (const x of choicesOf(p)) for (let i = 0; i < x.options.length; i++) expect(markAll(answer(p, { [x.id]: i }), p.fields).allRight, `${p.id} ${x.id} option ${i}`).toBe(i === x.answer);
    }
  });
  it('a length is marked within half a percent or half its last printed digit, and a rate within 2 percent', () => {
    let lengths = 0;
    for (const p of all) for (const x of numbersOf(p)) {
      if (/^(travel|swing|about)/.test(x.id)) { lengths++; expect(tolerance(x), `${p.id} ${x.id}`).toBeCloseTo(Math.max(0.005 * x.expected, 0.5 * 10 ** -x.decimals), 12); expect(markAll(answer(p, { [x.id]: (x.expected * 1.015).toFixed(3) }), p.fields).allRight, `${p.id} ${x.id}`).toBe(false); }
      if (/^(n|perDeg|far|near)$/.test(x.id)) expect(tolerance(x), `${p.id} ${x.id}`).toBeCloseTo(Math.max(0.02 * x.expected, 0.005), 12);
    }
    expect(lengths).toBe(11); expect(ASSESSMENT_NOTE).toContain('half a percent or half its last digit');
  });
  it('small differences are marked on an absolute allowance, not on 2 percent', () => {
    for (const id of ['M07-P017', 'M07-P018', 'M07-P025']) for (const fid of ['AC', 'short']) { const x = numbersOf(byId(id)).find((y) => y.id === fid)!; expect(tolerance(x), `${id} ${fid}`).toBeCloseTo(0.02, 12); }
    for (const id of ['M07-P019', 'M07-P020', 'M07-P028']) for (const fid of ['DB', 'atD', 'turn']) { const x = numbersOf(byId(id)).find((y) => y.id === fid)!; expect(tolerance(x), `${id} ${fid}`).toBeCloseTo(0.05, 12); }
    // The in-line distance would pass for the out-of-line one under a 2 percent rule; here it is marked wrong.
    for (const id of ['M07-P017', 'M07-P018', 'M07-P025']) { const p = byId(id), e = ref[id]!.expected; expect(Math.abs(e.line - e.AC)).toBeLessThan(0.02 * e.AC); expect(markAll(answer(p, { AC: e.line.toFixed(2) }), p.fields).allRight, id).toBe(false); }
  });
  it('an answer worked from the printed givens, as a learner would work it, is marked right', () => {
    // Model-read values are taken to the two decimals the stem prints, and the stem is checked to print them.
    const printed = (p: Problem, ...values: number[]) => { for (const v of values) expect(stem(p), `${p.id} prints ${v.toFixed(2)}`).toContain(v.toFixed(2)); };
    const right = (p: Problem, mine: Record<string, number>) => {
      const marks = markAll(p.fields.map((x) => (x.kind === 'choice' ? String(x.answer) : mine[x.id]!.toFixed(4))), p.fields);
      expect(marks.marks.map((m, i) => `${p.fields[i]!.id}:${m}`), p.id).toEqual(p.fields.map((x) => `${x.id}:right`));
    };
    for (const p of all) {
      const c = ref[p.id]!.input, e = ref[p.id]!.expected, d = clampOf(p.id), r = radiusOf(p.id);
      if (c.kind === 'arc') {
        const part = (w: Ref) => { printed(p, w.t1, w.t2); const turn = r2(w.t1) - r2(w.t2); return { turn, travel: d.jaw * turn * DEG }; };
        const ws = e.windows.map(part);
        right(p, ws.length === 2 ? { turn1: ws[0].turn, travel1: ws[0].travel, turn2: ws[1].turn, travel2: ws[1].travel } : { turn: ws[0].turn, travel: ws[0].travel });
      } else if (c.kind === 'rate') {
        const at = e.at.map((x: Ref) => { printed(p, x.beta, x.zeta); const n = (d.a * Math.sin(r2(x.beta) * DEG)) / (r * Math.sin(r2(x.zeta) * DEG)); return { n, perDeg: d.jaw * n * DEG }; });
        expect(stem(p), p.id).toContain(`${r.toFixed(0)} mm`); expect(Math.abs(r - Math.round(r)), `${p.id}: r prints exactly`).toBeLessThan(1e-9);
        if (p.id === 'M07-P023') right(p, { perDeg: Math.max(...at.map((x: Ref) => x.perDeg)) });
        else if (p.id === 'M07-P027') right(p, { far: at[0].perDeg, near: at[1].perDeg });
        else right(p, { n: at[0].n, perDeg: at[0].perDeg, about: c.small * r2(at[0].perDeg) });
      } else if (c.kind === 'line') {
        printed(p, e.beta);
        const AC = Math.sqrt(d.a * d.a + d.b * d.b - 2 * d.a * d.b * Math.cos(r2(e.beta) * DEG));
        right(p, { line: d.a + d.b, AC, short: d.a + d.b - r2(AC), swing: d.a * c.h * DEG });
      } else if (c.kind === 'close') {
        printed(p, e.dead);
        const back = Math.abs(c.h), B = [d.A[0]! - d.a * Math.cos(back * DEG), d.A[1]! + (c.h < 0 ? 1 : -1) * d.a * Math.sin(back * DEG)], DB = Math.hypot(B[0]!, B[1]!);
        const atD = Math.acos((r * r + DB * DB - d.b * d.b) / (2 * r * DB)) / DEG, turn = r2(e.dead) - (Math.atan2(B[1]!, B[0]!) / DEG + atD);
        expect(stem(p), p.id).toContain(`(${d.A[0]}, ${d.A[1]})`);
        right(p, { DB, atD, turn, s: d.jaw * turn * DEG });
      } else if (c.kind === 'pad') {
        printed(p, e.t1, e.t2); const turn = r2(e.t1) - r2(e.t2);
        right(p, { travel: d.jaw * turn * DEG, travelFar: c.far * turn * DEG });
      } else if (c.kind === 'dead') right(p, { beta: 180 });
      else throw new Error('a kind of problem this test does not know: ' + c.kind);
    }
  });
  it('no stem prints one of its own numeric answers, and no two problems ask the same thing with the same numbers', () => {
    for (const p of all) for (const x of numbersOf(p)) {
      const shown = x.expected.toFixed(x.decimals), given = nums(stem(p));
      // A whole-number answer may happen to equal a given (10° of handle and a 10 mm offset); a decimal answer may not appear at all.
      if (x.decimals > 0) expect(given, `${p.id} ${x.id}`).not.toContain(shown);
    }
    const asked = all.map((p) => JSON.stringify(ref[p.id]!.input));
    expect(new Set(asked).size).toBe(asked.length);
    // Same kind of problem, then a different clamp or a different position.
    for (const a of all) for (const b of all) if (a.id < b.id) { const x = ref[a.id]!.input, y = ref[b.id]!.input; if (x.kind === y.kind && x.clamp === y.clamp) expect(JSON.stringify([x.h, x.at, x.windows, x.window]), `${a.id} and ${b.id}`).not.toBe(JSON.stringify([y.h, y.at, y.windows, y.window])); }
    const prompts = all.map((p) => p.prompt); expect(new Set(prompts).size).toBe(prompts.length);
  });
});

describe('M07 named slips: every wrong option and every trapped number says what went wrong', () => {
  it('each named wrong number is the value the reference gives for that slip, is marked wrong, and gets its own feedback', () => {
    let traps = 0;
    for (const p of all) {
      const want = slips[p.id]?.(ref[p.id]!.expected, ref[p.id]!.input) ?? {};
      for (const x of numbersOf(p)) {
        const mine = trapsOf(x), expected = want[x.id] ?? {};
        expect(mine.map((t) => t.key).sort(), `${p.id} ${x.id}`).toEqual(Object.keys(expected).sort());
        for (const t of mine) {
          traps++;
          expect(Math.abs(t.value - expected[t.key]!), `${p.id} ${x.id} ${t.key}`).toBeLessThan(TOL);
          expect(Math.abs(t.value - x.expected), `${p.id} ${x.id} ${t.key} is not right by accident`).toBeGreaterThan(2 * tolerance(x));
          const values = answer(p, { [x.id]: t.value.toFixed(Math.max(x.decimals, 2)) }), marks = markAll(values, p.fields);
          expect(marks.marks[p.fields.indexOf(x)], `${p.id} ${x.id} ${t.key}`).toBe('wrong');
          expect(advise(p, values, marks.marks), `${p.id} ${x.id} ${t.key}`).toBe(`${x.label}: ${t.say}`);
          expect(t.say.length).toBeGreaterThan(30);
        }
        // Two slips of one field must not be mistaken for each other.
        for (const a of mine) for (const b of mine) if (a !== b) expect(Math.abs(a.value - b.value), `${p.id} ${x.id}`).toBeGreaterThan(tolerance({ ...x, expected: a.value }) + tolerance({ ...x, expected: b.value }));
      }
    }
    expect(traps).toBeGreaterThan(35);
    // Worked examples are not answered, so they carry no traps; every practice problem and every question carries at least one named slip.
    for (const p of all) { const named = numbersOf(p).some((x) => trapsOf(x).length > 0) || choicesOf(p).length > 0; expect(named, p.id).toBe(p.kind !== 'worked' || choicesOf(p).length > 0); }
  });
  it('a wrong number that is no named slip gets the general pointer of its problem, and an empty answer is asked for', () => {
    for (const p of all.filter((x) => x.kind !== 'worked')) for (const x of numbersOf(p)) {
      const odd = x.expected * 1.37 + 0.123, values = answer(p, { [x.id]: odd.toFixed(3) }), marks = markAll(values, p.fields);
      expect(trapsOf(x).some((t) => Math.abs(t.value - odd) <= tolerance({ ...x, expected: t.value })), `${p.id} ${x.id}: the odd value is not a trap`).toBe(false);
      expect(advise(p, values, marks.marks), `${p.id} ${x.id}`).toBe(`${x.label}: ${p.slip}`);
      const blank = answer(p, { [x.id]: '' });
      expect(advise(p, blank, markAll(blank, p.fields).marks)).toBe('Fill in every answer, then check.');
      const word = answer(p, { [x.id]: 'ten' });
      expect(advise(p, word, markAll(word, p.fields).marks)).toBe(`${x.label}: enter the number without a unit.`);
    }
  });
  it('each wrong option names its own slip, the right option names none, and choosing a wrong option gets that slip', () => {
    let options = 0;
    for (const p of all) for (const x of choicesOf(p)) {
      const whys = x.options.map((_, i) => whyOf(x, i));
      expect(whys[x.answer], `${p.id} ${x.id}`).toBe('');
      const wrong = whys.filter((_, i) => i !== x.answer);
      for (const w of wrong) { expect(w.length, `${p.id} ${x.id}`).toBeGreaterThan(40); expect(sentences(w).length).toBeGreaterThanOrEqual(1); }
      expect(new Set(wrong).size, `${p.id} ${x.id}: every wrong option has its own feedback`).toBe(wrong.length);
      expect(x.options.length, `${p.id} ${x.id}`).toBe(3);
      if (p.kind === 'worked') continue;
      for (let i = 0; i < x.options.length; i++) if (i !== x.answer) {
        const values = answer(p, { [x.id]: i }), marks = markAll(values, p.fields); options++;
        expect(advise(p, values, marks.marks), `${p.id} ${x.id} option ${i}`).toBe(`${x.label}: ${whys[i]}`);
      }
    }
    expect(options).toBeGreaterThanOrEqual(16);
  });
  it('the right option is not always in the same place, and feedback never gives the answer of a number', () => {
    const places = all.flatMap((p) => choicesOf(p).map((x) => x.answer));
    for (const place of [0, 1, 2]) { expect(places.filter((x) => x === place).length, `place ${place}`).toBeGreaterThan(0); expect(places.filter((x) => x === place).length).toBeLessThanOrEqual(Math.ceil(places.length / 2)); }
    for (const p of all.filter((x) => x.kind !== 'worked')) for (const x of numbersOf(p)) if (x.decimals > 0) for (const say of [p.slip, p.hint ?? '', ...trapsOf(x).map((t) => t.say)]) expect(nums(say), `${p.id} ${x.id}`).not.toContain(x.expected.toFixed(x.decimals));
  });
});

describe('M07 numbers written in the text', () => {
  /** Every number a problem may print: its givens, the reference values, and the sums a worked line shows on the way. */
  function allowed(id: string): Set<string> {
    const c = ref[id]!.input, e = ref[id]!.expected, d = clampOf(id), r = radiusOf(id), out = new Set<string>(['180', '2', '0.01', '0', '1']);
    const add = (v: number) => { for (const n of [0, 1, 2, 4]) out.add(Math.abs(v).toFixed(n)); };
    const walk = (v: unknown) => { if (typeof v === 'number') add(v); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
    walk(c); walk(e); walk(d); add(r); add(d.a + d.b);
    if (c.kind === 'arc') for (const w of e.windows) { add(r2(w.t1) - r2(w.t2)); add(Math.abs(c.windows[0][0] - c.windows[0][1])); }
    if (c.kind === 'rate') for (const x of e.at) { add(d.a * Math.sin(r2(x.beta) * DEG)); add(r * Math.sin(r2(x.zeta) * DEG)); add(x.about); add(x.actual); add(c.at[0] + c.small / 2); add(c.at[0] - c.small / 2); }
    if (c.kind === 'line') add(d.a * d.a + d.b * d.b - 2 * d.a * d.b * Math.cos(r2(e.beta) * DEG));
    if (c.kind === 'close') { add(Math.abs(c.h)); add((r * r + r2(e.DB) ** 2 - d.b * d.b) / (2 * r * r2(e.DB))); }
    if (c.kind === 'pad') add(c.far);
    return out;
  }
  it('every number in a problem is a given, a reference value or a sum the worked line shows', () => {
    let seen = 0;
    for (const p of all) { const ok = allowed(p.id); for (const s of texts(p)) for (const n of nums(s)) { seen++; expect([...ok], `${p.id}: "${n}" in "${s}"`).toContain(n); } }
    expect(seen).toBeGreaterThan(250);
  });
  it('the worked lines are true as printed: each printed sum, redone with the printed numbers, prints the printed result', () => {
    // Arc lines "R × t × π ÷ 180 = s" and difference lines "x − y = z°" are parsed from the steps themselves.
    let lines = 0;
    for (const p of all) for (const s of [...(p.methods ?? []).flatMap((m) => m.steps), p.explanation]) {
      for (const m of s.matchAll(/(\d+(?:\.\d+)?) × (\d+(?:\.\d+)?) × π ÷ 180 = (\d+\.(\d+))/g)) { lines++; expect((Number(m[1]) * Number(m[2]) * DEG).toFixed(m[4]!.length), `${p.id}: ${m[0]}`).toBe(m[3]); }
      for (const m of s.matchAll(/(\d+(?:\.\d+)?) − (\d+(?:\.\d+)?) = (\d+\.(\d+))/g)) { lines++; expect((Number(m[1]) - Number(m[2])).toFixed(m[4]!.length), `${p.id}: ${m[0]}`).toBe(m[3]); }
      for (const m of s.matchAll(/(\d+(?:\.\d+)?) ÷ (\d+(?:\.\d+)?) = (\d+\.(\d+))/g)) { lines++; expect((Number(m[1]) / Number(m[2])).toFixed(m[4]!.length), `${p.id}: ${m[0]}`).toBe(m[3]); }
      for (const m of s.matchAll(/(\d+) × sin (\d+\.\d+)° = (\d+\.(\d+))/g)) { lines++; expect((Number(m[1]) * Math.sin(Number(m[2]) * DEG)).toFixed(m[4]!.length), `${p.id}: ${m[0]}`).toBe(m[3]); }
      for (const m of s.matchAll(/√\((\d+\.\d+)² \+ (\d+\.\d+)²\) = (\d+\.(\d+))/g)) { lines++; expect(Math.hypot(Number(m[1]), Number(m[2])).toFixed(m[4]!.length), `${p.id}: ${m[0]}`).toBe(m[3]); }
    }
    expect(lines).toBeGreaterThanOrEqual(13);
  });
  it('the reading text prints the reference values of the Experiment clamp, of Watt and of steering', () => {
    const text = lessonTexts.join(' | '), rw = ref['reading-windows']!.expected, rr = ref['reading-rate']!.expected, rl = ref['reading-line']!.expected, rp = ref['reading-past']!.expected, rt = ref['recap-transfer']!.expected;
    const says = (s: string) => expect(text, s).toContain(s);
    says(`${rw.windows[0].travel.toFixed(1)} mm at the opening end, ${rw.windows[1].travel.toFixed(1)} mm in mid-swing and ${rw.windows[2].travel.toFixed(1)} mm in the last 10° before the line`);
    says(`${rr.at[1].perDeg.toFixed(2)} mm for each degree of handle at 95° back, ${rr.at[0].perDeg.toFixed(2)} mm at 40° back and ${rr.at[2].perDeg.toFixed(2)} mm at 10° back`);
    says(`β = ${rr.at[0].beta.toFixed(1)}° and ζ = ${rr.at[0].zeta.toFixed(1)}°, so the arm turns ${rr.at[0].n.toFixed(2)} degrees and the jaw moves ${rr.at[0].perDeg.toFixed(2)} mm`);
    says(`pin B has moved ${rl.swing.toFixed(2)} mm along its circle, yet AC is only ${rl.short.toFixed(2)} mm short`);
    says(`the stop is ${OVER}° past the line, and the jaw is then ${rp.s.toFixed(1)} mm back up its arc`);
    expect(-ref['reading-past']!.input.h).toBe(OVER);
    says(`AC = ${clamps.bench.a} + ${clamps.bench.b} = ${rl.line.toFixed(0)} mm`);
    says(`arm turns ${rt.turn.toFixed(2)}° while its handle goes from 50° to 40°`); says(`grows from ${rt.travel.toFixed(1)} mm to ${rt.travelFar.toFixed(1)} mm`);
    const w = reference.watt.expected, s = reference.steering.expected;
    says(`P travels ${w.travel.toFixed(1)} mm while the bars swing ${WATT.near}° each way`); says(`P is up to ${w.far.toFixed(2)} mm off the line`);
    // "Stays within" is a bound, so the printed number is not below the largest stray, and it is the tightest such number of two decimals.
    const bound = Number(/within (\d+\.\d+) mm of a straight line/.exec(text)![1]); expect(bound).toBeGreaterThanOrEqual(w.stray); expect(bound - w.stray).toBeLessThan(0.01);
    says(`needs the outer wheel at ${s.outer.toFixed(1)}°`); says(`${s.centre.toFixed(2)} m to the side of the inner pivot`);
  });
  it('every number in the reading text is a given or a reference value', () => {
    const ok = new Set<string>(['180', '2', '0', '1', '4', String(OVER), String(metadata.estimatedMinutes)]);
    const add = (v: number) => { for (const n of [0, 1, 2]) ok.add(Math.abs(v).toFixed(n)); };
    const walk = (v: unknown) => { if (typeof v === 'number') add(v); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
    for (const id of ['reading-windows', 'reading-rate', 'reading-line', 'reading-past', 'recap-transfer']) { walk(ref[id]!.input); walk(ref[id]!.expected); walk(clampOf(id)); add(radiusOf(id)); }
    walk(reference.watt); add(Math.ceil(reference.watt.expected.stray * 100) / 100); walk(reference.steering); add(overview.stage); add(clamps.bench.a + clamps.bench.b); add(10);
    for (const s of lessonTexts) for (const n of nums(s)) expect([...ok], `"${n}" in "${s}"`).toContain(n);
  });
});

describe('M07 lesson structure and wording', () => {
  it('every objective of the manifest has two worked examples, two practice problems and four questions', () => {
    expect(learningMap.map((m) => m.objective)).toEqual(metadata.objectives.map((o) => o.id));
    for (const m of learningMap) {
      expect(m.worked).toHaveLength(2); expect(m.practice).toHaveLength(2); expect(m.questions).toHaveLength(4);
      for (const id of m.worked) expect(byId(id).kind, id).toBe('worked');
      for (const id of m.practice) expect(byId(id).kind, id).toBe('practice');
      for (const id of m.questions) { expect(byId(id).kind, id).toBe('item'); expect(byId(id).lo, id).toBe(m.objective); }
    }
    expect(learningMap.flatMap((m) => [...m.worked, ...m.practice, ...m.questions]).sort()).toEqual(all.map((p) => p.id).sort());
    expect(recap.recall.map((r) => r.objective).filter((o, i, a) => a.indexOf(o) === i)).toEqual(metadata.objectives.map((o) => o.id));
  });
  it('each worked example shows its steps with a reason, and its practice problem follows the same method', () => {
    const worked = solved.filter((p) => p.kind === 'worked'), practice = solved.filter((p) => p.kind === 'practice');
    worked.forEach((w, i) => {
      expect(w.methods).toHaveLength(1);
      const steps = w.methods![0]!.steps;
      expect(steps.length, w.id).toBeGreaterThanOrEqual(6);
      // A reason is said in words: at least half of the steps carry "so", "because" or a rule named in words, not only a sum.
      expect(steps.filter((s) => /\b(So|so|because|must|rule|fixed|rigid|right angles|radians)\b/.test(s)).length, w.id).toBeGreaterThanOrEqual(Math.ceil(steps.length / 2));
      for (const s of steps) { expect(sentences(s).length, s).toBeLessThanOrEqual(3); for (const x of sentences(s)) expect(words(x), x).toBeLessThanOrEqual(26); }
      expect(ref[w.id]!.input.kind, w.id).toBe(ref[practice[i]!.id]!.input.kind);
      expect(ref[w.id]!.input.clamp, `${w.id} and its practice use different clamps`).not.toBe(ref[practice[i]!.id]!.input.clamp);
      expect(figures[w.id], `${w.id} has a figure`).toBeDefined();
      expect(figures[w.id]!.clamp).toBe(ref[w.id]!.input.clamp);
    });
    for (const p of practice) { expect(p.hint!.length, p.id).toBeGreaterThan(40); expect(p.explanation.length, p.id).toBeGreaterThan(40); }
    for (const p of items) { expect(p.hint, p.id).toBeUndefined(); expect(p.slip.length, p.id).toBeGreaterThan(40); }
  });
  it('the figures are drawn from the model and carry letters, never numbers', () => {
    const drawn = [...Object.values(figures).map((spec) => renderToStaticMarkup(createElement(ClampFigure, { spec }))), renderToStaticMarkup(createElement(WattFigure, { dims: WATT })), renderToStaticMarkup(createElement(SteerFigure, { pivots: STEER.pivots, wheelbase: STEER.wheelbase, inner: STEER.inner }))];
    expect(drawn).toHaveLength(Object.keys(figures).length + 2);
    for (const svg of drawn) {
      expect(svg).toMatch(/^<svg[^>]* role="img"[^>]* aria-label="[^"]{40,}"/);
      const labels = [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]!);
      expect(labels.length).toBeGreaterThanOrEqual(4);
      for (const t of labels) { expect(t, 'words or letters, never a number').not.toMatch(/\d/); if (svg.includes('tgl-clamp-figure')) expect(t, 'a letter').toMatch(/^[A-Za-zβζ]$/); }
      expect(svg).not.toMatch(/NaN|undefined|Infinity/);
    }
    // The clamp figure of a problem stands at the handle angle of that problem: move the angle and the drawing moves.
    const at = (h: number) => renderToStaticMarkup(createElement(ClampFigure, { spec: { clamp: 'Q', h, marks: [] } }));
    expect(at(14)).not.toBe(at(15));
    // A figure never says an answer: the only numbers in its description are the handle angle it is drawn at.
    for (const [id, spec] of Object.entries(figures)) { const label = /aria-label="([^"]*)"/.exec(renderToStaticMarkup(createElement(ClampFigure, { spec })))![1]!; expect(nums(label), id).toEqual(spec.h === 0 ? [] : [String(Math.abs(spec.h))]); }
  });
  it('the Recap link points at a section the next topic serves by name', () => {
    const [, , id, section] = recap.next.to.split('/');
    expect(id).toBe('M08');
    const folder = readdirSync('topics').find((d) => d.startsWith('M08-'));
    expect(folder, 'the folder of M08').toBeDefined();
    const lab = readFileSync(`topics/${folder}/Lab.tsx`, 'utf8');
    const served = Object.fromEntries([...lab.matchAll(/section === '(\w+)'\s*\?\s*<(\w+)/g)].map((m) => [m[1]!, m[2]!]));
    // If M08 stops choosing its sections this way the list is empty and this fails: read its Lab.tsx and rewrite the check, do not loosen it.
    expect(Object.keys(served).length, 'sections that M08 Lab.tsx serves by name').toBeGreaterThan(0);
    expect(Object.keys(served), 'the Recap link must point at a section M08 serves by name').toContain(section);
    for (const p of overview.prior) expect(p.to).toMatch(/^\/lab\/M0[23]\/(concepts|experiment)$/);
  });
  it('this topic serves all six sections by name and no longer says that a section is not written', () => {
    const lab = readFileSync(new URL('../Lab.tsx', import.meta.url), 'utf8');
    const served = [...lab.matchAll(/section === '(\w+)'\s*\?\s*<(\w+)/g)].map((m) => m[1]!);
    expect([...served, 'summary'].sort()).toEqual([...metadata.sections].sort());
    expect(lab).toContain('<Recap />'); expect(lab).not.toMatch(/not written yet/i); expect(lab).toContain('className="toggle-lesson"');
  });
  it('learner text carries no internal identifier and makes no claim about force', () => {
    const everything = [...lessonTexts, ASSESSMENT_NOTE, ...all.flatMap((p) => [...texts(p), ...numbersOf(p).flatMap((x) => trapsOf(x).map((t) => t.say)), ...choicesOf(p).flatMap((x) => x.options.map((_, i) => whyOf(x, i)))])].filter(Boolean);
    for (const s of everything) {
      expect(s, s).not.toMatch(/\b(M\d{2}|K\d{2}|LO\d|OI-\d+|PV\d+|SSOT|P0\d{2}|A-\d+|F-\d+)\b/);
      expect(s.trim(), s).toBe(s); if (!concepts.some((c) => c.equation === s)) expect(s, s).not.toMatch(/\s{2,}/);
      // Kinematics only: the lesson may say that it does not work out force, and nothing more about force.
      if (/\b(force|forces|press|presses|grip|hold[s]? firmly|firmly|mechanical advantage)\b/i.test(s)) expect(s, s).toMatch(/does not work out|no forces|not a force|which this model does not work out|does not hold the arm back/);
    }
    expect(everything.join(' ')).not.toMatch(/infinite/i);
  });
  it('sentences stay short enough to read: 30 words at most', () => {
    const long = [...lessonTexts, ...all.flatMap((p) => [p.prompt, p.slip, p.explanation, p.hint ?? '']), ...all.flatMap((p) => [...numbersOf(p).flatMap((x) => trapsOf(x).map((t) => t.say)), ...choicesOf(p).flatMap((x) => x.options.map((_, i) => whyOf(x, i)))])].flatMap((s) => sentences(s)).filter((x) => words(x) > 30);
    expect(long).toEqual([]);
  });
  it('the in-line pose is the toggle position everywhere; its other name is given twice, once in Concepts and once in the glossary', () => {
    const everything = [...lessonTexts, ASSESSMENT_NOTE, ...metadata.objectives.map((o) => o.title), ...all.flatMap((p) => [...texts(p), ...numbersOf(p).flatMap((x) => trapsOf(x).map((t) => t.say)), ...choicesOf(p).flatMap((x) => x.options.map((_, i) => whyOf(x, i)))])];
    expect(everything.filter((s) => /dead cent/i.test(s)).map((s) => sentences(s).find((x) => /dead cent/i.test(x)))).toEqual(['Some books call this position a dead centre.', 'Some books call it a dead centre.']);
    for (const s of everything) expect(s, s).not.toMatch(/in-line position|clamped position|counter-?clockwise/i);
    expect(parts.angle).toMatch(/^Pins A, B and C can come into one straight line\. That is the toggle position\./); // defined where it is first used
  });
  it('steering uses the distance between the pivots and says when the track width agrees; the check value of the topic file is 32.0°', () => {
    const text = others.steering.text.join(' ');
    expect(text).toContain('w is the distance between the two front-wheel pivots'); expect(text).toContain('equal only if each pivot stands at the centre of its wheel');
    // Pivots 1.5 m apart, wheelbase 2.5 m, inner wheel 45°: the turn centre is 2.5 m from the inner pivot and 4 m from the outer one.
    expect(steerFor(1.5, 2.5, 45)!.outer).toBeCloseTo(Math.atan2(2.5, 2.5 + 1.5) / DEG, 9); expect(steerFor(1.5, 2.5, 45)!.outer.toFixed(1)).toBe('32.0');
    expect(steerFor(1.5, 2.5, 45)!.outer).toBeCloseTo(Math.atan(1 / 1.6) / DEG, 9);
  });
  it('a position problem says where angles start, which way is positive and which of the two assemblies the clamp is in', () => {
    for (const id of ['M07-P019', 'M07-P020', 'M07-P028']) { const s = stem(byId(id)); expect(s, id).toContain('anticlockwise from the x axis'); expect(s, id).toContain('Pin C stays on the anticlockwise side of the line from D to B'); expect(s, id).toMatch(/with pin B moving (up|down)/); }
  });
  it('what holds only for these clamps is said of these clamps', () => {
    for (const s of [...recap.ideas, ...recap.recall.map((r) => r.prompt + ' ' + r.answer)]) if (/moves most in mid-swing|move the jaw most/.test(s)) expect(s, s).toMatch(/clamps of this lesson/);
  });
  it('the reading text on the other linkages is reading only, and names Peaucellier without a number', () => {
    const text = lessonTexts.join(' | ');
    expect(others.note).toMatch(/reading only/); expect(text).toContain('Peaucellier');
    // Peaucellier is named and nothing more: no size and no number stands beside it.
    const sentence = sentences(others.watt.text.join(' ')).find((s) => s.includes('Peaucellier'))!; expect(nums(sentence)).toEqual([]);
    expect(concepts.map((c) => c.id)).toEqual(['travel', 'rate', 'dead']);
    for (const c of concepts) { expect(figures[c.figure], c.id).toBeDefined(); expect(figures[c.figure]!.clamp, c.id).toBe('bench'); }
    expect(armRadius('bench')).toBeCloseTo(Math.hypot(DIMS.c[0], DIMS.c[1]) * 1000, 9);
  });
});
