// G05 view: what the Experiment prints and draws. Printed numbers are compared with the chapter fixtures; the rest checks the rules of the view.
import { describe, expect, it } from 'vitest';
import ref from './reference.json';
import content from './content-reference.json';
import type { TrainInput } from '../model';
import * as view from '../view';
import type { Draft, Settings, Task } from '../view';

const { START, stage } = view;
type Case = { id: string; inputs: TrainInput; expected: { status: string; outputs: { trainValue: number; shaftSpeeds_rad_s: number[]; centreDistances_m: number[] } } };
const cases = ref.cases.filter((c) => Array.isArray(c.inputs.stages)) as unknown as Case[], fixture = (id: string) => cases.find((c) => c.id === id)!;
/** A chapter case as the settings of the page. */
const settingsOf = ({ inputs: i }: Case): Settings => ({ rpm: Math.round((i.omegaIn_rad_s * 30) / Math.PI), reverted: i.reverted, stages: i.stages.map((s) => stage(s.zDriver, s.zDriven, Math.round(s.module_m * 1e4) / 10, { mesh: s.mesh, idler: s.driverIsPreviousDriven })) });
const signed = (x: number, d: number) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(d);
const INNER = settingsOf(fixture('G05-F9')), REVERTED = settingsOf(fixture('G05-F4')), RING = settingsOf(fixture('G05-F6')), ROW = settingsOf(fixture('G05-F2')), MISS = settingsOf(fixture('G05-L1'));

describe('printed figures equal the chapter fixtures, rounded', () => {
  it.each(cases.filter((c) => c.expected.status === 'valid').map((c) => [c.id, c] as const))('%s', (_, c) => {
    const s = settingsOf(c), o = c.expected.outputs, rows = view.meshRows(s, view.dataOf(s)), figures = view.trainFigures(view.solvedOf(s)).map((r) => r[1]);
    expect(rows.map((r) => r.speed)).toEqual(o.shaftSpeeds_rad_s.slice(1).map((w) => signed((w * 30) / Math.PI, 1)));
    expect(rows.at(-1)!.product).toBe(figures[0]); expect(Math.abs(Number(figures[0]!.replace('−', '-')) - o.trainValue)).toBeLessThanOrEqual(5e-4 * Math.abs(o.trainValue));
    expect(figures.slice(2, 2 + s.stages.length)).toEqual(o.centreDistances_m.map((a) => (a * 1000).toFixed(2) + ' mm'));
  });
  it('the start train is the chapter train and prints −420.0 and 120.0 rev/min', () => { expect(START).toEqual(settingsOf(fixture('G05-F3'))); expect(view.meshRows(START, view.dataOf(START)).map((r) => [r.mesh, r.ratio, r.product, r.speed])).toEqual([['18 → 54', '−0.3333', '−0.3333', '−420.0'], ['20 → 70', '−0.2857', '0.09524', '120.0']]); });
  it('four significant figures, a true minus sign, and no minus zero', () => { expect([0.4, -0.08, 0.004629, 1, 12.5, 0].map(view.ratio)).toEqual(['0.4000', '−0.08000', '0.004629', '1.000', '12.50', '0.000']); expect(view.fig(-0.004, 2)).toBe('0.00'); });
  it('a slow shaft that turns is never printed as 0.0, and a shaft at rest is', () => {
    const slow: Settings = { rpm: 1, reverted: false, stages: [stage(12, 100, 1), stage(12, 100, 1), stage(12, 100, 1)] }, d = view.dataOf(slow); // 0.12, 0.0144 and 0.001728 of 1 rev/min
    expect(view.meshRows(slow, d).map((r) => r.speed)).toEqual(['−0.12', '0.014', '−0.0017']); expect(view.trainFigures(view.solvedOf(slow))[1]![1]).toBe('−0.0017 rev/min');
    expect(view.shaftSentence(slow, d, 1, { pace: null, way: null })).toContain('anticlockwise at 0.014 rev/min'); expect([0, 1, -1.26, 0.5].map(view.speedFig)).toEqual(['0.0', '1.0', '−1.3', '0.50']);
  });
  it('stages that do not line up give both distances and no speed', () => {
    const r = view.solvedOf(MISS); expect(r.data).toBeNull(); expect(r.centresMm.map((a) => a.toFixed(2))).toEqual(['120.00', '135.00']);
    expect(view.trainFigures(r).map((f) => f[1])).toEqual([view.NOT_DEFINED, view.NOT_DEFINED, '120.00 mm', '135.00 mm']); expect(() => view.dataOf(MISS)).toThrow();
  });
});

