// M02 Experiment, "How many hands?" with "Count it" (chapter SSOT M02, sections 4 and 4A: X1 clutter budget, X8 paused entry).
// One screen: one instruction, the stage, the handle(s), one observation after an action, four controls.
// Every count comes from model.ts and every pose from mechanisms.ts; this file draws and wires, it solves nothing.
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calculator, RotateCcw } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { MECHANISMS, counted, mechanismById, poseOf } from './mechanisms';
import type { Mechanism, MechanismId, Pose } from './mechanisms';
import { fixtureSession } from './plantStore';
import { RIGS, chooseRig, moveHand, startValues } from './station';
import type { RigId } from './station';

export const instruction = 'Drag the handle and watch which bars move.';
const VIEWS: Record<MechanismId, { x: number; y: number; w: number; h: number }> = {
  fourbar: { x: -1.6, y: -1.4, w: 8.4, h: 5.8 }, triangle: { x: -1.2, y: -0.9, w: 4.4, h: 2.9 },
  fivebar: { x: -1.8, y: -1.4, w: 8.6, h: 6.4 }, braced: { x: -1.6, y: -1.4, w: 8.4, h: 5.8 }
};
const MIN_LABEL_PX = 12; // rendered label minimum (chapter SSOT U2)

export function observationFor(m: Mechanism, touched: boolean, atLimit: boolean): string {
  if (!touched) return '';
  return atLimit ? 'The bars cannot reach any further: this is the end of the handle’s travel.' : m.sentence;
}

/** Joint letters that join three or more bars, from the counted incidence. */
function sharedPins(m: Mechanism): ReadonlySet<string> {
  return new Set(m.caseRecord.joints.filter((j) => j.type === 'R' && j.members.length > 2).map((j) => letterOf(j.id)));
}
// The model names joints J1.. for the table cases and A.. for the braced case; the drawing always uses letters A, B, C...
const letterOf = (id: string): string => (/^J\d+$/.test(id) ? String.fromCharCode(64 + Number(id.slice(1))) : id);
/** Pins drawn for a mechanism, in letter order. The triangle's third pin is C and its frame pins are A and B. */
const pinsOf = (m: Mechanism): readonly string[] => m.caseRecord.joints.map((j) => letterOf(j.id));
const sharedCount = (m: Mechanism, letter: string): number => (m.caseRecord.joints.find((j) => letterOf(j.id) === letter)?.members.length ?? 2);

