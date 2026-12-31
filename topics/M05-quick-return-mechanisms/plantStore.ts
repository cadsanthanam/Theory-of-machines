// Shared state of the shaper Plant station, read by the page (React) and by the 3D scene (a separate renderer).
// A plain store rather than context: the scene lives in the three.js reconciler. No three.js import here, so the poster rung loads no 3D code.
import type { PartId } from './parts';

/** The model parameters a learner can change in the Plant visit (all in mm). */
export type CaseKey = 'r' | 'L' | 'd' | 'rod';
export interface CaseValues { readonly r: number; readonly L: number; readonly d: number; readonly rod: number }
export interface Change { readonly key: CaseKey; readonly value: number } // the value a key had before a change, for Undo

/** The learner's optional guess about the time for the cut. On the start machine it compares the cut with the return; on a changed machine it compares the cut's share of a turn with the start machine's. */
export type Guess = 'less' | 'same' | 'more';
/** What the learner has done with one case (the four lengths): the guess, never scored, and whether a full turn was played. */
export interface CaseRecord { readonly guess: Guess | null; readonly tested: boolean }

export interface PlantSnapshot extends CaseValues {
  // r crank radius, L slot pivot to rod pin, d pivot distance O to C, rod connecting rod length: what-if choices (mm)
  readonly theta: number; // model driver angle, rad in [0, 2 pi); anticlockwise in the front view, as in the Experiment
  readonly xray: boolean; // display only (PV7)
  readonly selected: PartId | null; // display only (PV6): the part the learner has chosen to look at
  readonly history: readonly Change[]; // earlier values, newest last, for Undo
  readonly last: CaseKey | null; // what the learner changed last, so the outcome can say why it mattered
  readonly records: Readonly<Record<string, CaseRecord>>; // guesses and finished tests, by case (station.ts, caseKey)
}

/** The pilot's start case (chapter SSOT 0.6): d 200, r 100, L 180, rod 270 mm. */
export const START_CASE: CaseValues = { r: 100, L: 180, d: 200, rod: 270 };
export const HISTORY_LIMIT = 5;
export const startSnapshot: PlantSnapshot = { ...START_CASE, theta: 0, xray: false, selected: null, history: [], last: null, records: {} };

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

/** A what-if choice: the new case starts at angle 0 and the old value is kept for Undo. Choosing the current value does nothing. */
export function chooseValue(store: PlantStore, key: CaseKey, value: number): void {
  const now = store.get();
  if (now[key] === value) return;
  store.set({ [key]: value, theta: 0, last: key, history: [...now.history, { key, value: now[key] }].slice(-HISTORY_LIMIT) });
}
/** Undo the last choice. Returns the change undone, or null when there is nothing to undo. */
export function undoChange(store: PlantStore): Change | null {
  const { history } = store.get();
  const previous = history[history.length - 1];
  if (!previous) return null;
  const rest = history.slice(0, -1);
  store.set({ [previous.key]: previous.value, theta: 0, history: rest, last: rest[rest.length - 1]?.key ?? null });
  return previous;
}
/**
 * The 2D Experiment's own choice of crank radius and angle. A new radius starts a new case, so Undo history from the Plant visit
 * (which refers to the old case) is dropped and the crank becomes the last change; an unchanged radius only moves the angle.
 */
export function adoptFromExperiment(store: PlantStore, r: number, theta: number): void {
  const now = store.get();
  store.set(now.r === r ? { theta } : { r, theta, history: [], last: 'r' }); // the crank is what changed last, so the outcome explains the crank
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
 * both read and write the case (the four lengths) and the angle, so switching views keeps the same case. Playback pauses when a view unmounts.
 * Module-level rather than context because the 3D scene lives in the three.js reconciler.
 */
export const shaperSession: PlantStore = createPlantStore(startSnapshot);
