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
const rightValues = (p: MobilityProblem) => p.fields.map((f) => (f.kind === 'number' ? String(f.expected) : String(f.answer)));
/** Every sentence a learner can read in the written sections. */
const learnerText = (): string[] => [
  overview.heading, ...overview.paragraphs, overview.tryFirst, overview.before, overview.scope, overview.figure.title,
  ...concepts.flatMap((c) => [c.title, c.gist, ...c.body, ...(c.list ?? []), ...(c.figure ? [c.figure.title] : [])]),
  ...jointTable.head, ...jointTable.rows.flat(), ...slips.flat(), prediction.question, ...prediction.options, prediction.after,
  recap.takeAway, ...recap.ideas, ...recap.table.flat(), ...recap.answer, ...recap.limits, ...recap.recall.flatMap((r) => [r.prompt, r.answer]), ...recap.glossary.flat(), recap.next.title,
  ...all.flatMap((p) => [p.title, p.prompt, ...(p.given ?? []), p.hint ?? '', ...Object.values(p.slips), p.explanation, ...(p.methods ?? []).flatMap((m) => m.steps), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])])]),
  ...Object.values(FIELD_HELP), ...Object.keys(LAYOUTS).flatMap((id) => sketchFor(id).words)
].filter(Boolean);

describe('M02 written sections against the independent reference (tests/reference.mjs)', () => {
  it('the reference script agrees with itself (hand, ledger and rank routes) and with the committed file', () => {
    const out = execFileSync(process.execPath, ['topics/M02-mobility-mechanisms/tests/reference.mjs', '--check'], { encoding: 'utf8' });
    expect(out).toContain('16 problems and 3 quoted counts agree by hand and by the ledger');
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
      const allowed = new Set(facts[p.id]!.numbers), text = [p.hint ?? '', ...Object.values(p.slips), p.explanation, ...(p.methods ?? []).flatMap((m) => m.steps)].join(' ');
      const stated = [...text.matchAll(/\d+/g)].map((m) => Number(m[0])).concat([...text.matchAll(/\b(four|five|six|seven|eight|nine|ten)\b/gi)].map((m) => WORD[m[1]!.toLowerCase()]!));
      for (const n of stated) expect(allowed.has(n), `${p.id} states ${n}`).toBe(true);
    }
  });
  it('the counts quoted in the reading text equal the reference', () => {
    const quoted = reference.quoted as Record<string, { links: number; joints: number; contacts: number; mobility: number }>;
    for (const [name, c] of Object.entries(examples)) expect({ links: c.n, joints: c.j1, contacts: c.j2, mobility: c.mobility }, name).toEqual(quoted[name]);
    expect(concepts[4]!.body.at(-1)).toContain('M = 3 × 3 − 2 × 4 = 9 − 8 = 1');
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
      expect(adviceFor(p, markAll(p.fields.map(() => ''), p.fields))).toBe('Fill in every answer, then check.');
      p.fields.forEach((f, i) => {
        const values = rightValues(p).map((v, k) => (k !== i ? v : f.kind === 'number' ? String(f.expected + 1) : String((f.answer + 1) % f.options.length)));
        const said = adviceFor(p, markAll(values, p.fields));
        // A label that is itself a question keeps its question mark and gets no colon after it.
        expect(said).toBe(`Not yet. ${f.label}${/\?$/.test(f.label) ? '' : ':'} ${p.slips[f.id] ?? FIELD_HELP[f.id]!}`);
        expect(said).not.toMatch(/[?.!:]:/);
        if (f.kind === 'choice') expect(said).not.toContain(f.options[f.answer]!);
      });
      const typed = rightValues(p).map((v, k) => (k === 0 ? 'four' : v));
      expect(adviceFor(p, markAll(typed, p.fields))).toContain('type a whole number');
    }
  });
  it('every slip of a problem can be reached: it belongs to one of its answers, and every choice has one', () => {
    for (const p of [...solved.filter((x) => x.kind === 'practice'), ...items]) {
      expect(Object.keys(p.slips).length, p.id).toBeGreaterThan(0);
      for (const id of Object.keys(p.slips)) expect(p.fields.some((f) => f.id === id), `${p.id} ${id}`).toBe(true);
      for (const f of p.fields) if (f.kind === 'choice') expect(p.slips[f.id], `${p.id} ${f.id}`).toBeTruthy();
    }
    // The loose bar counted as a link: the advice is about what belongs to the mechanism, not about the frame.
    const q4 = items.find((x) => x.id === 'M02-P012')!;
    const said = adviceFor(q4, markAll(['3', '1'], q4.fields));
    expect(said).toContain('only if joints connect it to the frame');
    expect(said).not.toContain(FIELD_HELP.links!);
  });
  it('an assessment hint does not say which kind a joint of the question is: sorting the joints is the task', () => {
    for (const p of items) expect(p.hint, p.id).not.toMatch(/\b(is|are) (a|an|the|its own)? ?(contact|slide|pin) joints?\b|\bown (slide|pin|contact) joint\b/i);
  });
  it('feedback on a choice whose label is a question reads as two sentences, with no colon after the question mark', () => {
    const p = solved.find((x) => x.id === 'M02-P007')!, i = p.fields.findIndex((f) => f.id === 'free'), f = p.fields[i]!;
    const values = rightValues(p).map((v, k) => (k === i && f.kind === 'choice' ? String((f.answer + 1) % f.options.length) : v));
    expect(adviceFor(p, markAll(values, p.fields))).toBe('Not yet. Which part can move? The track keeps the centre of the disk at one height. Ask what that does to the arm.');
  });
  it('a hint or a slip never states the mobility or the full count of its own problem', () => {
    for (const p of [...solved.filter((x) => x.kind === 'practice'), ...items]) for (const text of [p.hint ?? '', ...Object.values(p.slips)]) {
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
  it('does not name the count after a person: that wording waits for the faculty decision (audit items F-2, A-11)', () => {
    for (const s of text) expect(s, s).not.toMatch(/kutzbach|gr[uü]e?bler|grashof/i);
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
