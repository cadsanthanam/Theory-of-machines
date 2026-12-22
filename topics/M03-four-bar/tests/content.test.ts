// M03 written sections: every marked answer and every number printed in a step, against an independent reference.
// content.ts computes the numbers from the production model (model.ts). The reference (content-reference.mjs) imports nothing from the topic:
// it sorts and adds for the length tests, counts places round the loop for the fixed-link cases, and uses the cosine rule in plain triangles.
// Its own values are pinned by hand calculations written out in that file.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import fixtures from './fixtures.json';
import * as ref from './content-reference.mjs';
import { KINDS, authoredLoops, bar, cases, examples, fixedFor, kindWithFixed, lengthTests, poseAt, practice, questions, swingOf, worked } from '../content';
import type { FigureSpec, Linkage, Loop, Task } from '../content';
import { activities, concepts, learningMap, outcomes, overview, practiceIds, questionIds, recap, workedIds } from '../lesson';
import { queryAt, roles } from '../model';
import { inputOf, lengthSets } from '../TryFourBar';
import { metadata } from '../topic';
import { markField, markNumber, printAnswer, tolerance } from '../../../src/shared/learning/grade';
import type { ChoiceField, NumberField } from '../../../src/shared/learning/grade';

const DEG = Math.PI / 180, TIGHT = 1e-9;
const all: readonly Task[] = [...worked, ...practice, ...questions];
const task = (id: string): Task => { const t = all.find(x => x.id === id); if (!t) throw new Error(id); return t; };
const number = (id: string, field: string): NumberField => { const f = task(id).fields.find(x => x.id === field); if (!f || f.kind !== 'number') throw new Error(`${id} ${field}`); return f; };
const picked = (id: string, field: string): string => { const f = task(id).fields.find(x => x.id === field); if (!f || f.kind !== 'choice') throw new Error(`${id} ${field}`); return f.options[f.answer]!; };
const loopOf = (k: Linkage): Loop => [k.OD, k.OA, k.AB, k.DB];
const sortedKey = (mm: readonly number[]) => [...mm].sort((a, b) => a - b).join(',');

describe('the reference stands on hand calculations', () => {
  it('every hand value written out in content-reference.mjs holds', () => { expect(ref.checkHandValues()).toBe(ref.handValues.length); });
});

describe('outcome 1: the pose at one input angle (model against the cosine rule)', () => {
  const poses: [string, Linkage, number][] = [['M03-P007', cases.W1, 60], ['M03-P011', cases.P1, 90], ['M03-P016', cases.Q2, 120]];
  for (const [id, k, deg] of poses) it(`${id}: distance A to D and the angle at B`, () => {
    const want = ref.poseAt(k, deg), got = poseAt(k, deg);
    expect(Math.abs(got.AD - want.AD)).toBeLessThan(TIGHT);
    expect(Math.abs(got.mu - want.mu)).toBeLessThan(TIGHT);
    expect(Math.abs(number(id, 'AD').expected - want.AD)).toBeLessThan(TIGHT);
    expect(Math.abs(number(id, 'mu').expected - want.mu)).toBeLessThan(TIGHT);
    // The drawn pose is the same pose: A and B from the model against bearing plus triangle angle.
    const pts = ref.pointsAt(k, deg);
    expect(Math.hypot(got.A[0] - pts.A[0], got.A[1] - pts.A[1])).toBeLessThan(TIGHT);
    expect(Math.hypot(got.B[0] - pts.B[0], got.B[1] - pts.B[1])).toBeLessThan(TIGHT);
    expect(task(id).given).toContain(`Input angle ${deg}°, measured at O from the line OD`);
    expect(task(id).given.slice(0, 4)).toEqual([`Fixed link OD = ${k.OD} mm`, `Input OA = ${k.OA} mm`, `Coupler AB = ${k.AB} mm`, `Output DB = ${k.DB} mm`]);
  });
  it('the printed answers are the hand-worked ones', () => {
    expect(printAnswer(number('M03-P007', 'AD'))).toBe('87.2 mm');
    expect(printAnswer(number('M03-P007', 'mu'))).toBe('64.6 °');
    expect(printAnswer(number('M03-P011', 'AD'))).toBe('130.0 mm');
    expect(printAnswer(number('M03-P011', 'mu'))).toBe('91.8 °');
    expect(printAnswer(number('M03-P016', 'AD'))).toBe('138.1 mm');
    expect(printAnswer(number('M03-P016', 'mu'))).toBe('108.1 °');
  });
  it('the worked steps print the reference numbers', () => {
    const steps = task('M03-P007').steps!.join(' '), want = ref.poseAt(cases.W1, 60);
    expect(steps).toContain('cos 60° = 7600.');
    expect(steps).toContain(`√7600 = ${want.AD.toFixed(1)} mm`);
    expect(steps).toContain(`= ${Math.cos(want.mu * DEG).toFixed(4)}.`);
    expect(steps).toContain(`is ${want.mu.toFixed(1)}°.`);
    const solution = task('M03-P011').steps!.join(' ');
    expect(solution).toContain('= 16900.');
    expect(solution).toContain('= 130.0 mm');
    expect(solution).toContain('= −0.0313.');
  });
  it('question 1 names the coupler and the output as the links opposite and next to the fixed link', () => {
    // Loop order: fixed, driven, then the link pinned to neither fixed pin (coupler), then the other link on the fixed link (output).
    expect(picked('M03-P015', 'coupler')).toBe(`The ${cases.Q1[2]} mm link`);
    expect(picked('M03-P015', 'output')).toBe(`The ${cases.Q1[3]} mm link`);
    expect(roles(bar(cases.Q1, 1, 2))).toEqual({ g: cases.Q1[0], a: cases.Q1[1], b: cases.Q1[2], c: cases.Q1[3] });
  });
});

