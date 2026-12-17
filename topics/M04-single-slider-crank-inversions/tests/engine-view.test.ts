import { describe, expect, it } from 'vitest';
import { ENGINE, LABELS, LIGHT, VIEW, poseMm, project, toScene, verticalFov } from '../engineView';
import { queryAt } from '../model';
import { CRANKS, DEG, inputOf } from '../station';

describe('the fixed camera', () => {
  it('puts the point the camera looks at near the middle of the stage', () => {
    const p = project([VIEW.target[0], VIEW.target[1], 0], 1.6);
    expect(Math.abs(p.y - 0.5)).toBeLessThan(0.08); expect(p.x).toBeGreaterThan(0.3); expect(p.x).toBeLessThan(0.7);
  });
  it('uses the same plate aspect and the same sun as the fixture bay: one building', () => {
    expect(VIEW.plateAspect).toBe(1.2); expect(LIGHT.sun.toward).toEqual([-0.75, 0.62, 0.22]); expect(LIGHT.sun.intensity).toBe(1.6);
  });
  it('gives a narrower vertical field on a wider stage', () => expect(verticalFov(2)).toBeLessThan(verticalFov(1.2)));
});

describe('the engine on the stage', () => {
  it('keeps the crank pin and piston pin on the stage and clear of the panel (right 38%) for every crank at every angle', () => {
    for (const c of CRANKS) for (let d = 0; d <= 360; d += 15) {
      const pose = poseMm(c, d);
      for (const p of [toScene(...pose.a), toScene(...pose.b)]) {
        const s = project(p, 1.6);
        expect(s.x, `${c} mm ${d} deg`).toBeGreaterThan(0.1); expect(s.x, `${c} mm ${d} deg`).toBeLessThan(0.74);
        expect(s.y).toBeGreaterThan(0.2); expect(s.y).toBeLessThan(0.7);
      }
    }
  });
  it('scales the model pose without changing it: the rod is the model rod times the scale at every angle', () => {
    for (let d = 0; d <= 360; d += 30) {
      const pose = poseMm(40, d), a = toScene(...pose.a), b = toScene(...pose.b);
      expect(Math.hypot(b[0] - a[0], b[1] - a[1])).toBeCloseTo(140 * ENGINE.k, 9);
      expect(b[1]).toBeCloseTo(ENGINE.o.y, 9); // the piston pin stays on the cylinder axis
    }
  });
  it('takes the pose from the topic model (here, the piston pin at 60 degrees)', () => {
    expect(poseMm(40, 60).x).toBeCloseTo(queryAt(inputOf(40), 60 * DEG).x! * 1000, 9);
  });
  it('keeps the piston crown clear of the head face at the outer dead centre for every crank', () => {
    for (const c of CRANKS) {
      const crown = (poseMm(c, 0).b[0] * ENGINE.k) + ENGINE.crown;
      expect(crown, `${c} mm`).toBeLessThan(ENGINE.headFace);
      expect(ENGINE.headFace - crown).toBeGreaterThan(0.1);
    }
  });
  it('keeps the piston skirt out of the crank circle at the inner dead centre', () => {
    for (const c of CRANKS) expect(poseMm(c, 180).b[0] * ENGINE.k - ENGINE.skirt).toBeGreaterThan(c * ENGINE.k);
  });
  it('keeps every crank inside the flywheel', () => { for (const c of CRANKS) expect(c * ENGINE.k + ENGINE.arm / 2).toBeLessThan(ENGINE.flywheel); });
});

describe('the labels', () => {
  it('has one for each part, each with an anchor that lands on the stage and a chip inside it', () => {
    expect(LABELS.map(l => l.id).sort()).toEqual(['crank', 'cylinder', 'frame', 'piston', 'rod']);
    for (const l of LABELS) for (const d of [0, 90, 180, 270]) {
      const at = project(l.anchor(poseMm(40, d)), 1.6), chip = project(l.chip, 1.6);
      expect(at.x, l.id).toBeGreaterThan(0); expect(at.x, l.id).toBeLessThan(1); expect(at.y, l.id).toBeGreaterThan(0); expect(at.y, l.id).toBeLessThan(1);
      expect(chip.x, l.id).toBeGreaterThan(0.02); expect(chip.x, l.id).toBeLessThan(0.74);
    }
  });
  it('has text that matches the model names', () => { expect(LABELS.find(l => l.id === 'crank')!.text).toContain('Crank OA'); expect(LABELS.find(l => l.id === 'rod')!.text).toContain('rod AB'); });
});
