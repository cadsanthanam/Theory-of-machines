// F08 Experiment: the chain riding on a polygon, the ripple of 9, 17 and 25 teeth, and the speed and length found by counting (topic
// SSOT 3.3 and 4). Every radius, speed, ripple and length comes from the model through view.ts; this file holds the learner's choices
// and the clock of Play, which runs slower than the machine by the factor shown. The guess is optional: what answers it appears once
// the learner has either guessed or done what the guess is about.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { askedFor, clearAsked } from './labCase';
import type { ActivityId } from './labCase';
import { DriveDrawing, SprocketDrawing } from './Rig';
import {
  ACTIVITY_TITLES, CENTRES_LIMIT_MESSAGE, EXPERIMENT, GUESSES, INSTRUCTIONS, PLOT_AXIS_WORDS, REMEMBER, SLOWED_WORDS, TEETH_LIMIT_MESSAGE,
  TURN_KEYS_WORDS, WAITING_WORDS, centresCase, centresTable, compareSentence, compareTable, countMore, countStageText, countedSentence, driveCase,
  givenRows, lengthSentence, motionSentence, polygonMore, readout, rippleTable, speedTrace, stageText, startSentence, stepRad, toothRad, toothTable,
  traceSummary, traceTable, traceUpTo,
} from './view';
import type { Row } from './view';
import './lab.css';

