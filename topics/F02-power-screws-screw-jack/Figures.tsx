// The drawings of the lesson and of the worked examples, the efficiency graph, the hints of the problems and the links to the lab. All
// drawings are original, in the style of the Experiment rig. Every force, angle and efficiency comes from model.ts through view.ts and
// content.ts; nothing here works one out. The sketches of the worked examples are not to scale and name no unknown.
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import type { PlotPoint } from '../../src/shared/charts/LinePlot';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { PROBLEM_FIGURES, items, solved } from './content';
import { Arrow, Badge, Jack, Key, Label, Leader, Ramp, STYLES } from './Rig';
import type { Point } from './Rig';
import {
  CURVE_HEADERS, DEG, JACK_STAGE, LAB_LINKS, SCREW_STAGE, STARTS_CHOICES, angle, curveMarks, curveRows, dataOf, efficiencyCurve, figureTexts, jackScene, percent, rampScene, screwScene,
} from './view';
import type { Case } from './view';

const TEXT = figureTexts();
/** A slope for the drawings that show the forces: steeper than the thread, so that the arrows can be told apart. */
const DRAWN_SLOPE_RAD = 18 * DEG;

/** A drawing on a stage of its own, so that its labels keep their size. */
function Stage({ box: [x, y, w, h], label, children }: { box: readonly [number, number, number, number]; label: string; children: (u: number) => ReactNode }) {
  const { svg, u } = useStageScale(w);
  return <svg ref={svg} viewBox={`${x} ${y} ${w} ${h}`} role="img" aria-label={label}>{children(u)}</svg>;
}
function Fig({ caption, className, children }: { caption: ReactNode; className?: string; children: ReactNode }) {
  return <figure className={className ? 'gear-figure ' + className : 'gear-figure'}>{children}<figcaption>{caption}</figcaption></figure>;
}
const JACK_BOX = [0, 0, JACK_STAGE.width, 456] as const;

// Figure: the screw jack with its parts named.
const screwJack = <Fig caption={`${TEXT.screwJack!.title}. One turn of the thread is filled darker. A picture, not to scale.`} className="f02-jackfig">
  <Stage box={JACK_BOX} label={TEXT.screwJack!.alt}>{(u) => <Jack s={jackScene({ starts: 1, collar: true })} u={u} weight={TEXT.screwJack!.labels![0]!} named={TEXT.screwJack!.labels} />}</Stage>
</Fig>;

// Figure: one, two and three starts of one pitch.
function Screw({ starts, label, marked = false, dims = true }: { starts: number; label: string; marked?: boolean; dims?: boolean }) {
  const s = screwScene(starts), { top, bottom, width, height } = SCREW_STAGE;
  // A margin on the right of the lead and pitch, which Firefox sets wider.
  return <Stage box={[0, 0, dims ? width + 12 : s.x1 + 24, height]} label={label}>{(u) => <>
    <rect x={s.core.x} y={top} width={s.core.width} height={bottom - top} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={1.5 * u} />
    <clipPath id={`f02-screw-${starts}-${marked ? 'm' : 'p'}`}><rect x={0} y={top} width={width} height={bottom - top} /></clipPath>
    <g clipPath={`url(#f02-screw-${starts}-${marked ? 'm' : 'p'})`}>
      {s.bands.map((b) => { const heavy = marked ? b.k === 4 : b.start === 0; return <polygon key={b.k} points={b.points.map((p) => p.join(',')).join(' ')}
        fill={heavy ? 'var(--accent)' : 'var(--surface)'} stroke="var(--moving)" strokeWidth={(heavy ? 2.5 : 1.2) * u} />; })}
    </g>
    {dims ? <>
      {s.numbers.map((n) => <Label key={n.text} x={n.x} y={n.y + 5 * u} u={u} anchor="end">{n.text}</Label>)}
      {[s.pitch, s.lead].map((d) => <g key={d.label}>
        <path d={`M${d.x - 6} ${d.from}H${d.x + 6}M${d.x} ${d.from}V${d.to}M${d.x - 6} ${d.to}H${d.x + 6}`} stroke="var(--text)" strokeWidth={1.5 * u} fill="none" />
        <Label x={d.x + 10} y={(d.from + d.to) / 2 + 5 * u} u={u}>{d.label}</Label>
      </g>)}
    </> : null}
  </>}</Stage>;
}
const threeStarts = <Fig caption={`${TEXT.threeStarts!.title}. The numbers mark the starts; the first start is filled darker.`}>
  <div className="f02-grid" role="group" aria-label={TEXT.threeStarts!.alt}>{STARTS_CHOICES.map((n) => {
    const s = screwScene(n), name = n === 1 ? 'One start' : n === 2 ? 'Two starts' : 'Three starts';
    return <div key={n}><p><strong>{name}</strong></p><Screw starts={n} label={`${name}: ${s.pitch.label}, ${s.lead.label}.`} /></div>;
  })}</div>
