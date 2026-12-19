// 3D scene of the wiper design station (chapter SSOT PV11, R2, R3, R5). Two kinds of part:
//  - the static base (a drafting table, the tilted drawing board with its sheet of paper, masking tape, a steel rule and a pencil) is one baked casting, authored in Blender from
//    primitives (assets/src/board.py) and exported as a glTF with an albedo map and an occlusion/roughness/metalness map;
//  - the squared grid, the blade, the arm, the peg, the marks, the outlines and the lines are built in code from the topic model (geometry.ts) and move with the station state.
// The room behind is a rendered backdrop (assets/pivot-office-plate.jpg) drawn with the same fixed camera (pivotView.ts).
// The scene owns no solver and no clock: every position comes from model.ts through station.ts, driven by the station store.
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Mesh as ThreeMesh } from 'three';
import type { Group } from 'three';
import { SlideGrab } from '../../src/shared/plant/PlaneGrab';
import { Backdrop, ShadowFloor, noHit, useBakedCasting, useFootprint } from '../../src/shared/plant/stageParts';
import { TurnGrab } from '../../src/shared/plant/TurnGrab';
import { ViewRig } from '../../src/shared/plant/ViewRig';
import { getGrain } from '../../src/shared/plant/grain';
import { useRung } from '../../src/shared/plant/rungContext';
import { BLADE, armGeometry, barGeometry, bladeGeometry, dotGeometry, gridGeometry, markGeometry, outlineGeometry, pegGeometry, ringGeometry } from './geometry';
import { BOARD, BOARD_ROT, HOME, VIEW } from './pivotView';
import { pivotSession } from './plantStore';
import { MM, caseOf, dragTurn, marksMm, pivotMm, setPeg, turnDeg } from './station';
import castingUrl from './assets/pivot-casting.glb?gz';
import castingBaseUrl from './assets/pivot-casting-base.jpg?url';
import castingOrmUrl from './assets/pivot-casting-orm.jpg?url';
import plateUrl from './assets/pivot-office-plate.jpg?url';

// Role colours (chapter SSOT X2): the arm (what you drive) blue, the blade (what has to arrive) violet. Mark A and its centre line amber, mark B and its line teal, the target green.
const grain = getGrain();
const grained = <T extends object>(m: T, bumpScale: number) => ({ ...m, bumpMap: grain, bumpScale });
const material = {
  arm: grained({ color: '#2559DB', metalness: 0.2, roughness: 0.4 }, 0.3),
  holder: grained({ color: '#7C3AED', metalness: 0.25, roughness: 0.4 }, 0.3),
  rubber: grained({ color: '#17191c', metalness: 0, roughness: 0.82 }, 0.5),
  brass: grained({ color: '#C9A24B', metalness: 1, roughness: 0.3 }, 0.2),
  gridMinor: { color: '#9FB3C8', metalness: 0, roughness: 0.9 },
  gridMajor: { color: '#5E7691', metalness: 0, roughness: 0.9 },
  axes: { color: '#1F2937', metalness: 0, roughness: 0.9 },
  markA: { color: '#F59E0B', emissive: '#F59E0B', emissiveIntensity: 0.45, metalness: 0, roughness: 0.5 },
  markB: { color: '#14B8A6', emissive: '#14B8A6', emissiveIntensity: 0.45, metalness: 0, roughness: 0.5 },
  target: { color: '#16A34A', emissive: '#16A34A', emissiveIntensity: 0.4, metalness: 0, roughness: 0.6 },
  start: { color: '#64748B', metalness: 0, roughness: 0.7 },
  miss: { color: '#DC2626', emissive: '#DC2626', emissiveIntensity: 0.5, metalness: 0, roughness: 0.6 },
  lineA: { color: '#F59E0B', emissive: '#F59E0B', emissiveIntensity: 0.5, metalness: 0, roughness: 0.5, transparent: true, opacity: 0.92 },
  lineB: { color: '#14B8A6', emissive: '#14B8A6', emissiveIntensity: 0.5, metalness: 0, roughness: 0.5, transparent: true, opacity: 0.92 },
  cross: { color: '#111827', emissive: '#F59E0B', emissiveIntensity: 0.35, metalness: 0, roughness: 0.5 },
} as const;
const k = BOARD.k, Z = (mm: number) => mm * k;
/** The hand on the machine (plan item P2-2), mm: the height of the peg's head and of the blade's holder off the paper, how far along the blade its target stands (toward mark B, away from the peg), and the radii. */
const HAND = { pegH: 10, pegR: 4.6, bladeH: 4, bladeAt: 26, bladeR: 6, dead: 6 } as const;
const pegScene = (): readonly [number, number] => { const p = pivotSession.get().peg; return [Z(p[0]), Z(p[1])]; };
const LEN = (a: readonly [number, number], b: readonly [number, number]) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const ANG = (a: readonly [number, number], b: readonly [number, number]) => Math.atan2(b[1] - a[1], b[0] - a[0]);

