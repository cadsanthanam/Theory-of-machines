// D09 written sections against draft/fixtures.json, which the Python reference writes without the model: the givens, every answer and
// slip, every number printed in the text, the printed arithmetic, and the rules for questions and feedback.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import type { GearProblem } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import type { NumberField } from '../../../src/shared/learning/grade';
import file from '../draft/fixtures.json';
import { shownAnswer } from '../../../src/shared/gears/Problems';
import { ASSESSMENT_NOTE, CASES, HINTS, LAB_CASES, SOLVE_NOTE, TITLES, TRY_IN_LAB, items, practice, worked } from '../content';
import type { Given } from '../content';
import { FIGURES, TABLES, lesson } from '../lesson';
import { metadata } from '../topic';

type Bag = Record<string, unknown>;
type Fixture = { id: string; inputs: Bag; expected: Bag };
const fixtures = file.fixtures as unknown as Fixture[], written = file.written as unknown as Record<string, { value: unknown }>;
const fixture = (id: string) => fixtures.find((c) => c.id === 'D09-' + id)!;
/** The k-th case of a fixture that has several, or the fixture itself. */
const inputsOf = (id: string, k = 0): Bag => ((fixture(id).inputs.cases as Bag[] | undefined)?.[k] ?? fixture(id).inputs);
const expectedOf = (id: string, k = 0): Bag => ((fixture(id).expected.cases as Bag[] | undefined)?.[k] ?? fixture(id).expected);
const num = (id: string, key: string, k = 0): number => { const v = expectedOf(id, k)[key]; if (typeof v !== 'number') throw new Error(`${id} has no ${key}`); return v; };
const text = (key: string): number => { const v = written[key]?.value; if (typeof v !== 'number') throw new Error('no written number ' + key); return v; };

const DEG = Math.PI / 180, RPM = Math.PI / 30;
const all = [...worked, ...practice, ...items], byId = (id: string) => all.find((p) => p.id === 'D09-' + id)!;
const answers = (p: GearProblem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));

/** Which case of which fixture states each problem. */
const SOLVED = [
  ['P001', 'F27', 0], ['P002', 'F28', 0], ['P003', 'F29', 0], ['P004', 'F30', 0], ['P005', 'F31', 0], ['P006', 'F32', 0], ['P007', 'F33', 0], ['P008', 'F34', 0],
  ['P101', 'F35', 0], ['P102', 'F36', 0], ['P103', 'F37', 0], ['P104', 'F38', 0], ['P105', 'F39', 0], ['P106', 'F40', 0],
] as const;

describe('the givens are those of the reference', () => {
  type In = {
    crankRadiusM: number; rodLengthM: number; reciprocatingMassKg: number; crankSpeedRadS: number;
    cylinders: { crankAngleRad: number; axialM?: number }[]; counterweight?: { share: number; radiusM?: number }; query?: { thetaRad: number };
  };
  const check = (c: Given, i: In, cranks: readonly number[] | undefined, what: string) => {
    expect([c.rMm / 1000, c.lMm / 1000, c.kg], what).toEqual([i.crankRadiusM, i.rodLengthM, i.reciprocatingMassKg]);
    expect(c.rpm * RPM, what).toBeCloseTo(i.crankSpeedRadS, 10);
    if (cranks) {
      expect(i.cylinders, what).toHaveLength(cranks.length);
      cranks.forEach((deg, k) => {
        expect(i.cylinders[k]!.crankAngleRad, what).toBeCloseTo(deg * DEG, 12);
        expect(i.cylinders[k]!.axialM, what).toBeCloseTo(((k - (cranks.length - 1) / 2) * c.pitchMm!) / 1000, 12);
      });
    } else expect(i.cylinders, what).toEqual([{ crankAngleRad: 0 }]);
    if (c.share !== undefined) expect(i.counterweight!.share, what).toBeCloseTo(c.share, 12);
    if (c.rcMm !== undefined && i.counterweight?.radiusM !== undefined) expect(i.counterweight.radiusM, what).toBeCloseTo(c.rcMm / 1000, 12);
    if (c.deg !== undefined) expect(i.query!.thetaRad, what).toBeCloseTo(c.deg * DEG, 12);
  };
  it.each(SOLVED)('%s', (p, id) => {
    const c: Given = CASES[p];
    check(c, inputsOf(id) as In, c.cranks, p);
    if (c.other) check(c, inputsOf(id, 1) as In, c.other, `${p} other`);
  });
  it('the cases opened in the Experiment are the worked and practice cases', () => {
    for (const [p, id] of [['D09-P001', 'F27'], ['D09-P007', 'F33']] as const) {
      const i = inputsOf(id) as In, lab = LAB_CASES[p]!;
      expect([lab.crankRadiusM, lab.rodLengthM, lab.reciprocatingMassKg]).toEqual([i.crankRadiusM, i.rodLengthM, i.reciprocatingMassKg]);
      expect(lab.crankSpeedRadS).toBeCloseTo(i.crankSpeedRadS, 10);
      expect(lab.cylinders).toHaveLength(i.cylinders.length);
    }
    expect(Object.keys(TRY_IN_LAB).sort()).toEqual(Object.keys(LAB_CASES).sort());
  });
});

