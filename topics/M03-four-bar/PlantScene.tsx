// 3D scene of the beam engine house (chapter SSOT PV11, R2, R3, R5). Two kinds of part:
//  - the static engine (bedplate, samson post with the pivot housing, the round crank housing plate with its bolted rim) is one baked casting, authored in Blender
//    from primitives (assets/src/beam.py) and exported as a glTF with an albedo map and an occlusion/roughness/metalness map;
//  - the moving parts (crank arm with its hand knob, connecting rod, beam with its counterweight) are built in code from the topic model's poses (geometry.ts).
// The room behind the engine is a rendered backdrop (assets/beam-house-plate.jpg) drawn with the same fixed camera (beamView.ts).
// The scene owns no solver and no clock: every pose comes from model.ts through poseMm, driven by the station store.
import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Mesh as ThreeMesh } from 'three';
import type { Group } from 'three';
import { Backdrop, ShadowFloor, noHit, useBakedCasting, useFootprint } from '../../src/shared/plant/stageParts';
import { TurnGrab } from '../../src/shared/plant/TurnGrab';
import { ViewRig } from '../../src/shared/plant/ViewRig';
import { getGrain } from '../../src/shared/plant/grain';
import { useRung } from '../../src/shared/plant/rungContext';
import { BEAM, HOME, O_SCENE, VIEW, ghostPoses, poseOr, swingArc, toScene } from './beamView';
import { armGeometry, arcGeometry, beamBossGeometry, beamEyeGeometry, beamGeometry, bushingGeometry, eyeGeometry, hubGeometry, knobGeometry, rodWebGeometry, shaftGeometry, stopGeometry, weightGeometry, ROD } from './geometry';
import { beamSession } from './plantStore';
import { BEAM_MM, DEG, FRAME_MM, ROD_MM, arcOf, turnTo } from './station';
import type { CrankMm } from './station';
import castingUrl from './assets/beam-casting.glb?gz';
import castingBaseUrl from './assets/beam-casting-base.jpg?url';
import castingOrmUrl from './assets/beam-casting-orm.jpg?url';
import plateUrl from './assets/beam-house-plate.jpg?url';

// Role colours (chapter SSOT X2): crank (input) blue, rod (coupler) teal, beam (rocker, output) violet. Materials by class (R4), all with the same fine grain.
const grain = getGrain();
const grained = <T extends object>(m: T, bumpScale: number) => ({ ...m, bumpMap: grain, bumpScale });
const material = {
  crank: grained({ color: '#2559DB', metalness: 0.2, roughness: 0.4 }, 0.3),
  rod: grained({ color: '#0F766E', metalness: 0.25, roughness: 0.4 }, 0.3),
  beam: grained({ color: '#7C3AED', metalness: 0.25, roughness: 0.4 }, 0.3),
  iron: grained({ color: '#3A3D42', metalness: 0.8, roughness: 0.5 }, 0.25),
  steel: grained({ color: '#C9D0D8', metalness: 1, roughness: 0.28 }, 0.2),
  brass: grained({ color: '#B9853A', metalness: 1, roughness: 0.3 }, 0.2),
  knob: grained({ color: '#FACC15', metalness: 0.1, roughness: 0.45 }, 0.3),
  mark: { color: '#F59E0B', emissive: '#F59E0B', emissiveIntensity: 0.5, metalness: 0, roughness: 0.5, transparent: true, opacity: 0.85 },
  // The ghost engine at an end pose: see-through, unlit, in the marker colour. It writes no depth and is pushed a hair back, so where the live part stands
  // in the same place the live part is what shows.
  ghost: { color: '#F59E0B', transparent: true, opacity: 0.3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 },
} as const;

