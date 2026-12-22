// G07 drawings: flat views of three kinds of pair and of two shafts in space. Every position comes from view.ts; nothing is solved here.
// No teeth are drawn, because their true shape cannot be shown in these views. Lines on a pitch surface are tooth centre lines and are labelled so.
import type { ReactNode } from 'react';
import { halo } from '../../src/shared/kinematics/ArrowKit';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { TurnArrow } from '../../src/shared/gears/TurnArrow';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { CONE, drawBevel, drawHelical, drawWorm, fig, project } from './view';
import type { Bevel, Helical, Layout, Worm } from './view';

const seg = (a: Vec, b: Vec) => ({ x1: a[0], y1: -a[1], x2: b[0], y2: -b[1] });
const poly = (p: readonly Vec[]) => 'M' + p.map(([x, y]) => `${x.toFixed(3)} ${(-y).toFixed(3)}`).join('L');
/** Room around the drawing in screen pixels, for its labels. */
interface Space { readonly left: number; readonly right: number; readonly top: number; readonly bottom: number }
interface StageProps { readonly name: string; readonly says: string; readonly caption: string; /** Left, right, bottom and top of the drawing in its own units, y up. */ readonly area: readonly [number, number, number, number]; readonly space: Space; readonly children: (u: number) => ReactNode }
/** One view: a labelled drawing with a caption that says what the view is and what it is not. */
function Stage({ name, says, caption, area: [x0, x1, y0, y1], space, children }: StageProps) {
  // The scale is found for a stage of width 1 and then solved for the drawing, because the room for labels is in pixels and the drawing is in its own units.
  const { svg, u: one } = useStageScale(1), px = 1 / one, u = (x1 - x0) / Math.max(120, px - space.left - space.right);
  const box = [x0 - space.left * u, -y1 - space.top * u, px * u, y1 - y0 + (space.top + space.bottom) * u].map((v) => v.toFixed(4)).join(' ');
  return <figure className="gear-figure g07-view" data-view={name}><svg ref={svg} viewBox={box} role="img" aria-label={says}>{children(u)}</svg><figcaption>{caption}</figcaption></figure>;
}
function Label({ at: [x, y], u, children, anchor = 'middle', bold = true }: { at: Vec; u: number; children: ReactNode; anchor?: 'start' | 'middle' | 'end'; bold?: boolean }) {
  return <text x={x} y={-y} fontSize={13 * u} fontWeight={bold ? 600 : 400} textAnchor={anchor} fill="var(--text)" {...halo(u)}>{children}</text>;
}
const Centre = ({ a, b, u }: { a: Vec; b: Vec; u: number }) => <line {...seg(a, b)} stroke="var(--ground)" strokeWidth={1.4 * u} strokeDasharray={`${10 * u} ${3 * u} ${2 * u} ${3 * u}`} data-line="shaft" />;
/** A dimension line with a tick at each end. */
function Dim({ a, b, u }: { a: Vec; b: Vec; u: number }) {
  return <g stroke="var(--text)" strokeWidth={1.2 * u} data-line="dimension"><line {...seg(a, b)} />{[a, b].map((p, i) => <line key={i} {...seg([p[0] - 4 * u, p[1] - 4 * u], [p[0] + 4 * u, p[1] + 4 * u])} />)}</g>;
}
function Arc({ from, to, r, u }: { from: number; to: number; r: number; u: number }) {
  const at = (t: number): Vec => [r * Math.cos(t), r * Math.sin(t)];
  return <path d={poly(Array.from({ length: 25 }, (_, i) => at(from + ((to - from) * i) / 24)))} fill="none" stroke="var(--marker)" strokeWidth={2 * u} data-arc="true" />;
}
function PitchPoint({ at: [x, y], u, side }: { at: Vec; u: number; side: Vec }) {
  return <g data-pitch-point="true"><circle cx={x} cy={-y} r={4.5 * u} fill="var(--accent)" stroke="var(--surface)" strokeWidth={1.4 * u} /><Label at={[x + side[0] * u, y + side[1] * u]} u={u}>P</Label></g>;
}
function Circle({ c: [x, y], r, u, colour }: { c: Vec; r: number; u: number; colour: string }) {
  return <g data-circle="pitch"><circle cx={x} cy={-y} r={r} fill="var(--surface)" stroke={colour} strokeWidth={2 * u} strokeDasharray={`${7 * u} ${4 * u}`} /><path d={`M${x - 5 * u} ${-y}h${10 * u}M${x} ${-y - 5 * u}v${10 * u}`} stroke="var(--text)" strokeWidth={1.6 * u} /></g>;
}

