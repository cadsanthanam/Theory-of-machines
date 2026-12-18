// Drawn over the 3D stage of the Assembly line (Full and Lighter rungs): leader-line labels that point at the three joints. Everything here is display only and hidden
// from assistive technology: the controls below the stage are the keyboard and screen reader route, and the same facts are in the text the page shows (PV3).
// The look comes from station 4's overlay styles (the same engine, the same stage).
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { HandHint } from '../../src/shared/plant/HandHint';
import { usePartTap } from '../../src/shared/plant/PartPick';
import { plantView } from '../../src/shared/plant/viewStore';
import { CYLINDER_WALLS, poseMm, project, toScene } from '../M04-single-slider-crank-inversions/engineView';
import type { Vec3 } from '../M04-single-slider-crank-inversions/engineView';
import { innerMm } from '../M04-single-slider-crank-inversions/station';
import { jointSession } from './plantStore';
import { CRANK_MM, JOINTS, chooseJoint } from './station';
import type { JointId } from './station';

type Anchor = (pose: ReturnType<typeof poseMm>) => Vec3;
// One chip per joint, where the floating panel (right 38% of the stage) does not stand; the leader line ends on the joint.
// `reach` is where the joint can be tapped besides its anchor (plan item P2-4): the two pin joints are their pins, the sliding joint is the cylinder's two walls.
const PLACE: Record<JointId, { chip: Vec3; anchor: Anchor; reach: readonly (readonly [Vec3, Vec3])[] }> = {
  crankpin: { chip: [-6.4, 15.1, 2.6], anchor: p => toScene(p.a[0], p.a[1], 1.15), reach: [] },
  pistonpin: { chip: [0.6, 15.1, 2.6], anchor: p => toScene(p.b[0], p.b[1], 0.9), reach: [] },
  cylinder: { chip: [-6.4, 4.0, 2.6], anchor: () => toScene(innerMm(CRANK_MM) + 12, 0, 0.1), reach: CYLINDER_WALLS },
};
/** Choosing a joint on the machine is the same step as its button in the panel (chapter SSOT PV6: where a part has a choice, the tap offers it). */
const choose = (id: string | null): void => { const joint = JOINTS.find(j => j.id === id); if (joint) jointSession.set(chooseJoint(jointSession.get(), joint.id)); };

export function JointOverlay({ labels = true }: { labels?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 820, h: 512 }), aspect = box.w / box.h;
  const snap = useSyncExternalStore(jointSession.subscribe, jointSession.get);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => { const r = node.getBoundingClientRect(); if (r.width > 0 && r.height > 0) setBox({ w: r.width, h: r.height }); };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  // Looking around (the shared view store): the labels follow the moving camera; the stage then shows each name at its joint, without leader lines.
  const look = useSyncExternalStore(plantView.subscribe, plantView.get), view = look.eye && look.target ? { eye: look.eye, target: look.target } : undefined, away = view !== undefined;
  const pct = (v: number) => `${(v * 100).toFixed(2)}%`;
  const keep = (p: { x: number; y: number }, text: string) => {
    const half = ((text.length * (box.w < 600 ? 5.8 : 6.8) + 28) / 2 + 6) / box.w;
    return { x: Math.min(1 - half, Math.max(half, p.x)), y: Math.min(0.94, Math.max(0.14, p.y)) };
  };
  const pose = poseMm(CRANK_MM, snap.deg);
  const items = JOINTS.map(j => {
    const at = project(PLACE[j.id].anchor(pose), aspect, view), chip = away ? keep({ x: at.x, y: at.y - 0.07 }, j.name) : keep(project(PLACE[j.id].chip, aspect), j.name);
    return { j, at, chip, selected: snap.joint === j.id };
  });
  // Tap a joint on the engine to choose it: each joint is a target at least 44 px across. The cylinder's own anchor is left out of the targets (it lies on the piston's path,
  // where the piston pin joint passes), so the sliding joint is tapped on the cylinder walls. A tap on nothing changes nothing: one joint is always chosen.
  usePartTap(ref, [], () => items.map(i => ({ id: i.j.id, pieces: [...(i.j.id === 'cylinder' ? [] : [[i.at, i.at] as const]), ...PLACE[i.j.id].reach.map(([a, b]) => [project(a, aspect, view), project(b, aspect, view)] as const)] })), choose);
  return <div ref={ref} className="engine-overlay" data-testid="joint-overlay">
    <HandHint text="Drag the yellow knob to turn the crank" />
    {labels && !away && <svg className="engine-leaders" aria-hidden="true" focusable="false">
      {items.map(({ j, at, chip, selected }) => <g key={j.id} data-anchor={j.id} className={selected ? 'is-selected' : undefined}>
        <line x1={pct(chip.x)} y1={pct(chip.y)} x2={pct(at.x)} y2={pct(at.y)} />
        <circle cx={pct(at.x)} cy={pct(at.y)} r="4.5" />
      </g>)}
    </svg>}
    {labels && items.map(({ j, chip, selected }) => <div key={j.id} className={selected ? 'engine-chip is-selected' : 'engine-chip'} data-label={j.id} aria-hidden="true" style={{ left: pct(chip.x), top: pct(chip.y) }} onClick={() => choose(j.id)}>{j.name}</div>)}
  </div>;
}
