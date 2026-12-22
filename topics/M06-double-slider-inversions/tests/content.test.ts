import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import reference from './content-reference.json';
import { ASSESSMENT_NOTE, cases, items, learningMap, oldham, rightKey, solved, trammel, trammelFor, yoke, yokeFor } from '../content';
import { concepts, figureNotes, figures, limits, overview, recap, shared, symbols } from '../lesson';
import { metadata } from '../topic';
import { Stage, settings } from '../TryDoubleSlider';
import { feedback, markAll, printAnswer, tolerance } from '../../../src/shared/learning/grade';
import type { NumberField } from '../../../src/shared/learning/grade';
import { sentences, words } from '../../../src/shared/learning/authoring';
import type { Problem } from '../../../src/shared/learning/types';

// The right-hand side of every comparison is tests/content-reference.json, written by tests/content-reference.mjs, which uses
// no production code. Lengths are in millimetres; the model's own tolerance against its 50-digit reference is 1e-12 m.
type Expected = Record<string, number | string>;
type Given = Record<string, number | string>;
const ref = reference.cases as unknown as Record<string, { input: Given; expected: Expected }>;
const TOL = 1e-8;
const all: readonly Problem[] = [...solved, ...items];
const byId = (id: string) => all.find((p) => p.id === id)!;
const texts = (p: Problem) => [p.prompt, ...(p.given ?? []), ...(p.methods ?? []).flatMap((m) => m.steps), p.hint ?? '', p.slip, p.explanation, ...p.fields.flatMap((x) => [x.label, ...(x.kind === 'choice' ? x.options : [])])].filter(Boolean);
const lessonTexts: string[] = [overview.heading, ...overview.paragraphs, overview.question, overview.tryFirst, overview.caption, overview.maths, ...overview.prior.flatMap((p) => [p.label, p.text]),
  shared.heading, shared.text, shared.separate, shared.yokePiece, ...shared.rows.flat(), ...shared.parts.flat(), ...symbols.flat(), limits, ...Object.values(figureNotes),
  ...concepts.flatMap((c) => [c.title, c.gist, ...c.body, c.equation, ...c.after, c.caption, c.slip, ...c.ask]),
  ...recap.ideas, ...recap.table.flat(), ...recap.recall.flatMap((r) => [r.prompt, r.answer]), ...recap.glossary.flat(), ...recap.transfer, recap.next.label];

/** Every number written in a text, in reading order, without its sign (a side is said in words: "left of the middle"). */
const nums = (s: string): string[] => s.match(/\d+(?:\.\d+)?/g) ?? [];
const numbers = (p: Problem) => p.fields.filter((x): x is NumberField => x.kind === 'number');
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const PATH_NAME: Record<string, string> = { circle: 'a circle', 'ellipse-wide': 'an ellipse', 'ellipse-tall': 'an ellipse', 'line-h': 'a straight line', 'line-v': 'a straight line' };
/** The printed answers of a problem, with some fields replaced by a learner's (wrong) value. */
const answer = (p: Problem, over: Record<string, number> = {}) => p.fields.map((x) => (x.kind === 'number' ? (over[x.id] ?? x.expected).toFixed(x.id in over ? 3 : x.decimals) : String(x.answer)));

