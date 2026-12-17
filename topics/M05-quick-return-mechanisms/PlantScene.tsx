// 3D scene of the generic shaper (chapter SSOT PV11, R2, R3, R5). Two kinds of part:
//  - the static machine (base, column with its window, arm, table, vise, screw) is one baked casting, authored in Blender from primitives
//    (assets/src/casting.py) and exported as a glTF with an albedo map and an occlusion/roughness/metalness map;
//  - the moving drive (bull gear, slotted lever, connecting rod, ram, tool head, pivot bosses) is built in code from the topic model's
//    dimensions (geometry.ts), because its size changes with the learner's choices.
// The room behind the machine is a rendered backdrop (assets/machine-shop-plate.jpg) drawn with the same fixed camera (shaperView.ts).
// All assets are original work of this repository (assets/PROVENANCE.md), so PV12 needs no third-party licence record.
// The scene owns no solver and no clock: every pose comes from model.ts through cslPose, driven by the station store.
// Units: 1 unit = 100 mm. Model x right, y up; z toward the viewer. Layers in z, back to front: wheel, lever, rod and ram, guard.
import { useEffect, useLayoutEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import { useFrame, useLoader, useThree } from '@react-three/fiber';
import { CanvasTexture, ClampToEdgeWrapping, LinearSRGBColorSpace, Mesh as ThreeMesh, MeshStandardMaterial, Object3D, SRGBColorSpace, TextureLoader } from 'three';
import type { BufferGeometry, Group, InstancedMesh, PerspectiveCamera, Texture } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { useRung } from '../../src/shared/plant/rungContext';
import { cslPose, cslRun } from './model';
import { WHEEL, boltCircle, boltGeometry, bossGeometry, gearRimGeometry, hubGeometry, leverGeometry, pinGeometry, ramBodyGeometry, rodGeometry, slideBlockGeometry, toolHead, wayGeometry, wheelWebGeometry, yokeGeometry } from './geometry';
import { getGrain } from '../../src/shared/plant/grain';
import { K, VIEW, WINDOW, modelParams, pivotHeight, verticalFov } from './shaperView';
import castingUrl from './assets/shaper-casting.glb?url';
import castingBaseUrl from './assets/shaper-casting-base.jpg?url';
import castingOrmUrl from './assets/shaper-casting-orm.jpg?url';
import plateUrl from './assets/machine-shop-plate.jpg?url';
import { hiddenByCover } from './parts';
import type { PartId } from './parts';
import { Hit, Part, PartCtx, PartProbe, Probe, applyPartLooks, noHit, resetLook } from './plantPicking';
import type { PartContext } from './plantPicking';
import { selectPart, shaperSession } from './plantStore';
import type { CaseValues } from './plantStore';

// Material classes (R4): painted casting, formed sheet, machined steel, and the role colours of the three moving links (X2).
const paint = { crank: '#2559DB', lever: '#0F766E', ram: '#7C3AED' };
// Every surface gets the same fine grain as a bump map (grain.ts): the strength differs, rough cast enamel the most, polished steel the least.
const grain = getGrain();
const grained = <T extends object>(m: T, bumpScale: number) => ({ ...m, bumpMap: grain, bumpScale });
const material = {
  casting: grained({ color: '#566A76', metalness: 0.1, roughness: 0.55 }, 0.5), // the same slate enamel as the baked casting
  steel: grained({ color: '#C9D0D8', metalness: 1, roughness: 0.28 }, 0.2),
  crank: grained({ color: paint.crank, metalness: 0.2, roughness: 0.42 }, 0.3),
  lever: grained({ color: paint.lever, metalness: 0.2, roughness: 0.42 }, 0.3),
  ram: grained({ color: paint.ram, metalness: 0.2, roughness: 0.42 }, 0.3),
  tool: grained({ color: '#E2A12B', metalness: 0.9, roughness: 0.3 }, 0.2),
  dark: { color: '#1E293B', metalness: 0.3, roughness: 0.7 },
} as const;
const Z = { wheel: -0.3, lever: 0, rod: 0.2 };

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

/** The loaded casting: one material for the baked maps (albedo, and occlusion/roughness/metalness packed in one image), one mesh per selectable part. */
function useCasting() {
  const gltf = useLoader(GLTFLoader, castingUrl);
  const [base, orm] = useLoader(TextureLoader, [castingBaseUrl, castingOrmUrl]) as [Texture, Texture];
  const rung = useRung();
  const { gl } = useThree();
  const maps = useMemo(() => {
    for (const t of [base, orm]) { t.flipY = false; t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy()); t.needsUpdate = true; } // glTF texture coordinates run top-down
    base.colorSpace = SRGBColorSpace; orm.colorSpace = LinearSRGBColorSpace;
    return { base, orm };
  }, [base, orm, gl]);
  // Without the lighting map (the Lighter rung) bare metal would reflect nothing and go black, so its share is reduced there.
  const frameMaterial = useMemo(() => new MeshStandardMaterial({ map: maps.base, aoMap: maps.orm, roughnessMap: maps.orm, metalnessMap: maps.orm, roughness: 1, metalness: rung === 'full' ? 1 : 0.3, bumpMap: grain, bumpScale: 0.5 }), [maps, rung]);
  const bezelMaterial = useMemo(() => frameMaterial.clone(), [frameMaterial]);
  useEffect(() => () => { frameMaterial.dispose(); bezelMaterial.dispose(); }, [frameMaterial, bezelMaterial]);
  const parts = useMemo(() => {
    const find = (name: string) => gltf.scene.getObjectByName(name) as ThreeMesh | undefined;
    const frame = find('frame'), cover = find('cover');
    if (!frame || !cover) throw new Error('The shaper casting is missing its frame or cover mesh');
    return { frame, cover };
  }, [gltf]);
  useLayoutEffect(() => {
    // The casting is authored in metres; the scene works in units of 100 mm. The two selectable meshes never fade (only the guard glass does) and glow gently when selected.
    parts.frame.material = frameMaterial; parts.cover.material = bezelMaterial;
    resetLook(parts.frame); resetLook(parts.cover); // new materials: the cached display state belongs to the old ones, so it is drawn again
    parts.frame.userData.noFade = parts.cover.userData.noFade = true; parts.frame.userData.glow = 0.2; parts.cover.userData.glow = 0.45;
    for (const m of [parts.frame, parts.cover]) { m.castShadow = true; m.receiveShadow = true; }
  }, [parts, frameMaterial, bezelMaterial]);
  return parts;
}

