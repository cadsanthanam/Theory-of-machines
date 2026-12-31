// The drawings of D06: the press (flywheel with its motor, crank, ram, punch, plate and die), the section of a punch going through a plate,
// the time line of one cycle, and the three energy bars. Drawing only: the pose and the numbers come from view.ts and the model. Sizes meant for
// the screen are multiplied by `u`, the stage units per screen pixel, so labels and line widths keep their size on every screen.
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { fig, sig } from './view';
import type { Bar, PressPose } from './view';

const STAGE = { width: 320, height: 300 } as const;
const rad = (deg: number) => (deg * Math.PI) / 180;

/** One millimetre of the press in stage units: the 100 mm stroke is 90 units. */
const MM = 0.9;
/** The top of the plate, and the axis of the ram. */
const PLATE = 208, RAM_X = 236;

/** A disc with a mark turned counter-clockwise to an angle. */
function Disc({ x, y, r, deg, u, mark }: { x: number; y: number; r: number; deg: number; u: number; mark: string }) {
  const at = (share: number) => [x + share * r * Math.cos(rad(deg)), y - share * r * Math.sin(rad(deg))] as const;
  const [ex, ey] = at(0.82), [dx, dy] = at(0.66);
  return <g data-disc={mark} data-angle={deg}>
    <circle cx={x} cy={y} r={r} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2.5 * u} />
    <line x1={x} y1={y} x2={ex} y2={ey} stroke="var(--ground)" strokeWidth={3.5 * u} strokeLinecap="round" />
    <circle cx={dx} cy={dy} r={Math.min(6, r * 0.2) * u} fill="var(--marker)" stroke="var(--stage)" strokeWidth={1.2 * u} />
    <circle cx={x} cy={y} r={4 * u} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5 * u} />
  </g>;
}

export function PressDrawing({ pose, label, testId }: { pose: PressPose; label: string; testId?: string }) {
  const { svg, u } = useStageScale(STAGE.width);
  const halo = { stroke: 'var(--stage)', strokeWidth: 3.5 * u, paintOrder: 'stroke' as const, strokeLinejoin: 'round' as const };
  const word = (text: string, x: number, y: number, anchor: 'start' | 'middle' | 'end' = 'middle') =>
    <text x={x} y={y} fontSize={13 * u} textAnchor={anchor} fill="var(--text)" {...halo}>{text}</text>;
  const t = pose.thicknessMm * MM, half = (pose.holeMm * MM) / 2;
  const nose = PLATE + pose.ramBelowPlateMm * MM;
  // The slug goes down with the punch while it cuts, then drops away; a new blank stands ready before the ram comes down again.
  const slug = pose.punching ? Math.max(0, pose.ramBelowPlateMm) * MM : pose.crankDeg > 270 ? 0 : null;
  const ramTop = nose - 58;
  return <svg ref={svg} className="vel-stage d06-press" viewBox={`0 0 ${STAGE.width} ${STAGE.height}`} role="img" aria-label={label} data-testid={testId}
    data-flywheel-angle={pose.flywheelDeg} data-crank-angle={pose.crankDeg} data-punching={pose.punching}>
    {/* The motor and its belt drive the flywheel. */}
    <rect x={8} y={118} width={52} height={36} rx={5} fill="var(--surface)" stroke="var(--ground)" strokeWidth={2 * u} />
    <circle cx={34} cy={136} r={8} fill="none" stroke="var(--ground)" strokeWidth={2 * u} />
    <path d="M34 128L72 33M34 144L92 133" fill="none" stroke="var(--muted)" strokeWidth={1.5 * u} />
    {word('motor', 34, 174)}
    <Disc x={88} y={82} r={52} deg={pose.flywheelDeg} u={u} mark="flywheel" />
    {word('flywheel', 88, 22)}
    <Disc x={RAM_X} y={52} r={24} deg={pose.crankDeg} u={u} mark="crank" />
    {word('crank', RAM_X, 18)}
    {/* A gear between the two shafts, shown only as a dashed line: nine turns to one. */}
    <path d={`M140 82L${RAM_X - 24} 52`} stroke="var(--muted)" strokeWidth={1.5 * u} strokeDasharray={`${4 * u} ${3 * u}`} />
    {word('9 : 1', 176, 56)}
    {/* The guides of the ram. */}
    {[-22, 22].map((dx) => <line key={dx} x1={RAM_X + dx} x2={RAM_X + dx} y1={86} y2={156} stroke="var(--ground)" strokeWidth={4 * u} />)}
    <g data-ram={pose.ramBelowPlateMm}>
      <rect x={RAM_X - 17} y={ramTop} width={34} height={28} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2 * u} />
      <rect x={RAM_X - half} y={ramTop + 28} width={2 * half} height={30} fill="var(--moving)" />
    </g>
    {/* The plate, with its hole, over the die. */}
    {[RAM_X - 70, RAM_X + half].map((x) => <rect key={x} x={x} y={PLATE} width={70 - half} height={t} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5 * u} />)}
    {slug === null ? null : <rect data-slug="true" x={RAM_X - half} y={PLATE + slug} width={2 * half} height={t} fill="var(--marker)" fillOpacity={0.45} stroke="var(--marker)" strokeWidth={1.5 * u} />}
    {[RAM_X - 70, RAM_X + half + 2].map((x) => <rect key={x} x={x} y={PLATE + t + 1} width={68 - half} height={30} fill="var(--ground)" fillOpacity={0.3} stroke="var(--ground)" strokeWidth={1.5 * u} />)}
    {word('punch', RAM_X - 30, 190, 'end')}
    {word('plate', RAM_X - 78, PLATE + t / 2 + 4 * u, 'end')}
    {word('die', RAM_X - 78, PLATE + t + 24, 'end')}
    {word(`plate ${fig(pose.thicknessMm, 0)} mm, hole ${fig(pose.holeMm, 0)} mm`, STAGE.width / 2, 288)}
  </svg>;
}

