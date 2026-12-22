import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import reference from './content-reference.json';
import { ASSESSMENT_NOTE, CASES, T3_GAINS, activityIds, ends, items, learningMap, position, solved } from '../content';
import { EXAMPLE, TOPIC_TITLE, assumptions, checks, concepts, example, overview, recap, symbols } from '../lesson';
import { metadata } from '../topic';
import { markAll } from '../../../src/shared/learning/grade';
import type { Field } from '../../../src/shared/learning/grade';
import { sentences, words } from '../../../src/shared/learning/authoring';
import type { Problem } from '../../../src/shared/learning/types';

// The right-hand sides come from tests/content-reference.json, written by tests/content-reference.mjs: a dependency-free script that does not
// import model.ts (piston pin found on the line by bisection, cosine-rule check, searched dead centres). Lengths in millimetres.
const TOL = 1e-9, close = (a: number, b: number) => Math.abs(a - b) <= TOL + TOL * Math.abs(b);
const DIR = 'topics/M04-single-slider-crank-inversions/';
const all: readonly Problem[] = [...solved, ...items];
const byId = (id: string) => { const p = all.find((x) => x.id === id); if (!p) throw new Error('no problem ' + id); return p; };
type Ref = { given: Record<string, number>; answers: Record<string, number>; choices?: Record<string, string> };
const refs = reference.problems as unknown as Record<string, Ref>;
const printed = (fields: readonly Field[]) => fields.map((x) => (x.kind === 'number' ? x.expected.toFixed(x.decimals) : String(x.answer)));
const withAnswer = (p: Problem, id: string, value: string) => p.fields.map((x, i) => (x.id === id ? value : printed(p.fields)[i]!));