const IDS: readonly ActivityId[] = ['A001', 'A002', 'A003'];
const NEXT: Record<ActivityId, readonly [ActivityId | null, string]> = { A001: ['A002', 'Next: fewer teeth'], A002: ['A003', 'Next: count teeth'], A003: [null, 'Next: solved problems'] };
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function Choice({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [string, string])[]; value: string | null; onPick: (v: string) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}
const Tiles = ({ rows }: { rows: readonly Row[] }) => <dl className="f08-tiles" data-testid="f08-tiles">{rows.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>;
const Values = ({ rows, caption, testId }: { rows: readonly Row[]; caption: string; testId?: string }) =>
  <PlotTable caption={caption} columns={['Quantity', 'Value']} rows={rows} {...(testId ? { testId } : {})} />;

export function TryChain() {
  const [start] = useState(askedFor);
  useEffect(clearAsked, []);
  const [key, setKey] = useState<ActivityId>(start ?? 'A001');
  const [chi, setChi] = useState(0), [playing, setPlaying] = useState(false), [acted, setActed] = useState(false);
  const [teeth, setTeeth] = useState<number>(EXPERIMENT.driverTeeth), [run, setRun] = useState<readonly number[]>([]), [previous, setPrevious] = useState<number | null>(null);
  const [counted, setCounted] = useState({ driver: false, driven: false }), [centres, setCentres] = useState<number | null>(null);
  const [guess, setGuess] = useState<string | null>(null), [more, setMore] = useState(false), [distances, setDistances] = useState<readonly number[]>([]);
  const turned = useRef(0);

  const index = IDS.indexOf(key), z = key === 'A001' ? EXPERIMENT.driverTeeth : teeth;
  const p = driveCase({ z1: z });
  // one whole tooth of this sprocket has passed
  const whole = run.includes(z);
  // the action the guess is about: turning (first), playing 9 teeth and another (second), trying two distances (third)
  const done = key === 'A001' ? acted : key === 'A002' ? run.includes(EXPERIMENT.teethChoices[0]) && run.length > 1 : distances.length > 1;
  const open = guess !== null || done;
  const restart = (next: ActivityId) => {
    setKey(next); setChi(0); setPlaying(false); setActed(false); setTeeth(EXPERIMENT.driverTeeth); setRun([]); setPrevious(null);
    setCounted({ driver: false, driven: false }); setCentres(null); setDistances([]); setGuess(null); turned.current = 0;
  };

  /** Turns the driver by an angle; after one whole tooth the observation is earned. */
  const turn = (by: number) => {
    turned.current += by;
    setChi((c) => (c + by) % (2 * Math.PI)); setActed(true);
    if (turned.current >= toothRad(z) - 1e-9) setRun((all) => (all.includes(z) ? all : [...all, z]));
  };
  usePlayClock(playing, (seconds) => turn((p.driverSpeedRadS * seconds) / EXPERIMENT.slowdown));
  const press = () => {
    if (still()) turn(toothRad(z));
    else setPlaying(!playing);
  };
  const chooseTeeth = (n: number) => {
    if (n === teeth) return;
    if (run.includes(teeth)) setPrevious(teeth);
    setTeeth(n); setChi(0); setPlaying(false); turned.current = 0;
  };
  const step = () => { setPlaying(false); turn(stepRad(z)); };
  const chooseCentres = (c: number) => { setCentres(c); setDistances((all) => (all.includes(c) ? all : [...all, c])); };

  const rows = acted ? readout(p, chi) : [];
  /** Where the cursor stands on the three teeth of the plot. */
  const span = EXPERIMENT.plotTeeth * toothRad(z), along = ((chi % span) + span) % span;
  // until the guess or a whole tooth, the trace goes only as far as the sprocket has been turned
  const full = guess !== null || whole;
  const now = { teeth: z, points: full ? speedTrace(p) : traceUpTo(speedTrace(p), chi / toothRad(z)) };
  const earlier = previous === null || previous === z ? null : { teeth: previous, points: speedTrace(driveCase({ z1: previous })) };
  const plot = key !== 'A003' && acted ? <>
    <LinePlot testId="f08-plot" height={220} summary={traceSummary(now, full, earlier)} table={traceTable(now, earlier)}
      x={{ name: 'Teeth turned', unit: '', min: 0, max: EXPERIMENT.plotTeeth }} y={{ name: 'Share of greatest', unit: '%', min: 100 * EXPERIMENT.plotShareAxis[0], max: 100 * EXPERIMENT.plotShareAxis[1] }}
      series={(earlier ? [now, earlier] : [now]).map((t) => ({ name: `${t.teeth} teeth`, points: t.points.map((q, i) => [i / EXPERIMENT.plotPointsPerTooth, 100 * q.share] as const) }))}
      cursor={{ x: (along / span) * EXPERIMENT.plotTeeth }} />
    <p className="f08-under">{PLOT_AXIS_WORDS}.</p>
  </> : null;

  const says = key === 'A001' ? (whole ? motionSentence(p) : '') : key === 'A002' ? (run.length > 1 ? (open ? compareSentence() : WAITING_WORDS[1]) : '')
    : counted.driver && counted.driven ? countedSentence() : '';
  const lengthSays = key === 'A003' && centres !== null ? lengthSentence(centresCase(centres)) : '';
  const count = (which: 'driver' | 'driven') => setCounted((c) => ({ ...c, [which]: true }));
  const [nextKey, nextText] = NEXT[key];
  const drive = centres === null ? driveCase() : centresCase(centres);

  return <section className="try-velocity f08-try" data-testid="f08-experiment" aria-label="A chain drive" data-activity={key} data-turned={chi.toFixed(5)}>
    <nav className="f08-steps" aria-label="Activities">{IDS.map((id, i) => <Button key={id} tone={id === key ? 'primary' : 'secondary'} aria-current={id === key ? 'step' : undefined} onClick={() => { if (id !== key) restart(id); }}>{i + 1}. {ACTIVITY_TITLES[i]}</Button>)}</nav>
    <p className="vel-instruction" data-testid="f08-instruction">{INSTRUCTIONS[index]}</p>
    {key === 'A003' ? <p className="f08-under" data-testid="f08-start">{startSentence()}</p> : null}
    <div className="gear-controls" data-testid="f08-guess"><Choice name={'f08-guess-' + key} legend={`My guess: ${GUESSES[index]!.task}`} options={GUESSES[index]!.options.map((o) => [o, o] as const)} value={guess} onPick={setGuess} /></div>

    {key === 'A003' ? <>
      <DriveDrawing testId="f08-drive" input={drive} counted={counted} distance={centres === null ? 'letter' : 'value'} onPick={count} label={countStageText(counted)} />
      <p className="f08-under">The chain is drawn as a sketch: the filled pins are those it lies on. The straight parts between the sprockets are not drawn.</p>
    </> : <div className="f08-stage-row">
      <div>
        <div className="f08-turn" data-testid="f08-turn" tabIndex={0} role="group" aria-label={TURN_KEYS_WORDS} onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); step(); } }}>
          <SprocketDrawing testId="f08-sprocket" input={p} chiRad={chi} values={acted} label={acted ? stageText(p, chi) : `A sprocket of ${z} teeth, at rest, with a few links of chain leaving it along a straight part.`} />
        </div>
        <p className="f08-under">{SLOWED_WORDS}. The ringed pin carries the straight part of the chain.</p>
      </div>
      <div>
        {rows.length ? <Tiles rows={rows} /> : null}
        {plot}
      </div>
    </div>}

    <div className="gear-controls">
      {key === 'A002' ? <>
        <Choice name="f08-teeth" legend="Teeth" options={EXPERIMENT.teethChoices.map((n) => [String(n), `${n} teeth`] as const)} value={String(teeth)} onPick={(n) => chooseTeeth(Number(n))} />
        {teeth === EXPERIMENT.teethChoices[0] || teeth === EXPERIMENT.teethChoices[2] ? <p className="gear-note">{TEETH_LIMIT_MESSAGE}</p> : null}
      </> : null}
      {key === 'A003' ? <>
        <div className="vel-controls">
          <Button tone={counted.driver ? 'secondary' : 'primary'} onClick={() => count('driver')} data-testid="f08-count-driver">Count the driver</Button>
          <Button tone={counted.driven ? 'secondary' : 'primary'} onClick={() => count('driven')} data-testid="f08-count-driven">Count the driven sprocket</Button>
        </div>
        <Choice name="f08-centres" legend="Shafts about this far apart" options={EXPERIMENT.centreChoicesMm.map((c) => [String(c), `${c} mm`] as const)} value={centres === null ? null : String(centres)} onPick={(c) => chooseCentres(Number(c))} />
        {centres === EXPERIMENT.centreChoicesMm[0] || centres === EXPERIMENT.centreChoicesMm[2] ? <p className="gear-note">{CENTRES_LIMIT_MESSAGE}</p> : null}
        <p className="vel-state" role="status" data-testid="f08-teeth-said">{[counted.driver ? `Driver: ${driveCase().driverTeeth} teeth.` : '', counted.driven ? `Driven sprocket: ${driveCase().drivenTeeth} teeth.` : ''].join(' ').trim()}</p>
      </> : null}
    </div>

    <div data-testid="f08-state" role="status">{says ? <p className="vel-state">{says}</p> : null}{lengthSays ? <p className="vel-state">{lengthSays}</p> : null}</div>

    <div className="vel-controls">
      {key !== 'A003' ? <Button tone="primary" onClick={press} data-testid="f08-play">{still() ? <><StepForward size={16} aria-hidden="true" />Step a whole tooth</> : <>{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</>}</Button> : null}
      {key === 'A001' ? <Button onClick={step} data-testid="f08-step"><StepForward size={16} aria-hidden="true" />Step</Button> : null}
      <Button onClick={() => restart(key)} data-testid="f08-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      {nextKey ? <Button className="vel-next" onClick={() => restart(nextKey)} data-testid="f08-next">{nextText}</Button> : <Link className="gear-link vel-next" to="/lab/F08/solve" data-testid="f08-next">{nextText}</Link>}
    </div>

    <details className="vel-more" onToggle={(e) => setMore(e.currentTarget.open)}><summary>More</summary>{more ? <div className="vel-more-body">
      <Values testId="f08-given" caption="The drive" rows={givenRows()} />
      {!open ? <p className="gear-note" data-testid="f08-more-waits">{WAITING_WORDS[index]}</p> : <>
      <p className="f08-head">Remember</p>
      <p className="gear-note">{REMEMBER[index]}</p>
      {key === 'A001' ? <>
        <Values testId="f08-table" caption="The speed in numbers" rows={polygonMore()} />
        <PlotTable testId="f08-tooth" caption="The pin over one tooth" columns={['Turned', 'Carrying pin', 'Chain has moved', 'Chain speed', 'Pin height']}
          rows={toothTable().map((r) => [r.turned === '0' ? 'Not yet' : r.turned === 'half' ? 'Half a tooth' : 'One tooth', r.pin, r.moved, r.speed, r.height])} />
      </> : key === 'A002' ? <>
        <PlotTable testId="f08-table" caption="The three sprockets" columns={['Teeth', 'Pitch circle', 'Greatest', 'Least', 'Mean', 'Ripple', 'Rise and fall', 'Ripples a second']}
          rows={compareTable().map((r) => [String(r.teeth), r.diameter, r.greatest, r.least, r.mean, r.ripple, r.rise, r.rate])} />
        <PlotTable testId="f08-ripple" caption="Ripple against the number of teeth" columns={['Teeth', 'Ripple']} rows={rippleTable().map(([n, pc]) => [String(n), `${pc} %`])} />
      </> : <>
        <Values testId="f08-table" caption="Teeth and diameters" rows={countMore()} />
        <PlotTable testId="f08-centres" caption="Whole links for the three distances" columns={['Wanted', 'Pitches needed', 'Links', 'Shafts apart']}
          rows={centresTable().map((r) => [r.wanted, r.pitches, r.links, r.apart])} />
      </>}
      </>}
    </div> : null}</details>
  </section>;
}
