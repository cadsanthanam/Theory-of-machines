// Drawn over the 3D stage of the wiper design station (Full and Lighter rungs): leader-line labels that point at the parts, and the letters A, B at the blade's marks and
// A2, B2 at the target marks. Everything here is display only and hidden from assistive technology: the controls below the stage are the keyboard and screen
// reader route, and the same facts are in the text the page shows (PV3).
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { HandHint } from '../../src/shared/plant/HandHint';
import { PickRing, chipPick, usePartTap } from '../../src/shared/plant/PartPick';
import { plantView } from '../../src/shared/plant/viewStore';
import { LABELS, PARTS, project, toScene } from './pivotView';
import { pivotSession } from './plantStore';
import { MM, caseOf, marksMm } from './station';

export function PivotOverlay({ labels = true }: { labels?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 820, h: 512 }), aspect = box.w / box.h;
  const snap = useSyncExternalStore(pivotSession.subscribe, pivotSession.get);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => { const r = node.getBoundingClientRect(); if (r.width > 0 && r.height > 0) setBox({ w: r.width, h: r.height }); };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  // Looking around (the shared view store): the labels follow the moving camera; the stage then shows each name at its part, without leader lines.
  const look = useSyncExternalStore(plantView.subscribe, plantView.get), view = look.eye && look.target ? { eye: look.eye, target: look.target } : undefined, away = view !== undefined;
  const pct = (v: number) => `${(v * 100).toFixed(2)}%`;
  // Chips stay inside the stage on narrow screens; the leader line still ends on the part.
  const keep = (p: { x: number; y: number }, text: string) => {
    const half = ((text.length * (box.w < 600 ? 5.8 : 6.8) + 28) / 2 + 6) / box.w; // half the chip's width as a fraction of the stage
    return { x: Math.min(1 - half, Math.max(half, p.x)), y: Math.min(0.94, Math.max(0.14, p.y)) };
  };
  const items = LABELS.map(label => {
    const at = project(label.anchor(snap), aspect, view), chip = away ? keep({ x: at.x, y: at.y - 0.07 }, label.text) : keep(project(label.chip, aspect), label.text);
    return { label, at, chip };
  });
  // Tap a part to name it (PV6): the tap is matched against each part's reach on the stage, a target at least 44 px across, for the state and the camera on show.
  const picked = usePartTap(ref, PARTS, () => items.map(i => ({ id: i.label.id, pieces: [[i.at, i.at], ...i.label.reach(snap).map(([p, q]) => [project(p, aspect, view), project(q, aspect, view)] as const)] })));
  const ring = items.find(i => i.label.id === picked)?.at;
  const b = caseOf(snap.case).blade, m = marksMm(snap.case, snap.peg, snap.turn);
  const letter = (id: string, p: readonly [number, number], h: number) => ({ id, at: project(toScene(p[0], p[1], h), aspect, view) });
  const pins = [letter('A', m.A, 9), letter('B', m.B, 8), letter('A2', [b.A2[0] * MM, b.A2[1] * MM], 2), letter('B2', [b.B2[0] * MM, b.B2[1] * MM], 2)];
  return <div ref={ref} className="pivot-overlay" data-testid="pivot-overlay">
    <HandHint text="Drag the peg to place it, the blade to turn the wiper" />
    {labels && !away && <svg className="pivot-leaders" aria-hidden="true" focusable="false">
      {items.map(({ label, at, chip }) => <g key={label.id} data-anchor={label.id} className={picked === label.id ? 'is-selected' : undefined}>
        <line x1={pct(chip.x)} y1={pct(chip.y)} x2={pct(at.x)} y2={pct(at.y)} />
        <circle cx={pct(at.x)} cy={pct(at.y)} r="4.5" />
      </g>)}
    </svg>}
    {pins.map(({ id, at }) => <div key={id} className="pivot-pin" data-pin={id} aria-hidden="true" style={{ left: pct(at.x), top: pct(at.y) }}>{id}</div>)}
    {labels && items.map(({ label, chip }) => <div key={label.id} {...chipPick('pivot-chip', PARTS, picked, label.id)} data-label={label.id} aria-hidden="true" style={{ left: pct(chip.x), top: pct(chip.y) }}>{label.text}</div>)}
    {ring && <PickRing x={ring.x} y={ring.y} />}
  </div>;
}
