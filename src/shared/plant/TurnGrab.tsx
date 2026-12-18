// An invisible handle on a turning part of the machine: the learner takes hold of it with mouse, pen or finger and turns the part about its pivot
// (docs/CH01_AUDIT_AND_MASTER_BUILD_PLAN.md, plan item P2-1). Mount it inside the group that carries the grip (a crank pin, a handle end).
// PlaneGrab finds the pointer's point on the mechanism plane; this file turns it into an angle about the pivot and hands that to `onTurn`.
// It owns no model and no state of the station: the angle goes to the station's own turnTo, exactly as the slider's value does (chapter SSOT X3).
import { useRef } from 'react';
import type { RefObject } from 'react';
import type { Object3D } from 'three';
import { PlaneGrab } from './PlaneGrab';
import { angleAbout, dragTo, startGrab } from './drag';
import type { Grab, Vec2 } from './drag';

export interface TurnGrabProps {
  /** The group whose frame the mechanism is flat in: `pivot` and `planeZ` are given in it. */
  frame: RefObject<Object3D | null>;
  /** The pivot the part turns about, in that frame. A function when the pivot itself can be moved (the peg of station 8). */
  pivot: Vec2 | (() => Vec2);
  /** The plane the grip moves in, z in that frame. */
  planeZ: number;
  /** Radius of the visible grip, in scene units. The target is never smaller, and is grown to at least 44 px on screen. */
  gripRadius: number;
  /** Closer to the pivot than this the pointer gives no angle. */
  deadRadius: number;
  /** The part's angle now, in degrees. */
  angle: () => number;
  /** Turn the part to this angle (0 to 360). The station decides what that does. */
  onTurn: (degrees: number) => void;
}

export function TurnGrab({ frame, pivot, planeZ, gripRadius, deadRadius, angle, onTurn }: TurnGrabProps) {
  const grab = useRef<Grab | null>(null);
  /** The pointer's angle about the pivot, on the mechanism plane. */
  const pointerDeg = (point: Vec2): number | null => angleAbout(typeof pivot === 'function' ? pivot() : pivot, point, deadRadius);
  return <PlaneGrab frame={frame} planeZ={planeZ} gripRadius={gripRadius}
    onGrab={point => { const at = pointerDeg(point); if (at === null) return false; grab.current = startGrab(angle(), at); return true; }}
    onDrag={point => { const at = pointerDeg(point); if (at !== null && grab.current) onTurn(dragTo(grab.current, at)); }} />;
}
