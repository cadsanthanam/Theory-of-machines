// @vitest-environment jsdom
// The labels of the rig on a phone and on a wide stage, the steps of the three activities, and each section of the lesson drawing itself.
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import Lab from '../Lab';
import { RIG_H, RIG_W, Rig } from '../Rig';
import { TryVibration } from '../TryVibration';
import { solved } from '../content';
import type { GearProblem } from '../../../src/shared/gears/lesson';
import { resetGearProblems } from '../../../src/shared/gears/Problems';

afterEach(cleanup);
interface Box { name: string; x0: number; x1: number; y0: number; y1: number }
/** Text boxes in screen pixels for a stage of `px` pixels. A letter of the 14 px label is at most 8 px wide on average. */
function boxes(px: number, props: Omit<Parameters<typeof Rig>[0], 'u'>): Box[] {
  const u = RIG_W / px, { container } = render(<svg><Rig {...props} u={u} /></svg>);
  const all = [...container.querySelectorAll('text')].map((t): Box => {
    const size = Number(t.getAttribute('font-size') ?? t.style.fontSize.replace('px', '')) / u, w = (t.textContent!.length * 7.8 * size) / 14, x = Number(t.getAttribute('x')) / u, y = Number(t.getAttribute('y')) / u;
    const middle = (t.getAttribute('text-anchor') ?? t.style.textAnchor) === 'middle', left = middle ? x - w / 2 : x;
    return { name: t.textContent!, x0: left, x1: left + w, y0: y - 0.75 * size, y1: y + 0.22 * size };
  });
  cleanup();
  return all;
}
const CASES: Omit<Parameters<typeof Rig>[0], 'u'>[] = [
  ...[-30, -20, 0, 8, 20, 30].map((xMm) => ({ xMm, mass: '2.50 kg', spring: '1000 N/m' })),
  { xMm: 20, mass: '10.0 kg', spring: '4000 N/m' },
  { xMm: 20, mass: '2.50 kg', spring: '1000 N/m', arrow: { way: -1, label: '20 N' } }, { xMm: -20, mass: '2.50 kg', spring: '1000 N/m', arrow: { way: 1, label: '20 N' } },
  { xMm: 8, mass: '5 kg', spring: '4500 N/m', arrow: { way: -1, label: '0.45 m/s' } },
];
describe('labels of the rig', () => {
  for (const px of [270, 296, 560]) it(`stay inside the stage and apart at ${px} px`, () => {
    for (const c of CASES) {
      const all = boxes(px, c), height = (RIG_H * px) / RIG_W;
      expect(all).toHaveLength(c.arrow ? 5 : 4);
      for (const b of all) { expect(b.x0, b.name).toBeGreaterThanOrEqual(0); expect(b.x1, b.name).toBeLessThanOrEqual(px); expect(b.y0, b.name).toBeGreaterThanOrEqual(0); expect(b.y1, b.name).toBeLessThanOrEqual(height); }
      all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1, `${a.name} on ${b.name} at ${c.xMm} mm`).toBe(false)));
      expect(all[0]!.x1 - all[0]!.x0, 'the mass label fits its block').toBeLessThanOrEqual((88 * px) / RIG_W);
    }
  });
});

const says = () => screen.getByTestId('v01-says').textContent;
const timeBox = () => screen.getByTestId('v01-time').querySelector('input[type=text]') as HTMLInputElement;
const goTo = (t: number) => fireEvent.change(timeBox(), { target: { value: String(t) } });
const pick = (group: string, option: string) => fireEvent.click(within(screen.getByRole('group', { name: group })).getByRole('radio', { name: option }));
const open = () => render(createElement(MemoryRouter, null, createElement(TryVibration)));
const GUESSES = ['My guess: will a bigger pull take longer to come back?', 'My guess: with four times the mass, how long will one swing take?', 'My guess: where will the block be fastest?'] as const;
const guess = (step: 1 | 2 | 3) => pick(GUESSES[step - 1]!, ['Longer', 'Twice as long', 'At the centre'][step - 1]!);

