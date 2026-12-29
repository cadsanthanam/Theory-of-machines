// The drawings of the written pages of D05 (figure briefs of the manuscript) and the hints of its problems. All drawings are original. The plots
// and every number in them come from model.ts through view.ts; the little engines of the stroke strip and the motor are pictures of an idea.
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { HINTS, items, solved } from './content';
import { Hints } from './Hints';
import { FIGURES, lesson } from './lesson';
import { EnergyPlot, StrokeBars, StrokeStrip, TorquePlot } from './Plots';
import { CRANK_SHAPE, LAB_CASES, PRESET_WORKS, fig4, params, runOf, whole } from './view';

const words = (k: string) => FIGURES[k]!.text;
function Fig({ k, children }: { k: string; children: ReactNode }) {
  return <figure className="gear-figure" data-figure={k}>{children}<figcaption>{FIGURES[k]!.title}.{FIGURES[k]!.note ? <> {FIGURES[k]!.note}</> : null}</figcaption></figure>;
}
const preset = runOf(params()), crank = runOf(params(PRESET_WORKS, 1500, CRANK_SHAPE)), motored = runOf(params([-30, -220, 280, -50]));

/** A straight arrow with a filled head, along y. */
function Arrow({ x, from, to, u, colour, dash }: { x: number; from: number; to: number; u: number; colour: string; dash?: boolean }) {
  const way = to > from ? 1 : -1, head = 10 * u;
  return <g>
    <line x1={x} y1={from} x2={x} y2={to - way * head} stroke={colour} strokeWidth={3 * u} {...(dash ? { strokeDasharray: `${6 * u} ${4 * u}` } : {})} />
    <polygon points={`${x},${to} ${x - 5 * u},${to - way * head} ${x + 5 * u},${to - way * head}`} fill={colour} />
  </g>;
}
const STROKES = [
  { name: 'Suction', angle: '0°', atTop: true, piston: 1, gas: -1, sign: 'work on the crank: −' },
  { name: 'Compression', angle: '180°', atTop: false, piston: -1, gas: 1, sign: 'work on the crank: −' },
  { name: 'Expansion', angle: '360°', atTop: true, piston: 1, gas: 1, sign: 'work on the crank: +' },
  { name: 'Exhaust', angle: '540°', atTop: false, piston: -1, gas: 1, sign: 'work on the crank: −' },
] as const;
/** An upright engine at the start of a stroke: the shaft below, the piston above. Positive piston and gas directions are toward the shaft. */
function Engine({ name, angle, atTop, piston, gas }: (typeof STROKES)[number]) {
  const { svg, u } = useStageScale(160);
  const crankY = 192, crankR = 26, pinY = crankY + (atTop ? -crankR : crankR), pistonY = atTop ? 68 : 120;
  return <svg ref={svg} viewBox="0 0 160 240" role="img" aria-label={`${name} at its start, ${angle}: the piston at the ${atTop ? 'top' : 'bottom'} of the cylinder, moving ${piston > 0 ? 'toward' : 'away from'} the shaft, the gas pushing ${gas > 0 ? 'toward' : 'away from'} the shaft.`}>
    {[38, 122].map((x) => <line key={x} x1={x} x2={x} y1={40} y2={158} stroke="var(--ground)" strokeWidth={4 * u} />)}
    <line x1={36} x2={124} y1={40} y2={40} stroke="var(--ground)" strokeWidth={4 * u} />
    <rect x={42} y={pistonY} width={76} height={34} rx={4} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2 * u} />
    <circle cx={80} cy={crankY} r={crankR} fill="none" stroke="var(--muted)" strokeWidth={u} strokeDasharray={`${3 * u} ${4 * u}`} />
    <line x1={80} y1={crankY} x2={80} y2={pinY} stroke="var(--moving)" strokeWidth={5 * u} strokeLinecap="round" />
    <line x1={80} y1={pinY} x2={80} y2={pistonY + 34} stroke="var(--ground)" strokeWidth={3 * u} strokeLinecap="round" />
    <circle cx={80} cy={crankY} r={4 * u} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5 * u} />
    <Arrow x={20} from={piston > 0 ? 70 : 150} to={piston > 0 ? 150 : 70} u={u} colour="var(--moving)" />
    <Arrow x={140} from={gas > 0 ? 70 : 150} to={gas > 0 ? 150 : 70} u={u} colour="var(--output)" dash />
    <text x={20} y={28} fontSize={13 * u} textAnchor="start" fill="var(--text)">piston</text>
    <text x={140} y={28} fontSize={13 * u} textAnchor="end" fill="var(--text)">gas</text>
  </svg>;
}
const StrokesFigure = () => <Fig k="strokes">
  <p className="d05-note">Arrows: the piston’s movement (solid) and the gas force on it (dashed). The shaft is below.</p>
  <div className="d05-four">{STROKES.map((s) => <div key={s.name}><p><strong>{s.name}, from {s.angle}</strong></p><Engine {...s} /><p>{s.sign}</p></div>)}</div>
