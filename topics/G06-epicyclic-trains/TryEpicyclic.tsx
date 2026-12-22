// G06 Experiment "Hold one, drive one" (topic SSOT section 3.2): three activities on one kind of stage. Every number comes from model.ts through
// view.ts; this file holds the inputs, times the animation and shows the sentences. It solves nothing.
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { NumberControl } from '../../src/shared/gears/NumberControl';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { parseNumber } from '../../src/shared/learning/grade';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { Button } from '../../src/shared/ui/Button';
import { Rig, SideView, SpeedLine, boxOf } from './Rig';
import type { Senses } from './Rig';
import type { TorqueMember, TwoSunMember } from './model';
import {
  COUNTS, DOUBLE, MAIN, MODULES, NAME, PLANET_TEETH, RESULT, SLOW, SPEED, START, STILL, SUN_TEETH, TORQUE, TORQUE_GUESS,
  advance, cap, checkXY, classSentence, describe, describeDouble, doubleDraftOf, draftOf, headOf, holdSentence, layoutDouble, layoutOf, oneLine, placesNote, readDouble, readNumber, readTrain, recordRow, resultOf, rowOneOf, rowOneSums, rpmOf, small, solveDouble, solveTrain, speedLineSentence, speedsOf, tableRows, the, thirdOf, torqueOf, torqueRows, torqueSentence, torquesOf, turnsText,
} from './view';
import type { AnyMember, Cond, Layout, Outcome3, Speeds, TorqueGuess, Train } from './view';
import './lab.css';

type Step = 1 | 2 | 3;
const STEPS: readonly (readonly [Step, string])[] = [[1, '1. Hold one, drive one'], [2, '2. Fill the table'], [3, '3. Torques (draft)']];
type Options<T extends string> = readonly (readonly [T, string])[];
function Choice<T extends string>({ name, legend, options, value, onPick }: { name: string; legend: string; options: Options<T>; value: T | null; onPick: (v: T) => void }) {
  return <fieldset className="gear-options"><legend>{legend}</legend>{options.map(([v, text]) =>
    <label key={v} className={value === v ? 'gear-option picked' : 'gear-option'}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span className="gear-dot" aria-hidden="true" />{text}</label>)}</fieldset>;
}
const Table = ({ label, head, rows, testId }: { label: string; head: readonly string[]; rows: readonly (readonly string[])[]; testId: string }) =>
  <div className="gear-scroll g06-table" role="region" aria-label={label} tabIndex={0} data-testid={testId}><table className="gear-table"><thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
    <tbody>{rows.map(([first, ...others], i) => <tr key={i}><th scope="row">{first}</th>{others.map((c, k) => <td key={k}>{c}</td>)}</tr>)}</tbody></table></div>;
/** The three-row table. Each step has a heading line of its own, so that the four numbers fit side by side on a phone. */
const StepTable = ({ head, rows }: { head: readonly string[]; rows: readonly (readonly string[])[] }) =>
  <div className="gear-scroll g06-table g06-rows" role="region" aria-label="Three-row table" tabIndex={0} data-testid="g06-table"><table className="gear-table"><thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
    {rows.map(([step, ...cells]) => <tbody key={step}><tr><th scope="rowgroup" colSpan={head.length}>{step}</th></tr><tr data-row="">{cells.map((c, k) => <td key={k}>{c}</td>)}</tr></tbody>)}</table></div>;
/** Shown wherever the picture has planets that cannot be equally spaced or that overlap. */
const Fit = ({ notes, at }: { notes: readonly { readonly code: string; readonly message: string }[]; at: Layout }) =>
  <>{notes.filter((x) => x.code.startsWith('planets-')).map((x) => <p key={x.code} className="g06-note" role="status" data-testid="g06-fit">{x.message}{x.code === 'planets-not-equally-spaced' ? ' ' + placesNote(at) : ''}</p>)}</>;
