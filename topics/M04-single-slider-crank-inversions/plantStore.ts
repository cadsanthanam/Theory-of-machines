// The shared state of the M04 Plant station, read by the page (React) and by the 3D scene (a separate renderer).
import { createStore } from '../../src/shared/plant/store';
import type { Store } from '../../src/shared/plant/store';
import { startSnapshot } from './station';
import type { StationSnapshot } from './station';

export type EngineStore = Store<StationSnapshot>;
export const createEngineStore = (): EngineStore => createStore<StationSnapshot>(startSnapshot);
/** One session for the whole page, above the route-switched views, so the Experiment and the station keep the same crank and angle (chapter SSOT N6, X3). Module-level because the 3D scene lives in the three.js reconciler. */
export const engineSession: EngineStore = createEngineStore();
/** Reset station (PV3): the start crank and angle, no guesses, nothing tested, the stroke markers closed. */
export const resetStation = (store: EngineStore): void => store.set({ ...startSnapshot });
