import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import reference from './content-reference.json';
import { FIELD_HELP, items, optionKeys, solved } from '../content';
import type { MobilityProblem } from '../content';
import { activityIds, concepts, examples, jointTable, learningMap, overview, practiceIds, prediction, questionIds, recap, slips, workedIds } from '../lesson';
import { CASES, caseById } from '../model';
import { MECHANISMS } from '../mechanisms';
import { LAYOUTS, letterOf, sketchFor } from '../sketches';
import { adviceFor } from '../Problems';
import { metadata } from '../topic';
import { markAll, printAnswer } from '../../../src/shared/learning/grade';
import { sentences, words } from '../../../src/shared/learning/authoring';

const all: readonly MobilityProblem[] = [...solved, ...items];
const expected = reference.problems as Record<string, Record<string, string>>;
/** What the lesson marks right: the number of a count, and for a choice the key of its right option (the reference never sees a sentence). */
const printed = (p: MobilityProblem) => Object.fromEntries(p.fields.map((f) => [f.id, f.kind === 'number' ? printAnswer(f) : optionKeys(f)[f.answer]]));
interface Facts { places: { letter: string; kind: string; links: number }[]; count?: { links: number; joints: number; contacts: number; mobility: number }; motion?: { freedoms: number; moving: string[] }; numbers: number[] }
const facts = reference.facts as unknown as Record<string, Facts>;
const KIND = { R: 'pin', P: 'slide', H: 'touch' } as const;
const partName = (caseId: string, body: number) => (body === 0 ? 'frame' : LAYOUTS[caseId]!.names[body]!.replace(/^the /, ''));
/** The rank route of the reference script (it never uses the counting formula), run on mechanisms sent to it as data. */
function rankRoute(asked: readonly { id: string; parts: string[]; joints: unknown[] }[]): Record<string, { freedoms: number; moving: string[] }> {
  return JSON.parse(execFileSync(process.execPath, ['topics/M02-mobility-mechanisms/tests/reference.mjs', '--motion'], { encoding: 'utf8', input: JSON.stringify(asked) }));
}
/** A drawing of the lesson as the rank route reads it: the case's own incidence at the places and directions of the layout. */
function drawn(caseId: string) {
  const k = caseById(caseId)!, layout = LAYOUTS[caseId]!;
  return { id: caseId, parts: Array.from({ length: k.n }, (_, b) => partName(caseId, b)),
    joints: k.joints.map((j) => ({ letter: letterOf(j.id), kind: KIND[j.type], at: layout.at[j.id], deg: layout.angle?.[j.id] ?? 0, parts: j.members.map((b) => partName(caseId, b)) })) };
}
/** Feedback after a check of these typed answers. */
const said = (p: MobilityProblem, values: readonly string[]) => adviceFor(p, markAll(values, p.fields), values);
const answered = [...solved.filter((x) => x.kind === 'practice'), ...items];
const rightValues = (p: MobilityProblem) => p.fields.map((f) => (f.kind === 'number' ? String(f.expected) : String(f.answer)));
/** Every sentence a learner can read in the written sections. */
const learnerText = (): string[] => [
  overview.heading, ...overview.paragraphs, overview.tryFirst, overview.before, overview.scope, overview.figure.title,
  ...concepts.flatMap((c) => [c.title, c.gist, ...c.body, ...(c.list ?? []), ...(c.figure ? [c.figure.title] : [])]),
  ...jointTable.head, ...jointTable.rows.flat(), ...slips.flat(), prediction.question, ...prediction.options, prediction.after,
  recap.takeAway, ...recap.ideas, ...recap.table.flat(), ...recap.answer, ...recap.limits, ...recap.recall.flatMap((r) => [r.prompt, r.answer]), ...recap.glossary.flat(), recap.next.title,
  ...all.flatMap((p) => [p.title, p.prompt, ...(p.given ?? []), p.hint ?? '', ...Object.values(p.slips), ...Object.values(p.picked), p.explanation, ...(p.methods ?? []).flatMap((m) => m.steps), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])])]),
  ...Object.values(FIELD_HELP), ...Object.keys(LAYOUTS).flatMap((id) => sketchFor(id).words)
].filter(Boolean);

