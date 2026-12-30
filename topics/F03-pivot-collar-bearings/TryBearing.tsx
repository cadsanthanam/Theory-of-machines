// F03 Experiment: one rubbing face and three activities (topic SSOT 3.3 and 4). Every radius, pressure, torque, ratio and sentence comes from
// model.ts through view.ts; this file holds what the learner chose and lays it out. It solves nothing. Nothing is animated and nothing is
// stored. The unmarked guess stands before the stage and the controls. The drawing and the lines beside it show the values of an assumption
// only after the learner has chosen it in that activity. The pressure graph, once it appears, draws both curves, the unchosen one faint,
// and its closed table lists what it draws (SSOT 4). More, which has to be opened, holds what the topic puts there.
import { useState } from 'react';
import type { PointerEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { useStageScale } from '../../src/shared/gears/useStageScale';
import { Button } from '../../src/shared/ui/Button';
import { lesson } from './lesson';
import type { Assumption } from './model';
import { ConeSection, FRICTION_ROW, Key, PressureStrip, RING_VIEW, Ring, THIN_ROW, TorqueBars, radiusRows, pointerAt } from './Rig';
import {
  ACTIVITIES, ASSUMPTIONS, ASSUMPTION_NAMES, CONE_ANGLES_DEG, DEG, ENTRY_TEXT, FACE_NAMES, LAB_LINKS, RATIO_HEADERS, RIG, RING_HEADERS,
  RING_STAGE, STRIP_TOP_MPA, SWEEP_HEADERS, WAITING_LINES, explored, fig, metrics, moreLines, observation, pressureSentence, ratioPoints,
  ratioRows, revealed, rigLines, ringRows, ringScene, ringSentence, stageText, stateSentences, sweepRows,
} from './view';
import type { ActivityId, Case, Tried } from './view';

const ORDER: readonly ActivityId[] = ['A001', 'A002', 'A003'];
const NEXT: Readonly<Record<ActivityId, string>> = { A001: 'Next: where the torque comes from', A002: 'Next: change the hole', A003: 'Next: solved problems' };
const CHOICE_LABELS: Readonly<Record<Assumption, string>> = {
  uniformPressure: `${ASSUMPTION_NAMES.uniformPressure} (${FACE_NAMES.uniformPressure})`,
  uniformWear: `${ASSUMPTION_NAMES.uniformWear} (${FACE_NAMES.uniformWear})`,
};
/** The equations of More: those of the concept blocks of the same idea. */
const RATIO_RULE = lesson.concepts.find((c) => c.id === 'agree')!.equations!;
const EQUATIONS: Readonly<Record<ActivityId, readonly string[]>> = (() => {
  const of = (...ids: string[]) => ids.flatMap((id) => lesson.concepts.find((c) => c.id === id)!.equations!);
  return { A001: of('spread'), A002: of('rings', 'frictionRadius'), A003: of('solidAndCone', 'agree') };
})();

interface Setting {
  /** The assumption chosen in the first two activities. */
  readonly shown: Assumption | null;
  /** The hole closed, in the first activity. */
  readonly closed: boolean;
  /** The radius of the thin ring, in the second. */
  readonly radiusMm: number;
  /** The inner radius and the half-angle of the face (null: flat), in the third. */
  readonly innerMm: number;
  readonly coneDeg: number | null;
}
const startOf = (id: ActivityId): Setting => ({ shown: ACTIVITIES[id].startShown, closed: false, radiusMm: 1000 * RIG.innerRadiusM, innerMm: 1000 * RIG.innerRadiusM, coneDeg: null });
/** The starting position of the thin ring counts as a place it has been. */
const firstTried = (id: ActivityId): readonly Tried[] => (id === 'A002' ? [{ shown: 'uniformPressure', ringRadiusM: RIG.innerRadiusM }] : []);

/** The face seen along the shaft. In the second activity a press or a drag on it moves the thin ring. */
function Stage({ c, label, radii, thinM, labels, friction, onRadius }: {
  c: Case; label: string; radii: readonly Assumption[]; thinM: number | null; labels: boolean; friction: boolean; onRadius?: ((mm: number) => void) | undefined;
}) {
  const stage = useStageScale(RING_STAGE.width), s = ringScene(c, thinM);
  const at = (e: PointerEvent<SVGSVGElement>) => {
    if (!e.currentTarget.getBoundingClientRect().width) return;
    const [x, y] = pointerAt(e.currentTarget, e, RING_STAGE.width), dx = x - RING_STAGE.centre[0], dy = y - RING_STAGE.centre[1];
    onRadius!(Math.hypot(dx, dy) / RING_STAGE.unitsPerMm);
  };
  return <>
    <svg ref={stage.svg} className={onRadius ? 'vel-stage f03-drag' : 'vel-stage'} viewBox={RING_VIEW.join(' ')} role="img" aria-label={label} data-testid="f03-rig"
      {...(onRadius ? {
        // The default is prevented so that a drag does not start a text selection, which would swallow the next drag.
        onPointerDown: (e: PointerEvent<SVGSVGElement>) => { e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); at(e); },
        onPointerMove: (e: PointerEvent<SVGSVGElement>) => { if (e.buttons & 1) at(e); },
      } : {})}>
      <Ring s={s} u={stage.u} labels={labels} friction={friction} radii={radii} />
    </svg>
    {friction || radii.length || s.thinRing ? <Key rows={[...(s.thinRing ? [THIN_ROW] : []), ...(friction ? [FRICTION_ROW] : []), ...radiusRows(s, radii)]} /> : null}
  </>;
}

