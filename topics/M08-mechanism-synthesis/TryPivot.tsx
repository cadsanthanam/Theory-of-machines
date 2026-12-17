// M08 Experiment, "Find the pivot" and "Why there?" (chapter SSOT M08, X1, X8): one peg, one wiper, one question, one observation after an action.
// Every position comes from model.ts through station.ts; this file draws and times, it solves nothing. The same Stage is the still-image view of the Plant visit station,
// and the peg, the turn and the case are the station's session (chapter SSOT N6, X3), so what is set here is what the station shows.
import { useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Pause, Play, RotateCcw, Ruler } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { usePlayClock } from '../../src/shared/plant/usePlayClock';
import { CASES, MM, motionBox, PEG_X, PEG_Y, caseOf, marksMm, missMm, outcome, pivotMm, setPeg, setTurn, turnDeg, chooseCase, toggleLines, foundText, readout } from './station';
import type { CaseId, StationSnapshot } from './station';
import { pivotSession, resetStation } from './plantStore';
import './lesson.css';

const SWING_SECONDS = 2.4; // the wiper turns the full way in about two and a half seconds
type P = readonly [number, number];
/** The paper seen from above, in drawing mm with y up (SVG y is flipped here). One frame, so the stage does not jump when the peg moves. */
const HOME_VIEW = { x: -70, y: -56, w: 140, h: 124 };
/** The home frame, widened (same aspect) only when this peg's full swing would leave it, so the landing is never clipped; for ordinary pegs the frame stays put. */
function viewFor(snap: StationSnapshot) {
  const box = motionBox(snap.case, snap.peg), H = HOME_VIEW, a = H.w / H.h;
  const x0 = Math.min(H.x, box.x0), x1 = Math.max(H.x + H.w, box.x1), y0 = Math.min(H.y, box.y0), y1 = Math.max(H.y + H.h, box.y1);
  let w = x1 - x0, h = y1 - y0; if (w / h < a) w = h * a; else h = w / a;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return w <= H.w + 1e-9 && h <= H.h + 1e-9 ? H : { x: cx - w / 2, y: cy - h / 2, w, h };
}
const PAPER = { x: [-65, 65] as const, y: [-50, 60] as const };
const bladeMm = (id: CaseId) => { const b = caseOf(id).blade, p = (q: P): P => [q[0] * MM, q[1] * MM]; return { A1: p(b.A1), B1: p(b.B1), A2: p(b.A2), B2: p(b.B2) }; };
const mid = (p: P, q: P): P => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const deg = (a: P, b: P) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;