/** Which value of the reference each number field asks for, with the absolute part of its tolerance and the relative part (SSOT 3.6). */
type Want = readonly [want: number, atol: number, rtol?: number];
const N = 0.05, NM = 0.05, KG = 0.0005, SHARE = 0.005, PERCENT = 0.05;
const f = (id: string, key: string, atol = N, k = 0): Want => [num(id, key, k), atol];
const four = (id: string, prefix: string, k = 0) => {
  const names = prefix ? [`${prefix}Force1`, `${prefix}Couple1`, `${prefix}Force2`, `${prefix}Couple2`] : ['force1', 'couple1', 'force2', 'couple2'];
  return Object.fromEntries([[names[0]!, f(id, 'primaryForce', N, k)], [names[1]!, f(id, 'primaryCouple', NM, k)], [names[2]!, f(id, 'secondaryForce', N, k)], [names[3]!, f(id, 'secondaryCouple', NM, k)]]);
};
const WANT: Readonly<Record<string, Readonly<Record<string, Want>>>> = {
  P001: {
    primary: [text('p001PrimaryAt30N'), N], secondary: [text('p001SecondaryAt30N'), N], short: f('F27', 'shortForm'), exact: f('F27', 'exactForce'),
    mass: f('F27', 'counterweightMassKg', KG), along: f('F27', 'primaryLeftAlong'), across: f('F27', 'primaryLeftAcross'),
  },
  P002: {
    mass: f('F28', 'counterweightMassKg', KG), along: f('F28', 'primaryLeftAlong'), across: f('F28', 'primaryLeftAcross'),
    largest: f('F28', 'primaryLeftLargestAny'), half: f('F28', 'primaryLeftLargestAny', N, 1),
  },
  P003: four('F29', ''), P004: four('F30', ''),
  P005: {
    primary: f('F31', 'primary'), secondary: f('F31', 'secondary'), short: [num('F31', 'primary') + num('F31', 'secondary'), N, 0.001],
    exact: [num('F31', 'exactForce'), N, 0.001], outer: f('F31', 'forceAtExtendedStop'), inner: f('F31', 'forceAtFoldedStop'),
  },
  P006: { mass: f('F32', 'counterweightMassKg', KG), along: f('F32', 'primaryLeftAlong'), across: f('F32', 'primaryLeftAcross'), largest: f('F32', 'primaryLeftLargestAny') },
  P007: { ...four('F33', 'a'), ...four('F33', 'b', 1) },
  P008: four('F34', ''),
  P101: { P: f('F35', 'primaryAmplitude'), S: f('F35', 'secondaryAmplitude'), primary: f('F35', 'primary'), secondary: f('F35', 'secondary'), sum: f('F35', 'shortForm') },
  P102: { exact: f('F36', 'exactForce'), short: f('F36', 'shortForm'), apart: f('F36', 'apartPercentOfP', PERCENT) },
  P103: { along: f('F37', 'primaryLeftAlong'), across: f('F37', 'primaryLeftAcross'), largest: f('F37', 'primaryLeftLargestAny') },
  P104: { share: [(inputsOf('F38') as { counterweight: { share: number } }).counterweight.share, SHARE], largest: f('F38', 'primaryLeftLargestAny'), mass: f('F38', 'counterweightMassKg', KG) },
  P105: { ...four('F39', 'before'), ...four('F39', 'after', 1) },
  P106: { force: f('F40', 'primaryForce'), couple: f('F40', 'primaryCouple', NM) },
};