describe('M04 written sections against the independent reference', () => {
  it('the reference file is what the reference script computes', () => {
    const out = execFileSync(process.execPath, [DIR + 'tests/content-reference.mjs', '--check'], { encoding: 'utf8' });
    expect(out).toContain('check passed: 8 problems');
  }, 30000); // a child process: about one second alone, longer when the machine is busy
  it('the reference script does not import the production model or the content', () => {
    const source = readFileSync(DIR + 'tests/content-reference.mjs', 'utf8');
    expect([...source.matchAll(/^import .*$/gm)].map((m) => m[0])).toEqual(["import { readFileSync, writeFileSync } from 'node:fs';"]);
  });
  it('has two worked examples, two practice problems and four questions, with the reference covering every one', () => {
    expect(solved.map((p) => [p.id, p.kind])).toEqual([['M04-P101', 'worked'], ['M04-P103', 'worked'], ['M04-P102', 'practice'], ['M04-P104', 'practice']]);
    expect(items.map((p) => [p.id, p.kind])).toEqual([['M04-P105', 'item'], ['M04-P106', 'item'], ['M04-P107', 'item'], ['M04-P108', 'item']]);
    expect(Object.keys(refs).sort()).toEqual(all.map((p) => p.id).sort());
  });
  for (const p of all) {
    it(`${p.id}: every marked answer equals the reference`, () => {
      const ref = refs[p.id]!;
      expect(p.fields.map((x) => x.id).sort()).toEqual(Object.keys(ref.answers).sort());
      for (const field of p.fields) {
        const want = ref.answers[field.id]!;
        if (field.kind === 'number') expect(close(field.expected, want), `${p.id} ${field.id}: ${field.expected} against ${want}`).toBe(true);
        else {
          expect(field.answer, `${p.id} ${field.id}`).toBe(want);
          // The index alone would stay right if the options were reordered, so the keyed option's words are checked too.
          expect(field.options[field.answer], `${p.id} ${field.id} keyed option`).toBe(ref.choices![field.id]);
        }
      }
    });
    it(`${p.id}: the learner is given the dimensions the reference solved`, () => {
      const text = [p.prompt, ...(p.given ?? []), ...p.fields.map((x) => x.label)].join(' '), g = refs[p.id]!.given;
      for (const [key, value] of Object.entries(g)) expect(text, `${p.id} ${key}`).toContain(key === 'deg' ? `${value}°` : `${value} mm`);
    });
    it(`${p.id}: the printed answers are marked right`, () => { expect(markAll(printed(p.fields), p.fields).allRight).toBe(true); });
  }
  it('the content dimensions are the ones typed in the reference', () => {
    const pairs: [keyof typeof CASES, string][] = [['W1', 'M04-P101'], ['P1', 'M04-P102'], ['W2', 'M04-P103'], ['T1', 'M04-P105'], ['T2', 'M04-P106'], ['T3', 'M04-P107']];
    for (const [key, id] of pairs) expect(CASES[key], id).toEqual(refs[id]!.given);
    // The two reverse problems give model outputs and ask for the lengths; the reference found those lengths by search from the same givens.
    expect(close(ends(CASES.P2.r, CASES.P2.l).stroke, refs['M04-P104']!.given.stroke!)).toBe(true);
    expect(CASES.P2.l).toBe(refs['M04-P104']!.given.l);
    const t4 = ends(CASES.T4.r, CASES.T4.l);
    expect(close(t4.far, refs['M04-P108']!.given.far!)).toBe(true);
    expect(close(t4.near, refs['M04-P108']!.given.near!)).toBe(true);
    expect(T3_GAINS).toEqual([0, 10, 20]);
  });
  it('the worked steps print the reference values', () => {
    const w1 = byId('M04-P101').methods![0]!.steps, a = refs['M04-P101']!.answers;
    expect(w1[1]).toBe(`In triangle OCA: OC = 45 × cos 60° = ${a.oc!.toFixed(2)} mm.`);
    expect(w1[2]).toContain(`= ${a.ac!.toFixed(2)} mm`);
    expect(w1[3]).toContain(`= ${a.cb!.toFixed(2)} mm`);
    expect(w1[4]).toBe('Add the two parts along the line: x = OC + CB = 22.50 + 160.33 = 182.83 mm.');
    expect(a.x!.toFixed(2)).toBe('182.83');
    const w2 = byId('M04-P103').methods![0]!.steps, b = refs['M04-P103']!.answers;
    expect(w2[0]).toContain(`185 + 55 = ${b.far!.toFixed(0)} mm`);
    expect(w2[1]).toContain(`185 − 55 = ${b.near!.toFixed(0)} mm`);
    expect(w2[2]).toBe('Stroke = 240 − 130 = 110 mm. That is twice the 55 mm crank.');
    expect(w2[3]).toContain(`= ${b.mid!.toFixed(0)} mm`);
    expect(w2[4]).toBe(`At 90° OC = 55 × cos 90° = 0, and the crank pin is 55 mm from the line of stroke. So x = 0 + √(185² − 55²) = ${b.quarter!.toFixed(2)} mm.`);
    expect(w2[5]).toContain(`${b.past!.toFixed(2)} mm past mid-stroke`);
    expect([b.quarter!.toFixed(2), b.past!.toFixed(2)]).toEqual(['176.64', '8.36']);
  });
  it('the explanations print the reference values', () => {
    const p1 = refs['M04-P102']!.answers, p2 = refs['M04-P104']!.answers, t1 = refs['M04-P105']!.answers, t2 = refs['M04-P106']!.answers, t3 = refs['M04-P107']!.answers, t4 = refs['M04-P108']!.answers;
    expect(byId('M04-P102').explanation).toBe(`AC = ${p1.ac!.toFixed(1)} mm, CB = ${p1.cb!.toFixed(1)} mm and x = ${p1.x!.toFixed(1)} mm.`);
    expect(byId('M04-P104').explanation).toBe(`The crank is ${p2.crank!.toFixed(0)} mm. The dead centres are ${p2.far!.toFixed(0)} mm and ${p2.near!.toFixed(0)} mm from the crank pivot.`);
    expect(byId('M04-P105').explanation).toContain(`AC = ${t1.ac!.toFixed(1)} mm and x = ${t1.x!.toFixed(1)} mm.`);
    expect(byId('M04-P106').explanation).toContain(`x = ${t2.x!.toFixed(1)} mm. Mid-stroke is at 178 mm`);
    expect(byId('M04-P107').explanation).toContain(`${t3.far!.toFixed(0)} mm and ${t3.near!.toFixed(0)} mm from O. The stroke is ${t3.stroke!.toFixed(0)} mm, and a crank 10 mm longer adds 20 mm`);
    expect(byId('M04-P108').explanation).toBe(`The stroke is ${t4.stroke!.toFixed(0)} mm, the crank ${t4.crank!.toFixed(0)} mm and the rod ${t4.rod!.toFixed(0)} mm.`);
  });
  it('common slips are marked wrong', () => {
    const wrong = (id: string, field: string, value: string) => expect(markAll(withAnswer(byId(id), field, value), byId(id).fields).allRight, `${id} ${field} = ${value}`).toBe(false);
    wrong('M04-P102', 'x', '132.9'); // adding OC although cos 130° is negative
    wrong('M04-P102', 'cb', '115'); // the rod length in place of its part along the line
    wrong('M04-P104', 'crank', '96'); // stroke taken as the crank length
    wrong('M04-P105', 'x', '144.8'); // rod length added to OC
    wrong('M04-P105', 'rod', '0');
    wrong('M04-P106', 'x', '218.1'); // sign of cos 215° lost
    wrong('M04-P106', 'half', '1');
    wrong('M04-P107', 'stroke', '58'); // one crank length
    wrong('M04-P107', 'longer', '1'); // stroke grows by the crank change only
    wrong('M04-P108', 'crank', '88'); // the stroke given as the crank
    wrong('M04-P108', 'rod', '231');
    // A value in metres is refused, and a blank is not marked right.
    wrong('M04-P108', 'rod', '0.187'); wrong('M04-P108', 'rod', '');
  });
  it('an answer rounded to the printed digit is accepted, and half a percent is the limit', () => {
    const p = byId('M04-P102');
    expect(markAll(withAnswer(p, 'x', '91.8'), p.fields).allRight).toBe(true);
    expect(markAll(withAnswer(p, 'x', '92.2'), p.fields).allRight).toBe(true);
    expect(markAll(withAnswer(p, 'x', '92.4'), p.fields).allRight).toBe(false);
  });
});