/** Everything that moves or is drawn on the paper, in the board's own frame (x right, y up the board, z off the paper), in scene units. */
function Machine() {
  const g = useMemo(() => {
    const blade = bladeGeometry(30), peg = pegGeometry();
    return {
      grid: gridGeometry(), holder: blade.holder, rubber: blade.rubber, arm: armGeometry(), markA: markGeometry(2.4, 6.1), markB: markGeometry(2.4, BLADE.rubberH + BLADE.holderH),
      pin: peg.pin, head: peg.head, start: outlineGeometry(30, 0.6, 0.15), target: outlineGeometry(30, 0.9, 0.2), ringA: ringGeometry(3.4, 4.8, 0.3), ringB: ringGeometry(3.4, 4.8, 0.3),
      bar: barGeometry(1.0, 0.5, 0.35), barMiss: barGeometry(1.0, 0.7, 0.5), dot: dotGeometry(3),
    };
  }, []);
  useEffect(() => () => { [g.grid.minor, g.grid.major, g.grid.axes, g.holder, g.rubber, g.arm, g.markA, g.markB, g.pin, g.head, g.start, g.target, g.ringA, g.ringB, g.bar, g.barMiss, g.dot].forEach(x => x.dispose()); }, [g]);
  const root = useRef<Group>(null), turning = useRef<Group>(null), arm = useRef<Group>(null), bladeG = useRef<Group>(null), pegG = useRef<Group>(null);
  const startG = useRef<Group>(null), targetG = useRef<Group>(null), ringA = useRef<Group>(null), ringB = useRef<Group>(null), missA = useRef<Group>(null), missB = useRef<Group>(null);
  const lineA = useRef<Group>(null), lineB = useRef<Group>(null), chordA = useRef<Group>(null), chordB = useRef<Group>(null), cross = useRef<Group>(null);
  useEffect(() => {
    root.current?.traverse(node => { const m = node as ThreeMesh; if (m.isMesh && !m.userData.flat) { m.castShadow = true; m.receiveShadow = true; } });
  }, []);
  useFrame(() => {
    const s = pivotSession.get(), c = caseOf(s.case), b = c.blade;
    const A1 = [b.A1[0] * MM, b.A1[1] * MM] as const, B1 = [b.B1[0] * MM, b.B1[1] * MM] as const, A2 = [b.A2[0] * MM, b.A2[1] * MM] as const, B2 = [b.B2[0] * MM, b.B2[1] * MM] as const;
    const place = (grp: Group | null, p: readonly [number, number], rot = 0, sx = 1) => { if (!grp) return; grp.position.set(Z(p[0]), Z(p[1]), 0); grp.rotation.z = rot; grp.scale.set(sx, 1, 1); };
    // The whole rigid assembly (arm and blade) turns about the peg through the share of the full turn the learner has made.
    const theta = (turnDeg(s.case) * Math.PI) / 180 * s.turn;
    place(turning.current, s.peg, theta);
    const toA = [A1[0] - s.peg[0], A1[1] - s.peg[1]] as const;
    if (arm.current) { arm.current.rotation.z = Math.atan2(toA[1], toA[0]); arm.current.scale.set(Math.max(Z(Math.hypot(toA[0], toA[1])), 1e-4), 1, 1); }
    place(bladeG.current, toA, ANG(A1, B1));
    place(pegG.current, s.peg);
    place(startG.current, A1, ANG(A1, B1));
    place(targetG.current, A2, ANG(A2, B2));
    place(ringA.current, A2); place(ringB.current, B2);
    // After the full turn: the red strips from where each mark landed to its target mark.
    const m = marksMm(s.case, s.peg, s.turn), full = s.turn >= 0.999;
    const strip = (grp: Group | null, p: readonly [number, number], q: readonly [number, number]) => {
      if (!grp) return; const l = LEN(p, q); grp.visible = full && l > 0.15; if (grp.visible) place(grp, p, ANG(p, q), Z(l));
    };
    strip(missA.current, m.A, A2); strip(missB.current, m.B, B2);
    // Show the centre lines: the line through the middle of each move at right angles to it, the move itself, and where the two lines cross.
    const lines = s.lines, mid = (p: readonly [number, number], q: readonly [number, number]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2] as const;
    const longLine = (grp: Group | null, p: readonly [number, number], q: readonly [number, number]) => { if (grp) { grp.visible = lines; place(grp, mid(p, q), ANG(p, q) + Math.PI / 2, Z(210)); grp.translateX(-0.5 * Z(210)); } };
    longLine(lineA.current, A1, A2); longLine(lineB.current, B1, B2);
    const chord = (grp: Group | null, p: readonly [number, number], q: readonly [number, number]) => { if (grp) { grp.visible = lines; place(grp, p, ANG(p, q), Z(LEN(p, q))); } };
    chord(chordA.current, A1, A2); chord(chordB.current, B1, B2);
    if (cross.current) { cross.current.visible = lines; const c0 = pivotMm(s.case); cross.current.position.set(Z(c0[0]), Z(c0[1]), Z(1)); }
  });
  const flat = { raycast: noHit, userData: { flat: true } } as const;
  return <group ref={root}>
    <mesh geometry={g.grid.minor} {...flat}><meshStandardMaterial {...material.gridMinor} /></mesh>
    <mesh geometry={g.grid.major} {...flat}><meshStandardMaterial {...material.gridMajor} /></mesh>
    <mesh geometry={g.grid.axes} {...flat}><meshStandardMaterial {...material.axes} /></mesh>
    {/* where the blade starts (grey) and where it has to end (green outline with a ring at each target mark) */}
    <group ref={startG}><mesh geometry={g.start} {...flat}><meshStandardMaterial {...material.start} /></mesh></group>
    <group ref={targetG}><mesh geometry={g.target} {...flat}><meshStandardMaterial {...material.target} /></mesh></group>
    <group ref={ringA}><mesh geometry={g.ringA} {...flat}><meshStandardMaterial {...material.markA} side={2} /></mesh></group>
    <group ref={ringB}><mesh geometry={g.ringB} {...flat}><meshStandardMaterial {...material.markB} side={2} /></mesh></group>
    {/* the arm and the blade are one rigid piece that turns about the peg */}
    <group ref={turning}>
      <group ref={arm}><mesh geometry={g.arm}><meshStandardMaterial {...material.arm} /></mesh></group>
      <group ref={bladeG}>
        <mesh geometry={g.holder}><meshStandardMaterial {...material.holder} /></mesh>
        <mesh geometry={g.rubber}><meshStandardMaterial {...material.rubber} /></mesh>
        <mesh geometry={g.markA}><meshStandardMaterial {...material.markA} /></mesh>
        <group position={[Z(30), 0, 0]}><mesh geometry={g.markB}><meshStandardMaterial {...material.markB} /></mesh></group>
        {/* an invisible target near the far end of the blade: the pointer's angle about the peg goes to the station's dragTurn, which turns the wiper as its slider does */}
        <group position={[Z(HAND.bladeAt), 0, Z(HAND.bladeH)]}><TurnGrab frame={root} pivot={pegScene} planeZ={Z(HAND.bladeH)} gripRadius={Z(HAND.bladeR)} deadRadius={Z(HAND.dead)}
          angle={() => { const s = pivotSession.get(); return turnDeg(s.case) * s.turn; }} onTurn={degrees => pivotSession.set(dragTurn(pivotSession.get(), degrees))} /></group>
      </group>
    </group>
    <group ref={pegG}>
      <mesh geometry={g.pin}><meshStandardMaterial {...material.brass} /></mesh>
      <mesh geometry={g.head}><meshStandardMaterial {...material.brass} /></mesh>
      {/* an invisible target on the peg's head: the pointer's point on the board goes to the station's setPeg, which keeps whole millimetres and the peg's range, as the two sliders do */}
      <group position={[0, 0, Z(HAND.pegH)]}><SlideGrab frame={root} planeZ={Z(HAND.pegH)} gripRadius={Z(HAND.pegR)} position={pegScene}
        onSlide={([x, y]) => pivotSession.set(setPeg(pivotSession.get(), x / k, y / k))} /></group>
    </group>
    {/* guides, in front of everything */}
    <group ref={missA} visible={false}><mesh geometry={g.barMiss} {...flat}><meshStandardMaterial {...material.miss} /></mesh></group>
    <group ref={missB} visible={false}><mesh geometry={g.barMiss} {...flat}><meshStandardMaterial {...material.miss} /></mesh></group>
    <group ref={lineA} visible={false}><mesh geometry={g.bar} {...flat}><meshStandardMaterial {...material.lineA} /></mesh></group>
    <group ref={lineB} visible={false}><mesh geometry={g.bar} {...flat}><meshStandardMaterial {...material.lineB} /></mesh></group>
    <group ref={chordA} visible={false}><mesh geometry={g.bar} {...flat}><meshStandardMaterial {...material.lineA} /></mesh></group>
    <group ref={chordB} visible={false}><mesh geometry={g.bar} {...flat}><meshStandardMaterial {...material.lineB} /></mesh></group>
    <group ref={cross} visible={false}><mesh geometry={g.dot} {...flat}><meshStandardMaterial {...material.cross} /></mesh></group>
  </group>;
}

