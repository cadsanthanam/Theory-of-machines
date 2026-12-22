// M08 Plant visit: station 8, the wiper design fixture (chapter SSOT PV1 to PV15, plant grand plan section 2). Preview only, DRAFT.
// The learner guesses how many peg positions can carry the wiper blade to its second position, moves the peg, swings the wiper, reads how far each mark missed, and finds the one
// peg where both land: the crossing of the two centre lines. The page owns the clock and the choices; the scene and the poster both read the same store, so a rung change loses nothing.
import { useEffect, useRef, useState } from 'react';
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
import environmentUrl from './assets/pivot-office.hdr?gz';
import { PivotOverlay } from './PlantOverlay';
import { LIGHT, PARTS } from './pivotView';
import { resetStation } from './plantStore';
import { CASES, GUESSES, PEG_X, PEG_Y, arrive, caveat, equation, foundText, guessLabel, guessLine, learned, linesText, outcome, question, readout, setGuess, setTurn, swungAny, triedCount } from './station';
import { Stage, usePivotSession } from './TryPivot';
import './lesson.css';

const SWING_SECONDS = 2.4; // the wiper turns the full way in about two and a half seconds
const loadScene = () => import('./PlantScene');
// The sun and the light map of the rendered design office behind the board (assets/src/office.py); they travel with the backdrop.
const setting: PlantSetting = { environment: environmentUrl, environmentRotation: LIGHT.environmentRotation, sun: LIGHT.sun };