describe('outcome 2: can the links close, can a link turn fully (model margins against sorting and adding)', () => {
  const sets: Loop[] = [cases.W2, cases.P2, cases.Q3, cases.Q4, cases.Q6, ...Object.values(examples.loops)];
  for (const mm of sets) it(`${mm.join(', ')} mm`, () => { expect(lengthTests(mm)).toEqual(ref.lengthTests(mm)); });
  it('the fields carry the reference sums and verdicts', () => {
    for (const [id, mm] of [['M03-P008', cases.W2], ['M03-P012', cases.P2]] as const) {
      const want = ref.lengthTests(mm);
      expect(number(id, 'three').expected).toBe(want.shorterThree);
      expect(number(id, 'sl').expected).toBe(want.shortLong);
      expect(number(id, 'pq').expected).toBe(want.middleTwo);
      expect(picked(id, 'closes')).toBe(want.closes ? 'Yes' : 'No');
      expect(picked(id, 'turns')).toBe(want.turns ? 'Yes' : 'No');
    }
    expect(number('M03-P017', 'three').expected).toBe(130);
    expect(picked('M03-P017', 'closes')).toBe('No');
    expect(number('M03-P018', 'sl').expected).toBe(185);
    expect(number('M03-P018', 'pq').expected).toBe(190);
    expect(picked('M03-P018', 'turns')).toBe('Yes');
  });
  it('hand values: 35, 95, 75, 90 closes and turns; 50, 120, 65, 90 closes and only rocks', () => {
    expect(ref.lengthTests(cases.W2)).toMatchObject({ shorterThree: 200, longest: 95, closes: true, shortLong: 130, middleTwo: 165, turns: true });
    expect(ref.lengthTests(cases.P2)).toMatchObject({ shorterThree: 205, longest: 120, closes: true, shortLong: 170, middleTwo: 155, turns: false });
    expect(task('M03-P008').steps!.join(' ')).toContain('35 + 75 + 90 = 200 mm');
    expect(task('M03-P008').steps!.join(' ')).toContain('35 + 95 = 130 mm');
    expect(task('M03-P008').steps!.join(' ')).toContain('75 + 90 = 165 mm');
    expect(task('M03-P012').steps!.join(' ')).toContain('170 is more than 155');
  });
  it('the worked numbers inside Concepts are the reference numbers', () => {
    expect(examples.closeNo).toBe('Links of 20, 45, 50 and 130 mm: the three shorter add up to 20 + 45 + 50 = 115 mm. That is less than 130 mm, so they cannot close.');
    expect(examples.closeFlatAnswer).toBe('No. 30 + 40 + 50 = 120 mm, exactly the longest link. The links can only lie in one straight line.');
    expect(examples.turnYes).toBe('Links of 45, 80, 100 and 110 mm: 45 + 110 = 155 mm is less than 80 + 100 = 180 mm, so a link can turn all the way round.');
    expect(examples.turnNoAnswer).toBe('No. 50 + 100 = 150 mm is more than 60 + 70 = 130 mm, so every link only rocks.');
    expect(ref.lengthTests(examples.loops.closeNo)).toMatchObject({ shorterThree: 115, longest: 130, closes: false });
    expect(ref.lengthTests(examples.loops.closeFlat)).toMatchObject({ flat: true, closes: false });
    expect(ref.lengthTests(examples.loops.turnYes)).toMatchObject({ shortLong: 155, middleTwo: 180, turns: true });
    expect(ref.lengthTests(examples.loops.turnNo)).toMatchObject({ shortLong: 150, middleTwo: 130, closes: true, turns: false });
  });
});

