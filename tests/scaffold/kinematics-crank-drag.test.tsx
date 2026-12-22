// @vitest-environment jsdom
// The crank-pin drag of the shared crank hook (src/shared/kinematics/useCrank.ts; chapter SSOT KV3): every move between press and
// release sets the angle of the pointer about the crank shaft, and the last move is the angle that stays, however fast the release
// follows it. The browser tests of K02 to K07 read this angle from the slider; they must wait for it to be drawn (22 December 2026:
// one read straight after the release was too early in WebKit, with the hook correct).
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useCrank } from '../../src/shared/kinematics/useCrank';

// jsdom has no SVG geometry. The stage here is 2 screen pixels per stage unit with its origin at screen (500, 300).
interface M { a: number; d: number; e: number; f: number; inverse(): M }
const matrix = (a: number, d: number, e: number, f: number): M => ({ a, d, e, f, inverse: () => matrix(1 / a, 1 / d, -e / a, -f / d) });
class Point { constructor(readonly x: number, readonly y: number) {} matrixTransform(m: M) { return new Point(m.a * this.x + m.e, m.d * this.y + m.f); } }
const svgProto = SVGElement.prototype as unknown as { getScreenCTM: (() => M) | undefined }, g = globalThis as unknown as { DOMPoint: unknown };
const own = { ctm: svgProto.getScreenCTM, point: g.DOMPoint };
const captured: string[] = [];
beforeEach(() => { svgProto.getScreenCTM = () => matrix(2, 2, 500, 300); g.DOMPoint = Point; captured.length = 0; });
afterEach(() => { cleanup(); svgProto.getScreenCTM = own.ctm; g.DOMPoint = own.point; });

function Lab({ pivot }: { pivot?: readonly [number, number] }) {
  const crank = useCrank({ startDeg: 0, playDegPerS: 90, stageW: 400, ...(pivot ? { pivot } : {}) });
  return <><svg ref={crank.svg}><circle data-testid="hit" {...crank.handle}
    ref={(node) => { if (!node) return; const el = node as unknown as { setPointerCapture: (id: number) => void; releasePointerCapture: (id: number) => void }; el.setPointerCapture = (id) => { captured.push('set ' + id); }; el.releasePointerCapture = (id) => { captured.push('release ' + id); }; }} /></svg>
    <output data-testid="deg">{crank.deg}</output><output data-testid="touched">{String(crank.touched)}</output><output data-testid="playing">{String(crank.playing)}</output>
    <button onClick={crank.toggle}>Play</button></>;
}
const hit = () => screen.getByTestId('hit'), deg = () => +screen.getByTestId('deg').textContent!;
// screen position of the point at radius 72 stage units and the given angle (y up) about a pivot in stage units
const at = (angle: number, pivot: readonly [number, number] = [0, 0]) => ({ pointerId: 7, clientX: 500 + 2 * (pivot[0] + 72 * Math.cos(angle * Math.PI / 180)), clientY: 300 + 2 * (pivot[1] - 72 * Math.sin(angle * Math.PI / 180)) });

describe('crank-pin drag of the shared crank hook', () => {
  it('a press, six moves and the release in one burst leave the crank at the last move', () => {
    render(<Lab />);
    // one act: nothing is rendered between the events, as when a browser delivers them faster than React renders
    act(() => {
      fireEvent.pointerDown(hit(), at(0));
      for (const a of [15, 30, 45, 60, 75, 90]) fireEvent.pointerMove(hit(), at(a));
      fireEvent.pointerUp(hit(), at(90));
    });
    expect(deg()).toBe(90);
    expect(screen.getByTestId('touched').textContent).toBe('true');
    expect(captured).toEqual(['set 7', 'release 7']);
  });

  it('moves turn the crank only between a press and its release or cancel', () => {
    render(<Lab />);
    fireEvent.pointerMove(hit(), at(40));
    expect(deg()).toBe(0);
    fireEvent.pointerDown(hit(), at(0)); fireEvent.pointerMove(hit(), at(200)); fireEvent.pointerUp(hit(), at(200));
    expect(deg()).toBe(200);
    fireEvent.pointerMove(hit(), at(10));
    expect(deg()).toBe(200);
    fireEvent.pointerDown(hit(), at(200)); fireEvent.pointerMove(hit(), at(300)); fireEvent.pointerCancel(hit(), at(300)); fireEvent.pointerMove(hit(), at(20));
    expect(deg()).toBe(300);
    expect(captured).toEqual(['set 7', 'release 7', 'set 7', 'release 7']);
  });

  it('the angle is taken about the given crank shaft, and a press stops Play', () => {
    const pivot = [0, -150] as const;
    render(<Lab pivot={pivot} />);
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    expect(screen.getByTestId('playing').textContent).toBe('true');
    fireEvent.pointerDown(hit(), at(0, pivot));
    expect(screen.getByTestId('playing').textContent).toBe('false');
    fireEvent.pointerMove(hit(), at(135, pivot)); fireEvent.pointerUp(hit(), at(135, pivot));
    expect(deg()).toBe(135);
  });
});
