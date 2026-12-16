import { describe, expect, it } from 'vitest';
import { adoptFromExperiment, createPlantStore, chooseValue, HISTORY_LIMIT, resetStation, selectPart, startSnapshot, undoChange } from '../plantStore';
import { hiddenByCover, partIds, partLook, parts } from '../parts';

const fresh = () => createPlantStore(startSnapshot);

describe('M05 part registry', () => {
  it('has unique ids and every part names itself and its role in one line', () => {
    expect(new Set(partIds).size).toBe(partIds.length);
    for (const p of parts) { expect(p.name.length).toBeGreaterThan(0); expect(p.role).not.toContain('\n'); }
  });
  it('offers at most three choices per part (X1); crank, lever, rod and frame each own one model parameter', () => {
    for (const p of parts) expect(p.choices.length).toBeLessThanOrEqual(3);
    expect(parts.filter(p => p.choices.length).map(p => [p.id, p.param])).toEqual([['crank', 'r'], ['lever', 'L'], ['rod', 'rod'], ['frame', 'd']]);
  });
  it('every part with choices offers its start value, labelled as the start', () => {
    for (const p of parts.filter(q => q.param)) {
      const start = p.choices.find(c => c.value === startSnapshot[p.param!]);
      expect(start?.label, p.id).toMatch(/\(start\)/);
    }
  });
  it('a part with no choice says where to go instead', () => {
    for (const p of parts.filter(q => !q.choices.length)) expect(p.hint, p.id).toBeTruthy();
  });
});

describe('part look (display only)', () => {
  it('nothing selected: all parts full, cover fades only under X-ray', () => {
    expect(partLook('rod', null, null, false).opacity).toBe(1);
    expect(partLook('cover', null, null, false).opacity).toBe(1);
    expect(partLook('cover', null, null, true).opacity).toBe(0.12);
  });
  it('a selection highlights its part and fades the others, never the cover below its X-ray value', () => {
    expect(partLook('crank', 'crank', null, true)).toEqual({ opacity: 1, emphasis: 'selected' });
    expect(partLook('rod', 'crank', null, true).opacity).toBe(0.4);
    expect(partLook('cover', 'crank', null, true).opacity).toBe(0.12);
  });
  it('hover shows an emphasis without selecting', () => {
    expect(partLook('ram', null, 'ram', false).emphasis).toBe('hover');
  });
});

describe('M05 plant session actions', () => {
  it('a choice restarts at angle 0 and Undo restores the value', () => {
    const s = fresh(); s.set({ theta: 1.2 });
    chooseValue(s, 'r', 120);
    expect(s.get()).toMatchObject({ r: 120, theta: 0, last: 'r', history: [{ key: 'r', value: 100 }] });
    expect(undoChange(s)).toEqual({ key: 'r', value: 100 });
    expect(s.get()).toMatchObject({ r: 100, history: [], last: null });
  });
  it('Undo works across parameters, newest first, and restores what was last changed', () => {
    const s = fresh();
    chooseValue(s, 'L', 210); chooseValue(s, 'd', 240); chooseValue(s, 'rod', 310);
    expect(s.get()).toMatchObject({ L: 210, d: 240, rod: 310, last: 'rod' });
    undoChange(s);
    expect(s.get()).toMatchObject({ L: 210, d: 240, rod: 270, last: 'd' });
    undoChange(s); undoChange(s);
    expect(s.get()).toMatchObject({ L: 180, d: 200, rod: 270, last: null });
  });
  it('choosing the current value changes nothing and adds no history', () => {
    const s = fresh(); chooseValue(s, 'L', 180);
    expect(s.get().history).toEqual([]);
    expect(s.get().last).toBeNull();
  });
  it('Undo with nothing to undo returns null', () => { expect(undoChange(fresh())).toBeNull(); });
  it('history is bounded', () => {
    const s = fresh();
    for (let i = 0; i < 12; i++) chooseValue(s, 'r', i % 2 ? 80 : 120);
    expect(s.get().history.length).toBe(HISTORY_LIMIT);
  });
  it('selecting a part behind the cover turns X-ray on; others leave it alone', () => {
    const s = fresh();
    selectPart(s, 'ram', hiddenByCover);
    expect(s.get()).toMatchObject({ selected: 'ram', xray: false });
    selectPart(s, 'crank', hiddenByCover);
    expect(s.get()).toMatchObject({ selected: 'crank', xray: true });
    selectPart(s, null, hiddenByCover);
    expect(s.get()).toMatchObject({ selected: null, xray: true });
  });
  it('Reset station restores the start case and clears selection, X-ray and history', () => {
    const s = fresh(); chooseValue(s, 'r', 80); chooseValue(s, 'd', 160); selectPart(s, 'lever', hiddenByCover); s.set({ theta: 2 });
    resetStation(s);
    expect(s.get()).toEqual(startSnapshot);
  });
  it('a radius chosen in the 2D Experiment starts a new case: stale Undo history is dropped (Codex review of PR 23)', () => {
    const s = fresh(); chooseValue(s, 'rod', 310); chooseValue(s, 'r', 120); // Plant visit: rod 270 -> 310, crank 100 -> 120
    adoptFromExperiment(s, 80, 0.5);        // 2D Experiment: radius 80
    expect(s.get()).toMatchObject({ r: 80, theta: 0.5, history: [], last: 'r' });
    expect(undoChange(s)).toBeNull();       // Undo must not jump back to 100
  });
  it('a radius chosen in the 2D Experiment becomes the last change, so the outcome explains the crank and not an earlier rod change (Codex review of PR 28)', () => {
    const s = fresh(); chooseValue(s, 'rod', 310);
    expect(s.get().last).toBe('rod');
    adoptFromExperiment(s, 80, 0);
    expect(s.get().last).toBe('r');
  });
  it('the 2D Experiment moving only the angle keeps the Plant visit history', () => {
    const s = fresh(); chooseValue(s, 'r', 120);
    adoptFromExperiment(s, 120, 1);
    expect(s.get()).toMatchObject({ r: 120, theta: 1, history: [{ key: 'r', value: 100 }] });
  });
});
