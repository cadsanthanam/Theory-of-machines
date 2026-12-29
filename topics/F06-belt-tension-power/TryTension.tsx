// F06 Experiment: the tension round a pulley, the load that makes the belt slip and the speed that carries the most power (topic SSOT 3.3
// and 4). Every tension, ratio, power and state comes from the model through view.ts; this file holds the learner's choices.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { Button } from '../../src/shared/ui/Button';
import { askedFor, clearAsked } from './labCase';
import { PowerPlot } from './PowerPlot';
import { GrooveDrawing, MARKER_STEPS, PieceDrawing, PulleyDrawing } from './Rig';
import {
  ACTIVITIES, DEG, ENTRY_TEXT, GROOVE_DEG, LOAD_STEPS_W, MARKER_STOP_DEG, SLACKENED_N, SPEED_HEADERS, V_BELT, WRAP_HEADERS, dataOf,
  degrees, explored, figureTexts, force, keptLine, labSentences, limitInput, loadHeaders, loadInput, loadRows, loadWords, marker,
  markerEntry, massLeftOutSentence, metrics, moreLines, observation, observeLines, power, presetInitialN, pulleyScene, ratio, revealed,
  settings, speedRows, speedStep, speedSteps, stageText, startLines, trim, wrapRows,
} from './view';
import type { ActivityId, Tried } from './view';
import type { F06Input } from './model';
import './lab.css';

const NEXT: Record<ActivityId, readonly [ActivityId | null, string]> = { A001: ['A002', 'Next: load the belt'], A002: ['A003', 'Next: run it faster'], A003: [null, 'Next: solved problems'] };
/** The third activity starts at the drive's own speed, the second of its steps. */
const START_SPEED = 1;

