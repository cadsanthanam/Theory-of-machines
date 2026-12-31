// @vitest-environment jsdom
// The labels of the rig on a phone and on a wide stage, the steps of the three activities, and each section of the lesson drawing itself.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import Lab from '../Lab';
import { RIG_H, RIG_W, Rig } from '../Rig';
import type { RigProps } from '../Rig';
import { TryIsolation } from '../TryIsolation';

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
const base = { mass: '100 kg', spring: '40 kN/m' };
const CASES: Omit<RigProps, 'u'>[] = [
  ...[-25, 0, 25].flatMap((yMm) => [-1023.5, 200, 1023.5].map((floorN) => ({ ...base, yMm, forceN: 200, floorN, scaleN: 1250, markN: 500 }))),
  { ...base, spring: '160 kN/m', yMm: 1, sinkMm: 6.13, forceN: -200, floorN: 137, scaleN: 250, markN: 100 },
  { ...base, spring: '25 kN/m', yMm: -1, sinkMm: 39.2, forceN: 200, floorN: -19.1, scaleN: 250, markN: 100 },
  { mass: '200 kg', spring: '320 kN/m', yMm: 0 },
  ...[-5.4, 0, 5.4].flatMap((yMm) => [-2, 2].map((benchMm) => ({ mass: '2 kg', spring: '800 N/m', yMm, benchMm }))),
];
describe('labels of the rig', () => {
  for (const px of [270, 296, 520]) it(`stay inside the stage and apart at ${px} px`, () => {
    for (const c of CASES) {
      const all = boxes(px, c), height = (RIG_H * px) / RIG_W;
      expect(all.length).toBeGreaterThanOrEqual(4);
      for (const b of all) { expect(b.x0, b.name).toBeGreaterThanOrEqual(0); expect(b.x1, b.name).toBeLessThanOrEqual(px); expect(b.y0, b.name).toBeGreaterThanOrEqual(0); expect(b.y1, b.name).toBeLessThanOrEqual(height); }
      all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1, `${a.name} on ${b.name} at ${c.yMm} mm, ${px} px`).toBe(false)));
      expect(all[0]!.x1 - all[0]!.x0, 'the mass label fits its block').toBeLessThanOrEqual((120 * px) / RIG_W);
    }
  });
});

const says = () => screen.getByTestId('v04-says').textContent;
const speed = (rpm: number) => fireEvent.change(screen.getByLabelText(/Running speed:/), { target: { value: String(rpm) } });
const pick = (group: string, option: string) => fireEvent.click(within(screen.getByRole('group', { name: group })).getByRole('radio', { name: option }));
const step = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const open = () => render(createElement(MemoryRouter, null, createElement(TryIsolation)));
const dots = () => screen.getByTestId('v04-curve').querySelectorAll('[data-dot]').length;
const explored = () => screen.getByTestId('v04-experiment').getAttribute('data-explored');
const GUESSES = [['My guess: when will the floor feel less than 200 N?', 'At no speed'], ['My guess: where will the heavier damper pass less force?', 'At neither'],
  ['My guess: which mounts will keep it under 20 N?', 'Stiff']] as const;
const guess = (activity: 1 | 2 | 3) => { const [legend, option] = GUESSES[activity - 1]!; pick(legend, option); };

