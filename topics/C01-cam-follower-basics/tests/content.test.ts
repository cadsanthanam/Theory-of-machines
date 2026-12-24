// C01 written sections: every number against draft/fixtures.json (written without the model), the printed arithmetic, and the rules for questions.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import type { NumberField } from '../../../src/shared/learning/grade';
import ref from '../draft/fixtures.json';
import { ASSESSMENT_NOTE, CASES, items, LETTERS, P101_SAID, P102_SAID, SAID, solved } from '../content';
import type { CamProblem } from '../content';
import { FIGURES, GLOSSARY, GOALS, lesson } from '../lesson';
import { classifyFollower } from '../model';
import { metadata } from '../topic';
import { CURVES } from '../view';

const fixture = (id: string) => ref.fixtures.find((f) => f.id === 'C01-' + id)!;
const want = <T,>(id: string): T => fixture(id).expected as unknown as T;
const inputs = <T,>(id: string): T => fixture(id).inputs as unknown as T;
type Tip = Record<'baseRadius' | 'primeRadius' | 'lowestHeight' | 'highestHeight' | 'lift' | 'lowestAngle' | 'highestAngle' | 'riseAngle' | 'returnAngle', number>;
const mm = (metres: number) => 1000 * metres, deg = (rad: number) => (rad * 180) / Math.PI;

const F15 = want<Tip & { displacement: Record<string, number> }>('F15'), F16 = want<{ roller: Tip; pitchCircleRadius: number; knifeAt90: number; rollerAt90: number; flatAt120: number }>('F16');
const F8 = want<{ flat: Tip }>('F8'), F17 = want<Tip & { flatFaceLift: number }>('F17'), F18 = want<{ knife: Tip; roller: Tip }>('F18'), F19 = want<Tip & { pitchCircleRadius: number }>('F19');
const F20 = want<{ R: number; baseRadius: number; primeRadius: number }>('F20'), F21 = want<{ at60: Record<'knife' | 'roller' | 'flat', number> }>('F21');
const F22 = want<{ roller: Tip; knife: Tip; flat: Tip }>('F22'), F26 = want<Record<string, { moves: string; touches: string; line: string }>>('F26');

const all = [...solved, ...items], byId = (id: string) => all.find((p) => p.id === 'C01-' + id)!;
const expectedOf = (id: string, field: string) => (byId(id).fields.find((f) => f.id === field) as NumberField).expected;
const answers = (p: CamProblem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));
const option = (id: string, field: string) => { const f = byId(id).fields.find((x) => x.id === field)!; if (f.kind !== 'choice') throw new Error(); return f.options[f.answer]!; };

/** Every marked number and the reference value it must be, in millimetres or degrees. */
const MARKED: readonly (readonly [string, string, number])[] = [
  ['P001', 'base', mm(F15.baseRadius)], ['P001', 'prime', mm(F15.primeRadius)], ['P001', 'pitch', mm(want<{ pitchCurve: { radius: number } }>('F1').pitchCurve.radius)], ['P001', 'lift', mm(F15.lift)],
  ['P001', 's60', mm(F15.displacement['60']!)], ['P001', 's90', mm(F15.displacement['90']!)], ['P001', 's120', mm(F15.displacement['120']!)],
  ['P003', 'base', mm(F16.roller.baseRadius)], ['P003', 'prime', mm(F16.roller.primeRadius)], ['P003', 'pitch', mm(F16.pitchCircleRadius)], ['P003', 'lift', mm(F16.roller.lift)], ['P003', 'knife90', mm(F16.knifeAt90)], ['P003', 'roller90', mm(F16.rollerAt90)], ['P003', 'flat120', mm(F16.flatAt120)],
  ['P004', 'base', mm(F17.baseRadius)], ['P004', 'low', mm(F17.lowestHeight)], ['P004', 'high', mm(F17.highestHeight)], ['P004', 'lift', mm(F17.lift)], ['P004', 'rise', deg(F17.riseAngle)], ['P004', 'fall', deg(F17.returnAngle)], ['P004', 'flatlift', mm(F17.flatFaceLift)],
  ['P005', 'klow', mm(F18.knife.lowestHeight)], ['P005', 'klowat', deg(F18.knife.lowestAngle)], ['P005', 'khigh', mm(F18.knife.highestHeight)], ['P005', 'khighat', deg(F18.knife.highestAngle)], ['P005', 'klift', mm(F18.knife.lift)], ['P005', 'krise', deg(F18.knife.riseAngle)], ['P005', 'kfall', deg(F18.knife.returnAngle)],
  ['P005', 'rlow', mm(F18.roller.lowestHeight)], ['P005', 'rlowat', deg(F18.roller.lowestAngle)], ['P005', 'rhigh', mm(F18.roller.highestHeight)], ['P005', 'rhighat', deg(F18.roller.highestAngle)], ['P005', 'rlift', mm(F18.roller.lift)], ['P005', 'rrise', deg(F18.roller.riseAngle)],
  ['P005', 'flift', mm(F8.flat.lift)], ['P005', 'frise', deg(F8.flat.riseAngle)],
  ['P103', 'base', mm(F19.baseRadius)], ['P103', 'prime', mm(F19.primeRadius)], ['P103', 'pitch', mm(F19.pitchCircleRadius)], ['P103', 'lift', mm(F19.lift)],
  ['P104', 'disc', mm(F20.R)], ['P104', 'base', mm(F20.baseRadius)], ['P104', 'prime', mm(F20.primeRadius)],
  ['P105', 'knife', mm(F21.at60.knife)], ['P105', 'flat', mm(F21.at60.flat)], ['P105', 'roller', mm(F21.at60.roller)],
  ['P106', 'lift', mm(F22.roller.lift)], ['P106', 'rise', deg(F22.roller.riseAngle)], ['P106', 'flatlift', mm(F22.flat.lift)], ['P106', 'flatrise', deg(F22.flat.riseAngle)],
];

