import { useId, useRef, useState, useLayoutEffect, type PointerEvent } from 'react';
import type { Frame, Part, Spec, V, Arrow, Path } from './spec';
import { norm, mid, rad, wrap, speed, acc } from './spec';

export const project = (s: Spec, p: V): [number, number] => [
  320 + ((p[0] - s.centre[0]) * 640) / s.width,
  180 - ((p[1] - s.centre[1]) * 640) / s.width,
];
export const direction = (p: Part) => Math.atan2(p.q[1] - p.p[1], p.q[0] - p.p[0]);
function Metal({ p, s, id }: { p: Part; s: Spec; id: string }) {
  const [x, y] = project(s, p.p),
    k = 640 / s.width,
    w = k * p.width,
    h = w / 2,
    len = Math.hypot(p.q[0] - p.p[0], p.q[1] - p.p[1]) * k;
  const steel = 'url(#' + id + 'steel)',
    gold = 'url(#' + id + 'gold)';
  return (
    <g
      transform={'translate(' + x + ' ' + y + ') rotate(' + -direction(p) / rad + ')'}
      stroke="#182939"
      strokeWidth={1.3}
    >
      {p.kind === 'pin' ? (
        <>
          <circle r={h} fill={gold} />
          <circle r={h * 0.67} fill={steel} />
          <circle r={h * 0.25} fill="#1a3042" />
        </>
      ) : p.kind === 'rail' ? (
        <>
          <rect y={-h} width={len} height={w} fill={steel} rx="3" />
          <rect y={-h * 0.72} width={len} height={h * 1.44} fill="#22374a" />
        </>
      ) : p.kind === 'wheel' ? (
        <>
          <circle r={h * 0.94} stroke="#a5bdc5" strokeWidth={h * 0.12} fill="none" />
          {Array.from({ length: 8 }, (_, i) => (
            <rect
              key={i}
              width={h * 0.9}
              height={h * 0.095}
              y={-h * 0.047}
              transform={'rotate(' + i * 45 + ')'}
              fill={steel}
            />
          ))}
        </>
      ) : p.kind === 'block' ? (
        <rect x={-h * 0.68} y={-h * 0.5} width={w * 0.68} height={h} fill={gold} rx={3} />
      ) : (
        <>
          <rect x={-h} y={-h} width={len + w} height={w} rx={h} fill={steel} />
          {p.cut ? (
            <rect
              x={p.cut[0] * k}
              y={-h * 0.63}
              width={(p.cut[1] - p.cut[0]) * k}
              height={h * 1.26}
              rx={h * 0.62}
              fill="#112738"
            />
          ) : (
            <path
              d={'M ' + h + ' 0 H ' + (len - h)}
              stroke="#476175"
              strokeWidth={h * 0.52}
              strokeLinecap="round"
            />
          )}
        </>
      )}
    </g>
  );
}
function Vector({ v, s, scale }: { v: Arrow; s: Spec; scale: number }) {
  const [x, y] = project(s, v.at),
    length = norm(v.value),
    size = (108 * length) / v.max;
  const velocity = v.kind === 'v' || v.kind === 'Δv';
  const reading = velocity ? (length < 0.005 && length > 0 ? '<0.005 m/s' : speed(length)) : acc(length);
  const caption = { v: 'v', a: 'a', n: 'aₙ', c: 'a_c', Δv: 'Δv' }[v.kind];
  const head = Math.min(1, size / 22);
  const col = v.kind === 'v' ? '#66caff' : v.kind === 'c' ? '#ffa3de' : v.kind === 'n' ? '#65e2ba' : '#ff956b';
  return (
    <g transform={'translate(' + x + ' ' + y + ')'} data-arrow-kind={v.kind}>
      {length < 1e-10 ? (
        <>
          <circle r={15} fill="none" stroke={col} strokeWidth="4" />
          <text x="19" y="6">
            0
          </text>
        </>
      ) : size * scale < 8 ? (
        <g data-small-vector={v.kind} aria-label={caption + ' ' + reading}>
          <circle r="5" fill={col} />
          <g
            transform={
              'translate(' + (x > 320 ? -1 : 1) * Math.min(156, 72 / scale) + ' ' + (y > 180 ? -44 : 44) + ')'
            }
          >
            <rect
              x={-66 / scale}
              y={-13 / scale}
              width={132 / scale}
              height={26 / scale}
              rx={5 / scale}
              fill="#102533"
              stroke={col}
              strokeWidth={1.5 / scale}
            />
            <text y={5 / scale} style={{ fontSize: 16 / scale }}>
              {caption} {reading}
            </text>
          </g>
        </g>
      ) : (
        <g
          transform={'rotate(' + -Math.atan2(v.value[1], v.value[0]) / rad + ')'}
          stroke={col}
          strokeWidth="4"
          fill="none"
        >
          <path d={'M0 0 H' + size} strokeDasharray={v.kind === 'n' ? '9 5' : undefined} />
          <g transform={'translate(' + size + ' 0) scale(' + head + ')'} strokeWidth={Math.min(6, 4 / head)}>
            <path d="M-10 -7L0 0L-10 7" />
            {v.kind !== 'v' && v.kind !== 'Δv' && <path d="M-20 -7L-10 0L-20 7" />}
          </g>
          {v.kind === 'c' && (
            <>
              <circle r={14} />
              <path d="M0 19h18V0" strokeWidth="2" />
            </>
          )}
        </g>
      )}
    </g>
  );
}
function Line({ s, line }: { s: Spec; line: Path }) {
  const pts = line.pts.map((p) => project(s, p));
  if (['dash', 'line', 'chalk'].includes(line.style ?? ''))
    return (
      <polyline
        points={pts.join(' ')}
        stroke={line.style === 'dash' ? '#ffe090' : '#c6e6f3'}
        strokeDasharray={line.style === 'dash' ? '7 5' : undefined}
        fill="none"
        strokeWidth="2.5"
      />
    );
  return (
    <>
      {pts.map(([x, y], i) =>
        line.style === 'ticks' ? (
          <path key={i} d={'M' + x + ' ' + (y - 6) + 'v12'} stroke="#f5d480" strokeWidth="3" />
        ) : (
          <circle
            key={i}
            cx={x}
            cy={y}
            r="4.7"
            fill={line.style === 'hollow' ? '#102235' : '#e5f6ff'}
            stroke={line.style === 'hollow' ? '#fff' : '#24445a'}
            strokeWidth="1.6"
          />
        ),
      )}
    </>
  );
}
/**
 * One arrow scale: a bar as long as an arrow of `max`, with its value under it. `x` is the left end of the bar, `y` the text baseline.
 * The value starts under the left end of the bar. With `end` it finishes under the right end instead: a scale that stands near the right edge
 * of the plate then cannot run off it, however wide the reader's system font is (seen with the fonts of a Linux machine at 320 px, 30 December 2026).
 */
