// 3D scene of the drive line (chapter SSOT PV11, R2, R3, R5). Two kinds of part:
//  - the static frame (bedplate, the tall back panel with its bolted frame, the motor flange and collar the input shaft comes through, two feet) is one baked casting,
//    authored in Blender from primitives (assets/src/drive.py) and exported as a glTF with an albedo map and an occlusion/roughness/metalness map;
//  - the moving parts (input hub with its tongue and turning bar, middle disc with a slot on each face, output hub with its tongue, both shafts) are built in code from the topic model's poses (geometry.ts).
// The room behind the machine is a rendered backdrop (assets/drive-house-plate.jpg) drawn with the same fixed camera (driveView.ts).
// The scene owns no solver and no clock: every pose comes from model.ts through station.ts, driven by the station store.
import { useEffect, useLayoutEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Mesh as ThreeMesh } from 'three';
import type { Group } from 'three';
import { inspection } from '../../src/shared/plant/inspection';
import { Backdrop, ShadowFloor, noHit, useBakedCasting, useFootprint } from '../../src/shared/plant/stageParts';
import { TurnGrab } from '../../src/shared/plant/TurnGrab';
import { ViewRig } from '../../src/shared/plant/ViewRig';
import { plantView } from '../../src/shared/plant/viewStore';
import { getGrain } from '../../src/shared/plant/grain';
import { useRung } from '../../src/shared/plant/rungContext';
import { APART_VIEW, DRIVE, GRIP, GRIP_SIDES, HOME, VIEW, poseScene, shiftOf } from './driveView';
import { centreGeometry, circleGeometry, discParts, gripBarGeometry, gripKnobGeometry, gripPinGeometry, hubGeometry, markGeometry, shaftGeometry, tongueGeometry } from './geometry';
import { driveSession } from './plantStore';
import { DEG, outputDeg, turnTo } from './station';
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
  // The output hub while the parts are drawn apart: see-through, so its tongue, which faces away from the viewer, shows behind it.
  glass: { color: '#7C3AED', metalness: 0, roughness: 0.35, transparent: true, opacity: 0.32, depthWrite: false },
  path: { color: '#F59E0B', emissive: '#F59E0B', emissiveIntensity: 0.5, metalness: 0, roughness: 0.5, transparent: true, opacity: 0.9 },
} as const;
const { inHubZ, outHubZ, panelZ } = DRIVE;
/** How far in front of the disc's middle the circle and the centre dot stand: in front of the output hub, or just off the disc's face while the parts are drawn apart. */
const PATH_Z = { together: 1.7, apart: 0.62 } as const;
/** The angle a hand asks for goes to the station's own turnTo, exactly as the slider's does. */
const handTurn = (degrees: number) => driveSession.set(turnTo(driveSession.get(), degrees));
const useApart = () => useSyncExternalStore(driveSession.subscribe, () => driveSession.get().apart);