</Fig>;

// Figure: one turn laid flat, to true scale.
const oneTurnFlat = <Fig caption={`${TEXT.oneTurnFlat!.title}. The ramp is drawn to its true shape.`}>
  <div className="f02-unroll" role="group" aria-label={TEXT.oneTurnFlat!.alt}>
    <div className="f02-unroll-screw"><Screw starts={1} label="The screw with one turn of its thread filled darker." marked dims={false} /></div>
    <p aria-hidden="true">↓ unrolled</p>
    <Stage box={[0, 200, 640, 225]} label="The ramp of one turn, with its rise, its run, its sloping side and its slope marked.">{(u) => <Ramp s={rampScene({ starts: 1 })} u={u} forces={false} dims="full" />}</Stage>
  </div>
</Fig>;

// Figures: the forces on the unwrapped thread, raising and lowering, with the slope drawn steeper than it is.
function Forces({ operation, text }: { operation: 'raise' | 'lower'; text: 'forcesRaising' | 'forcesLowering' }) {
  const t = TEXT[text]!, [weight, push, normal, friction, note] = t.labels as [string, string, string, string, string];
  return <Fig caption={`${t.title}. ${note.charAt(0).toUpperCase()}${note.slice(1)}; the arrows share one force scale.`}>
    <Stage box={[0, 0, 640, 480]} label={t.alt}>{(u) => <Ramp s={rampScene({ starts: 1, operation }, DRAWN_SLOPE_RAD)} u={u} dims="none" />}</Stage>
    <Key rows={[['W', `weight ${weight}`], ['push', <>level push Fₜ = {push}</>], ['N', `normal force ${normal}`], ['friction', friction]]} />
  </Fig>;
}

// Figure: three ramps beside the friction angle.
const threeRamps = <Fig caption={`${TEXT.threeRamps!.title}. Dashed line: ${TEXT.threeRamps!.labels![0]}.`}>
  <div role="group" aria-label={TEXT.threeRamps!.alt}>{STARTS_CHOICES.map((starts, i) => {
    const d = dataOf({ starts }), says = `Slope ${TEXT.threeRamps!.labels![i + 1]}, lead ${rampScene({ starts }).labels.rise.replace('lead ', '')}.`;
    return <div key={starts} className="f02-ramprow"><p><Badge state={d.jackState} /> {says}</p>
      <Stage box={[60, 185, 520, 130]} label={says}>{(u) => <Ramp s={rampScene({ starts })} u={u} forces={false} dims="none" frictionLine />}</Stage></div>;
  })}</div>
</Fig>;

