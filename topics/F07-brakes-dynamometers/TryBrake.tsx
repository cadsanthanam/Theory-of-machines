// F07 Experiment: which way friction pushes a block brake, the band brake both ways, and the rope brake that measures power (topic SSOT
// 3.3 and 4). Every force, tension, torque, power and state comes from the model through view.ts; this file holds the learner's choices.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, Repeat } from 'lucide-react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { Button } from '../../src/shared/ui/Button';
import { ACTIVITIES } from './activities';
import { askedFor, clearAsked } from './labCase';
import type { ActivityId } from './labCase';
import { BandDrawing, BlockDrawing, RopeDrawing } from './Rig';
import {
  BADGES, EXPERIMENT, EXPLORED_LINE, FACE_LIMIT_MESSAGE, PLOT_LABELS, SENSE_WORDS, WEIGHT_LIMIT_MESSAGE, bandCase, bandMetrics, bandMore, bandObservation, blockCase,
  blockChange, blockFrame, blockLayout, blockMetrics, blockMore, blockObservation, dataOf, explored, forceText, frictionLabel, kilowatts, leverText, markerSentence, numberOf, reversed,
  ropeCase, ropeMetrics, ropeMore, stageText, stateSentence, tensionAt, tensionSeries, torqueText, unionOf, valuesInForce, weightRows, weightsObservation,
} from './view';
import type { Row } from './view';
import type { DrumSense } from './model';
import './lab.css';

const NEXT: Record<ActivityId, readonly [ActivityId | null, string]> = { A001: ['A002', 'Next: wrap a band'], A002: ['A003', 'Next: measure the power'], A003: [null, 'Next: solved problems'] };
const DEVICE = { A001: 'block', A002: 'band', A003: 'rope' } as const;
const FACES = EXPERIMENT.faceStepsMm;
const START_FACE = FACES.indexOf(EXPERIMENT.startFaceMm);
// One scale for every height, so the force arrows can be compared: the width is that of the widest state, the height follows the face.
const frameBlock = blockFrame();
const frameAt = (faceMm: number) => {
  const both = unionOf((['ccw', 'cw'] as const).map((s) => blockLayout(blockCase(faceMm, s) as Parameters<typeof blockLayout>[0]).bounds));
  return { left: frameBlock.left, right: frameBlock.right, bottom: both.bottom, top: both.top };
};

