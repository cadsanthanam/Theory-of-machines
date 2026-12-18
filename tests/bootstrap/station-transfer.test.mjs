import { describe, it, expect } from 'vitest';
import { baseName, servedBytes, stationTransfer } from '../../scripts/station-transfer.mjs';

// A made-up build: two stations with their own files, one without a light map of its own, and the shared studio map.
const file = (path, bytes, gzipBytes) => ({ path, bytes, gzipBytes });
const files = [
  file('assets/studio-AAAAAAAA.hdr', 500, 200),
  file('assets/fixture-bay-BBBBBBBB.hdr', 130, 60), file('assets/fixture-casting-CCCCCCCC.glb', 600, 250), file('assets/fixture-plate-DDDDDDDD.jpg', 300, 299),
  file('assets/beam-house-EEEEEEEE.hdr', 130, 62), file('assets/beam-casting-FFFFFFFF.glb', 400, 180),
  file('assets/bare-casting-GGGGGGGG.glb', 100, 40),
];
const stations = { M02: ['fixture-'], M03: ['beam-'], MX: ['bare-'] }, lazy = 1000;

describe('station transfer: the gzip figure the cap uses and the actual transfer recorded beside it (master SSOT Q2, audit C-01 and C-02)', () => {
  it('reads the base name of a fingerprinted asset', () => {
    expect(baseName(files[1])).toBe('fixture-bay'); expect(baseName(files[0])).toBe('studio');
  });
  it('counts text at its gzip size and binary files at their raw size, as the review host sends them', () => {
    expect(servedBytes(file('assets/index-AAAAAAAA.js', 900, 300))).toBe(300); expect(servedBytes(file('assets/index-AAAAAAAA.css', 90, 30))).toBe(30);
    for (const f of files) expect(servedBytes(f)).toBe(f.bytes);
  });
  it('gzip figure: all lazy code, the shared studio map and the station\'s own files, every one at gzip size (the method of the cap, unchanged)', () => {
    const { gzipStations } = stationTransfer(files, stations, lazy);
    expect(gzipStations).toEqual({ M02: 1000 + 200 + 60 + 250 + 299, M03: 1000 + 200 + 62 + 180, MX: 1000 + 200 + 40 });
  });
  it('served figure: binary files at raw size; the studio map only for a station with no light map of its own', () => {
    const { servedStations } = stationTransfer(files, stations, lazy);
    expect(servedStations).toEqual({ M02: 1000 + 130 + 600 + 300, M03: 1000 + 130 + 400, MX: 1000 + 500 + 100 });
  });
  it('a file is never counted for a station that does not claim it', () => {
    const { gzipStations, servedStations } = stationTransfer(files, { M03: ['beam-'] }, 0);
    expect(gzipStations.M03).toBe(200 + 62 + 180); expect(servedStations.M03).toBe(130 + 400);
  });
});
