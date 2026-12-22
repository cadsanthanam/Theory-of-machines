import { describe, expect, it } from 'vitest';
import { MIN_TARGET_PX, distanceToPiece, pickPart } from '../../src/shared/plant/picking';
import type { PickShape, Px } from '../../src/shared/plant/picking';
import { TAP_SLOP_PX, namePart, plantPick } from '../../src/shared/plant/pickStore';
import type { PartInfo } from '../../src/shared/plant/pickStore';
import * as m02 from '../../topics/M02-mobility-mechanisms/fixtureView';
import { poseOf } from '../../topics/M02-mobility-mechanisms/mechanisms';
import { RIGS, mechanismOf } from '../../topics/M02-mobility-mechanisms/station';
import * as m03 from '../../topics/M03-four-bar/beamView';
import * as m04 from '../../topics/M04-single-slider-crank-inversions/engineView';
import * as m06 from '../../topics/M06-double-slider-inversions/driveView';
import * as m07 from '../../topics/M07-special-linkages/clampView';
import { HANDLE } from '../../topics/M07-special-linkages/geometry';
import * as m08 from '../../topics/M08-mechanism-synthesis/pivotView';
import { startSnapshot as pivotStart } from '../../topics/M08-mechanism-synthesis/station';

// Tap a part to name it (chapter SSOT PV6; plan item P2-4): the arithmetic of the tap, and what every station gives it.
describe('which part a tap is on', () => {
  it('measures the distance from a point to a line piece, and to a spot', () => {
    expect(distanceToPiece([5, 3], [0, 0], [10, 0])).toBeCloseTo(3, 12); // above the middle
    expect(distanceToPiece([-3, 4], [0, 0], [10, 0])).toBeCloseTo(5, 12); // beyond the near end: to that end
    expect(distanceToPiece([13, 4], [0, 0], [10, 0])).toBeCloseTo(5, 12); // beyond the far end
    expect(distanceToPiece([3, 4], [0, 0], [0, 0])).toBeCloseTo(5, 12); // a spot
  });
  const rod: PickShape = { id: 'rod', pieces: [[[100, 100], [300, 100]]] }, frame: PickShape = { id: 'frame', pieces: [[[100, 160], [300, 160]]] };
  it('makes every piece a target 44 px across: 22 px each side and no further', () => {
    expect(MIN_TARGET_PX).toBe(44);
    expect(pickPart([200, 122], [rod])).toBe('rod'); expect(pickPart([200, 78], [rod])).toBe('rod');
    expect(pickPart([200, 122.5], [rod])).toBeNull(); expect(pickPart([78, 100], [rod])).toBe('rod'); expect(pickPart([77, 100], [rod])).toBeNull();
  });
  it('names the nearest part, and the first listed when two are equally near', () => {
    expect(pickPart([200, 125], [rod, frame])).toBeNull(); // 25 from the rod, 35 from the frame
    expect(pickPart([200, 140], [rod, frame])).toBe('frame'); // 40 and 20
    expect(pickPart([200, 115], [frame, rod])).toBe('rod');
    const twin: PickShape = { id: 'twin', pieces: rod.pieces };
    expect(pickPart([200, 105], [rod, twin])).toBe('rod'); expect(pickPart([200, 105], [twin, rod])).toBe('twin');
    expect(pickPart([10, 10], [])).toBeNull();
  });
  it('keeps the named part in one small store, and lets go of it', () => {
    const parts: PartInfo[] = [{ id: 'a', name: 'A', role: 'It turns.' }];
    namePart(parts, 'a'); expect(plantPick.get().part).toEqual(parts[0]);
    namePart(parts, 'zz'); expect(plantPick.get().part).toBeNull();
    namePart(parts, 'a'); namePart(parts, null); expect(plantPick.get().part).toBeNull();
    expect(TAP_SLOP_PX).toBeLessThan(MIN_TARGET_PX / 2); // a tap may wobble, but by less than half a target
  });
});