describe('M04 Concepts examples against the independent reference', () => {
  const ex = reference.example;
  it('the example linkage and its numbers', () => {
    expect(EXAMPLE).toEqual(ex.given);
    for (const [got, want] of [[example.pose.oc, ex.oc], [example.pose.ac, ex.ac], [example.pose.cb, ex.cb], [example.pose.x, ex.x], [example.dead.far, ex.far], [example.dead.near, ex.near],
      [example.dead.stroke, ex.stroke], [example.dead.mid, ex.mid], [example.quarter.x, ex.quarterX]] as [number, number][]) expect(close(got, want), `${got} against ${want}`).toBe(true);
  });
  it('the printed examples carry the reference values', () => {
    const text = (id: string) => concepts.find((c) => c.id === id)!.example!;
    expect(text('position')).toBe(`Example: crank 35 mm, rod 125 mm, θ = 40°. OC = ${ex.oc.toFixed(2)} mm, AC = ${ex.ac.toFixed(2)} mm, CB = ${ex.cb.toFixed(2)} mm, so x = ${ex.x.toFixed(2)} mm.`);
    expect(text('ends')).toBe(`Example: crank 35 mm, rod 125 mm. The dead centres are at ${ex.far.toFixed(0)} mm and ${ex.near.toFixed(0)} mm from O. The stroke is ${ex.stroke.toFixed(0)} mm.`);
    expect(text('quarter')).toBe(`Example: crank 35 mm, rod 125 mm. At 90° x = ${ex.quarterX.toFixed(0)} mm, which is ${ex.pastMid.toFixed(0)} mm past mid-stroke at ${ex.mid.toFixed(0)} mm. The piston moves ${ex.firstQuarter.toFixed(0)} mm in the first quarter turn and ${ex.secondQuarter.toFixed(0)} mm in the second.`);
    expect((ex.oc + ex.cb).toFixed(2)).toBe(ex.x.toFixed(2));
  });
  it('the unmarked checks agree with the model: a quarter turn is past mid-stroke and a longer rod leaves the stroke alone', () => {
    for (const c of [CASES.W1, CASES.W2, CASES.T3, EXAMPLE]) expect(position(c.r, c.l, 90).x).toBeLessThan(ends(c.r, c.l).mid);
    expect(checks.quarter.options[checks.quarter.answer]).toBe('Already past mid-stroke');
    expect(close(ends(35, 125).stroke, ends(35, 155).stroke)).toBe(true);
    expect(checks.rod.options[checks.rod.answer]).toBe('It stays the same');
  });
});

