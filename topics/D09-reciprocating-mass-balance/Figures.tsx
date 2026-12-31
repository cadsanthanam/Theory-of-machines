// The figures of the written pages of D09, and the problems as those pages take them: each practice problem and question with its hints,
// and the way into the Experiment where the specification gives one. All drawings are original, in the style of the Experiment. Every
// value comes from model.ts through view.ts, content.ts and lesson.ts; nothing here works a force or a couple out.
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import type { PlotPoint } from '../../src/shared/charts/LinePlot';
import type { GearProblem } from '../../src/shared/gears/lesson';
import { CASES, HINTS, TRY_IN_LAB, items, paramsOf, practice, worked } from './content';
import { Hints } from './Hints';
import { FIGURES } from './lesson';
import type { Order, Params } from './model';
import { ArrowPicture, RockingPicture, SidePicture, TopPicture, boxOfDiagrams } from './Rig';
import type { Side } from './Rig';
import {
  EXPERIMENT, ORDER_NAMES, SHARE_LABELS, armDiagram, at, counterweightCurves, fig, forceCurves, forceText, listed, phasorDiagram, presetCase, queryOf, radians, shareCase, sideView, sig,
  solved, topView, engineCase,
} from './view';
import type { ArrowDiagram, FrameArrow } from './view';
import { diagramWords, noArmNote } from './words';

const words = (k: string) => FIGURES[k]!.text;
function Fig({ k, note, children }: { k: string; note?: ReactNode; children: ReactNode }) {
  return <figure className="gear-figure" data-figure={k}>{children}<figcaption>{FIGURES[k]!.title}.{note ? <> {note}</> : null}</figcaption></figure>;
}

const PRESET = presetCase();
const PER_NEWTON = EXPERIMENT.forceScale.units / EXPERIMENT.forceScale.newtons;
const AXIS_X = { name: 'Crank angle', unit: '°', min: 0, max: 360, step: 90 } as const;
const axisY = (limit: number) => ({ name: 'Force', unit: 'N', min: -limit, max: limit });
const pointsOf = (angles: readonly number[], values: readonly number[]): PlotPoint[] => angles.map((a, i) => [a, values[i]!]);
const reachOf = (params: Params) => ({ along: solved(params).exactLargestForce.value * PER_NEWTON, across: 0 });

// ---- The overview and the concepts --------------------------------------------------------------------------------------------------

function Shaking() {
  return <Fig k="shaking" note="On the right, z is in mm from the middle of the engine.">
    <div className="d09-two">
      <SidePicture data={sideView(PRESET, 0)} reach={reachOf(PRESET)} shake label="A one-cylinder engine on a test stand, with a two-headed arrow: shake along the cylinder." />
      <TopPicture data={topView(engineCase(4), 0)} label={`Four cylinders in a row seen from above; the cranks are at ${listed(EXPERIMENT.engines[4].map(String))} degrees.`} />
    </div>
  </Fig>;
}

function EndForces() {
  const reach = reachOf(PRESET);
  return <Fig k="endForces">
    <div className="d09-two">
      {([['outer', 0], ['inner', Math.PI]] as const).map(([end, theta]) => {
        const data = sideView(PRESET, theta);
        return <div key={end} className="d09-named">
          <p>At the {end} end of the stroke, θ = {theta === 0 ? 0 : 180}°</p>
          <SidePicture data={data} reach={reach} label={`The ${end} end of the stroke: the frame is pushed ${data.arrows[0]!.label} ${data.arrows[0]!.dx > 0 ? 'away from' : 'toward'} the shaft.`} />
        </div>;
      })}
    </div>
  </Fig>;
}

