// 3D scene of the toggle clamp (chapter SSOT PV11, R2, R3, R5). Two kinds of part:
//  - the static base (a bedplate with its raised pad, the two cheeks that carry the arm pivot D, the two ears that carry the handle pivot A, and the steel workpiece under the pad)
//    is one baked casting, authored in Blender from primitives (assets/src/clamp.py) and exported as a glTF with an albedo map and an occlusion/roughness/metalness map;
//  - the moving parts (handle plates with a ribbed rubber grip, link plates, the clamp arm with its spindle and pad, pins and bushings) are built in code from the topic model's poses (geometry.ts).
// The room behind the machine is a rendered backdrop (assets/clamp-shop-plate.jpg) drawn with the same fixed camera (clampView.ts).
// The scene owns no solver and no clock: every pose comes from model.ts through station.ts, driven by the station store.
import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Mesh as ThreeMesh } from 'three';
import type { Group } from 'three';
import { Backdrop, ShadowFloor, noHit, useBakedCasting, useFootprint } from '../../src/shared/plant/stageParts';
import { TurnGrab } from '../../src/shared/plant/TurnGrab';
import { ViewRig } from '../../src/shared/plant/ViewRig';
import { getGrain } from '../../src/shared/plant/grain';
import { useRung } from '../../src/shared/plant/rungContext';
import { CLAMP, HOME, VIEW, ghostPose, poseScene } from './clampView';
import { armGeometry, arcGeometry, bushingGeometry, dotGeometry, gripGeometry, handlePlate, linkPlate, nutGeometry, padGeometry, pinGeometry, pinHeadGeometry, spindleGeometry, stripGeometry, yokeGeometry, HANDLE } from './geometry';
import { clampSession } from './plantStore';
import { DEG, DIMS, MM, isTested, pinsMm, turnTo, winOf } from './station';
import castingUrl from './assets/clamp-casting.glb?gz';
import castingBaseUrl from './assets/clamp-casting-base.jpg?url';
import castingOrmUrl from './assets/clamp-casting-orm.jpg?url';
import plateUrl from './assets/clamp-shop-plate.jpg?url';

// Role colours (chapter SSOT X2): handle (the input) blue, link teal, arm (the output) violet. Materials by class (R4), all with the same fine grain.
const grain = getGrain();
const grained = <T extends object>(m: T, bumpScale: number) => ({ ...m, bumpMap: grain, bumpScale });
const material = {
  handle: grained({ color: '#2559DB', metalness: 0.2, roughness: 0.4 }, 0.3),
  link: grained({ color: '#0F766E', metalness: 0.25, roughness: 0.4 }, 0.3),
  arm: grained({ color: '#7C3AED', metalness: 0.25, roughness: 0.4 }, 0.3),
  steel: grained({ color: '#C9D0D8', metalness: 1, roughness: 0.28 }, 0.2),
  rubber: grained({ color: '#17191c', metalness: 0, roughness: 0.82 }, 0.5),
  oxide: grained({ color: '#2a2d31', metalness: 0.7, roughness: 0.5 }, 0.3),
  guide: { color: '#F59E0B', emissive: '#F59E0B', emissiveIntensity: 0.5, metalness: 0, roughness: 0.5, transparent: true, opacity: 0.9 },
  jaw: { color: '#14B8A6', emissive: '#14B8A6', emissiveIntensity: 0.5, metalness: 0, roughness: 0.5, transparent: true, opacity: 0.9 },
  // The ghost clamp in the toggle position: see-through, unlit, in the guide colour. It writes no depth and is pushed a hair back, so where the live part stands
  // in the same place the live part is what shows.
  ghost: { color: '#F59E0B', transparent: true, opacity: 0.3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 },
} as const;
const k = CLAMP.k, Z = (mm: number) => mm * k;
const L = CLAMP.layers, mid = (l: readonly [number, number]) => (l[0] + l[1]) / 2;
const GUIDE_Z = Z(34);
/** The rubber grip of the handle, in the handle's own frame (mm): its middle along the handle, and the radius of the hand target on it. */
const GRIP = { at: (HANDLE.plateTo - 6 + HANDLE.gripTo) / 2, radius: 20, dead: 30 } as const;
/** The hand on the handle (plan item P2-2): the handle crank's angle now, and a turn towards the pointer by the short way. The crank angle and the handle angle H differ by a constant (model.ts), so the change is the same. */
const handleDeg = (): number => poseScene(clampSession.get().handle).phi / DEG;
const handTurn = (degrees: number): void => { const s = clampSession.get(), delta = ((degrees - poseScene(s.handle).phi / DEG + 540) % 360) - 180; clampSession.set(turnTo(s, s.handle + delta)); };

