// 3D scene of the fixture bay (chapter SSOT PV11, R2, R3, R5). Two kinds of part:
//  - the static fixture (table, upright tooling plate, the two pedestals that carry the fixed pins, a toggle clamp, a dial gauge) is one baked
//    casting, authored in Blender from primitives (assets/src/table.py) and exported as a glTF with an albedo map and an occlusion/roughness/metalness map;
//  - the rig (flat bars, bushings, pins, hand knobs) is built in code from the topic model's poses (geometry.ts), because it changes with the learner's choice.
// The room behind the table is a rendered backdrop (assets/fixture-bay-plate.jpg) drawn with the same fixed camera (fixtureView.ts).
// The scene owns no solver and no clock: every pose comes from mechanisms.ts through poseOf, driven by the station store.
import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Mesh as ThreeMesh } from 'three';
import type { Group } from 'three';
import { Backdrop, ShadowFloor, noHit, useBakedCasting, useFootprint } from '../../src/shared/plant/stageParts';
import { TurnGrab } from '../../src/shared/plant/TurnGrab';
import { ViewRig } from '../../src/shared/plant/ViewRig';
import { getGrain } from '../../src/shared/plant/grain';
import { useRung } from '../../src/shared/plant/rungContext';
import { barGeometry, bushingGeometry, headGeometry, knobGeometry, markRingGeometry, shaftGeometry, spacerGeometry } from './geometry';
import { BARS, FIXED_PINS, FIXTURE, HAND_PINS, VIEW, pinLayers, pinTopZ, sceneJoints, HOME } from './fixtureView';
import type { BarRole } from './fixtureView';
import { fixtureSession } from './plantStore';
import { dragHand, mechanismOf, sharedPinLetters } from './station';
import type { RigId } from './station';
import castingUrl from './assets/fixture-table.glb?gz';
import castingBaseUrl from './assets/fixture-table-base.jpg?url';
import castingOrmUrl from './assets/fixture-table-orm.jpg?url';
import plateUrl from './assets/fixture-bay-plate.jpg?url';

// Role colours (chapter SSOT X2): input blue, coupler teal, output violet; the brace is the marker colour. Materials by class (R4), all with the same fine grain.
const grain = getGrain();
const grained = <T extends object>(m: T, bumpScale: number) => ({ ...m, bumpMap: grain, bumpScale });
const paint: Record<BarRole, string> = { input: '#2559DB', coupler: '#0F766E', output: '#7C3AED', brace: '#C2570C' };
const material = {
  bar: (role: BarRole) => grained({ color: paint[role], metalness: 0.2, roughness: 0.4 }, 0.3),
  steel: grained({ color: '#C9D0D8', metalness: 1, roughness: 0.28 }, 0.2),
  brass: grained({ color: '#B9853A', metalness: 1, roughness: 0.3 }, 0.2),
  knob: grained({ color: '#FACC15', metalness: 0.1, roughness: 0.45 }, 0.3),
  mark: { color: '#F59E0B', emissive: '#F59E0B', emissiveIntensity: 0.5, metalness: 0, roughness: 0.5 },
} as const;

