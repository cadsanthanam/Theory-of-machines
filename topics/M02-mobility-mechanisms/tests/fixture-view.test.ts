import { describe, expect, it } from 'vitest';
import { BARS, FIXED_PINS, FIXTURE, HAND_PINS, VIEW, labelsFor, pinLayers, pinTopZ, project, sceneJoints, toScene, verticalFov } from '../fixtureView';
import { mechanismById, poseOf } from '../mechanisms';
import { LAYOUTS } from '../sketches';
import { RIGS, startValues } from '../station';
import type { RigId } from '../station';

describe('the fixed camera', () => {
  it('puts the point the camera looks at in the middle of the stage', () => {
    const p = project([VIEW.target[0] * 1, VIEW.target[1], 0], 1.6);
    // the table is turned by VIEW.yaw, so test the unturned centre through the inverse: the point must at least be near the middle
    expect(Math.abs(p.y - 0.5)).toBeLessThan(0.08);
    expect(p.x).toBeGreaterThan(0.3); expect(p.x).toBeLessThan(0.7);
  });
  it('keeps the whole rig on the stage for every frame at every hand angle', () => {
    for (const rig of RIGS.map(r => r.id)) {
      const h = mechanismById(rig).handles, sweeps = h.length ? [h[0]!.min, (h[0]!.min + h[0]!.max) / 2, h[0]!.max] : [0];
      for (const a of sweeps) {
        const values = h.map((x, i) => (i === 0 ? a : x.start)), joints = sceneJoints(rig, values);
        if (!joints) continue; // an unreachable pose is refused, not drawn
        for (const [id, j] of Object.entries(joints)) {
          const p = project(j, 1.6);
          expect(p.x, `${rig} ${id}`).toBeGreaterThan(0.1); expect(p.x).toBeLessThan(0.9);
          expect(p.y, `${rig} ${id}`).toBeGreaterThan(0.05); expect(p.y).toBeLessThan(0.8);
        }
      }
    }
  });
  it('gives a narrower vertical field on a wider stage', () => expect(verticalFov(2)).toBeLessThan(verticalFov(1.2)));
});

