// The shared state of the M02 Plant station, read by the page (React) and by the 3D scene (a separate renderer).
import { createStore } from '../../src/shared/plant/store';
import type { Store } from '../../src/shared/plant/store';
import { startSnapshot } from './station';
import type { StationSnapshot } from './station';

export type FixtureStore = Store<StationSnapshot>;
export const createFixtureStore = (): FixtureStore => createStore<StationSnapshot>(startSnapshot);
/** One session for the whole page, above the route-switched views, so the Experiment and the station keep the same frame (chapter SSOT N6, X3). Module-level because the 3D scene lives in the three.js reconciler. */
export const fixtureSession: FixtureStore = createFixtureStore();
/** Reset station (PV3): the start frame, no guesses, nothing tested, Count it closed. */
export const resetStation = (store: FixtureStore): void => store.set({ ...startSnapshot });
