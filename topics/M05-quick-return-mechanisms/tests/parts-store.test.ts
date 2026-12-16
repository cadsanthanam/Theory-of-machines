import { describe, expect, it } from 'vitest';
import { adoptFromExperiment, createPlantStore, chooseRadius, HISTORY_LIMIT, resetStation, selectPart, startSnapshot, undoRadius } from '../plantStore';
import { hiddenByCover, partById, partIds, partLook, parts } from '../parts';

const fresh = () => createPlantStore(startSnapshot);

describe('M05 part registry', () => {
  it('has unique ids and every part names itself and its role in one line', () => {
    expect(new Set(partIds).size).toBe(partIds.length);
    for (const p of parts) { expect(p.name.length).toBeGreaterThan(0); expect(p.role).not.toContain('\n'); }
  });
  it('offers at most three choices per part (X1) and only the crank owns a parameter in this phase', () => {
    for (const p of parts) expect(p.choices.length).toBeLessThanOrEqual(3);
    expect(parts.filter(p => p.choices.length).map(p => p.id)).toEqual(['crank']);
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
  it('a choice restarts at angle 0 and Undo restores the radius', () => {
    const s = fresh(); s.set({ theta: 1.2 });
    chooseRadius(s, 120);
    expect(s.get()).toMatchObject({ r: 120, theta: 0, history: [100] });
    expect(undoRadius(s)).toBe(100);
    expect(s.get()).toMatchObject({ r: 100, history: [] });
  });
  it('choosing the current value changes nothing and adds no history', () => {
    const s = fresh(); chooseRadius(s, 100);
    expect(s.get().history).toEqual([]);
  });
  it('Undo with nothing to undo returns null', () => { expect(undoRadius(fresh())).toBeNull(); });
  it('history is bounded', () => {
    const s = fresh();
    for (let i = 0; i < 12; i++) chooseRadius(s, i % 2 ? 80 : 120);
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
    const s = fresh(); chooseRadius(s, 80); selectPart(s, 'lever', hiddenByCover); s.set({ theta: 2 });
    resetStation(s);
    expect(s.get()).toEqual(startSnapshot);
  });
  it('the crank choices include the start radius', () => {
    expect(partById('crank').choices.map(c => c.value)).toContain(startSnapshot.r);
  });
  it('a radius chosen in the 2D Experiment starts a new case: stale Undo history is dropped (Codex review of PR 23)', () => {
    const s = fresh(); chooseRadius(s, 120); // Plant visit: 100 -> 120, history [100]
    adoptFromExperiment(s, 80, 0.5);        // 2D Experiment: radius 80
    expect(s.get()).toMatchObject({ r: 80, theta: 0.5, history: [] });
    expect(undoRadius(s)).toBeNull();       // Undo must not jump back to 100
  });
  it('the 2D Experiment moving only the angle keeps the Plant visit history', () => {
    const s = fresh(); chooseRadius(s, 120);
    adoptFromExperiment(s, 120, 1);
    expect(s.get()).toMatchObject({ r: 120, theta: 1, history: [100] });
  });
});
