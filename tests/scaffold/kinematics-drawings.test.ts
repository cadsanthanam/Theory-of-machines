import { expect, it, describe } from 'vitest';
import { gradeVector, limits, vertices } from '../../src/shared/learning/drawing';
import { polar, rad, norm } from '../../src/shared/plant/bench/spec';
import * as k1 from '../../topics/K01-relative-velocity-four-bar/content';
import * as k2 from '../../topics/K02-slider-crank-velocity/content';
import * as k3 from '../../topics/K03-compound-linkage-velocity/content';
import * as k4 from '../../topics/K04-instantaneous-centres/content';
import * as k5 from '../../topics/K05-four-bar-acceleration/content';
import * as k6 from '../../topics/K06-slider-crank-acceleration/content';
import * as k7 from '../../topics/K07-coriolis-acceleration/content';
describe('Diagram scales, directions and problem identity', () => {
  it('uses the shortest angle, 2 degrees and 3 percent of the longest vector, never screen units', () => {
    expect(gradeVector(polar(1, 359 * rad), polar(1, rad), 5).pass).toBe(true);
    expect(gradeVector(polar(1, 357 * rad), polar(1, rad), 5).pass).toBe(false);
    expect(gradeVector([1.15, 0], [1, 0], 5).pass).toBe(true);
    expect(gradeVector([1.16, 0], [1, 0], 5).pass).toBe(false);
    expect(gradeVector([0, 0], [0.1, 0], 5).pass).toBe(false);
  });
  for (const [n, topic] of [k1, k2, k3, k4, k5, k6, k7].entries())
    it('all worked and practice cases and diagram items have a finite drawing in K0' + (n + 1), () => {
      expect(topic.solved.filter((p) => p.diagram)).toHaveLength(4);
      const drawings = topic.items.filter((p) => p.diagram);
      expect(drawings.length).toBe([4, 4, 2, 3, 2, 2, 2][n]);
      for (const p of [...topic.solved, ...drawings]) {
        const d = p.diagram!,
          { longest, radius } = limits(d);
        expect(longest).toBeGreaterThan(0);
        for (const v of vertices(
          d,
          d.steps.map((s) => s.value),
        )) {
          expect(norm(v.end)).toBeLessThanOrEqual(radius);
          expect(gradeVector(v.value, v.value, longest).pass).toBe(true);
        }
      }
    });
});
