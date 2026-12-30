import { describe, it, expect } from 'vitest';
import { baseName, closureTransfer, dynamicImports, isLightMap, plantEntry, preloadList, servedBytes, sourceName, stationClosures, stationReach, stationTransfer } from '../../scripts/station-transfer.mjs';

// A made-up build: two stations with their own files, one without a light map of its own, and the shared studio map.
// Castings and light maps are named as the build ships them since plan item P1-1: gzipped, "assets/<name>.glb-<hash>.gz". Their size on disk is the
// compressed size, and gzip over them again gains nothing (a few bytes more).
const file = (path, bytes, gzipBytes) => ({ path, bytes, gzipBytes });
const files = [
  file('assets/studio.hdr-AAAAAAAA.gz', 200, 205),
  file('assets/fixture-bay.hdr-BBBBBBBB.gz', 60, 63), file('assets/fixture-casting.glb-CCCCCCCC.gz', 250, 255), file('assets/fixture-plate-DDDDDDDD.jpg', 300, 299),
  file('assets/beam-house.hdr-EEEEEEEE.gz', 62, 65), file('assets/beam-casting.glb-FFFFFFFF.gz', 180, 184),
  file('assets/bare-casting.glb-GGGGGGGG.gz', 40, 43),
];
// Each station names its own source files, as the generator derives them from the topics (stationAssets in scripts/generate-catalogue.mjs).
const stations = { M02: ['fixture-bay.hdr', 'fixture-casting.glb', 'fixture-plate.jpg'], M03: ['beam-casting.glb', 'beam-house.hdr'], MX: ['bare-casting.glb'] }, lazy = 1000;

describe('station transfer: the gzip figure the cap uses and the actual transfer recorded beside it (master SSOT Q2, audit C-01 and C-02)', () => {
  it('reads the base name of a fingerprinted asset', () => {
    expect(baseName(files[1])).toBe('fixture-bay'); expect(baseName(files[0])).toBe('studio');
    expect(baseName(files[2])).toBe('fixture-casting'); expect(baseName(files[3])).toBe('fixture-plate');
    expect(files.filter(isLightMap).map(baseName)).toEqual(['studio', 'fixture-bay', 'beam-house']);
  });
  it('reads the source file name of a built plant asset', () => {
    expect(files.map(sourceName)).toEqual(['studio.hdr', 'fixture-bay.hdr', 'fixture-casting.glb', 'fixture-plate.jpg', 'beam-house.hdr', 'beam-casting.glb', 'bare-casting.glb']);
    expect(sourceName(file('assets/engine-casting-base-Ab_d-234.jpg', 1, 1))).toBe('engine-casting-base.jpg');
    // A last word of exactly eight characters looks like a fingerprint: it must survive in a gzipped casting or light map, whose fingerprint comes after the extension.
    expect(sourceName(file('assets/gear-flywheel.glb-AbCd1234.gz', 1, 1))).toBe('gear-flywheel.glb');
    expect(sourceName(file('assets/fixture-pedestal.hdr-AbCd1234.gz', 1, 1))).toBe('fixture-pedestal.hdr');
    expect(sourceName(file('assets/gear-flywheel-AbCd1234.jpg', 1, 1))).toBe('gear-flywheel.jpg');
    expect(stationTransfer([file('assets/gear-flywheel.glb-AbCd1234.gz', 90, 93)], { G01: ['gear-flywheel.glb'] }, 0).gzipStations.G01).toBe(93);
  });
  it('counts text at its gzip size and binary files at their size on disk, as the review host sends them', () => {
    expect(servedBytes(file('assets/index-AAAAAAAA.js', 900, 300))).toBe(300); expect(servedBytes(file('assets/index-AAAAAAAA.css', 90, 30))).toBe(30);
    for (const f of files) expect(servedBytes(f)).toBe(f.bytes);
  });
  it('gzip figure: all lazy code, the shared studio map and the station\'s own files, every one at gzip size (the figure the cap used until 30 December 2026, still recorded)', () => {
    const { gzipStations } = stationTransfer(files, stations, lazy);
    expect(gzipStations).toEqual({ M02: 1000 + 205 + 63 + 255 + 299, M03: 1000 + 205 + 65 + 184, MX: 1000 + 205 + 43 });
  });
  it('served figure: binary files at their size on disk; the studio map only for a station with no light map of its own', () => {
    const { servedStations } = stationTransfer(files, stations, lazy);
    expect(servedStations).toEqual({ M02: 1000 + 60 + 250 + 300, M03: 1000 + 62 + 180, MX: 1000 + 200 + 40 });
  });
  it('a file is never counted for a station that does not claim it', () => {
    const { gzipStations, servedStations } = stationTransfer(files, { M03: stations.M03 }, 0);
    expect(gzipStations.M03).toBe(205 + 65 + 184); expect(servedStations.M03).toBe(62 + 180);
  });
  it('a file is claimed by its exact source name, never by a name that only starts the same', () => {
    const more = [...files, file('assets/beam-casting-base-HHHHHHHH.jpg', 70, 71)];
    expect(stationTransfer(more, { M03: stations.M03 }, 0).gzipStations.M03).toBe(205 + 65 + 184);
    expect(stationTransfer(more, { M03: [...stations.M03, 'beam-casting-base.jpg'] }, 0).gzipStations.M03).toBe(205 + 65 + 184 + 71);
    expect(stationTransfer(more, { K01: [] }, 500)).toEqual({ gzipStations: { K01: 500 + 205 }, servedStations: { K01: 500 + 200 } });
  });
});

