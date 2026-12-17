// Drawn over the 3D stage of the engine station (Full and Lighter rungs): a title bar, a status pill, leader-line labels that point at the parts, pin letters and,
// on request, the stroke bracket. Everything here is display only and hidden from assistive technology: the controls below the stage are the keyboard and screen
// reader route, and the same facts are in the text the page shows (PV3).
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Factory } from 'lucide-react';
import { ENGINE, LABELS, poseMm, project, toScene } from './engineView';
import { engineSession } from './plantStore';
import { innerMm, outerMm, progressText, strokeMm, titleFor } from './station';

export function EngineOverlay({ labels = true }: { labels?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 820, h: 512 }), aspect = box.w / box.h;
  const snap = useSyncExternalStore(engineSession.subscribe, engineSession.get);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => { const r = node.getBoundingClientRect(); if (r.width > 0 && r.height > 0) setBox({ w: r.width, h: r.height }); };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const pct = (v: number) => `${(v * 100).toFixed(2)}%`;
  // Chips stay inside the stage on narrow screens; the leader line still ends on the part.
  const keep = (p: { x: number; y: number }, text: string) => {
    const half = ((text.length * (box.w < 600 ? 5.8 : 6.8) + 28) / 2 + 6) / box.w; // half the chip's width as a fraction of the stage
    return { x: Math.min(1 - half, Math.max(half, p.x)), y: Math.min(0.94, Math.max(0.14, p.y)) };
  };
  const pose = poseMm(snap.crank, snap.deg);
  const items = LABELS.map(label => {
    const at = project(label.anchor(pose), aspect), chip = keep(project(label.chip, aspect), label.text);
    return { label, at, chip };
  });
  const pins = [{ id: 'O', p: toScene(0, 0, 0.9) }, { id: 'A', p: toScene(pose.a[0], pose.a[1], 1.15) }, { id: 'B', p: toScene(pose.b[0], pose.b[1], 0.9) }].map(({ id, p }) => ({ id, at: project(p, aspect) }));
  // The stroke bracket: under the cylinder, from one dead centre to the other, with its length in the middle.
  const yBar = ENGINE.o.y - 2.9, ends = [outerMm(snap.crank), innerMm(snap.crank)].map(mm => project([toScene(mm, 0)[0], yBar, 0.9], aspect));
  const middle = { x: (ends[0]!.x + ends[1]!.x) / 2, y: ends[0]!.y + 0.06 };
  const stroke = `Stroke ${strokeMm(snap.crank)} mm`;
  return <div ref={ref} className="engine-overlay" data-testid="engine-overlay">
    {labels && <svg className="engine-leaders" aria-hidden="true" focusable="false">
      {items.map(({ label, at, chip }) => <g key={label.id}>
        <line x1={pct(chip.x)} y1={pct(chip.y)} x2={pct(at.x)} y2={pct(at.y)} />
        <circle cx={pct(at.x)} cy={pct(at.y)} r="4.5" />
      </g>)}
    </svg>}
    <div className="engine-bar" aria-hidden="true">
      <span className="engine-brand"><Factory size={20} />TOMM lab</span>
      <span className="engine-title"><strong>Plant visit: engine and pump house</strong><small>Engine &gt; {titleFor(snap.crank)}</small></span>
    </div>
    <div className="engine-status" aria-hidden="true"><span className={snap.stroke ? 'is-on' : undefined} />{progressText(snap)}<small>Ideal parts, no loads</small></div>
    {pins.map(({ id, at }) => <div key={id} className="engine-pin" data-pin={id} aria-hidden="true" style={{ left: pct(at.x), top: pct(at.y) }}>{id}</div>)}
    {labels && items.map(({ label, chip }) => <div key={label.id} className="engine-chip" data-label={label.id} aria-hidden="true" style={{ left: pct(chip.x), top: pct(chip.y) }}>{label.text}</div>)}
    {snap.stroke && <div className="engine-stroke" data-testid="engine-stroke" aria-hidden="true" style={{ left: pct(middle.x), top: pct(Math.min(0.92, middle.y)) }}>{stroke}</div>}
  </div>;
}
