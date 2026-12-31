// F05 Experiment: a flat belt on two pulleys, open or crossed, measured and moved (topic SSOT 3.3 and 4).
// Every wrap, length, speed and position comes from the model through view.ts; this file holds the learner's choices and shows the sentences.
import { useEffect, useMemo, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { askedFor, clearAsked } from './labCase';
import type { Drive, F05Input } from './model';
import { DriveDrawing, PIECE_COLOURS, Strip } from './Rig';
import {
  ACTIVITIES, CENTRE_STEPS_MM, CROSSED_CLOSE_MM, DEG, DRIVE_STAGE, ENTRY_TEXT, FIT_LENGTH_M, PLAY_SCREEN_S, PRESET, SLOWED_DOWN, STEP_HEADERS, UNROLL_SCREEN_S,
  WAITING_LINES, explored, revealed,
  dataOf, fig, fitInput, joints, markAt, metres, metrics, mmFine, moreLines, observation, observeLines, playDistance, positionError, rigLines, shortFormulaSentence,
  stageText, stateSentences, stepInput, stepRows, unrolled,
} from './view';
import type { ActivityId, Tried } from './view';
import './lab.css';

const NEXT: Record<ActivityId, readonly [ActivityId | null, string]> = { A001: ['A002', 'Next: measure the belt'], A002: ['A003', 'Next: move the shafts closer'], A003: [null, 'Next: solved problems'] };
type Extra = 'crossed' | 'fit' | null;

function Choice<T extends string>({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}

const lessMotion = (): boolean => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const degrees = (rad: number): string => fig(Math.abs(rad) / DEG, 0);
/** A typed number: a comma or a true minus sign is read as the learner meant it. Not a number (NaN) when it is not one. */
const typedNumber = (text: string): number => (text.trim() === '' ? Number.NaN : Number(text.trim().replace(/\u2212/g, '-').replace(',', '.')));
const ORDER = Object.keys(ACTIVITIES) as readonly ActivityId[];

export function TryBelt() {
  const [start] = useState(askedFor);
  useEffect(clearAsked, []);
  const [key, setKey] = useState<ActivityId>('A001'), [drive, setDrive] = useState<Drive>(start ?? 'open'), [step, setStep] = useState(0), [extra, setExtra] = useState<Extra>(null);
  const [acted, setActed] = useState(start !== null), [screenS, setScreen] = useState(0), [playing, setPlaying] = useState(false), [joint, setJoint] = useState(-1);
  const [progress, setProgress] = useState(0), [unrolling, setUnrolling] = useState(false), [tried, setTried] = useState<readonly Tried[]>(start === 'crossed' ? [{ shown: start }] : []);
  const [guess, setGuess] = useState<string | null>(null), [more, setMore] = useState(false), [dragging, setDragging] = useState(false);
  const [typed, setTyped] = useState<string | null>(null), [marked, setMarked] = useState<readonly ActivityId[]>([]);
  const reduced = useMemo(lessMotion, []);

  const activity = ACTIVITIES[key];
  const cMm = CENTRE_STEPS_MM[step]!;
  const p: F05Input = useMemo(() => (key === 'A001' ? stepInput(PRESET.cMm, drive) : key === 'A002' ? stepInput(PRESET.cMm)
    : extra === 'fit' ? fitInput() : extra === 'crossed' ? stepInput(CROSSED_CLOSE_MM, 'crossed') : stepInput(cMm)), [key, drive, extra, cMm]);
  const tiles = useMemo(() => metrics(p), [p]), fits = tiles.length > 0;
  const length = useMemo(() => (fits ? dataOf(p).beltLengthM : 0), [p, fits]);
  const along = fits ? playDistance(p, screenS) : 0, loops = Math.floor(screenS / PLAY_SCREEN_S);
  const done = key === 'A002' && progress >= 1;

  usePlayClock(playing, (seconds) => setScreen((t) => t + seconds));
  usePlayClock(unrolling, (seconds) => setProgress((x) => Math.min(1, x + seconds / UNROLL_SCREEN_S)));
  const note = (t: Tried) => setTried((all) => [...all, t]);
  useEffect(() => { if (unrolling && progress >= 1) { setUnrolling(false); note({ unrolled: true }); } }, [unrolling, progress]);

  const rest = () => { setPlaying(false); setScreen(0); setJoint(-1); setTyped(null); };
  const restart = (next: ActivityId) => {
    rest(); setKey(next); setDrive('open'); setStep(0); setExtra(null); setActed(false); setUnrolling(false); setProgress(0); setTried(next === 'A003' ? [{ centreMm: CENTRE_STEPS_MM[0] }] : []); setGuess(null);
  };
  const pickDrive = (next: Drive) => { rest(); setDrive(next); setActed(true); note({ shown: next }); };
  const goTo = (next: number) => {
    const i = Math.min(CENTRE_STEPS_MM.length - 1, Math.max(0, next));
    rest(); setStep(i); setExtra(null); setActed(true); note({ centreMm: CENTRE_STEPS_MM[i]! });
  };
  // A case shown from More is not a shaft distance the learner stepped to, so it is not counted as one.
  const showExtra = (next: Extra) => { rest(); setExtra(next); setActed(true); };
  const play = () => {
    setTyped(null);
    setActed(true);
    if (!playing) note({ played: drive });
    if (!reduced) { setPlaying(!playing); return; }
    // With motion reduced the mark steps to the four joints of the belt in turn.
    const marks = joints(p), next = (joint + 1) % marks.length, rounds = next === 0 && joint >= 0 ? loops : Math.floor(screenS / PLAY_SCREEN_S);
    setJoint(next); setScreen((rounds + marks[next]! / length) * PLAY_SCREEN_S);
  };
  const unroll = () => {
    setActed(true);
    if (reduced) { setProgress(1); note({ unrolled: true }); return; }
    setProgress(0); setUnrolling(true);
  };
  const scrub = (l: number) => { setPlaying(false); setActed(true); setScreen((loops + Math.min(l, length * 0.999999) / length) * PLAY_SCREEN_S); };
  // Exact entry of the same distance. A wrong entry stays in the box with the model's sentence, and the mark stays where it was.
  const wrong = typed !== null && typed.trim() !== '' && fits ? positionError(p, typedNumber(typed)) : '';
  const type = (text: string) => {
    setTyped(text); setPlaying(false);
    const l = typedNumber(text);
    if (fits && !positionError(p, l)) scrub(Math.max(0, l));
  };

  // An activity is explored once what was tried shows its finding (SSOT 3.3): one mark on its button, which stays while the lab is open.
  const found = explored(key, tried);
  useEffect(() => { if (found) setMarked((all) => (all.includes(key) ? all : [...all, key])); }, [found, key]);
  const isMarked = (k: ActivityId) => marked.includes(k) || (k === key && found);

  // The third activity: the large pulley is dragged along the line of centres to the nearest of the steps.
  const nearest = (e: PointerEvent<SVGSVGElement>) => {
    // The drawing's units fill its content box; the box the browser reports takes in the border as well.
    const box = e.currentTarget.getBoundingClientRect(), css = getComputedStyle(e.currentTarget);
    const [before, after] = [[css.borderLeftWidth, css.paddingLeft], [css.borderRightWidth, css.paddingRight]].map(([border, padding]) => (parseFloat(border!) || 0) + (parseFloat(padding!) || 0));
    const inside = box.width - before! - after!, x = ((e.clientX - box.left - before!) * DRIVE_STAGE.width) / (inside > 0 ? inside : DRIVE_STAGE.width);
    const c = (x - DRIVE_STAGE.originX) / DRIVE_STAGE.unitsPerMm;
    const i = CENTRE_STEPS_MM.reduce((best, v, k) => (Math.abs(v - c) < Math.abs(CENTRE_STEPS_MM[best]! - c) ? k : best), 0);
    if (i !== step || extra) goTo(i);
  };
  const pointer = key === 'A003' ? {
    // The default is prevented so that a drag does not start a text selection, which would swallow the next drag.
    onPointerDown: (e: PointerEvent<SVGSVGElement>) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); setDragging(true); nearest(e); },
    onPointerMove: (e: PointerEvent<SVGSVGElement>) => { if (dragging) nearest(e); },
    onPointerUp: () => setDragging(false),
    onPointerCancel: () => setDragging(false),
  } : undefined;
  const stepKeys = (e: KeyboardEvent<HTMLInputElement>) => {
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (by !== undefined) { e.preventDefault(); goTo(step + by); }
  };

  const sentences = acted && (key !== 'A002' || done) ? stateSentences(p) : [];
  const says = observation(key, tried);
  // What under More answers the guess waits for the guess, or for the learner to have done what it is about. The guess stays optional.
  const show = revealed(key, guess !== null, tried);
  const [nextKey, nextText] = NEXT[key];
  // The shaft distance on the stage. While a case from More is shown the slider is off: it holds only the steps.
  const apart = extra === 'fit' ? `${mmFine(dataOf(p).centreDistanceM)} mm` : `${extra === 'crossed' ? CROSSED_CLOSE_MM : cMm} mm`;
  const turned = reduced && key === 'A001' && joint >= 0 && fits
    ? (() => { const now = markAt(p, along), round = markAt(p, length); return `The motor pulley has turned ${degrees(now.driverTurnRad + loops * round.driverTurnRad)}° and the machine pulley ${degrees(now.drivenTurnRad + loops * round.drivenTurnRad)}°.`; })() : '';
  const label = acted ? stageText(p) : ENTRY_TEXT;

  return <section className="try-velocity f05-try" data-testid="f05-experiment" aria-label="A flat belt on two pulleys" data-activity={key} data-drive={p.drive} data-along={along.toFixed(3)}>
    <nav className="f05-steps" aria-label="Activities">{ORDER.map((k, i) => <Button key={k} tone={k === key ? 'primary' : 'secondary'} aria-current={k === key ? 'step' : undefined} onClick={() => { if (k !== key) restart(k); }}>{i + 1}. {ACTIVITIES[k].title}{isMarked(k) ? <><span aria-hidden="true">✓</span><span className="sr-only"> (explored)</span></> : null}</Button>)}</nav>
    <p className="vel-instruction" data-testid="f05-instruction">{activity.instruction}</p>
    <div className="gear-controls"><Choice name={'f05-guess-' + key} legend={`My guess: ${activity.guess.question}`} options={activity.guess.options.map((o) => [o, o] as const)} value={guess} onPick={setGuess} /></div>

    <div className="f05-stage">
      <div>
        <DriveDrawing testId="f05-drive" p={p} label={label} pointer={pointer} className={key === 'A003' ? 'f05-grab' : ''} values={acted} speed={acted && key !== 'A002'} senses={acted && key !== 'A002'} numbers={acted && key !== 'A002'}
          mark={key === 'A001' && acted ? { lSI: along, loops } : null} joints={key === 'A001' && acted} pieces={key === 'A002' && progress > 0 ? progress * length : null} />
        {key === 'A002' ? <Strip testId="f05-strip" p={p} lSI={progress * length} label={done ? `The belt laid straight against a ruler: ${unrolled(p).pieces.map((x) => `${x.name} ${x.label}`).join(', ')}; ${mmFine(length)} mm in all.` : 'A ruler for the belt.'} /> : null}
        {acted && fits && key !== 'A002' ? <p className="f05-turns" data-testid="f05-turns">{p.driverSpeedRadPerS > 0 ? 'Motor pulley: anticlockwise.' : 'Motor pulley: clockwise.'} Machine pulley: {dataOf(p).drivenSpeedRadPerS > 0 ? 'anticlockwise' : 'clockwise'}. The arrows on the rims show the speed of a thin belt.</p> : null}
      </div>
      <div>
        {key === 'A002' ? (done ? <ol className="f05-parts" data-testid="f05-parts">{unrolled(p).pieces.map((piece, i) => <li key={piece.number}><span className="f05-swatch" style={{ background: PIECE_COLOURS[i] }} aria-hidden="true" />{piece.name}: {piece.label}</li>)}<li className="f05-total"><strong>Belt length: {unrolled(p).totalLabel}, that is {metres(length)} m</strong></li></ol> : null)
          : acted && fits ? <dl className="f05-tiles" data-testid="f05-tiles">{tiles.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl> : null}
      </div>
    </div>

    <div className="gear-controls">
      {key === 'A001' ? <Choice name="f05-drive-kind" legend="The belt" options={[['open', 'Open'], ['crossed', 'Crossed']]} value={drive} onPick={pickDrive} /> : null}
      {key === 'A003' ? <label className="f05-range"><span>Shaft distance: <span data-testid="f05-distance">{apart}</span></span>
        <input type="range" min={0} max={CENTRE_STEPS_MM.length - 1} step={1} value={step} disabled={extra !== null} aria-valuetext={`${apart} apart`} onKeyDown={stepKeys} onChange={(e) => goTo(Number(e.target.value))} data-testid="f05-slider" />
        <span className="f05-ends" aria-hidden="true"><span>{CENTRE_STEPS_MM[0]} mm</span><span>{CENTRE_STEPS_MM[CENTRE_STEPS_MM.length - 1]} mm</span></span></label> : null}
    </div>

    <div data-testid="f05-state" role="status">{sentences.map((s) => <p key={s} className="vel-state">{s}</p>)}</div>
    {turned ? <p className="vel-note" role="status" data-testid="f05-turned">{turned}</p> : null}
    <p className="vel-observation" role="status" data-testid="f05-says">{says}</p>

    <div className="vel-controls">
      {key === 'A001' ? <Button tone="primary" onClick={play} disabled={!fits} data-testid="f05-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button> : null}
      {key === 'A002' ? <Button tone="primary" onClick={unroll} data-testid="f05-unroll">Unroll</Button> : null}
      <Button onClick={() => restart(key)} data-testid="f05-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      {playing || unrolling ? <span className="vel-badge">{SLOWED_DOWN}</span> : null}
      {nextKey ? <Button className="vel-next" onClick={() => restart(nextKey)} data-testid="f05-next">{nextText}</Button> : <Link className="gear-link vel-next" to="/lab/F05/solve" data-testid="f05-next">{nextText}</Link>}
    </div>

    <details className="vel-more" onToggle={(e) => setMore(e.currentTarget.open)}><summary>More</summary>{more ? <div className="vel-more-body">
      <p className="f05-head">What to do</p>
      <ol>{activity.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      {show ? null : <p className="gear-note" data-testid="f05-waiting">{WAITING_LINES[key]}</p>}
      {key === 'A003' ? <>
        {show ? <PlotTable testId="f05-table" caption="The open belt at each shaft distance" columns={STEP_HEADERS} rows={stepRows()} /> : null}
        <div className="f05-extras">
          <Button aria-pressed={extra === 'crossed'} onClick={() => showExtra(extra === 'crossed' ? null : 'crossed')} data-testid="f05-crossed">Crossed belt at {CROSSED_CLOSE_MM} mm</Button>
          <Button aria-pressed={extra === 'fit'} onClick={() => showExtra(extra === 'fit' ? null : 'fit')} data-testid="f05-fit">Fit a {metres(FIT_LENGTH_M)} m belt</Button>
        </div>
      </> : null}
      {show ? <>
        <p className="f05-head">What to observe</p>
        <ul data-testid="f05-observe">{observeLines(key).map((s) => <li key={s}>{s}</li>)}</ul>
        <p className="f05-head">The numbers behind it</p>
        <ul data-testid="f05-more">{moreLines(key).map((s) => <li key={s}>{s}</li>)}</ul>
        {key !== 'A002' && fits ? <>
          <p className="f05-head">For the belt on the drawing</p>
          <p className="f05-short" data-testid="f05-short">{shortFormulaSentence(p)}</p>
        </> : null}
      </> : null}
      {key === 'A001' ? <>
        <label className="f05-range"><span>Distance along the belt: {metres(along)} m</span>
          <input type="range" min={0} max={length} step={length / 100} value={along} aria-valuetext={`${metres(along)} m`} onChange={(e) => { setTyped(null); scrub(Number(e.target.value)); }} data-testid="f05-scrub" /></label>
        <div className="f05-exact">
          <label htmlFor="f05-exact">Type a distance along the belt (m)</label>
          <input id="f05-exact" type="text" inputMode="decimal" autoComplete="off" spellCheck={false} value={typed ?? metres(along)} aria-invalid={wrong ? true : undefined}
            aria-describedby={wrong ? 'f05-exact-e' : undefined} onChange={(e) => type(e.target.value)} onBlur={() => { if (!wrong) setTyped(null); }} data-testid="f05-exact" />
          {wrong ? <p id="f05-exact-e" role="alert" data-testid="f05-exact-error">{wrong}</p> : null}
        </div>
        {show ? <div className="f05-two" data-testid="f05-two">{(['open', 'crossed'] as const).map((d) => <figure key={d} className="gear-figure">
          <DriveDrawing p={stepInput(PRESET.cMm, d)} label={stageText(stepInput(PRESET.cMm, d))} values names={false} />
          <figcaption>{d === 'open' ? 'Open belt' : 'Crossed belt: only the belt changes'}</figcaption></figure>)}</div> : null}
      </> : null}
      <p className="f05-head">Kept the same</p>
      <ul>{rigLines(key).map((s) => <li key={s}>{s}</li>)}</ul>
    </div> : null}</details>
  </section>;
}
