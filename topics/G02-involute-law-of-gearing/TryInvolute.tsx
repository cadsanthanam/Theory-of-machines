// G02 Experiment "The string and the flank" (topic SSOT section 3.2): four activities on one page. Every number comes from model.ts through view.ts;
// this file holds the inputs, times the animation and shows the sentences. It solves nothing.
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { NumberControl } from '../../src/shared/gears/NumberControl';
import { DEG } from '../../src/shared/learning/authoring';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { MeshRig, Stage, StringRig, stringBox } from './Rig';
import { TryBuild } from './TryBuild';
import {
  CHANGES, MODULES, NO_GUESS, PRESSURE_ANGLES, RANGE, SPREAD_ASKS, START, TURN_RATE, WHERE,
  boxOf, clampTurn, contactOf, cutShort, drawAngles, fig, handOver, layout, lengthReason, meshOf, pushFigures, pushSentence, read, readAngle, rollAt, sliderDegrees, spreadAnswers, spreadRange, spreadRows, stringFigures, stringSentence, stringView, textsOf, toothTurn,
} from './view';
import type { Settings, SpreadGuess, Texts, Where, Zoom } from './view';
import './lab.css';

type Step = 1 | 2 | 3 | 4;
const STEPS: readonly (readonly [Step, string])[] = [[1, '1. Unwrap the string'], [2, '2. Build a flank'], [3, '3. Follow the push'], [4, '4. Spread the shafts']];
const INSTRUCTION: Record<Step, string> = {
  1: 'Unwrap the string from the circle and keep it tight. Watch the curve that its end draws.',
  2: 'Now draw the curve yourself. Lay off one string at each radius.',
  3: 'Guess first. Then turn the driver and follow the contact point.',
  4: 'Guess first. Then move the shafts apart and compare the two columns.',
};
/** What the words of the guesses mean, said before they are used and without the answer. */
const WORDS = {
  3: 'The driver is the coloured gear on the left. It turns anticlockwise. The line of push is the line along which one tooth pushes the other. The line of centres joins the two shafts.',
  4: 'The pressure angle is the angle between the line of action and the upright line through P. The length of contact is the length of the thick part of the line of action.',
} as const;
type Rest = Pick<Settings, 'moduleMm' | 'phiDeg'>;
const restOf = ({ moduleMm, phiDeg }: Settings): Rest => ({ moduleMm, phiDeg });

