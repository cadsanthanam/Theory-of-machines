// 3D scene of the generic shaper drive (chapter SSOT PV11, R2, R3, R5). Every part is built in code from the profiles in geometry.ts
// (bevelled extrusions, lathe solids, instanced bolts); no third-party asset, so PV12 needs no licence record.
// It owns no solver and no clock: every pose comes from model.ts through cslPose, driven by the station store.
// Units: 1 unit = 100 mm. Model x right, y up; z toward the viewer. Layers in z, back to front: back plate, bull wheel, lever, rod and ram, cover.
import { useEffect, useLayoutEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Mesh as ThreeMesh, Object3D } from 'three';
import type { BufferGeometry, Group, InstancedMesh } from 'three';
import { cslPose, cslRun } from './model';
import { WHEEL, boltCircle, boltGeometry, bossGeometry, coverRimGeometry, hubGeometry, leverGeometry, pinGeometry, plateGeometry, ramBodyGeometry, rodGeometry, slideBlockGeometry, toolHead, wayGeometry, wheelRimGeometry, wheelWebGeometry, yokeGeometry } from './geometry';
import { hiddenByCover, partLook } from './parts';
import type { PartId } from './parts';
import { Hit, Part, PartCtx, PartProbe, Probe, applyLook, noHit } from './plantPicking';
import type { PartContext } from './plantPicking';
import { selectPart, shaperSession } from './plantStore';
import type { CaseValues } from './plantStore';

const K = 10; // metres to scene units
// Material classes (R4): painted casting, formed sheet, machined steel, and the role colours of the three moving links (X2).
const paint = { crank: '#2559DB', lever: '#0F766E', ram: '#7C3AED' };
const material = {
  casting: { color: '#475569', metalness: 0.2, roughness: 0.65 },
  cover: { color: '#7A8CA3', metalness: 0.15, roughness: 0.5 },
  steel: { color: '#CBD5E1', metalness: 0.85, roughness: 0.32 },
  crank: { color: paint.crank, metalness: 0.4, roughness: 0.45 },
  lever: { color: paint.lever, metalness: 0.4, roughness: 0.45 },
  ram: { color: paint.ram, metalness: 0.4, roughness: 0.45 },
  tool: { color: '#F59E0B', metalness: 0.6, roughness: 0.4 },
  dark: { color: '#1E293B', metalness: 0.3, roughness: 0.7 },
} as const;
const params = (c: CaseValues) => ({ d: c.d / 1000, r: c.r / 1000, L: c.L / 1000, rodLength: c.rod / 1000, omega: Math.PI });
// Envelope for every case a learner can choose (parts.ts), so the plate, the cover and the camera never change size between cases.
const ENV = { left: -2.8, right: 6.4, bottom: -0.9, top: 4.4 };
const ENV_W = ENV.right - ENV.left, ENV_H = ENV.top - ENV.bottom - 0.1, ENV_CX = (ENV.left + ENV.right) / 2, ENV_CY = (ENV.top + ENV.bottom + 0.1) / 2;
const Z = { plate: -0.54, wheel: -0.3, lever: 0, rod: 0.2, cover: 0.55 };

