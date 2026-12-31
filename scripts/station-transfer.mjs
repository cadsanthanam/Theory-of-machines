// What it costs to open ONE Plant station, measured three ways (master SSOT Q2: the budget is the gzip size; "record actual transfer separately").
//  - gzip:    every file at its gzip size, with ALL lazy JS/CSS and the shared studio map counted in full. Until 30 December 2026 this was the figure the 2 MiB cap
//             was checked against; it is still recorded.
//  - served:  what the review host really sends. It compresses text (JS, CSS) and sends binary files as they are, so those count at their size on disk
//             (checked on the live host on 18 December 2026; docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md, finding C-01). Since plan item P1-1 the build gzips
//             the castings and light maps itself (assets/<name>.glb-<hash>.gz, vite.gz-assets.ts), so their size on disk is already the compressed one;
//             a .jpg stays as it is. The shared studio map counts only for a station
//             that brings no light map of its own, because only such a station fetches it (src/shared/plant/PlantStage.tsx: `setting?.environment ?? studioUrl`; finding C-02).
//  - closure: the gzip figure again, but with only the lazy JS/CSS this station can really load in place of ALL lazy JS/CSS (which includes every other
//             topic's lesson). See stationReach below for what "can load" means. Since 30 December 2026 the 2 MiB cap is checked against this figure
//             (scripts/verify-dist.mjs says why; provisional until the owner confirms it).
// "served" is a record, not a gate: nothing fails on its value.
// The closure record can still stop the build, in five cases where it could not be made honestly (each is named where it is thrown and has a test):
// a built manifest chunk whose Plant loader cannot be read, two chunks claiming one station, a chunk naming a file the build does not hold, built
// stations that are not the stations in the registry, and a station's own code larger than all lazy code. All five mean the reading of the build is
// wrong (in practice: a new Vite writes its chunks differently), never that a station is too large.
import { posix } from 'node:path';
import { staticImports } from './entry-closure.mjs';

/** Base name of a fingerprinted asset: "assets/fixture-bay-plate-AbCd1234.jpg" gives "fixture-bay-plate", "assets/fixture-bay.hdr-AbCd1234.gz" gives "fixture-bay". */
export const baseName = f => f.path.slice('assets/'.length).replace(/-[A-Za-z0-9_-]{8}\.[a-z]+$/, '').replace(/\.(?:glb|hdr)$/, '');
/** Name of the source file a built plant asset came from: "assets/fixture-bay-plate-AbCd1234.jpg" gives "fixture-bay-plate.jpg", "assets/fixture-bay.hdr-AbCd1234.gz" gives "fixture-bay.hdr". */
// A gzipped casting or light map carries its fingerprint after the extension, anything else before it; only that one fingerprint is removed, so a name
// whose last word happens to be eight characters long ("gear-flywheel.glb") stays whole.
export const sourceName = f => { const name = f.path.slice('assets/'.length); return name.endsWith('.gz') ? name.replace(/-[A-Za-z0-9_-]{8}\.gz$/, '') : name.replace(/-[A-Za-z0-9_-]{8}(\.[a-z0-9]+)$/, '$1'); };
/** True for a light map, as the build ships it ("assets/<name>.hdr-<hash>.gz"). */
export const isLightMap = f => /\.hdr-[A-Za-z0-9_-]{8}\.gz$/.test(f.path);
/**
 * Source file name of the one plant file that is charged to EVERY station: the shared studio light map (src/shared/plant/assets/studio.hdr), which the
 * cap figure adds to each station below. This is the only place that says which file that is. isShared reads built files with it, and stationAssets
 * (scripts/generate-catalogue.mjs) reads source files with it, so the list of a station's own files can never claim what is already added to all.
 */
export const EVERY_STATION_ASSET = 'studio.hdr';
export const isShared = f => sourceName(f) === EVERY_STATION_ASSET;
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
 * Every built station's lazy JS and CSS: stationReach from each built manifest chunk.
 * Stops the build, by name, when the record cannot be made honestly: two chunks claim one station, a station's chunks name a file the build does not
 * hold, or the stations found are not exactly the stations the registry builds.
 * @param {{path:string,gzipBytes:number}[]} files every file of the build
 * @param {(path: string) => string} readText reads a built asset by dist-relative path
 * @param {Set<string>} entry the entry closure
 * @param {string[]} expected ids of the stations the registry builds, in the order wanted
 * @returns {Record<string,{path:string,gzipBytes:number}[]>} station id to its lazy JS and CSS files, in the order of `expected`
 */
export function stationClosures(files, readText, entry, expected) {
  const byPath = new Map(files.map(f => [f.path, f])), reach = {};
  const held = path => { if (!byPath.has(path)) throw new Error('Station closure names a missing file ' + path); return path; };
  for (const f of files) {
    if (!f.path.startsWith('assets/') || !f.path.endsWith('.js') || entry.has(f.path)) continue;
    const found = stationReach(f.path, path => readText(held(path)), entry);
    if (!found) continue;
    if (reach[found.id]) throw new Error('Two built Plant visits for station ' + found.id);
    reach[found.id] = found.files.map(path => byPath.get(held(path))).filter(x => /\.(?:js|css)$/.test(x.path));
  }
  if ([...expected].sort().join() !== Object.keys(reach).sort().join()) throw new Error('Built Plant visits do not match the registry: built ' + (Object.keys(reach).sort().join(' ') || 'none') + ', registry ' + ([...expected].sort().join(' ') || 'none'));
  return Object.fromEntries(expected.map(id => [id, reach[id]]));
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
    if (gzipLazyClosure[id] > gzipLazy) throw new Error('Station closure larger than all lazy code ' + id);
    gzipClosureStations[id] = gzipStations[id] - gzipLazy + gzipLazyClosure[id];
  }
  return { gzipLazyClosure, gzipClosureStations };
}
