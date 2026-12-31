// C03 lesson and written problems. Every number a learner reads or is marked against is compared with draft/fixtures.json,
// which the reference scripts write without the model; the rest checks the rules of the questions and of the words.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import type { Problem } from '../../../src/shared/learning/types';
import { cardName, LAB_CASES, ASSESSMENT_NOTE, CASES, FOUR_CURVES, items as itemList, P009, solved as solvedList } from '../content';
import type { CaseId, ProfileProblem } from '../content';
import ref from '../draft/fixtures.json';
import { FIGURES, GLOSSARY, GOALS, lesson } from '../lesson';
import { metadata } from '../topic';
import { inputOf } from '../view';

type Inputs = { program: Record<string, number | string>; follower: string; baseRadius: number; rollerRadius?: number; offset: number; theta?: number };
type Station = { s: number; slope: number; traceRadius: number; pressureAngle: number; profilePoint: [number, number]; profileRadius: number };
type Peak = { stroke: string; size: number; camAngle: number };
const fixture = (id: string) => ref.fixtures.find((f) => f.id === id)!;
const inputs = (id: string) => fixture(id).inputs as unknown as Inputs;
const expected = <T,>(id: string): T => fixture(id).expected as unknown as T;
const deg = (rad: number) => (rad * 180) / Math.PI;
const rad = (d: number) => (d * Math.PI) / 180;
const mm = (metres: number) => 1000 * metres;

const items = itemList(), solved = solvedList();
const all: readonly ProfileProblem[] = [...solved, ...items];
const byId = (id: string) => all.find((p) => p.id === 'C03-' + id)!;
const answers = (p: Problem) => p.fields.map((f) => (f.kind === 'number' ? f.expected.toFixed(f.decimals) : String(f.answer)));

const F1 = expected<Record<string, Record<string, Station>>>('C03-F1');
const preset = (deg_: number): Station => (F1.stations ?? (F1 as unknown as Record<string, Station>))[String(deg_)] as Station;
const F2 = expected<{ peaks: Peak[] }>('C03-F2');
const F6 = expected<Record<string, { slope: number; flatRadius: number }>>('C03-F6');
const F7 = expected<{ right: number; left: number; width: number; leastRadius: number; leastSPlusS2: number }>('C03-F7');
const F10 = expected<{ tangentPoint: [number, number]; startHeight: number; stations: Record<string, Station>; peaks: Peak[]; lowDwellAngle: number }>('C03-F10');
const F11 = expected<{ primeRadius: number; startHeight: number; stations: Record<string, Station>; peaks: Peak[]; lowDwellAngle: number; highDwellAngle: number }>('C03-F11');
const F12 = expected<{ stations: Record<string, Station>; angleAt0After: number; angleAt90Before: number; peaks: Peak[] }>('C03-F12');
const F13 = expected<{ right: number; left: number; width: number; leastRadius: number; leastAt: number; rightAt: number; leftAt: number }>('C03-F13');
const F14 = expected<{ leastSPlusS2: number; base20: { intervals: number[][]; leastTravelRate: number }; base26: { leastTravelRate: number }; heldOffFrom: number; heldOffTo: number; mirroredFrom: number; mirroredTo: number; largestHeldOff: number; largestAt: number }>('C03-F14');
const F15 = expected<{ radiusAt30After: number; radiusAt60Before: number; turnBack: { intervals: number[][] }; baseMustExceed: number }>('C03-F15');
const F21 = expected<{ radius: Record<string, number> }>('C03-F21');
const F22 = expected<{ height: number; distance: number }>('C03-F22');
const F23 = expected<{ A: number; B: number; C: number; D: number; answerRoller: string; answerKnife: string }>('C03-F23');
const F24 = expected<{ distance: number; offStationLine: number; onStationLine: string }>('C03-F24');
const F25 = expected<{ at50: number; at25: number }>('C03-F25');
const F26 = expected<{ sizeAt200: number; lowDwell: number; inLineAt200: number; effect: string }>('C03-F26');
const F27 = expected<{ right: number; left: number; width: number }>('C03-F27');
const F28 = expected<{ radiusAfter150: number; turnBack: number[][]; verdict: string }>('C03-F28');
const F41 = expected<{ traceHeight: number; touchingPointFixed: [number, number]; touchingPointCam: [number, number]; distanceFromCentre: number }>('C03-F41');