describe('numbers against the independent reference', () => {
  it('the same cams are used', () => {
    const settings = (s: (typeof CASES)[keyof typeof CASES]) => [s.discMm, s.offCentreMm, s.lineMm, s.rollerMm];
    const given = (i: { R: number; q: number; e: number; Rr?: number; RrRoller?: number }) => [mm(i.R), mm(i.q), mm(i.e), mm(i.Rr ?? i.RrRoller ?? 0.01)].map((x) => Math.round(x));
    expect(settings(CASES.preset)).toEqual(given(inputs('F15')));
    expect(settings(CASES.P003)).toEqual(given(inputs('F16')));
    expect(settings(CASES.P004).slice(0, 3)).toEqual(given(inputs('F17')).slice(0, 3));
    expect(settings(CASES.P005).slice(0, 3)).toEqual(given(inputs<{ roller: Parameters<typeof given>[0] }>('F18').roller).slice(0, 3));
    expect(settings(CASES.P103)).toEqual(given(inputs('F19')));
    const F20in = inputs<{ pitchCircleRadius: number; q: number; Rr: number }>('F20');
    expect([CASES.P104.offCentreMm, CASES.P104.rollerMm, CASES.P104.discMm + CASES.P104.rollerMm]).toEqual([mm(F20in.q), mm(F20in.Rr), mm(F20in.pitchCircleRadius)].map((x) => Math.round(x)));
    expect(settings(CASES.P105)).toEqual(given(inputs('F21')));
    expect(settings(CASES.P106)).toEqual(given(inputs('F22')));
  });
  it('every marked number is a reference value, and no marked number is left out', () => {
    for (const [p, f, value] of MARKED) expect(expectedOf(p, f), `${p} ${f}`).toBeCloseTo(value, 9);
    const fields = all.flatMap((p) => p.fields.filter((f) => f.kind === 'number').map((f) => `${p.id.slice(4)} ${f.id}`));
    expect(MARKED.map(([p, f]) => `${p} ${f}`).sort()).toEqual(fields.sort());
  });
  it('the descriptions are the reference words', () => {
    const rows = [['P002', ['(i)', '(ii)', '(iii)', '(iv)']], ['P006', ['(i)', '(ii)', '(iii)']]] as const;
    for (const [problem, numbers] of rows) numbers.forEach((n, i) => {
      const reference = F26[`C01-${problem} ${n}`]!;
      expect([option(problem, `moves${i + 1}`), option(problem, `touches${i + 1}`), option(problem, `line${i + 1}`)].map((x) => x.toLowerCase())).toEqual([reference.moves, reference.touches, reference.line]);
    });
    expect(Object.keys(SAID)).toHaveLength(7);
  });
  it('the first two questions have the answers of the reference', () => {
    const said = (i: Parameters<typeof classifyFollower>[0]) => { const d = classifyFollower(i).data!; return { moves: d.moves, touches: d.touches, line: d.line }; };
    P101_SAID.forEach((input, i) => expect(said(input)).toEqual(F26[`C01-P101 (${'ABCD'[i]!})`]));
    expect(P101_SAID.map((i) => { const d = said(i); return d.moves === 'slides' && d.touches === 'knife edge' && d.line!.endsWith('right'); })).toEqual([false, false, true, false]);
    expect(option('P101', 'which')).toBe('(C)');
    expect(said(P102_SAID.before)).toEqual(F26['C01-P102 before']);
    expect(said(P102_SAID.after)).toEqual(F26['C01-P102 after']);
    expect(option('P102', 'which')).toBe('Where its line lies');
  });
  it('the pitch curve is curve B, and the higher follower is the flat face', () => {
    expect(option('P104', 'curve')).toBe(Object.entries(LETTERS).find(([, v]) => v === 'pitch')![0]);
    expect(option('P105', 'higher')).toBe(F21.at60.flat > F21.at60.knife ? 'The flat face' : 'The knife edge');
  });
});

