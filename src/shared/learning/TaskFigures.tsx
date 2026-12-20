import { useState } from 'react';
import { parseNumber } from './grade';
const rad = Math.PI / 180;
const point = (deg: number, r: number) =>
  [120 + r * Math.cos(deg * rad), 120 - r * Math.sin(deg * rad)] as const;

/** The radios below the drawing provide the same four directions for keyboard and screen reader users. */
export function ArrowCandidates({ angles, choice }: { angles: readonly number[]; choice: string }) {
  const [x, y] = point(300, 86);
  return (
    <svg
      viewBox="0 0 240 240"
      className="lrn-figure"
      role="img"
      aria-label="Crank from O2 to A at 120 degrees. Choose the tangent from the four labelled arrows."
    >
      <path d={'M' + x + ' ' + y + 'L120 120'} stroke="currentColor" strokeWidth="9" opacity=".28" />
      <text x={x + 15} y={y - 4}>
        O2
      </text>
      <text x={99} y={118}>
        A
      </text>
      {angles.map((deg, i) => {
        const [tx, ty] = point(deg, 96);
        return (
          <g key={deg} fill={String(i) === choice ? 'var(--accent)' : 'currentColor'}>
            <g transform={'rotate(' + -deg + ' 120 120)'}>
              <path d="M120 120h72" stroke="currentColor" strokeWidth={String(i) === choice ? 4 : 2} />
              <path d="M200 120l-13 -6v12z" />
            </g>
            <text textAnchor="middle" x={tx} y={ty + 5}>
              {deg}°
            </text>
          </g>
        );
      })}
      <circle cx="120" cy="120" r="4" fill="currentColor" />
    </svg>
  );
}

export function AngleRing({
  label,
  value,
  change,
}: {
  label: string;
  value: string;
  change: (n: string) => void;
}) {
  const deg = parseNumber(value);
  const [x, y] = point(deg ?? 0, 78);
  return (
    <div className="lrn-circle">
      <svg
        viewBox="0 0 240 240"
        className="lrn-figure"
        role="img"
        aria-label={
          'Crank circle from the right, anticlockwise. ' + (deg === null ? 'No mark.' : deg + ' degrees.')
        }
        onPointerDown={(e) => {
          const matrix = e.currentTarget.getScreenCTM();
          if (!matrix) return;
          const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
          if (Math.hypot(p.x - 120, p.y - 120) < 12) return;
          change(String(Math.round(((Math.atan2(120 - p.y, p.x - 120) / rad + 360) % 360) * 10) / 10));
        }}
      >
        <circle cx="120" cy="120" r="78" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M42 120h156M120 42v156" stroke="currentColor" strokeDasharray="4 5" />
        {[0, 90, 180, 270].map((a) => (
          <text key={a} textAnchor="middle" x={point(a, 99)[0]} y={point(a, 99)[1] + 5}>
            {a}°
          </text>
        ))}
        {deg !== null && (
          <g stroke="var(--accent)" fill="var(--accent)" strokeWidth="3">
            <line x1="120" y1="120" x2={x} y2={y} />
            <circle cx={x} cy={y} r="5" />
          </g>
        )}
      </svg>
      <p>Mark either position on the circle or type the angle anticlockwise from the right.</p>
      <label>
        {label} (°)
        <input type="text" inputMode="decimal" value={value} onChange={(e) => change(e.target.value)} />
      </label>
    </div>
  );
}

/** Samples are supplied by the topic solver at integer angles. No extrema are preselected. */
export function VelocityTrace({ trace }: { trace: readonly number[] }) {
  const [deg, set] = useState(0);
  const scale = Math.max(...trace.map(Math.abs)) * 1.18;
  const x = (i: number) => 24 + i * 0.8,
    y = (v: number) => 88 - (76 * v) / scale;
  return (
    <figure className="lrn-trace">
      <figcaption>Ram velocity along the guide · negative on the cut, positive on return</figcaption>
      <svg
        viewBox="0 0 340 182"
        role="img"
        aria-label="Signed velocity over one turn. Move the angle slider to read each sample."
      >
        <path d="M24 12v152M24 88h288" stroke="currentColor" />
        <text x="2" y="25">
          +
        </text>
        <text x="2" y="157">
          −
        </text>
        <polyline
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2.8"
          points={trace.map((v, i) => x(i) + ',' + y(v)).join(' ')}
        />
        {[0, 90, 180, 270, 360].map((a) => (
          <text key={a} textAnchor="middle" x={x(a)} y="178">
            {a}°
          </text>
        ))}
        <line x1={x(deg)} x2={x(deg)} y1="10" y2="160" stroke="currentColor" strokeDasharray="5 4" />
        <circle cx={x(deg)} cy={y(trace[deg]!)} r="5" fill="currentColor" />
      </svg>
      <label>
        Inspect crank angle
        <input
          type="range"
          min="0"
          max="360"
          value={deg}
          onChange={(e) => set(e.target.valueAsNumber)}
          aria-valuetext={deg + ' degrees, ' + trace[deg]!.toFixed(5) + ' metres per second'}
        />
      </label>
      <output>
        {deg}° · {trace[deg]!.toFixed(5)} m/s
      </output>
    </figure>
  );
}
