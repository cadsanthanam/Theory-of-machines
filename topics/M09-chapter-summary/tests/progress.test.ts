// The walk's ticks read the stations' own stores (chapter SSOT CS3): no second record, same test the station uses for "What did you learn".
import { beforeEach, describe, expect, it } from 'vitest';
import { doneFlags, doneKey, getPlace, nextStation, previousStation, setPlace, sources, stationInRange, subscribeAll } from '../progress';
import { engineSession } from '../../M04-single-slider-crank-inversions/plantStore';
import { startSnapshot as startM04 } from '../../M04-single-slider-crank-inversions/station';
import { shaperSession, resetStation as resetShaper, chooseValue } from '../../M05-quick-return-mechanisms/plantStore';
import { pivotSession } from '../../M08-mechanism-synthesis/plantStore';
import { startSnapshot as startM08 } from '../../M08-mechanism-synthesis/station';

const seen = { guess: null, out: true, in: true };
beforeEach(() => { engineSession.set({ ...startM04 }); resetShaper(shaperSession); pivotSession.set({ ...startM08 }); setPlace(1); });

describe('plant walk progress', () => {
  it('has one source per station, in order 1 to 8, all not done at the start', () => {
    expect(sources.map(s => s.id)).toEqual(['M01', 'M02', 'M03', 'M04', 'M05', 'M06', 'M07', 'M08']);
    expect(doneFlags()).toEqual(Array(8).fill(false));
    expect(doneKey()).toBe('00000000');
  });
  it('ticks station 4 only when all three cranks are tested, as the station itself decides', () => {
    engineSession.set({ records: { 30: seen, 40: seen, 50: { ...seen, in: false } } });
    expect(doneFlags()[3]).toBe(false);
    engineSession.set({ records: { 30: seen, 40: seen, 50: seen } });
    expect(doneFlags()[3]).toBe(true);
    expect(doneKey()).toBe('00010000');
    engineSession.set({ ...startM04 });
    expect(doneFlags()[3]).toBe(false);
  });
  it('ticks station 8 when a pivot is found and a second peg tried', () => {
    pivotSession.set({ found: { source: true, tilt: false }, tried: { source: ['1,2'], tilt: [] } });
    expect(doneFlags()[7]).toBe(false);
    pivotSession.set({ tried: { source: ['1,2', '3,4'], tilt: [] } });
    expect(doneFlags()[7]).toBe(true);
  });
  it('counts the shaper as tried once a what-if is chosen or the crank has turned, and resets with the station', () => {
    expect(doneFlags()[4]).toBe(false);
    chooseValue(shaperSession, 'r', 80);
    expect(doneFlags()[4]).toBe(true);
    resetShaper(shaperSession);
    expect(doneFlags()[4]).toBe(false);
    shaperSession.set({ theta: 1 });
    expect(doneFlags()[4]).toBe(true);
  });
  it('tells subscribers when any station changes, and stops when unsubscribed', () => {
    let calls = 0;
    const off = subscribeAll(() => { calls++; });
    engineSession.set({ stroke: true });
    pivotSession.set({ lines: true });
    expect(calls).toBe(2);
    off();
    engineSession.set({ stroke: false });
    expect(calls).toBe(2);
  });
  it('keeps the place in order 1 to 8 and falls back to 1 for anything else', () => {
    expect([0, 9, 2.5, NaN, -1].map(stationInRange)).toEqual([1, 1, 1, 1, 1]);
    expect([1, 5, 8].map(stationInRange)).toEqual([1, 5, 8]);
    setPlace(6);
    expect(getPlace()).toBe(6);
    setPlace(99);
    expect(getPlace()).toBe(1);
    expect([nextStation(1), nextStation(7), nextStation(8)]).toEqual([2, 8, null]);
    expect([previousStation(1), previousStation(2), previousStation(8)]).toEqual([null, 1, 7]);
  });
});
