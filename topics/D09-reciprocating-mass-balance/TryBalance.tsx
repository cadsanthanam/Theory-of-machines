// D09 Experiment: one drawing of the engine, one figure that the activity sets, and three activities (topic SSOT 3.3 and 4). Every force,
// position, arrow and balance state comes from model.ts through view.ts; this file holds the choices, runs the clock and shows the
// sentences. It solves nothing. A solved problem may open its own engine here (?case=P001 or P007, SSOT 3.4); that case asks for no
// guess; it draws no force and says nothing of what its engine does until the learner has run it, turned its crank or, for worked
// problem 1, chosen a share.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import type { PlotPoint } from '../../src/shared/charts/LinePlot';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { NumberControl } from '../../src/shared/gears/NumberControl';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { LAB_CASES, TITLES } from './content';
import type { Order, Params } from './model';
import { ArrowPicture, SidePicture, TopPicture, boxOfDiagrams } from './Rig';
import {
  EXPERIMENT, ORDER_NAMES, SHARE_LABELS, alongPartsSentence, amplitudes, armDiagram, counterweightCurves, counterweightTable, crankAlternative, cranksAlternative, cursorSentence, degrees, engineCase, engineSentence, engineTable, fig,
  forceCurves, forceTable, forceText, gapCurve, halfShareNote, harmonicsSentence, listed, mm, nudged, phasorDiagram, playAngleRad, presetCase, radians, residualTable, rpmOf,
  shareCase, shareSentence, sideView, slowedBadge, solved, stateSentences, textAlternative, topView, trimmed, twoWavesSentence,
} from './view';
import type { CurvePlot, EngineSize, Table } from './view';
import { diagramWords, noArmNote } from './words';

type Step = 1 | 2 | 3;
const STEPS: readonly (readonly [Step, string])[] = [[1, '1. Two waves'], [2, '2. Add a counterweight'], [3, '3. More cylinders']];
const INSTRUCTION: Record<Step, string> = {
  1: 'Run the engine and compare the force with its two parts.',
  2: 'Choose how much counterweight to add, and watch the shake.',
  3: 'Choose an engine and see what is left.',
};
/** A case opened from a solved problem brings its engine with it, so there is none to choose. */
const CASE_INSTRUCTION = 'Run this engine and see what is left.';
const GUESS: Record<Step, readonly [legend: string, options: readonly string[]]> = {
  1: ['My guess (not marked): the twice-a-turn force is', ['about the same as the once-a-turn force', 'about a quarter of it', 'tiny']],
  2: ['My guess (not marked): a full counterweight', ['removes the shake', 'moves it across the stroke', 'makes it worse']],
  3: [`My guess (not marked): with four cylinders, cranks at ${listed(EXPERIMENT.engines[4].map((deg) => `${deg}°`))},`, ['nothing is left', 'a once-a-turn shake is left', 'a twice-a-turn shake is left']],
};
const REMEMBER: Record<Step, string> = {
  1: 'One force, two rhythms: once a turn and twice a turn.',
  2: 'A counterweight moves the shake; it does not remove it.',
  3: 'Spread cranks can cancel forces; couples need the right order along the shaft as well.',
};
const SIZES: readonly EngineSize[] = [2, 3, 4, 6];
const FULL_TURN = 360;
const PRESET = presetCase();
/** One object for each case of the activities, so that each is solved once. */
const SHARE_CASES = EXPERIMENT.shares.map(shareCase);
const ENGINES: Readonly<Record<EngineSize, Params>> = { 2: engineCase(2), 3: engineCase(3), 4: engineCase(4), 6: engineCase(6) };
const LAB_IDS = ['P001', 'P007'] as const;
type LabId = (typeof LAB_IDS)[number];
/** What each card is called on the Solved problems page. */
const CARD_NAMES: Readonly<Record<LabId, string>> = { P001: 'Worked example 1', P007: 'Practice 3' };
const PER_NEWTON = EXPERIMENT.forceScale.units / EXPERIMENT.forceScale.newtons;
/** The exact force, the once-a-turn part, their sum and the twice-a-turn part: in this order the plot draws them solid, dashed, dotted and dash-dotted. */
const PLOT_ORDER = ['exact', 'primary', 'sum', 'secondary'] as const;

