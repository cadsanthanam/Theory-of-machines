// One short line over the 3D stage that says which part of the machine can be taken hold of (docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md, plan items P2-1, P2-2).
// It retires at the first drag for the rest of the page session and stands down while the learner looks around, when a drag moves the camera instead.
// Display only and hidden from assistive technology: the slider below the stage is the keyboard and screen reader route (chapter SSOT X9).
// No three.js import: station overlays load it without the 3D code.
import { useSyncExternalStore } from 'react';
import type { CSSProperties } from 'react';
import { plantHand } from './drag';
import { plantView } from './viewStore';

// Bottom left of the stage, clear of the floating panel on the right; it never takes a click.
const style: CSSProperties = {
  position: 'absolute', left: 10, bottom: 10, maxWidth: 'calc(100% - 20px)', background: '#0f172a', color: '#fff', borderRadius: 999, padding: '4px 12px',
  fontSize: 13, fontWeight: 600, lineHeight: '18px', boxShadow: '0 2px 6px rgba(15,23,42,.3)', pointerEvents: 'none',
};

export function HandHint({ text }: { text: string }) {
  const used = useSyncExternalStore(plantHand.subscribe, () => plantHand.get().used);
  const looking = useSyncExternalStore(plantView.subscribe, () => plantView.get().looking);
  if (used || looking) return null;
  return <div data-testid="plant-hand-hint" aria-hidden="true" style={style}>{text}</div>;
}
