// D04 view: what the Experiment prints. Printed numbers are compared with draft/fixtures.json (written without the model); the rest
// checks the sentences of the three activities and the table under the plot.
import { describe, expect, it } from 'vitest';
import * as view from '../view';

describe('Activity 1', () => {
  it('says what a second cylinder does', () => {
    expect(view.addSentence()).toBe('The work per cycle is now 1500 J and the mean torque 119.4 N·m. The swing of energy is 679.5 J, less than the 870.9 J of one cylinder. One cylinder doing the same 1500 J would swing by 1742 J, 2.563 times as much.');
    expect(view.partsSentence(view.runOf(view.params(2)), 90)).toBe('At 90°: −19.10 and +668.5 N·m, sum 649.4 N·m.');
    expect(view.secondAdded(1)).toBe(false);
    expect(view.secondAdded(2)).toBe(true);
  });
});

describe('Activity 2', () => {
  it('counts up the cylinders', () => {
    expect(view.countSentence()).toBe('Three cylinders swing by 430.0 J, four by 187.5 J and six by 75.50 J. Against one cylinder doing the same work that is 6.075, 18.58 and 69.21 times smaller. With four the torque never falls below zero; with six it stays between 261.0 and 534.8 N·m.');
    expect(view.sameOrderSentence()).toBe('Firing orders 1-3-4-2 and 1-2-4-3 give the same curve.');
    expect(view.countsTried([3, 4])).toBe(false);
    expect(view.countsTried([6, 3, 4])).toBe(true);
  });
  it('shows a curve that even spacing does not help, and one it flattens completely', () => {
    expect(view.ratioText(view.otherCurve(2))).toBe('1.000');
    const three = view.otherCurve(3);
    expect(view.ratioText(three)).toBe('Not defined: the combined torque does not fluctuate.');
    expect(view.stateSentences(three)).toContain('The cylinders cancel each other\'s rise and fall exactly.');
  });
});

describe('Activity 3', () => {
  it('says what bad spacing costs', () => {
    expect(view.spacingSentence(180)).toBe('The swing is now 1119 J, more than one cylinder alone (870.9 J), although the work has doubled. Both working strokes come in the second turn, and the first turn has none.');
    // Two cylinders 180° apart are spaced as for a 360° cycle, and the model says so.
    expect(view.stateSentences(view.spaced(180))).toEqual(['These delays are spaced for a 360° cycle. On a 720° cycle they leave a long stretch without a working stroke.']);
    expect(view.stateSentences(view.spaced(90))).toEqual(['These cylinders do not fire at equal intervals. Look at the gaps between working strokes.']);
    expect(view.stateSentences(view.spaced(0))).toContain('The cylinders that fire together act on the shaft like one larger cylinder.');
    expect(view.stateSentences(view.runOf(view.params(4, view.delayed(0, 90, 180, 270))))).toEqual(['These delays are spaced for a 360° cycle. On a 720° cycle they leave a long stretch without a working stroke.']);
    expect(view.stateSentences(view.spaced(360))).toEqual([]);
  });
});

describe('the table and the plot', () => {
  it('gives the fluctuation of energy from the table’s highest and lowest stored energy', () => {
    for (const n of [1, 2, 3, 6]) {
      const run = view.runOf(view.params(n)), rows = view.table(run), energies = rows.map((r) => r.energyJ);
      expect(Math.max(...energies) - Math.min(...energies)).toBeCloseTo(view.swing(run), 6);
      expect(rows.every((r) => r.partsNm.length === n)).toBe(true);
      expect(rows.map((r) => r.deg)).toEqual([...rows.map((r) => r.deg)].sort((a, b) => a - b));
    }
  });
  it('draws one whole cycle and describes it', () => {
    expect(view.curve(view.otherCurve(2), 90).map((p) => p.deg)).toEqual([0, 90, 180, 270, 360]);
    expect(view.description(view.spaced(180))).toBe('Torque on the shaft over one cycle of 720°, with 2 cylinders at delays 0°, 180°. Mean torque 119.4 N·m; fluctuation of energy 1119 J.');
  });
});