const at = (s: Station) => mm(s.traceRadius);
const peaks = (list: Peak[]) => { const one = (stroke: string) => list.find((p) => p.stroke === stroke)!; return { rise: deg(one('rise').size), riseat: deg(one('rise').camAngle), fall: deg(one('return').size), fallat: deg(one('return').camAngle) }; };

/** Field by field, the value in the units of the page. */
const MARKED: Record<string, Record<string, number>> = (() => {
  const p1 = peaks(F2.peaks), p3 = peaks(F11.peaks), p4 = peaks(F12.peaks), p5 = peaks(F10.peaks);
  return {
    P001: { r0: at(preset(0)), r30: at(preset(30)), r60: at(preset(60)), r90: at(preset(90)), cam30: mm(preset(30).profileRadius), phi30: deg(preset(30).pressureAngle), phi60: deg(preset(60).pressureAngle), risemax: p1.rise, riseat: p1.riseat, fallmax: p1.fall, fallat: p1.fallat },
    P002: { right: mm(F7.right), left: mm(-F7.left), width: mm(F7.width), rho0: mm(F6['0']!.flatRadius), rho60: mm(F6['60']!.flatRadius), rholeast: mm(F7.leastRadius) },
    P003: { prime: mm(F11.primeRadius), d: mm(F11.startHeight), phi60: deg(F11.stations['60']!.pressureAngle), phi240: deg(F11.stations['240']!.pressureAngle), low: deg(F11.lowDwellAngle), high: deg(F11.highDwellAngle), risemax: p3.rise, riseat: p3.riseat, fallmax: p3.fall, fallat: p3.fallat },
    P005: { d: mm(F10.startHeight), r60: at(F10.stations['60']!), phi60: deg(F10.stations['60']!.pressureAngle), low: deg(F10.lowDwellAngle), risemax: p5.rise, fallmax: p5.fall },
    P004: { r30: at(F12.stations['30']!), r60: at(F12.stations['60']!), after0: deg(F12.angleAt0After), phi30: deg(F12.stations['30']!.pressureAngle), phi60: deg(F12.stations['60']!.pressureAngle), before90: deg(F12.angleAt90Before), fallmax: p4.fall, fallat: p4.fallat },
    P007: { leasts: mm(F14.leastSPlusS2), rhoend: mm(F14.base20.leastTravelRate), from: deg(F14.base20.intervals[0]![0]!), to: deg(F14.base20.intervals[0]![1]!), limit: -mm(F14.leastSPlusS2) },
    P006: { right: mm(F13.right), left: mm(-F13.left), width: mm(F13.width), rholeast: mm(F13.leastRadius) },
    // In the second half of the rise the radius is the base circle, half the lift and s″.
    P008: { s2: mm(F15.radiusAt30After - inputs('C03-F15').baseRadius) - mm(inputs('C03-F15').program.lift as number) / 2, rho30: mm(F15.radiusAt30After), from: deg(F15.turnBack.intervals[0]![0]!), to: deg(F15.turnBack.intervals[0]![1]!), limit: mm(F15.baseMustExceed) },
    P009: { height: mm(F41.traceHeight), x: mm(F41.touchingPointFixed[0]), y: mm(F41.touchingPointFixed[1]), r: mm(F41.distanceFromCentre), camx: mm(F41.touchingPointCam[0]), camy: mm(F41.touchingPointCam[1]) },
    P101: { r60: mm(F21.radius['60']!), r210: mm(F21.radius['210']!), r270: mm(F21.radius['270']!) },
    P102: { height: mm(F22.height), distance: mm(F22.distance) },
    P103: {},
    P104: { distance: mm(F24.distance) },
    P105: { at50: deg(F25.at50), at25: deg(F25.at25) },
    P106: { at200: deg(F26.sizeAt200), low: deg(F26.lowDwell) },
    P107: { right: mm(F27.right), left: mm(F27.left), width: mm(F27.width) },
    P108: { rho: mm(F28.radiusAfter150) },
  };
})();

