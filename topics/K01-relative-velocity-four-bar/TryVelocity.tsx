import { initialAngle } from '../../src/shared/plant/bench/spec';
// K01 Experiment, activities 1 and 2 of the topic SSOT 3.2: "See the speed arrows" and "Collect the arrows"; activity 3 is TryBuild.tsx.
// One stage, one instruction, one handle, one observation after an action (X1, KF12). Every number comes from model.ts through
// view.ts; this file draws and times and solves nothing. Activity 3 (build the triangle) is TryBuild.tsx, on the construction kit (CK-3).
import { useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { ArrowRight, Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { Arrow, ScaleBar } from '../../src/shared/kinematics/ArrowKit';
import { collectProgress, COLLECT_MS, formatSpeed, lerp2, lengthOf } from '../../src/shared/kinematics/arrows';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { Name, Rig, out } from './Rig';
import { TryBuild } from './TryBuild';
import {
  COLLECT_LABEL, DEG, INSTRUCTION_1, INSTRUCTION_2, OBSERVATION_2, OMEGA, PLAY_DEG_PER_S, POLE, PRESET, SCALE_BAR_AT, SPEED_NOTE, STAGE, START_DEG,
  at, badge, observation1, poseAt, stageScale, stateSentence, toStage
} from './view';

type Step = 1 | 2 | 3;
const TAU_DEG = 360;
const wrap = (d: number) => ((d % TAU_DEG) + TAU_DEG) % TAU_DEG;
const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

interface StageProps { deg: number; step: Step; progress: number; pxPerUnit: number; onGrab: (e: ReactPointerEvent<SVGCircleElement>) => void; onMove: (e: ReactPointerEvent<SVGCircleElement>) => void; onRelease: (e: ReactPointerEvent<SVGCircleElement>) => void; svg: React.RefObject<SVGSVGElement | null>; pose: { A: Vec; B: Vec } }

function Stage({ deg, step, progress, pxPerUnit, onGrab, onMove, onRelease, svg, pose }: StageProps) {
  const scale = useMemo(() => stageScale(), []), u = 1 / pxPerUnit, fs = 13 * u;
  const v = at(deg), As = toStage(pose.A), Bs = toStage(pose.B);
  const vA = v.vA ?? ([0, 0] as Vec), vB = v.vB, vBA = v.vBA, showBA = step >= 2;
  // KV4: v_A and v_B go to the pole o; v_BA goes to the head of v_A, so that o-a, a-b, o-b reads v_B = v_A + v_BA.
  const aHead: Vec = [POLE[0] + vA[0] * scale.unitsPer, POLE[1] - vA[1] * scale.unitsPer];
  const startA = step === 2 ? lerp2(As, POLE, progress) : As;
  const startB = step === 2 ? lerp2(Bs, POLE, progress) : Bs;
  const startBA = step === 2 ? lerp2(Bs, aHead, progress) : Bs;
  const bHead: Vec | null = vB ? [POLE[0] + vB[0] * scale.unitsPer, POLE[1] - vB[1] * scale.unitsPer] : null;
  return <svg ref={svg} className="vel-stage" viewBox={`${STAGE.x} ${STAGE.y} ${STAGE.w} ${STAGE.h}`} role="img" data-testid="vel-stage" data-ready="true"
    aria-label={`Four-bar linkage with crank ${PRESET[0]} mm, coupler ${PRESET[1]} mm, rocker ${PRESET[2]} mm and frame ${PRESET[3]} mm, with its velocity arrows. The numbers are in the table under More.`}>
    <rect x={STAGE.x} y={STAGE.y} width={STAGE.w} height={STAGE.h} fill="var(--stage)" />
    <Rig pose={pose} u={u} handle />
    {step === 2 && progress > 0 ? <g aria-hidden="true">
      <circle cx={POLE[0]} cy={POLE[1]} r={3.5} fill="var(--text)" />
      {(() => {
        const pts: Vec[] = bHead ? [POLE, aHead, bHead] : [POLE, aHead], cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
        const at = (p: Vec): Vec => { const o = out(p, [cx, cy], 12 * u); return [p[0] + o[0], p[1] + o[1] + 4 * u]; };
        return <>
          <Name base="o" x={at(POLE)[0]} y={at(POLE)[1]} fs={fs} anchor="middle" />
        </>;
      })()}
    </g> : null}
    <Arrow at={startA} vec={vA} scale={scale} kind="v" base="v" sub="A" pxPerUnit={pxPerUnit} labelAt={pxPerUnit < 1 ? 'mid' : 'tip'} />
    {vB ? <Arrow at={startB} vec={vB} scale={scale} kind="v" base="v" sub="B" pxPerUnit={pxPerUnit} labelAt="mid" /> : null}
    {showBA && vBA ? <Arrow at={startBA} vec={vBA} scale={scale} kind="v" base="v" sub="BA" pxPerUnit={pxPerUnit} labelAt="mid" /> : null}
    <ScaleBar at={SCALE_BAR_AT} scale={scale} unit="m/s" pxPerUnit={pxPerUnit} />
    {/* the handle: an invisible 44 px target on the crank pin (drag), the slider below does the same by keys */}
    <circle className="vel-hit" cx={As[0]} cy={As[1]} r={22 * u} data-testid="vel-hit" onPointerDown={onGrab} onPointerMove={onMove} onPointerUp={onRelease} onPointerCancel={onRelease} />
  </svg>;
}

export function TryVelocity() {
  const [step, setStep] = useState<Step>(1), [deg, setDeg] = useState(()=>initialAngle('K01',START_DEG)), [playing, setPlaying] = useState(false), [touched, setTouched] = useState(false);
  const [pressedAt, setPressedAt] = useState<number | null>(null), [elapsed, setElapsed] = useState(0), [pxPerUnit, setPx] = useState(1), [u, setU] = useState(0.5);
  const svg = useRef<SVGSVGElement>(null), degRef = useRef(deg), good = useRef(poseAt(START_DEG)!), dragging = useRef(false);
  degRef.current = deg;
  const now = poseAt(deg);
  if (now) good.current = now;
  const pose = now ?? good.current, v = at(deg), progress = pressedAt === null ? 0 : collectProgress(elapsed, reducedMotion());
  const collected = pressedAt !== null;

  useEffect(() => {
    const node = svg.current;
    if (!node || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => { const r = e?.contentRect; if (r && r.width > 0) setPx(r.width / STAGE.w); });
    ro.observe(node);
    return () => ro.disconnect();
  }, [step]);

  // Play: the declared speed, slowed for viewing (KV5); stops when the page is hidden.
  useEffect(() => {
    if (!playing) return;
    let id = 0, last: number | null = null;
    const frame = (t: number) => {
      if (document.hidden) { setPlaying(false); return; }
      if (last !== null) { const next = wrap(degRef.current + (PLAY_DEG_PER_S * Math.min(t - last, 100)) / 1000); degRef.current = next; setDeg(next); }
      last = t; id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [playing]);
  useEffect(() => { const hide = () => { if (document.hidden) setPlaying(false); }; document.addEventListener('visibilitychange', hide); return () => document.removeEventListener('visibilitychange', hide); }, []);

  // The 600 ms translation of Collect the arrows (KV4); under reduced motion it is a cut.
  useEffect(() => {
    if (pressedAt === null) return;
    if (reducedMotion()) { setElapsed(COLLECT_MS); return; }
    let id = 0;
    const frame = (t: number) => { const e = t - pressedAt; setElapsed(e); if (e < COLLECT_MS) id = requestAnimationFrame(frame); };
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [pressedAt]);

  const move = (d: number) => { setTouched(true); setPlaying(false); const w = wrap(Math.round(d)); degRef.current = w; setDeg(w); };
  const reset = () => { setPlaying(false); setDeg(START_DEG); degRef.current = START_DEG; setTouched(false); setPressedAt(null); setElapsed(0); };
  const toggle = () => { setTouched(true); setPlaying((p) => !p); };
  const next = () => { setPlaying(false); setPressedAt(null); setElapsed(0); setStep((s) => (s === 1 ? 2 : 3)); };
  const collect = () => { setPlaying(false); setElapsed(0); setPressedAt(typeof performance !== 'undefined' ? performance.now() : 0); };

  // Dragging the crank pin: the angle of the pointer about O2, in stage units (y flipped back to y up).
  const angleOf = (e: ReactPointerEvent<SVGCircleElement>): number | null => {
    const node = svg.current, m = node?.getScreenCTM();
    if (!node || !m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return Math.atan2(-p.y, p.x) / DEG;
  };
  const grab = (e: ReactPointerEvent<SVGCircleElement>) => { dragging.current = true; e.currentTarget.setPointerCapture?.(e.pointerId); setTouched(true); setPlaying(false); };
  const drag = (e: ReactPointerEvent<SVGCircleElement>) => { if (!dragging.current) return; const a = angleOf(e); if (a !== null) move(a); };
  const release = (e: ReactPointerEvent<SVGCircleElement>) => { dragging.current = false; e.currentTarget.releasePointerCapture?.(e.pointerId); };

  if (step === 3) return <TryBuild />;

  const sentence = step === 1 ? (touched ? observation1() : '') : (collected && progress >= 1 ? OBSERVATION_2 : '');
  const state = stateSentence(v);
  const sizes = v.status === 'valid' ? { A: lengthOf(v.vA!), B: lengthOf(v.vB!), BA: lengthOf(v.vBA!) } : null;
  const signed = (x: number | undefined, d = 2) => (x === undefined ? 'no value' : (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(d));
  const vP = at(deg, u).vP;
  return <section className="try-velocity" data-testid="try-velocity" aria-label="Velocity arrows of a four-bar" data-step={step}>
    <p className="vel-step" data-testid="vel-step">Activity {step} of 3</p>
    <p className="vel-instruction" data-testid="vel-instruction">{step === 1 ? INSTRUCTION_1 : INSTRUCTION_2}</p>
    <p className="vel-badge" data-testid="vel-badge" role="status">{badge(playing)}</p>
    <Stage deg={deg} step={step} progress={progress} pxPerUnit={pxPerUnit} onGrab={grab} onMove={drag} onRelease={release} svg={svg} pose={pose} />
    <p className="vel-note" data-testid="vel-note">{SPEED_NOTE}</p>
    <div className="vel-handle"><label><span className="vel-cue" aria-hidden={touched}>{touched ? '' : 'Drag the crank pin, or use the slider'}</span>
      <input type="range" min={0} max={360} step={1} value={Math.round(deg)} aria-label="Crank angle" aria-valuetext={Math.round(deg) + ' degrees'} data-testid="vel-slider"
        onChange={(e) => move(+e.target.value)}
        onKeyDown={(e) => {
          if (e.key === ' ') { e.preventDefault(); toggle(); }
          else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); move(deg + 5); }
          else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); move(deg - 5); }
        }} /></label></div>
    <p className="vel-observation" role="status" data-testid="vel-observation">{sentence}</p>
    {state ? <p className="vel-state" data-testid="vel-state">{state}</p> : null}
    <div className="vel-controls">
      <Button tone="primary" onClick={toggle} data-testid="vel-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={reset} data-testid="vel-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      {step === 2 ? <Button tone="primary" onClick={collect} data-testid="vel-collect">{COLLECT_LABEL}</Button> : null}
      <Button className="vel-next" onClick={next} data-testid="vel-next">{step === 1 ? 'Next: collect the arrows' : 'Next: build the triangle'}<ArrowRight size={16} aria-hidden="true" /></Button>
    </div>
    <details className="vel-more"><summary>More</summary><div className="vel-more-body">
      <dl className="vel-numbers" data-testid="vel-numbers" aria-label={`Values at a crank angle of ${Math.round(deg)} degrees`}>
        <div><dt>Crank angle</dt><dd>{Math.round(deg)}°</dd></div>
        <div><dt>Speed of A</dt><dd>{formatSpeed(lengthOf(v.vA ?? [0, 0]))} m/s</dd></div>
        <div><dt>Speed of B</dt><dd>{sizes ? formatSpeed(sizes.B) : 'no value'}{sizes ? ' m/s' : ''}</dd></div>
        <div><dt>Speed of B as seen from A</dt><dd>{sizes ? formatSpeed(sizes.BA) : 'no value'}{sizes ? ' m/s' : ''}</dd></div>
        <div><dt>Turning rate of the coupler (counter-clockwise +)</dt><dd data-testid="vel-w3">{signed(v.omega3)}{v.omega3 === undefined ? '' : ' rad/s'}</dd></div>
        <div><dt>Turning rate of the rocker (counter-clockwise +)</dt><dd data-testid="vel-w4">{signed(v.omega4)}{v.omega4 === undefined ? '' : ' rad/s'}</dd></div>
      </dl>
      <p data-testid="vel-equation">v<sub>B</sub> = v<sub>A</sub> + v<sub>BA</sub>, and v<sub>BA</sub> is at right angles to AB.</p>
      <details><summary>Why at right angles?</summary><p>A turning link cannot stretch, so each point moves round its pivot, at right angles to its radius.</p></details>
      <label className="vel-point">Add a point on the rod, measured from A along AB
        <select value={u} onChange={(e) => setU(+e.target.value)} data-testid="vel-point-select">{[0.25, 0.5, 0.75].map((x) => <option key={x} value={x}>{x} of the way to B</option>)}</select></label>
      <p data-testid="vel-point">{vP ? `Speed of that point: ${formatSpeed(lengthOf(vP))} m/s` : 'No value at this position.'}</p>
      <p data-testid="vel-hidden">Links: crank {PRESET[0]} mm, coupler {PRESET[1]} mm, rocker {PRESET[2]} mm, frame {PRESET[3]} mm. Open assembly, rocker above the frame line. Crank speed {OMEGA} rad/s counter-clockwise.</p>
      <details className="joint-assumptions"><summary>Model assumptions</summary><p>Ideal rigid links and frictionless pins; the crank turns at a steady declared speed; forces are not shown. Draft content, faculty review pending.</p></details>
    </div></details>
  </section>;
}