describe('M04 lesson structure and scope', () => {
  it('each objective has one activity, one worked example, one practice problem and two questions', () => {
    expect(learningMap.map((m) => m.objective)).toEqual(metadata.objectives.map((o) => o.id));
    expect(new Set(learningMap.map((m) => m.activity))).toEqual(new Set(activityIds));
    for (const m of learningMap) {
      expect(byId(m.worked)).toMatchObject({ kind: 'worked', lo: m.objective });
      expect(byId(m.practice)).toMatchObject({ kind: 'practice', lo: m.objective });
      expect(m.questions).toHaveLength(2);
      for (const q of m.questions) expect(byId(q)).toMatchObject({ kind: 'item', lo: m.objective });
    }
    expect(recap.recall.map((r) => r.objective)).toEqual(metadata.objectives.map((o) => o.id));
    // Solved problems pairs worked[i] with practice[i]; each pair must serve one objective.
    const worked = solved.filter((p) => p.kind === 'worked'), practice = solved.filter((p) => p.kind === 'practice');
    worked.forEach((w, i) => expect(practice[i]!.lo).toBe(w.lo));
  });
  it('worked examples reveal steps and practice problems give a hint', () => {
    for (const p of solved) {
      if (p.kind === 'worked') { expect(p.methods).toHaveLength(1); expect(p.methods![0]!.steps.length).toBeGreaterThanOrEqual(5); }
      else expect(p.hint).toBeTruthy();
    }
    for (const p of items) { expect(p.slip.length).toBeGreaterThan(20); expect(p.explanation.length).toBeGreaterThan(20); }
  });
  it('a question states its crank angle the way the worked examples do, and its feedback gives no answer away', () => {
    const reference = 'measured from the line of stroke with 0° pointing at the piston';
    for (const p of all) if ('deg' in refs[p.id]!.given && p.id !== 'M04-P103') expect(p.given!.join(' '), p.id).toContain(reference);
    for (const p of items) {
      expect(p.hint, p.id).toBeUndefined(); // the shared page shows no hint for a question
      expect(p.slip, p.id).not.toMatch(/[=√²]|\d/); // no formula, no number
      expect(p.slip, p.id).not.toMatch(/both ends|twice|double|half/i); // and not the step of reasoning that gives the answer
      for (const x of p.fields) if (x.kind === 'choice') for (const o of x.options) expect(p.slip, p.id).not.toContain(o.replace(/\.$/, ''));
    }
    // Measuring from the side away from the piston gives these values; both are refused.
    expect(markAll(withAnswer(byId('M04-P105'), 'x', '120.1'), byId('M04-P105').fields).allRight).toBe(false);
    expect(markAll(withAnswer(byId('M04-P106'), 'x', '218.1'), byId('M04-P106').fields).allRight).toBe(false);
  });
  it('the reading pages do not send the learner to something that is not there', () => {
    // The Experiment has a fixed rod, so the Overview may only promise a test of the crank guess there.
    expect(overview.guess).not.toMatch(/rod/i);
    expect(overview.guessNote).toMatch(/Concepts then asks whether a longer rod/);
    // The next topic's Experiment is on the development branch; its Overview is a separate change.
    expect(recap.next.to).toBe('/lab/M05/experiment');
    expect(readFileSync('topics/M05-quick-return-mechanisms/Lab.tsx', 'utf8')).toContain("section==='experiment'");
    // The quarter-turn gist must not read as "not there yet", which is one of the wrong options below it.
    const gist = concepts.find((c) => c.id === 'quarter')!.gist;
    expect(gist).not.toMatch(/does not reach|not yet/i);
    for (const o of checks.quarter.options) expect(gist).not.toContain(o);
  });
  it('the topic style still finds the shared parts it restyles', () => {
    const css = readFileSync(DIR + 'reading.css', 'utf8'), shared = readFileSync('src/shared/learning/Learning.tsx', 'utf8');
    expect(css).toContain('.slider-lesson [data-testid=lrn-parts]{display:none}');
    expect(shared).toContain('data-testid="lrn-parts"');
    expect(css).toContain('.slider-lesson :is(.lrn-option,.sc-option) input[type=radio]{appearance:none;flex:none;width:44px;height:44px');
    expect(shared).toContain('className="lrn-option"');
    expect(readFileSync(DIR + 'Lab.tsx', 'utf8')).toContain('className="slider-lesson"');
    expect(readFileSync(DIR + 'Sections.tsx', 'utf8')).toContain("className={'sc-option'");
  });
  it('every rule of the topic style is scoped to the reading pages or to the lesson root', () => {
    const css = readFileSync(DIR + 'reading.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const lists = [...css.matchAll(/([^{}]+)\{/g)].map((m) => m[1]!.trim()).filter((x) => !x.startsWith('@'));
    const selectors = lists.flatMap((list) => list.split(/,(?![^(]*\))/).map((x) => x.trim()));
    expect(selectors.length).toBeGreaterThan(60);
    for (const x of selectors) expect(x, x).toMatch(/^\.(sc-read|slider-lesson)(?![\w-])/);
    // The three reading pages and the lesson root carry those two classes.
    expect(readFileSync(DIR + 'Sections.tsx', 'utf8').match(/<div className="sc-read"/g)).toHaveLength(3);
  });
  // Every string a learner can read, gathered from the data (keys that are never shown are left out).
  const HIDDEN = new Set(['id', 'lo', 'objective', 'to', 'figure', 'check', 'kind', 'unit', 'activity']);
  const strings: string[] = [];
  const gather = (v: unknown): void => {
    if (typeof v === 'string') strings.push(v);
    else if (Array.isArray(v)) v.forEach(gather);
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!HIDDEN.has(k)) gather(x);
  };
  gather([overview, concepts, symbols, checks, assumptions, recap, solved, items, ASSESSMENT_NOTE, TOPIC_TITLE, learningMap.map((m) => m.activityName)]);
  it('learner text carries no internal identifier', () => {
    expect(strings.length).toBeGreaterThan(150);
    for (const s of strings) expect(s, s).not.toMatch(/\b[MKGCFDV]\d{2}\b|\bLO\d|\bOI-\d|\bP\d{3}\b|SSOT|\[New\]|fixture/);
  });
  it('stays inside the open faculty items: no machine is tied to a fixed link, and the 50 mm crank is not used', () => {
    for (const s of strings) expect(s, s).not.toMatch(/inversion|oscillating|rotary|pendulum|hand pump|Gnome|Whitworth|Bull engine/i);
    const cranks = [EXAMPLE.r, ...Object.values(CASES).map((c) => c.r)];
    expect(cranks).not.toContain(50);
    // Newly authored dimensions: none repeats a crank and rod pair of the Experiment and the station (30, 40 or 50 mm with a 140 mm rod).
    for (const c of [EXAMPLE, ...Object.values(CASES)]) expect(c.l).not.toBe(140);
    for (const s of strings) expect(s, s).not.toMatch(/(?<![\d.])50 mm\b/);
  });
  it('no speed, force or pressure is claimed in a problem', () => {
    for (const p of all) for (const s of [p.prompt, ...(p.given ?? []), p.slip, p.explanation, p.hint ?? '', ...(p.methods ?? []).flatMap((m) => m.steps)]) expect(s, s).not.toMatch(/speed|velocity|force|pressure|torque|rev\/min|rad\/s/i);
  });
  it('sentences are short enough to read: 30 words or fewer', () => {
    for (const s of strings) for (const x of sentences(s)) expect(words(x), x).toBeLessThanOrEqual(30);
  });
  it('the scope note says what is left out, and the lab page has no unwritten section', () => {
    expect(overview.scope).toContain('still to come');
    expect(recap.limits).toContain('not covered yet');
    const lab = readFileSync(DIR + 'Lab.tsx', 'utf8');
    expect(lab).not.toContain('not written yet');
    for (const part of ['<Overview />', '<Concepts />', '<SolvePage', '<AssessmentPage', '<Recap />', '<TrySliderCrank />']) expect(lab).toContain(part);
  });
});
