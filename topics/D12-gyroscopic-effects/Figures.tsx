// The drawings of the lesson and of the worked and practice problems, all original, in the style of the Experiment stage. Directions of
// couples and forces come from model.ts through view.ts. A drawing for a problem shows what the problem gives and none of its answers.
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { Arrow, HeadOn, Label, PLANE, SHIP_H, SHIP_W, STAND_H, STAND_W, ShipDrawing, StandDrawing, Triad } from './Rig';
import type { ShipDrawingProps, StandDrawingProps, ViewName } from './Rig';
import { numbers, CASES } from './content';
import { arrowIn, senseWords, shipRun, shipSentence, sig3, turnSign, wheelRunOf } from './view';
import type { Manoeuvre } from './view';

/** A drawing measured on its own, so that its labels keep their size. */
function Scaled({ w, h, label, children }: { w: number; h: number; label: string; children: (u: number) => ReactNode }) {
  const { svg, u } = useStageScale(w);
  return <svg ref={svg} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label}>{children(u)}</svg>;
}
function Fig({ caption, children }: { caption: ReactNode; children: ReactNode }) {
  return <figure className="gear-figure d12-figure">{children}<figcaption>{caption}</figcaption></figure>;
}
const Pair = ({ children }: { children: ReactNode }) => <div className="d12-pair">{children}</div>;

const SEEN: Record<ViewName, string> = { above: 'seen from above', starboard: 'seen from starboard' };
function ShipPicture({ label, ...p }: Omit<ShipDrawingProps, 'u'> & { label: string }) {
  return <Scaled w={SHIP_W} h={SHIP_H} label={`${label}, ${SEEN[p.view]}.`}>{(u) => <ShipDrawing {...p} u={u} />}</Scaled>;
}
function StandPicture({ label, ...p }: Omit<StandDrawingProps, 'u'> & { label: string }) {
  return <Scaled w={STAND_W} h={STAND_H} label={label}>{(u) => <StandDrawing {...p} u={u} />}</Scaled>;
}

/** The ship in both views with its turbine and bearings and the turn to port: the question, without its answer. */
function turningShip(span?: string) {
  const label = 'A ship with its turbine along its length between two bearings, turning to port';
  const views = (['above', 'starboard'] as const).map((view) => <ShipPicture key={view} view={view} label={label} manoeuvre="port" momentum={false} couple={false} turn="turn to port" curved {...(span ? { span } : {})} />);
  return <Fig caption="Seen from above and from starboard, bow to the right. The curved arrow in the view from above shows the turn to port. The turbine lies along the ship between two bearings; x is forward, y to port and z up."><Pair>{views}</Pair></Fig>;
}

// ── An aircraft, drawn in the same two views ────────────────────────────────────────────────────────────────────────
function AircraftDrawing({ u, view, momentum, turn }: { u: number; view: ViewName; momentum?: boolean; turn?: boolean }) {
  const G = { x: 180, y: 125 };
  // The way of the right turn is the model's: +1 is about +z, −1 about −z.
  const about = Math.sign(numbers.w2.precession.vector[2]);
  return <g data-aircraft={view}>
    <g fill="none" stroke="var(--ground)" strokeWidth={2.5}>
      {view === 'above'
        ? <><path d="M56 116H290Q316 125 290 134H56Z" /><path d="M168 116L148 40H172L214 116M168 134L148 210H172L214 134M76 116L60 90H76L96 116M76 134L60 160H76L96 134" /><path d="M318 98V152" stroke="var(--moving)" strokeWidth={4} /></>
        : <><path d="M56 114H290Q316 125 290 138H96Z" /><path d="M62 114L52 68H74L104 114" /><path d="M318 102V150" stroke="var(--moving)" strokeWidth={4} /></>}
    </g>
    <Label x={314} y={view === 'above' ? 172 : 176} u={u}>nose</Label>
    {momentum ? <><Arrow from={G} to={{ x: 284, y: G.y }} colour="var(--moving)" name="H" /><Label x={272} y={G.y - 11} u={u} name="H">H</Label></> : null}
    {turn ? (view === 'above'
      ? <><HeadOn at={{ x: 90, y: 66 }} toward={about > 0} colour="var(--coupler)" name="turn" /><Label x={90} y={46} u={u} name="turn">right turn</Label></>
      : <><Arrow from={G} to={{ x: G.x, y: G.y - about * 75 }} colour="var(--coupler)" name="turn" dash="9 5" /><Label x={G.x + 9} y={G.y - about * 80} u={u} anchor="start" name="turn">right turn</Label></>) : null}
    <Triad x={24} y={222} u={u} view={view} />
  </g>;
}
function aircraft(momentum: boolean, turn: boolean, caption: string) {
  return <Fig caption={caption}><Pair>{(['above', 'starboard'] as const).map((view) =>
    <Scaled key={view} w={360} h={250} label={`An aircraft with its engine and propeller along its length, ${SEEN[view]}.`}>{(u) => <AircraftDrawing u={u} view={view} momentum={momentum} turn={turn} />}</Scaled>)}</Pair></Fig>;
}

