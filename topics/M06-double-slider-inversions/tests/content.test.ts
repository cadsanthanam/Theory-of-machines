import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import reference from './content-reference.json';
import { ASSESSMENT_NOTE, cases, items, learningMap, oldham, rightKey, solved, trammel, trammelFor, yoke, yokeFor } from '../content';
import { concepts, figures, limits, overview, recap, shared, symbols } from '../lesson';
import { metadata } from '../topic';
import { settings } from '../TryDoubleSlider';
import { feedback, markAll, printAnswer } from '../../../src/shared/learning/grade';
import { sentences, words } from '../../../src/shared/learning/authoring';
import type { Problem } from '../../../src/shared/learning/types';

// The right-hand side of every comparison is tests/content-reference.json, written by tests/content-reference.mjs, which uses
// no production code. Lengths are in millimetres; the model's own tolerance against its 50-digit reference is 1e-12 m.
type Expected = Record<string, number | string>;
const ref = reference.cases as unknown as Record<string, { input: Record<string, number | string>; expected: Expected }>;
const TOL = 1e-8;
const all: readonly Problem[] = [...solved, ...items];
const byId = (id: string) => all.find((p) => p.id === id)!;
const texts = (p: Problem) => [p.prompt, ...(p.given ?? []), ...(p.methods ?? []).flatMap((m) => m.steps), p.hint ?? '', p.slip, p.explanation, ...p.fields.flatMap((x) => [x.label, ...(x.kind === 'choice' ? x.options : [])])].filter(Boolean);
const lessonTexts: string[] = [overview.heading, ...overview.paragraphs, overview.question, overview.tryFirst, overview.caption, overview.maths, ...overview.prior.flatMap((p) => [p.label, p.text]),
  shared.heading, shared.text, shared.separate, ...shared.rows.flat(), ...symbols.flat(), limits,
  ...concepts.flatMap((c) => [c.title, c.gist, ...c.body, c.equation, ...c.after, c.caption, c.slip, ...c.ask]),
  ...recap.ideas, ...recap.table.flat(), ...recap.recall.flatMap((r) => [r.prompt, r.answer]), ...recap.glossary.flat(), ...recap.transfer];

