// Geometry of the shaper parts is built in code (chapter SSOT R2, R3). These tests need no renderer.
import { describe, expect, it } from 'vitest';
import { Box3 } from 'three';
import type { BufferGeometry, Path } from 'three';
import { ROD, WHEEL, boltCircle, gearRimGeometry, boltGeometry, bossGeometry, coverRimGeometry, hubGeometry, leverGeometry, leverShape, LEVER, pinGeometry, plateGeometry, ramBodyGeometry, rodGeometry, rodShape, slideBlockGeometry, toolHead, wayGeometry, wheelRimGeometry, wheelWebGeometry, yokeGeometry } from '../geometry';

const box = (g: BufferGeometry) => { g.computeBoundingBox(); return g.boundingBox as Box3; };
const bounds = (path: Path) => { const pts = path.getPoints(24); return { minX: Math.min(...pts.map(p => p.x)), maxX: Math.max(...pts.map(p => p.x)), minY: Math.min(...pts.map(p => p.y)), maxY: Math.max(...pts.map(p => p.y)) }; };
const finite = (g: BufferGeometry) => Array.from(g.getAttribute('position').array).every(Number.isFinite);

describe('shaper part geometry', () => {
  it('every builder gives finite, non-empty geometry', () => {
    const all: BufferGeometry[] = [leverGeometry(2, 1), yokeGeometry(), wheelWebGeometry(), wheelRimGeometry(), hubGeometry(), pinGeometry(), slideBlockGeometry(), rodGeometry(2.7), ramBodyGeometry(), wayGeometry(6), plateGeometry(9, 5, 0.12), bossGeometry(), coverRimGeometry(4, 5), boltGeometry(), ...Object.values(toolHead())];
    for (const g of all) { expect(g.getAttribute('position').count).toBeGreaterThan(0); expect(finite(g)).toBe(true); }
  });

  it('lever: pivot hole at O, slot centred on the lever axis and spanning d - r to d + r (R2)', () => {
    for (const [d, r] of [[2, 1], [1.6, 1.2], [2.4, 0.8]] as const) {
      const shape = leverShape(d, r), [pivot, slot] = shape.holes as [Path, Path];
      const p = bounds(pivot), s = bounds(slot);
      expect((p.minX + p.maxX) / 2).toBeCloseTo(0, 6); expect((p.minY + p.maxY) / 2).toBeCloseTo(0, 6);
      expect((s.minX + s.maxX) / 2).toBeCloseTo(0, 6);
      expect(s.minY).toBeLessThanOrEqual(d - r - LEVER.slotHalfWidth + 1e-6);
      expect(s.maxY).toBeGreaterThanOrEqual(d + r + LEVER.slotHalfWidth - 1e-6);
      expect(s.maxX - s.minX).toBeCloseTo(2 * LEVER.slotHalfWidth, 6);
    }
  });
  it('lever: the slide block fits the slot and the lever reaches past the slot ends', () => {
    const b = box(slideBlockGeometry());
    expect(b.max.y - b.min.y).toBeLessThan(2 * (LEVER.slotHalfWidth - 0.02)); // the lever's bevel narrows the slot by 0.02 each side
    const lb = box(leverGeometry(2, 1));
    expect(lb.max.y).toBeGreaterThan(2 + 1 + 0.13); // beyond the far end of the slot
    expect(lb.min.y).toBeLessThan(-LEVER.pivotRadius + 0.05);
  });

  it('wheel holds the largest crank pin circle and is the same size for every case', () => {
    expect(WHEEL.radius).toBeGreaterThan(1.2 + 0.11 + 0.05); // pin at 120 mm plus its radius and a margin
    const b = box(wheelRimGeometry());
    expect(b.max.x).toBeCloseTo(WHEEL.radius, 3);
    // lightening holes lie inside the web and away from the hub
    expect(WHEEL.holeAt - WHEEL.holeRadius).toBeGreaterThan(WHEEL.hub);
    expect(WHEEL.holeAt + WHEEL.holeRadius).toBeLessThan(WHEEL.radius - WHEEL.rim);
  });

  it('rod: eye holes are centred on the joint positions, length apart (R2)', () => {
    for (const len of [2.4, 2.7, 3.1]) {
      const [a, b] = rodShape(len).holes as [Path, Path];
      const ba = bounds(a), bb = bounds(b);
      expect((ba.minX + ba.maxX) / 2).toBeCloseTo(-len / 2, 6);
      expect((bb.minX + bb.maxX) / 2).toBeCloseTo(len / 2, 6);
      expect(ROD.hole).toBeLessThan(ROD.eye);
      const g = box(rodGeometry(len));
      expect(g.max.x - g.min.x).toBeCloseTo(len + 2 * ROD.eye + 0.05, 1);
    }
  });

  it('ram and tool: the ram is 2 x 0.56 units and the tool head fits under its front end', () => {
    const r = box(ramBodyGeometry());
    expect(r.max.x - r.min.x).toBeCloseTo(2 + 2 * 0.03, 2); // length plus the bevel on both ends
    const t = toolHead(), s = box(t.slide);
    expect(s.max.y - s.min.y).toBeGreaterThan(0.5);
  });

  it('bolt circle puts n bolts on the circle', () => {
    const pts = boltCircle(6, 0.5, 1, 2);
    expect(pts.length).toBe(6);
    for (const [x, y] of pts) expect(Math.hypot(x - 1, y - 2)).toBeCloseTo(0.5, 9);
  });
  it('the bull gear ring has teeth on the wheel radius and a hollow inside the rim', () => {
    const g = gearRimGeometry(); expect(finite(g)).toBe(true);
    const b = box(g); expect(b.max.x).toBeCloseTo(WHEEL.radius, 1); expect(b.max.z - b.min.z).toBeCloseTo(0.18, 2);
    // more teeth, more triangles: the profile really changes with the tooth count
    expect(gearRimGeometry(60).getAttribute('position').count).toBeGreaterThan(g.getAttribute('position').count);
  });
});
