// G04 Experiment "How small can the pinion be?" (topic SSOT section 3.2): three activities on one page. Every number comes from model.ts through view.ts;
// this file holds the inputs and shows the sentences. It solves nothing. Nothing moves by itself: the answer does not depend on speed or direction.
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Circle, CircleCheck, RotateCcw } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { NumberControl } from '../../src/shared/gears/NumberControl';
import { MeshRig, Stage } from './Rig';
import {
  FAILING, FIRSTS, GUESSES, MODULES, PRESSURE_ANGLES, RANGE, RATIOS, REPAIRS, START, START2,
  boxOf, checkOf, contactText, cutSentence, notDrawn, wheelAddendumOf, fewestRows, fig, firstAnswer, guessAnswer, layout, pairRows, pinionSentence, pointed, pointedNote, rackLayout, rackOf, rackSentence, rackVerdict, read, readPinion, repairOf, repairSentence, settingsOf, telling, textsOf, verdict, wheelFor, wheelSentence,
} from './view';
import type { Choice2, First, Guess, RatioName, Repair, Rest, Rows, Settings, Shown, Texts, Zoom } from './view';
import './lab.css';

type Step = 1 | 2 | 3;
const STEPS: readonly (readonly [Step, string])[] = [[1, '1. Find the interference point'], [2, '2. How few teeth?'], [3, '3. A pair that works']];
const INSTRUCTION: Record<Step, string> = {
  1: 'Guess first. Then take teeth off the pinion, one at a time, and watch both ends of the line of action. After that, give both gears 12 teeth.',
  2: 'Guess first. Then look for the smallest pinion for a wheel with 2.5 times as many teeth. After that, change the ratio, the pressure angle and the addendum.',
  3: 'A pair with 12 and 30 teeth fails. Repair it, and keep the gear ratio of 5:2. There is more than one way. Try one kind of change at a time.',
};
const restOf = ({ moduleMm, phiDeg }: Settings): Rest => ({ moduleMm, phiDeg });

