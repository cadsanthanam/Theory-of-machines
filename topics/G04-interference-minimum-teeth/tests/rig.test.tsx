// @vitest-environment jsdom
// The labels of the drawings on a phone and on a wide stage: every one inside the stage, and none on top of another.
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MeshRig } from '../Rig';
import { START, boxOf, layout, rackLayout } from '../view';
import type { Layout, Zoom } from '../view';

afterEach(cleanup);
const PAIRS = [[18, 45], [12, 30], [12, 12], [60, 12], [12, 150], [150, 150], [8, 8], [20, 24]].flatMap(([z1, z2]) => [14.5, 20, 25].flatMap((phiDeg) => [0.5, 1, 1.2].flatMap((k) => ([1, 2] as const).map((shown) => ({ what: JSON.stringify([z1, z2, phiDeg, k, shown]), at: layout({ ...START, z1: z1!, z2: z2!, phiDeg, k1: k, k2: k }, shown) })))));
const RACKS = [8, 14, 18, 40].flatMap((z) => [14.5, 20, 25].flatMap((phiDeg) => [0.5, 1, 1.2].map((k) => ({ what: JSON.stringify(['rack', z, phiDeg, k]), at: rackLayout(4, z, phiDeg, k) }))));
/** Text boxes in screen pixels from the top left corner. A letter of the 14 px label is at most 7.6 px wide on average. */
function labels(at: Layout, zoom: Zoom, px: number) {
  const box = boxOf(at, zoom), u = box.width / px, { container } = render(<svg><MeshRig at={at} box={box} u={u} /></svg>);
  const all = [...container.querySelectorAll('text')].map((t) => { const n = (k: string) => Number(t.getAttribute(k)), size = n('font-size') / u, w = (t.textContent!.length * 7.6 * size) / 14, x = (n('x') - box.x) / u, y = (n('y') - box.y) / u; return { name: t.textContent!, x0: x - w / 2, x1: x + w / 2, y0: y - 0.75 * size, y1: y + 0.22 * size }; });
  cleanup();
  return { all, height: box.height / u, box, u };
}
// 270 px: a figure in a panel at 320 px. 296 px: the Experiment at 320 px.
describe('labels of the drawings', () => {
  for (const zoom of ['close', 'whole'] as Zoom[]) for (const px of [270, 296, 860]) it(`${zoom}, ${px} px`, () => {
    for (const { what, at } of [...PAIRS, ...RACKS]) {
      const { all, height, box, u } = labels(at, zoom, px), names = all.map((b) => b.name);
      expect(names, what).toEqual(expect.arrayContaining(['P', at.names[0] === 'pinion' ? 'Pinion' : 'Wheel', { wheel: 'Wheel', pinion: 'Pinion', rack: 'Rack' }[at.names[1]]]));
      for (const b of all) { expect(b.x0, what + b.name).toBeGreaterThanOrEqual(0); expect(b.x1, what + b.name).toBeLessThanOrEqual(px); expect(b.y0, what + b.name).toBeGreaterThanOrEqual(0); expect(b.y1, what + b.name).toBeLessThanOrEqual(height); }
      all.forEach((a, k) => all.slice(k + 1).forEach((b) => expect(a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1, `${what} ${a.name} on ${b.name}`).toBe(false)));
      if (zoom === 'close') for (const [n, p] of [['N1', at.n1Mm], ...(at.gear2 ? [['N2', at.n2Mm] as const] : [])] as const) if (Math.abs(p[1]) < box.height / 2 - 14 * u && Math.abs(p[0] - box.x - box.width / 2) < box.width / 2 - 12 * u) expect(names, `${what} ${n}`).toContain(n);
    }
  });
  it('in the close view every tip past its end has its red ring, its point and its words, also for a small pinion with a rack', () => {
    for (const px of [270, 296, 860]) for (const { what, at } of [...PAIRS, ...RACKS]) {
      const box = boxOf(at, 'close'), u = box.width / px, { container } = render(<svg><MeshRig at={at} box={box} u={u} /></svg>), seen = [...container.querySelectorAll('[data-tip]')], said = [...container.querySelectorAll('text')].map((t) => t.textContent);
      for (const t of at.tips) if (t.past) { const mark = seen.find((e) => e.getAttribute('data-tip') === t.of); expect(mark?.querySelectorAll('circle'), `${what} ${px} ${t.of}`).toHaveLength(2); expect(said.some((x) => x === `${t.of} tip, too far` || x === `${t.of} tip`), `${what} ${px} ${t.of}`).toBe(true); if (px === 860) expect(said, what).toContain(`${t.of} tip, too far`); }
      for (const t of at.tips) if (!t.past) expect(said).not.toContain(`${t.of} tip, too far`);
      cleanup();
    }
  });
  it('a tip past the end is marked, and a tip inside is not', () => {
    const marks = (z1: number, z2: number) => { const at = layout({ ...START, z1, z2 }, 2), box = boxOf(at, 'close'), { container } = render(<svg><MeshRig at={at} box={box} u={0.1} /></svg>), of = [...container.querySelectorAll('[data-testid=g04-past]')].map((e) => e.getAttribute('data-of')); cleanup(); return of; };
    expect(marks(18, 45)).toEqual([]); expect(marks(12, 30)).toEqual(['wheel']); expect(marks(60, 12)).toEqual(['wheel']); expect(marks(12, 12).sort()).toEqual(['pinion', 'wheel']);
  });
});
