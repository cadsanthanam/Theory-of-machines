// The figures of F04's written pages, and the hint boxes of its practice problems and questions. The words of every figure come from
// view.ts (figureTexts); this file places them on a drawing. The two-rotor, cone and ring drawings are schematic: their labels carry
// the given data, and nothing on a problem's drawing is an answer.
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { items, solved } from './content';
import type { F04Problem } from './content';
import { Hints } from './Hints';
import { Arrow, ConeView, EnergyBar, Label, Ring, SpeedPlot } from './Rig';
import { DEG, LAB_LINKS, RIG, coneScene, dataOf, figureTexts, pressureCurve, sizedLoad, slipSeries } from './view';

const TEXT = figureTexts();
const ENGINE = 'var(--moving)', GEARBOX = 'var(--output)', FRAME = 'var(--text)', GROUND = 'var(--ground)';

function Fig({ k, children }: { k: string; children: ReactNode }) {
  return <figure className="gear-figure f04-figure" data-figure={k}>{children}<figcaption>{TEXT[k]!.title}.</figcaption></figure>;
}
function Svg({ k, width, height, children }: { k: string; width: number; height: number; children: (u: number) => ReactNode }) {
  const { svg, u } = useStageScale(width);
  return <svg ref={svg} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={TEXT[k]!.alt}>{children(u)}</svg>;
}
const Axis = ({ y, width, u }: { y: number; width: number; u: number }) => <line x1={10} x2={width - 10} y1={y} y2={y} stroke={GROUND} strokeWidth={u} strokeDasharray={`${9 * u} ${3 * u} ${2 * u} ${3 * u}`} />;
const Leader = ({ from, to, u }: { from: readonly [number, number]; to: readonly [number, number]; u: number }) => <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={GROUND} strokeWidth={u} />;

/** Flywheel, friction plate and pressure plate side by side, drawn wide so that each can be named. */
function Discs({ u, x, y, width = 60, outer = 70, inner = 40 }: { u: number; x: number; y: number; width?: number; outer?: number; inner?: number }) {
  const sides = ['engine', 'gearbox', 'engine'] as const;
  return <g>
    {([1, -1] as const).map((s) => <line key={s} x1={x} x2={x + 3 * width} y1={y - s * (outer + 10)} y2={y - s * (outer + 10)} stroke={ENGINE} strokeWidth={3 * u} />)}
    {sides.map((side, i) => <g key={i}>{([1, -1] as const).map((s) => <g key={s}>
      <Ring x={x + i * width} y={s === 1 ? y - outer : y + inner} width={width} height={outer - inner} side={side} u={u} />
      {side === 'engine' ? <line x1={x + (i + 0.5) * width} x2={x + (i + 0.5) * width} y1={y - s * outer} y2={y - s * (outer + 10)} stroke={ENGINE} strokeWidth={3 * u} />
        : <line x1={x + (i + 0.5) * width} x2={x + (i + 0.5) * width} y1={y - s * inner} y2={y} stroke={GEARBOX} strokeWidth={3 * u} />}
    </g>)}</g>)}
  </g>;
}
function Springs({ u, x, y, length, radius }: { u: number; x: number; y: number; length: number; radius: number }) {
  return <>{([1, -1] as const).map((s) => <polyline key={s} fill="none" stroke={FRAME} strokeWidth={1.5 * u}
    points={Array.from({ length: 7 }, (_, i) => `${x + (length * i) / 6},${y - s * radius + (i === 0 || i === 6 ? 0 : i % 2 ? -8 : 8)}`).join(' ')} />)}</>;
}

