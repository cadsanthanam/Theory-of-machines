// F01 Experiment: one crate on one ramp and three activities (topic SSOT 3.3 and 4). Every state, force and position comes from model.ts through
// view.ts; this file holds the settings, runs the clock and shows the sentences. It solves nothing.
// A setting of the handle puts the crate at rest in the middle of the ramp. A release of the handle, or a key step, commits the case: it then
// stands in the table of runs tried. Play lets a sliding crate go; a held crate does not move.
import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { NumberControl } from '../../src/shared/gears/NumberControl';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { Badge, Handle, Key, Scene, add, axes, times } from './Rig';
import type { Point } from './Rig';
import {
  ACTIVITIES, DEG, END_OF_RUN, LAB_LINK, PLAYBACK_NOTE, PLAYBACK_SLOWDOWN, PLAY_HELD, RIG, SCRUB_STEP_S, STAGE, TABLE_HEADERS, UNITS_PER_N,
  WAITING_LINES, dataOf, explored, familyOf, fig, handleDeg, hiddenSettings, holdMark, metrics, motionAt, motionLine, moreLines, newtons, observation, revealed, scene,
  slideEndS, slideLine, stageText, stateSentence, tableRow,
} from './view';
import type { ActivityId } from './view';

const ORDER: readonly ActivityId[] = ['A001', 'A002', 'A003'];
const NEXT: Readonly<Record<ActivityId, string>> = { A001: 'Next: push it up', A002: 'Next: find the easiest pull', A003: 'Next: solved problems' };
/** The value of a handle as the learner reads it. */
const shown = (id: ActivityId, v: number): string => (ACTIVITIES[id].handle.unit === 'N' ? `${v} N` : handleDeg(v));
const snap = (id: ActivityId, v: number): number => {
  const { min, max, step } = ACTIVITIES[id].handle;
  return Math.min(max, Math.max(min, Math.round(v / step) * step));
};

/** Where the handle stands for a value, and the value that a place of the pointer stands for: drawing geometry only. */
function handleAt(id: ActivityId, v: number): Point {
  const c = ACTIVITIES[id].at(v), a = c.slopeDeg * DEG, { up } = axes(a);
  if (id === 'A001') return add(STAGE.foot, times(up, STAGE.rampLength));
  const s = scene(c);
  if (id === 'A003') return s.effort!.to;
  return s.effort ? s.effort.from : add(s.crate.centre, times(up, -STAGE.crateSide / 2));
}
function valueAt(id: ActivityId, p: Point, v: number): number {
  if (id === 'A001') return snap(id, Math.atan2(STAGE.foot[1] - p[1], p[0] - STAGE.foot[0]) / DEG);
  const c = ACTIVITIES[id].at(v), { up, out } = axes(c.slopeDeg * DEG), centre = scene(c).crate.centre;
  const d: Point = [p[0] - centre[0], p[1] - centre[1]], alongUp = d[0] * up[0] + d[1] * up[1], away = d[0] * out[0] + d[1] * out[1];
  return snap(id, id === 'A002' ? (-alongUp - STAGE.crateSide / 2) / UNITS_PER_N : Math.atan2(away, alongUp) / DEG);
}

