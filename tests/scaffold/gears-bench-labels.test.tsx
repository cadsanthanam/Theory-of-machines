// Where the badge P and the names stand in the drawings of G01 to G04, over a grid of tooth numbers, on a phone (296 px stage) and on a wide screen (860 px).
// Everything is measured on the finished drawing, in screen pixels, with geometry written here: the placement code is not imported.
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import * as G01 from '../../topics/G01-gear-terminology-ratio/view';
import { NONE, Rig, boxOf as boxOf1 } from '../../topics/G01-gear-terminology-ratio/Rig';
import * as G02 from '../../topics/G02-involute-law-of-gearing/view';
import { MeshRig as Rig2 } from '../../topics/G02-involute-law-of-gearing/Rig';
import * as G03 from '../../topics/G03-contact-path-sliding/view';
import { MeshRig as Rig3 } from '../../topics/G03-contact-path-sliding/Rig';
import * as G04 from '../../topics/G04-interference-minimum-teeth/view';
import { MeshRig as Rig4 } from '../../topics/G04-interference-minimum-teeth/Rig';

type P = readonly [number, number];
interface Rect { readonly name: string; readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number }
interface Drawn { readonly badge: P; readonly pitch: P; readonly texts: readonly Rect[]; readonly px: (mm: P) => P }
/** Radius of the badge, of a contact dot with its ring, of a point such as N1, and of the red ring in G04, each with its edge. */
const BADGE = 9.7, CONTACT = 10.2, POINT = 5.1, RING = 9.25;
const WIDTHS = [296, 860], TEETH = [12, 13, 15, 18, 24, 30, 45, 60, 90, 120], PAIRS = TEETH.flatMap((z1) => TEETH.map((z2) => [z1, z2] as const));
const PHI = [14.5, 20, 25], ZOOMS = ['close', 'whole'] as const;

function read(rig: ReactElement, box: { x: number; y: number; width: number }, width: number): Drawn {
  const html = renderToStaticMarkup(<svg>{rig}</svg>), u = box.width / width, n = (tag: string, key: string) => Number(new RegExp(` ${key}="([^"]*)"`).exec(tag)![1]);
  const circles = [.../data-pitch-point="true">(.*?)<\/g>/.exec(html)![1]!.matchAll(/<circle [^>]*>/g)].map(([c]): P => [(n(c, 'cx') - box.x) / u, (n(c, 'cy') - box.y) / u]);
  const texts = [...html.matchAll(/<text ([^>]*)>([^<]*)<\/text>/g)].filter((m) => m[2] !== 'P').map((m): Rect => {
    const tag = ' ' + m[1]!, size = n(tag, 'font-size') / u, w = (m[2]!.length * 7.4 * size) / 14, x = (n(tag, 'x') - box.x) / u, y = (n(tag, 'y') - box.y) / u, a = /text-anchor="(\w+)"/.exec(tag)?.[1], x0 = a === 'middle' ? x - w / 2 : a === 'end' ? x - w : x;
    return { name: m[2]!, x0, x1: x0 + w, y0: y - 0.75 * size, y1: y + 0.1 * size };
  });
  return { pitch: circles[0]!, badge: circles.at(-1)!, texts, px: ([x, y]) => [(x - box.x) / u, (-y - box.y) / u] };
}
const apart = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Shortest distance from a point to a straight piece, found by trying 400 places on it and allowing for the step. */
const toLine = (p: P, a: P, b: P) => { let best = Infinity; for (let i = 0; i <= 400; i++) best = Math.min(best, apart(p, [a[0] + ((b[0] - a[0]) * i) / 400, a[1] + ((b[1] - a[1]) * i) / 400])); return best; };
const toRect = (p: P, r: Rect) => Math.hypot(Math.max(r.x0 - p[0], 0, p[0] - r.x1), Math.max(r.y0 - p[1], 0, p[1] - r.y1));

