// @vitest-environment jsdom
// The labels of the drawings on a phone and on a wide stage: every one inside the stage, and none on top of another or on the P mark.
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { MeshRig } from '../Rig';
import { figures } from '../Figures';
import { TryBuild } from '../TryBuild';
import { START, boxOf, contactOf, drawAngles, layout, meshOf } from '../view';
import type { Settings, Zoom } from '../view';

afterEach(cleanup);
interface Block { name: string; x0: number; x1: number; y0: number; y1: number }
/** Text boxes in screen pixels from the top left corner. A letter of the 14 px label is at most 7.6 px wide on average. */
function blocks(root: Element, px: number): { all: Block[]; height: number } {
  const [x0, y0, w, h] = root.getAttribute('viewBox')!.split(' ').map(Number) as [number, number, number, number], u = w / px;
  const all = [...root.querySelectorAll('text')].map((t): Block => {
    const n = (k: string) => Number(t.getAttribute(k)), size = n('font-size') / u, wide = (t.textContent!.length * 7.6 * size) / 14, x = (n('x') - x0) / u, y = (n('y') - y0) / u, left = t.getAttribute('text-anchor') === 'middle' ? x - wide / 2 : x;
    return { name: t.textContent!, x0: left, x1: left + wide, y0: y - 0.75 * size, y1: y + 0.22 * size };
  });
  return { all, height: h / u };
}
const inside = ({ all, height }: ReturnType<typeof blocks>, px: number) => { for (const b of all) { expect(b.x0, b.name).toBeGreaterThanOrEqual(0); expect(b.x1, b.name).toBeLessThanOrEqual(px); expect(b.y0, b.name).toBeGreaterThanOrEqual(0); expect(b.y1, b.name).toBeLessThanOrEqual(height); } };
const apart = (all: Block[]) => all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1, `${a.name} on ${b.name}`).toBe(false)));
const PAIRS: Settings[] = [14.5, 20, 25].flatMap((phiDeg) => [[18, 45], [45, 18], [12, 12], [12, 120], [60, 12], [60, 120], [20, 24]].flatMap(([z1, z2]) => [0, 0.5, 1].map((k) => ({ ...START, phiDeg, z1: z1!, z2: z2!, extraMm: 4 * k }))));

describe('labels of the pair', () => {
  // 270 px: a figure in a panel at 320 px. 296 px: the Experiment at 320 px.
  for (const px of [270, 296, 560, 860]) for (const zoom of ['close', 'whole'] as Zoom[]) it(`${px} px, ${zoom} view`, () => {
    for (const s of PAIRS) {
      const d = meshOf(s), at = layout(s, d), box = boxOf(s, at, zoom), u = box.width / px, q = contactOf(s, 0);
      const { container } = render(<svg viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`}><MeshRig at={at} box={box} u={u} angles={drawAngles(s, d, q)} contactMm={[1000 * q.contactPoint_m[0], 0]} /></svg>);
      const found = blocks(container.querySelector('svg')!, px), names = found.all.map((b) => b.name), what = JSON.stringify(s);
      inside(found, px); apart(found.all);
      for (const n of ['Driver', 'Driven', 'P', ...(zoom === 'close' ? ['first contact', 'last contact'] : [])]) expect(names, `${what} ${n}`).toContain(n);
      if (zoom === 'close') for (const [n, p] of [['N1', at.line.n1Mm], ['N2', at.line.n2Mm]] as const) if (Math.abs(p[1]) < box.height / 2 - 14 * u && Math.abs(p[0] - box.x - box.width / 2) < box.width / 2 - 12 * u) expect(names, `${what} ${n}`).toContain(n);
      cleanup();
    }
  });
});

describe('labels of the other drawings', () => {
  // The stages take 700 px in jsdom, so a label of fixed size is moved to the size it has on a phone.
  const phone = (svg: Element, px: number) => { const { all, height } = blocks(svg, 700), k = px / 700; return { height: height * k, all: all.map((b) => { const w = b.x1 - b.x0, tall = b.y1 - b.y0; return { ...b, w, tall }; }) }; };
  it('the scale bar and the degrees of the construction', () => {
    const { container } = render(<TryBuild />), svg = container.querySelector('[data-testid=g02-build-stage]')!, bar = [...svg.querySelectorAll('text')].find((t) => t.textContent === '20 mm')!;
    // On a 296 px stage the 110 mm wide view has 2.69 px in a millimetre, and the text is about 40 px long.
    expect((100 - Number(bar.getAttribute('x'))) * 2.69).toBeGreaterThan(40);
    expect(blocks(svg, 700).all.filter((b) => b.name.endsWith('°'))).toHaveLength(6);
  });
  it('the line numbers of the lettered drawing are inside it on a phone', () => {
    const { container } = render(<>{figures.letters}</>), svg = container.querySelector('svg')!, { all, height } = phone(svg, 270);
    for (const n of ['1', '2', '3', 'A', 'B', 'C', 'D']) expect(all.map((b) => b.name)).toContain(n);
    // The end of lines 2 and 3 is fixed in the drawing; the base line of the number is a fixed number of pixels from it.
    const line = [...svg.querySelectorAll('line')].map((l) => Number(l.getAttribute('y2'))), top = Math.min(...line), [, y0, w] = svg.getAttribute('viewBox')!.split(' ').map(Number) as [number, number, number], u = w / 700;
    for (const t of [...svg.querySelectorAll('text')].filter((x) => x.textContent === '2' || x.textContent === '3')) { const down = (Number(t.getAttribute('y')) - top) / u, end = ((top - y0) / w) * 270; expect(end + down - 11).toBeGreaterThan(0); }
    expect(height).toBeGreaterThan(0);
  });
});
