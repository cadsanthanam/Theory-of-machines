// The drawing of C01: the disc cam, the follower in its guide, and the four curves with their names on leader lines. Drawing only: every
// position comes from the model through view.ts. Model millimetres are drawn with y upward; `u` is millimetres per screen pixel, so that
// labels keep their size on every screen.
import type { ReactNode } from 'react';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { CURVES, drawing, frame, plain, scaleBarMm } from './view';
import type { CurveKey, Settings } from './view';

export interface Box { readonly left: number; readonly right: number; readonly bottom: number; readonly top: number }
/** The view's box with room at the sides for the names of the curves. */
export function layout(s: Settings): Box {
  const f = frame(s), pad = 14;
  return { left: f.left - pad, right: f.right + pad, bottom: f.bottom, top: f.top };
}
export interface CamStageProps {
  readonly s: Settings;
  readonly thetaDeg: number;
  readonly u: number;
  /** Draw the base circle, the prime circle and the pitch curve, and name all four curves. */
  readonly curves?: boolean;
  /** Name the curves A to D instead, for a question. */
  readonly letters?: boolean;
  /** Follower positions to name. Where the follower is not at that cam angle, its tip is drawn there in outline. */
  readonly marks?: readonly { readonly deg: number; readonly text: string }[];
  readonly handle?: boolean;
  /** Write "O" and "C" beside the two centres. */
  readonly centreNames?: boolean;
}

const fixed = { vectorEffect: 'non-scaling-stroke' } as const;
const LETTER: Record<CurveKey, string> = { profile: 'A', pitch: 'B', base: 'C', prime: 'D' };

/** The follower's tip in outline where it is at another cam angle. */
function Ghost({ s, thetaDeg }: { s: Settings; thetaDeg: number }) {
  const d = drawing(s, thetaDeg), [x, y] = d.traceMm, line = { fill: 'none', stroke: 'var(--output)', strokeWidth: 2, strokeDasharray: '4 3', ...fixed };
  return <g data-follower="ghost">
    {s.tip === 'knife' ? <path d={`M${x} ${-y}L${x - 4} ${-y - 8}H${x + 4}Z`} {...line} />
      : s.tip === 'roller' ? <circle cx={x} cy={-y} r={d.rollerMm ?? 0} {...line} /> : <line x1={d.faceMm![0][0]} x2={d.faceMm![1][0]} y1={-y} y2={-y} {...line} />}
  </g>;
}
function Follower({ s, thetaDeg }: { s: Settings; thetaDeg: number }) {
  const d = drawing(s, thetaDeg), [x, y] = d.traceMm, flip = -y, rod = { stroke: 'var(--coupler)', strokeWidth: 4 };
  return <g data-follower="live">
    <line x1={x} x2={x} y1={s.tip === 'knife' ? flip - 8 : flip} y2={-d.rodTopMm} {...rod} />
    {s.tip === 'knife' ? <path d={`M${x} ${flip}L${x - 4} ${flip - 8}H${x + 4}Z`} fill="var(--coupler)" stroke="var(--coupler)" strokeWidth={1} {...fixed} /> : null}
    {d.rollerMm === undefined ? null : <><circle cx={x} cy={flip} r={d.rollerMm} fill="var(--stage)" stroke="var(--coupler)" strokeWidth={2.5} {...fixed} data-roller="true" />
      <circle cx={x} cy={flip} r={1.3} fill="var(--coupler)" /></>}
    {d.faceMm ? <line x1={d.faceMm[0][0]} x2={d.faceMm[1][0]} y1={flip} y2={flip} stroke="var(--coupler)" strokeWidth={5} {...fixed} data-face="true" /> : null}
  </g>;
}

