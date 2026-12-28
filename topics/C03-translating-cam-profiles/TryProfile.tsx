// C03 Experiment: the cam that gives a motion, found by carrying the follower round a still cam (topic SSOT 3.3 and 4). Every curve,
// position and angle comes from model.ts through view.ts; this file holds the choices, turns the cam angle and shows the sentences.
import { useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { Construct } from './Construct';
import { CamDrawing, CamStage, frame, Key, padded } from './Rig';
import type { LawKey } from '../C02-follower-motion-laws/model';
import { LAWS } from '../C02-follower-motion-laws/model';
import {
  ACTIVITIES, angleSentence, bottomDeg, displacementCurve, done, drawingText, dwellSentence, FLAT_BASES, jumpSentence, LINE_CHOICES, lineText, mm, pitchSentence, plain, pointAt, pressurePoints,
  pressureRange, pressureText, profileSentence, read, SPEEDS, START, STATIONS, stations, stepTo, tableRows, textsOf, tiles, TIP_CHOICES, turnsBack, withTip, wrapDeg,
} from './view';
import type { ActivityKey, Reading, Settings, Texts } from './view';
import './lab.css';

const NEXT: Record<ActivityKey, readonly [ActivityKey | null, string]> = { hold: ['profile', 'Next: from pitch curve to cam'], profile: ['angle', 'Next: the pressure angle'], angle: [null, 'Next: solved problems'] };
const LAW_LABEL: Record<LawKey, string> = { 'uniform-velocity': 'Uniform velocity', 'simple-harmonic': 'Simple harmonic', 'uniform-acceleration': 'Uniform acceleration and retardation', cycloidal: 'Cycloidal', 'polynomial-345': '3-4-5 polynomial' };
const FIELDS: readonly (readonly [keyof Texts, string])[] = [['base', 'Base circle radius (mm)'], ['roller', 'Roller radius (mm)'], ['offset', 'Follower’s line, to the right of the centre (mm, a negative number is to the left)'], ['lift', 'Lift (mm)'], ['rise', 'Angle of the rise (degrees)'], ['top', 'Wait at the top (degrees)'], ['back', 'Angle of the return (degrees)']];
const activityOf = (key: ActivityKey) => ACTIVITIES.find((a) => a.key === key)!;
const lineLabel = (mm: number) => { const t = lineText(mm); return t.charAt(0).toUpperCase() + t.slice(1); };

function Choice<T extends string>({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}

export function TryProfile() {
  const [key, setKey] = useState<ActivityKey>('hold'), [s, setS] = useState<Settings>(START), [theta, setTheta] = useState(0), [playing, setPlaying] = useState(false);
  const [held, setHeld] = useState(false), [visited, setVisited] = useState<ReadonlySet<number>>(new Set()), [shown, setShown] = useState(false);
  const [tips, setTips] = useState<ReadonlySet<Settings['tip']>>(new Set()), [turned, setTurned] = useState(0), [lines, setLines] = useState<ReadonlySet<number>>(new Set());
  const [guess, setGuess] = useState<string | null>(null), [texts, setTexts] = useState<Texts>(textsOf(START)), [bad, setBad] = useState<Reading | null>(null);
  const [angle, setAngle] = useState<string | null>(null), [more, setMore] = useState(false);
  const drag = useRef<number | null>(null);

  const activity = activityOf(key), box = useMemo(() => (key === 'hold' ? padded(frame(s), 8) : frame(s)), [key, s]);
  const carried = useMemo(() => (key === 'hold' ? stations(s) : []), [key, s]);
  const lift = useMemo(() => displacementCurve(s), [s]);
  // What answers the guess about the two strokes is shown after a guess, or once the cam has been turned through both.
  const pressureHeld = key === 'angle' && guess === null && lines.size === 0;
  const pressure = useMemo(() => (more && key === 'angle' && !pressureHeld ? pressurePoints(s) : []), [more, key, pressureHeld, s]);
  const table = useMemo(() => (more ? tableRows(s) : []), [more, s]);
  const strokes = s.riseDeg + s.topDeg + s.returnDeg;

  if (key === 'angle' && turned >= strokes - 0.5 && !lines.has(s.offsetMm)) setLines(new Set([...lines, s.offsetMm]));
  if (key === 'profile' && shown && !tips.has(s.tip)) setTips(new Set([...tips, s.tip]));

  const hold = () => { setPlaying(false); setAngle(null); };
  const move = (by: number) => { const next = stepTo(s, theta, by); setTheta(next); setTurned((n) => n + Math.min(wrapDeg(next - theta), wrapDeg(theta - next))); };
  usePlayClock(playing, (seconds) => move((seconds * 360) / SPEEDS.turnSeconds));
  const step = (by: number) => { hold(); move(by); };
  const apply = (next: Settings) => { if (next.offsetMm !== s.offsetMm) setTurned(0); setS(next); setTexts(textsOf(next)); setBad(null); };
  const start = (nextKey: ActivityKey) => {
    hold(); setKey(nextKey); apply(START); setTheta(0); setHeld(false); setVisited(new Set()); setShown(nextKey === 'angle'); setTips(new Set()); setTurned(0); setLines(new Set()); setGuess(null);
  };
  /** Holding the cam puts the follower at the first station; stepping carries it round. */
  const toStation = (deg: number) => { setTheta(deg); setVisited(new Set([...visited, deg])); };
  const toggleHeld = () => { hold(); if (held) { setHeld(false); return; } setHeld(true); toStation(0); };
  const station = Math.round(theta / 30) * 30 % 360;
  const commit = (nextTexts: Texts, choices: Pick<Settings, 'tip' | 'riseLaw' | 'returnLaw' | 'rpm'>) => {
    const r = read(nextTexts, choices, s);
    if (!r.settings) { setBad(r); return; }
    hold(); setHeld(false); setVisited(new Set()); apply(r.settings);
  };
  const scrub = (text: string) => {
    setAngle(text); setPlaying(false);
    const v = Number(text.trim().replace('−', '-'));
    if (text.trim() !== '' && Number.isFinite(v) && v >= 0 && v <= 360) { setHeld(false); setTheta(v); }
  };

  // The hand on the cam: the cam angle follows the angle the pointer sweeps about the cam centre, anticlockwise as the cam turns.
  const sweepOf = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect(), scale = (rect.width || box.w) / box.w;
    return (Math.atan2(-(e.clientY - rect.top - (box.y0 + box.h) * scale), e.clientX - rect.left + box.x0 * scale) * 180) / Math.PI;
  };
  const pointer = {
    onPointerDown: (e: PointerEvent<SVGSVGElement>) => { if (held) return; e.currentTarget.setPointerCapture(e.pointerId); hold(); drag.current = sweepOf(e); },
    onPointerMove: (e: PointerEvent<SVGSVGElement>) => {
      if (drag.current === null) return;
      const at = sweepOf(e), by = wrapDeg(at - drag.current + 180) - 180;
      drag.current = at; setTheta((t) => wrapDeg(t + by)); setTurned((n) => n + Math.abs(by));
    },
    onPointerUp: () => { drag.current = null; },
    onPointerCancel: () => { drag.current = null; },
  };
  const rangeKeys = (e: KeyboardEvent<HTMLInputElement>) => {
    const by = { ArrowRight: SPEEDS.arrowDeg, ArrowUp: SPEEDS.arrowDeg, ArrowLeft: -SPEEDS.arrowDeg, ArrowDown: -SPEEDS.arrowDeg, PageUp: SPEEDS.pageDeg, PageDown: -SPEEDS.pageDeg }[e.key];
    if (by !== undefined) { e.preventDefault(); step(by); }
  };
  const space = (e: KeyboardEvent) => { if (e.key === ' ' && (e.target as HTMLInputElement).type === 'range') { e.preventDefault(); hold(); setPlaying(!playing); } };

  const says = key === 'hold' ? (done.hold(visited) ? pitchSentence(s) : '')
    : key === 'profile' ? (shown ? profileSentence(s) : '')
      : lines.has(s.offsetMm) ? angleSentence(s) : '';
  const state = key === 'angle' ? [jumpSentence(s, theta), dwellSentence(s)].filter(Boolean).join(' ') : '';
  const [nextKey, nextText] = NEXT[key];
  const angleText = plain(theta, 1) + '°';
  const top = s.liftMm + 5, range = pressureRange(s);
  const show = { cam: key !== 'profile' || shown, pitch: key !== 'hold', follower: !(key === 'hold' && held) };
  const flat = s.tip === 'flat-face';

  return <section className="try-velocity c03-try" data-testid="c03-experiment" aria-label="The cam that gives a motion" data-activity={key} data-theta={theta.toFixed(2)} data-tip={s.tip} onKeyDown={space}>
    <nav className="c03-steps" aria-label="Activities">{ACTIVITIES.map((a, i) => <Button key={a.key} tone={a.key === key ? 'primary' : 'secondary'} aria-current={a.key === key ? 'step' : undefined} onClick={() => { if (a.key !== key) start(a.key); }}>{i + 1}. {a.name}</Button>)}</nav>
    <p className="vel-instruction" data-testid="c03-instruction">{activity.instruction}</p>

    <div className="c03-stage">
      <div className="c03-cam-side">
        <CamDrawing testId="c03-cam" box={box} label={drawingText(s, theta)} onPointer={pointer}>{(u) =>
          <CamStage s={s} thetaDeg={theta} u={u} show={show} pressure={key === 'angle' && !flat} {...(key === 'hold' && held ? { held: { stations: carried, visited, now: station } } : {})} />}
        </CamDrawing>
        <Key offset={s.offsetMm !== 0} turnsBack={show.cam && turnsBack(s)} />
        <div className="vel-handle">
          <label htmlFor="c03-angle">Cam angle: <span data-testid="c03-angle-text">{angleText}</span></label>
          <input id="c03-angle" type="range" min={0} max={360} step={1} value={theta} aria-valuetext={angleText} onKeyDown={rangeKeys} disabled={held}
            onChange={(e) => { const v = Number(e.target.value); hold(); setTurned((n) => n + Math.abs(v - theta)); setTheta(v); }} />
        </div>
      </div>
      <div>
        <LinePlot testId="c03-diagram" height={240} x={{ name: 'Cam angle', unit: 'degrees', min: 0, max: 360, step: 90 }} y={{ name: 'Displacement', unit: 'mm', min: 0, max: top }}
          series={[{ name: 'Follower', points: lift }]} cursor={{ x: theta, ys: [mm(pointAt(s, theta).s)] }}
          summary={`Displacement against cam angle: a rise of ${s.liftMm} mm over ${s.riseDeg}°, a wait of ${s.topDeg}°, a return over ${s.returnDeg}° and a wait of ${bottomDeg(s)}°. At ${angleText}: ${tiles(s, theta)[0]![1]}.`} />
        <dl className="c03-tiles" data-testid="c03-tiles">{tiles(s, theta).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
      </div>
    </div>
    <p className="vel-observation" role="status" data-testid="c03-says">{says}</p>
    {state ? <p className="vel-note" role="status" data-testid="c03-state">{state}</p> : null}

    <div className="vel-controls">
      {key === 'hold' ? <Button onClick={toggleHeld} data-testid="c03-hold" aria-pressed={held}>{held ? 'Let the cam turn' : 'Hold the cam'}</Button> : null}
      {key === 'hold' && held ? <><Button onClick={() => toStation(wrapDeg(station - 30))} data-testid="c03-station-back">Back one station</Button><Button onClick={() => toStation(wrapDeg(station + 30))} data-testid="c03-station-next">Next station</Button></> : null}
      {key === 'profile' ? <Button onClick={() => setShown(!shown)} data-testid="c03-show" aria-pressed={shown}>{shown ? 'Hide the cam' : 'Show the cam'}</Button> : null}
      <Button tone="primary" disabled={held} onClick={() => { setAngle(null); setPlaying(!playing); }} data-testid="c03-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={() => start(key)} data-testid="c03-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      {key === 'hold' && held ? <span className="vel-badge" data-testid="c03-count">{visited.size} of {STATIONS.length} stations</span> : null}
      {nextKey ? <Button className="vel-next" onClick={() => start(nextKey)} data-testid="c03-next">{nextText}</Button> : <Link className="gear-link vel-next" to="/lab/C03/solve" data-testid="c03-next">{nextText}</Link>}
    </div>

    <div className="gear-controls">
      {key === 'profile' ? <Choice name="c03-tip" legend="The follower’s tip" options={TIP_CHOICES.map((c) => [c.tip, c.label] as const)} value={s.tip} onPick={(tip) => apply(withTip(s, tip))} /> : null}
      {key === 'angle' ? <Choice name="c03-line" legend="The follower’s line" options={LINE_CHOICES.map((v) => [String(v), lineLabel(v)] as const)} value={String(s.offsetMm)} onPick={(v) => apply({ ...s, offsetMm: Number(v) })} /> : null}
      {activity.guess ? <Choice name="c03-guess" legend={`My guess: ${activity.guess}`} options={[['rise', 'The rise'], ['return', 'The return']]} value={guess} onPick={setGuess} /> : null}
    </div>

    <details className="vel-more" onToggle={(e) => setMore(e.currentTarget.open)}><summary>More</summary><div className="vel-more-body">
      {key === 'profile' && flat ? <Choice name="c03-flat-base" legend="Base circle for the flat face" options={FLAT_BASES.map((v) => [String(v), `${v} mm`] as const)} value={String(s.baseMm)} onPick={(v) => apply({ ...s, baseMm: Number(v) })} /> : null}
      {pressureHeld ? <p data-testid="c03-held">The pressure angle plot and the table’s pressure angles appear after your guess, or once you have turned the cam through both strokes.</p> : null}
      {key === 'angle' && more && !pressureHeld ? <LinePlot testId="c03-pressure" height={240} x={{ name: 'Cam angle', unit: 'degrees', min: 0, max: 360, step: 90 }}
        y={{ name: 'Pressure angle', unit: 'degrees', min: -range, max: range }} series={[{ name: 'Pressure angle', points: pressure }]}
        lines={[{ axis: 'y', at: 0 }]} cursor={{ x: theta, ys: [] }} summary={pressureText(s)} /> : null}
      {key === 'angle' && more && !pressureHeld ? <p className="vel-note">Above 0 the push leans left; below 0 it leans right.</p> : null}
      <p>The path of the trace point is the pitch curve. In line it is prime radius plus displacement from the centre; the pressure angle is given by tan φ = (s′ − e)/(d + s), where d is the start height.</p>
      {key === 'profile' && more ? <Construct key={JSON.stringify([s.tip, s.baseMm, s.rollerMm, s.offsetMm, s.liftMm, s.riseDeg, s.topDeg, s.returnDeg, s.riseLaw, s.returnLaw])} s={s} /> : null}
      {more ? <PlotTable testId="c03-table" caption="At every 30 degrees" columns={['Cam angle', 's (mm)', 'Trace point from centre (mm)', ...(pressureHeld ? [] : ['Pressure angle (°)']), 'Cam x (mm)', 'Cam y (mm)', 'Cam from centre (mm)']}
        rows={table.map((r) => [`${r.thetaDeg}°`, ...r.cells.filter((_, i) => !(pressureHeld && i === 2))])} /> : null}
      <label className="c03-field">Exact cam angle (degrees)<input type="text" inputMode="decimal" value={angle ?? plain(theta, 2)} onChange={(e) => scrub(e.target.value)} data-testid="c03-exact" /></label>
      <div className="vel-controls">{[-SPEEDS.pageDeg, -SPEEDS.stepDeg, SPEEDS.stepDeg, SPEEDS.pageDeg].map((by) => <Button key={by} disabled={held} onClick={() => step(by)} data-testid={`c03-step${by}`}>{by < 0 ? 'Back' : 'Forward'} {Math.abs(by)}°</Button>)}</div>

      <form className="c03-form" aria-label="Change the cam" onSubmit={(e) => { e.preventDefault(); commit(texts, s); }}>
        <h2>Change the cam</h2>
        <label className="c03-field">The follower’s tip<select value={s.tip} onChange={(e) => commit(texts, { ...s, tip: e.target.value as Settings['tip'] })} data-testid="c03-tip-select">{TIP_CHOICES.map((c) => <option key={c.tip} value={c.tip}>{c.label}</option>)}</select></label>
        {FIELDS.filter(([f]) => f !== 'roller' || s.tip === 'roller').map(([f, label]) => <label key={f} className="c03-field">{label}
          <input type="text" inputMode="decimal" value={texts[f]} aria-invalid={bad?.errors[f] ? true : undefined} onChange={(e) => setTexts({ ...texts, [f]: e.target.value })} onBlur={() => commit(texts, s)} data-testid={`c03-field-${f}`} />
          {bad?.errors[f] ? <span className="gear-error">{bad.errors[f]}</span> : null}</label>)}
        {(['riseLaw', 'returnLaw'] as const).map((f) => <label key={f} className="c03-field">{f === 'riseLaw' ? 'Law of the rise' : 'Law of the return'}
          <select value={s[f]} onChange={(e) => commit(texts, { ...s, [f]: e.target.value as LawKey })} data-testid={`c03-${f}`}>{LAWS.map((l) => <option key={l} value={l}>{LAW_LABEL[l]}</option>)}</select></label>)}
        <p className="vel-note">Wait at the bottom: {bottomDeg(s)}° (what is left of the turn). For the position of the follower line, a number below 0 is to the left.</p>
        <Button type="submit">Use these values</Button>
        {bad ? <p className="gear-error" role="alert" data-testid="c03-error">{bad.message ? bad.message + ' ' : ''}The drawing shows the previous cam. So do the diagram and the values.</p> : null}
      </form>
      <p className="vel-note">On the drawing: base circle {s.baseMm} mm{s.tip === 'roller' ? `, roller ${s.rollerMm} mm` : ''}, follower’s line {s.offsetMm ? lineText(s.offsetMm) : 'through the centre'}; lift {s.liftMm} mm, rise {s.riseDeg}°, wait {s.topDeg}°, return {s.returnDeg}°, wait {bottomDeg(s)}°. The cam turns anticlockwise. Draft content, faculty review pending.</p>
    </div></details>
  </section>;
}