const named = <T extends AnyMember>(ms: readonly T[]): Options<T> => ms.map((m) => [m, cap(NAME[m])] as const);

/** The tooth counts of the simple train: what is typed, and the last train that fits together. */
function useTrain(onChange: () => void) {
  const [draft, setDraft] = useState(() => draftOf(START)), [train, setTrain] = useState<Train>(START), entry = readTrain(draft);
  const change = (patch: Partial<typeof draft>) => { const next = { ...draft, ...patch }, got = readTrain(next).train; setDraft(next); if (got && JSON.stringify(got) !== JSON.stringify(train)) setTrain(got); onChange(); };
  const reset = () => { setDraft(draftOf(START)); setTrain(START); };
  const controls = <div className="gear-controls">
    <NumberControl label="Teeth of the sun" text={draft.sun} onText={(sun) => change({ sun })} {...SUN_TEETH} error={entry.errors.sun} testId="g06-sun" />
    <NumberControl label="Teeth of each planet" text={draft.planet} onText={(planet) => change({ planet })} {...PLANET_TEETH} error={entry.errors.planet} testId="g06-planet" />
    {draft.ring === null ? <p className="gear-note" data-testid="g06-ring-note">Teeth of the ring: {train.ring}. The sun and the planets decide this number.</p> : <NumberControl label="Teeth of the ring" text={draft.ring} onText={(ring) => change({ ring })} min={24} max={200} step={1} error={entry.errors.ring} testId="g06-ring" />}
  </div>;
  const more = <>
    <Choice name="g06-ring-mode" legend="Teeth of the ring" options={[['fit', 'The number that fits'], ['own', 'I choose the number']]} value={draft.ring === null ? 'fit' : 'own'} onPick={(v) => change({ ring: v === 'fit' ? null : String(train.ring) })} />
    <label className="gear-select">Module, m (mm)<select value={draft.moduleMm} onChange={(e) => change({ moduleMm: +e.target.value })} data-testid="g06-module">{MODULES.map((m) => <option key={m} value={m}>{m}</option>)}</select></label>
  </>;
  const count = <Choice name="g06-count" legend="Number of planets" options={COUNTS.map((n) => [String(n), String(n)] as const)} value={String(draft.planets)} onPick={(n) => change({ planets: +n })} />;
  return { train, reset, controls, more, count, usable: entry.train !== null, message: entry.message };
}
type TrainState = ReturnType<typeof useTrain>;
const Previous = ({ t }: { t: TrainState }) => (t.usable ? null : <p className="g06-previous" role="status" data-testid="g06-previous">{t.message ? t.message + ' ' : ''}The picture still shows the previous train.</p>);
const More = ({ children }: { children?: ReactNode }) => <details className="vel-more"><summary>More</summary><div className="vel-more-body">{children}
  <p>Pressure angle 20°, full-depth teeth. Rigid gears, no play between the teeth, steady speed, no friction.</p>
  <p>The picture does not check whether teeth foul each other. Draft content, faculty review pending.</p></div></details>;

