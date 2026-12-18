// K01 Experiment activity 3, "Build the triangle" (task K01-A003; construction kit rules KC1 to KC4, hint ladder KF13).
// The learner chooses a link, a direction and a way; the kit draws the exact item. A wrong choice is drawn as chosen (KC3) and Compare
// shows by how much. Unmarked, free retry. The crank is fixed at 90 degrees. All numbers come from build.ts and model.ts.
// The scale is this activity's own (KV2): its longest arrow, the 0.30 m/s of v_A, is 30 percent of the stage's shorter side.
import { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Undo2, Redo2 } from 'lucide-react';
import { Button } from '../../src/shared/ui/Button';
import { Arrow, ScaleBar, halo } from '../../src/shared/kinematics/ArrowKit';
import { fixedScale, formatSpeed, lengthOf } from '../../src/shared/kinematics/arrows';
import type { Vec } from '../../src/shared/kinematics/arrows';
import { apply, clipLine, describeDirection, directionFor, lineGeometry, redo, senseOrder, start, undo } from '../../src/shared/construction/construction';
import type { Action, History, HintLevel, Relation } from '../../src/shared/construction/construction';
import { Name, Rig, out } from './Rig';
import type { LinkId } from './Rig';
import { BUILD_DEG, DONE_CAPTION, LINKS, REFUSAL, STEPS, compare, describeItems, hintFor, hintStep, nextHint, readOmegas, solved, stepIndex, target } from './build';
import { badge, OMEGA, PRESET, poseAt, POLE, SCALE_BAR_AT, SPEED_NOTE, STAGE, shorterSide, toStage, at as velocitiesAtDeg } from './view';