/** The rendered room behind the machine, drawn with the station's fixed camera. A wider stage shows its middle, a narrower one extends the edge rows. */
function Backdrop() {
  const { scene, size, invalidate } = useThree();
  const plate = useLoader(TextureLoader, plateUrl) as Texture;
  useLayoutEffect(() => {
    plate.colorSpace = SRGBColorSpace; plate.wrapS = plate.wrapT = ClampToEdgeWrapping;
    scene.background = plate;
    return () => { scene.background = null; };
  }, [plate, scene]);
  useLayoutEffect(() => {
    const rep = VIEW.plateAspect / Math.max(size.width / Math.max(size.height, 1), 0.2);
    plate.matrixAutoUpdate = false; plate.matrix.setUvTransform(0, (1 - rep) / 2, 1, rep, 0, 0, 0);
    invalidate();
  }, [plate, size, invalidate]);
  return null;
}

/** A soft dark footprint under the machine, so the base sits on the floor even where the sun's shadow does not reach (the Lighter rung has no shadow map). */
function useFootprint(): Texture {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 128;
    const g = canvas.getContext('2d');
    if (g) { g.fillStyle = '#000'; g.shadowColor = '#000'; g.shadowBlur = 14; g.fillRect(34, 34, 60, 60); }
    return new CanvasTexture(canvas);
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function Machine({ c }: { c: CaseValues }) {
  const run = useMemo(() => cslRun(modelParams(c)), [c]);
  const root = useRef<Group>(null), hovered = useRef<PartId | null>(null);
  const wheel = useRef<Group>(null), lever = useRef<Group>(null), rod = useRef<Group>(null), ram = useRef<Group>(null), pinP = useRef<Group>(null), block = useRef<Group>(null);
  const d = run.params.d * K, r = run.params.r * K, L = run.params.L * K, rodLen = run.params.rodLength * K, oy = pivotHeight(c.L);
  const { gl, invalidate } = useThree();
  const casting = useCasting(), footprint = useFootprint();
  const ctx = useMemo<PartContext>(() => ({
    hover: id => { hovered.current = id; gl.domElement.style.cursor = id ? 'pointer' : ''; invalidate(); },
    pick: id => selectPart(shaperSession, id, hiddenByCover),
  }), [gl, invalidate]);
  useEffect(() => () => { gl.domElement.style.cursor = ''; }, [gl]);

  // Geometry that depends on the case is rebuilt only when the case changes.
  const leverG = useGeometry(() => leverGeometry(d, r), [d, r]);
  const rodG = useGeometry(() => rodGeometry(rodLen), [rodLen]);
  const yokeG = useGeometry(yokeGeometry, []), webG = useGeometry(wheelWebGeometry, []), rimG = useGeometry(gearRimGeometry, []), hubG = useGeometry(hubGeometry, []);
  const blockG = useGeometry(slideBlockGeometry, []), pinG = useGeometry(() => pinGeometry(0.11, 0.5), []), pivotPinG = useGeometry(() => pinGeometry(0.14, 0.56), []), ramPinG = useGeometry(() => pinGeometry(0.1, 0.2), []);
  const ramG = useGeometry(ramBodyGeometry, []), wayG = useGeometry(() => wayGeometry(6.2), []), tool = useMemo(toolHead, []);
  useEffect(() => () => Object.values(tool).forEach(g => g.dispose()), [tool]);
  const bossO = useGeometry(() => bossGeometry(0.55, 0.16), []), bossC = useGeometry(() => bossGeometry(0.62, 0.16), []);

  // Moving parts cast and receive the soft shadow of the sun (full rung only, R5); hit proxies are invisible.
  useEffect(() => {
    root.current?.traverse(node => {
      const mesh = node as ThreeMesh;
      if (!mesh.isMesh || mesh.userData.hit) return;
      mesh.castShadow = true; mesh.receiveShadow = true;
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
    if (root.current) applyPartLooks(root.current, snap.selected, hovered.current, snap.xray);
  });

  // The machine is turned a little about the vertical axis so its right-hand side faces the viewer (shaperView.ts, VIEW.yaw).
  return <PartCtx.Provider value={ctx}><group rotation={[0, VIEW.yaw, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.2, 0.02, 0]} scale={[17, 11, 1]} raycast={noHit}><planeGeometry /><meshBasicMaterial map={footprint} transparent opacity={0.55} depthWrite={false} /></mesh>
    <group ref={root} onPointerMissed={() => { if (shaperSession.get().selected) selectPart(shaperSession, null, hiddenByCover); }}>
      {/* frame: the baked casting (base, column, arm, table, vise, screw), plus the parts that follow the case: bearing bosses, the ways behind the ram and the lever pivot pin */}
      <Part id="frame">
        <Probe id="frame" position={[3, 0.5, 3.3]} />
        <primitive object={casting.frame} scale={10} />
        <group position={[0, oy, 0]}>
          <mesh geometry={bossO} position={[0, 0, WINDOW.wall + 0.06]}><meshStandardMaterial {...material.casting} /></mesh>
          <mesh geometry={bossC} position={[0, d, WINDOW.wall + 0.06]}><meshStandardMaterial {...material.casting} /></mesh>
          <Bolts points={[...boltCircle(6, 0.44, 0, 0), ...boltCircle(8, 0.52, 0, d, Math.PI / 8)]} z={WINDOW.wall + 0.24} />
          {[-1, 1].map(side => <mesh key={side} geometry={wayG} position={[3.2, L + side * 0.46, -0.2]} scale={[1, 1, 0.5]}><meshStandardMaterial {...material.steel} /></mesh>)}
          <mesh geometry={pivotPinG} position={[0, 0, 0.02]}><meshStandardMaterial {...material.steel} /></mesh>
        </group>
      </Part>
      <group position={[0, oy, 0]}>
        {/* crank: the bull gear on its axis C (toothed ring, web, hub), a radial slide with the crank pin at radius r, and the block that carries the pin in the lever slot */}
        <Part id="crank">
          <Probe id="crank" position={[-1.09, d - 0.36, 0]} />
          <group ref={wheel} position={[0, d, Z.wheel]}>
            <mesh geometry={webG}><meshStandardMaterial {...material.crank} /></mesh>
            <mesh geometry={rimG}><meshStandardMaterial {...material.steel} /></mesh>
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
            <Probe id="rod" position={[-0.9, 0, 0.05]} />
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
      </group>
      {/* guard: the bezel round the window (part of the casting) and a clear polycarbonate sheet in it. The sheet never catches a click, so the parts
          behind it stay pickable; X-ray fades it so the parts show without its reflections (a display choice only, PV7). */}
      <Part id="cover">
        <Probe id="cover" position={[-2.0, WINDOW.cy, 1.13]} />
        <primitive object={casting.cover} scale={10} />
        <mesh position={[WINDOW.cx, WINDOW.cy, WINDOW.glass]} raycast={noHit} userData={{ glass: true }}>
          <planeGeometry args={[WINDOW.width, WINDOW.height]} />
          <meshStandardMaterial color="#D6E6F0" transparent opacity={0.16} roughness={0.04} metalness={0} envMapIntensity={1.8} depthWrite={false} />
        </mesh>
      </Part>
      <PartProbe root={root} />
    </group>
  </group></PartCtx.Provider>;
}

/** The floor takes the machine's shadow and nothing else: it is invisible apart from the shadow, so the rendered floor behind shows through. */
function ShadowFloor() {
  const rung = useRung();
  if (rung !== 'full') return null;
  return <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow raycast={noHit}><planeGeometry args={[120, 120]} /><shadowMaterial opacity={0.42} transparent /></mesh>;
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
  // The fixed station camera (shaperView.ts): the same one the backdrop was rendered with. Its width of view is fixed, so its height follows the stage.
  useEffect(() => {
    const perspective = camera as PerspectiveCamera;
    perspective.position.set(...VIEW.eye);
    perspective.fov = verticalFov(size.width / Math.max(size.height, 1)); perspective.near = 1; perspective.far = 220;
    perspective.lookAt(...VIEW.target);
    perspective.updateProjectionMatrix();
    invalidate();
  }, [camera, size, invalidate]);
  return <><Backdrop /><ShadowFloor /><Machine c={c} /></>;
}
