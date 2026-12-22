// G07 Experiment "Three gearboxes" (topic SSOT section 3.2): two activities. Every number comes from model.ts through view.ts;
// this file holds the inputs, times the turn counters and shows the sentences. It solves nothing.
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { NumberControl } from '../../src/shared/gears/NumberControl';
import { BevelViews, HelicalViews, ShaftViews, WormViews } from './Rig';
import { FAMILY_OPTIONS, GUESSES, LAYOUTS, LIE_OPTIONS, MODULES, SLOW, START, TRY, changeSentence, checkFamily, controlsOf, read, shown, textsOf, turnsText } from './view';
import type { Box, Cases, Guess, Texts, Verdict } from './view';

const BOXES: readonly (readonly [Box, string])[] = [['helical', 'Helical, parallel shafts'], ['bevel', 'Bevel, shafts that meet'], ['worm', 'Worm and wheel, crossed shafts']];
const TASKS = ['E1', 'E2', 'E3'] as const;
type AllTexts = Readonly<Record<Box, Texts>>;
const START_TEXTS: AllTexts = { helical: textsOf(START.helical), bevel: textsOf(START.bevel), worm: textsOf(START.worm) };

function Choice<T extends string | number>({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}

function WhichFamily({ onNext }: { onNext: () => void }) {
  const [at, setAt] = useState(0), [lie, setLie] = useState<number | null>(null), [family, setFamily] = useState<number | null>(null), [verdict, setVerdict] = useState<Verdict | null>(null);
  const layout = LAYOUTS[TASKS[at]!], go = (i: number) => { setAt(i); setLie(null); setFamily(null); setVerdict(null); };
  return <>
    <p className="vel-instruction" data-testid="g07-instruction">Look at both views. Decide how the shafts lie, then choose the gears.</p>
    <p data-testid="g07-task"><strong>Shafts {at + 1} of {TASKS.length}</strong></p>
    <div className="g07-shafts"><ShaftViews layout={layout} /></div>
    <div className="g07-questions">
      <Choice name="g07-lie" legend="How do the two shafts lie?" options={LIE_OPTIONS.map((o, i) => [i, o] as const)} value={lie} onPick={(v) => { setLie(v); setVerdict(null); }} />
      <Choice name="g07-family" legend="Which gears suit them?" options={FAMILY_OPTIONS.map((o, i) => [i, o] as const)} value={family} onPick={(v) => { setFamily(v); setVerdict(null); }} />
    </div>
    <div className="vel-controls">
      <Button tone="primary" onClick={() => setVerdict(checkFamily(layout, lie, family))} data-testid="g07-check">Check</Button>
      <Button onClick={() => go((at + 1) % TASKS.length)} data-testid="g07-next-task">{at + 1 < TASKS.length ? 'Next shafts' : 'Back to the first shafts'}</Button>
      <Button onClick={onNext} data-testid="g07-to-boxes">Next: one ratio, one angle</Button>
    </div>
    <p className="vel-observation" role="status" data-testid="g07-verdict">{verdict?.text ?? ''}</p>
  </>;
}

function Gearboxes() {
  const [box, setBox] = useState<Box>('helical'), [texts, setTexts] = useState(START_TEXTS), [good, setGood] = useState<Cases>(START), [said, setSaid] = useState('');
  const [guess, setGuess] = useState<Guess | null>(null), [turns, setTurns] = useState(0), [playing, setPlaying] = useState(false), [ran, setRan] = useState(false);
  const entry = read(box, texts[box], good), usable = entry.settings !== null, data = useMemo(() => shown(box, good), [box, good]), speed = good[box].rpm, out = turns * data.ratio;
  usePlayClock(playing, (seconds) => setTurns((t) => t + (speed / 60) * seconds * SLOW));
  const still = () => { setPlaying(false); setRan(false); setTurns(0); };
  const type = (key: string) => (text: string) => {
    const next = { ...texts[box], [key]: text }, r = read(box, next, good);
    setTexts({ ...texts, [box]: next });
    if (!r.settings) { setPlaying(false); setSaid(''); return; }
    const to: Cases = { ...good, [box]: r.settings };
    if (key !== 'rpm') still();
    setSaid(changeSentence(box, good, to, guess)); setGood(to);
  };
  const open = (b: Box) => { setBox(b); setTexts({ ...texts, [b]: textsOf(good[b]) }); setGuess(null); setSaid(''); still(); };
  const reset = () => { setTexts({ ...texts, [box]: START_TEXTS[box] }); setGood({ ...good, [box]: START[box] }); setGuess(null); setSaid(''); still(); };
  const angle = 2 * Math.PI * turns;
  return <>
    <p className="vel-instruction" data-testid="g07-instruction">Choose a gearbox. Change one thing at a time and watch the ratio and the angle.</p>
    <Choice name="g07-box" legend="Gearbox" options={BOXES} value={box} onPick={open} />
    <div data-testid="g07-stage" data-turns={turns.toFixed(4)}>
      {box === 'helical' ? <HelicalViews s={good.helical} turned={[angle, -angle * data.ratio]} running={ran && speed > 0} /> : box === 'bevel' ? <BevelViews s={good.bevel} /> : <WormViews s={good.worm} />}
    </div>
    {usable ? null : <div className="g07-previous"><p role="status" data-testid="g07-previous">{entry.message ? entry.message + ' ' : ''}The drawings and the numbers still show the previous pair.</p>
      {entry.fix ? <Button onClick={() => type(entry.fix!.key)(entry.fix!.value)} data-testid="g07-fix">{entry.fix.text}</Button> : null}</div>}
    {usable && entry.message ? <p className="gear-note" role="status" data-testid="g07-note">{entry.message}</p> : null}
    <dl className="vel-numbers" data-testid="g07-figures" aria-label={usable ? 'Values for this pair' : 'Values for the previous pair'}>{data.figures.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
    <p className="vel-observation" role="status" data-testid="g07-says">{said || (ran ? data.run : guess ? TRY[box].then : '')}</p>
    <Choice name="g07-guess" legend={TRY[box].ask} options={GUESSES} value={guess} onPick={(g) => { setGuess(g); setSaid(''); }} />
    <div className="gear-controls">
      {box === 'helical' ? <label className="gear-select">Normal module, mn (mm)<select value={texts.helical.moduleMm} onChange={(e) => type('moduleMm')(e.target.value)} data-testid="g07-module">{MODULES.map((m) => <option key={m} value={m}>{m}</option>)}</select></label> : null}
      {controlsOf(box, good).map(({ key, ...c }) => <NumberControl key={box + key} {...c} text={texts[box][key]!} onText={type(key)} error={entry.errors[key]} testId={'g07-' + key} />)}
    </div>
    <div className="vel-controls">
      <Button tone="primary" disabled={!usable} onClick={() => { setPlaying(!playing); setRan(true); setSaid(''); }} data-testid="g07-run">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Run'}</Button>
      <Button onClick={reset} data-testid="g07-reset"><RotateCcw size={16} aria-hidden="true" />Reset</Button>
      <span className="gear-note">Slow motion: {Math.round(1 / SLOW)} times slower than real speed.</span>
    </div>
    <p data-testid="g07-turns">Turn counters: input {turnsText(turns)}, output {turnsText(out)}.{box === 'helical' ? '' : ' They show how much each shaft has turned, not which way.'}</p>
    <details className="vel-more"><summary>Sizes of this pair</summary><dl className="vel-numbers" data-testid="g07-sizes">{data.sizes.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl></details>
    <div className="actions"><Link className="gear-link" to="/lab/G07/solve">Go to the solved problems</Link></div>
  </>;
}

export function TryBoxes() {
  const [step, setStep] = useState<1 | 2>(1);
  return <section className="try-velocity" data-testid="g07-experiment" aria-label="Three gearboxes" data-step={step}>
    <nav className="g07-steps" aria-label="Activities">{([[1, '1. Which kind of gear'], [2, '2. One ratio, one angle']] as const).map(([s, text]) => <Button key={s} tone={s === step ? 'primary' : 'secondary'} aria-current={s === step ? 'step' : undefined} onClick={() => setStep(s)}>{text}</Button>)}</nav>
    {step === 1 ? <WhichFamily onNext={() => setStep(2)} /> : <Gearboxes />}
    <details className="vel-more"><summary>More</summary><div className="vel-more-body">
      <p>The drawings are flat views of pitch surfaces. They are not pictures of real gears: the teeth of these gears curve or tilt in space, and a flat view cannot show their true shape.</p>
      <p>For bevel and worm pairs this page gives the size of each speed and not its direction. The direction depends on the side you look from and, for a worm, on the hand of its thread.</p>
      <p>Whether a worm can be driven from the wheel depends on friction, which this page does not model. Here the worm always drives.</p>
      <p>Rigid gears and steady speed. Forces, friction and efficiency are left out. Draft content, faculty review pending.</p>
    </div></details>
  </section>;
}