/** The factors of the two unit slips of practice problem 1: r in mm, and rev/min taken as rad/s. */
const MM = 1000, SPEED = (1 / RPM) ** 2;
const p5 = (key: string) => num('F31', key);
const units = (v: number) => [v * MM, v * SPEED];
const shortP5 = p5('primary') + p5('secondary');
const p102P = (() => { const i = fixture('F36').inputs as { reciprocatingMassKg: number; crankRadiusM: number; crankSpeedRadS: number }; return i.reciprocatingMassKg * i.crankRadiusM * i.crankSpeedRadS ** 2; })();
const p103Across = num('F37', 'primaryLeftAcross'), p103Share = CASES.P103.share;
/** The values the named slips must have. */
const SLIPS: Readonly<Record<string, readonly number[]>> = {
  'P005.primary': units(p5('primary')), 'P005.short': [...units(shortP5), p5('exactForce')], 'P005.exact': [...units(p5('exactForce')), shortP5],
  'P005.outer': units(p5('forceAtExtendedStop')), 'P005.inner': [-p5('forceAtFoldedStop'), ...units(p5('forceAtFoldedStop'))],
  'P006.along': [-num('F32', 'primaryLeftAlong')], 'P006.across': [-num('F32', 'primaryLeftAcross')],
  'P007.aForce2': [0], 'P007.bCouple1': [0], 'P007.bForce2': [0],
  'P008.couple1': [0],
  'P101.S': [text('p101SlipSTimesN')], 'P101.secondary': [-num('F35', 'secondary')],
  'P102.exact': [num('F36', 'shortForm')], 'P102.short': [-3 * p102P],
  'P103.across': [(p103Across * (1 - p103Share)) / p103Share, (-p103Across * (1 - p103Share)) / p103Share, -p103Across],
  'P104.share': [1],
  'P105.beforeForce2': [0], 'P105.afterCouple1': [num('F39', 'primaryCouple')], 'P105.afterForce2': [0],
  // two arrows added as lengths; each arm taken as the whole spacing; the two arm arrows' lengths added
  'P106.force': [2 * num('F40', 'primaryForce')], 'P106.couple': [2 * num('F40', 'primaryCouple'), num('F40', 'primaryForce') * 0.1],
};

