import { initialAngle } from '../../src/shared/plant/bench/spec';
// K03 Experiment, the three activities of the topic SSOT 3.2: "Split the pin's speed" (K03-A001), "Pass it on" (K03-A002) and "Cut and return" (K03-A003).
// One stage, one instruction, one handle (the crank pin), one action, one observation (X1, KF12). Every number comes from model.ts through view.ts;
// this file draws and times and solves nothing. The crank hook is the shared Chapter 2 one, turning the crank about its own centre.
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { Arrow, ScaleBar, halo } from '../../src/shared/kinematics/ArrowKit';
import { formatSpeed, lengthOf } from '../../src/shared/kinematics/arrows';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { useCrank } from '../../src/shared/kinematics/useCrank';
import { PRESET } from './model';
import { Rig } from './Rig';
import {
  CRANK_CENTRE, INSTRUCTION_1, INSTRUCTION_2, INSTRUCTION_3, LEGEND_1, LINK_NAMES, NEXT_LINK, OBSERVATION_1, OMEGA, PLAY_DEG_PER_S, SCALE_BAR_AT, SPEED_NOTE, STAGE, START_1, START_3,
  at, badge, cycleStats, linkSentence, observation3, passed, peakDegs, scale1, scale23, stateSentence, toStage
} from './view';

