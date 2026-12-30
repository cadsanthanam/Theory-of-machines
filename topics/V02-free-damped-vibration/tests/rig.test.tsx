// @vitest-environment jsdom
// The labels of the rig on a phone and on a wide stage, the steps of the three activities, and each section of the lesson drawing itself.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import Lab from '../Lab';
import { RIG_H, RIG_W, Rig } from '../Rig';
import type { RigProps } from '../Rig';
import { TryDamping } from '../TryDamping';
import { solved } from '../content';
import type { GearProblem } from '../../../src/shared/gears/lesson';
import { resetGearProblems } from '../../../src/shared/gears/Problems';

afterEach(cleanup);
interface Box { name: string; x0: number; x1: number; y0: number; y1: number }
/** Text boxes in screen pixels for a stage of `px` pixels. A letter of the 14 px label is at most 8 px wide on average. */
function boxes(px: number, props: Omit<RigProps, 'u'>): Box[] {
  const u = RIG_W / px, { container } = render(<svg><Rig {...props} u={u} /></svg>);
  const all = [...container.querySelectorAll('text')].map((t): Box => {
    const size = Number(t.getAttribute('font-size') ?? t.style.fontSize.replace('px', '')) / u, w = (t.textContent!.length * 7.8 * size) / 14, x = Number(t.getAttribute('x')) / u, y = Number(t.getAttribute('y')) / u;
    const middle = (t.getAttribute('text-anchor') ?? t.style.textAnchor) === 'middle', left = middle ? x - w / 2 : x;
    return { name: t.textContent!, x0: left, x1: left + w, y0: y - 0.75 * size, y1: y + 0.22 * size };
  });
  cleanup();
  return all;
}
const CASES: Omit<RigProps, 'u'>[] = [
  ...[-20, -10, 0, 10, 20].map((xMm) => ({ xMm, mass: '2.50 kg', spring: '1000 N/m' })),
  { xMm: 10, mass: '4 kg', spring: '2500 N/m' },
  { xMm: 0, mass: '2.50 kg', spring: '1000 N/m', arrows: [{ way: 1, label: 'v' }, { way: -1, label: 'damper force' }] },
  { xMm: 0, mass: '2.50 kg', spring: '1000 N/m', arrows: [{ way: -1, label: 'v' }, { way: 1, label: 'damper force' }] },
];
describe('labels of the rig', () => {
  for (const px of [270, 296, 560]) it(`stay inside the stage and apart at ${px} px`, () => {
    for (const c of CASES) {
      const all = boxes(px, c), height = (RIG_H * px) / RIG_W;
      expect(all).toHaveLength(5 + (c.arrows?.length ?? 0));
      for (const b of all) { expect(b.x0, b.name).toBeGreaterThanOrEqual(0); expect(b.x1, b.name).toBeLessThanOrEqual(px); expect(b.y0, b.name).toBeGreaterThanOrEqual(0); expect(b.y1, b.name).toBeLessThanOrEqual(height); }
      all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1, `${a.name} on ${b.name} at ${c.xMm} mm, ${px} px`).toBe(false)));
      expect(all[0]!.x1 - all[0]!.x0, 'the mass label fits its block').toBeLessThanOrEqual((80 * px) / RIG_W);
    }
  });
});

const says = () => screen.getByTestId('v02-says').textContent;
const goTo = (t: number) => fireEvent.change(screen.getByTestId('v02-time').querySelector('input[type=text]')!, { target: { value: String(t) } });
const pick = (group: string, option: string) => fireEvent.click(within(screen.getByRole('group', { name: group })).getByRole('radio', { name: option }));
const step = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const open = () => render(createElement(MemoryRouter, null, createElement(TryDamping)));
const series = () => screen.getByTestId('v02-trace').querySelectorAll('[data-series]').length;
const GUESSES = ['My guess: how does each top compare with the one before?', 'My guess: which damper brings the mass back soonest?'] as const;
const guess = (activity: 1 | 2) => pick(GUESSES[activity - 1]!, activity === 1 ? 'No pattern' : 'Light');

