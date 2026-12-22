// M03 Experiment, "Turn the crank / Fix a different link / Change a length" (chapter SSOT M03, sections 4 and 4A: X1, X8).
// One screen: one instruction, the stage, one handle, one observation after an action, five controls; where the links line up, one more button (motion.ts).
// Every pose and classification comes from model.ts; this file draws and times, it solves nothing.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { reviewHref } from '../../src/app/course-view';
import { nearestReachable, queryAt, runOf } from './model';
import type { Classification, FourBarInput, Pt, Query, Run } from './model';
import { CASE_PARAM, inputOf, lengthSets, linkName, openingFor } from './experimentCase';
import type { ExperimentCase, LengthSetId } from './experimentCase';
import { chainName } from './station';
import { inLineAt, onward, otherWay, travel } from './motion';
import type { Direction, InLine } from './motion';

// The length sets and the opening case live in experimentCase.ts. The address names the opening case, so the Plant station can open this screen on its own frame (audit A-19).
export { inputOf, lengthSets };
export { inputFor } from './experimentCase';
export type { LengthSetId };
const DEG = Math.PI / 180, MIN_LABEL_PX = 12, SPEED = 45; // degrees per second at 1x
export const instruction = 'Turn the handle and watch which links go all the way round.';

/** Whole-degree start angle that has a pose: 60 degrees when the input turns fully, else the middle of the first reachable arc. */
export function startAngle(x: FourBarInput): number {
  const run = runOf(x);
  if (!run.domain) return 0;
  const want = run.domain.fullAngularCoverage ? 60 : Math.round((((run.domain.intervals[0]![0] + run.domain.intervals[0]![1]) / 2) / DEG));
  for (const d of [want, want + 1, want - 1, want + 2, want - 2]) if (queryAt(x, d * DEG).status === 'valid') return d;
  return 0;
}

export const OTHER_WAY = 'Carry on the other way';
export function observationFor(c: Classification, touched: boolean, inLine: InLine | null): string {
  if (!touched) return '';
  if (inLine === 'limit') return `The links line up here: this is as far as the handle can go. Play goes back in the same shape. “${OTHER_WAY}” goes back in the other shape, with the coupler and the output bent to the other side.`;
  if (inLine === 'change-point') return `All four links line up here, so there are two ways on. Play keeps the same shape. “${OTHER_WAY}” takes the other shape, with the coupler and the output bent to the other side.`;
  switch (c) {
    case 'crank-rocker': return 'The shortest link turns all the way round; the other link on the fixed link only rocks to and fro.';
    case 'double-crank': return 'Both links on the fixed link turn all the way round.';
    case 'double-rocker': return 'Neither link on the fixed link can turn all the way round: both only rock to and fro.';
    case 'non-Grashof': return 'No link can turn all the way round.';
    case 'change-point': return 'Shortest plus longest equals the other two. The links can all fall into one line, and the motion stops there.';
    default: return 'These links cannot move normally.';
  }
}


/** Fixed drawing frame for one choice of lengths, fixed link and input: bounds of every reachable pose, so the stage does not jump.
 * `bothShapes` makes room for the two assemblies, for a linkage that can pass from one to the other. */
export function bounds(x: FourBarInput, run: Run, bothShapes = false) {
  const pts: Pt[] = [[0, 0], [run.rolesMm!.g, 0]];
  for (const branch of bothShapes ? [1, -1] as const : [x.branch]) for (const [s, e] of run.domain!.intervals) for (let k = 0; k <= 36; k++) {
    const q = queryAt({ ...x, branch }, s + ((e - s) * k) / 36);
    if (q.A) pts.push(q.A); if (q.B) pts.push(q.B);
  }
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), m = 16;
  const x0 = Math.min(...xs) - m, x1 = Math.max(...xs) + m, y0 = Math.min(...ys) - m, y1 = Math.max(...ys) + m;
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

