import { describe, expect, it } from 'vitest';
import { ENGINE, LABELS, LIGHT, MOTION, VIEW, ghostPoses, poseMm, project, stepMarks, toScene, verticalFov } from '../engineView';
import type { GhostPose } from '../engineView';
import { concepts } from '../lesson';
import { queryAt } from '../model';
import { CRANKS, DEAD_CENTRES, DEG, ROD_MM, STEP_DEG, innerMm, inputOf, outerMm, sliderMm } from '../station';
import { sentences } from '../../../src/shared/learning/authoring';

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
    expect(LABELS.map(l => l.id).sort()).toEqual(['crank', 'frame', 'piston', 'rod']);
    for (const l of LABELS) for (const d of [0, 90, 180, 270]) {
      const at = project(l.anchor(poseMm(40, d)), 1.6), chip = project(l.chip, 1.6);
      expect(at.x, l.id).toBeGreaterThan(0); expect(at.x, l.id).toBeLessThan(1); expect(at.y, l.id).toBeGreaterThan(0); expect(at.y, l.id).toBeLessThan(1);
      expect(chip.x, l.id).toBeGreaterThan(0.02); expect(chip.x, l.id).toBeLessThan(0.74);
    }
  });
  it('describes each part in the words of Concepts', () => {
    const links = concepts.find(c => c.id === 'links')!.body.join(' ');
    for (const l of LABELS) expect(links, l.id).toContain(sentences(l.role)[l.id === 'frame' ? 1 : 0]!.replace(/^It /, ''));
    expect(links).toContain('The frame is the fixed link.');
  });
  it('has text that matches the model names', () => { expect(LABELS.find(l => l.id === 'crank')!.text).toContain('Crank OA'); expect(LABELS.find(l => l.id === 'rod')!.text).toContain('Rod AB'); });
});

describe('the ghost engine and the step ticks (plan item P2-3)', () => {
  it('stands at the model\'s two dead centres for every crank: piston pin at rod + crank and rod - crank, at the angles the station counts as the ends', () => {
    for (const c of CRANKS) {
      const [out, inn] = ghostPoses(c) as [GhostPose, GhostPose];
      expect(out.end).toBe('out'); expect(inn.end).toBe('in');
      expect(out.deg).toBeCloseTo(DEAD_CENTRES.out, 9); expect(inn.deg).toBeCloseTo(DEAD_CENTRES.in, 9);
      expect(out.x).toBeCloseTo(ROD_MM + c, 9); expect(inn.x).toBeCloseTo(ROD_MM - c, 9);
      expect(out.x).toBeCloseTo(outerMm(c), 9); expect(inn.x).toBeCloseTo(innerMm(c), 9);
    }
  });
  it('is the same pose the live parts take at that angle, with pivot, crank pin and piston pin in one line', () => {
    for (const c of CRANKS) for (const g of ghostPoses(c)) {
      const live = poseMm(c, g.deg);
      expect(g.a[0]).toBe(live.a[0]); expect(g.a[1]).toBe(live.a[1]); expect(g.b[0]).toBe(live.b[0]); expect(g.b[1]).toBe(live.b[1]);
      expect(Math.abs(g.a[0] * g.b[1] - g.a[1] * g.b[0])).toBeLessThan(1e-9); // cross product of OA and OB: zero when in line
      expect(Math.hypot(g.a[0], g.a[1])).toBeCloseTo(c, 9); expect(Math.hypot(g.b[0] - g.a[0], g.b[1] - g.a[1])).toBeCloseTo(ROD_MM, 9);
    }
  });
  it('bounds the live piston pin: no crank angle puts it outside the two ghosts', () => {
    for (const c of CRANKS) { const [out, inn] = ghostPoses(c) as [GhostPose, GhostPose]; for (let d = 0; d <= 360; d += 1) { const x = poseMm(c, d).x; expect(x).toBeLessThanOrEqual(out.x + 1e-9); expect(x).toBeGreaterThanOrEqual(inn.x - 1e-9); } }
  });
  it('puts a tick at the model\'s piston pin for every 30 degrees from the outer end to the inner end', () => {
    for (const c of CRANKS) {
      const marks = stepMarks(c);
      expect(marks.map(m => m.deg)).toEqual([0, 30, 60, 90, 120, 150, 180]); expect(STEP_DEG).toBe(30);
      for (const m of marks) expect(m.x).toBeCloseTo(sliderMm(c, m.deg), 9);
      expect(marks[0]!.x).toBeCloseTo(outerMm(c), 9); expect(marks[6]!.x).toBeCloseTo(innerMm(c), 9);
      for (let i = 1; i < marks.length; i++) expect(marks[i]!.x).toBeLessThan(marks[i - 1]!.x); // moving in all the way
      // independent of the code path: x = r cos q + sqrt(l^2 - r^2 sin^2 q)
      for (const m of marks) expect(m.x).toBeCloseTo(c * Math.cos(m.deg * DEG) + Math.sqrt(ROD_MM ** 2 - (c * Math.sin(m.deg * DEG)) ** 2), 9);
    }
  });
});

describe('what the shared engine exhibit is given at this station', () => {
  it('the rod, the live pose and the stroke gauge are the model\'s, through the same functions the labels and the page use', () => {
    expect(MOTION.rodMm).toBe(ROD_MM);
    for (const c of CRANKS) {
      for (let d = 0; d <= 360; d += 15) expect(MOTION.pose(c, d)).toEqual(poseMm(c, d));
      const gauge = MOTION.gauge!(c);
      expect(gauge.innerMm).toBe(innerMm(c)); expect(gauge.outerMm).toBe(outerMm(c));
      expect(gauge.ghosts).toEqual(ghostPoses(c));
      // the ticks stand between the two ends, which carry the upright markers: 30 to 150 degrees
      expect(gauge.stepsMm).toEqual([30, 60, 90, 120, 150].map(d => poseMm(c, d).x));
    }
  });
});
