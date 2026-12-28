// The drawings of the written pages of D12 (figure briefs of the manuscript) and the hints of its problems. All drawings are original; every
// direction in them is a vector of model.ts.
import type { ReactNode } from 'react';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { HINTS, items, numbers, solved } from './content';
import { Hints } from './Hints';
import { FIGURES, lesson } from './lesson';
import { Arrow, Label, ShipView, StandView, Through } from './Rig';
import { shipRun, wheelAt, wheelRunOf } from './view';

const words = (k: string) => FIGURES[k]!.text;
function Fig({ k, children }: { k: string; children: ReactNode }) {
  return <figure className="gear-figure" data-figure={k}>{children}<figcaption>{FIGURES[k]!.title}.{FIGURES[k]!.note ? <> {FIGURES[k]!.note}</> : null}</figcaption></figure>;
}
const Pair = ({ children }: { children: ReactNode }) => <div className="d12-pair">{children}</div>;

const SetupFigure = () => <Fig k="setup"><Pair>
  <ShipView view="above" run={shipRun('port')} text={words('setup')} vectors={false} reactive={false} />
  <ShipView view="side" run={shipRun('port')} text={words('setup')} vectors={false} reactive={false} />
</Pair></Fig>;

/** A rotor on its axle with the way it turns and the arrow that stands for it. */
function Rotor({ forward }: { forward: boolean }) {
  const { svg, u } = useStageScale(240);
  return <svg ref={svg} viewBox="0 0 240 150" role="img" aria-label={`A rotor turning ${forward ? 'clockwise' : 'anticlockwise'} seen from the stern: its arrow points ${forward ? 'forward, along plus x' : 'backward, along minus x'}.`}>
    <line x1={30} x2={210} y1={70} y2={70} stroke="var(--ground)" strokeWidth={5 * u} />
    <ellipse cx={120} cy={70} rx={18} ry={44} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2 * u} />
    <path d={forward ? 'M104 36C84 46 84 94 104 104' : 'M104 104C84 94 84 46 104 36'} fill="none" stroke="var(--output)" strokeWidth={3 * u} />
    <Arrow from={forward ? [96, 98] : [96, 42]} to={forward ? [108, 106] : [108, 34]} u={u} colour="var(--output)" />
    <Arrow from={[120, 70]} to={[forward ? 204 : 36, 70]} u={u} colour="var(--moving)" />
    <Label u={u} at={[forward ? 190 : 50, 58]}>{forward ? '+x' : '−x'}</Label>
    <Label u={u} at={[120, 132]}>{forward ? 'clockwise from the stern' : 'anticlockwise from the stern'}</Label>
    <Label u={u} at={[30, 20]} anchor="start">stern</Label>
    <Label u={u} at={[210, 20]} anchor="end">bow</Label>
  </svg>;
}
const ArrowFigure = () => <Fig k="arrow"><Pair><Rotor forward /><Rotor forward={false} /></Pair><p className="d12-note">The arrow drawn along the axis is H = I ω: its length stands for I times the spin speed.</p></Fig>;

function TurnDrawing() {
  const { svg, u } = useStageScale(300), o = [40, 130] as const, a = [240, 130] as const, b = [232, 66] as const;
  return <svg ref={svg} viewBox="0 0 300 170" role="img" aria-label={words('turn')}>
    <Arrow from={o} to={a} u={u} colour="var(--moving)" />
    <Arrow from={o} to={b} u={u} colour="var(--moving)" dash="7 4" />
    <Arrow from={a} to={b} u={u} colour="var(--coupler)" />
    <Label u={u} at={[170, 148]}>H now</Label>
    <Label u={u} at={[120, 82]}>H a moment later</Label>
    <Label u={u} at={[230, 112]} anchor="end">change of H</Label>
    <Through at={[30, 40]} out u={u} colour="var(--output)" />
    <Label u={u} at={[46, 44]} anchor="start">Ω out of the page</Label>
    <Label u={u} at={[290, 30]} anchor="end">M on rotor along +y ↑</Label>
  </svg>;
}
const TurnFigure = () => <Fig k="turn"><TurnDrawing /></Fig>;

/** One body alone with the couple on it, seen from above during a turn to port. */
function Body({ on }: { on: 'rotor' | 'ship' }) {
  const { svg, u } = useStageScale(200), rotor = on === 'rotor';
  return <svg ref={svg} viewBox="0 0 200 180" role="img" aria-label={rotor ? 'The rotor alone, with the couple its bearings put on it, pointing to port.' : 'The ship’s hull alone, with the couple the rotor puts on it, pointing to starboard.'}>
    {rotor ? <><line x1={30} x2={170} y1={90} y2={90} stroke="var(--ground)" strokeWidth={4 * u} /><rect x={70} y={72} width={60} height={36} rx={4} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2 * u} /></>
      : <path d="M20 60L130 60Q164 66 180 90Q164 114 130 120L20 120Z" fill="none" stroke="var(--ground)" strokeWidth={2 * u} />}
    <Arrow from={[100, 90]} to={[100, rotor ? 36 : 144]} u={u} colour="var(--coupler)" dash="9 3 2 3" />
    <Label u={u} at={[100, rotor ? 24 : 164]}>{rotor ? 'on the rotor: Ω × H' : 'on the ship: −Ω × H'}</Label>
    <Label u={u} at={[100, rotor ? 150 : 24]}>{rotor ? 'active' : 'reactive'}</Label>
  </svg>;
}
const BodiesFigure = () => <Fig k="bodies"><Pair><Body on="rotor" /><Body on="ship" /></Pair></Fig>;

