// D07 Experiment: one disc, one arrow diagram and three activities (topic SSOT 3.3 and 4). Every number, position, force and turn comes from
// model.ts through view.ts; this file holds the choices, runs the clock and shows the sentences. It solves nothing.
// A solved problem may open its own four or three masses here (?case=P001 or P005, SSOT 3.4); then only the first activity applies to them.
import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { NumberControl } from '../../src/shared/gears/NumberControl';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { CASES, TITLES, paramsOf } from './content';
import { lesson } from './lesson';
import { Disc, KnifePicture, PhasorPicture, TOPIC_DIAGRAM, boxOfArrows, forceArrowFits, onCircle, stageBox, viewBoxOf, viewPoint } from './Rig';
import type { Params } from './model';
import {
  ARROW_SCALE_TEXT, EXPERIMENT, RELEASE_BADGE, balanceMassKg, balanceMassText, degrees, discAt, discDrawing, fig, forceText, kgmm, knifeAlternative,
  massTable, momentSentences, nudged, numberOf, phasorDrawing, playAngleRad, radians, releaseAt, releaseSentence, residualSentence, rimAngleDeg,
  secondSpeedSentence, sig, slowedBadge, solved, speedSentence, stateSentences, textAlternative, unbalanceText, withBalanceAt, withExactBalance, wrapDeg, massText,
} from './view';

type Step = 1 | 2 | 3;
const STEPS: readonly (readonly [Step, string])[] = [[1, '1. Spin it'], [2, '2. Place the balance mass'], [3, '3. Rest it on knife edges']];
const INSTRUCTION: Record<Step, string> = {
  1: 'Run the disc and watch the force on the bearings.',
  2: 'Drag the balance mass round the rim until the bearings go quiet.',
  3: 'Set the disc on the knife edges and let it go.',
};
const GUESS: Record<Step, readonly [legend: string, options: readonly string[]]> = {
  1: ['My guess: if the speed doubles, the force on the bearings will be', ['twice as big', 'four times as big', 'the same']],
  2: ['My guess: the balance mass should go', ['opposite the heaviest mass', 'somewhere else']],
  3: ['My guess: the disc will', ['stop anywhere', 'stop with its heavy side down', 'stop with its heavy side up']],
};
const REMEMBER: Record<Step, string> = {
  1: 'The force goes with the square of the speed.',
  2: 'The balance goes opposite the unbalance U, not opposite the heaviest mass.',
  3: 'A balanced disc has its masses’ centre on the axis, so gravity cannot turn it.',
};
const WHY_SQUARE = 'Why the square? Twice as fast, each mass is going twice as fast round its circle and turning twice as quickly, so it needs four times the pull.';
/** The masses of the disc other than the heaviest, as the case gives them. */
const OTHERS = [...discAt().masses].sort((a, b) => b.massKg - a.massKg).slice(1);
const WHY_NOT_HEAVIEST = `Why not opposite the heaviest mass? The ${massText(OTHERS[0]!.massKg)} and ${massText(OTHERS[1]!.massKg)} masses pull too.`;
const STATIC_BALANCE = 'Static balance means the masses have their centre on the axis.';
const KNIFE_IDEA = lesson.concepts.find((c) => c.id === 'knife')!.body[1]!;
/** One tooth of the step buttons, in degrees of rotor angle. */
const STEP_DEG = 5;
/** The arrow scale of a solved problem's case: its arrows are far longer than those of the disc of the topic. */
const CASE_UNIT_KGM = 2e-3;
const LAB_CASES = ['P001', 'P005'] as const;
type LabCase = (typeof LAB_CASES)[number];
/** The cards these cases come from, by the headings the solved problems give them. */
const CASE_CARD: Record<LabCase, string> = { P001: 'Worked example 1', P005: 'Practice 1' };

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