/** Everything that depends on the crank length: the arm, the pin path. Poses are applied every frame from the store. */
/** The yellow knob on the crank pin: where it starts in front of the pin (knobGeometry is 0.46 deep), its middle, and its radius. */
const KNOB = { z: 0.5, mid: 0.73, radius: 0.34 } as const;
function Machine({ crank }: { crank: CrankMm }) {
  const root = useRef<Group>(null), arm = useRef<Group>(null), pin = useRef<Group>(null), rod = useRef<Group>(null), beam = useRef<Group>(null), path = useRef<Group>(null);
  const armLength = crank * BEAM.k, rodLength = ROD_MM * BEAM.k, beamArm = BEAM_MM * BEAM.k, tail = beamArm * BEAM.tail;
  const g = useMemo(() => {
    const a = arcOf(crank), a0 = a.full ? 0 : a.from * DEG + BEAM.rho, a1 = a.full ? 2 * Math.PI : a.to * DEG + BEAM.rho;
    return {
      arm: armGeometry(armLength), hub: hubGeometry(), shaft: shaftGeometry(BEAM.armZ - 0.2, BEAM.armZ + 0.4, 0.34), cap: shaftGeometry(BEAM.armZ + 0.12, BEAM.armZ + 0.3, 0.5),
      pin: shaftGeometry(BEAM.armZ - 0.1, 0.56, 0.22), knob: knobGeometry(KNOB.z),
      web: rodWebGeometry(rodLength - 0.4), eye: eyeGeometry(ROD.eyeR, ROD.hole), bush: bushingGeometry(ROD.hole + 0.1, 0.17),
      beam: beamGeometry(beamArm, tail), boss: beamBossGeometry(), beamEye: beamEyeGeometry(), weight: weightGeometry(),
      pivot: shaftGeometry(-0.7, BEAM.beamZ + 0.45, 0.3), bpin: shaftGeometry(BEAM.rodZ - 0.2, BEAM.beamZ + 0.4, 0.2),
      arc: arcGeometry(armLength, a0, a1), stop: stopGeometry(), swing: arcGeometry(beamArm, swingArc(crank).from, swingArc(crank).to),
    };
  }, [armLength, rodLength, beamArm, tail, crank]);
  useEffect(() => () => { Object.values(g).forEach(x => x.dispose()); }, [g]);
  useEffect(() => {
    root.current?.traverse(node => { const m = node as ThreeMesh; if (m.isMesh && !m.userData.flat) { m.castShadow = true; m.receiveShadow = true; } });
  }, [crank]);
  const arcInfo = useMemo(() => arcOf(crank), [crank]);
  const stops = useMemo(() => (arcInfo.full ? [] : [arcInfo.from, arcInfo.to].map(d => { const a = d * DEG + BEAM.rho; return { a, x: O_SCENE[0] + armLength * Math.cos(a), y: O_SCENE[1] + armLength * Math.sin(a) }; })), [arcInfo, armLength]);

  // On request only (plan item P2-3): the chain at its two end poses, from the model (beamView.ts ghostPoses). Nothing is solved here.
  const ghosts = useMemo(() => ghostPoses(crank).map(p => { const a = toScene(p.a[0], p.a[1]), b = toScene(p.b[0], p.b[1]); return { key: p.deg, turn: p.deg * DEG + BEAM.rho, a, b, beam: p.beam }; }), [crank]);
  const { gl } = useThree();

  useFrame(() => {
    const snap = beamSession.get(), pose = poseOr(crank, snap.deg), a = toScene(pose.a[0], pose.a[1]), b = toScene(pose.b[0], pose.b[1]);
    if (arm.current) arm.current.rotation.z = snap.deg * DEG + BEAM.rho;
    if (pin.current) pin.current.position.set(a[0], a[1], 0);
    if (rod.current) { rod.current.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, BEAM.rodZ); rod.current.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); }
    if (beam.current) beam.current.rotation.z = pose.beam;
    if (path.current) path.current.visible = snap.rule;
    const shown = snap.rule ? String(ghosts.length) : '0';
    if (gl.domElement.dataset.ghosts !== shown) gl.domElement.dataset.ghosts = shown; // for the tests: how many ghost poses are on show
  });
  const D = toScene(FRAME_MM, 0), bPin = useRef<Group>(null);
  useFrame(() => { const pose = poseOr(crank, beamSession.get().deg), b = toScene(pose.b[0], pose.b[1]); if (bPin.current) bPin.current.position.set(b[0], b[1], 0); });
  return <group ref={root}>
    <group ref={arm} position={[O_SCENE[0], O_SCENE[1], BEAM.armZ]}>
      <mesh geometry={g.hub}><meshStandardMaterial {...material.iron} /></mesh>
      <mesh geometry={g.arm} position={[0, 0, 0.02]}><meshStandardMaterial {...material.crank} /></mesh>
    </group>
    <mesh geometry={g.shaft} position={[O_SCENE[0], O_SCENE[1], 0]}><meshStandardMaterial {...material.steel} /></mesh>
    <mesh geometry={g.cap} position={[O_SCENE[0], O_SCENE[1], 0]}><meshStandardMaterial {...material.steel} /></mesh>
    <group ref={pin}>
      <mesh geometry={g.pin}><meshStandardMaterial {...material.steel} /></mesh>
      <mesh geometry={g.knob}><meshStandardMaterial {...material.knob} /></mesh>
      {/* the hand on the machine (plan item P2-2): an invisible target on the knob. It reads the pointer's angle about the crank shaft and passes it to the station's turnTo,
          which moves the crank the short way and stops it at a limit, exactly as for the slider. The engine is drawn turned by BEAM.rho, so the angle is turned back. */}
      <group position={[0, 0, KNOB.mid]}><TurnGrab frame={root} pivot={[O_SCENE[0], O_SCENE[1]]} planeZ={KNOB.mid} gripRadius={KNOB.radius} deadRadius={0.5}
        angle={() => beamSession.get().deg + BEAM.rho / DEG} onTurn={degrees => beamSession.set(turnTo(beamSession.get(), degrees - BEAM.rho / DEG))} /></group>
    </group>
    <group ref={rod}>
      <mesh geometry={g.web}><meshStandardMaterial {...material.rod} /></mesh>
      {[-1, 1].map(s => <group key={s} position={[(s * rodLength) / 2, 0, 0]}><mesh geometry={g.eye}><meshStandardMaterial {...material.rod} /></mesh><mesh geometry={g.bush}><meshStandardMaterial {...material.brass} /></mesh></group>)}
    </group>
    <group ref={beam} position={[D[0], D[1], BEAM.beamZ]}>
      <mesh geometry={g.beam}><meshStandardMaterial {...material.beam} /></mesh>
      <mesh geometry={g.boss}><meshStandardMaterial {...material.beam} /></mesh>
      <group position={[beamArm, 0, 0]}><mesh geometry={g.beamEye}><meshStandardMaterial {...material.beam} /></mesh></group>
      <group position={[-tail, 0, 0]}><mesh geometry={g.weight}><meshStandardMaterial {...material.iron} /></mesh></group>
    </group>
    <mesh geometry={g.pivot} position={[D[0], D[1], 0]}><meshStandardMaterial {...material.steel} /></mesh>
    <group ref={bPin}><mesh geometry={g.bpin}><meshStandardMaterial {...material.steel} /></mesh></group>
    {/* the rule: the path of the crank pin about the shaft (a full ring, or the arc it can reach with a stop at each end); shown on request */}
    <group ref={path} visible={false}>
      <mesh geometry={g.arc} position={[O_SCENE[0], O_SCENE[1], BEAM.armZ - 0.3]} raycast={noHit} userData={{ flat: true }}><meshStandardMaterial {...material.mark} /></mesh>
      {stops.map((s, i) => <mesh key={i} geometry={g.stop} position={[s.x, s.y, BEAM.armZ - 0.3]} rotation={[0, 0, s.a]} raycast={noHit} userData={{ flat: true }}><meshStandardMaterial {...material.mark} /></mesh>)}
      {/* the path of the rod pin B about the beam pivot: the beam's whole swing, in front of the beam's end */}
      <mesh geometry={g.swing} position={[D[0], D[1], BEAM.beamZ + 0.25]} raycast={noHit} userData={{ flat: true }}><meshStandardMaterial {...material.mark} /></mesh>
      {/* the ghost engine: crank arm, rod and beam standing at each end pose, so they stay in view while the live parts move */}
      {ghosts.map(p => <group key={p.key}>
        <mesh geometry={g.arm} position={[O_SCENE[0], O_SCENE[1], BEAM.armZ + 0.02]} rotation={[0, 0, p.turn]} raycast={noHit} userData={{ flat: true }}><meshBasicMaterial {...material.ghost} /></mesh>
        <group position={[(p.a[0] + p.b[0]) / 2, (p.a[1] + p.b[1]) / 2, BEAM.rodZ]} rotation={[0, 0, Math.atan2(p.b[1] - p.a[1], p.b[0] - p.a[0])]}>
          <mesh geometry={g.web} raycast={noHit} userData={{ flat: true }}><meshBasicMaterial {...material.ghost} /></mesh>
          {[-1, 1].map(s => <mesh key={s} geometry={g.eye} position={[(s * rodLength) / 2, 0, 0]} raycast={noHit} userData={{ flat: true }}><meshBasicMaterial {...material.ghost} /></mesh>)}
        </group>
        <group position={[D[0], D[1], BEAM.beamZ]} rotation={[0, 0, p.beam]}>
          <mesh geometry={g.beam} raycast={noHit} userData={{ flat: true }}><meshBasicMaterial {...material.ghost} /></mesh>
          <mesh geometry={g.beamEye} position={[beamArm, 0, 0]} raycast={noHit} userData={{ flat: true }}><meshBasicMaterial {...material.ghost} /></mesh>
        </group>
      </group>)}
    </group>
  </group>;
}