describe('the three activities', () => {
  it('starts held 20 mm to the right with an empty time axis and five controls at most', () => {
    open();
    expect(screen.getByTestId('v01-rig').getAttribute('data-x')).toBe('20.000');
    expect(screen.getByTestId('v01-rig').getAttribute('aria-label')).toBe('Block 20.0 mm right of rest, held still, at 0 s.');
    expect(screen.getByTestId('v01-trace').querySelector('[data-cursor]')).toBeNull();
    expect(says()).toBe('');
    expect(screen.getByTestId('v01-rate-badge').textContent).toBe('Slowed 4 times');
  });
  it('speaks after one watched swing, then compares a second pull of another size', () => {
    open();
    goTo(0.2);
    expect(says()).toBe('');
    goTo(0.4);
    expect(says()).toBe('The mass came back every 0.314 s.');
    fireEvent.click(screen.getByTestId('v01-reset'));
    expect(says()).toBe('');
    pick('Pull to the right', '30 mm');
    expect(says(), 'an offered pull is not the end of the travel').toBe('');
    goTo(0.4);
    guess(1);
    expect(says()).toBe('The mass comes back every 0.314 s, whether you pull it 20 mm or 30 mm.');
    expect(screen.getByTestId('v01-trace').textContent).toContain('Pull 20 mm');
    expect(screen.getByTestId('v01-trace').textContent).toContain('Pull 30 mm');
  });
  it('takes the pull from the slider, names the limit and the zero pull', () => {
    open();
    const slider = screen.getByLabelText(/Pull of the block/) as HTMLInputElement;
    fireEvent.change(slider, { target: { value: '-30' } });
    expect(slider.getAttribute('aria-valuetext')).toBe('30 mm left of rest');
    expect(says()).toBe('The pull stops at 30 mm on this rig.');
    expect(screen.getByTestId('v01-rig').getAttribute('data-x')).toBe('-30.000');
    fireEvent.change(slider, { target: { value: '0' } });
    expect(says()).toBe('The mass was not pulled or pushed, so it stays at rest.');
  });
  it('stops at the end of the axis and says how to start again; Undo returns the case before', () => {
    open();
    goTo(1.571);
    expect(screen.getByTestId('v01-end').textContent).toBe('The trace has reached the end of the time axis. Press Reset this to start again.');
    expect(screen.getByTestId('v01-play').getAttribute('aria-disabled')).toBe('true');
    pick('Pull to the right', '10 mm');
    expect(screen.queryByTestId('v01-end')).toBeNull();
    fireEvent.click(screen.getByTestId('v01-undo'));
    expect(screen.getByTestId('v01-rig').getAttribute('data-x')).toBe('20.000');
  });
  it('holds the pull with a push from its card', () => {
    open();
    fireEvent.click(screen.getByTestId('v01-push'));
    expect(screen.getByTestId('v01-rig').getAttribute('data-x')).toBe('12.000');
    goTo(0.4);
    guess(1);
    expect(says()).toBe('Pulled 12 mm and pushed outward at 0.32 m/s, the mass swings 20.0 mm each way, in the same 0.314 s.');
  });
  it('compares each change of mass or spring with the rig as built', () => {
    open();
    fireEvent.click(screen.getByTestId('v01-next'));
    expect(screen.getByTestId('v01-instruction').textContent).toBe('Choose a heavier mass or a stiffer spring and let it go again.');
    pick('What if', 'Four times the mass');
    expect(screen.getByTestId('v01-trace').textContent).toContain('Four times the mass');
    expect(screen.getByTestId('v01-trace').textContent).toContain('As built');
    expect(screen.queryByTestId('v01-ratios')).toBeNull();
    goTo(0.7);
    expect(screen.getByTestId('v01-ratios').textContent).toContain('0.444 s');
    expect(says()).toBe('With four times the mass each swing takes twice as long: 0.628 s instead of 0.314 s.');
    pick('What if', 'Four times the stiffness');
    goTo(0.2);
    expect(says()).toBe('With a spring four times as stiff each swing takes half as long: 0.157 s instead of 0.314 s.');
  });
  it('shows the energy only when asked, and the two shares always make the total', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: '3. Follow the energy' }));
    const bars = () => screen.getByTestId('v01-bars');
    expect(bars().querySelector('[data-bar]')).toBeNull();
    fireEvent.click(screen.getByTestId('v01-show'));
    guess(3);
    for (const t of [0.039, 0.079, 0.2]) {
      goTo(t);
      const [spring, motion] = [...bars().querySelectorAll('[data-bar]')].map((b) => Number(b.getAttribute('data-joule'))) as [number, number];
      expect(spring + motion).toBeCloseTo(0.2, 3);
    }
    expect(says()).toBe('The energy passes between the spring and the mass, and the two together always make 0.200 J.');
  });
  it('puts the guess above the stage, keeps it optional, and shows what answers it only after a guess or the action', () => {
    const answers = [/Why does the pull not matter\?/, /Twice the mass gives/, /fastest at the centre/];
    const to = (step: 1 | 2 | 3) => { if (step > 1) fireEvent.click(screen.getByRole('button', { name: step === 2 ? '2. Change the mass or the spring' : '3. Follow the energy' })); };
    const act = [
      () => { goTo(0.4); pick('Pull to the right', '30 mm'); goTo(0.4); },
      () => { pick('What if', 'Four times the mass'); goTo(0.7); },
      () => { goTo(0.4); },
    ];
    const more = () => { const summary = screen.getByText('More'); (summary.parentElement as HTMLDetailsElement).open = true; fireEvent(summary.parentElement!, new Event('toggle')); };
    const table = () => screen.queryByTestId('v01-table'), waits = () => screen.queryByTestId('v01-more-waits');
    for (const step of [1, 2, 3] as const) {
      const first = open();
      to(step);
      more();
      expect(table()).toBeNull();
      expect(waits()).not.toBeNull();
      const radios = screen.getByRole('group', { name: GUESSES[step - 1]! });
      expect(radios.compareDocumentPosition(screen.getByTestId('v01-rig')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(document.body.textContent).not.toMatch(/Why|fastest at the centre|Twice the mass gives/);
      guess(step);
      expect(document.body.textContent).toMatch(answers[step - 1]!);
      expect(table()).not.toBeNull();
      expect(waits()).toBeNull();
      first.unmount();
      const second = open();
      to(step);
      more();
      expect(document.body.textContent).not.toMatch(answers[step - 1]!);
      expect(table()).toBeNull();
      expect(waits()).not.toBeNull();
      act[step - 1]!();
      expect(document.body.textContent).toMatch(answers[step - 1]!);
      expect(table()).not.toBeNull();
      expect(waits()).toBeNull();
      second.unmount();
    }
  });
  it('keeps a guess without marking it', () => {
    open();
    pick('My guess: will a bigger pull take longer to come back?', 'Longer');
    expect((screen.getByRole('radio', { name: 'Longer' }) as HTMLInputElement).checked).toBe(true);
    expect(document.body.textContent).not.toMatch(/correct|wrong/i);
  });
});