function Choice<T extends string | number>({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}

/** The disc on the stage, with the balance mass to drag round its circle in the second activity. */
function DiscStage({ params, phiRad, label, drag }: { params: Params; phiRad: number; label: string; drag?: { readonly start: () => void; readonly move: (deg: number) => void; readonly end: () => void } | undefined }) {
  const drawing = discDrawing(params, phiRad), rim = drawing.rimMm, box = stageBox(rim), { svg, u } = useStageScale(2 * box.half), held = useRef(false);
  const trial = drag ? params.trialMass : undefined, at = trial ? onCircle(1000 * trial.radiusM, degrees(trial.angleRad + phiRad)) : null;
  // The angle on the disc under the pointer: its angle on the screen less the angle the disc has turned.
  const angleAt = (e: PointerEvent<SVGElement>): number => {
    const [x, y] = viewPoint(svg.current!, e.clientX, e.clientY, [-box.half, -box.top, 2 * box.half, box.top + box.bottom]);
    return wrapDeg(rimAngleDeg(x, -y) - Math.round(degrees(phiRad)));
  };
  const grab = drag ? {
    // The press must not start a text selection, or a later drag is taken for a drag of that text and cancelled. The mass takes no focus:
    // its keys are those of the slider.
    onPointerDown: (e: PointerEvent<SVGElement>) => { e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); held.current = true; drag.start(); drag.move(angleAt(e)); },
    onPointerMove: (e: PointerEvent<SVGElement>) => { if (held.current) drag.move(angleAt(e)); },
    onPointerUp: () => { if (held.current) { held.current = false; drag.end(); } },
    onPointerCancel: () => { if (held.current) { held.current = false; drag.end(); } },
  } : null;
  return <svg ref={svg} className="vel-stage" viewBox={viewBoxOf(rim)} role="img" aria-label={label} data-testid="d07-disc" data-phi={degrees(phiRad).toFixed(2)}>
    <Disc params={params} phiRad={phiRad} u={u}>
      {trial && at && grab ? <g>
        <circle r={1000 * trial.radiusM} fill="none" stroke="var(--output)" strokeWidth={1.5 * u} strokeDasharray={`${3 * u} ${5 * u}`} />
        <circle cx={at[0]} cy={at[1]} r={Math.max(22 * u, 26)} className="d07-hit" data-testid="d07-drag" {...grab} />
      </g> : null}
    </Disc>
  </svg>;
}

export function TryBalance() {
  const [search] = useSearchParams(), asked = search.get('case'), labCase = LAB_CASES.find((c) => c === asked) ?? null;
  return <Experiment key={labCase ?? 'disc'} labCase={labCase} />;
}