describe('numbers against the independent reference', () => {
  const CASE_FIXTURE: Record<CaseId, string> = { preset: 'C03-F1', P003: 'C03-F11', P004: 'C03-F12', P005: 'C03-F10', P006: 'C03-F13', P007: 'C03-F14', P008: 'C03-F15', P101: 'C03-F21', P102: 'C03-F22', P103: 'C03-F23', P104: 'C03-F24', P105: 'C03-F25', P106: 'C03-F26', P107: 'C03-F27', P108: 'C03-F28' };
  it.each(Object.entries(CASE_FIXTURE) as [CaseId, string][])('the cam of %s is the reference’s', (id, f) => {
    const got = inputOf(CASES[id]), want = inputs(f);
    expect(got.follower).toBe(want.follower);
    for (const key of ['baseRadius', 'offset'] as const) expect(got[key], key).toBeCloseTo(want[key], 12);
    if (want.follower === 'roller') expect(got.rollerRadius).toBeCloseTo(want.rollerRadius!, 12);
    for (const [key, value] of Object.entries(want.program)) {
      const mine = (got.program as unknown as Record<string, number | string>)[key];
      if (typeof value === 'string') expect(mine, key).toBe(value); else if (key !== 'camSpeed') expect(mine as number, key).toBeCloseTo(value, 12);
    }
  });
  it('the given data of the problem without a motion is the reference’s', () => {
    const want = fixture('C03-F41').inputs as unknown as { baseRadius: number; rollerRadius: number; camAngle: number; s: number; slopePerRad: number };
    expect([P009.baseMm, P009.rollerMm, P009.camDeg, P009.sMm, P009.slopeMm]).toEqual([mm(want.baseRadius), mm(want.rollerRadius), deg(want.camAngle), mm(want.s), mm(want.slopePerRad)].map((x) => expect.closeTo(x, 9)));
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
    expect(option('P006', 'follow')).toBe('Yes');
    expect(option('P103', 'roller')).toBe(F23.answerRoller);
    expect(option('P103', 'knife')).toBe(F23.answerKnife);
    // The letters of the question, in the order the reference lists their distances.
    expect(F23.A > F23.B && F23.B > F23.C && F23.C > F23.D).toBe(true);
    expect(FOUR_CURVES).toHaveLength(4);
    expect(option('P104', 'line').toLowerCase()).toBe(F24.onStationLine);
    expect(option('P106', 'effect').toLowerCase()).toBe(F26.effect);
    expect(F28.verdict).toBe('turns-back');
    expect(option('P108', 'follow')).toMatch(/^No/);
  });
});