describe('answers and tolerances', () => {
  it('has an expected value for every number field', () => {
    for (const p of all) {
      const id = p.id.slice(4);
      expect(p.fields.filter((x) => x.kind === 'number').map((x) => x.id).sort(), id).toEqual(Object.keys(WANT[id]!).sort());
    }
  });
  it.each(Object.entries(WANT).flatMap(([p, fields]) => Object.entries(fields).map(([id, w]) => [p, id, w] as const)))('%s %s', (p, id, [want, atol, rtol = 0.005]) => {
    const field = byId(p).fields.find((x) => x.id === id) as NumberField;
    expect(field.expected).toBeCloseTo(want, 8);
    // atol plus the relative part of the answer, neither looser nor tighter
    expect(field.abs).toBeCloseTo(atol + rtol * Math.abs(want), 9);
    expect(Math.abs(Number(field.expected.toFixed(field.decimals)) - want)).toBeLessThanOrEqual(field.abs!);
  });
  it('only the sum of question 1 also takes a second value: the exact force (SSOT 3.6)', () => {
    const also = all.flatMap((p) => p.fields.flatMap((x) => (x.kind === 'number' && x.also ? [[`${p.id.slice(4)}.${x.id}`, x.also] as const] : [])));
    expect(also.map(([key]) => key)).toEqual(['P101.sum']);
    expect(also[0]![1]).toEqual([expect.closeTo(text('p101ExactForceN'), 8)]);
  });
  it('the choices are those of the reference', () => {
    const chosen = (p: string, id: string) => { const x = byId(p).fields.find((y) => y.id === id)!; return x.kind === 'choice' ? x.options[x.answer] : undefined; };
    const flags = ['primaryForceBalanced', 'primaryCoupleBalanced', 'secondaryForceBalanced', 'secondaryCoupleBalanced'] as const;
    flags.forEach((flag, k) => expect(chosen('P008', `${['force1', 'couple1', 'force2', 'couple2'][k]}Zero`)).toBe(expectedOf('F34')[flag] ? 'zero' : 'not zero'));
    for (const [p, id] of [['P007', 'F33'], ['P105', 'F39']] as const) {
      // which amplitude is zero in the arrangement with cranks 0, 180, 180, 0 and not in the other
      const [zeroed, other] = p === 'P007' ? [0, 1] : [1, 0];
      const removed = (['primaryForce', 'primaryCouple', 'secondaryForce', 'secondaryCouple'] as const).filter((key) => num(id, key, zeroed) === 0 && num(id, key, other) !== 0);
      expect(removed).toEqual(['primaryCouple']);
      expect(chosen(p, 'removes')).toBe('the once-a-turn couple');
    }
  });
  it('every named slip has the value of the reference', () => {
    const found = Object.fromEntries([...practice, ...items].flatMap((p) => Object.entries(p.advice!).flatMap(([id, a]) => ('slips' in a && a.slips.length ? [[`${p.id.slice(4)}.${id}`, a.slips.map((s) => s.value)] as const] : []))));
    expect(Object.keys(found).sort()).toEqual(Object.keys(SLIPS).sort());
    for (const [key, want] of Object.entries(SLIPS)) { expect(found[key], key).toHaveLength(want.length); want.forEach((w, i) => expect(found[key]![i], key).toBeCloseTo(w, 6)); }
  });
  it('the numbers the feedback names are the values it speaks of', () => {
    const said = (p: string, id: string) => { const a = byId(p).advice![id]!; return 'slips' in a ? a.slips.map((s) => s.says).join(' ') : ''; };
    expect(said('P104', 'share')).toContain(`leaves ${Math.round(2 * num('F38', 'primaryLeftLargestAny'))} N across`);
    expect(said('P106', 'couple')).toContain('50 mm from the middle, not 100 mm');
  });
  it('takes and refuses the typed answers as the manuscript says', () => {
    const mark = (p: string, id: string, typed: string) => { const q = byId(p), i = q.fields.findIndex((x) => x.id === id); return markAll(q.fields.map((_, k) => (k === i ? typed : answers(q)[k]!)), q.fields).marks[i]; };
    // the short form and the exact force of practice 1 are told apart, and signs count
    expect([mark('P005', 'short', '565'), mark('P005', 'short', '568'), mark('P005', 'exact', '568'), mark('P005', 'exact', '565')]).toEqual(['right', 'wrong', 'right', 'wrong']);
    expect([mark('P005', 'inner', '−622'), mark('P005', 'inner', '622')]).toEqual(['right', 'wrong']);
    expect([mark('P006', 'across', '-615'), mark('P006', 'across', '615'), mark('P006', 'along', '355')]).toEqual(['right', 'wrong', 'wrong']);
    expect([mark('P101', 'S', '226.2'), mark('P101', 'S', '3619'), mark('P101', 'sum', '339.3'), mark('P101', 'secondary', '113.1')]).toEqual(['right', 'wrong', 'right', 'wrong']);
    expect([mark('P102', 'exact', '−348.9'), mark('P102', 'exact', '−329'), mark('P102', 'short', '−329')]).toEqual(['right', 'wrong', 'right']);
    expect([mark('P103', 'across', '−461.6'), mark('P103', 'across', '−153.9'), mark('P104', 'share', '0.5'), mark('P104', 'share', '1')]).toEqual(['right', 'wrong', 'right', 'wrong']);
    expect([mark('P106', 'couple', '410'), mark('P106', 'couple', '474'), mark('P106', 'force', '9475')]).toEqual(['right', 'wrong', 'wrong']);
  });
});

