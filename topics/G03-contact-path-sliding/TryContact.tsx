// G03 Experiment "Follow the contact point" (topic SSOT section 3.2): three activities on one page. Every number comes from model.ts through view.ts;
// this file holds the inputs, times the animation and shows the sentences. It solves nothing.
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { NumberControl } from '../../src/shared/gears/NumberControl';
import { DEG } from '../../src/shared/learning/authoring';
import { MeshRig, PairStrip, SlidePlot, Stage } from './Rig';
import {
  CHANGES, FIRST_TOUCH, MODULES, NO_SLIDE, PRESSURE_ANGLES, RANGE, START, TURN_RATE,
  boxOf, changeSentence, clampTurn, contactOf, countRows, countSentence, drawAngles, fig, fullOf, inputOf, instantOf, interferenceNote, layout, nowSentence, pathRows, pathSentence, pointsMm, read, readAngle, slideCurve, slideRows, slideSentence, sliderDegrees, stripOf, stripText, textsOf,
} from './view';
import type { Change, FirstTouch, NoSlide, Rows, Settings, Texts, Zoom } from './view';
import './lab.css';

type Step = 1 | 2 | 3;
const STEPS: readonly (readonly [Step, string])[] = [[1, '1. Follow one pair of teeth'], [2, '2. Count the pairs'], [3, '3. Roll or slide?']];
const INSTRUCTION: Record<Step, string> = {
  1: 'Guess first. Then go to the first contact and run the gears. The ring marks the pair of teeth to follow.',
  2: 'Guess first. Then make the teeth shorter and watch how many pairs touch at once.',
  3: 'Guess first. Then run the gears and watch how fast the teeth slide on each other.',
};
type Rest = Pick<Settings, 'moduleMm' | 'phiDeg'>;
const restOf = ({ moduleMm, phiDeg }: Settings): Rest => ({ moduleMm, phiDeg });