describe('typed values', () => {
  const d = view.draftOf(START), at = (i: number, patch: Partial<Draft['stages'][number]>) => view.setStage(d, i, patch);
  it('accepts the start train, a true minus sign and a speed between the slider steps', () => { expect(view.read(d).solved!.settings).toEqual(START); expect(view.read({ ...d, rpm: '−1255' }).solved!.settings.rpm).toBe(-1255); });
  it.each([['20.5', 'A gear has a whole number of teeth.'], ['', 'Enter the number of teeth.'], ['abc', 'Enter the number of teeth.'], ['11', 'Use from 12 to 100 teeth.'], ['101', 'Use from 12 to 100 teeth.']])('teeth "%s"', (text, says) => {
    expect(view.read(at(1, { driver: text }))).toEqual({ solved: null, errors: { '1.driver': says }, message: '' });
    expect(view.read(at(0, { driven: text })).errors).toEqual({ '0.driven': says });
  });
  it('speed', () => { expect(view.read({ ...d, rpm: '3001' }).errors).toEqual({ rpm: 'Use from −3000 to 3000 rev/min.' }); expect(view.read({ ...d, rpm: 'fast' }).errors).toEqual({ rpm: 'Enter the speed as a number.' }); });
  it('a ring that is too small, and a ring used as an idler, give no train and say why', () => {
    expect(view.read(at(1, { mesh: 'internal', driven: '20' }))).toMatchObject({ solved: null, errors: {}, message: 'The ring must have more teeth than the gear inside it.' });
    expect(view.read(view.setStage(at(0, { mesh: 'internal' }), 1, { idler: true }))).toMatchObject({ solved: null, message: expect.stringContaining('the ring cannot be an idler here') });
  });
  it('an idler takes the teeth and the module of the gear before it, also when they change, and a bad idler is reported once', () => {
    const one = at(1, { idler: true }); expect(one.stages[1]).toMatchObject({ driver: '54', moduleMm: 3 });
    expect(view.setStage(one, 0, { driven: '35', moduleMm: 5 }).stages[1]).toMatchObject({ driver: '35', moduleMm: 5 });
    expect(view.read(view.setStage(one, 0, { driven: '9' })).errors).toEqual({ '0.driven': 'Use from 12 to 100 teeth.' });
  });
  it('the reverted layout is dropped when the train can no longer have it', () => {
    const back = view.draftOf(REVERTED); expect(view.tidy(back).reverted).toBe(true);
    expect([view.setStageCount(back, 3), view.setStageCount(back, 1), view.setStage(back, 1, { idler: true })].map((x) => x.reverted)).toEqual([false, false, false]);
    expect(view.read(view.setStageCount(d, 3)).solved!.settings.stages).toHaveLength(3); expect(view.setStageCount(d, 1).stages[0]).toEqual(d.stages[0]);
  });
});

