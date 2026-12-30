// The drawings of the lesson and of the worked examples, the hints of the problems and the links to the lab. All drawings are original, in
// the style of the Experiment rig. Every radius, pressure, force and ratio comes from model.ts through view.ts and content.ts; nothing here
// works one out. The sketches of the worked examples show given data only and no result.
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { CASES, inputFor, items, solved } from './content';
import { Arrow, CONE_VIEW, Cone, ConeSection, Key, Label, PressureStrip, RING_VIEW, Ring, THIN_ROW, coneHeight, radiusRows } from './Rig';
import type { Point, RingProps } from './Rig';
import {
  ASSUMPTIONS, ASSUMPTION_NAMES, DEG, LAB_LINKS, NARROW_INNER_M, STRIP_TABLE_CAPTION, coneScene, figureTexts, force, frictionArrow, ringScene, thinRing, torque,
} from './view';
import type { Case } from './view';
import type { F03Input } from './model';

const TEXT = figureTexts();
/** The tables of the pressure graphs have a name each, as one page shows several. */
const STRIP_CAPTIONS = { collar: `${STRIP_TABLE_CAPTION}: the lesson’s collar`, solid: `${STRIP_TABLE_CAPTION}: a face with no hole` } as const;
/** The drawing of the third worked example, inside a group that already carries its text alternative. */
const P003_DRAWING = 'The section of the pivot, with the load and the direction of the normal force.';

/** A drawing on a stage of its own, so that its labels keep their size. */
function Stage({ box: [x, y, w, h], label, children }: { box: readonly [number, number, number, number]; label: string; children: (u: number) => ReactNode }) {
  const { svg, u } = useStageScale(w);
  return <svg ref={svg} viewBox={`${x} ${y} ${w} ${h}`} role="img" aria-label={label}>{children(u)}</svg>;
}
function Fig({ caption, className, children }: { caption: ReactNode; className?: string; children: ReactNode }) {
  return <figure className={className ? 'gear-figure ' + className : 'gear-figure'}>{children}<figcaption>{caption}</figcaption></figure>;
}
/** The face seen along the shaft, as a figure's part. */
function RingPicture({ c, thinM = null, label, ...ring }: { c?: Case | F03Input; thinM?: number | null; label: string } & Omit<RingProps, 's' | 'u'>) {
  const s = ringScene(c ?? {}, thinM);
  return <div className="f03-ringfig"><Stage box={RING_VIEW} label={label}>{(u) => <Ring s={s} u={u} {...ring} />}</Stage></div>;
}
const hatch = (x: number, y: number, w: number, h: number, u: number) => <g>
  <rect x={x} y={y} width={w} height={h} fill="var(--soft)" stroke="var(--ground)" strokeWidth={1.5 * u} />
  {Array.from({ length: Math.floor(w / 14) }, (_, i) => <line key={i} x1={x + 6 + 14 * i} y1={y + h} x2={x + 16 + 14 * i} y2={y} stroke="var(--ground)" strokeWidth={u} />)}
</g>;

// The collar on a fixed ring: in section, and the face seen along the shaft.

function CollarSection({ u, load, inner, outer, sliding }: { u: number; load: string; inner: string; outer: string; sliding: string }) {
  const x = 170, ri = 54, ro = 108;
  return <g>
    <rect x={x - 45} y={60} width={90} height={150} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={1.5 * u} />
    <rect x={x - ro} y={122} width={2 * ro} height={28} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2 * u} />
    {hatch(x - ro, 150, ro - ri, 28, u)}
    {hatch(x + ri, 150, ro - ri, 28, u)}
    {[-1, 1].map((side) => <line key={side} x1={x + side * ri} y1={150} x2={x + side * ro} y2={150} stroke="var(--text)" strokeWidth={5 * u} />)}
    <line x1={x} y1={52} x2={x} y2={242} stroke="var(--muted)" strokeWidth={u} strokeDasharray={`${9 * u} ${3 * u} ${2 * u} ${3 * u}`} />
    <Arrow from={[x, 8]} to={[x, 58]} u={u} kind="load" />
    <Label x={x + 10 * u} y={30} u={u}>{load}</Label>
    <path d={`M${x - 55} 88A55 14 0 0 0 ${x + 55} 88`} fill="none" stroke="var(--text)" strokeWidth={2 * u} />
    <Arrow from={[x + 53, 93]} to={[x + 56, 85]} u={u} kind="turn" />
    <Label x={x + 66} y={86} u={u}>turning</Label>
    {([[inner, ri, 204], [outer, ro, 232]] as const).map(([text, r, y]) => <g key={text}>
      <path d={`M${x} ${y}h${r}M${x + r} ${y - 6}v12`} stroke="var(--text)" strokeWidth={1.5 * u} fill="none" />
      <Label x={x + r + 8} y={y + 5} u={u}>{text}</Label>
    </g>)}
    <Label x={358} y={168} u={u} anchor="end">{sliding}</Label>
  </g>;
}
function CollarRing() {
  const t = TEXT.collarRing!, [load, inner, outer, sliding] = t.labels as [string, string, string, string];
  return <Fig caption={`${t.title}. Left or above: a section through the shaft. Then the face seen along the shaft.`}>
    <div className="f03-pair" role="group" aria-label={t.alt}>
      <Stage box={[0, 0, 360, 248]} label={`Section through the shaft: the collar on the fixed ring, with the ${load}.`}>{(u) => <CollarSection u={u} load={load} inner={inner} outer={outer} sliding={sliding} />}</Stage>
      <RingPicture label={`The rubbing face seen along the shaft, with friction on it against the turning.`} />
    </div>
  </Fig>;
}

