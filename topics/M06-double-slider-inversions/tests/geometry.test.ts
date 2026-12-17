// Clearance of the drive line's moving parts (Codex review of PR 54): each hub's tongue must stay inside the middle disc's groove for every offset offered and
// every input angle, so the picture shows parts sliding in their grooves and never passing through solid material. Pure arithmetic on the station's numbers.
import { describe, expect, it } from 'vitest';
import { discParts, grooved, tongueGeometry } from '../geometry';
import { DRIVE, poseScene } from '../driveView';
import { DEG, OFFSETS } from '../station';

const MARGIN = 0.1; // scene units of disc left beyond a tongue's end at the worst angle

describe('the tongues slide inside the disc grooves', () => {
  it('the tongue geometry is as long as DRIVE.tongueLen and as wide as DRIVE.tongue, and fits the groove (width DRIVE.slot) with play', () => {
    const t = tongueGeometry(); t.computeBoundingBox();
    const b = t.boundingBox!;
    expect(b.max.x - b.min.x).toBeCloseTo(DRIVE.tongueLen, 5); // float32 vertices
    expect(b.max.y - b.min.y).toBeCloseTo(DRIVE.tongue, 5);
    expect(DRIVE.slot).toBeGreaterThan(DRIVE.tongue);
  });
  it('the disc grooves run across the whole diameter: the layers are bounded by the disc radius and split in two by the groove', () => {
    const { back, front } = discParts();
    for (const g of [back, front]) { g.computeBoundingBox(); const b = g.boundingBox!; expect(Math.max(b.max.x, b.max.y)).toBeCloseTo(DRIVE.discR, 1); expect(Math.min(b.min.x, b.min.y)).toBeCloseTo(-DRIVE.discR, 1); }
  });
  it('at every offered offset and every 3 degrees the ends of both tongues stay inside the disc along their groove, with margin', () => {
    let worst = Infinity;
    for (const e of OFFSETS) for (let d = 0; d < 360; d += 3) {
      const q = d * DEG, p = poseScene(e, d), cos = Math.cos(q), sin = Math.sin(q);
      // hub centres relative to the disc centre, in the disc's own frame (x along the input groove, y along the output groove)
      const rel = (h: readonly number[]) => { const dx = h[0]! - p.c[0], dy = h[1]! - p.c[1]; return { x: dx * cos + dy * sin, y: -dx * sin + dy * cos }; };
      const a = rel(p.a), b = rel(p.b);
      // the input hub's tongue lies along the disc's x groove: its centre is on that groove (y = 0), its ends at x = a.x +- L/2
      expect(a.y, 'input hub on its groove').toBeCloseTo(0, 9);
      expect(b.x, 'output hub on its groove').toBeCloseTo(0, 9);
      worst = Math.min(worst, DRIVE.discR - (Math.abs(a.x) + DRIVE.tongueLen / 2), DRIVE.discR - (Math.abs(b.y) + DRIVE.tongueLen / 2));
    }
    expect(worst).toBeGreaterThanOrEqual(MARGIN);
  });
  it('the disc and the 30 mm travel fit the rule written next to DRIVE: discR >= 30 k + tongueLen / 2', () => {
    expect(DRIVE.discR).toBeGreaterThanOrEqual(Math.max(...OFFSETS) * DRIVE.k + DRIVE.tongueLen / 2);
  });
  it('the hub (a plate of radius hubR) stays on the back panel with the disc at the largest offset', () => {
    const p = poseScene(30, 0), panelHalf = 8.75;
    expect(Math.abs(p.b[0] - DRIVE.a.x) + DRIVE.hubR).toBeLessThanOrEqual(panelHalf);
  });
  it('each groove is empty and the rest of the disc is whole: two segments whose outlines hold only their own points, with the area of the disc less the groove strip', () => {
    for (const along of ['x', 'y'] as const) {
      const shapes = grooved(DRIVE.discR, DRIVE.slot, along);
      expect(shapes).toHaveLength(2);
      let area = 0;
      for (const s of shapes) {
        const pts = s.getPoints(48);
        expect(pts.length, 'only the 49 outline points (no leftover contour)').toBeLessThanOrEqual(50);
        for (const p of pts) expect(Math.abs(along === 'x' ? p.y : p.x), 'no outline point inside the groove').toBeGreaterThanOrEqual(DRIVE.slot / 2 - 1e-9);
        let a2 = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i]!, q = pts[(i + 1) % pts.length]!; a2 += p.x * q.y - q.x * p.y; }
        area += Math.abs(a2) / 2;
      }
      const R = DRIVE.discR, w = DRIVE.slot / 2, strip = 2 * (w * Math.sqrt(R * R - w * w) + R * R * Math.asin(w / R)); // the strip |y| < w across the disc
      expect(Math.abs(area - (Math.PI * R * R - strip))).toBeLessThan(0.1); // a 48-sided outline is within 0.1 of the arc's area
    }
  });
});
