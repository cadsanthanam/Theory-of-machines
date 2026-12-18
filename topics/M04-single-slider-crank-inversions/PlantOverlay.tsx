// Drawn over the 3D stage of the engine station (Full and Lighter rungs): a title bar, a status pill, leader-line labels that point at the parts, pin letters and,
// on request, the stroke bracket. Everything here is display only and hidden from assistive technology: the controls below the stage are the keyboard and screen
// reader route, and the same facts are in the text the page shows (PV3).
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { HandHint } from '../../src/shared/plant/HandHint';
import { PickRing, chipPick, usePartTap } from '../../src/shared/plant/PartPick';
import { plantView } from '../../src/shared/plant/viewStore';
import { ENGINE, LABELS, PARTS, poseMm, project, toScene } from './engineView';
import { engineSession } from './plantStore';
import { innerMm, outerMm, strokeMm } from './station';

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
  // Looking around (the shared view store): the labels follow the moving camera; the stage then shows each name at its part, without leader lines.
  const look = useSyncExternalStore(plantView.subscribe, plantView.get), view = look.eye && look.target ? { eye: look.eye, target: look.target } : undefined, away = view !== undefined;
  const pct = (v: number) => `${(v * 100).toFixed(2)}%`;
  // Chips stay inside the stage on narrow screens; the leader line still ends on the part.
  const keep = (p: { x: number; y: number }, text: string) => {
    const half = ((text.length * (box.w < 600 ? 5.8 : 6.8) + 28) / 2 + 6) / box.w; // half the chip's width as a fraction of the stage
    return { x: Math.min(1 - half, Math.max(half, p.x)), y: Math.min(0.94, Math.max(0.14, p.y)) };
  };
  const pose = poseMm(snap.crank, snap.deg);
  const items = LABELS.map(label => {
    const at = project(label.anchor(pose), aspect, view), chip = away ? keep({ x: at.x, y: at.y - 0.07 }, label.text) : keep(project(label.chip, aspect), label.text);
    return { label, at, chip };
  });
  // Tap a part to name it (PV6): the tap is matched against each part's reach on the stage, a target at least 44 px across, for the pose and the camera on show.
  const picked = usePartTap(ref, PARTS, () => items.map(i => ({ id: i.label.id, pieces: [[i.at, i.at], ...i.label.reach(pose).map(([a, b]) => [project(a, aspect, view), project(b, aspect, view)] as const)] })));
  const ring = items.find(i => i.label.id === picked)?.at;
  const pins = [{ id: 'O', p: toScene(0, 0, 0.9) }, { id: 'A', p: toScene(pose.a[0], pose.a[1], 1.15) }, { id: 'B', p: toScene(pose.b[0], pose.b[1], 0.9) }].map(({ id, p }) => ({ id, at: project(p, aspect, view) }));
  // The stroke bracket: under the cylinder, from one dead centre to the other, with its length in the middle.
  const yBar = ENGINE.o.y - 2.9, ends = [outerMm(snap.crank), innerMm(snap.crank)].map(mm => project([toScene(mm, 0)[0], yBar, 0.9], aspect, view));
  const middle = { x: (ends[0]!.x + ends[1]!.x) / 2, y: ends[0]!.y + 0.06 };
  const stroke = `Stroke ${strokeMm(snap.crank)} mm`;
  return <div ref={ref} className="engine-overlay" data-testid="engine-overlay">
    {labels && !away && <svg className="engine-leaders" aria-hidden="true" focusable="false">
      {items.map(({ label, at, chip }) => <g key={label.id} data-anchor={label.id} className={picked === label.id ? 'is-selected' : undefined}>
        <line x1={pct(chip.x)} y1={pct(chip.y)} x2={pct(at.x)} y2={pct(at.y)} />
        <circle cx={pct(at.x)} cy={pct(at.y)} r="4.5" />
      </g>)}
    </svg>}
    {pins.map(({ id, at }) => <div key={id} className="engine-pin" data-pin={id} aria-hidden="true" style={{ left: pct(at.x), top: pct(at.y) }}>{id}</div>)}
    {labels && items.map(({ label, chip }) => <div key={label.id} {...chipPick('engine-chip', PARTS, picked, label.id)} data-label={label.id} aria-hidden="true" style={{ left: pct(chip.x), top: pct(chip.y) }}>{label.text}</div>)}
    {ring && <PickRing x={ring.x} y={ring.y} />}
    <HandHint text="Drag pin A to turn the crank" />
    {snap.stroke && <div className="engine-stroke" data-testid="engine-stroke" aria-hidden="true" style={{ left: pct(middle.x), top: pct(Math.min(0.92, middle.y)) }}>{stroke}</div>}
  </div>;
}