/** Builds geometry once per dependency change and disposes it when replaced or unmounted (GPU memory, repeated mounting). */
function useGeometry<T extends BufferGeometry>(make: () => T, deps: ReadonlyArray<unknown>): T {
  const geometry = useMemo(make, deps);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

/** Bolt heads as one instanced mesh: [x, y] positions in the parent's frame at depth z. */
function Bolts({ points, z, radius = 0.06 }: { points: ReadonlyArray<readonly [number, number]>; z: number; radius?: number }) {
  const mesh = useRef<InstancedMesh>(null), geometry = useGeometry(() => boltGeometry(radius), [radius]);
  useLayoutEffect(() => {
    const node = mesh.current, dummy = new Object3D();
    if (!node) return;
    points.forEach(([x, y], i) => { dummy.position.set(x, y, z); dummy.updateMatrix(); node.setMatrixAt(i, dummy.matrix); });
    node.instanceMatrix.needsUpdate = true;
  }, [points, z]);
  return <instancedMesh ref={mesh} args={[geometry, undefined, points.length]}><meshStandardMaterial {...material.steel} /></instancedMesh>;
}

function Machine({ c }: { c: CaseValues }) {
  const run = useMemo(() => cslRun(params(c)), [c]);
  const root = useRef<Group>(null), hovered = useRef<PartId | null>(null);
  const wheel = useRef<Group>(null), lever = useRef<Group>(null), rod = useRef<Group>(null), ram = useRef<Group>(null), pinP = useRef<Group>(null), block = useRef<Group>(null);
  const d = run.params.d * K, r = run.params.r * K, L = run.params.L * K, rodLen = run.params.rodLength * K;
  const { gl, invalidate } = useThree();
  const xray = useSyncExternalStore(shaperSession.subscribe, () => shaperSession.get().xray);
  const ctx = useMemo<PartContext>(() => ({
    hover: id => { hovered.current = id; gl.domElement.style.cursor = id ? 'pointer' : ''; invalidate(); },
    pick: id => selectPart(shaperSession, id, hiddenByCover),
  }), [gl, invalidate]);
  useEffect(() => () => { gl.domElement.style.cursor = ''; }, [gl]);

  // Geometry that depends on the case is rebuilt only when the case changes.
  const leverG = useGeometry(() => leverGeometry(d, r), [d, r]);
  const rodG = useGeometry(() => rodGeometry(rodLen), [rodLen]);
  const yokeG = useGeometry(yokeGeometry, []), webG = useGeometry(wheelWebGeometry, []), rimG = useGeometry(wheelRimGeometry, []), hubG = useGeometry(hubGeometry, []);
  const blockG = useGeometry(slideBlockGeometry, []), pinG = useGeometry(() => pinGeometry(0.11, 0.5), []), pivotPinG = useGeometry(() => pinGeometry(0.14, 0.56), []), ramPinG = useGeometry(() => pinGeometry(0.1, 0.2), []);
  const ramG = useGeometry(ramBodyGeometry, []), wayG = useGeometry(() => wayGeometry(6.2), []), tool = useMemo(toolHead, []);
  useEffect(() => () => Object.values(tool).forEach(g => g.dispose()), [tool]);
  const plinthG = useGeometry(() => { const g = plateGeometry(ENV_W, 3, 0.3, 0.15); g.rotateX(-Math.PI / 2); return g; }, []);
  const plateG = useGeometry(() => plateGeometry(ENV_W, ENV_H, 0.12), []), coverG = useGeometry(() => plateGeometry(4.2, ENV_H, 0.08, 0.25), []), coverRimG = useGeometry(() => coverRimGeometry(4.2, ENV_H), []);
  const bossO = useGeometry(() => bossGeometry(0.55, 0.16), []), bossC = useGeometry(() => bossGeometry(0.62, 0.16), []);

  // Parts cast and receive the soft shadow of the shared key light (full rung only, R5). The cover is a thin faded sheet and casts none;
  // hit proxies are invisible.
  useEffect(() => {
    root.current?.traverse(node => {
      const mesh = node as ThreeMesh;
      if (!mesh.isMesh || mesh.userData.hit) return;
      const cover = node.parent?.userData.part === 'cover';
      mesh.castShadow = !cover; mesh.receiveShadow = true;
    });
  }, [c]);

  // Poses are applied every frame from the store, so a running machine and a paused one use the same path (joint positions come from the model, R2).
  useFrame(() => {
    const snap = shaperSession.get(), p = cslPose(run, snap.theta);
    if (wheel.current) wheel.current.rotation.z = p.theta;
    if (lever.current) lever.current.rotation.z = p.slotAngle - Math.PI / 2;
    const B = { x: p.B.x * K, y: p.B.y * K }, P = { x: p.P.x * K, y: p.P.y * K }, R = { x: p.R.x * K, y: p.R.y * K };
    if (block.current) { block.current.position.set(B.x, B.y, Z.lever); block.current.rotation.z = p.slotAngle; }
    if (pinP.current) pinP.current.position.set(P.x, P.y, Z.rod - 0.03);
    if (rod.current) {
      rod.current.position.set((P.x + R.x) / 2, (P.y + R.y) / 2, Z.rod);
      rod.current.rotation.z = Math.atan2(R.y - P.y, R.x - P.x);
    }
    if (ram.current) ram.current.position.set(R.x, R.y, Z.rod);
    // Display state: highlight, fade and X-ray, from the pure rule in parts.ts.
    root.current?.children.forEach(child => {
      const id = child.userData.part as PartId | undefined;
      if (id) applyLook(child, partLook(id, snap.selected, hovered.current, snap.xray));
    });
  });

  return <PartCtx.Provider value={ctx}><group ref={root} onPointerMissed={() => { if (shaperSession.get().selected) selectPart(shaperSession, null, hiddenByCover); }}>
    {/* frame: plinth, back plate, bearing bosses with bolts, rails behind the ram, and the lever pivot pin */}
    <Part id="frame">
      <Probe id="frame" position={[ENV_CX, -0.6, 1.2]} />
      <mesh geometry={plinthG} position={[ENV_CX, -0.75, 0]}><meshStandardMaterial {...material.casting} /></mesh>
      <mesh geometry={plateG} position={[ENV_CX, ENV_CY, Z.plate]}><meshStandardMaterial {...material.casting} /></mesh>
      <mesh geometry={bossO} position={[0, 0, Z.plate + 0.06]}><meshStandardMaterial {...material.casting} /></mesh>
      <mesh geometry={bossC} position={[0, d, Z.plate + 0.06]}><meshStandardMaterial {...material.casting} /></mesh>
      <Bolts points={[...boltCircle(6, 0.44, 0, 0), ...boltCircle(8, 0.52, 0, d, Math.PI / 8)]} z={Z.plate + 0.24} />
      {[-1, 1].map(side => <mesh key={side} geometry={wayG} position={[3.2, L + side * 0.46, -0.2]} scale={[1, 1, 0.5]}><meshStandardMaterial {...material.steel} /></mesh>)}
      <mesh geometry={pivotPinG} position={[0, 0, 0.02]}><meshStandardMaterial {...material.steel} /></mesh>
    </Part>
    {/* crank: the bull wheel on its axis C, a radial slide with the crank pin at radius r, and the block that carries the pin in the lever slot */}
    <Part id="crank">
      <Probe id="crank" position={[0.8, d + 0.8, 0]} />
      <group ref={wheel} position={[0, d, Z.wheel]}>
        <mesh geometry={webG}><meshStandardMaterial {...material.crank} /></mesh>
        <mesh geometry={rimG}><meshStandardMaterial {...material.crank} /></mesh>
        <mesh geometry={hubG}><meshStandardMaterial {...material.steel} /></mesh>
        {[-1, 1].map(side => <mesh key={side} position={[0.95, side * 0.13, 0.07]}><boxGeometry args={[0.8, 0.05, 0.05]} /><meshStandardMaterial {...material.steel} /></mesh>)}
        <mesh geometry={pinG} position={[r, 0, 0.22]}><meshStandardMaterial {...material.steel} /></mesh>
        <Bolts points={boltCircle(6, WHEEL.hub - 0.1, 0, 0)} z={0.2} radius={0.045} />
      </group>
      <group ref={block}><mesh geometry={blockG}><meshStandardMaterial {...material.steel} /></mesh></group>
    </Part>
    {/* slotted lever, pivoting about O, with the yoke that carries the rod pin P */}
    <Part id="lever">
      <group ref={lever} position={[0, 0, Z.lever]}>
        <Probe id="lever" position={[0.2, 0.3, 0.06]} />
        <mesh geometry={leverG}><meshStandardMaterial {...material.lever} /></mesh>
        <mesh geometry={yokeG} position={[0, L, 0.12]}><meshStandardMaterial {...material.lever} /></mesh>
        <Hit size={[0.6, d + r + 0.5, 0.1]} position={[0, (d + r + 0.5) / 2, 0.06]} grow={0} />
      </group>
    </Part>
    {/* connecting rod from the lever pin P to the ram pin R */}
    <Part id="rod">
      <group ref={pinP}><mesh geometry={pinG} scale={[1, 1, 0.8]}><meshStandardMaterial {...material.steel} /></mesh></group>
      <group ref={rod}>
        <mesh geometry={rodG}><meshStandardMaterial {...material.ram} /></mesh>
        <Probe id="rod" />
        <Hit size={[rodLen, 0.2, 0.1]} grow={1} />
      </group>
    </Part>
    {/* ram with the tool head at the forward (cutting) end */}
    <Part id="ram">
      <group ref={ram}>
        <Probe id="ram" position={[0.6, 0, 0.3]} />
        <mesh geometry={ramG}><meshStandardMaterial {...material.ram} /></mesh>
        <mesh position={[0, 0, 0.255]}><boxGeometry args={[1.5, 0.05, 0.01]} /><meshStandardMaterial {...material.dark} /></mesh>
        <mesh geometry={ramPinG} position={[0, 0, 0.3]}><meshStandardMaterial {...material.steel} /></mesh>
        <Bolts points={[[-0.85, 0.15], [-0.85, -0.15], [0.7, 0.15], [0.7, -0.15]]} z={0.27} radius={0.05} />
        <mesh geometry={tool.slide} position={[1.18, -0.3, 0]}><meshStandardMaterial {...material.steel} /></mesh>
        <mesh geometry={tool.clapper} position={[1.28, -0.68, 0.02]}><meshStandardMaterial {...material.casting} /></mesh>
        <mesh geometry={tool.post} position={[1.28, -0.8, 0.16]}><meshStandardMaterial {...material.steel} /></mesh>
        <mesh geometry={tool.bit} position={[1.36, -0.92, 0.02]}><meshStandardMaterial {...material.tool} /></mesh>
        <Hit size={[2, 0.56, 0.1]} position={[0, 0, 0.3]} grow={1} />
      </group>
    </Part>
    {/* cover over the lever and crank wheel; X-ray fades it, a display choice only (PV7) */}
    <Part id="cover">
      <Probe id="cover" position={[-1.6, 1.4, 0.7]} />
      <mesh geometry={coverG} position={[0, ENV_CY, Z.cover]} raycast={xray ? noHit : ThreeMesh.prototype.raycast}><meshStandardMaterial {...material.cover} /></mesh>
      <mesh geometry={coverRimG} position={[0, ENV_CY, Z.cover + 0.06]} raycast={xray ? noHit : ThreeMesh.prototype.raycast}><meshStandardMaterial {...material.cover} /></mesh>
      <Bolts points={[[-1.9, ENV_CY + ENV_H / 2 - 0.3], [1.9, ENV_CY + ENV_H / 2 - 0.3], [-1.9, ENV_CY - ENV_H / 2 + 0.3], [1.9, ENV_CY - ENV_H / 2 + 0.3], [0, ENV_CY + ENV_H / 2 - 0.3], [0, ENV_CY - ENV_H / 2 + 0.3]]} z={Z.cover + 0.1} radius={0.07} />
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
    const aspect = size.width / Math.max(size.height, 1), width = ENV_W + 1.6, distance = Math.max(10.5, width / (0.63 * aspect));
    camera.position.set(2.3, 2.3, distance);
    camera.lookAt(ENV_CX, (ENV.top + ENV.bottom) / 2, 0);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size, invalidate]);
  return <Machine c={c} />;
}

