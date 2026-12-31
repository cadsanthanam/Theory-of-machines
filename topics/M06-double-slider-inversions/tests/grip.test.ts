// The grip on the input side and the parts drawn apart (plan items P2-2 and P6-2), as pure arithmetic: where the knobs stand, that they clear the machine and can be seen,
// that a hand on a knob asks for the right angle, and that drawing the parts apart changes no pose, reading or record.
import { describe, expect, it } from 'vitest';
import { angleAbout, dragTo, rayOnPlane, startGrab } from '../../../src/shared/plant/drag';
import { clampView, homeView } from '../../../src/shared/plant/camera';
import { gripBarGeometry, gripKnobGeometry, gripPinGeometry } from '../geometry';
import { APART_VIEW, DRIVE, GRIP, GRIP_SIDES, HOME, LABELS, VIEW, drawnAt, gripAt, poseScene, project, shiftOf } from '../driveView';
import type { Vec3 } from '../driveView';
import { createDriveStore, resetStation } from '../plantStore';
import { OFFSETS, chooseOffset, outcome, readout, setGuess, slide, startSnapshot, toggleApart, toggleCircle, turnTo } from '../station';
import type { StationSnapshot } from '../station';

const angles = Array.from({ length: 120 }, (_, i) => i * 3);
const apply = (s: StationSnapshot, patch: Partial<StationSnapshot>): StationSnapshot => ({ ...s, ...patch });
/** The home camera in the machine's own frame (the machine is turned by VIEW.yaw about the vertical axis). */
const eye: Vec3 = (() => { const [x, y, z] = VIEW.eye, c = Math.cos(VIEW.yaw), s = Math.sin(VIEW.yaw); return [x * c - z * s, y, x * s + z * c]; })();
const toward = (p: Vec3): Vec3 => [p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]];
/** Smallest difference between two angles, in degrees. */
const apart = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);