describe('what the screen asks for and refuses', () => {
  it('names a time it cannot use and says what the drawing still shows', () => {
    open();
    const box = within(screen.getByTestId('v01-time')).getByRole('textbox');
    const stage = () => screen.getByTestId('v01-experiment').getAttribute('data-time');
    const type = (value: string) => fireEvent.change(box, { target: { value } });
    type('0.1');
    expect(box.getAttribute('aria-invalid')).toBeNull();
    const shown = stage();
    for (const bad of ['99', '-1', 'abc', '']) {
      type(bad);
      expect(box.getAttribute('aria-invalid')).toBe('true');
      expect(screen.getByTestId('v01-time').textContent).toMatch(new RegExp(`Type a time from 0 to [0-9.]+ s\\. The drawing still shows ${Number(shown).toFixed(3)} s\\.`));
      expect(stage()).toBe(shown);
    }
    type('0.1');
    expect(box.getAttribute('aria-invalid')).toBeNull();
    expect(screen.getByTestId('v01-time').textContent).not.toContain('Type a time');
  });
  it('names the button that fills the two bars in the instruction of the third activity', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: '3. Follow the energy' }));
    expect(screen.getByTestId('v01-instruction').textContent).toBe('Press Show energy, let the mass go and watch the two bars.');
    expect(screen.getByRole('button', { name: 'Show energy' })).toBeTruthy();
  });
});

describe('each section draws itself', () => {
  for (const section of ['intro', 'concepts', 'experiment', 'solve', 'assessment', 'summary'] as const) it(section, () => {
    const { container } = render(createElement(MemoryRouter, null, createElement(Lab, { section })));
    expect(container.querySelector('[data-testid=lesson-content]')!.textContent!.length).toBeGreaterThan(100);
    expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
  });
});

