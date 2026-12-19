// Original, illustrative inspection bay. Architecture is batched into one vertex-coloured mesh.
// Only the hero machine casts a live shadow. No external images, light maps or animation loop.
import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { BoxGeometry, BufferGeometry, CanvasTexture, Color, Float32BufferAttribute, Fog, Matrix4, RepeatWrapping, SRGBColorSpace, Vector3 } from 'three';
import type { Group } from 'three';
import { useRung } from './rungContext';

function building(light: boolean) {
  const cube = new BoxGeometry(), positions: number[] = [], colours: number[] = [];
  const vertex = new Vector3(), normal = new Vector3(), colour = new Color();
  let side = 0;
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, hex: number, lean = 0) => {
    const m = new Matrix4().makeRotationY(side * Math.PI / 2)
      .multiply(new Matrix4().makeTranslation(x, y, z)).multiply(new Matrix4().makeRotationZ(lean));
    colour.setHex(hex);
    for (let i = 0; i < cube.index!.count; ++i) {
      const j = cube.index!.getX(i);
      vertex.fromBufferAttribute(cube.attributes.position!, j);
      vertex.set(vertex.x * w, vertex.y * h, vertex.z * d).applyMatrix4(m);
      normal.fromBufferAttribute(cube.attributes.normal!, j).transformDirection(m);
      const shade = (0.78 + 0.23 * normal.y - 0.14 * normal.x + 0.04 * normal.z) *
        (0.72 + Math.min(1, Math.max(vertex.y / 12, 0)) * 0.28);
      positions.push(vertex.x, vertex.y, vertex.z);
      colours.push(colour.r * shade, colour.g * shade, colour.b * shade);
    }
  };
  const steel = 0x485d67, lightSteel = 0x809197, dark = 0x2b3940, trim = 0xffbb38;
  for (side = 0; side < 4; side++) {
    box(0, 40, -81, 163, 80, 2, 0xdfdfd9);
    box(0, 7.8, -79.6, 160, 15.6, 1, 0x75908e);
    box(0, 1.1, -78.9, 160, 2.2, 1, steel);
    box(0, 15.6, -78.9, 160, 0.52, 0.85, 0xe8bc62);
    for (let i = -2; i <= 2; i++) {
      const x = 32 * i;
      box(x, 29, -79.5, 28.6, 17.5, 1.1, steel);
      // Tall industrial window banks with alternating translucent-looking panes and steel mullions.
      for (let a = -2; a <= 2; a++) for (let b = 0; b < 3; b++) {
        const glass = [0xb3c8d0, 0xd8e7eb, 0xf3f8fc][b]!;
        box(x + a * 5.55, 23.6 + b * 5.42, -78.8, 5.25, 5.12, 0.35, glass);
      }
      box(x, 20.3, -78.5, 29.2, 0.58, 2, lightSteel);
      box(x - 15.9, 38, -78, 1.65, 76, 3, steel);
      box(x - 15.9, 38, -76.4, 2.45, 76, 0.4, lightSteel);
      box(x - 15.9, 4.4, -76.2, 2.5, 8.8, 0.6, trim);
      if (i === 0 && side % 2 === 1) {
        box(x, 9.5, -77.5, 26, 19, 1.5, dark);
        box(x, 9.1, -76.5, 23, 18.2, 0.8, 0x94a5aa);
        if (!light) for (let k = 1; k <= 16; k++) box(x, k * 1.1, -76, 23, 0.07, 0.2, steel);
        box(x, 19.6, -76.8, 27, 1.4, 2, trim);
      } else if (!light) {
        const paint = (i + side) % 2 === 0 ? 0x406778 : 0x507976;
        if ((side + i + 8) % 3 === 0) {
          // Steel parts rack. The stock and spacing repeat across the bays.
          for (const a of [-1, 1]) for (const z of [-72, -64]) box(x + a * 10, 8, z, 0.65, 16, 0.65, steel);
          for (let row = 0; row < 4; row++) {
            const y = 0.55 + row * 4.2;
            box(x, y, -68, 20.5, 0.65, 8.7, 0xbd743e);
            for (let j = -1; j <= 1; j++) {
              if (row === 3 && j === 1) continue;
              const bin = (j + row + 3) % 3;
              const tint = [0x37628a, 0xaf9067, 0x7f939c][bin]!;
              box(x + j * 6.3, y + 1.65, -68, 5.75, 2.8, 6.1, tint);
              box(x + j * 6.3, y + 3.05, -68, 5.99, 0.26, 6.5, tint);
              box(x + j * 6.3, y + 1.85, -64.88, 2.1, 0.78, 0.08, 0xe9e5d5);
            }
          }
          continue;
        }
        // Tool chests, plinths, drawer pulls and wall-mounted service trunking.
        for (const a of [-1, 1]) {
          box(x + a * 5.5, 4, -67.5, 10.1, 7.6, 6.5, paint);
          box(x + a * 5.5, 0.52, -67.5, 9.7, 1.04, 6, dark);
          for (let k = 0; k < 4; k++) {
            box(x + a * 5.5, 1.65 + 1.7 * k, -64.1, 9.1, 1.55, 0.36, 0x51717a);
            box(x + a * 5.5, 2.2 + 1.7 * k, -63.8, 6.6, 0.17, 0.3, 0xc5c9c3);
          }
        }
        box(x, 8.1, -67.5, 22, 0.65, 8, 0xc29a6d);
        box(x, 12, -78.4, 28, 0.35, 0.5, 0xe9e2d5);
        if ((side + i) % 2) {
          box(x + 4, 8.9, -67, 4.6, 1, 4, 0x35556a);
          box(x + 4, 10.1, -67, 3.2, 1.65, 2.8, 0x43697e);
          for (const a of [-1, 1]) box(x + 4 + a * 1.4, 11.3, -67, 1, 1.2, 3.6, 0x778899);
          box(x - 5, 9, -68, 6, 1.5, 4, 0xa75c38);
          box(x - 5, 9.8, -68, 6.1, 0.23, 4.1, dark);
        }
      }
    }
    for (const y of [40, 44, 62]) box(0, y, -76.6, 160, 1.3, 2, steel);
    box(0, 41, -75, 160, 0.42, 2.6, trim);
    if (!light) {
      for (const y of [16.8, 17.6, 18.4]) box(0, y, -75, 160, 0.42, 0.47, y < 17 ? 0xa45435 : lightSteel);
      for (let i = -7; i <= 7; i++) box(i * 10, 17.6, -74.6, 0.28, 2.75, 0.45, dark);
    }
  }
  side = 0;
  box(0, 77, 0, 164, 1.8, 164, 0x98a4a6);
  for (let z = -64; z <= 64; z += 32) {
    for (const y of [60, 71]) box(0, y, z, 160, 1.1, 1.25, steel);
    for (let i = -8; i < 8; i++) box(i * 10 + 5, 65.5, z, 14.9, 0.65, 0.72, steel, (i % 2 ? 1 : -1) * 0.833);
    for (let x = -48; x <= 48; x += 32) {
      box(x, 56, z, 0.24, 8, 0.24, dark);
      box(x, 52, z, 13, 1, 3, dark);
      box(x, 51.45, z, 12.5, 0.36, 2.6, 0xffffff);
    }
  }
  box(0, 44, -34, 150, 4.7, 3.1, 0xe8a634);
  box(0, 46.4, -34, 150, 0.52, 4.7, 0xffc95e);
  box(0, 41.6, -34, 150, 0.52, 4.7, 0xba7922);
  box(27, 40, -34, 8.6, 3.1, 5.2, steel);
  for (const x of [26, 28]) box(x, 34.6, -34, 0.13, 9, 0.15, dark);
  box(27, 30, -34, 3, 2.4, 1.6, trim);
  cube.dispose();
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colours, 3));
  return geometry;
}

