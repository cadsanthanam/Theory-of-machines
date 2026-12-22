// M06 Plant visit: station 6, the drive line (chapter SSOT PV1 to PV15, plant grand plan section 2). Preview only, DRAFT.
// The learner guesses whether the output shaft keeps the input's speed when the shafts are offset, turns the input shaft, and reads the circle that explains it.
// The page owns the clock and the choices; the scene and the poster both read the same store, so a rung change loses nothing.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { StationNext } from '../../src/app/StationNext';
import { Pause, PanelTop, Play, UnfoldHorizontal, RotateCcw, Ruler, Tag } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { FloatingPanel } from '../../src/shared/plant/FloatingPanel';
import { plantHand } from '../../src/shared/plant/drag';
import { PartSelect } from '../../src/shared/plant/PartPick';
import { PlantVisitShell } from '../../src/shared/plant/PlantVisit';
import { LookAroundButton } from '../../src/shared/plant/ViewTools';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import type { PlantSetting, PlantVisitComponent } from '../../src/shared/plant/contract';
import environmentUrl from './assets/drive-house.hdr?gz';
import { DriveOverlay } from './PlantOverlay';
import { LIGHT, PARTS } from './driveView';
import { driveSession, resetStation } from './plantStore';
import { GUESSES, OFFSETS, START_OFFSET, apartNote, arrive, caveat, chooseOffset, circleMm, equation, foundText, guessLabel, isTested, learned, outcome, question, readout, setGuess, slide, toggleApart, toggleCircle, turnTo } from './station';
import { Stage } from './TryDoubleSlider';
import './lesson.css';

const SPEED = 60; // degrees per second: a full turn in six seconds
const loadScene = () => import('./PlantScene');
// The sun and the light map of the rendered house behind the drive line (assets/src/house.py); they travel with the backdrop.
const setting: PlantSetting = { environment: environmentUrl, environmentRotation: LIGHT.environmentRotation, sun: LIGHT.sun };

const putTogether = () => { if (driveSession.get().apart) driveSession.set({ apart: false }); };
/** The Poster rung: the live schematic. It has no parts to draw apart, so arriving here puts them together. */
function Poster({ offset, deg }: { offset: number; deg: number }) {
  useEffect(putTogether, []);
  return <div className="p-3"><Stage m="oldham" v={[offset, 0]} deg={deg} /><p className="muted">Still-image view: the live schematic of the same drive line, seen along the shafts.</p></div>;
}

