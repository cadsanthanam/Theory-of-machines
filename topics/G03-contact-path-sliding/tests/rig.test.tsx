// @vitest-environment jsdom
// The labels of the drawings on a phone and on a wide stage: every one inside the stage, and none on top of another.
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MeshRig, PairStrip } from '../Rig';
import { START, boxOf, contactOf, drawAngles, fullOf, inputOf, instantOf, layout, pointsMm, stripOf } from '../view';
import type { Settings, Zoom } from '../view';

afterEach(cleanup);
const PAIRS: Settings[] = [[18, 45], [12, 120], [60, 12], [12, 12], [60, 120], [12, 30], [40, 80]].flatMap(([z1, z2]) => [14.5, 20, 25].flatMap((phiDeg) => [0.5, 1, 1.2].flatMap((addendum) => [750, -750].map((rpm) => ({ ...START, z1: z1!, z2: z2!, phiDeg, addendum, rpm })))));
// 270 px: a figure in a panel at 320 px. 296 px: the Experiment at 320 px.
describe('labels of the mesh drawing', () => {
  for (const zoom of ['close', 'whole'] as Zoom[]) for (const px of [270, 296, 860]) it(`${zoom}, ${px} px`, () => {
    for (const s of PAIRS) {
      const i = inputOf(s), d = contactOf(s), l = layout(i, d), box = boxOf(l, zoom), u = box.width / px, q = instantOf(i, d.validTurnInterval_rad[0]);
      const { container } = render(<svg><MeshRig at={l} box={box} u={u} angles={drawAngles(s.z1, s.z2, d.drivingSense, q)} contactsMm={pointsMm(q)} tip /></svg>);
      const all = [...container.querySelectorAll('text')].map((t) => { const n = (k: string) => Number(t.getAttribute(k)), size = n('font-size') / u, w = (t.textContent!.length * 7.2 * size) / 13, x = (n('x') - box.x) / u, y = (n('y') - box.y) / u, a = t.getAttribute('text-anchor'), x0 = a === 'middle' ? x - w / 2 : a === 'end' ? x - w : x; return { name: t.textContent!, x0, x1: x0 + w, y0: y - 0.75 * size, y1: y + 0.22 * size }; });
      cleanup();
      const tag = JSON.stringify([s.z1, s.z2, s.phiDeg, s.addendum, s.rpm]);
      expect(all.map((b) => b.name)).toEqual(expect.arrayContaining(['Driver', 'Driven', 'P']));
      for (const b of all) { expect(b.x0, tag + b.name).toBeGreaterThanOrEqual(0); expect(b.x1, tag + b.name).toBeLessThanOrEqual(px); expect(b.y0, tag + b.name).toBeGreaterThanOrEqual(0); expect(b.y1, tag + b.name).toBeLessThanOrEqual(box.height / u); }
      all.forEach((a, k) => all.slice(k + 1).forEach((b) => expect(a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1, `${tag} ${a.name} on ${b.name}`).toBe(false)));
    }
  });
});

describe('what the close view names', () => {
  const draw = (z1: number, z2: number) => {
    const s: Settings = { ...START, z1, z2, phiDeg: 14.5 }, i = inputOf(s), d = contactOf(s), l = layout(i, d), box = boxOf(l, 'close'), q = instantOf(i, d.validTurnInterval_rad[0]);
    const { container } = render(<svg><MeshRig at={l} box={box} u={box.width / 860} angles={drawAngles(z1, z2, d.drivingSense, q)} contactsMm={pointsMm(q)} tip /></svg>);
    return { names: [...container.querySelectorAll('text')].map((t) => t.textContent), way: container.querySelector('[data-testid=g03-way]'), order: container.innerHTML };
  };
  it('two small gears: N1, N2 and both gears are named, with the small arrows of the close view', () => { const { names, way } = draw(12, 12); expect(names).toEqual(expect.arrayContaining(['N1', 'N2', 'Driver', 'Driven'])); expect(way).not.toBeNull(); });
  it('where the contact is cut at N1 or N2 no first or last contact is named there', () => { expect(draw(12, 12).names).not.toEqual(expect.arrayContaining(['first contact'])); expect(draw(12, 12).names).not.toContain('last contact'); expect(draw(12, 30).names).not.toContain('first contact'); expect(draw(12, 30).names).toContain('last contact'); expect(draw(60, 120).names).toEqual(expect.arrayContaining(['first contact', 'last contact'])); });
  it('the ring of the followed pair is drawn after the point N1, so N1 does not hide it', () => { const { order } = draw(12, 30); expect(order.indexOf('g03-followed')).toBeGreaterThan(order.indexOf('>N1<')); });
  it('the cursor of the strip never covers a count', () => { const { container } = render(<PairStrip strip={stripOf(fullOf(contactOf({ ...START, z1: 60, z2: 120, phiDeg: 14.5 }))!)} atDeg={0} label="x" />), html = container.innerHTML; expect(container.querySelectorAll('text')).toHaveLength(8); expect(html.indexOf('data-cursor')).toBeLessThan(html.indexOf('>3</text>')); });
});
