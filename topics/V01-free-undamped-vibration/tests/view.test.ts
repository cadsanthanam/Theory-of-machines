// V01 view: the rounding, the sentences of the Experiment as the specification words them, the samples of the trace and the text alternatives.
import { describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import {
  AXIS_S, PULLS_MM, PUSHED, RATES, RIG, ZERO_PULL, at, caseName, curve, energySentence, fig, peaksUpTo, plotSummary, pullText, pushSentence, rateText, releaseSentence,
  samples, sig, solved, stageText, tableRows, traceUpTo, whatIfCase, whatIfSentence,
} from '../view';

const fixture = (id: string, q: string) => file.fixtures.find((f) => f.id === id)!.expected!.find((e) => e.quantity === q)!.value;

describe('rounding', () => {
  it('writes three significant figures with a true minus sign', () => {
    expect([sig(0.3141592653), sig(20), sig(3.18309886), sig(1000), sig(-0.28284), sig(0.0393), sig(0), sig(-1e-17), sig(1.4e-33)]).toEqual(['0.314', '20.0', '3.18', '1000', '−0.283', '0.0393', '0', '0', '0']);
    expect([fig(-14.39, 1), fig(-0.0001, 2), fig(4.4186, 2)]).toEqual(['−14.4', '0.00', '4.42']);
  });
});

describe('the rig and its axis', () => {
  it('is the preset rig, and its axis holds five of its swings', () => {
    expect(RIG).toEqual({ massKg: 2.5, stiffnessNPerM: 1000, x0M: 0.02, v0MPerS: 0 });
    expect(AXIS_S).toBeCloseTo(5 * fixture('V01-F1', 'naturalPeriodS'), 12);
    expect(PULLS_MM).toEqual([10, 20, 30]);
    expect(RATES.map(rateText)).toEqual(['Slowed 4 times', 'Slowed 10 times', 'Real speed']);
  });
  it('samples each case at the intervals of the sampling fixture, ends included', () => {
    for (const [c, q] of [[RIG, 'intervalsPreset'], [whatIfCase('mass'), 'intervalsFourTimesMass'], [whatIfCase('stiffness'), 'intervalsFourTimesStiffness']] as const) {
      const all = samples(c);
      expect(all).toHaveLength(fixture('V01-F32', q) + 1);
      expect([all[0]!.timeS, all[all.length - 1]!.timeS]).toEqual([0, AXIS_S]);
    }
  });
  it('draws up to the cursor and puts a dot on each peak the model gives', () => {
    const all = samples(RIG), line = traceUpTo(RIG, all, 0.5);
    expect(line[line.length - 1]).toEqual([0.5, 1000 * at(RIG, 0.5).displacement]);
    expect(line.every(([t]) => t <= 0.5)).toBe(true);
    expect(peaksUpTo(RIG, AXIS_S).map(([, x]) => x)).toEqual(Array(6).fill(expect.closeTo(20, 9)));
    expect(peaksUpTo(PUSHED, 0.05)).toEqual([[expect.closeTo(fixture('V01-F2', 'firstPeakTimeS'), 9), expect.closeTo(20, 9)]]);
    expect(peaksUpTo({ ...RIG, x0M: 0 }, 1)).toEqual([]);
    expect(curve(RIG, 0.1, 10)).toHaveLength(11);
  });
});

describe('sentences of the Experiment', () => {
  it('after one release, and after two pulls of different size', () => {
    expect(releaseSentence([20])).toBe('The mass came back every 0.314 s.');
    expect(releaseSentence([20, 30])).toBe('The mass comes back every 0.314 s, whether you pull it 20 mm or 30 mm.');
    expect(releaseSentence([20, -20])).toBe('The mass came back every 0.314 s.');
    expect(releaseSentence([10, 20, 30])).toBe('The mass comes back every 0.314 s, whether you pull it 20 mm or 30 mm.');
    expect(ZERO_PULL).toBe('The mass was not pulled or pushed, so it stays at rest.');
  });
  it('for each change of the mass or the spring', () => {
    expect(whatIfSentence('mass')).toBe('With four times the mass each swing takes twice as long: 0.628 s instead of 0.314 s.');
    expect(whatIfSentence('stiffness')).toBe('With a spring four times as stiff each swing takes half as long: 0.157 s instead of 0.314 s.');
    expect(whatIfSentence('built')).toBe('As built, each swing takes 0.314 s.');
  });
  it('for the energy and for the pull with a push', () => {
    expect(energySentence()).toBe('The energy passes between the spring and the mass, and the two together always make 0.200 J.');
    expect(pushSentence()).toBe('Pulled 12 mm and pushed outward at 0.32 m/s, the mass swings 20.0 mm each way, in the same 0.314 s.');
    expect(solved(PUSHED).amplitude).toBeCloseTo(0.02, 12);
  });
});

describe('text for readers who cannot see the drawings', () => {
  it('says where the block is and how it moves', () => {
    expect(stageText(at(RIG, solved(RIG).naturalPeriodS / 8))).toBe('Block 14.1 mm right of rest, moving left at 0.283 m/s, at 0.0393 s.');
    expect(stageText(at(RIG, 0))).toBe('Block 20.0 mm right of rest, held still, at 0 s.');
    expect(stageText(at(RIG, solved(RIG).naturalPeriodS / 4))).toContain('at its rest position');
    expect(stageText(at(RIG, solved(RIG).naturalPeriodS / 2))).toContain('at rest for an instant');
    // A block that was never pulled is at rest, not at the turn of a swing.
    expect(stageText(at({ ...RIG, x0M: 0 }, 0.1))).toBe('Block at its rest position, at rest, at 0.100 s.');
    expect([pullText(0), pullText(12), pullText(-7)]).toEqual(['At the rest position', '12 mm right of rest', '7 mm left of rest']);
  });
  it('describes the plot, and names the run it is compared with', () => {
    expect(plotSummary(RIG, 0, 37.5, null)).toBe('Displacement against time, from 0 to 1.57 s, on a scale of 37.5 mm each way. No line is drawn yet.');
    expect(plotSummary(RIG, 0.5, 25, { ...RIG, x0M: 0.03 })).toBe('Displacement against time, from 0 to 1.57 s, on a scale of 25 mm each way. The line of this run is drawn up to 0.500 s. The block swings 20.0 mm each way and comes back every 0.314 s. The dashed line is the run before: Pull 30 mm.');
    expect([RIG, PUSHED, whatIfCase('mass'), whatIfCase('stiffness')].map(caseName)).toEqual(['Pull 20 mm', 'Pull and push', 'Four times the mass', 'Four times the stiffness']);
  });
  it('gives the table of the trace with fixed decimals', () => {
    expect(tableRows([at(RIG, 0)])).toEqual([['0.0000', '20.00', '0.000', '0.2000', '0.0000', '0.2000']]);
  });
});