// ── Concepts ────────────────────────────────────────────────────────────────────────────────────────────────────────
function Rotor({ y, sense, u }: { y: number; sense: 1 | -1; u: number }) {
  return <g>
    <line x1={84} x2={276} y1={y} y2={y} stroke="var(--moving)" strokeWidth={4} />
    <rect x={150} y={y - 27} width={44} height={54} rx={5} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2.5} />
    <path d={`M224 ${y - 24}A10 24 0 1 0 224 ${y + 24}`} fill="none" stroke="var(--marker)" strokeWidth={2.5} />
    <Arrow from={{ x: 216, y: y + sense * 16 }} to={{ x: 225, y: y + sense * 25 }} colour="var(--marker)" name="spin" width={2.5} />
    <Arrow from={{ x: 172, y }} to={{ x: 172 + sense * 136, y }} colour="var(--moving)" name="H" />
    <Label x={172 + sense * 130} y={y - 12} u={u} name="H">{sense === 1 ? 'H, +x' : 'H, −x'}</Label>
  </g>;
}
/** A right hand round an axle that turns clockwise seen from the stern: the fingers come over the top and down the near side, as the near side
 *  moves down, and the thumb lies along the axle toward the bow. */
function HandPicture({ u }: { u: number }) {
  const skin = 'var(--surface)', edge = 'var(--ground)';
  const limb = (d: string, width: number, part: string) => <g data-hand={part} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={edge} strokeWidth={width + 4} /><path d={d} stroke={skin} strokeWidth={width} />
  </g>;
  return <g>
    <line x1={24} x2={300} y1={84} y2={84} stroke="var(--moving)" strokeWidth={7} />
    {limb('M54 176 L124 112', 34, 'arm')}
    {[108, 130, 152, 174].map((x) => <rect key={x} data-hand="finger" x={x} y={54} width={22} height={66} rx={11} fill={skin} stroke={edge} strokeWidth={2.5} />)}
    {limb('M188 58 L252 58', 18, 'thumb')}
    <rect x={272} y={56} width={22} height={56} rx={5} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2.5} />
    <path d="M92 60A10 24 0 1 0 92 108" fill="none" stroke="var(--marker)" strokeWidth={2.5} />
    <Arrow from={{ x: 84, y: 100 }} to={{ x: 93, y: 109 }} colour="var(--marker)" name="spin" width={2.5} />
    <Arrow from={{ x: 296, y: 84 }} to={{ x: 350, y: 84 }} colour="var(--moving)" name="H" />
    <Label x={352} y={48} u={u} anchor="end" name="H">H, +x</Label>
    <Label x={234} y={34} u={u}>thumb</Label>
    <Label x={240} y={150} u={u}>fingers follow the spin</Label>
  </g>;
}
const HAND_TEXT = 'A right hand curls round a spinning rotor. The fingers follow the spin and the thumb points along the axis. For a rotor turning clockwise seen from behind, the thumb points forward. Turning the other way, it points back.';
const arrowFigure = <Fig caption="Curl the fingers of your right hand the way the rotor turns: your thumb points along H. The ship’s bow is to the right. H = I ω.">
  <Scaled w={360} h={196} label={HAND_TEXT}>{(u) => <HandPicture u={u} />}</Scaled>
  <Scaled w={360} h={240} label="Two rotors. Turning clockwise seen from the stern, the arrow H points forward. Turning anticlockwise, it points back.">{(u) => <g>
    <Label x={180} y={20} u={u}>clockwise from the stern</Label>
    <Rotor y={64} sense={1} u={u} />
    <Label x={180} y={140} u={u}>anticlockwise from the stern</Label>
    <Rotor y={186} sense={-1} u={u} />
  </g>}</Scaled>