export function Stage({ run, q, view }: { run: Run; q: Query; view: { x: number; y: number; w: number; h: number } }) {
  const svg = useRef<SVGSVGElement>(null), [scale, setScale] = useState(1);
  useEffect(() => {
    const node = svg.current;
    if (!node || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => { const r = entry?.contentRect; if (r && r.width > 0 && r.height > 0) setScale(Math.min(r.width / view.w, r.height / view.h)); });
    observer.observe(node);
    return () => observer.disconnect();
  }, [view.w, view.h]);
  const fs = Math.max(MIN_LABEL_PX / scale, 4), roles = run.rolesMm!, O: Pt = [0, 0], D: Pt = [roles.g, 0];
  const Y = (v: number) => -v, A = q.A!, B = q.B!, thick = Math.max(view.w, view.h) / 60;
  const bar = (p: Pt, r: Pt, colour: string) => <line x1={p[0]} y1={Y(p[1])} x2={r[0]} y2={Y(r[1])} stroke={colour} strokeWidth={thick} strokeLinecap="round" />;
  const mid = (p: Pt, r: Pt): Pt => [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2];
  // Length labels sit beside each bar, on the side away from the middle of the linkage, so they never cover a bar.
  const centre: Pt = [(O[0] + D[0] + A[0] + B[0]) / 4, (O[1] + D[1] + A[1] + B[1]) / 4];
  const tag = (p: Pt, r: Pt, text: string) => {
    const m = mid(p, r), dx = r[0] - p[0], dy = r[1] - p[1], len = Math.hypot(dx, dy) || 1;
    let nx = -dy / len, ny = dx / len;
    if ((m[0] - centre[0]) * nx + (m[1] - centre[1]) * ny < 0) { nx = -nx; ny = -ny; }
    return <text x={m[0] + nx * thick * 2.6} y={Y(m[1] + ny * thick * 2.6)} textAnchor="middle" dominantBaseline="middle" fontSize={fs} fill="var(--text)">{text}</text>;
  };
  const arc = (s: number, e: number) => { const r = roles.a, p0: Pt = [r * Math.cos(s), r * Math.sin(s)], p1: Pt = [r * Math.cos(e), r * Math.sin(e)]; return `M${p0[0]} ${Y(p0[1])}A${r} ${r} 0 ${e - s > Math.PI ? 1 : 0} 0 ${p1[0]} ${Y(p1[1])}`; };
  const full = run.domain!.fullAngularCoverage && run.domain!.intervals.length === 1;
  const sup = (p: Pt) => <path d={`M${p[0] - thick * 1.6} ${Y(p[1]) + thick * 2.6}L${p[0]} ${Y(p[1])}L${p[0] + thick * 1.6} ${Y(p[1]) + thick * 2.6}Z`} fill="var(--surface)" stroke="var(--ground)" strokeWidth={thick / 3} />;
  const names = ['Fixed', 'Input', 'Coupler', 'Output'];
  return <svg ref={svg} className="fb-stage" viewBox={`${view.x} ${-(view.y + view.h)} ${view.w} ${view.h}`} role="img"
    aria-label={`Four-bar linkage: fixed link ${roles.g} mm, input ${roles.a} mm, coupler ${roles.b} mm, output ${roles.c} mm. ${chainName(run.classification)}.`}>
    <rect x={view.x} y={-(view.y + view.h)} width={view.w} height={view.h} fill="var(--stage)" />
    {/* the circle the input end can reach, with the reachable arc in the success colour */}
    <circle cx={0} cy={0} r={roles.a} fill="none" stroke="var(--grid)" strokeWidth={thick / 3} strokeDasharray={`${thick} ${thick}`} />
    {full ? <circle cx={0} cy={0} r={roles.a} fill="none" stroke="var(--success)" strokeWidth={thick / 2} opacity="0.6" />
      : run.domain!.intervals.map(([s, e], i) => <path key={i} d={arc(s, e)} fill="none" stroke="var(--success)" strokeWidth={thick / 2} opacity="0.6" />)}
    <line x1={0} y1={0} x2={roles.g} y2={0} stroke="var(--ground)" strokeWidth={thick} strokeLinecap="round" />
    {sup(O)}{sup(D)}
    {bar(O, A, 'var(--moving)')}{bar(A, B, 'var(--coupler)')}{bar(D, B, 'var(--output)')}
    {tag(O, D, `${names[0]} ${roles.g}`)}{tag(O, A, `${roles.a}`)}{tag(A, B, `${roles.b}`)}{tag(D, B, `${roles.c}`)}
    {[O, D, A, B].map((p, i) => <circle key={i} cx={p[0]} cy={Y(p[1])} r={thick * 0.8} fill="var(--surface)" stroke="var(--text)" strokeWidth={thick / 3} />)}
  </svg>;
}

/** The Experiment. The opening case comes from the address (`case`): a plain visit opens on the 60 mm link, the beam engine's link on its 80 mm frame.
 * An address whose case cannot be read, or is not a case of this Experiment, opens the plain case and says so; nothing from it is applied.
 * A change of opening case starts the bench again; the learner's own choices are the bench's state and are not kept when it is left. */
