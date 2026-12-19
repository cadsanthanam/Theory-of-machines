// 3D scene of the Assembly line (station 1, chapter SSOT PV11, R2, R3, R5): the station 4 engine, drawn by station 4's own scene parts (the baked casting, the room
// plate and the live crank, rod and piston), plus an amber marker on the joint the learner has chosen. The scene owns no solver and no clock: every pose comes from the
// M04 model through poseMm, driven by this station's store.
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BoxGeometry, RingGeometry } from 'three';
import type { Group } from 'three';
import { Backdrop, ShadowFloor } from '../../src/shared/plant/stageParts';
import { ViewRig } from '../../src/shared/plant/ViewRig';
import { useRung } from '../../src/shared/plant/rungContext';
import { Engine } from '../M04-single-slider-crank-inversions/PlantScene';
import type { EngineFeed } from '../M04-single-slider-crank-inversions/PlantScene';
import { ENGINE, HOME, VIEW, poseMm, toScene } from '../M04-single-slider-crank-inversions/engineView';
import plateUrl from '../M04-single-slider-crank-inversions/assets/engine-house-plate.jpg?url';
import { innerMm, outerMm } from '../M04-single-slider-crank-inversions/station';
import { jointSession } from './plantStore';
import { CRANK_MM, turnTo } from './station';

// Station 4's engine at its start crank, driven by this station's angle. The stroke markers are not used here.
// The learner can take hold of the knob on the crank pin (plan item P2-2): the drag goes through this station's own turnTo, as its slider and Play do.
const feed: EngineFeed = {
  get: () => ({ crank: CRANK_MM, deg: jointSession.get().deg, stroke: false }), subscribe: jointSession.subscribe,
  turn: degrees => jointSession.set(turnTo(jointSession.get(), degrees)),
};
const amber = { color: '#F59E0B', emissive: '#F59E0B', emissiveIntensity: 0.6, metalness: 0, roughness: 0.5 } as const;

/** The chosen joint, marked in amber: a ring round the pin of a turning joint, a bar along the line the piston slides on for the sliding one. */
function JointMarker() {
  const ring = useRef<Group>(null), bar = useRef<Group>(null);
  const g = useMemo(() => ({ ring: new RingGeometry(0.62, 0.82, 48), bar: new BoxGeometry(1, 0.16, 0.16) }), []);
  useFrame(() => {
    const snap = jointSession.get(), pose = poseMm(CRANK_MM, snap.deg);
    const at = snap.joint === 'crankpin' ? toScene(pose.a[0], pose.a[1], 0.95) : snap.joint === 'pistonpin' ? toScene(pose.b[0], pose.b[1], 0.95) : null;
    if (ring.current) { ring.current.visible = at !== null; if (at) ring.current.position.set(at[0], at[1], at[2]); }
    if (bar.current) {
      bar.current.visible = snap.joint === 'cylinder';
      // from the inner to the outer end of the piston's travel, under the cylinder, as the stroke gauge of station 4 stands
      const x0 = toScene(innerMm(CRANK_MM), 0)[0], x1 = toScene(outerMm(CRANK_MM), 0)[0];
      bar.current.position.set((x0 + x1) / 2, ENGINE.o.y - 2.9, 0.9); bar.current.scale.set(x1 - x0, 1, 1);
    }
  });
  return <>
    <group ref={ring} visible={false}><mesh geometry={g.ring}><meshStandardMaterial {...amber} /></mesh></group>
    <group ref={bar} visible={false}><mesh geometry={g.bar}><meshStandardMaterial {...amber} /></mesh></group>
  </>;
}

// Display envelope for orbit and fit, in the local machine frame. Includes clearance for moving parts.
const inspectionBox = { centre: [0, 7.15, 0], halfSize: [8.75, 7.25, 2.75] } as const;

export default function PlantScene() {
  useRung(); // the rung changes the lighting the stage supplies
  return <><ViewRig home={HOME} box={inspectionBox} /><Backdrop url={plateUrl} plateAspect={VIEW.plateAspect} /><ShadowFloor /><Engine feed={feed}><JointMarker /></Engine></>;
}
