// @vitest-environment jsdom
// The labels of the drawing on a phone and on a wide stage: every one inside the stage, and none on top of another or on the P mark.
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { NONE, Rig, boxOf } from '../Rig';
import { START, drawAngles, layout, nextFrame, pairOf } from '../view';
import type { Settings } from '../view';

afterEach(cleanup);
interface Box { name: string; x0: number; x1: number; y0: number; y1: number }
/** Text boxes in screen pixels from the top left corner of the stage. A letter of the bold 13 px label is at most 7.4 px wide on average. */
function boxes(s: Settings, px: number, frame: number, second: boolean, scaleBar: boolean): { all: Box[]; height: number } {
  const at = layout(s, pairOf(s)), u = frame / px, box = boxOf(at, frame), ring = s.mesh === 'internal';
  const names = [[`Driver, ${s.z1}`], [`${ring ? 'Ring' : 'Driven'}, ${s.z2}`]].map((l) => (second ? [...l, '0.10 turns'] : l)) as unknown as readonly [readonly string[], readonly string[]];
  const { container } = render(<svg><Rig at={at} width={frame} u={u} show={{ ...NONE, pitchCircles: true, pitchPoint: true }} angles={drawAngles(s, 0, 0)} names={names} distance="126.00 mm" scaleBar={scaleBar} /></svg>);
  const all = [...container.querySelectorAll('text')].filter((t) => t.textContent !== 'P').map((t): Box => {
    const n = (k: string) => Number(t.getAttribute(k)), size = n('font-size') / u, w = (t.textContent!.length * 7.2 * size) / 13, x = (n('x') - box.x) / u, y = (n('y') - box.y) / u, left = t.getAttribute('text-anchor') === 'middle' ? x - w / 2 : x;
    return { name: t.textContent!, x0: left, x1: left + w, y0: y - 0.75 * size, y1: y + 0.22 * size };
  });
  const p = [...container.querySelectorAll('[data-pitch-point] circle')][1]!, r = 9, cx = (Number(p.getAttribute('cx')) - box.x) / u, cy = (Number(p.getAttribute('cy')) - box.y) / u;
  cleanup();
  return { all: [...all, { name: 'P mark', x0: cx - r, x1: cx + r, y0: cy - r, y1: cy + r }], height: box.height / u };
}
const PAIRS: Settings[] = (['external', 'internal'] as const).flatMap((mesh) => [[18, 45], [24, 84], [12, 120], [60, 12], [12, 12], [60, 120], [60, 61], [12, 13], [40, 40]].filter(([a, b]) => mesh === 'external' || b! > a!).map(([z1, z2]) => ({ ...START, mesh, z1: z1!, z2: z2! })));

describe('labels of the drawing', () => {
  // 270 px: a figure in a panel at 320 px. 296 px: the Experiment at 320 px. The frame runs from the tightest allowed to the one after a rescale.
  for (const [px, second, scaleBar] of [[270, false, false], [296, false, true], [860, true, true]] as const) it.each(PAIRS.map((s) => [`${s.mesh} ${s.z1}:${s.z2}`, s] as const))(`stage ${px} px, %s`, (_, s) => {
    const need = layout(s, pairOf(s)).needMm;
    for (const frame of [need, need * 1.04, nextFrame(0, need)]) {
      const { all, height } = boxes(s, px, frame, second, scaleBar);
      expect(all).toHaveLength((second ? 4 : 2) + (scaleBar ? 1 : 0) + 2);
      for (const b of all) { expect(b.x0, b.name).toBeGreaterThanOrEqual(0); expect(b.x1, b.name).toBeLessThanOrEqual(px); expect(b.y0, b.name).toBeGreaterThanOrEqual(0); expect(b.y1, b.name).toBeLessThanOrEqual(height); }
      all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1, `${a.name} on ${b.name}`).toBe(false)));
    }
  });
});