type Step = 1 | 2 | 3;
const signed = (x: number | undefined, d = 2) => (x === undefined ? 'no value' : (Math.abs(x) < 0.5 * 10 ** -d ? '' : x >= 0 ? '+' : '−') + Math.abs(x).toFixed(d));
export function TryQuickReturn() {
  const [step, setStep] = useState<Step>(1), [press, setPress] = useState(0), [seen, setSeen] = useState({ cut: false, back: false });
  const crank = useCrank({ startDeg: initialAngle('K03',START_1), playDegPerS: PLAY_DEG_PER_S, stageW: STAGE.w, pivot: CRANK_CENTRE });
  const { deg, playing, touched, px, svg } = crank, prev = useRef(deg);
  const v = at(deg), u = 1 / px, peaks = useMemo(() => peakDegs(), []);
  const scale = useMemo(() => (step === 1 ? scale1() : scale23()), [step]);
  // activity 3: the two strokes count as seen when the crank has passed the angle of their greatest speed
  useEffect(() => {
    if (step === 3) {
      // read the previous angle now: a state updater runs later, after prev.current has moved on
      const from = prev.current, cut = passed(from, deg, peaks.cut), back = passed(from, deg, peaks.back);
      if (cut || back) setSeen((s) => ({ cut: s.cut || cut, back: s.back || back }));
    }
    prev.current = deg;
  }, [deg, step, peaks]);

  const go = (to: Step) => { crank.setPlaying(false); setPress(0); setSeen({ cut: false, back: false }); crank.move(to === 3 ? START_3 : START_1); prev.current = to === 3 ? START_3 : START_1; setStep(to); };
  const reset = () => { crank.reset(); setPress(0); setSeen({ cut: false, back: false }); prev.current = step === 3 ? START_3 : START_1; if (step === 3) crank.move(START_3); };
  const valid = v.status === 'valid', B = valid ? toStage(v.B!) : ([0, 0] as Vec), P = valid ? toStage(v.P!) : ([0, 0] as Vec), R = valid ? toStage(v.R!) : ([0, 0] as Vec);
  const sentence = step === 1 ? (touched ? OBSERVATION_1 : '') : step === 2 ? (press > 0 ? linkSentence(press, v) : '') : (seen.cut && seen.back ? observation3() : '');
  const state = step === 1 ? stateSentence(v) : '';
  const stats = cycleStats(), L = PRESET.LMm;
  const ramMarks: Vec[] = step === 3 && valid ? [at(peaks.cut), at(peaks.back)].map((q) => toStage(q.R!)) : [];
  // the part of the pin's velocity across the slot, as the lever point's velocity at B (activity 2, press 1): the same vector, drawn at B
  const lever = valid ? ([v.t![0] * v.across!, v.t![1] * v.across!] as Vec) : ([0, 0] as Vec);
  return <section className="try-velocity" data-testid="try-velocity" aria-label="Velocity arrows of a shaper drive" data-step={step}>
    <p className="vel-step" data-testid="vel-step">Activity {step} of 3</p>
    <p className="vel-instruction" data-testid="vel-instruction">{step === 1 ? INSTRUCTION_1 : step === 2 ? INSTRUCTION_2 : INSTRUCTION_3}</p>
    <p className="vel-badge" data-testid="vel-badge" role="status">{badge(playing)}</p>
    <svg ref={svg} className="vel-stage" viewBox={`${STAGE.x} ${STAGE.y} ${STAGE.w} ${STAGE.h}`} role="img" data-testid="vel-stage" data-ready="true"
      aria-label={`Shaper drive: a crank of ${PRESET.rMm} mm, a slotted lever pivoted ${PRESET.dMm} mm below the crank centre, and a ram on a rail, with velocity arrows. The numbers are in the table under More.`}>
      <rect x={STAGE.x} y={STAGE.y} width={STAGE.w} height={STAGE.h} fill="var(--stage)" />
      <Rig v={v} u={u} handle />
      {valid && step === 1 ? <>
        <Arrow at={B} vec={v.vB!} scale={scale} kind="v" base="v" sub="B" pxPerUnit={px} labelAt="tip" />
        <Arrow at={B} vec={[v.e![0] * v.along!, v.e![1] * v.along!]} scale={scale} kind="v" base="v" sub="S" pxPerUnit={px} labelAt="mid" />
        <Arrow at={B} vec={lever} scale={scale} kind="v" base="v" sub="T" pxPerUnit={px} labelAt="mid" />
      </> : null}
      {valid && step === 2 ? <>
        <Arrow at={B} vec={v.vB!} scale={scale} kind="v" base="v" sub="B" pxPerUnit={px} labelAt="tip" />
        {press >= 1 ? <Arrow at={B} vec={lever} scale={scale} kind="v" base="v" sub="T" pxPerUnit={px} labelAt="mid" /> : null}
        {press >= 2 ? <Arrow at={P} vec={v.vP!} scale={scale} kind="v" base="v" sub="P" pxPerUnit={px} labelAt="tip" /> : null}
        {press >= 3 ? <Arrow at={R} vec={[v.vR!, 0]} scale={scale} kind="v" base="v" sub="R" pxPerUnit={px} labelAt="tip" /> : null}
      </> : null}
      {valid && step === 3 ? <>
        <Arrow at={R} vec={[v.vR!, 0]} scale={scale} kind="v" base="v" sub="R" pxPerUnit={px} labelAt="tip" />
        {ramMarks.map((m, i) => (i === 0 ? seen.cut : seen.back) ? <g key={i} data-testid={i === 0 ? 'k03-mark-cut' : 'k03-mark-back'} aria-hidden="true">
          {/* both greatest speeds fall at the same ram position (the lever is upright): the cut label goes above the rail, the return label below it */}
          <line x1={m[0]} y1={m[1] + (i === 0 ? -34 : 34)} x2={m[0]} y2={m[1] + (i === 0 ? -54 : 54)} stroke="var(--text)" strokeWidth={2 * u} />
          <text x={m[0]} y={m[1] + (i === 0 ? -54 - 6 * u : 54 + 12 * u)} fontSize={12 * u} textAnchor="middle" fill="var(--text)" {...halo(u)}>{formatSpeed(i === 0 ? stats.cut.speed : stats.back.speed)} m/s {i === 0 ? 'cut' : 'return'}</text></g> : null)}
      </> : null}
      <ScaleBar at={SCALE_BAR_AT} scale={scale} unit="m/s" pxPerUnit={px} />
      <circle className="vel-hit" cx={B[0]} cy={B[1]} r={22 * u} data-testid="vel-hit" {...crank.handle} />
    </svg>
    {step === 1 ? <p className="vel-legend" data-testid="k03-legend">{LEGEND_1}</p> : null}
    <p className="vel-note" data-testid="vel-note">{SPEED_NOTE}</p>
    <div className="vel-handle"><label><span className="vel-cue" aria-hidden={touched}>{touched ? '' : 'Drag the crank pin, or use the slider'}</span>
      <input type="range" min={0} max={360} step={1} value={Math.round(deg)} aria-label="Crank angle" aria-valuetext={Math.round(deg) + ' degrees'} data-testid="vel-slider"
        onChange={(e) => crank.move(+e.target.value)} onKeyDown={crank.keys} /></label></div>
    <p className="vel-observation" role="status" data-testid="vel-observation">{sentence}</p>
    {state ? <p className="vel-state" data-testid="vel-state">{state}</p> : null}
    <div className="vel-controls">
      <Button tone="primary" onClick={crank.toggle} data-testid="vel-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button>
      <Button onClick={reset} data-testid="vel-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      {step === 2 ? <Button tone="primary" onClick={() => { crank.setPlaying(false); setPress((n) => Math.min(3, n + 1)); }} disabled={press >= 3} data-testid="k03-next-link">{press >= 3 ? 'All links shown' : NEXT_LINK[press]}</Button> : null}
      {step < 3 ? <Button className="vel-next" onClick={() => go((step + 1) as Step)} data-testid="vel-next">{step === 1 ? 'Next: pass it on' : 'Next: cut and return'}<ArrowRight size={16} aria-hidden="true" /></Button> : null}
    </div>
    <details className="vel-more"><summary>More</summary><div className="vel-more-body">
      <dl className="vel-numbers" data-testid="vel-numbers" aria-label={`Values at a crank angle of ${Math.round(deg)} degrees`}>
        <div><dt>Crank angle</dt><dd>{Math.round(deg)}°</dd></div>
        <div><dt>Speed of the crank pin</dt><dd data-testid="vel-pin">{valid ? formatSpeed(lengthOf(v.vB!)) + ' m/s' : 'no value'}</dd></div>
        <div><dt>Along the slot (negative toward O)</dt><dd data-testid="vel-along">{valid ? signed(v.along) + ' m/s' : 'no value'}</dd></div>
        <div><dt>Across the slot (anticlockwise +)</dt><dd data-testid="vel-across">{valid ? signed(v.across) + ' m/s' : 'no value'}</dd></div>
        <div><dt>Turning rate of the lever (anticlockwise +)</dt><dd data-testid="vel-wl">{valid ? signed(v.omegaL) + ' rad/s' : 'no value'}</dd></div>
        <div><dt>Speed of the rod pin P</dt><dd data-testid="vel-vp">{valid ? formatSpeed(lengthOf(v.vP!)) + ' m/s' : 'no value'}</dd></div>
        <div><dt>Speed of the ram (negative is cutting)</dt><dd data-testid="vel-vr">{valid ? signed(v.vR) + ' m/s' : 'no value'}</dd></div>
        <div><dt>Turning rate of the rod (anticlockwise +)</dt><dd data-testid="vel-wrod">{valid ? signed(v.omegaRod) + ' rad/s' : 'no value'}</dd></div>
        {step === 3 ? <><div><dt>Greatest speed on the cut, at</dt><dd data-testid="vel-cut">{formatSpeed(stats.cut.speed)} m/s, {stats.cut.deg.toFixed(0)}°</dd></div>
          <div><dt>Greatest speed on the return, at</dt><dd data-testid="vel-back">{formatSpeed(stats.back.speed)} m/s, {stats.back.deg.toFixed(0)}°</dd></div>
          <div><dt>Mean speed on the cut, on the return</dt><dd data-testid="vel-mean">{stats.meanCut.toFixed(3)}, {stats.meanBack.toFixed(3)} m/s</dd></div></> : null}
      </dl>
      <p data-testid="vel-equation">ω<sub>L</sub> = (speed across the slot) / OB. The rod pin P moves at L × ω<sub>L</sub>. {step === 3 ? 'Ratio of the top speeds = (d + r) / (d − r), where the rod is not turning.' : ''}</p>
      <p data-testid="vel-hidden">Shaper: pivot distance d = {PRESET.dMm} mm, crank r = {PRESET.rMm} mm, rod pin P at L = {L} mm from the lever pivot, rod {PRESET.rodMm} mm. Crank speed {OMEGA.toFixed(2)} rad/s anticlockwise (30 rev/min). Crank angle measured from the line through C parallel to the ram; the lever pivot O is below the crank centre. The ram cuts toward the left.</p>
      {step === 2 && press > 0 ? <p data-testid="vel-links">{LINK_NAMES.slice(0, press).join(', ')}</p> : null}
      <details className="joint-assumptions"><summary>Model assumptions</summary><p>Ideal rigid links and frictionless pins and slot; the crank turns at a steady declared speed; forces are not shown. Draft content, faculty review pending.</p></details>
    </div></details>
  </section>;
}