function Choice<T extends string>({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}
const Numbers = ({ rows, label }: { rows: Rows; label: string }) => <dl className="vel-numbers" data-testid="g03-figures" aria-label={label}>{rows.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>;

export function TryContact() {
  const [step, setStep] = useState<Step>(1), [texts, setTexts] = useState(() => textsOf(START)), [rest, setRest] = useState(() => restOf(START)), [good, setGood] = useState(START); // good: the last pair the model accepted
  const [turn, setTurn] = useState(0), [turnText, setTurnText] = useState('0'), [turnError, setTurnError] = useState(''), [playing, setPlaying] = useState(false), [moved, setMoved] = useState(false);
  const [zoom, setZoom] = useState<Zoom>('close'), [show, setShow] = useState({ base: false, tip: true }), [entered, setEntered] = useState(START); // entered: the pair at the start of this activity, for the comparison
  const [touch, setTouch] = useState<FirstTouch | null>(null), [change, setChange] = useState<Change | null>(null), [slide, setSlide] = useState<NoSlide | null>(null);
  const input = useMemo(() => inputOf(good), [good]), d = useMemo(() => contactOf(good), [good]), at = useMemo(() => layout(input, d), [input, d]), curve = useMemo(() => slideCurve(input), [input]);
  const entry = read(texts, rest), usable = entry.settings !== null, [from, to] = d.validTurnInterval_rad, box = boxOf(at, zoom);
  const move = (x: number) => { setTurn(x); setTurnText(fig(x / DEG, 2).replace(/\.00$/, '')); setTurnError(''); if (x !== 0) setMoved(true); };
  const typeTurn = (t: string) => { setPlaying(false); setTurnText(t); const r = readAngle(t, from, to); if ('error' in r) setTurnError(r.error); else { setTurn(r.rad); setTurnError(''); setMoved(true); } };
  // The clock only moves the cursor. It stops at the last contact of the followed pair.
  usePlayClock(playing, (seconds) => { const next = Math.min(to, turn + seconds * TURN_RATE * DEG); move(next); if (next === to) setPlaying(false); });
  const run = () => { if (!playing && turn >= to) move(from); setPlaying(!playing); };
  const stopAt = (x: number) => { setPlaying(false); move(x); };
  const update = (nextTexts: Texts, nextRest: Rest) => {
    setTexts(nextTexts); setRest(nextRest); setPlaying(false);
    const s = read(nextTexts, nextRest).settings;
    if (!s) return;
    setGood(s);
    const kept = clampTurn(turn, contactOf(s)); // the nearest position in which this pair of teeth touches
    if (kept !== turn || turnError) move(kept);
  };
  const type = (key: keyof Texts) => (text: string) => update({ ...texts, [key]: text }, rest);
  const go = (s: Step) => { if (s === step) return; setStep(s); setTexts(textsOf(good)); setRest(restOf(good)); setEntered(good); setPlaying(false); move(0); setMoved(false); };
  const reset = () => { setTexts(textsOf(START)); setRest(restOf(START)); setGood(START); setEntered(START); setPlaying(false); move(0); setMoved(false); setZoom('close'); setShow({ base: false, tip: true }); setTouch(null); setChange(null); setSlide(null); };

  const now = clampTurn(turn, d), q = instantOf(input, now), full = fullOf(d), strip = full ? stripOf(full) : null, note = interferenceNote(good), changed = changeSentence(entered, good, change), swept = sliderDegrees(from, to);
  const label = usable && !turnError ? 'Values for this pair of gears' : 'Values for the previous entry';
  const pick = <T,>(key: string, name: string, value: T, options: readonly T[], text: string, onPick: (v: string) => void): ReactNode => <label className="gear-select" key={key}>{name}<select value={String(value)} onChange={(e) => onPick(e.target.value)} data-testid={'g03-' + text}>{options.map((o) => <option key={String(o)} value={String(o)}>{String(o)}</option>)}</select></label>;
  const addendum = <NumberControl label="Addendum of both gears" unit="modules" text={texts.addendum} onText={type('addendum')} {...RANGE.addendum} error={entry.errors.addendum} testId="g03-addendum" />;
  const phi = pick('phi', 'Pressure angle (degrees)', rest.phiDeg, PRESSURE_ANGLES, 'phi', (v) => update(texts, { ...rest, phiDeg: +v }));
  const teeth = <><NumberControl label="Teeth on the driver, z1" text={texts.z1} onText={type('z1')} {...RANGE.z1} error={entry.errors.z1} testId="g03-z1" /><NumberControl label="Teeth on the driven gear, z2" text={texts.z2} onText={type('z2')} {...RANGE.z2} error={entry.errors.z2} testId="g03-z2" /></>;
  const speed = <NumberControl label="Speed of the driver, anticlockwise positive" unit="rev/min" text={texts.rpm} onText={type('rpm')} {...RANGE.rpm} error={entry.errors.rpm} testId="g03-rpm" />;
  return <section className="try-velocity" data-testid="g03-experiment" aria-label="Follow the contact point" data-step={step}>
    <nav className="g03-steps" aria-label="Activities">{STEPS.map(([s, text]) => <Button key={s} tone={s === step ? 'primary' : 'secondary'} aria-current={s === step ? 'step' : undefined} onClick={() => go(s)}>{text}</Button>)}</nav>
    <p className="vel-instruction" data-testid="g03-instruction">{INSTRUCTION[step]}</p>
    {step === 1 ? <Choice name="g03-touch" legend="My guess: at the first contact, which part touches the side of the other tooth?" options={FIRST_TOUCH} value={touch} onPick={setTouch} />
      : step === 2 ? <Choice name="g03-change" legend="My guess: the teeth are made shorter. What happens to the contact ratio?" options={CHANGES} value={change} onPick={setChange} />
      : <Choice name="g03-slide" legend="My guess: where do the teeth not slide on each other?" options={NO_SLIDE} value={slide} onPick={setSlide} />}
    <Stage box={box} testId="g03-stage" data={{ 'data-turn': now.toFixed(5), 'data-pairs': String(q.contactPoints_m.length) }}
      label={`A driver with ${good.z1} teeth on the left ${good.rpm === 0 ? 'is at rest' : `turns ${good.rpm > 0 ? 'anticlockwise' : 'clockwise'}`} and meets a gear with ${good.z2} teeth. The followed pair of teeth touches ${fig(1000 * Math.abs(q.positionAlongLine_m), 2)} mm ${q.positionAlongLine_m < 0 ? 'before' : 'after'} the pitch point P, on the line of action.`}>
      {(u) => <MeshRig at={at} box={box} u={u} angles={drawAngles(good.z1, good.z2, d.drivingSense, q)} contactsMm={pointsMm(q)} followed={q.positionsInContact_m.indexOf(q.positionAlongLine_m)} base={show.base} tip={show.tip} moving={good.rpm !== 0} />}
    </Stage>
    <p className="gear-note">Each dot is a pair of teeth in contact. The thick line is the path of contact. {show.tip && full ? 'It ends where the two tip circles cut the line of action.' : ''}</p>
    {usable ? null : <p className="g03-previous" role="status" data-testid="g03-previous">The picture and the numbers still show the previous pair: {good.z1} and {good.z2} teeth, addendum {good.addendum} modules, {fig(good.rpm, 0)} rev/min.</p>}
    {note ? <p className="g03-cut" role="status" data-testid="g03-cut">{note} <Link className="gear-link" to="/lab/G04/intro">Go to the next topic</Link></p> : null}
    <p className="vel-observation" role="status" data-testid="g03-says">{step === 1 ? pathSentence(d, q, now, touch) : step === 2 ? countSentence(d) : moved || good.rpm === 0 ? slideSentence(good, q, slide) : 'Run the gears to see the sliding speed.'}</p>
    {step === 2 ? <><p className="g03-now" data-testid="g03-now">{nowSentence(d, q)}</p>{changed ? <p role="status" data-testid="g03-changed">Since the start of this activity: {changed.charAt(0).toLowerCase() + changed.slice(1)}</p> : null}
      {strip ? <figure className="gear-figure"><PairStrip strip={strip} atDeg={now / DEG} label={stripText(strip)} /><figcaption>Pairs in contact while the driver turns. The upright line is the present position.</figcaption></figure> : null}</> : null}
    {step === 3 && moved ? <figure className="gear-figure"><SlidePlot curve={curve} at={[1000 * q.positionAlongLine_m, q.slidingSpeed_m_s]} label={`Sliding speed against the distance of the contact point from P. It falls in a straight line to zero at P and rises again. Now ${fig(q.slidingSpeed_m_s, 3)} metres per second.`} /><figcaption>Minus means before P. Plus means after P.</figcaption></figure> : null}
    <div className="vel-controls">
      <Button tone="primary" disabled={!usable} onClick={run} data-testid="g03-run">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Run'}</Button>
      <Button disabled={!usable} onClick={() => stopAt(from)}>{typeof d.pathOfApproach_m === 'number' ? 'First contact' : 'Start at N1'}</Button><Button disabled={!usable} onClick={() => stopAt(0)}>Pitch point</Button><Button disabled={!usable} onClick={() => stopAt(to)}>{typeof d.pathOfRecess_m === 'number' ? 'Last contact' : 'Stop at N2'}</Button>
      <Button onClick={reset} data-testid="g03-reset"><RotateCcw size={16} aria-hidden="true" />Reset</Button>
    </div>
    <div className="gear-controls">
      {step === 2 ? <>{addendum}{phi}{teeth}</> : step === 3 ? speed : null}
      <NumberControl label="Turn of the driver from the pitch point" unit="degrees" text={turnText} onText={typeTurn} {...swept} error={turnError || undefined} testId="g03-turn" />
      <Choice name="g03-zoom" legend="View" options={[['close', 'Close to the teeth'], ['whole', 'Whole gears']]} value={zoom} onPick={setZoom} />
      <fieldset className="gear-options"><legend>Show</legend>{([['tip', 'Tip circles'], ['base', 'Base circles']] as const).map(([k, name]) => <label key={k} className={show[k] ? 'gear-option picked' : 'gear-option'}><input type="checkbox" checked={show[k]} onChange={() => setShow({ ...show, [k]: !show[k] })} /><span className="gear-dot" aria-hidden="true" />{name}</label>)}</fieldset>
    </div>
    {step === 1 ? <Numbers rows={pathRows(d)} label={label} /> : step === 2 ? <Numbers rows={countRows(d)} label={label} /> : moved || good.rpm === 0 ? <Numbers rows={slideRows(good, d, q)} label={label} /> : null}
    {step < 3 ? <div className="vel-controls"><Button tone="primary" onClick={() => go(step === 1 ? 2 : 3)}>{step === 1 ? 'Next: count the pairs' : 'Next: roll or slide?'}</Button></div> : <div className="actions"><Link className="gear-link" to="/lab/G03/solve">Go to the solved problems</Link></div>}
    <details className="vel-more"><summary>More</summary><div className="vel-more-body">
      <div className="gear-controls">{pick('module', 'Module (mm)', rest.moduleMm, MODULES, 'module', (v) => update(texts, { ...rest, moduleMm: +v }))}{step === 2 ? null : <>{addendum}{phi}{teeth}</>}{step === 3 ? null : speed}</div>
      <p>The shafts are at the standard distance. The teeth are rigid and exact. While the picture runs, the driver turns {TURN_RATE}° in each second, whatever its real speed is.</p>
      <p>The page follows the sides of the teeth that push. It does not show how the load is shared between two pairs. Draft content, faculty review pending.</p>
    </div></details>
  </section>;
}