/** The window of the enlarged view about the quarter turn, in degrees. */
const NEAR = [80, 100] as const;
function Waves() {
  const plot = forceCurves(PRESET), curve = (id: string) => plot.curves.find((c) => c.id === id)!;
  const series = (['exact', 'primary', 'sum', 'secondary'] as const).map((id) => ({ name: curve(id).label, points: pointsOf(plot.angleDeg, curve(id).values) }));
  const near = (['exact', 'sum'] as const).map((id) => ({ name: curve(id).label, points: pointsOf(plot.angleDeg, curve(id).values).filter(([a]) => a >= NEAR[0] && a <= NEAR[1]) }));
  const values = near.flatMap((s) => s.points.map((p) => p[1]));
  const low = Math.floor(Math.min(...values) / 10) * 10, high = Math.ceil(Math.max(...values) / 10) * 10;
  const exact = curve('exact').values[90]!, sum = curve('sum').values[90]!;
  return <Fig k="waves" note={`Enlarged at 90°: the exact force is ${forceText(exact)} and the sum ${forceText(sum)}.`}>
    <LinePlot x={AXIS_X} y={axisY(plot.limitN)} height={260} series={series} summary={words('waves')} />
    <p className="d09-title">Enlarged, about 90°</p>
    <LinePlot x={{ name: 'Crank angle', unit: '°', min: NEAR[0], max: NEAR[1], step: 5 }} y={{ name: 'Force', unit: 'N', min: low, max: high }} height={190} series={near} cursor={{ x: 90, ys: [exact, sum] }}
      summary={`About a quarter turn the exact force and the sum run close together: at 90° ${forceText(exact)} and ${forceText(sum)}.`} />
  </Fig>;
}

function Counterweights() {
  const limit = counterweightCurves(shareCase(0)).limitN;
  return <Fig k="counterweights" note={`All four on one scale, from −${limit} to +${limit} N.`}>
    <div className="d09-two">
      {EXPERIMENT.shares.map((share, i) => {
        const params = shareCase(share), plot = counterweightCurves(params), left = solved(params).primaryLeftLargest!;
        const said = `Share ${SHARE_LABELS[i]}: largest once a turn, along ${forceText(left.along)}, across ${forceText(left.across)}.`;
        return <div key={share} className="d09-named">
          <p><strong>c = {SHARE_LABELS[i]}</strong></p>
          <LinePlot x={AXIS_X} y={axisY(plot.limitN)} height={190} series={plot.curves.slice(0, 2).map((c) => ({ name: c.label, points: pointsOf(plot.angleDeg, c.values) }))} summary={said} />
          <p>Largest once a turn: along {forceText(left.along)}, across {forceText(left.across)}.</p>
        </div>;
      })}
    </div>
  </Fig>;
}

/** One arrow diagram with its name, its scale and whether it closes. */
function Diagram({ params, order, arms = false, box, name }: { params: Params; order: Order; arms?: boolean; box: ArrowDiagram[]; name?: string }) {
  const diagram = arms ? armDiagram(params, order) : phasorDiagram(params, order);
  return <div className="d09-named">
    <p><strong>{name ?? ORDER_NAMES[order]}</strong> {diagram.scale}. {diagram.closedMarker ? 'Closed.' : `Dashed: the ${diagram.sum!.label.replace('sum: ', 'sum, ')}.`}{arms ? noArmNote(params, order) : ''}</p>
    <ArrowPicture className="d09-arrows" diagram={diagram} box={boxOfDiagrams(box)} label={diagramWords(diagram, params, order, arms)} />
  </div>;
}
const unitDiagrams = (params: Params) => [phasorDiagram(params, '1'), phasorDiagram(params, '2')];
const armDiagrams = (params: Params) => [armDiagram(params, '1'), armDiagram(params, '2')];
function Pair({ params, arms = false }: { params: Params; arms?: boolean }) {
  const box = arms ? armDiagrams(params) : unitDiagrams(params);
  return <div className="d09-two d09-pair">{(['1', '2'] as const).map((o) => <Diagram key={o} params={params} order={o} arms={arms} box={box} {...(arms ? { name: `${ORDER_NAMES[o]}, each arrow times z` } : {})} />)}</div>;
}

function Rocking() {
  const params = engineCase(2), run = solved(params), q = at(params, 0);
  // At 0° the once-a-turn couple of the two-cylinder engine about the upward axis is the model's own value, with its sign.
  const couple = q.engine.primaryCouple;
  return <Fig k="rocking" note="At crank angle 0°, seen from above, the shaft running left to right and the cylinders pointing up.">
    <RockingPicture cylinders={params.cylinders.map((c, i) => ({ zMm: (c.axialM ?? 0) * 1000, force: q.cylinders[i]!.primary, label: forceText(Math.abs(q.cylinders[i]!.primary)) }))}
      couple={{ value: couple, label: `${sig(run.primaryCouple)} N·m` }} label={words('rocking')} />
  </Fig>;
}

// ---- The worked problems ------------------------------------------------------------------------------------------------------------

