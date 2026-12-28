// C05 Experiment: a cam judged by its pressure angle, by whether it can be cut and by what a smoother law costs (topic SSOT 3.3 and 4).
// Every curve, angle, radius and search comes from the models through view.ts; this file holds the choices and shows the sentences.
import { useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import type { LawKey } from '../C02-follower-motion-laws/model';
import { B5, returns } from './content';
import { AccelerationPlot, PressurePlot } from './PressurePlot';
import { CamDrawing, CamStage, frame, Key } from './Rig';
import {
  ACTIVITIES, bottomDeg, CHANGE_CHOICES, changeInstruction, changeSentence, CHAPTER, DEG_AXIS, displacementCurve, done, drawingText, fig, findLeast, LAW_CHOICES, lawName, lawSentence, lawValues,
  lineText, peaksOf, plain, RANGE, read, RETURN_RANGE, ruleSentence, searchTrail, SPEEDS, START, SWEEP_HEADS, sweepRows, TABLE_HEADS, tableRows, textsOf, tiles, undercutSentence, verdictSentences, wrapDeg,
} from './view';
import type { ActivityKey, ChangeKey, Settings, Texts } from './view';
import './lab.css';

const NEXT: Record<ActivityKey, readonly [ActivityKey | null, string]> = { change: ['undercut', 'Next: find the cam that cannot be made'], undercut: ['laws', 'Next: what a smoother law costs'], laws: [null, 'Next: solved problems'] };
const FIELDS = Object.keys(RANGE) as (keyof Texts)[];
const startOf = (key: ActivityKey): Settings => (key === 'laws' ? CHAPTER : START);
const capital = (text: string) => text.replace(/^./, (c) => c.toUpperCase());

function Choice<T extends string>({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}

export function TryDesign() {
  const [key, setKey] = useState<ActivityKey>('change'), [base, setBase] = useState<Settings>(START), [s, setS] = useState<Settings>(START), [theta, setTheta] = useState(0), [playing, setPlaying] = useState(false);
  const [change, setChange] = useState<ChangeKey>('base-radius'), [searched, setSearched] = useState<ChangeKey | null>(null), [touched, setTouched] = useState(false), [law, setLaw] = useState<LawKey | null>(null);
  const [bend, setBend] = useState(false), [leastShown, setLeastShown] = useState(false);
  const [texts, setTexts] = useState<Texts>(textsOf(START)), [bad, setBad] = useState<ReturnType<typeof read> | null>(null), [angle, setAngle] = useState<string | null>(null), [more, setMore] = useState(false);
  const drag = useRef<number | null>(null);

  const activity = ACTIVITIES.find((a) => a.key === key)!, box = useMemo(() => frame(s), [s]);
  const choice = CHANGE_CHOICES.find((c) => c.key === change)!;
  const table = useMemo(() => (more ? tableRows(s) : []), [more, s]);
  const sweep = useMemo(() => (more && key === 'change' ? sweepRows(base, change) : []), [more, key, base, change]);

  const hold = () => { setPlaying(false); setAngle(null); };
  usePlayClock(playing, (seconds) => setTheta((t) => wrapDeg(t + (seconds * 360) / SPEEDS.turnSeconds)));
  const step = (by: number) => { hold(); setTheta((t) => wrapDeg(t + by)); };
  const forget = () => { setSearched(null); setTouched(false); setLaw(null); setLeastShown(false); };
  const use = (next: Settings) => { setBase(next); setS(next); setTexts(textsOf(next)); setBad(null); };
  const start = (nextKey: ActivityKey) => { hold(); setKey(nextKey); use(startOf(nextKey)); setTheta(0); setChange('base-radius'); setBend(false); forget(); };

  const slide = (v: number) => { hold(); setS({ ...base, [choice.field]: v }); };
  const find = () => {
    hold(); setSearched(change);
    const found = findLeast(base, change);
    if (found.state !== 'found') { setS(base); return; }
    const whole = change === 'offset' ? Math.sign(found.value!) * found.whole! : found.whole!;
    setS({ ...base, [choice.field]: Math.min(choice.max, Math.max(choice.min, whole)) });
  };
  const commit = (next: Texts) => {
    const r = read(next, base);
    if (!r.settings) { setBad(r); return; }
    hold(); forget(); use(r.settings);
  };
  const scrub = (text: string) => {
    setAngle(text); setPlaying(false);
    const v = Number(text.trim().replace('−', '-'));
    if (text.trim() !== '' && Number.isFinite(v) && v >= 0 && v <= 360) setTheta(v);
  };

  // The hand on the cam: the cam angle follows the angle the pointer sweeps about the cam centre, anticlockwise as the cam turns.
  const sweepOf = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect(), scale = (rect.width || box.w) / box.w;
    return (Math.atan2(-(e.clientY - rect.top - (box.y0 + box.h) * scale), e.clientX - rect.left + box.x0 * scale) * 180) / Math.PI;
  };
  const pointer = {
    onPointerDown: (e: PointerEvent<SVGSVGElement>) => { e.currentTarget.setPointerCapture(e.pointerId); hold(); drag.current = sweepOf(e); },
    onPointerMove: (e: PointerEvent<SVGSVGElement>) => {
      if (drag.current === null) return;
      const at = sweepOf(e), by = wrapDeg(at - drag.current + 180) - 180;
      drag.current = at; setTheta((t) => wrapDeg(t + by));
    },
    onPointerUp: () => { drag.current = null; },
    onPointerCancel: () => { drag.current = null; },
  };
  const rangeKeys = (e: KeyboardEvent<HTMLInputElement>) => {
    const by = { ArrowRight: SPEEDS.arrowDeg, ArrowUp: SPEEDS.arrowDeg, ArrowLeft: -SPEEDS.arrowDeg, ArrowDown: -SPEEDS.arrowDeg, PageUp: SPEEDS.pageDeg, PageDown: -SPEEDS.pageDeg }[e.key];
    if (by !== undefined) { e.preventDefault(); step(by); }
  };

  const flat = s.tip === 'flat-face';
  const says = key === 'change' ? (done.change(s, searched === change) ? changeSentence(base, change) : '')
    : key === 'undercut' ? (touched ? undercutSentence(s) : '')
      : law ? lawSentence(base, law) : '';
  const trail = key === 'change' && searched === change ? [ruleSentence(base, change), findLeast(base, change).sentence, searchTrail(base, change)].filter(Boolean).join(' ') : '';
  const verdicts = verdictSentences(s);
  const [nextKey, nextText] = NEXT[key];
  const angleText = plain(theta, 1) + '°';
  const valueText = change === 'offset' ? lineText(s.offsetMm) : `${plain(s[choice.field])}${choice.unit === '°' ? '°' : ' mm'}`;

  return <section className="try-velocity c05-try" data-testid="c05-experiment" aria-label="Judging a cam" data-activity={key} data-theta={theta.toFixed(2)}>
    <nav className="c05-steps" aria-label="Activities">{ACTIVITIES.map((a, i) => <Button key={a.key} tone={a.key === key ? 'primary' : 'secondary'} aria-current={a.key === key ? 'step' : undefined} onClick={() => { if (a.key !== key) start(a.key); }}>{i + 1}. {a.name}</Button>)}</nav>
    <p className="vel-instruction" data-testid="c05-instruction">{key === 'change' ? changeInstruction(base) : activity.instruction}</p>

    <div className="c05-stage">
      <div className="c05-cam-side">
        <CamDrawing testId="c05-cam" s={s} box={box} label={drawingText(s, theta)} onPointer={pointer}>{(u) => <CamStage s={s} thetaDeg={theta} u={u} show={{ pitch: true, follower: true, bend }} />}</CamDrawing>
        <Key flat={flat} />
        <div className="vel-handle">
          <label htmlFor="c05-angle">Cam angle: <span data-testid="c05-angle-text">{angleText}</span></label>
          <input id="c05-angle" type="range" min={0} max={360} step={1} value={theta} aria-valuetext={angleText} onKeyDown={rangeKeys} onChange={(e) => { hold(); setTheta(Number(e.target.value)); }} />
        </div>
      </div>
      <div>
        {key === 'laws' ? <AccelerationPlot testId="c05-acceleration" s={s} thetaDeg={theta} values /> : null}
        <PressurePlot testId="c05-pressure" s={s} thetaDeg={theta} />
        {flat ? <p className="vel-note">A flat face has no pressure angle: the push always lies along the follower’s path.</p> : null}
        <dl className="c05-tiles" data-testid="c05-tiles">{tiles(s).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
      </div>
    </div>

    <div className="gear-controls">
      {key === 'change' ? <>
        <Choice name="c05-change" legend="Which change?" options={CHANGE_CHOICES.map((c) => [c.key, c.label] as const)} value={change} onPick={(k) => { hold(); setChange(k); setSearched(null); setS(base); }} />
        <label className="c05-range"><span>{choice.label}: <span data-testid="c05-value">{valueText}</span></span>
          <input type="range" min={choice.min} max={choice.max} step={1} value={s[choice.field]} aria-valuetext={valueText} onChange={(e) => slide(Number(e.target.value))} data-testid="c05-slider" /></label>
      </> : null}
      {key === 'undercut' ? <>
        <label className="c05-range"><span>Return angle: <span data-testid="c05-value">{plain(s.returnDeg)}°</span></span>
          <input type="range" min={RETURN_RANGE.min} max={RETURN_RANGE.max} step={1} value={s.returnDeg} aria-valuetext={`${plain(s.returnDeg)}°`} onChange={(e) => { hold(); setTouched(true); setS({ ...s, returnDeg: Number(e.target.value) }); }} data-testid="c05-slider" /></label>
        <Choice name="c05-tip" legend="The follower’s end" options={[['roller', 'Roller'], ['flat-face', 'Flat face']]} value={s.tip} onPick={(tip) => { hold(); setTouched(true); setBend(false); setS({ ...s, tip }); }} />
      </> : null}
      {key === 'laws' ? <Choice name="c05-law" legend="Law of the rise" options={LAW_CHOICES.map((l) => [l, capital(lawName[l])] as const)} value={s.riseLaw} onPick={(l) => { hold(); setLaw(l); setS({ ...base, riseLaw: l }); }} /> : null}
    </div>

    <p className="vel-observation" role="status" data-testid="c05-says">{says}</p>
    {trail ? <p className="vel-note" role="status" data-testid="c05-search">{trail}</p> : null}
    <div data-testid="c05-verdict" role="status">{verdicts.map((v) => <p key={v} className="vel-note">{v}</p>)}</div>

    <div className="vel-controls">
      {key === 'change' ? <Button onClick={find} data-testid="c05-find">Find the least</Button> : null}
      <Button tone="primary" onClick={() => { setAngle(null); setPlaying(!playing); }} data-testid="c05-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={() => start(key)} data-testid="c05-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      <span className="vel-badge">Slowed down: one turn in {SPEEDS.turnSeconds} s</span>
      {nextKey ? <Button className="vel-next" onClick={() => start(nextKey)} data-testid="c05-next">{nextText}</Button> : <Link className="gear-link vel-next" to="/lab/C05/solve" data-testid="c05-next">{nextText}</Link>}
    </div>

    <details className="vel-more" onToggle={(e) => setMore(e.currentTarget.open)}><summary>More</summary><div className="vel-more-body">
      {key === 'change' && more ? <>
        <PlotTable testId="c05-sweep" caption={`${choice.label}: what each value does`} columns={[choice.label, ...SWEEP_HEADS]} rows={sweep.map((r) => [...r])} />
        <p data-testid="c05-return-laws">With another law on the return, its largest pressure angle would be: {(['polynomial-345', 'cycloidal', 'uniform-acceleration'] as const).map((l) => `${lawName[l]} ${fig(peaksOf({ ...base, returnLaw: l }).fall, 1)}°`).join(', ')}.</p>
      </> : null}
      {key === 'undercut' && more ? <>
        <p>At the tip of an in-line cam the radius of the pitch curve is ρ = r²/(r − s″), where r is the distance of the roller’s centre from the cam centre.</p>
        <PlotTable testId="c05-returns" caption="The tip at quicker returns (base circle 30 mm, roller 10 mm)" columns={['Return angle', 'Radius at the tightest bend (mm)', 'Left for the cam (mm)']}
          rows={returns.map((r) => [`${r.returnDeg}°`, fig(r.tight, 2), r.camLeft < 0 ? 'none: cannot be cut' : fig(r.camLeft, 2)])} />
        <Button onClick={() => setLeastShown(true)} data-testid="c05-least">Find the least base circle for a 30° return</Button>
        {leastShown ? <p role="status" data-testid="c05-least-says">On the first cam with a 30° return, to avoid undercutting the base circle must be at least {fig(B5.noUndercut, 2)} mm. To keep the angle at {START.limitDeg}° it must be at least {fig(B5.forLimit, 2)} mm. The larger one governs: {B5.whole} mm in whole millimetres.</p> : null}
      </> : null}
      {key === 'laws' && more ? <PlotTable testId="c05-laws" caption="The laws compared on the same rise" columns={['Law of the rise', 'Peak velocity (m/s)', 'Peak acceleration (m/s²)', 'Largest finite jerk (m/s³)', 'Step in acceleration (m/s²)', 'Pressure angle (°)', 'Tightest bend (mm)']}
        rows={LAW_CHOICES.map((l) => { const v = lawValues(base, l); return v ? [capital(lawName[l]), fig(v.velocity, 3), fig(v.acceleration, 2), v.step > 1e-9 && v.jerk === 0 ? 'not finite at the joins' : fig(v.jerk, 0), fig(v.step, 2), fig(v.pressureAngle, 1), v.radius === null ? 'no figure' : fig(v.radius, 2)] : [capital(lawName[l]), ...Array<string>(6).fill('cannot be drawn')]; })} /> : null}
      {key === 'laws' && more ? <p className="vel-note">A law with a step in acceleration has no finite jerk at the joins where it steps.</p> : null}
      {flat ? null : <Button onClick={() => setBend(!bend)} data-testid="c05-bend" aria-pressed={bend}>{bend ? 'Hide the tightest bend' : 'Show the tightest bend'}</Button>}
      {more ? <LinePlot testId="c05-diagram" height={200} x={DEG_AXIS} y={{ name: 'Displacement', unit: 'mm', min: 0, max: s.liftMm + 5 }} series={[{ name: 'Follower', points: displacementCurve(s) }]}
        cursor={{ x: theta, ys: [] }} summary={`The follower’s displacement: ${s.liftMm} mm up over ${s.riseDeg}°, a wait of ${s.topDeg}°, down over ${plain(s.returnDeg)}° and a wait of ${plain(bottomDeg(s))}°.`} /> : null}
      <p>Pressure angle: tan φ = (s′ − e)/(d + s), where e is how far the follower’s line is to the right and d the height of the roller’s centre at its lowest. A roller cam is undercut where the pitch curve’s convex radius is less than the roller’s. A flat face follows while Rb + s + s″ stays above 0.</p>
      {more ? <PlotTable testId="c05-table" caption="At every 30 degrees" columns={[...TABLE_HEADS]} rows={table.map((r) => [...r.cells])} /> : null}
      <label className="c05-field">Exact cam angle (degrees)<input type="text" inputMode="decimal" value={angle ?? plain(theta, 2)} onChange={(e) => scrub(e.target.value)} data-testid="c05-exact" /></label>
      <div className="vel-controls">{[-SPEEDS.pageDeg, -SPEEDS.stepDeg, SPEEDS.stepDeg, SPEEDS.pageDeg].map((by) => <Button key={by} onClick={() => step(by)} data-testid={`c05-step${by}`}>{by < 0 ? 'Back' : 'Forward'} {Math.abs(by)}°</Button>)}</div>

      <form className="c05-form" aria-label="Change the cam" onSubmit={(e) => { e.preventDefault(); commit(texts); }}>
        <h2>Change the cam</h2>
        {FIELDS.map((f) => <label key={f} className="c05-field">{RANGE[f].quantity.replace(/^The /, '').replace(/^./, (c) => c.toUpperCase())} ({RANGE[f].unit})
          <input type="text" inputMode="decimal" value={texts[f]} aria-invalid={bad?.errors[f] ? true : undefined} onChange={(e) => setTexts({ ...texts, [f]: e.target.value })} onBlur={() => { if (texts[f] !== textsOf(base)[f] || bad) commit(texts); }} data-testid={`c05-field-${f}`} />
          {bad?.errors[f] ? <span className="gear-error">{bad.errors[f]}</span> : null}</label>)}
        <p className="vel-note">Wait at the bottom: {plain(bottomDeg(base))}° (what is left of the turn). For the position of the follower line, a number below 0 is to the left.</p>
        <Button type="submit">Use these values</Button>
        {bad ? <p className="gear-error" role="alert" data-testid="c05-error">{bad.message ? bad.message + ' ' : ''}The drawing shows the previous cam. So do the plot and the values.</p> : null}
      </form>
      <p className="vel-note">On the drawing: base circle {plain(s.baseMm)} mm{flat ? ', flat face' : `, roller ${plain(s.rollerMm)} mm, line ${lineText(s.offsetMm)}`}; lift {plain(s.liftMm)} mm, rise {plain(s.riseDeg)}°, wait {plain(s.topDeg)}°, return {plain(s.returnDeg)}°, wait {plain(bottomDeg(s))}°; cam speed {s.rpm} rev/min. Draft content, faculty review pending.</p>
    </div></details>
  </section>;
}
