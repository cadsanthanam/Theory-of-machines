// Shared state of the shaper Plant station, read by the page (React) and by the 3D scene (a separate renderer).
// A plain store rather than context: the scene lives in the three.js reconciler. No three.js import here, so the poster rung loads no 3D code.
import type { PartId } from './parts';

export interface PlantSnapshot {
  readonly r: number; // crank radius, mm (a what-if choice)
  readonly theta: number; // model driver angle, rad in [0, 2 pi); the 3D station turns it clockwise (decreasing)
  readonly xray: boolean; // display only (PV7)
  readonly selected: PartId | null; // display only (PV6): the part the learner has chosen to look at
  readonly history: readonly number[]; // crank radii before each change, newest last, for Undo
}

export const START_RADIUS = 100;
export const HISTORY_LIMIT = 5;
export const startSnapshot: PlantSnapshot = { r: START_RADIUS, theta: 0, xray: false, selected: null, history: [] };

type Listener = () => void;
export function createPlantStore(initial: PlantSnapshot) {
  let snapshot = initial;
  const listeners = new Set<Listener>();
  return {
    get: () => snapshot,
    set(patch: Partial<PlantSnapshot>) { snapshot = { ...snapshot, ...patch }; listeners.forEach(l => l()); },
    subscribe(listener: Listener) { listeners.add(listener); return () => { listeners.delete(listener); }; },
  };
}
export type PlantStore = ReturnType<typeof createPlantStore>;

/** A what-if choice: the new case starts at angle 0 and the old radius is kept for Undo. Choosing the current value does nothing. */
export function chooseRadius(store: PlantStore, r: number): void {
  const now = store.get();
  if (now.r === r) return;
  store.set({ r, theta: 0, history: [...now.history, now.r].slice(-HISTORY_LIMIT) });
}
/** Undo the last choice. Returns the radius restored, or null when there is nothing to undo. */
export function undoRadius(store: PlantStore): number | null {
  const { history } = store.get();
  const previous = history[history.length - 1];
  if (previous === undefined) return null;
  store.set({ r: previous, theta: 0, history: history.slice(0, -1) });
  return previous;
}
/**
 * The 2D Experiment's own choice of crank radius and angle. A new radius starts a new case, so Undo history from the Plant visit
 * (which refers to the old case) is dropped; an unchanged radius only moves the angle.
 */
export function adoptFromExperiment(store: PlantStore, r: number, theta: number): void {
  const now = store.get();
  store.set(now.r === r ? { theta } : { r, theta, history: [] });
}
/** Select a part. A part behind the cover turns X-ray on so it can be seen (display only). */
export function selectPart(store: PlantStore, id: PartId | null, hiddenByCover: readonly PartId[]): void {
  const needsXray = id !== null && hiddenByCover.includes(id) && !store.get().xray;
  store.set(needsXray ? { selected: id, xray: true } : { selected: id });
}
/** Reset station (PV3): the start case, angle 0, nothing selected, X-ray off, history cleared. */
export function resetStation(store: PlantStore): void { store.set({ ...startSnapshot }); }

/**
 * One session for the whole M05 page, above the route-switched views (chapter SSOT N6, X3): the 2D Experiment and the Plant station
 * both read and write the case (crank radius) and the angle, so switching views keeps the same case. Playback pauses when a view unmounts.
 * Module-level rather than context because the 3D scene lives in the three.js reconciler.
 */
export const shaperSession: PlantStore = createPlantStore(startSnapshot);