// Friction round the face: one arrow near the hole and one near the outside, each with its arm.

function FrictionArrows() {
  const t = TEXT.frictionArrows!, [friction, arm] = t.labels as [string, string];
  const s = ringScene(), [cx, cy] = s.centre;
  const at = (r: number, deg: number): Point => [cx + r * Math.cos(deg * DEG), cy - r * Math.sin(deg * DEG)];
  // Each arm is named under its line, inside the hole, where no other line runs.
  const near = { r: s.inner + 22, deg: 30, name: 48 }, far = { r: s.outer - 12, deg: 150, name: 40 };
  return <Fig caption={`${t.title}. The two friction forces are the same length here; their arms are not.`}>
    <div className="f03-ringfig"><Stage box={RING_VIEW} label={t.alt}>{(u) => <>
      <Ring s={s} u={u} labels={false} friction={false} />
      {[near, far].map(({ r, deg, name }) => {
        const a = frictionArrow(r, deg * DEG), end = at(r, deg), mid = at(name, deg);
        return <g key={deg}>
          <line x1={cx} y1={cy} x2={end[0]} y2={end[1]} stroke="var(--text)" strokeWidth={1.5 * u} />
          <Arrow from={a.from} to={a.to} u={u} kind="friction" />
          <Label x={mid[0]} y={mid[1] + 24 * u} u={u} anchor="middle">{arm}</Label>
          <Label x={deg < 90 ? end[0] + 14 : end[0] + 4} y={deg < 90 ? end[1] - 4 : end[1] - 16 * u} u={u} anchor={deg < 90 ? 'start' : 'middle'}>{friction}</Label>
        </g>;
      })}
    </>}</Stage></div>
  </Fig>;
}

// The pressure graphs.

const pressureStrip = <Fig caption={`${TEXT.pressureStrip!.title}, for the lesson’s collar.`} className="f03-figplot">
  <PressureStrip c={{}} shown={ASSUMPTIONS} top={3} summary={TEXT.pressureStrip!.alt} caption={STRIP_CAPTIONS.collar} />
</Fig>;

function ThinRingFigure() {
  const t = TEXT.thinRing!, [mark, per] = t.labels as [string, string], r = thinRing(0.04);
  return <Fig caption={`${t.title}: what it carries and gives.`}>
    <div role="group" aria-label={t.alt}>
      <RingPicture thinM={0.04} labels={false} friction={false} label="The face seen along the shaft, with one thin ring marked." />
      <Key rows={[{ ...THIN_ROW, text: mark }]} />
      <div className="gear-scroll"><table className="gear-table">
        <caption>{t.labels![4]}</caption>
        <thead><tr><th scope="col">{per}</th>{ASSUMPTIONS.map((a) => <th key={a} scope="col">{ASSUMPTION_NAMES[a].toLowerCase()}</th>)}</tr></thead>
        <tbody>
          <tr><th scope="row">load</th>{ASSUMPTIONS.map((a) => <td key={a}>{force(r[a].loadPerMm_N)} N</td>)}</tr>
          <tr><th scope="row">torque</th>{ASSUMPTIONS.map((a) => <td key={a}>{torque(r[a].torquePerMm_Nm)} N·m</td>)}</tr>
        </tbody>
      </table></div>
    </div>
  </Fig>;
}

function FrictionRadii() {
  const t = TEXT.frictionRadii!;
  return <Fig caption={`${t.title} of the lesson’s collar. They lie close together.`}>
    <div>
      <RingPicture labels={false} friction={false} radii={ASSUMPTIONS} label={t.alt} />
      <Key rows={radiusRows(ringScene(), ASSUMPTIONS)} />
    </div>
  </Fig>;
}

