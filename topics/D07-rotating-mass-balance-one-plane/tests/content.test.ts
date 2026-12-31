// D07 written sections against draft/fixtures.json, which the Python reference writes without the model: the givens, every answer and
// slip, every number printed in the text, the printed arithmetic, and the rules for questions and feedback.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import type { GearProblem } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import type { NumberField } from '../../../src/shared/learning/grade';
import file from '../draft/fixtures.json';
import { ASSESSMENT_NOTE, CASES, FORCE_GRAPH, HINTS, SOLVE_NOTE, TITLES, TRY_IN_LAB, items, practice, worked } from '../content';
import type { Given } from '../content';
import { FIGURES, lesson } from '../lesson';
import { metadata } from '../topic';

type Fixture = { id: string; inputs: Record<string, unknown>; expected: Record<string, unknown> };
const fixtures = file.fixtures as unknown as Fixture[], written = file.written as unknown as Record<string, { value: unknown }>;
const fixture = (id: string) => fixtures.find((c) => c.id === 'D07-' + id)!;
const num = (id: string, key: string): number => { const v = fixture(id).expected[key]; if (typeof v !== 'number') throw new Error(`${id} has no ${key}`); return v; };
const text = (key: string): number => { const v = written[key]?.value; if (typeof v !== 'number') throw new Error('no written number ' + key); return v; };

const DEG = Math.PI / 180, RPM = Math.PI / 30;
const all = [...worked, ...practice, ...items], byId = (id: string) => all.find((p) => p.id === 'D07-' + id)!;
const answers = (p: GearProblem) => p.fields.map((f) => (f.kind === 'choice' ? String(f.answer) : f.expected.toFixed(f.decimals)));

describe('the givens are those of the reference', () => {
  type Mass = { massKg: number; radiusM: number; angleRad: number };
  const same = (given: readonly Given[], masses: Mass[]) => {
    expect(given).toHaveLength(masses.length);
    given.forEach((g, i) => { expect(g.kg).toBeCloseTo(masses[i]!.massKg, 12); expect(g.mm / 1000).toBeCloseTo(masses[i]!.radiusM, 12); expect(g.deg * DEG).toBeCloseTo(masses[i]!.angleRad, 12); });
  };
  const input = <T>(id: string, key: string) => fixture(id).inputs[key] as T;
  it('lists of masses', () => {
    for (const [given, id] of [[CASES.P001.masses, 'F24'], [CASES.P002.masses, 'F25'], [CASES.P005.masses, 'F28'], [CASES.P006.masses, 'F29'], [CASES.P007.masses, 'F30'], [CASES.P101.masses, 'F32'], [CASES.P102.masses, 'F33'], [CASES.P103.masses, 'F34'], [CASES.P104.masses, 'F35']] as const)
      same(given, input<Mass[]>(id, 'masses'));
    same(CASES.P107.discA, input<{ masses: Mass[] }>('F38', 'discA').masses);
    same(CASES.P107.discB, input<{ masses: Mass[] }>('F38', 'discB').masses);
    same(CASES.P104.options, Object.values(input<Record<string, Mass>>('F35', 'trialOptions')));
  });
  it('speeds, radii, forces and whole unbalances', () => {
    expect(input<number>('F24', 'speedRadPerS')).toBeCloseTo(CASES.P001.rpm * RPM, 10);
    expect(input<number>('F28', 'speedRadPerS')).toBeCloseTo(CASES.P005.rpm * RPM, 10);
    for (const [mm, id] of [[CASES.P001.balanceMm, 'F24'], [CASES.P002.balanceMm, 'F25'], [CASES.P005.balanceMm, 'F28'], [CASES.P006.balanceMm, 'F29'], [CASES.P103.balanceMm, 'F34']] as const)
      expect(input<{ radiusM: number }>(id, 'correction').radiusM).toBeCloseTo(mm / 1000, 12);
    expect(input<number>('F25', 'constructionScaleKgMPerUnit')).toBeCloseTo(CASES.P002.unitKgmm / 1000, 12);
    expect(input<number>('F29', 'constructionScaleKgMPerUnit')).toBeCloseTo(CASES.P006.unitKgmm / 1000, 12);
    expect(input<number>('F33', 'constructionScaleKgMPerUnit')).toBeCloseTo(CASES.P102.unitKgmm / 1000, 12);
    const wheel = input<Mass[]>('F26', 'masses')[0]!;
    expect([wheel.massKg * wheel.radiusM * 1e6, wheel.angleRad / DEG]).toEqual([expect.closeTo(CASES.P003.gmm, 8), expect.closeTo(CASES.P003.deg, 8)]);
    expect(input<number>('F26', 'speedRadPerS')).toBeCloseTo(CASES.P003.rpm * RPM, 10);
    expect([input<number>('F27', 'knownForceN'), input<number>('F27', 'targetForceN')]).toEqual([CASES.P004.forceN, CASES.P004.targetN]);
    expect(input<number[]>('F27', 'newSpeedsRadPerS').map((w) => w / RPM)).toEqual(CASES.P004.newRpm.map((n) => expect.closeTo(n, 8)));
    expect([input<number>('F31', 'unbalanceKgM') * 1e6, input<number>('F31', 'forceLimitN'), input<number>('F31', 'heavySideAngleRad') / DEG]).toEqual([CASES.P008.gmm, CASES.P008.limitN, CASES.P008.deg].map((v) => expect.closeTo(v, 8)));
    expect(input<number[]>('F31', 'speedsRadPerS').map((w) => w / RPM)).toEqual([CASES.P008.rpm, CASES.P008.rpm * (1 + CASES.P008.raise)].map((n) => expect.closeTo(n, 8)));
    expect([input<number>('F36', 'knownForceN'), input<number>('F36', 'knownSpeedRadPerS') / RPM]).toEqual([CASES.P105.forceN, expect.closeTo(CASES.P105.rpm, 8)]);
    expect(input<number[]>('F36', 'newSpeedsRadPerS').map((w) => w / RPM)).toEqual(CASES.P105.newRpm.map((n) => expect.closeTo(n, 8)));
    expect([input<number>('F37', 'unbalanceKgM') * 1000, input<number>('F37', 'forceLimitN')]).toEqual([expect.closeTo(CASES.P106.kgmm, 10), CASES.P106.limitN]);
    const level = input<Mass[]>('F39', 'masses')[0]!;
    expect(level.massKg * level.radiusM * 1000).toBeCloseTo(CASES.P108.kgmm, 10);
    expect(level.angleRad).toBe(CASES.P108.deg);
  });
});

