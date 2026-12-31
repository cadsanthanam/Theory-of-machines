// The parts of the M05 shaper drive that a learner can select in the Plant visit (chapter SSOT PV6).
// Pure data: no three.js, no React, so the poster rung and the unit tests load none of the 3D code.
// Wording is draft plain language about what each part does; it is not Concepts text and not faculty-approved.

import type { CaseKey } from './plantStore';

export type PartId = 'crank' | 'lever' | 'rod' | 'ram' | 'frame' | 'cover';

export interface PartChoice { readonly value: number; readonly label: string }
export interface PartInfo {
  readonly id: PartId;
  readonly name: string;
  /** One line: what the part does (PV6). */
  readonly role: string;
  /** Shown when the part has no choice of its own: where to go to change its behaviour. */
  readonly hint?: string;
  /** Present only for a part that owns a model parameter. */
  readonly param?: CaseKey;
  readonly choices: readonly PartChoice[];
  /** Group label for the choices, for example "Change the crank radius". */
  readonly changeLabel?: string;
}

export const parts: readonly PartInfo[] = [
  { id: 'crank', name: 'Crank', role: 'The crank turns at a steady speed. The block on its pin slides in the slot and swings the lever.', param: 'r', changeLabel: 'Change the crank radius',
    choices: [{ value: 80, label: 'Crank 80 mm' }, { value: 100, label: 'Crank 100 mm (start)' }, { value: 120, label: 'Crank 120 mm' }] },
  { id: 'lever', name: 'Slotted lever', role: 'The lever swings about its fixed pivot. The block on the crank pin slides along its slot.', param: 'L', changeLabel: 'Change the lever length',
    choices: [{ value: 150, label: 'Lever 150 mm' }, { value: 180, label: 'Lever 180 mm (start)' }, { value: 210, label: 'Lever 210 mm' }] },
  { id: 'rod', name: 'Connecting rod', role: 'The rod joins a pin on the lever to the ram. The pin stands beside the slot, so the block can slide past it.', param: 'rod', changeLabel: 'Change the rod length',
    choices: [{ value: 240, label: 'Rod 240 mm' }, { value: 270, label: 'Rod 270 mm (start)' }, { value: 310, label: 'Rod 310 mm' }] },
  { id: 'ram', name: 'Ram', role: 'The ram carries the cutting tool. The cutting stroke takes longer than the return over the same distance.', hint: 'Its stroke follows the crank radius, the lever length and the pivot distance. Select one of those to change it.', choices: [] },
  { id: 'frame', name: 'Frame', role: 'The frame holds the two fixed pivots and guides the ram.', param: 'd', changeLabel: 'Change the pivot distance',
    choices: [{ value: 160, label: 'Pivots 160 mm apart' }, { value: 200, label: 'Pivots 200 mm apart (start)' }, { value: 240, label: 'Pivots 240 mm apart' }] },
  { id: 'cover', name: 'Cover', role: 'The cover hides the crank and the lever.', hint: 'Press X-ray to look inside.', choices: [] },
];
export const partIds: readonly PartId[] = parts.map(p => p.id);
export const partById = (id: PartId): PartInfo => parts.find(p => p.id === id)!;
export const isPartId = (value: string): value is PartId => (partIds as readonly string[]).includes(value);
/** Parts that sit behind the cover: selecting one with X-ray off turns X-ray on, so the selected part can be seen. */
export const hiddenByCover: readonly PartId[] = ['crank', 'lever'];

/**
 * Display state of a part: highlighted when selected, faded when another part is selected, and the cover fades
 * under X-ray. Pure, so the same rule is tested without a renderer (PV7: display only, never the model).
 */
export interface PartLook { readonly opacity: number; readonly emphasis: 'selected' | 'hover' | 'none' }
export function partLook(id: PartId, selected: PartId | null, hovered: PartId | null, xray: boolean): PartLook {
  const base = id === 'cover' && xray ? 0.12 : 1;
  const dim = selected !== null && selected !== id && id !== 'cover' ? 0.4 : 1;
  const emphasis = selected === id ? 'selected' : hovered === id ? 'hover' : 'none';
  return { opacity: base * dim, emphasis };
}
