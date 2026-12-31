// @vitest-environment jsdom
// The motion at and past a lined-up pose (work package WP-10, card C1-28), against a reference that imports nothing from the topic.
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { queryAt, roles, runOf } from '../model';
import { inLineAt, isOpen, onward, otherWay, travel } from '../motion';
import type { Direction } from '../motion';
import { TryFourBar, inputOf, lengthSets } from '../TryFourBar';
import { linkName } from '../experimentCase';
import { inLineAngles, pinsAt } from './motion-reference.mjs';

const DEG = Math.PI / 180, TAU = 2 * Math.PI, CHANGE = [40, 60, 60, 80] as const;
const cases = lengthSets.flatMap(s => [1, 2, 3, 4].map(ground => ({ mm: s.mm, ground, name: `${s.mm.join(', ')} mm, link ${ground} fixed` })));
const mmOf = (c: { mm: readonly number[]; ground: number }) => { const r = roles(inputOf(c.mm, c.ground)); return [r.g, r.a, r.b, r.c] as [number, number, number, number]; };
const gap = (p: readonly [number, number], q: readonly [number, number]) => Math.hypot(p[0] - q[0], p[1] - q[1]);
/** The model's pins in mm at an angle, on one assembly. */
const shown = (c: { mm: readonly number[]; ground: number }, theta: number, branch: Direction) => {
  const q = queryAt(inputOf(c.mm, c.ground, branch), ((theta % TAU) + TAU) % TAU);
  if (!q.A || !q.B) throw new Error(`${q.status} at ${theta / DEG}`);
  return { A: q.A, B: q.B };
};

describe('where the motion stops', () => {
  it.each(cases)('$name: at every in-line angle of the reference and nowhere else', c => {
    const run = runOf(inputOf(c.mm, c.ground)), want = inLineAngles(...mmOf(c));
    const met: number[] = [];
    for (const [s] of run.domain!.intervals) { // go up from inside each arc until the motion stops, or once round
      let at = s + 0.3; const down = travel(run, at, -TAU);
      if (down.stopped) met.push(down.theta);
      for (let i = 0; i < 720; i++) { const n = travel(run, at, 1 * DEG); at = n.theta; if (n.stopped) { met.push(at); break; } }
    }
    const got = [...new Set(met.map(t => ((t / DEG) % 360).toFixed(6)))].map(Number).sort((x, y) => x - y);
    if (want.length === 0) { expect(got).toEqual([]); return; }
    for (const t of got) expect(Math.min(...want.map(w => Math.abs(w - t)))).toBeLessThan(1e-5);
    for (const w of want) expect(inLineAt(run, w * DEG), `${w}`).not.toBeNull();
    for (let k = 0; k < 360; k += 7) if (want.every(w => Math.abs(w - k) > 0.01)) expect(inLineAt(run, k * DEG)).toBeNull();
  });
  it('40, 60, 60 and 80 mm: one change point for each fixed link; with the second 60 mm link fixed there are two limits as well', () => {
    const kinds = [1, 2, 3, 4].map(ground => { const run = runOf(inputOf(CHANGE, ground)); return inLineAngles(...mmOf({ mm: CHANGE, ground })).map(w => [Math.round(w), inLineAt(run, w * DEG)]); });
    expect(kinds[0]).toEqual([[0, 'change-point']]); expect(kinds[1]).toEqual([[0, 'change-point']]); expect(kinds[3]).toEqual([[180, 'change-point']]);
    expect(kinds[2]!.map(k => k[1])).toEqual(['change-point', 'limit', 'limit']);
  });
  it('a big step does not jump over the pose, a turn over the seam ends at 0 or 360, and a limit is not passed', () => {
    const run = runOf(inputOf(CHANGE, 4));
    expect(travel(run, 170 * DEG, 100 * DEG)).toEqual({ theta: Math.PI, stopped: 'change-point' });
    expect(travel(run, Math.PI, 5 * DEG).theta).toBeCloseTo(185 * DEG, 12); // and it can be left
    const seam = runOf(inputOf(CHANGE, 1));
    expect(travel(seam, 359 * DEG, 5 * DEG)).toEqual({ theta: TAU, stopped: 'change-point' });
    expect(travel(seam, 1 * DEG, -5 * DEG)).toEqual({ theta: 0, stopped: 'change-point' });
    expect(travel(seam, TAU, 5 * DEG).theta).toBeCloseTo(5 * DEG, 12);
    const rock = runOf(inputOf([30, 60, 70, 80], 3)), stop = travel(rock, 50 * DEG, 90 * DEG);
    expect(stop.stopped).toBe('limit');
    expect(travel(rock, stop.theta, 5 * DEG)).toEqual(stop);
    expect([isOpen(rock, stop.theta, 1), isOpen(rock, stop.theta, -1), onward(rock, stop.theta, 1)]).toEqual([false, true, -1]);
    expect(otherWay(rock, { theta: 50 * DEG, branch: 1, dir: 1 })).toBeNull();
  });
});

