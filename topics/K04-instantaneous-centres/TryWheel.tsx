import { initialAngle } from '../../src/shared/plant/bench/spec';
// K04 Experiment activity 1 (task K04-A001): "Speed from the still point". A wheel rolls without slip; its contact point is still, and every other point
// moves at the wheel's turning speed times its distance from it. One stage, one handle (the slider that rolls the wheel), one action (X1, KF12).
// Every number comes from model.ts through view.ts; this file draws and solves nothing.
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { Arrow, ScaleBar, halo } from '../../src/shared/kinematics/ArrowKit';
import { fixedScale } from '../../src/shared/kinematics/arrows';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { wheelAt, wheelVelocity } from './model';
import { INSTRUCTION_1, MEASURE_LABEL, ROLL_MAX, ROLL_MIN, STAGE_W, STILL_SENTENCE, WHEEL_R, WHEEL_V, badge, formatSpeed, observation1, speedNote, wheelCentre } from './view';

const R = WHEEL_R * 1000;

export function TryWheel({ onNext }: { onNext: () => void }) {
  const [phi, setPhi] = useState(()=>initialAngle('K04',0)), [touched, setTouched] = useState(false), [measured, setMeasured] = useState(false), [px, setPx] = useState(1);
  const svg = useRef<SVGSVGElement | null>(null);
  useEffect(() => {
    const node = svg.current;
    if (!node || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => { const r = e?.contentRect; if (r && r.width > 0) setPx(r.width / STAGE_W.w); });
    ro.observe(node);
    return () => ro.disconnect();
  }, []);
  const w = wheelAt(WHEEL_R, WHEEL_V)!, scale = fixedScale(w.top.speed, Math.min(STAGE_W.w, STAGE_W.h)), u = 1 / px, fs = 13 * u;
  const C = wheelCentre(phi), contact: Vec = [C[0], 0], side: Vec = [C[0] + R, C[1]], top: Vec = [C[0], C[1] - R];
  // physical vectors (m/s, y up) of the three points, from the model: the offset of each point from the contact point, in metres
  const vSide = wheelVelocity(WHEEL_R, WHEEL_V, [WHEEL_R, WHEEL_R]), vTop = wheelVelocity(WHEEL_R, WHEEL_V, [0, 2 * WHEEL_R]), vC = wheelVelocity(WHEEL_R, WHEEL_V, [0, WHEEL_R]);
  const spokes = Array.from({ length: 8 }, (_, k) => ((k * 45 + phi) * Math.PI) / 180);
  const mid = (a: Vec, b: Vec): Vec => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const label = (text: string, p: Vec, dx: number, dy: number) => <text x={p[0] + dx * u} y={p[1] + dy * u} fontSize={fs} fill="var(--text)" fontWeight={600} textAnchor="middle" {...halo(u)}>{text}</text>;
  const reset = () => { setPhi(0); setTouched(false); setMeasured(false); };
  return <section className="try-velocity" data-testid="try-velocity" aria-label="A wheel rolling without slipping" data-step={1}>
    <p className="vel-step" data-testid="vel-step">Activity 1 of 3</p>
    <p className="vel-instruction" data-testid="vel-instruction">{INSTRUCTION_1}</p>
    <p className="vel-badge" data-testid="vel-badge" role="status">{badge(w.omega)}</p>
    <svg ref={svg} className="vel-stage" viewBox={`${STAGE_W.x} ${STAGE_W.y} ${STAGE_W.w} ${STAGE_W.h}`} role="img" data-testid="vel-stage" data-ready="true"
      aria-label={`Wheel of radius ${R} mm rolling to the right without slipping at ${WHEEL_V} metre per second. The numbers are in the table under More.`}>
      <rect x={STAGE_W.x} y={STAGE_W.y} width={STAGE_W.w} height={STAGE_W.h} fill="var(--stage)" />
      <line x1={STAGE_W.x} y1={0} x2={STAGE_W.x + STAGE_W.w} y2={0} stroke="var(--ground)" strokeWidth={4} />
      <g data-rig="true">
        <circle cx={C[0]} cy={C[1]} r={R} fill="var(--surface)" stroke="var(--text)" strokeWidth={3} />
        {spokes.map((a, k) => <line key={k} x1={C[0]} y1={C[1]} x2={C[0] + R * Math.cos(a)} y2={C[1] + R * Math.sin(a)} stroke={k === 0 ? 'var(--accent)' : 'var(--ground)'} strokeWidth={k === 0 ? 4 : 2} />)}
        <circle cx={C[0]} cy={C[1]} r={5} fill="var(--text)" />
      </g>
      <Arrow at={C} vec={vC} scale={scale} kind="v" base="v" sub="C" pxPerUnit={px} labelAt="mid" />
      {measured ? <g data-testid="k04-measure">
        <line x1={contact[0]} y1={contact[1]} x2={side[0]} y2={side[1]} stroke="var(--text)" strokeWidth={1.5 * u} strokeDasharray={`${5 * u} ${4 * u}`} />
        <line x1={contact[0]} y1={contact[1]} x2={top[0]} y2={top[1]} stroke="var(--text)" strokeWidth={1.5 * u} strokeDasharray={`${5 * u} ${4 * u}`} />
        {[contact, side, top].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={4.5} fill="var(--text)" />)}
        <Arrow at={side} vec={vSide} scale={scale} kind="v" base="v" sub="S" pxPerUnit={px} labelAt="tip" />
        <Arrow at={top} vec={vTop} scale={scale} kind="v" base="v" sub="T" pxPerUnit={px} labelAt="mid" />
        <Arrow at={contact} vec={[0, 0]} scale={scale} kind="v" base="v" sub="P" pxPerUnit={px} />
        {label(`${w.side.distance.toFixed(3)} m`, mid(contact, side), -28, 12)}
        {label(`${w.top.distance.toFixed(3)} m`, mid(contact, top), -44, 4)}
        {label('contact point P', contact, 0, 22)}
        {label('S', side, 12, -10)}{label('T', top, -12, -8)}
      </g> : null}
      <ScaleBar at={[STAGE_W.x + 10, -228]} scale={scale} unit="m/s" pxPerUnit={px} />
    </svg>
    <p className="vel-note" data-testid="vel-note">{speedNote(w.omega)}</p>
    <div className="vel-handle"><label><span className="vel-cue" aria-hidden={touched}>{touched ? '' : 'Use the slider to roll the wheel'}</span>
      <input type="range" min={ROLL_MIN} max={ROLL_MAX} step={1} value={phi} aria-label="Roll the wheel" aria-valuetext={`Turned ${phi} degrees`} data-testid="vel-slider"
        onChange={(e) => { setTouched(true); setPhi(+e.target.value); }} /></label></div>
    <p className="vel-observation" role="status" data-testid="vel-observation">{measured ? observation1() : ''}</p>
    {measured ? <p className="vel-state" data-testid="vel-state">{STILL_SENTENCE}</p> : null}
    <div className="vel-controls">
      <Button tone="primary" onClick={() => setMeasured(true)} aria-pressed={measured} data-testid="k04-measure-button">{MEASURE_LABEL}</Button>
      <Button onClick={reset} data-testid="vel-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      <Button className="vel-next" onClick={onNext} data-testid="vel-next">Next: the rod's still point<ArrowRight size={16} aria-hidden="true" /></Button>
    </div>
    <details className="vel-more"><summary>More</summary><div className="vel-more-body">
      <dl className="vel-numbers" data-testid="vel-numbers" aria-label="Speeds of four points of the wheel">
        <div><dt>Contact point P</dt><dd data-testid="vel-contact">{formatSpeed(w.contact.speed)} m/s</dd></div>
        <div><dt>Centre</dt><dd data-testid="vel-centre">{formatSpeed(w.centre)} m/s</dd></div>
        <div><dt>Rim point S, level with the centre</dt><dd data-testid="vel-side">{formatSpeed(w.side.speed)} m/s</dd></div>
        <div><dt>Top of the wheel, T</dt><dd data-testid="vel-top">{formatSpeed(w.top.speed)} m/s</dd></div>
      </dl>
      <p data-testid="vel-equation">Speed of a point = ω × its distance from the contact point, at right angles to the line joining them.</p>
      <p data-testid="vel-hidden">Wheel radius {R} mm, centre moving at {WHEEL_V} m/s, so it turns at {w.omega} rad/s. It rolls without slipping. The wheel has turned {phi}°.</p>
      <details className="joint-assumptions"><summary>Model assumptions</summary><p>Rigid wheel rolling without slip on a flat floor; forces are not shown. Draft content, faculty review pending.</p></details>
    </div></details>
  </section>;
}
