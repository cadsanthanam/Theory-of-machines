// Picking and display state of the shaper scene (chapter SSOT PV6, PV7). Selection and hover are display only: they never reach the model.
// Kept apart from the machine so the geometry file and the scene stay about the machine. Imported only by PlantScene (lazy 3D code).
import { createContext, useContext, useMemo, useRef } from 'react';
import type { ReactNode, RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Color, Vector3 } from 'three';
import type { Group, Mesh, MeshStandardMaterial, Object3D, PerspectiveCamera } from 'three';
import { hitThickness, pixelsPerUnit } from '../../src/shared/plant/picking';
import { partLook } from './parts';
import type { PartId } from './parts';

export interface PartContext { hover: (id: PartId | null) => void; pick: (id: PartId) => void }
export const PartCtx = createContext<PartContext>({ hover: () => undefined, pick: () => undefined });
const HIGHLIGHT = new Color('#3B82F6');
export const noHit = () => null; // a faded cover must not catch clicks meant for the parts behind it

/** A selectable part: hover, click and tap land here. Parts are direct children of the machine group. */
export function Part({ id, children }: { id: PartId; children: ReactNode }) {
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
export function Hit({ size, position = [0, 0, 0], grow }: { size: [number, number, number]; position?: [number, number, number]; grow: 0 | 1 }) {
  const mesh = useRef<Mesh>(null), world = useMemo(() => new Vector3(), []);
  const { camera, size: view } = useThree();
  useFrame(() => {
    const node = mesh.current;
    if (!node) return;
    const perspective = camera as PerspectiveCamera;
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
export const Probe = ({ id, position = [0, 0, 0] }: { id: PartId; position?: [number, number, number] }) => <object3D userData={{ probe: id }} position={position} />;

interface Base { opacity: number; emissive: Color; intensity: number }
/** Applies a part's display look to its meshes. Materials are touched only when the look changes. */
export function applyLook(root: Object3D, look: ReturnType<typeof partLook>) {
  const key = look.opacity + '|' + look.emphasis;
  root.traverse(node => {
    const mesh = node as Mesh;
    if (!mesh.isMesh || mesh.userData.hit || mesh.userData.look === key) return;
    const material = mesh.material as MeshStandardMaterial;
    const base: Base = (mesh.userData.base ??= { opacity: material.opacity, emissive: material.emissive.clone(), intensity: material.emissiveIntensity });
    const wasTransparent = material.transparent;
    const fade = mesh.userData.noFade ? 1 : look.opacity; // a large baked casting is highlighted, never made see-through
    material.opacity = base.opacity * fade;
    material.transparent = base.opacity * fade < 1;
    material.depthWrite = !material.transparent;
    if (look.emphasis === 'none') { material.emissive.copy(base.emissive); material.emissiveIntensity = base.intensity; }
    else { material.emissive.copy(HIGHLIGHT); material.emissiveIntensity = (look.emphasis === 'selected' ? 0.55 : 0.25) * ((mesh.userData.glow as number | undefined) ?? 1); }
    if (wasTransparent !== material.transparent) material.needsUpdate = true;
    mesh.userData.look = key;
  });
}

/** Forget the display state cached on a mesh, for when its material is replaced (the cache is keyed on the look alone, not on the material). */
export function resetLook(mesh: Object3D) {
  mesh.traverse(node => { delete node.userData.look; delete node.userData.base; });
}

/** Display state for every tagged part, wherever it sits under `root` (a part may be wrapped in an untagged group, such as the mechanism offset). */
export function applyPartLooks(root: Object3D, selected: PartId | null, hovered: PartId | null, xray: boolean) {
  root.traverse(node => {
    const id = node.userData.part as PartId | undefined;
    if (id) applyLook(node, partLook(id, selected, hovered, xray));
  });
}

/** Test hooks on the canvas element: `data-parts` (where each part can be hit, in CSS pixels) and `data-cost` (draw calls, triangles, geometries). */
export function PartProbe({ root }: { root: RefObject<Group | null> }) {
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
    // Render cost of the frame that is being drawn, so a test can hold the station to its budget and catch geometry that is never released.
    // useFrame runs before the render, so read after it (next animation frame); a read inside the callback would report the previous render,
    // which after the environment map loads is a one-call PMREM pass and, with an idle (demand) loop, would never be corrected.
    requestAnimationFrame(() => {
      const cost = JSON.stringify({ calls: gl.info.render.calls, triangles: gl.info.render.triangles, geometries: gl.info.memory.geometries });
      if (gl.domElement.dataset.cost !== cost) gl.domElement.dataset.cost = cost;
    });
  });
  return null;
}

