// 3D scene of the drive line (chapter SSOT PV11, R2, R3, R5). Two kinds of part:
//  - the static frame (bedplate, the tall back panel with its bolted frame, the motor flange and collar the input shaft comes through, two feet) is one baked casting,
//    authored in Blender from primitives (assets/src/drive.py) and exported as a glTF with an albedo map and an occlusion/roughness/metalness map;
//  - the moving parts (input hub with its tongue, middle disc with a slot on each face, output hub with its tongue, both shafts) are built in code from the topic model's poses (geometry.ts).
// The room behind the machine is a rendered backdrop (assets/drive-house-plate.jpg) drawn with the same fixed camera (driveView.ts).
// The scene owns no solver and no clock: every pose comes from model.ts through station.ts, driven by the station store.
import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Mesh as ThreeMesh } from 'three';
import type { Group } from 'three';
import { Backdrop, ShadowFloor, noHit, useBakedCasting, useFootprint } from '../../src/shared/plant/stageParts';
import { ViewRig } from '../../src/shared/plant/ViewRig';
import { getGrain } from '../../src/shared/plant/grain';
import { useRung } from '../../src/shared/plant/rungContext';
import { DRIVE, HOME, VIEW, poseScene } from './driveView';
import { centreGeometry, circleGeometry, discParts, hubGeometry, markGeometry, shaftGeometry, tongueGeometry } from './geometry';
import { driveSession } from './plantStore';
import { DEG, outputDeg } from './station';
import castingUrl from './assets/drive-casting.glb?gz';
import castingBaseUrl from './assets/drive-casting-base.jpg?url';
import castingOrmUrl from './assets/drive-casting-orm.jpg?url';
import plateUrl from './assets/drive-house-plate.jpg?url';

// Role colours (chapter SSOT X2): input blue, middle disc teal, output violet. Materials by class (R4), all with the same fine grain.
const grain = getGrain();
const grained = <T extends object>(m: T, bumpScale: number) => ({ ...m, bumpMap: grain, bumpScale });
const material = {
  input: grained({ color: '#2559DB', metalness: 0.2, roughness: 0.4 }, 0.3),
  disc: grained({ color: '#0F766E', metalness: 0.25, roughness: 0.4 }, 0.3),
  output: grained({ color: '#7C3AED', metalness: 0.25, roughness: 0.4 }, 0.3),
  steel: grained({ color: '#C9D0D8', metalness: 1, roughness: 0.28 }, 0.2),
  mark: grained({ color: '#FACC15', metalness: 0.1, roughness: 0.45 }, 0.3),
  path: { color: '#F59E0B', emissive: '#F59E0B', emissiveIntensity: 0.5, metalness: 0, roughness: 0.5, transparent: true, opacity: 0.9 },
} as const;
const { inHubZ, outHubZ, panelZ } = DRIVE;

