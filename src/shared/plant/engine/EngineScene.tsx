// 3D scene of the engine exhibit in the engine and pump house (chapter SSOT PV11, R2, R3, R5), shown by station 4 (M04) and station 1 (M01). Two kinds of part:
//  - the static engine (pedestal, open crankcase, the cylinder as a half shell cut away toward the viewer with its fins, the head with plug and exhaust) is one
//    baked casting, authored in Blender from primitives (assets/src/engine.py) and exported as a glTF with an albedo map and an occlusion/roughness/metalness map;
//  - the moving parts (crank arm with its flywheel and hand knob, connecting rod, cut-away piston) are built in code from the poses the station passes in (geometry.ts).
// The room behind the engine is a rendered backdrop (assets/engine-house-plate.jpg) drawn with the same fixed camera (engineView.ts).
// The scene owns no solver and no clock (master SSOT P2, A3): every pose comes from the station's feed, which takes it from the M04 model, and the station's store drives it.
import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Mesh as ThreeMesh } from 'three';
import type { Group } from 'three';
import { Backdrop, ShadowFloor, noHit, useBakedCasting, useFootprint } from '../stageParts';
import { TurnGrab } from '../TurnGrab';
import { ViewRig } from '../ViewRig';
import { getGrain } from '../grain';
import { useRung } from '../rungContext';
import { ENGINE, VIEW, toScene, HOME } from './engineView';
import type { EngineMotion } from './engineView';
import { armGeometry, bushingGeometry, gaugeGeometry, hubGeometry, knobGeometry, markGeometry, pistonParts, rimGeometry, rodBeamGeometry, rodEndGeometry, shaftGeometry, spokeGeometry, tickGeometry, ROD } from './geometry';
import castingUrl from './assets/engine-casting.glb?gz';
import castingBaseUrl from './assets/engine-casting-base.jpg?url';
import castingOrmUrl from './assets/engine-casting-orm.jpg?url';
import plateUrl from './assets/engine-house-plate.jpg?url';

// Role colours (chapter SSOT X2): crank (input) blue, rod (coupler) teal, piston (slider, output) violet. Materials by class (R4), all with the same fine grain.
const grain = getGrain();
const grained = <T extends object>(m: T, bumpScale: number) => ({ ...m, bumpMap: grain, bumpScale });
const material = {
  crank: grained({ color: '#2559DB', metalness: 0.2, roughness: 0.4 }, 0.3),
  rod: grained({ color: '#0F766E', metalness: 0.25, roughness: 0.4 }, 0.3),
  piston: grained({ color: '#7C3AED', metalness: 0.25, roughness: 0.4 }, 0.3),
  iron: grained({ color: '#3A3D42', metalness: 0.8, roughness: 0.5 }, 0.25),
  steel: grained({ color: '#C9D0D8', metalness: 1, roughness: 0.28 }, 0.2),
  brass: grained({ color: '#B9853A', metalness: 1, roughness: 0.3 }, 0.2),
  ring: grained({ color: '#1F2328', metalness: 0.6, roughness: 0.5 }, 0.2),
  knob: grained({ color: '#FACC15', metalness: 0.1, roughness: 0.45 }, 0.3),
  cut: { color: '#C81E14', metalness: 0, roughness: 0.45 },
  mark: { color: '#F59E0B', emissive: '#F59E0B', emissiveIntensity: 0.5, metalness: 0, roughness: 0.5 },
  // The ghost engine at a dead centre: see-through, unlit, in the marker colour. It writes no depth and is pushed a hair back, so where the live part stands
  // in the same place the live part is what shows.
  ghost: { color: '#F59E0B', transparent: true, opacity: 0.3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 },
} as const;
const SPOKES = [0, 1, 2, 3, 4].map(k => (k * 2 * Math.PI) / 5);
const DEG = Math.PI / 180;

/**
 * What the engine needs from a station to draw itself: the crank length (mm), the crank angle and whether the stroke markers show, and the motion that turns
 * those into positions. Station 4 passes its own session; station 1 (M01, joints) draws the same engine from its own session, so the two stations show one machine.
 */
