// The look-around state of the Plant visit stage, shared by the page (the switch and the on-screen buttons), the 3D rig and the labels drawn over the stage.
// No three.js import, so the poster rung loads no 3D code. `eye` and `target` are null while the camera is at the station's home view.
import { createStore } from './store';
import type { Vec3, ViewAction } from './camera';

export interface PlantViewState { looking: boolean; eye: Vec3 | null; target: Vec3 | null; command: { action: ViewAction; n: number } | null }
export const plantView = createStore<PlantViewState>({ looking: false, eye: null, target: null, command: null });

/** Switch the look-around on or off. Either way the camera goes back to the station's home view. */
export const setLooking = (looking: boolean) => plantView.set({ looking, eye: null, target: null, command: null });
/** Ask the rig for one step (a button or a key). Each call is a new command, even for the same action. */
export const sendView = (action: ViewAction) => plantView.set({ command: { action, n: (plantView.get().command?.n ?? 0) + 1 } });