/** Every number printed in the text of the lesson, the figures and the problems. */
const strings = (v: unknown): string[] => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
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
  // The pool: every number of every fixture in the units of the page, a few values worked here from fixture inputs, and the
  // constants of the text (station angles, the marking rule and small counts).
  const pool: number[] = [];
  const add = (v: number) => pool.push(Math.abs(v));
  const walk = (x: unknown) => { if (typeof x === 'number') { add(x); add(mm(x)); add(deg(x)); } else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
  ref.fixtures.forEach((f) => { walk(f.inputs); walk(f.expected); });
  [0, 1, 2, 3, 4, 5, 6, 10, 0.5, 1.5, 2.5, 0.02, 0.2, 360].forEach(add);
  Array.from({ length: 13 }, (_, i) => 30 * i).forEach(add); // stations
  [25, 45, 90, 225].forEach(add); // cam angles the text names
  const p3 = inputs('C03-F11'), p5 = inputs('C03-F10'), e3 = mm(p3.offset), e5 = mm(p5.offset);
  // P001: the normal at 30°, and the touching point there in the fixed axes (the reference's cam point turned back).
  const one = preset(30), normal = Math.hypot(mm(one.slope), mm(one.traceRadius)), c = Math.cos(rad(30)), s = Math.sin(rad(30)), [px, py] = one.profilePoint;
  [normal, mm(one.slope) / normal, mm(one.traceRadius) / normal, mm(px * c - py * s), mm(px * s + py * c), mm(one.traceRadius) * s, mm(one.traceRadius) * c].forEach(add);
  add(mm(inputs('C03-F24').program.lift as number) / 2); // P104: half way up a simple harmonic rise
  // P002: s″ of the preset flat face.
  add(mm(F6['0']!.flatRadius - inputs('C03-F6').baseRadius));
  // P003 and P005: the pieces of the tangent.
  for (const [station, e] of [[F11.stations['60']!, e3], [F11.stations['240']!, e3], [F10.stations['60']!, e5]] as const) { add(mm(station.slope) - e); add(mm(station.slope) + e); add(mm(station.s)); }
  for (const [d, station] of [[F11.startHeight, F11.stations['240']!], [F10.startHeight, F10.stations['60']!]] as const) add(mm(d + station.s));
  add(mm(F11.startHeight + (p3.program.lift as number))); add(60 / deg(p3.program.riseAngle as number));
  // P007: s″ at the start, the two terms of s + s″, the part of the rise done, and the return's mirror of the largest hold-off.
  const l7 = mm(inputs('C03-F14').program.lift as number), a7 = (Math.PI * Math.PI * l7) / (2 * (inputs('C03-F14').program.riseAngle as number) ** 2);
  [a7, l7 / 2, a7 - l7 / 2, deg(F14.base20.intervals[0]![0]!) / deg(inputs('C03-F14').program.riseAngle as number), deg(F14.heldOffFrom), deg(F14.mirroredTo)].forEach(add);
  add(210 - deg(F14.largestAt)); add(mm(inputs('C03-F14').baseRadius) + l7);
  // P008 and P009.
  add((4 * mm(inputs('C03-F15').program.lift as number)) / (inputs('C03-F15').program.riseAngle as number) ** 2); add(mm(inputs('C03-F15').program.lift as number) / 2);
  const q = fixture('C03-F41').inputs as unknown as { s: number; slopePerRad: number }, qn = Math.hypot(mm(q.slopePerRad), mm(F41.traceHeight));
  [qn, mm(q.slopePerRad) / qn, mm(F41.traceHeight) / qn].forEach(add);
  // Questions: the start height, the rise at u = 0.5, s′ and s″ half way down a simple harmonic return.
  add(Math.sqrt((mm(inputs('C03-F22').baseRadius) + mm(inputs('C03-F22').rollerRadius!)) ** 2 - mm(inputs('C03-F22').offset) ** 2));
  add(mm(inputs('C03-F25').program.lift as number) / 2); add(mm(inputs('C03-F25').baseRadius + inputs('C03-F25').rollerRadius!));
  const i6 = inputs('C03-F26'), s1 = (Math.PI * mm(i6.program.lift as number)) / (2 * (i6.program.returnAngle as number));
  [s1, s1 + mm(i6.offset), s1 - mm(i6.offset), Math.sqrt((mm(i6.baseRadius) + mm(i6.rollerRadius!)) ** 2 - mm(i6.offset) ** 2), mm(i6.baseRadius) + mm(i6.rollerRadius!)].forEach(add);
  const i8 = inputs('C03-F28'); add((Math.PI * Math.PI * mm(i8.program.lift as number)) / (2 * (i8.program.returnAngle as number) ** 2));
  add((i8.program.riseAngle as number) && deg((i8.program.riseAngle as number) + (i8.program.topDwell as number)));
  add(mm(inputs('C03-F21').baseRadius + inputs('C03-F21').rollerRadius!));
  const knownAt = (printed: string) => { const digits = printed.split('.')[1]?.length ?? 0, x = Number(printed); return pool.some((v) => Math.abs(v - x) <= 0.5 * 10 ** -digits + 1e-9); };
  it('has no number that the pool does not hold', () => {
    const unknown = learner.flatMap((t) => numbersIn(t).filter((n) => !knownAt(n)).map((n) => `${n} in: ${t}`));
    expect(unknown).toEqual([]);
  });
  it('would see a wrong number', () => { expect(knownAt('9.63')).toBe(false); expect(knownAt('31.44')).toBe(false); expect(knownAt('9.62')).toBe(true); });
});

/** Every "a = b = c" chain in a text, each part worked out from the printed figures; the parts of a chain agree to the digits printed. */
function printedChains(text: string): { shown: string; got: number; want: number; digits: number }[] {
  const toJs = (s: string) => s.replace(/cos (\d+)°/g, 'Math.cos($1*Math.PI/180)').replace(/sin (\d+)°/g, 'Math.sin($1*Math.PI/180)').replace(/√\(/g, 'Math.sqrt(')
    .replace(/(\d)π/g, '$1*Math.PI').replace(/π/g, 'Math.PI').replace(/(\d)\(/g, '$1*(').replace(/\(([^()]*)\)²/g, '(($1))**2').replace(/(\d)²/g, '$1**2')
    .replace(/×/g, '*').replace(/−/g, '-').replace(/°| mm/g, '');
  const value = (s: string): number | null => { try { const v = new Function('return ' + toJs(s))() as unknown; return typeof v === 'number' && Number.isFinite(v) ? v : null; } catch { return null; } };
  const out: { shown: string; got: number; want: number; digits: number }[] = [];
  for (const found of text.matchAll(/(?:cos|sin|[\d.×/+−()²√°π= ]| mm)+/g)) {
    const after = text.slice(found.index + found[0].length);
    if (found[0].includes('°') && after.startsWith('rad')) continue;
    // What follows a one-letter symbol ("2u²h = ...") belongs to that symbol and is not a number on its own.
    const raw = found[0].split('='); if (/(?<![A-Za-z])[A-Za-zθβρ] ?$/.test(text.slice(0, found.index))) raw.shift();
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
    expect(texts.reduce((n, [, t]) => n + printedChains(t).length, 0)).toBeGreaterThan(15);
    const [bad] = printedChains('h = 2 × 10 = 26 mm'); expect(Math.abs(bad!.got - bad!.want)).toBeGreaterThan(2);
  });
});

