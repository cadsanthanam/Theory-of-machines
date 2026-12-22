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
    it('all worked and practice cases and diagram items have a finite drawing in K0' + (n + 1) + ', and every step drawn 5 degrees off is refused', () => {
      expect(topic.solved.filter((p) => p.diagram)).toHaveLength([4, 5].includes(n) ? 5 : 4);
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
          expect([...v.value, ...v.end].every(Number.isFinite), p.id).toBe(true);
          expect(norm(v.end)).toBeLessThanOrEqual(radius);
          if (norm(v.value) >= 1e-9) {
            const turned = polar(norm(v.value), Math.atan2(v.value[1], v.value[0]) + 5 * rad);
            expect(gradeVector(turned, v.value, longest).pass, p.id).toBe(false);
          }
        }
      }
    });
});

// The drawing and the numeric form are two ways to investigate the same problem. This is a consistency check, not an
// independent one: the board and the numeric marking key both come from the topic's content.ts (and so from its model).
// The numeric keys are compared with the independent reference values in each topic's tests/content.test.ts.
// Items whose required result is one component, not the final endpoint, compare that component.
it('the drawing board and the numeric marking key agree on all 49 Chapter 2 boards (consistency of one content source)', () => {
  let count = 0;
  for (const topic of [k1, k2, k3, k4, k5, k6, k7]) {
    for (const problem of [...topic.solved, ...topic.items]) {
      const d = problem.diagram;
      if (!d) continue;
      const check = (id: string, value: number) => {
        const field = problem.fields.find((f) => f.id === id);
        if (field?.kind !== 'number') throw new Error(problem.id + ' missing numeric field ' + id);
        expect(value, problem.id + ' ' + id).toBeCloseTo(field.expected, 9);
      };
      const path = vertices(
        d,
        d.steps.map((s) => s.value),
      );
      const last = path.at(-1)!.end;
      const id = problem.id;
      switch (id.slice(0, 3)) {
        case 'K01':
          check(id === 'K01-T8' ? 'vM' : 'vB', norm(last));
          break;
        case 'K02':
          check('piston', norm(last));
          break;
        case 'K03':
          check('along', norm(path[0]!.value));
          check('across', norm(path[1]!.value));
          check('pin', norm(path[1]!.end));
          break;
        case 'K04':
          if (id === 'K04-W1' || id === 'K04-T2') {
            check(id === 'K04-W1' ? 'x13' : 'x', last[0]);
            check(id === 'K04-W1' ? 'y13' : 'y', last[1]);
          } else if (id === 'K04-P2') check('top', norm(last));
          else if (id.startsWith('K04-T')) check('x', last[0]);
          else check('d12', norm(last));
          break;
        case 'K05':
        case 'K06':
          check('aB', norm(last));
          break;
        case 'K07':
          check('cor', norm(path[1]!.value));
          break;
        default:
          throw new Error('Missing diagram check for ' + id);
      }
      count++;
    }
  }
  expect(count).toBe(49);
});
