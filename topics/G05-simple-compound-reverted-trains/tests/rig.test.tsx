// G05 drawing: where the turn arrows sit, and where a shaft ends. The markup is read; nothing is solved here.
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Rig } from '../Rig';
import { START, layout, solvedOf, stage, withIdlers } from '../view';
import type { Settings } from '../view';

const draw = (s: Settings, px = 290) => { const at = layout(solvedOf(s)), u = at.needMm / px; return { u, at, html: renderToStaticMarkup(<svg><Rig at={at} width={at.needMm} u={u} senses={at.shaftX.map((_, i) => (i % 2 ? -1 : 1))} /></svg>) }; };
/** The two ends of each turn arrow, and whether it lies above its shaft (screen y negative). */
const arrows = (html: string) => [...html.matchAll(/data-turn="\w+"[^>]*><path d="M(\S+) (\S+)A\S+ \S+ 0 0 [01] (\S+) (\S+)"/g)].map((m) => { const [x1, y1, x2] = m.slice(1).map(Number) as [number, number, number]; return { from: Math.min(x1, x2), to: Math.max(x1, x2), above: y1 < 0 }; });
const shaft = (html: string, k: number) => Number(new RegExp(`data-shaft="${k}"[^>]*y2="([^"]+)"`).exec(html)![1]);

describe('turn arrows', () => {
  it('sit above every shaft when there is room', () => { expect(arrows(draw(START, 600).html).map((a) => a.above)).toEqual([true, true, true]); });
  it('of two small neighbours do not run into each other on a narrow screen', () => {
    const { html } = draw(withIdlers(100, 50, [12, 12], 900)), all = arrows(html); expect(all).toHaveLength(4);
    expect(all[1]!.above).not.toBe(all[2]!.above);
    all.slice(1).forEach((b, i) => { const a = all[i]!; if (a.above === b.above) expect(b.from).toBeGreaterThan(a.to); });
  });
  it('of the last shaft of a reverted train lies below, because that of shaft 1 is above', () => { const all = arrows(draw({ rpm: 900, reverted: true, stages: [stage(30, 75, 2.5), stage(21, 84, 2.5)] }).html); expect([all[0]!.above, all[2]!.above]).toEqual([true, false]); });
});
it('the shaft of a gear inside a ring ends at the plate of the ring', () => {
  const { html } = draw({ rpm: 900, reverted: false, stages: [stage(20, 50, 3), stage(16, 80, 3, { mesh: 'internal' })] }, 600), plate = [...html.matchAll(/data-side="2-ring">.*?<\/g>/g)][0]![0].match(/<rect[^>]*y="([^"]+)"/g)!.map((r) => Number(/ y="([^"]+)"/.exec(r)![1]));
  expect(shaft(html, 2)).toBeLessThanOrEqual((plate.at(-1)! - plate[0]!) / 2 + plate[0]! + 1e-6);
});
