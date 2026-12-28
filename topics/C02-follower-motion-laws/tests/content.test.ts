// C02 lesson and written problems. Every number a learner reads or is marked against is compared with draft/fixtures.json,
// which the reference scripts write without the model; the rest checks the rules of the questions and of the words.
import { describe, expect, it } from 'vitest';
import { adviceFor } from '../../../src/shared/gears/lesson';
import { markAll } from '../../../src/shared/learning/grade';
import type { Problem } from '../../../src/shared/learning/types';
import { ASSESSMENT_NOTE, items, JERK_ANGLES, solved } from '../content';
import type { MotionProblem } from '../content';
import ref from '../draft/fixtures.json';
import { FIGURES, GLOSSARY, GOALS, lesson, STANDARD_GRAVITY } from '../lesson';
import { metadata } from '../topic';

type Inputs = { lift: number; riseAngle: number; topDwell: number; returnAngle: number; bottomDwell: number; camSpeed: number; strokeAngle?: number };
type Join = { angle: number; class: string; dv: number; da: number; dj: number };
type Peak = { velocity: number; acceleration: number; jerk: number };
const fixture = (id: string) => ref.fixtures.find((f) => f.id === id)!;
const inputs = (id: string) => fixture(id).inputs as unknown as Inputs;
const expected = <T,>(id: string): T => fixture(id).expected as unknown as T;
const deg = (rad: number) => (rad * 180) / Math.PI;
const rpm = (radPerSecond: number) => (radPerSecond * 30) / Math.PI;
/** The time a stroke of a fixture takes, from its inputs alone. */
const strokeTime = (id: string, key: 'riseAngle' | 'returnAngle' | 'strokeAngle' = 'riseAngle') => inputs(id)[key]! / inputs(id).camSpeed;
const hOverT2 = (lift: number, angle: number, camSpeed: number) => lift / (angle / camSpeed) ** 2;

const all: readonly MotionProblem[] = [...solved, ...items];
const byId = (id: string) => all.find((p) => p.id === 'C02-' + id)!;
const answers = (p: Problem) => p.fields.map((f) => (f.kind === 'number' ? f.expected.toFixed(f.decimals) : String(f.answer)));

const F14 = expected<{ camSpeed: number; riseTime: number; at50: { s: number; v: number; a: number }; peaks: Peak }>('C02-F14');
const F15 = expected<{ riseTime: number; at30: { s: number; v: number; a: number }; at60: { s: number; v: number; a: number }; at45before: { v: number; a: number } }>('C02-F15');
const F16 = expected<{ camSpeed: number; riseTime: number; at25: { s: number; v: number; a: number }; peaks: Peak }>('C02-F16');
const F17 = expected<{ times: number[]; at: Record<string, { s: number; v: number; a: number }>; peaks: Peak[] }>('C02-F17');
const F18 = expected<{ simpleHarmonic: Join[]; cycloidal: Join[] }>('C02-F18');
const F19 = expected<{ joins: Join[]; velocityAt40: number }>('C02-F19');
const F20 = expected<Record<string, Peak>>('C02-F20');
const F21 = expected<Record<string, Peak> & { cycloidalAt250: number }>('C02-F21');
const F22 = expected<{ riseTime: number; returnTime: number; lowestAgainAt: number }>('C02-F22');
const F23 = expected<{ camSpeed: number; dwell45Time: number }>('C02-F23');
const F24 = expected<{ at240: { s: number; v: number; a: number } }>('C02-F24');
const F25 = expected<{ largestVelocity: number; atAngle: number; largestAcceleration: number; sAt105: number }>('C02-F25');
const F26 = expected<{ joins: Join[] }>('C02-F26');
const F27 = expected<{ joinsUVStroke: Join[] }>('C02-F27');
const F28 = expected<{ largestAcceleration: Record<string, number> }>('C02-F28');
const F29 = expected<{ a: number; b: number; bAt450: number }>('C02-F29');
const laws = ['uniform-velocity', 'simple-harmonic', 'uniform-acceleration', 'cycloidal'] as const;
const mm = (metres: number) => 1000 * metres;