describe('questions and feedback', () => {
  it('has four worked and five practice problems, and two questions for every objective', () => {
    // The shared page sets the n-th worked example beside the n-th practice problem. The ninth has no worked partner: the screen shows it after them.
    const ids = (kind: string) => solved.filter((p) => p.kind === kind).map((p) => p.id.slice(4));
    expect(ids('worked')).toEqual(['P001', 'P002', 'P005', 'P007']);
    expect(ids('practice')).toEqual(['P004', 'P006', 'P003', 'P008', 'P009']);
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
    ['P008', 'from', 'only at the end', 60],
    ['P009', 'r', 'straight down the line', mm(F41.traceHeight) - 10], ['P009', 'camx', 'left in the fixed axes', mm(F41.touchingPointFixed[0])],
    ['P101', 'r60', 'from the base circle', mm(F21.radius['60']!) - 10],
    ['P102', 'height', 'offset ignored', 40 + mm(F22.height) - Math.sqrt(40 ** 2 - 8 ** 2)],
    ['P104', 'distance', 'straight in', mm(inputs('C03-F24').baseRadius as number) + mm(inputs('C03-F24').program.lift as number) / 2],
    ['P105', 'at50', 'base circle instead of prime', deg(Math.atan(Math.tan(F25.at50) * (30 + 7.5) / (22 + 7.5)))],
    ['P105', 'at50', 'displacement left out', deg(Math.atan(Math.tan(F25.at50) * (30 + 7.5) / 30))],
    ['P106', 'at200', 'offset ignored', deg(F26.inLineAt200)], ['P106', 'low', 'no lean at rest', 0],
    ['P107', 'width', 'twice the larger side', 2 * mm(F27.left)], ['P107', 'width', 'one side only', mm(F27.left)],
    ['P108', 'rho', 'lift left out', mm(F28.radiusAfter150) - 18],
  ])('%s %s refuses the wrong method "%s" and names it', (id, field, _method, value) => {
    const p = byId(id), k = p.fields.findIndex((f) => f.id === field), f = p.fields[k]!, good = answers(p);
    const values = good.map((x, n) => (n === k ? String(value) : x)), res = markAll(values, p.fields);
    expect(res.marks[k]).toBe('wrong');
    const advice = p.advice![f.id]!;
    if (!('slips' in advice)) throw new Error('A number needs its slips');
    // The straight-in slip of P104 has its own case below; the others are named.
    if (id !== 'P104') expect(advice.slips.map((s) => s.says).some((says) => adviceFor(p, values, res).includes(says))).toBe(true);
  });
  it('P104: the straight-in distance is named', () => {
    const p = byId('P104'), good = answers(p), straight = String(Number((mm(inputs('C03-F24').baseRadius as number) + mm(inputs('C03-F24').program.lift as number) / 2).toFixed(2)));
    const values = [straight, good[1]!], res = markAll(values, p.fields), advice = p.advice!.distance!;
    if (!('slips' in advice)) throw new Error('A number needs its slips');
    expect(res.marks[0]).toBe('wrong'); expect(adviceFor(p, values, res)).toContain(advice.slips[0]!.says);
  });
  it('the answer rule: one percent and a margin by quantity, half a degree of cam', () => {
    for (const p of all) for (const f of p.fields) if (f.kind === 'number') {
      const camAngle = ['riseat', 'fallat', 'from', 'to'].includes(f.id);
      expect(f.abs, `${p.id} ${f.id}`).toBeCloseTo(camAngle ? 0.5 : 0.01 * Math.abs(f.expected) + (f.unit === '°' ? 0.2 : 0.02), 12);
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

describe('C03 card names', () => {
  it('names each case as its card is numbered on the page, without working the problems out', () => {
    const words = { worked: 'Worked example', practice: 'Practice', item: 'Question' } as const;
    for (const id of LAB_CASES) {
      const p = all.find((x) => x.id === 'C03-' + id)!;
      expect(cardName(id).split(',')[0], id).toBe(`${words[p.kind]} ${all.filter((x) => x.kind === p.kind).indexOf(p) + 1}`);
    }
  });
});