describe('every joint stays connected through the pose, on both ways on', () => {
  const inLineCases = cases.flatMap(c => inLineAngles(...mmOf(c)).flatMap(w => ([1, -1] as const).flatMap(dir => ([1, -1] as const).map(from => ({ ...c, w, dir, from, title: `${c.name}, ${w.toFixed(1)} degrees, going ${dir > 0 ? 'up' : 'down'}, from shape ${from}` })))))
    .filter(c => isOpen(runOf(inputOf(c.mm, c.ground)), c.w * DEG, -c.dir as Direction)); // it can be reached that way
  it('covers limits and change points', () => { expect(inLineCases.length).toBeGreaterThan(40); });
  it.each(inLineCases.map(c => [c.title, c] as const))('%s', (_, c) => {
    const run = runOf(inputOf(c.mm, c.ground)), [g, a, b, k] = mmOf(c), start = c.w * DEG - c.dir * 4 * DEG;
    const stop = travel(run, ((start % TAU) + TAU) % TAU, c.dir * 10 * DEG);
    expect(stop.stopped).not.toBeNull();
    const other = otherWay(run, { theta: stop.theta, branch: c.from, dir: c.dir })!;
    expect(other.branch).toBe(-c.from);
    const pose = shown(c, stop.theta, c.from);
    expect(gap(pose.B, shown(c, stop.theta, other.branch).B)).toBeLessThan(1e-6); // changing shape moves nothing
    for (const way of [{ branch: c.from, dir: onward(run, stop.theta, c.dir) }, other]) {
      let last = Infinity;
      for (const step of [3, 1, 0.1, 1e-2, 1e-3, 1e-4]) {
        const next = travel(run, stop.theta, way.dir * step * DEG);
        expect(next.stopped).toBeNull();
        const p = shown(c, next.theta, way.branch), want = pinsAt(g, a, b, k, next.theta, way.branch);
        expect(gap(p.A, want.A)).toBeLessThan(1e-6); expect(gap(p.B, want.B)).toBeLessThan(1e-4);
        expect(gap(p.A, [0, 0])).toBeCloseTo(a, 6); expect(gap(p.A, p.B)).toBeCloseTo(b, 6); expect(gap(p.B, [g, 0])).toBeCloseTo(k, 6);
        const moved = gap(p.B, pose.B);
        expect(moved).toBeLessThan(last); last = moved; // B closes in on the lined-up pose: no jump
      }
      expect(last).toBeLessThan(0.2);
    }
  });
  /** Total turn and range of the coupler's direction (degrees) over many moves that always carry on the other way. */
  const couplerTurn = (mm: readonly number[], ground: number) => {
    const c = { mm, ground }, run = runOf(inputOf(mm, ground));
    let at = { theta: run.domain!.intervals[0]![0] + 0.2, branch: 1 as Direction, dir: 1 as Direction }, before: number | null = null, total = 0, low = 0, high = 0;
    for (let i = 0; i < 6000; i++) {
      const p = shown(c, at.theta, at.branch), dirn = Math.atan2(p.B[1] - p.A[1], p.B[0] - p.A[0]);
      if (before !== null) { total += Math.atan2(Math.sin(dirn - before), Math.cos(dirn - before)); low = Math.min(low, total); high = Math.max(high, total); }
      before = dirn;
      const n = travel(run, at.theta, at.dir * 0.25 * DEG);
      at = { ...at, theta: n.theta };
      if (n.stopped) at = { theta: n.theta, ...otherWay(run, at)! };
    }
    return (high - low) / DEG;
  };
  it('the coupler of the double-rocker turns all the way round this way, and the coupler of a loop that fails the rule does not', () => {
    expect(couplerTurn([30, 60, 70, 80], 3)).toBeGreaterThan(360);
    for (const g of [1, 2, 3, 4]) expect(couplerTurn([40, 50, 60, 80], g)).toBeLessThan(360);
  });
});