/** Which value of the reference each number field asks for, in the unit of the page, and the absolute part of its tolerance (SSOT 3.6). */
type Want = readonly [number, number];
const KGMM = 0.05, KG = 0.0005, G = 0.5, MM = 0.5, N = 0.05, RPMTOL = 0.5, NM = 0.0005;
const size = (id: string): Want => [1000 * num(id, 'unbalance'), KGMM];
const degOf = (id: string, key: string) => num(id, key) / DEG;
const WANT: Readonly<Record<string, Readonly<Record<string, Want>>>> = {
  P001: { unbalance: size('F24'), force: [num('F24', 'rotatingForce'), N], balanceMass: [num('F24', 'correctionMass'), KG] },
  P002: { unbalance: size('F25'), balanceMass: [num('F25', 'correctionMass'), KG] },
  P003: { removeMass: [1000 * num('F26', 'remove.correctionMass'), G], addMass: [1000 * num('F26', 'add.correctionMass'), G], readyRadius: [1000 * text('p003RadiusFor30gM'), MM], force: [num('F26', 'rotatingForce'), N], moment: [num('F26', 'greatestWeightMoment'), NM] },
  P004: { force1: [num('F27', 'force1800'), N], force2: [num('F27', 'force600'), N], speed: [num('F27', 'speedForTargetForceRadPerS') / RPM, RPMTOL] },
  P005: { unbalance: size('F28'), force: [num('F28', 'rotatingForce'), N], balanceMass: [num('F28', 'correctionMass'), KG] },
  P006: { unbalance: size('F29'), balanceMass: [num('F29', 'correctionMass'), KG] },
  P007: { radius: [1000 * num('F30', 'givenMass.correctionRadius'), MM], balanceMass: [num('F30', 'givenRadius.correctionMass'), KG], moment: [num('F30', 'greatestWeightMoment'), NM] },
  P008: { force: [num('F31', 'force3000'), N], forceRaised: [num('F31', 'force3600'), N], speed: [num('F31', 'speedLimitRevPerMin'), RPMTOL], drillMass: [1000 * num('F31', 'remove.correctionMass'), G] },
  P101: { unbalance: size('F32') },
  P102: { unbalance: size('F33') },
  P103: { balanceMass: [num('F34', 'correctionMass'), KG] },
  P104: {},
  P105: { force1: [num('F36', 'force2250'), N], force2: [num('F36', 'force750'), N] },
  P106: { speed: [num('F37', 'speedLimitRevPerMin'), RPMTOL] },
  P107: {},
  P108: { moment: [num('F39', 'sizeOfMoment'), NM], momentAfter: [0, NM] },
};
/** The angle fields, in degrees: marked within 0.5° on the circle. */
const ANGLES: Readonly<Record<string, Readonly<Record<string, number>>>> = {
  P001: { unbalanceAngle: degOf('F24', 'unbalanceAngle'), balanceAngle: degOf('F24', 'correctionAngle') },
  P002: { unbalanceAngle: degOf('F25', 'unbalanceAngle'), balanceAngle: degOf('F25', 'correctionAngle') },
  P003: { removeAngle: degOf('F26', 'remove.correctionAngle'), addAngle: degOf('F26', 'add.correctionAngle'), readyAngle: degOf('F26', 'add.correctionAngle'), turn: text('p003TurnToRestDeg') },
  P005: { unbalanceAngle: degOf('F28', 'unbalanceAngle'), balanceAngle: degOf('F28', 'correctionAngle') },
  P006: { unbalanceAngle: degOf('F29', 'unbalanceAngle'), balanceAngle: degOf('F29', 'correctionAngle') },
  P007: { balanceAngle: degOf('F30', 'givenMass.correctionAngle') },
  P008: { drillAngle: degOf('F31', 'remove.correctionAngle') },
  P101: { unbalanceAngle: degOf('F32', 'unbalanceAngle') },
  P102: { unbalanceAngle: degOf('F33', 'unbalanceAngle') },
  P103: { balanceAngle: degOf('F34', 'correctionAngle') },
};
/** The values the named slips must have. A second value is the first as a learner may round it. */
const sig = (v: number, figures: number) => Number(v.toPrecision(figures));
const SLIPS: Readonly<Record<string, readonly number[]>> = {
  'P005.unbalanceAngle': [text('p005CalculatorAngleDeg')], 'P005.force': [text('p005SlipForceKgMMN'), sig(text('p005SlipForceKgMMN'), 3)],
  'P007.radius': [1000 * text('p007SlipRadiusM')],
  'P008.forceRaised': [text('p008SlipForceProportionalN')], 'P008.drillAngle': [text('p008SlipLightSideDeg')],
  'P101.unbalance': [1000 * text('p101SlipSumKgM')], 'P101.unbalanceAngle': [text('p101SlipMassesAloneDeg'), text('p101SlipQuadrantDeg')],
  'P103.balanceMass': [text('p103SlipTimesRadiusKg')], 'P103.balanceAngle': [degOf('F34', 'unbalanceAngle'), text('p103SlipOppositeHeaviestDeg')],
  'P105.force1': [text('p105SlipProportional2250N')], 'P105.force2': [text('p105SlipProportional750N')],
  'P106.speed': [num('F37', 'speedLimitRadPerS'), text('p106SlipNoSquareRootRevPerMin'), sig(text('p106SlipNoSquareRootRevPerMin'), 3), text('p106SlipKgMMRevPerMin')],
  'P108.moment': [text('p108SlipKgMMNm'), sig(text('p108SlipKgMMNm'), 4), text('p108SlipNoGNm')],
};

