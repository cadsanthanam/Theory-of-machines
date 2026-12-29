// @vitest-environment jsdom
// The labels of the rig on a phone and on a wide stage, the steps of the three activities, and each section of the lesson drawing itself.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import Lab from '../Lab';
import { RIG_H, RIG_W, Rig } from '../Rig';
import type { RigProps } from '../Rig';
import { TryForcing } from '../TryForcing';

afterEach(cleanup);
interface Box { name: string; x0: number; x1: number; y0: number; y1: number }
/** Text boxes in screen pixels for a stage of `px` pixels. A letter of the 14 px label is at most 8 px wide on average. */
function boxes(px: number, props: Omit<RigProps, 'u'>): Box[] {
  const u = RIG_W / px, { container } = render(<svg><Rig {...props} u={u} /></svg>);
  const all = [...container.querySelectorAll('text')].map((t): Box => {
    const size = Number(t.getAttribute('font-size') ?? t.style.fontSize.replace('px', '')) / u, w = (t.textContent!.length * 7.8 * size) / 14, x = Number(t.getAttribute('x')) / u, y = Number(t.getAttribute('y')) / u;
    const anchor = t.getAttribute('text-anchor') ?? t.style.textAnchor, left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    return { name: t.textContent!, x0: left, x1: left + w, y0: y - 0.75 * size, y1: y + 0.22 * size };
  });
  cleanup();
  return all;
}
const base = { mass: '2.50 kg', spring: '1000 N/m' };
const CASES: Omit<RigProps, 'u'>[] = [
  ...[-125, -100, 0, 50, 125].flatMap((xMm) => [-20, 20].map((forceN) => ({ ...base, xMm, forceN, forceLabel: 'F', scale: true }))),
  { ...base, xMm: 100, forceN: 20, forceLabel: 'F', scale: true, damper: false },
  { ...base, xMm: 0, forceN: 20, forceLabel: 'F₀ sin ωt' },
  { xMm: 0, mass: '10 kg', spring: '4000 N/m', forceN: 20, forceLabel: '50 N' },
];
describe('labels of the rig', () => {
  for (const px of [270, 296, 560]) it(`stay inside the stage and apart at ${px} px`, () => {
    for (const c of CASES) {
      const all = boxes(px, c), height = (RIG_H * px) / RIG_W;
      expect(all.length).toBeGreaterThanOrEqual(5);
      for (const b of all) { expect(b.x0, b.name).toBeGreaterThanOrEqual(0); expect(b.x1, b.name).toBeLessThanOrEqual(px); expect(b.y0, b.name).toBeGreaterThanOrEqual(0); expect(b.y1, b.name).toBeLessThanOrEqual(height); }
      all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1, `${a.name} on ${b.name} at ${c.xMm} mm, ${px} px`).toBe(false)));
      expect(all[0]!.x1 - all[0]!.x0, 'the mass label fits its block').toBeLessThanOrEqual((80 * px) / RIG_W);
    }
  });
});

const says = () => screen.getByTestId('v03-says').textContent;
const goTo = (t: number) => fireEvent.change(screen.getByTestId('v03-time').querySelector('input[type=text]')!, { target: { value: String(t) } });
const speed = (w: number) => fireEvent.change(screen.getByLabelText(/Forcing speed:/), { target: { value: String(w) } });
const pick = (group: string, option: string) => fireEvent.click(within(screen.getByRole('group', { name: group })).getByRole('radio', { name: option }));
const step = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const open = () => render(createElement(MemoryRouter, null, createElement(TryForcing)));
const dots = () => screen.getByTestId('v03-curve').querySelectorAll('[data-dot]').length;
const series = () => screen.getByTestId('v03-trace').querySelectorAll('[data-series]').length;

