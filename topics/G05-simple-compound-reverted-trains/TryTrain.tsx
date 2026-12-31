// G05 Experiment "Build the train" (topic SSOT section 3.2): one stage and three activities. Every number comes from model.ts through
// view.ts; this file holds the inputs, times the animation and shows the sentences. It solves nothing.
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { NumberControl } from '../../src/shared/gears/NumberControl';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { Rig, boxOf } from './Rig';
import {
  IDLERS_START, IDLER_GUESSES, MODULES, PAIR, SLOW, SPEED, START, TASKS, TEETH,
  canRevert, checkNone, checkTrain, dataOf, describe, draftOf, fig, idlerSentence, layout, meshRows, nextFrame, ratio, read, rpmOf, setStage, setStageCount, shaftSentence, solvedOf, speedFig, tidy, trainFigures, turnsText, withIdlers,
} from './view';
import type { Direction, Draft, Guess, Settings, Speeder, StageDraft, Verdict } from './view';
import './lab.css';

type Step = 1 | 2 | 3;
const STEPS: readonly (readonly [Step, string])[] = [[1, '1. Shaft by shaft'], [2, '2. Add an idler'], [3, '3. Design to a ratio']];
const INSTRUCTION: Record<Step, string> = {
  1: 'The two marked gears are in mesh. Guess how the next shaft turns, then show it. Go on until the last shaft.',
  2: 'Gears between the first and the last are idlers. Guess what an idler changes, then show the result. Next, change the idler.',
  3: 'Choose the tooth counts that fit the task. Then check your train.',
};
const NO_GUESS: Guess = { pace: null, way: null };
const startOf = (step: Step, task: number): Settings => (step === 1 ? START : step === 2 ? withIdlers(PAIR.first, PAIR.last, IDLERS_START, PAIR.rpm) : TASKS[task]!.start);
const frameFor = (s: Settings) => nextFrame(0, layout(solvedOf(s)).needMm);
const still = (s: Settings) => s.stages.map(() => 0).concat(0);