function ArrowScale({ x, y, max, unit, stroke, end = false }: { x: number; y: number; max: number; unit: string; stroke: string; end?: boolean }) {
  return (
    <g data-arrow-scale={unit}>
      <path d={'M' + x + ' 4v12m0 -6h108m0 -6v12'} stroke={stroke} strokeWidth="2" fill="none" />
      <text x={end ? x + 108 : x} y={y} style={{ textAnchor: end ? 'end' : 'start' }}>
        {Number(max.toPrecision(3))} {unit}
      </text>
    </g>
  );
}
export type PlateProps = {
  quiz?: boolean;
  recall?: boolean;
  s: Spec;
  f: Frame;
  traces?: V[][];
  t?: number;
  phase?: number;
  names?: boolean;
  paint?: boolean;
  tilt?: boolean;
  show?: boolean;
  hint?: boolean;
  pick?: number;
  change?: (t: number) => void;
  place?: (i: number) => void;
};
export function Plate({
  s,
  f,
  recall = false,
  quiz = false,
  traces = [],
  t = 0,
  phase = 0,
  names = false,
  paint = true,
  tilt = false,
  show = true,
  hint = false,
  pick = -1,
  change,
  place,
}: PlateProps) {
  const stage = useRef<SVGSVGElement>(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const svg = stage.current;
    if (!svg || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const m = svg.getScreenCTM();
      const ratio = m && Math.hypot(m.a, m.b);
      if (ratio && ratio > 0) setScale(ratio);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(svg);
    measure();
    return () => observer.disconnect();
  }, []);
  const id = useId().replace(/[^a-zA-Z0-9]/g, ''),
    drag = useRef<number | null>(null),
    k = 640 / s.width;
  const P = (p: V) => project(s, p),
    pin = f.targets ? (pick < 0 ? [103, 228] : P(f.targets[pick]![1])) : P(f.handle);
  const path = (e: PointerEvent<SVGCircleElement>) => {
    if (drag.current !== e.pointerId) return;
    const m = e.currentTarget.ownerSVGElement?.getScreenCTM();
    if (!m) return;
    const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    if (f.targets) {
      const ds = f.targets.map(([, p]) => Math.hypot(P(p)[0] - x, P(p)[1] - y));
      place?.(ds.indexOf(Math.min(...ds)));
      return;
    }
    const origin = P(f.pivot);
    if (s.id === 'K07' && !s.span) {
      change?.(Math.max(0, Math.min(1, ((x - origin[0]) / k - 50) / 250)));
      return;
    }
    const a = Math.atan2(origin[1] - y, x - origin[0]) / rad;
    const diff = wrap((a - s.start) * Math.sign(s.span));
    let u = diff / Math.abs(s.span);
    if (Math.abs(s.span) === 360) {
      if (t > 0.8 && u < 0.2) u = 1;
      else if (t < 0.2 && u > 0.8) u = 0;
    }
    if (u > 1) u = 360 - diff < diff - Math.abs(s.span) ? 0 : 1;
    change?.(u);
  };

  const dots = phase >= (s.id === 'K05' ? 2 : 1) && show && !tilt;
  const arrows = phase >= (['K04', 'K05'].includes(s.id) ? 1 : 2) && show && !tilt;
  const fadeDots = phase === 3 || (phase === 2 && !!f.bars);
  const fadeArrows = phase === 3 && (!!f.bars || (s.id === 'K04' && !!f.flags?.length));
  const velocityArrow = f.arrows?.find((v) => v.kind === 'v');
  const older = (faded: boolean) => (faded !== recall ? 0.4 : 1);
  const late = phase === 3 && show && !tilt,
    namesList = f.parts.filter((p) => p.name && p.kind !== 'pin' && p.kind !== 'rail');
  const ticks = Math.max(1, Math.floor((0.91 * s.width) / 10));
  const [hx, hy] = pin;
  // The strip along the top edge of every plate is kept for the arrow scales. The names of the parts start below it.
  // A line of text reaches about 1.1 font sizes above its baseline and 0.3 below; the font grows in drawing units as the plate shrinks.
  const font = Math.max(17, 16 / scale),
    scaleLine = 20 + 0.73 * font,
    firstName = scaleLine + 1.4 * font + 9;
  // Keep leaders on their own side of the assembly, including the five-part quick return.
  const tags = namesList
    .map((p) => ({ p, v: P(p.kind === 'block' ? p.p : p.kind === 'wheel' ? p.p : mid(p.p, p.q)) }))
    .sort((a, b) => a.v[0] - b.v[0]);
  const leftCount = Math.ceil(tags.length / 2);
  const labelGroup = (rows: typeof tags, side: number) =>
    rows
      .sort((a, b) => a.v[1] - b.v[1])
      .map(({ p, v }, i) => {
        const x = side,
          top = Math.max(rows.length === 1 ? 100 : 76, firstName),
          y = rows.length === 1 ? top : top + ((277 - top) * i) / (rows.length - 1);
        return (
          <g key={p.name + v[0]}>
            <path d={'M' + v.join(' ') + ' L' + x + ' ' + y} stroke="#b6d1df" strokeWidth="1.75" />
            <circle cx={v[0]} cy={v[1]} r="3" fill="#eef8f9" stroke="#162533" />
            <text x={x} y={y - 7}>
              {p.name}
            </text>
          </g>
        );
      });
  return (
    <svg
      ref={stage}
      style={{ fontSize: font }}
      className="bench-plate"
      viewBox="0 0 640 360"
      role="img"
      aria-label={s.title + '. ' + (phase ? f.read : s.instruction)}
    >
      <defs>
        {['steel', 'gold'].map((v, i) => (
          <linearGradient key={v} id={id + v} x2="0" y2="1">
            {(i
              ? ['#e0a355', '#ffedb1', '#be8034', '#70421a']
              : ['#f7faff', '#a9c0ce', '#658293', '#c1d4df']
            ).map((c, j) => (
              <stop key={j} offset={j / 3} stopColor={c} />
            ))}
          </linearGradient>
        ))}
      </defs>
      {!tilt && (
        <>
          {paint && (
            <g style={{ filter: 'drop-shadow(2px 5px 3px rgb(0 0 0 / .48))' }}>
              {[...f.parts]
                .sort((a, b) => a.plane - b.plane)
                .map((p, i) => (
                  <Metal key={i} s={s} id={id} p={p} />
                ))}
            </g>
          )}
          <g opacity=".8">
            {f.guides?.map((line, i) => (
              <Line key={i} s={s} line={line} />
            ))}
            <path d="M24 332H616" stroke="#bfd7de" />
            {Array.from({ length: ticks + 1 }, (_, j) => (
              <path stroke="#bfd7de" key={j} d={'M' + (24 + 10 * j * k) + ' 332v' + (j % 5 ? 6 : 12)} />
            ))}
            <text x={scale < 0.7 ? 515 : 544} y="323">
              10 mm / tick
            </text>
          </g>
          {dots && traces.length > 0 && (
            <g data-mark="dots" opacity={older(fadeDots)}>
              {traces.map((points, i) => {
                const pts = points.slice(0, 1 + Math.floor(t / s.interval + 1e-8));
                return (
                  <g key={i}>
                    {s.id === 'K07' && <Line s={s} line={{ pts, style: 'chalk' }} />}
                    <Line
                      s={s}
                      line={{
                        pts: pts.filter((p) => s.id !== 'K03' || p[1] !== 138),
                        style: s.id === 'K02' || s.id === 'K06' ? 'ticks' : 'dots',
                      }}
                    />
                    {s.id === 'K03' && (
                      <Line s={s} line={{ pts: pts.filter((p) => p[1] === 138), style: 'hollow' }} />
                    )}
                  </g>
                );
              })}
            </g>
          )}
          {!quiz && show && f.paths && (late || (s.id === 'K04' && phase >= 2)) && (
            <g data-mark={['K01', 'K02'].includes(s.id) ? 'position' : 'lines'} opacity={older(false)}>
              {f.paths.map((p, i) => (
                <Line key={i} s={s} line={p} />
              ))}
            </g>
          )}
          {arrows && f.arrows && (
            <g data-mark="vectors" opacity={older(fadeArrows)}>
              {f.arrows.map((v, i) => (
                <Vector key={i} s={s} v={v} scale={scale} />
              ))}
              {!quiz && f.arrows[0] && (
                <ArrowScale
                  x={28}
                  y={scaleLine}
                  max={f.arrows[0].max}
                  unit={f.arrows[0].kind === 'v' ? 'm/s' : 'm/s²'}
                  stroke="#dcecf8"
                />
              )}
            </g>
          )}
          {!quiz && show && f.flags && f.flags.length > 0 && late && (
            <g data-mark="position" opacity={older(false)}>
              {f.flags.map(([p, label], i) => {
                const [x, y] = P(p);
                return (
                  <g key={i}>
                    <circle cx={x} cy={y} r={9} fill="#b02d39" stroke="#ffeddd" strokeWidth={3} />
                    <text
                      x={x + (s.id === 'K06' && i === 2 && scale < 0.72 ? -20 : 0)}
                      y={
                        y +
                        (['K02', 'K03', 'K06'].includes(s.id)
                          ? y < 180
                            ? -19
                            : 36
                          : i % 2 || s.id === 'K05'
                            ? -17
                            : 28)
                      }
                    >
                      {label}
                    </text>
                  </g>
                );
              })}
            </g>
          )}
          {!quiz && arrows && phase >= 2 && s.id === 'K05' && velocityArrow && (
            <g opacity={older(false)}>
              <ArrowScale x={440} y={scaleLine} max={velocityArrow.max} unit="m/s" stroke="#b5e7ff" end />
            </g>
          )}
          {f.parts
            .filter((p) => p.kind === 'pin' && p.name)
            .map((p) => (
              <text
                key={p.name}
                x={P(p.p)[0] + (s.id === 'K03' ? (p.name === 'B' ? -21 : p.name === 'P' ? 21 : 0) : 0)}
                y={
                  P(p.p)[1] +
                  (s.id === 'K03'
                    ? p.name === 'P'
                      ? -16
                      : p.name === 'B'
                        ? 26
                        : 6
                    : s.id === 'K06' && p.name === 'B'
                      ? -22
                      : phase
                        ? 30
                        : 6)
                }
              >
                {p.name}
              </text>
            ))}
          {f.targets?.map(([key, p]) => (
            <g key={key}>
              <circle r="6" cx={P(p)[0]} cy={P(p)[1]} fill="white" />
              <text x={P(p)[0] - 19} y={P(p)[1] + 4}>
                {key}
              </text>
            </g>
          ))}
          {names && (
            <>
              {labelGroup(tags.slice(0, leftCount), scale < 0.7 ? 92 : 77)}
              {labelGroup(tags.slice(leftCount), 550)}
            </>
          )}
          {change && (s.id !== 'K04' || f.targets) && (
            <g>
              {f.targets && <circle cx={hx} cy={hy} r="16" fill={'url(#' + id + 'gold)'} />}
              <circle
                className={hint ? 'bench-hint' : ''}
                cx={hx}
                cy={hy}
                r={18}
                fill="none"
                stroke="#ffdd79"
                strokeWidth={3.5}
                strokeDasharray="5 4"
              />
              <circle
                data-testid="bench-handle"
                style={{ cursor: 'grab', touchAction: 'none' }}
                cx={hx}
                cy={hy}
                r={55}
                fill="transparent"
                onPointerDown={(e) => {
                  drag.current = e.pointerId;
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={path}
                onPointerUp={(e) => {
                  path(e);
                  drag.current = null;
                }}
                onPointerCancel={() => {
                  drag.current = null;
                }}
                onLostPointerCapture={() => {
                  drag.current = null;
                }}
              />
            </g>
          )}
        </>
      )}
    </svg>
  );
}