export function TryFourBar() {
  const [query] = useSearchParams(), { start, unknown } = openingFor(query.get(CASE_PARAM));
  const mm = lengthSets.find((s) => s.id === start.setId)!.mm;
  return <>
    {unknown && <p className="try-case-note" role="status" data-testid="case-note">This link asks for a case that this experiment does not have. The experiment has opened on its usual case instead: the {mm[start.ground - 1]} mm link is fixed.</p>}
    <Bench key={`${start.setId}:${start.ground}`} start={start} />
  </>;
}

function Bench({ start }: { start: ExperimentCase }) {
  const [setId, setSetId] = useState<LengthSetId>(start.setId), [ground, setGround] = useState(start.ground);
  const mm = lengthSets.find((s) => s.id === setId)!.mm;
  // Which of the two assemblies is on show: the opening one (+1) until the learner carries on the other way (motion.ts).
  const [branch, setBranch] = useState<Direction>(1);
  const x = useMemo(() => inputOf(mm, ground, branch), [mm, ground, branch]), run = useMemo(() => runOf(inputOf(mm, ground)), [mm, ground]);
  const view = useMemo(() => bounds(inputOf(mm, ground), run, run.domain!.events.length > 0), [mm, ground, run]);
  const [deg, setDeg] = useState(() => startAngle(inputOf(mm, ground))), [playing, setPlaying] = useState(false), [dir, setDir] = useState<Direction>(1), [touched, setTouched] = useState(false);
  const degRef = useRef(deg), dirRef = useRef(dir);
  degRef.current = deg; dirRef.current = dir;
  const inLine = inLineAt(run, deg * DEG);
  // While the pointer is down on the handle, a pose in line holds it: going on needs a new press, so the stop cannot slip past unseen. Going back is free.
  const handle = useRef<HTMLInputElement>(null), pressed = useRef(false), held = useRef<{ at: number; back: Direction } | null>(null);
  useEffect(() => {
    const up = () => { pressed.current = false; held.current = null; };
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    return () => { window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
  }, []);
  const q = queryAt(x, deg * DEG), good = useRef<Query>(q);
  if (q.A && q.B) good.current = q; // keep the last real pose if the handle asks for an unreachable angle
  const shown = q.A ? q : good.current;
  const choose = (nextSet: LengthSetId, nextGround: number) => {
    const m = lengthSets.find((s) => s.id === nextSet)!.mm, nx = inputOf(m, nextGround);
    setPlaying(false); setSetId(nextSet); setGround(nextGround); setDeg(startAngle(nx)); setTouched(false); setDir(1); setBranch(1); held.current = null;
  };
  const reset = () => choose(setId, ground);
  const move = (d: number) => {
    // The handle shows whole degrees while a motion limit can sit between them; a repeated report of the shown value (the browser's
    // trailing change event) is not a new request and must not undo the limit.
    if (d === Math.round(degRef.current)) return;
    setTouched(true); setPlaying(false);
    if (held.current && (d - held.current.at) * held.current.back <= 0) return;
    held.current = null;
    const way: Direction = d > degRef.current ? 1 : -1, step = travel(run, degRef.current * DEG, (d - degRef.current) * DEG), next = queryAt(x, d * DEG);
    // On the way the handle stops at a change point. An unreachable request moves the linkage to the real motion limit (where the links line up), so the sentence is true.
    const to = step.stopped === 'change-point' ? step.theta : next.status === 'valid' || next.status === 'event-limited' ? d * DEG : nearestReachable(run, d * DEG);
    if (to === null) return;
    if (inLineAt(run, to) !== null && pressed.current) held.current = { at: to / DEG, back: -way as Direction };
    setDir(way); setDeg(to / DEG);
  };
  // Entry is paused (X8). Playback runs at constant speed; where the links line up it stops, and the next Play goes on in the same shape (back again at a limit).
  useEffect(() => {
    if (!playing) return;
    let id = 0, last: number | null = null;
    const frame = (now: number) => {
      if (document.hidden) { setPlaying(false); return; }
      if (last !== null) {
        const step = (SPEED * Math.min(now - last, 100)) / 1000 * dirRef.current, next = travel(run, degRef.current * DEG, step * DEG);
        if (step !== 0) { degRef.current = next.theta / DEG; setDeg(degRef.current); }
        if (step !== 0 && next.stopped) { setPlaying(false); return; }
      }
      last = now; id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [playing, run]);
  useEffect(() => { const hide = () => { if (document.hidden) setPlaying(false); }; document.addEventListener('visibilitychange', hide); return () => document.removeEventListener('visibilitychange', hide); }, []);
  const toggle = () => { setTouched(true); if (!playing && inLine) setDir(onward(run, deg * DEG, dir)); setPlaying((v) => !v); };
  const carryOn = () => {
    const next = otherWay(run, { theta: deg * DEG, branch, dir });
    if (!next) return;
    setBranch(next.branch); setDir(next.dir); setPlaying(true);
    handle.current?.focus(); // the button goes away as the motion starts: the handle takes the focus, and Space there pauses
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === ' ') { e.preventDefault(); toggle(); }
    else if (e.repeat && inLine && /^(Arrow|Page)/.test(e.key)) e.preventDefault(); // a key held down stops at a pose in line too; a new press goes on
  };
  const sorted = [...mm].sort((a, b) => a - b) as [number, number, number, number];
  return <section className="try-fourbar" data-testid="try-fourbar" aria-label="Turn the crank">
    <p className="try-instruction">{instruction}</p>
    <Stage run={run} q={shown} view={view} />
    <ul className="fb-key" aria-label="Key"><li><i className="key-ground" aria-hidden="true" />Fixed link</li><li><i className="key-in" aria-hidden="true" />Input (handle)</li><li><i className="key-co" aria-hidden="true" />Coupler</li><li><i className="key-out" aria-hidden="true" />Output</li><li><i className="key-arc" aria-hidden="true" />Reachable by the input</li></ul>
    <div className="try-handle"><label><span className="try-cue" aria-hidden={touched}>{touched ? '' : 'Drag me'}</span>
      <input ref={handle} type="range" min={0} max={360} step={1} value={deg} aria-label="Handle: input angle" aria-valuetext={deg + ' degrees'} onChange={(e) => move(+e.target.value)} onPointerDown={() => { pressed.current = true; held.current = null; }} onKeyDown={onKey} /></label></div>
    <p className="try-observation" role="status" data-testid="observation">{observationFor(run.classification, touched, playing ? null : inLine)}</p>
    {touched && inLine && !playing && <p className="try-other-way"><Button onClick={carryOn} data-testid="other-way">{OTHER_WAY}</Button></p>}
    <div className="try-controls">
      <label className="sr-only" htmlFor="try-fourbar-ground">Fixed link</label>
      <select id="try-fourbar-ground" value={ground} onChange={(e) => choose(setId, +e.target.value)}>{mm.map((_, i) => <option key={i} value={i + 1}>Fixed link: {linkName(mm, i)}</option>)}</select>
      <Button tone="primary" onClick={toggle}>{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={reset}><RotateCcw size={16} aria-hidden="true" />Reset</Button>
      <Link className="primary-link" to="/lab/M03/solve">Next: Solved problems<ArrowRight size={16} aria-hidden="true" /></Link>
    </div>
    <details className="try-more"><summary>More</summary><div className="try-more-body">
      <label className="fb-lengths">Change the lengths
        <select value={setId} onChange={(e) => choose(e.target.value as LengthSetId, ground)}>{lengthSets.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
      <dl className="fb-numbers" data-testid="fb-numbers">
        <div><dt>Links in order</dt><dd>{mm.join(', ')} mm</dd></div>
        <div><dt>Shortest plus longest</dt><dd data-testid="fb-sl">{sorted[0]} + {sorted[3]} = {sorted[0] + sorted[3]} mm</dd></div>
        <div><dt>The other two</dt><dd data-testid="fb-pq">{sorted[1]} + {sorted[2]} = {sorted[1] + sorted[2]} mm</dd></div>
        <div><dt>This chain</dt><dd data-testid="fb-class">{chainName(run.classification)}</dd></div>
        <div><dt>Shape on show</dt><dd data-testid="fb-shape">{branch === 1 ? 'the opening shape' : 'the other shape'}</dd></div>
        {shown.mu !== undefined && <div><dt>Angle between coupler and output</dt><dd>{(shown.mu / DEG).toFixed(1)}°</dd></div>}
      </dl>
      <p data-testid="fb-rule">If the shortest and longest links add up to less than the other two, the shortest link can turn all the way round relative to the two links joined to it. Which links you see turning depends on which link is fixed: fix the shortest link itself and the two links joined to it turn instead.</p>
      {run.classification === 'change-point' && <p data-testid="fb-change">Here the two sums are equal. This is called a change point: all four links can fall into one line, and from there the linkage can go on in either of its two shapes.</p>}
      <a className="fb-earlier" data-testid="legacy-review-link" href={reviewHref('experiment')}>Try the earlier four-bar demonstration</a>
      <details className="joint-assumptions"><summary>Model assumptions</summary><p>Ideal rigid links and frictionless pins; positions only, no forces or speeds. The order of the four links around the loop is a proposal. Draft content, faculty review pending.</p></details>
    </div></details>
  </section>;
}
