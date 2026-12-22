import { Component, lazy, Suspense, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { lowerRung, rungLabels, rungOrder, startingRung, webgl2Available } from './rungs';
import type { Rung } from './rungs';
import type { PlantSetting } from './contract';
import { InspectionRoute } from './inspectionRoute';
import { inspect, inspection } from './inspection';
import { InspectionTools } from './InspectionTools';
import { ViewTools } from './ViewTools';
import { frameLine, plantFrames, showFrameReadout } from './frameStats';
import { plantPick } from './pickStore';
import { plantView, setLooking } from './viewStore';

// Shell for a station (chapter SSOT PV1-PV14). It owns only the 3D stage and its fallback ladder.
// The station's state, model and outcome text live in the caller, so switching rung loses nothing.
const stopped = 'The 3D view stopped. Still images are showing.';

// The frame-time line under More (plan item P1-3; preview build only). It reads the store itself, so the figures changing does not redraw the stage.
// Plain text, not a live region: a screen reader reads it when the learner goes to it and is not interrupted twice a second.
function FrameReadout() {
  const frames = useSyncExternalStore(plantFrames.subscribe, plantFrames.get);
  return <p data-testid="plant-frames" className="text-sm text-muted">{frameLine(frames.stats, frames.rung)}</p>;
}

class StageBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  override componentDidCatch() { this.props.onError(); }
  override render() { return this.state.failed ? null : this.props.children; }
}

export interface PlantVisitShellProps {
  title: string;
  /** The Poster rung: still images, the live schematic, the same choices and outcomes. Always complete. */
  poster: ReactNode;
  /** Lazy module whose default export renders the station's machine inside the shared stage. */
  loadScene: () => Promise<{ default: ComponentType }>;
  playing: boolean;
  drive?: ReactNode;
  onPlay?: () => void;
  /** Optional station content for the shared More disclosure (numbers, links). */
  more?: ReactNode;
  /** The station's lighting, matched to its rendered backdrop. */
  setting?: PlantSetting;
  /** Drawn over the 3D stage on the Full and Lighter rungs only (labels, title bar); the Poster rung has its own content. */
  overlay?: ReactNode;
}
export function PlantVisitShell({ title, poster, loadScene, playing, onPlay, drive, more, setting, overlay }: PlantVisitShellProps) {
  const [rung, setRung] = useState<Rung>(() => startingRung(webgl2Available()));
  const direct = useContext(InspectionRoute)?.direct;
  const [notice, setNotice] = useState('');
  const [attempt, setAttempt] = useState(0);
  // Both lazy components are recreated per attempt: React caches a rejected import, so a retry would otherwise never refetch.
  const Stage = useMemo(() => lazy(() => import('./PlantStage')), [attempt]);
  const Scene = useMemo(() => lazy(loadScene), [loadScene, attempt]);
  // A render error after the context exists is a stopped view (a lost context also throws inside three.js); before it, the 3D code never loaded.
  const [ready, setReady] = useState(false);
  // The look-around belongs to one visit: leaving the station switches it off.
  const looking = useSyncExternalStore(plantView.subscribe, () => plantView.get().looking);
  useEffect(() => {
    if (direct && ready && rung !== 'poster' && !inspection.get().open) {
      setLooking(false); inspect(true);
    }
  }, [direct, ready, rung]);
  const stage = useRef<HTMLDivElement>(null);
  const inspecting = useSyncExternalStore(inspection.subscribe, () => inspection.get().open);
  useEffect(() => () => { setLooking(false); inspect(false); }, []);
  useEffect(() => { if (rung === 'poster') { inspect(false); setLooking(false); } }, [rung]);
  // The part the learner asked about (a tap on the machine, or the list in More) is named in one line under the stage; the choice belongs to one visit.
  const part = useSyncExternalStore(plantPick.subscribe, () => plantPick.get().part);
  useEffect(() => () => plantPick.set({ part: null }), []);
  const fail = useCallback((message: string) => { setRung('poster'); setNotice(message); }, []);
  const stepDown = useCallback(() => { setRung(r => lowerRung(r)); setNotice('The 3D view was slow on this device, so a lighter view is showing.'); }, []);
  return (
    <section aria-label={title} className="min-w-0">
      <div ref={stage} data-inspecting={inspecting && rung !== 'poster' ? 'true' : undefined} data-testid="plant-stage" data-rung={rung} data-ready={ready} className="relative aspect-[16/10] min-h-[300px] w-full overflow-hidden rounded-[10px] border border-divider bg-stage">
        {rung === 'poster' ? <div data-testid="plant-poster" role="region" aria-label="Still-image view" tabIndex={0} className="size-full overflow-auto">{poster}</div> : (
          <StageBoundary key={attempt} onError={() => fail(ready ? stopped : 'The 3D view could not load. Still images are showing.')}>
            <Suspense fallback={<p role="status" className="p-4">Loading 3D view…</p>}>
              <Stage rung={rung} playing={playing} label={title} onReady={() => setReady(true)} onContextLost={() => fail(stopped)} onSlow={stepDown} setting={setting}>
                <Scene />
              </Stage>
            </Suspense>
          </StageBoundary>
        )}
        {rung !== 'poster' && !inspecting && overlay}
        {rung !== 'poster' && ready && !looking && <InspectionTools stage={stage} title={title} playing={playing} onPlay={onPlay} drive={drive} />}
        {rung !== 'poster' && looking && <ViewTools />}
      </div>
      <p role="status" data-testid="plant-notice" className="min-h-6 text-sm text-muted">{notice}</p>
      <p role="status" data-testid="plant-part-line" className="text-sm">{part && <><strong>{part.name}.</strong> {part.role}</>}</p>
      <details>
        <summary className="min-h-11 cursor-pointer">More</summary>
        {more}
        <label className="flex items-center gap-2">View quality
          <select value={rung} onChange={event => { setRung(event.target.value as Rung); setNotice(''); }} className="min-h-11 rounded-md border border-control bg-surface px-2">
            {rungOrder.map(r => <option key={r} value={r}>{rungLabels[r]}</option>)}
          </select>
        </label>
        {rung === 'poster' && webgl2Available() && <button type="button" className="ml-3 min-h-11 rounded-md border border-control px-3" onClick={() => { setReady(false); setAttempt(n => n + 1); setRung('full'); setNotice(''); }}>Try 3D again</button>}
        {rung !== 'poster' && showFrameReadout() && <FrameReadout />}
      </details>
    </section>
  );
}