/** Two shafts in space, seen from above and from the front. The two views are lined up, so a point has the same distance across in both. */
export function ShaftViews({ layout, caption = 'Two views of the same two shafts, lined up one above the other. The thin lines are the centre lines of the shafts. The gears are not drawn.' }: { layout: Layout; caption?: string }) {
  const views = (['top', 'front'] as const).map((v) => ({ v, drawn: project(layout, v) }));
  const xs = views.flatMap(({ drawn }) => drawn.flatMap((s) => [s.c[0], s.d[0]])), x0 = Math.min(...xs, -120), x1 = Math.max(...xs, 120);
  const sized = views.map(({ v, drawn }) => { const ys = drawn.flatMap((s) => [s.c[1], s.d[1]]); return { v, drawn, low: Math.min(...ys, -40), high: Math.max(...ys, 40) }; });
  const gap = 56, [top, front] = sized as [(typeof sized)[0], (typeof sized)[0]], stacked = front.high - top.low;
  const words = (v: 'top' | 'front') => (v === 'top' ? top : front).drawn.map((s) => { const dx = Math.abs(s.b[0] - s.a[0]), dy = Math.abs(s.b[1] - s.a[1]); return `shaft ${s.name} ${s.endOn ? 'is seen end-on' : dy < 1e-6 ? 'runs left to right' : dx < 1e-6 ? 'runs up the page' : 'runs at a slant'} and passes ${fig(s.c[0], 0)} mm across, ${fig(s.c[1], 0)} mm up, and ${fig(s.d[0], 0)} mm across, ${fig(s.d[1], 0)} mm up`; }).join('; ');
  return <Stage name="shafts" caption={caption} says={`Two views of two shafts. From above: ${words('top')}. From the front: ${words('front')}.`} area={[x0, x1, front.low, stacked + top.high]} space={{ left: 24, right: 24, top: 34 + gap, bottom: 14 }}>{(u) => { const shift = { top: stacked + gap * u, front: 0 }; return <>
    {sized.map(({ v, drawn, high }) => { const up = shift[v], lift = ([x, y]: Vec): Vec => [x, y + up]; return <g key={v} data-projection={v}>
      <Label at={[x0 - 16 * u, high + up + 14 * u]} u={u} anchor="start" bold={false}>{v === 'top' ? 'Seen from above' : 'Seen from the front'}</Label>
      {drawn.map((s, i) => { const colour = i ? 'var(--output)' : 'var(--moving)', [x, y] = lift(s.b);
        if (s.endOn) return <g key={s.name} data-shaft={s.name}><circle cx={x} cy={-y} r={8 * u} fill="var(--surface)" stroke={colour} strokeWidth={3 * u} /><circle cx={x} cy={-y} r={2 * u} fill="var(--text)" /><Label at={[x + 18 * u, y + 8 * u]} u={u}>{s.name}</Label></g>;
        const n = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), side: Vec = [(-(s.b[1] - s.a[1]) / n) * 15 * u, ((s.b[0] - s.a[0]) / n) * 15 * u];
        return <g key={s.name} data-shaft={s.name}><line {...seg(lift(s.a), lift(s.b))} stroke={colour} strokeWidth={8 * u} strokeLinecap="round" opacity={0.55} /><Centre a={lift(s.c)} b={lift(s.d)} u={u} /><Label at={[x + side[0], y + side[1] - 4 * u]} u={u}>{s.name}</Label></g>; })}
    </g>; })}
    <line {...seg([x0, front.high + 40 * u], [x1, front.high + 40 * u])} stroke="var(--border)" strokeWidth={1.2 * u} data-line="divider" />
  </>; }}</Stage>;
}