describe('the turning bar on the input hub', () => {
  it('stands square to the input tongue, a knob at each end, and turns with the input angle', () => {
    expect(gripAt(0, 1)).toEqual([DRIVE.a.x, DRIVE.a.y + GRIP.r, GRIP.z]);
    const quarter = gripAt(90, 1);
    expect(quarter[0]).toBeCloseTo(DRIVE.a.x - GRIP.r, 12); expect(quarter[1]).toBeCloseTo(DRIVE.a.y, 12);
    for (const d of angles) {
      const [a, b] = GRIP_SIDES.map(side => gripAt(d, side)) as [Vec3, Vec3];
      expect((a[0] + b[0]) / 2).toBeCloseTo(DRIVE.a.x, 12); expect((a[1] + b[1]) / 2).toBeCloseTo(DRIVE.a.y, 12); // the shaft is midway
    }
  });
  it('never meets the middle disc: both knobs stay outside its rim at every offset and angle', () => {
    let gap = Infinity;
    for (const e of OFFSETS) for (const d of angles) for (const side of GRIP_SIDES) {
      const k = gripAt(d, side), c = poseScene(e, d).c;
      gap = Math.min(gap, Math.hypot(k[0] - c[0], k[1] - c[1]) - GRIP.radius - DRIVE.discR);
    }
    expect(gap).toBeGreaterThan(0.5);
  });
  it('clears the output hub in depth, the back panel behind it and the bedplate bolts below it', () => {
    const hubBack = DRIVE.outHubZ - 0.25, discBack = -0.5, panelBolts = DRIVE.panelZ + 0.36; // drive.py: the flange bolts end 0.36 in front of the panel
    expect(GRIP.z + GRIP.radius).toBeLessThan(hubBack);
    const bar = gripBarGeometry(); bar.computeBoundingBox();
    expect(DRIVE.inHubZ + bar.boundingBox!.max.z).toBeLessThan(discBack);
    expect(DRIVE.inHubZ + bar.boundingBox!.min.z).toBeGreaterThan(panelBolts);
    expect(DRIVE.a.y - GRIP.r - GRIP.radius).toBeGreaterThan(1.45); // drive.py: the anchor bolts on the pad end at y = 1.45
  });
  it('is drawn where gripAt says: the bar and its pins end at the knobs', () => {
    const bar = gripBarGeometry(), pin = gripPinGeometry(), knob = gripKnobGeometry();
    for (const g of [bar, pin, knob]) g.computeBoundingBox();
    expect(bar.boundingBox!.max.y).toBeCloseTo(GRIP.r + GRIP.barWidth / 2, 1); expect(bar.boundingBox!.min.y).toBeCloseTo(-GRIP.r - GRIP.barWidth / 2, 1);
    expect(pin.boundingBox!.min.z).toBeCloseTo(DRIVE.inHubZ, 5); expect(pin.boundingBox!.max.z).toBeCloseTo(GRIP.z, 5);
    expect(knob.boundingBox!.max.y).toBeCloseTo(GRIP.radius, 5);
  });
  it('can be seen from the station camera: at every offset and angle the line of sight to at least one knob is clear', () => {
    let hidden = 0;
    for (const e of OFFSETS) for (const d of angles) {
      const p = poseScene(e, d);
      // what stands in front of a knob, as round plates: the disc's front face, both faces of the output hub, and the end of the output shaft
      const plates = [{ c: p.c, z: 0.5, r: DRIVE.discR }, { c: p.b, z: DRIVE.outHubZ - 0.25, r: DRIVE.hubR }, { c: p.b, z: DRIVE.outHubZ + 0.25, r: DRIVE.hubR }, { c: p.b, z: 3.8, r: 0.6 }];
      const clear = GRIP_SIDES.map(side => { const k = gripAt(d, side); return plates.every(o => { const at = rayOnPlane(eye, toward(k), o.z)!; return Math.hypot(at[0] - o.c[0], at[1] - o.c[1]) > o.r; }); });
      expect(clear.some(Boolean), `${e} mm, ${d} degrees`).toBe(true);
      if (!clear.every(Boolean)) hidden++;
    }
    expect(hidden).toBeGreaterThan(0); // the reason there are two: one alone would be lost behind the output hub
  });
  it('stays on the stage and left of the floating panel (which starts at 60% of the width) at the stage\'s own shape', () => {
    for (const d of angles) for (const side of GRIP_SIDES) { const at = project(gripAt(d, side), 1.6); expect(at.x).toBeGreaterThan(0.03); expect(at.x).toBeLessThan(0.58); expect(at.y).toBeGreaterThan(0.03); expect(at.y).toBeLessThan(0.97); }
  });
});

describe('a hand on a knob', () => {
  /** The pointer's angle about the input shaft when it is over a point of the knob's plane, by the route the scene takes: a ray from the camera, the plane, the pivot. */
  const pointer = (p: Vec3) => angleAbout([DRIVE.a.x, DRIVE.a.y], rayOnPlane(eye, toward(p), GRIP.z)!, GRIP.dead)!;
  it('asks for the angle the knob is carried to, from either knob, without a jump when it is taken hold of', () => {
    for (const side of GRIP_SIDES) for (const from of [0, 60, 200]) {
      const grab = startGrab(from, pointer(gripAt(from, side)));
      expect(apart(dragTo(grab, pointer(gripAt(from, side))), from)).toBeLessThan(1e-9);
      for (const turn of [10, 75, -40]) expect(apart(dragTo(grab, pointer(gripAt(from + turn, side))), from + turn)).toBeLessThan(1e-9);
    }
  });
  it('keeps the angle when the pointer runs further out or in along the same line, and gives none at the shaft', () => {
    expect(apart(pointer(gripAt(130, 1, 9)), pointer(gripAt(130, 1, 3)))).toBeLessThan(1e-9);
    expect(angleAbout([DRIVE.a.x, DRIVE.a.y], [DRIVE.a.x + 0.5, DRIVE.a.y], GRIP.dead)).toBeNull();
  });
  it('gives the same state as the slider: a full turn by hand completes the test', () => {
    let hand: StationSnapshot = startSnapshot, slider: StationSnapshot = startSnapshot;
    const grab = startGrab(hand.deg, pointer(gripAt(hand.deg, 1)));
    for (let i = 1; i <= 24; i++) {
      const d = startSnapshot.deg + 15 * i;
      hand = apply(hand, turnTo(hand, dragTo(grab, pointer(gripAt(d, 1))))); slider = apply(slider, turnTo(slider, d));
      expect(apart(hand.deg, slider.deg)).toBeLessThan(1e-6);
    }
    expect(hand.records).toEqual(slider.records);
    expect(outcome(hand)).toBe(outcome(slider)); expect(outcome(hand)).not.toBe('');
  });
});