describe('sweeping the speed', () => {
  it('starts with no force, an empty curve and Play switched off', () => {
    open();
    expect(says()).toBe('No force is acting yet: raise the speed.');
    expect(screen.getByTestId('v03-rig').getAttribute('data-x')).toBe('0.000');
    expect(screen.getByTestId('v03-rig').getAttribute('aria-label')).toBe('The block at rest. No force is acting.');
    expect(screen.getByTestId('v03-play').getAttribute('aria-disabled')).toBe('true');
    expect(dots()).toBe(0);
  });
  it('adds one point for each speed visited and speaks only after 20 rad/s', () => {
    open();
    pick('My guess: where will the swing be largest?', 'Below 20 rad/s');
    speed(10);
    expect(dots()).toBe(1);
    expect(says()).toBe('');
    fireEvent.click(screen.getByTestId('v03-faster'));
    expect(dots()).toBe(2);
    expect(screen.getByTestId('v03-speed-text').textContent).toBe('11 rad/s');
    speed(30);
    // 20 rad/s has not been tried, so nothing is claimed about it.
    expect(says()).toMatch(/^Of the speeds you have tried, 11 rad\/s gives the largest swing: [\d.]+ mm\.$/);
    speed(20);
    expect(says()).toBe('The swing is largest near 20 rad/s: 100 mm, five times what the same force does when it is applied slowly.');
    expect(screen.getByTestId('v03-experiment').getAttribute('data-swept')).toBe('true');
    fireEvent.click(screen.getByTestId('v03-reset'));
    expect(dots()).toBe(0);
  });
  it('Undo returns to the speed before and keeps the points', () => {
    open();
    speed(10); speed(20);
    fireEvent.click(screen.getByTestId('v03-undo'));
    expect(screen.getByTestId('v03-speed-text').textContent).toBe('10 rad/s');
    expect(dots()).toBe(2);
  });
});

