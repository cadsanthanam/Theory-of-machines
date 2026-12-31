// C05 lesson and written problems. Every number a learner reads or is marked against is compared with draft/fixtures.json,
// which the reference scripts write without the models; the rest checks the rules of the questions and of the words.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import type { Problem } from '../../../src/shared/learning/types';
import { ASSESSMENT_NOTE, CASES, items as itemList, sig3, solved as solvedList, swingInput, table104 as table104Of } from '../content';
import type { CaseId, DesignProblem } from '../content';
import ref from '../draft/fixtures.json';
import { FIGURES, GLOSSARY, GOALS, lesson } from '../lesson';
import { metadata } from '../topic';
import { inputOf } from '../view';
const items = itemList(), solved = solvedList(), table104 = table104Of();

type Bag = Record<string, unknown>;
const fixture = (id: string) => ref.fixtures.find((f) => f.id === id)!;
const inputs = (id: string) => fixture(id).inputs as unknown as Record<string, number> & Record<string, string>;
const expected = <T,>(id: string): T => fixture(id).expected as unknown as T;
const deg = (rad: number) => (rad * 180) / Math.PI;
const rad = (d: number) => (d * Math.PI) / 180;
const mm = (metres: number) => 1000 * metres;

const all: readonly DesignProblem[] = [...solved, ...items];
const byId = (id: string) => all.find((p) => p.id === 'C05-' + id)!;
const answers = (p: Problem) => p.fields.map((f) => (f.kind === 'number' ? f.expected.toFixed(f.decimals) : String(f.answer)));
const LAW = { SHM: 'simple-harmonic', CYC: 'cycloidal', P345: 'polynomial-345', PAR: 'uniform-acceleration', UV: 'uniform-velocity' } as const;

type Peaks = { rise: { pressureAngle_rad: number; camAngle_rad: number }; return: { pressureAngle_rad: number; camAngle_rad: number } };
const F2 = expected<{ peaks: Peaks }>('C05-F2').peaks;
const F3 = expected<{ leastPitchCurveRadius_m: number; camRadiusThere_m: number }>('C05-F3');
const F5 = expected<{ value_m: number }>('C05-F5');
const F6 = expected<{ offset_m: number; riseThen_rad: number; sweep: { offset_m: number; return_rad: number }[] }>('C05-F6');
const F7 = expected<{ returnAngle_rad: number; bottomDwell_rad: number }>('C05-F7');
const F8 = expected<{ byLaw: { returnLaw: string; largestReturn_rad: number }[] }>('C05-F8');
const F9 = expected<{ leastRollerRadius_m: number; camRadiusThere_m: number; sweep: { rollerRadius_m: number; largestReturn_rad: number; camRadiusThere_m: number }[] }>('C05-F9');
const F11 = expected<{ pointedReturnAngle_rad: number }>('C05-F11');
const F14 = expected<{ baseRadiusMustExceed_m: number; faceWidthAtLeast_m: number }>('C05-F14');
const F16 = expected<{ byLaw: { law: string; peakVelocity_m_per_s: number; peakAcceleration_m_per_s2: number; peakFiniteJerk_m_per_s3: number; largestRise_rad: number; leastPitchCurveRadiusOnRise_m: number }[] }>('C05-F16');
const F17 = expected<{ strokeTime_s: number; byLaw: { law: string; peakVelocity_m_per_s: number; peakAcceleration_m_per_s2: number; peakFiniteJerk_m_per_s3: number }[] }>('C05-F17');
const F18 = expected<{ rise_rad: number; riseCamAngle_rad: number; return_rad: number; leastBaseRadius_m: number; leastWholeMillimetre: number; leastPitchCurveRadius_m: number; camAngle_rad: number; verdict: string }>('C05-F18');
const F19 = expected<{ atBase30: { leastPitchCurveRadius_m: number; largestReturn_rad: number }; leastBaseNoUndercut_m: number; leastBaseForLimit_m: number; leastWholeMillimetre: number }>('C05-F19');
const F21 = expected<{ atBase28: { return_rad: number; leastPitchCurveRadius_m: number; camAngle_rad: number }; leastBaseNoUndercut_m: number; leastBaseForLimit_m: number; leastWholeMillimetre: number }>('C05-F21');
type SwingCase = { returnAngle_rad: number; baseRadius_m: number; pivotDistance_m: number; largestRise_rad: number; largestReturn_rad: number; leastPitchCurveRadius_m: number };
const F22 = expected<{ cases: SwingCase[] }>('C05-F22').cases;
const swingCase = (back: number, base: number, pivot: number) => F22.find((c) => Math.abs(deg(c.returnAngle_rad) - back) < 1e-6 && Math.abs(mm(c.baseRadius_m) - base) < 1e-6 && Math.abs(mm(c.pivotDistance_m) - pivot) < 1e-6)!;
const F25 = expected<{ asGiven: { rise_rad: number; return_rad: number }; changes: { change: string; rise_rad: number; return_rad: number }[]; answer: string }>('C05-F25');
const F26 = expected<{ offset3Left: { rise_rad: number; return_rad: number } }>('C05-F26').offset3Left;
const F27 = expected<{ noseRadius_m: number; camRadiusThere_m: number }>('C05-F27');
const F28 = expected<{ baseRadiusMustExceed_m: number }>('C05-F28');
const F29 = expected<{ leastBaseRadius_m: number; leastWholeMillimetre: number }>('C05-F29');
const F30 = expected<{ leastBaseRadius_m: number; radiusToTip_m: number }>('C05-F30');
const F32 = expected<{ simpleHarmonic_m_per_s2: number; cycloidal_m_per_s2: number }>('C05-F32');
const F39 = expected<{ leastRbPlusSPlusS2_m: number; baseRadiusMustExceed_m: number; faceRight_m: number; faceLeft_m: number }>('C05-F39');

