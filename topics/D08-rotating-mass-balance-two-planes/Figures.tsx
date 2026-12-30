// The figures of the written pages of D08, and the problems as those pages take them: each with its hints, the drawing kit where the
// learner draws, and the way into the Experiment where the specification gives one. All drawings are original, in the style of the
// Experiment. Every value comes from model.ts through view.ts, content.ts and lesson.ts; nothing here works a force or an unbalance out.
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { GearProblem } from '../../src/shared/gears/lesson';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { CASES, HINTS, TRY_IN_LAB, items, paramsOf, practice, worked } from './content';
import { Hints } from './Hints';
import { DrawingKit, WorkedDrawing, drawingOf, drawnProblem } from './Kit';
import type { KitCase, useDrawings } from './Kit';
import { BEARING_STILLS, FIGURES, PLANE_GAPS_MM, planesApart } from './lesson';
import { EndPicture, Label, PolygonPicture, SidePicture, boxOfPolygon, forceStep, sideBox } from './Rig';
import type { Polygon } from './Rig';
import type { Params } from './model';
import {
  constructionOf, coupleDrawing, fig, forceDrawing, massTable, massText, mm, numberOf, pairCase, presetCase, sig, solved, withExactBalance,
} from './view';

const words = (k: string) => FIGURES[k]!.text;
function Fig({ k, note, children }: { k: string; note?: ReactNode; children: ReactNode }) {
  return <figure className="gear-figure" data-figure={k}>{children}<figcaption>{FIGURES[k]!.title}.{note ? <> {note}</> : null}</figcaption></figure>;
}

const shaft = presetCase(), balanced = withExactBalance(), pair = pairCase();

/** The side view and the end view of one case, numbered or labelled by mass. */
function Views({ params, label, names, step, support, endNames }: {
  params: Params; label: string; names?: readonly string[]; endNames?: readonly string[]; step?: number; support?: 'bearings' | 'none';
}) {
  return <div className="d08-views">
    <SidePicture params={params} phiRad={0} step={step} names={names} {...(support ? { support } : {})} label={'Side view. ' + label} />
    <EndPicture params={params} phiRad={0} step={step} names={endNames} label={'End view from the right-hand end. ' + label} />
  </div>;
}

/** A polygon with its name and whether it closes. `plain` leaves the arrow labels out, for the small drawings. */
function Named({ title, drawing, label, plain = false }: { title: string; drawing: Polygon; label: string; plain?: boolean }) {
  const bare = plain ? { ...drawing, arrows: drawing.arrows.map((a) => ({ ...a, label: '' })), balance: drawing.balance.map((a) => ({ ...a, label: '' })) } : drawing;
  return <div className="d08-named">
    <p>{title}</p>
    <PolygonPicture drawing={bare} box={boxOfPolygon(bare)} label={label} />
  </div>;
}

