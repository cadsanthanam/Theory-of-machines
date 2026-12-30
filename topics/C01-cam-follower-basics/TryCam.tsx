// C01 Experiment: one disc cam, its displacement diagram and three activities (topic SSOT 3.3 and 4). Every number and every position comes
// from model.ts through view.ts; this file holds the choices, turns the cam and shows the sentences. It solves nothing.
import { useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { cardName, LAB_CASES, labStart } from './content';
import type { LabId } from './content';
import { CamDrawing } from './Rig';
import type { Tip } from './model';
import {
  ACTIVITIES, KEY_STEP_DEG, LINE_CHOICES, PLAY_SECONDS_PER_TURN, SIDE_HEADERS, TIPS, TIP_NAME,
  bandAreas, riseSentence, sideRows, tipGapSentence,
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

/** The Experiment: its three activities, or the cam of one written problem when the address names it (?case=). */
export function TryCam() {
  const [search] = useSearchParams(), asked = search.get('case');
  const labCase = LAB_CASES.find((c) => c === asked) ?? null;
  return <Stage key={labCase ?? 'activities'} labCase={labCase} unopened={asked !== null && labCase === null} />;
}

function Stage({ labCase, unopened }: { labCase: LabId | null; unopened: boolean }) {
  const [first] = useState<Settings>(() => (labCase ? labStart(labCase) : activityOf('circles').start));
  const [key, setKey] = useState<ActivityKey>('circles'), [s, setS] = useState<Settings>(first), [theta, setTheta] = useState(0);
  const [explored, setExplored] = useState<ReadonlySet<ActivityKey>>(new Set());
  const [turned, setTurned] = useState(0), [playing, setPlaying] = useState(false), [shown, setShown] = useState(false), [taken, setTaken] = useState<ReadonlySet<Tip>>(new Set());
  const [guess, setGuess] = useState<string | null>(null), [texts, setTexts] = useState<Texts>(textsOf(s)), [typed, setTyped] = useState(false), [bad, setBad] = useState<Reading | null>(null);
  const [angle, setAngle] = useState<string | null>(null), [refused, setRefused] = useState(''), [more, setMore] = useState(false);
  const [lineSeen, setLineSeen] = useState(false);
  const drag = useRef<number | null>(null);

  const activity = activityOf(key), d = useMemo(() => discOf(s), [s]);
  // The activity on the screen; none while a problem's cam is shown.
  const step = labCase ? null : key;
  const tips = useMemo(() => (step === null || step === 'swap' ? possibleTips(s) : [s.tip]), [step, s]);
  const curves = useMemo(() => tips.map((tip) => ({ tip, points: curve({ ...s, tip }) })), [s, tips]);
  // What answers a guess is shown after a guess, or after the activity's own action: a quarter turn, or one turn with the line moved.
  const hidden = guess !== null ? null : step === 'swap' && taken.size === 0 ? 'swap' : step === 'line' && s.lineMm !== 0 && !lineSeen ? 'line' : null;
  // The flat face’s rows of the two sides also wait in line: activity 3 starts there, and 10 mm each side is what its guess asks about.
  const sidesHeld = step === 'line' && guess === null && !lineSeen;
  // Until then the diagram draws only as far as the cam has been turned, for the follower on the drawing.
  const clipped = hidden === 'swap' || (hidden === 'line' && s.tip === 'flat');
  const drawn = (hidden === 'swap' ? curves.filter((c) => c.tip === s.tip) : curves).map((c) => ({ ...c, points: clipped ? c.points.filter(([deg]) => deg <= theta + 1e-9) : c.points }));
  // In the third activity the table compares the three followers on the chosen line; the diagram keeps the one on the drawing.
  const tabled = useMemo(() => (step !== 'line' ? tips : possibleTips(s).filter((t) => hidden !== 'line' || t !== 'flat')), [step, s, tips, hidden]);
  const table = useMemo(() => (more ? tableRows(s, tabled) : []), [more, s, tabled]);
  // A problem's cam may lift more than the fixed 25 mm, so its diagram is as tall as the tallest of its followers needs.
  const top = labCase ? Math.max(...tips.map((tip) => diagramTop({ ...s, tip }, true))) : diagramTop(s, typed), lift = liftAt(s, theta);
  // Dots on the lowest and highest positions of the follower on the drawing, as far as its curve is drawn.
  const dots = eventAngles(d).filter((x) => !clipped || x.deg <= theta + 1e-9).map((x) => [x.deg, liftAt(s, x.deg)] as const);

  // A cam angle of a quarter turn or more, with the cam turned by hand or by Play, counts the follower on the drawing as tried.
  if (step === 'swap' && turned > 0 && reachedQuarter(theta) && !taken.has(s.tip)) setTaken(new Set([...taken, s.tip]));
  if (step === 'line' && !lineSeen && done.line(s.lineMm, turned)) setLineSeen(true);
  // An activity whose action has been done is marked as explored, and stays marked while the page is open.
  const finished = step === 'circles' ? done.circles(turned, shown) : step === 'swap' ? done.swap(taken) : step === 'line' ? done.line(s.lineMm, turned) : false;
  if (finished && !explored.has(key)) setExplored(new Set([...explored, key]));

  usePlayClock(playing, (seconds) => {
    const step = (seconds * 360) / PLAY_SECONDS_PER_TURN;
    setTheta((t) => wrapDeg(t + step)); setTurned((n) => n + step);
  });

  const hold = () => { setPlaying(false); setAngle(null); };
  /** Turn to a cam angle and count how far the cam went. */
  const turnTo = (next: number, by: number) => { setTheta(next); setTurned((n) => n + Math.abs(by)); };
  const key_ = (deg: number) => { hold(); const next = stepTo(d, theta, deg); turnTo(next, Math.min(wrapDeg(next - theta), wrapDeg(theta - next))); };
  const apply = (next: Settings, isTyped: boolean) => {
    const no = why(next);
    if (no) { setRefused(no); return; }
    setRefused(''); setBad(null); setS(next); setTexts(textsOf(next)); setTyped(isTyped);
  };
  const pickTip = (tip: Tip) => apply({ ...s, tip }, typed);
  const pickLine = (lineMm: number) => { hold(); setTurned(0); apply({ ...s, lineMm }, typed); };
  const start = (next: ActivityKey) => {
    const a = labCase ? first : activityOf(next).start;
    hold(); setKey(next); setS(a); setTexts(textsOf(a)); setTheta(0); setTurned(0); setShown(false); setTaken(new Set()); setLineSeen(false); setGuess(null); setTyped(false); setBad(null); setRefused('');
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
    // The drawing's own screen matrix allows for its border, so O is taken where it is drawn.
    const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(e.currentTarget.getScreenCTM()!.inverse());
    return toDeg(Math.atan2(-at.y, at.x));
  };
  const pointer = {
    onPointerDown: (e: PointerEvent<SVGSVGElement>) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); hold(); drag.current = sweepOf(e); },
    onPointerMove: (e: PointerEvent<SVGSVGElement>) => {
      if (drag.current === null) return;
      const now = sweepOf(e), by = wrapDeg(now - drag.current + 180) - 180;
      drag.current = now; setTheta((t) => wrapDeg(t + by)); setTurned((n) => n + Math.abs(by));
    },
    onPointerUp: () => { if (drag.current !== null) { drag.current = null; setTheta((t) => snap(d, t)); } },
    onPointerCancel: () => { drag.current = null; },
  };
  const rangeKeys = (e: KeyboardEvent<HTMLInputElement>) => {
    const by = { ArrowRight: KEY_STEP_DEG.arrow, ArrowUp: KEY_STEP_DEG.arrow, ArrowLeft: -KEY_STEP_DEG.arrow, ArrowDown: -KEY_STEP_DEG.arrow, PageUp: KEY_STEP_DEG.page, PageDown: -KEY_STEP_DEG.page }[e.key];
    if (by !== undefined) { e.preventDefault(); key_(by); }
  };
  const space = (e: KeyboardEvent) => { if (e.key === ' ' && (e.target as HTMLInputElement).type === 'range') { e.preventDefault(); hold(); setPlaying(!playing); } };

  const circlesDone = done.circles(turned, shown), lineDone = done.line(s.lineMm, turned);
  const says = step === null ? `${extremeSentence(s)} ${riseSentence(s)}` : step === 'circles' ? (circlesDone ? circlesSentence(s) : '') : step === 'swap' ? (turned > 0 && !hidden ? swapSentence(s, theta) : '') : lineDone ? lineSentence(s) : '';
  const event = eventAngles(d).find((x) => Math.min(wrapDeg(x.deg - theta), wrapDeg(theta - x.deg)) < 1e-6);
  const [nextKey, nextText] = NEXT[key];
  const angleText = plain(theta, 1) + '°';
  const span = d.lowestAngle === undefined || d.highestAngle === undefined ? 'The follower does not move.'
    : `Rising from ${plain(wrapDeg(toDeg(d.lowestAngle)), 1)}° to ${plain(wrapDeg(toDeg(d.highestAngle)), 1)}°, returning from there to ${plain(wrapDeg(toDeg(d.lowestAngle)), 1)}°.`;
  const summary = `Displacement against cam angle. ${span} The rise and the return are shaded. At ${angleText} the ${TIP_NAME[s.tip]} is ${fig(lift, 2)} mm up.`;

  return <section className="try-velocity c01-try" data-testid="c01-experiment" aria-label="A disc cam and its follower" data-activity={key} data-theta={theta.toFixed(2)} onKeyDown={space}>
    {labCase ? <p className="vel-instruction" data-testid="c01-case">The cam of <strong>{cardName(labCase)}</strong>. Turn it and read the diagram. <Link className="gear-link" to="/lab/C01/experiment">Back to the three activities</Link></p> : <>
      <nav className="c01-steps" aria-label="Activities">{ACTIVITIES.map((a, i) => <Button key={a.key} tone={a.key === key ? 'primary' : 'secondary'} aria-current={a.key === key ? 'step' : undefined} onClick={() => { if (a.key !== key) start(a.key); }}>{i + 1}. {a.name}{explored.has(a.key) ? <span className="c01-explored" data-testid={'c01-explored-' + a.key}> ✓ explored</span> : null}</Button>)}</nav>
      <p className="vel-instruction" data-testid="c01-instruction">{activity.instruction}</p>
    </>}
    {unopened ? <p className="gear-feedback" role="alert" data-testid="c01-bad-case">This case cannot be opened. The preset is shown instead.</p> : null}

    <div className="c01-stage">
      <div className="c01-cam-side">
        <CamDrawing s={s} thetaDeg={theta} curves={step === null || (step === 'circles' && shown)} handle label={stageText(s, theta)} testId="c01-cam" onPointer={pointer} />
        <div className="vel-handle">
          <label htmlFor="c01-angle">Cam angle: <span data-testid="c01-angle-text">{angleText}</span></label>
          <input id="c01-angle" type="range" min={0} max={360} step={1} value={theta} aria-valuetext={angleText} onKeyDown={rangeKeys}
            onChange={(e) => { const v = Number(e.target.value); hold(); turnTo(v, v - theta); }} />
        </div>
      </div>
      <div>
        <LinePlot testId="c01-diagram" height={240}
          x={{ name: 'Cam angle', unit: 'degrees', min: 0, max: 360, step: 30 }} y={{ name: 'Displacement', unit: 'mm', min: 0, max: top, step: 5 }}
          series={drawn.map((c) => ({ name: capital(TIP_NAME[c.tip]), points: c.points, faint: drawn.length > 1 && c.tip !== s.tip, ...(c.tip === s.tip ? { dots } : {}) }))}
          areas={bandAreas(d, top)}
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
      {step === 'circles' ? <Button aria-pressed={shown} onClick={() => setShown(true)} data-testid="c01-show">Show the circles</Button> : null}
      <Button tone="primary" onClick={() => { setAngle(null); setPlaying(!playing); }} data-testid="c01-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={() => start(key)} data-testid="c01-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      {labCase ? <Link className="gear-link vel-next" to={labCase === 'P106' ? '/lab/C01/assessment' : '/lab/C01/solve'} data-testid="c01-next">{labCase === 'P106' ? 'Back to the questions' : 'Back to the solved problems'}</Link> : nextKey ? <Button className="vel-next" onClick={() => start(nextKey)} data-testid="c01-next">{nextText}</Button> : <Link className="gear-link vel-next" to="/lab/C01/solve" data-testid="c01-next">{nextText}</Link>}
    </div>

    <div className="gear-controls">
      {step === null || step === 'swap' ? <Choice name="c01-tip" legend="Follower" options={TIPS.map((t) => [t, capital(TIP_NAME[t])] as const)} value={s.tip} onPick={pickTip} /> : null}
      {step === 'line' ? <Choice name="c01-line" legend="Follower’s line" options={LINE_CHOICES.map((c) => [c.mm, c.text] as const)} value={s.lineMm} onPick={pickLine} /> : null}
      {step && GUESSES[step] ? <Choice name="c01-guess" legend={`My guess: ${activity.guess!}`} options={GUESSES[step]!.map((o) => [o, o] as const)} value={guess} onPick={setGuess} /> : null}
    </div>

    <details className="vel-more" onToggle={(e) => setMore(e.currentTarget.open)}><summary>More</summary><div className="vel-more-body">
      <dl className="vel-numbers" aria-label="The circles of this cam" data-testid="c01-circles">{circleFigures(s).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
      {gapSentence(s) ? <p data-testid="c01-gap">{gapSentence(s)}</p> : null}
      {step === 'swap' && !hidden && tipGapSentence(s) ? <p data-testid="c01-tip-gap">{tipGapSentence(s)}</p> : null}
      {step === 'line' && !(hidden === 'line' && clipped) ? <p data-testid="c01-extremes">{extremeSentence(s)}</p> : null}
      {step === 'line' ? <p data-testid="c01-touch">{touchSentence(s)}</p> : null}
      {more && step === 'line' ? <PlotTable testId="c01-sides" caption="The line moved 10 mm to each side" columns={[...SIDE_HEADERS]} rows={sideRows(s, sidesHeld ? tabled.filter((t) => t !== 'flat') : tabled).map((r) => [...r])} /> : null}
      <p>Heights of the trace point above the turning centre: knife edge y = −q cos θ + √(R² − (e − q sin θ)²); roller, the same with R + Rr in place of R; flat face y = R − q cos θ. In line the lift is 2q.</p>
      {hidden === 'swap' ? <p data-testid="c01-held">The table of the three followers appears after your guess, or once you have turned the cam a quarter turn.</p> : null}
      {hidden === 'line' ? <p data-testid="c01-held">The flat face’s values appear after your guess, or after one full turn with the line moved.</p> : null}
      {sidesHeld && hidden !== 'line' && more ? <p data-testid="c01-sides-held">The flat face’s rows with the line moved to each side appear after your guess, or after one full turn with the line moved.</p> : null}
      {more && hidden !== 'swap' ? <PlotTable testId="c01-table" caption="Displacement every 30 degrees and at the lowest and highest positions"
        columns={['Cam angle', ...tabled.map((t) => `${capital(TIP_NAME[t])} (mm)`), 'Position']}
        rows={table.map((r) => [plain(r.thetaDeg, 1) + '°', ...r.values.map((v) => (v === null ? '—' : fig(v, 2))), r.note])} /> : null}

      <div className="vel-controls">
        {[-KEY_STEP_DEG.page, -1, 1, KEY_STEP_DEG.page].map((step) => <Button key={step} onClick={() => key_(step)} data-testid={`c01-step${step}`}>{step < 0 ? 'Back' : 'Forward'} {Math.abs(step)}°</Button>)}
      </div>
      <label className="c01-field">Exact cam angle (degrees)<input type="text" inputMode="decimal" value={angle ?? plain(theta, 2)} onChange={(e) => scrub(e.target.value)} data-testid="c01-exact" /></label>
      {step === 'circles' || step === 'line' ? <Choice name="c01-tip-more" legend="Follower" options={TIPS.map((t) => [t, capital(TIP_NAME[t])] as const)} value={s.tip} onPick={pickTip} /> : null}

      {labCase ? null : <form className="c01-sizes" aria-label="Change the sizes" onSubmit={(e) => { e.preventDefault(); commit(); }}>
        <h2>Change the sizes</h2>
        {FIELDS.filter(([f]) => f !== 'roller' || s.tip === 'roller').map(([f, label]) => <label key={f} className="c01-field">{label} (mm)
          <input type="text" inputMode={f === 'line' ? 'text' : 'numeric'} value={texts[f]} aria-invalid={bad?.errors[f] ? true : undefined} onChange={(e) => setTexts({ ...texts, [f]: e.target.value })} onBlur={commit} data-testid={`c01-size-${f}`} />
          {bad?.errors[f] ? <span className="gear-error">{bad.errors[f]}</span> : null}</label>)}
        <Button type="submit">Use these sizes</Button>
        {bad ? <p className="gear-error" role="alert" data-testid="c01-sizes-error">{bad.message ? bad.message + ' ' : ''}The drawing shows the previous cam. So do the diagram and the numbers.</p> : null}
      </form>}
      <p className="vel-note">On the drawing: disc radius {s.discMm} mm, its centre {s.offCentreMm} mm from the turning centre{s.tip === 'roller' ? `, roller radius ${s.rollerMm} mm` : ''}, follower {lineLabelText(s)}.</p>
      <p className="vel-note">Play turns the cam once in {PLAY_SECONDS_PER_TURN} seconds; this topic has no cam speed. Perfect rigid parts that always touch. Draft content, faculty review pending.</p>
    </div></details>
  </section>;
}
