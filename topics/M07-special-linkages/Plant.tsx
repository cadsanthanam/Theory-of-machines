// M07 Plant visit: station 7, the toggle clamp (chapter SSOT PV1 to PV15, plant grand plan section 2). Preview only, DRAFT.
// The learner guesses where in the handle's swing the jaw moves most, lowers the handle through three 10 degree windows, and reads what the numbers show: the jaw moves most in mid-swing, then less and less as the links come into a straight line, and stops where they line up.
// The page owns the clock and the choices; the scene and the poster both read the same store, so a rung change loses nothing.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { StationNext } from '../../src/app/StationNext';
import { Pause, PanelTop, Play, RotateCcw, Ruler, Tag } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { FloatingPanel } from '../../src/shared/plant/FloatingPanel';
import { PartSelect } from '../../src/shared/plant/PartPick';
import { PlantVisitShell } from '../../src/shared/plant/PlantVisit';
import { LookAroundButton } from '../../src/shared/plant/ViewTools';
import { plantHand } from '../../src/shared/plant/drag';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import type { PlantSetting, PlantVisitComponent } from '../../src/shared/plant/contract';
import environmentUrl from './assets/clamp-shop.hdr?gz';
import { ClampOverlay } from './PlantOverlay';
import { LIGHT, PARTS } from './clampView';
import { clampSession, resetStation } from './plantStore';
import { OPEN, OVER, WINDOWS, angleAtB, arrive, caveat, chooseWindow, equation, foundText, ghostLine, guessLabel, isTested, learned, outcome, overRiseMm, perDegree, question, rateLine, rateShare, readout, riseMm, setGuess, toggleLine, turnTo, windowLine, windowPrompt } from './station';
import type { WindowId } from './station';
import { Stage } from './TryToggle';
import './lesson.css';

const SPEED = 24; // degrees of handle per second: closing from open to the stop takes about four seconds
const loadScene = () => import('./PlantScene');
// The sun and the light map of the rendered shop behind the clamp (assets/src/shop.py); they travel with the backdrop.
const setting: PlantSetting = { environment: environmentUrl, environmentRotation: LIGHT.environmentRotation, sun: LIGHT.sun };
const windowChip = (id: WindowId): string => (id === 'opening' ? 'Opening end' : id === 'middle' ? 'Middle' : 'Last 10°');

