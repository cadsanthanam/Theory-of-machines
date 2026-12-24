// V02 view: the sentences of the Experiment as the specification words them, the samples of the trace and the text alternatives.
import { describe, expect, it } from 'vitest';
import file from '../draft/fixtures.json';
import {
  AXIS_S, MARK_SAME, MARK_SECOND, MARK_TWO, RIG, ZERO_PULL, at, bandRows, compareSentence, damperName, damperSentence, falls, fig, justUnderSentence, measureSentence, plotSummary,
  pullText, samples, shortFormSentence, sig, solved, stageText, tableRows, topCurve, topDots, topText, tops, topsSentence, traceUpTo, watchedAfter, withDamper,
} from '../view';

const fixture = (id: string, q: string) => file.fixtures.find((f) => f.id === id)!.expected!.find((e) => e.quantity === q)!.value;

describe('rounding', () => {
  it('writes three significant figures with a true minus sign', () => {
    expect([sig(0.3157), sig(100), sig(-0.0092), sig(1.5e-54), sig(-1e-17)]).toEqual(['0.316', '100', '−0.00920', '0', '0']);
    expect([fig(-6.1028, 2), fig(-0.0001, 2)]).toEqual(['−6.10', '0.00']);
  });
});

describe('the rig and its axis', () => {
  it('is the preset rig, and its axis holds five of its undamped swings', () => {
    expect(RIG).toEqual({ massKg: 2.5, stiffnessNPerM: 1000, dampingNsPerM: 10, x0M: 0.02, v0MPerS: 0, bandM: 0.001 });
    expect(AXIS_S).toBeCloseTo(5 * 2 * Math.PI / 20, 12);
  });
  it('samples every damper at 1000 equal steps, ends included', () => {
    for (const c of [10, 16, 100, 200]) {
      const all = samples(withDamper(c));
      expect(all).toHaveLength(1001);
      expect([all[0]!.timeS, all[1000]!.timeS]).toEqual([0, AXIS_S]);
    }
  });
  it('draws up to the cursor, with a dot on each top the model gives', () => {
    const all = samples(RIG), line = traceUpTo(RIG, all, 0.5);
    expect(line[line.length - 1]).toEqual([0.5, 1000 * at(RIG, 0.5).displacement]);
    expect(line.every(([t]) => t <= 0.5)).toBe(true);
    expect(tops(RIG).map((t) => 1000 * t.displacementM).slice(0, 4)).toEqual([0, 1, 2, 3].map((i) => expect.closeTo(1000 * fixture('V02-F1', `topHeight[${i}]`), 9)));
    expect(topDots(RIG, 0.5)).toHaveLength(2);
    expect(tops(withDamper(100))).toEqual([]);
    expect(topCurve(all)[0]).toEqual([0, expect.closeTo(20, 9)]);
    expect(topCurve(samples(withDamper(100))).every((p) => p === null)).toBe(true);
  });
  it('counts a release as watched at its fourth top, and a mass that does not swing when it has settled', () => {
    expect(watchedAfter(RIG)).toBeCloseTo(3 * fixture('V02-F1', 'dampedPeriodS'), 12);
    expect(watchedAfter(withDamper(100))).toBeCloseTo(fixture('V02-F3', 'bandTimeS'), 9);
    expect(watchedAfter(withDamper(200))).toBeCloseTo(fixture('V02-F4', 'bandTimeS'), 9);
  });
});

