// A fine surface grain for the machine's materials (bump map), made in code when the station opens: no file to download, so no page weight.
// Real cast iron, machined steel and enamel are never perfectly smooth; the grain breaks up the clean CG highlights. Display only.
import { CanvasTexture, RepeatWrapping, LinearMipmapLinearFilter, LinearFilter } from 'three';

/** A small seeded random generator, so the grain is the same on every machine and in every test. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Grey values 0..255 of `size` x `size` smooth noise from three layers: broad (4 px cells), medium (2 px) and fine (1 px), each smoothed by bilinear upscaling. */
export function grainPixels(size = 128, seed = 7): Uint8ClampedArray<ArrayBuffer> {
  const rand = mulberry32(seed), out = new Float32Array(size * size);
  for (const [cells, weight] of [[size / 8, 0.5], [size / 4, 0.3], [size, 0.2]] as const) {
    const n = Math.max(2, Math.round(cells)), grid = Float32Array.from({ length: n * n }, () => rand());
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const gx = (x / size) * n, gy = (y / size) * n, x0 = Math.floor(gx) % n, y0 = Math.floor(gy) % n, x1 = (x0 + 1) % n, y1 = (y0 + 1) % n, fx = gx - Math.floor(gx), fy = gy - Math.floor(gy); // wraps, so the texture tiles
      const top = grid[y0 * n + x0]! * (1 - fx) + grid[y0 * n + x1]! * fx, bottom = grid[y1 * n + x0]! * (1 - fx) + grid[y1 * n + x1]! * fx;
      out[y * size + x]! += (top * (1 - fy) + bottom * fy) * weight;
    }
  }
  const pixels = new Uint8ClampedArray(new ArrayBuffer(size * size * 4));
  for (let i = 0; i < size * size; i++) { const v = Math.round(out[i]! * 255); pixels[i * 4] = pixels[i * 4 + 1] = pixels[i * 4 + 2] = v; pixels[i * 4 + 3] = 255; }
  return pixels;
}

let texture: CanvasTexture | null | undefined;
/** The shared grain texture (one for the whole station), or null where there is no canvas (a test without a DOM). */
export function getGrain(): CanvasTexture | null {
  if (texture !== undefined) return texture;
  if (typeof document === 'undefined') return (texture = null);
  const canvas = document.createElement('canvas'), size = 128; canvas.width = canvas.height = size;
  const g = canvas.getContext('2d');
  if (!g) return (texture = null);
  g.putImageData(new ImageData(grainPixels(size), size, size), 0, 0);
  texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping; texture.repeat.set(6, 6); texture.generateMipmaps = true;
  texture.minFilter = LinearMipmapLinearFilter; texture.magFilter = LinearFilter;
  return texture;
}