export function Stage({ m, pose, showCount }: { m: Mechanism; pose: Pose; showCount: boolean }) {
  const svg = useRef<SVGSVGElement>(null), [scale, setScale] = useState(1), v = VIEWS[m.id];
  useEffect(() => {
    const node = svg.current;
    if (!node || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => { const r = entry?.contentRect; if (r && r.width > 0 && r.height > 0) setScale(Math.min(r.width / v.w, r.height / v.h)); });
    observer.observe(node);
    return () => observer.disconnect();
  }, [v.w, v.h]);
  const u = v.w / 8.4, label = Math.max(MIN_LABEL_PX / scale, 0.2), X = (x: number) => x, Y = (y: number) => -y; // y up
  const at = (id: string) => pose.joints[id]!, shared = sharedPins(m), thick = 0.16 * u, left = Math.min(...pose.pivots.map((id) => pose.joints[id]!.x));
  const line = (a: string, b: string, colour: string, dash?: string) => <line key={a + b} x1={X(at(a).x)} y1={Y(at(a).y)} x2={X(at(b).x)} y2={Y(at(b).y)} stroke={colour} strokeWidth={thick} strokeLinecap="round" strokeDasharray={dash ? `${0.3 * u} ${0.18 * u}` : undefined} />;
  const colours = ['var(--moving)', 'var(--coupler)', 'var(--output)', 'var(--output)'];
  return <svg ref={svg} className="mob-stage" viewBox={`${v.x} ${-(v.y + v.h)} ${v.w} ${v.h}`} role="img"
    aria-label={`${m.name}: ${m.caseRecord.n} links counting the frame, drawn with pins ${pinsOf(m).join(', ')}.`}>
    <rect x={v.x} y={-(v.y + v.h)} width={v.w} height={v.h} fill="var(--stage)" />
    {pose.pivots.map((id) => { const p = at(id); return <g key={'g' + id}><path d={`M${X(p.x) - 0.35 * u} ${Y(p.y) + 0.55 * u}L${X(p.x)} ${Y(p.y)}L${X(p.x) + 0.35 * u} ${Y(p.y) + 0.55 * u}Z`} fill="var(--surface)" stroke="var(--ground)" strokeWidth={0.07 * u} /></g>; })}
    <path d={`M${X(at(pose.pivots[0]!).x) - 0.6 * u} ${Y(at(pose.pivots[0]!).y) + 0.6 * u}H${X(at(pose.pivots[pose.pivots.length - 1]!).x) + 0.6 * u}`} stroke="var(--ground)" strokeWidth={0.06 * u} strokeDasharray={`${0.2 * u} ${0.15 * u}`} fill="none" />
    {pose.bars.map(([a, b], i) => line(a, b, colours[i % colours.length]!))}
    {pose.brace && line(pose.brace[0], pose.brace[1], 'var(--marker)', 'dash')}
    {Object.entries(pose.joints).map(([id, p]) => { const pivot = pose.pivots.includes(id), isLeft = pivot && p.x === left; return <g key={id}>
      <circle cx={X(p.x)} cy={Y(p.y)} r={0.17 * u} fill="var(--surface)" stroke="var(--text)" strokeWidth={0.06 * u} />
      {showCount && shared.has(id) && <circle cx={X(p.x)} cy={Y(p.y)} r={0.34 * u} fill="none" stroke="var(--marker)" strokeWidth={0.08 * u} />}
      {/* Frame pivots are labelled outside the mechanism, moving joints up and to the right. */}
      <text x={pivot ? X(p.x) + (isLeft ? -0.5 : 0.5) * u : X(p.x) + 0.3 * u} y={pivot ? Y(p.y) + 0.1 * u : Y(p.y) - 0.3 * u} textAnchor={isLeft ? 'end' : 'start'} fontSize={label} fill="var(--text)">{id}{showCount && shared.has(id) ? ` (${sharedCount(m, id)} bars)` : ''}</text>
    </g>; })}
  </svg>;
}

