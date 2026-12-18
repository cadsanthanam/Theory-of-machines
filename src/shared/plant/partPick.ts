// The part of the machine the learner has asked about, shared by the page (the line under the stage and the "Name a part" list) and the labels drawn over the stage
// (chapter SSOT PV6; docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md, plan item P2-4). No three.js import, so the poster rung loads no 3D code.
// It is display only: naming a part never changes a station's model, record or outcome.
import { createStore } from './store';

/** What a station says about one of its parts: the name on its label and one plain sentence on what it does. */
export interface PartInfo { readonly id: string; readonly name: string; readonly role: string }
export const plantPick = createStore<{ part: PartInfo | null }>({ part: null });
/** Name the part with this id from a station's list, or clear the choice when there is none (a tap on nothing, the "None" entry). */
export const namePart = (parts: readonly PartInfo[], id: string | null): void => plantPick.set({ part: parts.find(p => p.id === id) ?? null });
/** How far a pointer may stray from where it went down, at any moment before it comes up, and still be a tap, in pixels. Further than this is a drag: of a part, of the camera, or of the page. */
export const TAP_SLOP_PX = 8;
