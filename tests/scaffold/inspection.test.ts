import { afterEach, describe, expect, it } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { aim, direction, fitDistance, inspect, inspection, rad, slope, viewpoints } from '../../src/shared/plant/inspection';
import type { Preset } from '../../src/shared/plant/inspection';

describe('360 degree machine inspection', () => {
  afterEach(() => inspect(false));
  it('keeps the box in frame for every preset, yaw and aspect, checked with Three projection', () => {
    const half = [8.75, 7.25, 2.75] as const;
    let edge = 0, cases = 0;
    for (const aspect of [0.57, 1, 1.6, 2.2]) for (const yaw of [0, -0.1, -0.38]) {
      const cam = new PerspectiveCamera(2 * Math.atan(slope(aspect)) / rad, aspect, 0.1, 320);
      for (const view of Object.keys(viewpoints) as Preset[]) {
        const [az, el] = direction(view);
        const d = fitDistance(half, az, el, aspect);
        cam.position.setFromSphericalCoords(d, Math.PI / 2 - el, yaw + az);
        cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
        for (const x of [-half[0], half[0]]) for (const y of [-half[1], half[1]]) for (const z of [-half[2], half[2]]) {
          const point = new Vector3(x, y, z).applyAxisAngle(new Vector3(0, 1, 0), yaw).project(cam);
          edge = Math.max(edge, Math.abs(point.x), Math.abs(point.y));
          expect(Math.abs(point.z)).toBeLessThan(1);
          cases++;
        }
      }
    }
    expect(cases).toBe(672);
    expect(edge).toBeCloseTo(1 / 1.12, 6);
  });
  it('keeps fit periodic across multiple revolutions without a jump at the rear', () => {
    const fit = (angle: number) => fitDistance([10, 9, 2.8], angle, 0.3, 1.6);
    for (let i = -720; i < 720; i += 5) expect(fit(i * rad)).toBeCloseTo(fit((i + 360) * rad), 9);
  });
  it('never starts orbit on entry, stops it on a command and drops state on exit', () => {
    inspect(true); expect(inspection.get().spinning).toBe(false);
    inspection.set({ spinning: true, workshop: false });
    aim('rear'); expect(inspection.get().spinning).toBe(false);
    const first = inspection.get().command; aim('rear');
    expect(inspection.get().command).not.toBe(first);
    inspect(false);
    expect(inspection.get()).toEqual({ open: false, spinning: false, workshop: true, command: null });
  });
});