</Fig>;

/** H now and a little later, seen from above; which side H swings to, and the way of M, are the model's for a turn to port. */
function TurnPicture({ u }: { u: number }) {
  const run = shipRun('port'), [, side] = arrowIn(PLANE.above, run.activeCouple.vector)!;
  const y = (rise: number) => 160 - side * rise;
  return <g>
    <Arrow from={{ x: 60, y: 160 }} to={{ x: 260, y: 160 }} colour="var(--moving)" name="H" />
    <Label x={250} y={184} u={u}>H now</Label>
    <Arrow from={{ x: 60, y: 160 }} to={{ x: 254, y: y(49) }} colour="var(--moving)" name="H-later" dash="9 5" />
    <Label x={250} y={y(64)} u={u}>H later</Label>
    <Arrow from={{ x: 260, y: 160 }} to={{ x: 254, y: y(49) }} colour="var(--output)" name="change" />
    <Label x={268} y={y(18)} u={u} anchor="start">change</Label>
    <Arrow from={{ x: 60, y: 160 }} to={{ x: 60, y: y(72) }} colour="var(--output)" name="couple" dash="3 4" />
    <Label x={60} y={y(84)} u={u}>M</Label>
    <HeadOn at={{ x: 136, y: 36 }} toward={run.precession.vector[2] > 0} colour="var(--coupler)" name="turn" />
    <Label x={154} y={41} u={u} anchor="start">Ω, turn to port</Label>
  </g>;
}
const turnFigure = <Fig caption="Seen from above. As the ship turns to port, H swings a little toward port. Its tip moves toward port, and that is the direction of the couple M on the rotor.">
  <Scaled w={360} h={220} label="Seen from above, the arrow H points forward, then swings a little toward port. The change of H at its tip points to port, the direction of the couple on the rotor.">{(u) => <TurnPicture u={u} />}</Scaled>
</Fig>;

/** One body alone, with the couple on it as the model directs it. */
function FreeBody({ body }: { body: 'rotor' | 'ship' }) {
  const run = shipRun('port'), v = body === 'rotor' ? run.activeCouple.vector : run.reactiveCouple.vector;
  const [, y] = arrowIn(PLANE.above, v)!;
  return <Scaled w={320} h={220} label={body === 'rotor' ? 'The rotor alone, with the couple its bearings put on it, toward port.' : 'The ship’s hull alone, with the couple the rotor puts on it, toward starboard.'}>{(u) => <g>
    {body === 'rotor'
      ? <><line x1={100} x2={220} y1={110} y2={110} stroke="var(--moving)" strokeWidth={4} /><rect x={128} y={90} width={64} height={40} rx={5} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2.5} /></>
      : <path d="M24 66H236Q288 80 304 110Q288 140 236 154H24Z" fill="none" stroke="var(--ground)" strokeWidth={2.5} />}
    <Arrow from={{ x: 160, y: 110 }} to={{ x: 160, y: 110 - y * 66 }} colour={body === 'rotor' ? 'var(--output)' : 'var(--marker)'} name="couple" dash={body === 'rotor' ? '3 4' : '10 4 3 4'} />
    <Label x={160} y={y > 0 ? 30 : 200} u={u}>{body === 'rotor' ? 'Ω × H, on the rotor' : '−Ω × H, on the ship'}</Label>
  </g>}</Scaled>;
}
const bodiesFigure = <Fig caption="Two separate pictures, one body in each, seen from above in a turn to port: the couple on the rotor (active) and the opposite couple on the ship (reactive).">
  <Pair><FreeBody body="rotor" /><FreeBody body="ship" /></Pair>
</Fig>;

