import { initialAngle } from '../../src/shared/plant/bench/spec';
// K06 Experiment, activities 1 to 3 of the topic SSOT 3.2: "The piston's acceleration through a turn", "The two parts at each stop" and
// "Short formula against exact". One stage, one instruction, one handle, one observation after an action (X1, KF12). Every number comes
// from model.ts through view.ts; this file draws and times and solves nothing. The crank hooks and the collect animation are the shared ones.
import { useMemo, useState } from 'react';
import { ArrowRight, Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { Arrow, ScaleBar, halo } from '../../src/shared/kinematics/ArrowKit';
import { lengthOf, lerp2 } from '../../src/shared/kinematics/arrows';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { useCollect, useCrank } from '../../src/shared/kinematics/useCrank';
import '../../src/shared/kinematics/choice.css';
import { velocitiesAt } from '../K02-slider-crank-velocity/model';
import { shortFormulaAccel } from './model';
import { Name, Rig, out } from './Rig';
import {
  BAR_MAX, COLLECT_LABEL, DEG, EXTENDED_DEG, FOLDED_DEG, INSTRUCTION_1, INSTRUCTION_2, INSTRUCTION_3, LEGEND_3, L_MM, OBSERVATION_1, OMEGA, PLAY_DEG_PER_S, POLE, R_MM, RODS, ROW, SCALE_BAR_AT, SPEED_NOTE,
  STAGE, START_DEG, STOP_SENTENCES, at, badge, formatAccel, formatSpeed, observation2, observation3, poseAt, rodsScale, stageScale, stateSentence, stopOf, toStage
} from './view';

type Step = 1 | 2 | 3;

export function TryAccel() {
  const [step, setStep] = useState<Step>(1), [rod, setRod] = useState<number>(L_MM);
  const crank = useCrank({ startDeg: initialAngle('K06',START_DEG), playDegPerS: PLAY_DEG_PER_S, stageW: STAGE.w }), col = useCollect();
  const { deg, playing, touched, px, svg } = crank;
  const l = step === 3 ? rod : L_MM, scale = useMemo(() => (step === 3 ? rodsScale() : stageScale()), [step]), u = 1 / px, fs = 13 * u;
  const pose = poseAt(deg, l) ?? poseAt(Math.round(deg), l) ?? poseAt(START_DEG, l)!, a = at(deg, l), vel = velocitiesAt(R_MM, l, deg * DEG, OMEGA);
  const As = toStage(pose.A), Bs = toStage(pose.B), valid = a.status === 'valid';
  const aA: Vec = a.aA ?? [0, 0], aBAn: Vec = a.aBAn ?? [0, 0], aB = a.aB;
  // Pole diagram of activity 2 (KV4): three rows so that parts lying along one line do not hide each other. Row 0: a_A from o'. Row 1: the rod's part
  // from the head of a_A. Row 2: the sum a_B from o'. The arrows keep their size and direction; only their start points move (a translation, with a fixed
  // sideways step of ROW stage units per row).
  const p = col.progress, headA: Vec = [POLE[0] + aA[0] * scale.unitsPer, POLE[1] - aA[1] * scale.unitsPer];
  const row1: Vec = [headA[0], headA[1] + ROW], row2: Vec = [POLE[0], POLE[1] + 2 * ROW];
  const stop = stopOf(deg);

  const goNext = () => { crank.setPlaying(false); col.clear(); if (step === 1) { crank.move(EXTENDED_DEG); setStep(2); } else { crank.move(90); setStep(3); } };
  const reset = () => { crank.reset(); col.clear(); if (step === 2) crank.move(EXTENDED_DEG); if (step === 3) { setRod(L_MM); crank.move(90); } };
  const goStop = (d: number) => { crank.setPlaying(false); col.clear(); crank.move(d); };

  const sentence = step === 1 ? (touched ? OBSERVATION_1 : '') : step === 2 ? (col.collected && p >= 1 && stop ? observation2(stop) : '') : (touched ? observation3(rod) : '');
  const state = valid ? (Math.abs(vel.vB?.[0] ?? 1) < 0.005 && step !== 3 && stop ? STOP_SENTENCES[stop] : stateSentence(a)) : stateSentence(a);
  const speed = vel.status === 'valid' ? lengthOf(vel.vB!) : null, short = shortFormulaAccel(R_MM, l, deg * DEG, OMEGA);
  const signed = (x: number | undefined, unit: string) => (x === undefined ? 'no value' : (x >= 0 ? '+' : '−') + formatAccel(x) + ' ' + unit);
  const barY = 100, barX = -90, barW = 160, barFill = speed === null ? 0 : (Math.min(speed, BAR_MAX) / BAR_MAX) * barW;
  const shortVec: Vec = [short, 0], SHORT_STEP = 16 * u;

  return <section className="try-velocity" data-testid="try-velocity" aria-label="Acceleration arrows of a slider-crank" data-step={step}>
    <p className="vel-step" data-testid="vel-step">Activity {step} of 3</p>
    <p className="vel-instruction" data-testid="vel-instruction">{step === 1 ? INSTRUCTION_1 : step === 2 ? INSTRUCTION_2 : INSTRUCTION_3}</p>
    <p className="vel-badge" data-testid="vel-badge" role="status">{badge(playing)}</p>
    <svg ref={svg} className="vel-stage" viewBox={`${STAGE.x} ${STAGE.y} ${STAGE.w} ${STAGE.h}`} role="img" data-testid="vel-stage" data-ready="true"
      aria-label={`Slider-crank with crank ${R_MM} mm and rod ${l} mm, with its acceleration arrows. The numbers are in the table under More.`}>
      <rect x={STAGE.x} y={STAGE.y} width={STAGE.w} height={STAGE.h} fill="var(--stage)" />
      <Rig pose={pose} lMm={l} u={u} handle={step !== 2} />
      {step === 2 && p > 0 ? <g aria-hidden="true">
        <circle cx={POLE[0]} cy={POLE[1]} r={3.5} fill="var(--text)" />
        <Name base="o′" x={POLE[0] + out(POLE, [POLE[0] + aA[0] * scale.unitsPer / 2, POLE[1]], 12 * u)[0]} y={POLE[1] - 10 * u} fs={fs} anchor="middle" />
      </g> : null}
      {valid && step === 1 && aB ? <Arrow at={Bs} vec={aB} scale={scale} kind="a" base="a" sub="B" pxPerUnit={px} labelAt="mid" labelMinPx={80} /> : null}
      {valid && step === 2 ? <>
        <Arrow at={p > 0 ? lerp2(As, POLE, p) : As} vec={aA} scale={scale} kind="an" base="a" sub="A" pxPerUnit={px} labelAt="mid" />
        <Arrow at={p > 0 ? lerp2(Bs, row1, p) : Bs} vec={aBAn} scale={scale} kind="an" base="a" sub="BA" pxPerUnit={px} labelAt="mid" />
        {p > 0 && aB ? <Arrow at={lerp2(Bs, row2, p)} vec={aB} scale={scale} kind="a" base="a" sub="B" pxPerUnit={px} labelAt="mid" /> : null}
      </> : null}
      {valid && step === 3 && aB ? <>
        <Arrow at={Bs} vec={aB} scale={scale} kind="a" base="a" sub="exact" pxPerUnit={px} labelAt="mid" labelMinPx={80} />
        <Arrow at={[Bs[0], Bs[1] + SHORT_STEP]} vec={shortVec} scale={scale} kind="a" base="a" sub="short" pxPerUnit={px} labelAt="mid" labelMinPx={80} opacity={0.6} />
      </> : null}
      {step === 1 ? <g data-testid="k06-bar" aria-hidden="true">{/* the speed bar: the piston's speed, so that speed and acceleration read side by side */}
        <rect x={barX} y={barY - 5} width={barW} height={10} rx={3} fill="none" stroke="var(--text)" strokeWidth={1.5 * u} />
        <rect x={barX} y={barY - 5} width={barFill} height={10} rx={3} fill="var(--arrow-v)" data-bar-fill={speed === null ? '0' : speed.toFixed(4)} />
        <text x={barX + barW + 10 * u} y={barY + 4 * u} fontSize={12 * u} fill="var(--text)" {...halo(u)}>Piston speed {speed === null ? 'no value' : formatSpeed(speed)} m/s</text>
      </g> : <ScaleBar at={SCALE_BAR_AT} scale={scale} unit="m/s²" pxPerUnit={px} />}
      {step !== 2 ? <circle className="vel-hit" cx={As[0]} cy={As[1]} r={22 * u} data-testid="vel-hit" {...crank.handle} /> : null}
    </svg>
    <p className="vel-note" data-testid="vel-note">{SPEED_NOTE}</p>
    {step === 3 ? <p className="vel-note" data-testid="k06-legend">{LEGEND_3}</p> : null}
    {step === 3 ? <fieldset className="vel-rods" data-testid="vel-rods"><legend>Rod length</legend>
      {RODS.map((r) => <label key={r} className="vel-rod-opt kin-choice"><input type="radio" name="k06-rod" value={r} checked={rod === r} data-testid={`vel-rod-${r}`}
        onChange={() => { crank.setPlaying(false); setRod(r); }} /><span className="kin-choice-dot" aria-hidden="true" />{r} mm</label>)}
    </fieldset> : null}
    {step !== 2 ? <div className="vel-handle"><label><span className="vel-cue" aria-hidden={touched}>{touched ? '' : 'Drag the crank pin, or use the slider'}</span>
      <input type="range" min={0} max={360} step={1} value={Math.round(deg)} aria-label="Crank angle" aria-valuetext={Math.round(deg) + ' degrees'} data-testid="vel-slider"
        onChange={(e) => crank.move(+e.target.value)} onKeyDown={crank.keys} /></label></div> : null}
    <p className="vel-observation" role="status" data-testid="vel-observation">{sentence}</p>
    {state ? <p className="vel-state" data-testid="vel-state">{state}</p> : null}
    <div className="vel-controls">
      {step === 2 ? <>
        <Button tone={stop === 'extended' ? 'primary' : 'secondary'} aria-pressed={stop === 'extended'} onClick={() => goStop(EXTENDED_DEG)} data-testid="k06-extended">Extended stop</Button>
        <Button tone={stop === 'folded' ? 'primary' : 'secondary'} aria-pressed={stop === 'folded'} onClick={() => goStop(FOLDED_DEG)} data-testid="k06-folded">Folded stop</Button>
        <Button tone="primary" onClick={() => { crank.setPlaying(false); col.press(); }} data-testid="vel-collect">{COLLECT_LABEL}</Button>
      </> : <Button tone="primary" onClick={crank.toggle} data-testid="vel-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>}
      <Button onClick={reset} data-testid="vel-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      {step < 3 ? <Button className="vel-next" onClick={goNext} data-testid="vel-next">{step === 1 ? 'Next: the two stops' : 'Next: short formula'}<ArrowRight size={16} aria-hidden="true" /></Button> : null}
    </div>
    <details className="vel-more"><summary>More</summary><div className="vel-more-body">
      <dl className="vel-numbers" data-testid="vel-numbers" aria-label={`Values at a crank angle of ${Math.round(deg)} degrees`}>
        <div><dt>Crank angle</dt><dd>{Math.round(deg)}°</dd></div>
        <div><dt>Piston position from the crank shaft</dt><dd>{a.xMm === undefined ? 'no value' : a.xMm.toFixed(1) + ' mm'}</dd></div>
        <div><dt>Speed of the piston (negative toward the crank shaft)</dt><dd data-testid="vel-v">{vel.vB ? (vel.vB[0] >= 0 ? '+' : '−') + formatSpeed(vel.vB[0]) + ' m/s' : 'no value'}</dd></div>
        <div><dt>Acceleration of the crank pin (toward the crank shaft)</dt><dd data-testid="vel-aA">{valid ? formatAccel(lengthOf(aA)) + ' m/s²' : 'no value'}</dd></div>
        <div><dt>Rod's part along the rod, toward the crank pin</dt><dd data-testid="vel-aBAn">{valid ? formatAccel(lengthOf(aBAn)) + ' m/s²' : 'no value'}</dd></div>
        <div><dt>Acceleration of the piston (negative toward the crank shaft)</dt><dd data-testid="vel-a">{valid && aB ? signed(aB[0], 'm/s²') : 'no value'}</dd></div>
        <div><dt>Angular acceleration of the rod (anticlockwise +)</dt><dd data-testid="vel-alpha3">{valid ? signed(a.alpha3, 'rad/s²') : 'no value'}</dd></div>
        <div><dt>Short formula, approximate</dt><dd data-testid="vel-short">{valid ? signed(short, 'm/s²') : 'no value'}</dd></div>
        <div><dt>Difference from the exact value</dt><dd data-testid="vel-diff">{valid && aB ? formatAccel(short - aB[0]) + ' m/s²' : 'no value'}</dd></div>
      </dl>
      <p data-testid="vel-equation">a<sub>B</sub> = a<sub>A</sub> + a<sub>BA</sub>. a<sub>A</sub> = ω² × OA, toward O. a<sub>BA</sub> has a part ω<sub>3</sub>² × AB along the rod, toward A, and a part α<sub>3</sub> × AB at right angles to it.</p>
      <p data-testid="vel-formula">Exact formula: a = −r ω² [cos θ + (n² cos 2θ + sin⁴ θ) / (n² − sin² θ)<sup>3/2</sup>], where n = rod ÷ crank. Short formula (approximate): a = −r ω² (cos θ + cos 2θ / n). At the stops the exact values are r ω² (1 + r/l) and r ω² (1 − r/l).</p>
      <p data-testid="vel-hidden">Links: crank {R_MM} mm, rod {l} mm, in line. Crank speed {OMEGA} rad/s anticlockwise (about 955 rev/min), steady. Angle measured from the extended stop.</p>
      <details className="joint-assumptions"><summary>Model assumptions</summary><p>Ideal rigid links and frictionless pins; the crank turns at a steady declared speed; forces are not shown. Draft content, faculty review pending.</p></details>
    </div></details>
  </section>;
}