describe('M06 content reference', () => {
  it('the stored reference is what the dependency-free script computes now', () => {
    const out = execFileSync(process.execPath, [fileURLToPath(new URL('./content-reference.mjs', import.meta.url)), '--check'], { encoding: 'utf8' });
    expect(out).toContain('check passed');
  }, 60000); // the script searches for every pose; about a second alone, longer when the whole suite runs beside it
  it('the script uses no production code, and its main trammel and yoke route is a search, not the closed forms', () => {
    const source = readFileSync(new URL('./content-reference.mjs', import.meta.url), 'utf8');
    expect([...source.matchAll(/^import .* from '([^']+)';$/gm)].map((m) => m[1])).toEqual(['node:fs']);
    expect(source).not.toMatch(/import\(/);
    const body = (name: string) => source.slice(source.indexOf(`function ${name}(`), source.indexOf('\n}\n', source.indexOf(`function ${name}(`)));
    // legs() is the search: atan2 and Pythagoras, with no call of a sine, cosine or tangent and none of the half-angle helper.
    // That is a different computation, not different mathematics; the cross-check and the Oldham route do use the half-angle tangent.
    expect(body('legs')).toContain('Math.atan2'); expect(body('legs')).toContain('Math.sqrt'); expect(body('legs')).not.toMatch(/Math\.(cos|sin|tan)\(|turn\(/);
    expect(body('trammelPose')).toContain('legs(bar, deg)'); expect(body('yokePose')).toContain('legs(r, deg)');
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
      expect(markAll(answer(p), p.fields).allRight, p.id).toBe(true);
      for (const x of p.fields) expect(printAnswer(x), `${p.id}.${x.id}`).not.toMatch(/^-0(\.0+)? /);
      // Half as much again and 7 mm further from zero, on the same side: wrong in size, not in sign.
      const wrong = p.fields.map((x) => (x.kind === 'number' ? (x.expected * 1.5 + (x.expected < 0 ? -7 : 7)).toFixed(x.decimals) : String((x.answer + 1) % x.options.length)));
      const result = markAll(wrong, p.fields);
      expect(result.marks.every((m) => m === 'wrong'), p.id).toBe(true);
      if (p.kind !== 'worked') expect(feedback(p.fields, wrong, result, p.slip), p.id).toContain(p.slip);
    }
  });
  it('two answers of the same problem are never close enough to be swapped and still marked right', () => {
    const equalByDesign: string[] = [];
    for (const p of all) {
      const fields = numbers(p);
      for (let i = 0; i < fields.length; i++) for (let j = i + 1; j < fields.length; j++) {
        const a = fields[i]!, b = fields[j]!, pair = `${p.id}: ${a.id} and ${b.id}`;
        if (Math.abs(a.expected - b.expected) < 1e-9) { equalByDesign.push(pair); continue; }
        expect(markAll(answer(p, { [a.id]: b.expected, [b.id]: a.expected }), p.fields).allRight, pair).toBe(false);
        expect(Math.abs(a.expected - b.expected), pair).toBeGreaterThan(2 * Math.max(tolerance(a), tolerance(b)));
      }
    }
    expect(equalByDesign).toEqual(['M06-P014: toV and toH']); // a circle: the dot is the same distance from both sliders
  });
  it('the usual slips are marked wrong in every problem where they can be made', () => {
    let tried = 0;
    const refused = (p: Problem, over: Record<string, number>, what: string) => { tried++; expect(markAll(answer(p, over), p.fields).allRight, `${p.id}: ${what}`).toBe(false); };
    for (const p of all) {
      const c = ref[p.id]!.input, e = ref[p.id]!.expected as Record<string, number>, has = (id: string) => p.fields.some((x) => x.id === id);
      const q = (((c.deg as number | undefined) ?? 0) * Math.PI) / 180, cos = Math.cos(q), sin = Math.sin(q);
      if (has('x') && has('y')) {
        if (e.toV !== e.toH) refused(p, { x: e.toH! * cos, y: e.toV! * sin }, 'the two distances swapped');
        refused(p, { x: e.toV! * sin, y: e.toH! * cos }, 'sine and cosine swapped');
      }
      if (has('X') && has('h')) refused(p, { X: e.crank! * sin, h: e.crank! * cos }, 'sine and cosine swapped');
      if (has('s') && has('t')) {
        refused(p, { s: (c.e as number) * sin, t: (c.e as number) * cos }, 'sine and cosine swapped');
        refused(p, { s: (c.e as number) * (1 - cos) }, 'travel since the start position instead of the distance from the shaft');
      }
      if (has('stroke')) refused(p, { stroke: e.crank! }, 'the crank length given as the stroke');
      if (has('crank')) refused(p, { crank: c.stroke as number }, 'the stroke given as the crank length');
      if (has('circle')) refused(p, { circle: 2 * (c.e as number) }, 'a circle twice as wide as the offset');
      if (has('width') && has('height')) refused(p, { width: e.toV!, height: e.toH! }, 'half the width and half the height');
      if (has('toV') && has('toH')) refused(p, { toV: e.width!, toH: e.height! }, 'the whole width and height given as the distances');
      if (has('widthMid')) refused(p, { widthMid: (c.bar as number) / 2 }, 'half the bar given as the width of the circle');
    }
    expect(tried).toBeGreaterThanOrEqual(30);
  });
  it('a size that is an exact whole number is marked exactly: one millimetre off is wrong', () => {
    let exact = 0;
    for (const p of all) for (const x of numbers(p)) {
      if (x.decimals !== 0) { expect(x.tol, `${p.id}.${x.id} keeps the shared 2 percent rule`).toBeUndefined(); continue; }
      exact++;
      expect(x.tol, `${p.id}.${x.id}`).toBe(0); expect(tolerance(x)).toBe(0.5);
      expect(Math.abs(x.expected - Math.round(x.expected)), `${p.id}.${x.id} is a whole number`).toBeLessThan(1e-9);
      for (const off of [-2, -1, 1, 2]) expect(markAll(answer(p, { [x.id]: x.expected + off }), p.fields).allRight, `${p.id}.${x.id} ${off}`).toBe(false);
    }
    expect(exact).toBe(25);
  });
  it('every number written in a prompt, a given, a step, a hint, a slip and an explanation is a given or a reference value, in order', () => {
    // n0 and n1 print a reference value as the page does: to the millimetre, or to a tenth without its sign.
    const told: Record<string, { prompt?: string[]; given?: string[][]; steps?: string[][]; hint?: string[]; explanation?: string[] }> = {};
    const of = (id: string) => { const c = ref[id]!.input, e = ref[id]!.expected; return { c: (k: string) => String(c[k]), n0: (k: string) => (e[k] as number).toFixed(0), n1: (k: string) => Math.abs(e[k] as number).toFixed(1) }; };
    for (const id of ['M06-P011', 'M06-P012']) { const { c, n0 } = of(id); told[id] = { given: [[], [n0('bar')], [c('toH'), c('toV')], [c('deg')]] }; }
    { const { c, n0, n1 } = of('M06-P011'); told['M06-P011']!.steps = [[], [c('toV'), c('toH')], [c('toV'), c('deg'), n1('x')], [c('toH'), c('deg'), n1('y')], ['2', n0('width')], ['2', n0('height')]]; }
    { const { n0, n1 } = of('M06-P012'); told['M06-P012']!.explanation = [n1('x'), n1('y'), n0('width'), n0('height')]; }
    { const { c, n0, n1 } = of('M06-P013'); told['M06-P013'] = { given: [[], [c('width'), c('height')], [c('deg')]],
      steps: [[c('width'), '2', n0('toV')], [c('height'), '2', n0('toH')], [n0('toV'), n0('toH'), n0('bar')], [c('deg'), n0('toV'), c('deg'), n1('x')], [n0('toH'), c('deg'), n1('y')]] }; }
    { const { c, n0, n1 } = of('M06-P014'); told['M06-P014'] = { given: [[], [c('width')], [c('deg')]], explanation: [n0('bar'), n0('toV'), c('deg'), n1('x'), n1('y')] }; }
    { const { c, n0, n1 } = of('M06-P015'); told['M06-P015'] = { given: [[c('r')], [c('deg'), '0']], steps: [[], [c('r'), c('deg'), n1('X')], [c('r'), c('deg'), n1('h')], [c('r'), c('r'), '2', n0('stroke')]] }; }
    { const { c, n0, n1 } = of('M06-P016'); told['M06-P016'] = { given: [[c('r')], [c('deg'), '0']], hint: [c('deg')], explanation: [n1('X'), n1('h'), n0('stroke')] }; }
    { const { c, n0, n1 } = of('M06-P017'); told['M06-P017'] = { given: [[c('e')], [c('deg')]], steps: [[], [c('e'), c('deg'), n1('s')], [c('e'), c('deg'), n1('t')], [], [n0('squares'), c('e')], [n0('circle')], []] }; }
    { const { c, n0, n1 } = of('M06-P018'); told['M06-P018'] = { given: [[c('e')], [c('deg')]], explanation: [n1('s'), n1('t'), n0('circle')] }; }
    { const { c, n0, n1 } = of('M06-P019'); told['M06-P019'] = { prompt: [n0('bar'), c('toH'), c('toV'), c('deg')], explanation: [c('toV'), c('deg'), n1('x'), c('toH'), c('deg'), n1('y')] }; }
    { const { c, n0 } = of('M06-P020'); told['M06-P020'] = { prompt: [n0('bar'), c('toH')], explanation: [n0('toV'), n0('width'), n0('height')] }; }
    { const { c, n0 } = of('M06-P021'); told['M06-P021'] = { prompt: [c('bar')], explanation: [n0('fromB'), n0('fromA'), n0('widthMid'), n0('lengthEnd')] }; }
    { const { c, n0 } = of('M06-P022'); told['M06-P022'] = { prompt: [c('width'), c('height')], explanation: [n0('toV'), n0('toH'), n0('bar')] }; }
    { const { c, n0, n1 } = of('M06-P023'); told['M06-P023'] = { prompt: [c('r'), c('deg'), '0'], explanation: [n1('X'), n1('h'), n0('stroke')] }; }
    { const { c, n0, n1 } = of('M06-P024'); told['M06-P024'] = { prompt: [c('stroke'), c('deg'), '0', '90'], explanation: [n0('crank'), c('deg'), n1('X')] }; }
    { const { c, n0, n1 } = of('M06-P025'); told['M06-P025'] = { prompt: [c('e'), c('deg')], explanation: [n1('s'), n1('t'), n0('circle')] }; }
    { const { c, n0 } = of('M06-P026'); told['M06-P026'] = { prompt: [c('e')], explanation: [n0('circle')] }; }
    expect(Object.keys(told).sort()).toEqual(all.map((p) => p.id).sort());
    for (const p of all) {
      const t = told[p.id]!;
      expect(nums(p.prompt), `${p.id} prompt`).toEqual(t.prompt ?? []);
      expect((p.given ?? []).map(nums), `${p.id} given`).toEqual(t.given ?? []);
      expect((p.methods ?? []).flatMap((m) => m.steps).map(nums), `${p.id} steps`).toEqual(t.steps ?? []);
      expect(nums(p.hint ?? ''), `${p.id} hint`).toEqual(t.hint ?? []);
      expect(nums(p.slip), `${p.id} slip`).toEqual([]);
      expect(nums(p.explanation), `${p.id} explanation`).toEqual(t.explanation ?? []);
      // A label or an option may repeat a given, never an answer.
      const givens = Object.values(ref[p.id]!.input).map(String);
      for (const x of p.fields) for (const s of [x.label, ...(x.kind === 'choice' ? x.options : [])]) for (const n of nums(s)) expect(givens, `${p.id}.${x.id}: ${s}`).toContain(n);
    }
  });
  it('every phrase that states a result follows the reference: shapes, sides, and the chosen options', () => {
    const e = (id: string) => ref[id]!.expected, steps = (id: string) => byId(id).methods!.flatMap((m) => m.steps);
    expect(steps('M06-P011').at(-1)).toContain(`The path is ${PATH_NAME[e('M06-P011').shape as string]}.`);
    expect(byId('M06-P012').explanation).toContain(`Its path is ${PATH_NAME[e('M06-P012').shape as string]} `);
    expect(byId('M06-P013').given![1]).toContain(`Wanted path: ${PATH_NAME[e('M06-P013').shape as string]} `);
    expect(byId('M06-P014').given![1]).toContain(`Wanted path: ${PATH_NAME[e('M06-P014').shape as string]} `); expect(e('M06-P014').shape).toBe('circle');
    expect(byId('M06-P022').prompt).toContain(`must draw ${PATH_NAME[e('M06-P022').shape as string]} `);
    expect(e('M06-P014').toV).toBe(e('M06-P014').toH); expect(byId('M06-P014').explanation).toContain('at the middle of a bar');
    expect(byId('M06-P014').explanation).toContain((e('M06-P014').x as number) < 0 ? 'left of the crossing' : 'right of the crossing');
    for (const id of ['M06-P016', 'M06-P023', 'M06-P024']) expect(byId(id).explanation, id).toContain((e(id).X as number) < 0 ? 'left of the middle' : 'right of the middle');
    expect(byId('M06-P016').hint).toContain((e('M06-P016').X as number) < 0 ? 'is negative: the pin is left of the bearing' : 'is positive: the pin is right of the bearing');
    expect(e('M06-P017').half).toBe('same'); expect(e('M06-P017').turns).toBe('2'); expect(e('M06-P017').circle).toBe(ref['M06-P017']!.input.e);
    expect(steps('M06-P017').at(-1)).toBe('Half a turn of the shafts brings the centre back to the same point. It goes round twice in each full turn.');
    // The explanation of a practice problem or a question repeats the wording of every option it marks right, and the right
    // option is the reference's (the test above). So the sentence cannot say one thing while the key says another.
    let choices = 0;
    for (const p of all) if (p.kind !== 'worked') for (const x of p.fields) if (x.kind === 'choice') { choices++; expect(p.explanation, `${p.id}.${x.id}`).toContain(lower(printAnswer(x))); }
    expect(choices).toBe(7);
  });
  it('the right option does not sit in the same place from question to question', () => {
    // Every choice a learner answers (practice and assessment): the place of the right option, counted from 0.
    const places = all.filter((p) => p.kind !== 'worked').flatMap((p) => p.fields.filter((x) => x.kind === 'choice').map((x) => x.answer));
    expect(places).toHaveLength(7);
    const count = (place: number) => places.filter((x) => x === place).length, used = [...new Set(places)];
    for (const place of used) expect(count(place), `place ${place} of ${places.join(', ')}`).toBeLessThanOrEqual(places.length / 2);
    expect(used.length).toBeGreaterThanOrEqual(3);
    // Within the assessment alone, too, and never the same place three questions running.
    const asked = items.flatMap((p) => p.fields.filter((x) => x.kind === 'choice').map((x) => x.answer));
    for (const place of new Set(asked)) expect(asked.filter((x) => x === place).length).toBeLessThanOrEqual(asked.length / 2);
    for (let i = 2; i < asked.length; i++) expect(asked[i] === asked[i - 1] && asked[i] === asked[i - 2], asked.join(', ')).toBe(false);
  });
  it('states where an angle is measured from, and asks for the Oldham distances from the shafts, not for travel', () => {
    for (const p of all) {
      const c = ref[p.id]!.input, said = [p.prompt, ...(p.given ?? [])].join(' ');
      if (c.machine === 'yoke' && 'deg' in c) expect(said, p.id).toContain('measured anticlockwise from the line of travel (0° points right)');
      if (c.machine === 'oldham') { expect(said, p.id).not.toMatch(/\bslid\b|has moved/); if (p.fields.some((x) => x.id === 's')) { expect(said, p.id).toMatch(/[Hh]ow far (is )?the disc centre (is )?from each shaft along its slot/); expect(said, p.id).toContain('from the start position, where the input slot points straight at the output shaft'); } }
      if (c.machine === 'trammel' && 'deg' in c) expect(said, p.id).toMatch(/slider A is (right|left) of the crossing and slider B is (above|below) it/i);
    }
  });
  it('the first feedback on a missed question points at the mistake and does not hand over the method', () => {
    for (const p of items) {
      expect(p.hint, p.id).toBeUndefined();
      expect(p.slip, p.id).not.toMatch(/\d|=|[Hh]alve|twice|their sum|[Uu]se the/);
      for (const s of sentences(p.slip)) expect(s, p.id).toMatch(/^(Check|Compare|Think|Then think|Measure) /);
    }
  });
  it('the worked steps are short', () => {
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
    expect(recap.transfer[0]).toContain(`${ref['recap-transfer']!.input.width} mm wide and ${ref['recap-transfer']!.input.height} mm tall`);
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
  it('every case of the lesson, drawn or not, fits the drawing frame of the Experiment', () => {
    // The frame: guides 100 mm each way (so a bar of 100 mm at most), a slot that takes a crank of 38 mm, shafts 40 mm apart at most.
    let checked = 0;
    for (const [id, c] of Object.entries(ref)) {
      const e = c.expected as Record<string, number>; checked++;
      if (c.input.machine === 'trammel') { expect(e.toV! + e.toH!, id).toBeLessThanOrEqual(100); expect(e.bar!, id).toBeCloseTo(e.toV! + e.toH!, 9); }
      else if (c.input.machine === 'trammel-pair') expect(c.input.bar as number, id).toBeLessThanOrEqual(100);
      else if (c.input.machine === 'yoke') expect(e.crank!, id).toBeLessThanOrEqual(38);
      else if (c.input.machine === 'oldham') expect(c.input.e as number, id).toBeLessThanOrEqual(40);
      else throw new Error('unknown machine in ' + id);
    }
    expect(checked).toBe(Object.keys(cases).length);
  });
  it('every figure is one of the lesson cases, at its size and angle', () => {
    expect(Object.keys(figures)).toEqual(['trammel', 'yoke', 'oldham', 'M06-P011', 'M06-P013', 'M06-P015', 'M06-P017']);
    for (const [id, fig] of Object.entries(figures)) {
      const c = ref[id.startsWith('M06') ? id : 'figure-' + id]!, e = c.expected as Record<string, number>;
      if (fig.m === 'trammel') expect(fig.v).toEqual([e.toV, e.toH]);
      if (fig.m === 'yoke') expect(fig.v[0]).toBe(e.crank);
      if (fig.m === 'oldham') expect(fig.v[0]).toBe(e.circle);
      expect(fig.deg).toBe(c.input.deg);
      // A problem's figure shows what is given. Where the path is given and the trammel is asked for, only the path is drawn.
      expect(fig.show, id).toBe(!id.startsWith('M06') ? undefined : 'width' in c.input ? 'path' : 'machine');
    }
  });
  it('the figure of a worked example draws and reads out the givens only', () => {
    const draw = (id: string) => { const svg = renderToStaticMarkup(createElement(Stage, { ...figures[id]!, names: true })); return { svg, said: nums([/aria-label="([^"]*)"/.exec(svg)![1]!, ...[...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]!)].join(' ')) }; };
    const asked = (id: string, keys: string[]) => keys.map((k) => (ref[id]!.expected[k] as number).toFixed(0));
    const design = draw('M06-P013'); // given: the path. Asked: the two distances and the bar.
    expect(design.said).toEqual(['130', '70', '130', '70']);
    for (const n of asked('M06-P013', ['toV', 'toH', 'bar'])) expect(design.said).not.toContain(n);
    expect(design.svg).toContain('<ellipse'); expect(design.svg).not.toContain('var(--coupler)'); expect(design.svg).not.toContain('var(--accent)'); expect(design.svg).not.toMatch(/>[ABP]<\/text>/);
    const tram = draw('M06-P011'); // given: the bar and the two distances. Asked: the path.
    expect(tram.said).toEqual(['90', '32', '58']);
    expect(tram.svg).not.toContain('<ellipse'); expect(tram.svg).toMatch(/>P<\/text>/);
    const yk = draw('M06-P015'); // given: the crank. Asked: the stroke.
    expect(yk.said).toEqual(['36']); expect(yk.svg).not.toContain('Stroke'); expect(yk.svg).not.toContain('var(--success)');
    const old = draw('M06-P017'); // given: the offset. Asked: the circle (its dashed drawing and its sentence are left off).
    expect(old.said).toEqual(['18']); expect(old.svg).not.toContain('Dashed circle'); expect(old.svg).not.toContain('var(--success)'); expect(old.svg).not.toMatch(/circles \d+ mm across/);
    expect(figureNotes.path).toContain('The trammel is left off'); expect(figureNotes.machine).toContain('The answers are left off');
  });
  it('a path-only figure can be asked for the trammel alone: the type refuses it for the other machines, and so does the drawing', () => {
    for (const m of ['yoke', 'oldham'] as const) {
      // @ts-expect-error show "path" is not in the type for the yoke or the Oldham coupling
      const props: Parameters<typeof Stage>[0] = { m, v: [30, 0], deg: 20, show: 'path' };
      expect(() => renderToStaticMarkup(createElement(Stage, props)), m).toThrow('show "path" exists only for the trammel');
    }
    for (const fig of Object.values(figures)) if (fig.show === 'path') expect(fig.m).toBe('trammel');
  });
  it('the Experiment still draws everything: the path, the sizes and no letters', () => {
    const plain = (m: 'trammel' | 'yoke' | 'oldham', i: number) => renderToStaticMarkup(createElement(Stage, { m, v: settings[m][i]!.v, deg: 60 }));
    const t = plain('trammel', 0), y = plain('yoke', 1), o = plain('oldham', 1);
    expect(t).toContain('aria-label="Elliptical trammel: bar 90 mm between a slider on a horizontal guide and a slider on a vertical guide; the dot is 30 mm from one end and 60 mm from the other."');
    expect(t).toContain('<ellipse cx="0" cy="0" rx="60" ry="30"'); expect(t).toContain('var(--coupler)'); expect(t).not.toMatch(/>[ABP]<\/text>/); expect(t).not.toContain('Path:');
    expect(y).toContain('Stroke 50 mm.'); expect(y).toContain('>Stroke 50 mm</text>');
    expect(o).toContain('The disc centre circles 20 mm across.'); expect(o).toContain('>Dashed circle 20 mm across</text>');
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
  it('counts four parts and two sliding joints for each machine, and names the small fourth part of the Scotch yoke', () => {
    expect(shared.text).toContain('four parts'); expect(shared.rows.map((r) => r[0])).toEqual(['Elliptical trammel', 'Scotch yoke', 'Oldham coupling']);
    expect(shared.parts.map((r) => r[0])).toEqual(shared.rows.map((r) => r[0]));
    for (const r of shared.parts) expect(r[1].replace(/\.$/, '').split(/, | and /), r[0]).toHaveLength(4);
    for (const r of shared.rows) { expect(r).toHaveLength(3); expect(sentences(r[1]), r[0]).toHaveLength(2); }
    expect(shared.parts[1]![1]).toContain('the sliding piece on the crank pin'); expect(shared.rows[1]![1]).toContain('The sliding piece along the slot'); expect(shared.yokePiece).toContain('fourth part');
    expect(concepts[1]!.body[0]).toContain('The sliding piece on its pin Q');
  });
  it('the Recap leads to a section that the next topic serves by name', () => {
    const [, id, section] = /^\/lab\/(M\d\d)\/(\w+)$/.exec(recap.next.to) ?? [];
    expect(id).toBe('M07'); expect(metadata.sections).toContain(section);
    const folder = readdirSync('topics').find((d) => d.startsWith('M07-'));
    expect(folder, 'the folder of M07').toBeDefined();
    const lab = readFileSync(`topics/${folder}/Lab.tsx`, 'utf8');
    // The sections M07's Lab.tsx serves by name, each with the element it renders: "section === 'x' ? <Element".
    const served = Object.fromEntries([...lab.matchAll(/section === '(\w+)'\s*\?\s*<(\w+)/g)].map((m) => [m[1]!, m[2]!]));
    // If M07 stops choosing its sections this way the list is empty and this fails: read its Lab.tsx and rewrite the check, do not loosen it.
    expect(Object.keys(served).length, 'sections that M07 Lab.tsx serves by name').toBeGreaterThan(0);
    expect(Object.keys(served), 'the Recap link must point at a section M07 serves by name').toContain(section);
    expect(served[section!], 'that section renders a component of its own, not a notice').toMatch(/^[A-Z]/);
    if (section !== 'intro') expect(recap.next.label).toContain(section);
  });
  it('the style rules that lean on the shared page still have something to hold on to', () => {
    const css = readFileSync(new URL('../reading.css', import.meta.url), 'utf8'), page = readFileSync('src/shared/learning/Learning.tsx', 'utf8');
    expect(css).toContain('.double-lesson [data-testid="lrn-parts"]{display:none}'); expect(page).toContain('data-testid="lrn-parts"');
    expect(css).toMatch(/\.double-lesson \.lrn-option input\[type=radio\]\{[^}]*width:44px;height:44px/); expect(page).toContain('className="lrn-option"><input type="radio"');
    expect(readFileSync(new URL('../Lab.tsx', import.meta.url), 'utf8')).toContain('className="double-lesson"');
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