export function CamStage({ s, thetaDeg, u, curves, letters, marks = [], handle, centreNames }: CamStageProps) {
  const d = drawing(s, thetaDeg), box = layout(s), size = 13 * u, names = curves || letters;
  const [cx, cy] = d.profile.centreMm, swept = -box.bottom - 6;
  const [g0, g1] = d.guideMm, x = d.lineXMm, bar = scaleBarMm(box.right - box.left);
  const circle = (c: { centreMm: readonly [number, number]; radiusMm: number }) => ({ cx: c.centreMm[0], cy: -c.centreMm[1], r: c.radiusMm });
  const onCircle = (c: { centreMm: readonly [number, number]; radiusMm: number }, deg: number) =>
    [c.centreMm[0] + c.radiusMm * Math.cos((deg * Math.PI) / 180), c.centreMm[1] + c.radiusMm * Math.sin((deg * Math.PI) / 180)] as const;
  // Each name has its own corner of the drawing, clear of every circle, with a leader to a point of its curve.
  const corner: Record<CurveKey, { at: readonly [number, number]; end: boolean; to: readonly [number, number] | null }> = {
    profile: { at: [box.right - 3 * u, swept + 4], end: true, to: onCircle(d.profile, 35) },
    prime: { at: [box.left + 3 * u, swept + 4], end: false, to: d.prime ? onCircle(d.prime, 145) : null },
    base: { at: [box.left + 3 * u, -swept - 2], end: false, to: onCircle(d.base, 215) },
    pitch: { at: [box.right - 3 * u, -swept - 2], end: true, to: d.pitch ? onCircle(d.pitch, 325) : null },
  };
  return <g data-stage="true">
    <circle {...circle(d.profile)} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={3} {...fixed} data-curve="profile" />
    {names ? <>
      <circle {...circle(d.base)} fill="none" stroke="var(--ground)" strokeWidth={1.2} {...fixed} data-curve="base" />
      {d.prime ? <circle {...circle(d.prime)} fill="none" stroke="var(--text)" strokeWidth={1.6} strokeDasharray="5 4" {...fixed} data-curve="prime" /> : null}
      {d.pitch ? <circle {...circle(d.pitch)} fill="none" stroke="var(--output)" strokeWidth={1.8} strokeDasharray="12 4 2 4" {...fixed} data-curve="pitch" /> : null}
    </> : null}
    {/* The guide the follower slides in, fixed to the frame. */}
    {[-1, 1].map((side) => <g key={side} stroke="var(--ground)" strokeWidth={1.5}>
      <line x1={x + side * 4} x2={x + side * 4} y1={-g0} y2={-g1} {...fixed} />
      {[0, 0.5, 1].map((k) => <line key={k} x1={x + side * 4} x2={x + side * 8} y1={-(g0 + k * (g1 - g0))} y2={-(g0 + k * (g1 - g0)) + 4} {...fixed} />)}
    </g>)}
    {s.lineMm !== 0 ? <g data-line-offset={s.lineMm}>
      <line x1={x} x2={x} y1={-box.top} y2={-box.bottom - 6} stroke="var(--muted)" strokeWidth={1} strokeDasharray="3 4" {...fixed} />
      <line x1={0} x2={0} y1={-box.top} y2={-box.bottom - 6} stroke="var(--muted)" strokeWidth={1} strokeDasharray="1 5" {...fixed} />
      <text x={x / 2} y={-box.top - 4 * u} fontSize={size} textAnchor="middle" data-label="line">{s.lineMm < 0 ? '← ' : ''}{plain(Math.abs(s.lineMm))} mm{s.lineMm > 0 ? ' →' : ''}</text>
    </g> : null}
    <Follower s={s} thetaDeg={thetaDeg} />
    {marks.map((m) => {
      const [mx, my] = drawing(s, m.deg).traceMm, room = (s.tip === 'roller' ? s.rollerMm : 6) + 4 * u;
      return <g key={m.text}>
        {Math.abs(m.deg - thetaDeg) > 1e-9 ? <Ghost s={s} thetaDeg={m.deg} /> : null}
        <text x={mx + room} y={-my - 2 * u} fontSize={size} data-label={m.text}>{m.text}</text>
      </g>;
    })}
    <circle cx={d.contactMm[0]} cy={-d.contactMm[1]} r={3 * u} fill="var(--output)" data-contact="true" />
    {/* O, the turning centre, fixed to the frame; C, the centre of the disc. */}
    <circle cx={0} cy={0} r={4.5 * u} fill="var(--stage)" stroke="var(--ground)" strokeWidth={2} {...fixed} data-point="O" />
    <circle cx={0} cy={0} r={1.5 * u} fill="var(--ground)" />
    <path d={`M${cx - 4 * u} ${-cy}H${cx + 4 * u}M${cx} ${-cy - 4 * u}V${-cy + 4 * u}`} stroke="var(--text)" strokeWidth={1.5} fill="none" {...fixed} data-point="C" />
    {centreNames ? <g fontSize={size} data-centre-names="true">
      <text x={-8 * u} y={-4 * u} textAnchor="end">O</text>
      <text x={cx + 8 * u} y={-cy + 12 * u}>C</text>
    </g> : null}
    {handle ? <circle cx={d.handleMm[0]} cy={-d.handleMm[1]} r={7 * u} fill="var(--marker)" stroke="var(--stage)" strokeWidth={1.5} {...fixed} data-handle="true" /> : null}
    {names ? CURVES.map(({ key, name }) => {
      const c = corner[key];
      if (!c.to) return null;
      const text = letters ? LETTER[key] : name, half = (text.length * 7 * u) / 2, fromX = c.end ? c.at[0] - half : c.at[0] + half;
      return <g key={key} data-name={key}>
        <line x1={fromX} y1={-(c.at[1] + (c.at[1] > 0 ? -4 * u : 12 * u))} x2={c.to[0]} y2={-c.to[1]} stroke="var(--muted)" strokeWidth={1} {...fixed} />
        <text x={c.at[0]} y={-c.at[1]} fontSize={size} textAnchor={c.end ? 'end' : 'start'} data-label={key}>{text}</text>
      </g>;
    }) : null}
    <g data-scale={bar}>
      <path d={`M${-bar / 2} ${-box.bottom + 14 * u}H${bar / 2}M${-bar / 2} ${-box.bottom + 10 * u}v${8 * u}M${bar / 2} ${-box.bottom + 10 * u}v${8 * u}`} stroke="var(--text)" strokeWidth={1.5} fill="none" {...fixed} />
      <text x={0} y={-box.bottom + 32 * u} fontSize={size} textAnchor="middle" data-label="scale">{bar} mm</text>
    </g>
  </g>;
}

export const viewBoxOf = (box: Box, u: number) => `${box.left} ${-(box.top + 20 * u)} ${box.right - box.left} ${box.top - box.bottom + 20 * u + 40 * u}`;

export interface CamDrawingProps extends Omit<CamStageProps, 'u'> {
  readonly label: string;
  readonly testId?: string;
  readonly children?: ReactNode;
  readonly onPointer?: React.SVGProps<SVGSVGElement>;
}
/** One drawing of the cam, measured when it appears, so that its labels are readable. */
export function CamDrawing({ label, testId, onPointer, ...stage }: CamDrawingProps) {
  const box = layout(stage.s), { svg, u } = useStageScale(box.right - box.left);
  return <svg ref={svg} className="vel-stage c01-cam" viewBox={viewBoxOf(box, u)} role="img" aria-label={label} data-testid={testId} data-theta={stage.thetaDeg.toFixed(2)} {...onPointer}>
    <CamStage {...stage} u={u} />
  </svg>;
}