/** Field by field, the value in the units of the page. */
const MARKED: Record<string, Record<string, number>> = (() => {
  const back = (law: string) => deg(F8.byLaw.find((x) => x.returnLaw === law)!.largestReturn_rad);
  const rise = (law: string) => F16.byLaw.find((x) => x.law === law)!;
  const four = (law: string) => F17.byLaw.find((x) => x.law === law)!;
  const roller = (r: number) => F9.sweep.find((x) => Math.abs(mm(x.rollerRadius_m) - r) < 1e-6)!;
  const [shm, par, cyc, p345] = [rise('SHM'), rise('PAR'), rise('CYC'), rise('P345')];
  const base = swingCase(60, 30, 85);
  return {
    P001: { rise: deg(F2.rise.pressureAngle_rad), riseat: deg(F2.rise.camAngle_rad), fall: deg(F2.return.pressureAngle_rad), fallat: deg(F2.return.camAngle_rad), base: mm(F5.value_m), offset: Math.abs(mm(F6.offset_m)), riseThen: deg(F6.riseThen_rad), back: deg(F7.returnAngle_rad), bottom: deg(F7.bottomDwell_rad), p345: back('P345'), cyc: back('CYC'), par: back('PAR') },
    P002: { tight: mm(F3.leastPitchCurveRadius_m), left: mm(F3.camRadiusThere_m), pointed: deg(F11.pointedReturnAngle_rad), must: mm(F14.baseRadiusMustExceed_m), width: mm(F14.faceWidthAtLeast_m) },
    P003: { rise: deg(F18.rise_rad), riseat: deg(F18.riseCamAngle_rad), fall: deg(F18.return_rad), base: mm(F18.leastBaseRadius_m), whole: F18.leastWholeMillimetre, tight: mm(F18.leastPitchCurveRadius_m), tightat: deg(F18.camAngle_rad), left: mm(F18.leastPitchCurveRadius_m - inputs('C05-F18').rollerRadius_m!) },
    P004: { t: F17.strokeTime_s, v1: four('SHM').peakVelocity_m_per_s, a1: four('SHM').peakAcceleration_m_per_s2, j1: four('SHM').peakFiniteJerk_m_per_s3, v2: four('CYC').peakVelocity_m_per_s, a2: four('CYC').peakAcceleration_m_per_s2, j2: four('CYC').peakFiniteJerk_m_per_s3, v3: four('P345').peakVelocity_m_per_s, a3: four('P345').peakAcceleration_m_per_s2, j3: four('P345').peakFiniteJerk_m_per_s3 },
    P005: { tight: mm(F19.atBase30.leastPitchCurveRadius_m), fall: deg(F19.atBase30.largestReturn_rad), nocut: mm(F19.leastBaseNoUndercut_m), limit: mm(F19.leastBaseForLimit_m), whole: F19.leastWholeMillimetre },
    P006: { fall: deg(F21.atBase28.return_rad), tight: mm(F21.atBase28.leastPitchCurveRadius_m), tightat: deg(F21.atBase28.camAngle_rad), nocut: mm(F21.leastBaseNoUndercut_m), limit: mm(F21.leastBaseForLimit_m), whole: F21.leastWholeMillimetre },
    P007: { rise: deg(base.largestRise_rad), fall: deg(base.largestReturn_rad), tight: mm(base.leastPitchCurveRadius_m), b35p: deg(swingCase(60, 35, 90).largestReturn_rad), r75: deg(swingCase(75, 30, 85).largestReturn_rad), r80: deg(swingCase(80, 30, 85).largestReturn_rad) },
    P008: { five: deg(roller(5).largestReturn_rad), leftfive: mm(roller(5).camRadiusThere_m), twenty: deg(roller(20).largestReturn_rad), lefttwenty: mm(roller(20).camRadiusThere_m), least: mm(F9.leastRollerRadius_m), whole: 13, left: mm(roller(13).camRadiusThere_m) },
    P009: { v1: shm.peakVelocity_m_per_s, a1: shm.peakAcceleration_m_per_s2, j1: shm.peakFiniteJerk_m_per_s3, p1: deg(shm.largestRise_rad), r1: mm(shm.leastPitchCurveRadiusOnRise_m), a2: par.peakAcceleration_m_per_s2, p2: deg(par.largestRise_rad), r2: mm(par.leastPitchCurveRadiusOnRise_m), a3: cyc.peakAcceleration_m_per_s2, j3: cyc.peakFiniteJerk_m_per_s3, p3: deg(cyc.largestRise_rad), r3: mm(cyc.leastPitchCurveRadiusOnRise_m), a4: p345.peakAcceleration_m_per_s2, j4: p345.peakFiniteJerk_m_per_s3, p4: deg(p345.largestRise_rad), r4: mm(p345.leastPitchCurveRadiusOnRise_m) },
    P010: { least: mm(F39.leastRbPlusSPlusS2_m), must: mm(F39.baseRadiusMustExceed_m), length: mm(F39.faceRight_m + F39.faceLeft_m) },
    P101: { a: deg(Math.max(F25.asGiven.rise_rad, F25.asGiven.return_rad)), c: deg(Math.max(F25.changes[1]!.rise_rad, F25.changes[1]!.return_rad)) },
    P102: { ret: deg(F26.return_rad), rise: deg(F26.rise_rad) },
    P103: { a: mm(F27.noseRadius_m), b: mm(F27.camRadiusThere_m) },
    P104: { a: mm(F28.baseRadiusMustExceed_m) },
    P105: { a: F29.leastWholeMillimetre },
    P106: { a: mm(F30.leastBaseRadius_m) },
    P107: {},
    P108: { shm: F32.simpleHarmonic_m_per_s2, cyc: F32.cycloidal_m_per_s2 },
  };
})();