describe('a solved problem opens its own block in the lab', () => {
  const at = (path: string) => render(createElement(MemoryRouter, { initialEntries: [path] }, createElement(TryVibration)));
  it('holds the block of the worked example, says whose it is and speaks of it after one swing', () => {
    at('/lab/V01/experiment?case=P001');
    expect(screen.getByTestId('v01-case').textContent).toBe('On the rig: the block of worked example 1. Reset this brings back the rig of the lesson.');
    expect(screen.getByTestId('v01-rig').getAttribute('data-x')).toBe('8.000');
    expect(screen.getByTestId('v01-rig').textContent).toContain('4500 N/m');
    expect(screen.queryByRole('group', { name: GUESSES[0] })).toBeNull();
    // Nothing that would put the lesson's block back on the rig unasked: no drag, no pull slider, no directions to pull to.
    for (const gone of ['v01-drag', 'v01-pull-text']) expect(screen.queryByTestId(gone)).toBeNull();
    expect(screen.queryByRole('slider', { name: /Pull of the block/ })).toBeNull();
    expect(screen.queryByRole('group', { name: 'Pull to the right' })).toBeNull();
    fireEvent.click(document.querySelector('.vel-more > summary')!);
    expect(screen.queryByTestId('v01-rate-of-rig')).toBeNull();
    goTo(0.3);
    expect(says()).toBe('This block swings 17.0 mm each way and comes back every 0.209 s.');
    fireEvent.click(screen.getByTestId('v01-reset'));
    expect(screen.queryByTestId('v01-case')).toBeNull();
    expect(screen.getByTestId('v01-rig').getAttribute('data-x')).toBe('20.000');
    // Watching a problem's block says nothing about the rig: the answers to the guess still wait, and no line of it stays.
    expect(screen.getByTestId('v01-more-waits')).toBeTruthy();
    expect(screen.queryByTestId('v01-table')).toBeNull();
    expect(screen.getByTestId('v01-trace').textContent).not.toContain('Worked example');
  });
  it('holds the block of the practice problem, and opens the second activity for the scaling example', () => {
    at('/lab/V01/experiment?case=P005');
    expect(screen.getByTestId('v01-rig').getAttribute('data-x')).toBe('-7.000');
    goTo(0.3);
    expect(says()).toBe('This block swings 25.0 mm each way and comes back every 0.251 s.');
    cleanup();
    at('/lab/V01/experiment?case=P004');
    expect(screen.getByTestId('v01-experiment').getAttribute('data-step')).toBe('2');
    expect(screen.queryByTestId('v01-case')).toBeNull();
  });
  it('offers the link from practice 1 only after a right answer or a shown solution', async () => {
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    expect(screen.getByTestId('v01-open-P001').getAttribute('href')).toBe('/lab/V01/experiment?case=P001');
    expect(screen.getByTestId('v01-open-P004').getAttribute('href')).toBe('/lab/V01/experiment?case=P004');
    const card = within(screen.getByTestId('gear-V01-P005'));
    expect(card.queryByTestId('v01-open-P005')).toBeNull();
    for (const box of card.getAllByRole('textbox')) fireEvent.change(box, { target: { value: '1' } });
    fireEvent.click(card.getByTestId('gear-check'));
    await Promise.resolve();
    expect(card.queryByTestId('v01-open-P005')).toBeNull();
    fireEvent.click(card.getByTestId('gear-solution-button'));
    expect((await card.findByTestId('v01-open-P005')).getAttribute('href')).toBe('/lab/V01/experiment?case=P005');
  });
  it('offers the same link after a right answer, with no solution shown', async () => {
    resetGearProblems(); // a card keeps what was done on it: an earlier test opened the solution
    render(createElement(MemoryRouter, null, createElement(Lab, { section: 'solve' })));
    const article = screen.getByTestId('gear-V01-P005'), card = within(article);
    answerRight(article, solved.find((p) => p.id === 'V01-P005')!);
    expect(card.getByTestId('gear-result').textContent).toMatch(/^Right\./);
    expect((await card.findByTestId('v01-open-P005')).getAttribute('href')).toBe('/lab/V01/experiment?case=P005');
    expect(card.queryByTestId('gear-solution')).toBeNull();
  });
});

describe('an explored activity is marked', () => {
  const tabs = () => within(screen.getByRole('navigation', { name: 'Activities' })).getAllByRole('button').map((b) => b.querySelector('.v01-explored') !== null);
  it('marks each activity once its action is done and keeps the mark', () => {
    open();
    expect(tabs()).toEqual([false, false, false]);
    goTo(0.4);
    pick('Pull to the right', '10 mm');
    expect(tabs()).toEqual([false, false, false]);
    goTo(0.4);
    expect(tabs()).toEqual([true, false, false]);
    fireEvent.click(screen.getByRole('button', { name: /^2\. / }));
    pick('What if', 'Four times the mass');
    goTo(0.7);
    expect(tabs()).toEqual([true, true, false]);
    fireEvent.click(screen.getByRole('button', { name: /^3\. / }));
    goTo(0.4);
    expect(tabs()).toEqual([true, true, false]);
    fireEvent.click(screen.getByTestId('v01-show'));
    expect(tabs()).toEqual([true, true, true]);
    fireEvent.click(screen.getByTestId('v01-reset'));
    expect(tabs()).toEqual([true, true, true]);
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

describe('a drag over a drawing with a border', () => {
  it('is read from inside the border, where the picture is', () => {
    open();
    const area = screen.getByTestId('v01-drag'), svg = area.closest('svg') as SVGSVGElement;
    svg.style.borderLeftWidth = svg.style.borderRightWidth = '15px';
    svg.getBoundingClientRect = () => ({ left: 0, width: RIG_W + 30 }) as DOMRect;
    (area as unknown as SVGElement).setPointerCapture = () => {};
    const at = (mm: number) => 15 + 220 + 3 * mm;
    fireEvent.pointerDown(area, { pointerId: 1, clientX: at(20) });
    fireEvent.pointerMove(screen.getByTestId('v01-drag'), { pointerId: 1, clientX: at(20 - 10) });
    expect(screen.getByTestId('v01-pull-text').textContent).toBe('10 mm right of rest');
  });
});