export function HelicalViews({ s, turned = [0, 0], running = false }: { s: Helical; turned?: readonly [number, number]; running?: boolean }) {
  const { r1, r2, distance: a, frame, strip } = drawHelical(s), { width: w, height: h, beta } = strip, gap = w * 0.12, name = fig(beta * (180 / Math.PI), 2) + '°';
  const mark = (c: Vec, r: number, angle: number, colour: string, u: number) => <line {...seg(c, [c[0] + r * Math.cos(angle), c[1] + r * Math.sin(angle)])} stroke={colour} strokeWidth={3 * u} data-mark={angle.toFixed(4)} />;
  const next: Vec = [w / 2 + strip.pitch, h / 2], foot: Vec = [next[0] - strip.normalPitch * Math.cos(beta), next[1] + strip.normalPitch * Math.sin(beta)], reach = h * 0.3, low = h * 0.27, across: Vec = [w / 2 + (low - h / 2) * Math.tan(beta), low];
  return <div className="g07-views">
    <Stage name="along-shafts" says={`Seen along the shafts: the pitch circles of a driver with ${s.z1} teeth and a driven gear with ${s.z2} teeth touch at the pitch point P. The shafts are ${fig(a, 2)} mm apart.`}
      caption="Seen along the two shafts, to scale. The dashed circles are the pitch circles. The teeth are not drawn."
      area={[frame.left, frame.right, -frame.radius, frame.radius]} space={{ left: 12, right: 12, top: 10, bottom: 12 }}>{(u) => <>
      <Circle c={[0, 0]} r={r1} u={u} colour="var(--moving)" /><Circle c={[a, 0]} r={r2} u={u} colour="var(--output)" />
      {mark([0, 0], r1, Math.PI / 2 + turned[0], 'var(--moving)', u)}{mark([a, 0], r2, Math.PI / 2 + turned[1], 'var(--output)', u)}
      {running ? <><TurnArrow centreMm={[0, 0]} radiusMm={r1 * 0.6} sense={1} u={u} /><TurnArrow centreMm={[a, 0]} radiusMm={r2 * 0.6} sense={-1} u={u} colour="var(--output)" /></> : null}
      <Dim a={[0, 0]} b={[a, 0]} u={u} />{/* The label lies in the larger gear, where there is always room for it. */}<Label at={[r1 + (r2 < r1 ? -12 : 12) * u, 8 * u]} u={u} anchor={r2 < r1 ? 'end' : 'start'}>{`a = ${fig(a, 2)} mm`}</Label><PitchPoint at={[r1, 0]} u={u} side={[r2 < r1 ? -10 : 10, -18]} />
    </>}</Stage>
    <Stage name="unrolled" says={beta > 0 ? `Strips of the two pitch cylinders unrolled flat. The tooth lines of the driver lean to the right at ${name} to the shaft, and those of the driven gear lean to the left at the same angle.` : 'Strips of the two pitch cylinders unrolled flat. The tooth lines of both gears run straight along the shaft.'}
      caption="A strip of each pitch cylinder, unrolled flat, with the shaft direction up the page. The lines are the centre lines of the teeth, at their true angle and spacing. The height of the strip is not the width of the gear."
      area={[0, 2 * w + gap, 0, h]} space={{ left: 10, right: 10, top: 26, bottom: 26 }}>{(u) => <>
      {[strip.driver, strip.driven].map((lines, i) => <g key={i} transform={`translate(${i * (w + gap)} 0)`} data-strip={i ? 'driven' : 'driver'}>
        <rect x={0} y={-h} width={w} height={h} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.4 * u} />
        {lines.map(([p, q], k) => <line key={k} {...seg(p, q)} stroke={i ? 'var(--output)' : 'var(--moving)'} strokeWidth={2.4 * u} data-line="tooth" />)}
        <Centre a={[w / 2, 0]} b={[w / 2, h]} u={u} />
        {beta > 0 ? <g transform={`translate(${w / 2} ${-h / 2})`}><Arc from={Math.PI / 2} to={Math.PI / 2 - (i ? -1 : 1) * beta} r={reach} u={u} /></g> : null}
        {beta > 0 ? <Label at={[w / 2 + (i ? -1 : 1) * reach * Math.sin(beta / 2) * 1.1, h / 2 + reach + 7 * u]} u={u}>β</Label> : null}
        <Label at={[w / 2, h + 10 * u]} u={u}>{i ? beta > 0 ? 'Driven, left-hand' : 'Driven gear' : beta > 0 ? 'Driver, right-hand' : 'Driver'}</Label>
      </g>)}
      <Dim a={across} b={[across[0] + strip.pitch, low]} u={u} />{beta > 0 ? <line {...seg(foot, next)} stroke="var(--marker)" strokeWidth={2 * u} data-line="normal-pitch" /> : null}
      <Label at={[across[0] + strip.pitch / 2, low - 16 * u]} u={u}>π × mt</Label>{beta > 0 ? <Label at={[(foot[0] + next[0]) / 2, h / 2 - 15 * u]} u={u}>π × mn</Label> : null}
    </>}</Stage>
  </div>;
}