describe('the three activities', () => {
  it('starts held 20 mm to the right with the light damper and an empty time axis', () => {
    open();
    expect(screen.getByTestId('v02-rig').getAttribute('data-x')).toBe('20.000');
    expect(screen.getByTestId('v02-rig').getAttribute('aria-label')).toBe('Block 20.0 mm right of rest, held still, at 0 s; light damper.');
    expect(screen.getByTestId('v02-trace').querySelector('[data-cursor]')).toBeNull();
    expect(says()).toBe('');
    expect(screen.getByTestId('v02-rate-badge').textContent).toBe('Slowed 4 times');
  });
  it('speaks once the fourth top has been seen', () => {
    open();
    goTo(0.8);
    expect(says()).toBe('');
    goTo(1);
    expect(says()).toBe('Each top is 0.532 of the one before: just over half.');
    fireEvent.click(screen.getByTestId('v02-reset'));
    expect(says()).toBe('');
  });
  it('takes the pull from the slider and the choices, names the limit and the zero pull', () => {
    open();
    const slider = screen.getByLabelText(/Pull of the block/) as HTMLInputElement;
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(says()).toBe('The pull stops at 20 mm on this rig.');
    pick('Pull to the right', '10 mm');
    expect(screen.getByTestId('v02-rig').getAttribute('data-x')).toBe('10.000');
    expect(says()).toBe('');
    fireEvent.change(slider, { target: { value: '0' } });
    expect(says()).toBe('The mass was not pulled or pushed, so it stays at rest.');
  });
  it('stops at the end of the axis; Undo returns the case before', () => {
    open();
    goTo(1.571);
    expect(screen.getByTestId('v02-end').textContent).toBe('The trace has reached the end of the time axis. Press Reset this to start again.');
    expect(screen.getByTestId('v02-play').getAttribute('aria-disabled')).toBe('true');
    pick('Pull to the right', '10 mm');
    expect(screen.queryByTestId('v02-end')).toBeNull();
    fireEvent.click(screen.getByTestId('v02-undo'));
    expect(screen.getByTestId('v02-rig').getAttribute('data-x')).toBe('20.000');
  });
  it('keeps the earlier damper dashed and compares the three once all are played', () => {
    open();
    step('2. Try three dampers');
    expect(series()).toBe(1);
    goTo(1.5);
    expect(says()).toContain('With the light damper');
    pick('Damper', 'Critical, 100 N·s/m');
    expect(series()).toBe(2);
    goTo(0.3);
    expect(says()).toBe('With the critical damper the mass comes back without swinging past the centre, and stays within 1 mm of rest after 0.237 s.');
    expect(screen.queryByTestId('v02-compare')).toBeNull();
    pick('Damper', 'Heavy, 200 N·s/m');
    goTo(0.5);
    expect(says()).toBe('');
    goTo(0.6);
    expect(says()).toContain('creeps back');
    expect(screen.getByTestId('v02-compare').textContent).toBe('The critical damper brought the mass back soonest of the three: 0.237 s, against 1.45 s and 0.573 s.');
    expect(screen.getByTestId('v02-trace').textContent).toContain('within 1 mm');
  });
  it('draws the whole trace and measures the damping from two marked tops', () => {
    open();
    step('3. Measure the damping');
    expect(series()).toBe(1);
    expect(screen.getByTestId('v02-trace').querySelectorAll('[data-dot]')).toHaveLength(4);
    fireEvent.click(screen.getByTestId('v02-do-compare'));
    expect(says()).toBe('Mark two tops.');
    pick('First top', 'Top 1 (20.0 mm, 0 s)');
    fireEvent.click(screen.getByTestId('v02-do-compare'));
    expect(says()).toBe('Mark a second top.');
    pick('Second top', 'Top 1 (20.0 mm, 0 s)');
    fireEvent.click(screen.getByTestId('v02-do-compare'));
    expect(says()).toBe('Choose two different tops.');
    pick('Second top', 'Top 3 (2.61 mm, 0.637 s)');
    expect(says()).toBe('');
    fireEvent.click(screen.getByTestId('v02-do-compare'));
    expect(says()).toBe('Tops 1 and 3 are 2 cycles apart: δ = ln(20.0/2.61)/2 = 1.02, so the damping ratio is 0.160, the model’s value.');
  });
  it('draws the curve through the tops only when asked', () => {
    open();
    goTo(1);
    expect(series()).toBe(1);
    fireEvent.click(screen.getByTestId('v02-through'));
    expect(series()).toBe(2);
    expect(screen.getByTestId('v02-trace').textContent).toContain('Curve through the tops');
  });
  it('puts the guess above the stage, keeps it optional, and shows what answers it only after a guess or the action', () => {
    const answers = () => ['v02-falls', 'v02-tops', 'v02-under', 'v02-band-table', 'v02-three', 'v02-compare', 'v02-table', 'v02-more-waits'].filter((id) => screen.queryByTestId(id));
    const more = () => { const summary = screen.getByText('More'); (summary.parentElement as HTMLDetailsElement).open = true; fireEvent(summary.parentElement!, new Event('toggle')); };
    const to = (activity: 1 | 2) => { if (activity === 2) step('2. Try three dampers'); more(); };
    for (const activity of [1, 2] as const) {
      const first = open();
      to(activity);
      const radios = screen.getByRole('group', { name: GUESSES[activity - 1]! });
      expect(radios.compareDocumentPosition(screen.getByTestId('v02-rig')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(answers()).toEqual(['v02-more-waits']);
      guess(activity);
      expect(answers()).toEqual(activity === 1 ? ['v02-falls', 'v02-tops', 'v02-table'] : ['v02-under', 'v02-band-table', 'v02-three', 'v02-table']);
      first.unmount();
      const second = open();
      to(activity);
      expect(answers()).toEqual(['v02-more-waits']);
      if (activity === 1) goTo(1);
      else { goTo(1.5); pick('Damper', 'Critical, 100 N·s/m'); goTo(0.3); pick('Damper', 'Heavy, 200 N·s/m'); goTo(0.6); }
      expect(answers()).toEqual(activity === 1 ? ['v02-falls', 'v02-tops', 'v02-table'] : ['v02-under', 'v02-band-table', 'v02-three', 'v02-compare', 'v02-table']);
      second.unmount();
    }
  });
  it('has the table from the start in the third activity, which asks for no guess', () => {
    open();
    step('3. Measure the damping');
    const summary = screen.getByText('More');
    (summary.parentElement as HTMLDetailsElement).open = true;
    fireEvent(summary.parentElement!, new Event('toggle'));
    expect(screen.getByTestId('v02-table')).toBeTruthy();
    expect(screen.queryByTestId('v02-more-waits')).toBeNull();
  });
  it('lists the tops and the falls of the pull on the rig, and lets Play take the stop sentence away', () => {
    open();
    guess(1);
    expect(screen.getByTestId('v02-falls').textContent).toBe('No: 9.36 mm, then 4.98 mm, then 2.65 mm. The fraction stays the same.');
    pick('Pull to the right', '10 mm');
    expect(screen.getByTestId('v02-tops').textContent).toBe('The tops on the starting side are 10.0, 5.32, 2.83 and 1.50 mm.');
    expect(screen.getByTestId('v02-falls').textContent).toBe('No: 4.68 mm, then 2.49 mm, then 1.32 mm. The fraction stays the same.');
    fireEvent.keyDown(screen.getByLabelText(/Pull of the block/), { key: 'End' });
    pick('Pull to the right', '20 mm');
    fireEvent.keyDown(screen.getByLabelText(/Pull of the block/), { key: 'End' });
    expect(says()).toBe('The pull stops at 20 mm on this rig.');
    fireEvent.click(screen.getByTestId('v02-play'));
    expect(says()).toBe('');
  });
  it('keeps a guess without marking it', () => {
    open();
    pick('My guess: how does each top compare with the one before?', 'No pattern');
    expect((screen.getByRole('radio', { name: 'No pattern' }) as HTMLInputElement).checked).toBe(true);
    expect(document.body.textContent).not.toMatch(/correct|wrong/i);
  });
});

describe('what the screen refuses and takes back', () => {
  it('names a time it cannot use and says what the drawing still shows', () => {
    open();
    const box = within(screen.getByTestId('v02-time')).getByRole('textbox');
    const stage = () => screen.getByTestId('v02-experiment').getAttribute('data-time');
    const type = (value: string) => fireEvent.change(box, { target: { value } });
    type('0.1');
    expect(box.getAttribute('aria-invalid')).toBeNull();
    const shown = stage();
    for (const bad of ['99', '-1', 'abc', '']) {
      type(bad);
      expect(box.getAttribute('aria-invalid')).toBe('true');
      expect(screen.getByTestId('v02-time').textContent).toMatch(new RegExp(`Type a time from 0 to [0-9.]+ s\\. The drawing still shows ${Number(shown).toFixed(3)} s\\.`));
      expect(stage()).toBe(shown);
    }
    type('0.1');
    expect(box.getAttribute('aria-invalid')).toBeNull();
    expect(screen.getByTestId('v02-time').textContent).not.toContain('Type a time');
  });
  it('takes the pull-limit sentence away with Undo', () => {
    open();
    pick('Pull to the right', '10 mm');
    pick('Pull to the right', '20 mm');
    fireEvent.keyDown(document.getElementById('v02-pull')!, { key: 'ArrowRight' });
    expect(says()).toBe('The pull stops at 20 mm on this rig.');
    fireEvent.click(screen.getByTestId('v02-undo'));
    expect(screen.getByTestId('v02-pull-text').textContent).toBe('10 mm right of rest');
    expect(says()).not.toContain('stops at 20 mm');
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section })));
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
  });
});

