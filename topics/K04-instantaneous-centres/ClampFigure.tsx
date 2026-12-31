// K04 Concepts C7: the toggle clamp in two poses, with the centre I24 that its handle and its arm share. Still pictures; every point and number comes from
// model.ts through view.ts, and this file solves nothing.
import type { ReactNode } from 'react';
import { CLAMP } from './model';
import type { Vec } from './model';
import { CLAMP_DEGS, CLAMP_STAGE, clampAt, clampSentence, clampTitle, toStage } from './view';

const FONT = 13;
const towards = (p: Vec, q: Vec, length: number): Vec => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + ((q[0] - p[0]) / d) * length, p[1] + ((q[1] - p[1]) / d) * length]; };

function Pose({ deg }: { deg: number }) {
  const c = clampAt(deg);
  if (c.status !== 'valid') return null;
  const A = toStage([CLAMP.A[0] * 1000, CLAMP.A[1] * 1000]), D: Vec = [0, 0], B = toStage(c.B!), C = toStage(c.C!), J = toStage(c.J!), I = toStage(c.I24!), atPivot = c.sameSense === undefined;
  const grip = towards(A, towards(B, A, 2 * CLAMP.a * 1000), 52);
  const line = (p: Vec, q: Vec, stroke: string, width: number, dash?: string) => <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={stroke} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} />;
  const label = (p: Vec, dx: number, dy: number, text: ReactNode) => <text x={p[0] + dx} y={p[1] + dy} fontSize={FONT} fontWeight={700} textAnchor="middle" fill="var(--text)" stroke="var(--stage)" strokeWidth={3} paintOrder="stroke">{text}</text>;
  const foot = (p: Vec) => <path d={`M ${p[0]} ${p[1]} l -7 11 h 14 Z`} fill="var(--ground)" stroke="var(--text)" strokeWidth={0.8} />;
  const pin = (p: Vec, fixed: boolean) => <circle cx={p[0]} cy={p[1]} r={3} fill={fixed ? 'var(--text)' : 'var(--surface)'} stroke="var(--text)" strokeWidth={1.2} />;
  return <figure style={{ margin: 0, minWidth: 0 }} data-testid={`k04-clamp-${deg}`}>
    <svg viewBox={`${CLAMP_STAGE.x} ${CLAMP_STAGE.y} ${CLAMP_STAGE.w} ${CLAMP_STAGE.h}`} role="img" aria-label={`${clampTitle(deg)}. ${clampSentence(c)}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
      <rect x={CLAMP_STAGE.x} y={CLAMP_STAGE.y} width={CLAMP_STAGE.w} height={CLAMP_STAGE.h} fill="var(--stage)" />
      {foot(D)}{foot(A)}
      {line(A, grip, 'var(--moving)', 3)}{line(A, B, 'var(--moving)', 5)}
      {line(D, J, 'var(--output)', 5)}{line(D, C, 'var(--output)', 5)}{line(C, J, 'var(--output)', 2.5)}
      {line(B, C, 'var(--coupler)', 5)}
      {line(D, A, 'var(--text)', 1.2, '2 3')}
      {line(C, atPivot ? A : I, 'var(--accent)', 1.6, '6 4')}{line(C, B, 'var(--accent)', 1.6, '6 4')}
      {pin(D, true)}{pin(A, true)}{pin(B, false)}{pin(C, false)}
      <circle cx={J[0]} cy={J[1]} r={3.5} fill="var(--text)" />
      <circle cx={I[0]} cy={I[1]} r={5} fill="var(--accent)" stroke="var(--stage)" strokeWidth={1.2} data-testid={`k04-clamp-i24-${deg}`} />
      {label(D, 0, 23, 'O₄')}{label(A, 0, 23, 'O₂')}
      {atPivot ? label(A, 0, -9, 'I₂₄') : label(I, 6, -10, 'I₂₄')}
      {atPivot ? label(B, 0, -9, 'B') : label(B, 2, 14, 'B')}{label(C, 0, -9, 'C')}{label(J, atPivot ? 0 : -4, -9, 'jaw')}
      {label(grip, atPivot ? -2 : 0, -9, 'handle')}
    </svg>
    <figcaption><strong>{clampTitle(deg)}</strong><br />{clampSentence(c)}</figcaption>
  </figure>;
}

/** The two poses side by side, or one under the other where there is no room. */
export function ClampFigure() {
  return <div data-testid="k04-clamp" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 12 }}>
    {CLAMP_DEGS.map((deg) => <Pose key={deg} deg={deg} />)}
  </div>;
}
