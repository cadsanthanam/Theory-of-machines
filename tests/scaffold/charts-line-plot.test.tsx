// @vitest-environment jsdom
// The shared line plot (src/shared/charts): it places what it is given, labels both axes, and offers a text alternative and a slider.
import { readFileSync } from 'node:fs';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LinePlot } from '../../src/shared/charts/LinePlot';
import type { LinePlotProps, PlotPoint } from '../../src/shared/charts/LinePlot';
import { PlotTable } from '../../src/shared/charts/PlotTable';
import { decimalsOf, logTicksOf, niceStep, tickText, ticksOf } from '../../src/shared/charts/ticks';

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
    expect([faint.getAttribute('stroke-opacity'), full.getAttribute('stroke-opacity')]).toEqual(['0.8', null]);
    expect(faint.getAttribute('stroke-dasharray')).toBe('8 5');
    expect(drawn[0]!.querySelector('[data-dot]')!.getAttribute('fill-opacity')).toBe('0.8');
    const samples = [...container.querySelectorAll('.plot-legend line')];
    expect(samples.map((l) => l.getAttribute('stroke-opacity'))).toEqual([null, '0.8', null]);
  });
  it('keeps every faint line colour at 3 to 1 or better against the stage, in both themes', () => {
    const { container } = render(<LinePlot {...base} series={[0, 1, 2, 3].map((i) => ({ name: `Line ${i}`, points: wave, faint: true }))} />);
    const drawn = [...container.querySelectorAll('[data-series] path')];
    const css = readFileSync('src/shared/design.css', 'utf8');
    const blocks = [/:root \{([^}]*)\}/.exec(css)![1]!, /:root\[data-theme=dark\] \{([^}]*)\}/.exec(css)![1]!];
    const rgb = (block: string, token: string) => new RegExp(`${token}:#([0-9A-Fa-f]{6})`).exec(block)![1]!.match(/../g)!.map((h) => parseInt(h, 16));
    const light = (c: number[]) => c.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, k) => sum + v * [0.2126, 0.7152, 0.0722][k]!, 0);
    for (const block of blocks) for (const path of drawn) {
      const token = path.getAttribute('stroke')!.slice(4, -1), alpha = Number(path.getAttribute('stroke-opacity'));
      const stage = rgb(block, '--stage'), seen = rgb(block, token).map((v, k) => alpha * v + (1 - alpha) * stage[k]!);
      const [hi, lo] = [light(seen), light(stage)].sort((a, b) => b - a) as [number, number];
      expect((hi + 0.05) / (lo + 0.05), token).toBeGreaterThanOrEqual(3);
    }
  });
  it('keeps each number of a table whole, whatever the page around it breaks', () => {
    // The style sheet is not loaded here, so the rule itself is read; the layout is checked in a browser.
    expect(readFileSync('src/shared/charts/charts.css', 'utf8')).toMatch(/\.plot-table\{[^}]*overflow-wrap:normal/);
  });
  it('shows the values it is given in a closed block under the picture, and nothing when given none', () => {
    const without = render(<LinePlot {...base} />);
    expect(without.container.querySelector('details')).toBeNull();
    without.unmount();
    const { container } = render(<LinePlot {...base} table={{ caption: 'Positions of the mass', columns: ['t (s)', 'x (mm)'], rows: [['0.00', '20.0']] }} />);
    const block = container.querySelector('details')!;
    expect(block.open).toBe(false);
    expect(block.querySelector('summary')!.textContent).toBe('Table of values');
    expect(block.querySelector('caption')!.textContent).toBe('Positions of the mass');
    expect([...block.querySelectorAll('tbody tr > *')].map((c) => c.textContent)).toEqual(['0.00', '20.0']);
    expect(container.querySelector('.plot-svg')!.compareDocumentPosition(block) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it('has a slider that says the position with the unit of the axis when the caller gives no words', () => {
    const said = (props: Partial<LinePlotProps>) => {
      const view = render(<LinePlot {...base} {...props} />), text = screen.getByRole('slider').getAttribute('aria-valuetext');
      view.unmount();
      return text;
    };
    const onMove = () => {};
    expect(said({ cursor: { x: 0.5, onMove } })).toBe('0.50 s');
    expect(said({ cursor: { x: 0.57, onMove, step: 0.01 } })).toBe('0.57 s');
    expect(said({ x: { name: 'Frequency ratio', min: 0, max: 3 }, cursor: { x: 1.5, onMove, step: 0.5 } })).toBe('1.5');
    expect(said({ x: { name: 'Speed', unit: 'rev/min', min: -90, max: 1200 }, cursor: { x: -30, onMove, step: 10 } })).toBe('−30 rev/min');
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
  it('centres a long x title in the drawing where centring it on the plot would reach past the right edge', () => {
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ width: 270 } as DOMRect);
    const at = (name: string) => {
      const view = render(<LinePlot {...base} x={{ name, min: 0, max: 2 }} />), x = Number([...view.container.querySelectorAll('.plot-title')].pop()!.getAttribute('x'));
      view.unmount();
      return x;
    };
    expect(at('Degrees: 720° = one cycle, two turns')).toBe(135);
    expect(at('Time (s)')).toBeGreaterThan(135); // a title with room stays over the middle of the plot
  });
  // Lessons that stack plots over one angle axis move a plot with shorter labels in by 7.4 px a character (D02, D03 and D06).
  it('starts the plot 7.4 px further in for each character of the longest label of the vertical axis', () => {
    const start = (max: number) => {
      const view = render(<LinePlot {...base} y={{ name: 'Torque', min: 0, max }} />), x = Number(view.container.querySelector('.plot-axis line')!.getAttribute('x1'));
      view.unmount();
      return x;
    };
    expect(start(2000) - start(500)).toBeCloseTo(7.4, 6);
  });
  // What the browsers set at 13 px: a digit or a minus sign 8.43 px, and Firefox's box round a text 1.1 px more at each end.
  it('leaves long tick labels the room that every engine gives them', () => {
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ width: 270 } as DOMRect);
    const { container } = render(<LinePlot {...base} x={{ name: 'Angle', min: 0, max: 14400, step: 3600 }} y={{ name: 'Torque', min: -10000, max: 10000, step: 5000 }} />);
    const wide = (t: Element) => [...t.textContent!].reduce((sum, c) => sum + (c === '.' ? 3.5 : 8.43), 0) + 2.2;
    const down = [...container.querySelectorAll('[data-tick=y]')], across = [...container.querySelectorAll('[data-tick=x]')];
    expect(down.map((t) => t.textContent)).toContain('−10000');
    for (const t of down) expect(Number(t.getAttribute('x')) - wide(t), t.textContent!).toBeGreaterThanOrEqual(0);
    across.forEach((t, i) => {
      const at = Number(t.getAttribute('x'));
      expect(at - wide(t) / 2, t.textContent!).toBeGreaterThanOrEqual(0);
      expect(at + wide(t) / 2, t.textContent!).toBeLessThanOrEqual(270);
      if (i) expect(at - wide(t) / 2).toBeGreaterThan(Number(across[i - 1]!.getAttribute('x')) + wide(across[i - 1]!) / 2);
    });
  });
});