const c1 = CASES.P001, c2 = CASES.P002, c3 = CASES.P003, c4 = CASES.P004;
const inLab = (id: 'P001' | 'P007') => <p className="d09-try-link">{TRY_IN_LAB['D09-' + id]} <Link className="gear-link" to={`/lab/D09/experiment?case=${id}`} data-testid={'d09-open-' + id}>Try it in the lab</Link></p>;

/** The engine of worked problem 1 with the two once-a-turn arrows on the frame, not the whole push the Experiment draws. */
function FirstWorked() {
  const params = paramsOf(c1), theta = radians(c1.deg), left = at(params, theta).counterweightLeft!;
  const arrows: FrameArrow[] = [
    { id: 'along', dx: left.alongPrimary * PER_NEWTON, dy: 0, label: forceText(Math.abs(left.alongPrimary)) },
    { id: 'across', dx: 0, dy: left.across * PER_NEWTON, label: forceText(Math.abs(left.across)) },
  ];
  const data: Side = sideView(params, theta);
  return <Fig k="p001SideView" note="The arrows are the once-a-turn force left on the frame: solid along the stroke, dashed across it.">
    <SidePicture data={data} arrows={arrows} reach={{ along: Math.abs(left.alongPrimary) * PER_NEWTON, across: Math.abs(left.across) * PER_NEWTON }} label={words('p001SideView')} />
  </Fig>;
}

function SecondWorked() {
  const ask = queryOf(paramsOf(c2)), angles = Array.from({ length: 361 }, (_, i) => i), left = angles.map((a) => ask(radians(a)).counterweightLeft!);
  const limit = Math.ceil(solved(paramsOf(c2)).primaryLeftLargest!.any / 500) * 500;
  return <Fig k="p002Curves" note="The once-a-turn force left only.">
    <LinePlot x={AXIS_X} y={axisY(limit)} height={250} series={[
      { name: 'along the stroke', points: pointsOf(angles, left.map((l) => l.alongPrimary)) },
      { name: 'across the stroke', points: pointsOf(angles, left.map((l) => l.across)) },
    ]} summary={words('p002Curves')} />
  </Fig>;
}

// ---- Practice problems and questions ------------------------------------------------------------------------------------------------

/** The way into the lab of practice problem 3: only after a right answer, or once the solution is shown (SSOT 3.4). */
function LabAfter() {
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
  return <div ref={box}>{open ? inLab('P007') : <p className="d09-try-link">{TRY_IN_LAB['D09-P007']}</p>}</div>;
}

/** What stands in the figure place of a practice problem or a question: its hints, and the way to the lab where it has one. */
function Extras({ p }: { p: GearProblem }) {
  return <>
    <Hints lines={HINTS[p.id]!} />
    {p.id === 'D09-P007' ? <LabAfter /> : null}
  </>;
}

/** The figures by the keys of lesson.ts and content.ts, and the extras of every practice problem and question by its id. */
export const figures: Readonly<Record<string, ReactNode>> = {
  shaking: <Shaking />,
  endForces: <EndForces />,
  waves: <Waves />,
  counterweights: <Counterweights />,
  triangles: <Fig k="triangles"><Pair params={engineCase(3)} /></Fig>,
  rocking: <Rocking />,
  p001SideView: <><FirstWorked />{inLab('P001')}</>,
  p002Curves: <SecondWorked />,
  p003Diagrams: <Fig k="p003Diagrams" note="In the top view, z is in mm from the middle of the engine.">
    <TopPicture className="d09-row" data={topView(paramsOf(c3), 0)} label={`Seen from above: cylinders 1 and 2, ${c3.pitchMm} mm apart, cranks at ${fig(c3.cranks[0], 0)} and ${fig(c3.cranks[1], 0)} degrees.`} />
    <Pair params={paramsOf(c3)} />
  </Fig>,
  p004Diagrams: <Fig k="p004Diagrams"><Pair params={paramsOf(c4)} /><Pair params={paramsOf(c4)} arms /></Fig>,
  ...Object.fromEntries([...practice, ...items].map((p) => [p.id, <Extras key={p.id} p={p} />])),
};

/** A practice problem or question as the shared page takes it: its hints in the figure place and not on the card. */
function slotted(p: GearProblem): GearProblem {
  const shown: GearProblem = { ...p, figure: p.id };
  delete (shown as { hint?: string }).hint;
  return shown;
}
export const solveProblems: readonly GearProblem[] = [...worked, ...practice.map(slotted)];
export const assessmentItems: readonly GearProblem[] = items.map(slotted);