describe('answers and tolerances', () => {
  it('has an expected value for every number field', () => {
    for (const p of all) {
      const id = p.id.slice(4);
      expect(p.fields.filter((f) => f.kind === 'number').map((f) => f.id).sort(), id).toEqual(Object.keys({ ...WANT[id], ...ANGLES[id] }).sort());
    }
  });
  it.each(Object.entries(WANT).flatMap(([p, fields]) => Object.entries(fields).map(([f, w]) => [p, f, w] as const)))('%s %s', (p, f, [want, atol]) => {
    const field = byId(p).fields.find((x) => x.id === f) as NumberField;
    expect(field.expected).toBeCloseTo(want, 8);
    // atol plus 0.5 % of the answer, neither looser nor tighter
    expect(field.abs).toBeCloseTo(atol + 0.005 * Math.abs(want), 9);
    expect(Math.abs(Number(field.expected.toFixed(field.decimals)) - want)).toBeLessThanOrEqual(field.abs!);
  });
  it.each(Object.entries(ANGLES).flatMap(([p, fields]) => Object.entries(fields).map(([f, w]) => [p, f, w] as const)))('%s %s', (p, f, want) => {
    const field = byId(p).fields.find((x) => x.id === f) as NumberField;
    expect(field.expected).toBeCloseTo(want, 8);
    expect(field.abs).toBe(0.5);
    expect(Math.abs(Number(field.expected.toFixed(field.decimals)) - want)).toBeLessThanOrEqual(0.5);
    if (f !== 'turn') expect(field.also).toEqual([expect.closeTo(want - 360, 8), expect.closeTo(want + 360, 8)]);
  });
  it('the choices are those of the reference', () => {
    const chosen = (p: string, f: string) => { const x = byId(p).fields.find((y) => y.id === f)!; return x.kind === 'choice' ? x.options[x.answer] : undefined; };
    expect(text('p003TurnToRestDeg')).toBeGreaterThan(0); // the reference counts a clockwise turn as positive
    expect(chosen('P003', 'way')).toBe('Clockwise');
    expect(fixture('F38').expected['discA.balanced']).toBe(true);
    expect(chosen('P107', 'stays')).toBe('Disc A');
    expect(num('F38', 'discB.restRotorAngle') / DEG).toBeCloseTo(270, 9);
    expect(chosen('P107', 'line')).toBe('The 0° line');
    expect(num('F38', 'discB.weightMoment')).toBeLessThan(0);
    expect(chosen('P107', 'way')).toBe('Clockwise');
    expect(fixture('F39').expected['senseAtRelease']).toBe('clockwise');
    expect(chosen('P108', 'way')).toBe('Clockwise');
    const set = byId('P104').fields.map((f) => [f.id.slice(-1), f.kind === 'choice' && f.options[f.answer] === 'Balances it'] as const);
    expect(set.filter(([, yes]) => yes).map(([letter]) => letter)).toEqual(fixture('F35').expected['balancingSet']);
  });
  it('every named slip has the value of the reference', () => {
    const found = Object.fromEntries([...practice, ...items].flatMap((p) => Object.entries(p.advice!).flatMap(([f, a]) => ('slips' in a && a.slips.length ? [[`${p.id.slice(4)}.${f}`, a.slips.map((s) => s.value)] as const] : []))));
    expect(Object.keys(found).sort()).toEqual(Object.keys(SLIPS).sort());
    for (const [key, want] of Object.entries(SLIPS)) { expect(found[key], key).toHaveLength(want.length); want.forEach((w, i) => expect(found[key]![i], key).toBeCloseTo(w, 7)); }
  });
  it('takes and refuses the typed answers as the manuscript says', () => {
    const mark = (p: string, f: string, typed: string) => { const q = byId(p), i = q.fields.findIndex((x) => x.id === f); return markAll(q.fields.map((_, k) => (k === i ? typed : answers(q)[k]!)), q.fields).marks[i]; };
    expect(mark('P101', 'unbalance', '26.0')).toBe('right');
    expect(mark('P101', 'unbalanceAngle', '6.7')).toBe('right');
    expect(mark('P106', 'speed', '1010')).toBe('right');
    for (const typed of ['105.4', '106100', '31.83']) expect(mark('P106', 'speed', typed)).toBe('wrong');
    for (const typed of ['127.2', '250']) expect(mark('P103', 'balanceAngle', typed)).toBe('wrong');
    expect(mark('P103', 'balanceMass', '0.0253')).toBe('wrong');
    expect(mark('P103', 'balanceAngle', '−52.8')).toBe('right');
    expect(mark('P108', 'moment', '0.11772')).toBe('right');
    expect(mark('P007', 'moment', '3.28')).toBe('right');
  });
});

