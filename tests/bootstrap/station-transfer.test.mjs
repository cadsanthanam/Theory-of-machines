import { describe, it, expect } from 'vitest';
import { baseName, isLightMap, servedBytes, stationTransfer } from '../../scripts/station-transfer.mjs';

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
const stations = { M02: ['fixture-'], M03: ['beam-'], MX: ['bare-'] }, lazy = 1000;

describe('station transfer: the gzip figure the cap uses and the actual transfer recorded beside it (master SSOT Q2, audit C-01 and C-02)', () => {
  it('reads the base name of a fingerprinted asset', () => {
    expect(baseName(files[1])).toBe('fixture-bay'); expect(baseName(files[0])).toBe('studio');
    expect(baseName(files[2])).toBe('fixture-casting'); expect(baseName(files[3])).toBe('fixture-plate');
    expect(files.filter(isLightMap).map(baseName)).toEqual(['studio', 'fixture-bay', 'beam-house']);
  });
  it('counts text at its gzip size and binary files at their size on disk, as the review host sends them', () => {
    expect(servedBytes(file('assets/index-AAAAAAAA.js', 900, 300))).toBe(300); expect(servedBytes(file('assets/index-AAAAAAAA.css', 90, 30))).toBe(30);
    for (const f of files) expect(servedBytes(f)).toBe(f.bytes);
  });
  it('gzip figure: all lazy code, the shared studio map and the station\'s own files, every one at gzip size (the method of the cap, unchanged)', () => {
    const { gzipStations } = stationTransfer(files, stations, lazy);
    expect(gzipStations).toEqual({ M02: 1000 + 205 + 63 + 255 + 299, M03: 1000 + 205 + 65 + 184, MX: 1000 + 205 + 43 });
  });
  it('served figure: binary files at their size on disk; the studio map only for a station with no light map of its own', () => {
    const { servedStations } = stationTransfer(files, stations, lazy);
    expect(servedStations).toEqual({ M02: 1000 + 60 + 250 + 300, M03: 1000 + 62 + 180, MX: 1000 + 200 + 40 });
  });
  it('a file is never counted for a station that does not claim it', () => {
    const { gzipStations, servedStations } = stationTransfer(files, { M03: ['beam-'] }, 0);
    expect(gzipStations.M03).toBe(205 + 65 + 184); expect(servedStations.M03).toBe(62 + 180);
  });
});
