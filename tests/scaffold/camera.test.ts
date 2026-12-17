import { describe, expect, it } from 'vitest';
import { LIMITS, clampView, controlLimits, homeView, isHome, projectFrom, stepView, verticalFovOf } from '../../src/shared/plant/camera';
import type { Home, Vec3, View } from '../../src/shared/plant/camera';
import { VIEW as engine, project as engineProject } from '../../topics/M04-single-slider-crank-inversions/engineView';

// The engine station's camera stands for all three: the same arithmetic and the same kind of home view.
const home: Home = { eye: engine.eye, target: engine.target, halfTan: engine.halfTan, yaw: engine.yaw };
const dist = (v: View) => Math.hypot(v.eye[0] - v.target[0], v.eye[1] - v.target[1], v.eye[2] - v.target[2]);
const angle = (v: View) => { const d = [v.eye[0] - v.target[0], v.eye[1] - v.target[1], v.eye[2] - v.target[2]]; return { az: Math.atan2(d[0]!, d[2]!), pol: Math.acos(d[1]! / Math.hypot(d[0]!, d[1]!, d[2]!)) }; };

describe('camera', () => {
  it('projects from the home view exactly as the station always did', () => {
    for (const p of [[0, 0, 0], [-4.2, 10, 0], [3, 12, 2.6]] as Vec3[]) {
      const a = engineProject(p, 1.6), b = projectFrom(home, homeView(home), p, 1.6);
      expect(b.x).toBeCloseTo(a.x, 9); expect(b.y).toBeCloseTo(a.y, 9);
    }
    expect(verticalFovOf(0.45, 1.6)).toBeCloseTo((2 * Math.atan(0.45 / 1.6) * 180) / Math.PI, 9);
  });
  it('puts the look-at point in the middle of the stage from any view', () => {
    const v = stepView(home, stepView(home, homeView(home), 'turn-left'), 'zoom-in');
    const p = projectFrom({ ...home, yaw: 0 }, v, v.target, 1.5);
    expect(p.x).toBeCloseTo(0.5, 9); expect(p.y).toBeCloseTo(0.5, 9);
  });
  it('leaves a view inside the limits alone and starts at home', () => {
    const v = clampView(home, homeView(home));
    expect(isHome(home, v)).toBe(true);
    expect(isHome(home, stepView(home, homeView(home), 'turn-left'))).toBe(false);
  });
  it('can never turn past 40 degrees, tilt below eye level, go closer than half or further than 1.3 times, or move the look-at point out of its box', () => {
    const h = angle(homeView(home)), r0 = dist(homeView(home));
    let v = homeView(home);
    for (let i = 0; i < 40; i++) v = stepView(home, v, 'turn-left');
    expect(angle(v).az).toBeGreaterThanOrEqual(h.az - LIMITS.turn - 1e-9);
    for (let i = 0; i < 80; i++) v = stepView(home, v, 'turn-right');
    expect(angle(v).az).toBeLessThanOrEqual(h.az + LIMITS.turn + 1e-9);
    for (let i = 0; i < 40; i++) v = stepView(home, v, 'tilt-down');
    expect(angle(v).pol).toBeLessThanOrEqual(h.pol + LIMITS.tiltDown + 1e-9);
    expect(v.eye[1]).toBeGreaterThanOrEqual(v.target[1] - 1); // not below the look-at height
    for (let i = 0; i < 40; i++) v = stepView(home, v, 'tilt-up');
    expect(angle(v).pol).toBeGreaterThanOrEqual(h.pol - LIMITS.tiltUp - 1e-9);
    for (let i = 0; i < 40; i++) v = stepView(home, v, 'zoom-in');
    expect(dist(v)).toBeGreaterThanOrEqual(r0 * LIMITS.near - 1e-9);
    for (let i = 0; i < 80; i++) v = stepView(home, v, 'zoom-out');
    expect(dist(v)).toBeLessThanOrEqual(r0 * LIMITS.far + 1e-9);
    for (const a of ['move-left', 'move-right', 'move-up', 'move-down'] as const) {
      let w = homeView(home);
      for (let i = 0; i < 40; i++) w = stepView(home, w, a);
      for (let k = 0; k < 3; k++) expect(Math.abs(w.target[k]! - home.target[k]!)).toBeLessThanOrEqual(LIMITS.move[k]! + 1e-9);
    }
  });
  it('clamps a wild view (a drag or a wheel can ask for anything) back inside', () => {
    const wild: View = { eye: [90, -30, -80], target: [40, 20, 30] };
    const c = clampView(home, wild), l = controlLimits(home);
    expect(dist(c)).toBeLessThanOrEqual(l.maxDistance + 1e-9); expect(dist(c)).toBeGreaterThanOrEqual(l.minDistance - 1e-9);
    expect(angle(c).pol).toBeLessThanOrEqual(l.maxPolarAngle + 1e-9);
    expect(angle(c).az).toBeLessThanOrEqual(l.maxAzimuthAngle + 1e-9); expect(angle(c).az).toBeGreaterThanOrEqual(l.minAzimuthAngle - 1e-9);
    expect(Math.abs(c.target[0] - home.target[0])).toBeLessThanOrEqual(LIMITS.move[0] + 1e-9);
  });
  it('reset returns exactly the home view, from anywhere', () => {
    let v = homeView(home);
    for (const a of ['turn-left', 'zoom-in', 'move-up', 'tilt-up'] as const) v = stepView(home, v, a);
    expect(isHome(home, v)).toBe(false);
    expect(stepView(home, v, 'reset')).toEqual(homeView(home));
  });
  it('turn-left moves the camera left, tilt-up raises it, zoom-in brings it closer', () => {
    const v0 = homeView(home);
    expect(stepView(home, v0, 'turn-left').eye[0]).toBeLessThan(v0.eye[0]);
    expect(stepView(home, v0, 'tilt-up').eye[1]).toBeGreaterThan(v0.eye[1]);
    expect(dist(stepView(home, v0, 'zoom-in'))).toBeLessThan(dist(v0));
  });
});