/** Fills every field of a problem's card with the right answer and checks it. */
function answerRight(card: HTMLElement, problem: GearProblem) {
  const boxes = within(card).queryAllByRole('textbox');
  let next = 0;
  for (const f of problem.fields) {
    if (f.kind === 'number') fireEvent.change(boxes[next++]!, { target: { value: String(f.expected) } });
    else fireEvent.click(card.querySelectorAll(`input[name="${problem.id}-${f.id}"]`)[f.answer]!);
  }
  fireEvent.click(within(card).getByTestId('gear-check'));
}

describe('a solved problem opens its own block in the lab', () => {
  const at = (path: string) => render(createElement(MemoryRouter, { initialEntries: [path] }, createElement(TryDamping)));
  it('holds the block of the worked example and speaks of it, without touching the answers for the rig', () => {
    at('/lab/V02/experiment?case=P001');
    expect(screen.getByTestId('v02-case').textContent).toBe('On the rig: the block of worked example 1. Reset this brings back the rig of the lesson.');
    expect(screen.getByTestId('v02-rig').getAttribute('data-x')).toBe('10.000');
    expect(screen.getByTestId('v02-rig').textContent).toContain('2500 N/m');
    expect(screen.queryByRole('group', { name: GUESSES[0] })).toBeNull();
    expect(screen.queryByRole('group', { name: 'Pull to the right' })).toBeNull();
    fireEvent.click(document.querySelector('.vel-more > summary')!);
    expect(screen.queryByTestId('v02-ratio')).toBeNull();
    goTo(1);
    expect(says()).toBe('With this damper each top is 0.277 of the one before, and the block stays within 1 mm of rest for good after 0.419 s.');
    fireEvent.click(screen.getByTestId('v02-reset'));
    expect(screen.queryByTestId('v02-case')).toBeNull();
    expect(screen.getByTestId('v02-rig').getAttribute('data-x')).toBe('20.000');
    expect(screen.getByTestId('v02-more-waits')).toBeTruthy();
    expect(screen.queryByTestId('v02-table')).toBeNull();
    expect(screen.getByRole('button', { name: '1. Watch it die away' })).toBeTruthy();
  });
  it('offers each damper and the thrown start of worked example 3, and draws a bigger pull inside the stage', () => {
    at('/lab/V02/experiment?case=P004');
    expect(screen.getByTestId('v02-case').textContent).toContain('worked example 3, with the pull drawn to a smaller scale');
    expect(screen.getByTestId('v02-rig').getAttribute('data-x')).toBe('30.000');
    const block = () => Number(screen.getByTestId('v02-rig').querySelector('[data-block]')!.getAttribute('x'));
    expect(block() + 80).toBeLessThanOrEqual(RIG_W);
    goTo(1);
    expect(says()).toBe('With this damper the block comes back without swinging past the centre, and stays within 1.5 mm of rest for good after 0.474 s.');
    pick('Part of the problem', '(c) 160 N·s/m, thrown');
    goTo(1);
    expect(says()).toBe('Thrown toward the centre, the block passes it once, goes 13.4 mm past it, and stays within 1.5 mm of rest for good after 0.525 s.');
  });
  it('holds a practice block with a longer time axis where its swing is slow', () => {
    at('/lab/V02/experiment?case=P007');
    expect(screen.getByTestId('v02-rig').getAttribute('data-x')).toBe('50.000');
    const slider = screen.getByTestId('v02-time').querySelector('input[type=range]') as HTMLInputElement | null;
    expect(slider).not.toBeNull();
    expect(Number(slider!.max)).toBeCloseTo(5 * 2 * Math.PI / 5, 2);
    goTo(5);
    expect(screen.getByTestId('v02-experiment').getAttribute('data-time')).toBe('5.0000');
  });
  it('offers the link from a practice problem only after a right answer or a shown solution', async () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    expect(screen.getByTestId('v02-open-P001').getAttribute('href')).toBe('/lab/V02/experiment?case=P001');
    expect(screen.getByTestId('v02-open-P004').getAttribute('href')).toBe('/lab/V02/experiment?case=P004');
    for (const id of ['P005', 'P007']) {
      const card = within(screen.getByTestId(`gear-V02-${id}`));
      expect(card.queryByTestId(`v02-open-${id}`)).toBeNull();
      for (const box of card.queryAllByRole('textbox')) fireEvent.change(box, { target: { value: '1' } });
      for (const group of card.queryAllByRole('group')) { const first = within(group).queryAllByRole('radio')[0]; if (first) fireEvent.click(first); }
      fireEvent.click(card.getByTestId('gear-check'));
      fireEvent.click(card.getByTestId('gear-solution-button'));
      expect((await card.findByTestId(`v02-open-${id}`)).getAttribute('href')).toBe(`/lab/V02/experiment?case=${id}`);
    }
  });
  it('offers the same link after a right answer, with no solution shown', async () => {
    resetGearProblems(); // a card keeps what was done on it: an earlier test opened the solution
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    for (const id of ['P005', 'P007']) {
      const article = screen.getByTestId(`gear-V02-${id}`), card = within(article);
      expect(card.queryByTestId(`v02-open-${id}`)).toBeNull();
      answerRight(article, solved.find((p) => p.id === `V02-${id}`)!);
      expect(card.getByTestId('gear-result').textContent).toMatch(/^Right\./);
      expect((await card.findByTestId(`v02-open-${id}`)).getAttribute('href')).toBe(`/lab/V02/experiment?case=${id}`);
      expect(card.queryByTestId('gear-solution')).toBeNull();
    }
  });
});

