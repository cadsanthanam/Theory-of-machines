import { Glossary, Question, derivations } from './Glossary';
import { MetalLayer } from './MetalLayer';
import { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import '../../kinematics/reading.css';
import { walk } from '../../kinematics/Reading';
import { Plate } from './Plate';
import { trace, savePose } from './spec';
import type { Spec, MakeSpec } from './spec';
import { csv } from '../../notebook-codec';
import { downloadText } from '../../review-notebook';
import './bench.css';

function ReadDots() {
  const [n, set] = useState(0),
    [count, frame] = useState(9);
  useEffect(() => {
    if (count >= 9 || reduced()) return;
    const timer = setTimeout(() => frame(count + 1), 205);
    return () => clearTimeout(timer);
  }, [count]);
  const examples = ['Steady speed', 'Speeding up', 'Slowing down', 'Stopped'];
  return (
    <div>
      <p>Each dot records one flash. The time between flashes stays the same.</p>
      <svg viewBox="0 0 320 40" role="img" aria-label={examples[n]}>
        <path d="M10 22H310" stroke="currentColor" />
        {Array.from({ length: count }, (_, i) => {
          const u = i / 8;
          return (
            <circle
              key={i}
              r={i === count - 1 ? 9 : 5}
              cx={14 + 290 * [u, u * u, 1 - (1 - u) ** 2, 0][n]!}
              cy="22"
              fill="var(--accent)"
            />
          );
        })}
      </svg>
      <button
        onClick={() => {
          set((n + 1) % 4);
          frame(reduced() ? 9 : 1);
        }}
      >
        {examples[n]} · Next pattern
      </button>
      <button onClick={() => frame(reduced() ? 9 : 1)}>Replay the dots</button>
    </div>
  );
}
const reduced = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const notes = new Map<string, string>();
/** Build identity an export records (master E2), read from the build itself and never typed by hand. */
export interface BenchBuild {
  readonly commit: string;
  readonly buildId: string;
  readonly mode: 'production' | 'preview';
}
const vectorUnits = { v: 'm/s', 'Δv': 'm/s', a: 'm/s²', n: 'm/s²', c: 'm/s²' } as const;
/**
 * The bench's JSON record and its CSV sample table (master E2). Numbers keep full precision; CSV quoting, the spreadsheet
 * formula guard and line endings come from the shared notebook codec. The Chapter 2 bench models do not yet produce a run
 * identity (master S2 is not adopted there), so the record carries none rather than an invented one.
 */
export function benchExport(s: Spec, choice: number, observation: string, build: BenchBuild, savedUtc: string) {
  const rows = Array.from({ length: 101 }, (_, i) => {
    const r = s.frame(i / 100);
    return {
      fraction: i / 100,
      cursorDegrees: r.cursor,
      reading: r.read,
      arrowsSI: r.arrows?.map((a) => ({ kind: a.kind, atMM: a.at, vector: a.value })) ?? [],
    };
  });
  const table = csv([
    ['fraction of cycle (no unit)', 'cursor (deg)', 'reading (units as written)'],
    ...rows.map((r) => [r.fraction, r.cursorDegrees, r.reading]),
  ]);
  const record = {
    topicId: s.id,
    app: { commit: build.commit, buildId: build.buildId, mode: build.mode },
    savedUtc,
    convention: 'K-xy-ccw-v1',
    case: choice,
    input: s.badge,
    assumptions: 'Ideal rigid mechanism in plane',
    observation,
    sampling: { coordinate: 'fraction', from: 0, to: 1, samples: rows.length, spacing: 'equal steps of the bench cycle' },
    units: { fraction: '1', cursorDegrees: 'deg', reading: 'as written in the reading', atMM: 'mm', vector: vectorUnits },
    rows,
  };
  return { csv: table, json: JSON.stringify(record, null, 2) };
}
const buildIdentity = (): BenchBuild | undefined =>
  typeof __TOMM_BUILD_INFO__ === 'undefined' ? undefined : __TOMM_BUILD_INFO__;
function save(s: Spec, choice: number, observation: string, format: string) {
  const build = buildIdentity();
  if (!build) return; // Only a real build knows its commit; an export without one would not meet master E2.
  const files = benchExport(s, choice, observation, build, new Date().toISOString());
  if (format === 'csv') downloadText(files.csv, s.id + '-bench.csv', 'text/csv;charset=utf-8');
  else downloadText(files.json, s.id + '-bench.json');
}
export function Bench({ make }: { make: MakeSpec }) {
  const [choice, select] = useState(0),
    [resetId, restart] = useState(0);
  const s = useMemo(() => make(choice), [make, choice]);
  const [guess, answer] = useState(-1);
  return (
    <Run
      key={choice + '-' + resetId}
      {...{ s, choice, guess, answer, select }}
      reset={() => {
        restart((n) => n + 1);
        answer(-1);
        select(0);
      }}
    />
  );
}
function Run({
  s,
  choice,
  select,
  reset,
  guess,
  answer,
}: {
  s: Spec;
  choice: number;
  select: (i: number) => void;
  reset: () => void;
  guess: number;
  answer: (i: number) => void;
}) {
  const [recall, emphasise] = useState(false);
  const [timing, report] = useState(''),
    frames = useRef<number[]>([]);
  const [t, set] = useState(s.jump ?? 0),
    [play, go] = useState(false),
    [slow, pace] = useState(false),
    [done, finish] = useState(false),
    [pick, place] = useState(-1);
  const [more, toggle] = useState(false),
    [show, display] = useState(true),
    [labels, label] = useState(false),
    [hint, help] = useState(-1),
    [dots, demo] = useState(false);
  const [observation, write] = useState(notes.get(s.id) ?? '');
  const point = useRef(t);
  point.current = t;
  const traces = useMemo(() => trace(s), [s]);
  const f = s.frame(t, Math.max(0, pick)),
    station = walk.findIndex((v) => v === s.id),
    next = walk[station + 1];
  const step = s.id === 'K04' ? 1 / 3 : s.id === 'K07' ? 1 / 10 : 5 / Math.abs(s.span);
  const phase = t === 0 ? 0 : t < s.stops[1] - 1e-7 ? 1 : t < 1 - 1e-7 ? 2 : 3;
  const reached = t >= 1 - 1e-7;
  const move = (v: number) => {
    go(false);
    display(true);
    emphasise(false);
    const u = clamp(v);
    set(u);
    if (u >= 1 - 1e-7) finish(true);
  };
  const target = (v: number) => s.stops.find((stop) => stop > v + 0.0000001) ?? 1;
  const run = () => {
    if (play) {
      go(false);
      return;
    }
    display(true);
    emphasise(false);
    if (reached) {
      pace(false);
      set(0);
    }
    if (reduced()) {
      move(target(reached ? 0 : t));
      return;
    }
    go(true);
  };
  useEffect(() => {
    const timer = setTimeout(() => help(0), 15000);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!play) return;
    const from = point.current,
      to = target(from);
    frames.current = [];
    let id = 0,
      start: number | undefined;
    const frame = (now: number) => {
      if (document.hidden) {
        go(false);
        return;
      }
      frames.current.push(now);
      start ??= now;
      const u = Math.min(to, from + (now - start) / (s.duration * (slow ? 4 : 1)));
      set(u);
      if (u >= to) {
        const n = frames.current.length - 1;
        report(
          n >= 3
            ? 'Last segment · ' + ((1000 * n) / (now - start)).toFixed(1) + ' frames/s over ' + n + ' intervals'
            : 'This segment is too short to measure.',
        );
        go(false);
        if (to === 1) finish(true);
      } else id = requestAnimationFrame(frame);
    };
    const hide = () => {
      if (document.hidden) go(false);
    };
    document.addEventListener('visibilitychange', hide);
    id = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener('visibilitychange', hide);
    };
  }, [play, s, slow]);
  const button = play ? 'Pause' : reached ? 'Run again' : t > 0 ? 'Go on' : f.targets ? 'Nudge' : 'Run';
  const [tilt, tip] = useState(false),
    [ready, rendered] = useState(false),
    [flat, flatten] = useState(false);
  const [shadows, shade] = useState(true);
  const fail = useCallback(() => {
    tip(false);
    rendered(false);
    flatten(true);
  }, []);
  const caption = !phase ? s.instruction : t < s.stops[0] - 1e-7 ? s.instruction : s.captions[phase - 1];
  useEffect(() => {
    savePose(s.id, f.cursor, choice, t, Math.max(0, pick));
  }, [choice, f.cursor, s.id, t, pick]);
  const pinMissing = !!f.targets && pick < 0;
  return (
    <section className="bench panel" aria-label={s.title} data-testid="plant-station" data-station={s.id}>
      <header className="bench-heading">
        <p className="eyebrow">
          Strobe bench · 2.{s.id.slice(-1)} · {s.title} · Draft · Optional, about 2 minutes
        </p>
        <Question s={s} />
      </header>
      <div className="bench-guess bench-prediction" aria-label="Optional prediction" role="group">
        {s.guess.map((g, i) => (
          <button key={g} aria-pressed={guess === i} onClick={() => answer(guess === i ? -1 : i)}>
            {g}
          </button>
        ))}
      </div>
      <div>
        <div className="bench-label">
          <strong>{play ? (slow ? 'Quarter replay · ' : '') + s.running : s.badge}</strong>
          <span>{ready ? (tilt ? 'Tilt · viewing only' : 'Front · 3D') : 'Front · 2D'}</span>
        </div>
        <div className="bench-stage" data-mode={ready ? '3d' : '2d'} data-testid="bench-stage">
          {!flat && (
            <MetalLayer
              key={String(shadows)}
              s={s}
              f={f}
              tilt={tilt}
              shadows={shadows}
              ready={rendered}
              fail={fail}
            />
          )}
          <Plate
            s={s}
            f={f}
            t={t}
            traces={traces}
            recall={recall}
            phase={phase}
            names={labels || t === 0}
            paint={!ready}
            tilt={tilt && ready}
            show={show}
            hint={hint > 0}
            pick={pick}
            change={move}
            place={(n) => {
              place(n);
              move(0);
            }}
          />
        </div>
        <div
          className="bench-controls"
          data-testid="bench-controls"
          onKeyDown={(e) => {
            if (!pinMissing && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
              e.preventDefault();
              move(t + (e.key === 'ArrowRight' ? step : -step));
            }
          }}
        >
          <button data-testid="bench-run" disabled={pinMissing} onClick={run}>
            {button}
          </button>
          <button aria-label="Step back" disabled={pinMissing} onClick={() => move(t - step)}>
            −
          </button>
          <button aria-label="Step forward" disabled={pinMissing} onClick={() => move(t + step)}>
            +
          </button>
          <button onClick={reset}>Reset</button>
          <button aria-expanded={more} onClick={() => toggle(!more)}>
            More
          </button>
        </div>
      </div>
      {f.targets && (
        <div className="bench-guess bench-pins" role="group" aria-label="Choose one test pin">
          <span>Test pin</span>
          {f.targets.map(([name], i) => (
            <button
              key={name}
              aria-pressed={i === pick}
              onClick={() => {
                place(i);
                move(0);
              }}
            >
              {name}
            </button>
          ))}
        </div>
      )}
      <div className="bench-progress">
        {['Guess (unmarked)', 'Try', 'Look', 'Remember'].map((a, i) => (
          <span
            key={a}
            aria-current={i === (reached ? 3 : phase ? 2 : guess >= 0 ? 1 : 0) ? 'step' : undefined}
          >
            {a}
          </span>
        ))}
      </div>
      <div role="status" className="bench-caption">
        {phase > 0 && (
          <span aria-hidden="true" className="bench-symbol">
            {s.id === 'K04'
              ? phase === 1
                ? '➜'
                : '╳'
              : s.id === 'K03'
                ? '• • •'
                : s.id === 'K05'
                  ? '➜'
                  : phase === 1
                    ? '• • •'
                    : phase === 2 || s.id === 'K07'
                      ? '➜'
                      : '⚑'}
          </span>
        )}{' '}
        {caption} {phase === 1 && traces.length > 0 && <button onClick={() => demo(!dots)}>Show me</button>}
        {!t && hint >= 0 && <button onClick={() => help(Math.min(2, hint + 1))}>Hint</button>}
        {!t && hint > 0 && (
          <p>
            {hint === 1
              ? 'Find the ring on the highlighted handle.'
              : pinMissing
                ? 'Choose a test pin position below the stage.'
                : 'Press Run or Step forward. Watch what changes at each pause.'}
          </p>
        )}
      </div>
      {dots && <ReadDots />}
      {tilt && ready && <button onClick={() => tip(false)}>Return to front for measurements</button>}
      {more && (
        <section className="bench-extra">
          <h3>Inspect the rig</h3>
          <div className="actions">
            <button onClick={() => label(!labels)} aria-pressed={labels}>
              Names
            </button>
            <button aria-pressed={dots} onClick={() => demo(!dots)}>
              How to read the dots
            </button>
            {s.tilt !== false && ready && (
              <button onClick={() => tip(!tilt)} aria-pressed={tilt}>
                {tilt ? 'Front view' : 'Tilt view'}
              </button>
            )}
            <button
              onClick={() => {
                go(false);
                report('');
                rendered(false);
                shade(!shadows);
              }}
              aria-pressed={shadows}
            >
              Contact shadows
            </button>
            <button
              onClick={() => {
                if (!flat) rendered(false);
                flatten(!flat);
                tip(false);
              }}
              aria-pressed={flat}
            >
              Use flat drawing
            </button>
          </div>
          <p>{f.read}</p>
          <details>
            <summary>Display and timing</summary>
            <p>
              Lengths use the front plane. Part thickness and colour are illustrative. The model ignores
              clearance and friction.
            </p>
            <p>{timing || 'Press Run to time a segment on this device.'}</p>
            <p>
              Compare the same segment with contact shadows on and off. Frame intervals are measured while the
              animation runs.
            </p>
          </details>
          <p>
            {s.id === 'K04'
              ? 'Use the steps to compare the original and moved positions.'
              : 'Choose the position with the handle. The declared speed stays fixed.'}
          </p>
          <details>
            <summary>{s.term[0]}</summary>
            <p>{s.term[1]}</p>
          </details>
          <Glossary />
          <p>
            {s.machine[1]}{' '}
            <Link to={'/lab/' + s.machine[0] + '/experiment?sub=plant'}>See the related machine</Link>
          </p>
          <label>
            My observation
            <textarea
              value={observation}
              maxLength={800}
              onChange={(e) => {
                write(e.target.value);
                notes.set(s.id, e.target.value);
              }}
            />
          </label>
          <div className="actions">
            {['csv', 'json'].map((fmt) => (
              <button key={fmt} onClick={() => save(s, choice, observation, fmt)}>
                Download {fmt.toUpperCase()}
              </button>
            ))}
          </div>
        </section>
      )}
      {phase > 0 && !tilt && show && s.id === 'K05' && phase > 1 && (
        <p>
          Blue arrows show the velocities either side of the stop. The short joining arrow shows the change.
        </p>
      )}
      {f.bars && show && !tilt && (
        <div data-mark="bars">
          {f.bars.map(([name, v, max, units]) => (
            <div key={name} className="bench-meter">
              <span>{name}</span>
              <div>
                <i style={{ width: (100 * v) / max + '%' }} />
                {s.id === 'K02' && <b style={{ left: 400 / max + '%' }} />}
              </div>
              <span>{t ? Number(v.toPrecision(3)) + ' ' + units : '—'}</span>
            </div>
          ))}
        </div>
      )}
      {t > 0 && (
        <div>
          <p>{f.read}</p>
          {show && !tilt && f.best && (
            <p>
              {reached ? 'Peak' : 'Best so far'} · {f.best}
            </p>
          )}
          <button onClick={() => display(!show)}>{show ? 'Clear marks' : 'Show marks'}</button>
          {show &&
            !tilt &&
            ((phase === 3 && (traces.length > 0 || (s.id === 'K04' && !!f.flags?.length))) ||
              (phase === 2 && !!f.bars)) && (
              <button aria-pressed={recall} onClick={() => emphasise(!recall)}>
                {recall ? 'Show latest marks' : 'Review earlier marks'}
              </button>
            )}
        </div>
      )}
      {(done || choice > 0) && (
        <div className="bench-extra">
          <label>
            Review the motion
            <input
              type="range"
              min={0}
              max={1000}
              step={1}
              value={Math.round(t * 1000)}
              onChange={(e) => move(Number(e.target.value) / 1000)}
            />
          </label>
          <button
            onClick={() => {
              pace(true);
              move(0);
              if (!reduced()) go(true);
              else move(s.stops[0]);
            }}
          >
            Replay at quarter speed
          </button>
          {s.id === 'K05' && <strong>Saved reversal</strong>}
          <p role="status" data-testid="outcome">
            {s.outcome}
          </p>
          {f.targets && (
            <p>
              {pick === 0
                ? 'Your pin agrees at the instant of contact.'
                : 'Compare your arc with the traces. Try the contact point.'}
            </p>
          )}
          <details>
            <summary>Why?</summary>
            {derivations[s.id]
              ?.filter((_, i) => !(s.id === 'K04' && !f.targets && i === 1))
              .map((line) => (
                <p key={line}>{line}</p>
              ))}
            {s.why.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </details>
          <h3>Change one thing</h3>
          <div className="kin-choices">
            {['Original', ...s.cards].map((card, i) => (
              <button
                key={card}
                onClick={() => {
                  if (choice !== i) {
                    answer(-1);
                    select(i);
                  }
                }}
                aria-pressed={i === choice}
              >
                {card}
              </button>
            ))}
          </div>
          <p>{s.cases[choice]}</p>
          {s.id === 'K03' && choice === 2 && (
            <button onClick={() => move(t < 0.5 ? (1 + s.stops[1]) / 2 : s.stops[0])}>Switch strokes</button>
          )}
          <h3>What did you learn?</h3>
          <p role="status">{s.learned}</p>
          <div className="actions">
            <Link
              to={'/lab/' + s.id + '/experiment'}
              onClick={() => savePose(s.id, f.cursor, choice, t, Math.max(0, pick))}
            >
              Continue to Experiment
            </Link>
            <Link className="primary-link" to={next ? '/lab/' + next + '/experiment?sub=plant' : '/chapter/K'}>
              {next ? 'Next bench · 2.' + next.slice(-1) : 'Finish the walk'}
            </Link>
          </div>
        </div>
      )}
      <Link to="/chapter/K">Kinematics chapter map</Link>
    </section>
  );
}
