// C01 Experiment: one disc cam, its displacement diagram and three activities (topic SSOT 3.3 and 4). Every number and every position comes
// from model.ts through view.ts; this file holds the choices, turns the cam and shows the sentences. It solves nothing.
import { useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { CamDrawing } from './Rig';
import type { Tip } from './model';
import {
  ACTIVITIES, KEY_STEP_DEG, LINE_CHOICES, PLAY_SECONDS_PER_TURN, TIPS, TIP_NAME,
  circleFigures, circlesSentence, curve, diagramTop, discOf, done, eventAngles, extremeSentence, fig, gapSentence, liftAt, lineLabelText, lineSentence, plain, possibleTips,
  reachedQuarter, read, snap, stageText, stateSentence, stepTo, swapSentence, tableRows, textsOf, toDeg, touchSentence, why, wrapDeg,
} from './view';
import type { ActivityKey, Reading, Settings, Texts } from './view';
import './lab.css';

const capital = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const NEXT: Record<ActivityKey, readonly [ActivityKey | null, string]> = {
  circles: ['swap', 'Next: swap the follower'], swap: ['line', 'Next: move the follower off centre'], line: [null, 'Next: solved problems'],
};
const GUESSES: Partial<Record<ActivityKey, readonly string[]>> = {
  swap: ['Knife edge', 'Roller', 'Flat face', 'All the same'], line: ['Yes, it changes', 'No, it stays the same'],
};
const FIELDS: readonly (readonly [keyof Texts, string])[] = [['disc', 'Disc radius'], ['offCentre', 'Distance from the disc’s centre to the turning centre'], ['roller', 'Roller radius'], ['line', 'Follower line, right positive']];
const activityOf = (key: ActivityKey) => ACTIVITIES.find((a) => a.key === key)!;

function Choice<T extends string | number>({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}

export function TryCam() {
  const [key, setKey] = useState<ActivityKey>('circles'), [s, setS] = useState<Settings>(activityOf('circles').start), [theta, setTheta] = useState(0);
  const [turned, setTurned] = useState(0), [playing, setPlaying] = useState(false), [shown, setShown] = useState(false), [taken, setTaken] = useState<ReadonlySet<Tip>>(new Set());
  const [guess, setGuess] = useState<string | null>(null), [texts, setTexts] = useState<Texts>(textsOf(s)), [typed, setTyped] = useState(false), [bad, setBad] = useState<Reading | null>(null);
  const [angle, setAngle] = useState<string | null>(null), [refused, setRefused] = useState(''), [more, setMore] = useState(false);
  const [lineSeen, setLineSeen] = useState(false);
  const drag = useRef<number | null>(null);

  const activity = activityOf(key), d = useMemo(() => discOf(s), [s]);
  const tips = useMemo(() => (key === 'swap' ? possibleTips(s) : [s.tip]), [key, s]);
  const curves = useMemo(() => tips.map((tip) => ({ tip, points: curve({ ...s, tip }) })), [s, tips]);
  // What answers a guess is shown after a guess, or after the activity's own action: a quarter turn, or one turn with the line moved.
  const hidden = guess !== null ? null : key === 'swap' && taken.size === 0 ? 'swap' : key === 'line' && s.lineMm !== 0 && !lineSeen ? 'line' : null;
  // Until then the diagram draws only as far as the cam has been turned, for the follower on the drawing.
  const clipped = hidden === 'swap' || (hidden === 'line' && s.tip === 'flat');
  const drawn = (hidden === 'swap' ? curves.filter((c) => c.tip === s.tip) : curves).map((c) => ({ ...c, points: clipped ? c.points.filter(([deg]) => deg <= theta + 1e-9) : c.points }));
  // In the third activity the table compares the three followers on the chosen line; the diagram keeps the one on the drawing.
  const tabled = useMemo(() => (key !== 'line' ? tips : possibleTips(s).filter((t) => hidden !== 'line' || t !== 'flat')), [key, s, tips, hidden]);
  const table = useMemo(() => (more ? tableRows(s, tabled) : []), [more, s, tabled]);
  const top = diagramTop(s, typed), lift = liftAt(s, theta);

  // A cam angle of a quarter turn or more, with the cam turned by hand or by Play, counts the follower on the drawing as tried.
  if (key === 'swap' && turned > 0 && reachedQuarter(theta) && !taken.has(s.tip)) setTaken(new Set([...taken, s.tip]));
  if (key === 'line' && !lineSeen && done.line(s.lineMm, turned)) setLineSeen(true);

  usePlayClock(playing, (seconds) => {
    const step = (seconds * 360) / PLAY_SECONDS_PER_TURN;
    setTheta((t) => wrapDeg(t + step)); setTurned((n) => n + step);
  });

  const hold = () => { setPlaying(false); setAngle(null); };
  /** Turn to a cam angle and count how far the cam went. */
  const turnTo = (next: number, by: number) => { setTheta(next); setTurned((n) => n + Math.abs(by)); };
  const key_ = (step: number) => { hold(); const next = stepTo(d, theta, step); turnTo(next, Math.min(wrapDeg(next - theta), wrapDeg(theta - next))); };
  const apply = (next: Settings, isTyped: boolean) => {
    const no = why(next);
    if (no) { setRefused(no); return; }
    setRefused(''); setBad(null); setS(next); setTexts(textsOf(next)); setTyped(isTyped);
  };
  const pickTip = (tip: Tip) => apply({ ...s, tip }, typed);
  const pickLine = (lineMm: number) => { hold(); setTurned(0); apply({ ...s, lineMm }, typed); };
  const start = (next: ActivityKey) => {
    const a = activityOf(next);
    hold(); setKey(next); setS(a.start); setTexts(textsOf(a.start)); setTheta(0); setTurned(0); setShown(false); setTaken(new Set()); setLineSeen(false); setGuess(null); setTyped(false); setBad(null); setRefused('');
  };
  const commit = () => {
    const r = read(texts, s.tip);
    if (!r.settings) { setBad(r); return; }
    setBad(null); setRefused(''); setS(r.settings); setTyped(true);
  };
  const scrub = (text: string) => {
    setAngle(text); setPlaying(false);
    const v = Number(text.trim().replace('−', '-'));
    if (text.trim() !== '' && Number.isFinite(v) && v >= 0 && v <= 360) setTheta(v);
  };

  // The hand on the drawing: the cam turns by the angle the pointer sweeps about O.
  const sweepOf = (e: PointerEvent<SVGSVGElement>) => {
    const svg = e.currentTarget, rect = svg.getBoundingClientRect(), [vx = 0, vy = 0, vw = 1] = (svg.getAttribute('viewBox') ?? '').split(' ').map(Number), scale = (rect.width || 1) / vw;
    return toDeg(Math.atan2(-(e.clientY - rect.top + vy * scale), e.clientX - rect.left + vx * scale));
  };
  const pointer = {
    onPointerDown: (e: PointerEvent<SVGSVGElement>) => { e.currentTarget.setPointerCapture(e.pointerId); hold(); drag.current = sweepOf(e); },
    onPointerMove: (e: PointerEvent<SVGSVGElement>) => {
      if (drag.current === null) return;
      const now = sweepOf(e), by = wrapDeg(now - drag.current + 180) - 180;
      drag.current = now; setTheta((t) => wrapDeg(t + by)); setTurned((n) => n + Math.abs(by));
    },
    onPointerUp: () => { if (drag.current !== null) { drag.current = null; setTheta((t) => snap(d, t)); } },
    onPointerCancel: () => { drag.current = null; },
  };
  const rangeKeys = (e: KeyboardEvent<HTMLInputElement>) => {
    const step = { ArrowRight: KEY_STEP_DEG.arrow, ArrowUp: KEY_STEP_DEG.arrow, ArrowLeft: -KEY_STEP_DEG.arrow, ArrowDown: -KEY_STEP_DEG.arrow, PageUp: KEY_STEP_DEG.page, PageDown: -KEY_STEP_DEG.page }[e.key];
    if (step !== undefined) { e.preventDefault(); key_(step); }
  };
  const space = (e: KeyboardEvent) => { if (e.key === ' ' && (e.target as HTMLInputElement).type === 'range') { e.preventDefault(); hold(); setPlaying(!playing); } };

  const circlesDone = done.circles(turned, shown), lineDone = done.line(s.lineMm, turned);
  const says = key === 'circles' ? (circlesDone ? circlesSentence(s) : '') : key === 'swap' ? (turned > 0 && !hidden ? swapSentence(s, theta) : '') : lineDone ? lineSentence(s) : '';
  const event = eventAngles(d).find((x) => Math.min(wrapDeg(x.deg - theta), wrapDeg(theta - x.deg)) < 1e-6);
  const [nextKey, nextText] = NEXT[key];
  const angleText = plain(theta, 1) + '°';
  const span = d.lowestAngle === undefined || d.highestAngle === undefined ? 'The follower does not move.'
    : `Rising from ${plain(wrapDeg(toDeg(d.lowestAngle)), 1)}° to ${plain(wrapDeg(toDeg(d.highestAngle)), 1)}°, returning from there to ${plain(wrapDeg(toDeg(d.lowestAngle)), 1)}°.`;
  const summary = `Displacement against cam angle. ${span} At ${angleText} the ${TIP_NAME[s.tip]} is ${fig(lift, 2)} mm up.`;

  return <section className="try-velocity c01-try" data-testid="c01-experiment" aria-label="A disc cam and its follower" data-activity={key} data-theta={theta.toFixed(2)} onKeyDown={space}>
    <nav className="c01-steps" aria-label="Activities">{ACTIVITIES.map((a, i) => <Button key={a.key} tone={a.key === key ? 'primary' : 'secondary'} aria-current={a.key === key ? 'step' : undefined} onClick={() => { if (a.key !== key) start(a.key); }}>{i + 1}. {a.name}</Button>)}</nav>
    <p className="vel-instruction" data-testid="c01-instruction">{activity.instruction}</p>

    <div className="c01-stage">
      <div className="c01-cam-side">
        <CamDrawing s={s} thetaDeg={theta} curves={key === 'circles' && shown} handle label={stageText(s, theta)} testId="c01-cam" onPointer={pointer} />
        <div className="vel-handle">
          <label htmlFor="c01-angle">Cam angle: <span data-testid="c01-angle-text">{angleText}</span></label>
          <input id="c01-angle" type="range" min={0} max={360} step={1} value={theta} aria-valuetext={angleText} onKeyDown={rangeKeys}
            onChange={(e) => { const v = Number(e.target.value); hold(); turnTo(v, v - theta); }} />
        </div>
      </div>
      <div>
        <LinePlot testId="c01-diagram" height={240}
          x={{ name: 'Cam angle', unit: 'degrees', min: 0, max: 360, step: 30 }} y={{ name: 'Displacement', unit: 'mm', min: 0, max: top, step: 5 }}
          series={drawn.map((c) => ({ name: capital(TIP_NAME[c.tip]), points: c.points }))}
          lines={eventAngles(d).map((x) => ({ axis: 'x' as const, at: x.deg, label: x.kind }))}
          cursor={{ x: theta, ys: [lift] }} summary={summary} />
        <p className="vel-note" data-testid="c01-span">{span}</p>
        {clipped ? <p className="vel-note" data-testid="c01-partial">The diagram draws as far as you have turned the cam, until {hidden === 'swap' ? 'your guess or a quarter turn' : 'your guess or one full turn'}.</p> : null}
      </div>
    </div>
    <p className="vel-observation" role="status" data-testid="c01-says">{says}</p>
    {event && !(hidden === 'line' && clipped) ? <p className="vel-note" role="status" data-testid="c01-event">{stateSentence(event.kind, d)}</p> : null}
    {refused ? <p className="gear-feedback" role="alert" data-testid="c01-refused">{refused}</p> : null}

    <div className="vel-controls">
      {key === 'circles' ? <Button aria-pressed={shown} onClick={() => setShown(true)} data-testid="c01-show">Show the circles</Button> : null}
      <Button tone="primary" onClick={() => { setAngle(null); setPlaying(!playing); }} data-testid="c01-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={() => start(key)} data-testid="c01-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      {nextKey ? <Button className="vel-next" onClick={() => start(nextKey)} data-testid="c01-next">{nextText}</Button> : <Link className="gear-link vel-next" to="/lab/C01/solve" data-testid="c01-next">{nextText}</Link>}
    </div>

    <div className="gear-controls">
      {key === 'swap' ? <Choice name="c01-tip" legend="Follower" options={TIPS.map((t) => [t, capital(TIP_NAME[t])] as const)} value={s.tip} onPick={pickTip} /> : null}
      {key === 'line' ? <Choice name="c01-line" legend="Follower’s line" options={LINE_CHOICES.map((c) => [c.mm, c.text] as const)} value={s.lineMm} onPick={pickLine} /> : null}
      {GUESSES[key] ? <Choice name="c01-guess" legend={`My guess: ${activity.guess!}`} options={GUESSES[key]!.map((o) => [o, o] as const)} value={guess} onPick={setGuess} /> : null}
    </div>

    <details className="vel-more" onToggle={(e) => setMore(e.currentTarget.open)}><summary>More</summary><div className="vel-more-body">
      <dl className="vel-numbers" aria-label="The circles of this cam" data-testid="c01-circles">{circleFigures(s).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
      {gapSentence(s) ? <p data-testid="c01-gap">{gapSentence(s)}</p> : null}
      {key === 'line' && !(hidden === 'line' && clipped) ? <p data-testid="c01-extremes">{extremeSentence(s)}</p> : null}
      {key === 'line' ? <p data-testid="c01-touch">{touchSentence(s)}</p> : null}
      <p>Heights of the trace point above the turning centre: knife edge y = −q cos θ + √(R² − (e − q sin θ)²); roller, the same with R + Rr in place of R; flat face y = R − q cos θ. In line the lift is 2q.</p>
      {hidden === 'swap' ? <p data-testid="c01-held">The table of the three followers appears after your guess, or once you have turned the cam a quarter turn.</p> : null}
      {hidden === 'line' ? <p data-testid="c01-held">The flat face’s values appear after your guess, or after one full turn with the line moved.</p> : null}
      {more && hidden !== 'swap' ? <PlotTable testId="c01-table" caption="Displacement every 30 degrees and at the lowest and highest positions"
        columns={['Cam angle', ...tabled.map((t) => `${capital(TIP_NAME[t])} (mm)`), 'Position']}
        rows={table.map((r) => [plain(r.thetaDeg, 1) + '°', ...r.values.map((v) => (v === null ? '—' : fig(v, 2))), r.note])} /> : null}

      <div className="vel-controls">
        {[-KEY_STEP_DEG.page, -1, 1, KEY_STEP_DEG.page].map((step) => <Button key={step} onClick={() => key_(step)} data-testid={`c01-step${step}`}>{step < 0 ? 'Back' : 'Forward'} {Math.abs(step)}°</Button>)}
      </div>
      <label className="c01-field">Exact cam angle (degrees)<input type="text" inputMode="decimal" value={angle ?? plain(theta, 2)} onChange={(e) => scrub(e.target.value)} data-testid="c01-exact" /></label>
      {key !== 'swap' ? <Choice name="c01-tip-more" legend="Follower" options={TIPS.map((t) => [t, capital(TIP_NAME[t])] as const)} value={s.tip} onPick={pickTip} /> : null}

      <form className="c01-sizes" aria-label="Change the sizes" onSubmit={(e) => { e.preventDefault(); commit(); }}>
        <h2>Change the sizes</h2>
        {FIELDS.filter(([f]) => f !== 'roller' || s.tip === 'roller').map(([f, label]) => <label key={f} className="c01-field">{label} (mm)
          <input type="text" inputMode={f === 'line' ? 'text' : 'numeric'} value={texts[f]} aria-invalid={bad?.errors[f] ? true : undefined} onChange={(e) => setTexts({ ...texts, [f]: e.target.value })} onBlur={commit} data-testid={`c01-size-${f}`} />
          {bad?.errors[f] ? <span className="gear-error">{bad.errors[f]}</span> : null}</label>)}
        <Button type="submit">Use these sizes</Button>
        {bad ? <p className="gear-error" role="alert" data-testid="c01-sizes-error">{bad.message ? bad.message + ' ' : ''}The drawing shows the previous cam. So do the diagram and the numbers.</p> : null}
      </form>
      <p className="vel-note">On the drawing: disc radius {s.discMm} mm, its centre {s.offCentreMm} mm from the turning centre{s.tip === 'roller' ? `, roller radius ${s.rollerMm} mm` : ''}, follower {lineLabelText(s)}.</p>
      <p className="vel-note">Play turns the cam once in {PLAY_SECONDS_PER_TURN} seconds; this topic has no cam speed. Perfect rigid parts that always touch. Draft content, faculty review pending.</p>
    </div></details>
  </section>;
}
