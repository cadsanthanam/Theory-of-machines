// C04 lesson and written problems. Every number a learner reads or is marked against is compared with draft/fixtures.json,
// which the reference scripts write without the model; the rest checks the rules of the questions and of the words.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import type { Problem } from '../../../src/shared/learning/types';
import { cardName, LAB_CASES, problemOf, ARCS, ASSESSMENT_NOTE, CASES, items as itemList, solved as solvedList } from '../content';
import type { CaseId, SwingProblem } from '../content';
import ref from '../draft/fixtures.json';
import { FIGURES, GLOSSARY, GOALS, lesson } from '../lesson';
import { metadata } from '../topic';
import { inputOf } from '../view';

type Bag = Record<string, unknown>;
const fixture = (id: string) => ref.fixtures.find((f) => f.id === id)!;
const inputs = (id: string) => fixture(id).inputs as unknown as Record<string, number> & { program: Record<string, number | string>; direction: string };
const expected = <T,>(id: string): T => fixture(id).expected as unknown as T;
const deg = (rad: number) => (rad * 180) / Math.PI;
const rad = (d: number) => (d * Math.PI) / 180;
const mm = (metres: number) => 1000 * metres;

const items = itemList(), solved = solvedList();
const all: readonly SwingProblem[] = [...solved, ...items];
const byId = (id: string) => all.find((p) => p.id === 'C04-' + id)!;
const answers = (p: Problem) => p.fields.map((f) => (f.kind === 'number' ? f.expected.toFixed(f.decimals) : String(f.answer)));

type Peak = { stroke: string; pressureAngle_rad: number; camAngle_rad: number };
type Station = { camAngle_rad: number; swing_rad: number; radius_m: number; pressureAngle_rad: number; profileRadius_m: number };
type Rate = { stroke: string; angularVelocity_rad_per_s: number; angularAcceleration_rad_per_s2: number; centreSpeed_m_per_s: number; centreAcceleration_m_per_s2: number };
const F1 = expected<{ stations: Station[] }>('C04-F1');
const station = (list: Station[], d: number) => list.find((s) => Math.abs(deg(s.camAngle_rad) - d) < 1e-6)!;
const peaks = (list: Peak[]) => { const one = (stroke: string) => list.find((p) => p.stroke === stroke)!; return { rise: Math.abs(deg(one('rise').pressureAngle_rad)), riseat: deg(one('rise').camAngle_rad), fall: Math.abs(deg(one('return').pressureAngle_rad)), fallat: deg(one('return').camAngle_rad) }; };
const F2 = expected<{ peaks: Peak[] }>('C04-F2');
const F3 = expected<{ profileRadius_m: number; rollerCentreLessRollerRadius_m: number }>('C04-F3');
const F4 = expected<{ radiusGain_m: number; arcTravel_m: number }>('C04-F4');
const F5 = expected<{ leastPitchCurveRadius_m: number; camRadiusThere_m: number }>('C04-F5');
const F6 = expected<{ riseTime_s: number; returnTime_s: number; rates: Rate[] }>('C04-F6');
const F8 = expected<{ peaks: Peak[] }>('C04-F8');
const F9 = expected<{ startDirection_rad: number }>('C04-F9');
const F10 = expected<{ startDirection_rad: number; stations: Station[]; pressureAngleLowDwell_rad: number; pressureAngleHighDwell_rad: number; peaks: Peak[]; radiusAtFullSwing_m: number; radiusGain_m: number; arcTravel_m: number; leastPitchCurveRadius_m: number }>('C04-F10');
const F11 = expected<{ rates: Rate[] }>('C04-F11');
const F12 = expected<{ swing_rad: number; startDirection_rad: number; radiusAtFullSwing_m: number; radiusGain_m: number }>('C04-F12');
const F13 = expected<{ byDirection: { direction: string; pressureAngle60_rad: number; pressureAngle210_rad: number; pressureAngleTopDwell_rad: number }[] }>('C04-F13');
const F14 = expected<{ peaks: Peak[] }>('C04-F14');
const F15 = expected<{ choices: { return_rad: number; largestReturn_rad: number; meets25deg: boolean }[] }>('C04-F15');
const F16 = expected<{ choices: { rise_rad: number; largestRise_rad: number; largestReturn_rad: number; meets27deg: boolean }[] }>('C04-F16');
const F19 = expected<{ leastPitchCurveRadius_m: number }>('C04-F19');
const F22 = expected<{ startDirection_rad: number; radiusAtFullSwing_m: number }>('C04-F22');
const F23 = expected<{ swing_rad: number; startDirection_rad: number; radiusAtFullSwing_m: number }>('C04-F23');
const F24 = expected<{ points: { distanceFromO_m: number }[]; distanceBand_m: number }>('C04-F24');
const F25 = expected<{ profileRadius_m: number }>('C04-F25');
const F26 = expected<{ pressureAngle60_rad: number; pressureAngle210_rad: number }>('C04-F26');
const F27 = expected<{ riseCounterClockwise_rad: number; riseClockwise_rad: number; smallerRiseDirection: string; pressureAngleTopDwell_rad: number }>('C04-F27');
const F28 = expected<{ arcTravel14_m: number; arcTravel16_m: number; chosenSwing_rad: number; pressureAngleTopDwell_rad: number }>('C04-F28');
const F29 = expected<{ return90_rad: number; return120_rad: number; chosenReturn_rad: number }>('C04-F29');