describe('M02 written sections against the independent reference (tests/reference.mjs)', () => {
  it('the reference script agrees with itself (hand, ledger and rank routes) and with the committed file', () => {
    const out = execFileSync(process.execPath, ['topics/M02-mobility-mechanisms/tests/reference.mjs', '--check'], { encoding: 'utf8' });
    expect(out).toContain('16 problems and 5 quoted counts agree by hand and by the ledger');
  });
  it('has four worked examples, four practice problems and eight questions with their stable ids', () => {
    expect(solved.map((p) => p.id)).toEqual([...workedIds, ...practiceIds]);
    expect(solved.map((p) => p.kind)).toEqual(['worked', 'worked', 'worked', 'worked', 'practice', 'practice', 'practice', 'practice']);
    expect(items.map((p) => p.id)).toEqual([...questionIds]);
    expect(items.every((p) => p.kind === 'item')).toBe(true);
    expect(Object.keys(expected).sort()).toEqual(all.map((p) => p.id).sort());
  });
  for (const p of all) {
    it(`${p.id}: every marked answer equals the reference`, () => {
      expect(printed(p)).toEqual(expected[p.id]);
      for (const f of p.fields) if (f.kind === 'choice') expect(optionKeys(f), `${p.id} ${f.id}`).toHaveLength(f.options.length);
    });
  }
  it('each joint of a problem joins as many links as the reference says: the per-pin numbers in the steps are read from these cases', () => {
    for (const p of all) {
      const k = caseById(p.caseId)!;
      expect(k.joints.map((j) => ({ letter: letterOf(j.id), kind: KIND[j.type], links: j.members.length })), p.id).toEqual(facts[p.id]!.places);
    }
  });
  it('every number a step, an explanation, a hint or a slip states is a count of that mechanism or a constant of the rule', () => {
    const WORD: Record<string, number> = { four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
    for (const p of all) {
      const allowed = new Set(facts[p.id]!.numbers), text = [p.hint ?? '', ...Object.values(p.slips), ...Object.values(p.picked), p.explanation, ...(p.methods ?? []).flatMap((m) => m.steps)].join(' ');
      const stated = [...text.matchAll(/\d+/g)].map((m) => Number(m[0])).concat([...text.matchAll(/\b(four|five|six|seven|eight|nine|ten)\b/gi)].map((m) => WORD[m[1]!.toLowerCase()]!));
      for (const n of stated) expect(allowed.has(n), `${p.id} states ${n}`).toBe(true);
    }
  });
  it('the counts quoted in the reading text equal the reference', () => {
    const quoted = reference.quoted as Record<string, { links: number; joints: number; contacts: number; mobility: number }>;
    for (const [name, c] of Object.entries(examples)) expect({ links: c.n, joints: c.j1, contacts: c.j2, mobility: c.mobility }, name).toEqual(quoted[name]);
    expect(concepts[4]!.body.at(-1)).toContain('M = 3 × 3 − 2 × 4 = 9 − 8 = 1');
    expect(Object.keys(examples).sort()).toEqual(Object.keys(quoted).sort());
    // The repeated bar counts 0 and still moves (the reference marks it special, so its rank route gives 1). The text must say both.
    expect(concepts.at(-1)!.body.find((x) => x.startsWith('A repeated bar'))).toMatch(/n = 5 and j₁ = 6, so M = 3 × 4 − 2 × 6 = 12 − 12 = 0, and yet it still moves\.$/);
    // A cylinder adds two links and three joints, and the mobility of the arm does not change.
    expect([quoted.armWithCylinder!.links - quoted.arm!.links, quoted.armWithCylinder!.joints - quoted.arm!.joints, quoted.armWithCylinder!.mobility - quoted.arm!.mobility]).toEqual([2, 3, 0]);
    expect(recap.answer[1]).toContain('would add 2 links, its tube and its rod, and 3 joints, a pin at each end and a slide. That changes M by 3 × 2 − 2 × 3 = 6 − 6 = 0.');
    expect(recap.answer[1]).toContain('M = 3 × 3 − 2 × 3 = 9 − 6 = 3');
    expect(recap.answer[2]).toContain('M = 3 × 3 − 2 × 4 = 9 − 8 = 1');
  });
});

describe('M02 marking', () => {
  it('the right answers are marked right, and each counts as a whole number with no tolerance', () => {
    for (const p of all) {
      expect(markAll(rightValues(p), p.fields).allRight, p.id).toBe(true);
      p.fields.forEach((f, i) => {
        if (f.kind !== 'number') return;
        expect(f.integer, `${p.id} ${f.id}`).toBe(true);
        for (const wrong of [f.expected + 1, f.expected - 1, f.expected + 0.4]) expect(markAll(rightValues(p).map((v, k) => (k === i ? String(wrong) : v)), p.fields).allRight, `${p.id} ${f.id} ${wrong}`).toBe(false);
      });
    }
  });
  it('a minus sign typed either way is read, and a mobility of 1 is refused where the count is -1', () => {
    const p = solved.find((x) => x.id === 'M02-P004')!, at = p.fields.findIndex((f) => f.id === 'mobility');
    for (const typed of ['-1', '−1']) expect(markAll(rightValues(p).map((v, k) => (k === at ? typed : v)), p.fields).allRight, typed).toBe(true);
    expect(markAll(rightValues(p).map((v, k) => (k === at ? '1' : v)), p.fields).allRight).toBe(false);
  });
  it('every wrong choice is refused', () => {
    for (const p of all) p.fields.forEach((f, i) => {
      if (f.kind !== 'choice') return;
      expect(f.options.length).toBeGreaterThanOrEqual(2);
      expect(new Set(f.options).size).toBe(f.options.length);
      f.options.forEach((_, o) => expect(markAll(rightValues(p).map((v, k) => (k === i ? String(o) : v)), p.fields).allRight, `${p.id} ${f.id} option ${o}`).toBe(o === f.answer));
    });
  });
  it('feedback names the first field to look at and its method, and never prints the answer', () => {
    for (const p of [...solved.filter((x) => x.kind === 'practice'), ...items]) {
      expect(said(p, p.fields.map(() => ''))).toBe('Fill in every answer, then check.');
      p.fields.forEach((f, i) => {
        const values = rightValues(p).map((v, k) => (k !== i ? v : f.kind === 'number' ? String(f.expected + 1) : String((f.answer + 1) % f.options.length)));
        const line = said(p, values), help = f.kind === 'choice' ? p.picked[optionKeys(f)[Number(values[i])]!] : p.slips[f.id] ?? FIELD_HELP[f.id];
        expect(help, `${p.id} ${f.id}`).toBeTruthy();
        // A label that is itself a question keeps its question mark and gets no colon after it.
        expect(line).toBe(`Not yet. ${f.label}${/\?$/.test(f.label) ? '' : ':'} ${help}`);
        expect(line).not.toMatch(/[?.!:]:/);
      });
      const typed = rightValues(p).map((v, k) => (k === 0 ? 'four' : v));
      expect(said(p, typed)).toContain('type a whole number');
    }
  });
  it('every slip of a problem can be reached: it belongs to one of its number answers', () => {
    for (const p of [...solved.filter((x) => x.kind === 'practice'), ...items]) {
      expect(Object.keys(p.slips).length + Object.keys(p.picked).length, p.id).toBeGreaterThan(0);
      for (const id of Object.keys(p.slips)) expect(p.fields.some((f) => f.id === id && f.kind === 'number'), `${p.id} ${id}`).toBe(true);
    }
    // The loose bar counted as a link: the advice is about what belongs to the mechanism, not about the frame.
    const q4 = items.find((x) => x.id === 'M02-P012')!;
    expect(said(q4, ['3', '1'])).toContain('only if joints connect it to the frame');
    expect(said(q4, ['3', '1'])).not.toContain(FIELD_HELP.links!);
  });
  it('every wrong option has feedback of its own, which names the mistake behind it and never the right option', () => {
    for (const p of answered) {
      const wrong: string[] = [];
      p.fields.forEach((f, i) => {
        if (f.kind !== 'choice') return;
        f.options.forEach((_, o) => {
          if (o === f.answer) return;
          const key = optionKeys(f)[o]!, line = said(p, rightValues(p).map((v, k) => (k === i ? String(o) : v)));
          wrong.push(key);
          expect(p.picked[key], `${p.id} ${key}`).toMatch(/^You (gave|took|tied|counted|merged) /);
          expect(line, `${p.id} ${key}`).toContain(p.picked[key]!);
          expect(line).not.toContain(f.options[f.answer]!);
        });
      });
      expect(Object.keys(p.picked).sort(), p.id).toEqual(wrong.sort());
      expect(new Set(Object.values(p.picked)).size, p.id).toBe(wrong.length);
    }
  });
  it('no question gives its answer away in the stem or in an option', () => {
    const at = (caseId: string) => items.find((p) => p.caseId === caseId)!;
    // The disk: its two freedoms are what the learner has to find, so the stem does not list them.
    expect(at('F06').prompt).not.toMatch(/\bspin|\bturn|\bslide and\b/);
    // The loose bar: the right option does not repeat the fact in the stem that decides it.
    expect(at('F12').prompt).toContain('has no joint');
    for (const f of at('F12').fields) if (f.kind === 'choice') for (const o of f.options) expect(o).not.toMatch(/joint/);
    // The straight bars: no option prints the count, which is another answer of the same question, and the right one is not the longest.
    const trust = at('F14').fields.find((f) => f.id === 'trust')!;
    if (trust.kind !== 'choice') throw new Error('choice expected');
    for (const o of trust.options) expect(o).not.toMatch(/\d/);
    expect(trust.options[trust.answer]!.length).toBeLessThan(Math.max(...trust.options.map((o) => o.length)));
  });
  it('an assessment hint does not say which kind a joint of the question is: sorting the joints is the task', () => {
    for (const p of items) expect(p.hint, p.id).not.toMatch(/\b(is|are) (a|an|the|its own)? ?(contact|slide|pin) joints?\b|\bown (slide|pin|contact) joint\b/i);
  });
  it('feedback on a choice whose label is a question reads as two sentences, with no colon after the question mark', () => {
    const p = solved.find((x) => x.id === 'M02-P007')!, i = p.fields.findIndex((f) => f.id === 'free'), f = p.fields[i]!;
    const values = rightValues(p).map((v, k) => (k === i && f.kind === 'choice' ? String((f.answer + 1) % f.options.length) : v));
    expect(said(p, values)).toBe('Not yet. Which part can move? You took the arm to swing because M is not 0. The track keeps the centre of the disk at one height. Ask what that does to the arm.');
  });
  it('a hint or a slip never states the mobility or the full count of its own problem', () => {
    for (const p of [...solved.filter((x) => x.kind === 'practice'), ...items]) for (const text of [p.hint ?? '', ...Object.values(p.slips), ...Object.values(p.picked)]) {
      expect(text.length, p.id).toBeGreaterThan(10);
      expect(text, p.id).not.toMatch(/M = [−-]?\d+(?![\d(])|\b\d+ (links|joints|pins)\b/);
    }
  });
});

describe('M02 lesson structure (master L1, L2; audit plan D.7)', () => {
  it('maps each objective of the manifest to one activity, worked examples, practice problems and at least two questions', () => {
    expect(learningMap.map((m) => m.objective)).toEqual(metadata.objectives.map((o) => o.id));
    expect(new Set(learningMap.map((m) => m.activity))).toEqual(new Set(activityIds));
    for (const m of learningMap) {
      expect(m.worked.length).toBeGreaterThanOrEqual(1);
      expect(m.practice.length).toBeGreaterThanOrEqual(1);
      expect(m.questions.length).toBeGreaterThanOrEqual(2);
      for (const id of [...m.worked, ...m.practice, ...m.questions]) expect(all.find((p) => p.id === id)!.lo, id).toBe(m.objective);
    }
    expect(learningMap.flatMap((m) => [...m.worked, ...m.practice, ...m.questions]).sort()).toEqual(all.map((p) => p.id).sort());
  });
  it('each practice problem follows a worked example of the same objective, and practice and questions offer a hint', () => {
    const worked = solved.filter((p) => p.kind === 'worked'), practice = solved.filter((p) => p.kind === 'practice');
    worked.forEach((w, i) => { expect(practice[i]!.lo).toBe(w.lo); expect(w.methods![0]!.steps.length).toBeGreaterThanOrEqual(4); });
    for (const p of [...practice, ...items]) { expect(p.hint, p.id).toBeTruthy(); expect(p.explanation.length, p.id).toBeGreaterThan(20); }
  });
  it('every problem uses its own case of the model table, and no question repeats a shape the Experiment shows', () => {
    const table = new Set(CASES.map((k) => k.id));
    expect(new Set(all.map((p) => p.caseId)).size).toBe(all.length);
    for (const p of all) expect(table.has(p.caseId), p.id).toBe(true);
    const shown = new Set(MECHANISMS.map((m) => m.caseRecord.id));
    for (const p of items) expect(shown.has(p.caseId), p.id).toBe(false);
  });
  it('Concepts has seven ideas, each with a one-sentence gist; Recap has the take-away, the table, limits and recall for both objectives', () => {
    expect(concepts).toHaveLength(7);
    for (const c of concepts) { expect(sentences(c.gist), c.title).toHaveLength(1); expect(c.body.length).toBeGreaterThanOrEqual(3); }
    expect(recap.takeAway).toBe('Mobility is the number of separate inputs needed to hold every link in place.');
    expect(recap.table).toHaveLength(6);
    expect(recap.limits.length).toBeGreaterThanOrEqual(3);
    expect(new Set(recap.recall.map((r) => r.objective))).toEqual(new Set(metadata.objectives.map((o) => o.id)));
    // The caveat that a count can fail for special geometry stays visible (chapter SSOT, M02 open item).
    expect(concepts.at(-1)!.title).toBe('When the count can mislead');
    expect(recap.ideas.at(-1)).toContain('first check');
    // The Overview asks a question and says the Recap answers it; the first answer is that one.
    expect(overview.tryFirst).toContain('can the stick still move?');
    expect(recap.answer[0]).toContain('yes, the stick can still move');
    // The two counting slips say what goes wrong and by how much; each is true only of the mobility.
    expect(slips[0]![1]).toContain('the mobility comes out three too low');
    expect(slips[1]![1]).toContain('the mobility comes out two too high');
  });
});

describe('M02 learner wording', () => {
  const text = learnerText();
  it('carries no internal identifier', () => {
    for (const s of text) expect(s, s).not.toMatch(/\b(?:[FMKE]\d{1,2}|J\d|LO\d|M02-\w+|OI-\d+)\b/);
  });
  it('gives the engineering name of the count once in Concepts and once in the glossary, after the words "mobility count" (working decision on card C1-01, provisional until faculty ratify it)', () => {
    const NAME = /mobility count\b[^]*\bKutzbach criterion\b/i, holds = (xs: readonly string[]) => xs.filter((s) => /kutzbach/i.test(s));
    const inConcepts = holds(concepts.flatMap((c) => [c.title, c.gist, ...c.body, ...(c.list ?? [])])), inGlossary = holds(recap.glossary.map((row) => row.join(': ')));
    expect(inConcepts).toHaveLength(1);
    expect(inConcepts[0]).toMatch(NAME);
    expect(inGlossary).toHaveLength(1);
    expect(inGlossary[0]).toMatch(NAME);
    expect(text.join(' ').match(/kutzbach/gi)).toHaveLength(2); // and nowhere else in the written sections
    for (const s of text) expect(s, s).not.toMatch(/gr[uü]e?bler|grashof/i);
  });
  it('explains a word before it is used: input, joint, cam and follower, the bars of a four-bar, nominal, and a hand in the guess', () => {
    const before = (list: readonly string[], definition: string, use: RegExp) => {
      const at = list.findIndex((s) => s.includes(definition)); // the paragraph that explains the word; no earlier one may use it
      expect(at, definition).toBeGreaterThanOrEqual(0);
      expect(list.slice(0, at).join(' '), definition).not.toMatch(use);
    };
    const reading = concepts.flatMap((c) => [c.gist, ...c.body]);
    before(overview.paragraphs, 'An input is one motion that you control.', /\binputs?\b/);
    expect(overview.before).toContain('a joint is a connection between two links');
    before(reading, 'A cam is a turning part with a shaped edge, and the follower is the part that the edge pushes.', /\b(cam|follower)\b/i);
    before(reading, 'The crank is the bar you turn. The rocker is the bar on the other fixed pin, which swings. The coupler joins the two.', /\b(crank|rocker|coupler)\b/i);
    before(reading, 'the nominal mobility, which means the mobility before the real shape is checked', /\bnominal\b/i);
    expect(prediction.question).toMatch(/^Think of each input as one hand that holds a bar still\./);
  });
  it('the caveats name a freedom that belongs to one part only, as the disk of the practice problem has', () => {
    expect(concepts.at(-1)!.body.some((x) => x.includes('disk or a roller') && x.includes('does not say which part a freedom belongs to'))).toBe(true);
  });
  it('keeps every sentence to 30 words or fewer', () => {
    for (const s of text) for (const x of sentences(s)) expect(words(x), x).toBeLessThanOrEqual(30);
  });
});

describe('M02 lesson drawings', () => {
  it('each drawing is built from its counted case: one letter per joint place, one pin per pin joint, a name for every moving part', () => {
    for (const [id, layout] of Object.entries(LAYOUTS)) {
      const k = caseById(id)!, s = sketchFor(id);
      expect(k, id).toBeTruthy();
      expect(s.shapes.filter((x) => x.kind === 'letter').map((x) => (x.kind === 'letter' ? x.text : '')), id).toEqual(k.joints.map((j) => letterOf(j.id)));
      expect(s.shapes.filter((x) => x.kind === 'pin'), id).toHaveLength(k.joints.filter((j) => j.type === 'R').length);
      expect(s.shapes.filter((x) => x.kind === 'touch'), id).toHaveLength(k.joints.filter((j) => j.type === 'H').length);
      expect(s.shapes.filter((x) => x.kind === 'support'), id).toHaveLength(k.joints.filter((j) => j.type === 'R' && j.members.includes(0)).length);
      // Every moving part is drawn exactly once as a body (bars reaching out from a block belong to that block).
      const bodies = new Set(s.shapes.flatMap((x) => (x.kind === 'bar' || x.kind === 'disk' || x.kind === 'block' ? [x.body] : [])));
      expect([...bodies].sort(), id).toEqual(Array.from({ length: k.n - 1 }, (_, b) => b + 1));
      expect(Object.keys(layout.names).map(Number).sort(), id).toEqual(Array.from({ length: k.n - 1 }, (_, b) => b + 1));
      expect(s.box.w, id).toBeGreaterThan(1);
      expect(s.box.h, id).toBeGreaterThan(1);
      for (const x of s.shapes) for (const v of Object.values(x).flat(2)) if (typeof v === 'number') expect(Number.isFinite(v), id).toBe(true);
    }
  });
  it('the two blocks of the guide question meet at a rounded nose, not face to face', () => {
    const s = sketchFor('F19'), nose = s.shapes.find((x) => x.kind === 'disk');
    expect(nose && nose.kind === 'disk' && nose.body).toBe(1);
    const touch = s.shapes.find((x) => x.kind === 'touch');
    // The contact point lies on the nose and on the left face of the right block.
    expect(nose && nose.kind === 'disk' && touch && touch.kind === 'touch' && Math.hypot(touch.p[0] - nose.c[0], touch.p[1] - nose.c[1])).toBeCloseTo(nose && nose.kind === 'disk' ? nose.r : -1, 9);
    expect(s.shapes.filter((x) => x.kind === 'foot' || x.kind === 'bar')).toHaveLength(0);
    expect(items.find((p) => p.caseId === 'F19')!.prompt).toContain('rounded nose');
    // The nose is no taller than its block, sits on the block's end face, and stays clear of the guide the blocks stand on.
    const block = s.shapes.find((x) => x.kind === 'block' && x.body === 1);
    if (!nose || nose.kind !== 'disk' || !block || block.kind !== 'block') throw new Error('nose and block expected');
    expect(nose.r).toBeLessThanOrEqual(block.h / 2);
    expect(nose.c[1]).toBeCloseTo(block.c[1], 9);
    expect(nose.c[0]).toBeCloseTo(block.c[0] + block.w / 2, 9);
    for (const t of s.shapes) if (t.kind === 'track') expect(Math.min(t.a[1], t.b[1])).toBeLessThanOrEqual(nose.c[1] - nose.r);
  });
  it('the words under a drawing list every joint with the parts it joins, and a part with no joint', () => {
    expect(sketchFor('F03').words).toEqual(['Pin A joins the frame and the left bar.', 'Pin B joins the frame and the right bar.', 'Pin C joins the left bar, the right bar and the third bar.']);
    expect(sketchFor('F13').words).toEqual(['Pin A joins the frame and the cam.', 'Slide B joins the frame and the follower.', 'Contact C joins the cam and the follower.']);
    expect(sketchFor('F12').words).toEqual(['Pin A joins the frame and the pinned bar.', 'The loose bar has no joint.']);
  });
  it('every problem and every figure of the reading text has a drawing', () => {
    for (const id of [...all.map((p) => p.caseId), overview.figure.caseId, ...concepts.flatMap((c) => (c.figure ? [c.figure.caseId] : []))]) expect(() => sketchFor(id), id).not.toThrow();
    expect(() => sketchFor('F99')).toThrow();
  });
});

describe('M02 styles of the written sections', () => {
  const css = readFileSync('topics/M02-mobility-mechanisms/lesson.css', 'utf8').replace(/\r\n/g, '\n');
  const block = css.slice(css.indexOf('/* ---- Written sections')).replace(/\/\*[^]*?\*\//g, '');
  it('every rule added for the written sections is scoped to their wrapper, so none can reach the Experiment or the Plant station', () => {
    const selectors = [...block.matchAll(/(?:^|[{}])\s*([^{}@]+)\{/g)].flatMap((m) => m[1]!.split(',')).map((s) => s.trim());
    expect(selectors.length).toBeGreaterThan(100);
    for (const s of selectors) expect(s.startsWith('.mob-written '), s).toBe(true);
    expect(block).not.toContain('.mobility-lesson');
  });
  it('the Experiment and the Plant station do not sit inside that wrapper', () => {
    for (const file of ['TryMobility.tsx', 'Plant.tsx', 'PlantOverlay.tsx', 'PlantScene.tsx']) expect(readFileSync('topics/M02-mobility-mechanisms/' + file, 'utf8'), file).not.toContain('mob-written');
    const lab = readFileSync('topics/M02-mobility-mechanisms/Lab.tsx', 'utf8');
    expect(lab.indexOf('<TryMobility />')).toBeLessThan(lab.indexOf('className="mob-written"'));
  });
});

describe('M02 real motion: what the lesson says can move, against a calculation that never uses the counting formula', () => {
  const counted = all.filter((p) => p.motion);
  it('every counted problem says what can move, and the reference agrees on its own geometry', () => {
    expect(all.filter((p) => !p.motion).map((p) => p.id)).toEqual(['M02-P012']); // the loose bar: nothing is counted there
    for (const p of counted) {
      const said = { freedoms: p.motion!.freedoms, moving: p.motion!.moving.map((b) => partName(p.caseId, b)) };
      expect(said, p.id).toEqual(facts[p.id]!.motion);
    }
  });
  it('the drawing of each problem, read at the places where it is drawn, can move in exactly the way the lesson says', () => {
    const got = rankRoute(counted.map((p) => drawn(p.caseId)));
    for (const p of counted) expect(got[p.caseId], `${p.id} as drawn`).toEqual({ freedoms: p.motion!.freedoms, moving: p.motion!.moving.map((b) => partName(p.caseId, b)) });
  });
  it('the count equals the real freedoms for ordinary shapes and differs only for the two special cases the lesson names', () => {
    const differs = counted.filter((p) => facts[p.id]!.count!.mobility !== p.motion!.freedoms).map((p) => p.id);
    expect(differs).toEqual(['M02-P004', 'M02-P016']);
  });
  it('a choice about real motion is keyed by that motion: the arm with a disk on a track moves only its disk', () => {
    const p = solved.find((x) => x.id === 'M02-P007')!, free = p.fields.find((f) => f.id === 'free')!;
    expect(free.kind === 'choice' && optionKeys(free)[free.answer]).toBe('moves:disk');
    expect(p.explanation).toContain('The arm cannot swing.');
    expect(p.explanation).not.toMatch(/set the angle of the arm/i);
  });
  it('the rank route tells an arm that can swing from one that cannot (it would refuse the earlier wording of that problem)', () => {
    const disk = drawn('F16'), crank = drawn('F04');
    // The same arm and disk on a track that is a circle about the arm's pin: the tangent at the contact is square to the arm, and the arm is free again.
    const round = { ...disk, id: 'round-track', joints: disk.joints.map((j) => (j.kind === 'touch' ? { ...j, at: [3.1, 0.8], deg: 90 } : j.letter === 'A' ? { ...j, at: [0, 0.8] } : j)) };
    const got = rankRoute([disk, crank, round]);
    expect(got.F16).toEqual({ freedoms: 1, moving: ['disk'] });
    expect(got.F04).toEqual({ freedoms: 1, moving: ['crank', 'rod', 'block'] });
    expect(got['round-track']).toEqual({ freedoms: 2, moving: ['arm', 'disk'] });
  });
});