function Choice({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [string, string])[]; value: string | null; onPick: (v: string) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}
const Tiles = ({ rows }: { rows: readonly Row[] }) => <dl className="f07-tiles" data-testid="f07-tiles">{rows.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>;
const Values = ({ rows, caption, testId }: { rows: readonly Row[]; caption: string; testId?: string }) =>
  <PlotTable caption={caption} columns={['Quantity', 'Value']} rows={rows} {...(testId ? { testId } : {})} />;

export function TryBrake() {
  const [start] = useState(askedFor);
  useEffect(clearAsked, []);
  const [key, setKey] = useState<ActivityId>(start ?? 'A001'), [acted, setActed] = useState(false);
  const [face, setFace] = useState(START_FACE), [sense, setSense] = useState<DrumSense>(EXPERIMENT.startSense.block), [seen, setSeen] = useState<readonly string[]>([]);
  const [band, setBand] = useState<DrumSense>(EXPERIMENT.startSense.band), [bandSeen, setBandSeen] = useState<readonly DrumSense[]>([]), [marker, setMarker] = useState(0), [moved, setMoved] = useState(false);
  const [weight, setWeight] = useState<number>(EXPERIMENT.startWeightN), [weights, setWeights] = useState<readonly number[]>([]), [shown, setShown] = useState(false);
  const [guess, setGuess] = useState<string | null>(null), [more, setMore] = useState(false);
  /** The marker has been taken to the tight end; `done` holds the activities explored so far (nothing is stored). */
  const [atTight, setAtTight] = useState(false), [done, setDone] = useState<readonly ActivityId[]>([]);

  const activity = ACTIVITIES[key], faceMm = FACES[face]!;
  // The guess is optional. What answers it appears once the learner has guessed or carried out the action it is about (reversed the drum,
  // or hung another weight); it is never on the screen on entry.
  const [tried, setTried] = useState(false);
  const open = guess !== null || tried, told = acted && open;
  const restart = (next: ActivityId) => {
    setKey(next); setActed(false); setFace(START_FACE); setSense(EXPERIMENT.startSense.block); setSeen([]); setBand(EXPERIMENT.startSense.band); setBandSeen([]); setMarker(0); setMoved(false);
    setWeight(EXPERIMENT.startWeightN); setWeights([]); setShown(false); setGuess(null); setTried(false); setAtTight(false);
  };
  /** Reset this starts the activity again, its explored mark included; moving between activities keeps the marks. */
  const reset = () => { setDone((all) => all.filter((id) => id !== key)); restart(key); };

  // ---- Activity 1: the block brake ----
  const act = (nextFace: number, nextSense: DrumSense) => {
    setSeen((all) => [...all, `${faceMm}:${sense}`, `${FACES[nextFace]!}:${nextSense}`]);
    setFace(nextFace); setSense(nextSense); setActed(true);
    if (nextSense !== sense) setTried(true);
  };
  const seenBoth = (mm: number) => seen.includes(`${mm}:ccw`) && seen.includes(`${mm}:cw`);
  const block = blockCase(faceMm, sense), blockData = dataOf(block);
  const torqueRow = (s: DrumSense): Row => [`Braking torque, ${SENSE_WORDS[s]}`, blockMetrics(faceMm, s)[0]![1]];

  // ---- Activity 2: the band brake ----
  const bandInput = bandCase(band);
  const reverseBand = () => { setBandSeen((all) => [...all, band, reversed(band)]); setBand(reversed(band)); setMarker(0); setMoved(false); setActed(true); setTried(true); };
  const toMarker = (step: number) => { setMarker(step); setMoved(true); setActed(true); if (step === EXPERIMENT.markerSteps) setAtTight(true); };
  const bandBoth = bandSeen.includes('ccw') && bandSeen.includes('cw');
  const here = tensionAt(bandInput, marker);

  // ---- Activity 3: the rope brake ----
  const toWeight = (w: number) => { setWeights((all) => [...all, weight, w]); setWeight(w); setActed(true); setTried(true); };
  // The power at the weight on the rope does not answer the guess about a heavier one; the table of all three weights does.
  const rope = ropeMetrics(weight), revealed = shown || acted;
  const triedTwo = new Set(weights).size > 1;

  const state = key === 'A001' ? (told ? blockObservation(faceMm, sense, seenBoth(faceMm)) : '')
    : key === 'A002' ? (told && !moved ? bandObservation(band, bandBoth) : told ? `${bandObservation(band, bandBoth)} ${markerSentence(here.tensionN)}` : '')
    : revealed ? stateSentence(ropeCase(weight)) : '';
  const [nextKey, nextText] = NEXT[key];
  if (!done.includes(key) && explored(key, { block: seen, band: bandSeen, tightEnd: atTight, weights })) setDone([...done, key]);

  return <section className="try-velocity f07-try" data-testid="f07-experiment" aria-label="Brakes on a turning drum" data-activity={key}>
    <nav className="f07-steps" aria-label="Activities">{Object.values(ACTIVITIES).map((a, i) => <Button key={a.id} tone={a.id === key ? 'primary' : 'secondary'} aria-current={a.id === key ? 'step' : undefined} onClick={() => { if (a.id !== key) restart(a.id); }}>{i + 1}. {a.title}{done.includes(a.id) ? <><span aria-hidden="true"> ✓</span><span className="f07-sr">, explored</span></> : null}</Button>)}</nav>
    <p className="vel-instruction" data-testid="f07-instruction">{activity.instruction}</p>

    <div className="gear-controls"><Choice name={'f07-guess-' + key} legend={`My guess: ${activity.guess.question}`} options={activity.guess.options.map((o) => [o, o] as const)} value={guess} onPick={setGuess} />
      {open || key === 'A003' ? null : <p className="gear-note" data-testid="f07-waits">Numbers and sentences about what happens appear after your guess, or after you reverse the drum.</p>}</div>

    <div className="f07-stage-row">
      <div>
        {key === 'A001' ? <>
          <BlockDrawing testId="f07-block" input={block as Parameters<typeof BlockDrawing>[0]['input']} box={frameAt(faceMm)} forces="all" arms values={told} directionsOnly={!open} turning={sense} label={told ? stageText(block) : 'Block brake on a turning drum: the lever with its pivot on the left, the block on top of the drum and the pull at the right end.'} />
          <p className="f07-under">{blockData.normalForceN === undefined ? `Arrow: F, the pull (solid).${open ? ' The brake grips by itself, so no other force is drawn.' : ''}`
            : `Arrows: F, the pull (solid); N, the push of the block and drum (dashed); friction on the block and on the drum (dotted, ${frictionLabel(block)}).${open ? '' : ' Until your guess or a reversal of the drum, N and friction are drawn at one length, to show their directions only.'}`}</p>
          {told ? <p className="f07-badge" data-testid="f07-badge">{BADGES[blockData.frictionRole!]}</p> : null}
        </> : key === 'A002' ? <>
          <BandDrawing testId="f07-band" input={bandInput as Parameters<typeof BandDrawing>[0]['input']} tensions={told} values={told} markerStep={open ? marker : undefined} turning={band} label={told ? stageText(bandInput) : 'Band brake on a turning drum: one end of the band on the lever’s pivot pin, the other on the lever, and the pull at the right end.'} />
        </> : <RopeDrawing testId="f07-rope" weightN={weight} label={stageText(ropeCase(weight))} />}
      </div>
      <div>
        {key === 'A001' && told ? <Tiles rows={[torqueRow(sense), ...(seenBoth(faceMm) ? [torqueRow(reversed(sense))] : [])]} /> : null}
        {key === 'A001' ? <div role="status">{told && seenBoth(faceMm) ? <p className="f07-change" data-testid="f07-change">{blockChange(faceMm, sense)}</p> : null}</div> : null}
        {key === 'A002' && told ? <Tiles rows={[...bandMetrics(band), ...(bandBoth ? [[`Braking torque, ${SENSE_WORDS[reversed(band)]}`, bandMetrics(reversed(band))[0]![1]] as Row] : [])]} /> : null}
        {key === 'A003' ? <Tiles rows={[...rope.readings,
          ...(revealed ? [rope.power, ['Torque', torqueText(numberOf(dataOf(ropeCase(weight)).brakingTorqueNm))] as Row] : [])]} /> : null}
      </div>
    </div>

    <div className="gear-controls">
      {key === 'A001' ? <>
        <div className="vel-controls"><Button tone="primary" onClick={() => act(face, reversed(sense))} data-testid="f07-reverse"><Repeat size={16} aria-hidden="true" />Reverse the drum</Button><span className="f07-sense" data-testid="f07-sense">Drum turning {SENSE_WORDS[sense]}</span></div>
        <label className="f07-range"><span>Face below the pivot: <span data-testid="f07-value">{faceMm} mm</span></span>
          <input type="range" min={0} max={FACES.length - 1} step={1} value={face} aria-valuetext={`${faceMm} mm`} onChange={(e) => act(Number(e.target.value), sense)} data-testid="f07-slider" /></label>
        {face === 0 || face === FACES.length - 1 ? <p className="gear-note">{FACE_LIMIT_MESSAGE}</p> : null}
      </> : null}
      {key === 'A002' ? <>
        <div className="vel-controls"><Button tone="primary" onClick={reverseBand} data-testid="f07-reverse"><Repeat size={16} aria-hidden="true" />Reverse the drum</Button><span className="f07-sense" data-testid="f07-sense">Drum turning {SENSE_WORDS[band]}</span></div>
        {/* The marker starts at the slack end, so where it stands would say which end is tight. */}
        {open ? <label className="f07-range"><span>Marker: <span data-testid="f07-value">{here.psiDeg.toFixed(2)}° from the slack end{acted ? `, ${forceText(here.tensionN)}` : ''}</span></span>
          <input type="range" min={0} max={EXPERIMENT.markerSteps} step={1} value={marker} aria-valuetext={`${here.psiDeg.toFixed(2)} degrees from the slack end`} onChange={(e) => toMarker(Number(e.target.value))} data-testid="f07-slider" />
          <span className="f07-ends" aria-hidden="true"><span>slack end</span><span>tight end</span></span></label>
          : <p className="gear-note">The marker on the band appears after your guess, or after you reverse the drum.</p>}
      </> : null}
      {key === 'A003' ? <>
        <Choice name="f07-weight" legend="Weight" options={EXPERIMENT.weightsN.map((w) => [String(w), `${w} N`] as const)} value={String(weight)} onPick={(w) => toWeight(Number(w))} />
        {weight === EXPERIMENT.weightsN[0] || weight === EXPERIMENT.weightsN[2] ? <p className="gear-note">{WEIGHT_LIMIT_MESSAGE}</p> : null}
      </> : null}
    </div>

    <div data-testid="f07-state" role="status">{state ? <p className="vel-state">{state}</p> : null}</div>
    <p className="vel-observation" role="status" data-testid="f07-says">{key === 'A003' && triedTwo ? weightsObservation() : ''}</p>
    <div role="status">{done.includes(key) ? <p className="f07-explored" data-testid="f07-explored">{EXPLORED_LINE}</p> : null}</div>

    <div className="vel-controls">
      <Button onClick={reset} data-testid="f07-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      {nextKey ? <Button className="vel-next" onClick={() => restart(nextKey)} data-testid="f07-next">{nextText}</Button> : <Link className="gear-link vel-next" to="/lab/F07/solve" data-testid="f07-next">{nextText}</Link>}
    </div>

    <details className="vel-more" onToggle={(e) => { setMore(e.currentTarget.open); if (e.currentTarget.open && key === 'A003') setShown(true); }}><summary>More</summary>{more ? <div className="vel-more-body">
      <p className="f07-head">What to do</p>
      <ol>{activity.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      <p className="f07-head">Remember</p>
      <p className="gear-note">{activity.remember}</p>
      {!open && key !== 'A003' ? <p className="gear-note" data-testid="f07-more-waits">The numbers of this brake appear here after your guess, or after you reverse the drum.</p> : key === 'A001' ? <>
        <p className="f07-head">The lever at this height</p>
        <BlockDrawing testId="f07-free" input={block as Parameters<typeof BlockDrawing>[0]['input']} box={frameAt(faceMm)} forces="lever" arms values turning="hidden" label={leverText(block as Parameters<typeof leverText>[0])} />
        <p className="f07-under">{blockData.normalForceN === undefined ? 'The lever with its block, taken alone. Only the pull is drawn: the brake grips by itself.'
          : 'The lever with its block, taken alone: the pull F, the push N of the drum, friction on the block and the force of the pivot pin.'}</p>
        <Values testId="f07-table" caption="Moments about the pivot and the forces they lead to" rows={blockMore(faceMm, sense)} />
      </> : key === 'A002' ? <>
        <Values testId="f07-table" caption="The band brake in numbers" rows={bandMore()} />
        <LinePlot testId="f07-plot" height={240} summary={`Tension round the band. It grows from ${forceText(tensionAt(bandInput, 0).tensionN)} at the slack end to ${forceText(tensionAt(bandInput, EXPERIMENT.markerSteps).tensionN)} at the tight end.`}
          x={{ name: 'Angle from the slack end', unit: '°', min: 0, max: tensionAt(bandInput, EXPERIMENT.markerSteps).psiDeg }} y={{ name: 'Tension', unit: 'N', min: 0, max: EXPERIMENT.tensionPlotMaxN }}
          series={[{ name: 'Tension', points: tensionSeries(bandInput).map((t) => [t.psiDeg, t.tensionN] as const) }]}
          cursor={{ x: here.psiDeg, ys: [here.tensionN] }} />
        <PlotTable testId="f07-points" caption={PLOT_LABELS.title} columns={PLOT_LABELS.tableHead} rows={tensionSeries(bandInput).map((t) => [`${t.psiDeg.toFixed(2)}°`, forceText(t.tensionN)])} />
      </> : <>
        <Values testId="f07-table" caption="The rope brake at this weight" rows={ropeMore(weight)} />
        {open ? <PlotTable testId="f07-weights" caption="The three weights" columns={['Weight W', 'Spring balance S', 'W − S', 'Torque', 'Power']}
          rows={weightRows().map((r) => [`${r.weightN} N`, forceText(r.springN), forceText(r.netN), torqueText(r.torqueNm), `${kilowatts(r.powerW)} kW`])} />
          : <p className="gear-note" data-testid="f07-more-waits">The table of the three weights appears after your guess, or after you choose another weight.</p>}
      </>}
      <Values caption="Values that stay the same" rows={valuesInForce(DEVICE[key])} />
    </div> : null}</details>
  </section>;
}