function CoupleTable() {
  const table = massTable(shaft);
  return <Fig k="coupleTable" note={`Dashed: the total, U_z = ${table.couple}.`}>
    <div className="gear-scroll" role="region" aria-label="Table of the three masses about plane L" tabIndex={0}><table className="gear-table">
      <thead><tr>{table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{table.rows.map((r, i) => <tr key={i}>{r.map((cell, n) => (n === 0 ? <th key={n} scope="row">{cell}</th> : <td key={n}>{cell}</td>))}</tr>)}</tbody>
    </table></div>
    <PolygonPicture className="d08-polygon" drawing={coupleDrawing(shaft)} box={boxOfPolygon(coupleDrawing(shaft))} label={words('coupleTable')} />
  </Fig>;
}

/** The three-mass shaft before two-plane balancing, and after it with no force arrows, both at the scale of the first. */
function BearingForces() {
  const step = forceStep(sideBox(shaft).rim, [shaft]);
  return <>
    {([['Before balancing', shaft, BEARING_STILLS.before], ['After two-plane balancing', balanced, BEARING_STILLS.after]] as const).map(([state, params, words]) => <div key={state} className="d08-case-row">
      <p><strong>{state}</strong></p>
      <Views params={params} label={`${state}. ${words}`} step={step} />
    </div>)}
  </>;
}

const THREE: readonly (readonly [string, Params])[] = [['Unbalanced', shaft], ['Balanced at rest only', pair], ['Fully balanced', balanced]];
function ThreeShafts() {
  return <Fig k="threeShafts">
    {THREE.map(([state, params]) => {
      const force = forceDrawing(params), couple = coupleDrawing(params);
      const closes = (p: Polygon) => (p.total && !p.closedMarker ? 'open' : 'closes');
      return <div key={state} className="d08-case-row">
        <p><strong>{state}</strong></p>
        <div className="d08-two">
          <Named plain title={`Force polygon: ${closes(force)}`} drawing={force} label={`${state}: the force polygon ${closes(force) === 'open' ? 'does not close' : 'closes'}.`} />
          <Named plain title={`Couple polygon: ${closes(couple)}`} drawing={couple} label={`${state}: the couple polygon ${closes(couple) === 'open' ? 'does not close' : 'closes'}.`} />
        </div>
      </div>;
    })}
  </Fig>;
}

/** Side views of the shaft with the balance planes ever closer, and the two balance masses the model finds for each. */
function CloserPlanes() {
  const gaps = PLANE_GAPS_MM.filter((g) => g !== 300);
  const span = mm(shaft.bearings.bM - shaft.bearings.aM), a = mm(shaft.bearings.aM);
  const { svg, u } = useStageScale(360), x = (z: number) => 30 + ((z - a) / span) * 300;
  // The lines of words keep their size on screen, so a row is taller where the drawing is narrower.
  const row = 82 + 50 * u, heaviest = Math.max(...gaps.map((g) => numberOf(solved(planesApart(g)).correctionMassL)));
  return <svg ref={svg} viewBox={`0 0 360 ${gaps.length * row}`} role="img" aria-label={words('closerPlanes')}>
    {gaps.map((gap, i) => {
      const params = planesApart(gap), run = solved(params), y = i * row + 44 + 50 * u;
      const balance = [
        { name: 'L', at: x(mm(params.planes.lM)), kg: numberOf(run.correctionMassL), angle: numberOf(run.correctionAngleL), side: -1 },
        { name: 'M', at: x(mm(params.planes.mM)), kg: numberOf(run.correctionMassM), angle: numberOf(run.correctionAngleM), side: 1 },
      ];
      return <g key={gap}>
        <Label x={180} y={y - 36 - 30 * u} u={u} bold>{`${gap} mm apart`}</Label>
        <Label x={180} y={y - 36 - 8 * u} u={u}>{`${sig(balance[0]!.kg)} kg in L, ${sig(balance[1]!.kg)} kg in M`}</Label>
        <line x1={x(a) - 8} x2={x(a + span) + 8} y1={y} y2={y} stroke="var(--coupler)" strokeWidth={6 * u} strokeLinecap="round" />
        {[a, a + span].map((z) => <path key={z} d={`M${x(z)} ${y + 3 * u}l${-9 * u} ${15 * u}h${18 * u}Z`} fill="var(--stage)" stroke="var(--ground)" strokeWidth={2 * u} />)}
        {balance.map((m) => {
          // A dot whose area grows with the mass, on the side of the axis the mass is on at rotor angle 0.
          const r = 4 + 9 * Math.sqrt(m.kg / heaviest), centre = y - Math.sign(Math.sin(m.angle)) * (r + 8);
          return <g key={m.name} data-balance={m.name}>
            <line x1={m.at} x2={m.at} y1={y - 22} y2={y + 22} stroke="var(--output)" strokeWidth={2 * u} strokeDasharray={`${4 * u} ${4 * u}`} />
            <line x1={m.at} x2={m.at} y1={y} y2={centre} stroke="var(--muted)" strokeWidth={2 * u} />
            <circle cx={m.at} cy={centre} r={r} fill="var(--stage)" stroke="var(--output)" strokeWidth={2.5 * u} />
            <Label x={m.at + m.side * (r + 9 * u)} y={centre + 4 * u} u={u} size={12}>{m.name}</Label>
          </g>;
        })}
      </g>;
    })}
  </svg>;
}

// ---- The worked examples ---------------------------------------------------------------------------------------------------------------

const c1 = CASES.P001, c2 = CASES.P002, c3 = CASES.P003, c4 = CASES.P004;
const numbered = (n: number) => Array.from({ length: n }, (_, i) => String(i + 1));
type LabCase = 'P001' | 'P003' | 'P005' | 'P008';
const inLab = (id: LabCase) => <p className="d08-try-link">{TRY_IN_LAB['D08-' + id]} <Link className="gear-link" to={`/lab/D08/experiment?case=${id}`} data-testid={'d08-open-' + id}>Try it in the lab</Link></p>;

/** The way into the lab of a practice problem: only after a right answer, or once the solution is shown (SSOT 3.4). */
function LabAfter({ id }: { id: 'P005' | 'P008' }) {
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

const kitCase = (g: typeof CASES.P006 | typeof CASES.P102, mode: KitCase['mode']): KitCase => {
  const params = paramsOf(g.masses, g);
  return { c: constructionOf(params, g.unitKgmm, g.unitKgmm2), params, masses: g.masses, planes: [g.planes[0], g.planes[1]], mode };
};
const kitOf = { 'D08-P006': kitCase(CASES.P006, 'balance'), 'D08-P102': kitCase(CASES.P102, 'totals') } as const;
const twoKit = constructionOf(paramsOf(c2.masses, c2), c2.unitKgmm, c2.unitKgmm2);

/** What stands in the figure place of a practice problem or a question: its hints, and the kit or the way to the lab where it has one. */
function Extras({ p }: { p: GearProblem }) {
  const id = p.id, kit = kitOf[id as keyof typeof kitOf];
  return <>
    {/* For question 2 the ladder of the kit is the hint: it starts at the first step that is off. */}
    {id === 'D08-P102' ? null : <Hints lines={HINTS[id]!} />}
    {kit ? <DrawingKit id={id} k={kit} practice={p.kind === 'practice'} {...(id === 'D08-P102' ? { rungs: [HINTS[id]![1]!, HINTS[id]![2]!] as const } : {})} /> : null}
    {id === 'D08-P005' ? <LabAfter id="P005" /> : null}
    {id === 'D08-P008' ? <LabAfter id="P008" /> : null}
  </>;
}

/** The figures by the keys of lesson.ts and content.ts, and the extras of every practice problem and question by its id. */
export const figures: Readonly<Record<string, ReactNode>> = {
  shaft: <Fig k="shaft"><Views params={shaft} label={words('shaft')} /></Fig>,
  couplePair: <Fig k="couplePair" note="Arrows on the masses: their pulls, not to a scale. Arrows at the bearings: the pushes of the shaft on them.">
    <SidePicture params={pair} phiRad={Math.PI / 2} step={forceStep(sideBox(pair).rim, [pair])} pulls label={words('couplePair')} />
  </Fig>,
  coupleTable: <CoupleTable />,
  threeShafts: <ThreeShafts />,
  closedPolygons: <Fig k="closedPolygons" note="Thin dashed: the total of the masses. Thick dashed: the balance arrows.">
    <div className="d08-two">
      <Named title="1. Couple polygon" drawing={coupleDrawing(balanced)} label={'Couple polygon, closed by the M balance arrow. ' + words('closedPolygons')} />
      <Named title="2. Force polygon" drawing={forceDrawing(balanced)} label={'Force polygon, closed by the M and L balance arrows. ' + words('closedPolygons')} />
    </div>
  </Fig>,
  twoReferences: <Fig k="twoReferences">
    <div className="d08-two">
      <Named title="About plane L" drawing={coupleDrawing(balanced)} label={'Couple polygon about plane L. ' + words('twoReferences')} />
      <Named title="About plane M" drawing={coupleDrawing({ ...balanced, referenceM: balanced.planes.mM })} label={'Couple polygon about plane M. ' + words('twoReferences')} />
    </div>
  </Fig>,
  closerPlanes: <Fig k="closerPlanes"><CloserPlanes /></Fig>,
  bearingForces: <Fig k="bearingForces" note="At rotor angle 0."><BearingForces /></Fig>,
  p001Shaft: <><Fig k="p001Shaft"><Views params={paramsOf(c1.masses, c1)} label={words('p001Shaft')} names={c1.masses.map((g, i) => `${i + 1}: ${massText(g.kg)}`)} endNames={numbered(c1.masses.length)} /></Fig>{inLab('P001')}</>,
  p002Drawing: <Fig k="p002Drawing" note="The drawing grows as you show the steps.">
    <Views params={paramsOf(c2.masses, c2)} label={words('p002Drawing')} support="none" names={c2.masses.map((g, i) => `${i + 1}: ${massText(g.kg)}`)} endNames={numbered(c2.masses.length)} />
    <WorkedDrawing c={twoKit} label={'worked example 2. ' + words('p002Drawing')} />
  </Fig>,
  p003Overhung: <><Fig k="p003Overhung"><Views params={paramsOf(c3.masses, c3)} label={words('p003Overhung')} names={c3.masses.map((g, i) => `${i + 1}: ${massText(g.kg)}`)} endNames={numbered(c3.masses.length)} /></Fig>{inLab('P003')}</>,
  p004Pair: <Fig k="p004Pair" note={`Planes and bearings at ${c4.planes[0]} and ${fig(c4.planes[1], 0)} mm.`}><Views params={paramsOf(c4.masses, c4)} label={words('p004Pair')} names={c4.masses.map((g, i) => `${i + 1}: ${massText(g.kg)}`)} endNames={numbered(c4.masses.length)} /></Fig>,
  ...Object.fromEntries([...practice, ...items].map((p) => [p.id, <Extras key={p.id} p={p} />])),
};

/** A practice problem or question as the shared page takes it: its extras in the figure place, its hints there and not on the card, and a
 *  drawn problem marked against the learner's own drawing. */
function slotted(p: GearProblem, drawings: ReturnType<typeof useDrawings>): GearProblem {
  const shown: GearProblem = { ...p, figure: p.id };
  delete (shown as { hint?: string }).hint;
  if (p.id === 'D08-P006' || p.id === 'D08-P102') return drawnProblem(shown, kitOf[p.id], drawingOf(drawings, p.id));
  return shown;
}
export const solveProblems = (drawings: ReturnType<typeof useDrawings>): readonly GearProblem[] => [...worked, ...practice.map((p) => slotted(p, drawings))];
export const assessmentItems = (drawings: ReturnType<typeof useDrawings>): readonly GearProblem[] => items.map((p) => slotted(p, drawings));