describe('the drawing', () => {
  const at = (s: Settings) => view.layout(view.solvedOf(s)), LAYOUTS = [START, REVERTED, INNER, RING, ROW, MISS];
  it('places the shafts one centre distance apart, and shaft 3 of a reverted train on shaft 1', () => {
    expect(at(START).shaftX).toEqual([0, 108, 288]); expect(at(REVERTED).shaftX).toEqual([0, 131.25, 0]); expect(at(INNER).shaftX.map((x) => Math.round(x * 1e6) / 1e6)).toEqual([0, 90, 0]);
    expect(at(MISS).shaftX[2]).toBeCloseTo(-15, 9); // the miss is drawn as large as it is
  });
  it('draws an idler once, in one plane, and two gears on one shaft in two planes', () => {
    expect(at(ROW).gears.map((g) => [g.teeth, g.plane])).toEqual([[20, 0], [35, 0], [28, 0], [50, 0]]); expect(at(START).gears.map((g) => [g.teeth, g.shaft, g.plane])).toEqual([[18, 0, 0], [54, 1, 0], [20, 1, 1], [70, 2, 1]]);
    expect(view.backToFront(at(RING)).map((g) => g.teeth)).toEqual([20, 50, 80, 16]);
  });
  it('every pair touches at its pitch circles, and a tooth of one gear stays in a space of the other while the shafts turn by the speeds of the model', () => {
    for (const s of LAYOUTS.slice(0, 5)) { const l = at(s), d = view.dataOf(s); for (const t of [0, 0.013, 0.4]) s.stages.forEach((g, i) => {
      const of = (shaft: number, teeth: number) => l.gears.find((x) => x.shaft === shaft && x.teeth === teeth && (x.stage === i || x.alsoStage === i))!, one = of(i, g.driver), two = of(i + 1, g.driven), ring = g.mesh === 'internal';
      expect(Math.abs(one.xMm - two.xMm)).toBeCloseTo(ring ? two.pitchMm - one.pitchMm : one.pitchMm + two.pitchMm, 9);
      const toTwo = two.xMm > one.xMm ? 0 : Math.PI, beta = ring ? Math.PI - toTwo : toTwo, phase = (shaft: number, z: number, dir: number) => { const p = ((dir - l.restAngles[shaft]! - d.shaftSpeeds_rad_s[shaft]! * t) * z) / (2 * Math.PI); return p - Math.floor(p); };
      // Teeth past the pitch point: outside gears count them in opposite senses, a ring in the same sense. Half a pitch lies between tooth and space.
      const a = phase(i, g.driver, beta), b = phase(i + 1, g.driven, ring ? beta : beta + Math.PI), gap = ring ? b - a : a + b; expect(Math.abs(gap - Math.round(gap - 0.5) - 0.5)).toBeLessThan(1e-6);
    }); }
  });
  it('fits every combination of extreme controls inside the end view, with finite outlines', () => {
    for (const moduleMm of [1, 10]) for (const [a, b] of [[12, 12], [12, 100], [100, 12]] as const) for (const stages of [[stage(a, b, moduleMm)], [stage(a, b, moduleMm), stage(b, a, 1)], [stage(a, b, moduleMm), stage(b, a, moduleMm, { idler: true }), stage(12, 100, 10, { mesh: 'internal' })]]) {
      const l = at({ stages, rpm: 100, reverted: false }); expect(l.right - l.left).toBeLessThan(l.needMm); expect(2 * l.radius).toBeLessThan(l.needMm * view.PART.end); expect(l.gears.every((g) => g.outlineMm.flat().every(Number.isFinite))).toBe(true);
    }
  });
  it('keeps the scale while the picture fits, and rescales when it does not', () => { expect(view.nextFrame(400, 390)).toBe(400); expect(view.nextFrame(400, 500)).toBeGreaterThan(500); expect(view.nextFrame(400, 100)).toBeLessThan(400); });
  it('shafts whose names would touch share one label', () => { expect(view.labelGroups([0, 131, 0], [0, 1, 2], 10)).toEqual([{ text: '1, 3', x: 0 }, { text: '2', x: 131 }]); expect(view.labelGroups([0, 131, 288], [0, 1, 2], 10).map((g) => g.text)).toEqual(['1', '2', '3']); });
  it('says in words what is drawn', () => { expect(view.describe(view.solvedOf(INNER))).toBe('Gear train in reverted layout: stage 1, 20 teeth driving 40 teeth, shafts 90.00 mm apart; stage 2, 20 teeth driving a ring with 80 teeth, shafts 90.00 mm apart.'); expect(view.describe(view.solvedOf(ROW))).toContain('stage 2, the 35-tooth idler driving 28 teeth'); });
});