// Figure: the collar, seen from the side and the ring from above.
const [RC, THREAD_FRICTION, COLLAR_FRICTION, MC] = TEXT.collar!.labels as [string, string, string, string];
const subbed = (name: string): ReactNode => { const [head, rest] = name.split('_'); const [sub, ...tail] = rest!.split(' '); return <>{head}<tspan dy="0.25em" fontSize="75%">{sub}</tspan><tspan dy="-0.19em">{tail.length ? ' ' + tail.join(' ') : ''}</tspan></>; };
const collar = <Fig caption={`${TEXT.collar!.title}. The ring between the load cup and the screw head rubs as the head turns.`}>
  <div role="group" aria-label={TEXT.collar!.alt}>
    <Stage box={[0, 0, 360, 190]} label="Side view: the load cup, the collar ring under it, the screw head and the thread.">{(u) => <>
      <rect x={30} y={12} width={160} height={48} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5 * u} />
      <rect x={45} y={60} width={130} height={12} fill="var(--marker)" stroke="var(--text)" strokeWidth={1.5 * u} />
      <rect x={35} y={72} width={150} height={38} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2 * u} />
      <rect x={72} y={110} width={76} height={74} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={1.5 * u} />
      {[0, 1, 2].map((k) => <polygon key={k} points={`56,${138 + 20 * k} 164,${129 + 20 * k} 164,${119 + 20 * k} 56,${128 + 20 * k}`} fill="var(--surface)" stroke="var(--moving)" strokeWidth={1.5 * u} />)}
      <line x1={175} y1={66} x2={204} y2={66} stroke="var(--muted)" strokeWidth={1.5 * u} />
      <Label x={208} y={71} u={u}>{COLLAR_FRICTION}</Label>
      <line x1={164} y1={145} x2={204} y2={145} stroke="var(--muted)" strokeWidth={1.5 * u} />
      <Label x={208} y={150} u={u}>{THREAD_FRICTION}</Label>
    </>}</Stage>
    <Stage box={[0, 0, 360, 220]} label={`The ring from above, with its friction radius ${RC} and the friction torque ${MC} against the turning.`}>{(u) => <>
      <circle cx={110} cy={115} r={72} fill="var(--marker)" fillOpacity={0.3} stroke="var(--text)" strokeWidth={1.5 * u} />
      <circle cx={110} cy={115} r={42} fill="var(--stage)" stroke="var(--text)" strokeWidth={1.5 * u} />
      <circle cx={110} cy={115} r={57} fill="none" stroke="var(--muted)" strokeWidth={1.5 * u} strokeDasharray={`${5 * u} ${4 * u}`} />
      <Arrow from={[110, 115]} to={[159, 86]} u={u} kind="torque" />
      <Label x={96} y={130} u={u}>{subbed(RC)}</Label>
      {/* Turning goes one way round; the friction torque points the other way. */}
      <path d="M 62 40 A 90 90 0 0 1 158 40" fill="none" stroke="var(--muted)" strokeWidth={2 * u} strokeDasharray={`${4 * u} ${3 * u}`} />
      <Arrow from={[150, 36]} to={[164, 45]} u={u} kind="torque" />
      <Label x={170} y={40} u={u}>turning</Label>
      <path d="M 184 169 A 92 92 0 0 1 128 205" fill="none" stroke="var(--marker)" strokeWidth={3.5 * u} />
      <Arrow from={[138, 203]} to={[118, 207]} u={u} kind="friction" />
      <Label x={352} y={150} u={u} anchor="end">friction torque</Label>
      <Label x={352} y={150 + 19 * u} u={u} anchor="end">{subbed(MC)}</Label>
    </>}</Stage>
  </div>
</Fig>;