/** The clutch in section with every part named. */
function Section() {
  const [flywheel, friction, pressure, spring, bearing, shaft, engine, gearbox, force] = TEXT['section']!.labels!;
  return <Fig k="section"><Svg k="section" width={440} height={260}>{(u) => <>
    <Axis y={110} width={440} u={u} />
    <Discs u={u} x={70} y={110} width={50} />
    <Springs u={u} x={220} y={110} length={40} radius={55} />
    <line x1={145} x2={400} y1={110} y2={110} stroke={GEARBOX} strokeWidth={7 * u} />
    <rect x={292} y={96} width={16} height={28} fill="var(--surface)" stroke={FRAME} strokeWidth={1.5 * u} />
    <Arrow from={[335, 82]} to={[264, 82]} u={u} colour={FRAME} width={3} />
    <Label u={u} at={[272, 70]} anchor="start">{force}</Label>
    <Label u={u} at={[8, 20]} anchor="start">{engine}</Label><Label u={u} at={[432, 20]} anchor="end">{gearbox}</Label>
    <Leader u={u} from={[95, 188]} to={[95, 160]} /><Label u={u} at={[88, 204]}>{flywheel}</Label>
    <Leader u={u} from={[145, 222]} to={[145, 165]} /><Label u={u} at={[145, 238]}>{friction}</Label>
    <Leader u={u} from={[195, 188]} to={[195, 160]} /><Label u={u} at={[210, 204]}>{pressure}</Label>
    <Leader u={u} from={[255, 36]} to={[240, 52]} /><Label u={u} at={[262, 34]} anchor="start">{spring}</Label>
    <Leader u={u} from={[300, 222]} to={[300, 124]} /><Label u={u} at={[310, 238]}>{bearing}</Label>
    <Leader u={u} from={[380, 168]} to={[370, 114]} /><Label u={u} at={[364, 184]}>{shaft}</Label>
  </>}</Svg></Fig>;
}

/** The three discs with the two places where neighbours touch numbered; optionally the forces, or the radii of a problem. */
function Stack({ k }: { k: 'stack' | 'sameForce' | 'p001' }) {
  const labels = TEXT[k]!.labels!;
  return <Svg k={k} width={360} height={236}>{(u) => <>
    <Axis y={110} width={360} u={u} />
    <Discs u={u} x={80} y={110} />
    <Springs u={u} x={260} y={110} length={30} radius={55} />
    {k === 'p001' ? <>
      <Label u={u} at={[110, 206]}>{labels[0]}</Label><Label u={u} at={[170, 226]}>{labels[1]}</Label><Label u={u} at={[232, 206]}>{labels[2]}</Label>
      <Leader u={u} from={[80, 70]} to={[66, 70]} /><Label u={u} at={[63, 74]} anchor="end">{labels[4]}</Label>
      <Leader u={u} from={[80, 40]} to={[66, 40]} /><Label u={u} at={[63, 44]} anchor="end">{labels[5]}</Label>
      <Arrow from={[345, 110]} to={[292, 110]} u={u} colour={FRAME} width={3} /><Label u={u} at={[322, 100]}>{labels[3]}</Label>
    </> : <>
      <Label u={u} at={[140, 18]}>1</Label><Label u={u} at={[200, 18]}>2</Label>
    </>}
    {k === 'stack' ? <>
      <Label u={u} at={[110, 206]}>{labels[0]}</Label><Label u={u} at={[170, 226]}>{labels[1]}</Label><Label u={u} at={[232, 206]}>{labels[2]}</Label>
      <Label u={u} at={[8, 18]} anchor="start">{labels[3]}</Label><Label u={u} at={[352, 18]} anchor="end">{labels[4]}</Label>
    </> : null}
    {k === 'sameForce' ? <>
      <Arrow from={[345, 110]} to={[292, 110]} u={u} colour={FRAME} width={3} /><Label u={u} at={[308, 98]}>{labels[0]}</Label>
      {[140, 200].map((x) => <g key={x}><Arrow from={[x + 24, 55]} to={[x - 24, 55]} u={u} /><Label u={u} at={[x < 170 ? x - 7 : x + 7, 88]}>{labels[1]}</Label></g>)}
    </> : null}
  </>}</Svg>;
}

