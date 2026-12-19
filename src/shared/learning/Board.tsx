import { useState, useRef, type PointerEvent } from 'react';
import type { Problem } from './types';
import type { V } from '../plant/bench/spec';
import { norm, polar, rad, O } from '../plant/bench/spec';
import { limits, vertices, direction, gradeVector, relative } from './drawing';
import '../../shared/kinematics/reading.css';
import './drawing.css';

type History = { points: V[]; at: number };
const drafts = new Map<string, History>();
export function resetDrawings() {
  drafts.clear();
}
const fmt = (x: number) => Number(x.toPrecision(5)).toString();
export function Board({ p }: { p: Problem }) {
  const d = p.diagram!;
  const [h, set] = useState<History>(() => drafts.get(p.id) ?? { points: [], at: 0 });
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
  const pointer = (e: PointerEvent<SVGSVGElement>) => {
    const m = e.currentTarget.getScreenCTM();
    if (!m || drag.current !== e.pointerId || !step) return;
    const local = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const q: V = [(local.x - 180) / k, (180 - local.y) / k];
    guide(relative(q, start));
  };
  const update = (points: V[], at: number) => {
    const next = { points, at };
    set(next);
    drafts.set(p.id, next);
    size('');
    rotate('');
    more(0);
    say('');
  };
  const check = () => {
    if (!preview || !step) return;
    const g = gradeVector(preview, step.value, longest);
    if (!g.pass) {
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
        Start at the centre. Measure angles anticlockwise from the right. Each square is {fmt(radius / 5)} {d.unit}
        .
      </p>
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
          {drawn.map((a, i) => (
            <g key={i}>{draw(a.start, a.value, 'var(--accent)')}</g>
          ))}
          {step && hint === 3 && draw(start, step.value, 'var(--text)', true)}
          {preview && draw(start, preview, 'var(--success)')}
          <circle cx={180 + k * start[0]} cy={180 - k * start[1]} r="5" fill="var(--text)" />
        </svg>
        <div>
          {step ? (
            <>
              <strong>
                {idx + 1} / {d.steps.length} · {step.name}
              </strong>
              <p>
                {step.origin ? 'Begin again at the pole. ' : ''}Drag the tip or enter both values. For a zero arrow
                use zero in both fields.
              </p>
              <label>
                Length ({d.unit})
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={length}
                  onChange={(e) => {
                    size(e.target.value);
                    say('');
                  }}
                />
              </label>
              <label>
                Direction (degrees)
                <input
                  type="number"
                  step="any"
                  value={angle}
                  onChange={(e) => {
                    rotate(e.target.value);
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
                        ? 'Follow the grid from the black dot. The dotted arrow appears on the third hint.'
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
export function Drawing({ p }: { p: Problem }) {
  const [open, toggle] = useState(false);
  if (!p.diagram) return null;
  return (
    <div className="kin-draw">
      <button type="button" aria-expanded={open} onClick={() => toggle(!open)}>
        {open ? 'Close drawing' : 'Draw this case'}
      </button>
      {open && <Board p={p} />}
      {p.kind !== 'item' && (
        <a href={'#/lab/' + p.id.slice(0, 3) + '/experiment?case=' + p.id}>Open this case in Experiment</a>
      )}
    </div>
  );
}
export function CaseLab({ cases, children }: { cases: readonly Problem[]; children: React.ReactNode }) {
  const id = new URLSearchParams(window.location.hash.split('?')[1]).get('case'),
    p = cases.find((q) => q.id === id);
  return p?.diagram ? (
    <section className="panel">
      <h2>Construct this case</h2>
      <p>{p.prompt}</p>
      {p.given?.map((g) => (
        <p key={g}>{g}</p>
      ))}
      <Board key={p.id} p={p} />
      <div className="kin-draw">
        <a href={'#/lab/' + p.id.slice(0, 3) + '/solve'}>Return to solved problems</a>
        <a href={'#/lab/' + p.id.slice(0, 3) + '/experiment'}>Open the moving rig</a>
      </div>
    </section>
  ) : (
    children
  );
}
