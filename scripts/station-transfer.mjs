// What it costs to open ONE Plant station, measured three ways (master SSOT Q2: the budget is the gzip size; "record actual transfer separately").
//  - gzip:    every file at its gzip size, with ALL lazy JS/CSS and the shared studio map counted in full. This is the figure the 2 MiB cap is checked against. Unchanged.
//  - served:  what the review host really sends. It compresses text (JS, CSS) and sends binary files as they are, so those count at their size on disk
//             (checked on the live host on 18 December 2026; docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md, finding C-01). Since plan item P1-1 the build gzips
//             the castings and light maps itself (assets/<name>.glb-<hash>.gz, vite.gz-assets.ts), so their size on disk is already the compressed one;
//             a .jpg stays as it is. The shared studio map counts only for a station
//             that brings no light map of its own, because only such a station fetches it (src/shared/plant/PlantStage.tsx: `setting?.environment ?? studioUrl`; finding C-02).
//  - closure: the gzip figure again, but with only the lazy JS/CSS this station can really load in place of ALL lazy JS/CSS (which includes every other
//             topic's lesson). See stationReach below for what "can load" means.
// "served" and "closure" are records, not gates: nothing fails on their values, and the cap and what it measures are as before.
import { posix } from 'node:path';
import { staticImports } from './entry-closure.mjs';

/** Base name of a fingerprinted asset: "assets/fixture-bay-plate-AbCd1234.jpg" gives "fixture-bay-plate", "assets/fixture-bay.hdr-AbCd1234.gz" gives "fixture-bay". */
export const baseName = f => f.path.slice('assets/'.length).replace(/-[A-Za-z0-9_-]{8}\.[a-z]+$/, '').replace(/\.(?:glb|hdr)$/, '');
/** Name of the source file a built plant asset came from: "assets/fixture-bay-plate-AbCd1234.jpg" gives "fixture-bay-plate.jpg", "assets/fixture-bay.hdr-AbCd1234.gz" gives "fixture-bay.hdr". */
export const sourceName = f => f.path.slice('assets/'.length).replace(/-[A-Za-z0-9_-]{8}\.gz$/, '').replace(/-[A-Za-z0-9_-]{8}(\.[a-z0-9]+)$/, '$1');
/** True for a light map, as the build ships it ("assets/<name>.hdr-<hash>.gz"). */
export const isLightMap = f => /\.hdr-[A-Za-z0-9_-]{8}\.gz$/.test(f.path);
export const isShared = f => baseName(f) === 'studio';
const isText = f => /\.(?:js|css)$/.test(f.path);
/** Bytes the review host sends for one file: gzip size for text, the size on disk for binary files (a casting or a light map is gzipped by the build already). */
export const servedBytes = f => (isText(f) ? f.gzipBytes : f.bytes);

/**
 * @param {{path:string,bytes:number,gzipBytes:number}[]} plantFiles the build's lazy plant files: .jpg, and the gzipped castings and light maps
 * @param {Record<string,string[]>} stationAssets station id to the source file names of its own plant assets (for example "fixture-table.glb"), as
 *   scripts/generate-catalogue.mjs derives them from the topics (stationAssets)
 * @param {number} gzipLazy gzip size of all lazy JS and CSS
 * @returns {{gzipStations:Record<string,number>,servedStations:Record<string,number>}}
 */
export function stationTransfer(plantFiles, stationAssets, gzipLazy) {
  const gzipStations = {}, servedStations = {};
  for (const [id, names] of Object.entries(stationAssets)) {
    const own = plantFiles.filter(f => !isShared(f) && names.includes(sourceName(f))), shared = plantFiles.filter(isShared);
    const ownLightMap = own.some(isLightMap);
    gzipStations[id] = gzipLazy + [...own, ...shared].reduce((n, f) => n + f.gzipBytes, 0);
    servedStations[id] = gzipLazy + [...own, ...(ownLightMap ? [] : shared)].reduce((n, f) => n + servedBytes(f), 0);
  }
  return { gzipStations, servedStations };
}

// ---- The lazy code one station can really load (a record beside the cap figure) --------------------------------------------------------------------
// The build names every station's chunk "Plant-<hash>.js", so a station is found through its built manifest chunk (topics/<ID>-<slug>/topic.ts), which
// holds the topic's id and its loadPlant loader. The functions below read Vite's output as text, as scripts/entry-closure.mjs does. If a later Vite
// writes its preload helper differently they fail by name; they never guess.