const ring = (cx: number, cy: number, inner: number, outer: number) =>
  `M${cx - outer} ${cy}a${outer} ${outer} 0 1 0 ${2 * outer} 0a${outer} ${outer} 0 1 0 ${-2 * outer} 0ZM${cx - inner} ${cy}a${inner} ${inner} 0 1 0 ${2 * inner} 0a${inner} ${inner} 0 1 0 ${-2 * inner} 0Z`;

/** The rubbing face seen along the shaft with its two friction radii. */
function Radii() {
  const [wear, even, inner, outer] = TEXT['frictionRadii']!.labels!;
  const d = dataOf(), s = 1150, r = (m: number) => m * s, cx = 180, cy = 165;
  const uw = r(d.frictionRadiusM.uniformWear), up = r(d.frictionRadiusM.uniformPressure), ri = r(RIG.innerRadiusM), ro = r(RIG.outerRadiusM);
  return <Fig k="frictionRadii"><Svg k="frictionRadii" width={360} height={330}>{(u) => <>
    <path d={ring(cx, cy, ri, ro)} fill="var(--accent-soft)" fillRule="evenodd" stroke={FRAME} strokeWidth={1.5 * u} />
    <circle cx={cx} cy={cy} r={uw} fill="none" stroke={FRAME} strokeWidth={1.2 * u} />
    <circle cx={cx} cy={cy} r={up} fill="none" stroke="var(--coupler)" strokeWidth={1.8 * u} strokeDasharray={`${6 * u} ${4 * u}`} />
    <Leader u={u} from={[cx, 18]} to={[cx, cy - uw]} /><Label u={u} at={[cx, 16]}>{wear}</Label>
    <Leader u={u} from={[cx, 314]} to={[cx, cy + up]} /><Label u={u} at={[cx, 326]}>{even}</Label>
    <Arrow from={[cx, cy]} to={[cx + ri, cy]} u={u} colour={FRAME} width={1.5} /><Label u={u} at={[cx + ri / 2, cy - 7]}>{inner}</Label>
    <Arrow from={[cx, cy]} to={[cx - ro * 0.866, cy + ro * 0.5]} u={u} colour={FRAME} width={1.5} /><Label u={u} at={[cx - 30, cy + 44]}>{outer}</Label>
  </>}</Svg></Fig>;
}

/** Torque asked and torque possible as two bars from the same zero. */
function Asked() {
  const [asked, can, badge] = TEXT['askedCarried']!.labels!;
  const d = dataOf(), k = 1.2, a = RIG.demandedTorqueNm * k, c = d.capacityNm.uniformWear * k;
  return <Fig k="askedCarried"><Svg k="askedCarried" width={360} height={132}>{(u) => <>
    <Label u={u} at={[20, 20]} anchor="start">{asked}</Label>
    <rect x={20} y={28} width={a} height={24} fill="var(--accent-soft)" stroke={ENGINE} strokeWidth={1.5 * u} />
    <Label u={u} at={[20, 82]} anchor="start">{can}</Label>
    <rect x={20} y={90} width={c} height={24} fill="var(--surface)" stroke={GEARBOX} strokeWidth={1.5 * u} />
    <line x1={20 + c} x2={20 + c} y1={24} y2={118} stroke={FRAME} strokeWidth={1.5 * u} strokeDasharray={`${5 * u} ${3 * u}`} />
    <line x1={20} x2={20} y1={24} y2={118} stroke={FRAME} strokeWidth={1.5 * u} />
    <Label u={u} at={[340, 107]} anchor="end" size={14}>{badge}</Label>
  </>}</Svg></Fig>;
}

