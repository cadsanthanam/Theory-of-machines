// @vitest-environment jsdom
// The shared line plot (src/shared/charts): it places what it is given, labels both axes, and offers a text alternative and a slider.
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import type { LinePlotProps, PlotPoint } from '../../src/shared/charts/LinePlot';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { decimalsOf, niceStep, tickText, ticksOf } from '../../src/shared/charts/ticks';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });
const X = { name: 'Time', unit: 's', min: 0, max: 2 }, Y = { name: 'Displacement', unit: 'mm', min: -10, max: 10 };
const wave: PlotPoint[] = [[0, 10], [0.5, 0], [1, -10], [1.5, 0], [2, 10]];
const base: LinePlotProps = { x: X, y: Y, series: [{ name: 'This run', points: wave }], summary: 'Displacement against time.' };
const texts = (c: HTMLElement, axis: 'x' | 'y') => [...c.querySelectorAll(`[data-tick=${axis}]`)].map((t) => t.textContent);
const numbers = (d: string) => [...d.matchAll(/-?\d+(\.\d+)?/g)].map((m) => Number(m[0]));
const curve = (c: HTMLElement, name = 'This run') => c.querySelector(`[data-series="${name}"] path`)!.getAttribute('d')!;

describe('ticks', () => {
  it('chooses a round step and keeps the multiples inside the range', () => {
    expect([niceStep(2, 4), niceStep(75, 6), niceStep(1.6, 8), niceStep(0.003, 3), niceStep(4000, 5)]).toEqual([0.5, 20, 0.2, 0.001, 1000]);
    expect(ticksOf(-37.5, 37.5, 10)).toEqual([-30, -20, -10, 0, 10, 20, 30]);
    expect(ticksOf(0, 1.5708, 0.25)).toEqual([0, 0.25, 0.5, 0.75, 1, 1.25, 1.5]);
    expect(ticksOf(0, 0.3, 0.1)).toEqual([0, 0.1, 0.2, 0.3]);
  });
  it('writes each tick exactly, with a true minus sign and no minus zero', () => {
    expect([decimalsOf(0.25), decimalsOf(10), decimalsOf(2.5), decimalsOf(0.001)]).toEqual([2, 0, 1, 3]);
    expect([tickText(-30, 0), tickText(-0.0001, 2), tickText(0.5, 2)]).toEqual(['−30', '0.00', '0.50']);
  });
});