/** Thread efficiency against lead angle, with the holding region, the best point, the three cases of the jack and the run shown. */
export function EfficiencyPlot({ run, table = false }: { run: Case; table?: boolean }) {
  const marks = curveMarks(run), cases = STARTS_CHOICES.map((starts) => curveMarks({ starts }).run);
  const all = efficiencyCurve().map((p): PlotPoint => [p.leadDeg, 100 * p.share]);
  const holding: PlotPoint[] = [...all.filter(([x]) => x < marks.holdingUpToDeg), [marks.holdingUpToDeg, 100 * marks.edgeShare]];
  const phi = angle(marks.holdingUpToDeg * DEG);
  return <div className="f02-plot" data-testid="f02-plot">
    <LinePlot summary={TEXT.efficiencyGraph!.alt} height={260}
      x={{ name: 'Lead angle', unit: '°', min: 0, max: 60, step: 10 }} y={{ name: 'Efficiency', unit: '%', min: 0, max: 100, step: 20 }}
      series={[{ name: 'Thread efficiency', points: all, dots: [[marks.best.leadDeg, 100 * marks.best.share], ...cases.map((c): PlotPoint => [c.leadDeg, 100 * c.share])] }]}
      areas={[{ points: holding, level: 0, above: `holds its load (up to ${phi})` }]}
      lines={[{ axis: 'x', at: marks.holdingUpToDeg, label: phi }]}
      cursor={{ x: marks.run.leadDeg, ys: [100 * marks.run.share] }}
      {...(table ? { table: { caption: 'Points of the graph', columns: CURVE_HEADERS, rows: curveRows() } } : {})} />
    <p className="vel-note">Dots: the jack with one, two and three starts ({cases.map((c) => `${percent(c.share)} %`).join(', ')}) and the best point ({percent(marks.best.share)} % at {angle(marks.best.leadDeg * DEG)}). Larger dot: the case shown. On the edge of holding: {percent(marks.edgeShare)} %.</p>
  </div>;
}

// The worked examples: the case as a sketch, with what is unknown left unmarked.

