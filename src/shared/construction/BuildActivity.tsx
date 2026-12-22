// Chapter 2 construction kit, screen part (chapter SSOT KC1 to KC4, KF4, KF13). One generic "build the diagram" activity:
// the topic supplies a BuildSpec (its rig, steps, hints, target and sentences); this file draws the stage, the tool form, Compare, the
// hint ladder, Undo, Redo and Reset. The learner chooses, the kit draws the exact item; a wrong choice is drawn as chosen (KC3).
// Nothing here solves anything: every number and sentence comes from the spec, which gets them from the topic's model.
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { RotateCcw, Undo2, Redo2 } from 'lucide-react';
import { Button } from '../ui/Button';
import '../kinematics/lab.css';
import '../kinematics/choice.css';
import { Arrow, ScaleBar, halo } from '../kinematics/ArrowKit';
import type { ArrowKind, Scale, Vec } from '../kinematics/arrows';
import { apply, clipLine, describeDirection, directionFor, lineGeometry, nextHint, redo, senseOrder, start, undo } from './construction';
import type { Action, Construction, HintLadder, HintLevel, History, LinkRef, Relation } from './construction';

export interface StepSpec {
  readonly tool: 'vector' | 'line' | 'cross';
  /** The one instruction of this step (KF4). Each sentence is at most 20 words (tested by the topic). */
  readonly caption: string;
  readonly hints: HintLadder;
  /** The link the second hint rung names and the rig highlights. */
  readonly link: string | null;
  readonly vector?: { readonly from: string; readonly size: number; readonly name: string; readonly sizeText: string };
  readonly line?: { readonly id: string };
  readonly cross?: { readonly lines: readonly [string, string]; readonly name: string };
}
export interface DiagramArrow { readonly at: Vec; readonly vec: Vec; readonly base: string; readonly sub: string; readonly labelAt: 'tip' | 'mid'; /** Arrow kind of the chapter's kit (KV1); velocity when left out. */ readonly kind?: ArrowKind }
export interface Comparison { readonly pass: boolean; readonly sentence: string; readonly verdict: string }

