// The drawings and plots of the written pages of D10 (figure briefs of the manuscript), the drawing of each problem's case and the hints of the
// problems with their links into the Experiment. All drawings are original. Every value comes from model.ts through view.ts and content.ts.
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CASES, HINTS, items, practice, worked } from './content';
import type { PinCase } from './content';
import { Hints } from './Hints';
import { FIGURES, lesson } from './lesson';
import { SpeedTorqueChart, TurnChart } from './Plots';
import { Drawing, FreeBodies, Key, LINKAGE_BARS, SUPPORTS, linkagePose } from './Rig';
import {
  ACCELERATION_SCALE_NOTE, DEG, LINKS_MM, accelerationArrows, appliedCouples, degrees, frameArrows, freeBodies, inertiaArrows, paramsOf, poseOf, powerBars, queryOf, scaleNote, sig,
  speedCurve, tableRows, torquePlot, turnOf, labCaseOf,
} from './view';
import type { Arrow, Box, LabCaseId } from './view';

function Fig({ k, note, children }: { k: string; note?: ReactNode; children: ReactNode }) {
  return <figure className="gear-figure" data-figure={k}>{children}<figcaption>{FIGURES[k]!.title}.{note ? <> {note}</> : null}</figcaption></figure>;
}
const words = (k: string) => FIGURES[k]!.text;

/** The case every figure shows: the lesson's linkage, flat, 100 rad/s, crank at 90°, no load. */
const PRESET = paramsOf({ speedRadS: 100, load: false, plane: 'horizontal' });
const preset = () => queryOf(PRESET, 90 * DEG);

/** Figure 1. The Overview prints the title, so there is no caption. */
function LinkageFigure() {
  return <figure className="gear-figure" data-figure="linkage">
    <Drawing stage={{ x: -44, y: -38, width: 164, height: 134 }} label={words('linkage')} pose={linkagePose(preset())} bars={LINKAGE_BARS} supports={SUPPORTS} crankCircleMm={LINKS_MM.crank}
      linkNames notes={['100 rad/s']} axes />
  </figure>;
}

function AccelerationFigure() {
  const q = preset(), arrows = accelerationArrows(q), at = poseOf(q);
  return <Fig k="accelerations" note={ACCELERATION_SCALE_NOTE}>
    <Drawing stage={{ x: -36, y: -26, width: 140, height: 112 }} label={words('accelerations')} pose={{ ...linkagePose(q), G3: at.G3, G4: at.G4 }} bars={LINKAGE_BARS} supports={SUPPORTS} arrows={arrows} />
    <Key items={arrows} label="The accelerations drawn" />
  </Fig>;
}

/** Figure 2, part 2: the coupler alone, with its inertia force and couple and, to the acceleration scale, the acceleration they oppose. */
function InertiaFigure() {
  const q = preset(), at = poseOf(q), coupler = freeBodies(q, PRESET, 10).find((b) => b.key === 'coupler')!;
  const arrows: readonly Arrow[] = [inertiaArrows(q, 10)[0]!, accelerationArrows(q).find((a) => a.key === 'aG3')!];
  const couples = coupler.couples;
  return <Fig k="inertia" note={`${scaleNote(1)} The acceleration is drawn at 100 m/s² per grid square.`}>
    <Drawing stage={{ x: -30, y: 6, width: 125, height: 100 }} label={words('inertia')} pose={{ A: at.A, G3: at.G3, B: at.B }} bars={[{ name: 'coupler', from: 'A', to: 'B' }]} arrows={arrows} couples={couples} />
    <Key items={[...arrows, ...couples]} />
  </Fig>;
}

function ThreeDiagrams() {
  return <Fig k="three-diagrams" note={scaleNote(1)}>
    <FreeBodies q={preset()} params={PRESET} nPerSquare={10} />
  </Fig>;
}
function OrderFigure() {
  return <Fig k="order">
    <p className="d10-sr">{words('order')}</p>
    <FreeBodies q={preset()} params={PRESET} nPerSquare={10} values={false} order />
  </Fig>;
}