function Choice<T extends string>({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}
const Table = ({ label, head, rows, testId }: { label: string; head: readonly string[]; rows: readonly (readonly string[])[]; testId: string }) =>
  <div className="gear-scroll g05-table" role="region" aria-label={label} tabIndex={0} data-testid={testId}><table className="gear-table"><thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
    <tbody>{rows.map(([first, ...others], i) => <tr key={i}><th scope="row">{first}</th>{others.map((c, k) => <td key={k}>{c}</td>)}</tr>)}</tbody></table></div>;

export function TryTrain() {
  const [step, setStep] = useState<Step>(1), [taskAt, setTaskAt] = useState(0), [draft, setDraft] = useState(() => draftOf(START));
  const [good, setGood] = useState(() => solvedOf(START)), [frame, setFrame] = useState(() => frameFor(START)); // the last train the model accepted, and the scale it is drawn at
  const [seen, setSeen] = useState(0), [guess, setGuess] = useState(NO_GUESS), [said, setSaid] = useState('');
  const [idlerGuess, setIdlerGuess] = useState<(typeof IDLER_GUESSES)[number] | null>(null), [shown, setShown] = useState(false);
  const [turned, setTurned] = useState(() => still(START)), [playing, setPlaying] = useState(false), [verdict, setVerdict] = useState<Verdict | null>(null);
  const { svg, u } = useStageScale(frame), at = useMemo(() => layout(good), [good]), entry = read(draft), usable = entry.solved !== null, s = good.settings, { data } = good, task = TASKS[taskAt]!, box = boxOf(at, frame);
  const count = s.stages.length, allSeen = seen >= count, open = step === 1 ? allSeen : step === 2 ? shown : false; // whether the speeds may be on the page
  usePlayClock(playing && data !== null, (seconds) => setTurned((t) => t.map((a, i) => a + data!.shaftSpeeds_rad_s[i]! * seconds * SLOW)));

  const load = (to: Settings) => { setDraft(draftOf(to)); setGood(solvedOf(to)); setFrame(frameFor(to)); setSeen(0); setGuess(NO_GUESS); setSaid(''); setTurned(still(to)); setPlaying(false); setVerdict(null); setShown(false); setIdlerGuess(null); };
  const change = (next: Draft) => {
    setDraft(next); setVerdict(null);
    const r = read(next).solved;
    if (!r) { setPlaying(false); return; }
    if (JSON.stringify(r.settings.stages) !== JSON.stringify(s.stages) || r.settings.reverted !== s.reverted) {
      if (step === 1 && seen > 0) setSaid('The train changed. Go through it again from shaft 2.');
      setSeen(0); setGuess(NO_GUESS); setPlaying(false); setTurned(still(r.settings));
      setFrame(nextFrame(frame, layout(r).needMm));
    } else if (step === 1 && r.data && seen > 0) setSaid(shaftSentence(r.settings, r.data, seen - 1, NO_GUESS));
    setGood(r);
  };
  const go = (to: Step) => { if (to !== step) { setStep(to); load(startOf(to, taskAt)); } };
  const startTask = (i: number) => { setTaskAt(i); load(startOf(3, i)); };
  const reset = () => load(startOf(step, taskAt));
  const showNext = () => { if (!data) return; setSaid(shaftSentence(s, data, seen, guess)); setSeen(seen + 1); setGuess(NO_GUESS); };

  const idlers = draft.stages.slice(0, -1).map((g) => g.driven);
  const setIdlers = (n: number) => { const now = withIdlers(+draft.stages[0]!.driver, +draft.stages.at(-1)!.driven, Array.from({ length: n }, (_, i) => +(idlers[i] ?? [35, 28][i]!)), 0); change({ ...draftOf(now), rpm: draft.rpm }); };
  const plain = step === 2 && data ? dataOf(withIdlers(s.stages[0]!.driver, s.stages.at(-1)!.driven, [], s.rpm)) : null;

  const teeth = (i: number, key: 'driver' | 'driven', label: string): ReactNode => <NumberControl key={`${i}${key}`} label={label} text={draft.stages[i]![key]} onText={(text) => change(setStage(draft, i, { [key]: text }))} {...TEETH} error={entry.errors[`${i}.${key}`]} testId={`g05-${i + 1}-${key}`} />;
  const drivenLabel = (i: number) => (draft.stages[i + 1]?.idler ? 'Teeth of the idler' : `Teeth of the driven ${draft.stages[i]!.mesh === 'internal' ? 'ring' : 'gear'}`) + `, z${2 * i + 2}`;
  const stageCard = (i: number, full: boolean) => { const g = draft.stages[i]!, patch = (p: Partial<StageDraft>) => change(setStage(draft, i, p));
    return <fieldset className="g05-stage-card" key={i} data-testid={`g05-card-${i + 1}${full ? '-layout' : ''}`}><legend>Stage {i + 1}</legend>
      {full ? <div className="gear-controls">
        {i > 0 ? <Choice name={`g05-joint-${i}`} legend={`Shaft ${i + 1} carries`} options={[['two', 'Two gears on one shaft'], ['idler', 'One idler gear']]} value={g.idler ? 'idler' : 'two'} onPick={(v) => patch({ idler: v === 'idler' })} /> : null}
        <Choice name={`g05-mesh-${i}`} legend="Kind of mesh" options={[['external', 'External'], ['internal', 'Internal']]} value={g.mesh} onPick={(mesh) => patch({ mesh })} />
        {g.idler ? <p className="gear-note">The idler has one module, {g.moduleMm} mm, in both of its meshes.</p>
          : <label className="gear-select">Module, m (mm)<select value={g.moduleMm} onChange={(e) => patch({ moduleMm: +e.target.value })} data-testid={`g05-module-${i + 1}`}>{MODULES.map((m) => <option key={m} value={m}>{m}</option>)}</select></label>}
      </div> : <div className="gear-controls">
        {g.idler ? <p className="gear-note">The idler of stage {i} also drives this stage.</p> : teeth(i, 'driver', `Teeth of the driver, z${2 * i + 1}`)}
        {teeth(i, 'driven', drivenLabel(i))}
      </div>}
    </fieldset>; };
  const speedControl = <NumberControl label="Input speed, anticlockwise positive" unit="rev/min" text={draft.rpm} onText={(rpm) => change({ ...draft, rpm })} {...SPEED} error={entry.errors.rpm} testId="g05-rpm" />;
  const senses = data && step !== 3 ? at.shaftX.map((_, k) => (k === 0 || (step === 1 ? k <= seen : shown) ? data.shaftSpeeds_rad_s[k]! : null)) : undefined;
  const runButton = <Button tone={open ? 'primary' : 'secondary'} disabled={!usable || !open || !data} onClick={() => setPlaying(!playing)} data-testid="g05-run">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Run'}</Button>;
  const resetButton = <Button onClick={reset} data-testid="g05-reset"><RotateCcw size={16} aria-hidden="true" />Reset</Button>;

  return <section className="try-velocity" data-testid="g05-experiment" aria-label="A train of gears" data-step={step}>
    <nav className="g05-steps" aria-label="Activities">{STEPS.map(([n, text]) => <Button key={n} tone={n === step ? 'primary' : 'secondary'} aria-current={n === step ? 'step' : undefined} onClick={() => go(n)}>{text}</Button>)}</nav>
    <p className="vel-instruction" data-testid="g05-instruction">{INSTRUCTION[step]}</p>
    {step === 3 ? <p data-testid="g05-task"><strong>Task {taskAt + 1} of {TASKS.length}.</strong> {task.text}</p> : null}
    <svg ref={svg} className="vel-stage g05-stage" viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`} role="img" aria-label={describe(good)} data-testid="g05-stage" data-turned={turned.map((x) => x.toFixed(4)).join(' ')}>
      <Rig at={at} width={frame} u={u} turned={turned} painted={step !== 3} {...(senses ? { senses } : {})} marked={step === 1 && !allSeen ? seen : null} />
    </svg>
    <p className="gear-note">The end view looks along the shafts from the output end. The numbers name the shafts, and shaft 1 is the input. Gear widths are only a sketch.</p>
    {usable ? null : <p className="g05-previous" role="status" data-testid="g05-previous">{entry.message ? entry.message + ' ' : ''}The picture and the numbers still show the previous train.</p>}
    {usable && !data ? <p className="g05-previous" role="status" data-testid="g05-mismatch">{good.message} Stage 1 needs {fig(good.centresMm[0]!, 2)} mm and stage 2 needs {fig(good.centresMm[1]!, 2)} mm.</p> : null}

    {step === 1 ? <>
      <p className="vel-observation" role="status" data-testid="g05-says">{said}</p>
      {allSeen || !data ? null : <div className="g05-guess">
        <Choice name="g05-pace" legend={`My guess: shaft ${seen + 2} turns`} options={[['slower', `Slower than shaft ${seen + 1}`], ['faster', `Faster than shaft ${seen + 1}`], ['equal', 'Equally fast']] as readonly (readonly [Speeder, string])[]} value={guess.pace} onPick={(pace) => setGuess({ ...guess, pace })} />
        <Choice name="g05-way" legend={`My guess: compared with shaft ${seen + 1} it turns`} options={[['same way', 'The same way'], ['opposite way', 'The opposite way']] as readonly (readonly [Direction, string])[]} value={guess.way} onPick={(v) => setGuess({ ...guess, way: v })} />
      </div>}
      <div className="vel-controls">
        {allSeen ? null : <Button tone="primary" disabled={!usable || !data} onClick={showNext} data-testid="g05-next">Show shaft {seen + 2}</Button>}{runButton}{resetButton}
        <span className="gear-note">{allSeen ? `Slow motion: ${Math.round(1 / SLOW)} times slower than real speed.` : 'Show every shaft first. Then you can run the train.'}</span>
      </div>
      {data && seen > 0 ? <Table testId="g05-table" label="Table of meshes" head={['Mesh', 'ω of driven over driver', 'Product so far', 'Shaft', 'Speed (rev/min)']} rows={meshRows(s, data).slice(0, seen).map((r) => [r.mesh, r.ratio, r.product, r.shaft, r.speed])} /> : null}
      <div className="gear-controls">{speedControl}</div>
      {draft.stages.map((_, i) => stageCard(i, false))}
      <details className="vel-more" data-testid="g05-layout"><summary>Change the stages and the layout</summary><div className="vel-more-body">
        <Choice name="g05-count" legend="Number of stages" options={[['1', '1'], ['2', '2'], ['3', '3']]} value={String(draft.stages.length)} onPick={(n) => change(setStageCount(draft, +n))} />
        {canRevert(draft.stages) ? <Choice name="g05-reverted" legend="Layout" options={[['line', 'In line: the shafts follow one another'], ['reverted', 'Reverted: the last shaft in line with the first']]} value={draft.reverted ? 'reverted' : 'line'} onPick={(v) => change(tidy({ ...draft, reverted: v === 'reverted' }))} />
          : <p className="gear-note">The reverted layout needs two stages with two gears on the middle shaft.</p>}
        {draft.stages.map((_, i) => stageCard(i, true))}
      </div></details>
    </> : null}

    {step === 2 ? <>
      <Choice name="g05-idler-guess" legend="My guess: what does an idler change for the last gear?" options={IDLER_GUESSES.map((g) => [g, g] as const)} value={idlerGuess} onPick={setIdlerGuess} />
      <div className="vel-controls"><Button tone={shown ? 'secondary' : 'primary'} disabled={!usable || shown} onClick={() => setShown(true)} data-testid="g05-show">Show the result</Button>{runButton}{resetButton}
        <span className="gear-note">{shown ? `Slow motion: ${Math.round(1 / SLOW)} times slower than real speed.` : 'Show the result first. Then you can run the train.'}</span></div>
      {shown && data && plain ? <>
        <p className="vel-observation" role="status" data-testid="g05-says">{idlerSentence(plain, data, count - 1)}{idlerGuess && count > 1 ? ` You guessed: ${idlerGuess.toLowerCase()}.` : ''}</p>
        <Table testId="g05-compare" label="Table with and without idlers" head={['Train', 'ω_out/ω_in', 'Speed of the last gear', 'Speed of the idlers']} rows={[
          [`Without an idler: ${s.stages[0]!.driver}, ${s.stages.at(-1)!.driven}`, ratio(plain.trainValue), speedFig(rpmOf(plain.omegaOut_rad_s)) + ' rev/min', 'none'],
          ...(count > 1 ? [[`Now: ${[s.stages[0]!.driver, ...s.stages.map((g) => g.driven)].join(', ')}`, ratio(data.trainValue), speedFig(rpmOf(data.omegaOut_rad_s)) + ' rev/min', data.shaftSpeeds_rad_s.slice(1, -1).map((w) => speedFig(rpmOf(w))).join(' and ') + ' rev/min']] : [])]} />
      </> : null}
      <Choice name="g05-idlers" legend="Number of idlers" options={[['0', 'None'], ['1', 'One'], ['2', 'Two']]} value={String(draft.stages.length - 1)} onPick={(n) => { if (usable) setIdlers(+n); }} />
      <div className="gear-controls">
        {idlers.map((_, i) => teeth(i, 'driven', `Teeth of idler ${i + 1}`))}
        {teeth(0, 'driver', 'Teeth of the first gear')}{teeth(draft.stages.length - 1, 'driven', 'Teeth of the last gear')}{speedControl}
      </div>
    </> : null}

    {step === 3 ? <>
      {task.kind === 'line-up' ? <div className="gear-controls">{teeth(1, 'driven', 'Teeth of the last gear, z4')}</div> : draft.stages.map((_, i) => stageCard(i, false))}
      <div className="vel-controls">
        <Button tone="primary" disabled={!usable} onClick={() => setVerdict(checkTrain(task, good))} data-testid="g05-check">Check this train</Button>
        <Button onClick={() => setVerdict(checkNone(task))} data-testid="g05-none">No train fits</Button>
        <Button onClick={() => startTask((taskAt + 1) % TASKS.length)} data-testid="g05-next-task">{taskAt + 1 < TASKS.length ? 'Next task' : 'Back to task 1'}</Button>
      </div>
      <p className="vel-observation" role="status" data-testid="g05-verdict">{verdict?.text ?? ''}</p>
    </> : null}

    {(step === 1 && (allSeen || !data)) || step === 3 ? <dl className="vel-numbers" data-testid="g05-figures" aria-label={usable ? 'Values for this train' : 'Values for the previous train'}>{trainFigures(good).filter(([name]) => step === 1 || !name.startsWith('Speed')).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl> : null}
    {open && data ? <p data-testid="g05-turns">Turns so far: {turned.map((x, i) => `shaft ${i + 1}: ${turnsText(x)}`).join(', ')}.</p> : null}
    {step === 1 && allSeen ? <div className="vel-controls"><Button onClick={() => go(2)}>Next: add an idler</Button></div> : null}
    {step === 2 && shown ? <div className="vel-controls"><Button onClick={() => go(3)}>Next: design to a ratio</Button></div> : null}
    {step === 3 ? <div className="actions"><Link className="gear-link" to="/lab/G05/solve">Go to the solved problems</Link></div> : null}

    <details className="vel-more"><summary>More</summary><div className="vel-more-body">
      <p>Pressure angle 20°, full-depth teeth. Rigid gears, no play between the teeth, steady speed. Two gears on one shaft are fixed to it and turn together.</p>
      <p>The picture does not check whether a gear runs into another shaft, or whether teeth foul each other. Draft content, faculty review pending.</p>
    </div></details>
  </section>;
}
