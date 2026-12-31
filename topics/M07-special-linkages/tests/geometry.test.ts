import { describe, expect, it } from 'vitest';
import { Box3 } from 'three';
import { CLAMP, HOME, LABELS, VIEW, armPoint, handlePoint, poseScene, project, toScene } from '../clampView';
import { HANDLE, arcGeometry, armGeometry, handlePlate, linkPlate, padGeometry } from '../geometry';
import { DIMS, MM, OPEN, OVER, WINDOWS, pinsMm } from '../station';

const k = CLAMP.k;
const near = (a: number, b: number, tol = 1e-9) => expect(Math.abs(a - b)).toBeLessThan(tol);
const dist = (p: readonly number[], q: readonly number[]) => Math.hypot(p[0]! - q[0]!, p[1]! - q[1]!);
const size = (g: { computeBoundingBox: () => void; boundingBox: Box3 | null }) => { g.computeBoundingBox(); const b = g.boundingBox!; return { x: b.max.x - b.min.x, y: b.max.y - b.min.y, z: b.max.z - b.min.z, min: b.min, max: b.max }; };

describe('M07 scene geometry follows the model', () => {
  it('the rigid parts keep their lengths in the scene at every handle angle', () => {
    for (const H of [0, 5, 15, 40, 60, 90, 105]) {
      const p = poseScene(H);
      near(dist(p.a, p.b), DIMS.a * MM * k, 1e-9); near(dist(p.b, p.c), DIMS.b * MM * k, 1e-9); near(dist(p.d, p.j), DIMS.jaw * MM * k, 1e-9);
      near(dist(p.d, p.c), Math.hypot(DIMS.c[0], DIMS.c[1]) * MM * k, 1e-9);
    }
  });
  it('the pad stands on the workpiece in the toggle position, and above it everywhere else', () => {
    const tip = (H: number) => armPoint(H, DIMS.jaw * MM, CLAMP.spindle)[1];
    near(tip(OVER), CLAMP.workTop, 1e-9);
    for (const H of [0, 3, 8, 20, 60, 105]) expect(tip(H)).toBeGreaterThanOrEqual(CLAMP.workTop - 1e-9); // the stop (0) is a hair above, never below
    near(CLAMP.plateY, CLAMP.d.y - 60 * k, 1e-12);
  });
  it('the three pins A, B, C are in one straight line in the toggle position and not elsewhere', () => {
    const area = (H: number) => { const p = poseScene(H); return Math.abs((p.b[0] - p.a[0]) * (p.c[1] - p.a[1]) - (p.b[1] - p.a[1]) * (p.c[0] - p.a[0])); };
    near(area(OVER), 0, 1e-9); expect(area(30)).toBeGreaterThan(1e-3); expect(area(0)).toBeGreaterThan(1e-9);
  });
  it('the handle frame and the arm frame agree with the pins', () => {
    const p = poseScene(50), hb = handlePoint(50, DIMS.a * MM, 0), ac = armPoint(50, DIMS.c[0] * MM, DIMS.c[1] * MM);
    near(hb[0], p.b[0], 1e-9); near(hb[1], p.b[1], 1e-9); near(ac[0], p.c[0], 1e-9); near(ac[1], p.c[1], 1e-9);
    near(toScene(0, 0)[1], CLAMP.d.y, 1e-12);
  });
  it('the plates do not overlap in depth and the guide layers are in front of every part', () => {
    const L = CLAMP.layers;
    expect(L.arm[1]).toBeLessThan(L.cheek[0]); expect(L.cheek[1]).toBeLessThan(L.link[0]); expect(L.link[1]).toBeLessThan(L.handle[0]); expect(L.handle[1]).toBeLessThan(L.ear[0]);
  });
  it('part shapes have the sizes the model asks for (link plate b + 14 mm, handle plate crank + plate end, arm to the jaw)', () => {
    const soft = 0.06; // the softened edges grow each outline by the bevel (0.03 units) on both sides
    const lp = size(linkPlate()); near(lp.x, (DIMS.b * MM + 14) * k + soft, 1e-3); near(lp.y, 14 * k + soft, 1e-3);
    const hp = size(handlePlate()); near(hp.x, (DIMS.a * MM - HANDLE.plateTo + 2 * HANDLE.plateR) * k + soft, 1e-3);
    const arm = size(armGeometry()); expect(arm.max.x).toBeGreaterThan(DIMS.jaw * MM * k); expect(arm.min.y).toBeLessThan(DIMS.c[1] * MM * k); // the ear reaches the link pin C
    const pad = size(padGeometry()); near(pad.x, 2 * CLAMP.padR * k, 1e-3);
    near(lp.z, (CLAMP.layers.link[1] - CLAMP.layers.link[0]) * k, 1e-6); // plate thickness, bevels included
  });
  it('every label chip and anchor lands inside the stage for wide and tall stages at three handle angles', () => {
    for (const aspect of [1.2, 1.78, 0.75]) for (const H of [0, 50, OPEN]) for (const l of LABELS) {
      for (const pt of [l.anchor(H), l.chip]) { const q = project(pt, aspect); expect(q.x).toBeGreaterThan(-0.02); expect(q.x).toBeLessThan(1.02); expect(q.y).toBeGreaterThan(-0.02); expect(q.y).toBeLessThan(1.02); }
    }
  });
  it('the home camera sees the whole clamp, open and closed (pins and the grip end inside the frame)', () => {
    for (const H of [0, OPEN]) for (const w of [1.2, 1.78]) {
      const p = poseScene(H), g = handlePoint(H, -HANDLE.gripTo * -1, 0);
      for (const pt of [p.a, p.b, p.c, p.d, p.j, g]) { const q = project(pt, w); expect(q.x).toBeGreaterThan(0.02); expect(q.x).toBeLessThan(0.98); expect(q.y).toBeGreaterThan(0.02); expect(q.y).toBeLessThan(0.98); }
    }
    expect(HOME.eye).toEqual(VIEW.eye); expect(WINDOWS.length).toBe(3);
  });
});

