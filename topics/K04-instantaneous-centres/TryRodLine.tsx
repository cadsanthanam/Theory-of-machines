// K04 Experiment activity 3 (task K04-A003): "Three centres in one line". The rod's line, extended to the frame line, meets it at I24, the centre
// that links 2 and 4 share; the ratio of the turning speeds follows from its two distances. One stage, one handle (the crank pin), one action (X1, KF12).
// Every number comes from model.ts through view.ts; this file draws and solves nothing.
import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { halo } from '../../src/shared/kinematics/ArrowKit';
import { useCrank } from '../../src/shared/kinematics/useCrank';
import { clipLine } from '../../src/shared/construction/construction';
import { Rig } from '../K01-relative-velocity-four-bar/Rig';
import { centreCount } from './model';
import { EXTEND_LABEL, FOUR, FOUR_OMEGA, FOUR_STAGE, INSTRUCTION_3, START_3, at3, badge, fourPose, observation3, onFourStage, speedNote, state3, toStage } from './view';

export function TryRodLine() {
  const [extended, setExtended] = useState(false);
  const crank = useCrank({ startDeg: START_3, playDegPerS: 0, stageW: FOUR_STAGE.w });
  const { deg, touched, px, svg } = crank, u = 1 / px, fs = 13 * u;
  const c = at3(deg), pose = fourPose(deg) ?? fourPose(Math.round(deg)) ?? fourPose(START_3)!, As = toStage(pose.A), Bs = toStage(pose.B);
  const onStage = c.status === 'valid' && onFourStage(c.I24!);
  const box = { x0: FOUR_STAGE.x, y0: FOUR_STAGE.y, x1: FOUR_STAGE.x + FOUR_STAGE.w, y1: FOUR_STAGE.y + FOUR_STAGE.h };
  const seg = extended && c.status !== 'infeasible' && c.status !== 'invalid-input' ? clipLine(As, [Bs[0] - As[0], Bs[1] - As[1]], box) : null;
  const sentence = extended ? observation3(c) : '', state = state3(c, c.status !== 'valid' || onStage);
  const label = (text: string, x: number, y: number) => <text x={x} y={y} fontSize={fs} fill="var(--text)" fontWeight={600} textAnchor="middle" {...halo(u)}>{text}</text>;
  const g = FOUR[3];
  return <section className="try-velocity" data-testid="try-velocity" aria-label="Three centres in one line on a four-bar" data-step={3}>
    <p className="vel-step" data-testid="vel-step">Activity 3 of 3</p>
    <p className="vel-instruction" data-testid="vel-instruction">{INSTRUCTION_3}</p>
    <p className="vel-badge" data-testid="vel-badge" role="status">{badge(FOUR_OMEGA)}</p>
    <svg ref={svg} className="vel-stage" viewBox={`${FOUR_STAGE.x} ${FOUR_STAGE.y} ${FOUR_STAGE.w} ${FOUR_STAGE.h}`} role="img" data-testid="vel-stage" data-ready="true"
      aria-label={`Four-bar linkage with crank ${FOUR[0]} mm, coupler ${FOUR[1]} mm, rocker ${FOUR[2]} mm and frame ${FOUR[3]} mm. The numbers are in the table under More.`}>
      <rect x={FOUR_STAGE.x} y={FOUR_STAGE.y} width={FOUR_STAGE.w} height={FOUR_STAGE.h} fill="var(--stage)" />
      <Rig pose={pose} u={u} handle />
      {seg ? <line x1={seg[0][0]} y1={seg[0][1]} x2={seg[1][0]} y2={seg[1][1]} stroke="var(--accent)" strokeWidth={2 * u} strokeDasharray={`${7 * u} ${5 * u}`} data-testid="k04-extension" /> : null}
      {extended && c.status === 'valid' && onStage ? <g data-testid="k04-i24">
        <circle cx={c.I24!} cy={0} r={5} fill="var(--accent)" stroke="var(--stage)" strokeWidth={1.5} />
        {label('I', c.I24!, -12 * u)}
        {label(`${c.d12!.toFixed(1)} mm`, c.I24! / 2, -16 * u)}
        {label(`${c.d14!.toFixed(1)} mm`, (c.I24! + g) / 2, 24 * u)}
      </g> : null}
      <circle className="vel-hit" cx={As[0]} cy={As[1]} r={22 * u} data-testid="vel-hit" {...crank.handle} />
    </svg>
    <p className="vel-note" data-testid="vel-note">{speedNote(FOUR_OMEGA)}</p>
    <div className="vel-handle"><label><span className="vel-cue" aria-hidden={touched}>{touched ? '' : 'Drag the crank pin, or use the slider'}</span>
      <input type="range" min={0} max={360} step={1} value={Math.round(deg)} aria-label="Crank angle" aria-valuetext={Math.round(deg) + ' degrees'} data-testid="vel-slider"
        onChange={(e) => crank.move(+e.target.value)} onKeyDown={crank.keys} /></label></div>
    <p className="vel-observation" role="status" data-testid="vel-observation">{sentence}</p>
    {state ? <p className="vel-state" data-testid="vel-state">{state}</p> : null}
    <div className="vel-controls">
      <Button tone="primary" onClick={() => setExtended(true)} aria-pressed={extended} data-testid="k04-extend">{EXTEND_LABEL}</Button>
      <Button onClick={() => { crank.reset(); setExtended(false); }} data-testid="vel-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
    </div>
    <details className="vel-more"><summary>More</summary><div className="vel-more-body">
      <dl className="vel-numbers" data-testid="vel-numbers" aria-label={`Values at a crank angle of ${Math.round(deg)} degrees`}>
        <div><dt>Crank angle</dt><dd>{Math.round(deg)}°</dd></div>
        <div><dt>I from the crank pivot O2 (along the frame line)</dt><dd data-testid="vel-i24">{c.status === 'valid' ? c.I24!.toFixed(1) + ' mm' : c.status === 'at-infinity' ? 'at infinity' : 'no value'}</dd></div>
        <div><dt>Distance from I to O2</dt><dd data-testid="vel-d12">{c.d12 === undefined ? 'no value' : c.d12.toFixed(1) + ' mm'}</dd></div>
        <div><dt>Distance from I to O4</dt><dd data-testid="vel-d14">{c.d14 === undefined ? 'no value' : c.d14.toFixed(1) + ' mm'}</dd></div>
        <div><dt>Turning speed of the rocker</dt><dd data-testid="vel-w4">{c.omega4 === undefined ? 'no value' : c.omega4.toFixed(2) + ' rad/s'}</dd></div>
        <div><dt>Turning speed of the coupler</dt><dd data-testid="vel-w3">{c.omega3 === undefined ? 'no value' : c.omega3.toFixed(2) + ' rad/s'}</dd></div>
      </dl>
      <p data-testid="vel-equation">ω<sub>4</sub> / ω<sub>2</sub> = I<sub>12</sub>I<sub>24</sub> / I<sub>14</sub>I<sub>24</sub>. The centres I<sub>23</sub> (pin A), I<sub>34</sub> (pin B) and I<sub>24</sub> lie on one line, the coupler's.</p>
      <p data-testid="vel-count">A mechanism of n links has n (n − 1) / 2 centres. This four-bar has 4 links, so {centreCount(4)} centres.</p>
      <p data-testid="vel-hidden">Links: crank {FOUR[0]} mm, coupler {FOUR[1]} mm, rocker {FOUR[2]} mm, frame {FOUR[3]} mm. Crank speed {FOUR_OMEGA} rad/s counter-clockwise, steady. Open assembly, rocker above the frame line.</p>
      <details className="joint-assumptions"><summary>Model assumptions</summary><p>Ideal rigid links and frictionless pins; the three-centres rule is stated, not proved, here. Forces are not shown. Draft content, faculty review pending.</p></details>
    </div></details>
  </section>;
}