export function Stage({ snap, line = snap.lines }: { snap: StationSnapshot; line?: boolean }) {
  const VIEW = viewFor(snap), b = bladeMm(snap.case), th = turnDeg(snap.case) * snap.turn, Y = (n: number) => -n, len = Math.hypot(b.B1[0] - b.A1[0], b.B1[1] - b.A1[1]), full = snap.turn >= 0.999;
  const m = marksMm(snap.case, snap.peg, snap.turn), c = pivotMm(snap.case);
  // A blade as a rounded bar from just before mark A to just after mark B, drawn along +x from the origin (placed by transform below).
  const bar = (fill: string, stroke?: string, dash?: string) => <rect x={-4} y={-2.4} width={len + 8} height={4.8} rx={2} fill={fill} stroke={stroke ?? 'none'} strokeWidth={0.7} strokeDasharray={dash} />;
  const at = (p: P, rotDeg: number) => `translate(${p[0]} ${Y(p[1])}) rotate(${-rotDeg})`;
  const long = (p: P, q: P, color: string) => { const mp = mid(p, q), ang = deg(p, q) + 90; return <line x1={mp[0] - 220 * Math.cos((ang * Math.PI) / 180)} y1={Y(mp[1] - 220 * Math.sin((ang * Math.PI) / 180))} x2={mp[0] + 220 * Math.cos((ang * Math.PI) / 180)} y2={Y(mp[1] + 220 * Math.sin((ang * Math.PI) / 180))} stroke={color} strokeWidth={1.1} />; };
  const miss = missMm(snap.case, snap.peg);
  const label = `Wiper blade on squared paper. The blade starts at A1 (${b.A1[0].toFixed(0)}, ${b.A1[1].toFixed(0)}) and B1 (${b.B1[0].toFixed(0)}, ${b.B1[1].toFixed(0)}) millimetres and has to end on the green outline at A2 (${b.A2[0].toFixed(0)}, ${b.A2[1].toFixed(0)}) and B2 (${b.B2[0].toFixed(0)}, ${b.B2[1].toFixed(0)}). The peg is at (${snap.peg[0]}, ${snap.peg[1]}); the wiper has turned ${Math.round(snap.turn * 100)} percent of the way${full ? `, and landed ${miss.A.toFixed(1)} millimetres from mark A's target and ${miss.B.toFixed(1)} from mark B's` : ''}.`;
  const ticks: number[] = []; for (let x = -60; x <= 60; x += 10) ticks.push(x);
  const rows: number[] = []; for (let y = -50; y <= 60; y += 10) rows.push(y);
  return <svg className="fp-stage" viewBox={`${VIEW.x} ${-(VIEW.y + VIEW.h)} ${VIEW.w} ${VIEW.h}`} role="img" aria-label={label}>
    <rect x={VIEW.x} y={-(VIEW.y + VIEW.h)} width={VIEW.w} height={VIEW.h} fill="var(--stage)" />
    <rect x={PAPER.x[0]} y={Y(PAPER.y[1])} width={PAPER.x[1] - PAPER.x[0]} height={PAPER.y[1] - PAPER.y[0]} fill="var(--surface)" stroke="var(--text)" strokeWidth={0.5} />
    {ticks.map(x => <line key={'v' + x} x1={x} y1={Y(PAPER.y[0])} x2={x} y2={Y(PAPER.y[1])} stroke="var(--grid)" strokeWidth={x === 0 ? 0.8 : x % 50 === 0 ? 0.55 : 0.25} />)}
    {rows.map(y => <line key={'h' + y} x1={PAPER.x[0]} y1={Y(y)} x2={PAPER.x[1]} y2={Y(y)} stroke="var(--grid)" strokeWidth={y === 0 ? 0.8 : y % 50 === 0 ? 0.55 : 0.25} />)}
    <g transform={at(b.A1, deg(b.A1, b.B1))}>{bar('none', 'var(--ground)', '2 1.5')}</g>
    <g transform={at(b.A2, deg(b.A2, b.B2))}>{bar('none', '#16A34A')}</g>
    <circle cx={b.A2[0]} cy={Y(b.A2[1])} r={3.6} fill="none" stroke="#F59E0B" strokeWidth={1} /><circle cx={b.B2[0]} cy={Y(b.B2[1])} r={3.6} fill="none" stroke="#14B8A6" strokeWidth={1} />
    {line && <>
      {long(b.A1, b.A2, '#F59E0B')}{long(b.B1, b.B2, '#14B8A6')}
      <line x1={b.A1[0]} y1={Y(b.A1[1])} x2={b.A2[0]} y2={Y(b.A2[1])} stroke="#F59E0B" strokeWidth={0.7} /><line x1={b.B1[0]} y1={Y(b.B1[1])} x2={b.B2[0]} y2={Y(b.B2[1])} stroke="#14B8A6" strokeWidth={0.7} />
      <circle cx={c[0]} cy={Y(c[1])} r={2.4} fill="var(--text)" stroke="#F59E0B" strokeWidth={0.8} />
    </>}
    <g transform={`rotate(${-th} ${snap.peg[0]} ${Y(snap.peg[1])})`}>
      <line x1={snap.peg[0]} y1={Y(snap.peg[1])} x2={b.A1[0]} y2={Y(b.A1[1])} stroke="var(--moving)" strokeWidth={3} strokeLinecap="round" />
      <g transform={at(b.A1, deg(b.A1, b.B1))}>{bar('var(--output)')}<circle cx={0} cy={0} r={2} fill="#F59E0B" /><circle cx={len} cy={0} r={2} fill="#14B8A6" /></g>
    </g>
    {full && miss.A > 0.15 && <><line x1={m.A[0]} y1={Y(m.A[1])} x2={b.A2[0]} y2={Y(b.A2[1])} stroke="#DC2626" strokeWidth={1.1} /><line x1={m.B[0]} y1={Y(m.B[1])} x2={b.B2[0]} y2={Y(b.B2[1])} stroke="#DC2626" strokeWidth={1.1} /></>}
    <circle cx={snap.peg[0]} cy={Y(snap.peg[1])} r={3.4} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.4} /><circle cx={snap.peg[0]} cy={Y(snap.peg[1])} r={1.2} fill="var(--text)" />
    <text className="fp-note" x={m.A[0] + 3} y={Y(m.A[1]) - 3} fontSize={5} fontWeight={700} fill="var(--text)">A</text><text className="fp-note" x={m.B[0] + 3} y={Y(m.B[1]) - 3} fontSize={5} fontWeight={700} fill="var(--text)">B</text>
    <text className="fp-note" x={b.A2[0] + 4} y={Y(b.A2[1]) + 7} fontSize={4.2} fill="var(--text)">A2</text><text className="fp-note" x={b.B2[0] + 4} y={Y(b.B2[1]) + 7} fontSize={4.2} fill="var(--text)">B2</text>
  </svg>;
}

/** Peg and turn controls shared by the 2D Experiment and the station's panel: whole-mm sliders for the peg and a percentage slider for the turn. */
export function usePivotSession() {
  const store = pivotSession, snap = useSyncExternalStore(store.subscribe, store.get);
  return { store, snap, peg: (x: number, y: number) => store.set(setPeg(store.get(), x, y)), turn: (t: number) => store.set(setTurn(store.get(), t)), pick: (id: CaseId) => store.set(chooseCase(store.get(), id)), lines: () => store.set(toggleLines(store.get())) };
}