// ---- Every number printed in a text must be a number of the reference case it speaks of, to the printed places.
const poolOf = (ids: readonly string[], keys: readonly RegExp[] = [], more: readonly number[] = []): number[] => {
  const raw: number[] = [...more];
  const walk = (x: unknown) => { if (typeof x === 'number') raw.push(x); else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
  for (const id of ids) { const c = fixture(id); walk(c.inputs); walk(c.expected); }
  for (const [key, w] of Object.entries(written)) if (keys.some((k) => k.test(key))) walk(w.value);
  // The same quantity in the units of the page: degrees, mm and kg·mm, g·mm, rev/min and per cent.
  return raw.flatMap((v) => [v, v / DEG, v * 1000, v * 1e6, v / RPM, v * 100]);
};
/** Small counts, the constants of the formulas, and the angles of the circle. */
const CONSTANTS = [0, 1, 2, 3, 4, 5, 9.81, 9.80665, 30, 90, 180, 270, 360, 1000];
function strangers(line: string, pool: readonly number[]): string[] {
  return [...line.matchAll(/(?<![\w.])(−)?(\d+(?:\.(\d+))?)/g)].filter((m) => {
    const n = Number(m[2]), places = m[3]?.length ?? 0, room = 0.5 * 10 ** -places + 1e-9;
    const signed = !!m[1];
    if (!signed && CONSTANTS.includes(n)) return false;
    return !pool.some((v) => (signed ? Math.abs(v + n) <= room : Math.abs(Math.abs(v) - n) <= room));
  }).map((m) => m[0]);
}
const strings = (x: unknown, skip = /^(id|kind|lo|to|figure|topicId|objective)$/): string[] =>
  typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.entries(x).filter(([k]) => !skip.test(k)).flatMap(([, v]) => strings(v, skip)) : [];
/** A problem's words: prompt, givens, labels, options, steps, explanation, feedback, hints and title. */
const words = (p: GearProblem) => [p.prompt, p.slip, ...(p.given ?? []), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])]), ...strings(p.methods), p.explanation, ...strings(p.hint),
  ...strings(HINTS[p.id]), ...strings(TRY_IN_LAB[p.id]), ...Object.values(p.advice ?? {}).flatMap((a) => ('slips' in a ? [a.otherwise, ...a.slips.map((s) => s.says)] : [...a])), TITLES[p.id]!];