/** Everything that depends on the offset: the circle of the disc centre. Poses are applied every frame from the store. */
function Machine({ offset }: { offset: number }) {
  const root = useRef<Group>(null), inHub = useRef<Group>(null), disc = useRef<Group>(null), outHub = useRef<Group>(null), ring = useRef<Group>(null), dot = useRef<Group>(null);
  const g = useMemo(() => ({
    hub: hubGeometry(), tongue: tongueGeometry(), disc: discParts(), mark: markGeometry(),
    inShaft: shaftGeometry(panelZ + 0.1, inHubZ - 0.25, 0.6), outShaft: shaftGeometry(outHubZ + 0.25, 3.8, 0.6),
    ring: circleGeometry(offset * DRIVE.k), centre: centreGeometry(),
  }), [offset]);
  useEffect(() => () => { const { disc: d, ...rest } = g; [...Object.values(rest), d.back, d.core, d.front].forEach(x => x.dispose()); }, [g]);
  useEffect(() => {
    root.current?.traverse(node => { const m = node as ThreeMesh; if (m.isMesh && !m.userData.flat) { m.castShadow = true; m.receiveShadow = true; } });
  }, [offset]);
  useFrame(() => {
    const snap = driveSession.get(), q = snap.deg * DEG, pose = poseScene(offset, snap.deg);
    if (inHub.current) inHub.current.rotation.z = q;
    if (disc.current) { disc.current.position.set(pose.c[0], pose.c[1], 0); disc.current.rotation.z = q; }
    if (outHub.current) { outHub.current.position.set(pose.b[0], pose.b[1], 0); outHub.current.rotation.z = outputDeg(snap.deg) * DEG; }
    if (ring.current) { ring.current.visible = snap.circle; ring.current.position.set((pose.a[0] + pose.b[0]) / 2, pose.a[1], 1.7); }
    if (dot.current) { dot.current.visible = snap.circle; dot.current.position.set(pose.c[0], pose.c[1], 1.7); }
  });
  const A = poseScene(offset, 0).a;
  return <group ref={root}>
    <group ref={inHub} position={[A[0], A[1], 0]}>
      <mesh geometry={g.inShaft}><meshStandardMaterial {...material.steel} /></mesh>
      <mesh geometry={g.hub} position={[0, 0, inHubZ]}><meshStandardMaterial {...material.input} /></mesh>
      <mesh geometry={g.tongue} position={[0, 0, inHubZ + 0.25 + 0.425]}><meshStandardMaterial {...material.input} /></mesh>
      <mesh geometry={g.mark} position={[DRIVE.hubR - 0.55, 0, inHubZ + 0.25 + 0.15]}><meshStandardMaterial {...material.mark} /></mesh>
    </group>
    <group ref={disc}>
      <mesh geometry={g.disc.back}><meshStandardMaterial {...material.disc} /></mesh>
      <mesh geometry={g.disc.core}><meshStandardMaterial {...material.disc} /></mesh>
      <mesh geometry={g.disc.front}><meshStandardMaterial {...material.disc} /></mesh>
    </group>
    <group ref={outHub}>
      <mesh geometry={g.outShaft}><meshStandardMaterial {...material.steel} /></mesh>
      <mesh geometry={g.hub} position={[0, 0, outHubZ]}><meshStandardMaterial {...material.output} /></mesh>
      <mesh geometry={g.tongue} position={[0, 0, outHubZ - 0.25 - 0.425]} rotation={[0, 0, Math.PI / 2]}><meshStandardMaterial {...material.output} /></mesh>
      <mesh geometry={g.mark} position={[DRIVE.hubR - 0.55, 0, outHubZ + 0.25 + 0.15]}><meshStandardMaterial {...material.mark} /></mesh>
    </group>
    {/* the circle of the disc centre and the centre itself, in front of everything; shown on request */}
    <group ref={ring} visible={false}><mesh geometry={g.ring} raycast={noHit} userData={{ flat: true }}><meshStandardMaterial {...material.path} /></mesh></group>
    <group ref={dot} visible={false}><mesh geometry={g.centre} raycast={noHit} userData={{ flat: true }}><meshStandardMaterial {...material.path} /></mesh></group>
  </group>;
}

function Drive() {
  const casting = useBakedCasting({ glb: castingUrl, base: castingBaseUrl, orm: castingOrmUrl }, 'frame');
  const footprint = useFootprint();
  const offset = useSyncExternalStore(driveSession.subscribe, () => driveSession.get().offset);
  const { invalidate } = useThree();
  // While paused the stage draws on demand, so any station change asks for one frame.
  useEffect(() => driveSession.subscribe(() => invalidate()), [invalidate]);
  return <group rotation={[0, VIEW.yaw, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.5, 0.02, -0.4]} scale={[23, 8.5, 1]} raycast={noHit}><planeGeometry /><meshBasicMaterial map={footprint} transparent opacity={0.55} depthWrite={false} /></mesh>
    <primitive object={casting} scale={10} />
    <Machine key={offset} offset={offset} />
  </group>;
}

// Display envelope for orbit and fit, in the local machine frame. Includes clearance for moving parts.
const inspectionBox = { centre: [2.65, 7.9, -0.35], halfSize: [11.65, 8, 4.05] } as const;

export default function PlantScene() {
  useRung(); // the rung changes the lighting the stage supplies; the scene reads it through the casting and the shadow floor
  // The station camera (the view file): the one the backdrop was rendered with, plus the limited look-around the learner can switch on (ViewRig).
  return <><ViewRig home={HOME} box={inspectionBox} /><Backdrop url={plateUrl} plateAspect={VIEW.plateAspect} /><ShadowFloor /><Drive /></>;
}