function concrete() {
  const tile = document.createElement('canvas'); tile.width = tile.height = 512;
  const g = tile.getContext('2d')!;
  const pixels = g.createImageData(512, 512);
  let seed = 41;
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = Math.imul(seed, 1664525) + 1013904223 | 0;
    const x = i / 4 % 512, y = Math.floor(i / 2048);
    const v = 148 + (seed >>> 28) + 2.4 * Math.sin(x / 19 + Math.sin(y / 8)) + 2.9 * Math.cos((x + y) / 25);
    pixels.data.set([v - 3, v + 1, v + 3, 255], i);
  }
  g.putImageData(pixels, 0, 0);
  g.strokeStyle = '#727b7c'; g.lineWidth = 1.8; g.strokeRect(0, 0, 512, 512);
  g.strokeStyle = '#b9bfc1'; g.lineWidth = 1; g.strokeRect(1.6, 1.6, 509, 509);
  const t = new CanvasTexture(tile); t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(10, 10); t.anisotropy = 4;
  return t;
}

// A second UV transform carries the shadows of the building and the light through the far windows.
// This single, small procedural texture is static. The station's own shadow stays live.
function ambient(light: boolean) {
  const map = document.createElement('canvas'); map.width = map.height = 512;
  const g = map.getContext('2d')!;
  g.translate(256, 256); g.scale(512 / 164, 512 / 164);
  g.fillStyle = '#c1c5cb'; g.fillRect(-82, -82, 164, 164);
  const lightPool = g.createRadialGradient(0, 0, 4, 0, 0, 78);
  lightPool.addColorStop(0, '#fcfcfc'); lightPool.addColorStop(0.75, '#bfc3c7'); lightPool.addColorStop(1, '#7b838d');
  g.fillStyle = lightPool; g.fillRect(-82, -82, 164, 164);
  g.save(); g.transform(1, 0, -0.48, 1, 0, 0);
  g.fillStyle = '#fff9de70';
  for (let i = -3; i <= 3; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 3; k++)
    g.fillRect(i * 31 + j * 6 - 12, -52 + k * 7.9, 5.1, 7.1);
  g.restore();
  for (let side = 0; side < 4; side++) {
    g.fillStyle = '#18273580'; g.shadowColor = '#182735'; g.shadowBlur = 14;
    if (!light) for (let i = -2; i <= 2; i++) {
      if (i === 0 && side % 2) continue;
      g.fillRect(i * 32 - 10.6, -72, 21.2, 8);
    }
    g.fillRect(-80, -82, 160, 5);
    g.rotate(Math.PI / 2);
  }
  const t = new CanvasTexture(map); t.channel = 0;
  return t;
}

