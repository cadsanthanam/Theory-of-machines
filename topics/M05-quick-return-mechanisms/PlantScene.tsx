// 3D scene of the generic shaper drive (chapter SSOT PV11, R3, R5). Built from code with plain three.js primitives, no third-party asset.
// It owns no solver and no clock: every pose comes from model.ts through cslPose, driven by the station store.
// Units: 1 unit = 100 mm. Model x right, y up; z toward the viewer.
import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Shape } from 'three';
import type { Group, Mesh } from 'three';
import { cslPose, cslRun } from './model';
import { plantStore, thetaOf } from './plantStore';

const K = 10; // metres to scene units
const colour = { crank: '#2559DB', lever: '#0F766E', ram: '#7C3AED', casing: '#64748B', base: '#475569', steel: '#CBD5E1' };
const params = (rMm: number) => ({ d: 0.2, r: rMm / 1000, L: 0.18, rodLength: 0.27, omega: Math.PI });

/** A stadium (slot) outline: two end circles of radius `rad` at y0 and y1 on the lever axis. */
function stadium(rad: number, y0: number, y1: number, target: Shape | import('three').Path) {
  target.moveTo(rad, y0);
  target.lineTo(rad, y1);
  target.absarc(0, y1, rad, 0, Math.PI, false);
  target.lineTo(-rad, y0);
  target.absarc(0, y0, rad, Math.PI, 2 * Math.PI, false);
}

function Lever({ run }: { run: ReturnType<typeof cslRun> }) {
  // The lever is a flat bar with a real slot for the crank pin, from the pivot O up past the highest reach of the pin.
  const shape = useMemo(() => {
    const d = run.params.d * K, r = run.params.r * K, tip = d + r + 0.5;
    const outline = new Shape();
    stadium(0.3, 0, tip, outline);
    const slot = new Shape();
    stadium(0.13, d - r - 0.05, d + r + 0.05, slot);
    outline.holes.push(slot);
    return outline;
  }, [run]);
  return <mesh><extrudeGeometry args={[shape, { depth: 0.12, bevelEnabled: false, curveSegments: 24 }]} /><meshStandardMaterial color={colour.lever} metalness={0.5} roughness={0.45} /></mesh>;
}

