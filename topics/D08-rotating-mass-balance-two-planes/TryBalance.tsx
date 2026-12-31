// D08 Experiment: one shaft, one arrow diagram and three activities (topic SSOT 3.3 and 4). Every number, position, force and arrow comes
// from model.ts through view.ts; this file holds the choices, runs the clock and shows the sentences. It solves nothing.
// A solved problem may open its own masses, planes and speed here (?case=P001, P003, P005 or P008, SSOT 3.4); the third activity works on them.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { NumberControl } from '../../src/shared/gears/NumberControl';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { CASES, TITLES, paramsOf } from './content';
import { COUPLE_FRAME, EndPicture, FORCE_FRAME, PolygonPicture, SidePicture, boxOfPolygon, endHalf, forceStep, sideBox, viewPoint } from './Rig';
import type { DiagramBox, Polygon } from './Rig';
import type { Params } from './model';
import {
  COUPLE_POLYGON_SCALE_TEXT, COUPLE_WAITS, COUPLE_WAITS_STILL, DIAGRAM_TITLE, DIAGRAM_WAITS, DIAGRAM_WAITS_CASE, EXPERIMENT, FORCE_POLYGON_SCALE_TEXT, STATE_SENTENCES, angleText, balanceMassText, balancedInL, closedSettings,
  coupleDrawing, degrees, exactBalanceSentence, feelSentence, fig, forceDrawing, forceText, knifeAlternative, loadsOf, massTable, mm, nearBest, numberOf, nudged,
  onePlaneSentence, onePlaneSentences, pairCase, pairSentences, playAngleRad, presetCase, radians, releaseSentence, residualSentence, slowedBadge, solved,
  spinSentence, spinToSee, stateSentences, textAlternative, withBalancesAt, withheldAlternative, wrapDeg,
} from './view';

type Step = 1 | 2 | 3;
type Plane = 'l' | 'm';
interface Angles { readonly l: number; readonly m: number }
const STEPS: readonly (readonly [Step, string])[] = [[1, '1. Balanced at rest'], [2, '2. One plane only'], [3, '3. Two planes']];
const INSTRUCTION: Record<Step, string> = {
  1: 'Put the shaft on knife edges, then spin it.',
  2: 'Balance the three-mass shaft in plane L only, as you did for one plane.',
  3: 'Turn the balance mass in plane M until the couple polygon closes, then the one in plane L until the force polygon closes.',
};
/** The third activity before a guess or a turned mass: the order of the two masses is the guess, so it is not given. */
const INSTRUCTION_BEFORE = 'Turn the balance masses in planes L and M until both polygons close.';
const GUESS: Record<Step, readonly [legend: string, options: readonly string[]]> = {
  1: ['My guess: when the shaft spins', ['the bearings will feel nothing', 'each bearing is pushed the same way', 'the bearings are pushed opposite ways']],
  2: ['My guess: balanced in plane L alone, the running shaft will be', ['quiet', 'still shaking']],
  3: ['My guess: to balance the shaft, set first', ['the L mass', 'the M mass', 'either one']],
};
const REMEMBER: Record<Step, string> = {
  1: 'A closed force polygon does not mean a quiet shaft.',
  2: 'The one-plane rule removes the force, not the couple.',
  3: 'Two balance masses in two planes can quieten both bearings.',
};
const START: Angles = { l: EXPERIMENT.balanceStartDeg, m: EXPERIMENT.balanceStartDeg };
const PLANE_NAME: Record<Plane, string> = { l: 'L', m: 'M' };
/** One press of the step buttons, in degrees of rotor angle. */
const STEP_DEG = 5;
const LAB_CASES = ['P001', 'P003', 'P005', 'P008'] as const;
type LabCase = (typeof LAB_CASES)[number];
/** The cards these cases come from, by the headings the solved problems give them. */
const CASE_CARD: Record<LabCase, string> = { P001: 'Worked example 1', P003: 'Worked example 3', P005: 'Practice 1', P008: 'Practice 4' };
/** The frame of the force polygon of the two masses of the first activity: there and back along one line. */
const PAIR_FRAME: DiagramBox = { x0: -16, x1: 68, y0: -18, y1: 22 };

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

