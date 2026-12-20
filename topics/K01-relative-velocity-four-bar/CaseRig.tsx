import { useState } from 'react';
import { queryAt } from '../M03-four-bar/model';
import { rigInput } from './model';
import { motionFor } from './content';

/** Keep the case, separately from the last strobe run. The board always uses the given angle. */
export function CaseRig({ id }: { id: string }) {
  const preset = motionFor(id);
  const [angle, setAngle] = useState(preset?.thetaDeg ?? 0);
  if (!preset) return null;
  const { rig, thetaDeg, omega2 } = preset;
  const pose = queryAt(rigInput(rig), (angle * Math.PI) / 180);
  const d = rig[3],
    a = rig[0],
    c = rig[2];
  const points = [[0, 0], pose.A, pose.B, [d, 0]];
  return (
    <section data-testid="case-rig" className="panel">
      <h3>Move the linkage for {id}</h3>
      <p>
        Crank, coupler, rocker, frame · {rig.join(' / ')} mm · {Number(omega2.toPrecision(6))} rad/s
      </p>
      {pose.A && pose.B ? (
        <svg
          width="100%"
          style={{ maxWidth: 440, display: 'block' }}
          viewBox={[-a - 12, -c - 12, d + a + c + 24, 2 * c + 24].join(' ')}
          role="img"
          aria-label={
            'Open four-bar at ' + angle + ' degrees. The two fixed pivots are on the horizontal frame.'
          }
        >
          <line x1="0" y1="0" x2={d} y2="0" stroke="currentColor" strokeDasharray="4 4" />
          <polyline
            points={points.map((p) => [p![0], -p![1]!].join(',')).join(' ')}
            fill="none"
            stroke="var(--accent)"
            strokeWidth={d / 25}
            strokeLinejoin="round"
          />
          {points.map((p, i) => (
            <circle key={i} cx={p![0]} cy={-p![1]!} r={d / 30} fill="currentColor" />
          ))}
        </svg>
      ) : (
        <p>No unique assembly at this angle.</p>
      )}
      <label>
        Move crank for this case
        <input
          type="range"
          min={0}
          max={360}
          value={angle}
          onChange={(e) => setAngle(e.target.valueAsNumber)}
          aria-valuetext={angle + ' degrees'}
          style={{ width: '100%', minHeight: 44 }}
        />
      </label>
      <p>
        Rig {angle}° · Construction stays at {thetaDeg}°.
      </p>
      <button onClick={() => setAngle(thetaDeg)}>Restore given angle</button>
    </section>
  );
}