describe('running the machine up', () => {
  it('starts at rest, with an empty curve and Play switched off', () => {
    open();
    expect(says()).toBe('The machine is not running yet: raise the speed.');
    expect(screen.getByTestId('v04-rig').getAttribute('data-x')).toBe('0.000');
    expect(screen.getByTestId('v04-rig').getAttribute('aria-label')).toBe('The machine at rest on its mounts. No force is acting.');
    expect(screen.getByTestId('v04-play').getAttribute('aria-disabled')).toBe('true');
    expect(dots()).toBe(0);
  });
  it('adds one point for each speed and says what the floor feels', () => {
    open();
    guess(1);
    speed(190);
    expect(screen.getByTestId('v04-rig').querySelector('[data-force]')!.getAttribute('data-force'), 'held with the shaking force largest upward').toBe('200.000');
    expect(dots()).toBe(1);
    expect(says()).toBe('The mounts make it worse: the floor feels about 1020 N, 5.12 times the shaking force.');
    fireEvent.click(screen.getByTestId('v04-faster'));
    expect(screen.getByTestId('v04-speed-text').textContent).toBe('200 rev/min');
    expect(dots()).toBe(2);
    expect(explored()).toBe('false');
    speed(610);
    expect(says()).toContain('isolation of');
    expect(explored()).toBe('true');
    fireEvent.click(screen.getByTestId('v04-reset'));
    expect(dots()).toBe(0);
  });
  it('Undo returns to the speed before and keeps the points', () => {
    open();
    speed(100); speed(200);
    fireEvent.click(screen.getByTestId('v04-undo'));
    expect(screen.getByTestId('v04-speed-text').textContent).toBe('100 rev/min');
    expect(dots()).toBe(2);
  });
  it('keeps a guess without marking it', () => {
    open();
    pick('My guess: when will the floor feel less than 200 N?', 'At no speed');
    expect((screen.getByRole('radio', { name: 'At no speed' }) as HTMLInputElement).checked).toBe(true);
    expect(document.body.textContent).not.toMatch(/correct|wrong/i);
  });
});

describe('the dampers and the mounts', () => {
  it('speaks for each case once it has been played and compares after all four', () => {
    open();
    step('2. Add damping');
    guess(2);
    expect(says()).toBe('');
    fireEvent.click(screen.getByTestId('v04-forward'));
    expect(says()).toBe('About 1020 N, 5.10 times the shaking force.');
    pick('Damper', 'Heavy damper (2000 N·s/m)');
    expect(says()).toBe('');
    fireEvent.click(screen.getByTestId('v04-forward'));
    expect(says()).toBe('283 N, 1.41 times.');
    pick('Speed', '600 rev/min');
    fireEvent.click(screen.getByTestId('v04-forward'));
    expect(screen.queryByTestId('v04-compare')).toBeNull();
    pick('Damper', 'Light damper (400 N·s/m)');
    fireEvent.click(screen.getByTestId('v04-forward'));
    expect(says()).toBe('26.6 N, isolation of 87 %.');
    expect(screen.getByTestId('v04-compare').textContent).toContain('raises it at 600 rev/min from 26.6 N to 70.1 N');
    expect(explored()).toBe('true');
  });
  it('judges the mounts and shows how far the weight squeezes them', () => {
    open();
    step('3. Choose the mounts');
    guess(3);
    pick('Mounts', 'Soft (25 kN/m)');
    fireEvent.click(screen.getByTestId('v04-forward'));
    expect(says()).toBe('The soft mounts pass 19.1 N, and the weight of the machine squeezes them 39.2 mm.');
    expect(screen.getByTestId('v04-values').textContent).toContain('The weight squeezes the mounts 39.2 mm.');
    expect(screen.getByTestId('v04-rig').textContent).toContain('25 kN/m');
  });
});

describe('the floor force waits for a guess or Play', () => {
  it('holds the line under the machine, the cycle table and the trace of a case that has not been played', () => {
    open();
    step('2. Add damping');
    const summary = screen.getByText('More');
    (summary.parentElement as HTMLDetailsElement).open = true;
    fireEvent(summary.parentElement!, new Event('toggle'));
    const values = () => screen.getByTestId('v04-values').textContent;
    const shown = () => ['v04-table', 'v04-trace'].filter((id) => screen.queryByTestId(id));
    for (const act of [() => {}, () => pick('Damper', 'Heavy damper (2000 N·s/m)')]) {
      act();
      expect(values()).not.toContain('Force on the floor');
      expect(values()).toContain('Machine swing');
      expect(shown()).toEqual([]);
    }
    fireEvent.click(screen.getByTestId('v04-forward'));
    expect(values()).toContain('Force on the floor up to');
    expect(shown()).toEqual(['v04-table', 'v04-trace']);
    pick('Speed', '600 rev/min');
    expect(values()).not.toContain('Force on the floor');
    expect(shown()).toEqual([]);
    guess(2);
    expect(values()).toContain('Force on the floor up to');
    expect(shown()).toEqual(['v04-table', 'v04-trace']);
  });
});