/** A pin along z with a round head at each end; `outer` is the z of the outermost plate it passes through (mm). */
function Pin({ outer, position = [0, 0, 0] }: { outer: number; position?: readonly [number, number, number] }) {
  const g = useMemo(() => ({ pin: pinGeometry(2 * (outer + 1)), head: pinHeadGeometry() }), [outer]);
  useEffect(() => () => { g.pin.dispose(); g.head.dispose(); }, [g]);
  return <group position={position}>
    <mesh geometry={g.pin}><meshStandardMaterial {...material.steel} /></mesh>
    <mesh geometry={g.head} position={[0, 0, Z(outer + 2.2)]}><meshStandardMaterial {...material.steel} /></mesh>
    <mesh geometry={g.head} position={[0, 0, -Z(outer + 2.2)]}><meshStandardMaterial {...material.steel} /></mesh>
  </group>;
}

/** Everything that moves. Poses are applied every frame from the store. The guide arcs depend on the window chosen. */
function Machine() {
  const win = useSyncExternalStore(clampSession.subscribe, () => clampSession.get().window);
  const tested = useSyncExternalStore(clampSession.subscribe, () => isTested(clampSession.get().records[clampSession.get().window]));
  const root = useRef<Group>(null), arm = useRef<Group>(null), handle = useRef<Group>(null), link = useRef<Group>(null), line = useRef<Group>(null), centre = useRef<Group>(null);
  const ghost = useRef<Group>(null), { gl } = useThree();
  // On request only (plan item P2-3): the clamp in its toggle position, from the model (clampView.ts ghostPose). Nothing is solved here.
  const dead = useMemo(() => ghostPose(), []);
  const g = useMemo(() => ({
    handlePlate: handlePlate(), yoke: yokeGeometry(), grip: gripGeometry(), linkPlate: linkPlate(), arm: armGeometry(), spindle: spindleGeometry(), nut: nutGeometry(), pad: padGeometry(),
    bush: bushingGeometry(L.link[0] - L.arm[1]), strip: stripGeometry(1), dot: dotGeometry(),
  }), []);
  // The guide arcs: the amber one is the part of the grip's circle the handle has to be lowered through, the teal one the part of the jaw's circle that results.
  const arcs = useMemo(() => {
    const w = winOf(win), a = pinsMm(w.from), b = pinsMm(w.to), A = DIMS.A, ph = (p: ReturnType<typeof pinsMm>) => Math.atan2(p.B[1] - A[1] * MM, p.B[0] - A[0] * MM) + Math.PI;
    const r = HANDLE.gripTo * -1 - 14;
    return { grip: arcGeometry(r - 2.4, r + 2.4, ph(a), ph(b)), jaw: arcGeometry(DIMS.jaw * MM - 2.4, DIMS.jaw * MM + 2.4, a.theta, b.theta) };
  }, [win]);
  useEffect(() => () => [g.handlePlate, g.yoke, g.grip, g.linkPlate, g.arm, g.spindle, g.nut, g.pad, g.bush, g.strip, g.dot].forEach(x => x.dispose()), [g]);
  useEffect(() => () => { arcs.grip.dispose(); arcs.jaw.dispose(); }, [arcs]);
  useEffect(() => {
    root.current?.traverse(node => { const m = node as ThreeMesh; if (m.isMesh && !m.userData.flat) { m.castShadow = true; m.receiveShadow = true; } });
  }, []);
  const gripA = useRef<Group>(null), jawA = useRef<Group>(null);
  useFrame(() => {
    const snap = clampSession.get(), p = poseScene(snap.handle);
    arm.current?.position.set(p.d[0], p.d[1], 0); if (arm.current) arm.current.rotation.z = p.theta;
    handle.current?.position.set(p.a[0], p.a[1], 0); if (handle.current) handle.current.rotation.z = p.phi;
    link.current?.position.set(p.b[0], p.b[1], 0); if (link.current) link.current.rotation.z = p.gamma;
    if (gripA.current) { gripA.current.position.set(p.a[0], p.a[1], GUIDE_Z); }
    if (jawA.current) { jawA.current.position.set(p.d[0], p.d[1], GUIDE_Z); jawA.current.visible = isTested(snap.records[snap.window]); }
    // The straight line through A and C that the links lie on in the toggle position, shown on request, with a dot where the handle pin B is.
    if (line.current) {
      line.current.visible = snap.line;
      const dx = p.c[0] - p.a[0], dy = p.c[1] - p.a[1], len = Math.hypot(dx, dy) / k, ext = 1.0;
      line.current.position.set((p.a[0] + p.c[0]) / 2, (p.a[1] + p.c[1]) / 2, GUIDE_Z); line.current.rotation.z = Math.atan2(dy, dx); line.current.scale.set((len + 2 * ext * 14) , 1, 1);
    }
    if (centre.current) { centre.current.visible = snap.line; centre.current.position.set(p.b[0], p.b[1], GUIDE_Z); }
    if (ghost.current) ghost.current.visible = snap.line;
    const shown = snap.line ? '1' : '0';
    if (gl.domElement.dataset.ghosts !== shown) gl.domElement.dataset.ghosts = shown; // for the tests: how many ghost poses are on show
  });
  const C = DIMS.c, jaw = DIMS.jaw * MM;
  const p0 = poseScene(clampSession.get().handle);
  return <group ref={root}>
    {/* the arm: bar, hub and ear in violet, its pivot pin at D, the pin and bushings at C, the spindle, lock nut and pad at the jaw */}
    <group ref={arm} position={[p0.d[0], p0.d[1], 0]}>
      <mesh geometry={g.arm}><meshStandardMaterial {...material.arm} /></mesh>
      <group position={[Z(jaw), Z(2.5), 0]}><mesh geometry={g.spindle}><meshStandardMaterial {...material.steel} /></mesh></group>
      <mesh geometry={g.nut} position={[Z(jaw), Z(11.5), 0]}><meshStandardMaterial {...material.steel} /></mesh>
      <mesh geometry={g.nut} position={[Z(jaw), Z(-9.5), 0]}><meshStandardMaterial {...material.steel} /></mesh>
      <mesh geometry={g.pad} position={[Z(jaw), Z(CLAMP.spindle - 3.5), 0]}><meshStandardMaterial {...material.rubber} /></mesh>
      <group position={[Z(C[0] * MM), Z(C[1] * MM), 0]}>
        <Pin outer={L.link[1]} />
        {[-1, 1].map(s => <mesh key={s} geometry={g.bush} position={[0, 0, s * Z((L.arm[1] + L.link[0]) / 2)]}><meshStandardMaterial {...material.steel} /></mesh>)}
      </group>
    </group>
    <Pin outer={L.cheek[1]} position={[p0.d[0], p0.d[1], 0]} />
    {/* the handle: two plates, the yoke across them and the ribbed rubber grip; pivot pin at A, pin at B */}
    <group ref={handle} position={[p0.a[0], p0.a[1], 0]}>
      {[-1, 1].map(s => <mesh key={s} geometry={g.handlePlate} position={[0, 0, s * Z(mid(L.handle))]}><meshStandardMaterial {...material.handle} /></mesh>)}
      <mesh geometry={g.yoke} position={[Z(HANDLE.plateTo - 4.5), 0, 0]}><meshStandardMaterial {...material.handle} /></mesh>
      <mesh geometry={g.grip}><meshStandardMaterial {...material.rubber} /></mesh>
      {/* an invisible target on the grip: the pointer's angle about the handle pivot A goes to the station's turnTo, which keeps the handle between the stop and fully open, exactly as for the slider */}
      <group position={[Z(GRIP.at), 0, 0]}><TurnGrab frame={root} pivot={[p0.a[0], p0.a[1]]} planeZ={0} gripRadius={Z(GRIP.radius)} deadRadius={Z(GRIP.dead)} angle={handleDeg} onTurn={handTurn} /></group>
      <Pin outer={L.ear[1]} />
      <Pin outer={L.handle[1]} position={[Z(DIMS.a * MM), 0, 0]} />
    </group>
    {/* the link: two plates between the arm and the handle plates, from the handle pin B to the arm pin C */}
    <group ref={link} position={[p0.b[0], p0.b[1], 0]}>
      {[-1, 1].map(s => <mesh key={s} geometry={g.linkPlate} position={[0, 0, s * Z(mid(L.link))]}><meshStandardMaterial {...material.link} /></mesh>)}
    </group>
    {/* guides, in front of everything: the straight line through A and C with a dot at B (Show toggle position), the arc the grip is lowered through and the arc the jaw moves along */}
    <group ref={line} visible={false}><mesh geometry={g.strip} raycast={noHit} userData={{ flat: true }}><meshStandardMaterial {...material.guide} /></mesh></group>
    <group ref={centre} visible={false}><mesh geometry={g.dot} raycast={noHit} userData={{ flat: true }}><meshStandardMaterial {...material.guide} /></mesh></group>
    {/* the ghost clamp: the front handle plate with its grip, the front link plate and the arm, standing in the toggle position while the live parts move */}
    <group ref={ghost} visible={false}>
      <group position={[dead.a[0], dead.a[1], 0]} rotation={[0, 0, dead.phi]}>
        <mesh geometry={g.handlePlate} position={[0, 0, Z(mid(L.handle))]} raycast={noHit} userData={{ flat: true }}><meshBasicMaterial {...material.ghost} /></mesh>
        <mesh geometry={g.grip} raycast={noHit} userData={{ flat: true }}><meshBasicMaterial {...material.ghost} /></mesh>
      </group>
      <group position={[dead.b[0], dead.b[1], 0]} rotation={[0, 0, dead.gamma]}>
        <mesh geometry={g.linkPlate} position={[0, 0, Z(mid(L.link))]} raycast={noHit} userData={{ flat: true }}><meshBasicMaterial {...material.ghost} /></mesh>
      </group>
      <group position={[dead.d[0], dead.d[1], 0]} rotation={[0, 0, dead.theta]}>
        <mesh geometry={g.arm} raycast={noHit} userData={{ flat: true }}><meshBasicMaterial {...material.ghost} /></mesh>
      </group>
    </group>
    <group ref={gripA}><mesh geometry={arcs.grip} raycast={noHit} userData={{ flat: true }}><meshStandardMaterial {...material.guide} side={2} /></mesh></group>
    <group ref={jawA} visible={tested}><mesh geometry={arcs.jaw} raycast={noHit} userData={{ flat: true }}><meshStandardMaterial {...material.jaw} side={2} /></mesh></group>
  </group>;
}