/** Shafts shorter than this on the screen carry no letter in the diagram; the points o, a and b name the sides then. */
const LETTER_PX = 80;
const initial = (): History => start({ o: target().o });
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function TryBuild() {
  const t = useMemo(() => target(), []), scale = useMemo(() => fixedScale(target().largest, shorterSide), []), pose = useMemo(() => poseAt(BUILD_DEG)!, []), exact = useMemo(() => solved(t), [t]);
  const [h, setH] = useState<History>(initial), [through, setThrough] = useState(''), [link, setLink] = useState(''), [relation, setRelation] = useState<'' | Relation>(''), [sense, setSense] = useState<'' | '1' | '-1'>('');
  const [failed, setFailed] = useState(false), [compared, setCompared] = useState<ReturnType<typeof compare>>(null), [level, setLevel] = useState<HintLevel>(0), [hintAt, setHintAt] = useState(0), [refusal, setRefusal] = useState('');
  const [px, setPx] = useState(1), svg = useRef<SVGSVGElement>(null);
  const c = h.present, n = stepIndex(c), step = n < 4 ? STEPS[n]! : null, u = 1 / px, fs = 13 * u;

  useEffect(() => {
    const node = svg.current;
    if (!node || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => { const r = e?.contentRect; if (r && r.width > 0) setPx(r.width / STAGE.w); });
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  // the diagram: velocity units (m/s, y up) to stage units, the pole o at POLE (KV4)
  const S = (p: Vec): Vec => [POLE[0] + p[0] * scale.unitsPer, POLE[1] - p[1] * scale.unitsPer];
  const box = { x0: STAGE.x + 2, y0: STAGE.y + 2, x1: STAGE.x + STAGE.w - 2, y1: STAGE.y + STAGE.h - 2 };
  const inside = (p: Vec) => p[0] >= box.x0 && p[0] <= box.x1 && p[1] >= box.y0 && p[1] <= box.y1;
  const lineSeg = (through: Vec, d: Vec) => clipLine(S(through), [d[0], -d[1]], box);

  const hs = hintStep(c, t), showHints = failed && !(compared?.pass);
  const hint = showHints ? hintFor(hs, level) : null;
  const clear = (keepHint = false) => { setThrough(''); setLink(''); setRelation(''); setSense(''); setRefusal(''); setCompared(null); if (!keepHint) { setLevel(0); } };
  const after = (next: History) => { setH(next); clear(true); const nextStep = hintStep(next.present, t); if (nextStep !== hintAt) { setHintAt(nextStep); setLevel(0); } };

  const action = (): Action | null => {
    if (!step) return null;
    if (step.tool === 'cross') return { tool: 'cross', lines: ['l1', 'l2'], name: 'b' };
    if (!link || !relation) return null;
    if (step.tool === 'vector') return sense === '' ? null : { tool: 'vector', from: 'o', link, relation, sense: sense === '1' ? 1 : -1, size: lengthOf(t.a), name: 'a' };
    return through ? { tool: 'line', through, link, relation, id: n === 1 ? 'l1' : 'l2' } : null;
  };
  const ready = action();
  const draw = () => {
    if (!ready) return;
    const r = apply(h, LINKS, ready);
    if (r.ok) after(r.history); else setRefusal(REFUSAL[r.reason] ?? 'That cannot be drawn.');
  };
  const doCompare = () => { const k = compare(c, t); setCompared(k); if (k && !k.pass) setFailed(true); if (k?.pass) setFailed(false); };
  const reset = () => { setH(initial()); clear(); setFailed(false); setHintAt(0); };

  // the preview of the choice before it is drawn (faint, dashed)
  const chosenLink = LINKS.find((l) => l.id === link);
  const preview = (() => {
    if (!step || !ready || !chosenLink || !relation) return null;
    if (step.tool === 'vector' && ready.tool === 'vector') return { kind: 'vector' as const, vec: ((): Vec => { const d = directionFor(chosenLink, relation, ready.sense); return [d[0] * ready.size, d[1] * ready.size]; })() };
    if (ready.tool === 'line') { const p = c.points[through]; return p ? { kind: 'line' as const, seg: lineSeg(p, directionFor(chosenLink, relation, 1)) } : null; }
    return null;
  })();
  const senses = chosenLink && relation ? senseOrder(chosenLink, relation) : null;

  // the faint answer of hint rung 3, for the step the hint talks about
  const faint = hint?.faint ? exact.items[hs] : undefined;
  const faintView = (() => {
    if (!faint) return null;
    if (faint.kind === 'vector') { const to = exact.points[faint.to]!, from = exact.points[faint.from]!; return { kind: 'vector' as const, from, vec: [to[0] - from[0], to[1] - from[1]] as Vec }; }
    if (faint.kind === 'line') { const g = lineGeometry(exact, LINKS, faint); return g ? { kind: 'line' as const, seg: lineSeg(g.p, g.d) } : null; }
    return { kind: 'point' as const, at: exact.points[faint.at]! };
  })();

  const a = c.points['a'], b = c.points['b'], lines = c.items.filter((i) => i.kind === 'line');
  const omegas = readOmegas(c), signed = (x: number) => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(2);
  const turn = (x: number) => (x >= 0 ? 'counter-clockwise' : 'clockwise');
  const farB = b ? !inside(S(b)) : false;
  const highlight: LinkId | undefined = hint?.link ?? undefined;
  const AsRig = toStage(pose.A), vA = velocitiesAtDeg(BUILD_DEG).vA!;
  const itemsText = describeItems(c);
  const hintOn = hint?.link ? 'on' : undefined;

  return <section className="try-velocity try-build" data-testid="try-build" aria-label="Build the velocity triangle" data-step={n}>
    <p className="vel-step" data-testid="vel-step">Activity 3 of 3</p>
    <p className="vel-instruction" data-testid="build-caption">{step ? step.caption : DONE_CAPTION}</p>
    <p className="vel-badge" data-testid="vel-badge" role="status">{badge(false)}</p>
    <svg ref={svg} className="vel-stage" viewBox={`${STAGE.x} ${STAGE.y} ${STAGE.w} ${STAGE.h}`} role="img" data-testid="build-stage" data-ready="true"
      aria-label={`Four-bar linkage with the crank at ${BUILD_DEG} degrees, and the velocity diagram you are building at the right. ${itemsText.length ? 'So far: ' + itemsText.join(' ') : 'Nothing is drawn yet.'}`}>
      <rect x={STAGE.x} y={STAGE.y} width={STAGE.w} height={STAGE.h} fill="var(--stage)" />
      <Rig pose={pose} u={u} highlight={highlight} />
      <Arrow at={AsRig} vec={vA} scale={scale} kind="v" base="v" sub="A" pxPerUnit={px} labelAt="mid" />
      <g data-testid="build-diagram">
        {lines.map((i) => { const g = lineGeometry(c, LINKS, i), s = g ? lineSeg(g.p, g.d) : null; return s ? <line key={i.id} data-line={i.id} x1={s[0][0]} y1={s[0][1]} x2={s[1][0]} y2={s[1][1]} stroke="var(--text)" strokeWidth={1.6 * u} /> : null; })}
        {a ? <Arrow at={POLE} vec={a} scale={scale} kind="v" base="v" sub="A" pxPerUnit={px} labelAt="mid" labelMinPx={LETTER_PX} /> : null}
        {a && b ? <Arrow at={S(a)} vec={[b[0] - a[0], b[1] - a[1]]} scale={scale} kind="v" base="v" sub="BA" pxPerUnit={px} labelAt="mid" labelMinPx={LETTER_PX} /> : null}
        {b ? <Arrow at={POLE} vec={b} scale={scale} kind="v" base="v" sub="B" pxPerUnit={px} labelAt="mid" labelMinPx={LETTER_PX} /> : null}
        {(() => {
          // letters sit outside the triangle, away from its middle, so they never lie on an arrow
          const pts: Vec[] = [POLE, ...(a ? [S(a)] : []), ...(b && !farB ? [S(b)] : [])], cx = pts.reduce((m, q) => m + q[0], 0) / pts.length, cy = pts.reduce((m, q) => m + q[1], 0) / pts.length;
          const at = (q: Vec): Vec => (pts.length === 1 ? [q[0] - 12 * u, q[1] + 18 * u] : [q[0] + out(q, [cx, cy], 14 * u)[0], q[1] + out(q, [cx, cy], 14 * u)[1] + 4 * u]);
          return <>
            <circle cx={POLE[0]} cy={POLE[1]} r={3.5} fill="var(--text)" data-point="o" /><Name base="o" x={at(POLE)[0]} y={at(POLE)[1]} fs={fs} anchor="middle" />
            {a ? <><circle cx={S(a)[0]} cy={S(a)[1]} r={3.5} fill="var(--text)" data-point="a" /><Name base="a" x={at(S(a))[0]} y={at(S(a))[1]} fs={fs} anchor="middle" /></> : null}
            {b && !farB ? <><circle cx={S(b)[0]} cy={S(b)[1]} r={3.5} fill="var(--text)" data-point="b" /><Name base="b" x={at(S(b))[0]} y={at(S(b))[1]} fs={fs} anchor="middle" /></> : null}
          </>;
        })()}
      </g>
      {preview?.kind === 'vector' ? <g data-testid="build-preview" opacity={0.5}><Arrow at={POLE} vec={preview.vec} scale={scale} kind="v" base="" pxPerUnit={px} /></g> : null}
      {preview?.kind === 'line' && preview.seg ? <line data-testid="build-preview" x1={preview.seg[0][0]} y1={preview.seg[0][1]} x2={preview.seg[1][0]} y2={preview.seg[1][1]} stroke="var(--accent)" strokeWidth={2 * u} strokeDasharray={`${6 * u} ${4 * u}`} /> : null}
      {faintView?.kind === 'vector' ? <g data-testid="build-faint" opacity={0.4}><Arrow at={S(faintView.from)} vec={faintView.vec} scale={scale} kind="v" base="" pxPerUnit={px} /></g> : null}
      {faintView?.kind === 'line' && faintView.seg ? <line data-testid="build-faint" x1={faintView.seg[0][0]} y1={faintView.seg[0][1]} x2={faintView.seg[1][0]} y2={faintView.seg[1][1]} stroke="var(--accent)" strokeOpacity={0.4} strokeWidth={4 * u} /> : null}
      {faintView?.kind === 'point' ? <circle data-testid="build-faint" cx={S(faintView.at)[0]} cy={S(faintView.at)[1]} r={9 * u} fill="none" stroke="var(--accent)" strokeOpacity={0.5} strokeWidth={3 * u} /> : null}
      <ScaleBar at={SCALE_BAR_AT} scale={scale} unit="m/s" pxPerUnit={px} />
      <text x={STAGE.x + 8} y={STAGE.y + 18 * u} fontSize={fs} fontWeight={600} {...halo(u)}>Velocity diagram</text>
    </svg>
    <p className="vel-note" data-testid="vel-note">{SPEED_NOTE}</p>

    {step ? <form className="build-tool" data-testid="build-tool" data-tool={step.tool} onSubmit={(e) => { e.preventDefault(); draw(); }} aria-label="Drawing tool">
      {step.tool === 'vector' ? <p className="build-from">Starts at <strong>o</strong>. Length {formatSpeed(lengthOf(t.a))} m/s.</p> : null}
      {step.tool === 'line' ? <label>Passes through
        <select value={through} onChange={(e) => setThrough(e.target.value)} data-testid="build-through"><option value="">Choose a point</option>{Object.keys(c.points).map((p) => <option key={p} value={p}>{p}</option>)}</select></label> : null}
      {step.tool !== 'cross' ? <>
        <label>Link
          <select value={link} onChange={(e) => setLink(e.target.value)} data-testid="build-link" data-hint={hintOn}><option value="">Choose a link</option>{LINKS.map((l) => <option key={l.id} value={l.id}>{cap(l.name)}</option>)}</select></label>
        <label>Direction
          <select value={relation} onChange={(e) => setRelation(e.target.value as '' | Relation)} data-testid="build-relation" data-hint={hintOn}>
            <option value="">Choose a direction</option><option value="parallel">Parallel to the link</option><option value="perpendicular">At right angles to the link</option></select></label>
      </> : null}
      {step.tool === 'vector' ? <fieldset className="build-way" disabled={!senses}><legend>Which way</legend>
        {(senses ?? ([1, -1] as const)).map((s, i) => <label key={s} className="build-way-opt"><input type="radio" name="way" value={String(s)} checked={sense === String(s)} onChange={() => setSense(String(s) as '1' | '-1')} data-testid={`build-way-${i}`} />
          <span>{chosenLink && relation ? cap(describeDirection(directionFor(chosenLink, relation, s))) : '…'}</span></label>)}</fieldset> : null}
      <Button tone="primary" type="submit" disabled={!ready} data-testid="build-draw">{step.tool === 'vector' ? 'Draw the velocity' : step.tool === 'line' ? 'Draw the line' : 'Mark the crossing'}</Button>
    </form> : null}

    {hint ? <p className="build-hint" data-testid="build-hint" role="status">{hint.text}</p> : null}
    <p className="vel-observation" role="status" data-testid="build-result">{compared ? `${compared.sentence} ${compared.verdict}` : ''}</p>
    {refusal || farB ? <p className="vel-state" data-testid="build-state" role="status">{refusal || 'Point b is off the page, so this triangle is far from the model.'}</p> : null}

    <div className="vel-controls">
      <Button onClick={() => { const u2 = undo(h); setH(u2); clear(true); }} disabled={h.past.length === 0} data-testid="build-undo"><Undo2 size={16} aria-hidden="true" />Undo</Button>
      {h.future.length ? <Button onClick={() => { setH(redo(h)); clear(true); }} data-testid="build-redo"><Redo2 size={16} aria-hidden="true" />Redo</Button> : null}
      {b ? <Button tone="primary" onClick={doCompare} data-testid="build-compare">Compare</Button> : null}
      {showHints ? <Button onClick={() => { setHintAt(hs); setLevel(nextHint(level)); }} disabled={level === 3} data-testid="build-hint-button">{level === 0 ? 'Hint' : level < 3 ? 'Another hint' : 'No more hints'}</Button> : null}
      <Button onClick={reset} data-testid="vel-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
    </div>

    <details className="vel-more"><summary>More</summary><div className="vel-more-body">
      <div data-testid="build-steps"><p>Your steps</p>{itemsText.length ? <ol className="build-steps">{itemsText.map((s, i) => <li key={i}>{s.replace(/^\d+\.\s*/, '')}</li>)}</ol> : <p>Nothing is drawn yet.</p>}</div>
      <p data-testid="build-equations">ω<sub>3</sub> = v<sub>BA</sub> / AB and ω<sub>4</sub> = v<sub>B</sub> / O<sub>4</sub>B.</p>
      {omegas ? <dl className="vel-numbers" data-testid="build-omegas" aria-label="Turning rates read from your triangle">
        <div><dt>Coupler, from your triangle</dt><dd data-testid="build-w3">{signed(omegas.omega3)} rad/s, {turn(omegas.omega3)}</dd></div>
        <div><dt>Rocker, from your triangle</dt><dd data-testid="build-w4">{signed(omegas.omega4)} rad/s, {turn(omegas.omega4)}</dd></div>
      </dl> : null}
      <p data-testid="vel-hidden">Links: crank {PRESET[0]} mm, coupler {PRESET[1]} mm, rocker {PRESET[2]} mm, frame {PRESET[3]} mm. Crank speed {OMEGA} rad/s counter-clockwise, crank at {BUILD_DEG}°. Open assembly, rocker above the frame line.</p>
      <details className="joint-assumptions"><summary>Model assumptions</summary><p>Ideal rigid links and frictionless pins; the crank turns at a steady declared speed; forces are not shown. Draft content, faculty review pending.</p></details>
    </div></details>
  </section>;
}