// ---- Every number printed in a text must be a number of the reference case it speaks of, to the printed places.
const poolOf = (ids: readonly string[], keys: readonly RegExp[] = [], more: readonly number[] = []): number[] => {
  const raw: number[] = [];
  const walk = (x: unknown) => { if (typeof x === 'number') raw.push(x); else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
  for (const id of ids) { const c = fixture(id); walk(c.inputs); walk(c.expected); }
  for (const [key, w] of Object.entries(written)) if (keys.some((k) => k.test(key))) walk(w.value);
  // The same quantity in the units of the page: degrees, mm and kg·mm, rev/min.
  return [...more, ...raw.flatMap((v) => [v, v / DEG, v * 1000, v / RPM])];
};
/** Small counts, the constants of the formulas, and the angles of the circle. */
const CONSTANTS = [0, 1, 1.5, 2, 3, 4, 5, 30, 90, 180, 270, 360];
function strangers(line: string, pool: readonly number[]): string[] {
  return [...line.matchAll(/(?<![\w.^])(−)?(\d+(?:\.(\d+))?)/g)].filter((m) => {
    const n = Number(m[2]), places = m[3]?.length ?? 0, room = 0.5 * 10 ** -places + 1e-9;
    // a minus sign before a factor is the formula's own ("across −0.6 × …"), not the sign of a value
    const signed = !!m[1] && !line.startsWith(' ×', m.index + m[0].length);
    if (!signed && CONSTANTS.includes(n)) return false;
    return !pool.some((v) => (signed ? Math.abs(v + n) <= room : Math.abs(Math.abs(v) - n) <= room));
  }).map((m) => m[0]);
}
const strings = (x: unknown, skip = /^(id|kind|lo|to|figure|topicId|objective)$/): string[] =>
  typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.entries(x).filter(([k]) => !skip.test(k)).flatMap(([, v]) => strings(v, skip)) : [];
/** A problem's words: prompt, givens, labels, options, steps, explanation, feedback, hints and title. */
const words = (p: GearProblem) => [p.prompt, p.slip, ...(p.given ?? []), ...p.fields.flatMap((x) => [x.label, ...(x.kind === 'choice' ? x.options : [])]), ...strings(p.methods), p.explanation, ...strings(p.hint),
  ...strings(HINTS[p.id]), ...strings(TRY_IN_LAB[p.id]), ...Object.values(p.advice ?? {}).flatMap((a) => ('slips' in a ? [a.otherwise, ...a.slips.map((s) => s.says)] : [...a])), TITLES[p.id]!];

/** What the text takes straight from the givens of a case, which the check above holds to the reference. */
const stated = (p: keyof typeof CASES): number[] => {
  const c: Given = CASES[p];
  return [c.kg, c.rMm, c.lMm, c.rpm, ...(c.deg === undefined ? [] : [c.deg, 2 * c.deg]), ...(c.share === undefined ? [] : [c.share, 100 * c.share]),
    ...(c.rcMm === undefined ? [] : [c.rcMm]), ...(c.pitchMm === undefined ? [] : [c.pitchMm, c.pitchMm / 2]), ...(c.cranks ?? []).flatMap((a) => [a, 2 * a])];
};
const POOLS: Readonly<Record<string, number[]>> = Object.fromEntries(SOLVED.map(([p, id]) => [p, poolOf([id], [new RegExp(`^${p.toLowerCase()}`)], stated(p))]));
const LESSON_POOL = poolOf(['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F21'], [/^c\d/], [40, 140, 100, 180]);

describe('every printed number is a number of the reference', () => {
  it.each(all.map((p) => [p.id, p] as const))('%s', (id, p) => { for (const line of words(p)) expect(strangers(line, POOLS[id.slice(4)]!), line).toEqual([]); });
  it('the Overview, Concepts and Recap', () => { for (const line of strings(lesson)) expect(strangers(line, LESSON_POOL), line).toEqual([]); });
  it('the tables of Concepts, cell by cell against the cases they speak of', () => {
    for (const t of Object.values(TABLES)) for (const line of t.rows.flat()) expect(strangers(line, LESSON_POOL), line).toEqual([]);
    const cells = (id: string) => TABLES[id]!.rows.map((r) => r.slice(1));
    const to3 = (v: number) => (Math.abs(v) < 1e-9 ? '0' : String(Number(v.toPrecision(3))).replace('-', '−'));
    // the two parts at 0°, 90° and 180° are those of the reference's queries at those angles
    const f2 = fixture('F2'), angles = (f2.inputs.query as { thetaRad: number[] }).thetaRad.map((a) => Math.round(a / DEG));
    const column = (key: string, deg: number) => (f2.expected[key] as number[])[angles.indexOf(deg)]!;
    expect(cells('waves')).toEqual([0, 90, 180].map((deg) => [to3(column('primary', deg)), to3(column('secondary', deg)), to3(column('primary', deg) + column('secondary', deg))]));
    const shares = fixture('F3').expected.cases as Record<string, number>[];
    expect(cells('counterweight')).toEqual(shares.map((s) => [to3(s.primaryLeftLargestAlong!), to3(s.primaryLeftLargestAcross!), to3(s.primaryLeftLargestAny!), to3(num('F1', 'secondaryAmplitude')), to3(s.exactLeftLargestAlong!)]));
    expect(cells('cylinders')[0]![2]).toBe(`twice a turn, ${to3(num('F5', 'secondaryForce', 1))} N`);
    // a "closed" cell stands where the reference says that force is balanced: two cylinders once a turn, three at both speeds
    const closed = (row: number) => [1, 2].map((k) => cells('cylinders')[row]![k - 1]!.endsWith(': closed'));
    expect(closed(0)).toEqual([expectedOf('F5', 1).primaryForceBalanced, expectedOf('F5', 1).secondaryForceBalanced]);
    expect(closed(1)).toEqual([expectedOf('F6').primaryForceBalanced, expectedOf('F6').secondaryForceBalanced]);
    // the short form's largest miss for each rod ratio, in the table's order, is that of F21
    expect(TABLES.shortForm!.rows.map((r) => r[1])).toEqual([2, 1, 0].map((k) => `${num('F21', 'shortFormLargestErrorPercentOfP', k).toFixed(2)} %`));
    for (const [id, table] of Object.entries(TABLES)) {
      expect(table.after, id).toBeLessThanOrEqual(lesson.concepts.find((x) => x.id === id)!.body.length);
      for (const row of table.rows) expect(row, id).toHaveLength(table.head.length);
    }
  });
  it('the figure captions and text alternatives', () => {
    const pools: Readonly<Record<string, number[]>> = { p001SideView: POOLS.P001!, p002Curves: POOLS.P002!, p003Diagrams: POOLS.P003!, p004Diagrams: POOLS.P004! };
    for (const [key, x] of Object.entries(FIGURES)) for (const line of [x.title, x.text]) expect(strangers(line, pools[key] ?? LESSON_POOL), `${key}: ${line}`).toEqual([]);
  });
  it('the notes above the problems', () => { for (const line of [ASSESSMENT_NOTE, ...SOLVE_NOTE]) expect(strangers(line, [0.5, 0.1]), line).toEqual([]); });
  it('the check would see a wrong figure', () => {
    expect(strangers('P = 568.49 N at 97.4°', POOLS.P001!)).toEqual([]);
    expect(strangers('P = 568.59 N at 97.6°', POOLS.P001!)).toEqual(['568.59', '97.6']);
    expect(strangers('the force is −189.50 N and 165 N', POOLS.P001!)).toEqual(['165']);
  });
});

describe('what a learner reads', () => {
  const replies = (p: GearProblem) => Object.values(p.advice ?? {}).flatMap((a) => ('slips' in a ? [a.otherwise, ...a.slips.map((s) => s.says)] : [...a]));
  it('a balanced force or couple is answered as a plain zero', () => {
    const zeros = all.flatMap((p) => p.fields.flatMap((x) => (x.kind === 'number' && Math.abs(x.expected) < 1e-6 ? [[`${p.id}.${x.id}`, x] as const] : [])));
    expect(zeros.map(([name]) => name)).toContain('D09-P004.force1');
    for (const [name, x] of zeros) expect([x.expected, shownAnswer(x)], name).toEqual([0, `0 ${x.unit}`]);
  });
  it('no reply says how a choice or a value comes out', () => {
    // each of these told the learner a marked answer before the learner had it
    for (const p of [...practice, ...items]) for (const said of replies(p)) {
      expect(said, p.id).not.toMatch(/they add to (0|nothing)|come back to the start|arrows cancel|cancel in both|is zero in both|that force is the same|two point one way|N more than the short form|% of P|only as long as one/);
    }
  });
  it('calls the cards by the names they carry', () => {
    for (const line of [...all.flatMap(words), ...strings(lesson), ...strings(FIGURES), ASSESSMENT_NOTE, ...SOLVE_NOTE]) expect(line).not.toMatch(/(worked|practice) problem \d/i);
  });
});

// ---- The arithmetic printed in the working is right for the figures it prints.
function printedSums(line: string): { sum: string; got: number; want: number; places: number }[] {
  const flat = line.replace(/°/g, '');
  // a right-hand side that is itself a product or a fraction is not a result
  return [...flat.matchAll(/ = ([+−]?\d+(?:\.(\d+))?)(?!\.?\d| ?[×/÷])/g)].flatMap((m) => {
    let left = /(?:[\d.π×÷/+−()²√½⅔ ]|cos |sin )*$/.exec(flat.slice(0, m.index))![0].trim();
    // drop what is left of a bracket or a letter that began outside the sum
    const unbalanced = () => left.split('(').length !== left.split(')').length;
    while (left && (unbalanced() || /^[+×÷/)²]/.test(left))) left = left.slice(1).trim();
    if (!/\d.*[×÷/+−²].*|√/.test(left)) return [];
    const code = left.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/π/g, 'Math.PI').replace(/½/g, '(1/2)').replace(/⅔/g, '(2/3)')
      .replace(/²/g, '**2').replace(/√\(/g, 'Math.sqrt(').replace(/(cos|sin) ([\d.]+)/g, `Math.$1($2*${DEG})`).replace(/^-/, '0-');
    const got = Function(`"use strict"; return (${code});`)() as number;
    return [{ sum: `${left} = ${m[1]}`, got, want: Number(m[1]!.replace('−', '-')), places: m[2]?.length ?? 0 }];
  });
}
/** A line repeats from the figures it prints: the result is the sum of the printed operands to the printed places. */
const offBy = (s: { got: number; want: number; places: number }) => Math.abs(s.got - s.want) > 0.5 * 10 ** -s.places + 1e-9;