const SECTION = { width: 320, height: 200 } as const;
/** A section of a round punch going through a flat plate: the wall of the hole, which is what is cut, is marked. Drawn to one scale. */
export function PunchSection({ holeMm, thicknessMm, label }: { holeMm: number; thicknessMm: number; label: string }) {
  const { svg, u } = useStageScale(SECTION.width);
  const halo = { stroke: 'var(--stage)', strokeWidth: 3.5 * u, paintOrder: 'stroke' as const, strokeLinejoin: 'round' as const };
  const word = (text: string, x: number, y: number, anchor: 'start' | 'middle' | 'end' = 'middle') =>
    <text x={x} y={y} fontSize={13 * u} textAnchor={anchor} fill="var(--text)" {...halo}>{text}</text>;
  const mm = 3.5, half = (holeMm * mm) / 2, t = thicknessMm * mm, cx = 140, top = 88, travel = t * 0.45;
  const dim = { stroke: 'var(--muted)', strokeWidth: 1.2 * u }, tick = 5 * u;
  return <svg ref={svg} className="vel-stage d06-section" viewBox={`0 0 ${SECTION.width} ${SECTION.height}`} role="img" aria-label={label}>
    <rect x={cx - half} y={20} width={2 * half} height={top + travel - 20} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2 * u} data-punch="true" />
    {[cx - half - 80, cx + half].map((x) => <rect key={x} x={x} y={top} width={80} height={t} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5 * u} />)}
    <rect x={cx - half} y={top + travel} width={2 * half} height={t} fill="var(--marker)" fillOpacity={0.35} stroke="var(--marker)" strokeWidth={1.5 * u} data-slug="true" />
    {[cx - half, cx + half].map((x) => <line key={x} x1={x} x2={x} y1={top} y2={top + t} stroke="var(--error)" strokeWidth={4 * u} data-cut="true" />)}
    {word('punch', cx, 38)}
    <line x1={cx - half} x2={cx + half} y1={62} y2={62} {...dim} />
    {[cx - half, cx + half].map((x) => <line key={x} x1={x} x2={x} y1={62 - tick} y2={62 + tick} {...dim} />)}
    {word(`d = ${fig(holeMm, 0)} mm`, cx, 57)}
    <line x1={cx + half + 88} x2={cx + half + 88} y1={top} y2={top + t} {...dim} />
    {[top, top + t].map((y) => <line key={y} x1={cx + half + 88 - tick} x2={cx + half + 88 + tick} y1={y} y2={y} {...dim} />)}
    {word('t =', cx + half + 112, top + t / 2 - 5)}
    {word(`${fig(thicknessMm, 0)} mm`, cx + half + 112, top + t / 2 + 15)}
    <path d={`M${cx + half} ${top + t - 4}L${cx + 92} 158`} stroke="var(--error)" strokeWidth={1.5 * u} fill="none" />
    {word('cut surface', cx + 96, 176)}
    {word('slug', cx - 8, top + travel + t + 22)}
  </svg>;
}

