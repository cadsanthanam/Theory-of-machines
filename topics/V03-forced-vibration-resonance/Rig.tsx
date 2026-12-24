// The drawn rig of V03: the damped rig of the earlier lessons with a force arrow on the block. Drawing only: the position of the block and
// the force are passed in, and nothing here computes a motion. The damper is a picture, not a claim about one.
// Labels keep their size on screen: `u` is stage units per screen pixel.

/** The stage in its own units. The rest position is at REST; one millimetre of travel is PER_MM units, one newton PER_N. */
export const RIG_W = 370, RIG_H = 172, REST = 222, PER_MM = 0.8, PER_N = 2;
const WALL = 20, HALF = 40, TOP = 58, FLOOR = 126, COIL_Y = 76, DAMPER_Y = 108, COILS = 8, ARROW_Y = 44;
const CYL_FROM = 26, CYL_TO = 70, PISTON_GAP = 102;

function coil(a: number, b: number, y: number): string {
  const lead = 6, step = (b - a - 2 * lead) / (2 * COILS);
  let d = `M${a} ${y}H${a + lead}`;
  for (let i = 0; i < 2 * COILS; i++) d += `L${(a + lead + step * (i + 0.5)).toFixed(2)} ${y + (i % 2 ? 9 : -9)}`;
  return d + `L${(b - lead).toFixed(2)} ${y}H${b.toFixed(2)}`;
}
function Arrow({ from, to, y, colour }: { from: number; to: number; y: number; colour: string }) {
  const head = Math.min(9, Math.abs(to - from)) * (from < to ? -1 : 1);
  return <g stroke={colour} strokeWidth={2.5} fill="none"><line x1={from} x2={to} y1={y} y2={y} /><path d={`M${to + head} ${y - 5}L${to} ${y}L${to + head} ${y + 5}`} /></g>;
}

export interface RigProps {
  readonly xMm: number;
  readonly mass: string;
  readonly spring: string;
  readonly u: number;
  /** The damper is drawn beside the spring; leave it out for the rig with no damper. */
  readonly damper?: boolean | undefined;
  /** The force on the block, right positive. */
  readonly forceN?: number | undefined;
  /** What the force arrow is called. */
  readonly forceLabel?: string | undefined;
  /** Draw a mark for the length of an arrow of 25 N. */
  readonly scale?: boolean | undefined;
  /** The steady swing, marked by two faint outlines of the block. */
  readonly swingMm?: number | undefined;
}
export function Rig({ xMm, mass, spring, u, damper = true, forceN, forceLabel, scale, swingMm }: RigProps) {
  const cx = REST + PER_MM * xMm, face = cx - HALF, piston = Math.max(CYL_FROM + 4, face - PISTON_GAP), size = 14 * u, text = { fontSize: size, textAnchor: 'middle' } as const;
  const tip = forceN === undefined ? 0 : PER_N * forceN, shown = Math.abs(tip) >= 2;
  return <g data-rig="true">
    <line x1={WALL} x2={WALL} y1={52} y2={FLOOR} stroke="var(--ground)" strokeWidth={3} />
    {[58, 70, 82, 94, 106, 118].map((y) => <line key={y} x1={WALL} x2={WALL - 10} y1={y} y2={y + 8} stroke="var(--ground)" strokeWidth={1.5} />)}
    <line x1={WALL} x2={RIG_W - 4} y1={FLOOR} y2={FLOOR} stroke="var(--ground)" strokeWidth={3} />
    <line x1={REST} x2={REST} y1={52} y2={138} stroke="var(--muted)" strokeWidth={1.5} strokeDasharray="5 4" />
    {swingMm ? [-1, 1].map((s) => <rect key={s} x={REST + s * PER_MM * swingMm - HALF} y={TOP} width={2 * HALF} height={FLOOR - TOP - 1.5} rx={4} fill="none" stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="3 3" data-ghost="true" />) : null}
    <path d={coil(WALL, face, COIL_Y)} fill="none" stroke="var(--coupler)" strokeWidth={2.5} strokeLinejoin="round" data-spring="true" />
    {damper ? <g data-damper="true" stroke="var(--output)" strokeWidth={2.5} fill="none">
      <line x1={WALL} x2={CYL_FROM} y1={DAMPER_Y} y2={DAMPER_Y} />
      <path d={`M${CYL_TO} ${DAMPER_Y - 10}H${CYL_FROM}V${DAMPER_Y + 10}H${CYL_TO}`} />
      <line x1={piston} x2={piston} y1={DAMPER_Y - 8} y2={DAMPER_Y + 8} data-piston="true" />
      <line x1={piston} x2={face} y1={DAMPER_Y} y2={DAMPER_Y} />
    </g> : null}
    <rect x={face} y={TOP} width={2 * HALF} height={FLOOR - TOP - 1.5} rx={4} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2.5} data-block="true" />
    <text x={cx} y={TOP + 4 + size} {...text} data-label="mass">{mass}</text>
    <circle cx={cx} cy={106} r={5} fill="var(--marker)" stroke="var(--stage)" strokeWidth={1.5} data-dot="true" />
    <text x={4} y={8 + size * 0.7} fontSize={size} data-label="spring">{spring}</text>
    {damper ? <text x={CYL_FROM} y={138 + size * 0.6} fontSize={size} data-label="damper">damper</text> : null}
    <text x={REST} y={140 + size} {...text} data-label="rest">rest</text>
    <Arrow from={REST + 30} to={REST + 86} y={150} colour="var(--text)" />
    <text x={REST + 94} y={150 + size * 0.35} fontSize={size} data-label="plus">+x</text>
    {shown ? <g data-force={forceN!.toFixed(3)}><Arrow from={cx} to={cx + tip} y={ARROW_Y} colour="var(--marker)" /></g> : null}
    {forceLabel ? <text x={cx} y={ARROW_Y - 5} {...text} data-label="force">{forceLabel}</text> : null}
    {scale ? <g data-scale="true">
      <path d={`M${RIG_W - 54} 9V19M${RIG_W - 54} 14H${RIG_W - 4}M${RIG_W - 4} 9V19`} stroke="var(--marker)" strokeWidth={1.5} fill="none" />
      <text x={RIG_W - 60} y={14 + size * 0.3} fontSize={size} textAnchor="end" data-label="scale">25 N</text>
    </g> : null}
  </g>;
}