describe('sentences', () => {
  it('a shaft is compared with the shaft before it, and a guess is repeated, not marked', () => {
    const d = view.dataOf(START); expect(view.shaftSentence(START, d, 0, { pace: null, way: null })).toBe('Shaft 2 turns clockwise at 420.0 rev/min. It is slower than shaft 1 and turns the opposite way.');
    expect(view.shaftSentence(START, d, 1, { pace: 'faster', way: 'same way' })).toBe('Shaft 3 turns anticlockwise at 120.0 rev/min. It is slower than shaft 2 and turns the opposite way. You guessed: faster than shaft 2, the same way.');
    expect(view.shaftSentence(RING, view.dataOf(RING), 1, { pace: null, way: null })).toContain('turns the same way'); const rest = { ...START, rpm: 0 }; expect(view.shaftSentence(rest, view.dataOf(rest), 0, { pace: null, way: null })).toContain('at rest');
  });
  it('one idler reverses the last gear, two do not, and neither changes the size', () => {
    const at = (idlers: number[], rpm = 900) => view.dataOf(view.withIdlers(20, 50, idlers, rpm)), plain = at([]);
    for (const z of [28, 35, 80]) expect(view.idlerSentence(plain, at([z]), 1)).toBe('The last gear turns at 360.0 rev/min with and without the idler. Its direction is reversed.');
    expect(view.idlerSentence(plain, at([35, 28]), 2)).toBe('The last gear turns at 360.0 rev/min with and without the two idlers. Its direction is the same again, because it was reversed twice.');
    expect(view.idlerSentence(plain, plain, 0)).toContain('no idler'); expect(view.idlerSentence(at([], 0), at([35], 0), 1)).toContain('at rest'); expect(view.withIdlers(20, 50, [35, 28], 900)).toEqual(ROW);
  });
});

describe('design tasks against the independent search', () => {
  const [line, eight, none] = view.TASKS as [Task, Extract<Task, { kind: 'value' }>, Extract<Task, { kind: 'value' }>];
  const check = (t: Task, z: readonly [number, number, number, number]) => { const [a, b] = t.start.stages; return view.checkTrain(t, view.solvedOf({ ...t.start, stages: [{ ...a!, driver: z[0], driven: z[1] }, { ...b!, driver: z[2], driven: z[3] }] })); };
  it('task 1 has one answer', () => { const right = Array.from({ length: 89 }, (_, i) => i + 12).filter((z) => check(line, [20, 60, 18, z]).right); expect(right).toEqual(content.tasks.lineUp); expect(check(line, [20, 60, 18, 72]).text).toBe('Not yet. Stage 1 needs 120.00 mm between its shafts and stage 2 needs 135.00 mm.'); expect(view.checkNone(line).right).toBe(false); });
  it('task 2 accepts an answer of the search and says what is wrong with another train', () => {
    expect(view.searchOf(eight).data).toMatchObject({ numberOfSolutions: content.tasks.value8, smallestToothSumSolution: content.tasks.value8first });
    expect(check(eight, [20, 64, 24, 60])).toEqual({ right: true, text: 'Right. 20/64 × 24/60 = 1/8, and both stages need 105.00 mm. Your train is one of 12 answers within these limits.' });
    expect(check(eight, [18, 54, 18, 54]).text).toBe('Not yet. The train value is 0.1111, not 0.1250.'); expect(check(eight, [18, 54, 24, 64]).text).toContain('Stage 1 needs 90.00 mm');
    expect(check(eight, [16, 64, 27, 54]).text).toContain('Stage'); expect(check(eight, [15, 60, 25, 50])).toEqual({ right: false, text: 'Not yet. 15 teeth: outside the limits of 18 to 90. The train value is right.' }); expect(view.checkNone(eight).right).toBe(false);
  });
  it('a train that misses the target by less than the printed digits is told so in words', () => {
    // 27/82 × 30/79 = 810/6478 = 0.125039, a reverted train within the limits. Four figures would read "0.1250, not 0.1250".
    expect(check(eight, [27, 82, 30, 79]).text).toBe('Not yet. The train value is 0.125039. That is close to 1/8, but not equal to it.');
    for (let a = 18; a <= 72; a++) for (let c = 18; c <= 72; c++) for (const S of [100, 109, 111]) { if (S - a > 90 || S - c > 90 || S - a < 18 || S - c < 18) continue; const [, shown, want] = /value is (\S+), not (\S+)\.$/.exec(check(eight, [a, S - a, c, S - c]).text) ?? []; if (shown) expect(shown).not.toBe(want); }
  });
  it('task 3 has no answer, and the reason given is true', () => { expect(content.tasks.value31).toBe(0); expect(view.checkNone(none)).toEqual({ right: true, text: 'Right. No whole tooth counts from 12 to 60 give 1/31. The smallest value of two stages is 12/60 × 12/60 = 1/25, and 1/31 is smaller still.' }); expect(check(none, [12, 60, 12, 60]).right).toBe(false); });
  it('no task starts with its answer', () => { for (const t of view.TASKS) expect(view.checkTrain(t, view.solvedOf(t.start)).right).toBe(false); });
});