const LINE = { width: 320, height: 104 } as const;
/** One cycle as a line of time: the punch shaded, the rest the motor refilling the flywheel. */
export function CycleLine({ punchS, cycleS, label }: { punchS: number; cycleS: number; label: string }) {
  const { svg, u } = useStageScale(LINE.width);
  const halo = { stroke: 'var(--stage)', strokeWidth: 3.5 * u, paintOrder: 'stroke' as const, strokeLinejoin: 'round' as const };
  const word = (text: string, x: number, y: number, anchor: 'start' | 'middle' | 'end' = 'middle') =>
    <text x={x} y={y} fontSize={13 * u} textAnchor={anchor} fill="var(--text)" {...halo}>{text}</text>;
  const left = 14, right = LINE.width - 14, split = left + ((right - left) * punchS) / cycleS;
  return <svg ref={svg} className="vel-stage d06-line" viewBox={`0 0 ${LINE.width} ${LINE.height}`} role="img" aria-label={label}>
    <rect x={split} y={40} width={right - split} height={24} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={1.5 * u} />
    <rect x={left} y={40} width={split - left} height={24} fill="var(--marker)" stroke="var(--text)" strokeWidth={1.5 * u} data-punch="true" />
    {word('punching', left, 24, 'start')}
    <line x1={(left + split) / 2} x2={(left + split) / 2} y1={28} y2={40} stroke="var(--muted)" strokeWidth={1.2 * u} />
    <text x={(split + right) / 2} y={57} fontSize={13 * u} textAnchor="middle" fill="var(--text)">motor refills the flywheel</text>
    {[[left, '0 s', 'start'], [split, `${fig(punchS, 2)} s`, 'start'], [right, `${sig(cycleS).replace(/\.0+$/, '')} s`, 'end']].map(([x, text, anchor]) => <g key={text as string}>
      <line x1={x as number} x2={x as number} y1={64} y2={72} stroke="var(--muted)" strokeWidth={1.2 * u} />
      {word(text as string, x === split ? split + 16 : (x as number), 90, anchor as 'start' | 'end')}
    </g>)}
  </svg>;
}

/** The energy of one hole and who gives it, to one scale. A bar that is `hidden` keeps its place, with no number and no length. */
export function EnergyBars({ bars, maxJ, hidden = [], hiddenText = 'hidden until you guess or try it', testId }: { bars: readonly Bar[]; maxJ: number; hidden?: readonly string[]; hiddenText?: string; testId?: string }) {
  return <ul className="d06-bars" aria-label="Energy of one hole, to one scale" data-testid={testId}>
    {bars.map((b) => {
      const shown = !hidden.includes(b.id);
      return <li key={b.id} data-bar={b.id}>
        <span>{b.label}</span><strong>{shown ? `${sig(b.valueJ)} J` : hiddenText}</strong>
        <span className="d06-track" aria-hidden="true"><span className={`d06-fill d06-fill-${b.id}`} style={{ width: shown ? `${Math.min(100, (100 * b.valueJ) / maxJ)}%` : 0 }} /></span>
      </li>;
    })}
  </ul>;
}
