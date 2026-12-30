// F02 Experiment: one screw jack and three activities (topic SSOT 3.3 and 4). Every angle, state, torque, travel and work comes from model.ts
// through view.ts; this file holds the settings, runs the clock and shows the sentences. It solves nothing.
// Activity 2: the way the handle is first turned chooses raising or lowering, and the run then stays that way until Reset this.
import { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { NumberControl } from '../../src/shared/gears/NumberControl';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { EfficiencyPlot } from './Figures';
import { Badge, Grab, Jack, Key, Ramp } from './Rig';
import type { ForceKind } from './Rig';
import {
  ACTIVITIES, ADD_COLLAR, CURVE_HEADERS, JACK_STAGE, LAB_LINKS, NOT_ANIMATED, ONE_TURN, PLAYBACK_NOTE, PLAY_SECONDS, RAMP_STAGE,
  RAISING_ON_SCREEN, REDUCED_MOTION_STEP_DEG, SCALE_BAR, SCRUB_STEP_DEG, STARTS_HEADERS, WAITING_LINES, angle, curveRows, dataOf, edgeRemark, explored, force, jackScene, letGoSentence, metrics,
  moreLines, observation, rampScene, revealed, rigLines, runStaysNote, stageText, startsRows, stateSentence, torqueArrow, travelLine, unwrapSentence, valueOf,
} from './view';
import type { ActivityId, Case } from './view';

const ORDER: readonly ActivityId[] = ['A001', 'A002', 'A003'];
const NEXT: Readonly<Record<ActivityId, string>> = { A001: 'Next: raise and lower', A002: 'Next: will it run back?', A003: 'Next: solved problems' };
const TURN_FIRST = 'Turn the handle first: the way you turn it chooses raising or lowering.';
const NOTHING_ELSE_DRAWN = 'With no push on the thread, only the weight is drawn: the other forces are not worked out here.';
const FULL = 360;

type Sense = 'raise' | 'lower';
interface Setting { readonly starts: number; readonly collar: boolean; readonly unwrapped: boolean; readonly released: boolean; readonly op: Sense | null; readonly psi: number }
const START: Setting = { starts: 1, collar: false, unwrapped: false, released: false, op: null, psi: 0 };

const stepOf = (v: number): number => Math.round(v / 10) * 10;
const reducedMotion = (): boolean => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function JackStage({ c, psi, label, released, turning, onTurn, onEnd }: { c: Case; psi: number; released: boolean; label: string; turning: ReturnType<typeof torqueArrow>; onTurn?: ((d: number) => void) | undefined; onEnd: () => void }) {
  const stage = useStageScale(JACK_STAGE.width), scene = jackScene(c, psi);
  // The mark of a load that runs down answers the guess of the third activity, so it waits for Let go.
  const s = { ...scene, runsDown: released && scene.runsDown };
  return <svg ref={stage.svg} className="vel-stage" viewBox={`0 0 ${JACK_STAGE.width} 456`} role="img" aria-label={label} data-testid="f02-rig" data-psi={psi.toFixed(2)} data-travel={(1000 * s.travelM).toFixed(3)}>
    <Jack s={s} u={stage.u} weight="W" turning={turning} />
    {onTurn ? <Grab at={s.handle.to} centre={s.handle.from} u={stage.u} onTurn={onTurn} onEnd={onEnd} /> : null}
  </svg>;
}

/** The unwrapped turn has a stage of its own: in the first activity it appears only after Unwrap. */
function RampStage({ c, forces, frictionLine }: { c: Case; forces: boolean; frictionLine: boolean }) {
  const stage = useStageScale(RAMP_STAGE.width), s = rampScene(c), d = dataOf(c);
  const said = `One turn of the thread, unrolled: ${s.run}, ${s.labels.rise}, ${s.labels.angle}.${frictionLine ? ` Dashed line: ${s.frictionLine.label}.` : ''}`;
  const rows: (readonly [ForceKind, string])[] = [['W', 'W, weight of the load']];
  if (s.push) rows.push(['push', `Fₜ, level push ${force(Math.abs(c.operation === 'raise' ? valueOf(d.threadForceRaiseN) : d.threadForceLowerN))} N`]);
  if (s.normal) rows.push(['N', `N, normal force ${force(c.operation === 'raise' ? valueOf(d.threadNormalRaiseN) : d.threadNormalLowerN)} N`]);
  if (s.friction) rows.push(['friction', `friction ${force(c.operation === 'raise' ? valueOf(d.threadFrictionRaiseN) : d.threadFrictionLowerN)} N`]);
  return <div data-testid="f02-ramp">
    <svg ref={stage.svg} className="vel-stage" viewBox={forces ? '0 25 640 450' : '0 140 640 210'} role="img" aria-label={said}>
      <Ramp s={s} u={stage.u} forces={forces} frictionLine={frictionLine} />
    </svg>
    {forces ? <Key rows={rows} line={frictionLine ? s.frictionLine.label : undefined} /> : null}
  </div>;
}

export function TryScrew() {
  const from = (useLocation().state as { problemId?: string } | null)?.problemId, link = LAB_LINKS.find((l) => l.problemId === from);
  const [id, setId] = useState<ActivityId>(link?.activity ?? 'A001');
  const [set, setSet] = useState<Setting>(link ? { ...START, starts: link.starts, collar: link.collar } : START);
  const [playing, setPlaying] = useState(false), [note, setNote] = useState(''), [typed, setTyped] = useState<string | null>(null);
  const [tried, setTried] = useState<Readonly<Record<ActivityId, readonly Case[]>>>({ A001: [], A002: [], A003: [] });
  const [past, setPast] = useState<readonly Setting[]>([]), [guess, setGuess] = useState<string | null>(null);
  const live = useRef(set), turned = useRef(0), before = useRef<Setting | null>(null);
  live.current = set;

  const a = ACTIVITIES[id], { starts, collar, op, psi } = set;
  const operation = id === 'A002' && op ? op : 'let-go';
  const c: Case = { starts, collar, operation };
  const released = id === 'A003' && set.released, unwrapped = id === 'A001' && set.unwrapped;
  const atEnd = psi >= FULL;

  const apply = (next: Setting) => { live.current = next; setSet(next); setNote(''); setTyped(null); };
  const change = (next: Setting) => { const was = live.current; setPlaying(false); setPast((p) => [...p, was]); apply(next); };
  const record = (activity: ActivityId, x: Case) => setTried((t) => ({ ...t, [activity]: [...t[activity], x] }));

  const restart = (next: ActivityId) => { setPlaying(false); setPast([]); setGuess(null); turned.current = 0; before.current = null; apply(START); setId(next); };
  const go = (next: ActivityId) => { if (next !== id) restart(next); };
  const choose = (n: number) => { if (n !== starts) change({ ...set, starts: n, unwrapped: false, released: false }); };
  const unwrap = () => { if (set.unwrapped) return; change({ ...set, unwrapped: true }); record('A001', { starts }); };
  const letGo = () => { if (set.released) return; change({ ...set, released: true }); record('A003', { starts, collar }); };
  const addCollar = (on: boolean) => { change({ ...set, collar: on }); if (id === 'A003' && set.released) record('A003', { starts, collar: on }); };

  /** The handle at a signed angle: positive the raising way, negative the lowering way. Returns the setting it leads to. */
  const turnedTo = (now: Setting, signed: number): Setting => {
    const sense: Sense | null = now.op ?? (signed > 0 ? 'raise' : signed < 0 ? 'lower' : null);
    const size = sense === 'raise' ? signed : sense === 'lower' ? -signed : 0;
    return { ...now, op: sense, psi: Math.min(FULL, Math.max(0, size)) };
  };
  const committed = (next: Setting) => { if (next.op) record('A002', { starts: 1, operation: next.op }); };
  const slide = (signed: number) => {
    const now = live.current, next = turnedTo(now, signed);
    if (next.psi === now.psi && next.op === now.op) return;
    change(next);
    if (!now.op) committed(next);
  };
  const drag = (delta: number) => {
    const now = live.current, signedNow = now.op === 'lower' ? -now.psi : now.psi;
    if (!before.current) { before.current = now; turned.current = signedNow; setPlaying(false); }
    turned.current = Math.min(now.op === 'lower' ? 0 : FULL, Math.max(now.op === 'raise' ? 0 : -FULL, turned.current + RAISING_ON_SCREEN * delta));
    const next = turnedTo(now, stepOf(turned.current));
    if (next.psi !== now.psi || next.op !== now.op) apply(next);
  };
  const release = () => {
    const was = before.current, now = live.current;
    before.current = null;
    if (!was || (was.psi === now.psi && was.op === now.op)) return;
    setPast((p) => [...p, was]);
    if (!was.op) committed(now);
  };

  usePlayClock(playing, (seconds) => {
    const now = live.current, next = Math.min(FULL, now.psi + (FULL * seconds) / PLAY_SECONDS);
    apply({ ...now, psi: next });
    if (next >= FULL) setPlaying(false);
  });
  const play = () => {
    if (playing) { setPlaying(false); return; }
    if (!set.op) { setNote(TURN_FIRST); return; }
    if (atEnd) return;
    if (reducedMotion()) { change({ ...set, psi: Math.min(FULL, psi + REDUCED_MOTION_STEP_DEG) }); return; }
    setPast((p) => [...p, set]); setNote(''); setTyped(null); setPlaying(true);
  };
  const scrub = (text: string) => {
    const x = Number(text.trim().replace(/\u2212/g, '-').replace(',', '.'));
    setPlaying(false); setTyped(text);
    if (text.trim() !== '' && Number.isFinite(x) && x >= 0 && x <= FULL) { const next = { ...live.current, psi: x }; live.current = next; setSet(next); }
  };
  const undo = () => {
    const last = past[past.length - 1];
    if (!last) return;
    setPlaying(false); setPast(past.slice(0, -1)); apply(last);
  };

  const sentence = id === 'A001' ? (unwrapped ? unwrapSentence(starts, tried.A001.every((x) => x.starts === 1)) : '')
    : id === 'A002' ? (op ? stateSentence(c) : '')
      : released ? [letGoSentence(c), edgeRemark(c)].filter(Boolean).join(' ') : '';
  // An activity is explored once what was tried shows its finding: one mark on the activity's button, which stays while the lab is open.
  const done = ORDER.filter((k) => explored(k, tried[k]));
  const found = id === 'A001' ? (done.includes(id) ? runStaysNote() : '')
    : observation(id, tried[id]);
  const turning = torqueArrow(c);
  const label = stageText(c, { ramp: id !== 'A001' || unwrapped, released: released || operation !== 'let-go' })
    + (turning ? ' ' + turning.says : '') + (id === 'A002' && op ? ` Handle turned ${Math.round(psi)}°.` : '');
  // What under More answers the guess waits for the guess, or for the learner to have done what it is about. The guess stays optional.
  const show = revealed(id, guess !== null, tried[id]);
  const signed = op === 'lower' ? -psi : psi;
  const valueText = !op ? '0°, not turned yet' : `${Math.round(psi)}°, ${op === 'raise' ? 'raising' : 'lowering'}`;
  const collarBox = <label className="gear-option f02-check"><input type="checkbox" checked={collar} onChange={(e) => addCollar(e.target.checked)} data-testid="f02-collar" /><span className="gear-dot" aria-hidden="true" />{ADD_COLLAR}</label>;

  return <section className="try-velocity f02-try" data-testid="f02-experiment" aria-label="A screw jack" data-activity={ORDER.indexOf(id) + 1}>
    <nav className="f02-steps" aria-label="Activities">{ORDER.map((k, i) => <Button key={k} tone={k === id ? 'primary' : 'secondary'} aria-current={k === id ? 'step' : undefined} onClick={() => go(k)}>{i + 1}. {ACTIVITIES[k].title}{done.includes(k) ? <><span aria-hidden="true">✓</span><span className="sr-only"> (explored)</span></> : null}</Button>)}</nav>
    <p className="vel-instruction" data-testid="f02-instruction">{a.instruction}</p>
    <fieldset className="gear-options f02-guess"><legend>My guess (not marked): {a.guess.question}</legend>
      {a.guess.options.map((o) => <label key={o} className={guess === o ? 'gear-option picked' : 'gear-option'}><input type="radio" name="f02-guess" value={o} checked={guess === o} onChange={() => setGuess(o)} /><span className="gear-dot" aria-hidden="true" />{o}</label>)}
    </fieldset>

    <div className="f02-stage">
      <div className="f02-jack">
        <JackStage c={c} psi={id === 'A002' ? psi : 0} released={released} label={released && jackScene(c).runsDown ? label + ' A downward arrow marks the load.' : label}
          turning={turning} onTurn={id === 'A002' ? drag : undefined} onEnd={release} />
      </div>
      <div className="f02-side">
        {id !== 'A001' || unwrapped ? <RampStage c={c} forces={id !== 'A001'} frictionLine={released} /> : <p className="vel-note f02-empty">One turn of the thread is filled darker on the screw.</p>}

        {a.startsChoices ? <fieldset className="gear-options f02-starts"><legend>Starts of the thread</legend>
          {a.startsChoices.map((n) => <label key={n} className={starts === n ? 'gear-option picked' : 'gear-option'}><input type="radio" name="f02-starts" value={n} checked={starts === n} onChange={() => choose(n)} /><span className="gear-dot" aria-hidden="true" />{n}</label>)}
        </fieldset> : null}
        {a.handle ? <div className="vel-handle">
          <label htmlFor="f02-handle">{a.handle.label}: <span data-testid="f02-value">{Math.round(psi)}°{op ? (op === 'raise' ? ', raising' : ', lowering') : ''}</span></label>
          <input id="f02-handle" type="range" min={a.handle.min} max={a.handle.max} step={a.handle.step} value={Math.round(signed)} aria-label={a.handle.label} aria-valuetext={valueText}
            onChange={(e) => slide(Number(e.target.value))} />
          <p className="f02-ends" aria-hidden="true"><span>← lower</span><span>raise →</span></p>
        </div> : null}

        <p className="f02-state">{released ? <Badge state={dataOf(c).jackState} testId="f02-badge" /> : null}</p>
        <p className="vel-observation" role="status" data-testid="f02-says">{sentence}</p>
        {id === 'A002' && op ? <p className="vel-note" data-testid="f02-travel">{travelLine(c, Math.round(psi))}</p> : null}
        {released ? <p className="vel-note">{NOTHING_ELSE_DRAWN}</p> : null}
        {released && jackScene(c).runsDown ? <p className="vel-note">{NOT_ANIMATED}</p> : null}
        <p className="vel-note f02-note" role="status" data-testid="f02-note">{id === 'A002' && atEnd ? ONE_TURN : note}</p>
        <p className="f02-found" role="status" data-testid="f02-found">{found}</p>

        <div className="vel-controls">
          {id === 'A001' ? <Button tone="primary" aria-disabled={unwrapped || undefined} onClick={unwrap} data-testid="f02-action">{a.action}</Button> : null}
          {id === 'A003' ? <Button tone="primary" aria-disabled={released || undefined} onClick={letGo} data-testid="f02-action">{a.action}</Button> : null}
          {a.play ? <>
            <Button tone="primary" aria-disabled={atEnd || undefined} onClick={play} data-testid="f02-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
            <span className="vel-badge" data-testid="f02-rate-badge">{PLAYBACK_NOTE}</span>
          </> : null}
          <Button onClick={() => restart(id)} data-testid="f02-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
          {id === 'A003' ? <Link className="gear-link vel-next" to="/lab/F02/solve" data-testid="f02-next">{NEXT[id]}</Link>
            : <Button className="vel-next" onClick={() => go(id === 'A001' ? 'A002' : 'A003')} data-testid="f02-next">{NEXT[id]}</Button>}
        </div>
      </div>
    </div>

    <details className="vel-more" key={link?.problemId ?? 'own'} {...(link && link.problemId !== 'F02-P001' ? { open: true } : {})}><summary>More</summary><div className="vel-more-body">
      <p><strong>Goal.</strong> {a.goal}</p>
      {id !== 'A001' ? <>
        {collarBox}
        <dl className="vel-numbers" aria-label="The numbers of this case" data-testid="f02-numbers">
          {metrics({ starts, collar }, show).map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}
        </dl>
      </> : null}
      {id !== 'A003' ? moreLines(id, { starts, collar }, show).map((line) => <p key={line} data-testid="f02-more-line">{line}</p>) : null}
      {show ? null : <p className="vel-note" data-testid="f02-waiting">{WAITING_LINES[id]}</p>}
      {id === 'A002' && collar ? <p className="vel-note">The collar is not on the ramp: the arrows there are the thread&rsquo;s own.</p> : null}
      {id === 'A002' ? (op ? <NumberControl label="Handle angle" unit="°" text={typed ?? String(Math.round(psi))} onText={scrub} min={0} max={FULL} step={SCRUB_STEP_DEG} testId="f02-scrub" />
        : <p className="vel-note">{TURN_FIRST}</p>) : null}
      {id === 'A003' ? <>
        {show ? <>
          <p><strong>Efficiency against lead angle.</strong> The dot is the thread with the starts you chose.</p>
          <EfficiencyPlot run={{ starts }} />
        </> : null}
        {moreLines(id, { starts, collar }).map((line) => <p key={line} data-testid="f02-more-line">Thread efficiency at some lead angles: {line}</p>)}
        {show ? <PlotTable caption={collar ? 'One, two and three starts, with the collar' : 'One, two and three starts'} columns={STARTS_HEADERS} rows={startsRows(collar)} testId="f02-starts-table" /> : null}
        {show ? <PlotTable caption={`Points of the graph, friction angle ${angle(dataOf({ starts }).frictionAngleRad)}`} columns={CURVE_HEADERS} rows={curveRows()} testId="f02-curve-table" /> : null}
      </> : null}
      <p>{rigLines(collar).join('. ')}.</p>
      {id !== 'A001' ? <p className="vel-note">The arrows of the ramp share one force scale; the bar stands for {SCALE_BAR.label}.</p> : null}
      <div className="vel-controls"><Button disabled={!past.length} onClick={undo} data-testid="f02-undo">Undo</Button></div>
      <p className="vel-note">A square thread with one coefficient of friction, turned slowly. Draft content, faculty review pending.</p>
    </div></details>
  </section>;
}