/** The ring beside the pressure along its radius, run in, with the push at the allowed limit. */
function Pressure() {
  const [inner, outer, radius, pressure, allowed] = TEXT['pressureFace']!.labels!;
  const points = pressureCurve(RIG.innerRadiusM, RIG.outerRadiusM, sizedLoad()).map((q) => [q.radiusMm, q.pressureMPa] as const);
  return <Fig k="pressureFace"><div className="f04-pair">
    <Svg k="pressureFace" width={240} height={230}>{(u) => <>
      <path d={ring(120, 115, 64, 96)} fill="var(--accent-soft)" fillRule="evenodd" stroke={FRAME} strokeWidth={1.5 * u} />
      <Arrow from={[120, 115]} to={[184, 115]} u={u} colour={FRAME} width={1.5} /><Label u={u} at={[150, 108]}>{inner}</Label>
      <Arrow from={[120, 115]} to={[52, 183]} u={u} colour={FRAME} width={1.5} /><Label u={u} at={[120, 162]}>{outer}</Label>
    </>}</Svg>
    <LinePlot summary={TEXT['pressureFace']!.alt} x={{ name: radius!, unit: 'mm', min: 80, max: 120, step: 10 }} y={{ name: pressure!, unit: 'MPa', min: 0, max: 0.12, step: 0.02 }}
      series={[{ name: pressure!, points }]} lines={[{ axis: 'y', at: 0.1, label: allowed! }]} height={230} testId="f04-pressure" />
  </div></Fig>;
}

/** The cone and the same ring made flat, to one force scale. */
function ConeAndFlat() {
  return <Fig k="coneAndFlat"><div className="f04-pair">
    <ConeView halfAngleDeg={12.5} scene={coneScene(12.5 * DEG)} values={false} text={TEXT['coneAndFlat']!.alt} />
    <ConeView halfAngleDeg={90} scene={coneScene(90 * DEG, { clutch: 'cone' })} values={false} text="The same ring made flat: the faces are at right angles to the shaft and are pressed by the force W alone." />
  </div></Fig>;
}

function SpeedsMeet() {
  return <Fig k="speedsMeet"><SpeedPlot driving="free" testId="f04-fig-speeds" /><EnergyBar driving="free" timeS={slipSeries('free', 1).endS} /></Fig>;
}

/** The face of the sizing problem: the ratio is given, the radii are not. */
function P002() {
  const [ri, ro, most] = TEXT['p002']!.labels!;
  return <Fig k="p002"><Svg k="p002" width={300} height={270}>{(u) => <>
    <path d={ring(150, 130, 60, 90)} fill="var(--accent-soft)" fillRule="evenodd" stroke={FRAME} strokeWidth={1.5 * u} />
    <Arrow from={[150, 130]} to={[210, 130]} u={u} colour={FRAME} width={1.5} /><Label u={u} at={[178, 122]}>{ri}</Label>
    <Arrow from={[150, 130]} to={[86, 66]} u={u} colour={FRAME} width={1.5} /><Label u={u} at={[52, 36]}>{ro}</Label>
    <Leader u={u} from={[150, 232]} to={[150, 190]} /><Label u={u} at={[150, 250]}>{most}</Label>
  </>}</Svg></Fig>;
}

function P003() {
  const [engine, gearbox, carries] = TEXT['p003']!.labels!;
  return <Svg k="p003" width={360} height={200}>{(u) => <>
    <Axis y={90} width={360} u={u} />
    <line x1={110} x2={160} y1={90} y2={90} stroke={ENGINE} strokeWidth={7 * u} />
    <line x1={196} x2={250} y1={90} y2={90} stroke={GEARBOX} strokeWidth={7 * u} />
    <Ring x={45} y={40} width={65} height={100} side="engine" u={u} />
    <Ring x={250} y={20} width={65} height={140} side="gearbox" u={u} />
    <rect x={160} y={52} width={16} height={76} fill="var(--accent-soft)" stroke={ENGINE} strokeWidth={1.5 * u} />
    <rect x={180} y={52} width={16} height={76} fill="var(--surface)" stroke={GEARBOX} strokeWidth={1.5 * u} />
    <path d="M28 62A30 30 0 0 0 28 118" fill="none" stroke={ENGINE} strokeWidth={2.5 * u} />
    <Arrow from={[20, 62]} to={[34, 62]} u={u} colour={ENGINE} />
    <Label u={u} at={[178, 40]}>{carries}</Label>
    <Label u={u} at={[78, 184]}>{engine}</Label><Label u={u} at={[282, 184]}>{gearbox}</Label>
  </>}</Svg>;
}