describe('numbers against the independent reference', () => {
  const CASE_FIXTURE: Record<CaseId, string> = { brief: 'C05-F1', chapter: 'C05-F16', sharp: 'C05-F19', P003: 'C05-F18', P006: 'C05-F21', P010: 'C05-F39', P101: 'C05-F25', P102: 'C05-F26', P103: 'C05-F27', P104: 'C05-F28', P105: 'C05-F29', P106: 'C05-F30', flat: 'C05-F14' };
  it.each(Object.entries(CASE_FIXTURE) as [CaseId, string][])('the sizes of %s are the reference’s', (id, f) => {
    const got = inputOf(CASES[id]), p = got.program, want = inputs(f);
    const pairs: [number | undefined, number | undefined][] = [[got.baseRadius, want.baseRadius_m], [got.rollerRadius, want.follower === 'flat-face' || want.rollerRadius_m === 0 ? undefined : want.rollerRadius_m], [p.lift, want.lift_m], [p.riseAngle, want.rise_rad], [p.topDwell, want.topDwell_rad], [p.returnAngle, want.return_rad ?? want.returnAngle_rad], [p.bottomDwell, want.bottomDwell_rad]];
    for (const [g, w] of pairs) if (w !== undefined) expect(g).toBeCloseTo(w, 9);
    if (want.riseLaw) expect([p.riseLaw, p.returnLaw]).toEqual([LAW[String(want.riseLaw) as keyof typeof LAW], LAW[String(want.returnLaw) as keyof typeof LAW]]);
  });
  it('the swinging follower is the reference’s', () => {
    const got = swingInput(), want = inputs('C05-F22'), base = swingCase(60, 30, 85);
    expect([got.program.swing, got.armLength, got.rollerRadius, got.program.riseAngle, got.program.topDwell]).toEqual([want.swing_rad!, want.armLength_m!, want.rollerRadius_m!, want.rise_rad!, want.topDwell_rad!].map((x) => expect.closeTo(x, 9)));
    expect([got.baseRadius, got.pivotDistance, got.program.returnAngle]).toEqual([base.baseRadius_m, base.pivotDistance_m, base.returnAngle_rad].map((x) => expect.closeTo(x, 9)));
  });
  it.each(all.map((p) => [p.id, p] as const))('%s: every marked number is the reference’s', (_, p) => {
    const want = MARKED[p.id.slice(4)]!, numbers = p.fields.filter((f) => f.kind === 'number');
    expect(numbers.map((f) => f.id).sort()).toEqual(Object.keys(want).sort());
    for (const f of numbers) {
      const value = want[f.id]!;
      expect(Math.abs(f.expected - value), `${p.id} ${f.id}: ${f.expected} against ${value}`).toBeLessThanOrEqual(1e-6 * Math.max(1, Math.abs(value)));
    }
  });
  it('the marked choices are what the reference finds', () => {
    const option = (id: string, field: string) => { const f = byId(id).fields.find((x) => x.id === field)!; if (f.kind !== 'choice') throw new Error(field); return f.options[f.answer]!; };
    expect(F18.verdict).toBe('follows');
    expect(option('P003', 'cut')).toBe('No');
    expect(option('P101', 'b')).toContain(F25.answer.replace(' deg', '°'));
    expect(F26.return_rad).toBeLessThan(F2.return.pressureAngle_rad);
    expect(option('P102', 'a')).toBe('left');
    const noStep = expected<{ noStep: string[] }>('C05-F31').noStep;
    for (const [law, field] of [['UV', 'uv'], ['SHM', 'shm'], ['PAR', 'par'], ['CYC', 'cyc'], ['P345', 'p345']] as const) expect(option('P107', field), law).toBe(noStep.includes(law) ? 'no step' : 'a step or a jump');
    expect(option('P004', 'step')).toBe('simple harmonic only');
  });
  it('the table of the flat-face question is the reference’s', () => {
    expect(table104.map((r) => r.name)).toHaveLength(6);
    expect(Math.min(...table104.map((r) => r.s + r.slope2))).toBeCloseTo(-mm(F28.baseRadiusMustExceed_m), 6);
  });
});