describe('outcome 3: fix a different link (model classification against the place of the fixed link in the loop)', () => {
  for (const mm of [cases.W3, cases.P3, cases.Q5, cases.Q6]) it(`${mm.join(', ')} mm, each link fixed in turn`, () => {
    for (const g of [1, 2, 3, 4]) expect(kindWithFixed(mm, g)).toBe(ref.kindWithFixed(mm, g));
  });
  it('the marked choices are the reference cases', () => {
    const name = (mm: Loop, g: number) => KINDS[ref.kindWithFixed(mm, g)];
    for (const g of [1, 2, 3, 4]) expect(picked('M03-P009', 'fix' + g)).toBe(name(cases.W3, g));
    expect([1, 2, 3, 4].map(g => name(cases.W3, g))).toEqual(['A double-crank', 'A crank-rocker', 'A double-rocker', 'A crank-rocker']);
    expect(picked('M03-P013', 'fix1')).toBe('A double-rocker');
    expect(picked('M03-P013', 'fix2')).toBe('A crank-rocker');
    expect(picked('M03-P013', 'both')).toBe('The 45 mm link');
    expect(fixedFor(cases.P3, 0)).toBe([1, 2, 3, 4].find(g => ref.kindWithFixed(cases.P3, g) === 0));
    expect(picked('M03-P019', 'fix4')).toBe('A double-rocker');
    expect(picked('M03-P019', 'both')).toBe('The 35 mm link');
    expect(picked('M03-P020', 'fix1')).toBe('None of these: no link turns fully');
    expect([1, 2, 3, 4].map(g => ref.kindWithFixed(cases.Q6, g))).toEqual([3, 3, 3, 3]);
  });
  it('the worked steps name the neighbours and the opposite link from the loop, not from a sorted list', () => {
    const steps = task('M03-P009').steps!;
    expect(steps[0]).toContain('40 + 100 = 140 mm is less than 80 + 90 = 170 mm');
    expect(steps[1]).toBe('The shortest link is 40 mm. In the loop its neighbours are the 90 mm and 100 mm links.');
    expect(steps[2]).toBe('The 80 mm link is opposite the shortest.');
    expect(task('M03-P013').steps![1]).toBe('The shortest link is 45 mm. In the loop its neighbours are the 110 mm and 95 mm links.');
    expect(task('M03-P013').steps![2]).toBe('The 70 mm link is opposite the shortest.');
  });
});