function Choice<T extends string>({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}

/** Settings of the balance masses used only to choose a drawing scale that holds them at any angle. */
const AROUND = [0, 90, 180, 270] as const;
const samples = (base: Params): Params[] => AROUND.flatMap((l) => AROUND.map((m) => withBalancesAt(l, m, base)));
const union = (boxes: readonly DiagramBox[]): DiagramBox => ({
  x0: Math.min(...boxes.map((b) => b.x0)), x1: Math.max(...boxes.map((b) => b.x1)), y0: Math.min(...boxes.map((b) => b.y0)), y1: Math.max(...boxes.map((b) => b.y1)),
});

/** What the drawing of a polygon says to a reader who cannot see it. */
function polygonWords(kind: 'couple' | 'force', p: Polygon): string {
  const head = kind === 'couple' ? 'Couple polygon about plane L, on the shaft, head to tail: ' : 'Force polygon, on the shaft, head to tail: ';
  const balance = p.balance.length ? ` Then ${p.balance.map((a) => `the ${a.label} arrow`).join(' and ')}.` : '';
  const end = p.closedMarker ? ' It closes.' : p.total ? ` It does not close: ${p.total.label}.` : ' It closes.';
  return head + p.arrows.map((a) => a.label).join(', ') + '.' + balance + (p.balance.length && !p.closedMarker ? ' It does not close.' : end);
}
const legendOf = (kind: 'couple' | 'force', p: Polygon): string => {
  if (p.closedMarker) return `The ${kind} polygon closes.`;
  if (p.balance.length) return p.total ? 'Solid: the masses. Thin dashed: their total. Thick dashed: the balance masses.' : 'Solid: the masses. Thick dashed: the balance masses.';
  return p.total ? `Dashed: the total, ${p.total.label}.` : `The ${kind} polygon closes.`;
};

function Diagram({ kind, polygon, box, testId }: { kind: 'couple' | 'force'; polygon: Polygon; box: DiagramBox; testId: string }) {
  return <figure className="d08-diagram" data-kind={kind}>
    <figcaption><strong>{DIAGRAM_TITLE}: {kind} polygon</strong> <span>{kind === 'couple' ? COUPLE_POLYGON_SCALE_TEXT : FORCE_POLYGON_SCALE_TEXT}</span></figcaption>
    <PolygonPicture className="vel-stage" testId={testId} drawing={polygon} box={box} label={polygonWords(kind, polygon)} />
    <p className="vel-note" data-testid={testId + '-legend'}>{legendOf(kind, polygon)}</p>
  </figure>;
}

export function TryBalance() {
  const [search] = useSearchParams(), asked = search.get('case'), labCase = LAB_CASES.find((c) => c === asked) ?? null;
  return <Experiment key={labCase ?? 'shaft'} labCase={labCase} />;
}

function Experiment({ labCase }: { labCase: LabCase | null }) {
  const own = labCase ? CASES[labCase] : null;
  const base = useMemo(() => (own ? paramsOf(own.masses, own) : presetCase()), [own]);
  const rpm = own ? own.rpm : EXPERIMENT.speedRevPerMin;

  const reduced = useReducedMotion();
  const [step, setStep] = useState<Step>(labCase ? 3 : 1), [phi, setPhi] = useState(0), [playing, setPlaying] = useState(false), [typed, setTyped] = useState<string | null>(null);
  const [guess, setGuess] = useState<string | null>(null);
  // Activity 1: released on the knife edges, then spun on the bearings. `turned` stays once Play has been pressed at all.
  const [onKnife, setOnKnife] = useState(true), [released, setReleased] = useState(false), [spun, setSpun] = useState(false), [turned, setTurned] = useState(false);
  // Activity 2: the mass in plane L, and Play after it.
  const [inL, setInL] = useState(false), [ranInL, setRanInL] = useState(false);
  // Activity 3: the balance mass picked to turn, if any, and the two angles as shown and as committed.
  const [plane, setPlane] = useState<Plane | null>(null), [angles, setAngles] = useState<Angles>(START), [committed, setCommitted] = useState<Angles>(START);
  const [tries, setTries] = useState(0), [seen, setSeen] = useState({ couple: false, force: false });
  const clock = useRef({ from: 0, screen: 0 }), now = useRef<Angles>(START);

  usePlayClock(playing, (seconds) => { clock.current.screen += seconds; setPhi(playAngleRad(clock.current.from + clock.current.screen)); });

  const stop = () => { setPlaying(false); setTyped(null); };
  const reset = () => {
    stop(); setPhi(0); setGuess(null); setOnKnife(true); setReleased(false); setSpun(false); setTurned(false); setInL(false); setRanInL(false);
    now.current = START; setPlane(null); setAngles(START); setCommitted(START); setTries(0); setSeen({ couple: false, force: false });
  };
  const go = (s: Step) => { if (s !== step) { setStep(s); reset(); } };

  // ---- Playing and the rotor angle ----------------------------------------------------------------------------------------------------
  const play = () => {
    if (step === 1) { setOnKnife(false); setTurned(true); if (released) setSpun(true); }
    if (step === 2 && inL) setRanInL(true);
    if (reduced) return;
    if (playing) { setPlaying(false); return; }
    clock.current = { from: (phi / (2 * Math.PI)) * EXPERIMENT.displayTurnSeconds, screen: 0 };
    setTyped(null); setPlaying(true);
  };
  const release = () => { stop(); setPhi(0); setOnKnife(true); setReleased(true); };
  const balanceInL = () => { if (!inL) { stop(); setInL(true); } };
  const turnTo = (deg: number) => { setPlaying(false); setTyped(null); setPhi(radians(wrapDeg(deg))); };
  const scrub = (text: string) => {
    const n = Number(text.trim().replace(/\u2212/g, '-').replace(',', '.'));
    setPlaying(false); setTyped(text);
    if (text.trim() !== '' && Number.isFinite(n) && n >= 0 && n <= 360) setPhi(radians(wrapDeg(n)));
  };

  // ---- The balance masses ---------------------------------------------------------------------------------------------------------------
  /** A closed ring that is on screen counts, on the polygon it is on. */
  const note = (at: Angles, shown: Plane) => {
    const params = withBalancesAt(at.l, at.m, base), kind = shown === 'm' ? 'couple' : 'force';
    if ((shown === 'm' ? coupleDrawing(params) : forceDrawing(params)).closedMarker) setSeen((s) => ({ ...s, [kind]: true }));
  };
  const choosePlane = (p: Plane) => { setPlane(p); note(committed, p); };

  // ---- What is on screen ------------------------------------------------------------------------------------------------------------------
  const params: Params = step === 1 ? pairCase() : step === 2 ? (inL ? balancedInL() : base) : withBalancesAt(angles.l, angles.m, base);
  const kept = step === 3 ? withBalancesAt(committed.l, committed.m, base) : params;
  const knife = step === 1 && onKnife;
  // What answers a step's guess shows once the learner has guessed, or has done what the guess is about: spun the pair, spun the shaft with
  // the mass in plane L, turned a balance mass. A solved problem's case asks for no guess and opens before the action like the topic's shaft,
  // so that it does not answer that shaft's guess on entry.
  const answered = guess !== null || (step === 1 ? turned : step === 2 ? ranInL : tries > 0);
  // The second activity's guess is about the running shaft, so its forces wait for the run or the guess.
  const held = step === 2 && inL && !answered;
  // The couple polygon is the same before and after the mass goes into plane L, so its open gap waits from the start of that activity.
  const gapHeld = step === 2 && !answered;
  // The third activity's guess is which mass to set first: until a guess or a pick, neither plane is selected and no polygon is drawn.
  const turning: Plane | null = plane ?? (answered ? 'm' : null);
  const noPlane = step === 3 && turning === null;
  // Whether the shaft on the stage carries balance masses, which the numbers and the table of its own masses leave out.
  const fitted = step !== 1 && !!params.trial;
  const without = step === 2 ? 'without the balance mass' : 'without the balance masses';
  // Scales chosen once for a case, so that dragging does not change them.
  const room = useMemo(() => {
    const all = samples(base), rim = sideBox(all[0]!).rim;
    return { all, step: forceStep(rim, [base, ...all]) };
  }, [base]);
  const pairStep = forceStep(sideBox(pairCase()).rim, [pairCase()]);
  const stepMm = step === 1 ? pairStep : room.step;
  const caseFrames = useMemo(() => (own ? { couple: union(room.all.map((p) => boxOfPolygon(coupleDrawing(p)))), force: union(room.all.map((p) => boxOfPolygon(forceDrawing(p)))) } : null), [own, room]);
  const frameOf = (kind: 'couple' | 'force'): DiagramBox => {
    if (caseFrames) return caseFrames[kind];
    if (step === 1) return kind === 'force' ? PAIR_FRAME : boxOfPolygon(coupleDrawing(pairCase()));
    return kind === 'couple' ? COUPLE_FRAME : FORCE_FRAME;
  };
  const kind: 'couple' | 'force' = step === 1 ? 'force' : step === 2 || turning !== 'l' ? 'couple' : 'force';
  const other = kind === 'couple' ? 'force' : 'couple';
  const drawingOf = (k: 'couple' | 'force') => (k === 'couple' ? coupleDrawing(params) : forceDrawing(params));

  const says = step === 1 ? (onKnife ? (released ? releaseSentence(pairCase()) : '') : spinSentence(pairCase()))
    : step === 2 ? (!inL ? feelSentence(base) : held ? spinToSee(reduced ? 'Run' : 'Play') : ranInL ? onePlaneSentence() : residualSentence(balancedInL()))
      : residualSentence(kept);
  const before = loadsOf(solved(base)), after = loadsOf(solved(kept));
  const compare = step === 2 && inL && answered ? `Before: ${forceText(before.a)} at A and ${forceText(before.b)} at B. With the mass in plane L: ${forceText(after.a)} at A and ${forceText(after.b)} at B.`
    : step === 3 ? `Before balancing: ${forceText(before.a)} at A and ${forceText(before.b)} at B. With both balance masses as set: ${forceText(after.a)} at A and ${forceText(after.b)} at B.` : '';
  const done = step === 1 ? spun : step === 2 ? inL && ranInL : (seen.couple && seen.force) || tries >= EXPERIMENT.triesToExplore;

  const words = knife ? knifeAlternative(params) : held ? withheldAlternative(phi) : textAlternative(params, phi);
  const endWords = `End view from the right-hand end. ${words}`;
  const trialL = step === 2 && inL ? balancedInL().trial!.l! : null;
  const table = massTable(base), run = solved(base), shown = solved(params);
  const rim = sideBox(params).rim, half = endHalf(rim);

  const preview = (deg: number) => { if (!turning) return; now.current = { ...now.current, [turning]: deg }; setAngles(now.current); };
  const commit = () => {
    const at = now.current;
    if (at.l === committed.l && at.m === committed.m) return;
    setCommitted(at); setTries(tries + 1); if (turning) note(at, turning);
  };
  const keys = (e: KeyboardEvent) => {
    const way = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : null;
    if (way === null || !turning) return;
    e.preventDefault();
    preview(nudged(now.current[turning], way, e.shiftKey));
  };

  // The selected balance mass can be dragged round its circle in the end view.
  const gripped = useRef(false);
  const selected = step === 3 ? (turning === 'l' ? params.correctionRadii.lM : params.correctionRadii.mM) : 0;
  const angleAt = (e: PointerEvent<SVGElement>): number => {
    const [x, y] = viewPoint(e.currentTarget.ownerSVGElement!, e.clientX, e.clientY, [-half, -half, 2 * half, 2 * half]);
    return wrapDeg(Math.round(degrees(Math.atan2(-y, x) - phi)));
  };
  const grab = {
    // The press must not start a text selection, or a later drag is taken for a drag of that text and cancelled. The mass takes no focus:
    // its keys are those of the slider.
    onPointerDown: (e: PointerEvent<SVGElement>) => { e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); gripped.current = true; setPlaying(false); preview(angleAt(e)); },
    onPointerMove: (e: PointerEvent<SVGElement>) => { if (gripped.current) preview(angleAt(e)); },
    onPointerUp: () => { if (gripped.current) { gripped.current = false; commit(); } },
    onPointerCancel: () => { if (gripped.current) { gripped.current = false; commit(); } },
  };

  return <section className="try-velocity d08-try" data-testid="d08-experiment" aria-label="A shaft with masses in several planes" data-step={step}>
    {labCase ? <p className="d08-case" data-testid="d08-case">{CASE_CARD[labCase]}: <strong>{TITLES['D08-' + labCase]}</strong>, at {rpm} rev/min. <Link className="gear-link" to="/lab/D08/experiment">Back to the shaft of this topic</Link></p>
      : <nav className="d08-steps" aria-label="Activities">{STEPS.map(([s, text]) => <Button key={s} tone={s === step ? 'primary' : 'secondary'} aria-current={s === step ? 'step' : undefined} onClick={() => go(s)}>{text}</Button>)}</nav>}

    <div className="d08-head">
      <p className="vel-instruction" data-testid="d08-instruction">{step === 3 && !answered ? INSTRUCTION_BEFORE : INSTRUCTION[step]}</p>
      {labCase ? null : <div className="gear-controls">
        <Choice name={`d08-guess-${step}`} legend={GUESS[step][0]} options={GUESS[step][1].map((o) => [o, o] as const)} value={guess} onPick={setGuess} />
      </div>}
      <div className="d08-stage">
        <figure className="d08-machine">
          <SidePicture className="vel-stage" testId="d08-side" params={params} phiRad={phi} step={held ? undefined : stepMm} support={knife ? 'knife' : 'bearings'} label={`Side view of the shaft. ${words}`} />
          <p className="vel-note">Side view. Bearings A at {fig(mm(params.bearings.aM), 0)} and B at {fig(mm(params.bearings.bM), 0)} mm; planes L at {fig(mm(params.planes.lM), 0)} and M at {fig(mm(params.planes.mM), 0)} mm.{knife ? ' Resting on two knife edges.' : ''}</p>
          <div className="d08-end">
            <EndPicture className="vel-stage" testId="d08-end" params={params} phiRad={phi} step={held ? undefined : stepMm} knife={knife} label={endWords} svgProps={{ 'data-phi': degrees(phi).toFixed(2) } as object}>
              {step === 3 && turning ? (u) => {
                const deg = angles[turning] + degrees(phi), x = mm(selected) * Math.cos(radians(deg)), y = -mm(selected) * Math.sin(radians(deg));
                return <g>
                  <circle r={mm(selected)} fill="none" stroke="var(--output)" strokeWidth={1.5 * u} strokeDasharray={`${3 * u} ${5 * u}`} />
                  <circle cx={x} cy={y} r={22 * u} className="d08-hit" data-testid="d08-drag" {...grab} />
                </g>;
              } : undefined}
            </EndPicture>
            <p className="vel-note">End view from the right-hand end. Each mass is labelled with its place z along the shaft.</p>
          </div>
        </figure>
        <div className="d08-side-panel">
          {gapHeld || noPlane ? <p className="vel-note" data-testid="d08-wait">{noPlane ? (labCase ? DIAGRAM_WAITS_CASE : DIAGRAM_WAITS) : reduced ? COUPLE_WAITS_STILL : COUPLE_WAITS}</p>
            : <Diagram kind={kind} polygon={drawingOf(kind)} box={frameOf(kind)} testId="d08-polygon" />}
          {step === 3 ? <div className="d08-handle">
            <Choice name="d08-plane" legend="Balance mass to turn" options={[['l', 'In plane L'], ['m', 'In plane M']] as const} value={turning} onPick={choosePlane} />
            {turning ? <div className="vel-handle">
              <label htmlFor="d08-angle">Angle of the balance mass in {PLANE_NAME[turning]}: <span data-testid="d08-angle-text">{angles[turning]}°</span></label>
              <input id="d08-angle" type="range" min={0} max={359} step={1} value={angles[turning]} aria-valuetext={`${angles[turning]} degrees`} data-testid="d08-angle"
                onChange={(e) => preview(Number(e.target.value))} onKeyDown={keys} onKeyUp={commit} onPointerUp={commit} onBlur={commit} />
              <p className="vel-note">Drag the mass in the end view, or use the slider. Arrow keys move it 1°; with Shift, 10°.</p>
            </div> : null}
          </div> : null}
        </div>
      </div>
    </div>

    {trialL ? <p className="vel-state" data-testid="d08-added">A mass of {balanceMassText(trialL.massKg)} is now in plane L, {fig(mm(base.correctionRadii.lM), 0)} mm from the axis, at {fig(degrees(trialL.angleRad), 0)}°.</p> : null}
    <p className="vel-observation" role="status" data-testid="d08-says">{says}</p>
    {compare ? <p className="vel-note" data-testid="d08-before">{compare}</p> : null}
    {done ? <p className="d08-done" role="status" data-testid="d08-done">You have done this part. Remember: {REMEMBER[step]}</p> : null}

    <div className="vel-controls">
      {step === 1 ? <Button tone={released ? 'secondary' : 'primary'} onClick={release} data-testid="d08-release">Release</Button> : null}
      {step === 2 ? <Button tone="primary" onClick={balanceInL} aria-disabled={inL || undefined} data-testid="d08-balance">Balance in L</Button> : null}
      {step !== 3 || !reduced ? <Button tone={(step === 1 && released) || (step === 2 && inL) ? 'primary' : 'secondary'} onClick={play} data-testid="d08-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{reduced ? 'Run' : playing ? 'Pause' : 'Play'}</Button> : null}
      <Button onClick={reset} data-testid="d08-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      <span className="vel-badge" data-testid="d08-badge">{reduced ? 'Turn the shaft under More.' : slowedBadge(rpm)}</span>
      {labCase ? <Link className="gear-link vel-next" to="/lab/D08/solve" data-testid="d08-next">Back to the solved problems</Link>
        : step === 1 ? <Button className="vel-next" onClick={() => go(2)} data-testid="d08-next">Next: one plane only</Button>
          : step === 2 ? <Button className="vel-next" onClick={() => go(3)} data-testid="d08-next">Next: two planes</Button>
            : <Link className="gear-link vel-next" to="/lab/D08/solve" data-testid="d08-next">Next: solved problems</Link>}
    </div>

    <details className="vel-more"><summary>More</summary><div className="vel-more-body">
      {/* The sentences about a case's own masses, while the shaft carries no balance mass. */}
      {fitted || (step === 1 && !answered) ? null : stateSentences(step === 1 ? pairCase() : base).map((s) => <p key={s} data-testid="d08-state">{s}</p>)}
      {step === 1 && answered ? <div data-testid="d08-more-pair">{pairSentences().map((s) => <p key={s}>{s}</p>)}</div> : null}
      {step === 2 && answered ? <div data-testid="d08-more-one">
        {inL ? onePlaneSentences().map((s) => <p key={s}>{s}</p>) : <p>The couple polygon is open: U_z = {table.couple}.</p>}
      </div> : null}
      {step === 3 && answered ? <div data-testid="d08-more-two">
        {labCase ? <p data-testid="d08-exact">The exact balance is {balanceMassText(numberOf(run.correctionMassL))} at {angleText(numberOf(run.correctionAngleL))} in L and {balanceMassText(numberOf(run.correctionMassM))} at {angleText(numberOf(run.correctionAngleM))} in M.</p>
          : <p data-testid="d08-exact">{exactBalanceSentence()}</p>}
        <p>{STATE_SENTENCES.wholeDegrees}</p>
        {labCase ? null : <NearBest />}
      </div> : null}
      {(step === 1 && !answered) || noPlane ? null : <div className="d08-other"><Diagram kind={other} polygon={drawingOf(other)} box={frameOf(other)} testId="d08-other" /></div>}

      <NumberControl label="Rotor angle" unit="°" text={typed ?? fig(degrees(phi), 0)} onText={scrub} min={0} max={360} step={1} testId="d08-rotor" />
      <div className="vel-controls">
        <Button onClick={() => turnTo(degrees(phi) - STEP_DEG)} data-testid="d08-back">Back {STEP_DEG}°</Button>
        <Button onClick={() => turnTo(degrees(phi) + STEP_DEG)} data-testid="d08-forward">Forward {STEP_DEG}°</Button>
      </div>
      <Masses params={step === 1 ? pairCase() : base} caption={fitted ? without.replace('without', 'Without') : undefined} />
      <dl className="vel-numbers" aria-label="The case on the shaft">
        <div><dt>{fitted ? `Unbalance U, ${without}` : 'Unbalance U'}</dt><dd>{step === 1 ? massTable(pairCase()).unbalance : table.unbalance}</dd></div>
        {(step === 1 && !answered) || gapHeld || noPlane ? null : <div><dt>{fitted ? `Couple polygon total U_z about L, ${without}` : 'Couple polygon total U_z about L'}</dt><dd>{step === 1 ? massTable(pairCase()).couple : table.couple}</dd></div>}
        <div><dt>Planes L and M</dt><dd>{fig(mm(params.planes.lM), 0)} and {fig(mm(params.planes.mM), 0)} mm</dd></div>
        <div><dt>Bearings A and B</dt><dd>{fig(mm(params.bearings.aM), 0)} and {fig(mm(params.bearings.bM), 0)} mm</dd></div>
        <div><dt>Balance radius</dt><dd>{fig(mm(params.correctionRadii.lM), 0)} mm</dd></div>
        <div><dt>Speed</dt><dd>{knife ? 'at rest' : `${rpm} rev/min`}</dd></div>
        {shown.residualUnbalance !== undefined ? <div><dt>Balance masses on the shaft</dt><dd>{[['L', params.trial?.l] as const, ['M', params.trial?.m] as const].flatMap(([name, t]) => (t ? [`${balanceMassText(t.massKg)} at ${fig(degrees(t.angleRad), 0)}° in ${name}`] : [])).join(', ')}</dd></div> : null}
      </dl>
      <p>A stiff shaft that does not bend, with point masses and two simple bearings, at a constant speed. The force on a bearing is from the turning masses only, without the weight of the rotor. Draft content, faculty review pending.</p>
    </div></details>
  </section>;
}

function Masses({ params, caption }: { params: Params; caption?: string | undefined }) {
  const table = massTable(params);
  return <div className="gear-scroll" role="region" aria-label="Table of the masses" tabIndex={0}><table className="gear-table" data-testid="d08-masses">
    {caption ? <caption>{caption}</caption> : null}
    <thead><tr><th scope="col">Mass</th>{table.head.slice(1).map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
    <tbody>{table.rows.map((r, i) => <tr key={i}><th scope="row">{r[0]} kg</th>{r.slice(1).map((c, k) => <td key={k}>{c}</td>)}</tr>)}</tbody>
  </table></div>;
}

/** The forces near the best whole-degree setting of the shaft of the topic, and every setting at which both rings show. */
let settings: ReturnType<typeof closedSettings> | null = null;
function NearBest() {
  settings ??= closedSettings();
  return <>
    <p data-testid="d08-settings">Both polygons show closed at these whole-degree settings: {settings.map((s) => `L ${s.lDeg}° with M ${s.mDeg}° (${forceText(s.a)} at A, ${forceText(s.b)} at B)`).join('; ')}.</p>
    <div className="gear-scroll" role="region" aria-label="Forces near the best setting" tabIndex={0}><table className="gear-table" data-testid="d08-near">
      <thead><tr><th scope="col">L mass, with M at 44°</th><th scope="col">Force at A</th><th scope="col">Force at B</th></tr></thead>
      <tbody>{nearBest().map((r) => <tr key={r.lDeg}><th scope="row">{r.lDeg}°</th><td>{forceText(r.a)}</td><td>{forceText(r.b)}</td></tr>)}</tbody>
    </table></div>
  </>;
}