function Choice<T extends string>({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}

export function TryTension() {
  const [start] = useState(askedFor);
  useEffect(clearAsked, []);
  const [key, setKey] = useState<ActivityId>(start?.activity ?? 'A001'), [acted, setActed] = useState(start !== null), [tried, setTried] = useState<readonly Tried[]>([]);
  // The marker's angle from the slack end, the furthest it has been on this case, and what is in the exact entry box.
  const [psi, setPsi] = useState(0), [far, setFar] = useState(0), [typed, setTyped] = useState<string | null>(null), [vee, setVee] = useState(false);
  const [marked, setMarked] = useState<readonly ActivityId[]>([]);
  const [load, setLoad] = useState(() => Math.max(0, (LOAD_STEPS_W as readonly number[]).indexOf(start?.loadW ?? 0))), [setting, setSetting] = useState<0 | 1>(0);
  const [at, setAt] = useState(START_SPEED), [held, setHeld] = useState<number | null>(null);
  const [guess, setGuess] = useState<string | null>(null), [more, setMore] = useState(false);

  const activity = ACTIVITIES[key], speeds = speedSteps(), t0s = settings();
  const v = speeds[at]!, t0 = t0s[setting]!, w = LOAD_STEPS_W[load]!;
  const p: F06Input = key === 'A001' ? limitInput(vee ? V_BELT : {}) : key === 'A002' ? loadInput(t0, w) : limitInput({ beltSpeedMPerS: v });
  const tiles = acted ? metrics(p) : [];
  const fits = metrics(p).length > 1;
  const data = fits ? dataOf(p) : null;

  const note = (t: Tried) => setTried((all) => [...all, t]);
  const restart = (next: ActivityId) => {
    setKey(next); setActed(false); setTried([]); setPsi(0); setFar(0); setTyped(null); setVee(false); setLoad(0); setSetting(0); setAt(START_SPEED); setHeld(null); setGuess(null);
  };
  const scene = pulleyScene(p);
  const toPsi = (next: number) => {
    setPsi(next); setFar((was) => Math.max(was, next)); setActed(true);
    if (next >= scene.wrapRad - 1e-9) note({ reachedTightEnd: true });
  };
  /** The marker moved by the slider, the button or the drawing: the entry box goes back to showing where it is. */
  const moveTo = (next: number) => { setTyped(null); toPsi(next); };
  const type = (text: string) => {
    setTyped(text);
    const entry = markerEntry(text, p);
    if ('psiRad' in entry) toPsi(entry.psiRad);
  };
  const entry = typed === null || typed.trim() === '' ? null : markerEntry(typed, limitInput(vee ? V_BELT : {}));
  const wrongEntry = entry && 'error' in entry ? entry.error : '';
  // A new case puts the marker back at the slack end (SSOT 2.8).
  const pickBelt = (v: boolean) => { setVee(v); setPsi(0); setFar(0); setTyped(null); setActed(true); };
  const toLoad = (i: number) => { setLoad(i); setActed(true); note({ initialTensionN: t0, loadPowerW: LOAD_STEPS_W[i]! }); };
  const toSetting = (i: 0 | 1) => { setSetting(i); setActed(true); note({ initialTensionN: t0s[i]!, loadPowerW: w }); };
  const powerAt = (i: number): number => { const q = limitInput({ beltSpeedMPerS: speeds[i]! }); return metrics(q).length > 1 ? dataOf(q).powerW! : 0; };
  const toSpeed = (i: number) => {
    setAt(i); setActed(true); note({ speedMPerS: speeds[i]! });
    if (held !== null) setHeld(Math.max(held, powerAt(i)));
  };
  /** The hold mark takes the greatest power of the speeds tried so far, the starting one among them. */
  const hold = () => {
    const found = [START_SPEED, at, ...tried.flatMap((t) => (t.speedMPerS === undefined ? [] : [speeds.indexOf(t.speedMPerS)]))].map(powerAt);
    setHeld(Math.max(...found)); setActed(true); note({ held: true });
  };

  // What answers the guess waits for the guess, or for the learner to have done what it is about. The guess stays optional.
  const show = revealed(key, guess !== null, tried);
  const sentences = acted ? labSentences(key, p, show) : [];
  const says = show ? observation(key, tried) : '';
  const [nextKey, nextText] = NEXT[key];
  // An activity is explored once what was tried shows its finding (SSOT 3.3): one mark on its button, which stays while the lab is open.
  const found = explored(key, tried);
  useEffect(() => { if (found) setMarked((all) => (all.includes(key) ? all : [...all, key])); }, [found, key]);
  const isMarked = (k: ActivityId) => marked.includes(k) || (k === key && found);
  // Until the guess or the whole move, the belt round the wrap is as thick as its tension only where the marker has been: the whole of
  // it would answer the first activity's guess.
  const thickToRad = key === 'A001' && !show ? far : undefined;
  const tensionHere = key === 'A001' && acted ? marker(psi, p) : null;
  /** The speeds tried, the starting one among them once the speed has been changed or the mark set. */
  const triedSpeeds = acted ? [speeds[START_SPEED]!, v, ...tried.flatMap((t) => (t.speedMPerS === undefined ? [] : [t.speedMPerS]))] : [];
  const plainArc = key === 'A002' && acted && scene.arc[0]!.thickness === null && scene.spans[0].thickness !== null;
  const ratioBar = acted && data?.grippingRatio !== undefined ? data : null;

  return <section className="try-velocity f06-try" data-testid="f06-experiment" aria-label="A loaded belt on its pulley" data-activity={key}>
    <nav className="f06-steps" aria-label="Activities">{Object.values(ACTIVITIES).map((a, i) => <Button key={a.id} tone={a.id === key ? 'primary' : 'secondary'} aria-current={a.id === key ? 'step' : undefined} onClick={() => { if (a.id !== key) restart(a.id); }}>{i + 1}. {a.title}{isMarked(a.id) ? <><span aria-hidden="true"> ✓</span><span className="sr-only"> (explored)</span></> : null}</Button>)}</nav>
    <p className="vel-instruction" data-testid="f06-instruction">{activity.instruction}</p>
    {key === 'A003' ? <p className="f06-opens" data-testid="f06-start">{startLines(key, show)[0]}</p> : null}
    <div className="gear-controls"><Choice name={'f06-guess-' + key} legend={`My guess: ${activity.guess.question}`} options={activity.guess.options.map((o) => [o, o] as const)} value={guess} onPick={setGuess} /></div>

    <div className="f06-stage">
      <div>
        <PulleyDrawing testId="f06-pulley" p={p} label={acted ? stageText(p) : ENTRY_TEXT} values={acted} markerRad={key === 'A001' ? psi : null} onMarker={key === 'A001' ? moveTo : undefined} thickToRad={thickToRad} />
        {thickToRad !== undefined ? <p className="f06-under" data-testid="f06-unthick">The belt round the pulley is drawn with its thickness as you move the marker along it, or after your guess.</p> : null}
        {key === 'A002' && acted && scene.needed ? <p className="f06-under">The shaded part is the wrap the load needs.</p> : null}
        {plainArc ? <p className="f06-under">The dashed arc has no thickness: the tension round the wrap is given only at the point of slipping.</p> : null}
      </div>
      <div>
        {tiles.length > 0 ? <dl className="f06-tiles" data-testid="f06-tiles">
          {tensionHere ? <div><dt>At the marker</dt><dd>{tensionHere.label}</dd></div> : null}
          {tiles.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
        </dl> : null}
        {ratioBar ? <ul className="f06-bars" aria-label="Gripping ratio against the limit" data-testid="f06-bars">{([[ratioBar.slipState === 'slipping' ? 'Gripping ratio needed' : 'Gripping ratio', ratioBar.grippingRatio!], ['Most this wrap holds', ratioBar.limitingRatio]] as const).map(([name, value]) => <li key={name}>
          <span>{name}</span><span className="f06-track"><span className="f06-bar" style={{ width: `${(100 * value) / Math.max(ratioBar.grippingRatio!, ratioBar.limitingRatio)}%` }} /></span><span>{ratio(value)}</span></li>)}</ul> : null}
        {key === 'A003' ? <PowerPlot testId="f06-plot" speedMPerS={v} heldW={held} only={show ? undefined : triedSpeeds} /> : null}
      </div>
    </div>

    <div className="gear-controls">
      {key === 'A001' ? <label className="f06-range"><span>Marker: <span data-testid="f06-value">{tensionHere ? tensionHere.label : 'at the slack end'}</span></span>
        <input type="range" min={0} max={MARKER_STEPS} step={1} value={Math.round((psi / scene.wrapRad) * MARKER_STEPS)} aria-valuetext={tensionHere?.label ?? 'at the slack end'} onChange={(e) => moveTo(scene.arc[Number(e.target.value)]!.psiRad)} data-testid="f06-slider" />
        <span className="f06-ends" aria-hidden="true"><span>slack end</span><span>tight end</span></span></label> : null}
      {key === 'A002' ? <>
        <label className="f06-range"><span>Load: <span data-testid="f06-value">{loadWords(w)} kW</span></span>
          <input type="range" min={0} max={LOAD_STEPS_W.length - 1} step={1} value={load} aria-valuetext={`${loadWords(w)} kW`} onChange={(e) => toLoad(Number(e.target.value))} data-testid="f06-slider" /></label>
        <Choice name="f06-setting" legend="Initial tension" options={[['0', `${force(presetInitialN())} N`], ['1', `${SLACKENED_N} N`]]} value={String(setting) as '0' | '1'} onPick={(i) => toSetting(i === '1' ? 1 : 0)} />
      </> : null}
      {key === 'A003' ? <label className="f06-range"><span>Belt speed: <span data-testid="f06-value">{speedStep(v)} m/s</span></span>
        <input type="range" min={0} max={speeds.length - 1} step={1} value={at} aria-valuetext={`${speedStep(v)} m/s`} onChange={(e) => toSpeed(Number(e.target.value))} data-testid="f06-slider" /></label> : null}
    </div>

    <div data-testid="f06-state" role="status">{sentences.map((s) => <p key={s} className="vel-state">{s}</p>)}</div>
    <p className="vel-observation" role="status" data-testid="f06-says">{says}</p>

    <div className="vel-controls">
      {key === 'A001' ? <Button onClick={() => moveTo(MARKER_STOP_DEG * DEG)} data-testid="f06-stop">Put the marker at {MARKER_STOP_DEG}°</Button> : null}
      {key === 'A003' ? <Button tone="primary" onClick={hold} aria-pressed={held !== null} data-testid="f06-hold">Set the hold mark</Button> : null}
      <Button onClick={() => restart(key)} data-testid="f06-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      {nextKey ? <Button className="vel-next" onClick={() => restart(nextKey)} data-testid="f06-next">{nextText}</Button> : <Link className="gear-link vel-next" to="/lab/F06/solve" data-testid="f06-next">{nextText}</Link>}
    </div>

    <details className="vel-more" onToggle={(e) => setMore(e.currentTarget.open)}><summary>More</summary>{more ? <div className="vel-more-body">
      <p className="f06-head">What to do</p>
      <ol>{activity.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      {key === 'A001' ? <div className="f06-exact">
        <label htmlFor="f06-exact">Type the marker’s angle from the slack end (0 to {degrees(scene.wrapRad)}°)</label>
        <input id="f06-exact" type="text" inputMode="decimal" autoComplete="off" spellCheck={false} value={typed ?? trim(degrees(psi))} aria-invalid={wrongEntry ? true : undefined}
          aria-describedby={wrongEntry ? 'f06-exact-e' : undefined} onChange={(e) => type(e.target.value)} onBlur={() => { if (!wrongEntry) setTyped(null); }} data-testid="f06-exact" />
        {wrongEntry ? <p id="f06-exact-e" role="alert" data-testid="f06-exact-error">{wrongEntry}</p> : null}
      </div> : null}
      {show ? <>
        <p className="f06-head">What to observe</p>
        <ul data-testid="f06-observe">{observeLines(key).map((s) => <li key={s}>{s}</li>)}</ul>
        <p className="f06-head">The numbers behind it</p>
        <ul data-testid="f06-more">{moreLines(key).map((s) => <li key={s}>{s}</li>)}{key === 'A001' ? <li>{massLeftOutSentence(limitInput(vee ? V_BELT : {}))}</li> : null}</ul>
      </> : <p className="gear-note" data-testid="f06-waiting">What to observe, the numbers and the table appear after you make your guess, or after you have carried out the steps above.</p>}
      {key === 'A001' ? <>
        <div className="gear-controls"><Choice name="f06-section" legend="The belt" options={[['flat', 'Flat belt'], ['v', `V-belt, ${GROOVE_DEG}° groove`]]} value={vee ? 'v' : 'flat'} onPick={(k) => pickBelt(k === 'v')} /></div>
        {show ? <PlotTable testId="f06-table" caption="Tension round the wrap of the flat belt" columns={WRAP_HEADERS} rows={wrapRows()} /> : null}
        <div className="f06-two"><figure className="gear-figure"><PieceDrawing label={figureTexts().piece!.alt} /><figcaption>{figureTexts().piece!.alt}</figcaption></figure>
          <figure className="gear-figure"><GrooveDrawing label={figureTexts().vee!.alt} /><figcaption>{figureTexts().vee!.alt}</figcaption></figure></div>
      </> : null}
      {key === 'A002' && show ? <PlotTable testId="f06-table" caption="The tensions as the load rises, at both settings of the initial tension (approximate)" columns={loadHeaders()} rows={loadRows()} /> : null}
      {key === 'A003' && show ? <PlotTable testId="f06-table" caption="Power at each speed step" columns={SPEED_HEADERS} rows={speedRows()} /> : null}
      {key !== 'A003' ? <>
        <p className="f06-head">Where this starts</p>
        <ul data-testid="f06-start">{startLines(key, show).map((s) => <li key={s}>{s}</li>)}</ul>
      </> : null}
      {keptLine(key) ? <p className="gear-note" data-testid="f06-kept">{keptLine(key)}</p> : null}
      {key === 'A003' && held !== null ? <p className="gear-note">The greatest power found so far is {power(held)}.</p> : null}
    </div> : null}</details>
  </section>;
}