describe('M06 content reference', () => {
  it('the stored reference is what the dependency-free script computes now', () => {
    const out = execFileSync(process.execPath, [fileURLToPath(new URL('./content-reference.mjs', import.meta.url)), '--check'], { encoding: 'utf8' });
    expect(out).toContain('check passed');
  });
  it('the script uses no production code', () => {
    const source = readFileSync(new URL('./content-reference.mjs', import.meta.url), 'utf8');
    expect([...source.matchAll(/^import .* from '([^']+)';$/gm)].map((m) => m[1])).toEqual(['node:fs']);
    expect(source).not.toMatch(/import\(/);
  });
  it('the reference and the lesson state the same givens for the same cases', () => {
    expect(Object.keys(ref)).toEqual(Object.keys(cases));
    for (const [id, c] of Object.entries(cases)) expect(ref[id]!.input, id).toEqual(c);
  });
});

describe('M06 solved problems and assessment against the independent reference', () => {
  it('has four worked examples, four practice problems and eight questions, with ids that are not those of the unported 4 December manuscript', () => {
    expect(solved.filter((p) => p.kind === 'worked').map((p) => p.id)).toEqual(['M06-P011', 'M06-P013', 'M06-P015', 'M06-P017']);
    expect(solved.filter((p) => p.kind === 'practice').map((p) => p.id)).toEqual(['M06-P012', 'M06-P014', 'M06-P016', 'M06-P018']);
    expect(items.map((p) => p.id)).toEqual(['M06-P019', 'M06-P020', 'M06-P021', 'M06-P022', 'M06-P023', 'M06-P024', 'M06-P025', 'M06-P026']);
    expect(new Set(all.map((p) => p.id)).size).toBe(16);
  });
  for (const p of all) {
    it(`${p.id}: every marked answer equals the reference`, () => {
      const expected = ref[p.id]!.expected;
      expect(p.fields.length).toBeGreaterThan(0);
      for (const field of p.fields) {
        const want = expected[field.id];
        expect(want, `${p.id}.${field.id} is in the reference`).toBeDefined();
        if (field.kind === 'number') { expect(typeof want).toBe('number'); expect(Math.abs(field.expected - (want as number)), `${p.id}.${field.id}`).toBeLessThan(TOL); expect(field.unit).toBe('mm'); }
        else expect(rightKey(field), `${p.id}.${field.id}`).toBe(want);
      }
    });
  }
  it('the printed answers are marked right, and a clearly wrong answer is not', () => {
    for (const p of all) {
      const printed = p.fields.map((x) => (x.kind === 'number' ? x.expected.toFixed(x.decimals) : String(x.answer)));
      expect(markAll(printed, p.fields).allRight, p.id).toBe(true);
      for (const x of p.fields) expect(printAnswer(x), `${p.id}.${x.id}`).not.toMatch(/^-0(\.0+)? /);
      const wrong = p.fields.map((x) => (x.kind === 'number' ? (x.expected * 1.5 + 7).toFixed(x.decimals) : String((x.answer + 1) % x.options.length)));
      const result = markAll(wrong, p.fields);
      expect(result.marks.every((m) => m === 'wrong'), p.id).toBe(true);
      if (p.kind !== 'worked') expect(feedback(p.fields, wrong, result, p.slip), p.id).toContain(p.slip);
    }
  });
  it('a swapped pair of trammel distances and a stroke taken as the crank length are refused', () => {
    const t = byId('M06-P022'), y = byId('M06-P023');
    expect(markAll(['48', '70', '118'], t.fields).allRight).toBe(false);
    expect(markAll(['25.4', '9.2', '27'], y.fields).allRight).toBe(false);
    expect(markAll(['25.4', '9.2', '54'], y.fields).allRight).toBe(true);
  });
  it('the worked steps print the reference values to the digit shown', () => {
    const steps = (id: string) => byId(id).methods!.flatMap((m) => m.steps).join(' ');
    const e = (id: string) => ref[id]!.expected as Record<string, number>;
    expect(steps('M06-P011')).toContain(`= ${e('M06-P011').x!.toFixed(1)} mm`); expect(steps('M06-P011')).toContain(`= ${e('M06-P011').y!.toFixed(1)} mm`);
    expect(steps('M06-P011')).toContain('2a = 116 mm wide'); expect(steps('M06-P011')).toContain('2b = 64 mm tall');
    expect(steps('M06-P013')).toContain('65 + 35 = 100 mm'); expect(steps('M06-P013')).toContain(`= ${e('M06-P013').x!.toFixed(1)} mm across`);
    expect(steps('M06-P015')).toContain(`= ${e('M06-P015').X!.toFixed(1)} mm right`); expect(steps('M06-P015')).toContain('2r = 72 mm');
    expect(steps('M06-P017')).toContain(`= ${e('M06-P017').s!.toFixed(1)} mm`); expect(steps('M06-P017')).toContain(`= ${e('M06-P017').t!.toFixed(1)} mm`);
    expect(steps('M06-P017')).toContain(`s² + t² = ${e('M06-P017').squares!.toFixed(0)}, which is 18²`); expect(steps('M06-P017')).toContain('circle 18 mm across');
    for (const p of solved.filter((x) => x.kind === 'worked')) { expect(p.methods).toHaveLength(1); for (const s of p.methods![0]!.steps) { expect(sentences(s).length, s).toBeLessThanOrEqual(2); for (const x of sentences(s)) expect(words(x), x).toBeLessThanOrEqual(24); } }
  });
  it('each objective has two worked examples, two practice problems and four questions', () => {
    expect(learningMap.map((m) => m.objective)).toEqual(metadata.objectives.map((o) => o.id));
    for (const m of learningMap) {
      for (const id of m.worked) expect(byId(id).kind).toBe('worked');
      for (const id of m.practice) expect(byId(id).kind).toBe('practice');
      expect(items.filter((p) => p.lo === m.objective).map((p) => p.id)).toEqual([...m.questions]);
    }
    expect(solved.map((p) => p.id).sort()).toEqual(learningMap.flatMap((m) => [...m.worked, ...m.practice]).sort());
  });
});

describe('M06 reading text', () => {
  it('the numbers in the Concepts captions and the Recap are the reference values', () => {
    const t = ref['figure-trammel']!.expected as Record<string, number>, y = ref['figure-yoke']!.expected as Record<string, number>, o = ref['figure-oldham']!.expected as Record<string, number | string>, r = ref['recap-transfer']!.expected as Record<string, number>;
    const [ct, cy, co] = concepts;
    expect(ct!.caption).toBe(`Here a = 55 mm, b = 35 mm and q = 40°. The dot is ${t.x!.toFixed(1)} mm across and ${t.y!.toFixed(1)} mm up. Its dashed path is ${t.width!.toFixed(0)} mm wide and ${t.height!.toFixed(0)} mm tall.`);
    expect(cy!.caption).toBe(`Here r = 28 mm and q = 55°. The yoke is ${y.X!.toFixed(1)} mm right of the middle and the pin is ${y.h!.toFixed(1)} mm up the slot. The stroke is ${y.stroke!.toFixed(0)} mm.`);
    expect(cy!.after[0]).toContain(`moves the yoke ${y.step0to30!.toFixed(1)} mm`); expect(cy!.after[0]).toContain(`moves it ${y.step60to90!.toFixed(1)} mm`);
    expect(co!.caption).toBe(`Here e = 24 mm and q = 35°. The disc centre is ${(o.s as number).toFixed(1)} mm from A along the input slot and ${(o.t as number).toFixed(1)} mm from B along the output slot. The dashed circle is ${(o.circle as number).toFixed(0)} mm across.`);
    expect(o.turns).toBe('2'); expect(o.half).toBe('same'); expect(o.zero).toBe('fixed'); expect(y.mid).toBe('middle');
    expect(co!.after[1]).toContain('twice in each turn'); expect(co!.ask[1]).toContain('Twice'); expect(cy!.ask[1]).toContain('middle of its travel');
    expect(recap.transfer[1]).toContain(`${r.toV!.toFixed(0)} mm from the slider on the vertical guide and ${r.toH!.toFixed(0)} mm from the slider on the horizontal guide`);
  });
  it('the relations of the Recap hold in the model for every case of the lesson', () => {
    for (const c of Object.values(cases)) {
      if (c.machine === 'yoke') { const r = 'r' in c ? c.r : c.stroke / 2; expect(Math.abs(yoke(r, 0).X - r)).toBeLessThan(TOL); expect(Math.abs(yoke(r, 180).X + r)).toBeLessThan(TOL); expect(Math.abs(yoke(r, 270).X)).toBeLessThan(TOL); expect(yoke(r).stroke).toBeCloseTo(2 * r, 9); }
      if (c.machine === 'oldham') for (const deg of [0, 35, 90, 140, 180]) { const o = oldham(c.e, deg); expect(Math.abs(o.squares - c.e * c.e)).toBeLessThan(1e-7); expect(Math.hypot(o.cx - c.e / 2, o.cy)).toBeCloseTo(c.e / 2, 9); expect(o.half).toBe('same'); }
      if (c.machine === 'trammel' && 'toV' in c) for (const deg of [0, 40, 90, 200, 315]) { const t = trammel(c.toV, c.toH, deg); expect((t.x / c.toV) ** 2 + (t.y / c.toH) ** 2).toBeCloseTo(1, 9); }
    }
    expect(trammel(38, 38).shape).toBe('circle'); expect(trammel(76, 0).shape).toBe('line-h'); expect(trammel(0, 40).shape).toBe('line-v');
    expect(() => trammelFor(300, 100)).toThrow(); expect(() => yokeFor(4)).toThrow(); expect(() => oldham(50)).toThrow();
  });
  it('every figure is one of the lesson cases and fits the drawing frame of the Experiment', () => {
    expect(Object.keys(figures)).toEqual(['trammel', 'yoke', 'oldham', 'M06-P011', 'M06-P013', 'M06-P015', 'M06-P017']);
    for (const [id, fig] of Object.entries(figures)) {
      const c = ref[id.startsWith('M06') ? id : 'figure-' + id]!, e = c.expected as Record<string, number>;
      if (fig.m === 'trammel') { expect(fig.v).toEqual([e.toV, e.toH]); expect(fig.v[0] + fig.v[1]).toBeLessThanOrEqual(100); }
      if (fig.m === 'yoke') { expect(fig.v[0]).toBe(e.crank); expect(fig.v[0]).toBeLessThanOrEqual(38); }
      if (fig.m === 'oldham') { expect(fig.v[0]).toBe(e.circle); expect(fig.v[0]).toBeLessThanOrEqual(40); }
      expect(fig.deg).toBe(c.input.deg);
    }
  });
  it('uses newly authored sizes: no problem repeats a size offered in the Experiment', () => {
    const offered = { trammel: settings.trammel.map((s) => `${s.v[0]},${s.v[1]}`), yoke: settings.yoke.map((s) => s.v[0]), oldham: settings.oldham.map((s) => s.v[0]) };
    for (const [id, c] of Object.entries(cases)) {
      const e = ref[id]!.expected as Record<string, number>;
      if (c.machine === 'trammel') { expect(offered.trammel, id).not.toContain(`${e.toV},${e.toH}`); expect(offered.trammel, id).not.toContain(`${e.toH},${e.toV}`); }
      if (c.machine === 'yoke') expect(offered.yoke, id).not.toContain(e.crank);
      if (c.machine === 'oldham') expect(offered.oldham, id).not.toContain(e.circle);
    }
  });
  it('learner text carries no internal identifier, no empty line and no claim about which link is fixed', () => {
    const everything = [...lessonTexts, ASSESSMENT_NOTE, ...all.flatMap(texts)];
    for (const s of everything) {
      expect(s.trim().length, 'empty text').toBeGreaterThan(0);
      expect(s, s).not.toMatch(/M0\d|LO\d|OI-\d|SSOT|P0\d\d|\[New\]|\[Source\]|undefined|NaN/);
      expect(s, s).not.toMatch(/inversion|link \d|fixing link|fixed link|is fixed/i);
    }
    expect(lessonTexts.filter((s) => /fixing a different link/.test(s))).toEqual([shared.separate]);
  });
  it('sentences stay short enough to read: 30 words at most', () => {
    const long = [...lessonTexts, ...all.flatMap((p) => [p.prompt, p.slip, p.explanation, p.hint ?? ''])].flatMap((s) => sentences(s)).filter((x) => words(x) > 30);
    expect(long).toEqual([]);
  });
  it('covers each objective in the Recap and names every symbol the equations use', () => {
    expect([...new Set(recap.recall.map((r) => r.objective))].sort()).toEqual(metadata.objectives.map((o) => o.id));
    const named = symbols.flatMap((s) => s[0].split(', '));
    for (const c of concepts) for (const letter of c.equation.match(/\b[a-zA-Z]\b/g) ?? []) expect(named, `${letter} in ${c.equation}`).toContain(letter);
    expect(concepts.map((c) => c.id)).toEqual(['trammel', 'yoke', 'oldham']);
  });
});
