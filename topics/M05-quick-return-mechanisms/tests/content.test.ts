import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import stored from './content-reference.json';
import { EXPERIMENT, example, items, learningMap, solved } from '../content';
import { concepts, mistakes, overview, recap, symbols, think } from '../lesson';
import { metadata } from '../topic';
import { markAll, markField } from '../../../src/shared/learning/grade';
import { sentences, words } from '../../../src/shared/learning/authoring';
import type { Problem } from '../../../src/shared/learning/types';

// The right-hand sides come from tests/content-reference.json, written by tests/content-reference.mjs: plain joint geometry, the reversal
// angles found by bisection, no closed form and no import of the production model. The left-hand sides are what the learner is marked against.
const REF = stored.cases as unknown as Record<string, Record<string, unknown>>;
const ref = (id: string, key: string): number => { const v = REF[id]?.[key]; if (typeof v !== 'number') throw new Error(`no reference number ${id}/${key}`); return v; };
const given = (id: string) => REF[id]!.given as Record<string, number>;
const all: readonly Problem[] = [...solved, ...items];
const byId = (id: string) => { const p = all.find((x) => x.id === id); if (!p) throw new Error('no problem ' + id); return p; };
const field = (p: Problem, id: string) => { const f = p.fields.find((x) => x.id === id); if (!f) throw new Error(`${p.id} has no field ${id}`); return f; };
const num = (p: Problem, id: string) => { const f = field(p, id); if (f.kind !== 'number') throw new Error('not a number'); return f.expected; };
const picked = (p: Problem, id: string) => { const f = field(p, id); if (f.kind !== 'choice') throw new Error('not a choice'); return f.options[f.answer]; };
// Tolerances of the topic SSOT section 2A, in the units the learner sees: angles 1e-9 rad, times 1e-10 s, ratio 1e-10, lengths 1e-10 m, each plus 1e-8 relative.
const ATOL = { degrees: (1e-9 * 180) / Math.PI, s: 1e-10, ratio: 1e-10, mm: 1e-7 } as const;
const near = (actual: number, expected: number, atol: number, what: string) => expect(Math.abs(actual - expected), `${what}: ${actual} against ${expected}`).toBeLessThanOrEqual(atol + 1e-8 * Math.abs(expected));
const text = (v: number, digits: number) => String(Number(v.toFixed(digits)));
const printed = (p: Problem) => p.fields.map((f) => (f.kind === 'number' ? f.expected.toFixed(f.decimals) : String(f.answer)));