/** A ramp with a drawn slope, not the slope of the thread. */
function Sketch({ slopeDeg, rise, base, label, friction = false }: { slopeDeg: number; rise: string; base: string; label: string; friction?: boolean }) {
  const foot: Point = [20, 132], end: Point = [290, 132], topY = foot[1] - 270 * Math.tan(slopeDeg * DEG);
  return <Stage box={[0, 0, 360, 165]} label={label}>{(u) => <>
    <path d={`M${foot[0]} ${foot[1]}L${end[0]} ${end[1]}L${end[0]} ${topY}Z`} fill="var(--soft)" stroke="var(--ground)" strokeWidth={2.5 * u} />
    <path d={`M${foot[0] + 70} ${foot[1]}A70 70 0 0 0 ${foot[0] + 70 * Math.cos(slopeDeg * DEG)} ${foot[1] - 70 * Math.sin(slopeDeg * DEG)}`} fill="none" stroke="var(--muted)" strokeWidth={1.5 * u} />
    {friction ? <line x1={foot[0]} y1={foot[1]} x2={end[0]} y2={foot[1] - 270 * Math.tan(24 * DEG)} stroke={STYLES.torque.colour} strokeWidth={2 * u} strokeDasharray={`${7 * u} ${5 * u}`} /> : null}
    <Label x={end[0] + 8} y={(end[1] + topY) / 2 + 5 * u} u={u}>{rise}</Label>
    <Label x={(foot[0] + end[0]) / 2 + 20} y={foot[1] + 19 * u} u={u} anchor="middle">{base}</Label>
    <Label x={foot[0]} y={foot[1] + 19 * u} u={u}>λ</Label>
  </>}</Stage>;
}
function CaseFig({ id, problemId, caption, children }: { id: 'p001' | 'p002' | 'p003'; problemId: string; caption: string; children: ReactNode }) {
  const link = LAB_LINKS.find((l) => l.problemId === problemId)!;
  return <>
    <Fig caption={`${PROBLEM_FIGURES[id]!.title}. ${caption} Not to scale.`}><div role="group" aria-label={PROBLEM_FIGURES[id]!.alt}>{children}</div></Fig>
    <Link className="gear-link" to={link.to} state={{ problemId }}>{link.label}</Link>
  </>;
}
function First() {
  const [load, lead, run, , thread] = PROBLEM_FIGURES.p001!.labels as [string, string, string, string, string];
  return <CaseFig id="p001" problemId="F02-P001" caption={`Thread: ${thread}.`}>
    <div className="f02-jackfig"><Stage box={JACK_BOX} label="The screw jack with its load, side view.">{(u) => <Jack s={jackScene({ starts: 1 })} u={u} weight={load} />}</Stage></div>
    <Sketch slopeDeg={14} rise={lead} base={run} label="One turn of the thread unrolled into a ramp: its rise is the lead, its run is π times the mean diameter, and its slope is λ." />
  </CaseFig>;
}
function Second() {
  const [collarText, handle, push, one, three] = PROBLEM_FIGURES.p002!.labels as [string, string, string, string, string];
  return <CaseFig id="p002" problemId="F02-P002" caption={`Marked: the ${collarText}.`}>
    <div className="f02-jackfig"><Stage box={JACK_BOX} label={`The jack with its collar and a ${handle} handle with a push ${push} at its end.`}>{(u) => {
      const s = jackScene({ starts: 1, collar: true }), [hx, hy] = s.handle.to;
      return <>
        <Jack s={s} u={u} weight="load" />
        {/* The push stands above the end of the handle and the handle's length below it, clear of the thread. */}
        <Arrow from={[hx + 8, hy - 48]} to={[hx + 1, hy - 7]} u={u} kind="push" />
        <Label x={354} y={hy - 52} u={u} anchor="end">{push}</Label>
        <Leader from={[hx - 6, hy + 4]} to={[hx - 2, hy + 24]} u={u} />
        <Label x={354} y={hy + 24 + 14 * u} u={u} anchor="end">{handle}</Label>
        <line x1={s.collar.x} y1={s.collar.y + 3} x2={44} y2={188} stroke="var(--muted)" strokeWidth={1.5 * u} />
        <Label x={6} y={184} u={u}>collar</Label>
      </>;
    }}</Stage></div>
    <p>{one}</p><Sketch slopeDeg={7} rise="lead" base="π × mean diameter" label={`A gentle ramp: the thread with ${one}.`} />
    <p>{three}</p><Sketch slopeDeg={20} rise="lead" base="π × mean diameter" label={`A steeper ramp on the same base: the thread with ${three}.`} />
  </CaseFig>;
}
function Third() {
  const [run, rise, , friction, part] = PROBLEM_FIGURES.p003!.labels as [string, string, string, string, string];
  return <CaseFig id="p003" problemId="F02-P003" caption={`Dashed line: ${friction}. Also ${part}.`}>
    <Sketch slopeDeg={14} rise={rise} base={run} friction label="Sketch of the ramp and the dashed line." />
  </CaseFig>;
}

/** Two hints, each opened by the learner, the second only worth reading after the first. */
function Hints({ lines }: { lines: readonly [string, string] }) {
  return <div className="f02-hints">{lines.map((line, i) => <details key={line} data-testid="f02-hint"><summary>{i ? 'Second hint' : 'Hint'}</summary><p>{line}</p></details>)}</div>;
}

export const figures: Readonly<Record<string, ReactNode>> = {
  screwJack,
  threeStarts,
  oneTurnFlat,
  forcesRaising: <Forces operation="raise" text="forcesRaising" />,
  forcesLowering: <Forces operation="lower" text="forcesLowering" />,
  threeRamps,
  collar,
  efficiencyGraph: <div className="f02-figplot"><p className="vel-note">{TEXT.efficiencyGraph!.title}, for the jack&rsquo;s coefficient of friction.</p><EfficiencyPlot run={{ starts: 1 }} table /></div>,
  p001: <First />,
  p002: <Second />,
  p003: <Third />,
  ...Object.fromEntries([...solved, ...items].flatMap((p) => (p.hints ? [['hints-' + p.id, <Hints key={p.id} lines={p.hints} />]] : []))),
};