describe('watching the lag and starting from rest', () => {
  it('says the lag once one period has been seen', () => {
    open();
    step('2. Watch the lag');
    pick('My guess: at 20 rad/s, how will the mass move against the force?', 'In step');
    expect(says()).toBe('');
    goTo(0.3);
    expect(says()).toBe('');
    goTo(0.62);
    expect(says()).toBe('');
    // The control shows three decimals: 0.628 is the end of the 0.6283 s axis, one whole period at 10 rad/s.
    goTo(0.628);
    expect(says()).toContain('almost in step');
    pick('Forcing speed', '20 rad/s');
    expect(says()).toBe('');
    goTo(0.32);
    expect(says()).toBe('At the matching speed the mass is a quarter of a cycle behind the force.');
  });
  it('does nothing until the force is switched on, then speaks when the swing has settled', () => {
    open();
    step('3. Start from rest');
    pick('My guess: how will the swing begin?', 'It grows for ever');
    expect(screen.getByTestId('v03-play').getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(screen.getByTestId('v03-switch'));
    expect(screen.getByTestId('v03-play').getAttribute('aria-disabled')).toBeNull();
    goTo(1);
    expect(says()).toBe('');
    goTo(2);
    expect(says()).toBe('The swing grows for about a second and a half and then stays at 100 mm.');
    fireEvent.click(screen.getByTestId('v03-parts'));
    expect(series()).toBe(3);
  });
  it('stops the undamped run at the edge of the scale and says how fast it grows', () => {
    open();
    step('3. Start from rest');
    pick('My guess: how will the swing begin?', 'It grows and settles');
    fireEvent.click(screen.getByTestId('v03-no-damper'));
    expect(screen.getByTestId('v03-rig').querySelector('[data-damper]')).toBeNull();
    fireEvent.click(screen.getByTestId('v03-switch'));
    goTo(0.623);
    expect(screen.queryByTestId('v03-off')).toBeNull();
    fireEvent.click(screen.getByTestId('v03-forward'));
    expect(says()).toBe('With no damper the swing never settles: it grows by 200 mm every second.');
    expect(screen.getByTestId('v03-off').textContent).toBe('The swing has gone off the scale and is still growing: 125 mm at 0.623 s.');
  });
  it('puts the guess above the stage, keeps it optional, and shows what answers it only after a guess or the action', () => {
    const answers = () => ['v03-peak', 'v03-heavier', 'v03-twice', 'v03-lag-times', 'v03-died', 'v03-undamped', 'v03-table'].filter((id) => screen.queryByTestId(id));
    const more = () => { const summary = screen.getByText('More'); (summary.parentElement as HTMLDetailsElement).open = true; fireEvent(summary.parentElement!, new Event('toggle')); };
    const activities = [
      ['1. Sweep the forcing speed', 'My guess: where will the swing be largest?', 'Below 20 rad/s', ['v03-peak', 'v03-heavier', 'v03-twice'], () => { speed(10); speed(30); speed(20); }],
      ['2. Watch the lag', 'My guess: at 20 rad/s, how will the mass move against the force?', 'In step', ['v03-lag-times', 'v03-table'], () => { pick('Forcing speed', '20 rad/s'); goTo(0.32); }],
      ['3. Start from rest', 'My guess: how will the swing begin?', 'It grows for ever', ['v03-died', 'v03-undamped', 'v03-table'], () => { fireEvent.click(screen.getByTestId('v03-switch')); goTo(2); }],
    ] as const;
    for (const [name, legend, option, shown, act] of activities) {
      const first = open();
      step(name);
      more();
      expect(screen.getByRole('group', { name: legend }).compareDocumentPosition(screen.getByTestId('v03-rig')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(answers()).toEqual([]);
      pick(legend, option);
      expect(answers()).toEqual(shown);
      first.unmount();
      const second = open();
      step(name);
      more();
      expect(answers()).toEqual([]);
      act();
      expect(answers()).toEqual(shown);
      expect(says()).not.toBe('');
      second.unmount();
    }
  });
  it('keeps a guess without marking it', () => {
    open();
    pick('My guess: where will the swing be largest?', 'Below 20 rad/s');
    expect((screen.getByRole('radio', { name: 'Below 20 rad/s' }) as HTMLInputElement).checked).toBe(true);
    expect(document.body.textContent).not.toMatch(/correct|wrong/i);
  });
});

describe('what the screen refuses and takes back', () => {
  it('names a time it cannot use and says what the drawing still shows', () => {
    open();
    step('2. Watch the lag');
    const box = within(screen.getByTestId('v03-time')).getByRole('textbox');
    const stage = () => screen.getByTestId('v03-experiment').getAttribute('data-time');
    const type = (value: string) => fireEvent.change(box, { target: { value } });
    type('0.2');
    expect(box.getAttribute('aria-invalid')).toBeNull();
    const shown = stage();
    for (const bad of ['99', '-1', 'abc', '']) {
      type(bad);
      expect(box.getAttribute('aria-invalid')).toBe('true');
      expect(screen.getByTestId('v03-time').textContent).toMatch(new RegExp(`Type a time from 0 to [0-9.]+ s\\. The drawing still shows ${Number(shown).toFixed(3)} s\\.`));
      expect(stage()).toBe(shown);
    }
    type('0.2');
    expect(box.getAttribute('aria-invalid')).toBeNull();
    expect(screen.getByTestId('v03-time').textContent).not.toContain('Type a time');
  });
  it('names the damped case under More while the stage shows no damper', () => {
    open();
    step('3. Start from rest');
    fireEvent.click(screen.getByTestId('v03-no-damper'));
    pick('My guess: how will the swing begin?', 'It grows for ever');
    const heading = screen.getByTestId('v03-with-damper');
    expect(heading.textContent).toBe('With the damper fitted:');
    expect(heading.nextElementSibling).toBe(screen.getByTestId('v03-died'));
  });
  it('stops the clock when Undo takes the speed back to zero', () => {
    open();
    speed(5);
    fireEvent.click(screen.getByTestId('v03-play'));
    expect(screen.getByTestId('v03-play').textContent).toBe('Pause');
    fireEvent.click(screen.getByTestId('v03-undo'));
    expect(screen.getByTestId('v03-play').textContent).toBe('Play');
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section })));
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
  });
});