/** Figure 5: the crank's power as one bar, and the four parts of the rate of kinetic energy to the same scale. */
function PowerFigure() {
  const q = preset(), { crank, parts } = powerBars(q);
  const bar = (label: string, watts: number, kind: string) => <li key={label} data-part={kind}>
    <span>{label}</span><strong>{watts < 0 ? '−' : ''}{sig(Math.abs(watts), 4)} W{watts < 0 ? ', takes away' : ''}</strong>
    <span className="d10-track" aria-hidden="true"><span className={`d10-fill d10-fill-${kind}`} style={{ width: `${Math.min(100, (100 * Math.abs(watts)) / crank.watts)}%` }} /></span>
  </li>;
  return <Fig k="power">
    <ul className="d10-bars" aria-label="Power of the crank shaft beside the four parts of the rate of kinetic energy, to one scale">
      {bar(`${crank.label}, T ω₂`, crank.watts, 'crank')}
      {parts.map((p) => bar(p.label, p.watts, p.watts < 0 ? 'less' : 'more'))}
      <li data-part="total"><span>Total of the four</span><strong>{sig(q.kineticEnergyRateW, 4)} W</strong></li>
    </ul>
  </Fig>;
}

function TorqueSpeedFigure() {
  const marks = speedCurve(90, [10, 50, 100]), steps = speedCurve(90, Array.from({ length: 11 }, (_, i) => 10 * i));
  return <Fig k="torque-speed" note="No load, flat, crank at 90°.">
    <SpeedTorqueChart points={speedCurve(90)} marks={marks} thetaDeg={90} summary={words('torque-speed')}
      table={{ caption: 'Torque at 90° against crank speed', columns: ['Crank speed (rad/s)', 'Torque (N·m)'], rows: steps.map(([w, t]) => [String(w), sig(t)]) }} />
  </Fig>;
}

function TurnFigure() {
  return <Fig k="turn"><TurnChart plot={torquePlot(turnOf(PRESET))}
    table={{ caption: 'Torque every 30° of the turn', columns: ['Crank angle (degrees)', 'Torque (N·m)'], rows: tableRows(PRESET).map((r) => [r[0]!, r[1]!]) }} /></Fig>;
}

/** Figure 8: the frame with the two forces of the moving links and their sum, tip to tail. */
function FrameFigure() {
  const q = preset(), at = poseOf(q), [f2, f4, sum] = frameArrows(q, 10);
  const second: Arrow = { ...f4!, key: 'F41b', atMm: [f2!.atMm[0] + f2!.vecMm[0], f2!.atMm[1] + f2!.vecMm[1]] };
  return <Fig k="frame" note={`${scaleNote(1)} The dashed arrow is F₄₁ again, set on the tip of F₂₁ to add the two.`}>
    <Drawing stage={{ x: -30, y: -28, width: 135, height: 106 }} label={words('frame')} pose={{ O2: at.O2, O4: at.O4 }} bars={[LINKAGE_BARS[0]!]} supports={SUPPORTS} arrows={[f2!, f4!, second, sum!]} />
    <Key items={[f2!, f4!, sum!]} />
  </Fig>;
}

// ---- The case of a problem.
/** The linkage of a problem as its statement gives it: no force is drawn. */
export function CaseSketch({ c }: { c: PinCase }) {
  const { params } = c, q = queryOf(params, c.thetaDeg * DEG), frame = 1000 * params.frameM, at = poseOf(q, frame), pose = linkagePose(q, frame);
  const r = 1000 * params.crankM, points = [at.O2, at.A, at.B, at.O4];
  const x0 = Math.min(-r, ...points.map((p) => p[0])), x1 = Math.max(r, ...points.map((p) => p[0])), y0 = Math.min(-r, ...points.map((p) => p[1])), y1 = Math.max(r, ...points.map((p) => p[1]));
  const margin = 0.2 * (x1 - x0), stage: Box = { x: x0 - margin, y: y0 - margin, width: x1 - x0 + 2 * margin, height: y1 - y0 + 2.2 * margin };
  const upright = params.plane === 'vertical', load = params.rockerLoadCoupleNm, speed = params.crankSpeedRadPerS;
  const note = speed === 0 ? 'turned very slowly' : `${speed} rad/s`;
  const label = `The linkage of this problem: crank ${degrees(r)} mm, coupler ${degrees(1000 * params.couplerM)} mm, rocker ${degrees(1000 * params.rockerM)} mm, frame ${degrees(frame)} mm, crank at ${degrees(c.thetaDeg)}°, ${note}${upright ? ', standing upright' : ', lying flat'}${load ? `, with a load couple of ${degrees(Math.abs(load))} N·m clockwise on the rocker` : ''}.`;
  return <figure className="gear-figure d10-sketch">
    <Drawing stage={stage} label={label} pose={pose} bars={LINKAGE_BARS} supports={SUPPORTS} crankCircleMm={r} linkNames notes={[note]} gravity={upright}
      couples={appliedCouples(q, params).filter((x) => x.key === 'M4')} />
  </figure>;
}
/** The three free-body diagrams of a worked example, closed until asked for, with no sizes. */
function WorkedDiagrams({ c }: { c: PinCase }) {
  return <details className="d10-sub" data-testid="d10-worked-diagrams"><summary>The three free-body diagrams</summary>
    <FreeBodies q={queryOf(c.params, c.thetaDeg * DEG)} params={c.params} nPerSquare={10} values={false} />
  </details>;
}