/** The small cone of the worked problem: a schematic section with its given sizes, and the normal force left to find. */
function P007() {
  const [inner, outer, angle, load, normal] = TEXT['p007']!.labels!;
  return <Fig k="p007"><Svg k="p007" width={320} height={290}>{(u) => <>
    <Axis y={160} width={320} u={u} />
    <polygon points="110,60 193,82 193,238 110,260" fill="var(--accent-soft)" stroke="none" />
    <line x1={110} y1={60} x2={193} y2={82} stroke={ENGINE} strokeWidth={6 * u} />
    <line x1={110} y1={260} x2={193} y2={238} stroke={ENGINE} strokeWidth={6 * u} />
    <line x1={110} x2={200} y1={260} y2={260} stroke={GROUND} strokeWidth={u} strokeDasharray={`${4 * u} ${3 * u}`} />
    <path d="M160 260A50 50 0 0 0 158.3 247.1" fill="none" stroke={FRAME} strokeWidth={1.5 * u} />
    <Label u={u} at={[206, 258]} anchor="start">{angle}</Label>
    <Arrow from={[40, 160]} to={[110, 160]} u={u} colour={FRAME} width={3} /><Label u={u} at={[68, 150]}>{load}</Label>
    <Arrow from={[165, 23]} to={[152, 71]} u={u} dash={`${5 * u} ${3 * u}`} /><Label u={u} at={[176, 30]} anchor="start">{normal}</Label>
    <Label u={u} at={[102, 62]} anchor="end">{outer}</Label><Label u={u} at={[202, 90]} anchor="start">{inner}</Label>
  </>}</Svg></Fig>;
}

/** The link from a worked problem to the Experiment at the same case. */
function LabLink({ problem }: { problem: string }) {
  const link = LAB_LINKS.find((l) => l.problemId === problem)!;
  return <p className="f04-lab-link"><Link className="gear-link" to={link.to} state={{ activity: link.activity }}>{link.label}</Link>{link.note ? <span> {link.note}</span> : null}</p>;
}

const hinted = [...solved, ...items].filter((p) => p.hints);
export const figures: Readonly<Record<string, ReactNode>> = {
  section: <Section />,
  stack: <Fig k="stack"><Stack k="stack" /></Fig>,
  sameForce: <Fig k="sameForce"><Stack k="sameForce" /></Fig>,
  frictionRadii: <Radii />,
  askedCarried: <Asked />,
  pressureFace: <Pressure />,
  coneAndFlat: <ConeAndFlat />,
  speedsMeet: <SpeedsMeet />,
  p001: <><Fig k="p001"><Stack k="p001" /></Fig><LabLink problem="F04-P001" /></>,
  p002: <P002 />,
  p003: <><Fig k="p003"><P003 /></Fig><LabLink problem="F04-P003" /></>,
  p007: <P007 />,
  ...Object.fromEntries(hinted.map((p) => [`hints-${p.id}`, <Hints key={p.id} lines={p.hints!} />])),
};

/** A card for the shared pages: the two hints go one at a time into the figure's place, in place of the one shared hint. */
function card(p: F04Problem): F04Problem {
  if (!p.hints) return p;
  const { hint: _, ...rest } = p;
  void _;
  return { ...rest, figure: `hints-${p.id}` };
}
export const solveCards: readonly F04Problem[] = solved.map(card);
export const assessmentCards: readonly F04Problem[] = items.map(card);
