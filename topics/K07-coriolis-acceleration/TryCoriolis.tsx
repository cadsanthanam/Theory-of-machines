// K07 Experiment, the three activities of the topic SSOT 3.2: "Which way does it point?" (K07-A001), "Where the 2 comes from" (K07-A002) and "Find it in the shaper" (K07-A003).
// One stage, one instruction, one action, one observation (X1, KF12). Every number comes from model.ts through view.ts; this file draws and times and solves nothing.
// Activity 1 is answered by a short form (the four directions) instead of dragging the arrow head: the keyboard and form route of KC2; a pointer route is not built.
import { useMemo, useState } from 'react';
import { ArrowRight, Check, Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { Arrow, ScaleBar, halo } from '../../src/shared/kinematics/ArrowKit';
import { formatAccel, shapeOf } from '../../src/shared/kinematics/arrows';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { useCrank } from '../../src/shared/kinematics/useCrank';
import '../../src/shared/kinematics/choice.css';
import { Rig } from './Rig';
import { ARM_CASES, armAccel } from './model';
import {
  ARM, CHOICES, CRANK_CENTRE, INSTRUCTION_1, INSTRUCTION_2, INSTRUCTION_3, PLAY_DEG_PER_S, REASON_NEXT, RIGHT_1, SCALE_BAR_AT, SCALE_BAR_V_AT, SPEED_NOTE, STAGE, START_3, WRONG_1,
  armDir, at3, badge, blockAt, caseLabel, caseSentence, cycleStats, observation1, observation3, peakSentence, REVERSED, reasonSentence, rightChoice, scale3, scaleArmA, scaleArmV, stateSentence, toStage
} from './view';

type Step = 1 | 2 | 3;
const signed = (x: number | undefined, d = 2) => (x === undefined ? 'no value' : (Math.abs(x) < 0.5 * 10 ** -d ? '' : x >= 0 ? '+' : '−') + Math.abs(x).toFixed(d));
const DEG = Math.PI / 180;

/** The arm drawn on the stage: a bar from the pivot, the block on it, and a curved arrow around the pivot for the sense it turns. */
function ArmDrawing({ omega, rho, u }: { omega: number; rho: number; u: number }) {
  const P = ARM.pivot, { e } = armDir(), end: Vec = [P[0] + e[0] * ARM.lengthMm, P[1] - e[1] * ARM.lengthMm], B = blockAt(rho), a = ARM.angleDeg;
  // curved arrow: a circle arc of radius 60 beside the pivot on the side opposite the arm; counter-clockwise runs 150 to 250 degrees, clockwise the other way
  const r = 62, from = omega > 0 ? 150 : 250, to = omega > 0 ? 250 : 150, pts: string[] = [];
  for (let i = 0; i <= 24; i++) { const th = (from + ((to - from) * i) / 24) * DEG; pts.push(`${(P[0] + r * Math.cos(th)).toFixed(1)},${(P[1] - r * Math.sin(th)).toFixed(1)}`); }
  const tip = (to * DEG), tan: Vec = omega > 0 ? [-Math.sin(tip), -Math.cos(tip)] : [Math.sin(tip), Math.cos(tip)], hx = P[0] + r * Math.cos(tip), hy = P[1] - r * Math.sin(tip);
  const n: Vec = [-tan[1], tan[0]], hl = 11 * u, hw = 5 * u;
  void a;
  return <g data-rig="arm">
    <line x1={P[0]} y1={P[1]} x2={end[0]} y2={end[1]} stroke="var(--ground)" strokeWidth={11} strokeLinecap="round" data-link="arm" />
    <line x1={P[0] + e[0] * 40} y1={P[1] - e[1] * 40} x2={end[0] - e[0] * 14} y2={end[1] + e[1] * 14} stroke="var(--stage)" strokeWidth={4} strokeLinecap="round" />
    <rect x={B[0] - 12} y={B[1] - 8} width={24} height={16} rx={2} fill="var(--surface)" stroke="var(--text)" strokeWidth={2} transform={`rotate(${-ARM.angleDeg} ${B[0]} ${B[1]})`} data-testid="k07-block" />
    <circle cx={P[0]} cy={P[1]} r={5} fill="var(--surface)" stroke="var(--text)" strokeWidth={1.5} />
    <polyline points={pts.join(' ')} fill="none" stroke="var(--text)" strokeWidth={2 * u} data-testid="k07-turn" />
    <polygon points={`${hx + tan[0] * hl},${hy + tan[1] * hl} ${hx + n[0] * hw},${hy + n[1] * hw} ${hx - n[0] * hw},${hy - n[1] * hw}`} fill="var(--text)" />
    <text x={P[0] - 30} y={P[1] + 92} fontSize={13 * u} fill="var(--text)" {...halo(u)} textAnchor="middle">{Math.abs(omega)} rad/s</text>
  </g>;
}

export function TryCoriolis() {
  const [step, setStep] = useState<Step>(1), [k, setK] = useState(0), [choice, setChoice] = useState<number | null>(null), [verdict, setVerdict] = useState<'none' | 'right' | 'wrong'>('none');
  const [done, setDone] = useState(false), [press, setPress] = useState(0), [all, setAll] = useState(false), [reversed, setReversed] = useState(false);
  const crank = useCrank({ startDeg: START_3, playDegPerS: reversed ? -PLAY_DEG_PER_S : PLAY_DEG_PER_S, stageW: STAGE.w, pivot: CRANK_CENTRE });
  const { deg, playing, touched, px, svg } = crank, u = 1 / px;
  const sA = useMemo(scaleArmA, []), sV = useMemo(scaleArmV, []), s3 = useMemo(scale3, []);
  const c = ARM_CASES[k]!, arm = armAccel(c), { t: tArm, e: eArm } = armDir(), block = blockAt(c.rho);
  const a = at3(deg, reversed), valid = a.status === 'valid';
  const B = valid ? toStage(a.B!) : ([0, 0] as Vec);
  const go = (to: Step) => { crank.setPlaying(false); setStep(to); setPress(0); setAll(false); setReversed(false); if (to === 3) crank.move(START_3); };
  const reset = () => {
    crank.reset(); setPress(0); setAll(false); setReversed(false); setChoice(null); setVerdict('none'); setDone(false); setK(0);
    if (step === 3) crank.move(START_3);
  };
  const check = () => { if (choice === null) return; setVerdict(choice === rightChoice(c) ? 'right' : 'wrong'); };
  const nextCase = () => { if (k < ARM_CASES.length - 1) { setK(k + 1); setChoice(null); setVerdict('none'); } else setDone(true); };
  const sentence = step === 1 ? (done ? observation1() : verdict === 'right' ? RIGHT_1 : verdict === 'wrong' ? WRONG_1 : '') : step === 2 ? reasonSentence(press) : (touched ? observation3() : '');
  const state = step === 3 && valid ? stateSentence(a) : '';
  const stats = cycleStats();
  const vec = (d: Vec, size: number): Vec => [d[0] * size, d[1] * size];
  const coriolisArm = vec(tArm, arm.coriolis);
  return <section className="try-velocity try-coriolis" data-testid="try-velocity" aria-label="Acceleration arrows of a turning arm and a shaper drive" data-step={step}>
    <p className="vel-step" data-testid="vel-step">Activity {step} of 3</p>
    <p className="vel-instruction" data-testid="vel-instruction">{step === 1 ? INSTRUCTION_1 : step === 2 ? INSTRUCTION_2 : INSTRUCTION_3}</p>
    <p className="vel-badge" data-testid="vel-badge" role="status">{badge(step === 3 && playing)}</p>
    <svg ref={svg} className="vel-stage" viewBox={`${STAGE.x} ${STAGE.y} ${STAGE.w} ${STAGE.h}`} role="img" data-testid="vel-stage" data-ready="true"
      aria-label={step === 3 ? 'Shaper drive: a crank, a slotted lever and a ram, with acceleration arrows at the block. The numbers are in the table under More.' : 'A turning arm with a block that slides along it, with arrows at the block. The numbers are in the table under More.'}>
      <rect x={STAGE.x} y={STAGE.y} width={STAGE.w} height={STAGE.h} fill="var(--stage)" />
      {step < 3 ? <>
        <ArmDrawing omega={c.omega} rho={c.rho} u={u} />
        <Arrow at={block} vec={vec(eArm, c.s)} scale={sV} kind="v" base="s" pxPerUnit={px} labelAt="tip" />
        {step === 1 && verdict === 'right' ? <Arrow at={block} vec={coriolisArm} scale={sA} kind="ac" base="a" sub="C" pxPerUnit={px} labelAt="tip" /> : null}
        {step === 2 && press >= 1 ? <Arrow at={block} vec={vec(tArm, arm.half)} scale={sA} kind="ac" base="ωs" pxPerUnit={px} labelAt="mid" /> : null}
        {step === 2 && press >= 2 ? <Arrow at={[block[0] + tArm[0] * arm.half * sA.unitsPer, block[1] - tArm[1] * arm.half * sA.unitsPer]} vec={vec(tArm, arm.half)} scale={sA} kind="ac" base="ωs" pxPerUnit={px} labelAt="mid" /> : null}
        <ScaleBar at={SCALE_BAR_V_AT} scale={sV} unit="m/s" pxPerUnit={px} />
        <ScaleBar at={SCALE_BAR_AT} scale={sA} unit="m/s²" pxPerUnit={px} />
      </> : null}
      {step === 3 && valid ? <>
        <Rig a={a} u={u} handle />
        {all ? <>
          {/* the other four parts: a part too short to draw (a chip or a zero ring) is left out here and is in the table under More, so the block is not covered */}
          {([['a', 'B', 'a', a.aB!], ['an', 'n', 'a', vec([-a.e![0], -a.e![1]], a.towardO!)], ['at', 't', 'a', vec(a.t!, a.path!)], ['a', 'S', 'a', vec(a.e!, a.slide!)]] as const)
            .filter(([, , , d]) => shapeOf(Math.hypot(d[0], d[1]), s3, px) === 'arrow')
            .map(([kind, sub, base, d]) => <Arrow key={sub} at={B} vec={d} scale={s3} kind={kind} base={base} sub={sub} pxPerUnit={px} labelAt="tip" labelMinPx={40} />)}
        </> : null}
        <Arrow at={B} vec={vec(a.t!, a.coriolis!)} scale={s3} kind="ac" base="a" sub="C" pxPerUnit={px} labelAt="tip" />
        <ScaleBar at={SCALE_BAR_AT} scale={s3} unit="m/s²" pxPerUnit={px} />
        <circle className="vel-hit" cx={B[0]} cy={B[1]} r={22 * u} data-testid="vel-hit" {...crank.handle} />
      </> : null}
    </svg>
    {step === 1 ? <fieldset className="k07-choices" data-testid="k07-choices"><legend>{caseLabel(c)}. Which way does the Coriolis part point?</legend>
      {CHOICES.map((text, i) => <label key={text} className="kin-choice"><input type="radio" name="k07-way" checked={choice === i} onChange={() => { setChoice(i); setVerdict('none'); }} disabled={verdict === 'right'} data-testid={`k07-choice-${i}`} /><span className="kin-choice-dot" aria-hidden="true" />{text}</label>)}
    </fieldset> : null}
    <p className="vel-note" data-testid="vel-note">{SPEED_NOTE}</p>
    {step === 3 ? <div className="vel-handle"><label><span className="vel-cue" aria-hidden={touched}>{touched ? '' : 'Drag the crank pin, or use the slider'}</span>
      <input type="range" min={0} max={360} step={1} value={Math.round(deg)} aria-label="Crank angle" aria-valuetext={Math.round(deg) + ' degrees'} data-testid="vel-slider"
        onChange={(e) => crank.move(+e.target.value)} onKeyDown={crank.keys} /></label></div> : null}
    <p className="vel-observation" role="status" data-testid="vel-observation">{sentence}</p>
    {state ? <p className="vel-state" data-testid="vel-state">{state}</p> : null}
    <div className="vel-controls">
      {step === 1 ? (verdict === 'right' && !done
        ? <Button tone="primary" onClick={nextCase} data-testid="k07-next-case">{k < ARM_CASES.length - 1 ? 'Next case' : 'Finish'}<ArrowRight size={16} aria-hidden="true" /></Button>
        : <Button tone="primary" onClick={check} disabled={choice === null || verdict === 'right' || done} data-testid="k07-check"><Check size={16} aria-hidden="true" />Check</Button>) : null}
      {step === 2 ? <Button tone="primary" onClick={() => setPress((n) => Math.min(2, n + 1))} disabled={press >= 2} data-testid="k07-next-reason">{REASON_NEXT[press]}</Button> : null}
      {step === 3 ? <Button tone="primary" onClick={crank.toggle} data-testid="vel-play">{playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{playing ? 'Pause' : 'Play'}</Button> : null}
      {step === 3 ? <Button onClick={() => setAll((x) => !x)} data-testid="k07-all" aria-pressed={all}>{all ? 'Hide the other arrows' : 'Show four parts and their sum'}</Button> : null}
      <Button onClick={reset} data-testid="vel-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
      {step < 3 ? <Button className="vel-next" onClick={() => go((step + 1) as Step)} data-testid="vel-next">{step === 1 ? 'Next: the two reasons' : 'Next: the shaper'}<ArrowRight size={16} aria-hidden="true" /></Button> : null}
    </div>
    <details className="vel-more"><summary>More</summary><div className="vel-more-body">
      {step < 3 ? <dl className="vel-numbers" data-testid="vel-numbers" aria-label="Values for the case shown">
        <div><dt>Case</dt><dd data-testid="k07-case">{caseSentence(c)}</dd></div>
        <div><dt>Coriolis part, 2 ω s (anticlockwise side +)</dt><dd data-testid="vel-coriolis">{signed(arm.coriolis)} m/s²</dd></div>
        <div><dt>Part toward the pivot, ω² ρ</dt><dd data-testid="vel-toward">{formatAccel(arm.towardPivot)} m/s²</dd></div>
        <div><dt>Distance of the block from the pivot</dt><dd>{c.rho.toFixed(2)} m</dd></div>
      </dl> : <>
        <dl className="vel-numbers" data-testid="vel-numbers" aria-label={`Values at a crank angle of ${Math.round(deg)} degrees`}>
          <div><dt>Crank angle</dt><dd>{Math.round(deg)}°</dd></div>
          <div><dt>Sliding speed of the block, s (away from O +)</dt><dd data-testid="vel-s">{valid ? signed(a.s) + ' m/s' : 'no value'}</dd></div>
          <div><dt>Angular speed of the lever, ω<sub>L</sub> (anticlockwise +)</dt><dd data-testid="vel-wl">{valid ? signed(a.omegaL) + ' rad/s' : 'no value'}</dd></div>
          <div><dt>Coriolis part, 2 s ω<sub>L</sub> (anticlockwise side +)</dt><dd data-testid="vel-coriolis">{valid ? signed(a.coriolis, 3) + ' m/s²' : 'no value'}</dd></div>
          <div><dt>Lever point (the point of the lever under the pin), part toward O</dt><dd data-testid="vel-toward">{valid ? formatAccel(a.towardO!) + ' m/s²' : 'no value'}</dd></div>
          <div><dt>Lever point, part along its path (anticlockwise +)</dt><dd data-testid="vel-path">{valid ? signed(a.path, 3) + ' m/s²' : 'no value'}</dd></div>
          <div><dt>Sliding acceleration along the slot (away from O +)</dt><dd data-testid="vel-slide">{valid ? signed(a.slide, 3) + ' m/s²' : 'no value'}</dd></div>
          <div><dt>Angular acceleration of the lever (anticlockwise +)</dt><dd data-testid="vel-alpha">{valid ? signed(a.alphaL) + ' rad/s²' : 'no value'}</dd></div>
          <div><dt>Ram acceleration (negative is the cutting direction)</dt><dd data-testid="vel-ram">{valid ? signed(a.aR, 3) + ' m/s²' : 'no value'}</dd></div>
          <div><dt>Acceleration of the pin</dt><dd data-testid="vel-ab">{valid ? formatAccel(Math.hypot(a.aB![0], a.aB![1])) + ' m/s²' : 'no value'}</dd></div>
          <div><dt>Greatest Coriolis part</dt><dd data-testid="vel-peak">{peakSentence()}</dd></div>
          <div><dt>Zero at crank angles</dt><dd data-testid="vel-zeros">{stats.zeros.map((d) => d.toFixed(0) + '°').join(', ')}</dd></div>
        </dl>
        <p><Button onClick={() => { crank.setPlaying(false); setReversed((x) => !x); }} data-testid="k07-reverse" aria-pressed={reversed}>{reversed ? 'Run the motor the first way' : 'Run the motor the other way'}</Button></p>
        {reversed ? <p data-testid="k07-reversed">{REVERSED} Sliding speed now {valid ? signed(a.s) : 'no value'} m/s.</p> : null}
      </>}
      <p data-testid="vel-equation">The Coriolis part is 2 × (angular speed of the link) × (sliding speed), across the link. It needs both.{step === 3 ? ' The pin\'s acceleration is the sum of the four parts, with the crank at a steady speed.' : ''}</p>
      <p data-testid="vel-hidden">{step < 3 ? 'Arm: 350 mm long, the block 0.30 m from the pivot, turning at 2 rad/s and sliding at 0.50 m/s.' : `Shaper: pivot distance d = ${200} mm, crank r = ${100} mm, lever L = ${180} mm, rod ${270} mm. Crank speed 3.14 rad/s (30 rev/min). The crank centre is straight above the lever pivot, and the ram guide is the lever length above that pivot. The crank angle is measured anticlockwise from the horizontal line through the crank centre to the right. The ram cuts toward the left.`} Forces are not shown; the Coriolis part is an acceleration.</p>
      <details className="joint-assumptions"><summary>Model assumptions</summary><p>Ideal rigid links and frictionless pins and slot; the crank and the arm turn at a steady declared speed. Draft content, faculty review pending.</p></details>
    </div></details>
  </section>;
}
