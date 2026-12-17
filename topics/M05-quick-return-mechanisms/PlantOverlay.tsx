// Drawn over the 3D stage of the shaper station (Full and Lighter rungs): a title bar, a status pill and leader-line labels that point at the parts.
// Everything here is display only. The labels are not controls: they are hidden from assistive technology (the Part selector below the stage is the
// keyboard and screen reader route, PV3) and a tap on one only selects the same part a tap on the machine selects.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { plantView } from '../../src/shared/plant/viewStore';
import { project, shaperLabels } from './shaperView';
import type { PartId } from './parts';
import { shaperSession } from './plantStore';

export function ShaperOverlay({ labels = true, onSelect }: { labels?: boolean; onSelect: (id: PartId) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 820, h: 512 }), aspect = box.w / box.h;
  const snap = useSyncExternalStore(shaperSession.subscribe, shaperSession.get);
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
  const items = shaperLabels.map(label => {
    const at = project(label.anchor(snap, snap.theta), aspect, view), chip = away ? keep({ x: at.x, y: at.y - 0.07 }, label.text) : keep(project(label.chip, aspect), label.text);
    return { label, at, chip };
  });
  return <div ref={ref} className="shaper-overlay" data-testid="shaper-overlay">
    {labels && !away && <svg className="shaper-leaders" aria-hidden="true" focusable="false">
      {items.map(({ label, at, chip }) => <g key={label.id} className={snap.selected === label.id ? 'is-selected' : undefined}>
        <line x1={pct(chip.x)} y1={pct(chip.y)} x2={pct(at.x)} y2={pct(at.y)} />
        <circle cx={pct(at.x)} cy={pct(at.y)} r="4.5" />
      </g>)}
    </svg>}
    {labels && items.map(({ label, chip }) => <div key={label.id} className={'shaper-chip' + (snap.selected === label.id ? ' is-selected' : '')} data-label={label.id} aria-hidden="true"
      style={{ left: pct(chip.x), top: pct(chip.y) }} onClick={() => onSelect(label.id)}>{label.text}</div>)}
  </div>;
}