// A made-up build, written the way Vite writes chunks: a preload list at the top of a chunk, and every import("...") wrapped in the preload helper with
// the list positions it needs. The entry holds the registry; the manifest chunk holds the topic id and its loaders.
const mapDeps = list => 'const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=[' + list.map(x => '"./' + x + '"').join(',') + '])))=>i.map(i=>d[i]);\n';
const chunks = {
  'assets/index-ENTRY000.js': 'const r=[{metadata:{id:"M02"},load:()=>p(()=>import("./topic-AAAAAAAA.js"),[],import.meta.url)}];',
  'assets/index-ENTRY000.css': '',
  'assets/topic-AAAAAAAA.js': mapDeps(['Lab-BBBBBBBB.js', 'index-ENTRY000.js', 'index-ENTRY000.css', 'lesson-CCCCCCCC.css', 'Plant-DDDDDDDD.js', 'PlantVisit-EEEEEEEE.js', 'PlantVisit-EEEEEEEE.css'])
    + 'import{_ as t}from"./index-ENTRY000.js";const o={id:"M02",title:"T",objectives:[{id:"LO1"}],modelDependencies:[{topicId:"M01"}]},'
    + 'n=()=>t(()=>import("./Lab-BBBBBBBB.js"),__vite__mapDeps([0,1,2,3]),import.meta.url),'
    + 's=()=>t(()=>import("./Plant-DDDDDDDD.js").then(i=>i.P),__vite__mapDeps([4,1,2,5,6]),import.meta.url);export{n as load,s as loadPlant,o as metadata};',
  'assets/Plant-DDDDDDDD.js': mapDeps(['PlantScene-FFFFFFFF.js', 'three-GGGGGGGG.js'])
    + 'import{r}from"./index-ENTRY000.js";import{V}from"./PlantVisit-EEEEEEEE.js";const S=()=>r(()=>import("./PlantScene-FFFFFFFF.js"),__vite__mapDeps([0,1]),import.meta.url);export{V as P,S};',
  'assets/PlantVisit-EEEEEEEE.js': 'import{s}from"./store-HHHHHHHH.js";export const V=s;',
  'assets/PlantVisit-EEEEEEEE.css': '',
  'assets/store-HHHHHHHH.js': 'export const s=1;',
  'assets/PlantScene-FFFFFFFF.js': 'import{T}from"./three-GGGGGGGG.js";export default T;',
  'assets/three-GGGGGGGG.js': 'export const T=3;',
  'assets/Lab-BBBBBBBB.js': 'import"./lessonOnly-IIIIIIII.js";export default 1;',
  'assets/lesson-CCCCCCCC.css': '',
  'assets/lessonOnly-IIIIIIII.js': 'export const l=1;',
};
const read = path => { if (!(path in chunks)) throw new Error('read of a file outside the build: ' + path); return chunks[path]; };
const entry = new Set(['assets/index-ENTRY000.js', 'assets/index-ENTRY000.css']), topic = 'assets/topic-AAAAAAAA.js';