// The frame and the hand angles of the three frames on the fixture table are shared with the Plant visit (chapter SSOT N6, X3): the same session
// holds them, so switching views keeps the frame. The triangle exists only here, so it is kept apart.
const isRig = (id: MechanismId): id is RigId => RIGS.some((r) => r.id === id);
export function TryMobility() {
  const [id, setId] = useState<MechanismId>(() => fixtureSession.get().rig), m = mechanismById(id);
  const [values, setValues] = useState<number[]>(() => (isRig(id) ? [...fixtureSession.get().values[id]] : m.handles.map((h) => h.start))), [touched, setTouched] = useState(false), [limit, setLimit] = useState(false), [counting, setCounting] = useState(false);
  const pose = poseOf(id, values) ?? poseOf(id, m.handles.map((h) => h.start))!, c = counted(m);
  const choose = (next: MechanismId) => {
    const nm = mechanismById(next);
    setId(next); setTouched(false); setLimit(false); setCounting(false);
    if (isRig(next)) { fixtureSession.set(chooseRig(fixtureSession.get(), next)); setValues([...fixtureSession.get().values[next]]); } else setValues(nm.handles.map((h) => h.start));
  };
  const reset = () => {
    setValues(m.handles.map((h) => h.start)); setTouched(false); setLimit(false);
    if (isRig(id)) fixtureSession.set({ values: { ...fixtureSession.get().values, [id]: startValues(id) }, limit: false });
  };
  const move = (i: number, v: number) => {
    setTouched(true);
    const next = values.map((x, k) => (k === i ? v : x));
    if (!poseOf(id, next)) { setLimit(true); return; } // refuse an impossible closure and say so
    setValues(next); setLimit(false);
    if (isRig(id)) fixtureSession.set(moveHand(fixtureSession.get(), i, v));
  };
  const shared = [...sharedPins(m)];
  return <section className="try-mobility" data-testid="try-mobility" aria-label="How many hands">
    <p className="try-instruction">{instruction}</p>
    <Stage m={m} pose={pose} showCount={counting} />
    <ul className="mob-key" aria-label="Key"><li><i className="key-a" aria-hidden="true" />Bars</li><li><i className="key-ground" aria-hidden="true" />Frame (fixed)</li>{m.id === 'braced' && <li><i className="key-brace" aria-hidden="true" />Brace</li>}</ul>
    <div className="try-handles">
      {m.handles.length === 0
        ? <label className="try-handle"><span className="try-cue" aria-hidden={touched}>{touched ? '' : 'Drag me'}</span>
          <input type="range" min={0} max={100} step={1} value={0} aria-label="Handle: push the frame" onChange={() => setTouched(true)} /></label>
        : m.handles.map((h, i) => <label key={h.label} className="try-handle"><span className="try-cue" aria-hidden={touched}>{touched ? '' : i === 0 ? 'Drag me' : ' '}</span><span className="try-handle-name">{h.label}</span>
          <input type="range" min={h.min} max={h.max} step={1} value={values[i] ?? h.start} aria-label={'Handle: ' + h.label.toLowerCase()} aria-valuetext={(values[i] ?? h.start) + ' degrees'} onChange={(e) => move(i, +e.target.value)} /></label>)}
    </div>
    <p className="try-observation" role="status" data-testid="observation">{observationFor(m, touched, limit)}</p>
    {counting && <div className="mob-count panel" data-testid="count-panel">
      <h2>Count it</h2>
      <p>Links, counting the frame: <strong data-testid="count-n">{c.n}</strong>.</p>
      <p>Joints: <strong data-testid="count-j">{c.j1}</strong>{shared.length > 0 && <> (the pin{shared.length > 1 ? 's' : ''} at {shared.join(' and ')} join{shared.length > 1 ? '' : 's'} three bars, so each counts as two joints)</>}.</p>
      <p className="mob-result">Mobility: <strong data-testid="count-m">{c.mobility}</strong>. {c.mobility === 0 ? 'No hands are needed: the assembly is rigid.' : c.mobility === 1 ? 'One hand fixes every bar.' : c.mobility + ' hands are needed to fix every bar.'}</p>
      <details><summary>Show the equation</summary><p data-testid="count-equation">3 × ({c.n} − 1) − 2 × {c.j1} = {c.freeCoordinates} − {c.constraints} = {c.mobility}</p></details>
      <p className="muted">This is a nominal count for ordinary independent constraints. Special shapes, such as bars lined up straight, can move or lock differently.</p>
    </div>}
    <div className="try-controls">
      <label className="sr-only" htmlFor="try-mobility-case">Mechanism</label>
      <select id="try-mobility-case" value={id} onChange={(e) => choose(e.target.value as MechanismId)}>{MECHANISMS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
      <Button tone="primary" onClick={() => setCounting((x) => !x)} aria-expanded={counting}><Calculator size={16} aria-hidden="true" />Count it</Button>
      <Button onClick={reset}><RotateCcw size={16} aria-hidden="true" />Reset</Button>
      <Link className="primary-link" to="/lab/M02/solve">Next: Solved problems<ArrowRight size={16} aria-hidden="true" /></Link>
    </div>
    <details className="try-more"><summary>More</summary><div className="try-more-body">
      <p>The four shapes are drawn from the draft case table: the triangle (F05), the four-bar (F01), the five-bar (F02) and a four-bar with a diagonal brace pinned at B and D.</p>
      <details className="joint-assumptions"><summary>Model assumptions</summary><p>Ideal rigid bars and frictionless pins, drawn in arbitrary units. Counts are exact integers from the case table; poses come from exact circle intersection. Draft content, faculty review pending.</p></details>
    </div></details>
  </section>;
}