type V3 = readonly [number, number, number];
interface Station { name: string; parts: readonly PartInfo[]; project: (p: V3, aspect: number) => { x: number; y: number }; poses: readonly { label: string; items: readonly { id: string; anchor: V3; reach: readonly (readonly [V3, V3])[] }[] }[] }
const STAGE = { w: 820, h: 512 }, ASPECT = STAGE.w / STAGE.h;
const stations: Station[] = [
  { name: 'M04 engine', parts: m04.PARTS, project: m04.project, poses: [0, 60, 135, 180, 270].map(d => { const p = m04.poseMm(40, d); return { label: `${d} deg`, items: m04.LABELS.map(l => ({ id: l.id, anchor: l.anchor(p), reach: l.reach(p) })) }; }) },
  { name: 'M03 beam engine', parts: m03.PARTS, project: m03.project, poses: [0, 60, 135, 180, 270].map(d => { const p = m03.poseOr(30, d); return { label: `${d} deg`, items: m03.LABELS.map(l => ({ id: l.id, anchor: l.anchor(p), reach: l.reach(p) })) }; }) },
  { name: 'M06 drive line', parts: m06.PARTS, project: m06.project, poses: [[0, 0], [10, 60], [30, 200]].map(([o, d]) => ({ label: `${o} mm ${d} deg`, items: m06.LABELS.map(l => ({ id: l.id, anchor: l.anchor(o!, d!), reach: l.reach(o!, d!) })) })) },
  { name: 'M07 toggle clamp', parts: m07.PARTS, project: m07.project, poses: [0, 5, 55, 105].map(H => ({ label: `${H} deg`, items: m07.LABELS.map(l => ({ id: l.id, anchor: l.anchor(H), reach: l.reach(H) })) })) },
  { name: 'M08 wiper design', parts: m08.PARTS, project: m08.project, poses: [{ label: 'start', items: m08.LABELS.map(l => ({ id: l.id, anchor: l.anchor(pivotStart), reach: l.reach(pivotStart) })) }] },
  ...RIGS.map(r => { const pose = poseOf(r.id, mechanismOf(r.id).handles.map(h => h.start))!; return { name: `M02 fixture, ${r.id}`, parts: m02.partsFor(r.id), project: m02.project, poses: [{ label: 'start', items: m02.labelsFor(r.id).map(l => ({ id: l.id, anchor: l.anchor(pose), reach: l.reach(pose) })) }] }; }),
];

describe('what each station gives the tap', () => {
  for (const s of stations) describe(s.name, () => {
    it('has a name and one plain sentence for every labelled part, with no force or speed in it', () => {
      expect(s.parts.length).toBeGreaterThanOrEqual(4);
      expect(new Set(s.parts.map(p => p.id)).size).toBe(s.parts.length);
      for (const p of s.parts) {
        expect(p.name.length, p.id).toBeGreaterThan(2);
        expect(p.role, p.id).toMatch(/^[A-Z].*\.$/); expect((p.role.match(/\S+/g) ?? []).length, p.id).toBeGreaterThanOrEqual(5);
        expect(p.role, p.id).not.toMatch(/\b(force|torque|speed|fast|slow|press(es|ure)?|load)\b/i);
      }
    });
    it('names a part when its own dot is tapped, in every pose tried, and its pieces are real places on the stage', () => {
      for (const pose of s.poses) {
        const px = (p: V3): Px => { const f = s.project(p, ASPECT); return [f.x * STAGE.w, f.y * STAGE.h]; };
        const shapes: PickShape[] = pose.items.map(i => ({ id: i.id, pieces: [[px(i.anchor), px(i.anchor)], ...i.reach.map(([a, b]) => [px(a), px(b)] as const)] }));
        expect(pose.items.map(i => i.id)).toEqual(s.parts.map(p => p.id));
        for (const shape of shapes) for (const [a, b] of shape.pieces) for (const v of [...a, ...b]) expect(Number.isFinite(v), `${shape.id} ${pose.label}`).toBe(true);
        for (const i of pose.items) expect(pickPart(px(i.anchor), shapes), `${i.id} ${pose.label}`).toBe(i.id);
      }
    });
  });
  it('lets a link be tapped anywhere along it: a point a quarter of the way along the engine\'s rod, 15 px off its line, is the rod', () => {
    const p = m04.poseMm(40, 60), px = (v: V3): Px => { const f = m04.project(v, ASPECT); return [f.x * STAGE.w, f.y * STAGE.h]; };
    const shapes: PickShape[] = m04.LABELS.map(l => ({ id: l.id, pieces: [[px(l.anchor(p)), px(l.anchor(p))], ...l.reach(p).map(([a, b]) => [px(a), px(b)] as const)] }));
    const a = px(m04.toScene(p.a[0], p.a[1])), b = px(m04.toScene(p.b[0], p.b[1])), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const along: Px = [a[0] + (b[0] - a[0]) * 0.3 - ((b[1] - a[1]) / len) * 15, a[1] + (b[1] - a[1]) * 0.3 + ((b[0] - a[0]) / len) * 15];
    expect(pickPart(along, shapes)).toBe('rod');
  });
  it('keeps the clamp handle\'s reach on the real grip (the view file loads no three.js, so the length is held equal here)', () => expect(m07.GRIP_END_MM).toBe(HANDLE.gripTo));
  it('says of a fixture bar only what the rig\'s data says: its pins, the fixed one, and a hand only on an input bar', () => {
    const role = (rig: 'fourbar' | 'braced' | 'fivebar', id: string) => m02.partsFor(rig).find(p => p.id === id)!.role;
    expect(role('fourbar', 'AB')).toBe('A rigid bar pinned at A and B. It counts as one link. Pin A is fixed to the plate. A hand moves the bar by pin B.');
    expect(role('fourbar', 'BC')).toBe('A rigid bar pinned at B and C. It counts as one link.');
    expect(role('braced', 'AB')).toBe('A rigid bar pinned at A and B. It counts as one link. Pin A is fixed to the plate.');
    expect(role('fivebar', 'DE')).toBe('A rigid bar pinned at D and E. It counts as one link. Pin E is fixed to the plate. A hand moves the bar by pin D.');
    expect(role('fivebar', 'frame')).toBe('The plate does not move. It carries the fixed pins A and E.');
  });
});