function Choice<T extends string>({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}
const Numbers = ({ rows, label, testId }: { rows: Rows; label: string; testId: string }) => <dl className="vel-numbers" data-testid={testId} aria-label={label}>{rows.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>;

export function TryPinion() {
  const [step, setStep] = useState<Step>(1), [zoom, setZoom] = useState<Zoom>('close'), [show, setShow] = useState({ base: true, tip: true }), [side, setSide] = useState<Shown | null>(null);
  // Activities 1 and 3: two tooth counts. good is the last pair the model accepted.
  const [texts, setTexts] = useState(() => textsOf(START)), [rest, setRest] = useState(() => restOf(START)), [good, setGood] = useState(START), [split, setSplit] = useState(false);
  // Activity 2: a gear ratio and a pinion. drawn is the last pair with a whole wheel.
  const [two, setTwo] = useState(START2), [pinionText, setPinionText] = useState(String(START2.pinion)), [ratioK, setRatioK] = useState(String(START2.k)), [drawn, setDrawn] = useState<Settings>(START), [answer, setAnswer] = useState(false);
  const [first, setFirst] = useState<First | null>(null), [guess, setGuess] = useState<Guess | null>(null), [found, setFound] = useState<readonly Repair[]>([]);

  const entry = read(texts, rest), update = (nextTexts: Texts, nextRest: Rest) => {
    setTexts(nextTexts); setRest(nextRest);
    const s = read(nextTexts, nextRest).settings;
    if (!s) return;
    setGood(s); setSide(null);
    const way = step === 3 ? repairOf(s) : null;
    if (way && !found.includes(way)) setFound([...found, way]);
  };
  const type = (...keys: (keyof Texts)[]) => (text: string) => update({ ...texts, ...Object.fromEntries(keys.map((k) => [k, text])) }, rest);
  const change2 = (patch: Partial<Choice2>) => {
    const next = { ...two, ...patch }; setTwo(next); setSide(null);
    if (next.ratio === 'Rack') return;
    const w = wheelFor(next); if ('z' in w) setDrawn(settingsOf(next, w.z));
  };
  const kEntry = read({ ...textsOf(START), k1: ratioK, k2: ratioK }, START), pinionEntry = readPinion(pinionText), pinionError = 'error' in pinionEntry ? pinionEntry.error : undefined;
  const typePinion = (t: string) => { setPinionText(t); const r = readPinion(t); if ('z' in r) change2({ pinion: r.z }); };
  const typeK = (t: string) => { setRatioK(t); const s = read({ ...textsOf(START), k1: t, k2: t }, START).settings; if (s) change2({ k: s.k1 }); };
  const load = (s: Settings) => { setTexts(textsOf(s)); setRest(restOf(s)); setGood(s); setSplit(false); setSide(null); };
  const go = (s: Step) => { if (s === step) return; setStep(s); load(s === 3 ? FAILING : START); setZoom('close'); if (s === 2) { setTwo(START2); setPinionText(String(START2.pinion)); setRatioK(String(START2.k)); setDrawn(START); setAnswer(false); } };
  const reset = () => { load(step === 3 ? FAILING : START); setTwo(START2); setPinionText(String(START2.pinion)); setRatioK(String(START2.k)); setDrawn(START); setAnswer(false); setZoom('close'); setShow({ base: true, tip: true }); setFirst(null); setGuess(null); setFound([]); };

  const rack = step === 2 && two.ratio === 'Rack', wheel = step === 2 && !rack ? wheelFor(two) : null, broken = wheel && 'says' in wheel ? wheel : null, pair = step === 2 ? drawn : good;
  const shown = side ?? telling(pair), at = useMemo(() => (rack ? rackLayout(two.moduleMm, two.pinion, two.phiDeg, two.k) : layout(pair, shown)), [rack, two, pair, shown]), box = boxOf(at, zoom), d = checkOf(pair);
  const bad = step === 2 ? !!pinionError || !!kEntry.errors.k1 : entry.settings === null, stale = bad || !!broken, thin = rack ? '' : pointedNote(pointed(pair));
  const pinionTeeth = Math.min(pair.z1, pair.z2), past = at.tips.filter((t) => t.past).map((t) => t.of);
  const label = rack
    ? `A pinion with ${two.pinion} teeth on the left meets a rack with straight-sided teeth. The tip line of the rack cuts the line of action ${past.length ? 'beyond' : 'before it reaches'} the interference point N1.`
    : `A gear with ${pair.z1} teeth on the left meets a gear with ${pair.z2} teeth. The line of action runs from N1 to N2. ${past.length ? `The tip circle of the ${past.join(' and of the ')} cuts this line beyond its end.` : 'Both tip circles cut this line between its two ends.'}`;
  const pick = (key: string, name: string, value: string, options: readonly string[], onPick: (v: string) => void): ReactNode => <label className="gear-select" key={key}>{name}<select value={value} onChange={(e) => onPick(e.target.value)} data-testid={'g04-' + key}>{options.map((o) => <option key={o} value={o}>{o}</option>)}</select></label>;
  const phi = step === 2 ? pick('phi', 'Pressure angle (degrees)', String(two.phiDeg), PRESSURE_ANGLES.map(String), (v) => change2({ phiDeg: +v })) : pick('phi', 'Pressure angle (degrees)', String(rest.phiDeg), PRESSURE_ANGLES.map(String), (v) => update(texts, { ...rest, phiDeg: +v }));
  const module = step === 2 ? pick('module', 'Module (mm)', String(two.moduleMm), MODULES.map(String), (v) => change2({ moduleMm: +v })) : pick('module', 'Module (mm)', String(rest.moduleMm), MODULES.map(String), (v) => update(texts, { ...rest, moduleMm: +v }));
  const k = (key: 'k1' | 'k2', name: string) => <NumberControl label={name} unit="modules" text={texts[key]} onText={type(key)} {...RANGE.addendum} error={entry.errors[key]} testId={'g04-' + key} />;
  const addendum = step === 2 ? <NumberControl label={rack ? 'Addendum of the pinion and the rack' : 'Addendum of both gears'} unit="modules" text={ratioK} onText={typeK} {...RANGE.addendum} error={kEntry.errors.k1} testId="g04-k" />
    : split ? <>{k('k1', 'Addendum of the left gear')}{k('k2', 'Addendum of the right gear')}</> : <NumberControl label="Addendum of both gears" unit="modules" text={texts.k1} onText={type('k1', 'k2')} {...RANGE.addendum} error={entry.errors.k1} testId="g04-k" />;
  const splitBox = step === 2 ? null : <label className={split ? 'gear-option picked' : 'gear-option'}><input type="checkbox" checked={split} onChange={() => { if (split) update({ ...texts, k2: texts.k1 }, rest); setSplit(!split); }} /><span className="gear-dot" aria-hidden="true" />Set the two addenda separately</label>;
  const previous = rack ? `${two.pinion} teeth, addendum ${two.k} module` : `${pair.z1} and ${pair.z2} teeth, addendum ${pair.k1 === pair.k2 ? pair.k1 : `${pair.k1} and ${pair.k2}`} module`;
  const says = rack ? rackVerdict(rackOf(two.moduleMm, two.pinion, two.phiDeg, two.k)) : verdict(d);
  return <section className="try-velocity" data-testid="g04-experiment" aria-label="How small can the pinion be?" data-step={step}>
    <nav className="g04-steps" aria-label="Activities">{STEPS.map(([s, text]) => <Button key={s} tone={s === step ? 'primary' : 'secondary'} aria-current={s === step ? 'step' : undefined} onClick={() => go(s)}>{text}</Button>)}</nav>
    <p className="vel-instruction" data-testid="g04-instruction">{INSTRUCTION[step]}</p>
    {step === 1 ? <Choice name="g04-first" legend="My guess: the pinion gets smaller and the wheel stays. What goes wrong first?" options={FIRSTS} value={first} onPick={setFirst} />
      : step === 2 ? <Choice name="g04-guess" legend="My guess: the smallest pinion for the ratio 5:2, at 20° with an addendum of 1 module" options={GUESSES.map((g) => [g, g + ' teeth'] as const)} value={guess} onPick={setGuess} /> : null}
    <Stage box={box} testId="g04-stage" label={label} data={{ 'data-pair': rack ? `${two.pinion} rack` : `${pair.z1} ${pair.z2}`, 'data-past': past.join(' ') }}>{(u) => <MeshRig at={at} box={box} u={u} base={show.base} tip={show.tip} />}</Stage>
    <p className="gear-note">{rack ? 'The upright line is the tip line of the rack. The line of action starts at N1.' : 'The line of action ends at N1 and N2.'} Its thick part is where the teeth can touch.{past.length ? ' The red ring marks a tip that reaches past the end, and the red stripes show how far.' : ''} Below the base circle the drawn side of a tooth is only a sketch.{rack ? notDrawn(two.moduleMm, two.pinion, two.phiDeg, two.k) : notDrawn(pair.moduleMm, pinionTeeth, pair.phiDeg, wheelAddendumOf(pair))}</p>
    {stale ? <p className="g04-previous" role="status" data-testid="g04-previous">{broken && !bad ? broken.says + ' ' : ''}The picture and the numbers still show the previous pair: {previous}.</p> : null}
    <p className="vel-observation" role="status" data-testid="g04-says">{says}{step === 1 && firstAnswer(d, first) ? ' ' + firstAnswer(d, first) : ''}</p>
    {rack ? <p className="g04-line" data-testid="g04-rack">{rackSentence(two)}</p> : <>
      <p className="g04-line" data-testid="g04-wheel">{wheelSentence(pair, d)}</p><p className="g04-line" data-testid="g04-pinion">{pinionSentence(pair, d)}</p>
      <p className="g04-line" data-testid="g04-ratio">Contact ratio: {contactText(d)}{typeof d.contactRatio === 'number' ? '' : ', because a tip reaches past the end of the line of action'}.</p>
      {step === 1 ? null : <p className="g04-line" data-testid="g04-cut">The other question: {cutSentence(pair.moduleMm, pinionTeeth, pair.phiDeg, wheelAddendumOf(pair)).replace(/^A/, 'a')}</p>}</>}
    {pair.z1 === pair.z2 && !rack ? <p className="gear-note">The two gears are equal. The left one is called the pinion here.</p> : null}
    {thin ? <p className="g04-warn" data-testid="g04-pointed">{thin}</p> : null}
    {step === 3 ? <><p role="status" className="g04-line" data-testid="g04-repair">{repairSentence(good)}</p>
      <ul className="g04-repairs" aria-label="Ways to repair the pair">{REPAIRS.map((r, i) => { const has = found.includes(r.id); return <li key={r.id} data-found={has}>{has ? <CircleCheck size={18} aria-hidden="true" /> : <Circle size={18} aria-hidden="true" />}<span>{has ? `${r.name}. ${r.cost}` : `Way ${i + 1}: not found yet`}</span></li>; })}</ul></> : null}
    <div className="gear-controls">
      {step === 2 ? <>{pick('ratio-choice', 'Gear ratio, wheel to pinion', two.ratio, RATIOS.map(([n]) => n), (v) => change2({ ratio: v as RatioName }))}
        <NumberControl label="Teeth on the pinion" text={pinionText} onText={typePinion} {...RANGE.pinion} error={pinionError} testId="g04-teeth" />{phi}{addendum}</>
        : <><NumberControl label="Teeth on the left gear" text={texts.z1} onText={type('z1')} {...RANGE.z} error={entry.errors.z1} testId="g04-z1" /><NumberControl label="Teeth on the right gear" text={texts.z2} onText={type('z2')} {...RANGE.z} error={entry.errors.z2} testId="g04-z2" />{step === 3 ? <>{phi}{addendum}{module}</> : null}</>}
      <Choice name="g04-zoom" legend="View" options={[['close', 'Close to the teeth'], ['whole', 'Whole gears']]} value={zoom} onPick={setZoom} />
      {rack ? null : <Choice name="g04-side" legend="Tooth tip shown on the line of action" options={at.names.map((n, i) => [String(i + 1) as '1' | '2', `The ${n}’s tip`] as const)} value={String(shown) as '1' | '2'} onPick={(v) => setSide(v === '1' ? 1 : 2)} />}
      <fieldset className="gear-options"><legend>Show</legend>{([['tip', 'Tip circles'], ['base', 'Base circles']] as const).map(([key, name]) => <label key={key} className={show[key] ? 'gear-option picked' : 'gear-option'}><input type="checkbox" checked={show[key]} onChange={() => setShow({ ...show, [key]: !show[key] })} /><span className="gear-dot" aria-hidden="true" />{name}</label>)}</fieldset>
    </div>
    {step === 2 ? <><div className="vel-controls"><Button aria-expanded={answer} onClick={() => setAnswer(!answer)} data-testid="g04-answer">{answer ? 'Hide the calculated answer' : 'Show the calculated answer'}</Button></div>
      {answer ? <div data-testid="g04-fewest"><Numbers rows={fewestRows(two)} label="Fewest teeth" testId="g04-fewest-rows" /><p role="status">{guessAnswer(two, guess)}</p></div> : null}</> : null}
    {rack ? null : <Numbers rows={pairRows(pair)} label={stale ? 'Values for the previous pair' : 'Values for this pair'} testId="g04-figures" />}
    <div className="vel-controls">{step < 3 ? <Button tone="primary" onClick={() => go(step === 1 ? 2 : 3)}>{step === 1 ? 'Next: how few teeth?' : 'Next: a pair that works'}</Button> : null}<Button onClick={reset} data-testid="g04-reset"><RotateCcw size={16} aria-hidden="true" />Reset</Button></div>
    {step === 3 ? <div className="actions"><Link className="gear-link" to="/lab/G04/solve">Go to the solved problems</Link></div> : null}
    <details className="vel-more"><summary>More</summary><div className="vel-more-body">
      <div className="gear-controls">{step === 3 ? null : module}{step === 1 ? <>{phi}{addendum}</> : null}{splitBox}</div>
      <p>The shafts are at the standard distance of {fig((pair.moduleMm * (pair.z1 + pair.z2)) / 2, 1)} mm in the pair shown. It does not matter which gear drives, or which way it turns. For the other direction the line of action is the mirror image, and every length stays the same.</p>
      <p>A gear that was cut with undercut has lost a part of its tooth side near the base circle. The page says when this happens. It does not draw it. Draft content, faculty review pending.</p>
    </div></details>
  </section>;
}