describe('tops chosen on the plot, and an explored activity', () => {
  const tabs = () => within(screen.getByRole('navigation', { name: 'Activities' })).getAllByRole('button').map((b) => b.querySelector('.v02-explored') !== null);
  const tap = (i: number) => fireEvent.click(screen.getByTestId('v02-trace').querySelector(`[data-pick="${i}"]`)!);
  const chosen = () => [...screen.getByTestId('v02-trace').querySelectorAll('[data-chosen]')].map((c) => c.getAttribute('data-chosen'));
  const radio = (group: string) => (within(screen.getByRole('group', { name: group })).queryAllByRole('radio') as HTMLInputElement[]).findIndex((r) => r.checked);
  it('takes the first and the second top from taps, and starts again on a third', () => {
    open();
    expect(screen.getByTestId('v02-trace').querySelector('[data-pick]')).toBeNull();
    step('3. Measure the damping');
    tap(0);
    expect([chosen(), radio('First top'), radio('Second top')]).toEqual([['0'], 0, -1]);
    tap(2);
    expect([chosen(), radio('First top'), radio('Second top')]).toEqual([['0', '2'], 0, 2]);
    fireEvent.click(screen.getByTestId('v02-do-compare'));
    expect(says()).toMatch(/^Tops 1 and 3 are 2 cycles apart/);
    tap(1);
    expect([chosen(), radio('First top'), radio('Second top'), says()]).toEqual([['1'], 1, -1, '']);
    tap(1);
    fireEvent.click(screen.getByTestId('v02-do-compare'));
    expect(says()).toBe('Choose two different tops.');
  });
  it('marks each activity once its action is done and keeps the mark', () => {
    open();
    expect(tabs()).toEqual([false, false, false]);
    goTo(1);
    expect(tabs()).toEqual([true, false, false]);
    step('2. Try three dampers');
    for (const damper of ['Light, 10 N·s/m', 'Critical, 100 N·s/m', 'Heavy, 200 N·s/m']) {
      expect(tabs()[1]).toBe(false);
      pick('Damper', damper);
      goTo(1.5);
    }
    expect(tabs()).toEqual([true, true, false]);
    fireEvent.click(screen.getByRole('button', { name: /^3\. / }));
    fireEvent.click(screen.getByTestId('v02-do-compare'));
    expect(tabs()[2]).toBe(false);
    tap(0); tap(1);
    fireEvent.click(screen.getByTestId('v02-do-compare'));
    expect(tabs()).toEqual([true, true, true]);
  });
});

describe('a drag over a drawing with a border', () => {
  it('is read from inside the border, where the picture is', () => {
    open();
    const area = screen.getByTestId('v02-drag'), svg = area.closest('svg') as SVGSVGElement;
    svg.style.borderLeftWidth = svg.style.borderRightWidth = '15px';
    svg.getBoundingClientRect = () => ({ left: 0, width: RIG_W + 30 }) as DOMRect;
    (area as unknown as SVGElement).setPointerCapture = () => {};
    const at = (mm: number) => 15 + 220 + 2.2 * mm;
    fireEvent.pointerDown(area, { pointerId: 1, clientX: at(20) });
    fireEvent.pointerMove(screen.getByTestId('v02-drag'), { pointerId: 1, clientX: at(20 - 10) });
    expect(screen.getByTestId('v02-pull-text').textContent).toBe('10 mm right of rest');
  });
});