export function BevelViews({ s }: { s: Bevel }) {
  const { g1, g2, sigma, at, cone1, cone2, r1, r2 } = drawBevel(s), d = (x: number) => fig(x * (180 / Math.PI), 2) + '°', apart = CONE * 2.2;
  return <div className="g07-views">
    <Stage name="section" says={`A cut through both shafts. Two pitch cones share the point O and one edge. Cone 1 has a cone angle of ${d(g1)}, cone 2 has ${d(g2)}, and the shafts meet at ${d(sigma)}.`}
      caption="A cut through both shafts. The triangles are the two pitch cones. The angles and the proportions are true, but no module is set, so there is no size. The teeth are not drawn."
      area={[-CONE * 1.02, CONE * 1.3, -CONE * 1.02, CONE * 1.3]} space={{ left: 6, right: 14, top: 8, bottom: 8 }}>{(u) => <>
      <path d={poly(cone2) + 'Z'} fill="var(--surface)" stroke="var(--output)" strokeWidth={2 * u} strokeLinejoin="round" data-cone="2" /><path d={poly(cone1) + 'Z'} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2 * u} strokeLinejoin="round" data-cone="1" />
      <Centre a={[0, 0]} b={at(0, CONE * 1.2)} u={u} /><Centre a={[0, 0]} b={at(sigma, CONE * 1.2)} u={u} />
      <line {...seg([0, 0], at(g1))} stroke="var(--accent)" strokeWidth={3.5 * u} data-line="contact" />
      <Arc from={0} to={sigma} r={CONE * 0.2} u={u} /><Arc from={0} to={g1} r={CONE * 0.52} u={u} /><Arc from={g1} to={sigma} r={CONE * 0.44} u={u} />
      <Label at={at(sigma / 2, CONE * 0.29)} u={u}>Σ</Label><Label at={at(g1 / 2, CONE * 0.66)} u={u}>γ1</Label><Label at={at(g1 + g2 / 2, CONE * 0.56)} u={u}>γ2</Label>
      <Label at={[at(0, CONE * 1.27)[0], 4 * u]} u={u}>1</Label><Label at={at(sigma, CONE * 1.25)} u={u}>2</Label><Label at={[-10 * u, -14 * u]} u={u}>O</Label>
    </>}</Stage>
    <Stage name="ends" says={`The pitch circles at the wide ends of the two cones, each seen along its own shaft. Their radii are in the ratio ${s.z1} to ${s.z2}.`}
      caption="The wide end of each cone, seen along its own shaft. The two circles are to the same scale. Their radii are in the ratio of the tooth counts. They are two separate views, so nothing here shows which way the gears turn."
      area={[-CONE, apart + CONE, -CONE, CONE]} space={{ left: 6, right: 6, top: 6, bottom: 24 }}>{(u) => <>
      <Circle c={[0, 0]} r={r1} u={u} colour="var(--moving)" /><Circle c={[apart, 0]} r={r2} u={u} colour="var(--output)" />
      <Label at={[0, -CONE - 14 * u]} u={u}>{`1: driver, ${s.z1} teeth`}</Label><Label at={[apart, -CONE - 14 * u]} u={u}>{`2: driven, ${s.z2} teeth`}</Label>
    </>}</Stage>
  </div>;
}

