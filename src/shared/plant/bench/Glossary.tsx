import { useState } from 'react';
import type { Spec } from './spec';

// These tiny keys describe parts, not dimensions. Kinematic values stay in the topic model.
const words = [
  [
    'Crank',
    'The link that turns all the way around its fixed pivot.',
    'M10 31 L41 9 M34 7 L42 9 L40 17 M10 31h.1',
  ],
  [
    'Rocker',
    'A link that swings between two limits instead of making a full turn.',
    'M7 15Q30 -2 53 15 M30 35L19 10 M13 7L19 10L16 17',
  ],
  ['Coupler', 'The moving link that joins the crank to the rocker.', 'M7 33L16 14L43 8L52 33 M16 14L43 8'],
  [
    'Flash',
    'One reading of a position at a fixed time interval.',
    'M4 28H55 M9 20h.1 M20 20h.1 M34 20h.1 M52 20h.1',
  ],
  ['Pivot', 'The point a link turns around.', 'M8 31H28L18 21Z M18 21L48 7 M18 21h.1'],
  [
    'Slider',
    'A block constrained to travel along a straight guide.',
    'M4 30H56 M15 14H32V26H15Z M36 20H53L48 15M53 20L48 25',
  ],
  ['Ram', 'The sliding part of a shaper that carries the tool.', 'M4 29H55 M8 9H45V24H8Z M45 16H53V33'],
  [
    'Stroke',
    'Travel from one end of the guide to the other.',
    'M5 7V31 M55 7V31 M10 19H50 M17 13L10 19L17 25 M43 13L50 19L43 25',
  ],
  [
    'Extended stop',
    'The end of the stroke farthest from the crankshaft.',
    'M5 21H48 M41 14H55V28H41Z M5 16V26 M22 16V26',
  ],
  [
    'Folded stop',
    'The end of the stroke nearest the crankshaft.',
    'M5 21H43 M36 14H50V28H36Z M6 16V26 M19 16V26 M19 21L6 21',
  ],
  [
    'Instantaneous centre',
    'The point of zero relative velocity at this instant.',
    'M30 33A14 14 0 1 0 29.9 33 M7 34H54 M30 19V33 M30 33h.1',
  ],
  ['Reversal', 'The instant motion stops and turns back.', 'M10 10H43Q57 19 43 28H10L18 21 M10 28L18 34'],
  [
    'Coriolis part',
    'The extra acceleration across a turning slot when a block slides in it.',
    'M6 30H53L47 25 M28 30V6L22 12 M28 6L34 12 M20 23H36V35H20Z',
  ],
] as const;
function Key({ word }: { word: (typeof words)[number] }) {
  return (
    <span className="bench-definition">
      <svg viewBox="0 0 60 40" width="60" height="40" aria-hidden="true">
        <path
          d={word[2]}
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
      <span>
        <strong>{word[0]}</strong> · {word[1]}
      </span>
    </span>
  );
}
export function Glossary() {
  return (
    <details>
      <summary>Picture glossary</summary>
      {words.map((w) => (
        <Key key={w[0]} word={w} />
      ))}
    </details>
  );
}
export function Question({ s }: { s: Spec }) {
  const [open, select] = useState('');
  const word = words.find((w) => w[0] === open);
  const pieces = s.question.split(
    /\b(crank|rocker|coupler|ram|slider|stroke|reversal|pivot|flash|extended stop|folded stop|instantaneous centre|Coriolis part)\b/i,
  );
  return (
    <>
      <h2>
        {pieces.map((p, i) => {
          const key = words.find((w) => w[0].toLowerCase() === p.toLowerCase());
          return key ? (
            <button
              className="bench-word"
              key={i}
              aria-expanded={key[0] === open}
              onClick={() => select(key[0] === open ? '' : key[0])}
            >
              {p}
            </button>
          ) : (
            p
          );
        })}
      </h2>
      {word && <Key word={word} />}
    </>
  );
}

export const derivations: Record<string, string[]> = {
  K01: [
    'vA = ω₂ × OA. The rocker constrains vB to be perpendicular to its radius.',
    'vB = vA + ω₃ × AB. At a reversal, the two terms cancel.',
  ],
  K02: [
    'x = r cos θ + √(l² − r² sin² θ). The rod length l couples the two pins.',
    'v = ω dx/dθ. At an interior peak of speed the slope of the velocity is zero.',
  ],
  K03: [
    't = Δθ / |ω|. At constant speed a shorter crank sweep takes less time.',
    '|ωlever| = |v across slot| / distance from pivot. The along-slot part is sliding.',
  ],
  K04: [
    '|v| = |ω| × distance from the instantaneous centre. Draw normals to the velocities to find that centre.',
    'For rolling without slip the lowest point has zero velocity relative to the track.',
  ],
  K05: [
    'a ≈ Δv / Δt for a short interval. At the stop the instantaneous normal part v²/r is zero.',
    'The tangential part is αr. A change of direction can therefore occur while the speed is zero.',
  ],
  K06: [
    'At the extended stop |a| = rω²(1 + r/l). At the folded stop |a| = rω²(1 − r/l).',
    'Here r is crank radius and l is rod length. These expressions assume constant crank speed and no guide offset.',
  ],
  K07: [
    'aC = 2ω × vslide. Rotate the slide arrow through a right angle in the sense of arm rotation.',
    'If either motion stops, that cross product is zero. The acceleration toward the pivot may remain.',
  ],
};
