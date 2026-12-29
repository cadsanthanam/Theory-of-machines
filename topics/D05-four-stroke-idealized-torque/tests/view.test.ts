// D05 view: the sentences of the three activities and the data handed to the drawings. The expected numbers are typed here;
// model.test.ts is where the model is compared with draft/fixtures.json (written without the model).
import { describe, expect, it } from 'vitest';
import * as view from '../view';

const preset = () => view.runOf(view.params());

describe('Activity 1', () => {
  it('says which stroke pays, with the preset’s numbers', () => {
    expect(view.strokeSentence(preset())).toBe('Only the expansion stroke drives the crank: +1050 J. Suction, compression and exhaust take back 30, 220 and 50 J. That leaves 750 J per cycle, so the mean torque is 750 ÷ 4π = 59.68 N·m, less than a tenth of the 668.5 N·m peak.');
    expect(view.strokeRows(preset()).map((r) => [r.fromDeg, r.toDeg, r.drives, view.fig4(r.peakNm)])).toEqual([[0, 180, false, '−19.10'], [180, 360, false, '−140.1'], [360, 540, true, '668.5'], [540, 720, false, '−31.83']]);
  });
  it('reads the cursor', () => {
    expect(view.cursorSentence(preset(), 0)).toBe('At 0°, in suction, the torque on the crank is 0 N·m.');
    expect(view.cursorSentence(preset(), 450)).toBe('At 450°, in expansion, the torque on the crank is 668.5 N·m.');
  });
});

describe('Activity 2', () => {
  it('counts cycles, not turns', () => {
    expect(view.powerSentence(1500)).toBe('At 1500 rev/min the engine makes 750 cycles a minute, 12.5 a second, because each cycle takes two turns. So the power is 750 × 12.5 = 9375 W, not 18750 W. At 3000 rev/min it is 18750 W, with the same work per cycle and the same fluctuation of energy.');
    expect(view.powerSentence(600)).toBe('At 600 rev/min the engine makes 300 cycles a minute, 5 a second, because each cycle takes two turns. So the power is 750 × 5 = 3750 W, not 7500 W.');
    expect(view.powerChoices(preset())).toEqual({ right: 9375, everyTurn: 18750 });
  });
});

describe('Activity 3', () => {
  it('says where the energy is lowest and highest', () => {
    expect(view.energySentence(preset())).toBe('The energy is lowest at 368.0°, just after the working stroke starts, and highest at 532.0°, just before it ends: a swing of 870.9 J, 1.161 times the work per cycle.');
    expect(view.flywheelSentence(preset())).toBe('To keep this engine within 4 % in total at 1500 rev/min the flywheel needs 0.8824 kg·m².');
  });
  it('says what a changed stroke does', () => {
    expect(view.changedSentence(1, -320)).toBe('With compression at −320 J the work is 650 J (8125 W) and the swing grows to 893.8 J.');
    expect(view.changedSentence(2, 1250)).toBe('With expansion at +1250 J the work is 950 J (11875 W) and the swing grows to 1024 J.');
  });
  it('says when the cycle does not pay', () => {
    expect(view.changedSentence(2, 300)).toBe('This cycle gives back exactly the work it takes. It can keep turning only if nothing is connected to it.');
    expect(view.changedSentence(2, 250)).toMatch(/^This cycle takes in more work than it gives out\./);
    expect(view.coefficientText(view.runOf(view.params([-30, -220, 300, -50])))).toBe('Not defined: the work per cycle is zero.');
    const nothing = view.runOf(view.params([0, 0, 0, 0]));
    expect(view.stateSentence(nothing)).toBe('Nothing happens in this cycle.');
    expect(view.flywheelSentence(nothing)).toBe('No flywheel is needed: the stored energy does not change.');
    expect(view.stateSentence(preset())).toBeNull();
  });
});

describe('the shape of the strokes and the worked engines', () => {
  it('compares the real crank with the triangles for the same works', () => {
    expect(view.shapeSentence(view.PRESET_WORKS, 1500)).toBe('With a steady gas load in each stroke, through a crank of 40 mm and a rod of 140 mm, each stroke does the same work as before. The expansion torque is largest at 435.1°: 546.1 N·m, against 668.5 N·m for the triangle. The swing of energy is 869.9 J, against 870.9 J.');
    expect(view.shapeSentence(view.PRESET_WORKS, 1500, false)).not.toContain('swing');
    const idle = view.shapeSentence(view.withStroke(view.PRESET_WORKS, 2, 0), 1500);
    expect(idle).not.toContain('largest');
    expect(idle).toContain('as before. The swing of energy is');
  });
  it('adds the stored energy to the reading at the cursor when asked', () => {
    expect(view.cursorSentence(preset(), 180, true)).toBe('At 180°, in compression, the torque on the crank is 0 N·m. The stored energy there is −217.5 J.');
  });
  it('gives each worked example an engine the model takes, and no other name', () => {
    for (const c of Object.values(view.LAB_CASES)) expect(view.runOf(view.params(c.works, c.rpm, c.shape)).strokes.map((s) => s.workJ)).toEqual(c.works);
    expect(view.LAB_CASES.P007.works).toEqual([-30, -220, 280, -50]);
    expect([view.labCaseOf('P003'), view.labCaseOf('P002'), view.labCaseOf(null)]).toEqual(['P003', null, null]);
  });
});

describe('the drawings', () => {
  it('has a point of torque and energy at every step over two turns', () => {
    const points = view.curve(preset(), 90);
    expect(points.map((p) => p.deg)).toEqual([0, 90, 180, 270, 360, 450, 540, 630, 720]);
    expect(view.fig4(points[5]!.torqueNm)).toBe('668.5');
    expect(points[8]!.energyJ).toBeCloseTo(0, 6);
    expect(view.description(preset())).toContain('expansion 1050 J');
  });
});