describe('printed arithmetic', () => {
  const lines = [...all.flatMap(words), ...strings(lesson)];
  it('is right wherever a sum is printed', () => {
    const sums = lines.flatMap(printedSums);
    expect(sums.length).toBeGreaterThan(40);
    expect(sums.filter(offBy)).toEqual([]);
  });
  it('the check would see a wrong one', () => {
    expect(printedSums('F = 799.44 × (cos 45° + 0.25 ÷ 87.77) = 576.6 N').filter(offBy)).toHaveLength(1);
    expect(printedSums('across −⅔ × 568.49 × sin 30° = −198.50 N').filter(offBy)).toHaveLength(1);
    expect(printedSums('P = 1.5 × 0.055 × 104.7198² = 904.71 N and 96 ÷ 80 = 1.20 kg').filter(offBy)).toEqual([]);
  });
});

describe('questions and feedback', () => {
  it('has four worked examples with a practice problem each, and two questions for every objective', () => {
    expect(worked.map((p) => p.id.slice(4))).toEqual(['P001', 'P002', 'P003', 'P004']);
    expect(practice.map((p) => p.id.slice(4))).toEqual(['P005', 'P006', 'P007', 'P008']);
    expect(items.map((p) => p.lo)).toEqual(metadata.objectives.flatMap((o) => [o.id, o.id]));
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
    expect(Object.keys(TITLES).sort()).toEqual(all.map((p) => p.id).sort());
    for (const p of worked) expect(FIGURES).toHaveProperty(p.figure!);
    for (const p of [...practice, ...items]) for (const hint of HINTS[p.id]!) expect(p.hint).toContain(hint);
    expect(Object.keys(HINTS).sort()).toEqual([...practice, ...items].map((p) => p.id).sort());
    for (const p of [...practice, ...items]) expect(Object.keys(p.advice!)).toEqual(p.fields.map((x) => x.id));
  });
  it.each([...practice, ...items].map((p) => [p.id, p] as const))('%s: the printed answers are right, and every slip is wrong and is named by its own reply', (_, p) => {
    const good = answers(p);
    expect(markAll(good, p.fields).allRight).toBe(true);
    p.fields.forEach((x, i) => {
      const advice = p.advice![x.id]!, reply = (v: string) => { const values = good.map((g, k) => (k === i ? v : g)), res = markAll(values, p.fields); expect(res.marks[i], `${x.id} ${v}`).toBe('wrong'); return adviceFor(p, values, res); };
      if (x.kind === 'choice') {
        if ('slips' in advice) throw new Error('A choice needs one reply per option');
        expect(advice).toHaveLength(x.options.length);
        x.options.forEach((_o, k) => { if (k !== x.answer) { expect(advice[k]!.length).toBeGreaterThan(20); expect(reply(String(k))).toContain(advice[k]); } });
        return;
      }
      if (!('slips' in advice)) throw new Error('A number needs its slips');
      // a reply does not hand over the answer; a number the question itself states is not a secret
      const hidden = (said: string) => { if (!p.prompt.includes(good[i]!)) expect(said.replace(x.label, '')).not.toMatch(new RegExp(`(?<![\\d.])${good[i]!.replace('.', '\\.')}(?![\\d]|\\.\\d)`)); };
      for (const s of advice.slips) { const said = reply(String(s.value)); expect(said).toContain(s.says); if (good[i] !== '0') hidden(said); }
      const other = reply(String(x.expected * 1.7 + 13));
      expect(other).toContain(advice.otherwise);
      if (good[i] !== '0') hidden(other);
    });
  });
  it('each concept check has one reply for each option, and only the right one says so', () => {
    expect(lesson.concepts).toHaveLength(7);
    for (const c of lesson.concepts) {
      expect(c.check!.replies).toHaveLength(c.check!.options.length);
      c.check!.replies.forEach((r, k) => expect(r.startsWith('Right.'), r).toBe(k === c.check!.answer));
      if (c.figure) expect(FIGURES).toHaveProperty(c.figure);
    }
    expect(FIGURES).toHaveProperty(lesson.overview.figure);
  });
  it('asks for recall of every objective and ends the scope line with the draft notice', () => {
    expect(lesson.recap.recall.map((r) => r.objective)).toEqual(metadata.objectives.map((o) => o.id));
    expect(lesson.scope.endsWith('Draft content, faculty review pending.')).toBe(true);
    expect(lesson.topicId).toBe(metadata.id);
  });
});