const preset = wheelRunOf(3000);
const wheelFigure = <Fig caption={`The wheel on its stand, from above and from the side. The couple of its weight is m g d = ${sig3(preset.weightCoupleNm)} N·m; at 3000 rev/min the axle swings round the stand at ${sig3(preset.precessionRevPerMin)} rev/min, ${senseWords(preset.precessionSense)} seen from above.`}>
  <Pair>
    <StandPicture label="The wheel on its stand seen from above, with H along the axle, the couple of the weight across it and the turning Ω." view="above" psi={0.6} momentum couple turn={turnSign(preset.precessionSense)} />
    <StandPicture label="The wheel on its stand seen from the side: the level axle, the weight at the wheel’s centre, its couple about the pivot and the turning Ω." view="side" momentum couple turn={turnSign(preset.precessionSense)} spin length="d = 100 mm" />
  </Pair>
</Fig>;

const PANELS: readonly (readonly [Manoeuvre, ViewName, string])[] = [['port', 'starboard', 'Turning'], ['bow-rising', 'above', 'Pitching'], ['rolling', 'above', 'Rolling']];
const shipFigure = <Fig caption="The three motions, with a turbine that turns clockwise seen from the stern. H is the spin, Ω the turn of the axis, M the couple on the rotor; the dashed arrow at the bow is the push on the ship.">
  <div className="d12-pair">{PANELS.map(([manoeuvre, view, name]) => <figure key={manoeuvre} className="d12-view">
    <ShipPicture label={`${name}: ${shipSentence(manoeuvre)}`} view={view} manoeuvre={manoeuvre} />
    <figcaption>{name}, {SEEN[view]}. {shipSentence(manoeuvre)}</figcaption>
  </figure>)}</div>
</Fig>;

/** The forces of the two bearings on the rotor: the pair that makes the couple, and, in a turn, a half of the weight at each. */
function BearingForces({ manoeuvre, view }: { manoeuvre: 'port' | 'bow-rising'; view: ViewName }) {
  const run = shipRun(manoeuvre), plane = PLANE[view];
  // The pair alone: the front bearing's force without its half of the weight.
  const [fx, fy, fz] = run.frontBearingOnRotorN!;
  const front = arrowIn(plane, [fx, fy, fz - run.weightSharePerBearingN!])![1], side = view === 'starboard';
  const label = side ? 'Turning to port: each bearing pushes the rotor with M / s, the front one down and the back one up, and carries half the weight.'
    : 'Bow rising: each bearing pushes the rotor sideways with M / s, the front one to port and the back one to starboard.';
  return <Scaled w={360} h={250} label={label}>{(u) => <g data-bearings={view}>
    <line x1={90} x2={270} y1={125} y2={125} stroke="var(--moving)" strokeWidth={4} />
    <rect x={150} y={104} width={60} height={42} rx={5} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2.5} />
    {[90, 270].map((x) => <rect key={x} x={x - 6} y={107} width={12} height={36} rx={2} fill="var(--stage)" stroke="var(--text)" strokeWidth={2} />)}
    {([[270, front, 'front'], [90, -front, 'back']] as const).map(([x, dir, end]) => <g key={end}>
      <Arrow from={{ x, y: 125 - dir * 22 }} to={{ x, y: 125 - dir * 78 }} colour="var(--output)" name={'pair-' + end} />
      <Label x={x} y={dir > 0 ? 34 : 222} u={u}>M / s</Label>
      <Label x={end === 'front' ? 296 : 64} y={dir > 0 ? 98 : 172} u={u}>{end}</Label>
    </g>)}
    {side ? [40, 320].map((x) => <g key={x}><Arrow from={{ x, y: 196 }} to={{ x, y: 148 }} colour="var(--marker)" name="weight" dash="6 4" /><Label x={x} y={222} u={u}>m g / 2</Label></g>) : null}
    <g stroke="var(--muted)" strokeWidth={1.2}><path d="M90 232V244M270 232V244M90 238H270" fill="none" /><Label x={180} y={230} u={u}>s</Label></g>
  </g>}</Scaled>;
}
const bearingsFigure = <Fig caption="Forces on the rotor from its two bearings, a distance s apart. Turning to port, seen from starboard (left); bow rising, seen from above (right), where the forces are sideways.">
  <Pair><BearingForces manoeuvre="port" view="starboard" /><BearingForces manoeuvre="bow-rising" view="above" /></Pair>
</Fig>;