/** Everything that depends on the offset: the circle of the disc centre. Poses are applied every frame from the store. */
function Machine({ offset }: { offset: number }) {
  const root = useRef<Group>(null), inHub = useRef<Group>(null), disc = useRef<Group>(null), outHub = useRef<Group>(null), ring = useRef<Group>(null), dot = useRef<Group>(null);
  const apart = useApart(), { gl } = useThree();
  const g = useMemo(() => ({
    bar: gripBarGeometry(), pin: gripPinGeometry(), knob: gripKnobGeometry(),
    hub: hubGeometry(), tongue: tongueGeometry(), disc: discParts(), mark: markGeometry(),
    inShaft: shaftGeometry(panelZ + 0.1, inHubZ - 0.25, 0.6), outShaft: shaftGeometry(outHubZ + 0.25, 3.8, 0.6),
    ring: circleGeometry(offset * DRIVE.k), centre: centreGeometry(),
  }), [offset]);
  useEffect(() => () => { const { disc: d, ...rest } = g; [...Object.values(rest), d.back, d.core, d.front].forEach(x => x.dispose()); }, [g]);
  useEffect(() => {
    root.current?.traverse(node => { const m = node as ThreeMesh; if (m.isMesh && !m.userData.flat) { m.castShadow = !m.userData.glass; m.receiveShadow = true; } });
  }, [offset, apart]);
  useFrame(() => {
    const snap = driveSession.get(), q = snap.deg * DEG, pose = poseScene(offset, snap.deg);
    // Where the parts are drawn along the shafts. The poses (x, y and the angles) are the model's either way.
    const shift = shiftOf(snap.apart), pathZ = snap.apart ? shift.disc + PATH_Z.apart : PATH_Z.together;
    if (inHub.current) inHub.current.rotation.z = q;
    if (disc.current) { disc.current.position.set(pose.c[0], pose.c[1], shift.disc); disc.current.rotation.z = q; }
    if (outHub.current) { outHub.current.position.set(pose.b[0], pose.b[1], shift.output); outHub.current.rotation.z = outputDeg(snap.deg) * DEG; }
    if (ring.current) { ring.current.visible = snap.circle; ring.current.position.set((pose.a[0] + pose.b[0]) / 2, pose.a[1], pathZ); }
    if (dot.current) { dot.current.visible = snap.circle; dot.current.position.set(pose.c[0], pose.c[1], pathZ); }
    // For the tests: what is drawn now, as the angles of the three parts and their places (scene units).
    const drawn = [inHub, disc, outHub].map(r => { const o = r.current; return o ? [o.rotation.z, o.position.x, o.position.y, o.position.z].map(v => v.toFixed(4)).join(' ') : ''; }).join(' | ');
    if (gl.domElement.dataset.drawn !== drawn) gl.domElement.dataset.drawn = drawn;
  });
  const A = poseScene(offset, 0).a;
  return <group ref={root}>
    <group ref={inHub} position={[A[0], A[1], 0]}>
      <mesh geometry={g.inShaft}><meshStandardMaterial {...material.steel} /></mesh>
      <mesh geometry={g.hub} position={[0, 0, inHubZ]}><meshStandardMaterial {...material.input} /></mesh>
      <mesh geometry={g.tongue} position={[0, 0, inHubZ + 0.25 + 0.425]}><meshStandardMaterial {...material.input} /></mesh>
      <mesh geometry={g.mark} position={[DRIVE.hubR - 0.55, 0, inHubZ + 0.25 + 0.15]}><meshStandardMaterial {...material.mark} /></mesh>
      {/* the hand on the machine (plan item P2-2): a turning bar with a knob at each end, and an invisible target on each knob. It reads the pointer's angle about the
          input shaft and passes it on; the station's turnTo does the rest. The knobs rest while the parts are drawn apart. */}
      <mesh geometry={g.bar} position={[0, 0, inHubZ]}><meshStandardMaterial {...material.input} /></mesh>
      {GRIP_SIDES.map(side => <group key={side} position={[0, side * GRIP.r, 0]}>
        <mesh geometry={g.pin}><meshStandardMaterial {...material.steel} /></mesh>
        <group position={[0, 0, GRIP.z]}>
          <mesh geometry={g.knob}><meshStandardMaterial {...material.mark} /></mesh>
          {!apart && <TurnGrab frame={root} pivot={[A[0], A[1]]} planeZ={GRIP.z} gripRadius={GRIP.radius} deadRadius={GRIP.dead} angle={() => driveSession.get().deg} onTurn={handTurn} />}
        </group>
      </group>)}
    </group>
    <group ref={disc}>
      <mesh geometry={g.disc.back}><meshStandardMaterial {...material.disc} /></mesh>
      <mesh geometry={g.disc.core}><meshStandardMaterial {...material.disc} /></mesh>
      <mesh geometry={g.disc.front}><meshStandardMaterial {...material.disc} /></mesh>
    </group>
    <group ref={outHub}>
      <mesh geometry={g.outShaft}><meshStandardMaterial {...material.steel} /></mesh>
      <mesh geometry={g.hub} position={[0, 0, outHubZ]} userData={{ glass: apart }}>{apart ? <meshStandardMaterial key="glass" {...material.glass} /> : <meshStandardMaterial key="solid" {...material.output} />}</mesh>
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

/**
 * The camera while the parts are drawn apart: a cut to a view from the side, and a cut back to the station's home view when they go together again (no movement, so
 * reduced motion needs no other rule). It stands down while the learner looks around or inspects: then the camera is theirs, and the parts stay apart in front of it.
 */
function ApartCamera() {
  const { camera, invalidate } = useThree();
  const apart = useApart();
  const looking = useSyncExternalStore(plantView.subscribe, () => plantView.get().looking);
  const inspecting = useSyncExternalStore(inspection.subscribe, () => inspection.get().open);
  const on = apart && !looking && !inspecting;
  useLayoutEffect(() => {
    if (!on) return;
    const place = (view: typeof APART_VIEW) => { camera.position.set(...view.eye); camera.lookAt(...view.target); invalidate(); };
    place(APART_VIEW); plantView.set(APART_VIEW);
    return () => { place(HOME); plantView.set({ eye: null, target: null }); };
  }, [on, camera, invalidate]);
  return null;
}

// Display envelopes for orbit and fit, in the local machine frame. Include clearance for moving parts; the second one also holds the parts drawn apart.
const inspectionBox = { centre: [2.65, 7.9, -0.35], halfSize: [11.65, 8, 4.05] } as const;
const apartBox = { centre: [2.65, 7.9, 3.95], halfSize: [11.65, 8, 8.35] } as const;

export default function PlantScene() {
  useRung(); // the rung changes the lighting the stage supplies; the scene reads it through the casting and the shadow floor
  // The station camera (the view file): the one the backdrop was rendered with, plus the limited look-around the learner can switch on (ViewRig).
  // The envelope is chosen when the inspection opens and kept until it closes, so putting the parts together does not throw the learner's camera back.
  const inspecting = useSyncExternalStore(inspection.subscribe, () => inspection.get().open);
  const box = useMemo(() => (driveSession.get().apart ? apartBox : inspectionBox), [inspecting]);
  return <><ViewRig home={HOME} box={box} /><ApartCamera /><Backdrop url={plateUrl} plateAspect={VIEW.plateAspect} /><ShadowFloor /><Drive /></>;
}