const Plant: PlantVisitComponent = () => {
  // The offset, the angle and the guesses live in the shared page session, so a rung change or a return visit keeps them.
  const store = driveSession;
  const snap = useSyncExternalStore(store.subscribe, store.get);
  const [playing, setPlaying] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true), [labelsOn, setLabelsOn] = useState(true); // display only: the learner clears the view of the machine
  const host = useRef<HTMLDivElement>(null);
  const offset = snap.offset, rec = snap.records[offset], tested = isTested(rec);
  const apply = (patch: Partial<typeof snap>) => store.set(patch);
  const turn = (deg: number) => apply(turnTo(store.get(), deg));
  // Constant-speed playback; every step goes through turnTo, so playing counts like dragging.
  usePlayClock(playing, seconds => store.set(turnTo(store.get(), store.get().deg + SPEED * seconds)));
  // Taking hold of a knob pauses Play, as the slider does; the scene passes the hand's angle to the same turnTo.
  useEffect(() => plantHand.subscribe(() => { if (plantHand.get().dragging) setPlaying(false); }), []);
  // The apart drawing belongs to one visit: leaving the station puts the parts together.
  useEffect(() => putTogether, []);
  const play = () => { putTogether(); setPlaying(p => !p); };
  const text = outcome(snap), learnedText = learned(snap), now = slide(offset, snap.deg);
  const poster = <Poster offset={offset} deg={snap.deg} />;
  const more = <div className="try-more-body">
    <h2>How the parts fit</h2>
    <ul className="drive-status-list">
      <li>The input hub has one tongue. It sits in the slot on the back of the middle disc.</li>
      <li>The output hub has one tongue. It sits in the slot on the front of the middle disc.</li>
      <li>The two slots are a quarter turn apart.</li>
    </ul>
    <div className="drive-apart">
      <Button aria-pressed={snap.apart} tone={snap.apart ? 'primary' : 'secondary'} onClick={() => { setPlaying(false); apply(toggleApart(store.get())); }}><UnfoldHorizontal size={16} aria-hidden="true" />Draw the parts apart</Button>
      <p>This pulls the middle disc and the output hub forward along the shafts, so you can see the tongues and slots. The output hub is drawn see-through. It is only a drawing: the machine has not moved and no reading changes. To see the back of the disc, use Inspect 360°.</p>
      <p>Play, the slider, another offset and Reset put the parts back together first. You cannot drag the yellow knobs while the parts are apart.</p>
    </div>
    <h2>Numbers</h2>
    <dl className="drive-numbers" data-testid="plant-numbers"><div><dt>Shaft offset</dt><dd>{offset} mm</dd></div><div><dt>Disc slides along the input slot</dt><dd data-testid="plant-slide-s">{now.s.toFixed(1)} mm</dd></div><div><dt>Disc slides along the output slot</dt><dd data-testid="plant-slide-t">{now.t.toFixed(1)} mm</dd></div><div><dt>Circle of the disc centre</dt><dd data-testid="plant-circle-number">{circleMm(offset)} mm across</dd></div></dl>
    <h2>What is checked and what is not</h2>
    <ul className="drive-status-list" data-testid="plant-status-list">
      <li>The disc positions and the circle are the M06 model&rsquo;s (the same Oldham model as the 2D Experiment). The output shaft turning exactly with the input follows from the two slot lines being a quarter turn apart through the disc centre; unit tests check that against an independent calculation.</li>
      <li>The 10 and 30 mm offsets are proposals (chapter SSOT M06, OI-06); 0 mm is the chapter&rsquo;s &ldquo;offset zero&rdquo; case. The source for the disc-centre circle diameter is still open, and so is the drive line as a setting (OI-08). The question and sentences are draft wording, faculty review pending.</li>
      <li>The drive line is a teaching model drawn larger than life, seen along the shafts, not a particular coupling. The bar with the two yellow knobs is there for your hand; it is not part of the coupling. The pictures are original work of this project, rendered with open-source tools. No photograph, scan or third-party model.</li>
      <li>Ideal rigid parts and frictionless sliding faces. No torque, backlash, wear or lubrication is modelled or implied.</li>
      <li>The elliptical trammel and the Scotch yoke are in the 2D experiment, not in this station. No inversion view of the double slider is shown (OI-03).</li>
    </ul>
    <p>{caveat}</p>
    <PartSelect parts={PARTS} />
    <Link className="touch-link" to="/lab/M06/experiment">Open the 2D experiment</Link> <Link className="touch-link" to="/plant">All plant stations</Link>
  </div>;
  const driveControl = <label className="try-handle"><span className="drive-hand-name">Handle: input shaft angle</span>
          <input type="range" min={0} max={360} step={1} value={Math.round(snap.deg)} aria-label="Handle: input shaft angle" aria-valuetext={Math.round(snap.deg) + ' degrees'} onChange={e => { setPlaying(false); turn(+e.target.value); }} /></label>;
  return <section className="try-drive" data-testid="plant-station" aria-label="Drive line station">
    <p className="try-instruction">{arrive}</p>
    <div className="plant-float-host" ref={host} data-panel={panelOpen ? 'open' : 'closed'}>
      <PlantVisitShell title={snap.apart ? 'Drive line, drawn apart: input hub, middle disc and output hub' : 'Drive line: input hub, middle disc and output hub'} playing={playing} onPlay={play} drive={<>{driveControl}<span className="inspect-value">{Math.round(snap.deg)}°</span></>} loadScene={loadScene} poster={poster} more={more} setting={setting} overlay={<DriveOverlay labels={labelsOn} />} />
      <FloatingPanel hostRef={host} stageSelector={'[data-testid="plant-stage"]'} onHide={() => setPanelOpen(false)}>
        <p className="plant-panel-title" aria-hidden="true">Change the offset</p>
        <div className="drive-offsets" role="group" aria-label="Change the offset">
          {OFFSETS.map(o => { const done = isTested(snap.records[o]); return <Button key={o} aria-pressed={offset === o} tone={offset === o ? 'primary' : 'secondary'} onClick={() => { setPlaying(false); apply(chooseOffset(snap, o)); }}>{o} mm{o === START_OFFSET ? ' (start)' : ''}{done && <span className="sr-only"> (tested)</span>}{done && <span aria-hidden="true"> ✓</span>}</Button>; })}
        </div>
        <p className="drive-question" data-testid="plant-question">{question(offset)}</p>
        <div className="drive-guess" role="group" aria-label="Your guess, optional">
          {GUESSES.map(g => <Button key={g} aria-pressed={rec.guess === g} disabled={tested} tone={rec.guess === g ? 'primary' : 'secondary'} onClick={() => apply(setGuess(snap, g))}>{guessLabel(g)}</Button>)}
        </div>
        {driveControl}
        <p className="drive-readout" data-testid="plant-readout">{readout(snap.deg)}</p>
        <div className="drive-test-row"><Button tone="primary" onClick={play}>{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button><span className="drive-found" data-testid="plant-found" role="status">{foundText(rec)}</span></div>
      </FloatingPanel>
      {/* While the panel is hidden this small group stands in its place and brings it back. Shown only where the panel floats. */}
      <div className="plant-reopen" data-testid="plant-reopen"><Button onClick={() => setPanelOpen(true)}><PanelTop size={16} aria-hidden="true" />Guess and test</Button></div>
    </div>
    <p className="drive-apart-note" role="status" data-testid="plant-apart-note">{snap.apart ? apartNote : ''}</p>
    <p className="try-observation" role="status" data-testid="plant-outcome">{text}</p>
    {learnedText && <p className="drive-learned" role="status" data-testid="plant-learned"><strong>What did you learn?</strong> {learnedText}<small>Draft wording, faculty review pending.</small></p>}
    {snap.circle && <div className="drive-count panel" data-testid="circle-panel">
      <h2>Show the circle</h2>
      <p>{offset === 0 ? 'The shafts are in line, so the disc centre stays put: the circle shrinks to a point.' : <>The amber ring on the drive line is the path of the disc centre, the amber dot is the centre itself. It goes round the ring twice for each turn of the shafts. The ring is <strong data-testid="circle-mm">{circleMm(offset)} mm</strong> across, the same as the offset.</>}</p>
      <details><summary>Show the equation</summary><p data-testid="circle-equation">{equation(offset)}</p></details>
      <p className="muted">{caveat}</p>
    </div>}
    <div className="try-controls">
      <Button tone="primary" aria-expanded={snap.circle} onClick={() => apply(toggleCircle(snap))}><Ruler size={16} aria-hidden="true" />Show the circle</Button>
      <Button onClick={() => { setPlaying(false); resetStation(store); }}><RotateCcw size={16} aria-hidden="true" />Reset</Button>
      <Button aria-pressed={labelsOn} onClick={() => setLabelsOn(v => !v)}><Tag size={16} aria-hidden="true" />Labels</Button>
      <LookAroundButton />
      <StationNext topicId="M06" />
    </div>
  </section>;
};
export default Plant;
