// C04 Experiment: a roller on a swinging arm, the cam that moves it and the pressure angle in both directions of turning (topic SSOT 3.3
// and 4). Every curve, position and angle comes from model.ts through view.ts; this file holds the choices and shows the sentences.
import { useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { LAWS } from '../C02-follower-motion-laws/model';
import type { LawKey } from '../C02-follower-motion-laws/model';
import { Construct } from './Construct';
import { CamDrawing, CamStage, frame, Key } from './Rig';
import { cardName, LAB_CASES, labStart, RETURNS } from './content';
import type { LabId } from './content';
import {
  ACTIVITIES, bottomDeg, directionSentence, directionText, done, drawingText, dwellSentence, mm, pitchSentence, plain, pointAt, pressureCurve, pressureRange,
  RATE_HEADERS, rateRows, ratesSentence, read, refusalOf, reversed, segments, slowedText, snapped, solutionOf, SPEEDS, START, STATIONS, stepTo, swingCurve, swingSentence, tableRows, textsOf, tiles, turnsBack, valueRows, verdictSentence, wrapDeg,
} from './view';
import type { ActivityKey, Reading, Settings, Texts } from './view';
import './lab.css';

const NEXT: Record<ActivityKey, readonly [ActivityKey | null, string]> = { watch: ['carry', 'Next: carry the pivot round'], carry: ['reverse', 'Next: which way to turn'], reverse: [null, 'Next: solved problems'] };
const LAW_LABEL: Record<LawKey, string> = { 'uniform-velocity': 'Uniform velocity', 'simple-harmonic': 'Simple harmonic', 'uniform-acceleration': 'Uniform acceleration and retardation', cycloidal: 'Cycloidal', 'polynomial-345': '3-4-5 polynomial' };
const FIELDS: readonly (readonly [keyof Texts, string])[] = [['swing', 'Swing (degrees)'], ['pivot', 'Pivot from the cam centre (mm)'], ['arm', 'Arm length (mm)'], ['base', 'Base circle radius (mm)'], ['roller', 'Roller radius (mm)'], ['rise', 'Angle of the rise (degrees)'], ['top', 'Wait at the top (degrees)'], ['back', 'Angle of the return (degrees)']];
/** Rollers that keep the prime circle at 40 mm, tried with a short return. */
const rollerCase = (rollerMm: number): Settings => ({ ...START, returnDeg: 30, rollerMm, baseMm: 40 - rollerMm });
// The middle choice is the roller that just comes to a sharp point: the tightest radius of this pitch curve, as the model finds it.
const rollers = () => [8, mm(solutionOf(rollerCase(10)).data.leastPitchCurveRadius.radius), 10] as const;
/** The text of the fields, with a roller and base circle that are not whole millimetres shown to two decimals. */
const shownTexts = (s: Settings): Texts => ({ ...textsOf(s), roller: plain(s.rollerMm), base: plain(s.baseMm) });
const activityOf = (key: ActivityKey) => ACTIVITIES.find((a) => a.key === key)!;

function Choice<T extends string>({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}

/** The Experiment: its three activities, or the cam of one written problem when the address names it (?case=). */
export function TrySwing() {
  const [search] = useSearchParams(), asked = search.get('case');
  const labCase = LAB_CASES.find((c) => c === asked) ?? null;
  return <Stage key={labCase ?? 'activities'} labCase={labCase} unopened={asked !== null && labCase === null} />;
}

function Stage({ labCase, unopened }: { labCase: LabId | null; unopened: boolean }) {
  const [first] = useState<Settings>(() => (labCase ? labStart(labCase) : START));
  const [key, setKey] = useState<ActivityKey>('watch'), [s, setS] = useState<Settings>(first), [theta, setTheta] = useState(0), [playing, setPlaying] = useState(false);
  // The directions in which the cam has been turned through both strokes, and where the turning in this direction began.
  const [directions, setDirections] = useState<ReadonlySet<Settings['direction']>>(new Set()), [since, setSince] = useState(0), [explored, setExplored] = useState<ReadonlySet<ActivityKey>>(new Set());
  const [held, setHeld] = useState(false), [visited, setVisited] = useState<ReadonlySet<number>>(new Set()), [shown, setShown] = useState(false);
  const [turned, setTurned] = useState(0), [reverses, setReverses] = useState(0), [guess, setGuess] = useState<string | null>(null);
  // The activity on the screen; none while a problem's cam is shown, which has the parts of all three.
  const doing = labCase ? null : key;
  const [texts, setTexts] = useState<Texts>(shownTexts(first)), [bad, setBad] = useState<Reading | null>(null), [angle, setAngle] = useState<string | null>(null), [more, setMore] = useState(false);
  const drag = useRef<number | null>(null);

  const activity = activityOf(key), box = useMemo(() => frame(s), [s]);
  const swing = useMemo(() => swingCurve(s), [s]);
  // The two directions side by side answer the guess: they are drawn after a guess, or once the activity's own action is done.
  const compared = done.reverse(directions), strokes = s.riseDeg + s.topDeg + s.returnDeg;
  const pressureHeld = doing === 'reverse' && guess === null && !compared;
  const plotted = (doing === 'reverse' && !pressureHeld) || labCase !== null;
  const pressure = useMemo(() => (more && plotted ? ([pressureCurve(s), pressureCurve(reversed(s))] as const) : null), [more, plotted, s]);
  if (doing === 'reverse' && turned - since >= strokes - 0.5 && !directions.has(s.direction)) setDirections(new Set([...directions, s.direction]));
  // An activity whose action has been done is marked as explored, and stays marked while the page is open.
  const [visitedAll, turnedAll] = [doing === 'carry' && done.carry(visited), doing === 'watch' && done.watch(turned)];
  if ((visitedAll || turnedAll || (doing === 'reverse' && compared)) && !explored.has(key)) setExplored(new Set([...explored, key]));
  const table = useMemo(() => (more ? tableRows(s) : []), [more, s]);

  const hold = () => { setPlaying(false); setAngle(null); };
  const move = (by: number) => { const next = stepTo(s, theta, by); setTheta(next); setTurned((n) => n + Math.min(wrapDeg(next - theta), wrapDeg(theta - next))); };
  usePlayClock(playing, (seconds) => move((seconds * 360) / SPEEDS.turnSeconds));
  const step = (by: number) => { hold(); move(by); };
  const apply = (next: Settings) => { setS(next); setTexts(shownTexts(next)); setBad(null); };
  const start = (nextKey: ActivityKey) => {
    hold(); setKey(nextKey); apply(first); setTheta(0); setHeld(false); setVisited(new Set()); setShown(false); setTurned(0); setReverses(0); setGuess(null); setDirections(new Set()); setSince(0);
  };
  const toStation = (deg: number) => { setTheta(deg); setVisited(new Set([...visited, deg])); };
  const toggleHeld = () => { hold(); if (held) { setHeld(false); return; } setHeld(true); toStation(0); };
  const station = (Math.round(theta / 30) * 30) % 360;
  const commit = (nextTexts: Texts, choices: Pick<Settings, 'riseLaw' | 'returnLaw' | 'rpm' | 'direction'>) => {
    const r = read(nextTexts, choices);
    if (!r.settings) { setBad(r); return; }
    hold(); setHeld(false); setVisited(new Set()); setDirections(new Set()); setSince(turned); apply(r.settings);
  };
  /** A return angle picked in activity 3 is used only if the follower still makes a cam. */
  const pickReturn = (returnDeg: number) => {
    const next = { ...s, returnDeg }, why = refusalOf(next);
    if (why) { setBad({ settings: null, errors: {}, message: why }); return; }
    setDirections(new Set()); setSince(turned); apply(next);
  };
  const scrub = (text: string) => {
    setAngle(text); setPlaying(false);
    const v = Number(text.trim().replace('−', '-'));
    if (text.trim() !== '' && Number.isFinite(v) && v >= 0 && v <= 360) { setHeld(false); setTheta(v); }
  };

  // The hand on the cam: the cam angle follows the angle the pointer sweeps about the cam centre, in the cam's direction of turning.
  const sweepOf = (e: PointerEvent<SVGSVGElement>) => {
    // The drawing's own screen matrix allows for its border, so O is taken where it is drawn.
    const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(e.currentTarget.getScreenCTM()!.inverse());
    return (Math.atan2(-at.y, at.x) * 180) / Math.PI;
  };
  const pointer = {
    onPointerDown: (e: PointerEvent<SVGSVGElement>) => { if (held) return; e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); hold(); drag.current = sweepOf(e); },
    onPointerMove: (e: PointerEvent<SVGSVGElement>) => {
      if (drag.current === null) return;
      const at = sweepOf(e), by = (wrapDeg(at - drag.current + 180) - 180) * (s.direction === 'clockwise' ? -1 : 1);
      drag.current = at; setTheta((t) => wrapDeg(t + by)); setTurned((n) => n + Math.abs(by));
    },
    onPointerUp: () => { if (drag.current !== null) setTheta((t) => snapped(s, t)); drag.current = null; },
    onPointerCancel: () => { drag.current = null; },
  };
  const rangeKeys = (e: KeyboardEvent<HTMLInputElement>) => {
    const by = { ArrowRight: SPEEDS.arrowDeg, ArrowUp: SPEEDS.arrowDeg, ArrowLeft: -SPEEDS.arrowDeg, ArrowDown: -SPEEDS.arrowDeg, PageUp: SPEEDS.pageDeg, PageDown: -SPEEDS.pageDeg }[e.key];
    if (by !== undefined) { e.preventDefault(); step(by); }
  };
  const space = (e: KeyboardEvent) => { if (e.key === ' ' && (e.target as HTMLInputElement).type === 'range') { e.preventDefault(); hold(); setPlaying(!playing); } };

  const says = doing === null ? [swingSentence(s), reverses > 0 ? directionSentence(s) : ''].filter(Boolean).join(' ') : doing === 'watch' ? (done.watch(turned) ? swingSentence(s) : '')
    : doing === 'carry' ? (done.carry(visited) ? pitchSentence(s) : '')
      : compared ? directionSentence(s) : '';
  const state = doing === 'reverse' || labCase ? dwellSentence(s, theta) : '';
  const degrees = tiles(s, theta)[0]![1], part = segments(s).find((x) => theta >= x.from && theta < x.to) ?? segments(s)[0]!;
  const verdict = verdictSentence(s);
  const [nextKey, nextText] = NEXT[key];
  const angleText = plain(theta, 1) + '°';
  const range = pressureRange(s), now = pointAt(s, theta);
  const show = { cam: !(doing === 'carry' && held) || shown, pitch: doing === 'reverse' || labCase !== null || (doing === 'watch' && more), arm: !held };

  return <section className="try-velocity c04-try" data-testid="c04-experiment" aria-label="A cam with a swinging follower" data-activity={key} data-theta={theta.toFixed(2)} data-direction={s.direction} onKeyDown={space}>
    {labCase ? <p className="vel-instruction" data-testid="c04-case">The cam of <strong>{cardName(labCase)}</strong>. Turn it, hold it and step the pivot round, or reverse it. <Link className="gear-link" to="/lab/C04/experiment">Back to the three activities</Link></p> : <>
      <nav className="c04-steps" aria-label="Activities">{ACTIVITIES.map((a, i) => <Button key={a.key} tone={a.key === key ? 'primary' : 'secondary'} aria-current={a.key === key ? 'step' : undefined} onClick={() => { if (a.key !== key) start(a.key); }}>{i + 1}. {a.name}{explored.has(a.key) ? <span className="c04-explored" data-testid={'c04-explored-' + a.key}> ✓ explored</span> : null}</Button>)}</nav>
      <p className="vel-instruction" data-testid="c04-instruction">{activity.instruction}</p>
    </>}
    {unopened ? <p className="gear-feedback" role="alert" data-testid="c04-bad-case">This case cannot be opened. The preset is shown instead.</p> : null}

    <div className="c04-stage">
      <div className="c04-cam-side">
        <CamDrawing testId="c04-cam" box={box} label={drawingText(s, theta)} onPointer={pointer}>{(u) =>
          <CamStage s={s} thetaDeg={theta} u={u} show={show} pressure={doing === 'reverse' || labCase !== null} {...(held ? { held: { visited, now: station } } : {})} />}
        </CamDrawing>
        <Key pitch={show.pitch} turnsBack={show.cam && turnsBack(s)} />
        <div className="vel-handle">
          <label htmlFor="c04-angle">Cam angle: <span data-testid="c04-angle-text">{angleText}</span></label>
          <input id="c04-angle" type="range" min={0} max={360} step={1} value={theta} aria-valuetext={angleText} onKeyDown={rangeKeys} disabled={held}
            onChange={(e) => { const v = Number(e.target.value); hold(); setTurned((n) => n + Math.abs(v - theta)); setTheta(v); }} />
        </div>
      </div>
      <div>
        <LinePlot testId="c04-diagram" height={240} x={{ name: 'Cam angle', unit: 'degrees', min: 0, max: 360, step: 30 }} y={{ name: 'Swing', unit: 'degrees', min: 0, max: s.swingDeg + 5 }}
          series={[{ name: 'Arm', points: swing }]} cursor={{ x: theta, ys: [(now.swing * 180) / Math.PI] }}
          summary={`The arm’s swing against cam angle: ${s.swingDeg}° over ${s.riseDeg}°, a wait of ${s.topDeg}°, back over ${s.returnDeg}° and a wait of ${bottomDeg(s)}°. At ${angleText}: ${degrees}.`} />
        <ul className="c04-segments" aria-label="The parts of the turn" data-testid="c04-segments">{segments(s).map((x) => <li key={x.name} aria-current={x.name === part.name ? 'true' : undefined}>{x.name} {x.from}° to {x.to}°</li>)}</ul>
        <dl className="c04-tiles" data-testid="c04-tiles">{tiles(s, theta).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
      </div>
    </div>
    <p className="vel-observation" role="status" data-testid="c04-says">{says}</p>
    {state ? <p className="vel-note" role="status" data-testid="c04-state">{state}</p> : null}
    {verdict ? <p className="vel-note" role="status" data-testid="c04-verdict">{verdict}</p> : null}

    <div className="vel-controls">
      {doing === 'carry' || labCase ? <Button onClick={toggleHeld} data-testid="c04-hold" aria-pressed={held}>{held ? 'Let the cam turn' : 'Hold the cam'}</Button> : null}
      {held ? <><Button onClick={() => toStation(wrapDeg(station - 30))} data-testid="c04-station-back">Back one station</Button><Button onClick={() => toStation(wrapDeg(station + 30))} data-testid="c04-station-next">Next station</Button>
        {doing === 'carry' ? <Button onClick={() => setShown(!shown)} data-testid="c04-show" aria-pressed={shown}>{shown ? 'Hide the cam' : 'Show the cam'}</Button> : null}</> : null}
      {doing === 'reverse' || labCase ? <Button onClick={() => { apply(reversed(s)); setReverses((n) => n + 1); setSince(turned); }} data-testid="c04-reverse">Reverse the cam</Button> : null}
      <Button tone="primary" disabled={held} onClick={() => { setAngle(null); setPlaying(!playing); }} data-testid="c04-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={() => start(key)} data-testid="c04-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      <span className="vel-badge" data-testid="c04-turning">Turning {directionText(s.direction)}</span>
      <span className="vel-badge" data-testid="c04-rate">{slowedText(s)}</span>
      {held ? <span className="vel-badge" data-testid="c04-count">{visited.size} of {STATIONS.length} stations</span> : null}
      {labCase ? <Link className="gear-link vel-next" to={labCase.startsWith('P1') ? '/lab/C04/assessment' : '/lab/C04/solve'} data-testid="c04-next">{labCase.startsWith('P1') ? 'Back to the questions' : 'Back to the solved problems'}</Link> : nextKey ? <Button className="vel-next" onClick={() => start(nextKey)} data-testid="c04-next">{nextText}</Button> : <Link className="gear-link vel-next" to="/lab/C04/solve" data-testid="c04-next">{nextText}</Link>}
    </div>

    <div className="gear-controls">
      {doing && activity.guess ? <Choice name="c04-guess" legend={`My guess: ${activity.guess}`} options={[['counter-clockwise', 'Anticlockwise'], ['clockwise', 'Clockwise']]} value={guess} onPick={setGuess} /> : null}
    </div>

    <details className="vel-more" onToggle={(e) => setMore(e.currentTarget.open)}><summary>More</summary><div className="vel-more-body">
      {doing === 'carry' && more ? <div data-testid="c04-rollers">
        <Choice name="c04-roller" legend="A short return of 30°: choose the roller (the prime circle stays at 40 mm)" options={rollers().map((r) => [String(r), `${plain(r)} mm`] as const)}
          value={s.returnDeg === 30 ? String(s.rollerMm) : null} onPick={(v) => { hold(); setHeld(false); setVisited(new Set()); apply(rollerCase(Number(v))); }} />
      </div> : null}
      {pressureHeld ? <p data-testid="c04-held">The plot of the two directions appears after your guess, or once you have turned the cam through the rise and the return in each direction.</p> : null}
      {pressure ? <LinePlot testId="c04-pressure" height={240} x={{ name: 'Cam angle', unit: 'degrees', min: 0, max: 360, step: 90 }}
        y={{ name: 'Pressure angle', unit: 'degrees', min: -range, max: range }}
        series={[{ name: `Turning ${directionText(s.direction)}`, points: pressure[0] }, { name: `Turning ${directionText(reversed(s).direction)}`, points: pressure[1] }]}
        lines={[{ axis: 'y', at: 0 }]} cursor={{ x: theta, ys: [] }} summary={directionSentence(s)} /> : null}
      {pressure ? <p className="vel-note">Above 0 the push leans away from the pivot; below 0 it leans toward it.</p> : null}
      {doing === 'reverse' ? <Choice name="c04-return" legend="Angle of the return" options={RETURNS.map((r) => [String(r), `${r}°`] as const)} value={String(s.returnDeg)} onPick={(v) => pickReturn(Number(v))} /> : null}
      <p data-testid="c04-rates">{ratesSentence(s)}</p>
      {more ? <PlotTable testId="c04-rate-table" caption={`Shown for a cam speed of ${plain(s.rpm)} rev/min`} columns={[...RATE_HEADERS]} rows={rateRows(s).map((r) => [...r])} /> : null}
      <p>The cosine rule in the triangle of cam centre, pivot and roller’s centre gives the distance r of the roller’s centre from the cam centre: r² = c² + L² − 2cL cos ψ.</p>
      {(doing === 'carry' || labCase) && more ? <Construct key={JSON.stringify([s.pivotMm, s.armMm, s.baseMm, s.rollerMm, s.swingDeg, s.riseDeg, s.topDeg, s.returnDeg, s.riseLaw, s.returnLaw, s.direction])} s={s} /> : null}
      {more ? <PlotTable testId="c04-table" caption="At every 30 degrees" columns={['Cam angle', 'Swing (°)', 'Arm above the line (°)', 'Roller centre from cam centre (mm)', 'Pressure angle (°, + away from the pivot, − toward it)', 'Cam x (mm)', 'Cam y (mm)', 'Cam from centre (mm)']}
        rows={table.map((r) => [`${r.thetaDeg}°`, ...r.cells])} /> : null}
      <label className="c04-field">Exact cam angle (degrees)<input type="text" inputMode="decimal" value={angle ?? plain(theta, 2)} onChange={(e) => scrub(e.target.value)} data-testid="c04-exact" /></label>
      <div className="vel-controls">{[-SPEEDS.pageDeg, -SPEEDS.stepDeg, SPEEDS.stepDeg, SPEEDS.pageDeg].map((by) => <Button key={by} disabled={held} onClick={() => step(by)} data-testid={`c04-step${by}`}>{by < 0 ? 'Back' : 'Forward'} {Math.abs(by)}°</Button>)}</div>

      <form className="c04-form" aria-label="Change the follower" onSubmit={(e) => { e.preventDefault(); commit(texts, s); }}>
        <h2>Change the follower</h2>
        {FIELDS.map(([f, label]) => <label key={f} className="c04-field">{label}
          <input type="text" inputMode="decimal" value={texts[f]} aria-invalid={bad?.errors[f] ? true : undefined} onChange={(e) => setTexts({ ...texts, [f]: e.target.value })} onBlur={() => { if (texts[f] !== shownTexts(s)[f] || bad) commit(texts, s); }} data-testid={`c04-field-${f}`} />
          {bad?.errors[f] ? <span className="gear-error">{bad.errors[f]}</span> : null}</label>)}
        {(['riseLaw', 'returnLaw'] as const).map((f) => <label key={f} className="c04-field">{f === 'riseLaw' ? 'Law of the rise' : 'Law of the return'}
          <select value={s[f]} onChange={(e) => commit(texts, { ...s, [f]: e.target.value as LawKey })} data-testid={`c04-${f}`}>{LAWS.map((l) => <option key={l} value={l}>{LAW_LABEL[l]}</option>)}</select></label>)}
        <label className="c04-field">The cam turns<select value={s.direction} onChange={(e) => commit(texts, { ...s, direction: e.target.value as Settings['direction'] })} data-testid="c04-direction"><option value="counter-clockwise">anticlockwise</option><option value="clockwise">clockwise</option></select></label>
        <p className="vel-note">Wait at the bottom: {bottomDeg(s)}° (what is left of the turn).</p>
        <Button type="submit">Use these values</Button>
        {bad ? <p className="gear-error" role="alert" data-testid="c04-error">{bad.message ? bad.message + ' ' : ''}The drawing shows the previous cam. So do the diagram and the values.</p> : null}
      </form>
      <h2 className="c04-values-head">Values in use</h2>
      <dl className="c04-values" data-testid="c04-values">{valueRows(s).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
      <p className="vel-note">On the drawing: pivot {s.pivotMm} mm, arm {s.armMm} mm, base circle {plain(s.baseMm)} mm, roller {plain(s.rollerMm)} mm; swing {s.swingDeg}°, rise {s.riseDeg}°, wait {s.topDeg}°, return {s.returnDeg}°, wait {bottomDeg(s)}°. Draft content, faculty review pending.</p>
    </div></details>
  </section>;
}