// Two collars on one shaft.

function Collars() {
  const t = TEXT.collars!, [whole, each] = t.labels as [string, string];
  return <Fig caption={`${t.title}: each collar rests on its own fixed ring.`} className="f03-small">
    <Stage box={[0, 0, 360, 258]} label={t.alt}>{(u) => <>
      <rect x={155} y={52} width={50} height={196} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={1.5 * u} />
      <Arrow from={[180, 6]} to={[180, 50]} u={u} kind="load" />
      <Label x={180 + 10 * u} y={28} u={u}>{whole}</Label>
      {[100, 190].map((y) => <g key={y}>
        <rect x={80} y={y} width={200} height={22} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2 * u} />
        {hatch(80, y + 22, 66, 26, u)}
        {hatch(214, y + 22, 66, 26, u)}
        <Arrow from={[112, y - 40]} to={[112, y - 2]} u={u} kind="load" />
        <Label x={112 - 8 * u} y={y - 14} u={u} anchor="end">{each}</Label>
      </g>)}
    </>}</Stage>
  </Fig>;
}

// A face with no hole, and the face as a cone: the two drawings of one idea.

const solidFace = <>
  <Fig caption={`${TEXT.solidFace!.title}: its pressure.`} className="f03-figplot">
    <PressureStrip c={{ innerRadiusM: 0 }} shown={ASSUMPTIONS} top={3} summary={TEXT.solidFace!.alt} caption={STRIP_CAPTIONS.solid} />
  </Fig>
  <Fig caption={`${TEXT.cone!.title}: the lesson’s collar tilted into a cone.`}><ConeSection innerM={0.03} deg={60} /></Fig>
</>;

const threeRings = (() => {
  const t = TEXT.threeRings!, rings: readonly Case[] = [{ innerRadiusM: 0 }, {}, { innerRadiusM: NARROW_INNER_M }];
  return <Fig caption={`${t.title}, on one pressure scale.`} className="f03-figplot">
    <div className="f03-three" role="group" aria-label={t.alt}>{rings.map((c, i) => <div key={t.labels![i]}>
      <p><strong>{t.labels![i]}</strong></p>
      <PressureStrip c={c} shown={ASSUMPTIONS} top={8} caption={`${STRIP_TABLE_CAPTION}: ${t.labels![i]}`} />
    </div>)}</div>
  </Fig>;
})();

// The worked examples: the given data as a sketch.

