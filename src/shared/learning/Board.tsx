import { useState, useRef, type PointerEvent } from 'react';
import type { Problem } from './types';
import type { V } from '../plant/bench/spec';
import { norm, polar, rad, O } from '../plant/bench/spec';
import { limits, vertices, direction, gradeVector, relative } from './drawing';
import '../../shared/kinematics/reading.css';
import './drawing.css';

type History = { points: V[]; at: number; rejected?: boolean };
const drafts = new Map<string, History>();
export function resetDrawings() {
  drafts.clear();
}
/** The address parameter for one of a topic's own problems, by its short id. `case` is never read here: it carries only the full share-case form (master U1). */
const PROBLEM_PARAM = 'problem';
const fmt = (x: number) => Number(x.toPrecision(5)).toString();
type BoardProps = { p: Problem; onChange?: () => void };
export function constructionState(p: Problem) {
  if (!p.diagram) return 'none';
  const history = drafts.get(p.id);
  if (history?.rejected) return 'retry';
  if (history?.at === p.diagram.steps.length) return 'complete';
  return history?.at ? 'started' : 'empty';
}
export function Board({ p, onChange }: BoardProps) {
  const d = p.diagram!;
  const [h, set] = useState<History>(() => drafts.get(p.id) ?? { points: [], at: 0 });
  const [percent, setPercent] = useState('');
  const [length, size] = useState(''),
    [angle, rotate] = useState(''),
    [hint, more] = useState(0);
  const [result, say] = useState(''),
    drag = useRef<number | null>(null);
  const { radius, longest } = limits(d),
    k = 146 / radius,
    idx = h.at,
    step = d.steps[idx];
  const drawn = vertices(d, h.points.slice(0, idx)),
    start: V = step?.origin ? O : (drawn.at(-1)?.end ?? O);
  const measure = norm(start);
  const guide = (value: V) => {
    size(fmt(norm(value)));
    rotate(fmt(direction(value)));
    say('');
  };
  const preview =
    length.trim() !== '' &&
    angle.trim() !== '' &&
    Number.isFinite(+length) &&
    Number.isFinite(+angle) &&
    +length >= 0 &&
    +length <= 2 * radius
      ? polar(+length, +angle * rad)
      : undefined;
  const place = (u: number, text = fmt(100 * u)) => {
    if (!d.segment) return;
    setPercent(text);
    const [a, b] = d.segment;
    guide([a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])]);
  };
  const pointer = (e: PointerEvent<SVGSVGElement>) => {
    const m = e.currentTarget.getScreenCTM();
    if (!m || drag.current !== e.pointerId || !step) return;
    const local = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const q: V = [(local.x - 180) / k, (180 - local.y) / k];
    if (d.segment) {
      const [a, b] = d.segment;
      const [dx, dy] = relative(b, a);
      place(Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy))));
    } else guide(relative(q, start));
  };
  const update = (points: V[], at: number) => {
    const next = { points, at };
    set(next);
    drafts.set(p.id, next);
    onChange?.();
    size('');
    setPercent('');
    rotate('');
    more(0);
    say('');
  };
  const check = () => {
    if (!preview || !step) return;
    const g = gradeVector(preview, step.value, longest);
    if (!g.pass) {
      // A different, rejected attempt must not be recoverable as an unchecked redo.
      const rejected = { points: h.points.slice(0, idx), at: idx, rejected: true };
      set(rejected);
      drafts.set(p.id, rejected);
      onChange?.();
      say(
        'Check this arrow. Length difference ' +
          fmt(g.length) +
          ' ' +
          d.unit +
          ' · direction difference ' +
          fmt(g.angle) +
          '°.',
      );
      return;
    }
    update([...h.points.slice(0, idx), preview], idx + 1);
    say(
      idx + 1 === d.steps.length
        ? 'Diagram checked. Read the final point from the pole.'
        : 'This step fits. Add the next arrow.',
    );
  };
  const draw = (from: V, v: V, color: string, faint = false) => {
    const x = 180 + k * from[0],
      y = 180 - k * from[1],
      l = norm(v) * k;
    return (
      <g
        opacity={faint ? 0.45 : 1}
        transform={'translate(' + x + ' ' + y + ') rotate(' + -direction(v) + ')'}
        fill={color}
        stroke={color}
      >
        {l < 1 ? (
          <circle r="5" fill="none" strokeWidth={2} />
        ) : (
          <>
            <line x2={l} strokeWidth="3" strokeDasharray={faint ? '6 3' : undefined} />
            <path d={'M' + l + ' 0 l-8 -4v8z'} />
          </>
        )}
      </g>
    );
  };
  return (
    <div className="kin-draw" data-testid="construction">
      <p>
        Start at the centre. Measure angles anticlockwise from the right. Each square is {fmt(radius / 5)}{' '}
        {d.unit}.
      </p>
      {d.segment && (
        <p>
          Given triangle oab. The coordinates in m/s are{' '}
          {d.segment.map(([x, y], i) => 'ab'[i] + ' (' + fmt(x) + ', ' + fmt(y) + ')').join(' and ')}. Tap ab or
          type the position of m.
        </p>
      )}
      <div className="kin-work">
        <svg
          viewBox="0 0 360 360"
          role="img"
          aria-label={
            'Drawing in ' +
            d.unit +
            '. ' +
            drawn
              .map(
                (x, i) =>
                  d.steps[i]!.name + ' ' + fmt(norm(x.value)) + ' at ' + fmt(direction(x.value)) + ' degrees',
              )
              .join('. ')
          }
          onPointerDown={(e) => {
            drag.current = e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
            pointer(e);
          }}
          onPointerMove={pointer}
          onPointerUp={(e) => {
            pointer(e);
            drag.current = null;
          }}
          onLostPointerCapture={() => {
            drag.current = null;
          }}
          onPointerCancel={() => {
            drag.current = null;
          }}
        >
          {Array.from({ length: 11 }, (_, i) => {
            const x = 180 + ((i - 5) * 146) / 5;
            return (
              <path
                key={i}
                d={'M34 ' + x + 'h292 M' + x + ' 34v292'}
                stroke="currentColor"
                opacity={i === 5 ? 0.75 : 0.19}
              />
            );
          })}
          <text x="332" y="176" fill="currentColor">
            x
          </text>
          <text x="188" y="25" fill="currentColor">
            y
          </text>
          {d.segment && (
            <>
              <polygon
                points={[[0, 0], ...d.segment]
                  .map(([x, y]) => [180 + k * x!, 180 - k * y!].join(','))
                  .join(' ')}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              />
              {([O, ...d.segment] as V[]).map(([x, y], i) => (
                <text key={i} x={187 + k * x} y={i === 0 ? 201 : 171 - k * y} fill="currentColor" fontSize="21">
                  {'oab'[i]}
                </text>
              ))}
            </>
          )}
          {drawn.map((a, i) => (
            <g key={i}>{draw(a.start, a.value, 'var(--accent)')}</g>
          ))}
          {step && hint === 3 && draw(start, step.value, 'var(--text)', true)}
          {preview && draw(start, preview, 'var(--accent)')}
          {d.segment && (preview || idx > 0) && (
            <text
              x={188 + k * (preview ?? start)[0]}
              y={199 - k * (preview ?? start)[1]}
              fill="currentColor"
              fontSize={21}
            >
              m
            </text>
          )}
          {hint >= 2 && step && (
            <circle
              cx={180 + k * start[0]}
              cy={180 - k * start[1]}
              r="12"
              stroke="var(--accent)"
              fill="none"
              strokeWidth="3"
            />
          )}
          <circle cx={180 + k * start[0]} cy={180 - k * start[1]} r="5" fill="var(--text)" />
        </svg>
        <div>
          {step ? (
            <>
              <strong>
                {idx + 1} / {d.steps.length} ·{' '}
                <span className={hint >= 2 ? 'kin-focus' : undefined}>{step.name}</span>
              </strong>
              <p>
                {step.origin ? 'Begin again at the pole. ' : ''}Drag the tip or enter both values. For a zero
                arrow use zero in both fields.
              </p>
              {d.segment && (
                <label>
                  Mark m along ab, measured from a (%)
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="any"
                    value={percent}
                    onChange={(e) => {
                      const value = e.currentTarget.valueAsNumber;
                      if (value >= 0 && value <= 100) place(value / 100, e.target.value);
                      else {
                        setPercent(e.target.value);
                        size('');
                        rotate('');
                        say('');
                      }
                    }}
                  />
                </label>
              )}
              <label>
                <span className={hint >= 2 ? 'kin-focus' : undefined}>Length ({d.unit})</span>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={length}
                  onChange={(e) => {
                    size(e.target.value);
                    setPercent('');
                    say('');
                  }}
                />
              </label>
              <label>
                <span className={hint >= 2 ? 'kin-focus' : undefined}>Direction (degrees)</span>
                <input
                  type="number"
                  step="any"
                  value={angle}
                  onChange={(e) => {
                    rotate(e.target.value);
                    setPercent('');
                    say('');
                  }}
                />
              </label>
              <button disabled={!preview} onClick={check}>
                Check vector
              </button>
              {p.kind !== 'item' && (
                <>
                  <button onClick={() => more((hint % 3) + 1)}>Drawing hint</button>
                  {hint > 0 && (
                    <p>
                      {step.hint}{' '}
                      {hint > 1
                        ? 'Use the highlighted controls for ' +
                          step.name +
                          '. Start at the ring. ' +
                          (step.origin
                            ? 'Return to the pole.'
                            : idx
                              ? 'Continue from the previous tip.'
                              : 'Begin at the pole.')
                        : ''}
                    </p>
                  )}
                </>
              )}
            </>
          ) : (
            <p>
              All {idx} steps fit. Distance from the pole is {fmt(measure)} {d.unit}.
            </p>
          )}
          <div>
            <button disabled={!idx} onClick={() => update(h.points, idx - 1)}>
              Undo
            </button>
            <button disabled={idx >= h.points.length} onClick={() => update(h.points, idx + 1)}>
              Redo
            </button>
            <button onClick={() => update([], 0)}>Start again</button>
          </div>
          <p role="status">{result}</p>
        </div>
      </div>
    </div>
  );
}
export function Drawing({ p, onChange }: BoardProps) {
  const [open, toggle] = useState(false);
  if (!p.diagram) return null;
  return (
    <div className="kin-draw">
      <button type="button" aria-expanded={open} onClick={() => toggle(!open)}>
        {open ? 'Close drawing' : 'Draw this case'}
      </button>
      {open && <Board p={p} {...(onChange ? { onChange } : {})} />}
      {p.kind !== 'item' && (
        <a href={'#/lab/' + p.id.slice(0, 3) + '/experiment?' + PROBLEM_PARAM + '=' + p.id}>Open this case in Experiment</a>
      )}
    </div>
  );
}
export function CaseLab({
  cases,
  children,
  motion,
}: {
  motion?: (id: string) => React.ReactNode;
  cases: readonly Problem[];
  children: React.ReactNode;
}) {
  const id = new URLSearchParams(window.location.hash.split('?')[1]).get(PROBLEM_PARAM),
    p = cases.find((q) => q.id === id);
  return p?.diagram ? (
    <section className="panel">
      <h2>Construct this case</h2>
      <p>{p.prompt}</p>
      {p.given?.map((g) => (
        <p key={g}>{g}</p>
      ))}
      {motion?.(p.id)}
      <Board key={p.id} p={p} />
      <p>
        The board uses the givens above. The standard experiment uses its own dimensions, angle and speed. A
        separate bench position may also be shown.
      </p>
      <div className="kin-draw">
        <a href={'#/lab/' + p.id.slice(0, 3) + '/solve'}>Return to solved problems</a>
        <a href={'#/lab/' + p.id.slice(0, 3) + '/experiment'}>Open the standard rig with its own preset</a>
      </div>
    </section>
  ) : (
    children
  );
}
