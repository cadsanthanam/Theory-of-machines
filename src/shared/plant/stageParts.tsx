// Pieces every rendered station scene needs, so a new station does not copy them (chapter SSOT R5, PV11): the rendered room behind the machine,
// the soft footprint and the shadow floor, and the baked casting (one glTF mesh with an albedo map and one packed occlusion, roughness and
// metalness map). Imported only by a station's lazy scene, so a poster visit loads none of it (U7).
import { useEffect, useLayoutEffect, useMemo, useSyncExternalStore } from 'react';
import { useLoader, useThree } from '@react-three/fiber';
import { CanvasTexture, ClampToEdgeWrapping, Color, LinearSRGBColorSpace, Loader, LoaderUtils, MeshStandardMaterial, SRGBColorSpace, TextureLoader } from 'three';
import type { Mesh, Texture } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { fetchInflated } from './inflate';
import { useRung } from './rungContext';
import { getGrain } from './grain';
import { inspection } from './inspection';
import { plantView } from './viewStore';

/** A hit test that never hits: for display-only meshes (the shadow floor, the footprint) that must not catch a pointer. */
export const noHit = () => null;

/** Plain studio grey behind the machine while the learner looks around: the rendered room fits only the station's home camera. */
const NEUTRAL = '#cfd5db';

/**
 * The rendered room behind the machine, drawn with the station's fixed camera. A wider stage shows its middle, a narrower one extends the edge rows.
 * Once the learner moves the camera away from home (Look around) the room would no longer fit the machine, so it gives way to a plain grey until
 * Reset view brings the home camera back.
 */
export function Backdrop({ url, plateAspect }: { url: string; plateAspect: number }) {
  const { scene, size, invalidate } = useThree();
  const plate = useLoader(TextureLoader, url) as Texture;
  const open = useSyncExternalStore(inspection.subscribe, () => inspection.get().open);
  const away = useSyncExternalStore(plantView.subscribe, () => plantView.get().eye !== null);
  useLayoutEffect(() => {
    if (open) return;
    plate.colorSpace = SRGBColorSpace; plate.wrapS = plate.wrapT = ClampToEdgeWrapping;
    scene.background = away ? new Color(NEUTRAL) : plate;
    invalidate();
    return () => { scene.background = null; };
  }, [plate, scene, away, open, invalidate]);
  useLayoutEffect(() => {
    const rep = plateAspect / Math.max(size.width / Math.max(size.height, 1), 0.2);
    plate.matrixAutoUpdate = false; plate.matrix.setUvTransform(0, (1 - rep) / 2, 1, rep, 0, 0, 0);
    invalidate();
  }, [plate, plateAspect, size, invalidate]);
  return null;
}

/** A soft dark footprint texture, so a base sits on the floor even where the sun's shadow does not reach (the Lighter rung has no shadow map). */
export function useFootprint(): Texture {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 128;
    const g = canvas.getContext('2d');
    if (g) { g.fillStyle = '#000'; g.shadowColor = '#000'; g.shadowBlur = 14; g.fillRect(34, 34, 60, 60); }
    return new CanvasTexture(canvas);
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

/** The floor takes the machine's shadow and nothing else: it is invisible apart from the shadow, so the rendered floor behind shows through. */
export function ShadowFloor() {
  const rung = useRung();
  if (rung !== 'full') return null;
  return <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow raycast={noHit}><planeGeometry args={[120, 120]} /><shadowMaterial opacity={0.42} transparent /></mesh>;
}

/**
 * A glTF loader for a casting that the build ships gzipped (plan item P1-1): it fetches the file, inflates it when it is gzip data, and hands the bytes
 * to three.js's own GLTFLoader. Same result as GLTFLoader on the plain file; a failed download or an unreadable file is reported the same way, so the still images take over.
 */
export class InflatingGLTFLoader extends Loader<GLTF> {
  override load(url: string, onLoad: (gltf: GLTF) => void, _onProgress?: (event: ProgressEvent) => void, onError?: (error: unknown) => void): void {
    this.manager.itemStart(url);
    const fail = (error: unknown) => { onError?.(error); this.manager.itemError(url); this.manager.itemEnd(url); };
    // parse() reports most faults through its error callback but throws at once on data that is not glTF at all (a host's error page sent with
    // status 200), as GLTFLoader.load guards against. The catch after the parse step turns that into the same load error; each fault reaches fail once.
    fetchInflated(url).then(buffer => new GLTFLoader(this.manager).parse(buffer, LoaderUtils.extractUrlBase(url), gltf => { onLoad(gltf); this.manager.itemEnd(url); }, fail)).catch(fail);
  }
}

/** The loaded casting: the named mesh of the glTF with one material for the baked maps. The casting is authored in metres; scale it 10 to scene units (1 unit = 100 mm). */
export function useBakedCasting(urls: { glb: string; base: string; orm: string }, meshName: string, glow = 0.2): Mesh {
  const gltf = useLoader(InflatingGLTFLoader, urls.glb);
  const [base, orm] = useLoader(TextureLoader, [urls.base, urls.orm]) as [Texture, Texture];
  const rung = useRung();
  const { gl } = useThree();
  const maps = useMemo(() => {
    for (const t of [base, orm]) { t.flipY = false; t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy()); t.needsUpdate = true; } // glTF texture coordinates run top-down
    base.colorSpace = SRGBColorSpace; orm.colorSpace = LinearSRGBColorSpace;
    return { base, orm };
  }, [base, orm, gl]);
  // Without the lighting map (the Lighter rung) bare metal would reflect nothing and go black, so its share is reduced there.
  const material = useMemo(() => new MeshStandardMaterial({ map: maps.base, aoMap: maps.orm, roughnessMap: maps.orm, metalnessMap: maps.orm, roughness: 1, metalness: rung === 'full' ? 1 : 0.3, bumpMap: getGrain(), bumpScale: 0.5 }), [maps, rung]);
  useEffect(() => () => material.dispose(), [material]);
  const mesh = useMemo(() => {
    const found = gltf.scene.getObjectByName(meshName) as Mesh | undefined;
    if (!found) throw new Error(`The casting is missing its ${meshName} mesh`);
    // The loader owns the source node. Mount only a clone so later visits can still find it.
    return found.clone(false);
  }, [gltf, meshName]);
  useLayoutEffect(() => {
    mesh.material = material; mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData.glow = glow;
  }, [mesh, material, glow]);
  return mesh;
}