function Axes({ radius, pressure, from, to }: { radius: string; pressure: string; from: string; to: string }) {
  const label = `An empty graph of pressure against radius, from ${from} to ${to}, to be filled in.`;
  return <Stage box={[0, 0, 360, 204]} label={label}>{(u) => <>
    <path d="M50 30V150H330" fill="none" stroke="var(--text)" strokeWidth={2 * u} />
    <Arrow from={[50, 40]} to={[50, 24]} u={u} kind="turn" />
    <Arrow from={[310, 150]} to={[334, 150]} u={u} kind="turn" />
    <Label x={58} y={36} u={u}>{pressure}</Label>
    {/* The two ends of the radius axis; the pressure axis has no numbers. */}
    {([[50, from], [296, to]] as const).map(([x, text]) => <g key={text}>
      <path d={`M${x} 150v${6 * u}`} stroke="var(--text)" strokeWidth={2 * u} />
      <Label x={x} y={150 + 20 * u} u={u} anchor="middle">{text}</Label>
    </g>)}
    <Label x={173} y={150 + 36 * u} u={u} anchor="middle">{radius}</Label>
  </>}</Stage>;
}
/** The small section of a worked example: the shaft on what carries it, and one arrow along the shaft for the load. */
function CaseSection({ innerMm, outerMm, load }: { innerMm: number; outerMm: number; load: string }) {
  // Millimetres to stage units; the radii are drawn to scale.
  const x = 120, k = 1.6, ri = innerMm * k, ro = outerMm * k, face = 112;
  const label = innerMm > 0 ? `A section through the shaft: the collar on the fixed ring, with one arrow along the shaft for the load of ${load}.`
    : `A section through the shaft: its solid end on the fixed seat, with one arrow along the shaft for the load of ${load}.`;
  return <div className="f03-section"><Stage box={[0, 0, 240, 144]} label={label}>{(u) => <>
    {innerMm > 0 ? <>
      <rect x={x - 0.8 * ri} y={60} width={1.6 * ri} height={80} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={1.5 * u} />
      <rect x={x - ro} y={90} width={2 * ro} height={face - 90} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={2 * u} />
      {hatch(x - ro, face, ro - ri, 22, u)}
      {hatch(x + ri, face, ro - ri, 22, u)}
      {[-1, 1].map((side) => <line key={side} x1={x + side * ri} y1={face} x2={x + side * ro} y2={face} stroke="var(--text)" strokeWidth={5 * u} />)}
    </> : <>
      <rect x={x - ro} y={60} width={2 * ro} height={face - 60} fill="var(--accent-soft)" stroke="var(--moving)" strokeWidth={1.5 * u} />
      {hatch(x - ro, face, 2 * ro, 22, u)}
      <line x1={x - ro} y1={face} x2={x + ro} y2={face} stroke="var(--text)" strokeWidth={5 * u} />
    </>}
    <line x1={x} y1={52} x2={x} y2={142} stroke="var(--muted)" strokeWidth={u} strokeDasharray={`${9 * u} ${3 * u} ${2 * u} ${3 * u}`} />
    <Arrow from={[x, 8]} to={[x, 58]} u={u} kind="load" />
    <Label x={x + 10 * u} y={32} u={u}>{load}</Label>
  </>}</Stage></div>;
}
function CaseFig({ id, problemId, caption, children }: { id: 'p001' | 'p002' | 'p003'; problemId: string; caption: string; children: ReactNode }) {
  const link = LAB_LINKS.find((l) => l.problemId === problemId);
  return <>
    <Fig caption={`${TEXT[id]!.title}. ${caption}`}><div role="group" aria-label={TEXT[id]!.alt}>{children}</div></Fig>
    {link ? <><Link className="gear-link" to={link.to} state={{ problemId }}>{link.label}</Link>{link.note ? <p className="vel-note">{link.note}</p> : null}</> : null}
  </>;
}
function First() {
  const [, , load, radius, pressure] = TEXT.p001!.labels as [string, string, string, string, string];
  return <CaseFig id="p001" problemId="F03-P001" caption={`Load ${load}.`}>
    <RingPicture c={inputFor(CASES.P001)} friction={false} label="The ring of the problem seen along the shaft." />
    <CaseSection innerMm={CASES.P001.innerMm} outerMm={CASES.P001.outerMm} load={load} />
    <Axes radius={radius} pressure={pressure} from={`${CASES.P001.innerMm} mm`} to={`${CASES.P001.outerMm} mm`} />
  </CaseFig>;
}
function Second() {
  const [, load, radius, pressure] = TEXT.p002!.labels as [string, string, string, string];
  return <CaseFig id="p002" problemId="F03-P002" caption={`Load ${load}.`}>
    <RingPicture c={inputFor(CASES.P002)} friction={false} label="The full circular face of the problem seen along the shaft." />
    <CaseSection innerMm={CASES.P002.innerMm} outerMm={CASES.P002.outerMm} load={load} />
    <Axes radius={radius} pressure={pressure} from={`${CASES.P002.innerMm} mm`} to={`${CASES.P002.outerMm} mm`} />
  </CaseFig>;
}
function Third() {
  const [, , angleText, , normalText] = TEXT.p003!.labels as [string, string, string, string, string];
  const c = inputFor(CASES.P003), s = coneScene(CASES.P003.halfAngleDeg * DEG, c);
  return <CaseFig id="p003" problemId="F03-P003" caption="The arrows of the forces are not to scale.">
    <Stage box={[CONE_VIEW.x, 0, CONE_VIEW.width, coneHeight(s)]} label={P003_DRAWING}>{(u) => <Cone s={s} u={u} halfAngleRad={CASES.P003.halfAngleDeg * DEG} inner={c.innerRadiusM} outer={c.outerRadiusM} unknown />}</Stage>
    <Key rows={[{ colour: 'var(--coupler)', dash: [8, 5], text: `${angleText}; N, dashed: ${normalText}` }]} />
  </CaseFig>;
}

/** Two hints, each opened by the learner, the second only worth reading after the first. */
function Hints({ lines }: { lines: readonly [string, string] }) {
  return <div className="f03-hints">{lines.map((line, i) => <details key={line} data-testid="f03-hint"><summary>{i ? 'Second hint' : 'Hint'}</summary><p>{line}</p></details>)}</div>;
}

export const figures: Readonly<Record<string, ReactNode>> = {
  collarRing: <CollarRing />,
  frictionArrows: <FrictionArrows />,
  pressureStrip,
  thinRing: <ThinRingFigure />,
  frictionRadii: <FrictionRadii />,
  collars: <Collars />,
  solidFace,
  threeRings,
  p001: <First />,
  p002: <Second />,
  p003: <Third />,
  ...Object.fromEntries([...solved, ...items].flatMap((p) => (p.hints ? [['hints-' + p.id, <Hints key={p.id} lines={p.hints} />]] : []))),
};