export function Workshop({ enabled }: { enabled: boolean }) {
  const { scene, invalidate } = useThree();
  const group = useRef<Group>(null);
  const light = useRung() === 'light';
  const bay = useMemo(() => building(light), [light]);
  const floor = useMemo(concrete, []);
  const ao = useMemo(() => ambient(light), [light]);
  useLayoutEffect(() => () => ao.dispose(), [ao]);
  useLayoutEffect(() => () => bay.dispose(), [bay]);
  useLayoutEffect(() => () => floor.dispose(), [floor]);
  useLayoutEffect(() => {
    const old = scene.background, fog = scene.fog;
    scene.background = new Color('#cad4db');
    scene.fog = new Fog('#cfdae0', 44, 192);
    invalidate();
    return () => { scene.background = old; scene.fog = fog; invalidate(); };
  }, [scene, invalidate]);
  // Below the support plane the entire illustrative bay drops away to expose the underside.
  useFrame(({ camera }) => { if (group.current) group.current.visible = enabled && camera.position.y > 0.12; });
  return <>
    <directionalLight position={[0, -15, 4]} intensity={1.25} color="#e6f1ff" />
    <group ref={group}>
    <mesh geometry={bay}><meshBasicMaterial vertexColors toneMapped={false} /></mesh>
    <mesh position={[0, -0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[164, 164]} /><meshBasicMaterial map={floor} aoMap={ao} aoMapIntensity={0.94} toneMapped={false} />
    </mesh>
    {[-1, 1].map(k => <group key={k}>
      <mesh position={[0, -0.03, k * 13]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[36, 0.32]} /><meshBasicMaterial color="#e7b44d" /></mesh>
      <mesh position={[k * 18, -0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.32, 26.3]} /><meshBasicMaterial color="#e7b44d" /></mesh>
    </group>)}
    </group>
  </>;
}