/** Every number printed in the text of the lesson, the figures and the problems. */
const strings = (v: unknown): string[] => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v as Bag).flatMap(strings) : []);
// A link's address is not text on the page.
const { topicId: _t, overview: { prior, ...overview }, ...rest } = lesson; void _t;
const lessonText = { ...rest, overview, prior: prior.map(({ label, text }) => ({ label, text })) };
const learner = [
  // The objective a recall belongs to is a key of the data, not text on the page.
  ...strings(lessonText).filter((t) => !/^LO\d$/.test(t)), ...strings(FIGURES), ...strings(GOALS), ...strings(GLOSSARY), ASSESSMENT_NOTE,
  ...all.flatMap((p) => [p.prompt, p.hint ?? '', p.explanation, ...(p.given ?? []), ...strings(p.methods), ...p.fields.flatMap((f) => [f.label, ...(f.kind === 'choice' ? f.options : [])]), ...strings(p.advice)]),
];
const numbersIn = (t: string) => (t.match(/\d+(?:\.\d+)?/g) ?? []);

describe('every printed number comes from the reference or from the given data', () => {
  // The pool: every number of every fixture in the units of the page, those rounded to three figures, values worked here from fixture
  // inputs, and the constants of the text (given sizes, coefficients of the laws and small counts).
  const pool: number[] = [];
  const add = (v: number) => { pool.push(Math.abs(v)); if (v !== 0 && Number.isFinite(v)) pool.push(Math.abs(Number(v.toPrecision(3)))); };
  const walk = (x: unknown) => { if (typeof x === 'number') { add(x); add(mm(x)); add(deg(x)); } else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
  ref.fixtures.forEach((f) => { walk(f.inputs); walk(f.expected); });
  [0, 1, 2, 3, 4, 5, 6, 8, 10, 15, 16, 0.01, 0.02, 0.2, 0.1, 30, 45, 60, 90, 360].forEach(add);
  Array.from({ length: 13 }, (_, i) => 30 * i).forEach(add);
  [12, 13, 14, 20, 29, 35, 36, 40, 50, 75, 80, 100, 110, 120, 150, 170, 180, 200, 210, 64, 33].forEach(add); // given sizes and strokes the text names
  // Sizes worked here from the fixtures: prime radius, tip radius, dwells, the slips of the text.
  const i1 = inputs('C05-F1'), prime = mm(i1.baseRadius_m! + i1.rollerRadius_m!), lift = mm(i1.lift_m!);
  [prime, prime + lift, lift + 90 * -1, mm(F19.leastBaseNoUndercut_m) + 10 + lift, mm(F19.leastBaseNoUndercut_m) + 10, 90 + 60, 60 * 60, 10 * 360, mm(F5.value_m - i1.baseRadius_m!)].forEach(add);
  add(mm(F18.leastBaseRadius_m + inputs('C05-F18').rollerRadius_m!)); add(deg(F18.return_rad));
  add(mm(inputs('C05-F21').baseRadius_m! + inputs('C05-F21').rollerRadius_m!) + mm(inputs('C05-F21').lift_m!));
  add(mm(F18.leastPitchCurveRadius_m - inputs('C05-F18').rollerRadius_m!)); add(mm(inputs('C05-F28').lift_m!) / 2);
  // P009: the step at mid-stroke of uniform acceleration is twice the step at an end.
  add(2 * F16.byLaw.find((x) => x.law === 'PAR')!.peakAcceleration_m_per_s2);
  // P010: the two sums of s and s″, and the base less the lower one.
  const s10 = expected<{ sPlusS2AtRiseEnd_m: number; sPlusS2AtReturnStart_m: number }>('C05-F39'), h10 = mm(inputs('C05-F39').lift_m!);
  [h10 - mm(s10.sPlusS2AtRiseEnd_m), h10 - mm(s10.sPlusS2AtReturnStart_m), -mm(s10.sPlusS2AtReturnStart_m)].forEach(add);
  // The second derivative of simple harmonic motion at a tip, −h π²/(2β²), for the tips the text names.
  for (const [h, beta] of [[20, 60], [20, 30], [18, 50], [15, 70], [15, 100], [12, 90], [12, 60]] as const) add((h * Math.PI ** 2) / (2 * rad(beta) ** 2));
  // The slips of the questions, worked from the reference's inputs.
  const p103 = inputs('C05-F27'), r103 = mm(p103.baseRadius_m! + p103.rollerRadius_m! + p103.lift_m!); add(r103);
  add(mm(F30.radiusToTip_m)); add(mm(F30.radiusToTip_m) - 20); add(mm(F30.radiusToTip_m) - 12);
  add(mm(F29.leastBaseRadius_m) + 8);
  const knownAt = (printed: string) => { const digits = printed.split('.')[1]?.length ?? 0, x = Number(printed); return pool.some((v) => Math.abs(v - x) <= 0.5 * 10 ** -digits + 1e-9); };
  it('has no number that the pool does not hold', () => {
    const unknown = learner.flatMap((t) => numbersIn(t).filter((n) => !knownAt(n)).map((n) => `${n} in: ${t}`));
    expect(unknown).toEqual([]);
  });
  it('would see a wrong number', () => { expect(knownAt('32.97')).toBe(false); expect(knownAt('84.47')).toBe(false); expect(knownAt('84.40')).toBe(true); expect(sig3(1601.8)).toBe('1600'); });
});

/** Every "a = b = c" chain in a text, each part worked out from the printed figures; the parts of a chain agree to the digits printed. */
function printedChains(text: string): { shown: string; got: number; want: number; digits: number }[] {
  const toJs = (s: string) => s.replace(/(cos|sin) (\d+(?:\.\d+)?)°/g, 'Math.$1($2*Math.PI/180)').replace(/([\d)²]) ?Math\.(cos|sin)/g, '$1*Math.$2').replace(/√\(/g, 'Math.sqrt(')
    .replace(/(\d)π/g, '$1*Math.PI').replace(/π/g, 'Math.PI').replace(/(\d)\(/g, '$1*(').replace(/\(([^()]*)\)²/g, '(($1))**2').replace(/(\d)²/g, '$1**2')
    .replace(/×/g, '*').replace(/−/g, '-').replace(/°| mm/g, '');
  const value = (s: string): number | null => { try { const v = new Function('return ' + toJs(s))() as unknown; return typeof v === 'number' && Number.isFinite(v) ? v : null; } catch { return null; } };
  const out: { shown: string; got: number; want: number; digits: number }[] = [];
  for (const found of text.matchAll(/(?:cos|sin|[\d.×/+−()²√°π= ]| mm)+/g)) {
    const after = text.slice(found.index + found[0].length);
    if (found[0].includes('°') && after.startsWith('rad')) continue;
    // What follows a one-letter symbol ("2u²h = ...") belongs to that symbol and is not a number on its own.
    const raw = found[0].split('='); if (/(?<![A-Za-z])[A-Za-zθβρψφλΛγ′] ?$/.test(text.slice(0, found.index))) raw.shift();
    const parts = raw.map((p) => p.trim().replace(/\.$/, '').replace(/^\+/, '')).filter((p) => /\d/.test(p));
    if (parts.length < 2) continue;
    const last = parts[parts.length - 1]!, end = value(last), digits = /^−?\d+\.(\d+)/.exec(last)?.[1]!.length ?? 0;
    if (end === null) continue;
    for (const part of parts.slice(0, -1)) { const v = value(part); if (v !== null) out.push({ shown: `${part} = ${last}`, got: v, want: end, digits }); }
  }
  return out;
}
describe('printed arithmetic can be repeated from the printed figures', () => {
  const texts = all.flatMap((p) => [...strings(p.methods), ...(p.hints ?? []), ...strings(p.advice)].map((s) => [p.id, s] as const));
  // A printed figure is itself rounded, so a sum of printed figures may differ by a few of its last digit, or by half a percent.
  it.each(texts)('%s: %s', (_, text) => { for (const c of printedChains(text)) expect(Math.abs(c.got - c.want), c.shown).toBeLessThanOrEqual(Math.max(c.digits === 0 ? 0 : 3 * 10 ** -c.digits, 0.005 * Math.abs(c.want)) + 1e-9); });
  it('the check sees the sums, and would see a wrong one', () => {
    expect(texts.reduce((n, [, t]) => n + printedChains(t).length, 0)).toBeGreaterThanOrEqual(7);
    const [bad] = printedChains('h = 2 × 10 = 26 mm'); expect(Math.abs(bad!.got - bad!.want)).toBeGreaterThan(2);
  });
});

describe('questions and feedback', () => {
  const asked = all.filter((p) => p.kind !== 'worked');
  it('has five worked and five practice problems in pairs, and two questions for every objective', () => {
    // The shared page sets the n-th worked example beside the n-th practice problem.
    const ids = (kind: string) => solved.filter((p) => p.kind === kind).map((p) => p.id.slice(4));
    expect(ids('worked')).toEqual(['P001', 'P002', 'P005', 'P007', 'P009']);
    expect(ids('practice')).toEqual(['P003', 'P010', 'P006', 'P008', 'P004']);
    expect(items.map((p) => p.lo)).toEqual(metadata.objectives.flatMap((o) => [o.id, o.id]));
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
    for (const p of all) expect(new Set(p.fields.map((f) => f.id)).size, p.id).toBe(p.fields.length);
  });
  it('every problem with hints hands them, in order, to the card that shows them', () => {
    for (const p of all.filter((x) => x.kind !== 'worked')) { expect(p.hints!.length, p.id).toBeGreaterThan(0); expect(p.hint).toBe(p.hints!.join(' ')); }
  });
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
      expect(reply(String(f.expected * 2.9 + 17.7))).toContain(advice.otherwise);
    });
  });
  // Values of wrong methods, worked out here from the reference and not from the slips listed in content.ts.
  it.each<[string, string, string, number]>([
    ['P003', 'whole', 'rounded down', F18.leastWholeMillimetre - 1], ['P003', 'whole', 'the prime circle', 38.39], ['P003', 'whole', 'the prime circle', 39],
    ['P102', 'ret', 'left in line', deg(F2.return.pressureAngle_rad)], ['P102', 'rise', 'left in line', deg(F2.rise.pressureAngle_rad)],
    ['P103', 'b', 'the pitch radius', mm(F27.noseRadius_m)],
    ['P105', 'a', 'rounded down', F29.leastWholeMillimetre - 1], ['P105', 'a', 'the prime circle', Math.ceil(mm(F29.leastBaseRadius_m) + 8)],
    ['P106', 'a', 'the prime circle', mm(F30.radiusToTip_m) - 20], ['P106', 'a', 'the radius to the tip', mm(F30.radiusToTip_m)],
    ['P101', 'c', 'the return', deg(F25.changes[1]!.return_rad)],
  ])('%s %s refuses the wrong method "%s" and names it', (id, field, _method, value) => {
    const p = byId(id), k = p.fields.findIndex((f) => f.id === field), f = p.fields[k]!, good = answers(p);
    const values = good.map((x, n) => (n === k ? String(value) : x)), res = markAll(values, p.fields);
    expect(res.marks[k]).toBe('wrong');
    const advice = p.advice![f.id]!;
    if (!('slips' in advice)) throw new Error('A number needs its slips');
    expect(advice.slips.map((s) => s.says).some((says) => adviceFor(p, values, res).includes(says))).toBe(true);
  });
  it('the answer rule: one percent and a margin by quantity; a whole millimetre is exact', () => {
    const margin: Record<string, number> = { mm: 0.02, '°': 0.2, 'm/s²': 0.02, 'm/s': 0.002, 'm/s³': 1, s: 0.0002 };
    for (const p of all) for (const f of p.fields) if (f.kind === 'number') {
      const want = f.decimals === 0 && f.unit === 'mm' ? 0 : 0.01 * Math.abs(f.expected) + margin[f.unit]!;
      expect(f.abs, `${p.id} ${f.id}`).toBeCloseTo(want, 9);
    }
  });
  it('the printed figures of the solutions are accepted as answers', () => {
    const p = byId('P004'), printed: Record<string, string> = { j1: '1600', j2: '4080', j3: '6200' };
    const values = p.fields.map((f, n) => printed[f.id] ?? answers(p)[n]!);
    expect(markAll(values, p.fields).marks.every((m) => m === 'right')).toBe(true);
  });
});