export function TryPivot() {
  const { store, snap, peg, turn, pick, lines } = usePivotSession();
  const [playing, setPlaying] = useState(false), [touched, setTouched] = useState(() => store.get().turn > 0 || store.get().peg[0] !== -20 || store.get().peg[1] !== 15);
  usePlayClock(playing, seconds => { const s = store.get(), t = Math.min(1, s.turn + seconds / SWING_SECONDS); store.set(setTurn(s, t)); if (t >= 1) setPlaying(false); });
  const act = (f: () => void) => { setTouched(true); setPlaying(false); f(); };
  const swing = () => { setTouched(true); if (playing) { setPlaying(false); return; } if (snap.turn >= 0.999) store.set({ turn: 0 }); setPlaying(true); };
  const text = touched ? outcome(snap) || readout(snap) : '';
  const c = caseOf(snap.case);
  return <section className="try-find" data-testid="try-find" aria-label="Find the pivot">
    <p className="try-instruction">Move the peg, then swing the wiper.</p>
    <Stage snap={snap} />
    <p className="fp-key" aria-label="Key">Blue = arm, violet = blade, orange = mark A, teal = mark B, green outline = where the blade has to end, red = how far a mark missed</p>
    <div className="pivot-windows" role="group" aria-label="Case">{CASES.map(k => <Button key={k.id} aria-pressed={snap.case === k.id} tone={snap.case === k.id ? 'primary' : 'secondary'} onClick={() => act(() => pick(k.id))}>{k.label} <small>{k.note}</small></Button>)}</div>
    <label className="try-handle"><span>Peg across: {snap.peg[0]} mm</span><input type="range" min={PEG_X[0]} max={PEG_X[1]} step={1} value={snap.peg[0]} aria-label="Peg across (mm)" aria-valuetext={snap.peg[0] + ' millimetres'} onChange={e => act(() => peg(+e.target.value, snap.peg[1]))} /></label>
    <label className="try-handle"><span>Peg up: {snap.peg[1]} mm</span><input type="range" min={PEG_Y[0]} max={PEG_Y[1]} step={1} value={snap.peg[1]} aria-label="Peg up (mm)" aria-valuetext={snap.peg[1] + ' millimetres'} onChange={e => act(() => peg(snap.peg[0], +e.target.value))} /></label>
    <label className="try-handle"><span>Turn of the wiper: {Math.round(snap.turn * 100)}%</span><input type="range" min={0} max={100} step={1} value={Math.round(snap.turn * 100)} aria-label="Turn of the wiper (percent)" aria-valuetext={Math.round(snap.turn * 100) + ' percent of the full turn'} onChange={e => act(() => turn(+e.target.value / 100))} /></label>
    <p className="try-observation" role="status" data-testid="observation">{text}</p>
    <div className="try-controls">
      <Button tone="primary" onClick={swing}>{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Swing the wiper'}</Button>
      <Button aria-pressed={snap.lines} onClick={() => lines()}><Ruler size={16} aria-hidden="true" />Show the centre lines</Button>
      <Button onClick={() => { setPlaying(false); setTouched(false); resetStation(store); }}><RotateCcw size={16} aria-hidden="true" />Reset</Button>
      <Link className="primary-link" to="/lab/M08/solve">Next: Solved problems<ArrowRight size={16} aria-hidden="true" /></Link>
    </div>
    <details className="try-more"><summary>More</summary><div className="try-more-body">
      <dl className="fp-numbers" data-testid="fp-numbers">
        <div><dt>Case</dt><dd>{c.label}: {c.note}</dd></div>
        <div><dt>Marks to move</dt><dd>A1 ({(c.blade.A1[0] * MM).toFixed(0)}, {(c.blade.A1[1] * MM).toFixed(0)}) to A2 ({(c.blade.A2[0] * MM).toFixed(0)}, {(c.blade.A2[1] * MM).toFixed(0)}); B1 ({(c.blade.B1[0] * MM).toFixed(0)}, {(c.blade.B1[1] * MM).toFixed(0)}) to B2 ({(c.blade.B2[0] * MM).toFixed(0)}, {(c.blade.B2[1] * MM).toFixed(0)}) mm</dd></div>
        <div><dt>Pegs tried</dt><dd data-testid="fp-found">{foundText(snap)}</dd></div>
      </dl>
      <p>The wiper arm and the blade are one stiff piece that turns about the peg. After the full turn the blade points the right way, so the only question left is where it ends up: that depends on where the peg is. Mark A can only reach A2 if the peg is as far from A1 as from A2, and mark B can only reach B2 if the peg is as far from B1 as from B2. Show the centre lines draws both places.</p>
      <p>For a closer look with a guess and a test, open the plant visit.</p>
      <details className="joint-assumptions"><summary>Model assumptions</summary><p>Ideal rigid arm and blade; positions only, no forces or speeds. Case 1 is the course case; Case 2 is a proposed second case. Only the two end positions are set. Draft content, faculty review pending.</p></details>
    </div></details>
  </section>;
}
