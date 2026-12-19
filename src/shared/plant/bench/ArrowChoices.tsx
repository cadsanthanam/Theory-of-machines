import type { Spec, V } from './spec';
import { add, norm, times } from './spec';
import { Plate } from './Plate';

// Distractors are intentionally labelled as proposals, not measurements. The accepted
// directions and rig come from the same topic frame used by the station.
export function ArrowChoices({ spec: s, index: i }: { spec: Spec; index: number }) {
  const id = s.id;
  const f = s.frame(
    id === 'K01' ? 0.09 : id === 'K05' ? 0.5 : id === 'K03' ? 0.2 : id === 'K02' ? [0.5, 0.5, 0.5, 0][i]! : 0,
  );
  const pin = (letter: string) => f.parts.find((p) => p.name === letter)!.p;
  const rotate = ([x, y]: V): V => [-y, x];
  const unit = (p: V) => times(p, 1 / (norm(p) || 1));
  const sub = (a: V, b: V) => add(a, times(b, -1));
  const proposals: { at: V; value: V }[] = [];
  const arrow = (at: V, value: V) => proposals.push({ at, value });
  const right: V = [1, 0],
    up: V = [0, 1],
    zero: V = [0, 0],
    left: V = [-1, 0];
  if (id === 'K01') {
    const b = pin('B'),
      rocker = unit(sub(b, [80, 0]));
    arrow(b, [rocker, unit(f.arrows![1]!.value), right, unit(sub(pin('A'), b))][i]!);
  } else if (id === 'K02') {
    arrow(pin('B'), [left, right, up, zero][i]!);
  } else if (id === 'K03') {
    const b = pin('B'),
      e = unit(b),
      across = rotate(e);
    const v = unit(rotate(sub(b, f.pivot)));
    const first = [e, across, right, times(e, v[0] * e[0] + v[1] * e[1])][i]!;
    arrow(b, first);
    arrow(add(b, times(first, s.width * 0.135)), i === 3 ? sub(v, first) : [e, across, up][i]!);
  } else if (id === 'K04') {
    const [bottom, centre, top] = f.targets!;
    const values: V[][] = [
      [zero, [0.5, 0], right],
      [left, right, zero],
      [right, right, right],
      [zero, [-0.5, 0], left],
    ];
    [bottom!, centre!, top!].forEach((p, k) => arrow(p[1], values[i]![k]!));
  } else if (id === 'K05') {
    const b = pin('B'),
      inward = unit(sub([80, 0], b)),
      tangent = unit(f.arrows![0]!.value);
    if (i === 1) arrow(b, zero);
    if (i === 0 || i === 3) arrow(b, inward);
    if (i === 2 || i === 3) arrow(b, tangent);
  } else if (id === 'K06') {
    arrow(pin('B'), [right, left, up, zero][i]!);
  } else {
    arrow(pin('B'), [right, left, [0, -1] as V, up][i]!);
  }
  const candidate = {
    ...f,
    arrows: proposals.map((v) => ({
      ...v,
      kind: parseInt(id.slice(1)) >= 5 ? ('a' as const) : ('v' as const),
      max: 1.25,
    })),
  };
  return (
    <span className="kin-still kin-option" aria-hidden="true">
      <Plate s={s} f={candidate} phase={2} quiz />
    </span>
  );
}