/** Field by field, the value in the units of the page. */
const MARKED: Record<string, Record<string, number>> = {
  P001: { omega: F14.camSpeed, T: F14.riseTime, s50: mm(F14.at50.s), v50: F14.at50.v, a50: F14.at50.a, vmax: F14.peaks.velocity, vmaxat: deg(inputs('C02-F14').riseAngle) / 2, amax: F14.peaks.acceleration },
  P002: { T: F15.riseTime, s30: mm(F15.at30.s), v30: F15.at30.v, a30: F15.at30.a, s60: mm(F15.at60.s), v60: F15.at60.v, a60: F15.at60.a, vmax: F15.at45before.v, vmaxat: deg(inputs('C02-F15').riseAngle) / 2 },
  P003: { omega: F16.camSpeed, T: F16.riseTime, s25: mm(F16.at25.s), v25: F16.at25.v, a25: F16.at25.a, vmax: F16.peaks.velocity, amax: F16.peaks.acceleration, jmax: F16.peaks.jerk },
  P004: {
    Tr: F17.times[0]!, Tf: F17.times[2]!, s60: mm(F17.at['60']!.s), v60: F17.at['60']!.v, a60: F17.at['60']!.a, s120: mm(F17.at['120']!.s), v120: 0, a120: 0,
    s180: mm(F17.at['180']!.s), v180: F17.at['180']!.v, a180: F17.at['180']!.a, s240: mm(F17.at['240']!.s), v240: F17.at['240']!.v, a240: F17.at['240']!.a,
    vr: F17.peaks[0]!.velocity, ar: F17.peaks[0]!.acceleration, vf: F17.peaks[1]!.velocity, af: F17.peaks[1]!.acceleration,
  },
  P005: Object.fromEntries([...F18.simpleHarmonic.map((j, i) => [`shm${i + 1}`, j.da]), ...F18.cycloidal.map((j, i) => [`cyc${i + 1}`, j.dj])]),
  P006: { ...Object.fromEntries(F19.joins.flatMap((j, i) => [[`angle${i + 1}`, deg(j.angle)], [`jump${i + 1}`, j.class === 'jerk-step' ? j.dj : j.da]])), vmax: F19.velocityAt40 },
  P007: Object.fromEntries(laws.flatMap((law, i) => [[`v${i + 1}`, F20[law]!.velocity], ...(i ? [[`a${i + 1}`, F20[law]!.acceleration]] : [])])),
  P008: {
    hT: inputs('C02-F21').lift / strokeTime('C02-F21', 'strokeAngle'), hT2: inputs('C02-F21').lift / strokeTime('C02-F21', 'strokeAngle') ** 2, half: F21.cycloidalAt250,
    ...Object.fromEntries(laws.flatMap((law, i) => [[`v${i + 1}`, F21[law]!.velocity], ...(i ? [[`a${i + 1}`, F21[law]!.acceleration]] : [])])),
  },
  P101: { rise: F22.riseTime, fall: F22.returnTime, low: deg(F22.lowestAgainAt) },
  P102: { rpm: rpm(F23.camSpeed), wait: F23.dwell45Time },
  P103: { s: mm(F24.at240.s), v: F24.at240.v, a: F24.at240.a },
  P104: { v: F25.largestVelocity, at: deg(F25.atAngle), a: F25.largestAcceleration, s: mm(F25.sAt105) },
  P105: { jump: Math.abs(F26.joins[2]!.da) },
  P106: { dv: F27.joinsUVStroke[0]!.dv },
  P107: { cy: F28.largestAcceleration.cycloidal! },
  P108: { a: F29.a, b: F29.b, fast: F29.bAt450 },
};

