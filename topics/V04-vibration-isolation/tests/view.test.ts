// V04 view: rounding, the sentences of SSOT 2.5 (fixture F44 gives them), the tables and the learner's own points.
import { describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import {
  BENCH_SPEEDS, MOUNTS, NOT_RUNNING, RIG, TABLE_RPM, at, atRpm, beginSentence, benchRow, benchSentence, compareSentence, crossoverRpm, cycle, damperSentence, fig,
  floorSentence, isolationArea, largestVisited, machine, machineText, mountRow, mountSentence, naturalRpm, newtons, partsSentence, peakSentence, periodOf, quickRuleSentence, rateText, sig, speedRow, traceOf, visitedCurve,
} from '../view';
import { PRESET_FORCE, makeSnapshot, solve } from '../model';

const said = file.fixtures.find((f) => f.id === 'V04-F44')!.expectedState as { 'A001@190': string; 'A001@600': string; A002: string[]; A003: string[]; movingFloor: string[] };

describe('numbers', () => {
  it('rounds to three significant figures with a true minus sign', () => {
    expect([sig(26.64), sig(-0.5613), sig(0), sig(1e-12), sig(-1e-12), sig(5.104), sig(980.665), sig(1023.5), sig(17904)]).toEqual(['26.6', '−0.561', '0', '0', '0', '5.10', '981', '1020', '17900']);
    expect([fig(-0.0004, 3), fig(-2.5, 1)]).toEqual(['0.000', '−2.5']);
  });
  it('writes forces from 1000 N to the nearest 10 N with "about"', () => {
    expect([newtons(999.4), newtons(1023.5), newtons(26.6)]).toEqual(['999 N', 'about 1020 N', '26.6 N']);
  });
  it('names the playback rates', () => { expect([rateText(10), rateText(40), rateText(1)]).toEqual(['Slowed 10 times', 'Slowed 40 times', 'Real speed']); });
});

describe('sentences', () => {
  it('says what the floor feels at each speed', () => {
    expect(NOT_RUNNING).toContain('not running');
    expect(floorSentence(atRpm(190))).toBe(`The mounts make it worse: the floor feels ${said['A001@190']}.`);
    expect(floorSentence(atRpm(600))).toBe(`The floor feels ${said['A001@600']}.`);
    expect(floorSentence(atRpm(150))).toBe('The mounts make it worse: the floor feels 489 N, 2.44 times the shaking force.');
    expect(floorSentence(atRpm(crossoverRpm))).toContain('1.41 times the natural frequency the floor feels the whole shaking force');
    expect(floorSentence(atRpm(280))).toContain('isolation of 12 %');
  });
  it('compares the two dampers', () => {
    for (const part of said.A002) expect(compareSentence()).toContain(part);
    expect(compareSentence()).toBe('The heavier damper cuts the force at 191 rev/min from about 1020 N to 283 N, and raises it at 600 rev/min from 26.6 N to 70.1 N.');
    expect(damperSentence(machine({ dampingNsPerM: 2000, speedRadPerS: 20 }))).toBe('283 N, 1.41 times.');
    expect(damperSentence(machine({ dampingNsPerM: 400, speedRadPerS: 20 }))).toBe('About 1020 N, 5.10 times the shaking force.');
    expect(damperSentence(machine())).toBe('26.6 N, isolation of 87 %.');
  });
  it('judges the three mounts', () => {
    const text = MOUNTS.map((m) => mountSentence(m.k)).join(' ');
    for (const part of said.A003) expect(text).toContain(part);
    expect(mountSentence(40_000)).toBe('These mounts pass 26.6 N, not yet under 20 N.');
  });
  it('describes the moving floor at its three speeds', () => {
    expect(benchSentence(10)).toContain('a little more than the bench');
    expect(benchSentence(20)).toContain('2.69 times the bench');
    for (const part of said.movingFloor) expect(benchSentence(50)).toContain(part);
  });
  it('gives the true largest force and the crossover', () => {
    expect(peakSentence()).toBe('The true largest floor force is about 1020 N at 189 rev/min; resonance is at 191 rev/min.');
    expect(beginSentence()).toBe('Isolation begins above 270 rev/min.');
  });
  it('describes the machine for a reader who cannot see it', () => {
    expect(machineText(RIG, periodOf(RIG) / 4)).toBe('Running at 600 rev/min. Shaking force 200 N upward; force on the floor 21.4 N downward; machine 0.561 mm below its rest position.');
    expect(machineText(RIG, 0)).toContain('Shaking force none');
  });
});

describe('tables, curves and points', () => {
  it('has one row for each chosen speed, bench speed and mount', () => {
    const rows = TABLE_RPM.map(speedRow);
    expect(rows).toHaveLength(9);
    expect(rows.map((r) => r[0])).toEqual(['180', '190', '191 (natural speed)', '200', '270', '270.1 (1.41 times natural)', '280', '600', '760']);
    expect(rows[5]![5]).toBe('no change');
    expect(rows[7]).toEqual(['600', '3.14', '0.133', '26.6 N', '0.562 mm', 'isolation 87 %']);
    expect(BENCH_SPEEDS.map((w) => benchRow(w)[1])).toEqual(['0.5', '1', '2.5']);
    expect(MOUNTS.map((m) => mountRow(m)[7])).toEqual(['6.13 mm', '24.5 mm', '39.2 mm']);
    expect([naturalRpm, crossoverRpm].map((v) => fig(v, 0))).toEqual(['191', '270']);
  });
  it('keeps one point for each speed visited, with gaps elsewhere', () => {
    const points = visitedCurve(new Set([190, 600]));
    expect(points).toHaveLength(77);
    expect(points.filter((p) => p !== null)).toHaveLength(2);
    expect(points[19]![0]).toBe(190);
    expect(largestVisited(new Set([600, 180, 190]))!.rpm).toBe(190);
    expect(largestVisited(new Set())).toBeNull();
    expect(largestVisited(new Set([0]))).toBeNull();
  });
  it('shades only the side of the crossover where the floor feels less', () => {
    expect(isolationArea(1.4, 4)).toMatchObject({ points: [[1.4, 0], [4, 0]], level: 1 });
  });
  it('samples one cycle with both ends, in newtons and millimetres', () => {
    const all = cycle(RIG);
    expect(all).toHaveLength(201);
    expect(all[200]!.displacement).toBeCloseTo(all[0]!.displacement!, 12);
    expect(traceOf(all, 'displacement')[50]![1]).toBeCloseTo(1000 * at(RIG, periodOf(RIG) / 4).displacement!, 9);
    expect(Math.max(...traceOf(all, 'floorForce').map((p) => p[1]))).toBeCloseTo(26.6, 1);
  });
});

describe('the two sentences under More that had no test', () => {
  it('says the spring and damper parts with each damper, and the lag', () => {
    expect(partsSentence()).toMatch(/^At 600 rev\/min the springs and the dampers pass [\d.]+ N and [\d.]+ N with the light damper, and [\d.]+ N and [\d.]+ N with the heavy one\. The floor force lags the shaking force by /);
    const [light, heavy] = [400, 2000].map((c) => ({ ...PRESET_FORCE, dampingNsPerM: c })).map((p) => { const r = solve(makeSnapshot(p)); if (r.status !== 'valid') throw new Error(r.status); return r.data; });
    for (const x of [light!.springPartN!, light!.damperPartN!, heavy!.springPartN!, heavy!.damperPartN!]) expect(partsSentence()).toContain(`${sig(x)} N`);
  });
  it('sets the quick rule against the exact ratio with damping', () => {
    expect(quickRuleSentence()).toBe('For one tenth of the force the quick rule r = √(1 + 1/TR) gives r = 3.32. With ζ = 0.05 the exact ratio is 3.40: a little damping asks for slightly softer mounts.');
  });
});
