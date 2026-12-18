// M09 plant walk: which stations the learner has finished, read from the stations' own session stores (chapter SSOT CS3: no second record).
// A station is done when its own "What did you learn" line is shown (PV15), exactly the test the station itself uses. The shaper (station 5) was built
// before PV15 and has no such line, so it counts as tried once the crank has been turned or a what-if chosen. Pure state: no React, no three.js.
import { jointSession } from '../M01-links-joints/plantStore';
import { learned as learnedM01 } from '../M01-links-joints/station';
import { fixtureSession } from '../M02-mobility-mechanisms/plantStore';
import { learned as learnedM02 } from '../M02-mobility-mechanisms/station';
import { beamSession } from '../M03-four-bar/plantStore';
import { learned as learnedM03 } from '../M03-four-bar/station';
import { engineSession } from '../M04-single-slider-crank-inversions/plantStore';
import { learned as learnedM04 } from '../M04-single-slider-crank-inversions/station';
import { shaperSession, startSnapshot as shaperStart } from '../M05-quick-return-mechanisms/plantStore';
import { driveSession } from '../M06-double-slider-inversions/plantStore';
import { learned as learnedM06 } from '../M06-double-slider-inversions/station';
import { clampSession } from '../M07-special-linkages/plantStore';
import { learned as learnedM07 } from '../M07-special-linkages/station';
import { pivotSession } from '../M08-mechanism-synthesis/plantStore';
import { learned as learnedM08 } from '../M08-mechanism-synthesis/station';
import type { TopicKey } from './summary';

interface Source { readonly id: TopicKey; readonly subscribe: (l: () => void) => () => void; readonly done: () => boolean }
export const sources: readonly Source[] = [
  { id: 'M01', subscribe: jointSession.subscribe, done: () => learnedM01(jointSession.get()) !== '' },
  { id: 'M02', subscribe: fixtureSession.subscribe, done: () => learnedM02(fixtureSession.get()) !== '' },
  { id: 'M03', subscribe: beamSession.subscribe, done: () => learnedM03(beamSession.get()) !== '' },
  { id: 'M04', subscribe: engineSession.subscribe, done: () => learnedM04(engineSession.get()) !== '' },
  { id: 'M05', subscribe: shaperSession.subscribe, done: () => { const s = shaperSession.get(); return s.last !== null || s.theta !== shaperStart.theta; } },
  { id: 'M06', subscribe: driveSession.subscribe, done: () => learnedM06(driveSession.get()) !== '' },
  { id: 'M07', subscribe: clampSession.subscribe, done: () => learnedM07(clampSession.get()) !== '' },
  { id: 'M08', subscribe: pivotSession.subscribe, done: () => learnedM08(pivotSession.get()) !== '' },
];
/** One flag per station in order 1 to 8. */
export const doneFlags = (): boolean[] => sources.map(s => s.done());
/** A stable string snapshot (for useSyncExternalStore): "10010000". */
export const doneKey = (): string => doneFlags().map(f => (f ? '1' : '0')).join('');
export const subscribeAll = (listener: () => void): (() => void) => {
  const offs = sources.map(s => s.subscribe(listener));
  return () => offs.forEach(off => off());
};

/** The walk's place, kept for the page so the learner can leave and resume at the same station (CS3). */
let place = 1;
export const stationInRange = (n: number): number => (Number.isInteger(n) && n >= 1 && n <= sources.length ? n : 1);
export const getPlace = (): number => place;
export const setPlace = (n: number): void => { place = stationInRange(n); };
/** The station after n in chapter order, or null at the last one. */
export const nextStation = (n: number): number | null => (n < sources.length ? n + 1 : null);
export const previousStation = (n: number): number | null => (n > 1 ? n - 1 : null);
