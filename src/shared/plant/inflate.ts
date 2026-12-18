// Reads a binary asset that the build ships gzipped (vite.gz-assets.ts; plan item P1-1). The review hosts send .glb and .hdr files uncompressed,
// so the build gzips them and the browser inflates them here: about half a megabyte less to download for a station with a large casting.
// The bytes decide, not the file name: gzip data is inflated, anything else is returned as it is. That covers the dev server (plain files)
// and a host that already undid the compression on the way.
// The browser's own DecompressionStream does the work where it exists (every current browser). Older ones get the small inflate routine
// that ships with three.js, loaded only then. No new dependency.

/** True for data that begins with the gzip signature (1f 8b). A .glb begins "glTF" and an .hdr "#?", so neither is mistaken for it. */
export const isGzip = (bytes: Uint8Array): boolean => bytes.length > 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;

const exact = (view: Uint8Array): ArrayBuffer => view.buffer.slice(view.byteOffset, view.byteOffset + view.byteLength) as ArrayBuffer;

/** The inflated bytes of gzip data; other data comes back unchanged. */
export async function inflate(data: ArrayBuffer): Promise<ArrayBuffer> {
  const view = new Uint8Array(data);
  if (!isGzip(view)) return data;
  if (typeof DecompressionStream === 'function') return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const { gunzipSync } = await import('three/addons/libs/fflate.module.js');
  return exact(gunzipSync(view));
}

/** Fetches a file and inflates it when it is gzip data. A missing file is an error, so the caller's fallback (the room light, the still images) takes over. */
export async function fetchInflated(url: string): Promise<ArrayBuffer> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load ${url}: HTTP ${response.status}`);
  return inflate(await response.arrayBuffer());
}
