import { describe, expect, it } from 'vitest';
import { clampOffset, keyMove, STEP, BIG_STEP } from '../../src/shared/plant/panelDrag';

const host = { left: 100, top: 50, width: 800, height: 500 };
const base = { left: 580, top: 130, width: 300, height: 260 }; // the panel where the layout puts it, before any shift

describe('moving the floating panel', () => {
  it('leaves a shift that keeps the panel on the stage as it is', () => {
    expect(clampOffset({ x: -200, y: 40 }, base, host)).toEqual({ x: -200, y: 40 });
  });
  it('stops the panel at each edge of the stage, with a little room to spare', () => {
    const far = (x: number, y: number) => clampOffset({ x, y }, base, host, 6);
    expect(far(-5000, 0).x + base.left).toBe(host.left + 6);
    expect(far(5000, 0).x + base.left + base.width).toBe(host.left + host.width - 6);
    expect(far(0, -5000).y + base.top).toBe(host.top + 6);
    expect(far(0, 5000).y + base.top + base.height).toBe(host.top + host.height - 6);
  });
  it('centres a panel that is larger than the stage', () => {
    const o = clampOffset({ x: 999, y: 999 }, { left: 0, top: 0, width: 900, height: 600 }, host, 6);
    expect(o.x + 0).toBeCloseTo(host.left + (host.width - 900) / 2, 6);
    expect(o.y).toBeCloseTo(host.top + (host.height - 600) / 2, 6);
  });
  it('moves by the arrow keys, further with Shift, and Home puts it back', () => {
    expect(keyMove('ArrowLeft', false, { x: 0, y: 0 })).toEqual({ x: -STEP, y: 0 });
    expect(keyMove('ArrowDown', true, { x: 5, y: 5 })).toEqual({ x: 5, y: 5 + BIG_STEP });
    expect(keyMove('Home', false, { x: 80, y: -40 })).toEqual({ x: 0, y: 0 });
    expect(keyMove('a', false, { x: 0, y: 0 })).toBeNull();
  });
});
