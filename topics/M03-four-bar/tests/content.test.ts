// M03 written sections: every marked answer and every number printed in a step, against an independent reference.
// content.ts computes the numbers from the production model (model.ts). The reference (content-reference.mjs) imports nothing from the topic:
// it sorts and adds for the length tests, counts places round the loop for the fixed-link cases, and uses the cosine rule in plain triangles.
// Its own values are pinned by hand calculations written out in that file.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import fixtures from './fixtures.json';
import * as ref from './content-reference.mjs';
import { BEHAVIOURS, KINDS, accuracy, authoredLoops, bar, behaviourWithFixed, cases, examples, fixedFor, kindWithFixed, lengthTests, poseAt, practice, questions, swingOf, turningWithFixed, worked } from '../content';
import type { FigureSpec, Linkage, Loop, Task } from '../content';
import { activities, concepts, learningMap, outcomes, overview, practiceIds, questionIds, recap, workedIds } from '../lesson';
import { queryAt, roles } from '../model';
import { inputOf, lengthSets } from '../TryFourBar';
import { metadata } from '../topic';
import { feedback, markAll, markField, markNumber, printAnswer, tolerance } from '../../../src/shared/learning/grade';
import type { ChoiceField, NumberField } from '../../../src/shared/learning/grade';

const DEG = Math.PI / 180, TIGHT = 1e-9;
const all: readonly Task[] = [...worked, ...practice, ...questions];
const task = (id: string): Task => { const t = all.find(x => x.id === id); if (!t) throw new Error(id); return t; };
const number = (id: string, field: string): NumberField => { const f = task(id).fields.find(x => x.id === field); if (!f || f.kind !== 'number') throw new Error(`${id} ${field}`); return f; };
const picked = (id: string, field: string): string => { const f = task(id).fields.find(x => x.id === field); if (!f || f.kind !== 'choice') throw new Error(`${id} ${field}`); return f.options[f.answer]!; };
const loopOf = (k: Linkage): Loop => [k.OD, k.OA, k.AB, k.DB];
const sortedKey = (mm: readonly number[]) => [...mm].sort((a, b) => a - b).join(',');
/** "a, b, c and d", as the prompts write a set of lengths. Written out here so the test does not borrow the lesson's own helper. */
const listed = (v: readonly number[]) => `${v[0]}, ${v[1]}, ${v[2]} and ${v[3]}`;
const linkageGivens = (k: Linkage) => [`Fixed link OD = ${k.OD} mm`, `Input OA = ${k.OA} mm`, `Coupler AB = ${k.AB} mm`, `Output DB = ${k.DB} mm`];
const labels = (id: string) => task(id).fields.map(f => f.label);
const options = (id: string, field: string) => { const f = task(id).fields.find(x => x.id === field); if (!f || f.kind !== 'choice') throw new Error(`${id} ${field}`); return f.options; };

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
    // The angle has its datum and its sense, and the assembly is stated in words and is the one drawn: B above the line AD.
    expect(task(id).given.slice(4)).toEqual([`Input angle ${deg}°, measured anticlockwise at O from the line OD`, 'Pin B is on the upper side of the line AD, as drawn']);
    expect(got.B[1]).toBeGreaterThan(got.A[1] + ((got.B[0] - got.A[0]) * (0 - got.A[1])) / (k.OD - got.A[0]));
    expect(task(id).given.slice(0, 4)).toEqual(linkageGivens(k));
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
    expect(steps).toContain(`the output: ${want.mu.toFixed(1)}°.`);
    const solution = task('M03-P011').steps!.join(' ');
    expect(solution).toContain('= 16900.');
    expect(solution).toContain('= 130.0 mm');
    expect(solution).toContain('= −0.0313.');
  });
  it('question 1 names the coupler and the output as the links opposite and next to the fixed link', () => {
    // Loop order: fixed, driven, then the link pinned to neither fixed pin (coupler), then the other link on the fixed link (output).
    expect(picked('M03-P015', 'coupler')).toBe(`The ${cases.Q1[2]} mm link`);
    expect(picked('M03-P015', 'output')).toBe(`The ${cases.Q1[3]} mm link`);
    // What the learner is shown is the case that was checked: the loop in order, which link is fixed and which is turned, and the four links as choices.
    expect(task('M03-P015').prompt).toBe(`Four links are pinned in a loop in this order: ${listed(cases.Q1)} mm. The ${cases.Q1[0]} mm link is fixed and the ${cases.Q1[1]} mm link is turned by hand.`);
    for (const field of ['coupler', 'output']) expect(options('M03-P015', field)).toEqual(cases.Q1.map(l => `The ${l} mm link`));
    expect(roles(bar(cases.Q1, 1, 2))).toEqual({ g: cases.Q1[0], a: cases.Q1[1], b: cases.Q1[2], c: cases.Q1[3] });
  });
});