/** Field by field, the value in the units of the page. */
const MARKED: Record<string, Record<string, number>> = (() => {
  const p1 = peaks(F2.peaks), p3 = peaks(F10.peaks), p6 = peaks(F14.peaks);
  const rate = (list: Rate[], stroke: string) => list.find((r) => r.stroke === stroke)!;
  const [acw, cw] = ['counter-clockwise', 'clockwise'].map((d) => F13.byDirection.find((x) => x.direction === d)!);
  const i3 = inputs('C04-F10');
  return {
    P001: { psi0: deg(F9.startDirection_rad), r30: mm(station(F1.stations, 30).radius_m), r60: mm(station(F1.stations, 60).radius_m), r90: mm(station(F1.stations, 90).radius_m), phi60: deg(acw!.pressureAngle60_rad), phitop: deg(acw!.pressureAngleTopDwell_rad), risemax: p1.rise, riseat: p1.riseat, fallmax: p1.fall, fallat: p1.fallat, gain: mm(F4.radiusGain_m), arc: mm(F4.arcTravel_m), cam30: mm(F3.profileRadius_m), tight: mm(F5.leastPitchCurveRadius_m), tightcam: mm(F5.camRadiusThere_m) },
    P002: { trise: F6.riseTime_s, tfall: F6.returnTime_s, wr: rate(F6.rates, 'rise').angularVelocity_rad_per_s, ar: rate(F6.rates, 'rise').angularAcceleration_rad_per_s2, vr: rate(F6.rates, 'rise').centreSpeed_m_per_s, acr: rate(F6.rates, 'rise').centreAcceleration_m_per_s2, wf: rate(F6.rates, 'return').angularVelocity_rad_per_s, af: rate(F6.rates, 'return').angularAcceleration_rad_per_s2, vf: rate(F6.rates, 'return').centreSpeed_m_per_s, acf: rate(F6.rates, 'return').centreAcceleration_m_per_s2 },
    P003: { prime: mm(i3.baseRadius_m! + i3.rollerRadius_m!), psi0: deg(F10.startDirection_rad), s60: deg(station(F10.stations, 60).swing_rad), s90: deg(station(F10.stations, 90).swing_rad), s240: deg(station(F10.stations, 240).swing_rad), full: mm(F10.radiusAtFullSwing_m), arc: mm(F10.arcTravel_m), gain: mm(F10.radiusGain_m), low: deg(F10.pressureAngleLowDwell_rad), high: deg(F10.pressureAngleHighDwell_rad), risemax: p3.rise, riseat: p3.riseat, fallmax: p3.fall, fallat: p3.fallat, wr: rate(F11.rates, 'rise').angularVelocity_rad_per_s, ar: rate(F11.rates, 'rise').angularAcceleration_rad_per_s2, wf: rate(F11.rates, 'return').angularVelocity_rad_per_s, af: rate(F11.rates, 'return').angularAcceleration_rad_per_s2 },
    P004: { swing: deg(F12.swing_rad), psi0: deg(F12.startDirection_rad), full: mm(F12.radiusAtFullSwing_m) },
    P005: { a60: deg(acw!.pressureAngle60_rad), c60: deg(cw!.pressureAngle60_rad), a210: deg(acw!.pressureAngle210_rad), c210: deg(cw!.pressureAngle210_rad), top: deg(acw!.pressureAngleTopDwell_rad) },
    P006: { rise: p6.rise, riseat: p6.riseat, fall: p6.fall, fallat: p6.fallat },
    P007: { r90: deg(F15.choices[0]!.largestReturn_rad), r105: deg(F15.choices[1]!.largestReturn_rad), r120: deg(F15.choices[2]!.largestReturn_rad), wait: 360 - 120 - 60 - 105 },
    P008: { r150: deg(F16.choices[0]!.largestRise_rad), r165: deg(F16.choices[1]!.largestRise_rad), r180: deg(F16.choices[2]!.largestRise_rad), ret: deg(F16.choices[1]!.largestReturn_rad), wait: 360 - 165 - 30 - 120 },
    P101: { a: deg(F22.startDirection_rad), b: mm(F22.radiusAtFullSwing_m) },
    P102: { a: deg(F23.swing_rad), b: mm(F23.radiusAtFullSwing_m) },
    P103: { r60: mm(F24.points[0]!.distanceFromO_m), r240: mm(F24.points[1]!.distanceFromO_m) },
    P104: { a: mm(F25.profileRadius_m) },
    P105: { a: deg(Math.abs(F26.pressureAngle60_rad)), b: deg(Math.abs(F26.pressureAngle210_rad)) },
    P106: { b: deg(Math.abs(F27.pressureAngleTopDwell_rad)) },
    P107: { b: deg(Math.abs(F28.pressureAngleTopDwell_rad)) },
    P108: { b: deg(F29.return120_rad) },
  };
})();