describe('the guess stays optional', () => {
  it('puts the guess above the stage, keeps it optional, and shows what answers it only after a guess or the action', () => {
    const answers = () => ['v04-peak', 'v04-begin', 'v04-speeds', 'v04-floor', 'v04-parts', 'v04-both', 'v04-mounts', 'v04-sink', 'v04-rule', 'v04-compare', 'v04-table', 'v04-trace'].filter((id) => screen.queryByTestId(id));
    const more = () => { const summary = screen.getByText('More'); (summary.parentElement as HTMLDetailsElement).open = true; fireEvent(summary.parentElement!, new Event('toggle')); };
    const to = (activity: 1 | 2 | 3) => { if (activity > 1) step(activity === 2 ? '2. Add damping' : '3. Choose the mounts'); more(); };
    const forward = () => fireEvent.click(screen.getByTestId('v04-forward'));
    const act = [
      () => speed(610),
      () => { forward(); pick('Damper', 'Heavy damper (2000 N·s/m)'); forward(); pick('Speed', '600 rev/min'); forward(); pick('Damper', 'Light damper (400 N·s/m)'); forward(); },
      () => { pick('Mounts', 'Stiff (160 kN/m)'); forward(); pick('Mounts', 'Medium (40 kN/m)'); forward(); pick('Mounts', 'Soft (25 kN/m)'); forward(); },
    ];
    const shown = [['v04-peak', 'v04-begin', 'v04-speeds', 'v04-floor'], ['v04-parts', 'v04-both', 'v04-table', 'v04-trace'], ['v04-mounts', 'v04-sink', 'v04-rule', 'v04-table']];
    for (const activity of [1, 2, 3] as const) {
      const first = open();
      to(activity);
      expect(screen.getByRole('group', { name: GUESSES[activity - 1]![0] }).compareDocumentPosition(screen.getByTestId('v04-rig')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(answers()).toEqual([]);
      guess(activity);
      expect(answers()).toEqual(shown[activity - 1]);
      first.unmount();
      const second = open();
      to(activity);
      expect(answers()).toEqual([]);
      act[activity - 1]!();
      expect(answers()).toEqual(activity === 2 ? ['v04-parts', 'v04-both', 'v04-compare', 'v04-table', 'v04-trace'] : shown[activity - 1]);
      second.unmount();
    }
  });
});

describe('what the screen refuses', () => {
  it('names a time it cannot use and says what the drawing still shows', () => {
    open();
    step('2. Add damping');
    const box = within(screen.getByTestId('v04-time')).getByRole('textbox');
    const stage = () => screen.getByTestId('v04-experiment').getAttribute('data-time');
    const type = (value: string) => fireEvent.change(box, { target: { value } });
    type('0.02');
    expect(box.getAttribute('aria-invalid')).toBeNull();
    const shown = stage();
    for (const bad of ['99', '-1', 'abc', '']) {
      type(bad);
      expect(box.getAttribute('aria-invalid')).toBe('true');
      expect(screen.getByTestId('v04-time').textContent).toMatch(new RegExp(`Type a time from 0 to [0-9.]+ s\\. The drawing still shows ${Number(shown).toFixed(3)} s\\.`));
      expect(stage()).toBe(shown);
    }
    type('0.02');
    expect(box.getAttribute('aria-invalid')).toBeNull();
    expect(screen.getByTestId('v04-time').textContent).not.toContain('Type a time');
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section })));
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
  });
});