function Machine({ rMm, xray }: { rMm: number; xray: boolean }) {
  const run = useMemo(() => cslRun(params(rMm)), [rMm]);
  const wheel = useRef<Group>(null), lever = useRef<Group>(null), rod = useRef<Mesh>(null), ram = useRef<Group>(null), pinP = useRef<Mesh>(null);
  const wheelRadius = run.params.r * K + 0.5, d = run.params.d * K, L = run.params.L * K;
  // Poses are applied every frame from the store, so a running machine and a paused one use the same path.
  useFrame(() => {
    const s = plantStore.current?.get();
    if (!s) return;
    const p = cslPose(run, thetaOf(s.phi));
    if (wheel.current) wheel.current.rotation.z = p.theta;
    if (lever.current) lever.current.rotation.z = p.slotAngle - Math.PI / 2;
    const P = { x: p.P.x * K, y: p.P.y * K }, R = { x: p.R.x * K, y: p.R.y * K };
    if (pinP.current) pinP.current.position.set(P.x, P.y, 0.17);
    if (rod.current) {
      rod.current.position.set((P.x + R.x) / 2, (P.y + R.y) / 2, 0.2);
      rod.current.rotation.z = Math.atan2(R.y - P.y, R.x - P.x);
      rod.current.scale.x = Math.hypot(R.x - P.x, R.y - P.y);
    }
    if (ram.current) ram.current.position.set(R.x, R.y, 0.2);
  });
  return <group>
    {/* floor slab and the back plate the mechanism is mounted on */}
    <mesh position={[1.8, -0.75, 0]}><boxGeometry args={[8.4, 0.3, 3]} /><meshStandardMaterial color={colour.base} metalness={0.3} roughness={0.7} /></mesh>
    <mesh position={[1.8, 1.4, -0.5]}><boxGeometry args={[8.4, 4.4, 0.1]} /><meshStandardMaterial color={colour.base} metalness={0.3} roughness={0.7} /></mesh>
    {/* ram guide ways */}
    {[-1, 1].map(side => <mesh key={side} position={[3.2, L + side * 0.46, 0.15]}><boxGeometry args={[6, 0.14, 0.8]} /><meshStandardMaterial color={colour.steel} metalness={0.8} roughness={0.35} /></mesh>)}
    {/* crank wheel (the bull wheel) with its crank arm, rotating about C */}
    <group ref={wheel} position={[0, d, -0.2]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[wheelRadius, wheelRadius, 0.14, 48]} /><meshStandardMaterial color={colour.crank} metalness={0.5} roughness={0.45} /></mesh>
      <mesh position={[run.params.r * K / 2, 0, 0.1]}><boxGeometry args={[run.params.r * K, 0.2, 0.08]} /><meshStandardMaterial color={colour.steel} metalness={0.8} roughness={0.35} /></mesh>
      <mesh position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.2, 0.2, 0.2, 24]} /><meshStandardMaterial color={colour.steel} metalness={0.8} roughness={0.35} /></mesh>
      <mesh position={[run.params.r * K, 0, 0.165]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.11, 0.11, 0.19, 20]} /><meshStandardMaterial color={colour.steel} metalness={0.9} roughness={0.3} /></mesh>
    </group>
    {/* slotted lever, pivoting about O */}
    <group ref={lever} position={[0, 0, -0.06]}>
      <Lever run={run} />
      {/* yoke: a plate fixed across the slot rails at the rod pin, so P is carried by solid lever material (model: P is a fixed point of the lever) */}
      <mesh position={[0, L, 0.16]}><boxGeometry args={[0.9, 0.44, 0.08]} /><meshStandardMaterial color={colour.lever} metalness={0.5} roughness={0.45} /></mesh>
    </group>
    <mesh position={[0, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.14, 0.14, 0.3, 20]} /><meshStandardMaterial color={colour.steel} metalness={0.9} roughness={0.3} /></mesh>
    {/* connecting rod from the lever pin P to the ram pin R */}
    <mesh ref={pinP} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.12, 0.12, 0.26, 20]} /><meshStandardMaterial color={colour.steel} metalness={0.9} roughness={0.3} /></mesh>
    <mesh ref={rod}><boxGeometry args={[1, 0.2, 0.08]} /><meshStandardMaterial color={colour.ram} metalness={0.5} roughness={0.45} /></mesh>
    {/* ram with the tool head at the forward (cutting) end */}
    <group ref={ram}>
      <mesh><boxGeometry args={[2, 0.56, 0.5]} /><meshStandardMaterial color={colour.ram} metalness={0.5} roughness={0.45} /></mesh>
      <mesh position={[1.05, -0.3, 0]}><boxGeometry args={[0.3, 0.9, 0.5]} /><meshStandardMaterial color={colour.steel} metalness={0.8} roughness={0.35} /></mesh>
      <mesh position={[1.28, -0.7, 0]}><boxGeometry args={[0.18, 0.16, 0.2]} /><meshStandardMaterial color="#F59E0B" metalness={0.6} roughness={0.4} /></mesh>
    </group>
    {/* casing over the lever and crank wheel; X-ray fades it, a display choice only */}
    <mesh position={[0, 1.4, 0.55]}><boxGeometry args={[3.8, 4.4, 0.1]} /><meshStandardMaterial color={colour.casing} metalness={0.3} roughness={0.6} transparent opacity={xray ? 0.12 : 1} depthWrite={!xray} /></mesh>
  </group>;
}

export default function PlantScene() {
  const store = plantStore.current;
  const { camera, size, invalidate } = useThree();
  // Only the choices that change the geometry re-render the scene; the drive angle is read per frame.
  const rMm = useSyncExternalStore(store?.subscribe ?? (() => () => {}), () => store?.get().r ?? 100);
  const xray = useSyncExternalStore(store?.subscribe ?? (() => () => {}), () => store?.get().xray ?? false);
  // While paused the stage draws on demand, so any station change asks for one frame.
  useEffect(() => store?.subscribe(() => invalidate()), [store, invalidate]);
  // Fixed framing of the whole machine; pulled back on narrow stages so nothing is cropped.
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1), distance = Math.max(10, 8.6 / (0.63 * aspect));
    camera.position.set(2.3, 2.2, distance);
    camera.lookAt(1.9, 1.4, 0);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size, invalidate]);
  return store ? <Machine rMm={rMm} xray={xray} /> : null;
}