describe('outcome 4: how far the output swings (model reachable arc against two triangles)', () => {
  const swings: [string, Linkage][] = [['M03-P010', cases.W1], ['M03-P014', cases.P1], ['M03-P021', cases.Q7], ['M03-P022', cases.Q8]];
  for (const [id, k] of swings) it(`${id}: the ends and the swing`, () => {
    const want = ref.swingOf(k), got = swingOf(k);
    expect(got.far).toBe(want.far);
    expect(got.near).toBe(want.near);
    expect(Math.abs(got.angleFar - want.angleFar)).toBeLessThan(TIGHT);
    expect(Math.abs(got.angleNear - want.angleNear)).toBeLessThan(TIGHT);
    expect(Math.abs(got.swing - want.swing)).toBeLessThan(TIGHT);
    expect(got.crankAndCouplerInLine).toBe(true);
    // At the two input angles the figure draws, the model's own pose has B at the reference distances from O and the output at the reference angles at D.
    const x = bar(loopOf(k), 1, 2);
    got.inputDegs.forEach((deg, i) => {
      const q = queryAt(x, deg * DEG);
      expect(q.status).toBe('valid');
      const B = q.B!, OB = Math.hypot(B[0], B[1]), atD = Math.atan2(B[1], k.OD - B[0]) / DEG;
      expect(Math.abs(OB - (i === 0 ? want.far : want.near))).toBeLessThan(1e-6);
      expect(Math.abs(atD - (i === 0 ? want.angleFar : want.angleNear))).toBeLessThan(1e-6);
      // Input and coupler in one line: A lies on the line O to B.
      expect(Math.abs(q.A![0] * B[1] - q.A![1] * B[0])).toBeLessThan(1e-6);
    });
  });
  it('a sweep of the model over the whole turn finds the same swing (third route, by sampling)', () => {
    for (const k of [cases.W1, cases.P1, cases.Q7, cases.Q8]) {
      const x = bar(loopOf(k), 1, 2);
      let lo = Infinity, hi = -Infinity;
      for (let i = 0; i < 36000; i++) { const B = queryAt(x, (i / 100) * DEG).B!, a = Math.atan2(B[1], k.OD - B[0]) / DEG; lo = Math.min(lo, a); hi = Math.max(hi, a); }
      expect(Math.abs(hi - lo - ref.swingOf(k).swing)).toBeLessThan(1e-3);
    }
  });
  it('the marked fields and the printed answers', () => {
    expect(number('M03-P010', 'far').expected).toBe(130);
    expect(number('M03-P010', 'near').expected).toBe(50);
    expect(printAnswer(number('M03-P010', 'swing'))).toBe('70.6 °');
    expect(number('M03-P014', 'far').expected).toBe(150);
    expect(number('M03-P014', 'near').expected).toBe(50);
    expect(printAnswer(number('M03-P014', 'swing'))).toBe('77.5 °');
    expect(printAnswer(number('M03-P021', 'swing'))).toBe('61.6 °');
    expect(Math.abs(number('M03-P021', 'swing').expected - ref.swingOf(cases.Q7).swing)).toBeLessThan(TIGHT);
    expect(number('M03-P022', 'far').expected).toBe(135);
    expect(number('M03-P022', 'near').expected).toBe(65);
    expect(picked('M03-P022', 'line')).toBe('The input and the coupler');
  });
  it('the worked steps print the reference angles, and the hint of the swing question gives the two distances only', () => {
    const steps = task('M03-P010').steps!.join(' '), want = ref.swingOf(cases.W1);
    expect(steps).toContain('90 + 40 = 130 mm');
    expect(steps).toContain('90 − 40 = 50 mm');
    expect(steps).toContain(`= −0.1429, so the angle at D is ${want.angleFar.toFixed(2)}°`);
    expect(steps).toContain(`gives 0.8857, so the angle at D is ${want.angleNear.toFixed(2)}°`);
    expect(steps).toContain(`= ${want.swing.toFixed(2)}°, about ${want.swing.toFixed(1)}°`);
    expect(task('M03-P021').hint).toContain('115 mm, and 55 mm');
    expect(task('M03-P021').hint).not.toContain(ref.swingOf(cases.Q7).swing.toFixed(1));
  });
});

describe('marking', () => {
  const numbers = all.flatMap(t => t.fields.filter((f): f is NumberField => f.kind === 'number').map(f => [t.id, f] as const));
  const choices = all.flatMap(t => t.fields.filter((f): f is ChoiceField => f.kind === 'choice').map(f => [t.id, f] as const));
  it('the printed answer of every number is accepted, and a value one millimetre or one degree off is not', () => {
    expect(numbers.length).toBeGreaterThan(20);
    for (const [id, f] of numbers) {
      expect(Number.isFinite(f.expected), id).toBe(true);
      expect(markNumber(f.expected.toFixed(f.decimals), f), `${id} ${f.id}`).toBe('right');
      expect(tolerance(f), `${id} ${f.id}`).toBe(0.5);
      expect(markNumber(String(f.expected + 1), f), `${id} ${f.id}`).toBe('wrong');
      expect(markNumber(String(f.expected - 1), f), `${id} ${f.id}`).toBe('wrong');
      expect(['mm', '°']).toContain(f.unit);
    }
  });
  it('every choice has one right option and the others are marked wrong', () => {
    for (const [id, f] of choices) {
      expect(f.answer, id).toBeGreaterThanOrEqual(0);
      expect(f.answer, id).toBeLessThan(f.options.length);
      expect(new Set(f.options).size, id).toBe(f.options.length);
      f.options.forEach((_, i) => expect(markField(String(i), f), `${id} ${f.id}`).toBe(i === f.answer ? 'right' : 'wrong'));
    }
  });
  it('no assessment question shows its answer before a check: prompt, givens, hint, slip and figure caption do not contain it', () => {
    for (const q of questions) {
      const shown = [q.title, q.prompt, ...q.given, q.hint, q.slip, q.figure?.caption ?? '', q.figure?.alt ?? ''].join(' ');
      for (const f of q.fields) if (f.kind === 'number' && !Number.isInteger(f.expected)) expect(shown, q.id).not.toContain(f.expected.toFixed(f.decimals));
      expect(q.figure?.angle ?? false, q.id).toBe(false);
      expect(q.steps, q.id).toBeUndefined();
    }
  });
});