describe('PlotTable', () => {
  it('gives the exact values with headed columns and rows, in a box the keyboard can reach', () => {
    render(<PlotTable caption="Values along the time axis" columns={['t (s)', 'x (mm)']} rows={[['0.00', '20.0'], ['0.05', '10.8']]} />);
    expect(screen.getByRole('region', { name: 'Values along the time axis' }).getAttribute('tabindex')).toBe('0');
    expect(screen.getAllByRole('columnheader').map((c) => c.textContent)).toEqual(['t (s)', 'x (mm)']);
    expect(screen.getAllByRole('rowheader').map((c) => c.textContent)).toEqual(['0.00', '0.05']);
    const caption = document.querySelector('table caption')!;
    expect(caption.textContent).toBe('Values along the time axis'); // printed, not only an aria-label
  });
});

describe('a logarithmic axis, a second row under x, and dots that can be chosen', () => {
  const LOG: LinePlotProps = { x: { name: 'r', min: 0.1, max: 10, scale: 'log' }, y: { name: 'TR', min: 0.01, max: 10, scale: 'log' }, summary: 'TR against r.',
    series: [{ name: 'This run', points: [[0.1, 1], [1, 10], [10, 0.01]] }] };
  it('lists 1, 2 and 5 times each power of ten', () => {
    expect(logTicksOf(0.1, 10)).toEqual([0.1, 0.2, 0.5, 1, 2, 5, 10]);
    expect(logTicksOf(0.01, 10)).toEqual([0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10]);
    expect([logTicksOf(0, 10), logTicksOf(10, 1)]).toEqual([[], []]);
  });
  it('places equal ratios at equal distances and numbers them', () => {
    const { container } = render(<LinePlot {...LOG} />);
    expect(texts(container, 'x')).toEqual(['0.1', '0.2', '0.5', '1', '2', '5', '10']);
    const [x0, , x1, , x2] = numbers(curve(container));
    expect(x1! - x0!).toBeCloseTo(x2! - x1!, 1);
    const [, y0, , y1, , y2] = numbers(curve(container));
    expect(y0! - y1!).toBeCloseTo((y2! - y1!) / 3, 1); // 1, 10 and 0.01: one power of ten up, three down
  });
  it('numbers only the powers of ten where there is no room, and breaks the line at zero', () => {
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ width: 200 } as DOMRect);
    const { container } = render(<LinePlot {...LOG} x={{ name: 'r', min: 0.01, max: 100, scale: 'log' }} series={[{ name: 'This run', points: [[0, 1], [0.1, 1], [1, 0], [10, 1]] }]} />);
    expect(texts(container, 'x')).toEqual(['0.01', '0.1', '1', '10', '100']);
    expect(curve(container).match(/M/g)).toHaveLength(2);
    expect(curve(container)).not.toContain('NaN');
  });
  it('writes the second row under the first, for the same places', () => {
    const { container } = render(<LinePlot {...base} x={{ name: 'r', min: 0, max: 4, step: 1, below: { name: 'speed', unit: 'rev/min', of: (r) => 190 * r } }} />);
    expect(texts(container, 'x')).toEqual(['0', '1', '2', '3', '4']);
    expect([...container.querySelectorAll('[data-tick=below]')].map((t) => t.textContent)).toEqual(['0', '190', '380', '570', '760']);
    expect(container.textContent).toContain('r, speed (rev/min) below');
  });
  it('writes the two x titles on two lines where one line is wider than the plot', () => {
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ width: 270 } as DOMRect);
    const x = { name: 'Frequency ratio r', min: 0, max: 4, step: 1, below: { name: 'Running speed', unit: 'rev/min', of: (r: number) => 190 * r } };
    const { container } = render(<LinePlot {...base} x={x} />);
    const titles = [...container.querySelectorAll('.plot-title')].map((t) => t.textContent);
    expect(titles.slice(-2)).toEqual(['Frequency ratio r', 'Running speed (rev/min) below']);
  });
  it('rings the chosen dots and tells the caller which dot was tapped, without a second control for a screen reader', () => {
    const onPick = vi.fn(), dots: PlotPoint[] = [[0, 10], [1, -10], [2, 10]];
    const { container } = render(<LinePlot {...base} series={[{ name: 'This run', points: wave, dots }]} pick={{ series: 0, chosen: [1], onPick }} />);
    expect(container.querySelectorAll('[data-pick]')).toHaveLength(3);
    expect([...container.querySelectorAll('[data-chosen]')].map((c) => c.getAttribute('data-chosen'))).toEqual(['1']);
    expect(container.querySelector('.plot-pick')!.getAttribute('aria-hidden')).toBe('true');
    fireEvent.click(container.querySelector('[data-pick="2"]')!);
    expect(onPick).toHaveBeenCalledWith(2);
  });
  it('adds nothing to a plot that does not ask for them', () => {
    const { container } = render(<LinePlot {...base} />);
    expect(container.querySelector('.plot-pick, [data-tick=below], [data-pick]')).toBeNull();
  });
});