describe('a worked example opens its own block in the lab', () => {
  const at = (path: string) => render(createElement(MemoryRouter, { initialEntries: [path] }, createElement(TryForcing)));
  const caseSays = () => screen.getByTestId('v03-case-says').textContent;
  const watch = (share: number) => { const slider = screen.getByTestId('v03-case-time') as HTMLInputElement; fireEvent.change(slider, { target: { value: String(share * Number(slider.max)) } }); };
  it('shows the steady block of worked example 1 apart from the activities', () => {
    at('/lab/V03/experiment?case=P001');
    expect(screen.queryByTestId('v03-experiment')).toBeNull();
    expect(screen.getByTestId('v03-case').textContent).toContain('On the rig: the block of worked example 1.');
    expect(screen.getByTestId('v03-case-rig').textContent).toContain('4000 N/m');
    expect(caseSays()).toBe('');
    watch(1);
    expect(caseSays()).toBe('This block swings 27.0 mm each side of rest, 18.9° behind the force.');
    fireEvent.click(screen.getByTestId('v03-case-back'));
    expect(screen.getByTestId('v03-experiment')).toBeTruthy();
    expect(screen.getByTestId('v03-more-waits')).toBeTruthy();
  });
  it('offers both speeds of worked examples 2 and 5, and starts from rest where the problem does', () => {
    at('/lab/V03/experiment?case=P002');
    watch(1);
    expect(caseSays()).toMatch(/^This block swings 62\.5 mm each side of rest, 90\.0° behind the force\.$/);
    expect(screen.getByRole('group', { name: 'Part of the problem' })).toBeTruthy();
    cleanup();
    at('/lab/V03/experiment?case=P004');
    watch(1);
    expect(caseSays()).toMatch(/^From rest the swing settles at 3\d\.\d mm each side; the start has died away after \d\.\d+ s\.$/);
    cleanup();
    at('/lab/V03/experiment?case=P005');
    watch(1);
    expect(caseSays()).toMatch(/^With no damper the swing never settles: it grows by \d+ mm every second\.$/);
    pick('Part of the problem', '18 rad/s');
    watch(1);
    expect(caseSays()).toMatch(/^With no damper the swing swells and fades every 3\.14 s, up to 10\d mm\.$/);
  });
  it('links every worked example of the solved problems', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    for (const id of ['P001', 'P002', 'P003', 'P004', 'P005']) expect(screen.getByTestId(`v03-open-${id}`).getAttribute('href')).toBe(`/lab/V03/experiment?case=${id}`);
    expect(screen.queryByTestId('v03-open-P006')).toBeNull();
  });
});

describe('explored activities, the three speeds side by side and the columns of a start', () => {
  const tabs = () => within(screen.getByRole('navigation', { name: 'Activities' })).getAllByRole('button').map((b) => b.querySelector('.v03-explored') !== null);
  const more = () => { const summary = screen.getByText('More'); (summary.parentElement as HTMLDetailsElement).open = true; fireEvent(summary.parentElement!, new Event('toggle')); };
  it('marks each activity once its action is done and compares the three runs once all are watched', () => {
    open();
    expect(tabs()).toEqual([false, false, false]);
    speed(26);
    expect(tabs()).toEqual([true, false, false]);
    step('2. Watch the lag');
    more();
    for (const w of ['10 rad/s', '20 rad/s', '40 rad/s']) {
      expect(tabs()[1]).toBe(false);
      expect(screen.queryByTestId('v03-three')).toBeNull();
      pick('Forcing speed', w);
      goTo(0.628);
    }
    expect(tabs()).toEqual([true, true, false]);
    expect(screen.getByTestId('v03-experiment').getAttribute('data-time')).toBe('0.6283');
    expect(screen.getByTestId('v03-three').querySelectorAll('[data-series]')).toHaveLength(3);
    expect(screen.getByTestId('v03-three-table').textContent).toContain('90.0');
    step('3. Start from rest');
    fireEvent.click(screen.getByTestId('v03-switch'));
    goTo(2);
    expect(tabs()[2]).toBe(false);
    goTo(3);
    expect(tabs()).toEqual([true, true, true]);
    const columns = [...screen.getByTestId('v03-table').querySelectorAll('thead th')].map((th) => th.textContent);
    expect(columns).toEqual(['t (s)', 'x (mm)', 'v (m/s)', 'a (m/s²)', 'F (N)', 'Steady part (mm)', 'Start part (mm)']);
  });
});
