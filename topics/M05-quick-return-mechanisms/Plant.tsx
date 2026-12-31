// M05 Plant visit: one station, a generic shaper drive (chapter SSOT PV1 to PV14, pilot decisions 0.6 and 0.7), in the teaching loop of PV15 (station.ts). Preview only.
// The page owns the clock and the choices; the scene and the poster both read the same store, so a rung change loses nothing.
import { useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { StationNext } from '../../src/app/StationNext';
import { Eye, Pause, PanelTop, Play, RotateCcw, Tag } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { PlantVisitShell } from '../../src/shared/plant/PlantVisit';
import { LookAroundButton } from '../../src/shared/plant/ViewTools';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import type { PlantSetting, PlantVisitComponent } from '../../src/shared/plant/contract';
import environmentUrl from './assets/machine-shop.hdr?gz';
import { FloatingPanel } from '../../src/shared/plant/FloatingPanel';
import { ShaperOverlay } from './PlantOverlay';
import { LIGHT } from './shaperView';
import { cslRun } from './model';
import { GUESSES, arrive, equation, finishTurn, guessLabel, learned, outcome, progressText, question, recordOf, setGuess } from './station';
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
const caseOf = (c: CaseValues): CaseValues => ({ r: c.r, L: c.L, d: c.d, rod: c.rod });
const nameOf: Readonly<Record<CaseKey, string>> = { r: 'crank', L: 'lever', d: 'pivot distance', rod: 'rod' };

const Plant: PlantVisitComponent = () => {
  // The case and the angle live in the shared page session, so the 2D Experiment and this station show the same case.
  const store = shaperSession;
  const snap = useSyncExternalStore(store.subscribe, store.get);
  const [playing, setPlaying] = useState(false);
  const turned = useRef(0); // crank angle played since this case started, rad
  const [panelOpen, setPanelOpen] = useState(true), [labelsOn, setLabelsOn] = useState(true); // display only: the learner clears the view of the machine
  const host = useRef<HTMLDivElement>(null);
  const run = useMemo(() => cslRun({ d: snap.d / 1000, r: snap.r / 1000, L: snap.L / 1000, rodLength: snap.rod / 1000, omega: OMEGA }), [snap.d, snap.r, snap.L, snap.rod]);
  // Constant-speed playback, so the elapsed cycle is a real measurement of the model's timing.
  usePlayClock(playing, seconds => {
    const step = run.params.omega * seconds;
    turned.current += step;
    const now = store.get();
    store.set({ theta: (now.theta + step) % TURN, ...(turned.current >= TURN ? finishTurn(now) : {}) }); // Same positive angle as Experiment and the K03/K07 models.
  });
  const restart = () => { setPlaying(false); turned.current = 0; };
  const reset = () => { restart(); resetStation(store); };
  const choose = (key: CaseKey, value: number) => { restart(); chooseValue(store, key, value); };
  const undo = () => { restart(); undoChange(store); };
  const select = (id: PartId | null) => selectPart(store, id, hiddenByCover);
  // The part shown in the panel: the selected one, or the crank (the pilot's one what-if) before anything is selected.
  const part = partById(snap.selected ?? 'crank'), shown = caseOf(snap);
  const previous = snap.history[snap.history.length - 1];
  const toggle = () => setPlaying(x => !x);
  const rec = recordOf(snap), text = outcome(snap), learnedText = learned(snap);
  const poster = <div className="p-3"><Stage run={run} theta={snap.theta} marks={noMarks} selected={snap.selected} onSelect={select} /><p className="muted">Still-image alternative: the live schematic of the same machine. The choices and outcome below work the same way.</p></div>;
  const more = 'ratio' in run.timing ? <div className="try-more-body"><h2>Numbers</h2><dl className="shaper-numbers" data-testid="plant-numbers"><div><dt>Crank radius</dt><dd>{snap.r} mm</dd></div><div><dt>Lever length</dt><dd>{snap.L} mm</dd></div><div><dt>Pivot distance</dt><dd>{snap.d} mm</dd></div><div><dt>Rod length</dt><dd>{snap.rod} mm</dd></div><div><dt>Ram stroke</dt><dd data-testid="plant-stroke">{(run.stroke * 1000).toFixed(1)} mm</dd></div><div><dt>Cutting time : return time</dt><dd data-testid="plant-ratio">{run.timing.ratio.toFixed(2)}</dd></div></dl><p>A generic shaper drive: ideal rigid links, constant crank speed, no loads, friction or cutting forces. In the front view the crank turns anticlockwise. The ram cuts to the left and returns to the right, just as in Experiment. Draft content, faculty review pending.</p><Link className="touch-link" to="/lab/M05/experiment">Open the 2D experiment</Link> <Link className="touch-link" to="/plant">All plant stations</Link></div> : null;
  const driveControl = <Button aria-pressed={snap.xray} onClick={() => store.set({ xray: !store.get().xray })}><Eye size={16} aria-hidden="true" />X-ray</Button>;
  return <section className="try-shaper" data-testid="plant-station" aria-label="Shaper station">
    <p className="try-instruction">{arrive}</p>
    <div className="plant-float-host" ref={host} data-panel={panelOpen ? 'open' : 'closed'}>
    <PlantVisitShell title="Shaper: crank and slotted lever drive" playing={playing} onPlay={toggle} drive={driveControl} loadScene={loadScene} poster={poster} more={more} setting={setting} overlay={<ShaperOverlay labels={labelsOn} onSelect={select} />} />
    <FloatingPanel hostRef={host} stageSelector={'[data-testid="plant-stage"]'} onHide={() => setPanelOpen(false)}>
      <p className="shaper-question" data-testid="plant-question">{question(shown)}</p>
      <div className="shaper-guess" role="group" aria-label="Your guess, optional">
        {GUESSES.map(g => <Button key={g} aria-pressed={rec.guess === g} disabled={rec.tested} tone={rec.guess === g ? 'primary' : 'secondary'} onClick={() => store.set(setGuess(store.get(), g))}>{guessLabel(shown, g)}</Button>)}
      </div>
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
    <p className="try-observation" role="status" data-testid="plant-outcome">{text}</p>
    <p className="shaper-progress" data-testid="plant-progress">{progressText(snap)}</p>
    {text && <details className="shaper-equation" data-testid="plant-equation"><summary>Show the equation</summary>{equation(shown).map(line => <p key={line}>{line}</p>)}</details>}
    {learnedText && <p className="shaper-learned" role="status" data-testid="plant-learned"><strong>What did you learn?</strong> {learnedText}<small>Draft wording, faculty review pending.</small></p>}
    <div className="try-controls">
      <Button tone="primary" onClick={toggle}>{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={reset}><RotateCcw size={16} aria-hidden="true" />Reset</Button>
      <Button aria-pressed={labelsOn} onClick={() => setLabelsOn(x => !x)}><Tag size={16} aria-hidden="true" />Labels</Button>
      <LookAroundButton />
      {driveControl}
      <StationNext topicId="M05" />
    </div>
  </section>;
};
export default Plant;
