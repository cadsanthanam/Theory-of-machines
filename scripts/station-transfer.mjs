// What it costs to open ONE Plant station, measured two ways (master SSOT Q2: the budget is the gzip size; "record actual transfer separately").
//  - gzip:   every file at its gzip size, with ALL lazy JS/CSS and the shared studio map counted in full. This is the figure the 2 MiB cap is checked against. Unchanged.
//  - served: what the review host really sends. It compresses text (JS, CSS) and sends binary files as they are, so those count at their size on disk
//            (checked on the live host on 18 December 2026; docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md, finding C-01). Since plan item P1-1 the build gzips
//            the castings and light maps itself (assets/<name>.glb-<hash>.gz, vite.gz-assets.ts), so their size on disk is already the compressed one;
//            a .jpg stays as it is. The shared studio map counts only for a station
//            that brings no light map of its own, because only such a station fetches it (src/shared/plant/PlantStage.tsx: `setting?.environment ?? studioUrl`; finding C-02).
// "served" is a record, not a gate: nothing fails on it.

/** Base name of a fingerprinted asset: "assets/fixture-bay-plate-AbCd1234.jpg" gives "fixture-bay-plate", "assets/fixture-bay.hdr-AbCd1234.gz" gives "fixture-bay". */
export const baseName = f => f.path.slice('assets/'.length).replace(/-[A-Za-z0-9_-]{8}\.[a-z]+$/, '').replace(/\.(?:glb|hdr)$/, '');
/** True for a light map, as the build ships it ("assets/<name>.hdr-<hash>.gz"). */
export const isLightMap = f => /\.hdr-[A-Za-z0-9_-]{8}\.gz$/.test(f.path);
export const isShared = f => baseName(f) === 'studio';
const isText = f => /\.(?:js|css)$/.test(f.path);
/** Bytes the review host sends for one file: gzip size for text, the size on disk for binary files (a casting or a light map is gzipped by the build already). */
export const servedBytes = f => (isText(f) ? f.gzipBytes : f.bytes);

/**
 * @param {{path:string,bytes:number,gzipBytes:number}[]} plantFiles the build's lazy plant files: .jpg, and the gzipped castings and light maps
 * @param {Record<string,string[]>} stationAssets station id to the base-name prefixes of its own files
 * @param {number} gzipLazy gzip size of all lazy JS and CSS
 * @returns {{gzipStations:Record<string,number>,servedStations:Record<string,number>}}
 */
export function stationTransfer(plantFiles, stationAssets, gzipLazy) {
  const gzipStations = {}, servedStations = {};
  for (const [id, prefixes] of Object.entries(stationAssets)) {
    const own = plantFiles.filter(f => !isShared(f) && prefixes.some(p => baseName(f).startsWith(p))), shared = plantFiles.filter(isShared);
    const ownLightMap = own.some(isLightMap);
    gzipStations[id] = gzipLazy + [...own, ...shared].reduce((n, f) => n + f.gzipBytes, 0);
    servedStations[id] = gzipLazy + [...own, ...(ownLightMap ? [] : shared)].reduce((n, f) => n + servedBytes(f), 0);
  }
  return { gzipStations, servedStations };
}
