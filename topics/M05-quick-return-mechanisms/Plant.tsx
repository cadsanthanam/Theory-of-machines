// M05 Plant visit: one station, a generic shaper drive (chapter SSOT PV1 to PV14, pilot decisions 0.6 and 0.7). Preview only.
// The page owns the clock and the choices; the scene and the poster both read the same store, so a rung change loses nothing.
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Eye, Pause, PanelTop, Play, RotateCcw, Tag } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { PlantVisitShell } from '../../src/shared/plant/PlantVisit';
import type { PlantSetting, PlantVisitComponent } from '../../src/shared/plant/contract';
import environmentUrl from './assets/machine-shop.hdr?url';
import { FloatingPanel } from '../../src/shared/plant/FloatingPanel';
import { ShaperOverlay } from './PlantOverlay';
import { LIGHT } from './shaperView';
import { cslRun } from './model';
import { hiddenByCover, isPartId, partById, parts } from './parts';
import type { PartId } from './parts';
import { chooseValue, resetStation, selectPart, shaperSession, undoChange } from './plantStore';
import type { CaseKey, CaseValues } from './plantStore';
import { Stage } from './TryShaper';
import './lesson.css';

const TURN = 2 * Math.PI, OMEGA = Math.PI; // 30 rpm, the model's constant speed
const loadScene = () => import('./PlantScene');
// The sun and the light map of the rendered room behind the machine (assets/src/room.py); they travel with the backdrop.
const setting: PlantSetting = { environment: environmentUrl, environmentRotation: LIGHT.environmentRotation, sun: LIGHT.sun };
const noMarks: ReadonlySet<number> = new Set();
export const arrive = 'Press Play and watch the ram: it moves forward slowly to cut and comes back faster.';
export const outcomeFor = (rMm: number, ratio: number) => `With the ${rMm} mm crank, cutting takes about ${ratio.toFixed(1)} times as long as the return.`;
/** The reason that goes with the outcome, for the part the learner changed last. Every sentence is a property of the model (see tests/what-if.test.ts). */
export const reasonFor = (last: CaseKey | null, strokeMm: number): string => ({
  r: 'The crank radius sets how unequal the two strokes are: a longer crank, a quicker return.',
  L: `The lever length sets the ram stroke (now ${strokeMm} mm) but not the time ratio.`,
  d: 'The pivot distance sets how unequal the two strokes are: further apart, more nearly equal.',
  rod: 'The rod length shifts the ram along its guide; the stroke and the time ratio stay the same.',
})[last ?? 'r'];
export const takeAway = reasonFor('r', 0);
const caseOf = (c: CaseValues): CaseValues => ({ r: c.r, L: c.L, d: c.d, rod: c.rod });
const nameOf: Readonly<Record<CaseKey, string>> = { r: 'crank', L: 'lever', d: 'pivot distance', rod: 'rod' };