describe('the lazy code one station can really load, the figure the 2 MiB cap is checked against since 30 December 2026', () => {
  it('reads a chunk\'s preload list and its import("...") chunks', () => {
    expect(preloadList(chunks['assets/Plant-DDDDDDDD.js'], 'assets/Plant-DDDDDDDD.js')).toEqual(['assets/PlantScene-FFFFFFFF.js', 'assets/three-GGGGGGGG.js']);
    expect(preloadList('export const s=1;', 'assets/store-HHHHHHHH.js')).toEqual([]);
    expect(dynamicImports(chunks[topic], topic)).toEqual(['assets/Lab-BBBBBBBB.js', 'assets/Plant-DDDDDDDD.js']);
    expect(dynamicImports('import{a}from"./x.js";', 'assets/y.js')).toEqual([]);
  });
  it('finds the station in its built manifest chunk: the topic id, the Plant chunk and the files preloaded with it', () => {
    expect(plantEntry(chunks[topic], topic)).toEqual({ id: 'M02', plant: 'assets/Plant-DDDDDDDD.js',
      preload: ['assets/Plant-DDDDDDDD.js', 'assets/index-ENTRY000.js', 'assets/index-ENTRY000.css', 'assets/PlantVisit-EEEEEEEE.js', 'assets/PlantVisit-EEEEEEEE.css'] });
    expect(plantEntry('const o={id:"K01"};const loadPlant=()=>import("./Plant-DDDDDDDD.js");export{loadPlant,o as metadata};', topic)).toEqual({ id: 'K01', plant: 'assets/Plant-DDDDDDDD.js', preload: [] });
    for (const other of ['assets/Plant-DDDDDDDD.js', 'assets/store-HHHHHHHH.js', 'assets/index-ENTRY000.js']) expect(plantEntry(chunks[other], other)).toBeNull();
  });
  it('fails by name, and never guesses, when the built manifest chunk cannot be read', () => {
    expect(() => plantEntry(chunks[topic].replace('id:"M02"', 'key:"M02"'), topic)).toThrow(/Cannot read the Plant visit loader/);
    expect(() => plantEntry(chunks[topic].replace('title:"T"', 'next:{id:"M03"}'), topic)).toThrow(/Cannot read the Plant visit loader/);
    expect(() => plantEntry(chunks[topic].replace('s=()=>t(', 's=later('), topic)).toThrow(/Cannot read the Plant visit loader/);
    expect(() => plantEntry(chunks[topic].replace('[4,1,2,5,6]', '[4,1,2,5,9]'), topic)).toThrow(/shorter than its loader says/);
  });
  it('follows the Plant visit and what it imports, statically or by import("..."), and not the lesson or what a first visit already has', () => {
    expect(stationReach(topic, read, entry)).toEqual({ id: 'M02', files: ['assets/Plant-DDDDDDDD.js', 'assets/PlantScene-FFFFFFFF.js', 'assets/PlantVisit-EEEEEEEE.css',
      'assets/PlantVisit-EEEEEEEE.js', 'assets/store-HHHHHHHH.js', 'assets/three-GGGGGGGG.js', topic] });
    expect(stationReach(topic, read).files).toEqual(expect.arrayContaining(['assets/index-ENTRY000.js', 'assets/index-ENTRY000.css']));
    expect(stationReach(topic, read).files).not.toEqual(expect.arrayContaining(['assets/Lab-BBBBBBBB.js']));
    expect(stationReach('assets/store-HHHHHHHH.js', read, entry)).toBeNull();
  });
  it('closure figure: the cap figure with the station\'s own lazy code in place of all lazy code; the plant files and the studio map count as before', () => {
    const { gzipStations } = stationTransfer(files, stations, lazy), code = n => ({ gzipBytes: n });
    expect(closureTransfer(gzipStations, lazy, { M02: [code(300), code(40)], M03: [code(250)] })).toEqual({
      gzipLazyClosure: { M02: 340, M03: 250 }, gzipClosureStations: { M02: 340 + 205 + 63 + 255 + 299, M03: 250 + 205 + 65 + 184 } });
    expect(closureTransfer(gzipStations, lazy, {})).toEqual({ gzipLazyClosure: {}, gzipClosureStations: {} });
    expect(() => closureTransfer(gzipStations, lazy, { M09: [code(1)] })).toThrow(/M09/);
  });
  // The build check stops in these cases, although the figures are records: a record that is silently missing or wrong is worse than a stopped build.
  const built = Object.keys(chunks).map(path => ({ path, bytes: chunks[path].length, gzipBytes: 10 }));
  it('all stations of a build: each station\'s lazy JS and CSS, for exactly the stations the registry builds', () => {
    const found = stationClosures(built, read, entry, ['M02']);
    expect(Object.keys(found)).toEqual(['M02']);
    expect(found.M02.map(f => f.path)).toEqual(stationReach(topic, read, entry).files);
    expect(stationClosures(built.filter(f => entry.has(f.path)), read, entry, [])).toEqual({});
  });
  it('stops when two built chunks claim the same station', () => {
    const twice = { ...chunks, 'assets/topic-ZZZZZZZZ.js': chunks[topic] };
    expect(() => stationClosures([...built, { path: 'assets/topic-ZZZZZZZZ.js', bytes: 1, gzipBytes: 1 }], p => twice[p], entry, ['M02'])).toThrow(/Two built Plant visits for station M02/);
  });
  it('stops when a station\'s chunks name a file the build does not hold', () => {
    expect(() => stationClosures(built.filter(f => f.path !== 'assets/three-GGGGGGGG.js'), read, entry, ['M02'])).toThrow(/Station closure names a missing file assets\/three-GGGGGGGG\.js/);
  });
  it('stops when the built Plant visits are not the stations the registry builds', () => {
    expect(() => stationClosures(built, read, entry, ['M02', 'M03'])).toThrow(/Built Plant visits do not match the registry/);
    expect(() => stationClosures(built, read, entry, [])).toThrow(/Built Plant visits do not match the registry/);
    expect(() => stationClosures(built.filter(f => f.path !== topic), read, entry, ['M02'])).toThrow(/Built Plant visits do not match the registry/);
  });
  it('stops when a station\'s own lazy code comes out larger than all lazy code, which can only be an error in the reading', () => {
    const { gzipStations } = stationTransfer(files, stations, lazy);
    expect(() => closureTransfer(gzipStations, lazy, { M02: [{ gzipBytes: lazy + 1 }] })).toThrow(/larger than all lazy code/);
    expect(closureTransfer(gzipStations, lazy, { M02: [{ gzipBytes: lazy }] }).gzipLazyClosure.M02).toBe(lazy);
  });
});