function RatioPlot({ innerM }: { innerM: number }) {
  const points = ratioPoints(), at = points.find((p) => Math.abs(p.k - innerM / RIG.outerRadiusM) < 1e-9);
  const line = points.map((p) => [p.k, p.ratio] as const);
  return <div className="f03-plot" data-testid="f03-ratio">
    <LinePlot height={220} summary={`Torque ratio, uniform pressure to uniform wear, against the inner radius divided by the outer radius. It falls from ${fig(points[0]!.ratio, 3)} with no hole to ${fig(points[points.length - 1]!.ratio, 3)} for the narrowest ring.`}
      x={{ name: 'Inner radius / outer radius', min: 0, max: 1, step: 0.2 }} y={{ name: 'Torque ratio', min: 1, max: 1.4, step: 0.1 }}
      series={[{ name: 'Torque ratio', points: line, dots: line }]}
      {...(at ? { cursor: { x: at.k, ys: [at.ratio] } } : {})} />
    <p className="vel-note">The larger dot is the hole chosen. A flat face and a cone have the same ratio.</p>
  </div>;
}

export function TryBearing() {
  const from = (useLocation().state as { problemId?: string } | null)?.problemId, link = LAB_LINKS.find((l) => l.problemId === from);
  const [id, setId] = useState<ActivityId>(link?.activity ?? 'A001');
  const [set, setSet] = useState<Setting>(() => ({ ...startOf(link?.activity ?? 'A001'), closed: link?.innerRadiusM === 0 }));
  const [tried, setTried] = useState<Readonly<Record<ActivityId, readonly Tried[]>>>({ A001: [], A002: firstTried('A002'), A003: [] });
  const [guess, setGuess] = useState<Readonly<Record<ActivityId, string>>>({ A001: '', A002: '', A003: '' });
  /** Everything tried since the lab was opened, which Reset this does not clear: it sets the marks on the activity buttons. */
  const [been, setBeen] = useState<Readonly<Record<ActivityId, readonly Tried[]>>>({ A001: [], A002: firstTried('A002'), A003: [] });

  const a = ACTIVITIES[id], mine = tried[id], { shown, closed, radiusMm, innerMm, coneDeg } = set;
  const record = (t: Tried) => {
    setTried((all) => ({ ...all, [id]: [...all[id], t] }));
    setBeen((all) => ({ ...all, [id]: [...all[id], t] }));
  };
  const go = (next: ActivityId) => { if (next !== id) { setId(next); setSet(startOf(next)); } };
  const reset = () => { setSet(startOf(id)); setTried((all) => ({ ...all, [id]: firstTried(id) })); setGuess((all) => ({ ...all, [id]: '' })); };

  const choose = (next: Assumption) => { setSet({ ...set, shown: next }); record(id === 'A002' ? { shown: next, ringRadiusM: radiusMm / 1000 } : { shown: next }); };
  const slideRing = (mm: number) => {
    const next = Math.min(a.handle!.max, Math.max(a.handle!.min, Math.round(mm)));
    if (next === radiusMm) return;
    setSet({ ...set, radiusMm: next });
    record({ shown: shown!, ringRadiusM: next / 1000 });
  };
  const slideHole = (mm: number) => { setSet({ ...set, innerMm: mm }); record({ innerRadiusM: mm / 1000 }); };

  const c: Case = id === 'A001' ? { innerRadiusM: closed ? 0 : RIG.innerRadiusM }
    : id === 'A002' ? {} : { innerRadiusM: innerMm / 1000, ...(coneDeg === null ? {} : { halfAngleRad: coneDeg * DEG }) };
  const seen: readonly Assumption[] = id === 'A003' ? ASSUMPTIONS : ASSUMPTIONS.filter((x) => mine.some((t) => t.shown === x));
  const acted = id !== 'A001' || mine.length > 0 || closed;
  // The graph draws both pressure curves once it appears: the chosen one in full, the other faint. The third activity compares both in full.
  const full: readonly Assumption[] = id !== 'A003' && shown ? [shown] : seen;
  // What answers the guess waits for the guess, or for the learner to have done what it is about. The guess stays optional.
  const show = revealed(id, guess[id] !== '', mine);
  const faint = ASSUMPTIONS.filter((x) => !full.includes(x) && (show || id !== 'A001' || x !== 'uniformWear'));
  const radii: readonly Assumption[] = id === 'A002' && !explored('A002', mine) ? [] : seen;
  const label = !acted ? ENTRY_TEXT : stageText(c, seen) + (id === 'A002' ? ` A thin ring is marked at ${radiusMm} mm radius.` : '');

  const says = id === 'A001' ? (closed ? (shown ? pressureSentence(c, shown) : '') : observation('A001', mine))
    : id === 'A002' ? ringSentence(radiusMm / 1000, shown!) : stateSentences(c).join(' ');
  const found = id === 'A001' ? '' : observation(id, mine);
  const torques = metrics(c).filter((_, i) => seen.includes(ASSUMPTIONS[i]!));
  // An activity is explored once what was tried shows its finding (SSOT 3.3): one mark on the activity's button. A guess does not set it.
  const done = ORDER.filter((k) => explored(k, been[k]));

  return <section className="try-velocity f03-try" data-testid="f03-experiment" aria-label="A rubbing face" data-activity={ORDER.indexOf(id) + 1}>
    <nav className="f03-steps" aria-label="Activities">{ORDER.map((k, i) => <Button key={k} tone={k === id ? 'primary' : 'secondary'} aria-current={k === id ? 'step' : undefined} onClick={() => go(k)}>{i + 1}. {ACTIVITIES[k].title}{done.includes(k) ? <><span aria-hidden="true">✓</span><span className="sr-only"> (explored)</span></> : null}</Button>)}</nav>
    <p className="vel-instruction" data-testid="f03-instruction">{a.instruction}</p>
    {link?.note ? <p className="vel-note" data-testid="f03-link-note">{link.note}</p> : null}

    <fieldset className="gear-options f03-guess"><legend>My guess (not marked): {a.guess.question}</legend>
      {a.guess.options.map((o) => <label key={o} className={guess[id] === o ? 'gear-option picked' : 'gear-option'}><input type="radio" name="f03-guess" value={o} checked={guess[id] === o} onChange={() => setGuess({ ...guess, [id]: o })} /><span className="gear-dot" aria-hidden="true" />{o}</label>)}
    </fieldset>

    <div className="f03-stage">
      <div className="f03-face">
        <Stage c={c} label={label} radii={radii} thinM={id === 'A002' ? radiusMm / 1000 : null} labels={acted} friction={acted} onRadius={id === 'A002' ? slideRing : undefined} />
      </div>
      <div className="f03-side">
        {seen.length ? <PressureStrip c={c} shown={full} faint={faint} top={STRIP_TOP_MPA[id]} lead={id === 'A003' ? null : shown} cursorM={id === 'A002' ? radiusMm / 1000 : undefined} testId="f03-strip" />
          : <p className="vel-note f03-empty">The pressure graph appears when you choose an assumption.</p>}
        {id === 'A001' && seen.length && !show ? <p className="vel-note" data-testid="f03-waiting">{WAITING_LINES[id]}</p> : null}
        {torques.length ? <dl className="vel-numbers f03-metrics" aria-label="Friction torques" data-testid="f03-metrics">{torques.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl> : null}

        {a.chooses ? <fieldset className="gear-options f03-choice"><legend>Assumption</legend>
          {ASSUMPTIONS.map((x) => <label key={x} className={shown === x ? 'gear-option picked' : 'gear-option'}><input type="radio" name="f03-assumption" value={x} checked={shown === x} onChange={() => choose(x)} /><span className="gear-dot" aria-hidden="true" />{CHOICE_LABELS[x]}</label>)}
        </fieldset> : null}
        {a.handle ? <div className="vel-handle">
          <label htmlFor="f03-handle">{a.handle.label}: <span data-testid="f03-value">{id === 'A002' ? radiusMm : innerMm} {a.handle.unit}</span></label>
          <input id="f03-handle" type="range" min={a.handle.min} max={a.handle.max} step={a.handle.step} value={id === 'A002' ? radiusMm : innerMm} aria-label={a.handle.label}
            aria-valuetext={`${id === 'A002' ? radiusMm : innerMm} ${a.handle.unit}`} onChange={(e) => (id === 'A002' ? slideRing : slideHole)(Number(e.target.value))} />
          {id === 'A002' ? <p className="vel-note">You can also drag on the face.</p> : null}
        </div> : null}

        <p className="vel-observation" role="status" data-testid="f03-says">{says}</p>
        {id === 'A002' ? <TorqueBars radiusM={radiusMm / 1000} shown={seen} /> : null}
        <p className="f03-found" role="status" data-testid="f03-found">{found}</p>

        <div className="vel-controls">
          <Button onClick={reset} data-testid="f03-reset"><RotateCcw size={16} aria-hidden="true" />Reset this</Button>
          {id === 'A003' ? <Link className="gear-link vel-next" to="/lab/F03/solve" data-testid="f03-next">{NEXT[id]}</Link>
            : <Button className="vel-next" onClick={() => go(id === 'A001' ? 'A002' : 'A003')} data-testid="f03-next">{NEXT[id]}</Button>}
        </div>
      </div>
    </div>

    <details className="vel-more" key={link?.problemId ?? 'own'} {...(link?.innerRadiusM === 0 ? { open: true } : {})}><summary>More</summary><div className="vel-more-body">
      <p><strong>Goal.</strong> {a.goal}</p>
      {id === 'A001' ? <label className="gear-option f03-check"><input type="checkbox" checked={closed} onChange={(e) => setSet({ ...set, closed: e.target.checked })} data-testid="f03-close" /><span className="gear-dot" aria-hidden="true" />Close the hole</label> : null}
      {id === 'A003' ? <>
        <fieldset className="gear-options"><legend>Make it a cone</legend>
          {[null, ...CONE_ANGLES_DEG].map((deg) => <label key={deg ?? 'flat'} className={coneDeg === deg ? 'gear-option picked' : 'gear-option'}><input type="radio" name="f03-face" value={deg ?? 'flat'} checked={coneDeg === deg} onChange={() => setSet({ ...set, coneDeg: deg })} /><span className="gear-dot" aria-hidden="true" />{deg === null ? 'Flat face' : `Half-angle ${deg}°`}</label>)}
        </fieldset>
        {coneDeg === null ? null : <ConeSection innerM={innerMm / 1000} deg={coneDeg} testId="f03-cone" />}
      </> : null}
      {moreLines(id, { ...c, seen }).map((line) => <p key={line} data-testid="f03-more-line">{line}</p>)}
      {id !== 'A001' && !show ? <p className="vel-note" data-testid="f03-waiting">{WAITING_LINES[id]}</p> : null}
      {id === 'A002' && show ? <PlotTable caption="The thin ring: load and torque for each millimetre of its width" columns={RING_HEADERS} rows={ringRows()} testId="f03-ring-table" /> : null}
      {id === 'A003' && show ? <>
        <p><strong>{coneDeg === null ? 'Every hole, flat face.' : `Every hole, cone of half-angle ${coneDeg}°.`}</strong></p>
        <PlotTable caption="Both torques as the inner radius changes" columns={SWEEP_HEADERS} rows={sweepRows(coneDeg === null ? undefined : coneDeg * DEG)} testId="f03-sweep-table" />
        <p><strong>Torque ratio against the size of the hole.</strong></p>
        <RatioPlot innerM={innerMm / 1000} />
        <PlotTable caption="Points of the graph" columns={RATIO_HEADERS} rows={ratioRows()} testId="f03-ratio-table" />
      </> : null}
      <ul className="f03-equations" aria-label="Equations">{EQUATIONS[id].filter((e) => id !== 'A003' || show || !RATIO_RULE.includes(e)).map((e) => <li key={e}>{e}</li>)}</ul>
      <p>{rigLines(c).join('. ')}.</p>
      <p className="vel-note">One coefficient of friction everywhere on the face, and two ideal pressure laws. Draft content, faculty review pending.</p>
    </div></details>
  </section>;
}