/** The stage with its clock. It is mounted again (by its key) when the case changes, so it always starts from rest. */
function Stage({ at, speeds, senses, open, label, before, onReset }: { at: Layout; speeds: Speeds | null; senses: Senses; open: boolean; label: string; before?: ReactNode; onReset: () => void }) {
  const [turned, setTurned] = useState(STILL), [playing, setPlaying] = useState(false), width = at.needMm, { svg, u } = useStageScale(width), run = playing && open && speeds !== null;
  usePlayClock(run, (seconds) => setTurned((t) => advance(t, speeds!, seconds * SLOW)));
  return <>
    <svg ref={svg} className="vel-stage g06-stage" viewBox={boxOf(width)} role="img" aria-label={label} data-testid="g06-stage" data-turned={[turned.first, turned.planet, turned.last, turned.arm].map((x) => x.toFixed(4)).join(' ')}><Rig at={at} width={width} u={u} turned={turned} senses={senses} /></svg>
    <p className="gear-note">{at.kind === 'simple' ? 'S is the sun, P a planet, R the ring.' : 'A and D are the suns. B and C are fixed together on one pin.'} Anticlockwise is positive. All speeds are measured against the fixed frame.</p>
    <div className="vel-controls">{before}
      <Button tone={open ? 'primary' : 'secondary'} disabled={!open || !speeds} onClick={() => setPlaying(!run)} data-testid="g06-run">{run ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{run ? 'Pause' : 'Run'}</Button>
      <Button onClick={() => { setTurned(STILL); setPlaying(false); onReset(); }} data-testid="g06-reset"><RotateCcw size={16} aria-hidden="true" />Reset</Button>
      <span className="gear-note">{open ? `Slow motion: ${Math.round(1 / SLOW)} times slower than real speed.` : 'Show the result first. Then you can run the train.'}</span></div>
    {open && speeds ? <p data-testid="g06-turns">Turns so far: {at.kind === 'simple' ? `sun ${turnsText(turned.first)}, planet ${turnsText(turned.planet)}, ring ${turnsText(turned.last)}` : `sun A ${turnsText(turned.first)}, planets ${turnsText(turned.planet)}, sun D ${turnsText(turned.last)}`}, arm {turnsText(turned.arm)}.</p> : null}
  </>;
}
const signs = (w: Speeds): Senses => ({ first: Math.sign(w.first), planet: Math.sign(w.planet), last: Math.sign(w.last), arm: Math.sign(w.arm) });
/** Held and driven member; the third is the output. */
function usePair(onChange: () => void) {
  const [pair, setPair] = useState<{ held: TorqueMember; driven: TorqueMember }>({ held: 'ring', driven: 'sun' }), set = (p: typeof pair) => { setPair(p); onChange(); };
  return { ...pair, output: thirdOf(pair.held, pair.driven), reset: () => setPair({ held: 'ring', driven: 'sun' }), controls: <div className="g06-options">
    <Choice name="g06-held" legend="Hold this member" options={named(MAIN)} value={pair.held} onPick={(held) => set({ held, driven: held === pair.driven ? pair.held : pair.driven })} />
    <Choice name="g06-driven" legend="Drive this member" options={named(MAIN.filter((m) => m !== pair.held))} value={pair.driven} onPick={(driven) => set({ ...pair, driven })} /></div> };
}

function HoldOne() {
  const [shown, setShown] = useState(false), [guess, setGuess] = useState<Outcome3 | null>(null), [rpm, setRpm] = useState('350'), [record, setRecord] = useState<{ key: string; row: readonly string[] }[]>([]);
  const hide = () => { setShown(false); setGuess(null); }, t = useTrain(() => { hide(); setRecord([]); }), p = usePair(hide), speed = readNumber(rpm, SPEED, 'speed'), at = useMemo(() => layoutOf(t.train), [t.train]);
  const r = speed.value === null ? null : solveTrain(t.train, [{ kind: 'speed', member: p.held, rpm: 0 }, { kind: 'speed', member: p.driven, rpm: speed.value }]), d = r?.status === 'valid' ? r.data : null, open = shown && t.usable && d !== null;
  const show = () => { if (!d) return; const key = p.held + p.driven; setShown(true); setRecord([...record.filter((x) => x.key !== key), { key, row: recordRow(d, p.held, p.driven) }]); };
  const reset = () => { t.reset(); p.reset(); hide(); setRpm('350'); setRecord([]); }, w = d ? speedsOf(d) : null, part = { sun: 'first', ring: 'last', arm: 'arm' } as const;
  return <>
    <p className="vel-instruction">Choose which member stands still and which one you drive. Guess what the third one does. Then show the result.</p>
    {p.controls}
    <Choice name="g06-guess" legend={`My guess: compared with the ${p.driven}, the ${p.output} turns`} options={(['slower', 'faster', 'reversed'] as const).map((k) => [k, cap(RESULT[k])] as const)} value={guess} onPick={setGuess} />
    <Stage key={JSON.stringify([t.train, p.held, p.driven])} at={at} speeds={w} senses={w ? (open ? signs(w) : { [part[p.driven]]: Math.sign(w[part[p.driven]]) }) : {}} open={open} label={describe(t.train)} onReset={reset}
      before={<Button tone={shown ? 'secondary' : 'primary'} disabled={!t.usable || !d || shown} onClick={show} data-testid="g06-show">Show the result</Button>} />
    <Previous t={t} />
    <p className="vel-observation" role="status" data-testid="g06-says">{open && d ? holdSentence(d, p.held, p.driven, guess) : ''}</p>
    {t.usable && r ? <Fit notes={r.diagnostics} at={at} /> : null}
    {open && d ? <><h3>Speeds along one radius</h3><SpeedLine points={d.speedLine} /><p>{speedLineSentence(d)}</p></> : null}
    {record.length ? <Table testId="g06-record" label="Table of the cases you have shown, in rev/min" head={['Held', 'Input (rev/min)', 'Output (rev/min)', 'Output over input']} rows={record.map((x) => x.row)} /> : null}
    <div className="gear-controls"><NumberControl label={`Speed of the ${p.driven}, anticlockwise positive`} unit="rev/min" text={rpm} onText={(v) => { setRpm(v); setShown(false); }} {...SPEED} error={speed.error} testId="g06-rpm" /></div>
    {t.controls}{t.count}
    <More>{t.more}</More>
  </>;
}

type Kind = 'speed' | 'lock' | 'none';
function FillTable() {
  const [layout, setLayout] = useState<'simple' | 'double'>('simple'), [one, setOne] = useState<{ member: string; rpm: string }>({ member: 'sun', rpm: '350' }), [two, setTwo] = useState<{ kind: Kind; member: string; rpm: string; lock: string }>({ kind: 'speed', member: 'ring', rpm: '-70', lock: 'sun-ring' });
  const [row, setRow] = useState(false), [x, setX] = useState(''), [y, setY] = useState(''), [verdict, setVerdict] = useState(''), [done, setDone] = useState(false);
  const hide = () => { setRow(false); setX(''); setY(''); setVerdict(''); setDone(false); }, t = useTrain(hide), simple = layout === 'simple';
  const [pairDraft, setPairDraft] = useState(() => doubleDraftOf(DOUBLE)), [double, setDouble] = useState(DOUBLE), entry = readDouble(pairDraft);
  const changeDouble = (patch: Partial<typeof pairDraft>) => { const next = { ...pairDraft, ...patch }, got = readDouble(next).train; setPairDraft(next); if (got) setDouble(got); hide(); };
  const defaults = (to: 'simple' | 'double') => { setLayout(to); setOne(to === 'simple' ? { member: 'sun', rpm: '350' } : { member: 'A', rpm: '0' }); setTwo(to === 'simple' ? { kind: 'speed', member: 'ring', rpm: '-70', lock: 'sun-ring' } : { kind: 'speed', member: 'arm', rpm: '270', lock: 'A-D' }); hide(); };
  const at = useMemo(() => (simple ? layoutOf(t.train) : layoutDouble(double)), [simple, t.train, double]), members = (simple ? MAIN : ['A', 'D', 'arm']) as readonly AnyMember[], others = members.filter((m) => m !== one.member);
  const n1 = readNumber(one.rpm, SPEED, 'speed'), n2 = readNumber(two.rpm, SPEED, 'speed'), ready = n1.value !== null && (two.kind !== 'speed' || n2.value !== null) && (simple ? t.usable : entry.train !== null);
  const conds: Cond<string>[] = ready ? [{ kind: 'speed', member: one.member, rpm: n1.value! }, ...(two.kind === 'speed' ? [{ kind: 'speed', member: two.member, rpm: n2.value! } as const] : two.kind === 'lock' ? [{ kind: 'lock', member: two.lock.split('-')[0]!, with: two.lock.split('-')[1]! } as const] : [])] : [];
  const r = !ready ? null : simple ? solveTrain(t.train, conds as Cond[]) : solveDouble(double, conds as Cond<TwoSunMember>[]), d = r?.status === 'valid' ? r.data : null, rowOne = rowOneOf(simple ? t.train : double);
  const right = d ? { x: rpmOf(d.tableX_rad_s), y: rpmOf(d.tableY_rad_s) } : null, mine = { x: parseNumber(x), y: parseNumber(y) };
  const check = () => { if (mine.x === null || mine.y === null) { setVerdict('Enter a number for x and a number for y.'); return; } const v = checkXY(rowOne, conds, mine.x, mine.y); setVerdict(v.text); if (v.right) setDone(true); };
  const giveUp = () => { if (!right) return; setX(small(right.x, 2)); setY(small(right.y, 2)); setVerdict(`x = ${small(right.x, 2)} and y = ${small(right.y, 2)}. Put them into the conditions and check that both are true.`); setDone(true); };
  const pickOne = (member: string) => { setOne({ ...one, member }); if (two.member === member) setTwo({ ...two, member: one.member }); hide(); };
  const locks: Options<string> = members.flatMap((a, i) => members.slice(i + 1).map((b) => [`${a}-${b}`, `${cap(NAME[a])} and ${NAME[b]}`] as const));
  const open = done && d !== null, notes = r?.diagnostics.filter((n) => !n.code.startsWith('planets-')) ?? [];
  return <>
    <p className="vel-instruction">Give the train two conditions. Then find x and y so that row 3 of the table fits both.</p>
    <Choice name="g06-layout" legend="Train" options={[['simple', 'Sun, planets and ring'], ['double', 'Two suns and a double planet']]} value={layout} onPick={defaults} />
    <Stage key={JSON.stringify([simple ? t.train : double, conds])} at={at} speeds={d ? speedsOf(d) : null} senses={open && d ? signs(speedsOf(d)) : {}} open={open} label={simple ? describe(t.train) : describeDouble(double)} onReset={() => { t.reset(); setPairDraft(doubleDraftOf(DOUBLE)); setDouble(DOUBLE); defaults(layout); }} />
    {simple ? <Previous t={t} /> : entry.train ? null : <p className="g06-previous" role="status" data-testid="g06-previous">{entry.message ? entry.message + ' ' : ''}The picture still shows the previous train.</p>}
    {simple && r ? <Fit notes={r.diagnostics} at={at} /> : null}
    {simple ? null : <SideView at={at} />}
    <div className="g06-options">
      <div><Choice name="g06-one" legend="First condition: the speed of" options={named(members)} value={one.member as AnyMember} onPick={pickOne} />
        <NumberControl label={`Speed of ${the(one.member as AnyMember)}, anticlockwise positive`} unit="rev/min" text={one.rpm} onText={(rpm) => { setOne({ ...one, rpm }); hide(); }} {...SPEED} error={n1.error} testId="g06-one" /></div>
      <div><Choice name="g06-kind" legend="Second condition" options={[['speed', 'A second speed'], ['lock', 'Two members locked together'], ['none', 'No second condition']]} value={two.kind} onPick={(kind: Kind) => { setTwo({ ...two, kind }); hide(); }} />
        {two.kind === 'speed' ? <><Choice name="g06-two" legend="The speed of" options={named(others)} value={two.member as AnyMember} onPick={(member) => { setTwo({ ...two, member }); hide(); }} />
          <NumberControl label={`Speed of ${the(two.member as AnyMember)}, anticlockwise positive`} unit="rev/min" text={two.rpm} onText={(rpm) => { setTwo({ ...two, rpm }); hide(); }} {...SPEED} error={n2.error} testId="g06-two" /></> : null}
        {two.kind === 'lock' ? <Choice name="g06-lock" legend="Lock together" options={locks} value={two.lock} onPick={(lock) => { setTwo({ ...two, lock }); hide(); }} /> : null}</div>
    </div>
    {r && r.status !== 'valid' ? notes.map((n) => <p key={n.code} className="g06-note" role="status" data-testid="g06-state">{n.message}</p>) : null}
    <h3>The table</h3>
    {row ? <>
      <p data-testid="g06-row-one">Row 1, in turns, with the arm held. {rowOneSums(simple ? t.train : double).join('. ')}.</p>
      <StepTable head={headOf(at.kind)} rows={tableRows(rowOne, open ? right : null)} />
      {d ? <><div className="g06-xy"><label>x (rev/min)<input type="text" inputMode="text" autoComplete="off" value={x} onChange={(e) => { setX(e.target.value); setVerdict(''); setDone(false); }} data-testid="g06-x" /></label><label>y (rev/min)<input type="text" inputMode="text" autoComplete="off" value={y} onChange={(e) => { setY(e.target.value); setVerdict(''); setDone(false); }} data-testid="g06-y" /></label>
        <Button tone="primary" onClick={check} data-testid="g06-check">Check x and y</Button><Button onClick={giveUp} data-testid="g06-give">Show x and y</Button></div>
        <p className="gear-note">Each entry of row 3 is its row 1 entry times x, plus y. The arm has 0 in row 1, so y is the speed of the arm. Give x and y to one decimal or better.</p></> : <p>x and y cannot be found from these conditions.</p>}
    </> : <div className="vel-controls"><Button tone="primary" disabled={!ready} onClick={() => setRow(true)} data-testid="g06-row">Show row 1</Button><span className="gear-note">First work it out: hold the arm and give the first gear one turn. How far do the others turn?</span></div>}
    <p className="vel-observation" role="status" data-testid="g06-verdict">{verdict}</p>
    {open && d ? <div data-testid="g06-solved"><p>{classSentence(d)}</p>{notes.filter((n) => n.code !== 'locked-train').map((n) => <p key={n.code} className="g06-note">{n.message}</p>)}{'omegaSun_rad_s' in d ? <p>Check in one line: {oneLine(t.train, d)}.</p> : null}</div> : null}
    {simple ? t.controls : <div className="gear-controls">
      <NumberControl label="Teeth of sun A" text={pairDraft.a} onText={(a) => changeDouble({ a })} {...SUN_TEETH} error={entry.errors.a} testId="g06-a" /><NumberControl label="Teeth of planet B" text={pairDraft.b} onText={(b) => changeDouble({ b })} {...PLANET_TEETH} error={entry.errors.b} testId="g06-b" /><NumberControl label="Teeth of planet C" text={pairDraft.c} onText={(c) => changeDouble({ c })} {...PLANET_TEETH} error={entry.errors.c} testId="g06-c" />
      <p className="gear-note" data-testid="g06-d-note">Teeth of sun D: {double.d}. The other three decide this number, because both suns share one centre.</p></div>}
    <More>{simple ? t.more : null}</More>
  </>;
}

function Torques() {
  const [shown, setShown] = useState(false), [guess, setGuess] = useState<TorqueGuess | null>(null), [rpm, setRpm] = useState('350'), [torque, setTorque] = useState('30');
  const hide = () => { setShown(false); setGuess(null); }, t = useTrain(hide), p = usePair(hide), speed = readNumber(rpm, SPEED, 'speed'), load = readNumber(torque, TORQUE, 'torque'), at = useMemo(() => layoutOf(t.train), [t.train]);
  const cond: Cond[] = speed.value === null ? [] : [{ kind: 'speed', member: p.held, rpm: 0 }, { kind: 'speed', member: p.driven, rpm: speed.value }], motion = solveTrain(t.train, cond), w = motion.status === 'valid' ? speedsOf(motion.data) : null;
  const r = speed.value === null || load.value === null ? null : torquesOf(t.train, p.held, p.driven, speed.value, load.value), d = r?.status === 'valid' ? r.data : null, open = shown && t.usable && d !== null, part = { sun: 'first', ring: 'last', arm: 'arm' } as const;
  const senses: Senses = d ? Object.fromEntries(MAIN.filter((m) => open || m === p.driven).map((m) => [part[m], Math.sign(torqueOf(d, m))])) : {}, ratio = motion.status === 'valid' ? resultOf(motion.data, p.driven, p.output) : null;
  return <>
    <p className="vel-instruction">One member is held and one is driven with a torque. Guess the torque on the third. Then show all three torques.</p>
    {p.controls}
    {ratio && motion.status === 'valid' ? <p data-testid="g06-motion">{holdSentence(motion.data, p.held, p.driven, null)}</p> : null}
    <Choice name="g06-torque-guess" legend={`My guess: the size of the torque on the ${p.output} is`} options={(['larger', 'smaller', 'equal'] as const).map((k) => [k, TORQUE_GUESS[k]] as const)} value={guess} onPick={setGuess} />
    <Stage key={JSON.stringify([t.train, p.held, p.driven])} at={at} speeds={w} senses={senses} open={open} label={describe(t.train)} onReset={() => { t.reset(); p.reset(); hide(); setRpm('350'); setTorque('30'); }}
      before={<Button tone={shown ? 'secondary' : 'primary'} disabled={!t.usable || !d || shown} onClick={() => setShown(true)} data-testid="g06-show">Show the torques</Button>} />
    <p className="gear-note">The curved arrows here show torques, not speeds: the torque that acts on each member from outside.</p>
    <Previous t={t} />
    {t.usable && r ? <Fit notes={r.diagnostics} at={at} /> : null}
    {r && !d && speed.value === 0 ? <p className="g06-note" role="status" data-testid="g06-state">Nothing turns at this speed, so the power balance gives no torque. Enter a speed that is not zero.</p> : null}
    <p className="vel-observation" role="status" data-testid="g06-says">{open && d ? torqueSentence(d, p.driven, guess) : ''}</p>
    {open && d ? <><Table testId="g06-torques" label="Table of torques and powers" head={['Member', 'Torque from outside (N m)', 'Speed (rev/min)', 'Power into the train (W)']} rows={torqueRows(d)} />
      <p>The three torques add up to zero, and so do the three powers. The held member does not turn, so its power is zero.</p></> : null}
    <div className="gear-controls">
      <NumberControl label={`Torque on the ${p.driven}, anticlockwise positive`} unit="N m" text={torque} onText={(v) => { setTorque(v); setShown(false); }} {...TORQUE} error={load.error} testId="g06-torque" />
      <NumberControl label={`Speed of the ${p.driven}, anticlockwise positive`} unit="rev/min" text={rpm} onText={(v) => { setRpm(v); setShown(false); }} {...SPEED} error={speed.error} testId="g06-rpm" />
    </div>
    {t.controls}
    <div className="actions"><Link className="gear-link" to="/lab/G06/solve">Go to the solved problems</Link></div>
    <More>{t.more}<p>This activity is a draft. The torques are those of an ideal train without friction, at steady speed.</p></More>
  </>;
}

export function TryEpicyclic() {
  const [step, setStep] = useState<Step>(1);
  return <section className="try-velocity" data-testid="g06-experiment" aria-label="An epicyclic train" data-step={step}>
    <nav className="g06-steps" aria-label="Activities">{STEPS.map(([n, text]) => <Button key={n} tone={n === step ? 'primary' : 'secondary'} aria-current={n === step ? 'step' : undefined} onClick={() => setStep(n)}>{text}</Button>)}</nav>
    {step === 1 ? <HoldOne /> : step === 2 ? <FillTable /> : <Torques />}
    {step < 3 ? <div className="vel-controls"><Button onClick={() => setStep((step + 1) as Step)} data-testid="g06-next">{step === 1 ? 'Next: fill the table' : 'Next: torques (draft)'}</Button></div> : null}
  </section>;
}