describe('a worked example opens its own case in the lab', () => {
  const at = (path: string) => render(createElement(MemoryRouter, { initialEntries: [path] }, createElement(TryIsolation)));
  const caseSays = () => screen.getByTestId('v04-case-says').textContent;
  const play = () => { fireEvent.click(screen.getByTestId('v04-case-play')); };
  it('shows the machine of worked example 1 apart from the activities', () => {
    at('/lab/V04/experiment?case=P001');
    expect(screen.queryByTestId('v04-experiment')).toBeNull();
    expect(screen.getByTestId('v04-case').textContent).toContain('the machine of worked example 1');
    expect(screen.getByTestId('v04-case-rig').textContent).toContain('320 kN/m');
    expect(caseSays()).toBe('');
    play();
    expect(caseSays()).toBe('TR = 0.0745: the floor feels 36.7 N of the 493 N shaking force, and the machine swings 0.107 mm.');
    fireEvent.click(screen.getByTestId('v04-case-back'));
    expect(screen.getByTestId('v04-experiment')).toBeTruthy();
  });
  it('offers the speeds and dampers of worked example 2 and the two checks of worked example 3', () => {
    at('/lab/V04/experiment?case=P002');
    play();
    expect(caseSays()).toContain('TR = 2.44: the floor feels 489 N');
    pick('Damper', 'Heavy damper (2000 N·s/m)');
    expect(caseSays()).toBe('');
    pick('Speed', '600 rev/min');
    play();
    expect(caseSays()).toContain('TR = 0.350: the floor feels 70.1 N');
    cleanup();
    at('/lab/V04/experiment?case=P003');
    expect(screen.getByTestId('v04-case-note').textContent).toContain('takes 100 N');
    play();
    expect(caseSays()).toContain('TR = 0.100:');
    pick('Damping', 'ζ = 0.05');
    play();
    expect(caseSays()).toContain('TR = 0.105:');
  });
  it('shows the moving bench of worked example 4', () => {
    at('/lab/V04/experiment?case=P004');
    play();
    expect(caseSays()).toBe('The instrument moves only 0.529 mm while the bench moves 2 mm, but the mounts stretch 2.34 mm.');
    expect(screen.getByTestId('v04-case-rig').querySelector('[data-bench]')).not.toBeNull();
  });
  it('links the four worked examples and no practice problem', () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    for (const id of ['P001', 'P002', 'P003', 'P004']) expect(screen.getByTestId(`v04-open-${id}`).getAttribute('href')).toBe(`/lab/V04/experiment?case=${id}`);
    expect(screen.queryByTestId('v04-open-P005')).toBeNull();
  });
});

describe('explored activities and the logarithmic view', () => {
  const tabs = () => within(screen.getByRole('navigation', { name: 'Activities' })).getAllByRole('button').map((b) => b.querySelector('.v04-explored') !== null);
  const more = () => { const summary = screen.getByText('More'); (summary.parentElement as HTMLDetailsElement).open = true; fireEvent(summary.parentElement!, new Event('toggle')); };
  it('marks an activity once its action is done and keeps the mark', () => {
    open();
    expect(tabs()).toEqual([false, false, false]);
    fireEvent.change(screen.getByLabelText(/Running speed:/), { target: { value: '610' } });
    expect(tabs()).toEqual([true, false, false]);
    fireEvent.click(screen.getByTestId('v04-next'));
    expect(tabs()).toEqual([true, false, false]);
  });
  it('offers the logarithmic view after the action alone, without a guess', () => {
    open();
    fireEvent.change(screen.getByLabelText(/Running speed:/), { target: { value: '610' } });
    more();
    fireEvent.click(screen.getByTestId('v04-logs'));
    expect(screen.getByTestId('v04-log')).toBeTruthy();
    // Its values over the whole range of the plot, a decade beyond the table of speeds, for reading exactly and without sight.
    const rows = () => [...screen.getByTestId('v04-log').querySelectorAll('tbody tr')].map((tr) => [...tr.children].map((c) => c.textContent));
    expect(rows().map((r) => r[0])).toEqual(['0.1', '0.2', '0.5', '1', '1.41 (√2)', '2', '5', '10']);
    expect([rows()[3], rows()[7]]).toEqual([['1', '191', '5.10'], ['10', '1910', '0.0226']]);
    fireEvent.click(screen.getByTestId('v04-heavier'));
    expect([rows()[3], rows()[7]]).toEqual([['1', '191', '5.10', '1.41'], ['10', '1910', '0.0226', '0.101']]);
  });
  it('draws the logarithmic view only once the guess or the action opens it', () => {
    open();
    more();
    expect(screen.queryByTestId('v04-logs')).toBeNull();
    pick('My guess: when will the floor feel less than 200 N?', 'At every speed');
    expect(screen.queryByTestId('v04-log')).toBeNull();
    fireEvent.click(screen.getByTestId('v04-logs'));
    const log = screen.getByTestId('v04-log');
    expect(log.querySelectorAll('[data-series]')).toHaveLength(1);
    expect(log.textContent).toContain('0.01');
    fireEvent.click(screen.getByTestId('v04-heavier'));
    expect(screen.getByTestId('v04-log').querySelectorAll('[data-series]')).toHaveLength(2);
  });
});