export function TryFriction() {
  const entry = (useLocation().state as { activity?: string } | null)?.activity === LAB_LINK.activity ? LAB_LINK.activity : 'A001';
  const [id, setId] = useState<ActivityId>(entry), [value, setValue] = useState(ACTIVITIES[entry].handle.start);
  const [changed, setChanged] = useState(false), [time, setTime] = useState(0), [playing, setPlaying] = useState(false), [heldPlay, setHeldPlay] = useState(false);
  const [tried, setTried] = useState<Readonly<Record<ActivityId, readonly number[]>>>({ A001: [], A002: [], A003: [] }), [past, setPast] = useState<readonly number[]>([]);
  const [guess, setGuess] = useState<string | null>(null), [rate, setRate] = useState(1), [showR, setShowR] = useState(false), [typed, setTyped] = useState<string | null>(null);
  const clock = useRef(0), dragging = useRef(false), latest = useRef(value), before = useRef(value);
  const stage = useStageScale(STAGE.width);

  const a = ACTIVITIES[id], c = a.at(value), d = dataOf(c), family = familyOf(d.state), end = slideEndS(c);
  const slid = end !== null && time > 0 ? motionAt(c, time).displacementM : 0;
  const speaks = changed || id === 'A003', atEnd = end !== null && time >= end;
  const mark = id === 'A003' && tried.A003.length ? holdMark([a.handle.start, ...tried.A003]) : null;

  const hold = () => { setPlaying(false); setTyped(null); setHeldPlay(false); setTime(0); clock.current = 0; };
  const commit = () => {
    const v = latest.current;
    if (v !== before.current) { const was = before.current; setPast((p) => [...p, was]); }
    before.current = v;
    setTried((t) => ({ ...t, [id]: [...t[id].filter((x) => x !== v), v] }));
  };
  /** A new value of the handle. While it is being dragged nothing is committed; the release does that. */
  const move = (v: number) => {
    if (v === latest.current) return;
    latest.current = v;
    hold(); setValue(v); setChanged(true);
    if (!dragging.current) commit();
  };
  const startDrag = () => { dragging.current = true; };
  const release = () => { if (!dragging.current) return; dragging.current = false; commit(); };
  const restart = (next: ActivityId) => {
    const start = ACTIVITIES[next].handle.start;
    hold(); setValue(start); latest.current = start; before.current = start; setChanged(false); setPast([]); setGuess(null); dragging.current = false;
  };
  const go = (next: ActivityId) => { if (next !== id) { setId(next); restart(next); } };
  const undo = () => {
    const last = past[past.length - 1];
    if (last === undefined) return;
    setPast(past.slice(0, -1)); hold(); setValue(last); latest.current = last; before.current = last; setChanged(true);
  };

  usePlayClock(playing, (seconds) => {
    if (end === null) return;
    clock.current = Math.min(end, clock.current + seconds / rate);
    setTime(clock.current);
    if (clock.current >= end) setPlaying(false);
  });
  const play = () => {
    if (playing) { setPlaying(false); return; }
    if (end === null) { setHeldPlay(true); setChanged(true); return; }
    if (atEnd) return;
    if (!tried[id].includes(value)) commit();
    setChanged(true); setTyped(null); setPlaying(true);
  };
  const scrub = (text: string) => {
    const t = Number(text.trim().replace(/\u2212/g, '-').replace(',', '.'));
    setPlaying(false); setTyped(text); setChanged(true);
    if (end !== null && text.trim() !== '' && Number.isFinite(t) && t >= 0 && t <= end + 5e-3) { clock.current = Math.min(end, t); setTime(clock.current); }
  };
  const space = (e: KeyboardEvent) => { if (a.play && e.key === ' ' && (e.target as HTMLInputElement).type === 'range') { e.preventDefault(); play(); } };

  // An activity is explored once what was tried shows its finding: one mark on the activity's button, which stays for the visit.
  const done = ORDER.filter((k) => explored(k, tried[k]));
  const found = done.includes(id) ? observation(id) : '';
  const show = revealed(id, guess !== null, tried[id]);
  const moving = time > 0 && end !== null ? motionLine(c, time) : '';
  const note = atEnd ? END_OF_RUN : heldPlay ? PLAY_HELD : '';
  const atLimit = changed && (value === a.handle.min || value === a.handle.max) ? a.endOfRange : '';
  const label = `${a.handle.label}: ${shown(id, value)}`;

  return <section className="try-velocity f01-try" data-testid="f01-experiment" aria-label="A crate on a ramp" data-activity={ORDER.indexOf(id) + 1} data-time={time.toFixed(4)} onKeyDown={space}>
    <nav className="f01-steps" aria-label="Activities">{ORDER.map((k, i) => <Button key={k} tone={k === id ? 'primary' : 'secondary'} aria-current={k === id ? 'step' : undefined} onClick={() => go(k)}>{i + 1}. {ACTIVITIES[k].title}{done.includes(k) ? <><span aria-hidden="true">✓</span><span className="sr-only"> (explored)</span></> : null}</Button>)}</nav>
    <p className="vel-instruction" data-testid="f01-instruction">{a.instruction}</p>
    <fieldset className="gear-options f01-guess"><legend>My guess (not marked): {a.guess.question}</legend>
      {a.guess.options.map((o) => <label key={o} className={guess === o ? 'gear-option picked' : 'gear-option'}><input type="radio" name="f01-guess" value={o} checked={guess === o} onChange={() => setGuess(o)} /><span className="gear-dot" aria-hidden="true" />{o}</label>)}
    </fieldset>

    <div className="f01-stage">
      <div>
        <svg ref={stage.svg} className="vel-stage" viewBox={`0 0 ${STAGE.width} ${STAGE.height}`} role="img" aria-label={stageText(c) + (moving ? ' ' + moving : '')} data-testid="f01-rig" data-slid={slid.toFixed(3)} data-value={value}>
          <Scene c={c} u={stage.u} slidM={slid} showR={showR} mark={mark} />
          {time === 0 ? <Handle at={handleAt(id, value)} u={stage.u} onDrag={(p) => { startDrag(); move(valueAt(id, p, latest.current)); }} onEnd={release} /> : null}
        </svg>
        <Key showR={showR} />
      </div>
      <div className="f01-side">
        <div className="vel-handle">
          <label htmlFor="f01-handle">{a.handle.label}: <span data-testid="f01-value">{shown(id, value)}</span></label>
          <input id="f01-handle" type="range" min={a.handle.min} max={a.handle.max} step={a.handle.step} value={value} aria-label={a.handle.label} aria-valuetext={label}
            onPointerDown={startDrag} onPointerUp={release} onPointerCancel={release} onChange={(e) => move(Number(e.target.value))} />
        </div>
        <p className="f01-state">{speaks ? <Badge kind={family} testId="f01-badge" /> : null}</p>
        {id === 'A003' ? <p className="f01-pull" data-testid="f01-pull">Pull needed to start it up: <strong>{newtons(d.appliedForceN!)}</strong></p> : null}
        {mark ? <p className="f01-mark" data-testid="f01-mark">{mark.text} (dotted line)</p> : null}
        <p className="vel-observation" role="status" data-testid="f01-says">{speaks ? stateSentence(c) : ''}</p>
        {moving ? <p className="vel-note" data-testid="f01-motion">{moving}</p> : null}
        <p className="vel-note f01-note" role="status" data-testid="f01-note">{note || atLimit}</p>
        <p className="f01-found" role="status" data-testid="f01-found">{found}</p>

        <div className="vel-controls">
          {a.play ? <>
            <Button tone="primary" aria-disabled={atEnd || undefined} onClick={play} data-testid="f01-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
            <span className="vel-badge" data-testid="f01-rate-badge">{rate === 1 ? 'Real speed' : PLAYBACK_NOTE}</span>
          </> : null}
          <Button onClick={() => restart(id)} data-testid="f01-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
          {id === 'A003' ? <Link className="gear-link vel-next" to="/lab/F01/solve" data-testid="f01-next">{NEXT[id]}</Link>
            : <Button className="vel-next" onClick={() => go(id === 'A001' ? 'A002' : 'A003')} data-testid="f01-next">{NEXT[id]}</Button>}
        </div>

      </div>
    </div>

    <details className="vel-more"><summary>More</summary><div className="vel-more-body">
      <p><strong>Goal.</strong> {a.goal}</p>
      <dl className="vel-numbers" aria-label="The case on the ramp" data-testid="f01-numbers">
        {metrics(c).map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}
        <div><dt>Crate mass m</dt><dd>{RIG.massKg} kg</dd></div>
        <div><dt>Coefficient at rest μs</dt><dd>{fig(RIG.muStatic, 2)}</dd></div>
        <div><dt>Coefficient while sliding μk</dt><dd>{fig(RIG.muKinetic, 2)}</dd></div>
        <div><dt>g</dt><dd>{RIG.gravityMPerS2} m/s²</dd></div>
        {hiddenSettings(id).map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}
      </dl>
      {moreLines(id, show).map((line) => <p key={line} data-testid="f01-more-line">{line}</p>)}
      {show ? null : <p className="vel-note" data-testid="f01-waiting">{WAITING_LINES[id]}</p>}
      {time > 0 ? <p data-testid="f01-slide">{slideLine(c)}</p> : null}
      <label className="gear-option f01-check"><input type="checkbox" checked={showR} onChange={(e) => setShowR(e.target.checked)} /><span className="gear-dot" aria-hidden="true" />Show the ramp&rsquo;s total push R</label>
      {a.play ? <label className="gear-select">Playback speed<select value={rate} data-testid="f01-rate" onChange={(e) => setRate(Number(e.target.value))}>
        <option value={1}>Real speed</option><option value={PLAYBACK_SLOWDOWN}>{PLAYBACK_NOTE}</option></select></label> : null}
      {a.play && end !== null ? <NumberControl label="Time since release" unit="s" text={typed ?? time.toFixed(2)} onText={scrub} min={0} max={Number(end.toFixed(2))} step={SCRUB_STEP_S} testId="f01-time" /> : null}
      <div className="vel-controls"><Button disabled={!past.length} onClick={undo} data-testid="f01-undo">Undo</Button></div>
      {tried[id].length ? <PlotTable caption={`Runs tried. Only the ${a.handle.label.charAt(0).toLowerCase() + a.handle.label.slice(1)} changes.`} columns={TABLE_HEADERS} rows={tried[id].map((v) => tableRow(a.at(v)))} testId="f01-table" />
        : <p className="vel-note">No runs tried yet.</p>}
      <p className="vel-note">The crate is a small block that never tips, with one coefficient at rest and one while sliding. Draft content, faculty review pending.</p>
    </div></details>
  </section>;
}
