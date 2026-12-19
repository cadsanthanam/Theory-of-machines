// Display only. A station supplies its presentation envelope in local scene units, including moving parts.
// This code has no renderer dependencies. The view never dispatches a model action.
import type { Vec3 } from './camera';
import { createStore } from './store';

export const viewpoints = {
  iso: 'Three-quarter', front: 'Front', right: 'Right', rear: 'Rear', left: 'Left', top: 'Top', bottom: 'Underside',
} as const;
export type Preset = keyof typeof viewpoints;
export type CameraStep = 'closer' | 'further' | 'fit' | 'turnLeft' | 'turnRight' | 'raise' | 'lower' | 'panLeft' | 'panRight' | 'panUp' | 'panDown';
export type Command = Preset | CameraStep;
type State = { open: boolean; spinning: boolean; workshop: boolean; command: { action: Command } | null };
const initial: State = { open: false, spinning: false, workshop: true, command: null };
export const inspection = createStore<State>(initial);
export const inspect = (open: boolean) => inspection.set({ ...initial, open });
export const aim = (action: Command) => inspection.set({ command: { action }, spinning: false });
export const stopSpin = () => { if (inspection.get().spinning) inspection.set({ spinning: false }); };
export interface Envelope { readonly centre: Vec3; readonly halfSize: Vec3 }
export const rad = Math.PI / 180;
export const pole = 0.0001; // avoid losing the horizontal direction at the poles
export function direction(view: Preset): [number, number] {
  switch (view) {
    case 'iso': return [32 * rad, 17 * rad];
    case 'front': return [0, 0];
    case 'rear': return [Math.PI, 0];
    case 'right': return [Math.PI / 2, 0];
    case 'left': return [-Math.PI / 2, 0];
    case 'top': return [0, Math.PI / 2 - pole];
    case 'bottom': return [0, -Math.PI / 2 + pole];
  }
}
// The tighter side of the viewport has a fixed field of view, including on narrow screens.
export const slope = (aspect: number) => 0.36 / Math.min(1, Math.max(0.1, aspect));
// Fit all eight corners in perspective, allowing for each corner's own camera depth.
// Yaw and elevation are relative to the front of the machine, not to the lighting rig.
export function fitDistance(halfSize: Vec3, az: number, el: number, aspect: number): number {
  const s = Math.sin(az), c = Math.cos(az), u = Math.sin(el), v = Math.cos(el);
  let d = 0;
  for (const x of [-halfSize[0], halfSize[0]]) for (const y of [-halfSize[1], halfSize[1]]) for (const z of [-halfSize[2], halfSize[2]]) {
    const toward = x * s + z * c;
    const width = Math.abs(x * c - z * s);
    const height = Math.abs(y * v - toward * u);
    const depth = toward * v + y * u;
    d = Math.max(d, depth + 1.12 * Math.max(width / aspect, height) / slope(aspect));
  }
  return d;
}
