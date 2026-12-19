import { useMemo, useState } from 'react';
import { pose, type MakeSpec } from './spec';
import { Plate } from './Plate';
import './bench.css';

// Where a what-if uses a different rod, speed or mechanism, keep the actual bench
// configuration available and explicitly distinguish the standard lesson preset.
export function Carry({ make, id }: { make: MakeSpec; id: string }) {
  const saved = pose(id);
  const s = useMemo(() => (saved ? make(saved.choice) : null), [make, saved]);
  const [fraction, set] = useState(saved?.fraction ?? 0);
  if (!saved || !s) return null;
  const f = s.frame(fraction, saved.pick);
  return (
    <details className="bench bench-extra" open={saved.choice !== 0 || id === 'K07'}>
      <summary>Your bench position · {s.cards[saved.choice - 1] ?? s.title}</summary>
      <div className="kin-still">
        <Plate s={s} f={f} phase={2} />
      </div>
      <label>
        Move through this case
        <input
          type="range"
          min="0"
          max="1000"
          value={Math.round(fraction * 1000)}
          onChange={(e) => set(Number(e.target.value) / 1000)}
        />
      </label>
      <p>
        {s.badge}. {f.read}
      </p>
      <p>Compare this case with the standard activity below. Its preset and scale may differ.</p>
    </details>
  );
}