const PRESET_POOL = poolOf(['F1', 'F2', 'F4', 'F7', 'F13'], [/^c1/, /^c5/], [150, 120, 160, 80, 210, 300, 600, 1200, 2400, Number(num('F2', 'rotatingForce2400').toPrecision(3))]); // 300 mm is twice the first radius; 1070 N is printed to three figures
const POOLS: Readonly<Record<string, number[]>> = {
  P001: poolOf(['F24'], [/^p001/], [450]),
  P002: poolOf(['F25'], [/^p002/], [10, 20, 6]),
  P003: poolOf(['F26'], [/^p003/], [90, 120, 30, 80, 3000, 2400, 75, 255, 165]),
  P004: poolOf(['F27'], [/^p004/], [900, 1800, 600, 1500, 125, 45, 9, 25]),
  P005: poolOf(['F28'], [/^p005/], [180]),
  P006: poolOf(['F29'], [/^p006/], [10, 15, 100]),
  P007: poolOf(['F30'], [/^p007/], [2.5, 100]),
  P008: poolOf(['F31'], [/^p008/], [20, 1.2, 3600, 100]),
  P101: poolOf(['F32'], [/^p101/]),
  P102: poolOf(['F33'], [/^p102/], [10]),
  P103: poolOf(['F34'], [/^p103/], [140]),
  P104: poolOf(['F35'], [/^p104/], [225]),
  P105: poolOf(['F36'], [/^p105/], [1500, 2250, 750, 1.5, 2.25]),
  P106: poolOf(['F37'], [/^p106/]),
  P107: poolOf(['F38'], [/^p107/]),
  P108: poolOf(['F39'], [/^p108/], [12]),
};