const Plant: PlantVisitComponent = () => {
  // The handle, the window and the guess live in the shared page session, so a rung change or a return visit keeps them.
  const store = clampSession;
  const snap = useSyncExternalStore(store.subscribe, store.get);
  const [playing, setPlaying] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true), [labelsOn, setLabelsOn] = useState(true); // display only: the learner clears the view of the machine
  const dir = useRef(-1); // Play lowers the handle to the stop, then lifts it again
  const host = useRef<HTMLDivElement>(null);
  const rec = snap.records[snap.window], testedAny = WINDOWS.some(w => isTested(snap.records[w.id]));
  const apply = (patch: Partial<typeof snap>) => store.set(patch);
  const turn = (h: number) => apply(turnTo(store.get(), h));
  // A hand on the handle takes over from Play, as the slider does.
  useEffect(() => plantHand.subscribe(() => { if (plantHand.get().dragging) setPlaying(false); }), []);
  // Constant-speed playback; every step goes through turnTo, so playing counts like dragging.
  usePlayClock(playing, seconds => {
    const s = store.get(); let h = s.handle + dir.current * SPEED * seconds;
    if (h <= 0) { h = 0; dir.current = 1; } else if (h >= OPEN) { h = OPEN; dir.current = -1; }
    store.set(turnTo(s, h));
  });
  const text = outcome(snap), learnedText = learned(snap), H = snap.handle;
  const poster = <div className="p-3"><Stage H={H} line={snap.line} /><p className="muted">Still-image view: the live schematic of the same clamp, seen from the side.</p></div>;
  const more = <div className="try-more-body">
    <h2>Numbers</h2>
    <dl className="clamp-numbers" data-testid="plant-numbers"><div><dt>Handle angle from the stop</dt><dd>{Math.round(H)}°</dd></div><div><dt>Jaw distance along its arc from its lowest point</dt><dd data-testid="plant-rise">{riseMm(H).toFixed(1)} mm</dd></div><div><dt>Jaw movement per degree of handle</dt><dd data-testid="plant-per-degree">{perDegree(H).toFixed(2)} mm</dd></div><div><dt>Angle at the handle pin B</dt><dd data-testid="plant-angle-b">{angleAtB(H).toFixed(1)}°</dd></div></dl>
    <h2>What is checked and what is not</h2>
    <ul className="clamp-status-list" data-testid="plant-status-list">
      <li>The jaw positions come from the same model as the Experiment: a four-bar (handle crank, link, clamp arm) closed by geometry. Unit tests check every pose against an independent 50-digit calculation, and the arm&rsquo;s turn per handle turn against a numerical derivative.</li>
      <li>The clamp&rsquo;s dimensions, the three 10° windows, the stop 5° past the toggle position and the setting are proposals that teachers have not yet agreed. The question and sentences are draft wording, faculty review pending.</li>
      <li>The clamp is a teaching model drawn six times life size, not a real product. The pictures are original work of this project, rendered with open-source tools. No photograph, scan or third-party model.</li>
      <li>Ideal rigid parts, no friction, no flexing. The station shows how far the jaw moves, never how hard it presses: do not read a force from it.</li>
      <li>The Watt straight line and the steering geometry are not built here: they still need an approved source.</li>
    </ul>
    <p>{caveat}</p>
    <PartSelect parts={PARTS} />
    <Link className="touch-link" to="/lab/M07/experiment">Open the 2D experiment</Link> <Link className="touch-link" to="/plant">All plant stations</Link>
  </div>;
  const driveControl = <label className="try-handle"><span className="clamp-hand-name">Handle: angle from the stop</span>
          <input type="range" min={0} max={OPEN} step={1} value={Math.round(H)} aria-label="Handle: angle from the stop" aria-valuetext={Math.round(H) + ' degrees'} onChange={e => { setPlaying(false); turn(+e.target.value); }} /></label>;
  return <section className="try-clamp" data-testid="plant-station" aria-label="Toggle clamp station">
    <p className="try-instruction">{arrive}</p>
    <div className="plant-float-host" ref={host} data-panel={panelOpen ? 'open' : 'closed'}>
      <PlantVisitShell title="Toggle clamp: handle, link, clamp arm and pad" playing={playing} onPlay={() => setPlaying(p => !p)} drive={<>{driveControl}<span className="inspect-value">{Math.round(H)}°</span></>} loadScene={loadScene} poster={poster} more={more} setting={setting} overlay={<ClampOverlay labels={labelsOn} />} />
      <FloatingPanel hostRef={host} stageSelector={'[data-testid="plant-stage"]'} onHide={() => setPanelOpen(false)}>
        <p className="plant-panel-title" aria-hidden="true">Where does the jaw move most?</p>
        <p className="clamp-question" data-testid="plant-question">{question}</p>
        <div className="clamp-guess" role="group" aria-label="Your guess, optional">
          {WINDOWS.map(w => <Button key={w.id} aria-pressed={snap.guess === w.id} disabled={testedAny} tone={snap.guess === w.id ? 'primary' : 'secondary'} aria-label={'Guess: ' + guessLabel(w.id)} onClick={() => apply(setGuess(snap, w.id))}>{windowChip(w.id)}</Button>)}
        </div>
        <p className="plant-panel-title" aria-hidden="true">Test it: lower the handle through</p>
        <div className="clamp-windows" role="group" aria-label="Choose a 10 degree window of the handle's swing">
          {WINDOWS.map(w => { const done = isTested(snap.records[w.id]); return <Button key={w.id} aria-pressed={snap.window === w.id} tone={snap.window === w.id ? 'primary' : 'secondary'} onClick={() => { setPlaying(false); apply(chooseWindow(snap, w.id)); }}>{windowChip(w.id)} <small>{w.from}°→{w.to}°</small>{done && <span className="sr-only"> (tested)</span>}{done && <span aria-hidden="true"> ✓</span>}</Button>; })}
        </div>
        <p className="clamp-prompt" data-testid="plant-prompt">{windowPrompt(snap.window)}</p>
        {driveControl}
        <p className="clamp-readout" data-testid="plant-readout">{readout(H)}</p>
        <div className="clamp-test-row"><Button tone="primary" onClick={() => setPlaying(p => !p)}>{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button><span className="clamp-found" data-testid="plant-found" role="status">{foundText(rec)}</span></div>
      </FloatingPanel>
      {/* While the panel is hidden this small group stands in its place and brings it back. Shown only where the panel floats. */}
      <div className="plant-reopen" data-testid="plant-reopen"><Button onClick={() => setPanelOpen(true)}><PanelTop size={16} aria-hidden="true" />Guess and test</Button></div>
    </div>
    <p className="try-observation" role="status" data-testid="plant-outcome">{text}</p>
    {learnedText && <p className="clamp-learned" role="status" data-testid="plant-learned"><strong>What did you learn?</strong> {learnedText}<small>Draft wording, faculty review pending.</small></p>}
    {snap.line && <div className="clamp-count panel" data-testid="line-panel">
      <h2>Show toggle position</h2>
      <p>The amber line runs from the handle pivot A to the link pin C. When the handle pin B lies on it, the three pins are in line: the angle at B is 180°, the arm stops turning, and that is the lowest the jaw goes. Now the angle at B is <strong data-testid="line-angle">{angleAtB(H).toFixed(1)}°</strong> and the jaw moves <strong data-testid="line-rate">{perDegree(H).toFixed(2)} mm</strong> for each degree of handle.</p>
      <p data-testid="line-ghost">{ghostLine} <small>Draft wording, faculty review pending.</small></p>
      <div className="clamp-rate" aria-hidden="true" data-testid="line-rate-bar" data-share={rateShare(H).toFixed(3)}><span style={{ width: `${(rateShare(H) * 100).toFixed(1)}%` }} /></div>
      <p className="muted" data-testid="line-rate-text">{rateLine(H)}</p>
      {WINDOWS.every(w => isTested(snap.records[w.id])) ? <p data-testid="line-windows">{WINDOWS.map(w => windowLine(w.id)).join(' ')}</p> : <p className="muted">Lower the handle through each window to fill in the numbers.</p>}
      <p>Past the toggle position, on the stop {OVER}° further, the jaw has come back <strong data-testid="line-over">{overRiseMm().toFixed(1)} mm</strong> along its arc.</p>
      <details><summary>Show the equation</summary><p data-testid="line-equation">{equation(H)}</p></details>
      <p className="muted">{caveat}</p>
    </div>}
    <div className="try-controls">
      <Button tone="primary" aria-expanded={snap.line} onClick={() => apply(toggleLine(snap))}><Ruler size={16} aria-hidden="true" />Show toggle position</Button>
      <Button onClick={() => { setPlaying(false); dir.current = -1; resetStation(store); }}><RotateCcw size={16} aria-hidden="true" />Reset</Button>
      <Button aria-pressed={labelsOn} onClick={() => setLabelsOn(v => !v)}><Tag size={16} aria-hidden="true" />Labels</Button>
      <LookAroundButton />
      <StationNext topicId="M07" />
    </div>
  </section>;
};
export default Plant;
