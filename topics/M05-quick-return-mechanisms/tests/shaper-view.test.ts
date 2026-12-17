import { describe, expect, it } from 'vitest';
import { RAM_LINE, VIEW, WINDOW, pivotHeight, project, shaperLabels, verticalFov } from '../shaperView';
import { parts } from '../parts';
import type { CaseValues } from '../plantStore';
import { START_CASE } from '../plantStore';
import { WHEEL } from '../geometry';

const cases: CaseValues[] = [];
for (const r of parts.find(p => p.id === 'crank')!.choices) for (const L of parts.find(p => p.id === 'lever')!.choices)
  for (const d of parts.find(p => p.id === 'frame')!.choices) for (const rod of parts.find(p => p.id === 'rod')!.choices) cases.push({ r: r.value, L: L.value, d: d.value, rod: rod.value });

describe('shaper station view', () => {
  it('the camera target lands in the middle of the stage, at any stage shape', () => {
    const c = Math.cos(-VIEW.yaw), s = Math.sin(-VIEW.yaw), [x, y, z] = VIEW.target; // the machine-frame point that the yaw carries onto the target
    for (const aspect of [1.6, 1.2, 0.9]) {
      const p = project([x * c + z * s, y, -x * s + z * c], aspect);
      expect(p.x).toBeCloseTo(0.5, 6); expect(p.y).toBeCloseTo(0.5, 6);
    }
  });
  it('the width of the view is fixed: a point keeps its horizontal place when the stage gets taller', () => {
    expect(project([3, 4, 0], 1.6).x).toBeCloseTo(project([3, 4, 0], 1.2).x, 9);
    expect(verticalFov(1.2)).toBeGreaterThan(verticalFov(1.6));
  });
  it('every anchor stands inside the stage, and every chip is near enough that the overlay clamp only nudges it', () => {
    for (const aspect of [1.6, 1.2]) for (const l of shaperLabels) {
      const at = project(l.anchor(START_CASE), aspect), chip = project(l.chip, aspect);
      expect(at.x, l.id).toBeGreaterThan(0.02); expect(at.x, l.id).toBeLessThan(0.98);
      expect(at.y, l.id + ' ' + aspect).toBeGreaterThan(0.02); expect(at.y, l.id).toBeLessThan(0.98);
      // PlantOverlay keeps a chip fully on the stage (x by half its width, y within 0.14..0.94), so a chip anchor may sit just outside the edge
      expect(chip.x, l.id).toBeGreaterThan(-0.1); expect(chip.x, l.id).toBeLessThan(1.1);
      expect(chip.y, l.id + ' ' + aspect).toBeGreaterThan(0.05); expect(chip.y, l.id).toBeLessThan(1);
    }
  });
  it('there is a label for each of the six selectable parts', () => {
    expect(shaperLabels.map(l => l.id).sort()).toEqual(parts.map(p => p.id).sort());
  });
  it('the ram stays on one line while the lever length changes, and the pivot moves instead (display placement only)', () => {
    for (const L of [150, 180, 210]) expect(pivotHeight(L) + L / 100).toBeCloseTo(RAM_LINE, 9);
  });
  it('the moving drive fits the window of the baked casting for all 81 cases', () => {
    expect(cases.length).toBe(81);
    for (const c of cases) {
      const oy = pivotHeight(c.L), cy = oy + c.d / 100;
      expect(cy + WHEEL.radius, JSON.stringify(c)).toBeLessThanOrEqual(WINDOW.top);
      expect(cy - WHEEL.radius).toBeGreaterThanOrEqual(WINDOW.bottom);
      expect(oy - 0.55).toBeGreaterThanOrEqual(WINDOW.bottom - 0.01); // the pivot boss
      expect(WHEEL.radius).toBeLessThan((WINDOW.right - WINDOW.left) / 2 + 0.01); // the wheel fits across the window
    }
  });
});