describe('M05 independent reference', () => {
  const script = fileURLToPath(new URL('./content-reference.mjs', import.meta.url));
  it('the stored reference is what the script computes now', () => {
    expect(execFileSync(process.execPath, [script, '--check'], { encoding: 'utf8' })).toContain('10 cases match');
  });
  it('the script imports nothing but Node built-ins, so it cannot use the production model', () => {
    const imports = [...readFileSync(script, 'utf8').matchAll(/^\s*import\s[^'"]*['"]([^'"]+)['"]/gm)].map((m) => m[1]!);
    expect(imports.length).toBeGreaterThan(0);
    for (const from of imports) expect(from.startsWith('node:'), from).toBe(true);
  });
});

describe('M05 solved problems and questions against the independent reference', () => {
  it('has two worked examples with their practice problems, then six questions', () => {
    expect(solved.map((p) => [p.id, p.kind])).toEqual([['M05-P011', 'worked'], ['M05-P012', 'practice'], ['M05-P013', 'worked'], ['M05-P014', 'practice']]);
    expect(items.map((p) => p.id)).toEqual(['M05-P015', 'M05-P016', 'M05-P017', 'M05-P018', 'M05-P019', 'M05-P020']);
    expect(items.every((p) => p.kind === 'item')).toBe(true);
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
    expect(Object.keys(REF).sort()).toEqual(all.map((p) => p.id).sort());
  });
  for (const id of ['M05-P011', 'M05-P012', 'M05-P018']) {
    it(`${id}: angles, times, time ratio and stroke from the given lengths and speed`, () => {
      const p = byId(id);
      near(num(p, 'cut'), ref(id, 'cutAngleDeg'), ATOL.degrees, 'cutting angle'); near(num(p, 'back'), ref(id, 'returnAngleDeg'), ATOL.degrees, 'return angle');
      near(num(p, 'cutTime'), ref(id, 'cutTimeS'), ATOL.s, 'cutting time'); near(num(p, 'backTime'), ref(id, 'returnTimeS'), ATOL.s, 'return time');
      near(num(p, 'ratio'), ref(id, 'ratio'), ATOL.ratio, 'time ratio'); near(num(p, 'stroke'), ref(id, 'strokeMm'), ATOL.mm, 'stroke');
      // The learner reads the same lengths and speed that the reference used.
      const g = given(id), lines = p.given!.join(' | ');
      for (const part of [`O and C: ${g.d} mm`, `Crank radius: ${g.r} mm`, `rod pin P: ${g.L} mm`, `Rod length: ${g.rod} mm`, `Crank speed: ${g.rpm} rev/min`]) expect(lines).toContain(part);
      expect(REF[id]!.midCutMovesLeft).toBe(true);
    });
  }
  for (const id of ['M05-P013', 'M05-P014', 'M05-P020']) {
    it(`${id}: crank radius for the wanted time ratio, then stroke and times`, () => {
      const p = byId(id), g = given(id);
      near(ref(id, 'ratio'), g.Q!, 1e-9, 'reference ratio against the wanted ratio');
      near(num(p, 'alpha'), ref(id, 'alphaDeg'), 1e-7, 'alpha'); near(num(p, 'radius'), ref(id, 'crankRadiusMm'), 1e-7, 'crank radius');
      near(num(p, 'stroke'), ref(id, 'strokeMm'), 1e-7, 'stroke'); near(num(p, 'cutTime'), ref(id, 'cutTimeS'), 1e-9, 'cutting time'); near(num(p, 'backTime'), ref(id, 'returnTimeS'), 1e-9, 'return time');
      const lines = p.given!.join(' | ');
      for (const part of [`Time ratio wanted: ${g.Q}`, `O and C: ${g.d} mm`, `rod pin P: ${g.L} mm`, `Rod length: ${g.rod} mm`, `Crank speed: ${g.rpm} rev/min`]) expect(lines).toContain(part);
      expect(p.prompt).toContain(`${g.Q} times as long cutting as returning`);
    });
  }
  it('M05-P016: a given cutting angle and speed give the return angle, both times and the ratio', () => {
    const id = 'M05-P016', p = byId(id), g = given(id);
    near(num(p, 'back'), ref(id, 'returnAngleDeg'), 1e-7, 'return angle'); near(num(p, 'cutTime'), ref(id, 'cutTimeS'), 1e-9, 'cutting time');
    near(num(p, 'backTime'), ref(id, 'returnTimeS'), 1e-9, 'return time'); near(num(p, 'ratio'), ref(id, 'ratio'), 1e-9, 'time ratio');
    expect(p.prompt).toContain(`${g.cutAngleDeg}°`); expect(p.given!.join(' | ')).toContain(`${g.rpm} rev/min`);
  });
  it('the keys of the three choice questions follow from the reference, not from the content file', () => {
    // P015: the two times are given. The crank angles are the shares of one turn, and a shaper built for that ratio travels equally far both ways.
    const share = byId('M05-P015'), g15 = given('M05-P015');
    near(ref('M05-P015', 'builtCutAngleDeg'), ref('M05-P015', 'cutAngleDeg'), 1e-7, 'cutting angle of the built shaper'); near(ref('M05-P015', 'builtReturnAngleDeg'), ref('M05-P015', 'returnAngleDeg'), 1e-7, 'return angle of the built shaper');
    near(ref('M05-P015', 'cutPathMm'), ref('M05-P015', 'returnPathMm'), 1e-7, 'distance on the cut against distance on the return');
    expect(picked(share, 'share')).toBe(`${text(ref('M05-P015', 'cutAngleDeg'), 0)}° during the cut and ${text(ref('M05-P015', 'returnAngleDeg'), 0)}° during the return.`);
    // Every option is the same kind of answer, a pair of angles, so the form of an option gives nothing away.
    for (const option of (field(share, 'share') as { options: readonly string[] }).options) expect(option).toMatch(/^\d+° during the cut and \d+° during the return\.$/);
    expect(share.prompt).toContain(`the cut takes ${g15.cutTimeS} s and the return takes ${g15.returnTimeS} s`);
    // P017: the same shaper at a higher speed. Both times scale with the time for one turn; the ratio does not move.
    const faster = byId('M05-P017'), g17 = given('M05-P017');
    near(ref('M05-P017', 'cutTimeBeforeS'), g17.cutTimeBeforeS!, 1e-9, 'cutting time before'); near(ref('M05-P017', 'returnTimeBeforeS'), g17.returnTimeBeforeS!, 1e-9, 'return time before');
    near(ref('M05-P017', 'ratioAfter'), ref('M05-P017', 'ratioBefore'), 1e-9, 'ratio after against before');
    expect(picked(faster, 'faster')).toBe(`The cut takes ${text(ref('M05-P017', 'cutTimeAfterS'), 2)} s and the time ratio is ${text(ref('M05-P017', 'ratioAfter'), 2)}.`);
    for (const part of [`At ${g17.rpmBefore} rev/min`, `cut of a shaper takes ${g17.cutTimeBeforeS} s`, `return takes ${g17.returnTimeBeforeS} s`, `raised to ${g17.rpmAfter} rev/min`]) expect(faster.prompt).toContain(part);
    // P019: two shapers with the same r / d and the same lever length have the same time ratio and the same stroke.
    const compare = byId('M05-P019'), pair = REF['M05-P019']!.given as unknown as Record<'A' | 'B', Record<string, number>>;
    near(ref('M05-P019', 'ratioB'), ref('M05-P019', 'ratioA'), 1e-9, 'time ratio of B against A'); near(ref('M05-P019', 'strokeBMm'), ref('M05-P019', 'strokeAMm'), 1e-7, 'stroke of B against A');
    expect(pair.B.r).toBeGreaterThan(pair.A.r!); expect(pair.B.L).toBe(pair.A.L);
    expect(picked(compare, 'compare')).toBe('The time ratios are the same and the strokes are the same.');
    for (const part of [`Shaper A has its fixed pivots ${pair.A.d} mm apart and a crank radius of ${pair.A.r} mm`, `Shaper B has its fixed pivots ${pair.B.d} mm apart and a crank radius of ${pair.B.r} mm`, `Both levers are ${pair.A.L} mm long`]) expect(compare.prompt).toContain(part);
  });
  it('the three choice questions are new cases: none repeats the reading text, and the right option is not always in the same place', () => {
    const choices = items.flatMap((p) => p.fields.flatMap((f) => (f.kind === 'choice' ? [{ p, f }] : [])));
    expect(choices.map((c) => c.p.id)).toEqual(['M05-P015', 'M05-P017', 'M05-P019']);
    expect(new Set(choices.map((c) => c.f.answer)).size).toBe(choices.length);
    const lessonText = [...concepts.flatMap((c) => [c.gist, ...c.body, c.example ?? '']), ...mistakes.flat(), think.prompt, think.answer, ...recap.ideas, ...recap.recall.flatMap((r) => [r.prompt, r.answer])].flatMap(sentences).map((x) => x.toLowerCase());
    for (const { p, f } of choices) {
      for (const x of [...sentences(p.prompt), ...f.options.flatMap(sentences)].map((y) => y.toLowerCase())) expect(lessonText.some((line) => line.includes(x) || x.includes(line)), `${p.id} repeats the reading text: ${x}`).toBe(false);
      // Each question brings its own numbers, so it cannot be answered by recalling a sentence.
      expect(/\d/.test(p.prompt), p.id).toBe(true);
    }
  });
  it('advice after a wrong assessment answer names what to check: no formula, no number, no option and not the method', () => {
    for (const p of items) {
      expect(p.slip.length, p.id).toBeGreaterThan(20);
      expect(p.slip, p.id).not.toMatch(/[=×÷√²°+−/]|\d|\bsin\b|α/);
      expect(p.slip, p.id).not.toMatch(/share out|\bfind\b|work out|first\b|\bthen\b/i);
      for (const f of p.fields) if (f.kind === 'choice') for (const o of f.options) expect(p.slip, p.id).not.toContain(o.replace(/\.$/, ''));
    }
  });
  it('α in radians used in place of sin α is refused in every design problem that is marked', () => {
    const marked = all.filter((p) => p.kind !== 'worked' && p.fields.some((f) => f.id === 'radius'));
    expect(marked.map((p) => p.id)).toEqual(['M05-P014', 'M05-P020']); // M05-P013 is a worked example: its answers are shown, not marked
    for (const p of marked) {
      const g = given(p.id), radians = (ref(p.id, 'alphaDeg') * Math.PI) / 180, sine = ref(p.id, 'crankRadiusMm') / g.d!;
      // The slip misses by at least three times the 2 percent tolerance, so it cannot pass by rounding.
      expect((radians - sine) / sine, p.id).toBeGreaterThan(0.06);
      expect(markField((g.d! * radians).toFixed(1), field(p, 'radius')), `${p.id} radius`).toBe('wrong');
      expect(markField((2 * g.L! * radians).toFixed(1), field(p, 'stroke')), `${p.id} stroke`).toBe('wrong');
    }
  });
  it('the printed answers are marked right, and the usual slips are marked wrong', () => {
    for (const p of all) expect(markAll(printed(p), p.fields).allRight, p.id).toBe(true);
    const p = byId('M05-P012'), swapped = printed(p);
    [swapped[0], swapped[1]] = [swapped[1]!, swapped[0]!]; // cutting and return angles exchanged
    expect(markAll(swapped, p.fields).marks.slice(0, 2)).toEqual(['wrong', 'wrong']);
    expect(markField((1 / num(p, 'ratio')).toFixed(2), field(p, 'ratio'))).toBe('wrong'); // the ratio the other way up
    expect(markField(String(2 * given('M05-P012').L!), field(p, 'stroke'))).toBe('wrong'); // twice the lever length, not 2 L r / d
    for (const q of all) for (const f of q.fields) if (f.kind === 'choice') for (let i = 0; i < f.options.length; i++) expect(markField(String(i), f), q.id).toBe(i === f.answer ? 'right' : 'wrong');
  });
  it('an angle is accepted within half a degree; other numbers within 2 percent or the last printed digit', () => {
    const angle = field(byId('M05-P012'), 'cut'), v = num(byId('M05-P012'), 'cut');
    expect(markField((v + 0.4).toFixed(2), angle)).toBe('right'); expect(markField((v - 0.6).toFixed(2), angle)).toBe('wrong');
    for (const p of all) for (const f of p.fields) if (f.kind === 'number') { expect(f.unit === 'degrees' ? f.abs : f.tol, `${p.id} ${f.id}`).toBe(f.unit === 'degrees' ? 0.5 : undefined); expect(f.unit).not.toBe('°'); }
  });
  it('worked examples show two methods, a step at a time, in short sentences', () => {
    const worked = solved.filter((p) => p.kind === 'worked');
    expect(worked.map((p) => p.methods!.map((m) => m.name))).toEqual([['By calculation', 'By drawing'], ['By calculation', 'By sharing out the turn']]);
    for (const p of worked) for (const m of p.methods!) for (const step of m.steps) { expect(sentences(step).length, step).toBeLessThanOrEqual(2); for (const x of sentences(step)) expect(words(x), x).toBeLessThanOrEqual(26); }
    // The numbers of every step are checked in content-statements.test.ts.
  });
  it('practice problems have a hint, and every answerable problem says what to check and why the answer is right', () => {
    for (const p of solved.filter((x) => x.kind === 'practice')) expect(p.hint, p.id).toBeTruthy();
    for (const p of all.filter((x) => x.kind !== 'worked')) { expect(p.slip, p.id).toBeTruthy(); expect(p.explanation, p.id).toBeTruthy(); }
  });
  it('each objective has one activity, one worked example, one practice problem and at least two questions', () => {
    expect(learningMap.map((m) => m.objective)).toEqual(metadata.objectives.map((o) => o.id));
    for (const m of learningMap) {
      expect(m.activity.length).toBeGreaterThan(0);
      expect(byId(m.worked).kind).toBe('worked'); expect(byId(m.practice).kind).toBe('practice');
      expect(m.questions.length).toBeGreaterThanOrEqual(2);
      expect(items.filter((p) => p.lo === m.objective).map((p) => p.id)).toEqual([...m.questions]);
    }
  });
});

describe('M05 reading sections', () => {
  const reading: string[] = [
    overview.question, ...overview.story, overview.guessTitle, overview.guess, overview.figureTitle, ...overview.before.flatMap((b) => [b.title, b.why]),
    ...concepts.flatMap((c) => [c.title, c.gist, ...c.body, c.formula, c.example ?? '']), ...symbols.flat(), ...mistakes.flat(), think.prompt, think.answer,
    ...recap.ideas, ...recap.table.flat(), recap.tableNote, ...recap.limits, ...recap.recall.flatMap((r) => [r.prompt, r.answer]), ...recap.glossary.flat(), recap.next.title,
  ].filter(Boolean);
  const problems: string[] = all.flatMap((p) => [p.prompt, ...(p.given ?? []), p.hint ?? '', p.slip, p.explanation, ...(p.methods ?? []).flatMap((m) => [m.name, ...m.steps]), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [f.unit])])]).filter(Boolean);
  it('the example numbers in the text are the reference numbers for the shaper of the Experiment', () => {
    const id = 'M05-P011';
    expect(given(id)).toEqual({ ...EXPERIMENT });
    near(example.alpha, ref(id, 'alphaDeg'), 1e-7, 'alpha'); near(example.cutSpeed, ref(id, 'meanCutMmPerS'), 1e-6, 'mean cutting speed'); near(example.backSpeed, ref(id, 'meanReturnMmPerS'), 1e-6, 'mean return speed');
    const alpha = text(ref(id, 'alphaDeg'), 1), cut = text(ref(id, 'cutAngleDeg'), 1), back = text(ref(id, 'returnAngleDeg'), 1), turn = text(ref(id, 'turnS'), 2);
    const example2 = concepts.map((c) => c.example ?? '');
    expect(example2[1]).toBe(`In the Experiment d = 200 mm and r = 100 mm. So sin α = 0.5 and α = ${alpha}°.`);
    expect(example2[2]).toBe(`With α = ${alpha}° the crank turns ${cut}° during the cut and ${back}° during the return.`);
    expect(example2[3]).toBe(`At 30 rev/min one turn takes ${turn} s. The cut takes ${turn} × ${cut} / 360 = ${text(ref(id, 'cutTimeS'), 2)} s and the return ${text(ref(id, 'returnTimeS'), 2)} s. The time ratio is ${text(ref(id, 'ratio'), 2)}.`);
    expect(example2[4]).toBe(`With L = 180 mm the stroke is 2 × 180 × 100 / 200 = ${text(ref(id, 'strokeMm'), 1)} mm. The average speed is ${text(ref(id, 'meanCutMmPerS'), 0)} mm/s on the cut and ${text(ref(id, 'meanReturnMmPerS'), 0)} mm/s on the return.`);
    expect(example2[5]).toBe(`For a time ratio of 2: α = 90° × 1 / 3 = ${alpha}°, so r = 200 × 0.5 = 100 mm.`);
    expect(recap.table.map((row) => row[2])).toEqual([`${alpha}°`, `${cut}°`, `${back}°`, `${turn} s`, `${text(ref(id, 'cutTimeS'), 2)} s`, `${text(ref(id, 'returnTimeS'), 2)} s`, text(ref(id, 'ratio'), 2), `${text(ref(id, 'strokeMm'), 1)} mm`, '100 mm']);
    expect(overview.guess).toContain(`once every ${turn} seconds`);
  });
  it('covers the crank and slotted lever only, in six concepts, with a common mistake and a question to think about', () => {
    expect(concepts).toHaveLength(6);
    expect(concepts.map((c) => c.figure ?? null)).toEqual(['parts', 'ends', null, null, null, null]);
    expect(mistakes.length).toBeGreaterThanOrEqual(1); expect(think.answer).toContain('Both times are halved');
    for (const s of [...reading, ...problems]) expect(/whitworth/i.test(s), s).toBe(false);
    expect(recap.recall.map((r) => r.objective)).toEqual(expect.arrayContaining(metadata.objectives.map((o) => o.id)));
  });
  it('uses "time ratio" as cutting time over return time, and names the quick-return ratio once in Concepts and once in the glossary', () => {
    expect(concepts[3]!.body.join(' ')).toContain('The time ratio is the cutting time divided by the return time.');
    expect(concepts.flatMap((c) => [c.gist, ...c.body, c.formula, c.example ?? '']).filter((s) => /quick-return ratio/i.test(s))).toHaveLength(1);
    expect(recap.glossary.filter((row) => /quick-return ratio/i.test(row[1]))).toHaveLength(1);
    expect([...reading, ...problems].filter((s) => /quick-return ratio/i.test(s))).toHaveLength(2);
  });
  it('carries no internal identifier or build word on a learner screen', () => {
    for (const s of [...reading, ...problems]) expect(/\b(M0\d|K0\d|LO\d|P0\d\d|SSOT|OI-\d+|F-\d+|fixture|preset|model\.ts)\b/.test(s), s).toBe(false);
  });
  it('keeps sentences short enough for a weak reader (30 words or fewer)', () => {
    for (const s of [...reading, ...problems]) for (const x of sentences(s)) expect(words(x), x).toBeLessThanOrEqual(30);
  });
  it('states the true condition for the stroke formula: a rail at right angles to the line of the fixed pivots, at any height', () => {
    const heights = (stored as unknown as { checks: { experimentStrokeAtRailHeights: { railMm: number; strokeMm: number; cutAngleDeg: number }[] } }).checks.experimentStrokeAtRailHeights;
    expect(heights.map((h) => h.railMm)).toEqual([100, 180, 260]);
    for (const h of heights) { near(h.strokeMm, ref('M05-P011', 'strokeMm'), 1e-7, `stroke with the rail at ${h.railMm} mm`); near(h.cutAngleDeg, ref('M05-P011', 'cutAngleDeg'), 1e-7, `cutting angle with the rail at ${h.railMm} mm`); }
    const body = concepts[4]!.body.join(' ');
    // The claim and its condition are read together: a rod long enough to keep the ram moving one way between its two ends.
    expect(body).toContain('The rail is at right angles to the line OC.');
    expect(body).toContain('This needs a rod long enough to keep the ram moving one way between its two ends. Then the height of the rail and the length of the rod do not change the stroke.');
    const highRail = (stored as unknown as { checks: { experimentWithHighRail: { railMm: number; rodMm: number; reversals: number; travelMm: number }[] } }).checks.experimentWithHighRail;
    expect(highRail.map((x) => [x.railMm, x.rodMm, x.reversals])).toEqual([[260, 150, 2], [260, 110, 4]]);
    near(highRail[0]!.travelMm, ref('M05-P011', 'strokeMm'), 1e-6, 'travel with a 150 mm rod'); expect(Math.abs(highRail[1]!.travelMm - ref('M05-P011', 'strokeMm'))).toBeGreaterThan(1);
    expect(recap.limits.join(' ')).toContain('The stroke formula needs the rail at right angles to the line through O and C.');
    for (const s of [...reading, ...problems]) expect(/this layout only|level with the pin P/.test(s), s).toBe(false);
  });
  it('states the turning convention of the Experiment', () => {
    expect(concepts[2]!.body.join(' ')).toContain('the crank turns counter-clockwise and the tool cuts while the ram moves left');
    expect(solved[0]!.given!.join(' ')).toContain('counter-clockwise');
  });
});