const run3000 = wheelRunOf(3000), start = wheelAt(3000, 0);
const WheelFigure = () => <Fig k="wheel"><Pair>
  <StandView view="above" run={run3000} point={start} spinSense={1} text={words('wheel')} />
  <StandView view="side" run={run3000} point={start} spinSense={1} text={words('wheel')} />
</Pair></Fig>;

const MOTIONS = [['port', 'above', 'Turning: the bow is turned about the vertical.'], ['bow-rising', 'side', 'Pitching: the bow moves up and down, about the side-to-side axis.'], ['rolling', 'above', 'Rolling: about the ship’s own length, which is the spin axis.']] as const;
const ShipFigure = () => <Fig k="ship"><div className="d12-three">
  {MOTIONS.map(([m, view, text]) => <div key={m}><ShipView view={view} run={shipRun(m)} text={text} reactive={false} /><p>{text}</p></div>)}
</div></Fig>;

const AircraftFigure = () => <Fig k="aircraft"><Pair>
  <ShipView view="above" run={numbers.w2} text={words('aircraft')} aircraft vectors={false} reactive={false} />
  <ShipView view="side" run={numbers.w2} text={words('aircraft')} aircraft vectors={false} reactive={false} />
</Pair></Fig>;

/** The rotor between its bearings with the forces it puts on them: up and down in a turn, sideways when pitching. */
function Forces({ pitching }: { pitching: boolean }) {
  const { svg, u } = useStageScale(280), y = 90;
  return <svg ref={svg} viewBox="0 0 280 190" role="img" aria-label={pitching ? 'Seen from above as the bow rises: the rotor pushes the front bearing to starboard and the back one to port, each with M over s.' : 'Seen from the side in a turn to port: the rotor lifts on the front bearing and presses down on the back one, each with M over s, and each bearing carries half the weight.'}>
    <line x1={50} x2={230} y1={y} y2={y} stroke="var(--ground)" strokeWidth={4 * u} />
    <rect x={112} y={y - 24} width={56} height={48} rx={4} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2 * u} />
    {[60, 220].map((x) => <rect key={x} x={x - 9} y={y - 14} width={18} height={28} fill="var(--surface)" stroke="var(--text)" strokeWidth={2 * u} />)}
    <Arrow from={[220, y]} to={[220, pitching ? y + 52 : y - 52]} u={u} colour="var(--coupler)" />
    <Arrow from={[60, y]} to={[60, pitching ? y - 52 : y + 52]} u={u} colour="var(--coupler)" />
    <Label u={u} at={[228, pitching ? y + 48 : y - 40]} anchor="start">M / s</Label>
    <Label u={u} at={[52, pitching ? y - 40 : y + 48]} anchor="end">M / s</Label>
    {pitching ? null : <><Label u={u} at={[228, y + 34]} anchor="start">m g / 2</Label><Label u={u} at={[52, y - 26]} anchor="end">m g / 2</Label></>}
    <Label u={u} at={[60, 164]}>back</Label>
    <Label u={u} at={[220, 164]}>front</Label>
    <Label u={u} at={[140, 164]}>distance s</Label>
    <Label u={u} at={[140, 16]}>{pitching ? 'bow rising, from above' : 'turn to port, from the side'}</Label>
  </svg>;
}
const BearingsFigure = () => <Fig k="bearings"><Pair><Forces pitching={false} /><Forces pitching /></Pair></Fig>;

const drawings: Readonly<Record<string, ReactNode>> = {
  [lesson.overview.figure]: <SetupFigure />, arrow: <ArrowFigure />, turn: <TurnFigure />, bodies: <BodiesFigure />, wheel: <WheelFigure />,
  ship: <ShipFigure />, aircraft: <AircraftFigure />, bearings: <BearingsFigure />,
};
/** The drawing that goes with each practice problem. */
const PRACTICE_DRAWING: Readonly<Record<string, string>> = { 'D12-P1': 'ship', 'D12-P2': 'bearings', 'D12-P3': 'wheel' };
/** The figures by the keys of lesson.ts and content.ts. A practice problem shows its drawing and then its hints; a question its hints. */
export const figures: Readonly<Record<string, ReactNode>> = {
  ...drawings,
  ...Object.fromEntries(solved.filter((p) => p.kind === 'practice').map((p) => [p.figure!, <>{drawings[PRACTICE_DRAWING[p.id]!]}<Hints key={p.id} lines={HINTS[p.id]!} /></>])),
  ...Object.fromEntries(items.map((p) => [p.figure!, <Hints key={p.id} lines={HINTS[p.id]!} />])),
};