function Clamp() {
  const casting = useBakedCasting({ glb: castingUrl, base: castingBaseUrl, orm: castingOrmUrl }, 'base');
  const footprint = useFootprint();
  const { invalidate } = useThree();
  // While paused the stage draws on demand, so any station change asks for one frame.
  useEffect(() => clampSession.subscribe(() => invalidate()), [invalidate]);
  return <group rotation={[0, VIEW.yaw, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.5, 0.02, -0.4]} scale={[21, 8.5, 1]} raycast={noHit}><planeGeometry /><meshBasicMaterial map={footprint} transparent opacity={0.55} depthWrite={false} /></mesh>
    <primitive object={casting} scale={10} />
    <Machine />
  </group>;
}

// Display envelope for orbit and fit, in the local machine frame. Includes clearance for moving parts.
const inspectionBox = { centre: [1.6, 7.5, 0], halfSize: [12, 7.6, 4.5] } as const;

export default function PlantScene() {
  useRung(); // the rung changes the lighting the stage supplies; the scene reads it through the casting and the shadow floor
  // The station camera (the view file): the one the backdrop was rendered with, plus the limited look-around the learner can switch on (ViewRig).
  return <><ViewRig home={HOME} box={inspectionBox} /><Backdrop url={plateUrl} plateAspect={VIEW.plateAspect} /><ShadowFloor /><Clamp /></>;
}
