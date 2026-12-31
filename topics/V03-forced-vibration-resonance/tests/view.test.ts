// V03 view: the sentences of the Experiment as the specification words them, the curves and samples, and the text alternatives.
import { describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import {
  LAG_AXIS_S, RIG, at, beatSentence, diedSentence, fig, fullCurve, heavierSentence, instantText, lagSamples, lagSentence, lagTimesSentence, largestVisited, leavesScale, leftSentence,
  noDamperSentence, offSentence, peakSentence, pointRow, settleSentence, sig, startEnd, startSamples, steadyAt, response, startRows, sweepSentence, sweepText, tableRows, twiceForceSentence, undampedSentence,
  visitedCurve, withCase,
} from '../view';

const fixture = (id: string, q: string) => file.fixtures.find((f) => f.id === id)!.expected!.find((e) => e.quantity === q)!.value;

describe('rounding', () => {
  it('writes three significant figures with a true minus sign', () => {
    expect([sig(100.5), sig(5.03), sig(-0.0362), sig(1e-17)]).toEqual(['101', '5.03', '−0.0362', '0']);
    expect([fig(-18.94, 1), fig(-0.01, 1)]).toEqual(['−18.9', '0.0']);
  });
});

describe('the curve and the samples', () => {
  it('is the preset rig', () => { expect(RIG).toEqual({ massKg: 2.5, stiffnessNPerM: 1000, dampingNsPerM: 10, forceAmplitudeN: 20, forcingRadPerS: 20, x0M: 0, v0MPerS: 0 }); });
  it('draws only the speeds visited, with gaps between, and names the largest of them', () => {
    const line = visitedCurve(new Set([5, 6, 20]), 'factor');
    expect(line).toHaveLength(61);
    expect(line.filter((p) => p !== null).map((p) => p![0])).toEqual([5, 6, 20]);
    expect(line[20]![1]).toBeCloseTo(5, 9);
    expect(largestVisited(new Set([5, 20, 25]))).toBeCloseTo(1000 * fixture('V03-F16', 'largestOnGridM'), 9);
    expect(largestVisited(new Set())).toBe(0);
  });
  it('the whole curve starts at speed 0 with the limit MF = 1 and ends at 60 rad/s', () => {
    const c = fullCurve(10);
    expect(c.factor[0]).toEqual([0, 1]);
    expect(c.factor[c.factor.length - 1]![0]).toBeCloseTo(60, 9);
    expect(c.lag[c.lag.length - 1]![1]).toBeGreaterThan(175);
  });
  it('shows one period of 10 rad/s, four of 40 rad/s', () => {
    expect(LAG_AXIS_S).toBeCloseTo(2 * Math.PI / 10, 12);
    const all = lagSamples(withCase({ forcingRadPerS: 40 }));
    expect(all).toHaveLength(401);
    expect(all[100]!.force).toBeCloseTo(all[0]!.force, 9);
  });
  it('stops the undamped run where it leaves the scale, at the time of the fixture', () => {
    const free = withCase({ dampingNsPerM: 0 });
    expect(leavesScale(RIG)).toBeNull();
    expect(leavesScale(free)).toBeCloseTo(fixture('V03-F11', 'firstReachLevelS'), 9);
    const all = startSamples(free);
    expect(all[all.length - 1]!.timeS).toBe(startEnd(free));
    expect(Math.abs(all[all.length - 1]!.displacement)).toBeCloseTo(0.125, 9);
    expect(all.every((q) => Math.abs(q.displacement) <= 0.125 + 1e-9)).toBe(true);
    expect(startSamples(RIG)).toHaveLength(2001);
  });
  it('lists every fifth sample of a start in its table, with the first and the last', () => {
    expect(startRows(startSamples(RIG))).toHaveLength(401);
    for (const c of [RIG, withCase({ dampingNsPerM: 0 })]) {
      const rows = startRows(startSamples(c)), times = rows.map((r) => r[0]);
      expect([times[0], times[1], times[times.length - 1]]).toEqual(['0.0000', '0.0075', fig(startEnd(c), 4)]);
    }
  });
});

describe('sentences of the Experiment', () => {
  it('sweeping the speed', () => {
    expect(sweepSentence(new Set([10, 30]))).toBe(`Of the speeds you have tried, 10 rad/s gives the largest swing: ${sig(response(withCase({ forcingRadPerS: 10 })).mm)} mm.`);
    expect(sweepSentence(new Set([30]))).toBe('');
    expect(sweepSentence(new Set([10, 20, 30]))).toBe('The swing is largest near 20 rad/s: 100 mm, five times what the same force does when it is applied slowly.');
    expect(peakSentence()).toBe('The true peak is at 19.8 rad/s, 100.5 mm; the damped frequency of a free swing is 19.9 rad/s.');
    expect(heavierSentence()).toBe('With a heavier damper, 20 N·s/m, the peak is 51.0 mm at 19.2 rad/s.');
    expect(twiceForceSentence()).toBe('With twice the force the swing at 20 rad/s is 200 mm, and the peak is still at 19.8 rad/s.');
    expect(pointRow(10)).toEqual(['10', '0.500', '1.32', '26.4', '7.6°']);
  });
  it('watching the lag', () => {
    expect(lagSentence(20)).toBe('At the matching speed the mass is a quarter of a cycle behind the force.');
    expect(lagSentence(10)).toBe('The mass moves almost in step with the force, 8° behind.');
    expect(lagSentence(40)).toBe('The mass moves almost opposite to the force, 172° behind.');
    expect(lagTimesSentence()).toBe('The lag as a time: 0.0133 s at 10 rad/s, 0.0785 s at 20 rad/s and 0.0752 s at 40 rad/s.');
  });
  it('starting from rest, with and without the damper', () => {
    expect(settleSentence()).toBe('The swing grows for about a second and a half and then stays at 100 mm.');
    expect(noDamperSentence()).toBe('With no damper the swing never settles: it grows by 200 mm every second.');
    expect(offSentence(withCase({ dampingNsPerM: 0 }))).toBe('The swing has gone off the scale and is still growing: 125 mm at 0.623 s.');
    expect(diedSentence()).toBe('The start has died away (within 5 mm of the steady swing for good) after 1.45 s; the quick estimate ln(20)/(ζωn) gives 1.50 s; the swing first reaches 95.0 mm at 1.56 s.');
    expect(leftSentence()).toBe('After 1, 2 and 3 s there is 13.5 %, 1.83 % and 0.248 % of the start left.');
    expect(undampedSentence()).toBe('With no damper the block is at 78.5 mm after 0.5 s, 274 mm after 2.0 s and 568 mm after 3.0 s.');
    expect(beatSentence()).toBe('With no damper at 18 rad/s the swing swells and fades every 3.14 s, up to 200 mm, about a steady part of 105 mm.');
  });
});

describe('text for readers who cannot see the drawings', () => {
  it('says what the block and the force are doing', () => {
    expect(sweepText(0)).toBe('The block at rest. No force is acting.');
    expect(sweepText(10)).toBe('A force of 20 N repeating at 10 rad/s. The mass swings 26.4 mm each side of rest, 7.6° behind the force.');
    const c = withCase({ forcingRadPerS: 20 });
    expect(instantText(c, steadyAt(c, Math.PI / 2 / 20))).toBe('Force 20.0 N to the right; block at the centre, moving right at 2.00 m/s; 0.0785 s; 20 rad/s.');
    expect(instantText(RIG, at(RIG, 0))).toBe('No force at this instant; block at the centre, still; 0 s; 20 rad/s.');
  });
  it('gives the table of a trace with fixed decimals', () => {
    expect(tableRows([at(RIG, 0)])).toEqual([['0.0000', '0.00', '0.000', '0.00']]);
  });
});