describe('numbers against the independent reference', () => {
  const CASE_FIXTURE: Record<CaseId, string> = { preset: 'C04-F1', P003: 'C04-F10', P006: 'C04-F14', P101: 'C04-F22', P103: 'C04-F24', P104: 'C04-F25', P105: 'C04-F26', P107short: 'C04-F28', P107: 'C04-F28', P108: 'C04-F29' };
  it.each(Object.entries(CASE_FIXTURE) as [CaseId, string][])('the sizes of %s are the reference’s', (id, f) => {
    const got = inputOf(CASES[id]), want = inputs(f);
    expect(got.direction).toBe(want.direction);
    expect([got.pivotDistance, got.armLength, got.baseRadius, got.rollerRadius]).toEqual([want.pivotDistance_m!, want.armLength_m!, want.baseRadius_m!, want.rollerRadius_m!].map((x) => expect.closeTo(x, 12)));
  });
  it('the two swings given by an arc are the reference’s', () => {
    for (const [id, f] of [['P004', 'C04-F12'], ['P102', 'C04-F23']] as const) {
      const a = ARCS[id], want = inputs(f);
      expect([a.armMm, a.pivotMm, a.primeMm, a.arcMm]).toEqual([want.armLength_m!, want.pivotDistance_m!, want.primeRadius_m!, want.arcTravel_m!].map((x) => expect.closeTo(mm(x), 9)));
    }
  });
  it.each(all.map((p) => [p.id, p] as const))('%s: every marked number is the reference’s', (_, p) => {
    const want = MARKED[p.id.slice(4)]!, numbers = p.fields.filter((f) => f.kind === 'number');
    expect(numbers.map((f) => f.id).sort()).toEqual(Object.keys(want).sort());
    for (const f of numbers) {
      const value = want[f.id]!;
      expect(Math.abs(f.expected - value), `${p.id} ${f.id}: ${f.expected} against ${value}`).toBeLessThanOrEqual(1e-6 * Math.max(1, Math.abs(value)));
    }
  });
  it('the other direction’s largest values in the worked solution are the reference’s', () => {
    const cw = peaks(F8.peaks);
    expect(strings(byId('P005').methods).join(' ')).toContain(`clockwise ${cw.rise.toFixed(1)}° and ${cw.fall.toFixed(1)}°`);
  });
  it('the marked choices are what the reference finds', () => {
    const option = (id: string, field: string) => { const f = byId(id).fields.find((x) => x.id === field)!; if (f.kind !== 'choice') throw new Error(field); return f.options[f.answer]!; };
    expect(option('P006', 'dir')).toBe('anticlockwise');
    expect(option('P007', 'short')).toBe(Math.round(deg(F15.choices.find((c) => c.meets25deg)!.return_rad)) + '°');
    expect(option('P008', 'short')).toBe(Math.round(deg(F16.choices.find((c) => c.meets27deg)!.rise_rad)) + '°');
    expect(F19.leastPitchCurveRadius_m).toBeLessThan(0.01);
    expect(option('P104', 'b')).toMatch(/^No/);
    expect(option('P106', 'a')).toBe(F27.smallerRiseDirection);
    expect(F28.arcTravel14_m).toBeLessThan(0.02);
    expect(option('P107', 'a')).toBe(Math.round(deg(F28.chosenSwing_rad)) + '°');
    expect(option('P108', 'a')).toBe(Math.round(deg(F29.chosenReturn_rad)) + '°');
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
  // The pool: every number of every fixture in the units of the page, values worked here from fixture inputs, and the constants of
  // the text (station angles, the marking rule and small counts).
  const pool: number[] = [];
  const add = (v: number) => pool.push(Math.abs(v));
  const walk = (x: unknown) => { if (typeof x === 'number') { add(x); add(mm(x)); add(deg(x)); } else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
  ref.fixtures.forEach((f) => { walk(f.inputs); walk(f.expected); });
  [0, 1, 2, 3, 4, 0.02, 0.1, 0.2, 90, 360].forEach(add);
  Array.from({ length: 13 }, (_, i) => 30 * i).forEach(add); // stations
  [5, 25, 27, 75, 105, 165, 230].forEach(add); // limits, offered strokes and angles the text names
  // The preset at 30° and 60°, from its sizes and the reference's stations.
  const i1 = inputs('C04-F1'), c = mm(i1.pivotDistance_m!), L = mm(i1.armLength_m!), Rp = mm(i1.baseRadius_m! + i1.rollerRadius_m!), Rr = mm(i1.rollerRadius_m!);
  const s30 = station(F1.stations, 30), s60 = station(F1.stations, 60), r30 = mm(s30.radius_m), phi30 = Math.abs(deg(s30.pressureAngle_rad));
  const psi0 = deg(F9.startDirection_rad), psi60 = psi0 + deg(s60.swing_rad), slope60 = (Math.PI / 2) * (15 / 120), Ll = L * slope60;
  const gamma = deg(Math.acos((L * L + r30 * r30 - c * c) / (2 * L * r30))), off = 90 - gamma;
  [Math.cos(rad(psi0)), psi60, deg(s60.swing_rad), slope60, Ll, L - c * Math.cos(rad(psi60)), c * Math.sin(rad(psi60)), psi0 + 15, c * Math.cos(rad(psi0 + 15)), c * Math.sin(rad(psi0 + 15)), gamma, off, off + phi30, r30 - Rr, Rp].forEach(add);
  // P002: the cam speed in rad/s and the arm in metres. P005 at 210°: half way down the return.
  add((200 * 2 * Math.PI) / 60); add(i1.armLength_m!); add(L * (Math.PI / 2) * (15 / 90) * Math.sin(Math.PI / 3));
  const psi210 = psi0 + deg(station(F1.stations, 210).swing_rad); [L * (Math.PI / 2) * (15 / 90), L - c * Math.cos(rad(psi210)), c * Math.sin(rad(psi210))].forEach(add);
  // P003, P004 and the questions.
  add(deg(F10.startDirection_rad) + 20);
  add(mm(F12.radiusGain_m)); add(F12.swing_rad);
  add(mm(inputs('C04-F22').baseRadius_m! + inputs('C04-F22').rollerRadius_m!)); add(mm(inputs('C04-F24').baseRadius_m! + inputs('C04-F24').rollerRadius_m!));
  add(deg(F23.startDirection_rad)); add(deg(F22.startDirection_rad));
  const knownAt = (printed: string) => { const digits = printed.split('.')[1]?.length ?? 0, x = Number(printed); return pool.some((v) => Math.abs(v - x) <= 0.5 * 10 ** -digits + 1e-9); };
  it('has no number that the pool does not hold', () => {
    const unknown = learner.flatMap((t) => numbersIn(t).filter((n) => !knownAt(n)).map((n) => `${n} in: ${t}`));
    expect(unknown).toEqual([]);
  });
  it('would see a wrong number', () => { expect(knownAt('33.27')).toBe(false); expect(knownAt('49.42')).toBe(false); expect(knownAt('49.45')).toBe(true); });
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
    expect(texts.reduce((n, [, t]) => n + printedChains(t).length, 0)).toBeGreaterThanOrEqual(8);
    const [bad] = printedChains('h = 2 × 10 = 26 mm'); expect(Math.abs(bad!.got - bad!.want)).toBeGreaterThan(2);
  });
  it('every pressure angle worked in a step follows from the two figures printed before it', () => {
    const n = (s: string) => Number(s.replace('−', '-'));
    const shown = /\((\d+(?:\.\d+)?) ([−+]) (\d+(?:\.\d+)?)\)\/(\d+(?:\.\d+)?)(?:, φ =| gives) (−?\d+(?:\.\d+)?)°/g;
    const found = texts.flatMap(([, text]) => [...text.matchAll(shown)]);
    expect(found.length).toBeGreaterThanOrEqual(4);
    for (const [all_, x, sign, y, under, want] of found) expect(Math.abs(deg(Math.atan((n(x!) + (sign === '+' ? 1 : -1) * n(y!)) / n(under!))) - n(want!)), all_).toBeLessThanOrEqual(0.1);
  });
});

describe('questions and feedback', () => {
  it('has four worked and four practice problems in pairs, and two questions for every objective', () => {
    // The shared page sets the n-th worked example beside the n-th practice problem.
    const ids = (kind: string) => solved.filter((p) => p.kind === kind).map((p) => p.id.slice(4));
    expect(ids('worked')).toEqual(['P001', 'P002', 'P005', 'P007']);
    expect(ids('practice')).toEqual(['P004', 'P003', 'P006', 'P008']);
    expect(items.map((p) => p.lo)).toEqual(metadata.objectives.flatMap((o) => [o.id, o.id]));
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
    for (const p of all) expect(new Set(p.fields.map((f) => f.id)).size, p.id).toBe(p.fields.length);
  });
  it('every problem with hints hands them, in order, to the card that shows them', () => {
    for (const p of all.filter((x) => x.kind !== 'worked')) { expect(p.hints!.length, p.id).toBeGreaterThan(0); expect(p.hint).toBe(p.hints!.join(' ')); }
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
      expect(reply(String(f.expected * 2.9 + 17.7))).toContain(advice.otherwise);
    });
  });
  // Values of wrong methods, worked out here from the reference and not from the slips listed in content.ts.
  it.each<[string, string, string, number]>([
    ['P003', 'low', 'no lean at rest', 0],
    ['P004', 'swing', 'left in radians', F12.swing_rad],
    ['P101', 'b', 'a swing added as a length', 42 + 18],
    ['P102', 'a', 'left in radians', F23.swing_rad], ['P102', 'b', 'arc added to the radius', 45 + 14],
    ['P103', 'r60', 'on the prime circle', 38], ['P103', 'r240', 'on the prime circle', 38],
    ['P104', 'a', 'straight in along the radius', mm(F3.rollerCentreLessRollerRadius_m)],
    ['P105', 'a', 'from the arm', 90 - deg(Math.abs(F26.pressureAngle60_rad))], ['P105', 'b', 'from the arm', 90 - deg(Math.abs(F26.pressureAngle210_rad))],
    ['P106', 'b', 'no lean at rest', 0],
    ['P107', 'b', 'no lean at rest', 0],
    ['P108', 'b', 'the quicker return', deg(F29.return90_rad)],
  ])('%s %s refuses the wrong method "%s" and names it', (id, field, _method, value) => {
    const p = byId(id), k = p.fields.findIndex((f) => f.id === field), f = p.fields[k]!, good = answers(p);
    const values = good.map((x, n) => (n === k ? String(value) : x)), res = markAll(values, p.fields);
    expect(res.marks[k]).toBe('wrong');
    const advice = p.advice![f.id]!;
    if (!('slips' in advice)) throw new Error('A number needs its slips');
    expect(advice.slips.map((s) => s.says).some((says) => adviceFor(p, values, res).includes(says))).toBe(true);
  });
  it('the answer rule: one percent and a margin by quantity; the question on the cam has its own, and so does the construction', () => {
    const margin: Record<string, number> = { mm: 0.02, '°': 0.2, s: 0.0002, 'rad/s': 0.02, 'rad/s²': 0.5, 'm/s': 0.002, 'm/s²': 0.02 };
    for (const p of all) for (const f of p.fields) if (f.kind === 'number') {
      const want = p.id === 'C04-P104' ? 0.1 : p.id === 'C04-P103' ? mm(F24.distanceBand_m) : 0.01 * Math.abs(f.expected) + margin[f.unit]!;
      expect(f.abs, `${p.id} ${f.id}`).toBeCloseTo(want, 9);
    }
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

describe('C04 card names', () => {
  it('names each case as its card is numbered on the page, without working the problems out', () => {
    const words = { worked: 'Worked example', practice: 'Practice', item: 'Question' } as const;
    for (const id of LAB_CASES) {
      const p = all.find((x) => x.id === 'C04-' + problemOf(id).slice(4))!;
      expect(cardName(id).split(',')[0], id).toBe(`${words[p.kind]} ${all.filter((x) => x.kind === p.kind).indexOf(p) + 1}`);
    }
  });
});
