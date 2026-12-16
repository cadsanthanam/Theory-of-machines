// 3D scene of the generic shaper drive (chapter SSOT PV11, R3, R5). Built from code with plain three.js primitives, no third-party asset.
// It owns no solver and no clock: every pose comes from model.ts through cslPose, driven by the station store.
// Units: 1 unit = 100 mm. Model x right, y up; z toward the viewer.
import { createContext, useContext, useEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import type { ReactNode, RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Color, Mesh as ThreeMesh, Shape, Vector3 } from 'three';
import type { Group, Mesh, MeshStandardMaterial, Object3D } from 'three';
import { hitThickness, pixelsPerUnit } from '../../src/shared/plant/picking';
import { cslPose, cslRun } from './model';
import { hiddenByCover, partLook } from './parts';
import type { PartId } from './parts';
import { selectPart, shaperSession } from './plantStore';
import type { CaseValues } from './plantStore';

const K = 10; // metres to scene units
const colour = { crank: '#2559DB', lever: '#0F766E', ram: '#7C3AED', casing: '#64748B', base: '#475569', steel: '#CBD5E1' };
const params = (c: CaseValues) => ({ d: c.d / 1000, r: c.r / 1000, L: c.L / 1000, rodLength: c.rod / 1000, omega: Math.PI });
// Envelope for every case a learner can choose (parts.ts), so the plate, the cover and the camera never change size between cases.
const ENV = { left: -2.8, right: 6.4, bottom: -0.9, top: 4.4 };


// ---- Picking and display state (chapter SSOT PV6, PV7). Selection and hover are display only: they never reach the model. ----
interface PartContext { hover: (id: PartId | null) => void; pick: (id: PartId) => void }
const PartCtx = createContext<PartContext>({ hover: () => undefined, pick: () => undefined });
const HIGHLIGHT = new Color('#3B82F6');
const noHit = () => null; // a faded cover must not catch clicks meant for the parts behind it

/** A selectable part: hover, click and tap land here. Parts are direct children of the machine group. */
function Part({ id, children }: { id: PartId; children: ReactNode }) {
  const ctx = useContext(PartCtx);
  return <group userData={{ part: id }}
    onClick={event => { event.stopPropagation(); ctx.pick(id); }}
    onPointerOver={event => { event.stopPropagation(); ctx.hover(id); }}
    onPointerOut={() => ctx.hover(null)}>{children}</group>;
}

/**
 * Invisible hit proxy: the part's own size, grown across its thin axis so the target is at least 44 px on screen at any
 * stage size (U6). Placed inside the part's group, so it follows the part's pose.
 */
function Hit({ size, position = [0, 0, 0], grow }: { size: [number, number, number]; position?: [number, number, number]; grow: 0 | 1 }) {
  const mesh = useRef<Mesh>(null), world = useMemo(() => new Vector3(), []);
  const { camera, size: view } = useThree();
  useFrame(() => {
    const node = mesh.current;
    if (!node) return;
    const perspective = camera as import('three').PerspectiveCamera;
    node.getWorldPosition(world);
    const ppu = pixelsPerUnit(view.height, perspective.fov, camera.position.distanceTo(world));
    const thickness = hitThickness(size[grow], ppu);
    node.scale.set(size[0], size[1], size[2]);
    node.scale.setComponent(grow, thickness);
    node.userData.px = thickness * ppu; // measured, read by the test probe
  });
  return <mesh ref={mesh} position={position} scale={size} userData={{ hit: true }}><boxGeometry args={[1, 1, 1]} /><meshBasicMaterial visible={false} /></mesh>;
}

/** Marks a point a test or a screen reader tool can aim at; carries no visuals. */
const Probe = ({ id, position = [0, 0, 0] }: { id: PartId; position?: [number, number, number] }) => <object3D userData={{ probe: id }} position={position} />;

interface Base { opacity: number; emissive: Color; intensity: number }
/** Applies a part's display look to its meshes. Materials are touched only when the look changes. */
function applyLook(root: Object3D, look: ReturnType<typeof partLook>) {
  const key = look.opacity + '|' + look.emphasis;
  root.traverse(node => {
    const mesh = node as Mesh;
    if (!mesh.isMesh || mesh.userData.hit || mesh.userData.look === key) return;
    const material = mesh.material as MeshStandardMaterial;
    const base: Base = (mesh.userData.base ??= { opacity: material.opacity, emissive: material.emissive.clone(), intensity: material.emissiveIntensity });
    const wasTransparent = material.transparent;
    material.opacity = base.opacity * look.opacity;
    material.transparent = base.opacity * look.opacity < 1;
    material.depthWrite = !material.transparent;
    if (look.emphasis === 'none') { material.emissive.copy(base.emissive); material.emissiveIntensity = base.intensity; }
    else { material.emissive.copy(HIGHLIGHT); material.emissiveIntensity = look.emphasis === 'selected' ? 0.55 : 0.25; }
    if (wasTransparent !== material.transparent) material.needsUpdate = true;
    mesh.userData.look = key;
  });
}

/** Writes where each part can be hit, in CSS pixels over the canvas, for tests: `data-parts` on the canvas element. */
function PartProbe({ root }: { root: RefObject<Group | null> }) {
  const { camera, size, gl } = useThree();
  const point = useMemo(() => new Vector3(), []);
  useFrame(() => {
    const group = root.current;
    if (!group) return;
    const out: Record<string, { x: number; y: number; px: number | null }> = {};
    group.traverse(node => {
      const id = node.userData.probe as PartId | undefined;
      if (!id) return;
      node.getWorldPosition(point).project(camera);
      out[id] = { x: Math.round((point.x + 1) / 2 * size.width), y: Math.round((1 - point.y) / 2 * size.height), px: null };
    });
    group.traverse(node => {
      if (!node.userData.hit) return;
      let up: Object3D | null = node.parent;
      while (up && !up.userData.part) up = up.parent;
      const id = up?.userData.part as PartId | undefined;
      const entry = id ? out[id] : undefined;
      if (entry) entry.px = Math.round(Math.min(entry.px ?? Infinity, node.userData.px ?? Infinity));
    });
    const text = JSON.stringify(out);
    if (gl.domElement.dataset.parts !== text) gl.domElement.dataset.parts = text;
  });
  return null;
}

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

function Machine({ c }: { c: CaseValues }) {
  const run = useMemo(() => cslRun(params(c)), [c]);
  const root = useRef<Group>(null), hovered = useRef<PartId | null>(null);
  const wheel = useRef<Group>(null), lever = useRef<Group>(null), rod = useRef<Mesh>(null), ram = useRef<Group>(null), pinP = useRef<Mesh>(null);
  const wheelRadius = run.params.r * K + 0.5, d = run.params.d * K, L = run.params.L * K;
  const { gl, invalidate } = useThree();
  const xray = useSyncExternalStore(shaperSession.subscribe, () => shaperSession.get().xray);
  const ctx = useMemo<PartContext>(() => ({
    hover: id => { hovered.current = id; gl.domElement.style.cursor = id ? 'pointer' : ''; invalidate(); },
    // A click on the cover while X-ray is on goes through (the cover has no hit then); otherwise it selects the part.
    pick: id => selectPart(shaperSession, id, hiddenByCover),
  }), [gl, invalidate]);
  useEffect(() => () => { gl.domElement.style.cursor = ''; }, [gl]);
  // Poses are applied every frame from the store, so a running machine and a paused one use the same path.
  useFrame(() => {
    const snap = shaperSession.get(), p = cslPose(run, snap.theta);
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
    // Display state: highlight, fade and X-ray, from the pure rule in parts.ts.
    root.current?.children.forEach(child => {
      const id = child.userData.part as PartId | undefined;
      if (id) applyLook(child, partLook(id, snap.selected, hovered.current, snap.xray));
    });
  });
  const steel = { color: colour.steel, metalness: 0.8, roughness: 0.35 };
  return <PartCtx.Provider value={ctx}><group ref={root} onPointerMissed={() => { if (shaperSession.get().selected) selectPart(shaperSession, null, hiddenByCover); }}>
    {/* frame: floor slab, the back plate the mechanism is mounted on, ram guide ways and the lever pivot pin */}
    <Part id="frame">
      <Probe id="frame" position={[1.8, -0.6, 1.2]} />
      <mesh position={[(ENV.left + ENV.right) / 2, -0.75, 0]}><boxGeometry args={[ENV.right - ENV.left, 0.3, 3]} /><meshStandardMaterial color={colour.base} metalness={0.3} roughness={0.7} /></mesh>
      <mesh position={[(ENV.left + ENV.right) / 2, (ENV.top + ENV.bottom + 0.1) / 2, -0.5]}><boxGeometry args={[ENV.right - ENV.left, ENV.top - ENV.bottom - 0.1, 0.1]} /><meshStandardMaterial color={colour.base} metalness={0.3} roughness={0.7} /></mesh>
      {[-1, 1].map(side => <mesh key={side} position={[3.2, L + side * 0.46, 0.15]}><boxGeometry args={[6, 0.14, 0.8]} /><meshStandardMaterial {...steel} /></mesh>)}
      <mesh position={[0, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.14, 0.14, 0.3, 20]} /><meshStandardMaterial color={colour.steel} metalness={0.9} roughness={0.3} /></mesh>
    </Part>
    {/* crank wheel (the bull wheel) with its crank arm, rotating about C */}
    <Part id="crank">
      <Probe id="crank" position={[0.8, d + 0.8, 0]} />
      <group ref={wheel} position={[0, d, -0.2]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[wheelRadius, wheelRadius, 0.14, 48]} /><meshStandardMaterial color={colour.crank} metalness={0.5} roughness={0.45} /></mesh>
        <mesh position={[run.params.r * K / 2, 0, 0.1]}><boxGeometry args={[run.params.r * K, 0.2, 0.08]} /><meshStandardMaterial {...steel} /></mesh>
        <mesh position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.2, 0.2, 0.2, 24]} /><meshStandardMaterial color={colour.steel} metalness={0.8} roughness={0.35} /></mesh>
        <mesh position={[run.params.r * K, 0, 0.165]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.11, 0.11, 0.19, 20]} /><meshStandardMaterial color={colour.steel} metalness={0.9} roughness={0.3} /></mesh>
      </group>
    </Part>
    {/* slotted lever, pivoting about O */}
    <Part id="lever">
      <group ref={lever} position={[0, 0, -0.06]}>
        <Probe id="lever" position={[0.2, 0.3, 0.06]} />
        <Lever run={run} />
        {/* yoke: a plate fixed across the slot rails at the rod pin, so P is carried by solid lever material (model: P is a fixed point of the lever) */}
        <mesh position={[0, L, 0.16]}><boxGeometry args={[0.9, 0.44, 0.08]} /><meshStandardMaterial color={colour.lever} metalness={0.5} roughness={0.45} /></mesh>
        <Hit size={[0.6, d + run.params.r * K + 0.5, 0.1]} position={[0, (d + run.params.r * K + 0.5) / 2, 0.06]} grow={0} />
      </group>
    </Part>
    {/* connecting rod from the lever pin P to the ram pin R */}
    <Part id="rod">
      <mesh ref={pinP} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.12, 0.12, 0.26, 20]} /><meshStandardMaterial color={colour.steel} metalness={0.9} roughness={0.3} /></mesh>
      <mesh ref={rod}><boxGeometry args={[1, 0.2, 0.08]} /><meshStandardMaterial color={colour.ram} metalness={0.5} roughness={0.45} />
        <Probe id="rod" />
        <Hit size={[1, 0.2, 0.1]} grow={1} />
      </mesh>
    </Part>
    {/* ram with the tool head at the forward (cutting) end */}
    <Part id="ram">
      <group ref={ram}>
        <Probe id="ram" position={[0.6, 0, 0.26]} />
        <mesh><boxGeometry args={[2, 0.56, 0.5]} /><meshStandardMaterial color={colour.ram} metalness={0.5} roughness={0.45} /></mesh>
        <mesh position={[1.05, -0.3, 0]}><boxGeometry args={[0.3, 0.9, 0.5]} /><meshStandardMaterial {...steel} /></mesh>
        <mesh position={[1.28, -0.7, 0]}><boxGeometry args={[0.18, 0.16, 0.2]} /><meshStandardMaterial color="#F59E0B" metalness={0.6} roughness={0.4} /></mesh>
        <Hit size={[2, 0.56, 0.1]} position={[0, 0, 0.26]} grow={1} />
      </group>
    </Part>
    {/* cover over the lever and crank wheel; X-ray fades it, a display choice only (PV7) */}
    <Part id="cover">
      <Probe id="cover" position={[-1.6, 1.4, 0.6]} />
      <mesh position={[0, (ENV.top + ENV.bottom + 0.1) / 2, 0.55]} raycast={xray ? noHit : ThreeMesh.prototype.raycast}><boxGeometry args={[4.2, ENV.top - ENV.bottom - 0.1, 0.1]} /><meshStandardMaterial color={colour.casing} metalness={0.3} roughness={0.6} /></mesh>
    </Part>
    <PartProbe root={root} />
  </group></PartCtx.Provider>;
}

export default function PlantScene() {
  const store = shaperSession;
  const { camera, size, invalidate } = useThree();
  // Only the choices that change the geometry re-render the scene; angle and display state are read per frame.
  const r = useSyncExternalStore(store.subscribe, () => store.get().r), L = useSyncExternalStore(store.subscribe, () => store.get().L);
  const d = useSyncExternalStore(store.subscribe, () => store.get().d), rod = useSyncExternalStore(store.subscribe, () => store.get().rod);
  const c = useMemo<CaseValues>(() => ({ r, L, d, rod }), [r, L, d, rod]);
  // While paused the stage draws on demand, so any station change asks for one frame.
  useEffect(() => store.subscribe(() => invalidate()), [store, invalidate]);
  // Fixed framing of the whole envelope; pulled back on narrow stages so nothing is cropped.
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1), width = ENV.right - ENV.left + 1.6, distance = Math.max(10.5, width / (0.63 * aspect));
    camera.position.set(2.3, 2.3, distance);
    camera.lookAt((ENV.left + ENV.right) / 2, (ENV.top + ENV.bottom) / 2, 0);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size, invalidate]);
  return <Machine c={c} />;
}