function Experiment({ labCase }: { labCase: LabCase | null }) {
  const own = labCase ? CASES[labCase] : null;
  const discOf = own ? (rpm: number): Params => paramsOf(own.masses, { kind: 'add', given: 'radius', radiusM: own.balanceMm / 1000 }, rpm) : discAt;
  const startRpm = own ? own.rpm : EXPERIMENT.startRevPerMin;
  // A solved problem's case offers only the speeds at which its force arrow, at the printed scale, stays on the drawing.
  const speeds: readonly number[] = own ? [own.rpm, ...EXPERIMENT.speedsRevPerMin].filter((n) => forceArrowFits(discOf(n))) : EXPERIMENT.speedsRevPerMin;

  const reduced = useReducedMotion();
  const [step, setStep] = useState<Step>(1), [rpm, setRpm] = useState<number>(startRpm), [phi, setPhi] = useState(0), [playing, setPlaying] = useState(false);
  const [guess, setGuess] = useState<string | null>(null), [typed, setTyped] = useState<string | null>(null);
  const [runs, setRuns] = useState<readonly number[]>([]);
  const [angle, setAngle] = useState<number>(EXPERIMENT.balanceStartDeg), [placed, setPlaced] = useState<readonly number[]>([]), [closedSeen, setClosedSeen] = useState(false), [tries, setTries] = useState(0);
  const [withMass, setWithMass] = useState(false), [releaseSec, setReleaseSec] = useState<number | null>(null), [released, setReleased] = useState<readonly boolean[]>([]);
  const clock = useRef({ from: 0, screen: 0 }), angleNow = useRef<number>(EXPERIMENT.balanceStartDeg);

  const knife = withMass ? withExactBalance() : discAt();
  const turn = releaseSec === null ? null : releaseAt(knife, releaseSec);
  const releasing = turn !== null && !turn.done;

  usePlayClock(playing, (seconds) => { clock.current.screen += seconds; setPhi(playAngleRad(clock.current.from + clock.current.screen)); });
  usePlayClock(releasing, (seconds) => {
    const next = (releaseSec ?? 0) + seconds;
    setReleaseSec(next);
    if (releaseAt(knife, next).done) setReleased((list) => (list.includes(withMass) ? list : [...list, withMass]));
  });

  const stop = () => { setPlaying(false); setTyped(null); };
  const reset = () => {
    stop(); setPhi(0); setRpm(startRpm); setRuns([]); setGuess(null);
    angleNow.current = EXPERIMENT.balanceStartDeg; setAngle(EXPERIMENT.balanceStartDeg); setPlaced([]); setClosedSeen(false); setTries(0);
    setWithMass(false); setReleaseSec(null); setReleased([]);
  };
  const go = (s: Step) => { if (s !== step) { setStep(s); reset(); } };

  // ---- Playing -------------------------------------------------------------------------------------------------------------------------
  const play = () => {
    if (step === 1) setRuns((list) => (list[list.length - 1] === rpm ? list : [...list, rpm]));
    if (reduced) return;
    if (playing) { setPlaying(false); return; }
    clock.current = { from: (phi / (2 * Math.PI)) * EXPERIMENT.displayTurnSeconds, screen: 0 };
    setTyped(null); setPlaying(true);
  };
  const chooseSpeed = (n: number) => { stop(); setRpm(n); };
  const turnTo = (deg: number) => { setPlaying(false); setTyped(null); setPhi(radians(wrapDeg(deg))); };
  const scrub = (text: string) => {
    const n = Number(text.trim().replace(/\u2212/g, '-').replace(',', '.'));
    setPlaying(false); setTyped(text);
    if (text.trim() !== '' && Number.isFinite(n) && n >= 0 && n <= 360) setPhi(radians(wrapDeg(n)));
  };

  // ---- The balance mass ----------------------------------------------------------------------------------------------------------------
  const preview = (deg: number) => { angleNow.current = deg; setAngle(deg); };
  const place = (deg: number) => {
    if (placed[placed.length - 1] === deg) return;
    setPlaced([...placed, deg]); setTries(tries + 1);
    if (phasorDrawing(withBalanceAt(deg)).closedMarker) setClosedSeen(true);
  };
  const commit = () => place(angleNow.current);
  const keys = (e: KeyboardEvent) => {
    const way = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : null;
    if (way === null) return;
    e.preventDefault();
    preview(nudged(angleNow.current, way, e.shiftKey));
  };
  const undo = () => {
    const before = placed.slice(0, -1), deg = before[before.length - 1] ?? EXPERIMENT.balanceStartDeg;
    setPlaced(before); preview(deg);
  };

  // ---- The knife edges -----------------------------------------------------------------------------------------------------------------
  const release = () => {
    // With reduced motion the disc goes straight to where it rests, and the two ends are shown side by side.
    if (reduced) { setReleaseSec(360 / EXPERIMENT.releaseDegPerSecond); setReleased((list) => (list.includes(withMass) ? list : [...list, withMass])); return; }
    setReleaseSec(0);
    if (releaseAt(knife, 0).done) setReleased((list) => (list.includes(withMass) ? list : [...list, withMass]));
  };

  // ---- What is on screen ---------------------------------------------------------------------------------------------------------------
  const params = step === 2 ? withBalanceAt(angle) : discOf(rpm);
  const ran = runs[runs.length - 1], before = [...runs].reverse().find((n) => n !== ran);
  const committed = placed[placed.length - 1];
  const says = step === 1 ? (ran === undefined ? '' : before === undefined ? speedSentence(ran, discOf) : secondSpeedSentence(before, ran, discOf))
    : step === 2 ? (committed === undefined ? '' : residualSentence(withBalanceAt(committed)))
      : turn?.done ? releaseSentence(knife) : '';
  const done = step === 1 ? new Set(runs).size >= 2 : step === 2 ? closedSeen || tries >= EXPERIMENT.triesToExplore : released.includes(false) && released.includes(true);
  const states = step === 1 ? stateSentences(discOf(rpm)) : [];
  // What answers a step's guess shows once the learner has guessed, or has done what the guess is about: run the disc at two speeds,
  // placed the balance mass, released the disc. A solved problem's case asks for no guess and opens before the action like the topic's disc,
  // so that it does not answer that disc's guess on entry.
  const answered = guess !== null || (step === 1 ? new Set(runs).size >= 2 : step === 2 ? tries > 0 : released.length > 0);
  // Whether the disc on the stage carries the balance mass, which the unbalance and the table of the three masses leave out.
  const fitted = step === 2 || (step === 3 && withMass);

  const unit = own ? CASE_UNIT_KGM : undefined;
  const phasor = step === 3 ? null : step === 2 ? phasorDrawing(params) : ran === undefined ? null : phasorDrawing(discOf(rpm), unit);
  const diagramBox = own && phasor ? boxOfArrows([...phasor.arrows, ...(phasor.total ? [phasor.total] : [])]) : TOPIC_DIAGRAM;
  const scaleText = phasor?.scale ?? (own ? `10 units = ${String(10000 * CASE_UNIT_KGM)} kg·mm` : ARROW_SCALE_TEXT);
  const diagramLabel = !phasor ? 'The arrow diagram is empty. Press Play to fill it.'
    : `Arrows on the disc, head to tail: ${phasor.arrows.map((a) => a.label).join(', ')}.${step === 2 ? ` Then the balance mass’s arrow from the last head.${phasor.closedMarker ? ' The arrows close.' : ''}` : phasor.total ? ` Their ${phasor.total.label}.` : ''}`;
  const table = massTable(discOf(rpm)), why = solved(discOf(rpm));
  const exactDeg = numberOf(solved(discAt()).correctionAngle);

  return <section className="try-velocity d07-try" data-testid="d07-experiment" aria-label="A disc with masses on a shaft" data-step={step}>
    {labCase ? <p className="d07-case" data-testid="d07-case">{CASE_CARD[labCase]}: <strong>{TITLES['D07-' + labCase]}</strong>, at its own speed or another. <Link className="gear-link" to="/lab/D07/experiment">Back to the disc of this topic</Link></p>
      : <nav className="d07-steps" aria-label="Activities">{STEPS.map(([s, text]) => <Button key={s} tone={s === step ? 'primary' : 'secondary'} aria-current={s === step ? 'step' : undefined} onClick={() => go(s)}>{text}</Button>)}</nav>}
    <p className="vel-instruction" data-testid="d07-instruction">{INSTRUCTION[step]}</p>
    {labCase ? null : <div className="gear-controls"><Choice name={`d07-guess-${step}`} legend={GUESS[step][0]} options={GUESS[step][1].map((o) => [o, o] as const)} value={guess} onPick={setGuess} /></div>}

    {step === 3 ? <div className={reduced && turn?.done ? 'd07-stage d07-pair' : 'd07-stage d07-one'}>
      {reduced && turn?.done ? <figure className="d07-still"><KnifePicture className="vel-stage" params={knife} phiRad={0} label={'Before: ' + knifeAlternative(knife, 0)} /><figcaption>Before</figcaption></figure> : null}
      <figure className="d07-still">
        <div data-testid="d07-knife" data-phi={degrees(turn?.phiRad ?? 0).toFixed(2)}><KnifePicture className="vel-stage" params={knife} phiRad={turn?.phiRad ?? 0} label={knifeAlternative(knife, turn?.phiRad ?? 0)} /></div>
        {reduced && turn?.done ? <figcaption>After</figcaption> : null}
      </figure>
    </div> : <div className="d07-stage">
      <div>
        <DiscStage params={params} phiRad={phi} label={textAlternative(params, phi)} drag={step === 2 ? { start: () => setPlaying(false), move: preview, end: commit } : undefined} />
        {step === 2 ? <div className="vel-handle">
          <label htmlFor="d07-angle">Angle of the balance mass: <span data-testid="d07-angle-text">{angle}°</span></label>
          <input id="d07-angle" type="range" min={0} max={359} step={1} value={angle} aria-valuetext={`${angle} degrees`} data-testid="d07-angle"
            onChange={(e) => preview(Number(e.target.value))} onKeyDown={keys} onKeyUp={commit} onPointerUp={commit} onBlur={() => { if (placed.length || angle !== EXPERIMENT.balanceStartDeg) commit(); }} />
          <p className="vel-note">Drag the mass or the slider. Arrow keys move it 1°; with Shift, 10°.</p>
        </div> : null}
      </div>
      <figure className="d07-diagram">
        <figcaption><strong>On the disc</strong> <span>{scaleText}</span></figcaption>
        <PhasorPicture className="vel-stage" testId="d07-phasor" drawing={phasor} box={diagramBox} total={step !== 2} label={diagramLabel} />
        <p className="vel-note" data-testid="d07-legend">{!phasor ? 'Press Play to draw the arrows.' : step === 2 ? 'Solid: the three masses. Dashed: the balance mass.' : phasor.total ? `Dashed ${phasor.total.label}` : 'The arrows close.'}</p>
      </figure>
    </div>}

    {states.map((s) => <p key={s} className="vel-state">{s}</p>)}
    <p className="vel-observation" role="status" data-testid="d07-says">{says}</p>
    {step === 1 && before !== undefined ? <p className="vel-note" data-testid="d07-before">Speed changed from {before} to {ran} rev/min. Before: {forceText(solved(discOf(before)).rotatingForce)} at {before} rev/min.</p> : null}
    {done ? <p className="d07-done" role="status" data-testid="d07-done">You have done this part. Remember: {REMEMBER[step]}</p> : null}

    <div className="vel-controls">
      {step === 3 ? <Button tone="primary" onClick={release} data-testid="d07-release">Release</Button> : null}
      {step === 1 || (step === 2 && !reduced) ? <Button tone="primary" onClick={play} data-testid="d07-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{reduced ? 'Run' : playing ? 'Pause' : 'Play'}</Button> : null}
      <Button onClick={reset} data-testid="d07-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      {step === 3 ? <span className="vel-badge" data-testid="d07-badge">{RELEASE_BADGE}</span> : <span className="vel-badge" data-testid="d07-badge">{reduced ? 'Turn the disc under More.' : slowedBadge(rpm)}</span>}
      {labCase ? <Link className="gear-link vel-next" to="/lab/D07/solve" data-testid="d07-next">Back to the solved problems</Link>
        : step === 1 ? <Button className="vel-next" onClick={() => go(2)} data-testid="d07-next">Next: place the balance mass</Button>
          : step === 2 ? <Button className="vel-next" onClick={() => go(3)} data-testid="d07-next">Next: knife edges</Button>
            : <Link className="gear-link vel-next" to="/lab/D07/solve" data-testid="d07-next">Next: solved problems</Link>}
    </div>

    {step === 2 ? null : <div className="gear-controls">
      {step === 1 ? <Choice name="d07-speed" legend="Speed (rev/min)" options={speeds.map((n) => [n, String(n)] as const)} value={rpm} onPick={chooseSpeed} /> : null}
      {step === 3 ? <Choice name="d07-knife-mass" legend="The disc" options={[['without', 'Without balance mass'], ['with', 'With balance mass']] as const} value={withMass ? 'with' : 'without'} onPick={(v) => { setWithMass(v === 'with'); setReleaseSec(null); }} /> : null}
    </div>}

    <details className="vel-more"><summary>More</summary><div className="vel-more-body">
      {step === 1 ? <>
        <p data-testid="d07-unbalance">U = {unbalanceText(why)}.</p>
        {answered ? <>
          <p data-testid="d07-forces">The force at each speed: {speeds.map((n) => `${forceText(solved(discOf(n)).rotatingForce)} at ${n} rev/min`).join('; ')}.</p>
          <p>{WHY_SQUARE}</p>
        </> : null}
      </> : null}
      {step === 2 ? <>
        {answered ? <>
          <p data-testid="d07-exact">The exact balance: {balanceMassText(balanceMassKg())} at {fig(degrees(exactDeg), 1)}° ({fig(degrees(exactDeg), 3)}°), on a {fig(1000 * EXPERIMENT.balanceRadiusM, 0)} mm circle.</p>
          <p data-testid="d07-near">Force left near it: {[210, 211, 213, 215].map((a) => `${forceText(solved(withBalanceAt(a)).residualForce!)} at ${a}°`).join('; ')}.</p>
          <p>{WHY_NOT_HEAVIEST}</p>
        </> : null}
        <div className="vel-controls"><Button disabled={!placed.length} onClick={undo} data-testid="d07-undo">Undo</Button></div>
      </> : null}
      {step === 3 ? <>
        {answered ? <>
          {/* The disc on the knife edges, with or without the balance mass. */}
          {momentSentences(knife).map((s) => <p key={s} data-testid="d07-moment">{s}</p>)}
          <p>{STATIC_BALANCE}</p>
          <details className="d07-why"><summary>Why?</summary><p>{KNIFE_IDEA}</p></details>
        </> : null}
      </> : <>
        <NumberControl label="Rotor angle" unit="°" text={typed ?? fig(degrees(phi), 0)} onText={scrub} min={0} max={360} step={1} testId="d07-rotor" />
        <div className="vel-controls">
          <Button onClick={() => turnTo(degrees(phi) - STEP_DEG)} data-testid="d07-back">Back {STEP_DEG}°</Button>
          <Button onClick={() => turnTo(degrees(phi) + STEP_DEG)} data-testid="d07-forward">Forward {STEP_DEG}°</Button>
        </div>
      </>}
      <div className="gear-scroll" role="region" aria-label="Table of the masses" tabIndex={0}><table className="gear-table" data-testid="d07-masses">
        {fitted ? <caption>The three masses, without the balance mass</caption> : null}
        <thead><tr>{table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{table.rows.map((r, i) => <tr key={i}>{r.map((c, k) => (k ? <td key={k}>{c}</td> : <th key={k} scope="row">{c}</th>))}</tr>)}</tbody>
      </table></div>
      <dl className="vel-numbers" aria-label="The case on the disc">
        {step === 2 && !answered ? null : <div><dt>{fitted ? 'U of the three masses, without the balance mass' : 'Unbalance U'}</dt><dd>{table.total}</dd></div>}
        <div><dt>{fitted ? 'Sum of m r, without the balance mass' : 'Sum of m r'}</dt><dd>{sig(kgmm(why.sumMassRadius))} kg·mm</dd></div>
        <div><dt>Speed</dt><dd>{step === 3 ? 'at rest' : `${step === 2 ? EXPERIMENT.startRevPerMin : rpm} rev/min`}</dd></div>
        {labCase ? null : <div><dt>{fitted ? 'Balance mass' : 'Balance mass, not on the disc now'}</dt><dd>{balanceMassText(balanceMassKg())} at {fig(1000 * EXPERIMENT.balanceRadiusM, 0)} mm</dd></div>}
      </dl>
      <p>One rigid disc with point masses, all in one plane, at a constant speed. The force is the turning part only, on the two bearings together. Draft content, faculty review pending.</p>
    </div></details>
  </section>;
}
