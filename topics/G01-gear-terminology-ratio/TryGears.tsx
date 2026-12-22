// G01 Experiment "Two wheels, one ratio" (topic SSOT section 3.2): one stage and three activities. Every number comes from model.ts through
// view.ts; this file holds the inputs, times the animation and shows the sentences. It solves nothing.
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { NumberControl } from '../../src/shared/gears/NumberControl';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { ADDENDUM_DEFAULT, DEDENDUM_DEFAULT } from './model';
import { CircleKeyLine, NONE, Rig, boxOf } from './Rig';
import {
  CIRCLES, MODULES, PICTURE_NOTE, PRESSURE_ANGLES, RANGE, RING_NOTE, SLOW, START, TASKS,
  changeSentence, checkChoice, checkNone, diametralPitch, drawAngles, fig, guessSentence, inputOf, layout, nextFrame, pairOf, read, runSentence, sizeFigures, speedFigures, taskText, teethPassed, textsOf, turnsText,
} from './view';
import type { CircleKey, Direction, Settings, Speeder, Texts, Verdict } from './view';
import './lab.css';

type Step = 1 | 2 | 3;
const STEPS: readonly (readonly [Step, string])[] = [[1, '1. Name it and size it'], [2, '2. Which way, how fast'], [3, '3. Choose a pair']];
const INSTRUCTION: Record<Step, string> = {
  1: 'Switch on one circle at a time and find it on both gears. Then change the module or a tooth count.',
  2: 'Guess how the driven gear will turn. Then press Run and follow the painted teeth.',
  3: 'Pick the two tooth counts that fit the task. Then check your pair.',
};
const START_SHOW: Record<CircleKey, boolean> = { pitchCircles: true, baseCircles: false, tipCircles: false, rootCircles: false };
const START_FRAME = nextFrame(0, layout(START, pairOf(START)).needMm);
type Rest = Omit<Settings, keyof Texts>;
const restOf = ({ moduleMm, mesh, phiDeg }: Settings): Rest => ({ moduleMm, mesh, phiDeg });

