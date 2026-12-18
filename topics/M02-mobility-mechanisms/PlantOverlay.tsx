// Drawn over the 3D stage of the fixture-bay station (Full and Lighter rungs): a title bar, a status pill, leader-line labels that point at the bars,
// and pin letters. Everything here is display only and hidden from assistive technology: the controls below the stage are the keyboard and screen
// reader route, and the same facts are in the text the page shows (PV3).
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { HandHint } from '../../src/shared/plant/HandHint';
import { PickRing, chipPick, usePartTap } from '../../src/shared/plant/PartPick';
import { namePart, plantPick } from '../../src/shared/plant/partPick';
import { plantView } from '../../src/shared/plant/viewStore';
import { poseOf } from './mechanisms';
import { labelsFor, partsFor, project, pinTopZ, toScene } from './fixtureView';
import { fixtureSession } from './plantStore';
import { mechanismOf, sharedPinLetters } from './station';

export function FixtureOverlay({ labels = true }: { labels?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 820, h: 512 }), aspect = box.w / box.h;
  const snap = useSyncExternalStore(fixtureSession.subscribe, fixtureSession.get);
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
  // Chips stay inside the stage on narrow screens; the leader line still ends on the bar.
  const keep = (p: { x: number; y: number }, text: string) => {
    const half = ((text.length * (box.w < 600 ? 5.8 : 6.8) + 28) / 2 + 6) / box.w; // half the chip's width as a fraction of the stage
    return { x: Math.min(1 - half, Math.max(half, p.x)), y: Math.min(0.94, Math.max(0.14, p.y)) };
  };
  const pose = poseOf(snap.rig, snap.values[snap.rig]) ?? poseOf(snap.rig, mechanismOf(snap.rig).handles.map(h => h.start))!;
  const items = labelsFor(snap.rig).map(label => {
    const at = project(label.anchor(pose), aspect, view), chip = away ? keep({ x: at.x, y: at.y - 0.07 }, label.text) : keep(project(label.chip, aspect), label.text);
    return { label, at, chip };
  });
  // Tap a part to name it (PV6): the tap is matched against each bar's reach on the stage, a target at least 44 px across, for the pose and the camera on show.
  const parts = partsFor(snap.rig);
  const picked = usePartTap(ref, parts, () => items.map(i => ({ id: i.label.id, pieces: [[i.at, i.at], ...i.label.reach(pose).map(([a, b]) => [project(a, aspect, view), project(b, aspect, view)] as const)] })));
  const ring = items.find(i => i.label.id === picked)?.at;
  // Another rig has other bars: a bar named before is named again from the new rig's list, or let go of when the new rig has no such bar.
  useEffect(() => { const id = plantPick.get().part?.id; if (id) namePart(partsFor(snap.rig), id); }, [snap.rig]);
  const shared = new Set(sharedPinLetters(snap.rig));
  const pinTags = Object.entries(pose.joints).map(([id, p]) => ({ id, at: project(toScene(p, pinTopZ(snap.rig, id) + 0.3), aspect, view) }));
  // One short hint that a hand pin can be taken hold of (the pin letter stands on its yellow knob). A rigid frame has no hand pin and no hint.
  const hands = mechanismOf(snap.rig).handles.length;
  return <div ref={ref} className="fixture-overlay" data-testid="fixture-overlay">
    {hands > 0 && <HandHint text={hands === 1 ? 'Drag pin B to turn the bar' : 'Drag pin B or pin D to turn a bar'} />}
    {labels && !away && <svg className="fixture-leaders" aria-hidden="true" focusable="false">
      {items.map(({ label, at, chip }) => <g key={label.id} data-anchor={label.id} className={picked === label.id ? 'is-selected' : undefined}>
        <line x1={pct(chip.x)} y1={pct(chip.y)} x2={pct(at.x)} y2={pct(at.y)} />
        <circle cx={pct(at.x)} cy={pct(at.y)} r="4.5" />
      </g>)}
    </svg>}
    {pinTags.map(({ id, at }) => <div key={id} className={'fixture-pin' + (snap.counting && shared.has(id) ? ' is-shared' : '')} data-pin={id} aria-hidden="true" style={{ left: pct(at.x), top: pct(at.y) }}>{id}</div>)}
    {labels && items.map(({ label, chip }) => <div key={label.id} {...chipPick('fixture-chip', parts, picked, label.id)} data-label={label.id} aria-hidden="true" style={{ left: pct(chip.x), top: pct(chip.y) }}>{label.text}</div>)}
    {ring && <PickRing x={ring.x} y={ring.y} />}
  </div>;
}
