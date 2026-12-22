// @vitest-environment jsdom
// The labels of the drawings on a phone and on a wide stage: every one inside the stage, and none on top of another.
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MeshRig } from '../Rig';
import { START, boxOf, contactOf, drawAngles, inputOf, instantOf, layout, pointsMm } from '../view';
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
