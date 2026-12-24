// The drawn rig of V04: a machine on one spring and one damper (the four mounts drawn as one) on a floor, with the shaking force on the
// machine and the force on the floor as two arrows side by side; or an instrument on mounts on a moving bench. Drawing only: positions and
// forces are passed in, and nothing here computes a motion. Labels keep their size on screen: `u` is stage units per screen pixel.

export const RIG_W = 300, RIG_H = 214;
/** The longest force arrow, in stage units; the scale of an activity is this length for its largest force. */
export const ARROW_MAX = 60;
/** Stage units for a millimetre: of the machine's swing, of the squeeze by the weight, and of the instrument and bench motion. */
export const PER_MM = 0.76, SINK_PER_MM = 0.8, PER_MM_BASE = 4;
const FLOOR = 185, REST_TOP = 70, BLOCK_H = 50, LEFT = 70, RIGHT = 190, SPRING_X = 100, DAMPER_X = 150, ARROW_Y = 120, SHAKE_X = 232, FLOOR_X = 276, BENCH = 170;

function coil(x: number, a: number, b: number): string {
  const lead = 4, turns = 6, step = (b - a - 2 * lead) / (2 * turns);
  let d = `M${x} ${a}V${a + lead}`;
  for (let i = 0; i < 2 * turns; i++) d += `L${x + (i % 2 ? 9 : -9)} ${(a + lead + step * (i + 0.5)).toFixed(2)}`;
  return d + `L${x} ${(b - lead).toFixed(2)}V${b.toFixed(2)}`;
}
function Arrow({ x, from, to, colour }: { x: number; from: number; to: number; colour: string }) {
  const head = Math.min(9, Math.abs(to - from)) * (from < to ? -1 : 1);
  return <g stroke={colour} strokeWidth={3} fill="none"><line x1={x} x2={x} y1={from} y2={to} /><path d={`M${x - 6} ${to + head}L${x} ${to}L${x + 6} ${to + head}`} /></g>;
}
/** Spring and damper between the mass above and the surface below. */
function Mounts({ top, bottom }: { top: number; bottom: number }) {
  const cup = bottom - 8, piston = top + 8;
  return <g data-mounts="true">
    <path d={coil(SPRING_X, top, bottom)} fill="none" stroke="var(--coupler)" strokeWidth={2.5} strokeLinejoin="round" data-spring="true" />
    <g data-damper="true" stroke="var(--output)" strokeWidth={2.5} fill="none">
      <line x1={DAMPER_X} x2={DAMPER_X} y1={bottom} y2={cup} />
      <path d={`M${DAMPER_X - 10} ${cup - 16}V${cup}H${DAMPER_X + 10}V${cup - 16}`} />
      <line x1={DAMPER_X - 8} x2={DAMPER_X + 8} y1={Math.min(cup - 4, Math.max(piston, cup - 10))} y2={Math.min(cup - 4, Math.max(piston, cup - 10))} />
      <line x1={DAMPER_X} x2={DAMPER_X} y1={top} y2={Math.min(cup - 4, Math.max(piston, cup - 10))} />
    </g>
  </g>;
}