/** The way into the Experiment with the problem's case set (topic SSOT 3.4). */
const inLab = (id: LabCaseId) => <p className="d10-try-link"><Link className="gear-link" to={`/lab/D10/experiment?case=${id}`} data-testid={'d10-open-' + id}>See this case in the Experiment</Link></p>;
/** The same for a practice problem, whose case prints its marked answers: only after a right answer, or once the solution is shown. */
function LabAfter({ id }: { id: LabCaseId }) {
  const box = useRef<HTMLDivElement>(null), [open, setOpen] = useState(false);
  // The shared card gives its figure no news of the answer, so this reads what the card prints.
  useEffect(() => {
    const card = box.current?.closest('article');
    if (!card) return;
    const look = () => setOpen(!!card.querySelector('[data-testid=gear-solution]') || !!card.querySelector('[data-testid=gear-result]')?.textContent?.startsWith('Right.'));
    look();
    const seen = new MutationObserver(look);
    seen.observe(card, { subtree: true, childList: true, characterData: true });
    return () => seen.disconnect();
  }, []);
  return <div ref={box}>{open ? inLab(id) : null}</div>;
}
const worksInLab = (id: string): ReactNode => { const asked = labCaseOf(id.slice(4)); return asked ? inLab(asked) : null; };
const practiceInLab = (id: string): ReactNode => { const asked = labCaseOf(id.slice(4)); return asked ? <LabAfter id={asked} /> : null; };

const drawings: Readonly<Record<string, ReactNode>> = {
  [lesson.overview.figure]: <LinkageFigure />, accelerations: <AccelerationFigure />, inertia: <InertiaFigure />, 'three-diagrams': <ThreeDiagrams />, order: <OrderFigure />,
  power: <PowerFigure />, 'torque-speed': <TorqueSpeedFigure />, turn: <TurnFigure />, frame: <FrameFigure />,
};

/** The slot of a problem: the drawing of its case and, for a practice problem or a question, its hints. */
export const slotOf = (id: string): string => `slot-${id}`;
const caseOf = (id: string): PinCase | undefined => (CASES as Readonly<Record<string, PinCase>>)[id.slice(4)];
/** The problems whose linkage, or whose place in the turn, differs from the lesson's preset and is worth a drawing of its own. */
const SKETCHED = ['D10-P003', 'D10-P004', 'D10-P103', 'D10-P104'];
const sketch = (id: string): ReactNode => (SKETCHED.includes(id) ? <CaseSketch c={caseOf(id)!} /> : null);

/** The figures by the keys of lesson.ts, and the slot of every problem. */
export const figures: Readonly<Record<string, ReactNode>> = {
  ...drawings,
  ...Object.fromEntries(worked.map((p) => [slotOf(p.id), <div key={p.id}><WorkedDiagrams c={caseOf(p.id)!} />{worksInLab(p.id)}</div>])),
  ...Object.fromEntries(practice.map((p) => [slotOf(p.id), <div key={p.id}>{sketch(p.id)}<Hints lines={HINTS[p.id]!} />{practiceInLab(p.id)}</div>])),
  ...Object.fromEntries(items.map((p) => [slotOf(p.id), <div key={p.id}>{sketch(p.id)}<Hints lines={HINTS[p.id]!} afterWrong solution={p.methods![0]!.steps} /></div>])),
};