describe('every printed number is a number of the reference', () => {
  it.each(all.map((p) => [p.id, p] as const))('%s', (id, p) => { for (const line of words(p)) expect(strangers(line, POOLS[id.slice(4)]!), line).toEqual([]); });
  it('the Overview, Concepts and Recap', () => { for (const line of strings(lesson)) expect(strangers(line, PRESET_POOL), line).toEqual([]); });
  it('the figure captions and text alternatives', () => {
    const pools: Readonly<Record<string, number[]>> = { fourMasses: POOLS.P001!, drawnPolygon: POOLS.P002!, addOrRemove: POOLS.P003!, forceGraph: POOLS.P004! };
    for (const [key, f] of Object.entries(FIGURES)) for (const line of [f.title, f.text]) expect(strangers(line, pools[key] ?? PRESET_POOL), `${key}: ${line}`).toEqual([]);
  });
  it('the notes above the problems', () => { for (const line of [ASSESSMENT_NOTE, ...SOLVE_NOTE]) expect(strangers(line, [0.5]), line).toEqual([]); });
  it('the points of the force graph', () => {
    expect(FORCE_GRAPH.map((p) => [p.rpm, p.newtons])).toEqual([[600, num('F27', 'force600')], [900, 45], [1500, 125], [1800, num('F27', 'force1800')]].map((row) => row.map((v) => expect.closeTo(v, 8))));
  });
  it('the check would see a wrong figure', () => {
    expect(strangers('|U| = 62.20 kg·mm at 95.90°', POOLS.P001!)).toEqual(['62.20']);
    expect(strangers('U_x = +6.384 and U_y = −61.77', POOLS.P001!)).toEqual(['−61.77'].filter((x) => !POOLS.P001!.some((v) => Math.abs(v + Number(x.slice(1))) <= 0.005)));
    expect(strangers('the force is 139 N', POOLS.P001!)).toEqual(['139']);
  });
});

// ---- The arithmetic printed in the working is right for the figures it prints.
function printedSums(line: string): { sum: string; got: number; want: number; places: number }[] {
  const flat = line.replace(/°/g, '');
  // a right-hand side that is itself a product or a fraction is not a result
  return [...flat.matchAll(/ = (−?\d+(?:\.(\d+))?)(?!\.?\d| ?[×/])/g)].flatMap((m) => {
    let left = /(?:[\d.π×/+−()²√ ]|cos |sin )*$/.exec(flat.slice(0, m.index))![0].trim();
    // drop what is left of a bracket or a letter that began outside the sum
    const unbalanced = () => left.split('(').length !== left.split(')').length;
    while (left && (unbalanced() || /^[+×/)²]/.test(left))) left = left.slice(1).trim();
    if (!/\d.*[×/+−²].*|√/.test(left) || /tan⁻¹/.test(flat.slice(Math.max(0, m.index! - left.length - 8), m.index))) return [];
    const code = left.replace(/×/g, '*').replace(/−/g, '-').replace(/π/g, 'Math.PI').replace(/²/g, '**2').replace(/√\(/g, 'Math.sqrt(').replace(/(cos|sin) ([\d.]+)/g, `Math.$1($2*${DEG})`);
    const got = Function(`"use strict"; return (${code});`)() as number;
    return [{ sum: `${left} = ${m[1]}`, got, want: Number(m[1]!.replace('−', '-')), places: m[2]?.length ?? 0 }];
  });
}
/** Working values are shown to four figures but carried in full, so the last figure may differ by one. */
const offBy = (s: { got: number; want: number; places: number }) => Math.abs(s.got - s.want) > Math.max(1.5 * 10 ** -s.places, 0.002 * Math.abs(s.want));