describe('sentences of the Experiment', () => {
  it('watching it die away', () => {
    expect(topsSentence()).toBe('Each top is 0.532 of the one before: just over half.');
    expect(falls(RIG).map(sig)).toEqual(['9.36', '4.98', '2.65']);
    expect(ZERO_PULL).toBe('The mass was not pulled or pushed, so it stays at rest.');
  });
  it('for each damper, and for the three together', () => {
    expect(damperSentence('light')).toBe('With the light damper the mass swings past the centre again and again, and stays within 1 mm of rest only after 1.45 s.');
    expect(damperSentence('critical')).toBe('With the critical damper the mass comes back without swinging past the centre, and stays within 1 mm of rest after 0.237 s.');
    expect(damperSentence('heavy')).toBe('With the heavy damper the mass creeps back, and stays within 1 mm of rest only after 0.573 s.');
    expect(compareSentence()).toBe('The critical damper brought the mass back soonest of the three: 0.237 s, against 1.45 s and 0.573 s.');
    expect(justUnderSentence()).toBe('With 70 N·s/m (ζ = 0.700) the mass swings 0.920 mm past the centre, less than the 1 mm band, and is within 1 mm of rest from 0.145 s, sooner than with the critical damper. Critical damping is the least damping with no swing past the centre.');
    expect(bandRows()).toHaveLength(13);
    expect(bandRows()[6]).toEqual(['70', '0.700', '0.145']);
  });
  it('measuring the damping from two tops', () => {
    const c = withDamper(16);
    expect([0, 1, 2, 3].map((i) => topText(c, i))).toEqual(['Top 1 (20.0 mm, 0 s)', 'Top 2 (7.22 mm, 0.318 s)', 'Top 3 (2.61 mm, 0.637 s)', 'Top 4 (0.942 mm, 0.955 s)']);
    expect(measureSentence(c, 0, 2)).toBe('Tops 1 and 3 are 2 cycles apart: δ = ln(20.0/2.61)/2 = 1.02, so the damping ratio is 0.160, the model’s value.');
    expect(measureSentence(c, 2, 1)).toBe('Tops 2 and 3 are 1 cycle apart: δ = ln(7.22/2.61)/1 = 1.02, so the damping ratio is 0.160, the model’s value.');
    expect([measureSentence(c, null, null), measureSentence(c, 1, null), measureSentence(c, null, 1), measureSentence(c, 1, 1)]).toEqual([MARK_TWO, MARK_SECOND, MARK_SECOND, MARK_SAME]);
    expect(shortFormSentence()).toBe('δ = 1.018; ζ = δ/√(4π² + δ²) = 0.160; the short form δ/2π gives 0.162, 1.31 % high.');
  });
});

describe('text for readers who cannot see the drawings', () => {
  it('says where the block is, how it moves and which damper it has', () => {
    expect(stageText(RIG, at(RIG, 0.1))).toBe('Block 5.16 mm left of rest, moving left at 0.301 m/s, at 0.100 s; light damper.');
    expect(stageText(withDamper(16), at(withDamper(16), 0))).toBe('Block 20.0 mm right of rest, held still, at 0 s; 16.0 N·s/m damper.');
    expect([pullText(0), pullText(12), pullText(-7)]).toEqual(['At the rest position', '12 mm right of rest', '7 mm left of rest']);
  });
  it('describes the plot and names the dampers', () => {
    expect(plotSummary(RIG, 0, null)).toBe('Displacement against time, from 0 to 1.57 s, on a scale of 25 mm each way. No line is drawn yet.');
    expect(plotSummary(withDamper(100), 0.5, RIG)).toBe('Displacement against time, from 0 to 1.57 s, on a scale of 25 mm each way. The line for the critical damper is drawn up to 0.500 s. The dashed line is the light damper.');
    expect([10, 100, 200, 16].map((c) => damperName(withDamper(c)))).toEqual(['Light damper', 'Critical damper', 'Heavy damper', '16.0 N·s/m damper']);
  });
  it('gives the table of the trace with fixed decimals', () => {
    expect(tableRows([at(RIG, 0)])).toEqual([['0.0000', '20.00', '0.000', '−8.00']]);
  });
  it('knows the regime of each damper of the lab', () => {
    expect([10, 16, 70, 100, 200].map((c) => solved(withDamper(c)).regime)).toEqual(['under-damped', 'under-damped', 'under-damped', 'critically damped', 'over-damped']);
  });
});
