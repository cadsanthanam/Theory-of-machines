// V05 view: what the Experiment prints. Printed numbers are those of draft/fixtures.json and the topic specification 3.3.
import { describe, expect, it } from 'vitest';
import * as view from '../view';
import { PRESET } from '../model';

describe('Activity 1', () => {
  it('says how each start swings, and what one mass alone would do', () => {
    expect(view.startSentence('together')).toBe('Together they swing 3.18 times a second, and the middle spring is never stretched.');
    expect(view.startSentence('opposite')).toBe('Opposite, with the middle spring working, they swing 4.77 times a second.');
    expect(view.singleMassSentences()).toEqual(['One mass alone on its end spring would swing at 20.0 rad/s, and with both its springs at 25.5 rad/s.', '25.5 rad/s is not a natural frequency of the pair.']);
    expect(view.bothPlayed(['together'])).toBe(false);
    expect(view.bothPlayed(['opposite', 'together'])).toBe(true);
    for (const q of view.trace(view.TOGETHER)) expect(Math.abs(q.stretch)).toBeLessThan(1e-15);
  });
  it('samples four periods of the lower mode in 1200 equal steps', () => {
    expect(view.AXIS_S).toBeCloseTo(1.25663706143592, 12);
    expect(view.intervals(PRESET, view.AXIS_S)).toBe(1200);
    const points = view.trace(PRESET);
    expect([points.length, points[0]!.timeS, points.at(-1)!.timeS]).toEqual([1201, 0, view.AXIS_S]);
    expect(Math.max(...points.map((q) => Math.abs(view.mm(q.x1))))).toBeLessThanOrEqual(view.DISPLACEMENT_SCALE_MM);
  });
});

describe('Activity 2', () => {
  it('says where the swing has passed, and how long it takes with a weak spring', () => {
    expect(view.handOverSentence(10, false)).toBe('The swing passes to the other mass and back: after 0.314 s the first is still and the second swings the full 10 mm.');
    expect(view.handOverSentence(10, true)).toBe('With a weak middle spring the hand-over takes ten times as long, 3.14 s.');
    expect(view.WEAK_AXIS_S).toBeCloseTo(6.28318530717959, 9);
    expect(view.intervals(view.pulled(10, true), view.WEAK_AXIS_S)).toBe(4200);
    expect(view.released(0.3, false)).toBe(false);
    expect(view.released(0.32, false)).toBe(true);
  });
  it('gives the shares, the product form and the values of the table', () => {
    expect(view.sharesSentence(10)).toBe('The motion is a mix of the two ways, with shares 5.00 mm and 5.00 mm.');
    expect(view.productForm(10)).toBe('x₁ = 10 cos 5t cos 25t mm');
    expect(view.valueRows(10).map((r) => [r.t, view.fixed(r.x1Mm, 2), view.fixed(r.x2Mm, 2)])).toEqual([[0.05, '3.06', '2.35'], [0.1, '−7.03', '2.87'], [0.2, '1.53', '−8.07'], [0.5, '−7.99', '−0.40']]);
  });
});

describe('Activity 3', () => {
  it('finds the setting that holds the machine still and says it', () => {
    expect(view.TUNED_SPRING).toBe(1600);
    expect(view.springSentence(1600)).toBe('With the 1600 N/m spring the machine stands still, and the small mass swings 25.0 mm instead.');
    expect([1000, 1400, 1800].map(view.springSentence)).toEqual(['The machine still swings 15.0 mm.', 'The machine still swings 3.57 mm.', 'The machine still swings 2.78 mm.']);
    expect(view.SPRINGS.map((k) => view.curvePoint(k).direction)).toEqual([...Array(6).fill('in step'), '', ...Array(6).fill('opposite')]);
    expect(view.SPRINGS.every((k) => view.curvePoint(k).swingMm <= view.CURVE_SCALE_MM)).toBe(true);
    expect(view.absorberExplored([1000, 1600])).toBe(false);
    expect(view.absorberExplored([1000, 1600, 2200])).toBe(true);
  });
  it('has the further remarks', () => {
    expect(view.moreAbsorber()).toEqual([
      'The small mass swings 25.0 mm at every setting here, because the machine is at its own resonance.',
      'With the 1600 N/m spring the two new resonances are at 153 and 238 rev/min (16.0 and 25.0 rad/s).',
      'Without the absorber the machine has no steady swing at this speed.',
      'At 19 and 21 rad/s the tuned machine swings 2.85 and 2.44 mm, against 51.3 and 48.8 mm without the absorber.',
      'Started from rest with the 1600 N/m spring and no damping, the machine is not still: in the first ten forcing periods it swings up to 11.2 mm. Only the steady part is still.',
    ]);
  });
});

describe('the values under the drawings', () => {
  it('lists the two parts and both masses at every fiftieth sample, and the parts add up to the motion', () => {
    const pull = view.trace(view.pulled(10)), parts = view.partRows(pull), both = view.bothRows(pull);
    expect(parts).toHaveLength(Math.ceil(pull.length / view.TABLE_EVERY));
    expect([parts[0], both[0]]).toEqual([['0.000', '10.00', '5.00', '5.00'], ['0.000', '10.00', '0.00']]);
    pull.filter((_, i) => i % view.TABLE_EVERY === 0).forEach((q) => expect(q.modeParts![0][0] + q.modeParts![1][0]).toBeCloseTo(q.x1, 12));
  });
  it('gives the tuned machine’s swing every 2 rad/s, with no value at a new resonance and none at the running speed', () => {
    const rows = view.responseRows(), at = (w: string) => rows.find((row) => row[0] === w)![1];
    expect([rows.length, rows[0]![0], rows.at(-1)![0]]).toEqual([12, '10', '32']);
    expect([at('16'), at('20')]).toEqual(['no steady value', '0']);
  });
  it('words the product form of the weak pair from the model too', () => expect(view.productForm(8, true)).toBe('x₁ = 8 cos 0.5t cos 20.5t mm'));
});