interface Known { readonly line?: { readonly n1Mm: P; readonly n2Mm: P; readonly firstContactMm: P; readonly lastContactMm: P }; readonly gears: readonly { readonly centreMm: P; readonly tipMm: number; readonly rimMm?: number }[]; readonly mmPerPx: number }
/** Everything that is wrong with the badge of one drawing. */
function badgeFaults({ badge, texts, px }: Drawn, { line, gears, mmPerPx }: Known): string[] {
  const out: string[] = [];
  if (line) {
    if (toLine(badge, px(line.firstContactMm), px(line.lastContactMm)) < BADGE + CONTACT - 0.01) out.push('the contact dot reaches P');
    if (toLine(badge, px(line.n1Mm), px(line.n2Mm)) < BADGE + POINT - 0.01) out.push('P on the line of action');
  }
  for (const t of texts) if (toRect(badge, t) < BADGE - 0.7) out.push(`P on ${t.name}`);
  for (const g of gears) if (g.rimMm === undefined && g.tipMm / mmPerPx <= 37 && apart(badge, px(g.centreMm)) < g.tipMm / mmPerPx + BADGE - 0.01) out.push('P on a small gear');
  return out;
}
/** Names that lie over a small gear. */
const namesOnSmall = ({ texts, px }: Drawn, { gears, mmPerPx }: Known, names: readonly string[]): string[] => gears.flatMap((g) => (g.tipMm / mmPerPx > 37 ? [] : texts.filter((t) => names.includes(t.name) && toRect(px(g.centreMm), t) < g.tipMm / mmPerPx - 0.01).map((t) => `${t.name} on a small gear`)));

function draw1(z1: number, z2: number, width: number) {
  const s: G01.Settings = { ...G01.START, z1, z2 }, at = G01.layout(s, G01.pairOf(s)), box = boxOf1(at, G01.nextFrame(0, at.needMm)), u = box.width / width;
  const d = read(<Rig at={at} width={box.width} u={u} show={{ ...NONE, pitchCircles: true, pitchPoint: true }} angles={G01.drawAngles(s, 0, 0)} names={[[`Driver, ${z1}`], [`Driven, ${z2}`]]} distance="126.00 mm" scaleBar />, box, width);
  return { d, known: { gears: [at.gear1, at.gear2], mmPerPx: u } as Known, names: [`Driver, ${z1}`, `Driven, ${z2}`] };
}
function draw2(s: G02.Settings, zoom: G02.Zoom, width: number, part = 0.5) {
  const m = G02.meshOf(s), at = G02.layout(s, m), box = G02.boxOf(s, at, zoom), u = box.width / width, [from, to] = m.validTurnInterval_rad, q = G02.contactOf(s, from + part * (to - from));
  const d = read(<Rig2 at={at} box={box} u={u} angles={G02.drawAngles(s, m, q)} contactMm={[1000 * q.contactPoint_m[0], 1000 * q.contactPoint_m[1]]} />, box, width);
  return { d, known: { line: at.line, gears: [at.gear1, at.gear2], mmPerPx: u } as Known };
}
function draw3(s: G03.Settings, zoom: G03.Zoom, width: number, part = 0.5) {
  const i = G03.inputOf(s), c = G03.contactOf(s), at = G03.layout(i, c), box = G03.boxOf(at, zoom), u = box.width / width, [from, to] = c.validTurnInterval_rad, q = G03.instantOf(i, from + part * (to - from));
  const d = read(<Rig3 at={at} box={box} u={u} angles={G03.drawAngles(s.z1, s.z2, c.drivingSense, q)} contactsMm={G03.pointsMm(q)} tip />, box, width);
  return { d, known: { line: at.line, gears: [at.gear1, at.gear2], mmPerPx: u } as Known };
}
function draw4(s: G04.Settings, zoom: G04.Zoom, width: number) {
  const at = G04.layout(s, 2), box = G04.boxOf(at, zoom), u = box.width / width;
  return { d: read(<Rig4 at={at} box={box} u={u} />, box, width), known: { line: { n1Mm: at.n1Mm, n2Mm: at.n2Mm, firstContactMm: at.usedMm[0], lastContactMm: at.usedMm[1] }, gears: [at.gear1, at.gear2!], mmPerPx: u } as Known, past: at.tips.filter((t) => t.past).map((t) => t.atMm) };
}

