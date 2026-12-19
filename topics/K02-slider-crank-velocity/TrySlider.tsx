import { initialAngle } from '../../src/shared/plant/bench/spec';
// K02 Experiment, activities 1 and 2 of the topic SSOT 3.2: "Watch the piston's speed" and "Why faster than the pin"; activity 3 is TryBuild.tsx.
// One stage, one instruction, one handle, one observation after an action (X1, KF12). Every number comes from model.ts through view.ts;
// this file draws and times and solves nothing. The crank hooks and the collect animation are the shared Chapter 2 ones.
import { useMemo, useState } from 'react';
import { ArrowRight, Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { Arrow, ScaleBar, halo } from '../../src/shared/kinematics/ArrowKit';
import { formatSpeed, lengthOf, lerp2 } from '../../src/shared/kinematics/arrows';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { useCollect, useCrank } from '../../src/shared/kinematics/useCrank';
import { Name, Rig, out } from './Rig';
import { TryBuild } from './TryBuild';
import {
  BAR_MAX, COLLECT_LABEL, FAST_DEG, INSTRUCTION_1, INSTRUCTION_2, L_MM, OBSERVATION_1, OMEGA, PLAY_DEG_PER_S, POLE, R_MM, SCALE_BAR_AT, SPEED_NOTE, STAGE, START_DEG,
  at, badge, observation2, poseAt, stageScale, stateSentence, toStage
} from './view';

type Step = 1 | 2 | 3;

export function TrySlider() {
  const [step, setStep] = useState<Step>(1);
  const crank = useCrank({ startDeg: initialAngle('K02',START_DEG), playDegPerS: PLAY_DEG_PER_S, stageW: STAGE.w }), col = useCollect();
  const { deg, playing, touched, px, svg } = crank;
  const scale = useMemo(() => stageScale(), []), u = 1 / px, fs = 13 * u;
  const pose = poseAt(deg) ?? poseAt(Math.round(deg)) ?? poseAt(START_DEG)!, v = at(deg);
  const As = toStage(pose.A), Bs = toStage(pose.B);
  const vA = v.vA ?? ([0, 0] as Vec), vB = v.vB, vBA = v.vBA, showBA = step === 2;
  // KV4: v_A and v_B go to the pole o; v_BA goes to the head of v_A, so that o-a, a-b, o-b reads v_B = v_A + v_BA.
  const aHead: Vec = [POLE[0] + vA[0] * scale.unitsPer, POLE[1] - vA[1] * scale.unitsPer];
  const p = col.progress, startA = step === 2 ? lerp2(As, POLE, p) : As, startB = step === 2 ? lerp2(Bs, POLE, p) : Bs, startBA = step === 2 ? lerp2(Bs, aHead, p) : Bs;
  const bHead: Vec | null = vB ? [POLE[0] + vB[0] * scale.unitsPer, POLE[1] - vB[1] * scale.unitsPer] : null;

  const goNext = () => { crank.setPlaying(false); col.clear(); if (step === 1) { crank.move(FAST_DEG); setStep(2); } else setStep(3); };
  const reset = () => { crank.reset(); col.clear(); if (step === 2) crank.move(FAST_DEG); };

  if (step === 3) return <TryBuild />;
  const sentence = step === 1 ? (touched ? OBSERVATION_1 : '') : (col.collected && p >= 1 ? observation2(deg) : '');
  const state = stateSentence(v);
  const sizes = v.status === 'valid' ? { A: lengthOf(v.vA!), B: lengthOf(v.vB!), BA: lengthOf(v.vBA!) } : null;
  const signed = (x: number | undefined, d = 2) => (x === undefined ? 'no value' : (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(d));
  const OM = sizes ? (sizes.B / OMEGA) * 1000 : null;
  const barY = 100, barX = -90, barW = 160, barFill = sizes ? Math.min(sizes.B, BAR_MAX) / BAR_MAX * barW : 0, notchX = barX + (lengthOf(vA) / BAR_MAX) * barW;
  return <section className="try-velocity" data-testid="try-velocity" aria-label="Velocity arrows of a slider-crank" data-step={step}>
    <p className="vel-step" data-testid="vel-step">Activity {step} of 3</p>
    <p className="vel-instruction" data-testid="vel-instruction">{step === 1 ? INSTRUCTION_1 : INSTRUCTION_2}</p>
    <p className="vel-badge" data-testid="vel-badge" role="status">{badge(playing)}</p>
    <svg ref={svg} className="vel-stage" viewBox={`${STAGE.x} ${STAGE.y} ${STAGE.w} ${STAGE.h}`} role="img" data-testid="vel-stage" data-ready="true"
      aria-label={`Slider-crank with crank ${R_MM} mm and rod ${L_MM} mm, with its velocity arrows. The numbers are in the table under More.`}>
      <rect x={STAGE.x} y={STAGE.y} width={STAGE.w} height={STAGE.h} fill="var(--stage)" />
      <Rig pose={pose} u={u} handle />
      {step === 2 && p > 0 ? <g aria-hidden="true">
        <circle cx={POLE[0]} cy={POLE[1]} r={3.5} fill="var(--text)" />
        {(() => {
          const pts: Vec[] = bHead ? [POLE, aHead, bHead] : [POLE, aHead], cx = pts.reduce((a, q) => a + q[0], 0) / pts.length, cy = pts.reduce((a, q) => a + q[1], 0) / pts.length;
          const o = out(POLE, [cx, cy], 12 * u);
          return <Name base="o" x={POLE[0] + o[0]} y={POLE[1] + o[1] + 4 * u} fs={fs} anchor="middle" />;
        })()}
      </g> : null}
      <Arrow at={startA} vec={vA} scale={scale} kind="v" base="v" sub="A" pxPerUnit={px} labelAt="mid" />
      {vB ? <Arrow at={startB} vec={vB} scale={scale} kind="v" base="v" sub="B" pxPerUnit={px} labelAt="mid" /> : null}
      {showBA && vBA ? <Arrow at={startBA} vec={vBA} scale={scale} kind="v" base="v" sub="BA" pxPerUnit={px} labelAt="mid" /> : null}
      {step === 1 ? <g data-testid="k02-bar" aria-hidden="true">{/* the speed bar of K02-A001: the piston's speed, one fixed notch at the pin's */}
        <rect x={barX} y={barY - 5} width={barW} height={10} rx={3} fill="none" stroke="var(--text)" strokeWidth={1.5 * u} />
        <rect x={barX} y={barY - 5} width={barFill} height={10} rx={3} fill="var(--arrow-v)" data-bar-fill={sizes ? sizes.B.toFixed(4) : '0'} />
        <line x1={notchX} y1={barY - 10} x2={notchX} y2={barY + 10} stroke="var(--text)" strokeWidth={2 * u} />
        <text x={notchX} y={barY + 22} fontSize={12 * u} textAnchor="middle" fill="var(--text)" {...halo(u)}>Crank pin {formatSpeed(lengthOf(vA))} m/s</text>
      </g> : <ScaleBar at={SCALE_BAR_AT} scale={scale} unit="m/s" pxPerUnit={px} />}
      <circle className="vel-hit" cx={As[0]} cy={As[1]} r={22 * u} data-testid="vel-hit" {...crank.handle} />
    </svg>
    <p className="vel-note" data-testid="vel-note">{SPEED_NOTE}</p>
    <div className="vel-handle"><label><span className="vel-cue" aria-hidden={touched}>{touched ? '' : 'Drag the crank pin, or use the slider'}</span>
      <input type="range" min={0} max={360} step={1} value={Math.round(deg)} aria-label="Crank angle" aria-valuetext={Math.round(deg) + ' degrees'} data-testid="vel-slider"
        onChange={(e) => crank.move(+e.target.value)} onKeyDown={crank.keys} /></label></div>
    <p className="vel-observation" role="status" data-testid="vel-observation">{sentence}</p>
    {state ? <p className="vel-state" data-testid="vel-state">{state}</p> : null}
    <div className="vel-controls">
      <Button tone="primary" onClick={crank.toggle} data-testid="vel-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={reset} data-testid="vel-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      {step === 2 ? <Button tone="primary" onClick={() => { crank.setPlaying(false); col.press(); }} data-testid="vel-collect">{COLLECT_LABEL}</Button> : null}
      <Button className="vel-next" onClick={goNext} data-testid="vel-next">{step === 1 ? 'Next: collect the arrows' : 'Next: build the triangle'}<ArrowRight size={16} aria-hidden="true" /></Button>
    </div>
    <details className="vel-more"><summary>More</summary><div className="vel-more-body">
      <dl className="vel-numbers" data-testid="vel-numbers" aria-label={`Values at a crank angle of ${Math.round(deg)} degrees`}>
        <div><dt>Crank angle</dt><dd>{Math.round(deg)}°</dd></div>
        <div><dt>Piston position from the crank shaft</dt><dd>{v.xMm === undefined ? 'no value' : v.xMm.toFixed(1) + ' mm'}</dd></div>
        <div><dt>Speed of the crank pin</dt><dd>{formatSpeed(lengthOf(vA))} m/s</dd></div>
        <div><dt>Speed of the piston (negative toward the crank shaft)</dt><dd data-testid="vel-v">{v.vB ? signed(v.vB[0]) + ' m/s' : 'no value'}</dd></div>
        <div><dt>Turning rate of the rod (counter-clockwise +)</dt><dd data-testid="vel-w3">{signed(v.omega3)}{v.omega3 === undefined ? '' : ' rad/s'}</dd></div>
      </dl>
      <p data-testid="vel-equation">v<sub>B</sub> = v<sub>A</sub> + v<sub>BA</sub>, and v<sub>BA</sub> is at right angles to the rod.</p>
      <p data-testid="vel-om">{OM === null ? '' : `Piston speed = ω × OM, where M is where the rod's line meets the line through O at right angles to the stroke. Here OM = ${OM.toFixed(1)} mm.`}</p>
      <p data-testid="vel-hidden">Links: crank {R_MM} mm, rod {L_MM} mm, in line. Crank speed {OMEGA} rad/s counter-clockwise (about 955 rev/min). Angle measured from the extended stop.</p>
      <details className="joint-assumptions"><summary>Model assumptions</summary><p>Ideal rigid links and frictionless pins; the crank turns at a steady declared speed; forces are not shown. Draft content, faculty review pending.</p></details>
    </div></details>
  </section>;
}