describe('printed arithmetic', () => {
  const lines = [...all.flatMap(words), ...strings(lesson)];
  it('is right wherever a sum is printed', () => {
    const sums = lines.flatMap(printedSums);
    expect(sums.length).toBeGreaterThan(45);
    expect(sums.filter(offBy)).toEqual([]);
  });
  it('the fractions of worked problem 4 and the equal products of disc A are right', () => {
    const steps = byId('P004').methods![0]!.steps.join(' ');
    expect(steps).toContain('(2/3)²');
    expect(steps).toContain('125 / 45 = 25/9');
    expect(steps).toContain('N / 900 = 5/3');
    expect([text('p004SpeedRatio600'), text('p004ForceRatio125'), text('p004SpeedRatio125')]).toEqual([2 / 3, 25 / 9, 5 / 3].map((v) => expect.closeTo(v, 12)));
    const [a, b] = CASES.P107.discA;
    expect(b.kg * b.mm).toBeCloseTo(a.kg * a.mm, 12);
  });
  it('the check would see a wrong one', () => {
    expect(printedSums('F = 47.12² × 0.06210 = 148.9 N').filter(offBy)).toHaveLength(1);
    expect(printedSums('|U| = √(6.384² + 61.77²) = 52.10').filter(offBy)).toHaveLength(1);
    expect(printedSums('62.10 × cos 275.90° = 6.38 and 75° + 90° = 165°').filter(offBy)).toEqual([]);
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
    for (const p of [...practice, ...items]) expect(Object.keys(p.advice!)).toEqual(p.fields.map((f) => f.id));
  });
  it.each([...practice, ...items].map((p) => [p.id, p] as const))('%s: the printed answers are right, and every slip is wrong and is named by its own reply', (_, p) => {
    const good = answers(p);
    expect(markAll(good, p.fields).allRight).toBe(true);
    p.fields.forEach((f, i) => {
      const advice = p.advice![f.id]!, reply = (v: string) => { const values = good.map((x, k) => (k === i ? v : x)), res = markAll(values, p.fields); expect(res.marks[i], `${f.id} ${v}`).toBe('wrong'); return adviceFor(p, values, res); };
      if (f.kind === 'choice') {
        if ('slips' in advice) throw new Error('A choice needs one reply per option');
        expect(advice).toHaveLength(f.options.length);
        f.options.forEach((_o, k) => { if (k !== f.answer) { expect(advice[k]!.length).toBeGreaterThan(20); expect(reply(String(k))).toContain(advice[k]); } });
        return;
      }
      if (!('slips' in advice)) throw new Error('A number needs its slips');
      // a reply does not hand over the answer; a number the question itself states is not a secret
      const hidden = (said: string) => { if (!p.prompt.includes(good[i]!)) expect(said.replace(f.label, '')).not.toMatch(new RegExp(`(?<![\\d.])${good[i]!.replace('.', '\\.')}(?![\\d]|\\.\\d)`)); };
      for (const s of advice.slips) { const said = reply(String(s.value)); expect(said).toContain(s.says); if (good[i] !== '0') hidden(said); }
      const other = reply(String(f.expected * 1.7 + 13));
      expect(other).toContain(advice.otherwise);
      if (good[i] !== '0') hidden(other);
    });
  });
  it('gives no marked answer away in a reply to a choice', () => {
    const said = (id: string, field: string, picked: number) => (items.find((p) => p.id === 'D07-' + id)!.advice![field] as readonly string[])[picked]!;
    // The second disc stays nowhere and the moment turns clockwise: neither reply names the disc that stays, the line or the sense.
    expect(said('P107', 'stays', 1)).toBe('The masses of disc B are at the same radius and are not equal, so gravity can turn it. Work out m r for each mass of both discs.');
    expect(said('P108', 'way', 1)).toBe('The heavy side is on the right, and gravity pulls it down. Picture which way that turns the disc.');
    expect(said('P104', 'option_e', 1)).toBe('Work out its m r: a smaller mass farther out can give the same m r as a larger one closer in.');
  });
  it('the second objective does not answer the guess of the Overview', () => {
    expect(metadata.objectives[1]!.title).toBe('Find the balance mass at a given radius, or the radius for a given mass, and the angle where it goes, and check that the polygon closes');
    for (const o of metadata.objectives) expect(o.title).not.toMatch(/opposite|heav/i);
  });
  it('each concept check has one reply for each option, and only the right one says so', () => {
    expect(lesson.concepts).toHaveLength(6);
    for (const c of lesson.concepts) {
      expect(c.check!.replies).toHaveLength(c.check!.options.length);
      c.check!.replies.forEach((r, k) => expect(r.startsWith('Right.'), r).toBe(k === c.check!.answer));
      if (c.figure) expect(FIGURES).toHaveProperty(c.figure);
    }
    expect(FIGURES).toHaveProperty(lesson.overview.figure);
  });
  it('asks for recall of every objective, and ends the scope line with the draft notice', () => {
    expect(lesson.recap.recall.map((r) => r.objective)).toEqual(metadata.objectives.map((o) => o.id));
    expect(lesson.scope.endsWith('Draft content, faculty review pending.')).toBe(true);
    expect(lesson.topicId).toBe(metadata.id);
  });
});