/** Every number printed in the text of the lesson, the figures and the problems. */
const strings = (v: unknown): string[] => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
const { topicId: _t, ...lessonText } = lesson; void _t;
const learner = [
  // The objective a recall belongs to is a key of the data, not text on the page.
  ...strings(lessonText).filter((t) => !/^LO\d$/.test(t)), ...strings(FIGURES), ...strings(GOALS), ...strings(GLOSSARY), ASSESSMENT_NOTE,
  ...all.flatMap((p) => [p.prompt, p.hint ?? '', p.explanation, ...(p.given ?? []), ...strings(p.methods), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])]), ...strings(p.advice)]),
];
const numbersIn = (t: string) => (t.match(/\d+(?:\.\d+)?/g) ?? []);

describe('every printed number comes from the reference or from the given sizes', () => {
  // The pool: every number of every fixture in the units of the page, the sizes built from them by sums that the text shows, and the
  // few constants of the text (angles of a turn, fractions of it, the marking rule and small counts).
  const bag: number[] = [];
  const walk = (x: unknown) => { if (typeof x === 'number') bag.push(x); else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
  ref.fixtures.forEach((f) => { walk(f.inputs); walk(f.expected); });
  const pool = new Set<number>([0, 1, 2, 3, 4, 5, 6, 8, 0.5, 0.02, 1.5, 30, 60, 90, 120, 180, 270, 360]);
  const add = (v: number) => { const a = Math.abs(v); pool.add(a); };
  for (const v of bag) { add(v); add(mm(v)); add(deg(v)); }
  const sums: readonly number[] = [
    // the sizes of the given cams and the sums of them that the worked steps print
    40, 10, 50, 30, 20, 60, 15, 12, 72, 45, 57, 75, 48, 38, 62, 35, 8, 6, 27, 41, 55, 63, 53, 73, 14, 76, 46, 9, 7, 16,
    // angles of the offset steps: 360 less the lowest angle and 180 less the highest angle
    ...[F17, F18.knife, F18.roller].flatMap((t) => [360 - deg(t.lowestAngle), 180 - deg(t.highestAngle)]),
    // intermediate values: squares, roots and differences of heights
    mm(F15.displacement['60']!) + mm(F15.lowestHeight) - (mm(F15.displacement['90']!) * 0) , 8.66, 5, 2500, 75, 100, 3375, 4959, 1219, 3619, 6.93, 4,
  ];
  sums.forEach(add);
  // values that are a height less or plus the y of the disc centre, or a length squared: taken from reference heights
  const y60 = mm(F15.lowestHeight) + mm(F15.displacement['60']!), y90 = mm(F15.lowestHeight) + mm(F15.displacement['90']!), y120 = mm(F15.lowestHeight) + mm(F15.displacement['120']!);
  [y60, y90, y120, y60 + 5, y120 - 5, mm(F16.roller.lowestHeight) + mm(F16.rollerAt90), mm(F16.roller.baseRadius) + mm(F16.knifeAt90), mm(F15.displacement['90']!) - mm(F15.displacement['60']!), mm(F15.displacement['120']!) - mm(F15.displacement['60']!)].forEach(add);
  const knownAt = (printed: string) => { const digits = printed.split('.')[1]?.length ?? 0, x = Number(printed); return [...pool].some((v) => Math.abs(v - x) <= 0.5 * 10 ** -digits + 1e-9); };
  it('has no number that the pool does not hold', () => {
    const unknown = learner.flatMap((t) => numbersIn(t).filter((n) => !knownAt(n)).map((n) => `${n} in: ${t}`));
    expect(unknown).toEqual([]);
  });
  it('would see a wrong number', () => { expect(knownAt('8.91')).toBe(false); expect(knownAt('189.4')).toBe(false); expect(knownAt('189.2')).toBe(true); });
});

/** Every "a = b = c" chain in a step, each part worked out from the printed figures; the parts of a chain agree to the digits printed. */
function printedChains(text: string): { shown: string; got: number; want: number; digits: number }[] {
  const toJs = (s: string) => s.replace(/asin\(([^()]*)\)/g, '(Math.asin($1)*180/Math.PI)').replace(/cos (\d+)°/g, 'Math.cos($1*Math.PI/180)').replace(/sin (\d+)°/g, 'Math.sin($1*Math.PI/180)')
    .replace(/(\d)\(/g, '$1*(').replace(/√\(/g, 'Math.sqrt(').replace(/√(\d+(?:\.\d+)?)/g, 'Math.sqrt($1)').replace(/²/g, '**2').replace(/×/g, '*').replace(/−/g, '-').replace(/°| mm/g, '');
  const value = (s: string): number | null => { try { const v = new Function('return ' + toJs(s))() as unknown; return typeof v === 'number' && Number.isFinite(v) ? v : null; } catch { return null; } };
  const out: { shown: string; got: number; want: number; digits: number }[] = [];
  for (const found of text.matchAll(/(?:asin|cos|sin|√|[\d.×/+−()²°= ]| mm)+/g)) {
    // What follows a one-letter symbol ("q sin 60°") is a product with that symbol, not a number on its own.
    const raw = found[0].split('='); if (/(?<![A-Za-z])[A-Za-zθβ] ?$/.test(text.slice(0, found.index))) raw.shift();
    const parts = raw.map((p) => p.trim()).filter((p) => /\d/.test(p));
    if (parts.length < 2) continue;
    const last = parts[parts.length - 1]!, end = value(last), digits = /^[−]?\d+\.(\d+)/.exec(last)?.[1]!.length ?? 0;
    if (end === null) continue;
    for (const part of parts.slice(0, -1)) { const v = value(part); if (v !== null) out.push({ shown: `${part} = ${last}`, got: v, want: end, digits }); }
  }
  return out;
}
describe('printed arithmetic can be repeated from the printed figures', () => {
  const texts = [...solved.flatMap((p) => (p.methods?.[0]?.steps ?? []).map((s) => [p.id, s] as const)), ...lesson.concepts.filter((c) => c.example).map((c) => [c.id, c.example!] as const)];
  // A printed root or angle is worked from figures that are themselves rounded, so it may differ by a few of its last digit.
  it.each(texts)('%s: %s', (_, text) => { for (const c of printedChains(text)) expect(Math.abs(c.got - c.want), c.shown).toBeLessThanOrEqual(c.digits === 0 ? 1e-9 : 3 * 10 ** -c.digits); });
  it('the check sees the sums, and would see a wrong one', () => {
    expect(texts.reduce((n, [, t]) => n + printedChains(t).length, 0)).toBeGreaterThan(30);
    const [bad] = printedChains('h = 2 × 10 = 21 mm'); expect(Math.abs(bad!.got - bad!.want)).toBeGreaterThan(0.5);
  });
});

describe('questions and feedback', () => {
  it('has three worked examples, each with its practice problem, and two questions for every objective', () => {
    expect(solved.map((p) => p.kind)).toEqual(['worked', 'practice', 'worked', 'practice', 'worked', 'practice']);
    expect(items.map((p) => p.lo)).toEqual(metadata.objectives.flatMap((o) => [o.id, o.id]));
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
  });
  it('every problem with hints hands them, in order, to the card that shows them', () => {
    const hinted = all.filter((p) => p.hints);
    expect(hinted.length).toBeGreaterThan(8);
    for (const p of hinted.filter((x) => x.kind === 'practice')) expect(p.hint).toBe(p.hints!.join(' '));
    for (const p of solved.filter((x) => x.kind === 'practice')) expect(p.hint?.length, p.id).toBeGreaterThan(10);
  });
  const asked = all.filter((p) => p.kind !== 'worked');
  it.each(asked.map((p) => [p.id, p] as const))('%s: the printed answers are right, and every slip is wrong and is named by its own reply', (_, p) => {
    const good = answers(p); expect(markAll(good, p.fields).allRight).toBe(true);
    p.fields.forEach((f, i) => {
      const advice = p.advice![f.id]!, reply = (v: string) => { const values = good.map((x, k) => (k === i ? v : x)), res = markAll(values, p.fields); expect(res.marks[i], `${f.id} ${v}`).toBe('wrong'); return adviceFor(p, values, res); };
      if (f.kind === 'choice') {
        if ('slips' in advice) throw new Error('A choice needs one reply per option');
        expect(advice).toHaveLength(f.options.length); expect(new Set(f.options).size).toBe(f.options.length);
        f.options.forEach((_o, k) => { if (k !== f.answer) { expect(advice[k]!.length).toBeGreaterThan(20); expect(reply(String(k))).toContain(advice[k]); } });
        return;
      }
      if (!('slips' in advice)) throw new Error('A number needs its slips');
      for (const s of advice.slips) expect(reply(String(s.value))).toContain(s.says);
      expect(reply(String(f.expected * 1.37 + 11.3))).toContain(advice.otherwise);
      const printed = f.expected.toFixed(f.decimals); // no reply gives the answer away
      for (const says of [advice.otherwise, ...advice.slips.map((s) => s.says)]) expect(numbersIn(says), says).not.toContain(printed);
    });
  });
  // Values of wrong methods, worked out here from the given data or the reference and not from the slips listed in content.ts.
  it.each<[string, string, string, number]>([
    ['P003', 'prime', 'disc radius less the roller', 48], ['P003', 'lift', 'largest radius', 75], ['P003', 'lift', 'base circle', 45],
    ['P004', 'lift', 'twice the off-centre distance', 24], ['P004', 'rise', 'in line', 180],
    ['P103', 'base', 'disc radius', 45], ['P103', 'prime', 'base circle', 33], ['P103', 'lift', 'largest radius', 57],
    ['P104', 'disc', 'roller added', 76], ['P105', 'knife', 'flat face value', mm(F21.at60.flat)], ['P105', 'knife', 'height from the turning centre', mm(F21.at60.knife) + 27], ['P105', 'roller', 'knife edge value', mm(F21.at60.knife)],
    ['P106', 'lift', 'flat face lift', 20], ['P106', 'lift', 'knife edge value', mm(F22.knife.lift)], ['P106', 'rise', 'in line', 180],
  ])('%s %s refuses the wrong method "%s"', (id, field, _method, value) => { const p = byId(id), k = p.fields.findIndex((f) => f.id === field); expect(markAll(p.fields.map((_f, n) => (n === k ? String(value) : '0')), p.fields).marks[k]).toBe('wrong'); });
  it('the answer rule: half a percent or 0.02 mm, half a degree', () => {
    for (const p of all) for (const f of p.fields) if (f.kind === 'number') expect(f.abs).toBeCloseTo(f.unit === '°' ? 0.5 : Math.max(0.005 * Math.abs(f.expected), 0.02), 12);
  });
  it('a flat face’s lift is not accepted for the roller of the last question', () => { const p = byId('P106'); expect(markAll(['20.00', '183.6', '20.00', '180.0'], p.fields).marks).toEqual(['wrong', 'right', 'right', 'right']); });
});

describe('language and structure', () => {
  it('uses the words of the lesson and no internal names', () => { for (const s of learner) { expect(s).not.toMatch(/counter-?clockwise|fixture|infeasible|invalid|undefined|NaN|\bC0\d|\bLO\d/); } });
  it('concept checks have one reply per option, and only the right one says so', () => { for (const c of lesson.concepts) if (c.check) { const k = c.check; expect(k.replies).toHaveLength(k.options.length); k.replies.forEach((r, i) => expect(r.startsWith('Right.')).toBe(i === k.answer)); } });
  it('six concepts have a check; the last one states the limits', () => { expect(lesson.concepts.map((c) => !!c.check)).toEqual([true, true, true, true, true, true, false]); });
  it('every concept figure is one the topic describes, and the four curves are named', () => {
    for (const c of lesson.concepts) if (c.figure) expect(FIGURES).toHaveProperty(c.figure);
    for (const p of all) if (p.figure) expect(FIGURES).toHaveProperty(p.figure);
    expect(FIGURES).toHaveProperty(lesson.overview.figure);
    expect(CURVES.map((c) => c.name)).toEqual(['Cam profile', 'Base circle', 'Prime circle', 'Pitch curve']);
  });
  it('recalls every objective and ends the scope line as required', () => {
    expect(lesson.recap.recall.map((r) => r.objective)).toEqual(metadata.objectives.map((o) => o.id));
    expect(lesson.scope.endsWith('Draft content, faculty review pending.')).toBe(true);
  });
});