const Plant: PlantVisitComponent = () => {
  // The case and the angle live in the shared page session, so the 2D Experiment and this station show the same case.
  const store = shaperSession;
  const snap = useSyncExternalStore(store.subscribe, store.get);
  const [playing, setPlaying] = useState(false), [played, setPlayed] = useState(0);
  const [panelOpen, setPanelOpen] = useState(true), [labelsOn, setLabelsOn] = useState(true); // display only: the learner clears the view of the machine
  const host = useRef<HTMLDivElement>(null);
  const run = useMemo(() => cslRun({ d: snap.d / 1000, r: snap.r / 1000, L: snap.L / 1000, rodLength: snap.rod / 1000, omega: OMEGA }), [snap.d, snap.r, snap.L, snap.rod]);
  // Constant-speed playback, so the elapsed cycle is a real measurement of the model's timing.
  useEffect(() => {
    if (!playing) return;
    let id = 0, last: number | null = null;
    const frame = (now: number) => {
      if (document.hidden) { setPlaying(false); return; }
      if (last !== null) {
        const step = OMEGA * Math.min(now - last, 100) / 1000;
        store.set({ theta: (store.get().theta - step + TURN) % TURN }); // clockwise
        setPlayed(p => p + step);
      }
      last = now; id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    const hide = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener('visibilitychange', hide);
    return () => { cancelAnimationFrame(id); document.removeEventListener('visibilitychange', hide); };
  }, [playing, store]);
  const reset = () => { setPlaying(false); setPlayed(0); resetStation(store); };
  const choose = (key: CaseKey, value: number) => { setPlaying(false); setPlayed(0); chooseValue(store, key, value); };
  const undo = () => { setPlaying(false); setPlayed(0); undoChange(store); };
  const select = (id: PartId | null) => selectPart(store, id, hiddenByCover);
  // The part shown in the panel: the selected one, or the crank (the pilot's one what-if) before anything is selected.
  const part = partById(snap.selected ?? 'crank'), shown = caseOf(snap);
  const previous = snap.history[snap.history.length - 1];
  const toggle = () => setPlaying(x => !x);
  const done = played >= TURN && 'ratio' in run.timing;
  const outcome = done && 'ratio' in run.timing ? outcomeFor(snap.r, run.timing.ratio) : '';
  const poster = <div className="p-3"><Stage run={run} theta={snap.theta} marks={noMarks} selected={snap.selected} onSelect={select} /><p className="muted">Still-image alternative: the live schematic of the same machine. The choices and outcome below work the same way.</p></div>;
  const more = 'ratio' in run.timing ? <div className="try-more-body"><h2>Numbers</h2><dl className="shaper-numbers" data-testid="plant-numbers"><div><dt>Crank radius</dt><dd>{snap.r} mm</dd></div><div><dt>Lever length</dt><dd>{snap.L} mm</dd></div><div><dt>Pivot distance</dt><dd>{snap.d} mm</dd></div><div><dt>Rod length</dt><dd>{snap.rod} mm</dd></div><div><dt>Ram stroke</dt><dd data-testid="plant-stroke">{(run.stroke * 1000).toFixed(1)} mm</dd></div><div><dt>Cutting time : return time</dt><dd data-testid="plant-ratio">{run.timing.ratio.toFixed(2)}</dd></div></dl><p>A generic shaper drive: ideal rigid links, constant crank speed, no loads, friction or cutting forces. The crank turns clockwise here, so the long stroke is the forward one. Draft content, faculty review pending.</p><Link className="touch-link" to="/lab/M05/experiment">Open the 2D experiment</Link> <Link className="touch-link" to="/plant">All plant stations</Link></div> : null;
  return <section className="try-shaper" data-testid="plant-station" aria-label="Shaper station">
    <p className="try-instruction">{arrive}</p>
    <div className="plant-float-host" ref={host} data-panel={panelOpen ? 'open' : 'closed'}>
    <PlantVisitShell title="Shaper: crank and slotted lever drive" playing={playing} loadScene={loadScene} poster={poster} more={more} setting={setting} overlay={<ShaperOverlay playing={playing} labels={labelsOn} onSelect={select} />} />
    <FloatingPanel hostRef={host} stageSelector={'[data-testid="plant-stage"]'} onHide={() => setPanelOpen(false)}>
      <div className="plant-part-pick"><label htmlFor="plant-part">Part</label>
        <select id="plant-part" value={snap.selected ?? ''} onChange={event => select(isPartId(event.target.value) ? event.target.value : null)}>
          <option value="">Choose a part</option>
          {parts.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>
      <p className="plant-role" role="status" data-testid="plant-role">{snap.selected ? <><strong>{part.name}.</strong> {part.role}</> : 'Tap a part of the machine, or pick one here, to see what it does.'}</p>
      {part.choices.length ? <p className="plant-panel-title" aria-hidden="true">{part.changeLabel}</p> : null}
      {part.choices.length ? <div className="try-controls plant-choices" role="group" aria-label={part.changeLabel}>
        {part.choices.map(c => <Button key={c.value} aria-pressed={part.param ? shown[part.param] === c.value : false} tone={part.param && shown[part.param] === c.value ? 'primary' : 'secondary'} onClick={() => part.param && choose(part.param, c.value)}>{c.label}</Button>)}
      </div> : <p className="muted" data-testid="plant-hint">{part.hint}</p>}
      {previous && <Button tone="quiet" className="plant-undo" data-testid="plant-undo" onClick={undo}><RotateCcw size={16} aria-hidden="true" />Undo ({nameOf[previous.key]} back to {previous.value} mm)</Button>}
    </FloatingPanel>
    {/* While the panel is hidden this small group stands in its place: it brings the panel back, and Undo stays within reach. Shown only where the panel floats. */}
    <div className="plant-reopen" data-testid="plant-reopen">
      <Button onClick={() => setPanelOpen(true)}><PanelTop size={16} aria-hidden="true" />Parts and choices</Button>
      {previous && <Button tone="quiet" data-testid="plant-undo-closed" onClick={undo}><RotateCcw size={16} aria-hidden="true" />Undo</Button>}
    </div>
    </div>
    <p className="try-observation" role="status" data-testid="plant-outcome">{outcome}{done ? ' ' + reasonFor(snap.last, Math.round(run.stroke * 1000)) : ''}</p>
    <div className="try-controls">
      <Button tone="primary" onClick={toggle}>{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={reset}><RotateCcw size={16} aria-hidden="true" />Reset</Button>
      <Button aria-pressed={labelsOn} onClick={() => setLabelsOn(x => !x)}><Tag size={16} aria-hidden="true" />Labels</Button>
      <Button aria-pressed={snap.xray} onClick={() => store.set({ xray: !store.get().xray })}><Eye size={16} aria-hidden="true" />X-ray</Button>
      <Link className="primary-link" to="/lab/M05/solve">Next: Solved problems<ArrowRight size={16} aria-hidden="true" /></Link>
    </div>
  </section>;
};
export default Plant;