export interface EngineFeed {
  readonly get: () => { readonly crank: number; readonly deg: number; readonly stroke: boolean };
  readonly subscribe: (listener: () => void) => () => void;
  /** Where the parts stand, from the station's model. The scene calls it every frame and works out nothing itself. */
  readonly motion: EngineMotion;
  /** Turn the crank to an angle in degrees. When a station gives this, the learner can take hold of the yellow knob on the crank pin and turn the engine by hand (plan item P2-1). */
  readonly turn?: (degrees: number) => void;
}
/** The yellow knob: where it sits in front of the crank pin (knobGeometry starts at z = 0.42 and is 0.54 deep) and how big it is. */
const KNOB = { z: 0.42, mid: 0.69, radius: 0.4 } as const;

/** Everything that depends on the crank length: the arm, the dead-centre markers. Poses are applied every frame from the store. */
function Machine({ crank, feed }: { crank: number; feed: EngineFeed }) {
  const root = useRef<Group>(null), wheel = useRef<Group>(null), pin = useRef<Group>(null), rod = useRef<Group>(null), piston = useRef<Group>(null), gauge = useRef<Group>(null);
  const { motion } = feed, armLength = crank * ENGINE.k, rodLength = motion.rodMm * ENGINE.k;
  // The stroke gauge, for a station that shows the stroke: both ends, the ghost engine and the step ticks, as the station's model gives them.
  const gaugeData = useMemo(() => motion.gauge?.(crank) ?? null, [motion, crank]);
  const g = useMemo(() => ({
    arm: armGeometry(armLength), rim: rimGeometry(), spoke: spokeGeometry(), hub: hubGeometry(), shaft: shaftGeometry(-0.9, ENGINE.armZ + 0.3, 0.36), cap: shaftGeometry(ENGINE.armZ + 0.15, ENGINE.armZ + 0.3, 0.5),
    pin: shaftGeometry(ENGINE.armZ - 0.1, 0.34, 0.3), knob: knobGeometry(KNOB.z),
    beam: rodBeamGeometry(rodLength - 0.6), big: rodEndGeometry(ROD.bigR, ROD.bigHole), small: rodEndGeometry(ROD.smallR, ROD.smallHole), bigBush: bushingGeometry(ROD.bigHole + 0.1, 0.3), smallBush: bushingGeometry(ROD.smallHole + 0.1, 0.18),
    piston: pistonParts(), mark: markGeometry(), tick: tickGeometry(),
    bar: gaugeGeometry(Math.max(((gaugeData?.outerMm ?? 0) - (gaugeData?.innerMm ?? 0)) * ENGINE.k, 0.1)),
  }), [armLength, rodLength, gaugeData]);
  useEffect(() => () => {
    const list = [g.arm, g.rim, g.spoke, g.hub, g.shaft, g.cap, g.pin, g.knob, g.beam, g.big, g.small, g.bigBush, g.smallBush, g.mark, g.tick, g.bar, g.piston.skirt, g.piston.crown, g.piston.pin, ...g.piston.rings, ...g.piston.cut];
    list.forEach(x => x.dispose());
  }, [g]);
  useEffect(() => {
    root.current?.traverse(node => { const m = node as ThreeMesh; if (m.isMesh && !m.userData.flat) { m.castShadow = true; m.receiveShadow = true; } });
  }, [crank]);
  const xIn = toScene(gaugeData?.innerMm ?? 0, 0)[0], xOut = toScene(gaugeData?.outerMm ?? 0, 0)[0];
  // On request only: the chain at both dead centres and the piston pin at equal steps of crank angle, all from the station's model.
  const ghosts = useMemo(() => (gaugeData?.ghosts ?? []).map(p => ({ end: p.end, turn: p.deg * DEG, a: toScene(p.a[0], p.a[1]), b: toScene(p.b[0], p.b[1]) })), [gaugeData]);
  const ticks = useMemo(() => (gaugeData?.stepsMm ?? []).map(x => toScene(x, 0)[0]), [gaugeData]);
  const { gl } = useThree();

  useFrame(() => {
    const snap = feed.get(), pose = motion.pose(crank, snap.deg), a = toScene(pose.a[0], pose.a[1]), b = toScene(pose.b[0], pose.b[1]);
    if (wheel.current) wheel.current.rotation.z = snap.deg * DEG;
    if (pin.current) pin.current.position.set(a[0], a[1], 0);
    if (rod.current) { rod.current.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ENGINE.rodZ); rod.current.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); }
    if (piston.current) piston.current.position.set(b[0], b[1], 0);
    if (gauge.current) gauge.current.visible = snap.stroke;
    const shown = snap.stroke ? String(ghosts.length) : '0';
    if (gl.domElement.dataset.ghosts !== shown) gl.domElement.dataset.ghosts = shown; // for the tests: how many ghost poses are on show
  });
  const O = toScene(0, 0);
  return <group ref={root}>
    <group ref={wheel} position={[O[0], O[1], ENGINE.armZ]}>
      <mesh geometry={g.rim}><meshStandardMaterial {...material.iron} /></mesh>
      <mesh geometry={g.hub}><meshStandardMaterial {...material.iron} /></mesh>
      {SPOKES.map((a, i) => <mesh key={i} geometry={g.spoke} rotation={[0, 0, a]}><meshStandardMaterial {...material.iron} /></mesh>)}
      <mesh geometry={g.arm} position={[0, 0, 0.02]}><meshStandardMaterial {...material.crank} /></mesh>
    </group>
    <mesh geometry={g.shaft} position={[O[0], O[1], 0]}><meshStandardMaterial {...material.steel} /></mesh>
    <mesh geometry={g.cap} position={[O[0], O[1], 0]}><meshStandardMaterial {...material.steel} /></mesh>
    <group ref={pin}>
      <mesh geometry={g.pin}><meshStandardMaterial {...material.steel} /></mesh>
      <mesh geometry={g.knob}><meshStandardMaterial {...material.knob} /></mesh>
      {/* the hand on the machine: an invisible target on the knob. It only reads the pointer's angle about the crank pivot and passes it on; the station's turnTo does the rest. */}
      {feed.turn && <group position={[0, 0, KNOB.mid]}><TurnGrab frame={root} pivot={[O[0], O[1]]} planeZ={KNOB.mid} gripRadius={KNOB.radius} deadRadius={0.5} angle={() => feed.get().deg} onTurn={feed.turn} /></group>}
    </group>
    <group ref={rod}>
      <mesh geometry={g.beam}><meshStandardMaterial {...material.rod} /></mesh>
      <group position={[-rodLength / 2, 0, 0]}><mesh geometry={g.big}><meshStandardMaterial {...material.rod} /></mesh><mesh geometry={g.bigBush}><meshStandardMaterial {...material.brass} /></mesh></group>
      <group position={[rodLength / 2, 0, 0]}><mesh geometry={g.small}><meshStandardMaterial {...material.rod} /></mesh><mesh geometry={g.smallBush}><meshStandardMaterial {...material.brass} /></mesh></group>
    </group>
    <group ref={piston}>
      <mesh geometry={g.piston.skirt}><meshStandardMaterial {...material.piston} /></mesh>
      <mesh geometry={g.piston.crown}><meshStandardMaterial {...material.piston} /></mesh>
      {g.piston.rings.map((r, i) => <mesh key={i} geometry={r}><meshStandardMaterial {...material.ring} /></mesh>)}
      <mesh geometry={g.piston.pin}><meshStandardMaterial {...material.steel} /></mesh>
      {g.piston.cut.map((c, i) => <mesh key={i} geometry={c} raycast={noHit} userData={{ flat: true }}><meshStandardMaterial {...material.cut} /></mesh>)}
    </group>
    {/* the stroke gauge: a bar between the two dead centres and an upright marker at each, standing in front of the cylinder; shown on request */}
    {gaugeData && <group ref={gauge} visible={false}>
      <mesh geometry={g.bar} position={[(xIn + xOut) / 2, ENGINE.o.y - 2.9, 0.9]} raycast={noHit} userData={{ flat: true }}><meshStandardMaterial {...material.mark} /></mesh>
      {[xIn, xOut].map(x => <mesh key={x} geometry={g.mark} position={[x, ENGINE.o.y - 0.5, 0.9]} scale={[1, 1.35, 1]} raycast={noHit} userData={{ flat: true }}><meshStandardMaterial {...material.mark} /></mesh>)}
      {/* the piston pin at every 30 degrees of crank between the two ends: short ticks standing on the bar */}
      {ticks.map(x => <mesh key={x} geometry={g.tick} position={[x, ENGINE.o.y - 2.9 + 0.2, 0.9]} raycast={noHit} userData={{ flat: true }}><meshStandardMaterial {...material.mark} /></mesh>)}
      {/* the ghost engine: crank arm, rod and piston standing at each dead centre, so the two ends stay in view while the live parts move between them */}
      {ghosts.map(p => <group key={p.end}>
        <mesh geometry={g.arm} position={[O[0], O[1], ENGINE.armZ + 0.02]} rotation={[0, 0, p.turn]} raycast={noHit} userData={{ flat: true }}><meshBasicMaterial {...material.ghost} /></mesh>
        <group position={[(p.a[0] + p.b[0]) / 2, (p.a[1] + p.b[1]) / 2, ENGINE.rodZ]} rotation={[0, 0, Math.atan2(p.b[1] - p.a[1], p.b[0] - p.a[0])]}>
          <mesh geometry={g.beam} raycast={noHit} userData={{ flat: true }}><meshBasicMaterial {...material.ghost} /></mesh>
          <mesh geometry={g.big} position={[-rodLength / 2, 0, 0]} raycast={noHit} userData={{ flat: true }}><meshBasicMaterial {...material.ghost} /></mesh>
          <mesh geometry={g.small} position={[rodLength / 2, 0, 0]} raycast={noHit} userData={{ flat: true }}><meshBasicMaterial {...material.ghost} /></mesh>
        </group>
        <group position={[p.b[0], p.b[1], 0]}>
          <mesh geometry={g.piston.skirt} raycast={noHit} userData={{ flat: true }}><meshBasicMaterial {...material.ghost} /></mesh>
          <mesh geometry={g.piston.crown} raycast={noHit} userData={{ flat: true }}><meshBasicMaterial {...material.ghost} /></mesh>
        </group>
      </group>)}
    </group>}
  </group>;
}