describe('the Experiment', () => {
  let frames: FrameRequestCallback[] = [], now = 0;
  beforeEach(() => { frames = []; now = 1000; vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => frames.push(f)); vi.stubGlobal('cancelAnimationFrame', () => { frames = []; }); });
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
  const tick = (n: number) => { for (let i = 0; i < n; i++) act(() => { const run = frames; frames = []; now += 50; for (const f of run) f(now); }); };
  const handle = () => screen.getByLabelText<HTMLInputElement>('Handle: input angle');
  const button = () => screen.queryByRole('button', { name: 'Carry on the other way' });
  const shape = () => screen.getByTestId('fb-shape').textContent;
  const open = (set: string, ground: string) => { render(<MemoryRouter><TryFourBar /></MemoryRouter>); fireEvent.change(screen.getByLabelText('Change the lengths'), { target: { value: set } }); fireEvent.change(screen.getByLabelText('Fixed link'), { target: { value: ground } }); };
  it('offers 40, 60, 60, 80 mm and tells the two 60 mm links apart', () => {
    open('change', '4');
    expect(screen.getByTestId('fb-class').textContent).toBe('the links can all line up (change point)');
    expect(screen.getByTestId('fb-change').textContent).toContain('change point');
    expect([0, 1, 2, 3].map(i => linkName(CHANGE, i))).toEqual(['40 mm', '60 mm, next to the 40 mm link', '60 mm, next to the 80 mm link', '80 mm']);
    expect(button()).toBeNull();
  });
  it('Play stops at the change point; the button goes on in the other shape, Play in the same one; Reset returns to the opening shape', () => {
    open('change', '4');
    fireEvent.change(handle(), { target: { value: '170' } });
    fireEvent.click(screen.getByRole('button', { name: 'Play' })); tick(60);
    expect(Number(handle().value)).toBe(180);
    expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy();
    expect(screen.getByTestId('observation').textContent).toContain('two ways on');
    fireEvent.click(screen.getByRole('button', { name: 'Play' })); tick(6);
    expect(Number(handle().value)).toBeGreaterThan(180); expect(shape()).toBe('the opening shape');
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    fireEvent.change(handle(), { target: { value: '100' } }); // back over the pose: it stops there again
    expect(Number(handle().value)).toBe(180);
    fireEvent.click(button()!);
    expect(document.activeElement).toBe(handle()); expect(shape()).toBe('the other shape'); tick(6);
    expect(Number(handle().value)).toBeLessThan(180); expect(button()).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(shape()).toBe('the opening shape');
  });
  it('at a limit both Play and the button go back; only the button changes the shape', () => {
    open('grashof', '3');
    fireEvent.change(handle(), { target: { value: '100' } });
    const edge = Number(handle().value);
    expect(screen.getByTestId('observation').textContent).toContain('as far as the handle can go');
    fireEvent.click(button()!); tick(6);
    expect(Number(handle().value)).toBeLessThan(edge); expect(shape()).toBe('the other shape');
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    fireEvent.change(handle(), { target: { value: '100' } });
    fireEvent.click(screen.getByRole('button', { name: 'Play' })); tick(6);
    expect(Number(handle().value)).toBeLessThan(edge); expect(shape()).toBe('the other shape');
  });
  it('one drag is held at the pose until the pointer is let go, and may go back; a key held down stops there too', () => {
    open('change', '4');
    fireEvent.change(handle(), { target: { value: '170' } });
    fireEvent.pointerDown(handle());
    for (const v of ['190', '200']) { fireEvent.change(handle(), { target: { value: v } }); expect(Number(handle().value)).toBe(180); }
    fireEvent.change(handle(), { target: { value: '175' } }); expect(Number(handle().value)).toBe(175);
    fireEvent.change(handle(), { target: { value: '185' } }); expect(Number(handle().value)).toBe(180);
    expect(fireEvent.keyDown(handle(), { key: 'ArrowRight', repeat: true })).toBe(false);
    expect(fireEvent.keyDown(handle(), { key: 'ArrowRight' })).toBe(true);
    fireEvent.pointerUp(window);
    fireEvent.change(handle(), { target: { value: '185' } }); expect(Number(handle().value)).toBe(185);
  });
});