describe('the fixture', () => {
  it('puts fixed pin A at the pivot and D (or E) 600 mm along: 4 drawing units of 150 mm', () => {
    const j = sceneJoints('fourbar', startValues('fourbar'))!;
    expect(j.A).toEqual([FIXTURE.pivot.x, FIXTURE.pivot.y, 0]);
    expect(j.D![0]).toBeCloseTo(6, 9); expect(j.D![1]).toBeCloseTo(FIXTURE.pivot.y, 9);
    expect(sceneJoints('fivebar', startValues('fivebar'))!.E![0]).toBeCloseTo(6, 9);
  });
  it('scales the model pose without changing it: bar lengths are the model lengths times the scale', () => {
    const pose = poseOf('fourbar', startValues('fourbar'))!, j = sceneJoints('fourbar', startValues('fourbar'))!;
    const len = (a: [number, number, number] | readonly number[], b: readonly number[]) => Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!);
    expect(len(j.A!, j.B!)).toBeCloseTo(len([pose.joints.A!.x, pose.joints.A!.y], [pose.joints.B!.x, pose.joints.B!.y]) * FIXTURE.scale, 9);
    expect(len(j.B!, j.C!)).toBeCloseTo(3.6 * FIXTURE.scale, 9);   // coupler length of the model
    expect(len(j.C!, j.D!)).toBeCloseTo(2.8 * FIXTURE.scale, 9);   // rocker length of the model
  });
  it('maps a mechanism point to the scene', () => expect(toScene({ x: 1, y: 2 }, 0.5)).toEqual([1.5, FIXTURE.pivot.y + 3, 0.5]));
  it('puts every bar in its own layer, and the layers in front of the pedestal', () => {
    for (const rig of RIGS.map(r => r.id)) {
      const layers = BARS[rig].map(b => b.layer);
      expect(new Set(layers).size).toBe(layers.length);
      expect(FIXTURE.layerZ[0]! - FIXTURE.thick / 2).toBeGreaterThan(FIXTURE.pedestalTop);
    }
  });
  it('has bars that match the model pose: same joint letters, one bar per pose bar (and the brace)', () => {
    for (const rig of RIGS.map(r => r.id) as RigId[]) {
      const pose = poseOf(rig, startValues(rig))!, expected = [...pose.bars, ...(pose.brace ? [pose.brace] : [])].map(([a, b]) => a + b).sort();
      expect(BARS[rig].map(b => b.from + b.to).sort()).toEqual(expected);
    }
  });
  it('fixes the pins the model fixes, and puts the hand knob on the joint a hand turns', () => {
    for (const rig of RIGS.map(r => r.id) as RigId[]) expect([...FIXED_PINS[rig]].sort()).toEqual([...poseOf(rig, startValues(rig))!.pivots].sort());
    expect(HAND_PINS.fourbar).toEqual(['B']); expect(HAND_PINS.fivebar).toEqual(['B', 'D']); expect(HAND_PINS.braced).toEqual([]);
    expect(mechanismById('fivebar').handles.length).toBe(HAND_PINS.fivebar.length);
  });
  it('lets a pin that skips layers be bridged, and puts the head above the topmost bar', () => {
    expect(pinLayers('braced', 'B')).toEqual([0, 1, 3]);
    expect(pinTopZ('braced', 'B')).toBeCloseTo(FIXTURE.layerZ[3] + FIXTURE.thick / 2, 9);
  });
  it('has one label per bar plus the frame, and the frame label says it counts as a link', () => {
    for (const rig of RIGS.map(r => r.id) as RigId[]) {
      const labels = labelsFor(rig);
      expect(labels.length).toBe(BARS[rig].length + 1);
      expect(labels.find(l => l.id === 'frame')!.text).toContain('counts as one link');
    }
  });
  it('calls the parts what the lesson calls them: crank, coupler and rocker, and the five-bar cranks as the hand sliders do (card C1-21)', () => {
    const names = (rig: RigId) => BARS[rig].map(b => b.name), lesson = Object.values(LAYOUTS.F01!.names).map(n => n.replace(/^the /, ''));
    expect(lesson).toEqual(['crank', 'coupler', 'rocker']);
    for (const rig of ['fourbar', 'braced'] as const) lesson.forEach((word, i) => expect(names(rig)[i]!.toLowerCase(), rig).toMatch(new RegExp(`^${word} [a-d]{2}\\b`)));
    expect(names('fourbar')).toEqual(['Crank AB · Hand 1', 'Coupler BC', 'Rocker CD']);
    expect(names('fivebar')).toEqual(['Left crank AB · Hand 1', 'Link BC', 'Link CD', 'Right crank DE · Hand 2']);
    mechanismById('fivebar').handles.forEach((h, i) => expect(names('fivebar').some(n => n.startsWith(h.label.replace(' angle', '')) && n.endsWith(`Hand ${i + 1}`))).toBe(true));
  });
  it('keeps every label clear of the choice panel, which covers the right of an 820 px stage from 0.60 of its width', () => {
    for (const rig of RIGS.map(r => r.id) as RigId[]) for (const l of labelsFor(rig)) {
      const half = (l.text.length * 6.8 + 28) / 2 / 820; // the chip width the overlay reckons with (PlantOverlay.tsx)
      expect(project(l.chip, 1.6).x + half, `${rig} ${l.id}`).toBeLessThan(0.605);
    }
  });
  it('keeps every label chip on the stage at the phone and desktop shape', () => {
    for (const aspect of [1.6, 1.0]) for (const rig of RIGS.map(r => r.id) as RigId[]) for (const l of labelsFor(rig)) {
      const p = project(l.chip, aspect);
      expect(p.y, `${rig} ${l.id}`).toBeGreaterThan(-0.05); expect(p.y).toBeLessThan(1);
    }
  });
});