describe('figures are drawn from model poses', () => {
  const specs: FigureSpec[] = [...all.flatMap(t => (t.figure ? [t.figure] : [])), examples.anatomy, examples.twoShapes, examples.swingEnds];
  it('every figure has a pose at each angle it draws, on the assembly the Experiment uses', () => {
    expect(specs.length).toBeGreaterThan(10);
    for (const s of specs) {
      const x = bar(s.mm, s.ground, s.input);
      expect(x.branch).toBe(1);
      for (const d of s.degs) { const q = queryAt(x, d * DEG); expect(q.status, s.caption).toBe('valid'); }
      if (s.mirror) expect(queryAt({ ...x, branch: -1 }, s.degs[0]! * DEG).status).toBe('valid');
      expect(s.alt.length).toBeGreaterThan(20);
      expect(s.caption.length).toBeGreaterThan(10);
    }
  });
  it('a figure for a problem about roles or about the fixed link shows a loop with no link fixed, and says so', () => {
    for (const id of ['M03-P009', 'M03-P013', 'M03-P015', 'M03-P019', 'M03-P020']) expect(task(id).figure!.look, id).toBe('plain');
    // The caption and the drawing agree: "no link is marked" only on a plain figure (tests/written.test.tsx checks that a plain figure draws no support).
    for (const s of specs) expect(/No link is marked/.test(s.caption), s.caption).toBe(s.look === 'plain');
    // Where the answer depends on which link is fixed, the problem must not come with a figure that fixes one.
    for (const t of all) if (t.fields.some(f => /fixed/.test(f.label))) expect(t.figure?.look ?? 'plain', t.id).toBe('plain');
  });
});

describe('numbers are newly authored (plan D.7, rights item OI-14)', () => {
  it('no length set of the written sections is a set from the notes, the Experiment, the station, the fixtures or the earlier problem drafts', () => {
    const earlier = new Set([...ref.earlierSets, ...lengthSets.map(s => [...s.mm]), ...fixtures.fixtures.map(f => f.input.lengthsSI.map(v => Math.round(v * 1000)))].map(sortedKey));
    expect(authoredLoops).toHaveLength(18);
    for (const mm of authoredLoops) expect(earlier.has(sortedKey(mm)), mm.join(',')).toBe(false);
    // A set scaled from an earlier one would still be the same problem: compare shapes too.
    const shape = (mm: readonly number[]) => { const s = [...mm].sort((a, b) => a - b); return s.map(v => (v / s[0]!).toFixed(6)).join(','); };
    const shapes = new Set([...ref.earlierSets, ...lengthSets.map(s => [...s.mm])].map(shape));
    for (const mm of authoredLoops) expect(shapes.has(shape(mm)), mm.join(',')).toBe(false);
  });
  it('every length is a whole number of millimetres inside the model lattice', () => {
    for (const mm of authoredLoops) for (const l of mm) { expect(Number.isInteger(l)).toBe(true); expect(l).toBeGreaterThanOrEqual(10); expect(l).toBeLessThanOrEqual(300); }
  });
});

