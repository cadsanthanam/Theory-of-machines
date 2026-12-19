import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Minus, Plus, Rotate3d, RotateCcw } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { Button } from '../ui/Button';
import type { ViewAction } from './camera';
import { inspection } from './inspection';
import { plantView, sendView, setLooking } from './viewStore';

// The on-screen route to the look-around for a keyboard, a switch or a screen reader: turn, zoom and Reset view as buttons, and the same through the keys
// while a button here has focus. The pointer route (drag, right-drag or two fingers, wheel or pinch) is three.js's OrbitControls in ViewRig.
const KEYS: Readonly<Record<string, ViewAction>> = { ArrowLeft: 'turn-left', ArrowRight: 'turn-right', ArrowUp: 'tilt-up', ArrowDown: 'tilt-down', '+': 'zoom-in', '=': 'zoom-in', '-': 'zoom-out', '0': 'reset', Home: 'reset' };
const MOVE_KEYS: Readonly<Record<string, ViewAction>> = { ArrowLeft: 'move-left', ArrowRight: 'move-right', ArrowUp: 'move-up', ArrowDown: 'move-down' };
const tool = (label: string, action: ViewAction, icon: ReactNode) => <Button key={action} aria-label={label} title={label} className="size-11 shrink-0 p-0" onClick={() => sendView(action)}>{icon}</Button>;

export function ViewTools() {
  const onKeyDown = (event: KeyboardEvent) => {
    const action = (event.shiftKey ? MOVE_KEYS[event.key] : undefined) ?? KEYS[event.key];
    if (!action || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault(); sendView(action);
  };
  const size = 18;
  return <div role="group" aria-label="Look around" data-testid="view-tools" onKeyDown={onKeyDown}
    className="absolute bottom-2 left-2 z-10 flex max-w-[calc(100%-16px)] flex-wrap items-center gap-1 rounded-xl border border-divider bg-surface p-1 shadow-md">
    {tool('Turn left', 'turn-left', <ChevronLeft size={size} aria-hidden="true" />)}
    {tool('Turn right', 'turn-right', <ChevronRight size={size} aria-hidden="true" />)}
    {tool('Tilt up', 'tilt-up', <ChevronUp size={size} aria-hidden="true" />)}
    {tool('Tilt down', 'tilt-down', <ChevronDown size={size} aria-hidden="true" />)}
    {tool('Zoom in', 'zoom-in', <Plus size={size} aria-hidden="true" />)}
    {tool('Zoom out', 'zoom-out', <Minus size={size} aria-hidden="true" />)}
    {/* On a phone the label gives way to the icon (its name stays), so the six buttons and Reset view fit in one row and leave the machine in view. */}
    <Button className="shrink-0 max-sm:w-11 max-sm:px-0" title="Reset view" onClick={() => sendView('reset')}><RotateCcw size={16} aria-hidden="true" /><span className="max-sm:sr-only">Reset view</span></Button>
    <span className="sr-only">Arrow keys turn and tilt. Shift with the arrow keys moves. Plus and minus zoom. Zero resets the view.</span>
  </div>;
}

/** The switch for the look-around, for the station's row of controls. Off by default, so the page scrolls and the picture stays as the lesson frames it. */
export function LookAroundButton() {
  const looking = useSyncExternalStore(plantView.subscribe, () => plantView.get().looking);
  const inspecting = useSyncExternalStore(inspection.subscribe, () => inspection.get().open);
  if (inspecting) return null;
  return <Button aria-pressed={looking} onClick={() => setLooking(!looking)}><Rotate3d size={16} aria-hidden="true" />Look around</Button>;
}