export interface RigProps {
  readonly u: number;
  readonly mass: string;
  readonly spring: string;
  /** The displacement of the mass from rest, upward positive. */
  readonly yMm: number;
  /** A moving bench in place of the floor: its displacement from rest, upward positive. */
  readonly benchMm?: number | undefined;
  /** How far the weight squeezes the mounts, drawn as the machine sitting lower. */
  readonly sinkMm?: number | undefined;
  /** The shaking force on the machine and the force on the floor, upward positive. */
  readonly forceN?: number | undefined;
  readonly floorN?: number | undefined;
  /** The largest force of the arrows' scale, and the force of the scale mark. */
  readonly scaleN?: number | undefined;
  readonly markN?: number | undefined;
}
export function Rig({ u, mass, spring, yMm, benchMm, sinkMm = 0, forceN, floorN, scaleN = 1250, markN }: RigProps) {
  const base = benchMm !== undefined, size = 14 * u, per = ARROW_MAX / scaleN;
  const move = (base ? PER_MM_BASE : PER_MM) * yMm, sink = SINK_PER_MM * sinkMm, top = REST_TOP + sink - move, bottom = top + BLOCK_H;
  const surface = base ? BENCH - PER_MM_BASE * benchMm : FLOOR, centre = REST_TOP + sink + BLOCK_H / 2;
  const middle = { fontSize: size, textAnchor: 'middle' } as const;
  return <g data-rig="true">
    {base ? <g data-bench={benchMm.toFixed(3)}>
      <rect x={40} y={surface} width={170} height={14} fill="var(--stage)" stroke="var(--ground)" strokeWidth={2.5} />
    </g> : <g>
      <line x1={40} x2={210} y1={FLOOR} y2={FLOOR} stroke="var(--ground)" strokeWidth={3} />
      {[48, 70, 92, 114, 136, 158, 180, 202].map((x) => <line key={x} x1={x} x2={x - 8} y1={FLOOR} y2={FLOOR + 10} stroke="var(--ground)" strokeWidth={1.5} />)}
    </g>}
    <line x1={40} x2={LEFT - 2} y1={centre} y2={centre} stroke="var(--muted)" strokeWidth={1.5} strokeDasharray="5 4" />
    <Mounts top={bottom} bottom={surface} />
    <rect x={LEFT} y={top} width={RIGHT - LEFT} height={BLOCK_H} rx={4} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2.5} data-block="true" />
    <circle cx={(LEFT + RIGHT) / 2} cy={top + BLOCK_H - 12} r={5} fill="var(--marker)" stroke="var(--stage)" strokeWidth={1.5} data-dot="true" />
    <text x={(LEFT + RIGHT) / 2} y={top + 6 + size} {...middle} data-label="mass">{mass}</text>
    <text x={4} y={centre + size * 0.35} fontSize={size} data-label="rest">rest</text>
    <text x={4} y={base ? 155 : 165} fontSize={size} data-label="spring">{spring}</text>
    <text x={DAMPER_X + 14} y={base ? 155 : 165} fontSize={size} data-label="damper">damper</text>
    {base ? <>
      <text x={125} y={208} {...middle} data-label="bench">bench</text>
      {Math.abs(move) >= 1.5 ? <Arrow x={SHAKE_X} from={REST_TOP + BLOCK_H} to={REST_TOP + BLOCK_H - move} colour="var(--moving)" /> : null}
      {Math.abs(PER_MM_BASE * benchMm) >= 1.5 ? <Arrow x={FLOOR_X} from={BENCH} to={surface} colour="var(--marker)" /> : null}
      <text x={SHAKE_X} y={80} {...middle} data-label="x">x</text>
      <text x={FLOOR_X} y={134} {...middle} data-label="y">y</text>
    </> : <>
      {forceN !== undefined || floorN !== undefined ? <line x1={222} x2={286} y1={ARROW_Y} y2={ARROW_Y} stroke="var(--muted)" strokeWidth={1} /> : null}
      {forceN !== undefined && Math.abs(per * forceN) >= 1.5 ? <g data-force={forceN.toFixed(3)}><Arrow x={SHAKE_X} from={ARROW_Y} to={ARROW_Y - per * forceN} colour="var(--marker)" /></g> : null}
      {floorN !== undefined && Math.abs(per * floorN) >= 1.5 ? <g data-floor={floorN.toFixed(3)}><Arrow x={FLOOR_X} from={ARROW_Y} to={ARROW_Y - per * floorN} colour="var(--moving)" /></g> : null}
      {forceN !== undefined ? <text x={SHAKE_X} y={40} {...middle} data-label="shaking">shaking</text> : null}
      {floorN !== undefined ? <text x={FLOOR_X} y={206} {...middle} data-label="floor">floor</text> : null}
      {markN !== undefined ? <g data-scale="true">
        <path d={`M5 8H15M10 8V${8 + per * markN}M5 ${8 + per * markN}H15`} stroke="var(--marker)" strokeWidth={1.5} fill="none" />
        <text x={20} y={10 + size * 0.7} fontSize={size} data-label="scale">{markN} N</text>
      </g> : null}
    </>}
  </g>;
}