describe('coverage and wording', () => {
  const strings = (v: unknown): string[] => typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [];
  const taskText = (t: Task) => [t.title, t.prompt, ...t.given, ...(t.steps ?? []), t.hint, t.slip, t.explanation, ...t.fields.flatMap(f => [f.label, ...(f.kind === 'choice' ? f.options : [])]), t.figure?.alt ?? '', t.figure?.caption ?? ''];
  const learnerText = [...strings(overview), ...strings(concepts), ...strings(recap), ...outcomes.map(o => o.text), ...all.flatMap(taskText), ...strings({ a: examples.closeNo, b: examples.closeFlatQuestion, c: examples.closeFlatAnswer, d: examples.turnYes, e: examples.turnNoQuestion, f: examples.turnNoAnswer })].filter(s => s && !s.startsWith('/'));

  it('four worked examples, four practice problems and eight questions, with stable ids that are unique', () => {
    expect(workedIds).toEqual(['M03-P007', 'M03-P008', 'M03-P009', 'M03-P010']);
    expect(practiceIds).toEqual(['M03-P011', 'M03-P012', 'M03-P013', 'M03-P014']);
    expect(questionIds).toEqual(['M03-P015', 'M03-P016', 'M03-P017', 'M03-P018', 'M03-P019', 'M03-P020', 'M03-P021', 'M03-P022']);
    expect(new Set(all.map(t => t.id)).size).toBe(16);
    worked.forEach((w, i) => { expect(w.kind).toBe('worked'); expect(w.steps!.length).toBeGreaterThanOrEqual(4); expect(practice[i]!.outcome).toBe(w.outcome); expect(practice[i]!.kind).toBe('practice'); expect(practice[i]!.steps!.length).toBeGreaterThanOrEqual(4); });
    for (const t of [...practice, ...questions]) { expect(t.hint.length, t.id).toBeGreaterThan(20); expect(t.slip.length, t.id).toBeGreaterThan(20); expect(t.explanation.length, t.id).toBeGreaterThan(20); expect(t.fields.length, t.id).toBeGreaterThan(0); }
  });
  it('each outcome has one Experiment activity, one worked problem, one practice problem and two questions; each manifest objective is covered', () => {
    expect(outcomes).toHaveLength(4);
    expect(learningMap).toHaveLength(4);
    for (const row of learningMap) {
      expect(activities).toContain(row.activity);
      expect(row.worked).toHaveLength(1);
      expect(row.practice).toHaveLength(1);
      expect(row.questions).toHaveLength(2);
    }
    for (const o of metadata.objectives) {
      const rows = learningMap.filter(r => r.objective === o.id);
      expect(rows.length, o.id).toBeGreaterThanOrEqual(1);
      expect(rows.flatMap(r => r.questions).length, o.id).toBeGreaterThanOrEqual(2);
    }
    expect(new Set(learningMap.map(r => r.objective))).toEqual(new Set(metadata.objectives.map(o => o.id)));
    expect(new Set(learningMap.map(r => r.activity))).toEqual(new Set(activities));
    expect(concepts).toHaveLength(6);
    expect(recap.recall).toHaveLength(outcomes.length);
    for (const c of concepts) { expect(c.gist.split(/(?<=[.?!])\s+/).length, c.title).toBeLessThanOrEqual(2); expect(c.body.length).toBeGreaterThanOrEqual(4); }
  });
  it('learner text carries no internal identifier, review jargon or placeholder', () => {
    expect(learnerText.length).toBeGreaterThan(200);
    for (const s of learnerText) {
      expect(s, s).not.toMatch(/\b(?:[MKGCFDV]\d{2}|LO\d|OI-\d+|SSOT|P\d{3}|A\d{3}|V\d{3}|fixture|model\.ts|TODO|lorem)\b/i);
      expect(s, s).not.toMatch(/not written yet|coming soon|undefined|NaN/i);
    }
  });
  it('no inversion is tied to a named machine other than the station already built (chapter OI-02), and the borderline case is not taught', () => {
    const text = learnerText.join(' ');
    expect(text).not.toMatch(/locomotive|coupling rod|Watt|indicator|wiper|pump|drag.link|parallelogram|change.point/i);
    // The beam engine is named once, in the Overview, as the plant visit's own exhibit; it is not called by an inversion name.
    expect(text.match(/beam engine/gi) ?? []).toHaveLength(1);
    for (const s of learnerText.filter(x => /beam/i.test(x))) expect(s).not.toMatch(/crank-rocker|double-crank|double-rocker|inversion/i);
    expect(text).toContain('That borderline case is not covered in this lesson.');
  });
  it('sentences are short: none over 30 words, and the worked steps average under 20', () => {
    const sentences = (s: string) => s.split(/(?<=[.?!])\s+/).filter(Boolean), words = (s: string) => s.trim().split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;
    for (const s of learnerText) for (const one of sentences(s)) expect(words(one), one).toBeLessThanOrEqual(30);
    const steps = worked.flatMap(w => w.steps!).flatMap(sentences);
    expect(steps.reduce((n, s) => n + words(s), 0) / steps.length).toBeLessThan(20);
  });
  it('the lab shows authored pages for all six sections, and the Experiment keeps one assembly', () => {
    const lab = readFileSync('topics/M03-four-bar/Lab.tsx', 'utf8');
    expect(lab).not.toMatch(/not written yet/i);
    for (const page of ['OverviewPage', 'ConceptsPage', 'SolvePage', 'AssessmentPage', 'RecapPage', 'TryFourBar']) expect(lab).toContain(`<${page} />`);
    for (const set of lengthSets) for (const g of [1, 2, 3, 4]) expect(inputOf(set.mm, g).branch).toBe(1);
  });
});