describe('M07 guide arcs take the short way round (Codex P2 on PR 58)', () => {
  const span = (a0: number, a1: number) => { const p = arcGeometry(10, 12, a0, a1).parameters; return { start: p.thetaStart, len: p.thetaLength }; };
  it('two angles on either side of the atan2 branch cut give the 10 degree arc, not 350', () => {
    const ten = (10 * Math.PI) / 180, near = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(1e-9);
    const s = span(ten, 2 * Math.PI); // 10 deg and 360 deg: the same circle points as 10 deg and 0 deg
    near(s.len, ten); near(s.start, 0 + 2 * Math.PI - 2 * Math.PI + 0); // starts at 0 (= 360 deg), runs 10 deg
    const t = span(2 * Math.PI, ten); near(t.len, ten);
    const u = span(0.2, 0.5); near(u.start, 0.2); near(u.len, 0.3); // an ordinary arc is unchanged
    const v = span(0.5, 0.2); near(v.start, 0.2); near(v.len, 0.3); // and the order does not matter
  });
  it('the grip guide arc of every window is as short as the window, using the same angles the scene uses (the last window crosses the branch cut)', () => {
    const ph = (H: number) => { const p = pinsMm(H); return Math.atan2(p.B[1] - DIMS.A[1] * MM, p.B[0] - DIMS.A[0] * MM) + Math.PI; };
    for (const w of WINDOWS) {
      const len = span(ph(w.from), ph(w.to)).len, handleTurn = ((w.from - w.to) * Math.PI) / 180;
      expect(len).toBeLessThan(Math.PI / 2); expect(Math.abs(len - handleTurn)).toBeLessThan(0.05); // the handle turns about A by about the window's size
    }
  });
});