/** The yellow knob on a hand pin (knobGeometry): its middle above the bar face it stands on, and its radius. */
const KNOB = { mid: 0.3, radius: 0.4 } as const;
/** Everything that depends on the rig: bars, bushings, pins, spacers, knobs. Poses are applied every frame from the store. */
function Rig({ rig }: { rig: RigId }) {
  const defs = BARS[rig], root = useRef<Group>(null), bars = useRef<(Group | null)[]>([]), pins = useRef<Record<string, Group | null>>({}), rings = useRef<Record<string, Group | null>>({});
  const joints = useMemo(() => {
    const letters = new Set<string>();
    for (const b of defs) { letters.add(b.from); letters.add(b.to); }
    return [...letters];
  }, [defs]);
  const start = sceneJoints(rig, fixtureSession.get().values[rig])!;
  const lengths = useMemo(() => defs.map(b => {
    const p = start[b.from]!, q = start[b.to]!;
    return Math.hypot(q[0] - p[0], q[1] - p[1]);
  }), [defs]); // the bar lengths are constants of the rig; only the angles change
  const shared = useMemo(() => new Set(sharedPinLetters(rig)), [rig]);
  const barG = useMemo(() => lengths.map(barGeometry), [lengths]), bushG = useMemo(bushingGeometry, []), ringG = useMemo(markRingGeometry, []);
  const pinParts = useMemo(() => joints.map(id => {
    const fixed = FIXED_PINS[rig].includes(id), layers = pinLayers(rig, id), top = pinTopZ(rig, id);
    const bottom = fixed ? FIXTURE.pedestalTop - 0.08 : FIXTURE.layerZ[layers[0]!]! - FIXTURE.thick / 2 - 0.04;
    const spacers: [number, number][] = [];
    // A standoff wherever a bar sits clear of what is below it: the pedestal for a fixed pin, or a lower bar at a pin that skips layers.
    let prev: number | null = fixed ? FIXTURE.pedestalTop : null;
    for (const l of layers) {
      const lo = FIXTURE.layerZ[l]! - FIXTURE.thick / 2, hi = FIXTURE.layerZ[l]! + FIXTURE.thick / 2;
      if (prev !== null && lo - prev > 0.12) spacers.push([prev, lo]);
      prev = hi;
    }
    // A hand pin carries the yellow knob. Its hand is the slider of the same number, and it turns about the fixed pin of the same number (B about A; in the five-bar also D about E).
    const hand = HAND_PINS[rig].indexOf(id), about = hand < 0 ? undefined : start[FIXED_PINS[rig][hand]!];
    return { id, top, shaft: shaftGeometry(bottom, top + 0.03), head: hand >= 0 ? knobGeometry(top) : headGeometry(top), spacers: spacers.map(([a, b]) => spacerGeometry(a, b)), hand, about };
  }), [rig, joints]);
  useEffect(() => () => { [...barG, bushG, ringG].forEach(g => g.dispose()); pinParts.forEach(p => { p.shaft.dispose(); p.head.dispose(); p.spacers.forEach(g => g.dispose()); }); }, [barG, bushG, ringG, pinParts]);
  useEffect(() => {
    root.current?.traverse(node => { const m = node as ThreeMesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  }, [rig]);

  useFrame(() => {
    const snap = fixtureSession.get(), joint = sceneJoints(rig, snap.values[rig]) ?? sceneJoints(rig, mechanismOf(rig).handles.map(h => h.start))!;
    defs.forEach((b, i) => {
      const node = bars.current[i], p = joint[b.from]!, q = joint[b.to]!;
      if (!node) return;
      node.position.set((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, FIXTURE.layerZ[b.layer]!);
      node.rotation.z = Math.atan2(q[1] - p[1], q[0] - p[0]);
    });
    for (const id of joints) {
      const node = pins.current[id], p = joint[id]!;
      if (node) node.position.set(p[0], p[1], 0);
      const ring = rings.current[id];
      if (ring) { ring.position.set(p[0], p[1], pinTopZ(rig, id) + 0.1); ring.visible = snap.counting && shared.has(id); }
    }
  });
  return <group ref={root}>
    {defs.map((b, i) => <group key={b.id} ref={n => { bars.current[i] = n; }}>
      <mesh geometry={barG[i]!}><meshStandardMaterial {...material.bar(b.role)} /></mesh>
      {[-1, 1].map(side => <mesh key={side} geometry={bushG} position={[side * lengths[i]! / 2, 0, 0]}><meshStandardMaterial {...material.brass} /></mesh>)}
    </group>)}
    {pinParts.map(p => <group key={p.id} ref={n => { pins.current[p.id] = n; }}>
      <mesh geometry={p.shaft}><meshStandardMaterial {...material.steel} /></mesh>
      <mesh geometry={p.head}><meshStandardMaterial {...(p.hand >= 0 ? material.knob : material.steel)} /></mesh>
      {/* the hand on the machine (plan item P2-2): an invisible target on the knob. The pointer's angle about the fixed pin goes to the station's dragHand,
          which moves the hand as its slider does and refuses a reach the bars cannot make. */}
      {p.hand >= 0 && p.about && <group position={[0, 0, p.top + KNOB.mid]}><TurnGrab frame={root} pivot={[p.about[0], p.about[1]]} planeZ={p.top + KNOB.mid} gripRadius={KNOB.radius} deadRadius={0.5}
        angle={() => { const s = fixtureSession.get(); return s.values[s.rig][p.hand] ?? 0; }} onTurn={degrees => fixtureSession.set(dragHand(fixtureSession.get(), p.hand, degrees))} /></group>}
      {p.spacers.map((g, k) => <mesh key={k} geometry={g}><meshStandardMaterial {...material.steel} /></mesh>)}
    </group>)}
    {joints.map(id => <group key={'ring' + id} ref={n => { rings.current[id] = n; }} visible={false}><mesh geometry={ringG} raycast={noHit}><meshStandardMaterial {...material.mark} /></mesh></group>)}
  </group>;
}

function Table() {
  const casting = useBakedCasting({ glb: castingUrl, base: castingBaseUrl, orm: castingOrmUrl }, 'frame');
  const footprint = useFootprint();
  const rig = useSyncExternalStore(fixtureSession.subscribe, () => fixtureSession.get().rig);
  const { invalidate } = useThree();
  // While paused the stage draws on demand, so any station change asks for one frame.
  useEffect(() => fixtureSession.subscribe(() => invalidate()), [invalidate]);
  return <group rotation={[0, VIEW.yaw, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3, 0.02, 0]} scale={[17, 8, 1]} raycast={noHit}><planeGeometry /><meshBasicMaterial map={footprint} transparent opacity={0.55} depthWrite={false} /></mesh>
    <primitive object={casting} scale={10} />
    <Rig key={rig} rig={rig} />
  </group>;
}

// Display envelope for orbit and fit, in the local machine frame. Includes clearance for moving parts.
const inspectionBox = { centre: [3, 8.6, 0], halfSize: [8.4, 8.7, 3.5] } as const;

export default function PlantScene() {
  useRung(); // the rung changes the lighting the stage supplies; the scene reads it through the casting and the shadow floor
  // The station camera (the view file): the one the backdrop was rendered with, plus the limited look-around the learner can switch on (ViewRig).
  return <><ViewRig home={HOME} box={inspectionBox} /><Backdrop url={plateUrl} plateAspect={VIEW.plateAspect} /><ShadowFloor /><Table /></>;
}