const Plant: PlantVisitComponent = () => {
  // The peg, the turn, the case and the guess live in the shared page session, so a rung change or a return visit keeps them.
  const { store, snap, peg, turn, pick, lines } = usePivotSession();
  const [playing, setPlaying] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true), [labelsOn, setLabelsOn] = useState(true); // display only: the learner clears the view of the machine
  const host = useRef<HTMLDivElement>(null);
  const apply = (patch: Partial<typeof snap>) => store.set(patch);
  // A hand on the peg or the blade takes over from the swing, as the sliders do.
  useEffect(() => plantHand.subscribe(() => { if (plantHand.get().dragging) setPlaying(false); }), []);
  // Constant-speed swing; every step goes through setTurn, so playing counts like dragging. It stops at the full turn.
  usePlayClock(playing, seconds => { const s = store.get(), t = Math.min(1, s.turn + seconds / SWING_SECONDS); store.set(setTurn(s, t)); if (t >= 1) setPlaying(false); });
  const swing = () => { if (playing) { setPlaying(false); return; } if (snap.turn >= 0.999) apply({ turn: 0 }); setPlaying(true); };
  const text = outcome(snap), learnedText = learned(snap), gl = guessLine(snap);
  const poster = <div className="p-3"><Stage snap={snap} /><p className="muted">Still-image view: the live drawing of the same wiper, seen from above.</p></div>;
  const c = CASES.find(k => k.id === snap.case)!;
  const more = <div className="try-more-body">
    <h2>Numbers</h2>
    <dl className="pivot-numbers" data-testid="plant-numbers"><div><dt>Case</dt><dd>{c.label}: {c.note}</dd></div><div><dt>Peg</dt><dd data-testid="plant-peg">({snap.peg[0]}, {snap.peg[1]}) mm</dd></div><div><dt>Turn</dt><dd data-testid="plant-turn">{Math.round(snap.turn * 100)}%</dd></div><div><dt>Pegs tried</dt><dd>{triedCount(snap)}</dd></div></dl>
    <h2>What is checked and what is not</h2>
    <ul className="pivot-status-list" data-testid="plant-status-list">
      <li>The landing points come from the same model as the Experiment: a rigid turn about the peg through the angle the two blade positions need. Unit tests check the pivot and every landing against an independent exact calculation (rational arithmetic, complex-number centre formula).</li>
      <li>Case 1 (A1 (20, 0), B1 (20, 30), A2 (0, 20), B2 (&minus;30, 20) mm, pivot (0, 0), a quarter turn) is the course case. The wiper is a teaching model, not a real product. Case 2, the peg range, the half-millimetre tolerance, the setting and the sentences are proposals that teachers have not yet agreed. Faculty review pending.</li>
      <li>The board is a teaching model drawn six times life size. The pictures are original work of this project, rendered with open-source tools. No photograph, scan or third-party model.</li>
      <li>Ideal rigid arm and blade, positions only: no forces, speeds or collisions, and the sweep between the two positions is not designed here.</li>
      <li>Guided four-bar synthesis and the third position are not built (no validated cases).</li>
    </ul>
    <p>{caveat}</p>
    <PartSelect parts={PARTS} />
    <Link className="touch-link" to="/lab/M08/experiment">Open the 2D experiment</Link> <Link className="touch-link" to="/plant">All plant stations</Link>
  </div>;
  const driveControl = <label className="try-handle"><span className="pivot-hand-name" aria-hidden="true">Turn</span>
          <input type="range" min={0} max={100} step={1} value={Math.round(snap.turn * 100)} aria-label="Turn of the wiper (percent)" aria-valuetext={Math.round(snap.turn * 100) + ' percent of the full turn'} onChange={e => { setPlaying(false); turn(+e.target.value / 100); }} /></label>;
  return <section className="try-pivot" data-testid="plant-station" aria-label="Wiper design station">
    <p className="try-instruction">{arrive}</p>
    <div className="plant-float-host" ref={host} data-panel={panelOpen ? 'open' : 'closed'}>
      <PlantVisitShell title="Wiper design: arm, blade, peg and target marks" playing={playing} onPlay={swing} drive={<>{driveControl}<span className="inspect-value">{Math.round(snap.turn * 100)}%</span></>} loadScene={loadScene} poster={poster} more={more} setting={setting} overlay={<PivotOverlay labels={labelsOn} />} />
      <FloatingPanel hostRef={host} stageSelector={'[data-testid="plant-stage"]'} onHide={() => setPanelOpen(false)}>
        <p className="pivot-question" data-testid="plant-question">{question}</p>
        <div className="pivot-guess" role="group" aria-label="Your guess, optional">
          {GUESSES.map(g => <Button key={g.id} aria-pressed={snap.guess === g.id} disabled={swungAny(snap)} tone={snap.guess === g.id ? 'primary' : 'secondary'} aria-label={'Guess: ' + guessLabel(g.id)} onClick={() => apply(setGuess(snap, g.id))}>{g.label}</Button>)}
        </div>
        <p className="plant-panel-title" aria-hidden="true">Test it: place the peg (across, up), then turn the wiper</p>
        <div className="pivot-windows" role="group" aria-label="Case">
          {CASES.map(k => <Button key={k.id} aria-pressed={snap.case === k.id} tone={snap.case === k.id ? 'primary' : 'secondary'} onClick={() => { setPlaying(false); pick(k.id); }}>{k.label} <small>{k.note}</small></Button>)}
        </div>
        <label className="try-handle"><span className="pivot-hand-name" aria-hidden="true">Across</span>
          <input type="range" min={PEG_X[0]} max={PEG_X[1]} step={1} value={snap.peg[0]} aria-label="Peg across (mm)" aria-valuetext={snap.peg[0] + ' millimetres'} onChange={e => { setPlaying(false); peg(+e.target.value, snap.peg[1]); }} /></label>
        <label className="try-handle"><span className="pivot-hand-name" aria-hidden="true">Up</span>
          <input type="range" min={PEG_Y[0]} max={PEG_Y[1]} step={1} value={snap.peg[1]} aria-label="Peg up (mm)" aria-valuetext={snap.peg[1] + ' millimetres'} onChange={e => { setPlaying(false); peg(snap.peg[0], +e.target.value); }} /></label>
        {driveControl}
        <p className="pivot-readout" data-testid="plant-readout">{readout(snap)}</p>
        <div className="pivot-test-row"><Button tone="primary" onClick={swing}>{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Swing the wiper'}</Button><span className="pivot-found" data-testid="plant-found" role="status">{foundText(snap)}</span></div>
      </FloatingPanel>
      {/* While the panel is hidden this small group stands in its place and brings it back. Shown only where the panel floats. */}
      <div className="plant-reopen" data-testid="plant-reopen"><Button onClick={() => setPanelOpen(true)}><PanelTop size={16} aria-hidden="true" />Guess and test</Button></div>
    </div>
    <p className="try-observation" role="status" data-testid="plant-outcome">{text}</p>
    {learnedText && <p className="pivot-learned" role="status" data-testid="plant-learned"><strong>What did you learn?</strong> {learnedText}{gl && <> {gl}</>}<small>Draft wording, faculty review pending.</small></p>}
    {snap.lines && <div className="pivot-count panel" data-testid="line-panel">
      <h2>Show the centre lines</h2>
      <p data-testid="line-text">{linesText(snap)}</p>
      <details><summary>Show the equation</summary><p data-testid="line-equation">{equation(snap)}</p></details>
      <p className="muted">{caveat}</p>
    </div>}
    <div className="try-controls">
      <Button tone="primary" aria-expanded={snap.lines} onClick={() => lines()}><Ruler size={16} aria-hidden="true" />Show the centre lines</Button>
      <Button onClick={() => { setPlaying(false); resetStation(store); }}><RotateCcw size={16} aria-hidden="true" />Reset</Button>
      <Button aria-pressed={labelsOn} onClick={() => setLabelsOn(v => !v)}><Tag size={16} aria-hidden="true" />Labels</Button>
      <LookAroundButton />
      <StationNext topicId="M08" />
    </div>
  </section>;
};
export default Plant;