// ── Drawings for the problems ───────────────────────────────────────────────────────────────────────────────────────
const stringFigure = <Fig caption="The wheel’s level axle, held by a string 0.18 m from the wheel’s centre. It turns clockwise seen from the string end, looking along the axle.">
  <StandPicture label="A bicycle wheel on a level axle, held by a string tied to the axle beside it, seen from the side." view="side" hung spin length="0.18 m" />
</Fig>;
const gyroFigure = <Fig caption="A toy gyroscope with one end of its level axle on a pivot, its rotor’s centre 40 mm from the pivot. It goes round the pivot clockwise seen from above.">
  <StandPicture label="A toy gyroscope seen from the side, its axle level on a pivot, going round the pivot at half a turn a second." view="side" turn={turnSign(CASES.P3.precessionSense)} turnText="0.5 rev/s" length="40 mm" />
</Fig>;
const pitchFigure = <Fig caption="Seen from starboard at the moment the bow is rising fastest. The turbine’s spin arrow H points forward; the bearings are 1.5 m apart.">
  <ShipPicture label="The ship with its bow rising, its turbine between two bearings" view="starboard" manoeuvre="bow-rising" turn={null} couple={false} rising span="1.5 m" />
</Fig>;
const turntableFigure = <Fig caption="A disc of 150 mm radius on a level axle, midway between two bearings 300 mm apart, on a turntable that turns anticlockwise seen from above.">
  <Scaled w={360} h={260} label="A disc on a level axle in two bearings, the back one and the front one, standing on a turntable.">{(u) => <g>
    <ellipse cx={180} cy={196} rx={140} ry={24} fill="none" stroke="var(--ground)" strokeWidth={2.5} />
    <path d="M100 196V104M260 196V104" stroke="var(--ground)" strokeWidth={4} fill="none" />
    <line x1={86} x2={274} y1={104} y2={104} stroke="var(--moving)" strokeWidth={4} />
    <rect x={172} y={50} width={16} height={108} rx={5} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2.5} />
    {[100, 260].map((x) => <rect key={x} x={x - 7} y={88} width={14} height={32} rx={2} fill="var(--stage)" stroke="var(--text)" strokeWidth={2} />)}
    <Label x={74} y={152} u={u}>back</Label>
    <Label x={292} y={152} u={u}>front</Label>
    <Label x={198} y={60} u={u} anchor="start">150 mm</Label>
    <g stroke="var(--muted)" strokeWidth={1.2}><path d="M100 170H260M100 164V176M260 164V176" fill="none" /><Label x={180} y={190} u={u}>300 mm</Label></g>
    <path d="M120 224Q180 238 240 224" fill="none" stroke="var(--coupler)" strokeWidth={3} />
    <Arrow from={{ x: 222, y: 229 }} to={{ x: 244, y: 223 }} colour="var(--coupler)" name="turntable" />
    <Label x={180} y={252} u={u}>30 rev/min</Label>
    <Arrow from={{ x: 24, y: 48 }} to={{ x: 58, y: 48 }} colour="var(--muted)" name="axis-x" width={2} />
    <Arrow from={{ x: 24, y: 48 }} to={{ x: 24, y: 16 }} colour="var(--muted)" name="axis-z" width={2} />
    <Label x={62} y={53} u={u} anchor="start">x</Label>
    <Label x={32} y={24} u={u} anchor="start">z</Label>
  </g>}</Scaled>
</Fig>;

export const figures: Record<string, ReactNode> = {
  setup: turningShip(),
  arrow: arrowFigure,
  turn: turnFigure,
  bodies: bodiesFigure,
  wheel: wheelFigure,
  ship: shipFigure,
  aircraft: aircraft(true, false, 'An aircraft seen from above and from its starboard side. Its propeller turns clockwise seen from the cockpit, so H points toward the nose. x is toward the nose, y to the left wing and z up.'),
  bearings: bearingsFigure,
  'case-turbine': <>{turningShip('1.5 m')}<p className="d12-try-link"><Link className="gear-link" to="/lab/D12/experiment?case=port">Turn this ship to port in the Experiment</Link></p></>,
  'case-aircraft': aircraft(false, true, 'An aircraft seen from above and from its starboard side, turning right. x is toward the nose, y to the left wing and z up.'),
  'case-string': stringFigure,
  'case-pitch': pitchFigure,
  'case-turntable': turntableFigure,
  'case-gyro': gyroFigure,
};
