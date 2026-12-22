// Drawn over the 3D stage of the drive line station (Full and Lighter rungs): leader-line labels that point at the parts and the shaft letters A and B and the disc centre C.
// Everything here is display only and hidden from assistive technology: the controls below the stage are the keyboard and screen
// reader route, and the same facts are in the text the page shows (PV3).
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { HandHint } from '../../src/shared/plant/HandHint';
import { PickRing, chipPick, usePartTap } from '../../src/shared/plant/PartPick';
import { plantView } from '../../src/shared/plant/viewStore';
import { APART_CHIPS, DRIVE, LABELS, PARTS, drawnAt, poseScene, project } from './driveView';
import type { PartId } from './driveView';
import { driveSession } from './plantStore';
import { apartTag, handHint } from './station';

export function DriveOverlay({ labels = true }: { labels?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 820, h: 512 }), aspect = box.w / box.h;
  const snap = useSyncExternalStore(driveSession.subscribe, driveSession.get);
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
  // Drawn apart, seen from its own fixed camera: the chips have fixed places and leader lines there too. Once the learner turns the view, they follow the parts.
  const staged = snap.apart && away && !look.looking, lines = !away || staged;
  const pct = (v: number) => `${(v * 100).toFixed(2)}%`;
  // Chips stay inside the stage on narrow screens; the leader line still ends on the part.
  const keep = (p: { x: number; y: number }, text: string) => {
    const half = ((text.length * (box.w < 600 ? 5.8 : 6.8) + 28) / 2 + 6) / box.w; // half the chip's width as a fraction of the stage
    return { x: Math.min(1 - half, Math.max(half, p.x)), y: Math.min(0.94, Math.max(0.14, p.y)) };
  };
  const items = LABELS.map(label => {
    const at = project(drawnAt(label.anchor(snap.offset, snap.deg), label.id, snap.apart), aspect, view), chip = staged ? keep(project(APART_CHIPS[label.id], aspect, view), label.text) : away ? keep({ x: at.x, y: at.y - 0.07 }, label.text) : keep(project(label.chip, aspect), label.text);
    return { label, at, chip };
  });
  // Tap a part to name it (PV6): the tap is matched against each part's reach on the stage, a target at least 44 px across, for the pose and the camera on show.
  const picked = usePartTap(ref, PARTS, () => items.map(i => ({ id: i.label.id, pieces: [[i.at, i.at], ...i.label.reach(snap.offset, snap.deg).map(([a, b]) => [project(drawnAt(a, i.label.id, snap.apart), aspect, view), project(drawnAt(b, i.label.id, snap.apart), aspect, view)] as const)] })));
  const ring = items.find(i => i.label.id === picked)?.at;
  const pose = poseScene(snap.offset, snap.deg);
  // While the parts are drawn apart each letter goes with its own part: A on the input hub, B on the output shaft, C on the disc.
  const pins = [
    { id: 'A', part: 'input', x: pose.a[0], y: pose.a[1], z: snap.apart ? DRIVE.inHubZ + 1.1 : DRIVE.outHubZ + 2.4 },
    { id: 'B', part: 'output', x: pose.b[0], y: pose.b[1], z: DRIVE.outHubZ + 2.4 },
    { id: 'C', part: 'disc', x: pose.c[0], y: pose.c[1], z: snap.apart ? 0.6 : 1.8 },
  ].map(({ id, part, x, y, z }) => ({ id, at: project(drawnAt([x, y, z], part as PartId, snap.apart), aspect, view) }));
  return <div ref={ref} className="drive-overlay" data-testid="drive-overlay">
    {snap.apart ? <div className="drive-apart-tag" data-testid="plant-apart-tag" aria-hidden="true">{apartTag}</div> : <HandHint text={handHint} />}
    {labels && lines && <svg className="drive-leaders" aria-hidden="true" focusable="false">
      {items.map(({ label, at, chip }) => <g key={label.id} data-anchor={label.id} className={picked === label.id ? 'is-selected' : undefined}>
        <line x1={pct(chip.x)} y1={pct(chip.y)} x2={pct(at.x)} y2={pct(at.y)} />
        <circle cx={pct(at.x)} cy={pct(at.y)} r="4.5" />
      </g>)}
    </svg>}
    {pins.map(({ id, at }) => <div key={id} className="drive-pin" data-pin={id} aria-hidden="true" style={{ left: pct(at.x), top: pct(at.y) }}>{id}</div>)}
    {labels && items.map(({ label, chip }) => <div key={label.id} {...chipPick('drive-chip', PARTS, picked, label.id)} data-label={label.id} aria-hidden="true" style={{ left: pct(chip.x), top: pct(chip.y) }}>{label.text}</div>)}
    {ring && <PickRing x={ring.x} y={ring.y} />}
  </div>;
}
