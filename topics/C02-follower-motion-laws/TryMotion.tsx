// C02 Experiment: one motion program, its diagram and three activities (topic SSOT 3.3 and 4). Every number comes from model.ts through
// view.ts; this file holds the choices, turns the cam angle and shows the sentences. It solves nothing. No cam shape is computed here: the
// chapter's cam is drawn from a fixed file while the program is the chapter's.
import { useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { cardName, COMPARES, LAB_CASES, labStart } from './content';
import type { LabId } from './content';
import { FollowerDrawing, turnCentre } from './Rig';
import { LAWS } from './model';
import type { LawKey } from './model';
import {
  ACTIVITIES, bottomDeg, bottomSentence, done, EXPERIMENT_LAWS, FIFTH_LAW_CHOICE, fig, joinDeg, joinRows, jumpLines, jumps, jumpSentence, LAW_NAME, lawRows, lawSentence,
  FACTOR_HEADERS, factorRows, marks, motionOf, NEXT_QUANTITY, otherSpeed, plain, plotPoints, QUANTITY_NAME, range, read, readSentence, riseCurve, segmentBands, slowedText, snap, speedText, SPEEDS, START,
  stateSentence, stepTo, tableRows, textsOf, tile, timesSentence, UNIT, unitCurve, wrapDeg,
} from './view';
import type { ActivityKey, Quantity, Reading, Settings, SpeedUnit, Texts } from './view';
import './lab.css';

const capital = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const NEXT: Record<ActivityKey, readonly [ActivityKey | null, string]> = { read: ['laws', 'Next: four laws'], laws: ['jumps', 'Next: find the jumps'], jumps: [null, 'Next: solved problems'] };
const GUESSES: Partial<Record<ActivityKey, readonly string[]>> = {
  laws: ['Uniform velocity', 'Simple harmonic', 'Uniform acceleration and retardation', 'Cycloidal'], jumps: ['Yes, it jumps', 'No, it does not'],
};
const FIELDS: readonly (readonly [keyof Texts, string])[] = [['lift', 'Lift (mm)'], ['rise', 'Angle of the rise (degrees)'], ['top', 'Wait at the top (degrees)'], ['back', 'Angle of the return (degrees)'], ['rpm', 'Cam speed']];
const activityOf = (key: ActivityKey) => ACTIVITIES.find((a) => a.key === key)!;

function Choice<T extends string>({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}
const lawOptions = EXPERIMENT_LAWS.map((l) => [l, capital(LAW_NAME[l])] as const);

/** The Experiment: its three activities, or the motion of one written problem when the address names it (?case=). */
export function TryMotion() {
  const [search] = useSearchParams(), asked = search.get('case');
  const labCase = LAB_CASES.find((c) => c === asked) ?? null;
  return <Stage key={labCase ?? 'activities'} labCase={labCase} unopened={asked !== null && labCase === null} />;
}

/** The fields as text, the speed in the unit chosen. */
const fieldsOf = (s: Settings, unit: SpeedUnit): Texts => ({ ...textsOf(s), rpm: speedText(s.rpm, unit) });

function Stage({ labCase, unopened }: { labCase: LabId | null; unopened: boolean }) {
  const [first] = useState<Settings>(() => (labCase ? labStart(labCase) : START));
  const [key, setKey] = useState<ActivityKey>('read'), [s, setS] = useState<Settings>(first), [theta, setTheta] = useState(0), [q, setQ] = useState<Quantity>('s');
  const [turned, setTurned] = useState(0), [playing, setPlaying] = useState(false), [seen, setSeen] = useState<ReadonlySet<LawKey>>(new Set()), [stepped, setStepped] = useState<ReadonlySet<LawKey>>(new Set());
  const [unit, setUnit] = useState<SpeedUnit>('rev/min'), [explored, setExplored] = useState<ReadonlySet<ActivityKey>>(new Set());
  // A problem's motion may be larger than the fixed ranges of the activities, so its diagram finds its own.
  const [guess, setGuess] = useState<string | null>(null), [texts, setTexts] = useState<Texts>(fieldsOf(first, 'rev/min')), [typed, setTyped] = useState(labCase !== null), [bad, setBad] = useState<Reading | null>(null);
  const [angle, setAngle] = useState<string | null>(null), [more, setMore] = useState(false), [walked, setWalked] = useState(false);
  const drag = useRef<number | null>(null);
  // The activity on the screen; none while a problem's motion is shown.
  const doing = labCase ? null : key, compares = labCase !== null && COMPARES.includes(labCase);

  const activity = activityOf(key), motion = useMemo(() => motionOf(s), [s]);
  const points = useMemo(() => plotPoints(s, q), [s, q]), connectors = useMemo(() => jumpLines(s, q), [s, q]), dots = useMemo(() => marks(s, q), [s, q]);
  const table = useMemo(() => (more ? tableRows(s) : []), [more, s]);
  const joinsShown = doing === 'jumps' || labCase !== null;
  const jerkPoints = useMemo(() => (more && joinsShown ? plotPoints(s, 'j') : []), [more, joinsShown, s]);
  const [low, high] = range(s, q, typed), now = tile(s, theta, q), atStart = Math.min(theta, 360 - theta) < 1e-6;

  // What counts for the activities is what has been on the screen.
  if (doing === 'laws' && q !== 's' && !seen.has(s.riseLaw)) setSeen(new Set([...seen, s.riseLaw]));
  if (doing === 'jumps' && q === 'a' && turned > 0 && atStart && !stepped.has(s.riseLaw)) setStepped(new Set([...stepped, s.riseLaw]));
  if (doing === 'jumps' && turned > 0 && atStart && !walked) setWalked(true);
  // An activity whose action has been done is marked as explored, and stays marked while the page is open.
  const finished = doing === 'read' ? done.read(turned) : doing === 'laws' ? done.laws(seen) : doing === 'jumps' ? done.jumps(stepped) : false;
  if (finished && !explored.has(key)) setExplored(new Set([...explored, key]));

  // What answers a guess is shown after a guess, or after the activity's own action: showing a law's velocity, or stepping onto the start of the rise.
  const lawsHeld = doing === 'laws' && guess === null && seen.size === 0;
  const riseHeld = doing === 'jumps' && guess === null && !walked && s.riseLaw === 'cycloidal';

  const hold = () => { setPlaying(false); setAngle(null); };
  /** Move by so many degrees, stopping on a join that would be passed. */
  const move = (by: number) => { const next = stepTo(s, theta, by); setTheta(next); setTurned((n) => n + Math.min(wrapDeg(next - theta), wrapDeg(theta - next))); };
  usePlayClock(playing, (seconds) => move((seconds * 360) / SPEEDS.turnSeconds));
  const step = (by: number) => { hold(); move(by); };
  const apply = (next: Settings, isTyped: boolean) => { setS(next); setTexts(fieldsOf(next, unit)); setTyped(isTyped); setBad(null); };
  const start = (nextKey: ActivityKey) => {
    const a = activityOf(nextKey);
    hold(); setKey(nextKey); apply(first, labCase !== null); setTheta(a.startDeg); setQ(a.quantity); setTurned(0); setSeen(new Set()); setStepped(new Set()); setWalked(false); setGuess(null);
  };
  const pickUnit = (next: SpeedUnit) => { setUnit(next); setTexts({ ...texts, rpm: speedText(s.rpm, next) }); };
  const commit = () => {
    const r = read(texts, s, unit);
    if (!r.settings) { setBad(r); return; }
    hold(); apply(r.settings, true);
  };
  const scrub = (text: string) => {
    setAngle(text); setPlaying(false);
    const v = Number(text.trim().replace('−', '-'));
    if (text.trim() !== '' && Number.isFinite(v) && v >= 0 && v <= 360) { setTurned((n) => n + Math.abs(v - theta)); setTheta(v); }
  };

  // The hand on the dial: the cam angle follows the angle the pointer sweeps about the dial's centre.
  const sweepOf = (e: PointerEvent<SVGSVGElement>) => {
    // The drawing's own screen matrix allows for its border, so O is taken where it is drawn.
    const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(e.currentTarget.getScreenCTM()!.inverse()), centre = turnCentre(s);
    return (Math.atan2(-(at.y - centre.y), at.x - centre.x) * 180) / Math.PI;
  };
  const pointer = {
    onPointerDown: (e: PointerEvent<SVGSVGElement>) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); hold(); drag.current = sweepOf(e); },
    onPointerMove: (e: PointerEvent<SVGSVGElement>) => {
      if (drag.current === null) return;
      const at = sweepOf(e), by = wrapDeg(at - drag.current + 180) - 180;
      drag.current = at; setTheta((t) => wrapDeg(t + by)); setTurned((n) => n + Math.abs(by));
    },
    onPointerUp: () => { if (drag.current !== null) { drag.current = null; setTheta((t) => snap(s, t)); } },
    onPointerCancel: () => { drag.current = null; },
  };
  const rangeKeys = (e: KeyboardEvent<HTMLInputElement>) => {
    const by = { ArrowRight: SPEEDS.arrowDeg, ArrowUp: SPEEDS.arrowDeg, ArrowLeft: -SPEEDS.arrowDeg, ArrowDown: -SPEEDS.arrowDeg, PageUp: SPEEDS.pageDeg, PageDown: -SPEEDS.pageDeg }[e.key];
    if (by !== undefined) { e.preventDefault(); step(by); }
  };
  const space = (e: KeyboardEvent) => { if (e.key === ' ' && (e.target as HTMLInputElement).type === 'range') { e.preventDefault(); hold(); setPlaying(!playing); } };

  const says = doing === null ? readSentence(s) : doing === 'read' ? (done.read(turned) ? readSentence(s) : '')
    : doing === 'laws' ? (q !== 's' ? lawSentence(s) : '')
      : turned > 0 && atStart ? jumpSentence(s) : '';
  const state = (doing === 'jumps' && atStart && turned > 0) || (riseHeld && theta <= s.riseDeg + 1e-6) ? '' : stateSentence(s, theta);
  const [nextKey, nextText] = NEXT[key];
  const angleText = plain(theta, 1) + '°';
  const segment = segmentBands(s).findIndex((b) => theta >= b.fromDeg - 1e-6 && theta < b.toDeg - 1e-6);
  const notFinite = jumps(s, q).filter((j) => j.notFinite);
  // Each plot describes its own quantity, and only the one with the cursor says where the cursor is.
  const summary = (quantity: Quantity, cursor: boolean) => `${QUANTITY_NAME[quantity]} against cam angle. ${readSentence(s)}${cursor ? ` At ${angleText}: ${tile(s, theta, quantity).text}.` : ''}`;

  const diagram = (quantity: Quantity, series: readonly (readonly [number, number] | null)[], testId: string, extra: boolean) => {
    const [lo, hi] = range(s, quantity, typed);
    // While the guess about the cycloidal jump is open, its acceleration and jerk are not drawn over the rise.
    const open = (deg: number) => !(riseHeld && (quantity === 'a' || quantity === 'j') && (deg <= s.riseDeg + 1e-6 || deg >= 360 - 1e-6));
    const cut = (list: readonly (readonly [number, number] | null)[]) => list.map((p) => (p && open(p[0]) ? p : null));
    return <LinePlot testId={testId} height={260}
      x={{ name: 'Cam angle', unit: 'degrees', min: 0, max: 360, step: 30 }} y={{ name: QUANTITY_NAME[quantity], unit: UNIT[quantity], min: lo, max: hi }}
      series={[{ name: QUANTITY_NAME[quantity], points: cut(series), dots: extra ? dots.filter(([deg]) => open(deg)) : [] }, ...(extra && cut(connectors).some(Boolean) ? [{ name: 'Jump', points: cut(connectors) }] : [])]}
      lines={jumps(s, quantity).filter((j) => j.notFinite).map((j) => ({ axis: 'x' as const, at: j.deg }))}
      {...(extra ? { cursor: { x: theta, ys: now.value !== null && now.value >= low && now.value <= high ? [now.value] : [] } } : {})} summary={summary(quantity, extra)} />;
  };

  return <section className="try-velocity c02-try" data-testid="c02-experiment" aria-label="The motion of a follower" data-activity={key} data-theta={theta.toFixed(2)} data-quantity={q} onKeyDown={space}>
    {labCase ? <p className="vel-instruction" data-testid="c02-case">The motion of <strong>{cardName(labCase)}</strong>. Turn the cam and read the diagram. <Link className="gear-link" to="/lab/C02/experiment">Back to the three activities</Link></p> : <>
      <nav className="c02-steps" aria-label="Activities">{ACTIVITIES.map((a, i) => <Button key={a.key} tone={a.key === key ? 'primary' : 'secondary'} aria-current={a.key === key ? 'step' : undefined} onClick={() => { if (a.key !== key) start(a.key); }}>{i + 1}. {a.name}{explored.has(a.key) ? <span className="c02-explored" data-testid={'c02-explored-' + a.key}> ✓ explored</span> : null}</Button>)}</nav>
      <p className="vel-instruction" data-testid="c02-instruction">{activity.instruction}</p>
    </>}
    {unopened ? <p className="gear-feedback" role="alert" data-testid="c02-bad-case">This case cannot be opened. The preset is shown instead.</p> : null}

    <div className="c02-stage">
      <div className="c02-main">
        {doing === 'laws' || compares ? <p className="c02-caption" data-testid="c02-caption">Law of the rise: {LAW_NAME[s.riseLaw]}. Law of the return: {LAW_NAME[s.returnLaw]}.</p> : null}
        <p className="c02-value" data-testid="c02-value">{QUANTITY_NAME[q]} at {angleText}: {now.text}</p>
        {diagram(q, points, 'c02-diagram', true)}
        <ul className="c02-segments" aria-label="The four parts of the turn">{segmentBands(s).map((b, i) => <li key={i} aria-current={i === segment || undefined}>{b.name} {plain(b.fromDeg, 1)}° to {plain(b.toDeg, 1)}°</li>)}</ul>
        {riseHeld && (q === 'a' || q === 'j') ? <p className="vel-note" data-testid="c02-held">The cycloidal rise is left blank until you make a guess or step onto its start.</p> : null}
        {notFinite.length ? <p className="vel-note" data-testid="c02-not-finite">Dashed upright lines mark where the {QUANTITY_NAME[q].toLowerCase()} is not finite: {notFinite.map((j) => plain(j.deg, 1) + '°').join(', ')}.</p> : null}
      </div>
      <div className="c02-side">
        <FollowerDrawing s={s} thetaDeg={theta} testId="c02-follower" onPointer={pointer} cam />
        <div className="vel-handle">
          <label htmlFor="c02-angle">Cam angle: <span data-testid="c02-angle-text">{angleText}</span></label>
          <input id="c02-angle" type="range" min={0} max={360} step={1} value={theta} aria-valuetext={angleText} onKeyDown={rangeKeys}
            onChange={(e) => { const v = Number(e.target.value); hold(); setTurned((n) => n + Math.abs(v - theta)); setTheta(v); }} />
        </div>
      </div>
    </div>
    <p className="vel-observation" role="status" data-testid="c02-says">{says}</p>
    {state ? <p className="vel-note" role="status" data-testid="c02-state">{state}</p> : null}

    <div className="vel-controls">
      {doing === 'laws' || labCase ? <Button onClick={() => setQ(NEXT_QUANTITY[q === 'j' ? 's' : q].to)} data-testid="c02-show">{NEXT_QUANTITY[q === 'j' ? 's' : q].label}</Button> : null}
      {doing === 'jumps' ? <><Button onClick={() => step(-SPEEDS.stepDeg)} data-testid="c02-back">Back {SPEEDS.stepDeg}°</Button><Button onClick={() => step(SPEEDS.stepDeg)} data-testid="c02-forward">Forward {SPEEDS.stepDeg}°</Button></> : null}
      <Button tone="primary" onClick={() => { setAngle(null); setPlaying(!playing); }} data-testid="c02-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={() => start(key)} data-testid="c02-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      <span className="vel-badge" data-testid="c02-rate">{slowedText(s)}</span>
      {labCase ? <Link className="gear-link vel-next" to={labCase.startsWith('P1') ? '/lab/C02/assessment' : '/lab/C02/solve'} data-testid="c02-next">{labCase.startsWith('P1') ? 'Back to the questions' : 'Back to the solved problems'}</Link> : nextKey ? <Button className="vel-next" onClick={() => start(nextKey)} data-testid="c02-next">{nextText}</Button> : <Link className="gear-link vel-next" to="/lab/C02/solve" data-testid="c02-next">{nextText}</Link>}
    </div>

    <div className="gear-controls">
      {doing === 'laws' || doing === 'jumps' || compares ? <Choice name="c02-law" legend="Law for the rise" options={lawOptions} value={s.riseLaw} onPick={(riseLaw) => apply({ ...s, riseLaw }, typed)} /> : null}
      {doing && GUESSES[doing] ? <Choice name="c02-guess" legend={`My guess: ${activity.guess!}`} options={GUESSES[doing]!.map((o) => [o, o] as const)} value={guess} onPick={setGuess} /> : null}
    </div>

    <details className="vel-more" onToggle={(e) => setMore(e.currentTarget.open)}><summary>More</summary><div className="vel-more-body">
      <p data-testid="c02-times">{timesSentence(s)}</p>
      {lawsHeld ? <p data-testid="c02-tables-held">The tables appear after your guess, or once you have shown the velocity.</p> : null}
      {riseHeld ? <p data-testid="c02-tables-held">The jerk diagram and the tables appear after your guess, or once you have stepped onto the start of the rise.</p> : null}
      {(doing === 'laws' || compares) && more && !lawsHeld ? <PlotTable testId="c02-laws" caption="Largest values on the rise for each law" columns={['Law', 'Velocity (m/s)', 'Acceleration (m/s²)', 'Jerk (m/s³)']} rows={lawRows(s)} /> : null}
      {doing === 'laws' && more && !lawsHeld ? <>
        <PlotTable testId="c02-factors" caption="Each law’s largest values without units: velocity is (h/T) × f′, acceleration (h/T²) × f″" columns={[...FACTOR_HEADERS]} rows={factorRows().map((r) => [...r])} />
        <p>The four laws without units: the fraction of the lift against the fraction u of the stroke angle.</p>
        <LinePlot testId="c02-unit" height={220} x={{ name: 'Fraction of the stroke angle, u', min: 0, max: 1, step: 0.25 }} y={{ name: 'Fraction of the lift', min: 0, max: 1, step: 0.25 }}
          series={EXPERIMENT_LAWS.map((l) => ({ name: capital(LAW_NAME[l]), points: unitCurve(l) }))}
          summary="Fraction of the lift against fraction of the stroke angle for the four laws. All run from 0 to 1 and pass one half half way. Uniform velocity is a straight line; the other three start and end level." />
        <p>The same four rises over {s.riseDeg}° with a lift of {s.liftMm} mm.</p>
        <LinePlot testId="c02-rises" height={220} x={{ name: 'Cam angle', unit: 'degrees', min: 0, max: s.riseDeg }} y={{ name: 'Displacement', unit: 'mm', min: 0, max: s.liftMm }}
          series={EXPERIMENT_LAWS.map((l) => ({ name: capital(LAW_NAME[l]), points: riseCurve(s, l) }))}
          summary={`The rise of ${s.liftMm} mm over ${s.riseDeg}° with each of the four laws. All start at 0 and end at the lift.`} />
      </> : null}
      {joinsShown && more && !riseHeld ? <>
        {diagram('j', jerkPoints, 'c02-jerk', false)}
        <p>Acceleration is the rate at which velocity changes, and jerk the rate at which acceleration changes. A jump takes no time, so the rate across it is not a finite number.</p>
        <PlotTable testId="c02-joins" caption="Where the parts of the turn join" columns={['Cam angle', 'What happens']} rows={joinRows(s)} />
      </> : null}
      {more && !lawsHeld && !riseHeld ? <PlotTable testId="c02-table" caption="The motion every 30 degrees, at every join and at every largest value"
        columns={['Cam angle', 'Time (s)', 'Side', 's (mm)', 'v (m/s)', 'a (m/s²)', 'j (m/s³)']}
        rows={table.map((r) => [plain(r.thetaDeg, 1) + '°', r.time, r.side ? `just ${r.side}` : '', ...r.cells])} /> : null}

      <label className="c02-field">Exact cam angle (degrees)<input type="text" inputMode="decimal" value={angle ?? plain(theta, 2)} onChange={(e) => scrub(e.target.value)} data-testid="c02-exact" /></label>
      {doing !== 'jumps' ? <div className="vel-controls"><Button onClick={() => step(-SPEEDS.stepDeg)} data-testid="c02-more-back">Back {SPEEDS.stepDeg}°</Button><Button onClick={() => step(SPEEDS.stepDeg)} data-testid="c02-more-forward">Forward {SPEEDS.stepDeg}°</Button></div> : null}
      <label className="c02-field">Quantity on the diagram<select value={q} onChange={(e) => setQ(e.target.value as Quantity)} data-testid="c02-quantity">{(['s', 'v', 'a', 'j'] as const).map((k) => <option key={k} value={k}>{QUANTITY_NAME[k]}</option>)}</select></label>

      {labCase ? null : <form className="c02-program" aria-label="Change the program" onSubmit={(e) => { e.preventDefault(); commit(); }}>
        <h2>Change the program</h2>
        {FIELDS.map(([f, label]) => <label key={f} className="c02-field">{f === 'rpm' ? `${label} (${unit})` : label}
          <input type="text" inputMode={f === 'rpm' && unit === 'rad/s' ? 'decimal' : 'numeric'} value={texts[f]} aria-invalid={bad?.errors[f] ? true : undefined} onChange={(e) => setTexts({ ...texts, [f]: e.target.value })} onBlur={commit} data-testid={`c02-field-${f}`} />
          {bad?.errors[f] ? <span className="gear-error">{bad.errors[f]}</span> : null}</label>)}
        <p className="vel-note" data-testid="c02-other-speed">That is {otherSpeed(s.rpm, unit)}.</p>
        <label className="c02-field">Unit of the cam speed<select value={unit} onChange={(e) => pickUnit(e.target.value as SpeedUnit)} data-testid="c02-unit-of-speed"><option value="rev/min">rev/min</option><option value="rad/s">rad/s</option></select></label>
        <p className="vel-note" data-testid="c02-bottom">{bottomSentence(s)}</p>
        {(['riseLaw', 'returnLaw'] as const).map((f) => <label key={f} className="c02-field">{f === 'riseLaw' ? 'Law of the rise' : 'Law of the return'}
          <select value={s[f]} onChange={(e) => apply({ ...s, [f]: e.target.value as LawKey }, true)} data-testid={`c02-${f}`}>{LAWS.map((l) => <option key={l} value={l}>{l === 'polynomial-345' ? FIFTH_LAW_CHOICE : capital(LAW_NAME[l])}</option>)}</select></label>)}
        <Button type="submit">Use these values</Button>
        {bad ? <p className="gear-error" role="alert" data-testid="c02-error">{bad.message ? bad.message + ' ' : ''}The diagram shows the previous motion. So do the drawing and the numbers.</p> : null}
      </form>}
      <p className="vel-note">On the diagram: lift {s.liftMm} mm; rise {s.riseDeg}° {LAW_NAME[s.riseLaw]}, wait {s.topDeg}°, return {s.returnDeg}° {LAW_NAME[s.returnLaw]}, wait {bottomDeg(s)}°; {plain(s.rpm, 1)} rev/min; one turn {fig(motion.turnTime, 3)} s; joins at {motion.joins.map((j) => plain(joinDeg(j), 1) + '°').join(', ')}.</p>
      <p className="vel-note">The follower’s motion only; the cam’s shape is the next topic. Draft content, faculty review pending.</p>
    </div></details>
  </section>;
}