/** The engine in its room: the baked casting and the live moving parts. `children` stand in the engine frame (same yaw), for a station's own markers. */
export function Engine({ feed, children }: { feed: EngineFeed; children?: ReactNode }) {
  const casting = useBakedCasting({ glb: castingUrl, base: castingBaseUrl, orm: castingOrmUrl }, 'frame');
  const footprint = useFootprint();
  const crank = useSyncExternalStore(feed.subscribe, () => feed.get().crank);
  const { invalidate } = useThree();
  // While paused the stage draws on demand, so any station change asks for one frame.
  useEffect(() => feed.subscribe(() => invalidate()), [feed, invalidate]);
  return <group rotation={[0, VIEW.yaw, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.1, 0.02, 0]} scale={[18, 6, 1]} raycast={noHit}><planeGeometry /><meshBasicMaterial map={footprint} transparent opacity={0.55} depthWrite={false} /></mesh>
    <primitive object={casting} scale={10} />
    <Machine key={crank} crank={crank} feed={feed} />
    {children}
  </group>;
}

// Display envelope for orbit and fit, in the local machine frame. Includes clearance for moving parts.
const inspectionBox = { centre: [0, 7.15, 0], halfSize: [8.75, 7.25, 2.75] } as const;

/** The exhibit as a station shows it: the station camera, the rendered room, the shadow floor and the engine. `children` are a station's own markers, in the engine frame. */
export function EngineRoom({ feed, children }: { feed: EngineFeed; children?: ReactNode }) {
  useRung(); // the rung changes the lighting the stage supplies; the scene reads it through the casting and the shadow floor
  // The station camera (the view file): the one the backdrop was rendered with, plus the limited look-around the learner can switch on (ViewRig).
  return <><ViewRig home={HOME} box={inspectionBox} /><Backdrop url={plateUrl} plateAspect={VIEW.plateAspect} /><ShadowFloor /><Engine feed={feed}>{children}</Engine></>;
}