describe('LinePlot', () => {
  it('names both axes with their units, numbers them, and is described by the summary', () => {
    const { container } = render(<LinePlot {...base} />);
    expect(screen.getByRole('img', { name: 'Displacement against time.' })).toBeTruthy();
    expect(container.textContent).toContain('Time (s)');
    expect(container.textContent).toContain('Displacement (mm)');
    expect(texts(container, 'x')).toContain('1.00');
    expect(texts(container, 'y')).toEqual(['−10', '−5', '0', '5', '10']);
    expect(container.querySelector('[data-zero]')).toBeTruthy();
  });
  it('uses the step it is given', () => {
    const { container } = render(<LinePlot {...base} x={{ ...X, step: 0.25 }} />);
    expect(texts(container, 'x')).toEqual(['0.00', '0.25', '0.50', '0.75', '1.00', '1.25', '1.50', '1.75', '2.00']);
  });
  it('puts the points in proportion: the ends of the axes are the ends of the line', () => {
    const { container } = render(<LinePlot {...base} />), p = numbers(curve(container)), xs = p.filter((_, i) => i % 2 === 0), ys = p.filter((_, i) => i % 2 === 1);
    expect(xs[2]! - xs[0]!).toBeCloseTo(xs[4]! - xs[2]!, 1);
    expect(ys[1]).toBeCloseTo((ys[0]! + ys[2]!) / 2, 1);
    expect(ys[0]).toBeLessThan(ys[2]!); // up is positive
  });
  it('breaks the line at a gap and never joins across it', () => {
    const { container } = render(<LinePlot {...base} series={[{ name: 'This run', points: [[0, 0], [0.5, 1], null, [1.5, 2], [2, 3]] }]} />);
    expect(curve(container).match(/M/g)).toHaveLength(2);
  });
  it('draws reference lines with their labels, and dots where it is told', () => {
    const { container } = render(<LinePlot {...base} series={[{ name: 'This run', points: wave, dots: [[0, 10], [2, 10]] }]} lines={[{ axis: 'y', at: 5, label: 'limit' }, { axis: 'x', at: 1, label: 'half way' }]} />);
    expect(container.querySelectorAll('[data-line]')).toHaveLength(2);
    expect(container.textContent).toContain('limit');
    expect(container.textContent).toContain('half way');
    expect(container.querySelectorAll('[data-dot]')).toHaveLength(2);
  });
  it('draws a faint series thin and pale behind the others, in the legend too, keeping its dashes', () => {
    const { container } = render(<LinePlot {...base} series={[{ name: 'This run', points: wave }, { name: 'The run before', points: wave, faint: true, dots: [[0, 10]] }, { name: 'Third', points: wave }]} />);
    const drawn = [...container.querySelectorAll('[data-series]')];
    expect(drawn.map((g) => g.getAttribute('data-series'))).toEqual(['The run before', 'Third', 'This run']); // back to front
    expect(drawn.map((g) => g.hasAttribute('data-faint'))).toEqual([true, false, false]);
    const faint = drawn[0]!.querySelector('path')!, full = drawn[2]!.querySelector('path')!;
    expect(Number(faint.getAttribute('stroke-width'))).toBeLessThan(Number(full.getAttribute('stroke-width')));
    expect([faint.getAttribute('stroke-opacity'), full.getAttribute('stroke-opacity')]).toEqual(['0.55', null]);
    expect(faint.getAttribute('stroke-dasharray')).toBe('8 5');
    expect(drawn[0]!.querySelector('[data-dot]')!.getAttribute('fill-opacity')).toBe('0.55');
    const samples = [...container.querySelectorAll('.plot-legend line')];
    expect(samples.map((l) => l.getAttribute('stroke-opacity'))).toEqual([null, '0.55', null]);
  });
  it('moves a line label that would cover another one, and leaves labels that have room where they were', () => {
    const labels = (lines: LinePlotProps['lines']) => {
      const view = render(<LinePlot {...base} lines={lines!} />);
      const all = [...view.container.querySelectorAll('[data-line] text')].map((t) => {
        const x = Number(t.getAttribute('x')), y = Number(t.getAttribute('y')), w = t.textContent!.length * 7.4, end = t.getAttribute('text-anchor') === 'end';
        return { x0: end ? x - w : x, x1: end ? x : x + w, y0: y - 11, y1: y + 4, y };
      });
      view.unmount();
      return all;
    };
    const apart = (all: ReturnType<typeof labels>) => all.every((a, i) => all.slice(i + 1).every((b) => !(a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1)));
    const far = labels([{ axis: 'x', at: 0.4, label: 'first' }, { axis: 'x', at: 1.6, label: 'second' }, { axis: 'y', at: -5, label: 'limit' }]);
    expect(far[0]!.y).toBe(far[1]!.y); // both on the usual row
    for (const near of [
      [{ axis: 'x', at: 0.95, label: 'resonance' }, { axis: 'x', at: 1, label: 'natural frequency' }, { axis: 'x', at: 1.05, label: 'damped' }],
      [{ axis: 'y', at: 5, label: 'largest so far' }, { axis: 'y', at: 5.2, label: 'the limit' }, { axis: 'y', at: 4.8, label: 'mean torque' }],
      [{ axis: 'y', at: 9.8, label: 'static value' }, { axis: 'x', at: 1.95, label: 'end of range' }],
    ] as const) {
      const all = labels(near);
      expect(all).toHaveLength(near.length);
      expect(apart(all), near.map((l) => l.label).join(', ')).toBe(true);
    }
  });
  it('fills between the points and a level in two parts, above and below, and names them', () => {
    const { container } = render(<LinePlot {...base} areas={[{ points: wave, level: 0, above: 'more than the mean', below: 'less than the mean' }]} />);
    const above = container.querySelector('[data-side=above]')!, below = container.querySelector('[data-side=below]')!;
    expect(above.getAttribute('d')).toBe(below.getAttribute('d'));
    const clip = (el: Element) => container.querySelector(`[id="${el.getAttribute('clip-path')!.slice(5, -1)}"] rect`)!;
    const height = (el: Element) => Number(clip(el).getAttribute('height')), y = (el: Element) => Number(clip(el).getAttribute('y'));
    expect(height(above)).toBeCloseTo(height(below), 6); // the level is in the middle of the axis
    expect(y(above) + height(above)).toBeCloseTo(y(below), 6);
    expect(screen.getByRole('list', { name: 'Lines of the plot' }).textContent).toBe('more than the meanless than the mean');
  });
  it('shows a legend only when there is more than one line, and tells the lines apart without colour', () => {
    const one = render(<LinePlot {...base} />);
    expect(one.container.querySelector('.plot-legend')).toBeNull();
    one.unmount();
    const { container } = render(<LinePlot {...base} series={[{ name: 'This run', points: wave }, { name: 'The run before', points: wave }]} />);
    expect(screen.getAllByRole('listitem').map((l) => l.textContent)).toEqual(['This run', 'The run before']);
    const dash = (name: string) => container.querySelector(`[data-series="${name}"] path`)!.getAttribute('stroke-dasharray');
    expect(dash('This run')).toBeNull();
    expect(dash('The run before')).toBeTruthy();
  });
  it('marks the cursor with the values it is given, and moves it with a slider only when asked', () => {
    const still = render(<LinePlot {...base} cursor={{ x: 0.5, ys: [0] }} />);
    expect(still.container.querySelector('[data-cursor] circle')).toBeTruthy();
    expect(screen.queryByRole('slider')).toBeNull();
    still.unmount();
    const onMove = vi.fn();
    render(<LinePlot {...base} cursor={{ x: 0.5, onMove, step: 0.01, label: 'Time of the mark', text: '0.50 seconds' }} />);
    const slider = screen.getByRole('slider', { name: 'Time of the mark' }) as HTMLInputElement;
    expect([slider.min, slider.max, slider.step, slider.value, slider.getAttribute('aria-valuetext')]).toEqual(['0', '2', '0.01', '0.5', '0.50 seconds']);
    fireEvent.change(slider, { target: { value: '0.75' } });
    expect(onMove).toHaveBeenCalledWith(0.75);
  });
  it('keeps every tick label inside a narrow plot and leaves room between them', () => {
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ width: 270 } as DOMRect);
    const { container } = render(<LinePlot {...base} x={{ ...X, max: 1.5708, step: 0.25 }} y={{ ...Y, min: -37.5, max: 37.5, step: 10 }} height={200} />);
    const marks = [...container.querySelectorAll('[data-tick=x]')].map((t) => ({ x: Number(t.getAttribute('x')), w: t.textContent!.length * 7.4 }));
    expect(marks.length).toBeGreaterThan(2);
    marks.forEach((m, i) => { expect(m.x - m.w / 2).toBeGreaterThanOrEqual(0); expect(m.x + m.w / 2).toBeLessThanOrEqual(270); if (i) expect(m.x - m.w / 2).toBeGreaterThan(marks[i - 1]!.x + marks[i - 1]!.w / 2); });
    expect(container.querySelectorAll('.plot-grid line').length).toBeGreaterThanOrEqual(14); // gridlines stay when labels thin out
  });
});

describe('PlotTable', () => {
  it('gives the exact values with headed columns and rows, in a box the keyboard can reach', () => {
    render(<PlotTable caption="Values along the time axis" columns={['t (s)', 'x (mm)']} rows={[['0.00', '20.0'], ['0.05', '10.8']]} />);
    expect(screen.getByRole('region', { name: 'Values along the time axis' }).getAttribute('tabindex')).toBe('0');
    expect(screen.getAllByRole('columnheader').map((c) => c.textContent)).toEqual(['t (s)', 'x (mm)']);
    expect(screen.getAllByRole('rowheader').map((c) => c.textContent)).toEqual(['0.00', '0.05']);
  });
});
