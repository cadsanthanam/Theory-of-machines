import { useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { KeyboardEvent, ReactNode, RefObject } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Box, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Factory, Maximize, Minimize, Minus, Move, Orbit, Pause, Play, Plus, Rotate3d, Scan, X } from 'lucide-react';
import { aim, inspect, inspection, viewpoints } from './inspection';
import type { Command, Preset } from './inspection';
import { InspectionRoute } from './inspectionRoute';
import { setLooking } from './viewStore';
import './inspection.css';

const arrows: Record<string, Command> = { ArrowLeft: 'turnLeft', ArrowRight: 'turnRight', ArrowUp: 'raise', ArrowDown: 'lower', '+': 'closer', '=': 'closer', '-': 'further', '0': 'fit', Home: 'iso' };
const pan: Record<string, Command> = { ArrowLeft: 'panLeft', ArrowRight: 'panRight', ArrowUp: 'panUp', ArrowDown: 'panDown' };
function keys(e: KeyboardEvent) {
  if (e.ctrlKey || e.altKey || e.metaKey || e.target instanceof HTMLSelectElement || e.target instanceof HTMLInputElement) return;
  const action = (e.shiftKey && pan[e.key]) || arrows[e.key];
  if (action) { e.preventDefault(); aim(action); }
}
interface Props {
  stage: RefObject<HTMLDivElement | null>;
  title: string;
  playing: boolean;
  drive?: ReactNode;
  onPlay?: (() => void) | undefined;
}
export function InspectionTools({ stage, title, playing, onPlay, drive }: Props) {
  const route = useContext(InspectionRoute);
  const leave = () => { inspect(false); route?.close(); };
  const closer = useRef(leave);
  useEffect(() => { closer.current = leave; });
  const { open, spinning, workshop } = useSyncExternalStore(inspection.subscribe, inspection.get);
  const [fullscreen, setFullscreen] = useState(false);
  const [showPad, setShowPad] = useState(false);
  const [hint, setHint] = useState('');
  const exit = useRef<HTMLButtonElement>(null), enter = useRef<HTMLButtonElement>(null);
  const restore = useRef(false);
  useEffect(() => {
    const node = stage.current;
    if (!open || !node) {
      if (restore.current) enter.current?.focus({ preventScroll: true });
      restore.current = false;
      return;
    }
    restore.current = true;
    const sync = () => setFullscreen(document.fullscreenElement === node);
    const escape = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape' && !document.fullscreenElement && !e.defaultPrevented && !(e.target instanceof HTMLSelectElement)) closer.current();
    };
    const frame = requestAnimationFrame(() => {
      node.scrollIntoView({ block: 'center', behavior: 'instant' });
      exit.current?.focus({ preventScroll: true });
    });
    document.addEventListener('fullscreenchange', sync);
    node.addEventListener('keydown', escape);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('fullscreenchange', sync);
      node.removeEventListener('keydown', escape);
      if (document.fullscreenElement === node) void document.exitFullscreen().catch(() => undefined);
    };
  }, [open, stage]);
  if (!open) return <button ref={enter} type="button" className="inspect-entry" onClick={() => {
    restore.current = true; setFullscreen(false); setHint(''); setShowPad(false); setLooking(false); inspect(true);
  }}><Rotate3d size={19} aria-hidden />Inspect 360°</button>;
  const full = async () => {
    try {
      if (fullscreen) await document.exitFullscreen();
      else await stage.current?.requestFullscreen();
    } catch { setHint('Full screen is unavailable here. Drag to turn.'); }
  };
  return <>
    <div className="inspect-head" onKeyDown={keys}>
      <Box size={18} aria-hidden />
      {route ? <select className="inspect-title" aria-label="Plant station" value={route.current} onChange={e => route.choose(e.target.value)}>
        {route.stations.map(s => <option key={s.id} value={s.id}>{s.id} · {s.id === route.current ? title.split(':')[0] : s.title}</option>)}
      </select> : <span className="inspect-title">{title.split(':')[0]}</span>}
      <span className="inspect-angle" aria-hidden data-orientation="" />
      {document.fullscreenEnabled && <button type="button" title={fullscreen ? 'Exit full screen' : 'Full screen'} aria-label={fullscreen ? 'Exit full screen' : 'Full screen'} onClick={() => void full()}>{fullscreen ? <Minimize /> : <Maximize />}</button>}
      <button ref={exit} type="button" aria-label="Close 360° inspection" title="Return to the lesson" onClick={leave}><X /></button>
    </div>
    <div className="inspect-foot" role="group" aria-label="360° camera and machine" onKeyDown={keys}>
      {drive && <div className="inspect-drive">{drive}</div>}
      <span className="inspect-help">{hint || 'Drag to orbit · Pinch or scroll to zoom · Right-drag to pan'}</span>
      <div className="inspect-row">
        {onPlay && <button type="button" className="inspect-play" aria-label={playing ? 'Pause machine' : 'Play machine'} onClick={onPlay}>
          {playing ? <Pause /> : <Play />}<span>{playing ? 'Pause' : 'Play'}</span></button>}
        <select aria-label="Machine viewpoint" value="" onChange={e => { if (e.target.value) aim(e.target.value as Preset); }}>
          <option value="" disabled>Views</option>
          {Object.entries(viewpoints).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
        <button type="button" aria-pressed={spinning} aria-label="Auto orbit" title="Auto orbit" onClick={() => inspection.set({ spinning: !spinning })}><Orbit /><span>Orbit</span></button>
        <button type="button" title="Fit machine" aria-label="Fit machine" onClick={() => aim('fit')}><Scan /></button>
        <button type="button" className="wide-tool" title="Zoom closer" aria-label="Zoom closer" onClick={() => aim('closer')}><Plus /></button>
        <button type="button" className="wide-tool" title="Zoom further" aria-label="Zoom further" onClick={() => aim('further')}><Minus /></button>
        <button type="button" className="wide-tool" title="Show workshop" aria-label="Show workshop" aria-pressed={workshop} onClick={() => inspection.set({ workshop: !workshop })}><Factory /></button>
        <button type="button" title="Camera controls" aria-label="Camera controls" aria-expanded={showPad} onClick={() => setShowPad(!showPad)}><Move /></button>
      </div>
      {showPad && <div className="inspect-steps">
        <div><span>Turn</span>
          <button type="button" aria-label="Orbit left" onClick={() => aim('turnLeft')}><ChevronLeft /></button>
          <button type="button" aria-label="Orbit right" onClick={() => aim('turnRight')}><ChevronRight /></button>
          <button type="button" aria-label="Look from above" onClick={() => aim('raise')}><ChevronUp /></button>
          <button type="button" aria-label="Look from below" onClick={() => aim('lower')}><ChevronDown /></button>
        </div>
        <div><span>Pan</span>
          <button type="button" aria-label="Pan left" onClick={() => aim('panLeft')}><ArrowLeft /></button>
          <button type="button" aria-label="Pan right" onClick={() => aim('panRight')}><ArrowRight /></button>
          <button type="button" aria-label="Pan up" onClick={() => aim('panUp')}><ArrowUp /></button>
          <button type="button" aria-label="Pan down" onClick={() => aim('panDown')}><ArrowDown /></button>
        </div>
        <div className="small-tools"><span>View</span>
          <button type="button" aria-label="Zoom closer" onClick={() => aim('closer')}><Plus /></button>
          <button type="button" aria-label="Zoom further" onClick={() => aim('further')}><Minus /></button>
          <button type="button" aria-label="Show workshop" aria-pressed={workshop} onClick={() => inspection.set({ workshop: !workshop })}><Factory /></button>
        </div>
      </div>}
      <span className="sr-only">Use arrow keys to rotate and Shift with arrows to pan. Plus and minus zoom. Zero fits the current view. Home restores the starting angle. Escape returns to the lesson.</span>
    </div>
  </>;
}