export function WormViews({ s }: { s: Worm }) {
  const w = drawWorm(s), half = Math.max(w.wheel, w.length / 2), lambda = fig(w.leadAngle * (180 / Math.PI), 2) + '°', single = s.starts === 1, starts = `${s.starts} ${single ? 'start' : 'starts'}`;
  return <div className="g07-views">
    <Stage name="along-wheel" says={`Seen along the shaft of the wheel: the pitch circle of a wheel with ${s.z} teeth, and above it a worm with ${starts}. The shafts cross at 90° and stay ${fig(w.a, 2)} mm apart.`}
      caption="Seen along the shaft of the wheel, to scale. The lines on the worm are the near halves of its thread lines at the pitch diameter; one thread is thicker. The teeth are not drawn, and the length of the worm is not a design size."
      area={[-half, half, -w.wheel, w.tallest]} space={{ left: 12, right: 12, top: 8, bottom: 8 }}>{(u) => <>
      <Circle c={[0, 0]} r={w.wheel} u={u} colour="var(--output)" />
      <rect x={-w.length / 2} y={-(w.a + w.r)} width={w.length} height={2 * w.r} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2 * u} data-worm={(2 * w.r).toFixed(3)} />
      {w.threads.map((t, i) => <path key={i} d={poly(t.points)} fill="none" stroke="var(--moving)" strokeWidth={(t.first ? 3.4 : 1.4) * u} data-thread={t.first ? 'first' : 'other'} />)}
      <Centre a={[-w.length / 2 - 8 * u, w.a]} b={[w.length / 2 + 8 * u, w.a]} u={u} />
      <Dim a={[0, 0]} b={[0, w.a]} u={u} /><Label at={[10 * u, w.wheel * 0.5]} u={u} anchor="start">{`${fig(w.a, 2)} mm`}</Label><PitchPoint at={[0, w.wheel]} u={u} side={[-12, -18]} />
      <Label at={[0, -w.wheel * 0.45]} u={u}>{`Wheel, ${s.z} teeth`}</Label>
    </>}</Stage>
    <Stage name="worm-unrolled" says={`One turn of the worm's pitch cylinder, unrolled flat. It is ${fig(w.round, 2)} mm long and the thread rises by the lead, ${fig(w.lead, 2)} mm. The lead angle is ${lambda}.`}
      caption="One turn of the worm at its pitch diameter, unrolled flat, with the shaft of the worm up the page. The thick line is one thread. Along it you go once round the worm and rise by one lead."
      area={[0, w.widest, 0, w.lead]} space={{ left: 12, right: 12, top: single ? 42 : 26, bottom: 30 }}>{(u) => <>
      <rect x={0} y={-w.lead} width={w.round} height={w.lead} fill="var(--surface)" stroke="var(--border)" strokeWidth={1.4 * u} />
      {w.unrolled.map((t, i) => <line key={i} {...seg(t.line[0], t.line[1])} stroke="var(--moving)" strokeWidth={(t.first ? 3.6 : 1.6) * u} data-thread={t.first ? 'first' : 'other'} />)}
      <Arc from={0} to={w.leadAngle} r={w.round * 0.55} u={u} />{/* One start leaves no room under the thread for the letter. */}<Label at={single ? [w.round * 0.55, w.lead + 6 * u] : [w.round * 0.7, w.lead * 0.35 - 5 * u]} u={u}>λ</Label>
      <Dim a={[0, -8 * u]} b={[w.round, -8 * u]} u={u} /><Label at={[w.round / 2, -25 * u]} u={u}>{`π × d1 = ${fig(w.round, 2)} mm`}</Label>
      <Label at={[w.round, w.lead + (single ? 24 : 8) * u]} u={u} anchor="end">{`lead = ${fig(w.lead, 2)} mm`}</Label>
    </>}</Stage>
  </div>;
}