const at = (from, spec) => (/^\.{1,2}\//.test(spec) ? posix.normalize(posix.join(posix.dirname(from), spec)) : spec);
/** The files a chunk may ask the browser to preload: its whole `__vite__mapDeps` list, in order. Empty when the chunk has none. */
export function preloadList(source, from) {
  const list = /m\.f\s*\|\|\s*\(\s*m\.f\s*=\s*\[([^\]]*)\]/.exec(source);
  return list ? [...list[1].matchAll(/["']([^"']+)["']/g)].map(m => at(from, m[1])) : [];
}
/** The chunks a chunk imports with import("..."), as asset paths. */
export function dynamicImports(source, from) {
  return [...new Set([...source.matchAll(/\bimport\(\s*["'](\.{1,2}\/[^"']+\.js)["']\s*\)/g)].map(m => at(from, m[1])))];
}
/**
 * Reads a built topic manifest chunk. Returns null for any chunk that does not export `loadPlant`.
 * @returns {{id:string,plant:string,preload:string[]}|null} the topic id, the chunk loadPlant imports, and the files Vite preloads with it
 */
export function plantEntry(source, from) {
  const exported = [...source.matchAll(/export\s*\{([^}]*)\}/g)].flatMap(m => m[1].split(','));
  const name = exported.map(x => /^\s*(?:([\w$]+)\s+as\s+)?loadPlant\s*$/.exec(x)).find(Boolean);
  if (!name) return null;
  const local = (name[1] ?? 'loadPlant').replace(/\$/g, '\\$');
  const ids = [...new Set([...source.matchAll(/\bid:\s*"([MKGCFDV][0-9]{2})"/g)].map(m => m[1]))];
  const loader = new RegExp('(?:^|[^\\w$])' + local + '\\s*=\\s*\\(\\)\\s*=>\\s*(?:[\\w$.]+\\(\\s*\\(\\)\\s*=>\\s*)?import\\(\\s*["\'](\\.{1,2}/[^"\']+\\.js)["\']\\s*\\)(?:\\.then\\([^()]*\\))?(?:\\s*,\\s*__vite__mapDeps\\(\\[([\\d,\\s]*)\\]\\))?').exec(source);
  if (ids.length !== 1 || !loader) throw new Error('Cannot read the Plant visit loader in the built chunk ' + from + ' (scripts/station-transfer.mjs reads Vite\'s output)');
  const list = preloadList(source, from);
  const preload = (loader[2] ?? '').split(',').filter(x => x.trim()).map(i => list[Number(i)]);
  if (preload.some(x => !x)) throw new Error('Preload list of the built chunk ' + from + ' is shorter than its loader says');
  return { id: ids[0], plant: at(from, loader[1]), preload };
}
/**
 * The lazy files one station can load, starting from its built manifest chunk: that chunk and what it imports statically, the Plant chunk with the
 * files Vite preloads for it, and from there every static import, every import("...") and every preload list, to the end. The 3D scene and the shared
 * stage arrive by import("..."), which is why those are followed. The manifest chunk's other loaders (the lesson, the notebook) are not followed.
 * Files in `skip` (the entry closure, which a first visit has already downloaded) are neither counted nor read.
 * So the result is everything this station's own code can ask for: an upper bound on one visit, and far less than "all lazy code". Another topic's
 * lesson is in it only when this station's code really imports it.
 * @param {string} topicChunk dist-relative path of the built manifest chunk
 * @param {(path: string) => string} readText reads a built asset by dist-relative path
 * @param {Set<string>} [skip]
 * @returns {{id:string,files:string[]}|null} null when the chunk is not a manifest with a Plant visit
 */
export function stationReach(topicChunk, readText, skip = new Set()) {
  const source = readText(topicChunk), entry = plantEntry(source, topicChunk);
  if (!entry) return null;
  const seen = new Set([topicChunk]), queue = [...staticImports(source, topicChunk), entry.plant, ...entry.preload];
  while (queue.length) {
    const path = queue.pop();
    if (seen.has(path) || skip.has(path)) continue;
    seen.add(path);
    if (!path.endsWith('.js')) continue;
    const text = readText(path);
    queue.push(...staticImports(text, path), ...dynamicImports(text, path), ...preloadList(text, path));
  }
  return { id: entry.id, files: [...seen].sort() };
}
/**
 * The closure figures, recorded beside the cap figure and never checked against the cap.
 * @param {Record<string,number>} gzipStations the cap figure per station (stationTransfer)
 * @param {number} gzipLazy gzip size of all lazy JS and CSS, which the cap figure contains
 * @param {Record<string,{gzipBytes:number}[]>} reach station id to the lazy JS and CSS files it can load (stationReach)
 * @returns {{gzipLazyClosure:Record<string,number>,gzipClosureStations:Record<string,number>}} per station: its own lazy JS/CSS, and the cap figure
 *   with that in place of all lazy JS/CSS (the studio map and the station's plant files are counted exactly as the cap counts them)
 */
export function closureTransfer(gzipStations, gzipLazy, reach) {
  const gzipLazyClosure = {}, gzipClosureStations = {};
  for (const [id, files] of Object.entries(reach)) {
    if (!(id in gzipStations)) throw new Error('Closure for a station the cap does not measure: ' + id);
    gzipLazyClosure[id] = files.reduce((n, f) => n + f.gzipBytes, 0);
    gzipClosureStations[id] = gzipStations[id] - gzipLazy + gzipLazyClosure[id];
  }
  return { gzipLazyClosure, gzipClosureStations };
}