describe('language and structure', () => {
  it('uses the words of the lesson and no internal names', () => { for (const s of learner) { expect(s).not.toMatch(/counter-?clockwise|fixture|infeasible|invalid|undefined|NaN|\bC0\d|\bLO\d/); } });
  it('concept checks have one reply per option, and only the right one says so', () => { for (const c of lesson.concepts) if (c.check) { const k = c.check; expect(k.replies).toHaveLength(k.options.length); k.replies.forEach((r, i) => expect(r.startsWith('Right')).toBe(i === k.answer)); } });
  it('six concepts have a check; the last one states the limits', () => { expect(lesson.concepts.map((c) => !!c.check)).toEqual([true, true, true, true, true, true, false]); });
  it('every figure a page asks for is described', () => {
    for (const c of lesson.concepts) if (c.figure) expect(FIGURES).toHaveProperty(c.figure);
    for (const p of all) if (p.figure) expect(FIGURES).toHaveProperty(p.figure);
    expect(FIGURES).toHaveProperty(lesson.overview.figure);
  });
  it('recalls every objective and ends the scope line as required', () => {
    expect(lesson.recap.recall.map((r) => r.objective)).toEqual(metadata.objectives.map((o) => o.id));
    expect(lesson.scope.endsWith('Draft content, faculty review pending.')).toBe(true);
  });
});
