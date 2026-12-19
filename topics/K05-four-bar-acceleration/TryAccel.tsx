import { initialAngle } from '../../src/shared/plant/bench/spec';
// K05 Experiment, activities 1 and 2 of the topic SSOT 3.2: "A steady crank still accelerates" and "Two parts at the rocker end"; activity 3 is TryBuild.tsx.
// One stage, one instruction, one handle, one observation after an action (X1, KF12). Every number comes from model.ts through view.ts;
// this file draws and times and solves nothing. The crank hook is the shared Chapter 2 one.
import { useMemo, useState } from 'react';
import { ArrowRight, Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { Arrow, ScaleBar } from '../../src/shared/kinematics/ArrowKit';
import { lengthOf } from '../../src/shared/kinematics/arrows';
import { useCrank } from '../../src/shared/kinematics/useCrank';
import { velocitiesAt } from '../K01-relative-velocity-four-bar/model';
import { Rig } from '../K01-relative-velocity-four-bar/Rig';
import { TryBuild } from './TryBuild';
import {
  INSTRUCTION_1, INSTRUCTION_2, LEGEND_2, NORMAL_LABEL, NO_PART_SENTENCE, OMEGA, OMEGA_TWICE, PRESET, SCALE_BAR_AT, START_1, START_2, STAGE, SUM_LABEL, TWICE_LABEL,
  DEG, at, badge, formatAccel, observation1, observation2, playRate, poseAt, scale1, scale2, speedNote, stateSentence, toStage
} from './view';

type Step = 1 | 2 | 3;

export function TryAccel() {
  const [step, setStep] = useState<Step>(1), [omega, setOmega] = useState(OMEGA), [sum, setSum] = useState(false), [twiceDone, setTwiceDone] = useState(false);
  const crank = useCrank({ startDeg: initialAngle('K05',START_1), playDegPerS: playRate(omega), stageW: STAGE.w });
  const { deg, playing, touched, px, svg } = crank;
  const scale = useMemo(() => (step === 1 ? scale1() : scale2()), [step]), u = 1 / px;
  const pose = poseAt(deg) ?? poseAt(Math.round(deg)) ?? poseAt(START_1)!, a = at(deg, omega), valid = a.status === 'valid';
  const As = toStage(pose.A), Bs = toStage(pose.B);
  const vel = velocitiesAt(PRESET, deg * DEG, omega), speedA = (PRESET[0] / 1000) * omega, speedB = vel.status === 'valid' ? lengthOf(vel.vB!) : null;

  const goNext = () => { crank.setPlaying(false); setSum(false); if (step === 1) { setOmega(OMEGA); crank.move(START_2); setStep(2); } else setStep(3); };
  const reset = () => { crank.reset(); setSum(false); setOmega(OMEGA); setTwiceDone(false); if (step === 2) crank.move(START_2); };
  const toggleTwice = () => { crank.setPlaying(false); setTwiceDone(true); setOmega((w) => (w === OMEGA ? OMEGA_TWICE : OMEGA)); };

  if (step === 3) return <TryBuild />;
  const sentence = step === 1 ? (touched || twiceDone ? observation1(omega === OMEGA_TWICE || twiceDone) : '') : (sum ? observation2() : '');
  const state = valid ? stateSentence(a) : stateSentence(a);
  const noPart = step === 2 && valid && lengthOf(a.aBn!) < 0.005 && state !== '';
  const signed = (x: number | undefined, unit: string) => (x === undefined ? 'no value' : (x >= 0 ? '+' : '−') + (Math.abs(x) < 10 ? Math.abs(x).toFixed(2) : Math.abs(x).toFixed(1)) + ' ' + unit);
  return <section className="try-velocity" data-testid="try-velocity" aria-label="Acceleration arrows of a four-bar" data-step={step}>
    <p className="vel-step" data-testid="vel-step">Activity {step} of 3</p>
    <p className="vel-instruction" data-testid="vel-instruction">{step === 1 ? INSTRUCTION_1 : INSTRUCTION_2}</p>
    <p className="vel-badge" data-testid="vel-badge" role="status">{badge(playing, omega)}</p>
    <svg ref={svg} className="vel-stage" viewBox={`${STAGE.x} ${STAGE.y} ${STAGE.w} ${STAGE.h}`} role="img" data-testid="vel-stage" data-ready="true"
      aria-label={`${step === 1 ? 'Crank' : 'Four-bar linkage'} with its acceleration arrows. The numbers are in the table under More.`}>
      <rect x={STAGE.x} y={STAGE.y} width={STAGE.w} height={STAGE.h} fill="var(--stage)" />
      <Rig pose={pose} u={u} handle crankOnly={step === 1} />
      {valid && step === 1 ? <Arrow at={As} vec={a.aA!} scale={scale} kind="an" base="a" sub="A" pxPerUnit={px} labelAt="mid" /> : null}
      {valid && step === 2 ? <>
        <Arrow at={Bs} vec={a.aBn!} scale={scale} kind="an" base="a" sub="Bn" pxPerUnit={px} labelAt="mid" labelMinPx={60} />
        <Arrow at={Bs} vec={a.aBt!} scale={scale} kind="at" base="a" sub="Bt" pxPerUnit={px} labelAt="mid" labelMinPx={60} />
        {sum ? <Arrow at={Bs} vec={a.aB!} scale={scale} kind="a" base="a" sub="B" pxPerUnit={px} labelAt="mid" labelMinPx={60} /> : null}
      </> : null}
      <ScaleBar at={SCALE_BAR_AT} scale={scale} unit="m/s²" pxPerUnit={px} />
      <circle className="vel-hit" cx={As[0]} cy={As[1]} r={22 * u} data-testid="vel-hit" {...crank.handle} />
    </svg>
    <p className="vel-note" data-testid="vel-note">{speedNote(omega)}</p>
    {step === 2 ? <p className="vel-note" data-testid="k05-legend">{LEGEND_2}</p> : null}
    <div className="vel-handle"><label><span className="vel-cue" aria-hidden={touched}>{touched ? '' : 'Drag the crank pin, or use the slider'}</span>
      <input type="range" min={0} max={360} step={1} value={Math.round(deg)} aria-label="Crank angle" aria-valuetext={Math.round(deg) + ' degrees'} data-testid="vel-slider"
        onChange={(e) => crank.move(+e.target.value)} onKeyDown={crank.keys} /></label></div>
    <p className="vel-observation" role="status" data-testid="vel-observation">{sentence}</p>
    {state ? <p className="vel-state" data-testid="vel-state">{state}</p> : null}
    {noPart ? <p className="vel-state" data-testid="vel-nopart">{NO_PART_SENTENCE}</p> : null}
    <div className="vel-controls">
      <Button tone="primary" onClick={crank.toggle} data-testid="vel-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={reset} data-testid="vel-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      {step === 1 ? <Button onClick={toggleTwice} aria-pressed={omega === OMEGA_TWICE} data-testid="k05-twice">{omega === OMEGA_TWICE ? NORMAL_LABEL : TWICE_LABEL}</Button>
        : <Button onClick={() => { crank.setPlaying(false); setSum(true); }} aria-pressed={sum} data-testid="k05-sum">{SUM_LABEL}</Button>}
      <Button className="vel-next" onClick={goNext} data-testid="vel-next">{step === 1 ? 'Next: two parts at B' : 'Next: build the diagram'}<ArrowRight size={16} aria-hidden="true" /></Button>
    </div>
    <details className="vel-more"><summary>More</summary><div className="vel-more-body">
      <dl className="vel-numbers" data-testid="vel-numbers" aria-label={`Values at a crank angle of ${Math.round(deg)} degrees`}>
        <div><dt>Crank angle</dt><dd>{Math.round(deg)}°</dd></div>
        <div><dt>Speed of the crank pin</dt><dd data-testid="vel-vA">{speedA.toFixed(2)} m/s</dd></div>
        <div><dt>Acceleration of the crank pin, toward the crank shaft</dt><dd data-testid="vel-aA">{valid ? formatAccel(lengthOf(a.aA!)) + ' m/s²' : 'no value'}</dd></div>
        {step === 2 ? <>
          <div><dt>Speed of the rocker end B</dt><dd data-testid="vel-vB">{speedB === null ? 'no value' : speedB.toFixed(2) + ' m/s'}</dd></div>
          <div><dt>Part toward the pivot O4</dt><dd data-testid="vel-aBn">{valid ? formatAccel(lengthOf(a.aBn!)) + ' m/s²' : 'no value'}</dd></div>
          <div><dt>Part along the path</dt><dd data-testid="vel-aBt">{valid ? formatAccel(lengthOf(a.aBt!)) + ' m/s²' : 'no value'}</dd></div>
          <div><dt>Acceleration of B (the sum)</dt><dd data-testid="vel-aB">{valid ? formatAccel(lengthOf(a.aB!)) + ' m/s²' : 'no value'}</dd></div>
          <div><dt>Turning acceleration of the coupler (counter-clockwise +)</dt><dd data-testid="vel-alpha3">{valid ? signed(a.alpha3, 'rad/s²') : 'no value'}</dd></div>
          <div><dt>Turning acceleration of the rocker (counter-clockwise +)</dt><dd data-testid="vel-alpha4">{valid ? signed(a.alpha4, 'rad/s²') : 'no value'}</dd></div>
        </> : null}
      </dl>
      <p data-testid="vel-equation">{step === 1 ? <>a<sub>A</sub> = ω² × O<sub>2</sub>A, toward O<sub>2</sub>. Double the speed and every acceleration is four times as large.</>
        : <>a<sub>B</sub> = ω<sub>4</sub>² × O<sub>4</sub>B toward O<sub>4</sub>, plus α<sub>4</sub> × O<sub>4</sub>B along the path.</>}</p>
      <p data-testid="vel-hidden">Links: crank {PRESET[0]} mm, coupler {PRESET[1]} mm, rocker {PRESET[2]} mm, frame {PRESET[3]} mm. Crank speed {omega} rad/s counter-clockwise, steady. Open assembly, rocker above the frame line.</p>
      <details className="joint-assumptions"><summary>Model assumptions</summary><p>Ideal rigid links and frictionless pins; the crank turns at a steady declared speed; forces are not shown. Draft content, faculty review pending.</p></details>
    </div></details>
  </section>;
}