export interface BuildSpec {
  readonly stage: { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
  /** Where the origin o of the diagram sits on the stage, and the scale of this activity (KV2). */
  readonly pole: Vec;
  readonly scale: Scale;
  readonly scaleBarAt: Vec;
  readonly unit: string;
  /** Kind of the arrows the learner draws with the vector tool and of the faint ones (KV1): velocity when left out. */
  readonly arrowKind?: ArrowKind;
  readonly links: readonly LinkRef[];
  readonly steps: readonly StepSpec[];
  readonly startPoints: Readonly<Record<string, Vec>>;
  /** The right construction, for the faint hint. */
  readonly exact: Construction;
  /** The step the hint ladder talks about: the first wrong one, else the next to do. */
  readonly hintStep: (c: Construction) => number;
  readonly compare: (c: Construction) => Comparison | null;
  readonly hintFor: (step: number, level: HintLevel) => { text: string; link: string | null; faint: boolean } | null;
  /** The mechanism drawing with its own reference arrow; highlight names a link (hint rung 2). */
  readonly rig: (o: { u: number; px: number; highlight: string | undefined }) => ReactNode;
  readonly arrows: (c: Construction) => readonly DiagramArrow[];
  readonly describe: (c: Construction) => readonly string[];
  readonly readouts: (c: Construction) => readonly { key: string; label: string; text: string }[] | null;
  readonly equations: ReactNode;
  readonly facts: ReactNode;
  readonly stepLabel: string;
  readonly badge: string;
  readonly note: string;
  readonly diagramTitle: string;
  readonly ariaStage: (itemsText: string) => string;
  readonly doneCaption: string;
  readonly refusal: Readonly<Record<string, string>>;
  readonly farSentence: string;
  /** Shafts shorter than this on the screen carry no letter; the points name the sides then. */
  readonly letterPx: number;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** The offset of length d from q to p, pointing away from q. */
const out = (p: Vec, q: Vec, d: number): Vec => { const x = p[0] - q[0], y = p[1] - q[1], n = Math.hypot(x, y) || 1; return [(x / n) * d, (y / n) * d]; };

export function BuildActivity({ spec }: { spec: BuildSpec }) {
  const initial = (): History => start(spec.startPoints);
  const [h, setH] = useState<History>(initial), [through, setThrough] = useState(''), [link, setLink] = useState(''), [relation, setRelation] = useState<'' | Relation>(''), [sense, setSense] = useState<'' | '1' | '-1'>('');
  const [failed, setFailed] = useState(false), [compared, setCompared] = useState<ReturnType<BuildSpec['compare']>>(null), [level, setLevel] = useState<HintLevel>(0), [hintAt, setHintAt] = useState(0), [refusal, setRefusal] = useState('');
  const [px, setPx] = useState(1), svg = useRef<SVGSVGElement>(null);
  const { stage, pole, scale } = spec, N = spec.steps.length;
  const c = h.present, n = Math.min(c.items.length, N), step = n < N ? spec.steps[n]! : null, u = 1 / px, fs = 13 * u;

  useEffect(() => {
    const node = svg.current;
    if (!node || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => { const r = e?.contentRect; if (r && r.width > 0) setPx(r.width / stage.w); });
    ro.observe(node);
    return () => ro.disconnect();
  }, [stage.w]);

  // the diagram: physical units (y up) to stage units, the origin o at the pole (KV4)
  const S = (p: Vec): Vec => [pole[0] + p[0] * scale.unitsPer, pole[1] - p[1] * scale.unitsPer];
  const box = { x0: stage.x + 2, y0: stage.y + 2, x1: stage.x + stage.w - 2, y1: stage.y + stage.h - 2 };
  const inside = (p: Vec) => p[0] >= box.x0 && p[0] <= box.x1 && p[1] >= box.y0 && p[1] <= box.y1;
  const lineSeg = (p: Vec, d: Vec) => clipLine(S(p), [d[0], -d[1]], box);

  const hs = spec.hintStep(c), showHints = failed && !(compared?.pass);
  const hint = showHints ? spec.hintFor(hs, level) : null;
  const clear = () => { setThrough(''); setLink(''); setRelation(''); setSense(''); setRefusal(''); setCompared(null); };
  // After any change of the construction (draw, Undo, Redo) the ladder starts again if the step it talks about has changed.
  const after = (next: History) => { setH(next); clear(); const nextStep = spec.hintStep(next.present); if (nextStep !== hintAt) { setHintAt(nextStep); setLevel(0); } };

  const action = (): Action | null => {
    if (!step) return null;
    if (step.tool === 'cross' && step.cross) return { tool: 'cross', lines: step.cross.lines, name: step.cross.name };
    if (!link || !relation) return null;
    if (step.tool === 'vector' && step.vector) return sense === '' ? null : { tool: 'vector', from: step.vector.from, link, relation, sense: sense === '1' ? 1 : -1, size: step.vector.size, name: step.vector.name };
    if (step.tool === 'line' && step.line) return through ? { tool: 'line', through, link, relation, id: step.line.id } : null;
    return null;
  };
  const ready = action();
  const draw = () => {
    if (!ready) return;
    const r = apply(h, spec.links, ready);
    if (r.ok) after(r.history); else setRefusal(spec.refusal[r.reason] ?? 'That cannot be drawn.');
  };
  const doCompare = () => { const k = spec.compare(c); setCompared(k); if (k && !k.pass) setFailed(true); if (k?.pass) setFailed(false); };
  const reset = () => { setH(initial()); clear(); setLevel(0); setFailed(false); setHintAt(0); };

  // the faint preview of the choice before it is drawn
  const chosenLink = spec.links.find((l) => l.id === link);
  const preview = (() => {
    if (!step || !ready || !chosenLink || !relation) return null;
    if (ready.tool === 'vector') { const d = directionFor(chosenLink, relation, ready.sense); return { kind: 'vector' as const, from: c.points[ready.from]!, vec: [d[0] * ready.size, d[1] * ready.size] as Vec }; }
    if (ready.tool === 'line') { const p = c.points[through]; return p ? { kind: 'line' as const, seg: lineSeg(p, directionFor(chosenLink, relation, 1)) } : null; }
    return null;
  })();
  const senses = chosenLink && relation ? senseOrder(chosenLink, relation) : null;

  // the faint answer of hint rung 3, for the step the hint talks about
  const faint = hint?.faint ? spec.exact.items[hs] : undefined;
  const faintView = (() => {
    if (!faint) return null;
    if (faint.kind === 'vector') { const to = spec.exact.points[faint.to]!, from = spec.exact.points[faint.from]!; return { kind: 'vector' as const, from, vec: [to[0] - from[0], to[1] - from[1]] as Vec }; }
    if (faint.kind === 'line') { const g = lineGeometry(spec.exact, spec.links, faint); return g ? { kind: 'line' as const, seg: lineSeg(g.p, g.d) } : null; }
    return { kind: 'point' as const, at: spec.exact.points[faint.at]! };
  })();

  const lines = c.items.filter((i) => i.kind === 'line'), arrows = spec.arrows(c), readouts = spec.readouts(c), itemsText = spec.describe(c);
  const names = Object.keys(c.points), farPoint = names.some((k) => k !== 'o' && !inside(S(c.points[k]!)));
  const placed = names.filter((k) => !farPoint || inside(S(c.points[k]!)));
  const hintOn = hint?.link ? 'on' : undefined;
  // A pointer stroke chooses a direction from the same catalogue as the form.
  // Snap to the closest legal direction, including incorrect ones, without committing it.
  const grab=useRef<{id:number;name:string;from:Vec}|null>(null);
  const local=(e:React.PointerEvent<SVGSVGElement>)=>{
    const matrix=e.currentTarget.getScreenCTM();
    if(!matrix)return null;
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
    return [p.x,p.y] as Vec;
  };
  const begin=(e:React.PointerEvent<SVGSVGElement>)=>{
    const pos=local(e);
    if(!pos||!step||step.tool==='cross'||!e.isPrimary)return;
    const candidates=step.vector?[step.vector.from]:names;
    const hits=candidates.map(name=>({name,from:S(c.points[name]!)})).map(a=>({...a,d:Math.hypot(pos[0]-a.from[0],pos[1]-a.from[1])})).sort((a,b)=>a.d-b.d);
    const hit=hits[0];
    if(!hit||hit.d>27*u)return;
    grab.current={id:e.pointerId,name:hit.name,from:hit.from};
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const drag=(e:React.PointerEvent<SVGSVGElement>)=>{
    const g=grab.current,pos=local(e);
    if(!pos||!g||e.pointerId!==g.id||!step)return;
    const x=pos[0]-g.from[0],y=g.from[1]-pos[1];
    if(Math.hypot(x,y)<7*u)return;
    const options=spec.links.flatMap(l=>(['parallel','perpendicular'] as const).map(rel=>{
      const v=directionFor(l,rel,1),dot=x*v[0]+y*v[1];
      return {l,rel,dot};
    })).sort((a,b)=>Math.abs(b.dot)-Math.abs(a.dot));
    const best=options[0];if(!best)return;
    setLink(best.l.id);setRelation(best.rel);
    if(step.tool==='line')setThrough(g.name);
    else setSense(best.dot>=0?'1':'-1');
    setRefusal('');
  };
  const hasCompare = spec.steps.length > 0 && c.items.length >= N;

  return <section className="try-velocity try-build" data-testid="try-build" aria-label="Build the diagram" data-step={n}>
    <p className="vel-step" data-testid="vel-step">{spec.stepLabel}</p>
    <p className="vel-instruction" data-testid="build-caption">{step ? step.caption : spec.doneCaption}</p>
    <p className="vel-badge" data-testid="vel-badge" role="status">{spec.badge}</p>
    <svg ref={svg} className="vel-stage" onPointerDown={begin} onPointerMove={drag} onPointerUp={e=>{drag(e);grab.current=null}} onLostPointerCapture={()=>{grab.current=null}} onPointerCancel={()=>{grab.current=null}} viewBox={`${stage.x} ${stage.y} ${stage.w} ${stage.h}`} role="img" data-testid="build-stage" data-ready="true"
      aria-label={spec.ariaStage(itemsText.length ? 'So far: ' + itemsText.join(' ') : 'Nothing is drawn yet.')}>
      <rect x={stage.x} y={stage.y} width={stage.w} height={stage.h} fill="var(--stage)" />
      {spec.rig({ u, px, highlight: hint?.link ?? undefined })}
      <g data-testid="build-diagram">
        {lines.map((i) => { const g = lineGeometry(c, spec.links, i), s = g ? lineSeg(g.p, g.d) : null; return s ? <line key={i.id} data-line={i.id} x1={s[0][0]} y1={s[0][1]} x2={s[1][0]} y2={s[1][1]} stroke="var(--text)" strokeWidth={1.6 * u} /> : null; })}
        {arrows.map((a) => <Arrow key={a.base + a.sub} at={S(a.at)} vec={a.vec} scale={scale} kind={a.kind ?? 'v'} base={a.base} sub={a.sub} pxPerUnit={px} labelAt={a.labelAt} labelMinPx={spec.letterPx} />)}
        {(() => {
          // letters sit outside the diagram, away from the middle of its points, so they never lie on an arrow
          const pts = placed.map((k) => S(c.points[k]!)), cx = pts.reduce((m, q) => m + q[0], 0) / pts.length, cy = pts.reduce((m, q) => m + q[1], 0) / pts.length;
          const at = (q: Vec): Vec => (pts.length === 1 ? [q[0] - 12 * u, q[1] + 18 * u] : [q[0] + out(q, [cx, cy], 14 * u)[0], q[1] + out(q, [cx, cy], 14 * u)[1] + 4 * u]);
          return placed.map((k) => { const q = S(c.points[k]!), l = at(q);
            return <g key={k}><circle cx={q[0]} cy={q[1]} r={3.5} fill="var(--text)" data-point={k} /><text x={l[0]} y={l[1]} fontSize={fs} fontWeight={600} textAnchor="middle" fill="var(--text)" {...halo(fs / 13)}>{k}</text></g>; });
        })()}
      </g>
      {preview?.kind === 'vector' ? <g data-testid="build-preview" opacity={0.5}><Arrow at={S(preview.from)} vec={preview.vec} scale={scale} kind={spec.arrowKind ?? 'v'} base="" pxPerUnit={px} /></g> : null}
      {preview?.kind === 'line' && preview.seg ? <line data-testid="build-preview" x1={preview.seg[0][0]} y1={preview.seg[0][1]} x2={preview.seg[1][0]} y2={preview.seg[1][1]} stroke="var(--accent)" strokeWidth={2 * u} strokeDasharray={`${6 * u} ${4 * u}`} /> : null}
      {faintView?.kind === 'vector' ? <g data-testid="build-faint" opacity={0.4}><Arrow at={S(faintView.from)} vec={faintView.vec} scale={scale} kind={spec.arrowKind ?? 'v'} base="" pxPerUnit={px} /></g> : null}
      {faintView?.kind === 'line' && faintView.seg ? <line data-testid="build-faint" x1={faintView.seg[0][0]} y1={faintView.seg[0][1]} x2={faintView.seg[1][0]} y2={faintView.seg[1][1]} stroke="var(--accent)" strokeOpacity={0.4} strokeWidth={4 * u} /> : null}
      {faintView?.kind === 'point' ? <circle data-testid="build-faint" cx={S(faintView.at)[0]} cy={S(faintView.at)[1]} r={9 * u} fill="none" stroke="var(--accent)" strokeOpacity={0.5} strokeWidth={3 * u} /> : null}
      <ScaleBar at={spec.scaleBarAt} scale={scale} unit={spec.unit} pxPerUnit={px} />
      <text x={stage.x + 8} y={stage.y + 18 * u} fontSize={fs} fontWeight={600} fill="var(--text)" {...halo(u)}>{spec.diagramTitle}</text>
    </svg>
    <p className="vel-note" data-testid="vel-note">{spec.note}</p>

     {step&&step.tool!=='cross'&&<p className="vel-note">Drag from a diagram point to preview a link direction, or use the form. Check your choice before drawing.</p>}
    {step ? <form className="build-tool"  data-testid="build-tool" data-tool={step.tool} onSubmit={(e) => { e.preventDefault(); draw(); }} aria-label="Drawing tool">
      {step.tool === 'vector' && step.vector ? <p className="build-from">Starts at <strong>{step.vector.from}</strong>. {step.vector.sizeText}</p> : null}
      {step.tool === 'line' ? <label>Passes through
        <select value={through} onChange={(e) => setThrough(e.target.value)} data-testid="build-through"><option value="">Choose a point</option>{names.map((p) => <option key={p} value={p}>{p}</option>)}</select></label> : null}
      {step.tool !== 'cross' ? <>
        <label>Link
          <select value={link} onChange={(e) => setLink(e.target.value)} data-testid="build-link" data-hint={hintOn}><option value="">Choose a link</option>{spec.links.map((l) => <option key={l.id} value={l.id}>{cap(l.name)}</option>)}</select></label>
        <label>Direction
          <select value={relation} onChange={(e) => setRelation(e.target.value as '' | Relation)} data-testid="build-relation" data-hint={hintOn}>
            <option value="">Choose a direction</option><option value="parallel">Parallel to the link</option><option value="perpendicular">At right angles to the link</option></select></label>
      </> : null}
      {step.tool === 'vector' ? <fieldset className="build-way" disabled={!senses}><legend>Which way</legend>
        {(senses ?? ([1, -1] as const)).map((s, i) => <label key={s} className="build-way-opt kin-choice"><input type="radio" name="way" value={String(s)} checked={sense === String(s)} onChange={() => setSense(String(s) as '1' | '-1')} data-testid={`build-way-${i}`} /><span className="kin-choice-dot" aria-hidden="true" />
          <span>{chosenLink && relation ? cap(describeDirection(directionFor(chosenLink, relation, s))) : '…'}</span></label>)}</fieldset> : null}
      <Button tone="primary" type="submit" disabled={!ready} data-testid="build-draw">{step.tool === 'vector' ? 'Draw the arrow' : step.tool === 'line' ? 'Draw the line' : 'Mark the crossing'}</Button>
    </form> : null}

    {hint ? <p className="build-hint" data-testid="build-hint" role="status">{hint.text}</p> : null}
    <p className="vel-observation" role="status" data-testid="build-result">{compared ? `${compared.sentence} ${compared.verdict}` : ''}</p>
    {refusal || farPoint ? <p className="vel-state" data-testid="build-state" role="status">{refusal || spec.farSentence}</p> : null}

    <div className="vel-controls">
      <Button onClick={() => after(undo(h))} disabled={h.past.length === 0} data-testid="build-undo"><Undo2 size={16} aria-hidden="true" />Undo</Button>
      {h.future.length ? <Button onClick={() => after(redo(h))} data-testid="build-redo"><Redo2 size={16} aria-hidden="true" />Redo</Button> : null}
      {hasCompare ? <Button tone="primary" onClick={doCompare} data-testid="build-compare">Compare</Button> : null}
      {showHints ? <Button onClick={() => { setHintAt(hs); setLevel(nextHint(level)); }} disabled={level === 3} data-testid="build-hint-button">{level === 0 ? 'Hint' : level < 3 ? 'Another hint' : 'No more hints'}</Button> : null}
      <Button onClick={reset} data-testid="vel-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
    </div>

    <details className="vel-more"><summary>More</summary><div className="vel-more-body">
      <div data-testid="build-steps"><p>Your steps</p>{itemsText.length ? <ol className="build-steps">{itemsText.map((s, i) => <li key={i}>{s.replace(/^\d+\.\s*/, '')}</li>)}</ol> : <p>Nothing is drawn yet.</p>}</div>
      <p data-testid="build-equations">{spec.equations}</p>
      {readouts ? <dl className="vel-numbers" data-testid="build-omegas" aria-label="Values read from your diagram">
        {readouts.map((r) => <div key={r.key}><dt>{r.label}</dt><dd data-testid={r.key}>{r.text}</dd></div>)}
      </dl> : null}
      <p data-testid="vel-hidden">{spec.facts}</p>
      <details className="joint-assumptions"><summary>Model assumptions</summary><p>Ideal rigid links and frictionless pins; the crank turns at a steady declared speed; forces are not shown. Draft content, faculty review pending.</p></details>
    </div></details>
  </section>;
}