describe('the parts drawn apart', () => {
  it('moves parts along the shafts only, in the order they stack, with a gap between them, and by nothing when together', () => {
    const p: Vec3 = [1, 2, 3];
    for (const part of ['input', 'disc', 'output', 'frame'] as const) { expect(drawnAt(p, part, false)).toEqual(p); expect(drawnAt(p, part, true).slice(0, 2)).toEqual([1, 2]); }
    const s = shiftOf(true);
    expect(s.input).toBe(0); expect(s.frame).toBe(0);
    // the front of the input tongue (z = -0.1) to the back of the disc (-0.5), and the front of the disc (0.5) to the back of the output tongue (0.1)
    expect(-0.5 + s.disc - -0.1).toBeGreaterThan(1); expect(0.1 + s.output - (0.5 + s.disc)).toBeGreaterThan(1);
  });
  it('opens and closes without touching the angle, the offset, the readings, the records or the drawn pose', () => {
    for (const e of OFFSETS) for (const d of [0, 60, 137.4, 300]) {
      const s = apply(apply(apply(startSnapshot, setGuess(startSnapshot, 'same')), { offset: e }), { deg: d, circle: true });
      const open = apply(s, toggleApart(s)), closed = apply(open, toggleApart(open));
      expect(toggleApart(s)).toEqual({ apart: true }); // the patch holds nothing else
      expect(open).toEqual({ ...s, apart: true }); expect(open.records).toBe(s.records);
      expect([readout(open.deg), slide(open.offset, open.deg), outcome(open), poseScene(open.offset, open.deg)]).toEqual([readout(s.deg), slide(s.offset, s.deg), outcome(s), poseScene(s.offset, s.deg)]);
      expect(closed).toEqual(s);
      for (const l of LABELS) expect(drawnAt(l.anchor(e, d), l.id, closed.apart)).toEqual(l.anchor(e, d));
    }
  });
  it('goes together again in the same step as any change of the machine, and stays open for what is only on show', () => {
    const open = apply(startSnapshot, toggleApart(startSnapshot));
    const turned = apply(open, turnTo(open, 75));
    expect(turned.apart).toBe(false); expect(turned).toEqual(apply(startSnapshot, turnTo(startSnapshot, 75)));
    expect(apply(open, chooseOffset(open, 30))).toEqual(apply(startSnapshot, chooseOffset(startSnapshot, 30)));
    expect(apply(open, toggleCircle(open)).apart).toBe(true); expect(apply(open, setGuess(open, 'same')).apart).toBe(true);
    expect(turnTo(startSnapshot, 75)).not.toHaveProperty('apart'); // nothing to put together: the patch is as it was
    const store = createDriveStore(); store.set(toggleApart(store.get())); resetStation(store);
    expect(store.get()).toEqual(startSnapshot); expect(startSnapshot.apart).toBe(false);
  });
  it('is seen from a camera inside the look-around limits, turned to the side, with every part on the stage', () => {
    const c = clampView(HOME, APART_VIEW);
    for (const i of [0, 1, 2]) { expect(c.eye[i]).toBeCloseTo(APART_VIEW.eye[i]!, 9); expect(c.target[i]).toBeCloseTo(APART_VIEW.target[i]!, 9); }
    expect(homeView(HOME)).not.toEqual(APART_VIEW);
    for (const e of OFFSETS) for (const d of angles) for (const aspect of [1.6, 0.97]) for (const l of LABELS) {
      const at = project(drawnAt(l.anchor(e, d), l.id, true), aspect, APART_VIEW);
      expect(at.x).toBeGreaterThan(0.02); expect(at.x).toBeLessThan(0.98); expect(at.y).toBeGreaterThan(0.02); expect(at.y).toBeLessThan(0.98);
    }
  });
});