</Fig>;

const ShapeFigure = () => <Fig k="shape">
  <TorquePlot traces={[{ name: 'Triangle shape (idealised)', run: preset }, { name: `Crank shape, ${fig4(crank.strokePeakTorquesNm[2]!)} N·m peak`, run: crank }]} shade={false} peaks summary={words('shape')} />
  <StrokeStrip />
</Fig>;
const BarsFigure = () => <Fig k="bars">
  <StrokeBars run={preset} />
  <TorquePlot traces={[{ name: 'Torque', run: preset }]} summary={words('bars')} />
  <StrokeStrip />
</Fig>;
const EnergyFigure = () => <Fig k="energy">
  <TorquePlot traces={[{ name: 'Torque', run: preset }]} summary={FIGURES['energy']!.torqueText!} height={220} />
  <EnergyPlot traces={[{ name: 'Stored energy', run: preset }]} />
  <StrokeStrip />
</Fig>;

/** The electric motor that turns the engine, with the power flowing in. */
function Motor() {
  const { svg, u } = useStageScale(340), watts = whole(-motored.powerW);
  return <svg ref={svg} viewBox="0 0 340 130" role="img" aria-label={words('motor')}>
    <rect x={10} y={40} width={110} height={70} rx={6} fill="var(--surface)" stroke="var(--ground)" strokeWidth={2 * u} />
    <rect x={220} y={40} width={110} height={70} rx={6} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2 * u} />
    <line x1={120} x2={220} y1={75} y2={75} stroke="var(--ground)" strokeWidth={7 * u} />
    <line x1={130} x2={198} y1={42} y2={42} stroke="var(--output)" strokeWidth={3 * u} />
    <polygon points={`${210},42 ${198},${42 - 6 * u} ${198},${42 + 6 * u}`} fill="var(--output)" />
    <text x={65} y={80} fontSize={13 * u} textAnchor="middle" fill="var(--text)">motor</text>
    <text x={275} y={80} fontSize={13 * u} textAnchor="middle" fill="var(--text)">engine</text>
    <text x={170} y={26} fontSize={13 * u} textAnchor="middle" fill="var(--text)">{watts} W</text>
  </svg>;
}
const MotoredFigure = () => <Fig k="motored">
  <TorquePlot traces={[{ name: 'Torque', run: motored }]} summary={words('motored')} />
  <StrokeStrip />
  <Motor />
</Fig>;

/** The way from a worked example to its engine in the Experiment. */
const inLab = (id: string) => <p className="d05-try-link"><Link className="gear-link" to={`/lab/D05/experiment?case=${id}`} data-testid={'d05-open-' + id}>See this engine in the Experiment</Link></p>;

/** The figures by the keys of lesson.ts and content.ts. A practice problem or a question shows its hints in the figure place; a worked example its link. */
export const figures: Readonly<Record<string, ReactNode>> = {
  [lesson.overview.figure]: <StrokesFigure />, shape: <ShapeFigure />, bars: <BarsFigure />, energy: <EnergyFigure />, motored: <MotoredFigure />,
  ...Object.fromEntries(Object.keys(LAB_CASES).map((id) => ['lab-D05-' + id, inLab(id)])),
  ...Object.fromEntries([...solved.filter((p) => p.kind === 'practice'), ...items].map((p) => [p.figure!, <Hints key={p.id} lines={HINTS[p.id]!} />])),
};