describe.each(WIDTHS)('labels of two gears on a stage of %i px, 12 to 120 teeth', (width) => {
  it('G01: P and the names are clear of each other and of a small gear', () => {
    const bad = PAIRS.flatMap(([z1, z2]) => { const { d, known, names } = draw1(z1, z2, width); return [...badgeFaults(d, known), ...namesOnSmall(d, known, names)].map((f) => `${z1} ${z2}: ${f}`); });
    expect(bad).toEqual([]);
  });
  it.each(ZOOMS)('G02, %s view: P is clear of all that the contact dot can reach, and no name is on a small gear', (zoom) => {
    const bad = PAIRS.flatMap(([z1, z2]) => PHI.flatMap((phiDeg) => [0, 4].flatMap((extraMm) => { const { d, known } = draw2({ ...G02.START, z1, z2, phiDeg, extraMm }, zoom, width); return [...badgeFaults(d, known), ...namesOnSmall(d, known, ['Driver', 'Driven', 'N1', 'N2'])].map((f) => `${z1} ${z2} ${phiDeg} ${extraMm}: ${f}`); })));
    expect(bad).toEqual([]);
  }, 60000);
  it.each(ZOOMS)('G03, %s view: the same, for both directions of the driver and three heights of tooth', (zoom) => {
    const bad = PAIRS.flatMap(([z1, z2]) => PHI.flatMap((phiDeg) => [0.5, 1, 1.2].flatMap((addendum) => [750, -750].flatMap((rpm) => { const { d, known } = draw3({ ...G03.START, z1, z2, phiDeg, addendum, rpm }, zoom, width); return [...badgeFaults(d, known), ...namesOnSmall(d, known, ['Driver', 'Driven'])].map((f) => `${z1} ${z2} ${phiDeg} ${addendum} ${rpm}: ${f}`); }))));
    expect(bad).toEqual([]);
  }, 60000);
  it.each(ZOOMS)('G04, %s view: P is clear of the line of action, the names and the red ring of a tip past its end; no name is on a small gear', (zoom) => {
    const bad = PAIRS.flatMap(([z1, z2]) => PHI.flatMap((phiDeg) => [0.5, 1, 1.2].flatMap((k) => {
      const { d, known, past } = draw4({ ...G04.START, z1, z2, phiDeg, k1: k, k2: k }, zoom, width), rings = zoom === 'close' ? past.filter((t) => apart(d.badge, d.px(t)) < BADGE + RING - 0.01).map(() => 'P on a red ring') : [];
      return [...badgeFaults(d, known), ...namesOnSmall(d, known, ['Pinion', 'Wheel', 'N1', 'N2']), ...rings].map((f) => `${z1} ${z2} ${phiDeg} ${k}: ${f}`);
    })));
    expect(bad).toEqual([]);
  }, 60000);
  it('P stays where it is while the gears turn from first to last contact', () => {
    for (const zoom of ZOOMS) for (const [z1, z2] of [[18, 45], [12, 120], [60, 12]] as const) {
      const two = [0, 0.2, 0.45, 0.5, 0.7, 1].map((part) => draw2({ ...G02.START, z1, z2 }, zoom, width, part).d.badge), three = [0, 0.2, 0.45, 0.5, 0.7, 1].map((part) => draw3({ ...G03.START, z1, z2 }, zoom, width, part).d.badge);
      for (const b of two) expect(b).toEqual(two[0]);
      for (const b of three) expect(b).toEqual(three[0]);
    }
  });
});

describe('the badge where nothing is in its way', () => {
  it('stands 18 px straight above P, as before, with no line to P', () => {
    const { d } = draw1(18, 45, 860);
    expect(d.badge[0] - d.pitch[0]).toBeCloseTo(0, 6); expect(d.pitch[1] - d.badge[1]).toBeCloseTo(18, 6);
  });
  it('is joined to P by a line when it stands further away', () => {
    const at = G02.layout(G02.START, G02.meshOf(G02.START)), box = G02.boxOf(G02.START, at, 'close');
    expect(renderToStaticMarkup(<svg><Rig2 at={at} box={box} u={box.width / 296} angles={[0, 0]} /></svg>)).toContain('data-leader="P"');
  });
});