function Choice<T extends string>({ name, legend, options, value, onPick }: { name: string; legend: string; options: readonly (readonly [T, string])[]; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}
/** An angle control: the exact angle is kept in radians; the text is what the learner typed, or the printed angle. */
function useAngle() {
  const [rad, setRad] = useState(0), [text, setText] = useState('0'), [error, setError] = useState('');
  const set = (x: number) => { setRad(x); setText(fig(x / DEG, 2).replace(/\.00$/, '')); setError(''); };
  const type = (t: string, from: number, to: number) => { setText(t); const r = readAngle(t, from, to); if ('error' in r) setError(r.error); else { setRad(r.rad); setError(''); } };
  return { rad, text, error, set, type };
}

export function TryInvolute() {
  const [step, setStep] = useState<Step>(1), [texts, setTexts] = useState(() => textsOf(START)), [rest, setRest] = useState(() => restOf(START)), [good, setGood] = useState(START); // good: the last pair the model accepted
  const roll = useAngle(), turn = useAngle(), [playing, setPlaying] = useState(false), [tooth, setTooth] = useState(false), [zoom, setZoom] = useState<Zoom>('close'), [show, setShow] = useState({ base: true, tip: false });
  const [where, setWhere] = useState<Where | null>(null), [moved, setMoved] = useState(false), [guess, setGuess] = useState<SpreadGuess>(NO_GUESS);
  const mesh = useMemo(() => meshOf(good), [good]), standard = useMemo(() => meshOf({ ...good, extraMm: 0 }), [good]), at = useMemo(() => layout(good, mesh), [good, mesh]);
  const g1 = at.gear1, rollEnd = rollAt(g1.baseMm, g1.tipMm), box = step < 3 ? stringBox(g1.tipMm) : boxOf(good, at, zoom);
  const entry = read(texts, rest), usable = entry.settings !== null, [from, to] = mesh.validTurnInterval_rad;
  const move = (x: number) => { turn.set(x); if (x !== 0) setMoved(true); };
  // The clock only moves the cursor. It stops at the last position of the string or of this pair of teeth.
  usePlayClock(playing, (seconds) => {
    const d = seconds * TURN_RATE * DEG;
    if (step === 1) { const next = Math.min(rollEnd, roll.rad + d); roll.set(next); if (next === rollEnd) setPlaying(false); }
    else { const next = Math.min(to, turn.rad + d); move(next); if (next === to) setPlaying(false); }
  });
  const run = () => {
    if (!playing && step === 1 && roll.rad >= rollEnd) roll.set(0);
    if (!playing && step > 2 && turn.rad >= to) move(from);
    setPlaying(!playing);
  };
  const change = (nextTexts: Texts, nextRest: Rest) => {
    setTexts(nextTexts); setRest(nextRest); setPlaying(false);
    const s = read(nextTexts, nextRest).settings;
    if (!s) return;
    if (s.z1 !== good.z1 || s.z2 !== good.z2 || s.moduleMm !== good.moduleMm || s.phiDeg !== good.phiDeg) { roll.set(0); turn.set(0); }
    else turn.set(clampTurn(turn.rad, meshOf(s))); // the nearest position in which these teeth touch
    setGood(s);
  };
  const type = (key: keyof Texts) => (text: string) => change({ ...texts, [key]: text }, rest);
  // The standard centre distance belongs to activity 3, so entering it brings the shafts back.
  const go = (s: Step) => {
    if (s === step) return;
    const home = { ...good, extraMm: 0 };
    setStep(s); setPlaying(false); setTexts(textsOf(home)); setRest(restOf(home)); setGood(home); turn.set(clampTurn(turn.rad, standard));
  };
  const reset = () => { setTexts(textsOf(START)); setRest(restOf(START)); setGood(START); roll.set(0); turn.set(0); setPlaying(false); setTooth(false); setZoom('close'); setShow({ base: true, tip: false }); setWhere(null); setMoved(false); setGuess(NO_GUESS); };

  const v = stringView(g1.baseMm, roll.rad), q = contactOf(good, clampTurn(turn.rad, mesh)), contact: Vec = [1000 * q.contactPoint_m[0], 1000 * q.contactPoint_m[1]];
  const spread = spreadRange(good.moduleMm), note = cutShort(mesh), reason = step === 4 ? lengthReason(standard, mesh) : '', swept = sliderDegrees(from, to), rolled = sliderDegrees(0, rollEnd);
  const runButton = <Button tone="primary" disabled={!usable} onClick={run} data-testid="g02-run">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Run'}</Button>;
  const resetButton = <Button onClick={reset} data-testid="g02-reset"><RotateCcw size={16} aria-hidden="true" />Reset</Button>;
  const previous = usable ? null : <p className="g02-previous" role="status" data-testid="g02-previous">{entry.message ? entry.message + ' ' : ''}The picture and the numbers still show the previous pair: {good.z1} and {good.z2} teeth, shafts moved apart by {fig(good.extraMm, 2)} mm.</p>;
  return <section className="try-velocity" data-testid="g02-experiment" aria-label="The involute and the law of gearing" data-step={step}>
    <nav className="g02-steps" aria-label="Activities">{STEPS.map(([s, text]) => <Button key={s} tone={s === step ? 'primary' : 'secondary'} aria-current={s === step ? 'step' : undefined} onClick={() => go(s)}>{text}</Button>)}</nav>
    <p className="vel-instruction" data-testid="g02-instruction">{INSTRUCTION[step]}</p>

    {step === 1 ? <>
      <Stage box={box} testId="g02-stage" data={{ 'data-roll': roll.rad.toFixed(5) }} label={`A string unwrapped by ${fig(roll.rad / DEG, 1)} degrees from a base circle of radius ${fig(g1.baseMm, 2)} mm. Its end A has drawn a curve that starts at S on the circle.`}>
        {(u) => <StringRig v={v} tipMm={g1.tipMm} box={box} u={u} tooth={tooth ? { outlineMm: g1.outlineMm, angleRad: toothTurn(good) } : null} />}
      </Stage>
      {previous}
      <p className="vel-observation" role="status" data-testid="g02-says">{stringSentence(v, g1.tipMm)}</p>
      <div className="vel-controls">{runButton}{resetButton}<Button tone="primary" onClick={() => go(2)}>Next: build it yourself</Button></div>
      <div className="gear-controls">
        <NumberControl label="Roll angle: how far the string is unwrapped" unit="degrees" text={roll.text} onText={(t) => { setPlaying(false); roll.type(t, 0, rollEnd); }} {...rolled} error={roll.error || undefined} testId="g02-roll" />
        <label className={tooth ? 'gear-option picked' : 'gear-option'}><input type="checkbox" checked={tooth} onChange={() => setTooth(!tooth)} /><span className="gear-dot" aria-hidden="true" />Show the gear that has this curve as the side of a tooth</label>
      </div>
      <dl className="vel-numbers" data-testid="g02-figures" aria-label={usable && !roll.error ? 'Values for this position' : 'Values for the previous position'}>{stringFigures(v).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
    </> : null}

    {step === 2 ? <TryBuild /> : null}

    {step > 2 ? <>
      <p className="gear-note" data-testid="g02-words">{WORDS[step === 3 ? 3 : 4]}</p>
      {step === 3 ? <Choice name="g02-where" legend="My guess: when the driver has turned 6° further, where will the line of push cross the line of centres?" options={WHERE} value={where} onPick={setWhere} />
        : <div className="g02-guess">{SPREAD_ASKS.map(({ key, asks }) => <Choice key={key} name={'g02-' + key} legend={`My guess: ${asks.charAt(0).toLowerCase() + asks.slice(1)}`} options={CHANGES} value={guess[key]} onPick={(x) => setGuess({ ...guess, [key]: x })} />)}</div>}
      <Stage box={box} testId="g02-stage" data={{ 'data-turn': q.driverAngle_rad.toFixed(5), 'data-contact': contact.map((x) => x.toFixed(3)).join(' ') }}
        label={`A driver with ${good.z1} teeth on the left turns anticlockwise and pushes a gear with ${good.z2} teeth. Their teeth touch ${pushFigures(mesh, q)[0]![1]}, on the line of action from N1 through P to N2.`}>
        {(u) => <MeshRig at={at} box={box} u={u} angles={drawAngles(good, mesh, q)} contactMm={contact} push={{ direction: q.commonNormalDirection, lengthMm: 1.3 * good.moduleMm }} base={show.base} tip={show.tip} />}
      </Stage>
      <p className="gear-note">The thin line N1 N2 is the line of action. Real teeth touch only on its thick part. The arrow is the push on the driven tooth.</p>
      {previous}
      {note ? <p className="gear-note" data-testid="g02-cut">{note}</p> : null}
      <p className="vel-observation" role="status" data-testid="g02-says">{step === 3 ? (moved ? pushSentence(mesh, q, where) : pushSentence(mesh, { ...q, driverAngle_rad: 0 }, null)) : good.extraMm > 0 ? spreadAnswers(standard, mesh, guess).join(' ') : 'The shafts are at the standard distance.'}</p>
      {reason ? <p className="gear-note" data-testid="g02-length">{reason}</p> : null}
      {step === 4 ? <p className="g02-hand" role="status" data-testid="g02-hand">{handOver(good)}</p> : null}
      {step === 4 && good.extraMm > 0 ? <p className="gear-note" data-testid="g02-gap">A gap has opened between the other sides of the teeth. It is called backlash. This page does not measure it.</p> : null}
      <div className="vel-controls">
        {runButton}
        <Button disabled={!usable} onClick={() => { setPlaying(false); move(from); }}>First contact</Button><Button disabled={!usable} onClick={() => { setPlaying(false); move(0); }}>Pitch point</Button><Button disabled={!usable} onClick={() => { setPlaying(false); move(to); }}>Last contact</Button>
        {resetButton}
      </div>
      <div className="gear-controls">
        {step === 4 ? <NumberControl label="Shafts moved apart by" unit="mm" text={texts.extra} onText={type('extra')} min={spread.min} max={spread.max} step={spread.step} error={entry.errors.extra} testId="g02-extra" /> : null}
        <NumberControl label="Turn of the driver from the pitch point" unit="degrees" text={turn.text} onText={(t) => { setPlaying(false); turn.type(t, from, to); setMoved(true); }} {...swept} error={turn.error || undefined} testId="g02-turn" />
        <Choice name="g02-zoom" legend="View" options={[['close', 'Close to the teeth'], ['whole', 'Whole gears']]} value={zoom} onPick={setZoom} />
        <fieldset className="gear-options"><legend>Show</legend>{([['base', 'Base circles'], ['tip', 'Tip circles']] as const).map(([k, name]) => <label key={k} className={show[k] ? 'gear-option picked' : 'gear-option'}><input type="checkbox" checked={show[k]} onChange={() => setShow({ ...show, [k]: !show[k] })} /><span className="gear-dot" aria-hidden="true" />{name}</label>)}</fieldset>
      </div>
      {step === 3 && moved ? <dl className="vel-numbers" data-testid="g02-figures" aria-label={usable && !turn.error ? 'Values for this position' : 'Values for the previous position'}>{pushFigures(mesh, q).map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl> : null}
      {step === 4 && good.extraMm > 0 ? <div className="gear-scroll" role="region" aria-label="Standard and spread shafts compared" tabIndex={0}><table className="gear-table" data-testid="g02-table"><thead><tr><th scope="col">Quantity</th><th scope="col">Standard distance</th><th scope="col">Shafts {fig(good.extraMm, 2)} mm further apart</th></tr></thead><tbody>{spreadRows(standard, mesh).map(([name, a, b]) => <tr key={name}><th scope="row">{name}</th><td>{a}</td><td>{b}</td></tr>)}</tbody></table></div> : null}
      {step === 3 ? <div className="vel-controls"><Button tone="primary" onClick={() => go(4)}>Next: spread the shafts</Button></div> : <div className="actions"><Link className="gear-link" to="/lab/G02/solve">Go to the solved problems</Link></div>}
    </> : null}

    {step === 2 ? null : <details className="vel-more"><summary>More</summary><div className="vel-more-body">
      <div className="gear-controls">
        <label className="gear-select">Module (mm)<select value={rest.moduleMm} onChange={(e) => change({ ...texts, extra: '0' }, { ...rest, moduleMm: +e.target.value })} data-testid="g02-module">{MODULES.map((m) => <option key={m} value={m}>{m}</option>)}</select></label>
        <label className="gear-select">Pressure angle of the cutter (degrees)<select value={rest.phiDeg} onChange={(e) => change(texts, { ...rest, phiDeg: +e.target.value })} data-testid="g02-phi">{PRESSURE_ANGLES.map((p) => <option key={p} value={p}>{p}</option>)}</select></label>
        <NumberControl label="Teeth on the driver, z1" text={texts.z1} onText={type('z1')} {...RANGE.z1} error={entry.errors.z1} testId="g02-z1" />
        <NumberControl label="Teeth on the driven gear, z2" text={texts.z2} onText={type('z2')} {...RANGE.z2} error={entry.errors.z2} testId="g02-z2" />
      </div>
      <p>Full-depth teeth, rigid and exact. The string is unwrapped from the base circle of the driver. While it runs, the driver turns {TURN_RATE}° in each second.</p>
      <p>The page follows one side of each tooth: the side that pushes.</p>
      <p>The picture does not check whether real teeth of these sizes would fit or foul each other. Draft content, faculty review pending.</p>
    </div></details>}
  </section>;
}