describe('what has no place on a logarithmic axis', () => {
  const LOG: LinePlotProps = { ...base, x: { name: 'r', min: 0.1, max: 10, scale: 'log' }, y: { name: 'TR', min: 0.01, max: 10, scale: 'log' }, series: [{ name: 'This run', points: [[0.1, 1], [1, 5], [10, 0.02]] }] };
  const clean = (c: HTMLElement) => expect(c.querySelector('svg')!.innerHTML).not.toMatch(/NaN|Infinity/);
  it('leaves out a reference line at zero or less, with its label', () => {
    const { container } = render(<LinePlot {...LOG} lines={[{ axis: 'y', at: 0, label: 'nothing' }, { axis: 'x', at: -1, label: 'before' }, { axis: 'y', at: 1, label: 'one' }]} />);
    expect([...container.querySelectorAll('[data-line]')].map((g) => g.textContent)).toEqual(['one']);
    clean(container);
  });
  it('leaves an area point at zero or less out, and fills to the lower edge from a level that has no place', () => {
    const { container } = render(<LinePlot {...LOG} areas={[{ level: 0, points: [[0.1, 1], [1, 0], [10, 2]] }]} />);
    const d = container.querySelector('[data-area] path')!.getAttribute('d')!, floor = Number(container.querySelector('.plot-axis line')!.getAttribute('y2'));
    const places = numbers(d);
    expect(places).toHaveLength(8); // the two ends on the level and the two points that have a place
    expect([places[1], places[7]]).toEqual([floor, floor]);
    expect(Math.max(...places.filter((_, i) => i % 2 === 1))).toBeLessThanOrEqual(floor);
    expect(container.querySelector('[data-area] .plot-ref')).toBeNull();
    clean(container);
  });
  it('gives no tappable place to a dot at zero or less', () => {
    const dots: PlotPoint[] = [[0.1, 1], [1, 0], [10, 2]];
    const { container } = render(<LinePlot {...LOG} series={[{ name: 'This run', points: dots, dots }]} pick={{ series: 0, chosen: [1, 2], onPick: () => {} }} />);
    expect([...container.querySelectorAll('[data-pick]')].map((c) => c.getAttribute('data-pick'))).toEqual(['0', '2']);
    expect([...container.querySelectorAll('[data-chosen]')].map((c) => c.getAttribute('data-chosen'))).toEqual(['2']);
    clean(container);
  });
  it('draws an axis that asks to be logarithmic from zero or less as a linear one', () => {
    const asked = render(<LinePlot {...base} x={{ ...X, scale: 'log' }} y={{ ...Y, scale: 'log' }} />).container.querySelector('svg')!.innerHTML;
    cleanup();
    const linear = render(<LinePlot {...base} />).container.querySelector('svg')!.innerHTML;
    const plain = (s: string) => s.replace(/(id|clip-path)="[^"]*"/g, '');
    expect(plain(asked)).toBe(plain(linear));
    expect(asked).not.toMatch(/NaN|Infinity/);
  });
  it('gives no area a negative width while the drawing is a pixel or two wide', () => {
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
    for (const width of [1, 2, 20, 40]) {
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ width } as DOMRect);
      const { container } = render(<LinePlot {...base} areas={[{ level: 0, points: [[0, 1], [1, 2]] }]} />);
      const widths = [...container.querySelectorAll('svg rect')].map((r) => Number(r.getAttribute('width')));
      expect(widths).toHaveLength(3);
      expect(Math.min(...widths)).toBeGreaterThanOrEqual(0);
      cleanup();
    }
  });
});