describe('outcome 2: can the links close, can a link turn fully (model margins against sorting and adding)', () => {
  const sets: Loop[] = [cases.W2, cases.P2, cases.Q3, cases.Q4, cases.Q6, ...Object.values(examples.loops)];
  for (const mm of sets) it(`${mm.join(', ')} mm`, () => {
    expect(lengthTests(mm)).toEqual(ref.lengthTests(mm));
    // The turning verdict a second way, with no length rule: sweep every link through a whole turn and test the loop for closure.
    expect(ref.anyTurnBySweep(mm)).toBe(lengthTests(mm).turns);
  });
  it('the lengths shown in each prompt are the lengths that were checked', () => {
    for (const [id, mm] of [['M03-P008', cases.W2], ['M03-P012', cases.P2]] as const) {
      expect(task(id).prompt).toBe(`Four links measure ${listed(mm)} mm. Can they close into a loop? Can any link turn all the way round?`);
      expect(task(id).given).toEqual([`Link lengths ${listed(mm)} mm`]);
    }
    expect(task('M03-P017').prompt).toBe(`Four links measure ${listed(cases.Q3)} mm.`);
    expect(task('M03-P018').prompt).toBe(`Four links measure ${listed(cases.Q4)} mm. They can close into a loop.`);
    expect(ref.lengthTests(cases.Q4).closes).toBe(true);
    for (const id of ['M03-P017', 'M03-P018']) expect(task(id).given).toEqual([]);
  });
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
  it('hand values: 35, 95, 75, 90 closes and turns; 50, 90, 120, 65 closes and only rocks', () => {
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
  for (const mm of [cases.W3, cases.P3, cases.Q5]) it(`${mm.join(', ')} mm, each link fixed in turn`, () => {
    for (const g of [1, 2, 3, 4]) {
      expect(kindWithFixed(mm, g)).toBe(ref.kindWithFixed(mm, g));
      // The same case a third way, with no rule about lengths or places in the loop: sweep each link on the fixed link through a whole turn.
      // Two turn fully in a double-crank, one in a crank-rocker, none in a double-rocker.
      expect(turningWithFixed(mm, g)).toBe(ref.turningBySweep(mm, g));
      expect(kindWithFixed(mm, g)).toBe(2 - ref.turningBySweep(mm, g));
      expect(behaviourWithFixed(mm, g)).toBe(kindWithFixed(mm, g));
    }
    expect([1, 2, 3, 4].map(g => ref.turningBySweep(mm, g)).sort()).toEqual([0, 1, 1, 2]);
  });
  it('65, 40, 100, 50 mm: no link on any fixed link turns fully, by the model, by the length rule and by the sweep; no problem asks for its name', () => {
    for (const g of [1, 2, 3, 4]) {
      expect(turningWithFixed(cases.Q6, g)).toBe(0);
      expect(ref.turningBySweep(cases.Q6, g)).toBe(0);
      expect(ref.kindWithFixed(cases.Q6, g)).toBe(3);
      expect(BEHAVIOURS[behaviourWithFixed(cases.Q6, g)]).toBe('Both only rock');
      expect(() => kindWithFixed(cases.Q6, g)).toThrow(/not one of the three kinds/);
    }
    expect(KINDS).toHaveLength(3);
  });
  it('the loop, the fixed link and the choices shown are the case that was checked', () => {
    const fixedLabel = (mm: Loop, g: number) => `With the ${mm[g - 1]} mm link fixed, what is the linkage?`, inOrder = (mm: Loop) => `Four links are pinned in a loop in this order: ${listed(mm)} mm.`;
    // The stem says that the rule holds; it does not print the sums, whose first number would be the shortest link, the key to every part of the problem.
    const passes = ' Its lengths pass the shortest-plus-longest rule, so a link can turn fully.';
    expect(task('M03-P009').prompt).toBe(`${inOrder(cases.W3)} What does the linkage become when each link is fixed in turn?`);
    expect(labels('M03-P009')).toEqual([1, 2, 3, 4].map(g => fixedLabel(cases.W3, g)));
    expect(task('M03-P013').prompt).toBe(inOrder(cases.P3) + passes);
    expect(labels('M03-P013')).toEqual([fixedLabel(cases.P3, 1), fixedLabel(cases.P3, 2), 'Which link must be fixed so that both links pinned to it turn all the way round?']);
    expect(options('M03-P013', 'both')).toEqual(cases.P3.map(l => `The ${l} mm link`));
    expect(task('M03-P019').prompt).toBe(inOrder(cases.Q5) + passes);
    expect(labels('M03-P019')).toEqual([fixedLabel(cases.Q5, 4), 'Which link must be fixed so that both links pinned to it turn all the way round?']);
    expect(options('M03-P019', 'both')).toEqual(cases.Q5.map(l => `The ${l} mm link`));
    for (const mm of [cases.P3, cases.Q5]) expect(ref.lengthTests(mm).turns).toBe(true);
    for (const id of ['M03-P009', 'M03-P013']) expect(task(id).given).toEqual([`Order round the loop: ${listed(id === 'M03-P009' ? cases.W3 : cases.P3)} mm`]);
    expect(task('M03-P020').prompt).toBe(`${inOrder(cases.Q6)} They can close into a loop. The ${cases.Q6[0]} mm link is fixed.`);
    expect(ref.lengthTests(cases.Q6).closes).toBe(true);
    expect(labels('M03-P020')[2]).toBe(`With the ${cases.Q6[0]} mm link fixed, what do the two links pinned to it do?`);
    // The loop drawn beside each of these problems is the same loop, in the same order.
    for (const [id, mm] of [['M03-P009', cases.W3], ['M03-P013', cases.P3], ['M03-P019', cases.Q5], ['M03-P020', cases.Q6]] as const) expect(task(id).figure!.mm).toEqual(mm);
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
    // Question 6 asks what the links do, not what the case is called: books differ on the name of a loop in which no link turns fully.
    const t6 = ref.lengthTests(cases.Q6);
    expect([t6.shortLong, t6.middleTwo, t6.turns]).toEqual([140, 115, false]);
    expect(number('M03-P020', 'sl').expected).toBe(t6.shortLong);
    expect(number('M03-P020', 'pq').expected).toBe(t6.middleTwo);
    expect(options('M03-P020', 'does')).toEqual([...BEHAVIOURS]);
    expect(picked('M03-P020', 'does')).toBe(BEHAVIOURS[2 - ref.turningBySweep(cases.Q6, 1)]);
    expect(picked('M03-P020', 'does')).toBe('Both only rock');
    expect(picked('M03-P020', 'other')).toBe(ref.anyTurnBySweep(cases.Q6) ? 'Yes' : 'No');
    expect(picked('M03-P020', 'other')).toBe('No');
    // No problem asks the learner to name that case, and no option names it.
    for (const t of all) for (const f of t.fields) if (f.kind === 'choice' && f.options.some(o => (KINDS as readonly string[]).includes(o))) {
      expect(f.options).toEqual([...KINDS]);
      const loop = t.figure!.mm;
      expect(ref.lengthTests(loop).turns, t.id).toBe(true);
    }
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
    expect(steps).toContain(`= −0.14286, so the angle at D is ${want.angleFar.toFixed(2)}°`);
    expect(steps).toContain(`(100² + 70² − 50²) / (2 × 100 × 70) = 0.88571, so the angle at D is ${want.angleNear.toFixed(2)}°`);
    expect(steps).toContain(`= ${want.swing.toFixed(2)}°, about ${want.swing.toFixed(1)}°`);
    expect(task('M03-P021').hint).toContain('115 mm and 55 mm');
    expect(task('M03-P021').hint).not.toContain(ref.swingOf(cases.Q7).swing.toFixed(1));
  });
  it('the linkage shown in each swing problem is the linkage that was checked', () => {
    for (const [id, k] of swings) {
      expect(task(id).given).toEqual(linkageGivens(k));
      expect(task(id).figure!.mm).toEqual(loopOf(k));
      expect([task(id).figure!.ground, task(id).figure!.input]).toEqual([1, 2]);
    }
  });
  it('printed end angles subtract to the printed swing, so a learner who checks the subtraction agrees', () => {
    const sentences = [task('M03-P010').steps!.at(-1)!, task('M03-P014').steps!.at(-1)!, task('M03-P021').explanation];
    const cases4 = [cases.W1, cases.P1, cases.Q7], ids = ['M03-P010', 'M03-P014', 'M03-P021'];
    sentences.forEach((s, i) => {
      const want = ref.swingOf(cases4[i]!), shown = (i < 2 ? s : task('M03-P021').explanation).match(/\d+\.\d+(?=°)/g)!.map(Number);
      const [far, near, difference, answer] = shown as [number, number, number, number];
      expect([far, near]).toEqual([+want.angleFar.toFixed(2), +want.angleNear.toFixed(2)]);
      expect((far - near).toFixed(2)).toBe(difference.toFixed(2));
      expect(difference.toFixed(2)).toBe(want.swing.toFixed(2));
      expect(answer.toFixed(1)).toBe(want.swing.toFixed(1));
      expect(printAnswer(number(ids[i]!, 'swing'))).toBe(`${answer.toFixed(1)} °`);
    });
  });
});

describe('marking', () => {
  const numbers = all.flatMap(t => t.fields.filter((f): f is NumberField => f.kind === 'number').map(f => [t.id, f] as const));
  const choices = all.flatMap(t => t.fields.filter((f): f is ChoiceField => f.kind === 'choice').map(f => [t.id, f] as const));
  it('the printed answer of every number is accepted; a length is accepted within 0.5 percent or half the last digit, an angle within half a degree, and nothing beyond', () => {
    expect(numbers.length).toBeGreaterThan(20);
    for (const [id, f] of numbers) {
      expect(Number.isFinite(f.expected), id).toBe(true);
      expect(markNumber(f.expected.toFixed(f.decimals), f), `${id} ${f.id}`).toBe('right');
      expect(['mm', '°']).toContain(f.unit);
      // Worked out here from the rule itself (working convention C1-34), not read back from the field.
      const allowed = f.unit === '°' ? 0.5 : Math.max(0.005 * f.expected, 0.5 / 10 ** f.decimals);
      expect(tolerance(f), `${id} ${f.id}`).toBeCloseTo(allowed, 12);
      for (const side of [1, -1]) {
        expect(markNumber(String(f.expected + side * allowed * 0.99), f), `${id} ${f.id}`).toBe('right');
        expect(markNumber(String(f.expected + side * allowed * 1.01), f), `${id} ${f.id}`).toBe('wrong');
      }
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
  it('the page states the marking rule that is applied', () => {
    expect(accuracy).toContain('A length is accepted within 0.5 percent, or within half of the last digit asked for if that is wider. An angle is accepted within half a degree.');
    for (const [id, f] of numbers) expect(f.decimals, `${id} ${f.id}`).toBe(['three', 'sl', 'pq', 'far', 'near'].includes(f.id) ? 0 : 1); // sums in whole millimetres, the rest to one decimal
  });
  it('every wrong option is answered by its own slip and every wrong number by the slip of its field, and the reply names the field', () => {
    for (const t of [...practice, ...questions]) t.fields.forEach((f, i) => {
      const right = t.fields.map(x => (x.kind === 'number' ? x.expected.toFixed(x.decimals) : String(x.answer)));
      const reply = (value: string) => { const values = right.map((v, k) => (k === i ? value : v)); return feedback(t.fields, values, markAll(values, t.fields), t.slip); };
      if (f.kind === 'choice') {
        expect(f.slips, `${t.id} ${f.id}`).toHaveLength(f.options.length);
        f.options.forEach((_, o) => {
          if (o === f.answer) { expect(f.slips![o]).toBe(''); return; }
          expect(f.slips![o]!.length, `${t.id} ${f.id} ${o}`).toBeGreaterThan(25);
          expect(reply(String(o))).toBe(`${f.label} · ${f.slips![o]}`);
        });
      } else { expect(f.slip!.length, `${t.id} ${f.id}`).toBeGreaterThan(25); expect(reply(String(f.expected * 1.5))).toBe(`${f.label} · ${f.slip}`); }
    });
  });
  it('no named wrong method reaches a keyed number: each one is worked out here and refused', () => {
    const acos = (v: number) => Math.acos(v) / DEG, refused: string[] = [];
    const refuse = (id: string, field: string, method: string, value: number) => {
      const f = number(id, field);
      expect(Number.isFinite(value), `${id} ${method}`).toBe(true);
      expect(markNumber(String(value), f), `${id} ${field}: ${method} gives ${value}, key ${f.expected}`).toBe('wrong');
      refused.push(method);
    };
    for (const [id, k, deg] of [['M03-P011', cases.P1, 90], ['M03-P016', cases.Q2, 120]] as const) {
      const c = Math.cos(deg * DEG), sq = k.OD ** 2 + k.OA ** 2, AD = Math.sqrt(sq - 2 * k.OD * k.OA * c), at = (p: number, q: number, far: number) => acos((p * p + q * q - far * far) / (2 * p * q));
      if (deg !== 90) { refuse(id, 'AD', 'wrong sign of the cosine', Math.sqrt(sq + 2 * k.OD * k.OA * c)); refuse(id, 'AD', 'last term left out', Math.sqrt(sq)); }
      refuse(id, 'AD', 'square root forgotten', AD * AD); refuse(id, 'AD', 'lengths added', k.OD + k.OA); refuse(id, 'AD', 'lengths subtracted', k.OD - k.OA);
      refuse(id, 'mu', 'angle at A', at(k.AB, AD, k.DB)); refuse(id, 'mu', 'angle at D', at(k.DB, AD, k.AB)); refuse(id, 'mu', 'supplement', 180 - at(k.AB, k.DB, AD));
      refuse(id, 'mu', 'radians', at(k.AB, k.DB, AD) * DEG); refuse(id, 'mu', 'fixed link used for AD', at(k.AB, k.DB, k.OD));
    }
    for (const [id, mm] of [['M03-P012', cases.P2], ['M03-P017', cases.Q3], ['M03-P018', cases.Q4], ['M03-P020', cases.Q6]] as const) {
      const [a, b, c, d] = mm, [s, p, q, l] = [...mm].sort((x, y) => x - y) as [number, number, number, number], has = (x: string) => task(id).fields.some(f => f.id === x);
      if (has('three')) { refuse(id, 'three', 'all four added', a + b + c + d); refuse(id, 'three', 'first three in the list', a + b + c); refuse(id, 'three', 'only two added', p + q); refuse(id, 'three', 'shortest left out', p + q + l); }
      if (has('sl')) {
        refuse(id, 'sl', 'first two in the list', a + b); refuse(id, 'sl', 'two shortest', s + p); refuse(id, 'sl', 'two longest', q + l); refuse(id, 'sl', 'the two sums swapped', p + q);
        refuse(id, 'pq', 'last two in the list', c + d); refuse(id, 'pq', 'two longest', q + l); refuse(id, 'pq', 'the two sums swapped', s + l);
      }
    }
    for (const [id, k] of [['M03-P014', cases.P1], ['M03-P021', cases.Q7], ['M03-P022', cases.Q8]] as const) {
      const far = k.AB + k.OA, near = k.AB - k.OA, at = (ob: number) => acos((k.OD ** 2 + k.DB ** 2 - ob ** 2) / (2 * k.OD * k.DB)), atO = (ob: number) => acos((k.OD ** 2 + ob ** 2 - k.DB ** 2) / (2 * k.OD * ob));
      if (id !== 'M03-P022') { refuse(id, 'swing', 'one end only, far', at(far)); refuse(id, 'swing', 'one end only, near', at(near)); refuse(id, 'swing', 'angles added', at(far) + at(near)); refuse(id, 'swing', 'angles at O', Math.abs(atO(far) - atO(near))); refuse(id, 'swing', 'radians', (at(far) - at(near)) * DEG); }
      if (id !== 'M03-P021') { refuse(id, 'far', 'coupler alone', k.AB); refuse(id, 'far', 'fixed link and output', k.OD + k.DB); refuse(id, 'far', 'ends swapped', near); refuse(id, 'near', 'fixed link and output', k.OD - k.DB); refuse(id, 'near', 'ends swapped', far); }
    }
    expect(refused.length).toBeGreaterThan(55);
  });
  it('reading the neighbours from a sorted list, or skipping the length test, does not reach the keyed choices', () => {
    for (const [id, mm, fields] of [['M03-P013', cases.P3, ['fix1']], ['M03-P019', cases.Q5, ['fix4']]] as const) for (const field of fields) {
      const fixed = mm[Number(field.slice(3)) - 1]!, order = [...mm].sort((a, b) => a - b), place = Math.min(order.indexOf(fixed), 4 - order.indexOf(fixed));
      expect(place, `${id}: beside the shortest in the sorted list`).toBe(1);
      expect(picked(id, field)).not.toBe('A crank-rocker'); // which is what that reading gives
    }
    // Question 6 by the place of the fixed link alone would be a crank-rocker: one turns, the other rocks.
    const at = cases.Q6.indexOf(Math.min(...cases.Q6));
    expect(Math.abs(at - 0) % 2).toBe(1);
    expect(picked('M03-P020', 'does')).not.toBe(BEHAVIOURS[1]);
  });
  /** Everything a learner can read on a question before an answer is marked right: title, prompt, givens, labels, hint, wrong-answer feedback, figure text. */
  const beforeRight = (q: Task) => [q.title, q.prompt, ...q.given, ...q.fields.flatMap(f => [f.label, f.slip ?? '', ...(f.kind === 'choice' ? f.slips ?? [] : [])]), q.hint, q.slip, q.figure?.caption ?? '', q.figure?.alt ?? ''].join(' ').toLowerCase();
  /** A keyed option as a phrase to look for: lower case, without a leading article. "Yes" and "No" are not phrases a text can give away by containing them. */
  const phrase = (option: string) => option.toLowerCase().replace(/^(the|a|an) /, '');
  it('no assessment question shows a numeric answer before a check: prompt, givens, hint, slip and figure caption do not contain it', () => {
    for (const q of questions) {
      for (const f of q.fields) if (f.kind === 'number' && !Number.isInteger(f.expected)) expect(beforeRight(q), q.id).not.toContain(f.expected.toFixed(f.decimals));
      expect(q.figure?.angle ?? false, q.id).toBe(false);
      expect(q.steps, q.id).toBeUndefined();
    }
  });
  it('no hint or wrong-answer feedback states a keyed choice, of its own question or of another (the eight can be done in any order)', () => {
    const keyed = questions.flatMap(q => q.fields.filter((f): f is ChoiceField => f.kind === 'choice').map(f => ({ id: q.id, option: f.options[f.answer]! }))).filter(k => !/^(yes|no)$/i.test(k.option));
    expect(keyed.map(k => k.option)).toEqual(['The 105 mm link', 'The 80 mm link', 'A double-rocker', 'The 35 mm link', 'Both only rock', 'The input and the coupler']);
    for (const q of questions) for (const k of keyed) expect(beforeRight(q), `${q.id} gives away ${k.id}`).not.toContain(phrase(k.option));
    // The same idea in other words: no hint or feedback of the swing questions says which links line up, or how to build the two distances from them.
    for (const id of ['M03-P021', 'M03-P022']) {
      const said = (task(id).hint + ' ' + task(id).slip).toLowerCase();
      expect(said, id).not.toMatch(/input|coupler|between them/);
    }
    // A Yes/No key is not stated either: no hint or feedback says outright that the links can or cannot close or turn.
    for (const q of questions) expect((q.hint + ' ' + q.slip).toLowerCase(), q.id).not.toMatch(/\b(cannot|can never|no link can|only rock)\b/);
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
  it('no length set of the written sections is one of the earlier sets on record: the chapter sets, the Experiment, the station, the fixtures and the earlier problem drafts', () => {
    const earlier = new Set([...ref.earlierSets, ...lengthSets.map(s => [...s.mm]), ...fixtures.fixtures.map(f => f.input.lengthsSI.map(v => Math.round(v * 1000)))].map(sortedKey));
    expect(authoredLoops).toHaveLength(18);
    for (const mm of authoredLoops) expect(earlier.has(sortedKey(mm)), mm.join(',')).toBe(false);
    // A set scaled from an earlier one would still be the same problem: compare shapes too.
    const shape = (mm: readonly number[]) => { const s = [...mm].sort((a, b) => a - b); return s.map(v => (v / s[0]!).toFixed(6)).join(','); };
    const fixtureSets = fixtures.fixtures.map(f => f.input.lengthsSI.map(v => Math.round(v * 1000)));
    // Three fixture sets are in no hand-typed list; they must be in the comparison all the same.
    for (const set of [[20, 30, 40, 80], [9, 20, 40, 50], [20, 30, 30, 40]]) expect(fixtureSets.map(sortedKey)).toContain(sortedKey(set));
    const shapes = new Set([...ref.earlierSets, ...lengthSets.map(s => [...s.mm]), ...fixtureSets].map(shape));
    for (const mm of authoredLoops) expect(shapes.has(shape(mm)), mm.join(',')).toBe(false);
  });
  it('every length is a whole number of millimetres inside the model lattice', () => {
    for (const mm of authoredLoops) for (const l of mm) { expect(Number.isInteger(l)).toBe(true); expect(l).toBeGreaterThanOrEqual(10); expect(l).toBeLessThanOrEqual(300); }
  });
});

describe('coverage and wording', () => {
  const strings = (v: unknown): string[] => typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [];
  const taskText = (t: Task) => [t.title, t.prompt, ...t.given, ...(t.steps ?? []), t.hint, t.slip, t.explanation, ...t.fields.flatMap(f => [f.label, f.slip ?? '', ...(f.kind === 'choice' ? [...f.options, ...(f.slips ?? [])] : [])]), t.figure?.alt ?? '', t.figure?.caption ?? ''];
  const learnerText = [...strings(overview), ...strings(concepts), ...strings(recap), ...outcomes.map(o => o.text), accuracy, ...all.flatMap(taskText), ...strings({ a: examples.closeNo, b: examples.closeFlatQuestion, c: examples.closeFlatAnswer, d: examples.turnYes, e: examples.turnNoQuestion, f: examples.turnNoAnswer })].filter(s => s && !s.startsWith('/'));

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
  it('no inversion is tied to a named machine other than the station already built (chapter OI-02), and the borderline case is named but never asked about', () => {
    const text = learnerText.join(' ');
    expect(text).not.toMatch(/locomotive|coupling rod|Watt|indicator|wiper|pump|drag.link|parallelogram/i);
    // The beam engine is named once, in the Overview, as the plant visit's own exhibit; it is not called by an inversion name.
    expect(text.match(/beam engine/gi) ?? []).toHaveLength(1);
    for (const s of learnerText.filter(x => /beam/i.test(x))) expect(s).not.toMatch(/crank-rocker|double-crank|double-rocker|inversion/i);
    expect(text).toContain('That borderline is called a change point. The experiment has one to try, and no problem here asks about it.');
    for (const t of all) expect(taskText(t).join(' '), t.id).not.toMatch(/change.point|borderline/i);
  });
  it('engineering names follow the everyday words, once in Concepts and once in the Recap (working conventions C1-01 and C1-17)', () => {
    const inConcepts = strings(concepts).join(' '), inRecap = strings(recap).join(' ');
    for (const [plain, name] of [['shortest-plus-longest rule', 'Grashof’s rule'], ['all links rock', 'triple-rocker']] as const) for (const text of [inConcepts, inRecap]) {
      expect(text.split(name), name).toHaveLength(2);
      expect(text.toLowerCase().indexOf(plain), name).toBeGreaterThanOrEqual(0);
      expect(text.toLowerCase().indexOf(plain), name).toBeLessThan(text.indexOf(name));
    }
    for (const t of all) expect(taskText(t).join(' '), t.id).not.toMatch(/triple-rocker|Grashof/);
    for (const s of learnerText) expect(s).not.toMatch(/counter-?clockwise/i);
  });
  it('every printed sum reproduces from its own printed figures, and every printed cosine gives back the printed angle', () => {
    /** Works a printed expression such as "(100² + 70² − 50²) / (2 × 100 × 70)" or "√7600", by hand-written precedence: + −, then × /, then √ ² cos. */
    const work = (text: string): number => {
      const tokens = text.match(/\d+(?:\.\d+)?|[()+−×/²√°]|cos/g)!; let at = 0;
      const atom = (): number => {
        const t = tokens[at++]!; let v: number;
        if (t === '(') { v = sum(); at++; } else if (t === '√') v = Math.sqrt(atom()); else if (t === 'cos') v = Math.cos(atom() * DEG); else v = Number(t);
        while (tokens[at] === '²' || tokens[at] === '°') { if (tokens[at] === '²') v *= v; at++; }
        return v;
      };
      const product = (): number => { let v = atom(); while (tokens[at] === '×' || tokens[at] === '/') { const op = tokens[at++]; const w = atom(); v = op === '×' ? v * w : v / w; } return v; };
      const sum = (): number => { let v = product(); while (tokens[at] === '+' || tokens[at] === '−') { const op = tokens[at++]; const w = product(); v = op === '+' ? v + w : v - w; } return v; };
      return sum();
    };
    let sums = 0, angles = 0;
    for (const s of new Set(learnerText)) {
      for (const m of s.matchAll(/((?:\(|√)?\d(?:[\d²√+−×()/ .°]|cos )*?)(?: mm)? = (−?\d+(?:\.\d+)?)/g)) {
        if (!/[+−×√²]/.test(m[1]!)) continue;
        const shown = m[2]!.replace('−', '-'), digits = shown.split('.')[1]?.length ?? 0;
        expect(work(m[1]!).toFixed(digits).replace(/^-(0\.?0*)$/, '$1'), s).toBe(shown); sums++;
      }
      for (const m of s.matchAll(/(−?0\.\d+)(?:, so the angle at D is |\. The inverse cosine gives [^:]*: )(\d+\.(\d+))°/g)) { expect((Math.acos(Number(m[1]!.replace('−', '-'))) / DEG).toFixed(m[3]!.length), s).toBe(m[2]); angles++; }
      for (const m of s.matchAll(/(\d+)(?: mm)? is (not less|less|more) than (\d+)\b(?! \+)/g)) { const [a, b] = [Number(m[1]), Number(m[3])]; expect(m[2] === 'less' ? a < b : m[2] === 'more' ? a > b : a >= b, s).toBe(true); }
    }
    for (const t of [...worked, ...practice]) { // the angle at B is printed in the step after its cosine
      const text = t.steps!.join(' '), m = text.match(/= (−?0\.\d+)\. The inverse cosine gives [^:]*: (\d+\.\d)°/);
      if (m) { expect((Math.acos(Number(m[1]!.replace('−', '-'))) / DEG).toFixed(1)).toBe(m[2]); angles++; }
    }
    expect(sums).toBeGreaterThan(30); expect(angles).toBe(6);
  });
  it('sentences are short: none over 30 words, and the worked steps average under 20', () => {
    const sentences = (s: string) => s.split(/(?<=[.?!])\s+/).filter(Boolean), words = (s: string) => s.trim().split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;
    for (const s of learnerText) for (const one of sentences(s)) expect(words(one), one).toBeLessThanOrEqual(30);
    const steps = worked.flatMap(w => w.steps!).flatMap(sentences);
    expect(steps.reduce((n, s) => n + words(s), 0) / steps.length).toBeLessThan(20);
  });
  it('the lab shows authored pages for all six sections, and the Experiment keeps one assembly', () => {
    const lab = readFileSync('topics/M03-four-bar/Lab.tsx', 'utf8'), pages = readFileSync('topics/M03-four-bar/Written.tsx', 'utf8');
    expect(lab + pages).not.toMatch(/not written yet/i);
    expect(lab).toContain('<TryFourBar />');
    expect(lab).toContain('<WrittenSection section={section} />');
    for (const page of ['OverviewPage', 'ConceptsPage', 'SolvePage', 'AssessmentPage', 'RecapPage']) expect(pages).toContain(`<${page} />`);
    for (const set of lengthSets) for (const g of [1, 2, 3, 4]) expect(inputOf(set.mm, g).branch).toBe(1);
  });
});