const useReducedMotion = (): boolean => {
  const query = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null);
  const [reduced, set] = useState(() => !!query()?.matches);
  useEffect(() => {
    const media = query();
    if (!media) return;
    const change = () => set(media.matches);
    media.addEventListener?.('change', change);
    return () => media.removeEventListener?.('change', change);
  }, []);
  return reduced;
};

function Choice<T extends string | number>({ name, legend, options, value, onPick, testId }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void; testId?: string }) {
  return <fieldset className="gear-options" data-testid={testId}><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}
function DataTable({ table, label, testId, foot }: { table: Table; label: string; testId: string; foot?: readonly string[] | undefined }) {
  return <div className="gear-scroll" role="region" aria-label={label} tabIndex={0}><table className="gear-table" data-testid={testId}>
    <thead><tr>{table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
    <tbody>{table.rows.map((r, i) => <tr key={i}>{r.map((cell, k) => (k === 0 ? <th key={k} scope="row">{cell}</th> : <td key={k}>{cell}</td>))}</tr>)}</tbody>
    {foot ? <tfoot><tr>{foot.map((cell, k) => (k === 0 ? <th key={k} scope="row">{cell}</th> : <td key={k}>{cell}</td>))}</tr></tfoot> : null}
  </table></div>;
}

/** A curve of view.ts as the shared plot takes it, up to the crank angle `upTo`. */
const pointsOf = (plot: CurvePlot, id: string, upTo = FULL_TURN): PlotPoint[] => {
  const curve = plot.curves.find((c) => c.id === id)!;
  return upTo > 0 ? plot.angleDeg.filter((a) => a <= upTo).map((a, i) => [a, curve.values[i]!] as PlotPoint) : [];
};
const AXIS_X = { name: 'Crank angle', unit: '°', min: 0, max: FULL_TURN, step: 90 } as const;
const axisY = (limit: number) => ({ name: 'Force', unit: 'N', min: -limit, max: limit });

export function TryBalance() {
  const [search] = useSearchParams(), asked = search.get('case'), labCase = LAB_IDS.find((c) => c === asked) ?? null;
  return <Experiment key={labCase ?? 'engine'} labCase={labCase} />;
}

function Experiment({ labCase }: { labCase: LabId | null }) {
  const own = labCase ? LAB_CASES['D09-' + labCase]! : null;
  const ownShare = own?.counterweight?.share ?? 0;

  const reduced = useReducedMotion();
  const [step, setStep] = useState<Step>(labCase === 'P001' ? 2 : labCase === 'P007' ? 3 : 1);
  const [theta, setTheta] = useState(0), [playing, setPlaying] = useState(false), [typed, setTyped] = useState<string | null>(null), [guess, setGuess] = useState<string | null>(null);
  // Activity 1: how far the curves have been drawn, the angles visited and whether Play was pressed.
  const [drawn, setDrawn] = useState(0), [visited, setVisited] = useState<readonly number[]>([]), [ran, setRan] = useState(false);
  // Activity 2: the share and the shares chosen.
  const [share, setShare] = useState(ownShare), [shares, setShares] = useState<readonly number[]>([]);
  // Activity 3: the engine, the one before it, the engines chosen, the order of the diagram and whether it was switched.
  const [size, setSize] = useState<EngineSize>(2), [before, setBefore] = useState<EngineSize | null>(null), [sizes, setSizes] = useState<readonly EngineSize[]>([]);
  const [order, setOrder] = useState<Order>('1'), [switched, setSwitched] = useState(false);
  const [more, setMore] = useState(false);
  const clock = useRef({ from: 0, screen: 0 });

  /** Where the crank is now; the curves of the first activity reach the furthest angle it has been to. */
  const moveTo = (deg: number, reach = deg) => { setTheta(deg); setDrawn((d) => Math.max(d, reach)); };
  usePlayClock(playing, (seconds) => {
    clock.current.screen += seconds;
    const time = clock.current.from + clock.current.screen, deg = Math.round(degrees(playAngleRad(time)));
    moveTo(deg, time >= EXPERIMENT.displayTurnSeconds ? FULL_TURN : deg);
  });

  const reset = () => {
    setPlaying(false); setTyped(null); setTheta(0); setGuess(null); setDrawn(0); setVisited([]); setRan(false);
    setShare(ownShare); setShares([]); setSize(2); setBefore(null); setSizes([]); setOrder('1'); setSwitched(false);
  };
  const go = (s: Step) => { if (s !== step) { setStep(s); reset(); } };

  const play = () => {
    setRan(true); setTyped(null);
    if (reduced) { setDrawn(FULL_TURN); return; }
    if (playing) { setPlaying(false); return; }
    clock.current = { from: ((theta % FULL_TURN) / FULL_TURN) * EXPERIMENT.displayTurnSeconds, screen: 0 };
    setPlaying(true);
  };
  /** The learner moves the cursor. */
  const turnTo = (deg: number) => {
    const at = Math.min(FULL_TURN, Math.max(0, Math.round(deg)));
    setPlaying(false); setTyped(null); moveTo(at);
    const stop = at === FULL_TURN ? 0 : at;
    if ((EXPERIMENT.exploreAnglesDeg as readonly number[]).includes(stop)) setVisited((v) => (v.includes(stop) ? v : [...v, stop]));
  };
  const keys = (e: KeyboardEvent) => {
    const way = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : null;
    if (way === null) return;
    e.preventDefault();
    turnTo(nudged(theta, way, e.shiftKey));
  };
  const scrub = (text: string) => {
    const n = Number(text.trim().replace(/\u2212/g, '-').replace(',', '.'));
    if (text.trim() !== '' && Number.isFinite(n) && n >= 0 && n <= FULL_TURN) turnTo(n);
    else setPlaying(false);
    setTyped(text);
  };
  const pickShare = (i: number) => { const c = EXPERIMENT.shares[i]!; setPlaying(false); setShare(c); setShares((v) => (v.includes(c) ? v : [...v, c])); };
  const pickSize = (n: EngineSize) => { if (n !== size) setBefore(size); setSize(n); setSizes((v) => (v.includes(n) ? v : [...v, n])); };
  const pickOrder = (o: Order) => { setOrder(o); setSwitched(true); };

  // ---- The case on screen -------------------------------------------------------------------------------------------------------------
  const shareParams = useMemo<Params>(() => {
    if (!own) return SHARE_CASES[EXPERIMENT.shares.findIndex((c) => c === share)]!;
    return share === ownShare ? own : { ...own, counterweight: { ...own.counterweight!, share } };
  }, [own, ownShare, share]);
  const params: Params = step === 1 ? PRESET : step === 2 ? shareParams : own ?? ENGINES[size];
  const radPerS = params.crankSpeedRadS, rpm = fig(rpmOf(radPerS), 0);
  const thetaRad = radians(theta % FULL_TURN);
  const words = textAlternative(params, thetaRad);
  const done = step === 1 ? ran || visited.length === EXPERIMENT.exploreAnglesDeg.length : step === 2 ? shares.length >= EXPERIMENT.sharesToExplore : sizes.length >= EXPERIMENT.enginesToExplore && switched;
  const acted = ran || drawn > 0;
  // What would answer a guess waits for the guess, or for the action the guess is about. A case opened from a problem asks none, and it
  // opens before the action: running it, turning its crank or choosing any share, 0 included, shows what it does.
  const chosen = shares.some((c) => c > 0);
  const held = !!labCase && !(acted || shares.length > 0);
  const answered = labCase ? !held : guess !== null || (step === 1 ? acted : chosen);
  const runWord = reduced ? 'Run' : 'Play';
  const heldWords = step === 2 ? `Press ${runWord}, turn the crank or choose a share to see the force this engine leaves.` : `Press ${runWord} to see the arrow diagram and what is left of this engine.`;
  const shown = !held ? words : step === 3 ? cranksAlternative(params, thetaRad) : crankAlternative(thetaRad);
  const typedValue = typed === null ? null : Number(typed.trim().replace(/\u2212/g, '-').replace(',', '.'));
  const badAngle = typed !== null && !(typed.trim() !== '' && typedValue !== null && typedValue >= 0 && typedValue <= FULL_TURN);

  return <section className="try-velocity d09-try" data-testid="d09-experiment" aria-label="An engine and the force it shakes its frame with" data-step={step} data-theta={theta}>
    {labCase ? <p className="d09-case" data-testid="d09-case">{CARD_NAMES[labCase]}: <strong>{TITLES['D09-' + labCase]}</strong>, at {rpm} rev/min. <Link className="gear-link" to="/lab/D09/experiment">Back to the engine of this topic</Link></p>
      : <nav className="d09-steps" aria-label="Activities">{STEPS.map(([s, text]) => <Button key={s} tone={s === step ? 'primary' : 'secondary'} aria-current={s === step ? 'step' : undefined} onClick={() => go(s)}>{text}</Button>)}</nav>}

    <p className="vel-instruction" data-testid="d09-instruction">{labCase && step === 3 ? CASE_INSTRUCTION : INSTRUCTION[step]}</p>

    {labCase ? null : <div className="gear-controls">
      <Choice name={`d09-guess-${step}`} legend={GUESS[step][0]} options={GUESS[step][1].map((o) => [o, o] as const)} value={guess} onPick={setGuess} />
    </div>}

    <div className="d09-stage">
      <div className="d09-machine">
        {step === 3 ? <Row key="row" params={params} thetaRad={thetaRad} label={`Seen from above. ${shown}`} />
          : <Machine key="side" params={params} thetaRad={thetaRad} label={`Side view. ${shown}`} across={step === 2} quiet={held} />}
        {step === 1 ? null : <p className="vel-note" data-testid="d09-words">{shown}</p>}
      </div>
      <div className="d09-panel">
        {step === 1 ? <Waves upTo={drawn} theta={theta} acted={acted} />
          : step === 2 ? <Left params={shareParams} theta={theta} held={held} />
            : held ? <p className="vel-note" data-testid="d09-wait">{heldWords}</p> : <Arrows params={params} order={order} onOrder={pickOrder} />}
      </div>
    </div>

    {step === 3 ? null : <div className="vel-handle">
      <label htmlFor="d09-angle">Crank angle: <span data-testid="d09-angle-text">{theta}°</span></label>
      <input id="d09-angle" type="range" min={0} max={FULL_TURN} step={1} value={theta} aria-valuetext={`${theta} degrees`} data-testid="d09-angle" onChange={(e) => turnTo(Number(e.target.value))} onKeyDown={keys} />
      <p className="vel-note">Arrow keys move it 1°; with Shift, 10°.</p>
    </div>}

    {step === 1 ? <>
      <p className="vel-observation" role="status" data-testid="d09-says">{acted ? twoWavesSentence() : ''}</p>
      <p className="vel-observation" data-testid="d09-at">{acted ? cursorSentence(PRESET, theta) : ''}</p>
    </> : step === 2 ? <>
      <p className="vel-observation" role="status" data-testid="d09-says">{held ? '' : shareSentence(shareParams)}</p>
      {held ? <p className="vel-note" data-testid="d09-wait">{heldWords}</p> : null}
      {labCase && !held ? <p className="vel-note" data-testid="d09-parts">{alongPartsSentence(shareParams, thetaRad, share === ownShare)}</p> : null}
      {held || share === 0 ? null : <p className="vel-note" data-testid="d09-before">Changed: the counterweight share. With none, the force along the stroke reached {forceText(solved(own ? { ...own, counterweight: { share: 0 } } : SHARE_CASES[0]!).exactLargestForce.value)}.</p>}
    </> : <p className="vel-observation" role="status" data-testid="d09-says">{held ? '' : engineSentence(params)}</p>}
    {done && !labCase ? <p className="d09-done" role="status" data-testid="d09-done">You have done this part. Remember: {REMEMBER[step]}</p> : null}

    {step === 2 ? <Choice name="d09-share" testId="d09-shares" legend="Share of m r on the counterweight" options={SHARE_LABELS.map((text, i) => [i, text] as const)}
      value={EXPERIMENT.shares.findIndex((c) => c === share)} onPick={pickShare} /> : null}
    {step === 3 && !labCase ? <Choice name="d09-size" testId="d09-sizes" legend="Engine" options={SIZES.map((n) => [n, `${n} cylinders`] as const)} value={size} onPick={pickSize} /> : null}

    <div className="vel-controls">
      {reduced && step !== 1 && !labCase ? null : <Button tone="primary" onClick={play} data-testid="d09-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{reduced ? 'Run' : playing ? 'Pause' : 'Play'}</Button>}
      <Button onClick={reset} data-testid="d09-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      <span className="vel-badge" data-testid="d09-badge">{reduced ? (step === 3 ? 'Turn the cranks under More.' : 'Turn the crank with its slider.') : slowedBadge(radPerS)}</span>
      {labCase ? <Link className="gear-link vel-next" to="/lab/D09/solve" data-testid="d09-next">Back to the solved problems</Link>
        : step === 1 ? <Button className="vel-next" onClick={() => go(2)} data-testid="d09-next">Next: a counterweight</Button>
          : step === 2 ? <Button className="vel-next" onClick={() => go(3)} data-testid="d09-next">Next: more cylinders</Button>
            : <Link className="gear-link vel-next" to="/lab/D09/solve" data-testid="d09-next">Next: solved problems</Link>}
    </div>

    <details className="vel-more" onToggle={(e) => setMore(e.currentTarget.open)}><summary>More</summary>{more ? <div className="vel-more-body">
      {held ? <p data-testid="d09-more-wait">What this engine does appears here once you have run it.</p> : stateSentences(params).map((s) => <p key={s} data-testid="d09-state">{s}</p>)}
      {step === 1 ? (answered ? <MoreWaves theta={theta} /> : <p data-testid="d09-more-wait">The sizes of the two parts of the force appear here once you have made your guess or run the engine.</p>) : null}
      {step === 2 && !held ? <MoreLeft params={shareParams} own={own} all={answered} /> : null}
      {step === 3 && !held ? <MoreEngine params={params} order={order} before={labCase || before === null ? null : ENGINES[before]} /> : null}

      <NumberControl label="Crank angle" unit="°" text={typed ?? String(theta)} onText={scrub} min={0} max={FULL_TURN} step={1} testId="d09-exact-angle"
        error={badAngle ? `Type an angle from 0 to ${FULL_TURN}°. The crank is still at ${theta}°.` : undefined} />
      <div className="vel-controls">
        {[-10, -1, 1, 10].map((by) => <Button key={by} onClick={() => turnTo(theta + by)} data-testid={`d09-step${by}`}>{by < 0 ? 'Back' : 'Forward'} {Math.abs(by)}°</Button>)}
      </div>
      <Values params={params} />
      <p>Identical cylinders in one row at a steady speed. The connecting rod’s own mass and the gas force are left out, and the turning parts of the crank are taken to be balanced already. Draft content, faculty review pending.</p>
    </div> : null}</details>
  </section>;
}

// ---- The drawings and figures of the three activities ---------------------------------------------------------------------------------

/** `quiet`: a case before its action draws no force on the frame. */
function Machine({ params, thetaRad, label, across, quiet }: { params: Params; thetaRad: number; label: string; across: boolean; quiet: boolean }) {
  const run = solved(params);
  const reach = { along: run.exactLargestForce.value * PER_NEWTON, across: across ? run.primaryAmplitude * PER_NEWTON : 0 };
  return <figure className="d09-figure">
    <SidePicture className="vel-stage" testId="d09-side" data={sideView(params, thetaRad)} arrows={quiet ? [] : undefined} reach={reach} label={label} />
    <figcaption className="vel-note">{quiet ? 'Side view. The weight opposite the crank is the counterweight.'
      : `Side view. The arrow below the frame is the push on it: solid along the stroke${across ? ', dashed across it. The weight opposite the crank is the counterweight' : ''}.`}</figcaption>
  </figure>;
}
function Row({ params, thetaRad, label }: { params: Params; thetaRad: number; label: string }) {
  return <figure className="d09-figure">
    <TopPicture className="vel-stage" testId="d09-top" data={topView(params, thetaRad)} label={label} />
    <figcaption className="vel-note">Seen from above, numbered along the shaft. Each dial is that cylinder’s crank, with 0° towards its cylinder; z is in mm from the middle.</figcaption>
  </figure>;
}

function Waves({ upTo, theta, acted }: { upTo: number; theta: number; acted: boolean }) {
  const plot = useMemo(() => forceCurves(PRESET), []);
  const series = useMemo(() => PLOT_ORDER.map((id) => ({ name: plot.curves.find((c) => c.id === id)!.label, points: pointsOf(plot, id, upTo) })), [plot, upTo]);
  const ys = acted ? PLOT_ORDER.map((id) => plot.curves.find((c) => c.id === id)!.values[theta]!) : [];
  return <div data-testid="d09-curve" data-upto={upTo}>
    <p className="d09-title">{plot.title}</p>
    <LinePlot x={AXIS_X} y={axisY(plot.limitN)} height={270} series={series} cursor={{ x: theta, ys }}
      summary={upTo === 0 ? 'The plot of the force against crank angle is empty. Press Play or move the cursor to draw it.' : `${plot.textAlternative}${upTo < FULL_TURN ? ` Drawn so far to ${upTo}°.` : ''}`} />
    <p className="vel-note" data-testid="d09-axis">Positive is away from the shaft. The axis is fixed at −{plot.limitN} to +{plot.limitN} N.</p>
  </div>;
}

/** `held`: a case before its action shows the axes of its plot and no curve on them. */
function Left({ params, theta, held }: { params: Params; theta: number; held: boolean }) {
  const plot = useMemo(() => counterweightCurves(params), [params]);
  const series = useMemo(() => plot.curves.map((c) => ({ name: c.label, points: held ? [] : pointsOf(plot, c.id) })), [plot, held]);
  return <div className="d09-left" data-testid="d09-curve">
    <p className="d09-title">{plot.title}</p>
    <LinePlot x={AXIS_X} y={axisY(plot.limitN)} height={270} series={series} cursor={{ x: theta, ys: held ? [] : [plot.curves[0]!.values[theta]!, plot.curves[1]!.values[theta]!] }}
      summary={held ? 'The plot of the force left along and across the stroke is empty. Run the engine or turn the crank to draw it.' : plot.textAlternative} />
    <p className="vel-note" data-testid="d09-axis">Positive is away from the shaft along the stroke, and upward across it. The axis is fixed at −{plot.limitN} to +{plot.limitN} N.</p>
  </div>;
}

function Arrows({ params, order, onOrder }: { params: Params; order: Order; onOrder: (o: Order) => void }) {
  const diagram = phasorDiagram(params, order), box = boxOfDiagrams([phasorDiagram(params, '1'), phasorDiagram(params, '2')]);
  return <figure className="d09-figure">
    <figcaption className="d09-title">Arrow diagram: {ORDER_NAMES[order].toLowerCase()} <span>{diagram.scale}</span></figcaption>
    <Choice name="d09-order" testId="d09-orders" legend="Diagram" options={[['1', ORDER_NAMES['1']], ['2', ORDER_NAMES['2']]] as const} value={order} onPick={onOrder} />
    <ArrowPicture key={params.cylinders.length} className="vel-stage d09-arrows" testId="d09-diagram" diagram={diagram} box={box} label={diagramWords(diagram, params, order)} />
    <p className="vel-note" data-testid="d09-legend">{diagram.closedMarker ? 'The arrows close: these forces cancel.' : `Dashed: the ${diagram.sum!.label.replace('sum: ', 'sum, ')}.`} The numbers are the cylinders.</p>
  </figure>;
}

// ---- "More" ---------------------------------------------------------------------------------------------------------------------------

function MoreWaves({ theta }: { theta: number }) {
  const gap = useMemo(() => gapCurve(PRESET), []), table = useMemo(() => forceTable(PRESET), []);
  return <div data-testid="d09-more-waves">
    <p data-testid="d09-harmonics">{harmonicsSentence()}</p>
    <p className="d09-title">{gap.title}</p>
    <LinePlot x={AXIS_X} y={{ name: 'Exact minus sum', unit: 'N', min: -gap.limitN, max: gap.limitN }} height={200} series={[{ name: gap.curves[0]!.label, points: pointsOf(gap, 'gap') }]} cursor={{ x: theta }} summary={gap.textAlternative} />
    <PlotTable caption="The force every 30° over half a turn; the second half mirrors it" columns={table.head} rows={table.rows} testId="d09-table" />
  </div>;
}
function MoreLeft({ params, own, all }: { params: Params; own: Params | null; all: boolean }) {
  const base = own ?? PRESET;
  const left = useMemo(() => residualTable(base), [base]), table = useMemo(() => counterweightTable(params), [params]);
  return <div data-testid="d09-more-left">
    {all ? <>
      <p>What is left of each part of the force, along the stroke unless stated. Only the first two columns change with the share.</p>
      <DataTable table={left} label="What is left of each part for the four shares" testId="d09-residual" />
      <p data-testid="d09-half">{halfShareNote(own ? { ...own, counterweight: { ...own.counterweight!, share: 0.5 } } : SHARE_CASES[1]!)}</p>
    </> : <p data-testid="d09-more-wait">The comparison of all four shares appears here once you have made your guess or added a counterweight.</p>}
    <PlotTable caption="The force left every 30° over a turn" columns={table.head} rows={table.rows} testId="d09-table" />
  </div>;
}

const AMPLITUDE_ROWS = [['Once-a-turn force', 'primaryForce'], ['Once-a-turn couple', 'primaryCouple'], ['Twice-a-turn force', 'secondaryForce'], ['Twice-a-turn couple', 'secondaryCouple'], ['Largest exact force over a turn', 'exactLargestForce']] as const;
function MoreEngine({ params, order, before }: { params: Params; order: Order; before: Params | null }) {
  const table = engineTable(params, order), arms = armDiagram(params, order), now = amplitudes(params), was = before ? amplitudes(before) : null;
  const rows: Table = {
    head: ['Amplitude', `This engine, ${params.cylinders.length} cylinders`, ...(before ? [`Before, ${before.cylinders.length} cylinders`] : [])],
    rows: AMPLITUDE_ROWS.map(([name, key]) => [name, now[key], ...(was ? [was[key]] : [])]),
  };
  const armsBox = boxOfDiagrams([armDiagram(params, '1'), armDiagram(params, '2')]);
  return <div data-testid="d09-more-engine">
    <DataTable table={rows} label="The four amplitudes and the largest exact force" testId="d09-amplitudes" />
    {now.coupleNote ? <p>{now.coupleNote}</p> : null}
    <p>{ORDER_NAMES[order]}: the cosines and sines behind the diagram.</p>
    <DataTable table={table} label="Table of cylinders, angles and arms" testId="d09-engine-table" foot={table.sums} />
    <figure className="d09-figure">
      <figcaption className="d09-title">For the couple: each arrow times its arm z <span>{arms.scale}</span></figcaption>
      <ArrowPicture key={params.cylinders.length} className="vel-stage d09-arrows" testId="d09-arms" diagram={arms} box={armsBox} label={diagramWords(arms, params, order, true)} />
      <p className="vel-note">{arms.closedMarker ? 'These arrows close: no couple of this kind.' : `Dashed: the ${arms.sum!.label.replace('sum: ', 'sum, ')}.`}{noArmNote(params, order)}</p>
    </figure>
  </div>;
}

function Values({ params }: { params: Params }) {
  const single = params.cylinders.length === 1, share = params.counterweight?.share;
  const rows: readonly (readonly [string, ReactNode])[] = [
    ['Crank radius r', `${fig(mm(params.crankRadiusM), 0)} mm`],
    ['Connecting rod l', `${fig(mm(params.rodLengthM), 0)} mm`],
    ['Piston mass m of each cylinder', `${params.reciprocatingMassKg} kg`],
    ['Crank speed ω', `${trimmed(params.crankSpeedRadS, 1)} rad/s (${fig(rpmOf(params.crankSpeedRadS), 0)} rev/min)`],
    ...(single ? [] : [
      ['Cranks α, cylinder 1 first', params.cylinders.map((c) => `${fig(degrees(c.crankAngleRad), 0)}°`).join(', ')] as const,
      ['Places z along the shaft', `${params.cylinders.map((c) => trimmed(mm(c.axialM ?? 0), 1)).join(', ')} mm`] as const,
    ]),
    ...(share === undefined ? [] : [['Counterweight share c', trimmed(share)] as const]),
  ];
  return <dl className="vel-numbers" aria-label="The case on screen" data-testid="d09-values">{rows.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>;
}