describe('numbers against the independent reference', () => {
  it.each(all.map((p) => [p.id, p] as const))('%s: every marked number is the reference’s', (_, p) => {
    const want = MARKED[p.id.slice(4)]!, numbers = p.fields.filter((f) => f.kind === 'number');
    expect(numbers.map((f) => f.id).sort()).toEqual(Object.keys(want).sort());
    for (const f of numbers) {
      const value = want[f.id]!;
      // A key of a thousand or more is printed to three figures.
      expect(Math.abs(f.expected - value), `${p.id} ${f.id}: ${f.expected} against ${value}`).toBeLessThanOrEqual(Math.abs(value) >= 1000 ? 0.005 * Math.abs(value) : 1e-9 * Math.max(1, Math.abs(value)));
    }
  });
  it('the marked choices are what the reference finds', () => {
    const option = (id: string, field: string) => { const f = byId(id).fields.find((x) => x.id === field)!; if (f.kind !== 'choice') throw new Error(field); return f.options[f.answer]; };
    F19.joins.forEach((j, i) => expect(option('P006', `what${i + 1}`)).toBe(j.class.split('-')[0]));
    // The jerk is not finite exactly at the joins where the acceleration jumps.
    const jumpsAt = F26.joins.filter((j) => j.class === 'acceleration-step').map((j) => Math.round(deg(j.angle)));
    for (const angle of JERK_ANGLES) expect(option('P105', `at${angle}`), String(angle)).toBe(jumpsAt.includes(angle) ? 'Not finite' : 'Finite');
    const order = Object.entries(F28.largestAcceleration).sort((a, b) => a[1] - b[1]).map(([law]) => law);
    expect([1, 2, 3].map((n) => option('P107', `place${n}`)!.split(' ').join('-').replace('-and-retardation', ''))).toEqual(order);
    expect(option('P107', 'nojump')).toBe('cycloidal');
    // A velocity step is an acceleration that is not finite, so it has no place in an order of accelerations.
    expect(F27.joinsUVStroke.map((j) => j.class)).toContain('velocity-step');
    expect(option('P107', 'uv')).toBe('Nowhere in the order');
    expect(option('P108', 'less')).toBe(F29.a < F29.b ? 'A' : 'B');
    expect(F27.joinsUVStroke[0]!.class).toBe('velocity-step');
    expect(option('P106', 'acc')).toMatch(/^Not a finite number/);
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
  // The pool: every number of every fixture in the units of the page, the law formulas worked from fixture inputs, and the
  // constants of the text (the law factors, cam angles asked about, the marking rule and small counts).
  const pool: number[] = [];
  const add = (v: number) => pool.push(Math.abs(v));
  const walk = (x: unknown) => { if (typeof x === 'number') { add(x); add(mm(x)); add(deg(x)); add(rpm(x)); } else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
  ref.fixtures.forEach((f) => { walk(f.inputs); walk(f.expected); });
  [0, 1, 2, 3, 4, 5, 6, 10, 15, 1 / 3, 1 / 4, 2 / 9, 7 / 9, 0.5, 0.25, 0.75, 1.5, 2.25, 360, 0.02, 0.002, 0.0002].forEach(add);
  [25, 30, 45, 50, 75, 105, 180, 220, 240, 270, 280, 300, 330, 450].forEach(add); // cam angles and speeds that the questions name
  add(STANDARD_GRAVITY);
  for (const id of ['C02-F14', 'C02-F15', 'C02-F16', 'C02-F17', 'C02-F19', 'C02-F20', 'C02-F21', 'C02-F28']) {
    const i = inputs(id), angle = i.riseAngle ?? i.strokeAngle!, T = angle / i.camSpeed;
    for (const n of [1, 2, 3]) add(i.lift / T ** n);
    if (i.returnAngle) for (const n of [1, 2]) add(i.lift / (i.returnAngle / i.camSpeed) ** n);
    add(1 / T); add(T);
  }
  const F6 = expected<{ riseTime: number; topDwellTime: number; returnTime: number }>('C02-F6'); // the times at which the parts of the turn end
  add(F6.riseTime + F6.topDwellTime); add(F6.riseTime + F6.topDwellTime + F6.returnTime);
  add(strokeTime('C02-F22', 'riseAngle')); add(inputs('C02-F22').topDwell / inputs('C02-F22').camSpeed); add((2 * Math.PI) / inputs('C02-F22').camSpeed);
  add(2 * Math.PI * hOverT2(inputs('C02-F26').lift, inputs('C02-F26').riseAngle, inputs('C02-F26').camSpeed)); // cycloidal peak of the question on the jerk
  add(mm(inputs('C02-F24').lift) - mm(F24.at240.s)); add(F24.at240.v * (Math.PI / 180)); add(F27.joinsUVStroke[0]!.dv * (Math.PI / 180));
  add(2 * (105 / deg(inputs('C02-F25').riseAngle)) ** 2 * mm(inputs('C02-F25').lift)); add(F25.largestVelocity / 2); add(F25.largestAcceleration / 2);
  add(2 * Math.PI * hOverT2(inputs('C02-F29').lift ?? 0.02, Math.PI / 2, inputs('C02-F29').camSpeed)); add(1.5 * F29.b); add(F21.cycloidal!.acceleration / 2); add(4 * rpm(F23.camSpeed));
  add((2 * Math.PI) / F23.camSpeed); add(F17.peaks[1]!.velocity); add(202.5); add(1 - F17.at['240']!.s / inputs('C02-F17').lift); add(F16.at25.s / inputs('C02-F16').lift);
  const knownAt = (printed: string) => { const digits = printed.split('.')[1]?.length ?? 0, x = Number(printed); return pool.some((v) => Math.abs(v - x) <= Math.max(0.5 * 10 ** -digits, x >= 1000 ? 0.005 * x : 0) + 1e-9); };
  it('has no number that the pool does not hold', () => {
    const unknown = learner.flatMap((t) => numbersIn(t).filter((n) => !knownAt(n)).map((n) => `${n} in: ${t}`));
    expect(unknown).toEqual([]);
  });
  it('would see a wrong number', () => { expect(knownAt('12.66')).toBe(false); expect(knownAt('0.3937')).toBe(false); expect(knownAt('0.3918')).toBe(true); });
});

/** Every "a = b = c" chain in a text, each part worked out from the printed figures; the parts of a chain agree to the digits printed. */
function printedChains(text: string): { shown: string; got: number; want: number; digits: number }[] {
  const toJs = (s: string) => s.replace(/cos (\d+)°/g, 'Math.cos($1*Math.PI/180)').replace(/sin (\d+)°/g, 'Math.sin($1*Math.PI/180)')
    .replace(/(\d)π/g, '$1*Math.PI').replace(/π/g, 'Math.PI').replace(/(\d)\(/g, '$1*(').replace(/\(([^()]*)\)²/g, '(($1))**2').replace(/Math\.PI²/g, 'Math.PI**2').replace(/(\d)²/g, '$1**2')
    .replace(/×/g, '*').replace(/−/g, '-').replace(/°| mm/g, '');
  const value = (s: string): number | null => { try { const v = new Function('return ' + toJs(s))() as unknown; return typeof v === 'number' && Number.isFinite(v) ? v : null; } catch { return null; } };
  const out: { shown: string; got: number; want: number; digits: number }[] = [];
  for (const found of text.matchAll(/(?:cos|sin|[\d.×/+−()²°π= ]| mm)+/g)) {
    const after = text.slice(found.index + found[0].length);
    if (found[0].includes('°') && after.startsWith('rad')) continue; // a change of unit, not a sum
    // What follows a one-letter symbol ("2u²h = ...") belongs to that symbol and is not a number on its own.
    const raw = found[0].split('='); if (/(?<![A-Za-z])[A-Za-zθβ] ?$/.test(text.slice(0, found.index))) raw.shift();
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
    expect(texts.reduce((n, [, t]) => n + printedChains(t).length, 0)).toBeGreaterThan(20);
    const [bad] = printedChains('h = 2π × 10 = 66 mm'); expect(Math.abs(bad!.got - bad!.want)).toBeGreaterThan(2);
  });
});

describe('questions and feedback', () => {
  it('has four worked examples, each with its practice problem, and two questions for every objective', () => {
    expect(solved.map((p) => p.kind)).toEqual(['worked', 'practice', 'worked', 'practice', 'worked', 'practice', 'worked', 'practice']);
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
    ['P003', 'v25', 'the value half way', F16.peaks.velocity], ['P003', 'a25', 'the value half way', 0],
    ['P004', 'v180', 'sign lost', -F17.at['180']!.v], ['P004', 'a180', 'sign lost', -F17.at['180']!.a],
    ['P008', 'half', 'half, not a quarter', F21.cycloidal!.acceleration / 2],
    ['P101', 'rise', 'the wait', inputs('C02-F22').topDwell / inputs('C02-F22').camSpeed], ['P101', 'fall', 'one turn', (2 * Math.PI) / inputs('C02-F22').camSpeed], ['P101', 'low', 'where the return starts', deg(inputs('C02-F22').riseAngle + inputs('C02-F22').topDwell)],
    ['P102', 'rpm', 'rad/s', F23.camSpeed], ['P102', 'rpm', 'four times', 4 * rpm(F23.camSpeed)], ['P102', 'wait', 'the rise time', 2 * F23.dwell45Time],
    ['P103', 's', 'rise formula', mm(inputs('C02-F24').lift - F24.at240.s)], ['P103', 'v', 'sign lost', -F24.at240.v], ['P103', 'v', 'angle left in degrees', F24.at240.v * (Math.PI / 180)], ['P103', 'a', 'sign lost', -F24.at240.a],
    ['P104', 'v', 'h/T', F25.largestVelocity / 2], ['P104', 'at', 'end of the rise', deg(inputs('C02-F25').riseAngle)], ['P104', 'a', '2h/T²', F25.largestAcceleration / 2], ['P104', 's', 'first-half formula', 2 * (105 / deg(inputs('C02-F25').riseAngle)) ** 2 * mm(inputs('C02-F25').lift)],
    ['P105', 'jump', 'largest of the rise', 2 * Math.PI * hOverT2(inputs('C02-F26').lift, inputs('C02-F26').riseAngle, inputs('C02-F26').camSpeed)],
    ['P106', 'dv', 'angle left in degrees', F27.joinsUVStroke[0]!.dv * (Math.PI / 180)],
    ['P107', 'cy', 'simple harmonic', F28.largestAcceleration['simple-harmonic']!], ['P107', 'cy', 'uniform acceleration', F28.largestAcceleration['uniform-acceleration']!],
    ['P108', 'b', 'over 90°', 2 * Math.PI * hOverT2(0.02, Math.PI / 2, inputs('C02-F29').camSpeed)], ['P108', 'fast', 'times 1.5', 1.5 * F29.b],
  ])('%s %s refuses the wrong method "%s" and names it', (id, field, _method, value) => {
    const p = byId(id), k = p.fields.findIndex((f) => f.id === field), f = p.fields[k]!, good = answers(p);
    const values = good.map((x, n) => (n === k ? String(value) : x)), res = markAll(values, p.fields);
    expect(res.marks[k]).toBe('wrong');
    const advice = p.advice![f.id]!;
    if (!('slips' in advice)) throw new Error('A number needs its slips');
    expect(advice.slips.map((s) => s.says).some((says) => adviceFor(p, values, res).includes(says))).toBe(true);
  });
  it('the answer rule: one percent and a margin by quantity, half a degree', () => {
    const margin: Record<string, number> = { mm: 0.02, 'm/s': 0.002, 'm/s²': 0.02, 'm/s³': 1, s: 0.0002, 'rev/min': 0.5, 'rad/s': 0.05 };
    for (const p of all) for (const f of p.fields) if (f.kind === 'number') {
      const m = f.unit ? margin[f.unit] : f.id === 'jump4' ? margin['m/s³'] : margin['m/s²'];
      expect(f.abs, `${p.id} ${f.id}`).toBeCloseTo(f.unit === '°' ? 0.5 : m! + 0.01 * Math.abs(f.expected), 12);
    }
  });
});

describe('language and structure', () => {
  it('uses the words of the lesson and no internal names', () => { for (const s of learner) { expect(s).not.toMatch(/counter-?clockwise|fixture|infeasible|invalid|undefined|NaN|\bC0\d|\bLO\d/); } });
  it('concept checks have one reply per option, and only the right one says so', () => { for (const c of lesson.concepts) if (c.check) { const k = c.check; expect(k.replies).toHaveLength(k.options.length); k.replies.forEach((r, i) => expect(r.startsWith('Right.')).toBe(i === k.answer)); } });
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