function Board() {
  const casting = useBakedCasting({ glb: castingUrl, base: castingBaseUrl, orm: castingOrmUrl }, 'base');
  const footprint = useFootprint();
  const { invalidate } = useThree();
  // While paused the stage draws on demand, so any station change asks for one frame.
  useEffect(() => pivotSession.subscribe(() => invalidate()), [invalidate]);
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -0.3]} scale={[17, 12, 1]} raycast={noHit}><planeGeometry /><meshBasicMaterial map={footprint} transparent opacity={0.55} depthWrite={false} /></mesh>
    <primitive object={casting} scale={10} />
    <group position={[BOARD.pos[0], BOARD.pos[1], BOARD.pos[2]]} rotation={[BOARD_ROT, 0, 0]}><Machine /></group>
  </group>;
}

// Display envelope for orbit and fit, in the local machine frame. Includes clearance for moving parts.
const inspectionBox = { centre: [0, 5.3, -0.3], halfSize: [6.6, 5.4, 5.1] } as const;

export default function PlantScene() {
  useRung(); // the rung changes the lighting the stage supplies; the scene reads it through the casting and the shadow floor
  // The station camera (the view file): the one the backdrop was rendered with, plus the limited look-around the learner can switch on (ViewRig).
  return <><ViewRig home={HOME} box={inspectionBox} /><Backdrop url={plateUrl} plateAspect={VIEW.plateAspect} /><ShadowFloor /><Board /></>;
}