function Engine() {
  const casting = useBakedCasting({ glb: castingUrl, base: castingBaseUrl, orm: castingOrmUrl }, 'frame');
  const footprint = useFootprint();
  const crank = useSyncExternalStore(beamSession.subscribe, () => beamSession.get().crank);
  const { invalidate } = useThree();
  // While paused the stage draws on demand, so any station change asks for one frame.
  useEffect(() => beamSession.subscribe(() => invalidate()), [invalidate]);
  return <group rotation={[0, VIEW.yaw, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.6, 0.02, -0.2]} scale={[21, 7, 1]} raycast={noHit}><planeGeometry /><meshBasicMaterial map={footprint} transparent opacity={0.55} depthWrite={false} /></mesh>
    <primitive object={casting} scale={10} />
    <Machine key={crank} crank={crank} />
  </group>;
}

// Display envelope for orbit and fit, in the local machine frame. Includes clearance for moving parts.
const inspectionBox = { centre: [3.65, 9, 0], halfSize: [10, 9.2, 2.8] } as const;

export default function PlantScene() {
  useRung(); // the rung changes the lighting the stage supplies; the scene reads it through the casting and the shadow floor
  // The station camera (the view file): the one the backdrop was rendered with, plus the limited look-around the learner can switch on (ViewRig).
  return <><ViewRig home={HOME} box={inspectionBox} /><Backdrop url={plateUrl} plateAspect={VIEW.plateAspect} /><ShadowFloor /><Engine /></>;
}