function Choice<T extends string>({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}

export function TryGears() {
  const [step, setStep] = useState<Step>(1), [texts, setTexts] = useState(() => textsOf(START)), [rest, setRest] = useState(() => restOf(START));
  const [good, setGood] = useState(START), [frame, setFrame] = useState(START_FRAME); // the last pair the model accepted, and the scale it is drawn at
  const [show, setShow] = useState(START_SHOW), [said, setSaid] = useState('');
  const [turned, setTurned] = useState<readonly [number, number]>([0, 0]), [playing, setPlaying] = useState(false), [ran, setRan] = useState(false);
  const [guess, setGuess] = useState<{ faster: Speeder | null; way: Direction | null }>({ faster: null, way: null });
  const [taskAt, setTaskAt] = useState(0), [verdict, setVerdict] = useState<Verdict | null>(null);
  const { svg, u } = useStageScale(frame);
  const data = useMemo(() => pairOf(good), [good]), at = useMemo(() => layout(good, data), [good, data]), entry = read(texts, rest), task = TASKS[taskAt]!, box = boxOf(at, frame);
  usePlayClock(playing, (seconds) => setTurned(([a, b]) => [a + inputOf(good).omega1_rad_s * seconds * SLOW, b + data.omega2_rad_s * seconds * SLOW]));

  const change = (nextTexts: Texts, nextRest: Rest) => {
    setTexts(nextTexts); setRest(nextRest); setVerdict(null);
    const r = read(nextTexts, nextRest);
    if (!r.settings) { setPlaying(false); setSaid(''); return; }
    const sized = r.settings.z1 !== good.z1 || r.settings.z2 !== good.z2 || nextRest.moduleMm !== good.moduleMm || nextRest.mesh !== good.mesh || nextRest.phiDeg !== good.phiDeg;
    if (sized) { setPlaying(false); setRan(false); setTurned([0, 0]); }
    if (nextRest.mesh !== good.mesh) setGuess({ faster: null, way: null });
    setSaid(changeSentence(good, r.settings));
    setGood(r.settings); setFrame(nextFrame(frame, layout(r.settings, pairOf(r.settings)).needMm));
  };
  const type = (key: keyof Texts) => (text: string) => change({ ...texts, [key]: text }, rest);
  const startTask = (i: number) => { setTaskAt(i); change(textsOf(START), { moduleMm: TASKS[i]!.moduleMm, mesh: 'external', phiDeg: START.phiDeg }); setSaid(''); };
  const go = (s: Step) => { if (s === step) return; setStep(s); setPlaying(false); setSaid(''); if (s === 3) startTask(taskAt); };
  const reset = () => {
    setTexts(textsOf(START)); setRest(restOf(START)); setGood(START); setFrame(START_FRAME); setShow(START_SHOW); setSaid(''); setTurned([0, 0]); setPlaying(false); setRan(false);
    setGuess({ faster: null, way: null }); setVerdict(null);
    if (step === 3) startTask(0);
  };
  const toggle = (key: CircleKey) => { const on = !show[key]; setShow({ ...show, [key]: on }); setSaid(on ? CIRCLES.find((c) => c.key === key)!.says + (good.mesh === 'internal' && (key === 'tipCircles' || key === 'rootCircles') ? ' ' + RING_NOTE : '') : ''); };

  const bench = { ...NONE, ...show, pitchPoint: show.pitchCircles }, usable = entry.settings !== null, names = [[`Driver, ${good.z1}`], [`${good.mesh === 'internal' ? 'Ring' : 'Driven'}, ${good.z2}`]];
  // On a narrow stage there is no room for a second line beside each gear; the turns are always in the text below.
  const counted = names.map((lines, i) => (step === 2 && frame / u >= 480 ? [...lines, turnsText(turned[i]!)] : lines)) as unknown as readonly [readonly string[], readonly string[]];
  const figures = step === 1 ? sizeFigures(good, data) : step === 2 && ran ? speedFigures(data) : null;
  const teeth = <>
    <NumberControl label="Teeth on the driver, z1" text={texts.z1} onText={type('z1')} {...RANGE.z1} error={entry.errors.z1} testId="g01-z1" />
    <NumberControl label="Teeth on the driven gear, z2" text={texts.z2} onText={type('z2')} {...RANGE.z2} error={entry.errors.z2} testId="g01-z2" />
  </>;
  return <section className="try-velocity" data-testid="g01-experiment" aria-label="Two gears in mesh" data-step={step}>
    <nav className="g01-steps" aria-label="Activities">{STEPS.map(([s, text]) => <Button key={s} tone={s === step ? 'primary' : 'secondary'} aria-current={s === step ? 'step' : undefined} onClick={() => go(s)}>{text}</Button>)}</nav>
    <p className="vel-instruction" data-testid="g01-instruction">{INSTRUCTION[step]}</p>
    {step === 3 ? <p data-testid="g01-task"><strong>Task {taskAt + 1} of {TASKS.length}.</strong> {taskText(task)}</p> : null}
    <svg ref={svg} className="vel-stage" viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`} role="img" data-testid="g01-stage" data-turned={turned.map((x) => x.toFixed(4)).join(' ')}
      aria-label={`${good.mesh === 'external' ? 'External pair' : 'Internal pair'}: a driver with ${good.z1} teeth and a driven ${good.mesh === 'external' ? 'gear' : 'ring'} with ${good.z2} teeth, module ${good.moduleMm} mm, shafts ${fig(1000 * data.centreDistance_m, 2)} mm apart.`}>
      <Rig at={at} width={frame} u={u} show={bench} angles={drawAngles(good, turned[0], turned[1])} painted={step === 2} {...(step === 2 && ran ? { senses: [good.rpm, data.omega2_rad_s] as const } : {})} names={counted} distance={fig(1000 * data.centreDistance_m, 2) + ' mm'} scaleBar />
    </svg>
    <CircleKeyLine show={bench} />
    {usable ? null : <p className="g01-previous" role="status" data-testid="g01-previous">{entry.message ? entry.message + ' ' : ''}The picture and the numbers still show the previous pair: {good.z1} and {good.z2} teeth, {good.mesh}.</p>}
    {usable && entry.message ? <p className="gear-note" role="status" data-testid="g01-ring-note">{entry.message}</p> : null}
    {good.mesh === 'internal' ? <p className="gear-note">{PICTURE_NOTE}</p> : null}
    {step === 3 ? null : <p className="vel-observation" role="status" data-testid="g01-says">{step === 2 && ran ? `${runSentence(good, data)} ${guessSentence(data, guess)}`.trim() : said}</p>}

    {step === 1 ? <fieldset className="gear-options"><legend>Show</legend>{CIRCLES.map((c) => <label key={c.key} className={show[c.key] ? 'gear-option picked' : 'gear-option'}><input type="checkbox" checked={show[c.key]} onChange={() => toggle(c.key)} /><span className="gear-dot" aria-hidden="true" />{c.name}</label>)}</fieldset> : null}
    {step === 2 ? <>
      <div className="g01-guess">
        <Choice name="g01-faster" legend="My guess: which gear turns faster?" options={[['driver', 'The driver'], ['driven', 'The driven gear'], ['same', 'Equally fast']]} value={guess.faster} onPick={(v) => setGuess({ ...guess, faster: v })} />
        <Choice name="g01-way" legend="My guess: which way does the driven gear turn?" options={[['same way', 'The same way'], ['opposite way', 'The opposite way']]} value={guess.way} onPick={(v) => setGuess({ ...guess, way: v })} />
      </div>
      <div className="vel-controls">
        <Button tone="primary" disabled={!usable} onClick={() => { setPlaying(!playing); setRan(true); }} data-testid="g01-run">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Run'}</Button>
        <Button onClick={reset} data-testid="g01-reset"><RotateCcw size={16} aria-hidden="true" />Reset</Button>
        <span className="gear-note">Slow motion: {Math.round(1 / SLOW)} times slower than real speed.</span>
      </div>
      {ran ? <p data-testid="g01-turns">Turns made: {turnsText(turned[0])} by the driver and {turnsText(turned[1])} by the driven gear.</p> : null}
      {ran ? <p data-testid="g01-teeth">Teeth that have passed P: {teethPassed(turned[0], good.z1)} of the driver and {teethPassed(turned[1], good.z2)} of the driven gear.</p> : null}
    </> : null}

    <div className="gear-controls">
      {step === 1 ? <label className="gear-select">Module, m (mm)<select value={rest.moduleMm} onChange={(e) => change(texts, { ...rest, moduleMm: +e.target.value })} data-testid="g01-module">{MODULES.map((m) => <option key={m} value={m}>{m}</option>)}</select></label> : null}
      {step === 2 ? <Choice name="g01-mesh" legend="Kind of mesh" options={[['external', 'External'], ['internal', 'Internal']]} value={rest.mesh} onPick={(mesh) => change(texts, { ...rest, mesh })} /> : null}
      {step === 2 ? <NumberControl label="Driver speed, anticlockwise positive" unit="rev/min" text={texts.rpm} onText={type('rpm')} {...RANGE.rpm} error={entry.errors.rpm} testId="g01-rpm" /> : null}
      {teeth}
    </div>
    {step === 3 ? <>
      <div className="vel-controls">
        <Button tone="primary" disabled={!usable} onClick={() => setVerdict(checkChoice(task, good))} data-testid="g01-check">Check this pair</Button>
        <Button onClick={() => setVerdict(checkNone(task))} data-testid="g01-none">No pair fits</Button>
        {taskAt + 1 < TASKS.length ? <Button onClick={() => startTask(taskAt + 1)} data-testid="g01-next-task">Next task</Button> : <Button onClick={() => startTask(0)} data-testid="g01-next-task">Back to task 1</Button>}
      </div>
      <p className="vel-observation" role="status" data-testid="g01-verdict">{verdict?.text ?? ''}</p>
    </> : null}
    {figures ? <dl className="vel-numbers" data-testid="g01-figures" aria-label={usable ? 'Values for this pair' : 'Values for the previous pair'}>{figures.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl> : null}
    {step === 1 ? <div className="vel-controls"><Button onClick={reset} data-testid="g01-reset"><RotateCcw size={16} aria-hidden="true" />Reset</Button><Button tone="primary" onClick={() => go(2)}>Next: which way, how fast</Button></div> : null}
    {step === 3 ? <div className="actions"><Link className="gear-link" to="/lab/G01/solve">Go to the solved problems</Link></div> : null}

    <details className="vel-more"><summary>More</summary><div className="vel-more-body">
      {step === 3 ? null : <label className="gear-select">Pressure angle (degrees)<select value={rest.phiDeg} onChange={(e) => change(texts, { ...rest, phiDeg: +e.target.value })} data-testid="g01-phi">{PRESSURE_ANGLES.map((p) => <option key={p} value={p}>{p}</option>)}</select></label>}
      <p>Module {good.moduleMm} mm means {fig(diametralPitch(good.moduleMm), 2)} teeth for each inch of pitch diameter. That number is called the diametral pitch and is used with inch-size gears.</p>
      <p>Full-depth teeth: the tip is {ADDENDUM_DEFAULT} module from the pitch circle and the root is {DEDENDUM_DEFAULT} modules from it. Rigid gears, no play between the teeth, steady speed.</p>
      <p>{PICTURE_NOTE} Draft content, faculty review pending.</p>
    </div></details>
  </section>;
}
